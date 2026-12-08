/**
 * Vista 1: Grafico di Arrhenius (log₁₀ n, log₁₀ p, log₁₀ n_i vs 1000/T,
 * stile Fig. 7.7b / Fig. 13.8) oppure frazione ionizzata lineare vs T (slide 17).
 * Cliccando o trascinando si seleziona direttamente la temperatura T.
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
import { strings as s } from './strings'

export const REG_PAD_L = 52
export const REG_PAD_R = 24

interface Props {
  readonly model: RegimesModel
  readonly tempK: number
  readonly kind: DopantKind
  readonly linearScale: boolean
  readonly highlight: QuantityId | null
  readonly onPickTempK: (t: number) => void
}

export function RegimesArrheniusView({
  model,
  tempK,
  kind,
  linearScale,
  highlight,
  onPickTempK
}: Props): JSX.Element {
  const dragging = useRef(false)

  const canvasRef = useCanvasDraw((ctx, size) => {
    if (linearScale) {
      drawLinearPlot(ctx, size, model, tempK, kind, highlight)
    } else {
      drawArrheniusPlot(ctx, size, model, tempK, highlight)
    }
    return false
  })

  const tempAtClientX = useCallback(
    (clientX: number): number | null => {
      const canvas = canvasRef.current
      if (!canvas) return null
      const rect = canvas.getBoundingClientRect()
      const plotW = Math.max(10, rect.width - REG_PAD_L - REG_PAD_R)
      const frac = Math.max(0, Math.min(1, (clientX - rect.left - REG_PAD_L) / plotW))
      if (linearScale) {
        return NUMERICS.tLinMin + frac * (NUMERICS.tLinMax - NUMERICS.tLinMin)
      }
      const invT = NUMERICS.invTMin + frac * (NUMERICS.invTMax - NUMERICS.invTMin)
      return 1000 / Math.max(0.5, invT)
    },
    [canvasRef, linearScale]
  )

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>): void => {
    dragging.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    const t = tempAtClientX(e.clientX)
    if (t !== null) onPickTempK(t)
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
      aria-label={linearScale ? s.scene.linearAria : s.scene.arrheniusAria}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    />
  )
}

function drawArrheniusPlot(
  ctx: CanvasRenderingContext2D,
  size: { readonly w: number; readonly h: number },
  model: RegimesModel,
  tempK: number,
  highlight: QuantityId | null
): void {
  const { w, h } = size
  if (w < 30 || h < 30) return

  const padL = REG_PAD_L
  const padR = REG_PAD_R
  const padT = 26
  const padB = 26
  const plotW = Math.max(10, w - padL - padR)
  const plotH = Math.max(10, h - padT - padB)
  const baseY = h - padB

  const { invT, logN, logP, logNi, logMin, logMax } = model.arrhenius
  const invSpan = NUMERICS.invTMax - NUMERICS.invTMin
  const logSpan = logMax - logMin || 1

  const xOfInvT = (x: number): number =>
    padL + ((x - NUMERICS.invTMin) / invSpan) * plotW
  const yOfLog = (lv: number): number =>
    baseY - Math.max(0, Math.min(1.02, (lv - logMin) / logSpan)) * plotH

  // Griglia verticale 1000/T + tacche di temperatura T in alto (stile Fig. 7.7b)
  for (let xVal = 5; xVal <= 35; xVal += 5) {
    const x = Math.round(xOfInvT(xVal)) + 0.5
    ctx.strokeStyle = withAlpha(TOKENS.line, 0.45)
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(x, padT)
    ctx.lineTo(x, baseY)
    ctx.stroke()

    ctx.font = sansFont(9.5)
    ctx.fillStyle = TOKENS.muted
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.fillText(String(xVal), x, baseY + 5)
  }

  for (const tTick of [1000, 300, 150, 77, 40]) {
    const inv = 1000 / tTick
    if (inv < NUMERICS.invTMin || inv > NUMERICS.invTMax) continue
    const x = xOfInvT(inv)
    ctx.strokeStyle = withAlpha(QUANTITIES.T.color, 0.45)
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(x, padT - 4)
    ctx.lineTo(x, padT)
    ctx.stroke()

    ctx.font = sansFont(9.5)
    ctx.fillStyle = TOKENS.muted
    ctx.textAlign = 'center'
    ctx.textBaseline = 'bottom'
    ctx.fillText(`${tTick}K`, x, padT - 6)
  }

  // Griglia orizzontale log10
  const lStep = niceStep(logSpan, 4)
  for (let lv = Math.ceil(logMin / lStep) * lStep; lv <= logMax; lv += lStep) {
    const y = Math.round(yOfLog(lv)) + 0.5
    ctx.strokeStyle = withAlpha(TOKENS.line, 0.45)
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(padL, y)
    ctx.lineTo(w - padR, y)
    ctx.stroke()

    ctx.font = sansFont(9.5)
    ctx.fillStyle = TOKENS.muted
    ctx.textAlign = 'right'
    ctx.textBaseline = 'middle'
    ctx.fillText(formatNumber(lv, 0), padL - 6, y)
  }

  // Curva n_i(T) tratteggiata
  ctx.save()
  ctx.strokeStyle = withAlpha(QUANTITIES.Ek.color, 0.72)
  ctx.lineWidth = 1.4
  ctx.setLineDash([4, 3])
  ctx.beginPath()
  let niStarted = false
  for (let i = 0; i < invT.length; i++) {
    if (logNi[i] < logMin - 0.5) continue
    const x = xOfInvT(invT[i])
    const y = yOfLog(logNi[i])
    if (!niStarted) {
      ctx.moveTo(x, y)
      niStarted = true
    } else {
      ctx.lineTo(x, y)
    }
  }
  ctx.stroke()
  ctx.restore()

  // Curva log10 p(T)
  ctx.strokeStyle = QUANTITIES.p.color
  ctx.lineWidth = highlight === 'p' ? 2.6 : 1.9
  ctx.beginPath()
  let pStarted = false
  for (let i = 0; i < invT.length; i++) {
    if (logP[i] < logMin - 1) {
      pStarted = false
      continue
    }
    const x = xOfInvT(invT[i])
    const y = yOfLog(logP[i])
    if (!pStarted) {
      ctx.moveTo(x, y)
      pStarted = true
    } else {
      ctx.lineTo(x, y)
    }
  }
  ctx.stroke()

  // Curva log10 n(T)
  ctx.strokeStyle = QUANTITIES.n.color
  ctx.lineWidth = highlight === 'n' ? 2.6 : 1.9
  ctx.beginPath()
  let nStarted = false
  for (let i = 0; i < invT.length; i++) {
    if (logN[i] < logMin - 1) {
      nStarted = false
      continue
    }
    const x = xOfInvT(invT[i])
    const y = yOfLog(logN[i])
    if (!nStarted) {
      ctx.moveTo(x, y)
      nStarted = true
    } else {
      ctx.lineTo(x, y)
    }
  }
  ctx.stroke()

  // Etichette dei tre regimi in alto dentro il grafico
  ctx.font = sansFont(10)
  ctx.fillStyle = TOKENS.dim
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText(s.scene.regimeIntrinsic, padL + 6, padT + 4)
  ctx.textAlign = 'center'
  ctx.fillText(s.scene.regimeExtrinsic, padL + plotW * 0.43, padT + 4)
  ctx.textAlign = 'right'
  ctx.fillText(s.scene.regimeFreezeOut, w - padR - 6, padT + 4)

  // Linea verticale sulla temperatura corrente T
  const curInv = Math.max(NUMERICS.invTMin, Math.min(NUMERICS.invTMax, 1000 / Math.max(1, tempK)))
  const xCur = xOfInvT(curInv)
  const tHl = highlight === 'T'
  ctx.save()
  ctx.strokeStyle = withAlpha(QUANTITIES.T.color, tHl ? 0.95 : 0.78)
  ctx.lineWidth = tHl ? 2.0 : 1.4
  ctx.setLineDash([4, 3])
  ctx.beginPath()
  ctx.moveTo(xCur, padT)
  ctx.lineTo(xCur, baseY)
  ctx.stroke()
  ctx.restore()

  // Pallini sui valori correnti di n e p (se dentro la finestra)
  const logNCur = Math.log10(Math.max(1e-20, model.current.nCm3))
  const logPCur = Math.log10(Math.max(1e-20, model.current.pCm3))
  if (logNCur >= logMin) {
    ctx.fillStyle = QUANTITIES.n.color
    ctx.beginPath()
    ctx.arc(xCur, yOfLog(logNCur), 4, 0, Math.PI * 2)
    ctx.fill()
  }
  if (logPCur >= logMin) {
    ctx.fillStyle = QUANTITIES.p.color
    ctx.beginPath()
    ctx.arc(xCur, yOfLog(logPCur), 4, 0, Math.PI * 2)
    ctx.fill()
  }

  // Assi
  ctx.strokeStyle = TOKENS.lineStrong
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(padL, padT)
  ctx.lineTo(padL, baseY)
  ctx.lineTo(w - padR, baseY)
  ctx.stroke()

  ctx.font = sansFont(10)
  ctx.fillStyle = TOKENS.muted
  ctx.textAlign = 'right'
  ctx.textBaseline = 'bottom'
  ctx.fillText(s.scene.invTAxis, w - padR - 4, baseY - 3)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText(s.scene.logAxis, padL + 6, padT + 18)
}

function drawLinearPlot(
  ctx: CanvasRenderingContext2D,
  size: { readonly w: number; readonly h: number },
  model: RegimesModel,
  tempK: number,
  kind: DopantKind,
  highlight: QuantityId | null
): void {
  const { w, h } = size
  if (w < 30 || h < 30) return

  const padL = REG_PAD_L
  const padR = REG_PAD_R
  const padT = 18
  const padB = 26
  const plotW = Math.max(10, w - padL - padR)
  const plotH = Math.max(10, h - padT - padB)
  const baseY = h - padB

  const { tempK: tArr, majOverDop, niOverDop } = model.linear
  const tMin = NUMERICS.tLinMin
  const tMax = NUMERICS.tLinMax
  const yMax = 2.0

  const xOfT = (t: number): number => padL + ((t - tMin) / (tMax - tMin)) * plotW
  const yOfF = (f: number): number => baseY - Math.min(1.03, f / yMax) * plotH

  // Griglia orizzontale (0, 0.5, 1.0, 1.5, 2.0)
  for (const fv of [0, 0.5, 1, 1.5, 2]) {
    const y = Math.round(yOfF(fv)) + 0.5
    ctx.strokeStyle = withAlpha(TOKENS.line, fv === 1 ? 0.8 : 0.45)
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(padL, y)
    ctx.lineTo(w - padR, y)
    ctx.stroke()

    ctx.font = sansFont(9.5)
    ctx.fillStyle = TOKENS.muted
    ctx.textAlign = 'right'
    ctx.textBaseline = 'middle'
    ctx.fillText(formatNumber(fv, 1), padL - 6, y)
  }

  for (let t = 100; t <= 1000; t += 100) {
    const x = Math.round(xOfT(t)) + 0.5
    ctx.strokeStyle = withAlpha(TOKENS.line, 0.45)
    ctx.beginPath()
    ctx.moveTo(x, padT)
    ctx.lineTo(x, baseY)
    ctx.stroke()

    ctx.font = sansFont(9.5)
    ctx.fillStyle = TOKENS.muted
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.fillText(String(t), x, baseY + 5)
  }

  // Curva n_i / N_dop tratteggiata
  ctx.save()
  ctx.strokeStyle = withAlpha(QUANTITIES.Ek.color, 0.72)
  ctx.lineWidth = 1.4
  ctx.setLineDash([4, 3])
  ctx.beginPath()
  for (let i = 0; i < tArr.length; i++) {
    const x = xOfT(tArr[i])
    const y = yOfF(niOverDop[i])
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()
  ctx.restore()

  // Curva maggioritari / N_dop
  const majColor = kind === 'donor' ? QUANTITIES.n.color : QUANTITIES.p.color
  ctx.strokeStyle = majColor
  ctx.lineWidth = 2.2
  ctx.beginPath()
  for (let i = 0; i < tArr.length; i++) {
    const x = xOfT(tArr[i])
    const y = yOfF(majOverDop[i])
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()

  // Linea verticale su T corrente
  const xCur = xOfT(tempK)
  const majCur = (kind === 'donor' ? model.current.nCm3 : model.current.pCm3) / model.dopCm3
  ctx.save()
  ctx.strokeStyle = withAlpha(QUANTITIES.T.color, highlight === 'T' ? 0.95 : 0.78)
  ctx.lineWidth = 1.5
  ctx.setLineDash([4, 3])
  ctx.beginPath()
  ctx.moveTo(xCur, padT)
  ctx.lineTo(xCur, baseY)
  ctx.stroke()
  ctx.restore()

  if (majCur <= yMax * 1.02) {
    ctx.fillStyle = majColor
    ctx.beginPath()
    ctx.arc(xCur, yOfF(majCur), 4, 0, Math.PI * 2)
    ctx.fill()
  }

  // Assi
  ctx.strokeStyle = TOKENS.lineStrong
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(padL, padT)
  ctx.lineTo(padL, baseY)
  ctx.lineTo(w - padR, baseY)
  ctx.stroke()

  ctx.font = sansFont(10)
  ctx.fillStyle = TOKENS.muted
  ctx.textAlign = 'right'
  ctx.textBaseline = 'bottom'
  ctx.fillText(s.scene.tAxis, w - padR - 4, baseY - 3)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText(s.scene.fracAxis, padL + 6, padT + 2)

  drawMathText(ctx, kind === 'donor' ? 'n_i/N_D' : 'n_i/N_A', w - padR - 14, padT + 14, {
    color: QUANTITIES.Ek.color,
    size: 10.5,
    align: 'right',
    backdrop: TOKENS.bg
  })
}
