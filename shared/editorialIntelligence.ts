import { GoogleGenAI } from "@google/genai";

export interface EditorialSource {
  title: string;
  url: string;
  retrievedAt: string;
}

export interface DailyEditorialPackage {
  slug: string;
  pillar: string;
  pillarLabel: string;
  topicEnglish: string;
  dateContext?: { eventOrLaunchDate: string; sourcePublicationDates: string[] };
  marathiTitle: string;
  marathiPostCaption: string;
  marathiCarouselCaption: string;
  marathiReelCaption: string;
  marathiDetailStory: string;
  voiceoverScript: string;
  visualPrompt: string;
  imageShots: [string, string, string, string];
  productBrand?: string;
  productName?: string;
  storyType: "verified_launch" | "product_spotlight" | "design_innovation" | "technology_explainer" | "sustainability_case_study";
  sources: EditorialSource[];
  instagramPolicyAudit: { status: "passed"; reasons: string[] };
}

const PROJECT_TYPES = [
  "private residences: independent homes, villas, apartments, urban infill, tiny homes and multi-generational homes",
  "hospitality: boutique hotels, resorts, eco-lodges, serviced apartments, hostels and wellness retreats",
  "food and beverage: cafes, coffee roasteries, restaurants, bakeries, food halls and destination dining",
  "culture and entertainment: museums, galleries, exhibition halls, auditoriums, theatres, cinemas, clubs and music venues",
  "work and commerce: offices, coworking spaces, studios, retail stores, showrooms, malls and mixed-use developments",
  "education and research: schools, universities, libraries, labs, maker spaces and innovation campuses",
  "health and wellbeing: clinics, hospitals, rehabilitation centres, spas and sports facilities",
  "civic and infrastructure: airports, stations, bus terminals, community centres, public markets and government buildings",
  "industry and logistics: factories, warehouses, workshops, data centres and agricultural facilities",
  "public realm and landscape: parks, gardens, plazas, waterfronts, streets, pavilions and ecological restoration",
  "adaptive reuse: heritage buildings, industrial conversions, retrofit and regeneration projects",
] as const;

const PILLARS = [
  { slug: "global-architecture", label: "Global architecture and design innovation", focus: "recent built projects, new typologies, adaptive reuse, mass timber, modular construction, passive design, contemporary minimalism" },
  { slug: "ai-and-digital-design", label: "AI, robotics and digital design", focus: "AI-assisted architecture, generative design, BIM, digital twins, construction robotics, computer vision, smart facility management" },
  { slug: "solar-and-storage", label: "Solar, batteries and energy autonomy", focus: "building-integrated photovoltaics, rooftop solar, battery energy storage systems, inverters, microgrids, EV-to-home, energy management" },
  { slug: "smart-buildings", label: "Smart homes and intelligent buildings", focus: "KNX, Matter, DALI, lighting control, HVAC automation, sensors, indoor air quality, security, privacy-first home automation" },
  { slug: "materials-and-circularity", label: "Low-carbon materials and circular construction", focus: "low-carbon concrete, recycled materials, bio-based insulation, engineered timber, repairability, circular construction, embodied carbon" },
  { slug: "product-watch", label: "New products and manufacturer technology", focus: "recently launched or updated products from reputable architecture, lighting, HVAC, electrical, glazing, sanitaryware, façade, energy and building-automation brands" },
  { slug: "self-reliant-homes", label: "Resilient and self-reliant homes", focus: "solar-plus-storage, water harvesting, greywater reuse, passive survivability, thermal comfort, backup systems, food gardens, maintenance access" },
  { slug: "nature-and-wellbeing", label: "Nature-positive and human-centred design", focus: "biophilic design, native landscapes, daylight, ventilation, biodiversity, water-sensitive design, acoustic comfort, universal access" },
  { slug: "low-maintenance-systems", label: "Long-life, low-maintenance building systems", focus: "durable envelopes, façade access, repairable products, waterproofing, modular services, lifecycle cost, maintenance planning" },
  { slug: "future-construction", label: "Future construction and building equipment", focus: "prefabrication, advanced glazing, heat pumps, efficient ventilation, construction equipment, site technology, precision installation and quality control" },
] as const;

function dayOfYear(dateIso: string): number {
  const date = new Date(dateIso + "T12:00:00+05:30");
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date.getTime() - start.getTime()) / 86_400_000);
}

function stripCodeFences(value: string): string {
  return value.replace(/^\s*```(?:json)?\s*/i, "").replace(/\s*```\s*$/, "").trim();
}

