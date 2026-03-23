
import { ipcMain } from 'electron'
import pkg from 'electron-pos-printer'
const { PosPrinter } = pkg
import type { PosPrintOptions, PosPrintData } from 'electron-pos-printer'
import Store from 'electron-store'

const store = new Store()

// In Accacia POS, we default to 58mm (219px)
const savedPrinterConfig = {
  printerName: '',
  width: '219px',
}



export function getSavedPrinterConfig() {
  
  const config = store.get('printerConfig', savedPrinterConfig) as { printerName: string; width: string }
  console.log('📦 [getSavedPrinterConfig] Retrieved from store:', config)
  return config
}
export function registerPrinterSettingsHandlers() {
  console.log('🟢 [IPC] Registering printer handlers...')

  // =========================
  // GET ALL PRINTERS
  // =========================
  ipcMain.handle('printers:get-all', async (event) => {
    console.log('📨 [IPC] printers:get-all received')

    try {
      const webContents = event.sender

      console.log('🔍 Checking webContents...')
      console.log('   isDestroyed:', webContents.isDestroyed())

      if (webContents.isDestroyed()) {
        throw new Error('WebContents is destroyed')
      }

      const printers = await webContents.getPrintersAsync()

      console.log('🖨️ Available printers:')
      printers.forEach((p, i) => {
        console.log(`   ${i + 1}. ${p.name} `)
      })

      return printers
    } catch (error) {
      console.error('❌ Failed to get printers:', error)
      throw error
    }
  })

  // =========================
  // SAVE SETTINGS
  // =========================
  ipcMain.handle('printers:save-settings', async (_, config) => {
    console.log('📨 [IPC] printers:save-settings received')
    
    try {
      // 2. Save to electron-store
      store.set('printerConfig', config)
      console.log('✅ Printer settings persisted to disk:', config)
      return { success: true }
    } catch (error) {
      console.error('❌ Failed to save printer config:', error)
      return { success: false, error: 'Failed to save configuration' }
    }
  })
  

  // =========================
  // PRINT TEST
  // =========================
  ipcMain.handle('printers:print-test', async (event, options: PosPrintOptions) => {
    console.log('📨 [IPC] printers:print-test received')

    console.log('📥 Raw options from renderer:', options)
    console.log('💾 Saved config:', savedPrinterConfig)

    const finalOptions: PosPrintOptions = {
      ...options,
      preview: false,
      silent: true,
      margin: '0 0 0 0',
      timeOutPerLine: 400,
    }

    console.log('⚙️ Final print options:', finalOptions)

    // Validate printer name
    try {
      const printers = await event.sender.getPrintersAsync()

      const printerExists = printers.some(
        (p) => p.name === finalOptions.printerName
      )

      console.log('🔍 Printer validation:')
      console.log('   Selected:', finalOptions.printerName)
      console.log('   Exists:', printerExists)

      if (!printerExists) {
        console.warn('⚠️ Selected printer NOT found in system printers')
      }
    } catch (err) {
      console.error('❌ Failed to validate printer:', err)
    }

    const testContent: PosPrintData[] = [
      { type: 'text', value: 'TEST PRINT' },
    ]

    console.log('🧾 Print data preview:')
    console.dir(testContent, { depth: null })

    try {
      console.log('🚀 Sending job to printer...')

      await PosPrinter.print(testContent, finalOptions)

      console.log('✅ Print job completed successfully')

      return { success: true }
    } catch (error: any) {
      console.error('💥 Test Print Failed:')
      console.error('   message:', error?.message)
      console.error('   stack:', error?.stack)
      console.error('   full error:', error)

      return { success: false, error: error?.message || 'Unknown error' }
    }
  })
}