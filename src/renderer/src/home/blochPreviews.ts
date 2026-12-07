/**
 * Miniature del capitolo «Teorema di Bloch» nella schermata iniziale (incarico 30).
 * Colori solo da ui/theme.ts.
 */
import { DERIVED_TONES, QUANTITIES, TOKENS } from '../ui/theme'
import { drawMathText, withAlpha } from '../viz/canvas'
import { drawArrow } from '../viz/plot'
import type { MethodPreviewData } from './curves'

type Size = { readonly w: number; readonly h: number }

const EMPTY = new Float64Array(0)

function sketch(
  id: string,
  title: string,
  subtitle: string,
  draw: (ctx: CanvasRenderingContext2D, size: Size) => void
): MethodPreviewData {
  return { id, title, subtitle, bands: [], kNormalized: EMPTY, eMin: 0, eMax: 1, kLabels: [], draw }
}

/** Riposo: figura `bloch` (ioni, cos kx tratteggiata, Re ψ = cos(kx)·u_k su 8 celle con k = 2π/8a). */
function drawBlochResting(ctx: CanvasRenderingContext2D, size: Size): void {
  const { w, h } = size
  const padL = Math.max(10, w * 0.06)
  const padR = Math.max(10, w * 0.06)
  const x0 = padL
  const x1 = w - padR
  const span = Math.max(10, x1 - x0)
  const X = (cell: number): number => x0 + ((cell + 0.3) / 8.6) * span

  const midY = h * 0.48
  const amp = Math.max(10, Math.min(h * 0.24, 34))
  const ionY = h - Math.max(10, h * 0.12)

  // Guide verticali per le 8 celle (x = 0..8)
  ctx.save()
  ctx.strokeStyle = withAlpha(TOKENS.lineStrong, 0.7)
  ctx.lineWidth = 1
  for (let i = 0; i <= 8; i++) {
    const px = Math.round(X(i)) + 0.5
    ctx.beginPath()
    ctx.moveTo(px, h * 0.14)
    ctx.lineTo(px, ionY - 5)
    ctx.stroke()
  }

  // Asse zero
  ctx.strokeStyle = withAlpha(TOKENS.dim, 0.6)
  ctx.beginPath()
  ctx.moveTo(x0, midY + 0.5)
  ctx.lineTo(x1, midY + 0.5)
  ctx.stroke()

  // Inviluppo ±|ψ| = ±|u_k| (colore psi): l'unica immagine della densità periodica
  const samples = 160
  const envelope = (c: number): number => (1 + 0.42 * Math.cos(2 * Math.PI * c)) * (amp * 0.72)
  ctx.beginPath()
  for (let i = 0; i <= samples; i++) {
    const c = -0.3 + (8.6 * i) / samples
    if (i === 0) ctx.moveTo(X(c), midY - envelope(c))
    else ctx.lineTo(X(c), midY - envelope(c))
  }
  for (let i = samples; i >= 0; i--) {
    const c = -0.3 + (8.6 * i) / samples
    ctx.lineTo(X(c), midY + envelope(c))
  }
  ctx.closePath()
  ctx.fillStyle = withAlpha(QUANTITIES.psi.color, 0.14)
  ctx.fill()
  ctx.strokeStyle = withAlpha(QUANTITIES.psi.color, 0.55)
  ctx.lineWidth = 1
  for (const sign of [-1, 1]) {
    ctx.beginPath()
    for (let i = 0; i <= samples; i++) {
      const c = -0.3 + (8.6 * i) / samples
      const y = midY + sign * envelope(c)
      if (i === 0) ctx.moveTo(X(c), y)
      else ctx.lineTo(X(c), y)
    }
    ctx.stroke()
  }

  // Onda piana cos(kx) tratteggiata (k = 2π/8a)
  ctx.strokeStyle = withAlpha(QUANTITIES.k.color, 0.8)
  ctx.lineWidth = 1.25
  ctx.setLineDash([4, 3])
  ctx.beginPath()
  for (let i = 0; i <= samples; i++) {
    const c = -0.3 + (8.6 * i) / samples
    const y = midY - Math.cos((2 * Math.PI * c) / 8) * (amp * 0.72)
    if (i === 0) ctx.moveTo(X(c), y)
    else ctx.lineTo(X(c), y)
  }
  ctx.stroke()
  ctx.setLineDash([])

  // Re ψ_k(x) = cos(kx) · u_k(x) con u_k(x) = 1 + 0,45 cos(2πx)
  ctx.strokeStyle = DERIVED_TONES.realPartWave.color
  ctx.lineWidth = 1.8
  ctx.beginPath()
  for (let i = 0; i <= samples; i++) {
    const c = -0.3 + (8.6 * i) / samples
    const u = 1 + 0.42 * Math.cos(2 * Math.PI * c)
    const val = Math.cos((2 * Math.PI * c) / 8) * u
    const y = midY - val * (amp * 0.72)
    if (i === 0) ctx.moveTo(X(c), y)
    else ctx.lineTo(X(c), y)
  }
  ctx.stroke()

  // Ioni in x = 0..8
  ctx.fillStyle = TOKENS.muted
  for (let i = 0; i <= 8; i++) {
    ctx.beginPath()
    ctx.arc(X(i), ionY, w < 160 ? 2 : 2.8, 0, 2 * Math.PI)
    ctx.fill()
  }

  if (w >= 160) {
    drawMathText(ctx, 'Re ψ_k', x0 + 2, h * 0.16, {
      color: DERIVED_TONES.realPartWave.color,
      size: 11,
      align: 'left',
      backdrop: TOKENS.raised
    })
    drawMathText(ctx, 'k = 2π/8a', x1 - 2, h * 0.16, {
      color: QUANTITIES.k.color,
      size: 10.5,
      align: 'right',
      backdrop: TOKENS.raised
    })
  }
  ctx.restore()
}

