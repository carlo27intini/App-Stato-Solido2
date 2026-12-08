/**
 * Test del modulo semiconductor.ts: Fermi–Dirac, densità degli stati,
 * concentrazioni e potenziale chimico del semiconduttore intrinseco.
 *
 * Numeri di riferimento: Tab. 13.1 (Grosso–Parravicini), Tab. 7.1 e 7.3
 * (Hofmann) — vedi materiale/semiconduttori/riferimento-slide.md.
 */
import { describe, expect, it } from 'vitest'
import {
  chargeImbalance,
  concentrationToCm3,
  dos3DParabolic,
  effectiveDensityOfStates,
  electronConcentrationBoltzmann,
  envelopeWavefunction1s,
  EXPERIMENTAL_IMPURITIES,
  fermiDiracOccupation,
  holeConcentrationBoltzmann,
  hydrogenicImpurity,
  intrinsicChemicalPotential,
  intrinsicConcentration,
  radialProbability1s,
  sampleDosOccupancy,
  screenedCoulombPotential,
  solveDopedEquilibrium
} from './semiconductor'
import { BOHR_RADIUS_A, RYDBERG_EV } from './constants'

describe('semiconductor: Fermi–Dirac e portatori intrinseci', () => {
  // ── Distribuzione di Fermi–Dirac ──────────────────────────────────

  it('fermiDiracOccupation: valore ½ a E = μ', () => {
    expect(fermiDiracOccupation(0.5, 0.5, 300)).toBeCloseTo(0.5, 10)
    expect(fermiDiracOccupation(1.0, 1.0, 1000)).toBeCloseTo(0.5, 10)
  })

  it('fermiDiracOccupation: T → 0 dà la funzione gradino', () => {
    expect(fermiDiracOccupation(0.4, 0.5, 0)).toBe(1)
    expect(fermiDiracOccupation(0.6, 0.5, 0)).toBe(0)
    expect(fermiDiracOccupation(0.5, 0.5, 0)).toBe(0.5)
  })

  it('fermiDiracOccupation: simmetria f(μ+x) + f(μ−x) = 1', () => {
    const mu = 0.56
    const T = 300
    for (const x of [0.01, 0.05, 0.1, 0.5, 1.0]) {
      expect(fermiDiracOccupation(mu + x, mu, T) + fermiDiracOccupation(mu - x, mu, T)).toBeCloseTo(1, 10)
    }
  })

  it('fermiDiracOccupation: stabile per grandi argomenti', () => {
    expect(fermiDiracOccupation(100, 0, 300)).toBeCloseTo(0, 15)
    expect(fermiDiracOccupation(-100, 0, 300)).toBeCloseTo(1, 15)
  })

  // ── Densità degli stati 3D ────────────────────────────────────────

  it('dos3DParabolic: zero nel gap e √(ΔE) fuori', () => {
    // Nel gap: nessuno stato
    expect(dos3DParabolic(0.5, 1.0, 0.5, 'above')).toBe(0)
    expect(dos3DParabolic(0.5, 0.0, 0.5, 'below')).toBe(0)
    // Fuori dal gap: positivo
    expect(dos3DParabolic(1.5, 1.0, 0.5, 'above')).toBeGreaterThan(0)
    expect(dos3DParabolic(-0.5, 0.0, 0.5, 'below')).toBeGreaterThan(0)
    // Cresce come √(ΔE)
    const g1 = dos3DParabolic(1.1, 1.0, 1.0, 'above')
    const g4 = dos3DParabolic(1.4, 1.0, 1.0, 'above')
    expect(g4 / g1).toBeCloseTo(Math.sqrt(0.4 / 0.1), 5)
  })

  // ── Densità effettiva degli stati ─────────────────────────────────

  it('effectiveDensityOfStates: Si N_C ≈ 2,8×10¹⁹ cm⁻³ a 300 K (m_de*/m₀ = 1,08)', () => {
    // Valore Tab. 13.1: 2,9×10¹⁹ cm⁻³
    const nCcm3 = concentrationToCm3(effectiveDensityOfStates(1.08, 300))
    expect(nCcm3).toBeGreaterThan(2.5e19)
    expect(nCcm3).toBeLessThan(3.2e19)
  })

  it('effectiveDensityOfStates: GaAs N_C ≈ 4,4×10¹⁷ cm⁻³ a 300 K (m_e*/m₀ = 0,063)', () => {
    // Valore Tab. 13.1: 4,4×10¹⁷ cm⁻³
    const nCcm3 = concentrationToCm3(effectiveDensityOfStates(0.063, 300))
    expect(nCcm3).toBeGreaterThan(3.5e17)
    expect(nCcm3).toBeLessThan(5.5e17)
  })

  it('effectiveDensityOfStates: N_eff ∝ T^{3/2}', () => {
    const n300 = effectiveDensityOfStates(1.0, 300)
    const n600 = effectiveDensityOfStates(1.0, 600)
    expect(n600 / n300).toBeCloseTo(Math.pow(600 / 300, 1.5), 5)
  })

  // ── Concentrazione intrinseca ─────────────────────────────────────

  it('intrinsicConcentration: Si n_i ~ 10¹⁰ cm⁻³ a 300 K', () => {
    // Tab. 13.1: 1,02×10¹⁰ cm⁻³ (con masse leggermente diverse)
    const niCm3 = concentrationToCm3(intrinsicConcentration(300, 1.12, 1.08, 0.55))
    expect(niCm3).toBeGreaterThan(2e9)
    expect(niCm3).toBeLessThan(5e10)
  })

  it('intrinsicConcentration: Ge n_i ~ 10¹³ cm⁻³ a 300 K', () => {
    // Tab. 13.1: 2,4×10¹³ cm⁻³
    const niCm3 = concentrationToCm3(intrinsicConcentration(300, 0.66, 0.56, 0.29))
    expect(niCm3).toBeGreaterThan(5e12)
    expect(niCm3).toBeLessThan(1e14)
  })

  // ── Potenziale chimico intrinseco ─────────────────────────────────

  it('intrinsicChemicalPotential: μ = E_g/2 per masse uguali', () => {
    expect(intrinsicChemicalPotential(300, 1.0, 0.5, 0.5)).toBeCloseTo(0.5, 5)
    expect(intrinsicChemicalPotential(600, 2.0, 1.0, 1.0)).toBeCloseTo(1.0, 5)
  })

  it('intrinsicChemicalPotential: μ > E_g/2 per m_h* > m_e* (slide 1 Parte 2)', () => {
    const mu = intrinsicChemicalPotential(300, 1.12, 0.3, 0.5)
    expect(mu).toBeGreaterThan(1.12 / 2)
  })

  it('intrinsicChemicalPotential: μ = E_g/2 a T = 0', () => {
    expect(intrinsicChemicalPotential(0, 1.12, 0.3, 0.8)).toBeCloseTo(0.56, 5)
  })

  // ── Bilancio di carica ────────────────────────────────────────────

  it('chargeImbalance: nullo al potenziale chimico intrinseco (n = p)', () => {
    const eg = 1.12; const me = 1.08; const mh = 0.55; const T = 300
    const mu = intrinsicChemicalPotential(T, eg, me, mh)
    const n = electronConcentrationBoltzmann(mu, T, eg, me)
    const Q = chargeImbalance(mu, T, eg, me, mh)
    // Q/(n) deve essere praticamente zero
    expect(Math.abs(Q) / n).toBeLessThan(1e-10)
  })

  it('chargeImbalance: positivo per μ vicino a E_V, negativo per μ vicino a E_C (slide 8–9)', () => {
    const eg = 1.12; const me = 1.08; const mh = 0.55; const T = 300
    // μ vicino al VBM: molte lacune, pochi elettroni → Q > 0
    expect(chargeImbalance(0.1, T, eg, me, mh)).toBeGreaterThan(0)
    // μ vicino al CBM: molti elettroni, poche lacune → Q < 0
    expect(chargeImbalance(eg - 0.1, T, eg, me, mh)).toBeLessThan(0)
  })

  // ── Legge di azione di massa ──────────────────────────────────────

  it('legge di azione di massa: n · p = n_i² indipendente da μ', () => {
    const eg = 1.12; const me = 1.08; const mh = 0.55; const T = 300
    const ni = intrinsicConcentration(T, eg, me, mh)
    for (const mu of [0.2, 0.4, 0.56, 0.8, 1.0]) {
      const n = electronConcentrationBoltzmann(mu, T, eg, me)
      const p = holeConcentrationBoltzmann(mu, T, mh)
      expect((n * p) / (ni * ni)).toBeCloseTo(1, 8)
    }
  })

  // ── Campionamento per la visualizzazione ──────────────────────────

  it('sampleDosOccupancy: array consistenti e valori non negativi', () => {
    const s = sampleDosOccupancy(1.12, 1.08, 0.55, 0.56, 300, 201)
    expect(s.energy.length).toBe(201)
    expect(s.dosC.length).toBe(201)
    expect(s.dosV.length).toBe(201)
    expect(s.fermi.length).toBe(201)
    expect(s.occupiedC.length).toBe(201)
    expect(s.emptyV.length).toBe(201)
    expect(s.dosMax).toBeGreaterThan(0)
    for (let i = 0; i < 201; i++) {
      expect(s.dosC[i]).toBeGreaterThanOrEqual(0)
      expect(s.dosV[i]).toBeGreaterThanOrEqual(0)
      expect(s.fermi[i]).toBeGreaterThanOrEqual(0)
      expect(s.fermi[i]).toBeLessThanOrEqual(1)
      expect(s.occupiedC[i]).toBeGreaterThanOrEqual(0)
      expect(s.emptyV[i]).toBeGreaterThanOrEqual(0)
    }
  })

  it('sampleDosOccupancy: DOS nulla nel gap', () => {
    const eg = 1.5
    const s = sampleDosOccupancy(eg, 0.5, 0.5, eg / 2, 300, 401)
    for (let i = 0; i < 401; i++) {
      const e = s.energy[i]
      if (e > 0.001 && e < eg - 0.001) {
        expect(s.dosC[i]).toBe(0)
        expect(s.dosV[i]).toBe(0)
      }
    }
  })

  // ── Modello idrogenoide delle impurità (slide Parte 2 §§11–12, 37) ──

  it('hydrogenicImpurity: limite atomo di idrogeno nel vuoto (m*=m₀, ε_s=1)', () => {
    const h = hydrogenicImpurity(1.12, 1.0, 1.0, 'donor')
    expect(h.bindingEv).toBeCloseTo(RYDBERG_EV, 4)
    expect(h.radiusA).toBeCloseTo(BOHR_RADIUS_A, 4)
    expect(h.radiusInBohr).toBeCloseTo(1, 6)
  })

  it('hydrogenicImpurity: stima Si (ε_s=11,7, m_c*=0,30 m₀ → ε_d ≈ 30 meV, a_d ≈ 39 a₀)', () => {
    // Slide 37 Parte 2 (Grosso–Parravicini): ε_d ≈ 30 meV, a_d ≈ 40 a_B
    const si = hydrogenicImpurity(1.12, 0.3, 11.7, 'donor')
    expect(si.bindingMev).toBeGreaterThan(25)
    expect(si.bindingMev).toBeLessThan(35)
    expect(si.radiusInBohr).toBeCloseTo(39, 1)
    expect(si.levelEv).toBeCloseTo(1.12 - si.bindingEv, 6)
  })

  it('hydrogenicImpurity: stima Ge (ε_s=16, m_c*=0,20 m₀ → ε_d ≈ 10,6 meV, a_d = 80 a₀)', () => {
    // Slide 37 Parte 2 (Grosso–Parravicini): ε_d ≈ 10 meV, a_d ≈ 80 a_B
    const ge = hydrogenicImpurity(0.66, 0.2, 16, 'donor')
    expect(ge.bindingMev).toBeGreaterThan(9)
    expect(ge.bindingMev).toBeLessThan(12)
    expect(ge.radiusInBohr).toBeCloseTo(80, 1)
  })

  it('hydrogenicImpurity: accettore posizionato a E_V + ε_a', () => {
    const acc = hydrogenicImpurity(1.12, 0.54, 11.7, 'acceptor')
    expect(acc.levelEv).toBeCloseTo(acc.bindingEv, 6)
    expect(acc.levelEv).toBeGreaterThan(0)
    expect(acc.levelEv).toBeLessThan(0.1)
  })

  it('radialProbability1s: normalizzata a 1 e picco esatto a r = a_I', () => {
    const aI = 20 // Å
    const rMax = 25 * aI
    const steps = 4000
    const dr = rMax / steps
    let integral = 0
    for (let i = 0; i <= steps; i++) {
      const r = i * dr
      const w = i === 0 || i === steps ? 0.5 : 1
      integral += w * radialProbability1s(r, aI) * dr
    }
    expect(integral).toBeCloseTo(1, 3)

    // Il picco di P(r) deve essere a r = aI
    expect(radialProbability1s(aI, aI)).toBeGreaterThan(radialProbability1s(0.8 * aI, aI))
    expect(radialProbability1s(aI, aI)).toBeGreaterThan(radialProbability1s(1.2 * aI, aI))
    // Coerenza 4π r² |F(r)|² = P(r)
    const rTest = 12.5
    const f = envelopeWavefunction1s(rTest, aI)
    expect(4 * Math.PI * rTest * rTest * f * f).toBeCloseTo(radialProbability1s(rTest, aI), 10)
  })

  it('screenedCoulombPotential: a r = a₀ nel vuoto vale −2 Ry', () => {
    expect(screenedCoulombPotential(BOHR_RADIUS_A, 1)).toBeCloseTo(-2 * RYDBERG_EV, 4)
    expect(screenedCoulombPotential(BOHR_RADIUS_A, 11.7)).toBeCloseTo((-2 * RYDBERG_EV) / 11.7, 4)
  })

  it('EXPERIMENTAL_IMPURITIES: contiene i dati di Si (P = 45,59 meV) e Ge (P = 12,88 meV)', () => {
    expect(EXPERIMENTAL_IMPURITIES.si.find((x) => x.element === 'P')?.energyMev).toBeCloseTo(45.59, 2)
    expect(EXPERIMENTAL_IMPURITIES.ge.find((x) => x.element === 'P')?.energyMev).toBeCloseTo(12.88, 2)
  })

  // ── Semiconduttore drogato e tre regimi in temperatura ────────────

  it('solveDopedEquilibrium: Si:P 10¹⁵ cm⁻³ a 300 K è in saturazione estrinseca (n ≈ N_D, np = n_i²)', () => {
    // Slide 17 Parte 2: Si con P = 10¹⁵ cm⁻³ a 300 K
    const res = solveDopedEquilibrium({
      temperatureK: 300,
      eg: 1.12,
      meRatio: 1.08,
      mhRatio: 0.55,
      ndCm3: 1e15,
      naCm3: 0,
      edBindingEv: 0.0456,
      eaBindingEv: 0.045
    })
    expect(res.regime).toBe('extrinsic')
    expect(res.nCm3 / 1e15).toBeGreaterThan(0.95)
    expect(res.nCm3 / 1e15).toBeLessThan(1.05)
    // Legge di azione di massa: n·p = n_i²
    expect((res.nCm3 * res.pCm3) / (res.niCm3 * res.niCm3)).toBeCloseTo(1, 5)
    // Portatori minoritari fortemente soppressi
    expect(res.pCm3).toBeLessThan(1e7)
  })

  it('solveDopedEquilibrium: passa da freeze-out (30 K) a estrinseco (300 K) a intrinseco (800 K)', () => {
    const base = {
      eg: 1.12,
      meRatio: 1.08,
      mhRatio: 0.55,
      ndCm3: 1e15,
      naCm3: 0,
      edBindingEv: 0.0456,
      eaBindingEv: 0.045
    }
    const low = solveDopedEquilibrium({ ...base, temperatureK: 30 })
    const mid = solveDopedEquilibrium({ ...base, temperatureK: 300 })
    const high = solveDopedEquilibrium({ ...base, temperatureK: 800 })

    expect(low.regime).toBe('freeze-out')
    expect(low.nCm3).toBeLessThan(1e13)
    expect(low.muEv).toBeGreaterThan(1.12 - 0.0456) // tra E_d e E_c

    expect(mid.regime).toBe('extrinsic')
    expect(mid.nCm3).toBeCloseTo(1e15, -13)

    expect(high.regime).toBe('intrinsic')
    expect(high.nCm3).toBeGreaterThan(1e16)
    expect(high.muEv).toBeCloseTo(intrinsicChemicalPotential(800, 1.12, 1.08, 0.55), 1)
  })

  it('solveDopedEquilibrium: pendenza di freeze-out su ln(n) vs 1/k_BT è −ε_d/2 (slide 15 Parte 2)', () => {
    const edEv = 0.045
    const base = {
      eg: 1.12,
      meRatio: 1.08,
      mhRatio: 0.55,
      ndCm3: 1e15,
      naCm3: 0,
      edBindingEv: edEv,
      eaBindingEv: 0.045
    }
    const r1 = solveDopedEquilibrium({ ...base, temperatureK: 20 })
    const r2 = solveDopedEquilibrium({ ...base, temperatureK: 25 })
    const kb = 8.617333262e-5
    const slope = (Math.log(r2.nCm3) - Math.log(r1.nCm3)) / (1 / (kb * 25) - 1 / (kb * 20))
    // Con fattore pre-esponenziale T^{3/4} la pendenza effettiva è vicina a -ε_d/2 = -0.0225 eV
    expect(slope).toBeLessThan(-0.018)
    expect(slope).toBeGreaterThan(-0.028)
  })

  it('solveDopedEquilibrium: semiconduttore tipo p (Si:B 10¹⁶ cm⁻³) ha p ≈ N_A e μ vicino alla VB', () => {
    const res = solveDopedEquilibrium({
      temperatureK: 300,
      eg: 1.12,
      meRatio: 1.08,
      mhRatio: 0.55,
      ndCm3: 0,
      naCm3: 1e16,
      edBindingEv: 0.045,
      eaBindingEv: 0.0457
    })
    expect(res.regime).toBe('extrinsic')
    expect(res.pCm3 / 1e16).toBeGreaterThan(0.95)
    expect(res.pCm3 / 1e16).toBeLessThan(1.05)
    expect(res.muEv).toBeLessThan(0.3)
    expect((res.nCm3 * res.pCm3) / (res.niCm3 * res.niCm3)).toBeCloseTo(1, 5)
  })
})
