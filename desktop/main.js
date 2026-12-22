'use strict';
// Electron shell: one window, local files only, no server and no network access.
const { app, BrowserWindow, Menu, dialog, screen, session, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '..');
const INDEX = path.join(ROOT, 'app', 'index.html');
const ICON = path.join(ROOT, 'assets', 'icon.png');
const ROOT_URL = pathToFileURL(ROOT + path.sep).href.toLowerCase();

app.setName('Nihongo N5');
// Old graphics drivers can leave the window empty; this program does not need the graphics card.
app.disableHardwareAcceleration();
// Keep progress in one place, whatever folder the program is started from.
if (!process.argv.some((a) => a.startsWith('--user-data-dir'))) {
  app.setPath('userData', path.join(app.getPath('appData'), 'nihongo-n5'));
}

let win = null;

function fail(title, text) {
  dialog.showErrorBox(title, text);
  app.exit(1);
}

function lockDown(ses) {
  ses.webRequest.onBeforeRequest((details, done) => {
    const ok = /^(file|data|blob|devtools|chrome|chrome-extension):/i.test(details.url);
    done({ cancel: !ok });
  });
  ses.setPermissionRequestHandler((wc, permission, done) => done(false));
}

function createWindow() {
  const area = screen.getPrimaryDisplay().workAreaSize;
  win = new BrowserWindow({
    width: Math.min(1366, area.width),
    height: Math.min(900, area.height),
    minWidth: 380,
    minHeight: 560,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: '#eef2f8',
    title: 'Nihongo N5',
    icon: fs.existsSync(ICON) ? ICON : undefined,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      autoplayPolicy: 'no-user-gesture-required'
    }
  });
  const wc = win.webContents;
  wc.on('will-navigate', (e, url) => {
    if (!url.toLowerCase().startsWith(ROOT_URL)) e.preventDefault();
  });
  // Links on the "About" page open in the user's own browser, never inside the program.
  wc.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  wc.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') win.setFullScreen(!win.isFullScreen());
    if (input.control && (input.key === '=' || input.key === '+')) wc.setZoomLevel(Math.min(wc.getZoomLevel() + 0.5, 3));
    if (input.control && input.key === '-') wc.setZoomLevel(Math.max(wc.getZoomLevel() - 0.5, -2));
    if (input.control && input.key === '0') wc.setZoomLevel(0);
  });
  wc.on('render-process-gone', (e, d) => {
    if (d.reason !== 'clean-exit' && win && !win.isDestroyed()) win.reload();
  });
  win.once('ready-to-show', () => win.show());
  win.on('closed', () => { win = null; });
  win.loadFile(INDEX);
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!win) return;
    if (win.isMinimized()) win.restore();
    win.focus();
  });
  app.whenReady().then(() => {
    if (!fs.existsSync(INDEX)) {
      fail('Nihongo N5', 'app/index.html was not found.\nPlease extract the whole ZIP archive and start the program again.');
      return;
    }
    Menu.setApplicationMenu(null);
    lockDown(session.defaultSession);
    createWindow();
    app.on('activate', () => { if (!win) createWindow(); });
  }).catch((err) => fail('Nihongo N5', String((err && err.stack) || err)));
  app.on('window-all-closed', () => app.quit());
}
