import { useCallback, useEffect, useRef, useState } from "react";

export type LanguageMode = "auto" | "fr" | "en";

export type LiveConnectionState =
  | "idle"
  | "connecting"
  | "connected"
  | "error";

export interface TranscriptMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  finalized: boolean;
}

function downsampleTo16k(
  samples: Float32Array,
  inputSampleRate: number
): Float32Array {
  if (inputSampleRate === 16000) {
    return samples;
  }
  const ratio = inputSampleRate / 16000;
  const newLength = Math.max(1, Math.round(samples.length / ratio));
  const result = new Float32Array(newLength);
  for (let i = 0; i < newLength; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(samples.length, Math.floor((i + 1) * ratio));
    let sum = 0;
    let count = 0;
    for (let j = start; j < end; j++) {
      sum += samples[j];
      count++;
    }
    result[i] = count > 0 ? sum / count : samples[Math.min(start, samples.length - 1)];
  }
  return result;
}

function float32ToPcm16Base64(float32: Float32Array): string {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function base64ToFloat32Pcm(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const sampleCount = Math.floor(bytes.byteLength / 2);
  const int16 = new Int16Array(bytes.buffer, 0, sampleCount);
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 32768;
  }
  return float32;
}

function createAudioContextSafe(preferredRate: number): AudioContext {
  try {
    return new AudioContext({ sampleRate: preferredRate });
  } catch {
    return new AudioContext();
  }
}

