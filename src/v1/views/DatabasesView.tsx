import React, { useMemo, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Database,
  HardDrive,
  RefreshCw,
  RotateCcw,
  Search,
  Server,
} from 'lucide-react';
import type { BackupSnapshot, Website } from '../types';
import {
  Badge,
  Modal,
  Panel,
  ProgressBar,
  SectionHeader,
  StatCard,
  StatusDot,
} from '../components/UI';
import { CustomSelect } from '../components/CustomSelect';

interface DatabasesViewProps {
  websites: Website[];
  backups: BackupSnapshot[];
  onCreateBackup: (site: Website) => void;
  onRestoreBackup: (backup: BackupSnapshot) => void;
  onHealthCheckAll: () => void;
}

export const DatabasesView: React.FC<DatabasesViewProps> = ({
  websites,
  backups,
  onCreateBackup,
  onRestoreBackup,
  onHealthCheckAll,
}) => {
  const [search, setSearch] = useState('');
  const [engineFilter, setEngineFilter] = useState<'all' | 'PostgreSQL 16' | 'MySQL 8.4'>('all');
  const [healthFilter, setHealthFilter] = useState<'all' | 'healthy' | 'warning' | 'critical'>('all');
  const [activeTab, setActiveTab] = useState<'clusters' | 'backups'>('clusters');
  const [restoreTarget, setRestoreTarget] = useState<BackupSnapshot | null>(null);
  const [checking, setChecking] = useState(false);

  const stats = useMemo(() => {
    const healthy = websites.filter((w) => w.dbHealth === 'healthy').length;
    const issues = websites.length - healthy;
    const storageUsed = websites.reduce((s, w) => s + w.dbStorageGb, 0);
    const storageTotal = websites.reduce((s, w) => s + w.dbQuotaGb, 0);
    const pgCount = websites.filter((w) => w.dbEngine === 'PostgreSQL 16').length;
    return {
      healthy,
      issues,
      storageUsed: storageUsed.toFixed(1),
      storageTotal,
      pgCount,
    };
  }, [websites]);

  const filtered = useMemo(() => {
    return websites.filter((w) => {
      const q = search.toLowerCase();
      const matchQ =
        !q || w.name.toLowerCase().includes(q) || w.dbName.toLowerCase().includes(q);
      const matchEngine = engineFilter === 'all' || w.dbEngine === engineFilter;
      const matchHealth = healthFilter === 'all' || w.dbHealth === healthFilter;
      return matchQ && matchEngine && matchHealth;
    });
  }, [websites, search, engineFilter, healthFilter]);

  const runHealthCheck = () => {
    setChecking(true);
    setTimeout(() => {
      setChecking(false);
      onHealthCheckAll();
    }, 850);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <SectionHeader
        eyebrow="Module 03 · Tenant Data Isolation"
        title="Database Management"
        subtitle="Dedicated database instance per website with live connection health, storage telemetry, automated backups, and point-in-time restore."
        actions={
          <button
            onClick={runHealthCheck}
            className="inline-flex items-center gap-1.5 rounded-xl border border-borderSoft bg-white px-3.5 py-2 text-xs font-medium text-[#111111] transition-colors hover:border-borderStrong hover:bg-subtle"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${checking ? 'animate-spin text-[#15803D]' : ''}`} />
            {checking ? 'Pinging pools...' : 'Run Health Check'}
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Isolated Databases"
          value={websites.length}
          trend={`${stats.pgCount} PG`}
          subtext={`${websites.length - stats.pgCount} MySQL 8.4 instances`}
          icon={<Database className="h-4 w-4" />}
          accent="brand"
        />
        <StatCard
          label="Connection Health"
          value={`${stats.healthy}/${websites.length}`}
          trend={stats.issues > 0 ? `${stats.issues} alert` : '100% ok'}
          trendType={stats.issues > 0 ? 'down' : 'up'}
          subtext="PgBouncer & proxy pools active"
          icon={<Server className="h-4 w-4" />}
          accent={stats.issues > 0 ? 'warn' : 'live'}
        />
        <StatCard
          label="Total Storage Used"
          value={`${stats.storageUsed} GB`}
          subtext={`of ${stats.storageTotal} GB provisioned quota`}
          icon={<HardDrive className="h-4 w-4" />}
          accent="info"
        />
        <StatCard
          label="Verified Snapshots"
          value={backups.length}
          trend="S3 Encrypted"
          trendType="up"
          subtext="AES-256 cross-region backups"
          icon={<Archive className="h-4 w-4" />}
          accent="live"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex items-center gap-1 rounded-xl border border-borderSoft bg-canvas p-1">
          <button
            onClick={() => setActiveTab('clusters')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
              activeTab === 'clusters'
                ? 'bg-[#111111] text-white'
                : 'text-ink-secondary hover:text-[#111111]'
            }`}
          >
            Tenant Databases ({websites.length})
          </button>
          <button
            onClick={() => setActiveTab('backups')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
              activeTab === 'backups'
                ? 'bg-[#111111] text-white'
                : 'text-ink-secondary hover:text-[#111111]'
            }`}
          >
            Backup Snapshots & Restore ({backups.length})
          </button>
        </div>

        {activeTab === 'clusters' && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search DB name..."
                className="w-48 rounded-xl border border-borderSoft bg-canvas h-9 pl-8 pr-3.5 text-xs text-[#111111] placeholder-ink-muted outline-none focus:border-[#F47A1F]"
              />
            </div>
            <CustomSelect
              value={engineFilter}
              onChange={(v) => setEngineFilter(v as any)}
              options={[
                { value: 'all', label: 'All Engines' },
                { value: 'PostgreSQL 16', label: 'PostgreSQL 16' },
                { value: 'MySQL 8.4', label: 'MySQL 8.4' },
              ]}
            />
            <CustomSelect
              value={healthFilter}
              onChange={(v) => setHealthFilter(v as any)}
              options={[
                { value: 'all', label: 'All Health' },
                { value: 'healthy', label: 'Healthy' },
                { value: 'warning', label: 'Warning' },
                { value: 'critical', label: 'Critical' },
              ]}
            />
          </div>
        )}
      </div>

      {activeTab === 'clusters' ? (
        <Panel className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-borderSoft bg-canvas/70 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  <th className="px-5 py-3">Database / Website</th>
                  <th className="px-4 py-3">Engine</th>
                  <th className="px-4 py-3">Health</th>
                  <th className="px-4 py-3">Connections</th>
                  <th className="px-4 py-3">Storage Usage</th>
                  <th className="px-4 py-3">Last Backup</th>
                  <th className="px-5 py-3 text-right">Backup</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderSoft">
                {filtered.map((site) => {
                  const connPct = Math.round((site.dbConnections / site.dbMaxConnections) * 100);
                  const storPct = Math.round((site.dbStorageGb / site.dbQuotaGb) * 100);
                  return (
                    <tr key={site.id} className="transition-colors hover:bg-[#FFF3E8]/45">
                      <td className="px-5 py-3">
                        <div className="font-mono text-[11px] font-medium text-[#14532D]">
                          {site.dbName}
                        </div>
                        <div className="text-[11px] text-ink-secondary">{site.name}</div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={site.dbEngine.startsWith('PostgreSQL') ? 'info' : 'neutral'}>
                          {site.dbEngine}
                        </Badge>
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
                          <StatusDot
                            status={
                              site.dbHealth === 'healthy'
                                ? 'live'
                                : site.dbHealth === 'warning'
                                ? 'warn'
                                : 'error'
                            }
                          />
                          {site.dbHealth}
                        </Badge>
                        <div className="mt-1 font-mono text-[10px] text-ink-muted">
                          {site.status === 'inactive' ? 'idle' : `${site.dbLatencyMs}ms ping`}
                        </div>
                      </td>
                      <td className="px-4 py-3 min-w-[140px]">
                        <div className="mb-1 flex justify-between font-mono text-[10px] text-ink-secondary">
                          <span>
                            {site.dbConnections}/{site.dbMaxConnections}
                          </span>
                          <span>{connPct}%</span>
                        </div>
                        <ProgressBar
                          value={site.dbConnections}
                          max={site.dbMaxConnections}
                          color={connPct > 85 ? 'error' : connPct > 70 ? 'warn' : 'live'}
                        />
                      </td>
                      <td className="px-4 py-3 min-w-[150px]">
                        <div className="mb-1 flex justify-between font-mono text-[10px] text-ink-secondary">
                          <span>
                            {site.dbStorageGb}/{site.dbQuotaGb} GB
                          </span>
                          <span>{storPct}%</span>
                        </div>
                        <ProgressBar
                          value={site.dbStorageGb}
                          max={site.dbQuotaGb}
                          color={storPct > 85 ? 'error' : storPct > 70 ? 'warn' : 'brand'}
                        />
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-ink-secondary">
                        <div>{site.lastBackupAt}</div>
                        <div className="text-[10px] text-ink-muted">{site.backupCount} snapshots</div>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          onClick={() => onCreateBackup(site)}
                          className="inline-flex items-center gap-1 rounded-lg border border-borderSoft bg-canvas px-2.5 py-1.5 text-[11px] font-medium text-[#111111] transition-colors hover:border-[#F47A1F] hover:bg-[#15803D]/12 hover:text-[#14532D]"
                        >
                          <Archive className="h-3 w-3" />
                          Snapshot
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      ) : (
        <Panel className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-borderSoft bg-canvas/70 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  <th className="px-5 py-3">Snapshot ID</th>
                  <th className="px-4 py-3">Database / Website</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Size</th>
                  <th className="px-4 py-3">Region</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderSoft">
                {backups.map((b) => (
                  <tr key={b.id} className="transition-colors hover:bg-[#FFF3E8]/45">
                    <td className="px-5 py-3 font-mono text-[11px] text-[#14532D]">{b.id}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#111111]">{b.siteName}</div>
                      <div className="font-mono text-[10px] text-ink-muted">{b.dbName}</div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          b.type === 'Manual'
                            ? 'brand'
                            : b.type === 'Pre-Migration'
                            ? 'warn'
                            : 'neutral'
                        }
                      >
                        {b.type}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-ink-secondary">
                      {(b.sizeMb / 1024).toFixed(2)} GB
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-ink-muted">{b.region}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-ink-secondary">
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3 text-[#15803D]" />
                        {b.createdAt}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => setRestoreTarget(b)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#F47A1F]/40 bg-[#FFF3E8] px-2.5 py-1.5 text-[11px] font-medium text-[#B8500B] transition-colors hover:bg-[#FDE4CE]"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Restore
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      <Modal
        open={!!restoreTarget}
        onClose={() => setRestoreTarget(null)}
        title="Restore Database Snapshot"
        subtitle={restoreTarget ? `Point-in-time recovery for ${restoreTarget.dbName}` : undefined}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-[#F47A1F]/40 bg-[#FFF3E8] p-3.5 text-xs text-[#9A3412]">
            Restoring snapshot <strong className="font-mono">{restoreTarget?.id}</strong> will create
            a pre-restore safety backup before rolling back{' '}
            <strong className="font-medium text-[#111111]">{restoreTarget?.siteName}</strong>.
          </div>
          <div className="space-y-1.5 rounded-xl border border-borderSoft bg-canvas p-3 font-mono text-[11px] text-ink-muted">
            <div className="flex justify-between">
              <span>Database</span>
              <span className="text-[#111111]">{restoreTarget?.dbName}</span>
            </div>
            <div className="flex justify-between">
              <span>Snapshot Size</span>
              <span className="text-[#111111]">
                {restoreTarget ? (restoreTarget.sizeMb / 1024).toFixed(2) : 0} GB
              </span>
            </div>
            <div className="flex justify-between">
              <span>Captured</span>
              <span className="text-[#111111]">{restoreTarget?.createdAt}</span>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setRestoreTarget(null)}
              className="rounded-xl border border-borderSoft px-3.5 py-2 text-xs text-ink-secondary hover:bg-subtle"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                if (restoreTarget) onRestoreBackup(restoreTarget);
                setRestoreTarget(null);
              }}
              className="rounded-xl bg-[#F47A1F] px-4 py-2 text-xs font-medium text-zinc-950 hover:bg-amber-300"
            >
              Start Restore
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
