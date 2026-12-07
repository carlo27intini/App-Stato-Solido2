/**
 * Manifest della sezione «Quasi-impulso, k + G e velocità»
 * (dispensa Parte 3, r. 649–705 e r. 769–896).
 */
import type { QuantityId } from '../../ui/theme'

export type ParamId = 'a' | 'vG' | 'v2G' | 'kFrac'

export interface ParamSpec {
  readonly id: ParamId
  readonly symbol: string
  readonly quantity: QuantityId
  readonly unit: string
  readonly min: number
  readonly max: number
  readonly step: number
  readonly initial: number
  readonly digits: number
}

export const PARAMS: readonly ParamSpec[] = [
  { id: 'a', symbol: 'a', quantity: 'a', unit: 'Å', min: 2, max: 6, step: 0.1, initial: 3, digits: 1 },
  { id: 'vG', symbol: 'V_{G}', quantity: 'VG', unit: 'eV', min: -4, max: 0, step: 0.05, initial: -3, digits: 2 },
  { id: 'v2G', symbol: 'V_{2G}', quantity: 'V2G', unit: 'eV', min: -2, max: 0, step: 0.05, initial: -1.5, digits: 2 },
  { id: 'kFrac', symbol: 'k', quantity: 'k', unit: 'π/a', min: -1, max: 1, step: 0.01, initial: 0.4, digits: 2 }
]

export type Params = Readonly<Record<ParamId, number>>

export const INITIAL_PARAMS: Params = {
  a: 3,
  vG: -3,
  v2G: -1.5,
  kFrac: 0.4
}

export interface BlochMomentumPreset {
  readonly id: string
  readonly params: Partial<Params>
  readonly band?: number
  readonly m?: number
}

export const PRESETS: readonly BlochMomentumPreset[] = [
  { id: 'opening', params: { a: 3, vG: -3, v2G: -1.5, kFrac: 0.4 }, band: 0, m: 0 },
  { id: 'empty', params: { vG: 0, v2G: 0 } },
  { id: 'zone-edge', params: { vG: -3, v2G: -1.5, kFrac: 1 } },
  // Il k del preset «Flesso» viene calcolato dinamicamente in store.ts tramite blochMaxVelocityK1D.
  { id: 'inflection', params: {}, band: 0 }
]

export const NUMERICS = {
  planeWaves: 11,
  bands: 3,
  /** 193 punti nella prima zona (−π/a … π/a): ogni incremento di 1/24 π/a cade esatto. */
  kPoints: 193,
  kStepFrac: 0.01,
  kNudgeFrac: 0.04,
  minM: -2,
  maxM: 2,
  /** Finestra di 4 celle centrata sugli ioni x = 0, a, 2a, 3a: [−0,5a, 3,5a]. */
  cellsMin: -0.5,
  cellsMax: 3.5,
  /** 120 campioni per cella su 4 celle + 1: liscia anche a ±5π/a. */
  xSamples: 481,
  /** Indici di G mostrati nel riquadro dei pesi |c_G|² (corrispondono a m = −2…+2). */
  weightGIndices: [-2, -1, 0, 1, 2] as const
} as const
