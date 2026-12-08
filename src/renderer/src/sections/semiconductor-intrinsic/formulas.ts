/**
 * Formule vive della sezione «Bande, Fermi–Dirac e posizione di μ».
 * Ogni termine legato a una grandezza è marcato \htmlData{q=<id>}{…}
 * (id dalla tabella in ui/theme.ts).
 *
 * Fonte: slide Parte 1, eq. 7.1–7.6; Parte 2, slide 1–2.
 */

const q = (id: string, body: string): string => `\\htmlData{q=${id}}{${body}}`

const EF = q('EF', '\\mu')
const Eg = q('E', 'E_g')
const me = q('mstar', 'm_e^*')
const mh = q('mh', 'm_h^*')
const T_ = q('T', 'T')
const ne = q('n', 'n')
const nh = q('p', 'p')
const kB = 'k_B'

/**
 * Formula principale: distribuzione di Fermi–Dirac.
 */
export const FERMI_DIRAC_FORMULA =
  `f(E,${EF},${T_}) = \\dfrac{1}{1 + \\exp\\!\\bigl(\\frac{E - ${EF}}{${kB}${T_}}\\bigr)}`

/** Densità degli stati 3D (CB e VB). */
export const DOS_FORMULAS: readonly string[] = [
  `g_C(E) = \\dfrac{1}{2\\pi^2}\\Bigl(\\dfrac{2${me}}{\\hbar^2}\\Bigr)^{\\!3/2}\\!\\sqrt{E - ${Eg}}`,
  `g_V(E) = \\dfrac{1}{2\\pi^2}\\Bigl(\\dfrac{2${mh}}{\\hbar^2}\\Bigr)^{\\!3/2}\\!\\sqrt{-E}`
]

/** Concentrazioni di portatori (Boltzmann). */
export const CARRIER_FORMULAS: readonly string[] = [
  `${ne} = N_C\\,e^{-(${Eg} - ${EF})/${kB}${T_}}`,
  `${nh} = N_V\\,e^{-${EF}/${kB}${T_}}`
]

/** Legge di azione di massa e potenziale chimico intrinseco. */
export const MASS_ACTION_FORMULA =
  `${ne}\\,${nh} = n_i^2 = N_C N_V\\,e^{-${Eg}/${kB}${T_}}`

export const MU_INTRINSIC_FORMULA =
  `${EF}(${T_}) = \\dfrac{${Eg}}{2} + \\dfrac{3}{4}${kB}${T_}\\ln\\!\\dfrac{${mh}}{${me}}`
