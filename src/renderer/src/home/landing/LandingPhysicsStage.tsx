/**
 * Motore Canvas 2D dello stage sticky nella pagina di presentazione scorrevole.
 *
 * Disegna dal vivo la scena fisica corrispondente a ciascuno dei 7 capitoli
 * nel percorso (Cristallografia → Reticolo reciproco → Trasporto → Bloch →
 * Bande → Semiconduttori → Fononi), guidata sia dal tempo sia dal progresso
 * continuo dello scorrimento `progress ∈ [0, 1]` nel capitolo attivo.
 * Tutte le curve fisiche sono calcolate da physics/ e home/curves.ts; tutti i
 * colori provengono esclusivamente da ui/theme.ts.
 */
import { useRef, type JSX } from 'react'
import {
  diatomicDispersionCurve,
  fermiDirac,
  monatomicZoneEdge,
  nearlyFreeBands,
  zonePath1D
} from '../../physics'
import { DERIVED_TONES, QUANTITIES, SPECIES, TOKENS } from '../../ui/theme'
import { drawMathText, sansFont, useCanvasDraw, withAlpha, type CanvasSize } from '../../viz/canvas'
import { drawArrow } from '../../viz/plot'
import { siPowderPeaks } from '../curves'
import type { LandingChapterId } from './landingStrings'

interface LandingPhysicsStageProps {
  readonly chapterId: LandingChapterId
  readonly progress: number
  readonly reducedMotion: boolean
}

type V3 = readonly [number, number, number]

// Cache delle curve pesanti calcolate una sola volta
let cachedSiPeaks: ReturnType<typeof siPowderPeaks> | null = null
function getSiPeaks(): ReturnType<typeof siPowderPeaks> {
  if (!cachedSiPeaks) cachedSiPeaks = siPowderPeaks()
  return cachedSiPeaks
}

interface CachedDiatomic {
  readonly kNorm: Float64Array
  readonly acoustic: Float64Array
  readonly optical: Float64Array
  readonly maxW: number
}
let cachedDiatomic: CachedDiatomic | null = null
function getDiatomic(): CachedDiatomic {
  if (cachedDiatomic) return cachedDiatomic
  const a = 5.64
  const kb = monatomicZoneEdge(a)
  const curve = diatomicDispersionCurve(
    { a, massHeavyAmu: 35.5, massLightAmu: 23, springC: 10 },
    -kb,
    kb,
    121
  )
  const n = curve.acousticFreqThz.length
  const kNorm = new Float64Array(n)
  let maxW = 1
  for (let i = 0; i < n; i++) {
    kNorm[i] = i / (n - 1)
    if (curve.opticalFreqThz[i] > maxW) maxW = curve.opticalFreqThz[i]
  }
  cachedDiatomic = {
    kNorm,
    acoustic: curve.acousticFreqThz,
    optical: curve.opticalFreqThz,
    maxW
  }
  return cachedDiatomic
}

// Bande precalcolate a due estremi (V_G = 0 e V_G = -2.0 eV) per interpolazione live a 60 fps
interface CachedGapSweep {
  readonly kNorm: Float64Array
  readonly free: readonly Float64Array[]
  readonly open: readonly Float64Array[]
  readonly eMin: number
  readonly eMax: number
}
let cachedGapSweep: CachedGapSweep | null = null
function getGapSweep(): CachedGapSweep {
  if (cachedGapSweep) return cachedGapSweep
  const a = 3.0
  const path = zonePath1D(a, 121)
  const freeBs = nearlyFreeBands({ a, fourier: [0, 0] }, path, { planeWaves: 9, bands: 3 })
  const openBs = nearlyFreeBands({ a, fourier: [-2.0, -0.5] }, path, { planeWaves: 9, bands: 3 })
  const n = path.points.length
  const maxD = path.distance[n - 1] || 1
  const kNorm = new Float64Array(n)
  for (let i = 0; i < n; i++) kNorm[i] = path.distance[i] / maxD
  let eMin = Infinity
  let eMax = -Infinity
  for (const band of [...freeBs.energies, ...openBs.energies]) {
    for (let i = 0; i < band.length; i++) {
      if (band[i] < eMin) eMin = band[i]
      if (band[i] > eMax) eMax = band[i]
    }
  }
  const pad = (eMax - eMin) * 0.08
  cachedGapSweep = {
    kNorm,
    free: freeBs.energies,
    open: openBs.energies,
    eMin: eMin - pad,
    eMax: eMax + pad
  }
  return cachedGapSweep
}

function easeOutCubic(x: number): number {
  const inv = 1 - Math.max(0, Math.min(1, x))
  return 1 - inv * inv * inv
}

function renderChapter(
  ctx: CanvasRenderingContext2D,
  chapterId: LandingChapterId,
  size: CanvasSize,
  p: number,
  t: number,
  reducedMotion: boolean
): void {
  switch (chapterId) {
    case 'crystallography':
      drawCrystalScene(ctx, size, p, t, reducedMotion)
      break
    case 'reciprocal-diffraction':
      drawReciprocalScene(ctx, size, p, t, reducedMotion)
      break
    case 'transport':
      drawTransportScene(ctx, size, p, t, reducedMotion)
      break
    case 'bloch':
      drawBlochScene(ctx, size, p, t, reducedMotion)
      break
    case 'bands':
      drawBandsScene(ctx, size, p, t, reducedMotion)
      break
    case 'semiconductors':
      drawSemiconductorsScene(ctx, size, p)
      break
    case 'phonons':
      drawPhononsScene(ctx, size, p, t, reducedMotion)
      break
  }
}

