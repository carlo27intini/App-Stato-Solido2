/**
 * Riquadro attivo di un capitolo del corso.
 *
 * - A riposo: indice capitolo + tacca colore della grandezza fisica, pillola numero
 *   sezioni, titolo a piena larghezza, canvas ampio calcolato da `getResting`, e
 *   footer compatto con formula firma KaTeX e freccia di ingresso.
 * - Mantenendo cursore o fuoco da tastiera per 2 secondi senza interruzioni:
 *   una linea di avanzamento da 2 px in fondo alla card (colore `--q`) scandisce
 *   l'attesa, poi si apre l'anteprima animata (~2,5 s per sezione, cross-fade morbido)
 *   con l'elenco leggibile delle sezioni cliccabili direttamente.
 * - Passando su una riga dell'elenco in anteprima, il canvas mostra subito quella
 *   sezione; uscendo dal riquadro o perdendo il fuoco si torna allo stato di riposo.
 * - Con «riduci movimento»: nessuna animazione, dopo 2 s mostra l'elenco statico.
 */
import { useEffect, useRef, useState, type FocusEvent, type JSX } from 'react'
import { easeInOutCubic, useReducedMotion } from '../ui/motion'
import { Tex } from '../ui/tex'
import type { QuantityId } from '../ui/theme'
import { BandPreviewCanvas } from './BandPreviewCanvas'
import {
  getPreviewCurves,
  getRestingCurves,
  type MethodPreviewData
} from './curves'
import { homeStrings } from './strings'

const HOVER_DELAY_MS = 2000
const METHOD_DURATION_MS = 2500
const FADE_DURATION_MS = 500

export interface ActiveChapterSectionSummary {
  readonly id: string
  readonly title: string
  readonly available?: boolean
}

export interface ActiveChapterCardProps {
  readonly indexLabel: string
  readonly title: string
  readonly sectionsCount: string
  readonly sections: readonly ActiveChapterSectionSummary[]
  readonly formulaTex: string
  readonly onSelect: (sectionId: string) => void
  readonly getResting?: () => MethodPreviewData
  readonly getPreview?: () => readonly MethodPreviewData[]
  readonly accentQuantity?: QuantityId
  readonly ariaLabel?: string
}

