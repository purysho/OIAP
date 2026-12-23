// OAIP desktop shell (Electron main process).
// Security posture: no Node in the renderer, context isolation on, sandbox on,
// no navigation away from the bundled app, no permission grants, no network.
// The renderer is the same static production build as the web app (dist/),
// served from a private oaip://bundle/ scheme so localStorage, relative assets
// (including the PDF font subsets) and scrolling all behave like the web app.

const { app, BrowserWindow, Menu, protocol, session, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

const APP_NAME = 'OAIP';
const SMOKE = process.argv.includes('--smoke');
const RENDERER_DIR = path.resolve(__dirname, '..', 'dist');
const APP_SCHEME = 'oaip';
const APP_HOST = 'bundle';
const APP_URL = `${APP_SCHEME}://${APP_HOST}/index.html`;

// Must run before the app is ready. A standard, secure scheme gives the app a
// real origin ("oaip://bundle") so localStorage works, unlike file:// where
// every window has an opaque origin.
protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_SCHEME,
    privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true }
  }
]);

app.setName(APP_NAME);
app.setAppUserModelId('com.purysho.oaip');

// One window only; a second launch focuses the existing window.
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
}

/** @type {BrowserWindow | null} */
let mainWindow = null;

function parseUrl(url) {
  if (typeof url !== 'string') return null;
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

function isAppUrl(url) {
  const parsed = parseUrl(url);
  return parsed !== null && parsed.protocol === `${APP_SCHEME}:` && parsed.host === APP_HOST;
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  // Embedded worksheet PDF fonts (public/fonts/*.ttf) load through this protocol.
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8'
};

/** Serves the bundled renderer from dist/, refusing anything outside it. */
function registerAppProtocol() {
  protocol.handle(APP_SCHEME, async (request) => {
    const parsed = parseUrl(request.url);
    if (!parsed || parsed.host !== APP_HOST) return new Response('Not found', { status: 404 });
    let relative;
    try {
      relative = decodeURIComponent(parsed.pathname);
    } catch {
      return new Response('Bad request', { status: 400 });
    }
    if (relative === '' || relative === '/') relative = '/index.html';
    const filePath = path.normalize(path.join(RENDERER_DIR, relative));
    if (!filePath.startsWith(RENDERER_DIR + path.sep)) return new Response('Not found', { status: 404 });
    try {
      const data = await fs.promises.readFile(filePath);
      const type = MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
      return new Response(data, { status: 200, headers: { 'content-type': type } });
    } catch {
      return new Response('Not found', { status: 404 });
    }
  });
}

function rendererPreferences() {
  return {
    contextIsolation: true,
    nodeIntegration: false,
    nodeIntegrationInWorker: false,
    nodeIntegrationInSubFrames: false,
    sandbox: true,
    webSecurity: true,
    webviewTag: false,
    allowRunningInsecureContent: false,
    spellcheck: false,
    devTools: !app.isPackaged && !SMOKE,
    // The headless smoke test drives a hidden window; keep its timers live.
    backgroundThrottling: !SMOKE
  };
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1360,
    height: 900,
    minWidth: 380,
    minHeight: 560,
    show: false,
    backgroundColor: '#F7F8FA',
    title: 'OAIP',
    autoHideMenuBar: true,
    webPreferences: rendererPreferences()
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    // Official Oxford / Cambridge links open in the user's own browser.
    if (typeof url === 'string' && url.startsWith('https://')) {
      void shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  win.once('ready-to-show', () => {
    if (SMOKE) win.showInactive();
    else win.show();
  });

  win.on('closed', () => {
    if (win === mainWindow) mainWindow = null;
  });

  return win;
}

function sessionPolicy() {
  // Deny every renderer permission request (camera, microphone, notifications, geolocation...).
  session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => callback(false));
  session.defaultSession.setPermissionCheckHandler(() => false);
  session.defaultSession.setDevicePermissionHandler(() => false);
  // Block any network request the app itself does not need. OAIP is fully local:
  // only the bundled oaip:// pages, devtools and in-memory URLs may load.
  // (The remote Google Fonts stylesheet in index.html is blocked here; the app
  // falls back to its local/system font stack and PDFs use bundled TTF subsets.)
  session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
    const url = details.url;
    const allowed =
      url.startsWith(`${APP_SCHEME}://`) ||
      url.startsWith('devtools://') ||
      url.startsWith('data:') ||
      url.startsWith('blob:');
    callback({ cancel: !allowed });
  });
}

