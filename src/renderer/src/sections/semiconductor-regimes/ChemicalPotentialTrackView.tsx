/**
 * Vista 2: Posizione di μ(T) nel gap rispetto a E_C, E_d/E_a, E_g/2, E_V
 * (allineata sullo stesso asse orizzontale della vista superiore) affiancata
 * allo schema di occupazione qualitativa alla temperatura T (Fig. 7.7a).
 */
import { useCallback, useRef, type JSX, type PointerEvent } from 'react'
import { type DopantKind } from '../../physics'
import { formatNumber } from '../../ui/format'
import { QUANTITIES, TOKENS, type QuantityId } from '../../ui/theme'
import {
  drawMathText,
  niceStep,
  sansFont,
  useCanvasDraw,
  withAlpha
} from '../../viz/canvas'
import { NUMERICS } from './manifest'
import type { RegimesModel } from './model'
import { REG_PAD_L } from './RegimesArrheniusView'

interface Props {
  readonly model: RegimesModel
  readonly tempK: number
  readonly eg: number
  readonly epsIonMev: number
  readonly kind: DopantKind
  readonly linearScale: boolean
  readonly highlight: QuantityId | null
  readonly onPickTempK: (t: number) => void
}

export function ChemicalPotentialTrackView({
  model,
  tempK,
  eg,
  epsIonMev,
  kind,
  linearScale,
  highlight,
  onPickTempK
}: Props): JSX.Element {
  const dragging = useRef(false)

  const canvasRef = useCanvasDraw((ctx, size) => {
    drawMuTrack(ctx, size, model, tempK, eg, epsIonMev, kind, linearScale, highlight)
    return false
  })

  const tempAtClientX = useCallback(
    (clientX: number): number | null => {
      const canvas = canvasRef.current
      if (!canvas) return null
      const rect = canvas.getBoundingClientRect()
      const splitX = Math.round(rect.width * 0.72)
      const plotW = Math.max(10, splitX - REG_PAD_L - 12)
      const relX = clientX - rect.left - REG_PAD_L
      if (relX < 0 || relX > plotW) return null
      const frac = Math.max(0, Math.min(1, relX / plotW))
      if (linearScale) {
        return NUMERICS.tLinMin + frac * (NUMERICS.tLinMax - NUMERICS.tLinMin)
      }
      const invT = NUMERICS.invTMin + frac * (NUMERICS.invTMax - NUMERICS.invTMin)
      return 1000 / Math.max(0.5, invT)
    },
    [canvasRef, linearScale]
  )

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>): void => {
    const t = tempAtClientX(e.clientX)
    if (t === null) return
    dragging.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    onPickTempK(t)
  }

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>): void => {
    if (!dragging.current) return
    const t = tempAtClientX(e.clientX)
    if (t !== null) onPickTempK(t)
  }

  const handlePointerUp = (e: PointerEvent<HTMLCanvasElement>): void => {
    if (dragging.current) {
      dragging.current = false
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  return (
    <canvas
      ref={canvasRef}
      className="sc-reg-canvas"
      aria-label="Andamento di μ(T) nel gap e occupazione dei livelli"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    />
  )
}

function drawMuTrack(
  ctx: CanvasRenderingContext2D,
  size: { readonly w: number; readonly h: number },
  model: RegimesModel,
  tempK: number,
  eg: number,
  epsIonMev: number,
  kind: DopantKind,
  linearScale: boolean,
  highlight: QuantityId | null
): void {
  const { w, h } = size
  if (w < 40 || h < 40) return

  const splitX = Math.round(w * 0.72)
  const padL = REG_PAD_L
  const padR = 14
  const padT = 16
  const padB = 20
  const plotW = Math.max(10, splitX - padL - padR)
  const plotH = Math.max(10, h - padT - padB)
  const baseY = h - padB

  const yOfE = (e: number): number => {
    const minE = -0.05 * eg
    const maxE = 1.05 * eg
    return baseY - ((e - minE) / (maxE - minE)) * plotH
  }

  const xOfIndex = (idx: number, arrLen: number): number => {
    if (linearScale) {
      const t = model.linear.tempK[idx]
      return padL + ((t - NUMERICS.tLinMin) / (NUMERICS.tLinMax - NUMERICS.tLinMin)) * plotW
    }
    const inv = model.arrhenius.invT[idx]
    void arrLen
    return padL + ((inv - NUMERICS.invTMin) / (NUMERICS.invTMax - NUMERICS.invTMin)) * plotW
  }

  // Riferimenti orizzontali E_C, E_g/2, E_V, E_imp
  const yEc = yOfE(eg)
  const yEv = yOfE(0)
  const yMid = yOfE(eg / 2)
  const impEv = kind === 'donor' ? eg - epsIonMev * 1e-3 : epsIonMev * 1e-3
  const yImp = yOfE(impEv)

  // Griglia e tacche energia
  const eStep = niceStep(eg, 3)
  for (let e = 0; e <= eg + 1e-6; e += eStep) {
    const y = Math.round(yOfE(e)) + 0.5
    ctx.strokeStyle = withAlpha(TOKENS.line, 0.35)
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(padL, y)
    ctx.lineTo(splitX - padR, y)
    ctx.stroke()

    ctx.font = sansFont(9.5)
    ctx.fillStyle = TOKENS.muted
    ctx.textAlign = 'right'
    ctx.textBaseline = 'middle'
    ctx.fillText(formatNumber(e, 2), padL - 6, y)
  }

  ctx.strokeStyle = QUANTITIES.E.color
  ctx.lineWidth = highlight === 'E' ? 2.2 : 1.5
  ctx.beginPath()
  ctx.moveTo(padL, yEc)
  ctx.lineTo(splitX - padR, yEc)
  ctx.moveTo(padL, yEv)
  ctx.lineTo(splitX - padR, yEv)
  ctx.stroke()

  ctx.save()
  ctx.strokeStyle = withAlpha(TOKENS.dim, 0.7)
  ctx.setLineDash([3, 3])
  ctx.beginPath()
  ctx.moveTo(padL, yMid)
  ctx.lineTo(splitX - padR, yMid)
  ctx.stroke()

  ctx.strokeStyle = withAlpha(QUANTITIES.Ei.color, highlight === 'Ei' ? 0.95 : 0.7)
  ctx.lineWidth = highlight === 'Ei' ? 1.8 : 1.2
  ctx.beginPath()
  ctx.moveTo(padL, yImp)
  ctx.lineTo(splitX - padR, yImp)
  ctx.stroke()
  ctx.restore()

  // Curva μ(T)
  const muArr = linearScale ? model.linear.muEv : model.arrhenius.muEv
  ctx.strokeStyle = QUANTITIES.EF.color
  ctx.lineWidth = highlight === 'EF' ? 2.8 : 2.1
  ctx.beginPath()
  for (let i = 0; i < muArr.length; i++) {
    const x = xOfIndex(i, muArr.length)
    const y = yOfE(muArr[i])
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()

  // Punto corrente (T, μ(T))
  const xCur = linearScale
    ? padL + ((tempK - NUMERICS.tLinMin) / (NUMERICS.tLinMax - NUMERICS.tLinMin)) * plotW
    : padL + ((Math.max(NUMERICS.invTMin, Math.min(NUMERICS.invTMax, 1000 / Math.max(1, tempK))) - NUMERICS.invTMin) / (NUMERICS.invTMax - NUMERICS.invTMin)) * plotW
  const yMuCur = yOfE(model.current.muEv)

  ctx.save()
  ctx.strokeStyle = withAlpha(QUANTITIES.T.color, 0.75)
  ctx.setLineDash([4, 3])
  ctx.beginPath()
  ctx.moveTo(xCur, padT)
  ctx.lineTo(xCur, baseY)
  ctx.stroke()
  ctx.restore()

  ctx.fillStyle = QUANTITIES.EF.color
  ctx.beginPath()
  ctx.arc(xCur, yMuCur, 4.2, 0, Math.PI * 2)
  ctx.fill()

  drawMathText(ctx, 'E_C', padL + 4, yEc - 3, { color: QUANTITIES.E.color, size: 10, backdrop: TOKENS.bg })
  drawMathText(ctx, 'E_V', padL + 4, yEv + 10, { color: QUANTITIES.E.color, size: 10, backdrop: TOKENS.bg })
  drawMathText(ctx, kind === 'donor' ? 'E_d' : 'E_a', splitX - padR - 4, yImp - 3, {
    color: QUANTITIES.Ei.color,
    size: 10,
    align: 'right',
    backdrop: TOKENS.bg
  })

  // Assi
  ctx.strokeStyle = TOKENS.lineStrong
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(padL, padT)
  ctx.lineTo(padL, baseY)
  ctx.lineTo(splitX - padR, baseY)
  ctx.stroke()

  // Separatore per il mini-schema di occupazione a destra (stile Fig. 7.7a)
  ctx.strokeStyle = TOKENS.line
  ctx.beginPath()
  ctx.moveTo(splitX + 0.5, 10)
  ctx.lineTo(splitX + 0.5, h - 10)
  ctx.stroke()

  drawSchematicCell(ctx, splitX + 10, 12, w - 10, h - 12, model, eg, epsIonMev, kind)
}

/** Mini-schema qualitativo (Fig. 7.7a) dei livelli CB, impurità, VB alla T corrente. */
function drawSchematicCell(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  model: RegimesModel,
  eg: number,
  epsIonMev: number,
  kind: DopantKind
): void {
  const bw = x1 - x0
  if (bw < 60) return
  const yEc = y0 + 22
  const yEv = y1 - 22
  const yImp = kind === 'donor' ? yEc + 24 : yEv - 24
  const yMu =
    yEv - Math.max(0.03, Math.min(0.97, model.current.muEv / Math.max(0.1, eg))) * (yEv - yEc)

  // Bande CB e VB
  ctx.fillStyle = withAlpha(QUANTITIES.E.color, 0.14)
  ctx.fillRect(x0 + 8, y0 + 4, bw - 16, yEc - (y0 + 4))
  ctx.fillRect(x0 + 8, yEv, bw - 16, y1 - 4 - yEv)

  ctx.strokeStyle = QUANTITIES.E.color
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(x0 + 8, yEc)
  ctx.lineTo(x1 - 8, yEc)
  ctx.moveTo(x0 + 8, yEv)
  ctx.lineTo(x1 - 8, yEv)
  ctx.stroke()

  // Livello di impurità (5 siti schematici)
  const sites = 5
  const span = bw - 28
  const ionFrac =
    kind === 'donor'
      ? model.ndCm3 > 0
        ? model.current.ndPlusCm3 / model.ndCm3
        : 0
      : model.naCm3 > 0
        ? model.current.naMinusCm3 / model.naCm3
        : 0
  const ionizedSites = Math.round(ionFrac * sites)
  const boundSites = sites - ionizedSites

  for (let i = 0; i < sites; i++) {
    const sx = x0 + 14 + (span * (i + 0.5)) / sites
    ctx.strokeStyle = QUANTITIES.Ei.color
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(sx - 6, yImp)
    ctx.lineTo(sx + 6, yImp)
    ctx.stroke()

    const isIonized = i < ionizedSites
    if (kind === 'donor') {
      if (!isIonized) {
        // Elettrone ancora legato al donatore
        ctx.fillStyle = QUANTITIES.n.color
        ctx.beginPath()
        ctx.arc(sx, yImp - 5, 3, 0, Math.PI * 2)
        ctx.fill()
      } else {
        // Elettrone promosso in CB
        ctx.fillStyle = QUANTITIES.n.color
        ctx.beginPath()
        ctx.arc(sx, yEc - 6, 3, 0, Math.PI * 2)
        ctx.fill()
      }
    } else {
      if (!isIonized) {
        // Lacuna ancora legata all'accettore
        ctx.strokeStyle = QUANTITIES.p.color
        ctx.lineWidth = 1.6
        ctx.beginPath()
        ctx.arc(sx, yImp + 5, 3, 0, Math.PI * 2)
        ctx.stroke()
      } else {
        // Lacuna promossa in VB
        ctx.strokeStyle = QUANTITIES.p.color
        ctx.lineWidth = 1.6
        ctx.beginPath()
        ctx.arc(sx, yEv + 6, 3, 0, Math.PI * 2)
        ctx.stroke()
      }
    }
  }
  void boundSites
  void epsIonMev

  // Eccitazioni intrinseche extra se in regime intrinseco
  if (model.current.regime === 'intrinsic') {
    for (let i = 0; i < 3; i++) {
      const sx = x0 + 20 + (span * (i + 0.5)) / 3
      ctx.fillStyle = QUANTITIES.n.color
      ctx.beginPath()
      ctx.arc(sx + 4, yEc - 13, 3, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = QUANTITIES.p.color
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.arc(sx + 4, yEv + 12, 3, 0, Math.PI * 2)
      ctx.stroke()
    }
  }

  // Linea μ tratteggiata
  ctx.save()
  ctx.strokeStyle = QUANTITIES.EF.color
  ctx.lineWidth = 1.4
  ctx.setLineDash([4, 3])
  ctx.beginPath()
  ctx.moveTo(x0 + 8, yMu)
  ctx.lineTo(x1 - 8, yMu)
  ctx.stroke()
  ctx.restore()
  drawMathText(ctx, 'μ', x1 - 6, yMu + 3, { color: QUANTITIES.EF.color, size: 10.5, align: 'left' })
}
