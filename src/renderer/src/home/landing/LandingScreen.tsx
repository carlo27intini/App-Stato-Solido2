/**
 * Prima schermata dell'app «Fisica dello stato solido»:
 * presentazione scorrevole in stile Apple-scrollytelling con:
 * 1. Barra superiore fissa con pulsante «Avvia il simulatore» sempre accessibile;
 * 2. Hero a pieno schermo con lavagna animata live e CTA primario;
 * 3. Excursus scorrevole sui 7 capitoli nell'ordine del percorso (Cristallografia →
 *    Reticolo reciproco → Modelli di trasporto → Teorema di Bloch → Teoria delle
 *    bande → Semiconduttori → Fononi) con stage grafico sticky guidato dallo scroll;
 * 4. Chiusura con CTA finale e colophon editoriale «Un progetto a cura di…».
 */
import { useCallback, useEffect, useMemo, useRef, useState, type JSX } from 'react'
import { SECTIONS } from '../../sections/registry'
import { shellStrings } from '../../strings'
import { useReducedMotion } from '../../ui/motion'
import { Tex } from '../../ui/tex'
import { homeStrings } from '../strings'
import { LandingHeroCanvas } from './LandingHeroCanvas'
import { LandingPhysicsStage } from './LandingPhysicsStage'
import { LANDING_CHAPTERS, PROJECT_AUTHORS, landingStrings } from './landingStrings'
import './landing.css'

interface LandingScreenProps {
  readonly onLaunchSimulator: () => void
  readonly onSelectSection: (sectionId: string) => void
}

