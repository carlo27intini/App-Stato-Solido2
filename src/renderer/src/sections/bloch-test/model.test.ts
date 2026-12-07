import { describe, expect, it } from 'vitest'
import { computeBlochTestModel } from './model'

describe('sections/bloch-test/model: numeri di riferimento E4 e script verifica_bloch.py', () => {
  it('(a) cos(πx/a): è di Bloch per passo a con rapporto −1, ka/π = 1, k = π/a', () => {
    const m = computeBlochTestModel('cos-pi', 1, 0)
    expect(m.isBloch).toBe(true)
    expect(m.ratio![0]).toBeCloseTo(-1, 8)
    expect(m.ratio![1]).toBeCloseTo(0, 8)
    expect(m.phaseOverPi!).toBeCloseTo(1, 8)
    expect(m.kReducedFrac!).toBeCloseTo(1, 8)
    expect(m.isComplex).toBe(false)
    expect(m.uWave).not.toBeNull()
    // Verifica la coincidenza esatta fra cella 0, cella 1 e cella 2 di u_k
    const nCell = m.uSamplesPerCell
    for (let i = 0; i < nCell; i++) {
      expect(m.uWave!.re[i + nCell]).toBeCloseTo(m.uWave!.re[i], 10)
      expect(m.uWave!.im[i + nCell]).toBeCloseTo(m.uWave!.im[i], 10)
      expect(m.uWave!.re[i + 2 * nCell]).toBeCloseTo(m.uWave!.re[i], 10)
      expect(m.uWave!.im[i + 2 * nCell]).toBeCloseTo(m.uWave!.im[i], 10)
    }
  })

  it('(b) e^{3iπx/a}: è di Bloch con rapporto −1, k = 3π/a ≡ π/a nella prima zona', () => {
    const m = computeBlochTestModel('exp-3pi', 1, 0)
    expect(m.isBloch).toBe(true)
    expect(m.ratio![0]).toBeCloseTo(-1, 8)
    expect(m.ratio![1]).toBeCloseTo(0, 8)
    expect(m.kNaturalFrac!).toBeCloseTo(3, 8)
    expect(m.kReducedFrac!).toBeCloseTo(1, 8)
    expect(m.wasFolded).toBe(true)
  })

  it('(c) cos(πx/2a): non è di Bloch con passo a (ma lo è con passo 2a, k = 0,50 π/a bordo zona 2a)', () => {
    const m1 = computeBlochTestModel('cos-half-pi', 1, 0)
    expect(m1.isBloch).toBe(false)
    expect(m1.isBlochWith2a).toBe(true)
    expect(m1.hasModulusOverflow).toBe(true)
    expect(m1.uWave).toBeNull()

    const m2 = computeBlochTestModel('cos-half-pi', 2, 0)
    expect(m2.isBloch).toBe(true)
    expect(m2.ratio![0]).toBeCloseTo(-1, 8)
    expect(m2.ratio![1]).toBeCloseTo(0, 8)
    expect(m2.phaseOverPi!).toBeCloseTo(1, 8)
    expect(m2.kReducedFrac!).toBeCloseTo(0.5, 8)
    expect(m2.isZoneEdge).toBe(true)
    // u_k periodica con passo 2a sulle 3 celle
    const nCell = m2.uSamplesPerCell
    for (let i = 0; i < nCell; i++) {
      expect(m2.uWave!.re[i + nCell]).toBeCloseTo(m2.uWave!.re[i], 10)
      expect(m2.uWave!.im[i + nCell]).toBeCloseTo(m2.uWave!.im[i], 10)
    }
  })

  it('sin(2πx/a) e e^{0,3iπx/a}(1+e^{2iπx/a}): valori di verifica_bloch.py E9', () => {
    const m4 = computeBlochTestModel('sin-2pi', 1, 0)
    expect(m4.isBloch).toBe(true)
    expect(m4.ratio![0]).toBeCloseTo(1, 8)
    expect(m4.ratio![1]).toBeCloseTo(0, 8)
    expect(m4.kReducedFrac!).toBeCloseTo(0, 8)

    const m5 = computeBlochTestModel('bloch-mix', 1, 0)
    expect(m5.isBloch).toBe(true)
    expect(m5.ratio![0]).toBeCloseTo(0.587785, 4)
    expect(m5.ratio![1]).toBeCloseTo(0.809017, 4)
    expect(m5.phaseOverPi!).toBeCloseTo(0.3, 8)
    expect(m5.kReducedFrac!).toBeCloseTo(0.3, 8)
  })

  it('e^{iqx} con q = 3π/a: k ridotto = π/a come (b); e^{iπx²/a²}: non di Bloch né per a né per 2a', () => {
    const m6 = computeBlochTestModel('plane-wave', 1, 3)
    expect(m6.isBloch).toBe(true)
    expect(m6.kNaturalFrac!).toBeCloseTo(3, 8)
    expect(m6.kReducedFrac!).toBeCloseTo(1, 8)
    expect(m6.wasFolded).toBe(true)

    const m7a = computeBlochTestModel('quad-phase', 1, 0)
    expect(m7a.isBloch).toBe(false)
    expect(m7a.isBlochWith2a).toBe(false)
    expect(m7a.cloudPoints.length).toBeGreaterThan(20)

    const m7b = computeBlochTestModel('quad-phase', 2, 0)
    expect(m7b.isBloch).toBe(false)
  })
})
