// src/main/handlers/category_handlers.ts
import db from '..'
import { ipcMain } from 'electron'
import { createCategoryModel } from '../models/categories'
import type { Category } from '../../../shared/types/category'
import { handleResponse } from '../../../shared/types/constants'



export const syncProductsForCategory = async (categoryId: string, newName: string) => {
  const result = await db.find({
    selector: { type: 'product', categoryId: categoryId },
  })

  if (result.docs.length === 0) return

  const updates = result.docs.map((prod: any) => ({
    ...prod,
    category: newName, // Update the actual name!
    metadata: { ...prod.metadata, updatedAt: new Date().toISOString() },
  }))

  await db.bulkDocs(updates)
}



// Bulk update products for a specific category

export function registerCategoryHandlers() {
  ipcMain.handle('categories:save', async (_, data: Partial<Category>) => {
    return handleResponse(async () => {
      if (!data.name) throw new Error('Category name is required');
    
      const trimmedName = data.name.trim();
      const normalizedName = trimmedName.toLowerCase();
      let nameChanged = false; // Initialize here
  
      // Duplicate Check
      const existingNameCheck = await db.find({
        selector: {
          type: 'category',
          normalizedName: normalizedName,
          'metadata.isDeleted': false,
        },
        use_index: 'cat_sort',
      });
  
      const isDuplicate = existingNameCheck.docs.some(
        (doc) => doc._id !== data._id);
      if (isDuplicate) throw new Error(`Category "${data.name}" already exists.`);
  
      let docToSave: Category;
      const now = new Date().toISOString();
  
      // Calculate Level
      let level = 0;
      if (data.parentId ) {
        const parent = await db.get<Category>(data.parentId);
        level = (parent.level || 0) + 1;
      }
  
      if (data._id) {
        const existing = await db.get<Category>(data._id);
        nameChanged = existing.name !== trimmedName;
        docToSave = {
          ...existing,
          ...data,
          name: trimmedName,
          level, // Apply calculated level
          normalizedName,
          metadata: { ...existing.metadata, updatedAt: now }
        };
      } else {
        docToSave = createCategoryModel({
          ...data,
          name: trimmedName,
          level,
          normalizedName,
          // Keep data.name as provided for display casing
        });
      }
      const response = await db.put(docToSave);
      if (nameChanged && data._id) {
        await syncProductsForCategory(data._id, trimmedName);
      }
      return response;
    });
  });
  // ipcMain.handle('categories:save', async (_, data: Partial<Category>) => {
  //   console.log('📬 [IPC] received categories:save')
  //   return handleResponse(async () => {
  //     try {
  //       // 1. FORMAT NAME FOR COMPARISON
  //       if (!data.name) throw new Error('Category name is required')
  //       const trimmedName = data.name.trim() || ''
  //       const normalizedName = trimmedName.toLowerCase()

  //       // 2. DUPLICATE CHECK (Mango Query)
  //       // We search for any non-deleted category with the same name
  //       console.log(`Step 2: Checking duplicates for: ${normalizedName}`)
  //       const existingNameCheck = await db.find({
  //         selector: {
  //           type: 'category',
  //           normalizedName: normalizedName, // Exact match is significantly faster than regex
  //           'metadata.isDeleted': false,
  //         },
  //         use_index: 'cat_sort',
  //       })
  //       // If a match is found, and it's not the document we are currently editing...
  //       const isDuplicate = existingNameCheck.docs.some(
  //         (doc) => doc._id !== data._id
  //       )

  //       if (isDuplicate) {
  //         return {
  //           success: false,
  //           error: `A category named "${normalizedName}" already exists.`,
  //         }
  //       }

  //       // 3. PROCEED WITH SAVE/UPDATE LOGIC
  //       let docToSave: Category
        

  //       if (data._id) {
  //         // UPDATE: Get latest revision to prevent 409 conflicts
  //         const existing = await db.get<Category>(data._id)

  //         // Level management
  //         if (data.parentId && data.parentId !== existing.parentId) {
  //           const parent = await db.get<Category>(data.parentId)
  //           data.level = parent.level + 1
  //         }

  //         docToSave = {
  //           ...existing,
  //           ...data,
  //           normalizedName: normalizedName,
  //           _rev: existing._rev, // Guarantee the correct revision
  //           metadata: {
  //             ...existing.metadata,
  //             updatedAt: new Date().toISOString(),
  //           },
  //         }
          
  //       } else {
  //         // CREATE: New model
  //         if (data.parentId) {
  //           const parent = await db.get<Category>(data.parentId)
  //           data.level = parent.level + 1
  //         }
  //         docToSave = createCategoryModel({
  //           ...data,
  //           name: normalizedName,
  //           normalizedName: normalizedName,
  //         })
  //       }
  //       console.log(
  //         'Step 4: Saving document with normalizedName:',
  //         docToSave.normalizedName
  //       )

  //       const response = await db.put(docToSave)
        
  //       return { success: true, data: response }
  //     } catch (error: any) {
  //       console.error('Category Save Error:', error)
  //       return { success: false, error: error.message }
  //     }
  //   })
  // })

  // list & filter
  ipcMain.handle('categories:list', async (_, filters = {}) => {
    return handleResponse(async () => {
      const searchTerm =
        typeof filters.searchTerm === 'string'
          ? filters.searchTerm.trim().toLowerCase()
          : ''
      const includeDeleted = !!filters.includeDeleted

      // Build base query
      const selector: any = {
        type: 'category',
        'metadata.isDeleted': includeDeleted,
      }

      // If searching, add the range constraint
      if (searchTerm !== '') {
        selector.normalizedName = {
          $gte: searchTerm,
          $lte: searchTerm + '\uffff',
        }
      }

      const result = await db.find({
        selector,
        sort: ['type', 'metadata.isDeleted', 'normalizedName'],
        use_index: 'idx-categories-list',
      })

      // Handle local sorting
      const docs = result.docs.sort(
        (a: any, b: any) => a.level - b.level || a.name.localeCompare(b.name)
      )

      // ✅ FIX: Return ONLY the raw array (the payload).
      // The handleResponse wrapper will automatically put this
      // into the 'data' field of the final object.
      return docs
    })
  })

  //DELETE
  ipcMain.handle('categories:delete-soft', async (_, id) => {
    return handleResponse(async () => {
      const doc = await db.get<Category>(id)
      doc.metadata.isDeleted = true
      doc.metadata.updatedAt = new Date().toISOString()
      doc.status = 'inactive'
      return await db.put(doc)
    })
  })

  //restore
  ipcMain.handle('categories:restore', async (_, id: string) => {
    return handleResponse(async () => {
      console.log(`--- ♻️ RESTORE START ---`)
      console.log(`📥 Received ID: ${id}`)

      if (!id || typeof id !== 'string') {
        throw new Error(`Invalid ID received: ${id}`)
      }

      const doc = await db.get<Category>(id)
      const now = new Date().toISOString()

      if (!doc.metadata) {
        doc.metadata = { isDeleted: true, createdAt: now, updatedAt: now }
      }

      // Since this is the 'restore' channel, we ALWAYS set isDeleted to false
      doc.metadata.isDeleted = false
      doc.metadata.updatedAt = now
      doc.status = 'active'

      const response = await db.put(doc)
      console.log(`✅ Category ${id} restored successfully.`)
      console.log(`--- 🏁 RESTORE END ---`)

      return response
    })
  })
}
