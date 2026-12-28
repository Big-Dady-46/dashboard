import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export const StatusDot: React.FC<{
  status: 'live' | 'warn' | 'error' | 'muted' | 'info';
  pulse?: boolean;
}> = ({ status, pulse = false }) => {
  const colorMap = {
    live: 'bg-[#15803D]',
    warn: 'bg-[#F47A1F]',
    error: 'bg-red-600',
    info: 'bg-[#111111]',
    muted: 'bg-zinc-400',
  };
  return (
    <span className="relative inline-flex h-2 w-2 shrink-0">
      {pulse && status !== 'muted' && (
        <span
          className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-55 ${colorMap[status]}`}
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
    live: 'bg-[#15803D]/12 text-[#14532D] border-[#15803D]/35',
    warn: 'bg-[#FFF3E8] text-[#B8500B] border-[#F47A1F]/40',
    error: 'bg-red-50 text-red-700 border-red-200',
    brand: 'bg-[#FFF3E8] text-[#B8500B] border-[#F47A1F]/40',
    info: 'bg-[#111111] text-white border-[#111111]',
    neutral: 'bg-zinc-100 text-zinc-700 border-zinc-200',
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
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#F47A1F]/35 bg-[#FFF3E8] px-3 py-0.5 text-[11px] font-medium text-[#B8500B]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#F47A1F]" />
          {eyebrow}
        </div>
      )}
      <h1 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-[#111111]">
        {title}
      </h1>
      <p className="mt-1 text-[13px] font-normal text-ink-secondary">{subtitle}</p>
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
  </div>
);

export const Panel: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div className={`soft-card rounded-2xl ${className}`}>{children}</div>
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
    brand: 'bg-[#FFF3E8] text-[#F47A1F] border border-[#F47A1F]/30',
    live: 'bg-[#15803D]/12 text-[#15803D] border border-[#15803D]/30',
    warn: 'bg-[#FFF3E8] text-[#F47A1F] border border-[#F47A1F]/30',
    error: 'bg-red-50 text-red-600 border border-red-200',
    info: 'bg-[#111111] text-white border border-[#111111]',
  };
  const trendColor =
    trendType === 'up'
      ? 'text-[#14532D] bg-[#15803D]/12 border border-[#15803D]/30'
      : trendType === 'down'
      ? 'text-red-700 bg-red-50 border border-red-200'
      : 'text-zinc-700 bg-zinc-100 border border-zinc-200';

  return (
    <div className="soft-card rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-cardHover">
      <div className="flex items-start justify-between">
        <span className="text-[12px] font-medium text-ink-secondary">{label}</span>
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${accentBg[accent]}`}>
          {icon}
        </span>
      </div>
      <div className="mt-3 flex items-baseline gap-2.5">
        <span className="font-display font-tabular text-[30px] font-semibold leading-none tracking-tight text-[#111111]">
          {value}
        </span>
        {trend && (
          <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-medium ${trendColor}`}>
            {trend}
          </span>
        )}
      </div>
      <p className="mt-2.5 text-[12px] font-normal text-ink-muted">{subtext}</p>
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
    className={`relative inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#F47A1F]/30 ${
      checked ? 'border-[#F47A1F] bg-[#F47A1F]' : 'border-zinc-300 bg-zinc-200'
    } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
  >
    <span
      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
        checked ? 'translate-x-5' : 'translate-x-1'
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
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`w-full ${maxWidth} overflow-hidden rounded-2xl border border-borderSoft bg-white shadow-softModal animate-slide-up`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-borderSoft px-6 py-4">
          <div>
            <h3 className="font-display text-[17px] font-semibold text-[#111111]">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs font-normal text-ink-secondary">{subtitle}</p>}
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-subtle hover:text-[#111111]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[80vh] overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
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
  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex h-full w-full max-w-md flex-col border-l border-borderSoft bg-white shadow-softModal animate-slide-left"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-borderSoft px-6 py-4">
          <div>
            <h3 className="font-display text-[17px] font-semibold text-[#111111]">{title}</h3>
            {subtitle && <p className="mt-0.5 font-mono text-xs text-ink-secondary">{subtitle}</p>}
          </div>
          <button
            type="button"
            aria-label="Close panel"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-subtle hover:text-[#111111]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </div>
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
    brand: 'bg-[#F47A1F]',
    live: 'bg-[#15803D]',
    warn: 'bg-[#F47A1F]',
    error: 'bg-red-600',
  };
  return (
    <div className={`w-full overflow-hidden rounded-full bg-zinc-200 ${height}`}>
      <div
        className={`${height} rounded-full transition-all duration-500 ${fillMap[color]}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
};
