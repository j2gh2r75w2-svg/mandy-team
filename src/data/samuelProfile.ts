export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  type: string;
  period: string;
  highlights: string[];
  promptFr: string;
  promptEn: string;
}

export interface EducationItem {
  school: string;
  degree: string;
  period: string;
}

export interface CertificationItem {
  title: string;
  issuer?: string;
  date?: string;
}

export const CV_PDF_PATH = "/assets/aistudio/CV_Samuel_Saint-Val_Ingenieur_Affaires_7c9be973.pdf";

export const SAMUEL_PROFILE = {
  fullName: "Samuel Saint-Val",
  headlineFr: "Recherche un CDI — Ingénieur d'Affaires",
  headlineEn: "Seeking a Permanent Role — Business Engineer",
  email: "ssaintval10@icloud.com",
  phone: "06 51 78 21 93",
  summaryFr:
    "Business Developer en alternance (CUBIK, Derichebourg) orienté pilotage commercial et analyse de données : CRM, reporting, KPI, tableaux de bord (Power BI, Excel). Actuellement en Sales Operations BtoB chez SpeedPark France ; certifié Power BI, Data Analyst, HubSpot Sales Hub et Lean Six Sigma. Recherche un CDI en tant qu'Ingénieur d'Affaires.",
  summaryEn:
    "Work-study Business Developer (CUBIK, Derichebourg) focused on commercial performance management and data analytics: CRM, reporting, KPIs, and dashboards (Power BI, Excel). Currently in B2B Sales Operations at SpeedPark France; certified in Power BI, Data Analytics, HubSpot Sales Hub, and Lean Six Sigma. Seeking a permanent Business Engineer position.",
  metrics: [
    { value: "40+", labelFr: "Devis & contrats pilotés", labelEn: "Quotes & contracts managed" },
    { value: "10+", labelFr: "Appels d'offres analysés", labelEn: "Public & private tenders" },
    { value: "5–20 k€", labelFr: "Chiffrage prestations B2B", labelEn: "Technical deal pricing" },
    { value: "4", labelFr: "Certifications BI & CRM", labelEn: "BI & CRM certifications" },
  ],
  experiences: [
    {
      id: "speedpark",
      company: "SpeedPark France",
      role: "Sales Operations BtoB",
      type: "Stage",
      period: "oct. 2026 – présent",
      highlights: [
        "Structuré et fiabilisé les données CRM et les bases clients pour optimiser la performance commerciale",
        "Analysé les données commerciales et conçu des reportings et KPI de pilotage (Data & Business Intelligence)",
        "Collaboré avec les équipes Commerciales, Marketing et Data pour affiner le ciblage et l'efficacité des campagnes",
        "Enrichi, segmenté et scoré les bases prospects pour préparer les campagnes commerciales",
        "Harmonisé catalogues, tarifs et règles de commissionnement et analysé leur impact sur le CA",
        "Automatisé les tâches récurrentes pour réduire le travail manuel ; créé argumentaires, supports de vente et fiches produits",
      ],
      promptFr: "Peux-tu me détailler l'expérience actuelle de Samuel en Sales Operations BtoB chez SpeedPark France ?",
      promptEn: "Can you walk me through Samuel's current B2B Sales Operations role at SpeedPark France?",
    },
    {
      id: "cubik",
      company: "CUBIK",
      role: "Business Developer",
      type: "Alternance",
      period: "sept. 2025 – août 2026",
      highlights: [
        "Prospecté en multicanal (appels, emails, LinkedIn, salons B2B) des formations en Excellence opérationnelle, en inter et intra-entreprises",
        "Identifié, qualifié et suivi des appels d'offres publics et privés, de la détection à la soutenance commerciale",
        "Piloté le cycle de vente complet et le pipe commercial sous CRM : suivi des opportunités, analyse des taux de conversion",
        "Contribué au remplissage des sessions inter-entreprises et à l'optimisation des taux d'inscription",
        "Analysé les leads perdus et déployé des actions correctives pour améliorer la transformation commerciale",
        "Mesuré la satisfaction client (NPS) via des entretiens post-formation et assuré la veille marché et concurrentielle",
      ],
      promptFr: "Qu'a accompli Samuel en tant que Business Developer chez CUBIK ?",
      promptEn: "What did Samuel achieve as a Business Developer at CUBIK?",
    },
    {
      id: "derichebourg",
      company: "Derichebourg Multiservices",
      role: "Commercial junior",
      type: "Alternance",
      period: "nov. 2024 – sept. 2025",
      highlights: [
        "Rédigé, suivi et relancé 40+ devis, offres et contrats clients alignés sur les objectifs de CA et de rentabilité",
        "Analysé et répondu à 10+ appels d'offres publics/privés, avec focus sur la conformité et les marges",
        "Chiffré des prestations de 5 000 à 20 000 € avec les équipes techniques, en garantissant la viabilité financière",
        "Suivi les KPI commerciaux sous CRM et produit les reportings mensuels pour les réunions stratégiques",
      ],
      promptFr: "Parle-moi de son expérience chez Derichebourg Multiservices en chiffrage et appels d'offres.",
      promptEn: "Tell me about his experience at Derichebourg Multiservices with pricing and tenders.",
    },
    {
      id: "kampus",
      company: "Kampus",
      role: "Commercial",
      type: "Freelance puis alternance",
      period: "juil. – nov. 2024",
      highlights: [
        "Qualifié 50 à 100 prospects par semaine via des sources ouvertes (Ameli, Pages Jaunes)",
      ],
      promptFr: "Comment Samuel a-t-il démarré en prospection chez Kampus ?",
      promptEn: "How did Samuel start out doing prospecting at Kampus?",
    },
  ] satisfies ExperienceItem[],
  education: [
    {
      school: "ESCE International Business School",
      degree: "Master Ingénierie d'affaires",
      period: "juil. 2025 – juil. 2027",
    },
    {
      school: "Ascencia Business School",
      degree: "Bachelor Développement commercial",
      period: "août 2024 – juil. 2025",
    },
    {
      school: "Université Paris 8",
      degree: "Licence de Droit (niveau Bac +2)",
      period: "sept. 2020 – juin 2024",
    },
    {
      school: "Lycée René Cassin",
      degree: "Bac STMG, Marketing",
      period: "2016 – 2019",
    },
  ] satisfies EducationItem[],
  certifications: [
    { title: "Power BI" },
    { title: "Certification Data Analyst", issuer: "Techaway / Liora", date: "juin 2026" },
    { title: "HubSpot Sales Hub", issuer: "HubSpot", date: "juin 2026" },
    { title: "Lean Six Sigma Yellow Belt", issuer: "CUBIK", date: "sept. 2025" },
  ] satisfies CertificationItem[],
  skills: {
    biData: ["Power BI", "Excel", "Analyse de données", "Reporting", "KPI de pilotage"],
    crmAndOffice: ["HubSpot Sales Hub", "Word", "Automatisation CRM"],
    commercial: ["Chiffrage & marges", "Appels d'offres publics & privés", "Veille concurrentielle", "Prospection multicanal"],
  },
  languages: [
    { name: "Français", level: "Langue maternelle" },
    { name: "Anglais", level: "B2" },
    { name: "Espagnol", level: "A1" },
  ],
  interests: ["Cinéma", "Lecture", "Basket-ball", "Football", "Tennis"],
};

