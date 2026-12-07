/**
 * Vista 2 — «Esito» su Canvas 2D:
 * - A sinistra: cerchio unitario nel piano complesso con il fasore e^{ik·passo} (colore `k`)
 *   se ψ è di Bloch, oppure la nuvola dei rapporti ψ(x+p)/ψ(x) se non lo è.
 * - A destra (se è di Bloch): u_k(x) = e^{−ikx}ψ(x) su 3 celle [0, 3·passo] affiancata
 *   alla sovrapposizione in trasparenza delle 3 celle su [0, passo] (si vede che coincidono).
 * - A destra (se non è di Bloch): riquadro informativo con |ψ(x)|² su 3 celle per chiarire
 *   perché la sola periodicità di |ψ|² non basta.
 */
import { memo, type JSX } from 'react'
import { formatNumber } from '../../ui/format'
import { quantityColor, toneColor, TOKENS, type QuantityId } from '../../ui/theme'
import { drawMathText, drawRichText, sansFont, useCanvasDraw, withAlpha } from '../../viz/canvas'
import { drawArrow } from '../../viz/plot'
import type { BlochTestModel } from './model'
import { NUMERICS } from './manifest'
import { strings as s } from './strings'

export interface VerdictViewProps {
  readonly model: BlochTestModel
  readonly highlight: QuantityId | null
}

const DIM = 0.25
const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x))

function formatComplexCompact(re: number, im: number): string {
  const reClean = Math.abs(re) < 0.005 ? 0 : re
  const imClean = Math.abs(im) < 0.005 ? 0 : im
  if (imClean === 0) return formatNumber(reClean, 2)
  const sign = imClean >= 0 ? '+' : '−'
  return `${formatNumber(reClean, 2)} ${sign} ${formatNumber(Math.abs(imClean), 2)}i`
}

