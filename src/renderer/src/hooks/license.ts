import { create } from 'zustand'

interface LicenseState {
  activated: boolean
  businessName: string | null
  loading: boolean
  isActivating: boolean
  error: string | null
  
  // Actions
  checkStatus: () => Promise<void>
  activate: (key: string) => Promise<boolean>
}

export const useLicense = create<LicenseState>((set) => ({
  activated: false,
  businessName: null,
  loading: true,
  isActivating: false,
  error: null,

  checkStatus: async () => {
    set({ loading: true, error: null })
    try {
      const status = await window.api.licensing.getLicenseStatus()
      set({ 
        activated: status.activated, 
        businessName: status.businessName || null,
        loading: false 
      })
    } catch (err) {
      set({ activated: false, loading: false, error: "Failed to verify license" })
    }
  },

  activate: async (key: string) => {
    set({ isActivating: true, error: null })
    try {
      const result = await window.api.licensing.activateLicense(key.trim())
      if (result.success) {
        set({ 
          activated: true, 
          businessName: result.businessName, 
          isActivating: false 
        })
        return true
      } else {
        set({ error: result.error || "Activation failed", isActivating: false })
        return false
      }
    } catch (err) {
      set({ error: "Connection error", isActivating: false })
      return false
    }
  }
}))