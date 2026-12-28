import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Compass, Layers, LayoutGrid, Sparkles } from 'lucide-react';
import ClassicApp from './v1/App';
import GlassyApp from './App';
import BeaconApp from './v3/BeaconApp';
import PlanoraApp from './v4/PlanoraApp';

type DashboardChoice = 'choose' | 'classic' | 'glassy' | 'beacon' | 'planora';

export const RootSwitcher: React.FC = () => {
  // Intentionally NOT persisted — asks on every fresh load
  const [choice, setChoice] = useState<DashboardChoice>('choose');

  const switchBtn = (labelClass: string) => (
    <button
      type="button"
      onClick={() => {
        setChoice('choose');
        window.scrollTo({ top: 0 });
      }}
      className={`fixed bottom-4 left-1/2 z-[90] inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium shadow-lg transition-all ${labelClass}`}
    >
      <ArrowLeft className="h-3.5 w-3.5" />
      Switch Dashboard
    </button>
  );

  if (choice === 'classic') {
    return (
      <div className="v1-root min-h-screen">
        <ClassicApp />
        {switchBtn('border border-[#D4D4D8] bg-white text-[#111111] hover:bg-[#111111] hover:text-white')}
      </div>
    );
  }

  if (choice === 'glassy') {
    return (
      <div>
        <GlassyApp />
        {switchBtn('border border-white/85 bg-[#FAF6F0] text-[#1C1C1A] hover:bg-[#222220] hover:text-white')}
      </div>
    );
  }

  if (choice === 'beacon') {
    return (
      <div>
        <BeaconApp />
        {switchBtn('border border-[#E7E5DF] bg-white text-[#111110] hover:bg-[#0B875B] hover:text-white')}
      </div>
    );
  }

  if (choice === 'planora') {
    return (
      <div>
        <PlanoraApp />
        {switchBtn('border border-[#E6E6F2] bg-white text-[#141522] hover:bg-[#6B6CF6] hover:text-white')}
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#F5F5F7] px-4 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto w-full max-w-6xl animate-fade-in">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#E4E4E7] bg-white px-3.5 py-1 text-[11px] font-medium text-[#111111] shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#0B875B]" />
            Master ContentFlow · 4 Super Admin Designs
          </div>
          <h1 className="font-display text-[28px] font-semibold tracking-[-0.025em] text-[#111111] sm:text-[38px]">
            Choose a Dashboard Design
          </h1>
          <p className="mt-2 text-sm text-[#52525B]">
            All 4 dashboards include the complete 8-module Super Admin suite. You will be asked
            again every time you open this link.
          </p>
        </div>

        {/* 2x2 Selector Grid */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* 1. Classic Control Plane */}
          <button
            type="button"
            onClick={() => setChoice('classic')}
            className="group flex flex-col overflow-hidden rounded-[26px] border border-[#E4E4E7] bg-white p-5 text-left shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#F47A1F]/50 hover:shadow-xl"
          >
            <div className="relative h-40 w-full overflow-hidden rounded-2xl border border-[#E4E4E7] bg-[#F6F6F7] p-3">
              <div className="flex h-full gap-2.5">
                <div className="flex w-12 shrink-0 flex-col gap-1.5 rounded-xl border border-[#E4E4E7] bg-white p-2">
                  <div className="h-3.5 w-full rounded bg-[#111111]" />
                  <div className="h-2 w-full rounded bg-[#F47A1F]" />
                  <div className="h-2 w-4/5 rounded bg-zinc-200" />
                  <div className="h-2 w-3/4 rounded bg-zinc-200" />
                </div>
                <div className="flex flex-1 flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div className="h-2.5 w-24 rounded bg-[#111111]" />
                    <div className="h-3.5 w-14 rounded-full bg-[#F47A1F]" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="h-10 rounded-lg bg-[#111111]" />
                    <div className="h-10 rounded-lg border border-[#E4E4E7] bg-white" />
                    <div className="h-10 rounded-lg border border-[#E4E4E7] bg-white" />
                  </div>
                  <div className="flex flex-1 items-end gap-1.5 rounded-xl border border-[#E4E4E7] bg-white p-2">
                    {[35, 58, 44, 72, 62, 85, 76].map((h, i) => (
                      <div key={i} className="flex-1 rounded-t bg-[#F47A1F]/85" style={{ height: `${h}%` }} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-4 flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF3E8] px-2.5 py-0.5 text-[10.5px] font-medium text-[#B8500B]">
                  <LayoutGrid className="h-3 w-3" /> Dashboard 1 · Classic
                </div>
                <h2 className="mt-2 text-lg font-semibold text-[#111111]">Classic Control Plane</h2>
                <p className="mt-1 text-xs text-[#52525B]">
                  White, black sidebar, orange <span className="font-mono">#F47A1F</span>, Montserrat font.
                </p>
              </div>
              <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#111111] text-white transition-colors group-hover:bg-[#F47A1F]">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </button>

          {/* 2. Glassy Dashboard v58 */}
          <button
            type="button"
            onClick={() => setChoice('glassy')}
            className="group flex flex-col overflow-hidden rounded-[26px] border border-[#E4E4E7] bg-white p-5 text-left shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#D9B126] hover:shadow-xl"
          >
            <div
              className="relative h-40 w-full overflow-hidden rounded-2xl border border-white p-3"
              style={{
                background:
                  'radial-gradient(circle at 88% 12%, rgba(248,213,92,0.45), transparent 55%), linear-gradient(135deg, #d8ccba 0%, #ede6da 100%)',
              }}
            >
              <div className="flex h-full flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="h-3.5 w-10 rounded-full bg-white/80" />
                  <div className="flex items-center gap-1 rounded-full bg-white/85 p-0.5">
                    <div className="h-2.5 w-7 rounded-full bg-[#222220]" />
                    <div className="h-2.5 w-5 rounded-full bg-[#F8D55C]" />
                    <div className="h-2.5 w-5 rounded-full bg-transparent" />
                  </div>
                  <div className="h-3.5 w-3.5 rounded-full bg-[#222220]" />
                </div>
                <div className="grid flex-1 grid-cols-4 gap-2">
                  <div className="flex items-end gap-1 rounded-xl border border-white/80 bg-white/60 p-2">
                    <div className="h-1/2 flex-1 rounded-full bg-[#222220]" />
                    <div className="h-full flex-1 rounded-full bg-[#F8D55C]" />
                  </div>
                  <div className="flex items-center justify-center rounded-xl border border-white/80 bg-white/60 p-2">
                    <div className="h-9 w-9 rounded-full border-4 border-dashed border-[#F2C335]" />
                  </div>
                  <div className="flex items-center justify-center rounded-xl border border-white/80 bg-white/60 p-2">
                    <div className="h-8 w-8 rounded-full border-[4px] border-[#222220] border-t-[#F8D55C]" />
                  </div>
                  <div className="flex flex-col gap-1.5 rounded-xl bg-[#222220] p-2">
                    <div className="h-1.5 w-3/4 rounded bg-white/75" />
                    <div className="h-1.5 w-full rounded bg-white/25" />
                    <div className="mt-auto h-2 w-full rounded-full bg-[#F8D55C]" />
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-4 flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F8D55C] px-2.5 py-0.5 text-[10.5px] font-medium text-[#1C1C1A]">
                  <Sparkles className="h-3 w-3" /> Dashboard 2 · Glassy v58
                </div>
                <h2 className="mt-2 text-lg font-semibold text-[#111111]">Glassy Dashboard v58</h2>
                <p className="mt-1 text-xs text-[#52525B]">
                  Warm frosted glassmorphism, top pill nav, obsidian <span className="font-mono">#222220</span> & gold <span className="font-mono">#F8D55C</span>.
                </p>
              </div>
              <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#222220] text-[#F8D55C]">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </button>

          {/* 3. Beacon (Dashboard v65 — Non-Glassy Stone & Emerald) */}
          <button
            type="button"
            onClick={() => setChoice('beacon')}
            className="group flex flex-col overflow-hidden rounded-[26px] border border-[#E4E4E7] bg-white p-5 text-left shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#0B875B]/50 hover:shadow-xl"
          >
            <div className="relative h-40 w-full overflow-hidden rounded-2xl border border-[#E7E5DF] bg-[#F2F1ED] p-3">
              <div className="flex h-full flex-col gap-2">
                <div className="flex items-center justify-between">
                  <div className="h-4 w-16 rounded-full border border-[#E7E5DF] bg-white" />
                  <div className="h-4 w-12 rounded-full bg-[#E6F6EE]" />
                </div>
                <div className="grid flex-1 grid-cols-3 gap-2">
                  <div className="col-span-2 flex flex-col justify-between rounded-xl border border-[#E7E5DF] bg-white p-2.5">
                    <div className="h-3 w-20 rounded bg-[#111110]" />
                    <div className="grid grid-cols-3 gap-1">
                      <div className="h-4 rounded-md bg-gradient-to-br from-[#10A373] to-[#046246]" />
                      <div className="h-4 rounded-md bg-[#F3F2EE]" />
                      <div className="h-4 rounded-md bg-[#F3F2EE]" />
                    </div>
                  </div>
                  <div className="flex items-center justify-center rounded-xl bg-gradient-to-br from-[#10A373] to-[#046246]">
                    <div className="h-10 w-10 rounded-full border-2 border-white/50 bg-white/15" />
                  </div>
                </div>
                <div className="mx-auto flex items-center gap-1 rounded-full border border-[#E7E5DF] bg-white px-2 py-1 shadow-sm">
                  <div className="h-3 w-3 rounded bg-[#0B875B]" />
                  <div className="h-2.5 w-2.5 rounded bg-[#E7E5DF]" />
                  <div className="h-2.5 w-2.5 rounded bg-[#E7E5DF]" />
                  <div className="h-2.5 w-2.5 rounded bg-[#E7E5DF]" />
                </div>
              </div>
            </div>
            <div className="mt-4 flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F6EE] px-2.5 py-0.5 text-[10.5px] font-medium text-[#0B875B]">
                  <Compass className="h-3 w-3" /> Dashboard 3 · Beacon (v65)
                </div>
                <h2 className="mt-2 text-lg font-semibold text-[#111111]">Beacon Analytics Bento</h2>
                <p className="mt-1 text-xs text-[#52525B]">
                  Non-glassy warm stone <span className="font-mono">#F2F1ED</span>, pure white cards, deep emerald <span className="font-mono">#0B875B</span>, floating bottom dock & heatmap.
                </p>
              </div>
              <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0B875B] text-white">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </button>

          {/* 4. Planora (Dashboard v26 — Non-Glassy Soft Lavender & Indigo) */}
          <button
            type="button"
            onClick={() => setChoice('planora')}
            className="group flex flex-col overflow-hidden rounded-[26px] border border-[#E4E4E7] bg-white p-5 text-left shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#6B6CF6]/50 hover:shadow-xl"
          >
            <div className="relative h-40 w-full overflow-hidden rounded-2xl border border-[#E6E6F2] bg-[#F4F4FD] p-3">
              <div className="flex h-full gap-2.5">
                <div className="flex w-8 shrink-0 flex-col items-center gap-1.5 rounded-2xl bg-gradient-to-b from-[#6D6DF7] to-[#5E5FF0] py-2">
                  <div className="h-4 w-4 rounded-md bg-white" />
                  <div className="h-3 w-3 rounded bg-white/30" />
                  <div className="h-3 w-3 rounded bg-white/30" />
                  <div className="mt-auto h-3 w-3 rounded-full bg-white/40" />
                </div>
                <div className="flex flex-1 flex-col gap-2">
                  <div className="flex items-center justify-between rounded-xl border border-[#E6E6F2] bg-white px-2.5 py-1.5">
                    <div className="h-2 w-12 rounded bg-[#6B6CF6]" />
                    <div className="h-3 w-12 rounded-full bg-[#141522]" />
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    <div className="h-9 rounded-lg border border-[#E6E6F2] bg-white p-1.5">
                      <div className="h-1.5 w-full rounded bg-[#6B6CF6]" />
                    </div>
                    <div className="h-9 rounded-lg border border-[#E6E6F2] bg-white p-1.5">
                      <div className="h-1.5 w-full rounded bg-[#2AB784]" />
                    </div>
                    <div className="h-9 rounded-lg border border-[#E6E6F2] bg-white p-1.5">
                      <div className="h-1.5 w-full rounded bg-[#F2A725]" />
                    </div>
                    <div className="h-9 rounded-lg border border-[#E6E6F2] bg-white p-1.5">
                      <div className="h-1.5 w-full rounded bg-[#EC66A1]" />
                    </div>
                  </div>
                  <div className="grid flex-1 grid-cols-3 gap-2">
                    <div className="col-span-2 rounded-xl border border-[#E6E6F2] bg-white" />
                    <div className="rounded-xl bg-gradient-to-br from-[#6D6DF7] to-[#5657E8]" />
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-4 flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFEFFF] px-2.5 py-0.5 text-[10.5px] font-medium text-[#6B6CF6]">
                  <Layers className="h-3 w-3" /> Dashboard 4 · Planora (v26)
                </div>
                <h2 className="mt-2 text-lg font-semibold text-[#111111]">Planora Workspace CRM</h2>
                <p className="mt-1 text-xs text-[#52525B]">
                  Non-glassy soft lavender <span className="font-mono">#F4F4FD</span>, curved indigo rail <span className="font-mono">#6B6CF6</span>, mint/amber/rose micro-charts.
                </p>
              </div>
              <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#6B6CF6] text-white">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </button>
        </div>

        <div className="mt-6 text-center font-mono text-[11px] text-[#71717A]">
          Sourced from codexrui.com/components · Master ContentFlow v4.12.0
        </div>
      </div>
    </div>
  );
};
