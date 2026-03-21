import db from '..'
import type { Supplier } from '../../../shared/types/user'
import { ipcMain } from 'electron'
import { createSupplierModel } from '../models/suppliers'
import { handleResponse } from '../../../shared/types/constants'

// src/main/handlers/supplier_handlers.ts

export function registerSupplierHandlers() {
  // 1. SAVE (CREATE/UPDATE) WITH UNIQUENESS & REVISION CONTROL
  ipcMain.handle(
    'suppliers:create',
    async (_, supplierData: Partial<Supplier>) => {
      console.log('📬 [IPC] received suppliers:create')

      return handleResponse(async () => {
        try {
          let finalDoc: Supplier

          // 1. Normalize for Internal Logic
          const trimmedName = supplierData.name?.trim() || ''
          const nameLower = trimmedName.toLowerCase()
          const codeLower = (supplierData.code?.trim() || '').toLowerCase()

          if (!nameLower) {
            throw new Error('Supplier name is required.')
          }

          // 2. UNIQUENESS CHECK (Updated to use nameLower for better performance)
          console.log(`Step 2: Checking duplicates for: ${nameLower}`)
          const existingWithName = await db.find({
            selector: {
              type: 'supplier',
              nameLower: nameLower, // Direct match is faster than $regex
              'metadata.isDeleted': false,
            },
          })

          const isDuplicate = existingWithName.docs.some(
            (doc) => doc._id !== supplierData._id
          )

          if (isDuplicate) {
            throw new Error(
              `A supplier with the name "${trimmedName}" already exists.`
            )
          }

          // 3. BRANCHING LOGIC
          if (supplierData._id) {
            /** UPDATE FLOW **/
            const existingDoc = await db.get<Supplier>(supplierData._id)

            finalDoc = {
              ...existingDoc,
              ...supplierData,
              name: trimmedName, // Keep original casing for display
              nameLower: nameLower, // SYNC: Ensure search field is updated
              codeLower: codeLower, // SYNC: Ensure search field is updated
              _rev: existingDoc._rev,
              metadata: {
                ...existingDoc.metadata,
                updatedAt: new Date().toISOString(),
              },
            }
          } else {
            /** CREATE FLOW **/
            finalDoc = createSupplierModel({
              ...supplierData,
              name: trimmedName,
              nameLower: nameLower, // SYNC: Set during creation
              codeLower: codeLower, // SYNC: Set during creation
              code: supplierData.code?.trim().toUpperCase(),
            })
          }

          // 4. PERSIST
          console.log(
            'Step 4: Saving document with nameLower:',
            finalDoc.nameLower
          )
          const response = await db.put(finalDoc)
          return { success: true, data: response }
        } catch (error: any) {
          console.error('🔥 [Supplier save Error]:', error.message)
          return { success: false, error: error.message }
        }
      })
    }
  )
  // 2. SEARCH & LIST (Fully Indexed Mango)

  ipcMain.handle('suppliers:list', async (_, filters = {}) => {
    return handleResponse(async () => {
      const { searchTerm, status } = filters
      const includeDeleted = !!filters.includeDeleted

      const baseSelector = {
        type: 'supplier',
        ...(status && { status }),
      }
      if (!includeDeleted) {
        baseSelector['metadata.isDeleted'] = false
      } else {
        // Wide search: both true and false
        // Since boolean values in PouchDB are sorted (false < true),
        // $gte: false includes everything.
        baseSelector['metadata.isDeleted'] = { $gte: false }
      }

      let docs: Supplier[] = []
      // 3. Logic Branch: Search vs. List All
      if (searchTerm && searchTerm.trim() !== '') {
        const term = searchTerm.trim().toLowerCase()
        const rangeEnd = term + '\uffff'

        console.log(`🔎 Search Query: "${term}"`)

        // 1️⃣ Run parallel queries with individual error logging
        const [nameResult, codeResult] = await Promise.all([
          db
            .find({
              selector: {
                ...baseSelector,
                nameLower: { $gte: term, $lte: rangeEnd },
              },
              sort: ['type', 'metadata.isDeleted', 'nameLower'],
              use_index: 'idx-supplier-name',
            })
            .catch(() => ({ docs: [] })), // Fail-safe

          db
            .find({
              selector: {
                ...baseSelector,
                codeLower: { $gte: term, $lte: rangeEnd },
              },
              sort: ['type', 'metadata.isDeleted', 'codeLower'],
              use_index: 'idx-supplier-code',
            })
            .catch(() => ({ docs: [] })), // Fail-safe
        ])

        // 2️⃣ Merge & Deduplicate
        const combined = [...nameResult.docs, ...codeResult.docs]
        const uniqueMap = new Map(combined.map((d: any) => [d._id, d]))
        docs = Array.from(uniqueMap.values()) as unknown as Supplier[]
      } else {
        // Fetch default list
        console.log('ℹ️ Fetching full list.')
        const result = await db.find({
          selector: baseSelector,
          sort: ['type', 'metadata.isDeleted'],
          use_index: 'idx-supplier-list',
        })
        docs = result.docs as unknown as Supplier[]
      }

      // 3️⃣ Manual Sort
      return docs.sort(
        (a, b) =>
          new Date(b.metadata?.createdAt || 0).getTime() -
          new Date(a.metadata?.createdAt || 0).getTime()
      )
    })
  })

  // 3. BULK UPSERT (Standardized for Migrations)
  ipcMain.handle('suppliers:bulk-upsert', async (_, suppliers: Supplier[]) => {
    return handleResponse(async () => {
      const now = new Date().toISOString()
      const docsToSave = suppliers.map((s) => ({
        ...s,
        type: 'supplier' as const,
        metadata: s.metadata || {
          createdAt: now,
          updatedAt: now,
          isDeleted: false,
        },
      }))

      return await db.bulkDocs(docsToSave)
    })
  })

  // 4. SOFT DELETE
  ipcMain.handle('suppliers:delete-soft', async (_, id: string) => {
    return handleResponse(async () => {
      console.log(`--- 🗑️ SOFT-DELETE START ---`)
      console.log(`📥 Received ID: ${id}`)

      if (!id || typeof id !== 'string') {
        throw new Error(`Invalid ID received: ${id}`)
      }

      const doc = await db.get<Supplier>(id)
      const now = new Date().toISOString()

      // Safety initialization for metadata
      if (!doc.metadata) {
        doc.metadata = { isDeleted: false, createdAt: now, updatedAt: now }
      }

      // Since this is the 'delete-soft' channel, we ALWAYS set isDeleted to true
      doc.metadata.isDeleted = true
      doc.metadata.updatedAt = now
      doc.status = 'inactive'

      const response = await db.put(doc)
      console.log(`✅ Supplier ${id} archived successfully.`)
      console.log(`--- 🏁 SOFT-DELETE END ---`)

      return response
    })
  })

  // 5. RESTORE
  ipcMain.handle('suppliers:restore', async (_, id: string) => {
    return handleResponse(async () => {
      console.log(`--- ♻️ RESTORE START ---`)
      console.log(`📥 Received ID: ${id}`)

      if (!id || typeof id !== 'string') {
        throw new Error(`Invalid ID received: ${id}`)
      }

      const doc = await db.get<Supplier>(id)
      const now = new Date().toISOString()

      if (!doc.metadata) {
        doc.metadata = { isDeleted: true, createdAt: now, updatedAt: now }
      }

      // Since this is the 'restore' channel, we ALWAYS set isDeleted to false
      doc.metadata.isDeleted = false
      doc.metadata.updatedAt = now
      doc.status = 'active'

      const response = await db.put(doc)
      console.log(`✅ Supplier ${id} restored successfully.`)
      console.log(`--- 🏁 RESTORE END ---`)

      return response
    })
  })

  ipcMain.handle('suppliers:debug-all', async () => {
    try {
      // This fetches EVERY document regardless of 'type' or filters
      const allDocs = await db.allDocs({ include_docs: true })
      console.log(allDocs)
      return { success: true, data: allDocs.rows.map((r) => r.doc) }
    } catch (err) {
      return { success: false, error: err.message }
    }
  })
}
