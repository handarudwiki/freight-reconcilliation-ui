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

interface PaginationMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

interface CarrierState {
  carriers: Carrier[]
  meta: PaginationMeta
  search: string
  sortBy: "name" | "scac" | "createdAt"
  sortOrder: "asc" | "desc"
  page: number
  limit: number
  isLoading: boolean
  error: string | null

  setSearch: (search: string) => void
  setSort: (sortBy: "name" | "scac" | "createdAt", sortOrder: "asc" | "desc") => void
  setPage: (page: number) => void
  fetchCarriers: () => Promise<void>
  createCarrier: (data: {
    name: string; scac?: string; mcNumber?: string; dotNumber?: string
  }) => Promise<void>
  updateCarrier: (id: string, data: {
    name?: string; scac?: string; mcNumber?: string; dotNumber?: string
  }) => Promise<void>
  deleteCarrier: (id: string) => Promise<void>
  addAlias: (carrierId: string, alias: string) => Promise<void>
  removeAlias: (carrierId: string, aliasId: string) => Promise<void>
  recordMerger: (acquiredCarrierId: string, survivingCarrierId: string, effectiveDate: string) => Promise<void>
  clearError: () => void
}

const defaultMeta: PaginationMeta = { total: 0, page: 1, limit: 20, totalPages: 0 }

export const useCarrierStore = create<CarrierState>((set, get) => ({
  carriers: [],
  meta: defaultMeta,
  search: "",
  sortBy: "name",
  sortOrder: "asc",
  page: 1,
  limit: 20,
  isLoading: false,
  error: null,

  setSearch: (search) => set({ search, page: 1 }),
  setSort: (sortBy, sortOrder) => set({ sortBy, sortOrder, page: 1 }),
  setPage: (page) => set({ page }),

  fetchCarriers: async () => {
    const { search, sortBy, sortOrder, page, limit } = get()
    set({ isLoading: true, error: null })
    try {
      const params = new URLSearchParams()
      if (search) params.set("search", search)
      params.set("sortBy", sortBy)
      params.set("sortOrder", sortOrder)
      params.set("page", String(page))
      params.set("limit", String(limit))
      const { data } = await api.get(`/carriers?${params}`)
      set({ carriers: data.data, meta: data.meta, isLoading: false })
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? "Failed to load carriers", isLoading: false })
    }
  },

  createCarrier: async (carrierData) => {
    set({ isLoading: true, error: null })
    try {
      await api.post("/carriers", carrierData)
      await get().fetchCarriers()
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? "Failed to create carrier", isLoading: false })
      throw err
    }
  },

  updateCarrier: async (id, carrierData) => {
    set({ isLoading: true, error: null })
    try {
      await api.patch(`/carriers/${id}`, carrierData)
      await get().fetchCarriers()
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? "Failed to update carrier", isLoading: false })
      throw err
    }
  },

  deleteCarrier: async (id) => {
    set({ isLoading: true, error: null })
    try {
      await api.delete(`/carriers/${id}`)
      await get().fetchCarriers()
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? "Failed to delete carrier", isLoading: false })
      throw err
    }
  },

  addAlias: async (carrierId, alias) => {
    try {
      await api.post(`/carriers/${carrierId}/aliases`, { alias })
      await get().fetchCarriers()
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? "Failed to add alias" })
      throw err
    }
  },

  removeAlias: async (carrierId, aliasId) => {
    try {
      await api.delete(`/carriers/${carrierId}/aliases/${aliasId}`)
      await get().fetchCarriers()
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? "Failed to remove alias" })
      throw err
    }
  },

  recordMerger: async (acquiredCarrierId, survivingCarrierId, effectiveDate) => {
    try {
      await api.post(`/carriers/${acquiredCarrierId}/merger`, {
        survivingCarrierId,
        effectiveDate,
      })
      await get().fetchCarriers()
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? "Failed to record merger" })
      throw err
    }
  },

  clearError: () => set({ error: null }),
}))
