/**
 * Spazio reale della sezione «La forma di Bloch» su Canvas 2D:
 * finestra fissa in celle x ∈ [−0,5a, 8,5a] (9 ioni in x = 0…8a), tre fasce allineate:
 * 1. V(x) con ioni e passo reticolare a (volutamente più bassa e più tenue delle altre);
 * 2. Re u_k(x) periodica (linea dello zero, Im tratteggiata a richiesta), con i punti equivalenti
 *    evidenziati su tutte le celle al passaggio del mouse;
 * 3. fila di fasori e^{ikna}, Re ψ_k(x) con la fascia ±|ψ| = ±|u_k|, cos kx tratteggiata,
 *    parentesi di periodicità dopo q ≤ 8 celle; animazione «Trasla di a» di 0,8 s.
 */
import { memo, useRef, useState, type JSX, type PointerEvent } from 'react'
import { quantityColor, toneColor, TOKENS, type QuantityId } from '../../ui/theme'
import { easeInOutCubic, useReducedMotion } from '../../ui/motion'
import { formatNumber } from '../../ui/format'
import { drawMathText, measureMathText, sansFont, useCanvasDraw, withAlpha } from '../../viz/canvas'
import { drawArrow } from '../../viz/plot'
import { NUMERICS } from './manifest'
import { strings as s } from './strings'

/** Quale dei due oggetti «psi» della formula è sotto il mouse: u (parte periodica) o ψ (funzione di Bloch). */
export type PsiPart = 'u' | 'psi' | null

export interface BlochRealSpaceProps {
  readonly a: number
  readonly k: number
  readonly repeatCells: number | null
  readonly cellGrid: Float64Array
  readonly visibleEndIndex: number
  readonly potentialSamples: Float64Array
  readonly uRe: Float64Array
  readonly uIm: Float64Array
  readonly psiRe: Float64Array
  readonly psiIm: Float64Array
  readonly translatedPsiRe: Float64Array
  readonly translateActive: boolean
  readonly showImag: boolean
  readonly highlight: QuantityId | null
  readonly psiPart: PsiPart
  readonly onHoverCellFrac?: (frac: number | null) => void
}

const DIM = 0.25
export const MARGIN_LEFT = 88
export const MARGIN_RIGHT = 14

const TOP_PAD = 4
const BOT_PAD = 6
const GAP = 5
const BRACKET_H = 18

export interface RealLayout {
  readonly vTop: number
  readonly vH: number
  readonly uTop: number
  readonly uH: number
  readonly psiTop: number
  readonly psiH: number
  readonly dialRadius: number
  readonly phasorCenterY: number
  readonly waveTop: number
  readonly waveBot: number
}

const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x))

/**
 * Ripartizione verticale delle tre fasce. La fascia di Re ψ è la più alta; V(x) la più bassa.
 * `cellPx` è la larghezza di una cella in pixel (fissa il raggio dei fasori).
 */
export function computeRealLayout(h: number, cellPx: number, hasBracket: boolean): RealLayout {
  const availH = Math.max(150, h - TOP_PAD - BOT_PAD)
  const vH = clamp(Math.round(availH * 0.18), 40, 58)
  const uH = clamp(Math.round(availH * 0.22), 44, 70)
  const vTop = TOP_PAD
  const uTop = vTop + vH + GAP
  const psiTop = uTop + uH + GAP
  const psiH = Math.max(80, TOP_PAD + availH - psiTop)
  const bracketH = hasBracket ? BRACKET_H : 2
  const dialRadius = clamp(cellPx * 0.22, 8, 12)
  const phasorCenterY = psiTop + bracketH + dialRadius + 1
  const waveTop = phasorCenterY + dialRadius + 6
  const waveBot = psiTop + psiH - 4
  return { vTop, vH, uTop, uH, psiTop, psiH, dialRadius, phasorCenterY, waveTop, waveBot }
}

