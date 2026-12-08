/**
 * Manifest della sezione «Drogaggio e modello idrogenoide»
 * (slide Parte 2 §§8–13, §§26–38; Grosso–Parravicini Cap. 13).
 */
import type { DopantKind } from '../../physics'
import type { QuantityId } from '../../ui/theme'

export type ParamId = 'eg' | 'epsS' | 'mRatio' | 'a'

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
  { id: 'eg', symbol: 'E_g', quantity: 'E', unit: 'eV', min: 0.2, max: 3.5, step: 0.01, initial: 1.12, digits: 2 },
  { id: 'epsS', symbol: '\\varepsilon_s', quantity: 'epsS', unit: '', min: 3, max: 22, step: 0.1, initial: 11.7, digits: 1 },
  { id: 'mRatio', symbol: 'm^*/m_0', quantity: 'mstar', unit: '', min: 0.03, max: 1.5, step: 0.01, initial: 0.3, digits: 2 },
  { id: 'a', symbol: 'a', quantity: 'a', unit: 'Å', min: 3.5, max: 7.0, step: 0.01, initial: 5.43, digits: 2 }
]

export type Params = Readonly<Record<ParamId, number>>

/** Silicio drogato n (slide 37 Parte 2: ε_s = 11,7, m_c* / m₀ ≈ 0,30). */
export const INITIAL_PARAMS: Params = {
  eg: 1.12,
  epsS: 11.7,
  mRatio: 0.3,
  a: 5.43
}

export interface DopingMaterialPreset {
  readonly id: string
  readonly name: string
  readonly eg: number
  readonly epsS: number
  /** Massa efficace media conduzione m_c* / m₀ (slide 37 / Tab. 13.1). */
  readonly mc: number
  /** Massa efficace media valenza m_h* / m₀ (Tab. 7.3 / Tab. 13.1). */
  readonly mh: number
  /** Passo reticolare a (Å, Tab. 13.1). */
  readonly a: number
}

export const PRESETS: readonly DopingMaterialPreset[] = [
  { id: 'si', name: 'Silicio', eg: 1.12, epsS: 11.7, mc: 0.3, mh: 0.54, a: 5.43 },
  { id: 'ge', name: 'Germanio', eg: 0.66, epsS: 16.0, mc: 0.2, mh: 0.28, a: 5.65 },
  { id: 'gaas', name: 'GaAs', eg: 1.43, epsS: 13.2, mc: 0.063, mh: 0.5, a: 5.65 }
]

export function defaultMassFor(preset: DopingMaterialPreset, kind: DopantKind): number {
  return kind === 'donor' ? preset.mc : preset.mh
}

export const NUMERICS = {
  /** Numero di punti radiali per F(r) e P(r). */
  radialPoints: 241,
  /** Finestra radiale fissa di confronto (Å): copre comodamente ~80 a₀ ≈ 42 Å o scala con a_I. */
  minRadialWindowA: 45
} as const
