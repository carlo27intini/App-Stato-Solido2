/**
 * Vista 1 — «Anello» su Canvas 2D:
 * - N atomi su una circonferenza di raggio R (non in scala: varia tra ~0,8 e 1,0 del massimo);
 * - su ogni atomo j, freccia di fase nel piano complesso C^j = e^{ikja} (colore `k`), che parte
 *   dal bordo dell'atomo (così l'atomo ≥ 4 px resta sempre visibile);
 * - attorno al cerchio grigio (zero di Re ψ), l'onda radiale Re ψ(x) nel tono `realPartWave`;
 * - per k non permessi («k qualunque»), giunzione aperta e segnalata in colore neutro `TOKENS.text`;
 * - strumento «Fai il giro» (1,2 s, N passi discreti) con etichette C^j statiche a fine giro.
 */
import { memo, useRef, type JSX } from 'react'
import { Smoothed, useReducedMotion } from '../../ui/motion'
import { FONTS, quantityColor, toneColor, TOKENS, type QuantityId } from '../../ui/theme'
import { drawMathText, drawRichText, sansFont, useCanvasDraw, withAlpha } from '../../viz/canvas'
import { drawArrow } from '../../viz/plot'
import { NUMERICS } from './manifest'
import { strings as s } from './strings'

export interface RingViewProps {
  readonly nCells: number
  readonly a: number
  readonly k: number
  readonly xs: Float64Array
  readonly psiRe: Float64Array
  readonly psiMaxAbs: number
  readonly isAllowed: boolean
  readonly tourActive: boolean
  readonly tourRunId: number
  readonly highlight: QuantityId | null
}

const DIM = 0.25
const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x))

interface Box {
  readonly x0: number
  readonly y0: number
  readonly x1: number
  readonly y1: number
}

interface PlacedLabel {
  readonly text: string
  readonly x: number
  readonly y: number
  readonly align: 'left' | 'center' | 'right'
  readonly size: number
  readonly box: Box
}

function boxesOverlap(a: Box, b: Box, pad = 0): boolean {
  return a.x0 - pad < b.x1 && a.x1 + pad > b.x0 && a.y0 - pad < b.y1 && a.y1 + pad > b.y0
}

function segIntersectsBox(x0: number, y0: number, x1: number, y1: number, pad: number, b: Box): boolean {
  const minX = Math.min(x0, x1) - pad
  const maxX = Math.max(x0, x1) + pad
  const minY = Math.min(y0, y1) - pad
  const maxY = Math.max(y0, y1) + pad
  if (maxX < b.x0 || minX > b.x1 || maxY < b.y0 || minY > b.y1) return false
  // Campiona il segmento in 5 punti + proiezioni sui bordi della box
  for (let i = 0; i <= 6; i++) {
    const t = i / 6
    const sx = x0 + t * (x1 - x0)
    const sy = y0 + t * (y1 - y0)
    const cx = clamp(sx, b.x0, b.x1)
    const cy = clamp(sy, b.y0, b.y1)
    if ((sx - cx) ** 2 + (sy - cy) ** 2 < pad * pad) return true
  }
  return false
}

function circleIntersectsBox(cx: number, cy: number, r: number, b: Box): boolean {
  const nx = clamp(cx, b.x0, b.x1)
  const ny = clamp(cy, b.y0, b.y1)
  return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r
}

interface SupLabelRuns {
  readonly base: string
  readonly sup: string
  readonly tail: string
}

function splitSupLabel(text: string): SupLabelRuns {
  const m = text.match(/^([A-Za-z]+)(?:\^\{([^}]+)\}|\^([0-9A-Za-z−-]+))?(.*)$/)
  if (!m) return { base: text, sup: '', tail: '' }
  return { base: m[1], sup: m[2] ?? m[3] ?? '', tail: m[4] ?? '' }
}

