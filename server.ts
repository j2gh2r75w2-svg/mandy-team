import "dotenv/config";
import http from "node:http";
import path from "node:path";
import express from "express";
import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI, Modality } from "@google/genai";
import type { LiveServerMessage } from "@google/genai";
import { buildMandySystemInstruction } from "./src/data/samuelProfile.ts";

// Dedicated module-scope client configured with v1beta for Gemini Live API
const liveAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

type LanguagePref = "auto" | "fr" | "en";

function parseLanguagePref(raw: string | null): LanguagePref {
  if (raw === "fr" || raw === "en") return raw;
  return "auto";
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      configured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({
    server,
    path: "/live",
    perMessageDeflate: false,
  });

  wss.on("connection", async (clientWs, req) => {
    if (!process.env.GEMINI_API_KEY) {
      clientWs.send(
        JSON.stringify({
          type: "error",
          message:
            "GEMINI_API_KEY is missing on the server. Please configure it in Settings > Secrets.",
        })
      );
      clientWs.close();
      return;
    }

    const requestUrl = new URL(req.url ?? "/live", "http://localhost");
    const initialLang = parseLanguagePref(requestUrl.searchParams.get("lang"));

    let session: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
    let isClosing = false;
    const heartbeatInterval = setInterval(() => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.ping();
      }
    }, 25000);
    const pendingClientMessages: Array<{
      type?: string;
      data?: string;
      text?: string;
      lang?: string;
    }> = [];

    const sendSafe = (payload: Record<string, unknown>) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    const forwardToGemini = (msg: {
      type?: string;
      data?: string;
      text?: string;
      lang?: string;
    }) => {
      if (!session) return;
      if (msg.type === "audio" && typeof msg.data === "string" && msg.data.length > 0) {
        session.sendRealtimeInput({
          audio: {
            data: msg.data,
            mimeType: "audio/pcm;rate=16000",
          },
        });
      } else if (msg.type === "text" && typeof msg.text === "string" && msg.text.trim()) {
        session.sendClientContent({
          turns: [{ role: "user", parts: [{ text: msg.text.trim() }] }],
          turnComplete: true,
        });
      } else if (msg.type === "setLanguage" && typeof msg.lang === "string") {
        const nextLang = parseLanguagePref(msg.lang);
        session.sendContextUpdate({
          systemInstruction: buildMandySystemInstruction(nextLang),
        });
      }
    };

    clientWs.on("message", (rawData) => {
      try {
        const msg = JSON.parse(rawData.toString()) as {
          type?: string;
          data?: string;
          text?: string;
          lang?: string;
        };
        if (!session) {
          if (pendingClientMessages.length < 32) {
            pendingClientMessages.push(msg);
          }
          return;
        }
        forwardToGemini(msg);
      } catch (err) {
        console.error("[Mandy Live] Invalid client message:", err);
      }
    });

    clientWs.on("close", () => {
      isClosing = true;
      clearInterval(heartbeatInterval);
      pendingClientMessages.length = 0;
      try {
        session?.close();
      } catch {
        // Ignore close errors
      }
      session = null;
    });

    clientWs.on("error", () => {
      isClosing = true;
      clearInterval(heartbeatInterval);
      pendingClientMessages.length = 0;
      try {
        session?.close();
      } catch {
        // Ignore close errors
      }
      session = null;
    });

    try {
      const connectedSession = await liveAi.live.connect({
        model: "gemini-4-live",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: "Kore",
              },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: buildMandySystemInstruction(initialLang),
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;

            if (content?.inputTranscription?.text) {
              sendSafe({
                type: "inputTranscript",
                text: content.inputTranscription.text,
              });
            }

            if (content?.outputTranscription?.text) {
              sendSafe({
                type: "outputTranscript",
                text: content.outputTranscription.text,
              });
            }

            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                sendSafe({
                  type: "audio",
                  data: part.inlineData.data,
                });
              }
            }

            if (content?.interrupted) {
              sendSafe({ type: "interrupted" });
            }

            if (content?.turnComplete) {
              sendSafe({ type: "turnComplete" });
            }
          },
          onerror: (err: unknown) => {
            const errMessage =
              err instanceof Error
                ? err.message
                : "Gemini Live API connection error.";
            console.error("[Mandy Live] Gemini error:", errMessage);
            sendSafe({ type: "error", message: errMessage });
          },
          onclose: () => {
            if (!isClosing) {
              sendSafe({ type: "closed" });
              if (clientWs.readyState === WebSocket.OPEN) {
                clientWs.close();
              }
            }
          },
        },
      });

      if (isClosing || clientWs.readyState !== WebSocket.OPEN) {
        connectedSession.close();
        return;
      }

      session = connectedSession;
      sendSafe({ type: "ready" });

      while (pendingClientMessages.length > 0) {
        const queued = pendingClientMessages.shift();
        if (queued) {
          forwardToGemini(queued);
        }
      }
    } catch (err: unknown) {
      const errMessage =
        err instanceof Error
          ? err.message
          : "Unable to start Gemini Live session.";
      console.error("[Mandy Live] Connect failed:", errMessage);
      sendSafe({ type: "error", message: errMessage });
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.close();
      }
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === "true" ? false : undefined,
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const PORT = Number(process.env.PORT || 3000);
  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Mandy AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
