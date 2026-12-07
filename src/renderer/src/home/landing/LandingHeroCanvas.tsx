/**
 * Lavagna fisica dal vivo per l'Hero della pagina di presentazione.
 *
 * Unisce in una sola composizione geometrica (stile 3Blue1Brown, fondo piatto):
 * - fascia superiore: bande degli elettroni quasi liberi E±(k) con gap 2|V_G|
 *   calcolate da physics/nearlyFreeBands;
 * - fascia inferiore: catena ionica periodica + inviluppo |u_k| + onda di Bloch
 *   che trasla fluidamente nel tempo (e risponde leggermente al cursore).
 * Con prefers-reduced-motion: fotogramma statico nitido, zero loop continuo.
 */
import { useEffect, useRef, type JSX } from 'react'
import { nearlyFreeBands, zonePath1D } from '../../physics'
import { useReducedMotion } from '../../ui/motion'
import { DERIVED_TONES, QUANTITIES, TOKENS } from '../../ui/theme'
import { drawMathText, sansFont, useCanvasDraw, withAlpha } from '../../viz/canvas'

interface CachedHeroBands {
  readonly kNorm: Float64Array
  readonly free0: Float64Array
  readonly free1: Float64Array
  readonly b0: Float64Array
  readonly b1: Float64Array
  readonly eMin: number
  readonly eMax: number
}

let cachedBands: CachedHeroBands | null = null

function getHeroBands(): CachedHeroBands {
  if (cachedBands) return cachedBands
  const a = 3.0
  const path = zonePath1D(a, 121)
  const free = nearlyFreeBands({ a, fourier: [0, 0] }, path, { planeWaves: 7, bands: 2 })
  const gap = nearlyFreeBands({ a, fourier: [-1.45, 0] }, path, { planeWaves: 7, bands: 2 })
  const n = path.points.length
  const maxD = path.distance[n - 1] || 1
  const kNorm = new Float64Array(n)
  for (let i = 0; i < n; i++) kNorm[i] = path.distance[i] / maxD
  let eMin = Infinity
  let eMax = -Infinity
  for (const arr of [free.energies[0], free.energies[1], gap.energies[0], gap.energies[1]]) {
    for (let i = 0; i < arr.length; i++) {
      if (arr[i] < eMin) eMin = arr[i]
      if (arr[i] > eMax) eMax = arr[i]
    }
  }
  const pad = (eMax - eMin) * 0.12
  cachedBands = {
    kNorm,
    free0: free.energies[0],
    free1: free.energies[1],
    b0: gap.energies[0],
    b1: gap.energies[1],
    eMin: eMin - pad,
    eMax: eMax + pad
  }
  return cachedBands
}

