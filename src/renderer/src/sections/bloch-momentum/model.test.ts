import { describe, expect, it } from 'vitest'
import {
  blochMaxVelocityK1D,
  blochVelocity1D,
  blochWave1D,
  emptyLatticeEnergies,
  momentumRemainder1D,
  nearlyFreeBands,
  solveCentralEquation1D,
  zoneEdge1D,
  zonePath1D
} from '../../physics'
import { NUMERICS } from './manifest'
import { computeFiveWeights, energyWindow3Bands } from './model'

describe('sections/bloch-momentum: quasi-impulso, k + G e velocità', () => {
  it('stato all’apertura (a = 3 Å, V_G = −3, V_2G = −1,5 eV, k = 0,4π/a): pesi e identità di traslazione', () => {
    const a = 3
    const k = 0.4 * zoneEdge1D(a)
    const sol = solveCentralEquation1D({ a, fourier: [-3, -1.5] }, k, { planeWaves: NUMERICS.planeWaves })
    const { weights, top3Indices, dominantGMultiple } = computeFiveWeights(sol, 0, 0.4)

    expect(weights).toHaveLength(5)
    expect(dominantGMultiple).toBe(0)
    // La prima barra (g = 0) domina, la seconda vale qualche per cento (~7–12 %).
    const g0 = weights.find((w) => w.gMultiple === 0)!
    const gm1 = weights.find((w) => w.gMultiple === -1)!
    expect(g0.weight).toBeGreaterThan(0.8)
    expect(gm1.weight).toBeGreaterThan(0.02)
    expect(gm1.weight).toBeLessThan(0.2)
    expect(top3Indices).toContain(2) // indice di g = 0
    expect(top3Indices).toContain(1) // indice di g = −1

    // E_{k+mG} = E_k e ψ_{k+mG} = ψ_k per m = −2…2
    const xs = Float64Array.from({ length: 49 }, (_, i) => (-0.5 + (4 * i) / 48) * a)
    const w0 = blochWave1D(sol, 0, xs, { labelShift: 0 })
    for (const m of [-2, -1, 0, 1, 2]) {
      const wm = blochWave1D(sol, 0, xs, { labelShift: m })
      for (let i = 0; i < xs.length; i++) {
        expect(Math.hypot(wm.psi.re[i] - w0.psi.re[i], wm.psi.im[i] - w0.psi.im[i])).toBeLessThan(1e-12)
        // Prodotto e^{i(k+mG)x} * u_{k+mG}(x) = ψ(x)
        const angle = (k + m * ((2 * Math.PI) / a)) * xs[i]
        const pr = Math.cos(angle) * wm.u.re[i] - Math.sin(angle) * wm.u.im[i]
        const pi = Math.cos(angle) * wm.u.im[i] + Math.sin(angle) * wm.u.re[i]
        expect(Math.hypot(pr - w0.psi.re[i], pi - w0.psi.im[i])).toBeLessThan(1e-12)
      }
    }
  })

  it('numeri a schermo nel reticolo vuoto (V = 0, a = 3 Å, r. 877–880 e velocità)', () => {
    const a = 3
    const e0 = emptyLatticeEnergies(0, a, 3)
    expect(e0[0]).toBeCloseTo(0, 4)
    expect(e0[1]).toBeCloseTo(16.71, 2)
    expect(e0[2]).toBeCloseTo(16.71, 2)

    const ePi = emptyLatticeEnergies(Math.PI / a, a, 3)
    expect(ePi[0]).toBeCloseTo(4.18, 2)
    expect(ePi[1]).toBeCloseTo(4.18, 2)
    expect(ePi[2]).toBeCloseTo(37.6, 1)

    // Banda 1, k = 0,5π/a: v = 6,06·10⁵ m/s, resto nullo solo per m = 0
    const potFree = { a, fourier: [0, 0] }
    const solHalf = solveCentralEquation1D(potFree, 0.5 * zoneEdge1D(a), { planeWaves: NUMERICS.planeWaves })
    expect(blochVelocity1D(solHalf, 0) / 1e5).toBeCloseTo(6.06, 2)
    const xs = Float64Array.from({ length: 25 }, (_, i) => (a * i) / 24)
    for (const m of [-2, -1, 0, 1, 2]) {
      const rem = momentumRemainder1D(solHalf, 0, xs, m)
      let maxRem = 0
      for (let i = 0; i < xs.length; i++) maxRem = Math.max(maxRem, Math.hypot(rem.re[i], rem.im[i]))
      if (m === 0) expect(maxRem).toBeLessThan(1e-12)
      else expect(maxRem).toBeGreaterThan(1.0)
    }

    // Banda 1, k = π/a: |v| = 12,1·10⁵ m/s
    const solEdge = solveCentralEquation1D(potFree, zoneEdge1D(a), { planeWaves: NUMERICS.planeWaves })
    expect(Math.abs(blochVelocity1D(solEdge, 0)) / 1e5).toBeCloseTo(12.12, 1)
  })

  it('stato all’apertura (V_G = −3, V_2G = −1,5 eV), k = π/a: v = 0 nelle bande 1–3 e resto ≠ 0 per ogni m', () => {
    const a = 3
    const pot = { a, fourier: [-3, -1.5] }
    const solEdge = solveCentralEquation1D(pot, zoneEdge1D(a), { planeWaves: NUMERICS.planeWaves })
    for (let b = 0; b < 3; b++) {
      expect(Math.abs(blochVelocity1D(solEdge, b)) / 1e5).toBeLessThan(0.01)
    }

    const sol04 = solveCentralEquation1D(pot, 0.4 * zoneEdge1D(a), { planeWaves: NUMERICS.planeWaves })
    const xs = Float64Array.from({ length: 49 }, (_, i) => (a * i) / 48)
    for (const m of [-2, -1, 0, 1, 2]) {
      const rem = momentumRemainder1D(sol04, 0, xs, m)
      let maxRem = 0
      for (let i = 0; i < xs.length; i++) maxRem = Math.max(maxRem, Math.hypot(rem.re[i], rem.im[i]))
      expect(maxRem).toBeGreaterThan(0.1)
    }
  })

  it('energyWindow3Bands dipende solo da (a, V_G, V_2G) e copre le bande 1–3', () => {
    const a = 3
    const pot = { a, fourier: [-3, -1.5] }
    const bands = nearlyFreeBands(pot, zonePath1D(a, NUMERICS.kPoints), {
      planeWaves: NUMERICS.planeWaves,
      bands: NUMERICS.bands
    })
    const win = energyWindow3Bands(bands)
    expect(win[0]).toBeLessThanOrEqual(Math.min(...bands.energies[0]))
    expect(win[1]).toBeGreaterThanOrEqual(Math.max(...bands.energies[2]) + 3)

    // Flesso su banda 1 esiste in (0, π/a)
    const flex = blochMaxVelocityK1D(pot, 0, NUMERICS.planeWaves)
    expect(flex.k).toBeGreaterThan(0.2 * zoneEdge1D(a))
    expect(flex.k).toBeLessThan(0.8 * zoneEdge1D(a))
  })
})
