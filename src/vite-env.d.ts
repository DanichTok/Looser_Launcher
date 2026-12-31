/// <reference types="vite/client" />

interface LooserDesktop {
  isElectron: boolean;
  minimize: () => void;
  maximize: () => void;
  close: () => void;
  openExternal: (url: string) => void;
}

interface Window {
  looser?: LooserDesktop;
}
