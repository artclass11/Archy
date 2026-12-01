import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import "dotenv/config";
import {
  generateBlenderPythonScript,
  generateFreeCadScript,
  generateFreeOpenSourcePlan,
  generateUnrealEngine5Script,
  generateWavefrontObj,
} from "../shared/opensourceArch";
import {
  DAILY_CONCEPT_CATALOG,
  generateMarathiSocialPack,
  type DailyArchitecturalConcept,
} from "../shared/marathiAutomation";
import {
  createInitialAutomationState,
  pickNonRepeatingConcept,
  validateAndHealMarathiCopy,
  type AutomationState,
  type DailyPublishedRecord,
  type MarathiCopyBundle,
  type QualityBreakdown,
} from "../shared/contentSelfImprove";
import { generateArchitecturePlan } from "../server/gemini";
import { generateDailyEditorialPackage, type EditorialSource, type DailyEditorialPackage } from "../shared/editorialIntelligence";
import { buildMarathiVoiceover, renderCinematicReel } from "./cinematicAudio";
import {
  type BufferQueueMode,
  publishInstagramCarousel,
  publishInstagramReel,
  publishInstagramSinglePost,
  resolveInstagramChannel,
} from "../server/bufferClient";

interface DailyMetadataPayload {
  projectId: string;
  slug: string;
  dateIso: string;
  marathiTitle: string;
  marathiPostCaption: string;
  marathiCarouselCaption: string;
  marathiReelCaption: string;
  slideAltTexts: [string, string, string, string];
  imageFiles: [string, string, string, string];
  reelFile: string;
  qualityScore: number;
  qualityBreakdown?: QualityBreakdown;
  healingActions: string[];
  pillar?: string;
  topicEnglish?: string;
  storyType?: string;
  productBrand?: string;
  productName?: string;
  sources?: EditorialSource[];
  voiceoverScript?: string;
  voiceoverFile?: string;
  voiceoverStatus?: string;
  instagramPolicyAudit?: { status: "passed"; reasons: string[] } | null;
  dateContext?: { eventOrLaunchDate: string; sourcePublicationDates: string[] };
}

const ARGS = new Set(process.argv.slice(2));
const MODE_PREPARE = ARGS.has("--prepare-media-only");
const MODE_PUBLISH = ARGS.has("--publish");
const MODE_DRY_RUN = ARGS.has("--dry-run") || (!MODE_PREPARE && !MODE_PUBLISH);

function getMediaRoot(): string {
  return path.resolve(process.cwd(), "daily-media");
}

function getStatePath(): string {
  return path.join(getMediaRoot(), "automation-state.json");
}

function loadAutomationState(): AutomationState {
  const statePath = getStatePath();
  if (!fs.existsSync(statePath)) {
    return createInitialAutomationState();
  }
  try {
    const raw = JSON.parse(fs.readFileSync(statePath, "utf8")) as Partial<AutomationState>;
    return {
      recentSlugs: Array.isArray(raw.recentSlugs) ? raw.recentSlugs.slice(-24) : [],
      recentTitles: Array.isArray(raw.recentTitles) ? raw.recentTitles.slice(-24) : [],
      publishedDates: raw.publishedDates && typeof raw.publishedDates === "object" ? raw.publishedDates : {},
      totalRuns: typeof raw.totalRuns === "number" ? raw.totalRuns : 0,
      lastError: raw.lastError ?? null,
    };
  } catch {
    return createInitialAutomationState();
  }
}

function saveAutomationState(state: AutomationState): void {
  const mediaRoot = getMediaRoot();
  fs.mkdirSync(mediaRoot, { recursive: true });
  fs.writeFileSync(getStatePath(), JSON.stringify(state, null, 2), "utf8");
}

