/**
 * Collegamento fra lo stato della sezione e physics/: calcola livelli,
 * raggio effettivo, funzione inviluppo F(r), densità radiale P(r) e
 * raccoglie gli eventuali dati sperimentali di Ramdas & Rodriguez (1981).
 */
import { useMemo } from 'react'
import {
  envelopeWavefunction1s,
  EXPERIMENTAL_IMPURITIES,
  hydrogenicImpurity,
  radialProbability1s,
  screenedCoulombPotential,
  type DopantKind,
  type ExperimentalImpurityLevel,
  type HydrogenicImpurityResult
} from '../../physics'
import { BOHR_RADIUS_A, RYDBERG_EV } from '../../physics/constants'
import { NUMERICS, type Params } from './manifest'

export interface DopingModel {
  readonly impurity: HydrogenicImpurityResult
  /** Rapporto raggio efficace / passo reticolare (a_I / a). */
  readonly radiusOverLattice: number
  /** Fattore di riduzione rispetto a 1 Ry = 13,606 eV. */
  readonly energyReductionFactor: number
  /** Campioni radiali su r ∈ [0, rMaxA]. */
  readonly radial: {
    readonly rA: Float64Array
    readonly envelopeNorm: Float64Array
    readonly probabilityNorm: Float64Array
    readonly vacuumProbNorm: Float64Array
    readonly rMaxA: number
  }
  /** Livelli sperimentali (solo per Si e Ge nella tabella Ramdas–Rodriguez). */
  readonly experimental: readonly ExperimentalImpurityLevel[]
  /** Potenziale schermato a r = a e r = a_I (eV). */
  readonly potentialAtA: number
  readonly potentialAtRadius: number
}

export function useDopingModel(
  params: Params,
  kind: DopantKind,
  presetId: string | null
): DopingModel {
  const { eg, epsS, mRatio, a } = params

  const impurity = useMemo(
    () => hydrogenicImpurity(eg, mRatio, epsS, kind),
    [eg, mRatio, epsS, kind]
  )

  const radial = useMemo(() => {
    const rMaxA = Math.max(NUMERICS.minRadialWindowA, Math.min(260, impurity.radiusA * 3.1))
    const n = NUMERICS.radialPoints
    const rA = new Float64Array(n)
    const envelopeNorm = new Float64Array(n)
    const probabilityNorm = new Float64Array(n)
    const vacuumProbNorm = new Float64Array(n)

    const f0 = envelopeWavefunction1s(0, impurity.radiusA) || 1
    const pMax = radialProbability1s(impurity.radiusA, impurity.radiusA) || 1
    const pVacMax = radialProbability1s(BOHR_RADIUS_A, BOHR_RADIUS_A) || 1

    for (let i = 0; i < n; i++) {
      const r = (rMaxA * i) / (n - 1)
      rA[i] = r
      envelopeNorm[i] = envelopeWavefunction1s(r, impurity.radiusA) / f0
      probabilityNorm[i] = radialProbability1s(r, impurity.radiusA) / pMax
      vacuumProbNorm[i] = radialProbability1s(r, BOHR_RADIUS_A) / pVacMax
    }
    return { rA, envelopeNorm, probabilityNorm, vacuumProbNorm, rMaxA }
  }, [impurity.radiusA])

  const experimental = useMemo<readonly ExperimentalImpurityLevel[]>(() => {
    if (presetId !== 'si' && presetId !== 'ge') return []
    return EXPERIMENTAL_IMPURITIES[presetId].filter((x) => x.kind === kind)
  }, [presetId, kind])

  const radiusOverLattice = a > 0 ? impurity.radiusA / a : 0
  const energyReductionFactor = impurity.bindingEv > 0 ? RYDBERG_EV / impurity.bindingEv : 0
  const potentialAtA = screenedCoulombPotential(a, epsS)
  const potentialAtRadius = screenedCoulombPotential(impurity.radiusA, epsS)

  return {
    impurity,
    radiusOverLattice,
    energyReductionFactor,
    radial,
    experimental,
    potentialAtA,
    potentialAtRadius
  }
}
