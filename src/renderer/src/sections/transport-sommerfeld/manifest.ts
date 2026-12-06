/**
 * Manifest della sezione «Trasporto di Sommerfeld» (dispense Riva, cap. 3, §3.5).
 */
import type { QuantityId } from '../../ui/theme'

export type SommerfeldParamId = 'tauFs' | 'fieldVm' | 'temperatureK'
export type SommerfeldParams = Readonly<Record<SommerfeldParamId, number>>

export interface SommerfeldParamSpec {
  readonly id: SommerfeldParamId
  readonly symbol: string
  readonly quantity: QuantityId
  readonly unit: string
  readonly min: number
  readonly max: number
  readonly step: number
  readonly digits: number
}

export const SOMMERFELD_PARAMS: readonly SommerfeldParamSpec[] = [
  { id: 'tauFs', symbol: '\\tau', quantity: 'tau', unit: 'fs', min: 2, max: 60, step: 0.5, digits: 1 },
  { id: 'fieldVm', symbol: '\\mathcal{E}', quantity: 'Efield', unit: 'V/m', min: 0, max: 2, step: 0.05, digits: 2 },
  { id: 'temperatureK', symbol: 'T', quantity: 'T', unit: 'K', min: 20, max: 1000, step: 5, digits: 0 }
]

export const INITIAL_PARAMS: SommerfeldParams = { tauFs: 25, fieldVm: 1, temperatureK: 300 }

/** Forma della superficie di Fermi (sezione 2D): sfera, massa efficace anisotropa, reticolo quadrato. */
export type FermiShapeId = 'sphere' | 'ellipse' | 'lattice'

export type GeometryParamId = 'fieldAngleDeg' | 'anisotropy' | 'axisAngleDeg' | 'filling'
export type GeometryParams = Readonly<Record<GeometryParamId, number>>

export interface GeometryParamSpec {
  readonly id: GeometryParamId
  readonly symbol: string
  readonly quantity: QuantityId
  readonly unit: string
  readonly min: number
  readonly max: number
  readonly step: number
  readonly digits: number
  /** Forme per cui il cursore ha senso (vuoto = tutte). */
  readonly shapes: readonly FermiShapeId[]
}

export const GEOMETRY_PARAMS: readonly GeometryParamSpec[] = [
  { id: 'fieldAngleDeg', symbol: '\\varphi_{\\mathcal{E}}', quantity: 'Efield', unit: '°', min: 0, max: 360, step: 5, digits: 0, shapes: [] },
  { id: 'anisotropy', symbol: 'm_2/m_1', quantity: 'mstar', unit: '', min: 0.25, max: 4, step: 0.05, digits: 2, shapes: ['ellipse'] },
  { id: 'axisAngleDeg', symbol: '\\theta', quantity: 'mstar', unit: '°', min: 0, max: 180, step: 5, digits: 0, shapes: ['ellipse'] },
  { id: 'filling', symbol: '\\nu', quantity: 'n', unit: 'e⁻/sito', min: 0.05, max: 1.95, step: 0.05, digits: 2, shapes: ['lattice'] }
]

/** 𝓔 verso −x (come nella fig. 3.4 della dispensa): la sfera trasla verso +x. */
export const INITIAL_GEOMETRY: GeometryParams = { fieldAngleDeg: 180, anisotropy: 3, axisAngleDeg: 30, filling: 0.8 }

export const SHAPES: readonly FermiShapeId[] = ['sphere', 'ellipse', 'lattice']

export const SCENE = {
  /** Ingrandimento di δk nella scena (dichiarato a schermo). */
  shiftMagnification: 3e7,
  /** Massimo δk/k_F disegnato. */
  maxVisualShift: 0.3,
  /** Costante di tempo di scena con cui la sfera si sposta (s). */
  relaxVis: 0.45,
  /** Asse dei rapporti Drude/Sommerfeld: decadi. */
  ratioMinExp: -3,
  ratioMaxExp: 3
} as const
