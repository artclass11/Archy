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
  generateMarathiSocialPack,
  selectDailyConcept,
  type DailyArchitecturalConcept,
} from "../shared/marathiAutomation";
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
  dateIso: string;
  marathiTitle: string;
  marathiPostCaption: string;
  marathiCarouselCaption: string;
  marathiReelCaption: string;
  slideAltTexts: [string, string, string, string];
  imageFiles: [string, string, string, string];
  reelFile: string;
}

const ARGS = new Set(process.argv.slice(2));
const MODE_PREPARE = ARGS.has("--prepare-media-only");
const MODE_PUBLISH = ARGS.has("--publish");
const MODE_DRY_RUN = ARGS.has("--dry-run") || (!MODE_PREPARE && !MODE_PUBLISH);

function commandExists(cmd: string): boolean {
  try {
    execFileSync("which", [cmd], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function renderSvgSlidesToJpg(
  outDir: string,
  svgFiles: [string, string, string, string]
): [string, string, string, string] {
  const hasRsvg = commandExists("rsvg-convert");
  const hasFfmpeg = commandExists("ffmpeg");

  if (!hasRsvg || !hasFfmpeg) {
    throw new Error(
      `Missing media tools (${!hasRsvg ? "rsvg-convert " : ""}${!hasFfmpeg ? "ffmpeg" : ""}). Install librsvg2-bin and ffmpeg to render Instagram JPEGs and 9:16 MP4 reels.`
    );
  }

  const jpgNames: [string, string, string, string] = [
    "01_hero.jpg",
    "02_interior.jpg",
    "03_detail.jpg",
    "04_wide.jpg",
  ];

  for (let i = 0; i < 4; i++) {
    const svgPath = path.join(outDir, svgFiles[i]);
    const pngPath = path.join(outDir, `0${i + 1}_slide.png`);
    const jpgPath = path.join(outDir, jpgNames[i]);

    execFileSync("rsvg-convert", ["-w", "1080", "-h", "1350", "-o", pngPath, svgPath], {
      stdio: "inherit",
    });
    execFileSync("ffmpeg", ["-y", "-i", pngPath, "-q:v", "2", jpgPath], {
      stdio: "ignore",
    });
    if (fs.existsSync(pngPath)) fs.unlinkSync(pngPath);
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
      i % 2 === 0 ? "min(zoom+0.0014,1.15)" : "if(lte(zoom,1.0),1.15,max(1.0,zoom-0.0014))";
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-loop",
        "1",
        "-i",
        path.join(outDir, jpgNames[i]),
        "-vf",
        `scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,zoompan=z='${zoomExpr}':d=90:s=1080x1920:fps=30,format=yuv420p`,
        "-t",
        "3",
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

  const concatListPath = path.join(outDir, "concat.txt");
  fs.writeFileSync(
    concatListPath,
    reelSegments.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join("\n"),
    "utf8"
  );

  const reelFile = "reel_9x16.mp4";
  const reelOutPath = path.join(outDir, reelFile);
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
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      reelOutPath,
    ],
    { stdio: "ignore" }
  );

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
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(15_000) });
    if (res.ok) return;
    lastStatus = res.status;
    await new Promise((r) => setTimeout(r, attempt * 2500));
  }
  throw new Error(
    `Public media URL is not reachable (HTTP ${lastStatus}): ${url}. Ensure the repository or PUBLIC_MEDIA_BASE_URL is publicly accessible.`
  );
}

async function enrichMarathiCopyWithGemini(
  apiKey: string,
  concept: DailyArchitecturalConcept,
  projectId: string,
  fallback: {
    marathiTitle: string;
    marathiPostCaption: string;
    marathiCarouselCaption: string;
    marathiReelCaption: string;
  }
) {
  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: `You are a Marathi architectural creative director for Instagram (@arcstudio91 & @amormagics).
Create fresh, engaging Marathi (Devanagari script) captions for today's architecture project (${projectId}):
- Title: ${concept.englishTitle}
- Style: ${concept.request.style}
- Plot: ${concept.request.plotSize}
- Facing: ${concept.request.facing}
- Features: ${concept.request.features}
- Brief: ${concept.request.prompt}

Return valid JSON with exact keys:
- "marathiTitle": poetic architectural title in Marathi
- "marathiPostCaption": rich Marathi single-post caption mentioning @arcstudio91, @amormagics, and 8 Marathi+English architecture hashtags
- "marathiCarouselCaption": 4-slide walkthrough explanation in Marathi (Slide 1 Exterior, Slide 2 Interior, Slide 3 Material Detail, Slide 4 Site Wide) + @arcstudio91 & @amormagics + hashtags
- "marathiReelCaption": short punchy Marathi Reel hook + details + @arcstudio91 & @amormagics + #ArchitectureReels #MarathiReels`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    if (
      parsed.marathiTitle &&
      parsed.marathiPostCaption &&
      parsed.marathiCarouselCaption &&
      parsed.marathiReelCaption
    ) {
      console.log("[OK] Enhanced Marathi social copy via ARCHY Gemini API");
      return {
        marathiTitle: String(parsed.marathiTitle),
        marathiPostCaption: String(parsed.marathiPostCaption),
        marathiCarouselCaption: String(parsed.marathiCarouselCaption),
        marathiReelCaption: String(parsed.marathiReelCaption),
      };
    }
  } catch (err: any) {
    console.warn("[WARN] Marathi AI copy unavailable, using built-in Marathi pack:", err?.message || err);
  }
  return fallback;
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
    return true;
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
        "-vf",
        "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,format=yuv420p",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        targetMp4Path,
      ],
      { stdio: "ignore" }
    );
    return true;
  } catch {
    return false;
  } finally {
    if (fs.existsSync(tmpRawPath)) fs.unlinkSync(tmpRawPath);
  }
}

