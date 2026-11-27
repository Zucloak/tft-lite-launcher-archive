import { useCallback, useEffect, useRef, useState } from 'react';
import { HugeIcon } from './components/HugeIcon';
import { LauncherView, type LaunchState } from './components/LauncherView';
import { HotkeysView } from './components/HotkeysView';
import { SettingsView } from './components/SettingsView';
import { LogsView } from './components/LogsView';
import { LogDrawer } from './components/LogDrawer';
import { RustSourceView } from './components/RustSourceView';
import { type IconName } from './data/rustRepoFiles';
import {
  DEFAULT_CONFIG,
  TFT_PACKAGE_ID,
  type AppConfig,
  type HostPlatform,
  type KeybindTarget,
  type LogEntry,
  type LogLevel,
  type LogSource,
  buildLaunchSteps,
  detectHardwareDefaults,
  formatTimestamp,
  resolveHostTarget,
  sanitizeConfig,
} from './lib/launcherEngine';

type NavTab = 'launcher' | 'hotkeys' | 'settings' | 'logs' | 'source';

const STORAGE_KEY = 'tft_lite_launcher_config_v3';

function loadInitialConfig(): AppConfig {
  const threads =
    typeof navigator !== 'undefined' && navigator.hardwareConcurrency
      ? navigator.hardwareConcurrency
      : 8;
  const detected = detectHardwareDefaults(threads, 16);
  const autoDefaults: AppConfig = {
    ...DEFAULT_CONFIG,
    cpuCores: detected.cpuCores,
    ramMb: detected.ramMb,
  };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return autoDefaults;
    const parsed = JSON.parse(raw) as Partial<AppConfig>;
    return sanitizeConfig({
      ...autoDefaults,
      ...parsed,
      keybinds:
        Array.isArray(parsed.keybinds) && parsed.keybinds.length > 0
          ? parsed.keybinds
          : DEFAULT_CONFIG.keybinds,
    });
  } catch {
    return autoDefaults;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('launcher');
  const [platform, setPlatform] = useState<HostPlatform>('windows-x86_64');
  const [config, setConfig] = useState<AppConfig>(loadInitialConfig);
  const [sdkProvisioned, setSdkProvisioned] = useState<boolean>(false);
  const [tftInstalled, setTftInstalled] = useState<boolean>(false);
  const [launchState, setLaunchState] = useState<LaunchState>({ status: 'idle' });
  const [progress, setProgress] = useState<number>(0);
  const [progressStage, setProgressStage] = useState<string>('Ready');
  const [logDrawerOpen, setLogDrawerOpen] = useState<boolean>(false);

  const [logs, setLogs] = useState<LogEntry[]>(() => {
    const host = resolveHostTarget('windows-x86_64');
    return [
      {
        id: 'init-1',
        timestamp: formatTimestamp(),
        source: 'System',
        level: 'info',
        message: `Detected host target: ${host.os} / ${host.arch}`,
      },
      {
        id: 'init-2',
        timestamp: formatTimestamp(),
        source: 'Config',
        level: 'info',
        message: `Loaded configuration from ${host.configPath}`,
      },
    ];
  });

  const mainRef = useRef<HTMLElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const logSeqRef = useRef<number>(3);

  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
  }, [activeTab]);

  const appendLog = useCallback((source: LogSource, level: LogLevel, message: string) => {
    logSeqRef.current += 1;
    const entry: LogEntry = {
      id: `log-${logSeqRef.current}`,
      timestamp: formatTimestamp(),
      source,
      level,
      message,
    };
    setLogs((prev) => [...prev.slice(-400), entry]);
  }, []);

  const clearScheduledTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearScheduledTimers();
  }, [clearScheduledTimers]);

  const persistConfig = useCallback(
    (next: AppConfig, logNote?: string) => {
      const clean = sanitizeConfig(next);
      setConfig(clean);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
      } catch {
        // Ignore storage quota restrictions
      }
      if (logNote) {
        appendLog('Config', 'info', logNote);
      }
    },
    [appendLog],
  );

  const handlePlatformChange = (nextPlatform: HostPlatform) => {
    setPlatform(nextPlatform);
    const host = resolveHostTarget(nextPlatform);
    appendLog(
      'System',
      'info',
      `Switched target profile to ${host.os} / ${host.arch} (${host.systemImagePackage})`,
    );
  };

  const handlePlay = () => {
    clearScheduledTimers();
    setLaunchState({ status: 'provisioning' });
    setProgress(0.04);
    setProgressStage('Starting setup pipeline');
    setLogDrawerOpen(true);

    const steps = buildLaunchSteps(platform, config, sdkProvisioned, tftInstalled);
    let cumulativeMs = 0;

    steps.forEach((step) => {
      cumulativeMs += step.delayMs;
      const timerId = window.setTimeout(() => {
        setProgress(step.fraction);
        setProgressStage(step.stage);
        appendLog(step.source, step.level, step.logMessage);

        if (step.fraction >= 0.78) {
          setSdkProvisioned(true);
        }

        if (step.outcome === 'play_store_required') {
          setLaunchState({ status: 'play_store_required' });
        } else if (step.outcome === 'game_running') {
          setLaunchState({ status: 'running' });
        }
      }, cumulativeMs);

      timersRef.current.push(timerId);
    });
  };

  const handleStop = () => {
    clearScheduledTimers();
    setLaunchState({ status: 'idle' });
    setProgress(0);
    setProgressStage('Ready');
    appendLog('Emulator', 'info', 'Invoked adb emu kill; emulator process terminated');
  };

  const handleCompletePlayStoreInstall = () => {
    setTftInstalled(true);
    setLaunchState({ status: 'running' });
    setProgress(1.0);
    setProgressStage('Teamfight Tactics running');
    appendLog(
      'ADB',
      'info',
      `Verified package:${TFT_PACKAGE_ID}; launched via adb shell monkey -p ${TFT_PACKAGE_ID} -c android.intent.category.LAUNCHER 1`,
    );
    if (config.displayMode === 'fullscreen') {
      appendLog(
        'Emulator',
        'info',
        'Triggered F11 fullscreen hotkey after game launch (1920x1080)',
      );
    }
  };

  const handleDispatchTestClick = useCallback(
    (target: KeybindTarget, coords: { x: number; y: number }) => {
      appendLog(
        'Keymapper',
        'info',
        `Dispatched '${target.action}' (${target.key}) at ${target.xPct.toFixed(1)}%, ${target.yPct.toFixed(1)}% (${coords.x}px, ${coords.y}px)`,
      );
    },
    [appendLog],
  );

  const primaryNav: { id: NavTab; label: string; icon: IconName }[] = [
    { id: 'launcher', label: 'Launcher', icon: 'play' },
    { id: 'hotkeys', label: 'Hotkeys', icon: 'keyboard' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
    { id: 'logs', label: 'Logs', icon: 'terminal' },
  ];

  const sourceActive = activeTab === 'source';

  return (
    <div className="min-h-screen h-screen bg-[#0A0D12] text-[#ECF1F7] flex flex-col md:flex-row overflow-hidden">
      {/* Elevated Minimalist macOS-Style Left Sidebar */}
      <aside className="w-full md:w-[228px] bg-gradient-to-b from-[#0D1118] to-[#080B10] border-b md:border-b-0 md:border-r border-white/[0.06] flex flex-col shrink-0">
        <div className="px-5 pt-5 pb-4">
          <div className="text-[14.5px] font-semibold tracking-tight text-[#ECF1F7] whitespace-nowrap">
            TFT-Lite-Launcher
          </div>
          <div className="text-[11px] text-[#5A6577] mt-0.5 whitespace-nowrap">
            Rust eframe / Android CLI
          </div>
        </div>

        <div className="hidden md:block px-5 pt-2 pb-2">
          <span className="text-[10px] font-medium tracking-[0.12em] uppercase text-[#5A6577] select-none">
            Navigation
          </span>
        </div>

        <nav
          aria-label="Primary navigation"
          className="px-3 pb-3 md:pb-0 flex md:flex-col gap-0.5 overflow-x-auto"
        >
          {primaryNav.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex items-center gap-2.5 pl-3.5 pr-3 py-2 rounded-[6px] text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#C8AA6E]/[0.08] text-[#ECF1F7]'
                    : 'bg-transparent text-[#8E9BAE] hover:text-[#ECF1F7] hover:bg-white/[0.03]'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="hidden md:block absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-full bg-[#C8AA6E]"
                  />
                )}
                <HugeIcon
                  name={item.icon}
                  solid={active}
                  size={16}
                  className={active ? 'text-[#C8AA6E]' : 'text-[#5A6577]'}
                />
                <span>{item.label}</span>
              </button>
            );
          })}

          {/* Mobile inline Rust Source button */}
          <button
            type="button"
            aria-current={sourceActive ? 'page' : undefined}
            onClick={() => setActiveTab('source')}
            className={`md:hidden relative flex items-center gap-2.5 pl-3.5 pr-3 py-2 rounded-[6px] text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              sourceActive
                ? 'bg-[#C8AA6E]/[0.08] text-[#ECF1F7]'
                : 'bg-transparent text-[#8E9BAE] hover:text-[#ECF1F7] hover:bg-white/[0.03]'
            }`}
          >
            <HugeIcon
              name="folder"
              solid={sourceActive}
              size={16}
              className={sourceActive ? 'text-[#C8AA6E]' : 'text-[#5A6577]'}
            />
            <span>Rust Source</span>
          </button>
        </nav>

        {/* Quiet Bottom Utility Footer (Desktop): Rust Source above Show Log Drawer */}
        <div className="hidden md:flex flex-col gap-1 mt-auto px-3 py-3 border-t border-white/[0.06]">
          <button
            type="button"
            aria-current={sourceActive ? 'page' : undefined}
            onClick={() => setActiveTab('source')}
            className={`relative w-full flex items-center gap-2.5 pl-3.5 pr-3 py-1.5 rounded-[6px] text-[12.5px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
              sourceActive
                ? 'bg-[#C8AA6E]/[0.08] text-[#ECF1F7]'
                : 'text-[#8E9BAE] hover:text-[#ECF1F7] hover:bg-white/[0.03]'
            }`}
          >
            {sourceActive && (
              <span
                aria-hidden="true"
                className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-full bg-[#C8AA6E]"
              />
            )}
            <HugeIcon
              name="folder"
              solid={sourceActive}
              size={15}
              className={sourceActive ? 'text-[#C8AA6E]' : 'text-[#5A6577]'}
            />
            <span>Rust Source</span>
          </button>

          <button
            type="button"
            aria-expanded={logDrawerOpen}
            onClick={() => setLogDrawerOpen((prev) => !prev)}
            className="w-full flex items-center gap-2.5 pl-3.5 pr-3 py-1.5 rounded-[6px] text-[12.5px] font-medium text-[#8E9BAE] hover:text-[#ECF1F7] hover:bg-white/[0.03] transition-colors whitespace-nowrap cursor-pointer"
          >
            <HugeIcon
              name="terminal"
              solid={logDrawerOpen}
              size={15}
              className={logDrawerOpen ? 'text-[#0AC8B9]' : 'text-[#5A6577]'}
            />
            <span>{logDrawerOpen ? 'Hide Log Drawer' : 'Show Log Drawer'}</span>
          </button>
        </div>
      </aside>

      {/* Main Flat Obsidian Canvas + Collapsible Bottom Log Drawer */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0 bg-[#0A0D12]">
        <main ref={mainRef} className="flex-1 overflow-y-auto px-6 py-7 md:px-10 md:py-9">
          {activeTab === 'launcher' && (
            <LauncherView
              platform={platform}
              onPlatformChange={handlePlatformChange}
              config={config}
              sdkProvisioned={sdkProvisioned}
              launchState={launchState}
              progress={progress}
              progressStage={progressStage}
              onPlay={handlePlay}
              onStop={handleStop}
              onCompletePlayStoreInstall={handleCompletePlayStoreInstall}
            />
          )}

          {activeTab === 'hotkeys' && (
            <HotkeysView
              config={config}
              onUpdateConfig={persistConfig}
              onResetKeybinds={() =>
                persistConfig(
                  { ...config, keybinds: DEFAULT_CONFIG.keybinds },
                  'Restored default hotkey bindings (D, F, E)',
                )
              }
              onDispatchTestClick={handleDispatchTestClick}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              platform={platform}
              config={config}
              sdkProvisioned={sdkProvisioned}
              tftInstalled={tftInstalled}
              onToggleTftInstalled={setTftInstalled}
              onSaveConfig={(next) =>
                persistConfig(
                  next,
                  `Saved configuration (${next.cpuCores} cores, ${next.ramMb} MB RAM, -gpu ${next.graphicsBackend}, ${next.displayMode})`,
                )
              }
              onResetDefaults={() =>
                persistConfig(DEFAULT_CONFIG, 'Reset configuration to defaults')
              }
              onResetSdkProvisioning={() => {
                setSdkProvisioned(false);
                setTftInstalled(false);
                appendLog('SDK', 'info', 'Reset local SDK provisioning state');
              }}
            />
          )}

          {activeTab === 'logs' && (
            <LogsView logs={logs} onClearLogs={() => setLogs([])} />
          )}

          {activeTab === 'source' && <RustSourceView />}
        </main>

        {activeTab !== 'logs' && (
          <LogDrawer
            open={logDrawerOpen}
            logs={logs}
            onClose={() => setLogDrawerOpen(false)}
            onOpenFullLogs={() => setActiveTab('logs')}
          />
        )}
      </div>
    </div>
  );
}