function commandExists(cmd: string): boolean {
  try {
    execFileSync("which", [cmd], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function isValidJpegFile(filePath: string): boolean {
  if (!fs.existsSync(filePath)) return false;
  const stat = fs.statSync(filePath);
  if (stat.size < 5_000) return false;
  const fd = fs.openSync(filePath, "r");
  try {
    const buf = Buffer.alloc(3);
    fs.readSync(fd, buf, 0, 3, 0);
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  } finally {
    fs.closeSync(fd);
  }
}

function isValidMp4File(filePath: string): boolean {
  if (!fs.existsSync(filePath)) return false;
  const stat = fs.statSync(filePath);
  if (stat.size < 25_000) return false;
  const fd = fs.openSync(filePath, "r");
  try {
    const buf = Buffer.alloc(12);
    fs.readSync(fd, buf, 0, 12, 0);
    return buf.subarray(4, 8).toString("ascii") === "ftyp";
  } finally {
    fs.closeSync(fd);
  }
}

function renderSingleSvgToJpg(svgPath: string, jpgPath: string): void {
  const hasRsvg = commandExists("rsvg-convert");
  const pngPath = `${jpgPath}.tmp.png`;
  try {
    if (hasRsvg) {
      execFileSync("rsvg-convert", ["-w", "1080", "-h", "1350", "-o", pngPath, svgPath], {
        stdio: "inherit",
      });
      execFileSync("ffmpeg", ["-y", "-i", pngPath, "-q:v", "2", jpgPath], {
        stdio: "ignore",
      });
    } else {
      execFileSync(
        "ffmpeg",
        ["-y", "-i", svgPath, "-vf", "scale=1080:1350", "-q:v", "2", jpgPath],
        { stdio: "ignore" }
      );
    }
  } finally {
    if (fs.existsSync(pngPath)) fs.unlinkSync(pngPath);
  }
}

function renderSvgSlidesToJpg(
  outDir: string,
  svgFiles: [string, string, string, string]
): [string, string, string, string] {
  const hasFfmpeg = commandExists("ffmpeg");

  if (!hasFfmpeg) {
    throw new Error(
      "Missing ffmpeg tool. Install ffmpeg (and optionally librsvg2-bin) to render Instagram JPEGs and 9:16 MP4 reels."
    );
  }

  const jpgNames: [string, string, string, string] = [
    "01_hero.jpg",
    "02_interior.jpg",
    "03_detail.jpg",
    "04_wide.jpg",
  ];

  for (let i = 0; i < 4; i++) {
    renderSingleSvgToJpg(path.join(outDir, svgFiles[i]), path.join(outDir, jpgNames[i]));
  }

  return jpgNames;
}

async function verifyPublicMediaUrl(url: string): Promise<void> {
  const parsed = new URL(url);
  if (parsed.protocol !== "https:") {
    throw new Error(`Media URL must use HTTPS for Buffer publishing: ${url}`);
  }

  let lastStatus = 0;
  for (let attempt = 1; attempt <= 5; attempt++) {
    const res = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(15_000) });
    if (res.ok) return;
    lastStatus = res.status;
    await new Promise((r) => setTimeout(r, attempt * 2500));
  }
  throw new Error(
    `Public media URL is not reachable (HTTP ${lastStatus}): ${url}. If using GitHub media-assets, ensure your repository visibility is Public (private repos return 404 on raw.githubusercontent.com) or set PUBLIC_MEDIA_BASE_URL.`
  );
}

function saveNormalizedImageFromDataUrl(dataUrl: string, targetJpgPath: string): boolean {
  const commaIdx = dataUrl.indexOf(",");
  if (commaIdx === -1) return false;
  const base64 = dataUrl.slice(commaIdx + 1);
  const tmpRawPath = `${targetJpgPath}.raw`;
  try {
    fs.writeFileSync(tmpRawPath, Buffer.from(base64, "base64"));
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-i",
        tmpRawPath,
        "-vf",
        "scale=1080:1350:force_original_aspect_ratio=increase,crop=1080:1350",
        "-q:v",
        "2",
        targetJpgPath,
      ],
      { stdio: "ignore" }
    );
    return isValidJpegFile(targetJpgPath);
  } catch {
    return false;
  } finally {
    if (fs.existsSync(tmpRawPath)) fs.unlinkSync(tmpRawPath);
  }
}

