import { create } from 'zustand'
import { api } from '@/lib/api'
import { PaginationMeta, defaultPaginationMeta } from '@/types/pagination'

export interface Carrier {
  id: string
  name: string
  scac: string | null
}

export interface Shipment {
  id: string
  carrierId: string
  origin: string | null
  destination: string | null
  weight: string | null
  distance: string | null
  stopCount: number | null
  bol: string | null
  proNumber: string | null
  poNumber: string | null
  shipDate: string | null
  deliveryDate: string | null
  parentShipmentId: string | null
  originalRoute: string | null
  actualRoute: string | null
  originalDistance: string | null
  actualDistance: string | null
  createdAt: string
  updatedAt: string
  carrier: Carrier | null
}

export interface ShipmentDetail extends Shipment {
  parentShipment: Shipment | null
  childShipments: Shipment[]
}

interface ShipmentState {
  shipments: Shipment[]
  selectedShipment: ShipmentDetail | null
  meta: PaginationMeta
  search: string
  carrierId: string
  sortBy: 'origin' | 'destination' | 'shipDate' | 'createdAt'
  sortOrder: 'asc' | 'desc'
  page: number
  limit: number
  isLoading: boolean
  error: string | null

  setSearch: (search: string) => void
  setCarrierId: (carrierId: string) => void
  setSort: (sortBy: 'origin' | 'destination' | 'shipDate' | 'createdAt', sortOrder: 'asc' | 'desc') => void
  setPage: (page: number) => void
  fetchShipments: () => Promise<void>
  fetchShipment: (id: string) => Promise<void>
  createShipment: (data: CreateShipmentData) => Promise<void>
  updateShipment: (id: string, data: UpdateShipmentData) => Promise<void>
  deleteShipment: (id: string) => Promise<void>
  clearSelectedShipment: () => void
  clearError: () => void
}

interface CreateShipmentData {
  carrierId: string
  origin?: string
  destination?: string
  weight?: number
  distance?: number
  stopCount?: number
  bol?: string
  proNumber?: string
  poNumber?: string
  shipDate?: string
  deliveryDate?: string
  parentShipmentId?: string
  originalRoute?: string
  actualRoute?: string
  originalDistance?: number
  actualDistance?: number
}

interface UpdateShipmentData {
  carrierId?: string
  origin?: string
  destination?: string
  weight?: number
  distance?: number
  stopCount?: number
  bol?: string
  proNumber?: string
  poNumber?: string
  shipDate?: string
  deliveryDate?: string
  parentShipmentId?: string | null
  originalRoute?: string
  actualRoute?: string
  originalDistance?: number
  actualDistance?: number
}

export const useShipmentStore = create<ShipmentState>((set, get) => ({
  shipments: [],
  selectedShipment: null,
  meta: defaultPaginationMeta,
  search: '',
  carrierId: '',
  sortBy: 'createdAt',
  sortOrder: 'desc',
  page: 1,
  limit: 20,
  isLoading: false,
  error: null,

  setSearch: (search) => set({ search, page: 1 }),
  setCarrierId: (carrierId) => set({ carrierId, page: 1 }),
  setSort: (sortBy, sortOrder) => set({ sortBy, sortOrder, page: 1 }),
  setPage: (page) => set({ page }),

  fetchShipments: async () => {
    const { search, carrierId, sortBy, sortOrder, page, limit } = get()
    set({ isLoading: true, error: null })
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (carrierId) params.set('carrierId', carrierId)
      params.set('sortBy', sortBy)
      params.set('sortOrder', sortOrder)
      params.set('page', String(page))
      params.set('limit', String(limit))
      const { data } = await api.get(`/shipments?${params}`)
      set({ shipments: data.data, meta: data.meta, isLoading: false })
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? 'Failed to load shipments', isLoading: false })
    }
  },

  fetchShipment: async (id: string) => {
    set({ isLoading: true, error: null })
    try {
      const { data } = await api.get(`/shipments/${id}`)
      set({ selectedShipment: data, isLoading: false })
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? 'Failed to load shipment', isLoading: false })
    }
  },

  createShipment: async (shipmentData) => {
    set({ isLoading: true, error: null })
    try {
      await api.post('/shipments', shipmentData)
      await get().fetchShipments()
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? 'Failed to create shipment', isLoading: false })
      throw err
    }
  },

  updateShipment: async (id, shipmentData) => {
    set({ isLoading: true, error: null })
    try {
      await api.patch(`/shipments/${id}`, shipmentData)
      await get().fetchShipments()
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? 'Failed to update shipment', isLoading: false })
      throw err
    }
  },

  deleteShipment: async (id) => {
    set({ isLoading: true, error: null })
    try {
      await api.delete(`/shipments/${id}`)
      await get().fetchShipments()
    } catch (err: any) {
      set({ error: err.response?.data?.message ?? 'Failed to delete shipment', isLoading: false })
      throw err
    }
  },

  clearSelectedShipment: () => set({ selectedShipment: null }),
  clearError: () => set({ error: null }),
}))
