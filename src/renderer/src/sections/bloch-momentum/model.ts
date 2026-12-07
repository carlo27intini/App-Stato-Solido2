/**
 * Modello fisico della sezione «Quasi-impulso, k + G e velocità»:
 * - funzione di Bloch ψ(x) ferma al variare dell'etichetta m;
 * - onda di partenza e^{i(k+mG)x} e parte periodica u_{k+mG}(x) = e^{−imGx}u_k(x)
 *   interpolate con continuità anche per m non intero durante la transizione;
 * - pesi |c_G|² dell'equazione centrale sulle 5 onde centrali G = −2…+2 (2π/a);
 * - resto di p̂ψ ([p̂ψ − ħ(k+mG)ψ]/ħ) tramite `momentumRemainder1D`;
 * - bande E_n(k) nello schema periodico su 5 zone [−5π/a, 5π/a], asse E fisso per (a, V_G, V_2G);
 * - velocità di gruppo v_n(k) tramite `blochVelocity1D` (esatta anche agli incroci V = 0).
 */
import { useEffect, useMemo, useRef } from 'react'
import {
  ANGSTROM_IN_M,
  blochCoefficients,
  blochOverlap1D,
  blochVelocity1D,
  blochWave1D,
  HBAR_EV_S,
  momentumRemainder1D,
  nearlyFreeBands,
  realGaugePhase1D,
  reciprocalVector1D,
  solveCentralEquation1D,
  zoneEdge1D,
  zonePath1D,
  type BandStructure,
  type CentralSolution1D,
  type PeriodicPotential1D
} from '../../physics'
import { NUMERICS, type Params } from './manifest'

export interface PlaneWaveBar {
  readonly gMultiple: number
  /** k + gMultiple·G in unità π/a (= kFrac + 2·gMultiple). */
  readonly kPlusGFrac: number
  /** Peso |c_G|² ∈ [0, 1]. */
  readonly weight: number
}

export interface BlochMomentumModel {
  readonly a: number
  readonly potential: PeriodicPotential1D
  readonly zoneEdge: number
  readonly G1: number
  readonly bands: BandStructure
  readonly eRange: readonly [number, number]
  readonly selection: {
    readonly kFrac: number
    readonly k: number
    readonly band: number
    readonly m: number
    readonly mShown: number
    readonly kShifted: number
    readonly kShiftedFrac: number
    readonly energy: number
    readonly velocity: number
    /** dE/dk in eV·Å (per la retta tangente su Vista 2). */
    readonly slope: number
    readonly dominantGMultiple: number
    readonly dominantQ: number
    readonly isZeroPotential: boolean
    readonly isDegenerate: boolean
  }
  readonly cellGrid: Float64Array
  readonly xs: Float64Array
  readonly psiRe: Float64Array
  readonly psiIm: Float64Array
  readonly planeWaveRe: Float64Array
  readonly planeWaveIm: Float64Array
  readonly uRe: Float64Array
  readonly uIm: Float64Array
  readonly uMaxAbs: number
  readonly weights: readonly PlaneWaveBar[]
  readonly top3WeightIndices: readonly number[]
  readonly remainderRe: Float64Array
  readonly remainderIm: Float64Array
  readonly remainderMaxTarget: number
  readonly remainderScaleMax: number
  readonly remainderIsZeroTarget: boolean
}

interface PhaseAnchor {
  readonly a: number
  readonly vG: number
  readonly v2G: number
  readonly kFrac: number
  readonly band: number
  readonly phase: number
  readonly solution: CentralSolution1D
}

const CELL_GRID = Float64Array.from(
  { length: NUMERICS.xSamples },
  (_, i) => NUMERICS.cellsMin + ((NUMERICS.cellsMax - NUMERICS.cellsMin) * i) / (NUMERICS.xSamples - 1)
)

function wrapAngle(theta: number): number {
  let t = theta
  while (t <= -Math.PI) t += 2 * Math.PI
  while (t > Math.PI) t -= 2 * Math.PI
  return t
}

/**
 * Trasporta la fase globale dall'ultimo stato confermato fino allo stato corrente
 * con `blochOverlap1D` e `realGaugePhase1D`, evitando salti di segno delle onde.
 */
