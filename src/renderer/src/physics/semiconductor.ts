/**
 * Fisica dei semiconduttori intrinseci: statistiche di Fermi–Dirac,
 * densità degli stati parabolica 3D, concentrazioni di portatori,
 * potenziale chimico e legge di azione di massa.
 *
 * Zero delle energie: massimo della banda di valenza (VBM), E_V = 0.
 * Banda di conduzione: E_C = E_g.
 * Unità: eV per le energie, K per le temperature, Å⁻³ per le concentrazioni.
 *
 * Fonte: slide del corso (Hofmann Cap. 7, Grosso–Parravicini Cap. 13),
 * integrate con Ashcroft–Mermin Cap. 28 e Kittel Cap. 8.
 * Vedi materiale/semiconduttori/riferimento-slide.md per la derivazione.
 */

import { BOHR_RADIUS_A, HBAR2_OVER_2M0, KB_EV_K, RYDBERG_EV } from './constants'
import { fermiDirac } from './transport'

// ─── Distribuzione di Fermi–Dirac ───────────────────────────────────

/**
 * Distribuzione di Fermi–Dirac  f(E, μ, T) = 1 / (1 + exp((E − μ)/k_B T)).
 * Delega a `fermiDirac` di transport.ts convertendo la temperatura T (K) in k_B T (eV).
 */
export function fermiDiracOccupation(
  energy: number,
  mu: number,
  temperatureK: number
): number {
  const kT = temperatureK <= 0 ? 0 : KB_EV_K * temperatureK
  return fermiDirac(energy, mu, kT)
}

// ─── Densità degli stati 3D ─────────────────────────────────────────

/**
 * Densità degli stati per una banda parabolica 3D (stati per eV per Å³, spin incluso).
 *
 *   g(E) = (1/2π²) · (2m* / ℏ²)^{3/2} · √|E − E_edge|
 *
 * @param energy      Energia in eV.
 * @param bandEdge    Bordo della banda (E_g per CB, 0 per VB).
 * @param massRatio   m* / m₀ (positivo).
 * @param side        'above' per CB (E > bandEdge), 'below' per VB (E < bandEdge).
 */
export function dos3DParabolic(
  energy: number,
  bandEdge: number,
  massRatio: number,
  side: 'above' | 'below'
): number {
  const dE = side === 'above' ? energy - bandEdge : bandEdge - energy
  if (dE <= 0) return 0
  // 2m*/ℏ² = massRatio / (ℏ²/2m₀) = massRatio / HBAR2_OVER_2M0  [Å⁻²/eV]
  const factor = massRatio / HBAR2_OVER_2M0
  return (1 / (2 * Math.PI * Math.PI)) * Math.pow(factor, 1.5) * Math.sqrt(dE)
}

// ─── Densità effettiva degli stati ──────────────────────────────────

/**
 * Densità effettiva degli stati N_eff(T) in Å⁻³.
 *
 *   N_eff = 2 · (m* k_B T / 2πℏ²)^{3/2}
 *
 * @param massRatio   m* / m₀ (massa efficace della densità degli stati).
 * @param temperatureK Temperatura in K.
 */
export function effectiveDensityOfStates(massRatio: number, temperatureK: number): number {
  if (temperatureK <= 0) return 0
  const kT = KB_EV_K * temperatureK
  // m* k_B T / (2πℏ²) = massRatio · kT / (4π · ℏ²/2m₀)  [Å⁻²]
  const arg = massRatio * kT / (4 * Math.PI * HBAR2_OVER_2M0)
  return 2 * Math.pow(arg, 1.5)
}

// ─── Concentrazioni di portatori (approssimazione di Boltzmann) ─────

/**
 * Concentrazione di elettroni n in banda di conduzione (Å⁻³).
 * Approssimazione non degenere:  n = N_C · exp(−(E_g − μ) / k_B T).
 * Valida quando E_g − μ ≫ k_B T.
 */
export function electronConcentrationBoltzmann(
  mu: number,
  temperatureK: number,
  eg: number,
  meRatio: number
): number {
  if (temperatureK <= 0) return 0
  const kT = KB_EV_K * temperatureK
  const nC = effectiveDensityOfStates(meRatio, temperatureK)
  return nC * Math.exp(-(eg - mu) / kT)
}

/**
 * Concentrazione di lacune p in banda di valenza (Å⁻³).
 * Approssimazione non degenere:  p = N_V · exp(−μ / k_B T).
 * Valida quando μ ≫ k_B T.
 */
