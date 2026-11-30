import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import "dotenv/config";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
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
import {
  generateArchitecturePlan,
  generateArchitectureReel,
} from "../server/gemini";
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

function renderReelMp4FromJpgs(
  outDir: string,
  jpgNames: [string, string, string, string]
): string {
  const reelSegments: string[] = [];
  for (let i = 0; i < jpgNames.length; i++) {
    const segPath = path.join(outDir, `seg_${i}.mp4`);
    const zoomExpr =
      i % 2 === 0 ? "min(zoom+0.0012,1.12)" : "if(lte(zoom,1.0),1.12,max(1.0,zoom-0.0012))";
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-loop",
        "1",
        "-i",
        path.join(outDir, jpgNames[i]),
        "-vf",
        `scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,zoompan=z='${zoomExpr}':d=105:s=1080x1920:fps=30,eq=contrast=1.06:brightness=-0.015:saturation=0.92,vignette=PI/5,format=yuv420p`,
        "-t",
        "3.5",
        "-c:v",
        "libx264",
        "-r",
        "30",
        "-pix_fmt",
        "yuv420p",
        segPath,
      ],
      { stdio: "ignore" }
    );
    reelSegments.push(segPath);
  }

  const reelFile = "reel_9x16.mp4";
  const reelOutPath = path.join(outDir, reelFile);
  const concatListPath = path.join(outDir, "concat.txt");

  try {
    // Smooth architectural dissolve crossfades (0.5s overlap across 4 x 3.5s clips -> 12.5s cinema reel)
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-i",
        reelSegments[0],
        "-i",
        reelSegments[1],
        "-i",
        reelSegments[2],
        "-i",
        reelSegments[3],
        "-f",
        "lavfi",
        "-i",
        "anullsrc=channel_layout=stereo:sample_rate=44100",
        "-filter_complex",
        "[0:v][1:v]xfade=transition=fade:duration=0.5:offset=3.0[v01];[v01][2:v]xfade=transition=fade:duration=0.5:offset=6.0[v012];[v012][3:v]xfade=transition=fade:duration=0.5:offset=9.0,format=yuv420p[vout]",
        "-map",
        "[vout]",
        "-map",
        "4:a",
        "-shortest",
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
        reelOutPath,
      ],
      { stdio: "ignore" }
    );
  } catch {
    // Self-healing fallback to clean concat if crossfade filter fails on older FFmpeg builds
    fs.writeFileSync(
      concatListPath,
      reelSegments.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join("\n"),
      "utf8"
    );
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-f",
        "concat",
        "-safe",
        "0",
        "-i",
        concatListPath,
        "-f",
        "lavfi",
        "-i",
        "anullsrc=channel_layout=stereo:sample_rate=44100",
        "-shortest",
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
        reelOutPath,
      ],
      { stdio: "ignore" }
    );
  }

  for (const tmp of [...reelSegments, concatListPath]) {
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
  }

  return reelFile;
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

