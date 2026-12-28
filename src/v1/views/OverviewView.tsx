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
  AlertTriangle,
  ArrowUpRight,
  Database,
  GitBranch,
  Globe,
  Layers,
  Plus,
  Server,
  ShieldAlert,
} from 'lucide-react';
import type {
  ApiErrorLog,
  AuditLog,
  MigrationRecord,
  NavSection,
  Website,
} from '../types';
import {
  MASTER_VERSION,
  TRAFFIC_DATA_24H,
  TRAFFIC_DATA_30D,
  TRAFFIC_DATA_7D,
} from '../data/mockData';
import { Badge, Panel, StatusDot } from '../components/UI';

interface OverviewViewProps {
  websites: Website[];
  migrations: MigrationRecord[];
  apiErrors: ApiErrorLog[];
  auditLogs: AuditLog[];
  onNavigate: (section: NavSection) => void;
  onOpenAddSite: () => void;
  onSelectSite: (site: Website) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  websites,
  migrations,
  apiErrors,
  auditLogs,
  onNavigate,
  onOpenAddSite,
  onSelectSite,
}) => {
  const [range, setRange] = useState<'24h' | '7d' | '30d'>('24h');

  const stats = useMemo(() => {
    const total = websites.length;
    const active = websites.filter((w) => w.status === 'active').length;
    const inactive = total - active;
    const dbHealthy = websites.filter((w) => w.dbHealth === 'healthy').length;
    const dbCritical = websites.filter((w) => w.dbHealth === 'critical').length;
    const onMaster = websites.filter((w) => w.version === MASTER_VERSION).length;
    const outdated = total - onMaster;
    const totalErrors = websites.reduce((sum, w) => sum + w.errors24h, 0);
    const totalStorageGb = websites.reduce((sum, w) => sum + w.dbStorageGb, 0);
    const totalQuotaGb = websites.reduce((sum, w) => sum + w.dbQuotaGb, 0);
    const avgLatency = Math.round(
      websites.filter((w) => w.status === 'active').reduce((s, w) => s + w.latencyMs, 0) /
        Math.max(1, active)
    );
    return {
      total,
      active,
      inactive,
      dbHealthy,
      dbCritical,
      onMaster,
      outdated,
      totalErrors,
      totalStorageGb: Math.round(totalStorageGb).toLocaleString(),
      totalQuotaGb,
      avgLatency,
    };
  }, [websites]);

  const latestMigration = migrations[0];
  const migFailed = latestMigration?.results.filter((r) => r.status === 'failed').length || 0;
  const migCompleted = latestMigration?.results.filter((r) => r.status === 'completed').length || 0;

  const chartData =
    range === '24h' ? TRAFFIC_DATA_24H : range === '7d' ? TRAFFIC_DATA_7D : TRAFFIC_DATA_30D;

  const attentionSites = useMemo(
    () =>
      websites
        .filter((w) => w.dbHealth !== 'healthy' || w.version !== MASTER_VERSION || w.status === 'inactive')
        .slice(0, 5),
    [websites]
  );

  const activePct = Math.round((stats.active / Math.max(1, stats.total)) * 100);
  const deployPct = Math.round((stats.onMaster / Math.max(1, stats.total)) * 100);
  const dbPct = Math.round((stats.dbHealthy / Math.max(1, stats.total)) * 100);
  const migTotal = latestMigration?.results.length || stats.total;
  const migPct = Math.round((migCompleted / Math.max(1, migTotal)) * 100);
  const overallHealth = Math.round((activePct + deployPct + dbPct + migPct) / 4);

  const donutData = [
    { name: 'Healthy', value: overallHealth, color: '#F47A1F' },
    { name: 'Attention', value: Math.max(0, 100 - overallHealth), color: '#E4E4E7' },
  ];

  const miniBars = [34, 52, 41, 68, 59, 84, 72];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Clean Editorial Header — Single-Line Aligned Actions */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-borderSoft bg-white px-3 py-1 text-[11px] font-medium text-[#111111]">
            <span className="h-2 w-2 rounded-full bg-[#15803D]" />
            Master Control Plane
            <span className="text-borderStrong">·</span>
            <span className="font-mono text-[#F47A1F]">{MASTER_VERSION}</span>
          </div>
          <h1 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-[#111111]">
            Master ContentFlow
          </h1>
          <p className="mt-1 text-[13.5px] font-normal text-ink-secondary">
            Manage isolated websites, dedicated databases, releases, and fleet migrations.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5 overflow-x-auto">
          <button
            onClick={() => onNavigate('migrations')}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-borderSoft bg-white px-4 text-xs font-medium text-[#111111] transition-colors hover:border-[#111111]"
          >
            <Layers className="h-3.5 w-3.5 text-[#F47A1F]" />
            Run Migration
          </button>
          <button
            onClick={() => onNavigate('versions')}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-borderSoft bg-white px-4 text-xs font-medium text-[#111111] transition-colors hover:border-[#111111]"
          >
            <GitBranch className="h-3.5 w-3.5 text-[#111111]" />
            Deploy Release
          </button>
          <button
            onClick={onOpenAddSite}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#F47A1F] px-4 text-xs font-medium text-white shadow-orangeGlow transition-colors hover:bg-[#DC6A14]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Website
          </button>
        </div>
      </div>

      {/* Bento KPI Grid — Featured Fleet Card + 4 Compact Metric Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-12">
        {/* Featured Fleet Card */}
        <div className="relative overflow-hidden rounded-2xl bg-[#111111] p-6 text-white shadow-card xl:col-span-4">
          <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#F47A1F]/20 blur-2xl" />
          <div className="relative flex h-full flex-col justify-between gap-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                  Fleet Websites
                </div>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="font-display font-tabular text-[44px] font-semibold leading-none tracking-tight text-white">
                    {stats.total}
                  </span>
                  <span className="rounded-full bg-[#F47A1F]/20 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#F47A1F]">
                    {activePct}% active
                  </span>
                </div>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#F47A1F]">
                <Globe className="h-5 w-5" />
              </span>
            </div>

            <div>
              {/* Segmented Active / Inactive Ratio Bar */}
              <div className="flex h-2 w-full gap-1 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#F47A1F] transition-all duration-500"
                  style={{ width: `${activePct}%` }}
                />
                <div
                  className="h-full rounded-full bg-zinc-500/60"
                  style={{ width: `${Math.max(4, 100 - activePct)}%` }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between text-[11.5px]">
                <span className="inline-flex items-center gap-1.5 text-zinc-200">
                  <span className="h-2 w-2 rounded-full bg-[#F47A1F]" />
                  {stats.active} Active
                </span>
                <span className="inline-flex items-center gap-1.5 text-zinc-400">
                  <span className="h-2 w-2 rounded-full bg-zinc-500" />
                  {stats.inactive} Inactive
                </span>
                <span className="font-mono text-zinc-400">{stats.total} DBs</span>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Clean Bento Metric Cards */}
        <div className="soft-card flex flex-col justify-between rounded-2xl p-5 xl:col-span-2">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-ink-secondary">Errors (24h)</span>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </div>
          <div className="mt-3">
            <div className="font-display font-tabular text-[32px] font-semibold leading-none text-[#111111]">
              {stats.totalErrors}
            </div>
            <div className="mt-3 flex h-7 items-end gap-1">
              {miniBars.map((h, i) => (
                <div
                  key={i}
                  className={`flex-1 rounded-sm ${i === 5 ? 'bg-red-500' : 'bg-red-100'}`}
                  style={{ height: `${Math.max(20, h)}%` }}
                />
              ))}
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2 whitespace-nowrap text-[10.5px]">
              <span className="text-ink-muted">{apiErrors.length} endpoints</span>
              <span className="font-medium text-red-600">
                {stats.totalErrors > 50 ? '+4.2%' : '-12.4%'}
              </span>
            </div>
          </div>
        </div>

        <div className="soft-card flex flex-col justify-between rounded-2xl p-5 xl:col-span-2">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-ink-secondary">DB Health</span>
            <Database className="h-4 w-4 text-[#F47A1F]" />
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-1.5">
              <span className="font-display font-tabular text-[32px] font-semibold leading-none text-[#111111]">
                {stats.dbHealthy}
              </span>
              <span className="font-mono text-sm text-ink-muted">/{stats.total}</span>
            </div>
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
              <div
                className="h-1.5 rounded-full bg-[#15803D]"
                style={{ width: `${dbPct}%` }}
              />
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2 whitespace-nowrap text-[10.5px]">
              <span className="text-ink-muted">{stats.totalStorageGb} GB</span>
              <span className={stats.dbCritical > 0 ? 'font-medium text-red-600' : 'font-medium text-[#15803D]'}>
                {stats.dbCritical} critical
              </span>
            </div>
          </div>
        </div>

        <div className="soft-card flex flex-col justify-between rounded-2xl p-5 xl:col-span-2">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-ink-secondary">Deployments</span>
            <GitBranch className="h-4 w-4 text-[#F47A1F]" />
          </div>
          <div className="mt-3">
            <div className="font-display font-tabular text-[32px] font-semibold leading-none text-[#111111]">
              {deployPct}%
            </div>
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
              <div
                className="h-1.5 rounded-full bg-[#F47A1F]"
                style={{ width: `${deployPct}%` }}
              />
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2 whitespace-nowrap text-[10.5px]">
              <span className="text-ink-muted">{stats.onMaster} synced</span>
              <span className="font-medium text-[#B8500B]">{stats.outdated} pending</span>
            </div>
          </div>
        </div>

        <div className="soft-card flex flex-col justify-between rounded-2xl p-5 xl:col-span-2">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-ink-secondary">Avg Latency</span>
            <Server className="h-4 w-4 text-[#111111]" />
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-1">
              <span className="font-display font-tabular text-[32px] font-semibold leading-none text-[#111111]">
                {stats.avgLatency}
              </span>
              <span className="text-xs text-ink-muted">ms</span>
            </div>
            <div className="mt-3 flex h-7 items-end gap-1">
              {[42, 38, 46, 54, 48, 36, 40].map((h, i) => (
                <div
                  key={i}
                  className={`flex-1 rounded-sm ${i === 3 ? 'bg-[#111111]' : 'bg-zinc-200'}`}
                  style={{ height: `${h + 25}%` }}
                />
              ))}
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2 whitespace-nowrap text-[10.5px]">
              <span className="text-ink-muted">4 regions</span>
              <span className="font-medium text-[#15803D]">99.98%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Traffic Chart + Fleet Health */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Panel className="flex flex-col p-5 xl:col-span-2">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-[#111111]">
                Platform Traffic & Error Telemetry
              </h2>
              <p className="text-xs text-ink-secondary">
                Aggregated API requests (k) and error events across all active websites
              </p>
            </div>
            <div className="inline-flex items-center gap-1 rounded-xl border border-borderSoft bg-canvas p-1">
              {(['24h', '7d', '30d'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={`rounded-lg px-3 py-1.5 font-mono text-[11px] font-medium whitespace-nowrap transition-colors ${
                    range === r
                      ? 'bg-[#111111] text-white'
                      : 'text-ink-muted hover:text-[#111111]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-[260px] flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 6, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="reqGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F47A1F" stopOpacity={0.32} />
                    <stop offset="100%" stopColor="#F47A1F" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="errGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F43F5E" stopOpacity={0.32} />
                    <stop offset="100%" stopColor="#F43F5E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" vertical={false} />
                <XAxis
                  dataKey="time"
                  stroke="#71717A"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  fontFamily="JetBrains Mono"
                />
                <YAxis
                  stroke="#71717A"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  fontFamily="JetBrains Mono"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#D4D4D8',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontFamily: 'JetBrains Mono',
                  }}
                  itemStyle={{ color: '#111111' }}
                />
                <Area
                  type="monotone"
                  dataKey="requests"
                  name="Requests (k)"
                  stroke="#F47A1F"
                  strokeWidth={2}
                  fill="url(#reqGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="errors"
                  name="Errors"
                  stroke="#F43F5E"
                  strokeWidth={1.8}
                  fill="url(#errGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel className="flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#111111]">
                System Health
              </h2>
              <Badge variant="live">
                <StatusDot status="live" pulse /> Live
              </Badge>
            </div>

            {/* Radial Donut Summary */}
            <div className="my-4 flex items-center gap-4 rounded-2xl border border-borderSoft bg-canvas p-3.5">
              <div className="relative h-[86px] w-[86px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      dataKey="value"
                      cx="50%"
                      cy="50%"
                      innerRadius={30}
                      outerRadius={40}
                      startAngle={90}
                      endAngle={-270}
                      stroke="none"
                      cornerRadius={6}
                    >
                      {donutData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display font-tabular text-base font-semibold text-[#111111]">
                    {overallHealth}%
                  </span>
                </div>
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-medium text-[#111111]">Fleet Readiness</div>
                <p className="mt-0.5 text-[11.5px] leading-snug text-ink-secondary">
                  Composite score across uptime, DB pools, releases & migrations.
                </p>
              </div>
            </div>

            {/* Clean Hairline Metric Matrix */}
            <div className="divide-y divide-borderSoft">
              {[
                { label: 'Active Websites', count: `${stats.active}/${stats.total}`, pct: activePct, dot: 'bg-[#15803D]' },
                { label: `Synced on ${MASTER_VERSION}`, count: `${stats.onMaster}/${stats.total}`, pct: deployPct, dot: 'bg-[#F47A1F]' },
                { label: 'Healthy Isolated DBs', count: `${stats.dbHealthy}/${stats.total}`, pct: dbPct, dot: 'bg-[#111111]' },
                { label: 'Latest Migration', count: `${migCompleted}/${migTotal}`, pct: migPct, dot: migFailed > 0 ? 'bg-red-600' : 'bg-[#15803D]' },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between py-2.5 text-xs">
                  <span className="inline-flex items-center gap-2 text-ink-secondary">
                    <span className={`h-2 w-2 rounded-full ${row.dot}`} />
                    {row.label}
                  </span>
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[11.5px] text-[#111111]">{row.count}</span>
                    <span className="w-9 text-right font-mono text-[10.5px] text-ink-muted">
                      {row.pct}%
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {migFailed > 0 && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] font-medium text-red-700">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                {migFailed} failed site{migFailed > 1 ? 's' : ''} awaiting retry
              </div>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 pt-2">
            <button
              onClick={() => onNavigate('databases')}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-borderSoft bg-white px-3 py-2.5 text-xs font-medium text-[#111111] transition-colors hover:border-[#111111]"
            >
              <span>Inspect DBs</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-ink-muted" />
            </button>
            <button
              onClick={() => onNavigate('migrations')}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#111111] px-3 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#27272A]"
            >
              <span>Retry ({migFailed})</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#F47A1F]" />
            </button>
          </div>
        </Panel>
      </div>

      {/* Attention Sites + Audit Activity */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Panel className="overflow-hidden xl:col-span-2">
          <div className="flex items-center justify-between border-b border-borderSoft px-5 py-3.5">
            <div>
              <h2 className="font-display text-sm font-medium text-[#111111]">
                Websites Requiring Attention
              </h2>
              <p className="text-[11px] text-ink-muted">
                Outdated releases, elevated DB usage, or deactivated tenants
              </p>
            </div>
            <button
              onClick={() => onNavigate('websites')}
              className="inline-flex items-center gap-1 font-mono text-[11px] text-[#15803D] hover:text-[#14532D]"
            >
              View all {stats.total} <ArrowUpRight className="h-3 w-3" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-borderSoft bg-canvas/70 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  <th className="px-5 py-2.5">Website</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Version</th>
                  <th className="px-4 py-2.5">DB Health</th>
                  <th className="px-5 py-2.5 text-right">Latency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderSoft">
                {attentionSites.map((site) => (
                  <tr
                    key={site.id}
                    onClick={() => onSelectSite(site)}
                    className="cursor-pointer transition-colors hover:bg-[#FFF3E8]/45"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-borderSoft bg-canvas text-ink-secondary">
                          <Globe className="h-3.5 w-3.5" />
                        </span>
                        <div>
                          <div className="font-semibold text-[#111111]">{site.name}</div>
                          <div className="font-mono text-[11px] text-ink-muted">{site.domain}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={site.status === 'active' ? 'live' : 'neutral'}>
                        <StatusDot status={site.status === 'active' ? 'live' : 'muted'} />
                        {site.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`font-mono text-[11px] ${
                          site.version === MASTER_VERSION ? 'text-ink-secondary' : 'text-[#F47A1F]'
                        }`}
                      >
                        {site.version}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          site.dbHealth === 'healthy'
                            ? 'live'
                            : site.dbHealth === 'warning'
                            ? 'warn'
                            : 'error'
                        }
                      >
                        {site.dbHealth}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-ink-secondary font-tabular">
                      {site.status === 'inactive' ? '—' : `${site.latencyMs}ms`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-borderSoft px-5 py-3.5">
            <h2 className="font-display text-sm font-medium text-[#111111]">Recent Audit Activity</h2>
            <button
              onClick={() => onNavigate('security')}
              className="font-mono text-[11px] text-[#15803D] hover:text-[#14532D]"
            >
              Audit Log
            </button>
          </div>
          <div className="divide-y divide-borderSoft">
            {auditLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="flex items-start gap-3 px-5 py-3">
                <span className="mt-1.5">
                  <StatusDot
                    status={
                      log.severity === 'critical'
                        ? 'error'
                        : log.severity === 'warning'
                        ? 'warn'
                        : 'live'
                    }
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-medium text-[#111111]">{log.action}</div>
                  <div className="truncate font-mono text-[11px] text-ink-muted">{log.target}</div>
                  <div className="mt-1 flex items-center gap-2 text-[10px] text-ink-muted">
                    <span>{log.actor}</span>
                    <span>•</span>
                    <span className="font-mono">{log.timestamp}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
};
