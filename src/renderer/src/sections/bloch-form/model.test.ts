import { describe, expect, it } from 'vitest'
import { blochWave1D, solveCentralEquation1D, zoneEdge1D } from '../../physics'
import { NUMERICS } from './manifest'
import { advancePhaseFromAnchor } from './model'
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
})
