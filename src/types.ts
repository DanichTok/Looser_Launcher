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
}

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
