

// store_nav.ts

import { create } from "zustand"

export type ViewMode = "staff" | "admin"
export type POSFlow = 'cart' | 'checkout'
export type prodFlow = 'listP' | 'formP' | 'listC' | 'formC'| 'formS'
export type staffFlow =  'list' |'form'
export type loginFlow =  'login' |'home'


export type Module =
  | "home"
  | "orders"
  | "cashier"
  | "dashboard"
  | "staffs"
  | "store"
  | "sales"
  | "products"
  | "analytics"
  |"productsDashboard"
  |"expenses"
  |"expensesDashboard"
  |"suppliersDashboard"
  |"profile"
  |"debug"
  |"printerSettings"

interface UIState {
  viewMode: ViewMode
  activeModule: Module
  setViewMode: (mode: ViewMode) => void
  setModule: (module: Module) => void
  posFlow: POSFlow
  setPosFlow: (flow: POSFlow) => void
  prodFlow:prodFlow
  setProdFlow: (flow: prodFlow) => void

}

export const useUIStore = create<UIState>((set) => ({
  viewMode: "staff",
  activeModule: "home",
  posFlow: 'cart',
  prodFlow: 'listP',

  setViewMode: (mode) =>
    set(() => ({
      viewMode: mode,
      activeModule: mode === "staff" ? "home" : "dashboard",
    })),
    setModule: (module) =>
      set((state) => ({
        activeModule: module,
        posFlow: module === 'home' ? state.posFlow : 'cart', // reset POS flow if leaving Home
        prodFlow:module ==='products' ? state.prodFlow : 'listP',

      })),
 
    setPosFlow: (flow) => set({ posFlow: flow }),
    setProdFlow: (flow) => set({ prodFlow: flow }),
}))
