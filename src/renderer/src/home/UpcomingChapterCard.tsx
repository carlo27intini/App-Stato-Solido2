/**
 * Riquadro per i capitoli bloccati «in arrivo» (oggi: Semiconduttori).
 *
 * Mantiene identica geometria e allineamento interno delle card attive
 * (meta-bar, titolo a piena larghezza, canvas alla stessa altezza, footer con
 * formula attenuata), ma non è cliccabile e non reagisce al passaggio.
 */
import type { JSX } from 'react'
import { Tex } from '../ui/tex'
import { homeStrings } from './strings'
import { UpcomingSketchCanvas, type UpcomingSketchKind } from './UpcomingSketchCanvas'

interface UpcomingChapterCardProps {
  readonly id: string
  readonly indexLabel: string
  readonly title: string
  readonly formulaTex: string
  readonly sketchKind: UpcomingSketchKind
}

export function UpcomingChapterCard({
  indexLabel,
  title,
  formulaTex,
  sketchKind
}: UpcomingChapterCardProps): JSX.Element {
  return (
    <article
      role="region"
      tabIndex={0}
      className="chapter-card is-upcoming"
      aria-disabled="true"
      aria-label={homeStrings.upcomingAriaLabel(title)}
    >
      <div className="card-meta">
        <span className="card-index num">
          <span className="card-accent-tick" aria-hidden="true" />
          {indexLabel}
        </span>
        <span className="card-badge is-upcoming-badge">{homeStrings.upcomingBadge}</span>
      </div>

      <h2 className="card-title">{title}</h2>

      <div className="card-stage">
        <div className="card-canvas-wrap">
          <UpcomingSketchCanvas kind={sketchKind} />
        </div>

        <div className="card-footer">
          <div className="card-formula" aria-hidden="true">
            <Tex tex={formulaTex} />
          </div>
          <span className="card-upcoming-note">{homeStrings.upcomingFooterNote}</span>
        </div>
      </div>
    </article>
  )
}
