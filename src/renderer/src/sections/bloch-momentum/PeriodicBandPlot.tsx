/**
 * Vista 2 — «Bande nello schema periodico» su Canvas 2D con `viz/plot.ts`:
 * - bande E_n(k) (n = 1–3) ripetute periodicamente su 5 zone k ∈ [−5π/a, 5π/a];
 * - asse E fisso per (a, V_G, V_2G) (non cambia scala con k, n o m);
 * - prima zona di Brillouin ombreggiata, tacche sui bordi di zona (±1, ±3, ±5) in π/a;
 * - punti k e k + mG alla stessa energia uniti da una freccia orizzontale etichettata mG (colore `a`);
 * - sonda di velocità sul punto in k: tangente alla banda e valore v in 10⁵ m/s (colore `v`);
 * - strumento «Elettrone libero»: parabola E_k tratteggiata (tono `Ek`).
 */
import { memo, useRef, type JSX, type KeyboardEvent, type PointerEvent } from 'react'
import { freeElectronEnergy, type BandStructure } from '../../physics'
import { formatNumber } from '../../ui/format'
import { Smoothed, useReducedMotion } from '../../ui/motion'
import { quantityColor, TOKENS, type QuantityId } from '../../ui/theme'
import { drawMathText, placeProbeLabel, sansFont, useCanvasDraw, withAlpha, type RectBox } from '../../viz/canvas'
import {
  clipToFrame,
  drawArrow,
  drawAxes,
  drawCurve,
  drawMarker,
  frameX,
  frameY,
  invFrameX,
  standardFrame,
  type PlotFrame
} from '../../viz/plot'
import { strings as s } from './strings'

export interface PeriodicBandPlotProps {
  readonly zoneEdge: number
  readonly G1: number
  readonly bands: BandStructure
  readonly eRange: readonly [number, number]
  readonly k: number
  readonly kFrac: number
  readonly band: number
  readonly m: number
  readonly mShown: number
  readonly energy: number
  readonly velocity: number
  readonly slope: number
  readonly showFreeElectron: boolean
  readonly highlight: QuantityId | null
  readonly onPick: (kFrac: number, band: number, m: number) => void
  readonly onNudge: (dk: number, dBand: number) => void
}

const DIM = 0.25
const PAD = { l: 48, r: 16, t: 18, b: 42 } as const
const ZONE_SHIFTS = [-2, -1, 0, 1, 2] as const

function buildFrame(w: number, h: number, zoneEdge: number, eMin: number, eMax: number): PlotFrame {
  return standardFrame(
    w,
    h,
    { xMin: -5.18 * zoneEdge, xMax: 5.18 * zoneEdge, yMin: eMin, yMax: eMax },
    PAD
  )
}

function formatVelocityLabel(vMetersPerSec: number): string {
  const scaled = vMetersPerSec / 1e5
  if (Math.abs(scaled) < 0.005) return `${s.scene.velocityPrefix} 0`
  return `${s.scene.velocityPrefix} ${formatNumber(scaled, 2)}·10^{5} m/s`
}

function formatArrowLabel(m: number): string {
  if (m === 1) return '+G'
  if (m === -1) return '−G'
  return m > 0 ? `+${m}G` : `−${Math.abs(m)}G`
}

