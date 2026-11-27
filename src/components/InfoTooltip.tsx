import { useState } from 'react';
import { HugeIcon } from './HugeIcon';

interface InfoTooltipProps {
  title: string;
  body: string;
  align?: 'left' | 'right';
  placement?: 'top' | 'bottom';
}

/**
 * Progressive disclosure hover/focus tooltip triggered by a muted 14px
 * information-circle Hugeicon (#5A6577), replacing inline text walls.
 */
export function InfoTooltip({
  title,
  body,
  align = 'left',
  placement = 'top',
}: InfoTooltipProps) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label={`More information about ${title}`}
        aria-expanded={open}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center justify-center rounded-full p-0.5 text-[#5A6577] hover:text-[#ECF1F7] focus-visible:text-[#ECF1F7] focus-visible:outline-1 focus-visible:outline-[#C8AA6E] transition-colors cursor-pointer"
      >
        <HugeIcon name="information-circle" solid={open} size={14} />
      </button>

      {open && (
        <div
          role="tooltip"
          className={`absolute z-40 w-64 px-3.5 py-2.5 rounded-[8px] bg-[#0E121A]/90 backdrop-blur-md border border-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.55)] pointer-events-none ${
            placement === 'bottom' ? 'top-full mt-2' : 'bottom-full mb-2'
          } ${align === 'right' ? 'right-0' : 'left-0'}`}
        >
          <div className="text-[12px] font-medium text-[#ECF1F7] leading-snug">{title}</div>
          <p className="text-[11.5px] text-[#8E9BAE] mt-1 leading-relaxed">{body}</p>
        </div>
      )}
    </span>
  );
}