/** 1. La forma di Bloch: le tre fasce V, u_k, Re ψ. */
function drawBlochForm(ctx: CanvasRenderingContext2D, size: Size): void {
  const { w, h } = size
  const padL = w >= 160 ? 34 : 10
  const padR = 10
  const x0 = padL
  const x1 = w - padR
  const cells = 4
  const X = (c: number): number => x0 + (c / cells) * (x1 - x0)
  const samples = 120

  const yV = h * 0.22
  const yU = h * 0.5
  const yPsi = h * 0.78
  const amp = Math.max(6, h * 0.1)

  ctx.save()
  // Guide di cella
  ctx.strokeStyle = withAlpha(TOKENS.line, 0.85)
  ctx.lineWidth = 1
  for (let c = 0; c <= cells; c++) {
    const px = Math.round(X(c)) + 0.5
    ctx.beginPath()
    ctx.moveTo(px, h * 0.08)
    ctx.lineTo(px, h * 0.92)
    ctx.stroke()
  }

  // Fascia 1: V(x) e ioni
  ctx.strokeStyle = QUANTITIES.VG.color
  ctx.lineWidth = 1.5
  ctx.beginPath()
  for (let i = 0; i <= samples; i++) {
    const c = (cells * i) / samples
    const v = -0.65 * Math.cos(2 * Math.PI * c) - 0.35 * Math.cos(4 * Math.PI * c)
    const y = yV - v * amp * 0.85
    if (i === 0) ctx.moveTo(X(c), y)
    else ctx.lineTo(X(c), y)
  }
  ctx.stroke()
  ctx.fillStyle = TOKENS.muted
  for (let c = 0; c <= cells; c++) {
    ctx.beginPath()
    ctx.arc(X(c), yV - amp * 0.95, 2.2, 0, 2 * Math.PI)
    ctx.fill()
  }

  // Fascia 2: u_k(x)
  ctx.strokeStyle = QUANTITIES.psi.color
  ctx.lineWidth = 1.6
  ctx.beginPath()
  for (let i = 0; i <= samples; i++) {
    const c = (cells * i) / samples
    const u = 0.55 + 0.45 * Math.cos(2 * Math.PI * c)
    const y = yU + amp * 0.6 - u * amp * 1.3
    if (i === 0) ctx.moveTo(X(c), y)
    else ctx.lineTo(X(c), y)
  }
  ctx.stroke()

  // Fascia 3: cos(kx) tratteggiata e Re ψ_k(x)
  ctx.strokeStyle = withAlpha(QUANTITIES.k.color, 0.8)
  ctx.lineWidth = 1.15
  ctx.setLineDash([3, 3])
  ctx.beginPath()
  for (let i = 0; i <= samples; i++) {
    const c = (cells * i) / samples
    const y = yPsi - Math.cos((2 * Math.PI * c) / 4) * amp * 0.85
    if (i === 0) ctx.moveTo(X(c), y)
    else ctx.lineTo(X(c), y)
  }
  ctx.stroke()
  ctx.setLineDash([])

  ctx.strokeStyle = DERIVED_TONES.realPartWave.color
  ctx.lineWidth = 1.75
  ctx.beginPath()
  for (let i = 0; i <= samples; i++) {
    const c = (cells * i) / samples
    const u = 1 + 0.42 * Math.cos(2 * Math.PI * c)
    const y = yPsi - Math.cos((2 * Math.PI * c) / 4) * u * amp * 0.65
    if (i === 0) ctx.moveTo(X(c), y)
    else ctx.lineTo(X(c), y)
  }
  ctx.stroke()

  if (w >= 160) {
    drawMathText(ctx, 'V', padL - 6, yV + 3, { color: QUANTITIES.VG.color, size: 10.5, align: 'right' })
    drawMathText(ctx, 'u_k', padL - 6, yU + 3, { color: QUANTITIES.psi.color, size: 10.5, align: 'right' })
    drawMathText(ctx, 'Re ψ', padL - 6, yPsi + 3, { color: DERIVED_TONES.realPartWave.color, size: 10.5, align: 'right' })
  }
  ctx.restore()
}