function measureSupLabel(ctx: CanvasRenderingContext2D, text: string, size: number): number {
  const { base, sup, tail } = splitSupLabel(text)
  const supSize = Math.round(size * 0.72)
  let width = 0
  ctx.font = `italic ${size}px ${FONTS.math}`
  width += ctx.measureText(base).width
  if (sup) {
    ctx.font = `${supSize}px ${FONTS.mathUpright}`
    width += ctx.measureText(sup).width + 1
  }
  if (tail) {
    ctx.font = `${size}px ${FONTS.mathUpright}`
    width += ctx.measureText(tail).width
  }
  return width
}

function labelBoxAt(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  align: 'left' | 'center' | 'right'
): Box {
  const width = measureSupLabel(ctx, text, size)
  const x0 = align === 'center' ? x - width / 2 : align === 'right' ? x - width : x
  return { x0, y0: y - size * 0.88, x1: x0 + width, y1: y + size * 0.25 }
}

/** Disegna un'etichetta C^j con contorno sottile (`halo`) nel colore di sfondo, senza tagliare le curve. */
function drawSupHaloLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  opts: { color: string; size: number; align: 'left' | 'center' | 'right'; halo: string }
): void {
  const { base, sup, tail } = splitSupLabel(text)
  const supSize = Math.round(opts.size * 0.72)
  const width = measureSupLabel(ctx, text, opts.size)
  let cx = opts.align === 'center' ? x - width / 2 : opts.align === 'right' ? x - width : x

  ctx.save()
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.lineJoin = 'round'
  ctx.miterLimit = 2

  const runs: readonly { str: string; font: string; dx: number; dy: number }[] = [
    { str: base, font: `italic ${opts.size}px ${FONTS.math}`, dx: 0, dy: 0 },
    ...(sup ? [{ str: sup, font: `${supSize}px ${FONTS.mathUpright}`, dx: 1, dy: -opts.size * 0.36 }] : []),
    ...(tail ? [{ str: tail, font: `${opts.size}px ${FONTS.mathUpright}`, dx: 0, dy: 0 }] : [])
  ]

  for (const pass of ['halo', 'fill'] as const) {
    let px = cx
    for (const r of runs) {
      ctx.font = r.font
      if (pass === 'halo') {
        ctx.strokeStyle = opts.halo
        ctx.lineWidth = 3.2
        ctx.strokeText(r.str, px + r.dx, y + r.dy)
      } else {
        ctx.fillStyle = opts.color
        ctx.fillText(r.str, px + r.dx, y + r.dy)
      }
      px += ctx.measureText(r.str).width + r.dx
    }
  }
  ctx.restore()
}