export function LandingPhysicsStage({
  chapterId,
  progress,
  reducedMotion
}: LandingPhysicsStageProps): JSX.Element {
  const timeRef = useRef(0)
  const smoothProgressRef = useRef(Math.max(0, Math.min(1, progress)))
  const curChapterRef = useRef<LandingChapterId>(chapterId)
  const prevChapterRef = useRef<LandingChapterId | null>(null)
  const prevProgressRef = useRef(smoothProgressRef.current)
  const fadeRef = useRef(1)

  const canvasRef = useCanvasDraw((ctx, size, dt) => {
    const { w, h } = size
    if (w <= 0 || h <= 0) return false

    if (curChapterRef.current !== chapterId) {
      if (reducedMotion) {
        prevChapterRef.current = null
        fadeRef.current = 1
      } else {
        prevChapterRef.current = curChapterRef.current
        prevProgressRef.current = smoothProgressRef.current
        fadeRef.current = 0
      }
      curChapterRef.current = chapterId
      smoothProgressRef.current = Math.max(0, Math.min(1, progress))
    }

    if (!reducedMotion) {
      timeRef.current += dt
    }
    const t = reducedMotion ? 0 : timeRef.current
    const targetP = Math.max(0, Math.min(1, progress))

    if (reducedMotion) {
      smoothProgressRef.current = targetP
      fadeRef.current = 1
    } else {
      const follow = 1 - Math.exp(-9 * Math.min(0.05, dt))
      smoothProgressRef.current += (targetP - smoothProgressRef.current) * follow
      if (fadeRef.current < 1) {
        fadeRef.current = Math.min(1, fadeRef.current + dt / 0.36)
      }
    }

    drawSubtleGrid(ctx, w, h)

    const alpha = easeOutCubic(fadeRef.current)
    if (prevChapterRef.current && fadeRef.current < 1) {
      ctx.save()
      ctx.globalAlpha = 1 - alpha
      renderChapter(ctx, prevChapterRef.current, size, prevProgressRef.current, t, reducedMotion)
      ctx.restore()
    }

    ctx.save()
    ctx.globalAlpha = alpha
    renderChapter(ctx, chapterId, size, smoothProgressRef.current, t, reducedMotion)
    ctx.restore()

    const settling = !reducedMotion && (fadeRef.current < 1 || Math.abs(targetP - smoothProgressRef.current) > 5e-4)
    return !reducedMotion && (chapterId !== 'semiconductors' || settling)
  })

  return <canvas ref={canvasRef} className="landing-stage-canvas" aria-hidden="true" />
}

function drawSubtleGrid(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.save()
  ctx.strokeStyle = withAlpha(TOKENS.line, 0.34)
  ctx.lineWidth = 1
  const step = Math.max(36, Math.round(w / 11))
  for (let x = step; x < w; x += step) {
    ctx.beginPath()
    ctx.moveTo(x + 0.5, 0)
    ctx.lineTo(x + 0.5, h)
    ctx.stroke()
  }
  for (let y = step; y < h; y += step) {
    ctx.beginPath()
    ctx.moveTo(0, y + 0.5)
    ctx.lineTo(w, y + 0.5)
    ctx.stroke()
  }
  ctx.restore()
}

/* ============================================================================
 * 01 · Cristallografia: cubo FCC 3D rotante con vettori a₁, a₂, a₃ e piano (111)
 * ============================================================================ */
const CUBE_EDGES: readonly [V3, V3][] = (() => {
  const out: [V3, V3][] = []
  const c: V3[] = []
  for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) c.push([x, y, z])
  for (let i = 0; i < c.length; i++) {
    for (let j = i + 1; j < c.length; j++) {
      const d =
        Math.abs(c[i][0] - c[j][0]) +
        Math.abs(c[i][1] - c[j][1]) +
        Math.abs(c[i][2] - c[j][2])
      if (d === 1) out.push([c[i], c[j]])
    }
  }
  return out
})()

const FCC_ATOMS: readonly { v: V3; isFace: boolean }[] = (() => {
  const list: { v: V3; isFace: boolean }[] = []
  for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) list.push({ v: [x, y, z], isFace: false })
  const faces: V3[] = [
    [0.5, 0.5, 0],
    [0.5, 0.5, 1],
    [0.5, 0, 0.5],
    [0.5, 1, 0.5],
    [0, 0.5, 0.5],
    [1, 0.5, 0.5]
  ]
  for (const v of faces) list.push({ v, isFace: true })
  return list
})()

