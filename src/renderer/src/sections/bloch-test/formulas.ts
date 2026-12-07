/**
 * Formule vive della sezione «È una funzione di Bloch?»
 * (dispensa Parte 3, r. 543–550, 622–626, 830–834).
 */
import type { PeriodFactor } from './manifest'

const q = (id: string, body: string): string => `\\htmlData{q=${id}}{${body}}`

const psi = q('psi', '\\psi')
const u = q('psi', 'u')
const k = q('k', 'k')

/** Formula principale su tre righe corte (nessun taglio orizzontale anche a 800 px), adattata al passo a o 2a. */
export function mainFormulaTex(periodFactor: PeriodFactor): string {
  const stepTerm = periodFactor === 2 ? `2${q('a', 'a')}` : q('a', 'a')
  const phaseTerm = periodFactor === 2 ? `e^{i2${k}${q('a', 'a')}}` : `e^{i${k}${q('a', 'a')}}`
  return (
    `\\begin{gathered}` +
    `\\frac{${psi}(x+${stepTerm})}{${psi}(x)} = ${phaseTerm}\\;\\text{(costante)} \\\\[3pt]` +
    `\\iff ${psi}(x) = e^{i${k}x}\\,${u}_{${k}}(x), \\\\[2pt]` +
    `${u}_{${k}}(x+${stepTerm}) = ${u}_{${k}}(x)` +
    `\\end{gathered}`
  )
}

/** Definizioni: riduzione nella prima zona (−π/p, π/p] e definizione di u_k(x). */
export function definitionsFormulaTex(periodFactor: PeriodFactor): string {
  const a = q('a', 'a')
  const recip = periodFactor === 2 ? `\\frac{\\pi}{${a}}` : `\\frac{2\\pi}{${a}}`
  const edge = periodFactor === 2 ? `\\frac{\\pi}{2${a}}` : `\\frac{\\pi}{${a}}`
  return (
    `\\begin{gathered}` +
    `${k} \\equiv ${k} - ${recip}\\;\\Bigl(-${edge} < ${k} \\le ${edge}\\Bigr) \\\\[4pt]` +
    `${u}_{${k}}(x) = e^{-i${k}x}\\,${psi}(x)` +
    `\\end{gathered}`
  )
}
