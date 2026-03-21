import PouchDB from 'pouchdb'
import PouchDBFind from 'pouchdb-find'
import path from 'path'
import { app } from 'electron'

PouchDB.plugin(PouchDBFind) //This "injects" the search powers into your database instance.without it search is by id only
type TypedDB = PouchDB.Database & {
  find: PouchDB.Database['find']
  // Some versions use this specific type name:
  explain: (query: PouchDB.Find.FindRequest<any>) => Promise<any>
}
// Get the path where Electron stores app data
//app.getPath('userData'): This command asks Electron: "Where am I allowed to save my permanent files on this specific computer?"
const dbPath = path.join(app.getPath('userData'), 'database_pos') //enables it to save files on my pc folder pos_database

// Initialize the database (Node version uses LevelDB on disk)
//this command checks the dbPath. If a database is already there, it opens it. If it’s a fresh install, it creates it.
const db = new PouchDB(dbPath) as TypedDB

//Optimization (The Index)

export const initDB = async () => {
  // All collection
  await db.createIndex({
    index: {
      fields: ['type'],
      name: 'idx-universal-type', // High-level index for all collections
      ddoc: 'idx-universal-type',
    },
  })
  // 1. Product Indexes
  // Index for general retrieval and filtering
  await db.createIndex({
    index: {
      fields: ['type', 'metadata.isDeleted', 'normalizedName'],
      name: 'idx-products-lookup',
      ddoc: 'idx-products-lookup',
    },
  })

  // Index for filtering

  await db.createIndex({
    index: {
      fields: ['type', 'metadata.isDeleted', 'normalizedName'],
      name: 'idx-products-name01',
      ddoc: 'idx-products-name01',
    },
  })
  await db.createIndex({
    index: {
      fields: ['type', 'metadata.isDeleted', 'category'],
      name: 'idx-products-category01',
      ddoc: 'idx-products-category01',
    },
  })

  // 2. category indexes
  await db.createIndex({
    index: {
      fields: ['type', 'metadata.isDeleted', 'normalizedName'],
      name: 'idx-categories-list',
      ddoc: 'idx-categories-list',
    },
  })
  // Index 2: For Duplicate Name Checking cat_list_idx
  // Placing 'name' earlier allows PouchDB to narrow down results faster
  await db.createIndex({
    index: {
      fields: ['type', 'normalizedName', 'metadata.isDeleted'],
      name: 'cat_sort',
      ddoc: 'cat_sort',
    },
  })

  //3. Supplier indexes
  await db.createIndex({
    index: {
      fields: ['type', 'name', 'metadata.isDeleted'],
      name: 'idx-supplier-lookup',
      ddoc: 'idx-supplier-lookup', // Design document name
    },
  })
  //list
  // Index 1: Optimized for Name searching
  await db.createIndex({
    index: {
      fields: ['type', 'metadata.isDeleted', 'nameLower'],
      name: 'idx-supplier-name',
      ddoc: 'idx-supplier-name',
    },
  })

  // Index 2: Optimized for Code searching
  await db.createIndex({
    index: {
      fields: ['type', 'metadata.isDeleted', 'codeLower'],
      name: 'idx-supplier-code',
      ddoc: 'idx-supplier-code',
    },
  })
  //default index for list
  await db.createIndex({
    index: {
      fields: [
        'type', // Must be first
        'metadata.isDeleted', // Must be second
      ],
      name: 'idx-supplier-list',
      ddoc: 'idx-supplier-list',
    },
  })

  // Secondary Index for Code Uniqueness checks
  await db.createIndex({
    index: {
      name: 'idx-supplier-code',
      fields: ['type', 'metadata.isDeleted', 'code'],
    },
  })

  await db.createIndex({
    index: {
      fields: ['type', 'name'],
      name: 'sup-create',
    },
  })
  // 4. expenses
  await db.createIndex({
    index: {
      fields: ['type', 'metadata.isDeleted', 'date'],
      name: 'expense-list-idx',
      ddoc: 'expense-indexes',
    },
  })

  // 3. For Search Functionality
  // Indexing 'orderNumber' and 'customerName' speeds up the $regex search
  await db.createIndex({
    index: { fields: ['type', 'orderNumber'] },
  })
  // Add this to your database initialization
  await db.createIndex({
    index: { fields: ['type', 'fullname', 'metadata.isDeleted'] },
  })

  // orders
  // Index for date-based reporting and sorting
  await db.createIndex({
    index: {
      fields: ['type', 'metadata.isDeleted', 'normCustomer'],
      name: 'idx-customer-nameOrder',
      ddoc: 'idx-customer-nameOrder',
    },
  })
  await db.createIndex({
    index: {
      fields: ['type', 'metadata.isDeleted', 'orderNumber'],
      name: 'idx-order-no',
      ddoc: 'idx-order-no',
    },
  })

  // Index for searching specific order numbers
  await db.createIndex({
    index: {
      fields: ['type', 'metadata.isDeleted', 'date'],
      name: 'idx-order-list',
      ddoc: 'idx-order-list',
    },
  })
  //staff
  // Index for Login (Must be lightning fast)
  await db.createIndex({
    index: {
      fields: ['type', 'pin', 'metadata.isDeleted', 'status'],
      name: 'login-lookup',
      ddoc: 'login-lookup',
    },
  })

  // Index for Management List
  await db.createIndex({
    index: {
      fields: ['type', 'metadata.isDeleted', 'normName'],
      name: 'idx-staff-name',
      ddoc: 'idx-staff-name',
    },
  })
  await db.createIndex({
    index: {
      fields: ['type', 'metadata.isDeleted', 'normUsername'],
      name: 'idx-staff-username',
      ddoc: 'idx-staff-username',
    },
  })

  await db.createIndex({
    index: {
      fields: ['type', 'metadata.isDeleted'],
      name: 'idx-staff-list',
      ddoc: 'idx-staff-list',
    },
  })

  console.log(`POS Database initialized with indexes at: ${dbPath}`)
}
export default db




  // ipcMain.handle('products:list', async (_, filters: any = {}) => {
  //   return handleResponse(async () => {
  //     const { searchTerm, categoryId } = filters
  //     const includeDeleted = !!filters.includeDeleted

  //     // 1. Centralized Selector Generation
      // const baseSelector = {
      //   type: 'product',
      //   ...(categoryId && { categoryId }),
      // }
  //     baseSelector['metadata.isDeleted'] = includeDeleted
  //       ? { $gte: false }
  //       : false

  //     let docs: Product[] = []

  //     // 2. Logic Branch: Search vs. List All
  //     if (searchTerm && searchTerm.trim() !== '') {
  //       const term = searchTerm.trim().toLowerCase()
  //       const rangeEnd = term + '\uffff'

  //       console.log(`🔎 Search Query: "${term}"`)

  //       // Run parallel index searches
  //       const [nameResult, categoryResult] = await Promise.all([
  //         db
  //           .find({
  //             selector: {
  //               ...baseSelector,
  //               normalizedName: { $gte: term, $lte: rangeEnd },
  //             },
  //             sort: ['type', 'metadata.isDeleted', 'normalizedName'],
  //             use_index: 'idx-products-name01',
  //           })
  //           .catch(() => ({ docs: [] })), // Fail-safe

  //         db
  //           .find({
  //             selector: {
  //               ...baseSelector,
  //               category: { $gte: term, $lte: rangeEnd },
  //             },
  //             sort: ['type', 'metadata.isDeleted', 'category'],
  //             use_index: 'idx-products-category01',
  //           })
  //           .catch(() => ({ docs: [] })),
  //       ])

  //       // Deduplicate using a Map
  //       const combined = [...nameResult.docs, ...categoryResult.docs]
  //       const uniqueMap = new Map(combined.map((d: any) => [d._id, d]))
  //       docs = Array.from(uniqueMap.values()) as unknown as Product[]
  //     } else {
  //       // Fetch default list
  //       console.log('ℹ️ Fetching full list.')
  //       const result = await db.find({
  //         selector: baseSelector,
  //         sort: ['type', 'metadata.isDeleted', 'normalizedName'],
  //         use_index: 'idx-products-name',
  //       })
  //       docs = result.docs as unknown as Product[]
  //     }

  //     // 3. Unified Final Sort
  //     // We sort here to ensure consistency regardless of which index was used
  //     return docs.sort(
  //       (a, b) =>
  //         new Date(b.metadata?.createdAt || 0).getTime() -
  //         new Date(a.metadata?.createdAt || 0).getTime()
  //     )
  //   })
  // })