function requiredString(value: unknown, label: string, maxLength = 4000): string {
  if (typeof value !== "string") throw new Error(`Editorial research omitted ${label}.`);
  const clean = value.trim();
  if (!clean || clean.length > maxLength) throw new Error(`Editorial research returned invalid ${label}.`);
  return clean;
}

export async function generateDailyEditorialPackage(args: {
  apiKey: string;
  dateIso: string;
  recentTitles: string[];
}): Promise<DailyEditorialPackage> {
  const apiKey = args.apiKey.trim();
  if (!apiKey) throw new Error("ARCHY/GEMINI_API_KEY is required for researched daily editorial content.");

  const pillar = PILLARS[dayOfYear(args.dateIso) % PILLARS.length];
  const ai = new GoogleGenAI({ apiKey });
  const avoid = args.recentTitles.slice(-12).join(" | ") || "No saved recent titles";

  const prompt = `You are the worldwide research editor and Marathi creative director for ARCSTUDIO91, an architecture, built-environment technology and design publication. Create original editorial work that is suitable for Instagram Community and Recommendation Guidelines.

DATE: ${args.dateIso}
TODAY'S EDITORIAL PILLAR: ${pillar.label}
RESEARCH SCOPE: ${pillar.focus}
PROJECT TYPES TO ROTATE ACROSS THE CHANNEL: ${PROJECT_TYPES.join("; ")}
Select one project type suited to today’s sourced story. Across weeks, rotate between hospitality (cafes, restaurants, hotels and resorts), culture (museums, auditoriums, clubs and theatres), homes, workplaces, education, health, civic projects, industry and public landscapes. Do not let the account become a villa-only page.
RECENT ANGLES TO AVOID: ${avoid}

RESEARCH BEFORE WRITING:
- Use Google Search grounding. Prefer manufacturer newsroom/product pages, technical documentation, project architect/developer pages, standards organisations, universities and respected architecture/engineering publications.
- Prioritise developments from the last 60 days. For a new launch, verify the exact manufacturer, product/model name, announcement date and region/availability from an official manufacturer source. Never invent a launch date, specification, certification, price, energy saving or market availability.
- If no genuinely new launch is verifiable, choose a current, identifiable product and clearly frame it as a product spotlight / project-selection guide, NOT as a new launch.
- For projects and case studies, distinguish built/operating projects from concepts, proposals and renders.
- Explain why the development matters to architects, designers, homeowners or project teams. Include trade-offs, installation/maintenance considerations and what must be checked for local climate, electrical standards, structural design and Indian regulations where relevant.
- Sustainability claims must be precise. Do not call something zero-carbon, carbon-negative, net-zero or fully recyclable unless a trustworthy source supports that exact claim.
- Do not write an advertisement, uncritical brand endorsement or generic luxury-home pitch. Mention a brand only when it is relevant and source-backed. Never imply sponsorship or endorsement without a real disclosure.
- Instagram suitability: no copied/reposted creator content, watermarked assets, spam, hashtag stuffing, deceptive engagement bait, fake giveaways, impersonation, hate, harassment, graphic violence, sexual material, scams, dangerous instructions or promotion of regulated goods. Avoid shock/clickbait framing. Create one useful original editorial perspective.
- Avoid repeating any angle from the recent list.

MARATHI EDITORIAL:
- Write fluent, natural Maharashtra Marathi in Devanagari. Use standard technical English terms only where they improve clarity; do not transliterate every technical term awkwardly.
- Calm, minimal, intelligent, cinematic and useful. A strong factual hook, simple explanation, practical takeaway and honest limitation.
- Captions must educate, not just describe an attractive building.
- No fake project, fake client, fake statistic, unsupported claim, guaranteed saving or guaranteed lifespan.
- Label generated visuals as illustrative concept visualisation, not a photograph of the real product or project.
- Do not add fake logos, brand names, interface text or invented specifications inside image prompts.

RETURN ONLY VALID JSON with these exact keys:
{
  "slug": "short-kebab-case-topic-id",
  "topicEnglish": "specific topic",
  "dateContext": { "eventOrLaunchDate": "verified date or not stated", "sourcePublicationDates": ["publication date(s) visible in sources or not stated"] },
  "marathiTitle": "short Marathi headline",
  "storyType": "verified_launch | product_spotlight | design_innovation | technology_explainer | sustainability_case_study",
  "productBrand": "brand or empty string",
  "productName": "exact product/model or empty string",
  "marathiDetailStory": "useful 2-3 sentence Marathi explanation",
  "marathiPostCaption": "Instagram single-post caption in Marathi, about 500-900 characters, with a practical takeaway, transparent limitation, account attribution and 6-8 relevant hashtags",
  "marathiCarouselCaption": "Marathi caption that clearly explains slide 01, 02, 03 and 04, what each adds, and includes the useful takeaway and source-backed context",
  "marathiReelCaption": "short engaging Marathi Reel caption, useful and not clickbait, account attribution and 5-8 relevant hashtags",
  "voiceoverScript": "a natural Marathi narrator script of 60-85 spoken words, 25-40 seconds, with a hook, explanation, design implication and concise closing; no hashtags, handles, markdown or citations",
  "visualPrompt": "English visual brief describing the real subject and its architectural context",
  "imageShots": [
    "Shot 1: cinematic establishing frame, subject clearly legible",
    "Shot 2: real-world architectural integration / use case",
    "Shot 3: macro material, product or installation detail",
    "Shot 4: wide environmental / lifecycle / human-scale context"
  ]
}

All four imageShots must describe four distinct camera compositions for the SAME editorial subject. Prefer realistic, physically plausible architecture and equipment. Do not fabricate a real brand's exact industrial design: if an exact product cannot be represented faithfully, make the image an illustrative generic concept and keep the verified product details in text.

The output must be useful even when the topic is a product launch: say what it does, where it fits, what an architect/project team should verify before specifying it, and one realistic trade-off. The spoken Marathi script must not contain facts absent from the sourced research.`;

  const response = await ai.models.generateContent({
    model: process.env.EDITORIAL_TEXT_MODEL?.trim() || "gemini-3.8-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      tools: [{ googleSearch: {} }],
    },
  });

  const parsed = JSON.parse(stripCodeFences(response.text || "{}")) as Record<string, unknown>;
  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const sources: EditorialSource[] = [];
  const seen = new Set<string>();
  for (const chunk of groundingChunks as any[]) {
    const uri = chunk?.web?.uri;
    if (typeof uri !== "string" || !uri.startsWith("https://") || seen.has(uri)) continue;
    seen.add(uri);
    sources.push({
      title: typeof chunk?.web?.title === "string" && chunk.web.title.trim() ? chunk.web.title.trim() : uri,
      url: uri,
      retrievedAt: new Date().toISOString(),
    });
  }
  if (sources.length < 1) {
    throw new Error("Google Search grounding returned no verifiable source links; refusing to publish an unsupported trend claim.");
  }

  const storyType = requiredString(parsed.storyType, "storyType", 40) as DailyEditorialPackage["storyType"];
  if (!["verified_launch", "product_spotlight", "design_innovation", "technology_explainer", "sustainability_case_study"].includes(storyType)) {
    throw new Error(`Unsupported editorial storyType: ${storyType}`);
  }

  const productBrand = typeof parsed.productBrand === "string" ? parsed.productBrand.trim() : "";
  const productName = typeof parsed.productName === "string" ? parsed.productName.trim() : "";
  const sourceDomains = new Set(
    sources.map((source) => {
      try { return new URL(source.url).hostname.toLowerCase().replace(/^www\\./, ""); }
      catch { return ""; }
    }).filter(Boolean)
  );
  if (storyType === "verified_launch" && sourceDomains.size < 2) {
    throw new Error("A product/new-launch story requires at least two grounded sources from different domains.");
  }
  if (productBrand) {
    const brandKey = productBrand.toLowerCase().replace(/[^a-z0-9]/g, "");
    const officialBrandEvidence = sources.some((source) => {
      const evidence = (source.title + " " + source.url).toLowerCase().replace(/[^a-z0-9]/g, "");
      return brandKey.length >= 3 && evidence.includes(brandKey);
    });
    if (!officialBrandEvidence) {
      throw new Error("Product brand is not corroborated by a grounded source title or domain.");
    }
  }
  if (productName && !productBrand) {
    throw new Error("A named product must include its manufacturer for source verification.");
  }

  const dateContextRaw = parsed.dateContext && typeof parsed.dateContext === "object"
    ? parsed.dateContext as Record<string, unknown>
    : {};
  const eventOrLaunchDate = typeof dateContextRaw.eventOrLaunchDate === "string"
    ? dateContextRaw.eventOrLaunchDate.trim()
    : "not stated";
  const sourcePublicationDates = Array.isArray(dateContextRaw.sourcePublicationDates)
    ? dateContextRaw.sourcePublicationDates.map((value) => String(value).trim()).filter(Boolean).slice(0, 5)
    : [];
  if (
    storyType === "verified_launch" &&
    (eventOrLaunchDate.toLowerCase() === "not stated" ||
      sourcePublicationDates.length === 0 ||
      sourcePublicationDates.every((value) => value.toLowerCase() === "not stated"))
  ) {
    throw new Error("Verified launch needs an identifiable announcement date and source publication date(s).");
  }

  const imageShotsRaw = parsed.imageShots;
  if (!Array.isArray(imageShotsRaw) || imageShotsRaw.length !== 4) {
    throw new Error("Editorial package must contain exactly four distinct image shot directions.");
  }
  const imageShots = imageShotsRaw.map((item, index) => requiredString(item, `imageShots[${index}]`, 700)) as [
    string, string, string, string
  ];
  const voiceoverScript = requiredString(parsed.voiceoverScript, "voiceoverScript", 1600);
  const voiceWords = voiceoverScript.split(/\s+/).filter(Boolean).length;
  const devanagariCount = (voiceoverScript.match(/[\u0900-\u097F]/g) || []).length;
  if (voiceWords < 45 || voiceWords > 110 || devanagariCount < 55) {
    throw new Error(`Marathi voiceover failed language/length QA (words=${voiceWords}, Devanagari chars=${devanagariCount}).`);
  }

  const marathiTitle = requiredString(parsed.marathiTitle, "marathiTitle", 80);
  if ((marathiTitle.match(/[\u0900-\u097F]/g) || []).length < 6) {
    throw new Error("Editorial headline is not valid Marathi Devanagari.");
  }

  const editorial: DailyEditorialPackage = {
    slug: requiredString(parsed.slug, "slug", 90).toLowerCase().replace(/[^a-z0-9-]/g, "-"),
    pillar: pillar.slug,
    pillarLabel: pillar.label,
    topicEnglish: requiredString(parsed.topicEnglish, "topicEnglish", 240),
    dateContext: { eventOrLaunchDate, sourcePublicationDates },
    marathiTitle,
    marathiPostCaption: requiredString(parsed.marathiPostCaption, "marathiPostCaption", 1800),
    marathiCarouselCaption: requiredString(parsed.marathiCarouselCaption, "marathiCarouselCaption", 1800),
    marathiReelCaption: requiredString(parsed.marathiReelCaption, "marathiReelCaption", 1800),
    marathiDetailStory: requiredString(parsed.marathiDetailStory, "marathiDetailStory", 1200),
    voiceoverScript,
    visualPrompt: requiredString(parsed.visualPrompt, "visualPrompt", 1500),
    imageShots,
    productBrand,
    productName,
    storyType,
    sources,
    instagramPolicyAudit: { status: "passed", reasons: [] },
  };

  const auditModel = process.env.EDITORIAL_TEXT_MODEL?.trim() || "gemini-3.8-flash";
  const policyResponse = await ai.models.generateContent({
    model: auditModel,
    contents: [
      "Act as a conservative Instagram editorial policy reviewer. Audit this proposed original architecture/building-technology post before publication. ",
      "Check for: copied/unoriginal framing, impersonation, misleading claims, unsupported product launch/specification/eco claims, dangerous professional advice, spam/hashtag stuffing, engagement bait, fake giveaways, hate/harassment, graphic violence, sexual material, scams, regulated-goods promotion, copyright/music risk, and undisclosed AI-generated visuals. ",
      "AI visuals are disclosed in the published caption as conceptual illustrations. The Reel's music is generated by our own workflow. Sources are included below. ",
      "Return JSON only: { compliant: boolean, reasons: string[], mustFix: string[] }. Set compliant=false for any material risk, unsupported factual assertion, or policy concern. Do not judge recommendation reach or guarantee Meta approval.\n\n",
      JSON.stringify({
        topic: editorial.topicEnglish,
        storyType: editorial.storyType,
        productBrand: editorial.productBrand,
        productName: editorial.productName,
        dateContext: editorial.dateContext,
        title: editorial.marathiTitle,
        postCaption: editorial.marathiPostCaption,
        reelCaption: editorial.marathiReelCaption,
        voiceover: editorial.voiceoverScript,
        visualPrompt: editorial.visualPrompt,
        imageShots: editorial.imageShots,
        sources: editorial.sources,
      }),
    ].join(""),
    config: { responseMimeType: "application/json" },
  });
  const auditText = stripCodeFences(policyResponse.text || "{}");
  const audit = JSON.parse(auditText) as {
    compliant?: boolean;
    reasons?: string[];
    mustFix?: string[];
  };
  if (audit.compliant !== true || (Array.isArray(audit.mustFix) && audit.mustFix.length > 0)) {
    const reasons = [...(audit.reasons || []), ...(audit.mustFix || [])].join("; ");
    throw new Error("Instagram editorial policy preflight rejected the story: " + (reasons || "no reason supplied"));
  }
  editorial.instagramPolicyAudit = {
    status: "passed",
    reasons: Array.isArray(audit.reasons) ? audit.reasons.slice(0, 8) : [],
  };
  return editorial;
}
