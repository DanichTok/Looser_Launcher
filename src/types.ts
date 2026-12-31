export type AccountType = 'microsoft' | 'offline';

export interface Account {
  id: string;
  type: AccountType;
  username: string;
  uuid: string;
  createdAt: number;
}

export type LoaderId = 'vanilla' | 'fabric' | 'forge' | 'neoforge' | 'quilt';

export type ModSource = 'modrinth' | 'curseforge' | 'local';

export interface InstalledMod {
  id: string;
  slug?: string;
  name: string;
  version: string;
  source: ModSource;
  icon?: string;
  fileName: string;
  enabled: boolean;
  description?: string;
  projectId?: string;
}

export interface Instance {
  id: string;
  name: string;
  version: string;
  loader: LoaderId;
  loaderVersion: string;
  mods: InstalledMod[];
  createdAt: number;
  lastPlayed?: number;
  playTimeMin: number;
  ramMb?: number;
  iconHue?: number;
}

export type ThemeId = 'dark' | 'light' | 'oled' | 'system';

export interface AppSettings {
  ramMb: number;
  javaPath: string;
  gameDir: string;
  language: 'ru' | 'en';
  closeOnLaunch: boolean;
  fullscreen: boolean;
  width: number;
  height: number;
  jvmArgs: string;
  curseforgeKey: string;
  theme: ThemeId;
  syncTheme: boolean;
  advancedRendering: boolean;
  systemWindowFrame: boolean;
  showQuickplay: boolean;
  showFilesTab: boolean;
  showScreenshotsTab: boolean;
  showScreenshotsSidebar: boolean;
  showSkinSelector: boolean;
  quickInstances: number;
  showJumpIn: boolean;
  refocusOnClose: boolean;
  hideRightSidebar: boolean;
  compactMode: boolean;
  showPlayTime: boolean;
  hideNametag: boolean;
  warnUnknownPacks: boolean;
  skipWarnings: boolean;
  discordRpc: boolean;
  telemetry: boolean;
  installId: string;
  java25: string;
  java21: string;
  java17: string;
  java8: string;
  envVars: string;
  preLaunchHook: string;
  wrapperHook: string;
  postExitHook: string;
  syncGameSettings: boolean;
  syncServers: boolean;
  syncResourcePacks: boolean;
  syncCommands: boolean;
  syncHotbars: boolean;
  keepUnusedGb: number;
  maxDownloads: number;
  maxWrites: number;
  sandbox: boolean;
}

export interface Toast {
  id: string;
  text: string;
  type: 'info' | 'ok' | 'err';
}

export interface LaunchState {
  active: boolean;
  instanceId: string | null;
  progress: number;
  stage: string;
  logs: string[];
}
