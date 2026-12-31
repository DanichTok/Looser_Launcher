/// <reference types="vite/client" />

interface LooserDesktop {
  isElectron: boolean;
  minimize: () => void;
  maximize: () => void;
  close: () => void;
  isMaximized: () => Promise<boolean>;
  onMaximizeChange: (cb: (maxed: boolean) => void) => void;
  openExternal: (url: string) => void;
}

interface Window {
  looser?: LooserDesktop;
}
