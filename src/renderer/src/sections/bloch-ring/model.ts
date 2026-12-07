/**
 * Modello fisico della sezione «Anello di N atomi e k permessi»:
 * - N valori permessi k = 2πs/(Na) nella prima zona (−π/a, π/a] tramite `allowedBlochK`;
 * - onde di Bloch ψ(x) sull'anello [0, Na] con continuità di fase (`blochOverlap1D` + `realGaugePhase1D`);
 * - bande 1 e 2 dell'equazione centrale con finestra verticale fissa per (a, V_G);
 * - verifica di chiusura sull'anello C^N = e^{ikNa} (per «k qualunque»).
 */
import { useEffect, useMemo, useRef } from 'react'
import {
  allowedBlochK,
  blochOverlap1D,
  blochWave1D,
  foldToFirstZone1D,
  nearlyFreeBands,
  realGaugePhase1D,
  solveCentralEquation1D,
  translationPhase1D,
  zoneEdge1D,
  zonePath1D,
  type AllowedBlochK,
  type BandStructure,
  type CentralSolution1D,
  type PeriodicPotential1D
} from '../../physics'
import { NUMERICS, type Params } from './manifest'

export interface AllowedBandPoint {
  readonly s: number
  readonly k: number
  readonly kReduced: number
  readonly kFrac: number
  readonly kReducedFrac: number
  /** Energie sulle bande 1 e 2 (eV). */
  readonly energies: readonly [number, number]
}

export interface BlochRingModel {
  readonly nCells: number
  readonly s: number
  readonly a: number
  readonly vG: number
  readonly band: number
  readonly freeK: boolean
  readonly potential: PeriodicPotential1D
  readonly zoneEdge: number
  /** Passo Δk = 2π/(Na) in Å⁻¹ e in unità di π/a. */
  readonly deltaK: number
  readonly deltaKFrac: number
  /** k attivo in Å⁻¹ (2πs/Na oppure k continuo se `freeK`), e in unità π/a. */
  readonly k: number
  readonly kFrac: number
  /** k ripiegato nella prima zona (−π/a, π/a] in Å⁻¹ e in unità π/a. */
  readonly kReduced: number
  readonly kReducedFrac: number
  /** Fattore di traslazione per una cella: C = e^{ika} = [re, im]. */
  readonly stepFactor: readonly [number, number]
  /** Fattore dopo un giro completo: C^N = e^{ikNa} = [re, im]. */
  readonly closureFactor: readonly [number, number]
  /** Scarto |e^{ikNa} − 1|: ~0 per k permessi, > 0 per k non ammessi sull'anello. */
  readonly closureMismatch: number
  readonly isAllowed: boolean
  /** Vero se k > π/a (s > N/2 in modalità discreta) e quindi va ripiegato. */
  readonly isFolded: boolean
  /** Vero se la banda scelta dista meno di 1 meV da una banda adiacente (stato degenere). */
  readonly isDegenerate: boolean
  readonly energy: number
  readonly bands: BandStructure
  readonly eRange: readonly [number, number]
  readonly allowed: readonly AllowedBlochK[]
  readonly allowedPoints: readonly AllowedBandPoint[]
  /** Campioni lungo l'anello x ∈ [0, Na] (Å) e relativa parte reale Re ψ(x). */
  readonly xs: Float64Array
  readonly psiRe: Float64Array
  readonly psiMaxAbs: number
}

interface PhaseAnchor {
  readonly a: number
  readonly vG: number
  readonly k: number
  readonly band: number
  readonly phase: number
  readonly solution: CentralSolution1D
}

function wrapAngle(theta: number): number {
  let t = theta
  while (t <= -Math.PI) t += 2 * Math.PI
  while (t > Math.PI) t -= 2 * Math.PI
  return t
}

/**
 * Trasporta la fase globale dall'ultimo stato confermato fino allo stato corrente
 * lungo (k, a, vG) e applica `realGaugePhase1D` per mantenere visibile Re ψ senza salti di segno.
 */
export function advanceRingPhase(
  anchor: PhaseAnchor | null,
  target: { readonly a: number; readonly vG: number; readonly k: number; readonly band: number },
  targetSolution: CentralSolution1D
): number {
  if (!anchor || anchor.band !== target.band) {
    return realGaugePhase1D(targetSolution, target.band, 0)
  }
  const dk = target.k - anchor.k
  const da = target.a - anchor.a
  const dvG = target.vG - anchor.vG
  if (Math.abs(dk) < 1e-12 && Math.abs(da) < 1e-12 && Math.abs(dvG) < 1e-12) {
    return anchor.phase
  }

  const dkMax = Math.max(1e-6, NUMERICS.kStepFrac * zoneEdge1D(target.a))
  const steps = Math.max(1, Math.min(24, Math.ceil(Math.abs(dk) / dkMax)))
  let prevSol = anchor.solution
  let phase = anchor.phase

  for (let s = 1; s <= steps; s++) {
    const t = s / steps
    const currSol =
      s === steps
        ? targetSolution
        : solveCentralEquation1D(
            { a: anchor.a + t * da, fourier: [anchor.vG + t * dvG, 0] },
            anchor.k + t * dk,
            { planeWaves: NUMERICS.planeWaves }
          )
    const ov = blochOverlap1D(prevSol, target.band, currSol, target.band)
    const mag = Math.hypot(ov.re, ov.im)
    if (mag > 1e-6) {
      phase = wrapAngle(phase - Math.atan2(ov.im, ov.re))
    }
    phase = realGaugePhase1D(currSol, target.band, phase)
    prevSol = currSol
  }
  return phase
}