export function advanceMomentumPhase(
  anchor: PhaseAnchor | null,
  target: { readonly a: number; readonly vG: number; readonly v2G: number; readonly kFrac: number; readonly band: number },
  targetSolution: CentralSolution1D
): number {
  if (!anchor || anchor.band !== target.band) return realGaugePhase1D(targetSolution, target.band, 0)
  const dk = target.kFrac - anchor.kFrac
  const da = target.a - anchor.a
  const dvG = target.vG - anchor.vG
  const dv2G = target.v2G - anchor.v2G
  if (Math.abs(dk) < 1e-12 && Math.abs(da) < 1e-12 && Math.abs(dvG) < 1e-12 && Math.abs(dv2G) < 1e-12) {
    return anchor.phase
  }

  const steps = Math.max(1, Math.min(24, Math.ceil(Math.abs(dk) / (1 / 24))))
  let prevSol = anchor.solution
  let phase = anchor.phase

  for (let s = 1; s <= steps; s++) {
    const t = s / steps
    const currSol =
      s === steps
        ? targetSolution
        : solveCentralEquation1D(
            { a: anchor.a + t * da, fourier: [anchor.vG + t * dvG, anchor.v2G + t * dv2G] },
            (anchor.kFrac + t * dk) * zoneEdge1D(anchor.a + t * da),
            { planeWaves: NUMERICS.planeWaves }
          )
    const ov = blochOverlap1D(prevSol, target.band, currSol, target.band)
    if (Math.hypot(ov.re, ov.im) > 1e-6) {
      phase = wrapAngle(phase - Math.atan2(ov.im, ov.re))
    }
    phase = realGaugePhase1D(currSol, target.band, phase)
    prevSol = currSol
  }
  return phase
}

/**
 * Finestra verticale dell'asse E: fissa per (a, V_G, V_2G), copre le bande 1–3
 * e non cambia scala quando variano k, n o m.
 */
export function energyWindow3Bands(bands: BandStructure): readonly [number, number] {
  let lowest = Infinity
  for (const e of bands.energies[0]) lowest = Math.min(lowest, e)
  let highest = -Infinity
  for (const e of bands.energies[2]) highest = Math.max(highest, e)
  const minE = Math.min(-2, Math.floor(lowest - 1))
  const maxE = Math.ceil(highest + 3)
  return [minE, maxE]
}

export function computeFiveWeights(
  solution: CentralSolution1D,
  band: number,
  kFrac: number
): {
  readonly weights: readonly PlaneWaveBar[]
  readonly top3Indices: readonly number[]
  readonly dominantGMultiple: number
} {
  const { g, re, im } = blochCoefficients(solution, band)
  let normSq = 0
  let domIdx = 0
  let domSq = -1
  const map = new Map<number, number>()
  for (let j = 0; j < g.length; j++) {
    const sq = re[j] * re[j] + (im ? im[j] * im[j] : 0)
    normSq += sq
    if (sq > domSq) {
      domSq = sq
      domIdx = j
    }
  }
  for (let j = 0; j < g.length; j++) {
    const sq = re[j] * re[j] + (im ? im[j] * im[j] : 0)
    map.set(g[j], sq / normSq)
  }

  const weights: PlaneWaveBar[] = NUMERICS.weightGIndices.map((gMultiple) => ({
    gMultiple,
    kPlusGFrac: kFrac + 2 * gMultiple,
    weight: map.get(gMultiple) ?? 0
  }))

  const ranked = weights
    .map((w, idx) => ({ idx, weight: w.weight, absG: Math.abs(w.gMultiple) }))
    .sort((a, b) => b.weight - a.weight || a.absG - b.absG)
  const top3Indices = ranked.slice(0, 3).map((r) => r.idx)

  return {
    weights,
    top3Indices,
    dominantGMultiple: g[domIdx]
  }
}

