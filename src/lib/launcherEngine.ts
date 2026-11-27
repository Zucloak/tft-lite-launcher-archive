export type HostPlatform =
  | 'windows-x86_64'
  | 'macos-aarch64'
  | 'macos-x86_64'
  | 'linux-x86_64';

export type GraphicsBackend = 'host' | 'angle_indirect' | 'swiftshader_indirect';

export const GRAPHICS_BACKEND_OPTIONS: {
  value: GraphicsBackend;
  label: string;
  shortLabel: string;
  flag: string;
}[] = [
  { value: 'host', label: 'Host / Native GPU', shortLabel: 'Host GPU', flag: '-gpu host' },
  { value: 'angle_indirect', label: 'ANGLE / DirectX 11', shortLabel: 'ANGLE DX11', flag: '-gpu angle_indirect' },
  { value: 'swiftshader_indirect', label: 'SwiftShader', shortLabel: 'SwiftShader', flag: '-gpu swiftshader_indirect' },
];

export type DisplayMode = 'borderless_fullscreen' | 'fullscreen' | 'windowed_1600x900';

export const DISPLAY_MODE_OPTIONS: {
  value: DisplayMode;
  label: string;
}[] = [
  { value: 'borderless_fullscreen', label: 'Borderless Fullscreen' },
  { value: 'fullscreen', label: 'Fullscreen' },
  { value: 'windowed_1600x900', label: 'Windowed 1600x900' },
];

export type LogLevel = 'info' | 'warn' | 'error';

export type LogSource = 'System' | 'SDK' | 'Emulator' | 'ADB' | 'Keymapper' | 'Config';

export interface LogEntry {
  id: string;
  timestamp: string;
  source: LogSource;
  level: LogLevel;
  message: string;
}

export interface KeybindTarget {
  id: string;
  action: string;
  key: string;
  xPct: number;
  yPct: number;
}

export interface HostHardwareDefaults {
  logicalThreads: number;
  totalRamMb: number;
  cpuCores: number;
  ramMb: number;
}

export interface AppConfig {
  sdkDir: string;
  avdName: string;
  cpuCores: number;
  ramMb: number;
  graphicsBackend: GraphicsBackend;
  displayMode: DisplayMode;
  keymapperEnabled: boolean;
  keybinds: KeybindTarget[];
}

export interface HostTargetInfo {
  platform: HostPlatform;
  label: string;
  os: 'windows' | 'macos' | 'linux';
  arch: 'x86_64' | 'aarch64';
  adoptiumJreUrl: string;
  javaBinRelPath: string;
  cmdlineToolsUrl: string;
  systemImagePackage: string;
  configPath: string;
  armNote: string;
}

export interface LaunchStep {
  fraction: number;
  stage: string;
  source: LogSource;
  level: LogLevel;
  logMessage: string;
  delayMs: number;
  outcome?: 'play_store_required' | 'game_running';
}

export const TFT_PACKAGE_ID = 'com.riotgames.league.teamfighttactics';
const CMDLINE_TOOLS_REV = '11076708';

/**
 * Mirrors sysinfo hardware detection in src/config.rs:
 * allocates half of host logical threads (clamped 2..=6) and roughly 25% of
 * total physical RAM in 512 MB increments (clamped 2048..=4096 MB).
 */
export function detectHardwareDefaults(
  logicalThreads: number,
  totalRamGb: number,
): HostHardwareDefaults {
  const safeThreads = Math.max(2, Math.floor(logicalThreads));
  const totalRamMb = Math.max(4096, Math.round(totalRamGb * 1024));
  const cpuCores = Math.min(6, Math.max(2, Math.floor(safeThreads / 2)));
  const quarterMb = Math.floor(totalRamMb / 4 / 512) * 512;
  const ramMb = Math.min(4096, Math.max(2048, quarterMb));

  return {
    logicalThreads: safeThreads,
    totalRamMb,
    cpuCores,
    ramMb,
  };
}

export const DEFAULT_CONFIG: AppConfig = {
  sdkDir: './android-sdk',
  avdName: 'TFT_Device',
  cpuCores: 4,
  ramMb: 4096,
  graphicsBackend: 'host',
  displayMode: 'borderless_fullscreen',
  keymapperEnabled: true,
  keybinds: [
    { id: 'refresh', action: 'Refresh Shop', key: 'D', xPct: 12.5, yPct: 91.5 },
    { id: 'buy_xp', action: 'Buy XP', key: 'F', xPct: 12.5, yPct: 83.0 },
    { id: 'sell_unit', action: 'Sell Unit', key: 'E', xPct: 50.0, yPct: 89.0 },
  ],
};

