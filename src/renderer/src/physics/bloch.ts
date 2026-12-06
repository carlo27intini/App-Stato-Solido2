/**
 * Teorema di Bloch e periodicità nello spazio reciproco in 1D
 * (dispensa Parte 3, §§ «Il teorema di Bloch» e «Periodicità nello spazio reciproco»,
 * r. 524–896; esercizio E4, r. 2449 e 2484).
 *
 * Si appoggia a `centralEquation1d.ts` (`CentralSolution1D`, `blochCoefficients`)
 * e a `emptyLattice.ts` (`foldToFirstZone1D`), senza duplicarne i calcoli.
 * Unità: Å, Å⁻¹, eV.
 */
import { blochCoefficients, type CentralSolution1D } from './centralEquation1d'
import { foldToFirstZone1D } from './emptyLattice'
import { reciprocalVector1D } from './freeElectron'

export interface ComplexNumber {
  readonly re: number
  readonly im: number
}

export interface ComplexSamples {
  readonly re: Float64Array
  readonly im: Float64Array
}

export interface BlochWaveOptions {
  /** Multiplo intero m del vettore reciproco G = 2π/a per l'etichetta k + mG (default 0). */
  readonly labelShift?: number
  /** Fase globale φ (rad) applicata a u e ψ per continuità lungo k (default 0). */
  readonly phase?: number
}

export interface BlochWave1D {
  /** Etichetta k + mG (Å⁻¹). */
  readonly label: number
  /** Parte periodica u_{k+mG}(x) = e^{−imGx} u_k(x), campionata in `xs`. */
  readonly u: ComplexSamples
  /** Funzione di Bloch ψ(x) = e^{ikx} u_k(x), indipendente da m (r. 795–803). */
  readonly psi: ComplexSamples
  /** Densità |ψ(x)|² = |u(x)|² con media 1 su una cella (come `blochDensity1D`). */
  readonly density: Float64Array
}

export interface AllowedBlochK {
  readonly s: number
  /** k = 2πs / (Na) ∈ [0, 2π/a) (Å⁻¹). */
  readonly k: number
  /** Ripiegato nella prima zona (−π/a, π/a] (Å⁻¹). */
  readonly kReduced: number
}

export interface BlochRatioTestResult {
  readonly ratioRe: Float64Array
  readonly ratioIm: Float64Array
  /** Vero se ρ(x) = f(x+period)/f(x) è costante entro `tolerance` relativa e |ρ| = 1. */
  readonly isBloch: boolean
  readonly ratio: readonly [number, number] | null
  /** Fase di ρ divisa per `period`, in (−π/period, π/period]; `null` se non è Bloch. */
  readonly kReduced: number | null
  readonly maxDeviation: number
}

/**
 * Ricostruisce la funzione di Bloch ψ(x) = e^{ikx} u_k(x) e la sua parte periodica
 * u_{k+mG}(x) = e^{−imGx} u_k(x) nei punti `xs` (Å) a partire dalla soluzione
 * dell'equazione centrale (dispensa P3 r. 543–558, r. 795–803).
 */
