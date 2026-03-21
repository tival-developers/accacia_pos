import { create } from 'zustand'
import type { Category } from 'src/shared/types/category'
import type { Product } from 'src/shared/types/product'

interface InventoryState {
  loading: boolean
  categories: Category[]
  products: Product[]
  showArchived: boolean
  categoryFilter: string | undefined

  // Actions
  fetchCategories: () => Promise<void>
  fetchProducts: () => Promise<void>
  setShowArchived: (show: boolean) => void
  setCategoryFilter: (categoryId: string | undefined) => void
  
  saveProduct: (productData: Product, imageData?: { base64: string; type: string } | null) => Promise<{ success: boolean; data?: any; error?: string }>
  saveCategory: (categoryData: Omit<Category, '_id' | '_rev'>, id?: string) => Promise<{ success: boolean; error?: string }>
  deleteProduct: (id: string) => Promise<{ success: boolean; error?: string }>
  restoreProduct: (id: string) => Promise<{ success: boolean; error?: string }>
  refreshInventory: () => Promise<void>
}

export const useInventory = create<InventoryState>((set, get) => ({
  loading: false,
  categories: [],
  products: [],
  showArchived: false,
  categoryFilter: undefined,

  // Setters for filters
  setShowArchived: (show) => {
    set({ showArchived: show })
    get().fetchProducts() // Auto-refresh when filter changes
  },

  setCategoryFilter: (categoryId) => {
    set({ categoryFilter: categoryId })
    get().fetchProducts() // Auto-refresh when category changes
  },

  // Fetchers
  fetchCategories: async () => {
    const res = await window.api.categories.list()
    if (res?.success) set({ categories: res.data || [] })
  },

  fetchProducts: async () => {
    set({ loading: true })
    try {
      const { showArchived, categoryFilter } = get()
      const res = await window.api.products.list({ 
        includeDeleted: showArchived,
        categoryId: categoryFilter 
      })
      if (res?.success) set({ products: res.data || [] })
    } finally {
      set({ loading: false })
    }
  },

  refreshInventory: async () => {
    await Promise.all([get().fetchCategories(), get().fetchProducts()])
  },

  // Mutations
  saveProduct: async (productData, imageData) => {
    set({ loading: true })
    try {
      const { categories } = get()
      const selectedCat = categories.find((c) => c._id === productData.categoryId)
      const now = new Date().toISOString()

      const payload: Product = {
        ...productData,
        category: selectedCat?.name || 'Uncategorized',
        metadata: {
          ...productData.metadata,
          updatedAt: now,
          createdAt: productData.metadata?.createdAt || now,
          isDeleted: productData.metadata?.isDeleted ?? false,
        },
      }

      const result = await window.api.products.save(payload)

      if (result.success && result.data) {
        if (imageData) {
          await window.api.images.upload(result.data.id, imageData.base64, imageData.type)
        }
        await get().fetchProducts()
        return { success: true, data: result.data }
      }
      return { success: false, error: result.error }
    } catch (error: any) {
      return { success: false, error: error.message }
    } finally {
      set({ loading: false })
    }
  },

  saveCategory: async (categoryData, id) => {
    set({ loading: true })
    try {
      const payload = id ? { ...categoryData, _id: id } : categoryData
      const res = await window.api.categories.save(payload)
      if (res.success) await get().fetchCategories()
      return res
    } finally {
      set({ loading: false })
    }
  },

  deleteProduct: async (id) => {
    set({ loading: true })
    try {
      const res = await window.api.products.deleteProduct(id)
      if (res.success) await get().fetchProducts()
      return res
    } finally {
      set({ loading: false })
    }
  },

  restoreProduct: async (id) => {
    set({ loading: true })
    try {
      const res = await window.api.products.restoreProduct(id)
      if (res.success) await get().fetchProducts()
      return res
    } finally {
      set({ loading: false })
    }
  }
}))