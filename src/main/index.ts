import { app, BrowserWindow, shell } from 'electron'
import { join, resolve } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { registerProductsHandlers } from './db/handlers/products_handlers'
import { setupImageHandlers } from './db/handlers/image_upload'
//import { setupSync } from './db/sync'
import { registerOrdersHandlers } from './db/handlers/orders_handlers'
import { registerUsersHandlers } from './db/handlers/users_handlers'
import { registerSupplierHandlers } from './db/handlers/suppliers_handlers'
import { registerCategoryHandlers } from './db/handlers/categories_handlers'
import { registerCustomerHandlers } from './db/handlers/customer_handlers'
import { initDB } from './db'
import { registerExpenseHandlers } from './db/handlers/expenses_handler'
import { registerAnalyticsHandlers } from './db/handlers/analytics'
import { registerPrinterSettingsHandlers } from './hardware/thermal'
import { seedDefaultAdmin } from './db/handlers/rootAdmin'
import { connectivityHandlers } from './hardware/connection_handler'
import { registerLicensingHandlers } from './api/license'
//import { store } from './store'

/* ------------------------------------------------------------------ */
/* ENV VALIDATION */
/* ------------------------------------------------------------------ */


// implement later
// const COUCHDB_URL = store.get('couchdbUrl')

// if (!COUCHDB_URL) {
//   throw new Error('❌ CouchDB URL not configured')
// }

/* ------------------------------------------------------------------ */
/* WINDOW REGISTRY (Multi-window ready) */
/* ------------------------------------------------------------------ */

const windows = new Set<BrowserWindow>()

function registerWindow(window: BrowserWindow) {
  windows.add(window)
  window.on('closed', () => windows.delete(window))
}

/* ------------------------------------------------------------------ */
/* WINDOW FACTORY */
/* ------------------------------------------------------------------ */

function createMainWindow(): BrowserWindow {
  const window = new BrowserWindow({
    width: 1024,
    height: 768,
    minWidth: 800,
    minHeight: 600,
    show: false,
    autoHideMenuBar: true,
    icon: join(import.meta.dirname, '../../resources/icon.png'),
    webPreferences: {
      preload: resolve(import.meta.dirname, '../preload/index.mjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false, // required for current preload IPC pattern
    },
  })

  registerWindow(window)

  window.once('ready-to-show', () => {
    window.show()
  })

  window.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  if (is.dev && process.env.ELECTRON_RENDERER_URL) {
    window.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    window.loadFile(join(import.meta.dirname, '../renderer/index.html'))
  }

  return window
}

/* ------------------------------------------------------------------ */
/* APP BOOTSTRAP */
/* ------------------------------------------------------------------ */

async function bootstrapApp(): Promise<void> {
  try {
    electronApp.setAppUserModelId('com.accacia.pos')

    // 1. Core services
    await initDB()
    seedDefaultAdmin()

    // 2. IPC handlers
    registerProductsHandlers()
    setupImageHandlers()
    registerCategoryHandlers()
    registerOrdersHandlers()
    registerUsersHandlers()
    registerSupplierHandlers()
    registerCustomerHandlers()
    registerExpenseHandlers()
    registerAnalyticsHandlers()
    registerPrinterSettingsHandlers()
    connectivityHandlers()
    registerLicensingHandlers()

    // 3. Create initial window
    createMainWindow()

    // 4. Background sync (broadcast to ALL windows)
    // setupSync({
    //   send: (channel: string, payload: unknown) => {
    //     for (const window of windows) {
    //       if (!window.isDestroyed()) {
    //         window.webContents.send(channel, payload)
    //       }
    //     }
    //   },
    // })

    // 5. Dev shortcuts
    app.on('browser-window-created', (_, window) => {
      optimizer.watchWindowShortcuts(window)
    })
  } catch (error) {
    console.error('❌ Fatal startup error:', error)
    app.quit()
  }
}

/* ------------------------------------------------------------------ */
/* LIFECYCLE */
/* ------------------------------------------------------------------ */

app.whenReady().then(bootstrapApp)

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createMainWindow()
  }
})

/* ------------------------------------------------------------------ */
/* LOGOUT ON QUIT */
/* ------------------------------------------------------------------ */

// app.on('will-quit', () => {
//   // Clear storage for the default session
//   session.defaultSession
//     .clearStorageData({
//       storages: ['cookies', 'localstorage', 'indexdb', 'cachestorage'],
//     })
//     .then(() => {
//       console.log('Successfully cleared session data on quit')
//     })
//     .catch((err) => {
//       console.error('Failed to clear session data:', err)
//     })
// })
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
