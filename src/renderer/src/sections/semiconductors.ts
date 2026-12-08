/**
 * Registro del capitolo «Semiconduttori» (slide Parte 1 e Parte 2;
 * Ashcroft–Mermin Cap. 28; Kittel Cap. 8).
 * Le sezioni successive compariranno in sidebar come non ancora disponibili
 * fino all'implementazione.
 */
import { shellStrings as s } from '../strings'
import type { SectionEntry } from './types'
import { SemiconductorDopingSection } from './semiconductor-doping/SemiconductorDopingSection'
import { SemiconductorIntrinsicSection } from './semiconductor-intrinsic/SemiconductorIntrinsicSection'
import { SemiconductorRegimesSection } from './semiconductor-regimes/SemiconductorRegimesSection'

export const SEMICONDUCTOR_CHAPTER_ID = 'semiconductors'

export const SEMICONDUCTOR_SECTIONS: readonly SectionEntry[] = [
  {
    id: 'semiconductor-intrinsic',
    chapterId: SEMICONDUCTOR_CHAPTER_ID,
    title: s.sections.semiconductorIntrinsic,
    component: SemiconductorIntrinsicSection
  },
  {
    id: 'semiconductor-doping',
    chapterId: SEMICONDUCTOR_CHAPTER_ID,
    title: s.sections.semiconductorDoping,
    component: SemiconductorDopingSection
  },
  {
    id: 'semiconductor-regimes',
    chapterId: SEMICONDUCTOR_CHAPTER_ID,
    title: s.sections.semiconductorRegimes,
    component: SemiconductorRegimesSection
  },
  {
    id: 'semiconductor-transport',
    chapterId: SEMICONDUCTOR_CHAPTER_ID,
    title: s.sections.semiconductorTransport,
    component: null
  }
]
