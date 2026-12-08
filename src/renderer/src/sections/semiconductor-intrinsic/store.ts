/**
 * Store Zustand della sezione «Bande, Fermi–Dirac e posizione di μ».
 * Gestisce parametri, posizione di μ, modalità (libero/equilibrio),
 * strumenti di vista, evidenziazione, impulso e transizione dei preset.
 */
import { create } from 'zustand'
import type { QuantityId } from '../../ui/theme'
import type { QuantityPulse } from '../../viz/LiveFormula'
import {
  INITIAL_PARAMS,
  NUMERICS,
  PRESETS,
  type MuMode,
  type ParamId,
  type Params
} from './manifest'

export interface SemiconductorIntrinsicState {
  readonly params: Params
  /** Posizione di μ in eV (usata in modalità 'free'). */
  readonly muFreeEv: number
  readonly muMode: MuMode
  readonly tools: {
    readonly amplifyTails: boolean
    readonly balanceView: boolean
  }
  readonly highlight: QuantityId | null
  readonly pulse: QuantityPulse | null
  readonly transition: 'follow' | 'glide'
  readonly presetId: string | null

  readonly setParam: (id: ParamId, value: number) => void
  readonly applyPreset: (id: string | null) => void
  readonly setMuFree: (muEv: number) => void
  readonly setMuMode: (mode: MuMode) => void
  readonly toggleMuFree: () => void
  readonly toggleTool: (tool: 'amplifyTails' | 'balanceView') => void
  readonly quickMu: (target: 'ev' | 'ec' | 'eq') => void
  readonly nudgeMu: (direction: number) => void
  readonly setHighlight: (q: QuantityId | null) => void
}

function quantitiesForParam(id: ParamId): readonly QuantityId[] {
  switch (id) {
    case 'eg': return ['E']
    case 'me': return ['mstar']
    case 'mh': return ['mh']
    case 'tempK': return ['T']
  }
}

let pulseSeq = 0

export const useSemiconductorIntrinsicStore = create<SemiconductorIntrinsicState>()(
  (set, get) => ({
    params: INITIAL_PARAMS,
    muFreeEv: INITIAL_PARAMS.eg * NUMERICS.muInitialFrac,
    muMode: 'equilibrium',
    tools: {
      amplifyTails: false,
      balanceView: false
    },
    highlight: null,
    pulse: null,
    transition: 'follow',
    presetId: 'si',

    setParam(id, value) {
      set((s) => {
        const next = { ...s.params, [id]: value }
        let muFreeEv = s.muFreeEv
        if (id === 'eg' && s.params.eg > 0) {
          const frac = s.muFreeEv / s.params.eg
          muFreeEv = Math.max(-0.2, Math.min(value + 0.2, frac * value))
        }
        return {
          params: next,
          muFreeEv,
          presetId: null,
          transition: 'follow',
          pulse: { quantities: quantitiesForParam(id), seq: ++pulseSeq }
        }
      })
    },

    applyPreset(id) {
      if (!id) {
        set({ presetId: null })
        return
      }
      const p = PRESETS.find((x) => x.id === id)
      if (!p) return
      const params: Params = { eg: p.eg, me: p.me, mh: p.mh, tempK: get().params.tempK }
      set({
        params,
        muFreeEv: p.eg * NUMERICS.muInitialFrac,
        presetId: id,
        transition: 'glide',
        pulse: { quantities: ['E', 'mstar', 'mh'], seq: ++pulseSeq }
      })
    },

    setMuFree(muEv) {
      const eg = get().params.eg
      const clamped = Math.max(-0.3, Math.min(eg + 0.3, muEv))
      set({ muFreeEv: clamped, muMode: 'free' })
    },

    setMuMode(mode) {
      set({ muMode: mode })
    },

    toggleMuFree() {
      set((s) => {
        if (s.muMode === 'equilibrium') {
          return { muMode: 'free', muFreeEv: s.params.eg * 0.5, pulse: { quantities: ['EF'], seq: ++pulseSeq } }
        }
        return { muMode: 'equilibrium', pulse: { quantities: ['EF'], seq: ++pulseSeq } }
      })
    },

    toggleTool(tool) {
      set((s) => ({ tools: { ...s.tools, [tool]: !s.tools[tool] } }))
    },

    quickMu(target) {
      const eg = get().params.eg
      if (target === 'eq') {
        set({ muMode: 'equilibrium', pulse: { quantities: ['EF', 'n', 'p'], seq: ++pulseSeq } })
        return
      }
      const muEv = target === 'ev' ? 0 : eg
      set({ muFreeEv: muEv, muMode: 'free', pulse: { quantities: ['EF', 'n', 'p'], seq: ++pulseSeq } })
    },

    nudgeMu(direction) {
      const { params, muFreeEv, muMode } = get()
      const base = muMode === 'equilibrium' ? params.eg * 0.5 : muFreeEv
      const step = params.eg * NUMERICS.muNudge * direction
      const clamped = Math.max(-0.3, Math.min(params.eg + 0.3, base + step))
      set({ muFreeEv: clamped, muMode: 'free' })
    },

    setHighlight(q) {
      set({ highlight: q })
    }
  })
)