export function holeConcentrationBoltzmann(
  mu: number,
  temperatureK: number,
  mhRatio: number
): number {
  if (temperatureK <= 0) return 0
  const kT = KB_EV_K * temperatureK
  const nV = effectiveDensityOfStates(mhRatio, temperatureK)
  return nV * Math.exp(-mu / kT)
}

// ─── Semiconduttore intrinseco ──────────────────────────────────────

/**
 * Concentrazione intrinseca n_i (Å⁻³).
 *   n_i = √(N_C · N_V) · exp(−E_g / 2k_B T)
 */
export function intrinsicConcentration(
  temperatureK: number,
  eg: number,
  meRatio: number,
  mhRatio: number
): number {
  if (temperatureK <= 0) return 0
  const kT = KB_EV_K * temperatureK
  const nC = effectiveDensityOfStates(meRatio, temperatureK)
  const nV = effectiveDensityOfStates(mhRatio, temperatureK)
  return Math.sqrt(nC * nV) * Math.exp(-eg / (2 * kT))
}

/**
 * Potenziale chimico μ(T) del semiconduttore intrinseco (eV).
 *   μ = E_g/2 + (3/4) k_B T ln(m_h* / m_e*)
 * Per m_h* = m_e*: μ = E_g/2 a ogni temperatura.
 * Per m_h* > m_e*: μ sale sopra la metà del gap al crescere di T.
 */
export function intrinsicChemicalPotential(
  temperatureK: number,
  eg: number,
  meRatio: number,
  mhRatio: number
): number {
  if (temperatureK <= 0) return eg / 2
  const kT = KB_EV_K * temperatureK
  return eg / 2 + 0.75 * kT * Math.log(mhRatio / meRatio)
}

/**
 * Squilibrio di carica Q = p − n (Å⁻³) per un dato μ.
 * Positivo: il solido ha carica netta positiva (più lacune).
 * Negativo: carica netta negativa (più elettroni).
 * Zero: neutralità di carica (equilibrio intrinseco).
 */
export function chargeImbalance(
  mu: number,
  temperatureK: number,
  eg: number,
  meRatio: number,
  mhRatio: number
): number {
  const n = electronConcentrationBoltzmann(mu, temperatureK, eg, meRatio)
  const p = holeConcentrationBoltzmann(mu, temperatureK, mhRatio)
  return p - n
}

// ─── Conversione di unità ───────────────────────────────────────────

/** 1 Å⁻³ = 10²⁴ cm⁻³ */
const ANGSTROM3_TO_CM3 = 1e24

/** Converte una concentrazione da Å⁻³ a cm⁻³. */
export function concentrationToCm3(concAngstrom3: number): number {
  return concAngstrom3 * ANGSTROM3_TO_CM3
}

/** Converte una concentrazione da cm⁻³ a Å⁻³. */
export function cm3ToAngstrom3(concCm3: number): number {
  return concCm3 / ANGSTROM3_TO_CM3
}

// ─── Campionamento per la visualizzazione ───────────────────────────

export interface DosSample {
  /** Griglia di energie (eV), da sotto VBM a sopra CBM. */
  readonly energy: Float64Array
  /** DOS della banda di conduzione g_C(E) (Å⁻³/eV). */
  readonly dosC: Float64Array
  /** DOS della banda di valenza g_V(E) (Å⁻³/eV). */
  readonly dosV: Float64Array
  /** Distribuzione di Fermi–Dirac f(E, μ, T). */
  readonly fermi: Float64Array
  /** Stati occupati in CB: f(E) · g_C(E). */
  readonly occupiedC: Float64Array
  /** Stati vuoti in VB: [1 − f(E)] · g_V(E). */
  readonly emptyV: Float64Array
  /** Massimo della DOS (per normalizzazione grafica). */
  readonly dosMax: number
  /** Estremi dell'asse delle energie (eV). */
  readonly eMin: number
  readonly eMax: number
}

/**
 * Campiona la DOS, la distribuzione di Fermi–Dirac e le distribuzioni
 * di portatori su una griglia uniforme di energia, pronti per il disegno.
 *
 * @param eg          Gap in eV (E_C = E_g, E_V = 0).
 * @param meRatio     m_e* / m₀ (massa efficace della DOS, CB).
 * @param mhRatio     m_h* / m₀ (massa efficace della DOS, VB).
 * @param mu          Potenziale chimico μ in eV.
 * @param temperatureK Temperatura in K.
 * @param nPoints     Numero di punti nella griglia.
 * @param energyMargin Margine in eV oltre i bordi di banda.
 */