export function LandingScreen({
  onLaunchSimulator,
  onSelectSection
}: LandingScreenProps): JSX.Element {
  const reducedMotion = useReducedMotion()
  const scrollerRef = useRef<HTMLDivElement | null>(null)
  const excursusRef = useRef<HTMLElement | null>(null)
  const creditsRef = useRef<HTMLElement | null>(null)
  const beatRefs = useRef<Array<HTMLElement | null>>([])
  const scrollAnimRef = useRef<number>(0)

  const [activeIndex, setActiveIndex] = useState(0)
  const [chapterProgress, setChapterProgress] = useState(0.35)
  const [pageProgress, setPageProgress] = useState(0)
  const [scrolledPastHero, setScrolledPastHero] = useState(false)

  // Mappa reale delle sezioni dal registro per ciascun capitolo
  const chapterMeta = useMemo(() => {
    const map = new Map<string, { readonly titles: string[]; readonly firstId: string | null }>()
    for (const beat of LANDING_CHAPTERS) {
      const list = SECTIONS.filter((s) => s.chapterId === beat.id && s.component !== null)
      map.set(beat.id, {
        titles: list.map((s) => s.title),
        firstId: list[0]?.id ?? null
      })
    }
    return map
  }, [])

  const activeChaptersCount = useMemo(() => {
    let n = 0
    for (const beat of LANDING_CHAPTERS) {
      if ((chapterMeta.get(beat.id)?.titles.length ?? 0) > 0) n++
    }
    return n
  }, [chapterMeta])

  const totalReadySections = useMemo(() => {
    let n = 0
    for (const beat of LANDING_CHAPTERS) {
      n += chapterMeta.get(beat.id)?.titles.length ?? 0
    }
    return n
  }, [chapterMeta])

  // Calcolo passivo del capitolo attivo e del progresso locale allo scorrimento
  const syncFromScroll = useCallback(() => {
    const scroller = scrollerRef.current
    if (!scroller) return
    const scRect = scroller.getBoundingClientRect()
    const focusY = scRect.top + scRect.height * 0.46
    const maxScroll = Math.max(1, scroller.scrollHeight - scroller.clientHeight)

    setPageProgress(Math.max(0, Math.min(1, scroller.scrollTop / maxScroll)))
    setScrolledPastHero(scroller.scrollTop > scRect.height * 0.55)

    let bestIdx = 0
    let bestDist = Infinity
    let localP = 0.35

    for (let i = 0; i < LANDING_CHAPTERS.length; i++) {
      const el = beatRefs.current[i]
      if (!el) continue
      const r = el.getBoundingClientRect()
      if (focusY >= r.top && focusY <= r.bottom) {
        bestIdx = i
        localP = Math.max(0, Math.min(1, (focusY - r.top) / Math.max(1, r.height)))
        bestDist = 0
        break
      }
      const center = (r.top + r.bottom) * 0.5
      const dist = Math.abs(focusY - center)
      if (dist < bestDist) {
        bestDist = dist
        bestIdx = i
        localP = focusY < r.top ? 0 : 1
      }
    }

    setActiveIndex(bestIdx)
    setChapterProgress(localP)
  }, [])

  const cancelScrollAnim = useCallback(() => {
    if (scrollAnimRef.current) {
      cancelAnimationFrame(scrollAnimRef.current)
      scrollAnimRef.current = 0
    }
  }, [])

  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return
    let raf = 0
    const onScroll = (): void => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        syncFromScroll()
      })
    }
    scroller.addEventListener('scroll', onScroll, { passive: true })
    scroller.addEventListener('wheel', cancelScrollAnim, { passive: true })
    scroller.addEventListener('pointerdown', cancelScrollAnim, { passive: true })
    scroller.addEventListener('touchstart', cancelScrollAnim, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    syncFromScroll()
    return () => {
      scroller.removeEventListener('scroll', onScroll)
      scroller.removeEventListener('wheel', cancelScrollAnim)
      scroller.removeEventListener('pointerdown', cancelScrollAnim)
      scroller.removeEventListener('touchstart', cancelScrollAnim)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
      cancelScrollAnim()
    }
  }, [syncFromScroll, cancelScrollAnim])

  const smoothScrollToTop = useCallback(
    (targetTop: number, durationMs = 760): void => {
      const scroller = scrollerRef.current
      if (!scroller) return
      const clamped = Math.max(0, Math.min(scroller.scrollHeight - scroller.clientHeight, targetTop))
      cancelScrollAnim()
      if (reducedMotion || durationMs <= 0) {
        scroller.scrollTop = clamped
        return
      }
      const startTop = scroller.scrollTop
      const delta = clamped - startTop
      if (Math.abs(delta) < 1) return
      const t0 = performance.now()
      const easeInOutCubic = (x: number): number =>
        x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
      const tick = (now: number): void => {
        const u = Math.min(1, (now - t0) / durationMs)
        scroller.scrollTop = startTop + delta * easeInOutCubic(u)
        if (u < 1) {
          scrollAnimRef.current = requestAnimationFrame(tick)
        } else {
          scrollAnimRef.current = 0
        }
      }
      scrollAnimRef.current = requestAnimationFrame(tick)
    },
    [reducedMotion, cancelScrollAnim]
  )

  const scrollToElement = (el: HTMLElement | null, block: ScrollLogicalPosition = 'start'): void => {
    const scroller = scrollerRef.current
    if (!el || !scroller) return
    const scRect = scroller.getBoundingClientRect()
    const elRect = el.getBoundingClientRect()
    let target = scroller.scrollTop + (elRect.top - scRect.top)
    if (block === 'center') {
      target -= (scRect.height - elRect.height) * 0.5
    } else {
      target -= 56
    }
    smoothScrollToTop(target, 780)
  }

  const jumpToBeat = (index: number): void => {
    setActiveIndex(index)
    scrollToElement(beatRefs.current[index], 'center')
  }

  const activeBeat = LANDING_CHAPTERS[activeIndex] ?? LANDING_CHAPTERS[0]

  return (
    <div ref={scrollerRef} className="landing-screen">
      {/* Barra superiore fissa: titolo + navigazione rapida + «Avvia il simulatore» */}
      <header className={`landing-nav ${scrolledPastHero ? 'is-scrolled' : ''}`}>
        <div className="landing-nav-inner">
          <button
            type="button"
            className="landing-brand"
            onClick={() => smoothScrollToTop(0, 760)}
          >
            <span className="landing-brand-dots" aria-hidden="true">
              <span className="dot-a" />
              <span className="dot-psi" />
              <span className="dot-e" />
            </span>
            <span className="landing-brand-name">{shellStrings.appName}</span>
          </button>

          <nav className="landing-nav-links" aria-label="Navigazione presentazione">
            <button
              type="button"
              className="landing-nav-link"
              onClick={() => scrollToElement(excursusRef.current, 'start')}
            >
              {landingStrings.navPathLink}
            </button>
            <button
              type="button"
              className="landing-nav-link"
              onClick={() => scrollToElement(creditsRef.current, 'start')}
            >
              {landingStrings.navAuthorsLink}
            </button>
            {scrolledPastHero && (
              <span className="landing-nav-chapter num" data-q={activeBeat.accentQuantity}>
                <span className="landing-nav-chapter-idx">{activeBeat.indexLabel}</span>
                <span>{activeBeat.title}</span>
              </span>
            )}
          </nav>

          <button type="button" className="landing-btn landing-btn-primary landing-btn-sm" onClick={onLaunchSimulator}>
            <span>{landingStrings.launchCta}</span>
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path
                d="M2.5 7H11.5M11.5 7L7.75 3.25M11.5 7L7.75 10.75"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
        <div className="landing-nav-progress" aria-hidden="true">
          <div className="landing-nav-progress-fill" style={{ transform: `scaleX(${pageProgress})` }} />
        </div>
      </header>

      <main className="landing-main">
        {/* 1. HERO A PIENO SCHERMO */}
        <section className="landing-hero" aria-labelledby="landing-hero-title">
          <div className="landing-wrap landing-hero-grid">
            <div className="landing-hero-copy">
              <p className="landing-eyebrow">{landingStrings.eyebrow}</p>
              <h1 id="landing-hero-title" className="landing-hero-title">
                {shellStrings.appName}
              </h1>
              <p className="landing-hero-lead">{landingStrings.heroLead}</p>

              <div className="landing-hero-facts num">
                <span>{homeStrings.statsChapters(activeChaptersCount)}</span>
                <span className="landing-facts-sep" aria-hidden="true">
                  ·
                </span>
                <span>{homeStrings.statsSections(totalReadySections)}</span>
                <span className="landing-facts-sep" aria-hidden="true">
                  ·
                </span>
                <span>7 capitoli del corso</span>
              </div>

              <div className="landing-hero-actions">
                <button type="button" className="landing-btn landing-btn-primary" onClick={onLaunchSimulator}>
                  <span>{landingStrings.launchCta}</span>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <path
                      d="M2.5 7H11.5M11.5 7L7.75 3.25M11.5 7L7.75 10.75"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  className="landing-btn landing-btn-ghost"
                  onClick={() => scrollToElement(excursusRef.current, 'start')}
                >
                  <span>{landingStrings.exploreCta}</span>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <path
                      d="M7 2.5V11.5M7 11.5L3.5 8M7 11.5L10.5 8"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>

            <div className="landing-hero-visual">
              <div className="landing-board-frame">
                <div className="landing-board-bar">
                  <span className="landing-board-status">
                    <span className="landing-live-dot" aria-hidden="true" />
                    LAVAGNA ANIMATA
                  </span>
                  <span className="landing-board-legend" aria-hidden="true">
                    <span data-q="a">a</span>
                    <span data-q="k">k</span>
                    <span data-q="E">E</span>
                    <span data-q="psi">ψ</span>
                    <span data-q="VG">
                      V<sub>G</sub>
                    </span>
                  </span>
                </div>
                <div className="landing-hero-canvas-wrap">
                  <LandingHeroCanvas />
                </div>
              </div>
            </div>
          </div>

          <div className="landing-scroll-cue" aria-hidden="true">
            <span>{landingStrings.scrollCue}</span>
            <span className="landing-scroll-line" />
          </div>
        </section>

        {/* 2. EXCURSUS SCORREVOLE PINNED-CHAPTERS (7 CAPITOLI NEL NUOVO ORDINE) */}
        <section
          ref={excursusRef}
          className="landing-excursus"
          aria-labelledby="landing-excursus-title"
        >
          <div className="landing-wrap">
            <div className="landing-section-head">
              <p className="landing-eyebrow">{landingStrings.excursusEyebrow}</p>
              <h2 id="landing-excursus-title" className="landing-section-title">
                {landingStrings.excursusHeading}
              </h2>
            </div>

            <div className="landing-excursus-grid">
              {/* Colonna destra (sticky su desktop, prima su schermi stretti) */}
              <div className="landing-stage-col">
                <div className="landing-stage-card" data-q={activeBeat.accentQuantity}>
                  <div className="landing-stage-head">
                    <div className="landing-stage-title-row">
                      <span className="landing-stage-idx num">{activeBeat.indexLabel} / 07</span>
                      <span className="landing-stage-name">{activeBeat.title}</span>
                    </div>
                    <div className="landing-stage-rail" role="tablist" aria-label="Indice rapido dei capitoli">
                      {LANDING_CHAPTERS.map((ch, idx) => (
                        <button
                          key={ch.id}
                          type="button"
                          role="tab"
                          aria-selected={idx === activeIndex}
                          aria-label={`${ch.indexLabel} ${ch.title}`}
                          className={`landing-rail-btn num ${idx === activeIndex ? 'is-active' : ''}`}
                          data-q={ch.accentQuantity}
                          onClick={() => jumpToBeat(idx)}
                        >
                          {ch.indexLabel}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="landing-stage-progress" aria-hidden="true">
                    <div
                      className="landing-stage-progress-fill"
                      style={{ transform: `scaleX(${chapterProgress})` }}
                    />
                  </div>

                  <div className="landing-stage-canvas-wrap">
                    <LandingPhysicsStage
                      chapterId={activeBeat.id}
                      progress={chapterProgress}
                      reducedMotion={reducedMotion}
                    />
                  </div>

                  <div className="landing-stage-foot">
                    <div className="landing-stage-formula-wrap">
                      <span className="landing-stage-formula-label">{landingStrings.stageFormulaLabel}</span>
                      <div className="landing-stage-formula">
                        <Tex tex={activeBeat.formulaTex} />
                      </div>
                    </div>
                    <span className="landing-stage-caption">{activeBeat.stageCaption}</span>
                  </div>
                </div>
              </div>

              {/* Colonna sinistra: i 7 capitoli narrativi che scorrono */}
              <div className="landing-beats">
                {LANDING_CHAPTERS.map((beat, idx) => {
                  const meta = chapterMeta.get(beat.id)
                  const sectionTitles = meta?.titles ?? []
                  const firstId = meta?.firstId ?? null
                  const isActive = idx === activeIndex
                  return (
                    <div
                      key={beat.id}
                      ref={(el) => {
                        beatRefs.current[idx] = el
                      }}
                      className="landing-beat-slot"
                    >
                      <article
                        className={`landing-beat ${isActive ? 'is-active' : ''} ${beat.upcoming ? 'is-upcoming' : ''}`}
                        data-q={beat.accentQuantity}
                      >
                        <div className="landing-beat-meta">
                          <span className="landing-beat-index num">
                            <span className="landing-beat-tick" aria-hidden="true" />
                            {beat.indexLabel}
                          </span>
                          {beat.upcoming ? (
                            <span className="landing-beat-badge is-upcoming">{landingStrings.upcomingBadge}</span>
                          ) : (
                            <span className="landing-beat-badge">
                              {homeStrings.sectionsCountFor(sectionTitles.length)}
                            </span>
                          )}
                        </div>

                        <h3 className="landing-beat-title">{beat.title}</h3>
                        <p className="landing-beat-tagline">{beat.tagline}</p>
                        <p className="landing-beat-desc">{beat.description}</p>

                        {sectionTitles.length > 0 && (
                          <ul className="landing-beat-topics" aria-label={`Argomenti di ${beat.title}`}>
                            {sectionTitles.map((t) => (
                              <li key={t}>{t}</li>
                            ))}
                          </ul>
                        )}

                        <div className="landing-beat-foot">
                          <div className="landing-beat-formula" aria-hidden="true">
                            <Tex tex={beat.formulaTex} />
                          </div>
                          {firstId ? (
                            <button
                              type="button"
                              className="landing-beat-action"
                              onClick={() => onSelectSection(firstId)}
                            >
                              <span>{landingStrings.openChapterCta}</span>
                              <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                                <path
                                  d="M2.5 7H11.5M11.5 7L7.75 3.25M11.5 7L7.75 10.75"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </button>
                          ) : (
                            <span className="landing-beat-pending">{homeStrings.upcomingFooterNote}</span>
                          )}
                        </div>
                      </article>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 3. CHIUSURA + CREDITI EDITORIALI */}
        <section ref={creditsRef} className="landing-close" aria-labelledby="landing-close-title">
          <div className="landing-wrap">
            <div className="landing-close-panel">
              <div className="landing-close-copy">
                <p className="landing-eyebrow">{landingStrings.closeEyebrow}</p>
                <h2 id="landing-close-title" className="landing-close-title">
                  {landingStrings.closeHeading}
                </h2>
                <p className="landing-close-body">{landingStrings.closeBody}</p>
              </div>
              <div className="landing-close-cta">
                <button type="button" className="landing-btn landing-btn-primary landing-btn-lg" onClick={onLaunchSimulator}>
                  <span>{landingStrings.launchCta}</span>
                  <svg width="15" height="15" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <path
                      d="M2.5 7H11.5M11.5 7L7.75 3.25M11.5 7L7.75 10.75"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                <span className="landing-close-facts num">
                  {homeStrings.statsChapters(activeChaptersCount)} · {homeStrings.statsSections(totalReadySections)}
                </span>
              </div>
            </div>

            <footer className="landing-credits" aria-label={landingStrings.creditsEyebrow}>
              <div className="landing-credits-head">
                <span className="landing-eyebrow">{landingStrings.creditsEyebrow}</span>
                <span className="landing-credits-sub">{landingStrings.creditsSubline}</span>
              </div>
              <ul className="landing-authors-grid">
                {PROJECT_AUTHORS.map((author, idx) => (
                  <li key={author.fullName} className="landing-author-card">
                    <span className="landing-author-monogram num" aria-hidden="true">
                      {author.initials}
                    </span>
                    <div className="landing-author-info">
                      <span className="landing-author-name">{author.fullName}</span>
                      <span className="landing-author-idx num">0{idx + 1}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </footer>
          </div>
        </section>
      </main>
    </div>
  )
}
