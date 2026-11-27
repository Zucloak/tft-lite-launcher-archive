import cargoToml from '../../tft-lite-launcher/Cargo.toml?raw';
import mainRs from '../../tft-lite-launcher/src/main.rs?raw';
import themeRs from '../../tft-lite-launcher/src/theme.rs?raw';
import iconsRs from '../../tft-lite-launcher/src/icons.rs?raw';
import configRs from '../../tft-lite-launcher/src/config.rs?raw';
import sdkRs from '../../tft-lite-launcher/src/sdk.rs?raw';
import launcherRs from '../../tft-lite-launcher/src/launcher.rs?raw';
import keymapperRs from '../../tft-lite-launcher/src/keymapper.rs?raw';
import releaseYml from '../../tft-lite-launcher/.github/workflows/release.yml?raw';
import codeownersTxt from '../../tft-lite-launcher/.github/CODEOWNERS?raw';
import securityMd from '../../tft-lite-launcher/SECURITY.md?raw';
import readmeMd from '../../tft-lite-launcher/README.md?raw';
import licenseTxt from '../../tft-lite-launcher/LICENSE?raw';

import playStrokeSvg from '../../tft-lite-launcher/assets/icons/play-stroke.svg?raw';
import playSolidSvg from '../../tft-lite-launcher/assets/icons/play-solid.svg?raw';
import settingsStrokeSvg from '../../tft-lite-launcher/assets/icons/settings-stroke.svg?raw';
import settingsSolidSvg from '../../tft-lite-launcher/assets/icons/settings-solid.svg?raw';
import keyboardStrokeSvg from '../../tft-lite-launcher/assets/icons/keyboard-stroke.svg?raw';
import keyboardSolidSvg from '../../tft-lite-launcher/assets/icons/keyboard-solid.svg?raw';
import terminalStrokeSvg from '../../tft-lite-launcher/assets/icons/terminal-stroke.svg?raw';
import terminalSolidSvg from '../../tft-lite-launcher/assets/icons/terminal-solid.svg?raw';
import checkCircleStrokeSvg from '../../tft-lite-launcher/assets/icons/check-circle-stroke.svg?raw';
import checkCircleSolidSvg from '../../tft-lite-launcher/assets/icons/check-circle-solid.svg?raw';
import alertCircleStrokeSvg from '../../tft-lite-launcher/assets/icons/alert-circle-stroke.svg?raw';
import alertCircleSolidSvg from '../../tft-lite-launcher/assets/icons/alert-circle-solid.svg?raw';
import folderStrokeSvg from '../../tft-lite-launcher/assets/icons/folder-stroke.svg?raw';
import folderSolidSvg from '../../tft-lite-launcher/assets/icons/folder-solid.svg?raw';
import powerStrokeSvg from '../../tft-lite-launcher/assets/icons/power-stroke.svg?raw';
import powerSolidSvg from '../../tft-lite-launcher/assets/icons/power-solid.svg?raw';
import infoCircleStrokeSvg from '../../tft-lite-launcher/assets/icons/information-circle-stroke.svg?raw';
import infoCircleSolidSvg from '../../tft-lite-launcher/assets/icons/information-circle-solid.svg?raw';
import chevronDownStrokeSvg from '../../tft-lite-launcher/assets/icons/chevron-down-stroke.svg?raw';
import chevronDownSolidSvg from '../../tft-lite-launcher/assets/icons/chevron-down-solid.svg?raw';

export type IconName =
  | 'play'
  | 'settings'
  | 'keyboard'
  | 'terminal'
  | 'check-circle'
  | 'alert-circle'
  | 'folder'
  | 'power'
  | 'information-circle'
  | 'chevron-down';

export interface IconAssetPair {
  name: IconName;
  strokeFile: string;
  solidFile: string;
  strokeSvg: string;
  solidSvg: string;
  usage: string;
}

export const HUGEICON_PAIRS: IconAssetPair[] = [
  {
    name: 'play',
    strokeFile: 'assets/icons/play-stroke.svg',
    solidFile: 'assets/icons/play-solid.svg',
    strokeSvg: playStrokeSvg,
    solidSvg: playSolidSvg,
    usage: 'Launcher navigation tab and primary Play TFT button',
  },
  {
    name: 'settings',
    strokeFile: 'assets/icons/settings-stroke.svg',
    solidFile: 'assets/icons/settings-solid.svg',
    strokeSvg: settingsStrokeSvg,
    solidSvg: settingsSolidSvg,
    usage: 'Settings navigation tab and configuration controls',
  },
  {
    name: 'keyboard',
    strokeFile: 'assets/icons/keyboard-stroke.svg',
    solidFile: 'assets/icons/keyboard-solid.svg',
    strokeSvg: keyboardStrokeSvg,
    solidSvg: keyboardSolidSvg,
    usage: 'Hotkeys tab and 1-to-1 Keymapper enabled/disabled state',
  },
  {
    name: 'terminal',
    strokeFile: 'assets/icons/terminal-stroke.svg',
    solidFile: 'assets/icons/terminal-solid.svg',
    strokeSvg: terminalStrokeSvg,
    solidSvg: terminalSolidSvg,
    usage: 'Logs tab and collapsible real-time output drawer',
  },
  {
    name: 'check-circle',
    strokeFile: 'assets/icons/check-circle-stroke.svg',
    solidFile: 'assets/icons/check-circle-solid.svg',
    strokeSvg: checkCircleStrokeSvg,
    solidSvg: checkCircleSolidSvg,
    usage: 'Confirmed SDK, AVD, and runtime readiness indicators',
  },
  {
    name: 'alert-circle',
    strokeFile: 'assets/icons/alert-circle-stroke.svg',
    solidFile: 'assets/icons/alert-circle-solid.svg',
    strokeSvg: alertCircleStrokeSvg,
    solidSvg: alertCircleSolidSvg,
    usage: 'Play Store install guidance banner and error notices',
  },
  {
    name: 'folder',
    strokeFile: 'assets/icons/folder-stroke.svg',
    solidFile: 'assets/icons/folder-solid.svg',
    strokeSvg: folderStrokeSvg,
    solidSvg: folderSolidSvg,
    usage: 'SDK directory path selector and Rust repository files',
  },
  {
    name: 'power',
    strokeFile: 'assets/icons/power-stroke.svg',
    solidFile: 'assets/icons/power-solid.svg',
    strokeSvg: powerStrokeSvg,
    solidSvg: powerSolidSvg,
    usage: 'Stop Emulator process termination action',
  },
  {
    name: 'information-circle',
    strokeFile: 'assets/icons/information-circle-stroke.svg',
    solidFile: 'assets/icons/information-circle-solid.svg',
    strokeSvg: infoCircleStrokeSvg,
    solidSvg: infoCircleSolidSvg,
    usage: 'Progressive disclosure hover tooltips next to technical controls',
  },
  {
    name: 'chevron-down',
    strokeFile: 'assets/icons/chevron-down-stroke.svg',
    solidFile: 'assets/icons/chevron-down-solid.svg',
    strokeSvg: chevronDownStrokeSvg,
    solidSvg: chevronDownSolidSvg,
    usage: 'Borderless matte-glass dropdown triggers and Advanced disclosure toggle',
  },
];

