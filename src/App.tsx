import React, { useEffect, useState } from 'react';
import ArchForm from './components/ArchForm';
import PlanPreview, { StudioView } from './components/PlanPreview';
import McpConnectModal from './components/McpConnectModal';
import {
  PlanRequest,
  ArchitecturePlanResult,
  generateArchitecturePlan,
  generateFreeArchitecturePlan,
} from './lib/gemini';
import { FREE_PROJECT_TEMPLATES, generateFreeOpenSourcePlan } from '../shared/opensourceArch';
import { renderFreeStudioPlates } from './lib/freeStudioRenderer';
import { Plug, Instagram } from 'lucide-react';

export default function App() {
  const [plan, setPlan] = useState<ArchitecturePlanResult | null>(null);
  const [lastRequest, setLastRequest] = useState<PlanRequest | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [activeView, setActiveView] = useState<StudioView>('3d');
  const [isMcpOpen, setIsMcpOpen] = useState<boolean>(false);

  useEffect(() => {
    const initialReq = FREE_PROJECT_TEMPLATES[0].request;
    const basePlan = generateFreeOpenSourcePlan(initialReq);
    try {
      const plates = renderFreeStudioPlates(initialReq);
      setPlan({ ...basePlan, ...plates });
    } catch {
      setPlan(basePlan);
    }
    setLastRequest(initialReq);
  }, []);

  const handleGenerate = async (request: PlanRequest) => {
    setIsGenerating(true);
    setError('');
    setLastRequest(request);

    try {
      const generatedPlan = await generateArchitecturePlan(request);
      setPlan(generatedPlan);
      setActiveView(generatedPlan.heroImage ? 'carousel' : '3d');
    } catch (err: any) {
      setError(err?.message || 'Failed to generate architectural plan.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateFree = async (request: PlanRequest) => {
    setIsGenerating(true);
    setError('');
    setLastRequest(request);

    try {
      const generatedPlan = await generateFreeArchitecturePlan(request);
      setPlan(generatedPlan);
      setActiveView('3d');
    } catch (err: any) {
      setError(err?.message || 'Failed to build free open-source project.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 font-sans flex flex-col">
      {/* Three-Zone Top Bar Contract */}
      <header className="flex items-center justify-between gap-8 px-6 sm:px-8 py-4 border-b border-zinc-800 bg-[#050505] shrink-0">
        <a
          href="#studio"
          className="text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0"
        >
          ArchPlan Monolith
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-400">
          <button
            type="button"
            onClick={() => setActiveView('3d')}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
              activeView === '3d' && plan ? 'text-white' : ''
            }`}
          >
            3D & Blender
          </button>
          <button
            type="button"
            onClick={() => setActiveView('carousel')}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
              activeView === 'carousel' && plan ? 'text-white' : ''
            }`}
          >
            Carousel
          </button>
          <button
            type="button"
            onClick={() => setActiveView('reel')}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
              activeView === 'reel' && plan ? 'text-white' : ''
            }`}
          >
            Project Reel
          </button>
          <button
            type="button"
            onClick={() => setActiveView('document')}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
              activeView === 'document' && plan ? 'text-white' : ''
            }`}
          >
            In-Depth PDF
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => setIsMcpOpen(true)}
            className="px-4 py-2 text-xs font-semibold text-black bg-white hover:bg-[#D4A853] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Plug className="w-3.5 h-3.5" />
            Live MCP
          </button>
        </div>
      </header>

      {/* Main Studio Split */}
      <main
        id="studio"
        className="flex-1 w-full max-w-[1600px] mx-auto px-6 sm:px-8 py-6 flex flex-col lg:flex-row items-stretch gap-6"
      >
        <div className="w-full lg:w-[440px] xl:w-[480px] shrink-0 flex flex-col border border-zinc-800 bg-[#08080a]">
          <ArchForm
            onGenerate={handleGenerate}
            onGenerateFree={handleGenerateFree}
            isGenerating={isGenerating}
          />
        </div>

        <div className="flex-1 flex flex-col min-h-[640px] border border-zinc-800 bg-[#08080a] overflow-hidden relative">
          {error && (
            <div className="m-4 p-4 bg-red-950/60 text-red-200 border border-red-800 flex items-center justify-between z-50 relative text-xs">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setError('')}
                className="font-semibold underline ml-4 shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}
          <PlanPreview
            plan={plan}
            request={lastRequest}
            isGenerating={isGenerating}
            view={activeView}
            onViewChange={setActiveView}
          />
        </div>
      </main>

      {/* Clean Studio Footer */}
      <footer className="border-t border-zinc-900 px-6 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-500 max-w-[1600px] w-full mx-auto">
        <div className="flex items-center gap-2">
          <span>ArchPlan Monolith</span>
          <span aria-hidden="true">·</span>
          <span>Blender · Unreal Engine 5 · FreeCAD · Live MCP</span>
        </div>
        <a
          href="https://www.instagram.com/amormagics/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-[#D4A853] transition-colors"
        >
          <Instagram className="w-3.5 h-3.5" />
          <span>Contact @amormagics</span>
        </a>
      </footer>

      <McpConnectModal isOpen={isMcpOpen} onClose={() => setIsMcpOpen(false)} />
    </div>
  );
}