function installMenu() {
  if (process.platform === 'darwin') {
    Menu.setApplicationMenu(
      Menu.buildFromTemplate([
        {
          label: APP_NAME,
          submenu: [
            { role: 'about' },
            { type: 'separator' },
            { role: 'hide' },
            { role: 'hideOthers' },
            { role: 'unhide' },
            { type: 'separator' },
            { role: 'quit' }
          ]
        },
        {
          label: 'Edit',
          submenu: [
            { role: 'undo' },
            { role: 'redo' },
            { type: 'separator' },
            { role: 'cut' },
            { role: 'copy' },
            { role: 'paste' },
            { role: 'selectAll' }
          ]
        },
        { label: 'View', submenu: [{ role: 'togglefullscreen' }] },
        { label: 'Window', submenu: [{ role: 'minimize' }, { role: 'zoom' }, { role: 'close' }] }
      ])
    );
  } else {
    // Minimal menu keeps copy/paste/select-all and fullscreen accelerators without a reload item.
    Menu.setApplicationMenu(
      Menu.buildFromTemplate([
        {
          label: 'Edit',
          submenu: [{ role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }]
        },
        { label: 'View', submenu: [{ role: 'togglefullscreen' }] }
      ])
    );
  }
}

async function runSmoke() {
  // Headless self-check used by desktop-release.yml. Exit 0 only when the
  // packaged app loads the bundled renderer, renders the OAIP shell and can
  // switch to the Educator & Coach Console.
  try {
    if (!fs.existsSync(path.join(RENDERER_DIR, 'index.html'))) {
      throw new Error(`Missing renderer bundle in ${RENDERER_DIR}`);
    }
    const win = createWindow();
    const timeout = setTimeout(() => {
      console.error('SMOKE_FAIL timeout');
      app.exit(1);
    }, 45000);
    await win.loadURL(APP_URL);
    const result = await win.webContents.executeJavaScript(`new Promise((resolve) => {
      const started = Date.now();
      const clickByText = (pattern) => {
        const button = Array.from(document.querySelectorAll('button')).find(
          (b) => pattern.test((b.textContent || '').trim()) && !b.disabled,
        );
        if (button) { button.click(); return true; }
        return false;
      };
      const step = () => {
        const root = document.getElementById('root');
        const text = document.body.innerText || '';
        if (!root || root.childElementCount === 0 || !document.querySelector('.oaip-shell')) {
          if (Date.now() - started > 10000) resolve({ ok: false, stage: 'shell', text: text.slice(0, 200) });
          else setTimeout(step, 150);
          return;
        }
        if (text.includes('Educator & Coach Console')) {
          resolve({ ok: true, stage: 'educator-console', title: document.title });
          return;
        }
        if (Date.now() - started > 30000) {
          resolve({ ok: false, stage: 'educator-timeout', text: text.slice(0, 300) });
          return;
        }
        clickByText(/^Educator \\/ Coach$|^教师 \\/ 顾问$/);
        setTimeout(step, 200);
      };
      step();
    })`);
    clearTimeout(timeout);
    if (result && result.ok) {
      console.log(`SMOKE_OK ${JSON.stringify(result)}`);
      app.exit(0);
    } else {
      console.error(`SMOKE_FAIL ${JSON.stringify(result)}`);
      app.exit(1);
    }
  } catch (error) {
    console.error(`SMOKE_FAIL ${error && error.stack ? error.stack : String(error)}`);
    app.exit(1);
  }
}

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

app.whenReady().then(async () => {
  registerAppProtocol();
  sessionPolicy();
  if (SMOKE) {
    await runSmoke();
    return;
  }
  installMenu();
  mainWindow = createWindow();
  await mainWindow.loadURL(APP_URL);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      mainWindow = createWindow();
      void mainWindow.loadURL(APP_URL);
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// Belt and braces for every web contents: no webviews, no navigation away from
// the bundled app, no popups (external https links go through the window-open
// handler above to the user's browser).
app.on('web-contents-created', (_event, contents) => {
  contents.on('will-attach-webview', (event) => event.preventDefault());
  contents.on('will-navigate', (event, url) => {
    if (!isAppUrl(url)) event.preventDefault();
  });
  contents.on('will-redirect', (event, url) => {
    if (!isAppUrl(url)) event.preventDefault();
  });
  contents.setWindowOpenHandler(() => ({ action: 'deny' }));
});