export function useMandyLive() {
  const [connectionState, setConnectionState] =
    useState<LiveConnectionState>("idle");
  const [language, setLanguageState] = useState<LanguageMode>("auto");
  const [isMuted, setIsMuted] = useState(false);
  const [micAvailable, setMicAvailable] = useState(true);
  const [isAssistantSpeaking, setIsAssistantSpeaking] = useState(false);
  const [userLevel, setUserLevel] = useState(0);
  const [assistantLevel, setAssistantLevel] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<TranscriptMessage[]>([]);

  const connectionStateRef = useRef<LiveConnectionState>("idle");
  const sessionIdRef = useRef(0);
  const wsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAnalyserRef = useRef<AnalyserNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const silentGainRef = useRef<GainNode | null>(null);
  const activeOutputSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef(0);
  const isMutedRef = useRef(false);
  const languageRef = useRef<LanguageMode>("auto");
  const pendingPromptRef = useRef<string | null>(null);
  const rafRef = useRef<number | null>(null);
  const userLevelRef = useRef(0);

  const updateConnectionState = useCallback((next: LiveConnectionState) => {
    connectionStateRef.current = next;
    setConnectionState(next);
  }, []);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  // Call duration timer
  useEffect(() => {
    if (connectionState !== "connected") {
      setElapsedSeconds(0);
      return;
    }
    const startedAt = Date.now();
    const interval = window.setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [connectionState]);

  const clearOutputQueue = useCallback(() => {
    for (const source of activeOutputSourcesRef.current) {
      try {
        source.stop();
      } catch {
        // Ignore already stopped sources
      }
    }
    activeOutputSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    setIsAssistantSpeaking(false);
    setAssistantLevel(0);
  }, []);

  const cleanupResources = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    clearOutputQueue();

    if (processorRef.current) {
      processorRef.current.onaudioprocess = null;
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore
      }
      processorRef.current = null;
    }

    if (silentGainRef.current) {
      try {
        silentGainRef.current.disconnect();
      } catch {
        // Ignore
      }
      silentGainRef.current = null;
    }

    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.disconnect();
      } catch {
        // Ignore
      }
      sourceNodeRef.current = null;
    }

    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }

    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close().catch(() => {});
      inputAudioCtxRef.current = null;
    }

    if (outputAudioCtxRef.current) {
      outputAudioCtxRef.current.close().catch(() => {});
      outputAudioCtxRef.current = null;
    }

    outputAnalyserRef.current = null;

    if (wsRef.current) {
      const ws = wsRef.current;
      wsRef.current = null;
      if (
        ws.readyState === WebSocket.OPEN ||
        ws.readyState === WebSocket.CONNECTING
      ) {
        ws.close();
      }
    }

    setUserLevel(0);
    setAssistantLevel(0);
    setIsAssistantSpeaking(false);
  }, [clearOutputQueue]);

  useEffect(() => {
    return () => {
      cleanupResources();
    };
  }, [cleanupResources]);

  const appendTranscript = useCallback(
    (role: "user" | "assistant", chunk: string) => {
      if (!chunk) return;
      setTranscript((prev) => {
        const next = [...prev];
        const last = next[next.length - 1];
        if (last && last.role === role && !last.finalized) {
          const needsSpace =
            last.text.length > 0 &&
            !/\s$/.test(last.text) &&
            !/^[\s.,!?;:'’)\]]/.test(chunk);
          next[next.length - 1] = {
            ...last,
            text: `${last.text}${needsSpace ? " " : ""}${chunk}`,
          };
          return next;
        }
        if (last && !last.finalized) {
          next[next.length - 1] = { ...last, finalized: true };
        }
        next.push({
          id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role,
          text: chunk.trimStart(),
          finalized: false,
        });
        return next;
      });
    },
    []
  );

  const finalizeCurrentTurn = useCallback(() => {
    setTranscript((prev) => {
      if (prev.length === 0) return prev;
      const next = [...prev];
      const last = next[next.length - 1];
      if (!last.finalized) {
        next[next.length - 1] = { ...last, finalized: true };
      }
      return next;
    });
  }, []);

  const playAudioChunk = useCallback((base64Data: string) => {
    const outputCtx = outputAudioCtxRef.current;
    const analyser = outputAnalyserRef.current;
    if (!outputCtx || !analyser) return;

    if (outputCtx.state === "suspended") {
      outputCtx.resume().catch(() => {});
    }

    const float32 = base64ToFloat32Pcm(base64Data);
    if (float32.length === 0) return;

    const audioBuffer = outputCtx.createBuffer(1, float32.length, 24000);
    audioBuffer.getChannelData(0).set(float32);

    const source = outputCtx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(analyser);

    const now = outputCtx.currentTime;
    if (nextStartTimeRef.current < now) {
      nextStartTimeRef.current = now + 0.025;
    }

    source.start(nextStartTimeRef.current);
    nextStartTimeRef.current += audioBuffer.duration;
    activeOutputSourcesRef.current.add(source);
    setIsAssistantSpeaking(true);

    source.onended = () => {
      activeOutputSourcesRef.current.delete(source);
      if (activeOutputSourcesRef.current.size === 0) {
        setIsAssistantSpeaking(false);
      }
    };
  }, []);

  const sendTextPrompt = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      setTranscript((prev) => [
        ...prev.map((m) => (m.finalized ? m : { ...m, finalized: true })),
        {
          id: `user-${Date.now()}`,
          role: "user",
          text: trimmed,
          finalized: true,
        },
      ]);
      ws.send(JSON.stringify({ type: "text", text: trimmed }));
    }
  }, []);

  const startSession = useCallback(
    async (initialPrompt?: string) => {
      if (
        connectionStateRef.current === "connecting" ||
        connectionStateRef.current === "connected"
      ) {
        if (initialPrompt) {
          sendTextPrompt(initialPrompt);
        }
        return;
      }

      const activeSessionId = ++sessionIdRef.current;
      cleanupResources();
      setErrorMessage(null);
      updateConnectionState("connecting");
      setIsMuted(false);
      isMutedRef.current = false;
      pendingPromptRef.current = initialPrompt ?? null;

      // Create and resume BOTH AudioContexts synchronously during the user click gesture
      const outputCtx = createAudioContextSafe(24000);
      outputCtx.resume().catch(() => {});
      const outputAnalyser = outputCtx.createAnalyser();
      outputAnalyser.fftSize = 256;
      outputAnalyser.smoothingTimeConstant = 0.75;
      outputAnalyser.connect(outputCtx.destination);
      outputAudioCtxRef.current = outputCtx;
      outputAnalyserRef.current = outputAnalyser;

      const inputCtx = createAudioContextSafe(16000);
      inputCtx.resume().catch(() => {});
      inputAudioCtxRef.current = inputCtx;

      // Attempt microphone capture
      let stream: MediaStream | null = null;
      if (navigator.mediaDevices?.getUserMedia) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          });
          setMicAvailable(true);
        } catch {
          setMicAvailable(false);
        }
      } else {
        setMicAvailable(false);
      }

      // If user clicked End while awaiting mic permission, abort cleanly
      if (sessionIdRef.current !== activeSessionId) {
        stream?.getTracks().forEach((t) => t.stop());
        return;
      }

      if (stream) {
        micStreamRef.current = stream;
        if (inputCtx.state === "suspended") {
          await inputCtx.resume().catch(() => {});
        }
        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        const silentGain = inputCtx.createGain();
        silentGain.gain.value = 0;

        sourceNodeRef.current = source;
        processorRef.current = processor;
        silentGainRef.current = silentGain;

        source.connect(processor);
        processor.connect(silentGain);
        silentGain.connect(inputCtx.destination);

        processor.onaudioprocess = (event) => {
          const rawChannel = event.inputBuffer.getChannelData(0);
          if (isMutedRef.current) {
            userLevelRef.current = 0;
            return;
          }

          let sumSq = 0;
          for (let i = 0; i < rawChannel.length; i++) {
            sumSq += rawChannel[i] * rawChannel[i];
          }
          const rms = Math.sqrt(sumSq / rawChannel.length);
          userLevelRef.current = Math.min(1, rms * 5.5);

          const ws = wsRef.current;
          if (ws && ws.readyState === WebSocket.OPEN) {
            const resampled = downsampleTo16k(rawChannel, inputCtx.sampleRate);
            const base64 = float32ToPcm16Base64(resampled);
            ws.send(JSON.stringify({ type: "audio", data: base64 }));
          }
        };
      } else {
        inputCtx.close().catch(() => {});
        inputAudioCtxRef.current = null;
      }

      // Smooth animation frame loop for audio levels
      const freqData = new Uint8Array(outputAnalyser.frequencyBinCount);
      const updateLevels = () => {
        setUserLevel((prev) => prev * 0.65 + userLevelRef.current * 0.35);

        if (outputAnalyserRef.current && activeOutputSourcesRef.current.size > 0) {
          outputAnalyserRef.current.getByteFrequencyData(freqData);
          let sum = 0;
          const bins = Math.min(32, freqData.length);
          for (let i = 0; i < bins; i++) {
            sum += freqData[i];
          }
          const normalized = Math.min(1, (sum / (bins * 255)) * 2.2);
          setAssistantLevel(normalized);
        } else {
          setAssistantLevel((prev) => (prev < 0.01 ? 0 : prev * 0.8));
        }

        rafRef.current = requestAnimationFrame(updateLevels);
      };
      rafRef.current = requestAnimationFrame(updateLevels);

      // Connect WebSocket to server
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/live?lang=${languageRef.current}`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string) as {
            type?: string;
            data?: string;
            text?: string;
            message?: string;
          };

          switch (msg.type) {
            case "ready": {
              updateConnectionState("connected");
              if (pendingPromptRef.current) {
                const queued = pendingPromptRef.current;
                pendingPromptRef.current = null;
                sendTextPrompt(queued);
              } else {
                const greetingCue =
                  languageRef.current === "en"
                    ? "Hello Mandy, please introduce yourself briefly as Samuel Saint-Val's assistant and offer to answer questions."
                    : "Bonjour Mandy, présente-toi brièvement comme l'assistant vocal de Samuel Saint-Val et propose ton aide en français ou en anglais.";
                ws.send(JSON.stringify({ type: "text", text: greetingCue }));
              }
              break;
            }
            case "audio": {
              if (msg.data) {
                playAudioChunk(msg.data);
              }
              break;
            }
            case "inputTranscript": {
              if (msg.text) {
                appendTranscript("user", msg.text);
              }
              break;
            }
            case "outputTranscript": {
              if (msg.text) {
                appendTranscript("assistant", msg.text);
              }
              break;
            }
            case "interrupted": {
              clearOutputQueue();
              finalizeCurrentTurn();
              break;
            }
            case "turnComplete": {
              finalizeCurrentTurn();
              break;
            }
            case "error": {
              setErrorMessage(
                msg.message ||
                  "Une erreur est survenue lors de la session vocale."
              );
              updateConnectionState("error");
              cleanupResources();
              break;
            }
            case "closed": {
              updateConnectionState("idle");
              cleanupResources();
              break;
            }
          }
        } catch {
          // Ignore malformed JSON frames
        }
      };

      ws.onerror = () => {
        setErrorMessage(
          "Impossible d'établir la connexion temps réel avec Mandy AI."
        );
        updateConnectionState("error");
        cleanupResources();
      };

      ws.onclose = () => {
        if (connectionStateRef.current !== "error") {
          updateConnectionState("idle");
        }
        cleanupResources();
      };
    },
    [
      appendTranscript,
      cleanupResources,
      clearOutputQueue,
      finalizeCurrentTurn,
      playAudioChunk,
      sendTextPrompt,
      updateConnectionState,
    ]
  );

  const stopSession = useCallback(() => {
    sessionIdRef.current++;
    updateConnectionState("idle");
    cleanupResources();
  }, [cleanupResources, updateConnectionState]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const setLanguage = useCallback((nextLang: LanguageMode) => {
    setLanguageState(nextLang);
    languageRef.current = nextLang;
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "setLanguage", lang: nextLang }));
    }
  }, []);

  const clearTranscript = useCallback(() => {
    setTranscript([]);
  }, []);

  return {
    connectionState,
    language,
    setLanguage,
    isMuted,
    toggleMute,
    micAvailable,
    isAssistantSpeaking,
    userLevel,
    assistantLevel,
    elapsedSeconds,
    errorMessage,
    transcript,
    startSession,
    stopSession,
    sendTextPrompt,
    clearTranscript,
  };
}
