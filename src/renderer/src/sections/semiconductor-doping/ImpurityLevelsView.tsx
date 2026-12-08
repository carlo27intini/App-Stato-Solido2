/**
 * Vista 2: Livello discreto nel gap (E_d sotto E_C oppure E_a sopra E_V)
 * affiancato alla scala ingrandita in meV con le misure sperimentali di
 * Ramdas & Rodriguez (1981, Fig. 13.5 sulle slide) per Si e Ge.
 */
import type { JSX } from 'react'
import { type DopantKind } from '../../physics'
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
  readonly eg: number
  readonly kind: DopantKind
  readonly showExperimental: boolean
  readonly highlight: QuantityId | null
}

export function ImpurityLevelsView({
  model,
  eg,
  kind,
  showExperimental,
  highlight
}: Props): JSX.Element {
  const canvasRef = useCanvasDraw((ctx, size) => {
    drawImpurityLevels(ctx, size, model, eg, kind, showExperimental, highlight)
    return false
  })

  return <canvas ref={canvasRef} className="sc-doping-canvas" aria-label={s.scene.levelsAria} />
}

function drawImpurityLevels(
  ctx: CanvasRenderingContext2D,
  size: CanvasSize,
  model: DopingModel,
  eg: number,
  kind: DopantKind,
  showExperimental: boolean,
  highlight: QuantityId | null
): void {
  const { w, h } = size
  if (w < 40 || h < 40) return

  if (!showExperimental) {
    drawGapDiagram(ctx, { x0: 14, y0: 10, x1: w - 14, y1: h - 10 }, model, eg, kind, highlight)
    return
  }

  const splitX = Math.round(w * 0.44)
  drawGapDiagram(ctx, { x0: 10, y0: 10, x1: splitX - 8, y1: h - 10 }, model, eg, kind, highlight)

  ctx.strokeStyle = TOKENS.line
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(splitX + 0.5, 10)
  ctx.lineTo(splitX + 0.5, h - 10)
  ctx.stroke()

  drawExperimentalZoom(ctx, { x0: splitX + 10, y0: 10, x1: w - 10, y1: h - 10 }, model, kind, highlight)
}

interface Box {
  readonly x0: number
  readonly y0: number
  readonly x1: number
  readonly y1: number
}