function drawCrystalScene(
  ctx: CanvasRenderingContext2D,
  size: CanvasSize,
  p: number,
  t: number,
  reduced: boolean
): void {
  const { w, h } = size
  const az = ((22 + p * 68) * Math.PI) / 180 + (reduced ? 0 : t * 0.22)
  const el = ((22 + Math.sin(p * Math.PI) * 8) * Math.PI) / 180
  const scale = Math.min(w * 0.42, h * 0.52)
  const cx = w * 0.5
  const cy = h * 0.52

  const rot = (v: V3): [number, number, number] => {
    const x = v[0] - 0.5
    const y = v[1] - 0.5
    const z = v[2] - 0.5
    return [x * Math.cos(az) - y * Math.sin(az), x * Math.sin(az) + y * Math.cos(az), z]
  }
  const proj = (v: V3): [number, number] => {
    const [xr, yr, z] = rot(v)
    return [cx + scale * xr, cy - scale * (z * Math.cos(el) - yr * Math.sin(el))]
  }
  const depth = (v: V3): number => {
    const [, yr, z] = rot(v)
    return yr * Math.cos(el) - z * Math.sin(el)
  }

  let maxD = -Infinity
  for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) maxD = Math.max(maxD, depth([x, y, z]))
  const isFar = (v: V3): boolean => Math.abs(depth(v) - maxD) < 1e-6

  // Piano di Miller (111): triangolo (1,0,0)-(0,1,0)-(0,0,1)
  const m1 = proj([1, 0, 0])
  const m2 = proj([0, 1, 0])
  const m3 = proj([0, 0, 1])
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(m1[0], m1[1])
  ctx.lineTo(m2[0], m2[1])
  ctx.lineTo(m3[0], m3[1])
  ctx.closePath()
  ctx.fillStyle = withAlpha(QUANTITIES.hkl.color, 0.14)
  ctx.fill()
  ctx.strokeStyle = withAlpha(QUANTITIES.hkl.color, 0.72)
  ctx.lineWidth = 1.5
  ctx.stroke()

  // Spigoli del cubo
  ctx.lineWidth = 1.35
  for (const [a, b] of CUBE_EDGES) {
    const back = isFar(a) || isFar(b)
    ctx.strokeStyle = back ? withAlpha(QUANTITIES.a.color, 0.35) : withAlpha(QUANTITIES.a.color, 0.85)
    ctx.setLineDash(back ? [4, 4] : [])
    const pa = proj(a)
    const pb = proj(b)
    ctx.beginPath()
    ctx.moveTo(pa[0], pa[1])
    ctx.lineTo(pb[0], pb[1])
    ctx.stroke()
  }
  ctx.setLineDash([])

  // Vettori di base a_1, a_2, a_3 dall'origine (0,0,0)
  const o = proj([0, 0, 0])
  for (const [vec, label] of [
    [[1, 0, 0] as V3, 'a_1'],
    [[0, 1, 0] as V3, 'a_2'],
    [[0, 0, 1] as V3, 'a_3']
  ] as const) {
    const end = proj(vec)
    drawArrow(ctx, o[0], o[1], end[0], end[1], {
      color: QUANTITIES.a.color,
      width: 2.1,
      head: 7
    })
    drawMathText(ctx, label, end[0] + (end[0] >= o[0] ? 10 : -12), end[1] + (end[1] >= o[1] ? 13 : -6), {
      color: QUANTITIES.a.color,
      size: 13,
      align: 'center'
    })
  }

  // Atomi ordinati per profondità
  const sorted = [...FCC_ATOMS].sort((a, b) => depth(b.v) - depth(a.v))
  for (const at of sorted) {
    const [x, y] = proj(at.v)
    const r = at.isFace ? 7.5 : 8.5
    ctx.fillStyle = at.isFace ? SPECIES.A.fill : SPECIES.same.fill
    ctx.strokeStyle = at.isFace ? SPECIES.A.stroke : SPECIES.same.stroke
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.arc(x, y, r, 0, 2 * Math.PI)
    ctx.fill()
    ctx.stroke()
  }

  // Etichetta del piano (111)
  const midX = (m1[0] + m2[0] + m3[0]) / 3
  const midY = (m1[1] + m2[1] + m3[1]) / 3
  drawMathText(ctx, '(111)', midX, midY + 4, {
    color: QUANTITIES.hkl.color,
    size: 13,
    align: 'center',
    italic: false,
    backdrop: withAlpha(TOKENS.panel, 0.85)
  })
  ctx.restore()
}

/* ============================================================================
 * 02 · Reticolo reciproco: sfera di Ewald 2D (sopra) + diffrattogramma Si (sotto)
 * ============================================================================ */
