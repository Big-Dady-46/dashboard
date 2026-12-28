import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  Code2,
  Layers,
  Play,
  RotateCw,
} from 'lucide-react';
import type { MigrationRecord } from '../types';
import {
  Badge,
  Modal,
  Panel,
  ProgressBar,
  SectionHeader,
  StatusDot,
} from '../components/UI';

interface MigrationsViewProps {
  migrations: MigrationRecord[];
  onRetrySite: (migrationId: string, siteId: string) => void;
  onRetryAllFailed: (migrationId: string) => void;
  onReleaseMigration: (name: string, filename: string, sql: string) => void;
  modalOpen: boolean;
  onOpenModal: () => void;
  onCloseModal: () => void;
}

export const MigrationsView: React.FC<MigrationsViewProps> = ({
  migrations,
  onRetrySite,
  onRetryAllFailed,
  onReleaseMigration,
  modalOpen,
  onOpenModal,
  onCloseModal,
}) => {
  const [selectedId, setSelectedId] = useState<string>(migrations[0]?.id || '');
  const [siteFilter, setSiteFilter] = useState<'all' | 'failed' | 'completed'>('all');

  const [newName, setNewName] = useState('Add seo_canonical_url column to pages');
  const [newFilename, setNewFilename] = useState('20261226_1510_add_seo_canonical.sql');
  const [newSql, setNewSql] = useState(
    `ALTER TABLE pages\n  ADD COLUMN IF NOT EXISTS seo_canonical_url TEXT,\n  ADD COLUMN IF NOT EXISTS schema_version INTEGER DEFAULT 2;`
  );

  const activeMigration = useMemo(
    () => migrations.find((m) => m.id === selectedId) || migrations[0],
    [migrations, selectedId]
  );

  const summary = useMemo(() => {
    if (!activeMigration) return { total: 0, completed: 0, failed: 0, running: 0 };
    return {
      total: activeMigration.results.length,
      completed: activeMigration.results.filter((r) => r.status === 'completed').length,
      failed: activeMigration.results.filter((r) => r.status === 'failed').length,
      running: activeMigration.results.filter((r) => r.status === 'running').length,
    };
  }, [activeMigration]);

  const filteredResults = useMemo(() => {
    if (!activeMigration) return [];
    if (siteFilter === 'failed') {
      return activeMigration.results.filter((r) => r.status === 'failed' || r.status === 'running');
    }
    if (siteFilter === 'completed') {
      return activeMigration.results.filter((r) => r.status === 'completed');
    }
    return activeMigration.results;
  }, [activeMigration, siteFilter]);

  const handleRelease = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newSql.trim()) return;
    onReleaseMigration(newName.trim(), newFilename.trim(), newSql.trim());
    onCloseModal();
    setSiteFilter('all');
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <SectionHeader
        eyebrow="Module 05 · Schema Orchestration"
        title="Database Migrations"
        subtitle="Author and release a migration once, execute it across all isolated tenant databases, inspect failed sites, and retry with one click."
        actions={
          <button
            onClick={onOpenModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#222220] px-4 py-2 text-xs font-medium text-white rounded-full transition-colors hover:bg-[#33332F]"
          >
            <Play className="h-3.5 w-3.5" />
            Release Migration
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-4">
        {/* Migration list sidebar */}
        <div className="space-y-2.5 xl:col-span-1">
          {migrations.map((mig) => {
            const failed = mig.results.filter((r) => r.status === 'failed').length;
            const done = mig.results.filter((r) => r.status === 'completed').length;
            const isSelected = activeMigration?.id === mig.id;
            return (
              <button
                key={mig.id}
                onClick={() => {
                  setSelectedId(mig.id);
                  setSiteFilter(failed > 0 ? 'failed' : 'all');
                }}
                className={`w-full rounded-[20px] border p-4 text-left transition-all ${
                  isSelected
                    ? 'glass-dark-card border-white/10 text-white'
                    : 'glass-card border-white/75 text-[#1C1C1A] hover:bg-white/75'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`font-mono text-[10.5px] font-medium ${
                      isSelected ? 'text-[#F8D55C]' : 'text-[#444038]'
                    }`}
                  >
                    {mig.version}
                  </span>
                  {failed > 0 ? (
                    <span
                      className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${
                        isSelected
                          ? 'border-rose-400/35 bg-rose-500/20 text-rose-200'
                          : 'border-rose-500/25 bg-rose-500/15 text-rose-800'
                      }`}
                    >
                      {failed} failed
                    </span>
                  ) : (
                    <Badge variant="live">Complete</Badge>
                  )}
                </div>
                <div
                  className={`mt-2 text-xs font-medium leading-snug ${
                    isSelected ? 'text-[#F8F7F4]' : 'text-[#1C1C1A]'
                  }`}
                >
                  {mig.name}
                </div>
                <div
                  className={`mt-2.5 flex items-center justify-between font-mono text-[10px] ${
                    isSelected ? 'text-white/60' : 'text-[#444038]'
                  }`}
                >
                  <span>
                    {done}/{mig.results.length} sites
                  </span>
                  <span>{mig.releasedAt}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active migration execution view */}
        {activeMigration && (
          <div className="space-y-4 xl:col-span-3">
            <Panel className="p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Layers className="h-4 w-4 text-[#4A3B00]" />
                    <h2 className="font-display text-base font-semibold text-[#1C1C1A]">
                      {activeMigration.name}
                    </h2>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-[#2E2C27]">
                    {activeMigration.filename} · Released {activeMigration.releasedAt} by{' '}
                    {activeMigration.author}
                  </p>
                </div>

                {summary.failed > 0 && (
                  <button
                    onClick={() => onRetryAllFailed(activeMigration.id)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700 transition-colors hover:bg-red-100"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    Retry All Failed ({summary.failed})
                  </button>
                )}
              </div>

              {/* Execution Progress */}
              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="text-[#3F3F46]">Fleet Execution Progress</span>
                  <span className="font-mono font-medium text-[#1C1C1A]">
                    {Math.round((summary.completed / Math.max(1, summary.total)) * 100)}% (
                    {summary.completed}/{summary.total})
                  </span>
                </div>
                <ProgressBar
                  value={summary.completed}
                  max={summary.total}
                  color={summary.failed > 0 ? 'warn' : 'live'}
                  height="h-2.5"
                />
                <div className="mt-3 flex flex-wrap items-center gap-4 font-mono text-[11px]">
                  <span className="flex items-center gap-1.5 text-[#1E6B38]">
                    <StatusDot status="live" /> {summary.completed} Completed
                  </span>
                  <span className="flex items-center gap-1.5 text-red-600">
                    <StatusDot status="error" /> {summary.failed} Failed
                  </span>
                  {summary.running > 0 && (
                    <span className="flex items-center gap-1.5 text-[#4A3B00]">
                      <StatusDot status="warn" pulse /> {summary.running} Running
                    </span>
                  )}
                </div>
              </div>

              {/* Signature Glassy Dark SQL Preview */}
              <div className="glass-dark-card mt-5 overflow-hidden rounded-[20px] text-[#F8F7F4]">
                <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-4 py-2.5">
                  <span className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-wider text-white/85">
                    <Code2 className="h-3.5 w-3.5 text-[#F8D55C]" />
                    SQL Preview
                  </span>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] text-white/70">
                    transactional batch
                  </span>
                </div>
                <pre className="overflow-x-auto p-4 font-mono text-[11.5px] leading-relaxed text-[#F8F7F4]/95">
                  {activeMigration.sqlPreview}
                </pre>
              </div>
            </Panel>

            {/* Per-site results */}
            <Panel className="overflow-hidden">
              <div className="flex flex-col gap-3 border-b border-black/[0.12] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="font-display text-sm font-medium text-[#1C1C1A]">
                  Per-Website Execution Status
                </h3>
                <div className="inline-flex rounded-lg border border-black/[0.12] bg-white/45 p-0.5">
                  {(
                    [
                      { id: 'all', label: `All (${summary.total})` },
                      { id: 'failed', label: `Failed (${summary.failed})` },
                      { id: 'completed', label: `Completed (${summary.completed})` },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setSiteFilter(t.id)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        siteFilter === t.id
                          ? 'bg-[#222220] text-white'
                          : 'text-[#2E2C27] hover:text-[#27272A]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="max-h-[520px] overflow-auto">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 z-10 border-b border-black/[0.12] bg-[#F7F3EC]/95 backdrop-blur-md">
                    <tr className="font-mono text-[10px] uppercase tracking-wider text-[#444038]">
                      <th className="px-5 py-2.5">Website / DB</th>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-4 py-2.5">Duration</th>
                      <th className="px-5 py-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.10]">
                    {filteredResults.map((res) => (
                      <tr key={res.siteId} className="transition-colors hover:bg-white/45">
                        <td className="px-5 py-3">
                          <div className="font-medium text-[#1C1C1A]">{res.siteName}</div>
                          <div className="font-mono text-[10px] text-[#444038]">{res.dbName}</div>
                          {res.errorMessage && (
                            <div className="mt-1.5 flex items-start gap-1.5 rounded-md border border-red-200 bg-red-50 px-2 py-1 font-mono text-[10px] text-red-700">
                              <AlertOctagon className="mt-0.5 h-3 w-3 shrink-0" />
                              <span>{res.errorMessage}</span>
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              res.status === 'completed'
                                ? 'live'
                                : res.status === 'failed'
                                ? 'error'
                                : 'warn'
                            }
                          >
                            {res.status === 'completed' && <CheckCircle2 className="h-3 w-3" />}
                            {res.status === 'running' && (
                              <RotateCw className="h-3 w-3 animate-spin" />
                            )}
                            {res.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px] text-[#2E2C27]">
                          {res.status === 'running' ? '—' : `${(res.durationMs / 1000).toFixed(2)}s`}
                        </td>
                        <td className="px-5 py-3 text-right">
                          {res.status === 'failed' ? (
                            <button
                              onClick={() => onRetrySite(activeMigration.id, res.siteId)}
                              className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-medium text-red-700 transition-colors hover:bg-red-100"
                            >
                              <RotateCw className="h-3 w-3" />
                              Retry
                            </button>
                          ) : (
                            <span className="font-mono text-[10px] text-[#444038]">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          </div>
        )}
      </div>

      {/* Release Migration Modal */}
      <Modal
        open={modalOpen}
        onClose={onCloseModal}
        title="Release New Fleet Migration"
        subtitle="Queues and runs this SQL script across every isolated website database."
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleRelease} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">
              Migration Title
            </label>
            <input
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full rounded-lg border border-black/[0.12] bg-white/75 px-3 py-2 text-xs text-[#1C1C1A] outline-none focus:border-[#222220]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">Filename</label>
            <input
              required
              value={newFilename}
              onChange={(e) => setNewFilename(e.target.value)}
              className="w-full rounded-lg border border-black/[0.12] bg-white/75 px-3 py-2 font-mono text-xs text-[#1C1C1A] outline-none focus:border-[#222220]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#3F3F46]">SQL Script</label>
            <textarea
              required
              rows={5}
              value={newSql}
              onChange={(e) => setNewSql(e.target.value)}
              className="w-full rounded-lg border border-black/[0.12] bg-white/45 p-3 font-mono text-[11px] leading-relaxed text-[#1C1C1A] outline-none focus:border-[#222220]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onCloseModal}
              className="rounded-lg border border-black/[0.12] px-3.5 py-2 text-xs text-[#3F3F46] hover:bg-subtle"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#222220] px-4 py-2 text-xs font-medium text-white rounded-full hover:bg-[#33332F]"
            >
              Execute Across Fleet
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
