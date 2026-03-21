import { ipcMain } from 'electron'
import { createProductModel } from '../models/products'
import type { Product } from '../../../shared/types/product'
import db from '..'
import { handleResponse } from '../../../shared/types/constants'

export function registerProductsHandlers() {
  //1 SAVE / UPDATE PRODUCT
  ipcMain.handle('products:save', async (_, productData: Partial<Product>) => {
    console.log('📬 [IPC] received products:save')
    console.log(productData)

    return handleResponse(async () => {
      const trimmedName = productData.name?.trim() || ''
      const normalizedName = trimmedName.toLowerCase()

      if (!normalizedName) throw new Error('Product name is required.')

      // 1. Duplicate Check
      const existingCheck = await db.find({
        selector: {
          type: 'product',
          'metadata.isDeleted': false,
          normalizedName: normalizedName,
        },
        use_index: 'idx-products-lookup',
      })

      const isDuplicate = existingCheck.docs.some(
        (doc: any) => doc._id !== productData._id
      )
      if (isDuplicate)
        throw new Error(`A product with name "${trimmedName}" already exists.`)

      // 3. Document Construction (Update vs Create)
      let finalDoc: Product

      if (productData._id) {
        const existing = await db.get<Product>(productData._id)
        finalDoc = {
          ...existing,
          ...productData,
          name: trimmedName,
          normalizedName,
          _rev: existing._rev,
          metadata: {
            ...existing.metadata,
            updatedAt: new Date().toISOString(),
          },
        }
      } else {
        finalDoc = createProductModel({
          ...productData,
          name: trimmedName,
          normalizedName,
        })
      }

      // 4. Persistence
      const response = await db.put(finalDoc)

      return response
    })
  })

  //2 FILTERED LIST
  
  ipcMain.handle('products:list', async (_, filters: any = {}) => {
    return handleResponse(async () => {
      const { searchTerm, categoryId } = filters
      const includeDeleted = !!filters.includeDeleted

      const baseSelector = {
        type: 'product',
        ...(categoryId && { categoryId }),
      }

      baseSelector['metadata.isDeleted'] = includeDeleted
        ? { $gte: false }
        : false


      let docs: Product[] = []

      if (searchTerm && searchTerm.trim() !== '') {
        const term = searchTerm.trim().toLowerCase()
        const rangeEnd = term + '\uffff'

        const [nameResult, categoryResult] = await Promise.all([
          db
            .find({
              selector: {
                ...baseSelector,
                normalizedName: { $gte: term, $lte: rangeEnd },
              },
              sort: ['type', 'metadata.isDeleted', 'normalizedName'],
              use_index: 'idx-products-name01',
            })
            .catch(() => ({ docs: [] })),
          db
            .find({
              selector: {
                ...baseSelector,
                category: { $gte: term, $lte: rangeEnd },
              },
              sort: ['type', 'metadata.isDeleted', 'category'],
              use_index: 'idx-products-category01',
            })
            .catch(() => ({ docs: [] })),
        ])

        // Deduplicate
        const combined = [...nameResult.docs, ...categoryResult.docs]
        docs = Array.from(
          new Map(combined.map((d) => [d._id, d])).values()
        ) as Product[]
      } else {
        const result = await db.find({
          selector: baseSelector,
          sort: ['type', 'metadata.isDeleted', 'normalizedName'],
          use_index: 'idx-products-name01',
        })
        docs = result.docs as Product[]
      }

      return docs.sort(
        (a, b) =>
          new Date(b.metadata?.createdAt || 0).getTime() -
          new Date(a.metadata?.createdAt || 0).getTime()
      )
    })
  })

  //3 delete
  ipcMain.handle('products:delete-soft', async (_, id: string) => {
    return handleResponse(async () => {
      console.log(`--- 🗑️ SOFT-DELETE START ---`)
      console.log(`📥 Received ID: ${id}`)

      if (!id || typeof id !== 'string') {
        throw new Error(`Invalid ID received: ${id}`)
      }

      const doc = await db.get<Product>(id)
      const now = new Date().toISOString()

      // Safety initialization for metadata
      if (!doc.metadata) {
        doc.metadata = { isDeleted: false, createdAt: now, updatedAt: now }
      }

      // Since this is the 'delete-soft' channel, we ALWAYS set isDeleted to true
      doc.metadata.isDeleted = true
      doc.metadata.updatedAt = now
      doc.status = 'discontinued'

      const response = await db.put(doc)
      console.log(`✅ Product ${id} archived successfully.`)
      console.log(`--- 🏁 SOFT-DELETE END ---`)

      return response
    })
  })

  // 4. RESTORE
  ipcMain.handle('products:restore', async (_, id: string) => {
    return handleResponse(async () => {
      console.log(`--- ♻️ RESTORE START ---`)
      console.log(`📥 Received ID: ${id}`)

      if (!id || typeof id !== 'string') {
        throw new Error(`Invalid ID received: ${id}`)
      }

      const doc = await db.get<Product>(id)
      const now = new Date().toISOString()

      if (!doc.metadata) {
        doc.metadata = { isDeleted: true, createdAt: now, updatedAt: now }
      }

      // Since this is the 'restore' channel, we ALWAYS set isDeleted to false
      doc.metadata.isDeleted = false
      doc.metadata.updatedAt = now
      doc.status = 'active'

      const response = await db.put(doc)
      console.log(`✅ Product ${id} restored successfully.`)
      console.log(`--- 🏁 RESTORE END ---`)

      return response
    })
  })
}
