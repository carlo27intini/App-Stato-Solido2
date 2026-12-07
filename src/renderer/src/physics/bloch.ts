/**
 * Teorema di Bloch e periodicità nello spazio reciproco in 1D
 * (dispensa Parte 3, §§ «Il teorema di Bloch» e «Periodicità nello spazio reciproco»,
 * r. 524–896; esercizio E4, r. 2449 e 2484).
 *
 * Si appoggia a `centralEquation1d.ts` (`CentralSolution1D`, `blochCoefficients`)
 * e a `emptyLattice.ts` (`foldToFirstZone1D`), senza duplicarne i calcoli.
 * Unità: Å, Å⁻¹, eV.
 */
import { blochCoefficients, solveCentralEquation1D, type CentralSolution1D, type PeriodicPotential1D } from './centralEquation1d'
import { ANGSTROM_IN_M, HBAR2_OVER_M0, HBAR_EV_S } from './constants'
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

export interface RealGauge1D {
  /** z = ∫ψ² dx / ∫|ψ|² dx sulla cella centrata sullo ione, x ∈ [−a/2, a/2); |z| ≤ 1. */
  readonly z: ComplexNumber
  /**
   * Fase globale φ* = −½ arg z che rende ψ «il più reale possibile», definita a meno di π:
   * fra φ* e φ* + π è scelta quella più vicina a `phase` (restituita nell'intervallo (phase − π/2, phase + π/2]).
   */
  readonly phiStar: number
}

/**
 * Fase globale che rende ψ(x) il più reale possibile sulla cella centrata sullo ione.
 * Con ψ → e^{iφ}ψ, ∫ψ² → e^{2iφ}∫ψ²: lo stato è reale quando 2φ = −arg z.
 * Negli stati stazionari (k = 0, k = π/a con V ≠ 0) |z| = 1 e ψ diventa reale;
 * per le onde viaggianti |z| è piccolo e nessuna fase è privilegiata.
 * `z` e φ* si riferiscono alla fase intrinseca dell'autovettore (componente maggiore reale positiva);
 * `phase` serve solo a scegliere fra φ* e φ* + π.
 */
export function realGauge1D(solution: CentralSolution1D, band: number, phase = 0): RealGauge1D {
  if (!Number.isFinite(phase)) throw new RangeError(`phase non valida: ${phase}`)
  const { g, re, im } = blochCoefficients(solution, band)
  const norm = vectorNorm(re, im)
  const G1 = reciprocalVector1D(solution.a)
  const a = solution.a
  const k = solution.k
  const n = g.length

  const cRe = new Float64Array(n)
  const cIm = new Float64Array(n)
  for (let j = 0; j < n; j++) {
    cRe[j] = re[j] / norm
    cIm[j] = (im ? im[j] : 0) / norm
  }

  // ψ² = Σ_ij c_i c_j e^{i(2k + (g_i + g_j)G)x};  ∫_{−a/2}^{a/2} e^{iqx} dx = 2 sin(qa/2)/q (reale).
  let sRe = 0
  let sIm = 0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const q = 2 * k + (g[i] + g[j]) * G1
      const arg = (q * a) / 2
      const integral = Math.abs(arg) < 1e-9 ? a : (2 * Math.sin(arg)) / q
      sRe += (cRe[i] * cRe[j] - cIm[i] * cIm[j]) * integral
      sIm += (cRe[i] * cIm[j] + cIm[i] * cRe[j]) * integral
    }
  }
  // ∫|ψ|² dx = a (u normalizzata e periodica).
  const zRe = sRe / a
  const zIm = sIm / a
  const mag = Math.hypot(zRe, zIm)
  const phi0 = mag > 1e-12 ? -0.5 * Math.atan2(zIm, zRe) : phase
  const d0 = wrapPhase(phi0 - phase)
  const d1 = wrapPhase(phi0 + Math.PI - phase)
  const delta = Math.abs(d0) <= Math.abs(d1) ? d0 : d1
  return { z: { re: zRe, im: zIm }, phiStar: phase + delta }
}

/**
 * Nuova fase globale: φ = φ_tr + |z|·(φ* − φ_tr), con φ* − φ_tr ∈ (−π/2, π/2].
 * Il peso |z| evita salti dove nessuna fase rende ψ reale; con z = 0 resta φ_tr.
 */
