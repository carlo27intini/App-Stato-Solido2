/**
 * Formule vive della sezione «La forma di Bloch»
 * (dispensa Parte 3, § «Il teorema di Bloch», r. 543–628).
 */

const q = (id: string, body: string): string => `\\htmlData{q=${id}}{${body}}`

const psi = q('psi', '\\psi')
const u = q('psi', 'u')
const k = q('k', 'k')
const a = q('a', 'a')
const n = q('E', 'n')

/** Formula principale: ψ_{nk}(x) = e^{ikx} u_{nk}(x). */
export const MAIN_FORMULA = `${psi}_{${n}${k}}(x) = e^{i${k}x}\\,${u}_{${n}${k}}(x)`

/** Definizioni equivalenti del teorema di Bloch (r. 549–550, r. 620). */
export const DEFINITIONS: readonly string[] = [
  `${u}_{${n}${k}}(x+${a}) = ${u}_{${n}${k}}(x) \\iff ${psi}_{${n}${k}}(x+${a}) = e^{i${k}${a}}\\,${psi}_{${n}${k}}(x)`,
  `T${psi} = e^{i${k}${a}}\\,${psi}`
]
