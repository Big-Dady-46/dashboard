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
              <h2 className="font-display text-sm font-medium text-[#111111]">
                60-Day Uptime Heartbeat
              </h2>
              <p className="text-[11px] text-ink-muted">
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
                    ? 'bg-[#15803D]'
                    : bar.status === 'degraded'
                    ? 'bg-amber-500/85'
                    : 'bg-rose-500'
                }`}
              />
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-ink-muted">
            <span>60 days ago</span>
            <span>99.98% uptime</span>
            <span>Today</span>
          </div>

          {dbIssues.length > 0 && (
            <div className="mt-5 border-t border-borderSoft pt-4">
              <div className="mb-2 text-xs font-medium text-[#3F3F46]">
                Database Connection Issues ({dbIssues.length})
              </div>
              <div className="flex flex-wrap gap-2">
                {dbIssues.map((s) => (
                  <div
                    key={s.id}
                    className="inline-flex items-center gap-2 rounded-lg border border-borderSoft bg-canvas px-2.5 py-1.5 font-mono text-[11px]"
                  >
                    <StatusDot status={s.dbHealth === 'critical' ? 'error' : 'warn'} />
                    <span className="text-[#27272A]">{s.dbName}</span>
                    <span className="text-ink-muted">
                      {s.dbConnections}/{s.dbMaxConnections} conns
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Panel>

        <Panel className="p-5 xl:col-span-2">
          <h2 className="font-display text-sm font-medium text-[#111111]">Latency Distribution (ms)</h2>
          <p className="mb-3 text-[11px] text-ink-muted">Hourly average response time</p>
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
                  contentStyle={{
                    backgroundColor: '#0E1119',
                    borderColor: '#2A3145',
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontFamily: 'JetBrains Mono',
                  }}
                />
                <Bar dataKey="latency" name="Latency (ms)" fill="#F47A1F" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      {/* Sub-tabs */}
      <div className="inline-flex rounded-lg border border-borderSoft bg-canvas p-1">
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
                ? 'bg-[#111111] text-white'
                : 'text-ink-secondary hover:text-[#27272A]'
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
                <tr className="border-b border-borderSoft bg-canvas font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  <th className="px-5 py-3">Endpoint</th>
                  <th className="px-4 py-3">Website</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Error Message</th>
                  <th className="px-5 py-3 text-right">Hits / Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderSoft">
                {apiErrors.map((err) => (
                  <tr key={err.id} className="hover:bg-[#FFF3E8]/45">
                    <td className="px-5 py-3 font-mono text-[11px]">
                      <span className="mr-2 rounded bg-subtle px-1.5 py-0.5 text-[10px] text-[#3F3F46]">
                        {err.method}
                      </span>
                      <span className="text-[#B8500B]">{err.endpoint}</span>
                    </td>
                    <td className="px-4 py-3 text-[#27272A]">{err.siteName}</td>
                    <td className="px-4 py-3">
                      <Badge variant={err.statusCode >= 500 ? 'error' : 'warn'}>
                        {err.statusCode}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-ink-secondary">{err.message}</td>
                    <td className="px-5 py-3 text-right font-mono text-[11px] text-ink-secondary">
                      <div className="text-red-700">{err.count}x</div>
                      <div className="text-[10px] text-ink-muted">{err.timestamp}</div>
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
                <tr className="border-b border-borderSoft bg-canvas font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  <th className="px-5 py-3">Job / Queue</th>
                  <th className="px-4 py-3">Website</th>
                  <th className="px-4 py-3">Last Error</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderSoft">
                {failedJobs.map((job) => (
                  <tr key={job.id} className="hover:bg-[#FFF3E8]/45">
                    <td className="px-5 py-3">
                      <div className="font-mono text-[11px] font-medium text-[#111111]">
                        {job.jobName}
                      </div>
                      <div className="font-mono text-[10px] text-ink-muted">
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
                          className="inline-flex items-center gap-1 rounded-md border border-[#F47A1F]/45 bg-[#FFF3E8] px-2.5 py-1 text-[11px] font-medium text-[#B8500B] transition-colors hover:bg-[#111111] hover:text-white"
                        >
                          <RotateCw className="h-3 w-3" />
                          Retry
                        </button>
                      ) : (
                        <span className="font-mono text-[10px] text-[#15803D]">Queued / OK</span>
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
        <div className="overflow-hidden rounded-xl border border-borderStrong bg-[#111111] shadow-panel">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-borderSoft bg-[#1A1A1F] px-4 py-2.5">
            <div className="flex items-center gap-2 font-mono text-[11px] text-[#3F3F46]">
              <Terminal className="h-3.5 w-3.5 text-[#15803D]" />
              <span>contentflow-control-plane.log</span>
              <Badge variant={paused ? 'warn' : 'live'}>
                {paused ? 'Paused' : 'Streaming'}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              {(['ALL', 'INFO', 'WARN', 'ERROR'] as const).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setLogLevel(lvl)}
                  className={`rounded px-2 py-0.5 font-mono text-[10px] transition-colors ${
                    logLevel === lvl
                      ? 'bg-[#111111] text-white'
                      : 'text-ink-muted hover:text-[#3F3F46]'
                  }`}
                >
                  {lvl}
                </button>
              ))}
              <button
                onClick={() => setPaused((p) => !p)}
                className="rounded border border-zinc-700 p-1 text-zinc-300 hover:text-white"
                title={paused ? 'Resume' : 'Pause'}
              >
                {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
              </button>
              <button
                onClick={onClearLogs}
                className="rounded border border-borderSoft p-1 text-ink-secondary hover:text-red-600"
                title="Clear stream"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>

          <div className="h-[340px] overflow-y-auto p-4 font-mono text-[11px] leading-relaxed">
            {filteredStream.length === 0 ? (
              <div className="text-ink-muted">No logs matching current filter.</div>
            ) : (
              filteredStream.map((line) => (
                <div key={line.id} className="flex gap-3 py-0.5 hover:bg-canvas/70">
                  <span className="shrink-0 text-ink-muted">{line.time}</span>
                  <span
                    className={`w-12 shrink-0 font-semibold ${
                      line.level === 'ERROR'
                        ? 'text-red-600'
                        : line.level === 'WARN'
                        ? 'text-[#F47A1F]'
                        : 'text-[#15803D]'
                    }`}
                  >
                    {line.level}
                  </span>
                  <span className="w-32 shrink-0 truncate text-[#B8500B]">[{line.service}]</span>
                  <span className="text-[#3F3F46]">{line.message}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
