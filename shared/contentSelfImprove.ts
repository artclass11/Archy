import type { DailyArchitecturalConcept } from "./marathiAutomation";

export interface DailyPublishedRecord {
  dateIso: string;
  slug: string;
  projectId: string;
  marathiTitle: string;
  singlePostId?: string;
  carouselId?: string;
  reelId?: string;
  qualityScore: number;
  qualityBreakdown?: QualityBreakdown;
  healingActions: string[];
  updatedAt: string;
}

export interface AutomationState {
  recentSlugs: string[];
  recentTitles: string[];
  publishedDates: Record<string, DailyPublishedRecord>;
  totalRuns: number;
  lastError?: string | null;
}

export interface MarathiCopyBundle {
  marathiTitle: string;
  marathiPostCaption: string;
  marathiCarouselCaption: string;
  marathiReelCaption: string;
}

export interface QualityBreakdown {
  marathiAuthenticity: number; // max 25
  minimalModernTone: number; // max 25
  architecturalDepth: number; // max 20
  attributionAndStructure: number; // max 15
  hashtagCleanliness: number; // max 15
}

export interface CopyQualityAudit {
  healedCopy: MarathiCopyBundle;
  qualityScore: number;
  breakdown: QualityBreakdown;
  critiqueNotes: string[];
  improvementsApplied: string[];
}

export function createInitialAutomationState(): AutomationState {
  return {
    recentSlugs: [],
    recentTitles: [],
    publishedDates: {},
    totalRuns: 0,
    lastError: null,
  };
}

export function pickNonRepeatingConcept(
  catalog: DailyArchitecturalConcept[],
  state: AutomationState,
  date = new Date()
): DailyArchitecturalConcept {
  if (catalog.length === 0) {
    throw new Error("Architectural concept catalog cannot be empty.");
  }

  const recentSet = new Set(state.recentSlugs.slice(-Math.max(1, catalog.length - 1)));
  const candidates = catalog.filter((item) => !recentSet.has(item.slug));
  const pool = candidates.length > 0 ? candidates : catalog;

  const startOfYear = new Date(Date.UTC(date.getUTCFullYear(), 0, 0));
  const diffDays = Math.floor((date.getTime() - startOfYear.getTime()) / 86_400_000);
  const idx = Math.abs(diffDays + state.totalRuns) % pool.length;
  return pool[idx];
}

function countDevanagariChars(text: string): number {
  const matches = text.match(/[\u0900-\u097F]/g);
  return matches ? matches.length : 0;
}

function countEmojis(text: string): number {
  const matches = text.match(/[\u{1F300}-\u{1FAFF}]/gu);
  return matches ? matches.length : 0;
}

/**
 * Preserves full Devanagari characters INCLUDING combining vowel signs / matras (\p{M})
 * so Marathi hashtags like #मराठीवास्तुकला and #आर्किटेक्चर never split mid-word.
 */
function normalizeHashtags(caption: string, maxHashtags = 10): { text: string; deduped: boolean } {
  const hashtagRegex = /#[\p{L}\p{M}\p{N}_]+/gu;
  const tokens = caption.match(hashtagRegex) ?? [];
  if (tokens.length === 0) return { text: caption, deduped: false };

  const seen = new Set<string>();
  const unique: string[] = [];
  for (const tag of tokens) {
    const key = tag.toLowerCase();
    if (!seen.has(key) && tag.length >= 3) {
      seen.add(key);
      unique.push(tag);
    }
    if (unique.length >= maxHashtags) break;
  }

  const bodyWithoutHashtags = caption
    .replace(hashtagRegex, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const rebuilt = `${bodyWithoutHashtags}\n\n${unique.join(" ")}`.trim();
  return {
    text: rebuilt,
    deduped: unique.length !== tokens.length || rebuilt.length !== caption.trim().length,
  };
}

function sanitizeCaptionField(
  candidate: string,
  fallback: string,
  fieldLabel: string,
  improvements: string[]
): string {
  let text = String(candidate || "")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/\*\*/g, "")
    .replace(/\r\n/g, "\n")
    .trim();

  const safeFallback = String(fallback || "").trim();

  // Heal broken Devanagari drafts or split hashtag fragments
  const hasBrokenDevanagariFragment = /(?:^|\s)[\u093E-\u094D\u0901-\u0903]/u.test(text);
  if (hasBrokenDevanagariFragment) {
    text = text.replace(/(?:^|\s)[\u093E-\u094D\u0901-\u0903][^\s]*/gu, "").trim();
    improvements.push(`Cleaned broken Devanagari fragment in ${fieldLabel}`);
  }

  if (!text || countDevanagariChars(text) < 25) {
    improvements.push(`Restored minimal editorial Marathi copy for ${fieldLabel}`);
    text = safeFallback;
  }

  if (!text.toLowerCase().includes("@arcstudio91")) {
    text = `${text}\n\n@arcstudio91 · @amormagics`;
    improvements.push(`Appended @arcstudio91 attribution to ${fieldLabel}`);
  } else if (!text.toLowerCase().includes("@amormagics")) {
    text = text.replace(/@arcstudio91/i, "@arcstudio91 · @amormagics");
    improvements.push(`Appended @amormagics contact to ${fieldLabel}`);
  }

  const { text: hashtagCleaned, deduped } = normalizeHashtags(text, 10);
  if (deduped) {
    improvements.push(`Normalized intact Marathi/English hashtags in ${fieldLabel}`);
  }
  text = hashtagCleaned;

  if (text.length > 2150) {
    text = `${text.slice(0, 2120).trimEnd()}…`;
    improvements.push(`Trimmed ${fieldLabel} within Instagram character limit`);
  }

  return text;
}

