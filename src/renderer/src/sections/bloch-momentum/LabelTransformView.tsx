/**
 * Vista 1 — «Due nomi, uno stato» su Canvas 2D:
 * finestra di 4 celle x ∈ [−0,5a, 3,5a] con guide sugli ioni (x = 0, a, 2a, 3a).
 * Tre fasce principali allineate verticalmente (quattro con lo strumento «p̂ψ»):
 *  1. ψ(x) (Re tono `realPartWave`, Im tratteggiata `psi`) — resta ferma al cambio di m;
 *  2. onda di partenza e^{i(k+mG)x} (Re continua, Im tratteggiata, colore `k`);
 *  3. parte periodica u_{k+mG}(x) = e^{−imGx}u_k(x) (Re continua, Im tratteggiata, colore `psi`);
 *  4. [opzionale] resto [p̂ψ − ħ(k+mG)ψ]/ħ in Å⁻¹ (`momentumRemainder1D`).
 * A lato della fascia 1, il riquadro dei pesi |c_G|² sulle 5 onde centrali (ascissa k + G in π/a)
 * con l'onda di partenza evidenziata e la percentuale sopra le tre barre più alte.
 */
import { memo, useRef, type JSX, type PointerEvent } from 'react'
import { formatNumber } from '../../ui/format'
import { quantityColor, toneColor, TOKENS, type QuantityId } from '../../ui/theme'
import { drawMathText, drawRichText, measureMathText, sansFont, useCanvasDraw, withAlpha } from '../../viz/canvas'
import { NUMERICS } from './manifest'
import type { PlaneWaveBar } from './model'
import { strings as s } from './strings'

export interface LabelTransformViewProps {
  readonly a: number
  readonly kFrac: number
  readonly m: number
  readonly mShown: number
  readonly cellGrid: Float64Array
  readonly psiRe: Float64Array
  readonly psiIm: Float64Array
  readonly planeWaveRe: Float64Array
  readonly planeWaveIm: Float64Array
  readonly uRe: Float64Array
  readonly uIm: Float64Array
  readonly uMaxAbs: number
  readonly weights: readonly PlaneWaveBar[]
  readonly top3WeightIndices: readonly number[]
  readonly showMomentum: boolean
  readonly remainderRe: Float64Array
  readonly remainderIm: Float64Array
  readonly remainderScaleMax: number
  readonly remainderIsZeroTarget: boolean
  readonly highlight: QuantityId | null
  readonly onPickM?: (m: number) => void
}

const DIM = 0.25
const MARGIN_LEFT = 102
const MARGIN_RIGHT = 12
const GAP_X = 12
const TOP_BAR_H = 26
const BOT_PAD = 6
const STRIP_GAP = 6

const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x))

interface StripBox {
  readonly top: number
  readonly h: number
}

interface ViewLayout {
  readonly waveLeft: number
  readonly waveRight: number
  readonly waveW: number
  readonly boxX: number
  readonly boxY: number
  readonly boxW: number
  readonly boxH: number
  readonly strips: readonly StripBox[]
}

function computeLayout(w: number, h: number, showMomentum: boolean): ViewLayout {
  const boxW = clamp(Math.round(w * 0.34), 166, 228)
  const waveLeft = w < 520 ? 96 : MARGIN_LEFT
  const boxX = w - MARGIN_RIGHT - boxW
  const waveRight = Math.max(waveLeft + 120, boxX - GAP_X)
  const waveW = waveRight - waveLeft

  const availH = Math.max(140, h - TOP_BAR_H - BOT_PAD)
  const weightsWeights = showMomentum ? [1, 1, 1, 0.84] : [1, 1, 1]
  const totalGap = (weightsWeights.length - 1) * STRIP_GAP
  const sumW = weightsWeights.reduce((acc, v) => acc + v, 0)
  const strips: StripBox[] = []
  let y = TOP_BAR_H
  for (let i = 0; i < weightsWeights.length; i++) {
    const sh = Math.max(34, ((availH - totalGap) * weightsWeights[i]) / sumW)
    strips.push({ top: y, h: sh })
    y += sh + STRIP_GAP
  }

  const boxY = TOP_BAR_H + 1
  const maxBoxH = showMomentum ? Math.max(118, h - boxY - 60) : Math.max(118, h - boxY - 38)
  const boxH = clamp(Math.round(availH * 0.6), 118, Math.min(162, maxBoxH))

  return { waveLeft, waveRight, waveW, boxX, boxY, boxW, boxH, strips }
}

