/**
 * Manifest della sezione «Regimi in temperatura e legge di azione di massa»
 * (slide Parte 2 §§13–20; Fig. 7.7, Fig. 13.8, caso Si:P 10¹⁵ cm⁻³).
 */
import type { DopantKind } from '../../physics'
import type { QuantityId } from '../../ui/theme'

export type ParamId = 'tempK' | 'logDop' | 'eg' | 'epsIonMev'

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
  { id: 'tempK', symbol: 'T', quantity: 'T', unit: 'K', min: 25, max: 1000, step: 5, initial: 300, digits: 0 },
  { id: 'logDop', symbol: '\\log_{10} N', quantity: 'n', unit: 'cm⁻³', min: 13.0, max: 18.0, step: 0.1, initial: 15.0, digits: 1 },
  { id: 'eg', symbol: 'E_g', quantity: 'E', unit: 'eV', min: 0.25, max: 2.5, step: 0.01, initial: 1.12, digits: 2 },
  { id: 'epsIonMev', symbol: '\\varepsilon_I', quantity: 'Ei', unit: 'meV', min: 5, max: 120, step: 0.5, initial: 45.6, digits: 1 }
]

export type Params = Readonly<Record<ParamId, number>>

/** Si : P 10¹⁵ cm⁻³ a 300 K (slide 17 Parte 2; Fig. 13.5: ε_d = 45,6 meV). */
export const INITIAL_PARAMS: Params = {
  tempK: 300,
  logDop: 15.0,
  eg: 1.12,
  epsIonMev: 45.6
}

export interface RegimesPreset {
  readonly id: string
  readonly name: string
  readonly kind: DopantKind
  readonly logDop: number
  readonly eg: number
  readonly me: number
  readonly mh: number
  readonly epsIonMev: number
}

export const PRESETS: readonly RegimesPreset[] = [
  { id: 'si-p-15', name: 'Si : P (10¹⁵ cm⁻³)', kind: 'donor', logDop: 15.0, eg: 1.12, me: 1.08, mh: 0.55, epsIonMev: 45.6 },
  { id: 'si-p-17', name: 'Si : P (10¹⁷ cm⁻³)', kind: 'donor', logDop: 17.0, eg: 1.12, me: 1.08, mh: 0.55, epsIonMev: 45.6 },
  { id: 'si-b-16', name: 'Si : B (10¹⁶ cm⁻³)', kind: 'acceptor', logDop: 16.0, eg: 1.12, me: 1.08, mh: 0.55, epsIonMev: 45.7 },
  { id: 'ge-as-15', name: 'Ge : As (10¹⁵ cm⁻³)', kind: 'donor', logDop: 15.0, eg: 0.66, me: 0.56, mh: 0.29, epsIonMev: 14.2 },
  { id: 'gaas-si-16', name: 'GaAs : Si (10¹⁶ cm⁻³)', kind: 'donor', logDop: 16.0, eg: 1.43, me: 0.063, mh: 0.53, epsIonMev: 5.8 }
]

export const NUMERICS = {
  /** Intervallo di 1000/T (K⁻¹) nella vista Arrhenius: [1, 35] -> [1000 K, ~28,6 K]. */
  invTMin: 1.0,
  invTMax: 35.0,
  /** Campioni lungo la curva in temperatura. */
  curvePoints: 220,
  /** T minima e massima nella vista lineare. */
  tLinMin: 25,
  tLinMax: 1000
} as const
