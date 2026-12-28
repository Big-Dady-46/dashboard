import React from 'react';
import { Bell, Menu, Search, Settings, User, X } from 'lucide-react';
import type { NavSection } from '../types';

interface TopNavProps {
  active: NavSection;
  onSelect: (section: NavSection) => void;
  onOpenPalette: () => void;
  onToggleNotif: () => void;
  notifCount: number;
  mobileOpen: boolean;
  onToggleMobile: () => void;
  badges: {
    websites: number;
    dbIssues: number;
    failedMigrations: number;
    securityAlerts: number;
    activeErrors: number;
  };
}

const navItems: Array<{ id: NavSection; label: string; badgeKey?: keyof TopNavProps['badges'] }> = [
  { id: 'overview', label: 'Dashboard' },
  { id: 'websites', label: 'Websites' },
  { id: 'databases', label: 'Databases' },
  { id: 'versions', label: 'Versions' },
  { id: 'migrations', label: 'Migrations', badgeKey: 'failedMigrations' },
  { id: 'security', label: 'Security', badgeKey: 'securityAlerts' },
  { id: 'monitoring', label: 'Monitoring', badgeKey: 'activeErrors' },
  { id: 'settings', label: 'Settings' },
];

export const TopNav: React.FC<TopNavProps> = ({
  active,
  onSelect,
  onOpenPalette,
  onToggleNotif,
  notifCount,
  mobileOpen,
  onToggleMobile,
  badges,
}) => {
  return (
    <>
      <header className="relative z-30 flex items-center justify-between gap-3 px-4 pt-4 pb-2 sm:px-6 sm:pt-5">
        {/* Left: Brand Pill */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleMobile}
            aria-label="Toggle navigation menu"
            className="glass-pill flex h-10 w-10 items-center justify-center rounded-full text-[#1C1C1A] lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => onSelect('overview')}
            className="glass-pill flex h-10 items-center gap-2.5 rounded-full bg-white/45 px-4 text-[13.5px] font-medium tracking-tight text-[#1C1C1A] transition-colors hover:bg-white/70"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#222220] text-[#F8D55C]">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none">
                <path d="M4 8L12 3.5L20 8L12 12.5L4 8Z" fill="currentColor" />
                <path
                  d="M4 12.5L12 17L20 12.5"
                  stroke="#FFFFFF"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M4 16.5L12 21L20 16.5"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span>ContentFlow</span>
          </button>
        </div>

        {/* Center: Floating White Frosted Nav Pill (Desktop) */}
        <nav
          aria-label="Main navigation"
          className="glass-pill hidden max-w-full items-center gap-0.5 overflow-x-auto rounded-full p-1 lg:flex"
        >
          {navItems.map((item) => {
            const isActive = active === item.id;
            const badgeCount = item.badgeKey ? badges[item.badgeKey] : 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[12.5px] font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-[#222220] text-white shadow-sm'
                    : 'text-[#2B2925] hover:bg-black/[0.05] hover:text-[#1C1C1A]'
                }`}
              >
                <span>{item.label}</span>
                {badgeCount > 0 && (
                  <span
                    className={`inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-medium ${
                      isActive
                        ? 'bg-[#F8D55C] text-[#1C1C1A]'
                        : 'bg-[#F8D55C] text-[#1C1C1A]'
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: 4 Circular Frosted Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            title="Global Settings"
            aria-label="Open global settings"
            onClick={() => onSelect('settings')}
            className="glass-pill hidden h-10 w-10 items-center justify-center rounded-full text-[#1C1C1A] transition-colors hover:bg-white sm:flex"
          >
            <Settings className="h-[17px] w-[17px]" strokeWidth={1.7} />
          </button>

          <button
            type="button"
            title="Search (⌘K)"
            aria-label="Open search palette"
            onClick={onOpenPalette}
            className="glass-pill flex h-10 w-10 items-center justify-center rounded-full text-[#1C1C1A] transition-colors hover:bg-white"
          >
            <Search className="h-[17px] w-[17px]" strokeWidth={1.7} />
          </button>

          <button
            type="button"
            title="Notifications"
            aria-label="Open notifications"
            onClick={onToggleNotif}
            className="glass-pill relative flex h-10 w-10 items-center justify-center rounded-full text-[#1C1C1A] transition-colors hover:bg-white"
          >
            <Bell className="h-[17px] w-[17px]" strokeWidth={1.7} />
            {notifCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#F8D55C] px-1 text-[10px] font-medium text-[#1C1C1A] ring-2 ring-white/80">
                {notifCount}
              </span>
            )}
          </button>

          <button
            type="button"
            title="Hassan Raza · Super Admin"
            aria-label="Open admin security profile"
            onClick={() => onSelect('security')}
            className="glass-pill flex h-10 w-10 items-center justify-center rounded-full bg-[#222220] text-[#F8D55C] transition-transform hover:scale-[1.03]"
          >
            <User className="h-[17px] w-[17px]" strokeWidth={1.8} />
          </button>
        </div>
      </header>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div className="mx-4 mt-1 rounded-2xl p-2 glass-pill lg:hidden animate-slide-up">
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {navItems.map((item) => {
              const isActive = active === item.id;
              const badgeCount = item.badgeKey ? badges[item.badgeKey] : 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelect(item.id);
                    onToggleMobile();
                  }}
                  className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium ${
                    isActive
                      ? 'bg-[#222220] text-white'
                      : 'text-[#2B2925] hover:bg-black/[0.05]'
                  }`}
                >
                  <span>{item.label}</span>
                  {badgeCount > 0 && (
                    <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F8D55C] px-1 text-[10px] text-[#1C1C1A]">
                      {badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
};
