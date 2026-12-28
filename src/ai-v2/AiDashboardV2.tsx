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
  AlertTriangle,
  Archive,
  Bell,
  Check,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  GitBranch,
  Globe,
  Layers,
  LayoutGrid,
  Plus,
  Radio,
  RotateCw,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  INITIAL_ADMINS,
  INITIAL_API_ERRORS,
  INITIAL_AUDIT_LOGS,
  INITIAL_BACKUPS,
  INITIAL_FAILED_JOBS,
  INITIAL_FEATURE_FLAGS,
  INITIAL_LOG_STREAM,
  INITIAL_MIGRATIONS,
  INITIAL_RELEASES,
  INITIAL_SECURITY_ALERTS,
  INITIAL_WEBSITES,
  MASTER_VERSION,
  TRAFFIC_DATA_24H,
  TRAFFIC_DATA_7D,
  UPTIME_BARS_60D,
} from '../data/mockData';
import type { AdminUser, DbEngine, NavSection, PlanTier, RegionCode, Website } from '../types';

const NAV_PILLS: Array<{ id: NavSection; label: string; icon: React.ReactNode }> = [
  { id: 'overview', label: 'Dashboard', icon: <LayoutGrid className="h-3.5 w-3.5" /> },
  { id: 'websites', label: 'Websites', icon: <Globe className="h-3.5 w-3.5" /> },
  { id: 'databases', label: 'Databases', icon: <Database className="h-3.5 w-3.5" /> },
  { id: 'versions', label: 'Versions', icon: <GitBranch className="h-3.5 w-3.5" /> },
  { id: 'migrations', label: 'Migrations', icon: <Layers className="h-3.5 w-3.5" /> },
  { id: 'security', label: 'Security', icon: <ShieldCheck className="h-3.5 w-3.5" /> },
  { id: 'monitoring', label: 'Monitoring', icon: <Activity className="h-3.5 w-3.5" /> },
  { id: 'settings', label: 'Settings', icon: <Settings className="h-3.5 w-3.5" /> },
];

const MONTHLY_CAPS = [
  { m: 'Jan', v: 42 },
  { m: 'Feb', v: 48 },
  { m: 'Mar', v: 39 },
  { m: 'Apr', v: 58 },
  { m: 'May', v: 52 },
  { m: 'Jun', v: 64 },
  { m: 'Jul', v: 88, active: true, tag: '76.3k' },
  { m: 'Aug', v: 62 },
  { m: 'Sep', v: 55 },
  { m: 'Oct', v: 70 },
  { m: 'Nov', v: 66 },
  { m: 'Dec', v: 74 },
];

const CASHFLOW_6M = [
  { m: 'Jul', req: 185, err: 42 },
  { m: 'Aug', req: 210, err: 38 },
  { m: 'Sep', req: 198, err: 51 },
  { m: 'Oct', req: 242, err: 34 },
  { m: 'Nov', req: 268, err: 46 },
  { m: 'Dec', req: 294, err: 31 },
];

const CASHFLOW_12M = [
  { m: 'Jan', req: 120, err: 28 },
  { m: 'Feb', req: 135, err: 32 },
  { m: 'Mar', req: 148, err: 25 },
  { m: 'Apr', req: 162, err: 30 },
  { m: 'May', req: 175, err: 41 },
  { m: 'Jun', req: 190, err: 36 },
  ...CASHFLOW_6M,
];

// Deterministic 52x7 activity heatmap matrix (0..4 intensity)
const HEATMAP_52 = Array.from({ length: 7 }, (_, r) =>
  Array.from({ length: 52 }, (_, c) => ((r * 7 + c * 13 + (c % 5) * 3) % 11 === 0 ? 4 : (r + c * 3) % 7 === 0 ? 3 : (r * 3 + c) % 5 === 0 ? 2 : (r + c) % 3 === 0 ? 1 : 0))
);

const heatBg = (lvl: number) =>
  lvl === 4 ? '#EA632C' : lvl === 3 ? '#F4956B' : lvl === 2 ? '#F9C7AE' : lvl === 1 ? '#ECECEE' : '#F4F4F5';

const RBAC_INIT = [
  { role: 'Owner', perms: [true, true, true, true, true, true] },
  { role: 'Principal Admin', perms: [true, true, true, true, false, true] },
  { role: 'DevOps Admin', perms: [true, true, true, true, false, false] },
  { role: 'Auditor', perms: [true, false, false, false, false, true] },
];
const PERM_COLS = ['View Fleet', 'Add/Delete Sites', 'DB Restore', 'Deploy/Migrate', 'Admins', 'Audit Logs'];

