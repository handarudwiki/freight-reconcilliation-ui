import { useEffect, useState, useRef } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod/v4"
import { useContractStore, type RateAgreement, type RagPassage } from "@/stores/contract-store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import {
  ArrowLeft, Upload, Search, FileText, ChevronDown, ChevronRight, Plus, Trash2,
} from "lucide-react"

const tierSchema = z.object({
  minWeight: z.string().optional(),
  maxWeight: z.string().optional(),
  baseRate: z.string().optional(),
  volumeThreshold: z.string().optional(),
  volumeDiscountPct: z.string().optional(),
})

const fuelFormulaSchema = z.object({
  referenceIndex: z.string().optional(),
  baseRate: z.string().optional(),
  calculationMethod: z.string().optional(),
  effectiveStart: z.string().optional(),
  effectiveEnd: z.string().optional(),
})

const accessorialSchema = z.object({
  chargeType: z.string().optional(),
  rate: z.string().optional(),
  conditions: z.string().optional(),
  effectiveStart: z.string().optional(),
  effectiveEnd: z.string().optional(),
})

const raFormSchema = z.object({
  origin: z.string().optional(),
  destination: z.string().optional(),
  laneKey: z.string().optional(),
  tiers: z.array(tierSchema),
  fuelFormulas: z.array(fuelFormulaSchema),
  accessorials: z.array(accessorialSchema),
})

type RaFormData = z.infer<typeof raFormSchema>

const emptyTier = () => ({ minWeight: "", maxWeight: "", baseRate: "", volumeThreshold: "", volumeDiscountPct: "" })
const emptyFuel = () => ({ referenceIndex: "", baseRate: "", calculationMethod: "", effectiveStart: "", effectiveEnd: "" })
const emptyAccessorial = () => ({ chargeType: "", rate: "", conditions: "", effectiveStart: "", effectiveEnd: "" })

