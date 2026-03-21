import db from '..'
import { ipcMain } from 'electron'
import { createOrderModel } from '../models/orders'
import type { Order } from '../../../shared/types/order'
//import type { Customer } from '../../../shared/types/user'
import type { Product } from '../../../shared/types/product'
import {
  handleOrderResponse,
  handleResponse,
} from '../../../shared/types/constants'
import pkg from 'electron-pos-printer'
const { PosPrinter } = pkg
import type { PosPrintData } from 'electron-pos-printer'
import { getSavedPrinterConfig } from '../../hardware/thermal'

export function registerOrdersHandlers() {
  // 1. SAVE ORDER + ATOMIC STOCK REDUCTION
  ipcMain.handle('orders:save', async (_, orderData: Partial<Order>) => {
    console.log('📬 [IPC] received orders:save')

    return handleOrderResponse(async () => {
      const order = await createOrderModel(orderData)

      // STEP 1: Validate stock before writing anything
      for (const item of order.items) {
        const product = await db.get<Product>(item.productId)

        if ((product.stockQuantity || 0) < item.quantity) {
          throw new Error(
            `Insufficient stock for ${product.name}. Available: ${product.stockQuantity}`
          )
        }
      }

      // STEP 2: Save Order
      const result = await db.put(order)

      // STEP 3: Update stock sequentially with retry protection
      for (const item of order.items) {
        let updated = false
        let retries = 0

        while (!updated && retries < 3) {
          try {
            const product = await db.get<Product>(item.productId)

            const newQuantity = product.stockQuantity - item.quantity

            await db.put({
              ...product,
              stockQuantity: newQuantity,
              metadata: {
                ...product.metadata,
                updatedAt: new Date().toISOString(),
              },
            })

            updated = true
          } catch (error: any) {
            if (error.status === 409) {
              retries++
            } else {
              throw error
            }
          }
        }

        if (!updated) {
          throw new Error(
            `Failed to update stock for product ${item.productId}`
          )
        }
      }
      return {
        order: {
          ...order,
          _rev: result.rev,
        },
        orderId: result.id,
        rev: result.rev,
      }
      //return { success: true, id: result.id };
    })
  })

  // 3. FILTERED LIST (Standardized)
  // ipcMain.handle('orders:get-filtered', async (_, filters = {}) => {
  //   return handleResponse(async () => {
  //     const { searchTerm, _id, startDate, endDate, status } = filters
  //     const includeDeleted = !!filters.includeDeleted
  //     const baseSelector = {
  //       type: 'order', // Ensure this matches your document type
  //       ...(_id && { _id }),
  //       ...(status && { status }),
  //     }
  //     if (!includeDeleted) {
  //       baseSelector['metadata.isDeleted'] = false
  //     } else {
  //       // Wide search: both true and false
  //       // Since boolean values in PouchDB are sorted (false < true),
  //       // $gte: false includes everything.
  //       baseSelector['metadata.isDeleted'] = { $gte: false }
  //     }
  //     // 2. Handle Date Range
  //     if (startDate && endDate) {
  //       baseSelector.date = { $gte: startDate, $lte: endDate }
  //     }

  //     let docs: Order[] = []

  //     // 3. Logic Branch: Search vs. List All
  //     if (searchTerm && searchTerm.trim() !== '') {
  //       const term = searchTerm.trim().toLowerCase()
  //       const rangeEnd = term + '\uffff'

  //       console.log(`🔎 Search Query: "${term}"`)

  //       // Run parallel index searches
  //       const [nameResult, orderResult] = await Promise.all([
  //         //filter based on customer name
  //         db
  //           .find({
  //             selector: {
  //               ...baseSelector,
  //               normCustomer: { $gte: term, $lte: rangeEnd },
  //             },
  //             sort: ['type', 'metadata.isDeleted', 'normCustomer'],
  //             use_index: 'idx-customer-nameOrder',
  //           })
  //           .catch(() => ({ docs: [] })), // Fail-safe

  //         db
  //           //filter based on order no
  //           .find({
  //             selector: {
  //               ...baseSelector,
  //               order: { $gte: term, $lte: rangeEnd },
  //             },
  //             sort: ['type', 'metadata.isDeleted', 'orderNumber'],
  //             use_index: 'idx-order-no',
  //           })
  //           .catch(() => ({ docs: [] })),
  //       ])

  //       // Deduplicate using a Map
  //       const combined = [...nameResult.docs, ...orderResult.docs]
  //       const uniqueMap = new Map(combined.map((d: any) => [d._id, d]))
  //       docs = Array.from(uniqueMap.values()) as unknown as Order[]
  //     } else {
  //       // Fetch default list
  //       console.log('ℹ️ Fetching full list.')
  //       const result = await db.find({
  //         selector: baseSelector,
  //         sort: ['type', 'metadata.isDeleted', 'date'],
  //         use_index: 'idx-order-list',
  //       })
  //       docs = result.docs as unknown as Order[]
  //     }

  //     return docs.sort(
  //       (a, b) =>
  //         new Date(b.metadata?.createdAt || 0).getTime() -
  //         new Date(a.metadata?.createdAt || 0).getTime()
  //     )
  //   })
  // })
  ipcMain.handle('orders:get-filtered', async (_, filters = {}) => {
    return handleResponse(async () => {
      const { searchTerm, _id, startDate, endDate, status } = filters
      const includeDeleted = !!filters.includeDeleted

      const baseSelector: any = {
        type: 'order',
        ...(_id && { _id }),
        ...(status && { status }),
      }

      // 🧹 Deleted filter
      if (!includeDeleted) {
        baseSelector['metadata.isDeleted'] = false
      } else {
        baseSelector['metadata.isDeleted'] = { $gte: false }
      }

      // 📅 Date filter (supports partial)
      if (startDate || endDate) {
        baseSelector.date = {
          ...(startDate && { $gte: startDate }),
          ...(endDate && { $lte: endDate }),
        }
      }

      let docs: Order[] = []

      // 🔎 SEARCH MODE
      if (searchTerm && searchTerm.trim() !== '') {
        const rawTerm = searchTerm.trim()
        const lowerTerm = rawTerm.toLowerCase()
        const upperTerm = rawTerm.toUpperCase()

        const nameRangeEnd = lowerTerm + '\uffff'
        const orderRangeEnd = upperTerm + '\uffff'

        const digits = rawTerm.replace(/\D/g, '')

        console.log(`🔎 Search: "${rawTerm}" | digits: ${digits}`)

        const queries: Promise<any>[] = []

        // 👤 1. Customer name search (indexed)
        queries.push(
          db
            .find({
              selector: {
                ...baseSelector,
                normCustomer: { $gte: lowerTerm, $lte: nameRangeEnd },
              },
              sort: ['type', 'metadata.isDeleted', 'normCustomer'],
              use_index: 'idx-customer-nameOrder',
            })
            .catch(() => ({ docs: [] }))
        )

        // 🔤 2. Order prefix search (indexed)
        queries.push(
          db
            .find({
              selector: {
                ...baseSelector,
                orderNumber: {
                  $gte: upperTerm,
                  $lte: orderRangeEnd,
                },
              },
              sort: ['type', 'metadata.isDeleted', 'orderNumber'],
              use_index: 'idx-order-no',
            })
            .catch(() => ({ docs: [] }))
        )

        // 🔢 3. Numeric "contains" search (fallback, NOT indexed)
        if (digits) {
          const allOrders = await db
            .find({
              selector: {
                ...baseSelector,
                orderNumber: {
                  $gte: 'ORD-00000',
                  $lte: 'ORD-99999',
                },
              },
              use_index: 'idx-order-no',
            })
            .catch(() => ({ docs: [] }))

          const filtered = allOrders.docs.filter((d: any) =>
            d.orderNumber.includes(digits)
          )

          queries.push(Promise.resolve({ docs: filtered }))
        }

        const results = await Promise.all(queries)

        // 🧠 Deduplicate
        const combined = results.flatMap((r) => r.docs)
        const uniqueMap = new Map(combined.map((d: any) => [d._id, d]))
        docs = Array.from(uniqueMap.values()) as Order[]
      } else {
        // 📋 DEFAULT LIST
        console.log('ℹ️ Fetching full list.')

        const result = await db.find({
          selector: baseSelector,
          sort: ['type', 'metadata.isDeleted', 'date'],
          use_index: 'idx-order-list',
        })

        docs = result.docs as Order[]
      }

      // ⏱ Final sort (latest first)
      return docs.sort(
        (a, b) =>
          new Date(b.metadata?.createdAt || 0).getTime() -
          new Date(a.metadata?.createdAt || 0).getTime()
      )
    })
  })

  // 4. PRINT RECEIPT
  ipcMain.handle('orders:print-receipt', async (_, order: Order) => {
    console.log('📃 Printing receipt...', order)
    const savedConfig = getSavedPrinterConfig()
    // These settings align with the 58mm (219px) option in your settings UI
    const options = {
      preview: false,
      width: savedConfig.width || '219px',
      margin: '0 0 0 0',
      printerName: savedConfig.printerName || 'XP-58',
      silent: true,
      boolean: true,
    }

    const content: PosPrintData[] = [
      // Header Section
      {
        type: 'text',
        value: 'CASH RECEIPT',
        style: { textAlign: 'center', fontWeight: '700' },
      },
      {
        type: 'text',
        value: 'Shop Name:',
        style: { textAlign: 'center', fontSize: '10px' },
      },
      {
        type: 'text',
        value: 'ACCACIA POS',
        style: { textAlign: 'center', fontWeight: '700', fontSize: '14px' },
      },
      { type: 'text', value: '--------------------------------' },

      // Metadata Section
      {
        type: 'text',
        value: `Date: ${order.date}`,
        style: { fontSize: '12px' },
      },
      { type: 'text', value: `Served by: Admin`, style: { fontSize: '12px' } },
      {
        type: 'text',
        value: `Order Type: In-House`,
        style: { fontSize: '12px' },
      },
      {
        type: 'text',
        value: `Customer: ${order.customerName || 'N/A'}`,
        style: { fontSize: '12px' },
      },
      { type: 'text', value: '--------------------------------' },

      // Description & Items
      {
        type: 'table',
        tableHeader: ['Description', 'Amount'],
        tableBody: order.items.map((item) => [
          `${item.name} x${item.quantity}`,
          `Ksh ${item.subtotal.toFixed(2)}`,
        ]),
        tableHeaderStyle: { fontSize: '11px', fontWeight: '700' },
        tableBodyStyle: { fontSize: '11px' },
      },
      { type: 'text', value: '--------------------------------' },

      // Financials Section
      {
        type: 'table',
        style: { border: 'none' },
        tableBody: [
          ['Total:', `Ksh ${order.totalAmount.toFixed(2)}`],
          ['Paid:', `Ksh ${order.paidAmount.toFixed(2)}`],
          ['Balance:', `Ksh ${order.change.toFixed(2)}`],
          ['Payment:', order.payments[0]?.method.toUpperCase() || 'N/A'],
        ],
        tableBodyStyle: { fontSize: '12px', fontWeight: '700' },
      },

      // Footer & ID
      {
        type: 'text',
        value: '--------------------------------',
        style: { marginTop: '10px' },
      },
      {
        type: 'text',
        value: `#${order.orderNumber}#`,
        style: { textAlign: 'center', fontWeight: '700' },
      },

      // Barcode Implementation
      {
        type: 'barCode',
        value: order._id,
        width: '1px',
        height: '40px',
        displayValue: false,
        position: 'center',
      },

      {
        type: 'text',
        value: 'Goods once sold are not accepted',
        style: { textAlign: 'center', fontSize: '10px' },
      },
      {
        type: 'text',
        value: 'Thank you for shopping with us!',
        style: { textAlign: 'center', fontSize: '10px' },
      },
    ]

    try {
      await PosPrinter.print(content, options)
      return { success: true }
    } catch (error: any) {
      console.log('Error printing receipt:', error.message)
      return { success: false, error: error.message }
    }
  })

  // delete
  ipcMain.handle('orders:delete-soft', async (_, id: string) => {
    return handleResponse(async () => {
      console.log(`--- 🗑️ SOFT-DELETE START ---`)
      console.log(`📥 Received ID: ${id}`)

      if (!id || typeof id !== 'string') {
        throw new Error(`Invalid ID received: ${id}`)
      }

      const doc = await db.get<Order>(id)
      const now = new Date().toISOString()

      // Safety initialization for metadata
      if (!doc.metadata) {
        doc.metadata = { isDeleted: false, createdAt: now, updatedAt: now }
      }

      // Since this is the 'delete-soft' channel, we ALWAYS set isDeleted to true
      doc.metadata.isDeleted = true
      doc.metadata.updatedAt = now
      doc.status = 'cancelled'

      const response = await db.put(doc)
      console.log(`✅ Order ${id} archived successfully.`)
      console.log(`--- 🏁 SOFT-DELETE END ---`)

      return response
    })
  })

  //restore
  ipcMain.handle('orders:restore', async (_, id: string) => {
    return handleResponse(async () => {
      console.log(`--- ♻️ RESTORE START ---`)
      console.log(`📥 Received ID: ${id}`)

      if (!id || typeof id !== 'string') {
        throw new Error(`Invalid ID received: ${id}`)
      }

      const doc = await db.get<Order>(id)
      const now = new Date().toISOString()

      if (!doc.metadata) {
        doc.metadata = { isDeleted: true, createdAt: now, updatedAt: now }
      }

      // Since this is the 'restore' channel, we ALWAYS set isDeleted to false
      doc.metadata.isDeleted = false
      doc.metadata.updatedAt = now
      doc.status = 'completed'

      const response = await db.put(doc)
      console.log(`✅ Order ${id} restored successfully.`)
      console.log(`--- 🏁 RESTORE END ---`)

      return response
    })
  })
}
