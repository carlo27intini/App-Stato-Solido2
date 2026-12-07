/**
 * Formule vive della sezione «Quasi-impulso, k + G e velocità»
 * (dispensa Parte 3, r. 653–698 e r. 776–811).
 */

const q = (id: string, body: string): string => `\\htmlData{q=${id}}{${body}}`

const psi = q('psi', '\\psi')
const u = q('psi', 'u')
const k = q('k', 'k')
const G = q('a', 'G')
const E = q('E', 'E')
const v = q('v', 'v')
const n = q('E', 'n')

/**
 * Formula principale (su due righe per stare comodamente anche a 800 px):
 * ψ_k(x) = e^{i(k+G)x} [e^{−iGx} u_k(x)] = ψ_{k+G}(x), quindi E_{k+G} = E_k.
 */
export const MAIN_FORMULA =
  `\\begin{gathered}${psi}_{${k}}(x) = e^{i(${k}+${G})x}\\bigl[e^{-i${G}x}\\,${u}_{${k}}(x)\\bigr] \\\\[3pt]` +
  `= ${psi}_{${k}+${G}}(x),\\quad ${E}_{${k}+${G}} = ${E}_{${k}}\\end{gathered}`

/**
 * Definizioni del quasi-impulso (resto di p̂ψ, r. 659) e della velocità di gruppo (r. 696).
 */
export const DEFINITIONS =
  `\\begin{gathered}\\hat{p}\\,${psi}_{${k}} = \\hbar ${k}\\,${psi}_{${k}} + e^{i${k}x}\\frac{\\hbar}{i}\\,${u}_{${k}}'(x) \\\\[4pt]` +
  `${v}_{${n}}(${k}) = \\frac{1}{\\hbar}\\frac{\\mathrm{d}${E}_{${n}}}{\\mathrm{d}${k}}\\end{gathered}`
