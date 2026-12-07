/**
 * Modello fisico della sezione «È una funzione di Bloch?»:
 * valuta una delle 7 funzioni candidate, applica `blochRatioTest1D` sul passo a o 2a,
 * campiona ψ(x), ψ(x+p), modulo e fase/π del rapporto (`blochRatioCurve1D`),
 * riporta k nella prima zona (`foldToFirstZone1D`) e ricostruisce u_k(x) su 3 celle (`blochPeriodicPart1D`).
 */
import { useMemo } from 'react'
import {
  blochPeriodicPart1D,
  blochRatioCurve1D,
  blochRatioTest1D,
  foldToFirstZone1D,
  type BlochRatioCurve1D,
  type ComplexSamples
} from '../../physics'
import { NUMERICS, type CandidateId, type PeriodFactor } from './manifest'

export type CandidateEvaluator = (x: number) => readonly [number, number]

export interface BlochTestModel {
  readonly a: number
  readonly periodFactor: PeriodFactor
  readonly period: number
  readonly candidateId: CandidateId
  readonly qFrac: number
  readonly isComplex: boolean
  readonly isBloch: boolean
  readonly isBlochWith2a: boolean
  /** Rapporto complesso costante [re, im], oppure null se non è di Bloch. */
  readonly ratio: readonly [number, number] | null
  readonly maxDeviation: number
  /** Vero se |ρ(x)| supera 3 (divergenza negli zeri di ψ(x)). */
  readonly hasModulusOverflow: boolean
  /** Fase θ = arg(ρ) in unità di π, nell'intervallo (−1, 1]; null se non è di Bloch. */
  readonly phaseOverPi: number | null
  /** k nella prima zona (−π/period, π/period] in unità di π/a e in Å⁻¹. */
  readonly kReducedFrac: number | null
  readonly kReduced: number | null
  /** k «naturale» scritto nella formula (es. 3π/a per la (b), q per e^{iqx}); null se non esiste. */
  readonly kNaturalFrac: number | null
  readonly kNatural: number | null
  /** Vero se kNatural differisce da kReduced (occorre sottrarre un multiplo di G). */
  readonly wasFolded: boolean
  /** Vero se kReduced cade sul bordo positivo della zona del reticolo di passo `period`. */
  readonly isZoneEdge: boolean
  /** Forma simbolica KaTeX di u_k(x) (null se non esiste). */
  readonly ukFormulaTex: string | null
  /** Griglia in unità di celle c ∈ [−0,5, 3,5] per Vista 1. */
  readonly cellGrid: Float64Array
  readonly ratioCurve: BlochRatioCurve1D
  /** Campioni del rapporto nel piano complesso per Vista 2 quando !isBloch. */
  readonly cloudPoints: readonly (readonly [number, number])[]
  /** Griglia su 3 celle del passo effettivo [0, 3·periodFactor] in unità di `a` e campioni di u_k. */
  readonly uCellGrid: Float64Array
  readonly uSamplesPerCell: number
  readonly uWave: ComplexSamples | null
  readonly uMaxAbs: number
}

const CELL_GRID = Float64Array.from(
  { length: NUMERICS.xSamples },
  (_, i) => NUMERICS.cellsMin + ((NUMERICS.cellsMax - NUMERICS.cellsMin) * i) / (NUMERICS.xSamples - 1)
)

const TEST_CELL_GRID = Float64Array.from(
  { length: NUMERICS.testSampleCount },
  (_, i) => 0.013 + ((3.97 - 0.013) * i) / (NUMERICS.testSampleCount - 1)
)

const CLOUD_CELL_GRID = Float64Array.from(
  { length: NUMERICS.cloudSampleCount },
  (_, i) => 0.023 + ((3.96 - 0.023) * i) / (NUMERICS.cloudSampleCount - 1)
)

