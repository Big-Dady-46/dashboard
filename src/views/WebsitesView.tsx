import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  Link2,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type { DbEngine, PlanTier, RegionCode, Website } from '../types';
import { MASTER_VERSION } from '../data/mockData';
import {
  Badge,
  Modal,
  Panel,
  SectionHeader,
  StatusDot,
  ToggleSwitch,
} from '../components/UI';
import { CustomSelect } from '../components/CustomSelect';

interface WebsitesViewProps {
  websites: Website[];
  onToggleStatus: (id: string) => void;
  onDeleteSite: (id: string) => void;
  onConnectDomain: (id: string, domain: string) => void;
  onSelectSite: (site: Website) => void;
  onOpenAddModal: () => void;
  addModalOpen: boolean;
  onCloseAddModal: () => void;
  onAddSite: (payload: {
    name: string;
    domain: string;
    region: RegionCode;
    plan: PlanTier;
    dbEngine: DbEngine;
    ownerEmail: string;
  }) => void;
}

export const WebsitesView: React.FC<WebsitesViewProps> = ({
  websites,
  onToggleStatus,
  onDeleteSite,
  onConnectDomain,
  onSelectSite,
  onOpenAddModal,
  addModalOpen,
  onCloseAddModal,
  onAddSite,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive' | 'unverified'>('all');
  const [regionFilter, setRegionFilter] = useState<string>('all');

  const [domainTarget, setDomainTarget] = useState<Website | null>(null);
  const [newDomain, setNewDomain] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Website | null>(null);

  const [formName, setFormName] = useState('');
  const [formDomain, setFormDomain] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formRegion, setFormRegion] = useState<RegionCode>('us-east-1');
  const [formPlan, setFormPlan] = useState<PlanTier>('Growth');
  const [formEngine, setFormEngine] = useState<DbEngine>('PostgreSQL 16');

  const filtered = useMemo(() => {
    return websites.filter((site) => {
      const q = search.toLowerCase();
      const matchesQuery =
        !q ||
        site.name.toLowerCase().includes(q) ||
        site.domain.toLowerCase().includes(q) ||
        site.dbName.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'all'
          ? true
          : statusFilter === 'unverified'
          ? !site.domainVerified
          : site.status === statusFilter;
      const matchesRegion = regionFilter === 'all' || site.region === regionFilter;
      return matchesQuery && matchesStatus && matchesRegion;
    });
  }, [websites, search, statusFilter, regionFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formDomain.trim()) return;
    onAddSite({
      name: formName.trim(),
      domain: formDomain.trim().toLowerCase(),
      region: formRegion,
      plan: formPlan,
      dbEngine: formEngine,
      ownerEmail: formEmail.trim() || `admin@${formDomain.trim().toLowerCase()}`,
    });
    setFormName('');
    setFormDomain('');
    setFormEmail('');
    onCloseAddModal();
  };

  const handleDomainSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!domainTarget || !newDomain.trim()) return;
    onConnectDomain(domainTarget.id, newDomain.trim().toLowerCase());
    setDomainTarget(null);
    setNewDomain('');
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <SectionHeader
        eyebrow="Module 02 · Multi-Tenant Fleet"
        title="Website Management"
        subtitle="Add or remove tenant websites, connect custom domains, toggle live availability, and inspect configurations."
        actions={
          <button
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#222220] px-4 py-2 text-xs font-medium text-white rounded-full transition-colors hover:bg-[#33332F]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Website
          </button>
        }
      />

      <Panel className="p-3.5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#444038]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by website name, domain, or DB..."
              className="w-full rounded-xl border border-black/[0.12] bg-white/80 h-9 pl-9 pr-3.5 text-xs text-[#1C1C1A] placeholder-[#555046] outline-none transition-colors focus:border-[#222220]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-xl border border-black/[0.12] bg-white/45 p-1">
              {(
                [
                  { id: 'all', label: `All (${websites.length})` },
                  { id: 'active', label: `Active (${websites.filter((w) => w.status === 'active').length})` },
                  { id: 'inactive', label: `Inactive (${websites.filter((w) => w.status === 'inactive').length})` },
                  { id: 'unverified', label: `Pending DNS (${websites.filter((w) => !w.domainVerified).length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`rounded-lg px-3.5 py-1.5 text-[11.5px] font-medium whitespace-nowrap transition-colors ${
                    statusFilter === tab.id
                      ? 'bg-[#222220] text-white'
                      : 'text-[#2E2C27] hover:text-[#1C1C1A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <CustomSelect
              value={regionFilter}
              onChange={setRegionFilter}
              options={[
                { value: 'all', label: 'All Regions' },
                { value: 'us-east-1', label: 'us-east-1' },
                { value: 'eu-central-1', label: 'eu-central-1' },
                { value: 'ap-south-1', label: 'ap-south-1' },
                { value: 'me-central-1', label: 'me-central-1' },
              ]}
            />
          </div>
        </div>
      </Panel>

      <Panel className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-black/[0.12] bg-white/45 font-mono text-[10px] uppercase tracking-wider text-[#444038]">
                <th className="whitespace-nowrap px-4 py-3">Website</th>
                <th className="whitespace-nowrap px-3 py-3">Domain</th>
                <th className="whitespace-nowrap px-3 py-3">Region / Plan</th>
                <th className="whitespace-nowrap px-3 py-3">Version</th>
                <th className="whitespace-nowrap px-3 py-3">Status</th>
                <th className="whitespace-nowrap px-3 py-3">Live</th>
                <th className="whitespace-nowrap px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.10]">
              {filtered.map((site) => (
                <tr key={site.id} className="group transition-colors hover:bg-white/45">
                  <td className="px-4 py-3">
                    <button onClick={() => onSelectSite(site)} className="flex items-center gap-2.5 text-left">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-black/[0.12] bg-white/45 text-[#1E6B38]">
                        <Globe className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0 max-w-[165px]">
                        <div className="truncate font-medium text-[#1C1C1A] transition-colors group-hover:text-[#4A3B00]">
                          {site.name}
                        </div>
                        <div className="truncate font-mono text-[10px] text-[#444038]">
                          {site.dbName}
                        </div>
                      </div>
                    </button>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-1.5 whitespace-nowrap">
                      <span className="max-w-[160px] truncate font-mono text-[11px] text-[#2E2C27]">
                        {site.domain}
                      </span>
                      {site.domainVerified ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1E6B38]" />
                      ) : (
                        <Badge variant="warn">Pending</Badge>
                      )}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <div className="font-mono text-[11px] text-[#2E2C27]">{site.region}</div>
                    <div className="text-[10px] text-[#444038]">{site.plan}</div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <span
                      className={`font-mono text-[11px] ${
                        site.version === MASTER_VERSION ? 'text-[#1E6B38]' : 'text-[#4A3B00]'
                      }`}
                    >
                      {site.version}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <Badge variant={site.status === 'active' ? 'live' : 'neutral'}>
                      <StatusDot status={site.status === 'active' ? 'live' : 'muted'} />
                      {site.status === 'active' ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="px-3 py-3">
                    <ToggleSwitch
                      checked={site.status === 'active'}
                      onChange={() => onToggleStatus(site.id)}
                      label={`Toggle ${site.name}`}
                    />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="flex items-center justify-end gap-0.5">
                      <button
                        title="Connect / update domain"
                        onClick={() => {
                          setDomainTarget(site);
                          setNewDomain(site.domain);
                        }}
                        className="rounded-lg p-1.5 text-[#444038] transition-colors hover:bg-subtle hover:text-[#14532D]"
                      >
                        <Link2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        title="Inspect details"
                        onClick={() => onSelectSite(site)}
                        className="rounded-lg p-1.5 text-[#444038] transition-colors hover:bg-subtle hover:text-[#1C1C1A]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                      <button
                        title="Delete website"
                        onClick={() => setDeleteTarget(site)}
                        className="rounded-lg p-1.5 text-[#444038] transition-colors hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-xs text-[#444038]">
                    No websites match the current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-black/[0.12] px-5 py-3 text-[11px] text-[#444038]">
          <span>
            Showing <strong className="font-mono text-[#2E2C27]">{filtered.length}</strong> of{' '}
            <strong className="font-mono text-[#2E2C27]">{websites.length}</strong> websites
          </span>
          <span className="font-mono">Isolated database provisioned per site</span>
        </div>
      </Panel>

      <Modal
        open={addModalOpen}
        onClose={onCloseAddModal}
        title="Provision New Website"
        subtitle="Automatically creates an isolated database and assigns the current master release."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#2E2C27]">Website Name</label>
            <input
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="e.g. Nova Chronicle"
              className="w-full rounded-xl border border-black/[0.12] bg-white/75 px-3 py-2 text-sm text-[#1C1C1A] outline-none focus:border-[#222220]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#2E2C27]">Primary Domain</label>
            <input
              required
              value={formDomain}
              onChange={(e) => setFormDomain(e.target.value)}
              placeholder="e.g. novachronicle.com"
              className="w-full rounded-xl border border-black/[0.12] bg-white/75 px-3 py-2 font-mono text-xs text-[#1C1C1A] outline-none focus:border-[#222220]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#2E2C27]">Owner Admin Email</label>
            <input
              type="email"
              value={formEmail}
              onChange={(e) => setFormEmail(e.target.value)}
              placeholder="owner@novachronicle.com"
              className="w-full rounded-xl border border-black/[0.12] bg-white/75 px-3 py-2 text-xs text-[#1C1C1A] outline-none focus:border-[#222220]"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#2E2C27]">Region</label>
              <CustomSelect
                fullWidth
                value={formRegion}
                onChange={(v) => setFormRegion(v as RegionCode)}
                options={[
                  { value: 'us-east-1', label: 'us-east-1' },
                  { value: 'eu-central-1', label: 'eu-central-1' },
                  { value: 'ap-south-1', label: 'ap-south-1' },
                  { value: 'me-central-1', label: 'me-central-1' },
                ]}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#2E2C27]">Plan Tier</label>
              <CustomSelect
                fullWidth
                value={formPlan}
                onChange={(v) => setFormPlan(v as PlanTier)}
                options={[
                  { value: 'Enterprise', label: 'Enterprise' },
                  { value: 'Growth', label: 'Growth' },
                  { value: 'Standard', label: 'Standard' },
                ]}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#2E2C27]">DB Engine</label>
              <CustomSelect
                fullWidth
                value={formEngine}
                onChange={(v) => setFormEngine(v as DbEngine)}
                options={[
                  { value: 'PostgreSQL 16', label: 'PostgreSQL 16' },
                  { value: 'MySQL 8.4', label: 'MySQL 8.4' },
                ]}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onCloseAddModal}
              className="rounded-xl border border-black/[0.12] px-3.5 py-2 text-xs font-medium text-[#2E2C27] hover:bg-subtle"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#222220] px-4 py-2 text-xs font-medium text-white rounded-full hover:bg-[#33332F]"
            >
              Create & Provision DB
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!domainTarget}
        onClose={() => setDomainTarget(null)}
        title="Connect Custom Domain"
        subtitle={domainTarget ? `Configure DNS routing for ${domainTarget.name}` : undefined}
      >
        <form onSubmit={handleDomainSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#2E2C27]">Domain Name</label>
            <input
              required
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              className="w-full rounded-xl border border-black/[0.12] bg-white/75 px-3 py-2 font-mono text-xs text-[#1C1C1A] outline-none focus:border-[#222220]"
            />
          </div>
          <div className="rounded-xl border border-black/[0.12] bg-white/45 p-3 font-mono text-[11px]">
            <div className="text-[#444038]">Add this CNAME record at your DNS provider:</div>
            <div className="mt-2 flex items-center justify-between text-[#14532D]">
              <span>CNAME @ → edge.contentflow.io</span>
              <Badge variant="live">TLS Auto</Badge>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDomainTarget(null)}
              className="rounded-xl border border-black/[0.12] px-3.5 py-2 text-xs text-[#2E2C27] hover:bg-subtle"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#222220] px-4 py-2 text-xs font-medium text-white rounded-full hover:bg-[#33332F]"
            >
              Verify & Connect Domain
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete Website & Isolated Database"
        subtitle="This removes the tenant from the demo control plane."
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-xs leading-relaxed text-[#2E2C27]">
            Are you sure you want to delete{' '}
            <strong className="text-[#1C1C1A]">{deleteTarget?.name}</strong> (
            <span className="font-mono text-[#14532D]">{deleteTarget?.domain}</span>) and schedule
            its isolated database{' '}
            <span className="font-mono text-red-700">{deleteTarget?.dbName}</span> for archival?
          </p>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setDeleteTarget(null)}
              className="rounded-xl border border-black/[0.12] px-3.5 py-2 text-xs text-[#2E2C27] hover:bg-subtle"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                if (deleteTarget) onDeleteSite(deleteTarget.id);
                setDeleteTarget(null);
              }}
              className="rounded-xl bg-rose-500 px-4 py-2 text-xs font-medium text-white hover:bg-rose-400"
            >
              Confirm Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
