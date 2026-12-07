/**
 * Vista 2 — «k permessi» su Canvas 2D con `viz/plot.ts`:
 * - In alto: bande E_1(k) ed E_2(k) nella prima zona con gli N punti ai k permessi;
 * - In basso: asse k (π/a) da −π/a a 2π/a con gli N valori nella prima zona (cerchio vuoto in −π/a,
 *   pieno in π/a se N è pari), tacca anche in 2π/a, etichetta «k (π/a)» a destra dell'asse,
 *   quota Δk sotto l'asse (lontana dall'arco di ripiegamento) e freccia di ripiegamento con
 *   etichetta al vertice per s > N/2 (k fuori zona segnato con cerchio tratteggiato).
 */
import { memo, useRef, type JSX, type PointerEvent } from 'react'
import type { BandStructure } from '../../physics'
import { formatNumber } from '../../ui/format'
import { Smoothed, useReducedMotion } from '../../ui/motion'
import { quantityColor, TOKENS, type QuantityId } from '../../ui/theme'
import { drawMathText, useCanvasDraw, withAlpha } from '../../viz/canvas'
import { drawAxes, drawCurve, drawMarker, frameX, frameY, invFrameX, standardFrame, type PlotFrame } from '../../viz/plot'
import type { AllowedBandPoint } from './model'
import { strings as s } from './strings'

export interface AllowedKPlotProps {
  readonly nCells: number
  readonly s: number
  readonly a: number
  readonly band: number
  readonly zoneEdge: number
  readonly bands: BandStructure
  readonly eRange: readonly [number, number]
  readonly allowedPoints: readonly AllowedBandPoint[]
  readonly activeK: number
  readonly activeKFrac: number
  readonly activeKReduced: number
  readonly activeKReducedFrac: number
  readonly selectedEnergy: number
  readonly freeK: boolean
  readonly isAllowed: boolean
  readonly isFolded: boolean
  readonly highlight: QuantityId | null
  readonly onPickAllowed: (s: number, bandZeroBased?: number) => void
  readonly onPickContinuous: (kFrac: number, bandZeroBased?: number) => void
}

const DIM = 0.25
const PAD = { l: 48, r: 58, t: 16 } as const

function buildFrames(w: number, h: number, zoneEdge: number, eMin: number, eMax: number): {
  bandFrame: PlotFrame
  kAxisY: number
} {
  const xMin = -1.08 * zoneEdge
  const xMax = 2.02 * zoneEdge
  const bottomMargin = Math.max(74, Math.min(82, Math.round(h * 0.4)))
  const bandFrame = standardFrame(
    w,
    h,
    { xMin, xMax, yMin: eMin, yMax: eMax },
    { l: PAD.l, r: PAD.r, t: PAD.t, b: bottomMargin }
  )
  const kAxisY = h - 44
  return { bandFrame, kAxisY }
}

function drawCross(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string): void {
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(cx - r, cy - r)
  ctx.lineTo(cx + r, cy + r)
  ctx.moveTo(cx - r, cy + r)
  ctx.lineTo(cx + r, cy - r)
  ctx.stroke()
  ctx.restore()
}

