/**
 * Collegamento fra lo stato della sezione e physics/: calcola tutte le
 * grandezze fisiche mostrate (DOS, Fermi–Dirac, portatori, μ, bilancio
 * di carica, curve log(n), log(p)) chiamando il modulo di fisica.
 */
import { useMemo } from 'react'
import {
  chargeImbalance,
  concentrationToCm3,
  effectiveDensityOfStates,
  electronConcentrationBoltzmann,
  holeConcentrationBoltzmann,
  intrinsicChemicalPotential,
  intrinsicConcentration,
  sampleDosOccupancy,
  type DosSample
} from '../../physics'
import { HBAR2_OVER_2M0, KB_EV_K } from '../../physics/constants'
import { NUMERICS, type MuMode, type Params } from './manifest'

export interface SemiconductorModel {
  readonly dosSample: DosSample
  readonly summary: {
    readonly nCcm3: number
    readonly nVcm3: number
    readonly nCm3: number
    readonly pCm3: number
    readonly niCm3: number
    readonly muEqEv: number
    readonly muEv: number
    readonly qNet: number
    readonly chargeSign: 'positive' | 'negative' | 'neutral'
    readonly nearEdgeWarning: boolean
  }
  /** Dispersioni paraboliche per la vista bande E(k) (E su asse orizzontale). */
  readonly bands: {
    readonly k: Float64Array
    readonly eCB: Float64Array
    readonly eVB: Float64Array
    readonly eMin: number
    readonly eMax: number
    readonly kMax: number
  }
  /** Curve log10(n(μ)) e log10(p(μ)) in cm⁻³ sull'asse E ∈ [eMin, eMax]. */
  readonly balanceCurves: {
    readonly muGrid: Float64Array
    readonly logN: Float64Array
    readonly logP: Float64Array
    readonly logMin: number
    readonly logMax: number
  }
}

export function useSemiconductorModel(
  params: Params,
  muFreeEv: number,
  muMode: MuMode
): SemiconductorModel {
  const { eg, me, mh, tempK } = params

  const muEqEv = useMemo(
    () => intrinsicChemicalPotential(tempK, eg, me, mh),
    [tempK, eg, me, mh]
  )

  const muEv = muMode === 'equilibrium' ? muEqEv : muFreeEv

  const dosSample = useMemo(
    () => sampleDosOccupancy(eg, me, mh, muEv, tempK, NUMERICS.dosPoints, NUMERICS.energyMargin),
    [eg, me, mh, muEv, tempK]
  )

  const summary = useMemo(() => {
    const nC = effectiveDensityOfStates(me, tempK)
    const nV = effectiveDensityOfStates(mh, tempK)
    const n = electronConcentrationBoltzmann(muEv, tempK, eg, me)
    const p = holeConcentrationBoltzmann(muEv, tempK, mh)
    const ni = intrinsicConcentration(tempK, eg, me, mh)
    const qNet = chargeImbalance(muEv, tempK, eg, me, mh)

    const nCm3 = concentrationToCm3(n)
    const pCm3 = concentrationToCm3(p)
    const niCm3 = concentrationToCm3(ni)
    const nCcm3 = concentrationToCm3(nC)
    const nVcm3 = concentrationToCm3(nV)

    const maxNP = Math.max(n, p)
    const relQ = maxNP > 0 ? Math.abs(qNet) / maxNP : 0
    const chargeSign: 'positive' | 'negative' | 'neutral' =
      relQ < 0.01 ? 'neutral' : qNet > 0 ? 'positive' : 'negative'

    const kT = KB_EV_K * tempK
    const nearEdgeWarning = muEv < 3 * kT || eg - muEv < 3 * kT

    return { nCcm3, nVcm3, nCm3, pCm3, niCm3, muEqEv, muEv, qNet, chargeSign, nearEdgeWarning }
  }, [eg, me, mh, muEv, tempK, muEqEv])

  const bands = useMemo(() => {
    const margin = NUMERICS.energyMargin
    const eMin = -margin
    const eMax = eg + margin
    const kMaxCB = me > 0 ? Math.sqrt((margin * me) / HBAR2_OVER_2M0) : 1
    const kMaxVB = mh > 0 ? Math.sqrt((margin * mh) / HBAR2_OVER_2M0) : 1
    const kMax = Math.max(kMaxCB, kMaxVB)
    const nK = 201
    const k = new Float64Array(nK)
    const eCB = new Float64Array(nK)
    const eVB = new Float64Array(nK)
    for (let i = 0; i < nK; i++) {
      const kVal = -kMax + (2 * kMax * i) / (nK - 1)
      k[i] = kVal
      eCB[i] = eg + (HBAR2_OVER_2M0 * kVal * kVal) / me
      eVB[i] = -(HBAR2_OVER_2M0 * kVal * kVal) / mh
    }
    return { k, eCB, eVB, eMin, eMax, kMax }
  }, [eg, me, mh])

  const balanceCurves = useMemo(() => {
    const nPts = 161
    const eMin = dosSample.eMin
    const eMax = dosSample.eMax
    const muGrid = new Float64Array(nPts)
    const logN = new Float64Array(nPts)
    const logP = new Float64Array(nPts)
    const nCcm3 = summary.nCcm3
    const nVcm3 = summary.nVcm3
    const kT = KB_EV_K * Math.max(1, tempK)

    for (let i = 0; i < nPts; i++) {
      const mu = eMin + ((eMax - eMin) * i) / (nPts - 1)
      muGrid[i] = mu
      const lnN = Math.log10(Math.max(1e-30, nCcm3)) - ((eg - mu) / kT) * Math.LOG10E
      const lnP = Math.log10(Math.max(1e-30, nVcm3)) - (mu / kT) * Math.LOG10E
      logN[i] = lnN
      logP[i] = lnP
    }

    const logNi = Math.log10(Math.max(1e-30, summary.niCm3))
    const logTop = Math.max(Math.log10(Math.max(1, nCcm3)), Math.log10(Math.max(1, nVcm3))) + 1.5
    const logMin = Math.max(-10, Math.floor(logNi - 8))
    const logMax = Math.ceil(logTop)

    return { muGrid, logN, logP, logMin, logMax }
  }, [dosSample.eMin, dosSample.eMax, eg, tempK, summary.nCcm3, summary.nVcm3, summary.niCm3])

  return { dosSample, summary, bands, balanceCurves }
}
