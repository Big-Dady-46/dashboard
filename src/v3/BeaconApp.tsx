import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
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
  Bell,
  Calendar,
  Check,
  Database,
  GitBranch,
  Globe,
  Layers,
  LayoutGrid,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  INITIAL_ADMINS,
  INITIAL_API_ERRORS,
  INITIAL_AUDIT_LOGS,
  INITIAL_BACKUPS,
  INITIAL_FAILED_JOBS,
  INITIAL_FEATURE_FLAGS,
  INITIAL_MIGRATIONS,
  INITIAL_RELEASES,
  INITIAL_SECURITY_ALERTS,
  INITIAL_WEBSITES,
  MASTER_VERSION,
  TRAFFIC_DATA_24H,
} from '../data/mockData';
import type { NavSection, Website } from '../types';

const HEATMAP_ROWS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HEATMAP_VALS = [
  [1, 1, 2, 3, 4, 4, 3, 4, 4, 3, 2, 1],
  [1, 2, 3, 4, 4, 3, 4, 4, 3, 3, 2, 1],
  [1, 1, 2, 4, 4, 4, 4, 3, 3, 2, 2, 1],
  [1, 2, 3, 3, 4, 4, 3, 4, 4, 3, 1, 1],
  [2, 2, 3, 4, 4, 4, 4, 4, 3, 2, 2, 1],
  [1, 1, 2, 2, 3, 3, 2, 3, 2, 2, 1, 1],
  [1, 1, 1, 2, 2, 3, 2, 2, 2, 1, 1, 1],
];

const HERO_SERIES: Record<'requests' | 'sites' | 'latency' | 'errors', Array<{ time: string; current: number; prev: number }>> = {
  requests: TRAFFIC_DATA_24H.map((d) => ({ time: d.time, current: d.requests, prev: Math.round(d.requests * 0.88) })),
  sites: TRAFFIC_DATA_24H.map((d, i) => ({ time: d.time, current: 45 + (i % 4), prev: 44 + (i % 3) })),
  latency: TRAFFIC_DATA_24H.map((d) => ({ time: d.time, current: d.latency, prev: d.latency + 6 })),
  errors: TRAFFIC_DATA_24H.map((d) => ({ time: d.time, current: d.errors, prev: d.errors + 3 })),
};

const DOCK_ITEMS: Array<{ id: NavSection; label: string; icon: React.ReactNode }> = [
  { id: 'overview', label: 'Overview', icon: <LayoutGrid className="h-[18px] w-[18px]" /> },
  { id: 'websites', label: 'Websites', icon: <Globe className="h-[18px] w-[18px]" /> },
  { id: 'databases', label: 'Databases', icon: <Database className="h-[18px] w-[18px]" /> },
  { id: 'versions', label: 'Versions', icon: <GitBranch className="h-[18px] w-[18px]" /> },
  { id: 'migrations', label: 'Migrations', icon: <Layers className="h-[18px] w-[18px]" /> },
  { id: 'security', label: 'Security', icon: <ShieldCheck className="h-[18px] w-[18px]" /> },
  { id: 'monitoring', label: 'Monitoring', icon: <Activity className="h-[18px] w-[18px]" /> },
  { id: 'settings', label: 'Settings', icon: <Settings className="h-[18px] w-[18px]" /> },
];

