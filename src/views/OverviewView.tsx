import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  Database,
  GitBranch,
  Globe,
  MoreVertical,
  Pause,
  Play,
  Plus,
  Server,
  ShieldCheck,
  Trophy,
  Zap,
} from 'lucide-react';
import type {
  ApiErrorLog,
  AuditLog,
  MigrationRecord,
  NavSection,
  Website,
} from '../types';
import { MASTER_VERSION } from '../data/mockData';

interface OverviewViewProps {
  websites: Website[];
  migrations: MigrationRecord[];
  apiErrors: ApiErrorLog[];
  auditLogs: AuditLog[];
  onNavigate: (section: NavSection) => void;
  onOpenAddSite: () => void;
  onSelectSite: (site: Website) => void;
}

interface AdminTask {
  id: string;
  title: string;
  meta: string;
  done: boolean;
  highlight?: boolean;
  target: NavSection;
}

const REGION_CAPSULES = [
  { label: 'US-E', pct: 78, highlight: false },
  { label: 'EU-C', pct: 64, highlight: false },
  { label: 'AP-S', pct: 48, highlight: false },
  { label: 'ME-C', pct: 36, highlight: false },
  { label: 'CDN', pct: 84, highlight: false },
  { label: 'Live', pct: 96, highlight: true },
];

const VELOCITY_DAYS = [
  { day: 'T', pct: 52, active: false },
  { day: 'W', pct: 68, active: false },
  { day: 'T', pct: 44, active: false },
  { day: 'F', pct: 78, active: false },
  { day: 'S', pct: 94, active: true },
  { day: 'S', pct: 38, active: false },
  { day: 'M', pct: 62, active: false },
];

const STACK_DATA_MONTH = [
  { label: 'Jul', synced: 38, pending: 10 },
  { label: 'Aug', synced: 42, pending: 8 },
  { label: 'Sep', synced: 44, pending: 11 },
  { label: 'Oct', synced: 46, pending: 9 },
  { label: 'Nov', synced: 47, pending: 12 },
  { label: 'Dec', synced: 48, pending: 14 },
];

const STACK_DATA_QUARTER = [
  { label: 'Q1', synced: 124, pending: 28 },
  { label: 'Q2', synced: 138, pending: 31 },
  { label: 'Q3', synced: 149, pending: 24 },
  { label: 'Q4', synced: 162, pending: 36 },
  { label: 'Q1*', synced: 174, pending: 29 },
  { label: 'Q2*', synced: 186, pending: 32 },
];

const STACK_DATA_YEAR = [
  { label: '2022', synced: 240, pending: 45 },
  { label: '2023', synced: 310, pending: 52 },
  { label: '2024', synced: 390, pending: 48 },
  { label: '2025', synced: 460, pending: 61 },
  { label: '2026', synced: 528, pending: 55 },
  { label: '2027*', synced: 590, pending: 64 },
];

const CALENDAR_DAYS = [
  { day: 'Mon', num: '28', active: true },
  { day: 'Tue', num: '29', active: false },
  { day: 'Wed', num: '30', active: false },
  { day: 'Thu', num: '31', active: false },
  { day: 'Fri', num: '1', active: false },
  { day: 'Sat', num: '2', active: false },
];

const INITIAL_TASKS: AdminTask[] = [
  {
    id: 't1',
    title: 'Retry Civic Pulse migration',
    meta: 'Lock timeout · site-11 · High',
    done: false,
    highlight: true,
    target: 'migrations',
  },
  {
    id: 't2',
    title: 'Review Orbit Gaming DB pool',
    meta: '94% utilized · 188/200 conns',
    done: false,
    target: 'databases',
  },
  {
    id: 't3',
    title: 'Verify DNS on oldharbor-archive',
    meta: 'Pending CNAME · eu-central-1',
    done: false,
    target: 'websites',
  },
  {
    id: 't4',
    title: 'Enable MFA on Auditor account',
    meta: 'Zainab Tariq · Security policy',
    done: true,
    target: 'security',
  },
  {
    id: 't5',
    title: 'Approve v4.12.0 global rollout',
    meta: '46 websites synced · Complete',
    done: true,
    target: 'versions',
  },
];

