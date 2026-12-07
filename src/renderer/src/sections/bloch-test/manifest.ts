/**
 * Manifest della sezione «È una funzione di Bloch?»
 * (dispensa Parte 3, r. 543–550, 569–572, 762–765; domanda R6 e esercizio E4 r. 2449, 2484;
 * script `materiale/parte3/verifica_bloch.py` blocco E9).
 */
import type { QuantityId } from '../../ui/theme'

export type CandidateId =
  | 'cos-pi'
  | 'exp-3pi'
  | 'cos-half-pi'
  | 'sin-2pi'
  | 'bloch-mix'
  | 'plane-wave'
  | 'quad-phase'

export type CandidateSource = 'dispensa' | 'script' | 'app'

export interface CandidateSpec {
  readonly id: CandidateId
  readonly source: CandidateSource
}

/** Ordine fissato dall'incarico: prima le tre di E4, poi le due dello script, poi gli esempi dell'app. */
export const CANDIDATES: readonly CandidateSpec[] = [
  { id: 'cos-pi', source: 'dispensa' },
  { id: 'exp-3pi', source: 'dispensa' },
  { id: 'cos-half-pi', source: 'dispensa' },
  { id: 'sin-2pi', source: 'script' },
  { id: 'bloch-mix', source: 'script' },
  { id: 'plane-wave', source: 'app' },
  { id: 'quad-phase', source: 'app' }
]

export type PeriodFactor = 1 | 2

export interface QParamSpec {
  readonly id: 'qFrac'
  readonly symbol: string
  readonly quantity: QuantityId
  readonly unit: string
  readonly min: number
  readonly max: number
  readonly step: number
  readonly initial: number
  readonly digits: number
}

export const Q_PARAM: QParamSpec = {
  id: 'qFrac',
  symbol: 'q',
  quantity: 'k',
  unit: 'π/a',
  min: -4,
  max: 4,
  step: 0.05,
  initial: 2.4,
  digits: 2
}

export const NUMERICS = {
  /** Passo reticolare di riferimento per esprimere k in Å⁻¹ (con a = 3 Å). */
  aRef: 3,
  /** Finestra di 4 celle su Vista 1: x ∈ [−0,5a, 3,5a]. */
  cellsMin: -0.5,
  cellsMax: 3.5,
  /** 120 campioni per cella su 4 celle + 1: colpisce esatti gli zeri in ±0,5a, 0, a, 1,5a… */
  xSamples: 481,
  /** Celle mostrate per u_k(x) in Vista 2. */
  uCells: 3,
  uSamplesPerCell: 120,
  /** Griglia di prova per `blochRatioTest1D` (non commensurata con gli zeri delle candidate). */
  testSampleCount: 73,
  /** Punti della nuvola di rapporti sul cerchio complesso per funzioni non di Bloch. */
  cloudSampleCount: 49,
  /** Tolleranza relativa per la costanza del rapporto ψ(x+p)/ψ(x). */
  ratioTolerance: 1e-8,
  /** Scala fissa dell'asse verticale per il modulo |ψ(x+p)/ψ(x)|. */
  ratioModulusMax: 3
} as const