export function useBlochMomentumModel(
  shown: Params,
  band: number,
  mTarget: number,
  mShown: number
): BlochMomentumModel {
  const { a, vG, v2G, kFrac } = shown
  const pw = NUMERICS.planeWaves
  const anchorRef = useRef<PhaseAnchor | null>(null)

  const potential = useMemo<PeriodicPotential1D>(() => ({ a, fourier: [vG, v2G] }), [a, vG, v2G])
  const zoneEdge = zoneEdge1D(a)
  const G1 = reciprocalVector1D(a)
  const path = useMemo(() => zonePath1D(a, NUMERICS.kPoints), [a])

  const bands = useMemo(
    () => nearlyFreeBands(potential, path, { planeWaves: pw, bands: NUMERICS.bands }),
    [potential, path, pw]
  )
  const eRange = useMemo(() => energyWindow3Bands(bands), [bands])

  const baseState = useMemo(() => {
    const k = kFrac * zoneEdge
    const solution = solveCentralEquation1D(potential, k, { planeWaves: pw })
    const phase = advanceMomentumPhase(anchorRef.current, { a, vG, v2G, kFrac, band }, solution)
    const xs = Float64Array.from(CELL_GRID, (c) => c * a)
    const wave0 = blochWave1D(solution, band, xs, { labelShift: 0, phase })
    const rem0 = momentumRemainder1D(solution, band, xs, 0, phase)
    const velocity = blochVelocity1D(solution, band)
    const slope = (velocity / ANGSTROM_IN_M) * HBAR_EV_S

    let uMaxAbs = 1.25
    for (let i = 0; i < xs.length; i++) {
      const mag = Math.hypot(wave0.u.re[i], wave0.u.im[i])
      if (mag > uMaxAbs) uMaxAbs = mag
    }

    const { weights, top3Indices, dominantGMultiple } = computeFiveWeights(solution, band, kFrac)
    const energy = solution.energies[band]
    const isZeroPotential = Math.abs(vG) < 1e-4 && Math.abs(v2G) < 1e-4
    const isEdgeVGZero = Math.abs(vG) < 1e-4 && Math.abs(Math.abs(kFrac) - 1) < 1e-4 && band <= 1
    const es = solution.energies
    const scale = Math.max(1, Math.abs(energy))
    const degNeighbor =
      (band > 0 && Math.abs(energy - es[band - 1]) < 1e-5 * scale) ||
      (band + 1 < es.length && Math.abs(es[band + 1] - energy) < 1e-5 * scale)
    const isDegenerate = (isZeroPotential || isEdgeVGZero) && degNeighbor

    // Scala fissa del resto lungo m = −2…+2 per evitare salti dell'asse verticale al cambio di m
    let remainderScaleMax = 1.0
    for (const mSample of NUMERICS.weightGIndices) {
      for (let i = 0; i < xs.length; i += 4) {
        const rr = rem0.re[i] - mSample * G1 * wave0.psi.re[i]
        const ri = rem0.im[i] - mSample * G1 * wave0.psi.im[i]
        const mag = Math.hypot(rr, ri)
        if (mag > remainderScaleMax) remainderScaleMax = mag
      }
    }

    return {
      k,
      solution,
      phase,
      xs,
      wave0,
      rem0,
      velocity,
      slope,
      uMaxAbs,
      weights,
      top3Indices,
      dominantGMultiple,
      energy,
      isZeroPotential,
      isDegenerate,
      remainderScaleMax
    }
  }, [a, vG, v2G, kFrac, band, potential, zoneEdge, G1, pw])

  useEffect(() => {
    anchorRef.current = {
      a,
      vG,
      v2G,
      kFrac,
      band,
      phase: baseState.phase,
      solution: baseState.solution
    }
  }, [a, vG, v2G, kFrac, band, baseState.phase, baseState.solution])

  const labelView = useMemo(() => {
    const { xs, k, wave0, rem0 } = baseState
    const n = xs.length
    const planeWaveRe = new Float64Array(n)
    const planeWaveIm = new Float64Array(n)
    const uRe = new Float64Array(n)
    const uIm = new Float64Array(n)
    const remainderRe = new Float64Array(n)
    const remainderIm = new Float64Array(n)

    const kEff = k + mShown * G1
    const shiftFreq = mShown * G1
    for (let i = 0; i < n; i++) {
      const x = xs[i]
      planeWaveRe[i] = Math.cos(kEff * x)
      planeWaveIm[i] = Math.sin(kEff * x)

      const c = Math.cos(-shiftFreq * x)
      const s = Math.sin(-shiftFreq * x)
      const ur = wave0.u.re[i]
      const ui = wave0.u.im[i]
      uRe[i] = ur * c - ui * s
      uIm[i] = ur * s + ui * c

      remainderRe[i] = rem0.re[i] - shiftFreq * wave0.psi.re[i]
      remainderIm[i] = rem0.im[i] - shiftFreq * wave0.psi.im[i]
    }

    // Valore massimo esatto per l'etichetta target intera mTarget
    let remainderMaxTarget = 0
    for (let i = 0; i < n; i++) {
      const rr = rem0.re[i] - mTarget * G1 * wave0.psi.re[i]
      const ri = rem0.im[i] - mTarget * G1 * wave0.psi.im[i]
      const mag = Math.hypot(rr, ri)
      if (mag > remainderMaxTarget) remainderMaxTarget = mag
    }

    return {
      planeWaveRe,
      planeWaveIm,
      uRe,
      uIm,
      remainderRe,
      remainderIm,
      remainderMaxTarget,
      remainderIsZeroTarget: remainderMaxTarget < 1e-4
    }
  }, [baseState, G1, mShown, mTarget])

  return {
    a,
    potential,
    zoneEdge,
    G1,
    bands,
    eRange,
    selection: {
      kFrac,
      k: baseState.k,
      band,
      m: mTarget,
      mShown,
      kShifted: baseState.k + mTarget * G1,
      kShiftedFrac: kFrac + 2 * mTarget,
      energy: baseState.energy,
      velocity: baseState.velocity,
      slope: baseState.slope,
      dominantGMultiple: baseState.dominantGMultiple,
      dominantQ: baseState.k + baseState.dominantGMultiple * G1,
      isZeroPotential: baseState.isZeroPotential,
      isDegenerate: baseState.isDegenerate
    },
    cellGrid: CELL_GRID,
    xs: baseState.xs,
    psiRe: baseState.wave0.psi.re,
    psiIm: baseState.wave0.psi.im,
    planeWaveRe: labelView.planeWaveRe,
    planeWaveIm: labelView.planeWaveIm,
    uRe: labelView.uRe,
    uIm: labelView.uIm,
    uMaxAbs: baseState.uMaxAbs,
    weights: baseState.weights,
    top3WeightIndices: baseState.top3Indices,
    remainderRe: labelView.remainderRe,
    remainderIm: labelView.remainderIm,
    remainderMaxTarget: labelView.remainderMaxTarget,
    remainderScaleMax: baseState.remainderScaleMax,
    remainderIsZeroTarget: labelView.remainderIsZeroTarget
  }
}
