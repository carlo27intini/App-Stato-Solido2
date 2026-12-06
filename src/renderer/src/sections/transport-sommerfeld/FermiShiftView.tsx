/**
 * Vista 1 — superficie di Fermi (sezione 2D) a riposo e traslata di δk = −e𝓔τ/ħ.
 * Funziona per qualunque forma: l'occupazione è disegnata punto per punto
 * (pieno in entrambe, solo dopo la traslazione = «fronte», solo prima = «coda»),
 * le curve E(k) = E_F vengono dai quadrati che marciano, le velocità sono ∇E
 * (perpendicolari alla superficie). In alto a sinistra: 𝓔, j = σ·𝓔 e la conducibilità
 * longitudinale al variare della direzione. Traslazione ingrandita (dichiarato).
 */
import { memo, useRef, type JSX } from 'react'
import { longitudinalConductivity } from '../../physics/fermiSurface'
import { useReducedMotion } from '../../ui/motion'
import { quantityColor, TOKENS, toneColor, type QuantityId } from '../../ui/theme'
import { drawMathText, sansFont, useCanvasDraw, withAlpha } from '../../viz/canvas'
import { drawArrow } from '../transport-common/plot'
import { SCENE } from './manifest'
import type { FermiGeometry, SommerfeldModel } from './model'
import { strings as s } from './strings'

export const FermiShiftView = memo(function FermiShiftView({
  model,
  geometry,
  fieldOn,
  highlight
}: {
  model: SommerfeldModel
  geometry: FermiGeometry
  fieldOn: boolean
  highlight: QuantityId | null
}): JSX.Element {
  const reduced = useReducedMotion()
  const current = useRef(fieldOn ? 1 : 0)
  const buffer = useRef<HTMLCanvasElement | null>(null)
  const ref = useCanvasDraw((ctx, size, dt) => {
    const target = fieldOn && model.visualShift > 0 ? 1 : 0
    let again = false
    if (reduced) current.current = target
    else {
      const diff = target - current.current
      if (Math.abs(diff) > 1e-3) {
        current.current += diff * (1 - Math.exp(-dt / SCENE.relaxVis))
        again = true
      } else current.current = target
    }
    if (!buffer.current) buffer.current = document.createElement('canvas')
    draw(ctx, size.w, size.h, model, geometry, current.current, fieldOn, highlight, buffer.current)
    return again
  })
  return (
    <div className="tr-view tr-sommerfeld-sphere">
      <div className="tr-row">
        <div className="tr-cell">
          <canvas ref={ref} role="img" aria-label={s.sphereScene.aria} />
        </div>
      </div>
    </div>
  )
})

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

