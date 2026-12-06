/**
 * PDF delle derivazioni del capitolo (cap. 3 delle dispense di C. A. Riva), servito da
 * src/renderer/public/dispense/. Il link è relativo a index.html, quindi funziona sia con
 * `npm run dev` sia nell'app costruita; il processo principale apre i PDF locali in una
 * finestra dedicata. Le pagine si riferiscono al PDF compilato (aggiornarle se cambia).
 */
export const DERIVATIONS_PDF = 'dispense/derivazioni-trasporto.pdf'

export const DERIVATIONS_PAGES = {
  drude: 4,
  hall: 10,
  fermiGas: 13,
  fermiGasT: 18,
  sommerfeld: 25,
  tensor: 30
} as const

export function derivationsHref(page: number): string {
  return `${DERIVATIONS_PDF}#page=${page}`
}
