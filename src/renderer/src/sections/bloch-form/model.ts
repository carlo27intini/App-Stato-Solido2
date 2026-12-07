/**
 * Modello fisico della sezione «La forma di Bloch»:
 * calcola bande E_n(k), banda libera di confronto, onda di Bloch ψ e parte periodica u_k
 * con continuità di fase tramite `blochOverlap1D`, fattore di traslazione e^{ika} e
 * periodo di ripetizione in celle.
 */
import { useEffect, useMemo, useRef } from 'react'
import {
  blochOverlap1D,
  blochWave1D,
  emptyLatticeBands,
  nearlyFreeBands,
  potentialAt,
  realGaugePhase1D,
  repetitionCells,
  solveCentralEquation1D,
  translationPhase1D,
  zoneBoundaryEnergy,
  zoneEdge1D,
  zonePath1D,
  type BandStructure,
  type CentralSolution1D,
  type PeriodicPotential1D
} from '../../physics'
import { NUMERICS, type Params } from './manifest'

export interface BlochFormModel {
  readonly a: number
  readonly potential: PeriodicPotential1D
  readonly zoneEdge: number
  readonly E0: number
  readonly bands: BandStructure
  readonly freeBands: BandStructure
  readonly eRange: readonly [number, number]
  readonly selection: {
    readonly kFrac: number
    readonly k: number
    readonly band: number
    readonly energy: number
    readonly phase: number
    readonly isZeroPotential: boolean
    readonly isDegenerate: boolean
  }
  /** Fattore e^{ika} = [cos ka, sin ka]. */
  readonly translationPhase: readonly [number, number]
  /** ka in rad. */
  readonly kaRad: number
  /** q ≥ 1 più piccolo con e^{ikqa} = 1 (fino a 48 celle), oppure null. */
  readonly repeatCells: number | null
  /** Lunghezza d'onda λ = 2π/k in Å e in celle (λ/a); null per k = 0. */
  readonly wavelength: { readonly angstrom: number; readonly cells: number } | null
  /** Indice (0-based) del gruppo di bande usato per la scala dell'asse E: 1 (n = 1–2) o 3 (n = 3–4). */
  readonly bandGroupTop: number
  /** Griglia campionata in unità di celle c ∈ [−0,5, 9,5] e in Å (x = c·a). */
  readonly cellGrid: Float64Array
  readonly xs: Float64Array
  /** Indice limite in `cellGrid` / `xs` corrispondente a c = 8,5 (finestra visibile [−0,5a, 8,5a]). */
  readonly visibleEndIndex: number
  readonly potentialSamples: Float64Array
  readonly uRe: Float64Array
  readonly uIm: Float64Array
  readonly psiRe: Float64Array
  readonly psiIm: Float64Array
  readonly density: Float64Array
  readonly translatedPsiRe: Float64Array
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
  (_, i) =>
    NUMERICS.cellsMin + ((NUMERICS.cellsSampleMax - NUMERICS.cellsMin) * i) / (NUMERICS.xSamples - 1)
)

const VISIBLE_END_INDEX = Math.round(
  ((NUMERICS.cellsMax - NUMERICS.cellsMin) / (NUMERICS.cellsSampleMax - NUMERICS.cellsMin)) *
    (NUMERICS.xSamples - 1)
)

function wrapAngle(theta: number): number {
  let t = theta
  while (t <= -Math.PI) t += 2 * Math.PI
  while (t > Math.PI) t -= 2 * Math.PI
  return t
}

/**
 * Trasporta la fase globale dall'ultimo stato confermato fino allo stato corrente
 * a piccoli passi in (kFrac, a, vG, v2G), massimizzando la sovrapposizione `blochOverlap1D`
 * (trasporto di fase φ_tr). A ogni passo la fase è poi avvicinata a quella che rende ψ il più
 * reale possibile, con peso |z| (`realGaugePhase1D`).
 */
export function advancePhaseFromAnchor(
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

  const steps = Math.max(1, Math.min(24, Math.ceil(Math.abs(dk) / NUMERICS.kStepFrac)))
  let prevSol = anchor.solution
  let phase = anchor.phase

  for (let s = 1; s <= steps; s++) {
    const t = s / steps
    let currSol: CentralSolution1D
    if (s === steps) {
      currSol = targetSolution
    } else {
      const aStep = anchor.a + t * da
      const kStep = (anchor.kFrac + t * dk) * zoneEdge1D(aStep)
      currSol = solveCentralEquation1D(
        { a: aStep, fourier: [anchor.vG + t * dvG, anchor.v2G + t * dv2G] },
        kStep,
        { planeWaves: NUMERICS.planeWaves }
      )
    }
    const ov = blochOverlap1D(prevSol, target.band, currSol, target.band)
    const mag = Math.hypot(ov.re, ov.im)
    if (mag > 1e-6) {
      phase = wrapAngle(phase - Math.atan2(ov.im, ov.re))
    }
    // Fase globale «il più reale possibile» (|z|·(φ* − φ_tr)): Re ψ non sparisce negli stati stazionari.
    phase = realGaugePhase1D(currSol, target.band, phase)
    prevSol = currSol
  }
  return phase
}

