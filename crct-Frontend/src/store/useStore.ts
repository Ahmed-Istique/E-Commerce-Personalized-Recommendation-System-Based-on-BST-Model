// src/store/useStore.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Region, RecommendedItem, User } from '../types'

// Define a stored user with password (for demo)
interface StoredUser extends User {
  password: string
}

// Extend StoreState with registration
interface StoreState {
  region: Region
  setRegion: (region: Region) => void
  prevRegion: Region | null
  history: string[]
  addToHistory: (item: string) => void
  removeFromHistory: (item: string) => void
  clearHistory: () => void
  recommendations: RecommendedItem[]
  setRecommendations: (items: RecommendedItem[]) => void
  loadingRecommend: boolean
  setLoadingRecommend: (v: boolean) => void
  whyModalOpen: boolean
  setWhyModalOpen: (v: boolean) => void

  // Auth
  user: User | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>
  // Internal storage of all users (for demo)
  _users: StoredUser[]
}

// Initial mock users (admin + demo user)
const INITIAL_USERS: StoredUser[] = [
  {
    id: '1',
    name: 'Admin User',
    email: 'admin@crct.com',
    role: 'admin',
    password: 'admin123',
  },
  {
    id: '2',
    name: 'Regular User',
    email: 'user@crct.com',
    role: 'user',
    password: 'user123',
  },
]

const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      // ... existing state (keep everything you have)
      region: 'china',
      prevRegion: null,
      setRegion: (region) => set((state) => ({ region, prevRegion: state.region })),
      history: [],
      addToHistory: (item) =>
        set((state) => ({
          history: state.history.includes(item) ? state.history : [...state.history.slice(-19), item],
        })),
      removeFromHistory: (item) => set((state) => ({ history: state.history.filter((h) => h !== item) })),
      clearHistory: () => set({ history: [], recommendations: [] }),
      recommendations: [],
      setRecommendations: (recommendations) => set({ recommendations }),
      loadingRecommend: false,
      setLoadingRecommend: (v) => set({ loadingRecommend: v }),
      whyModalOpen: false,
      setWhyModalOpen: (v) => set({ whyModalOpen: v }),

      // Auth
      user: null,
      isAuthenticated: false,
      _users: INITIAL_USERS, // persisted list of all users

      login: async (email, password) => {
        const users = get()._users
        const found = users.find((u) => u.email === email && u.password === password)
        if (found) {
          const { password: _, ...user } = found
          set({ user, isAuthenticated: true })
          return true
        }
        return false
      },

      logout: () => set({ user: null, isAuthenticated: false }),

      register: async (name, email, password) => {
        const users = get()._users
        // Check if email already exists
        if (users.some((u) => u.email === email)) {
          return { success: false, error: 'Email already registered' }
        }
        // Check if name is "admin" (case-insensitive)
        if (name.trim().toLowerCase() === 'admin') {
          return { success: false, error: 'Username "admin" is reserved' }
        }
        const newUser: StoredUser = {
          id: Date.now().toString(),
          name: name.trim(),
          email,
          role: 'user', // always regular user on registration
          password,
        }
        set((state) => ({ _users: [...state._users, newUser] }))
        // Auto-login after registration
        const { password: _, ...userWithoutPassword } = newUser
        set({ user: userWithoutPassword, isAuthenticated: true })
        return { success: true }
      },
    }),
    {
      name: 'crct-storage',
    }
  )
)

export default useStore