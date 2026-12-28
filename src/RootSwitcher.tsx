import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, LayoutGrid, Sparkles } from 'lucide-react';
import ClassicApp from './v1/App';
import GlassyApp from './App';

type DashboardChoice = 'choose' | 'classic' | 'glassy';

export const RootSwitcher: React.FC = () => {
  // Intentionally NOT persisted in localStorage — asks on every fresh page load
  const [choice, setChoice] = useState<DashboardChoice>('choose');

  if (choice === 'classic') {
    return (
      <div className="v1-root min-h-screen">
        <ClassicApp />
        <button
          type="button"
          onClick={() => setChoice('choose')}
          className="fixed bottom-4 left-1/2 z-[90] inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D4D4D8] bg-white px-4 py-2 text-xs font-medium text-[#111111] shadow-lg transition-all hover:bg-[#111111] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Switch Dashboard
        </button>
      </div>
    );
  }

  if (choice === 'glassy') {
    return (
      <div>
        <GlassyApp />
        <button
          type="button"
          onClick={() => setChoice('choose')}
          className="fixed bottom-4 left-1/2 z-[90] inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/85 bg-[#FAF6F0] px-4 py-2 text-xs font-medium text-[#1C1C1A] shadow-lg transition-all hover:bg-[#222220] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Switch Dashboard
        </button>
      </div>
    );
  }

  return (
    <div
      className="glass-env-bg flex min-h-screen w-full items-center justify-center p-4 sm:p-8"
      style={{ backgroundImage: "url('/glass-bg.jpg')" }}
    >
      <div className="glass-shell w-full max-w-5xl rounded-[32px] p-6 sm:p-10 animate-fade-in">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/75 px-3.5 py-1 text-[11px] font-medium text-[#1C1C1A] shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#1E6B38]" />
            Master ContentFlow · Super Admin Preview
          </div>
          <h1 className="font-display text-[28px] font-medium tracking-[-0.025em] text-[#1C1C1A] sm:text-[38px]">
            Which dashboard would you like to open?
          </h1>
          <p className="mt-2 text-sm text-[#2E2C27]">
            Choose between the two complete 8-module Super Admin designs below. You will be asked
            again every time you open this link.
          </p>
        </div>

        {/* Two Dashboard Cards */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Card 1: Classic White + Black + Orange #F47A1F */}
          <button
            type="button"
            onClick={() => setChoice('classic')}
            className="group flex flex-col overflow-hidden rounded-[26px] border border-white/85 bg-white/90 p-5 text-left shadow-glassCard transition-all duration-200 hover:-translate-y-1 hover:shadow-softModal"
          >
            {/* Mini Visual Preview of Classic Dashboard */}
            <div className="relative h-44 w-full overflow-hidden rounded-2xl border border-[#E4E4E7] bg-[#F6F6F7] p-3">
              <div className="flex h-full gap-2.5">
                {/* Mini Left Sidebar */}
                <div className="flex w-14 shrink-0 flex-col gap-1.5 rounded-xl border border-[#E4E4E7] bg-white p-2">
                  <div className="mb-1 h-4 w-full rounded-md bg-[#111111]" />
                  <div className="h-2.5 w-full rounded bg-[#F47A1F]" />
                  <div className="h-2 w-4/5 rounded bg-zinc-200" />
                  <div className="h-2 w-3/4 rounded bg-zinc-200" />
                  <div className="h-2 w-4/5 rounded bg-zinc-200" />
                  <div className="mt-auto h-3 w-full rounded bg-zinc-100" />
                </div>
                {/* Mini Content Area */}
                <div className="flex flex-1 flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div className="h-3 w-28 rounded bg-[#111111]" />
                    <div className="h-4 w-16 rounded-full bg-[#F47A1F]" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="h-12 rounded-xl bg-[#111111] p-2">
                      <div className="h-1.5 w-8 rounded bg-white/40" />
                      <div className="mt-2 h-3 w-10 rounded bg-[#F47A1F]" />
                    </div>
                    <div className="h-12 rounded-xl border border-[#E4E4E7] bg-white p-2">
                      <div className="h-1.5 w-8 rounded bg-zinc-300" />
                      <div className="mt-2 h-3 w-10 rounded bg-[#111111]" />
                    </div>
                    <div className="h-12 rounded-xl border border-[#E4E4E7] bg-white p-2">
                      <div className="h-1.5 w-8 rounded bg-zinc-300" />
                      <div className="mt-2 h-3 w-10 rounded bg-emerald-600" />
                    </div>
                  </div>
                  <div className="flex-1 rounded-xl border border-[#E4E4E7] bg-white p-2.5 flex items-end gap-1.5">
                    {[35, 58, 44, 72, 62, 85, 76, 90].map((h, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-t bg-[#F47A1F]/80"
                        style={{ height: `${h}%` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF3E8] px-2.5 py-0.5 text-[10.5px] font-medium text-[#B8500B]">
                  <LayoutGrid className="h-3 w-3" />
                  Dashboard 1 · Classic
                </div>
                <h2 className="mt-2 font-display text-lg font-medium text-[#111111]">
                  Classic Control Plane
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#52525B]">
                  Crisp white interface with bold black sidebar, orange <span className="font-mono">#F47A1F</span> accents, Montserrat typography, and Bento KPI cards.
                </p>
              </div>
              <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#111111] text-white transition-transform group-hover:translate-x-0.5 group-hover:bg-[#F47A1F]">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </button>

          {/* Card 2: Glassy Dashboard v58 */}
          <button
            type="button"
            onClick={() => setChoice('glassy')}
            className="group flex flex-col overflow-hidden rounded-[26px] border border-white/85 bg-[#FAF6F0]/80 p-5 text-left shadow-glassCard backdrop-blur-xl transition-all duration-200 hover:-translate-y-1 hover:shadow-softModal"
          >
            {/* Mini Visual Preview of Glassy v58 Dashboard */}
            <div
              className="relative h-44 w-full overflow-hidden rounded-2xl border border-white/80 p-3"
              style={{
                background:
                  'radial-gradient(circle at 88% 12%, rgba(248,213,92,0.45), transparent 55%), linear-gradient(135deg, #d8ccba 0%, #ede6da 100%)',
              }}
            >
              <div className="flex h-full flex-col gap-2">
                {/* Mini Top Floating Pill Nav */}
                <div className="flex items-center justify-between gap-2">
                  <div className="h-4 w-12 rounded-full bg-white/75" />
                  <div className="flex items-center gap-1 rounded-full bg-white/80 p-0.5">
                    <div className="h-3 w-8 rounded-full bg-[#222220]" />
                    <div className="h-3 w-6 rounded-full bg-transparent" />
                    <div className="h-3 w-6 rounded-full bg-[#F8D55C]" />
                    <div className="h-3 w-6 rounded-full bg-transparent" />
                  </div>
                  <div className="h-4 w-4 rounded-full bg-[#222220]" />
                </div>
                {/* Mini Hero Pills */}
                <div className="grid grid-cols-4 gap-1.5">
                  <div className="h-3.5 rounded-full bg-[#222220]" />
                  <div className="h-3.5 rounded-full bg-[#F8D55C]" />
                  <div className="hatched-glass h-3.5 rounded-full" />
                  <div className="h-3.5 rounded-full border border-black/15 bg-white/70" />
                </div>
                {/* Mini Glass Bento Cards + Dark Task Drawer */}
                <div className="grid flex-1 grid-cols-4 gap-2">
                  <div className="flex items-end gap-1 rounded-xl border border-white/75 bg-white/55 p-2">
                    <div className="h-1/2 flex-1 rounded-full bg-[#222220]" />
                    <div className="h-3/4 flex-1 rounded-full bg-[#222220]" />
                    <div className="h-full flex-1 rounded-full bg-[#F8D55C]" />
                  </div>
                  <div className="flex items-center justify-center rounded-xl border border-white/75 bg-white/55 p-2">
                    <div className="h-10 w-10 rounded-full border-4 border-dashed border-[#F2C335]" />
                  </div>
                  <div className="flex items-center justify-center rounded-xl border border-white/75 bg-white/55 p-2">
                    <div className="h-9 w-9 rounded-full border-[5px] border-[#222220] border-t-[#F8D55C]" />
                  </div>
                  <div className="flex flex-col gap-1.5 rounded-xl bg-[#222220] p-2">
                    <div className="h-2 w-3/4 rounded bg-white/75" />
                    <div className="h-2 w-full rounded bg-white/25" />
                    <div className="h-2 w-4/5 rounded bg-[#F8D55C]/80" />
                    <div className="mt-auto h-2.5 w-full rounded-full bg-white/15" />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F8D55C] px-2.5 py-0.5 text-[10.5px] font-medium text-[#1C1C1A]">
                  <Sparkles className="h-3 w-3" />
                  Dashboard 2 · Glassy v58
                </div>
                <h2 className="mt-2 font-display text-lg font-medium text-[#1C1C1A]">
                  Glassy Dashboard v58
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#2E2C27]">
                  Warm sunlit frosted glassmorphism with floating top pill nav, obsidian <span className="font-mono">#222220</span> & gold <span className="font-mono">#F8D55C</span> accents.
                </p>
              </div>
              <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#222220] text-[#F8D55C] transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </button>
        </div>

        <div className="mt-6 text-center font-mono text-[11px] text-[#444038]">
          Both dashboards include all 8 Super Admin modules · Master ContentFlow v4.12.0
        </div>
      </div>
    </div>
  );
};
