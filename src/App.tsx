import { ArrowUpRight, FileText, Mail, MessageSquare, Phone } from "lucide-react";
import { VoicePresenceCard } from "./components/VoicePresenceCard.tsx";
import { useMandyLive } from "./hooks/useMandyLive.ts";
import { CV_PDF_PATH, SAMUEL_PROFILE } from "./data/samuelProfile.ts";

const QUICK_TOPICS = [
  {
    id: "intro",
    labelFr: "Synthèse du profil",
    labelEn: "Profile summary",
    promptFr: "Présente-moi Samuel Saint-Val et son objectif professionnel en CDI.",
    promptEn: "Give me an executive summary of Samuel Saint-Val and his target Business Engineer role.",
  },
  {
    id: "speedpark",
    labelFr: "Sales Ops · SpeedPark",
    labelEn: "Sales Ops · SpeedPark",
    promptFr: "Quelles sont les missions principales de Samuel en Sales Operations BtoB chez SpeedPark France ?",
    promptEn: "What are Samuel's key responsibilities in B2B Sales Operations at SpeedPark France?",
  },
  {
    id: "tenders",
    labelFr: "Chiffrage & Appels d'offres",
    labelEn: "Pricing & Tenders",
    promptFr: "Parle-moi de son expérience en chiffrage et appels d'offres chez Derichebourg et CUBIK.",
    promptEn: "Tell me about his experience with deal pricing and tenders at Derichebourg and CUBIK.",
  },
];