/** Finestra verticale dell'asse E: copre sempre le bande 1 e 2, indipendente da N, s, k e n. */
export function energyWindow2Bands(bands: BandStructure): readonly [number, number] {
  let lowest = Infinity
  for (const e of bands.energies[0]) lowest = Math.min(lowest, e)
  let highest = -Infinity
  for (const e of bands.energies[1]) highest = Math.max(highest, e)
  return [Math.min(-2, Math.floor(lowest - 1)), Math.ceil(highest + 3)]
}

export function useBlochRingModel(
  nCells: number,
  s: number,
  band: number,
  shownParams: Params,
  freeK: boolean
): BlochRingModel {
  const { a, vG, kFrac: freeKFrac } = shownParams
  const pw = NUMERICS.planeWaves
  const anchorRef = useRef<PhaseAnchor | null>(null)

  const potential = useMemo<PeriodicPotential1D>(() => ({ a, fourier: [vG, 0] }), [a, vG])
  const zoneEdge = zoneEdge1D(a)
  const path = useMemo(() => zonePath1D(a, NUMERICS.kPoints), [a])

  const bands = useMemo(
    () => nearlyFreeBands(potential, path, { planeWaves: pw, bands: NUMERICS.bands }),
    [potential, path, pw]
  )
  const eRange = useMemo(() => energyWindow2Bands(bands), [bands])

  const allowed = useMemo(() => allowedBlochK(nCells, a), [nCells, a])

  const allowedPoints = useMemo<readonly AllowedBandPoint[]>(
    () =>
      allowed.map((item) => {
        const sol = solveCentralEquation1D(potential, item.kReduced, { planeWaves: pw, coefficients: false })
        return {
          s: item.s,
          k: item.k,
          kReduced: item.kReduced,
          kFrac: (2 * item.s) / nCells,
          kReducedFrac: item.kReduced / zoneEdge,
          energies: [sol.energies[0], sol.energies[1]]
        }
      }),
    [allowed, potential, pw, nCells, zoneEdge]
  )

  const waveState = useMemo(() => {
    const k = freeK ? freeKFrac * zoneEdge : (2 * Math.PI * s) / (nCells * a)
    const kFrac = k / zoneEdge
    const { kReduced } = foldToFirstZone1D(k, a)
    const kReducedFrac = kReduced / zoneEdge
    const solution = solveCentralEquation1D(potential, k, { planeWaves: pw })
    const phase = advanceRingPhase(anchorRef.current, { a, vG, k, band }, solution)

    const sampleCount = Math.max(241, nCells * 28 + 1)
    const L = nCells * a
    const xs = Float64Array.from({ length: sampleCount }, (_, i) => (L * i) / (sampleCount - 1))
    const wave = blochWave1D(solution, band, xs, { phase })
    let psiMaxAbs = 1.2
    for (let i = 0; i < wave.u.re.length; i++) {
      psiMaxAbs = Math.max(psiMaxAbs, Math.hypot(wave.u.re[i], wave.u.im[i]))
    }

    const stepFactor = translationPhase1D(k, a, 1)
    const closureFactor = translationPhase1D(k, a, nCells)
    const closureMismatch = Math.hypot(closureFactor[0] - 1, closureFactor[1])
    const isAllowed = !freeK || closureMismatch < NUMERICS.allowedTolerance
    const isFolded = !freeK && k > zoneEdge + 1e-9
    const energy = solution.energies[band]
    const es = solution.energies
    const isDegenerate =
      (band > 0 && Math.abs(energy - es[band - 1]) < 1e-3) ||
      (band + 1 < es.length && Math.abs(es[band + 1] - energy) < 1e-3)

    return {
      k,
      kFrac,
      kReduced,
      kReducedFrac,
      solution,
      phase,
      xs,
      psiRe: wave.psi.re,
      psiMaxAbs,
      energy,
      stepFactor,
      closureFactor,
      closureMismatch,
      isAllowed,
      isFolded,
      isDegenerate
    }
  }, [freeK, freeKFrac, s, nCells, a, vG, band, potential, zoneEdge, pw])

  useEffect(() => {
    anchorRef.current = {
      a,
      vG,
      k: waveState.k,
      band,
      phase: waveState.phase,
      solution: waveState.solution
    }
  }, [a, vG, waveState.k, band, waveState.phase, waveState.solution])

  const deltaK = (2 * Math.PI) / (nCells * a)
  const deltaKFrac = 2 / nCells

  return {
    nCells,
    s,
    a,
    vG,
    band,
    freeK,
    potential,
    zoneEdge,
    deltaK,
    deltaKFrac,
    k: waveState.k,
    kFrac: waveState.kFrac,
    kReduced: waveState.kReduced,
    kReducedFrac: waveState.kReducedFrac,
    stepFactor: waveState.stepFactor,
    closureFactor: waveState.closureFactor,
    closureMismatch: waveState.closureMismatch,
    isAllowed: waveState.isAllowed,
    isFolded: waveState.isFolded,
    isDegenerate: waveState.isDegenerate,
    energy: waveState.energy,
    bands,
    eRange,
    allowed,
    allowedPoints,
    xs: waveState.xs,
    psiRe: waveState.psiRe,
    psiMaxAbs: waveState.psiMaxAbs
  }
}
