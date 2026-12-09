const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('widget', {
  getState: () => ipcRenderer.invoke('get-state'),
  setPin: (on) => ipcRenderer.send('set-pin', on),
  setOpacity: (v) => ipcRenderer.send('set-opacity', v),
  setLogin: (on) => ipcRenderer.send('set-login', on),
  hide: () => ipcRenderer.send('hide'),
  minimize: () => ipcRenderer.send('minimize'),
  quit: () => ipcRenderer.send('quit'),
  onState: (cb) => ipcRenderer.on('state', (_e, s) => cb(s)),
});