/**
 * Finestra in energia dell'asse E: dipende solo dalle bande (quindi da a, V_G e V_2G) e dal gruppo
 * di banda scelto, non da k né da n dentro lo stesso gruppo.
 * Per n = 1–2 copre interamente le bande 1–2 più 3 eV; per n = 3–4 le bande 1–4 più 3 eV.
 * Con la legenda dell'elettrone libero (angolo in alto a destra) si aggiunge una fascia vuota in alto.
 */
export function energyWindow(
  bands: BandStructure,
  groupTop: number,
  withLegendHeadroom: boolean
): readonly [number, number] {
  let lowest = Infinity
  for (const e of bands.energies[0]) lowest = Math.min(lowest, e)
  let highest = -Infinity
  for (const e of bands.energies[groupTop]) highest = Math.max(highest, e)
  const minE = Math.min(-2, Math.floor(lowest - 1))
  let maxE = Math.ceil(highest + 3)
  if (withLegendHeadroom) maxE += Math.ceil(0.45 * (maxE - minE))
  return [minE, maxE]
}

export function useBlochFormModel(
  shown: Params,
  target: Params,
  band: number,
  legendHeadroom = false
): BlochFormModel {
  const { a, vG, v2G, kFrac } = shown
  const pw = NUMERICS.planeWaves
  const anchorRef = useRef<PhaseAnchor | null>(null)

  const potential = useMemo<PeriodicPotential1D>(() => ({ a, fourier: [vG, v2G] }), [a, vG, v2G])
  const path = useMemo(() => zonePath1D(a, NUMERICS.kPoints), [a])
  const zoneEdge = zoneEdge1D(a)
  const E0 = zoneBoundaryEnergy(a)

  const bands = useMemo(
    () => nearlyFreeBands(potential, path, { planeWaves: pw, bands: NUMERICS.bands }),
    [potential, path, pw]
  )
  const freeBands = useMemo(() => emptyLatticeBands(a, path, NUMERICS.bands), [a, path])

  const state = useMemo(() => {
    const k = kFrac * zoneEdge
    const solution = solveCentralEquation1D(potential, k, { planeWaves: pw })
    const phase = advancePhaseFromAnchor(anchorRef.current, { a, vG, v2G, kFrac, band }, solution)
    const xs = Float64Array.from(CELL_GRID, (c) => c * a)
    const wave = blochWave1D(solution, band, xs, { phase })
    const potentialSamples = xs.map((x) => potentialAt(potential, x))
    const translationPhase = translationPhase1D(k, a, 1)
    const [pr, pi] = translationPhase
    const translatedPsiRe = new Float64Array(xs.length)
    for (let i = 0; i < xs.length; i++) {
      translatedPsiRe[i] = pr * wave.psi.re[i] - pi * wave.psi.im[i]
    }
    const energy = solution.energies[band]
    const isZeroPotential = Math.abs(vG) < 1e-4 && Math.abs(v2G) < 1e-4
    const e = solution.energies
    const scale = Math.max(1, Math.abs(energy))
    const degNeighbor =
      (band > 0 && Math.abs(energy - e[band - 1]) < 1e-5 * scale) ||
      (band + 1 < e.length && Math.abs(e[band + 1] - energy) < 1e-5 * scale)
    const isDegenerate = isZeroPotential && degNeighbor

    return {
      k,
      solution,
      phase,
      xs,
      wave,
      potentialSamples,
      translationPhase,
      translatedPsiRe,
      energy,
      isZeroPotential,
      isDegenerate
    }
  }, [a, vG, v2G, kFrac, band, potential, zoneEdge, pw])

  useEffect(() => {
    anchorRef.current = {
      a,
      vG,
      v2G,
      kFrac,
      band,
      phase: state.phase,
      solution: state.solution
    }
  }, [a, vG, v2G, kFrac, band, state.phase, state.solution])

  const bandGroupTop = band <= 1 ? 1 : 3
  const eRange = useMemo<readonly [number, number]>(
    () => energyWindow(bands, bandGroupTop, legendHeadroom),
    [bands, bandGroupTop, legendHeadroom]
  )

  const repeatCells = useMemo(() => {
    const targetZoneEdge = zoneEdge1D(target.a)
    return repetitionCells(target.kFrac * targetZoneEdge, target.a, NUMERICS.maxRepetitionCells)
  }, [target.a, target.kFrac])

  return {
    a,
    potential,
    zoneEdge,
    E0,
    bands,
    freeBands,
    eRange,
    selection: {
      kFrac,
      k: state.k,
      band,
      energy: state.energy,
      phase: state.phase,
      isZeroPotential: state.isZeroPotential,
      isDegenerate: state.isDegenerate
    },
    translationPhase: state.translationPhase,
    kaRad: state.k * a,
    repeatCells,
    wavelength:
      Math.abs(state.k) < 1e-9
        ? null
        : { angstrom: (2 * Math.PI) / Math.abs(state.k), cells: (2 * Math.PI) / Math.abs(state.k) / a },
    bandGroupTop,
    cellGrid: CELL_GRID,
    xs: state.xs,
    visibleEndIndex: VISIBLE_END_INDEX,
    potentialSamples: state.potentialSamples,
    uRe: state.wave.u.re,
    uIm: state.wave.u.im,
    psiRe: state.wave.psi.re,
    psiIm: state.wave.psi.im,
    density: state.wave.density,
    translatedPsiRe: state.translatedPsiRe
  }
}