export const RingView = memo(function RingView(props: RingViewProps): JSX.Element {
  const reduced = useReducedMotion()

  // Raggio interpolato quando cambiano N o a (tra 0,84 e 1,00 del massimo disponibile)
  const sizeRatio = clamp(Math.sqrt(Math.max(0, (props.nCells * props.a - 4) / (32 * 6 - 4))), 0, 1)
  const radiusRef = useRef<Smoothed | null>(null)
  if (!radiusRef.current) radiusRef.current = new Smoothed(0.84 + 0.16 * sizeRatio, 0.32)

  const tourRef = useRef<{ active: boolean; runId: number; progress: number }>({
    active: props.tourActive,
    runId: props.tourRunId,
    progress: props.tourActive && reduced ? 1 : 0
  })

  if (props.tourActive !== tourRef.current.active || props.tourRunId !== tourRef.current.runId) {
    tourRef.current.active = props.tourActive
    tourRef.current.runId = props.tourRunId
    tourRef.current.progress = props.tourActive ? (reduced ? 1 : 0) : 0
  } else if (props.tourActive && reduced) {
    tourRef.current.progress = 1
  }

  const canvasRef = useCanvasDraw((ctx, { w, h }, dt) => {
    const p = props
    const radAnim = radiusRef.current!
    const nextRatio = clamp(Math.sqrt(Math.max(0, (p.nCells * p.a - 4) / (32 * 6 - 4))), 0, 1)
    radAnim.set(0.84 + 0.16 * nextRatio)
    let animating = radAnim.step(dt, reduced)

    if (tourRef.current.active && !reduced && tourRef.current.progress < 1) {
      tourRef.current.progress = Math.min(1, tourRef.current.progress + dt / NUMERICS.tourDurationSec)
      animating = tourRef.current.progress < 1 || animating
    }

    const hl = p.highlight
    const em = (q: QuantityId): number => (hl === null || hl === q ? 1 : DIM)
    const emAny = (...qs: QuantityId[]): number => (hl === null || qs.some((q) => hl === q) ? 1 : DIM)

    const colK = quantityColor('k')
    const colA = quantityColor('a')
    const colReal = toneColor('realPartWave')
    const colAlert = TOKENS.text
    const colCircle = TOKENS.lineStrong

    const cx = w * 0.5
    const cy = h * 0.52
    // Occupa quasi tutto il riquadro (≥ 85 % di h/2 a N = 8); lascia margine per a e «giunzione»
    const maxOuterR = Math.max(54, Math.min(w * 0.44, h * 0.47))
    const outerR = maxOuterR * radAnim.value
    const baseRatio = p.nCells > 20 ? 0.85 : 0.78
    const baseR = outerR * baseRatio
    const maxWaveBudget = p.nCells > 20 ? Math.min(baseR * 0.16, maxOuterR - baseR - 10) : Math.min(baseR * 0.30, maxOuterR - baseR - 10)
    const waveAmp = Math.max(6, maxWaveBudget) / Math.max(1.2, p.psiMaxAbs)
    const wavePeakPx = waveAmp * p.psiMaxAbs

    const totalLen = p.nCells * p.a
    const atomAngle = (j: number): number => -Math.PI / 2 + (2 * Math.PI * j) / p.nCells
    const atomSpacing = (2 * Math.PI * baseR) / p.nCells

    // Passo corrente di «Fai il giro» (1…N)
    const tourProgress = tourRef.current.active ? tourRef.current.progress : 0
    const tourStep = !tourRef.current.active
      ? 0
      : tourProgress >= 1
        ? p.nCells
        : Math.max(1, Math.min(p.nCells, Math.floor(tourProgress * p.nCells) + 1))
    const tourDone = tourRef.current.active && tourProgress >= 1

    // 1) Circonferenza di riferimento (Re ψ = 0)
    ctx.save()
    ctx.strokeStyle = colCircle
    ctx.lineWidth = 1.25
    ctx.beginPath()
    ctx.arc(cx, cy, baseR, 0, 2 * Math.PI)
    ctx.stroke()

    // 2) Arco del giro percorso sotto le frecce (più sottile e trasparente per non coprire frecce e cerchio)
    if (tourStep > 0) {
      const endAng = -Math.PI / 2 + (2 * Math.PI * tourStep) / p.nCells
      ctx.save()
      ctx.globalAlpha = em('k') * 0.45
      ctx.strokeStyle = colK
      ctx.lineWidth = 1.75
      ctx.beginPath()
      ctx.arc(cx, cy, baseR, -Math.PI / 2, endAng)
      ctx.stroke()
      ctx.restore()
    }

    // 3) Onda Re ψ(x) attorno all'anello: r(θ) = baseR + waveAmp * Re ψ(x)
    ctx.save()
    ctx.globalAlpha = emAny('psi', 'k')
    ctx.strokeStyle = colReal
    ctx.lineWidth = hl === 'psi' ? 2.4 : 1.85
    ctx.beginPath()
    for (let i = 0; i < p.xs.length; i++) {
      const theta = -Math.PI / 2 + (2 * Math.PI * p.xs[i]) / totalLen
      const r = baseR + waveAmp * p.psiRe[i]
      const px = cx + r * Math.cos(theta)
      const py = cy + r * Math.sin(theta)
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    if (p.isAllowed) ctx.closePath()
    ctx.stroke()
    ctx.restore()

    // Coordinate di atomi e frecce (usate sia per il disegno sia per evitare collisioni con le etichette C^j)
    const atomR = p.nCells > 20 ? 4.0 : 4.4
    const showDial = atomSpacing >= 28
    const dialR = clamp(atomSpacing * 0.28, 12, 18)
    // Lunghezza visibile della freccia dal bordo dell'atomo: ≥ 16 px con N=8, ≥ 10 px con N=32
    const visibleArrowLen =
      p.nCells <= 12
        ? clamp(atomSpacing * 0.32, 16, 22)
        : p.nCells <= 20
          ? clamp(atomSpacing * 0.42, 12, 17)
          : clamp(atomSpacing * 0.56, 10.2, 13.5)
    const startOffset = atomR - 0.4

    const atomCoords: { ax: number; ay: number; posAng: number; sx: number; sy: number; tx: number; ty: number; ux: number; uy: number }[] = []
    for (let j = 0; j < p.nCells; j++) {
      const posAng = atomAngle(j)
      const ax = cx + baseR * Math.cos(posAng)
      const ay = cy + baseR * Math.sin(posAng)
      const phaseAng = p.k * j * p.a
      const ux = Math.cos(phaseAng)
      const uy = -Math.sin(phaseAng)
      const sx = ax + startOffset * ux
      const sy = ay + startOffset * uy
      const tx = ax + (startOffset + visibleArrowLen) * ux
      const ty = ay + (startOffset + visibleArrowLen) * uy
      atomCoords.push({ ax, ay, posAng, sx, sy, tx, ty, ux, uy })
    }

    // Campionamento rado dell'onda Re ψ per evitare che le etichette coprano la curva
    const waveSamples: { x: number; y: number }[] = []
    const stride = Math.max(1, Math.floor(p.xs.length / 72))
    for (let i = 0; i < p.xs.length; i += stride) {
      const theta = -Math.PI / 2 + (2 * Math.PI * p.xs[i]) / totalLen
      const r = baseR + waveAmp * p.psiRe[i]
      waveSamples.push({ x: cx + r * Math.cos(theta), y: cy + r * Math.sin(theta) })
    }

    let aLabelBox: Box | null = null
    if (p.nCells >= 4 && baseR >= 44) {
      const a0 = atomAngle(p.nCells - 1) + 0.05
      const a1 = (3 * Math.PI) / 2 - 0.05
      const arcR = Math.min(h * 0.47, baseR + wavePeakPx + 6)
      const midA = (a0 + a1) / 2
      const alx = cx + (arcR + 8) * Math.cos(midA)
      const aly = Math.max(12, cy + (arcR + 8) * Math.sin(midA) + 4)
      aLabelBox = { x0: alx - 10, y0: aly - 12, x1: alx + 10, y1: aly + 4 }
    }

    let periodBox: Box | null = null
    if (baseR >= 44) {
      const pR = Math.min(h * 0.47, baseR + wavePeakPx + 6)
      const pa0 = Math.PI * 0.14
      const pa1 = Math.PI * 0.34
      const plx = cx + (pR + 8) * Math.cos((pa0 + pa1) / 2)
      const ply = Math.min(h - 6, cy + (pR + 8) * Math.sin((pa0 + pa1) / 2) + 5)
      periodBox = { x0: plx - 4, y0: ply - 12, x1: plx + 56, y1: ply + 4 }
    }

    // 4) Passo a (fuori dalla cresta massima dell'onda) e arco x + Na ≡ x (neutro, si accende su a)
    if (p.nCells >= 4 && baseR >= 44) {
      const a0 = atomAngle(p.nCells - 1) + 0.05
      const a1 = (3 * Math.PI) / 2 - 0.05
      const arcR = Math.min(h * 0.47, baseR + wavePeakPx + 6)
      ctx.save()
      ctx.globalAlpha = em('a') * 0.9
      ctx.strokeStyle = colA
      ctx.lineWidth = hl === 'a' ? 2 : 1.25
      ctx.beginPath()
      ctx.arc(cx, cy, arcR, a0, a1)
      ctx.stroke()
      const midA = (a0 + a1) / 2
      drawMathText(
        ctx,
        'a',
        cx + (arcR + 8) * Math.cos(midA),
        Math.max(12, cy + (arcR + 8) * Math.sin(midA) + 4),
        { color: colA, size: 11.5, align: 'center', backdrop: TOKENS.bg }
      )
      ctx.restore()
    }

    if (baseR >= 44) {
      const pR = Math.min(h * 0.47, baseR + wavePeakPx + 6)
      const pa0 = Math.PI * 0.14
      const pa1 = Math.PI * 0.34
      const periodCol = hl === 'a' ? colA : TOKENS.muted
      ctx.save()
      ctx.globalAlpha = hl === null || hl === 'a' ? 0.95 : DIM
      ctx.strokeStyle = periodCol
      ctx.lineWidth = hl === 'a' ? 1.8 : 1.25
      ctx.beginPath()
      ctx.arc(cx, cy, pR, pa0, pa1)
      ctx.stroke()
      const tipX = cx + pR * Math.cos(pa1)
      const tipY = cy + pR * Math.sin(pa1)
      drawArrow(ctx, tipX + Math.sin(pa1) * 6, tipY - Math.cos(pa1) * 6, tipX, tipY, {
        color: periodCol,
        width: hl === 'a' ? 1.8 : 1.25,
        head: 5,
        alpha: hl === null || hl === 'a' ? 0.95 : DIM
      })
      drawMathText(
        ctx,
        s.scene.ringPeriodLabel,
        cx + (pR + 8) * Math.cos((pa0 + pa1) / 2),
        Math.min(h - 6, cy + (pR + 8) * Math.sin((pa0 + pa1) / 2) + 5),
        { color: periodCol, size: 10.5, align: 'left', backdrop: TOKENS.bg }
      )
      ctx.restore()
    }

    // 5) Atomi (r ≥ 4 px, sopra la circonferenza) + frecce di fase che partono dal bordo dell'atomo
    for (let j = 0; j < p.nCells; j++) {
      const ac = atomCoords[j]
      if (showDial) {
        ctx.save()
        ctx.globalAlpha = em('k') * 0.45
        ctx.fillStyle = withAlpha(TOKENS.panel, 0.55)
        ctx.strokeStyle = withAlpha(TOKENS.lineStrong, 0.65)
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.arc(ac.ax, ac.ay, dialR, 0, 2 * Math.PI)
        ctx.fill()
        ctx.stroke()
        ctx.restore()
      }

      drawArrow(ctx, ac.sx, ac.sy, ac.tx, ac.ty, {
        color: colK,
        width: hl === 'k' ? 2.1 : p.nCells > 20 ? 1.35 : 1.65,
        head: p.nCells > 20 ? 4.5 : 5.5,
        alpha: em('k')
      })

      // Atomo in neutro sopra la base della freccia (mai coperto)
      ctx.fillStyle = TOKENS.muted
      ctx.strokeStyle = TOKENS.bg
      ctx.lineWidth = 1.1
      ctx.beginPath()
      ctx.arc(ac.ax, ac.ay, atomR, 0, 2 * Math.PI)
      ctx.fill()
      ctx.stroke()
    }

    // 6) Indicatore del passo di «Fai il giro» + etichette statiche C^j a fine giro (≥ 11 px, nessuna sovrapposizione)
    if (tourStep > 0) {
      const activeAtom = tourStep % p.nCells
      const activeAc = atomCoords[activeAtom]
      const ringR = showDial ? dialR + 2 : atomR + 4

      ctx.save()
      ctx.globalAlpha = em('k')
      ctx.strokeStyle = tourDone && !p.isAllowed ? colAlert : colK
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.arc(activeAc.ax, activeAc.ay, ringR, 0, 2 * Math.PI)
      ctx.stroke()
      ctx.restore()

      if (tourDone && p.isAllowed) {
        ctx.save()
        ctx.globalAlpha = em('k')

        const labelSize = 11.5
        const centerBox: Box = { x0: cx - 24, y0: cy - 10, x1: cx + 24, y1: cy + 10 }
        const legendBox: Box = { x0: 6, y0: 4, x1: 122, y1: 58 }
        const placed: PlacedLabel[] = []

        const scoreBox = (
          box: Box,
          targetX: number,
          targetY: number,
          opts: { outsideSoft?: number; requireOutsideRing?: boolean; skipWave?: boolean }
        ): number => {
          let score = 0
          const bcx = (box.x0 + box.x1) / 2
          const bcy = (box.y0 + box.y1) / 2
          if (box.x0 < 4 || box.x1 > w - 4 || box.y0 < 3 || box.y1 > h - 3) score += 1e6
          if (boxesOverlap(box, centerBox, 2)) score += 1e6
          if (boxesOverlap(box, legendBox, 2)) score += 1e6
          if (aLabelBox && boxesOverlap(box, aLabelBox, 3)) score += 5e5
          if (periodBox && boxesOverlap(box, periodBox, 3)) score += 5e5
          for (const pl of placed) {
            if (boxesOverlap(box, pl.box, 3)) score += 1e6
          }
          for (const ac of atomCoords) {
            if (circleIntersectsBox(ac.ax, ac.ay, atomR + 3, box)) score += 1e6
            if (segIntersectsBox(ac.sx, ac.sy, ac.tx, ac.ty, 3.8, box)) score += 1e6
            if (showDial && circleIntersectsBox(ac.ax, ac.ay, dialR + 1, box)) score += 260
          }
          if (opts.requireOutsideRing) {
            const distFromC = Math.hypot(bcx - cx, bcy - cy)
            if (distFromC <= baseR + atomR + 4) score += 1e6
          }
          if (!opts.skipWave) {
            for (const wp of waveSamples) {
              const nx = clamp(wp.x, box.x0, box.x1)
              const ny = clamp(wp.y, box.y0, box.y1)
              const d2 = (wp.x - nx) ** 2 + (wp.y - ny) ** 2
              if (d2 < 9) {
                score += 1800
                break
              }
              if (d2 < 25) score += 220
            }
          }
          score += Math.hypot(bcx - targetX, bcy - targetY)
          score += opts.outsideSoft ?? 0
          return score
        }

        // 6a) Una sola «C^N = 1»: accanto all'atomo 0, fuori dall'anello e sopra le frecce, con il fondo
        const cnText = `C^{${p.nCells}} = 1`
        const atom0 = atomCoords[0]
        const cnTargetX = atom0.tx + 2
        const cnTargetY = atom0.ay - 10
        let bestCn: PlacedLabel | null = null
        let bestCnScore = Infinity
        const dyList = [
          Math.max(wavePeakPx, showDial ? dialR : 0) + 8,
          Math.max(wavePeakPx, showDial ? dialR : 0) + 14,
          wavePeakPx + 5,
          14,
          20,
          26
        ]
        const dxList = [10, 14, 18, 24, 6, 28, -4]
        for (const dy of dyList) {
          const ly = Math.max(13, atom0.ay - dy)
          for (const dx of dxList) {
            const align: 'left' | 'center' = dx >= 4 ? 'left' : 'center'
            const lx = atom0.ax + dx
            const box = labelBoxAt(ctx, cnText, lx, ly, labelSize, align)
            const sc = scoreBox(box, cnTargetX, cnTargetY, { requireOutsideRing: true, skipWave: false })
            if (sc < bestCnScore) {
              bestCnScore = sc
              bestCn = { text: cnText, x: lx, y: ly, align, size: labelSize, box }
            }
          }
        }
        if (bestCn) {
          placed.push(bestCn)
          drawMathText(ctx, bestCn.text, bestCn.x, bestCn.y, {
            color: colK,
            size: bestCn.size,
            align: bestCn.align,
            backdrop: TOKENS.bg
          })
        }

        // 6b) Le altre C^j vicino alla loro freccia (tutte per N ≤ 12; per N > 12 solo C, C², C^{N−1})
        const otherIndices =
          p.nCells <= 12
            ? Array.from({ length: p.nCells - 1 }, (_, i) => i + 1)
            : [1, p.nCells - 1, 2]

        const innerClear = showDial ? dialR + 9 : Math.max(atomR + 9, visibleArrowLen * 0.55)
        const baseInsideR = baseR - innerClear
        const outerRLabel = baseR + Math.max(wavePeakPx, showDial ? dialR : visibleArrowLen) + 10

        for (const j of otherIndices) {
          const ac = atomCoords[j]
          const lbl = j === 1 ? 'C' : `C^{${j}}`
          const mx = (ac.sx + ac.tx) / 2
          const my = (ac.sy + ac.ty) / 2
          let best: PlacedLabel | null = null
          let bestScore = Infinity

          const candidates: { x: number; y: number; align: 'left' | 'center' | 'right'; soft: number }[] = []

          // Candidati radiali interni (sfalsati su più raggi per evitare scontri con N = 11–12 o frecce entranti)
          for (const dr of [0, 11, 22, 32, -5]) {
            const rr = baseInsideR - dr
            if (rr < 18) continue
            for (const dAng of [0, 0.08, -0.08, 0.16, -0.16, 0.24, -0.24]) {
              candidates.push({
                x: cx + rr * Math.cos(ac.posAng + dAng),
                y: cy + rr * Math.sin(ac.posAng + dAng) + 3.5,
                align: 'center',
                soft: dr * 0.35 + Math.abs(dAng) * 20
              })
            }
          }

          // Candidati intorno alla freccia (perpendicolari e oltre la punta)
          const px = -ac.uy
          const py = ac.ux
          for (const d of [11, 16]) {
            candidates.push({ x: mx + px * d, y: my + py * d + 3.5, align: 'center', soft: 4 })
            candidates.push({ x: mx - px * d, y: my - py * d + 3.5, align: 'center', soft: 4 })
            candidates.push({ x: ac.tx + ac.ux * d, y: ac.ty + ac.uy * d + 3.5, align: 'center', soft: 6 })
          }

          // Candidati radiali esterni (fuori dall'onda, utili con N = 11–12 o N = 32 a 800×700)
          for (const drOut of [0, 9]) {
            const rr = outerRLabel + drOut
            for (const dAng of [0, 0.09, -0.09, 0.18, -0.18]) {
              candidates.push({
                x: cx + rr * Math.cos(ac.posAng + dAng),
                y: cy + rr * Math.sin(ac.posAng + dAng) + 3.5,
                align: 'center',
                soft: 24 + drOut * 0.5 + Math.abs(dAng) * 20
              })
            }
          }

          for (const c of candidates) {
            const box = labelBoxAt(ctx, lbl, c.x, c.y, labelSize, c.align)
            const sc = scoreBox(box, mx, my, { outsideSoft: c.soft })
            if (sc < bestScore) {
              bestScore = sc
              best = { text: lbl, x: c.x, y: c.y, align: c.align, size: labelSize, box }
            }
          }

          if (best) {
            placed.push(best)
            drawSupHaloLabel(ctx, best.text, best.x, best.y, {
              color: colK,
              size: best.size,
              align: best.align,
              halo: TOKENS.bg
            })
          }
        }
        ctx.restore()
      }
    }

    // 7) Giunzione aperta sull'atomo 0 per k non ammesso: disegnata PER ULTIMA e con etichetta esterna
    if (!p.isAllowed) {
      const rStart = baseR + waveAmp * p.psiRe[0]
      const rEnd = baseR + waveAmp * p.psiRe[p.psiRe.length - 1]
      const yStart = cy - rStart
      const yEnd = cy - rEnd
      const yTop = Math.min(yStart, yEnd)

      ctx.save()
      ctx.strokeStyle = colAlert
      ctx.lineWidth = 2.2
      ctx.setLineDash([3, 3])
      ctx.beginPath()
      ctx.moveTo(cx, yStart)
      ctx.lineTo(cx, yEnd)
      ctx.stroke()
      ctx.setLineDash([])

      for (const py of [yStart, yEnd]) {
        ctx.fillStyle = colAlert
        ctx.strokeStyle = TOKENS.bg
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.arc(cx, py, 4.1, 0, 2 * Math.PI)
        ctx.fill()
        ctx.stroke()
      }

      if (tourDone) {
        const stepAng = tourStep * p.k * p.a
        const ux = Math.cos(stepAng)
        const uy = -Math.sin(stepAng)
        drawArrow(
          ctx,
          cx + startOffset * ux,
          cy - baseR + startOffset * uy,
          cx + (startOffset + visibleArrowLen) * ux,
          cy - baseR + (startOffset + visibleArrowLen) * uy,
          { color: colAlert, width: 1.9, head: 5.5, dash: [3, 2], alpha: 1 }
        )
      }

      // Etichetta fuori dall'anello con piccola linea di richiamo al salto
      const lblX = cx + 22
      const lblY = Math.max(14, yTop - 12)
      ctx.strokeStyle = withAlpha(colAlert, 0.7)
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(cx + 2, (yStart + yEnd) / 2)
      ctx.lineTo(lblX - 2, lblY - 3)
      ctx.stroke()
      drawMathText(ctx, s.scene.ringJunctionLabel, lblX, lblY, {
        color: colAlert,
        size: 11,
        align: 'left',
        italic: false,
        backdrop: TOKENS.bg
      })
      ctx.restore()
    }

    // 8) Testo centrale nell'anello: N = …; a giro completato e permesso resta solo «N = …» al centro
    {
      const showCenterStep = tourStep > 0 && !(tourDone && p.isAllowed)
      const nY = showCenterStep ? cy - 6 : cy + 4
      drawMathText(ctx, `N = ${p.nCells}`, cx, nY, {
        color: TOKENS.textSoft,
        size: baseR < 55 ? 11 : 12.5,
        align: 'center'
      })
      if (showCenterStep) {
        const cLabel =
          tourDone && !p.isAllowed
            ? 'e^{ikNa} ≠ 1'
            : tourStep === 1
              ? 'C'
              : `C^{${tourStep}}`
        drawMathText(ctx, cLabel, cx, cy + 12, {
          color: tourDone && !p.isAllowed ? colAlert : colK,
          size: baseR < 55 ? 11.5 : 13,
          align: 'center'
        })
      }
    }

    // 9) Legenda compatta in alto a sinistra (disegnata dopo tutto, con cerchio zero + onda + frecce)
    {
      const lx = 14
      const ly = 16
      ctx.save()
      ctx.strokeStyle = colCircle
      ctx.lineWidth = 1.25
      ctx.beginPath()
      ctx.moveTo(lx, ly - 4)
      ctx.lineTo(lx + 16, ly - 4)
      ctx.stroke()
      ctx.font = sansFont(10.5)
      ctx.fillStyle = TOKENS.muted
      ctx.textAlign = 'left'
      ctx.textBaseline = 'alphabetic'
      ctx.fillText(s.scene.ringZeroLegend, lx + 21, ly)

      ctx.globalAlpha = emAny('psi', 'k')
      ctx.strokeStyle = colReal
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(lx, ly + 12)
      ctx.lineTo(lx + 16, ly + 12)
      ctx.stroke()
      drawMathText(ctx, s.scene.ringWaveLegend, lx + 21, ly + 16, { color: colReal, size: 11 })

      ctx.globalAlpha = em('k')
      drawArrow(ctx, lx, ly + 29, lx + 16, ly + 29, { color: colK, width: 1.6, head: 4.5, alpha: em('k') })
      drawRichText(ctx, s.scene.ringArrowLegend, lx + 21, ly + 33, { color: colK, size: 11 })

      if (!p.isAllowed) {
        ctx.globalAlpha = 1
        ctx.fillStyle = colAlert
        ctx.beginPath()
        ctx.arc(lx + 8, ly + 46, 3.2, 0, 2 * Math.PI)
        ctx.fill()
        ctx.font = sansFont(10.5)
        ctx.fillText(s.scene.ringJunctionLabel, lx + 21, ly + 49)
      }
      ctx.restore()
    }

    ctx.restore()
    return animating
  })

  return (
    <canvas
      ref={canvasRef}
      className="real-canvas bloch-ring-canvas"
      role="img"
      aria-label={s.scene.ringAria}
    />
  )
})
