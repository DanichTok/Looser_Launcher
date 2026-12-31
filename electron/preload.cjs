const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('looser', {
  isElectron: true,
  minimize: () => ipcRenderer.send('win:minimize'),
  maximize: () => ipcRenderer.send('win:maximize'),
  close: () => ipcRenderer.send('win:close'),
  isMaximized: () => ipcRenderer.invoke('win:isMaximized'),
  onMaximizeChange: (cb) => {
    ipcRenderer.on('win:maximize-change', (_e, v) => cb(!!v));
  },
  openExternal: (url) => ipcRenderer.send('open-external', url),
  loginMicrosoft: () => ipcRenderer.invoke('auth:microsoft'),
});