export const AllowedKPlot = memo(function AllowedKPlot(props: AllowedKPlotProps): JSX.Element {
  const reduced = useReducedMotion()
  const animRef = useRef<{ eMin: Smoothed; eMax: Smoothed } | null>(null)
  if (!animRef.current) {
    animRef.current = {
      eMin: new Smoothed(props.eRange[0], 0.18),
      eMax: new Smoothed(props.eRange[1], 0.18)
    }
  }
  const dragging = useRef(false)

  const canvasRef = useCanvasDraw((ctx, { w, h }, dt) => {
    const p = props
    const anim = animRef.current!
    anim.eMin.set(p.eRange[0])
    anim.eMax.set(p.eRange[1])
    let moving = anim.eMin.step(dt, reduced)
    moving = anim.eMax.step(dt, reduced) || moving

    const { bandFrame: bf, kAxisY } = buildFrames(w, h, p.zoneEdge, anim.eMin.value, anim.eMax.value)
    const hl = p.highlight
    const em = (q: QuantityId): number => (hl === null || hl === q ? 1 : DIM)
    const emAny = (...qs: QuantityId[]): number => (hl === null || qs.some((q) => hl === q) ? 1 : DIM)

    const colA = quantityColor('a')
    const colE = quantityColor('E')
    const colK = quantityColor('k')
    const colAlert = TOKENS.text

    // 1) Assi e griglia orizzontale per il grafico delle bande (senza tacche x automatiche)
    drawAxes(ctx, bf, {
      yLabel: s.scene.energyAxis,
      yTicks: 4,
      xCustom: [],
      grid: true,
      yLabelColor: colE
    })

    // Linee verticali dei bordi della 1ª zona (±π/a) e di 2π/a fino all'asse k
    const xMinusPi = frameX(bf, -p.zoneEdge)
    const xZero = frameX(bf, 0)
    const xPlusPi = frameX(bf, p.zoneEdge)
    const xTwoPi = frameX(bf, 2 * p.zoneEdge)

    ctx.save()
    ctx.globalAlpha = em('a') * 0.85
    ctx.strokeStyle = colA
    ctx.lineWidth = hl === 'a' ? 1.8 : 1.15
    ctx.setLineDash([4, 4])
    for (const px of [xMinusPi, xPlusPi]) {
      ctx.beginPath()
      ctx.moveTo(Math.round(px) + 0.5, bf.y0)
      ctx.lineTo(Math.round(px) + 0.5, kAxisY)
      ctx.stroke()
    }
    ctx.setLineDash([])
    ctx.globalAlpha = 0.45
    ctx.strokeStyle = TOKENS.lineStrong
    ctx.setLineDash([2, 4])
    ctx.beginPath()
    ctx.moveTo(Math.round(xTwoPi) + 0.5, bf.y0)
    ctx.lineTo(Math.round(xTwoPi) + 0.5, kAxisY)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.restore()

    // 2) Bande E_1(k) ed E_2(k) nella prima zona [−π/a, π/a]
    const pathKs = p.bands.path.points.map((pt) => pt[0])
    for (let b = 0; b < 2; b++) {
      const activeBand = b === p.band
      drawCurve(ctx, bf, pathKs, p.bands.energies[b], {
        color: colE,
        width: activeBand ? (hl === 'E' ? 2.6 : 2.1) : 1.35,
        alpha: em('E') * (activeBand ? 1 : 0.55)
      })
    }

    // 3) Gli N punti ai k permessi su ciascuna banda
    const ptRadius = p.nCells <= 12 ? 3.5 : p.nCells <= 22 ? 2.8 : 2.1
    ctx.save()
    ctx.globalAlpha = emAny('E', 'k')
    for (const pt of p.allowedPoints) {
      for (let b = 0; b < 2; b++) {
        drawMarker(ctx, bf, pt.kReduced, pt.energies[b], {
          color: b === p.band ? colK : withAlpha(colE, 0.9),
          radius: b === p.band ? ptRadius : Math.max(1.8, ptRadius - 0.6)
        })
        if (Math.abs(pt.kReducedFrac - 1) < 1e-6) {
          drawMarker(ctx, bf, -p.zoneEdge, pt.energies[b], {
            color: b === p.band ? colK : withAlpha(colE, 0.9),
            radius: b === p.band ? ptRadius : Math.max(1.8, ptRadius - 0.6),
            hollow: true
          })
        }
      }
    }
    ctx.restore()

    // 4) Stato scelto nel grafico delle bande
    {
      const sx = frameX(bf, p.activeKReduced)
      const sy = frameY(bf, p.selectedEnergy)
      ctx.save()
      ctx.setLineDash([2, 4])
      ctx.globalAlpha = em('k')
      ctx.strokeStyle = p.isAllowed ? colK : colAlert
      ctx.lineWidth = 1.25
      ctx.beginPath()
      ctx.moveTo(sx, kAxisY)
      ctx.lineTo(sx, sy)
      ctx.stroke()

      ctx.globalAlpha = em('E')
      ctx.strokeStyle = colE
      ctx.beginPath()
      ctx.moveTo(bf.x0, sy)
      ctx.lineTo(sx, sy)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.restore()

      if (p.isAllowed) {
        drawMarker(ctx, bf, p.activeKReduced, p.selectedEnergy, {
          color: TOKENS.text,
          radius: 5,
          hollow: true
        })
      } else {
        drawCross(ctx, sx, sy, 4.5, colAlert)
      }
    }

    // 5) Asse inferiore k ∈ [−π/a … π/a … 2π/a] con tacca anche in 2π/a ed etichetta a destra
    ctx.save()
    ctx.strokeStyle = TOKENS.lineStrong
    ctx.lineWidth = 1.25
    ctx.beginPath()
    ctx.moveTo(bf.x0, Math.round(kAxisY) + 0.5)
    ctx.lineTo(bf.x1 + 8, Math.round(kAxisY) + 0.5)
    ctx.stroke()

    const ticks: readonly { x: number; label: string; color: string }[] = [
      { x: xMinusPi, label: '−1', color: colA },
      { x: xZero, label: '0', color: TOKENS.muted },
      { x: xPlusPi, label: '1', color: colA },
      { x: xTwoPi, label: '2', color: TOKENS.muted }
    ]
    for (const tk of ticks) {
      ctx.strokeStyle = tk.color
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(Math.round(tk.x) + 0.5, kAxisY - 4)
      ctx.lineTo(Math.round(tk.x) + 0.5, kAxisY + 4)
      ctx.stroke()
      drawMathText(ctx, tk.label, tk.x, kAxisY + 15, { color: tk.color, size: 11, align: 'center' })
    }
    drawMathText(ctx, s.scene.kAxis, w - 8, kAxisY + 4, { color: TOKENS.textSoft, size: 11, align: 'right' })

    // Punti sull'asse k (cerchio vuoto in −π/a, pieno in π/a se N è pari)
    const axisR = p.nCells <= 14 ? 3.5 : p.nCells <= 24 ? 2.8 : 2.1
    ctx.globalAlpha = em('k')
    for (const pt of p.allowedPoints) {
      const px = frameX(bf, pt.kReduced)
      const isSelected = !p.freeK && pt.s === p.s
      ctx.fillStyle = colK
      ctx.beginPath()
      ctx.arc(px, kAxisY, isSelected ? axisR + 1.4 : axisR, 0, 2 * Math.PI)
      ctx.fill()
      if (isSelected) {
        ctx.strokeStyle = TOKENS.text
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
      if (Math.abs(pt.kReducedFrac - 1) < 1e-6) {
        ctx.fillStyle = TOKENS.bg
        ctx.strokeStyle = colK
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.arc(xMinusPi, kAxisY, axisR, 0, 2 * Math.PI)
        ctx.fill()
        ctx.stroke()
      }
    }

    // Marcatore di k continuo sull'asse se «k qualunque»: crocetta neutra se non ammesso
    if (p.freeK) {
      const px = frameX(bf, p.activeKReduced)
      if (p.isAllowed) {
        ctx.fillStyle = colK
        ctx.strokeStyle = TOKENS.text
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.arc(px, kAxisY, 4.5, 0, 2 * Math.PI)
        ctx.fill()
        ctx.stroke()
      } else {
        drawCross(ctx, px, kAxisY, 4.5, colAlert)
      }
    }

    // 6) Quota del passo Δk SOTTO i numeri dell'asse k (così le stanghette non toccano mai 0 o 1 per N = 2..4)
    {
      const j0 = p.nCells >= 6 ? Math.max(1, Math.min(Math.floor(p.nCells / 4), Math.floor(p.nCells / 2) - 2)) : 0
      const k0Val = (2 * Math.PI * j0) / (p.nCells * p.a)
      const k1Val = (2 * Math.PI * (j0 + 1)) / (p.nCells * p.a)
      const q0 = frameX(bf, k0Val)
      const q1 = frameX(bf, k1Val)
      const qTop = kAxisY + 20
      const qy = kAxisY + 24
      ctx.globalAlpha = em('k') * 0.9
      ctx.strokeStyle = colK
      ctx.lineWidth = 1.15
      ctx.beginPath()
      ctx.moveTo(q0, qTop)
      ctx.lineTo(q0, qy)
      ctx.lineTo(q1, qy)
      ctx.lineTo(q1, qTop)
      ctx.stroke()
      const label = p.nCells <= 16 ? s.scene.deltaKLabel : 'Δk'
      drawMathText(ctx, label, (q0 + q1) / 2, kAxisY + 37, {
        color: colK,
        size: 10.5,
        align: 'center',
        backdrop: TOKENS.bg
      })
    }

    // 7) Freccia di ripiegamento sopra l'asse per s > N/2: cerchio tratteggiato appena sopra l'asse
    // (così per N = 32, s = 17 non tocca il punto pieno in π/a) e scritta ben sotto il grafico bande.
    if (p.isFolded) {
      const xOut = frameX(bf, p.activeK)
      const xIn = frameX(bf, p.activeKReduced)
      const yOut = kAxisY - 7
      const rOut = 3.4
      ctx.globalAlpha = em('k')

      // Richiamo verticale sottile sull'asse k per indicare la posizione esatta k
      ctx.strokeStyle = withAlpha(colK, 0.7)
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(xOut, kAxisY)
      ctx.lineTo(xOut, yOut + rOut)
      ctx.stroke()

      // Cerchio tratteggiato per il k fuori zona (distinto dal cerchio vuoto continuo in −π/a)
      ctx.fillStyle = TOKENS.bg
      ctx.strokeStyle = colK
      ctx.lineWidth = 1.4
      ctx.setLineDash([2.2, 1.8])
      ctx.beginPath()
      ctx.arc(xOut, yOut, rOut, 0, 2 * Math.PI)
      ctx.fill()
      ctx.stroke()
      ctx.setLineDash([])

      const startY = yOut - rOut - 1
      const endY = kAxisY - 6
      const peakY = Math.min(kAxisY - 12, bf.y1 + 17)
      const ctrlX = (xOut + xIn) / 2
      const ctrlY = 2 * peakY - 0.5 * (startY + endY)
      ctx.strokeStyle = colK
      ctx.lineWidth = 1.5
      ctx.setLineDash([4, 3])
      ctx.beginPath()
      ctx.moveTo(xOut, startY)
      ctx.quadraticCurveTo(ctrlX, ctrlY, xIn, endY)
      ctx.stroke()
      ctx.setLineDash([])

      // Punta della freccia in arrivo su xIn
      const ang = Math.atan2(endY - ctrlY, xIn - ctrlX)
      const head = 6
      ctx.fillStyle = colK
      ctx.beginPath()
      ctx.moveTo(xIn, kAxisY - 5)
      ctx.lineTo(xIn - head * Math.cos(ang - 0.45), kAxisY - 5 - head * Math.sin(ang - 0.45))
      ctx.lineTo(xIn - head * Math.cos(ang + 0.45), kAxisY - 5 - head * Math.sin(ang + 0.45))
      ctx.closePath()
      ctx.fill()

      // Etichetta del ripiegamento disegnata DOPO l'arco, tra l'asse delle bande (bf.y1) e l'arco
      const foldTxt = `${formatNumber(p.activeKFrac, 2)}π/a ↦ ${formatNumber(p.activeKReducedFrac, 2)}π/a`
      drawMathText(ctx, foldTxt, ctrlX, peakY - 3, {
        color: colK,
        size: 10.5,
        align: 'center',
        backdrop: TOKENS.bg
      })
    }

    ctx.restore()
    return moving
  })

  const pickAt = (e: PointerEvent<HTMLCanvasElement>): void => {
    const p = props
    const rect = e.currentTarget.getBoundingClientRect()
    const px = e.clientX - rect.left
    const py = e.clientY - rect.top
    const { bandFrame: bf } = buildFrames(rect.width, rect.height, p.zoneEdge, p.eRange[0], p.eRange[1])
    if (px < bf.x0 - 8 || px > bf.x1 + 8) return

    if (p.freeK) {
      const kRaw = invFrameX(bf, px)
      const kFrac = Math.max(-1, Math.min(1, kRaw / p.zoneEdge))
      if (py <= bf.y1 + 10) {
        const idx = Math.max(
          0,
          Math.min(p.bands.path.points.length - 1, Math.round(((kFrac + 1) / 2) * (p.bands.path.points.length - 1)))
        )
        const d0 = Math.abs(py - frameY(bf, p.bands.energies[0][idx]))
        const d1 = Math.abs(py - frameY(bf, p.bands.energies[1][idx]))
        p.onPickContinuous(kFrac, d0 <= d1 ? 0 : 1)
      } else {
        p.onPickContinuous(kFrac)
      }
      return
    }

    // Modalità discreta: clic sull'asse k o su un punto (s, n) delle bande
    if (py > bf.y1 + 10) {
      let bestS = p.s
      let bestDist = Infinity
      for (const pt of p.allowedPoints) {
        const d = Math.abs(px - frameX(bf, pt.kReduced))
        if (d < bestDist) {
          bestDist = d
          bestS = pt.s
        }
        if (pt.k > p.zoneEdge + 1e-9) {
          const dOut = Math.abs(px - frameX(bf, pt.k))
          if (dOut < bestDist) {
            bestDist = dOut
            bestS = pt.s
          }
        }
      }
      if (Math.abs(px - frameX(bf, -p.zoneEdge)) < bestDist && p.nCells % 2 === 0) {
        bestS = p.nCells / 2
      }
      p.onPickAllowed(bestS)
      return
    }

    let bestS = p.s
    let bestBand = p.band
    let bestDist2 = Infinity
    for (const pt of p.allowedPoints) {
      const xPt = frameX(bf, pt.kReduced)
      for (let b = 0; b < 2; b++) {
        const yPt = frameY(bf, pt.energies[b])
        const d2 = (px - xPt) ** 2 + (py - yPt) ** 2
        if (d2 < bestDist2) {
          bestDist2 = d2
          bestS = pt.s
          bestBand = b
        }
      }
    }
    p.onPickAllowed(bestS, bestBand)
  }

  return (
    <canvas
      ref={canvasRef}
      className="real-canvas bloch-allowed-canvas"
      role="img"
      aria-label={s.scene.allowedAria}
      onPointerDown={(e) => {
        dragging.current = true
        e.currentTarget.setPointerCapture(e.pointerId)
        pickAt(e)
      }}
      onPointerMove={(e) => {
        if (dragging.current && props.freeK) pickAt(e)
      }}
      onPointerUp={(e) => {
        dragging.current = false
        e.currentTarget.releasePointerCapture(e.pointerId)
      }}
    />
  )
})