export function realGaugePhase1D(solution: CentralSolution1D, band: number, phase: number): number {
  const { z, phiStar } = realGauge1D(solution, band, phase)
  const w = Math.min(1, Math.hypot(z.re, z.im))
  return phase + w * (phiStar - phase)
}

function wrapPhase(theta: number): number {
  let t = theta
  while (t <= -Math.PI) t += 2 * Math.PI
  while (t > Math.PI) t -= 2 * Math.PI
  return t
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

export interface BlochRatioCurve1D {
  readonly fRe: Float64Array
  readonly fIm: Float64Array
  readonly shiftedRe: Float64Array
  readonly shiftedIm: Float64Array
  /** |f(x + period) / f(x)|; `NaN` solo dove f(x) = 0 (denominatore nullo). */
  readonly modulus: Float64Array
  /** arg[f(x + period) / f(x)] / π in (−1, 1]; `NaN` dove f(x) = 0 oppure f(x + period) = 0. */
  readonly phaseOverPi: Float64Array
  /** 1 dove |f(x)| < cutoff (denominatore nullo), 0 altrove. */
  readonly isZeroDenom: Uint8Array
  readonly maxAmp: number
}

/**
 * Campiona f(x), f(x + period) e il rapporto complesso punto per punto su `xs`
 * per i grafici della sezione «È una funzione di Bloch?».
 * A differenza di `blochRatioTest1D`, distingue gli zeri del denominatore f(x) = 0
 * (modulo non definito, `NaN`) dagli zeri del solo numeratore f(x + period) = 0 (modulo = 0).
 */
export function blochRatioCurve1D(
  f: (x: number) => readonly [number, number],
  period: number,
  xs: ArrayLike<number>
): BlochRatioCurve1D {
  if (!(period > 0) || !Number.isFinite(period)) throw new RangeError(`period non valido: ${period}`)

  const n = xs.length
  const fRe = new Float64Array(n)
  const fIm = new Float64Array(n)
  const shiftedRe = new Float64Array(n)
  const shiftedIm = new Float64Array(n)
  const modulus = new Float64Array(n)
  const phaseOverPi = new Float64Array(n)
  const isZeroDenom = new Uint8Array(n)

  let maxAmp = 0
  for (let i = 0; i < n; i++) {
    const x = xs[i]
    const [r0, i0] = f(x)
    const [r1, i1] = f(x + period)
    fRe[i] = r0
    fIm[i] = i0
    shiftedRe[i] = r1
    shiftedIm[i] = i1
    const a0 = Math.hypot(r0, i0)
    const a1 = Math.hypot(r1, i1)
    if (Number.isFinite(a0) && a0 > maxAmp) maxAmp = a0
    if (Number.isFinite(a1) && a1 > maxAmp) maxAmp = a1
  }

  const cutoff = 1e-6 * maxAmp
  for (let i = 0; i < n; i++) {
    const r0 = fRe[i]
    const i0 = fIm[i]
    const r1 = shiftedRe[i]
    const i1 = shiftedIm[i]
    const a0 = Math.hypot(r0, i0)
    const a1 = Math.hypot(r1, i1)
    if (!(maxAmp > 0) || !Number.isFinite(a0) || a0 < cutoff) {
      isZeroDenom[i] = 1
      modulus[i] = Number.NaN
      phaseOverPi[i] = Number.NaN
      continue
    }
    if (!Number.isFinite(a1)) {
      modulus[i] = Number.NaN
      phaseOverPi[i] = Number.NaN
      continue
    }
    const denom = r0 * r0 + i0 * i0
    const rr = (r1 * r0 + i1 * i0) / denom
    const ri = (i1 * r0 - r1 * i0) / denom
    modulus[i] = Math.hypot(rr, ri)
    if (a1 < cutoff) {
      modulus[i] = 0
      phaseOverPi[i] = Number.NaN
    } else {
      let theta = Math.atan2(ri, rr)
      // Convenzione uniforme sulla prima zona (−π, π]: −π → +π, evitando salti spuri di segno.
      if (theta <= -Math.PI + 1e-9) theta = Math.PI
      if (Math.abs(theta) <= 1e-12) theta = 0
      phaseOverPi[i] = theta / Math.PI
    }
  }

  return { fRe, fIm, shiftedRe, shiftedIm, modulus, phaseOverPi, isZeroDenom, maxAmp }
}

/**
 * Ricostruisce la parte periodica u_k(x) = e^{−ikx} ψ(x) a partire da una funzione
 * complessa arbitraria f(x) = [re, im] e dal vettore d'onda k (Å⁻¹) (dispensa P3 r. 622–625).
 */
export function blochPeriodicPart1D(
  f: (x: number) => readonly [number, number],
  k: number,
  xs: ArrayLike<number>
): ComplexSamples {
  if (!Number.isFinite(k)) throw new RangeError(`k non valido: ${k}`)
  const n = xs.length
  const re = new Float64Array(n)
  const im = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    const x = xs[i]
    const [fr, fi] = f(x)
    const c = Math.cos(k * x)
    const s = Math.sin(k * x)
    // e^{-ikx} (fr + i fi) = (c - i s)(fr + i fi)
    re[i] = fr * c + fi * s
    im[i] = fi * c - fr * s
  }
  return { re, im }
}

