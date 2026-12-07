/**
 * Canvas per la miniatura a riposo e l'anteprima ciclica animata dei capitoli.
 * Supporta la transizione morbida (cross-fade interpolata) tra le sezioni e
 * adatta i margini interni sia alla vista ampia a riposo sia alla vista compatta
 * durante l'anteprima. Se i dati hanno un disegno libero (`draw`), lo usa al
 * posto delle curve.
 */
import type { JSX } from 'react'
import { QUANTITIES, TOKENS } from '../ui/theme'
import { drawMathText, useCanvasDraw, withAlpha, type CanvasSize } from '../viz/canvas'
import type { MethodPreviewData } from './curves'

interface BandPreviewCanvasProps {
  readonly current: MethodPreviewData
  readonly next?: MethodPreviewData | null
  readonly fadeProgress?: number
  readonly compact?: boolean
}

export function BandPreviewCanvas({
  current,
  next = null,
  fadeProgress = 0,
  compact = false
}: BandPreviewCanvasProps): JSX.Element {
  const canvasRef = useCanvasDraw((ctx, size) => {
    const { w, h } = size
    if (w <= 0 || h <= 0) return false

    ctx.clearRect(0, 0, w, h)

    if (!next || fadeProgress <= 0) {
      drawMethodBands(ctx, current, size, 1, compact)
    } else if (fadeProgress >= 1) {
      drawMethodBands(ctx, next, size, 1, compact)
    } else {
      drawMethodBands(ctx, current, size, 1 - fadeProgress, compact)
      drawMethodBands(ctx, next, size, fadeProgress, compact)
    }

    return false
  })

  return <canvas ref={canvasRef} className="band-preview-canvas" aria-hidden="true" />
}

function drawMethodBands(
  ctx: CanvasRenderingContext2D,
  data: MethodPreviewData,
  size: CanvasSize,
  alpha: number,
  compact: boolean
): void {
  if (alpha <= 0.005) return

  // Disegno libero (miniature di «Teorema di Bloch» e «Cristallografia»): sostituisce le curve
  if (data.draw) {
    ctx.save()
    ctx.globalAlpha = alpha
    data.draw(ctx, size)
    ctx.restore()
    return
  }

  ctx.save()
  ctx.globalAlpha = alpha

  const padLeft = 20
  const padRight = 16
  // In anteprima il tag del metodo sta in alto a destra: lasciamo respiro sopra le curve
  const padTop = compact ? Math.min(24, Math.max(18, size.h * 0.22)) : 18
  const padBottom = compact ? 18 : 24

  const plotW = Math.max(10, size.w - padLeft - padRight)
  const plotH = Math.max(10, size.h - padTop - padBottom)
  const baseY = size.h - padBottom

  // Guide orizzontali leggerissime (stile lavagna) nella vista a riposo
  if (!compact && plotH >= 80) {
    ctx.strokeStyle = withAlpha(TOKENS.line, 0.4)
    ctx.lineWidth = 1
    for (const frac of [0.33, 0.67]) {
      const gy = Math.round(padTop + plotH * frac) + 0.5
      ctx.beginPath()
      ctx.moveTo(padLeft, gy)
      ctx.lineTo(size.w - padRight, gy)
      ctx.stroke()
    }
  }

  // Linea di base orizzontale
  ctx.strokeStyle = withAlpha(TOKENS.lineStrong, 0.85)
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(padLeft, Math.round(baseY) + 0.5)
  ctx.lineTo(size.w - padRight, Math.round(baseY) + 0.5)
  ctx.stroke()

  // Linee di simmetria verticali ed etichette k
  const labelSize = compact ? 9.5 : 10.5
  const labelY = size.h - (compact ? 4 : 6)
  for (const tick of data.kLabels) {
    const x = padLeft + tick.frac * plotW
    ctx.strokeStyle = withAlpha(TOKENS.line, 0.65)
    ctx.setLineDash([2, 3])
    ctx.beginPath()
    ctx.moveTo(x, padTop)
    ctx.lineTo(x, baseY)
    ctx.stroke()

    drawMathText(ctx, tick.label, x, labelY, {
      color: TOKENS.muted,
      size: labelSize,
      align: 'center'
    })
  }
  ctx.setLineDash([])

  // Disegno delle bande / rami calcolati
  ctx.lineWidth = compact ? 1.65 : 1.9
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  const eSpan = data.eMax - data.eMin || 1
  const fallbackColor = data.defaultColor ?? QUANTITIES.E.color
  data.bands.forEach((band, bandIdx) => {
    ctx.strokeStyle = data.bandColors?.[bandIdx] ?? fallbackColor
    ctx.beginPath()
    for (let i = 0; i < band.length; i++) {
      const x = padLeft + data.kNormalized[i] * plotW
      const y = baseY - ((band[i] - data.eMin) / eSpan) * plotH
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  })

  ctx.restore()
}
