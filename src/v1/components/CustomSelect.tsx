import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
  hint?: string;
}

interface CustomSelectProps<T extends string = string> {
  value: T;
  onChange: (value: T) => void;
  options: Array<SelectOption<T>>;
  placeholder?: string;
  className?: string;
  fullWidth?: boolean;
}

export function CustomSelect<T extends string = string>({
  value,
  onChange,
  options,
  placeholder = 'Select option',
  className = '',
  fullWidth = false,
}: CustomSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  return (
    <div ref={ref} className={`relative ${fullWidth ? 'w-full' : 'inline-block'} ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex h-9 items-center justify-between gap-3 rounded-xl border bg-white px-3.5 text-xs font-medium text-[#111111] transition-all ${
          fullWidth ? 'w-full' : 'min-w-[144px]'
        } ${
          open
            ? 'border-[#F47A1F] ring-2 ring-[#F47A1F]/15'
            : 'border-borderSoft hover:border-borderStrong'
        }`}
      >
        <span className="truncate whitespace-nowrap">
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-ink-muted transition-transform duration-200 ${
            open ? 'rotate-180 text-[#F47A1F]' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+6px)] z-50 min-w-full overflow-hidden rounded-xl border border-borderSoft bg-white p-1.5 shadow-softModal animate-slide-up">
          <div className="max-h-60 overflow-y-auto">
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                    isSelected
                      ? 'bg-[#FFF3E8] font-medium text-[#B8500B]'
                      : 'text-[#111111] hover:bg-canvas'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate whitespace-nowrap">{opt.label}</div>
                    {opt.hint && (
                      <div className="truncate text-[10px] font-normal text-ink-muted">
                        {opt.hint}
                      </div>
                    )}
                  </div>
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[#F47A1F]" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
