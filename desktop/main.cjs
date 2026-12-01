// Iconglass Studio desktop shell (Linux now, Windows later).
// Serves the built web app from dist/ over a private app:// scheme, draws its own title bar
// (Icon Composer style, no system frame), and sends File, Edit and View menu commands to the page.
const { app, BrowserWindow, Menu, protocol, ipcMain, shell, net, nativeImage, nativeTheme } = require('electron');
const { execFileSync } = require('node:child_process');
const { fileURLToPath } = require('node:url');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const DIST = path.join(__dirname, '..', 'dist');
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

let win = null;
const send = (command) => win && win.webContents.send('menu', command);

function buildMenu() {
  // The page handles these shortcuts itself (same on web), so the menu only shows them.
  const item = (label, command, accelerator) => ({ label, accelerator, registerAccelerator: false, click: () => send(command) });
  const template = [
    { label: 'File', submenu: [
      item('Open…', 'open-icon', 'CmdOrCtrl+O'),
      item('Save .icon…', 'save-icon', 'CmdOrCtrl+S'),
      { type: 'separator' },
      item('Export PNG', 'export-png', 'CmdOrCtrl+E'),
      item('Export All Appearances', 'export-all', 'CmdOrCtrl+Shift+E'),
      { type: 'separator' },
      { role: 'quit' },
    ] },
    { label: 'Edit', submenu: [
      item('Undo', 'undo', 'CmdOrCtrl+Z'),
      item('Redo', 'redo', 'CmdOrCtrl+Shift+Z'),
      { type: 'separator' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' },
    ] },
    { label: 'View', submenu: [
      item('Show or Hide Sidebar', 'toggle-sidebar', 'CmdOrCtrl+Alt+S'),
      item('Show or Hide Grid', 'toggle-grid', 'CmdOrCtrl+Alt+G'),
      { type: 'separator' },
      item('Zoom In', 'zoom-in', 'CmdOrCtrl+='),
      item('Zoom Out', 'zoom-out', 'CmdOrCtrl+-'),
      item('Actual Size', 'zoom-actual', 'CmdOrCtrl+0'),
      { type: 'separator' }, { role: 'togglefullscreen' },
      ...(app.isPackaged ? [] : [{ role: 'toggleDevTools' }]),
    ] },
    { label: 'Help', submenu: [
      { label: 'Apple Human Interface Guidelines: App Icons', click: () => shell.openExternal('https://developer.apple.com/design/human-interface-guidelines/app-icons') },
    ] },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1100, minHeight: 680,
    frame: false,
    backgroundColor: '#e9e8e6',
    title: 'Iconglass Studio',
    icon: path.join(DIST, 'icon-512.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  win.loadURL('app://studio/index.html');
  // Self-test: ICONGLASS_SHOT=/path/out.png captures the window after load, then quits.
  if (process.env.ICONGLASS_SHOT) {
    win.webContents.once('did-finish-load', () => setTimeout(async () => {
      const info = await win.webContents.executeJavaScript('JSON.stringify({ bridge: !!window.iconglass, gl: !!document.querySelector("canvas") })');
      require('node:fs').writeFileSync(process.env.ICONGLASS_SHOT, (await win.webContents.capturePage()).toPNG());
      console.log('SHOT', info);
      app.quit();
    }, 5000));
  }
  // Links leave the app for the system browser.
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });
}

app.whenReady().then(() => {
  protocol.handle('app', (req) => {
    const { pathname } = new URL(req.url);
    const file = path.normalize(path.join(DIST, decodeURIComponent(pathname)));
    if (!file.startsWith(DIST)) return new Response('Not found', { status: 404 });
    return net.fetch(pathToFileURL(file).toString());
  });
  ipcMain.on('window', (_e, action) => {
    if (!win) return;
    if (action === 'close') win.close();
    else if (action === 'minimize') win.minimize();
    else if (action === 'maximize') win.isMaximized() ? win.unmaximize() : win.maximize();
  });
  // The desktop wallpaper, for the canvas backdrop (Icon Composer shows the Mac's own wallpaper).
  // GNOME: picture-uri or picture-uri-dark from gsettings. Sent as a 2560 px JPEG so the page stays light.
  ipcMain.handle('wallpaper', () => {
    try {
      const dark = nativeTheme.shouldUseDarkColors;
      const key = dark ? 'picture-uri-dark' : 'picture-uri';
      const uri = execFileSync('gsettings', ['get', 'org.gnome.desktop.background', key], { encoding: 'utf8', timeout: 2000 }).trim().replace(/^'|'$/g, '');
      if (!uri.startsWith('file://')) return null;
      const img = nativeImage.createFromPath(fileURLToPath(uri));
      if (img.isEmpty()) return null;
      const { width } = img.getSize();
      return 'data:image/jpeg;base64,' + (width > 2560 ? img.resize({ width: 2560, quality: 'best' }) : img).toJPEG(88).toString('base64');
    } catch { return null; }
  });
  buildMenu();
  createWindow();
});
app.on('window-all-closed', () => app.quit());
