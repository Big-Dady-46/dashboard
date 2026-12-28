import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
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
  Sparkles,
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

const RAIL_ITEMS: Array<{ id: NavSection; label: string; icon: React.ReactNode; pro?: boolean }> = [
  { id: 'overview', label: 'Overview', icon: <LayoutGrid className="h-[18px] w-[18px]" /> },
  { id: 'websites', label: 'Websites', icon: <Globe className="h-[18px] w-[18px]" /> },
  { id: 'databases', label: 'Databases', icon: <Database className="h-[18px] w-[18px]" /> },
  { id: 'versions', label: 'Versions', icon: <GitBranch className="h-[18px] w-[18px]" /> },
  { id: 'migrations', label: 'Migrations', icon: <Layers className="h-[18px] w-[18px]" /> },
  { id: 'monitoring', label: 'Monitoring', icon: <Activity className="h-[18px] w-[18px]" />, pro: true },
  { id: 'security', label: 'Security', icon: <ShieldCheck className="h-[18px] w-[18px]" /> },
  { id: 'settings', label: 'Settings', icon: <Settings className="h-[18px] w-[18px]" /> },
];

const SPARK_A = [{ v: 18 }, { v: 26 }, { v: 22 }, { v: 34 }, { v: 30 }, { v: 46 }];
const SPARK_B = [{ v: 12 }, { v: 18 }, { v: 14 }, { v: 24 }, { v: 21 }, { v: 29 }];
const SPARK_C = [{ v: 38 }, { v: 42 }, { v: 40 }, { v: 45 }, { v: 46 }, { v: 48 }];

