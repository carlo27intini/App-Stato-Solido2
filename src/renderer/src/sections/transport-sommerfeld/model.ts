/**
 * Modello della sezione «Trasporto di Sommerfeld»: traslazione della sfera,
 * cammino libero, conducibilità termica e bilancio Drude contro Sommerfeld.
 */
import {
  drudeConductivity,
  drudeDriftSpeed,
  drudeElectronicHeatCapacity,
  drudeThermalConductivity,
  fermiSphereShift,
  fermiTemperature,
  fermiVelocity,
  fermiWavevector,
  LORENZ_DRUDE,
  LORENZ_SOMMERFELD,
  meanFreePath,
  sommerfeldElectronicHeatCapacity,
  sommerfeldThermalConductivity,
  thermalSpeed,
  type TransportMetal
} from '../../physics/transport'
import {
  currentFieldAngle,
  currentForField,
  fermiContour,
  setupFermiSurface,
  type FermiContour,
  type FermiSurfaceSetup
} from '../../physics/fermiSurface'
import { SCENE, type FermiShapeId, type GeometryParams, type SommerfeldParams } from './manifest'

export interface ComparisonRow {
  readonly id: 'c' | 'v2' | 'cv2' | 'ell' | 'kappa' | 'L'
  readonly drude: number
  readonly sommerfeld: number
}

export interface SommerfeldModel {
  readonly metal: TransportMetal
  readonly tauS: number
  readonly kF: number
  readonly vF: number
  readonly TF: number
  readonly shift: number
  readonly shiftOverKF: number
  readonly visualShift: number
  readonly visualClamped: boolean
  readonly driftSpeed: number
  readonly conductivity: number
  readonly meanFreePathF: number
  readonly kappa: number
  readonly lorenz: number
  /** Larghezza della buccia termica in k, in unità di k_F: (k_BT/E_F)/2 per lato. */
  readonly thermalShell: number
  readonly rows: readonly ComparisonRow[]
}

export function buildSommerfeldModel(p: SommerfeldParams, metal: TransportMetal): SommerfeldModel {
  const n = metal.densityM3
  const tauS = p.tauFs * 1e-15
  const T = p.temperatureK
  const kF = fermiWavevector(n)
  const vF = fermiVelocity(n)
  const TF = fermiTemperature(n)
  const shift = fermiSphereShift(p.fieldVm, tauS)
  const shiftOverKF = shift / kF
  const raw = shiftOverKF * SCENE.shiftMagnification
  const vth = thermalSpeed(T)
  const cD = drudeElectronicHeatCapacity(n)
  const cS = sommerfeldElectronicHeatCapacity(n, T)
  const kappaD = drudeThermalConductivity(n, tauS, T)
  const kappaS = sommerfeldThermalConductivity(n, tauS, T)
  const sigma = drudeConductivity(n, tauS)
  return {
    metal,
    tauS,
    kF,
    vF,
    TF,
    shift,
    shiftOverKF,
    visualShift: Math.min(raw, SCENE.maxVisualShift),
    visualClamped: raw > SCENE.maxVisualShift,
    driftSpeed: drudeDriftSpeed(tauS, p.fieldVm),
    conductivity: sigma,
    meanFreePathF: meanFreePath(vF, tauS),
    kappa: kappaS,
    lorenz: kappaS / (sigma * T),
    thermalShell: T / TF / 2,
    rows: [
      { id: 'c', drude: cD, sommerfeld: cS },
      { id: 'v2', drude: vth * vth, sommerfeld: vF * vF },
      { id: 'cv2', drude: cD * vth * vth, sommerfeld: cS * vF * vF },
      { id: 'ell', drude: meanFreePath(vth, tauS), sommerfeld: meanFreePath(vF, tauS) },
      { id: 'kappa', drude: kappaD, sommerfeld: kappaS },
      { id: 'L', drude: LORENZ_DRUDE, sommerfeld: LORENZ_SOMMERFELD }
    ]
  }
}

// ─── Superficie di Fermi di forma generica (§3.5.2, «La conducibilità come tensore») ───

export interface FermiGeometry {
  readonly shape: FermiShapeId
  readonly setup: FermiSurfaceSetup
  readonly contour: FermiContour
  /** Direzione del campo 𝓔 e della traslazione δk (opposta per gli elettroni), in radianti. */
  readonly fieldAngle: number
  readonly shiftAngle: number
  /** Raggio del cerchio con la stessa area occupata (unità k₀): scala di δk in scena. */
  readonly kEquivalent: number
  /** Semilato della finestra disegnata (unità k₀). */
  readonly window: number
  /** j per |𝓔| unitario, in unità σ₀; angolo fra j e 𝓔. */
  readonly current: readonly [number, number]
  readonly currentAngle: number
}

export function buildFermiGeometry(shape: FermiShapeId, g: GeometryParams): FermiGeometry {
  const setup = setupFermiSurface(shape, g.anisotropy, (g.axisAngleDeg * Math.PI) / 180, g.filling)
  const contour = fermiContour(setup)
  const fieldAngle = (g.fieldAngleDeg * Math.PI) / 180
  const kEquivalent = Math.sqrt(setup.occupiedArea / Math.PI)
  const window = shape === 'lattice' ? Math.PI : shape === 'ellipse' ? setup.dispersion.range : 1.45
  return {
    shape,
    setup,
    contour,
    fieldAngle,
    shiftAngle: fieldAngle + Math.PI,
    kEquivalent: shape === 'lattice' ? Math.min(kEquivalent, Math.PI * 0.8) : kEquivalent,
    window,
    current: currentForField(contour.sigma, fieldAngle),
    currentAngle: currentFieldAngle(contour.sigma, fieldAngle)
  }
}