function formatShortFrac(val: number): string {
  if (Math.abs(val) < 1e-6) return '0'
  if (Math.abs(val - Math.round(val)) < 1e-4) return String(Math.round(val))
  if (Math.abs(val * 10 - Math.round(val * 10)) < 1e-4) return formatNumber(val, 1)
  return formatNumber(val, 2)
}

function formatPct(weight: number): string {
  const pct = weight * 100
  if (pct >= 9.95) return `${Math.round(pct)}%`
  if (pct >= 0.05) return `${formatNumber(pct, 1)}%`
  return '0%'
}

export const LabelTransformView = memo(function LabelTransformView(props: LabelTransformViewProps): JSX.Element {
  const layoutRef = useRef<ViewLayout | null>(null)

  const canvasRef = useCanvasDraw((ctx, { w, h }) => {
    const p = props
    const L = computeLayout(w, h, p.showMomentum)
    layoutRef.current = L

    const hl = p.highlight
    const em = (q: QuantityId): number => (hl === null || hl === q ? 1 : DIM)
    const emAny = (...qs: QuantityId[]): number => (hl === null || qs.some((q) => hl === q) ? 1 : DIM)

    const colA = quantityColor('a')
    const colK = quantityColor('k')
    const colPsi = quantityColor('psi')
    const colE = quantityColor('E')
    const colReal = toneColor('realPartWave')

    const cMin = NUMERICS.cellsMin
    const cMax = NUMERICS.cellsMax
    const X = (c: number): number => L.waveLeft + ((c - cMin) / (cMax - cMin)) * L.waveW

    // -------------------------------------------------------------------------
    // Guide verticali sugli ioni (x = 0, a, 2a, 3a) e quota del passo a
    // -------------------------------------------------------------------------
    const lastStrip = L.strips[L.strips.length - 1]
    const botY = lastStrip.top + lastStrip.h - 2
    ctx.save()
    ctx.globalAlpha = hl === null || hl === 'a' ? 1 : 0.45
    ctx.strokeStyle = withAlpha(colA, hl === 'a' ? 0.68 : 0.24)
    ctx.lineWidth = hl === 'a' ? 1.5 : 1
    for (let i = 0; i <= 3; i++) {
      const px = Math.round(X(i)) + 0.5
      ctx.beginPath()
      ctx.moveTo(px, TOP_BAR_H)
      ctx.lineTo(px, botY)
      ctx.stroke()
    }
    // Ioni in neutro sulla riga superiore
    const ionY = 18
    ctx.globalAlpha = 1
    ctx.fillStyle = TOKENS.muted
    for (let i = 0; i <= 3; i++) {
      ctx.beginPath()
      ctx.arc(X(i), ionY, 3, 0, 2 * Math.PI)
      ctx.fill()
    }
    // Quota passo reticolare a tra lo ione 0 e lo ione 1, etichetta centrata sopra
    ctx.globalAlpha = em('a')
    const ax0 = X(0) + 5
    const ax1 = X(1) - 5
    ctx.strokeStyle = colA
    ctx.lineWidth = hl === 'a' ? 2 : 1.3
    ctx.beginPath()
    ctx.moveTo(ax0, ionY)
    ctx.lineTo(ax1, ionY)
    ctx.moveTo(ax0, ionY - 3)
    ctx.lineTo(ax0, ionY + 3)
    ctx.moveTo(ax1, ionY - 3)
    ctx.lineTo(ax1, ionY + 3)
    ctx.stroke()
    drawMathText(ctx, `a = ${formatNumber(p.a, 1)} Å`, (ax0 + ax1) / 2, ionY - 6, {
      color: colA,
      size: 10.5,
      align: 'center'
    })
    ctx.restore()

    // -------------------------------------------------------------------------
    // Riga identità in alto a destra: e^{i(k+mG)x} · u_{k+mG}(x) = ψ(x) ✓
    // -------------------------------------------------------------------------
    {
      const yId = 14
      const rightX = w - MARGIN_RIGHT
      ctx.save()
      ctx.font = sansFont(12, 600)
      const checkW = ctx.measureText(' ✓').width
      const psiLabel = 'ψ(x)'
      const eqText = ' = '
      const uLabel = s.scene.uMath
      const dotText = ' · '
      const pwLabel = s.scene.planeWaveMath

      const wPsi = measureMathText(ctx, psiLabel, 11)
      ctx.font = sansFont(11)
      const wEq = ctx.measureText(eqText).width
      const wU = measureMathText(ctx, uLabel, 11)
      const wDot = ctx.measureText(dotText).width
      const wPw = measureMathText(ctx, pwLabel, 11)

      let cx = rightX - checkW
      ctx.font = sansFont(12, 600)
      ctx.fillStyle = colE
      ctx.textAlign = 'left'
      ctx.textBaseline = 'alphabetic'
      ctx.fillText(' ✓', cx, yId)

      cx -= wPsi
      drawMathText(ctx, psiLabel, cx, yId, { color: colReal, size: 11, align: 'left' })

      cx -= wEq
      ctx.font = sansFont(11)
      ctx.fillStyle = TOKENS.muted
      ctx.fillText(eqText, cx, yId)

      cx -= wU
      drawMathText(ctx, uLabel, cx, yId, { color: colPsi, size: 11, align: 'left' })

      cx -= wDot
      ctx.font = sansFont(11)
      ctx.fillStyle = TOKENS.muted
      ctx.fillText(dotText, cx, yId)

      cx -= wPw
      drawMathText(ctx, pwLabel, cx, yId, { color: colK, size: 11, align: 'left' })
      ctx.restore()
    }

    // -------------------------------------------------------------------------
    // Helper per disegnare una fascia Re + Im
    // -------------------------------------------------------------------------
    const drawWaveStrip = (
      stripIdx: number,
      reData: Float64Array,
      imData: Float64Array,
      maxAbs: number,
      reColor: string,
      imColor: string,
      alpha: number,
      reWidth: number
    ): { midY: number } => {
      const st = L.strips[stripIdx]
      const midY = Math.round(st.top + st.h * 0.5)
      const scale = Math.max(8, (st.h * 0.43) / maxAbs)

      // Separatore superiore leggero (tranne fascia 1)
      if (stripIdx > 0) {
        ctx.strokeStyle = withAlpha(TOKENS.line, 0.75)
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(L.waveLeft, Math.round(st.top - STRIP_GAP * 0.5) + 0.5)
        ctx.lineTo(L.waveRight, Math.round(st.top - STRIP_GAP * 0.5) + 0.5)
        ctx.stroke()
      }

      // Asse zero neutro
      ctx.strokeStyle = withAlpha(TOKENS.dim, 0.5)
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(L.waveLeft, midY + 0.5)
      ctx.lineTo(L.waveRight, midY + 0.5)
      ctx.stroke()

      ctx.save()
      ctx.beginPath()
      ctx.rect(L.waveLeft, st.top, L.waveW, st.h)
      ctx.clip()
      ctx.globalAlpha = alpha

      // Im tratteggiata
      ctx.strokeStyle = withAlpha(imColor, 0.85)
      ctx.lineWidth = 1.4
      ctx.setLineDash([3, 3])
      ctx.beginPath()
      for (let i = 0; i < p.cellGrid.length; i++) {
        const px = X(p.cellGrid[i])
        const py = midY - imData[i] * scale
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
      ctx.setLineDash([])

      // Re continua
      ctx.strokeStyle = reColor
      ctx.lineWidth = reWidth
      ctx.beginPath()
      for (let i = 0; i < p.cellGrid.length; i++) {
        const px = X(p.cellGrid[i])
        const py = midY - reData[i] * scale
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
      ctx.restore()

      return { midY }
    }

    // FASCIA 1: ψ(x) (ferma!)
    {
      const { midY } = drawWaveStrip(
        0,
        p.psiRe,
        p.psiIm,
        p.uMaxAbs,
        colReal,
        colPsi,
        em('psi'),
        hl === 'psi' ? 2.5 : 2.0
      )
      const mx = L.waveLeft - 8
      ctx.save()
      ctx.globalAlpha = em('psi')
      drawPrefixedMath(ctx, s.scene.reWord, s.scene.psiMath, mx, midY - 3, { color: colReal, size: 11.5 })
      drawPrefixedMath(ctx, s.scene.imWord, s.scene.psiMath, mx, midY + 12, {
        color: colPsi,
        size: 11,
        dashSample: true
      })
      ctx.restore()
    }

    // FASCIA 2: onda di partenza e^{i(k+mG)x}
    {
      const alpha = emAny('k', 'a')
      const { midY } = drawWaveStrip(
        1,
        p.planeWaveRe,
        p.planeWaveIm,
        1.15,
        colK,
        colK,
        alpha,
        hl === 'k' || hl === 'a' ? 2.3 : 1.75
      )
      const mx = L.waveLeft - 8
      ctx.save()
      ctx.globalAlpha = alpha
      drawMathText(ctx, s.scene.planeWaveMath, mx, midY - 3, { color: colK, size: 11, align: 'right' })
      const kEffFrac = p.kFrac + 2 * p.mShown
      const kEffText = `${formatNumber(kEffFrac, 2)} π/a`
      drawMathText(ctx, kEffText, mx, midY + 12, {
        color: p.m !== 0 ? colA : colK,
        size: 10,
        align: 'right'
      })
      ctx.restore()
    }

    // FASCIA 3: parte periodica u_{k+mG}(x)
    {
      const alpha = emAny('psi', 'a')
      const { midY } = drawWaveStrip(
        2,
        p.uRe,
        p.uIm,
        p.uMaxAbs,
        colPsi,
        colPsi,
        alpha,
        hl === 'psi' ? 2.4 : 1.85
      )
      const mx = L.waveLeft - 8
      const uSize = w < 520 ? 10 : 11
      ctx.save()
      ctx.globalAlpha = alpha
      drawPrefixedMath(ctx, s.scene.reWord, s.scene.uMath, mx, midY - 3, { color: colPsi, size: uSize })
      drawPrefixedMath(ctx, s.scene.imWord, s.scene.uMath, mx, midY + 12, {
        color: colPsi,
        size: uSize - 0.5,
        dashSample: true
      })
      ctx.restore()
    }

    // FASCIA 4 (opzionale): resto [p̂ψ − ħ(k+mG)ψ]/ħ
    if (p.showMomentum && L.strips.length > 3) {
      const { midY } = drawWaveStrip(
        3,
        p.remainderRe,
        p.remainderIm,
        p.remainderScaleMax * 1.08,
        TOKENS.text,
        colPsi,
        1,
        1.75
      )
      const mx = L.waveLeft - 8
      ctx.save()
      drawMathText(ctx, 'resto p̂ψ', mx, midY - 3, { color: TOKENS.textSoft, size: 10.5, align: 'right', italic: false })
      drawMathText(ctx, s.scene.remainderUnit, mx, midY + 11, {
        color: TOKENS.muted,
        size: 10,
        align: 'right',
        italic: false
      })
      ctx.restore()
    }

    // -------------------------------------------------------------------------
    // RIQUADRO DEI PESI |c_G|² (a destra della fascia 1)
    // -------------------------------------------------------------------------
    {
      const { boxX: bx, boxY: by, boxW: bw, boxH: bh } = L
      ctx.save()
      ctx.fillStyle = TOKENS.panel
      ctx.strokeStyle = hl === 'psi' || hl === 'a' ? TOKENS.lineStrong : TOKENS.line
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.roundRect(bx, by, bw, bh, 6)
      ctx.fill()
      ctx.stroke()

      // Titolo riquadro
      drawMathText(ctx, s.scene.weightsTitle, bx + 8, by + 15, {
        color: TOKENS.textSoft,
        size: 10.5,
        align: 'left'
      })
      const mSign = p.m === 0 ? 'm = 0' : p.m > 0 ? `m = +${p.m}` : `m = −${Math.abs(p.m)}`
      drawMathText(ctx, mSign, bx + bw - 8, by + 15, {
        color: colA,
        size: 10,
        align: 'right',
        italic: false
      })

      const innerX = bx + 8
      const innerW = bw - 16
      const baseY = by + bh - 34
      const barTopLimit = by + 28
      const barMaxH = Math.max(24, baseY - barTopLimit)
      const slotW = innerW / p.weights.length
      const barW = Math.min(20, Math.max(10, slotW * 0.56))

      // Linea di base
      ctx.strokeStyle = TOKENS.lineStrong
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(innerX, baseY + 0.5)
      ctx.lineTo(innerX + innerW, baseY + 0.5)
      ctx.stroke()

      const top3Set = new Set(p.top3WeightIndices)
      const topLabels: Array<{ idx: number; cx: number; y: number; text: string; selected: boolean }> = []

      p.weights.forEach((bar, i) => {
        const cx = innerX + (i + 0.5) * slotW
        const isSel = bar.gMultiple === p.m
        const rawH = bar.weight * barMaxH
        const bhBar = bar.weight > 0.002 ? Math.max(2, rawH) : 0
        const yBar = baseY - bhBar

        ctx.save()
        ctx.globalAlpha = isSel ? 1 : hl === 'a' ? 0.4 : 0.85
        if (bhBar > 0) {
          ctx.fillStyle = isSel ? withAlpha(colK, 0.88) : withAlpha(colPsi, 0.48)
          ctx.fillRect(cx - barW / 2, yBar, barW, bhBar)
          ctx.strokeStyle = isSel ? colK : colPsi
          ctx.lineWidth = isSel ? 1.5 : 1
          ctx.strokeRect(cx - barW / 2, yBar, barW, bhBar)
        } else {
          // Tacca sottile sulla base per evidenziare comunque l'etichetta m = … anche con peso 0 (V = 0)
          ctx.strokeStyle = isSel ? colK : TOKENS.dim
          ctx.lineWidth = isSel ? 2 : 1
          ctx.beginPath()
          ctx.moveTo(cx - barW / 2, baseY)
          ctx.lineTo(cx + barW / 2, baseY)
          ctx.stroke()
        }
        if (isSel) {
          // Riquadro sottile di selezione attorno alla colonna m
          ctx.strokeStyle = withAlpha(colA, 0.8)
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.roundRect(cx - barW / 2 - 2.5, baseY + 2.5, barW + 5, 13, 3)
          ctx.stroke()
        }
        ctx.restore()

        // Etichetta ascissa k + G in π/a
        ctx.font = sansFont(slotW < 30 ? 8.5 : 9.5, isSel ? 600 : 400)
        ctx.fillStyle = isSel ? colK : TOKENS.muted
        ctx.textAlign = 'center'
        ctx.textBaseline = 'alphabetic'
        ctx.fillText(formatShortFrac(bar.kPlusGFrac), cx, baseY + 12.5)

        if (top3Set.has(i)) {
          topLabels.push({
            idx: i,
            cx,
            y: yBar - 4,
            text: formatPct(bar.weight),
            selected: isSel
          })
        }
      })

      // Disegna le 3 percentuali più alte senza sovrapposizioni fra colonne adiacenti
      topLabels.sort((a, b) => a.idx - b.idx)
      for (let i = 1; i < topLabels.length; i++) {
        const prev = topLabels[i - 1]
        const curr = topLabels[i]
        if (curr.idx - prev.idx === 1 && Math.abs(curr.y - prev.y) < 11 && curr.cx - prev.cx < 34) {
          // Alza quella più bassa (o con y maggiore) mantenendola dentro al riquadro
          if (curr.y >= prev.y) {
            curr.y = Math.max(barTopLimit - 1, prev.y - 10)
          } else {
            prev.y = Math.max(barTopLimit - 1, curr.y - 10)
          }
        }
      }
      ctx.font = sansFont(9.5, 500)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'alphabetic'
      for (const lbl of topLabels) {
        ctx.fillStyle = lbl.selected ? colK : TOKENS.textSoft
        ctx.fillText(lbl.text, lbl.cx, Math.max(barTopLimit - 1, lbl.y))
      }

      // Didascalia asse ascisse del riquadro (ben staccata dal pillolo blu)
      drawMathText(ctx, s.scene.weightsXLabel, bx + bw / 2, by + bh - 6, {
        color: TOKENS.dim,
        size: 9.5,
        align: 'center'
      })
      ctx.restore()
    }

    // -------------------------------------------------------------------------
    // Legenda compatta e stato resto p̂ψ sotto il riquadro dei pesi (colonna destra)
    // -------------------------------------------------------------------------
    {
      const { boxX: bx, boxY: by, boxH: bh } = L
      const infoTop = by + bh + 12
      ctx.save()
      ctx.font = sansFont(10.5)
      ctx.fillStyle = TOKENS.muted
      ctx.textAlign = 'left'
      ctx.textBaseline = 'alphabetic'
      ctx.fillText(s.scene.legendReIm, bx + 2, infoTop)

      if (p.showMomentum && L.strips.length > 3) {
        const st4 = L.strips[3]
        const remY = Math.max(infoTop + 16, st4.top + 13)
        drawMathText(ctx, s.scene.remainderMath, bx + 2, remY, {
          color: TOKENS.textSoft,
          size: 10,
          align: 'left'
        })
        const statusText = p.remainderIsZeroTarget ? s.scene.remainderEigen : s.scene.remainderNotProp
        ctx.font = sansFont(10.5, 500)
        ctx.fillStyle = p.remainderIsZeroTarget ? colE : TOKENS.text
        ctx.fillText(statusText, bx + 2, remY + 14)
      } else {
        drawRichText(ctx, 'ψ e |c_G|² non cambiano con m', bx + 2, infoTop + 14, {
          size: 10,
          color: TOKENS.dim,
          align: 'left'
        })
      }
      ctx.restore()
    }

    return false
  })

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>): void => {
    const L = layoutRef.current
    if (!L || !props.onPickM) return
    const rect = e.currentTarget.getBoundingClientRect()
    const px = e.clientX - rect.left
    const py = e.clientY - rect.top
    if (px < L.boxX || px > L.boxX + L.boxW || py < L.boxY || py > L.boxY + L.boxH) return
    const innerX = L.boxX + 8
    const innerW = L.boxW - 16
    const idx = Math.floor(((px - innerX) / innerW) * props.weights.length)
    if (idx >= 0 && idx < props.weights.length) {
      props.onPickM(props.weights[idx].gMultiple)
    }
  }

  return (
    <canvas
      ref={canvasRef}
      className="real-canvas bloch-mom-real-canvas"
      role="img"
      aria-label={s.scene.realAria}
      onPointerDown={handlePointerDown}
    />
  )
})

function drawPrefixedMath(
  ctx: CanvasRenderingContext2D,
  prefix: string,
  math: string,
  xRight: number,
  y: number,
  o: { color: string; size: number; dashSample?: boolean }
): void {
  const mw = drawMathText(ctx, math, xRight, y, { color: o.color, size: o.size, align: 'right' })
  ctx.save()
  ctx.font = sansFont(o.size - 0.5)
  ctx.fillStyle = o.color
  ctx.textAlign = 'right'
  ctx.textBaseline = 'alphabetic'
  const pw = ctx.measureText(prefix + ' ').width
  ctx.fillText(prefix + ' ', xRight - mw - 1, y)
  if (o.dashSample) {
    const x1 = xRight - mw - pw - 3
    ctx.strokeStyle = o.color
    ctx.lineWidth = 1.4
    ctx.setLineDash([2.5, 2.5])
    ctx.beginPath()
    ctx.moveTo(x1 - 10, y - 3.5)
    ctx.lineTo(x1, y - 3.5)
    ctx.stroke()
    ctx.setLineDash([])
  }
  ctx.restore()
}
