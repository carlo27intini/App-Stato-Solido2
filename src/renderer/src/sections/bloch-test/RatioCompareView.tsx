/**
 * Vista 1 — «ψ(x) e ψ(x+a)» (o ψ(x+2a)) e il rapporto lungo x, su Canvas 2D.
 * Finestra di 4 celle x ∈ [−0,5a, 3,5a] con guide sugli ioni (x = 0, a, 2a, 3a):
 * 1. Fascia superiore: ψ(x) (Re continua `realPartWave`, Im tratteggiata `psi`),
 *    inviluppo tenue ±|ψ| e copia traslata ψ(x+p) in neutro tratteggiato (`TOKENS.muted`)
 *    con la freccia «+a» o «+2a» (colore `a`).
 * 2. Fascia inferiore divisa in due sottografici con assi fissi:
 *    - Modulo |ψ(x+p)/ψ(x)| su [0, 3]; dove supera 3 la curva si ferma al bordo con «↑».
 *    - Fase/π arg[ψ(x+p)/ψ(x)]/π su (−1, 1], disegnata senza tratti verticali ai salti +1 ↔ −1.
 *    Dove ψ(x) = 0 la curva si interrompe con un cerchio vuoto sul punto;
 *    se il rapporto varia con x la fascia si colora di neutro scuro con «cambia con x».
 */
import { memo, useState, type JSX, type PointerEvent } from 'react'
import { formatNumber } from '../../ui/format'
import { quantityColor, toneColor, TOKENS, type QuantityId } from '../../ui/theme'
import { drawMathText, drawRichText, measureMathText, sansFont, useCanvasDraw, withAlpha } from '../../viz/canvas'
import { drawArrow } from '../../viz/plot'
import type { BlochTestModel } from './model'
import { NUMERICS } from './manifest'
import { strings as s } from './strings'

export interface RatioCompareViewProps {
  readonly model: BlochTestModel
  readonly highlight: QuantityId | null
  readonly onHoverSample?: (info: HoverSampleInfo | null) => void
}

export interface HoverSampleInfo {
  readonly cell: number
  readonly plusCell: number
  readonly modulus: number
  readonly phaseOverPi: number | null
  readonly isZeroDenom: boolean
}

const DIM = 0.25
const MARGIN_RIGHT = 14
const HEADER_H = 28
const BOT_AXIS_H = 18
const STRIP_GAP = 8
const SUB_GAP = 8
const MOD_MAX = NUMERICS.ratioModulusMax

const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x))

interface ViewLayout {
  readonly plotLeft: number
  readonly plotRight: number
  readonly plotW: number
  readonly psiTop: number
  readonly psiH: number
  readonly ratioTop: number
  readonly ratioBot: number
  readonly modTop: number
  readonly modH: number
  readonly phaseTop: number
  readonly phaseH: number
}

function computeLayout(w: number, h: number): ViewLayout {
  const plotLeft = w < 520 ? 78 : 88
  const plotRight = Math.max(plotLeft + 120, w - MARGIN_RIGHT)
  const plotW = plotRight - plotLeft
  const availH = Math.max(150, h - HEADER_H - BOT_AXIS_H)
  const psiH = Math.max(52, Math.round(availH * 0.35))
  const ratioTop = HEADER_H + psiH + STRIP_GAP
  const ratioAvail = Math.max(92, HEADER_H + availH - ratioTop)
  const modH = Math.max(44, Math.round((ratioAvail - SUB_GAP) * 0.53))
  const phaseTop = ratioTop + modH + SUB_GAP
  const phaseH = Math.max(38, HEADER_H + availH - phaseTop)
  return {
    plotLeft,
    plotRight,
    plotW,
    psiTop: HEADER_H,
    psiH,
    ratioTop,
    ratioBot: phaseTop + phaseH,
    modTop: ratioTop,
    modH,
    phaseTop,
    phaseH
  }
}

