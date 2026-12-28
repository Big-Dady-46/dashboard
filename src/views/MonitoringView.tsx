import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  AlertCircle,
  Pause,
  Play,
  RotateCw,
  Terminal,
  Trash2,
  Zap,
} from 'lucide-react';
import type { ApiErrorLog, FailedJob, StreamLogLine, Website } from '../types';
import { TRAFFIC_DATA_24H, UPTIME_BARS_60D } from '../data/mockData';
import {
  Badge,
  Panel,
  SectionHeader,
  StatCard,
  StatusDot,
} from '../components/UI';

interface MonitoringViewProps {
  websites: Website[];
  apiErrors: ApiErrorLog[];
  failedJobs: FailedJob[];
  logStream: StreamLogLine[];
  onRetryJob: (id: string) => void;
  onClearLogs: () => void;
}

export const MonitoringView: React.FC<MonitoringViewProps> = ({
  websites,
  apiErrors,
  failedJobs,
  logStream,
  onRetryJob,
  onClearLogs,
}) => {
  const [tab, setTab] = useState<'errors' | 'jobs' | 'terminal'>('errors');
  const [logLevel, setLogLevel] = useState<'ALL' | 'INFO' | 'WARN' | 'ERROR'>('ALL');
  const [paused, setPaused] = useState(false);

  const dbIssues = useMemo(
    () => websites.filter((w) => w.dbHealth !== 'healthy'),
    [websites]
  );

  const filteredStream = useMemo(
    () => (logLevel === 'ALL' ? logStream : logStream.filter((l) => l.level === logLevel)),
    [logStream, logLevel]
  );

  const unresolvedJobs = failedJobs.filter((j) => j.status === 'failed').length;

  return (
    <div className="space-y-5 animate-fade-in">
      <SectionHeader
        eyebrow="Module 07 · Observability"
        title="Monitoring & Error Logs"
        subtitle="Real-time API errors, failed background jobs, fleet uptime heartbeats, latency performance, and live log streaming."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Global Uptime (60d)"
          value="99.98%"
          trend="SLA Met"
          trendType="up"
          subtext="Zero full-fleet outages"
          icon={<Activity className="h-4 w-4" />}
          accent="live"
        />
        <StatCard
          label="API Error Rate"
          value="0.14%"
          trend="-0.03%"
          trendType="up"
          subtext={`${apiErrors.length} active error signatures`}
          icon={<AlertCircle className="h-4 w-4" />}
          accent="error"
        />
        <StatCard
          label="Avg API Latency"
          value="42ms"
          trend="p95: 118ms"
          subtext="Measured across 4 edge regions"
          icon={<Zap className="h-4 w-4" />}
          accent="info"
        />
        <StatCard
          label="Failed Queue Jobs"
          value={unresolvedJobs}
          trend={dbIssues.length > 0 ? `${dbIssues.length} DB warn` : 'nominal'}
          trendType={unresolvedJobs > 0 ? 'down' : 'up'}
          subtext="Migrations, webhooks & media"
          icon={<RotateCw className="h-4 w-4" />}
          accent={unresolvedJobs > 0 ? 'warn' : 'live'}
        />
      </div>

      {/* 60-Day Uptime Heartbeat Strip + Latency Chart */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <Panel className="p-5 xl:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-medium text-[#1C1C1A]">
                60-Day Uptime Heartbeat
              </h2>
              <p className="text-[11px] text-[#444038]">
                Composite availability across all active Master ContentFlow websites
              </p>
            </div>
            <Badge variant="live">
              <StatusDot status="live" pulse /> Operational
            </Badge>
          </div>

          <div className="flex h-12 items-end gap-[3px]">
            {UPTIME_BARS_60D.map((bar) => (
              <div
                key={bar.day}
                title={`${bar.day}: ${bar.uptime}%`}
                className={`h-full flex-1 rounded-[2px] transition-all hover:opacity-80 ${
                  bar.status === 'up'
                    ? 'bg-[#1E6B38]'
                    : bar.status === 'degraded'
                    ? 'bg-amber-500/85'
                    : 'bg-rose-500'
                }`}
              />
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-[#444038]">
            <span>60 days ago</span>
            <span>99.98% uptime</span>
            <span>Today</span>
          </div>

          {dbIssues.length > 0 && (
            <div className="mt-5 border-t border-black/[0.12] pt-4">
              <div className="mb-2 text-xs font-medium text-[#3F3F46]">
                Database Connection Issues ({dbIssues.length})
              </div>
              <div className="flex flex-wrap gap-2">
                {dbIssues.map((s) => (
                  <div
                    key={s.id}
                    className="inline-flex items-center gap-2 rounded-lg border border-black/[0.12] bg-white/45 px-2.5 py-1.5 font-mono text-[11px]"
                  >
                    <StatusDot status={s.dbHealth === 'critical' ? 'error' : 'warn'} />
                    <span className="text-[#27272A]">{s.dbName}</span>
                    <span className="text-[#444038]">
                      {s.dbConnections}/{s.dbMaxConnections} conns
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Panel>

        <Panel className="p-5 xl:col-span-2">
          <h2 className="font-display text-sm font-medium text-[#1C1C1A]">Latency Distribution (ms)</h2>
          <p className="mb-3 text-[11px] text-[#444038]">Hourly average response time</p>
          <div className="h-[175px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={TRAFFIC_DATA_24H} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" vertical={false} />
                <XAxis
                  dataKey="time"
                  stroke="#71717A"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  fontFamily="JetBrains Mono"
                />
                <YAxis
                  stroke="#71717A"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  fontFamily="JetBrains Mono"
                />
                <Tooltip
                  cursor={{ fill: 'rgba(34,34,32,0.05)' }}
                  contentStyle={{
                    backgroundColor: '#FAF6F0',
                    borderColor: 'rgba(34,34,32,0.14)',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontFamily: 'JetBrains Mono',
                    color: '#1C1C1A',
                  }}
                />
                <Bar
                  dataKey="latency"
                  name="Latency (ms)"
                  fill="#222220"
                  radius={[6, 6, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      {/* Sub-tabs */}
      <div className="inline-flex rounded-lg border border-black/[0.12] bg-white/45 p-1">
        {(
          [
            { id: 'errors', label: `API Errors (${apiErrors.length})` },
            { id: 'jobs', label: `Failed Jobs (${unresolvedJobs})` },
            { id: 'terminal', label: 'Live Log Stream' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
              tab === t.id
                ? 'bg-[#222220] text-white'
                : 'text-[#2E2C27] hover:text-[#27272A]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'errors' && (
        <Panel className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-black/[0.12] bg-white/45 font-mono text-[10px] uppercase tracking-wider text-[#444038]">
                  <th className="px-5 py-3">Endpoint</th>
                  <th className="px-4 py-3">Website</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Error Message</th>
                  <th className="px-5 py-3 text-right">Hits / Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.10]">
                {apiErrors.map((err) => (
                  <tr key={err.id} className="hover:bg-white/45">
                    <td className="px-5 py-3 font-mono text-[11px]">
                      <span className="mr-2 rounded bg-subtle px-1.5 py-0.5 text-[10px] text-[#3F3F46]">
                        {err.method}
                      </span>
                      <span className="text-[#4A3B00]">{err.endpoint}</span>
                    </td>
                    <td className="px-4 py-3 text-[#27272A]">{err.siteName}</td>
                    <td className="px-4 py-3">
                      <Badge variant={err.statusCode >= 500 ? 'error' : 'warn'}>
                        {err.statusCode}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#2E2C27]">{err.message}</td>
                    <td className="px-5 py-3 text-right font-mono text-[11px] text-[#2E2C27]">
                      <div className="text-red-700">{err.count}x</div>
                      <div className="text-[10px] text-[#444038]">{err.timestamp}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === 'jobs' && (
        <Panel className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-black/[0.12] bg-white/45 font-mono text-[10px] uppercase tracking-wider text-[#444038]">
                  <th className="px-5 py-3">Job / Queue</th>
                  <th className="px-4 py-3">Website</th>
                  <th className="px-4 py-3">Last Error</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.10]">
                {failedJobs.map((job) => (
                  <tr key={job.id} className="hover:bg-white/45">
                    <td className="px-5 py-3">
                      <div className="font-mono text-[11px] font-medium text-[#1C1C1A]">
                        {job.jobName}
                      </div>
                      <div className="font-mono text-[10px] text-[#444038]">
                        queue: {job.queue} · {job.attempts} attempts
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#3F3F46]">{job.siteName}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-red-700">
                      {job.lastError}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          job.status === 'resolved'
                            ? 'live'
                            : job.status === 'retrying'
                            ? 'warn'
                            : 'error'
                        }
                      >
                        {job.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-right">
                      {job.status === 'failed' ? (
                        <button
                          onClick={() => onRetryJob(job.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-[#D9B126]/40 bg-[#F8D55C]/30 px-2.5 py-1 text-[11px] font-medium text-[#4A3B00] transition-colors hover:bg-[#111111] hover:text-white"
                        >
                          <RotateCw className="h-3 w-3" />
                          Retry
                        </button>
                      ) : (
                        <span className="font-mono text-[10px] text-[#1E6B38]">Queued / OK</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === 'terminal' && (
        <div className="glass-dark-card overflow-hidden rounded-[22px] text-[#F8F7F4]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-white/[0.04] px-4 py-3">
            <div className="flex items-center gap-2.5 font-mono text-[11.5px] text-white/90">
              <Terminal className="h-3.5 w-3.5 text-[#F8D55C]" />
              <span>contentflow-control-plane.log</span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                  paused ? 'bg-[#F8D55C]/20 text-[#F8D55C]' : 'bg-[#22C55E]/20 text-[#86EFAC]'
                }`}
              >
                {paused ? 'Paused' : 'Streaming'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {(['ALL', 'INFO', 'WARN', 'ERROR'] as const).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setLogLevel(lvl)}
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] transition-colors ${
                    logLevel === lvl
                      ? 'bg-[#F8D55C] text-[#1C1C1A]'
                      : 'text-white/65 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {lvl}
                </button>
              ))}
              <button
                onClick={() => setPaused((p) => !p)}
                className="ml-1 rounded-full border border-white/15 bg-white/10 p-1.5 text-white/80 hover:bg-white/20 hover:text-white"
                title={paused ? 'Resume' : 'Pause'}
              >
                {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
              </button>
              <button
                onClick={onClearLogs}
                className="rounded-full border border-white/15 bg-white/10 p-1.5 text-white/80 hover:bg-rose-500/30 hover:text-rose-200"
                title="Clear stream"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>

          <div className="h-[340px] overflow-y-auto p-4 font-mono text-[11.5px] leading-relaxed">
            {filteredStream.length === 0 ? (
              <div className="text-white/45">No logs matching current filter.</div>
            ) : (
              filteredStream.map((line) => (
                <div key={line.id} className="flex gap-3 rounded px-1 py-0.5 hover:bg-white/[0.05]">
                  <span className="shrink-0 text-white/45">{line.time}</span>
                  <span
                    className={`w-12 shrink-0 font-medium ${
                      line.level === 'ERROR'
                        ? 'text-rose-400'
                        : line.level === 'WARN'
                        ? 'text-[#F8D55C]'
                        : 'text-[#86EFAC]'
                    }`}
                  >
                    {line.level}
                  </span>
                  <span className="w-32 shrink-0 truncate text-[#F8D55C]/85">[{line.service}]</span>
                  <span className="text-white/90">{line.message}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