export function blochWave1D(
  solution: CentralSolution1D,
  band: number,
  xs: ArrayLike<number>,
  options: BlochWaveOptions = {}
): BlochWave1D {
  const m = options.labelShift ?? 0
  if (!Number.isInteger(m)) throw new RangeError(`labelShift non valido: ${m}`)
  const phase = options.phase ?? 0
  if (!Number.isFinite(phase)) throw new RangeError(`phase non valida: ${phase}`)

  const { g, re, im } = blochCoefficients(solution, band)
  const norm = vectorNorm(re, im)
  const G1 = reciprocalVector1D(solution.a)
  const k = solution.k
  const label = k + m * G1

  const cosPhi = Math.cos(phase)
  const sinPhi = Math.sin(phase)
  const coeffRe = new Float64Array(g.length)
  const coeffIm = new Float64Array(g.length)
  for (let j = 0; j < g.length; j++) {
    const cr = re[j] / norm
    const ci = (im ? im[j] : 0) / norm
    coeffRe[j] = cr * cosPhi - ci * sinPhi
    coeffIm[j] = cr * sinPhi + ci * cosPhi
  }

  const n = xs.length
  const uRe = new Float64Array(n)
  const uIm = new Float64Array(n)
  const psiRe = new Float64Array(n)
  const psiIm = new Float64Array(n)
  const density = new Float64Array(n)

  for (let p = 0; p < n; p++) {
    const x = xs[p]
    let ukRe = 0
    let ukIm = 0
    for (let j = 0; j < g.length; j++) {
      const arg = g[j] * G1 * x
      const c = Math.cos(arg)
      const s = Math.sin(arg)
      ukRe += coeffRe[j] * c - coeffIm[j] * s
      ukIm += coeffRe[j] * s + coeffIm[j] * c
    }

    // ψ(x) = e^{ikx} u_k(x): non dipende dall'etichetta m (r. 795–803).
    const ck = Math.cos(k * x)
    const sk = Math.sin(k * x)
    psiRe[p] = ukRe * ck - ukIm * sk
    psiIm[p] = ukRe * sk + ukIm * ck

    // u_{k+mG}(x) = e^{−imGx} u_k(x) (r. 798).
    if (m === 0) {
      uRe[p] = ukRe
      uIm[p] = ukIm
    } else {
      const cm = Math.cos(-m * G1 * x)
      const sm = Math.sin(-m * G1 * x)
      uRe[p] = ukRe * cm - ukIm * sm
      uIm[p] = ukRe * sm + ukIm * cm
    }

    density[p] = ukRe * ukRe + ukIm * ukIm
  }

  return {
    label,
    u: { re: uRe, im: uIm },
    psi: { re: psiRe, im: psiIm },
    density
  }
}

/**
 * Sovrapposizione Σ_G c_A*(G) c_B(G) sugli indici G comuni delle due soluzioni
 * (utile per mantenere continua la fase di u_k lungo k).
 */
export function blochOverlap1D(
  solA: CentralSolution1D,
  bandA: number,
  solB: CentralSolution1D,
  bandB: number
): ComplexNumber {
  const a = blochCoefficients(solA, bandA)
  const b = blochCoefficients(solB, bandB)
  const normA = vectorNorm(a.re, a.im)
  const normB = vectorNorm(b.re, b.im)

  let re = 0
  let im = 0
  let i = 0
  let j = 0
  // sol.g è ordinato in senso crescente (planeWaveBasis1D).
  while (i < a.g.length && j < b.g.length) {
    if (a.g[i] === b.g[j]) {
      const ar = a.re[i] / normA
      const ai = (a.im ? a.im[i] : 0) / normA
      const br = b.re[j] / normB
      const bi = (b.im ? b.im[j] : 0) / normB
      re += ar * br + ai * bi
      im += ar * bi - ai * br
      i++
      j++
    } else if (a.g[i] < b.g[j]) {
      i++
    } else {
      j++
    }
  }
  return { re, im }
}

/**
 * Fattore di fase per una traslazione di `cells` passi reticolari:
 * e^{ik · cells · a} = [cos(k·cells·a), sin(k·cells·a)] (dispensa P3 r. 617–620).
 */
export function translationPhase1D(k: number, a: number, cells = 1): readonly [number, number] {
  if (!(a > 0)) throw new RangeError(`passo reticolare non valido: ${a}`)
  if (!Number.isFinite(k)) throw new RangeError(`k non valido: ${k}`)
  if (!Number.isFinite(cells)) throw new RangeError(`cells non valido: ${cells}`)
  const theta = k * cells * a
  return [cleanZero(Math.cos(theta)), cleanZero(Math.sin(theta))]
}

/**
 * Il più piccolo numero intero di celle q ≥ 1 tale che e^{ikqa} = 1 entro `tolerance`,
 * cioè ψ_k(x + qa) = ψ_k(x); restituisce `null` se non esiste fino a `maxCells`
 * (dispensa P3 fig. `bloch`, r. 566: per k = 2π/8a dà 8).
 */