function draw(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  m: SommerfeldModel,
  g: FermiGeometry,
  fraction: number,
  fieldOn: boolean,
  hl: QuantityId | null,
  buf: HTMLCanvasElement
): void {
  const dim = (ids: readonly QuantityId[]): number => (!hl || ids.includes(hl) ? 1 : 0.3)
  const W = g.window
  const R = Math.max(30, Math.min((w - 40) / 2, (h - 44) / 2)) // pixel per semilato
  const cx = w / 2
  const cy = h / 2 + 6
  const px = (kx: number): number => cx + (kx / W) * R
  const py = (ky: number): number => cy - (ky / W) * R
  const shiftMag = m.visualShift * g.kEquivalent * fraction
  const sx = Math.cos(g.shiftAngle) * shiftMag
  const sy = Math.sin(g.shiftAngle) * shiftMag
  const efColor = quantityColor('EF')
  const kColor = quantityColor('k')
  const vColor = quantityColor('v')
  const d = g.setup.dispersion
  const ef = g.setup.fermiEnergy

  // occupazione punto per punto (prima e dopo la traslazione)
  const res = Math.max(90, Math.min(360, Math.round(R * 1.4)))
  if (buf.width !== res) {
    buf.width = res
    buf.height = res
  }
  const bctx = buf.getContext('2d')
  if (bctx) {
    const img = bctx.createImageData(res, res)
    const [er, eg, eb] = hexToRgb(efColor)
    const [tr, tg, tb] = hexToRgb(toneColor('emptiedStates'))
    const aBase = Math.round(255 * 0.22 * dim(['EF', 'k', 'n']))
    const aFront = Math.round(255 * 0.9 * dim(['EF', 'k', 'v']))
    const aTail = Math.round(255 * 0.95 * dim(['EF', 'k', 'v']))
    for (let j = 0; j < res; j++) {
      const ky = W - ((j + 0.5) / res) * 2 * W
      for (let i = 0; i < res; i++) {
        const kx = -W + ((i + 0.5) / res) * 2 * W
        const before = d.energy(kx, ky) < ef
        const after = d.energy(kx - sx, ky - sy) < ef
        const o = (j * res + i) * 4
        if (before && after) {
          img.data[o] = er
          img.data[o + 1] = eg
          img.data[o + 2] = eb
          img.data[o + 3] = aBase
        } else if (after) {
          img.data[o] = er
          img.data[o + 1] = eg
          img.data[o + 2] = eb
          img.data[o + 3] = aFront
        } else if (before) {
          img.data[o] = tr
          img.data[o + 1] = tg
          img.data[o + 2] = tb
          img.data[o + 3] = aTail
        }
      }
    }
    bctx.putImageData(img, 0, 0)
    ctx.save()
    ctx.imageSmoothingEnabled = true
    ctx.drawImage(buf, cx - R, cy - R, 2 * R, 2 * R)
    ctx.restore()
  }

  // assi e (per il reticolo) la zona di Brillouin
  ctx.save()
  ctx.strokeStyle = TOKENS.line
  ctx.beginPath()
  ctx.moveTo(cx - R, cy + 0.5)
  ctx.lineTo(cx + R, cy + 0.5)
  ctx.moveTo(cx + 0.5, cy - R)
  ctx.lineTo(cx + 0.5, cy + R)
  ctx.stroke()
  if (g.shape === 'lattice') {
    ctx.strokeStyle = TOKENS.lineStrong
    ctx.setLineDash([4, 4])
    ctx.strokeRect(cx - R + 0.5, cy - R + 0.5, 2 * R - 1, 2 * R - 1)
    ctx.setLineDash([])
  }
  ctx.restore()
  drawMathText(ctx, 'k_x', cx + R - 4, cy + 16, { size: 13, color: TOKENS.muted, align: 'right' })
  drawMathText(ctx, 'k_y', cx + 8, cy - R + 12, { size: 13, color: TOKENS.muted })

  // curve E(k) = E_F: a riposo (tratteggiata) e traslata (piena)
  const seg = g.contour.segments
  ctx.save()
  ctx.beginPath()
  ctx.rect(cx - R, cy - R, 2 * R, 2 * R)
  ctx.clip()
  ctx.lineCap = 'round'
  ctx.strokeStyle = withAlpha(TOKENS.textSoft, 0.75)
  ctx.lineWidth = 1.2
  ctx.setLineDash([4, 4])
  ctx.beginPath()
  for (let i = 0; i < seg.length; i += 4) {
    ctx.moveTo(px(seg[i]), py(seg[i + 1]))
    ctx.lineTo(px(seg[i + 2]), py(seg[i + 3]))
  }
  ctx.stroke()
  ctx.setLineDash([])
  ctx.strokeStyle = withAlpha(efColor, dim(['EF', 'k']))
  ctx.lineWidth = 1.8
  ctx.beginPath()
  for (let i = 0; i < seg.length; i += 4) {
    ctx.moveTo(px(seg[i] + sx), py(seg[i + 1] + sy))
    ctx.lineTo(px(seg[i + 2] + sx), py(seg[i + 3] + sy))
  }
  ctx.stroke()

  // buccia termica (solo per la sfera, dove la scala E_F è quella del metallo)
  if (g.shape === 'sphere') {
    const shellPx = m.thermalShell * g.kEquivalent * (R / W)
    if (shellPx > 1) {
      ctx.globalAlpha = 0.35 * dim(['T'])
      ctx.strokeStyle = quantityColor('T')
      ctx.lineWidth = 2 * shellPx
      ctx.beginPath()
      ctx.arc(px(sx), py(sy), g.kEquivalent * (R / W), 0, 2 * Math.PI)
      ctx.stroke()
      ctx.globalAlpha = 1
    }
  }

  // velocità (∇E, perpendicolari alla superficie) dove la traslazione aggiunge elettroni
  if (shiftMag > 1e-6) {
    const ux = Math.cos(g.shiftAngle)
    const uy = Math.sin(g.shiftAngle)
    const nSeg = seg.length / 4
    const stride = Math.max(1, Math.floor(nSeg / 70))
    let vmax = 0
    for (let i = 0; i < nSeg; i += stride) {
      const [vx, vy] = d.velocity((seg[4 * i] + seg[4 * i + 2]) / 2, (seg[4 * i + 1] + seg[4 * i + 3]) / 2)
      vmax = Math.max(vmax, Math.hypot(vx, vy))
    }
    let drawn = 0
    for (let i = 0; i < nSeg && drawn < 26; i += stride) {
      const kx = (seg[4 * i] + seg[4 * i + 2]) / 2
      const ky = (seg[4 * i + 1] + seg[4 * i + 3]) / 2
      const [vx, vy] = d.velocity(kx, ky)
      const v = Math.hypot(vx, vy)
      if (v < 1e-9) continue
      const weight = (vx * ux + vy * uy) / v
      if (weight < 0.25) continue
      const len = 10 + 22 * (v / vmax)
      const x0 = px(kx + sx)
      const y0 = py(ky + sy)
      drawArrow(ctx, x0, y0, x0 + (vx / v) * len, y0 - (vy / v) * len, withAlpha(vColor, (0.35 + 0.65 * weight) * dim(['v'])), 1.5, 6)
      drawn++
    }
  }
  ctx.restore()

  // δk
  if (shiftMag * (R / W) > 6) {
    ctx.save()
    ctx.globalAlpha = dim(['k'])
    drawArrow(ctx, cx, cy, px(sx), py(sy), kColor, 2.2, 8)
    drawMathText(ctx, 'δk', px(sx) + 6, py(sy) - 6, { size: 14, color: kColor, backdrop: withAlpha(TOKENS.bg, 0.7) })
    ctx.restore()
  }

  drawCompass(ctx, 14, 14, g, fieldOn && m.visualShift > 0, dim)

  // didascalie
  ctx.save()
  ctx.font = sansFont(11)
  ctx.textAlign = 'left'
  ctx.globalAlpha = dim(['EF', 'k', 'v'])
  ctx.fillStyle = efColor
  ctx.fillText(`■ ${s.sphereScene.front}`, 12, h - 26)
  ctx.fillStyle = toneColor('emptiedStates')
  ctx.fillText(`■ ${s.sphereScene.tail}`, 12, h - 10)
  ctx.globalAlpha = 1
  ctx.textAlign = 'right'
  ctx.fillStyle = m.visualClamped ? quantityColor('T') : TOKENS.dim
  const note = m.visualClamped ? s.sphereScene.clamped : g.shape === 'lattice' ? s.sphereScene.unitsLattice : s.sphereScene.unitsFree
  ctx.fillText(note, w - 12, h - 10)
  if (!(fieldOn && m.visualShift > 0)) {
    ctx.fillStyle = TOKENS.dim
    ctx.fillText(s.sphereScene.off, w - 12, 22)
  }
  ctx.restore()
}

