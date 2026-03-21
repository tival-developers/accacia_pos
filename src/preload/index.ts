import { contextBridge, ipcRenderer } from 'electron'
import type { Product } from '../shared/types/product'
import type { Order } from '../shared/types/order'
import type { Customer, Supplier, User } from '../shared/types/user'
import type { Category } from '../shared/types/category'
import type { Expense } from '../shared/types/expenses'
import type { OrderResponse } from '../shared/types/constants'

interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  timestamp: string
}
interface OrderFilters {
  startDate?: string // ISO string
  endDate?: string // ISO string
  status?: 'pending' | 'completed' | 'cancelled' | 'refunded'
}
// Define the filter interface for the frontend
interface ProductFilters {
  searchTerm?: string
  categoryId?: string
  includeDeleted?: boolean
}
interface PrinterConfig {
  printerName: string
  width: string
}

contextBridge.exposeInMainWorld('api', {
  system: {
    refreshWindow: () => location.reload(),
  },
  auth: {
    /**
     * Verifies the user PIN and returns user data (minus the PIN)
     * Also updates the 'lastLogin' timestamp on the backend.
     */
    verifyPin: (pin: string) => ipcRenderer.invoke('auth:verify-pin', pin),
  },
  categories: {
    save: (
      categoryData: Partial<Category>
    ): Promise<ApiResponse<{ ok: boolean; id: string; rev: string }>> =>
      ipcRenderer.invoke('categories:save', categoryData),

    list: (): Promise<ApiResponse<Category[]>> =>
      ipcRenderer.invoke('categories:list'),

    deleteCategory: (id: string): Promise<ApiResponse<{ ok: boolean }>> =>
      ipcRenderer.invoke('categories:delete-soft', id),
    restoreProduct: (id: string): Promise<ApiResponse<{ ok: boolean }>> =>
      ipcRenderer.invoke('category:restore', id),
  },
  products: {
    save: (
      productData: Partial<Product>
    ): Promise<ApiResponse<{ ok: boolean; id: string; rev: string }>> =>
      ipcRenderer.invoke('products:save', productData),

    list: (filters: ProductFilters = {}): Promise<ApiResponse<Product[]>> =>
      ipcRenderer.invoke('products:list', filters),

    deleteProduct: (id: string): Promise<ApiResponse<{ ok: boolean }>> =>
      ipcRenderer.invoke('products:delete-soft', id),

    restoreProduct: (id: string): Promise<ApiResponse<{ ok: boolean }>> =>
      ipcRenderer.invoke('products:restore', id),
  },
  images: {
    /**
     * UPLOAD / UPDATE IMAGE
     * @param productId The ID of the product
     * @param fileData Base64 string or Buffer of the image
     * @param mimeType e.g., 'image/jpeg' or 'image/png'
     */
    upload: (
      productId: string,
      fileData: string,
      mimeType: string
    ): Promise<ApiResponse<{ ok: boolean; rev: string }>> =>
      // REMOVE the curly braces around the arguments
      ipcRenderer.invoke('images:upload', productId, fileData, mimeType),
    /**
     * GET IMAGE
     * Returns a Base64 string that can be used directly in an <img> src
     */
    // main/preload.ts
    get: (productId: string): Promise<string | null> =>
      ipcRenderer.invoke('products:get-image', productId),

    /**
     * DELETE IMAGE
     */
    delete: (productId: string): Promise<ApiResponse<{ ok: boolean }>> =>
      ipcRenderer.invoke('products:remove-image', productId),
  },
  orders: {
    save: (order: Partial<Order>): Promise<OrderResponse<Order>> =>
      ipcRenderer.invoke('orders:save', order),

    //print: (html: string) => ipcRenderer.invoke('print:receipt', html), // Add this
    printOrder: (order: Order) =>
      ipcRenderer.invoke('orders:print-receipt', order),

    getFiltered: (filters: OrderFilters): Promise<ApiResponse<Order[]>> =>
      ipcRenderer.invoke('orders:get-filtered', filters),

    delete: (id: string): Promise<ApiResponse<{ ok: boolean }>> =>
      ipcRenderer.invoke('orders:delete-soft', id),

    restoreOrder: (id: string): Promise<ApiResponse<{ ok: boolean }>> =>
      ipcRenderer.invoke('orders:restore', id),
  },

  customers: {
    /**
     * SAVE (Create or Update)
     * Uses the customer factory to ensure metadata and default points are set.
     */
    save: (
      customerData: Partial<Customer>
    ): Promise<ApiResponse<{ ok: boolean; id: string; rev: string }>> =>
      ipcRenderer.invoke('customers:save', customerData),

    /**
     * GET SINGLE
     * Fetch a specific customer by their ID.
     */
    get: (id: string): Promise<ApiResponse<Customer>> =>
      ipcRenderer.invoke('customers:get', id),

    /**
     * LIST & SEARCH
     * Search for customers by name (case-insensitive) while filtering out deleted records.
     */
    list: (
      filters: { searchTerm?: string } = {}
    ): Promise<ApiResponse<Customer[]>> =>
      ipcRenderer.invoke('customers:list', filters),
  },
  suppliers: {
    // 1. CREATE
    create: (
      supplierData: Partial<Supplier>
    ): Promise<ApiResponse<{ ok: boolean; id: string; rev: string }>> =>
      ipcRenderer.invoke('suppliers:create', supplierData),

    // 2. SEARCH & LIST
    list: (filters?: {
      searchTerm?: string
      includeDeleted?: boolean
      status?: string
    }): Promise<ApiResponse<Supplier[]>> =>
      ipcRenderer.invoke('suppliers:list', filters),

    // 4. SOFT DELETE
    deleteSoft: (
      id: string
    ): Promise<ApiResponse<{ ok: boolean; id: string; rev: string }>> =>
      ipcRenderer.invoke('suppliers:delete-soft', id),
    //restore
    restore: (
      id: string
    ): Promise<ApiResponse<{ ok: boolean; id: string; rev: string }>> =>
      ipcRenderer.invoke('suppliers:restore', id),
    // 5. BULK IMPORT (CSV/Excel Migration)
    bulkUpsert: (suppliers: Supplier[]): Promise<ApiResponse<any[]>> =>
      ipcRenderer.invoke('suppliers:bulk-upsert', suppliers),
    dbDebugAll: () => ipcRenderer.invoke('suppliers:debug-all'),
  },
  staff: {
    // CREATE / UPDATE
    save: (
      userData: Partial<User>
    ): Promise<ApiResponse<{ ok: boolean; id: string; rev: string }>> =>
      ipcRenderer.invoke('users:save', userData),

    // READ (Single)
    get: (id: string): Promise<ApiResponse<User>> =>
      ipcRenderer.invoke('users:get', id),

    // READ (List)
    list: (filters?: {
      role?: string
      includeDeleted?: boolean
    }): Promise<ApiResponse<User[]>> =>
      ipcRenderer.invoke('users:list', filters),

    // SOFT DELETE
    deleteSoft: (
      id: string
    ): Promise<ApiResponse<{ ok: boolean; id: string; rev: string }>> =>
      ipcRenderer.invoke('users:delete-soft', id),
    //restore
    restoreStaff: (id: string): Promise<ApiResponse<{ ok: boolean }>> =>
      ipcRenderer.invoke('users:restore', id),
  },
  expenses: {
    saveExpense: (
      data: Partial<Expense>
    ): Promise<ApiResponse<{ ok: boolean; id: string; rev: string }>> =>
      ipcRenderer.invoke('expenses:save', data),

    getExpenses: (
      filters: {
        startDate?: string
        endDate?: string
        searchTerm?: string
      } = {}
    ): Promise<ApiResponse<Expense[]>> =>
      ipcRenderer.invoke('expenses:list', filters),

    deleteExpense: (id: string): Promise<ApiResponse<{ ok: boolean }>> =>
      ipcRenderer.invoke('expenses:delete', id),
  },
  analytics: {
    summary: (filters?: any): Promise<ApiResponse<any>> =>
      ipcRenderer.invoke('analytics:summary', filters),
  },
  printers: {
    getAll: () => ipcRenderer.invoke('printers:get-all'),
    saveSettings: (config: PrinterConfig) =>
      ipcRenderer.invoke('printers:save-settings', config),
    printTest: (options: PrinterConfig) =>
      ipcRenderer.invoke('printers:print-test', options),
  },
  connectivity: {
    check: () => ipcRenderer.invoke('connectivity:check'),
  },
  licensing: {
    activateLicense: (licenseKey: string) =>
      ipcRenderer.invoke('activate-license', licenseKey),

    getLicenseStatus: () => ipcRenderer.invoke('get-license-status'),
  },
})
