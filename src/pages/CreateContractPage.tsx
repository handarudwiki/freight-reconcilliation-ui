import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod/v4"
import { useContractStore } from "@/stores/contract-store"
import { useCarrierStore } from "@/stores/carrier-store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft, Plus, Trash2 } from "lucide-react"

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

const rateAgreementSchema = z.object({
  origin: z.string().optional(),
  destination: z.string().optional(),
  laneKey: z.string().optional(),
  tiers: z.array(tierSchema),
  fuelFormulas: z.array(fuelFormulaSchema),
  accessorials: z.array(accessorialSchema),
})

const contractSchema = z.object({
  name: z.string().min(1, "Name is required"),
  carrierId: z.string().min(1, "Carrier is required"),
  effectiveStart: z.string().optional(),
  effectiveEnd: z.string().optional(),
  status: z.string(),
  rateAgreements: z.array(rateAgreementSchema),
})

type ContractForm = z.infer<typeof contractSchema>

const emptyTier = () => ({ minWeight: "", maxWeight: "", baseRate: "", volumeThreshold: "", volumeDiscountPct: "" })
const emptyFuel = () => ({ referenceIndex: "", baseRate: "", calculationMethod: "", effectiveStart: "", effectiveEnd: "" })
const emptyAccessorial = () => ({ chargeType: "", rate: "", conditions: "", effectiveStart: "", effectiveEnd: "" })
const emptyRa = () => ({ origin: "", destination: "", laneKey: "", tiers: [emptyTier()], fuelFormulas: [], accessorials: [] })

