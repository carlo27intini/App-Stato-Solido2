/**
 * Manifest della sezione «Anello di N atomi e k permessi»
 * (dispensa Parte 3, r. 631–647, 707–766; fig. `anello`).
 */
import type { QuantityId } from '../../ui/theme'

export type ParamId = 'a' | 'vG' | 'kFrac'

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
  { id: 'vG', symbol: 'V_{G}', quantity: 'VG', unit: 'eV', min: -3, max: 0, step: 0.05, initial: -1, digits: 2 },
  { id: 'kFrac', symbol: 'k', quantity: 'k', unit: 'π/a', min: -1, max: 1, step: 0.01, initial: 0.25, digits: 2 }
]

export type Params = Readonly<Record<ParamId, number>>

export const INITIAL_PARAMS: Params = {
  a: 3,
  vG: -1,
  kFrac: 0.25
}

export const NUMERICS = {
  minCells: 2,
  maxCells: 32,
  initialCells: 8,
  initialS: 1,
  bands: 2,
  planeWaves: 11,
  /** 193 punti nella prima zona per disegnare bande lisce. */
  kPoints: 193,
  kStepFrac: 1 / 24,
  tourDurationSec: 1.2,
  allowedTolerance: 1e-3
} as const