/**
 * Velocità media (di gruppo) v_n(k) = (1/ħ)·dE_n/dk (m/s) per uno stato dell'equazione centrale,
 * calcolata con il teorema di Hellmann–Feynman: v = (ħ/m₀) Σ_G |c_G|² (k + G)
 * (dispensa P3 r. 692–698). Con V = 0 restituisce ħq/m₀ anche agli incroci degeneri.
 */
export function blochVelocity1D(solution: CentralSolution1D, band: number): number {
  const { g, re, im } = blochCoefficients(solution, band)
  const norm = vectorNorm(re, im)
  const normSq = norm * norm
  const G1 = reciprocalVector1D(solution.a)
  const k = solution.k
  let weightedQ = 0
  for (let j = 0; j < g.length; j++) {
    const w = (re[j] * re[j] + (im ? im[j] * im[j] : 0)) / normSq
    weightedQ += w * (k + g[j] * G1)
  }
  return ((HBAR2_OVER_M0 * weightedQ) / HBAR_EV_S) * ANGSTROM_IN_M
}

/**
 * Cerca il punto di flesso k ∈ [0, π/a] in cui |v_n(k)| è massima sulla banda `band`
 * (0-based), con una ricerca su griglia fine seguita da sezione aurea.
 */
export function blochMaxVelocityK1D(
  potential: PeriodicPotential1D,
  band: number,
  planeWaves = 11
): { readonly k: number; readonly velocity: number } {
  const edge = Math.PI / potential.a
  const samples = 200
  let bestIdx = 0
  let bestAbs = -1
  let bestVel = 0
  for (let i = 0; i <= samples; i++) {
    const k = (edge * i) / samples
    const sol = solveCentralEquation1D(potential, k, { planeWaves })
    const v = blochVelocity1D(sol, band)
    if (Math.abs(v) > bestAbs) {
      bestAbs = Math.abs(v)
      bestIdx = i
      bestVel = v
    }
  }
  let lo = (edge * Math.max(0, bestIdx - 1)) / samples
  let hi = (edge * Math.min(samples, bestIdx + 1)) / samples
  const phi = (Math.sqrt(5) - 1) / 2
  const absV = (k: number): { abs: number; v: number } => {
    const sol = solveCentralEquation1D(potential, k, { planeWaves })
    const v = blochVelocity1D(sol, band)
    return { abs: Math.abs(v), v }
  }
  let c = hi - phi * (hi - lo)
  let d = lo + phi * (hi - lo)
  let vc = absV(c)
  let vd = absV(d)
  for (let iter = 0; iter < 28; iter++) {
    if (vc.abs > vd.abs) {
      hi = d
      d = c
      vd = vc
      c = hi - phi * (hi - lo)
      vc = absV(c)
    } else {
      lo = c
      c = d
      vc = vd
      d = lo + phi * (hi - lo)
      vd = absV(d)
    }
  }
  const kMid = 0.5 * (lo + hi)
  const mid = absV(kMid)
  if (mid.abs >= bestAbs) return { k: kMid, velocity: mid.v }
  return { k: (edge * bestIdx) / samples, velocity: bestVel }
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
