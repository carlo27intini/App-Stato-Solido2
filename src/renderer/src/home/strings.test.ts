import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { KATEX_OPTIONS } from '../ui/katex'
import { isQuantityId } from '../ui/theme'
import { LANDING_CHAPTERS, PROJECT_AUTHORS } from './landing/landingStrings'
import { homeStrings } from './strings'

function assertStrictFormula(label: string, tex: string): void {
  const html = katex.renderToString(tex, {
    ...KATEX_OPTIONS,
    throwOnError: true,
    strict: (code: string) => (code === 'htmlExtension' ? 'ignore' : 'error')
  })
  expect(html, `KaTeX HTML vuoto per ${label}`).toContain('katex')
  expect(html, `Errore KaTeX per ${label}`).not.toContain('katex-error')

  const matches = [...tex.matchAll(/\\htmlData\{q=([^}]+)\}/g)]
  expect(matches.length, `Nessun data-q nella formula di ${label}`).toBeGreaterThan(0)
  for (const m of matches) {
    expect(isQuantityId(m[1]), `Id grandezza sconosciuto '${m[1]}' in ${label}`).toBe(true)
  }
}

describe('home/strings e landingStrings: formule firma, ordine capitoli e crediti', () => {
  const formulaEntries = Object.entries(homeStrings.chapterFormulas)

  it('definisce esattamente 7 formule firma nell’hub e 7 nella presentazione', () => {
    expect(formulaEntries).toHaveLength(7)
    expect(LANDING_CHAPTERS).toHaveLength(7)
  })

  it('segue esattamente l’ordine richiesto dei 7 capitoli', () => {
    expect(LANDING_CHAPTERS.map((c) => c.id)).toEqual([
      'crystallography',
      'reciprocal-diffraction',
      'transport',
      'bloch',
      'bands',
      'semiconductors',
      'phonons'
    ])
  })

  it('elenca i 4 autori in ordine alfabetico per cognome', () => {
    expect(PROJECT_AUTHORS.map((a) => a.fullName)).toEqual([
      'Carlo Intini',
      'Emanuele Rinna',
      'Carlo Alberto Riva',
      'Filippo Roberto'
    ])
    const sortedByLast = [...PROJECT_AUTHORS].sort((a, b) => a.lastName.localeCompare(b.lastName, 'it'))
    expect(PROJECT_AUTHORS.map((a) => a.lastName)).toEqual(sortedByLast.map((a) => a.lastName))
  })

  it('tutte le formule firma (hub + landing) compilano in KaTeX senza errori e usano solo QUANTITIES validi', () => {
    for (const [chapter, tex] of formulaEntries) {
      assertStrictFormula(`home:${chapter}`, tex)
    }
    for (const beat of LANDING_CHAPTERS) {
      assertStrictFormula(`landing:${beat.id}`, beat.formulaTex)
    }
  })

  it('formatta singolare e plurale per capitoli, sezioni e simulazioni', () => {
    expect(homeStrings.sectionsCountFor(1)).toBe('1 sezione')
    expect(homeStrings.sectionsCountFor(4)).toBe('4 sezioni')
    expect(homeStrings.statsChapters(1)).toBe('1 capitolo attivo')
    expect(homeStrings.statsChapters(6)).toBe('6 capitoli attivi')
    expect(homeStrings.statsSections(1)).toBe('1 simulazione')
    expect(homeStrings.statsSections(32)).toBe('32 simulazioni')
  })
})
