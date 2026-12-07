/**
 * Stato della sezione «Quasi-impulso, k + G e velocità» (Zustand).
 */
import { create } from 'zustand'
import { blochMaxVelocityK1D } from '../../physics'
import type { QuantityId } from '../../ui/theme'
import type { QuantityPulse } from '../../viz/LiveFormula'
import { INITIAL_PARAMS, NUMERICS, PARAMS, PRESETS, type ParamId, type Params } from './manifest'

export type ToolId = 'momentum' | 'freeElectron'
export type TransitionKind = 'follow' | 'glide'

export interface BlochMomentumState {
  readonly params: Params
  /** Indice di banda 0-based (0…2, mostrato come n = 1…3). */
  readonly band: number
  /** Multiplo m ∈ [−2, 2] per l'etichetta k + mG. */
  readonly m: number
  readonly presetId: string | null
  readonly transition: TransitionKind
  readonly tools: Readonly<Record<ToolId, boolean>>
  readonly highlight: QuantityId | null
  readonly pulse: QuantityPulse | null

  setParam(id: ParamId, value: number): void
  setBand(bandOneBased: number): void
  setM(m: number): void
  applyPreset(id: string | null): void
  selectOnPeriodicPlot(kFrac: number, band: number, m: number): void
  nudge(dk: number, dBand: number): void
  toggleTool(id: ToolId): void
  setHighlight(q: QuantityId | null): void
}

const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x))

export function snapKFrac(kFrac: number): number {
  const clamped = clamp(kFrac, -1, 1)
  const snapped = Math.round(clamped / NUMERICS.kStepFrac) * NUMERICS.kStepFrac
  return Math.abs(snapped) < 1e-12 ? 0 : snapped
}

export const useBlochMomentumStore = create<BlochMomentumState>()((set, get) => ({
  params: INITIAL_PARAMS,
  band: 0,
  m: 0,
  presetId: 'opening',
  transition: 'follow',
  tools: { momentum: false, freeElectron: false },
  highlight: null,
  pulse: null,

  setParam(id, value) {
    const spec = PARAMS.find((p) => p.id === id)
    if (!spec) return
    const v = id === 'kFrac' ? snapKFrac(value) : clamp(value, spec.min, spec.max)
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

  setM(m) {
    const nextM = clamp(Math.round(m), NUMERICS.minM, NUMERICS.maxM)
    const seq = (get().pulse?.seq ?? 0) + 1
    set({
      m: nextM,
      presetId: null,
      pulse: { quantities: ['a'], seq }
    })
  },

  applyPreset(id) {
    if (id === null) {
      set({ presetId: null })
      return
    }
    const preset = PRESETS.find((p) => p.id === id)
    if (!preset) return
    const curr = get().params
    let nextParams: Params = { ...curr, ...preset.params }
    if (id === 'inflection') {
      // Se il potenziale è nullo, ripristina il potenziale d'esempio così esiste un flesso interno.
      const vG = Math.abs(curr.vG) < 1e-4 && Math.abs(curr.v2G) < 1e-4 ? INITIAL_PARAMS.vG : curr.vG
      const v2G = Math.abs(curr.vG) < 1e-4 && Math.abs(curr.v2G) < 1e-4 ? INITIAL_PARAMS.v2G : curr.v2G
      const flex = blochMaxVelocityK1D({ a: curr.a, fourier: [vG, v2G] }, 0, NUMERICS.planeWaves)
      const kFrac = snapKFrac(flex.k / (Math.PI / curr.a))
      nextParams = { ...curr, vG, v2G, kFrac }
    }
    const seq = (get().pulse?.seq ?? 0) + 1
    const quantities: QuantityId[] = []
    if (nextParams.a !== curr.a) quantities.push('a')
    if (nextParams.vG !== curr.vG) quantities.push('VG')
    if (nextParams.v2G !== curr.v2G) quantities.push('V2G')
    if (nextParams.kFrac !== curr.kFrac) quantities.push('k')
    if (preset.band !== undefined && preset.band !== get().band) quantities.push('E')
    set({
      params: nextParams,
      band: preset.band ?? get().band,
      m: preset.m ?? get().m,
      transition: 'glide',
      presetId: id,
      pulse: { quantities: quantities.length ? quantities : ['psi'], seq }
    })
  },

  selectOnPeriodicPlot(kFrac, band, m) {
    const nextKFrac = snapKFrac(kFrac)
    const nextBand = clamp(Math.round(band), 0, NUMERICS.bands - 1)
    const nextM = clamp(Math.round(m), NUMERICS.minM, NUMERICS.maxM)
    const seq = (get().pulse?.seq ?? 0) + 1
    set({
      params: { ...get().params, kFrac: nextKFrac },
      band: nextBand,
      m: nextM,
      transition: 'follow',
      presetId: null,
      pulse: { quantities: ['k', 'E', 'a'], seq }
    })
  },

  nudge(dk, dBand) {
    const { params, band } = get()
    const nextKFrac = dk !== 0 ? snapKFrac(params.kFrac + dk * NUMERICS.kNudgeFrac) : params.kFrac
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
