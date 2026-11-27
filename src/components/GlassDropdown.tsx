import { useEffect, useRef, useState } from 'react';
import { HugeIcon } from './HugeIcon';

export interface DropdownOption<T extends string> {
  value: T;
  label: string;
  meta?: string;
}

interface GlassDropdownProps<T extends string> {
  id: string;
  ariaLabel: string;
  value: T;
  options: DropdownOption<T>[];
  disabled?: boolean;
  align?: 'left' | 'right';
  onChange: (nextValue: T) => void;
}

/**
 * Borderless matte-glass pill dropdown trigger with chevron-down Hugeicon
 * opening a frosted backdrop-blur menu (no native OS arrows or heavy borders).
 */
export function GlassDropdown<T extends string>({
  id,
  ariaLabel,
  value,
  options,
  disabled = false,
  align = 'right',
  onChange,
}: GlassDropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const selected = options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative inline-block">
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center justify-between gap-2.5 px-3.5 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-white/[0.15] text-[12.5px] font-medium text-[#ECF1F7] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8AA6E]"
      >
        <span>{selected?.label}</span>
        <HugeIcon
          name="chevron-down"
          solid={open}
          size={13}
          className={`text-[#8E9BAE] transition-transform duration-150 ${
            open ? 'rotate-180 text-[#ECF1F7]' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute z-40 mt-2 min-w-[210px] p-1.5 rounded-[10px] bg-[#0E121A]/85 backdrop-blur-xl border border-white/[0.10] shadow-[0_16px_40px_rgba(0,0,0,0.6)] ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-[6px] text-left text-[12.5px] transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#C8AA6E]/[0.12] text-[#ECF1F7] font-medium'
                    : 'text-[#8E9BAE] hover:bg-white/[0.06] hover:text-[#ECF1F7]'
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate">{opt.label}</div>
                  {opt.meta && (
                    <div className="text-[11px] font-mono text-[#5A6577] truncate">{opt.meta}</div>
                  )}
                </div>
                {isSelected && (
                  <HugeIcon
                    name="check-circle"
                    solid
                    size={14}
                    className="text-[#C8AA6E] shrink-0"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
