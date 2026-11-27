import { HugeIcon } from './HugeIcon';
import { GlassDropdown, type DropdownOption } from './GlassDropdown';
import { InfoTooltip } from './InfoTooltip';
import {
  GRAPHICS_BACKEND_OPTIONS,
  type AppConfig,
  type HostPlatform,
  resolveHostTarget,
} from '../lib/launcherEngine';

export type LaunchState =
  | { status: 'idle' }
  | { status: 'provisioning' }
  | { status: 'play_store_required' }
  | { status: 'running' }
  | { status: 'error'; message: string };

interface LauncherViewProps {
  platform: HostPlatform;
  onPlatformChange: (platform: HostPlatform) => void;
  config: AppConfig;
  sdkProvisioned: boolean;
  launchState: LaunchState;
  progress: number;
  progressStage: string;
  onPlay: () => void;
  onStop: () => void;
  onCompletePlayStoreInstall: () => void;
}

const PLATFORM_OPTIONS: DropdownOption<HostPlatform>[] = [
  { value: 'windows-x86_64', label: 'Windows x86_64', meta: 'Intel / AMD · x86_64' },
  { value: 'macos-aarch64', label: 'macOS Apple Silicon', meta: 'arm64-v8a native' },
  { value: 'macos-x86_64', label: 'macOS Intel', meta: 'x86_64' },
  { value: 'linux-x86_64', label: 'Linux x86_64', meta: 'KVM · x86_64' },
];