export const VerdictView = memo(function VerdictView(props: VerdictViewProps): JSX.Element {
  const canvasRef = useCanvasDraw((ctx, { w, h }) => {
    const m = props.model
    const hl = props.highlight
    const em = (q: QuantityId): number => (hl === null || hl === q ? 1 : DIM)

    const colA = quantityColor('a')
    const colK = quantityColor('k')
    const colPsi = quantityColor('psi')
    const colPale = toneColor('smoothWavefunction')

    const leftW = clamp(Math.round(w * 0.33), 146, 224)
    const dividerX = leftW
    const rightX0 = dividerX + 14
    const rightW = Math.max(120, w - rightX0 - 12)

    // -------------------------------------------------------------------------
    // SINISTRA: Cerchio unitario + fasore (se Bloch) o nuvola (se non Bloch)
    // -------------------------------------------------------------------------
    {
      const cx = Math.round(leftW * 0.5)
      const topLabelY = 14
      const botLabelY = h - 8
      const availR = Math.max(30, Math.min((leftW - 26) * 0.38, (h - 52) * 0.39))
      const R = clamp(availR, 30, 74)
      const cy = Math.round((topLabelY + 6 + botLabelY - 14) * 0.5)

      ctx.save()
      ctx.font = sansFont(10.5, 600)
      ctx.fillStyle = TOKENS.muted
      ctx.textAlign = 'center'
      ctx.textBaseline = 'alphabetic'
      ctx.fillText(s.scene.phasorPanelTitle, cx, topLabelY)

      // Assi Re e Im
      const axisSpan = R * 1.24
      ctx.strokeStyle = withAlpha(TOKENS.lineStrong, 0.85)
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(cx - axisSpan, cy + 0.5)
      ctx.lineTo(cx + axisSpan, cy + 0.5)
      ctx.moveTo(cx + 0.5, cy - axisSpan)
      ctx.lineTo(cx + 0.5, cy + axisSpan)
      ctx.stroke()

      // Etichette 1, −1, i staccate dal cerchio unitario
      ctx.font = sansFont(9.5)
      ctx.fillStyle = TOKENS.dim
      ctx.textAlign = 'left'
      ctx.textBaseline = 'bottom'
      ctx.fillText('1', cx + R + 6, cy - 3)
      ctx.textAlign = 'right'
      ctx.fillText('−1', cx - R - 6, cy - 3)
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      ctx.fillText('i', cx + 5, cy - R - 6)

      // Cerchio unitario |ρ| = 1
      ctx.strokeStyle = m.isBloch ? TOKENS.lineStrong : TOKENS.muted
      ctx.lineWidth = 1.25
      ctx.setLineDash(m.isBloch ? [] : [4, 3])
      ctx.beginPath()
      ctx.arc(cx, cy, R, 0, 2 * Math.PI)
      ctx.stroke()
      ctx.setLineDash([])

      if (m.isBloch && m.ratio !== null) {
        const [re, im] = m.ratio
        const angle = (m.phaseOverPi ?? Math.atan2(im, re) / Math.PI) * Math.PI

        // Arco dell'angolo θ = k·passo
        ctx.globalAlpha = em('k')
        if (Math.abs(angle) > 0.04) {
          ctx.fillStyle = withAlpha(colK, 0.14)
          ctx.beginPath()
          ctx.moveTo(cx, cy)
          ctx.arc(cx, cy, R * 0.34, 0, -angle, angle > 0)
          ctx.closePath()
          ctx.fill()

          ctx.strokeStyle = withAlpha(colK, 0.65)
          ctx.lineWidth = 1.3
          ctx.beginPath()
          ctx.arc(cx, cy, R * 0.34, 0, -angle, angle > 0)
          ctx.stroke()
        }

        const tx = cx + R * re
        const ty = cy - R * im
        drawArrow(ctx, cx, cy, tx, ty, {
          color: colK,
          width: hl === 'k' ? 2.8 : 2.2,
          head: 8,
          alpha: em('k')
        })
        ctx.fillStyle = colK
        ctx.beginPath()
        ctx.arc(tx, ty, 3, 0, 2 * Math.PI)
        ctx.fill()

        const factorPrefix = m.periodFactor === 2 ? 'e^{i2ka}' : 'e^{ika}'
        const factorStr = `${factorPrefix} = ${formatComplexCompact(re, im)}`
        drawMathText(ctx, factorStr, cx, botLabelY, {
          color: colK,
          size: w < 520 ? 10.5 : 11.5,
          align: 'center'
        })
      } else {
        // Nuvola dei rapporti campionati sul piano complesso
        let hasLeftOverflow = false
        let hasRightOverflow = false
        for (const [re, im] of m.cloudPoints) {
          if (Math.abs(re) > 1.32 || Math.abs(im) > 1.32) {
            if (re < -1.32) hasLeftOverflow = true
            if (re > 1.32) hasRightOverflow = true
            continue
          }
          const px = cx + R * re
          const py = cy - R * im
          ctx.fillStyle = withAlpha(TOKENS.textSoft, 0.72)
          ctx.beginPath()
          ctx.arc(px, py, 2.4, 0, 2 * Math.PI)
          ctx.fill()
        }
        if (hasLeftOverflow) {
          drawArrow(ctx, cx - R * 1.15, cy, cx - R * 1.34, cy, { color: TOKENS.muted, width: 1.4, head: 5 })
        }
        if (hasRightOverflow) {
          drawArrow(ctx, cx + R * 1.15, cy, cx + R * 1.34, cy, { color: TOKENS.muted, width: 1.4, head: 5 })
        }
        ctx.font = sansFont(11, 500)
        ctx.fillStyle = TOKENS.muted
        ctx.textAlign = 'center'
        ctx.textBaseline = 'alphabetic'
        ctx.fillText(s.scene.phasorNonConst, cx, botLabelY)
      }
      ctx.restore()
    }

    // Divisore verticale tra fasore e u_k
    ctx.strokeStyle = TOKENS.line
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(dividerX + 0.5, 8)
    ctx.lineTo(dividerX + 0.5, h - 8)
    ctx.stroke()

    // -------------------------------------------------------------------------
    // DESTRA: u_k(x) su 3 celle + 3 celle sovrapposte in trasparenza (o spiegazione)
    // -------------------------------------------------------------------------
    if (m.isBloch && m.uWave !== null) {
      const gapSub = rightW < 280 ? 12 : 16
      const box3W = Math.round((rightW - gapSub) * 0.61)
      const box1W = Math.max(70, rightW - gapSub - box3W)
      const x3 = rightX0
      const x1 = x3 + box3W + gapSub

      const topY = 26
      const botY = h - 22
      const plotH = Math.max(48, botY - topY)
      const midY = Math.round((topY + botY) * 0.5)
      const scale = Math.max(8, (plotH * 0.43) / Math.max(1.2, m.uMaxAbs))
      const uRe = m.uWave.re
      const uIm = m.uWave.im
      const nCell = m.uSamplesPerCell
      const nTotal = m.uCellGrid.length
      const pSpan = NUMERICS.uCells * m.periodFactor

      // 1) Sottopannello 3 celle [0, 3·passo]
      {
        const compactTitle = box3W < 230
        drawRichText(ctx, s.scene.uPanelTitle(compactTitle), x3, 14, {
          size: w < 520 ? 10.5 : 11.5,
          color: withAlpha(colPsi, em('psi')),
          align: 'left'
        })

        // Legenda — Re -- Im nella riga di intestazione a destra (mai sui numeri 0, a, 2a, 3a)
        ctx.save()
        ctx.font = sansFont(9.5)
        ctx.fillStyle = TOKENS.muted
        ctx.textAlign = 'right'
        ctx.textBaseline = 'alphabetic'
        ctx.fillText(s.scene.reImLegend, x3 + box3W, 14)
        ctx.restore()

        // Guide verticali di cella (0, p, 2p, 3p)
        for (let kCell = 0; kCell <= NUMERICS.uCells; kCell++) {
          const cxCell = x3 + (kCell / NUMERICS.uCells) * box3W
          ctx.strokeStyle = withAlpha(colA, hl === 'a' ? 0.7 : 0.25)
          ctx.lineWidth = hl === 'a' ? 1.5 : 1
          ctx.beginPath()
          ctx.moveTo(Math.round(cxCell) + 0.5, topY)
          ctx.lineTo(Math.round(cxCell) + 0.5, botY)
          ctx.stroke()

          const mult = kCell * m.periodFactor
          const lbl = mult === 0 ? '0' : mult === 1 ? 'a' : `${mult}a`
          drawMathText(ctx, lbl, cxCell, botY + 13, {
            color: withAlpha(colA, em('a')),
            size: 10,
            align: 'center'
          })
        }

        // Linea dello zero
        ctx.strokeStyle = withAlpha(TOKENS.dim, 0.55)
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(x3, midY + 0.5)
        ctx.lineTo(x3 + box3W, midY + 0.5)
        ctx.stroke()

        ctx.save()
        ctx.beginPath()
        ctx.rect(x3, topY - 4, box3W, plotH + 8)
        ctx.clip()
        ctx.globalAlpha = em('psi')

        // Im u_k tratteggiata
        ctx.strokeStyle = withAlpha(colPsi, m.isComplex || m.candidateId === 'cos-pi' || m.candidateId === 'cos-half-pi' ? 0.8 : 0.4)
        ctx.lineWidth = 1.4
        ctx.setLineDash([2.5, 3])
        ctx.beginPath()
        for (let i = 0; i < nTotal; i++) {
          const px = x3 + (m.uCellGrid[i] / pSpan) * box3W
          const py = midY - uIm[i] * scale
          if (i === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        ctx.stroke()
        ctx.setLineDash([])

        // Re u_k continua
        ctx.strokeStyle = colPsi
        ctx.lineWidth = hl === 'psi' ? 2.4 : 1.9
        ctx.beginPath()
        for (let i = 0; i < nTotal; i++) {
          const px = x3 + (m.uCellGrid[i] / pSpan) * box3W
          const py = midY - uRe[i] * scale
          if (i === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        ctx.stroke()
        ctx.restore()
      }

      // 2) Sottopannello: le 3 celle sovrapposte in trasparenza su [0, passo]
      {
        ctx.save()
        ctx.font = sansFont(w < 520 ? 10 : 10.5, 600)
        ctx.fillStyle = TOKENS.textSoft
        ctx.textAlign = 'center'
        ctx.textBaseline = 'alphabetic'
        ctx.fillText(s.scene.uOverlayTitle, x1 + box1W * 0.5, 14)

        // Riquadro della cella singola
        ctx.strokeStyle = withAlpha(colA, hl === 'a' ? 0.7 : 0.35)
        ctx.lineWidth = 1
        ctx.strokeRect(Math.round(x1) + 0.5, topY, box1W, plotH)

        // Zero line
        ctx.strokeStyle = withAlpha(TOKENS.dim, 0.55)
        ctx.beginPath()
        ctx.moveTo(x1, midY + 0.5)
        ctx.lineTo(x1 + box1W, midY + 0.5)
        ctx.stroke()

        // Tacche 0 e a (o 2a) e stato «coincidono ✓» centrato tra le tacche
        drawMathText(ctx, '0', x1, botY + 13, { color: withAlpha(colA, em('a')), size: 10, align: 'center' })
        drawMathText(ctx, m.periodFactor === 2 ? '2a' : 'a', x1 + box1W, botY + 13, {
          color: withAlpha(colA, em('a')),
          size: 10,
          align: 'center'
        })
        ctx.font = sansFont(9.5, 600)
        ctx.fillStyle = TOKENS.textSoft
        ctx.textAlign = 'center'
        ctx.textBaseline = 'alphabetic'
        ctx.fillText(s.scene.uOverlayMatch, x1 + box1W * 0.5, botY + 13)

        ctx.beginPath()
        ctx.rect(x1, topY - 4, box1W, plotH + 8)
        ctx.clip()

        // Sovrappone cella 1, cella 2 e cella 3 con spessore decrescente e trasparenza
        const layers = [
          { offset: 0, width: 5.5, alpha: 0.25, color: colPale },
          { offset: nCell, width: 3.2, alpha: 0.45, color: colPsi },
          { offset: 2 * nCell, width: 1.5, alpha: 0.95, color: colPsi }
        ] as const

        for (const layer of layers) {
          ctx.globalAlpha = em('psi') * layer.alpha
          // Im tratteggiata
          ctx.strokeStyle = layer.color
          ctx.lineWidth = Math.max(1.1, layer.width * 0.65)
          ctx.setLineDash([2.5, 3])
          ctx.beginPath()
          for (let j = 0; j <= nCell; j++) {
            const px = x1 + (j / nCell) * box1W
            const py = midY - uIm[layer.offset + j] * scale
            if (j === 0) ctx.moveTo(px, py)
            else ctx.lineTo(px, py)
          }
          ctx.stroke()
          ctx.setLineDash([])

          // Re continua
          ctx.strokeStyle = layer.color
          ctx.lineWidth = layer.width
          ctx.beginPath()
          for (let j = 0; j <= nCell; j++) {
            const px = x1 + (j / nCell) * box1W
            const py = midY - uRe[layer.offset + j] * scale
            if (j === 0) ctx.moveTo(px, py)
            else ctx.lineTo(px, py)
          }
          ctx.stroke()
        }

        ctx.restore()
      }
    } else {
      // Non è di Bloch: mostra |ψ(x)|² su 3 celle + nota didattica sul perché non basta
      const pad = 8
      const cardX = rightX0
      const cardY = 8
      const cardW = rightW
      const cardH = Math.max(60, h - 16)

      ctx.save()
      ctx.fillStyle = TOKENS.raised
      ctx.strokeStyle = TOKENS.line
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.roundRect(cardX, cardY, cardW, cardH, 6)
      ctx.fill()
      ctx.stroke()

      const msg = m.candidateId === 'quad-phase' ? s.scene.noUForQuadPhase : s.scene.noUForHalfCos
      const textX = cardX + 12
      const maxTextW = Math.max(80, cardW - 24)
      const wrapped = wrapWords(ctx, msg, maxTextW, 11.5)
      ctx.font = sansFont(11.5)
      ctx.fillStyle = TOKENS.textSoft
      ctx.textAlign = 'left'
      ctx.textBaseline = 'alphabetic'
      let ty = cardY + 22
      for (const line of wrapped) {
        ctx.fillText(line, textX, ty)
        ty += 16
      }

      // Mini grafico di |ψ(x)|² su [0, 3a]
      const gTop = Math.max(ty + 10, cardY + Math.round(cardH * 0.44))
      const gBot = cardY + cardH - 22
      if (gBot - gTop >= 28) {
        const gLeft = cardX + 26
        const gRight = cardX + cardW - pad - 6
        const gW = gRight - gLeft
        const rc = m.ratioCurve
        let maxDen = 1.1
        const dens: number[] = []
        const cPts: number[] = []
        for (let i = 0; i < m.cellGrid.length; i++) {
          const c = m.cellGrid[i]
          if (c < 0 || c > 3) continue
          const d = rc.fRe[i] * rc.fRe[i] + rc.fIm[i] * rc.fIm[i]
          if (d > maxDen) maxDen = d
          dens.push(d)
          cPts.push(c)
        }
        const YD = (d: number): number => gBot - (d / (maxDen * 1.15)) * (gBot - gTop)

        ctx.strokeStyle = TOKENS.lineStrong
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(gLeft, gTop)
        ctx.lineTo(gLeft, gBot + 0.5)
        ctx.lineTo(gRight, gBot + 0.5)
        ctx.stroke()

        for (let cell = 0; cell <= 3; cell++) {
          const gx = gLeft + (cell / 3) * gW
          ctx.strokeStyle = withAlpha(colA, 0.25)
          ctx.beginPath()
          ctx.moveTo(Math.round(gx) + 0.5, gTop)
          ctx.lineTo(Math.round(gx) + 0.5, gBot)
          ctx.stroke()
          drawMathText(ctx, cell === 0 ? '0' : cell === 1 ? 'a' : `${cell}a`, gx, gBot + 13, {
            color: colA,
            size: 9.5,
            align: 'center'
          })
        }

        // Area riempita |ψ|² (colore psi)
        if (cPts.length > 1) {
          ctx.save()
          ctx.beginPath()
          ctx.moveTo(gLeft, gBot)
          for (let i = 0; i < cPts.length; i++) {
            ctx.lineTo(gLeft + (cPts[i] / 3) * gW, YD(dens[i]))
          }
          ctx.lineTo(gRight, gBot)
          ctx.closePath()
          ctx.fillStyle = withAlpha(colPsi, 0.16)
          ctx.fill()

          ctx.strokeStyle = colPsi
          ctx.lineWidth = 1.8
          ctx.beginPath()
          for (let i = 0; i < cPts.length; i++) {
            const px = gLeft + (cPts[i] / 3) * gW
            const py = YD(dens[i])
            if (i === 0) ctx.moveTo(px, py)
            else ctx.lineTo(px, py)
          }
          ctx.stroke()
          ctx.restore()
        }

        drawMathText(ctx, '|ψ(x)|²', gLeft + 5, gTop + 9, {
          color: colPsi,
          size: 10.5,
          align: 'left',
          backdrop: TOKENS.raised
        })
      }
      ctx.restore()
    }

    return false
  })

  return <canvas ref={canvasRef} className="real-canvas bloch-test-canvas2" role="img" aria-label={s.scene.view2Aria} />
})

function wrapWords(ctx: CanvasRenderingContext2D, text: string, maxW: number, size: number): string[] {
  ctx.font = sansFont(size)
  const words = text.split(/\s+/)
  const lines: string[] = []
  let curr = ''
  for (const w of words) {
    const test = curr ? `${curr} ${w}` : w
    if (ctx.measureText(test).width <= maxW) {
      curr = test
    } else {
      if (curr) lines.push(curr)
      curr = w
    }
  }
  if (curr) lines.push(curr)
  return lines
}
