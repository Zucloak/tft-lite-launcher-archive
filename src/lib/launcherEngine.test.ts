import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_CONFIG,
  TFT_PACKAGE_ID,
  buildLaunchSteps,
  computeWindowClickCoords,
  detectHardwareDefaults,
  filterLogs,
  resolveHostTarget,
  sanitizeConfig,
  serializeConfigToml,
} from './launcherEngine';
import { buildZipArchive, computeCrc32 } from './zipBuilder';

test('resolveHostTarget selects arm64-v8a Play Store image and Adoptium OpenJDK 17 URL per platform', () => {
  const macArm = resolveHostTarget('macos-aarch64');
  assert.equal(macArm.systemImagePackage, 'system-images;android-34;google_apis_playstore;arm64-v8a');
  assert.match(macArm.cmdlineToolsUrl, /commandlinetools-mac-\d+_latest\.zip$/);
  assert.equal(
    macArm.adoptiumJreUrl,
    'https://api.adoptium.net/v3/binary/latest/17/ga/mac/aarch64/jre/hotspot/normal/eclipse',
  );

  const macX64 = resolveHostTarget('macos-x86_64');
  assert.equal(
    macX64.adoptiumJreUrl,
    'https://api.adoptium.net/v3/binary/latest/17/ga/mac/x64/jre/hotspot/normal/eclipse',
  );

  const winX64 = resolveHostTarget('windows-x86_64');
  assert.equal(winX64.systemImagePackage, 'system-images;android-34;google_apis_playstore;x86_64');
  assert.match(winX64.cmdlineToolsUrl, /commandlinetools-win-\d+_latest\.zip$/);
  assert.equal(
    winX64.adoptiumJreUrl,
    'https://api.adoptium.net/v3/binary/latest/17/ga/windows/x64/jre/hotspot/normal/eclipse',
  );
  assert.equal(winX64.javaBinRelPath, 'jdk/bin/java.exe');

  const linuxX64 = resolveHostTarget('linux-x86_64');
  assert.equal(linuxX64.systemImagePackage, 'system-images;android-34;google_apis_playstore;x86_64');
  assert.match(linuxX64.cmdlineToolsUrl, /commandlinetools-linux-\d+_latest\.zip$/);
  assert.equal(
    linuxX64.adoptiumJreUrl,
    'https://api.adoptium.net/v3/binary/latest/17/ga/linux/x64/jre/hotspot/normal/eclipse',
  );
  assert.equal(linuxX64.javaBinRelPath, 'jdk/bin/java');
});

test('detectHardwareDefaults clamps CPU cores to 2..=6 and scales RAM safely', () => {
  const lowEnd = detectHardwareDefaults(4, 8);
  assert.equal(lowEnd.cpuCores, 2);
  assert.equal(lowEnd.ramMb, 2048);

  const midRange = detectHardwareDefaults(8, 16);
  assert.equal(midRange.cpuCores, 4);
  assert.equal(midRange.ramMb, 4096);

  const highEnd = detectHardwareDefaults(24, 64);
  assert.equal(highEnd.cpuCores, 6);
  assert.equal(highEnd.ramMb, 4096);
});

test('sanitizeConfig clamps CPU cores, RAM, coordinates, and key labels safely', () => {
  const sanitized = sanitizeConfig({
    ...DEFAULT_CONFIG,
    cpuCores: 16,
    ramMb: 1024,
    avdName: '   ',
    keybinds: [
      { id: 'refresh', action: 'Refresh Shop', key: ' d ', xPct: -12, yPct: 140 },
    ],
  });

  assert.equal(sanitized.cpuCores, 8);
  assert.equal(sanitized.ramMb, 2048);
  assert.equal(sanitized.avdName, 'TFT_Device');
  assert.equal(sanitized.keybinds[0].key, 'D');
  assert.equal(sanitized.keybinds[0].xPct, 0);
  assert.equal(sanitized.keybinds[0].yPct, 100);
});

test('serializeConfigToml produces valid TOML matching Rust serde schema', () => {
  const toml = serializeConfigToml({
    ...DEFAULT_CONFIG,
    cpuCores: 6,
    ramMb: 6144,
    graphicsBackend: 'angle_indirect',
    displayMode: 'fullscreen',
  });
  assert.match(toml, /sdk_dir = "\.\/android-sdk"/);
  assert.match(toml, /avd_name = "TFT_Device"/);
  assert.match(toml, /cpu_cores = 6/);
  assert.match(toml, /ram_mb = 6144/);
  assert.match(toml, /graphics_backend = "angle_indirect"/);
  assert.match(toml, /display_mode = "fullscreen"/);
  assert.match(toml, /\[\[keybinds\]\]/);
  assert.match(toml, /action = "Refresh Shop"/);
});

