/**
 * Sezione 3 — Regimi in temperatura e legge di azione di massa
 * (slide Parte 2 §§13–20; Fig. 7.7, Fig. 13.8, Si:P 10¹⁵ cm⁻³).
 */
import { useCallback, useMemo, type JSX, type PointerEvent } from 'react'
import { ParamSlider, Panel, PresetMenu, ToolToggle } from '../../ui/controls'
import { formatNumber } from '../../ui/format'
import { FOLLOW, GLIDE, useTweened } from '../../ui/motion'
import { SceneView, SectionLayout } from '../../ui/shell'
import { RichText, Tex } from '../../ui/tex'
import { isQuantityId, type QuantityId } from '../../ui/theme'
import { ChartLegend, type LegendEntry } from '../../viz/ChartLegend'
import { LiveFormula } from '../../viz/LiveFormula'
import { formatScientific } from '../transport-common/ui'
import { ChemicalPotentialTrackView } from './ChemicalPotentialTrackView'
import {
  freezeOutSlopeFormula,
  ionizationFormula,
  MASS_ACTION_DOPED,
  NEUTRALITY_FORMULA
} from './formulas'
import { PARAMS, PRESETS } from './manifest'
import { useRegimesModel, type RegimesModel } from './model'
import { RegimesArrheniusView } from './RegimesArrheniusView'
import { useSemiconductorRegimesStore, type SemiconductorRegimesState } from './store'
import { strings as s } from './strings'
import './semiconductor-regimes.css'

const PRESET_OPTIONS = PRESETS.map((p) => ({
  id: p.id,
  label: s.presets.item(p.name, formatNumber(p.eg, 2), formatNumber(p.epsIonMev, 1))
}))

export function SemiconductorRegimesSection(): JSX.Element {
  const st = useSemiconductorRegimesStore()
  const shown = useTweened(st.params, st.transition === 'glide' ? GLIDE : FOLLOW)
  const model = useRegimesModel(shown, st.kind, st.me, st.mh)
  const setHighlight = st.setHighlight

  const onPickTempK = useCallback((t: number) => {
    useSemiconductorRegimesStore.getState().setTempK(t)
  }, [])

  const sliderValues = st.transition === 'glide' ? shown : st.params

  const legendEntries = useMemo<readonly LegendEntry[]>(
    () => [
      { id: 'n', keyKind: 'solid', color: 'var(--q-n)', label: <RichText text={s.scene.legendN} /> },
      { id: 'p', keyKind: 'solid', color: 'var(--q-p)', label: <RichText text={s.scene.legendP} /> },
      { id: 'ni', keyKind: 'dashed', color: 'var(--q-Ek)', label: <RichText text={s.scene.legendNi} /> },
      { id: 'mu', keyKind: 'solid', color: 'var(--q-EF)', label: <RichText text={s.scene.legendMu} /> },
      { id: 'imp', keyKind: 'dashed', color: 'var(--q-Ei)', label: s.scene.legendImpurity }
    ],
    []
  )

  const tools = (
    <>
      <ToolToggle
        pressed={st.kind === 'donor'}
        onToggle={() => st.setKind('donor')}
        quantity="n"
        title={s.tools.donorTitle}
      >
        {s.tools.donor}
      </ToolToggle>
      <ToolToggle
        pressed={st.kind === 'acceptor'}
        onToggle={() => st.setKind('acceptor')}
        quantity="p"
        title={s.tools.acceptorTitle}
      >
        {s.tools.acceptor}
      </ToolToggle>
      <ToolToggle
        pressed={st.linearScale}
        onToggle={st.toggleLinearScale}
        quantity="T"
        title={s.tools.linearScaleTitle}
      >
        {s.tools.linearScale}
      </ToolToggle>
    </>
  )

  const params = (
    <div className="sc-reg-params">
      {PARAMS.map((spec) => {
        const isDop = spec.id === 'logDop'
        const isIon = spec.id === 'epsIonMev'
        const quantity: QuantityId = isDop ? (st.kind === 'donor' ? 'n' : 'p') : spec.quantity
        const symbol = isDop
          ? st.kind === 'donor'
            ? '\\log_{10} N_D'
            : '\\log_{10} N_A'
          : isIon
            ? st.kind === 'donor'
              ? '\\varepsilon_d'
              : '\\varepsilon_a'
            : spec.symbol
        const label = isDop
          ? st.kind === 'donor'
            ? s.params.logDopDonor
            : s.params.logDopAcceptor
          : isIon
            ? st.kind === 'donor'
              ? s.params.epsIonDonor
              : s.params.epsIonAcceptor
            : s.params[spec.id]
        return (
          <ParamSlider
            key={spec.id}
            quantity={quantity}
            symbol={symbol}
            label={label}
            value={sliderValues[spec.id]}
            min={spec.min}
            max={spec.max}
            step={spec.step}
            unit={spec.unit}
            digits={spec.digits}
            active={st.highlight === quantity}
            onChange={(v) => st.setParam(spec.id, v)}
            onHighlight={setHighlight}
          />
        )
      })}
      <PresetMenu
        label={s.presets.label}
        freeLabel={s.presets.free}
        options={PRESET_OPTIONS}
        value={st.presetId}
        onSelect={st.applyPreset}
        note={s.presets.note}
      />
    </div>
  )

  const scene = (
    <>
      <SceneView
        tag={st.linearScale ? s.scene.linearTag : s.scene.arrheniusTag}
        hint={st.linearScale ? s.scene.linearHint : s.scene.arrheniusHint}
      >
        <div className="sc-reg-canvas-wrap">
          <ChartLegend entries={legendEntries} ariaLabel={s.scene.arrheniusTag} />
          <div className="sc-reg-canvas-box">
            <RegimesArrheniusView
              model={model}
              tempK={shown.tempK}
              kind={st.kind}
              linearScale={st.linearScale}
              highlight={st.highlight}
              onPickTempK={onPickTempK}
            />
          </div>
        </div>
      </SceneView>
      <SceneView tag={s.scene.muTag} hint={s.scene.muHint}>
        <ChemicalPotentialTrackView
          model={model}
          tempK={shown.tempK}
          eg={shown.eg}
          epsIonMev={shown.epsIonMev}
          kind={st.kind}
          linearScale={st.linearScale}
          highlight={st.highlight}
          onPickTempK={onPickTempK}
        />
      </SceneView>
    </>
  )

  const aside = (
    <>
      <Panel title={s.formula.title} className="formula-panel">
        <LiveFormula
          tex={NEUTRALITY_FORMULA}
          highlight={st.highlight}
          onHighlight={setHighlight}
          pulse={st.pulse}
          ariaLabel={s.formula.aria}
          className="formula-main"
        />
        <div className="formula-defs">
          <LiveFormula
            tex={ionizationFormula(st.kind)}
            display={false}
            highlight={st.highlight}
            onHighlight={setHighlight}
            pulse={st.pulse}
          />
          <LiveFormula
            tex={MASS_ACTION_DOPED}
            display={false}
            highlight={st.highlight}
            onHighlight={setHighlight}
            pulse={st.pulse}
          />
          <LiveFormula
            tex={freezeOutSlopeFormula(st.kind)}
            display={false}
            highlight={st.highlight}
            onHighlight={setHighlight}
            pulse={st.pulse}
          />
        </div>
        <RegimesValues model={model} st={st} />
      </Panel>
      <RegimesTheoryPanel onHighlight={setHighlight} />
    </>
  )

  return (
    <SectionLayout
      chapterTitle={s.chapter}
      sectionTitle={s.title}
      toolsLabel={s.toolsLabel}
      tools={tools}
      scene={scene}
      params={params}
      aside={aside}
      asideLabel={s.asideLabel}
    />
  )
}

