import { describe, expect, it } from 'vitest'
import { blochWave1D, nearlyFreeBands, solveCentralEquation1D, zonePath1D, zoneEdge1D } from '../../physics'
import { NUMERICS } from './manifest'
import { advancePhaseFromAnchor, energyWindow } from './model'
import { snapKFracToStep } from './store'

describe('sections/bloch-form: continuità di fase e passo k = 1/24 π/a', () => {
  it('snapKFracToStep arrotonda al passo 1/24 e mantiene 0, ±1/4, ±1', () => {
    expect(snapKFracToStep(0.249)).toBeCloseTo(0.25, 12)
    expect(snapKFracToStep(-0.01)).toBe(0)
    expect(snapKFracToStep(1.2)).toBe(1)
    expect(snapKFracToStep(-1.2)).toBe(-1)
  })

  it('advancePhaseFromAnchor evita salti di segno della funzione d’onda attraversando k = 0 sulla banda 3', () => {
    const a = 3
    const edge = zoneEdge1D(a)
    const pot = { a, fourier: [-1, -0.5] }
    const band = 2 // banda 3 (1-based)
    const xs = Float64Array.from({ length: 49 }, (_, i) => (a * i) / 48)

    let kFrac = 0.25
    let sol = solveCentralEquation1D(pot, kFrac * edge, { planeWaves: NUMERICS.planeWaves })
    let phase = 0
    let prevWave = blochWave1D(sol, band, xs, { phase })

    for (let step = 1; step <= 12; step++) {
      const nextKFrac = 0.25 - (step / 24)
      const nextSol = solveCentralEquation1D(pot, nextKFrac * edge, { planeWaves: NUMERICS.planeWaves })
      phase = advancePhaseFromAnchor(
        { a, vG: -1, v2G: -0.5, kFrac, band, phase, solution: sol },
        { a, vG: -1, v2G: -0.5, kFrac: nextKFrac, band },
        nextSol
      )
      const nextWave = blochWave1D(nextSol, band, xs, { phase })
      // La variazione di u_k tra k e k − π/24a resta continua anche attraversando il gap in k = 0
      // (senza continuità di fase, fixPhases fa saltare il segno con scarto > 2)
      let maxDiff = 0
      for (let i = 0; i < xs.length; i++) {
        maxDiff = Math.max(maxDiff, Math.hypot(nextWave.u.re[i] - prevWave.u.re[i], nextWave.u.im[i] - prevWave.u.im[i]))
      }
      expect(maxDiff).toBeLessThan(0.85)
      kFrac = nextKFrac
      sol = nextSol
      prevWave = nextWave
    }
  })

  it('Re ψ non sparisce mai: spazzando k da 0 a π/a e ritorno, ‖Re ψ‖² ≥ 0,4‖ψ‖² per le bande 1–4', () => {
    const a = 3
    const edge = zoneEdge1D(a)
    const xs = Float64Array.from({ length: 241 }, (_, i) => -a / 2 + (a * i) / 240)
    for (const [vG, v2G] of [
      [-3, -1.5],
      [-1, -0.5]
    ]) {
      const pot = { a, fourier: [vG, v2G] }
      for (let band = 0; band < 4; band++) {
        const path: number[] = []
        for (let s = 0; s <= 24; s++) path.push(s / 24)
        for (let s = 23; s >= 0; s--) path.push(s / 24)
        let anchor: Parameters<typeof advancePhaseFromAnchor>[0] = null
        let minShare = Infinity
        for (const kFrac of path) {
          const sol = solveCentralEquation1D(pot, kFrac * edge, { planeWaves: NUMERICS.planeWaves })
          const phase = advancePhaseFromAnchor(anchor, { a, vG, v2G, kFrac, band }, sol)
          anchor = { a, vG, v2G, kFrac, band, phase, solution: sol }
          const w = blochWave1D(sol, band, xs, { phase })
          let re2 = 0
          let all2 = 0
          for (let i = 0; i < xs.length; i++) {
            re2 += w.psi.re[i] ** 2
            all2 += w.psi.re[i] ** 2 + w.psi.im[i] ** 2
          }
          minShare = Math.min(minShare, re2 / all2)
        }
        expect(minShare).toBeGreaterThanOrEqual(0.4)
      }
    }
  })

  it('asse E: dipende solo dal gruppo di banda; n = 1–2 copre le bande 1–2 + 3 eV, n = 3–4 le bande 1–4', () => {
    const a = 3
    const pot = { a, fourier: [-3, -1.5] }
    const bands = nearlyFreeBands(pot, zonePath1D(a, 193), { planeWaves: NUMERICS.planeWaves, bands: NUMERICS.bands })
    const top = (n: number): number => Math.max(...bands.energies[n])
    const low = energyWindow(bands, 1, false)
    const high = energyWindow(bands, 3, false)
    expect(low[1]).toBeGreaterThanOrEqual(top(1) + 3)
    expect(low[1]).toBeLessThan(top(1) + 4.01)
    expect(high[1]).toBeGreaterThanOrEqual(top(3) + 3)
    expect(low[0]).toBe(high[0])
    expect(energyWindow(bands, 1, false)).toEqual(low)
    expect(energyWindow(bands, 1, true)[1]).toBeGreaterThan(low[1])
  })
})
