/// <reference types="vite/client" />

interface MsLoginResult {
  ok: boolean;
  name?: string;
  uuid?: string;
  error?: string;
  detail?: string;
}

interface LooserDesktop {
  isElectron: boolean;
  minimize: () => void;
  maximize: () => void;
  close: () => void;
  isMaximized: () => Promise<boolean>;
  onMaximizeChange: (cb: (maxed: boolean) => void) => void;
  openExternal: (url: string) => void;
  loginMicrosoft: () => Promise<MsLoginResult>;
}

interface Window {
  looser?: LooserDesktop;
}
