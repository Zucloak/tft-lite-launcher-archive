import { useState } from 'react';
import { HugeIcon } from './HugeIcon';
import { GlassDropdown, type DropdownOption } from './GlassDropdown';
import { GlassSlider } from './GlassSlider';
import { InfoTooltip } from './InfoTooltip';
import {
  DISPLAY_MODE_OPTIONS,
  GRAPHICS_BACKEND_OPTIONS,
  type AppConfig,
  type DisplayMode,
  type GraphicsBackend,
  type HostPlatform,
  detectHardwareDefaults,
  resolveHostTarget,
  sanitizeConfig,
  serializeConfigToml,
} from '../lib/launcherEngine';

interface SettingsViewProps {
  platform: HostPlatform;
  config: AppConfig;
  sdkProvisioned: boolean;
  tftInstalled: boolean;
  onToggleTftInstalled: (installed: boolean) => void;
  onSaveConfig: (next: AppConfig) => void;
  onResetDefaults: () => void;
  onResetSdkProvisioning: () => void;
}

function getBrowserHardwareDefaults() {
  const threads =
    typeof navigator !== 'undefined' && navigator.hardwareConcurrency
      ? navigator.hardwareConcurrency
      : 8;
  const navWithMem =
    typeof navigator !== 'undefined'
      ? (navigator as Navigator & { deviceMemory?: number })
      : undefined;
  const ramGb = navWithMem?.deviceMemory ? Math.max(8, navWithMem.deviceMemory * 2) : 16;
  return detectHardwareDefaults(threads, ramGb);
}

const GRAPHICS_DROPDOWN_OPTIONS: DropdownOption<GraphicsBackend>[] =
  GRAPHICS_BACKEND_OPTIONS.map((opt) => ({
    value: opt.value,
    label: opt.label,
    meta: opt.flag,
  }));

const DISPLAY_MODE_META: Record<DisplayMode, string> = {
  borderless_fullscreen: '1920x1080 · borderless',
  fullscreen: '1920x1080 · auto F11',
  windowed_1600x900: '1600x900 window',
};

const DISPLAY_DROPDOWN_OPTIONS: DropdownOption<DisplayMode>[] = DISPLAY_MODE_OPTIONS.map(
  (opt) => ({
    value: opt.value,
    label: opt.label,
    meta: DISPLAY_MODE_META[opt.value],
  }),
);

