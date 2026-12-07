/**
 * Formule vive della sezione «Anello di N atomi e k permessi»
 * (dispensa Parte 3, r. 638–647, r. 711–730).
 */

const q = (id: string, body: string): string => `\\htmlData{q=${id}}{${body}}`

const psi = q('psi', '\\psi')
const k = q('k', 'k')
const s = q('k', 's')
const C = q('k', 'C')
const a = q('a', 'a')

/** Formula principale su due righe (gathered evita l'avviso KaTeX di a capo in display mode). */
export const MAIN_FORMULA =
  `\\begin{gathered}${psi}(x+N${a}) = e^{i${k}N${a}}\\,${psi}(x) = ${psi}(x) \\\\[3pt]` +
  `\\Rightarrow\\; ${k} = \\frac{2\\pi ${s}}{N${a}},\\;\\; ${s} = 0, 1, \\dots, N-1\\end{gathered}`

/**
 * Definizioni equivalenti (Kittel, r. 714–729; passo Δk, r. 645) in un'unica
 * formula viva su più righe, così l'evidenziazione attenua tutte le righe insieme.
 */
export const DEFINITIONS =
  `\\begin{gathered}${psi}(x+${a}) = ${C}\\,${psi}(x),\\quad ${C}^N = 1 \\\\[3pt]` +
  `\\implies ${C} = e^{i2\\pi ${s}/N} \\\\[5pt]` +
  `\\Delta ${k} = \\dfrac{2\\pi}{N${a}} = \\dfrac{2\\pi}{L}\\end{gathered}`
