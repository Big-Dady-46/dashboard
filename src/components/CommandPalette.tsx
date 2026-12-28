import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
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
  { id: 'overview', label: 'Dashboard Overview', desc: 'Fleet health & KPIs', icon: <LayoutGrid className="h-4 w-4" /> },
  { id: 'websites', label: 'Website Management', desc: 'Add/delete sites & domains', icon: <Globe className="h-4 w-4" /> },
  { id: 'databases', label: 'Database Management', desc: 'Isolated DBs & backups', icon: <Database className="h-4 w-4" /> },
  { id: 'versions', label: 'Code & Versions', desc: 'Master release & rollbacks', icon: <GitBranch className="h-4 w-4" /> },
  { id: 'migrations', label: 'Database Migrations', desc: 'Fleet rollout & retry failed', icon: <Layers className="h-4 w-4" /> },
  { id: 'security', label: 'Security Management', desc: 'Admins, RBAC & audit logs', icon: <ShieldCheck className="h-4 w-4" /> },
  { id: 'monitoring', label: 'Monitoring & Error Logs', desc: 'API errors, jobs & logs', icon: <Activity className="h-4 w-4" /> },
  { id: 'settings', label: 'Global System Settings', desc: 'Flags & policies', icon: <Settings className="h-4 w-4" /> },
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

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-start justify-center bg-black/40 px-4 pt-[14vh] backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="w-full max-w-xl overflow-hidden rounded-[26px] border border-white/80 bg-[#FAF6F0]/95 shadow-softModal backdrop-blur-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-black/10 px-5 py-4">
          <Search className="h-4 w-4 text-[#444038]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 50 websites, jump to module, or run action..."
            className="w-full bg-transparent text-sm text-[#1C1C1A] placeholder-[#555046] outline-none"
          />
          <kbd className="rounded-full border border-black/10 bg-white/80 px-2 py-0.5 font-mono text-[10px] text-[#2E2C27]">
            ESC
          </kbd>
        </div>

        <div className="max-h-[380px] overflow-y-auto p-2.5">
          {!query.trim() && (
            <div className="mb-2">
              <div className="px-3 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#444038]">
                Quick Actions
              </div>
              <button
                onClick={() => {
                  onClose();
                  onQuickAction('add-site');
                }}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm text-[#1C1C1A] transition-colors hover:bg-[#F8D55C]/35"
              >
                <span className="flex items-center gap-2.5">
                  <Plus className="h-4 w-4 text-[#222220]" />
                  Add new website & isolated database
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-[#444038]" />
              </button>
              <button
                onClick={() => {
                  onClose();
                  onQuickAction('run-migration');
                }}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm text-[#1C1C1A] transition-colors hover:bg-[#F8D55C]/35"
              >
                <span className="flex items-center gap-2.5">
                  <Terminal className="h-4 w-4 text-[#222220]" />
                  Release fleet database migration
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-[#444038]" />
              </button>
              <button
                onClick={() => {
                  onClose();
                  onQuickAction('deploy-release');
                }}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm text-[#1C1C1A] transition-colors hover:bg-[#F8D55C]/35"
              >
                <span className="flex items-center gap-2.5">
                  <GitBranch className="h-4 w-4 text-[#222220]" />
                  Deploy master release to websites
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-[#444038]" />
              </button>
            </div>
          )}

          {filteredNav.length > 0 && (
            <div className={`${!query.trim() ? 'border-t border-black/8 pt-2' : ''} mb-2`}>
              <div className="px-3 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#444038]">
                Modules
              </div>
              {filteredNav.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    onClose();
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-colors hover:bg-black/[0.05]"
                >
                  <span className="flex items-center gap-2.5 text-sm font-medium text-[#1C1C1A]">
                    <span className="text-[#2E2C27]">{item.icon}</span>
                    {item.label}
                  </span>
                  <span className="text-[11px] text-[#444038]">{item.desc}</span>
                </button>
              ))}
            </div>
          )}

          {filteredSites.length > 0 && (
            <div className="border-t border-black/8 pt-2">
              <div className="px-3 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#444038]">
                Websites ({filteredSites.length})
              </div>
              {filteredSites.map((site) => (
                <button
                  key={site.id}
                  onClick={() => {
                    onNavigate('websites');
                    onClose();
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-colors hover:bg-black/[0.05]"
                >
                  <span className="flex items-center gap-2.5 text-sm text-[#1C1C1A]">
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
                    <span>{site.name}</span>
                    <span className="font-mono text-xs text-[#444038]">{site.domain}</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#2E2C27]">{site.version}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