export function resolveHostTarget(platform: HostPlatform): HostTargetInfo {
  switch (platform) {
    case 'windows-x86_64':
      return {
        platform,
        label: 'Windows (x86_64)',
        os: 'windows',
        arch: 'x86_64',
        adoptiumJreUrl:
          'https://api.adoptium.net/v3/binary/latest/17/ga/windows/x64/jre/hotspot/normal/eclipse',
        javaBinRelPath: 'jdk/bin/java.exe',
        cmdlineToolsUrl: `https://dl.google.com/android/repository/commandlinetools-win-${CMDLINE_TOOLS_REV}_latest.zip`,
        systemImagePackage: 'system-images;android-34;google_apis_playstore;x86_64',
        configPath: '%APPDATA%\\tft-lite-launcher\\config.toml',
        armNote: 'Uses Play Store x86_64 image with Intel libhoudini ARM translation, WHPX, and hybrid GPU routing.',
      };
    case 'macos-aarch64':
      return {
        platform,
        label: 'macOS (Apple Silicon)',
        os: 'macos',
        arch: 'aarch64',
        adoptiumJreUrl:
          'https://api.adoptium.net/v3/binary/latest/17/ga/mac/aarch64/jre/hotspot/normal/eclipse',
        javaBinRelPath: 'jdk/bin/java',
        cmdlineToolsUrl: `https://dl.google.com/android/repository/commandlinetools-mac-${CMDLINE_TOOLS_REV}_latest.zip`,
        systemImagePackage: 'system-images;android-34;google_apis_playstore;arm64-v8a',
        configPath: '~/Library/Application Support/tft-lite-launcher/config.toml',
        armNote: 'Runs native arm64-v8a Google Play image directly on Apple Hypervisor.framework.',
      };
    case 'macos-x86_64':
      return {
        platform,
        label: 'macOS (Intel x86_64)',
        os: 'macos',
        arch: 'x86_64',
        adoptiumJreUrl:
          'https://api.adoptium.net/v3/binary/latest/17/ga/mac/x64/jre/hotspot/normal/eclipse',
        javaBinRelPath: 'jdk/bin/java',
        cmdlineToolsUrl: `https://dl.google.com/android/repository/commandlinetools-mac-${CMDLINE_TOOLS_REV}_latest.zip`,
        systemImagePackage: 'system-images;android-34;google_apis_playstore;x86_64',
        configPath: '~/Library/Application Support/tft-lite-launcher/config.toml',
        armNote: 'Uses Play Store x86_64 image with Intel libhoudini ARM translation.',
      };
    case 'linux-x86_64':
      return {
        platform,
        label: 'Linux (x86_64)',
        os: 'linux',
        arch: 'x86_64',
        adoptiumJreUrl:
          'https://api.adoptium.net/v3/binary/latest/17/ga/linux/x64/jre/hotspot/normal/eclipse',
        javaBinRelPath: 'jdk/bin/java',
        cmdlineToolsUrl: `https://dl.google.com/android/repository/commandlinetools-linux-${CMDLINE_TOOLS_REV}_latest.zip`,
        systemImagePackage: 'system-images;android-34;google_apis_playstore;x86_64',
        configPath: '~/.config/tft-lite-launcher/config.toml',
        armNote: 'Uses Play Store x86_64 image with KVM hardware virtualization and libhoudini.',
      };
  }
}