export default function AiDashboardV2() {
  const [active, setActive] = useState<NavSection>('overview');
  const [overviewTab, setOverviewTab] = useState<'overview' | 'traffic' | 'alerts' | 'reports'>('overview');
  const [hideTotal, setHideTotal] = useState(false);
  const [rangeFlow, setRangeFlow] = useState<'6M' | '12M'>('6M');
  const [quickBatch, setQuickBatch] = useState<number>(10);
  const [autoRollback, setAutoRollback] = useState(true);

  const [websites, setWebsites] = useState<Website[]>(INITIAL_WEBSITES);
  const [backups, setBackups] = useState(INITIAL_BACKUPS);
  const [releases, setReleases] = useState(INITIAL_RELEASES);
  const [migrations, setMigrations] = useState(INITIAL_MIGRATIONS);
  const [admins, setAdmins] = useState<AdminUser[]>(INITIAL_ADMINS);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);
  const [alerts, setAlerts] = useState(INITIAL_SECURITY_ALERTS);
  const [jobs, setJobs] = useState(INITIAL_FAILED_JOBS);
  const [logStream, setLogStream] = useState(INITIAL_LOG_STREAM);
  const [flags, setFlags] = useState(INITIAL_FEATURE_FLAGS);
  const [rbac, setRbac] = useState(RBAC_INIT);

  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState('all');
  const [logLevel, setLogLevel] = useState<'ALL' | 'INFO' | 'WARN' | 'ERROR'>('ALL');
  const [addOpen, setAddOpen] = useState(false);
  const [editSite, setEditSite] = useState<Website | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Add site form
  const [formName, setFormName] = useState('');
  const [formDomain, setFormDomain] = useState('');
  const [formRegion, setFormRegion] = useState<RegionCode>('us-east-1');
  const [formPlan, setFormPlan] = useState<PlanTier>('Growth');
  const [formEngine, setFormEngine] = useState<DbEngine>('PostgreSQL 16');

  // Edit site form
  const [editName, setEditName] = useState('');
  const [editOwner, setEditOwner] = useState('');

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const addAudit = (action: string, target: string) => {
    setAuditLogs((prev) => [
      {
        id: `aud-${Date.now()}`,
        actor: 'Hassan Raza',
        role: 'Owner',
        action,
        target,
        ip: '103.217.176.42',
        timestamp: 'Just now',
        severity: 'info',
      },
      ...prev,
    ]);
  };

  const stats = useMemo(() => {
    const total = websites.length;
    const activeCount = websites.filter((w) => w.status === 'active').length;
    const inactiveCount = total - activeCount;
    const healthyDbs = websites.filter((w) => w.dbHealth === 'healthy').length;
    const criticalDbs = websites.filter((w) => w.dbHealth === 'critical').length;
    const synced = websites.filter((w) => w.version === MASTER_VERSION).length;
    const errors24h = websites.reduce((s, w) => s + w.errors24h, 0);
    const storageGb = Math.round(websites.reduce((s, w) => s + w.dbStorageGb, 0));
    const quotaGb = Math.round(websites.reduce((s, w) => s + w.dbQuotaGb, 0));
    const avgLatency = Math.round(
      websites.filter((w) => w.status === 'active').reduce((s, w) => s + w.latencyMs, 0) /
        Math.max(1, activeCount)
    );
    return { total, activeCount, inactiveCount, healthyDbs, criticalDbs, synced, errors24h, storageGb, quotaGb, avgLatency };
  }, [websites]);

  const regionSplit = useMemo(() => {
    const denom = Math.max(1, websites.length);
    const make = (name: RegionCode, color: string) => {
      const value = websites.filter((w) => w.region === name).length;
      return { name, value, color, pct: Math.round((value / denom) * 100) };
    };
    return [
      make('us-east-1', '#EA632C'),
      make('eu-central-1', '#181818'),
      make('ap-south-1', '#3B78F6'),
      make('me-central-1', '#2EA77B'),
    ];
  }, [websites]);

  const latestMig = migrations[0];
  const migFailed = latestMig?.results.filter((r) => r.status === 'failed').length || 0;
  const migDone = latestMig?.results.filter((r) => r.status === 'completed').length || 0;

  const activePct = Math.round((stats.activeCount / Math.max(1, stats.total)) * 100);
  const dbPct = Math.round((stats.healthyDbs / Math.max(1, stats.total)) * 100);
  const migPct = Math.round((migDone / Math.max(1, latestMig?.results.length || stats.total)) * 100);
  const overallPct = Math.round((activePct + dbPct + migPct) / 3);

  const filteredSites = useMemo(
    () =>
      websites.filter((w) => {
        const q = search.toLowerCase();
        const mq = !q || w.name.toLowerCase().includes(q) || w.domain.toLowerCase().includes(q) || w.dbName.toLowerCase().includes(q);
        const mr = regionFilter === 'all' || w.region === regionFilter;
        return mq && mr;
      }),
    [websites, search, regionFilter]
  );

  const handleAddSite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formDomain.trim()) return;
    const slug = formName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const domain = formDomain.trim().toLowerCase();
    setWebsites((prev) => [
      {
        id: `site-${Date.now()}`,
        name: formName.trim(),
        slug,
        domain,
        domainVerified: true,
        status: 'active',
        version: MASTER_VERSION,
        region: formRegion,
        plan: formPlan,
        uptime: 100,
        latencyMs: 27,
        requests24h: 120,
        errors24h: 0,
        ownerEmail: `admin@${domain}`,
        createdAt: '2026-12-28',
        lastDeployedAt: 'Just now',
        dbName: `mcf_${slug.slice(0, 14)}_${prev.length + 1}`,
        dbEngine: formEngine,
        dbHealth: 'healthy',
        dbConnections: 5,
        dbMaxConnections: formPlan === 'Enterprise' ? 200 : 100,
        dbStorageGb: 0.4,
        dbQuotaGb: formPlan === 'Enterprise' ? 100 : 40,
        dbLatencyMs: 3,
        lastBackupAt: 'Scheduled',
        backupCount: 0,
      },
      ...prev,
    ]);
    addAudit('site.provision', domain);
    setFormName('');
    setFormDomain('');
    setAddOpen(false);
    notify(`Provisioned ${formName.trim()} & isolated DB`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editSite || !editName.trim()) return;
    setWebsites((prev) =>
      prev.map((w) =>
        w.id === editSite.id ? { ...w, name: editName.trim(), ownerEmail: editOwner.trim() || w.ownerEmail } : w
      )
    );
    addAudit('site.update_details', editName.trim());
    setEditSite(null);
    notify('Website details updated');
  };

  const handleRetryMigration = (migId: string) => {
    setMigrations((prev) =>
      prev.map((m) =>
        m.id !== migId
          ? m
          : {
              ...m,
              results: m.results.map((r) =>
                r.status === 'failed' ? { ...r, status: 'completed', durationMs: 612, errorMessage: undefined } : r
              ),
            }
      )
    );
    addAudit('migration.retry_all', migId);
    notify('All failed migrations resolved');
  };

  const filteredLogs = useMemo(
    () => (logLevel === 'ALL' ? logStream : logStream.filter((l) => l.level === logLevel)),
    [logStream, logLevel]
  );

  const navigate = (sec: NavSection) => {
    setActive(sec);
    window.scrollTo({ top: 0 });
  };

  return (
    <div
      className="min-h-screen w-full bg-[#F5F5F7] pb-20 text-[#181818]"
      style={{ fontFamily: "'Inter', system-ui, -apple-system, sans-serif" }}
    >
      {/* FULL-WIDTH EDGE-TO-EDGE CONTAINER (Zero big side spaces!) */}
      <div className="w-full px-4 pt-4 sm:px-6 lg:px-7">
        {/* TOP HEADER BAR */}
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Orange Squircle Logo Mark + Bold Lowercase Wordmark */}
          <button
            type="button"
            onClick={() => navigate('overview')}
            className="flex items-center gap-2.5"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#F27441] to-[#DF4F1E] text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="text-[18px] font-semibold tracking-[-0.03em] text-[#181818]">
              contentflow
            </span>
          </button>

          {/* Center: Floating Horizontal Pill Nav Cluster */}
          <nav
            aria-label="Primary navigation"
            className="flex max-w-full items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0"
          >
            {NAV_PILLS.map((item) => {
              const isAct = active === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[12.5px] font-medium transition-all ${
                    isAct
                      ? 'bg-[#181818] text-white shadow-sm'
                      : 'border border-[#ECECEE] bg-white text-[#3F4146] hover:bg-[#EFEFEF]'
                  }`}
                >
                  <span className={isAct ? 'text-white' : 'text-[#7A7D85]'}>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Utility Icon Buttons + Avatar */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('security')}
              aria-label="Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#ECECEE] bg-white text-[#181818] hover:bg-[#EFEFEF]"
            >
              <Bell className="h-4 w-4" />
              {(migFailed > 0 || alerts.some((a) => !a.resolved)) && (
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#EA632C]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('settings')}
              aria-label="Settings"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ECECEE] bg-white text-[#181818] hover:bg-[#EFEFEF]"
            >
              <Settings className="h-4 w-4" />
            </button>
            <span className="hidden rounded-full border border-[#ECECEE] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#181818] sm:inline-flex">
              {MASTER_VERSION}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#181818] text-[11px] font-semibold text-white">
              HR
            </div>
          </div>
        </header>

        {/* ===================== OVERVIEW ===================== */}
        {active === 'overview' && (
          <div className="space-y-4">
            {/* Page Header Row */}
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.025em] text-[#181818] sm:text-[32px]">
                  Platform Overview
                </h1>
                <p className="mt-0.5 text-[13px] text-[#7A7D85]">
                  Unified Super Admin control for {stats.total} multi-tenant websites, isolated DBs & releases.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ECECEE] bg-white px-3.5 py-2 text-xs font-medium text-[#181818]">
                  This Month
                </span>
              </div>
            </div>

            {/* Connected Secondary Folder-Tab Bar + Live Update Indicator */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: 'overview', label: 'Overview' },
                    { id: 'traffic', label: 'Traffic' },
                    { id: 'alerts', label: `Alerts (${migFailed + stats.criticalDbs})` },
                    { id: 'reports', label: 'Reports' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setOverviewTab(t.id)}
                    className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                      overviewTab === t.id
                        ? 'border border-[#ECECEE] bg-white text-[#181818] shadow-sm'
                        : 'bg-[#ECECED] text-[#5E6068] hover:text-[#181818]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#181818]">
                <Radio className="h-3.5 w-3.5 text-[#EA632C]" />
                <span>Live Update</span>
              </div>
            </div>

            {/* ROW 1 — Hero Bento (~47% / 53% split) */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              {/* LEFT STACK (col-span-6) */}
              <div className="space-y-4 xl:col-span-6">
                {/* Total Websites Hero Card (with subtle dot-matrix graphic + 3 pill CTAs) */}
                <div className="relative overflow-hidden rounded-[22px] border border-[#ECECEE] bg-white p-6">
                  {/* Subtle right pixel-dot matrix */}
                  <div className="pointer-events-none absolute bottom-4 right-5 hidden grid-cols-6 gap-1.5 opacity-60 sm:grid">
                    {Array.from({ length: 24 }).map((_, i) => (
                      <span
                        key={i}
                        className="h-2.5 w-2.5 rounded-[3px]"
                        style={{
                          backgroundColor:
                            i % 7 === 0 || i > 17 ? '#F6B497' : i % 3 === 0 ? '#ECECEE' : '#F4F4F5',
                        }}
                      />
                    ))}
                  </div>

                  <div className="relative flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF1EB] text-[#EA632C]">
                        <Globe className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="text-[13px] font-medium text-[#181818]">Total Websites</div>
                        <div className="text-[11px] text-[#7A7D85]">{stats.activeCount} active · {stats.inactiveCount} inactive</div>
                      </div>
                    </div>
                    <span className="rounded-full border border-[#ECECEE] bg-[#F6F6F7] px-3 py-1 font-mono text-[11px] font-medium text-[#181818]">
                      4 regions
                    </span>
                  </div>

                  <div className="relative mt-5 flex items-center gap-3">
                    <div className="text-[40px] font-semibold leading-none tracking-[-0.03em] text-[#181818] tabular-nums">
                      {hideTotal ? '••' : stats.total}
                    </div>
                    <button
                      type="button"
                      aria-label="Toggle visibility"
                      onClick={() => setHideTotal((v) => !v)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F2F2F3] text-[#5E6068] hover:text-[#181818]"
                    >
                      {hideTotal ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    </button>
                  </div>

                  <div className="relative mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#F2F2F3] px-2.5 py-1 text-[11px]">
                    <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#EA632C] text-[9px] text-white">
                      ↑
                    </span>
                    <span className="font-semibold text-[#EA632C]">{activePct}%</span>
                    <span className="text-[#7A7D85]">active fleet rate</span>
                  </div>

                  <div className="relative mt-5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setAddOpen(true)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#181818] px-4 text-xs font-medium text-white hover:bg-[#2E2E2E]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Website
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('migrations')}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#EFEFEF] px-4 text-xs font-medium text-[#181818] hover:bg-[#E4E4E6]"
                    >
                      Run Migration
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('versions')}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#EFEFEF] px-4 text-xs font-medium text-[#181818] hover:bg-[#E4E4E6]"
                    >
                      Deploy Release
                    </button>
                  </div>
                </div>

                {/* Earning Overview Style — 12-Month Top-Cap Fade Bar Chart */}
                <div className="rounded-[22px] border border-[#ECECEE] bg-white p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h2 className="text-[15.5px] font-semibold text-[#181818]">Deployment Overview</h2>
                      <p className="text-[11.5px] text-[#7A7D85]">Monthly rollouts & synced content volume</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('versions')}
                      className="text-xs font-medium text-[#EA632C] hover:underline"
                    >
                      View all →
                    </button>
                  </div>

                  <div className="grid grid-cols-12 items-end gap-2 pt-4">
                    {MONTHLY_CAPS.map((bar) => (
                      <div key={bar.m} className="flex flex-col items-center gap-2">
                        <div className="relative flex h-[140px] w-full flex-col items-center justify-end">
                          {bar.active && (
                            <span className="mb-1 font-mono text-[10px] font-semibold text-[#EA632C]">
                              {bar.tag}
                            </span>
                          )}
                          <div
                            className="w-full max-w-[30px] overflow-hidden rounded-t-[4px]"
                            style={{
                              height: `${bar.v}%`,
                              background: bar.active
                                ? 'linear-gradient(180deg, rgba(234,99,44,0.34) 0%, rgba(234,99,44,0.03) 100%)'
                                : 'linear-gradient(180deg, rgba(24,24,24,0.08) 0%, rgba(24,24,24,0.01) 100%)',
                              borderTop: bar.active ? '3px solid #EA632C' : '3px solid #D4D4D8',
                            }}
                          />
                        </div>
                        <span
                          className={`text-[10.5px] ${
                            bar.active ? 'font-semibold text-[#181818]' : 'text-[#8E9299]'
                          }`}
                        >
                          {bar.m}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* RIGHT STACK (col-span-6) */}
              <div className="space-y-4 xl:col-span-6">
                {/* Sub-row A: 2 KPI Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-[22px] border border-[#ECECEE] bg-white p-5">
                    <div className="text-xs font-medium text-[#7A7D85]">Total Requests (30d)</div>
                    <div className="mt-2 text-[26px] font-semibold tracking-[-0.025em] text-[#181818] tabular-nums">
                      2,581,420
                    </div>
                    <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#F2F2F3] px-2.5 py-1 text-[11px]">
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#EA632C] text-[9px] text-white">
                        ↑
                      </span>
                      <span className="font-semibold text-[#EA632C]">+18.4%</span>
                      <span className="text-[#7A7D85]">vs last month</span>
                    </div>
                  </div>

                  <div className="rounded-[22px] border border-[#ECECEE] bg-white p-5">
                    <div className="text-xs font-medium text-[#7A7D85]">Active Errors (24h)</div>
                    <div className="mt-2 text-[26px] font-semibold tracking-[-0.025em] text-[#181818] tabular-nums">
                      {stats.errors24h}
                    </div>
                    <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#F2F2F3] px-2.5 py-1 text-[11px]">
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#DC4C4C] text-[9px] text-white">
                        ↓
                      </span>
                      <span className="font-semibold text-[#DC4C4C]">-5.3%</span>
                      <span className="text-[#7A7D85]">vs last week</span>
                    </div>
                  </div>
                </div>

                {/* Sub-row B: Segmented KPI Card + Signature Burnt-Orange Gradient Card */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col justify-between rounded-[22px] border border-[#ECECEE] bg-white p-5">
                    <div>
                      <div className="text-xs font-medium text-[#7A7D85]">Healthy Databases</div>
                      <div className="mt-2 text-[26px] font-semibold tracking-[-0.025em] text-[#181818] tabular-nums">
                        {stats.healthyDbs} / {stats.total}
                      </div>
                    </div>
                    <div className="mt-4">
                      <div className="grid grid-cols-3 gap-1.5">
                        <div>
                          <div className="mb-1 text-[10px] text-[#7A7D85]">Active {activePct}%</div>
                          <div className="h-2 rounded-full bg-[#181818]" />
                        </div>
                        <div>
                          <div className="mb-1 inline-flex rounded-full bg-[#FFF1EB] px-1.5 text-[10px] font-semibold text-[#EA632C]">
                            DB {dbPct}%
                          </div>
                          <div className="h-2 rounded-full bg-[#EA632C]" />
                        </div>
                        <div>
                          <div className="mb-1 text-[10px] text-[#7A7D85]">Mig {migPct}%</div>
                          <div className="h-2 rounded-full bg-[#2EA77B]" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* SIGNATURE BURNT-ORANGE GRADIENT ANCHOR CARD */}
                  <div
                    className="relative flex flex-col justify-between overflow-hidden rounded-[22px] p-5 text-white"
                    style={{
                      background: 'linear-gradient(180deg, #F27441 0%, #DF4F1E 100%)',
                    }}
                  >
                    {/* Tilted decorative report chips */}
                    <div className="pointer-events-none absolute -right-4 top-2 h-16 w-24 rotate-12 rounded-xl border border-white/30 bg-white/20 p-2 backdrop-blur-sm">
                      <div className="text-[9px] font-medium text-white/90">{MASTER_VERSION}</div>
                      <div className="mt-1.5 h-1.5 w-12 rounded bg-white/60" />
                    </div>
                    <div>
                      <div className="text-[11px] font-medium text-white/85">Master Report</div>
                      <div className="mt-1 text-[17px] font-semibold">Release Overview</div>
                    </div>
                    <div className="mt-5 grid grid-cols-3 divide-x divide-white/25 text-center">
                      <div>
                        <div className="text-[10px] text-white/75">Synced</div>
                        <div className="mt-0.5 text-base font-semibold tabular-nums">{stats.synced}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-white/75">Pending</div>
                        <div className="mt-0.5 text-base font-semibold tabular-nums">{stats.total - stats.synced}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-white/75">Total</div>
                        <div className="mt-0.5 text-base font-semibold tabular-nums">{stats.total}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sub-row C: SIGNATURE DARK CHARCOAL ANCHOR CARD (Infrastructure Goals) */}
                <div className="rounded-[22px] bg-[#181818] p-5 text-white">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#181818]">
                        <Layers className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="text-sm font-semibold">Infrastructure Targets</div>
                        <div className="text-[11px] text-white/55">Real-time fleet SLA goals</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('migrations')}
                      className="rounded-full bg-white px-3.5 py-1.5 text-[11px] font-semibold text-[#181818] hover:bg-[#EFEFEF]"
                    >
                      + Run Check
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {[
                      { label: 'Active Websites Target', val: `${stats.activeCount}/${stats.total}`, pct: activePct },
                      { label: 'Isolated DB Health', val: `${stats.healthyDbs}/${stats.total}`, pct: dbPct },
                      { label: 'Latest Schema Migration', val: `${migDone}/${latestMig?.results.length || stats.total}`, pct: migPct },
                    ].map((g) => (
                      <div key={g.label} className="rounded-2xl bg-[#262626] px-4 py-3">
                        <div className="mb-2 flex items-center justify-between text-xs">
                          <span className="font-medium text-white">{g.label}</span>
                          <span className="font-mono text-[11px] text-white/75">
                            {g.val} · <span className="text-[#F27441]">{g.pct}%</span>
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-1.5 rounded-full bg-[#EA632C]"
                            style={{ width: `${g.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION DIVIDER */}
            <div className="flex items-center gap-3 pt-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#7A7D85]">
                Insights & Activity
              </span>
              <span className="h-px flex-1 bg-[#E4E4E7]" />
            </div>

            {/* ROW 2 — 2fr / 1fr / 1fr */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              {/* Traffic & Error Area Chart */}
              <div className="rounded-[22px] border border-[#ECECEE] bg-white p-6 xl:col-span-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-[15.5px] font-semibold text-[#181818]">Traffic Flow</h2>
                    <div className="mt-1 flex items-center gap-3 text-[11px] text-[#7A7D85]">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#EA632C]" /> Requests (k)
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#181818]" /> Errors
                      </span>
                    </div>
                  </div>
                  <div className="inline-flex rounded-full bg-[#F2F2F3] p-0.5">
                    {(['6M', '12M'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRangeFlow(r)}
                        className={`rounded-full px-3 py-1 text-[11px] font-medium ${
                          rangeFlow === r ? 'bg-white text-[#181818] shadow-sm' : 'text-[#7A7D85]'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-4 grid grid-cols-3 gap-3">
                  <div>
                    <div className="text-[10.5px] text-[#7A7D85]">Requests</div>
                    <div className="text-base font-semibold text-[#181818] tabular-nums">1.42M</div>
                  </div>
                  <div>
                    <div className="text-[10.5px] text-[#7A7D85]">Errors</div>
                    <div className="text-base font-semibold text-[#181818] tabular-nums">{stats.errors24h}</div>
                  </div>
                  <div>
                    <div className="text-[10.5px] text-[#7A7D85]">Net Healthy</div>
                    <div className="text-base font-semibold text-[#2EA77B] tabular-nums">99.98%</div>
                  </div>
                </div>

                <div className="h-[200px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={rangeFlow === '6M' ? CASHFLOW_6M : CASHFLOW_12M}
                      margin={{ top: 6, right: 8, left: -24, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="aiOrangeArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#EA632C" stopOpacity={0.22} />
                          <stop offset="100%" stopColor="#EA632C" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EFEFF1" vertical={false} />
                      <XAxis dataKey="m" stroke="#8E9299" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="#8E9299" fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FFFFFF',
                          borderColor: '#ECECEE',
                          borderRadius: '14px',
                          fontSize: '12px',
                        }}
                      />
                      <Area type="monotone" dataKey="req" stroke="#EA632C" strokeWidth={2.2} fill="url(#aiOrangeArea)" isAnimationActive={false} />
                      <Area type="monotone" dataKey="err" stroke="#181818" strokeWidth={1.8} fill="none" isAnimationActive={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Region Donut Card */}
              <div className="flex flex-col justify-between rounded-[22px] border border-[#ECECEE] bg-white p-6 xl:col-span-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-[15.5px] font-semibold text-[#181818]">Region Split</h2>
                  <button type="button" onClick={() => navigate('websites')} className="text-xs font-medium text-[#EA632C]">
                    Manage →
                  </button>
                </div>
                <div className="relative mx-auto my-3 h-[140px] w-[140px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={regionSplit}
                        dataKey="value"
                        cx="50%"
                        cy="50%"
                        innerRadius={44}
                        outerRadius={64}
                        paddingAngle={3}
                        stroke="none"
                        isAnimationActive={false}
                      >
                        {regionSplit.map((r, i) => (
                          <Cell key={i} fill={r.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[9.5px] text-[#7A7D85]">Total</span>
                    <span className="text-lg font-semibold leading-none text-[#181818]">{stats.total}</span>
                    <span className="text-[9.5px] text-[#7A7D85]">websites</span>
                  </div>
                </div>
                <div className="space-y-2 text-xs">
                  {regionSplit.map((r) => (
                    <div key={r.name} className="flex items-center justify-between">
                      <span className="flex items-center gap-2 font-mono text-[11px] text-[#3F4146]">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: r.color }} />
                        {r.name}
                      </span>
                      <span className="font-mono font-medium text-[#181818]">
                        {r.value} <span className="text-[#8E9299]">({r.pct}%)</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Deploy Card (Quick Transfer equivalent) */}
              <div className="flex flex-col justify-between rounded-[22px] border border-[#ECECEE] bg-white p-6 xl:col-span-3">
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-[15.5px] font-semibold text-[#181818]">Quick Rollout</h2>
                    <span className="rounded-full bg-[#F2F2F3] px-2 py-0.5 font-mono text-[10px] text-[#5E6068]">
                      {MASTER_VERSION}
                    </span>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    {['AD', 'NC', 'OG', 'CP', 'PT'].map((init, i) => (
                      <span
                        key={init}
                        className={`flex h-9 w-9 items-center justify-center rounded-full text-[11px] font-semibold ${
                          i === 0
                            ? 'bg-[#EA632C] text-white ring-2 ring-[#EA632C]/35 ring-offset-2'
                            : 'bg-[#F2F2F3] text-[#181818]'
                        }`}
                      >
                        {init}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 text-[11px] text-[#7A7D85]">Canary batch size</div>
                  <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                    {[5, 10, 25, 50].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setQuickBatch(n)}
                        className={`rounded-full py-1.5 font-mono text-[11px] font-medium ${
                          quickBatch === n ? 'bg-[#181818] text-white' : 'bg-[#F2F2F3] text-[#5E6068]'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#F5F5F7] px-3.5 py-2.5 text-xs">
                    <span className="text-[#3F4146]">Auto-rollback</span>
                    <button
                      type="button"
                      onClick={() => setAutoRollback((v) => !v)}
                      className={`relative h-5 w-9 rounded-full transition-colors ${
                        autoRollback ? 'bg-[#EA632C]' : 'bg-[#D4D4D8]'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${
                          autoRollback ? 'left-[18px]' : 'left-0.5'
                        }`}
                      />
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => notify(`Canary rollout queued for ${quickBatch} websites`)}
                  className="mt-4 h-10 w-full rounded-full bg-[#181818] text-xs font-medium text-white hover:bg-[#2E2E2E]"
                >
                  Deploy to {quickBatch} sites
                </button>
              </div>
            </div>

            {/* ROW 3 — Recent Audit (2fr) + Pending Actions (1fr) + Health Gauge (1fr) */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              <div className="rounded-[22px] border border-[#ECECEE] bg-white p-6 xl:col-span-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-[15.5px] font-semibold text-[#181818]">Recent Audit Activity</h2>
                  <button type="button" onClick={() => navigate('security')} className="text-xs font-medium text-[#EA632C]">
                    View all →
                  </button>
                </div>
                <div className="divide-y divide-[#F0F0F2]">
                  {auditLogs.slice(0, 6).map((log, i) => (
                    <div key={log.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            i === 0
                              ? 'bg-[#181818] text-white'
                              : log.severity === 'critical'
                              ? 'bg-[#FDEBEC] text-[#DC4C4C]'
                              : 'bg-[#F5F5F7] text-[#181818]'
                          }`}
                        >
                          {log.severity === 'critical' ? <ShieldAlert className="h-4 w-4" /> : <Activity className="h-4 w-4" />}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate font-medium text-[#181818]">{log.action}</div>
                          <div className="truncate font-mono text-[10.5px] text-[#7A7D85]">{log.target}</div>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="inline-flex items-center gap-1.5 text-[11px] text-[#3F4146]">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              log.severity === 'critical' ? 'bg-[#DC4C4C]' : log.severity === 'warning' ? 'bg-[#EAB308]' : 'bg-[#2EA77B]'
                            }`}
                          />
                          {log.actor}
                        </div>
                        <div className="font-mono text-[10px] text-[#8E9299]">{log.timestamp}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pending Migrations / Jobs */}
              <div className="rounded-[22px] border border-[#ECECEE] bg-white p-6 xl:col-span-3">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-[15.5px] font-semibold text-[#181818]">Queue & Alerts</h2>
                  <span className="rounded-full bg-[#E6F5EF] px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-[#2EA77B]">
                    {migFailed} open
                  </span>
                </div>
                <div className="space-y-3">
                  {jobs.map((j) => (
                    <div key={j.id} className="flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <div className="truncate font-medium text-[#181818]">{j.jobName}</div>
                        <div className="truncate text-[10.5px] text-[#7A7D85]">{j.siteName}</div>
                      </div>
                      {j.status === 'failed' ? (
                        <button
                          type="button"
                          onClick={() => {
                            setJobs((prev) => prev.map((x) => (x.id === j.id ? { ...x, status: 'resolved' } : x)));
                            notify(`Retried ${j.jobName}`);
                          }}
                          className="shrink-0 rounded-full bg-[#181818] px-3 py-1 text-[10.5px] font-medium text-white"
                        >
                          Retry
                        </button>
                      ) : (
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E6F5EF] text-[#2EA77B]">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                  ))}
                  {latestMig && migFailed > 0 && (
                    <button
                      type="button"
                      onClick={() => handleRetryMigration(latestMig.id)}
                      className="mt-2 w-full rounded-full bg-[#FFF1EB] py-2 text-xs font-medium text-[#EA632C] hover:bg-[#EA632C] hover:text-white"
                    >
                      Retry {migFailed} failed migrations
                    </button>
                  )}
                </div>
              </div>

              {/* System Health Gauge */}
              <div className="rounded-[22px] border border-[#ECECEE] bg-white p-6 xl:col-span-3">
                <h2 className="text-[15.5px] font-semibold text-[#181818]">System Health</h2>
                <div className="relative mx-auto my-3 h-[126px] w-[126px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { v: overallPct, c: '#EA632C' },
                          { v: Math.max(0, 100 - overallPct), c: '#F2F2F3' },
                        ]}
                        dataKey="v"
                        innerRadius={44}
                        outerRadius={56}
                        startAngle={90}
                        endAngle={-270}
                        stroke="none"
                        cornerRadius={6}
                        isAnimationActive={false}
                      >
                        <Cell fill="#EA632C" />
                        <Cell fill="#F2F2F3" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[9.5px] text-[#7A7D85]">Score</span>
                    <span className="text-xl font-semibold leading-none text-[#181818]">{overallPct}%</span>
                  </div>
                </div>
                <div className="space-y-2 text-[11px]">
                  {[
                    { label: 'Active Sites', pct: activePct, color: '#2EA77B' },
                    { label: 'DB Health', pct: dbPct, color: '#EA632C' },
                    { label: 'Migrations', pct: migPct, color: migFailed > 0 ? '#EAB308' : '#2EA77B' },
                    { label: 'Storage Cap', pct: Math.min(100, Math.round((stats.storageGb / Math.max(1, stats.quotaGb)) * 100)), color: '#DC4C4C' },
                  ].map((b) => (
                    <div key={b.label}>
                      <div className="mb-1 flex justify-between text-[#5E6068]">
                        <span>{b.label}</span>
                        <span className="font-mono text-[#181818]">{b.pct}%</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-[#F2F2F3]">
                        <div className="h-1.5 rounded-full" style={{ width: `${b.pct}%`, backgroundColor: b.color }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ROW 4 — FULL-WIDTH 52×7 ORANGE ACTIVITY HEATMAP */}
            <div className="rounded-[22px] border border-[#ECECEE] bg-white p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[15.5px] font-semibold text-[#181818]">Platform Activity</h2>
                  <p className="text-[11.5px] text-[#7A7D85]">Deployments, backups, and migration events over 52 weeks</p>
                </div>
                <div className="flex items-center gap-4 text-[11px] text-[#7A7D85]">
                  <span>Daily avg: <strong className="font-mono text-[#181818]">48 sites</strong></span>
                  <span>Uptime: <strong className="font-mono text-[#2EA77B]">99.98%</strong></span>
                  <span className="inline-flex items-center gap-1">
                    Less
                    {[0, 1, 2, 3, 4].map((l) => (
                      <span key={l} className="h-2.5 w-2.5 rounded-[3px]" style={{ backgroundColor: heatBg(l) }} />
                    ))}
                    More
                  </span>
                </div>
              </div>
              <div className="overflow-x-auto">
                <div className="min-w-[680px] space-y-1">
                  {HEATMAP_52.map((row, ri) => (
                    <div key={ri} className="grid grid-cols-[repeat(52,minmax(0,1fr))] gap-1">
                      {row.map((val, ci) => (
                        <div
                          key={ci}
                          className="aspect-square rounded-[3px]"
                          style={{ backgroundColor: heatBg(val) }}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================== WEBSITES ===================== */}
        {active === 'websites' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-semibold text-[#181818]">Website Management</h1>
                <p className="text-xs text-[#7A7D85]">{websites.length} multi-tenant websites · add, edit, delete, connect domains & toggle status.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8E9299]" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search sites or domains..."
                    className="h-9 rounded-full border border-[#ECECEE] bg-white pl-8 pr-4 text-xs outline-none focus:border-[#EA632C]"
                  />
                </div>
                <select
                  value={regionFilter}
                  onChange={(e) => setRegionFilter(e.target.value)}
                  className="h-9 rounded-full border border-[#ECECEE] bg-white px-4 text-xs outline-none"
                >
                  <option value="all">All Regions</option>
                  <option value="us-east-1">us-east-1</option>
                  <option value="eu-central-1">eu-central-1</option>
                  <option value="ap-south-1">ap-south-1</option>
                  <option value="me-central-1">me-central-1</option>
                </select>
                <button
                  type="button"
                  onClick={() => setAddOpen(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#181818] px-4 text-xs font-medium text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Website
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-[22px] border border-[#ECECEE] bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#ECECEE] bg-[#F8F8FA] text-[10.5px] uppercase tracking-wider text-[#7A7D85]">
                    <tr>
                      <th className="px-5 py-3">Website</th>
                      <th className="px-4 py-3">Domain</th>
                      <th className="px-4 py-3">Region / Plan</th>
                      <th className="px-4 py-3">Version</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F0F2]">
                    {filteredSites.map((s) => (
                      <tr key={s.id} className="hover:bg-[#FAFAFB]">
                        <td className="px-5 py-3">
                          <div className="font-medium text-[#181818]">{s.name}</div>
                          <div className="font-mono text-[10px] text-[#8E9299]">{s.dbName}</div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-[#5E6068]">{s.domain}</td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <div className="font-mono text-[11px] text-[#3F4146]">{s.region}</div>
                          <div className="text-[10px] text-[#8E9299]">{s.plan}</div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-[#EA632C]">{s.version}</td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <button
                            type="button"
                            onClick={() => {
                              setWebsites((prev) =>
                                prev.map((w) => (w.id === s.id ? { ...w, status: w.status === 'active' ? 'inactive' : 'active' } : w))
                              );
                              notify(`Toggled ${s.name}`);
                            }}
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                              s.status === 'active' ? 'bg-[#E6F5EF] text-[#2EA77B]' : 'bg-[#F2F2F3] text-[#5E6068]'
                            }`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${s.status === 'active' ? 'bg-[#2EA77B]' : 'bg-[#8E9299]'}`} />
                            {s.status}
                          </button>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setEditSite(s);
                              setEditName(s.name);
                              setEditOwner(s.ownerEmail);
                            }}
                            className="mr-1.5 rounded-full bg-[#F2F2F3] px-3 py-1 text-[11px] font-medium text-[#181818] hover:bg-[#181818] hover:text-white"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setWebsites((prev) => prev.filter((w) => w.id !== s.id));
                              notify(`Deleted ${s.name}`);
                            }}
                            className="rounded-full p-1.5 text-[#8E9299] hover:bg-[#FDEBEC] hover:text-[#DC4C4C]"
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

        {/* ===================== DATABASES ===================== */}
        {active === 'databases' && (
          <div className="space-y-4">
            <h1 className="text-2xl font-semibold text-[#181818]">Database Management</h1>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {websites.slice(0, 12).map((s) => (
                <div key={s.id} className="rounded-[22px] border border-[#ECECEE] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-[#EA632C]">{s.dbName}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${
                        s.dbHealth === 'healthy' ? 'bg-[#E6F5EF] text-[#2EA77B]' : 'bg-[#FDEBEC] text-[#DC4C4C]'
                      }`}
                    >
                      {s.dbHealth}
                    </span>
                  </div>
                  <div className="mt-1 text-sm font-semibold text-[#181818]">{s.name}</div>
                  <div className="mt-3 flex justify-between font-mono text-[11px] text-[#7A7D85]">
                    <span>{s.dbEngine}</span>
                    <span>
                      {s.dbStorageGb}/{s.dbQuotaGb} GB
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#F2F2F3]">
                    <div
                      className="h-1.5 rounded-full bg-[#EA632C]"
                      style={{ width: `${Math.min(100, (s.dbStorageGb / s.dbQuotaGb) * 100)}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setBackups((prev) => [
                        {
                          id: `bkp-${Date.now().toString().slice(-3)}`,
                          siteId: s.id,
                          siteName: s.name,
                          dbName: s.dbName,
                          sizeMb: Math.round(s.dbStorageGb * 1024),
                          type: 'Manual',
                          createdAt: 'Just now',
                          status: 'verified',
                          region: s.region,
                        },
                        ...prev,
                      ]);
                      notify(`Snapshot created for ${s.dbName}`);
                    }}
                    className="mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#F5F5F7] py-2 text-[11px] font-medium text-[#181818] hover:bg-[#181818] hover:text-white"
                  >
                    <Archive className="h-3.5 w-3.5" /> Create Backup
                  </button>
                </div>
              ))}
            </div>
            <div className="rounded-[22px] border border-[#ECECEE] bg-white p-5">
              <div className="mb-3 text-sm font-semibold text-[#181818]">Verified Snapshots ({backups.length})</div>
              <div className="divide-y divide-[#F0F0F2] text-xs">
                {backups.slice(0, 6).map((b) => (
                  <div key={b.id} className="flex items-center justify-between py-2.5">
                    <span className="font-mono text-[#EA632C]">{b.id}</span>
                    <span className="text-[#181818]">{b.siteName}</span>
                    <span className="font-mono text-[#7A7D85]">{(b.sizeMb / 1024).toFixed(2)} GB</span>
                    <button
                      type="button"
                      onClick={() => notify(`Restore started for ${b.dbName}`)}
                      className="rounded-full bg-[#FFF1EB] px-3 py-1 text-[10.5px] font-medium text-[#EA632C]"
                    >
                      Restore
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===================== VERSIONS ===================== */}
        {active === 'versions' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-semibold text-[#181818]">Code & Version Management</h1>
              <button
                type="button"
                onClick={() => {
                  setWebsites((prev) => prev.map((w) => ({ ...w, version: MASTER_VERSION, lastDeployedAt: 'Just now' })));
                  setReleases((prev) => prev.map((r, i) => (i === 0 ? { ...r, sitesCount: websites.length } : r)));
                  notify(`All ${websites.length} websites updated to ${MASTER_VERSION}`);
                }}
                className="rounded-full bg-[#181818] px-4 py-2 text-xs font-medium text-white"
              >
                Sync All to {MASTER_VERSION}
              </button>
            </div>
            <div
              className="rounded-[22px] p-6 text-white"
              style={{ background: 'linear-gradient(135deg, #F27441 0%, #DF4F1E 100%)' }}
            >
              <div className="font-mono text-2xl font-semibold">{MASTER_VERSION}</div>
              <p className="mt-1 text-xs text-white/85">
                {stats.synced}/{stats.total} websites running Master Production
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {releases.map((rel) => (
                <div key={rel.id} className="rounded-[22px] border border-[#ECECEE] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-semibold text-[#EA632C]">{rel.version}</span>
                    <span className="rounded-full bg-[#F5F5F7] px-2.5 py-0.5 text-[10.5px] font-medium text-[#5E6068]">
                      {rel.channel}
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-medium text-[#181818]">{rel.title}</div>
                  <div className="mt-2 font-mono text-[10.5px] text-[#8E9299]">
                    commit {rel.commitHash} · {rel.sitesCount} sites
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================== MIGRATIONS ===================== */}
        {active === 'migrations' && (
          <div className="space-y-4">
            <h1 className="text-2xl font-semibold text-[#181818]">Database Migrations</h1>
            {migrations.map((mig) => {
              const failed = mig.results.filter((r) => r.status === 'failed').length;
              const done = mig.results.filter((r) => r.status === 'completed').length;
              return (
                <div key={mig.id} className="rounded-[22px] border border-[#ECECEE] bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-[#181818]">{mig.name}</div>
                      <div className="font-mono text-[11px] text-[#7A7D85]">
                        {mig.filename} · {done}/{mig.results.length} complete
                      </div>
                    </div>
                    {failed > 0 ? (
                      <button
                        type="button"
                        onClick={() => handleRetryMigration(mig.id)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#EA632C] px-4 py-1.5 text-xs font-medium text-white"
                      >
                        <RotateCw className="h-3.5 w-3.5" /> Retry Failed ({failed})
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F5EF] px-3 py-1 text-xs font-medium text-[#2EA77B]">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Complete
                      </span>
                    )}
                  </div>
                  <pre className="mt-4 overflow-x-auto rounded-2xl bg-[#181818] p-4 font-mono text-[11.5px] leading-relaxed text-[#F5F5F7]">
                    {mig.sqlPreview}
                  </pre>
                </div>
              );
            })}
          </div>
        )}

        {/* ===================== SECURITY ===================== */}
        {active === 'security' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-semibold text-[#181818]">Security & Audit</h1>
              <button
                type="button"
                onClick={() => {
                  setAdmins((prev) => [
                    ...prev,
                    {
                      id: `adm-${Date.now()}`,
                      name: 'New Admin',
                      email: `ops-${prev.length + 1}@contentflow.io`,
                      role: 'DevOps Admin',
                      mfaEnabled: true,
                      status: 'active',
                      lastLogin: 'Invite sent',
                      lastIp: '—',
                      location: 'Pending',
                      avatarInitials: 'NA',
                    },
                  ]);
                  notify('Super Admin invite sent');
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#181818] px-4 py-2 text-xs font-medium text-white"
              >
                <UserPlus className="h-3.5 w-3.5" /> Invite Admin
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {alerts.filter((a) => !a.resolved).map((a) => (
                <div key={a.id} className="rounded-[22px] border border-[#ECECEE] bg-white p-5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                      a.severity === 'high' ? 'bg-[#FDEBEC] text-[#DC4C4C]' : 'bg-[#FFF1EB] text-[#EA632C]'
                    }`}
                  >
                    {a.severity} risk
                  </span>
                  <div className="mt-2.5 text-xs font-semibold text-[#181818]">{a.title}</div>
                  <p className="mt-1 text-[11px] text-[#7A7D85]">{a.description}</p>
                  <button
                    type="button"
                    onClick={() => setAlerts((prev) => prev.map((x) => (x.id === a.id ? { ...x, resolved: true } : x)))}
                    className="mt-3 rounded-full bg-[#181818] px-3 py-1 text-[10.5px] font-medium text-white"
                  >
                    Acknowledge
                  </button>
                </div>
              ))}
            </div>
            <div className="overflow-hidden rounded-[22px] border border-[#ECECEE] bg-white p-5">
              <div className="mb-3 text-sm font-semibold text-[#181818]">Editable RBAC Permissions Matrix</div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#ECECEE] text-[10.5px] uppercase text-[#7A7D85]">
                    <tr>
                      <th className="py-2.5 pr-4">Role</th>
                      {PERM_COLS.map((c) => (
                        <th key={c} className="px-3 py-2.5 text-center">{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F0F2]">
                    {rbac.map((r, ri) => (
                      <tr key={r.role}>
                        <td className="py-2.5 pr-4 font-medium text-[#181818]">{r.role}</td>
                        {r.perms.map((ok, pi) => (
                          <td key={pi} className="px-3 py-2.5 text-center">
                            <button
                              type="button"
                              disabled={r.role === 'Owner'}
                              onClick={() =>
                                setRbac((prev) =>
                                  prev.map((row, idx) =>
                                    idx === ri ? { ...row, perms: row.perms.map((v, j) => (j === pi ? !v : v)) } : row
                                  )
                                )
                              }
                              className={`mx-auto inline-flex h-6 w-6 items-center justify-center rounded-lg border ${
                                ok ? 'border-[#2EA77B]/30 bg-[#E6F5EF] text-[#2EA77B]' : 'border-[#ECECEE] text-[#8E9299]'
                              }`}
                            >
                              {ok ? <Check className="h-3.5 w-3.5" /> : '—'}
                            </button>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="rounded-[22px] border border-[#ECECEE] bg-white p-5 space-y-2 text-xs">
              <div className="mb-1 text-sm font-semibold text-[#181818]">Super Admin Accounts ({admins.length})</div>
              {admins.map((a) => (
                <div key={a.id} className="flex items-center justify-between border-b border-[#F0F0F2] pb-2 last:border-0 last:pb-0">
                  <span className="font-medium text-[#181818]">{a.name}</span>
                  <span className="font-mono text-[#7A7D85]">{a.email}</span>
                  <span className="rounded-full bg-[#F5F5F7] px-2.5 py-0.5 text-[10.5px]">{a.role}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================== MONITORING ===================== */}
        {active === 'monitoring' && (
          <div className="space-y-4">
            <h1 className="text-2xl font-semibold text-[#181818]">Monitoring & Error Logs</h1>
            <div className="rounded-[22px] border border-[#ECECEE] bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#181818]">60-Day Uptime Heartbeat</span>
                <span className="rounded-full bg-[#E6F5EF] px-2.5 py-0.5 text-[11px] font-medium text-[#2EA77B]">99.98%</span>
              </div>
              <div className="flex h-10 items-end gap-[3px]">
                {UPTIME_BARS_60D.map((b) => (
                  <div
                    key={b.day}
                    className={`h-full flex-1 rounded-[2px] ${
                      b.status === 'up' ? 'bg-[#2EA77B]' : b.status === 'degraded' ? 'bg-[#EAB308]' : 'bg-[#DC4C4C]'
                    }`}
                  />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-[22px] border border-[#ECECEE] bg-white p-5 space-y-2">
                <div className="text-sm font-semibold text-[#181818]">API Errors</div>
                {INITIAL_API_ERRORS.map((e) => (
                  <div key={e.id} className="flex items-center justify-between rounded-xl bg-[#F8F8FA] px-3 py-2 text-xs">
                    <span className="font-mono text-[#181818]">{e.endpoint}</span>
                    <span className="rounded-full bg-[#FDEBEC] px-2 py-0.5 font-mono text-[10px] text-[#DC4C4C]">{e.statusCode}</span>
                  </div>
                ))}
              </div>
              <div className="rounded-[22px] border border-[#ECECEE] bg-white p-5 space-y-2">
                <div className="text-sm font-semibold text-[#181818]">Failed Jobs</div>
                {jobs.map((j) => (
                  <div key={j.id} className="flex items-center justify-between rounded-xl bg-[#F8F8FA] px-3 py-2 text-xs">
                    <span className="font-mono text-[#181818]">{j.jobName}</span>
                    {j.status === 'failed' ? (
                      <button
                        type="button"
                        onClick={() => setJobs((prev) => prev.map((x) => (x.id === j.id ? { ...x, status: 'resolved' } : x)))}
                        className="rounded-full bg-[#181818] px-3 py-1 text-[10.5px] text-white"
                      >
                        Retry
                      </button>
                    ) : (
                      <span className="text-[#2EA77B]">Resolved</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="overflow-hidden rounded-[22px] bg-[#181818] text-white">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                <span className="font-mono text-[11px] text-white/80">live-control-plane.log</span>
                <div className="flex gap-1">
                  {(['ALL', 'INFO', 'WARN', 'ERROR'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setLogLevel(lvl)}
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] ${
                        logLevel === lvl ? 'bg-[#EA632C] text-white' : 'text-white/60'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
              <div className="max-h-60 overflow-y-auto p-4 font-mono text-[11px] leading-relaxed">
                {filteredLogs.map((l) => (
                  <div key={l.id} className="flex gap-3">
                    <span className="text-white/40">{l.time}</span>
                    <span className={l.level === 'ERROR' ? 'text-[#F87171]' : l.level === 'WARN' ? 'text-[#FBBF24]' : 'text-[#4ADE80]'}>
                      {l.level}
                    </span>
                    <span className="text-white/85">{l.message}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===================== SETTINGS ===================== */}
        {active === 'settings' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-semibold text-[#181818]">Global System Settings</h1>
              <button
                type="button"
                onClick={() => {
                  addAudit('settings.update', 'global_config');
                  notify('Global system settings saved');
                }}
                className="rounded-full bg-[#181818] px-5 py-2 text-xs font-medium text-white"
              >
                Save Changes
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {flags.map((f) => (
                <div key={f.key} className="flex items-center justify-between rounded-[22px] border border-[#ECECEE] bg-white p-5">
                  <div>
                    <div className="text-sm font-medium text-[#181818]">{f.label}</div>
                    <div className="mt-0.5 text-xs text-[#7A7D85]">{f.description}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFlags((prev) => prev.map((x) => (x.key === f.key ? { ...x, enabled: !x.enabled } : x)))}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${f.enabled ? 'bg-[#EA632C]' : 'bg-[#D4D4D8]'}`}
                  >
                    <span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${f.enabled ? 'left-6' : 'left-1'}`} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ADD WEBSITE MODAL */}
      {addOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4" onClick={() => setAddOpen(false)}>
          <div className="w-full max-w-md rounded-[24px] border border-[#ECECEE] bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#181818]">Provision New Website</h2>
              <button type="button" onClick={() => setAddOpen(false)} className="rounded-full p-1 hover:bg-[#F5F5F7]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddSite} className="mt-4 space-y-3">
              <input
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="Website name"
                className="h-10 w-full rounded-xl border border-[#ECECEE] bg-[#F8F8FA] px-3.5 text-sm outline-none focus:border-[#EA632C]"
              />
              <input
                required
                value={formDomain}
                onChange={(e) => setFormDomain(e.target.value)}
                placeholder="Domain (e.g. nova-press.io)"
                className="h-10 w-full rounded-xl border border-[#ECECEE] bg-[#F8F8FA] px-3.5 font-mono text-xs outline-none focus:border-[#EA632C]"
              />
              <div className="grid grid-cols-3 gap-2">
                <select value={formRegion} onChange={(e) => setFormRegion(e.target.value as RegionCode)} className="h-9 rounded-xl border border-[#ECECEE] bg-[#F8F8FA] px-2 text-xs">
                  <option value="us-east-1">us-east-1</option>
                  <option value="eu-central-1">eu-central-1</option>
                  <option value="ap-south-1">ap-south-1</option>
                  <option value="me-central-1">me-central-1</option>
                </select>
                <select value={formPlan} onChange={(e) => setFormPlan(e.target.value as PlanTier)} className="h-9 rounded-xl border border-[#ECECEE] bg-[#F8F8FA] px-2 text-xs">
                  <option value="Enterprise">Enterprise</option>
                  <option value="Growth">Growth</option>
                  <option value="Standard">Standard</option>
                </select>
                <select value={formEngine} onChange={(e) => setFormEngine(e.target.value as DbEngine)} className="h-9 rounded-xl border border-[#ECECEE] bg-[#F8F8FA] px-2 text-xs">
                  <option value="PostgreSQL 16">PostgreSQL 16</option>
                  <option value="MySQL 8.4">MySQL 8.4</option>
                </select>
              </div>
              <button type="submit" className="h-10 w-full rounded-full bg-[#181818] text-xs font-medium text-white hover:bg-[#2E2E2E]">
                Create Website & Isolated DB
              </button>
            </form>
          </div>
        </div>
      )}

      {/* EDIT WEBSITE MODAL */}
      {editSite && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4" onClick={() => setEditSite(null)}>
          <div className="w-full max-w-md rounded-[24px] border border-[#ECECEE] bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#181818]">Edit Website Details</h2>
              <button type="button" onClick={() => setEditSite(null)} className="rounded-full p-1 hover:bg-[#F5F5F7]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="mt-4 space-y-3">
              <input
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#ECECEE] bg-[#F8F8FA] px-3.5 text-sm outline-none focus:border-[#EA632C]"
              />
              <input
                type="email"
                required
                value={editOwner}
                onChange={(e) => setEditOwner(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#ECECEE] bg-[#F8F8FA] px-3.5 font-mono text-xs outline-none focus:border-[#EA632C]"
              />
              <button type="submit" className="h-10 w-full rounded-full bg-[#EA632C] text-xs font-medium text-white">
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed right-5 bottom-5 z-[110] inline-flex items-center gap-2 rounded-full bg-[#181818] px-4 py-2.5 text-xs font-medium text-white shadow-xl">
          <AlertTriangle className="h-3.5 w-3.5 text-[#F27441]" />
          {toast}
        </div>
      )}
    </div>
  );
}
