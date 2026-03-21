
import type { Product } from '../../../shared/types/product'

export const createProductModel = (data: Partial<Product>): Product => {
  const now = new Date().toISOString()
  const name = data.name?.trim() ?? ''

  return {
    _id: data._id || `prod_${crypto.randomUUID()}`,
    _rev: data._rev,
    type: 'product',
    name,
    normalizedName: name.toLowerCase(),
    sku: data.sku || `SKU-${Date.now()}`,
    barcode: data.barcode || '',
    discount: data.discount || 0,
    price: data.price || 0,
    costPrice: data.costPrice || 0,
    stockQuantity: data.stockQuantity || 0,
    lowStockThreshold: data.lowStockThreshold || 5,
    status: data.status || 'active',

    // THE LINKS
    category: data.category || '',
    categoryId: data.categoryId || '',
    supplierId: data.supplierId || '',

    metadata: {
      createdAt: data.metadata?.createdAt || now,
      updatedAt: now,
      isDeleted: false,
    },
  }
}
