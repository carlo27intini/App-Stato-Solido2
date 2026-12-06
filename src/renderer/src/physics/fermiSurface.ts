/**
 * Superfici di Fermi di forma generica in 2D e tensore di conducibilità nel tempo di
 * rilassamento (dispense Riva, cap. 3, §3.5.2, «La conducibilità come tensore»):
 *   σ_αβ = (e²τ/4π³) ∫ v_α v_β (−∂f₀/∂E) d³k  →(T→0)  (e²τ/4π³ħ) ∮_{S_F} v_α v_β/|v| dS.
 * Qui in 2D (una sezione del problema, come nelle viste dell'app), con 2 spin:
 *   σ_αβ = (e²τ/2π²ħ) ∮ v_α v_β/|v| dl,  n = 2·A/(2π)² = A/2π²,
 * e lo si confronta con il valore di Drude σ₀ = ne²τ/m alla stessa densità.
 *
 * Unità ridotte: ħ = 1, k in unità di k₀, energie in ħ²k₀²/2m. Così gli elettroni liberi hanno
 * E = k² (m = 1/2, v = ∇E = 2k) e il rapporto vale
 *   σ_αβ/σ₀ = ∮ v_α v_β/|v| dl / (2A).
 * Per il reticolo quadrato k₀ = 1/a e la banda è E = 2(2 − cos k_x − cos k_y): vicino al fondo
 * E ≃ k², cioè la stessa massa degli elettroni liberi (t a² = ħ²/2m).
 */

export type FermiShape = 'sphere' | 'ellipse' | 'lattice'

export interface Dispersion2D {
  readonly shape: FermiShape
  energy(kx: number, ky: number): number
  /** Velocità di gruppo v = ∇_k E (con ħ = 1). */
  velocity(kx: number, ky: number): [number, number]
  /** Regione di spazio k da campionare: [−range, range]². */
  readonly range: number
}

/** Elettroni liberi: E = k². */
export function freeDispersion(): Dispersion2D {
  return {
    shape: 'sphere',
    energy: (kx, ky) => kx * kx + ky * ky,
    velocity: (kx, ky) => [2 * kx, 2 * ky],
    range: 1.6
  }
}

/**
 * Massa efficace anisotropa: E = (m/m₁) k₁² + (m/m₂) k₂², assi principali ruotati di θ.
 * anisotropy = m₂/m₁ con m₁m₂ = m² (stessa area a parità di energia: E_F resta 1).
 */
export function ellipseDispersion(anisotropy: number, angleRad: number): Dispersion2D {
  const a = Math.sqrt(anisotropy) // m/m₁
  const b = 1 / a // m/m₂
  const c = Math.cos(angleRad)
  const s = Math.sin(angleRad)
  const semiMax = Math.max(1 / Math.sqrt(a), 1 / Math.sqrt(b))
  return {
    shape: 'ellipse',
    energy: (kx, ky) => {
      const k1 = c * kx + s * ky
      const k2 = -s * kx + c * ky
      return a * k1 * k1 + b * k2 * k2
    },
    velocity: (kx, ky) => {
      const k1 = c * kx + s * ky
      const k2 = -s * kx + c * ky
      const v1 = 2 * a * k1
      const v2 = 2 * b * k2
      return [c * v1 - s * v2, s * v1 + c * v2]
    },
    range: 1.25 * semiMax + 0.2
  }
}

/** Reticolo quadrato a legami forti (passo a = 1): E = 2(2 − cos k_x − cos k_y), banda [0, 8]. */
export function latticeDispersion(): Dispersion2D {
  return {
    shape: 'lattice',
    energy: (kx, ky) => 2 * (2 - Math.cos(kx) - Math.cos(ky)),
    velocity: (kx, ky) => [2 * Math.sin(kx), 2 * Math.sin(ky)],
    range: Math.PI
  }
}

let sortedLatticeEnergies: Float64Array | null = null
const LATTICE_SAMPLES = 360

/**
 * Livello di Fermi del reticolo quadrato con ν elettroni per sito (0 < ν < 2, spin compreso):
 * gli stati occupati coprono la frazione ν/2 della zona di Brillouin.
 */
export function latticeFermiLevel(filling: number): number {
  if (!sortedLatticeEnergies) {
    const n = LATTICE_SAMPLES
    const out = new Float64Array(n * n)
    const d = latticeDispersion()
    for (let i = 0; i < n; i++) {
      const kx = -Math.PI + ((i + 0.5) / n) * 2 * Math.PI
      for (let j = 0; j < n; j++) {
        const ky = -Math.PI + ((j + 0.5) / n) * 2 * Math.PI
        out[i * n + j] = d.energy(kx, ky)
      }
    }
    out.sort()
    sortedLatticeEnergies = out
  }
  const arr = sortedLatticeEnergies
  const frac = Math.min(0.999, Math.max(0.001, filling / 2))
  const pos = frac * (arr.length - 1)
  const i = Math.floor(pos)
  return arr[i] + (arr[Math.min(arr.length - 1, i + 1)] - arr[i]) * (pos - i)
}

export interface FermiSurfaceSetup {
  readonly dispersion: Dispersion2D
  readonly fermiEnergy: number
  /** Area occupata nello spazio k (unità k₀²). */
  readonly occupiedArea: number
}

export function setupFermiSurface(shape: FermiShape, anisotropy: number, angleRad: number, filling: number): FermiSurfaceSetup {
  if (shape === 'ellipse') return { dispersion: ellipseDispersion(anisotropy, angleRad), fermiEnergy: 1, occupiedArea: Math.PI }
  if (shape === 'lattice') {
    return { dispersion: latticeDispersion(), fermiEnergy: latticeFermiLevel(filling), occupiedArea: (filling / 2) * 4 * Math.PI * Math.PI }
  }
  return { dispersion: freeDispersion(), fermiEnergy: 1, occupiedArea: Math.PI }
}

