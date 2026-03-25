const { app, BrowserWindow, Menu, Tray, screen, globalShortcut } = require('electron');
const path = require('path');

let mainWindow;
let tray;
let isWallpaperMode = false;

function createWindow() {
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width, height } = primaryDisplay.workAreaSize;

  mainWindow = new BrowserWindow({
    width: isWallpaperMode ? width : 1200,
    height: isWallpaperMode ? height : 800,
    x: isWallpaperMode ? 0 : undefined,
    y: isWallpaperMode ? 0 : undefined,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false
    },
    frame: !isWallpaperMode,
    alwaysOnTop: false,
    skipTaskbar: isWallpaperMode,
    resizable: !isWallpaperMode,
    movable: !isWallpaperMode,
    minimizable: !isWallpaperMode,
    maximizable: !isWallpaperMode,
    closable: !isWallpaperMode,
    fullscreen: isWallpaperMode,
    kiosk: false,
    transparent: false,
    show: false,
    titleBarStyle: isWallpaperMode ? 'hidden' : 'default'
  });

  // Set window level for wallpaper mode
  if (isWallpaperMode) {
    mainWindow.setAlwaysOnTop(false);
    // Send window to back (below all other windows)
    if (process.platform === 'darwin') {
      app.dock.hide();
    }
  }

  // Load the app
  const isDev = process.env.NODE_ENV === 'development';
  if (isDev) {
    mainWindow.loadURL('http://localhost:3001');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    
    if (isWallpaperMode) {
      // Move window below all others
      mainWindow.setLevel(-1);
    }
  });

  // Handle window closed
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createTray() {
  // Create tray icon (we'll use a simple icon for now)
  tray = new Tray(path.join(__dirname, 'assets/tray-icon.png'));
  
  const contextMenu = Menu.buildFromTemplate([
    {
      label: isWallpaperMode ? 'Window Mode' : 'Wallpaper Mode',
      click: toggleWallpaperMode
    },
    {
      label: 'Open Controls',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
        }
      }
    },
    { type: 'separator' },
    {
      label: 'Quit Paper Backgrounds',
      click: () => {
        app.quit();
      }
    }
  ]);
  
  tray.setToolTip('Paper Backgrounds - Dynamic Wallpapers');
  tray.setContextMenu(contextMenu);
}

function toggleWallpaperMode() {
  isWallpaperMode = !isWallpaperMode;
  
  if (mainWindow) {
    mainWindow.close();
  }
  
  createWindow();
  
  // Update tray menu
  if (tray) {
    const contextMenu = Menu.buildFromTemplate([
      {
        label: isWallpaperMode ? 'Window Mode' : 'Wallpaper Mode',
        click: toggleWallpaperMode
      },
      {
        label: 'Open Controls',
        click: () => {
          if (mainWindow) {
            mainWindow.show();
            mainWindow.focus();
          }
        }
      },
      { type: 'separator' },
      {
        label: 'Quit Paper Backgrounds',
        click: () => {
          app.quit();
        }
      }
    ]);
    tray.setContextMenu(contextMenu);
  }
}

// App event listeners
app.whenReady().then(() => {
  createWindow();
  createTray();
  
  // Register global shortcuts
  globalShortcut.register('CommandOrControl+Shift+W', toggleWallpaperMode);
  
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  // Keep app running even when all windows are closed (for tray functionality)
  if (process.platform !== 'darwin') {
    // On macOS, keep the app running
  }
});

app.on('will-quit', () => {
  // Unregister all shortcuts
  globalShortcut.unregisterAll();
});

// Hide dock icon when in wallpaper mode
app.on('browser-window-created', (event, window) => {
  if (isWallpaperMode && process.platform === 'darwin') {
    app.dock.hide();
  }
});