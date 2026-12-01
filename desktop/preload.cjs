// The only bridge between the page and the desktop shell: window buttons and menu commands.
const { contextBridge, ipcRenderer } = require('electron');

const ACTIONS = new Set(['close', 'minimize', 'maximize']);
contextBridge.exposeInMainWorld('iconglass', {
  platform: process.platform,
  window: (action) => { if (ACTIONS.has(action)) ipcRenderer.send('window', action); },
  onMenu: (fn) => { ipcRenderer.on('menu', (_e, command) => fn(String(command))); },
  wallpaper: () => ipcRenderer.invoke('wallpaper'),
});
