/**
 * Registro del capitolo «Teorema di Bloch» (progetto.md «Capitolo 4»; dispensa Parte 3
 * §§ «Il teorema di Bloch» e «Periodicità nello spazio reciproco», r. 524–896; E4).
 * l'autore di ciascuna sezione tocca solo la sua riga: importa il componente da
 * `./<id>/…Section` e lo mette al posto di `null`.
 */
import { shellStrings as s } from '../strings'
import type { SectionEntry } from './types'
import { BlochFormSection } from './bloch-form/BlochFormSection'

export const BLOCH_CHAPTER_ID = 'bloch'

export const BLOCH_SECTIONS: readonly SectionEntry[] = [
  { id: 'bloch-form', chapterId: BLOCH_CHAPTER_ID, title: s.sections.blochForm, component: BlochFormSection },
  { id: 'bloch-ring', chapterId: BLOCH_CHAPTER_ID, title: s.sections.blochRing, component: null },
  { id: 'bloch-momentum', chapterId: BLOCH_CHAPTER_ID, title: s.sections.blochMomentum, component: null },
  { id: 'bloch-test', chapterId: BLOCH_CHAPTER_ID, title: s.sections.blochTest, component: null }
]
