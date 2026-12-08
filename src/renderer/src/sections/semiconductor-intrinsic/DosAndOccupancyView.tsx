/**
 * Grafico principale (stile slide 8–9 del corso, asse E orizzontale):
 * densità degli stati g_V(E) e g_C(E) con sovrapposta la distribuzione
 * di Fermi–Dirac f(E, μ, T). Evidenzia le aree delle lacune (VB) e degli
 * elettroni (CB) e consente di trascinare μ direttamente sull'asse E.
 */
import { useCallback, useRef, type JSX, type KeyboardEvent, type PointerEvent } from 'react'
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
import type { SemiconductorModel } from './model'
import { strings as s } from './strings'

export const SC_PLOT_PAD_L = 52
export const SC_PLOT_PAD_R = 48

interface Props {
  readonly model: SemiconductorModel
  readonly eg: number
  readonly muMode: 'free' | 'equilibrium'
  readonly amplifyTails: boolean
  readonly highlight: QuantityId | null
  readonly onPickMu: (muEv: number) => void
  readonly onNudgeMu: (dir: number) => void
}

export function DosAndOccupancyView({
  model,
  eg,
  muMode,
  amplifyTails,
  highlight,
  onPickMu,
  onNudgeMu
}: Props): JSX.Element {
  const dragging = useRef(false)
  const sizeRef = useRef<CanvasSize>({ w: 400, h: 200 })

  const { dosSample, summary } = model

  const canvasRef = useCanvasDraw((ctx, size) => {
    sizeRef.current = size
    drawDosPlot(ctx, size, model, eg, muMode, amplifyTails, highlight)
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

  const handleKeyDown = (e: KeyboardEvent<HTMLCanvasElement>): void => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      onNudgeMu(-1)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      onNudgeMu(1)
    }
  }

  return (
    <canvas
      ref={canvasRef}
      className="sc-canvas"
      tabIndex={0}
      role="slider"
      aria-label={s.scene.dosAria}
      aria-valuemin={dosSample.eMin}
      aria-valuemax={dosSample.eMax}
      aria-valuenow={Number(summary.muEv.toFixed(3))}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
    />
  )
}

