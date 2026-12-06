/**
 * Spazio reale della sezione «La forma di Bloch» su Canvas 2D:
 * finestra fissa in celle x ∈ [−0,5a, 8,5a] (9 ioni in x = 0…8a), tre fasce allineate:
 * 1. V(x) con ioni e passo reticolare a;
 * 2. u_k(x) periodica, con evidenziazione sincrona su tutte le celle al passaggio del mouse;
 * 3. Re ψ_k(x) con inviluppo ±|ψ|, cos kx tratteggiata, fila di fasori e^{ikna} e parentesi
 *    di periodicità dopo q ≤ 8 celle; animazione «Trasla di a» di 0,8 s.
 */
import { memo, useRef, useState, type JSX, type PointerEvent } from 'react'
import { quantityColor, toneColor, TOKENS, type QuantityId } from '../../ui/theme'
import { easeInOutCubic, useReducedMotion } from '../../ui/motion'
import { formatNumber } from '../../ui/format'
import { drawMathText, sansFont, useCanvasDraw, withAlpha } from '../../viz/canvas'
import { drawArrow } from '../../viz/plot'
import { NUMERICS } from './manifest'
import { strings as s } from './strings'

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
  readonly onHoverCellFrac?: (frac: number | null) => void
}

const DIM = 0.25
const MARGIN_LEFT = 62
const MARGIN_RIGHT = 16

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

    const plotW = Math.max(20, w - MARGIN_LEFT - MARGIN_RIGHT)
    const cMin = NUMERICS.cellsMin
    const cMax = NUMERICS.cellsMax
    const X = (c: number): number => MARGIN_LEFT + ((c - cMin) / (cMax - cMin)) * plotW
    const em = (q: QuantityId): number => (p.highlight === null || p.highlight === q ? 1 : DIM)
    const emAny = (...qs: QuantityId[]): number =>
      p.highlight === null || qs.some((q) => p.highlight === q) ? 1 : DIM

    // Ripartizione verticale delle tre fasce (compatte ma leggibili anche a 800×700)
    const topPad = 8
    const botPad = 10
    const availH = Math.max(180, h - topPad - botPad)

    const vTop = topPad
    const vH = Math.round(availH * 0.2)
    const uTop = vTop + vH + 6
    const uH = Math.round(availH * 0.25)
    const psiTop = uTop + uH + 6
    const psiH = Math.max(90, topPad + availH - psiTop)

    // Guide verticali di separazione delle celle (x = 0…8a)
    ctx.save()
    ctx.globalAlpha = em('a')
    ctx.strokeStyle = p.highlight === 'a' ? withAlpha(quantityColor('a'), 0.55) : TOKENS.line
    ctx.lineWidth = p.highlight === 'a' ? 1.3 : 1
    for (let i = 0; i <= 8; i++) {
      const px = Math.round(X(i)) + 0.5
      ctx.beginPath()
      ctx.moveTo(px, vTop + 10)
      ctx.lineTo(px, psiTop + psiH - 2)
      ctx.stroke()
    }
    ctx.restore()

    // =========================================================================
    // FASCIA 1: V(x), ioni (x = 0…8a) e passo reticolare a
    // =========================================================================
    {
      const ionY = vTop + 12
      const vZeroY = vTop + Math.round(vH * 0.58)
      const vAmp = Math.max(8, vH * 0.34)
      let vMaxAbs = 3.2
      for (let i = 0; i <= p.visibleEndIndex; i++) {
        vMaxAbs = Math.max(vMaxAbs, Math.abs(p.potentialSamples[i]))
      }

      // Asse zero del potenziale
      ctx.strokeStyle = withAlpha(TOKENS.dim, 0.55)
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(MARGIN_LEFT, vZeroY + 0.5)
      ctx.lineTo(w - MARGIN_RIGHT, vZeroY + 0.5)
      ctx.stroke()

      // Curva V(x)
      ctx.save()
      ctx.globalAlpha = emAny('VG', 'V2G')
      ctx.strokeStyle = p.highlight === 'V2G' ? quantityColor('V2G') : quantityColor('VG')
      ctx.lineWidth = p.highlight === 'VG' || p.highlight === 'V2G' ? 2.4 : 1.75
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
        ctx.arc(X(i), ionY, 3.4, 0, 2 * Math.PI)
        ctx.fill()
      }

      // Etichetta passo reticolare a (fra cella 3 e cella 4)
      ctx.save()
      ctx.globalAlpha = em('a')
      const ax0 = X(3)
      const ax1 = X(4)
      const aY = ionY
      ctx.strokeStyle = quantityColor('a')
      ctx.lineWidth = p.highlight === 'a' ? 2.4 : 1.6
      ctx.beginPath()
      ctx.moveTo(ax0 + 6, aY)
      ctx.lineTo(ax1 - 6, aY)
      ctx.stroke()
      // Piccole stanghette ai capi
      ctx.beginPath()
      ctx.moveTo(ax0 + 6, aY - 3)
      ctx.lineTo(ax0 + 6, aY + 3)
      ctx.moveTo(ax1 - 6, aY - 3)
      ctx.lineTo(ax1 - 6, aY + 3)
      ctx.stroke()
      drawMathText(ctx, `a = ${formatNumber(p.a, 1)} Å`, (ax0 + ax1) / 2, aY - 4, {
        color: quantityColor('a'),
        size: 11.5,
        align: 'center',
        backdrop: TOKENS.bg
      })
      ctx.restore()

      drawMathText(ctx, s.scene.vLabel, MARGIN_LEFT - 8, vZeroY + 4, {
        color: p.highlight === 'V2G' ? quantityColor('V2G') : quantityColor('VG'),
        size: 12.5,
        align: 'right'
      })
      ctx.font = sansFont(10.5)
      ctx.fillStyle = TOKENS.dim
      ctx.textAlign = 'right'
      ctx.textBaseline = 'alphabetic'
      ctx.fillText(s.scene.ionsLabel, MARGIN_LEFT - 8, ionY + 3)
    }

    // Separatore leggero tra fascia 1 e fascia 2
    ctx.strokeStyle = withAlpha(TOKENS.line, 0.7)
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(MARGIN_LEFT, uTop - 3 + 0.5)
    ctx.lineTo(w - MARGIN_RIGHT, uTop - 3 + 0.5)
    ctx.stroke()

    // =========================================================================
    // FASCIA 2: u_k(x) (Re continua, Im tratteggiata, hover sincrono su tutte le celle)
    // =========================================================================
    {
      const uMid = uTop + Math.round(uH * 0.56)
      let uMaxAbs = 1.35
      for (let i = 0; i <= p.visibleEndIndex; i++) {
        const mag = Math.hypot(p.uRe[i], p.uIm[i])
        if (mag > uMaxAbs) uMaxAbs = mag
      }
      const uScale = Math.max(10, (uH * 0.4) / uMaxAbs)
      const colPsi = quantityColor('psi')

      // Asse zero di u_k
      ctx.strokeStyle = withAlpha(TOKENS.dim, 0.55)
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(MARGIN_LEFT, uMid + 0.5)
      ctx.lineTo(w - MARGIN_RIGHT, uMid + 0.5)
      ctx.stroke()

      ctx.save()
      ctx.globalAlpha = em('psi')

      // Clip alla regione orizzontale del grafico
      ctx.save()
      ctx.beginPath()
      ctx.rect(MARGIN_LEFT, uTop, plotW, uH)
      ctx.clip()

      // Copia traslata di u_k durante «Trasla di a»: u_k(x + Δc·a) coincide con u_k(x) a Δc = 1
      if (animRef.current.active && shiftCells > 0) {
        ctx.strokeStyle = withAlpha(colPsi, 0.75)
        ctx.lineWidth = 1.6
        ctx.setLineDash([5, 4])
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
        ctx.strokeStyle = withAlpha(colPsi, 0.8)
        ctx.lineWidth = 1.5
        ctx.setLineDash([3, 3])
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
      ctx.lineWidth = p.highlight === 'psi' ? 2.5 : 1.9
      ctx.beginPath()
      for (let i = 0; i <= p.visibleEndIndex; i++) {
        const px = X(p.cellGrid[i])
        const py = uMid - p.uRe[i] * uScale
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()

      // Hover sincrono su tutte le 8 celle [0, 8]: u_k(x₀ + na) = u_k(x₀)
      if (hoverFrac !== null) {
        const valRe = sampleAtCell(p.cellGrid, p.uRe, hoverFrac)
        const pyRe = uMid - valRe * uScale
        const halfBandPx = Math.max(4, ((X(1) - X(0)) * 0.08))

        // Orizzontale leggera che unisce i punti identici
        ctx.strokeStyle = withAlpha(colPsi, 0.4)
        ctx.lineWidth = 1
        ctx.setLineDash([2, 3])
        ctx.beginPath()
        ctx.moveTo(X(0), pyRe)
        ctx.lineTo(X(8), pyRe)
        ctx.stroke()
        ctx.setLineDash([])

        for (let cell = 0; cell < 8; cell++) {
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

      drawMathText(ctx, s.scene.uLabel, MARGIN_LEFT - 8, uMid + 4, {
        color: colPsi,
        size: 12.5,
        align: 'right'
      })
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
    // FASCIA 3: parentesi q celle + fila di fasori + Re ψ_k(x) con ±|ψ| e cos kx
    // =========================================================================
    {
      const hasBracket = p.repeatCells !== null && p.repeatCells <= 8
      const bracketH = hasBracket ? 18 : 4
      const dialRadius = Math.max(9, Math.min(13, (X(1) - X(0)) * 0.24))
      const phasorCenterY = psiTop + bracketH + dialRadius + 2
      const waveTop = phasorCenterY + dialRadius + 16
      const waveBot = psiTop + psiH - 6
      const waveMid = Math.round((waveTop + waveBot) * 0.5)

      let psiMaxAbs = 1.35
      for (let i = 0; i <= p.visibleEndIndex; i++) {
        const mag = Math.hypot(p.uRe[i], p.uIm[i])
        if (mag > psiMaxAbs) psiMaxAbs = mag
      }
      const waveScale = Math.max(12, ((waveBot - waveTop) * 0.44) / psiMaxAbs)
      const colK = quantityColor('k')
      const colPsi = quantityColor('psi')
      const colReal = toneColor('realPartWave')

      // 1) Parentesi graffa / di ripetizione per q ≤ 8 celle
      if (hasBracket && p.repeatCells !== null) {
        const q = p.repeatCells
        const bx0 = X(0)
        const bx1 = X(q)
        const by = psiTop + 13
        ctx.save()
        ctx.globalAlpha = emAny('k', 'psi')
        ctx.strokeStyle = withAlpha(colK, 0.75)
        ctx.lineWidth = 1.25
        ctx.beginPath()
        ctx.moveTo(bx0, by + 4)
        ctx.lineTo(bx0, by)
        ctx.lineTo(bx1, by)
        ctx.lineTo(bx1, by + 4)
        ctx.stroke()

        const label = s.scene.repeatCells(q)
        ctx.font = sansFont(11)
        const lw = ctx.measureText(label).width
        const midX = Math.max(MARGIN_LEFT + lw / 2 + 4, Math.min(w - MARGIN_RIGHT - lw / 2 - 4, (bx0 + bx1) / 2))
        ctx.fillStyle = TOKENS.bg
        ctx.fillRect(midX - lw / 2 - 5, by - 11, lw + 10, 14)
        ctx.fillStyle = colK
        ctx.textAlign = 'center'
        ctx.textBaseline = 'alphabetic'
        ctx.fillText(label, midX, by - 1)
        ctx.restore()
      }

      // 2) Fila di fasori e^{ikna} sopra le celle (n = 0…8)
      ctx.save()
      ctx.globalAlpha = em('k')
      for (let n = 0; n <= 8; n++) {
        const cx = X(n)
        const cy = phasorCenterY
        ctx.fillStyle = TOKENS.panel
        ctx.strokeStyle = withAlpha(TOKENS.lineStrong, 0.9)
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.arc(cx, cy, dialRadius, 0, 2 * Math.PI)
        ctx.fill()
        ctx.stroke()

        // Riferimento orizzontale (angolo 0)
        ctx.strokeStyle = withAlpha(TOKENS.dim, 0.45)
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.lineTo(cx + dialRadius * 0.85, cy)
        ctx.stroke()

        const angle = p.k * n * p.a
        const arrowLen = dialRadius * 0.82
        drawArrow(ctx, cx, cy, cx + arrowLen * Math.cos(angle), cy - arrowLen * Math.sin(angle), {
          color: colK,
          width: p.highlight === 'k' ? 2.1 : 1.6,
          head: Math.max(4, dialRadius * 0.42)
        })
      }

      // Etichetta «×e^{ika}» sotto lo spazio tra i primi due fasori (n = 0 e n = 1), libera dalla graffa superiore
      const x01 = (X(0) + X(1)) / 2
      drawMathText(ctx, s.scene.phasorFactor, x01, phasorCenterY + dialRadius + 11, {
        color: colK,
        size: 10.5,
        align: 'center',
        backdrop: TOKENS.bg
      })
      ctx.restore()

      // 3) Onda Re ψ_k(x), inviluppo ±|ψ|, cos kx tratteggiata, animazione «Trasla di a»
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

      // Inviluppo ±|ψ| (riempimento leggero periodico, colore psi)
      ctx.save()
      ctx.globalAlpha = em('psi')
      ctx.beginPath()
      for (let i = 0; i <= p.visibleEndIndex; i++) {
        const px = X(p.cellGrid[i])
        const env = Math.hypot(p.uRe[i], p.uIm[i]) * waveScale
        const py = waveMid - env
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      for (let i = p.visibleEndIndex; i >= 0; i--) {
        const px = X(p.cellGrid[i])
        const env = Math.hypot(p.uRe[i], p.uIm[i]) * waveScale
        ctx.lineTo(px, waveMid + env)
      }
      ctx.closePath()
      ctx.fillStyle = withAlpha(colPsi, 0.11)
      ctx.fill()

      ctx.strokeStyle = withAlpha(colPsi, 0.35)
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let i = 0; i <= p.visibleEndIndex; i++) {
        const px = X(p.cellGrid[i])
        const py = waveMid - Math.hypot(p.uRe[i], p.uIm[i]) * waveScale
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
      ctx.beginPath()
      for (let i = 0; i <= p.visibleEndIndex; i++) {
        const px = X(p.cellGrid[i])
        const py = waveMid + Math.hypot(p.uRe[i], p.uIm[i]) * waveScale
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
      ctx.restore()

      // Onda piana cos(kx) tratteggiata (ampiezza 1, colore k)
      ctx.save()
      ctx.globalAlpha = em('k')
      ctx.strokeStyle = withAlpha(colK, 0.85)
      ctx.lineWidth = p.highlight === 'k' ? 2 : 1.3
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

      // Im ψ_k(x) tratteggiata (solo con strumento «Parte immaginaria»)
      if (p.showImag) {
        ctx.save()
        ctx.globalAlpha = em('psi')
        ctx.strokeStyle = withAlpha(colPsi, 0.85)
        ctx.lineWidth = 1.5
        ctx.setLineDash([3, 3])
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
      ctx.globalAlpha = emAny('psi', 'k')
      ctx.strokeStyle = colReal
      ctx.lineWidth = p.highlight === 'psi' ? 2.6 : 2
      ctx.beginPath()
      for (let i = 0; i <= p.visibleEndIndex; i++) {
        const px = X(p.cellGrid[i])
        const py = waveMid - p.psiRe[i] * waveScale
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
      ctx.restore()

      // Animazione «Trasla di a»: copia di ψ(x + progress·a) scivola a sinistra; a fine corsa e^{ika}ψ(x) vi si sovrappone
      if (animRef.current.active && shiftCells > 0) {
        ctx.save()
        ctx.strokeStyle = colPsi
        ctx.lineWidth = 2
        ctx.setLineDash([6, 4])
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
        ctx.setLineDash([])

        if (rawProgress >= 0.96) {
          ctx.strokeStyle = colK
          ctx.lineWidth = 2.6
          ctx.setLineDash([2, 5])
          ctx.beginPath()
          for (let i = 0; i <= p.visibleEndIndex; i++) {
            const px = X(p.cellGrid[i])
            const py = waveMid - p.translatedPsiRe[i] * waveScale
            if (i === 0) ctx.moveTo(px, py)
            else ctx.lineTo(px, py)
          }
          ctx.stroke()
          ctx.setLineDash([])
        }
        ctx.restore()
      }

      ctx.restore() // fine clip onda

      // Etichette della fascia 3 (a sinistra, fuori dal clip dell'onda)
      drawMathText(ctx, s.scene.psiLabel, MARGIN_LEFT - 8, waveMid + 4, {
        color: colReal,
        size: 12.5,
        align: 'right'
      })
      drawMathText(ctx, s.scene.cosLabel, MARGIN_LEFT - 8, waveMid + 20, {
        color: withAlpha(colK, 0.85),
        size: 10.5,
        align: 'right'
      })

      // Stato traslazione in alto a destra nella fascia 3 (se attiva)
      if (animRef.current.active) {
        const txt = rawProgress >= 0.96 ? s.scene.translateDone : s.scene.translateSliding
        drawMathText(ctx, txt, w - MARGIN_RIGHT - 4, waveTop + 10, {
          color: rawProgress >= 0.96 ? colK : colPsi,
          size: 11,
          align: 'right',
          backdrop: TOKENS.bg
        })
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
    if (c < 0 || c > 8) {
      if (hoverFrac !== null) {
        setHoverFrac(null)
        props.onHoverCellFrac?.(null)
      }
      return
    }
    const frac = c - Math.floor(c)
    const wrapped = frac >= 1 ? 0 : frac
    setHoverFrac(wrapped)
    props.onHoverCellFrac?.(wrapped)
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
