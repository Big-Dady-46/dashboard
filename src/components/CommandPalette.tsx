import React, { useState, useEffect, useMemo } from 'react';
import {
  Activity,
  ArrowRight,
  Database,
  GitBranch,
  Globe,
  Layers,
  LayoutGrid,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import type { NavSection, Website } from '../types';
import { StatusDot } from './UI';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (section: NavSection) => void;
  websites: Website[];
  onQuickAction: (action: 'add-site' | 'run-migration' | 'deploy-release') => void;
}

const navItems: Array<{ id: NavSection; label: string; desc: string; icon: React.ReactNode }> = [
  { id: 'overview', label: 'Dashboard Overview', desc: 'KPIs, DB health & deployments', icon: <LayoutGrid className="h-4 w-4" /> },
  { id: 'websites', label: 'Website Management', desc: 'Add/delete sites, domains, status', icon: <Globe className="h-4 w-4" /> },
  { id: 'databases', label: 'Database Management', desc: 'Isolated DBs, pools & backups', icon: <Database className="h-4 w-4" /> },
  { id: 'versions', label: 'Code & Versions', desc: 'Master release & site versions', icon: <GitBranch className="h-4 w-4" /> },
  { id: 'migrations', label: 'Database Migrations', desc: 'Fleet rollout & retry failed', icon: <Layers className="h-4 w-4" /> },
  { id: 'security', label: 'Security Management', desc: 'Admins, RBAC, MFA & audit logs', icon: <ShieldCheck className="h-4 w-4" /> },
  { id: 'monitoring', label: 'Monitoring & Error Logs', desc: 'API errors, jobs & live logs', icon: <Activity className="h-4 w-4" /> },
  { id: 'settings', label: 'Global System Settings', desc: 'Flags, deploy & backup policies', icon: <Settings className="h-4 w-4" /> },
];

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  onNavigate,
  websites,
  onQuickAction,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const filteredNav = useMemo(
    () =>
      navItems.filter(
        (n) =>
          n.label.toLowerCase().includes(query.toLowerCase()) ||
          n.desc.toLowerCase().includes(query.toLowerCase())
      ),
    [query]
  );

  const filteredSites = useMemo(() => {
    if (!query.trim()) return websites.slice(0, 4);
    return websites
      .filter(
        (s) =>
          s.name.toLowerCase().includes(query.toLowerCase()) ||
          s.domain.toLowerCase().includes(query.toLowerCase()) ||
          s.dbName.toLowerCase().includes(query.toLowerCase())
      )
      .slice(0, 6);
  }, [query, websites]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center bg-black/45 px-4 pt-[14vh] backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-borderSoft bg-white shadow-softModal animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-borderSoft px-4 py-3.5">
          <Search className="h-4 w-4 text-ink-muted" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 50 websites, jump to a module, or run action..."
            className="w-full bg-transparent text-sm font-normal text-[#111111] placeholder-ink-muted outline-none"
          />
          <kbd className="rounded-md border border-borderSoft bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
            ESC
          </kbd>
        </div>

        <div className="max-h-[380px] overflow-y-auto p-2">
          <div className="mb-2">
            <div className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-ink-muted">
              Quick Actions
            </div>
            <button
              onClick={() => {
                onClose();
                onQuickAction('add-site');
              }}
              className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-sm font-normal text-[#111111] transition-colors hover:bg-[#FFF3E8]"
            >
              <span className="flex items-center gap-2.5">
                <Plus className="h-4 w-4 text-[#F47A1F]" />
                Add new website & isolated database
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-ink-muted" />
            </button>
            <button
              onClick={() => {
                onClose();
                onQuickAction('run-migration');
              }}
              className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-sm font-normal text-[#111111] transition-colors hover:bg-[#FFF3E8]"
            >
              <span className="flex items-center gap-2.5">
                <Terminal className="h-4 w-4 text-[#111111]" />
                Release fleet database migration
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-ink-muted" />
            </button>
            <button
              onClick={() => {
                onClose();
                onQuickAction('deploy-release');
              }}
              className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-sm font-normal text-[#111111] transition-colors hover:bg-[#FFF3E8]"
            >
              <span className="flex items-center gap-2.5">
                <GitBranch className="h-4 w-4 text-[#F47A1F]" />
                Deploy master release to websites
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-ink-muted" />
            </button>
          </div>

          {filteredNav.length > 0 && (
            <div className="mb-2 border-t border-borderSoft pt-2">
              <div className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                Modules
              </div>
              {filteredNav.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    onClose();
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-subtle"
                >
                  <span className="flex items-center gap-2.5 text-sm font-normal text-[#111111]">
                    <span className="text-ink-muted">{item.icon}</span>
                    {item.label}
                  </span>
                  <span className="text-[11px] text-ink-muted">{item.desc}</span>
                </button>
              ))}
            </div>
          )}

          {filteredSites.length > 0 && (
            <div className="border-t border-borderSoft pt-2">
              <div className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                Websites ({filteredSites.length})
              </div>
              {filteredSites.map((site) => (
                <button
                  key={site.id}
                  onClick={() => {
                    onNavigate('websites');
                    onClose();
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-subtle"
                >
                  <span className="flex items-center gap-2.5 text-sm text-[#111111]">
                    <StatusDot
                      status={
                        site.status === 'inactive'
                          ? 'muted'
                          : site.dbHealth === 'critical'
                          ? 'error'
                          : site.dbHealth === 'warning'
                          ? 'warn'
                          : 'live'
                      }
                    />
                    <span className="font-normal">{site.name}</span>
                    <span className="font-mono text-xs text-ink-muted">{site.domain}</span>
                  </span>
                  <span className="font-mono text-[11px] text-ink-secondary">{site.version}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
