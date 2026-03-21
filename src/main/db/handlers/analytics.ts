import { handleResponse } from '../../../shared/types/constants'
import { ipcMain } from 'electron'
import db from '..'

export function registerAnalyticsHandlers() {
  ipcMain.handle('analytics:summary', async () => {
    return handleResponse(async () => {
      const allDocs = await db.allDocs({ limit: 10 })
      console.log('Database total document count:', allDocs.total_rows)
      const [products, expenses, orders] = await Promise.all([
        db.find({
          selector: { type: 'product' },
          use_index: 'idx-universal-type',
        }),
        db.find({
          selector: { type: 'expense' },
          use_index: 'idx-universal-type',
        }),
        db.find({
          selector: { type: 'order' },
          use_index: 'idx-universal-type',
        }),
      ])

      return {
        products: products.docs,
        expenses: expenses.docs,
        orders: orders.docs,
      }
    })
  })
}