export function LandingHeroCanvas(): JSX.Element {
  const reducedMotion = useReducedMotion()
  const timeRef = useRef(0)
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false })

  useEffect(() => {
    const onMove = (e: PointerEvent): void => {
      if (e.pointerType !== 'mouse') return
      pointerRef.current = {
        x: Math.max(0, Math.min(1, e.clientX / Math.max(1, window.innerWidth))),
        y: Math.max(0, Math.min(1, e.clientY / Math.max(1, window.innerHeight))),
        active: true
      }
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  const canvasRef = useCanvasDraw((ctx, size, dt) => {
    const { w, h } = size
    if (w <= 0 || h <= 0) return false

    if (!reducedMotion) {
      timeRef.current += dt
    }
    const t = reducedMotion ? 0.65 : timeRef.current
    const ptr = reducedMotion || !pointerRef.current.active ? 0.5 : pointerRef.current.x

    const bands = getHeroBands()

    // Sottile griglia di coordinate stile lavagna
    ctx.save()
    ctx.strokeStyle = withAlpha(TOKENS.line, 0.35)
    ctx.lineWidth = 1
    const gridStep = Math.max(36, Math.round(w / 12))
    for (let gx = gridStep; gx < w; gx += gridStep) {
      ctx.beginPath()
      ctx.moveTo(gx + 0.5, 0)
      ctx.lineTo(gx + 0.5, h)
      ctx.stroke()
    }
    for (let gy = gridStep; gy < h; gy += gridStep) {
      ctx.beginPath()
      ctx.moveTo(0, gy + 0.5)
      ctx.lineTo(w, gy + 0.5)
      ctx.stroke()
    }

    const padX = Math.max(24, w * 0.065)
    const plotW = w - 2 * padX
    const splitY = Math.round(h * 0.54)

    // Separatore netto tra spazio reciproco E(k) (sopra) e spazio reale ψ_k(x) (sotto)
    ctx.strokeStyle = TOKENS.line
    ctx.beginPath()
    ctx.moveTo(padX, splitY + 0.5)
    ctx.lineTo(w - padX, splitY + 0.5)
    ctx.stroke()

    // Etichette di fascia
    ctx.font = sansFont(10.5, 600)
    ctx.fillStyle = TOKENS.dim
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    ctx.fillText('SPAZIO RECIPROCO · E(k)', padX, 24)
    ctx.fillText('SPAZIO REALE · RETICOLO E ONDA DI BLOCH', padX, splitY + 22)

    // ---------- 1. Fascia superiore: Bande E(k) con apertura del gap ----------
    const topY0 = 36
    const topY1 = splitY - 26
    const topH = Math.max(40, topY1 - topY0)

    // Linee verticali di zona (-π/a, 0, π/a)
    ctx.strokeStyle = withAlpha(TOKENS.lineStrong, 0.6)
    ctx.setLineDash([3, 4])
    for (const [frac, label] of [
      [0, '−π/a'],
      [0.5, '0'],
      [1, 'π/a']
    ] as const) {
      const x = padX + frac * plotW
      ctx.beginPath()
      ctx.moveTo(x, topY0)
      ctx.lineTo(x, topY1)
      ctx.stroke()
      drawMathText(ctx, label, x, splitY - 9, { color: TOKENS.muted, size: 11, align: 'center' })
    }
    ctx.setLineDash([])

    // Linea base E(k)
    ctx.strokeStyle = TOKENS.lineStrong
    ctx.beginPath()
    ctx.moveTo(padX, topY1 + 0.5)
    ctx.lineTo(w - padX, topY1 + 0.5)
    ctx.stroke()

    // Respirazione dolce del gap (0.65..1.0 dell'ampiezza, influenzata lievemente dal cursore)
    const mix = reducedMotion ? 0.92 : 0.72 + 0.24 * Math.sin(t * 0.75) + (ptr - 0.5) * 0.14
    const clampedMix = Math.max(0.25, Math.min(1, mix))
    const eSpan = bands.eMax - bands.eMin || 1
    const yOfE = (e: number): number => topY1 - ((e - bands.eMin) / eSpan) * topH

    // Parabola libera tratteggiata
    ctx.strokeStyle = withAlpha(QUANTITIES.Ek.color, 0.32)
    ctx.lineWidth = 1.15
    ctx.setLineDash([4, 4])
    for (const freeBand of [bands.free0, bands.free1]) {
      ctx.beginPath()
      for (let i = 0; i < freeBand.length; i++) {
        const x = padX + bands.kNorm[i] * plotW
        const y = yOfE(freeBand[i])
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
    ctx.setLineDash([])

    // Fascia del gap a ±π/a
    const eLowEdge = bands.free0[0] + (bands.b0[0] - bands.free0[0]) * clampedMix
    const eHighEdge = bands.free1[0] + (bands.b1[0] - bands.free1[0]) * clampedMix
    const yLow = yOfE(eLowEdge)
    const yHigh = yOfE(eHighEdge)
    ctx.fillStyle = withAlpha(QUANTITIES.VG.color, 0.08)
    ctx.fillRect(padX, yHigh, plotW, Math.max(2, yLow - yHigh))

    // Bande vere interpolate
    ctx.strokeStyle = QUANTITIES.E.color
    ctx.lineWidth = 2.2
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (const [freeBand, gapBand] of [
      [bands.free0, bands.b0],
      [bands.free1, bands.b1]
    ] as const) {
      ctx.beginPath()
      for (let i = 0; i < gapBand.length; i++) {
        const e = freeBand[i] + (gapBand[i] - freeBand[i]) * clampedMix
        const x = padX + bands.kNorm[i] * plotW
        const y = yOfE(e)
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }

    // Sonda mobile di Bloch lungo la prima banda
    const probeFrac = reducedMotion ? 0.68 : 0.5 + 0.36 * Math.sin(t * 0.52)
    const probeIdx = Math.min(bands.kNorm.length - 1, Math.max(0, Math.round(probeFrac * (bands.kNorm.length - 1))))
    const probeE = bands.free0[probeIdx] + (bands.b0[probeIdx] - bands.free0[probeIdx]) * clampedMix
    const probeX = padX + bands.kNorm[probeIdx] * plotW
    const probeY = yOfE(probeE)

    ctx.strokeStyle = withAlpha(QUANTITIES.k.color, 0.45)
    ctx.lineWidth = 1
    ctx.setLineDash([2, 3])
    ctx.beginPath()
    ctx.moveTo(probeX, probeY)
    ctx.lineTo(probeX, topY1)
    ctx.stroke()
    ctx.setLineDash([])

    ctx.fillStyle = QUANTITIES.k.color
    ctx.beginPath()
    ctx.arc(probeX, probeY, 4.2, 0, 2 * Math.PI)
    ctx.fill()

    // Indicatore gap 2|V_G| sul bordo destro
    const edgeX = w - padX - 8
    ctx.strokeStyle = QUANTITIES.VG.color
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(edgeX, yHigh + 2)
    ctx.lineTo(edgeX, yLow - 2)
    ctx.stroke()
    drawMathText(ctx, '2|V_G|', edgeX - 6, (yHigh + yLow) / 2 + 4, {
      color: QUANTITIES.VG.color,
      size: 11.5,
      align: 'right'
    })

    // ---------- 2. Fascia inferiore: Reticolo cristallino + onda di Bloch ----------
    const botY0 = splitY + 34
    const botY1 = h - 22
    const midY = (botY0 + botY1) * 0.49
    const amp = Math.max(16, Math.min(38, (botY1 - botY0) * 0.32))
    const ionY = botY1 - 6
    const nCells = 8
    const X = (cell: number): number => padX + (cell / nCells) * plotW

    // Guide verticali per le celle di passo a
    ctx.strokeStyle = withAlpha(TOKENS.line, 0.7)
    ctx.lineWidth = 1
    for (let i = 0; i <= nCells; i++) {
      const cx = Math.round(X(i)) + 0.5
      ctx.beginPath()
      ctx.moveTo(cx, botY0)
      ctx.lineTo(cx, ionY - 8)
      ctx.stroke()
    }

    // Asse zero
    ctx.strokeStyle = withAlpha(TOKENS.lineStrong, 0.65)
    ctx.beginPath()
    ctx.moveTo(padX, Math.round(midY) + 0.5)
    ctx.lineTo(w - padX, Math.round(midY) + 0.5)
    ctx.stroke()

    const kVal = 2 * Math.PI * (0.14 + (probeFrac - 0.5) * 0.12)
    const phase = reducedMotion ? 0.3 : t * 1.15
    const samples = 220
    const uOf = (c: number): number => (0.74 + 0.34 * Math.cos(2 * Math.PI * c)) * amp

    // Inviluppo periodico ±|u_k(x)|
    ctx.beginPath()
    for (let i = 0; i <= samples; i++) {
      const c = (nCells * i) / samples
      const y = midY - uOf(c)
      if (i === 0) ctx.moveTo(X(c), y)
      else ctx.lineTo(X(c), y)
    }
    for (let i = samples; i >= 0; i--) {
      const c = (nCells * i) / samples
      ctx.lineTo(X(c), midY + uOf(c))
    }
    ctx.closePath()
    ctx.fillStyle = withAlpha(QUANTITIES.psi.color, 0.13)
    ctx.fill()

    ctx.strokeStyle = withAlpha(QUANTITIES.psi.color, 0.55)
    ctx.lineWidth = 1.1
    for (const sign of [-1, 1]) {
      ctx.beginPath()
      for (let i = 0; i <= samples; i++) {
        const c = (nCells * i) / samples
        const y = midY + sign * uOf(c)
        if (i === 0) ctx.moveTo(X(c), y)
        else ctx.lineTo(X(c), y)
      }
      ctx.stroke()
    }

    // Onda piana cos(kx − φ)
    ctx.strokeStyle = withAlpha(QUANTITIES.k.color, 0.78)
    ctx.lineWidth = 1.25
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    for (let i = 0; i <= samples; i++) {
      const c = (nCells * i) / samples
      const y = midY - Math.cos(kVal * c - phase) * (amp * 0.74)
      if (i === 0) ctx.moveTo(X(c), y)
      else ctx.lineTo(X(c), y)
    }
    ctx.stroke()
    ctx.setLineDash([])

    // Re ψ_k(x) = cos(kx − φ) · u_k(x)
    ctx.strokeStyle = DERIVED_TONES.realPartWave.color
    ctx.lineWidth = 2.1
    ctx.beginPath()
    for (let i = 0; i <= samples; i++) {
      const c = (nCells * i) / samples
      const y = midY - Math.cos(kVal * c - phase) * uOf(c)
      if (i === 0) ctx.moveTo(X(c), y)
      else ctx.lineTo(X(c), y)
    }
    ctx.stroke()

    // Ioni del reticolo cristallino di passo a
    for (let i = 0; i <= nCells; i++) {
      const ix = X(i)
      ctx.fillStyle = QUANTITIES.a.color
      ctx.beginPath()
      ctx.arc(ix, ionY, 3.3, 0, 2 * Math.PI)
      ctx.fill()
    }

    // Passo reticolare a indicato fra i primi due ioni
    drawMathText(ctx, 'a', (X(0) + X(1)) / 2, ionY - 8, {
      color: QUANTITIES.a.color,
      size: 11,
      align: 'center'
    })
    drawMathText(ctx, 'Re ψ_k(x)', w - padX - 4, botY0 + 12, {
      color: DERIVED_TONES.realPartWave.color,
      size: 11.5,
      align: 'right'
    })

    ctx.restore()
    return !reducedMotion
  })

  return <canvas ref={canvasRef} className="landing-hero-canvas" aria-hidden="true" />
}