export function LauncherView({
  platform,
  onPlatformChange,
  config,
  sdkProvisioned,
  launchState,
  progress,
  progressStage,
  onPlay,
  onStop,
  onCompletePlayStoreInstall,
}: LauncherViewProps) {
  const host = resolveHostTarget(platform);
  const graphicsOpt =
    GRAPHICS_BACKEND_OPTIONS.find((opt) => opt.value === config.graphicsBackend) ??
    GRAPHICS_BACKEND_OPTIONS[0];

  const isBusyOrRunning =
    launchState.status === 'provisioning' ||
    launchState.status === 'running' ||
    launchState.status === 'play_store_required';

  const progressPct = Math.round(progress * 100);
  const progressBarColor =
    launchState.status === 'running'
      ? 'bg-[#0AC8B9]'
      : launchState.status === 'error'
        ? 'bg-[#E05252]'
        : 'bg-[#C8AA6E]';

  const ramGbLabel =
    config.ramMb % 1024 === 0
      ? `${config.ramMb / 1024} GB`
      : `${(config.ramMb / 1024).toFixed(1)} GB`;

  return (
    <div className="max-w-3xl">
      {/* Top Minimal Header */}
      <header className="flex items-center justify-between gap-4 pb-6 border-b border-white/[0.06]">
        <h1 className="text-[13px] font-medium tracking-wide text-[#8E9BAE]">Launcher</h1>

        <div className="flex items-center gap-2.5">
          <span className="text-[12px] text-[#5A6577] whitespace-nowrap">Host Target</span>
          <GlassDropdown
            id="host-target-select"
            ariaLabel="Host Target"
            value={platform}
            options={PLATFORM_OPTIONS}
            disabled={launchState.status === 'provisioning'}
            align="right"
            onChange={onPlatformChange}
          />
        </div>
      </header>

      {/* Hero Action Block */}
      <section className="py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5 min-w-0">
            <h2 className="text-[24px] font-semibold tracking-tight text-[#ECF1F7] leading-tight">
              Teamfight Tactics Mobile
            </h2>
            <p className="text-[13px] text-[#8E9BAE] font-mono tabular-nums truncate">
              {config.avdName} · {config.cpuCores} Cores · {ramGbLabel} · {graphicsOpt.shortLabel}
            </p>
          </div>

          <div className="shrink-0">
            {isBusyOrRunning ? (
              <button
                type="button"
                onClick={onStop}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[7px] bg-[#E05252] hover:bg-[#EB6565] text-[#0A0D12] font-semibold text-[13.5px] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E05252]"
              >
                <HugeIcon name="power" solid size={15} />
                <span>Stop Emulator</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onPlay}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-[7px] bg-[#C8AA6E] hover:bg-[#D6BC85] text-[#0A0D12] font-semibold text-[13.5px] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8AA6E]"
              >
                <HugeIcon name="play" solid size={15} />
                <span>Play TFT</span>
              </button>
            )}
          </div>
        </div>

        {/* Razor-thin 3px Progress Bar */}
        <div className="space-y-2">
          <div
            role="progressbar"
            aria-label="Setup and boot progress"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            className="w-full h-[3px] bg-white/[0.06] rounded-full overflow-hidden"
          >
            <div
              className={`h-full rounded-full transition-all duration-200 ease-out ${progressBarColor}`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between gap-4 text-[12px]">
            <span className="text-[#8E9BAE] truncate">{progressStage}</span>
            <span className="font-mono tabular-nums text-[#5A6577] shrink-0">{progressPct}%</span>
          </div>
        </div>
      </section>

      {/* Conditional Inline Hairline Notices (Zero Heavy Boxed Cards) */}
      {launchState.status === 'play_store_required' && (
        <section
          role="status"
          className="py-5 border-t border-[#C8AA6E]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <HugeIcon name="alert-circle" solid size={18} className="text-[#C8AA6E] mt-0.5 shrink-0" />
            <div className="space-y-0.5">
              <h3 className="text-[13.5px] font-medium text-[#C8AA6E]">
                Install Teamfight Tactics in Google Play
              </h3>
              <p className="text-[12.5px] text-[#8E9BAE]">
                Sign in and install TFT inside the emulator window. Future launches open the game
                directly.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCompletePlayStoreInstall}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-[6px] bg-[#0AC8B9] hover:bg-[#19DBCC] text-[#0A0D12] font-semibold text-[12.5px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <HugeIcon name="play" solid size={13} />
            <span>Install Complete, Launch TFT</span>
          </button>
        </section>
      )}

      {launchState.status === 'running' && (
        <section role="status" className="py-4 border-t border-[#0AC8B9]/25 flex items-center gap-3">
          <HugeIcon name="check-circle" solid size={17} className="text-[#0AC8B9] shrink-0" />
          <p className="text-[13px] text-[#ECF1F7]">
            Active in <span className="font-mono text-[#0AC8B9]">{config.avdName}</span>
            <span className="text-[#8E9BAE]">
              {' '}
              · {config.keymapperEnabled ? '1-to-1 Keymapper listening' : 'Keymapper disabled'}
            </span>
          </p>
        </section>
      )}

      {launchState.status === 'error' && (
        <section role="alert" className="py-4 border-t border-[#E05252]/30 flex items-center gap-3">
          <HugeIcon name="alert-circle" solid size={17} className="text-[#E05252] shrink-0" />
          <p className="text-[13px] text-[#E05252] font-mono">{launchState.message}</p>
        </section>
      )}

      {/* Two Compact Status Rows Separated by 1px Hairline Rules */}
      <section aria-label="Runtime status" className="border-t border-white/[0.06] divide-y divide-white/[0.06]">
        <div className="py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <HugeIcon
              name="check-circle"
              solid={sdkProvisioned}
              size={15}
              className={sdkProvisioned ? 'text-[#0AC8B9] shrink-0' : 'text-[#5A6577] shrink-0'}
            />
            <span className="text-[13.5px] text-[#ECF1F7]">Android SDK and AVD</span>
            <InfoTooltip
              title="Android Command Line Tools & Portable OpenJDK 17"
              body={`Zero host dependencies: fetches a portable Eclipse Temurin OpenJDK 17 runtime into ${config.sdkDir}/jdk, downloads Google's Command Line Tools, and installs ${host.systemImagePackage}. ${host.armNote}`}
              placement="bottom"
            />
          </div>
          <span className="text-[12.5px] text-[#8E9BAE] shrink-0">
            {sdkProvisioned ? 'Ready' : 'Auto-provisions on first Play'}
          </span>
        </div>

        <div className="py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <HugeIcon
              name="keyboard"
              solid={config.keymapperEnabled}
              size={15}
              className={
                config.keymapperEnabled ? 'text-[#0AC8B9] shrink-0' : 'text-[#5A6577] shrink-0'
              }
            />
            <span className="text-[13.5px] text-[#ECF1F7]">1-to-1 Keymapper</span>
            <InfoTooltip
              title="Compliant 1-to-1 Input Mapping"
              body="Forwards single key presses directly to window-relative clicks only when the emulator window has focus. Zero macros, OCR, or memory reading."
              placement="bottom"
            />
          </div>
          <span className="text-[12.5px] font-mono text-[#8E9BAE] shrink-0">
            {config.keymapperEnabled
              ? `Active (${config.keybinds.map((k) => k.key).join(', ')})`
              : 'Disabled'}
          </span>
        </div>
      </section>
    </div>
  );
}
