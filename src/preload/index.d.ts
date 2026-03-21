import { Order } from '../shared/types/order'
import { Category } from '../shared/types/category'
import { Customer, Supplier, User } from '../shared/types/user'
import type { OrderResponse } from 'src/shared/types/constants'

declare global {
  interface ApiResponse<T> {
    success: boolean
    data?: T
    error?: string
    timestamp: string
  }

  interface PrinterConfig {
    printerName: string
    width: string
  }

  interface LicenseStatus {
    activated: boolean
    key?: string
    businessName?: string
  }

  interface ActivationResponse {
    success: boolean
    businessName?: string
    error?: string
  }

  interface Window {
    api: {
      system: {
        refreshWindow: () => void
      }
      auth: {
        verifyPin: (pin: string) => Promise<any | null>
      }
      products: {
        save: (
          data: Partial<Product>
        ) => Promise<ApiResponse<{ ok: boolean; id: string; rev: string }>>
        list: (filters?: any) => Promise<ApiResponse<Product[]>>
        deleteProduct: (id: string) => Promise<ApiResponse<{ ok: boolean }>>
        restoreProduct: (id: string) => Promise<ApiResponse<{ ok: boolean }>>
      }
      categories: {
        save: (
          data: Partial<Category>
        ) => Promise<ApiResponse<{ ok: boolean; id: string; rev: string }>>
        list: () => Promise<ApiResponse<Category[]>>
        deleteCategory: (id: string) => Promise<ApiResponse<{ ok: boolean }>>
        restoreCategory: (id: string) => Promise<ApiResponse<{ ok: boolean }>>
      }
      images: {
        upload: (
          productId: string,
          fileData: string,
          mimeType: string
        ) => Promise<ApiResponse<{ ok: boolean; rev: string }>>
        get: (productId: string) => Promise<ApiResponse<string>>
        delete: (productId: string) => Promise<ApiResponse<{ ok: boolean }>>
      }
      orders: {
        save: (order: Partial<Order>) => Promise<OrderResponse<Order>>
        printOrder: (
          order: Order
        ) => Promise<{ success: boolean; error?: string }>
        getFiltered: (filters: any) => Promise<ApiResponse<Order[]>>
        updateStatus: (
          id: string,
          status: string
        ) => Promise<ApiResponse<{ ok: boolean }>>

        delete: (
          id: string,
          rev: string
        ) => Promise<ApiResponse<{ ok: boolean }>>
        restoreOrder: (id: string) => Promise<ApiResponse<{ ok: boolean }>>
      }
      customers: {
        save: (
          data: Partial<Customer>
        ) => Promise<ApiResponse<{ ok: boolean; id: string; rev: string }>>
        get: (id: string) => Promise<ApiResponse<Customer>>
        list: (filters?: {
          searchTerm?: string
        }) => Promise<ApiResponse<Customer[]>>
      }

      suppliers: {
        create: (
          data: Partial<Supplier>
        ) => Promise<ApiResponse<{ ok: boolean; id: string; rev: string }>>
        list: (filters?: any) => Promise<ApiResponse<Supplier[]>>
        update: (
          id: string,
          updates: Partial<Supplier>
        ) => Promise<ApiResponse<{ ok: boolean; id: string; rev: string }>>
        deleteSoft: (
          id: string
        ) => Promise<ApiResponse<{ ok: boolean; id: string; rev: string }>>
        restore: (
          id: string
        ) => Promise<ApiResponse<{ ok: boolean; id: string; rev: string }>>
        bulkUpsert: (suppliers: Supplier[]) => Promise<ApiResponse<any[]>>
      }
      staff: {
        save: (
          data: Partial<User>
        ) => Promise<ApiResponse<{ ok: boolean; id: string; rev: string }>>
        get: (id: string) => Promise<ApiResponse<User>>
        list: (filters?: any) => Promise<ApiResponse<User[]>>
        deleteSoft: (
          id: string
        ) => Promise<ApiResponse<{ ok: boolean; id: string; rev: string }>>
        restoreStaff: (id: string) => Promise<ApiResponse<{ ok: boolean }>>
      }
      expenses: {
        saveExpense: (data: Partial<Expense>) => Promise<ApiResponse>
        getExpenses: (filters?: {
          startDate?: string
          endDate?: string
          searchTerm?: string
        }) => Promise<Expense[]>
        deleteExpense: (id: string) => Promise<ApiResponse>
      }
      analytics: {
        summary: (filters?: any) => Promise<ApiResponse<any>>
      }
      printers: {
        getAll: () => Promise<any[]>
        saveSettings: (config: PrinterConfig) => Promise<{ success: boolean }>
        printTest: (options: PrinterConfig) => Promise<IPrintResponse>
      }
      connectivity: {
        check: () => Promise<boolean>
      }
      licensing: {
        activateLicense: (licenseKey: string) => Promise<ActivationResponse>
        getLicenseStatus: () => Promise<LicenseStatus>
      }
    }
  }
}

export {} // This ensures the file is treated as a module
