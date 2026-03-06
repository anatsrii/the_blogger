import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '../api'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (username, password) => {
        set({ isLoading: true, error: null })
        try {
          const response = await api.post('/auth/login', { username, password })
          const { token, user } = response.data
          
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false
          })
          
          // Set default auth header
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`
          return true
        } catch (error) {
          set({
            error: error.response?.data?.message || 'Login failed',
            isLoading: false
          })
          return false
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null
        })
        delete api.defaults.headers.common['Authorization']
      },

      checkAuth: async () => {
        const { token } = get()
        if (!token) return false

        try {
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`
          await api.get('/auth/verify')
          return true
        } catch (error) {
          get().logout()
          return false
        }
      },

      clearError: () => set({ error: null })
    }),
    {
      name: 'blog-auth-storage',
      onRehydrateStorage: () => (state) => {
        // Restore auth header after rehydration
        if (state?.token) {
          api.defaults.headers.common['Authorization'] = `Bearer ${state.token}`
        }
      }
    }
  )
)
