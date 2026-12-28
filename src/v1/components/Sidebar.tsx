import React from 'react';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Database,
  GitBranch,
  Globe,
  Layers,
  LayoutGrid,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { NavSection } from '../types';

interface SidebarProps {
  active: NavSection;
  onSelect: (section: NavSection) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  badges: {
    websites: number;
    dbIssues: number;
    failedMigrations: number;
    securityAlerts: number;
    activeErrors: number;
  };
}

interface NavGroup {
  label: string;
  items: Array<{
    id: NavSection;
    title: string;
    icon: React.ReactNode;
    badge?: number;
    badgeTone?: 'error' | 'warn' | 'neutral';
  }>;
}

export const Sidebar: React.FC<SidebarProps> = ({
  active,
  onSelect,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  badges,
}) => {
  const groups: NavGroup[] = [
    {
      label: 'Overview',
      items: [
        { id: 'overview', title: 'Dashboard', icon: <LayoutGrid className="h-[18px] w-[18px]" /> },
        {
          id: 'websites',
          title: 'Websites',
          icon: <Globe className="h-[18px] w-[18px]" />,
          badge: badges.websites,
          badgeTone: 'neutral',
        },
        {
          id: 'databases',
          title: 'Databases',
          icon: <Database className="h-[18px] w-[18px]" />,
          badge: badges.dbIssues || undefined,
          badgeTone: 'warn',
        },
      ],
    },
    {
      label: 'Releases',
      items: [
        { id: 'versions', title: 'Code & Versions', icon: <GitBranch className="h-[18px] w-[18px]" /> },
        {
          id: 'migrations',
          title: 'DB Migrations',
          icon: <Layers className="h-[18px] w-[18px]" />,
          badge: badges.failedMigrations || undefined,
          badgeTone: 'error',
        },
      ],
    },
    {
      label: 'System',
      items: [
        {
          id: 'security',
          title: 'Security & Audit',
          icon: <ShieldCheck className="h-[18px] w-[18px]" />,
          badge: badges.securityAlerts || undefined,
          badgeTone: 'warn',
        },
        {
          id: 'monitoring',
          title: 'Monitoring & Logs',
          icon: <Activity className="h-[18px] w-[18px]" />,
          badge: badges.activeErrors || undefined,
          badgeTone: 'error',
        },
        { id: 'settings', title: 'Global Settings', icon: <Settings className="h-[18px] w-[18px]" /> },
      ],
    },
  ];

  const badgeStyles = {
    error: 'bg-red-50 text-red-700 border-red-200',
    warn: 'bg-[#FFF3E8] text-[#B8500B] border-[#F47A1F]/40',
    neutral: 'bg-zinc-100 text-zinc-700 border-zinc-200',
  };

  const renderContent = (isMobile = false) => (
    <div className="flex h-full flex-col border-r border-borderSoft bg-white">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-borderSoft px-4">
        <button
          onClick={() => {
            onSelect('overview');
            if (isMobile) onCloseMobile();
          }}
          className="flex items-center gap-3 overflow-hidden"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#111111] text-[#F47A1F]">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
              <path d="M4 8L12 3.5L20 8L12 12.5L4 8Z" fill="currentColor" />
              <path
                d="M4 12.5L12 17L20 12.5"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M4 16.5L12 21L20 16.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          {(!collapsed || isMobile) && (
            <div className="text-left leading-tight">
              <div className="font-display text-[16px] font-semibold tracking-tight text-[#111111]">
                ContentFlow
              </div>
              <div className="text-[11px] font-normal text-[#F47A1F]">Super Admin</div>
            </div>
          )}
        </button>
        {isMobile ? (
          <button
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-subtle hover:text-[#111111]"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button
            onClick={onToggleCollapse}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden h-7 w-7 items-center justify-center rounded-lg border border-borderSoft text-ink-muted transition-colors hover:border-[#111111] hover:text-[#111111] lg:flex"
          >
            {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5">
        {groups.map((group) => (
          <div key={group.label}>
            {(!collapsed || isMobile) && (
              <div className="mb-1.5 px-3 text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                {group.label}
              </div>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const isActive = active === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onSelect(item.id);
                      if (isMobile) onCloseMobile();
                    }}
                    title={collapsed && !isMobile ? item.title : undefined}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] transition-all duration-150 ${
                      isActive
                        ? 'bg-[#111111] text-white font-medium'
                        : 'text-ink-secondary font-normal hover:bg-[#FFF3E8] hover:text-[#111111]'
                    }`}
                  >
                    <span className={isActive ? 'text-[#F47A1F]' : 'text-ink-muted'}>
                      {item.icon}
                    </span>
                    {(!collapsed || isMobile) && (
                      <>
                        <span className="flex-1 truncate text-left">{item.title}</span>
                        {item.badge !== undefined && (
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                              isActive
                                ? 'border-[#F47A1F] bg-[#F47A1F] text-white'
                                : badgeStyles[item.badgeTone || 'neutral']
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Admin Profile */}
      <div className="border-t border-borderSoft p-3">
        <div
          className={`flex items-center gap-3 rounded-xl border border-borderSoft bg-canvas p-2.5 ${
            collapsed && !isMobile ? 'justify-center' : ''
          }`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F47A1F] font-display text-xs font-medium text-white">
            HR
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] font-medium text-[#111111]">Hassan Raza</div>
              <div className="truncate text-[11px] font-normal text-ink-muted">Super Admin · Owner</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden h-screen shrink-0 transition-all duration-200 lg:block ${
          collapsed ? 'w-[76px]' : 'w-[252px]'
        }`}
      >
        {renderContent(false)}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/40 backdrop-blur-[2px] lg:hidden animate-fade-in"
          onClick={onCloseMobile}
        >
          <aside className="h-full w-[264px]" onClick={(e) => e.stopPropagation()}>
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