function drawReciprocalScene(
  ctx: CanvasRenderingContext2D,
  size: CanvasSize,
  p: number,
  t: number,
  reduced: boolean
): void {
  const { w, h } = size
  const padX = Math.max(24, w * 0.065)
  const splitY = Math.round(h * 0.56)

  ctx.save()
  // ---------- Parte superiore: Sfera di Ewald 2D ----------
  const cx = w * 0.5
  const cy = splitY * 0.52
  const spacing = Math.min(w * 0.082, splitY * 0.22)
  const ewaldR = spacing * 1.48
  const rotAngle = -0.35 + p * 0.9 + (reduced ? 0 : Math.sin(t * 0.65) * 0.16)

  // Centro della sfera di Ewald (spostato di -k dall'origine O del reticolo reciproco)
  const originX = cx + spacing * 0.6
  const originY = cy
  const kCenterX = originX - ewaldR * Math.cos(rotAngle)
  const kCenterY = originY - ewaldR * Math.sin(rotAngle)

  // Cerchio di Ewald
  ctx.strokeStyle = withAlpha(QUANTITIES.k.color, 0.72)
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.arc(kCenterX, kCenterY, ewaldR, 0, 2 * Math.PI)
  ctx.stroke()

  // Vettore incidente k
  drawArrow(ctx, kCenterX, kCenterY, originX, originY, {
    color: QUANTITIES.k.color,
    width: 2,
    head: 7
  })
  drawMathText(ctx, 'k', (kCenterX + originX) / 2, (kCenterY + originY) / 2 - 8, {
    color: QUANTITIES.k.color,
    size: 12,
    align: 'center'
  })

  // Nodi del reticolo reciproco G
  let hitNode: { x: number; y: number } | null = null
  let bestErr = 6.5
  for (let gx = -4; gx <= 2; gx++) {
    for (let gy = -2; gy <= 2; gy++) {
      const nx = originX + gx * spacing
      const ny = originY + gy * spacing
      if (nx < padX || nx > w - padX || ny < 18 || ny > splitY - 12) continue
      const distToCenter = Math.hypot(nx - kCenterX, ny - kCenterY)
      const err = Math.abs(distToCenter - ewaldR)
      const isOrigin = gx === 0 && gy === 0
      const onSphere = !isOrigin && err < 6.5
      if (onSphere && err < bestErr) {
        bestErr = err
        hitNode = { x: nx, y: ny }
      }
      ctx.fillStyle = isOrigin
        ? TOKENS.text
        : onSphere
          ? QUANTITIES.SG.color
          : withAlpha(DERIVED_TONES.reciprocal.color, 0.65)
      ctx.beginPath()
      ctx.arc(nx, ny, isOrigin ? 4 : onSphere ? 4.8 : 2.8, 0, 2 * Math.PI)
      ctx.fill()
    }
  }

  // Se un nodo tocca la sfera di Ewald, disegna k' e G
  if (hitNode) {
    drawArrow(ctx, kCenterX, kCenterY, hitNode.x, hitNode.y, {
      color: DERIVED_TONES.kPrime.color,
      width: 1.8,
      head: 7
    })
    drawArrow(ctx, originX, originY, hitNode.x, hitNode.y, {
      color: QUANTITIES.SG.color,
      width: 1.8,
      head: 7
    })
    drawMathText(ctx, 'G', (originX + hitNode.x) / 2 + 8, (originY + hitNode.y) / 2 - 6, {
      color: QUANTITIES.SG.color,
      size: 12,
      align: 'left'
    })
  }

  // ---------- Parte inferiore: Diffrattogramma di polvere del Si ----------
  const baseY = h - 28
  const topPlotY = splitY + 18
  const plotH = Math.max(40, baseY - topPlotY)
  const plotW = w - 2 * padX

  ctx.strokeStyle = TOKENS.line
  ctx.beginPath()
  ctx.moveTo(padX, splitY + 0.5)
  ctx.lineTo(w - padX, splitY + 0.5)
  ctx.stroke()

  ctx.strokeStyle = TOKENS.lineStrong
  ctx.beginPath()
  ctx.moveTo(padX, baseY + 0.5)
  ctx.lineTo(w - padX, baseY + 0.5)
  ctx.stroke()

  const peaks = getSiPeaks().filter((pk) => pk.state === 'observed')
  const tMin = 20
  const tMax = 140
  const maxI = Math.max(...peaks.map((pk) => pk.intensity), 1)
  const nPts = 220
  const sigma = 0.65

  ctx.strokeStyle = QUANTITIES.SG.color
  ctx.lineWidth = 1.9
  ctx.beginPath()
  for (let i = 0; i < nPts; i++) {
    const frac = i / (nPts - 1)
    const twoTheta = tMin + frac * (tMax - tMin)
    let yVal = 0
    for (const pk of peaks) {
      const d = (twoTheta - pk.twoThetaDeg) / sigma
      if (Math.abs(d) < 4) yVal += (pk.intensity / maxI) * Math.exp(-0.5 * d * d)
    }
    const x = padX + frac * plotW
    const y = baseY - Math.min(1, yVal) * plotH
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()

  // Etichette indici (hkl) principali del Si
  const labeled = new Set(['111', '220', '311', '400', '511/333'])
  for (const pk of peaks) {
    if (!labeled.has(pk.label)) continue
    const frac = (pk.twoThetaDeg - tMin) / (tMax - tMin)
    const x = padX + frac * plotW
    drawMathText(ctx, pk.label === '511/333' ? '511' : pk.label, x, baseY + 14, {
      color: TOKENS.muted,
      size: 10.5,
      align: 'center',
      italic: false
    })
  }
  ctx.restore()
}

/* ============================================================================
 * 03 · Modelli di trasporto: Fermi–Dirac f(E, T) + sfera di Fermi traslata δk
 * ============================================================================ */
function drawTransportScene(
  ctx: CanvasRenderingContext2D,
  size: CanvasSize,
  p: number,
  t: number,
  reduced: boolean
): void {
  const { w, h } = size
  const padX = Math.max(24, w * 0.065)
  const splitY = Math.round(h * 0.52)
  const plotW = w - 2 * padX

  ctx.save()
  // ---------- Parte superiore: Fermi-Dirac f(E) con T variabile allo scroll ----------
  const topY0 = 28
  const topY1 = splitY - 22
  const topH = Math.max(40, topY1 - topY0)

  ctx.strokeStyle = TOKENS.lineStrong
  ctx.beginPath()
  ctx.moveTo(padX, topY1 + 0.5)
  ctx.lineTo(w - padX, topY1 + 0.5)
  ctx.stroke()

  // Linea verticale E_F
  const efX = padX + plotW * 0.5
  ctx.strokeStyle = withAlpha(QUANTITIES.EF.color, 0.45)
  ctx.setLineDash([3, 4])
  ctx.beginPath()
  ctx.moveTo(efX, topY0)
  ctx.lineTo(efX, topY1)
  ctx.stroke()
  ctx.setLineDash([])
  drawMathText(ctx, 'E_F', efX, splitY - 6, { color: QUANTITIES.EF.color, size: 11.5, align: 'center' })

  // Curva T = 0 (gradino netto)
  ctx.strokeStyle = withAlpha(DERIVED_TONES.realPartWave.color, 0.65)
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(padX, topY0)
  ctx.lineTo(efX, topY0)
  ctx.lineTo(efX, topY1)
  ctx.lineTo(w - padX, topY1)
  ctx.stroke()

  // Curva T > 0 (varia con p e dolcemente col tempo)
  const kT = 0.04 + p * 0.16 + (reduced ? 0 : 0.025 * Math.sin(t * 1.1))
  ctx.strokeStyle = QUANTITIES.EF.color
  ctx.lineWidth = 2.2
  ctx.beginPath()
  const n = 140
  for (let i = 0; i < n; i++) {
    const frac = i / (n - 1)
    const energy = frac * 2.0
    const occ = fermiDirac(energy, 1.0, kT)
    const x = padX + frac * plotW
    const y = topY1 - occ * topH
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()

  drawMathText(ctx, 'f(E)', padX + 4, topY0 + 12, { color: QUANTITIES.EF.color, size: 12, align: 'left' })

  // ---------- Parte inferiore: Sfera di Fermi 2D traslata di δk ----------
  ctx.strokeStyle = TOKENS.line
  ctx.beginPath()
  ctx.moveTo(padX, splitY + 0.5)
  ctx.lineTo(w - padX, splitY + 0.5)
  ctx.stroke()

  const cx = w * 0.5
  const cy = splitY + (h - splitY) * 0.54
  const R = Math.min(w * 0.16, (h - splitY) * 0.34)
  const shift = R * (0.18 + 0.24 * p + (reduced ? 0 : 0.06 * Math.sin(t * 1.3)))

  // Assi k_x, k_y
  ctx.strokeStyle = withAlpha(TOKENS.lineStrong, 0.65)
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(cx - R * 1.85, cy + 0.5)
  ctx.lineTo(cx + R * 1.85, cy + 0.5)
  ctx.moveTo(cx + 0.5, cy - R * 1.25)
  ctx.lineTo(cx + 0.5, cy + R * 1.25)
  ctx.stroke()

  // Sfera a riposo (tratteggiata)
  ctx.strokeStyle = withAlpha(TOKENS.muted, 0.65)
  ctx.setLineDash([4, 4])
  ctx.lineWidth = 1.3
  ctx.beginPath()
  ctx.arc(cx, cy, R, 0, 2 * Math.PI)
  ctx.stroke()
  ctx.setLineDash([])

  // Sfera traslata (stati occupati sotto campo 𝓔)
  ctx.fillStyle = withAlpha(QUANTITIES.sigma.color, 0.14)
  ctx.strokeStyle = QUANTITIES.sigma.color
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(cx + shift, cy, R, 0, 2 * Math.PI)
  ctx.fill()
  ctx.stroke()

  // Freccia spostamento δk e campo 𝓔
  drawArrow(ctx, cx, cy, cx + shift, cy, { color: QUANTITIES.sigma.color, width: 2, head: 6 })
  drawMathText(ctx, 'δk', cx + shift / 2, cy - 8, { color: QUANTITIES.sigma.color, size: 11.5, align: 'center' })

  const fieldY = cy - R * 0.95
  drawArrow(ctx, cx + R * 1.65, fieldY, cx + R * 1.05, fieldY, {
    color: QUANTITIES.Efield.color,
    width: 1.8,
    head: 6
  })
  drawMathText(ctx, '𝓔', cx + R * 1.35, fieldY - 8, { color: QUANTITIES.Efield.color, size: 12.5, align: 'center' })
  ctx.restore()
}

/* ============================================================================
 * 04 · Teorema di Bloch: catena ionica, u_k(x), Re ψ_k(x) e fasori e^{ikna}
 * ============================================================================ */
function drawBlochScene(
  ctx: CanvasRenderingContext2D,
  size: CanvasSize,
  p: number,
  t: number,
  reduced: boolean
): void {
  const { w, h } = size
  const padX = Math.max(24, w * 0.065)
  const plotW = w - 2 * padX
  const nCells = 8
  const X = (cell: number): number => padX + (cell / nCells) * plotW

  const midY = h * 0.44
  const amp = Math.min(62, h * 0.22)
  const dialY = h * 0.8
  const dialR = Math.min(14, plotW / (nCells * 3.1))

  ctx.save()
  // Guide delle 8 celle
  ctx.strokeStyle = withAlpha(TOKENS.line, 0.7)
  ctx.lineWidth = 1
  for (let i = 0; i <= nCells; i++) {
    const cx = Math.round(X(i)) + 0.5
    ctx.beginPath()
    ctx.moveTo(cx, h * 0.12)
    ctx.lineTo(cx, dialY - dialR - 10)
    ctx.stroke()
  }

  // Asse zero
  ctx.strokeStyle = withAlpha(TOKENS.lineStrong, 0.7)
  ctx.beginPath()
  ctx.moveTo(padX, Math.round(midY) + 0.5)
  ctx.lineTo(w - padX, Math.round(midY) + 0.5)
  ctx.stroke()

  // Vettore d'onda k che varia leggermente con lo scroll (da 2π/8a a 4π/8a)
  const kCell = (2 * Math.PI) / 8 + p * ((2 * Math.PI) / 8)
  const phase = reduced ? 0 : t * 1.2
  const samples = 240
  const uOf = (c: number): number => (0.72 + 0.36 * Math.cos(2 * Math.PI * c)) * amp

  // Inviluppo ±|u_k(x)|
  ctx.beginPath()
  for (let i = 0; i <= samples; i++) {
    const c = (nCells * i) / samples
    const y = midY - uOf(c)
    if (i === 0) ctx.moveTo(X(c), y)
    else ctx.lineTo(X(c), y)
  }
  for (let i = samples; i >= 0; i--) {
    const c = (nCells * i) / samples
    ctx.lineTo(X(c), midY + uOf(c))
  }
  ctx.closePath()
  ctx.fillStyle = withAlpha(QUANTITIES.psi.color, 0.14)
  ctx.fill()

  ctx.strokeStyle = withAlpha(QUANTITIES.psi.color, 0.65)
  ctx.lineWidth = 1.2
  for (const sign of [-1, 1]) {
    ctx.beginPath()
    for (let i = 0; i <= samples; i++) {
      const c = (nCells * i) / samples
      const y = midY + sign * uOf(c)
      if (i === 0) ctx.moveTo(X(c), y)
      else ctx.lineTo(X(c), y)
    }
    ctx.stroke()
  }

  // Onda piana cos(kx - φ)
  ctx.strokeStyle = withAlpha(QUANTITIES.k.color, 0.8)
  ctx.lineWidth = 1.4
  ctx.setLineDash([5, 4])
  ctx.beginPath()
  for (let i = 0; i <= samples; i++) {
    const c = (nCells * i) / samples
    const y = midY - Math.cos(kCell * c - phase) * (amp * 0.72)
    if (i === 0) ctx.moveTo(X(c), y)
    else ctx.lineTo(X(c), y)
  }
  ctx.stroke()
  ctx.setLineDash([])

  // Re ψ_k(x)
  ctx.strokeStyle = DERIVED_TONES.realPartWave.color
  ctx.lineWidth = 2.3
  ctx.beginPath()
  for (let i = 0; i <= samples; i++) {
    const c = (nCells * i) / samples
    const y = midY - Math.cos(kCell * c - phase) * uOf(c)
    if (i === 0) ctx.moveTo(X(c), y)
    else ctx.lineTo(X(c), y)
  }
  ctx.stroke()

  // Fasori e^{ikna} su ogni ione
  for (let i = 0; i <= nCells; i++) {
    const ix = X(i)
    const ang = kCell * i - phase
    ctx.strokeStyle = withAlpha(TOKENS.lineStrong, 0.85)
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(ix, dialY, dialR, 0, 2 * Math.PI)
    ctx.stroke()

    ctx.strokeStyle = QUANTITIES.psi.color
    ctx.lineWidth = 1.8
    ctx.beginPath()
    ctx.moveTo(ix, dialY)
    ctx.lineTo(ix + Math.cos(ang) * (dialR - 2), dialY - Math.sin(ang) * (dialR - 2))
    ctx.stroke()

    ctx.fillStyle = QUANTITIES.a.color
    ctx.beginPath()
    ctx.arc(ix, dialY, 2.3, 0, 2 * Math.PI)
    ctx.fill()
  }

  drawMathText(ctx, 'e^{ikna}', padX, dialY + dialR + 16, { color: QUANTITIES.psi.color, size: 11.5, align: 'left' })
  drawMathText(ctx, '±|u_k(x)|', w - padX, h * 0.14, { color: QUANTITIES.psi.color, size: 12, align: 'right' })
  ctx.restore()
}

/* ============================================================================
 * 05 · Teoria delle bande: apertura live del gap E_g = 2|V_G| allo scroll
 * ============================================================================ */
function drawBandsScene(
  ctx: CanvasRenderingContext2D,
  size: CanvasSize,
  p: number,
  t: number,
  reduced: boolean
): void {
  const { w, h } = size
  const padX = Math.max(28, w * 0.08)
  const padTop = 34
  const padBot = 36
  const plotW = w - 2 * padX
  const plotH = Math.max(60, h - padTop - padBot)
  const baseY = h - padBot

  const sweep = getGapSweep()
  const mix = Math.max(0.08, Math.min(1, 0.15 + p * 0.85 + (reduced ? 0 : 0.04 * Math.sin(t * 1.1))))
  const eSpan = sweep.eMax - sweep.eMin || 1
  const yOf = (e: number): number => baseY - ((e - sweep.eMin) / eSpan) * plotH

  ctx.save()
  // Assi di zona
  ctx.strokeStyle = TOKENS.lineStrong
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(padX, baseY + 0.5)
  ctx.lineTo(w - padX, baseY + 0.5)
  ctx.stroke()

  ctx.setLineDash([3, 4])
  for (const [frac, lbl] of [
    [0, '−π/a'],
    [0.5, '0'],
    [1, 'π/a']
  ] as const) {
    const x = padX + frac * plotW
    ctx.strokeStyle = withAlpha(TOKENS.lineStrong, 0.65)
    ctx.beginPath()
    ctx.moveTo(x, padTop)
    ctx.lineTo(x, baseY)
    ctx.stroke()
    drawMathText(ctx, lbl, x, baseY + 18, { color: TOKENS.muted, size: 12, align: 'center' })
  }
  ctx.setLineDash([])

  // Reticolo vuoto (tratteggiato)
  ctx.strokeStyle = withAlpha(QUANTITIES.Ek.color, 0.35)
  ctx.lineWidth = 1.25
  ctx.setLineDash([4, 4])
  for (const freeBand of sweep.free) {
    ctx.beginPath()
    for (let i = 0; i < freeBand.length; i++) {
      const x = padX + sweep.kNorm[i] * plotW
      const y = yOf(freeBand[i])
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
  ctx.setLineDash([])

  // Fascia del primo gap al bordo di zona
  const eLow = sweep.free[0][0] + (sweep.open[0][0] - sweep.free[0][0]) * mix
  const eHigh = sweep.free[1][0] + (sweep.open[1][0] - sweep.free[1][0]) * mix
  const yLow = yOf(eLow)
  const yHigh = yOf(eHigh)
  ctx.fillStyle = withAlpha(QUANTITIES.VG.color, 0.1)
  ctx.fillRect(padX, yHigh, plotW, Math.max(2, yLow - yHigh))

  // Bande vere interpolate
  ctx.strokeStyle = QUANTITIES.E.color
  ctx.lineWidth = 2.4
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (let b = 0; b < sweep.open.length; b++) {
    ctx.beginPath()
    for (let i = 0; i < sweep.open[b].length; i++) {
      const e = sweep.free[b][i] + (sweep.open[b][i] - sweep.free[b][i]) * mix
      const x = padX + sweep.kNorm[i] * plotW
      const y = yOf(e)
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }

  // Quota del gap live
  const gapEv = Math.max(0, eHigh - eLow)
  const gx = w - padX - 10
  ctx.strokeStyle = QUANTITIES.VG.color
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.moveTo(gx, yHigh + 2)
  ctx.lineTo(gx, yLow - 2)
  ctx.stroke()
  drawMathText(ctx, `E_g = ${gapEv.toFixed(2).replace('.', ',')} eV`, gx - 8, (yHigh + yLow) / 2 + 4, {
    color: QUANTITIES.VG.color,
    size: 12.5,
    align: 'right',
    backdrop: withAlpha(TOKENS.panel, 0.85)
  })
  ctx.restore()
}

/* ============================================================================
 * 06 · Semiconduttori (in arrivo): bande E_c, E_v e livelli droganti E_d, E_a
 * ============================================================================ */
function drawSemiconductorsScene(ctx: CanvasRenderingContext2D, size: CanvasSize, _p: number): void {
  const { w, h } = size
  const padX = Math.max(32, w * 0.1)
  const plotW = w - 2 * padX
  const midX = w * 0.5
  const yCond = h * 0.3
  const yVal = h * 0.72
  const curv = Math.min(42, h * 0.13)

  ctx.save()
  ctx.globalAlpha *= 0.78

  // Riempimento banda di valenza
  ctx.fillStyle = withAlpha(QUANTITIES.E.color, 0.08)
  ctx.beginPath()
  ctx.moveTo(padX, h - 24)
  for (let x = padX; x <= w - padX; x += 3) {
    const u = (x - midX) / (plotW / 2)
    ctx.lineTo(x, yVal + curv * u * u)
  }
  ctx.lineTo(w - padX, h - 24)
  ctx.closePath()
  ctx.fill()

  // E_c (parabola rivolta verso l'alto) ed E_v (verso il basso)
  ctx.strokeStyle = QUANTITIES.E.color
  ctx.lineWidth = 2.2
  ctx.beginPath()
  for (let x = padX; x <= w - padX; x += 3) {
    const u = (x - midX) / (plotW / 2)
    const y = yCond - curv * u * u
    if (x === padX) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()

  ctx.beginPath()
  for (let x = padX; x <= w - padX; x += 3) {
    const u = (x - midX) / (plotW / 2)
    const y = yVal + curv * u * u
    if (x === padX) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()

  // Livello donatore E_d e accettore E_a nel gap
  const yD = yCond + (yVal - yCond) * 0.2
  const yA = yVal - (yVal - yCond) * 0.2
  ctx.setLineDash([5, 4])
  ctx.lineWidth = 1.4
  ctx.strokeStyle = QUANTITIES.EF.color
  ctx.beginPath()
  ctx.moveTo(padX + 26, yD)
  ctx.lineTo(w - padX - 26, yD)
  ctx.stroke()

  ctx.strokeStyle = QUANTITIES.VG.color
  ctx.beginPath()
  ctx.moveTo(padX + 26, yA)
  ctx.lineTo(w - padX - 26, yA)
  ctx.stroke()
  ctx.setLineDash([])

  // Portatori sui livelli
  for (const dx of [-0.32, -0.1, 0.12, 0.32]) {
    ctx.fillStyle = QUANTITIES.EF.color
    ctx.beginPath()
    ctx.arc(midX + dx * plotW, yD, 3.5, 0, 2 * Math.PI)
    ctx.fill()
  }
  for (const dx of [-0.22, 0, 0.22]) {
    ctx.strokeStyle = QUANTITIES.VG.color
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.arc(midX + dx * plotW, yA, 3.8, 0, 2 * Math.PI)
    ctx.stroke()
  }

  drawMathText(ctx, 'E_c', padX + 4, yCond - 10, { color: QUANTITIES.E.color, size: 13 })
  drawMathText(ctx, 'E_v', padX + 4, yVal + 20, { color: QUANTITIES.E.color, size: 13 })
  drawMathText(ctx, 'E_d', w - padX - 4, yD - 6, { color: QUANTITIES.EF.color, size: 12, align: 'right' })
  drawMathText(ctx, 'E_a', w - padX - 4, yA + 14, { color: QUANTITIES.VG.color, size: 12, align: 'right' })

  ctx.font = sansFont(11, 600)
  ctx.fillStyle = TOKENS.muted
  ctx.textAlign = 'center'
  ctx.fillText('CAPITOLO IN PREPARAZIONE', midX, (yCond + yVal) / 2 + 4)
  ctx.restore()
}

/* ============================================================================
 * 07 · Fononi: catena biatomica oscillante (sopra) + dispersione ω±(k) (sotto)
 * ============================================================================ */
function drawPhononsScene(
  ctx: CanvasRenderingContext2D,
  size: CanvasSize,
  p: number,
  t: number,
  reduced: boolean
): void {
  const { w, h } = size
  const padX = Math.max(26, w * 0.07)
  const splitY = Math.round(h * 0.42)
  const plotW = w - 2 * padX

  ctx.save()
  // ---------- Parte superiore: Catena biatomica M (blu) / m (rosa) ----------
  const chainY = splitY * 0.54
  const nAtoms = 11
  const dx = plotW / (nAtoms - 1)
  const opticalBlend = p // 0 = modo acustico (in fase), 1 = modo ottico (opposizione di fase)
  const omegaAnim = reduced ? 0.5 : t * 2.8
  const amp = Math.min(20, splitY * 0.16)

  // Linea di equilibrio
  ctx.strokeStyle = withAlpha(TOKENS.lineStrong, 0.55)
  ctx.setLineDash([3, 4])
  ctx.beginPath()
  ctx.moveTo(padX, chainY)
  ctx.lineTo(w - padX, chainY)
  ctx.stroke()
  ctx.setLineDash([])

  const pts: { x: number; y: number; heavy: boolean }[] = []
  for (let i = 0; i < nAtoms; i++) {
    const heavy = i % 2 === 0
    const xEq = padX + i * dx
    const kChain = (2 * Math.PI * 1.2) / nAtoms
    const ac = Math.sin(kChain * i - omegaAnim)
    const opt = (heavy ? 0.65 : -1.0) * Math.sin(kChain * i - omegaAnim)
    const u = ((1 - opticalBlend) * ac + opticalBlend * opt) * amp
    pts.push({ x: xEq, y: chainY - u, heavy })
  }

  // Molle tra atomi
  ctx.strokeStyle = withAlpha(TOKENS.muted, 0.6)
  ctx.lineWidth = 1.25
  for (let i = 0; i < pts.length - 1; i++) {
    ctx.beginPath()
    ctx.moveTo(pts[i].x, pts[i].y)
    ctx.lineTo(pts[i + 1].x, pts[i + 1].y)
    ctx.stroke()
  }

  // Sfere atomiche M e m
  for (const pt of pts) {
    ctx.fillStyle = pt.heavy ? QUANTITIES.M.color : QUANTITIES.m.color
    ctx.beginPath()
    ctx.arc(pt.x, pt.y, pt.heavy ? 6.5 : 4.6, 0, 2 * Math.PI)
    ctx.fill()
  }

  ctx.font = sansFont(10.5, 600)
  ctx.fillStyle = opticalBlend > 0.5 ? QUANTITIES.omegaOpt.color : QUANTITIES.omega.color
  ctx.textAlign = 'right'
  ctx.fillText(opticalBlend > 0.5 ? 'MODO OTTICO (OPPOSIZIONE DI FASE)' : 'MODO ACUSTICO (IN FASE)', w - padX, 22)

  // ---------- Parte inferiore: Dispersione biatomica ω₋(k) e ω₊(k) ----------
  ctx.strokeStyle = TOKENS.line
  ctx.beginPath()
  ctx.moveTo(padX, splitY + 0.5)
  ctx.lineTo(w - padX, splitY + 0.5)
  ctx.stroke()

  const topY = splitY + 20
  const baseY = h - 28
  const plotH = Math.max(50, baseY - topY)
  const dia = getDiatomic()
  const yOfW = (val: number): number => baseY - (val / (dia.maxW * 1.12)) * plotH

  ctx.strokeStyle = TOKENS.lineStrong
  ctx.beginPath()
  ctx.moveTo(padX, baseY + 0.5)
  ctx.lineTo(w - padX, baseY + 0.5)
  ctx.stroke()

  for (const [frac, lbl] of [
    [0, '−π/a'],
    [0.5, '0'],
    [1, 'π/a']
  ] as const) {
    const x = padX + frac * plotW
    drawMathText(ctx, lbl, x, baseY + 16, { color: TOKENS.muted, size: 11.5, align: 'center' })
  }

  // Fascia del gap fononico
  const yAcTop = yOfW(dia.acoustic[0])
  const yOptBot = yOfW(dia.optical[0])
  ctx.fillStyle = withAlpha(QUANTITIES.omegaOpt.color, 0.08)
  ctx.fillRect(padX, yOptBot, plotW, Math.max(2, yAcTop - yOptBot))

  // Ramo acustico ω₋
  ctx.strokeStyle = QUANTITIES.omega.color
  ctx.lineWidth = 2.2
  ctx.beginPath()
  for (let i = 0; i < dia.acoustic.length; i++) {
    const x = padX + dia.kNorm[i] * plotW
    const y = yOfW(dia.acoustic[i])
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()

  // Ramo ottico ω₊
  ctx.strokeStyle = QUANTITIES.omegaOpt.color
  ctx.beginPath()
  for (let i = 0; i < dia.optical.length; i++) {
    const x = padX + dia.kNorm[i] * plotW
    const y = yOfW(dia.optical[i])
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()

  // Sonda k sul ramo attivo
  const probeIdx = Math.round((0.5 + 0.34 * (reduced ? 0.5 : Math.sin(t * 0.7) * 0.5 + 0.5)) * (dia.kNorm.length - 1))
  const probeX = padX + dia.kNorm[probeIdx] * plotW
  const probeY = yOfW(opticalBlend > 0.5 ? dia.optical[probeIdx] : dia.acoustic[probeIdx])
  ctx.fillStyle = opticalBlend > 0.5 ? QUANTITIES.omegaOpt.color : QUANTITIES.omega.color
  ctx.beginPath()
  ctx.arc(probeX, probeY, 4.5, 0, 2 * Math.PI)
  ctx.fill()

  drawMathText(ctx, 'ω_+', padX + 6, yOfW(dia.optical[Math.floor(dia.optical.length / 2)]) + 14, {
    color: QUANTITIES.omegaOpt.color,
    size: 12
  })
  drawMathText(ctx, 'ω_−', padX + 6, yAcTop + 14, {
    color: QUANTITIES.omega.color,
    size: 12
  })
  ctx.restore()
}
