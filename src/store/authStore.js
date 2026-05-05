import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      orders: [],

      login: (email, password) => {
        // Mock auth — accept any credentials
        const user = {
          id: Date.now(),
          email,
          name: email.split('@')[0],
          avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${email}`,
        }
        set({ user })
        return { success: true }
      },

      signup: (name, email, password) => {
        const user = {
          id: Date.now(),
          email,
          name,
          avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${name}`,
        }
        set({ user })
        return { success: true }
      },

      logout: () => set({ user: null }),

      addOrder: (order) => {
        set({ orders: [order, ...get().orders] })
      },
    }),
    { name: 'auth-storage' }
  )
)
