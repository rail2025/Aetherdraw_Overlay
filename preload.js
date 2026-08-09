const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  close: () => ipcRenderer.send('close-window'),
  toggleAlwaysOnTop: () => ipcRenderer.send('toggle-always-on-top'),
  toggleMinimize: () => ipcRenderer.send('toggle-minimize'),
  toggleShade: () => ipcRenderer.send('toggle-shade')
});
