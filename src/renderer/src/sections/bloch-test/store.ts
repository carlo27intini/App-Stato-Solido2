/**
 * Stato della sezione «È una funzione di Bloch?» (Zustand).
 */
import { create } from 'zustand'
import type { QuantityId } from '../../ui/theme'
import type { QuantityPulse } from '../../viz/LiveFormula'
import { Q_PARAM, type CandidateId, type PeriodFactor } from './manifest'

export type TransitionKind = 'follow' | 'glide'

export interface BlochTestState {
  readonly candidateId: CandidateId
  readonly periodFactor: PeriodFactor
  readonly qFrac: number
  readonly transition: TransitionKind
  readonly highlight: QuantityId | null
  readonly pulse: QuantityPulse | null

  selectCandidate(id: CandidateId): void
  setPeriodFactor(factor: PeriodFactor): void
  togglePeriodFactor(): void
  setQFrac(value: number): void
  setHighlight(q: QuantityId | null): void
}

const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x))

export function snapQFrac(q: number): number {
  const clamped = clamp(q, Q_PARAM.min, Q_PARAM.max)
  const snapped = Math.round(clamped / Q_PARAM.step) * Q_PARAM.step
  return Math.abs(snapped) < 1e-12 ? 0 : Number(snapped.toFixed(4))
}

export const useBlochTestStore = create<BlochTestState>()((set, get) => ({
  candidateId: 'cos-pi',
  periodFactor: 1,
  qFrac: Q_PARAM.initial,
  transition: 'follow',
  highlight: null,
  pulse: null,

  selectCandidate(id) {
    const seq = (get().pulse?.seq ?? 0) + 1
    set({
      candidateId: id,
      transition: 'glide',
      pulse: { quantities: id === 'plane-wave' ? ['psi', 'k'] : ['psi'], seq }
    })
  },

  setPeriodFactor(factor) {
    if (get().periodFactor === factor) return
    const seq = (get().pulse?.seq ?? 0) + 1
    set({
      periodFactor: factor,
      transition: 'glide',
      pulse: { quantities: ['a', 'k'], seq }
    })
  },

  togglePeriodFactor() {
    const next: PeriodFactor = get().periodFactor === 1 ? 2 : 1
    get().setPeriodFactor(next)
  },

  setQFrac(value) {
    const nextQ = snapQFrac(value)
    const seq = (get().pulse?.seq ?? 0) + 1
    set({
      qFrac: nextQ,
      transition: 'follow',
      pulse: { quantities: ['k'], seq }
    })
  },

  setHighlight(q) {
    if (get().highlight !== q) set({ highlight: q })
  }
}))
