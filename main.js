const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

// Constants
const WINDOW_CONFIG = {
  DEFAULT_WIDTH: 1024,
  DEFAULT_HEIGHT: 768,
  TITLE_BAR_HEIGHT: 20,
};

let win;
let shadeState = {
  isShaded: false,
  width: WINDOW_CONFIG.DEFAULT_WIDTH,
  height: WINDOW_CONFIG.DEFAULT_HEIGHT,
};

// Sanitize paths from error messages (privacy)
function sanitizeError(error) {
  let msg = error.message || String(error);
  msg = msg.replace(/C:\\Users\\[^\\]+\\/gi, '[USER]/');
  msg = msg.replace(/\/home\/[^/]+\//gi, '[USER]/');
  msg = msg.replace(/\/Users\/[^/]+\//gi, '[USER]/');
  return msg;
}

function createWindow() {
  win = new BrowserWindow({
    width: WINDOW_CONFIG.DEFAULT_WIDTH,
    height: WINDOW_CONFIG.DEFAULT_HEIGHT,
    frame: false,
    transparent: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  win.loadURL('https://aetherdraw.me');

  // CSP headers
  win.webContents.session.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [
          "default-src 'self' https:; script-src 'self' https: https://cdn.jsdelivr.net https://unpkg.com https://cdnjs.cloudflare.com https://fonts.googleapis.com 'unsafe-inline'; style-src 'self' https: https://fonts.googleapis.com 'unsafe-inline'; connect-src 'self' https:;",
        ],
      },
    });
  });

  // Inject UI after load
  win.webContents.on('did-finish-load', () => {
    injectUI();
  });

  // Setup IPC listeners
  setupIPC();
}

function injectUI() {
  try {
    // Inject CSS
    const cssPath = path.join(__dirname, 'ui.css');
    const cssCode = fs.readFileSync(cssPath, 'utf8');
    const styleScript = `
      const style = document.createElement('style');
      style.textContent = \`${cssCode.replace(/`/g, '\\`')}\`;
      document.head.appendChild(style);
    `;
    win.webContents.executeJavaScript(styleScript);

    // Inject JS
    const jsPath = path.join(__dirname, 'ui.js');
    const jsCode = fs.readFileSync(jsPath, 'utf8');
    win.webContents.executeJavaScript(jsCode);
  } catch (err) {
    const safe = sanitizeError(err);
    console.error('UI injection failed:', safe);
  }
}

function setupIPC() {
  ipcMain.on('close-window', () => {
    win.close();
  });

  ipcMain.on('toggle-always-on-top', () => {
    win.setAlwaysOnTop(!win.isAlwaysOnTop());
  });

  ipcMain.on('toggle-minimize', () => {
    win.minimize();
  });

  ipcMain.on('toggle-shade', () => {
    if (shadeState.isShaded) {
      win.setSize(shadeState.width, shadeState.height);
      shadeState.isShaded = false;
    } else {
      [shadeState.width, shadeState.height] = win.getSize();
      win.setSize(WINDOW_CONFIG.DEFAULT_WIDTH, WINDOW_CONFIG.TITLE_BAR_HEIGHT);
      shadeState.isShaded = true;
    }
  });
}

app.on('ready', createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (win === null) {
    createWindow();
  }
});
