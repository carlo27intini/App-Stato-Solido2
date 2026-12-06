/**
 * Tensore di conducibilità per superfici di Fermi generiche (dispense Riva, §3.5.2):
 * limite degli elettroni liberi, massa efficace anisotropa (analitica) e reticolo quadrato.
 */
import { describe, expect, it } from 'vitest'
import {
  currentFieldAngle,
  currentForField,
  fermiContour,
  latticeFermiLevel,
  longitudinalConductivity,
  setupFermiSurface
} from './fermiSurface'

describe('superficie di Fermi generica (2D)', () => {
  it('cerchio: σ = ne²τ/m (rapporto 1), isotropo, j ∥ 𝓔', () => {
    const c = fermiContour(setupFermiSurface('sphere', 1, 0, 1))
    expect(Math.abs(c.sigma[0] - 1)).toBeLessThan(0.01)
    expect(Math.abs(c.sigma[2] - 1)).toBeLessThan(0.01)
    expect(Math.abs(c.sigma[1])).toBeLessThan(0.002)
    expect(Math.abs(c.length - 2 * Math.PI) / (2 * Math.PI)).toBeLessThan(0.005)
    expect(Math.abs(currentFieldAngle(c.sigma, 0.7))).toBeLessThan(0.01)
  })

  it('ellisse: σ_ii = ne²τ/m_i negli assi principali (m₂/m₁ = 4 ⇒ 2 e 1/2)', () => {
    const c = fermiContour(setupFermiSurface('ellipse', 4, 0, 1))
    expect(Math.abs(c.sigma[0] - 2) / 2).toBeLessThan(0.01)
    expect(Math.abs(c.sigma[2] - 0.5) / 0.5).toBeLessThan(0.01)
    expect(Math.abs(c.sigma[1])).toBeLessThan(0.005)
  })

  it('ellisse ruotata di 45°: compare σ_xy = (σ₁ − σ₂)/2 e j non è parallela a 𝓔', () => {
    const c = fermiContour(setupFermiSurface('ellipse', 4, Math.PI / 4, 1))
    expect(Math.abs(c.sigma[0] - 1.25)).toBeLessThan(0.02)
    expect(Math.abs(c.sigma[2] - 1.25)).toBeLessThan(0.02)
    expect(Math.abs(c.sigma[1] - 0.75)).toBeLessThan(0.02)
    // con 𝓔 lungo x la corrente ruota verso l'asse leggero (θ = 45°)
    const ang = currentFieldAngle(c.sigma, 0)
    expect(ang).toBeGreaterThan(0.4)
    expect(ang).toBeLessThan(0.6)
    const [jx, jy] = currentForField(c.sigma, 0)
    expect(jx).toBeCloseTo(c.sigma[0], 12)
    expect(jy).toBeCloseTo(c.sigma[1], 12)
    expect(longitudinalConductivity(c.sigma, 0)).toBeCloseTo(c.sigma[0], 12)
  })

  it('reticolo quadrato: E_F = 4 a mezzo riempimento, elettroni quasi liberi per ν piccolo', () => {
    expect(Math.abs(latticeFermiLevel(1) - 4)).toBeLessThan(0.02)
    const low = fermiContour(setupFermiSurface('lattice', 1, 0, 0.04))
    expect(Math.abs(low.sigma[0] - 1)).toBeLessThan(0.04)
    expect(Math.abs(low.sigma[0] - low.sigma[2])).toBeLessThan(0.005)
    expect(Math.abs(low.sigma[1])).toBeLessThan(0.005)
  })

  it('reticolo quadrato: simmetria particella–lacuna σ(ν) = σ(2 − ν) e banda piena che non conduce', () => {
    const abs = (nu: number): number => {
      const s = setupFermiSurface('lattice', 1, 0, nu)
      return fermiContour(s).sigma[0] * s.occupiedArea
    }
    expect(Math.abs(abs(0.6) - abs(1.4)) / abs(0.6)).toBeLessThan(0.02)
    expect(abs(1.97)).toBeLessThan(0.15 * abs(1))
    // a parità di n la banda conduce meno degli elettroni liberi man mano che si riempie
    const half = fermiContour(setupFermiSurface('lattice', 1, 0, 1)).sigma[0]
    expect(half).toBeLessThan(1)
    expect(half).toBeGreaterThan(0.3)
  })
})
