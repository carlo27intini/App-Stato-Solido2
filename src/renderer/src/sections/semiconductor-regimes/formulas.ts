/**
 * Formule vive della sezione «Regimi in temperatura e legge di azione di massa».
 * Fonte: slide Parte 2 §§13–20; Ashcroft–Mermin Cap. 28.
 */
import type { DopantKind } from '../../physics'

const q = (id: string, body: string): string => `\\htmlData{q=${id}}{${body}}`

const n = q('n', 'n')
const p = q('p', 'p')
const mu = q('EF', '\\mu')
const T_ = q('T', 'T')
const Eg = q('E', 'E_g')
const Ei = q('Ei', '\\varepsilon')

export const NEUTRALITY_FORMULA =
  `${n}(${mu},${T_}) + ${q('p', 'N_A^-')} = ${p}(${mu},${T_}) + ${q('n', 'N_D^+')}`

export function ionizationFormula(kind: DopantKind): string {
  if (kind === 'donor') {
    return `${q('n', 'N_D^+')} = \\dfrac{${q('n', 'N_D')}}{1 + 2\\exp\\!\\bigl(\\frac{${mu} - E_d}{k_B ${T_}}\\bigr)},\\quad E_d = ${Eg} - ${q('Ei', '\\varepsilon_d')}`
  }
  return `${q('p', 'N_A^-')} = \\dfrac{${q('p', 'N_A')}}{1 + 4\\exp\\!\\bigl(\\frac{E_a - ${mu}}{k_B ${T_}}\\bigr)},\\quad E_a = ${q('Ei', '\\varepsilon_a')}`
}

export const MASS_ACTION_DOPED =
  `${n}\\,${p} = n_i^2 \\propto e^{-${Eg}/k_B ${T_}}`

export function freezeOutSlopeFormula(kind: DopantKind): string {
  const maj = kind === 'donor' ? n : p
  const dop = kind === 'donor' ? q('n', 'N_D') : q('p', 'N_A')
  const g = kind === 'donor' ? '2' : '4'
  return `\\text{Freeze-out: } ${maj} \\simeq \\sqrt{\\frac{N_{\\text{eff}}${dop}}{${g}}}\\,e^{-${Ei}/2k_B ${T_}}`
}
