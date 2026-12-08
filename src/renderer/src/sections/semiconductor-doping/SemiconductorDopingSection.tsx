/**
 * Sezione 2 — Drogaggio e modello idrogenoide
 * (slide Parte 2 §§8–13, §§26–38; Grosso–Parravicini Cap. 13).
 */
import { useMemo, type JSX, type PointerEvent } from 'react'
import { ParamSlider, Panel, PresetMenu, ToolToggle } from '../../ui/controls'
import { formatNumber } from '../../ui/format'
import { FOLLOW, GLIDE, useTweened } from '../../ui/motion'
import { SceneView, SectionLayout } from '../../ui/shell'
import { RichText, Tex } from '../../ui/tex'
import { isQuantityId, type QuantityId } from '../../ui/theme'
import { ChartLegend, type LegendEntry } from '../../viz/ChartLegend'
import { LiveFormula } from '../../viz/LiveFormula'
import { EnvelopeOrbitView } from './EnvelopeOrbitView'
import {
  effectiveRadiusFormula,
  envelopeEquationFormula,
  mainBindingFormula,
  RADIAL_PROB_FORMULA
} from './formulas'
import { ImpurityLevelsView } from './ImpurityLevelsView'
import { PARAMS, PRESETS } from './manifest'
import { useDopingModel, type DopingModel } from './model'
import { useSemiconductorDopingStore, type SemiconductorDopingState } from './store'
import { strings as s } from './strings'
import './semiconductor-doping.css'

const PRESET_OPTIONS = PRESETS.map((p) => ({
  id: p.id,
  label: s.presets.item(p.name, formatNumber(p.eg, 2), formatNumber(p.epsS, 1), formatNumber(p.a, 2))
}))