function saveNormalizedReelFromDataUrl(dataUrl: string, targetMp4Path: string): boolean {
  const commaIdx = dataUrl.indexOf(",");
  if (commaIdx === -1) return false;
  const base64 = dataUrl.slice(commaIdx + 1);
  const tmpRawPath = `${targetMp4Path}.raw.mp4`;
  try {
    fs.writeFileSync(tmpRawPath, Buffer.from(base64, "base64"));
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-i",
        tmpRawPath,
        "-f",
        "lavfi",
        "-i",
        "anullsrc=channel_layout=stereo:sample_rate=44100",
        "-shortest",
        "-vf",
        "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,format=yuv420p",
        "-c:v",
        "libx264",
        "-c:a",
        "aac",
        "-b:a",
        "128k",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        targetMp4Path,
      ],
      { stdio: "ignore" }
    );
    return isValidMp4File(targetMp4Path);
  } catch {
    return false;
  } finally {
    if (fs.existsSync(tmpRawPath)) fs.unlinkSync(tmpRawPath);
  }
}

async function prepareDailyAssets(today: Date): Promise<DailyMetadataPayload> {
  const dateIso = today.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const baseExportsDir = getMediaRoot();
  const outDir = path.resolve(baseExportsDir, dateIso);
  if (!outDir.startsWith(baseExportsDir + path.sep)) {
    throw new Error("Invalid daily output path.");
  }
  fs.mkdirSync(outDir, { recursive: true });

  const state = loadAutomationState();
  const healingActions: string[] = [];
  const existingToday = state.publishedDates[dateIso];
  const seedConcept =
    (existingToday && DAILY_CONCEPT_CATALOG.find((item) => item.slug === existingToday.slug)) ||
    pickNonRepeatingConcept(DAILY_CONCEPT_CATALOG, state, today);
  const googleApiKey = (process.env.ARCHY || process.env.GEMINI_API_KEY || "").trim();

  let editorial: DailyEditorialPackage | null = null;
  if (!MODE_DRY_RUN) {
    if (!googleApiKey) {
      throw new Error("ARCHY GitHub Actions secret is required for fresh, researched daily Marathi editorial content.");
    }
    let lastResearchError: unknown = null;
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        editorial = await generateDailyEditorialPackage({
          apiKey: googleApiKey,
          dateIso,
          recentTitles: state.recentTitles,
        });
        break;
      } catch (error) {
        lastResearchError = error;
        const message = String(error);
        const quotaExhausted =
          Number((error as any)?.status) === 429 ||
          Number((error as any)?.code) === 429 ||
          /429|RESOURCE_EXHAUSTED|quota exceeded|current quota/i.test(message);
        if (quotaExhausted) {
          lastResearchError = new Error(
            "Gemini API returned HTTP 429 RESOURCE_EXHAUSTED. This run will not repeat the same request because the response supplied no retry deadline. Check the exact Google AI Studio project attached to the ARCHY key, including both the selected model quota and the Google Search grounding quota: https://aistudio.google.com/rate-limit?timeRange=last-28-days . Also verify that the project is eligible for the model and grounding feature on its current tier. Original response: " + message
          );
          console.error("[ERROR] Gemini quota exhausted; skipping blind retry.");
          break;
        }
        console.warn("[WARN] Editorial research attempt " + attempt + " failed: " + message);
        if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 5000));
      }
    }
    if (!editorial) {
      throw new Error("Fresh sourced editorial story could not be prepared: " + String(lastResearchError));
    }
    console.log("[OK] Fresh research-backed story: " + editorial.topicEnglish +
      " | pillar: " + editorial.pillarLabel + " | sources: " + editorial.sources.length +
      " | Instagram preflight: " + editorial.instagramPolicyAudit.status);
  }

  const editorialProjectId = editorial
    ? "ARC-" + dateIso.replace(/-/g, "") + "-" + editorial.slug.slice(0, 28)
    : generateFreeOpenSourcePlan(seedConcept.request).projectId;

  const fallbackPack = generateMarathiSocialPack(seedConcept, editorialProjectId, today);
  const fallbackCopy: MarathiCopyBundle = {
    marathiTitle: fallbackPack.marathiTitle,
    marathiPostCaption: fallbackPack.marathiPostCaption,
    marathiCarouselCaption: fallbackPack.marathiCarouselCaption,
    marathiReelCaption: fallbackPack.marathiReelCaption,
  };

  let candidateCopy: MarathiCopyBundle = fallbackCopy;
  let activeRequest = seedConcept.request;
  if (editorial) {
    candidateCopy = {
      marathiTitle: editorial.marathiTitle,
      marathiPostCaption: editorial.marathiPostCaption,
      marathiCarouselCaption: editorial.marathiCarouselCaption,
      marathiReelCaption: editorial.marathiReelCaption,
    };
    activeRequest = {
      prompt: editorial.visualPrompt + " Editorial subject: " + editorial.topicEnglish,
      plotSize: "Editorial project feature; no site dimensions assumed",
      facing: "Use only the orientation and context supported by the research",
      style: "Global contemporary architecture, design and building technology",
      bedrooms: "Not applicable",
      budget: "Not applicable",
      features: editorial.pillarLabel + ". " + editorial.topicEnglish +
        ". Project type: " + editorial.storyType + ". If a product is featured, show it only as a truthful illustrative representation.",
      visualShots: editorial.imageShots,
    };
  }

  const finalAudit = validateAndHealMarathiCopy(candidateCopy, editorial ? candidateCopy : fallbackCopy);
  healingActions.push(...finalAudit.improvementsApplied);
  const activeCopy = finalAudit.healedCopy;
  if (editorial) {
    const titleChars = (activeCopy.marathiTitle.match(/[\u0900-\u097F]/g) || []).length;
    const postChars = (activeCopy.marathiPostCaption.match(/[\u0900-\u097F]/g) || []).length;
    const reelChars = (activeCopy.marathiReelCaption.match(/[\u0900-\u097F]/g) || []).length;
    const hashtagCount = (activeCopy.marathiReelCaption.match(/#[\p{L}\p{M}\p{N}_]+/gu) || []).length;
    if (titleChars < 6 || postChars < 80 || reelChars < 55 || hashtagCount < 4) {
      throw new Error("Daily editorial copy failed Marathi, caption-depth or hashtag quality checks; no generic fallback will be posted.");
    }
    if (!activeCopy.marathiReelCaption.toLowerCase().includes("@arcstudio91")) {
      throw new Error("Editorial Reel caption is missing the correct account attribution.");
    }
  }
  const visualDisclosure = "दृश्य सूचना: हे AI-निर्मित संकल्पनात्मक दृश्य आहे; प्रत्यक्ष प्रकल्प किंवा उत्पादनाचा दस्तऐवजी फोटो नाही.";
  const sourceLabels = editorial
    ? editorial.sources.slice(0, 2).map((source) => source.title).join(" · ")
    : "";
  const finalReelCaption = editorial
    ? (activeCopy.marathiReelCaption + "\n\n" + visualDisclosure +
       (sourceLabels ? "\nसंदर्भ: " + sourceLabels : "")).slice(0, 2150)
    : activeCopy.marathiReelCaption;

  let activePlan = generateFreeOpenSourcePlan(seedConcept.request);
  if (editorial) {
    activePlan = await generateArchitecturePlan(activeRequest);
    const requiredImages = [
      activePlan.heroImage,
      activePlan.interiorImage,
      activePlan.detailImage,
      activePlan.wideShotImage,
    ];
    if (requiredImages.some((image) => !image || !image.startsWith("data:image/"))) {
      throw new Error("Photoreal editorial image generation did not return all four required shots. Refusing to publish placeholder visuals.");
    }
    console.log("[OK] Four AI editorial image compositions generated for the same researched story.");
  }

  const svgNames: [string, string, string, string] = [
    "01_hero.svg",
    "02_interior.svg",
    "03_detail.svg",
    "04_wide.svg",
  ];
  for (let i = 0; i < 4; i++) {
    fs.writeFileSync(path.join(outDir, svgNames[i]), fallbackPack.svgPlates[i], "utf8");
  }

  fs.writeFileSync(path.join(outDir, "InDepth_Architecture_Plan.md"), activePlan.text, "utf8");
  fs.writeFileSync(path.join(outDir, "marathi_post.txt"), activeCopy.marathiPostCaption, "utf8");
  fs.writeFileSync(path.join(outDir, "marathi_carousel.txt"), activeCopy.marathiCarouselCaption, "utf8");
  fs.writeFileSync(path.join(outDir, "marathi_reel.txt"), finalReelCaption, "utf8");

  const imageFiles: [string, string, string, string] = [
    "01_hero.jpg",
    "02_interior.jpg",
    "03_detail.jpg",
    "04_wide.jpg",
  ];
  let reelFile = "reel_9x16.mp4";
  let voiceoverFile: string | undefined;
  let voiceoverStatus = "not_requested";
  let voiceoverError: string | null = null;

  if (!MODE_DRY_RUN) {
    const aiDataUrls = [
      activePlan.heroImage,
      activePlan.interiorImage,
      activePlan.detailImage,
      activePlan.wideShotImage,
    ];
    for (let idx = 0; idx < aiDataUrls.length; idx++) {
      const targetJpg = path.join(outDir, imageFiles[idx]);
      if (!aiDataUrls[idx] || !saveNormalizedImageFromDataUrl(aiDataUrls[idx] as string, targetJpg) ||
          !isValidJpegFile(targetJpg)) {
        throw new Error("AI editorial image " + (idx + 1) + " failed normalisation or validation. No generic fallback will be published.");
      }
    }

    const voiceoverPath = path.join(outDir, "voiceover_mr.wav");
    try {
      await buildMarathiVoiceover(googleApiKey, editorial!.voiceoverScript, voiceoverPath);
      voiceoverFile = "voiceover_mr.wav";
      voiceoverStatus = "generated_and_embedded";
    } catch (error) {
      voiceoverError = error instanceof Error ? error.message : String(error);
      voiceoverStatus = "unavailable_after_retry";
      healingActions.push("Marathi voiceover unavailable/failed QA; original calm cinematic music-only mix selected: " + voiceoverError);
      console.warn("[WARN] Marathi TTS unavailable or failed pronunciation QA; rendering with original soothing cinematic music only.");
    }

    const imagePaths: [string, string, string, string] = [
      path.join(outDir, imageFiles[0]),
      path.join(outDir, imageFiles[1]),
      path.join(outDir, imageFiles[2]),
      path.join(outDir, imageFiles[3]),
    ];
    renderCinematicReel(
      imagePaths,
      voiceoverFile ? voiceoverPath : null,
      path.join(outDir, reelFile)
    );
    if (!isValidMp4File(path.join(outDir, reelFile))) {
      throw new Error("Final cinematic Reel failed MP4 validation.");
    }
  }

  const sourceNotes = editorial
    ? editorial.sources.map((source) => "- [" + source.title + "](" + source.url + ") — retrieved " + source.retrievedAt).join("\n")
    : "Dry-run only; no new editorial research was requested.";
  fs.writeFileSync(
    path.join(outDir, "EDITORIAL_RESEARCH.md"),
    [
      "# ARCSTUDIO91 Daily Editorial Research",
      "",
      "Date: " + dateIso,
      "Topic: " + (editorial ? editorial.topicEnglish : seedConcept.englishTitle),
      "Pillar: " + (editorial ? editorial.pillarLabel : "dry-run"),
      "Story type: " + (editorial ? editorial.storyType : "dry-run"),
      "Event/announcement date: " + (editorial?.dateContext?.eventOrLaunchDate || "not stated"),
      "Source publication dates: " + (editorial?.dateContext?.sourcePublicationDates.join("; ") || "not stated"),
      "Product / brand: " + (editorial ? [editorial.productBrand, editorial.productName].filter(Boolean).join(" — ") : "n/a"),
      "Instagram policy preflight: " + (editorial ? editorial.instagramPolicyAudit.status : "not run"),
      "",
      "## Sources",
      sourceNotes,
      "",
      "## Marathi narration",
      editorial ? editorial.voiceoverScript : "No narration in dry-run.",
    ].join("\n"),
    "utf8"
  );

  const slideAltTexts: [string, string, string, string] = editorial
    ? [
        editorial.imageShots[0],
        editorial.imageShots[1],
        editorial.imageShots[2],
        editorial.imageShots[3],
      ]
    : fallbackPack.slideAltTexts;

  const dedupedHealing = Array.from(new Set(healingActions));
  const metadata: DailyMetadataPayload = {
    projectId: activePlan.projectId,
    slug: editorial ? editorial.slug : seedConcept.slug,
    dateIso,
    marathiTitle: activeCopy.marathiTitle,
    marathiPostCaption: activeCopy.marathiPostCaption,
    marathiCarouselCaption: activeCopy.marathiCarouselCaption,
    marathiReelCaption: finalReelCaption,
    slideAltTexts,
    imageFiles,
    reelFile,
    qualityScore: finalAudit.qualityScore,
    qualityBreakdown: finalAudit.breakdown,
    healingActions: dedupedHealing,
    pillar: editorial ? editorial.pillarLabel : "dry-run",
    topicEnglish: editorial ? editorial.topicEnglish : seedConcept.englishTitle,
    storyType: editorial ? editorial.storyType : "dry-run",
    productBrand: editorial?.productBrand || "",
    productName: editorial?.productName || "",
    sources: editorial ? editorial.sources : [],
    instagramPolicyAudit: editorial ? editorial.instagramPolicyAudit : null,
    dateContext: editorial?.dateContext,
    voiceoverScript: editorial?.voiceoverScript || "",
    voiceoverFile,
    voiceoverStatus,
  };

  fs.writeFileSync(
    path.join(outDir, "daily-metadata.json"),
    JSON.stringify(metadata, null, 2),
    "utf8"
  );
  fs.writeFileSync(
    path.join(baseExportsDir, "latest.json"),
    JSON.stringify(metadata, null, 2),
    "utf8"
  );

  if (!MODE_DRY_RUN) {
    const nextSlugs = [...state.recentSlugs.filter((slug) => slug !== metadata.slug), metadata.slug].slice(-60);
    const nextTitles = [...state.recentTitles.filter((title) => title !== activeCopy.marathiTitle), activeCopy.marathiTitle].slice(-120);
    state.recentSlugs = nextSlugs;
    state.recentTitles = nextTitles;
    state.totalRuns += 1;
    state.publishedDates[dateIso] = {
      ...(state.publishedDates[dateIso] || {}),
      dateIso,
      slug: metadata.slug,
      projectId: activePlan.projectId,
      marathiTitle: activeCopy.marathiTitle,
      qualityScore: finalAudit.qualityScore,
      qualityBreakdown: finalAudit.breakdown,
      healingActions: dedupedHealing,
      updatedAt: new Date().toISOString(),
    };
    saveAutomationState(state);
  }

  console.log("[OK] Prepared ARCSTUDIO91 daily story: " + (metadata.topicEnglish || metadata.slug) +
    " | Marathi QA: " + finalAudit.qualityScore + "/100" +
    " | voiceover: " + voiceoverStatus);
  return metadata;
}

async function publishToBuffer(metadata: DailyMetadataPayload) {
  const token = process.env.AMORDER?.trim();
  if (!token) {
    throw new Error(
      "AMORDER secret is missing. Add your Buffer API key as GitHub Secret 'AMORDER' or in .env."
    );
  }

  const preferredChannel = process.env.BUFFER_CHANNEL_NAME?.trim() || "arcstudio91";
  const queueMode: BufferQueueMode =
    process.env.BUFFER_MODE?.trim() === "shareNow" ? "shareNow" : "addToQueue";

  let baseUrl = process.env.PUBLIC_MEDIA_BASE_URL?.trim();
  if (!baseUrl && process.env.GITHUB_REPOSITORY) {
    baseUrl = `https://raw.githubusercontent.com/${process.env.GITHUB_REPOSITORY}/media-assets/${metadata.dateIso}`;
  }
  if (!baseUrl) {
    throw new Error(
      "PUBLIC_MEDIA_BASE_URL is required outside GitHub Actions so Buffer can fetch public HTTPS media."
    );
  }
  baseUrl = baseUrl.replace(/\/+$/, "");

  const imageUrls = metadata.imageFiles.map((f) => `${baseUrl}/${f}`);
  const videoUrl = `${baseUrl}/${metadata.reelFile}`;

  console.log(`[..] Verifying public HTTPS media URLs for ${metadata.projectId}...`);
  await Promise.all([...imageUrls, videoUrl].map((u) => verifyPublicMediaUrl(u)));

  console.log(`[..] Resolving Buffer Instagram channel (${preferredChannel})...`);
  const channel = await resolveInstagramChannel(token, preferredChannel);
  console.log(`[OK] Connected Instagram channel: ${channel.name} (${channel.id})`);

  const state = loadAutomationState();
  const record: DailyPublishedRecord = state.publishedDates[metadata.dateIso] || {
    dateIso: metadata.dateIso,
    slug: metadata.slug,
    projectId: metadata.projectId,
    marathiTitle: metadata.marathiTitle,
    qualityScore: metadata.qualityScore,
    healingActions: [...metadata.healingActions],
    updatedAt: new Date().toISOString(),
  };

  const errors: string[] = [];

  // One original daily Reel only: avoid flooding the audience with three duplicate treatments of the same story.
  if (record.reelId) {
    console.log(`[SKIP] Daily Reel already submitted today (${record.reelId})`);
  } else {
    try {
      const reelRes = await publishInstagramReel({
        token,
        channelId: channel.id,
        text: metadata.marathiReelCaption,
        videoUrl,
        mode: queueMode,
      });
      record.reelId = reelRes.id;
      console.log(`[OK] Buffer daily cinematic Reel scheduled/published: ${reelRes.id}`);
    } catch (err: any) {
      errors.push(`Reel: ${err?.message || err}`);
    }
  }

  record.updatedAt = new Date().toISOString();
  state.publishedDates[metadata.dateIso] = record;
  state.lastError = errors.length > 0 ? errors.join(" | ") : null;
  saveAutomationState(state);

  const healthReportPath = path.join(getMediaRoot(), "health-report.json");
  fs.writeFileSync(
    healthReportPath,
    JSON.stringify(
      {
        dateIso: metadata.dateIso,
        projectId: metadata.projectId,
        slug: metadata.slug,
        channel: channel.name,
        qualityScore: metadata.qualityScore,
        editorial: {
          pillar: metadata.pillar || null,
          topicEnglish: metadata.topicEnglish || null,
          storyType: metadata.storyType || null,
          productBrand: metadata.productBrand || null,
          productName: metadata.productName || null,
          sourceCount: metadata.sources?.length || 0,
          dateContext: metadata.dateContext || null,
        },
        instagramPolicyPreflight: metadata.instagramPolicyAudit || null,
        aiDisclosure: { isAiGenerated: true, submittedToBufferApi: Boolean(record.reelId), bufferPostId: record.reelId || null },
        audio: { voiceoverStatus: metadata.voiceoverStatus || "unknown", voiceoverFile: metadata.voiceoverFile || null },
        healingActions: record.healingActions,
        published: {
          singlePostId: record.singlePostId || null,
          carouselId: record.carouselId || null,
          reelId: record.reelId || null,
        },
        errors,
        checkedAt: new Date().toISOString(),
      },
      null,
      2
    ),
    "utf8"
  );

  if (errors.length > 0) {
    throw new Error(`Partial Buffer publish failure (saved progress for retry): ${errors.join("; ")}`);
  }
}

async function main() {
  const today = new Date();
  const dateIso = today.toISOString().split("T")[0];
  const latestPath = path.resolve(getMediaRoot(), dateIso, "daily-metadata.json");

  if (MODE_PREPARE) {
    await prepareDailyAssets(today);
    return;
  }

  if (MODE_PUBLISH) {
    const fallbackLatest = path.resolve(getMediaRoot(), "latest.json");
    const metadataPath = fs.existsSync(latestPath) ? latestPath : fallbackLatest;
    const metadata: DailyMetadataPayload = fs.existsSync(metadataPath)
      ? JSON.parse(fs.readFileSync(metadataPath, "utf8"))
      : await prepareDailyAssets(today);
    await publishToBuffer(metadata);
    return;
  }

  // --dry-run
  const metadata = await prepareDailyAssets(today);
  console.log("[DRY-RUN] Marathi Title:", metadata.marathiTitle);
  console.log("[DRY-RUN] Quality Score:", `${metadata.qualityScore}/100`);
  console.log("[DRY-RUN] Ready to publish Post, 4-Slide Carousel, and 9:16 Reel to @arcstudio91 via Buffer.");
}

main().catch((err) => {
  const rawMessage = err?.message || String(err);
  const quotaFailure =
    Number(err?.status) === 429 ||
    Number(err?.code) === 429 ||
    /RESOURCE_EXHAUSTED|quota exceeded|current quota/i.test(String(err));
  const message = quotaFailure
    ? "Gemini API quota/eligibility failure (HTTP 429 RESOURCE_EXHAUSTED). Check the project and model plus Google Search grounding limits in https://aistudio.google.com/rate-limit?timeRange=last-28-days . Check the saved published IDs in the health report; a failed API request is never treated as proof of publication. Original response: " + rawMessage
    : rawMessage;

  if (process.env.GITHUB_ACTIONS === "true") {
    try {
      const dateIso = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
      const mediaRoot = getMediaRoot();
      fs.mkdirSync(mediaRoot, { recursive: true });
      const state = loadAutomationState();
      state.lastError = message;
      saveAutomationState(state);
      const existing = state.publishedDates[dateIso] || {};
      fs.writeFileSync(
        path.join(mediaRoot, "health-report.json"),
        JSON.stringify({
          dateIso,
          status: "failed",
          channel: "arcstudio91",
          stage: MODE_PREPARE ? "daily_asset_preparation" : MODE_PUBLISH ? "buffer_publish" : "dry_run",
          quotaFailure,
          quotaDiagnostics: quotaFailure
            ? "Inspect the selected project's model RPM/TPM/RPD and built-in Google Search grounding limits in AI Studio. This response did not include a retry deadline."
            : null,
          published: {
            singlePostId: existing.singlePostId || null,
            carouselId: existing.carouselId || null,
            reelId: existing.reelId || null,
          },
          errors: [message],
          checkedAt: new Date().toISOString(),
        }, null, 2),
        "utf8"
      );
    } catch (reportError) {
      console.error("[WARN] Could not persist failure health report:", reportError);
    }
    console.error(`::error::Daily Buffer Automation Failed: ${message}`);
  }
  console.error("Daily Buffer Automation Failed:", message);
  process.exit(1);
});
