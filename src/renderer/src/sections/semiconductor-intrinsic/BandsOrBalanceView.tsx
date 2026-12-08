/**
 * Seconda vista collegata (stesso asse E orizzontale della vista sopra):
 * - Modalità predefinita: bande paraboliche E(k) orientate con E orizzontale
 *   (VB a sinistra di E_V = 0, CB a destra di E_C = E_g), con pallini di
 *   portatori termici e linea μ allineata verticalmente.
 * - Modalità alternativa («Bilancio log(n, p)»): curve log₁₀ n(μ) e log₁₀ p(μ)
 *   il cui incrocio fissa l'unico potenziale chimico di neutralità.
 */
import { useCallback, useRef, type JSX, type PointerEvent } from 'react'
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
import { SC_PLOT_PAD_L, SC_PLOT_PAD_R } from './DosAndOccupancyView'
import type { SemiconductorModel } from './model'
import { strings as s } from './strings'

interface Props {
  readonly model: SemiconductorModel
  readonly eg: number
  readonly balanceView: boolean
  readonly muMode: 'free' | 'equilibrium'
  readonly highlight: QuantityId | null
  readonly onPickMu: (muEv: number) => void
}

export function BandsOrBalanceView({
  model,
  eg,
  balanceView,
  muMode,
  highlight,
  onPickMu
}: Props): JSX.Element {
  const dragging = useRef(false)
  const { dosSample } = model

  const canvasRef = useCanvasDraw((ctx, size) => {
    if (balanceView) {
      drawBalancePlot(ctx, size, model, eg, muMode, highlight)
    } else {
      drawParabolicBandsHorizontal(ctx, size, model, eg, muMode, highlight)
    }
    return false
  })

  const energyAtClientX = useCallback(
    (clientX: number): number | null => {
      const canvas = canvasRef.current
      if (!canvas) return null
      const rect = canvas.getBoundingClientRect()
      const plotW = Math.max(10, rect.width - SC_PLOT_PAD_L - SC_PLOT_PAD_R)
      const frac = Math.max(0, Math.min(1, (clientX - rect.left - SC_PLOT_PAD_L) / plotW))
      return dosSample.eMin + frac * (dosSample.eMax - dosSample.eMin)
    },
    [canvasRef, dosSample.eMin, dosSample.eMax]
  )

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>): void => {
    dragging.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    const energy = energyAtClientX(e.clientX)
    if (energy !== null) onPickMu(energy)
  }

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>): void => {
    if (!dragging.current) return
    const energy = energyAtClientX(e.clientX)
    if (energy !== null) onPickMu(energy)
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
      className="sc-canvas"
      aria-label={balanceView ? s.scene.balanceAria : s.scene.bandsAria}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    />
  )
}