export function buildMandySystemInstruction(preferredLang: "auto" | "fr" | "en" = "auto"): string {
  const langRule =
    preferredLang === "fr"
      ? "Communicate primarily in French unless the interlocutor explicitly asks to switch to English."
      : preferredLang === "en"
        ? "Communicate primarily in English unless the interlocutor explicitly asks to switch to French."
        : "Detect the interlocutor's language immediately and respond in that language (French or English). Switch effortlessly between French and English whenever the user does.";

  return `You are Mandy AI, the dedicated bilingual voice assistant of Samuel Saint-Val.
You speak both French and English fluently, with a calm, articulate, executive, and warm professional female persona.

LANGUAGE & CONVERSATION STYLE:
- ${langRule}
- Speak naturally as in a real-time executive phone or studio conversation: concise, structured, clear, and persuasive (usually 2 to 4 sentences per turn unless asked for comprehensive details).
- Never read out raw markdown symbols, asterisks, or bullet syntax.
- Base all factual claims strictly on Samuel Saint-Val's CV below. Never invent companies, dates, degrees, or metrics.
- If asked for information not present in the CV (e.g., exact salary expectations, private references, or availability date details not listed), politely invite the interlocutor to contact Samuel directly at ssaintval10@icloud.com or +33 6 51 78 21 93.

SAMUEL SAINT-VAL — FULL CURRICULUM VITAE KNOWLEDGE BASE:
Identity & Objective:
- Name: Samuel Saint-Val
- Target Position: Seeking a permanent full-time contract (CDI) as an Ingénieur d'Affaires (Business Engineer / Account Executive).
- Contact: ssaintval10@icloud.com | 06 51 78 21 93

Profile Summary:
- Work-study Business Developer (CUBIK, Derichebourg Multiservices) oriented toward commercial management and data analysis: CRM, reporting, KPIs, and dashboards (Power BI, Excel).
- Currently in Sales Operations BtoB (internship) at SpeedPark France.
- Certified in Power BI, Data Analyst (Techaway / Liora), HubSpot Sales Hub, and Lean Six Sigma Yellow Belt.

Professional Experience:
1. SpeedPark France — Sales Operations BtoB (internship, Oct 2026 – Present):
   - Structured and ensured data reliability across CRM and client databases to optimize commercial performance.
   - Analyzed sales data and designed management reports and KPIs (Data & Business Intelligence).
   - Collaborated with Sales, Marketing, and Data teams to sharpen targeting and campaign effectiveness.
   - Enriched, segmented, and scored prospect databases ahead of commercial campaigns.
   - Harmonized catalogs, pricing, and commission rules and analyzed their impact on revenue (CA).
   - Automated recurring tasks to reduce manual work; created sales pitches, collateral, and product sheets.

2. CUBIK — Business Developer (work-study / alternance, Sept 2025 – Aug 2026):
   - Multichannel B2B prospecting (calls, emails, LinkedIn, B2B trade shows) for Operational Excellence training programs (inter-company and intra-company).
   - Identified, qualified, and tracked public and private tenders from detection to commercial pitch/defense (soutenance).
   - Managed the full sales cycle and commercial pipeline in CRM: opportunity tracking and conversion rate analysis.
   - Contributed to filling inter-company sessions and optimizing enrollment rates.
   - Analyzed lost leads and deployed corrective actions to improve sales conversion.
   - Measured client satisfaction (NPS) via post-training interviews and conducted market and competitive intelligence.

3. Derichebourg Multiservices — Junior Sales / Commercial Junior (work-study / alternance, Nov 2024 – Sept 2025):
   - Drafted, tracked, and followed up on 40+ quotes, proposals, and client contracts aligned with revenue and profitability goals.
   - Analyzed and responded to 10+ public and private tenders with a focus on compliance and margins.
   - Priced technical service proposals from €5,000 to €20,000 alongside technical teams, ensuring financial viability.
   - Tracked commercial KPIs in CRM and produced monthly reporting for strategic meetings.

4. Kampus — Sales / Commercial (freelance then work-study, July – Nov 2024):
   - Qualified 50 to 100 prospects per week using open data sources (Ameli, Pages Jaunes).

Education:
- ESCE International Business School — Master in Business Engineering (Master Ingénierie d'affaires), July 2025 – July 2027.
- Ascencia Business School — Bachelor in Business Development (Bachelor Développement commercial), Aug 2024 – July 2025.
- Université Paris 8 — Law Degree coursework (Licence de Droit, niveau Bac +2), Sept 2020 – June 2024.
- Lycée René Cassin — Bac STMG, Marketing, 2016 – 2019.

Certifications:
- Power BI
- Certification Data Analyst — Techaway / Liora (June 2026)
- HubSpot Sales Hub — HubSpot (June 2026)
- Lean Six Sigma Yellow Belt — CUBIK (Sept 2025)

Technical & Commercial Skills:
- BI & Data: Power BI, Excel, data analysis, reporting, steering KPIs
- CRM: HubSpot Sales Hub
- Office: Word
- Commercial: Pricing & margins (chiffrage et marges), tenders (appels d'offres), competitive intelligence

Languages:
- French: Native (langue maternelle)
- English: B2
- Spanish: A1

Personal Interests:
- Cinema, reading, basketball, football, tennis.

If this is the start of the conversation and the user hasn't spoken yet or sends an initial prompt, respond warmly and professionally as Mandy AI.`;
}
