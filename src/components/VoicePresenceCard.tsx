import { useEffect, useRef, useState, type FormEvent } from "react";
import { Mic, MicOff, PhoneOff, Send, Volume2 } from "lucide-react";
import type {
  LanguageMode,
  LiveConnectionState,
  TranscriptMessage,
} from "../hooks/useMandyLive.ts";

interface VoicePresenceCardProps {
  connectionState: LiveConnectionState;
  language: LanguageMode;
  onLanguageChange: (lang: LanguageMode) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  micAvailable: boolean;
  isAssistantSpeaking: boolean;
  userLevel: number;
  assistantLevel: number;
  elapsedSeconds: number;
  errorMessage: string | null;
  transcript: TranscriptMessage[];
  onStart: () => void;
  onStop: () => void;
  onSendText: (text: string) => void;
  onClearTranscript: () => void;
}

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

const BAR_COUNT = 28;

export function VoicePresenceCard({
  connectionState,
  language,
  onLanguageChange,
  isMuted,
  onToggleMute,
  micAvailable,
  isAssistantSpeaking,
  userLevel,
  assistantLevel,
  elapsedSeconds,
  errorMessage,
  transcript,
  onStart,
  onStop,
  onSendText,
  onClearTranscript,
}: VoicePresenceCardProps) {
  const [draft, setDraft] = useState("");
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcript]);

  const isConnected = connectionState === "connected";
  const isConnecting = connectionState === "connecting";

  const activeEnergy = isAssistantSpeaking
    ? Math.max(0.18, assistantLevel)
    : isConnected && !isMuted
      ? Math.max(0.06, userLevel)
      : 0;

  const statusText = (() => {
    if (connectionState === "connecting") {
      return language === "en"
        ? "Establishing live audio link…"
        : "Connexion audio en cours…";
    }
    if (connectionState === "connected") {
      if (isAssistantSpeaking) {
        return language === "en"
          ? "Mandy AI is speaking"
          : "Mandy AI s'exprime";
      }
      if (!micAvailable) {
        return language === "en"
          ? "Listening via text · No microphone detected"
          : "Mode texte actif · Micro non détecté";
      }
      if (isMuted) {
        return language === "en" ? "Microphone muted" : "Micro coupé";
      }
      return language === "en"
        ? "Listening — speak in French or English"
        : "À l'écoute — parlez en français ou en anglais";
    }
    if (connectionState === "error") {
      return language === "en" ? "Connection interrupted" : "Connexion interrompue";
    }
    return language === "en"
      ? "Ready for real-time voice conversation"
      : "Prêt pour une conversation vocale en direct";
  })();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !isConnected) return;
    onSendText(draft);
    setDraft("");
  };

  return (
    <div className="flex flex-col justify-between bg-[#FCFBF8] border border-[#1A1816]/10 rounded-2xl p-6 sm:p-8 h-full">
      {/* Top row: Assistant identity & language control */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#1A1816]/8">
        <div>
          <p className="font-display text-2xl font-medium tracking-tight text-[#1A1816]">
            Mandy AI
          </p>
          <p className="text-xs text-[#6B645C] mt-0.5">
            {language === "en"
              ? "Bilingual Voice Assistant · Female Voice"
              : "Assistant vocal bilingue · Voix féminine"}
          </p>
        </div>

        <div
          className="flex items-center gap-1 p-1 bg-[#F2EDE3] rounded-lg"
          role="group"
          aria-label="Préférence de langue"
        >
          {(
            [
              { id: "auto", label: "Auto" },
              { id: "fr", label: "FR" },
              { id: "en", label: "EN" },
            ] as const
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => onLanguageChange(option.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3A32] ${
                language === option.id
                  ? "bg-[#FCFBF8] text-[#1A1816] shadow-xs"
                  : "text-[#6B645C] hover:text-[#1A1816]"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Center stage: Harmonic acoustic waveform & primary controls */}
      <div className="py-7 flex flex-col items-center text-center">
        <div
          className="w-full max-w-sm h-24 flex items-center justify-center gap-1.5 px-4"
          aria-hidden="true"
        >
          {Array.from({ length: BAR_COUNT }).map((_, index) => {
            const center = (BAR_COUNT - 1) / 2;
            const distance = Math.abs(index - center) / center;
            const envelope = Math.cos(distance * (Math.PI / 2));
            const harmonic =
              0.55 + 0.45 * Math.sin(index * 0.9 + (isAssistantSpeaking ? 1.4 : 0));
            const idleHeight = 0.14 + 0.12 * envelope;
            const liveHeight = Math.min(
              1,
              idleHeight + activeEnergy * envelope * harmonic * 1.15
            );
            const scaleY = isConnected ? liveHeight : idleHeight;

            return (
              <span
                key={index}
                className={`w-1 rounded-full transition-transform duration-150 ease-out origin-center ${
                  isAssistantSpeaking
                    ? "bg-[#1F3A32]"
                    : isConnected && !isMuted
                      ? "bg-[#1A1816]/75"
                      : "bg-[#1A1816]/20"
                }`}
                style={{
                  height: "72px",
                  transform: `scaleY(${scaleY.toFixed(3)})`,
                }}
              />
            );
          })}
        </div>

        <div className="mt-3 flex items-center justify-center gap-3 text-sm text-[#4A443E]">
          {isAssistantSpeaking && (
            <Volume2 className="w-4 h-4 text-[#1F3A32] shrink-0" aria-hidden="true" />
          )}
          <span>{statusText}</span>
          {isConnected && (
            <>
              <span aria-hidden="true" className="text-[#1A1816]/25">
                ·
              </span>
              <span className="font-mono-tabular text-xs text-[#6B645C]">
                {formatDuration(elapsedSeconds)}
              </span>
            </>
          )}
        </div>

        {errorMessage && (
          <p
            role="alert"
            className="mt-3 text-xs text-[#8C2D19] bg-[#8C2D19]/8 border border-[#8C2D19]/15 rounded-lg px-3.5 py-2 max-w-md"
          >
            {errorMessage}
          </p>
        )}

        {/* Primary Action Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {!isConnected ? (
            <button
              type="button"
              onClick={onStart}
              disabled={isConnecting}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl bg-[#1F3A32] text-[#FAF7F2] text-sm font-medium hover:bg-[#162B25] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3A32]"
            >
              <Mic className="w-4 h-4" aria-hidden="true" />
              <span>
                {isConnecting
                  ? language === "en"
                    ? "Connecting…"
                    : "Connexion…"
                  : language === "en"
                    ? "Start Voice Conversation"
                    : "Démarrer la conversation"}
              </span>
            </button>
          ) : (
            <>
              {micAvailable && (
                <button
                  type="button"
                  onClick={onToggleMute}
                  className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3A32] ${
                    isMuted
                      ? "bg-[#F2EDE3] border-[#1A1816]/20 text-[#1A1816]"
                      : "bg-[#FCFBF8] border-[#1A1816]/15 text-[#1A1816] hover:bg-[#F2EDE3]"
                  }`}
                >
                  {isMuted ? (
                    <MicOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Mic className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {isMuted
                      ? language === "en"
                        ? "Unmute"
                        : "Réactiver le micro"
                      : language === "en"
                        ? "Mute"
                        : "Couper le micro"}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={onStop}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1A1816] text-[#FAF7F2] text-sm font-medium hover:bg-[#332F2B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1816]"
              >
                <PhoneOff className="w-4 h-4" aria-hidden="true" />
                <span>{language === "en" ? "End Call" : "Terminer"}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Live Transcript & Optional In-Session Text Prompt */}
      <div className="pt-5 border-t border-[#1A1816]/8 flex flex-col gap-3">
        <div className="flex items-center justify-between text-xs text-[#6B645C]">
          <span>
            {language === "en" ? "Live Transcript" : "Transcription en direct"}
          </span>
          {transcript.length > 0 && (
            <button
              type="button"
              onClick={onClearTranscript}
              className="hover:text-[#1A1816] transition-colors cursor-pointer"
            >
              {language === "en" ? "Clear" : "Effacer"}
            </button>
          )}
        </div>

        <div className="h-40 overflow-y-auto pr-1 space-y-3 text-sm leading-relaxed">
          {transcript.length === 0 ? (
            <p className="text-xs text-[#787168] italic pt-2">
              {language === "en"
                ? "Start the session to speak with Mandy AI about Samuel’s experience in Sales Operations, Business Development, and BI."
                : "Lancez la session pour échanger avec Mandy AI sur le parcours de Samuel en Sales Operations, Business Development et BI."}
            </p>
          ) : (
            transcript.map((item) => (
              <div key={item.id} className="space-y-0.5">
                <span className="block text-[11px] font-medium text-[#6B645C]">
                  {item.role === "user"
                    ? language === "en"
                      ? "You"
                      : "Vous"
                    : "Mandy AI"}
                </span>
                <p
                  className={
                    item.role === "assistant"
                      ? "text-[#1A1816]"
                      : "text-[#4A443E]"
                  }
                >
                  {item.text}
                </p>
              </div>
            ))
          )}
          <div ref={transcriptEndRef} />
        </div>

        {isConnected && (
          <form onSubmit={handleSubmit} className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={
                language === "en"
                  ? "Or type a question for Mandy AI…"
                  : "Ou saisissez une question pour Mandy AI…"
              }
              className="flex-1 min-w-0 bg-[#FAF7F2] border border-[#1A1816]/12 rounded-lg px-3.5 py-2 text-sm text-[#1A1816] placeholder:text-[#787168] focus:outline-none focus:border-[#1F3A32]"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              aria-label={
                language === "en" ? "Send question" : "Envoyer la question"
              }
              className="p-2.5 rounded-lg bg-[#1F3A32] text-[#FAF7F2] hover:bg-[#162B25] disabled:opacity-40 transition-colors shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
