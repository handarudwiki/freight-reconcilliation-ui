import { create } from "zustand"
import { api } from "@/lib/api"

export interface CarrierAlias {
  id: string
  carrierId: string
  alias: string
  createdAt: string
}

export interface Carrier {
  id: string
  name: string
  scac: string | null
  mcNumber: string | null
  dotNumber: string | null
  contactInfo: Record<string, any> | null
  mergedIntoId: string | null
  mergerEffectiveDate: string | null
  createdAt: string
  updatedAt: string
  aliases: CarrierAlias[]
}

interface CarrierState {
  carriers: Carrier[]
  isLoading: boolean
  error: string | null

  fetchCarriers: () => Promise<void>
  createCarrier: (data: {
    name: string
    scac?: string
    mcNumber?: string
    dotNumber?: string
    contactInfo?: Record<string, any>
  }) => Promise<void>
  updateCarrier: (id: string, data: {
    name?: string
    scac?: string
    mcNumber?: string
    dotNumber?: string
    contactInfo?: Record<string, any>
  }) => Promise<void>
  deleteCarrier: (id: string) => Promise<void>
  addAlias: (carrierId: string, alias: string) => Promise<void>
  removeAlias: (carrierId: string, aliasId: string) => Promise<void>
  clearError: () => void
}

export const useCarrierStore = create<CarrierState>((set) => ({
  carriers: [],
  isLoading: false,
  error: null,

  fetchCarriers: async () => {
    set({ isLoading: true, error: null })
    try {
      const { data } = await api.get("/carriers")
      set({ carriers: data, isLoading: false })
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? "Failed to load carriers", isLoading: false })
    }
  },

  createCarrier: async (carrierData) => {
    set({ isLoading: true, error: null })
    try {
      await api.post("/carriers", carrierData)
      const { data } = await api.get("/carriers")
      set({ carriers: data, isLoading: false })
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? "Failed to create carrier", isLoading: false })
      throw err
    }
  },

  updateCarrier: async (id, carrierData) => {
    set({ isLoading: true, error: null })
    try {
      await api.patch(`/carriers/${id}`, carrierData)
      const { data } = await api.get("/carriers")
      set({ carriers: data, isLoading: false })
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? "Failed to update carrier", isLoading: false })
      throw err
    }
  },

  deleteCarrier: async (id) => {
    set({ isLoading: true, error: null })
    try {
      await api.delete(`/carriers/${id}`)
      const { data } = await api.get("/carriers")
      set({ carriers: data, isLoading: false })
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? "Failed to delete carrier", isLoading: false })
      throw err
    }
  },

  addAlias: async (carrierId, alias) => {
    try {
      await api.post(`/carriers/${carrierId}/aliases`, { alias })
      const { data } = await api.get("/carriers")
      set({ carriers: data })
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? "Failed to add alias" })
      throw err
    }
  },

  removeAlias: async (carrierId, aliasId) => {
    try {
      await api.delete(`/carriers/${carrierId}/aliases/${aliasId}`)
      const { data } = await api.get("/carriers")
      set({ carriers: data })
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? "Failed to remove alias" })
      throw err
    }
  },

  clearError: () => set({ error: null }),
}))