export function sampleDosOccupancy(
  eg: number,
  meRatio: number,
  mhRatio: number,
  mu: number,
  temperatureK: number,
  nPoints: number,
  energyMargin: number = 1.5
): DosSample {
  const eMin = -energyMargin
  const eMax = eg + energyMargin
  const energy = new Float64Array(nPoints)
  const dosC = new Float64Array(nPoints)
  const dosV = new Float64Array(nPoints)
  const fermi = new Float64Array(nPoints)
  const occupiedC = new Float64Array(nPoints)
  const emptyV = new Float64Array(nPoints)

  let dosMax = 0

  for (let i = 0; i < nPoints; i++) {
    const e = eMin + ((eMax - eMin) * i) / (nPoints - 1)
    energy[i] = e

    const gC = dos3DParabolic(e, eg, meRatio, 'above')
    const gV = dos3DParabolic(e, 0, mhRatio, 'below')
    dosC[i] = gC
    dosV[i] = gV

    const f = fermiDiracOccupation(e, mu, temperatureK)
    fermi[i] = f

    occupiedC[i] = f * gC
    emptyV[i] = (1 - f) * gV

    if (gC > dosMax) dosMax = gC
    if (gV > dosMax) dosMax = gV
  }

  return { energy, dosC, dosV, fermi, occupiedC, emptyV, dosMax, eMin, eMax }
}

// ─── Modello idrogenoide delle impurità (Grosso–Parravicini Cap. 13) ─

export type DopantKind = 'donor' | 'acceptor'

export interface HydrogenicImpurityResult {
  /** Energia di legame ε_I = Ry · (m* / m₀) / ε_s² in eV. */
  readonly bindingEv: number
  /** Energia di legame in meV. */
  readonly bindingMev: number
  /** Raggio efficace dell'orbita a_I = a₀ · ε_s / (m* / m₀) in Å. */
  readonly radiusA: number
  /** Rapporto tra raggio efficace e raggio di Bohr nel vuoto (a_I / a₀). */
  readonly radiusInBohr: number
  /** Posizione del livello nel gap (zero al VBM): E_g − ε_d (donatore) o ε_a (accettore). */
  readonly levelEv: number
}

/**
 * Livello energetico e raggio efficace di un'impurità superficiale (modello
 * idrogenoide schermato nella funzione inviluppo, eq. 13.15–13.16).
 *
 * @param eg         Gap energetico E_g (eV).
 * @param massRatio  m* / m₀ (m_c* per donatore, m_h* per accettore).
 * @param epsS       Costante dielettrica statica ε_s (> 0).
 * @param kind       'donor' (sotto CBM) o 'acceptor' (sopra VBM).
 */
export function hydrogenicImpurity(
  eg: number,
  massRatio: number,
  epsS: number,
  kind: DopantKind
): HydrogenicImpurityResult {
  const safeM = Math.max(1e-4, massRatio)
  const safeEps = Math.max(1, epsS)
  const bindingEv = RYDBERG_EV * (safeM / (safeEps * safeEps))
  const bindingMev = bindingEv * 1000
  const radiusInBohr = safeEps / safeM
  const radiusA = BOHR_RADIUS_A * radiusInBohr
  const levelEv = kind === 'donor' ? eg - bindingEv : bindingEv
  return { bindingEv, bindingMev, radiusA, radiusInBohr, levelEv }
}

/**
 * Funzione inviluppo radiale 1s normalizzata in 3D:
 *   F(r) = 1 / √(π a_I³) · exp(−r / a_I)   [Å⁻³/²]
 */
export function envelopeWavefunction1s(rA: number, radiusA: number): number {
  if (rA < 0 || radiusA <= 0) return 0
  const norm = 1 / Math.sqrt(Math.PI * Math.pow(radiusA, 3))
  return norm * Math.exp(-rA / radiusA)
}

/**
 * Densità di probabilità radiale P(r) = 4π r² |F(r)|² = (4r² / a_I³) exp(−2r / a_I)  [Å⁻¹].
 * Il massimo cade esattamente a r = a_I.
 */
export function radialProbability1s(rA: number, radiusA: number): number {
  if (rA < 0 || radiusA <= 0) return 0
  return (4 * rA * rA / Math.pow(radiusA, 3)) * Math.exp((-2 * rA) / radiusA)
}

/**
 * Potenziale coulombiano schermato V_I(r) = −e² / (4πε₀ ε_s r) in eV.
 * Con e² / (4πε₀) = 2 · Ry · a₀ ≈ 14,3996 eV·Å.
 */
export function screenedCoulombPotential(rA: number, epsS: number): number {
  const safeR = Math.max(1e-3, rA)
  const safeEps = Math.max(1, epsS)
  return -(2 * RYDBERG_EV * BOHR_RADIUS_A) / (safeEps * safeR)
}

