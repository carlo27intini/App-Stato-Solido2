/**
 * Store Zustand della sezione «Drogaggio e modello idrogenoide».
 */
import { create } from 'zustand'
import type { DopantKind } from '../../physics'
import type { QuantityId } from '../../ui/theme'
import type { QuantityPulse } from '../../viz/LiveFormula'
import {
  defaultMassFor,
  INITIAL_PARAMS,
  PRESETS,
  type ParamId,
  type Params
} from './manifest'

export interface SemiconductorDopingState {
  readonly params: Params
  readonly kind: DopantKind
  readonly tools: {
    readonly showHydrogenRef: boolean
    readonly showExperimental: boolean
  }
  readonly highlight: QuantityId | null
  readonly pulse: QuantityPulse | null
  readonly transition: 'follow' | 'glide'
  readonly presetId: string | null

  readonly setParam: (id: ParamId, value: number) => void
  readonly setKind: (kind: DopantKind) => void
  readonly toggleTool: (tool: 'showHydrogenRef' | 'showExperimental') => void
  readonly applyPreset: (id: string | null) => void
  readonly setHighlight: (q: QuantityId | null) => void
}

function quantitiesForParam(id: ParamId, kind: DopantKind): readonly QuantityId[] {
  switch (id) {
    case 'eg': return ['E']
    case 'epsS': return ['epsS']
    case 'mRatio': return [kind === 'donor' ? 'mstar' : 'mh']
    case 'a': return ['a']
  }
}

let pulseSeq = 0

export const useSemiconductorDopingStore = create<SemiconductorDopingState>()(
  (set, get) => ({
    params: INITIAL_PARAMS,
    kind: 'donor',
    tools: {
      showHydrogenRef: false,
      showExperimental: true
    },
    highlight: null,
    pulse: null,
    transition: 'follow',
    presetId: 'si',

    setParam(id, value) {
      const kind = get().kind
      set((s) => ({
        params: { ...s.params, [id]: value },
        presetId: null,
        transition: 'follow',
        pulse: { quantities: quantitiesForParam(id, kind), seq: ++pulseSeq }
      }))
    },

    setKind(kind) {
      const st = get()
      if (st.kind === kind) return
      const preset = st.presetId ? PRESETS.find((p) => p.id === st.presetId) : null
      const nextParams = preset
        ? { ...st.params, mRatio: defaultMassFor(preset, kind) }
        : st.params
      set({
        kind,
        params: nextParams,
        transition: 'glide',
        pulse: { quantities: [kind === 'donor' ? 'n' : 'p', kind === 'donor' ? 'mstar' : 'mh'], seq: ++pulseSeq }
      })
    },

    toggleTool(tool) {
      set((s) => ({ tools: { ...s.tools, [tool]: !s.tools[tool] } }))
    },

    applyPreset(id) {
      if (!id) {
        set({ presetId: null })
        return
      }
      const p = PRESETS.find((x) => x.id === id)
      if (!p) return
      const kind = get().kind
      const params: Params = {
        eg: p.eg,
        epsS: p.epsS,
        mRatio: defaultMassFor(p, kind),
        a: p.a
      }
      set({
        params,
        presetId: id,
        transition: 'glide',
        pulse: { quantities: ['E', 'epsS', kind === 'donor' ? 'mstar' : 'mh', 'a'], seq: ++pulseSeq }
      })
    },

    setHighlight(q) {
      set({ highlight: q })
    }
  })
)