/** 2. Anello di N = 8 atomi con le frecce di fase e^{ikna}. */
function drawBlochRing(ctx: CanvasRenderingContext2D, size: Size): void {
  const { w, h } = size
  const cx = w * 0.5
  const cy = h * 0.52
  const r = Math.max(14, Math.min(w, h) * 0.31)
  const arrowLen = Math.max(7, r * 0.42)
  const nAtoms = 8

  ctx.save()
  ctx.strokeStyle = withAlpha(TOKENS.lineStrong, 0.9)
  ctx.lineWidth = 1.25
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, 2 * Math.PI)
  ctx.stroke()

  for (let n = 0; n < nAtoms; n++) {
    const posAng = -Math.PI / 2 + (2 * Math.PI * n) / nAtoms
    const ax = cx + r * Math.cos(posAng)
    const ay = cy + r * Math.sin(posAng)

    ctx.beginPath()
    ctx.arc(ax, ay, w < 160 ? 2.5 : 3.2, 0, 2 * Math.PI)
    ctx.fillStyle = TOKENS.muted
    ctx.fill()
    ctx.strokeStyle = TOKENS.bg
    ctx.lineWidth = 1
    ctx.stroke()

    // Freccia di fase per s = 1: angolo 2πn/8
    const phaseAng = (2 * Math.PI * n) / nAtoms
    const fx = ax + arrowLen * Math.cos(phaseAng)
    const fy = ay - arrowLen * Math.sin(phaseAng)
    drawArrow(ctx, ax, ay, fx, fy, {
      color: QUANTITIES.k.color,
      width: 1.5,
      head: w < 160 ? 4 : 5.5
    })
  }

  if (w >= 160) {
    drawMathText(ctx, 'N = 8', cx, cy + 4, { color: TOKENS.textSoft, size: 11, align: 'center' })
  }
  ctx.restore()
}

