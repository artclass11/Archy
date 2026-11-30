import React, { useRef, useState } from 'react';
import Markdown from 'react-markdown';
import { toJpeg } from 'html-to-image';
import jsPDF from 'jspdf';
import {
  Download,
  Instagram,
  FileCode2,
  Film,
  Box,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';
import type { ArchitecturePlanResult, PlanRequest } from '../types/architecture';
import InstagramCarousel from './InstagramCarousel';
import ProjectReel from './ProjectReel';
import Studio3DEngine from './Studio3DEngine';

export type StudioView = '3d' | 'carousel' | 'reel' | 'document';

interface PlanPreviewProps {
  plan: ArchitecturePlanResult | null;
  request: PlanRequest | null;
  isGenerating: boolean;
  view: StudioView;
  onViewChange: (view: StudioView) => void;
}

export default function PlanPreview({
  plan,
  request,
  isGenerating,
  view,
  onViewChange,
}: PlanPreviewProps) {
  const printRef = useRef<HTMLDivElement>(null);
  const [pdfError, setPdfError] = useState('');
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  const handleDownloadPdf = async () => {
    const element = printRef.current;
    if (!element) return;

    setIsDownloadingPdf(true);
    setPdfError('');

    try {
      const imgData = await toJpeg(element, {
        pixelRatio: 2,
        backgroundColor: '#000000',
        quality: 0.96,
      });

      const imgWidth = element.offsetWidth * 2;
      const imgHeight = element.offsetHeight * 2;

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgHeight * pdfWidth) / imgWidth;

      if (pdfHeight > pdf.internal.pageSize.getHeight()) {
        const pageHeight = pdf.internal.pageSize.getHeight();
        let heightLeft = pdfHeight;
        let position = 0;

        pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pageHeight;

        while (heightLeft > 0) {
          position = heightLeft - pdfHeight;
          pdf.addPage();
          pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, pdfHeight);
          heightLeft -= pageHeight;
        }
      } else {
        pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      }

      pdf.save(`ArchPlan_${plan?.projectId || 'Concept'}_Dossier.pdf`);
    } catch (error: any) {
      setPdfError(error?.message || 'Failed to generate PDF dossier.');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  if (isGenerating) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[540px] relative p-8 text-center">
        <div className="w-10 h-10 border-2 border-zinc-800 border-t-[#D4A853] rounded-full animate-spin z-10" />
        <p className="mt-5 text-sm font-medium text-white z-10">
          Drafting In-Depth Architectural Dossier & Renders
        </p>
        <p className="mt-1.5 text-xs font-mono text-zinc-400 z-10">
          Building 3D massing, Blender/UE5 scripts, and reel storyboard...
        </p>
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
      </div>
    );
  }

  if (!plan || !request) {
    return (
      <div className="flex flex-col flex-1 h-full min-h-[540px] relative">
        <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between text-xs font-mono text-zinc-400">
          <span>Architectural Studio Viewport</span>
          <span>3D Blender/UE5 · Carousel · 9:16 Reel · PDF</span>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center relative">
          <div className="w-full max-w-md aspect-[16/10] border border-zinc-800 bg-[#08080a] relative mb-6 overflow-hidden">
            <div className="w-1/3 h-full border-r border-zinc-800 bg-zinc-900/30" />
            <div className="w-2/3 h-1/2 absolute bottom-0 right-0 border-t border-zinc-800 bg-zinc-900/50" />
            <div className="absolute top-6 right-8 w-14 h-14 rounded-full border border-dashed border-zinc-700" />
            <div className="absolute bottom-4 left-4 text-left">
              <p className="text-xs font-medium text-zinc-300">Ready for Concept Brief</p>
              <p className="text-[11px] font-mono text-zinc-500 mt-0.5">
                Use AI mode or click "Create Free Open-Source 3D Project"
              </p>
            </div>
          </div>
          <p className="text-sm text-zinc-400 max-w-lg leading-relaxed">
            Generate an interactive 3D architectural model with one-click Blender 4.x, Unreal Engine 5, FreeCAD, and Wavefront OBJ exports, plus a 9:16 project reel and PDF dossier.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#050505] relative">
      <div className="flex bg-[#08080a] px-4 py-2 border-b border-zinc-800 gap-2 overflow-x-auto shrink-0 z-20">
        <button
          type="button"
          onClick={() => onViewChange('3d')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            view === '3d'
              ? 'bg-white text-black font-semibold'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
          }`}
        >
          <Box className="w-3.5 h-3.5" />
          3D & Blender / UE5
        </button>

        <button
          type="button"
          onClick={() => onViewChange('carousel')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            view === 'carousel'
              ? 'bg-white text-black font-semibold'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
          }`}
        >
          <Instagram className="w-3.5 h-3.5" />
          4-Slide Carousel
        </button>

        <button
          type="button"
          onClick={() => onViewChange('reel')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            view === 'reel'
              ? 'bg-white text-black font-semibold'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
          }`}
        >
          <Film className="w-3.5 h-3.5" />
          Project Reel (9:16)
        </button>

        <button
          type="button"
          onClick={() => onViewChange('document')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            view === 'document'
              ? 'bg-white text-black font-semibold'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
          }`}
        >
          <FileCode2 className="w-3.5 h-3.5" />
          In-Depth Plan & PDF
        </button>
      </div>

      {plan.imageWarning && (
        <div className="mx-6 mt-4 p-3 bg-amber-950/40 border border-amber-800/70 text-amber-200 text-xs flex items-start gap-2.5 shrink-0">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
          <span>{plan.imageWarning}</span>
        </div>
      )}

      {view === '3d' && <Studio3DEngine plan={plan} request={request} />}

      {view === 'carousel' && <InstagramCarousel plan={plan} request={request} />}

      {view === 'reel' && <ProjectReel plan={plan} request={request} />}

      {view === 'document' && (
        <div className="flex flex-col flex-1 relative overflow-y-auto w-full">
          <div className="px-6 py-4 border-b border-zinc-800 bg-[#08080a] flex flex-wrap gap-4 justify-between items-center z-10 sticky top-0 shrink-0">
            <div>
              <h3 className="text-lg font-medium tracking-tight text-white">
                In-Depth Architectural Proposal
              </h3>
              <div className="flex items-center gap-2 text-xs text-zinc-400 font-mono mt-0.5 tabular-nums">
                <span>{plan.projectId}</span>
                <span aria-hidden="true">·</span>
                <span>{request.style}</span>
                <span aria-hidden="true">·</span>
                <span>{request.plotSize}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isDownloadingPdf}
              className="bg-white text-black px-4 py-2 text-xs font-semibold hover:bg-[#D4A853] transition-colors disabled:opacity-50 flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              {isDownloadingPdf ? 'Exporting PDF...' : 'Download PDF Dossier'}
            </button>
          </div>

          {pdfError && (
            <div className="mx-6 mt-4 p-3 bg-red-950/50 border border-red-800 text-red-200 text-xs">
              {pdfError}
            </div>
          )}

          <div className="flex-1 p-4 sm:p-8 flex justify-center">
            <div className="bg-[#000000] border border-[#27272a] w-full max-w-[840px] print-container shrink-0">
              <div ref={printRef} className="p-8 sm:p-12 relative bg-[#000000] text-[#ffffff]">
                <div className="flex justify-between items-center text-[11px] font-mono text-[#71717a] border-b border-[#27272a] pb-4 mb-8">
                  <span>ArchPlan Monolith</span>
                  <span>Dossier {plan.projectId}</span>
                </div>

                <div className="mb-10 border-b border-[#27272a] pb-8">
                  <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#ffffff] mb-3">
                    {request.style} Residence Concept
                  </h1>
                  <p className="text-sm text-[#a1a1aa] leading-relaxed mb-4">
                    {request.prompt}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#71717a] tabular-nums">
                    <span>{request.plotSize}</span>
                    <span aria-hidden="true">·</span>
                    <span>{request.facing}</span>
                    <span aria-hidden="true">·</span>
                    <span>{request.bedrooms}</span>
                    <span aria-hidden="true">·</span>
                    <span>{request.budget}</span>
                  </div>
                </div>

                <div className="markdown-body max-w-none text-sm leading-relaxed">
                  {(plan.heroImage ||
                    plan.interiorImage ||
                    plan.detailImage ||
                    plan.wideShotImage) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
                      {plan.heroImage && (
                        <div className="border border-[#27272a] overflow-hidden">
                          <img
                            src={plan.heroImage}
                            referrerPolicy="no-referrer"
                            alt="Exterior Hero Rendering"
                            className="w-full object-cover aspect-[4/3]"
                          />
                          <div className="px-3 py-2 bg-[#0a0a0a] border-t border-[#27272a]">
                            <p className="text-[11px] font-mono text-[#a1a1aa] m-0">
                              Fig 1. Exterior Massing & Facade
                            </p>
                          </div>
                        </div>
                      )}

                      {plan.interiorImage && (
                        <div className="border border-[#27272a] overflow-hidden">
                          <img
                            src={plan.interiorImage}
                            referrerPolicy="no-referrer"
                            alt="Interior Pavilion Rendering"
                            className="w-full object-cover aspect-[4/3]"
                          />
                          <div className="px-3 py-2 bg-[#0a0a0a] border-t border-[#27272a]">
                            <p className="text-[11px] font-mono text-[#a1a1aa] m-0">
                              Fig 2. Primary Living Interior
                            </p>
                          </div>
                        </div>
                      )}

                      {plan.detailImage && (
                        <div className="border border-[#27272a] overflow-hidden">
                          <img
                            src={plan.detailImage}
                            referrerPolicy="no-referrer"
                            alt="Material Tectonic Detail"
                            className="w-full object-cover aspect-[4/3]"
                          />
                          <div className="px-3 py-2 bg-[#0a0a0a] border-t border-[#27272a]">
                            <p className="text-[11px] font-mono text-[#a1a1aa] m-0">
                              Fig 3. Material & Joinery Detail
                            </p>
                          </div>
                        </div>
                      )}

                      {plan.wideShotImage && (
                        <div className="border border-[#27272a] overflow-hidden">
                          <img
                            src={plan.wideShotImage}
                            referrerPolicy="no-referrer"
                            alt="Environmental Site Wide Shot"
                            className="w-full object-cover aspect-[4/3]"
                          />
                          <div className="px-3 py-2 bg-[#0a0a0a] border-t border-[#27272a]">
                            <p className="text-[11px] font-mono text-[#a1a1aa] m-0">
                              Fig 4. Landscape & Site Integration
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <Markdown>{plan.text}</Markdown>

                  {plan.sources && plan.sources.length > 0 && (
                    <div className="mt-10 pt-6 border-t border-[#27272a]">
                      <h2 className="text-sm font-semibold text-[#ffffff] mb-3">
                        Grounded Architectural References
                      </h2>
                      <ul className="space-y-1.5 list-none pl-0">
                        {plan.sources.map((src) => (
                          <li key={src.uri}>
                            <a
                              href={src.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs text-[#d4a853] hover:underline"
                            >
                              <span>{src.title}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="mt-10 pt-6 border-t border-[#27272a] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#71717a]">
                    <span>MIT Open-Source Architecture Studio</span>
                    <span>Contact: instagram.com/amormagics</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
