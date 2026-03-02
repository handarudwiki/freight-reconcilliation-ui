import { useEffect, useState } from "react"
import { useCarrierStore, type Carrier } from "@/stores/carrier-store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import {
  Plus, Pencil, Trash2, X, Search,
  ChevronLeft, ChevronRight, ArrowUpDown,
} from "lucide-react"

export function CarriersPage() {
  const {
    carriers, meta, search, sortBy, sortOrder, page, isLoading, error,
    setSearch, setSort, setPage, fetchCarriers,
    createCarrier, updateCarrier, deleteCarrier,
    addAlias, removeAlias, clearError,
  } = useCarrierStore()

  const [showForm, setShowForm] = useState(false)
  const [editingCarrier, setEditingCarrier] = useState<Carrier | null>(null)
  const [newAlias, setNewAlias] = useState<Record<string, string>>({})
  const [searchInput, setSearchInput] = useState(search)
  const [formData, setFormData] = useState({
    name: "", scac: "", mcNumber: "", dotNumber: "",
  })

  useEffect(() => { fetchCarriers() }, [fetchCarriers, search, sortBy, sortOrder, page])

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput), 300)
    return () => clearTimeout(t)
  }, [searchInput, setSearch])

  const resetForm = () => {
    setFormData({ name: "", scac: "", mcNumber: "", dotNumber: "" })
    setEditingCarrier(null)
    setShowForm(false)
    clearError()
  }

  const openEdit = (carrier: Carrier) => {
    setEditingCarrier(carrier)
    setFormData({
      name: carrier.name,
      scac: carrier.scac ?? "",
      mcNumber: carrier.mcNumber ?? "",
      dotNumber: carrier.dotNumber ?? "",
    })
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload = {
      name: formData.name,
      scac: formData.scac || undefined,
      mcNumber: formData.mcNumber || undefined,
      dotNumber: formData.dotNumber || undefined,
    }
    try {
      if (editingCarrier) await updateCarrier(editingCarrier.id, payload)
      else await createCarrier(payload)
      resetForm()
    } catch { /* error in store */ }
  }

  const handleAddAlias = async (carrierId: string) => {
    const alias = newAlias[carrierId]?.trim()
    if (!alias) return
    await addAlias(carrierId, alias)
    setNewAlias((prev) => ({ ...prev, [carrierId]: "" }))
  }

  const toggleSort = (col: "name" | "scac" | "createdAt") => {
    if (sortBy === col) setSort(col, sortOrder === "asc" ? "desc" : "asc")
    else setSort(col, "asc")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Carriers</h2>
          <p className="text-muted-foreground mt-1">
            Manage carrier directory, aliases, and merger history.
          </p>
        </div>
        {!showForm && (
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 size-4" /> Add Carrier
          </Button>
        )}
      </div>

      {error && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
      )}

      {/* Search bar */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Search by name, SCAC, MC#, DOT#..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
      </div>

      {showForm && (
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name *</Label>
                  <Input id="name" value={formData.name}
                    onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="scac">SCAC</Label>
                  <Input id="scac" value={formData.scac}
                    onChange={(e) => setFormData((p) => ({ ...p, scac: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mcNumber">MC Number</Label>
                  <Input id="mcNumber" value={formData.mcNumber}
                    onChange={(e) => setFormData((p) => ({ ...p, mcNumber: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dotNumber">DOT Number</Label>
                  <Input id="dotNumber" value={formData.dotNumber}
                    onChange={(e) => setFormData((p) => ({ ...p, dotNumber: e.target.value }))} />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={isLoading}>
                  {editingCarrier ? "Update" : "Create"}
                </Button>
                <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {isLoading && carriers.length === 0 ? (
        <p className="text-muted-foreground">Loading carriers...</p>
      ) : carriers.length === 0 && !search ? (
        <p className="text-muted-foreground">No carriers found. Add one to get started.</p>
      ) : carriers.length === 0 && search ? (
        <p className="text-muted-foreground">No carriers match your search.</p>
      ) : (
        <>
          <div className="rounded-md border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium">
                    <button className="inline-flex items-center gap-1" onClick={() => toggleSort("name")}>
                      Name <ArrowUpDown className="size-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left font-medium">
                    <button className="inline-flex items-center gap-1" onClick={() => toggleSort("scac")}>
                      SCAC <ArrowUpDown className="size-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left font-medium">MC #</th>
                  <th className="px-4 py-3 text-left font-medium">DOT #</th>
                  <th className="px-4 py-3 text-left font-medium">Aliases</th>
                  <th className="px-4 py-3 text-left font-medium">Merged Into</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {carriers.map((carrier) => (
                  <tr key={carrier.id} className="border-b">
                    <td className="px-4 py-3 font-medium">{carrier.name}</td>
                    <td className="px-4 py-3">{carrier.scac ?? "—"}</td>
                    <td className="px-4 py-3">{carrier.mcNumber ?? "—"}</td>
                    <td className="px-4 py-3">{carrier.dotNumber ?? "—"}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {carrier.aliases.map((a) => (
                          <span key={a.id}
                            className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs">
                            {a.alias}
                            <button onClick={() => removeAlias(carrier.id, a.id)}
                              className="text-muted-foreground hover:text-destructive"
                              aria-label={`Remove alias ${a.alias}`}>
                              <X className="size-3" />
                            </button>
                          </span>
                        ))}
                        <div className="flex items-center gap-1">
                          <Input className="h-6 w-24 text-xs" placeholder="Add alias"
                            value={newAlias[carrier.id] ?? ""}
                            onChange={(e) => setNewAlias((p) => ({ ...p, [carrier.id]: e.target.value }))}
                            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddAlias(carrier.id) } }} />
                          <Button variant="ghost" size="icon-sm"
                            onClick={() => handleAddAlias(carrier.id)} aria-label="Add alias">
                            <Plus className="size-3" />
                          </Button>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {carrier.mergedIntoId ? `Merged (${carrier.mergerEffectiveDate ?? ""})` : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon-sm" onClick={() => openEdit(carrier)} aria-label="Edit carrier">
                          <Pencil className="size-4" />
                        </Button>
                        <Button variant="ghost" size="icon-sm" onClick={() => deleteCarrier(carrier.id)} aria-label="Delete carrier">
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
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