export interface RepoFileEntry {
  path: string;
  category: 'Rust Source' | 'Project Config' | 'CI & Docs' | 'Hugeicons SVG';
  language: 'rust' | 'toml' | 'yaml' | 'markdown' | 'text' | 'xml';
  description: string;
  content: string;
}

export const RUST_REPO_FILES: RepoFileEntry[] = [
  {
    path: 'Cargo.toml',
    category: 'Project Config',
    language: 'toml',
    description: 'Crate manifest with eframe, egui_extras SVG loader, sysinfo, rdev, enigo, reqwest rustls, and zip',
    content: cargoToml,
  },
  {
    path: 'src/main.rs',
    category: 'Rust Source',
    language: 'rust',
    description: 'eframe/egui desktop shell, sidebar navigation, CPU/GPU Settings controls, mpsc event loop, and collapsible log drawer',
    content: mainRs,
  },
  {
    path: 'src/theme.rs',
    category: 'Rust Source',
    language: 'rust',
    description: 'Obsidian (#0B0E14) and muted gold (#C8AA6E) design system with embedded Inter and JetBrains Mono fonts',
    content: themeRs,
  },
  {
    path: 'src/icons.rs',
    category: 'Rust Source',
    language: 'rust',
    description: 'Bundled Hugeicons SVG loader via include_bytes! with dynamic stroke vs solid variant switching',
    content: iconsRs,
  },
  {
    path: 'src/config.rs',
    category: 'Rust Source',
    language: 'rust',
    description: 'sysinfo CPU/RAM auto-detection, GraphicsBackend enum, and OS-standard TOML persistence via dirs::config_dir()',
    content: configRs,
  },
  {
    path: 'src/sdk.rs',
    category: 'Rust Source',
    language: 'rust',
    description: 'OS/CPU detection, Command Line Tools download, sdkmanager, and pixel_tablet AVD config.ini (hw.cpu.ncore, hw.ramSize)',
    content: sdkRs,
  },
  {
    path: 'src/launcher.rs',
    category: 'Rust Source',
    language: 'rust',
    description: 'Background emulator boot with GraphicsBackend flag, Windows hybrid GPU env hints, ADB polling, and direct monkey launch',
    content: launcherRs,
  },
  {
    path: 'src/keymapper.rs',
    category: 'Rust Source',
    language: 'rust',
    description: 'Compliant 1-to-1 global key listener (rdev) with window-focused click dispatch (enigo)',
    content: keymapperRs,
  },
  {
    path: '.github/workflows/release.yml',
    category: 'CI & Docs',
    language: 'yaml',
    description: 'Hardened SHA-pinned cross-platform CI/CD release pipeline with least-privilege permissions and SHA256SUMS.txt',
    content: releaseYml,
  },
  {
    path: '.github/CODEOWNERS',
    category: 'CI & Docs',
    language: 'text',
    description: 'Enforces mandatory maintainer code-owner review on all pull requests',
    content: codeownersTxt,
  },
  {
    path: 'SECURITY.md',
    category: 'CI & Docs',
    language: 'markdown',
    description: 'SHA256SUMS.txt binary verification guide and private vulnerability reporting policy',
    content: securityMd,
  },
  {
    path: 'README.md',
    category: 'CI & Docs',
    language: 'markdown',
    description: 'Architecture reference, portable OpenJDK 17 setup, performance tuning, and Apache 2.0 license',
    content: readmeMd,
  },
  {
    path: 'LICENSE',
    category: 'CI & Docs',
    language: 'text',
    description: 'Apache License, Version 2.0',
    content: licenseTxt,
  },
  ...HUGEICON_PAIRS.flatMap((pair): RepoFileEntry[] => [
    {
      path: pair.strokeFile,
      category: 'Hugeicons SVG',
      language: 'xml',
      description: `Outline variant for ${pair.name} (idle/inactive state)`,
      content: pair.strokeSvg,
    },
    {
      path: pair.solidFile,
      category: 'Hugeicons SVG',
      language: 'xml',
      description: `Filled variant for ${pair.name} (active/confirmed state)`,
      content: pair.solidSvg,
    },
  ]),
];
