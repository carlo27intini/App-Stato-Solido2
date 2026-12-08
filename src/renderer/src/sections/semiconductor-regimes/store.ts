/**
 * Store Zustand della sezione «Regimi in temperatura e legge di azione di massa».
 */
import { create } from 'zustand'
import type { DopantKind } from '../../physics'
import type { QuantityId } from '../../ui/theme'
import type { QuantityPulse } from '../../viz/LiveFormula'
import { INITIAL_PARAMS, PRESETS, type ParamId, type Params } from './manifest'

export interface SemiconductorRegimesState {
  readonly params: Params
  readonly kind: DopantKind
  readonly me: number
  readonly mh: number
  readonly linearScale: boolean
  readonly highlight: QuantityId | null
  readonly pulse: QuantityPulse | null
  readonly transition: 'follow' | 'glide'
  readonly presetId: string | null

  readonly setParam: (id: ParamId, value: number) => void
  readonly setTempK: (t: number) => void
  readonly setKind: (kind: DopantKind) => void
  readonly toggleLinearScale: () => void
  readonly applyPreset: (id: string | null) => void
  readonly setHighlight: (q: QuantityId | null) => void
}

function quantitiesForParam(id: ParamId, kind: DopantKind): readonly QuantityId[] {
  switch (id) {
    case 'tempK': return ['T']
    case 'logDop': return [kind === 'donor' ? 'n' : 'p']
    case 'eg': return ['E']
    case 'epsIonMev': return ['Ei']
  }
}

let pulseSeq = 0

export const useSemiconductorRegimesStore = create<SemiconductorRegimesState>()(
  (set, get) => ({
    params: INITIAL_PARAMS,
    kind: 'donor',
    me: 1.08,
    mh: 0.55,
    linearScale: false,
    highlight: null,
    pulse: null,
    transition: 'follow',
    presetId: 'si-p-15',

    setParam(id, value) {
      const kind = get().kind
      set((s) => ({
        params: { ...s.params, [id]: value },
        presetId: id === 'tempK' ? s.presetId : null,
        transition: 'follow',
        pulse: { quantities: quantitiesForParam(id, kind), seq: ++pulseSeq }
      }))
    },

    setTempK(t) {
      const clamped = Math.max(25, Math.min(1000, Math.round(t)))
      set((s) => ({
        params: { ...s.params, tempK: clamped },
        transition: 'follow'
      }))
    },

    setKind(kind) {
      if (get().kind === kind) return
      set({
        kind,
        presetId: null,
        transition: 'glide',
        pulse: { quantities: [kind === 'donor' ? 'n' : 'p', 'EF'], seq: ++pulseSeq }
      })
    },

    toggleLinearScale() {
      set((s) => ({ linearScale: !s.linearScale }))
    },

    applyPreset(id) {
      if (!id) {
        set({ presetId: null })
        return
      }
      const p = PRESETS.find((x) => x.id === id)
      if (!p) return
      set((s) => ({
        kind: p.kind,
        me: p.me,
        mh: p.mh,
        params: {
          tempK: s.params.tempK,
          logDop: p.logDop,
          eg: p.eg,
          epsIonMev: p.epsIonMev
        },
        presetId: id,
        transition: 'glide',
        pulse: { quantities: [p.kind === 'donor' ? 'n' : 'p', 'E', 'Ei'], seq: ++pulseSeq }
      }))
    },

    setHighlight(q) {
      set({ highlight: q })
    }
  })
)
