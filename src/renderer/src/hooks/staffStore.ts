

import { create } from 'zustand'
import type { User } from 'src/shared/types/user'

interface StaffState {
  staff: User[]
  loading: boolean
  error: string | null
  
  // Actions
  fetchStaff: (includeDeleted?: boolean) => Promise<void>
  saveUser: (userData: Partial<User>) => Promise<{ success: boolean; error?: string }>
  deleteUser: (id: string) => Promise<{ success: boolean; error?: string }>
  restoreUser: (id: string) => Promise<{ success: boolean; error?: string }>
}

export const useStaffStore = create<StaffState>((set, get) => ({
  staff: [],
  loading: false,
  error: null,

  fetchStaff: async (includeDeleted = false) => {
    set({ loading: true, error: null })
    try {
      const response = await window.api.staff.list({ includeDeleted })
      if (response.success) {
        set({ staff: response.data || [] })
      } else {
        set({ error: response.error || 'Failed to fetch staff' })
      }
    } catch (err) {
      set({ error: 'An unexpected error occurred' })
    } finally {
      set({ loading: false })
    }
  },

  saveUser: async (userData: Partial<User>) => {
    // Note: We don't set loading to true here to avoid flickering the whole list 
    // unless you want a global loading overlay.
    const response = await window.api.staff.save(userData)
    if (response.success) {
      // Re-fetch to ensure the store is in sync with the DB
      await get().fetchStaff()
    }
    return response
  },

  deleteUser: async (id: string) => {
    const response = await window.api.staff.deleteSoft(id)
    if (response.success) {
      set((state) => ({
        staff: state.staff.filter((u) => u._id !== id)
      }))
    }
    return response
  },

  restoreUser: async (id: string) => {
    const response = await window.api.staff.restoreStaff(id)
    if (response.success) {
      set((state) => ({
        staff: state.staff.filter((u) => u._id !== id)
      }))
    }
    return response
  }
}))