function drawDosPlot(
  ctx: CanvasRenderingContext2D,
  size: CanvasSize,
  model: SemiconductorModel,
  eg: number,
  muMode: 'free' | 'equilibrium',
  amplifyTails: boolean,
  highlight: QuantityId | null
): void {
  const { w, h } = size
  if (w < 20 || h < 20) return

  const padL = SC_PLOT_PAD_L
  const padR = SC_PLOT_PAD_R
  const padT = 22
  const padB = 26
  const plotW = Math.max(10, w - padL - padR)
  const plotH = Math.max(10, h - padT - padB)
  const baseY = h - padB

  const { dosSample, summary } = model
  const { energy, dosC, dosV, fermi, occupiedC, emptyV, dosMax, eMin, eMax } = dosSample
  const eSpan = eMax - eMin || 1

  const xOf = (e: number): number => padL + ((e - eMin) / eSpan) * plotW
  const yOfDos = (g: number): number => baseY - Math.min(1.02, g / (dosMax || 1)) * (plotH * 0.92)
  const yOfF = (f: number): number => baseY - f * (plotH * 0.92)

  // 1. Fascia del gap proibito [0, E_g]
  const xEv = xOf(0)
  const xEc = xOf(eg)
  if (xEc > xEv + 2) {
    ctx.fillStyle = withAlpha(TOKENS.line, 0.28)
    ctx.fillRect(xEv, padT, xEc - xEv, plotH)
    if (xEc - xEv > 58) {
      ctx.font = sansFont(10.5)
      ctx.fillStyle = TOKENS.dim
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      ctx.fillText(s.scene.gapLabel, (xEv + xEc) / 2, padT + 4)
    }
  }

  // 2. Griglia verticale sottile per E (eV) e linee di bordo E_V, E_C
  const eStep = niceStep(eSpan, Math.max(4, Math.floor(plotW / 85)))
  const firstTick = Math.ceil(eMin / eStep) * eStep
  ctx.lineWidth = 1
  for (let e = firstTick; e <= eMax + 1e-9; e += eStep) {
    const x = Math.round(xOf(e)) + 0.5
    ctx.strokeStyle = withAlpha(TOKENS.line, 0.45)
    ctx.beginPath()
    ctx.moveTo(x, padT)
    ctx.lineTo(x, baseY)
    ctx.stroke()

    ctx.font = sansFont(10)
    ctx.fillStyle = TOKENS.muted
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.fillText(formatNumber(e, eStep < 0.5 ? 1 : 0), x, baseY + 5)
  }

  // Linee verticali nette su E_V = 0 ed E_C = E_g
  ctx.save()
  ctx.strokeStyle = withAlpha(QUANTITIES.E.color, highlight === 'E' ? 0.85 : 0.45)
  ctx.setLineDash([3, 3])
  ctx.beginPath()
  ctx.moveTo(xEv, padT)
  ctx.lineTo(xEv, baseY)
  ctx.moveTo(xEc, padT)
  ctx.lineTo(xEc, baseY)
  ctx.stroke()
  ctx.restore()

  // 3. Fattore comune per rendere visibili eventuali code termiche (preserva il rapporto n / p)
  let tailGain = 1
  if (amplifyTails && dosMax > 0) {
    let maxObs = 0
    for (let i = 0; i < energy.length; i++) {
      if (occupiedC[i] > maxObs) maxObs = occupiedC[i]
      if (emptyV[i] > maxObs) maxObs = emptyV[i]
    }
    if (maxObs > 1e-30 && maxObs < 0.25 * dosMax) {
      tailGain = Math.min(1e9, (0.48 * dosMax) / maxObs)
    }
  }

  // 4. Riempimento degli elettroni rimasti in VB: f(E) * g_V(E)
  ctx.fillStyle = withAlpha(QUANTITIES.E.color, 0.14)
  ctx.beginPath()
  let startedVbFill = false
  for (let i = 0; i < energy.length; i++) {
    if (energy[i] > 0) break
    const x = xOf(energy[i])
    const y = yOfDos(fermi[i] * dosV[i])
    if (!startedVbFill) {
      ctx.moveTo(x, baseY)
      ctx.lineTo(x, y)
      startedVbFill = true
    } else {
      ctx.lineTo(x, y)
    }
  }
  if (startedVbFill) {
    ctx.lineTo(xEv, baseY)
    ctx.closePath()
    ctx.fill()
  }

  // 5. Area delle lacune in VB: [1 - f(E)] * g_V(E) (colore p)
  const pHl = highlight === 'p'
  ctx.fillStyle = withAlpha(QUANTITIES.p.color, pHl ? 0.72 : 0.48)
  ctx.beginPath()
  let startedHoles = false
  for (let i = 0; i < energy.length; i++) {
    if (energy[i] > 0) break
    const x = xOf(energy[i])
    const y = yOfDos(Math.min(dosV[i], emptyV[i] * tailGain))
    if (!startedHoles) {
      ctx.moveTo(x, baseY)
      ctx.lineTo(x, y)
      startedHoles = true
    } else {
      ctx.lineTo(x, y)
    }
  }
  if (startedHoles) {
    ctx.lineTo(xEv, baseY)
    ctx.closePath()
    ctx.fill()
  }

  // Contorno nitido dell'area lacune
  ctx.strokeStyle = QUANTITIES.p.color
  ctx.lineWidth = pHl ? 2.2 : 1.5
  ctx.beginPath()
  let holeLineStarted = false
  for (let i = 0; i < energy.length; i++) {
    if (energy[i] > 0) break
    const val = Math.min(dosV[i], emptyV[i] * tailGain)
    const x = xOf(energy[i])
    const y = yOfDos(val)
    if (!holeLineStarted) {
      ctx.moveTo(x, y)
      holeLineStarted = true
    } else {
      ctx.lineTo(x, y)
    }
  }
  ctx.stroke()

  // 6. Area degli elettroni in CB: f(E) * g_C(E) (colore n)
  const nHl = highlight === 'n'
  ctx.fillStyle = withAlpha(QUANTITIES.n.color, nHl ? 0.72 : 0.48)
  ctx.beginPath()
  let startedElec = false
  for (let i = 0; i < energy.length; i++) {
    if (energy[i] < eg) continue
    const x = xOf(energy[i])
    const y = yOfDos(Math.min(dosC[i], occupiedC[i] * tailGain))
    if (!startedElec) {
      ctx.moveTo(xEc, baseY)
      ctx.lineTo(x, y)
      startedElec = true
    } else {
      ctx.lineTo(x, y)
    }
  }
  if (startedElec) {
    ctx.lineTo(xOf(eMax), baseY)
    ctx.closePath()
    ctx.fill()
  }

  // Contorno nitido dell'area elettroni
  ctx.strokeStyle = QUANTITIES.n.color
  ctx.lineWidth = nHl ? 2.2 : 1.5
  ctx.beginPath()
  let elecLineStarted = false
  for (let i = 0; i < energy.length; i++) {
    if (energy[i] < eg) continue
    const val = Math.min(dosC[i], occupiedC[i] * tailGain)
    const x = xOf(energy[i])
    const y = yOfDos(val)
    if (!elecLineStarted) {
      ctx.moveTo(x, y)
      elecLineStarted = true
    } else {
      ctx.lineTo(x, y)
    }
  }
  ctx.stroke()

  // 7. Inviliuppi DOS g_V(E) e g_C(E) (colore E)
  ctx.strokeStyle = QUANTITIES.E.color
  ctx.lineWidth = highlight === 'E' || highlight === 'mstar' || highlight === 'mh' ? 2.4 : 1.7
  // g_V
  ctx.beginPath()
  let startedGv = false
  for (let i = 0; i < energy.length; i++) {
    if (energy[i] > 0) break
    const x = xOf(energy[i])
    const y = yOfDos(dosV[i])
    if (!startedGv) {
      ctx.moveTo(x, y)
      startedGv = true
    } else {
      ctx.lineTo(x, y)
    }
  }
  ctx.lineTo(xEv, baseY)
  ctx.stroke()

  // g_C
  ctx.beginPath()
  ctx.moveTo(xEc, baseY)
  for (let i = 0; i < energy.length; i++) {
    if (energy[i] < eg) continue
    ctx.lineTo(xOf(energy[i]), yOfDos(dosC[i]))
  }
  ctx.stroke()

  // 8. Curva di Fermi–Dirac f(E, μ, T) sovrapposta sull'intero asse E (colore EF)
  const efHl = highlight === 'EF' || highlight === 'T'
  ctx.strokeStyle = QUANTITIES.EF.color
  ctx.lineWidth = efHl ? 2.8 : 2.1
  ctx.beginPath()
  for (let i = 0; i < energy.length; i++) {
    const x = xOf(energy[i])
    const y = yOfF(fermi[i])
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()

  // 9. Linea verticale interattiva di μ + pallino su f(μ) = 0,5
  const xMu = xOf(summary.muEv)
  const yHalf = yOfF(0.5)
  ctx.save()
  ctx.strokeStyle = withAlpha(QUANTITIES.EF.color, efHl ? 0.95 : 0.75)
  ctx.lineWidth = efHl ? 1.8 : 1.3
  if (muMode === 'equilibrium') ctx.setLineDash([4, 3])
  ctx.beginPath()
  ctx.moveTo(xMu, padT)
  ctx.lineTo(xMu, baseY)
  ctx.stroke()
  ctx.restore()

  ctx.fillStyle = QUANTITIES.EF.color
  ctx.beginPath()
  ctx.arc(xMu, yHalf, efHl ? 5 : 4, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = TOKENS.bg
  ctx.lineWidth = 1.5
  ctx.stroke()

  // Etichetta μ in alto
  drawMathText(ctx, 'μ', xMu, padT - 6, {
    color: QUANTITIES.EF.color,
    size: 13,
    align: 'center',
    backdrop: TOKENS.bg
  })

  // Etichette E_V ed E_C
  drawMathText(ctx, 'E_V', xEv, padT - 6, {
    color: QUANTITIES.E.color,
    size: 11,
    align: 'center',
    backdrop: TOKENS.bg
  })
  drawMathText(ctx, 'E_C', xEc, padT - 6, {
    color: QUANTITIES.E.color,
    size: 11,
    align: 'center',
    backdrop: TOKENS.bg
  })

  // 10. Assi e scala destra di f(E) ∈ [0, 1]
  ctx.strokeStyle = TOKENS.lineStrong
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(padL, padT)
  ctx.lineTo(padL, baseY)
  ctx.lineTo(w - padR, baseY)
  ctx.moveTo(w - padR, padT)
  ctx.lineTo(w - padR, baseY)
  ctx.stroke()

  // Tacche f(E) = 0, 0.5, 1 sull'asse destro
  for (const fv of [0, 0.5, 1]) {
    const yf = yOfF(fv)
    ctx.strokeStyle = withAlpha(QUANTITIES.EF.color, 0.6)
    ctx.beginPath()
    ctx.moveTo(w - padR, yf)
    ctx.lineTo(w - padR + 4, yf)
    ctx.stroke()
    ctx.font = sansFont(9.5)
    ctx.fillStyle = QUANTITIES.EF.color
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillText(formatNumber(fv, fv === 0.5 ? 1 : 0), w - padR + 6, yf)
  }

  // Titoli assi
  ctx.font = sansFont(10.5)
  ctx.fillStyle = QUANTITIES.E.color
  ctx.textAlign = 'right'
  ctx.textBaseline = 'bottom'
  ctx.fillText(s.scene.dosAxis, padL - 6, padT + 10)

  ctx.fillStyle = QUANTITIES.EF.color
  ctx.textAlign = 'left'
  ctx.textBaseline = 'bottom'
  ctx.fillText(s.scene.fermiLabel, w - padR + 6, padT + 2)

  ctx.fillStyle = TOKENS.muted
  ctx.textAlign = 'right'
  ctx.textBaseline = 'bottom'
  ctx.fillText(s.scene.eAxis, w - padR - 4, baseY - 4)

  // Badge amplificazione code se attivo
  if (tailGain > 1.05) {
    const factorStr =
      tailGain >= 1e3 ? tailGain.toExponential(0) : formatNumber(tailGain, 0)
    const label = s.scene.amplifiedBadge(factorStr)
    ctx.font = sansFont(10)
    const tw = ctx.measureText(label).width
    const bx = w - padR - tw - 14
    const by = padT + 5
    ctx.fillStyle = withAlpha(TOKENS.raised, 0.9)
    ctx.strokeStyle = withAlpha(QUANTITIES.EF.color, 0.45)
    ctx.lineWidth = 1
    ctx.fillRect(bx, by, tw + 10, 17)
    ctx.strokeRect(bx, by, tw + 10, 17)
    ctx.fillStyle = QUANTITIES.EF.color
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, bx + 5, by + 8.5)
  }
}
