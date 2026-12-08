/**
 * Vista 1: Spazio reale 2D (reticolo cristallino con impurità centrale e
 * orbita idrogenoide a_I) affiancato al profilo radiale normalizzato di
 * F(r) e P(r) = 4π r² |F(r)|².
 */
import type { JSX } from 'react'
import { type DopantKind } from '../../physics'
import { BOHR_RADIUS_A } from '../../physics/constants'
import { formatNumber } from '../../ui/format'
import { QUANTITIES, TOKENS, type QuantityId } from '../../ui/theme'
import {
  drawMathText,
  niceStep,
  sansFont,
  useCanvasDraw,
  withAlpha,
  type CanvasSize
} from '../../viz/canvas'
import type { DopingModel } from './model'
import { strings as s } from './strings'

interface Props {
  readonly model: DopingModel
  readonly a: number
  readonly kind: DopantKind
  readonly showHydrogenRef: boolean
  readonly highlight: QuantityId | null
}

export function EnvelopeOrbitView({
  model,
  a,
  kind,
  showHydrogenRef,
  highlight
}: Props): JSX.Element {
  const canvasRef = useCanvasDraw((ctx, size) => {
    drawOrbitAndRadial(ctx, size, model, a, kind, showHydrogenRef, highlight)
    return false
  })

  return <canvas ref={canvasRef} className="sc-doping-canvas" aria-label={s.scene.orbitAria} />
}

function drawOrbitAndRadial(
  ctx: CanvasRenderingContext2D,
  size: CanvasSize,
  model: DopingModel,
  a: number,
  kind: DopantKind,
  showHydrogenRef: boolean,
  highlight: QuantityId | null
): void {
  const { w, h } = size
  if (w < 40 || h < 40) return

  const splitX = Math.round(w * 0.43)
  drawLatticePanel(ctx, { x0: 8, y0: 8, x1: splitX - 8, y1: h - 8 }, model, a, kind, showHydrogenRef, highlight)

  // Separatore verticale discreto
  ctx.strokeStyle = TOKENS.line
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(splitX + 0.5, 10)
  ctx.lineTo(splitX + 0.5, h - 10)
  ctx.stroke()

  drawRadialPanel(ctx, { x0: splitX + 10, y0: 8, x1: w - 8, y1: h - 8 }, model, kind, showHydrogenRef, highlight)
}

interface Box {
  readonly x0: number
  readonly y0: number
  readonly x1: number
  readonly y1: number
}

