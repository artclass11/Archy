import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

function run(command: string, args: string[]): string {
  return execFileSync(command, args, { encoding: "utf8" }).trim();
}

export function mediaDurationSeconds(filePath: string): number {
  const duration = Number(run("ffprobe", [
    "-v", "error",
    "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1",
    filePath,
  ]));
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error("Unable to read media duration: " + filePath);
  }
  return duration;
}

function normaliseMarathi(text: string): string[] {
  return text.normalize("NFC").toLocaleLowerCase("mr-IN")
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ")
    .split(/\s+/).filter(Boolean);
}

function tokenSimilarity(expected: string, actual: string): number {
  const left = normaliseMarathi(expected);
  const right = normaliseMarathi(actual);
  if (!left.length || !right.length) return 0;
  const previous = new Array<number>(right.length + 1);
  const current = new Array<number>(right.length + 1);
  for (let j = 0; j <= right.length; j++) previous[j] = j;
  for (let i = 1; i <= left.length; i++) {
    current[0] = i;
    for (let j = 1; j <= right.length; j++) {
      const cost = left[i - 1] === right[j - 1] ? 0 : 1;
      current[j] = Math.min(current[j - 1] + 1, previous[j] + 1, previous[j - 1] + cost);
    }
    for (let j = 0; j <= right.length; j++) previous[j] = current[j];
  }
  return Math.max(0, 1 - previous[right.length] / Math.max(left.length, right.length));
}

async function verifySpokenMarathi(apiKey: string, wavPath: string, expectedScript: string): Promise<void> {
  const model = process.env.VOICEOVER_QA_MODEL || "gemini-3.8-flash";
  const audio = fs.readFileSync(wavPath);
  if (audio.length > 14 * 1024 * 1024) throw new Error("Voiceover WAV exceeds safe inline QA request size.");

  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        contents: [{
          role: "user",
          parts: [
            {
              text:
                "Listen to the attached narration. Identify the spoken language and transcribe exactly what is audible in Devanagari. " +
                "Assess whether it sounds like clear, intelligible Marathi speech rather than Hindi, English or garbled pronunciation. " +
                "Return only JSON: { language: string, transcript: string, clarity: 'clear'|'unclear' }. " +
                "Do not use the expected script as the transcript; listen to the audio. Expected Marathi script for comparison only: " +
                expectedScript,
            },
            { inlineData: { mimeType: "audio/wav", data: audio.toString("base64") } },
          ],
        }],
        generationConfig: { responseMimeType: "application/json" },
      }),
      signal: AbortSignal.timeout(180000),
    }
  );

  const payload = await response.json().catch(() => ({})) as any;
  if (!response.ok) {
    const detail = payload?.error?.message || response.statusText;
    throw new Error("Marathi voiceover QA failed (" + response.status + "): " + detail);
  }
  const text = payload?.candidates?.[0]?.content?.parts
    ?.map((part: any) => part?.text || "").join("\n").trim();
  if (!text) throw new Error("Marathi voiceover QA returned no transcript.");
  const result = JSON.parse(text);
  const language = String(result.language || "").toLowerCase();
  const transcript = String(result.transcript || "");
  const devanagari = (transcript.match(/[\u0900-\u097F]/g) || []).length;
  const similarity = tokenSimilarity(expectedScript, transcript);
  const isMarathi = language.includes("marathi") || language === "mr" || language.includes("मराठी");
  const clarity = String(result.clarity || "").toLowerCase();

  console.log("[VOICE QA] language=" + language + "; clarity=" + clarity +
    "; transcript similarity=" + Math.round(similarity * 100) + "%");
  if (!isMarathi || clarity !== "clear" || devanagari < 40 || similarity < 0.68) {
    throw new Error("Voiceover rejected by Marathi speech QA; use calm cinematic music only.");
  }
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
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