test('computeWindowClickCoords converts percentage targets into window-relative coordinates', () => {
  const coords = computeWindowClickCoords(
    { x: 100, y: 200, width: 1280, height: 720 },
    { xPct: 12.5, yPct: 91.5 },
  );
  assert.equal(coords.x, 260);
  assert.equal(coords.y, 859);
});

test('buildLaunchSteps handles Windows hybrid GPU hints, 1080p LCD, F11 fullscreen, and direct launch', () => {
  const firstRunSteps = buildLaunchSteps(
    'windows-x86_64',
    { ...DEFAULT_CONFIG, cpuCores: 6, graphicsBackend: 'angle_indirect' },
    false,
    false,
  );
  assert.equal(firstRunSteps[0].stage, 'Fetching portable OpenJDK 17 runtime...');
  assert.ok(firstRunSteps.some((s) => s.logMessage.includes('api.adoptium.net/v3/binary/latest/17/ga/windows/x64/jre/hotspot/normal/eclipse')));
  assert.ok(firstRunSteps.some((s) => s.logMessage.includes('JAVA_HOME=./android-sdk/jdk')));
  assert.ok(firstRunSteps.some((s) => s.logMessage.includes('commandlinetools-win')));
  assert.ok(firstRunSteps.some((s) => s.logMessage.includes('hw.cpu.ncore=6')));
  assert.ok(firstRunSteps.some((s) => s.logMessage.includes('hw.lcd.width=1920, hw.lcd.height=1080, hw.lcd.density=240')));
  assert.ok(firstRunSteps.some((s) => s.logMessage.includes('SHIM_MCCOMPAT=0x800000001')));
  assert.ok(firstRunSteps.some((s) => s.logMessage.includes('-gpu angle_indirect')));
  assert.ok(firstRunSteps.some((s) => s.logMessage.includes('-no-boot-anim -no-snapshot-save')));
  const finalFirstRun = firstRunSteps[firstRunSteps.length - 1];
  assert.equal(finalFirstRun.outcome, 'play_store_required');
  assert.ok(finalFirstRun.logMessage.includes(`market://details?id=${TFT_PACKAGE_ID}`));

  const cachedSteps = buildLaunchSteps(
    'macos-aarch64',
    { ...DEFAULT_CONFIG, displayMode: 'fullscreen' },
    true,
    true,
  );
  assert.ok(!cachedSteps.some((s) => s.logMessage.includes('SHIM_MCCOMPAT')));
  assert.ok(!cachedSteps.some((s) => s.logMessage.includes('GET https://')));
  assert.ok(cachedSteps.some((s) => s.logMessage.includes('Triggered F11 fullscreen')));
  const finalCached = cachedSteps[cachedSteps.length - 1];
  assert.equal(finalCached.outcome, 'game_running');
  assert.ok(finalCached.logMessage.includes('adb shell monkey'));
});

test('filterLogs filters by source and text query', () => {
  const logs = [
    { id: '1', timestamp: '12:00:01', source: 'SDK' as const, level: 'info' as const, message: 'Downloaded tools' },
    { id: '2', timestamp: '12:00:02', source: 'ADB' as const, level: 'warn' as const, message: 'Package missing' },
    { id: '3', timestamp: '12:00:03', source: 'Keymapper' as const, level: 'info' as const, message: 'Dispatched Refresh Shop' },
  ];

  assert.equal(filterLogs(logs, 'ADB', '').length, 1);
  assert.equal(filterLogs(logs, 'All', 'refresh').length, 1);
  assert.equal(filterLogs(logs, 'SDK', 'missing').length, 0);
});

test('buildZipArchive generates a valid PKZIP archive with correct CRC32 and signatures', () => {
  const encoder = new TextEncoder();
  assert.equal(computeCrc32(encoder.encode('123456789')), 0xcbf43926);

  const zipBytes = buildZipArchive([
    { path: 'tft-lite-launcher/Cargo.toml', content: '[package]\nname = "tft-lite-launcher"\n' },
    { path: 'tft-lite-launcher/README.md', content: '# TFT-Lite-Launcher\n' },
  ]);

  const view = new DataView(zipBytes.buffer);
  assert.equal(view.getUint32(0, true), 0x04034b50); // Local header signature
  assert.equal(view.getUint32(zipBytes.length - 22, true), 0x06054b50); // EOCD signature
  assert.equal(view.getUint16(zipBytes.length - 12, true), 2); // 2 entries
});