export default function PlanoraApp() {
  const [active, setActive] = useState<NavSection>('overview');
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
    const avgLatency = Math.round(
      websites.filter((w) => w.status === 'active').reduce((s, w) => s + w.latencyMs, 0) /
        Math.max(1, activeCount)
    );
    return { total, activeCount, healthyDbs, synced, avgLatency };
  }, [websites]);

  const regionDonut = useMemo(
    () => [
      { name: 'us-east-1', value: websites.filter((w) => w.region === 'us-east-1').length, color: '#6B6CF6' },
      { name: 'eu-central-1', value: websites.filter((w) => w.region === 'eu-central-1').length, color: '#2AB784' },
      { name: 'ap-south-1', value: websites.filter((w) => w.region === 'ap-south-1').length, color: '#F2A725' },
      { name: 'me-central-1', value: websites.filter((w) => w.region === 'me-central-1').length, color: '#EC66A1' },
    ],
    [websites]
  );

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
        region: 'eu-central-1',
        plan: 'Enterprise',
        uptime: 100,
        latencyMs: 26,
        requests24h: 180,
        errors24h: 0,
        ownerEmail: `admin@${newDomain.trim().toLowerCase()}`,
        createdAt: '2026-12-28',
        lastDeployedAt: 'Just now',
        dbName: `mcf_${slug.slice(0, 14)}_${prev.length + 1}`,
        dbEngine: 'PostgreSQL 16',
        dbHealth: 'healthy',
        dbConnections: 8,
        dbMaxConnections: 200,
        dbStorageGb: 0.5,
        dbQuotaGb: 100,
        dbLatencyMs: 3,
        lastBackupAt: 'Scheduled',
        backupCount: 0,
      },
      ...prev,
    ]);
    setNewName('');
    setNewDomain('');
    setAddOpen(false);
    notify('Website added to Planora control plane');
  };

  const filteredSites = websites.filter(
    (w) =>
      !search.trim() ||
      w.name.toLowerCase().includes(search.toLowerCase()) ||
      w.domain.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div
      className="flex min-h-screen bg-[#F4F4FD] pb-20 text-[#141522]"
      style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
    >
      {/* Solid Periwinkle-Indigo Curved Left Icon Rail */}
      <aside className="sticky top-0 hidden h-screen w-[76px] shrink-0 flex-col items-center py-5 md:flex">
        <button
          type="button"
          onClick={() => setActive('overview')}
          className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#6B6CF6] text-base font-semibold text-white shadow-[0_8px_20px_rgba(107,108,246,0.35)]"
        >
          P.
        </button>

        <nav className="flex flex-1 flex-col items-center gap-1.5 rounded-[28px] bg-gradient-to-b from-[#6D6DF7] to-[#5E5FF0] px-2 py-4 shadow-[0_12px_30px_rgba(94,95,240,0.28)]">
          {RAIL_ITEMS.map((item) => {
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
                className={`relative flex h-10 w-10 items-center justify-center rounded-[14px] transition-all ${
                  isAct
                    ? 'bg-white text-[#6B6CF6] shadow-sm'
                    : 'text-white/80 hover:bg-white/15 hover:text-white'
                }`}
              >
                {item.icon}
                {item.pro && (
                  <span className="absolute -right-1 -top-1 rounded-full bg-[#26C485] px-1 text-[8px] font-semibold text-white">
                    PRO
                  </span>
                )}
              </button>
            );
          })}
          <div className="mt-auto flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-[11px] font-semibold text-white">
            HR
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="min-w-0 flex-1 px-4 pt-4 sm:px-6">
        {/* Clean White Top Header Bar */}
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-[#E6E6F2] bg-white px-5 py-3 shadow-[0_8px_24px_rgba(85,85,180,0.06)]">
          <div className="flex items-center gap-5 overflow-x-auto">
            {(['overview', 'websites', 'databases', 'migrations'] as NavSection[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setActive(t)}
                className={`relative whitespace-nowrap py-1 text-xs font-medium capitalize transition-colors ${
                  active === t ? 'text-[#6B6CF6]' : 'text-[#5E6075] hover:text-[#141522]'
                }`}
              >
                {t === 'overview' ? 'Dashboard' : t}
                {active === t && (
                  <span className="absolute inset-x-0 -bottom-3 h-0.5 rounded-full bg-[#6B6CF6]" />
                )}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative hidden sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9294A8]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search websites..."
                className="h-9 w-48 rounded-full border border-[#E6E6F2] bg-[#F8F8FE] pl-8 pr-3 text-xs outline-none focus:border-[#6B6CF6]"
              />
            </div>
            <button
              type="button"
              onClick={() => setActive('security')}
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#E6E6F2] text-[#5E6075] hover:bg-[#F4F4FD]"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#DC4C64]" />
            </button>
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#141522] px-4 text-xs font-medium text-white hover:bg-[#2A2C42]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Website
            </button>
          </div>
        </header>

        {/* OVERVIEW */}
        {active === 'overview' && (
          <div className="space-y-4">
            {/* Hero Greeting + Dashed Add Card + Quick Action Cards */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              <div className="xl:col-span-5">
                <div className="text-xs font-medium text-[#6B6CF6]">Monday, 28 December</div>
                <h1 className="mt-1 text-[28px] font-semibold leading-tight tracking-[-0.025em] text-[#141522]">
                  Hi, Hassan! What are your plans for today?
                </h1>
                <p className="mt-1.5 text-xs text-[#5E6075]">
                  Master ContentFlow {MASTER_VERSION} · centralized multi-tenant fleet control.
                </p>
                <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#E6E6F2] bg-white px-3.5 py-1.5 text-[11.5px] font-medium text-[#141522] shadow-sm">
                  <span className="h-2 w-2 rounded-full bg-[#2AB784]" />
                  {stats.activeCount} websites online right now
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:col-span-7">
                <button
                  type="button"
                  onClick={() => setAddOpen(true)}
                  className="flex flex-col items-center justify-center rounded-[20px] border border-dashed border-[#B8B8F3] bg-[#EFEFFF]/55 p-4 text-center transition-colors hover:bg-[#EFEFFF]"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6B6CF6] text-white">
                    <Plus className="h-4 w-4" />
                  </span>
                  <span className="mt-2 text-xs font-medium text-[#141522]">Add Website</span>
                </button>
                {[
                  { title: 'Run Migration', desc: 'All 50 DBs', target: 'migrations' as NavSection, bg: '#E6F8F1', fg: '#2AB784' },
                  { title: 'Deploy Release', desc: MASTER_VERSION, target: 'versions' as NavSection, bg: '#FEF4E1', fg: '#F2A725' },
                  { title: 'Security Audit', desc: 'RBAC & logs', target: 'security' as NavSection, bg: '#FDECF3', fg: '#EC66A1' },
                ].map((c) => (
                  <button
                    key={c.title}
                    type="button"
                    onClick={() => setActive(c.target)}
                    className="flex flex-col justify-between rounded-[20px] border border-[#E6E6F2] bg-white p-4 text-left shadow-[0_6px_18px_rgba(85,85,180,0.05)] transition-transform hover:-translate-y-0.5"
                  >
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-sm font-semibold"
                      style={{ backgroundColor: c.bg, color: c.fg }}
                    >
                      ✦
                    </span>
                    <div className="mt-3">
                      <div className="text-xs font-medium text-[#141522]">{c.title}</div>
                      <div className="text-[10.5px] text-[#9294A8]">{c.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 4 KPI Cards with 4 Distinct Micro-Visualizations */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {/* 1: Total Websites + Purple Line */}
              <div className="flex items-center justify-between rounded-[22px] border border-[#E6E6F2] bg-white p-5 shadow-[0_8px_24px_rgba(85,85,180,0.06)]">
                <div>
                  <div className="text-[11.5px] text-[#5E6075]">Total Websites</div>
                  <div className="mt-1 text-2xl font-semibold tabular-nums text-[#141522]">{stats.total}</div>
                  <span className="mt-2 inline-block rounded-full bg-[#E5F7EF] px-2 py-0.5 text-[10px] font-medium text-[#199A6B]">
                    +4 this month
                  </span>
                </div>
                <div className="h-14 w-20">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={SPARK_A}>
                      <Line type="monotone" dataKey="v" stroke="#6B6CF6" strokeWidth={2.5} dot={false} isAnimationActive={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* 2: Active Sites + Mint Bar Mini Chart */}
              <div className="flex items-center justify-between rounded-[22px] border border-[#E6E6F2] bg-white p-5 shadow-[0_8px_24px_rgba(85,85,180,0.06)]">
                <div>
                  <div className="text-[11.5px] text-[#5E6075]">Active Sites</div>
                  <div className="mt-1 text-2xl font-semibold tabular-nums text-[#141522]">{stats.activeCount}</div>
                  <span className="mt-2 inline-block rounded-full bg-[#E5F7EF] px-2 py-0.5 text-[10px] font-medium text-[#199A6B]">
                    96% online
                  </span>
                </div>
                <div className="h-14 w-20">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={SPARK_B}>
                      <Bar dataKey="v" fill="#2AB784" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* 3: Master Synced + Amber Line */}
              <div className="flex items-center justify-between rounded-[22px] border border-[#E6E6F2] bg-white p-5 shadow-[0_8px_24px_rgba(85,85,180,0.06)]">
                <div>
                  <div className="text-[11.5px] text-[#5E6075]">Master Synced</div>
                  <div className="mt-1 text-2xl font-semibold tabular-nums text-[#141522]">
                    {stats.synced}/{stats.total}
                  </div>
                  <span className="mt-2 inline-block rounded-full bg-[#FEF4E1] px-2 py-0.5 text-[10px] font-medium text-[#B97B0E]">
                    {stats.total - stats.synced} pending
                  </span>
                </div>
                <div className="h-14 w-20">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={SPARK_C}>
                      <Line type="monotone" dataKey="v" stroke="#F2A725" strokeWidth={2.5} dot={false} isAnimationActive={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* 4: DB Health + Rose Mini Donut */}
              <div className="flex items-center justify-between rounded-[22px] border border-[#E6E6F2] bg-white p-5 shadow-[0_8px_24px_rgba(85,85,180,0.06)]">
                <div>
                  <div className="text-[11.5px] text-[#5E6075]">DB Health</div>
                  <div className="mt-1 text-2xl font-semibold tabular-nums text-[#141522]">
                    {Math.round((stats.healthyDbs / Math.max(1, stats.total)) * 100)}%
                  </div>
                  <span className="mt-2 inline-block rounded-full bg-[#FDECF3] px-2 py-0.5 text-[10px] font-medium text-[#C23874]">
                    {stats.healthyDbs} healthy
                  </span>
                </div>
                <div className="h-14 w-14">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { v: stats.healthyDbs, c: '#EC66A1' },
                          { v: Math.max(1, stats.total - stats.healthyDbs), c: '#FDECF3' },
                        ]}
                        dataKey="v"
                        innerRadius={18}
                        outerRadius={26}
                        stroke="none"
                        isAnimationActive={false}
                      >
                        <Cell fill="#EC66A1" />
                        <Cell fill="#FDECF3" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Area Chart + Region Donut */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              <div className="rounded-[24px] border border-[#E6E6F2] bg-white p-6 shadow-[0_8px_24px_rgba(85,85,180,0.06)] xl:col-span-8">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-[#141522]">Fleet Traffic vs Latency Baseline</h2>
                    <p className="text-[11px] text-[#9294A8]">Smooth request curve across all 4 cloud regions</p>
                  </div>
                  <span className="rounded-full bg-[#EFEFFF] px-3 py-1 text-[11px] font-medium text-[#6B6CF6]">
                    Live · 24h
                  </span>
                </div>
                <div className="h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={TRAFFIC_DATA_24H} margin={{ top: 6, right: 8, left: -24, bottom: 0 }}>
                      <defs>
                        <linearGradient id="planoraGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6B6CF6" stopOpacity={0.25} />
                          <stop offset="100%" stopColor="#6B6CF6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#ECECF8" vertical={false} />
                      <XAxis dataKey="time" stroke="#9294A8" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="#9294A8" fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FFFFFF',
                          borderColor: '#E6E6F2',
                          borderRadius: '14px',
                          fontSize: '12px',
                        }}
                      />
                      <Area type="monotone" dataKey="requests" stroke="#6B6CF6" strokeWidth={2.5} fill="url(#planoraGrad)" isAnimationActive={false} />
                      <Area type="monotone" dataKey="latency" stroke="#2AB784" strokeDasharray="4 4" fill="none" isAnimationActive={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Region Donut */}
              <div className="rounded-[24px] border border-[#E6E6F2] bg-white p-6 shadow-[0_8px_24px_rgba(85,85,180,0.06)] xl:col-span-4">
                <h2 className="text-sm font-semibold text-[#141522]">Fleet by Region</h2>
                <p className="text-[11px] text-[#9294A8]">{stats.total} active tenants</p>
                <div className="mx-auto my-2 h-[140px] w-[140px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={regionDonut}
                        dataKey="value"
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={62}
                        stroke="none"
                        paddingAngle={2}
                        isAnimationActive={false}
                      >
                        {regionDonut.map((e, i) => (
                          <Cell key={i} fill={e.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-1.5 text-xs">
                  {regionDonut.map((r) => (
                    <div key={r.name} className="flex items-center justify-between">
                      <span className="flex items-center gap-2 font-mono text-[11px] text-[#5E6075]">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: r.color }} />
                        {r.name}
                      </span>
                      <span className="font-mono font-medium text-[#141522]">{r.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Row: Indigo Master Release Promo Card + Quota Rings */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div className="flex flex-col justify-between rounded-[24px] bg-gradient-to-br from-[#6D6DF7] to-[#5657E8] p-6 text-white shadow-[0_14px_34px_rgba(94,95,240,0.28)]">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-[10.5px] font-medium">
                    <Sparkles className="h-3 w-3" /> Master Release
                  </span>
                  <h3 className="mt-3 text-xl font-semibold">ContentFlow {MASTER_VERSION}</h3>
                  <p className="mt-1.5 text-xs text-white/80">
                    Multi-region edge cache & signed webhooks ready across all {stats.total} websites.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActive('versions')}
                  className="mt-5 self-start rounded-full bg-[#141522] px-5 py-2 text-xs font-medium text-white hover:bg-[#272940]"
                >
                  Open Releases
                </button>
              </div>

              <div className="flex items-center gap-4 rounded-[24px] border border-[#E6E6F2] bg-white p-6 shadow-[0_8px_24px_rgba(85,85,180,0.06)]">
                <div className="relative h-20 w-20 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[{ v: stats.activeCount }, { v: Math.max(1, stats.total - stats.activeCount) }]}
                        dataKey="v"
                        innerRadius={28}
                        outerRadius={38}
                        stroke="none"
                        startAngle={90}
                        endAngle={-270}
                        isAnimationActive={false}
                      >
                        <Cell fill="#2AB784" />
                        <Cell fill="#E6F8F1" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-[#141522]">
                    96%
                  </div>
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#141522]">Active Fleet Quota</div>
                  <p className="mt-1 text-xs text-[#5E6075]">
                    {stats.activeCount} of {stats.total} tenant websites live and healthy.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-[24px] border border-[#E6E6F2] bg-white p-6 shadow-[0_8px_24px_rgba(85,85,180,0.06)]">
                <div className="relative h-20 w-20 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[{ v: stats.healthyDbs }, { v: Math.max(1, stats.total - stats.healthyDbs) }]}
                        dataKey="v"
                        innerRadius={28}
                        outerRadius={38}
                        stroke="none"
                        startAngle={90}
                        endAngle={-270}
                        isAnimationActive={false}
                      >
                        <Cell fill="#6B6CF6" />
                        <Cell fill="#EFEFFF" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-[#141522]">
                    94%
                  </div>
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#141522]">Database Pool Health</div>
                  <p className="mt-1 text-xs text-[#5E6075]">
                    {stats.healthyDbs} isolated DB pools operating under threshold.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* WEBSITES */}
        {active === 'websites' && (
          <div className="overflow-hidden rounded-[24px] border border-[#E6E6F2] bg-white shadow-[0_8px_24px_rgba(85,85,180,0.06)]">
            <div className="flex items-center justify-between border-b border-[#E6E6F2] px-6 py-4">
              <h1 className="text-lg font-semibold text-[#141522]">Websites ({filteredSites.length})</h1>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E6E6F2] bg-[#F8F8FE] text-[10.5px] uppercase text-[#5E6075]">
                  <tr>
                    <th className="px-5 py-3">Website</th>
                    <th className="px-4 py-3">Domain</th>
                    <th className="px-4 py-3">Region</th>
                    <th className="px-4 py-3">Version</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEFF8]">
                  {filteredSites.map((s) => (
                    <tr key={s.id} className="hover:bg-[#F8F8FE]">
                      <td className="px-5 py-3 font-medium text-[#141522]">{s.name}</td>
                      <td className="px-4 py-3 font-mono text-[#5E6075]">{s.domain}</td>
                      <td className="px-4 py-3 font-mono text-[#5E6075]">{s.region}</td>
                      <td className="px-4 py-3 font-mono text-[#6B6CF6]">{s.version}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => {
                            setWebsites((prev) =>
                              prev.map((w) => (w.id === s.id ? { ...w, status: w.status === 'active' ? 'inactive' : 'active' } : w))
                            );
                            notify('Status updated');
                          }}
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                            s.status === 'active' ? 'bg-[#E5F7EF] text-[#199A6B]' : 'bg-[#F0F0F8] text-[#5E6075]'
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
                            notify(`Removed ${s.name}`);
                          }}
                          className="rounded-full p-1.5 text-[#9294A8] hover:bg-[#FDECEF] hover:text-[#DC4C64]"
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
        )}

        {/* DATABASES */}
        {active === 'databases' && (
          <div className="space-y-4">
            <h1 className="text-xl font-semibold text-[#141522]">Isolated Databases ({websites.length})</h1>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {websites.slice(0, 9).map((s) => (
                <div key={s.id} className="rounded-[22px] border border-[#E6E6F2] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-[#6B6CF6]">{s.dbName}</span>
                    <span className="rounded-full bg-[#E5F7EF] px-2 py-0.5 text-[10px] text-[#199A6B]">{s.dbHealth}</span>
                  </div>
                  <div className="mt-1 text-sm font-medium text-[#141522]">{s.name}</div>
                  <div className="mt-3 text-[11px] text-[#5E6075]">
                    {s.dbEngine} · {s.dbStorageGb}/{s.dbQuotaGb} GB
                  </div>
                  <button
                    type="button"
                    onClick={() => notify(`Backup snapshot created for ${s.dbName}`)}
                    className="mt-3 w-full rounded-full bg-[#EFEFFF] py-1.5 text-[11px] font-medium text-[#6B6CF6] hover:bg-[#6B6CF6] hover:text-white"
                  >
                    Backup Now
                  </button>
                </div>
              ))}
            </div>
            <div className="rounded-[20px] border border-[#E6E6F2] bg-white p-4 text-xs text-[#5E6075]">
              {INITIAL_BACKUPS.length} verified snapshots available for point-in-time restore.
            </div>
          </div>
        )}

        {/* VERSIONS */}
        {active === 'versions' && (
          <div className="space-y-3">
            <h1 className="text-xl font-semibold text-[#141522]">Code & Versions</h1>
            {INITIAL_RELEASES.map((rel) => (
              <div key={rel.id} className="rounded-[22px] border border-[#E6E6F2] bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-semibold text-[#6B6CF6]">{rel.version}</span>
                  <span className="text-[11px] text-[#9294A8]">{rel.releasedAt}</span>
                </div>
                <div className="mt-1 text-sm text-[#141522]">{rel.title}</div>
              </div>
            ))}
          </div>
        )}

        {/* MIGRATIONS */}
        {active === 'migrations' && (
          <div className="space-y-4">
            <h1 className="text-xl font-semibold text-[#141522]">Database Migrations</h1>
            {migrations.map((mig) => {
              const failed = mig.results.filter((r) => r.status === 'failed').length;
              return (
                <div key={mig.id} className="rounded-[22px] border border-[#E6E6F2] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold text-[#141522]">{mig.name}</div>
                      <div className="font-mono text-[11px] text-[#9294A8]">{mig.filename}</div>
                    </div>
                    {failed > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setMigrations((prev) =>
                            prev.map((m) =>
                              m.id !== mig.id
                                ? m
                                : { ...m, results: m.results.map((r) => ({ ...r, status: 'completed', errorMessage: undefined })) }
                            )
                          );
                          notify('All failed migrations retried');
                        }}
                        className="rounded-full bg-[#6B6CF6] px-4 py-1.5 text-xs font-medium text-white"
                      >
                        Retry Failed ({failed})
                      </button>
                    ) : (
                      <span className="rounded-full bg-[#E5F7EF] px-3 py-1 text-xs text-[#199A6B]">Complete</span>
                    )}
                  </div>
                  <pre className="mt-3 overflow-x-auto rounded-2xl bg-[#141522] p-4 font-mono text-[11px] text-[#DADAFF]">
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
            <h1 className="text-xl font-semibold text-[#141522]">Security & Audit Logs</h1>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {INITIAL_SECURITY_ALERTS.map((a) => (
                <div key={a.id} className="rounded-[22px] border border-[#E6E6F2] bg-white p-5">
                  <span className="rounded-full bg-[#FDECEF] px-2.5 py-0.5 text-[10px] uppercase text-[#DC4C64]">{a.severity}</span>
                  <div className="mt-2 text-xs font-semibold text-[#141522]">{a.title}</div>
                  <p className="mt-1 text-[11px] text-[#5E6075]">{a.description}</p>
                </div>
              ))}
            </div>
            <div className="rounded-[22px] border border-[#E6E6F2] bg-white p-5 space-y-2 text-xs">
              {INITIAL_ADMINS.map((a) => (
                <div key={a.id} className="flex items-center justify-between border-b border-[#EFEFF8] pb-2 last:border-0 last:pb-0">
                  <span className="font-medium text-[#141522]">{a.name}</span>
                  <span className="font-mono text-[#9294A8]">{a.email}</span>
                  <span className="rounded-full bg-[#EFEFFF] px-2.5 py-0.5 text-[10.5px] text-[#6B6CF6]">{a.role}</span>
                </div>
              ))}
            </div>
            <div className="rounded-[22px] border border-[#E6E6F2] bg-white p-5 space-y-1.5 text-xs">
              {INITIAL_AUDIT_LOGS.slice(0, 5).map((l) => (
                <div key={l.id} className="flex items-center justify-between">
                  <span className="font-mono text-[#6B6CF6]">{l.action}</span>
                  <span className="text-[#5E6075]">{l.target}</span>
                  <span className="font-mono text-[10px] text-[#9294A8]">{l.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MONITORING */}
        {active === 'monitoring' && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-[22px] border border-[#E6E6F2] bg-white p-5 space-y-2">
              <div className="mb-2 text-sm font-semibold text-[#141522]">API Errors</div>
              {INITIAL_API_ERRORS.map((e) => (
                <div key={e.id} className="flex items-center justify-between rounded-xl bg-[#F8F8FE] px-3 py-2 text-xs">
                  <span className="font-mono text-[#141522]">{e.endpoint}</span>
                  <span className="rounded-full bg-[#FDECEF] px-2 py-0.5 font-mono text-[10px] text-[#DC4C64]">{e.statusCode}</span>
                </div>
              ))}
            </div>
            <div className="rounded-[22px] border border-[#E6E6F2] bg-white p-5 space-y-2">
              <div className="mb-2 text-sm font-semibold text-[#141522]">Failed Jobs</div>
              {jobs.map((j) => (
                <div key={j.id} className="flex items-center justify-between rounded-xl bg-[#F8F8FE] px-3 py-2 text-xs">
                  <span className="font-mono text-[#141522]">{j.jobName}</span>
                  {j.status === 'failed' ? (
                    <button
                      type="button"
                      onClick={() => {
                        setJobs((prev) => prev.map((x) => (x.id === j.id ? { ...x, status: 'resolved' } : x)));
                        notify(`Retried ${j.jobName}`);
                      }}
                      className="rounded-full bg-[#6B6CF6] px-3 py-1 text-[10.5px] text-white"
                    >
                      Retry
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[#199A6B]">
                      <Check className="h-3.5 w-3.5" /> Done
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SETTINGS */}
        {active === 'settings' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-semibold text-[#141522]">Global Settings</h1>
              <button
                type="button"
                onClick={() => notify('Planora settings saved')}
                className="rounded-full bg-[#141522] px-5 py-2 text-xs font-medium text-white"
              >
                Save Changes
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {flags.map((f) => (
                <div key={f.key} className="flex items-center justify-between rounded-[22px] border border-[#E6E6F2] bg-white p-5">
                  <div>
                    <div className="text-sm font-medium text-[#141522]">{f.label}</div>
                    <div className="text-xs text-[#5E6075]">{f.description}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFlags((prev) => prev.map((x) => (x.key === f.key ? { ...x, enabled: !x.enabled } : x)))}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${f.enabled ? 'bg-[#6B6CF6]' : 'bg-[#D6D6EA]'}`}
                  >
                    <span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${f.enabled ? 'left-6' : 'left-1'}`} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Add Website Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/35 p-4" onClick={() => setAddOpen(false)}>
          <div className="w-full max-w-md rounded-[24px] border border-[#E6E6F2] bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#141522]">Add Website</h2>
              <button type="button" onClick={() => setAddOpen(false)} className="rounded-full p-1 hover:bg-[#F4F4FD]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddSite} className="mt-4 space-y-3">
              <input
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Website name"
                className="h-10 w-full rounded-xl border border-[#E6E6F2] bg-[#F8F8FE] px-3.5 text-sm outline-none focus:border-[#6B6CF6]"
              />
              <input
                required
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                placeholder="Domain (e.g. planora-site.io)"
                className="h-10 w-full rounded-xl border border-[#E6E6F2] bg-[#F8F8FE] px-3.5 font-mono text-xs outline-none focus:border-[#6B6CF6]"
              />
              <button type="submit" className="h-10 w-full rounded-full bg-[#6B6CF6] text-xs font-medium text-white hover:bg-[#5B5CE8]">
                Create Website & DB
              </button>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed right-5 top-5 z-[110] rounded-full bg-[#141522] px-4 py-2 text-xs font-medium text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