export function ActiveChapterCard({
  indexLabel,
  title,
  sectionsCount,
  sections,
  formulaTex,
  onSelect,
  getResting = getRestingCurves,
  getPreview = getPreviewCurves,
  accentQuantity = 'E',
  ariaLabel
}: ActiveChapterCardProps): JSX.Element {
  const reducedMotion = useReducedMotion()

  const [isEngaged, setIsEngaged] = useState(false)
  const [previewActive, setPreviewActive] = useState(false)
  const [activeMethodIndex, setActiveMethodIndex] = useState(0)
  const [nextMethodIndex, setNextMethodIndex] = useState<number | null>(null)
  const [fadeProgress, setFadeProgress] = useState(0)
  const [hoveredSectionIndex, setHoveredSectionIndex] = useState<number | null>(null)

  const isHoveredRef = useRef(false)
  const isFocusedRef = useRef(false)
  const previewActiveRef = useRef(false)
  const hoverTimerRef = useRef<number | null>(null)
  const rafRef = useRef<number | null>(null)

  const firstAvailable = sections.find((s) => s.available !== false)
  const hasAvailable = firstAvailable !== undefined

  useEffect(() => {
    previewActiveRef.current = previewActive
  }, [previewActive])

  // Timer di 2 secondi di permanenza ininterrotta
  const startEngagement = (): void => {
    setIsEngaged(true)
    if (hoverTimerRef.current !== null || previewActiveRef.current) {
      return
    }
    hoverTimerRef.current = window.setTimeout(() => {
      hoverTimerRef.current = null
      previewActiveRef.current = true
      setPreviewActive(true)
    }, HOVER_DELAY_MS)
  }

  const endEngagement = (): void => {
    setIsEngaged(false)
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current)
      hoverTimerRef.current = null
    }
    previewActiveRef.current = false
    setPreviewActive(false)
    setActiveMethodIndex(0)
    setNextMethodIndex(null)
    setFadeProgress(0)
    setHoveredSectionIndex(null)
  }

  const handleMouseEnter = (): void => {
    isHoveredRef.current = true
    startEngagement()
  }

  const handleMouseLeave = (): void => {
    isHoveredRef.current = false
    if (!isFocusedRef.current) {
      endEngagement()
    }
  }

  const handleFocus = (): void => {
    isFocusedRef.current = true
    startEngagement()
  }

  const handleBlur = (e: FocusEvent<HTMLElement>): void => {
    if (e.currentTarget.contains(e.relatedTarget as Node)) {
      return
    }
    isFocusedRef.current = false
    if (!isHoveredRef.current) {
      endEngagement()
    }
  }

  // Ciclo animato dell'anteprima (pausa quando il cursore punta direttamente una sezione)
  useEffect(() => {
    if (!previewActive || reducedMotion || hoveredSectionIndex !== null) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
      return
    }

    const previewCurves = getPreview()
    const numMethods = previewCurves.length
    if (numMethods === 0) return

    let startTime: number | null = null

    const step = (now: number): void => {
      if (startTime === null) {
        startTime = now
      }
      const elapsed = Math.max(0, now - startTime)
      const cycleIndex = Math.floor(elapsed / METHOD_DURATION_MS) % numMethods
      const safeIndex = ((cycleIndex % numMethods) + numMethods) % numMethods
      const timeInMethod = elapsed % METHOD_DURATION_MS
      const steadyTime = METHOD_DURATION_MS - FADE_DURATION_MS

      if (timeInMethod < steadyTime) {
        setActiveMethodIndex(safeIndex)
        setNextMethodIndex(null)
        setFadeProgress(0)
      } else {
        const fadeElapsed = timeInMethod - steadyTime
        const progress = easeInOutCubic(Math.min(1, fadeElapsed / FADE_DURATION_MS))
        setActiveMethodIndex(safeIndex)
        setNextMethodIndex((safeIndex + 1) % numMethods)
        setFadeProgress(progress)
      }

      rafRef.current = requestAnimationFrame(step)
    }

    rafRef.current = requestAnimationFrame(step)

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [previewActive, reducedMotion, hoveredSectionIndex, getPreview])

  // Pulizia generale all'unmount
  useEffect(() => {
    return () => {
      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current)
      }
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
      }
    }
  }, [])

  // Curve da mostrare nel canvas: caricate solo quando l'anteprima è attiva
  // (con movimento ridotto si caricano solo su selezione esplicita di una sezione, senza ciclo animato)
  const restingCurves = getResting()
  const needsPreviewCurves = previewActive && (!reducedMotion || hoveredSectionIndex !== null)
  const previewCurves = needsPreviewCurves ? getPreview() : null

  const displayedIndex =
    hoveredSectionIndex !== null && previewCurves && hoveredSectionIndex < previewCurves.length
      ? hoveredSectionIndex
      : activeMethodIndex

  const currentData: MethodPreviewData =
    (previewCurves && previewCurves[displayedIndex]) || restingCurves

  const nextData: MethodPreviewData | null =
    !reducedMotion &&
    hoveredSectionIndex === null &&
    previewCurves &&
    nextMethodIndex !== null &&
    previewCurves[nextMethodIndex]
      ? previewCurves[nextMethodIndex]
      : null

  const effectiveFade = !reducedMotion && hoveredSectionIndex === null ? fadeProgress : 0

  const activateCard = (): void => {
    if (firstAvailable) {
      onSelect(firstAvailable.id)
      return
    }
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current)
      hoverTimerRef.current = null
    }
    const nextState = !previewActiveRef.current
    previewActiveRef.current = nextState
    setPreviewActive(nextState)
    setIsEngaged(nextState || isHoveredRef.current || isFocusedRef.current)
  }

  const computedAriaLabel =
    ariaLabel ?? homeStrings.activeAriaLabelFor(title, sectionsCount, hasAvailable)
  const totalCount = Math.max(1, previewCurves?.length ?? sections.length)
  const isDenseList = sections.length >= 7

  return (
    <article
      className={`chapter-card is-active ${isEngaged ? 'is-engaged' : ''} ${previewActive ? 'is-previewing' : ''}`}
      data-q={accentQuantity}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      {/* Pulsante primario che copre l'intera card: nessuna nidificazione di controlli interattivi */}
      <button
        type="button"
        className="card-primary-trigger"
        onClick={activateCard}
        aria-label={computedAriaLabel}
        aria-expanded={previewActive}
      />

      <div className="card-meta">
        <span className="card-index num">
          <span className="card-accent-tick" aria-hidden="true" />
          {indexLabel}
        </span>
        <span className="card-badge is-active-badge">{sectionsCount}</span>
      </div>

      <h2 className="card-title">{title}</h2>

      <div className="card-stage">
        <div className="card-canvas-wrap">
          <BandPreviewCanvas
            current={currentData}
            next={nextData}
            fadeProgress={effectiveFade}
            compact={previewActive}
          />
          {previewActive && (!reducedMotion || hoveredSectionIndex !== null) && (
            <div className="preview-method-tag">
              <span className="method-num num">
                {displayedIndex + 1}/{totalCount}
              </span>
              <span className="method-name">{currentData.title}</span>
            </div>
          )}
        </div>

        {previewActive ? (
          <div
            className="card-preview-sections"
            data-dense={isDenseList ? 'true' : undefined}
            aria-label={homeStrings.previewListAriaLabel(title)}
          >
            <ol
              className="preview-sections-list"
              onMouseLeave={() => setHoveredSectionIndex(null)}
            >
              {sections.map((s, idx) => {
                const isCurrent = (!reducedMotion || hoveredSectionIndex !== null) && idx === displayedIndex
                const isClickable = s.available !== false
                return (
                  <li
                    key={s.id}
                    className={`preview-section-item ${isCurrent ? 'is-current' : ''} ${!isClickable ? 'is-unavailable' : ''}`}
                  >
                    {isClickable ? (
                      <button
                        type="button"
                        className="preview-section-btn"
                        aria-label={homeStrings.sectionJumpAriaLabel(title, s.title)}
                        onMouseEnter={() => setHoveredSectionIndex(idx)}
                        onFocus={() => setHoveredSectionIndex(idx)}
                        onBlur={() => setHoveredSectionIndex(null)}
                        onClick={() => onSelect(s.id)}
                      >
                        <span className="section-index num">{idx + 1}.</span>
                        <span className="section-title">{s.title}</span>
                      </button>
                    ) : (
                      <span className="preview-section-static">
                        <span className="section-index num">{idx + 1}.</span>
                        <span className="section-title">{s.title}</span>
                      </span>
                    )}
                  </li>
                )
              })}
            </ol>
            {reducedMotion && (
              <div className="reduced-motion-hint">
                <small>{homeStrings.reducedMotionNotice}</small>
              </div>
            )}
          </div>
        ) : (
          <div className="card-footer">
            <div className="card-formula" aria-hidden="true">
              <Tex tex={formulaTex} />
            </div>
            <span className="card-enter-arrow" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path
                  d="M2.5 7H11.5M11.5 7L7.75 3.25M11.5 7L7.75 10.75"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </div>
        )}
      </div>

      {/* Linea di avanzamento 2 s sul bordo inferiore (solo transform: scaleX) */}
      <span className="card-dwell-bar" aria-hidden="true" />
    </article>
  )
}