export const PeriodicBandPlot = memo(function PeriodicBandPlot(props: PeriodicBandPlotProps): JSX.Element {
  const reduced = useReducedMotion()
  const animRef = useRef<{ eMin: Smoothed; eMax: Smoothed; free: Smoothed } | null>(null)
  if (!animRef.current) {
    animRef.current = {
      eMin: new Smoothed(props.eRange[0], 0.16),
      eMax: new Smoothed(props.eRange[1], 0.16),
      free: new Smoothed(props.showFreeElectron ? 1 : 0, 0.12)
    }
  }
  const dragging = useRef(false)

  const canvasRef = useCanvasDraw((ctx, { w, h }, dt) => {
    const p = props
    const anim = animRef.current!
    anim.eMin.set(p.eRange[0])
    anim.eMax.set(p.eRange[1])
    anim.free.set(p.showFreeElectron || p.highlight === 'Ek' ? 1 : 0)
    let moving = anim.eMin.step(dt, reduced)
    moving = anim.eMax.step(dt, reduced) || moving
    moving = anim.free.step(dt, reduced) || moving

    const f = buildFrame(w, h, p.zoneEdge, anim.eMin.value, anim.eMax.value)
    const hl = p.highlight
    const em = (q: QuantityId): number => (hl === null || hl === q ? 1 : DIM)
    const emAny = (...qs: QuantityId[]): number => (hl === null || qs.some((q) => hl === q) ? 1 : DIM)

    const colA = quantityColor('a')
    const colE = quantityColor('E')
    const colEk = quantityColor('Ek')
    const colK = quantityColor('k')
    const colV = quantityColor('v')

    const occupied: RectBox[] = []
    const curvePts: Array<{ x: number; y: number }> = []

    // 1) Ombreggiatura della prima zona di Brillouin (−π/a, π/a]
    {
      const xL = frameX(f, -p.zoneEdge)
      const xR = frameX(f, p.zoneEdge)
      ctx.save()
      ctx.fillStyle = withAlpha(colA, hl === 'a' ? 0.13 : 0.07)
      ctx.fillRect(xL, f.y0, xR - xL, f.y1 - f.y0)
      ctx.restore()
    }

    // 2) Assi e tacche personalizzate sui bordi di zona (±1, ±3, ±5) e 0
    const xTicks = [-5, -3, -1, 0, 1, 3, 5].map((m) => ({
      value: m * p.zoneEdge,
      label: m === 0 ? '0' : m < 0 ? `−${Math.abs(m)}` : String(m)
    }))
    drawAxes(ctx, f, {
      yLabel: s.scene.energyAxis,
      xLabel: s.scene.kAxis,
      yTicks: 4,
      xCustom: xTicks,
      grid: true,
      yLabelColor: colE,
      xLabelColor: colK
    })

    // Linee verticali dei bordi di zona (±1, ±3, ±5) in colore a
    ctx.save()
    for (const m of [-5, -3, -1, 1, 3, 5]) {
      const px = Math.round(frameX(f, m * p.zoneEdge)) + 0.5
      const isFirstZone = Math.abs(m) === 1
      ctx.globalAlpha = em('a') * (isFirstZone ? 0.85 : 0.4)
      ctx.strokeStyle = colA
      ctx.lineWidth = isFirstZone ? (hl === 'a' ? 1.8 : 1.2) : 1
      ctx.setLineDash(isFirstZone ? [4, 4] : [2, 4])
      ctx.beginPath()
      ctx.moveTo(px, f.y0)
      ctx.lineTo(px, f.y1)
      ctx.stroke()
    }
    ctx.setLineDash([])
    ctx.restore()

    // Etichetta «1ª zona» in alto dentro [−π/a, π/a]
    {
      ctx.save()
      ctx.globalAlpha = em('a') * 0.85
      ctx.font = sansFont(10, 600)
      ctx.fillStyle = colA
      ctx.textAlign = 'center'
      ctx.textBaseline = 'alphabetic'
      const zx = frameX(f, 0)
      const zy = f.y0 + 12
      ctx.fillText(s.scene.firstZoneLabel, zx, zy)
      const zw = ctx.measureText(s.scene.firstZoneLabel).width
      occupied.push({ x0: zx - zw / 2 - 2, y0: zy - 10, x1: zx + zw / 2 + 2, y1: zy + 2 })
      ctx.restore()
    }

    // 3) Parabola dell'elettrone libero E_k = ħ²k²/2m₀ (se attiva)
    if (anim.free.value > 0.01) {
      const freeKs = Float64Array.from({ length: 241 }, (_, i) => -5 * p.zoneEdge + (10 * p.zoneEdge * i) / 240)
      const freeEs = Float64Array.from(freeKs, (kv) => freeElectronEnergy(kv))
      drawCurve(ctx, f, freeKs, freeEs, {
        color: colEk,
        width: hl === 'Ek' ? 2.4 : 1.5,
        dash: [5, 4],
        alpha: anim.free.value * em('Ek') * 0.9
      })
    }

    // 4) Bande E_n(k) ripetute periodicamente su tutte e 5 le zone
    const baseKs = p.bands.path.points.map((pt) => pt[0])
    for (let b = 0; b < p.bands.energies.length; b++) {
      const isSelectedBand = b === p.band
      for (const zShift of ZONE_SHIFTS) {
        const isFirst = zShift === 0
        const shiftK = zShift * p.G1
        const shiftedKs = baseKs.map((kv) => kv + shiftK)
        const alpha =
          em('E') *
          (isSelectedBand
            ? isFirst
              ? 1
              : 0.72
            : isFirst
              ? 0.55
              : 0.34)
        const width = isSelectedBand ? (isFirst ? (hl === 'E' ? 2.8 : 2.3) : 1.9) : 1.25
        drawCurve(ctx, f, shiftedKs, p.bands.energies[b], {
          color: colE,
          width,
          alpha
        })
        if (isSelectedBand) {
          for (let i = 0; i < shiftedKs.length; i += 8) {
            const px = frameX(f, shiftedKs[i])
            const py = frameY(f, p.bands.energies[b][i])
            if (py >= f.y0 && py <= f.y1) curvePts.push({ x: px, y: py })
          }
        }
      }
    }

    // 5) Proiezioni, punto k, punto k + mG e freccia orizzontale mG (alla stessa energia!)
    {
      const xK = frameX(f, p.k)
      const xShiftedTarget = frameX(f, p.k + p.m * p.G1)
      const xShiftedAnim = frameX(f, p.k + p.mShown * p.G1)
      const yE = frameY(f, p.energy)

      ctx.save()
      ctx.setLineDash([2, 4])
      // Linea dell'energia E dalla y-axis al punto più esterno fra k e k + mG
      const maxX = Math.max(xK, xShiftedAnim)
      ctx.globalAlpha = em('E') * 0.85
      ctx.strokeStyle = colE
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(f.x0, yE)
      ctx.lineTo(maxX, yE)
      ctx.stroke()

      // Drop line verticale in k
      ctx.globalAlpha = em('k')
      ctx.strokeStyle = colK
      ctx.beginPath()
      ctx.moveTo(xK, f.y1)
      ctx.lineTo(xK, yE)
      ctx.stroke()

      // Drop line verticale in k + mG
      if (p.m !== 0) {
        ctx.globalAlpha = emAny('k', 'a') * 0.85
        ctx.strokeStyle = colK
        ctx.beginPath()
        ctx.moveTo(xShiftedTarget, f.y1)
        ctx.lineTo(xShiftedTarget, yE)
        ctx.stroke()
      }
      ctx.setLineDash([])
      ctx.restore()

      // Freccia orizzontale mG da k a k + mG alla stessa energia
      if (Math.abs(p.mShown) > 0.03) {
        const dx = xShiftedAnim - xK
        const startOffset = dx > 0 ? 6 : -6
        const endOffset = dx > 0 ? -6 : 6
        if (Math.abs(dx) > 14) {
          drawArrow(ctx, xK + startOffset, yE, xShiftedAnim + endOffset, yE, {
            color: colA,
            width: hl === 'a' ? 2.5 : 1.9,
            head: 7,
            alpha: em('a')
          })
        }
        if (p.m !== 0) {
          const midX = 0.5 * (xK + xShiftedAnim)
          const labelY = yE - 8 > f.y0 + 14 ? yE - 9 : yE + 17
          const lbl = formatArrowLabel(p.m)
          const lw = drawMathText(ctx, lbl, midX, labelY, {
            color: colA,
            size: 11.5,
            align: 'center',
            backdrop: TOKENS.bg
          })
          occupied.push({ x0: midX - lw / 2 - 3, y0: labelY - 11, x1: midX + lw / 2 + 3, y1: labelY + 4 })
        }
      }

      // 6) Sonda di velocità sul punto k: tangente alla banda + valore v in 10⁵ m/s
      {
        const halfSpanK = 0.68 * p.zoneEdge
        const maxDeltaE = 0.35 * (anim.eMax.value - anim.eMin.value)
        const span = Math.abs(p.slope) > 1e-6 ? Math.min(halfSpanK, maxDeltaE / Math.abs(p.slope)) : halfSpanK

        clipToFrame(ctx, f)
        ctx.globalAlpha = em('v')
        ctx.strokeStyle = colV
        ctx.lineWidth = hl === 'v' ? 2.8 : 2.1
        ctx.beginPath()
        ctx.moveTo(frameX(f, p.k - span), frameY(f, p.energy - p.slope * span))
        ctx.lineTo(frameX(f, p.k + span), frameY(f, p.energy + p.slope * span))
        ctx.stroke()
        ctx.restore()

        // Etichetta v in 10⁵ m/s posizionata evitando le curve e la freccia mG
        const vLabel = formatVelocityLabel(p.velocity)
        placeProbeLabel(ctx, {
          text: vLabel,
          size: 11.5,
          color: colV,
          backdrop: TOKENS.bg,
          anchorX: xK,
          anchorY: yE,
          minX: f.x0,
          maxX: f.x1,
          minY: f.y0,
          maxY: f.y1,
          occupied,
          curvePoints: curvePts
        })
      }

      // Marcatori sui punti k e k + mG
      drawMarker(ctx, f, p.k, p.energy, { color: TOKENS.text, radius: 5, hollow: true })
      drawMarker(ctx, f, p.k, p.energy, { color: colK, radius: 2.6 })

      if (p.m !== 0) {
        drawMarker(ctx, f, p.k + p.m * p.G1, p.energy, { color: colA, radius: 5, hollow: true })
        drawMarker(ctx, f, p.k + p.m * p.G1, p.energy, { color: colK, radius: 3 })
      }
    }

    // Legenda parabola libera in alto a destra (quando attiva)
    if (anim.free.value > 0.05) {
      ctx.save()
      ctx.globalAlpha = anim.free.value * em('Ek')
      drawMathText(ctx, s.scene.freeLegend, f.x1 - 6, f.y0 + 13, {
        color: colEk,
        size: 10.5,
        align: 'right',
        backdrop: TOKENS.bg
      })
      ctx.restore()
    }

    return moving
  })

  const pickAt = (e: PointerEvent<HTMLCanvasElement>): void => {
    const p = props
    const rect = e.currentTarget.getBoundingClientRect()
    const px = e.clientX - rect.left
    const py = e.clientY - rect.top
    const f = buildFrame(rect.width, rect.height, p.zoneEdge, p.eRange[0], p.eRange[1])
    if (px < f.x0 - 8 || px > f.x1 + 8 || py < f.y0 - 8 || py > f.y1 + 18) return

    const kRaw = Math.max(-5 * p.zoneEdge, Math.min(5 * p.zoneEdge, invFrameX(f, px)))
    let mPicked = 0
    if (kRaw > p.zoneEdge + 1e-9) {
      mPicked = kRaw <= 3 * p.zoneEdge ? 1 : 2
    } else if (kRaw < -p.zoneEdge - 1e-9) {
      mPicked = kRaw >= -3 * p.zoneEdge ? -1 : -2
    }
    const kReduced = kRaw - mPicked * p.G1
    const kFrac = Math.max(-1, Math.min(1, kReduced / p.zoneEdge))

    // Trova la banda più vicina al puntatore al k ridotto scelto
    const nPts = p.bands.path.points.length
    const idx = Math.max(0, Math.min(nPts - 1, Math.round(((kFrac + 1) / 2) * (nPts - 1))))
    let bestBand = p.band
    let bestDist = Infinity
    for (let b = 0; b < p.bands.energies.length; b++) {
      const d = Math.abs(py - frameY(f, p.bands.energies[b][idx]))
      if (d < bestDist) {
        bestDist = d
        bestBand = b
      }
    }
    p.onPick(kFrac, bestBand, mPicked)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLCanvasElement>): void => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      props.onNudge(1, 0)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      props.onNudge(-1, 0)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      props.onNudge(0, 1)
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      props.onNudge(0, -1)
    }
  }

  return (
    <canvas
      ref={canvasRef}
      className="real-canvas bloch-mom-band-canvas"
      role="img"
      tabIndex={0}
      aria-label={s.scene.bandsAria}
      onKeyDown={handleKeyDown}
      onPointerDown={(e) => {
        dragging.current = true
        e.currentTarget.setPointerCapture(e.pointerId)
        pickAt(e)
      }}
      onPointerMove={(e) => {
        if (dragging.current) pickAt(e)
      }}
      onPointerUp={(e) => {
        dragging.current = false
        e.currentTarget.releasePointerCapture(e.pointerId)
      }}
    />
  )
})
