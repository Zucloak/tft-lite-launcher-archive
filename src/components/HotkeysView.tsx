import { useEffect, useState, type MouseEvent } from 'react';
import { HugeIcon } from './HugeIcon';
import { GlassSlider } from './GlassSlider';
import { InfoTooltip } from './InfoTooltip';
import {
  type AppConfig,
  type KeybindTarget,
  computeWindowClickCoords,
} from '../lib/launcherEngine';

interface HotkeysViewProps {
  config: AppConfig;
  onUpdateConfig: (next: AppConfig, logNote?: string) => void;
  onResetKeybinds: () => void;
  onDispatchTestClick: (target: KeybindTarget, coords: { x: number; y: number }) => void;
}

const SIMULATED_EMULATOR_BOUNDS = { x: 160, y: 90, width: 1280, height: 720 };

export function HotkeysView({
  config,
  onUpdateConfig,
  onResetKeybinds,
  onDispatchTestClick,
}: HotkeysViewProps) {
  const [selectedId, setSelectedId] = useState<string>(config.keybinds[0]?.id ?? 'refresh');
  const [capturingId, setCapturingId] = useState<string | null>(null);
  const [lastTriggered, setLastTriggered] = useState<{
    id: string;
    action: string;
    key: string;
    coords: { x: number; y: number };
    count: number;
  } | null>(null);

  const selectedBind =
    config.keybinds.find((b) => b.id === selectedId) ?? config.keybinds[0];

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const targetEl = event.target as HTMLElement | null;
      const isTextInput =
        targetEl &&
        (targetEl.tagName === 'INPUT' ||
          targetEl.tagName === 'TEXTAREA' ||
          targetEl.tagName === 'SELECT');

      const rawKey = event.key === ' ' ? 'SPACE' : event.key.toUpperCase();
      if (!/^[A-Z0-9]$/.test(rawKey) && rawKey !== 'SPACE') {
        return;
      }

      if (capturingId) {
        event.preventDefault();
        const updated = config.keybinds.map((bind) =>
          bind.id === capturingId ? { ...bind, key: rawKey } : bind,
        );
        onUpdateConfig(
          { ...config, keybinds: updated },
          `Rebound hotkey to ${rawKey}`,
        );
        setCapturingId(null);
        return;
      }

      if (isTextInput || !config.keymapperEnabled) {
        return;
      }

      const matched = config.keybinds.find((bind) => bind.key.toUpperCase() === rawKey);
      if (matched) {
        const coords = computeWindowClickCoords(SIMULATED_EMULATOR_BOUNDS, matched);
        setSelectedId(matched.id);
        setLastTriggered((prev) => ({
          id: matched.id,
          action: matched.action,
          key: matched.key,
          coords,
          count: (prev?.count ?? 0) + 1,
        }));
        onDispatchTestClick(matched, coords);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [capturingId, config, onUpdateConfig, onDispatchTestClick]);

  const handleToggleKeymapper = () => {
    const nextEnabled = !config.keymapperEnabled;
    onUpdateConfig(
      { ...config, keymapperEnabled: nextEnabled },
      nextEnabled ? 'Enabled 1-to-1 Keymapper listener' : 'Disabled 1-to-1 Keymapper listener',
    );
  };

  const handleCoordChange = (id: string, axis: 'xPct' | 'yPct', value: number) => {
    const clamped = Number(Math.min(100, Math.max(0, value)).toFixed(1));
    const updated = config.keybinds.map((bind) =>
      bind.id === id ? { ...bind, [axis]: clamped } : bind,
    );
    onUpdateConfig({ ...config, keybinds: updated });
  };

  const handleViewportClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!selectedBind) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const xPct = Number((((event.clientX - rect.left) / rect.width) * 100).toFixed(1));
    const yPct = Number((((event.clientY - rect.top) / rect.height) * 100).toFixed(1));
    const updated = config.keybinds.map((bind) =>
      bind.id === selectedBind.id
        ? {
            ...bind,
            xPct: Math.min(100, Math.max(0, xPct)),
            yPct: Math.min(100, Math.max(0, yPct)),
          }
        : bind,
    );
    onUpdateConfig({ ...config, keybinds: updated });
  };

  const handleTestButtonClick = (bind: KeybindTarget) => {
    const coords = computeWindowClickCoords(SIMULATED_EMULATOR_BOUNDS, bind);
    setSelectedId(bind.id);
    setLastTriggered((prev) => ({
      id: bind.id,
      action: bind.action,
      key: bind.key,
      coords,
      count: (prev?.count ?? 0) + 1,
    }));
    onDispatchTestClick(bind, coords);
  };

  return (
    <div className="max-w-3xl">
      {/* Minimal Header */}
      <header className="pb-6 border-b border-white/[0.06] flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <h1 className="text-[13px] font-medium tracking-wide text-[#8E9BAE]">Hotkeys</h1>
          <InfoTooltip
            title="Strictly 1-to-1 Compliant Mapping"
            body="Maps a single physical key press to one window-relative click via rdev and enigo only when the emulator window is focused. Zero macros, OCR, or memory reading."
            placement="bottom"
          />
        </div>

        <button
          type="button"
          onClick={handleToggleKeymapper}
          aria-pressed={config.keymapperEnabled}
          className={`inline-flex items-center justify-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            config.keymapperEnabled
              ? 'bg-[#0AC8B9] hover:bg-[#19DBCC] text-[#0A0D12]'
              : 'bg-white/[0.04] hover:bg-white/[0.08] text-[#ECF1F7] border border-white/[0.08]'
          }`}
        >
          <HugeIcon name="keyboard" solid={config.keymapperEnabled} size={13} />
          <span>{config.keymapperEnabled ? 'Keymapper Active' : 'Enable Keymapper'}</span>
        </button>
      </header>

      {/* Interactive 16:9 Calibration Viewport */}
      <section className="py-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-[14px] font-semibold text-[#ECF1F7]">Coordinate Calibration</h2>
            <span className="text-[12px] text-[#5A6577]">
              · click viewport to place{' '}
              <span className="text-[#C8AA6E]">{selectedBind?.action}</span>
            </span>
          </div>
          {lastTriggered && (
            <span className="text-[12px] font-mono tabular-nums text-[#0AC8B9] shrink-0">
              {lastTriggered.key} ({lastTriggered.coords.x}, {lastTriggered.coords.y}) · #
              {lastTriggered.count}
            </span>
          )}
        </div>

        <div
          onClick={handleViewportClick}
          data-testid="calibration-viewport"
          className="relative w-full max-w-[640px] aspect-video bg-[#07090D] border border-white/[0.08] rounded-[8px] overflow-hidden cursor-crosshair select-none"
        >
          {/* Subtle 10% coordinate grid */}
          <div
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.16) 1px, transparent 1px)',
              backgroundSize: '10% 10%',
            }}
          />

          <span className="absolute top-2.5 right-3 text-[11px] font-mono text-[#5A6577] pointer-events-none">
            1920 x 1080 (16:9)
          </span>

          <span className="absolute left-[4%] bottom-[26%] text-[11px] font-mono text-[#5A6577] pointer-events-none">
            Shop Controls Zone
          </span>

          <div className="absolute left-[4%] right-[4%] bottom-[3%] h-[21%] border border-dashed border-white/[0.09] rounded-[6px] pointer-events-none" />

          {config.keybinds.map((bind) => {
            const isSelected = bind.id === selectedBind?.id;
            const isFlashing = lastTriggered?.id === bind.id;
            return (
              <div
                key={bind.id}
                style={{ left: `${bind.xPct}%`, top: `${bind.yPct}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              >
                <div
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] border text-[11.5px] font-mono transition-transform ${
                    isSelected
                      ? 'bg-[#C8AA6E] text-[#0A0D12] border-[#F5E6C4] font-semibold scale-105'
                      : 'bg-[#0E121A]/90 text-[#ECF1F7] border-white/[0.12]'
                  } ${isFlashing ? 'ring-2 ring-[#0AC8B9]' : ''}`}
                >
                  <span>{bind.key}</span>
                  <span className="text-[10px] opacity-80">{bind.action}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Editable Keybind Rows Separated by 1px Hairlines */}
      <section className="border-t border-white/[0.06] divide-y divide-white/[0.06]">
        {config.keybinds.map((bind) => {
          const isSelected = bind.id === selectedBind?.id;
          const isCapturing = capturingId === bind.id;
          const px = computeWindowClickCoords(SIMULATED_EMULATOR_BOUNDS, bind);

          return (
            <div key={bind.id} className="py-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedId(bind.id)}
                  className="text-left cursor-pointer group"
                >
                  <span
                    className={`text-[13.5px] font-medium transition-colors ${
                      isSelected
                        ? 'text-[#C8AA6E]'
                        : 'text-[#ECF1F7] group-hover:text-[#C8AA6E]'
                    }`}
                  >
                    {bind.action}
                  </span>
                  <span className="ml-3 text-[12px] font-mono tabular-nums text-[#5A6577]">
                    {bind.xPct.toFixed(1)}%, {bind.yPct.toFixed(1)}% ({px.x}px, {px.y}px)
                  </span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCapturingId(isCapturing ? null : bind.id)}
                    aria-label={`Rebind key for ${bind.action}`}
                    className={`px-3 py-1 rounded-full font-mono text-[12px] border transition-colors cursor-pointer whitespace-nowrap ${
                      isCapturing
                        ? 'bg-[#C8AA6E]/15 border-[#C8AA6E] text-[#C8AA6E]'
                        : 'bg-white/[0.04] border-white/[0.08] hover:border-white/[0.18] text-[#ECF1F7]'
                    }`}
                  >
                    {isCapturing ? 'Press key...' : `Key: ${bind.key}`}
                  </button>

                  <button
                    type="button"
                    disabled={!config.keymapperEnabled}
                    onClick={() => handleTestButtonClick(bind)}
                    aria-label={`Test ${bind.action} click`}
                    className="px-3 py-1 rounded-full text-[12px] font-medium bg-white/[0.04] border border-white/[0.08] hover:border-[#0AC8B9]/60 text-[#8E9BAE] hover:text-[#ECF1F7] disabled:opacity-35 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Test Click
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <GlassSlider
                  id={`hotkey-${bind.id}-x`}
                  label={`${bind.action} X`}
                  min={0}
                  max={100}
                  step={0.5}
                  value={bind.xPct}
                  valueDisplay={`${bind.xPct.toFixed(1)}%`}
                  onChange={(val) => {
                    setSelectedId(bind.id);
                    handleCoordChange(bind.id, 'xPct', val);
                  }}
                />
                <GlassSlider
                  id={`hotkey-${bind.id}-y`}
                  label={`${bind.action} Y`}
                  min={0}
                  max={100}
                  step={0.5}
                  value={bind.yPct}
                  valueDisplay={`${bind.yPct.toFixed(1)}%`}
                  onChange={(val) => {
                    setSelectedId(bind.id);
                    handleCoordChange(bind.id, 'yPct', val);
                  }}
                />
              </div>
            </div>
          );
        })}
      </section>

      <div className="pt-5 border-t border-white/[0.06] flex items-center justify-between gap-4">
        <span className="text-[12px] text-[#5A6577]">
          Synced automatically to the background listener.
        </span>
        <button
          type="button"
          onClick={onResetKeybinds}
          className="px-3.5 py-1.5 rounded-[7px] bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[12px] font-medium text-[#ECF1F7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Reset Defaults
        </button>
      </div>
    </div>
  );
}
