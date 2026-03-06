import { useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useShipmentStore } from '@/stores/shipment-store'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, MapPin, Truck, Package, Calendar, Route, FileText } from 'lucide-react'

export function ShipmentDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { selectedShipment, isLoading, error, fetchShipment, clearSelectedShipment } = useShipmentStore()

  useEffect(() => {
    if (id) fetchShipment(id)
    return () => clearSelectedShipment()
  }, [id, fetchShipment, clearSelectedShipment])

  const formatDate = (dateStr: string | null | undefined) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString()
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => navigate('/shipments')}>
          <ArrowLeft className="mr-2 size-4" /> Back to Shipments
        </Button>
        <p className="text-muted-foreground">Loading shipment...</p>
      </div>
    )
  }

  if (error || !selectedShipment) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => navigate('/shipments')}>
          <ArrowLeft className="mr-2 size-4" /> Back to Shipments
        </Button>
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {error || 'Shipment not found'}
        </div>
      </div>
    )
  }

  const shipment = selectedShipment

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/shipments')}>
            <ArrowLeft className="mr-2 size-4" /> Back
          </Button>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Shipment Details</h2>
            <p className="text-muted-foreground mt-1">
              {shipment.origin ?? 'N/A'} → {shipment.destination ?? 'N/A'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="size-5" /> Route Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Origin</p>
                <p className="font-medium">{shipment.origin ?? '—'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Destination</p>
                <p className="font-medium">{shipment.destination ?? '—'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Distance</p>
                <p className="font-medium">{shipment.distance ? `${shipment.distance} mi` : '—'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Stop Count</p>
                <p className="font-medium">{shipment.stopCount ?? '—'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Truck className="size-5" /> Carrier & Dates
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Carrier</p>
                <p className="font-medium">{shipment.carrier?.name ?? '—'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Weight</p>
                <p className="font-medium">{shipment.weight ? `${shipment.weight} lbs` : '—'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Ship Date</p>
                <p className="font-medium">{formatDate(shipment.shipDate)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Delivery Date</p>
                <p className="font-medium">{formatDate(shipment.deliveryDate)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="size-5" /> Reference Numbers
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">BOL</p>
                <p className="font-medium font-mono">{shipment.bol ?? '—'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">PRO Number</p>
                <p className="font-medium font-mono">{shipment.proNumber ?? '—'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">PO Number</p>
                <p className="font-medium font-mono">{shipment.poNumber ?? '—'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {(shipment.originalRoute || shipment.actualRoute) && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Route className="size-5" /> Re-route Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Original Route</p>
                  <p className="font-medium">{shipment.originalRoute ?? '—'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Actual Route</p>
                  <p className="font-medium">{shipment.actualRoute ?? '—'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Original Distance</p>
                  <p className="font-medium">
                    {shipment.originalDistance ? `${shipment.originalDistance} mi` : '—'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Actual Distance</p>
                  <p className="font-medium">
                    {shipment.actualDistance ? `${shipment.actualDistance} mi` : '—'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {shipment.parentShipment && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="size-5" /> Parent Shipment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between p-3 rounded-md border">
              <div>
                <p className="font-medium">
                  {shipment.parentShipment.origin ?? 'N/A'} → {shipment.parentShipment.destination ?? 'N/A'}
                </p>
                <p className="text-sm text-muted-foreground">
                  BOL: {shipment.parentShipment.bol ?? 'N/A'} | Ship Date: {formatDate(shipment.parentShipment.shipDate)}
                </p>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link to={`/shipments/${shipment.parentShipment.id}`}>View</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {shipment.childShipments && shipment.childShipments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="size-5" /> Child Shipments ({shipment.childShipments.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {shipment.childShipments.map((child) => (
                <div key={child.id} className="flex items-center justify-between p-3 rounded-md border">
                  <div>
                    <p className="font-medium">
                      {child.origin ?? 'N/A'} → {child.destination ?? 'N/A'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      BOL: {child.bol ?? 'N/A'} | Ship Date: {formatDate(child.shipDate)}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link to={`/shipments/${child.id}`}>View</Link>
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="size-5" /> Timestamps
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Created</p>
              <p className="font-medium">{new Date(shipment.createdAt).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Last Updated</p>
              <p className="font-medium">{new Date(shipment.updatedAt).toLocaleString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