function drawLatticePanel(
  ctx: CanvasRenderingContext2D,
  box: Box,
  model: DopingModel,
  a: number,
  kind: DopantKind,
  showHydrogenRef: boolean,
  highlight: QuantityId | null
): void {
  const bw = box.x1 - box.x0
  const bh = box.y1 - box.y0
  if (bw < 20 || bh < 20) return

  const cx = (box.x0 + box.x1) / 2
  const cy = (box.y0 + box.y1) / 2
  const halfSide = Math.min(bw, bh) / 2 - 10

  const radiusA = model.impurity.radiusA
  const rWindow = Math.max(a * 3.8, radiusA * 1.38)
  const pxPerA = halfSide / rWindow

  ctx.save()
  ctx.beginPath()
  ctx.rect(box.x0, box.y0, bw, bh)
  ctx.clip()

  // 1. Nuvola radiale della densità |F(r)|²
  const rPx = Math.max(4, radiusA * pxPerA)
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(halfSide * 1.4, rPx * 2.2))
  const psiAlpha = highlight === 'psi' ? 0.36 : 0.22
  grad.addColorStop(0, withAlpha(QUANTITIES.psi.color, psiAlpha))
  grad.addColorStop(0.55, withAlpha(QUANTITIES.psi.color, psiAlpha * 0.4))
  grad.addColorStop(1, withAlpha(QUANTITIES.psi.color, 0))
  ctx.fillStyle = grad
  ctx.fillRect(box.x0, box.y0, bw, bh)

  // 2. Reticolo 2D con passo a (se a è piccolo rispetto a rWindow, dirada i punti visualizzati mantenendo il passo di riferimento)
  const pxPerCell = a * pxPerA
  const cellStride = pxPerCell < 11 ? Math.ceil(11 / Math.max(1, pxPerCell)) : 1
  const stepPx = pxPerCell * cellStride
  const maxIndex = Math.ceil(halfSide / Math.max(4, stepPx)) + 1

  ctx.strokeStyle = withAlpha(TOKENS.lineStrong, highlight === 'a' ? 0.85 : 0.45)
  ctx.lineWidth = 1
  for (let i = -maxIndex; i <= maxIndex; i++) {
    const x = cx + i * stepPx
    ctx.beginPath()
    ctx.moveTo(x, box.y0)
    ctx.lineTo(x, box.y1)
    ctx.stroke()

    const y = cy + i * stepPx
    ctx.beginPath()
    ctx.moveTo(box.x0, y)
    ctx.lineTo(box.x1, y)
    ctx.stroke()
  }

  const atomR = pxPerCell >= 16 ? 2.6 : 1.8
  ctx.fillStyle = withAlpha(TOKENS.muted, 0.72)
  for (let ix = -maxIndex; ix <= maxIndex; ix++) {
    for (let iy = -maxIndex; iy <= maxIndex; iy++) {
      if (ix === 0 && iy === 0) continue
      const ax = cx + ix * stepPx
      const ay = cy + iy * stepPx
      if (ax < box.x0 || ax > box.x1 || ay < box.y0 || ay > box.y1) continue
      ctx.beginPath()
      ctx.arc(ax, ay, atomR, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // 3. Cerchio del raggio efficace a_I
  const carrierColor = kind === 'donor' ? QUANTITIES.n.color : QUANTITIES.p.color
  ctx.strokeStyle = highlight === 'psi' ? QUANTITIES.psi.color : carrierColor
  ctx.lineWidth = highlight === 'psi' ? 2.2 : 1.7
  ctx.setLineDash([5, 3])
  ctx.beginPath()
  ctx.arc(cx, cy, rPx, 0, Math.PI * 2)
  ctx.stroke()
  ctx.setLineDash([])

  // Raggio vettore + etichetta a_d / a_a
  const angle = -Math.PI / 5
  const rx = cx + rPx * Math.cos(angle)
  const ry = cy + rPx * Math.sin(angle)
  ctx.strokeStyle = carrierColor
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.moveTo(cx, cy)
  ctx.lineTo(rx, ry)
  ctx.stroke()
  drawMathText(ctx, kind === 'donor' ? 'a_d' : 'a_a', (cx + rx) / 2 + 6, (cy + ry) / 2 - 4, {
    color: carrierColor,
    size: 11.5,
    backdrop: TOKENS.bg
  })

  // 4. Raggio di Bohr nel vuoto a₀ (se confronto idrogeno attivo)
  if (showHydrogenRef) {
    const r0Px = Math.max(1.5, BOHR_RADIUS_A * pxPerA)
    ctx.strokeStyle = QUANTITIES.Ek.color
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.arc(cx, cy, r0Px, 0, Math.PI * 2)
    ctx.stroke()
  }

  // 5. Ione impurità al centro
  ctx.fillStyle = carrierColor
  ctx.beginPath()
  ctx.arc(cx, cy, 5.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.font = sansFont(10, 700)
  ctx.fillStyle = TOKENS.bg
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(kind === 'donor' ? s.scene.donorIon : s.scene.acceptorIon, cx, cy + 0.5)

  // 6. Barra di scala in basso a sinistra
  const barPx = Math.max(18, Math.min(bw * 0.42, pxPerCell * (pxPerCell < 14 ? 4 : 1)))
  const barCells = pxPerCell < 14 ? 4 : 1
  const barLabel = barCells === 1 ? `a = ${formatNumber(a, 2)} Å` : `${barCells}a = ${formatNumber(barCells * a, 1)} Å`
  const bx0 = box.x0 + 6
  const by0 = box.y1 - 10
  ctx.strokeStyle = QUANTITIES.a.color
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(bx0, by0)
  ctx.lineTo(bx0 + barPx, by0)
  ctx.moveTo(bx0, by0 - 3)
  ctx.lineTo(bx0, by0 + 3)
  ctx.moveTo(bx0 + barPx, by0 - 3)
  ctx.lineTo(bx0 + barPx, by0 + 3)
  ctx.stroke()

  ctx.font = sansFont(10)
  ctx.fillStyle = QUANTITIES.a.color
  ctx.textAlign = 'left'
  ctx.textBaseline = 'bottom'
  ctx.fillText(barLabel, bx0, by0 - 4)

  ctx.restore()
}

function drawRadialPanel(
  ctx: CanvasRenderingContext2D,
  box: Box,
  model: DopingModel,
  kind: DopantKind,
  showHydrogenRef: boolean,
  highlight: QuantityId | null
): void {
  const padL = 36
  const padR = 14
  const padT = 18
  const padB = 26
  const plotW = Math.max(10, box.x1 - box.x0 - padL - padR)
  const plotH = Math.max(10, box.y1 - box.y0 - padT - padB)
  const xStart = box.x0 + padL
  const baseY = box.y1 - padB

  const { rA, envelopeNorm, probabilityNorm, vacuumProbNorm, rMaxA } = model.radial
  const xOf = (r: number): number => xStart + (r / (rMaxA || 1)) * plotW
  const yOf = (val: number): number => baseY - val * plotH

  // Griglia orizzontale su r
  const rStep = niceStep(rMaxA, Math.max(3, Math.floor(plotW / 70)))
  ctx.lineWidth = 1
  for (let r = 0; r <= rMaxA + 1e-6; r += rStep) {
    const x = Math.round(xOf(r)) + 0.5
    ctx.strokeStyle = withAlpha(TOKENS.line, 0.45)
    ctx.beginPath()
    ctx.moveTo(x, box.y0 + padT)
    ctx.lineTo(x, baseY)
    ctx.stroke()

    ctx.font = sansFont(9.5)
    ctx.fillStyle = TOKENS.muted
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.fillText(formatNumber(r, rStep < 5 ? 1 : 0), x, baseY + 5)
  }

  // Picco di riferimento idrogeno nel vuoto (se attivo)
  if (showHydrogenRef) {
    ctx.strokeStyle = QUANTITIES.Ek.color
    ctx.lineWidth = 1.4
    ctx.beginPath()
    for (let i = 0; i < rA.length; i++) {
      const x = xOf(rA[i])
      const y = yOf(vacuumProbNorm[i])
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
    drawMathText(ctx, 'a_0', xOf(BOHR_RADIUS_A) + 10, box.y0 + padT + 10, {
      color: QUANTITIES.Ek.color,
      size: 10.5,
      backdrop: TOKENS.bg
    })
  }

  // Area e curva P(r)/P_max
  const psiHl = highlight === 'psi'
  ctx.fillStyle = withAlpha(QUANTITIES.psi.color, psiHl ? 0.28 : 0.18)
  ctx.beginPath()
  ctx.moveTo(xStart, baseY)
  for (let i = 0; i < rA.length; i++) {
    ctx.lineTo(xOf(rA[i]), yOf(probabilityNorm[i]))
  }
  ctx.lineTo(xOf(rMaxA), baseY)
  ctx.closePath()
  ctx.fill()

  ctx.strokeStyle = QUANTITIES.psi.color
  ctx.lineWidth = psiHl ? 2.5 : 1.9
  ctx.beginPath()
  for (let i = 0; i < rA.length; i++) {
    const x = xOf(rA[i])
    const y = yOf(probabilityNorm[i])
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()

  // Curva F(r)/F(0) tratteggiata
  ctx.save()
  ctx.strokeStyle = withAlpha(QUANTITIES.psi.color, 0.72)
  ctx.lineWidth = 1.3
  ctx.setLineDash([4, 3])
  ctx.beginPath()
  for (let i = 0; i < rA.length; i++) {
    const x = xOf(rA[i])
    const y = yOf(envelopeNorm[i])
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()
  ctx.restore()

  // Linea verticale sul picco r = a_I
  const xPeak = xOf(model.impurity.radiusA)
  const carrierColor = kind === 'donor' ? QUANTITIES.n.color : QUANTITIES.p.color
  ctx.save()
  ctx.strokeStyle = withAlpha(carrierColor, 0.75)
  ctx.setLineDash([3, 3])
  ctx.beginPath()
  ctx.moveTo(xPeak, box.y0 + padT)
  ctx.lineTo(xPeak, baseY)
  ctx.stroke()
  ctx.restore()

  drawMathText(ctx, kind === 'donor' ? 'a_d' : 'a_a', xPeak, box.y0 + padT - 4, {
    color: carrierColor,
    size: 11.5,
    align: 'center',
    backdrop: TOKENS.bg
  })

  // Assi
  ctx.strokeStyle = TOKENS.lineStrong
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(xStart, box.y0 + padT)
  ctx.lineTo(xStart, baseY)
  ctx.lineTo(box.x1 - padR, baseY)
  ctx.stroke()

  ctx.font = sansFont(10)
  ctx.fillStyle = TOKENS.muted
  ctx.textAlign = 'right'
  ctx.textBaseline = 'bottom'
  ctx.fillText(s.scene.rAxis, box.x1 - padR, baseY - 3)

  ctx.fillStyle = QUANTITIES.psi.color
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText(s.scene.probAxis, xStart + 6, box.y0 + padT + 2)
}