export function sanitizeConfig(raw: AppConfig): AppConfig {
  const clampedCores = Math.min(8, Math.max(2, Math.round(raw.cpuCores || 4)));
  const clampedRam = Math.min(16384, Math.max(2048, Math.round(raw.ramMb / 512) * 512));
  const avdName = raw.avdName.trim() || 'TFT_Device';
  const sdkDir = raw.sdkDir.trim() || './android-sdk';
  const validBackends: GraphicsBackend[] = ['host', 'angle_indirect', 'swiftshader_indirect'];
  const graphicsBackend: GraphicsBackend = validBackends.includes(raw.graphicsBackend)
    ? raw.graphicsBackend
    : 'host';
  const validDisplayModes: DisplayMode[] = [
    'borderless_fullscreen',
    'fullscreen',
    'windowed_1600x900',
  ];
  const displayMode: DisplayMode = validDisplayModes.includes(raw.displayMode)
    ? raw.displayMode
    : 'borderless_fullscreen';

  const keybinds = raw.keybinds.map((bind) => {
    const cleanedKey = bind.key.trim().toUpperCase().slice(0, 5) || 'D';
    return {
      ...bind,
      key: cleanedKey,
      xPct: Number(Math.min(100, Math.max(0, bind.xPct)).toFixed(1)),
      yPct: Number(Math.min(100, Math.max(0, bind.yPct)).toFixed(1)),
    };
  });

  return {
    ...raw,
    sdkDir,
    avdName,
    cpuCores: clampedCores,
    ramMb: clampedRam,
    graphicsBackend,
    displayMode,
    keybinds,
  };
}

export function serializeConfigToml(config: AppConfig): string {
  const clean = sanitizeConfig(config);
  const escapedDir = clean.sdkDir.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  const lines = [
    `sdk_dir = "${escapedDir}"`,
    `avd_name = "${clean.avdName}"`,
    `cpu_cores = ${clean.cpuCores}`,
    `ram_mb = ${clean.ramMb}`,
    `graphics_backend = "${clean.graphicsBackend}"`,
    `display_mode = "${clean.displayMode}"`,
    `keymapper_enabled = ${clean.keymapperEnabled}`,
    '',
  ];

  for (const bind of clean.keybinds) {
    lines.push('[[keybinds]]');
    lines.push(`action = "${bind.action}"`);
    lines.push(`key = "${bind.key}"`);
    lines.push(`x_pct = ${bind.xPct.toFixed(1)}`);
    lines.push(`y_pct = ${bind.yPct.toFixed(1)}`);
    lines.push('');
  }

  return lines.join('\n').trimEnd() + '\n';
}

export interface WindowBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function computeWindowClickCoords(
  bounds: WindowBounds,
  target: Pick<KeybindTarget, 'xPct' | 'yPct'>,
): { x: number; y: number } {
  const clampedX = Math.min(100, Math.max(0, target.xPct));
  const clampedY = Math.min(100, Math.max(0, target.yPct));
  return {
    x: Math.round(bounds.x + (bounds.width * clampedX) / 100),
    y: Math.round(bounds.y + (bounds.height * clampedY) / 100),
  };
}