export function App() {
  const {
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
  } = useMandyLive();

  const isEn = language === "en";

  const handleAskTopic = (prompt: string) => {
    const heroEl = document.getElementById("mandy-studio");
    if (heroEl) {
      heroEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    startSession(prompt);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1A1816] flex flex-col">
      {/* Top Bar Contract: 3 zones, single-row, whitespace-nowrap */}
      <header className="sticky top-0 z-30 bg-[#FAF7F2]/90 backdrop-blur-md border-b border-[#1A1816]/8">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-2xl font-medium tracking-tight text-[#1A1816] whitespace-nowrap shrink-0"
          >
            Samuel Saint-Val
          </a>

          <nav
            aria-label={isEn ? "Primary navigation" : "Navigation principale"}
            className="hidden md:flex items-center gap-7 text-sm text-[#5C564E]"
          >
            <a
              href="#mandy-studio"
              className="hover:text-[#1A1816] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Mandy AI
            </a>
            <a
              href="#parcours"
              className="hover:text-[#1A1816] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {isEn ? "Experience" : "Parcours"}
            </a>
            <a
              href="#competences"
              className="hover:text-[#1A1816] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {isEn ? "Skills" : "Compétences"}
            </a>
            <a
              href="#formation"
              className="hover:text-[#1A1816] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {isEn ? "Education" : "Formation"}
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <a
              href={CV_PDF_PATH}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#1A1816]/15 text-xs font-medium text-[#1A1816] hover:bg-[#F2EDE3] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3A32]"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isEn ? "Resume PDF" : "CV PDF"}</span>
            </a>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split */}
        <section
          id="mandy-studio"
          className="max-w-6xl mx-auto px-6 pt-12 pb-14 lg:pt-16 lg:pb-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Column: Editorial Typography & Conversation Starters */}
            <div className="lg:col-span-6 flex flex-col justify-between py-2">
              <div>
                <p className="text-xs font-medium tracking-wide text-[#5C564E] mb-4">
                  <span>{isEn ? "Business Engineer" : "Ingénieur d'Affaires"}</span>
                  <span aria-hidden="true" className="mx-2 text-[#1A1816]/30">
                    ·
                  </span>
                  <span>Sales Operations BtoB</span>
                  <span aria-hidden="true" className="mx-2 text-[#1A1816]/30">
                    ·
                  </span>
                  <span>{isEn ? "FR / EN" : "FR / EN"}</span>
                </p>

                <h1
                  className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-medium leading-[1.08] tracking-tight text-[#1A1816]"
                  style={{ textWrap: "balance" }}
                >
                  {isEn
                    ? "Speak directly with Mandy AI about Samuel’s career."
                    : "Échangez de vive voix avec Mandy AI sur le parcours de Samuel."}
                </h1>

                <p className="mt-6 text-[15px] sm:text-base leading-relaxed text-[#4A443E] max-w-xl">
                  {isEn ? SAMUEL_PROFILE.summaryEn : SAMUEL_PROFILE.summaryFr}
                </p>

                {/* Quick Interactive Voice Starters */}
                <div className="mt-8">
                  <p className="text-xs font-medium text-[#6B645C] mb-3">
                    {isEn
                      ? "Suggested conversation topics"
                      : "Sujets à aborder à l'oral"}
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {QUICK_TOPICS.map((topic) => (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() =>
                          handleAskTopic(isEn ? topic.promptEn : topic.promptFr)
                        }
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#F3EFE6] hover:bg-[#EAE3D5] text-xs font-medium text-[#1A1816] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3A32]"
                      >
                        <MessageSquare
                          className="w-3.5 h-3.5 text-[#1F3A32]"
                          aria-hidden="true"
                        />
                        <span>{isEn ? topic.labelEn : topic.labelFr}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Direct Contact Line */}
              <div className="mt-10 pt-6 border-t border-[#1A1816]/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#4A443E]">
                <a
                  href={`mailto:${SAMUEL_PROFILE.email}`}
                  className="inline-flex items-center gap-2 hover:text-[#1A1816] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#6B645C]" aria-hidden="true" />
                  <span>{SAMUEL_PROFILE.email}</span>
                </a>
                <a
                  href="tel:+33651782193"
                  className="inline-flex items-center gap-2 font-mono-tabular text-[13px] hover:text-[#1A1816] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#6B645C]" aria-hidden="true" />
                  <span>{SAMUEL_PROFILE.phone}</span>
                </a>
              </div>
            </div>

            {/* Right Column: Dominant Focal Anchor — Live Voice Card */}
            <div className="lg:col-span-6">
              <VoicePresenceCard
                connectionState={connectionState}
                language={language}
                onLanguageChange={setLanguage}
                isMuted={isMuted}
                onToggleMute={toggleMute}
                micAvailable={micAvailable}
                isAssistantSpeaking={isAssistantSpeaking}
                userLevel={userLevel}
                assistantLevel={assistantLevel}
                elapsedSeconds={elapsedSeconds}
                errorMessage={errorMessage}
                transcript={transcript}
                onStart={() => startSession()}
                onStop={stopSession}
                onSendText={sendTextPrompt}
                onClearTranscript={clearTranscript}
              />
            </div>
          </div>

          {/* 4-column Key Highlights Strip */}
          <div className="mt-14 pt-8 border-t border-[#1A1816]/10 grid grid-cols-2 lg:grid-cols-4 gap-8">
            {SAMUEL_PROFILE.metrics.map((metric) => (
              <div key={metric.labelFr} className="space-y-1">
                <p className="font-display text-3xl sm:text-4xl font-medium text-[#1A1816] font-mono-tabular">
                  {metric.value}
                </p>
                <p className="text-xs sm:text-sm text-[#5C564E]">
                  {isEn ? metric.labelEn : metric.labelFr}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Professional Experience Monograph */}
        <section
          id="parcours"
          className="border-t border-[#1A1816]/10 bg-[#F6F2E9]/60"
        >
          <div className="max-w-6xl mx-auto px-6 py-16 lg:py-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10 border-b border-[#1A1816]/10">
              <div>
                <p className="text-xs font-medium text-[#6B645C] mb-2">
                  {isEn ? "01. Career Timeline" : "01. Expériences professionnelles"}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#1A1816]">
                  {isEn
                    ? "Commercial management & B2B execution"
                    : "Pilotage commercial & exécution BtoB"}
                </h2>
              </div>
              <p className="text-sm text-[#5C564E] max-w-sm">
                {isEn
                  ? "Select any role to ask Mandy AI for specific context and outcomes."
                  : "Cliquez sur un poste pour interroger Mandy AI à son sujet."}
              </p>
            </div>

            <div className="divide-y divide-[#1A1816]/10">
              {SAMUEL_PROFILE.experiences.map((exp) => (
                <article
                  key={exp.id}
                  className="py-8 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10"
                >
                  <div className="lg:col-span-4 space-y-1.5">
                    <p className="font-mono-tabular text-xs text-[#6B645C]">
                      {exp.period}
                    </p>
                    <h3 className="font-display text-2xl font-medium text-[#1A1816]">
                      {exp.company}
                    </h3>
                    <p className="text-sm text-[#4A443E]">
                      <span>{exp.role}</span>
                      <span aria-hidden="true" className="mx-1.5 text-[#1A1816]/30">
                        ·
                      </span>
                      <span className="text-[#6B645C]">{exp.type}</span>
                    </p>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleAskTopic(isEn ? exp.promptEn : exp.promptFr)
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1F3A32] hover:underline underline-offset-4 cursor-pointer"
                      >
                        <span>
                          {isEn ? "Ask Mandy about this role" : "Interroger Mandy sur ce poste"}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <ul className="lg:col-span-8 space-y-2.5 text-[15px] leading-relaxed text-[#38332E]">
                    {exp.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-2.5 w-1 h-1 rounded-full bg-[#1F3A32]/60 shrink-0"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Skills, Certifications & Languages */}
        <section id="competences" className="border-t border-[#1A1816]/10">
          <div className="max-w-6xl mx-auto px-6 py-16 lg:py-20">
            <div className="pb-10 border-b border-[#1A1816]/10">
              <p className="text-xs font-medium text-[#6B645C] mb-2">
                {isEn
                  ? "02. Capabilities & Credentials"
                  : "02. Compétences & Certifications"}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#1A1816]">
                {isEn
                  ? "Data intelligence meets commercial rigor"
                  : "Analyse de données & rigueur commerciale"}
              </h2>
            </div>

            <div className="pt-10 grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-[#1A1816]">
                  {isEn ? "BI, Data & CRM" : "BI, Données & CRM"}
                </h3>
                <ul className="space-y-2 text-sm text-[#4A443E]">
                  {[...SAMUEL_PROFILE.skills.biData, ...SAMUEL_PROFILE.skills.crmAndOffice].map(
                    (skill) => (
                      <li key={skill}>{skill}</li>
                    )
                  )}
                </ul>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-[#1A1816]">
                  {isEn ? "Commercial Execution" : "Ingénierie commerciale"}
                </h3>
                <ul className="space-y-2 text-sm text-[#4A443E]">
                  {SAMUEL_PROFILE.skills.commercial.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
                <div className="pt-3 border-t border-[#1A1816]/8">
                  <h4 className="text-xs font-medium text-[#6B645C] mb-1.5">
                    {isEn ? "Languages" : "Langues"}
                  </h4>
                  <p className="text-sm text-[#4A443E]">
                    {SAMUEL_PROFILE.languages
                      .map((l) => `${l.name} (${l.level})`)
                      .join(" · ")}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-[#1A1816]">
                  {isEn ? "Certifications" : "Certifications"}
                </h3>
                <ul className="space-y-3 text-sm text-[#4A443E]">
                  {SAMUEL_PROFILE.certifications.map((cert) => (
                    <li key={cert.title}>
                      <span className="font-medium text-[#1A1816]">
                        {cert.title}
                      </span>
                      {(cert.issuer || cert.date) && (
                        <span className="block text-xs text-[#6B645C] mt-0.5">
                          {[cert.issuer, cert.date].filter(Boolean).join(" · ")}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Education & Interests */}
        <section
          id="formation"
          className="border-t border-[#1A1816]/10 bg-[#F6F2E9]/60"
        >
          <div className="max-w-6xl mx-auto px-6 py-16 lg:py-20">
            <div className="pb-10 border-b border-[#1A1816]/10">
              <p className="text-xs font-medium text-[#6B645C] mb-2">
                {isEn ? "03. Academic Background" : "03. Formation"}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#1A1816]">
                {isEn
                  ? "Business engineering & commercial law"
                  : "Ingénierie d'affaires & droit"}
              </h2>
            </div>

            <div className="pt-10 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
              {SAMUEL_PROFILE.education.map((edu) => (
                <div
                  key={edu.school}
                  className="pb-6 border-b border-[#1A1816]/8 flex flex-col justify-between"
                >
                  <div>
                    <p className="font-mono-tabular text-xs text-[#6B645C] mb-1">
                      {edu.period}
                    </p>
                    <h3 className="font-display text-2xl font-medium text-[#1A1816]">
                      {edu.school}
                    </h3>
                    <p className="text-sm text-[#4A443E] mt-1">{edu.degree}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-[#5C564E]">
              <p>
                <span className="font-medium text-[#1A1816]">
                  {isEn ? "Interests: " : "Centres d'intérêt : "}
                </span>
                {SAMUEL_PROFILE.interests.join(" · ")}
              </p>
              <a
                href={CV_PDF_PATH}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-[#1F3A32] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                <span>
                  {isEn ? "Open original CV (PDF)" : "Ouvrir le CV original (PDF)"}
                </span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#1A1816]/10 bg-[#FAF7F2]">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6B645C]">
          <p>
            Samuel Saint-Val · Mandy AI
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <a
              href={`mailto:${SAMUEL_PROFILE.email}`}
              className="hover:text-[#1A1816] transition-colors"
            >
              {SAMUEL_PROFILE.email}
            </a>
            <a
              href="tel:+33651782193"
              className="font-mono-tabular hover:text-[#1A1816] transition-colors"
            >
              {SAMUEL_PROFILE.phone}
            </a>
            <a
              href="#top"
              className="hover:text-[#1A1816] transition-colors"
            >
              {isEn ? "Back to top" : "Haut de page"}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