function drawGapDiagram(
  ctx: CanvasRenderingContext2D,
  box: Box,
  model: DopingModel,
  eg: number,
  kind: DopantKind,
  highlight: QuantityId | null
): void {
  const padL = 44
  const padR = 12
  const padT = 14
  const padB = 14
  const x0 = box.x0 + padL
  const x1 = box.x1 - padR
  const yTop = box.y0 + padT
  const yBot = box.y1 - padB
  const totalH = Math.max(40, yBot - yTop)

  const bandThick = Math.max(18, totalH * 0.19)
  const yEc = yTop + bandThick
  const yEv = yBot - bandThick
  const gapPx = Math.max(24, yEv - yEc)

  // Bande CB e VB
  const eHl = highlight === 'E'
  ctx.fillStyle = withAlpha(QUANTITIES.E.color, eHl ? 0.28 : 0.16)
  ctx.fillRect(x0, yTop, x1 - x0, bandThick)
  ctx.fillRect(x0, yEv, x1 - x0, bandThick)

  ctx.strokeStyle = QUANTITIES.E.color
  ctx.lineWidth = eHl ? 2.4 : 1.7
  ctx.beginPath()
  ctx.moveTo(x0, yEc)
  ctx.lineTo(x1, yEc)
  ctx.moveTo(x0, yEv)
  ctx.lineTo(x1, yEv)
  ctx.stroke()

  drawMathText(ctx, 'E_C', x0 - 6, yEc + 3, { color: QUANTITIES.E.color, size: 11, align: 'right' })
  drawMathText(ctx, 'E_V', x0 - 6, yEv + 3, { color: QUANTITIES.E.color, size: 11, align: 'right' })

  ctx.font = sansFont(10.5, 600)
  ctx.fillStyle = QUANTITIES.E.color
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillText('CB', x0 + 6, yTop + bandThick / 2)
  ctx.fillText('VB', x0 + 6, yEv + bandThick / 2)

  // Freccia gap E_g a destra
  const xg = x1 - 18
  ctx.strokeStyle = withAlpha(QUANTITIES.E.color, 0.55)
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(xg, yEc + 2)
  ctx.lineTo(xg, yEv - 2)
  ctx.stroke()
  drawMathText(ctx, `E_g = ${formatNumber(eg, 2)} eV`, xg - 6, (yEc + yEv) / 2 + 4, {
    color: TOKENS.muted,
    size: 10.5,
    align: 'right',
    backdrop: TOKENS.bg
  })

  // Livello di impurità (minimo offset visivo 12 px perché i livelli shallow siano leggibili!)
  const frac = Math.min(0.42, Math.max(0.06, model.impurity.bindingEv / Math.max(0.1, eg)))
  const offsetPx = Math.max(13, frac * gapPx)
  const yLevel = kind === 'donor' ? yEc + offsetPx : yEv - offsetPx

  const carrierColor = kind === 'donor' ? QUANTITIES.n.color : QUANTITIES.p.color
  const lvlX0 = x0 + (x1 - x0) * 0.16
  const lvlX1 = x0 + (x1 - x0) * 0.54
  ctx.strokeStyle = carrierColor
  ctx.lineWidth = 2.2
  ctx.beginPath()
  ctx.moveTo(lvlX0, yLevel)
  ctx.lineTo(lvlX1, yLevel)
  ctx.stroke()

  // Portatore legato sul livello
  const dotX = (lvlX0 + lvlX1) / 2
  if (kind === 'donor') {
    ctx.fillStyle = carrierColor
    ctx.beginPath()
    ctx.arc(dotX, yLevel, 4, 0, Math.PI * 2)
    ctx.fill()
  } else {
    ctx.fillStyle = TOKENS.bg
    ctx.strokeStyle = carrierColor
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(dotX, yLevel, 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  }

  // Etichetta E_d / E_a e energia di legame in meV
  drawMathText(ctx, kind === 'donor' ? 'E_d' : 'E_a', lvlX0 - 6, yLevel + 3, {
    color: carrierColor,
    size: 11.5,
    align: 'right'
  })

  const bindText = `${kind === 'donor' ? 'ε_d' : 'ε_a'} = ${formatNumber(model.impurity.bindingMev, 1)} meV`
  drawMathText(ctx, bindText, lvlX1 + 8, yLevel + 3, {
    color: carrierColor,
    size: 11,
    align: 'left',
    backdrop: TOKENS.bg
  })
}

function drawExperimentalZoom(
  ctx: CanvasRenderingContext2D,
  box: Box,
  model: DopingModel,
  kind: DopantKind,
  highlight: QuantityId | null
): void {
  const bw = box.x1 - box.x0
  const bh = box.y1 - box.y0
  if (bw < 30 || bh < 30) return

  if (model.experimental.length === 0) {
    ctx.font = sansFont(11)
    ctx.fillStyle = TOKENS.muted
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(s.scene.expUnavailable, (box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2, bw - 16)
    return
  }

  const padL = 42
  const padR = 14
  const padT = 22
  const padB = 18
  const x0 = box.x0 + padL
  const x1 = box.x1 - padR
  const yTop = box.y0 + padT
  const yBot = box.y1 - padB
  const spanY = Math.max(20, yBot - yTop)

  const maxExp = Math.max(...model.experimental.map((e) => e.energyMev), model.impurity.bindingMev)
  const maxScale = Math.ceil((maxExp * 1.15) / 10) * 10
  const yOfMev = (mev: number): number =>
    kind === 'donor'
      ? yTop + (mev / (maxScale || 1)) * spanY
      : yBot - (mev / (maxScale || 1)) * spanY

  // Bordo della banda di riferimento (E_C in alto per donatori, E_V in basso per accettori)
  const yEdge = kind === 'donor' ? yTop : yBot
  ctx.strokeStyle = QUANTITIES.E.color
  ctx.lineWidth = highlight === 'E' ? 2.4 : 1.8
  ctx.beginPath()
  ctx.moveTo(x0, yEdge)
  ctx.lineTo(x1, yEdge)
  ctx.stroke()

  drawMathText(ctx, kind === 'donor' ? 'E_C' : 'E_V', x0 - 6, yEdge + 3, {
    color: QUANTITIES.E.color,
    size: 10.5,
    align: 'right'
  })

  // Tacche in meV sull'asse verticale
  const stepMev = niceStep(maxScale, 4)
  for (let mv = stepMev; mv <= maxScale; mv += stepMev) {
    const y = Math.round(yOfMev(mv)) + 0.5
    ctx.strokeStyle = withAlpha(TOKENS.line, 0.45)
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(x0, y)
    ctx.lineTo(x1, y)
    ctx.stroke()

    ctx.font = sansFont(9.5)
    ctx.fillStyle = TOKENS.muted
    ctx.textAlign = 'right'
    ctx.textBaseline = 'middle'
    ctx.fillText(formatNumber(mv, 0), x0 - 5, y)
  }

  // Linea tratteggiata della previsione idrogenoide del modello
  const carrierColor = kind === 'donor' ? QUANTITIES.n.color : QUANTITIES.p.color
  const yMod = yOfMev(model.impurity.bindingMev)
  ctx.save()
  ctx.strokeStyle = withAlpha(carrierColor, 0.85)
  ctx.lineWidth = 1.6
  ctx.setLineDash([5, 3])
  ctx.beginPath()
  ctx.moveTo(x0, yMod)
  ctx.lineTo(x1, yMod)
  ctx.stroke()
  ctx.restore()

  ctx.font = sansFont(9.5)
  ctx.fillStyle = carrierColor
  ctx.textAlign = 'right'
  ctx.textBaseline = kind === 'donor' ? 'bottom' : 'top'
  ctx.fillText(`${s.scene.modelLine}: ${formatNumber(model.impurity.bindingMev, 1)} meV`, x1, yMod + (kind === 'donor' ? -2 : 2))

  // Barre delle impurità reali (Ramdas & Rodriguez)
  const items = model.experimental
  const colW = (x1 - x0) / Math.max(1, items.length)
  items.forEach((item, idx) => {
    const cx = x0 + colW * (idx + 0.5)
    const barW = Math.min(28, colW * 0.62)
    const y = yOfMev(item.energyMev)

    ctx.strokeStyle = TOKENS.text
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(cx - barW / 2, y)
    ctx.lineTo(cx + barW / 2, y)
    ctx.stroke()

    ctx.font = sansFont(10.5, 600)
    ctx.fillStyle = TOKENS.text
    ctx.textAlign = 'center'
    ctx.textBaseline = kind === 'donor' ? 'bottom' : 'top'
    ctx.fillText(item.element, cx, y + (kind === 'donor' ? -3 : 3))

    ctx.font = sansFont(9)
    ctx.fillStyle = TOKENS.muted
    ctx.textBaseline = kind === 'donor' ? 'top' : 'bottom'
    ctx.fillText(formatNumber(item.energyMev, 1), cx, y + (kind === 'donor' ? 3 : -3))
  })

  // Titolo scala
  ctx.font = sansFont(10)
  ctx.fillStyle = TOKENS.muted
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText(s.scene.expTitle, x0 + 4, box.y0 + 2)
}
