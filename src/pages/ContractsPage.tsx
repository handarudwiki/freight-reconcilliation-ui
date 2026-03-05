import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod/v4"
import { useNavigate } from "react-router-dom"
import { useContractStore, type Contract } from "@/stores/contract-store"
import { useCarrierStore } from "@/stores/carrier-store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import {
  Plus, Pencil, Trash2, Search, Eye,
  ChevronLeft, ChevronRight, ArrowUpDown,
} from "lucide-react"

const editContractSchema = z.object({
  name: z.string().min(1, "Name is required"),
  effectiveStart: z.string().optional(),
  effectiveEnd: z.string().optional(),
  status: z.string(),
})

type EditContractForm = z.infer<typeof editContractSchema>

export function ContractsPage() {
  const {
    contracts, meta, search, sortBy, sortOrder, page, isLoading, error,
    setSearch, setSort, setPage, fetchContracts,
    updateContract, deleteContract, clearError,
  } = useContractStore()
  const { carriers, fetchCarriers } = useCarrierStore()
  const navigate = useNavigate()

  const [editingContract, setEditingContract] = useState<Contract | null>(null)
  const [searchInput, setSearchInput] = useState(search)

  const form = useForm<EditContractForm>({
    resolver: zodResolver(editContractSchema),
    defaultValues: { name: "", effectiveStart: "", effectiveEnd: "", status: "active" },
  })

  useEffect(() => { fetchContracts() }, [fetchContracts, search, sortBy, sortOrder, page])
  useEffect(() => { fetchCarriers() }, [fetchCarriers])

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput), 300)
    return () => clearTimeout(t)
  }, [searchInput, setSearch])

  const resetForm = () => {
    form.reset({ name: "", effectiveStart: "", effectiveEnd: "", status: "active" })
    setEditingContract(null)
    clearError()
  }

  const openEdit = (contract: Contract) => {
    setEditingContract(contract)
    form.reset({
      name: contract.name,
      effectiveStart: contract.effectiveStart?.split("T")[0] ?? "",
      effectiveEnd: contract.effectiveEnd?.split("T")[0] ?? "",
      status: contract.status,
    })
  }

  const onSubmit = async (data: EditContractForm) => {
    if (!editingContract) return
    const payload = {
      name: data.name,
      effectiveStart: data.effectiveStart || undefined,
      effectiveEnd: data.effectiveEnd || undefined,
      status: data.status || undefined,
    }
    try {
      await updateContract(editingContract.id, payload)
      resetForm()
    } catch { /* error in store */ }
  }

  const toggleSort = (col: "name" | "effectiveStart" | "createdAt") => {
    if (sortBy === col) setSort(col, sortOrder === "asc" ? "desc" : "asc")
    else setSort(col, "asc")
  }

  const carrierName = (carrierId: string) =>
    carriers.find((c) => c.id === carrierId)?.name ?? carrierId.slice(0, 8)

  const formatDate = (d: string | null) =>
    d ? new Date(d).toLocaleDateString() : "—"

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Contracts</h2>
          <p className="text-muted-foreground mt-1">Manage rate agreements and contract documents.</p>
        </div>
        <Button onClick={() => navigate("/contracts/new")}>
          <Plus className="mr-2 size-4" /> Add Contract
        </Button>
      </div>

      {error && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
      )}

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Search contracts..." value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)} />
      </div>

      {editingContract && (
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <p className="text-sm font-medium">Editing: {editingContract.name}</p>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name *</Label>
                  <Input id="name" {...form.register("name")} aria-invalid={!!form.formState.errors.name} />
                  {form.formState.errors.name && (
                    <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <select id="status" className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm"
                    {...form.register("status")}>
                    <option value="active">Active</option>
                    <option value="expired">Expired</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="effectiveStart">Effective Start</Label>
                  <Input id="effectiveStart" type="date" {...form.register("effectiveStart")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="effectiveEnd">Effective End</Label>
                  <Input id="effectiveEnd" type="date" {...form.register("effectiveEnd")} />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={isLoading}>Update</Button>
                <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {isLoading && contracts.length === 0 ? (
        <p className="text-muted-foreground">Loading contracts...</p>
      ) : contracts.length === 0 && !search ? (
        <p className="text-muted-foreground">No contracts found. Add one to get started.</p>
      ) : contracts.length === 0 && search ? (
        <p className="text-muted-foreground">No contracts match your search.</p>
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
                  <th className="px-4 py-3 text-left font-medium">Carrier</th>
                  <th className="px-4 py-3 text-left font-medium">
                    <button className="inline-flex items-center gap-1" onClick={() => toggleSort("effectiveStart")}>
                      Effective Start <ArrowUpDown className="size-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left font-medium">Effective End</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">
                    <button className="inline-flex items-center gap-1" onClick={() => toggleSort("createdAt")}>
                      Created <ArrowUpDown className="size-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {contracts.map((contract) => (
                  <tr key={contract.id} className="border-b">
                    <td className="px-4 py-3 font-medium">{contract.name}</td>
                    <td className="px-4 py-3">{carrierName(contract.carrierId)}</td>
                    <td className="px-4 py-3">{formatDate(contract.effectiveStart)}</td>
                    <td className="px-4 py-3">{formatDate(contract.effectiveEnd)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                        contract.status === "active" ? "bg-green-100 text-green-700" :
                        contract.status === "expired" ? "bg-red-100 text-red-700" :
                        "bg-gray-100 text-gray-700"
                      }`}>
                        {contract.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(contract.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon-sm" onClick={() => navigate(`/contracts/${contract.id}`)} aria-label="View contract">
                          <Eye className="size-4" />
                        </Button>
                        <Button variant="ghost" size="icon-sm" onClick={() => openEdit(contract)} aria-label="Edit contract">
                          <Pencil className="size-4" />
                        </Button>
                        <Button variant="ghost" size="icon-sm" onClick={() => deleteContract(contract.id)} aria-label="Delete contract">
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
