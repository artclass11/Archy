import React, { useState } from 'react';
import type { PlanRequest } from '../types/architecture';
import { FREE_PROJECT_TEMPLATES } from '../../shared/opensourceArch';
import {
  Sparkles,
  MapPin,
  Grid2X2,
  Home,
  Landmark,
  Coins,
  Plus,
  Compass,
  Box,
} from 'lucide-react';

interface ArchFormProps {
  onGenerate: (data: PlanRequest) => void;
  onGenerateFree: (data: PlanRequest) => void;
  isGenerating: boolean;
}

export default function ArchForm({
  onGenerate,
  onGenerateFree,
  isGenerating,
}: ArchFormProps) {
  const [formData, setFormData] = useState<PlanRequest>({
    prompt:
      'A serene monolithic courtyard residence with a double-height travertine living pavilion, filtered northern clerestory daylight, and seamless garden water court.',
    plotSize: '30x40 ft (1,200 sq.ft)',
    facing: 'East Facing',
    style: 'Modern Minimalist',
    bedrooms: '3 BHK',
    budget: 'Premium (Luxury Finishes & Amenities)',
    features: 'Double-height living room, shaded courtyard, terrace garden',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerateFree(formData);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <form onSubmit={handleSubmit} className="h-full flex flex-col bg-transparent">
      <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-7">
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
            <h2 className="text-xs font-semibold tracking-wide text-zinc-100">
              01. Architectural Vision Prompt
            </h2>
            <span className="text-[11px] font-mono text-zinc-500">Natural Brief</span>
          </div>

          <div className="space-y-2.5">
            <label
              htmlFor="arch-prompt"
              className="text-xs font-medium text-zinc-300 flex items-center gap-2"
            >
              <Compass className="w-3.5 h-3.5 text-[#D4A853]" />
              Concept & Spatial Narrative
            </label>
            <textarea
              id="arch-prompt"
              required
              name="prompt"
              value={formData.prompt}
              onChange={handleChange}
              rows={4}
              placeholder="Describe the site topography, light quality, structural atmosphere, materials, and lived experience..."
              className="w-full px-3.5 py-2.5 border border-zinc-800 outline-none focus:bg-zinc-900/70 focus:border-zinc-500 bg-black text-zinc-100 text-sm leading-relaxed resize-none transition-colors"
            />
          </div>

          <div className="space-y-2">
            <p className="text-[11px] text-zinc-500">Free Open-Source Starter Templates</p>
            <div className="flex flex-wrap gap-1.5">
              {FREE_PROJECT_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setFormData(tpl.request)}
                  className="px-2.5 py-1.5 text-xs font-medium border border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-600 hover:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  {tpl.name}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-5">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
            <h2 className="text-xs font-semibold tracking-wide text-zinc-100">
              02. Site & Structural Parameters
            </h2>
            <span className="text-[11px] font-mono text-zinc-500">Program Spec</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="plotSize"
                className="text-xs font-medium text-zinc-300 flex items-center gap-2"
              >
                <Grid2X2 className="w-3.5 h-3.5 text-zinc-400" />
                Plot Size / Area
              </label>
              <input
                id="plotSize"
                required
                name="plotSize"
                value={formData.plotSize}
                onChange={handleChange}
                placeholder="e.g. 50x80 ft"
                className="w-full px-3 py-2 border border-zinc-800 outline-none focus:bg-zinc-900/70 focus:border-zinc-500 bg-black text-white text-xs font-mono tabular-nums transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="facing"
                className="text-xs font-medium text-zinc-300 flex items-center gap-2"
              >
                <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                Orientation
              </label>
              <select
                id="facing"
                name="facing"
                value={formData.facing}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-zinc-800 outline-none focus:bg-zinc-900/70 focus:border-zinc-500 bg-black text-white text-xs font-mono appearance-none rounded-none"
              >
                <option>East Facing</option>
                <option>North Facing</option>
                <option>West Facing</option>
                <option>South Facing</option>
                <option>North-East Facing</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="style"
                className="text-xs font-medium text-zinc-300 flex items-center gap-2"
              >
                <Landmark className="w-3.5 h-3.5 text-zinc-400" />
                Architectural Style
              </label>
              <select
                id="style"
                name="style"
                value={formData.style}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-zinc-800 outline-none focus:bg-zinc-900/70 focus:border-zinc-500 bg-black text-white text-xs font-mono rounded-none appearance-none"
              >
                <option>Modern Minimalist</option>
                <option>Contemporary Indian</option>
                <option>Tropical Modernism</option>
                <option>Traditional / Vernacular</option>
                <option>Industrial Loft Style</option>
                <option>Mediterranean / Spanish</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="bedrooms"
                className="text-xs font-medium text-zinc-300 flex items-center gap-2"
              >
                <Home className="w-3.5 h-3.5 text-zinc-400" />
                Program Scale
              </label>
              <select
                id="bedrooms"
                name="bedrooms"
                value={formData.bedrooms}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-zinc-800 outline-none focus:bg-zinc-900/70 focus:border-zinc-500 bg-black text-white text-xs font-mono appearance-none rounded-none"
              >
                <option>1 BHK / Studio</option>
                <option>2 BHK</option>
                <option>3 BHK</option>
                <option>4 BHK</option>
                <option>5 BHK +</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="budget"
              className="text-xs font-medium text-zinc-300 flex items-center gap-2"
            >
              <Coins className="w-3.5 h-3.5 text-zinc-400" />
              Budget Tier
            </label>
            <select
              id="budget"
              name="budget"
              value={formData.budget}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-zinc-800 outline-none focus:bg-zinc-900/70 focus:border-zinc-500 bg-black text-white text-xs font-mono appearance-none rounded-none"
            >
              <option>Economy (Functional & Simple)</option>
              <option>Standard (Good Quality Materials)</option>
              <option>Premium (Luxury Finishes & Amenities)</option>
              <option>Ultra-Luxury (Bespoke Tectonics)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="features"
              className="text-xs font-medium text-zinc-300 flex items-center gap-2"
            >
              <Plus className="w-3.5 h-3.5 text-zinc-400" />
              Key Spaces & Constraints
            </label>
            <textarea
              id="features"
              required
              name="features"
              value={formData.features}
              onChange={handleChange}
              rows={2}
              placeholder="e.g. Double-height living hall, passive cooling courtyard, rooftop terrace..."
              className="w-full px-3 py-2 border border-zinc-800 outline-none focus:bg-zinc-900/70 focus:border-zinc-500 bg-black text-white text-xs font-mono resize-none rounded-none"
            />
          </div>
        </section>
      </div>

      <div className="p-6 border-t border-zinc-800 bg-[#050505] space-y-2.5">
        <button
          type="submit"
          disabled={isGenerating}
          className="w-full flex items-center justify-center gap-2 bg-[#FAFAFA] text-[#050505] px-5 py-3 text-xs font-semibold tracking-wide hover:bg-[#D4A853] transition-colors disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
        >
          <Box className="w-4 h-4" />
          Build Free Open-Source Project (Blender / UE5 / Reel)
        </button>

        <button
          type="button"
          disabled={isGenerating}
          onClick={() => onGenerate(formData)}
          className="w-full flex items-center justify-center gap-2 border border-zinc-700 bg-zinc-950 text-zinc-200 px-5 py-2.5 text-xs font-medium hover:bg-zinc-900 hover:border-zinc-500 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#D4A853]" />
          {isGenerating ? 'Drafting AI Architecture & Renders...' : 'Generate with Gemini AI (Optional Key)'}
        </button>
      </div>
    </form>
  );
}
