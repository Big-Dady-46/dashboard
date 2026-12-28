import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  ArrowUpRight,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Database,
  Download,
  Eye,
  EyeOff,
  GitBranch,
  Globe,
  Layers,
  LayoutGrid,
  MoreVertical,
  Pause,
  Play,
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
  { m: 'Jan', v: 42, tag: '38.4k' },
  { m: 'Feb', v: 48, tag: '42.1k' },
  { m: 'Mar', v: 39, tag: '35.8k' },
  { m: 'Apr', v: 58, tag: '51.2k' },
  { m: 'May', v: 52, tag: '47.6k' },
  { m: 'Jun', v: 64, tag: '58.9k' },
  { m: 'Jul', v: 88, tag: '76.3k' },
  { m: 'Aug', v: 62, tag: '56.4k' },
  { m: 'Sep', v: 55, tag: '49.2k' },
  { m: 'Oct', v: 70, tag: '63.8k' },
  { m: 'Nov', v: 66, tag: '60.5k' },
  { m: 'Dec', v: 74, tag: '68.1k' },
];

const CANARY_LEADS = [
  { code: 'AD', name: 'Apex Digital', region: 'us-east-1' },
  { code: 'NC', name: 'Nova Commerce', region: 'eu-central-1' },
  { code: 'OG', name: 'Orbit Gaming', region: 'us-east-1' },
  { code: 'CP', name: 'ClearPath Med', region: 'ap-south-1' },
  { code: 'PT', name: 'PulseTech Media', region: 'me-central-1' },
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

const heatBg = (lvl: number, accent: string) =>
  lvl === 4
    ? accent
    : lvl === 3
    ? `color-mix(in srgb, ${accent} 65%, white)`
    : lvl === 2
    ? `color-mix(in srgb, ${accent} 32%, white)`
    : lvl === 1
    ? '#ECECEE'
    : '#F4F4F5';

const RBAC_INIT = [
  { role: 'Owner', perms: [true, true, true, true, true, true] },
  { role: 'Principal Admin', perms: [true, true, true, true, false, true] },
  { role: 'DevOps Admin', perms: [true, true, true, true, false, false] },
  { role: 'Auditor', perms: [true, false, false, false, false, true] },
];
const PERM_COLS = ['View Fleet', 'Add/Delete Sites', 'DB Restore', 'Deploy/Migrate', 'Admins', 'Audit Logs'];

const PERIOD_OPTIONS = [
  { id: 'week', label: 'This Week', requests: '642,180', delta: '+9.2%', errScale: 0.35, prevLabel: 'vs Last Week' },
  { id: 'month', label: 'This Month', requests: '2,581,420', delta: '+18.4%', errScale: 1, prevLabel: 'vs Last Month' },
  { id: 'quarter', label: 'This Quarter', requests: '7,429,850', delta: '+26.1%', errScale: 2.4, prevLabel: 'vs Last Quarter' },
  { id: 'year', label: 'This Year', requests: '29,840,120', delta: '+41.8%', errScale: 6.2, prevLabel: 'vs Last Year' },
] as const;

const LANG_OPTIONS = [
  { code: 'EN', label: 'English', greeting: 'Platform Overview', sub: 'Real-time multi-tenant insights for' },
  { code: 'UR', label: 'Urdu (Roman)', greeting: 'Platform Jaiza', sub: 'Live multi-tenant control baraye' },
  { code: 'AR', label: 'العربية', greeting: 'نظرة عامة على المنصة', sub: 'رؤى فورية متعددة المستأجرين لـ' },
  { code: 'ES', label: 'Español', greeting: 'Resumen de Plataforma', sub: 'Métricas en tiempo real para' },
  { code: 'FR', label: 'Français', greeting: 'Aperçu Plateforme', sub: 'Analyses en temps réel pour' },
] as const;

const ACCENT_OPTIONS = [
  { id: 'orange', color: '#EA632C', end: '#DC4819', soft: '#FFF3EC' },
  { id: 'blue', color: '#3B78F6', end: '#2563EB', soft: '#EEF4FF' },
  { id: 'green', color: '#169E67', end: '#0D7A4E', soft: '#E8F7F0' },
  { id: 'purple', color: '#7C3AED', end: '#6D28D9', soft: '#F3EEFF' },
  { id: 'pink', color: '#E5437A', end: '#BE185D', soft: '#FDECF2' },
] as const;

export default function AiDashboardV2() {
  const [active, setActive] = useState<NavSection>('overview');
  const [overviewTab, setOverviewTab] = useState<'overview' | 'traffic' | 'alerts' | 'reports'>('overview');
  const [periodId, setPeriodId] = useState<(typeof PERIOD_OPTIONS)[number]['id']>('month');
  const [periodOpen, setPeriodOpen] = useState(false);
  const [headerMenu, setHeaderMenu] = useState<'none' | 'notif' | 'settings' | 'lang'>('none');
  const [langCode, setLangCode] = useState<(typeof LANG_OPTIONS)[number]['code']>('EN');
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('light');
  const [accentId, setAccentId] = useState<(typeof ACCENT_OPTIONS)[number]['id']>('orange');
  const [reduceMotion, setReduceMotion] = useState(false);
  const [introKey, setIntroKey] = useState(0);
  const [siteStatusFilter, setSiteStatusFilter] = useState<'all' | 'active' | 'inactive' | 'pending'>('all');
  const [liveUpdateOn, setLiveUpdateOn] = useState(true);
  const periodRef = useRef<HTMLDivElement>(null);
  const headerMenuRef = useRef<HTMLDivElement>(null);
  const currentPeriod = PERIOD_OPTIONS.find((p) => p.id === periodId) ?? PERIOD_OPTIONS[1];
  const currentLang = LANG_OPTIONS.find((l) => l.code === langCode) ?? LANG_OPTIONS[0];
  const currentAccent = ACCENT_OPTIONS.find((a) => a.id === accentId) ?? ACCENT_OPTIONS[0];
  const [hideTotal, setHideTotal] = useState(false);
  const [rangeFlow, setRangeFlow] = useState<'6M' | '12M'>('6M');
  const [trafficWin, setTrafficWin] = useState<'24H' | '7D'>('24H');
  const [selectedMonth, setSelectedMonth] = useState<string>('Jul');
  const [selectedCanary, setSelectedCanary] = useState<string>('AD');
  const [openAccordion, setOpenAccordion] = useState<'top' | 'attention' | 'backups' | 'security'>('attention');
  const [syncPaused, setSyncPaused] = useState(false);
  const [quickBatch, setQuickBatch] = useState<number>(10);
  const [autoRollback, setAutoRollback] = useState(true);
  const [dbSearch, setDbSearch] = useState('');
  const [dbFilter, setDbFilter] = useState<'all' | 'healthy' | 'warning' | 'critical'>('all');
  const [showAllDbs, setShowAllDbs] = useState(false);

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
  const [editDomain, setEditDomain] = useState('');
  const [editRegion, setEditRegion] = useState<RegionCode>('us-east-1');
  const [editPlan, setEditPlan] = useState<PlanTier>('Growth');
  const [editOwner, setEditOwner] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAddOpen(false);
        setEditSite(null);
        setPeriodOpen(false);
        setHeaderMenu('none');
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (periodRef.current && !periodRef.current.contains(e.target as Node)) {
        setPeriodOpen(false);
      }
      if (headerMenuRef.current && !headerMenuRef.current.contains(e.target as Node)) {
        setHeaderMenu('none');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const pushLog = (level: 'INFO' | 'WARN' | 'ERROR', service: string, message: string) => {
    const now = new Date();
    const time = now.toTimeString().slice(0, 8);
    setLogStream((prev) => [{ id: `log-${Date.now()}`, time, level, service, message }, ...prev.slice(0, 39)]);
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
    pushLog('INFO', 'control-plane', `${action} → ${target}`);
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
  }, [websites, currentAccent.color]);

  const regionSplit = useMemo(() => {
    const denom = Math.max(1, websites.length);
    const make = (name: RegionCode, color: string) => {
      const value = websites.filter((w) => w.region === name).length;
      return { name, value, color, pct: Math.round((value / denom) * 100) };
    };
    return [
      make('us-east-1', currentAccent.color),
      make('eu-central-1', '#181818'),
      make('ap-south-1', '#3B78F6'),
      make('me-central-1', '#2EA77B'),
    ];
  }, [websites, currentAccent.color]);

  const latestMig = migrations[0];
  const migFailed = latestMig?.results.filter((r) => r.status === 'failed').length || 0;
  const migDone = latestMig?.results.filter((r) => r.status === 'completed').length || 0;
  const openSecurityAlerts = alerts.filter((a) => !a.resolved).length;
  const failedJobsCount = jobs.filter((j) => j.status === 'failed').length;
  const totalOpenAlerts = openSecurityAlerts + migFailed + failedJobsCount;
  const periodErrors = Math.max(1, Math.round(stats.errors24h * currentPeriod.errScale));

  const activePct = Math.round((stats.activeCount / Math.max(1, stats.total)) * 100);
  const dbPct = Math.round((stats.healthyDbs / Math.max(1, stats.total)) * 100);
  const migPct = Math.round((migDone / Math.max(1, latestMig?.results.length || stats.total)) * 100);
  const overallPct = Math.round((activePct + dbPct + migPct) / 3);

  const pendingDnsCount = websites.filter((w) => !w.domainVerified).length;

  const filteredSites = useMemo(
    () =>
      websites.filter((w) => {
        const q = search.toLowerCase();
        const mq = !q || w.name.toLowerCase().includes(q) || w.domain.toLowerCase().includes(q) || w.dbName.toLowerCase().includes(q);
        const mr = regionFilter === 'all' || w.region === regionFilter;
        const ms =
          siteStatusFilter === 'all' ||
          (siteStatusFilter === 'active' && w.status === 'active') ||
          (siteStatusFilter === 'inactive' && w.status === 'inactive') ||
          (siteStatusFilter === 'pending' && !w.domainVerified);
        return mq && mr && ms;
      }),
    [websites, search, regionFilter, siteStatusFilter]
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
        w.id === editSite.id
          ? {
              ...w,
              name: editName.trim(),
              domain: editDomain.trim().toLowerCase() || w.domain,
              region: editRegion,
              plan: editPlan,
              ownerEmail: editOwner.trim() || w.ownerEmail,
            }
          : w
      )
    );
    addAudit('site.update_details', editName.trim());
    setEditSite(null);
    notify('Website details updated');
  };

  const handleExportReport = () => {
    const header = 'Name,Domain,Region,Plan,Version,Status,DB Name,DB Health,Storage GB,Quota GB,Errors 24h\n';
    const rows = websites
      .map((w) => `${w.name},${w.domain},${w.region},${w.plan},${w.version},${w.status},${w.dbName},${w.dbHealth},${w.dbStorageGb},${w.dbQuotaGb},${w.errors24h}`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `contentflow-fleet-${MASTER_VERSION}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addAudit('report.export_csv', `${websites.length} sites`);
    notify('Exported fleet report CSV');
  };

  const filteredDbs = useMemo(
    () =>
      websites.filter((w) => {
        const q = dbSearch.toLowerCase();
        const mq = !q || w.name.toLowerCase().includes(q) || w.dbName.toLowerCase().includes(q) || w.dbEngine.toLowerCase().includes(q);
        const mh = dbFilter === 'all' || w.dbHealth === dbFilter;
        return mq && mh;
      }),
    [websites, dbSearch, dbFilter]
  );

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
      className={`ai-v2-root min-h-screen w-full pb-12 transition-colors duration-300 ${
        themeMode === 'dark' ? 'ai-dark bg-[#0E0E10] text-[#F4F4F5]' : 'bg-[#F5F5F7] text-[#181818]'
      } ${reduceMotion ? 'ai-reduce-motion' : ''}`}
      style={{
        fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
        ['--ai-accent' as string]: currentAccent.color,
        ['--ai-accent-soft' as string]: currentAccent.soft,
      }}
    >
      {/* FULL-WIDTH EDGE-TO-EDGE CONTAINER */}
      <div key={introKey} className="w-full px-4 pt-4 sm:px-6 lg:px-8">
        {/* TOP HEADER BAR — clean single-row on desktop, matching codexrui AI Dashboard v2 */}
        <header className="mb-7 flex flex-wrap items-center justify-between gap-2.5 lg:flex-nowrap">
          {/* Left: Solid Orange Circle Logo with crisp C mark + lowercase wordmark */}
          <button
            type="button"
            onClick={() => navigate('overview')}
            className="flex shrink-0 items-center gap-2"
          >
            <span
              className="flex h-9 w-9 items-center justify-center rounded-full text-white"
              style={{
                backgroundColor: currentAccent.color,
                boxShadow: `0 6px 16px -6px color-mix(in srgb, ${currentAccent.color} 55%, transparent)`,
              }}
            >
              <span className="text-[17px] font-bold leading-none">C</span>
            </span>
            <span className="text-[17px] font-semibold tracking-[-0.03em] text-[#181818] xl:text-[18px]">
              contentflow
            </span>
          </button>

          {/* Center: Clean Floating Pill Nav Cluster (guaranteed single row on desktop) */}
          <nav
            aria-label="Primary navigation"
            className="order-3 flex w-full min-w-0 items-center gap-1 overflow-x-auto pb-1 lg:order-2 lg:w-auto lg:justify-center lg:pb-0 xl:gap-1.5"
          >
            {NAV_PILLS.map((item) => {
              const isAct = active === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-medium transition-all xl:gap-1.5 xl:px-3 xl:py-2 xl:text-[12px] ${
                    isAct
                      ? 'bg-[#181818] text-white shadow-[0_6px_16px_-8px_rgba(24,24,24,0.5)]'
                      : 'bg-white text-[#4B4D54] hover:bg-[#ECECEE] hover:text-[#181818]'
                  }`}
                >
                  <span className={isAct ? 'text-white' : 'text-[#7A7D85]'}>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Exact 3 circular utility buttons (Bell w/ halo, Settings gear, EN language) + Avatar */}
          <div ref={headerMenuRef} className="order-2 relative flex shrink-0 items-center gap-1.5 lg:order-3 xl:gap-2">
            {/* 1. Bell Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setHeaderMenu((m) => (m === 'notif' ? 'none' : 'notif'))}
                aria-label="Notifications"
                aria-expanded={headerMenu === 'notif'}
                className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#181818] shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-colors hover:bg-[#EFEFF1]"
              >
                <Bell className="h-[16px] w-[16px]" />
                {totalOpenAlerts > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex h-2.5 w-2.5 items-center justify-center">
                    <span className="ai-pulse-halo absolute inline-flex h-full w-full rounded-full bg-[#EA632C]/60" />
                    <span className="relative h-1.5 w-1.5 rounded-full bg-[#EA632C]" />
                  </span>
                )}
              </button>
              {headerMenu === 'notif' && (
                <div className="ai-pop-in absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-[#EFEFF1] bg-white shadow-[0_20px_48px_-16px_rgba(24,24,24,0.22)]">
                  <div className="flex items-center justify-between border-b border-[#F2F2F4] px-4 py-3">
                    <span className="text-[13px] font-semibold text-[#181818]">Notifications ({totalOpenAlerts})</span>
                    {openSecurityAlerts > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setAlerts((prev) => prev.map((a) => ({ ...a, resolved: true })));
                          notify('All security alerts marked read');
                        }}
                        className="text-[11px] font-medium text-[#EA632C] hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-64 divide-y divide-[#F4F4F6] overflow-y-auto">
                    {alerts.filter((a) => !a.resolved).map((a) => (
                      <div key={a.id} className="flex items-start justify-between gap-2 px-4 py-3 text-xs hover:bg-[#FAFAFB]">
                        <div className="min-w-0">
                          <div className="truncate font-medium text-[#181818]">{a.title}</div>
                          <div className="mt-0.5 text-[10.5px] text-[#7A7D85]">{a.severity.toUpperCase()} risk · {a.timestamp}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setAlerts((prev) => prev.map((x) => (x.id === a.id ? { ...x, resolved: true } : x)));
                            notify(`Resolved: ${a.title}`);
                          }}
                          className="shrink-0 rounded-full bg-[#F4F4F6] px-2.5 py-1 text-[10px] font-medium text-[#181818] hover:bg-[#181818] hover:text-white"
                        >
                          Ack
                        </button>
                      </div>
                    ))}
                    {migFailed > 0 && (
                      <div className="flex items-center justify-between gap-2 px-4 py-3 text-xs">
                        <div>
                          <div className="font-medium text-[#181818]">{migFailed} failed migration(s)</div>
                          <div className="text-[10.5px] text-[#7A7D85]">{latestMig?.name}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (latestMig) handleRetryMigration(latestMig.id);
                            setHeaderMenu('none');
                          }}
                          className="shrink-0 rounded-full bg-[#EA632C] px-2.5 py-1 text-[10px] font-medium text-white"
                        >
                          Retry
                        </button>
                      </div>
                    )}
                    {totalOpenAlerts === 0 && (
                      <div className="px-4 py-6 text-center text-xs text-[#7A7D85]">All caught up — zero active alerts.</div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setHeaderMenu('none');
                      setActive('overview');
                      setOverviewTab('alerts');
                    }}
                    className="w-full border-t border-[#F2F2F4] bg-[#FAFAFB] py-2.5 text-center text-[11.5px] font-medium text-[#EA632C] hover:bg-[#FFF3EC]"
                  >
                    View all alerts →
                  </button>
                </div>
              )}
            </div>

            {/* 2. Settings Gear — EXACT Appearance / Accent / Motion Popover (Image 2) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setHeaderMenu((m) => (m === 'settings' ? 'none' : 'settings'))}
                aria-label="Quick settings"
                aria-expanded={headerMenu === 'settings'}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#181818] shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-colors hover:bg-[#EFEFF1]"
              >
                <Settings className="h-[16px] w-[16px]" />
              </button>
              {headerMenu === 'settings' && (
                <div className="ai-pop-in absolute right-0 top-12 z-50 w-[290px] overflow-hidden rounded-[22px] border border-[#EFEFF1] bg-white p-4 shadow-[0_24px_54px_-16px_rgba(24,24,24,0.24)]">
                  {/* APPEARANCE */}
                  <div className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#8E9299]">
                    Appearance
                  </div>
                  <div className="mt-2 grid grid-cols-2 rounded-full bg-[#F2F2F4] p-1">
                    {(['light', 'dark'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          setThemeMode(mode);
                          notify(`Switched to ${mode === 'light' ? 'Light' : 'Dark'} mode`);
                        }}
                        className={`rounded-full py-1.5 text-[12.5px] font-medium capitalize transition-all ${
                          themeMode === mode
                            ? 'bg-white text-[#181818] shadow-[0_2px_8px_rgba(0,0,0,0.08)]'
                            : 'text-[#7A7D85] hover:text-[#181818]'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>

                  {/* ACCENT */}
                  <div className="mt-4 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#8E9299]">
                    Accent
                  </div>
                  <div className="mt-2.5 flex items-center gap-2.5">
                    {ACCENT_OPTIONS.map((sw) => {
                      const sel = accentId === sw.id;
                      return (
                        <button
                          key={sw.id}
                          type="button"
                          aria-label={`Accent ${sw.id}`}
                          onClick={() => {
                            setAccentId(sw.id);
                            notify(`Accent set to ${sw.id}`);
                          }}
                          className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-transform hover:scale-105 ${
                            sel ? 'border-[#181818] p-[3px]' : 'border-[#EAEAEF] p-[3px]'
                          }`}
                        >
                          <span className="h-full w-full rounded-full" style={{ backgroundColor: sw.color }} />
                        </button>
                      );
                    })}
                  </div>

                  {/* MOTION */}
                  <div className="mt-4 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#8E9299]">
                    Motion
                  </div>
                  <div className="mt-2 space-y-2.5">
                    <div className="flex items-center justify-between text-[13px] text-[#181818]">
                      <span>Live updates</span>
                      <button
                        type="button"
                        aria-label="Toggle live updates"
                        onClick={() => {
                          setLiveUpdateOn((v) => !v);
                          notify(liveUpdateOn ? 'Live updates paused' : 'Live updates enabled');
                        }}
                        className="relative h-6 w-11 rounded-full transition-colors"
                        style={{ backgroundColor: liveUpdateOn ? currentAccent.color : '#D4D4D8' }}
                      >
                        <span
                          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
                            liveUpdateOn ? 'left-[22px]' : 'left-0.5'
                          }`}
                        />
                      </button>
                    </div>
                    <div className="flex items-center justify-between text-[13px] text-[#181818]">
                      <span>Reduce motion</span>
                      <button
                        type="button"
                        aria-label="Toggle reduce motion"
                        onClick={() => {
                          setReduceMotion((v) => !v);
                          notify(reduceMotion ? 'Animations enabled' : 'Reduced motion enabled');
                        }}
                        className="relative h-6 w-11 rounded-full transition-colors"
                        style={{ backgroundColor: reduceMotion ? currentAccent.color : '#D4D4D8' }}
                      >
                        <span
                          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
                            reduceMotion ? 'left-[22px]' : 'left-0.5'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  <div className="my-3 h-px bg-[#EFEFF1]" />
                  <button
                    type="button"
                    onClick={() => {
                      setIntroKey((k) => k + 1);
                      setHeaderMenu('none');
                      notify('Replaying intro animation');
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-1 py-1.5 text-[13px] font-medium text-[#3F4146] hover:text-[#181818]"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    <span>Replay intro animation</span>
                  </button>
                </div>
              )}
            </div>

            {/* 3. EN Language Selector */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setHeaderMenu((m) => (m === 'lang' ? 'none' : 'lang'))}
                aria-label="Language"
                aria-expanded={headerMenu === 'lang'}
                className="flex h-9 min-w-[38px] items-center justify-center rounded-full bg-white px-2.5 text-[11.5px] font-semibold text-[#181818] shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-colors hover:bg-[#EFEFF1]"
              >
                {langCode}
              </button>
              {headerMenu === 'lang' && (
                <div className="ai-pop-in absolute right-0 top-12 z-50 w-44 overflow-hidden rounded-2xl border border-[#EFEFF1] bg-white p-1.5 shadow-[0_20px_48px_-16px_rgba(24,24,24,0.22)]">
                  {LANG_OPTIONS.map((lang) => {
                    const sel = lang.code === langCode;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => {
                          setLangCode(lang.code);
                          setHeaderMenu('none');
                          notify(`Language switched to ${lang.label}`);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium ${
                          sel ? 'bg-[#FFF3EC] text-[#EA632C]' : 'text-[#3F4146] hover:bg-[#F5F5F7]'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span className="font-mono text-[10.5px] opacity-75">{lang.code}</span>
                          <span>{lang.label}</span>
                        </span>
                        {sel && <Check className="h-3.5 w-3.5 text-[#EA632C]" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EA632C] text-[11.5px] font-semibold text-white ring-2 ring-white">
              HR
            </div>
          </div>
        </header>

        {/* ===================== OVERVIEW ===================== */}
        {active === 'overview' && (
          <div className="ai-fade-up space-y-5">
            {/* Page Header Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-[32px] font-medium leading-tight tracking-[-0.03em] text-[#181818] sm:text-[38px]">
                  {currentLang.greeting}
                </h1>
                <p className="mt-1 text-[13.5px] text-[#7A7D85]">
                  {currentLang.sub} {stats.total} websites, isolated databases &amp; releases
                </p>
              </div>
              <div className="relative" ref={periodRef}>
                <button
                  type="button"
                  onClick={() => setPeriodOpen((o) => !o)}
                  aria-expanded={periodOpen}
                  aria-haspopup="menu"
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-[13px] font-medium text-[#181818] shadow-[0_2px_10px_rgba(0,0,0,0.035)] transition-all hover:shadow-[0_6px_18px_-8px_rgba(0,0,0,0.12)]"
                >
                  <Calendar className="h-3.5 w-3.5 text-[#5E6068]" />
                  <span>{currentPeriod.label}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-[#7A7D85] transition-transform duration-200 ${
                      periodOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {periodOpen && (
                  <div
                    role="menu"
                    className="ai-pop-in absolute right-0 top-12 z-50 w-48 overflow-hidden rounded-2xl border border-[#EFEFF1] bg-white p-1.5 shadow-[0_18px_40px_-14px_rgba(24,24,24,0.2)]"
                  >
                    {PERIOD_OPTIONS.map((opt) => {
                      const selected = opt.id === periodId;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setPeriodId(opt.id);
                            setPeriodOpen(false);
                            notify(`Showing metrics for ${opt.label}`);
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[12.5px] font-medium transition-colors ${
                            selected
                              ? 'bg-[#FFF3EC] text-[#EA632C]'
                              : 'text-[#3F4146] hover:bg-[#F5F5F7] hover:text-[#181818]'
                          }`}
                        >
                          <span>{opt.label}</span>
                          {selected && <Check className="h-3.5 w-3.5 text-[#EA632C]" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* UPPER HERO SECTION — Folder-Tab Fused Directly to Content Card */}
            {overviewTab !== 'overview' && (
              <div className="mb-[-20px] flex flex-wrap items-end justify-between gap-2">
                <div className="flex flex-wrap items-end gap-2">
                  {(
                    [
                      { id: 'overview', label: 'Overview' },
                      { id: 'traffic', label: 'Traffic' },
                      { id: 'alerts', label: `Alerts (${totalOpenAlerts})` },
                      { id: 'reports', label: 'Reports' },
                    ] as const
                  ).map((t) => {
                    const isSel = overviewTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setOverviewTab(t.id)}
                        className={`whitespace-nowrap px-4 text-[13px] font-medium transition-colors ${
                          isSel
                            ? 'relative z-20 -mb-[2px] rounded-t-[20px] bg-white pb-[18px] pt-3 text-[#181818]'
                            : 'mb-2 rounded-full bg-[#EAEAEB] px-4 py-2 text-[#5E6068] hover:bg-[#E0E0E2] hover:text-[#181818]'
                        }`}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
                <div className="mb-2.5 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#3F4146]">
                  <Radio className={`h-3.5 w-3.5 ${liveUpdateOn ? 'text-[#EA632C]' : 'text-[#9CA3AF]'}`} />
                  <span>{liveUpdateOn ? 'Live Update' : 'Paused'}</span>
                </div>
              </div>
            )}

            {overviewTab === 'overview' && (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              {/* LEFT: Fused Folder-Tab Bar + Total Websites Hero Card */}
              <div className="flex flex-col xl:col-span-5">
                {/* Tab Bar Row */}
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div className="flex items-end gap-2">
                    {(
                      [
                        { id: 'overview', label: 'Overview' },
                        { id: 'traffic', label: 'Traffic' },
                        { id: 'alerts', label: `Alerts (${totalOpenAlerts})` },
                        { id: 'reports', label: 'Reports' },
                      ] as const
                    ).map((t) => {
                      const isSel = overviewTab === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setOverviewTab(t.id)}
                          className={`whitespace-nowrap px-4 text-[13px] font-medium transition-colors ${
                            isSel && t.id === 'overview'
                              ? 'relative z-20 -mb-[2px] rounded-t-[20px] bg-white pb-[18px] pt-3 text-[#181818]'
                              : 'mb-2 rounded-full bg-[#EAEAEB] px-4 py-2 text-[#5E6068] hover:bg-[#E0E0E2] hover:text-[#181818]'
                          }`}
                        >
                          {t.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Fused Hero Card (Overview mode) */}
                  <div className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-b-[26px] rounded-tr-[26px] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
                    {/* Staircase pixel-dot matrix bottom-right (exact AI Dashboard v2 motif) */}
                    <div className="pointer-events-none absolute bottom-[84px] right-6 hidden items-end gap-1.5 sm:flex">
                      {[1, 2, 3, 4, 5, 6].map((h, col) => (
                        <div key={col} className="flex flex-col-reverse gap-1.5">
                          {Array.from({ length: h }).map((_, row) => (
                            <span
                              key={row}
                              className="h-2.5 w-2.5 rounded-[3px]"
                              style={{
                                backgroundColor:
                                  col >= 4 && row >= h - 2
                                    ? `color-mix(in srgb, ${currentAccent.color} 55%, white)`
                                    : col >= 3
                                    ? `color-mix(in srgb, ${currentAccent.color} 22%, white)`
                                    : '#EFEFF1',
                              }}
                            />
                          ))}
                        </div>
                      ))}
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4F4F6] text-[#181818]">
                            <Globe className="h-4 w-4" />
                          </span>
                          <span className="text-[14px] font-medium text-[#181818]">Total Websites</span>
                        </div>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ECECEE] bg-white px-3 py-1.5 text-[11.5px] font-medium text-[#181818]">
                          <span className="h-2 w-2 rounded-full bg-[#EA632C]" />
                          4 Regions
                          <span className="text-[9px] text-[#7A7D85]">▾</span>
                        </span>
                      </div>

                      <div className="mt-7 flex items-center gap-3.5">
                        <div className="text-[46px] font-medium leading-none tracking-[-0.035em] text-[#181818] tabular-nums sm:text-[54px]">
                          {hideTotal ? '••' : stats.total}
                          <span className="ml-2 text-[20px] font-normal text-[#8E9299]">sites</span>
                        </div>
                        <button
                          type="button"
                          aria-label="Toggle visibility"
                          onClick={() => setHideTotal((v) => !v)}
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F2F2F4] text-[#5E6068] hover:text-[#181818]"
                        >
                          {hideTotal ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                        </button>
                      </div>

                      <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#F4F4F6] px-2.5 py-1 text-[11.5px]">
                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#EA632C] text-[9px] text-white">
                          ↗
                        </span>
                        <span className="font-medium text-[#EA632C]">{activePct}%</span>
                        <span className="text-[#7A7D85]">{stats.activeCount} active · {stats.inactiveCount} inactive</span>
                      </div>
                    </div>

                    <div className="relative mt-8 grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <button
                        type="button"
                        onClick={() => setAddOpen(true)}
                        className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#181818] px-4 text-[12.5px] font-medium text-white hover:bg-[#2C2C2C]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Website
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('migrations')}
                        className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#F4F4F6] px-4 text-[12.5px] font-medium text-[#181818] hover:bg-[#E7E7EA]"
                      >
                        <Layers className="h-3.5 w-3.5" />
                        Run Migration
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('versions')}
                        className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#F4F4F6] px-4 text-[12.5px] font-medium text-[#181818] hover:bg-[#E7E7EA]"
                      >
                        <GitBranch className="h-3.5 w-3.5" />
                        Deploy
                      </button>
                    </div>
                  </div>
              </div>

              {/* RIGHT: Live Update Header + 2x2 Metric Grid (exact AI Dashboard v2 upper right) */}
              <div className="flex flex-col xl:col-span-7">
                <div className="mb-3 flex items-center justify-end px-1 pt-2.5">
                  <button
                    type="button"
                    aria-pressed={liveUpdateOn}
                    onClick={() => {
                      setLiveUpdateOn((v) => !v);
                      notify(liveUpdateOn ? 'Live updates paused' : 'Live updates resumed');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-medium text-[#3F4146] transition-colors hover:bg-white"
                  >
                    <Radio className={`h-3.5 w-3.5 ${liveUpdateOn ? 'text-[#EA632C]' : 'text-[#9CA3AF]'}`} />
                    <span>{liveUpdateOn ? 'Live Update' : 'Paused'}</span>
                  </button>
                </div>

                  <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* Card 1: Total Requests — exact clean codexrui proportion */}
                    <div className="flex flex-col justify-between rounded-[26px] bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.024)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-18px_rgba(24,24,24,0.14)]">
                      <div className="flex items-center gap-2 text-[14px] font-medium text-[#181818]">
                        <Activity className="h-4 w-4 text-[#5E6068]" />
                        <span>Total Requests</span>
                      </div>
                      <div className="mt-5 text-[32px] font-medium leading-none tracking-[-0.03em] text-[#181818] tabular-nums">
                        {currentPeriod.requests}
                      </div>
                      <div className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-[#F5F5F7] px-2.5 py-1 text-[11.5px]">
                        <span
                          className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[9px] text-white"
                          style={{ backgroundColor: currentAccent.color }}
                        >
                          ↗
                        </span>
                        <span className="font-medium" style={{ color: currentAccent.color }}>{currentPeriod.delta}</span>
                        <span className="text-[#7A7D85]">{currentPeriod.prevLabel}</span>
                      </div>
                    </div>

                    {/* Card 2: Active Errors — exact clean codexrui proportion */}
                    <div className="flex flex-col justify-between rounded-[26px] bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.024)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-18px_rgba(24,24,24,0.14)]">
                      <div className="flex items-center gap-2 text-[14px] font-medium text-[#181818]">
                        <AlertTriangle className="h-4 w-4 text-[#5E6068]" />
                        <span>Active Errors</span>
                      </div>
                      <div className="mt-5 text-[32px] font-medium leading-none tracking-[-0.03em] text-[#181818] tabular-nums">
                        {periodErrors}
                      </div>
                      <div className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-[#F5F5F7] px-2.5 py-1 text-[11.5px]">
                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#E11D48] text-[9px] text-white">
                          ↘
                        </span>
                        <span className="font-medium text-[#E11D48]">-5.3%</span>
                        <span className="text-[#7A7D85]">from last week</span>
                      </div>
                    </div>

                    {/* Card 3: Healthy Databases — exact clean codexrui proportion */}
                    <div className="flex flex-col justify-between rounded-[26px] bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.024)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-18px_rgba(24,24,24,0.14)]">
                      <div className="flex items-center gap-2 text-[14px] font-medium text-[#181818]">
                        <Database className="h-4 w-4 text-[#5E6068]" />
                        <span>Healthy Databases</span>
                      </div>
                      <div className="mt-5 text-[32px] font-medium leading-none tracking-[-0.03em] text-[#181818] tabular-nums">
                        {stats.healthyDbs}
                        <span className="ml-1.5 text-[20px] font-normal text-[#9CA3AF]">/ {stats.total}</span>
                      </div>
                      <div className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-[#F5F5F7] px-2.5 py-1 text-[11.5px]">
                        <span
                          className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[9px] text-white"
                          style={{ backgroundColor: currentAccent.color }}
                        >
                          ↗
                        </span>
                        <span className="font-medium" style={{ color: currentAccent.color }}>{dbPct}%</span>
                        <span className="text-[#7A7D85]">healthy pool</span>
                      </div>
                    </div>

                    {/* Card 4: Clean Master Report Gradient with 3 Fanned Tilted Cards */}
                    <div
                      onClick={() => setOverviewTab('reports')}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && setOverviewTab('reports')}
                      className="group relative flex cursor-pointer flex-col justify-end overflow-hidden rounded-[26px] p-6 text-white transition-all duration-200 hover:-translate-y-0.5"
                      style={{
                        background: `linear-gradient(145deg, ${currentAccent.color} 0%, ${currentAccent.end} 100%)`,
                        boxShadow: `0 14px 32px -16px color-mix(in srgb, ${currentAccent.end} 48%, transparent)`,
                        minHeight: '166px',
                      }}
                    >
                      {/* 3 fanned tilted frosted release cards */}
                      <div className="pointer-events-none absolute -top-2 right-3 flex items-start">
                        <div className="w-[74px] -rotate-12 rounded-xl border border-white/30 bg-white/18 p-2.5 backdrop-blur-md transition-transform duration-300 group-hover:-rotate-6">
                          <div className="text-[9px] font-semibold text-white">v4.12</div>
                          <div className="mt-1.5 h-1 w-10 rounded bg-white/65" />
                          <div className="mt-1 h-1 w-7 rounded bg-white/40" />
                        </div>
                        <div className="-ml-4 mt-3 w-[74px] rotate-3 rounded-xl border border-white/35 bg-white/22 p-2.5 backdrop-blur-md transition-transform duration-300 group-hover:rotate-6">
                          <div className="text-[9px] font-semibold text-white">v4.11</div>
                          <div className="mt-1.5 h-1 w-10 rounded bg-white/65" />
                          <div className="mt-1 h-1 w-8 rounded bg-white/40" />
                        </div>
                        <div className="-ml-4 mt-1 w-[74px] rotate-12 rounded-xl border border-white/30 bg-white/18 p-2.5 backdrop-blur-md transition-transform duration-300 group-hover:rotate-[16deg]">
                          <div className="text-[9px] font-semibold text-white">v4.10</div>
                          <div className="mt-1.5 h-1 w-10 rounded bg-white/65" />
                          <div className="mt-1 h-1 w-6 rounded bg-white/40" />
                        </div>
                      </div>
                      <div className="relative">
                        <div className="text-[20px] font-medium leading-[1.15] tracking-[-0.02em]">
                          Master<br />Report
                        </div>
                        <div className="mt-1 text-[11.5px] text-white/80">
                          {stats.synced} synced · {stats.total - stats.synced} pending
                        </div>
                      </div>
                    </div>
                  </div>
              </div>
            </div>
            )}

            {/* SECONDARY TAB: TRAFFIC — Fused directly to active folder tab */}
            {overviewTab === 'traffic' && (
              <div className="ai-fade-up space-y-4">
                <div className="rounded-b-[26px] rounded-tr-[26px] bg-white p-6 shadow-[0_2px_14px_rgba(0,0,0,0.028)]">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                      { label: `Total Requests`, value: currentPeriod.requests, badge: currentPeriod.delta, good: true, icon: <Activity className="h-4 w-4" />, iconColor: currentAccent.color },
                      { label: 'Avg Global Latency', value: `${stats.avgLatency}ms`, badge: '99.98% up', good: true, icon: <Radio className="h-4 w-4" />, iconColor: '#2EA77B' },
                      { label: `Active Errors`, value: String(periodErrors), badge: '-5.3%', good: false, icon: <AlertTriangle className="h-4 w-4" />, iconColor: '#DC4C4C' },
                      { label: 'Edge Regions Online', value: '4 / 4', badge: 'Healthy', good: true, icon: <Globe className="h-4 w-4" />, iconColor: '#181818' },
                    ].map((kpi) => (
                      <div key={kpi.label} className="flex items-center gap-3.5 rounded-[20px] bg-[#F5F5F7] p-4 transition-colors hover:bg-[#EFEFF2]">
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white shadow-sm"
                          style={{ color: kpi.iconColor }}
                        >
                          {kpi.icon}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[11px] font-medium text-[#7A7D85]">{kpi.label}</div>
                          <div className="mt-1 flex items-center justify-between gap-2">
                            <span className="text-[20px] font-medium leading-none tracking-[-0.025em] text-[#181818] tabular-nums">
                              {kpi.value}
                            </span>
                            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${kpi.good ? 'bg-white text-[#2EA77B]' : 'bg-white text-[#DC4C4C]'}`}>
                              {kpi.badge}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-[26px] bg-white p-6 shadow-[0_2px_14px_rgba(0,0,0,0.028)]">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-[15.5px] font-semibold text-[#181818]">Live Edge Traffic & Error Curve</h2>
                      <p className="text-[11.5px] text-[#7A7D85]">Throughput across all {stats.activeCount} active multi-tenant websites</p>
                    </div>
                    <div className="inline-flex rounded-full bg-[#F2F2F3] p-0.5">
                      {(['24H', '7D'] as const).map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => setTrafficWin(w)}
                          className={`rounded-full px-3.5 py-1 text-[11px] font-medium ${trafficWin === w ? 'bg-[#181818] text-white' : 'text-[#5E6068]'}`}
                        >
                          {w}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="h-[280px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trafficWin === '24H' ? TRAFFIC_DATA_24H : TRAFFIC_DATA_7D} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                        <defs>
                          <linearGradient id="aiTrafficGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={currentAccent.color} stopOpacity={0.28} />
                            <stop offset="100%" stopColor={currentAccent.color} stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#EFEFF1" vertical={false} />
                        <XAxis dataKey="time" stroke="#8E9299" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis stroke="#8E9299" fontSize={11} tickLine={false} axisLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#ECECEE', borderRadius: '14px', fontSize: '12px' }} />
                        <Area type="monotone" dataKey="requests" stroke={currentAccent.color} strokeWidth={2.4} fill="url(#aiTrafficGrad)" isAnimationActive={false} />
                        <Area type="monotone" dataKey="errors" stroke="#181818" strokeWidth={1.8} fill="none" isAnimationActive={false} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}

            {/* SECONDARY TAB: ALERTS — Fused directly to active folder tab */}
            {overviewTab === 'alerts' && (
              <div className="ai-fade-up rounded-b-[26px] rounded-tr-[26px] bg-white p-6 shadow-[0_2px_14px_rgba(0,0,0,0.028)]">
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <div className="rounded-[22px] bg-[#F5F5F7]/70 p-5">
                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF3EC] text-[#EA632C]">
                        <ShieldAlert className="h-4 w-4" />
                      </span>
                      <div>
                        <h2 className="text-[15.5px] font-medium text-[#181818]">Security &amp; Anomaly Alerts</h2>
                        <p className="text-[11px] text-[#7A7D85]">Real-time intrusion &amp; health watch</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-[#FFF3EC] px-3 py-1 font-mono text-[11px] font-medium text-[#EA632C]">
                      {openSecurityAlerts} active
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {alerts.map((a) => (
                      <div
                        key={a.id}
                        className={`flex items-start justify-between gap-3 rounded-2xl p-4 transition-all duration-200 ${
                          a.resolved
                            ? 'bg-[#F7F7F9] opacity-75'
                            : a.severity === 'high'
                            ? 'bg-[#FFF5F5] hover:bg-[#FEECEC]'
                            : 'bg-[#FFF8F3] hover:bg-[#FFF1E6]'
                        }`}
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <span
                            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                              a.resolved
                                ? 'bg-[#E6F5EF] text-[#2EA77B]'
                                : a.severity === 'high'
                                ? 'bg-[#DC4C4C] text-white'
                                : 'bg-[#EA632C] text-white'
                            }`}
                          >
                            {a.resolved ? <Check className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[13px] font-medium text-[#181818]">{a.title}</span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[9.5px] font-semibold uppercase ${
                                  a.resolved
                                    ? 'bg-[#E6F5EF] text-[#2EA77B]'
                                    : a.severity === 'high'
                                    ? 'bg-white text-[#DC4C4C]'
                                    : 'bg-white text-[#EA632C]'
                                }`}
                              >
                                {a.resolved ? 'resolved' : `${a.severity} risk`}
                              </span>
                            </div>
                            <div className="mt-0.5 text-[11.5px] leading-relaxed text-[#5E6068]">{a.description}</div>
                          </div>
                        </div>
                        {!a.resolved && (
                          <button
                            type="button"
                            onClick={() => {
                              setAlerts((prev) => prev.map((x) => (x.id === a.id ? { ...x, resolved: true } : x)));
                              notify(`Acknowledged: ${a.title}`);
                            }}
                            className="shrink-0 rounded-full bg-[#181818] px-3.5 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-[#EA632C]"
                          >
                            Ack
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-[22px] bg-[#F5F5F7]/70 p-5">
                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#181818] text-white">
                        <Layers className="h-4 w-4" />
                      </span>
                      <div>
                        <h2 className="text-[15.5px] font-medium text-[#181818]">Migrations &amp; Failed Jobs</h2>
                        <p className="text-[11px] text-[#7A7D85]">{failedJobsCount} failed jobs · {migFailed} migrations</p>
                      </div>
                    </div>
                    {latestMig && migFailed > 0 && (
                      <button
                        type="button"
                        onClick={() => handleRetryMigration(latestMig.id)}
                        className="rounded-full bg-[#EA632C] px-3.5 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-[#D95520]"
                      >
                        Retry Migrations ({migFailed})
                      </button>
                    )}
                  </div>
                  <div className="space-y-2.5">
                    {jobs.map((j) => (
                      <div key={j.id} className="flex items-center justify-between gap-2 rounded-2xl bg-[#F7F7F9] px-4 py-3.5 text-xs transition-colors hover:bg-[#EFEFF2]">
                        <div className="min-w-0">
                          <div className="truncate font-medium text-[#181818]">{j.jobName}</div>
                          <div className="truncate font-mono text-[10.5px] text-[#7A7D85]">{j.siteName}</div>
                        </div>
                        {j.status === 'failed' ? (
                          <button
                            type="button"
                            onClick={() => {
                              setJobs((prev) => prev.map((x) => (x.id === j.id ? { ...x, status: 'resolved' } : x)));
                              notify(`Retried ${j.jobName}`);
                            }}
                            className="shrink-0 rounded-full bg-[#181818] px-3 py-1 text-[10.5px] text-white"
                          >
                            Retry
                          </button>
                        ) : (
                          <span className="rounded-full bg-[#E6F5EF] px-2.5 py-0.5 text-[10.5px] font-medium text-[#2EA77B]">Resolved</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                </div>
              </div>
            )}

            {/* SECONDARY TAB: REPORTS — EXACT Image 1 Breakdown + 3 Sparklines + 3 Gradient Bar Cards */}
            {overviewTab === 'reports' && (
              <div className="ai-fade-up space-y-5">
                {/* Top White Summary Card — Fused directly to active Reports folder tab */}
                <div className="rounded-b-[26px] rounded-tr-[26px] bg-white p-6 shadow-[0_2px_14px_rgba(0,0,0,0.028)]">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="text-[36px] font-medium leading-none tracking-[-0.03em] text-[#181818] tabular-nums">
                      {stats.storageGb.toLocaleString()} GB
                    </span>
                    <span className="text-[13px] text-[#7A7D85]">allocated across {stats.total} sites in 2026</span>
                  </div>

                  {/* 3-segment proportional horizontal bar */}
                  <div className="mt-4 flex h-3 w-full gap-1.5">
                    <div className="h-3 rounded-full bg-[#181818]" style={{ width: `${Math.max(6, 100 - dbPct)}%` }} />
                    <div className="h-3 rounded-full bg-[#34A877]" style={{ width: `${Math.max(14, Math.round(dbPct * 0.22))}%` }} />
                    <div
                      className="h-3 flex-1 rounded-full"
                      style={{ backgroundColor: currentAccent.color }}
                    />
                  </div>

                  {/* 3 Sparkline Breakdown Cards */}
                  <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                    {[
                      {
                        label: 'Inactive / Legacy',
                        val: `${stats.inactiveCount} sites`,
                        sub: `${100 - activePct}% of fleet`,
                        dot: '#181818',
                        stroke: '#181818',
                        fillId: 'repDark',
                        path: 'M0,44 C35,34 65,28 110,24 C155,20 190,12 240,12',
                        area: 'M0,44 C35,34 65,28 110,24 C155,20 190,12 240,12 L240,56 L0,56 Z',
                      },
                      {
                        label: 'Healthy Databases',
                        val: `${stats.healthyDbs} DBs`,
                        sub: `${dbPct}% healthy pool`,
                        dot: '#34A877',
                        stroke: '#34A877',
                        fillId: 'repGreen',
                        path: 'M0,42 C30,30 60,36 95,22 C135,12 170,26 240,10',
                        area: 'M0,42 C30,30 60,36 95,22 C135,12 170,26 240,10 L240,56 L0,56 Z',
                      },
                      {
                        label: 'Master Synced',
                        val: `${stats.synced} sites`,
                        sub: `${Math.round((stats.synced / Math.max(1, stats.total)) * 100)}% on ${MASTER_VERSION}`,
                        dot: currentAccent.color,
                        stroke: currentAccent.color,
                        fillId: 'repAccent',
                        path: 'M0,46 C40,40 80,32 125,26 C165,22 200,14 240,8',
                        area: 'M0,46 C40,40 80,32 125,26 C165,22 200,14 240,8 L240,56 L0,56 Z',
                      },
                    ].map((sp) => (
                      <div key={sp.label} className="relative overflow-hidden rounded-[22px] bg-[#F5F5F7] pt-5">
                        <div className="px-5">
                          <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#7A7D85]">
                            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: sp.dot }} />
                            {sp.label}
                          </div>
                          <div className="mt-1.5 text-[24px] font-medium tracking-[-0.025em] text-[#181818] tabular-nums">
                            {sp.val}
                          </div>
                          <div className="text-[11px] text-[#8E9299]">{sp.sub}</div>
                        </div>
                        <svg viewBox="0 0 240 56" className="mt-2 h-14 w-full" preserveAspectRatio="none">
                          <defs>
                            <linearGradient id={sp.fillId} x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor={sp.stroke} stopOpacity="0.22" />
                              <stop offset="100%" stopColor={sp.stroke} stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          <path d={sp.area} fill={`url(#${sp.fillId})`} />
                          <path d={sp.path} fill="none" stroke={sp.stroke} strokeWidth="2.2" strokeLinecap="round" />
                        </svg>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3 Signature Gradient Report Download Cards */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {[
                    {
                      tag: 'Q4 2026',
                      title: 'Annual Performance',
                      meta: 'Dec 28, 2026 · 2.4 MB',
                      bg: `linear-gradient(145deg, ${currentAccent.color} 0%, ${currentAccent.end} 100%)`,
                      bars: [34, 48, 42, 58, 66, 56, 72, 92],
                    },
                    {
                      tag: 'Q3 2026',
                      title: 'Growth Report',
                      meta: 'Oct 3, 2026 · 1.8 MB',
                      bg: 'linear-gradient(145deg, #2C2C30 0%, #151517 100%)',
                      bars: [28, 36, 42, 50, 58, 64, 70, 86],
                    },
                    {
                      tag: 'Q2 2026',
                      title: 'Database Audit',
                      meta: 'Jul 6, 2026 · 1.2 MB',
                      bg: `linear-gradient(145deg, ${currentAccent.color} 0%, ${currentAccent.end} 100%)`,
                      bars: [58, 52, 66, 48, 44, 54, 42, 34],
                    },
                  ].map((card) => (
                    <div
                      key={card.title}
                      className="rounded-[26px] bg-white p-4 shadow-[0_2px_14px_rgba(0,0,0,0.028)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-18px_rgba(24,24,24,0.16)]"
                    >
                      <div
                        className="flex h-[150px] flex-col justify-between rounded-[20px] p-4 text-white"
                        style={{ background: card.bg }}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="text-[11px] font-semibold text-white">{card.tag}</div>
                            <div className="text-[11px] text-white/75">{card.title}</div>
                          </div>
                          <span className="h-2.5 w-2.5 rounded-full border-2 border-white/80" />
                        </div>
                        <div className="grid h-16 grid-cols-8 items-end gap-1.5">
                          {card.bars.map((h, i) => (
                            <div
                              key={i}
                              className={`ai-bar-rise rounded-[4px] ${i === 7 ? 'bg-white' : 'bg-white/35'}`}
                              style={{ height: `${h}%` }}
                            />
                          ))}
                        </div>
                      </div>
                      <div className="mt-3.5 flex items-center justify-between gap-2 px-1">
                        <div>
                          <div className="text-[13.5px] font-medium text-[#181818]">{card.title}</div>
                          <div className="text-[11px] text-[#8E9299]">{card.meta}</div>
                        </div>
                        <button
                          type="button"
                          onClick={handleExportReport}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F7] px-3 py-1.5 text-[11.5px] font-medium text-[#181818] transition-colors hover:bg-[#181818] hover:text-white"
                        >
                          <Download className="h-3 w-3" />
                          CSV
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {overviewTab === 'overview' && (
              <div className="space-y-4">

            {/* ROW 1 — Deployment Overview (12-month bar chart) + Dark Infrastructure Targets Card */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              {/* LEFT: 12-Month Top-Cap Fade Bar Chart */}
              <div className="rounded-[24px] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] xl:col-span-6">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-[16px] font-medium text-[#181818]">Deployment Overview</h2>
                    <p className="text-[12px] text-[#7A7D85]">Monthly rollouts &amp; synced content volume</p>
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
                  {MONTHLY_CAPS.map((bar) => {
                    const isSel = selectedMonth === bar.m;
                    return (
                      <button
                        key={bar.m}
                        type="button"
                        onClick={() => setSelectedMonth(bar.m)}
                        className="group flex flex-col items-center gap-2 focus:outline-none"
                      >
                        <div className="relative flex h-[155px] w-full flex-col items-center justify-end">
                          {isSel && (
                            <span className="mb-1 font-mono text-[10px] font-semibold text-[#EA632C]">
                              {bar.tag}
                            </span>
                          )}
                          <div
                            className="ai-bar-rise w-full max-w-[30px] overflow-hidden rounded-t-[4px] transition-all duration-200 group-hover:opacity-90"
                            style={{
                              height: `${bar.v}%`,
                              background: isSel
                                ? `linear-gradient(180deg, color-mix(in srgb, ${currentAccent.color} 32%, transparent) 0%, transparent 100%)`
                                : 'linear-gradient(180deg, rgba(24,24,24,0.09) 0%, rgba(24,24,24,0.01) 100%)',
                              borderTop: isSel ? `3px solid ${currentAccent.color}` : '3px solid #D4D4D8',
                            }}
                          />
                        </div>
                        <span
                          className={`text-[10.5px] transition-colors ${
                            isSel ? 'font-semibold text-[#181818]' : 'text-[#8E9299] group-hover:text-[#181818]'
                          }`}
                        >
                          {bar.m}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* RIGHT: Signature Dark Charcoal Infrastructure Targets Card */}
              <div className="flex flex-col justify-between rounded-[26px] bg-[#181818] p-6 text-white shadow-[0_14px_34px_-18px_rgba(0,0,0,0.45)] xl:col-span-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#181818]">
                      <Layers className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="text-[15px] font-medium">Infrastructure Targets</div>
                      <div className="text-[11.5px] text-white/60">Real-time fleet SLA goals</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('migrations')}
                    className="rounded-full bg-white px-4 py-1.5 text-[11.5px] font-medium text-[#181818] hover:bg-[#EFEFEF]"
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
                    <div key={g.label} className="rounded-2xl bg-[#262629] px-4 py-3.5">
                      <div className="mb-2 flex items-center justify-between text-xs">
                        <span className="font-medium text-white">{g.label}</span>
                        <span className="font-mono text-[11px] text-white/80">
                          {g.val} · <span className="font-semibold text-white">{g.pct}%</span>
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-1.5 rounded-full transition-all duration-300"
                          style={{ width: `${g.pct}%`, backgroundColor: currentAccent.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* CREATIVE VISUAL TRIO + COLLAPSIBLE ACCORDION (Signature Creative Touch) */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              {/* 1. PLATFORM FLEET — Tall Stadium Capsule Bars */}
              <div className="flex flex-col justify-between rounded-[24px] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-20px_rgba(24,24,24,0.18)] xl:col-span-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#7A7D85]">Platform Fleet</div>
                    <div className="mt-1 text-[24px] font-medium leading-none tracking-[-0.03em] text-[#181818] tabular-nums">{currentPeriod.requests}</div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F5EF] px-2.5 py-1 text-[10.5px] font-semibold text-[#2EA77B]">
                    ↑ {currentPeriod.delta.replace('+', '')}
                  </span>
                </div>
                <div className="my-5 grid grid-cols-6 items-end gap-2">
                  {[
                    { k: 'US-E', v: Math.max(18, Math.round(((regionSplit[0]?.value || 0) / Math.max(1, stats.total)) * 220)) },
                    { k: 'EU-C', v: Math.max(18, Math.round(((regionSplit[1]?.value || 0) / Math.max(1, stats.total)) * 220)) },
                    { k: 'AP-S', v: Math.max(18, Math.round(((regionSplit[2]?.value || 0) / Math.max(1, stats.total)) * 220)) },
                    { k: 'ME-C', v: Math.max(18, Math.round(((regionSplit[3]?.value || 0) / Math.max(1, stats.total)) * 220)) },
                    { k: 'Sync', v: Math.max(20, Math.round((stats.synced / Math.max(1, stats.total)) * 96)) },
                    { k: 'Live', v: Math.max(20, Math.round((stats.activeCount / Math.max(1, stats.total)) * 100)), live: true },
                  ].map((col) => (
                    <div key={col.k} className="flex flex-col items-center gap-2">
                      <div className="relative flex h-[112px] w-full max-w-[26px] items-end overflow-hidden rounded-full bg-[#F1F1F3] p-[2px]">
                        <div
                          className="w-full rounded-full transition-all duration-300"
                          style={{
                            height: `${col.v}%`,
                            background: col.live
                              ? `linear-gradient(180deg, ${currentAccent.color} 0%, ${currentAccent.end} 100%)`
                              : '#181818',
                          }}
                        />
                      </div>
                      <span className={`text-[10px] font-medium ${col.live ? 'text-[#EA632C]' : 'text-[#7A7D85]'}`}>{col.k}</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <div>
                    <div className="text-[11.5px] font-medium text-[#181818]">Healthy · 30 days</div>
                    <div className="text-[10.5px] text-[#7A7D85]">{stats.healthyDbs} isolated DBs</div>
                  </div>
                  <span className="rounded-full bg-[#181818] px-3 py-1 font-mono text-[10.5px] font-medium text-white">
                    {stats.storageGb.toLocaleString()} GB
                  </span>
                </div>
              </div>

              {/* 2. DEPLOY VELOCITY — Minimalist Rounded Sticks */}
              <div className="flex flex-col justify-between rounded-[24px] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-20px_rgba(24,24,24,0.18)] xl:col-span-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[15.5px] font-medium text-[#181818]">Deploy Velocity</div>
                    <div className="mt-2.5 text-[28px] font-medium leading-none tracking-[-0.03em] text-[#181818] tabular-nums">
                      {stats.synced}/{stats.total}
                    </div>
                    <p className="mt-1.5 text-[11px] text-[#7A7D85]">Sites synced on {MASTER_VERSION} · last 7 days</p>
                  </div>
                  <button
                    type="button"
                    aria-label="Open Versions"
                    onClick={() => navigate('versions')}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4F4F6] text-[#181818] hover:bg-[#181818] hover:text-white"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-6 grid grid-cols-7 items-end gap-2">
                  {[
                    { d: 'T', h: 46, tone: 'dark' },
                    { d: 'W', h: 72, tone: 'muted' },
                    { d: 'T', h: 38, tone: 'dark' },
                    { d: 'F', h: 80, tone: 'muted' },
                    { d: 'S', h: 96, tone: 'orange' },
                    { d: 'S', h: 34, tone: 'muted' },
                    { d: 'M', h: 58, tone: 'dark' },
                  ].map((b, i) => (
                    <div key={i} className="flex flex-col items-center gap-2">
                      <div className="flex h-[96px] items-end">
                        <div
                          className="w-3 rounded-full transition-all duration-300 hover:scale-y-105"
                          style={{
                            height: `${b.h}%`,
                            backgroundColor:
                              b.tone === 'orange' ? currentAccent.color : b.tone === 'dark' ? '#181818' : '#CFCFD4',
                          }}
                        />
                      </div>
                      <span className={`h-1.5 w-1.5 rounded-full ${b.tone === 'orange' ? 'bg-[#EA632C]' : 'bg-[#CFCFD4]'}`} />
                      <span className="text-[10.5px] font-medium text-[#5E6068]">{b.d}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. SYNC MONITOR — Signature Radial Tick Sunburst Dial */}
              <div className="flex flex-col justify-between rounded-[24px] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-20px_rgba(24,24,24,0.18)] xl:col-span-3">
                <div className="flex items-center justify-between">
                  <div className="text-[15.5px] font-medium text-[#181818]">Sync Monitor</div>
                  <button
                    type="button"
                    aria-label="Open Monitoring"
                    onClick={() => navigate('monitoring')}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F4F6] text-[#181818] hover:bg-[#181818] hover:text-white"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
                <div className="relative mx-auto my-3 flex h-[146px] w-[146px] items-center justify-center">
                  <svg viewBox="0 0 160 160" className="h-full w-full">
                    {Array.from({ length: 32 }).map((_, i) => {
                      const ratio = stats.synced / Math.max(1, stats.total);
                      const filled = i < Math.round(ratio * 32);
                      const angle = (i * 360) / 32 - 90;
                      const rad = (angle * Math.PI) / 180;
                      const x1 = 80 + 54 * Math.cos(rad);
                      const y1 = 80 + 54 * Math.sin(rad);
                      const x2 = 80 + 68 * Math.cos(rad);
                      const y2 = 80 + 68 * Math.sin(rad);
                      return (
                        <line
                          key={i}
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke={filled ? currentAccent.color : '#E4E4E7'}
                          strokeWidth="4.2"
                          strokeLinecap="round"
                        />
                      );
                    })}
                  </svg>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[26px] font-medium leading-none tracking-[-0.03em] text-[#181818] tabular-nums">
                      {stats.synced}/{stats.total}
                    </span>
                    <span className="mt-1 text-[10px] text-[#7A7D85]">
                      {syncPaused ? 'Paused' : 'Live'} · 99.98% up
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={syncPaused ? 'Resume live sync' : 'Pause live sync'}
                      onClick={() => {
                        setSyncPaused((p) => !p);
                        notify(syncPaused ? 'Live sync monitor resumed' : 'Live sync monitor paused');
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F4F6] text-[#181818] hover:bg-[#181818] hover:text-white"
                    >
                      {syncPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      aria-label="Inspect errors"
                      onClick={() => navigate('monitoring')}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F4F6] text-[#181818] hover:bg-[#181818] hover:text-white"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('monitoring')}
                    className="rounded-full bg-[#F4F4F6] px-3 py-1.5 font-mono text-[10.5px] font-medium text-[#3F4146] hover:bg-[#FFF1EB] hover:text-[#EA632C]"
                  >
                    {INITIAL_API_ERRORS.length} err groups
                  </button>
                </div>
              </div>

              {/* 4. COLLAPSIBLE INTERACTIVE ACCORDION CARD (Matching Reference Image 1) */}
              <div className="flex flex-col justify-between rounded-[24px] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] xl:col-span-3">
                <div className="divide-y divide-[#EFEFF1]">
                  {/* Top Websites */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setOpenAccordion((prev) => (prev === 'top' ? 'attention' : 'top'))}
                      className="flex w-full items-center justify-between py-2.5 text-left text-[13px] font-medium text-[#181818]"
                    >
                      <span>Top Websites</span>
                      {openAccordion === 'top' ? <ChevronUp className="h-4 w-4 text-[#7A7D85]" /> : <ChevronDown className="h-4 w-4 text-[#7A7D85]" />}
                    </button>
                    {openAccordion === 'top' && (
                      <div className="space-y-2 pb-3 pt-1">
                        {websites.slice(0, 3).map((s) => (
                          <div key={s.id} className="flex items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#181818] text-[#F27441]">
                                <Globe className="h-3.5 w-3.5" />
                              </span>
                              <div className="min-w-0">
                                <div className="truncate text-xs font-medium text-[#181818]">{s.name}</div>
                                <div className="truncate font-mono text-[10px] text-[#7A7D85]">{s.region} · {s.version}</div>
                              </div>
                            </div>
                            <button type="button" onClick={() => navigate('websites')} className="p-1 text-[#8E9299] hover:text-[#181818]">
                              <MoreVertical className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Sites Requiring Attention */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setOpenAccordion((prev) => (prev === 'attention' ? 'top' : 'attention'))}
                      className="flex w-full items-center justify-between py-2.5 text-left text-[13px] font-medium text-[#181818]"
                    >
                      <span className="inline-flex items-center gap-2">
                        Sites Requiring Attention
                        <span className="h-2 w-2 rounded-full bg-[#EA632C]" />
                      </span>
                      {openAccordion === 'attention' ? <ChevronUp className="h-4 w-4 text-[#7A7D85]" /> : <ChevronDown className="h-4 w-4 text-[#7A7D85]" />}
                    </button>
                    {openAccordion === 'attention' && (
                      <div className="space-y-2.5 pb-3 pt-1">
                        {websites
                          .filter((w) => w.dbHealth !== 'healthy' || w.version !== MASTER_VERSION)
                          .slice(0, 3)
                          .map((s) => (
                            <div key={s.id} className="flex items-center justify-between gap-2">
                              <div className="flex min-w-0 items-center gap-2.5">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#181818] text-[#F27441]">
                                  <Database className="h-3.5 w-3.5" />
                                </span>
                                <div className="min-w-0">
                                  <div className="truncate text-xs font-medium text-[#181818]">{s.name}</div>
                                  <div className="truncate font-mono text-[10px] text-[#7A7D85]">
                                    {s.dbHealth} · {s.version}
                                  </div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => navigate('databases')}
                                aria-label={`Inspect ${s.name}`}
                                className="rounded-full p-1 text-[#8E9299] hover:bg-[#F4F4F6] hover:text-[#181818]"
                              >
                                <MoreVertical className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>

                  {/* Automated Backups */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setOpenAccordion((prev) => (prev === 'backups' ? 'attention' : 'backups'))}
                      className="flex w-full items-center justify-between py-2.5 text-left text-[13px] font-medium text-[#181818]"
                    >
                      <span>Automated Backups</span>
                      {openAccordion === 'backups' ? <ChevronUp className="h-4 w-4 text-[#7A7D85]" /> : <ChevronDown className="h-4 w-4 text-[#7A7D85]" />}
                    </button>
                    {openAccordion === 'backups' && (
                      <div className="space-y-2 pb-3 pt-1 text-[11px] text-[#5E6068]">
                        {backups.slice(0, 3).map((b) => (
                          <div key={b.id} className="flex items-center justify-between">
                            <span className="truncate font-medium text-[#181818]">{b.siteName}</span>
                            <span className="font-mono text-[#EA632C]">{(b.sizeMb / 1024).toFixed(1)} GB</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Security Guardrails */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setOpenAccordion((prev) => (prev === 'security' ? 'attention' : 'security'))}
                      className="flex w-full items-center justify-between py-2.5 text-left text-[13px] font-medium text-[#181818]"
                    >
                      <span>Security Guardrails</span>
                      {openAccordion === 'security' ? <ChevronUp className="h-4 w-4 text-[#7A7D85]" /> : <ChevronDown className="h-4 w-4 text-[#7A7D85]" />}
                    </button>
                    {openAccordion === 'security' && (
                      <div className="space-y-1.5 pb-2 pt-1 text-[11px]">
                        <div className="flex justify-between text-[#5E6068]">
                          <span>MFA Enforcement</span>
                          <span className="font-medium text-[#2EA77B]">Active</span>
                        </div>
                        <div className="flex justify-between text-[#5E6068]">
                          <span>Open Alerts</span>
                          <span className="font-mono text-[#EA632C]">{alerts.filter((a) => !a.resolved).length}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate('security')}
                          className="mt-1 text-[11px] font-medium text-[#EA632C] hover:underline"
                        >
                          Manage RBAC →
                        </button>
                      </div>
                    )}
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
              <div className="rounded-[26px] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.028)] transition-all duration-300 hover:shadow-[0_14px_34px_-18px_rgba(24,24,24,0.13)] p-6 xl:col-span-6">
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
                    <div className="text-[10.5px] text-[#7A7D85]">Requests ({currentPeriod.label})</div>
                    <div className="text-base font-semibold text-[#181818] tabular-nums">{currentPeriod.requests}</div>
                  </div>
                  <div>
                    <div className="text-[10.5px] text-[#7A7D85]">Errors</div>
                    <div className="text-base font-semibold text-[#181818] tabular-nums">{periodErrors}</div>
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
                          <stop offset="0%" stopColor={currentAccent.color} stopOpacity={0.22} />
                          <stop offset="100%" stopColor={currentAccent.color} stopOpacity={0} />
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
                      <Area type="monotone" dataKey="req" stroke={currentAccent.color} strokeWidth={2.2} fill="url(#aiOrangeArea)" isAnimationActive={false} />
                      <Area type="monotone" dataKey="err" stroke="#181818" strokeWidth={1.8} fill="none" isAnimationActive={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Region Donut Card */}
              <div className="flex flex-col justify-between rounded-[26px] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.028)] transition-all duration-300 hover:shadow-[0_14px_34px_-18px_rgba(24,24,24,0.13)] p-6 xl:col-span-3">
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
              <div className="flex flex-col justify-between rounded-[26px] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.028)] transition-all duration-300 hover:shadow-[0_14px_34px_-18px_rgba(24,24,24,0.13)] p-6 xl:col-span-3">
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-[15.5px] font-semibold text-[#181818]">Quick Rollout</h2>
                    <span className="rounded-full bg-[#F2F2F3] px-2 py-0.5 font-mono text-[10px] text-[#5E6068]">
                      {MASTER_VERSION}
                    </span>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    {CANARY_LEADS.map((lead) => {
                      const activeLead = selectedCanary === lead.code;
                      return (
                        <button
                          key={lead.code}
                          type="button"
                          title={`${lead.name} (${lead.region})`}
                          onClick={() => setSelectedCanary(lead.code)}
                          className={`flex h-9 w-9 items-center justify-center rounded-full text-[11px] font-semibold transition-all ${
                            activeLead
                              ? 'bg-[#EA632C] text-white ring-2 ring-[#EA632C]/35 ring-offset-2'
                              : 'bg-[#F2F2F3] text-[#181818] hover:bg-[#E4E4E7]'
                          }`}
                        >
                          {lead.code}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-2 text-[10.5px] text-[#7A7D85]">
                    Lead cluster:{' '}
                    <span className="font-medium text-[#181818]">
                      {CANARY_LEADS.find((l) => l.code === selectedCanary)?.name}
                    </span>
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
              <div className="rounded-[26px] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.028)] transition-all duration-300 hover:shadow-[0_14px_34px_-18px_rgba(24,24,24,0.13)] p-6 xl:col-span-6">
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
              <div className="flex flex-col justify-between rounded-[26px] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.028)] transition-all duration-300 hover:shadow-[0_14px_34px_-18px_rgba(24,24,24,0.13)] p-6 xl:col-span-3">
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-[15.5px] font-semibold text-[#181818]">Queue & Alerts</h2>
                    <span className="rounded-full bg-[#E6F5EF] px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-[#2EA77B]">
                      {failedJobsCount + migFailed} open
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
                  </div>
                </div>
                {latestMig && (
                  <div className="mt-4 rounded-2xl bg-[#F5F5F7] p-3.5">
                    <div className="mb-1.5 flex items-center justify-between text-[11px]">
                      <span className="font-medium text-[#181818]">Latest Migration</span>
                      <span className="font-mono text-[#EA632C]">{migDone}/{latestMig.results.length}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[#E4E4E7]">
                      <div className="h-1.5 rounded-full bg-[#EA632C]" style={{ width: `${migPct}%` }} />
                    </div>
                    {migFailed > 0 && (
                      <button
                        type="button"
                        onClick={() => handleRetryMigration(latestMig.id)}
                        className="mt-3 w-full rounded-full bg-[#181818] py-2 text-[11px] font-medium text-white hover:bg-[#EA632C]"
                      >
                        Retry {migFailed} failed migrations
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* System Health Gauge */}
              <div className="rounded-[26px] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.028)] transition-all duration-300 hover:shadow-[0_14px_34px_-18px_rgba(24,24,24,0.13)] p-6 xl:col-span-3">
                <h2 className="text-[15.5px] font-semibold text-[#181818]">System Health</h2>
                <div className="relative mx-auto my-3 h-[126px] w-[126px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { v: overallPct, c: currentAccent.color },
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
                        <Cell fill={currentAccent.color} />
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
                    { label: 'DB Health', pct: dbPct, color: currentAccent.color },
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
            <div className="rounded-[26px] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.028)] transition-all duration-300 hover:shadow-[0_14px_34px_-18px_rgba(24,24,24,0.13)] p-6">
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
                      <span key={l} className="h-2.5 w-2.5 rounded-[3px]" style={{ backgroundColor: heatBg(l, currentAccent.color) }} />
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
                          title={`Week ${ci + 1}, Day ${ri + 1} · ${val === 0 ? 'No' : val * 3} fleet events`}
                          className="aspect-square rounded-[3px] transition-transform hover:scale-125"
                          style={{ backgroundColor: heatBg(val, currentAccent.color) }}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            </div>
            )}
          </div>
        )}

        {/* ===================== WEBSITES — EXACT Image 3 Header + 3 Summary Cards + Count Filter Bar ===================== */}
        {active === 'websites' && (
          <div className="ai-fade-up space-y-4">
            <div className="rounded-[26px] bg-white p-6 shadow-[0_2px_14px_rgba(0,0,0,0.028)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-[22px] font-medium tracking-[-0.02em] text-[#181818]">All Websites</h1>
                  <p className="mt-0.5 text-[12.5px] text-[#7A7D85]">{websites.length} isolated sites across 4 edge regions</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAddOpen(true)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#F5F5F7] px-4 text-[12.5px] font-medium text-[#181818] hover:bg-[#EAEAEF]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Website
                  </button>
                  <button
                    type="button"
                    onClick={handleExportReport}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#181818] px-4 text-[12.5px] font-medium text-white hover:bg-[#2C2C2C]"
                  >
                    <Download className="h-3.5 w-3.5" /> Export CSV
                  </button>
                </div>
              </div>

              {/* 3 Soft Summary Cards (matching Money in / Money out / Pending) */}
              <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="flex items-center gap-3.5 rounded-[20px] bg-[#F5F5F7] p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#2EA77B] shadow-sm">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-[#7A7D85]">Active Sites</div>
                    <div className="text-[20px] font-medium leading-tight text-[#181818] tabular-nums">{stats.activeCount}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3.5 rounded-[20px] bg-[#F5F5F7] p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#181818] shadow-sm">
                    <Globe className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-[#7A7D85]">Inactive Sites</div>
                    <div className="text-[20px] font-medium leading-tight text-[#181818] tabular-nums">{stats.inactiveCount}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3.5 rounded-[20px] bg-[#F5F5F7] p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#EAB308] shadow-sm">
                    <AlertTriangle className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-[#7A7D85]">Pending DNS</div>
                    <div className="text-[20px] font-medium leading-tight text-[#181818] tabular-nums">{pendingDnsCount}</div>
                  </div>
                </div>
              </div>

              {/* Search Pill + Count-Badge Segmented Filter Bar */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <div className="relative flex-1 sm:max-w-xs">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8E9299]" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search websites..."
                    className="h-10 w-full rounded-full border border-[#EAEAEF] bg-white pl-9 pr-4 text-[12.5px] outline-none focus:border-[#181818]"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1 rounded-full bg-[#F5F5F7] p-1">
                  {(
                    [
                      { id: 'all', label: 'All', count: websites.length },
                      { id: 'active', label: 'Active', count: stats.activeCount },
                      { id: 'inactive', label: 'Inactive', count: stats.inactiveCount },
                      { id: 'pending', label: 'Pending', count: pendingDnsCount },
                    ] as const
                  ).map((f) => {
                    const sel = siteStatusFilter === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setSiteStatusFilter(f.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-all ${
                          sel ? 'bg-[#181818] text-white' : 'text-[#5E6068] hover:text-[#181818]'
                        }`}
                      >
                        <span>{f.label}</span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                            sel ? 'bg-white/20 text-white' : 'bg-white text-[#7A7D85]'
                          }`}
                        >
                          {f.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="relative">
                  <select
                    value={regionFilter}
                    onChange={(e) => setRegionFilter(e.target.value)}
                    className="h-10 appearance-none rounded-full border border-[#EAEAEF] bg-white pl-4 pr-10 text-[12px] outline-none focus:border-[#181818]"
                  >
                    <option value="all">All Regions</option>
                    <option value="us-east-1">us-east-1</option>
                    <option value="eu-central-1">eu-central-1</option>
                    <option value="ap-south-1">ap-south-1</option>
                    <option value="me-central-1">me-central-1</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5E6068]" />
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-[26px] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.028)] transition-all duration-300 hover:shadow-[0_14px_34px_-18px_rgba(24,24,24,0.13)]">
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
                              setEditDomain(s.domain);
                              setEditRegion(s.region);
                              setEditPlan(s.plan);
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
          <div className="ai-fade-up space-y-4">
            <div className="rounded-[26px] bg-white p-6 shadow-[0_2px_14px_rgba(0,0,0,0.028)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-[22px] font-medium tracking-[-0.02em] text-[#181818]">Isolated Databases</h1>
                  <p className="mt-0.5 text-[12.5px] text-[#7A7D85]">{filteredDbs.length} dedicated databases · {stats.storageGb} GB / {stats.quotaGb} GB allocated</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8E9299]" />
                    <input
                      value={dbSearch}
                      onChange={(e) => setDbSearch(e.target.value)}
                      placeholder="Search databases..."
                      className="h-10 rounded-full border border-[#EAEAEF] bg-white pl-9 pr-4 text-[12.5px] outline-none focus:border-[#EA632C]"
                    />
                  </div>
                  <div className="flex items-center gap-1 rounded-full bg-[#F5F5F7] p-1">
                    {(['all', 'healthy', 'warning', 'critical'] as const).map((hf) => (
                      <button
                        key={hf}
                        type="button"
                        onClick={() => setDbFilter(hf)}
                        className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium capitalize transition-all ${
                          dbFilter === hf ? 'bg-[#181818] text-white' : 'text-[#5E6068] hover:text-[#181818]'
                        }`}
                      >
                        {hf}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="flex items-center gap-3.5 rounded-[20px] bg-[#F5F5F7] p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#2EA77B] shadow-sm">
                    <Database className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-[#7A7D85]">Healthy Pools</div>
                    <div className="text-[20px] font-medium leading-tight text-[#181818] tabular-nums">{stats.healthyDbs}/{stats.total}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3.5 rounded-[20px] bg-[#F5F5F7] p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#EA632C] shadow-sm">
                    <Archive className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-[#7A7D85]">Verified Snapshots</div>
                    <div className="text-[20px] font-medium leading-tight text-[#181818] tabular-nums">{backups.length}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3.5 rounded-[20px] bg-[#F5F5F7] p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#DC4C4C] shadow-sm">
                    <AlertTriangle className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-[#7A7D85]">Critical Alerts</div>
                    <div className="text-[20px] font-medium leading-tight text-[#181818] tabular-nums">{stats.criticalDbs}</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {(showAllDbs ? filteredDbs : filteredDbs.slice(0, 12)).map((s) => (
                <div key={s.id} className="rounded-[26px] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.028)] transition-all duration-300 hover:shadow-[0_14px_34px_-18px_rgba(24,24,24,0.13)] p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-[#EA632C]">{s.dbName}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${
                        s.dbHealth === 'healthy'
                          ? 'bg-[#E6F5EF] text-[#2EA77B]'
                          : s.dbHealth === 'warning'
                          ? 'bg-[#FEF3C7] text-[#B45309]'
                          : 'bg-[#FDEBEC] text-[#DC4C4C]'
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
            {filteredDbs.length > 12 && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setShowAllDbs((v) => !v)}
                  className="rounded-full border border-[#ECECEE] bg-white px-5 py-2 text-xs font-medium text-[#181818] hover:bg-[#181818] hover:text-white"
                >
                  {showAllDbs ? 'Show top 12 databases' : `Show all ${filteredDbs.length} databases`}
                </button>
              </div>
            )}
            <div className="rounded-[26px] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.028)] transition-all duration-300 hover:shadow-[0_14px_34px_-18px_rgba(24,24,24,0.13)] p-5">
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
          <div className="ai-fade-up space-y-4">
            <div className="rounded-[26px] bg-white p-6 shadow-[0_2px_14px_rgba(0,0,0,0.028)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-[22px] font-medium tracking-[-0.02em] text-[#181818]">Code &amp; Versions</h1>
                  <p className="mt-0.5 text-[12.5px] text-[#7A7D85]">Master release control and version rollout across all {stats.total} websites</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setWebsites((prev) => prev.map((w) => ({ ...w, version: MASTER_VERSION, lastDeployedAt: 'Just now' })));
                    setReleases((prev) => prev.map((r, i) => (i === 0 ? { ...r, sitesCount: websites.length } : r)));
                    notify(`All ${websites.length} websites updated to ${MASTER_VERSION}`);
                  }}
                  className="rounded-full bg-[#181818] px-5 py-2.5 text-[12.5px] font-medium text-white hover:bg-[#2C2C2C]"
                >
                  Sync All to {MASTER_VERSION}
                </button>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="flex items-center gap-3.5 rounded-[20px] bg-[#F5F5F7] p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#EA632C] shadow-sm">
                    <GitBranch className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-[#7A7D85]">Master Version</div>
                    <div className="font-mono text-[20px] font-medium leading-tight text-[#181818]">{MASTER_VERSION}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3.5 rounded-[20px] bg-[#F5F5F7] p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#2EA77B] shadow-sm">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-[#7A7D85]">Synced Sites</div>
                    <div className="text-[20px] font-medium leading-tight text-[#181818] tabular-nums">{stats.synced}/{stats.total}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3.5 rounded-[20px] bg-[#F5F5F7] p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#181818] shadow-sm">
                    <Layers className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-[#7A7D85]">Pending Update</div>
                    <div className="text-[20px] font-medium leading-tight text-[#181818] tabular-nums">{stats.total - stats.synced}</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {releases.map((rel) => (
                <div key={rel.id} className="rounded-[26px] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.028)] transition-all duration-300 hover:shadow-[0_14px_34px_-18px_rgba(24,24,24,0.13)] p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-semibold text-[#EA632C]">{rel.version}</span>
                    <span className="rounded-full bg-[#F5F5F7] px-2.5 py-0.5 text-[10.5px] font-medium text-[#5E6068]">
                      {rel.channel}
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-medium text-[#181818]">{rel.title}</div>
                  <div className="mt-2 font-mono text-[10.5px] text-[#8E9299]">
                    commit {rel.commitHash} · {rel.version === MASTER_VERSION ? stats.synced : rel.sitesCount} sites
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================== MIGRATIONS ===================== */}
        {active === 'migrations' && (
          <div className="ai-fade-up space-y-4">
            <div className="rounded-[26px] bg-white p-6 shadow-[0_2px_14px_rgba(0,0,0,0.028)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-[22px] font-medium tracking-[-0.02em] text-[#181818]">Database Migrations</h1>
                  <p className="mt-0.5 text-[12.5px] text-[#7A7D85]">Release schema changes once and execute across all {stats.total} isolated databases</p>
                </div>
                {latestMig && migFailed > 0 && (
                  <button
                    type="button"
                    onClick={() => handleRetryMigration(latestMig.id)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#EA632C] px-5 py-2.5 text-[12.5px] font-medium text-white hover:opacity-90"
                  >
                    <RotateCw className="h-3.5 w-3.5" /> Retry Failed ({migFailed})
                  </button>
                )}
              </div>
              <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="flex items-center gap-3.5 rounded-[20px] bg-[#F5F5F7] p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#181818] shadow-sm">
                    <Layers className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-[#7A7D85]">Total Releases</div>
                    <div className="text-[20px] font-medium leading-tight text-[#181818] tabular-nums">{migrations.length}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3.5 rounded-[20px] bg-[#F5F5F7] p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#2EA77B] shadow-sm">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-[#7A7D85]">Latest Completed</div>
                    <div className="text-[20px] font-medium leading-tight text-[#181818] tabular-nums">{migDone}/{latestMig?.results.length || stats.total}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3.5 rounded-[20px] bg-[#F5F5F7] p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#DC4C4C] shadow-sm">
                    <AlertTriangle className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-[#7A7D85]">Failed Sites</div>
                    <div className="text-[20px] font-medium leading-tight text-[#181818] tabular-nums">{migFailed}</div>
                  </div>
                </div>
              </div>
            </div>
            {migrations.map((mig) => {
              const failed = mig.results.filter((r) => r.status === 'failed').length;
              const done = mig.results.filter((r) => r.status === 'completed').length;
              return (
                <div key={mig.id} className="rounded-[26px] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.028)] transition-all duration-300 hover:shadow-[0_14px_34px_-18px_rgba(24,24,24,0.13)] p-6">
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
          <div className="ai-fade-up space-y-4">
            <div className="rounded-[26px] bg-white p-6 shadow-[0_2px_14px_rgba(0,0,0,0.028)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-[22px] font-medium tracking-[-0.02em] text-[#181818]">Security &amp; Audit</h1>
                  <p className="mt-0.5 text-[12.5px] text-[#7A7D85]">Super Admin access control, suspicious activity monitoring &amp; editable RBAC permissions</p>
                </div>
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
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#181818] px-5 py-2.5 text-[12.5px] font-medium text-white hover:bg-[#2C2C2C]"
                >
                  <UserPlus className="h-3.5 w-3.5" /> Invite Admin
                </button>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="flex items-center gap-3.5 rounded-[20px] bg-[#F5F5F7] p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#181818] shadow-sm">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-[#7A7D85]">Super Admins</div>
                    <div className="text-[20px] font-medium leading-tight text-[#181818] tabular-nums">{admins.length}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3.5 rounded-[20px] bg-[#F5F5F7] p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#EA632C] shadow-sm">
                    <ShieldAlert className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-[#7A7D85]">Open Risk Alerts</div>
                    <div className="text-[20px] font-medium leading-tight text-[#181818] tabular-nums">{openSecurityAlerts}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3.5 rounded-[20px] bg-[#F5F5F7] p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#2EA77B] shadow-sm">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-[#7A7D85]">MFA Enrolled</div>
                    <div className="text-[20px] font-medium leading-tight text-[#181818] tabular-nums">
                      {admins.filter((a) => a.mfaEnabled).length}/{admins.length}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {alerts.filter((a) => !a.resolved).map((a) => (
                <div key={a.id} className="rounded-[26px] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.028)] transition-all duration-300 hover:shadow-[0_14px_34px_-18px_rgba(24,24,24,0.13)] p-5">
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
            <div className="overflow-hidden rounded-[26px] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.028)] transition-all duration-300 hover:shadow-[0_14px_34px_-18px_rgba(24,24,24,0.13)] p-5">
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
            <div className="rounded-[26px] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.028)] transition-all duration-300 hover:shadow-[0_14px_34px_-18px_rgba(24,24,24,0.13)] p-5 space-y-2 text-xs">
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
          <div className="ai-fade-up space-y-4">
            <div className="rounded-[26px] bg-white p-6 shadow-[0_2px_14px_rgba(0,0,0,0.028)]">
              <div>
                <h1 className="text-[22px] font-medium tracking-[-0.02em] text-[#181818]">Monitoring &amp; Error Logs</h1>
                <p className="mt-0.5 text-[12.5px] text-[#7A7D85]">Real-time uptime heartbeat, API error groups, failed jobs &amp; live control-plane logs</p>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="flex items-center gap-3.5 rounded-[20px] bg-[#F5F5F7] p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#2EA77B] shadow-sm">
                    <Activity className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-[#7A7D85]">60-Day Uptime</div>
                    <div className="text-[20px] font-medium leading-tight text-[#181818] tabular-nums">99.98%</div>
                  </div>
                </div>
                <div className="flex items-center gap-3.5 rounded-[20px] bg-[#F5F5F7] p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#DC4C4C] shadow-sm">
                    <AlertTriangle className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-[#7A7D85]">API Error Groups</div>
                    <div className="text-[20px] font-medium leading-tight text-[#181818] tabular-nums">{INITIAL_API_ERRORS.length}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3.5 rounded-[20px] bg-[#F5F5F7] p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#EA632C] shadow-sm">
                    <RotateCw className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-[#7A7D85]">Failed Jobs</div>
                    <div className="text-[20px] font-medium leading-tight text-[#181818] tabular-nums">{failedJobsCount}</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="rounded-[26px] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.028)] transition-all duration-300 hover:shadow-[0_14px_34px_-18px_rgba(24,24,24,0.13)] p-5">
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
              <div className="rounded-[26px] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.028)] transition-all duration-300 hover:shadow-[0_14px_34px_-18px_rgba(24,24,24,0.13)] p-5 space-y-2">
                <div className="text-sm font-semibold text-[#181818]">API Errors</div>
                {INITIAL_API_ERRORS.map((e) => (
                  <div key={e.id} className="flex items-center justify-between rounded-xl bg-[#F8F8FA] px-3 py-2 text-xs">
                    <span className="font-mono text-[#181818]">{e.endpoint}</span>
                    <span className="rounded-full bg-[#FDEBEC] px-2 py-0.5 font-mono text-[10px] text-[#DC4C4C]">{e.statusCode}</span>
                  </div>
                ))}
              </div>
              <div className="rounded-[26px] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.028)] transition-all duration-300 hover:shadow-[0_14px_34px_-18px_rgba(24,24,24,0.13)] p-5 space-y-2">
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
          <div className="ai-fade-up space-y-4">
            <div className="rounded-[26px] bg-white p-6 shadow-[0_2px_14px_rgba(0,0,0,0.028)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-[22px] font-medium tracking-[-0.02em] text-[#181818]">Global System Settings</h1>
                  <p className="mt-0.5 text-[12.5px] text-[#7A7D85]">Shared feature flags, deployment rules &amp; backup policies across {stats.total} websites</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    addAudit('settings.update', 'global_config');
                    notify('Global system settings saved');
                  }}
                  className="rounded-full bg-[#181818] px-5 py-2.5 text-[12.5px] font-medium text-white hover:bg-[#2C2C2C]"
                >
                  Save Changes
                </button>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="flex items-center gap-3.5 rounded-[20px] bg-[#F5F5F7] p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#EA632C] shadow-sm">
                    <Settings className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-[#7A7D85]">Enabled Flags</div>
                    <div className="text-[20px] font-medium leading-tight text-[#181818] tabular-nums">
                      {flags.filter((f) => f.enabled).length}/{flags.length}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3.5 rounded-[20px] bg-[#F5F5F7] p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#2EA77B] shadow-sm">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-[#7A7D85]">Auto-Rollback</div>
                    <div className="text-[20px] font-medium leading-tight text-[#181818]">{autoRollback ? 'ON' : 'OFF'}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3.5 rounded-[20px] bg-[#F5F5F7] p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#181818] shadow-sm">
                    <Globe className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-[#7A7D85]">Theme &amp; Accent</div>
                    <div className="text-[20px] font-medium capitalize leading-tight text-[#181818]">{themeMode} · {accentId}</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {flags.map((f) => (
                <div key={f.key} className="flex items-center justify-between rounded-[26px] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.028)] transition-all duration-300 hover:shadow-[0_14px_34px_-18px_rgba(24,24,24,0.13)] p-5">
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
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#7A7D85]">Website Name</label>
                <input
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#ECECEE] bg-[#F8F8FA] px-3.5 text-sm outline-none focus:border-[#EA632C]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#7A7D85]">Connected Domain</label>
                <input
                  required
                  value={editDomain}
                  onChange={(e) => setEditDomain(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#ECECEE] bg-[#F8F8FA] px-3.5 font-mono text-xs outline-none focus:border-[#EA632C]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[#7A7D85]">Region</label>
                  <select value={editRegion} onChange={(e) => setEditRegion(e.target.value as RegionCode)} className="h-9 w-full rounded-xl border border-[#ECECEE] bg-[#F8F8FA] px-2 text-xs">
                    <option value="us-east-1">us-east-1</option>
                    <option value="eu-central-1">eu-central-1</option>
                    <option value="ap-south-1">ap-south-1</option>
                    <option value="me-central-1">me-central-1</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[#7A7D85]">Plan Tier</label>
                  <select value={editPlan} onChange={(e) => setEditPlan(e.target.value as PlanTier)} className="h-9 w-full rounded-xl border border-[#ECECEE] bg-[#F8F8FA] px-2 text-xs">
                    <option value="Enterprise">Enterprise</option>
                    <option value="Growth">Growth</option>
                    <option value="Standard">Standard</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#7A7D85]">Owner Email</label>
                <input
                  type="email"
                  required
                  value={editOwner}
                  onChange={(e) => setEditOwner(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#ECECEE] bg-[#F8F8FA] px-3.5 font-mono text-xs outline-none focus:border-[#EA632C]"
                />
              </div>
              <button type="submit" className="h-10 w-full rounded-full bg-[#EA632C] text-xs font-medium text-white hover:bg-[#D95520]">
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div className="ai-pop-in fixed bottom-16 right-5 z-[110] inline-flex items-center gap-2 rounded-full bg-[#181818] px-4 py-2.5 text-xs font-medium text-white shadow-xl sm:bottom-5">
          <AlertTriangle style={{ color: currentAccent.color }} className="h-3.5 w-3.5" />
          {toast}
        </div>
      )}
    </div>
  );
}
