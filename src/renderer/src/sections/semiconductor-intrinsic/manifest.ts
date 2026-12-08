/**
 * Manifest della sezione «Bande, Fermi–Dirac e posizione di μ»
 * (slide Parte 1, §§1–30 + Parte 2, §§1–2).
 *
 * Registro dei parametri (id, simbolo, grandezza/colore, unità, intervallo,
 * valore iniziale), preset dei materiali e scelte numeriche.
 *
 * Masse efficaci: massa della densità degli stati (DOS effective mass),
 * che include la degenerazione delle valli (Si: M_c = 6, Ge: M_c = 4)
 * e la combinazione lacune pesanti + leggere. Vedi Tab. 13.1 e Kittel Cap. 8.
 */
import type { QuantityId } from '../../ui/theme'

export type ParamId = 'eg' | 'me' | 'mh' | 'tempK'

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
  { id: 'eg', symbol: 'E_g', quantity: 'E', unit: 'eV', min: 0.1, max: 3.5, step: 0.01, initial: 1.12, digits: 2 },
  { id: 'me', symbol: 'm_e^*/m_0', quantity: 'mstar', unit: '', min: 0.02, max: 2.5, step: 0.01, initial: 1.08, digits: 2 },
  { id: 'mh', symbol: 'm_h^*/m_0', quantity: 'mh', unit: '', min: 0.02, max: 2.5, step: 0.01, initial: 0.55, digits: 2 },
  { id: 'tempK', symbol: 'T', quantity: 'T', unit: 'K', min: 50, max: 2000, step: 10, initial: 300, digits: 0 }
]

export type Params = Readonly<Record<ParamId, number>>

/** Silicio a 300 K (masse DOS da Tab. 13.1 e Kittel Cap. 8). */
export const INITIAL_PARAMS: Params = {
  eg: 1.12,
  me: 1.08,
  mh: 0.55,
  tempK: 300
}

export interface SemiconductorPreset {
  readonly id: string
  readonly name: string
  /** Gap E_g (eV). */
  readonly eg: number
  /** Massa efficace DOS degli elettroni m_de* / m₀. */
  readonly me: number
  /** Massa efficace DOS delle lacune m_dh* / m₀. */
  readonly mh: number
}

/**
 * Preset dei semiconduttori a 300 K. Masse: DOS effective mass (Kittel Cap. 8).
 * Si, Ge, GaAs da Tab. 13.1; InSb da Tab. 7.3.
 */
export const PRESETS: readonly SemiconductorPreset[] = [
  { id: 'si', name: 'Silicio', eg: 1.12, me: 1.08, mh: 0.55 },
  { id: 'ge', name: 'Germanio', eg: 0.66, me: 0.56, mh: 0.29 },
  { id: 'gaas', name: 'GaAs', eg: 1.43, me: 0.063, mh: 0.53 },
  { id: 'insb', name: 'InSb', eg: 0.18, me: 0.015, mh: 0.39 }
]

export type MuMode = 'free' | 'equilibrium'

/** Scelte numeriche della sezione. */
export const NUMERICS = {
  /** Punti nella griglia DOS per il disegno. */
  dosPoints: 401,
  /** Margine in eV oltre i bordi di banda nella visualizzazione. */
  energyMargin: 1.1,
  /** Passo della tastiera su μ in unità di E_g. */
  muNudge: 0.02,
  /** μ iniziale come frazione di E_g (0,5 = metà gap). */
  muInitialFrac: 0.5
} as const
