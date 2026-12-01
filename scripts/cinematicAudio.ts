import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

function run(command: string, args: string[]): string {
  return execFileSync(command, args, { encoding: "utf8" }).trim();
}

export function mediaDurationSeconds(filePath: string): number {
  const duration = Number(run("ffprobe", [
    "-v", "error", "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1", filePath,
  ]));
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error("Unable to read media duration: " + filePath);
  }
  return duration;
}

function pcmToWav(pcm: Buffer, sampleRate: number, channels: number): Buffer {
  const header = Buffer.alloc(44);
  const bits = 16;
  const blockAlign = channels * bits / 8;
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * blockAlign, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bits, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

export async function buildMarathiVoiceover(
  apiKey: string,
  script: string,
  outputPath: string
): Promise<void> {
  const model = process.env.GEMINI_TTS_MODEL || "gemini-3.8-flash-tts";
  const voice = process.env.GEMINI_TTS_VOICE || "Kore";
  const input = [
    "Narration direction: Warm, natural Maharashtra Marathi documentary voice.",
    "Modern editorial film, thoughtful and engaging, medium pace, clear Devanagari pronunciation.",
    "Pause briefly between ideas. Avoid theatrical exaggeration.",
    "Speak only the exact Marathi script below. Do not translate, summarise or add words.",
    "",
    script,
  ].join("\n");
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" +
          encodeURIComponent(model) + ":generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: input }] }],
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } },
              },
            },
          }),
          signal: AbortSignal.timeout(180000),
        }
      );

      const payload = await response.json().catch(() => ({})) as any;
      if (!response.ok) {
        const detail = payload && payload.error && payload.error.message
          ? payload.error.message
          : response.statusText;
        if ([429, 500, 502, 503, 504].includes(response.status) && attempt < 3) {
          await new Promise(resolve => setTimeout(resolve, attempt * 3500));
          continue;
        }
        throw new Error("Gemini TTS HTTP " + response.status + ": " + detail);
      }

      const parts = payload && payload.candidates && payload.candidates[0] &&
        payload.candidates[0].content ? payload.candidates[0].content.parts || [] : [];
      const audioPart = parts.find((part: any) => part && part.inlineData && part.inlineData.data);
      if (!audioPart) throw new Error("TTS response did not contain audio bytes.");

      const mime = String(audioPart.inlineData.mimeType || "").toLowerCase();
      const bytes = Buffer.from(audioPart.inlineData.data, "base64");
      let wav: Buffer;
      if (bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
          bytes.subarray(8, 12).toString("ascii") === "WAVE") {
        wav = bytes;
      } else if (mime.includes("pcm") || mime.includes("l16")) {
        const rateMatch = mime.match(/rate=(\d+)/);
        const rate = rateMatch ? Number(rateMatch[1]) : 24000;
        wav = pcmToWav(bytes, rate, 1);
      } else {
        throw new Error("Unsupported TTS audio format: " + (mime || "unknown"));
      }

      fs.mkdirSync(path.dirname(outputPath), { recursive: true });
      fs.writeFileSync(outputPath, wav);
      const duration = mediaDurationSeconds(outputPath);
      if (duration < 10 || fs.statSync(outputPath).size < 24000) {
        throw new Error("Generated Marathi narration is unexpectedly short or empty.");
      }
      console.log("[OK] Marathi narration: " + duration.toFixed(1) +
        " sec; model=" + model + "; voice=" + voice);
      return;
    } catch (error) {
      lastError = error;
      if (attempt < 3) await new Promise(resolve => setTimeout(resolve, attempt * 3500));
    }
  }

  throw new Error("Marathi voice generation failed after three attempts: " + String(lastError));
}