function hoverTarget(e: PointerEvent, setHighlight: (q: QuantityId | null) => void): void {
  const term = (e.target as Element).closest?.('[data-q]')
  const q = term?.getAttribute('data-q')
  setHighlight(isQuantityId(q) ? q : null)
}

function RegimesValues({
  model,
  st
}: {
  readonly model: RegimesModel
  readonly st: SemiconductorRegimesState
}): JSX.Element {
  const v = s.values
  const cur = model.current
  const isDonor = st.kind === 'donor'
  const majVal = isDonor ? cur.nCm3 : cur.pCm3
  const minVal = isDonor ? cur.pCm3 : cur.nCm3
  const ionPct = isDonor
    ? (cur.ndPlusCm3 / Math.max(1, model.ndCm3)) * 100
    : (cur.naMinusCm3 / Math.max(1, model.naCm3)) * 100

  return (
    <dl
      className="values"
      onPointerOver={(e) => hoverTarget(e, st.setHighlight)}
      onPointerLeave={() => st.setHighlight(null)}
    >
      <dt>{v.regime}</dt>
      <dd>
        <span className="sc-regime-pill" data-regime={cur.regime}>
          {v.regimes[cur.regime]}
        </span>
      </dd>

      <dt>{v.mu}</dt>
      <dd className="num" data-q="EF">
        <Tex tex="\htmlData{q=EF}{\mu}" /> = {formatNumber(cur.muEv, 3)} eV
      </dd>

      <dt>{v.majority}</dt>
      <dd className="num" data-q={isDonor ? 'n' : 'p'}>
        {isDonor ? 'n' : 'p'} = {formatScientific(majVal, 2)} cm⁻³
      </dd>

      <dt>{v.minority}</dt>
      <dd className="num" data-q={isDonor ? 'p' : 'n'}>
        {isDonor ? 'p' : 'n'} = {formatScientific(minVal, 2)} cm⁻³
      </dd>

      <dt>{v.ionization}</dt>
      <dd className="num sub">
        {formatNumber(ionPct, 1)}%
      </dd>

      <dt>{v.intrinsicVal}</dt>
      <dd className="num sub">
        {formatScientific(cur.niCm3, 2)} cm⁻³
      </dd>
    </dl>
  )
}

function RegimesTheoryPanel({
  onHighlight
}: {
  readonly onHighlight: (q: QuantityId | null) => void
}): JSX.Element {
  return (
    <Panel title={s.theory.title} className="theory">
      <div onPointerOver={(e) => hoverTarget(e, onHighlight)} onPointerLeave={() => onHighlight(null)}>
        {s.theory.blocks.map((block) => (
          <div key={block.heading}>
            <h3>
              <RichText text={block.heading} />
            </h3>
            {block.paragraphs.map((p, i) => (
              <p key={i}>
                <RichText text={p} />
              </p>
            ))}
          </div>
        ))}
        <details className="panel-details">
          <summary>{s.theory.details.title}</summary>
          {s.theory.details.blocks.map((block) => (
            <div key={block.heading}>
              <h3>
                <RichText text={block.heading} />
              </h3>
              {block.paragraphs.map((p, i) => (
                <p key={i}>
                  <RichText text={p} />
                </p>
              ))}
            </div>
          ))}
        </details>
        <p className="foot">
          <RichText text={s.theory.foot} />
        </p>
      </div>
    </Panel>
  )
}