/** Bussola: direzione di 𝓔, direzione di j = σ·𝓔 e σ longitudinale (curva polare). */
function drawCompass(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  g: FermiGeometry,
  active: boolean,
  dim: (ids: readonly QuantityId[]) => number
): void {
  const r = 40
  const cx = x + r + 4
  const cy = y + r + 4
  const sigma = g.contour.sigma
  let smax = 0
  for (let i = 0; i < 72; i++) smax = Math.max(smax, longitudinalConductivity(sigma, (i / 72) * 2 * Math.PI))
  ctx.save()
  ctx.fillStyle = withAlpha(TOKENS.bg, 0.82)
  ctx.strokeStyle = TOKENS.line
  ctx.beginPath()
  ctx.arc(cx, cy, r + 6, 0, 2 * Math.PI)
  ctx.fill()
  ctx.stroke()
  // σ_L(φ) normalizzata
  if (smax > 0) {
    ctx.strokeStyle = withAlpha(quantityColor('sigma'), 0.55 * dim(['sigma']))
    ctx.setLineDash([2, 3])
    ctx.beginPath()
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * 2 * Math.PI
      const rr = (r * longitudinalConductivity(sigma, a)) / smax
      const X = cx + rr * Math.cos(a)
      const Y = cy - rr * Math.sin(a)
      if (i === 0) ctx.moveTo(X, Y)
      else ctx.lineTo(X, Y)
    }
    ctx.stroke()
    ctx.setLineDash([])
  }
  ctx.restore()
  const fa = g.fieldAngle
  ctx.save()
  ctx.globalAlpha = (active ? 1 : 0.45) * dim(['Efield'])
  drawArrow(ctx, cx, cy, cx + r * Math.cos(fa), cy - r * Math.sin(fa), quantityColor('Efield'), 2, 7)
  ctx.restore()
  const jMag = Math.hypot(g.current[0], g.current[1])
  if (smax > 0 && jMag > 0) {
    const jl = (r * 0.9 * jMag) / smax
    ctx.save()
    ctx.globalAlpha = (active ? 1 : 0.45) * dim(['sigma'])
    drawArrow(ctx, cx, cy, cx + (jl * g.current[0]) / jMag, cy - (jl * g.current[1]) / jMag, quantityColor('sigma'), 2.2, 7)
    ctx.restore()
  }
  drawMathText(ctx, '𝓔', cx + (r + 12) * Math.cos(fa), cy - (r + 12) * Math.sin(fa) + 5, {
    size: 13,
    color: withAlpha(quantityColor('Efield'), dim(['Efield'])),
    align: 'center',
    italic: false
  })
  const deg = Math.round((Math.abs(g.currentAngle) * 180) / Math.PI)
  ctx.save()
  ctx.font = sansFont(10.5)
  ctx.fillStyle = TOKENS.muted
  ctx.textAlign = 'left'
  ctx.fillText(`${s.sphereScene.angle} ${deg}°`, x, cy + r + 22)
  ctx.restore()
}
