const { app, BrowserWindow, Tray, Menu, ipcMain, nativeImage, screen } = require('electron');
const path = require('path');
const fs = require('fs');

const isMac = process.platform === 'darwin';
let win = null;
let tray = null;

// ---------- persisted window state (position, size, pin, opacity) ----------
const statePath = () => path.join(app.getPath('userData'), 'window-state.json');
const defaults = { width: 340, height: 460, x: undefined, y: undefined, alwaysOnTop: true, opacity: 1 };

function loadState() {
  try { return { ...defaults, ...JSON.parse(fs.readFileSync(statePath(), 'utf8')) }; }
  catch { return { ...defaults }; }
}
function saveState(patch = {}) {
  const s = { ...loadState(), ...patch };
  if (win && !win.isDestroyed()) Object.assign(s, win.getBounds());
  try { fs.writeFileSync(statePath(), JSON.stringify(s)); } catch {}
  return s;
}

// keep the window on a visible display (monitor may have been unplugged)
function visibleBounds(s) {
  if (s.x === undefined || s.y === undefined) return { width: s.width, height: s.height };
  const ok = screen.getAllDisplays().some(d => {
    const a = d.workArea;
    return s.x >= a.x - 50 && s.y >= a.y - 50 && s.x < a.x + a.width - 50 && s.y < a.y + a.height - 50;
  });
  return ok ? { x: s.x, y: s.y, width: s.width, height: s.height } : { width: s.width, height: s.height };
}

function createWindow() {
  const s = loadState();
  win = new BrowserWindow({
    ...visibleBounds(s),
    minWidth: 260,
    minHeight: 160,
    frame: false,
    backgroundColor: '#00000000',
    transparent: isMac,          // mac: real rounded transparent widget
    vibrancy: isMac ? 'hud' : undefined,
    roundedCorners: true,        // Windows 11 rounded frameless corners
    resizable: true,
    maximizable: false,
    fullscreenable: false,
    alwaysOnTop: s.alwaysOnTop,
    show: false,
    title: 'World Clock Widget',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  if (!isMac) win.setBackgroundColor('#1c1f26');
  win.setOpacity(s.opacity);
  if (s.alwaysOnTop) win.setAlwaysOnTop(true, 'floating');
  win.loadFile(path.join(__dirname, 'src', 'index.html'));
  win.once('ready-to-show', () => win.show());

  let t;
  const queueSave = () => { clearTimeout(t); t = setTimeout(() => saveState(), 400); };
  win.on('move', queueSave);
  win.on('resize', queueSave);
  win.on('close', () => saveState());
}

function toggleWindow() {
  if (!win) return createWindow();
  if (win.isVisible() && win.isFocused()) win.hide();
  else { win.show(); win.focus(); }
}

function buildTrayMenu() {
  const s = loadState();
  return Menu.buildFromTemplate([
    { label: '보이기 / 숨기기  Show / Hide', click: toggleWindow },
    { type: 'separator' },
    {
      label: '항상 위에  Always on top', type: 'checkbox', checked: s.alwaysOnTop,
      click: (item) => setPin(item.checked),
    },
    {
      label: '로그인 시 실행  Launch at login', type: 'checkbox',
      checked: app.getLoginItemSettings().openAtLogin,
      click: (item) => app.setLoginItemSettings({ openAtLogin: item.checked }),
    },
    { type: 'separator' },
    { label: '종료  Quit', click: () => { app.isQuitting = true; app.quit(); } },
  ]);
}

function createTray() {
  const file = isMac ? 'trayTemplate.png' : 'tray.png';
  let img = nativeImage.createFromPath(path.join(__dirname, 'build', file));
  if (isMac) img.setTemplateImage(true);
  tray = new Tray(img);
  tray.setToolTip('World Clock Widget');
  tray.setContextMenu(buildTrayMenu());
  if (!isMac) tray.on('click', toggleWindow);
}

function setPin(on) {
  saveState({ alwaysOnTop: on });
  if (win) win.setAlwaysOnTop(on, 'floating');
  if (tray) tray.setContextMenu(buildTrayMenu());
  if (win) win.webContents.send('state', loadState());
}

// ---------- IPC from the widget ----------
ipcMain.handle('get-state', () => ({
  ...loadState(),
  openAtLogin: app.getLoginItemSettings().openAtLogin,
  platform: process.platform,
  version: app.getVersion(),
}));
ipcMain.on('set-pin', (_e, on) => setPin(!!on));
ipcMain.on('set-opacity', (_e, v) => {
  const o = Math.min(1, Math.max(0.3, Number(v) || 1));
  if (win) win.setOpacity(o);
  saveState({ opacity: o });
});
ipcMain.on('set-login', (_e, on) => {
  app.setLoginItemSettings({ openAtLogin: !!on });
  if (tray) tray.setContextMenu(buildTrayMenu());
});
ipcMain.on('hide', () => win && win.hide());
ipcMain.on('minimize', () => win && win.minimize());
ipcMain.on('quit', () => { app.isQuitting = true; app.quit(); });

// ---------- lifecycle ----------
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => { if (win) { win.show(); win.focus(); } });
  app.whenReady().then(() => {
    createWindow();
    createTray();
    app.on('activate', () => { if (!win) createWindow(); else win.show(); });
  });
  app.on('window-all-closed', () => { if (!isMac) app.quit(); });
}
