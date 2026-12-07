/**
 * Stato della sezione «Anello di N atomi e k permessi» (Zustand).
 */
import { create } from 'zustand'
import type { QuantityId } from '../../ui/theme'
import type { QuantityPulse } from '../../viz/LiveFormula'
import { foldToFirstZone1D, zoneEdge1D } from '../../physics'
import { INITIAL_PARAMS, NUMERICS, PARAMS, type ParamId, type Params } from './manifest'

export type ToolId = 'tour' | 'freeK'
export type TransitionKind = 'follow' | 'glide'

export interface BlochRingState {
  readonly nCells: number
  readonly s: number
  /** Indice di banda 0-based (0 o 1, mostrato come n = 1 o 2). */
  readonly band: number
  readonly params: Params
  readonly transition: TransitionKind
  readonly tools: Readonly<Record<ToolId, boolean>>
  /** Contatore incrementale per far ripartire «Fai il giro» a ogni attivazione. */
  readonly tourRunId: number
  readonly highlight: QuantityId | null
  readonly pulse: QuantityPulse | null

  setN(nextN: number): void
  setS(nextS: number): void
  setBand(bandOneBased: number): void
  setParam(id: ParamId, value: number): void
  selectAllowed(s: number, bandZeroBased?: number): void
  selectContinuous(kFrac: number, bandZeroBased?: number): void
  toggleTool(id: ToolId): void
  setHighlight(q: QuantityId | null): void
}

const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x))

export function nearestAllowedS(kFrac: number, nCells: number): number {
  const { kReduced } = foldToFirstZone1D(kFrac * Math.PI, 1)
  const targetFrac = kReduced / Math.PI
  let bestS = 0
  let bestDist = Infinity
  for (let s = 0; s < nCells; s++) {
    const allowedFrac = foldToFirstZone1D(((2 * s) / nCells) * Math.PI, 1).kReduced / Math.PI
    let d = Math.abs(allowedFrac - targetFrac)
    if (d > 1) d = 2 - d
    if (d < bestDist) {
      bestDist = d
      bestS = s
    }
  }
  return bestS
}

export const useBlochRingStore = create<BlochRingState>()((set, get) => ({
  nCells: NUMERICS.initialCells,
  s: NUMERICS.initialS,
  band: 0,
  params: INITIAL_PARAMS,
  transition: 'follow',
  tools: { tour: false, freeK: false },
  tourRunId: 0,
  highlight: null,
  pulse: null,

  setN(nextN) {
    const nCells = clamp(Math.round(nextN), NUMERICS.minCells, NUMERICS.maxCells)
    const s = Math.min(get().s, nCells - 1)
    const seq = (get().pulse?.seq ?? 0) + 1
    set({
      nCells,
      s,
      transition: 'glide',
      pulse: { quantities: ['k'], seq }
    })
  },

  setS(nextS) {
    const s = clamp(Math.round(nextS), 0, get().nCells - 1)
    const seq = (get().pulse?.seq ?? 0) + 1
    set({
      s,
      transition: 'follow',
      pulse: { quantities: ['k'], seq }
    })
  },

  setBand(bandOneBased) {
    const band = clamp(Math.round(bandOneBased) - 1, 0, NUMERICS.bands - 1)
    const seq = (get().pulse?.seq ?? 0) + 1
    set({
      band,
      pulse: { quantities: ['E'], seq }
    })
  },

  setParam(id, value) {
    const spec = PARAMS.find((p) => p.id === id)
    if (!spec) return
    const v = clamp(value, spec.min, spec.max)
    const seq = (get().pulse?.seq ?? 0) + 1
    set({
      params: { ...get().params, [id]: v },
      transition: 'follow',
      pulse: { quantities: [spec.quantity], seq }
    })
  },

  selectAllowed(s, bandZeroBased) {
    const nextS = clamp(Math.round(s), 0, get().nCells - 1)
    const nextBand = bandZeroBased !== undefined ? clamp(Math.round(bandZeroBased), 0, NUMERICS.bands - 1) : get().band
    const seq = (get().pulse?.seq ?? 0) + 1
    const quantities: QuantityId[] = bandZeroBased !== undefined && nextBand !== get().band ? ['k', 'E'] : ['k']
    set({
      s: nextS,
      band: nextBand,
      transition: 'follow',
      pulse: { quantities, seq }
    })
  },

  selectContinuous(kFrac, bandZeroBased) {
    const nextKFrac = clamp(Math.round(kFrac * 100) / 100, -1, 1)
    const nextBand = bandZeroBased !== undefined ? clamp(Math.round(bandZeroBased), 0, NUMERICS.bands - 1) : get().band
    const seq = (get().pulse?.seq ?? 0) + 1
    const quantities: QuantityId[] = bandZeroBased !== undefined && nextBand !== get().band ? ['k', 'E'] : ['k']
    set({
      params: { ...get().params, kFrac: nextKFrac },
      band: nextBand,
      transition: 'follow',
      pulse: { quantities, seq }
    })
  },

  toggleTool(id) {
    const { tools, nCells, s, params, tourRunId } = get()
    const next = !tools[id]
    if (id === 'freeK') {
      if (next) {
        const edge = zoneEdge1D(params.a)
        const k = (2 * Math.PI * s) / (nCells * params.a)
        const { kReduced } = foldToFirstZone1D(k, params.a)
        const kFrac = clamp(Math.round((kReduced / edge) * 100) / 100, -1, 1)
        set({
          tools: { ...tools, freeK: true },
          params: { ...params, kFrac },
          transition: 'follow'
        })
      } else {
        const nextS = nearestAllowedS(params.kFrac, nCells)
        set({
          tools: { ...tools, freeK: false },
          s: nextS,
          transition: 'follow'
        })
      }
      return
    }
    set({
      tools: { ...tools, tour: next },
      tourRunId: next ? tourRunId + 1 : tourRunId
    })
  },

  setHighlight(q) {
    if (get().highlight !== q) set({ highlight: q })
  }
}))