export const RatioCompareView = memo(function RatioCompareView(props: RatioCompareViewProps): JSX.Element {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)

  const canvasRef = useCanvasDraw((ctx, { w, h }) => {
    const m = props.model
    const L = computeLayout(w, h)
    const hl = props.highlight
    const em = (q: QuantityId): number => (hl === null || hl === q ? 1 : DIM)
    const emAny = (...qs: QuantityId[]): number => (hl === null || qs.some((q) => hl === q) ? 1 : DIM)

    const colA = quantityColor('a')
    const colK = quantityColor('k')
    const colPsi = quantityColor('psi')
    const colReal = toneColor('realPartWave')

    const cMin = NUMERICS.cellsMin
    const cMax = NUMERICS.cellsMax
    const X = (c: number): number => L.plotLeft + ((c - cMin) / (cMax - cMin)) * L.plotW

    const { fRe, fIm, shiftedRe, modulus, phaseOverPi, isZeroDenom, maxAmp } = m.ratioCurve
    const nPts = m.cellGrid.length

    // Sfondo neutro scuro sulla fascia del rapporto quando il rapporto varia con x
    if (!m.isBloch) {
      ctx.save()
      ctx.fillStyle = TOKENS.raised
      ctx.strokeStyle = TOKENS.lineStrong
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.roundRect(L.plotLeft, L.ratioTop, L.plotW, L.ratioBot - L.ratioTop, 4)
      ctx.fill()
      ctx.stroke()
      ctx.restore()
    }

    // Guide verticali sugli ioni (x = 0, a, 2a, 3a) attraverso entrambe le fasce
    ctx.save()
    ctx.globalAlpha = hl === null || hl === 'a' ? 1 : 0.45
    ctx.strokeStyle = withAlpha(colA, hl === 'a' ? 0.68 : 0.22)
    ctx.lineWidth = hl === 'a' ? 1.5 : 1
    for (let cell = 0; cell <= 3; cell++) {
      const px = Math.round(X(cell)) + 0.5
      ctx.beginPath()
      ctx.moveTo(px, HEADER_H - 4)
      ctx.lineTo(px, L.ratioBot)
      ctx.stroke()
    }
    ctx.restore()

    // Intestazione: ioni in neutro e freccia +a / +2a in colore a
    {
      const ionY = 19
      ctx.save()
      ctx.fillStyle = TOKENS.muted
      for (let cell = 0; cell <= 3; cell++) {
        ctx.beginPath()
        ctx.arc(X(cell), ionY, 3, 0, 2 * Math.PI)
        ctx.fill()
      }

      ctx.globalAlpha = em('a')
      const ax0 = X(0) + 5
      const ax1 = X(m.periodFactor) - 5
      drawArrow(ctx, ax0, ionY, ax1, ionY, {
        color: colA,
        width: hl === 'a' ? 2.2 : 1.5,
        head: 7,
        alpha: em('a')
      })
      drawMathText(ctx, s.scene.stepArrowLabel(m.periodFactor), (ax0 + ax1) / 2, ionY - 6, {
        color: colA,
        size: 11,
        align: 'center',
        backdrop: TOKENS.bg
      })
      ctx.restore()
    }

    // =========================================================================
    // FASCIA 1: ψ(x) (Re + Im) e copia traslata ψ(x+p)
    // =========================================================================
    {
      const waveTop = L.psiTop + 14
      const waveBot = L.psiTop + L.psiH - 4
      const waveMid = Math.round((waveTop + waveBot) * 0.5)
      const ampBound = Math.max(1.15, maxAmp)
      const waveScale = Math.max(8, ((waveBot - waveTop) * 0.45) / ampBound)

      // Asse zero
      ctx.strokeStyle = withAlpha(TOKENS.dim, 0.55)
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(L.plotLeft, waveMid + 0.5)
      ctx.lineTo(L.plotRight, waveMid + 0.5)
      ctx.stroke()

      ctx.save()
      ctx.beginPath()
      ctx.rect(L.plotLeft, L.psiTop, L.plotW, L.psiH)
      ctx.clip()

      // Inviluppo tenue ±|ψ| (mostra subito quando |ψ|² è periodica o costante)
      ctx.save()
      ctx.globalAlpha = em('psi')
      ctx.beginPath()
      for (let i = 0; i < nPts; i++) {
        const px = X(m.cellGrid[i])
        const env = Math.hypot(fRe[i], fIm[i]) * waveScale
        if (i === 0) ctx.moveTo(px, waveMid - env)
        else ctx.lineTo(px, waveMid - env)
      }
      for (let i = nPts - 1; i >= 0; i--) {
        const px = X(m.cellGrid[i])
        const env = Math.hypot(fRe[i], fIm[i]) * waveScale
        ctx.lineTo(px, waveMid + env)
      }
      ctx.closePath()
      ctx.fillStyle = withAlpha(colPsi, 0.08)
      ctx.fill()
      ctx.strokeStyle = withAlpha(colPsi, 0.28)
      ctx.lineWidth = 1
      for (const sign of [-1, 1]) {
        ctx.beginPath()
        for (let i = 0; i < nPts; i++) {
          const px = X(m.cellGrid[i])
          const py = waveMid + sign * Math.hypot(fRe[i], fIm[i]) * waveScale
          if (i === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        ctx.stroke()
      }
      ctx.restore()

      // Copia traslata ψ(x+p) in neutro tratteggiato (TOKENS.muted)
      ctx.save()
      ctx.globalAlpha = emAny('psi', 'a') * 0.9
      ctx.strokeStyle = TOKENS.muted
      ctx.lineWidth = 1.65
      ctx.setLineDash([6, 4])
      ctx.beginPath()
      for (let i = 0; i < nPts; i++) {
        const px = X(m.cellGrid[i])
        const py = waveMid - shiftedRe[i] * waveScale
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
      ctx.setLineDash([])
      ctx.restore()

      // Im ψ(x) tratteggiata (colore psi)
      ctx.save()
      ctx.globalAlpha = em('psi')
      ctx.strokeStyle = withAlpha(colPsi, m.isComplex ? 0.9 : 0.45)
      ctx.lineWidth = 1.45
      ctx.setLineDash([2.5, 3])
      ctx.beginPath()
      for (let i = 0; i < nPts; i++) {
        const px = X(m.cellGrid[i])
        const py = waveMid - fIm[i] * waveScale
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
      ctx.setLineDash([])

      // Re ψ(x) continua
      ctx.strokeStyle = colReal
      ctx.lineWidth = hl === 'psi' ? 2.5 : 2.0
      ctx.beginPath()
      for (let i = 0; i < nPts; i++) {
        const px = X(m.cellGrid[i])
        const py = waveMid - fRe[i] * waveScale
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
      ctx.restore()

      ctx.restore() // fine clip fascia 1

      // Etichette nel margine sinistro della fascia 1
      {
        const mx = L.plotLeft - 8
        const sz = w < 520 ? 10.5 : 11.5
        ctx.save()
        ctx.globalAlpha = em('psi')
        drawPrefixedMath(ctx, s.scene.reWord, s.scene.psiLabel, mx, waveMid - 8, { color: colReal, size: sz })
        drawPrefixedMath(ctx, s.scene.imWord, s.scene.psiLabel, mx, waveMid + 6, {
          color: colPsi,
          size: sz - 0.5,
          dashSample: [2.5, 3]
        })
        ctx.globalAlpha = emAny('psi', 'a')
        drawPrefixedMath(ctx, '', s.scene.shiftedLabel(m.periodFactor), mx, waveMid + 20, {
          color: TOKENS.muted,
          size: sz - 1,
          dashSample: [5, 3]
        })
        ctx.restore()
      }

      // Legenda compatta in alto a destra nella fascia 1 (con fondo)
      drawTopLegend(ctx, L.plotRight - 2, L.psiTop + 10, [
        { kind: 'line', color: colReal, width: 2 },
        { kind: 'text', text: s.scene.reWord, color: colReal, plain: true },
        { kind: 'line', color: colPsi, dash: [2.5, 2.5], width: 1.4 },
        { kind: 'text', text: s.scene.imWord, color: colPsi, plain: true },
        { kind: 'line', color: TOKENS.muted, dash: [5, 3], width: 1.6 },
        { kind: 'text', text: s.scene.shiftedLabel(m.periodFactor), color: TOKENS.muted }
      ])
    }

    // Separatore leggero tra fascia 1 e fascia 2
    ctx.strokeStyle = withAlpha(TOKENS.line, 0.75)
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(L.plotLeft, Math.round(L.ratioTop - STRIP_GAP * 0.5) + 0.5)
    ctx.lineTo(L.plotRight, Math.round(L.ratioTop - STRIP_GAP * 0.5) + 0.5)
    ctx.stroke()

    // Rileva gli indici esatti degli zeri del denominatore ψ(x) = 0 per le interruzioni e i cerchi vuoti
    const zeroBreaks: { idx: number; px: number; c: number }[] = []
    for (let i = 0; i < nPts; i++) {
      if (isZeroDenom[i] === 1) {
        zeroBreaks.push({ idx: i, px: X(m.cellGrid[i]), c: m.cellGrid[i] })
      }
    }

    const nearZeroBreak = (px: number): boolean => {
      for (let z = 0; z < zeroBreaks.length; z++) {
        if (Math.abs(px - zeroBreaks[z].px) < 4.5) return true
      }
      return false
    }

    // =========================================================================
    // FASCIA 2a: Modulo |ψ(x+p)/ψ(x)| con asse fisso [0, 3]
    // =========================================================================
    {
      const padT = 20
      const padB = 5
      const yTop = L.modTop + padT
      const yBot = L.modTop + L.modH - padB
      const YMod = (val: number): number => yBot - (clamp(val, 0, MOD_MAX) / MOD_MAX) * (yBot - yTop)
      const bgPlot = m.isBloch ? TOKENS.bg : TOKENS.raised

      // Griglia e tacche fisse 0, 1, 2, 3 (a riquadro molto basso si omette il testo di 2 per evitare contatto)
      const modSpanPx = yBot - yTop
      ctx.save()
      ctx.font = sansFont(modSpanPx < 36 ? 9 : 10)
      ctx.textAlign = 'right'
      ctx.textBaseline = 'middle'
      for (const tick of [0, 1, 2, 3]) {
        const py = Math.round(YMod(tick)) + 0.5
        ctx.strokeStyle = tick === 1 ? withAlpha(TOKENS.lineStrong, 0.9) : withAlpha(TOKENS.line, 0.65)
        ctx.setLineDash(tick === 1 ? [3, 3] : [])
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(L.plotLeft, py)
        ctx.lineTo(L.plotRight, py)
        ctx.stroke()
        ctx.setLineDash([])
        if (tick === 2 && modSpanPx < 36) continue
        ctx.fillStyle = tick === 1 ? TOKENS.textSoft : TOKENS.muted
        ctx.fillText(String(tick), L.plotLeft - 7, py)
      }
      ctx.restore()

      // Etichetta asse y nel margine sinistro (compatta) + formula dentro il grafico
      drawMathText(ctx, '|ρ|', L.plotLeft - 24, (yTop + yBot) / 2 + 3, {
        color: withAlpha(colPsi, em('psi')),
        size: 11,
        align: 'right'
      })

      // Asse sinistro e bordo superiore
      ctx.strokeStyle = TOKENS.lineStrong
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(L.plotLeft + 0.5, yTop)
      ctx.lineTo(L.plotLeft + 0.5, yBot + 0.5)
      ctx.lineTo(L.plotRight, yBot + 0.5)
      ctx.stroke()

      // Curva del modulo con taglio pulito a y = 3 e frecce ↑ di fuori scala
      const arrowXs: number[] = []
      ctx.save()
      ctx.beginPath()
      ctx.rect(L.plotLeft, L.modTop, L.plotW, L.modH)
      ctx.clip()

      ctx.globalAlpha = em('psi')
      ctx.strokeStyle = colPsi
      ctx.lineWidth = hl === 'psi' ? 2.5 : 2.0
      ctx.lineJoin = 'round'
      ctx.beginPath()

      let penDown = false
      for (let i = 0; i < nPts; i++) {
        const val = modulus[i]
        const px = X(m.cellGrid[i])

        if (!Number.isFinite(val) || nearZeroBreak(px)) {
          penDown = false
          continue
        }

        if (val > MOD_MAX) {
          if (penDown && i > 0 && Number.isFinite(modulus[i - 1]) && modulus[i - 1] <= MOD_MAX) {
            const prev = modulus[i - 1]
            const t = (MOD_MAX - prev) / (val - prev)
            const xCross = X(m.cellGrid[i - 1] + t * (m.cellGrid[i] - m.cellGrid[i - 1]))
            ctx.lineTo(xCross, yTop)
            arrowXs.push(xCross)
          }
          penDown = false
          continue
        }

        // Ingresso dall'alto (> 3 → ≤ 3)
        if (!penDown && i > 0 && Number.isFinite(modulus[i - 1]) && modulus[i - 1] > MOD_MAX) {
          const prev = modulus[i - 1]
          const t = (prev - MOD_MAX) / (prev - val)
          const xCross = X(m.cellGrid[i - 1] + t * (m.cellGrid[i] - m.cellGrid[i - 1]))
          ctx.moveTo(xCross, yTop)
          ctx.lineTo(px, YMod(val))
          arrowXs.push(xCross)
          penDown = true
          continue
        }

        const py = YMod(val)
        if (!penDown) {
          ctx.moveTo(px, py)
          penDown = true
        } else {
          ctx.lineTo(px, py)
        }
      }
      ctx.stroke()

      // Linee tratteggiate di asintoto dove ψ(x) = 0 e la curva è uscita da scala (> 3)
      for (const zb of zeroBreaks) {
        const left = zb.idx > 0 ? modulus[zb.idx - 1] : Number.NaN
        const right = zb.idx + 1 < nPts ? modulus[zb.idx + 1] : Number.NaN
        const diverges = (Number.isFinite(left) && left > MOD_MAX) || (Number.isFinite(right) && right > MOD_MAX)
        if (diverges) {
          ctx.save()
          ctx.strokeStyle = withAlpha(TOKENS.dim, 0.65)
          ctx.lineWidth = 1
          ctx.setLineDash([2, 3])
          ctx.beginPath()
          ctx.moveTo(Math.round(zb.px) + 0.5, yTop)
          ctx.lineTo(Math.round(zb.px) + 0.5, yBot)
          ctx.stroke()
          ctx.restore()
        }
      }
      ctx.restore() // fine clip mod

      // Piccole frecce verso l'alto al bordo y = 3 nei punti di uscita dalla scala (restano sotto la riga del badge)
      for (const ax of arrowXs) {
        drawArrow(ctx, ax, yTop + 10, ax, yTop, {
          color: colPsi,
          width: 1.5,
          head: 5,
          alpha: em('psi')
        })
      }

      // Cerchi vuoti dove ψ(x) = 0 con rapporto finito ai lati (es. zeri comuni di (a))
      for (const zb of zeroBreaks) {
        const left = zb.idx >= 2 ? modulus[zb.idx - 2] : Number.NaN
        const right = zb.idx + 2 < nPts ? modulus[zb.idx + 2] : Number.NaN
        const est = Number.isFinite(left) ? left : Number.isFinite(right) ? right : Number.NaN
        if (Number.isFinite(est) && est <= MOD_MAX) {
          const py = YMod(est)
          ctx.save()
          ctx.globalAlpha = em('psi')
          ctx.fillStyle = bgPlot
          ctx.strokeStyle = colPsi
          ctx.lineWidth = 1.6
          ctx.beginPath()
          ctx.arc(zb.px, py, 3.4, 0, 2 * Math.PI)
          ctx.fill()
          ctx.stroke()
          ctx.restore()
        } else {
          // Zero di ψ(x) con asintoto verticale: punto segnato in basso su |ρ| = 0 / asse
          ctx.save()
          ctx.fillStyle = bgPlot
          ctx.strokeStyle = TOKENS.muted
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.arc(zb.px, yBot, 3.2, 0, 2 * Math.PI)
          ctx.fill()
          ctx.stroke()
          ctx.restore()
        }
      }

      // Etichetta del sottografico (dopo le curve, con fondo)
      drawMathText(ctx, s.scene.modAxisTitle(m.periodFactor), L.plotLeft + 6, L.modTop + 13, {
        color: withAlpha(colPsi, em('psi')),
        size: 11,
        align: 'left',
        backdrop: bgPlot
      })

      // Badge neutro «cambia con x» compatto in alto a destra (sopra yTop = L.modTop + 20)
      if (!m.isBloch) {
        const badgeText = m.hasModulusOverflow
          ? `${s.scene.changesWithXBadge} · ${s.scene.overflowNote}`
          : s.scene.changesWithXBadge
        ctx.save()
        ctx.font = sansFont(10, 600)
        const tw = ctx.measureText(badgeText).width
        const bx = L.plotRight - tw - 16
        const by = L.modTop + 2
        ctx.fillStyle = TOKENS.panel
        ctx.strokeStyle = TOKENS.lineStrong
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.roundRect(bx, by, tw + 12, 15, 4)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = TOKENS.text
        ctx.textAlign = 'left'
        ctx.textBaseline = 'middle'
        ctx.fillText(badgeText, bx + 6, by + 7.5)
        ctx.restore()
      } else if (zeroBreaks.length > 0) {
        ctx.save()
        ctx.font = sansFont(10)
        const zw = ctx.measureText(s.scene.zeroUndefinedNote).width
        ctx.fillStyle = withAlpha(TOKENS.bg, 0.9)
        ctx.fillRect(L.plotRight - zw - 10, L.modTop + 2, zw + 8, 14)
        ctx.fillStyle = TOKENS.muted
        ctx.textAlign = 'right'
        ctx.textBaseline = 'alphabetic'
        ctx.fillText(s.scene.zeroUndefinedNote, L.plotRight - 4, L.modTop + 13)
        ctx.restore()
      }
    }

    // =========================================================================
    // FASCIA 2b: Fase/π arg[ψ(x+p)/ψ(x)] / π con asse fisso [−1, 1]
    // =========================================================================
    {
      const padT = 13
      const padB = 6
      const yTop = L.phaseTop + padT
      const yBot = L.phaseTop + L.phaseH - padB
      const YPhase = (val: number): number => yBot - ((clamp(val, -1, 1) + 1) / 2) * (yBot - yTop)
      const bgPlot = m.isBloch ? TOKENS.bg : TOKENS.raised

      // Griglia e tacche fisse −1, 0, +1
      ctx.save()
      ctx.font = sansFont(10)
      ctx.textAlign = 'right'
      ctx.textBaseline = 'middle'
      for (const tick of [-1, 0, 1]) {
        const py = Math.round(YPhase(tick)) + 0.5
        ctx.strokeStyle = tick === 0 ? withAlpha(TOKENS.lineStrong, 0.85) : withAlpha(TOKENS.line, 0.65)
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(L.plotLeft, py)
        ctx.lineTo(L.plotRight, py)
        ctx.stroke()
        ctx.fillStyle = TOKENS.muted
        ctx.fillText(tick === -1 ? '−1' : String(tick), L.plotLeft - 7, py)
      }
      ctx.restore()

      drawMathText(ctx, s.scene.phaseAxisTitle, L.plotLeft - 24, (yTop + yBot) / 2 + 3, {
        color: withAlpha(colK, em('k')),
        size: 11,
        align: 'right'
      })

      ctx.strokeStyle = TOKENS.lineStrong
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(L.plotLeft + 0.5, yTop)
      ctx.lineTo(L.plotLeft + 0.5, yBot + 0.5)
      ctx.lineTo(L.plotRight, yBot + 0.5)
      ctx.stroke()

      // Curva della fase/π senza tratto verticale ai salti +1 ↔ −1
      ctx.save()
      ctx.beginPath()
      ctx.rect(L.plotLeft, L.phaseTop, L.plotW, L.phaseH + 4)
      ctx.clip()

      ctx.globalAlpha = em('k')
      ctx.strokeStyle = colK
      ctx.lineWidth = hl === 'k' ? 2.5 : 2.0
      ctx.lineJoin = 'round'
      ctx.beginPath()

      let penDown = false
      let prevVal = 0
      for (let i = 0; i < nPts; i++) {
        const val = phaseOverPi[i]
        const px = X(m.cellGrid[i])

        if (!Number.isFinite(val) || nearZeroBreak(px)) {
          penDown = false
          continue
        }

        const py = YPhase(val)
        if (!penDown || Math.abs(val - prevVal) > 0.85) {
          ctx.moveTo(px, py)
          penDown = true
        } else {
          ctx.lineTo(px, py)
        }
        prevVal = val
      }
      ctx.stroke()
      ctx.restore() // fine clip phase

      // Cerchi vuoti sulla fase dove ψ(x) = 0 e la fase ai lati è finita (non asintoto)
      for (const zb of zeroBreaks) {
        const left = zb.idx >= 2 ? phaseOverPi[zb.idx - 2] : Number.NaN
        const right = zb.idx + 2 < nPts ? phaseOverPi[zb.idx + 2] : Number.NaN
        const leftMod = zb.idx >= 2 ? modulus[zb.idx - 2] : Number.NaN
        const diverges = Number.isFinite(leftMod) && leftMod > MOD_MAX
        if (!diverges && (Number.isFinite(left) || Number.isFinite(right))) {
          const est = Number.isFinite(left) ? left : right
          const py = YPhase(est)
          ctx.save()
          ctx.globalAlpha = em('k')
          ctx.fillStyle = bgPlot
          ctx.strokeStyle = colK
          ctx.lineWidth = 1.6
          ctx.beginPath()
          ctx.arc(zb.px, py, 3.4, 0, 2 * Math.PI)
          ctx.fill()
          ctx.stroke()
          ctx.restore()
        }
      }

      // Etichetta del sottografico fase (con fondo, senza comandi TeX grezzi)
      const phaseTitle = m.periodFactor === 2 ? 'fase 2ka/π' : 'fase ka/π'
      const stepSym = m.periodFactor === 2 ? '2a' : 'a'
      const phaseLabel = m.isBloch
        ? `${phaseTitle} = ${formatNumber(m.phaseOverPi ?? 0, 2)}`
        : `arg[$ψ(x+${stepSym})/ψ(x)$] / π`
      drawRichText(ctx, phaseLabel, L.plotLeft + 6, L.phaseTop + 11, {
        size: 11,
        color: withAlpha(colK, em('k')),
        align: 'left',
        backdrop: bgPlot
      })
    }

    // Tacche asse x sugli ioni: 0, a, 2a, 3a
    {
      const yTick = L.ratioBot + 12
      ctx.save()
      ctx.globalAlpha = em('a')
      for (let cell = 0; cell <= 3; cell++) {
        const lbl = cell === 0 ? '0' : cell === 1 ? 'a' : `${cell}a`
        drawMathText(ctx, lbl, X(cell), yTick, {
          color: colA,
          size: 10.5,
          align: 'center'
        })
      }
      ctx.restore()
    }

    // =========================================================================
    // Sonda interattiva al passaggio del mouse (collega x e x + passo)
    // =========================================================================
    if (hoverIdx !== null && hoverIdx >= 0 && hoverIdx < nPts) {
      const c = m.cellGrid[hoverIdx]
      const cPlus = c + m.periodFactor
      const px0 = X(c)
      const px1 = X(cPlus)

      ctx.save()
      ctx.strokeStyle = withAlpha(TOKENS.textSoft, 0.75)
      ctx.lineWidth = 1
      ctx.setLineDash([3, 3])
      ctx.beginPath()
      ctx.moveTo(px0, L.psiTop + 4)
      ctx.lineTo(px0, L.ratioBot)
      if (cPlus <= cMax) {
        ctx.moveTo(px1, L.psiTop + 4)
        ctx.lineTo(px1, L.ratioBot)
      }
      ctx.stroke()
      ctx.setLineDash([])

      // Pallino su ψ(x) e su ψ(x+p) nella fascia 1
      const waveTop = L.psiTop + 14
      const waveBot = L.psiTop + L.psiH - 4
      const waveMid = Math.round((waveTop + waveBot) * 0.5)
      const ampBound = Math.max(1.15, maxAmp)
      const waveScale = Math.max(8, ((waveBot - waveTop) * 0.45) / ampBound)
      const pyPsi = waveMid - fRe[hoverIdx] * waveScale
      ctx.fillStyle = colReal
      ctx.strokeStyle = TOKENS.bg
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(px0, pyPsi, 3.6, 0, 2 * Math.PI)
      ctx.fill()
      ctx.stroke()

      if (cPlus <= cMax) {
        const pyShift = waveMid - shiftedRe[hoverIdx] * waveScale
        ctx.fillStyle = TOKENS.muted
        ctx.beginPath()
        ctx.arc(px1, pyShift, 3.4, 0, 2 * Math.PI)
        ctx.fill()
        ctx.stroke()
      }
      ctx.restore()
    }

    return false
  })

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>): void => {
    const rect = e.currentTarget.getBoundingClientRect()
    const L = computeLayout(rect.width, rect.height)
    const relX = e.clientX - rect.left - L.plotLeft
    if (relX < 0 || relX > L.plotW) {
      if (hoverIdx !== null) {
        setHoverIdx(null)
        props.onHoverSample?.(null)
      }
      return
    }
    const u = relX / L.plotW
    const idx = Math.max(0, Math.min(props.model.cellGrid.length - 1, Math.round(u * (props.model.cellGrid.length - 1))))
    setHoverIdx(idx)
    const c = props.model.cellGrid[idx]
    const rc = props.model.ratioCurve
    props.onHoverSample?.({
      cell: c,
      plusCell: c + props.model.periodFactor,
      modulus: rc.modulus[idx],
      phaseOverPi: Number.isFinite(rc.phaseOverPi[idx]) ? rc.phaseOverPi[idx] : null,
      isZeroDenom: rc.isZeroDenom[idx] === 1
    })
  }

  const handlePointerLeave = (): void => {
    setHoverIdx(null)
    props.onHoverSample?.(null)
  }

  return (
    <canvas
      ref={canvasRef}
      className="real-canvas bloch-test-canvas1"
      role="img"
      aria-label={s.scene.view1Aria}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    />
  )
})

function drawPrefixedMath(
  ctx: CanvasRenderingContext2D,
  prefix: string,
  math: string,
  xRight: number,
  y: number,
  o: { color: string; size: number; dashSample?: readonly number[] }
): void {
  const mw = drawMathText(ctx, math, xRight, y, { color: o.color, size: o.size, align: 'right' })
  ctx.save()
  ctx.font = sansFont(o.size - 0.5)
  ctx.fillStyle = o.color
  ctx.textAlign = 'right'
  ctx.textBaseline = 'alphabetic'
  let pw = 0
  if (prefix) {
    pw = ctx.measureText(prefix + ' ').width
    ctx.fillText(prefix + ' ', xRight - mw - 1, y)
  }
  if (o.dashSample) {
    const x1 = xRight - mw - pw - 3
    ctx.strokeStyle = o.color
    ctx.lineWidth = 1.4
    ctx.setLineDash([...o.dashSample])
    ctx.beginPath()
    ctx.moveTo(x1 - 10, y - 3.5)
    ctx.lineTo(x1, y - 3.5)
    ctx.stroke()
    ctx.setLineDash([])
  }
  ctx.restore()
}

type TopLegendItem =
  | { readonly kind: 'line'; readonly color: string; readonly dash?: readonly number[]; readonly width: number }
  | { readonly kind: 'text'; readonly text: string; readonly color: string; readonly plain?: boolean }

function drawTopLegend(ctx: CanvasRenderingContext2D, xRight: number, y: number, items: readonly TopLegendItem[]): void {
  const size = 10.5
  const SWATCH = 14
  const SPACE = 5
  const widthOf = (it: TopLegendItem): number => {
    if (it.kind === 'line') return SWATCH
    if (it.plain) {
      ctx.font = sansFont(size)
      return ctx.measureText(it.text).width
    }
    return measureMathText(ctx, it.text, size)
  }
  const total = items.reduce((acc, it, i) => acc + widthOf(it) + (i > 0 ? SPACE : 0), 0)
  const x0 = xRight - total
  ctx.save()
  ctx.fillStyle = withAlpha(TOKENS.bg, 0.92)
  ctx.fillRect(x0 - 4, y - 10, total + 8, 14)
  let x = x0
  items.forEach((it, i) => {
    if (i > 0) x += SPACE
    if (it.kind === 'line') {
      ctx.strokeStyle = it.color
      ctx.lineWidth = it.width
      ctx.setLineDash(it.dash ? [...it.dash] : [])
      ctx.beginPath()
      ctx.moveTo(x, y - 3)
      ctx.lineTo(x + SWATCH, y - 3)
      ctx.stroke()
      ctx.setLineDash([])
    } else if (it.plain) {
      ctx.font = sansFont(size)
      ctx.fillStyle = it.color
      ctx.textAlign = 'left'
      ctx.textBaseline = 'alphabetic'
      ctx.fillText(it.text, x, y)
    } else {
      drawMathText(ctx, it.text, x, y, { color: it.color, size, align: 'left' })
    }
    x += widthOf(it)
  })
  ctx.restore()
}
