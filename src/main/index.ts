import { app, BrowserWindow, ipcMain, shell } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import Database from 'better-sqlite3'

/**
 * 1. DATABASE INITIALIZATION
 * ------------------------------------------------------------------
 * In development, we use the 'resources' folder in the root.
 * In production, we use the 'userData' folder so sales data persists.
 */
const dbPath = is.dev 
  ? join(import.meta.dirname, '../../resources/accacia.db')
  : join(app.getPath('userData'), 'accacia.db')

const db = new Database(dbPath)
db.pragma('journal_mode = WAL') // High performance mode for POS transactions

// Initialize your tables
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    stock INTEGER DEFAULT 0
  )
`)

/**
 * 2. WINDOW MANAGEMENT
 * ------------------------------------------------------------------
 */
function createWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 1024,
    height: 768,
    show: false,
    autoHideMenuBar: true,
    // Note: Path goes up twice from /out/main to reach /resources
    icon: join(import.meta.dirname, '../../resources/icon.png'),
    webPreferences: {
      preload: join(import.meta.dirname, '../preload/index.mjs'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  // Security: Open external links (like manual/help) in system browser
  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for dev server, or local file for production
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(import.meta.dirname, '../renderer/index.html'))
  }
}

/**
 * 3. IPC HANDLERS (The Bridge logic)
 * ------------------------------------------------------------------
 * These are the functions React will call to interact with the OS.
 */
ipcMain.handle('db:get-products', () => {
  return db.prepare('SELECT * FROM products').all()
})

ipcMain.handle('db:add-product', (_, { name, price }) => {
  const stmt = db.prepare('INSERT INTO products (name, price) VALUES (?, ?)')
  return stmt.run(name, price)
})

/**
 * 4. APP LIFECYCLE
 * ------------------------------------------------------------------
 */
app.whenReady().then(() => {
  // Set app ID for Windows notifications
  electronApp.setAppUserModelId('com.accacia.pos')

  // F12 opens devtools automatically in dev mode
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    db.close() // Important: Close SQLite connection cleanly
    app.quit()
  }
})