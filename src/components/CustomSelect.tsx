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
        className={`flex h-9 items-center justify-between gap-3 rounded-full border px-4 text-xs font-medium text-[#1C1C1A] backdrop-blur-md transition-all ${
          fullWidth ? 'w-full' : 'min-w-[148px]'
        } ${
          open
            ? 'border-[#222220] bg-white/95'
            : 'border-white/80 bg-white/70 hover:bg-white/90'
        }`}
      >
        <span className="truncate whitespace-nowrap">
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-[#444038] transition-transform duration-200 ${
            open ? 'rotate-180 text-[#222220]' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+6px)] z-50 min-w-full overflow-hidden rounded-2xl border border-white/85 bg-[#FAF6F0]/98 p-1.5 shadow-softModal backdrop-blur-2xl animate-slide-up">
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
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                    isSelected
                      ? 'bg-[#222220] font-medium text-white'
                      : 'text-[#1C1C1A] hover:bg-black/[0.05]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate whitespace-nowrap">{opt.label}</div>
                    {opt.hint && (
                      <div className={`truncate text-[10px] ${isSelected ? 'text-white/65' : 'text-[#444038]'}`}>
                        {opt.hint}
                      </div>
                    )}
                  </div>
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[#F8D55C]" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
