import React, { useEffect, useMemo, useRef, useState } from 'react';
import { saveAs } from 'file-saver';
import {
  Film,
  Play,
  Pause,
  RotateCcw,
  Download,
  Clapperboard,
  AlertCircle,
} from 'lucide-react';
import type { ArchitecturePlanResult, PlanRequest } from '../types/architecture';
import { generateArchitectureReel } from '../lib/gemini';

interface ProjectReelProps {
  plan: ArchitecturePlanResult;
  request: PlanRequest;
}

interface ReelSlide {
  src: string;
  caption: string;
  sublabel: string;
}

function extractSection(text: string, titleRegex: RegExp, nextRegex?: RegExp): string {
  const match = text.match(titleRegex);
  if (!match || match.index === undefined) return '';
  const start = match.index + match[0].length;
  if (!nextRegex) return text.substring(start).trim();
  const nextMatch = text.substring(start).match(nextRegex);
  if (!nextMatch || nextMatch.index === undefined) return text.substring(start).trim();
  return text.substring(start, start + nextMatch.index).trim();
}

export default function ProjectReel({ plan, request }: ProjectReelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loadedImagesRef = useRef<HTMLImageElement[]>([]);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [isExportingWebm, setIsExportingWebm] = useState(false);

  const [aiVideoUrl, setAiVideoUrl] = useState<string | null>(null);
  const [isGeneratingAiReel, setIsGeneratingAiReel] = useState(false);
  const [aiReelError, setAiReelError] = useState('');
  const [activeMode, setActiveMode] = useState<'studio' | 'ai'>('studio');

  const storyboardScript = useMemo(() => {
    const raw = extractSection(
      plan.text,
      /# Reel Storyboard & Cinematography Script/,
      /# Architecture Detail Story/
    );
    return (
      raw ||
      'Beat 1: Exterior approach at golden hour.\nBeat 2: Threshold glide into double-height living pavilion.\nBeat 3: Macro tectonic joinery and light study.\nBeat 4: Environmental landscape pull-back.'
    );
  }, [plan.text]);

  const slides: ReelSlide[] = useMemo(() => {
    const list: ReelSlide[] = [];
    if (plan.heroImage) {
      list.push({
        src: plan.heroImage,
        caption: '01 · Exterior Arrival',
        sublabel: `${request.style} · ${request.facing}`,
      });
    }
    if (plan.interiorImage) {
      list.push({
        src: plan.interiorImage,
        caption: '02 · Living Pavilion',
        sublabel: `${request.bedrooms} · Interior Daylight`,
      });
    }
    if (plan.detailImage) {
      list.push({
        src: plan.detailImage,
        caption: '03 · Material Tectonics',
        sublabel: 'Surface & Joinery Detail',
      });
    }
    if (plan.wideShotImage) {
      list.push({
        src: plan.wideShotImage,
        caption: '04 · Environmental Context',
        sublabel: request.plotSize,
      });
    }
    return list;
  }, [plan, request]);

  const TOTAL_DURATION_MS = Math.max(slides.length, 1) * 3000;

  useEffect(() => {
    setAiVideoUrl(null);
    setAiReelError('');
    setActiveMode('studio');
  }, [plan.projectId]);

  useEffect(() => {
    let cancelled = false;
    const loadAll = async () => {
      const imgs = await Promise.all(
        slides.map(
          (slide) =>
            new Promise<HTMLImageElement>((resolve, reject) => {
              const img = new Image();
              img.crossOrigin = 'anonymous';
              img.onload = () => resolve(img);
              img.onerror = reject;
              img.src = slide.src;
            })
        )
      ).catch(() => []);
      if (!cancelled) {
        loadedImagesRef.current = imgs;
      }
    };
    loadAll();
    return () => {
      cancelled = true;
    };
  }, [slides]);

  const drawFrame = (elapsedMs: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;

    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, W, H);

    const imgs = loadedImagesRef.current;
    if (!imgs.length || !slides.length) {
      ctx.fillStyle = '#18181b';
      ctx.fillRect(24, 24, W - 48, H - 48);
      ctx.fillStyle = '#e4e4e7';
      ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ArchPlan 9:16 Showreel', W / 2, H / 2 - 16);
      ctx.fillStyle = '#a1a1aa';
      ctx.font = '400 16px "JetBrains Mono", monospace';
      ctx.fillText(`${request.style} · ${request.plotSize}`, W / 2, H / 2 + 18);
      return;
    }

    const perSlideMs = TOTAL_DURATION_MS / slides.length;
    const clamped = elapsedMs % TOTAL_DURATION_MS;
    const slideIndex = Math.floor(clamped / perSlideMs);
    const nextIndex = (slideIndex + 1) % slides.length;
    const localProgress = (clamped % perSlideMs) / perSlideMs;

    const drawKenBurns = (img: HTMLImageElement, p: number, index: number, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      const scaleBase = Math.max(W / img.width, H / img.height);
      const zoom = 1.02 + p * 0.1;
      const drawW = img.width * scaleBase * zoom;
      const drawH = img.height * scaleBase * zoom;

      const panDir = index % 2 === 0 ? 1 : -1;
      const maxShiftX = Math.max(0, (drawW - W) * 0.45);
      const offsetX = (W - drawW) / 2 + panDir * (p - 0.5) * maxShiftX;
      const offsetY = (H - drawH) / 2;

      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
      ctx.restore();
    };

    const crossfadeStart = 0.82;
    if (localProgress > crossfadeStart && imgs[nextIndex]) {
      const fade = (localProgress - crossfadeStart) / (1 - crossfadeStart);
      drawKenBurns(imgs[slideIndex], localProgress, slideIndex, 1 - fade);
      drawKenBurns(imgs[nextIndex], 0, nextIndex, fade);
    } else {
      drawKenBurns(imgs[slideIndex], localProgress, slideIndex, 1);
    }

    // Bottom contrast scrim for legible architectural caption
    const grad = ctx.createLinearGradient(0, H * 0.65, 0, H);
    grad.addColorStop(0, 'rgba(5, 5, 5, 0)');
    grad.addColorStop(1, 'rgba(5, 5, 5, 0.88)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, H * 0.65, W, H * 0.35);

    // Top subtle scrim
    const topGrad = ctx.createLinearGradient(0, 0, 0, H * 0.16);
    topGrad.addColorStop(0, 'rgba(5, 5, 5, 0.72)');
    topGrad.addColorStop(1, 'rgba(5, 5, 5, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, W, H * 0.16);

    // Project header
    ctx.fillStyle = '#d4a853';
    ctx.font = '500 15px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`ARCHPLAN · ${plan.projectId}`, 36, 52);

    const activeSlide = slides[slideIndex];
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(activeSlide.caption, 36, H - 78);

    ctx.fillStyle = '#d4d4d8';
    ctx.font = '400 15px "JetBrains Mono", monospace';
    ctx.fillText(activeSlide.sublabel, 36, H - 46);

    // Subtle progress bar
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(36, H - 24, W - 72, 3);
    ctx.fillStyle = '#d4a853';
    ctx.fillRect(36, H - 24, (W - 72) * (clamped / TOTAL_DURATION_MS), 3);
  };

  useEffect(() => {
    if (activeMode !== 'studio') return;
    if (!isPlaying) {
      drawFrame(progress * TOTAL_DURATION_MS);
      return;
    }

    startTimeRef.current = performance.now() - progress * TOTAL_DURATION_MS;
    const tick = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const normalized = (elapsed % TOTAL_DURATION_MS) / TOTAL_DURATION_MS;
      setProgress(normalized);
      drawFrame(elapsed);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, activeMode, slides, TOTAL_DURATION_MS]);

  const handleRestart = () => {
    setProgress(0);
    startTimeRef.current = performance.now();
    setIsPlaying(true);
  };

  const handleExportWebm = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !slides.length) return;
    if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
      setAiReelError('Your browser does not support direct WebM canvas recording.');
      return;
    }

    setIsExportingWebm(true);
    setIsPlaying(false);
    setAiReelError('');

    try {
      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      const completed = new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
      });

      recorder.start();
      const recordStart = performance.now();

      await new Promise<void>((resolve) => {
        const step = (now: number) => {
          const elapsed = now - recordStart;
          if (elapsed >= TOTAL_DURATION_MS) {
            drawFrame(TOTAL_DURATION_MS - 16);
            resolve();
            return;
          }
          drawFrame(elapsed);
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });

      recorder.stop();
      const blob = await completed;
      saveAs(blob, `ArchPlan_${plan.projectId}_Showreel_9x16.webm`);
    } catch (err: any) {
      setAiReelError(err?.message || 'Failed to record studio reel video.');
    } finally {
      setIsExportingWebm(false);
      setIsPlaying(true);
    }
  };

  const handleGenerateAiReel = async () => {
    setIsGeneratingAiReel(true);
    setAiReelError('');

    try {
      const result = await generateArchitectureReel({
        prompt: request.prompt || request.features,
        style: request.style,
        plotSize: request.plotSize,
        heroImage: plan.heroImage,
        interiorImage: plan.interiorImage,
        detailImage: plan.detailImage,
        wideShotImage: plan.wideShotImage,
      });
      setAiVideoUrl(result.videoUrl);
      setActiveMode('ai');
    } catch (err: any) {
      setAiReelError(err?.message || 'Failed to generate AI video reel.');
    } finally {
      setIsGeneratingAiReel(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#050505]">
      <div className="px-6 py-4 border-b border-zinc-800 bg-[#08080a] flex flex-wrap gap-4 justify-between items-center shrink-0">
        <div>
          <h3 className="text-lg font-medium tracking-tight text-white">
            Realistic Architectural Reel (9:16)
          </h3>
          <div className="flex items-center gap-2 text-xs text-zinc-400 mt-0.5 font-mono">
            <span>Vertical Walkthrough</span>
            <span aria-hidden="true">·</span>
            <span>{slides.length} Visual Beats</span>
            <span aria-hidden="true">·</span>
            <span>{Math.round(TOTAL_DURATION_MS / 1000)}s Showreel</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportWebm}
            disabled={isExportingWebm || slides.length === 0}
            className="border border-zinc-700 bg-zinc-900 text-zinc-100 px-4 py-2 text-xs font-medium hover:bg-zinc-800 transition-colors disabled:opacity-50 flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            {isExportingWebm ? 'Recording Reel...' : 'Export Showreel (.webm)'}
          </button>

          <button
            type="button"
            onClick={handleGenerateAiReel}
            disabled={isGeneratingAiReel}
            className="bg-white text-black px-4 py-2 text-xs font-semibold hover:bg-[#D4A853] transition-colors disabled:opacity-50 flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Clapperboard className="w-3.5 h-3.5" />
            {isGeneratingAiReel ? 'Rendering AI Reel...' : 'Generate AI Cinema Reel'}
          </button>
        </div>
      </div>

      {aiReelError && (
        <div className="mx-6 mt-4 p-3 bg-red-950/50 border border-red-800 text-red-200 text-xs flex items-start justify-between gap-4">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
            <span>{aiReelError}</span>
          </div>
          <button
            type="button"
            onClick={() => setAiReelError('')}
            className="underline font-medium shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 flex flex-col items-center gap-4">
          <div className="flex items-center gap-1 p-1 bg-zinc-900 border border-zinc-800">
            <button
              type="button"
              onClick={() => setActiveMode('studio')}
              className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeMode === 'studio'
                  ? 'bg-white text-black'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Studio Showreel
            </button>
            <button
              type="button"
              onClick={() => setActiveMode('ai')}
              disabled={!aiVideoUrl}
              className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 ${
                activeMode === 'ai'
                  ? 'bg-white text-black'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              AI Cinema Video
            </button>
          </div>

          <div className="w-full max-w-[320px] aspect-[9/16] bg-black border border-zinc-800 overflow-hidden relative flex items-center justify-center">
            {activeMode === 'ai' && aiVideoUrl ? (
              <video
                src={aiVideoUrl}
                controls
                autoPlay
                loop
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <canvas
                ref={canvasRef}
                width={540}
                height={960}
                className="w-full h-full object-cover"
              />
            )}

            {isGeneratingAiReel && (
              <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center p-6 text-center gap-3">
                <div className="w-8 h-8 border-2 border-zinc-700 border-t-[#D4A853] rounded-full animate-spin" />
                <p className="text-xs font-medium text-white">
                  Rendering realistic 9:16 walkthrough reel...
                </p>
                <p className="text-[11px] text-zinc-400">
                  Using storyboard photography with Omni Flash video synthesis.
                </p>
              </div>
            )}
          </div>

          {activeMode === 'studio' ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="px-3.5 py-2 border border-zinc-800 bg-zinc-950 text-zinc-200 hover:text-white text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="px-3.5 py-2 border border-zinc-800 bg-zinc-950 text-zinc-200 hover:text-white text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restart
              </button>
            </div>
          ) : aiVideoUrl ? (
            <a
              href={aiVideoUrl}
              download={`ArchPlan_${plan.projectId}_AI_Reel.mp4`}
              className="px-4 py-2 bg-zinc-900 border border-zinc-700 text-white text-xs font-medium flex items-center gap-2 hover:bg-zinc-800"
            >
              <Download className="w-3.5 h-3.5" />
              Download AI Reel (.mp4)
            </a>
          ) : null}
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="border border-zinc-800 bg-[#0a0a0c] p-6 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <Film className="w-4 h-4 text-[#D4A853]" />
              Reel Cinematography & Storyboard Script
            </div>
            <div className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
              {storyboardScript}
            </div>
          </div>

          <div className="border border-zinc-800 bg-[#0a0a0c] p-6 space-y-3">
            <h4 className="text-xs font-semibold text-white">Shot List Sequence</h4>
            <div className="divide-y divide-zinc-800/80">
              {slides.length > 0 ? (
                slides.map((s) => (
                  <div key={s.caption} className="py-2.5 flex items-center justify-between text-xs">
                    <span className="text-zinc-200 font-medium">{s.caption}</span>
                    <span className="text-zinc-500 font-mono">{s.sublabel}</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-zinc-500 py-2">
                  Visual storyboard beats load here once renders are available.
                </p>
              )}
            </div>
          </div>

          <div className="border border-zinc-800 bg-[#0a0a0c] p-6 space-y-2.5">
            <h4 className="text-xs font-semibold text-white">
              Free Local 9:16 Render via Blender Cycles
            </h4>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Download <span className="font-mono text-zinc-200">archplan_blender.py</span> from the 3D tab and run headless rendering locally for a full 10-second 1080×1920 architectural animation at zero cost:
            </p>
            <div className="p-3 bg-black border border-zinc-800 text-xs font-mono text-[#D4A853] overflow-x-auto">
              blender -b -P archplan_blender.py -a
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
