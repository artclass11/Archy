import React, { useMemo, useRef, useState } from 'react';
import { toJpeg } from 'html-to-image';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import type { ArchitecturePlanResult, PlanRequest } from '../types/architecture';
import { generateMarathiSocialPack } from '../../shared/marathiAutomation';
import { Download, Copy, Check, Image as ImageIcon } from 'lucide-react';

interface InstagramCarouselProps {
  plan: ArchitecturePlanResult;
  request: PlanRequest;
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

export default function InstagramCarousel({ plan, request }: InstagramCarouselProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [exportError, setExportError] = useState('');
  const [captionLang, setCaptionLang] = useState<'en' | 'mr'>('mr');

  const slide1Ref = useRef<HTMLDivElement>(null);
  const slide2Ref = useRef<HTMLDivElement>(null);
  const slide3Ref = useRef<HTMLDivElement>(null);
  const slide4Ref = useRef<HTMLDivElement>(null);

  const englishCaption =
    extractSection(plan.text, /# Instagram Caption/) ||
    'Conceptualizing space, light, and material permanence. #architecture #design #archplan';

  const marathiPack = useMemo(() => {
    const title = `${request.style} निवास संकल्पना`;
    return generateMarathiSocialPack(
      {
        slug: 'studio-concept',
        englishTitle: `${request.style} Residence`,
        marathiTitle: title,
        marathiLocationTag: `${request.facing} · आधुनिक वास्तुकला`,
        marathiSummary: request.prompt,
        marathiDetailStory:
          'नैसर्गिक प्रकाश, उबदार लाकूड आणि दगडी रचनेतून साकारलेले आधुनिक व पर्यावरणपूरक घर.',
        request,
      },
      plan.projectId
    );
  }, [plan.projectId, request]);

  const activeCaption =
    captionLang === 'mr' ? marathiPack.marathiCarouselCaption : englishCaption;

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(activeCaption);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setExportError('Clipboard access unavailable. Select and copy the caption manually.');
    }
  };

  const downloadCarousel = async () => {
    setIsExporting(true);
    setExportError('');
    const refs = [slide1Ref, slide2Ref, slide3Ref, slide4Ref];
    const names = ['01_Exterior_Hero', '02_Living_Interior', '03_Material_Detail', '04_Wide_Context'];
    const zip = new JSZip();

    try {
      for (let i = 0; i < refs.length; i++) {
        const ref = refs[i];
        if (!ref.current) continue;
        const dataUrl = await toJpeg(ref.current, {
          quality: 0.95,
          pixelRatio: 2,
          backgroundColor: '#000000',
        });

        const base64Data = dataUrl.split(',')[1];
        if (base64Data) {
          zip.file(`${names[i]}.jpg`, base64Data, { base64: true });
        }
      }

      zip.file('InDepth_Plan.md', plan.text);
      zip.file('Instagram_Caption_EN.txt', englishCaption);
      zip.file('Instagram_Caption_MR.txt', marathiPack.marathiCarouselCaption);

      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, `ArchPlan_${plan.projectId}_Carousel_Kit.zip`);
    } catch (e: any) {
      setExportError(e?.message || 'Failed to export carousel slides.');
    } finally {
      setIsExporting(false);
    }
  };

  const slides = [
    { ref: slide1Ref, image: plan.heroImage, label: '01. Exterior Hero' },
    { ref: slide2Ref, image: plan.interiorImage, label: '02. Living Interior' },
    { ref: slide3Ref, image: plan.detailImage, label: '03. Material Detail' },
    { ref: slide4Ref, image: plan.wideShotImage, label: '04. Environmental Wide' },
  ];

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#050505]">
      <div className="px-6 py-4 border-b border-zinc-800 bg-[#08080a] flex flex-wrap gap-4 justify-between items-center shrink-0">
        <div>
          <h3 className="text-lg font-medium tracking-tight text-white">
            4-Slide Editorial Photography Kit
          </h3>
          <div className="flex items-center gap-2 text-xs text-zinc-400 mt-0.5 font-mono tabular-nums">
            <span>{request.style}</span>
            <span aria-hidden="true">·</span>
            <span>{request.plotSize}</span>
            <span aria-hidden="true">·</span>
            <span>1080 × 1350 px · @arcstudio91</span>
          </div>
        </div>

        <button
          onClick={downloadCarousel}
          disabled={isExporting}
          className="bg-white text-black px-4 py-2 text-xs font-semibold hover:bg-[#D4A853] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          {isExporting ? 'Exporting Kit...' : 'Download 4-Slide ZIP'}
        </button>
      </div>

      {exportError && (
        <div className="mx-6 mt-4 p-3 bg-red-950/50 border border-red-800 text-red-200 text-xs flex items-center justify-between">
          <span>{exportError}</span>
          <button
            type="button"
            onClick={() => setExportError('')}
            className="underline font-medium ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="flex-1 overflow-x-auto overflow-y-auto p-6 bg-[#050505]">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 items-start">
          {slides.map((slide) => (
            <div key={slide.label} className="flex flex-col gap-2">
              <div
                ref={slide.ref}
                className="carousel-slide w-full aspect-[4/5] bg-[#0a0a0c] text-white overflow-hidden relative flex items-center justify-center border border-zinc-800"
              >
                {slide.image ? (
                  <img
                    src={slide.image}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                    alt={slide.label}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-zinc-900 via-zinc-950 to-black flex flex-col items-center justify-center p-6 text-center gap-3">
                    <ImageIcon className="w-8 h-8 text-zinc-700" />
                    <span className="text-xs font-medium text-zinc-400">{slide.label}</span>
                    <span className="text-[11px] text-zinc-600">
                      Render unavailable without billing-enabled key
                    </span>
                  </div>
                )}
              </div>
              <span className="text-xs font-mono text-zinc-400">{slide.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-zinc-800 bg-[#08080a] p-5 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-3">
            <h4 className="text-xs font-semibold text-zinc-300">Instagram Caption & Story</h4>
            <div className="flex items-center gap-1 p-0.5 bg-zinc-900 border border-zinc-800">
              <button
                type="button"
                onClick={() => setCaptionLang('mr')}
                className={`px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  captionLang === 'mr' ? 'bg-white text-black font-semibold' : 'text-zinc-400 hover:text-white'
                }`}
              >
                मराठी (Marathi)
              </button>
              <button
                type="button"
                onClick={() => setCaptionLang('en')}
                className={`px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  captionLang === 'en' ? 'bg-white text-black font-semibold' : 'text-zinc-400 hover:text-white'
                }`}
              >
                English
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyCaption}
            className="flex items-center gap-1.5 text-xs font-medium text-zinc-300 hover:text-white border border-zinc-800 px-3 py-1.5 bg-zinc-950 transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#D4A853]" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy Caption'}
          </button>
        </div>
        <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap max-h-28 overflow-y-auto">
          {activeCaption}
        </p>
      </div>
    </div>
  );
}