export function CreateContractPage() {
  const navigate = useNavigate()
  const { createContract, isLoading, error, clearError } = useContractStore()
  const { carriers, fetchCarriers } = useCarrierStore()

  const form = useForm<ContractForm>({
    resolver: zodResolver(contractSchema),
    defaultValues: {
      name: "",
      carrierId: "",
      effectiveStart: "",
      effectiveEnd: "",
      status: "active",
      rateAgreements: [],
    },
  })

  const { fields: raFields, append: appendRa, remove: removeRa } = useFieldArray({
    control: form.control,
    name: "rateAgreements",
  })

  useEffect(() => { fetchCarriers() }, [fetchCarriers])

  const onSubmit = async (data: ContractForm) => {
    const payload: any = {
      name: data.name,
      carrierId: data.carrierId,
      effectiveStart: data.effectiveStart || undefined,
      effectiveEnd: data.effectiveEnd || undefined,
      status: data.status,
    }

    if (data.rateAgreements.length > 0) {
      payload.rateAgreements = data.rateAgreements.map((ra) => {
        const raPayload: any = {
          origin: ra.origin || undefined,
          destination: ra.destination || undefined,
          laneKey: ra.laneKey || undefined,
        }
        const validTiers = ra.tiers.filter((t) => t.baseRate)
        if (validTiers.length) {
          raPayload.tiers = validTiers.map((t) => ({
            minWeight: t.minWeight ? Number(t.minWeight) : undefined,
            maxWeight: t.maxWeight ? Number(t.maxWeight) : undefined,
            baseRate: t.baseRate ? Number(t.baseRate) : undefined,
            volumeThreshold: t.volumeThreshold ? Number(t.volumeThreshold) : undefined,
            volumeDiscountPct: t.volumeDiscountPct ? Number(t.volumeDiscountPct) : undefined,
          }))
        }
        const validFuels = ra.fuelFormulas.filter((f) => f.referenceIndex || f.baseRate)
        if (validFuels.length) {
          raPayload.fuelFormulas = validFuels.map((f) => ({
            referenceIndex: f.referenceIndex || undefined,
            baseRate: f.baseRate ? Number(f.baseRate) : undefined,
            calculationMethod: f.calculationMethod || undefined,
            effectiveStart: f.effectiveStart || undefined,
            effectiveEnd: f.effectiveEnd || undefined,
          }))
        }
        const validAccessorials = ra.accessorials.filter((a) => a.chargeType)
        if (validAccessorials.length) {
          raPayload.accessorials = validAccessorials.map((a) => ({
            chargeType: a.chargeType,
            rate: a.rate ? Number(a.rate) : undefined,
            conditions: a.conditions || undefined,
            effectiveStart: a.effectiveStart || undefined,
            effectiveEnd: a.effectiveEnd || undefined,
          }))
        }
        return raPayload
      })
    }

    try {
      await createContract(payload)
      navigate("/contracts")
    } catch { /* error in store */ }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon-sm" onClick={() => navigate("/contracts")} aria-label="Back">
          <ArrowLeft className="size-4" />
        </Button>
        <h2 className="text-2xl font-bold tracking-tight">Create Contract</h2>
      </div>

      {error && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive flex items-center justify-between">
          {error}
          <Button variant="ghost" size="xs" onClick={clearError}>Dismiss</Button>
        </div>
      )}

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardContent className="pt-6 space-y-4">
            <h3 className="text-sm font-medium">Contract Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input id="name" {...form.register("name")} aria-invalid={!!form.formState.errors.name} />
                {form.formState.errors.name && (
                  <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="carrierId">Carrier *</Label>
                <select id="carrierId" className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm"
                  {...form.register("carrierId")} aria-invalid={!!form.formState.errors.carrierId}>
                  <option value="">Select carrier</option>
                  {carriers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                {form.formState.errors.carrierId && (
                  <p className="text-xs text-destructive">{form.formState.errors.carrierId.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="effectiveStart">Effective Start</Label>
                <Input id="effectiveStart" type="date" {...form.register("effectiveStart")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="effectiveEnd">Effective End</Label>
                <Input id="effectiveEnd" type="date" {...form.register("effectiveEnd")} />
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
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Rate Agreements ({raFields.length})</h3>
            <Button type="button" variant="outline" size="sm" onClick={() => appendRa(emptyRa())}>
              <Plus className="mr-2 size-4" /> Add Rate Agreement
            </Button>
          </div>

          {raFields.map((raField, raIdx) => (
            <RateAgreementCard key={raField.id} form={form} raIdx={raIdx} onRemove={() => removeRa(raIdx)} />
          ))}
        </div>

        <div className="flex gap-2">
          <Button type="submit" disabled={isLoading}>Create Contract</Button>
          <Button type="button" variant="outline" onClick={() => navigate("/contracts")}>Cancel</Button>
        </div>
      </form>
    </div>
  )
}

function RateAgreementCard({ form, raIdx, onRemove }: { form: ReturnType<typeof useForm<ContractForm>>; raIdx: number; onRemove: () => void }) {
  const { fields: tierFields, append: appendTier } = useFieldArray({
    control: form.control,
    name: `rateAgreements.${raIdx}.tiers`,
  })

  const { fields: fuelFields, append: appendFuel } = useFieldArray({
    control: form.control,
    name: `rateAgreements.${raIdx}.fuelFormulas`,
  })

  const { fields: accessorialFields, append: appendAccessorial } = useFieldArray({
    control: form.control,
    name: `rateAgreements.${raIdx}.accessorials`,
  })

  return (
    <Card>
      <CardContent className="pt-6 space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-medium">Rate Agreement #{raIdx + 1}</h4>
          <Button type="button" variant="ghost" size="icon-sm" onClick={onRemove}>
            <Trash2 className="size-4" />
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Origin</Label>
            <Input placeholder="e.g. Chicago, IL" {...form.register(`rateAgreements.${raIdx}.origin`)} />
          </div>
          <div className="space-y-2">
            <Label>Destination</Label>
            <Input placeholder="e.g. Dallas, TX" {...form.register(`rateAgreements.${raIdx}.destination`)} />
          </div>
          <div className="space-y-2">
            <Label>Lane Key</Label>
            <Input placeholder="e.g. CHI-DAL" {...form.register(`rateAgreements.${raIdx}.laneKey`)} />
          </div>
        </div>

        {/* Tiers */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs text-muted-foreground">Rate Tiers</Label>
            <Button type="button" variant="outline" size="xs" onClick={() => appendTier(emptyTier())}>
              <Plus className="mr-1 size-3" /> Tier
            </Button>
          </div>
          {tierFields.map((_, tIdx) => (
            <div key={tIdx} className="grid grid-cols-5 gap-2">
              <Input placeholder="Min Weight" type="number" {...form.register(`rateAgreements.${raIdx}.tiers.${tIdx}.minWeight`)} />
              <Input placeholder="Max Weight" type="number" {...form.register(`rateAgreements.${raIdx}.tiers.${tIdx}.maxWeight`)} />
              <Input placeholder="Base Rate" type="number" step="0.01" {...form.register(`rateAgreements.${raIdx}.tiers.${tIdx}.baseRate`)} />
              <Input placeholder="Vol. Threshold" type="number" {...form.register(`rateAgreements.${raIdx}.tiers.${tIdx}.volumeThreshold`)} />
              <Input placeholder="Discount %" type="number" step="0.01" {...form.register(`rateAgreements.${raIdx}.tiers.${tIdx}.volumeDiscountPct`)} />
            </div>
          ))}
        </div>

        {/* Fuel Formulas */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs text-muted-foreground">Fuel Surcharge Formulas</Label>
            <Button type="button" variant="outline" size="xs" onClick={() => appendFuel(emptyFuel())}>
              <Plus className="mr-1 size-3" /> Fuel Formula
            </Button>
          </div>
          {fuelFields.map((_, fIdx) => (
            <div key={fIdx} className="grid grid-cols-5 gap-2">
              <Input placeholder="Ref Index" {...form.register(`rateAgreements.${raIdx}.fuelFormulas.${fIdx}.referenceIndex`)} />
              <Input placeholder="Base Rate" type="number" step="0.01" {...form.register(`rateAgreements.${raIdx}.fuelFormulas.${fIdx}.baseRate`)} />
              <Input placeholder="Method" {...form.register(`rateAgreements.${raIdx}.fuelFormulas.${fIdx}.calculationMethod`)} />
              <Input type="date" {...form.register(`rateAgreements.${raIdx}.fuelFormulas.${fIdx}.effectiveStart`)} />
              <Input type="date" {...form.register(`rateAgreements.${raIdx}.fuelFormulas.${fIdx}.effectiveEnd`)} />
            </div>
          ))}
        </div>

        {/* Accessorials */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs text-muted-foreground">Accessorial Schedules</Label>
            <Button type="button" variant="outline" size="xs" onClick={() => appendAccessorial(emptyAccessorial())}>
              <Plus className="mr-1 size-3" /> Accessorial
            </Button>
          </div>
          {accessorialFields.map((_, aIdx) => (
            <div key={aIdx} className="grid grid-cols-5 gap-2">
              <Input placeholder="Charge Type" {...form.register(`rateAgreements.${raIdx}.accessorials.${aIdx}.chargeType`)} />
              <Input placeholder="Rate" type="number" step="0.01" {...form.register(`rateAgreements.${raIdx}.accessorials.${aIdx}.rate`)} />
              <Input placeholder="Conditions" {...form.register(`rateAgreements.${raIdx}.accessorials.${aIdx}.conditions`)} />
              <Input type="date" {...form.register(`rateAgreements.${raIdx}.accessorials.${aIdx}.effectiveStart`)} />
              <Input type="date" {...form.register(`rateAgreements.${raIdx}.accessorials.${aIdx}.effectiveEnd`)} />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