export function repetitionCells(k: number, a: number, maxCells = 48, tolerance = 1e-9): number | null {
  if (!(a > 0)) throw new RangeError(`passo reticolare non valido: ${a}`)
  if (!Number.isFinite(k)) throw new RangeError(`k non valido: ${k}`)
  if (!Number.isInteger(maxCells) || maxCells < 1) throw new RangeError(`maxCells non valido: ${maxCells}`)
  if (!(tolerance > 0) || !Number.isFinite(tolerance)) throw new RangeError(`tolerance non valida: ${tolerance}`)

  for (let q = 1; q <= maxCells; q++) {
    const theta = k * q * a
    const diff = Math.hypot(Math.cos(theta) - 1, Math.sin(theta))
    if (diff <= tolerance) return q
  }
  return null
}

/**
 * Valori di k permessi dalle condizioni periodiche di Born–von Karman su un anello
 * di `cells` = N celle di passo `a`: k = 2πs/(Na) per s = 0…N−1, con il rispettivo
 * valore ripiegato nella prima zona (−π/a, π/a] (dispensa P3 r. 640–647, 719–729).
 */
export function allowedBlochK(cells: number, a: number): readonly AllowedBlochK[] {
  if (!Number.isInteger(cells) || cells < 1) throw new RangeError(`cells non valido: ${cells}`)
  if (!(a > 0)) throw new RangeError(`passo reticolare non valido: ${a}`)

  const out: AllowedBlochK[] = []
  const L = cells * a
  for (let s = 0; s < cells; s++) {
    const k = (2 * Math.PI * s) / L
    const { kReduced } = foldToFirstZone1D(k, a)
    out.push({ s, k, kReduced })
  }
  return out
}

/**
 * Termine residuo [p̂ψ − ħ(k+mG)ψ]/ħ in Å⁻¹:
 *   e^{i(k+mG)x} · (1/i) du_{k+mG}/dx = Σ_G c_G (G − m·2π/a) e^{i(k+G)x}
 * (dispensa P3 r. 658–661). Si annulla solo se ψ è autostato di p̂ (onda piana libera).
 */
export function momentumRemainder1D(
  solution: CentralSolution1D,
  band: number,
  xs: ArrayLike<number>,
  labelShift = 0,
  phase = 0
): ComplexSamples {
  if (!Number.isInteger(labelShift)) throw new RangeError(`labelShift non valido: ${labelShift}`)
  if (!Number.isFinite(phase)) throw new RangeError(`phase non valida: ${phase}`)

  const { g, re, im } = blochCoefficients(solution, band)
  const norm = vectorNorm(re, im)
  const G1 = reciprocalVector1D(solution.a)
  const k = solution.k

  const cosPhi = Math.cos(phase)
  const sinPhi = Math.sin(phase)
  const wRe = new Float64Array(g.length)
  const wIm = new Float64Array(g.length)
  for (let j = 0; j < g.length; j++) {
    const factor = (g[j] - labelShift) * G1
    const cr = (re[j] / norm) * factor
    const ci = ((im ? im[j] : 0) / norm) * factor
    wRe[j] = cr * cosPhi - ci * sinPhi
    wIm[j] = cr * sinPhi + ci * cosPhi
  }

  const outRe = new Float64Array(xs.length)
  const outIm = new Float64Array(xs.length)
  for (let p = 0; p < xs.length; p++) {
    const x = xs[p]
    let sr = 0
    let si = 0
    for (let j = 0; j < g.length; j++) {
      const arg = (k + g[j] * G1) * x
      const c = Math.cos(arg)
      const s = Math.sin(arg)
      sr += wRe[j] * c - wIm[j] * s
      si += wRe[j] * s + wIm[j] * c
    }
    outRe[p] = sr
    outIm[p] = si
  }
  return { re: outRe, im: outIm }
}

/**
 * Verifica se una funzione complessa f(x) = [re, im] soddisfa la condizione di Bloch
 * f(x + period) / f(x) = ρ costante con |ρ| = 1 nei punti `xs`
 * (dispensa P3 r. 549–550, r. 762–765, esercizio E4 r. 2449 e 2484).
 */