/** Restituisce la funzione complessa ψ(x) = [re, im] per la candidata e il parametro q/π·a. */
export function makeCandidateEvaluator(candidateId: CandidateId, qFrac: number, a: number): CandidateEvaluator {
  switch (candidateId) {
    case 'cos-pi':
      return (x) => [Math.cos((Math.PI * x) / a), 0]
    case 'exp-3pi':
      return (x) => {
        const arg = (3 * Math.PI * x) / a
        return [Math.cos(arg), Math.sin(arg)]
      }
    case 'cos-half-pi':
      return (x) => [Math.cos((Math.PI * x) / (2 * a)), 0]
    case 'sin-2pi':
      return (x) => [Math.sin((2 * Math.PI * x) / a), 0]
    case 'bloch-mix':
      return (x) => {
        const a1 = (0.3 * Math.PI * x) / a
        const a2 = (2.3 * Math.PI * x) / a
        return [Math.cos(a1) + Math.cos(a2), Math.sin(a1) + Math.sin(a2)]
      }
    case 'plane-wave':
      return (x) => {
        const arg = (qFrac * Math.PI * x) / a
        return [Math.cos(arg), Math.sin(arg)]
      }
    case 'quad-phase':
      return (x) => {
        const u = x / a
        const arg = Math.PI * u * u
        return [Math.cos(arg), Math.sin(arg)]
      }
  }
}

function candidateHasImaginaryPart(candidateId: CandidateId, qFrac: number): boolean {
  if (candidateId === 'cos-pi' || candidateId === 'cos-half-pi' || candidateId === 'sin-2pi') return false
  if (candidateId === 'plane-wave') return Math.abs(qFrac) > 1e-6
  return true
}

function planeWaveUkTex(qFrac: number, kReducedFrac: number): string {
  const diff = qFrac - kReducedFrac
  if (Math.abs(diff) < 1e-4) return '1'
  const rounded = Math.round(diff)
  if (Math.abs(diff - rounded) < 1e-4) {
    if (rounded === 1) return 'e^{i\\pi x/a}'
    if (rounded === -1) return 'e^{-i\\pi x/a}'
    return `e^{${rounded}i\\pi x/a}`
  }
  const formatted = diff.toFixed(2).replace('.', '{,}')
  return `e^{${formatted}i\\pi x/a}`
}

function symbolicUkTex(
  candidateId: CandidateId,
  periodFactor: PeriodFactor,
  qFrac: number,
  kReducedFrac: number
): string | null {
  switch (candidateId) {
    case 'cos-pi':
      return periodFactor === 1 ? '\\tfrac{1}{2}(1 + e^{-2i\\pi x/a})' : '\\cos(\\pi x/a)'
    case 'exp-3pi':
      return periodFactor === 1 ? 'e^{2i\\pi x/a}' : 'e^{3i\\pi x/a}'
    case 'cos-half-pi':
      return periodFactor === 2 ? '\\tfrac{1}{2}(1 + e^{-i\\pi x/a})' : null
    case 'sin-2pi':
      return '\\sin(2\\pi x/a)'
    case 'bloch-mix':
      return '1 + e^{2i\\pi x/a}'
    case 'plane-wave':
      return planeWaveUkTex(qFrac, kReducedFrac)
    case 'quad-phase':
      return null
  }
}

function naturalKFrac(candidateId: CandidateId, qFrac: number, kReducedFrac: number | null): number | null {
  if (kReducedFrac === null) return null
  switch (candidateId) {
    case 'exp-3pi':
      return 3
    case 'plane-wave':
      return qFrac
    case 'cos-pi':
    case 'cos-half-pi':
    case 'sin-2pi':
    case 'bloch-mix':
      return kReducedFrac
    case 'quad-phase':
      return null
  }
}

function cleanZero(x: number): number {
  return Math.abs(x) < 1e-12 ? 0 : x
}

