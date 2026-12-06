import { describe, expect, it } from 'vitest'
import { computeBlochPreview, getBlochPreview, getBlochResting } from './blochPreviews'

function fakeContext(): CanvasRenderingContext2D {
  const calls: string[] = []
  const handler: ProxyHandler<Record<string, unknown>> = {
    get(target, prop) {
      if (prop === '__calls') return calls
      if (prop in target) return target[prop as string]
      if (prop === 'measureText') return (t: string) => ({ width: t.length * 7 })
      return (..._args: unknown[]) => {
        calls.push(String(prop))
      }
    },
    set(target, prop, value) {
      target[prop as string] = value
      return true
    }
  }
  return new Proxy({}, handler) as unknown as CanvasRenderingContext2D
}

describe('home/blochPreviews: miniature del capitolo «Teorema di Bloch» (incarico 30)', () => {
  it('una miniatura per sezione, nell’ordine del registro, tutte con disegno libero', () => {
    const items = computeBlochPreview()
    expect(items.map((x) => x.id)).toEqual(['bloch-form', 'bloch-ring', 'bloch-momentum', 'bloch-test'])
    for (const it of items) expect(typeof it.draw).toBe('function')
  })

  it('ogni schizzo si disegna senza errori e disegna qualcosa, anche in un riquadro piccolo', () => {
    for (const it of [...computeBlochPreview(), getBlochResting()]) {
      for (const size of [
        { w: 320, h: 150 },
        { w: 120, h: 60 }
      ]) {
        const ctx = fakeContext()
        expect(() => it.draw!(ctx, size)).not.toThrow()
        const calls = (ctx as unknown as { __calls: string[] }).__calls
        expect(calls.filter((c) => c === 'stroke' || c === 'fill').length).toBeGreaterThan(3)
      }
    }
  })

  it('memorizza in cache le miniature', () => {
    expect(getBlochPreview()).toBe(getBlochPreview())
    expect(getBlochResting()).toBe(getBlochResting())
  })
})
