import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useWishlistStore = create(
  persist(
    (set, get) => ({
      items: [],

      toggle: (product) => {
        const { items } = get()
        const exists = items.find((i) => i.id === product.id)
        if (exists) {
          set({ items: items.filter((i) => i.id !== product.id) })
        } else {
          set({ items: [...items, product] })
        }
      },

      isWishlisted: (id) => get().items.some((i) => i.id === id),

      removeItem: (id) => set({ items: get().items.filter((i) => i.id !== id) }),
    }),
    { name: 'wishlist-storage' }
  )
)