export interface ExperimentalImpurityLevel {
  readonly element: string
  readonly kind: DopantKind
  /** Energia di ionizzazione sperimentale in meV (Ramdas & Rodriguez 1981, Fig. 13.5). */
  readonly energyMev: number
}

/** Dati sperimentali di Fig. 13.5 (Ramdas & Rodriguez, Rep. Progr. Phys. 44, 1297, 1981). */
export const EXPERIMENTAL_IMPURITIES: Readonly<Record<'si' | 'ge', readonly ExperimentalImpurityLevel[]>> = {
  si: [
    { element: 'Li', kind: 'donor', energyMev: 31.24 },
    { element: 'Sb', kind: 'donor', energyMev: 42.74 },
    { element: 'P', kind: 'donor', energyMev: 45.59 },
    { element: 'As', kind: 'donor', energyMev: 53.76 },
    { element: 'Bi', kind: 'donor', energyMev: 70.98 },
    { element: 'B', kind: 'acceptor', energyMev: 45.71 },
    { element: 'Al', kind: 'acceptor', energyMev: 70.18 },
    { element: 'Ga', kind: 'acceptor', energyMev: 74.05 },
    { element: 'In', kind: 'acceptor', energyMev: 156.9 }
  ],
  ge: [
    { element: 'Li', kind: 'donor', energyMev: 8.1 },
    { element: 'Sb', kind: 'donor', energyMev: 10.45 },
    { element: 'Bi', kind: 'donor', energyMev: 12.75 },
    { element: 'P', kind: 'donor', energyMev: 12.88 },
    { element: 'As', kind: 'donor', energyMev: 14.18 },
    { element: 'B', kind: 'acceptor', energyMev: 10.82 },
    { element: 'Al', kind: 'acceptor', energyMev: 11.15 },
    { element: 'Ga', kind: 'acceptor', energyMev: 11.32 },
    { element: 'In', kind: 'acceptor', energyMev: 11.96 },
    { element: 'Tl', kind: 'acceptor', energyMev: 13.43 }
  ]
}

// ─── Semiconduttore drogato: neutralità di carica e regimi in T ─────

export interface DopedEquilibriumInput {
  /** Temperatura T in K (> 0). */
  readonly temperatureK: number
  /** Gap E_g in eV. */
  readonly eg: number
  /** Massa efficace DOS degli elettroni m_e* / m₀. */
  readonly meRatio: number
  /** Massa efficace DOS delle lacune m_h* / m₀. */
  readonly mhRatio: number
  /** Concentrazione di donatori N_D in cm⁻³ (≥ 0). */
  readonly ndCm3: number
  /** Concentrazione di accettori N_A in cm⁻³ (≥ 0). */
  readonly naCm3: number
  /** Energia di ionizzazione donatore ε_d = E_c − E_d in eV (> 0). */
  readonly edBindingEv: number
  /** Energia di ionizzazione accettore ε_a = E_a − E_v in eV (> 0). */
  readonly eaBindingEv: number
  /** Fattori di degenerazione (Ashcroft–Mermin Cap. 28: g_d = 2, g_a = 4). */
  readonly gd?: number
  readonly ga?: number
}

export type TemperatureRegime = 'freeze-out' | 'extrinsic' | 'intrinsic'

export interface DopedEquilibriumResult {
  /** Potenziale chimico μ(T) in eV (zero al VBM). */
  readonly muEv: number
  /** Concentrazione di elettroni n in cm⁻³. */
  readonly nCm3: number
  /** Concentrazione di lacune p in cm⁻³. */
  readonly pCm3: number
  /** Concentrazione intrinseca n_i(T) in cm⁻³. */
  readonly niCm3: number
  /** Donatori ionizzati N_D⁺ in cm⁻³. */
  readonly ndPlusCm3: number
  /** Accettori ionizzati N_A⁻ in cm⁻³. */
  readonly naMinusCm3: number
  /** Regime dominante in temperatura. */
  readonly regime: TemperatureRegime
}

function safeExp(x: number): number {
  if (x > 500) return Math.exp(500)
  if (x < -500) return 0
  return Math.exp(x)
}

/**
 * Frazione di donatori ionizzati N_D⁺ / N_D = 1 / (1 + g_d exp((μ − E_d) / k_B T))
 * (Ashcroft–Mermin Cap. 28).
 */
