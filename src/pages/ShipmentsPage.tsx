import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod/v4'
import { useShipmentStore, type Shipment } from '@/stores/shipment-store'
import { useCarrierStore } from '@/stores/carrier-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import {
  Plus, Pencil, Trash2, Search, Eye,
  ChevronLeft, ChevronRight, ArrowUpDown, MapPin, Truck,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const shipmentSchema = z.object({
  carrierId: z.string().min(1, 'Carrier is required'),
  origin: z.string().optional(),
  destination: z.string().optional(),
  weight: z.string().optional(),
  distance: z.string().optional(),
  stopCount: z.string().optional(),
  bol: z.string().optional(),
  proNumber: z.string().optional(),
  poNumber: z.string().optional(),
  shipDate: z.string().optional(),
  deliveryDate: z.string().optional(),
  parentShipmentId: z.string().optional(),
  originalRoute: z.string().optional(),
  actualRoute: z.string().optional(),
  originalDistance: z.string().optional(),
  actualDistance: z.string().optional(),
})

type ShipmentForm = z.infer<typeof shipmentSchema>

export function ShipmentsPage() {
  const {
    shipments, meta, search, sortBy, sortOrder, page, isLoading, error,
    setSearch, setSort, setPage, fetchShipments,
    createShipment, updateShipment, deleteShipment, clearError,
  } = useShipmentStore()

  const { carriers, fetchCarriers } = useCarrierStore()

  const [showForm, setShowForm] = useState(false)
  const [editingShipment, setEditingShipment] = useState<Shipment | null>(null)
  const [searchInput, setSearchInput] = useState(search)

  const form = useForm<ShipmentForm>({
    resolver: zodResolver(shipmentSchema),
    defaultValues: {
      carrierId: '', origin: '', destination: '', weight: '', distance: '',
      stopCount: '', bol: '', proNumber: '', poNumber: '', shipDate: '',
      deliveryDate: '', parentShipmentId: '', originalRoute: '', actualRoute: '',
      originalDistance: '', actualDistance: '',
    },
  })

  useEffect(() => {
    fetchCarriers()
  }, [fetchCarriers])

  useEffect(() => {
    fetchShipments()
  }, [fetchShipments, search, sortBy, sortOrder, page])

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput), 300)
    return () => clearTimeout(t)
  }, [searchInput, setSearch])

  const resetForm = () => {
    form.reset({
      carrierId: '', origin: '', destination: '', weight: '', distance: '',
      stopCount: '', bol: '', proNumber: '', poNumber: '', shipDate: '',
      deliveryDate: '', parentShipmentId: '', originalRoute: '', actualRoute: '',
      originalDistance: '', actualDistance: '',
    })
    setEditingShipment(null)
    setShowForm(false)
    clearError()
  }

  const openEdit = (shipment: Shipment) => {
    setEditingShipment(shipment)
    form.reset({
      carrierId: shipment.carrierId,
      origin: shipment.origin ?? '',
      destination: shipment.destination ?? '',
      weight: shipment.weight ?? '',
      distance: shipment.distance ?? '',
      stopCount: shipment.stopCount?.toString() ?? '',
      bol: shipment.bol ?? '',
      proNumber: shipment.proNumber ?? '',
      poNumber: shipment.poNumber ?? '',
      shipDate: shipment.shipDate ? shipment.shipDate.split('T')[0] : '',
      deliveryDate: shipment.deliveryDate ? shipment.deliveryDate.split('T')[0] : '',
      parentShipmentId: shipment.parentShipmentId ?? '',
      originalRoute: shipment.originalRoute ?? '',
      actualRoute: shipment.actualRoute ?? '',
      originalDistance: shipment.originalDistance ?? '',
      actualDistance: shipment.actualDistance ?? '',
    })
    setShowForm(true)
  }

  const onSubmit = async (data: ShipmentForm) => {
    const payload = {
      carrierId: data.carrierId,
      origin: data.origin || undefined,
      destination: data.destination || undefined,
      weight: data.weight ? parseFloat(data.weight) : undefined,
      distance: data.distance ? parseFloat(data.distance) : undefined,
      stopCount: data.stopCount ? parseInt(data.stopCount, 10) : undefined,
      bol: data.bol || undefined,
      proNumber: data.proNumber || undefined,
      poNumber: data.poNumber || undefined,
      shipDate: data.shipDate || undefined,
      deliveryDate: data.deliveryDate || undefined,
      parentShipmentId: data.parentShipmentId || undefined,
      originalRoute: data.originalRoute || undefined,
      actualRoute: data.actualRoute || undefined,
      originalDistance: data.originalDistance ? parseFloat(data.originalDistance) : undefined,
      actualDistance: data.actualDistance ? parseFloat(data.actualDistance) : undefined,
    }
    try {
      if (editingShipment) await updateShipment(editingShipment.id, payload)
      else await createShipment(payload)
      resetForm()
    } catch { /* error in store */ }
  }

  const toggleSort = (col: 'origin' | 'destination' | 'shipDate' | 'createdAt') => {
    if (sortBy === col) setSort(col, sortOrder === 'asc' ? 'desc' : 'asc')
    else setSort(col, 'asc')
  }

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Shipments</h2>
          <p className="text-muted-foreground mt-1">Track and manage shipment records.</p>
        </div>
        {!showForm && (
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 size-4" /> Add Shipment
          </Button>
        )}
      </div>

      {error && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
      )}

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Search by origin, destination, BOL, PRO#..."
          value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
      </div>


      {showForm && (
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="carrierId">Carrier *</Label>
                  <select id="carrierId"
                    className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm"
                    {...form.register('carrierId')} aria-invalid={!!form.formState.errors.carrierId}>
                    <option value="">Select carrier</option>
                    {carriers.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
                  </select>
                  {form.formState.errors.carrierId && (
                    <p className="text-xs text-destructive">{form.formState.errors.carrierId.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="origin">Origin</Label>
                  <Input id="origin" {...form.register('origin')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="destination">Destination</Label>
                  <Input id="destination" {...form.register('destination')} />
                </div>
              </div>
              <div className="grid grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="weight">Weight</Label>
                  <Input id="weight" type="number" step="0.01" {...form.register('weight')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="distance">Distance</Label>
                  <Input id="distance" type="number" step="0.01" {...form.register('distance')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stopCount">Stop Count</Label>
                  <Input id="stopCount" type="number" {...form.register('stopCount')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="parentShipmentId">Parent Shipment</Label>
                  <select id="parentShipmentId"
                    className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm"
                    {...form.register('parentShipmentId')}>
                    <option value="">None</option>
                    {shipments.filter((s) => s.id !== editingShipment?.id).map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.origin ?? 'N/A'} → {s.destination ?? 'N/A'} ({s.bol ?? s.id.slice(0, 8)})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bol">BOL</Label>
                  <Input id="bol" {...form.register('bol')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="proNumber">PRO Number</Label>
                  <Input id="proNumber" {...form.register('proNumber')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="poNumber">PO Number</Label>
                  <Input id="poNumber" {...form.register('poNumber')} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="shipDate">Ship Date</Label>
                  <Input id="shipDate" type="date" {...form.register('shipDate')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="deliveryDate">Delivery Date</Label>
                  <Input id="deliveryDate" type="date" {...form.register('deliveryDate')} />
                </div>
              </div>
              <div className="border-t pt-4">
                <p className="text-sm font-medium mb-3">Re-route Tracking (optional)</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="originalRoute">Original Route</Label>
                    <Input id="originalRoute" {...form.register('originalRoute')} placeholder="e.g., LAX → ORD → JFK" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="actualRoute">Actual Route</Label>
                    <Input id="actualRoute" {...form.register('actualRoute')} placeholder="e.g., LAX → DFW → JFK" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="originalDistance">Original Distance</Label>
                    <Input id="originalDistance" type="number" step="0.01" {...form.register('originalDistance')} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="actualDistance">Actual Distance</Label>
                    <Input id="actualDistance" type="number" step="0.01" {...form.register('actualDistance')} />
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={isLoading}>{editingShipment ? 'Update' : 'Create'}</Button>
                <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}


      {isLoading && shipments.length === 0 ? (
        <p className="text-muted-foreground">Loading shipments...</p>
      ) : shipments.length === 0 && !search ? (
        <p className="text-muted-foreground">No shipments found. Add one to get started.</p>
      ) : shipments.length === 0 && search ? (
        <p className="text-muted-foreground">No shipments match your search.</p>
      ) : (
        <>
          <div className="rounded-md border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium">
                    <button className="inline-flex items-center gap-1" onClick={() => toggleSort('origin')}>
                      Origin <ArrowUpDown className="size-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left font-medium">
                    <button className="inline-flex items-center gap-1" onClick={() => toggleSort('destination')}>
                      Destination <ArrowUpDown className="size-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left font-medium">Carrier</th>
                  <th className="px-4 py-3 text-left font-medium">BOL / PRO#</th>
                  <th className="px-4 py-3 text-left font-medium">
                    <button className="inline-flex items-center gap-1" onClick={() => toggleSort('shipDate')}>
                      Ship Date <ArrowUpDown className="size-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left font-medium">Weight / Distance</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {shipments.map((shipment) => (
                  <tr key={shipment.id} className="border-b">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <MapPin className="size-4 text-muted-foreground" />
                        {shipment.origin ?? '—'}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <MapPin className="size-4 text-muted-foreground" />
                        {shipment.destination ?? '—'}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Truck className="size-4 text-muted-foreground" />
                        {shipment.carrier?.name ?? '—'}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs">
                        {shipment.bol && <div>BOL: {shipment.bol}</div>}
                        {shipment.proNumber && <div>PRO: {shipment.proNumber}</div>}
                        {!shipment.bol && !shipment.proNumber && '—'}
                      </div>
                    </td>
                    <td className="px-4 py-3">{formatDate(shipment.shipDate)}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {shipment.weight && <div>{shipment.weight} lbs</div>}
                      {shipment.distance && <div>{shipment.distance} mi</div>}
                      {!shipment.weight && !shipment.distance && '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon-sm" asChild aria-label="View shipment">
                          <Link to={`/shipments/${shipment.id}`}><Eye className="size-4" /></Link>
                        </Button>
                        <Button variant="ghost" size="icon-sm" onClick={() => openEdit(shipment)} aria-label="Edit shipment">
                          <Pencil className="size-4" />
                        </Button>
                        <Button variant="ghost" size="icon-sm" onClick={() => deleteShipment(shipment.id)} aria-label="Delete shipment">
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              Showing {(meta.page - 1) * meta.limit + 1}–{Math.min(meta.page * meta.limit, meta.total)} of {meta.total}
            </span>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                <ChevronLeft className="size-4" /> Previous
              </Button>
              <span>Page {meta.page} of {meta.totalPages}</span>
              <Button variant="outline" size="sm" disabled={page >= meta.totalPages} onClick={() => setPage(page + 1)}>
                Next <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
