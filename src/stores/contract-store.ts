import { create } from "zustand"
import { api } from "@/lib/api"

export interface RateTier {
  id: string
  rateAgreementId: string
  minWeight: string | null
  maxWeight: string | null
  baseRate: string | null
  volumeThreshold: string | null
  volumeDiscountPct: string | null
}

export interface FuelFormula {
  id: string
  rateAgreementId: string
  referenceIndex: string | null
  baseRate: string | null
  calculationMethod: string | null
  effectiveStart: string | null
  effectiveEnd: string | null
}

export interface Accessorial {
  id: string
  rateAgreementId: string
  chargeType: string
  rate: string | null
  conditions: string | null
  effectiveStart: string | null
  effectiveEnd: string | null
}

export interface RateAgreement {
  id: string
  contractId: string
  origin: string | null
  destination: string | null
  laneKey: string | null
  tiers: RateTier[]
  fuelFormulas: FuelFormula[]
  accessorials: Accessorial[]
}

export interface Contract {
  id: string
  name: string
  carrierId: string
  effectiveStart: string | null
  effectiveEnd: string | null
  status: string
  createdAt: string
  updatedAt: string
  rateAgreements?: RateAgreement[]
}

export interface RagPassage {
  text: string
  sourceDocument: string
  pageNumber: number
  relevanceScore: number
}

interface PaginationMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

interface ContractState {
  contracts: Contract[]
  meta: PaginationMeta
  selectedContract: Contract | null
  ragResults: RagPassage[]
  search: string
  sortBy: "name" | "effectiveStart" | "createdAt"
  sortOrder: "asc" | "desc"
  page: number
  isLoading: boolean
  error: string | null

  setSearch: (search: string) => void
  setSort: (sortBy: "name" | "effectiveStart" | "createdAt", sortOrder: "asc" | "desc") => void
  setPage: (page: number) => void
  fetchContracts: () => Promise<void>
  fetchContract: (id: string) => Promise<void>
  createContract: (data: any) => Promise<void>
  updateContract: (id: string, data: any) => Promise<void>
  deleteContract: (id: string) => Promise<void>
  uploadPdf: (contractId: string, file: File) => Promise<void>
  searchRag: (query: string, contractId?: string) => Promise<void>
  createRateAgreement: (contractId: string, data: any) => Promise<void>
  deleteRateAgreement: (contractId: string, raId: string) => Promise<void>
  clearError: () => void
  clearSelected: () => void
}

const defaultMeta: PaginationMeta = { total: 0, page: 1, limit: 20, totalPages: 0 }

export const useContractStore = create<ContractState>((set, get) => ({
  contracts: [],
  meta: defaultMeta,
  selectedContract: null,
  ragResults: [],
  search: "",
  sortBy: "createdAt",
  sortOrder: "desc",
  page: 1,
  isLoading: false,
  error: null,

  setSearch: (search) => set({ search, page: 1 }),
  setSort: (sortBy, sortOrder) => set({ sortBy, sortOrder, page: 1 }),
  setPage: (page) => set({ page }),

  fetchContracts: async () => {
    const { search, sortBy, sortOrder, page } = get()
    set({ isLoading: true, error: null })
    try {
      const params = new URLSearchParams()
      if (search) params.set("search", search)
      params.set("sortBy", sortBy)
      params.set("sortOrder", sortOrder)
      params.set("page", String(page))
      params.set("limit", "20")
      const { data } = await api.get(`/contracts?${params}`)
      set({ contracts: data.data, meta: data.meta, isLoading: false })
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? "Failed to load contracts", isLoading: false })
    }
  },

  fetchContract: async (id) => {
    set({ isLoading: true, error: null })
    try {
      const { data } = await api.get(`/contracts/${id}`)
      set({ selectedContract: data, isLoading: false })
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? "Failed to load contract", isLoading: false })
    }
  },

  createContract: async (contractData) => {
    set({ isLoading: true, error: null })
    try {
      await api.post("/contracts", contractData)
      await get().fetchContracts()
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? "Failed to create contract", isLoading: false })
      throw err
    }
  },

  updateContract: async (id, contractData) => {
    set({ isLoading: true, error: null })
    try {
      await api.patch(`/contracts/${id}`, contractData)
      await get().fetchContracts()
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? "Failed to update contract", isLoading: false })
      throw err
    }
  },

  deleteContract: async (id) => {
    set({ isLoading: true, error: null })
    try {
      await api.delete(`/contracts/${id}`)
      await get().fetchContracts()
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? "Failed to delete contract", isLoading: false })
      throw err
    }
  },

  uploadPdf: async (contractId, file) => {
    set({ isLoading: true, error: null })
    try {
      const formData = new FormData()
      formData.append("file", file)
      await api.post(`/contracts/${contractId}/upload-pdf`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      set({ isLoading: false })
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? "Failed to upload PDF", isLoading: false })
      throw err
    }
  },

  searchRag: async (query, contractId) => {
    set({ isLoading: true, error: null })
    try {
      const params = new URLSearchParams({ query })
      if (contractId) params.set("contractId", contractId)
      const { data } = await api.get(`/contracts/search/rag?${params}`)
      set({ ragResults: data.passages, isLoading: false })
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? "RAG search failed", isLoading: false })
    }
  },

  createRateAgreement: async (contractId, raData) => {
    set({ isLoading: true, error: null })
    try {
      await api.post(`/contracts/${contractId}/rate-agreements`, raData)
      await get().fetchContract(contractId)
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? "Failed to create rate agreement", isLoading: false })
      throw err
    }
  },

  deleteRateAgreement: async (contractId, raId) => {
    set({ isLoading: true, error: null })
    try {
      await api.delete(`/contracts/${contractId}/rate-agreements/${raId}`)
      await get().fetchContract(contractId)
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? "Failed to delete rate agreement", isLoading: false })
      throw err
    }
  },

  clearError: () => set({ error: null }),
  clearSelected: () => set({ selectedContract: null, ragResults: [] }),
}))
