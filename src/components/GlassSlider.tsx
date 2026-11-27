import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';

interface GlassSliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  valueDisplay: string;
  onChange: (nextValue: number) => void;
}

/**
 * macOS Control Center-inspired 28px stretchy glassmorphic pill slider.
 * Features a frosted translucent track, warm gold illuminated fill bar,
 * subtle drag stretch spring, and full pointer + keyboard accessibility.
 */
export function GlassSlider({
  id,
  label,
  value,
  min,
  max,
  step,
  valueDisplay,
  onChange,
}: GlassSliderProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const percentage = Math.min(100, Math.max(0, ((value - min) / Math.max(1, max - min)) * 100));

  const updateFromClientX = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const raw = min + t * (max - min);
    const snapped = Math.min(max, Math.max(min, Math.round((raw - min) / step) * step + min));
    const fixed = Number(snapped.toFixed(2));
    if (fixed !== value) {
      onChange(fixed);
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    updateFromClientX(event.clientX);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateFromClientX(event.clientX);
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (dragging) {
      setDragging(false);
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      onChange(Math.min(max, Number((value + step).toFixed(2))));
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      onChange(Math.max(min, Number((value - step).toFixed(2))));
    } else if (event.key === 'Home') {
      event.preventDefault();
      onChange(min);
    } else if (event.key === 'End') {
      event.preventDefault();
      onChange(max);
    }
  };

  return (
    <div
      ref={trackRef}
      id={id}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={valueDisplay}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      className={`relative h-[28px] w-full rounded-full overflow-hidden select-none cursor-ew-resize bg-white/[0.06] border transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8AA6E] ${
        dragging
          ? 'scale-y-[1.08] scale-x-[1.01] border-white/[0.16]'
          : 'border-white/[0.08] hover:border-white/[0.14]'
      }`}
    >
      {/* Illuminated warm gold glass fill */}
      <div
        className="absolute inset-y-0 left-0 rounded-full bg-[#C8AA6E]/[0.28] border-r border-[#C8AA6E]/45 pointer-events-none transition-[width] duration-75 ease-out"
        style={{ width: `max(28px, ${percentage}%)` }}
      />

      {/* Crisp aligned label and tabular numeric value */}
      <div className="relative z-10 h-full px-3.5 flex items-center justify-between gap-3 pointer-events-none">
        <span className="text-[12.5px] font-medium text-[#ECF1F7] truncate">{label}</span>
        <span className="text-[12px] font-mono tabular-nums font-medium text-[#E8CFA0] shrink-0">
          {valueDisplay}
        </span>
      </div>
    </div>
  );
}
