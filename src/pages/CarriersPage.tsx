import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod/v4"
import { useCarrierStore, type Carrier } from "@/stores/carrier-store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import {
  Plus, Pencil, Trash2, X, Search, GitMerge,
  ChevronLeft, ChevronRight, ArrowUpDown,
} from "lucide-react"

const carrierSchema = z.object({
  name: z.string().min(1, "Name is required"),
  scac: z.string().optional(),
  mcNumber: z.string().optional(),
  dotNumber: z.string().optional(),
})

const mergerSchema = z.object({
  survivingCarrierId: z.string().min(1, "Surviving carrier is required"),
  effectiveDate: z.string().min(1, "Effective date is required"),
})

type CarrierForm = z.infer<typeof carrierSchema>
type MergerForm = z.infer<typeof mergerSchema>

export function CarriersPage() {
  const {
    carriers, meta, search, sortBy, sortOrder, page, isLoading, error,
    setSearch, setSort, setPage, fetchCarriers,
    createCarrier, updateCarrier, deleteCarrier,
    addAlias, removeAlias, recordMerger, clearError,
  } = useCarrierStore()

  const [showForm, setShowForm] = useState(false)
  const [editingCarrier, setEditingCarrier] = useState<Carrier | null>(null)
  const [mergingCarrier, setMergingCarrier] = useState<Carrier | null>(null)
  const [newAlias, setNewAlias] = useState<Record<string, string>>({})
  const [searchInput, setSearchInput] = useState(search)

  const carrierForm = useForm<CarrierForm>({
    resolver: zodResolver(carrierSchema),
    defaultValues: { name: "", scac: "", mcNumber: "", dotNumber: "" },
  })

  const mergerForm = useForm<MergerForm>({
    resolver: zodResolver(mergerSchema),
    defaultValues: { survivingCarrierId: "", effectiveDate: "" },
  })

  useEffect(() => { fetchCarriers() }, [fetchCarriers, search, sortBy, sortOrder, page])

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput), 300)
    return () => clearTimeout(t)
  }, [searchInput, setSearch])

  const resetCarrierForm = () => {
    carrierForm.reset({ name: "", scac: "", mcNumber: "", dotNumber: "" })
    setEditingCarrier(null)
    setShowForm(false)
    clearError()
  }

  const openMerger = (carrier: Carrier) => {
    setMergingCarrier(carrier)
    mergerForm.reset({ survivingCarrierId: "", effectiveDate: "" })
  }

  const onMergerSubmit = async (data: MergerForm) => {
    if (!mergingCarrier) return
    try {
      await recordMerger(mergingCarrier.id, data.survivingCarrierId, data.effectiveDate)
      setMergingCarrier(null)
    } catch { /* error in store */ }
  }

  const openEdit = (carrier: Carrier) => {
    setEditingCarrier(carrier)
    carrierForm.reset({
      name: carrier.name,
      scac: carrier.scac ?? "",
      mcNumber: carrier.mcNumber ?? "",
      dotNumber: carrier.dotNumber ?? "",
    })
    setShowForm(true)
  }

  const onCarrierSubmit = async (data: CarrierForm) => {
    const payload = {
      name: data.name,
      scac: data.scac || undefined,
      mcNumber: data.mcNumber || undefined,
      dotNumber: data.dotNumber || undefined,
    }
    try {
      if (editingCarrier) await updateCarrier(editingCarrier.id, payload)
      else await createCarrier(payload)
      resetCarrierForm()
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

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Search by name, SCAC, MC#, DOT#..."
          value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
      </div>

      {showForm && (
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={carrierForm.handleSubmit(onCarrierSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name *</Label>
                  <Input id="name" {...carrierForm.register("name")} aria-invalid={!!carrierForm.formState.errors.name} />
                  {carrierForm.formState.errors.name && (
                    <p className="text-xs text-destructive">{carrierForm.formState.errors.name.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="scac">SCAC</Label>
                  <Input id="scac" {...carrierForm.register("scac")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mcNumber">MC Number</Label>
                  <Input id="mcNumber" {...carrierForm.register("mcNumber")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dotNumber">DOT Number</Label>
                  <Input id="dotNumber" {...carrierForm.register("dotNumber")} />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={isLoading}>
                  {editingCarrier ? "Update" : "Create"}
                </Button>
                <Button type="button" variant="outline" onClick={resetCarrierForm}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {mergingCarrier && (
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={mergerForm.handleSubmit(onMergerSubmit)} className="space-y-4">
              <p className="text-sm">
                Record merger: <span className="font-medium">{mergingCarrier.name}</span> is being acquired by...
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="survivingCarrier">Surviving Carrier *</Label>
                  <select id="survivingCarrier"
                    className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm"
                    {...mergerForm.register("survivingCarrierId")}
                    aria-invalid={!!mergerForm.formState.errors.survivingCarrierId}>
                    <option value="">Select carrier</option>
                    {carriers
                      .filter((c) => c.id !== mergingCarrier.id && !c.mergedIntoId)
                      .map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                  </select>
                  {mergerForm.formState.errors.survivingCarrierId && (
                    <p className="text-xs text-destructive">{mergerForm.formState.errors.survivingCarrierId.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="effectiveDate">Effective Date *</Label>
                  <Input id="effectiveDate" type="date" {...mergerForm.register("effectiveDate")}
                    aria-invalid={!!mergerForm.formState.errors.effectiveDate} />
                  {mergerForm.formState.errors.effectiveDate && (
                    <p className="text-xs text-destructive">{mergerForm.formState.errors.effectiveDate.message}</p>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={isLoading}>Record Merger</Button>
                <Button type="button" variant="outline" onClick={() => setMergingCarrier(null)}>Cancel</Button>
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
                      {carrier.mergedIntoId
                        ? `→ ${carriers.find((c) => c.id === carrier.mergedIntoId)?.name ?? carrier.mergedIntoId.slice(0, 8)} (${carrier.mergerEffectiveDate ? new Date(carrier.mergerEffectiveDate).toLocaleDateString() : ""})`
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        {!carrier.mergedIntoId && (
                          <Button variant="ghost" size="icon-sm" onClick={() => openMerger(carrier)} aria-label="Record merger">
                            <GitMerge className="size-4" />
                          </Button>
                        )}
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