/** Funzione pura di calcolo del modello (riusabile nei test Vitest senza React). */
export function computeBlochTestModel(
  candidateId: CandidateId,
  periodFactor: PeriodFactor,
  qFrac: number
): BlochTestModel {
  const a = NUMERICS.aRef
  const period = periodFactor * a
  const fn = makeCandidateEvaluator(candidateId, qFrac, a)
  const testXs = Float64Array.from(TEST_CELL_GRID, (c) => c * a)
  const test = blochRatioTest1D(fn, period, testXs, NUMERICS.ratioTolerance)
  const isBlochWith2a =
    periodFactor === 2 ? test.isBloch : blochRatioTest1D(fn, 2 * a, testXs, NUMERICS.ratioTolerance).isBloch

  const xs = Float64Array.from(CELL_GRID, (c) => c * a)
  const ratioCurve = blochRatioCurve1D(fn, period, xs)

  let hasModulusOverflow = false
  for (let i = 0; i < ratioCurve.modulus.length; i++) {
    const m = ratioCurve.modulus[i]
    if (Number.isFinite(m) && m > NUMERICS.ratioModulusMax) {
      hasModulusOverflow = true
      break
    }
  }

  let cloudPoints: Array<readonly [number, number]> = []
  if (!test.isBloch) {
    const cloudXs = Float64Array.from(CLOUD_CELL_GRID, (c) => c * a)
    const cloudCurve = blochRatioCurve1D(fn, period, cloudXs)
    const pts: Array<readonly [number, number]> = []
    for (let i = 0; i < cloudXs.length; i++) {
      if (cloudCurve.isZeroDenom[i]) continue
      const r0 = cloudCurve.fRe[i]
      const i0 = cloudCurve.fIm[i]
      const r1 = cloudCurve.shiftedRe[i]
      const i1 = cloudCurve.shiftedIm[i]
      const denom = r0 * r0 + i0 * i0
      if (!(denom > 0)) continue
      pts.push([(r1 * r0 + i1 * i0) / denom, (i1 * r0 - r1 * i0) / denom])
    }
    cloudPoints = pts
  }

  const edgeA = Math.PI / a
  let kReduced: number | null = null
  let kReducedFrac: number | null = null
  let phaseOverPi: number | null = null
  let kNatFrac: number | null = null
  let kNat: number | null = null
  let wasFolded = false
  let isZoneEdge = false

  if (test.isBloch && test.kReduced !== null && test.ratio !== null) {
    kReduced = cleanZero(test.kReduced)
    kReducedFrac = cleanZero(kReduced / edgeA)
    const phaseTheta = (kReduced * period) / Math.PI
    phaseOverPi = cleanZero(phaseTheta <= -1 + 1e-9 ? 1 : phaseTheta)

    kNatFrac = naturalKFrac(candidateId, qFrac, kReducedFrac)
    if (kNatFrac !== null) {
      kNatFrac = cleanZero(kNatFrac)
      // Allinea esattamente la riduzione di foldToFirstZone1D sul passo effettivo `period`
      const folded = foldToFirstZone1D(kNatFrac * edgeA, period)
      kReduced = cleanZero(folded.kReduced)
      kReducedFrac = cleanZero(kReduced / edgeA)
      kNat = kNatFrac * edgeA
      wasFolded = Math.abs(kNatFrac - kReducedFrac) > 1e-4
    }

    const periodEdgeFrac = 1 / periodFactor
    isZoneEdge = Math.abs(Math.abs(kReducedFrac) - periodEdgeFrac) < 1e-4
  }

  const uSamplesPerCell = NUMERICS.uSamplesPerCell
  const uTotalSamples = NUMERICS.uCells * uSamplesPerCell + 1
  const uCellGrid = Float64Array.from(
    { length: uTotalSamples },
    (_, i) => (NUMERICS.uCells * periodFactor * i) / (uTotalSamples - 1)
  )

  let uWave: ComplexSamples | null = null
  let uMaxAbs = 1.25
  if (test.isBloch && kReduced !== null) {
    const uXs = Float64Array.from(uCellGrid, (c) => c * a)
    uWave = blochPeriodicPart1D(fn, kReduced, uXs)
    for (let i = 0; i < uWave.re.length; i++) {
      const mag = Math.hypot(uWave.re[i], uWave.im[i])
      if (mag > uMaxAbs) uMaxAbs = mag
    }
  }

  const ukFormulaTex =
    test.isBloch && kReducedFrac !== null
      ? symbolicUkTex(candidateId, periodFactor, qFrac, kReducedFrac)
      : null

  return {
    a,
    periodFactor,
    period,
    candidateId,
    qFrac,
    isComplex: candidateHasImaginaryPart(candidateId, qFrac),
    isBloch: test.isBloch,
    isBlochWith2a,
    ratio: test.ratio,
    maxDeviation: test.maxDeviation,
    hasModulusOverflow,
    phaseOverPi,
    kReducedFrac,
    kReduced,
    kNaturalFrac: kNatFrac,
    kNatural: kNat,
    wasFolded,
    isZoneEdge,
    ukFormulaTex,
    cellGrid: CELL_GRID,
    ratioCurve,
    cloudPoints,
    uCellGrid,
    uSamplesPerCell,
    uWave,
    uMaxAbs
  }
}

export function useBlochTestModel(
  candidateId: CandidateId,
  periodFactor: PeriodFactor,
  qFracShown: number
): BlochTestModel {
  return useMemo(
    () => computeBlochTestModel(candidateId, periodFactor, qFracShown),
    [candidateId, periodFactor, qFracShown]
  )
}
