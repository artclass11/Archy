import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { renderCinematicReel } from "./cinematicAudio";

function run(command: string, args: string[]): string {
  return execFileSync(command, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

function validateReel(filePath: string): void {
  assert.ok(fs.existsSync(filePath), "Reel output must exist");
  assert.ok(fs.statSync(filePath).size > 50000, "Reel output must not be empty or truncated");

  const video = run("ffprobe", [
    "-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=codec_name,width,height",
    "-of", "default=noprint_wrappers=1", filePath,
  ]);
  assert.ok(video.includes("codec_name=h264"), "Reel must use H.264");
  assert.ok(video.includes("width=1080"), "Reel must be 1080 pixels wide");
  assert.ok(video.includes("height=1920"), "Reel must be 1920 pixels high");

  const audio = run("ffprobe", [
    "-v", "error", "-select_streams", "a:0",
    "-show_entries", "stream=codec_name,bit_rate,sample_rate",
    "-of", "default=noprint_wrappers=1", filePath,
  ]);
  assert.ok(audio.includes("codec_name=aac"), "Reel must contain AAC audio");
  const bitrate = Number((audio.match(/bit_rate=(\d+)/) || [])[1] || 0);
  assert.ok(bitrate > 0 && bitrate <= 128000, "AAC bitrate must be present and <=128 kbps");

  const duration = Number(run("ffprobe", [
    "-v", "error", "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1", filePath,
  ]));
  assert.ok(duration >= 9, "Reel duration must be valid");
  console.log("[OK] Reel QA passed: " + filePath + " (" + duration.toFixed(1) + "s, AAC " + bitrate + "bps)");
}

function main(): void {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "arcstudio-cinematic-qa-"));
  try {
    const colours = ["0x28333a", "0x60665e", "0x777064", "0x1c2529"];
    const images = colours.map((colour, index) => {
      const imagePath = path.join(root, "shot-" + (index + 1) + ".jpg");
      run("ffmpeg", [
        "-y", "-f", "lavfi", "-i", "color=c=" + colour + ":s=1080x1350",
        "-frames:v", "1", "-q:v", "2", imagePath,
      ]);
      return imagePath;
    }) as [string, string, string, string];

    const voice = path.join(root, "voice-test.wav");
    run("ffmpeg", [
      "-y", "-f", "lavfi", "-i", "sine=frequency=220:sample_rate=48000:duration=12",
      "-af", "volume=0.2", "-c:a", "pcm_s16le", voice,
    ]);

    const narratedReel = path.join(root, "narrated-reel.mp4");
    renderCinematicReel(images, voice, narratedReel);
    validateReel(narratedReel);

    const musicOnlyReel = path.join(root, "music-only-reel.mp4");
    renderCinematicReel(images, null, musicOnlyReel);
    validateReel(musicOnlyReel);

    console.log("[OK] Cinematic audio smoke test passed for narrated and music-only fallback paths.");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

main();
