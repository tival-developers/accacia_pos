import { ipcMain } from 'electron'
import { checkInternet } from './internet'

export function connectivityHandlers() {
  // main/index.ts
  ipcMain.handle('connectivity:check', async () => {
    return await checkInternet()
  })
}
