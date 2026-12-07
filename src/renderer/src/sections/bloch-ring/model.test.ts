import { describe, expect, it } from 'vitest'
import {
  allowedBlochK,
  blochCoefficients,
  blochOverlap1D,
  blochWave1D,
  nearlyFreeBands,
  solveCentralEquation1D,
  translationPhase1D,
  zonePath1D
} from '../../physics'
import { NUMERICS } from './manifest'
import { advanceRingPhase, energyWindow2Bands } from './model'
import { nearestAllowedS } from './store'

describe('sections/bloch-ring: anello di N atomi e k permessi', () => {
  it('N = 8, a = 3 Å: Δk = 0,262 Å⁻¹ = 0,25 π/a e k ridotti come verifica_bloch.py E10', () => {
    const a = 3
    const N = 8
    const items = allowedBlochK(N, a)
    expect(items).toHaveLength(8)
    const edge = Math.PI / a
    const expected = [0, 0.25, 0.5, 0.75, 1, -0.75, -0.5, -0.25]
    items.forEach((it, idx) => {
      expect(it.kReduced / edge).toBeCloseTo(expected[idx], 10)
    })
    const dk = (2 * Math.PI) / (N * a)
    expect(dk).toBeCloseTo(0.2618, 3)
    expect(dk / edge).toBeCloseTo(0.25, 12)

    const [c1r, c1i] = translationPhase1D(items[1].k, a, 1)
    expect(c1r).toBeCloseTo(Math.SQRT1_2, 6)
    expect(c1i).toBeCloseTo(Math.SQRT1_2, 6)

    const [c4r, c4i] = translationPhase1D(items[4].k, a, 1)
    expect(c4r).toBeCloseTo(-1, 12)
    expect(c4i).toBeCloseTo(0, 12)
  })

  it('per ogni k permesso l’onda si chiude su [0, Na]; per k non permesso ha un salto alla giunzione', () => {
    const a = 3
    const N = 8
    const pot = { a, fourier: [-1, 0] }
    const xs = Float64Array.from({ length: 241 }, (_, i) => (N * a * i) / 240)

    for (const s of [0, 1, 4, 5]) {
      const k = (2 * Math.PI * s) / (N * a)
      const sol = solveCentralEquation1D(pot, k, { planeWaves: NUMERICS.planeWaves })
      const phase = advanceRingPhase(null, { a, vG: -1, k, band: 0 }, sol)
      const w = blochWave1D(sol, 0, xs, { phase })
      expect(w.psi.re[xs.length - 1]).toBeCloseTo(w.psi.re[0], 10)
      expect(w.psi.im[xs.length - 1]).toBeCloseTo(w.psi.im[0], 10)
    }

    const kBad = (0.37 * Math.PI) / a
    const [cr, ci] = translationPhase1D(kBad, a, N)
    expect(Math.hypot(cr - 1, ci)).toBeGreaterThan(0.5)
    const solBad = solveCentralEquation1D(pot, kBad, { planeWaves: NUMERICS.planeWaves })
    const phaseBad = advanceRingPhase(null, { a, vG: -1, k: kBad, band: 0 }, solBad)
    const wBad = blochWave1D(solBad, 0, xs, { phase: phaseBad })
    expect(Math.abs(wBad.psi.re[xs.length - 1] - wBad.psi.re[0])).toBeGreaterThan(0.5)
  })

  it('cambiando N da 2 a 32 con s = 1 la fase non salta di segno e Re ψ resta presente', () => {
    const a = 3
    const pot = { a, fourier: [-1, 0] }
    let anchor: Parameters<typeof advanceRingPhase>[0] = null
    let prevSign = 0
    for (let N = 2; N <= 32; N++) {
      const k = (2 * Math.PI * 1) / (N * a)
      const sol = solveCentralEquation1D(pot, k, { planeWaves: NUMERICS.planeWaves })
      const phase = advanceRingPhase(anchor, { a, vG: -1, k, band: 0 }, sol)
      anchor = { a, vG: -1, k, band: 0, phase, solution: sol }
      const xs = Float64Array.from({ length: 121 }, (_, i) => (a * i) / 120)
      const w = blochWave1D(sol, 0, xs, { phase })
      let re2 = 0
      let all2 = 0
      for (let i = 0; i < xs.length; i++) {
        re2 += w.psi.re[i] ** 2
        all2 += w.psi.re[i] ** 2 + w.psi.im[i] ** 2
      }
      expect(re2 / all2).toBeGreaterThanOrEqual(0.4)
      const signAt0 = Math.sign(w.psi.re[0])
      if (prevSign !== 0) expect(signAt0).toBe(prevSign)
      prevSign = signAt0
    }
  })

  it('energyWindow2Bands è indipendente da N, s, k e n, e nearestAllowedS ripiega correttamente', () => {
    const a = 3
    const bands = nearlyFreeBands({ a, fourier: [-1, 0] }, zonePath1D(a, 193), { planeWaves: 11, bands: 2 })
    const [lo, hi] = energyWindow2Bands(bands)
    expect(lo).toBeLessThanOrEqual(-2)
    expect(hi).toBeGreaterThanOrEqual(Math.max(...bands.energies[1]) + 3)
    expect(nearestAllowedS(-0.75, 8)).toBe(5)
    expect(nearestAllowedS(0.25, 8)).toBe(1)
  })

  it('stato degenere (V_G = 0): k = π/a bande 1–2 e k = 0 bande 2–3 hanno energie uguali entro 1 meV', () => {
    const a = 3
    const pot0 = { a, fourier: [0, 0] }
    const edgeSol = solveCentralEquation1D(pot0, Math.PI / a, { planeWaves: NUMERICS.planeWaves, coefficients: false })
    expect(Math.abs(edgeSol.energies[0] - edgeSol.energies[1])).toBeLessThan(1e-3)
    const gammaSol = solveCentralEquation1D(pot0, 0, { planeWaves: NUMERICS.planeWaves, coefficients: false })
    expect(Math.abs(gammaSol.energies[1] - gammaSol.energies[2])).toBeLessThan(1e-3)
  })

  it('V_G = 0, k = π/a: banda 1 e banda 2 hanno un solo c_G di modulo 1 e overlap blochOverlap1D ~ 0', () => {
    const a = 3
    const pot0 = { a, fourier: [0, 0] }
    const sol = solveCentralEquation1D(pot0, Math.PI / a, { planeWaves: NUMERICS.planeWaves })
    const c0 = blochCoefficients(sol, 0)
    const c1 = blochCoefficients(sol, 1)
    const mods0 = Array.from(c0.re, (re, i) => Math.hypot(re, c0.im ? c0.im[i] : 0))
    const mods1 = Array.from(c1.re, (re, i) => Math.hypot(re, c1.im ? c1.im[i] : 0))
    const active0 = mods0.map((m, i) => ({ g: c0.g[i], m })).filter((x) => x.m > 1e-6)
    const active1 = mods1.map((m, i) => ({ g: c1.g[i], m })).filter((x) => x.m > 1e-6)
    expect(active0).toHaveLength(1)
    expect(active1).toHaveLength(1)
    expect(active0[0].m).toBeCloseTo(1, 10)
    expect(active1[0].m).toBeCloseTo(1, 10)
    expect(active0[0].g).not.toBe(active1[0].g)
    const ov = blochOverlap1D(sol, 0, sol, 1)
    expect(Math.hypot(ov.re, ov.im)).toBeLessThan(1e-10)
  })
})