export default function BeaconApp() {
  const [active, setActive] = useState<NavSection>('overview');
  const [heroMetric, setHeroMetric] = useState<'requests' | 'sites' | 'latency' | 'errors'>('requests');
  const [websites, setWebsites] = useState<Website[]>(INITIAL_WEBSITES);
  const [migrations, setMigrations] = useState(INITIAL_MIGRATIONS);
  const [flags, setFlags] = useState(INITIAL_FEATURE_FLAGS);
  const [jobs, setJobs] = useState(INITIAL_FAILED_JOBS);
  const [search, setSearch] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDomain, setNewDomain] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const stats = useMemo(() => {
    const total = websites.length;
    const activeCount = websites.filter((w) => w.status === 'active').length;
    const healthyDbs = websites.filter((w) => w.dbHealth === 'healthy').length;
    const synced = websites.filter((w) => w.version === MASTER_VERSION).length;
    const storageGb = Math.round(websites.reduce((s, w) => s + w.dbStorageGb, 0));
    const avgLatency = Math.round(
      websites.filter((w) => w.status === 'active').reduce((s, w) => s + w.latencyMs, 0) /
        Math.max(1, activeCount)
    );
    const errors24h = websites.reduce((s, w) => s + w.errors24h, 0);
    return { total, activeCount, healthyDbs, synced, storageGb, avgLatency, errors24h };
  }, [websites]);

  const regionData = useMemo(() => {
    const counts = [
      { name: 'us-east-1', value: websites.filter((w) => w.region === 'us-east-1').length, color: '#0B875B' },
      { name: 'eu-central-1', value: websites.filter((w) => w.region === 'eu-central-1').length, color: '#8A4EE6' },
      { name: 'ap-south-1', value: websites.filter((w) => w.region === 'ap-south-1').length, color: '#B98A00' },
      { name: 'me-central-1', value: websites.filter((w) => w.region === 'me-central-1').length, color: '#9E2A6B' },
    ];
    return counts;
  }, [websites]);

  const filteredSites = useMemo(
    () =>
      websites.filter(
        (w) =>
          !search.trim() ||
          w.name.toLowerCase().includes(search.toLowerCase()) ||
          w.domain.toLowerCase().includes(search.toLowerCase())
      ),
    [websites, search]
  );

  const handleToggleSite = (id: string) => {
    setWebsites((prev) =>
      prev.map((w) => (w.id === id ? { ...w, status: w.status === 'active' ? 'inactive' : 'active' } : w))
    );
    notify('Website status updated');
  };

  const handleAddSite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newDomain.trim()) return;
    const slug = newName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    setWebsites((prev) => [
      {
        id: `site-${Date.now()}`,
        name: newName.trim(),
        slug,
        domain: newDomain.trim().toLowerCase(),
        domainVerified: true,
        status: 'active',
        version: MASTER_VERSION,
        region: 'us-east-1',
        plan: 'Growth',
        uptime: 100,
        latencyMs: 28,
        requests24h: 120,
        errors24h: 0,
        ownerEmail: `admin@${newDomain.trim().toLowerCase()}`,
        createdAt: '2026-12-28',
        lastDeployedAt: 'Just now',
        dbName: `mcf_${slug.slice(0, 14)}_${prev.length + 1}`,
        dbEngine: 'PostgreSQL 16',
        dbHealth: 'healthy',
        dbConnections: 6,
        dbMaxConnections: 100,
        dbStorageGb: 0.4,
        dbQuotaGb: 40,
        dbLatencyMs: 4,
        lastBackupAt: 'Scheduled',
        backupCount: 0,
      },
      ...prev,
    ]);
    setNewName('');
    setNewDomain('');
    setAddOpen(false);
    notify('New website & isolated DB provisioned');
  };

  const handleRetryMigrations = (migId: string) => {
    setMigrations((prev) =>
      prev.map((m) =>
        m.id !== migId
          ? m
          : {
              ...m,
              results: m.results.map((r) =>
                r.status === 'failed' ? { ...r, status: 'completed', errorMessage: undefined } : r
              ),
            }
      )
    );
    notify('All failed migrations retried & completed');
  };

  const heatColor = (lvl: number) =>
    lvl === 4 ? '#0B875B' : lvl === 3 ? '#38A87E' : lvl === 2 ? '#9CD3BA' : '#E2F0E9';

  return (
    <div className="min-h-screen bg-[#F2F1ED] pb-28 text-[#111110]" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      <div className="mx-auto max-w-[1400px] px-4 pt-5 sm:px-8">
        {/* Minimal White Pill Header */}
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setActive('overview')}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0B875B] text-white shadow-sm"
            >
              <span className="h-3 w-3 rounded-full bg-white" />
            </button>
            <div className="flex items-center gap-2 rounded-full border border-[#E7E5DF] bg-white px-4 py-2 text-xs font-medium">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#E6F6EE] text-[10px] font-semibold text-[#0B875B]">
                C
              </span>
              <span>contentflow.io</span>
              <span className="text-[#8B8A84]">· {stats.total} sites</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="hidden items-center gap-2 rounded-full border border-[#E7E5DF] bg-white px-4 py-2 text-xs text-[#5C5B57] sm:flex">
              <Calendar className="h-3.5 w-3.5 text-[#0B875B]" />
              <span>Nov 29 – Dec 28, 2026</span>
              <span className="rounded-full bg-[#F2F1ED] px-2 py-0.5 text-[10px] font-medium text-[#3A3936]">
                30D
              </span>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-[#E7E5DF] bg-white px-2.5 py-1.5">
              <button
                type="button"
                onClick={() => setActive('websites')}
                className="rounded-full p-1.5 text-[#5C5B57] hover:bg-[#F2F1ED]"
              >
                <Search className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setActive('security')}
                className="relative rounded-full p-1.5 text-[#5C5B57] hover:bg-[#F2F1ED]"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#0B875B]" />
              </button>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F6EE] px-2.5 py-1 text-[11px] font-medium text-[#0B875B]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0B875B]" />
                {stats.activeCount} live
              </span>
            </div>
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#111110] px-4 text-xs font-medium text-white hover:bg-[#2A2A27]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Website
            </button>
          </div>
        </header>

        {/* OVERVIEW */}
        {active === 'overview' && (
          <div className="space-y-4">
            {/* Hero White Card with 4 Emerald Metric Switcher Tiles */}
            <div className="rounded-[28px] border border-[#E7E5DF] bg-white p-6">
              <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                <div>
                  <p className="text-xs font-medium text-[#5C5B57]">Good morning, Super Admin</p>
                  <div className="mt-1.5 flex flex-wrap items-baseline gap-3">
                    <h1 className="text-[40px] font-semibold leading-none tracking-[-0.03em] text-[#111110] tabular-nums">
                      {heroMetric === 'requests'
                        ? '2,581,420'
                        : heroMetric === 'sites'
                        ? stats.activeCount
                        : heroMetric === 'latency'
                        ? `${stats.avgLatency}ms`
                        : stats.errors24h}
                    </h1>
                    <span className="text-lg text-[#5C5B57]">
                      {heroMetric === 'requests'
                        ? 'requests'
                        : heroMetric === 'sites'
                        ? 'active websites'
                        : heroMetric === 'latency'
                        ? 'avg latency'
                        : 'errors (24h)'}
                    </span>
                    <span className="rounded-full bg-[#E6F6EE] px-2.5 py-0.5 text-[11px] font-medium text-[#0B875B]">
                      ↑ 5.3%
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#8B8A84]">
                    Master {MASTER_VERSION} · {stats.healthyDbs}/{stats.total} healthy isolated databases
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {(
                    [
                      { id: 'requests', label: 'Requests', val: '2.58M', delta: '↑ 5.3%' },
                      { id: 'sites', label: 'Active Sites', val: `${stats.activeCount}/${stats.total}`, delta: '96%' },
                      { id: 'latency', label: 'Latency', val: `${stats.avgLatency}ms`, delta: '-6ms' },
                      { id: 'errors', label: 'Errors', val: `${stats.errors24h}`, delta: '24h' },
                    ] as const
                  ).map((tile) => {
                    const isAct = heroMetric === tile.id;
                    return (
                      <button
                        key={tile.id}
                        type="button"
                        onClick={() => setHeroMetric(tile.id)}
                        className={`rounded-[18px] px-4 py-3 text-left transition-all ${
                          isAct
                            ? 'bg-gradient-to-br from-[#10A373] to-[#046246] text-white shadow-sm'
                            : 'bg-[#F3F2EE] text-[#111110] hover:bg-[#EAE8E1]'
                        }`}
                      >
                        <div className={`text-[11px] font-medium ${isAct ? 'text-white/80' : 'text-[#5C5B57]'}`}>
                          {tile.label}
                        </div>
                        <div className="mt-1 text-lg font-semibold tabular-nums">{tile.val}</div>
                        <div className={`mt-0.5 text-[10px] font-medium ${isAct ? 'text-white/90' : 'text-[#0B875B]'}`}>
                          {tile.delta}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={HERO_SERIES[heroMetric]} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <defs>
                      <linearGradient id="beaconGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0B875B" stopOpacity={0.22} />
                        <stop offset="100%" stopColor="#0B875B" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ECEAE4" vertical={false} />
                    <XAxis dataKey="time" stroke="#8B8A84" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#8B8A84" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E7E5DF',
                        borderRadius: '14px',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="prev"
                      name="Previous"
                      stroke="#BDBBB4"
                      strokeDasharray="4 4"
                      fill="none"
                      isAnimationActive={false}
                    />
                    <Area
                      type="monotone"
                      dataKey="current"
                      name="Current"
                      stroke="#0B875B"
                      strokeWidth={2.5}
                      fill="url(#beaconGrad)"
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Row 2: Orbital Live Card + Storage Summary + Region Donut */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="flex flex-col items-center justify-center rounded-[26px] bg-gradient-to-br from-[#10A373] to-[#046246] p-6 text-center text-white lg:col-span-3">
                <div className="relative flex h-32 w-32 items-center justify-center rounded-full border border-white/25">
                  <div className="flex h-24 w-24 items-center justify-center rounded-full border border-white/30 bg-white/10">
                    <div>
                      <div className="text-3xl font-semibold leading-none tabular-nums">{stats.activeCount}</div>
                      <div className="mt-1 text-[10px] uppercase tracking-wider text-white/80">
                        online now
                      </div>
                    </div>
                  </div>
                  <span className="absolute -top-1 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-white shadow" />
                  <span className="absolute bottom-2 right-1 h-2.5 w-2.5 rounded-full bg-[#B8F2D6]" />
                </div>
                <p className="mt-4 text-xs text-white/85">
                  {stats.total - stats.activeCount} inactive · 99.98% SLA uptime
                </p>
              </div>

              <div className="flex flex-col justify-between rounded-[26px] border border-[#E7E5DF] bg-white p-6 lg:col-span-5">
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-xs font-medium text-[#5C5B57]">Provisioned Storage</div>
                      <div className="mt-1 text-[34px] font-semibold leading-none tracking-tight text-[#111110] tabular-nums">
                        {stats.storageGb.toLocaleString()} GB
                      </div>
                    </div>
                    <span className="rounded-full bg-[#E6F6EE] px-2.5 py-0.5 text-[11px] font-medium text-[#0B875B]">
                      {stats.healthyDbs}/{stats.total} healthy
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-[#F3F2EE] p-3.5">
                      <div className="text-[11px] text-[#5C5B57]">Master Release</div>
                      <div className="mt-1 font-mono text-base font-semibold text-[#111110]">{MASTER_VERSION}</div>
                    </div>
                    <div className="rounded-2xl bg-[#F3F2EE] p-3.5">
                      <div className="text-[11px] text-[#5C5B57]">Synced Websites</div>
                      <div className="mt-1 text-base font-semibold text-[#0B875B] tabular-nums">
                        {stats.synced} / {stats.total}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setActive('databases')}
                    className="rounded-full bg-[#111110] px-4 py-2 text-xs font-medium text-white hover:bg-[#2A2A27]"
                  >
                    Manage Databases
                  </button>
                  <button
                    type="button"
                    onClick={() => setActive('migrations')}
                    className="rounded-full border border-[#E7E5DF] bg-white px-4 py-2 text-xs font-medium text-[#111110] hover:bg-[#F2F1ED]"
                  >
                    Run Migrations
                  </button>
                </div>
              </div>

              <div className="rounded-[26px] border border-[#E7E5DF] bg-white p-6 lg:col-span-4">
                <h2 className="text-sm font-semibold text-[#111110]">Region Channels</h2>
                <div className="mt-3 flex items-center gap-4">
                  <div className="h-[130px] w-[130px] shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={regionData}
                          dataKey="value"
                          cx="50%"
                          cy="50%"
                          innerRadius={38}
                          outerRadius={58}
                          stroke="none"
                          paddingAngle={2}
                          isAnimationActive={false}
                        >
                          {regionData.map((r, i) => (
                            <Cell key={i} fill={r.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="min-w-0 flex-1 space-y-2 text-xs">
                    {regionData.map((r) => (
                      <div key={r.name} className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 font-mono text-[11px] text-[#3A3936]">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: r.color }} />
                          {r.name}
                        </span>
                        <span className="font-mono font-medium text-[#111110]">{r.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Row 3: 7x12 Emerald Heatmap + Top Websites tinted bars */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="rounded-[26px] border border-[#E7E5DF] bg-white p-6 lg:col-span-7">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#111110]">Busiest Traffic Hours</h2>
                  <span className="text-[11px] text-[#8B8A84]">Emerald intensity · UTC</span>
                </div>
                <div className="space-y-1.5">
                  {HEATMAP_ROWS.map((day, rIdx) => (
                    <div key={day} className="flex items-center gap-2">
                      <span className="w-9 text-[10.5px] font-medium text-[#8B8A84]">{day}</span>
                      <div className="grid flex-1 grid-cols-12 gap-1.5">
                        {HEATMAP_VALS[rIdx].map((val, cIdx) => (
                          <div
                            key={cIdx}
                            className="h-6 rounded-md transition-opacity hover:opacity-80"
                            style={{ backgroundColor: heatColor(val) }}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[26px] border border-[#E7E5DF] bg-white p-6 lg:col-span-5">
                <h2 className="mb-4 text-sm font-semibold text-[#111110]">Top Websites</h2>
                <div className="space-y-2.5">
                  {websites.slice(0, 5).map((site, idx) => {
                    const pct = 92 - idx * 14;
                    return (
                      <div
                        key={site.id}
                        className="relative overflow-hidden rounded-xl bg-[#F3F2EE] px-3.5 py-2.5 text-xs"
                      >
                        <div
                          className="absolute inset-y-0 left-0 rounded-xl bg-[#E2F0E9]"
                          style={{ width: `${pct}%` }}
                        />
                        <div className="relative flex items-center justify-between">
                          <span className="font-medium text-[#111110]">{site.name}</span>
                          <span className="font-mono text-[11px] text-[#0B875B]">{site.uptime}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* WEBSITES */}
        {active === 'websites' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-semibold text-[#111110]">Website Management</h1>
                <p className="text-xs text-[#5C5B57]">{websites.length} total websites · separate database each</p>
              </div>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search website or domain..."
                className="h-10 rounded-full border border-[#E7E5DF] bg-white px-4 text-xs outline-none focus:border-[#0B875B]"
              />
            </div>
            <div className="overflow-hidden rounded-[24px] border border-[#E7E5DF] bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E7E5DF] bg-[#F8F7F4] text-[10.5px] uppercase tracking-wider text-[#5C5B57]">
                    <tr>
                      <th className="px-5 py-3">Website</th>
                      <th className="px-4 py-3">Domain</th>
                      <th className="px-4 py-3">Region</th>
                      <th className="px-4 py-3">Version</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECEAE4]">
                    {filteredSites.map((s) => (
                      <tr key={s.id} className="hover:bg-[#F8F7F4]">
                        <td className="px-5 py-3 font-medium text-[#111110]">{s.name}</td>
                        <td className="px-4 py-3 font-mono text-[#5C5B57]">{s.domain}</td>
                        <td className="px-4 py-3 font-mono text-[#5C5B57]">{s.region}</td>
                        <td className="px-4 py-3 font-mono text-[#0B875B]">{s.version}</td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => handleToggleSite(s.id)}
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                              s.status === 'active'
                                ? 'bg-[#E6F6EE] text-[#0B875B]'
                                : 'bg-[#F2F1ED] text-[#5C5B57]'
                            }`}
                          >
                            {s.status}
                          </button>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setWebsites((prev) => prev.filter((w) => w.id !== s.id));
                              notify(`Deleted ${s.name}`);
                            }}
                            className="rounded-full p-1.5 text-[#8B8A84] hover:bg-[#FDECEC] hover:text-[#D14343]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* DATABASES */}
        {active === 'databases' && (
          <div className="space-y-4">
            <h1 className="text-2xl font-semibold text-[#111110]">Database Management</h1>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {websites.slice(0, 9).map((s) => (
                <div key={s.id} className="rounded-[22px] border border-[#E7E5DF] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-[#0B875B]">{s.dbName}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        s.dbHealth === 'healthy'
                          ? 'bg-[#E6F6EE] text-[#0B875B]'
                          : 'bg-[#FDECEC] text-[#D14343]'
                      }`}
                    >
                      {s.dbHealth}
                    </span>
                  </div>
                  <div className="mt-1 text-sm font-medium text-[#111110]">{s.name}</div>
                  <div className="mt-3 flex justify-between font-mono text-[11px] text-[#5C5B57]">
                    <span>{s.dbEngine}</span>
                    <span>
                      {s.dbStorageGb}/{s.dbQuotaGb} GB
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#F2F1ED]">
                    <div
                      className="h-1.5 rounded-full bg-[#0B875B]"
                      style={{ width: `${Math.min(100, (s.dbStorageGb / s.dbQuotaGb) * 100)}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => notify(`Snapshot created for ${s.dbName}`)}
                    className="mt-3 w-full rounded-full bg-[#F2F1ED] py-1.5 text-[11px] font-medium text-[#111110] hover:bg-[#0B875B] hover:text-white"
                  >
                    Create Backup Snapshot
                  </button>
                </div>
              ))}
            </div>
            <div className="rounded-[22px] border border-[#E7E5DF] bg-white p-5 text-xs text-[#5C5B57]">
              Showing top 9 of {websites.length} isolated databases · {INITIAL_BACKUPS.length} verified S3 snapshots ready for restore.
            </div>
          </div>
        )}

        {/* VERSIONS */}
        {active === 'versions' && (
          <div className="space-y-4">
            <h1 className="text-2xl font-semibold text-[#111110]">Code & Version Management</h1>
            <div className="rounded-[24px] bg-gradient-to-r from-[#10A373] to-[#046246] p-6 text-white">
              <div className="font-mono text-xl font-semibold">{MASTER_VERSION}</div>
              <p className="mt-1 text-xs text-white/85">
                {stats.synced}/{stats.total} websites synced on Master Production
              </p>
            </div>
            <div className="space-y-2.5">
              {INITIAL_RELEASES.map((rel) => (
                <div key={rel.id} className="rounded-[20px] border border-[#E7E5DF] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-semibold text-[#111110]">{rel.version}</span>
                      <span className="rounded-full bg-[#E6F6EE] px-2.5 py-0.5 text-[10.5px] font-medium text-[#0B875B]">
                        {rel.channel}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-[#8B8A84]">{rel.releasedAt}</span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#111110]">{rel.title}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MIGRATIONS */}
        {active === 'migrations' && (
          <div className="space-y-4">
            <h1 className="text-2xl font-semibold text-[#111110]">Database Migrations</h1>
            {migrations.map((mig) => {
              const failed = mig.results.filter((r) => r.status === 'failed').length;
              const done = mig.results.filter((r) => r.status === 'completed').length;
              return (
                <div key={mig.id} className="rounded-[24px] border border-[#E7E5DF] bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-[#111110]">{mig.name}</div>
                      <div className="font-mono text-[11px] text-[#5C5B57]">{mig.filename}</div>
                    </div>
                    {failed > 0 ? (
                      <button
                        type="button"
                        onClick={() => handleRetryMigrations(mig.id)}
                        className="rounded-full bg-[#0B875B] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#086d49]"
                      >
                        Retry Failed ({failed})
                      </button>
                    ) : (
                      <span className="rounded-full bg-[#E6F6EE] px-3 py-1 text-xs font-medium text-[#0B875B]">
                        {done}/{mig.results.length} Complete
                      </span>
                    )}
                  </div>
                  <pre className="mt-4 overflow-x-auto rounded-2xl bg-[#111110] p-4 font-mono text-[11px] text-[#D8F3E6]">
                    {mig.sqlPreview}
                  </pre>
                </div>
              );
            })}
          </div>
        )}

        {/* SECURITY */}
        {active === 'security' && (
          <div className="space-y-4">
            <h1 className="text-2xl font-semibold text-[#111110]">Security & Audit Logs</h1>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {INITIAL_SECURITY_ALERTS.map((a) => (
                <div key={a.id} className="rounded-[22px] border border-[#E7E5DF] bg-white p-5">
                  <span className="rounded-full bg-[#FDECEC] px-2.5 py-0.5 text-[10px] font-medium uppercase text-[#D14343]">
                    {a.severity} risk
                  </span>
                  <div className="mt-2 text-xs font-semibold text-[#111110]">{a.title}</div>
                  <p className="mt-1 text-[11px] text-[#5C5B57]">{a.description}</p>
                </div>
              ))}
            </div>
            <div className="rounded-[22px] border border-[#E7E5DF] bg-white p-5">
              <div className="mb-3 text-sm font-semibold text-[#111110]">Super Admin Accounts</div>
              <div className="divide-y divide-[#ECEAE4]">
                {INITIAL_ADMINS.map((adm) => (
                  <div key={adm.id} className="flex items-center justify-between py-2.5 text-xs">
                    <div>
                      <div className="font-medium text-[#111110]">{adm.name}</div>
                      <div className="font-mono text-[10.5px] text-[#8B8A84]">{adm.email}</div>
                    </div>
                    <span className="rounded-full bg-[#F2F1ED] px-2.5 py-0.5 text-[10.5px] text-[#3A3936]">
                      {adm.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-[22px] border border-[#E7E5DF] bg-white p-5">
              <div className="mb-3 text-sm font-semibold text-[#111110]">Recent Audit Trail</div>
              <div className="space-y-2 text-xs">
                {INITIAL_AUDIT_LOGS.slice(0, 5).map((l) => (
                  <div key={l.id} className="flex items-center justify-between">
                    <span className="font-mono text-[#0B875B]">{l.action}</span>
                    <span className="text-[#5C5B57]">{l.target}</span>
                    <span className="font-mono text-[10.5px] text-[#8B8A84]">{l.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* MONITORING */}
        {active === 'monitoring' && (
          <div className="space-y-4">
            <h1 className="text-2xl font-semibold text-[#111110]">Monitoring & Error Logs</h1>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-[24px] border border-[#E7E5DF] bg-white p-5">
                <div className="mb-3 text-sm font-semibold text-[#111110]">API Errors</div>
                <div className="space-y-2.5 text-xs">
                  {INITIAL_API_ERRORS.map((e) => (
                    <div key={e.id} className="flex items-center justify-between rounded-xl bg-[#F8F7F4] px-3 py-2">
                      <span className="font-mono text-[#111110]">{e.endpoint}</span>
                      <span className="rounded-full bg-[#FDECEC] px-2 py-0.5 font-mono text-[10px] text-[#D14343]">
                        {e.statusCode}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-[24px] border border-[#E7E5DF] bg-white p-5">
                <div className="mb-3 text-sm font-semibold text-[#111110]">Failed Queue Jobs</div>
                <div className="space-y-2.5 text-xs">
                  {jobs.map((j) => (
                    <div key={j.id} className="flex items-center justify-between rounded-xl bg-[#F8F7F4] px-3 py-2">
                      <div>
                        <div className="font-mono text-[#111110]">{j.jobName}</div>
                        <div className="text-[10px] text-[#8B8A84]">{j.siteName}</div>
                      </div>
                      {j.status === 'failed' ? (
                        <button
                          type="button"
                          onClick={() => {
                            setJobs((prev) => prev.map((x) => (x.id === j.id ? { ...x, status: 'resolved' } : x)));
                            notify(`Retried ${j.jobName}`);
                          }}
                          className="rounded-full bg-[#0B875B] px-3 py-1 text-[10.5px] font-medium text-white"
                        >
                          Retry
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[#0B875B]">
                          <Check className="h-3.5 w-3.5" /> Resolved
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SETTINGS */}
        {active === 'settings' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-semibold text-[#111110]">Global System Settings</h1>
              <button
                type="button"
                onClick={() => notify('Global settings saved')}
                className="rounded-full bg-[#0B875B] px-5 py-2 text-xs font-medium text-white"
              >
                Save Changes
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {flags.map((f) => (
                <div key={f.key} className="flex items-center justify-between rounded-[22px] border border-[#E7E5DF] bg-white p-5">
                  <div>
                    <div className="text-sm font-medium text-[#111110]">{f.label}</div>
                    <div className="mt-0.5 text-xs text-[#5C5B57]">{f.description}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setFlags((prev) => prev.map((x) => (x.key === f.key ? { ...x, enabled: !x.enabled } : x)))
                    }
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                      f.enabled ? 'bg-[#0B875B]' : 'bg-[#D8D6CF]'
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${
                        f.enabled ? 'left-6' : 'left-1'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* SIGNATURE FLOATING BOTTOM PILL DOCK */}
      <nav
        aria-label="Beacon bottom navigation"
        className="fixed bottom-16 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-[22px] border border-[#E7E5DF] bg-white p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.10)]"
      >
        {DOCK_ITEMS.map((item) => {
          const isAct = active === item.id;
          return (
            <button
              key={item.id}
              type="button"
              title={item.label}
              aria-label={item.label}
              onClick={() => {
                setActive(item.id);
                window.scrollTo({ top: 0 });
              }}
              className={`flex h-10 w-10 items-center justify-center rounded-[16px] transition-all ${
                isAct
                  ? 'bg-[#0B875B] text-white shadow-sm'
                  : 'text-[#5C5B57] hover:bg-[#F2F1ED] hover:text-[#111110]'
              }`}
            >
              {item.icon}
            </button>
          );
        })}
      </nav>

      {/* Add Website Modal */}
      {addOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/35 p-4"
          onClick={() => setAddOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-[26px] border border-[#E7E5DF] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#111110]">Add Website</h2>
              <button type="button" onClick={() => setAddOpen(false)} className="rounded-full p-1 hover:bg-[#F2F1ED]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddSite} className="mt-4 space-y-3">
              <input
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Website name"
                className="h-10 w-full rounded-xl border border-[#E7E5DF] bg-[#F8F7F4] px-3.5 text-sm outline-none focus:border-[#0B875B]"
              />
              <input
                required
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                placeholder="Domain (e.g. beacon-news.io)"
                className="h-10 w-full rounded-xl border border-[#E7E5DF] bg-[#F8F7F4] px-3.5 font-mono text-xs outline-none focus:border-[#0B875B]"
              />
              <button type="submit" className="h-10 w-full rounded-full bg-[#0B875B] text-xs font-medium text-white hover:bg-[#086d49]">
                Provision Website & DB
              </button>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed right-5 top-5 z-[110] rounded-full bg-[#111110] px-4 py-2 text-xs font-medium text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