export function blochRatioTest1D(
  f: (x: number) => readonly [number, number],
  period: number,
  xs: ArrayLike<number>,
  tolerance = 1e-9
): BlochRatioTestResult {
  if (!(period > 0) || !Number.isFinite(period)) throw new RangeError(`period non valido: ${period}`)
  if (!(tolerance > 0) || !Number.isFinite(tolerance)) throw new RangeError(`tolerance non valida: ${tolerance}`)

  const n = xs.length
  const ratioRe = new Float64Array(n)
  const ratioIm = new Float64Array(n)
  const fxVals: Array<readonly [number, number]> = new Array(n)
  const fxpVals: Array<readonly [number, number]> = new Array(n)

  let maxAmp = 0
  for (let i = 0; i < n; i++) {
    const x = xs[i]
    const v0 = f(x)
    const v1 = f(x + period)
    fxVals[i] = v0
    fxpVals[i] = v1
    const a0 = Math.hypot(v0[0], v0[1])
    const a1 = Math.hypot(v1[0], v1[1])
    if (Number.isFinite(a0) && a0 > maxAmp) maxAmp = a0
    if (Number.isFinite(a1) && a1 > maxAmp) maxAmp = a1
  }

  const cutoff = 1e-6 * maxAmp
  let sumRe = 0
  let sumIm = 0
  let validCount = 0

  for (let i = 0; i < n; i++) {
    const [r0, i0] = fxVals[i]
    const [r1, i1] = fxpVals[i]
    const a0 = Math.hypot(r0, i0)
    const a1 = Math.hypot(r1, i1)
    if (!(maxAmp > 0) || !Number.isFinite(a0) || !Number.isFinite(a1) || a0 < cutoff || a1 < cutoff) {
      ratioRe[i] = Number.NaN
      ratioIm[i] = Number.NaN
      continue
    }
    const denom = r0 * r0 + i0 * i0
    const rr = (r1 * r0 + i1 * i0) / denom
    const ri = (i1 * r0 - r1 * i0) / denom
    ratioRe[i] = rr
    ratioIm[i] = ri
    sumRe += rr
    sumIm += ri
    validCount++
  }

  if (validCount === 0) {
    return { ratioRe, ratioIm, isBloch: false, ratio: null, kReduced: null, maxDeviation: Number.NaN }
  }

  const meanRe = sumRe / validCount
  const meanIm = sumIm / validCount
  const meanMag = Math.hypot(meanRe, meanIm)

  let maxSpread = 0
  for (let i = 0; i < n; i++) {
    if (Number.isNaN(ratioRe[i])) continue
    const d = Math.hypot(ratioRe[i] - meanRe, ratioIm[i] - meanIm)
    if (d > maxSpread) maxSpread = d
  }

  const unitError = Math.abs(meanMag - 1)
  const relSpread = maxSpread / Math.max(1, meanMag)
  const maxDeviation = Math.max(relSpread, unitError)
  const isBloch = relSpread <= tolerance && unitError <= tolerance

  if (!isBloch) {
    return { ratioRe, ratioIm, isBloch: false, ratio: null, kReduced: null, maxDeviation }
  }

  let theta = Math.atan2(meanIm, meanRe)
  // Intervallo (−π/period, π/period]: −π si ripiega su +π come in foldToFirstZone1D.
  if (theta <= -Math.PI + 1e-12) theta = Math.PI
  if (Math.abs(theta) <= 1e-13) theta = 0

  return {
    ratioRe,
    ratioIm,
    isBloch: true,
    ratio: [cleanZero(meanRe), cleanZero(meanIm)],
    kReduced: theta / period,
    maxDeviation
  }
}

function vectorNorm(re: Float64Array, im: Float64Array | null): number {
  let sq = 0
  for (let j = 0; j < re.length; j++) {
    sq += re[j] * re[j] + (im ? im[j] * im[j] : 0)
  }
  if (!(sq > 0)) throw new Error('stato nullo')
  return Math.sqrt(sq)
}

function cleanZero(x: number): number {
  return Object.is(x, -0) || Math.abs(x) < 1e-15 ? 0 : x
}
