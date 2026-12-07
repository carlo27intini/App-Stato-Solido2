/**
 * Manifest della sezione «La forma di Bloch» (dispensa P3 r. 524–636, fig. `bloch`).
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
  { id: 'vG', symbol: 'V_{G}', quantity: 'VG', unit: 'eV', min: -3, max: 3, step: 0.05, initial: -3, digits: 2 },
  { id: 'v2G', symbol: 'V_{2G}', quantity: 'V2G', unit: 'eV', min: -1.5, max: 1.5, step: 0.05, initial: -1.5, digits: 2 },
  { id: 'kFrac', symbol: 'k', quantity: 'k', unit: 'π/a', min: -1, max: 1, step: 1 / 24, initial: 0.25, digits: 2 }
]

export type Params = Readonly<Record<ParamId, number>>

export const INITIAL_PARAMS: Params = {
  a: 3,
  vG: -3,
  v2G: -1.5,
  kFrac: 0.25
}

export interface BlochFormPreset {
  readonly id: string
  readonly params: Partial<Params>
  readonly band?: number
}

export const PRESETS: readonly BlochFormPreset[] = [
  // V_G = −3 eV e V_2G = −1,5 eV: u_k varia di un fattore ≈ 2,2 (max/min) a k = 0,25 π/a.
  { id: 'dispensa', params: { a: 3, vG: -3, v2G: -1.5, kFrac: 0.25 }, band: 0 },
  { id: 'free', params: { a: 3, vG: 0, v2G: 0, kFrac: 0.25 }, band: 0 },
  { id: 'zone-edge', params: { a: 3, vG: -3, v2G: -1.5, kFrac: 1 } },
  { id: 'zone-center', params: { a: 3, vG: -3, v2G: -1.5, kFrac: 0 } }
]

export const NUMERICS = {
  planeWaves: 11,
  /** 193 = 8 × 24 + 1: ogni passo 1/24 di π/a cade esattamente su un punto del cammino. */
  kPoints: 193,
  bands: 4,
  /** Finestra fissa in k per BandPlot (contiene ±π/a anche per a = 2 Å, dove π/a = 1,571 Å⁻¹). */
  kWindow: 1.7,
  /** Finestra fissa in celle sullo spazio reale: x ∈ [−0,5a, 8,5a], più 1 cella di margine a destra per Tψ. */
  cellsMin: -0.5,
  cellsMax: 8.5,
  cellsSampleMax: 9.5,
  /** 60 campioni per cella su 10 celle [−0,5, 9,5] + 1. */
  xSamples: 601,
  kStepFrac: 1 / 24,
  maxRepetitionCells: 48,
  translateDurationSec: 0.8
} as const
