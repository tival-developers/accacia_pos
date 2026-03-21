//import type { CartItem } from 'src/shared/types/cart'
import type { Customer } from 'src/shared/types/user'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type CartItem = {
  _id: string
  categoryId: string
  name: string
  price: number
  quantity: number
  discount: number
}

export type HeldCart = {
  id: string
  items: CartItem[]
  customer: Customer | null
  createdAt: string
}

type CartState = {
  selectedCustomer: Customer | null // Add this
  setCustomer: (customer: Customer | null) => void // Add this
  items: CartItem[]
  addToCart: (item: CartItem) => void
  removeFromCart: (_id: string) => void
  clearCart: () => Promise<void>
  increaseQuantity: (_id: string) => void
  decreaseQuantity: (_id: string) => void
  heldCarts: HeldCart[]
  holdCurrentCart: () => void
  resumeHeldCart: (heldId: string) => void
  deleteHeldCart: (heldId: string) => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      selectedCustomer: null,
      setCustomer: (customer) => set({ selectedCustomer: customer }),
      heldCarts: [],

      addToCart: (item) => {
        const existing = get().items.find((i) => i._id === item._id)
        if (existing) {
          set({
            items: get().items.map((i) =>
              i._id === item._id ? { ...i, quantity: i.quantity + 1 } : i
            ),
          })
        } else {
          set({ items: [...get().items, { ...item, quantity: 1 }] })
        }
      },

      removeFromCart: (_id) => {
        set({ items: get().items.filter((it) => it._id !== _id) })
      },

      clearCart: async () => {
        set({ items: [] })
      },

      increaseQuantity: (_id) => {
        set({
          items: get().items.map((item) =>
            item._id === _id ? { ...item, quantity: item.quantity + 1 } : item
          ),
        })
      },

      decreaseQuantity: (_id) => {
        set({
          items: get()
            .items.map((item) =>
              item._id === _id ? { ...item, quantity: item.quantity - 1 } : item
            )
            .filter((item) => item.quantity > 0),
        })
      },

      holdCurrentCart: () => {
        const { items, selectedCustomer, heldCarts } = get()
        if (items.length === 0) return // Don't hold empty carts

        const newHeldCart: HeldCart = {
          id: Date.now().toString(), // Simple unique ID
          items: [...items],
          customer: selectedCustomer,
          createdAt: new Date().toISOString(),
        }

        set({
          heldCarts: [newHeldCart, ...heldCarts], // Add to the top of list
          items: [], // Reset current UI
          selectedCustomer: null,
        })
      },

      resumeHeldCart: (heldId) => {
        const { heldCarts } = get()
        const target = heldCarts.find((hc) => hc.id === heldId)

        if (target) {
          set({
            items: target.items,
            selectedCustomer: target.customer,
            // Remove from held list once resumed
            heldCarts: heldCarts.filter((hc) => hc.id !== heldId),
          })
        }
      },

      deleteHeldCart: (heldId) => {
        set({
          heldCarts: get().heldCarts.filter((hc) => hc.id !== heldId),
        })
      },
    }),
    {
      name: 'cart-storage',
      // optional hook to help debug rehydration timing:
      onRehydrateStorage: () => () => {
        console.log('[cart] rehydration complete')
      },
    }
  )
)