export function SemiconductorDopingSection(): JSX.Element {
  const st = useSemiconductorDopingStore()
  const shown = useTweened(st.params, st.transition === 'glide' ? GLIDE : FOLLOW)
  const model = useDopingModel(shown, st.kind, st.presetId)
  const setHighlight = st.setHighlight

  const sliderValues = st.transition === 'glide' ? shown : st.params
  const carrierQ: QuantityId = st.kind === 'donor' ? 'n' : 'p'

  const orbitLegend = useMemo<readonly LegendEntry[]>(() => {
    const entries: LegendEntry[] = [
      { id: 'lattice', keyKind: 'dot', color: 'var(--q-a)', label: <RichText text="passo $a$" /> },
      { id: 'env', keyKind: 'dashed', color: 'var(--q-psi)', label: <RichText text={s.scene.envelopeLabel} /> },
      { id: 'prob', keyKind: 'solid', color: 'var(--q-psi)', label: <RichText text={s.scene.probLabel} /> },
      {
        id: 'radius',
        keyKind: 'dotted',
        color: st.kind === 'donor' ? 'var(--q-n)' : 'var(--q-p)',
        label: <RichText text={st.kind === 'donor' ? '$a_d$' : '$a_a$'} />
      }
    ]
    if (st.tools.showHydrogenRef) {
      entries.push({ id: 'h0', keyKind: 'solid', color: 'var(--q-Ek)', label: s.scene.bohrLabel })
    }
    return entries
  }, [st.kind, st.tools.showHydrogenRef])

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
        pressed={st.tools.showHydrogenRef}
        onToggle={() => st.toggleTool('showHydrogenRef')}
        quantity="Ek"
        title={s.tools.hydrogenRefTitle}
      >
        {s.tools.hydrogenRef}
      </ToolToggle>
      <ToolToggle
        pressed={st.tools.showExperimental}
        onToggle={() => st.toggleTool('showExperimental')}
        quantity="E"
        title={s.tools.experimentalTitle}
      >
        {s.tools.experimental}
      </ToolToggle>
    </>
  )

  const params = (
    <div className="sc-doping-params">
      {PARAMS.map((spec) => {
        const isMass = spec.id === 'mRatio'
        const quantity: QuantityId = isMass ? (st.kind === 'donor' ? 'mstar' : 'mh') : spec.quantity
        const symbol = isMass ? (st.kind === 'donor' ? 'm_c^*/m_0' : 'm_h^*/m_0') : spec.symbol
        const label = isMass
          ? st.kind === 'donor'
            ? s.params.mRatioDonor
            : s.params.mRatioAcceptor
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
        tag={s.scene.orbitTag}
        hint={st.kind === 'donor' ? s.scene.orbitHintDonor : s.scene.orbitHintAcceptor}
      >
        <div className="sc-doping-canvas-wrap">
          <ChartLegend entries={orbitLegend} ariaLabel={s.scene.orbitTag} />
          <div className="sc-doping-canvas-box">
            <EnvelopeOrbitView
              model={model}
              a={shown.a}
              kind={st.kind}
              showHydrogenRef={st.tools.showHydrogenRef}
              highlight={st.highlight}
            />
          </div>
        </div>
      </SceneView>
      <SceneView tag={s.scene.levelsTag} hint={s.scene.levelsHint}>
        <ImpurityLevelsView
          model={model}
          eg={shown.eg}
          kind={st.kind}
          showExperimental={st.tools.showExperimental}
          highlight={st.highlight}
        />
      </SceneView>
    </>
  )

  const aside = (
    <>
      <Panel title={s.formula.title} className="formula-panel">
        <LiveFormula
          tex={mainBindingFormula(st.kind)}
          highlight={st.highlight}
          onHighlight={setHighlight}
          pulse={st.pulse}
          ariaLabel={s.formula.aria}
          className="formula-main"
        />
        <div className="formula-defs">
          <LiveFormula
            tex={effectiveRadiusFormula(st.kind)}
            display={false}
            highlight={st.highlight}
            onHighlight={setHighlight}
            pulse={st.pulse}
          />
          <LiveFormula
            tex={envelopeEquationFormula(st.kind)}
            display={false}
            highlight={st.highlight}
            onHighlight={setHighlight}
            pulse={st.pulse}
          />
          <LiveFormula
            tex={RADIAL_PROB_FORMULA}
            display={false}
            highlight={st.highlight}
            onHighlight={setHighlight}
            pulse={st.pulse}
          />
        </div>
        <DopingValues model={model} st={st} carrierQ={carrierQ} />
      </Panel>
      <DopingTheoryPanel onHighlight={setHighlight} />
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

function DopingValues({
  model,
  st,
  carrierQ
}: {
  readonly model: DopingModel
  readonly st: SemiconductorDopingState
  readonly carrierQ: QuantityId
}): JSX.Element {
  const v = s.values
  const imp = model.impurity
  const epsTex = st.kind === 'donor' ? '\\htmlData{q=n}{\\varepsilon_d}' : '\\htmlData{q=p}{\\varepsilon_a}'
  const radTex = st.kind === 'donor' ? '\\htmlData{q=n}{a_d}' : '\\htmlData{q=p}{a_a}'

  return (
    <dl
      className="values"
      onPointerOver={(e) => hoverTarget(e, st.setHighlight)}
      onPointerLeave={() => st.setHighlight(null)}
    >
      <dt>{v.binding}</dt>
      <dd className="num" data-q={carrierQ}>
        <Tex tex={epsTex} /> = {formatNumber(imp.bindingMev, 1)} meV
      </dd>

      <dt>{v.level}</dt>
      <dd className="num">
        {formatNumber(imp.levelEv, 3)} eV <span className="sub">({st.kind === 'donor' ? v.donorLabel : v.acceptorLabel})</span>
      </dd>

      <dt>{v.radius}</dt>
      <dd className="num" data-q={carrierQ}>
        <Tex tex={radTex} /> = {formatNumber(imp.radiusA, 1)} Å <span className="sub">({formatNumber(imp.radiusInBohr, 1)} a₀)</span>
      </dd>

      <dt>{v.latticeRatio}</dt>
      <dd className="num" data-q="a">
        {formatNumber(model.radiusOverLattice, 1)} × a
      </dd>

      <dt>{v.reduction}</dt>
      <dd className="num sub">
        ÷ {formatNumber(model.energyReductionFactor, 0)}
      </dd>

      <dt>{v.potentialAtA}</dt>
      <dd className="num sub">
        {formatNumber(model.potentialAtA * 1000, 0)} meV
      </dd>
    </dl>
  )
}

function DopingTheoryPanel({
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