export function SettingsView({
  platform,
  config,
  sdkProvisioned,
  tftInstalled,
  onToggleTftInstalled,
  onSaveConfig,
  onResetDefaults,
  onResetSdkProvisioning,
}: SettingsViewProps) {
  const [draft, setDraft] = useState<AppConfig>(config);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [advancedOpen, setAdvancedOpen] = useState<boolean>(false);

  const host = resolveHostTarget(platform);
  const detectedHw = getBrowserHardwareDefaults();
  const tomlPreview = serializeConfigToml(draft);

  const commitDraft = (next: AppConfig, message?: string) => {
    const clean = sanitizeConfig(next);
    setDraft(clean);
    onSaveConfig(clean);
    if (message) {
      setFeedback(message);
    }
  };

  const handleSave = () => {
    commitDraft(draft, `Saved to ${host.configPath}`);
  };

  const handleApplyDetected = () => {
    commitDraft(
      {
        ...draft,
        cpuCores: detectedHw.cpuCores,
        ramMb: detectedHw.ramMb,
      },
      `Applied auto-detected defaults (${detectedHw.cpuCores} Cores · ${detectedHw.ramMb} MB)`,
    );
  };

  const handleReset = () => {
    onResetDefaults();
    setDraft((prev) => ({
      ...prev,
      sdkDir: './android-sdk',
      avdName: 'TFT_Device',
      cpuCores: detectedHw.cpuCores,
      ramMb: detectedHw.ramMb,
      graphicsBackend: 'host',
      displayMode: 'borderless_fullscreen',
      keymapperEnabled: true,
    }));
    setFeedback('Restored default settings');
  };

  return (
    <div className="max-w-3xl">
      {/* Minimal Header */}
      <header className="pb-6 border-b border-white/[0.06] flex items-center justify-between gap-4">
        <h1 className="text-[13px] font-medium tracking-wide text-[#8E9BAE]">Settings</h1>
        {feedback && (
          <div role="status" className="flex items-center gap-1.5 text-[12px] text-[#0AC8B9]">
            <HugeIcon name="check-circle" solid size={14} />
            <span>{feedback}</span>
          </div>
        )}
      </header>

      {/* Hardware Allocation (Stretchy Glass Sliders) */}
      <section className="py-7 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <h2 className="text-[14px] font-semibold text-[#ECF1F7]">Hardware Allocation</h2>
            <InfoTooltip
              title="Auto-Detected Host Hardware (sysinfo)"
              body={`Detected ${detectedHw.logicalThreads} logical threads and ${detectedHw.totalRamMb} MB RAM. Recommended defaults allocate half of host threads (clamped 2–6) and write hw.cpu.ncore + hw.ramSize directly to AVD config.ini.`}
              placement="bottom"
            />
          </div>

          <button
            type="button"
            onClick={handleApplyDetected}
            className="text-[12px] font-medium text-[#C8AA6E] hover:text-[#DFC48F] transition-colors whitespace-nowrap cursor-pointer"
          >
            Apply Auto Defaults
          </button>
        </div>

        <div className="space-y-3.5">
          <GlassSlider
            id="cpu-cores-slider"
            label="CPU Cores"
            min={2}
            max={8}
            step={1}
            value={draft.cpuCores}
            valueDisplay={`${draft.cpuCores} Cores`}
            onChange={(cpuCores) => setDraft({ ...draft, cpuCores })}
          />

          <GlassSlider
            id="ram-slider"
            label="Emulator RAM Allocation"
            min={2048}
            max={8192}
            step={512}
            value={draft.ramMb}
            valueDisplay={`${draft.ramMb} MB`}
            onChange={(ramMb) => setDraft({ ...draft, ramMb })}
          />
        </div>
      </section>

      {/* Graphics & Display (Borderless Matte-Glass Dropdowns) */}
      <section className="py-7 border-t border-white/[0.06] space-y-5">
        <h2 className="text-[14px] font-semibold text-[#ECF1F7]">Graphics &amp; Display</h2>

        <div className="divide-y divide-white/[0.06]">
          <div className="pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[13.5px] text-[#ECF1F7]">Graphics Backend</span>
              <InfoTooltip
                title="Dedicated GPU & Hybrid Laptops"
                body="Defaults to -gpu host for native Vulkan/OpenGL. On Windows hybrid laptops, emulator.exe is spawned with SHIM_MCCOMPAT=0x800000001 and CUDA_VISIBLE_DEVICES=0 to force dedicated GPU rendering."
              />
            </div>

            <GlassDropdown
              id="graphics-backend-select"
              ariaLabel="Graphics Backend"
              value={draft.graphicsBackend}
              options={GRAPHICS_DROPDOWN_OPTIONS}
              align="right"
              onChange={(graphicsBackend) =>
                commitDraft({ ...draft, graphicsBackend }, `Graphics backend set to -gpu ${graphicsBackend}`)
              }
            />
          </div>

          <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[13.5px] text-[#ECF1F7]">Display Mode</span>
              <InfoTooltip
                title="1080p Widescreen & Auto Fullscreen"
                body="Writes hw.lcd.width=1920, hw.lcd.height=1080, and hw.lcd.density=240 into AVD config.ini. Fullscreen mode automatically dispatches F11 once Teamfight Tactics launches."
              />
            </div>

            <GlassDropdown
              id="display-mode-select"
              ariaLabel="Display Mode"
              value={draft.displayMode}
              options={DISPLAY_DROPDOWN_OPTIONS}
              align="right"
              onChange={(displayMode) => {
                const label =
                  DISPLAY_MODE_OPTIONS.find((o) => o.value === displayMode)?.label ?? displayMode;
                commitDraft({ ...draft, displayMode }, `Display mode set to ${label}`);
              }}
            />
          </div>
        </div>
      </section>

      {/* Paths & Device */}
      <section className="py-7 border-t border-white/[0.06] space-y-5">
        <h2 className="text-[14px] font-semibold text-[#ECF1F7]">Storage &amp; Device</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-2">
            <div className="flex items-center gap-1.5">
              <label htmlFor="sdk-dir-input" className="text-[12.5px] font-medium text-[#8E9BAE]">
                Android SDK Directory
              </label>
              <InfoTooltip
                title="Local SDK Root"
                body="Google Command Line Tools, platform-tools, emulator, and the AVD image live inside this directory without requiring Android Studio."
              />
            </div>
            <input
              id="sdk-dir-input"
              type="text"
              value={draft.sdkDir}
              onChange={(e) => setDraft({ ...draft, sdkDir: e.target.value })}
              className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[7px] px-3 py-2 text-[13px] font-mono text-[#ECF1F7] focus:outline-none focus:border-[#C8AA6E]/70 transition-colors"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="avd-name-input" className="block text-[12.5px] font-medium text-[#8E9BAE]">
              AVD Device Name
            </label>
            <input
              id="avd-name-input"
              type="text"
              value={draft.avdName}
              onChange={(e) => setDraft({ ...draft, avdName: e.target.value })}
              className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[7px] px-3 py-2 text-[13px] font-mono text-[#ECF1F7] focus:outline-none focus:border-[#C8AA6E]/70 transition-colors"
            />
          </div>
        </div>

        <div className="pt-2 flex items-center gap-3">
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-2 rounded-[7px] bg-[#C8AA6E] hover:bg-[#D6BC85] text-[#0A0D12] font-semibold text-[12.5px] transition-colors whitespace-nowrap cursor-pointer"
          >
            Save Configuration
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 rounded-[7px] bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[12.5px] font-medium text-[#ECF1F7] transition-colors whitespace-nowrap cursor-pointer"
          >
            Reset Defaults
          </button>
        </div>
      </section>

      {/* Collapsed-by-Default Advanced Disclosure */}
      <section className="pt-6 pb-4 border-t border-white/[0.06]">
        <button
          type="button"
          aria-expanded={advancedOpen}
          onClick={() => setAdvancedOpen((prev) => !prev)}
          className="w-full flex items-center justify-between gap-3 py-1 text-left group cursor-pointer"
        >
          <span className="text-[13px] font-medium text-[#8E9BAE] group-hover:text-[#ECF1F7] transition-colors">
            Advanced
          </span>
          <HugeIcon
            name="chevron-down"
            solid={advancedOpen}
            size={14}
            className={`text-[#5A6577] group-hover:text-[#ECF1F7] transition-transform duration-150 ${
              advancedOpen ? 'rotate-180 text-[#ECF1F7]' : ''
            }`}
          />
        </button>

        {advancedOpen && (
          <div className="mt-5 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2.5 text-[13px] text-[#8E9BAE] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={tftInstalled}
                  onChange={(e) => onToggleTftInstalled(e.target.checked)}
                  className="accent-[#C8AA6E] rounded-[3px] cursor-pointer"
                />
                <span>Simulate TFT already installed in AVD</span>
              </label>

              <button
                type="button"
                disabled={!sdkProvisioned}
                onClick={() => {
                  onResetSdkProvisioning();
                  setFeedback('Cleared local SDK state for first-time setup replay');
                }}
                className="px-3.5 py-1.5 rounded-[7px] bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[12px] text-[#8E9BAE] hover:text-[#ECF1F7] disabled:opacity-35 transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
              >
                Reset Local SDK State
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <span className="text-[12px] font-medium text-[#8E9BAE]">
                  Persisted Configuration (TOML)
                </span>
                <code className="text-[11.5px] font-mono text-[#5A6577]">{host.configPath}</code>
              </div>
              <pre className="bg-white/[0.02] border border-white/[0.06] rounded-[8px] p-4 text-[12px] font-mono text-[#8E9BAE] overflow-x-auto leading-relaxed">
                {tomlPreview}
              </pre>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
