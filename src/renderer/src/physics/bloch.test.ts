import { describe, expect, it } from 'vitest'
import {
  allowedBlochK,
  blochOverlap1D,
  blochRatioTest1D,
  blochWave1D,
  centralEquationBand,
  emptyLatticeEnergies,
  groupVelocity,
  HBAR2_OVER_M0,
  HBAR_EV_S,
  ANGSTROM_IN_M,
  momentumRemainder1D,
  repetitionCells,
  solveCentralEquation1D,
  translationPhase1D
} from './index'

function sampleGrid(xMin: number, xMax: number, count: number): Float64Array {
  const xs = new Float64Array(count)
  for (let i = 0; i < count; i++) {
    xs[i] = xMin + ((xMax - xMin) * i) / (count - 1)
  }
  return xs
}

describe('physics/bloch: teorema di Bloch e periodicità nello spazio reciproco (dispensa P3)', () => {
  it('1. V = 0, a = 3 Å, k = 0,25π/a: banda 1 ha u_k ≡ 1 (r. 557); banda 2 ha |u| ≡ 1 e u = e^{iGx} con G = −2π/a', () => {
    const a = 3
    const k = (0.25 * Math.PI) / a
    const sol = solveCentralEquation1D({ a, fourier: [0, 0] }, k, { planeWaves: 11 })
    const xs = sampleGrid(-0.5 * a, 2.5 * a, 97)

    const b1 = blochWave1D(sol, 0, xs)
    for (let i = 0; i < xs.length; i++) {
      expect(b1.u.re[i]).toBeCloseTo(1, 12)
      expect(b1.u.im[i]).toBeCloseTo(0, 12)
      expect(b1.psi.re[i]).toBeCloseTo(Math.cos(k * xs[i]), 12)
      expect(b1.psi.im[i]).toBeCloseTo(Math.sin(k * xs[i]), 12)
      expect(b1.density[i]).toBeCloseTo(1, 12)
    }

    const b2 = blochWave1D(sol, 1, xs)
    const G = -(2 * Math.PI) / a
    for (let i = 0; i < xs.length; i++) {
      const mag = Math.hypot(b2.u.re[i], b2.u.im[i])
      expect(mag).toBeCloseTo(1, 12)
      expect(b2.u.re[i]).toBeCloseTo(Math.cos(G * xs[i]), 12)
      expect(b2.u.im[i]).toBeCloseTo(Math.sin(G * xs[i]), 12)
      expect(b2.psi.re[i]).toBeCloseTo(Math.cos((k + G) * xs[i]), 12)
      expect(b2.psi.im[i]).toBeCloseTo(Math.sin((k + G) * xs[i]), 12)
    }
  })

  it('2. V_G = −0,5 eV, V_2G = −0,2 eV, a = 3 Å, 3 k × bande 1–3: ψ(x+a) = e^{ika}ψ(x), u(x+a) = u(x), |ψ(x+a)|² = |ψ(x)|² (r. 569–572)', () => {
    const a = 3
    const potential = { a, fourier: [-0.5, -0.2] }
    const xs = sampleGrid(0, 2 * a, 61)
    const xsShifted = Float64Array.from(xs, (x) => x + a)
    const ks = [-0.4 * (Math.PI / a), 0.25 * (Math.PI / a), 0.85 * (Math.PI / a)]

    for (const k of ks) {
      const sol = solveCentralEquation1D(potential, k, { planeWaves: 11 })
      const [phaseRe, phaseIm] = translationPhase1D(k, a, 1)
      for (let band = 0; band < 3; band++) {
        const w0 = blochWave1D(sol, band, xs)
        const w1 = blochWave1D(sol, band, xsShifted)
        for (let i = 0; i < xs.length; i++) {
          const expRe = phaseRe * w0.psi.re[i] - phaseIm * w0.psi.im[i]
          const expIm = phaseRe * w0.psi.im[i] + phaseIm * w0.psi.re[i]
          expect(Math.hypot(w1.psi.re[i] - expRe, w1.psi.im[i] - expIm)).toBeLessThan(1e-10)
          expect(Math.hypot(w1.u.re[i] - w0.u.re[i], w1.u.im[i] - w0.u.im[i])).toBeLessThan(1e-10)
          expect(Math.abs(w1.density[i] - w0.density[i])).toBeLessThan(1e-10)
        }
      }
    }
  })

  it('3. k = 2π/8a con V_G ≠ 0: ψ(x+8a) = ψ(x), ψ(x+4a) = −ψ(x), repetitionCells = 8 (fig. bloch, r. 566)', () => {
    const a = 3
    const k = (2 * Math.PI) / (8 * a)
    expect(repetitionCells(k, a)).toBe(8)

    const sol = solveCentralEquation1D({ a, fourier: [-1.0, -0.5] }, k, { planeWaves: 11 })
    const xs = sampleGrid(-0.5 * a, 1.5 * a, 49)
    const xs4 = Float64Array.from(xs, (x) => x + 4 * a)
    const xs8 = Float64Array.from(xs, (x) => x + 8 * a)

    const w0 = blochWave1D(sol, 0, xs)
    const w4 = blochWave1D(sol, 0, xs4)
    const w8 = blochWave1D(sol, 0, xs8)

    for (let i = 0; i < xs.length; i++) {
      expect(Math.hypot(w8.psi.re[i] - w0.psi.re[i], w8.psi.im[i] - w0.psi.im[i])).toBeLessThan(1e-12)
      expect(Math.hypot(w4.psi.re[i] + w0.psi.re[i], w4.psi.im[i] + w0.psi.im[i])).toBeLessThan(1e-12)
    }
  })

  it('4. Etichetta k + mG (r. 795–803): labelShift = −1, 0, 1 dà lo stesso ψ entro 1e-12; u cambia per e^{−imGx}', () => {
    const a = 3
    const k = 0.25 * (Math.PI / a)
    const G1 = (2 * Math.PI) / a
    const sol = solveCentralEquation1D({ a, fourier: [-1.0, -0.5] }, k, { planeWaves: 11 })
    const xs = sampleGrid(-0.5 * a, 3 * a, 73)

    const w0 = blochWave1D(sol, 0, xs, { labelShift: 0 })
    for (const m of [-1, 0, 1]) {
      const wm = blochWave1D(sol, 0, xs, { labelShift: m })
      expect(wm.label).toBeCloseTo(k + m * G1, 12)
      for (let i = 0; i < xs.length; i++) {
        expect(Math.hypot(wm.psi.re[i] - w0.psi.re[i], wm.psi.im[i] - w0.psi.im[i])).toBeLessThan(1e-12)
        const cm = Math.cos(-m * G1 * xs[i])
        const sm = Math.sin(-m * G1 * xs[i])
        const expURe = cm * w0.u.re[i] - sm * w0.u.im[i]
        const expUIm = cm * w0.u.im[i] + sm * w0.u.re[i]
        expect(Math.hypot(wm.u.re[i] - expURe, wm.u.im[i] - expUIm)).toBeLessThan(1e-12)
      }
    }
  })

  it('5. allowedBlochK(8, 3): 8 valori distinti, kReduced/(π/a) = [0; 0,25; 0,5; 0,75; 1; −0,75; −0,5; −0,25], Δk = 0,2618 Å⁻¹ (verifica_bloch.py E10)', () => {
    const a = 3
    const edge = Math.PI / a
    const list = allowedBlochK(8, a)
    expect(list).toHaveLength(8)

    const expectedFrac = [0, 0.25, 0.5, 0.75, 1, -0.75, -0.5, -0.25]
    const distinct = new Set<number>()
    list.forEach((item, idx) => {
      expect(item.s).toBe(idx)
      expect(item.k).toBeCloseTo((2 * Math.PI * idx) / (8 * a), 12)
      expect(item.kReduced / edge).toBeCloseTo(expectedFrac[idx], 12)
      distinct.add(Number(item.kReduced.toFixed(10)))
    })
    expect(distinct.size).toBe(8)

    const dk = list[1].k - list[0].k
    expect(dk).toBeCloseTo((2 * Math.PI) / (8 * a), 12)
    expect(dk).toBeCloseTo(0.2618, 4)
  })

  it('6. blochRatioTest1D su E4 (r. 2484) e fase quadratica non-Bloch (r. 762–765), con a = 1', () => {
    const a = 1
    const xs = sampleGrid(0.013, 0.97, 17)

    const rCos = blochRatioTest1D((x) => [Math.cos(Math.PI * x), 0], a, xs)
    expect(rCos.isBloch).toBe(true)
    expect(rCos.ratio![0]).toBeCloseTo(-1, 10)
    expect(rCos.ratio![1]).toBeCloseTo(0, 10)
    expect(rCos.kReduced!).toBeCloseTo(Math.PI / a, 10)

    const rExp3 = blochRatioTest1D((x) => [Math.cos(3 * Math.PI * x), Math.sin(3 * Math.PI * x)], a, xs)
    expect(rExp3.isBloch).toBe(true)
    expect(rExp3.ratio![0]).toBeCloseTo(-1, 10)
    expect(rExp3.ratio![1]).toBeCloseTo(0, 10)
    expect(rExp3.kReduced!).toBeCloseTo(Math.PI / a, 10)

    const rHalf = blochRatioTest1D((x) => [Math.cos((Math.PI * x) / 2), 0], a, xs)
    expect(rHalf.isBloch).toBe(false)
    expect(rHalf.ratio).toBeNull()
    expect(rHalf.kReduced).toBeNull()

    const rHalfPeriod2 = blochRatioTest1D((x) => [Math.cos((Math.PI * x) / 2), 0], 2 * a, xs)
    expect(rHalfPeriod2.isBloch).toBe(true)
    expect(rHalfPeriod2.ratio![0]).toBeCloseTo(-1, 10)
    expect(rHalfPeriod2.kReduced!).toBeCloseTo(Math.PI / (2 * a), 10)

    const rSin2 = blochRatioTest1D((x) => [Math.sin(2 * Math.PI * x), 0], a, xs)
    expect(rSin2.isBloch).toBe(true)
    expect(rSin2.ratio![0]).toBeCloseTo(1, 10)
    expect(rSin2.ratio![1]).toBeCloseTo(0, 10)
    expect(rSin2.kReduced!).toBeCloseTo(0, 10)

    const rMix = blochRatioTest1D((x) => {
      const k = 0.3 * Math.PI
      const p1 = k * x
      const p2 = (k + 2 * Math.PI) * x
      return [Math.cos(p1) + Math.cos(p2), Math.sin(p1) + Math.sin(p2)]
    }, a, xs)
    expect(rMix.isBloch).toBe(true)
    expect(rMix.kReduced!).toBeCloseTo(0.3 * Math.PI, 10)

    // |f(x)|² ≡ 1 (periodica!), ma la fase non cresce linearmente → NON è di Bloch (r. 762–765)
    const rQuad = blochRatioTest1D((x) => [Math.cos(Math.PI * x * x), Math.sin(Math.PI * x * x)], a, xs)
    expect(rQuad.isBloch).toBe(false)
    expect(rQuad.ratio).toBeNull()
    expect(rQuad.kReduced).toBeNull()
  })

  it('7. momentumRemainder1D (r. 653–661): nullo per V = 0 con il ramo giusto, non nullo per V_G = −0,5 eV', () => {
    const a = 3
    const k = 0.25 * (Math.PI / a)
    const xs = sampleGrid(0, a, 25)

    const solFree = solveCentralEquation1D({ a, fourier: [0, 0] }, k, { planeWaves: 11 })
    const remBand1 = momentumRemainder1D(solFree, 0, xs, 0)
    for (let i = 0; i < xs.length; i++) {
      expect(Math.hypot(remBand1.re[i], remBand1.im[i])).toBeLessThan(1e-12)
    }

    // Banda 2 a k = 0,25π/a corrisponde al ramo libero G = −2π/a (m = −1)
    const remBand2 = momentumRemainder1D(solFree, 1, xs, -1)
    for (let i = 0; i < xs.length; i++) {
      expect(Math.hypot(remBand2.re[i], remBand2.im[i])).toBeLessThan(1e-12)
    }

    const solPot = solveCentralEquation1D({ a, fourier: [-0.5, 0] }, k, { planeWaves: 11 })
    const remPot = momentumRemainder1D(solPot, 0, xs, 0)
    let maxMag = 0
    for (let i = 0; i < xs.length; i++) {
      maxMag = Math.max(maxMag, Math.hypot(remPot.re[i], remPot.im[i]))
    }
    expect(maxMag).toBeGreaterThan(0.05)
  })

  it('8. Velocità (r. 698): V = 0, a = 3 Å, k = π/2a → 6,06·10⁵ m/s; V_G = −0,5 eV → |v(π/a)| < 10³ m/s', () => {
    const a = 3
    const kHalf = Math.PI / (2 * a)
    const freeBand1 = centralEquationBand({ a, fourier: [0, 0] }, 0, { planeWaves: 11, basisK: kHalf })
    const vFree = groupVelocity(freeBand1, kHalf)
    const expectedFree = ((HBAR2_OVER_M0 * kHalf) / HBAR_EV_S) * ANGSTROM_IN_M
    expect(vFree).toBeCloseTo(expectedFree, 0)
    expect(vFree / 1e5).toBeCloseTo(6.06, 2)

    const kEdge = Math.PI / a
    const potBand1 = centralEquationBand({ a, fourier: [-0.5, 0] }, 0, { planeWaves: 11, basisK: kEdge })
    const vEdge = groupVelocity(potBand1, kEdge)
    expect(Math.abs(vEdge)).toBeLessThan(1e3)
    const vFreeEdge = ((HBAR2_OVER_M0 * kEdge) / HBAR_EV_S) * ANGSTROM_IN_M
    expect(vFreeEdge / 1e6).toBeCloseTo(1.21, 2)
  })

  it('9. Reticolo vuoto, a = 3 Å (r. 877–880): k = 0 → 0; 16,71 (×2); 66,85 eV; k = π/a → 4,18 (×2); 37,60 (×2) eV', () => {
    const a = 3
    const eGamma = emptyLatticeEnergies(0, a, 5)
    expect(eGamma[0]).toBeCloseTo(0, 6)
    expect(eGamma[1]).toBeCloseTo(16.71, 2)
    expect(eGamma[2]).toBeCloseTo(16.71, 2)
    expect(eGamma[3]).toBeCloseTo(66.85, 2)
    expect(eGamma[4]).toBeCloseTo(66.85, 2)

    const eEdge = emptyLatticeEnergies(Math.PI / a, a, 4)
    expect(eEdge[0]).toBeCloseTo(4.18, 2)
    expect(eEdge[1]).toBeCloseTo(4.18, 2)
    expect(eEdge[2]).toBeCloseTo(37.60, 2)
    expect(eEdge[3]).toBeCloseTo(37.60, 2)
  })

  it('blochOverlap1D e fase continua: compensa un salto di segno o di fase globale', () => {
    const a = 3
    const sol = solveCentralEquation1D({ a, fourier: [-1.0, -0.5] }, 0.25 * (Math.PI / a), { planeWaves: 11 })
    const ovSelf = blochOverlap1D(sol, 0, sol, 0)
    expect(ovSelf.re).toBeCloseTo(1, 12)
    expect(ovSelf.im).toBeCloseTo(0, 12)

    const ovOrth = blochOverlap1D(sol, 0, sol, 1)
    expect(Math.hypot(ovOrth.re, ovOrth.im)).toBeLessThan(1e-12)
  })
})