export async function buildMarathiVoiceover(apiKey: string, script: string, outputPath: string): Promise<void> {
  const model = process.env.GEMINI_TTS_MODEL || "gemini-3.8-flash-tts";
  const voice = process.env.GEMINI_TTS_VOICE || "Kore";
  const narrationStyle =
    "Audio Profile: Natural Maharashtra Marathi documentary narrator. Warm, mature, intimate and articulate. " +
    "Director's Note: Calm, clear Devanagari pronunciation, unhurried but engaging pace, restrained emotion, short natural pauses. " +
    "Clean dry studio recording, consistent vocal level. Speak only the exact Marathi transcript below; do not translate, summarise or add words.\n\n" +
    "Transcript: ";
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: JSON.stringify({
            contents: [{
              role: "user",
              parts: [{ text: narrationStyle + script }],
            }],
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                languageCode: "mr-IN",
                voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } },
              },
            },
          }),
          signal: AbortSignal.timeout(180000),
        }
      );
      const payload = await response.json().catch(() => ({})) as any;
      if (!response.ok) {
        const detail = payload?.error?.message || response.statusText;
        if ([429, 500, 502, 503, 504].includes(response.status) && attempt < 3) {
          await new Promise(resolve => setTimeout(resolve, attempt * 3500));
          continue;
        }
        throw new Error("Gemini TTS HTTP " + response.status + ": " + detail);
      }

      const parts = payload?.candidates?.[0]?.content?.parts || [];
      const audioPart = parts.find((part: any) => part?.inlineData?.data);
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
      const info = run("ffprobe", [
        "-v", "error", "-select_streams", "a:0",
        "-show_entries", "stream=codec_name,sample_rate,channels",
        "-of", "default=noprint_wrappers=1", outputPath,
      ]);
      if (duration < 10 || fs.statSync(outputPath).size < 24000 ||
          !info.includes("codec_name=pcm_s16le")) {
        throw new Error("Generated Marathi narration failed duration, size or PCM integrity checks.");
      }

      await verifySpokenMarathi(apiKey, outputPath, script);
      console.log("[OK] Marathi narration passed language, transcript and audio integrity QA: " +
        duration.toFixed(1) + " sec; model=" + model + "; voice=" + voice);
      return;
    } catch (error) {
      lastError = error;
      if (attempt < 3) await new Promise(resolve => setTimeout(resolve, attempt * 3500));
    }
  }

  if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
  throw new Error("Marathi voice generation/QA failed after three attempts: " + String(lastError));
}