async function enrichMarathiCopyWithGemini(
  apiKey: string,
  concept: DailyArchitecturalConcept,
  projectId: string,
  recentTitles: string[],
  fallback: MarathiCopyBundle,
  healingActions: string[]
): Promise<MarathiCopyBundle> {
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });

  const avoidList = recentTitles.length > 0 ? recentTitles.slice(-5).join(" | ") : "None";
  let lastCritique: string[] = [];
  let bestAudit: ReturnType<typeof validateAndHealMarathiCopy> | null = null;

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const critiqueInstruction =
        attempt === 2 && lastCritique.length > 0
          ? `- AUTO-IMPROVEMENT CRITIQUE FROM PASS 1: ${lastCritique.join("; ")}. Refine to achieve 95+/100 minimal editorial Marathi quality.`
          : "";

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `You are a Marathi architectural creative director for Instagram (@arcstudio91 & @amormagics).
Write calm, minimal, modern, Architectural Digest style Marathi (Devanagari script) captions for project ${projectId}:
- Title: ${concept.englishTitle}
- Style: ${concept.request.style}
- Plot: ${concept.request.plotSize}
- Facing: ${concept.request.facing}
- Features: ${concept.request.features}
- Brief: ${concept.request.prompt}
- Avoid repeating these recent post titles/angles: ${avoidList}
- Keep tone serene, minimal, poetic, zero emoji spam (max 2 emojis total), crisp spacing, and intact Marathi hashtags (e.g. #मराठीवास्तुकला #आर्किटेक्चर).
${critiqueInstruction}

Return valid JSON with exact keys:
- "marathiTitle": concise poetic minimal architectural title in Marathi
- "marathiPostCaption": minimal editorial Marathi single-post caption with plot/orientation, tactile craft, @arcstudio91 · @amormagics, and 8 intact Marathi+English hashtags
- "marathiCarouselCaption": clean 01/02/03/04 slide walkthrough in Marathi (01 Exterior, 02 Interior Pavilion, 03 Material Tectonics, 04 Site Horizon) + @arcstudio91 · @amormagics + hashtags
- "marathiReelCaption": short cinematic Marathi Reel hook + details + @arcstudio91 · @amormagics + #ArchitectureReels #MarathiReels`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
          responseMimeType: "application/json",
        },
      });

      const parsed = JSON.parse(response.text || "{}");
      const candidate: MarathiCopyBundle = {
        marathiTitle: String(parsed.marathiTitle || ""),
        marathiPostCaption: String(parsed.marathiPostCaption || ""),
        marathiCarouselCaption: String(parsed.marathiCarouselCaption || ""),
        marathiReelCaption: String(parsed.marathiReelCaption || ""),
      };

      const audit = validateAndHealMarathiCopy(candidate, fallback);
      if (!bestAudit || audit.qualityScore >= bestAudit.qualityScore) {
        bestAudit = audit;
      }

      if (audit.qualityScore >= 90 || attempt === 2) {
        healingActions.push(...bestAudit.improvementsApplied);
        console.log(
          `[OK] AI Marathi copy rated ${bestAudit.qualityScore}/100 (breakdown: ${JSON.stringify(bestAudit.breakdown)})`
        );
        return bestAudit.healedCopy;
      }

      lastCritique = audit.critiqueNotes;
      healingActions.push(
        `Auto-improved Marathi copy after pass 1 (${audit.qualityScore}/100 -> targeting 90+)`
      );
    } catch (err: any) {
      if (attempt === 2) {
        healingActions.push(`Self-healed Marathi copy to minimal template (${err?.message || "API error"})`);
        console.warn("[WARN] Marathi AI copy unavailable, self-healed to minimal Marathi template");
      }
    }
  }
  return bestAudit ? bestAudit.healedCopy : fallback;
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
  const dateIso = today.toISOString().split("T")[0];
  const baseExportsDir = getMediaRoot();
  const outDir = path.resolve(baseExportsDir, dateIso);
  if (!outDir.startsWith(baseExportsDir + path.sep)) {
    throw new Error("Invalid daily output path.");
  }
  fs.mkdirSync(outDir, { recursive: true });

  const state = loadAutomationState();
  const healingActions: string[] = [];

  // Keep consistent concept if already initialized today; otherwise pick non-repeating concept
  const existingToday = state.publishedDates[dateIso];
  const concept =
    (existingToday && DAILY_CONCEPT_CATALOG.find((c) => c.slug === existingToday.slug)) ||
    pickNonRepeatingConcept(DAILY_CONCEPT_CATALOG, state, today);

  const freePlan = generateFreeOpenSourcePlan(concept.request);
  const baseMarathi = generateMarathiSocialPack(concept, freePlan.projectId, today);
  const baseCopy: MarathiCopyBundle = {
    marathiTitle: baseMarathi.marathiTitle,
    marathiPostCaption: baseMarathi.marathiPostCaption,
    marathiCarouselCaption: baseMarathi.marathiCarouselCaption,
    marathiReelCaption: baseMarathi.marathiReelCaption,
  };

  const googleApiKey = (process.env.ARCHY || process.env.GEMINI_API_KEY)?.trim();
  let activePlan = freePlan;
  let candidateCopy = baseCopy;

  if (googleApiKey && !MODE_DRY_RUN) {
    candidateCopy = await enrichMarathiCopyWithGemini(
      googleApiKey,
      concept,
      freePlan.projectId,
      state.recentTitles,
      baseCopy,
      healingActions
    );
    try {
      const aiPlan = await generateArchitecturePlan(concept.request);
      activePlan = aiPlan;
      console.log(`[OK] Generated Gemini architecture dossier (${aiPlan.projectId})`);
    } catch (err: any) {
      healingActions.push(`Self-healed architecture plan to free parametric engine (${err?.message || "API limit"})`);
      console.warn("[WARN] AI plan call unavailable, using free studio plan");
    }
  }

  const finalAudit = validateAndHealMarathiCopy(candidateCopy, baseCopy);
  healingActions.push(...finalAudit.improvementsApplied);
  const activeCopy = finalAudit.healedCopy;

  const svgNames: [string, string, string, string] = [
    "01_hero.svg",
    "02_interior.svg",
    "03_detail.svg",
    "04_wide.svg",
  ];

  for (let i = 0; i < 4; i++) {
    fs.writeFileSync(path.join(outDir, svgNames[i]), baseMarathi.svgPlates[i], "utf8");
  }

  fs.writeFileSync(path.join(outDir, "InDepth_Architecture_Plan.md"), activePlan.text, "utf8");
  fs.writeFileSync(
    path.join(outDir, "archplan_blender.py"),
    generateBlenderPythonScript(concept.request, activePlan.projectId),
    "utf8"
  );
  fs.writeFileSync(
    path.join(outDir, "archplan_ue5.py"),
    generateUnrealEngine5Script(concept.request, activePlan.projectId),
    "utf8"
  );
  fs.writeFileSync(
    path.join(outDir, "archplan_freecad.py"),
    generateFreeCadScript(concept.request, activePlan.projectId),
    "utf8"
  );
  fs.writeFileSync(
    path.join(outDir, "archplan_model.obj"),
    generateWavefrontObj(concept.request),
    "utf8"
  );
  fs.writeFileSync(path.join(outDir, "marathi_post.txt"), activeCopy.marathiPostCaption, "utf8");
  fs.writeFileSync(
    path.join(outDir, "marathi_carousel.txt"),
    activeCopy.marathiCarouselCaption,
    "utf8"
  );
  fs.writeFileSync(path.join(outDir, "marathi_reel.txt"), activeCopy.marathiReelCaption, "utf8");

  let imageFiles: [string, string, string, string] = [
    "01_hero.jpg",
    "02_interior.jpg",
    "03_detail.jpg",
    "04_wide.jpg",
  ];
  let reelFile = "reel_9x16.mp4";

  if (!MODE_DRY_RUN) {
    imageFiles = renderSvgSlidesToJpg(outDir, svgNames);

    const aiDataUrls = [
      activePlan.heroImage,
      activePlan.interiorImage,
      activePlan.detailImage,
      activePlan.wideShotImage,
    ];
    aiDataUrls.forEach((dataUrl, idx) => {
      const targetJpg = path.join(outDir, imageFiles[idx]);
      if (dataUrl) {
        const ok = saveNormalizedImageFromDataUrl(dataUrl, targetJpg);
        if (ok) {
          console.log(`[OK] Upgraded ${imageFiles[idx]} with Gemini AI render`);
        } else {
          // Self-heal corrupted/invalid AI image back to deterministic architectural plate
          renderSingleSvgToJpg(path.join(outDir, svgNames[idx]), targetJpg);
          healingActions.push(`Self-healed ${imageFiles[idx]} from invalid AI image`);
        }
      }
      if (!isValidJpegFile(targetJpg)) {
        renderSingleSvgToJpg(path.join(outDir, svgNames[idx]), targetJpg);
        healingActions.push(`Re-rendered corrupted ${imageFiles[idx]}`);
      }
    });

    let aiReelDone = false;
    if (googleApiKey) {
      try {
        const aiReel = await generateArchitectureReel({
          prompt: concept.request.prompt,
          style: concept.request.style,
          plotSize: concept.request.plotSize,
          heroImage: activePlan.heroImage,
          interiorImage: activePlan.interiorImage,
          detailImage: activePlan.detailImage,
          wideShotImage: activePlan.wideShotImage,
        });
        if (
          aiReel.videoUrl &&
          saveNormalizedReelFromDataUrl(aiReel.videoUrl, path.join(outDir, reelFile))
        ) {
          aiReelDone = true;
          console.log("[OK] Upgraded reel_9x16.mp4 with Gemini AI cinema video");
        }
      } catch (err: any) {
        healingActions.push(
          `Self-healed 9:16 Reel to local FFmpeg Ken Burns MP4 (${err?.message || "video quota unavailable"})`
        );
        console.warn("[WARN] AI cinema reel unavailable, rendering 9:16 showreel from final slides");
      }
    }

    const reelOutPath = path.join(outDir, reelFile);
    if (!aiReelDone || !isValidMp4File(reelOutPath)) {
      reelFile = renderReelMp4FromJpgs(outDir, imageFiles);
      if (!isValidMp4File(reelOutPath)) {
        throw new Error("Self-healing failed: generated reel_9x16.mp4 is invalid.");
      }
    }
  }

  const dedupedHealing = Array.from(new Set(healingActions));
  const metadata: DailyMetadataPayload = {
    projectId: activePlan.projectId,
    slug: concept.slug,
    dateIso,
    marathiTitle: activeCopy.marathiTitle,
    marathiPostCaption: activeCopy.marathiPostCaption,
    marathiCarouselCaption: activeCopy.marathiCarouselCaption,
    marathiReelCaption: activeCopy.marathiReelCaption,
    slideAltTexts: baseMarathi.slideAltTexts,
    imageFiles,
    reelFile,
    qualityScore: finalAudit.qualityScore,
    qualityBreakdown: finalAudit.breakdown,
    healingActions: dedupedHealing,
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

  // Update automation state on non-dry-run preparation
  if (!MODE_DRY_RUN) {
    const nextSlugs = [...state.recentSlugs.filter((s) => s !== concept.slug), concept.slug].slice(-24);
    const nextTitles = [
      ...state.recentTitles.filter((t) => t !== activeCopy.marathiTitle),
      activeCopy.marathiTitle,
    ].slice(-24);

    state.recentSlugs = nextSlugs;
    state.recentTitles = nextTitles;
    state.totalRuns += 1;
    state.publishedDates[dateIso] = {
      ...(state.publishedDates[dateIso] || {}),
      dateIso,
      slug: concept.slug,
      projectId: activePlan.projectId,
      marathiTitle: activeCopy.marathiTitle,
      qualityScore: finalAudit.qualityScore,
      qualityBreakdown: finalAudit.breakdown,
      healingActions: dedupedHealing,
      updatedAt: new Date().toISOString(),
    };
    saveAutomationState(state);
  }

  console.log(
    `[OK] Prepared Marathi Daily Project ${activePlan.projectId} (${dateIso}, slug: ${concept.slug}, quality: ${finalAudit.qualityScore}/100, breakdown: ${JSON.stringify(finalAudit.breakdown)})`
  );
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

  // Idempotent Single Post
  if (record.singlePostId) {
    console.log(`[SKIP] Single Post already published today (${record.singlePostId})`);
  } else {
    try {
      const postRes = await publishInstagramSinglePost({
        token,
        channelId: channel.id,
        text: metadata.marathiPostCaption,
        imageUrl: imageUrls[0],
        altText: metadata.slideAltTexts[0],
        mode: queueMode,
      });
      record.singlePostId = postRes.id;
      console.log(`[OK] Buffer Single Post scheduled/published: ${postRes.id}`);
    } catch (err: any) {
      errors.push(`Single Post: ${err?.message || err}`);
    }
  }

  // Idempotent 4-Slide Carousel
  if (record.carouselId) {
    console.log(`[SKIP] 4-Slide Carousel already published today (${record.carouselId})`);
  } else {
    try {
      const carouselRes = await publishInstagramCarousel({
        token,
        channelId: channel.id,
        text: metadata.marathiCarouselCaption,
        slides: imageUrls.map((url, idx) => ({
          imageUrl: url,
          altText: metadata.slideAltTexts[idx],
        })),
        mode: queueMode,
      });
      record.carouselId = carouselRes.id;
      console.log(`[OK] Buffer 4-Slide Carousel scheduled/published: ${carouselRes.id}`);
    } catch (err: any) {
      errors.push(`Carousel: ${err?.message || err}`);
    }
  }

  // Idempotent 9:16 Reel
  if (record.reelId) {
    console.log(`[SKIP] 9:16 Reel already published today (${record.reelId})`);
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
      console.log(`[OK] Buffer 9:16 Reel scheduled/published: ${reelRes.id}`);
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
  const message = err?.message || String(err);
  if (process.env.GITHUB_ACTIONS === "true") {
    console.error(`::error::Daily Buffer Automation Failed: ${message}`);
  }
  console.error("Daily Buffer Automation Failed:", message);
  process.exit(1);
});