export function ContractDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const {
    selectedContract, ragResults, isLoading, error,
    fetchContract, uploadPdf, searchRag,
    createRateAgreement, deleteRateAgreement,
    clearSelected, clearError,
  } = useContractStore()

  const [ragQuery, setRagQuery] = useState("")
  const [expandedRa, setExpandedRa] = useState<Set<string>>(new Set())
  const [showRaForm, setShowRaForm] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const raForm = useForm<RaFormData>({
    resolver: zodResolver(raFormSchema),
    defaultValues: {
      origin: "", destination: "", laneKey: "",
      tiers: [emptyTier()],
      fuelFormulas: [],
      accessorials: [],
    },
  })

  const { fields: tierFields, append: appendTier } = useFieldArray({ control: raForm.control, name: "tiers" })
  const { fields: fuelFields, append: appendFuel } = useFieldArray({ control: raForm.control, name: "fuelFormulas" })
  const { fields: accessorialFields, append: appendAccessorial } = useFieldArray({ control: raForm.control, name: "accessorials" })

  useEffect(() => {
    if (id) fetchContract(id)
    return () => clearSelected()
  }, [id, fetchContract, clearSelected])

  const handleUploadPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !id) return
    await uploadPdf(id, file)
    fetchContract(id)
  }

  const handleRagSearch = async () => {
    if (!ragQuery.trim()) return
    await searchRag(ragQuery, id)
  }

  const toggleRa = (raId: string) => {
    setExpandedRa((prev) => {
      const next = new Set(prev)
      if (next.has(raId)) next.delete(raId)
      else next.add(raId)
      return next
    })
  }

  const resetRaForm = () => {
    raForm.reset({
      origin: "", destination: "", laneKey: "",
      tiers: [emptyTier()],
      fuelFormulas: [],
      accessorials: [],
    })
    setShowRaForm(false)
  }

  const onCreateRa = async (data: RaFormData) => {
    if (!id) return
    const payload: any = {
      origin: data.origin || undefined,
      destination: data.destination || undefined,
      laneKey: data.laneKey || undefined,
    }
    const validTiers = data.tiers.filter((t) => t.baseRate)
    if (validTiers.length) {
      payload.tiers = validTiers.map((t) => ({
        minWeight: t.minWeight ? Number(t.minWeight) : undefined,
        maxWeight: t.maxWeight ? Number(t.maxWeight) : undefined,
        baseRate: t.baseRate ? Number(t.baseRate) : undefined,
        volumeThreshold: t.volumeThreshold ? Number(t.volumeThreshold) : undefined,
        volumeDiscountPct: t.volumeDiscountPct ? Number(t.volumeDiscountPct) : undefined,
      }))
    }
    const validFuels = data.fuelFormulas.filter((f) => f.referenceIndex || f.baseRate)
    if (validFuels.length) {
      payload.fuelFormulas = validFuels.map((f) => ({
        referenceIndex: f.referenceIndex || undefined,
        baseRate: f.baseRate ? Number(f.baseRate) : undefined,
        calculationMethod: f.calculationMethod || undefined,
        effectiveStart: f.effectiveStart || undefined,
        effectiveEnd: f.effectiveEnd || undefined,
      }))
    }
    const validAccessorials = data.accessorials.filter((a) => a.chargeType)
    if (validAccessorials.length) {
      payload.accessorials = validAccessorials.map((a) => ({
        chargeType: a.chargeType,
        rate: a.rate ? Number(a.rate) : undefined,
        conditions: a.conditions || undefined,
        effectiveStart: a.effectiveStart || undefined,
        effectiveEnd: a.effectiveEnd || undefined,
      }))
    }
    try {
      await createRateAgreement(id, payload)
      resetRaForm()
    } catch { /* error in store */ }
  }

  const handleDeleteRa = async (raId: string) => {
    if (!id) return
    await deleteRateAgreement(id, raId)
  }

  const formatDate = (d: string | null | undefined) =>
    d ? new Date(d).toLocaleDateString() : "—"

  if (isLoading && !selectedContract) {
    return <p className="text-muted-foreground p-6">Loading contract...</p>
  }

  if (!selectedContract) {
    return (
      <div className="space-y-4 p-6">
        {error && <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
        <p className="text-muted-foreground">Contract not found.</p>
        <Button variant="outline" onClick={() => navigate("/contracts")}>
          <ArrowLeft className="mr-2 size-4" /> Back to Contracts
        </Button>
      </div>
    )
  }

  const contract = selectedContract

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon-sm" onClick={() => navigate("/contracts")} aria-label="Back">
          <ArrowLeft className="size-4" />
        </Button>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{contract.name}</h2>
          <p className="text-muted-foreground text-sm">
            {formatDate(contract.effectiveStart)} – {formatDate(contract.effectiveEnd)}
            <span className={`ml-3 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
              contract.status === "active" ? "bg-green-100 text-green-700" :
              contract.status === "expired" ? "bg-red-100 text-red-700" :
              "bg-gray-100 text-gray-700"
            }`}>{contract.status}</span>
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive flex items-center justify-between">
          {error}
          <Button variant="ghost" size="xs" onClick={clearError}>Dismiss</Button>
        </div>
      )}

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="size-5 text-muted-foreground" />
              <div>
                <h3 className="text-sm font-medium">Contract PDF</h3>
                <p className="text-xs text-muted-foreground">Upload a PDF to enable RAG search over contract terms</p>
              </div>
            </div>
            <div>
              <input ref={fileInputRef} type="file" accept=".pdf" className="hidden" onChange={handleUploadPdf} />
              <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} disabled={isLoading}>
                <Upload className="mr-2 size-4" /> Upload PDF
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <h3 className="text-sm font-medium">Contract Search (RAG)</h3>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search contract terms, clauses, exceptions..."
                value={ragQuery} onChange={(e) => setRagQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleRagSearch() } }} />
            </div>
            <Button onClick={handleRagSearch} disabled={isLoading || !ragQuery.trim()}>Search</Button>
          </div>
          {ragResults.length > 0 && (
            <div className="space-y-3">
              {ragResults.map((passage: RagPassage, i: number) => (
                <div key={i} className="rounded-md border p-3 space-y-1">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{passage.sourceDocument} — Page {passage.pageNumber}</span>
                    <span className={`rounded-full px-2 py-0.5 font-medium ${
                      passage.relevanceScore > 0.7 ? "bg-green-100 text-green-700" :
                      passage.relevanceScore > 0.4 ? "bg-yellow-100 text-yellow-700" :
                      "bg-gray-100 text-gray-700"
                    }`}>
                      {(passage.relevanceScore * 100).toFixed(0)}% match
                    </span>
                  </div>
                  <p className="text-sm">{passage.text}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Rate Agreements ({contract.rateAgreements?.length ?? 0})</h3>
          {!showRaForm && (
            <Button size="sm" onClick={() => setShowRaForm(true)}>
              <Plus className="mr-2 size-4" /> Add Rate Agreement
            </Button>
          )}
        </div>

        {showRaForm && (
          <Card>
            <CardContent className="pt-6">
              <form onSubmit={raForm.handleSubmit(onCreateRa)} className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="ra-origin">Origin</Label>
                    <Input id="ra-origin" placeholder="e.g. Chicago, IL" {...raForm.register("origin")} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ra-destination">Destination</Label>
                    <Input id="ra-destination" placeholder="e.g. Dallas, TX" {...raForm.register("destination")} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ra-lane">Lane Key</Label>
                    <Input id="ra-lane" placeholder="e.g. CHI-DAL" {...raForm.register("laneKey")} />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Rate Tiers</Label>
                    <Button type="button" variant="outline" size="xs" onClick={() => appendTier(emptyTier())}>
                      <Plus className="mr-1 size-3" /> Tier
                    </Button>
                  </div>
                  {tierFields.map((_, i) => (
                    <div key={i} className="grid grid-cols-5 gap-2">
                      <Input placeholder="Min Weight" type="number" {...raForm.register(`tiers.${i}.minWeight`)} />
                      <Input placeholder="Max Weight" type="number" {...raForm.register(`tiers.${i}.maxWeight`)} />
                      <Input placeholder="Base Rate" type="number" step="0.01" {...raForm.register(`tiers.${i}.baseRate`)} />
                      <Input placeholder="Vol. Threshold" type="number" {...raForm.register(`tiers.${i}.volumeThreshold`)} />
                      <Input placeholder="Discount %" type="number" step="0.01" {...raForm.register(`tiers.${i}.volumeDiscountPct`)} />
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Fuel Surcharge Formulas</Label>
                    <Button type="button" variant="outline" size="xs" onClick={() => appendFuel(emptyFuel())}>
                      <Plus className="mr-1 size-3" /> Fuel Formula
                    </Button>
                  </div>
                  {fuelFields.map((_, i) => (
                    <div key={i} className="grid grid-cols-5 gap-2">
                      <Input placeholder="Ref Index" {...raForm.register(`fuelFormulas.${i}.referenceIndex`)} />
                      <Input placeholder="Base Rate" type="number" step="0.01" {...raForm.register(`fuelFormulas.${i}.baseRate`)} />
                      <Input placeholder="Method" {...raForm.register(`fuelFormulas.${i}.calculationMethod`)} />
                      <Input type="date" {...raForm.register(`fuelFormulas.${i}.effectiveStart`)} />
                      <Input type="date" {...raForm.register(`fuelFormulas.${i}.effectiveEnd`)} />
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Accessorial Schedules</Label>
                    <Button type="button" variant="outline" size="xs" onClick={() => appendAccessorial(emptyAccessorial())}>
                      <Plus className="mr-1 size-3" /> Accessorial
                    </Button>
                  </div>
                  {accessorialFields.map((_, i) => (
                    <div key={i} className="grid grid-cols-5 gap-2">
                      <Input placeholder="Charge Type" {...raForm.register(`accessorials.${i}.chargeType`)} />
                      <Input placeholder="Rate" type="number" step="0.01" {...raForm.register(`accessorials.${i}.rate`)} />
                      <Input placeholder="Conditions" {...raForm.register(`accessorials.${i}.conditions`)} />
                      <Input type="date" {...raForm.register(`accessorials.${i}.effectiveStart`)} />
                      <Input type="date" {...raForm.register(`accessorials.${i}.effectiveEnd`)} />
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Button type="submit" disabled={isLoading}>Create</Button>
                  <Button type="button" variant="outline" onClick={resetRaForm}>Cancel</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {!contract.rateAgreements?.length && !showRaForm ? (
          <p className="text-muted-foreground text-sm">No rate agreements defined for this contract.</p>
        ) : (
          contract.rateAgreements?.map((ra: RateAgreement) => (
            <RateAgreementCard key={ra.id} ra={ra} expanded={expandedRa.has(ra.id)}
              onToggle={() => toggleRa(ra.id)} onDelete={() => handleDeleteRa(ra.id)} />
          ))
        )}
      </div>
    </div>
  )
}

function RateAgreementCard({ ra, expanded, onToggle, onDelete }: { ra: RateAgreement; expanded: boolean; onToggle: () => void; onDelete: () => void }) {
  const formatDate = (d: string | null | undefined) => d ? new Date(d).toLocaleDateString() : "—"

  return (
    <Card>
      <CardContent className="pt-4 space-y-3">
        <div className="flex items-center justify-between">
          <button className="flex flex-1 items-center justify-between text-left" onClick={onToggle}>
            <div>
              <span className="font-medium text-sm">
                {ra.origin ?? "Any"} → {ra.destination ?? "Any"}
              </span>
              {ra.laneKey && <span className="ml-2 text-xs text-muted-foreground">({ra.laneKey})</span>}
            </div>
            {expanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
          </button>
          <Button variant="ghost" size="icon-sm" onClick={onDelete} aria-label="Delete rate agreement" className="ml-2">
            <Trash2 className="size-4" />
          </Button>
        </div>

        {expanded && (
          <div className="space-y-4 pt-2">
            {ra.tiers.length > 0 && (
              <div>
                <h4 className="text-xs font-medium text-muted-foreground mb-2">Rate Tiers</h4>
                <div className="rounded-md border">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="px-3 py-2 text-left">Min Weight</th>
                        <th className="px-3 py-2 text-left">Max Weight</th>
                        <th className="px-3 py-2 text-left">Base Rate</th>
                        <th className="px-3 py-2 text-left">Volume Threshold</th>
                        <th className="px-3 py-2 text-left">Volume Discount %</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ra.tiers.map((tier) => (
                        <tr key={tier.id} className="border-b">
                          <td className="px-3 py-2">{tier.minWeight ?? "—"}</td>
                          <td className="px-3 py-2">{tier.maxWeight ?? "—"}</td>
                          <td className="px-3 py-2">{tier.baseRate ?? "—"}</td>
                          <td className="px-3 py-2">{tier.volumeThreshold ?? "—"}</td>
                          <td className="px-3 py-2">{tier.volumeDiscountPct ? `${tier.volumeDiscountPct}%` : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {ra.fuelFormulas.length > 0 && (
              <div>
                <h4 className="text-xs font-medium text-muted-foreground mb-2">Fuel Surcharge Formulas</h4>
                <div className="rounded-md border">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="px-3 py-2 text-left">Reference Index</th>
                        <th className="px-3 py-2 text-left">Base Rate</th>
                        <th className="px-3 py-2 text-left">Method</th>
                        <th className="px-3 py-2 text-left">Effective Start</th>
                        <th className="px-3 py-2 text-left">Effective End</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ra.fuelFormulas.map((f) => (
                        <tr key={f.id} className="border-b">
                          <td className="px-3 py-2">{f.referenceIndex ?? "—"}</td>
                          <td className="px-3 py-2">{f.baseRate ?? "—"}</td>
                          <td className="px-3 py-2">{f.calculationMethod ?? "—"}</td>
                          <td className="px-3 py-2">{formatDate(f.effectiveStart)}</td>
                          <td className="px-3 py-2">{formatDate(f.effectiveEnd)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {ra.accessorials.length > 0 && (
              <div>
                <h4 className="text-xs font-medium text-muted-foreground mb-2">Accessorial Schedules</h4>
                <div className="rounded-md border">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="px-3 py-2 text-left">Charge Type</th>
                        <th className="px-3 py-2 text-left">Rate</th>
                        <th className="px-3 py-2 text-left">Conditions</th>
                        <th className="px-3 py-2 text-left">Effective Start</th>
                        <th className="px-3 py-2 text-left">Effective End</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ra.accessorials.map((a) => (
                        <tr key={a.id} className="border-b">
                          <td className="px-3 py-2 font-medium">{a.chargeType}</td>
                          <td className="px-3 py-2">{a.rate ?? "—"}</td>
                          <td className="px-3 py-2">{a.conditions ?? "—"}</td>
                          <td className="px-3 py-2">{formatDate(a.effectiveStart)}</td>
                          <td className="px-3 py-2">{formatDate(a.effectiveEnd)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {ra.tiers.length === 0 && ra.fuelFormulas.length === 0 && ra.accessorials.length === 0 && (
              <p className="text-xs text-muted-foreground">No tiers, formulas, or accessorials defined.</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