export function renderCinematicReel(
  imagePaths: [string, string, string, string],
  voiceoverPath: string | null,
  outputPath: string
): void {
  for (const imagePath of imagePaths) {
    if (!fs.existsSync(imagePath) || fs.statSync(imagePath).size < 5000) {
      throw new Error("Cinematic Reel is missing a validated visual: " + imagePath);
    }
  }

  const withVoice = Boolean(voiceoverPath && fs.existsSync(voiceoverPath));
  const voiceDuration = withVoice ? mediaDurationSeconds(voiceoverPath as string) : 16;
  const overlap = 0.65;
  const sceneDuration = (voiceDuration + overlap * 3) / 4;
  const segmentPaths: string[] = [];

  for (let i = 0; i < imagePaths.length; i++) {
    const segment = path.join(path.dirname(outputPath), "cinematic-scene-" + (i + 1) + ".mp4");
    const zoom = i % 2 === 0
      ? "min(zoom+0.00045,1.12)"
      : "if(lte(zoom,1.0),1.12,max(1.0,zoom-0.00045))";
    const videoFilter =
      "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920," +
      "zoompan=z='" + zoom + "':d=1:s=1080x1920:fps=30," +
      "eq=contrast=1.035:brightness=-0.01:saturation=0.96," +
      "vignette=PI/8,fps=30,format=yuv420p,setsar=1";
    execFileSync("ffmpeg", [
      "-y", "-loop", "1", "-i", imagePaths[i],
      "-t", sceneDuration.toFixed(3), "-vf", videoFilter,
      "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
      "-r", "30", "-pix_fmt", "yuv420p", segment,
    ], { stdio: "ignore" });
    segmentPaths.push(segment);
  }

  const offset1 = sceneDuration - overlap;
  const offset2 = offset1 * 2;
  const offset3 = offset1 * 3;
  const filters = [
    "[0:v][1:v]xfade=transition=fade:duration=" + overlap +
      ":offset=" + offset1.toFixed(3) + "[v01]",
    "[v01][2:v]xfade=transition=fade:duration=" + overlap +
      ":offset=" + offset2.toFixed(3) + "[v012]",
    "[v012][3:v]xfade=transition=fade:duration=" + overlap +
      ":offset=" + offset3.toFixed(3) + ",format=yuv420p[vout]",
  ].join(";");

  const audioInput = withVoice
    ? ["-i", voiceoverPath as string]
    : ["-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=48000"];
  const audioMapIndex = withVoice ? "4:a" : "4:a";
  const audioFilters = withVoice
    ? "afade=t=in:st=0:d=0.25,afade=t=out:st=" +
      Math.max(0, voiceDuration - 0.7).toFixed(3) +
      ":d=0.7,loudnorm=I=-16:TP=-1.5:LRA=11"
    : "volume=0.0";

  try {
    execFileSync("ffmpeg", [
      "-y",
      "-i", segmentPaths[0], "-i", segmentPaths[1],
      "-i", segmentPaths[2], "-i", segmentPaths[3],
      ...audioInput,
      "-filter_complex", filters,
      "-map", "[vout]", "-map", audioMapIndex,
      "-t", voiceDuration.toFixed(3), "-af", audioFilters,
      "-c:v", "libx264", "-preset", "medium", "-crf", "18",
      "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
      "-pix_fmt", "yuv420p", "-movflags", "+faststart",
      outputPath,
    ], { stdio: "ignore" });
  } catch (error) {
    // Keep a clean moving-cut recovery path on FFmpeg builds without xfade support.
    const concatPath = path.join(path.dirname(outputPath), "cinematic-scenes.txt");
    fs.writeFileSync(concatPath, segmentPaths.map(file => "file '" + file + "'").join("\n"));
    execFileSync("ffmpeg", [
      "-y", "-f", "concat", "-safe", "0", "-i", concatPath,
      ...audioInput,
      "-map", "0:v", "-map", audioMapIndex,
      "-t", voiceDuration.toFixed(3), "-af", audioFilters,
      "-c:v", "libx264", "-preset", "medium", "-crf", "18",
      "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
      "-pix_fmt", "yuv420p", "-movflags", "+faststart",
      outputPath,
    ], { stdio: "ignore" });
    fs.unlinkSync(concatPath);
    console.warn("[WARN] Cross-dissolve renderer recovered with moving cuts: " + String(error));
  } finally {
    for (const segment of segmentPaths) {
      if (fs.existsSync(segment)) fs.unlinkSync(segment);
    }
  }

  const codec = run("ffprobe", [
    "-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=codec_name,width,height",
    "-of", "default=noprint_wrappers=1", outputPath,
  ]);
  if (!codec.includes("codec_name=h264") || !codec.includes("width=1080") ||
      !codec.includes("height=1920")) {
    throw new Error("Final Reel failed H.264 / 1080x1920 validation.");
  }
  const audioCodec = run("ffprobe", [
    "-v", "error", "-select_streams", "a:0",
    "-show_entries", "stream=codec_name", "-of", "default=noprint_wrappers=1:nokey=1",
    outputPath,
  ]);
  if (audioCodec !== "aac") throw new Error("Final Reel failed AAC audio validation.");
}