function drawParabolicBandsHorizontal(
  ctx: CanvasRenderingContext2D,
  size: CanvasSize,
  model: SemiconductorModel,
  eg: number,
  muMode: 'free' | 'equilibrium',
  highlight: QuantityId | null
): void {
  const { w, h } = size
  if (w < 20 || h < 20) return

  const padL = SC_PLOT_PAD_L
  const padR = SC_PLOT_PAD_R
  const padT = 16
  const padB = 22
  const plotW = Math.max(10, w - padL - padR)
  const plotH = Math.max(10, h - padT - padB)
  const midY = padT + plotH / 2
  const baseY = h - padB

  const { bands, dosSample, summary } = model
  const eSpan = dosSample.eMax - dosSample.eMin || 1
  const kSpan = bands.kMax || 1

  const xOf = (e: number): number => padL + ((e - dosSample.eMin) / eSpan) * plotW
  const yOfK = (kVal: number): number => midY - (kVal / kSpan) * (plotH * 0.44)

  // Fascia del gap proibito allineata a quella sopra
  const xEv = xOf(0)
  const xEc = xOf(eg)
  if (xEc > xEv + 2) {
    ctx.fillStyle = withAlpha(TOKENS.line, 0.25)
    ctx.fillRect(xEv, padT, xEc - xEv, plotH)
  }

  // Asse k = 0 orizzontale
  ctx.strokeStyle = withAlpha(TOKENS.lineStrong, 0.65)
  ctx.setLineDash([3, 3])
  ctx.beginPath()
  ctx.moveTo(padL, midY)
  ctx.lineTo(w - padR, midY)
  ctx.stroke()
  ctx.setLineDash([])

  // Linee verticali di E_V ed E_C
  ctx.save()
  ctx.strokeStyle = withAlpha(QUANTITIES.E.color, 0.4)
  ctx.setLineDash([3, 3])
  ctx.beginPath()
  ctx.moveTo(xEv, padT)
  ctx.lineTo(xEv, baseY)
  ctx.moveTo(xEc, padT)
  ctx.lineTo(xEc, baseY)
  ctx.stroke()
  ctx.restore()

  // Parabola VB (E <= 0, si apre a sinistra)
  const vbHl = highlight === 'E' || highlight === 'mh'
  ctx.strokeStyle = vbHl && highlight === 'mh' ? QUANTITIES.mh.color : QUANTITIES.E.color
  ctx.lineWidth = vbHl ? 2.6 : 1.9
  ctx.beginPath()
  let vbStarted = false
  for (let i = 0; i < bands.k.length; i++) {
    const e = bands.eVB[i]
    if (e < dosSample.eMin) continue
    const x = xOf(e)
    const y = yOfK(bands.k[i])
    if (!vbStarted) {
      ctx.moveTo(x, y)
      vbStarted = true
    } else {
      ctx.lineTo(x, y)
    }
  }
  ctx.stroke()

  // Parabola CB (E >= E_g, si apre a destra)
  const cbHl = highlight === 'E' || highlight === 'mstar'
  ctx.strokeStyle = cbHl && highlight === 'mstar' ? QUANTITIES.mstar.color : QUANTITIES.E.color
  ctx.lineWidth = cbHl ? 2.6 : 1.9
  ctx.beginPath()
  let cbStarted = false
  for (let i = 0; i < bands.k.length; i++) {
    const e = bands.eCB[i]
    if (e > dosSample.eMax) continue
    const x = xOf(e)
    const y = yOfK(bands.k[i])
    if (!cbStarted) {
      ctx.moveTo(x, y)
      cbStarted = true
    } else {
      ctx.lineTo(x, y)
    }
  }
  ctx.stroke()

  // Pallini illustrativi di portatori vicino a VBM e CBM (proporzionali qualitativamente a log p e log n)
  const holeCount = countVisualDots(summary.pCm3)
  const elecCount = countVisualDots(summary.nCm3)

  // Lacune (cerchi vuoti / ciano vicino al vertice VBM)
  for (let j = 0; j < holeCount; j++) {
    const frac = (j - (holeCount - 1) / 2) * 0.14
    const kVal = frac * kSpan
    const idx = findClosestK(bands.k, kVal)
    const x = xOf(bands.eVB[idx])
    const y = yOfK(bands.k[idx])
    ctx.fillStyle = TOKENS.bg
    ctx.strokeStyle = QUANTITIES.p.color
    ctx.lineWidth = 1.8
    ctx.beginPath()
    ctx.arc(x, y, 3.6, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  }

  // Elettroni (pallini pieni corallo vicino al minimo CBM)
  for (let j = 0; j < elecCount; j++) {
    const frac = (j - (elecCount - 1) / 2) * 0.14
    const kVal = frac * kSpan
    const idx = findClosestK(bands.k, kVal)
    const x = xOf(bands.eCB[idx])
    const y = yOfK(bands.k[idx])
    ctx.fillStyle = QUANTITIES.n.color
    ctx.beginPath()
    ctx.arc(x, y, 3.6, 0, Math.PI * 2)
    ctx.fill()
  }

  // Linea verticale μ allineata
  const xMu = xOf(summary.muEv)
  ctx.save()
  ctx.strokeStyle = withAlpha(QUANTITIES.EF.color, 0.72)
  ctx.lineWidth = 1.3
  if (muMode === 'equilibrium') ctx.setLineDash([4, 3])
  ctx.beginPath()
  ctx.moveTo(xMu, padT)
  ctx.lineTo(xMu, baseY)
  ctx.stroke()
  ctx.restore()

  // Etichette CB e VB
  ctx.font = sansFont(11, 600)
  ctx.fillStyle = QUANTITIES.E.color
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText(s.scene.bandsVbLabel, padL + 8, padT + 4)
  ctx.textAlign = 'right'
  ctx.fillText(s.scene.bandsCbLabel, w - padR - 8, padT + 4)

  // Assi
  ctx.strokeStyle = TOKENS.lineStrong
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(padL, padT)
  ctx.lineTo(padL, baseY)
  ctx.lineTo(w - padR, baseY)
  ctx.stroke()

  ctx.font = sansFont(10.5)
  ctx.fillStyle = TOKENS.muted
  ctx.textAlign = 'right'
  ctx.textBaseline = 'bottom'
  ctx.fillText(s.scene.kAxis, padL - 6, padT + 10)
  ctx.fillText(s.scene.eAxis, w - padR - 4, baseY - 4)
}

function drawBalancePlot(
  ctx: CanvasRenderingContext2D,
  size: CanvasSize,
  model: SemiconductorModel,
  eg: number,
  muMode: 'free' | 'equilibrium',
  highlight: QuantityId | null
): void {
  const { w, h } = size
  if (w < 20 || h < 20) return

  const padL = SC_PLOT_PAD_L
  const padR = SC_PLOT_PAD_R
  const padT = 16
  const padB = 22
  const plotW = Math.max(10, w - padL - padR)
  const plotH = Math.max(10, h - padT - padB)
  const baseY = h - padB

  const { dosSample, balanceCurves, summary } = model
  const { muGrid, logN, logP, logMin, logMax } = balanceCurves
  const eSpan = dosSample.eMax - dosSample.eMin || 1
  const logSpan = logMax - logMin || 1

  const xOf = (e: number): number => padL + ((e - dosSample.eMin) / eSpan) * plotW
  const yOfLog = (lv: number): number =>
    baseY - Math.max(0, Math.min(1, (lv - logMin) / logSpan)) * plotH

  // Fascia gap
  const xEv = xOf(0)
  const xEc = xOf(eg)
  if (xEc > xEv + 2) {
    ctx.fillStyle = withAlpha(TOKENS.line, 0.25)
    ctx.fillRect(xEv, padT, xEc - xEv, plotH)
  }

  // Griglia orizzontale logaritmica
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

  // Curva log10 p(μ)
  ctx.strokeStyle = QUANTITIES.p.color
  ctx.lineWidth = highlight === 'p' ? 2.6 : 1.9
  ctx.beginPath()
  for (let i = 0; i < muGrid.length; i++) {
    const x = xOf(muGrid[i])
    const y = yOfLog(logP[i])
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()

  // Curva log10 n(μ)
  ctx.strokeStyle = QUANTITIES.n.color
  ctx.lineWidth = highlight === 'n' ? 2.6 : 1.9
  ctx.beginPath()
  for (let i = 0; i < muGrid.length; i++) {
    const x = xOf(muGrid[i])
    const y = yOfLog(logN[i])
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()

  // Punto di incrocio n = p = n_i a μ_eq
  const xEq = xOf(summary.muEqEv)
  const yNi = yOfLog(Math.log10(Math.max(1e-30, summary.niCm3)))
  ctx.fillStyle = TOKENS.text
  ctx.beginPath()
  ctx.arc(xEq, yNi, 3.5, 0, Math.PI * 2)
  ctx.fill()
  drawMathText(ctx, 'n_i', xEq + 8, yNi + 12, {
    color: TOKENS.textSoft,
    size: 11,
    align: 'left',
    backdrop: TOKENS.bg
  })

  // Linea verticale corrente di μ e segmenti sui valori attuali di log n e log p
  const xMu = xOf(summary.muEv)
  const yN = yOfLog(Math.log10(Math.max(1e-30, summary.nCm3)))
  const yP = yOfLog(Math.log10(Math.max(1e-30, summary.pCm3)))

  ctx.save()
  ctx.strokeStyle = withAlpha(QUANTITIES.EF.color, 0.78)
  ctx.lineWidth = 1.4
  if (muMode === 'equilibrium') ctx.setLineDash([4, 3])
  ctx.beginPath()
  ctx.moveTo(xMu, padT)
  ctx.lineTo(xMu, baseY)
  ctx.stroke()
  ctx.restore()

  ctx.fillStyle = QUANTITIES.n.color
  ctx.beginPath()
  ctx.arc(xMu, yN, 4, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = QUANTITIES.p.color
  ctx.beginPath()
  ctx.arc(xMu, yP, 4, 0, Math.PI * 2)
  ctx.fill()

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
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText(s.scene.logAxis, padL + 6, padT + 2)
  ctx.textAlign = 'right'
  ctx.textBaseline = 'bottom'
  ctx.fillText(s.scene.eAxis, w - padR - 4, baseY - 4)
}

function countVisualDots(concCm3: number): number {
  if (!Number.isFinite(concCm3) || concCm3 < 1e4) return 0
  if (concCm3 < 1e10) return 1
  if (concCm3 < 1e14) return 2
  if (concCm3 < 1e17) return 3
  return 5
}

function findClosestK(kArr: Float64Array, target: number): number {
  let best = 0
  let bestDist = Infinity
  for (let i = 0; i < kArr.length; i++) {
    const d = Math.abs(kArr[i] - target)
    if (d < bestDist) {
      bestDist = d
      best = i
    }
  }
  return best
}