export const BlochRealSpace = memo(function BlochRealSpace(props: BlochRealSpaceProps): JSX.Element {
  const reduced = useReducedMotion()
  const [hoverFrac, setHoverFrac] = useState<number | null>(null)
  const animRef = useRef({ active: false, progress: 0 })

  // Aggiorna lo stato bersaglio dell'animazione «Trasla di a»
  if (props.translateActive !== animRef.current.active) {
    animRef.current.active = props.translateActive
    if (!props.translateActive) {
      animRef.current.progress = 0
    } else if (reduced) {
      animRef.current.progress = 1
    } else {
      animRef.current.progress = 0
    }
  } else if (props.translateActive && reduced) {
    animRef.current.progress = 1
  }

  const canvasRef = useCanvasDraw((ctx, { w, h }, dt) => {
    const p = props
    let animating = false
    if (animRef.current.active && !reduced && animRef.current.progress < 1) {
      animRef.current.progress = Math.min(1, animRef.current.progress + dt / NUMERICS.translateDurationSec)
      animating = animRef.current.progress < 1
    }
    const rawProgress = animRef.current.active ? animRef.current.progress : 0
    const shiftCells = easeInOutCubic(rawProgress)
    const done = animRef.current.active && rawProgress >= 0.96

    const plotW = Math.max(20, w - MARGIN_LEFT - MARGIN_RIGHT)
    const cMin = NUMERICS.cellsMin
    const cMax = NUMERICS.cellsMax
    const X = (c: number): number => MARGIN_LEFT + ((c - cMin) / (cMax - cMin)) * plotW
    const cellPx = plotW / (cMax - cMin)

    // Evidenziazioni: la formula distingue u (fascia 2) da ψ (fascia 3 e inviluppo)
    const hl = p.highlight
    const em = (q: QuantityId): number => (hl === null || hl === q ? 1 : DIM)
    const emAny = (...qs: QuantityId[]): number => (hl === null || qs.some((q) => hl === q) ? 1 : DIM)
    const psiOn = hl === 'psi'
    const emU = hl === null || (psiOn && p.psiPart !== 'psi') ? 1 : DIM
    const emPsiEnv = hl === null || (psiOn && p.psiPart !== 'u') ? 1 : DIM
    const emPsiCurve = hl === null || hl === 'k' || (psiOn && p.psiPart !== 'u') ? 1 : DIM

    const hasBracket = p.repeatCells !== null && p.repeatCells <= 8
    const L = computeRealLayout(h, cellPx, hasBracket)
    const { vTop, vH, uTop, uH, psiTop, psiH, dialRadius, phasorCenterY, waveTop, waveBot } = L

    const colK = quantityColor('k')
    const colPsi = quantityColor('psi')
    const colReal = toneColor('realPartWave')
    const colPale = toneColor('smoothWavefunction')
    const colA = quantityColor('a')

    // Guide verticali sugli ioni (x = 0…8a): azzurro tenue anche a riposo
    ctx.save()
    ctx.globalAlpha = hl === null || hl === 'a' ? 1 : 0.5
    ctx.strokeStyle = withAlpha(colA, hl === 'a' ? 0.7 : 0.24)
    ctx.lineWidth = hl === 'a' ? 1.5 : 1
    for (let i = 0; i <= 8; i++) {
      const px = Math.round(X(i)) + 0.5
      ctx.beginPath()
      ctx.moveTo(px, vTop + 22)
      ctx.lineTo(px, psiTop + psiH - 2)
      ctx.stroke()
    }
    ctx.restore()

    // =========================================================================
    // FASCIA 1: V(x), ioni (x = 0…8a) e passo reticolare a
    // =========================================================================
    {
      const ionY = vTop + 17
      const regTop = vTop + 26
      const regBot = vTop + vH - 1
      const vZeroY = Math.round((regTop + regBot) / 2)
      const vAmp = Math.max(5, (regBot - regTop) / 2 - 1)
      let vMaxAbs = 3.2
      for (let i = 0; i <= p.visibleEndIndex; i++) {
        vMaxAbs = Math.max(vMaxAbs, Math.abs(p.potentialSamples[i]))
      }

      // Asse zero del potenziale
      ctx.strokeStyle = withAlpha(TOKENS.dim, 0.4)
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(MARGIN_LEFT, vZeroY + 0.5)
      ctx.lineTo(w - MARGIN_RIGHT, vZeroY + 0.5)
      ctx.stroke()

      // Curva V(x), tenue: non deve dominare la scena
      ctx.save()
      ctx.globalAlpha = 0.72 * emAny('VG', 'V2G')
      ctx.strokeStyle = hl === 'V2G' ? quantityColor('V2G') : quantityColor('VG')
      ctx.lineWidth = hl === 'VG' || hl === 'V2G' ? 2.2 : 1.4
      ctx.beginPath()
      for (let i = 0; i <= p.visibleEndIndex; i++) {
        const px = X(p.cellGrid[i])
        const py = vZeroY - (p.potentialSamples[i] / vMaxAbs) * vAmp
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
      ctx.restore()

      // Ioni in neutro
      ctx.fillStyle = TOKENS.muted
      for (let i = 0; i <= 8; i++) {
        ctx.beginPath()
        ctx.arc(X(i), ionY, 3.2, 0, 2 * Math.PI)
        ctx.fill()
      }

      // Passo reticolare a (fra lo ione 3 e lo ione 4), etichetta sopra la quota
      ctx.save()
      ctx.globalAlpha = em('a')
      const ax0 = X(3) + 6
      const ax1 = X(4) - 6
      ctx.strokeStyle = colA
      ctx.lineWidth = hl === 'a' ? 2.2 : 1.5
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
        size: 11,
        align: 'center'
      })
      ctx.restore()

      // Etichette nel margine: «ioni» sulla riga degli ioni, «V(x)» a metà della curva
      ctx.font = sansFont(10.5)
      ctx.fillStyle = TOKENS.dim
      ctx.textAlign = 'right'
      ctx.textBaseline = 'alphabetic'
      ctx.fillText(s.scene.ionsLabel, MARGIN_LEFT - 8, ionY + 4)
      drawMathText(ctx, s.scene.vLabel, MARGIN_LEFT - 8, vZeroY + 4, {
        color: hl === 'V2G' ? quantityColor('V2G') : quantityColor('VG'),
        size: 12,
        align: 'right'
      })
    }

    // Separatore leggero tra fascia 1 e fascia 2
    ctx.strokeStyle = withAlpha(TOKENS.line, 0.7)
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(MARGIN_LEFT, uTop - 3 + 0.5)
    ctx.lineTo(w - MARGIN_RIGHT, uTop - 3 + 0.5)
    ctx.stroke()

    // =========================================================================
    // FASCIA 2: Re u_k(x) (Im tratteggiata, punti equivalenti su tutte le celle)
    // =========================================================================
    {
      const uMid = uTop + Math.round(uH * 0.5)
      let uMaxAbs = 1.35
      for (let i = 0; i <= p.visibleEndIndex; i++) {
        const mag = Math.hypot(p.uRe[i], p.uIm[i])
        if (mag > uMaxAbs) uMaxAbs = mag
      }
      const uScale = Math.max(10, (uH * 0.44) / uMaxAbs)

      // Linea dello zero: sottile e neutra
      ctx.strokeStyle = withAlpha(TOKENS.dim, 0.6)
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(MARGIN_LEFT, uMid + 0.5)
      ctx.lineTo(w - MARGIN_RIGHT, uMid + 0.5)
      ctx.stroke()

      ctx.save()
      ctx.globalAlpha = emU

      ctx.save()
      ctx.beginPath()
      ctx.rect(MARGIN_LEFT, uTop, plotW, uH)
      ctx.clip()

      // Copia traslata di u_k durante «Trasla di a»: sotto Re u_k, larga e chiara, così si vede coincidere
      if (animRef.current.active && shiftCells > 0) {
        ctx.strokeStyle = withAlpha(colPale, 0.9)
        ctx.lineWidth = 4.2
        ctx.setLineDash([6, 5])
        ctx.beginPath()
        for (let i = 0; i <= p.visibleEndIndex; i++) {
          const c = p.cellGrid[i]
          const val = sampleAtCell(p.cellGrid, p.uRe, c + shiftCells)
          const px = X(c)
          const py = uMid - val * uScale
          if (i === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        ctx.stroke()
        ctx.setLineDash([])
      }

      // Im u_k(x) tratteggiata (solo con strumento «Parte immaginaria»)
      if (p.showImag) {
        ctx.strokeStyle = withAlpha(colPsi, 0.85)
        ctx.lineWidth = 1.5
        ctx.setLineDash([2, 3])
        ctx.beginPath()
        for (let i = 0; i <= p.visibleEndIndex; i++) {
          const px = X(p.cellGrid[i])
          const py = uMid - p.uIm[i] * uScale
          if (i === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        ctx.stroke()
        ctx.setLineDash([])
      }

      // Re u_k(x) continua
      ctx.strokeStyle = colPsi
      ctx.lineWidth = psiOn && p.psiPart !== 'psi' ? 2.5 : 1.9
      ctx.beginPath()
      for (let i = 0; i <= p.visibleEndIndex; i++) {
        const px = X(p.cellGrid[i])
        const py = uMid - p.uRe[i] * uScale
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()

      // Punti equivalenti x₀ + na (x₀ ∈ [−0,5; 0,5) a): su u_k hanno lo stesso valore in ogni cella
      if (hoverFrac !== null) {
        const valRe = sampleAtCell(p.cellGrid, p.uRe, hoverFrac)
        const pyRe = uMid - valRe * uScale
        const halfBandPx = Math.max(4, (X(1) - X(0)) * 0.08)

        ctx.strokeStyle = withAlpha(colPsi, 0.45)
        ctx.lineWidth = 1
        ctx.setLineDash([2, 3])
        ctx.beginPath()
        ctx.moveTo(X(hoverFrac), pyRe)
        ctx.lineTo(X(8 + hoverFrac), pyRe)
        ctx.stroke()
        ctx.setLineDash([])

        for (let cell = 0; cell <= 8; cell++) {
          const cx = X(cell + hoverFrac)
          ctx.fillStyle = withAlpha(colPsi, 0.14)
          ctx.fillRect(cx - halfBandPx, uTop + 2, 2 * halfBandPx, uH - 4)
          ctx.fillStyle = colPsi
          ctx.strokeStyle = TOKENS.bg
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.arc(cx, pyRe, 3.6, 0, 2 * Math.PI)
          ctx.fill()
          ctx.stroke()
        }
      }
      ctx.restore() // fine clip u_k

      // Etichette nel margine: «Re u_k(x)» e, con lo strumento, «Im u_k(x)»
      drawPrefixedMath(ctx, s.scene.reWord, s.scene.uMath, MARGIN_LEFT - 8, uMid - (p.showImag ? 2 : -4), {
        color: colPsi,
        size: 12
      })
      if (p.showImag) {
        drawPrefixedMath(ctx, s.scene.imWord, s.scene.uMath, MARGIN_LEFT - 8, uMid + 14, {
          color: colPsi,
          size: 12,
          dashSample: true
        })
      }

      // Legenda della copia traslata di u_k
      if (animRef.current.active && shiftCells > 0) {
        drawLegend(ctx, w - MARGIN_RIGHT - 4, uTop + 11, [
          { kind: 'swatch', color: colPale, dash: [5, 3], width: 3 },
          { kind: 'text', text: s.scene.translateU, color: colPale }
        ])
      }
      ctx.restore()
    }

    // Separatore leggero tra fascia 2 e fascia 3
    ctx.strokeStyle = withAlpha(TOKENS.line, 0.7)
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(MARGIN_LEFT, psiTop - 3 + 0.5)
    ctx.lineTo(w - MARGIN_RIGHT, psiTop - 3 + 0.5)
    ctx.stroke()

    // =========================================================================
    // FASCIA 3: parentesi q celle + fasori + Re ψ_k(x) con ±|ψ| e cos kx
    // =========================================================================
    {
      const waveMid = Math.round((waveTop + waveBot) * 0.5)
      let psiMaxAbs = 1.35
      for (let i = 0; i <= p.visibleEndIndex; i++) {
        const mag = Math.hypot(p.uRe[i], p.uIm[i])
        if (mag > psiMaxAbs) psiMaxAbs = mag
      }
      const waveScale = Math.max(10, ((waveBot - waveTop) * 0.46) / psiMaxAbs)

      // 1) Parentesi di ripetizione per q ≤ 8 celle: etichetta SOPRA la linea, senza fondo,
      //    e mai a sinistra della cella 0 (per q = 1, 2 l'etichetta sporge a destra della parentesi)
      if (hasBracket && p.repeatCells !== null) {
        const q = p.repeatCells
        const bx0 = X(0)
        const bx1 = X(q)
        const by = psiTop + 12
        ctx.save()
        ctx.globalAlpha = emAny('k', 'psi')
        ctx.strokeStyle = withAlpha(colK, 0.85)
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.moveTo(bx0, by + 4)
        ctx.lineTo(bx0, by)
        ctx.lineTo(bx1, by)
        ctx.lineTo(bx1, by + 4)
        ctx.stroke()

        const label = s.scene.repeatCells(q)
        ctx.font = sansFont(11)
        const lw = ctx.measureText(label).width
        const minMid = bx0 + lw / 2
        const maxMid = w - MARGIN_RIGHT - lw / 2
        const midX = clamp((bx0 + bx1) / 2, minMid, Math.max(minMid, maxMid))
        ctx.fillStyle = colK
        ctx.textAlign = 'center'
        ctx.textBaseline = 'alphabetic'
        ctx.fillText(label, midX, by - 4)
        ctx.restore()
      }

      // 2) Fila di fasori e^{ikna} (n = 0…8); si attenuano insieme a k
      ctx.save()
      const phasorAlpha = em('k')
      for (let n = 0; n <= 8; n++) {
        const cx = X(n)
        const cy = phasorCenterY
        ctx.globalAlpha = phasorAlpha
        ctx.fillStyle = TOKENS.panel
        ctx.strokeStyle = withAlpha(TOKENS.lineStrong, 0.9)
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.arc(cx, cy, dialRadius, 0, 2 * Math.PI)
        ctx.fill()
        ctx.stroke()

        ctx.strokeStyle = withAlpha(TOKENS.dim, 0.45)
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.lineTo(cx + dialRadius * 0.85, cy)
        ctx.stroke()

        const angle = p.k * n * p.a
        const arrowLen = dialRadius * 0.82
        // `alpha` dentro drawArrow: la freccia ignora il globalAlpha esterno
        drawArrow(ctx, cx, cy, cx + arrowLen * Math.cos(angle), cy - arrowLen * Math.sin(angle), {
          color: colK,
          width: hl === 'k' ? 2.1 : 1.6,
          head: Math.max(4, dialRadius * 0.42),
          alpha: phasorAlpha
        })
      }
      ctx.globalAlpha = phasorAlpha
      drawMathText(ctx, s.scene.phasorRowLabel, MARGIN_LEFT - 8, phasorCenterY + 4, {
        color: colK,
        size: 11.5,
        align: 'right'
      })
      ctx.restore()

      // 3) Re ψ_k(x), fascia ±|ψ|, cos kx, animazione «Trasla di a»
      ctx.save()
      ctx.beginPath()
      ctx.rect(MARGIN_LEFT, waveTop - 4, plotW, waveBot - waveTop + 8)
      ctx.clip()

      // Asse zero
      ctx.strokeStyle = withAlpha(TOKENS.dim, 0.55)
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(MARGIN_LEFT, waveMid + 0.5)
      ctx.lineTo(w - MARGIN_RIGHT, waveMid + 0.5)
      ctx.stroke()

      // Fascia piena ±|ψ| = ±|u_k|: l'unica immagine della densità periodica
      ctx.save()
      ctx.globalAlpha = emPsiEnv
      ctx.beginPath()
      for (let i = 0; i <= p.visibleEndIndex; i++) {
        const px = X(p.cellGrid[i])
        const env = Math.hypot(p.uRe[i], p.uIm[i]) * waveScale
        if (i === 0) ctx.moveTo(px, waveMid - env)
        else ctx.lineTo(px, waveMid - env)
      }
      for (let i = p.visibleEndIndex; i >= 0; i--) {
        const px = X(p.cellGrid[i])
        const env = Math.hypot(p.uRe[i], p.uIm[i]) * waveScale
        ctx.lineTo(px, waveMid + env)
      }
      ctx.closePath()
      ctx.fillStyle = withAlpha(colPsi, psiOn && p.psiPart !== 'u' ? 0.2 : 0.12)
      ctx.fill()
      ctx.strokeStyle = withAlpha(colPsi, 0.45)
      ctx.lineWidth = 1
      for (const sign of [-1, 1]) {
        ctx.beginPath()
        for (let i = 0; i <= p.visibleEndIndex; i++) {
          const px = X(p.cellGrid[i])
          const py = waveMid + sign * Math.hypot(p.uRe[i], p.uIm[i]) * waveScale
          if (i === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        ctx.stroke()
      }
      ctx.restore()

      // Onda piana cos(kx) tratteggiata (ampiezza 1, colore k)
      ctx.save()
      ctx.globalAlpha = em('k')
      ctx.strokeStyle = withAlpha(colK, 0.85)
      ctx.lineWidth = hl === 'k' ? 2 : 1.3
      ctx.setLineDash([5, 4])
      ctx.beginPath()
      for (let i = 0; i <= p.visibleEndIndex; i++) {
        const c = p.cellGrid[i]
        const px = X(c)
        const py = waveMid - Math.cos(p.k * c * p.a) * waveScale
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
      ctx.setLineDash([])
      ctx.restore()

      // e^{ika}ψ(x) tratteggiata, larga e chiara (famiglia ψ): sotto, così ψ(x + a) vi si vede sopra
      if (animRef.current.active && shiftCells > 0) {
        ctx.save()
        ctx.globalAlpha = emPsiCurve
        ctx.strokeStyle = withAlpha(colPale, 0.95)
        ctx.lineWidth = 4.2
        ctx.setLineDash([7, 5])
        ctx.beginPath()
        for (let i = 0; i <= p.visibleEndIndex; i++) {
          const px = X(p.cellGrid[i])
          const py = waveMid - p.translatedPsiRe[i] * waveScale
          if (i === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        ctx.stroke()
        ctx.setLineDash([])
        ctx.restore()
      }

      // Im ψ_k(x) tratteggiata fine (solo con strumento «Parte immaginaria»)
      if (p.showImag) {
        ctx.save()
        ctx.globalAlpha = emPsiCurve
        ctx.strokeStyle = withAlpha(colPsi, 0.9)
        ctx.lineWidth = 1.5
        ctx.setLineDash([2, 3])
        ctx.beginPath()
        for (let i = 0; i <= p.visibleEndIndex; i++) {
          const px = X(p.cellGrid[i])
          const py = waveMid - p.psiIm[i] * waveScale
          if (i === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        ctx.stroke()
        ctx.setLineDash([])
        ctx.restore()
      }

      // Re ψ_k(x) principale (tono realPartWave)
      ctx.save()
      ctx.globalAlpha = emPsiCurve
      ctx.strokeStyle = colReal
      ctx.lineWidth = psiOn && p.psiPart !== 'u' ? 2.6 : 2
      ctx.beginPath()
      for (let i = 0; i <= p.visibleEndIndex; i++) {
        const px = X(p.cellGrid[i])
        const py = waveMid - p.psiRe[i] * waveScale
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
      ctx.restore()

      // ψ(x + Δx): copia continua e sottile che scivola a sinistra; a fine corsa coincide con e^{ika}ψ(x)
      if (animRef.current.active && shiftCells > 0) {
        ctx.save()
        ctx.globalAlpha = emPsiCurve
        ctx.strokeStyle = colPsi
        ctx.lineWidth = 1.3
        ctx.beginPath()
        for (let i = 0; i <= p.visibleEndIndex; i++) {
          const c = p.cellGrid[i]
          const val = sampleAtCell(p.cellGrid, p.psiRe, c + shiftCells)
          const px = X(c)
          const py = waveMid - val * waveScale
          if (i === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        ctx.stroke()
        ctx.restore()
      }

      // Punti equivalenti anche su Re ψ: i valori NON sono uguali, differiscono per e^{ika} (il teorema)
      if (hoverFrac !== null) {
        ctx.save()
        ctx.globalAlpha = Math.max(emPsiCurve, 0.6)
        for (let cell = 0; cell <= 8; cell++) {
          const c = cell + hoverFrac
          const cx = X(c)
          const val = sampleAtCell(p.cellGrid, p.psiRe, c)
          ctx.strokeStyle = withAlpha(colPsi, 0.35)
          ctx.lineWidth = 1
          ctx.setLineDash([2, 3])
          ctx.beginPath()
          ctx.moveTo(cx, waveTop)
          ctx.lineTo(cx, waveBot)
          ctx.stroke()
          ctx.setLineDash([])
          ctx.fillStyle = colReal
          ctx.strokeStyle = TOKENS.bg
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.arc(cx, waveMid - val * waveScale, 3.6, 0, 2 * Math.PI)
          ctx.fill()
          ctx.stroke()
        }
        ctx.restore()
      }

      ctx.restore() // fine clip onda

      // Etichette nel margine (fuori dal clip): ogni curva dice che cos'è
      {
        const mx = MARGIN_LEFT - 8
        ctx.save()
        ctx.globalAlpha = emPsiCurve
        drawPrefixedMath(ctx, s.scene.reWord, s.scene.psiMath, mx, waveMid - 8, { color: colReal, size: 12 })
        if (p.showImag) {
          drawPrefixedMath(ctx, s.scene.imWord, s.scene.psiMath, mx, waveMid - 23, {
            color: colPsi,
            size: 12,
            dashSample: true
          })
        }
        ctx.restore()
        ctx.save()
        ctx.globalAlpha = emPsiEnv
        fitMathRight(ctx, s.scene.envelopeLabel, mx, waveMid + 6, { color: colPsi, size: 10.5, maxWidth: MARGIN_LEFT - 12 })
        ctx.restore()
        drawMathText(ctx, s.scene.cosLabel, mx, waveMid + 20, {
          color: withAlpha(colK, em('k') < 1 ? 0.5 : 0.9),
          size: 10.5,
          align: 'right'
        })
      }

      // Legenda della traslazione (fondo sul grafico): ψ(x + a) e e^{ika}ψ(x) coincidono
      if (animRef.current.active) {
        if (done) {
          drawLegend(ctx, w - MARGIN_RIGHT - 4, waveTop + 6, [
            { kind: 'swatch', color: colPsi, width: 1.6 },
            { kind: 'text', text: s.scene.translateCopy, color: colPsi },
            { kind: 'swatch', color: colPale, dash: [5, 3], width: 3 },
            { kind: 'text', text: s.scene.translateFactor, color: colPale },
            { kind: 'text', text: s.scene.translateSame, color: TOKENS.muted, plain: true }
          ])
        } else {
          drawLegend(ctx, w - MARGIN_RIGHT - 4, waveTop + 6, [
            { kind: 'text', text: s.scene.translateSliding, color: colPsi }
          ])
        }
      }
    }

    return animating
  })

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>): void => {
    const rect = e.currentTarget.getBoundingClientRect()
    const plotW = Math.max(20, rect.width - MARGIN_LEFT - MARGIN_RIGHT)
    const relX = e.clientX - rect.left - MARGIN_LEFT
    if (relX < 0 || relX > plotW) {
      if (hoverFrac !== null) {
        setHoverFrac(null)
        props.onHoverCellFrac?.(null)
      }
      return
    }
    const c = NUMERICS.cellsMin + (relX / plotW) * (NUMERICS.cellsMax - NUMERICS.cellsMin)
    // x₀ centrato sullo ione: x₀ ∈ [−0,5; 0,5) a
    let frac = c - Math.round(c)
    if (frac >= 0.5) frac -= 1
    setHoverFrac(frac)
    props.onHoverCellFrac?.(frac)
  }

  const handlePointerLeave = (): void => {
    setHoverFrac(null)
    props.onHoverCellFrac?.(null)
  }

  return (
    <canvas
      ref={canvasRef}
      className="real-canvas bloch-real-canvas"
      role="img"
      aria-label={s.scene.realAria}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    />
  )
})

/** Interpolazione lineare sui campioni uniformi di `cellGrid` (c ∈ [−0,5, 9,5]). */
function sampleAtCell(cellGrid: Float64Array, values: Float64Array, cellPos: number): number {
  const c0 = cellGrid[0]
  const c1 = cellGrid[cellGrid.length - 1]
  const t = ((cellPos - c0) / (c1 - c0)) * (cellGrid.length - 1)
  const idx = Math.max(0, Math.min(cellGrid.length - 2, Math.floor(t)))
  const frac = Math.max(0, Math.min(1, t - idx))
  return values[idx] + frac * (values[idx + 1] - values[idx])
}

/** «Re u_k(x)»: prefisso in tondo + matematica con pedici veri, allineati a destra in `xRight`. */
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
  ctx.font = sansFont(o.size - 1)
  ctx.fillStyle = o.color
  ctx.textAlign = 'right'
  ctx.textBaseline = 'alphabetic'
  const pw = ctx.measureText(prefix + ' ').width
  ctx.fillText(prefix + ' ', xRight - mw - 1, y)
  if (o.dashSample) {
    // campione del tratteggio, a sinistra del testo
    const x1 = xRight - mw - pw - 4
    ctx.strokeStyle = o.color
    ctx.lineWidth = 1.5
    ctx.setLineDash([2, 3])
    ctx.beginPath()
    ctx.moveTo(x1 - 12, y - 3.5)
    ctx.lineTo(x1, y - 3.5)
    ctx.stroke()
    ctx.setLineDash([])
  }
  ctx.restore()
}

/** Matematica allineata a destra, rimpicciolita finché sta in `maxWidth`. */
function fitMathRight(
  ctx: CanvasRenderingContext2D,
  text: string,
  xRight: number,
  y: number,
  o: { color: string; size: number; maxWidth: number }
): void {
  let size = o.size
  while (size > 8 && measureMathText(ctx, text, size) > o.maxWidth) size -= 0.5
  drawMathText(ctx, text, xRight, y, { color: o.color, size, align: 'right' })
}

type LegendItem =
  | { kind: 'swatch'; color: string; dash?: number[]; width: number }
  | { kind: 'text'; text: string; color: string; plain?: boolean }

/** Legenda in una riga, allineata a destra in `xRight` (baseline `y`), con fondo che stacca dal grafico. */
function drawLegend(ctx: CanvasRenderingContext2D, xRight: number, y: number, items: readonly LegendItem[]): void {
  const size = 11
  const SWATCH = 20
  const SPACE = 6
  const widthOf = (it: LegendItem): number => {
    if (it.kind === 'swatch') return SWATCH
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
  ctx.fillRect(x0 - 5, y - 11, total + 10, 17)
  let x = x0
  items.forEach((it, i) => {
    if (i > 0) x += SPACE
    if (it.kind === 'swatch') {
      ctx.strokeStyle = it.color
      ctx.lineWidth = it.width
      ctx.setLineDash(it.dash ?? [])
      ctx.beginPath()
      ctx.moveTo(x, y - 3.5)
      ctx.lineTo(x + SWATCH, y - 3.5)
      ctx.stroke()
      ctx.setLineDash([])
    } else if (it.plain) {
      ctx.font = sansFont(size)
      ctx.fillStyle = it.color
      ctx.textAlign = 'left'
      ctx.textBaseline = 'alphabetic'
      ctx.fillText(it.text, x, y)
    } else {
      drawMathText(ctx, it.text, x, y, { color: it.color, size })
    }
    x += widthOf(it)
  })
  ctx.restore()
}