async function prepareDailyAssets(today: Date): Promise<DailyMetadataPayload> {
  const dateIso = today.toISOString().split("T")[0];
  const baseExportsDir = path.resolve(process.cwd(), "daily-media");
  const outDir = path.resolve(baseExportsDir, dateIso);
  if (!outDir.startsWith(baseExportsDir + path.sep)) {
    throw new Error("Invalid daily output path.");
  }
  fs.mkdirSync(outDir, { recursive: true });

  const concept = selectDailyConcept(today, 0);
  const freePlan = generateFreeOpenSourcePlan(concept.request);
  const baseMarathi = generateMarathiSocialPack(concept, freePlan.projectId, today);

  const googleApiKey = (process.env.ARCHY || process.env.GEMINI_API_KEY)?.trim();
  let activePlan = freePlan;
  let activeCopy = {
    marathiTitle: baseMarathi.marathiTitle,
    marathiPostCaption: baseMarathi.marathiPostCaption,
    marathiCarouselCaption: baseMarathi.marathiCarouselCaption,
    marathiReelCaption: baseMarathi.marathiReelCaption,
  };

  if (googleApiKey && !MODE_DRY_RUN) {
    activeCopy = await enrichMarathiCopyWithGemini(
      googleApiKey,
      concept,
      freePlan.projectId,
      activeCopy
    );
    try {
      const aiPlan = await generateArchitecturePlan(concept.request);
      activePlan = aiPlan;
      console.log(`[OK] Generated Gemini architecture dossier (${aiPlan.projectId})`);
    } catch (err: any) {
      console.warn("[WARN] AI plan/image call skipped, keeping free studio plan:", err?.message || err);
    }
  }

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

    // Upgrade any generated AI renders if ARCHY has image quota
    const aiDataUrls = [
      activePlan.heroImage,
      activePlan.interiorImage,
      activePlan.detailImage,
      activePlan.wideShotImage,
    ];
    aiDataUrls.forEach((dataUrl, idx) => {
      if (dataUrl) {
        const ok = saveNormalizedImageFromDataUrl(dataUrl, path.join(outDir, imageFiles[idx]));
        if (ok) console.log(`[OK] Upgraded ${imageFiles[idx]} with Gemini AI render`);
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
        if (aiReel.videoUrl && saveNormalizedReelFromDataUrl(aiReel.videoUrl, path.join(outDir, reelFile))) {
          aiReelDone = true;
          console.log("[OK] Upgraded reel_9x16.mp4 with Gemini AI cinema video");
        }
      } catch (err: any) {
        console.warn("[WARN] AI cinema reel unavailable, rendering 9:16 showreel from final slides:", err?.message || err);
      }
    }

    if (!aiReelDone) {
      reelFile = renderReelMp4FromJpgs(outDir, imageFiles);
    }
  }

  const metadata: DailyMetadataPayload = {
    projectId: activePlan.projectId,
    dateIso,
    marathiTitle: activeCopy.marathiTitle,
    marathiPostCaption: activeCopy.marathiPostCaption,
    marathiCarouselCaption: activeCopy.marathiCarouselCaption,
    marathiReelCaption: activeCopy.marathiReelCaption,
    slideAltTexts: baseMarathi.slideAltTexts,
    imageFiles,
    reelFile,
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

  console.log(`[OK] Prepared Marathi Daily Project ${activePlan.projectId} (${dateIso})`);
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

  const postRes = await publishInstagramSinglePost({
    token,
    channelId: channel.id,
    text: metadata.marathiPostCaption,
    imageUrl: imageUrls[0],
    altText: metadata.slideAltTexts[0],
    mode: queueMode,
  });
  console.log(`[OK] Buffer Single Post scheduled/published: ${postRes.id}`);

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
  console.log(`[OK] Buffer 4-Slide Carousel scheduled/published: ${carouselRes.id}`);

  const reelRes = await publishInstagramReel({
    token,
    channelId: channel.id,
    text: metadata.marathiReelCaption,
    videoUrl,
    mode: queueMode,
  });
  console.log(`[OK] Buffer 9:16 Reel scheduled/published: ${reelRes.id}`);
}

async function main() {
  const today = new Date();
  const dateIso = today.toISOString().split("T")[0];
  const latestPath = path.resolve(process.cwd(), "daily-media", dateIso, "daily-metadata.json");

  if (MODE_PREPARE) {
    await prepareDailyAssets(today);
    return;
  }

  if (MODE_PUBLISH) {
    const fallbackLatest = path.resolve(process.cwd(), "daily-media", "latest.json");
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
  console.log("[DRY-RUN] Ready to publish Post, 4-Slide Carousel, and 9:16 Reel to @arcstudio91 via Buffer.");
}

main().catch((err) => {
  console.error("Daily Buffer Automation Failed:", err?.message || err);
  process.exit(1);
});