export function buildLaunchSteps(
  platform: HostPlatform,
  config: AppConfig,
  sdkProvisioned: boolean,
  tftInstalled: boolean,
): LaunchStep[] {
  const target = resolveHostTarget(platform);
  const steps: LaunchStep[] = [];

  if (!sdkProvisioned) {
    steps.push(
      {
        fraction: 0.08,
        stage: 'Fetching portable OpenJDK 17 runtime...',
        source: 'SDK',
        level: 'info',
        logMessage: `GET ${target.adoptiumJreUrl}`,
        delayMs: 360,
      },
      {
        fraction: 0.18,
        stage: 'Extracting portable OpenJDK 17 runtime',
        source: 'SDK',
        level: 'info',
        logMessage: `Flattened Temurin JRE 17 into ${config.sdkDir}/jdk (verified ${config.sdkDir}/${target.javaBinRelPath})`,
        delayMs: 320,
      },
      {
        fraction: 0.28,
        stage: 'Downloading Android Command Line Tools',
        source: 'SDK',
        level: 'info',
        logMessage: `GET ${target.cmdlineToolsUrl}`,
        delayMs: 360,
      },
      {
        fraction: 0.42,
        stage: 'Accepting official Google Android SDK licenses',
        source: 'SDK',
        level: 'info',
        logMessage: `JAVA_HOME=${config.sdkDir}/jdk PATH=${config.sdkDir}/jdk/bin:... sdkmanager --sdk_root=${config.sdkDir} --licenses (all accepted)`,
        delayMs: 340,
      },
      {
        fraction: 0.62,
        stage: `Installing platform-tools, emulator, and ${target.arch} Play image`,
        source: 'SDK',
        level: 'info',
        logMessage: `sdkmanager platform-tools emulator "${target.systemImagePackage}"`,
        delayMs: 420,
      },
      {
        fraction: 0.78,
        stage: `Creating pixel_tablet AVD (${config.avdName})`,
        source: 'SDK',
        level: 'info',
        logMessage: `JAVA_HOME=${config.sdkDir}/jdk avdmanager create avd --force --name ${config.avdName} --device pixel_tablet (hw.cpu.ncore=${config.cpuCores}, hw.ramSize=${config.ramMb}, hw.lcd.width=1920, hw.lcd.height=1080, hw.lcd.density=240)`,
        delayMs: 360,
      },
    );
  } else {
    steps.push({
      fraction: 0.25,
      stage: 'Verified portable OpenJDK 17, Android SDK, and AVD',
      source: 'SDK',
      level: 'info',
      logMessage: `Verified ${config.sdkDir}/${target.javaBinRelPath}; patched ${config.avdName} config.ini (hw.cpu.ncore=${config.cpuCores}, hw.ramSize=${config.ramMb}, hw.lcd.width=1920, hw.lcd.height=1080, hw.lcd.density=240)`,
      delayMs: 260,
    });
  }

  if (target.os === 'windows') {
    steps.push({
      fraction: 0.82,
      stage: 'Applying Windows hybrid GPU environment hints',
      source: 'Emulator',
      level: 'info',
      logMessage: 'Applied Windows hybrid GPU hints (SHIM_MCCOMPAT=0x800000001, CUDA_VISIBLE_DEVICES=0)',
      delayMs: 220,
    });
  }

  const windowFlag =
    config.displayMode === 'windowed_1600x900' ? ' -window-size 1600,900' : '';

  steps.push(
    {
      fraction: 0.86,
      stage: `Booting ${config.avdName} (${config.cpuCores} cores, ${config.ramMb} MB RAM, -gpu ${config.graphicsBackend})`,
      source: 'Emulator',
      level: 'info',
      logMessage: `emulator -avd ${config.avdName} -gpu ${config.graphicsBackend} -memory ${config.ramMb} -no-boot-anim -no-snapshot-save${windowFlag}`,
      delayMs: 420,
    },
    {
      fraction: 0.91,
      stage: 'Waiting for ADB device transport',
      source: 'ADB',
      level: 'info',
      logMessage: 'adb wait-for-device (emulator-5554 online)',
      delayMs: 360,
    },
    {
      fraction: 0.96,
      stage: 'Polling sys.boot_completed property',
      source: 'ADB',
      level: 'info',
      logMessage: 'adb shell getprop sys.boot_completed returned 1',
      delayMs: 360,
    },
  );

  if (!tftInstalled) {
    steps.push({
      fraction: 1.0,
      stage: 'Play Store opened for first-time TFT installation',
      source: 'ADB',
      level: 'warn',
      logMessage: `Package ${TFT_PACKAGE_ID} missing; invoked am start -a android.intent.action.VIEW -d market://details?id=${TFT_PACKAGE_ID}`,
      delayMs: 300,
      outcome: 'play_store_required',
    });
  } else {
    if (config.displayMode === 'fullscreen') {
      steps.push({
        fraction: 0.98,
        stage: 'Entering 1080p Fullscreen mode',
        source: 'Emulator',
        level: 'info',
        logMessage: 'Triggered F11 fullscreen mode automatically (1920x1080)',
        delayMs: 220,
      });
    }
    steps.push({
      fraction: 1.0,
      stage: 'Teamfight Tactics running',
      source: 'ADB',
      level: 'info',
      logMessage: `adb shell monkey -p ${TFT_PACKAGE_ID} -c android.intent.category.LAUNCHER 1`,
      delayMs: 300,
      outcome: 'game_running',
    });
  }

  return steps;
}

export function filterLogs(
  logs: LogEntry[],
  sourceFilter: 'All' | LogSource,
  query: string,
): LogEntry[] {
  const normalizedQuery = query.trim().toLowerCase();
  return logs.filter((entry) => {
    if (sourceFilter !== 'All' && entry.source !== sourceFilter) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    return (
      entry.message.toLowerCase().includes(normalizedQuery) ||
      entry.source.toLowerCase().includes(normalizedQuery) ||
      entry.timestamp.includes(normalizedQuery)
    );
  });
}

export function formatTimestamp(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}
