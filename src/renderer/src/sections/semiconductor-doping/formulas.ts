/**
 * Formule vive della sezione «Drogaggio e modello idrogenoide».
 * Fonte: slide Parte 2 §§11–13, §§28–37 (Grosso–Parravicini eq. 13.14–13.16).
 */
import type { DopantKind } from '../../physics'

const q = (id: string, body: string): string => `\\htmlData{q=${id}}{${body}}`

export function mainBindingFormula(kind: DopantKind): string {
  const mQ = kind === 'donor' ? 'mstar' : 'mh'
  const mSym = kind === 'donor' ? 'm_c^*' : 'm_h^*'
  const epsSym = kind === 'donor' ? q('n', '\\varepsilon_d') : q('p', '\\varepsilon_a')
  const edgeExpr = kind === 'donor' ? `${q('E', 'E_c')} - ${q('n', 'E_d')}` : `${q('p', 'E_a')} - ${q('E', 'E_v')}`
  return `${epsSym} = ${edgeExpr} = \\mathrm{Ry}\\,\\dfrac{${q(mQ, mSym)}/m_0}{${q('epsS', '\\varepsilon_s^2')}}`
}

export function effectiveRadiusFormula(kind: DopantKind): string {
  const mQ = kind === 'donor' ? 'mstar' : 'mh'
  const mSym = kind === 'donor' ? 'm_c^*' : 'm_h^*'
  const rSym = kind === 'donor' ? q('n', 'a_d') : q('p', 'a_a')
  return `${rSym} = a_0\\,\\dfrac{${q('epsS', '\\varepsilon_s')}}{${q(mQ, mSym)}/m_0}`
}

export function envelopeEquationFormula(kind: DopantKind): string {
  const mQ = kind === 'donor' ? 'mstar' : 'mh'
  const mSym = kind === 'donor' ? 'm_c^*' : 'm_h^*'
  const rSym = kind === 'donor' ? q('n', 'a_d') : q('p', 'a_a')
  const F = q('psi', 'F(r)')
  return [
    `\\Bigl[-\\dfrac{\\hbar^2}{2${q(mQ, mSym)}}\\nabla^2 - \\dfrac{e^2}{4\\pi\\varepsilon_0${q('epsS', '\\varepsilon_s')}r}\\Bigr]${F} = -\\varepsilon\\,${F}`,
    `${F} \\propto e^{-r/${rSym}}`
  ].join(',\\quad ')
}

export const RADIAL_PROB_FORMULA =
  `${q('psi', 'P(r)')} = 4\\pi r^2|${q('psi', 'F(r)')}|^2`
