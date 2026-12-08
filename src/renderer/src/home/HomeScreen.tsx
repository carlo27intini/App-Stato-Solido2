/**
 * Schermata hub dei capitoli di «Fisica dello stato solido» (aperta da «Avvia il simulatore»
 * o rientrando dalla barra laterale di una sezione).
 *
 * Mostra la griglia regolare dei 7 macro-capitoli nell'ordine del percorso:
 * 1. Cristallografia (attivo)
 * 2. Reticolo reciproco e diffrazione (attivo)
 * 3. Modelli di trasporto (attivo)
 * 4. Teorema di Bloch (attivo)
 * 5. Teoria delle bande (attivo)
 * 6. Semiconduttori (in arrivo)
 * 7. Fononi (attivo)
 */
import type { CSSProperties, JSX } from 'react'
import { SECTIONS } from '../sections/registry'
import { shellStrings } from '../strings'
import { ActiveChapterCard, type ActiveChapterSectionSummary } from './ActiveChapterCard'
import { getBlochPreview, getBlochResting } from './blochPreviews'
import { getCrystallographyPreview, getCrystallographyResting } from './crystalPreviews'
import {
  getPhononPreviewCurves,
  getPhononRestingCurves,
  getPreviewCurves,
  getReciprocalPreviewCurves,
  getReciprocalRestingCurves,
  getRestingCurves,
  getSemiconductorPreviewCurves,
  getSemiconductorRestingCurves,
  getTransportPreviewCurves,
  getTransportRestingCurves
} from './curves'
import { PROJECT_AUTHORS } from './landing/landingStrings'
import { homeStrings } from './strings'
import './home.css'

interface HomeScreenProps {
  readonly onSelectSection: (sectionId: string) => void
  readonly onBackToLanding?: () => void
}

function sectionsFor(chapterId: string): ActiveChapterSectionSummary[] {
  return SECTIONS.filter((s) => s.chapterId === chapterId).map((s) => ({
    id: s.id,
    title: s.title,
    available: s.component !== null
  }))
}

function itemDelayStyle(index: number): CSSProperties {
  return { '--card-i': index } as CSSProperties
}