function createOriginalAmbientScore(duration: number, outputPath: string): void {
  // Original synthesized ambient instrumental; no stock samples or third-party recording.
  const expression = [
    "0.040*sin(2*PI*130.81*t)",
    "0.026*sin(2*PI*164.81*t+0.18)",
    "0.032*sin(2*PI*196.00*t+0.32)",
    "0.018*sin(2*PI*246.94*t+0.08)",
    "0.012*sin(2*PI*329.63*t+0.25)",
    "0.007*sin(2*PI*392.00*t+0.41)",
    "0.004*sin(2*PI*523.25*t+0.19)",
  ].join("+");
  const fadeOutAt = Math.max(2, duration - 3);
  execFileSync("ffmpeg", [
    "-y", "-f", "lavfi",
    "-i", "aevalsrc=" + expression + ":s=48000:d=" + duration.toFixed(3),
    "-af",
    "lowpass=f=3200,highpass=f=48,tremolo=f=0.08:d=0.12," +
      "aecho=0.8:0.62:480|720:0.10|0.07," +
      "afade=t=in:st=0:d=2.2,afade=t=out:st=" + fadeOutAt.toFixed(3) + ":d=3",
    "-c:a", "pcm_s16le", outputPath,
  ], { stdio: "ignore" });
  if (!fs.existsSync(outputPath) || fs.statSync(outputPath).size < 12000) {
    throw new Error("Original ambient music generation failed.");
  }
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
  const duration = withVoice ? mediaDurationSeconds(voiceoverPath as string) : 18;
  const musicPath = path.join(path.dirname(outputPath), "original_calm_cinematic_score.wav");
  createOriginalAmbientScore(duration, musicPath);

  const overlap = 0.65;
  const sceneDuration = (duration + overlap * 3) / 4;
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
      "-maxrate", "8M", "-bufsize", "16M",
      "-r", "30", "-pix_fmt", "yuv420p", segment,
    ], { stdio: "ignore" });
    segmentPaths.push(segment);
  }

  const offset1 = sceneDuration - overlap;
  const offset2 = offset1 * 2;
  const offset3 = offset1 * 3;
  const videoFilter = [
    "[0:v][1:v]xfade=transition=fade:duration=" + overlap + ":offset=" + offset1.toFixed(3) + "[v01]",
    "[v01][2:v]xfade=transition=fade:duration=" + overlap + ":offset=" + offset2.toFixed(3) + "[v012]",
    "[v012][3:v]xfade=transition=fade:duration=" + overlap + ":offset=" + offset3.toFixed(3) + ",format=yuv420p[vout]",
  ].join(";");

  const audioInputs = withVoice
    ? ["-i", voiceoverPath as string, "-i", musicPath]
    : ["-i", musicPath];
  const audioFilter = withVoice
    ? "[4:a]highpass=f=85,lowpass=f=11000,loudnorm=I=-20:TP=-2.0:LRA=10[voice];" +
      "[5:a]volume=0.42,lowpass=f=3600[bed];" +
      "[bed][voice]sidechaincompress=threshold=0.025:ratio=8:attack=25:release=650[ducked];" +
      "[voice][ducked]amix=inputs=2:duration=first:dropout_transition=2," +
      "alimiter=limit=0.92,loudnorm=I=-16:TP=-1.5:LRA=11[aout]"
    : "[4:a]loudnorm=I=-22:TP=-2.0:LRA=10,alimiter=limit=0.88[aout]";

  try {
    execFileSync("ffmpeg", [
      "-y",
      "-i", segmentPaths[0], "-i", segmentPaths[1],
      "-i", segmentPaths[2], "-i", segmentPaths[3],
      ...audioInputs,
      "-filter_complex", videoFilter + ";" + audioFilter,
      "-map", "[vout]", "-map", "[aout]",
      "-t", duration.toFixed(3),
      "-c:v", "libx264", "-preset", "medium", "-crf", "18",
      "-maxrate", "8M", "-bufsize", "16M",
      "-c:a", "aac", "-b:a", "128k", "-ar", "48000",
      "-pix_fmt", "yuv420p", "-movflags", "+faststart",
      outputPath,
    ], { stdio: "ignore" });
  } catch (error) {
    const concatPath = path.join(path.dirname(outputPath), "cinematic-scenes.txt");
    fs.writeFileSync(concatPath, segmentPaths.map(file => "file '" + file + "'").join("\n"));
    const fallbackAudioInputs = withVoice
      ? ["-i", voiceoverPath as string, "-i", musicPath]
      : ["-i", musicPath];
    const fallbackAudioFilter = withVoice
      ? "[1:a]highpass=f=85,lowpass=f=11000,loudnorm=I=-20:TP=-2.0:LRA=10[voice];" +
        "[2:a]volume=0.42,lowpass=f=3600[bed];" +
        "[bed][voice]sidechaincompress=threshold=0.025:ratio=8:attack=25:release=650[ducked];" +
        "[voice][ducked]amix=inputs=2:duration=first:dropout_transition=2," +
        "alimiter=limit=0.92,loudnorm=I=-16:TP=-1.5:LRA=11[aout]"
      : "[1:a]loudnorm=I=-22:TP=-2.0:LRA=10,alimiter=limit=0.88[aout]";
    execFileSync("ffmpeg", [
      "-y", "-f", "concat", "-safe", "0", "-i", concatPath,
      ...fallbackAudioInputs,
      "-filter_complex", fallbackAudioFilter,
      "-map", "0:v", "-map", "[aout]",
      "-t", duration.toFixed(3),
      "-c:v", "libx264", "-preset", "medium", "-crf", "18",
      "-maxrate", "8M", "-bufsize", "16M",
      "-c:a", "aac", "-b:a", "128k", "-ar", "48000",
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

  const info = run("ffprobe", [
    "-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=codec_name,width,height",
    "-of", "default=noprint_wrappers=1", outputPath,
  ]);
  if (!info.includes("codec_name=h264") || !info.includes("width=1080") ||
      !info.includes("height=1920")) {
    throw new Error("Final Reel failed H.264 / 1080x1920 validation.");
  }

  const audioInfo = run("ffprobe", [
    "-v", "error", "-select_streams", "a:0",
    "-show_entries", "stream=codec_name,bit_rate",
    "-of", "default=noprint_wrappers=1", outputPath,
  ]);
  if (!audioInfo.includes("codec_name=aac")) throw new Error("Final Reel failed AAC audio validation.");
  const bitrate = Number((audioInfo.match(/bit_rate=(\d+)/) || [])[1] || 0);
  if (bitrate > 128000) throw new Error("Final Reel audio bitrate exceeds Buffer's 128 kbps limit.");
}