export const OverviewView: React.FC<OverviewViewProps> = ({
  websites,
  migrations,
  apiErrors,
  onNavigate,
  onOpenAddSite,
  onSelectSite,
}) => {
  const [period, setPeriod] = useState<'Month' | 'Quarter' | 'Year'>('Quarter');
  const [tasks, setTasks] = useState<AdminTask[]>(INITIAL_TASKS);
  const [openAccordion, setOpenAccordion] = useState<string>('attention');
  const [syncRunning, setSyncRunning] = useState(true);

  const stats = useMemo(() => {
    const total = websites.length;
    const active = websites.filter((w) => w.status === 'active').length;
    const inactive = total - active;
    const dbHealthy = websites.filter((w) => w.dbHealth === 'healthy').length;
    const onMaster = websites.filter((w) => w.version === MASTER_VERSION).length;
    const pgCount = websites.filter((w) => w.dbEngine === 'PostgreSQL 16').length;
    const mysqlCount = total - pgCount;
    const totalStorageGb = Math.round(websites.reduce((s, w) => s + w.dbStorageGb, 0));
    const avgLatency = Math.round(
      websites.filter((w) => w.status === 'active').reduce((s, w) => s + w.latencyMs, 0) /
        Math.max(1, active)
    );
    return { total, active, inactive, dbHealthy, onMaster, pgCount, mysqlCount, totalStorageGb, avgLatency };
  }, [websites]);

  const latestMigration = migrations[0];
  const migCompleted = latestMigration?.results.filter((r) => r.status === 'completed').length || 0;
  const migTotal = latestMigration?.results.length || stats.total;
  const migFailed = migTotal - migCompleted;

  const activePct = Math.round((stats.active / Math.max(1, stats.total)) * 100);
  const syncPct = Math.round((stats.onMaster / Math.max(1, stats.total)) * 100);
  const dbPct = Math.round((stats.dbHealthy / Math.max(1, stats.total)) * 100);
  const migPct = Math.round((migCompleted / Math.max(1, migTotal)) * 100);
  const readiness = Math.round((activePct + syncPct + dbPct + migPct) / 4);

  const doneTasks = tasks.filter((t) => t.done).length;
  const attentionSites = useMemo(
    () =>
      websites
        .filter((w) => w.dbHealth !== 'healthy' || w.version !== MASTER_VERSION || w.status === 'inactive')
        .slice(0, 3),
    [websites]
  );

  const stackData =
    period === 'Month' ? STACK_DATA_MONTH : period === 'Quarter' ? STACK_DATA_QUARTER : STACK_DATA_YEAR;

  const engineAttribution = useMemo(() => {
    const counts = {
      'us-east-1': websites.filter((w) => w.region === 'us-east-1').length,
      'eu-central-1': websites.filter((w) => w.region === 'eu-central-1').length,
      'ap-south-1': websites.filter((w) => w.region === 'ap-south-1').length,
      'me-central-1': websites.filter((w) => w.region === 'me-central-1').length,
    };
    const denom = Math.max(1, websites.length);
    return [
      { name: 'us-east-1', value: counts['us-east-1'], display: `${counts['us-east-1']} sites`, color: '#2B2B28', pct: Math.round((counts['us-east-1'] / denom) * 100) },
      { name: 'eu-central-1', value: counts['eu-central-1'], display: `${counts['eu-central-1']} sites`, color: '#F8D55C', pct: Math.round((counts['eu-central-1'] / denom) * 100) },
      { name: 'ap-south-1', value: counts['ap-south-1'], display: `${counts['ap-south-1']} sites`, color: '#9C968B', pct: Math.round((counts['ap-south-1'] / denom) * 100) },
      { name: 'me-central-1', value: counts['me-central-1'], display: `${counts['me-central-1']} sites`, color: '#E9E5DE', pct: Math.round((counts['me-central-1'] / denom) * 100) },
    ];
  }, [websites]);

  const toggleTask = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  // Radial tick ring math for Live Sync Monitor
  const totalTicks = 28;
  const filledTicks = Math.round((stats.onMaster / Math.max(1, stats.total)) * totalTicks);

  return (
    <div className="space-y-4 animate-fade-in">
      {/* HERO GREETING ROW */}
      <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-[30px] font-normal leading-tight tracking-[-0.03em] text-[#1C1C1A] sm:text-[36px]">
            Welcome in, ContentFlow
          </h1>
          <p className="mt-1 text-[13.5px] font-medium text-[#2E2C27]">
            Super Admin Control Plane · Master {MASTER_VERSION} · {stats.total} isolated websites
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddSite}
          className="inline-flex h-11 shrink-0 items-center gap-2.5 self-start rounded-full bg-[#222220] pl-1.5 pr-5 text-[13px] font-medium text-white shadow-darkPanel transition-transform hover:scale-[1.02] sm:self-auto"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F8D55C] text-[#1C1C1A]">
            <Plus className="h-4 w-4" strokeWidth={2.2} />
          </span>
          Add Website
        </button>
      </div>

      {/* HERO PROGRESS STRIP (Left: 4 horizontal pill meters | Right: 3 inline counters) */}
      <div className="flex flex-col gap-5 py-2 xl:flex-row xl:items-end xl:justify-between">
        <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4 xl:max-w-[660px]">
          <div>
            <div className="mb-1.5 text-[12px] font-medium text-[#2E2C27]">Active Sites</div>
            <div className="flex h-9 items-center rounded-full bg-[#222220] px-3.5 text-[12px] font-medium text-white font-tabular">
              {activePct}%
            </div>
          </div>
          <div>
            <div className="mb-1.5 text-[12px] font-medium text-[#2E2C27]">Master Synced</div>
            <div className="flex h-9 items-center rounded-full bg-[#F8D55C] px-3.5 text-[12px] font-medium text-[#1C1C1A] font-tabular">
              {syncPct}%
            </div>
          </div>
          <div>
            <div className="mb-1.5 text-[12px] font-medium text-[#2E2C27]">Healthy DBs</div>
            <div className="hatched-glass flex h-9 items-center rounded-full px-2">
              <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11.5px] font-medium text-[#1C1C1A] font-tabular shadow-sm">
                {dbPct}%
              </span>
            </div>
          </div>
          <div>
            <div className="mb-1.5 text-[12px] font-medium text-[#2E2C27]">Migrations</div>
            <div className="flex h-9 items-center rounded-full border border-black/15 bg-white/80 px-3.5 text-[12px] font-medium text-[#1C1C1A] font-tabular shadow-sm">
              {migPct}%
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-6 sm:flex-nowrap sm:gap-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white bg-white/85 text-[#1C1C1A] shadow-sm">
              <Globe className="h-[18px] w-[18px]" strokeWidth={1.7} />
            </span>
            <div>
              <div className="font-display font-tabular text-[32px] font-normal leading-none tracking-[-0.03em] text-[#1C1C1A]">
                {stats.total}
              </div>
              <div className="mt-1 whitespace-nowrap text-[11.5px] font-medium text-[#2E2C27]">
                Total Websites
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F8D55C] text-[#1C1C1A] shadow-sm">
              <Trophy className="h-[18px] w-[18px]" strokeWidth={1.7} />
            </span>
            <div>
              <div className="font-display font-tabular text-[32px] font-normal leading-none tracking-[-0.03em] text-[#1C1C1A]">
                {stats.active}
              </div>
              <div className="mt-1 whitespace-nowrap text-[11.5px] font-medium text-[#2E2C27]">
                Active · {stats.inactive} off
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white bg-white/85 text-[#1C1C1A] shadow-sm">
              <Zap className="h-[18px] w-[18px]" strokeWidth={1.7} />
            </span>
            <div>
              <div className="font-display font-tabular text-[32px] font-normal leading-none tracking-[-0.03em] text-[#1C1C1A]">
                {stats.avgLatency}ms
              </div>
              <div className="mt-1 whitespace-nowrap text-[11.5px] font-medium text-[#2E2C27]">
                Avg Latency
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN BENTO GRID — 4 Columns on Desktop */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-12">
        {/* LEFT 3 COLS (9/12) containing Row 1 (3 cards) + Row 2 (Accordion + Calendar) */}
        <div className="space-y-3.5 xl:col-span-9">
          {/* ROW 1 */}
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
            {/* Card 1: PLATFORM REGIONS (Pipeline Stages equivalent) */}
            <div className="glass-card-warm flex flex-col justify-between rounded-[24px] p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#3B3832]">
                    Platform Fleet
                  </div>
                  <div className="mt-1.5 font-display font-tabular text-[28px] font-normal leading-none tracking-[-0.025em] text-[#1C1C1A]">
                    2.58M
                  </div>
                </div>
                <span className="rounded-full bg-[#B8DFC0]/80 px-2.5 py-0.5 text-[11px] font-medium text-[#1E6B38]">
                  ↑ 49.6%
                </span>
              </div>

              {/* Pill Capsule Bar Chart */}
              <div className="my-5 grid grid-cols-6 gap-2">
                {REGION_CAPSULES.map((bar) => (
                  <div key={bar.label} className="flex flex-col items-center gap-2">
                    <div className="relative flex h-[112px] w-full max-w-[30px] items-end overflow-hidden rounded-full bg-black/[0.06] p-0.5">
                      <div
                        className={`w-full rounded-full transition-all duration-500 ${
                          bar.highlight
                            ? 'bg-gradient-to-b from-[#FFE57F] to-[#F2C335] shadow-[0_4px_14px_rgba(248,213,92,0.55)]'
                            : 'bg-gradient-to-b from-[#3A3A36] to-[#1F1F1D]'
                        }`}
                        style={{ height: `${bar.pct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-medium text-[#35322D]">{bar.label}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-black/[0.10] pt-3">
                <div className="leading-tight">
                  <div className="text-[11.5px] font-medium text-[#1C1C1A]">Healthy · 30 days</div>
                  <div className="text-[10.5px] text-[#3A3730]">{stats.dbHealthy} isolated DBs</div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('databases')}
                  className="rounded-full bg-[#222220] px-3 py-1 font-mono text-[11px] font-medium text-[#F8D55C] transition-transform hover:scale-[1.03]"
                >
                  {stats.totalStorageGb.toLocaleString()} GB
                </button>
              </div>
            </div>

            {/* Card 2: Deploy Velocity */}
            <div className="glass-card flex flex-col justify-between rounded-[24px] p-5">
              <div className="flex items-start justify-between">
                <h2 className="text-[16px] font-medium text-[#1C1C1A]">Deploy Velocity</h2>
                <button
                  type="button"
                  aria-label="Open Code & Versions"
                  onClick={() => onNavigate('versions')}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-[#1C1C1A] transition-colors hover:bg-[#222220] hover:text-white"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3">
                <div className="font-display font-tabular text-[30px] font-normal leading-none tracking-[-0.025em] text-[#1C1C1A]">
                  {stats.onMaster}/{stats.total}
                </div>
                <p className="mt-1.5 text-[11.5px] text-[#3A3730]">
                  Sites synced on {MASTER_VERSION} · last 7 days
                </p>
              </div>

              <div className="mt-5 grid grid-cols-7 gap-2 items-end">
                {VELOCITY_DAYS.map((d, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-2">
                    <div className="flex h-[96px] w-full items-end justify-center">
                      <div
                        className={`w-3.5 rounded-full transition-all duration-500 ${
                          d.active ? 'bg-[#F8D55C]' : idx % 2 === 0 ? 'bg-[#222220]' : 'bg-[#8F897F]/55'
                        }`}
                        style={{ height: `${d.pct}%` }}
                      />
                    </div>
                    <span className="h-1.5 w-1.5 rounded-full bg-black/20" />
                    <span className="text-[10.5px] font-medium text-[#35322D]">{d.day}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Card 3: Live Sync Monitor (Radial segmented tick ring) */}
            <div className="glass-card-warm flex flex-col justify-between rounded-[24px] p-5">
              <div className="flex items-start justify-between">
                <h2 className="text-[16px] font-medium text-[#1C1C1A]">Sync Monitor</h2>
                <button
                  type="button"
                  aria-label="Open Monitoring & Logs"
                  onClick={() => onNavigate('monitoring')}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-[#1C1C1A] transition-colors hover:bg-[#222220] hover:text-white"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>

              <div className="relative mx-auto my-2 flex h-[168px] w-[168px] items-center justify-center">
                <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
                  {Array.from({ length: totalTicks }).map((_, i) => {
                    const angle = (i / totalTicks) * 360;
                    const rad = (angle * Math.PI) / 180;
                    const r1 = 68;
                    const r2 = 80;
                    const x1 = 90 + r1 * Math.cos(rad);
                    const y1 = 90 + r1 * Math.sin(rad);
                    const x2 = 90 + r2 * Math.cos(rad);
                    const y2 = 90 + r2 * Math.sin(rad);
                    const filled = i < filledTicks;
                    return (
                      <line
                        key={i}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={filled ? '#F2C335' : 'rgba(28,28,26,0.14)'}
                        strokeWidth={filled ? 4.5 : 3}
                        strokeLinecap="round"
                      />
                    );
                  })}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-display font-tabular text-[30px] font-normal leading-none text-[#1C1C1A]">
                    {stats.onMaster}/{stats.total}
                  </span>
                  <span className="mt-1 text-[10.5px] text-[#35322D]">
                    {syncRunning ? 'Live · 99.98% up' : 'Paused'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={syncRunning ? 'Pause monitor' : 'Resume monitor'}
                    onClick={() => setSyncRunning((s) => !s)}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[#1C1C1A] shadow-sm transition-colors hover:bg-[#222220] hover:text-white"
                  >
                    {syncRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
                  </button>
                  <button
                    type="button"
                    aria-label="Inspect migrations"
                    onClick={() => onNavigate('migrations')}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[#1C1C1A] shadow-sm transition-colors hover:bg-[#222220] hover:text-white"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('monitoring')}
                  className="rounded-full border border-black/10 bg-white/85 px-3 py-1 font-mono text-[11px] font-medium text-[#1C1C1A] shadow-sm transition-colors hover:bg-[#222220] hover:text-white"
                >
                  {apiErrors.length} err groups
                </button>
              </div>
            </div>
          </div>

          {/* ROW 2: Accordion Stack + Weekly Calendar Strip */}
          <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
            {/* Accordion Stack (4/12) */}
            <div className="glass-card rounded-[24px] p-4 lg:col-span-4">
              {[
                {
                  id: 'top',
                  title: 'Top Websites',
                  content: websites.slice(0, 2).map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onSelectSite(s)}
                      className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-black/[0.04]"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#222220] text-[#F8D55C]">
                        <Globe className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[12.5px] font-medium text-[#1C1C1A]">{s.name}</div>
                        <div className="truncate text-[10.5px] text-[#3A3730]">{s.plan} · {s.uptime}%</div>
                      </div>
                      <MoreVertical className="h-3.5 w-3.5 text-[#3A3730]" />
                    </button>
                  )),
                },
                {
                  id: 'attention',
                  title: 'Sites Requiring Attention',
                  dot: true,
                  content: attentionSites.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onSelectSite(s)}
                      className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-black/[0.04]"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#222220] text-[#F8D55C]">
                        <Database className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[12.5px] font-medium text-[#1C1C1A]">{s.name}</div>
                        <div className="truncate text-[10.5px] text-[#3A3730]">
                          {s.status === 'inactive' ? 'Inactive' : s.dbHealth} · {s.version}
                        </div>
                      </div>
                      <MoreVertical className="h-3.5 w-3.5 text-[#3A3730]" />
                    </button>
                  )),
                },
                {
                  id: 'backups',
                  title: 'Automated Backups',
                  content: (
                    <button
                      type="button"
                      onClick={() => onNavigate('databases')}
                      className="w-full rounded-xl bg-white/75 px-3 py-2 text-left text-[11.5px] text-[#2B2925] hover:bg-white/70"
                    >
                      Daily snapshots scheduled at 02:00 UTC · AES-256 encrypted
                    </button>
                  ),
                },
                {
                  id: 'security',
                  title: 'Security Guardrails',
                  content: (
                    <button
                      type="button"
                      onClick={() => onNavigate('security')}
                      className="w-full rounded-xl bg-white/75 px-3 py-2 text-left text-[11.5px] text-[#2B2925] hover:bg-white/70"
                    >
                      Brute-force protection active · RBAC & audit logging enabled
                    </button>
                  ),
                },
              ].map((item, idx) => {
                const isOpen = openAccordion === item.id;
                return (
                  <div key={item.id} className={idx > 0 ? 'border-t border-black/[0.12]' : ''}>
                    <button
                      type="button"
                      onClick={() => setOpenAccordion(isOpen ? '' : item.id)}
                      className="flex w-full items-center justify-between py-2.5 px-1 text-left text-[13px] font-medium text-[#1C1C1A]"
                    >
                      <span className="flex items-center gap-2">
                        {item.title}
                        {item.dot && <span className="h-1.5 w-1.5 rounded-full bg-[#F8D55C]" />}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 text-[#3A3730] transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && <div className="space-y-1 pb-2">{item.content}</div>}
                  </div>
                );
              })}
            </div>

            {/* Weekly Release Calendar Strip (8/12) */}
            <div className="glass-card rounded-[24px] p-5 lg:col-span-8">
              <div className="mb-4 flex items-center justify-between gap-2">
                <span className="rounded-full bg-white/80 px-3.5 py-1 text-[11.5px] font-medium text-[#1C1C1A]">
                  Last week
                </span>
                <span className="font-display text-[15px] font-medium text-[#1C1C1A]">
                  December 2026
                </span>
                <span className="rounded-full bg-white/80 px-3.5 py-1 text-[11.5px] font-medium text-[#1C1C1A]">
                  Next week
                </span>
              </div>

              <div className="grid grid-cols-6 gap-2 border-b border-black/[0.12] pb-2.5 text-center">
                {CALENDAR_DAYS.map((d) => (
                  <div key={d.day} className="flex flex-col items-center gap-1">
                    <span className="text-[10.5px] font-medium text-[#3A3730]">{d.day}</span>
                    <span
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-[12px] font-medium ${
                        d.active ? 'bg-[#F8D55C] text-[#1C1C1A]' : 'text-[#1C1C1A]'
                      }`}
                    >
                      {d.num}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="w-16 shrink-0 font-mono text-[10.5px] text-[#3A3730]">10:00 am</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('versions')}
                    className="flex flex-1 min-w-[220px] items-center justify-between gap-3 rounded-full bg-[#222220] px-4 py-2.5 text-left text-white shadow-darkPanel transition-transform hover:scale-[1.01]"
                  >
                    <div>
                      <div className="text-[12.5px] font-medium">Release · {MASTER_VERSION} Global Rollout</div>
                      <div className="text-[10.5px] text-white/60">Zero-downtime blue/green · 46 synced</div>
                    </div>
                    <div className="flex -space-x-1.5">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-[9px] font-medium text-white ring-2 ring-[#222220]">
                        HR
                      </span>
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F8D55C] text-[9px] font-medium text-[#1C1C1A] ring-2 ring-[#222220]">
                        AM
                      </span>
                    </div>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="w-16 shrink-0 font-mono text-[10.5px] text-[#3A3730]">02:00 pm</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('databases')}
                    className="flex flex-1 min-w-[220px] items-center justify-between gap-3 rounded-full border border-white/85 bg-white/82 px-4 py-2.5 text-left text-[#1C1C1A] shadow-sm transition-colors hover:bg-white sm:ml-14"
                  >
                    <div>
                      <div className="text-[12.5px] font-medium">Backup Window · All Regions</div>
                      <div className="text-[10.5px] text-[#3A3730]">Automated S3 snapshots · {stats.total} DBs</div>
                    </div>
                    <div className="flex -space-x-1.5">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F8D55C] text-[9px] font-medium text-[#1C1C1A] ring-2 ring-white">
                        DB
                      </span>
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#222220] text-[9px] font-medium text-white ring-2 ring-white">
                        PG
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COL (3/12): Fleet Health + Overlapping Opaque Dark Task Drawer */}
        <div className="glass-card flex flex-col justify-between overflow-hidden rounded-[24px] p-4 xl:col-span-3">
          <div>
            <div className="flex items-center justify-between px-1">
              <span className="text-[15px] font-medium text-[#1C1C1A]">Fleet Health</span>
              <span className="font-display font-tabular text-[26px] font-normal text-[#1C1C1A]">
                {readiness}%
              </span>
            </div>

            {/* 3 proportional segmented pills */}
            <div className="mt-3 grid grid-cols-3 gap-1.5 px-1">
              <div>
                <div className="mb-1 text-[10px] font-medium text-[#35322D]">Healthy</div>
                <div className="h-6 rounded-full bg-[#F8D55C] flex items-center justify-center text-[10px] font-medium text-[#1C1C1A]">
                  {dbPct}%
                </div>
              </div>
              <div>
                <div className="mb-1 text-[10px] font-medium text-[#35322D]">Synced</div>
                <div className="h-6 rounded-full bg-[#222220] flex items-center justify-center text-[10px] font-medium text-white">
                  {syncPct}%
                </div>
              </div>
              <div>
                <div className="mb-1 text-[10px] font-medium text-[#35322D]">Retry</div>
                <div className="hatched-glass h-6 rounded-full flex items-center justify-center text-[10px] font-medium text-[#1C1C1A]">
                  {migFailed}
                </div>
              </div>
            </div>
          </div>

          {/* Overlapping Dark Charcoal Task Drawer */}
          <div className="glass-dark-card mt-5 flex flex-1 flex-col justify-between rounded-[22px] p-4 text-white">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-[14px] font-medium text-[#F8F7F4]">Admin Action Queue</h3>
                <span className="font-mono text-[12px] font-medium text-[#F8D55C]">
                  {doneTasks}/{tasks.length}
                </span>
              </div>

              <div className="space-y-2">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className={`flex items-center gap-2.5 rounded-2xl px-2.5 py-2 transition-colors ${
                      task.highlight && !task.done ? 'bg-white/[0.08]' : 'hover:bg-white/[0.05]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onNavigate(task.target)}
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                        task.highlight && !task.done
                          ? 'bg-[#F8D55C]/20 text-[#F8D55C]'
                          : 'bg-white/10 text-white/75'
                      }`}
                    >
                      {task.target === 'migrations' ? (
                        <Activity className="h-3.5 w-3.5" />
                      ) : task.target === 'security' ? (
                        <ShieldCheck className="h-3.5 w-3.5" />
                      ) : task.target === 'versions' ? (
                        <GitBranch className="h-3.5 w-3.5" />
                      ) : (
                        <Server className="h-3.5 w-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onNavigate(task.target)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div
                        className={`truncate text-[12px] font-medium ${
                          task.done ? 'text-white/45 line-through' : 'text-[#F8F7F4]'
                        }`}
                      >
                        {task.title}
                      </div>
                      <div className="truncate text-[10px] text-white/50">{task.meta}</div>
                    </button>

                    <button
                      type="button"
                      aria-label={`Mark ${task.title} complete`}
                      onClick={() => toggleTask(task.id)}
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        task.done
                          ? 'border-[#F8D55C] bg-[#F8D55C] text-[#1C1C1A]'
                          : 'border-white/25 hover:border-[#F8D55C]'
                      }`}
                    >
                      {task.done && <Check className="h-3 w-3" strokeWidth={2.5} />}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('migrations')}
              className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-full bg-white/[0.08] py-2 text-[11.5px] font-medium text-white/90 transition-colors hover:bg-[#F8D55C] hover:text-[#1C1C1A]"
            >
              <Plus className="h-3.5 w-3.5" />
              Open Migration Runner
            </button>
          </div>
        </div>
      </div>

      {/* BOTTOM FULL-WIDTH SECTION: PLATFORM INTELLIGENCE */}
      <div className="pt-2">
        <div className="mb-3.5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-[10.5px] font-medium uppercase tracking-[0.08em] text-[#3A3730]">
              Platform Intelligence
            </div>
            <h2 className="mt-0.5 font-display text-[22px] font-medium tracking-[-0.02em] text-[#1C1C1A]">
              System Performance Overview
            </h2>
          </div>

          <div className="glass-pill inline-flex items-center gap-1 self-start rounded-full p-1 sm:self-auto">
            {(['Month', 'Quarter', 'Year'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`rounded-full px-4 py-1.5 text-[12px] font-medium transition-colors ${
                  period === p ? 'bg-[#222220] text-white' : 'text-[#35322D] hover:text-[#1C1C1A]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-12">
          {/* 2x2 KPI Sub-grid (4/12) */}
          <div className="grid grid-cols-2 gap-3.5 xl:col-span-4">
            {/* Active Dark KPI Card */}
            <div className="glass-dark-card flex flex-col justify-between rounded-[20px] p-4 text-white">
              <div className="flex items-start justify-between">
                <span className="text-[12px] text-white/70">Total Requests</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F8D55C] text-[#1C1C1A]">
                  <Activity className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-4">
                <div className="font-display font-tabular text-[26px] font-normal leading-none">
                  2.58M
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#F8D55C]/20 px-2 py-0.5 text-[10.5px] font-medium text-[#F8D55C]">
                    ↑ 30.7%
                  </span>
                  <span className="text-[10px] text-white/50">Last 90 days</span>
                </div>
              </div>
            </div>

            <div className="glass-card flex flex-col justify-between rounded-[20px] p-4">
              <div className="flex items-start justify-between">
                <span className="text-[12px] text-[#35322D]">Healthy DBs</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/65 text-[#1C1C1A]">
                  <Database className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-4">
                <div className="font-display font-tabular text-[26px] font-normal leading-none text-[#1C1C1A]">
                  {stats.dbHealthy}/{stats.total}
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#B8DFC0]/80 px-2 py-0.5 text-[10.5px] font-medium text-[#1E6B38]">
                    ↑ 5.1%
                  </span>
                  <span className="text-[10px] text-[#3A3730]">Last 90 days</span>
                </div>
              </div>
            </div>

            <div className="glass-card flex flex-col justify-between rounded-[20px] p-4">
              <div className="flex items-start justify-between">
                <span className="text-[12px] text-[#35322D]">Uptime SLA</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/65 text-[#1C1C1A]">
                  <ShieldCheck className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-4">
                <div className="font-display font-tabular text-[26px] font-normal leading-none text-[#1C1C1A]">
                  99.98%
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#B8DFC0]/80 px-2 py-0.5 text-[10.5px] font-medium text-[#1E6B38]">
                    ↑ 0.4%
                  </span>
                  <span className="text-[10px] text-[#3A3730]">Last 90 days</span>
                </div>
              </div>
            </div>

            <div className="glass-card flex flex-col justify-between rounded-[20px] p-4">
              <div className="flex items-start justify-between">
                <span className="text-[12px] text-[#35322D]">Storage Used</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/65 text-[#1C1C1A]">
                  <Server className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-4">
                <div className="font-display font-tabular text-[26px] font-normal leading-none text-[#1C1C1A]">
                  {stats.totalStorageGb.toLocaleString()}
                  <span className="ml-1 text-xs text-[#3A3730]">GB</span>
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#B8DFC0]/80 px-2 py-0.5 text-[10.5px] font-medium text-[#1E6B38]">
                    ↑ 12.6%
                  </span>
                  <span className="text-[10px] text-[#3A3730]">Isolated pools</span>
                </div>
              </div>
            </div>
          </div>

          {/* Stacked Rounded-Gap Bar Chart (4.5/12 => col-span-5) */}
          <div className="glass-card-warm flex flex-col justify-between rounded-[24px] p-5 xl:col-span-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-[16px] font-medium text-[#1C1C1A]">Deployments & Migrations</h3>
                <div className="mt-1.5 flex items-center gap-2.5">
                  <span className="font-display font-tabular text-[26px] font-normal leading-none text-[#1C1C1A]">
                    {stats.onMaster * 54}
                  </span>
                  <span className="rounded-full bg-[#B8DFC0]/80 px-2 py-0.5 text-[10.5px] font-medium text-[#1E6B38]">
                    ↑ 71.4%
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-[10.5px] font-medium text-[#1C1C1A]">
                  <span className="h-2 w-2 rounded-full bg-[#222220]" /> Synced
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-[10.5px] font-medium text-[#1C1C1A]">
                  <span className="h-2 w-2 rounded-full bg-[#F8D55C]" /> Queued
                </span>
              </div>
            </div>

            <div className="mt-4 h-[190px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stackData} barSize={24} margin={{ top: 6, right: 4, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(28,28,26,0.08)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    stroke="#6E6960"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis stroke="#6E6960" fontSize={10.5} tickLine={false} axisLine={false} />
                  <Tooltip
                    cursor={{ fill: 'rgba(34,34,32,0.04)' }}
                    contentStyle={{
                      backgroundColor: 'rgba(255,252,247,0.95)',
                      borderColor: 'rgba(34,34,32,0.12)',
                      borderRadius: '14px',
                      fontSize: '11.5px',
                    }}
                  />
                  <Bar
                    dataKey="synced"
                    stackId="a"
                    fill="#222220"
                    radius={[8, 8, 8, 8]}
                    isAnimationActive={false}
                  />
                  <Bar
                    dataKey="pending"
                    stackId="a"
                    fill="#F8D55C"
                    radius={[8, 8, 8, 8]}
                    stroke="#F4EFE5"
                    strokeWidth={3}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Donut Attribution Chart (3/12) */}
          <div className="glass-card-warm flex flex-col justify-between rounded-[24px] p-5 xl:col-span-3">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-[16px] font-medium text-[#1C1C1A]">Infra Split</h3>
                <p className="text-[11px] text-[#3A3730]">Databases & edge</p>
              </div>
              <span className="rounded-full bg-[#F8D55C] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#1C1C1A]">
                {stats.total} DBs
              </span>
            </div>

            <div className="my-2 flex flex-col items-center gap-3">
              <div className="relative h-[108px] w-[108px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={engineAttribution}
                      dataKey="value"
                      cx="50%"
                      cy="50%"
                      innerRadius={32}
                      outerRadius={48}
                      stroke="none"
                      paddingAngle={2}
                      isAnimationActive={false}
                    >
                      {engineAttribution.map((e, i) => (
                        <Cell key={i} fill={e.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-display text-[17px] font-normal leading-none text-[#1C1C1A]">
                    {stats.total}
                  </span>
                  <span className="mt-0.5 text-[9.5px] text-[#3A3730]">4 regions</span>
                </div>
              </div>

              <div className="w-full space-y-2">
                {engineAttribution.map((item) => (
                  <div key={item.name}>
                    <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                      <span className="flex items-center gap-1.5 whitespace-nowrap font-mono text-[#1C1C1A]">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        {item.name}
                      </span>
                      <span className="shrink-0 font-mono text-[#35322D]">{item.display}</span>
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-black/[0.08]">
                      <div
                        className="h-1 rounded-full"
                        style={{ width: `${item.pct}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
