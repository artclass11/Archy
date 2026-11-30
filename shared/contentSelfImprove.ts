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

export interface CopyQualityAudit {
  healedCopy: MarathiCopyBundle;
  qualityScore: number;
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

function normalizeHashtags(caption: string, maxHashtags = 12): { text: string; deduped: boolean } {
  const tokens = caption.match(/#[\p{L}\p{N}_]+/gu) ?? [];
  if (tokens.length === 0) return { text: caption, deduped: false };

  const seen = new Set<string>();
  const unique: string[] = [];
  for (const tag of tokens) {
    const key = tag.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(tag);
    }
    if (unique.length >= maxHashtags) break;
  }

  const bodyWithoutHashtags = caption
    .replace(/#[\p{L}\p{N}_]+/gu, "")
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
    .trim();

  if (!text || countDevanagariChars(text) < 20) {
    improvements.push(`Restored authentic Marathi copy for ${fieldLabel}`);
    text = fallback.trim();
  }

  if (!text.toLowerCase().includes("@arcstudio91")) {
    text = `${text}\n\nसंपर्क व डिझाइन: @arcstudio91 | @amormagics`;
    improvements.push(`Appended @arcstudio91 attribution to ${fieldLabel}`);
  } else if (!text.toLowerCase().includes("@amormagics")) {
    text = text.replace(/@arcstudio91/i, "@arcstudio91 | @amormagics");
    improvements.push(`Appended @amormagics contact to ${fieldLabel}`);
  }

  const { text: hashtagCleaned, deduped } = normalizeHashtags(text, 12);
  if (deduped) {
    improvements.push(`Normalized hashtags in ${fieldLabel}`);
  }
  text = hashtagCleaned;

  // Enforce Instagram's 2,200-character caption cap with clean boundary
  if (text.length > 2150) {
    text = `${text.slice(0, 2120).trimEnd()}…`;
    improvements.push(`Trimmed ${fieldLabel} within Instagram 2,200-char limit`);
  }

  return text;
}

export function validateAndHealMarathiCopy(
  candidate: MarathiCopyBundle,
  fallback: MarathiCopyBundle
): CopyQualityAudit {
  const improvementsApplied: string[] = [];

  let marathiTitle = String(candidate.marathiTitle || "").replace(/[*#`]/g, "").trim();
  if (!marathiTitle || countDevanagariChars(marathiTitle) < 6) {
    marathiTitle = fallback.marathiTitle;
    improvementsApplied.push("Restored Marathi project title");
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

  let score = 70;
  if (countDevanagariChars(marathiPostCaption) >= 80) score += 10;
  if (countDevanagariChars(marathiCarouselCaption) >= 120) score += 10;
  if (countDevanagariChars(marathiReelCaption) >= 60) score += 5;
  if (marathiCarouselCaption.includes("स्लाईड")) score += 5;

  return {
    healedCopy: {
      marathiTitle,
      marathiPostCaption,
      marathiCarouselCaption,
      marathiReelCaption,
    },
    qualityScore: Math.min(100, score),
    improvementsApplied,
  };
}
