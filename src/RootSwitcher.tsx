import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Sparkles, Zap } from 'lucide-react';
import GlassyApp from './App';
import AiDashboardV2 from './ai-v2/AiDashboardV2';

type DashboardChoice = 'choose' | 'glassy' | 'ai-v2';

export const RootSwitcher: React.FC = () => {
  // Intentionally NOT persisted — asks on every visit/refresh
  const [choice, setChoice] = useState<DashboardChoice>('choose');

  const switchBtn = (cls: string) => (
    <button
      type="button"
      onClick={() => {
        setChoice('choose');
        window.scrollTo({ top: 0 });
      }}
      className={`fixed bottom-4 left-1/2 z-[90] inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium shadow-lg transition-all ${cls}`}
    >
      <ArrowLeft className="h-3.5 w-3.5" />
      Switch Dashboard
    </button>
  );

  if (choice === 'glassy') {
    return (
      <div>
        <GlassyApp />
        {switchBtn('border border-white/85 bg-[#FAF6F0] text-[#1C1C1A] hover:bg-[#222220] hover:text-white')}
      </div>
    );
  }

  if (choice === 'ai-v2') {
    return (
      <div>
        <AiDashboardV2 />
        {switchBtn('border border-[#ECECEE] bg-white text-[#181818] hover:bg-[#181818] hover:text-white')}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#F5F5F7] px-4 py-10 sm:px-8">
      <div className="w-full max-w-5xl animate-fade-in">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#ECECEE] bg-white px-3.5 py-1 text-[11px] font-medium text-[#181818] shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#EA632C]" />
            Master ContentFlow · Super Admin
          </div>
          <h1 className="font-display text-[30px] font-semibold tracking-[-0.025em] text-[#181818] sm:text-[40px]">
            Choose Your Dashboard
          </h1>
          <p className="mt-2 text-sm text-[#7A7D85]">
            Select one of the two designs below to open all 8 Master ContentFlow modules. You will
            be asked again every time you open this link.
          </p>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Option 1: Glassy Dashboard v58 */}
          <button
            type="button"
            onClick={() => setChoice('glassy')}
            className="group flex flex-col overflow-hidden rounded-[26px] border border-[#ECECEE] bg-white p-5 text-left shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
          >
            <div
              className="relative h-48 w-full overflow-hidden rounded-2xl border border-white p-3.5"
              style={{
                background:
                  'radial-gradient(circle at 88% 12%, rgba(248,213,92,0.45), transparent 55%), linear-gradient(135deg, #d8ccba 0%, #ede6da 100%)',
              }}
            >
              <div className="flex h-full flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="h-4 w-12 rounded-full bg-white/80" />
                  <div className="flex items-center gap-1 rounded-full bg-white/85 p-0.5">
                    <div className="h-3 w-8 rounded-full bg-[#222220]" />
                    <div className="h-3 w-6 rounded-full bg-[#F8D55C]" />
                    <div className="h-3 w-6 rounded-full bg-transparent" />
                  </div>
                  <div className="h-4 w-4 rounded-full bg-[#222220]" />
                </div>
                <div className="grid flex-1 grid-cols-4 gap-2">
                  <div className="flex items-end gap-1 rounded-xl border border-white/80 bg-white/60 p-2">
                    <div className="h-1/2 flex-1 rounded-full bg-[#222220]" />
                    <div className="h-full flex-1 rounded-full bg-[#F8D55C]" />
                  </div>
                  <div className="flex items-center justify-center rounded-xl border border-white/80 bg-white/60 p-2">
                    <div className="h-10 w-10 rounded-full border-4 border-dashed border-[#F2C335]" />
                  </div>
                  <div className="flex items-center justify-center rounded-xl border border-white/80 bg-white/60 p-2">
                    <div className="h-9 w-9 rounded-full border-[4px] border-[#222220] border-t-[#F8D55C]" />
                  </div>
                  <div className="flex flex-col gap-1.5 rounded-xl bg-[#222220] p-2">
                    <div className="h-2 w-3/4 rounded bg-white/75" />
                    <div className="h-2 w-full rounded bg-white/25" />
                    <div className="mt-auto h-2.5 w-full rounded-full bg-[#F8D55C]" />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F8D55C] px-2.5 py-0.5 text-[10.5px] font-medium text-[#1C1C1A]">
                  <Sparkles className="h-3 w-3" /> Glassy Dashboard v58
                </div>
                <h2 className="mt-2 text-lg font-semibold text-[#181818]">Glassy Dashboard v58</h2>
                <p className="mt-1 text-xs leading-relaxed text-[#7A7D85]">
                  Warm sunlit frosted glassmorphism, floating top pill nav, obsidian{' '}
                  <span className="font-mono">#222220</span> & golden yellow{' '}
                  <span className="font-mono">#F8D55C</span>.
                </p>
              </div>
              <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#222220] text-[#F8D55C] transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </button>

          {/* Option 2: AI Dashboard v2 */}
          <button
            type="button"
            onClick={() => setChoice('ai-v2')}
            className="group flex flex-col overflow-hidden rounded-[26px] border border-[#ECECEE] bg-white p-5 text-left shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#EA632C]/50 hover:shadow-xl"
          >
            <div className="relative h-48 w-full overflow-hidden rounded-2xl border border-[#ECECEE] bg-[#F5F5F7] p-3.5">
              <div className="flex h-full flex-col gap-2">
                {/* Mini Top Pill Bar */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <span className="h-3.5 w-3.5 rounded bg-[#EA632C]" />
                    <span className="h-2.5 w-10 rounded bg-[#181818]" />
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="h-3.5 w-9 rounded-full bg-[#181818]" />
                    <span className="h-3.5 w-7 rounded-full bg-white" />
                    <span className="h-3.5 w-7 rounded-full bg-white" />
                  </div>
                  <span className="h-4 w-4 rounded-full bg-[#181818]" />
                </div>
                {/* Mini Bento */}
                <div className="grid flex-1 grid-cols-2 gap-2">
                  <div className="flex flex-col gap-2">
                    <div className="flex-1 rounded-xl border border-[#ECECEE] bg-white p-2">
                      <div className="h-3 w-12 rounded bg-[#181818]" />
                      <div className="mt-2 h-2 w-16 rounded-full bg-[#EA632C]" />
                    </div>
                    <div className="flex h-12 items-end gap-1 rounded-xl border border-[#ECECEE] bg-white p-2">
                      {[30, 55, 42, 88, 60, 72].map((h, i) => (
                        <div
                          key={i}
                          className="flex-1 rounded-t-[2px]"
                          style={{
                            height: `${h}%`,
                            backgroundColor: i === 3 ? '#EA632C' : '#E4E4E7',
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <div
                      className="flex-1 rounded-xl p-2"
                      style={{ background: 'linear-gradient(180deg, #F27441 0%, #DF4F1E 100%)' }}
                    >
                      <div className="h-2 w-10 rounded bg-white/80" />
                    </div>
                    <div className="flex h-14 flex-col justify-between rounded-xl bg-[#181818] p-2">
                      <div className="h-1.5 w-14 rounded bg-white/75" />
                      <div className="h-1.5 w-full rounded-full bg-[#EA632C]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF1EB] px-2.5 py-0.5 text-[10.5px] font-medium text-[#EA632C]">
                  <Zap className="h-3 w-3" /> AI Dashboard v2
                </div>
                <h2 className="mt-2 text-lg font-semibold text-[#181818]">AI Dashboard v2</h2>
                <p className="mt-1 text-xs leading-relaxed text-[#7A7D85]">
                  Full-width clean white bento, burnt-orange gradient card{' '}
                  <span className="font-mono">#EA632C</span>, dark charcoal goals card & 52-week
                  heatmap.
                </p>
              </div>
              <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EA632C] text-white transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </button>
        </div>

        <div className="mt-7 text-center font-mono text-[11px] text-[#7A7D85]">
          Master ContentFlow v4.12.0 · Full 8-module Super Admin Control Plane
        </div>
      </div>
    </div>
  );
};
