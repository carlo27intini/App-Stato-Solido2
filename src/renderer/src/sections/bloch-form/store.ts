/**
 * Stato della sezione «La forma di Bloch» (Zustand).
 * I parametri vengono interpolati via `useTweened` prima di passare al modello.
 */
import { create } from 'zustand'
import type { QuantityId } from '../../ui/theme'
import type { QuantityPulse } from '../../viz/LiveFormula'
import { INITIAL_PARAMS, NUMERICS, PARAMS, PRESETS, type ParamId, type Params } from './manifest'

export type ToolId = 'translate' | 'imag' | 'freeElectron'
export type TransitionKind = 'follow' | 'glide'

export interface BlochFormState {
  readonly params: Params
  /** Indice di banda 0-based (0…3, mostrato come n = 1…4). */
  readonly band: number
  readonly presetId: string | null
  readonly transition: TransitionKind
  readonly tools: Readonly<Record<ToolId, boolean>>
  readonly highlight: QuantityId | null
  readonly pulse: QuantityPulse | null

  setParam(id: ParamId, value: number): void
  setBand(bandOneBased: number): void
  applyPreset(id: string | null): void
  selectOnBandPlot(k: number, band: number, zoneEdge: number): void
  nudge(dk: number, dBand: number): void
  toggleTool(id: ToolId): void
  setHighlight(q: QuantityId | null): void
}

const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x))

export function snapKFracToStep(kFrac: number): number {
  const clamped = clamp(kFrac, -1, 1)
  const snapped = Math.round(clamped / NUMERICS.kStepFrac) * NUMERICS.kStepFrac
  return Math.abs(snapped) < 1e-12 ? 0 : snapped
}

export const useBlochFormStore = create<BlochFormState>()((set, get) => ({
  params: INITIAL_PARAMS,
  band: 0,
  presetId: 'dispensa',
  transition: 'follow',
  tools: { translate: false, imag: false, freeElectron: false },
  highlight: null,
  pulse: null,

  setParam(id, value) {
    const spec = PARAMS.find((p) => p.id === id)
    if (!spec) return
    const v = id === 'kFrac' ? snapKFracToStep(value) : clamp(value, spec.min, spec.max)
    const seq = (get().pulse?.seq ?? 0) + 1
    set({
      params: { ...get().params, [id]: v },
      transition: 'follow',
      presetId: null,
      pulse: { quantities: [spec.quantity], seq }
    })
  },

  setBand(bandOneBased) {
    const nextBand = clamp(Math.round(bandOneBased) - 1, 0, NUMERICS.bands - 1)
    const seq = (get().pulse?.seq ?? 0) + 1
    set({
      band: nextBand,
      presetId: null,
      pulse: { quantities: ['E'], seq }
    })
  },

  applyPreset(id) {
    if (id === null) {
      set({ presetId: null })
      return
    }
    const preset = PRESETS.find((p) => p.id === id)
    if (!preset) return
    const nextParams: Params = {
      ...get().params,
      ...preset.params
    }
    const seq = (get().pulse?.seq ?? 0) + 1
    const quantities: QuantityId[] = []
    if (preset.params.a !== undefined) quantities.push('a')
    if (preset.params.vG !== undefined) quantities.push('VG')
    if (preset.params.v2G !== undefined) quantities.push('V2G')
    if (preset.params.kFrac !== undefined) quantities.push('k')
    if (preset.band !== undefined) quantities.push('E')
    set({
      params: nextParams,
      band: preset.band ?? get().band,
      transition: 'glide',
      presetId: id,
      pulse: { quantities: quantities.length ? quantities : ['psi'], seq }
    })
  },

  selectOnBandPlot(k, band, zoneEdge) {
    const kFrac = snapKFracToStep(k / zoneEdge)
    const nextBand = clamp(Math.round(band), 0, NUMERICS.bands - 1)
    const seq = (get().pulse?.seq ?? 0) + 1
    set({
      params: { ...get().params, kFrac },
      band: nextBand,
      transition: 'follow',
      presetId: null,
      pulse: { quantities: ['k', 'E'], seq }
    })
  },

  nudge(dk, dBand) {
    const { params, band } = get()
    const nextKFrac = dk !== 0 ? snapKFracToStep(params.kFrac + dk * NUMERICS.kStepFrac) : params.kFrac
    const nextBand = clamp(band + dBand, 0, NUMERICS.bands - 1)
    const seq = (get().pulse?.seq ?? 0) + 1
    const quantities: QuantityId[] = []
    if (dk !== 0) quantities.push('k')
    if (dBand !== 0) quantities.push('E')
    set({
      params: { ...params, kFrac: nextKFrac },
      band: nextBand,
      transition: 'follow',
      presetId: null,
      pulse: quantities.length ? { quantities, seq } : get().pulse
    })
  },

  toggleTool(id) {
    set({ tools: { ...get().tools, [id]: !get().tools[id] } })
  },

  setHighlight(q) {
    if (get().highlight !== q) set({ highlight: q })
  }
}))