/** 3. Quasi-impulso, k + G e velocità: due punti k e k + G alla stessa energia su bande periodiche. */
function drawBlochMomentum(ctx: CanvasRenderingContext2D, size: Size): void {
  const { w, h } = size
  const padX = 16
  const padT = 18
  const padB = 18
  const plotW = Math.max(20, w - 2 * padX)
  const plotH = Math.max(20, h - padT - padB)
  // k in [-1.5, 1.5] in unità π/a (mostra centro + due bordi di zona)
  const kMin = -1.5
  const kMax = 1.5
  const X = (kf: number): number => padX + ((kf - kMin) / (kMax - kMin)) * plotW
  const Y = (e: number): number => padT + (1 - e) * plotH

  ctx.save()
  // Bordi di zona ±π/a
  ctx.strokeStyle = withAlpha(QUANTITIES.a.color, 0.45)
  ctx.setLineDash([3, 3])
  ctx.lineWidth = 1
  for (const edge of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(X(edge), padT)
    ctx.lineTo(X(edge), padT + plotH)
    ctx.stroke()
  }
  ctx.setLineDash([])

  // Banda periodica E(k) = 0,48 (1 - cos(π k))
  const bandE = (kf: number): number => 0.14 + 0.36 * (1 - Math.cos(Math.PI * kf))
  ctx.strokeStyle = QUANTITIES.E.color
  ctx.lineWidth = 2
  ctx.beginPath()
  const samples = 100
  for (let i = 0; i <= samples; i++) {
    const kf = kMin + ((kMax - kMin) * i) / samples
    const px = X(kf)
    const py = Y(bandE(kf))
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.stroke()

  // Punti equivalenti k = -0.65 e k + G = +1.35 (distanza G = 2 in unità π/a)
  const kf1 = -0.65
  const kf2 = 1.35
  const eVal = bandE(kf1)
  const py = Y(eVal)

  // Freccia di traslazione di G = 2π/a
  drawArrow(ctx, X(kf1) + 4, py, X(kf2) - 5, py, {
    color: QUANTITIES.a.color,
    width: 1.5,
    head: 6,
    dash: [3, 2]
  })

  for (const kf of [kf1, kf2]) {
    ctx.beginPath()
    ctx.arc(X(kf), py, w < 160 ? 3 : 4, 0, 2 * Math.PI)
    ctx.fillStyle = QUANTITIES.k.color
    ctx.fill()
    ctx.strokeStyle = TOKENS.bg
    ctx.lineWidth = 1.2
    ctx.stroke()
  }

  if (w >= 160) {
    drawMathText(ctx, 'G', (X(kf1) + X(kf2)) / 2, py - 7, { color: QUANTITIES.a.color, size: 11, align: 'center' })
    drawMathText(ctx, 'k', X(kf1), py + 15, { color: QUANTITIES.k.color, size: 10.5, align: 'center' })
    drawMathText(ctx, 'k+G', X(kf2) - 4, py + 15, { color: QUANTITIES.k.color, size: 10.5, align: 'center' })
  }
  ctx.restore()
}

/** 4. È una funzione di Bloch?: ψ(x) e ψ(x+a) con il rapporto piatto. */
function drawBlochTest(ctx: CanvasRenderingContext2D, size: Size): void {
  const { w, h } = size
  const padX = 14
  const span = Math.max(20, w - 2 * padX)
  const X = (u: number): number => padX + u * span
  const topY = h * 0.34
  const amp = Math.max(8, h * 0.16)
  const botY = h * 0.78
  const samples = 100

  ctx.save()
  // Guide verticali di cella (passo a)
  ctx.strokeStyle = withAlpha(QUANTITIES.a.color, 0.35)
  ctx.lineWidth = 1
  for (const u of [0.25, 0.75]) {
    ctx.beginPath()
    ctx.moveTo(X(u), h * 0.14)
    ctx.lineTo(X(u), h * 0.86)
    ctx.stroke()
  }

  // ψ(x)
  ctx.strokeStyle = QUANTITIES.psi.color
  ctx.lineWidth = 1.6
  ctx.beginPath()
  for (let i = 0; i <= samples; i++) {
    const u = i / samples
    const val = Math.cos(2 * Math.PI * 0.6 * u) * (0.7 + 0.3 * Math.cos(4 * Math.PI * u))
    const y = topY - val * amp
    if (i === 0) ctx.moveTo(X(u), y)
    else ctx.lineTo(X(u), y)
  }
  ctx.stroke()

  // ψ(x+a) (sfasata, tratteggiata)
  ctx.strokeStyle = DERIVED_TONES.realPartWave.color
  ctx.lineWidth = 1.5
  ctx.setLineDash([4, 3])
  ctx.beginPath()
  for (let i = 0; i <= samples; i++) {
    const u = i / samples
    const val = Math.cos(2 * Math.PI * (0.6 * u + 0.2)) * (0.7 + 0.3 * Math.cos(4 * Math.PI * u))
    const y = topY - val * amp
    if (i === 0) ctx.moveTo(X(u), y)
    else ctx.lineTo(X(u), y)
  }
  ctx.stroke()
  ctx.setLineDash([])

  // Rapporto piatto |ψ(x+a)/ψ(x)| = 1
  ctx.strokeStyle = QUANTITIES.k.color
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(X(0.05), botY)
  ctx.lineTo(X(0.95), botY)
  ctx.stroke()

  if (w >= 160) {
    drawMathText(ctx, 'ψ(x+a)/ψ(x) = e^{ika}', w * 0.5, botY - 8, {
      color: QUANTITIES.k.color,
      size: 10.5,
      align: 'center'
    })
  }
  ctx.restore()
}

export function computeBlochPreview(): readonly MethodPreviewData[] {
  return [
    sketch('bloch-form', 'La forma di Bloch', 'Tre fasce: V(x), u_k(x) periodica e Re ψ_k(x)', drawBlochForm),
    sketch('bloch-ring', 'Anello di N atomi', 'Condizioni periodiche su 8 atomi e k permessi', drawBlochRing),
    sketch('bloch-momentum', 'Quasi-impulso e k + G', 'Stati equivalenti k e k + G sulle bande', drawBlochMomentum),
    sketch('bloch-test', 'È una funzione di Bloch?', 'Confronto ψ(x+a)/ψ(x) = costante', drawBlochTest)
  ]
}

let cachedPreview: readonly MethodPreviewData[] | null = null
let cachedResting: MethodPreviewData | null = null

export function getBlochPreview(): readonly MethodPreviewData[] {
  if (!cachedPreview) cachedPreview = computeBlochPreview()
  return cachedPreview
}

export function getBlochResting(): MethodPreviewData {
  if (!cachedResting) {
    cachedResting = sketch(
      'bloch-resting',
      'Teorema di Bloch',
      'Onda piana e^{ikx} modulata dalla parte periodica u_k(x)',
      drawBlochResting
    )
  }
  return cachedResting
}
