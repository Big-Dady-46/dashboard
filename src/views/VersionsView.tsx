import React, { useMemo, useState } from 'react';
import {
  ArrowUpCircle,
  CheckCircle2,
  GitBranch,
  GitCommit,
  History,
  Rocket,
  RotateCcw,
} from 'lucide-react';
import type { ReleaseRecord, Website } from '../types';
import { MASTER_VERSION } from '../data/mockData';
import {
  Badge,
  Modal,
  Panel,
  ProgressBar,
  SectionHeader,
  StatusDot,
} from '../components/UI';
import { CustomSelect } from '../components/CustomSelect';

interface VersionsViewProps {
  websites: Website[];
  releases: ReleaseRecord[];
  onDeploySite: (siteId: string, version: string) => void;
  onDeployReleaseAll: (version: string, title: string, channel: 'stable' | 'hotfix') => void;
  deployModalOpen: boolean;
  onOpenDeployModal: () => void;
  onCloseDeployModal: () => void;
}

export const VersionsView: React.FC<VersionsViewProps> = ({
  websites,
  releases,
  onDeploySite,
  onDeployReleaseAll,
  deployModalOpen,
  onOpenDeployModal,
  onCloseDeployModal,
}) => {
  const [filter, setFilter] = useState<'all' | 'outdated' | 'synced'>('all');
  const [relVersion, setRelVersion] = useState('v4.12.1');
  const [relTitle, setRelTitle] = useState('Hotfix: Edge webhook retry backoff tuning');
  const [relChannel, setRelChannel] = useState<'stable' | 'hotfix'>('hotfix');

  const syncedCount = useMemo(
    () => websites.filter((w) => w.version === MASTER_VERSION).length,
    [websites]
  );

  const filteredSites = useMemo(() => {
    if (filter === 'outdated') return websites.filter((w) => w.version !== MASTER_VERSION);
    if (filter === 'synced') return websites.filter((w) => w.version === MASTER_VERSION);
    return websites;
  }, [websites, filter]);

  const handleDeploySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!relVersion.trim() || !relTitle.trim()) return;
    onDeployReleaseAll(relVersion.trim(), relTitle.trim(), relChannel);
    onCloseDeployModal();
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <SectionHeader
        eyebrow="Module 04 · Release Engine"
        title="Code & Version Management"
        subtitle="Manage master codebase releases, track deployed versions per website, push hotfixes, and trigger instant rollbacks."
        actions={
          <button
            onClick={onOpenDeployModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#222220] px-4 py-2 text-xs font-medium text-white rounded-full transition-colors hover:bg-[#33332F]"
          >
            <Rocket className="h-3.5 w-3.5" />
            Deploy Release
          </button>
        }
      />

      <div className="glass-card-warm rounded-[24px] p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#222220] text-[#F8D55C] shadow-sm">
              <GitBranch className="h-6 w-6" strokeWidth={1.8} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-xl font-medium tracking-tight text-[#1C1C1A]">
                  {MASTER_VERSION}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1E6B38]/20 bg-[#B8DFC0]/80 px-2.5 py-0.5 text-[11px] font-medium text-[#1E6B38]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1E6B38]" />
                  Master Production
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white/80 px-2.5 py-0.5 font-mono text-[11px] text-[#2E2C27]">
                  <GitCommit className="h-3 w-3" /> a8f3e21
                </span>
              </div>
              <p className="mt-1.5 text-[12.5px] text-[#2E2C27]">
                Multi-region edge cache & content webhook v2 · Released 2 hours ago by Hassan Raza
              </p>
            </div>
          </div>
          <div className="min-w-[250px] rounded-2xl border border-white/85 bg-white/65 p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium text-[#2E2C27]">Fleet Sync Progress</span>
              <span className="font-mono font-medium text-[#1C1C1A]">
                {syncedCount}/{websites.length}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/[0.08]">
              <div
                className="h-2.5 rounded-full bg-[#222220] transition-all duration-500"
                style={{ width: `${Math.min(100, (syncedCount / Math.max(1, websites.length)) * 100)}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between font-mono text-[10.5px] text-[#444038]">
              <span>{Math.round((syncedCount / Math.max(1, websites.length)) * 100)}% synced</span>
              <span>{websites.length - syncedCount} outdated site(s)</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-5">
        <Panel className="p-5 xl:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <History className="h-4 w-4 text-[#1E6B38]" />
            <h2 className="font-display text-sm font-medium text-[#1C1C1A]">Release History</h2>
          </div>
          <div className="relative space-y-5 before:absolute before:left-[7px] before:top-2 before:h-[calc(100%-16px)] before:w-px before:bg-borderSoft">
            {releases.map((rel) => (
              <div key={rel.id} className="relative pl-6">
                <span
                  className={`absolute left-0 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-surface ${
                    rel.channel === 'stable'
                      ? 'bg-[#1E6B38]'
                      : rel.channel === 'hotfix'
                      ? 'bg-[#F8D55C]'
                      : 'bg-rose-400'
                  }`}
                />
                <div className="rounded-xl border border-black/[0.12] bg-white/45 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-medium text-[#1C1C1A]">
                        {rel.version}
                      </span>
                      <Badge
                        variant={
                          rel.channel === 'stable'
                            ? 'live'
                            : rel.channel === 'hotfix'
                            ? 'warn'
                            : 'error'
                        }
                      >
                        {rel.channel}
                      </Badge>
                    </div>
                    <span className="font-mono text-[10px] text-[#444038]">{rel.releasedAt}</span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-[#1C1C1A]">{rel.title}</p>
                  <ul className="mt-2 space-y-1 text-[11px] text-[#2E2C27]">
                    {rel.notes.map((n, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#1E6B38]" />
                        <span>{n}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-2.5 flex items-center justify-between border-t border-black/[0.12] pt-2 font-mono text-[10px] text-[#444038]">
                    <span>commit {rel.commitHash}</span>
                    <span>{rel.sitesCount} sites on version</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="overflow-hidden xl:col-span-3">
          <div className="flex flex-col gap-3 border-b border-black/[0.12] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-sm font-medium text-[#1C1C1A]">
                Current Version per Website
              </h2>
              <p className="text-[11px] text-[#444038]">
                Push bug-fix updates or rollback individual websites immediately
              </p>
            </div>
            <div className="inline-flex items-center gap-1 rounded-xl border border-black/[0.12] bg-white/45 p-1">
              {(['all', 'outdated', 'synced'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setFilter(t)}
                  className={`rounded-lg px-3.5 py-1.5 text-[11.5px] font-medium whitespace-nowrap capitalize transition-colors ${
                    filter === t
                      ? 'bg-[#222220] text-white'
                      : 'text-[#2E2C27] hover:text-[#1C1C1A]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[680px] overflow-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 z-10 border-b border-black/[0.12] bg-[#F7F3EC]/95 backdrop-blur-md">
                <tr className="font-mono text-[10px] uppercase tracking-wider text-[#444038]">
                  <th className="px-5 py-2.5">Website</th>
                  <th className="px-4 py-2.5">Deployed Version</th>
                  <th className="px-4 py-2.5">Last Deploy</th>
                  <th className="px-5 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.10]">
                {filteredSites.map((site) => {
                  const isCurrent = site.version === MASTER_VERSION;
                  return (
                    <tr key={site.id} className="transition-colors hover:bg-white/45">
                      <td className="px-5 py-2.5">
                        <div className="font-semibold text-[#1C1C1A]">{site.name}</div>
                        <div className="font-mono text-[10px] text-[#444038]">{site.domain}</div>
                      </td>
                      <td className="px-4 py-2.5">
                        <Badge variant={isCurrent ? 'live' : 'warn'}>
                          {isCurrent && <CheckCircle2 className="h-3 w-3" />}
                          {site.version}
                        </Badge>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[11px] text-[#2E2C27]">
                        {site.lastDeployedAt}
                      </td>
                      <td className="px-5 py-2.5 text-right">
                        {isCurrent ? (
                          <button
                            onClick={() => onDeploySite(site.id, 'v4.11.4')}
                            className="inline-flex items-center gap-1 rounded-lg border border-black/[0.12] px-2.5 py-1 text-[11px] text-[#2E2C27] transition-colors hover:border-[#F8D55C]/50 hover:text-[#4A3B00]"
                          >
                            <RotateCcw className="h-3 w-3" />
                            Rollback
                          </button>
                        ) : (
                          <button
                            onClick={() => onDeploySite(site.id, MASTER_VERSION)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#D9B126]/40 bg-[#F8D55C]/30 px-2.5 py-1 text-[11px] font-medium text-[#14532D] transition-colors hover:bg-[#FDE4CE]"
                          >
                            <ArrowUpCircle className="h-3 w-3" />
                            Update to {MASTER_VERSION}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <Modal
        open={deployModalOpen}
        onClose={onCloseDeployModal}
        title="Deploy Release / Bug-Fix Across Fleet"
        subtitle="Roll out a tagged master build to all active websites with zero downtime."
      >
        <form onSubmit={handleDeploySubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#2E2C27]">
                Release Tag
              </label>
              <input
                required
                value={relVersion}
                onChange={(e) => setRelVersion(e.target.value)}
                className="w-full rounded-xl border border-black/[0.12] bg-white/75 px-3 py-2 font-mono text-xs text-[#1C1C1A] outline-none focus:border-[#222220]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#2E2C27]">Channel</label>
              <CustomSelect
                fullWidth
                value={relChannel}
                onChange={(v) => setRelChannel(v as 'stable' | 'hotfix')}
                options={[
                  { value: 'hotfix', label: 'Hotfix (Bug Fix)' },
                  { value: 'stable', label: 'Stable Release' },
                ]}
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#2E2C27]">
              Release Summary
            </label>
            <input
              required
              value={relTitle}
              onChange={(e) => setRelTitle(e.target.value)}
              className="w-full rounded-xl border border-black/[0.12] bg-white/75 px-3 py-2 text-xs text-[#1C1C1A] outline-none focus:border-[#222220]"
            />
          </div>
          <div className="rounded-xl border border-black/[0.12] bg-white/45 p-3 text-[11px] text-[#2E2C27]">
            Target scope: <strong className="text-[#1C1C1A]">{websites.length} websites</strong> ·
            Blue/green rollout with automatic health verification and instant rollback on HTTP 5xx
            spike.
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onCloseDeployModal}
              className="rounded-xl border border-black/[0.12] px-3.5 py-2 text-xs text-[#2E2C27] hover:bg-subtle"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#222220] px-4 py-2 text-xs font-medium text-white rounded-full hover:bg-[#33332F]"
            >
              Start Fleet Deployment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