export interface FermiContour {
  /** Segmenti [x₀, y₀, x₁, y₁] consecutivi. */
  readonly segments: Float64Array
  /** σ/σ₀ come [xx, xy, yy]. */
  readonly sigma: readonly [number, number, number]
  /** Lunghezza totale della superficie (in 2D una curva). */
  readonly length: number
}

/**
 * Curva E(k) = E_F con i quadrati che marciano (marching squares) su una griglia n×n,
 * e integrale di contorno ∮ v_α v_β/|v| dl, normalizzato a σ₀ = ne²τ/m.
 */
export function fermiContour(setup: FermiSurfaceSetup, n = 220): FermiContour {
  const { dispersion: d, fermiEnergy: ef, occupiedArea } = setup
  const R = d.range
  const h = (2 * R) / n
  const phi = new Float64Array((n + 1) * (n + 1))
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j <= n; j++) phi[i * (n + 1) + j] = d.energy(-R + i * h, -R + j * h) - ef
  }
  const segs: number[] = []
  let sxx = 0
  let sxy = 0
  let syy = 0
  let length = 0
  const interp = (x0: number, y0: number, p0: number, x1: number, y1: number, p1: number): [number, number] => {
    const t = p0 / (p0 - p1)
    return [x0 + t * (x1 - x0), y0 + t * (y1 - y0)]
  }
  const addSegment = (a: [number, number], b: [number, number]): void => {
    segs.push(a[0], a[1], b[0], b[1])
    const len = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (len === 0) return
    const [vx, vy] = d.velocity((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    const v = Math.hypot(vx, vy)
    if (v < 1e-12) return
    sxx += ((vx * vx) / v) * len
    sxy += ((vx * vy) / v) * len
    syy += ((vy * vy) / v) * len
    length += len
  }
  for (let i = 0; i < n; i++) {
    const x0 = -R + i * h
    const x1 = x0 + h
    for (let j = 0; j < n; j++) {
      const y0 = -R + j * h
      const y1 = y0 + h
      const p00 = phi[i * (n + 1) + j]
      const p10 = phi[(i + 1) * (n + 1) + j]
      const p11 = phi[(i + 1) * (n + 1) + j + 1]
      const p01 = phi[i * (n + 1) + j + 1]
      const idx = (p00 < 0 ? 1 : 0) | (p10 < 0 ? 2 : 0) | (p11 < 0 ? 4 : 0) | (p01 < 0 ? 8 : 0)
      if (idx === 0 || idx === 15) continue
      // punti sui lati: in basso (00–10), a destra (10–11), in alto (01–11), a sinistra (00–01)
      const bottom = (): [number, number] => interp(x0, y0, p00, x1, y0, p10)
      const right = (): [number, number] => interp(x1, y0, p10, x1, y1, p11)
      const top = (): [number, number] => interp(x0, y1, p01, x1, y1, p11)
      const left = (): [number, number] => interp(x0, y0, p00, x0, y1, p01)
      switch (idx) {
        case 1:
        case 14:
          addSegment(left(), bottom())
          break
        case 2:
        case 13:
          addSegment(bottom(), right())
          break
        case 3:
        case 12:
          addSegment(left(), right())
          break
        case 4:
        case 11:
          addSegment(right(), top())
          break
        case 6:
        case 9:
          addSegment(bottom(), top())
          break
        case 7:
        case 8:
          addSegment(left(), top())
          break
        case 5:
        case 10: {
          // punto di sella: decide il valore al centro della cella
          const center = (p00 + p10 + p11 + p01) / 4
          const centerInside = center < 0
          if ((idx === 5) === centerInside) {
            addSegment(left(), top())
            addSegment(bottom(), right())
          } else {
            addSegment(left(), bottom())
            addSegment(right(), top())
          }
          break
        }
      }
    }
  }
  const norm = 2 * occupiedArea
  return { segments: Float64Array.from(segs), sigma: [sxx / norm, sxy / norm, syy / norm], length }
}

/** Densità di corrente j = σ·ê per un campo unitario lungo ê = (cos φ, sin φ), in unità σ₀|𝓔|. */
export function currentForField(sigma: readonly [number, number, number], fieldAngleRad: number): [number, number] {
  const ex = Math.cos(fieldAngleRad)
  const ey = Math.sin(fieldAngleRad)
  return [sigma[0] * ex + sigma[1] * ey, sigma[1] * ex + sigma[2] * ey]
}

/** Conducibilità longitudinale ê·σ·ê (rapporto con σ₀). */
export function longitudinalConductivity(sigma: readonly [number, number, number], fieldAngleRad: number): number {
  const [jx, jy] = currentForField(sigma, fieldAngleRad)
  return jx * Math.cos(fieldAngleRad) + jy * Math.sin(fieldAngleRad)
}

/** Angolo fra j e 𝓔, in radianti con segno (positivo se j è ruotata in senso antiorario). */
export function currentFieldAngle(sigma: readonly [number, number, number], fieldAngleRad: number): number {
  const [jx, jy] = currentForField(sigma, fieldAngleRad)
  if (Math.hypot(jx, jy) < 1e-12) return 0
  let d = Math.atan2(jy, jx) - fieldAngleRad
  while (d > Math.PI) d -= 2 * Math.PI
  while (d < -Math.PI) d += 2 * Math.PI
  return d
}
