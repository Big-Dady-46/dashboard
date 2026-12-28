import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export const StatusDot: React.FC<{
  status: 'live' | 'warn' | 'error' | 'muted' | 'info';
  pulse?: boolean;
}> = ({ status, pulse = false }) => {
  const colorMap = {
    live: 'bg-[#1E6B38]',
    warn: 'bg-[#E5B822]',
    error: 'bg-rose-600',
    info: 'bg-[#222220]',
    muted: 'bg-[#9C968B]',
  };
  return (
    <span className="relative inline-flex h-2 w-2 shrink-0">
      {pulse && status !== 'muted' && (
        <span
          className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-45 ${colorMap[status]}`}
        />
      )}
      <span className={`relative inline-flex h-2 w-2 rounded-full ${colorMap[status]}`} />
    </span>
  );
};

export const Badge: React.FC<{
  variant?: 'live' | 'warn' | 'error' | 'brand' | 'neutral' | 'info';
  children: React.ReactNode;
  className?: string;
}> = ({ variant = 'neutral', children, className = '' }) => {
  const styles = {
    live: 'bg-[#B8DFC0]/70 text-[#1E6B38] border-[#1E6B38]/20',
    warn: 'bg-[#F8D55C]/65 text-[#4A3B00] border-[#D9B126]/35',
    error: 'bg-rose-500/15 text-rose-800 border-rose-500/25',
    brand: 'bg-[#F8D55C] text-[#1C1C1A] border-[#E0BC3C]',
    info: 'bg-[#222220] text-[#F8F7F4] border-[#222220]',
    neutral: 'bg-white/85 text-[#1C1C1A] border-black/15',
  };
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
};

export const SectionHeader: React.FC<{
  eyebrow?: string;
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
}> = ({ eyebrow, title, subtitle, actions }) => (
  <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div>
      {eyebrow && (
        <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-white/60 border border-white/75 px-3 py-0.5 text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#2E2C27]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#F8D55C]" />
          {eyebrow}
        </div>
      )}
      <h1 className="font-display text-[28px] font-normal leading-tight tracking-[-0.025em] text-[#1C1C1A]">
        {title}
      </h1>
      <p className="mt-1 text-[13px] font-normal text-[#2E2C27]">{subtitle}</p>
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
  </div>
);

export const Panel: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div className={`glass-card rounded-[24px] ${className}`}>{children}</div>
);

export const StatCard: React.FC<{
  label: string;
  value: string | number;
  subtext: string;
  trend?: string;
  trendType?: 'up' | 'down' | 'neutral';
  icon: React.ReactNode;
  accent?: 'brand' | 'live' | 'warn' | 'error' | 'info';
}> = ({ label, value, subtext, trend, trendType = 'neutral', icon, accent = 'brand' }) => {
  const accentBg = {
    brand: 'bg-[#F8D55C] text-[#1C1C1A]',
    live: 'bg-[#B8DFC0]/80 text-[#1E6B38]',
    warn: 'bg-[#F8D55C]/65 text-[#4A3B00]',
    error: 'bg-rose-500/15 text-rose-700',
    info: 'bg-[#222220] text-[#F8D55C]',
  };
  const trendColor =
    trendType === 'up'
      ? 'text-[#1E6B38] bg-[#B8DFC0]/65'
      : trendType === 'down'
      ? 'text-rose-800 bg-rose-500/15'
      : 'text-[#2E2C27] bg-white/60';

  return (
    <div className="glass-card rounded-[22px] p-5 transition-all duration-200 hover:bg-white/60">
      <div className="flex items-start justify-between">
        <span className="text-[12.5px] font-medium text-[#2E2C27]">{label}</span>
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${accentBg[accent]}`}>
          {icon}
        </span>
      </div>
      <div className="mt-3 flex items-baseline gap-2.5">
        <span className="font-display font-tabular text-[30px] font-normal leading-none tracking-[-0.02em] text-[#1C1C1A]">
          {value}
        </span>
        {trend && (
          <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-medium ${trendColor}`}>
            {trend}
          </span>
        )}
      </div>
      <p className="mt-2.5 text-[11.5px] text-[#444038]">{subtext}</p>
    </div>
  );
};

export const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
  label?: string;
}> = ({ checked, onChange, disabled = false, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={onChange}
    className={`relative inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#F8D55C]/60 ${
      checked ? 'border-[#222220] bg-[#222220]' : 'border-black/15 bg-white/60'
    } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
  >
    <span
      className={`inline-block h-4 w-4 transform rounded-full shadow-sm transition-transform duration-200 ${
        checked ? 'translate-x-5 bg-[#F8D55C]' : 'translate-x-1 bg-[#6E6960]'
      }`}
    />
  </button>
);

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, maxWidth = 'max-w-lg', children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`w-full ${maxWidth} rounded-[26px] border border-white/85 bg-[#F7F3EC]/98 shadow-softModal backdrop-blur-2xl animate-slide-up`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between rounded-t-[26px] border-b border-black/10 px-6 py-4">
          <div>
            <h3 className="font-display text-[17px] font-medium text-[#1C1C1A]">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs text-[#444038]">{subtitle}</p>}
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="rounded-full bg-white/80 p-1.5 text-[#2E2C27] transition-colors hover:bg-[#222220] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>,
    document.body
  );
};

export const Drawer: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex justify-end bg-black/35 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex h-full w-full max-w-md flex-col border-l border-white/80 bg-[#F6F1E9]/98 shadow-softModal backdrop-blur-2xl animate-slide-left"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-black/10 px-6 py-4">
          <div>
            <h3 className="font-display text-[17px] font-medium text-[#1C1C1A]">{title}</h3>
            {subtitle && <p className="mt-0.5 font-mono text-xs text-[#444038]">{subtitle}</p>}
          </div>
          <button
            type="button"
            aria-label="Close panel"
            onClick={onClose}
            className="rounded-full bg-white/80 p-1.5 text-[#2E2C27] transition-colors hover:bg-[#222220] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </div>,
    document.body
  );
};

export const ProgressBar: React.FC<{
  value: number;
  max?: number;
  color?: 'brand' | 'live' | 'warn' | 'error';
  height?: string;
}> = ({ value, max = 100, color = 'brand', height = 'h-2' }) => {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const fillMap = {
    brand: 'bg-[#222220]',
    live: 'bg-[#1E6B38]',
    warn: 'bg-[#F8D55C]',
    error: 'bg-rose-600',
  };
  return (
    <div className={`w-full overflow-hidden rounded-full bg-black/[0.08] ${height}`}>
      <div
        className={`${height} rounded-full transition-all duration-500 ${fillMap[color]}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
};