export function HomeScreen({ onSelectSection, onBackToLanding }: HomeScreenProps): JSX.Element {
  const crystalSections = sectionsFor('crystallography')
  const reciprocalSections = sectionsFor('reciprocal-diffraction')
  const transportSections = sectionsFor('transport')
  const blochSections = sectionsFor('bloch')
  const bandsSections = sectionsFor('bands')
  const semiconductorSections = sectionsFor('semiconductors')
  const phononSections = sectionsFor('phonons')

  const activeGroups = [
    crystalSections,
    reciprocalSections,
    transportSections,
    blochSections,
    bandsSections,
    semiconductorSections,
    phononSections
  ]
  const activeChaptersCount = activeGroups.filter((g) => g.some((s) => s.available !== false)).length
  const totalReadySections = activeGroups.reduce(
    (sum, g) => sum + g.filter((s) => s.available !== false).length,
    0
  )

  return (
    <div className="home-screen">
      <div className="home-container">
        <header className="home-header">
          <div className="home-header-lead">
            <div className="home-title-row">
              <h1 className="home-title">{shellStrings.appName}</h1>
              {onBackToLanding && (
                <button type="button" className="home-back-btn" onClick={onBackToLanding}>
                  <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <path
                      d="M11.5 7H2.5M2.5 7L6.25 3.25M2.5 7L6.25 10.75"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>{homeStrings.backToLandingLabel}</span>
                </button>
              )}
            </div>
            <p className="home-subtitle">{homeStrings.appSubtitle}</p>
          </div>
          <div className="home-header-meta">
            <div className="home-stats num">
              <span>{homeStrings.statsChapters(activeChaptersCount)}</span>
              <span className="home-stats-sep" aria-hidden="true">
                ·
              </span>
              <span>{homeStrings.statsSections(totalReadySections)}</span>
            </div>
            <p className="home-global-hint">{homeStrings.previewGlobalHint}</p>
          </div>
        </header>

        <main className="home-content">
          <div className="home-grid" role="list" aria-label={homeStrings.gridAriaLabel}>
            {/* 01. Cristallografia (attivo) */}
            <div role="listitem" className="home-grid-item" style={itemDelayStyle(0)}>
              <ActiveChapterCard
                indexLabel="01"
                title={shellStrings.chapters.crystallography}
                sectionsCount={homeStrings.sectionsCountFor(crystalSections.length)}
                sections={crystalSections}
                formulaTex={homeStrings.chapterFormulas.crystallography}
                onSelect={onSelectSection}
                getResting={getCrystallographyResting}
                getPreview={getCrystallographyPreview}
                accentQuantity="a"
              />
            </div>

            {/* 02. Reticolo reciproco e diffrazione (attivo) */}
            <div role="listitem" className="home-grid-item" style={itemDelayStyle(1)}>
              <ActiveChapterCard
                indexLabel="02"
                title={shellStrings.chapters.reciprocal}
                sectionsCount={homeStrings.sectionsCountFor(reciprocalSections.length)}
                sections={reciprocalSections}
                formulaTex={homeStrings.chapterFormulas.reciprocal}
                onSelect={onSelectSection}
                getResting={getReciprocalRestingCurves}
                getPreview={getReciprocalPreviewCurves}
                accentQuantity="k"
              />
            </div>

            {/* 03. Modelli di trasporto (attivo) */}
            <div role="listitem" className="home-grid-item" style={itemDelayStyle(2)}>
              <ActiveChapterCard
                indexLabel="03"
                title={shellStrings.chapters.transport}
                sectionsCount={homeStrings.sectionsCountFor(transportSections.length)}
                sections={transportSections}
                formulaTex={homeStrings.chapterFormulas.transport}
                onSelect={onSelectSection}
                getResting={getTransportRestingCurves}
                getPreview={getTransportPreviewCurves}
                accentQuantity="sigma"
              />
            </div>

            {/* 04. Teorema di Bloch (attivo) */}
            <div role="listitem" className="home-grid-item" style={itemDelayStyle(3)}>
              <ActiveChapterCard
                indexLabel="04"
                title={shellStrings.chapters.bloch}
                sectionsCount={homeStrings.sectionsCountFor(blochSections.length)}
                sections={blochSections}
                formulaTex={homeStrings.chapterFormulas.bloch}
                onSelect={onSelectSection}
                getResting={getBlochResting}
                getPreview={getBlochPreview}
                accentQuantity="psi"
              />
            </div>

            {/* 05. Teoria delle bande (attivo) */}
            <div role="listitem" className="home-grid-item" style={itemDelayStyle(4)}>
              <ActiveChapterCard
                indexLabel="05"
                title={shellStrings.chapters.bands}
                sectionsCount={homeStrings.sectionsCountFor(bandsSections.length)}
                sections={bandsSections}
                formulaTex={homeStrings.chapterFormulas.bands}
                onSelect={onSelectSection}
                getResting={getRestingCurves}
                getPreview={getPreviewCurves}
                accentQuantity="E"
              />
            </div>

            {/* 06. Semiconduttori (attivo) */}
            <div role="listitem" className="home-grid-item" style={itemDelayStyle(5)}>
              <ActiveChapterCard
                indexLabel="06"
                title={shellStrings.chapters.semiconductors}
                sectionsCount={homeStrings.sectionsCountFor(semiconductorSections.length)}
                sections={semiconductorSections}
                formulaTex={homeStrings.chapterFormulas.semiconductors}
                onSelect={onSelectSection}
                getResting={getSemiconductorRestingCurves}
                getPreview={getSemiconductorPreviewCurves}
                accentQuantity="E"
              />
            </div>

            {/* 07. Fononi (attivo) */}
            <div role="listitem" className="home-grid-item" style={itemDelayStyle(6)}>
              <ActiveChapterCard
                indexLabel="07"
                title={shellStrings.chapters.phonons}
                sectionsCount={homeStrings.sectionsCountFor(phononSections.length)}
                sections={phononSections}
                formulaTex={homeStrings.chapterFormulas.phonons}
                onSelect={onSelectSection}
                getResting={getPhononRestingCurves}
                getPreview={getPhononPreviewCurves}
                accentQuantity="omega"
              />
            </div>
          </div>
        </main>

        <footer className="home-colophon" aria-label={homeStrings.creditsPrefix}>
          <span className="home-colophon-label">{homeStrings.creditsPrefix}</span>
          <span className="home-colophon-names">
            {PROJECT_AUTHORS.map((a) => a.fullName).join(' · ')}
          </span>
        </footer>
      </div>
    </div>
  )
}