export function ionizedDonorFraction(
  mu: number,
  edLevelEv: number,
  temperatureK: number,
  gd: number = 2
): number {
  if (temperatureK <= 0) return mu < edLevelEv ? 1 : 0
  const x = (mu - edLevelEv) / (KB_EV_K * temperatureK)
  if (x > 500) return 0
  if (x < -500) return 1
  return 1 / (1 + gd * Math.exp(x))
}

/**
 * Frazione di accettori ionizzati N_A⁻ / N_A = 1 / (1 + g_a exp((E_a − μ) / k_B T)).
 */
export function ionizedAcceptorFraction(
  mu: number,
  eaLevelEv: number,
  temperatureK: number,
  ga: number = 4
): number {
  if (temperatureK <= 0) return mu > eaLevelEv ? 1 : 0
  const x = (eaLevelEv - mu) / (KB_EV_K * temperatureK)
  if (x > 500) return 0
  if (x < -500) return 1
  return 1 / (1 + ga * Math.exp(x))
}

/**
 * Risolve l'equazione di neutralità di carica:
 *   n(μ, T) + N_A⁻(μ, T) = p(μ, T) + N_D⁺(μ, T)
 * mediante bisezione garantita su μ (il bilancio Q(μ) = p + N_D⁺ − n − N_A⁻ è
 * strettamente decrescente con μ).
 */
export function solveDopedEquilibrium(input: DopedEquilibriumInput): DopedEquilibriumResult {
  const {
    temperatureK,
    eg,
    meRatio,
    mhRatio,
    ndCm3,
    naCm3,
    edBindingEv,
    eaBindingEv,
    gd = 2,
    ga = 4
  } = input

  const safeT = Math.max(1, temperatureK)
  const kT = KB_EV_K * safeT
  const nCcm3 = concentrationToCm3(effectiveDensityOfStates(meRatio, safeT))
  const nVcm3 = concentrationToCm3(effectiveDensityOfStates(mhRatio, safeT))
  const niCm3 = Math.sqrt(nCcm3 * nVcm3) * safeExp(-eg / (2 * kT))

  const edLevel = eg - edBindingEv
  const eaLevel = eaBindingEv

  // Caso puramente intrinseco: formula analitica esatta
  if (ndCm3 <= 0 && naCm3 <= 0) {
    const muEv = intrinsicChemicalPotential(safeT, eg, meRatio, mhRatio)
    return {
      muEv,
      nCm3: niCm3,
      pCm3: niCm3,
      niCm3,
      ndPlusCm3: 0,
      naMinusCm3: 0,
      regime: 'intrinsic'
    }
  }

  // Bilancio Q(μ) = (p + N_D⁺) − (n + N_A⁻), strettamente decrescente con μ
  const chargeBalance = (mu: number): number => {
    const nVal = nCcm3 * safeExp((mu - eg) / kT)
    const pVal = nVcm3 * safeExp(-mu / kT)
    const ndPlus = ndCm3 * ionizedDonorFraction(mu, edLevel, safeT, gd)
    const naMinus = naCm3 * ionizedAcceptorFraction(mu, eaLevel, safeT, ga)
    return pVal + ndPlus - nVal - naMinus
  }

  let lo = -0.5
  let hi = eg + 0.5
  while (chargeBalance(lo) < 0 && lo > -5) lo -= 0.5
  while (chargeBalance(hi) > 0 && hi < eg + 5) hi += 0.5

  for (let iter = 0; iter < 80; iter++) {
    const mid = 0.5 * (lo + hi)
    const qMid = chargeBalance(mid)
    if (qMid > 0) lo = mid
    else hi = mid
  }

  const muEv = 0.5 * (lo + hi)
  const nCm3 = nCcm3 * safeExp((muEv - eg) / kT)
  const pCm3 = nVcm3 * safeExp(-muEv / kT)
  const ndPlusCm3 = ndCm3 * ionizedDonorFraction(muEv, edLevel, safeT, gd)
  const naMinusCm3 = naCm3 * ionizedAcceptorFraction(muEv, eaLevel, safeT, ga)

  const netDopant = Math.abs(ndCm3 - naCm3)
  let regime: TemperatureRegime = 'extrinsic'
  if (niCm3 > netDopant * 0.5) {
    regime = 'intrinsic'
  } else {
    const ionFrac =
      ndCm3 >= naCm3
        ? ndCm3 > 0
          ? ndPlusCm3 / ndCm3
          : 1
        : naCm3 > 0
          ? naMinusCm3 / naCm3
          : 1
    if (ionFrac < 0.85) regime = 'freeze-out'
  }

  return { muEv, nCm3, pCm3, niCm3, ndPlusCm3, naMinusCm3, regime }
}