export function validateAndHealMarathiCopy(
  candidate: MarathiCopyBundle,
  fallback: MarathiCopyBundle
): CopyQualityAudit {
  const improvementsApplied: string[] = [];
  const critiqueNotes: string[] = [];

  let marathiTitle = String(candidate.marathiTitle || "").replace(/[*#`]/g, "").trim();
  if (!marathiTitle || countDevanagariChars(marathiTitle) < 6) {
    marathiTitle = fallback.marathiTitle;
    improvementsApplied.push("Restored Marathi architectural title");
  }

  const marathiPostCaption = sanitizeCaptionField(
    candidate.marathiPostCaption,
    fallback.marathiPostCaption,
    "Single Post",
    improvementsApplied
  );
  const marathiCarouselCaption = sanitizeCaptionField(
    candidate.marathiCarouselCaption,
    fallback.marathiCarouselCaption,
    "4-Slide Carousel",
    improvementsApplied
  );
  const marathiReelCaption = sanitizeCaptionField(
    candidate.marathiReelCaption,
    fallback.marathiReelCaption,
    "9:16 Reel",
    improvementsApplied
  );

  // 1. Marathi Authenticity (0–25)
  let marathiAuthenticity = 10;
  const totalDevChars =
    countDevanagariChars(marathiPostCaption) +
    countDevanagariChars(marathiCarouselCaption) +
    countDevanagariChars(marathiReelCaption);
  if (totalDevChars >= 280) marathiAuthenticity += 10;
  else if (totalDevChars >= 180) marathiAuthenticity += 6;
  else critiqueNotes.push("Increase natural Marathi Devanagari architectural storytelling depth");
  if (countDevanagariChars(marathiTitle) >= 10) marathiAuthenticity += 5;

  // 2. Minimal Modern Editorial Tone (0–25)
  let minimalModernTone = 25;
  const totalEmojis = countEmojis(marathiPostCaption) + countEmojis(marathiReelCaption);
  if (totalEmojis > 6) {
    minimalModernTone -= 7;
    critiqueNotes.push("Reduce emoji clutter for a cleaner minimal modern editorial voice");
  }
  if (/!{2,}|\bOMG\b|\bWOW\b/i.test(marathiPostCaption + marathiReelCaption)) {
    minimalModernTone -= 6;
    critiqueNotes.push("Remove hype punctuation to preserve calm architectural tone");
  }
  if (!marathiPostCaption.includes("\n\n")) {
    minimalModernTone -= 4;
    critiqueNotes.push("Add airy paragraph spacing for editorial readability");
  }
  minimalModernTone = Math.max(0, minimalModernTone);

  // 3. Architectural Specificity (0–20)
  let architecturalDepth = 10;
  if (/(ft|sq\.ft|sqm|प्लॉट|भूखंड|क्षेत्रफळ|दिशा)/i.test(marathiPostCaption)) architecturalDepth += 5;
  else critiqueNotes.push("Include plot dimensions and solar orientation specifics");
  if (/(काँक्रीट|दगड|लाकूड|काच|प्रकाश|सावली|हवा|वास्तू)/i.test(marathiPostCaption)) architecturalDepth += 5;
  else critiqueNotes.push("Highlight tactile materials, daylight, and passive ventilation");

  // 4. Attribution & Carousel Structure (0–15)
  let attributionAndStructure = 0;
  if (
    marathiPostCaption.toLowerCase().includes("@arcstudio91") &&
    marathiPostCaption.toLowerCase().includes("@amormagics")
  ) {
    attributionAndStructure += 8;
  }
  if (marathiCarouselCaption.includes("स्लाईड") || /01|02|03|04/.test(marathiCarouselCaption)) {
    attributionAndStructure += 7;
  } else {
    critiqueNotes.push("Structure carousel caption cleanly across all 4 architectural frames");
  }

  // 5. Hashtag Cleanliness (0–15)
  const postTags = marathiPostCaption.match(/#[\p{L}\p{M}\p{N}_]+/gu) ?? [];
  let hashtagCleanliness = 5;
  if (postTags.length >= 6 && postTags.length <= 10) hashtagCleanliness += 10;
  else if (postTags.length >= 4) hashtagCleanliness += 6;
  else critiqueNotes.push("Keep 6–10 intact Marathi and English architectural hashtags");

  const breakdown: QualityBreakdown = {
    marathiAuthenticity,
    minimalModernTone,
    architecturalDepth,
    attributionAndStructure,
    hashtagCleanliness,
  };

  const qualityScore = Math.min(
    100,
    marathiAuthenticity +
      minimalModernTone +
      architecturalDepth +
      attributionAndStructure +
      hashtagCleanliness
  );

  return {
    healedCopy: {
      marathiTitle,
      marathiPostCaption,
      marathiCarouselCaption,
      marathiReelCaption,
    },
    qualityScore,
    breakdown,
    critiqueNotes,
    improvementsApplied,
  };
}
