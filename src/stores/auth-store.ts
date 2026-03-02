import { create } from "zustand"
import { api } from "@/lib/api"

interface User {
  id: string
  email: string
  name: string
}

interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  error: string | null

  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, name: string) => Promise<void>
  logout: () => void
  fetchMe: () => Promise<void>
  clearError: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem("token"),
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null })
    try {
      const { data } = await api.post("/auth/login", { email, password })
      localStorage.setItem("token", data.token)
      set({ user: data.user, token: data.token, isLoading: false })
    } catch (err: any) {
      const message = err.response?.data?.message ?? "Login failed"
      set({ error: message, isLoading: false })
      throw err
    }
  },

  register: async (email, password, name) => {
    set({ isLoading: true, error: null })
    try {
      const { data } = await api.post("/auth/register", { email, password, name })
      localStorage.setItem("token", data.token)
      set({ user: data.user, token: data.token, isLoading: false })
    } catch (err: any) {
      const message = err.response?.data?.message ?? "Registration failed"
      set({ error: message, isLoading: false })
      throw err
    }
  },

  logout: () => {
    localStorage.removeItem("token")
    set({ user: null, token: null })
  },

  fetchMe: async () => {
    const token = localStorage.getItem("token")
    if (!token) return
    set({ isLoading: true })
    try {
      const { data } = await api.get("/auth/me")
      set({ user: data.user, isLoading: false })
    } catch {
      localStorage.removeItem("token")
      set({ user: null, token: null, isLoading: false })
    }
  },

  clearError: () => set({ error: null }),
}))
