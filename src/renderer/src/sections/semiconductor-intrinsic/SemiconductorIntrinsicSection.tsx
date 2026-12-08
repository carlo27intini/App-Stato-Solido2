/**
 * Sezione 1 — Bande, Fermi–Dirac e posizione di μ
 * (slide Parte 1 §§1–30, Parte 2 §§1–2).
 *
 * Due viste collegate sullo stesso asse orizzontale dell'energia E:
 * 1. Densità degli stati g(E) con sovrapposta la distribuzione di Fermi–Dirac f(E, μ, T)
 *    e le aree di elettroni (CB) e lacune (VB), con μ trascinabile (slide 8–9).
 * 2. Bande paraboliche E(k) (o bilancio log₁₀ n, p vs μ).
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
import { BandsOrBalanceView } from './BandsOrBalanceView'
import { DosAndOccupancyView } from './DosAndOccupancyView'
import {
  CARRIER_FORMULAS,
  DOS_FORMULAS,
  FERMI_DIRAC_FORMULA,
  MASS_ACTION_FORMULA,
  MU_INTRINSIC_FORMULA
} from './formulas'
import { PARAMS, PRESETS } from './manifest'
import { useSemiconductorModel, type SemiconductorModel } from './model'
import { useSemiconductorIntrinsicStore, type SemiconductorIntrinsicState } from './store'
import { strings as s } from './strings'
import './semiconductor-intrinsic.css'

const PRESET_OPTIONS = PRESETS.map((p) => ({
  id: p.id,
  label: s.presets.item(p.name, formatNumber(p.eg, 2), formatNumber(p.me, 2), formatNumber(p.mh, 2))
}))

export function SemiconductorIntrinsicSection(): JSX.Element {
  const st = useSemiconductorIntrinsicStore()
  const shown = useTweened(st.params, st.transition === 'glide' ? GLIDE : FOLLOW)
  const model = useSemiconductorModel(shown, st.muFreeEv, st.muMode)
  const setHighlight = st.setHighlight

  const onPickMu = useCallback((muEv: number) => {
    useSemiconductorIntrinsicStore.getState().setMuFree(muEv)
  }, [])

  const onNudgeMu = useCallback((dir: number) => {
    useSemiconductorIntrinsicStore.getState().nudgeMu(dir)
  }, [])

  const sliderValues = st.transition === 'glide' ? shown : st.params

  const legendEntries = useMemo<readonly LegendEntry[]>(
    () => [
      { id: 'dos', keyKind: 'solid', color: 'var(--q-E)', label: <RichText text={s.scene.legendDos} /> },
      { id: 'fermi', keyKind: 'solid', color: 'var(--q-EF)', label: <RichText text={s.scene.legendFermi} /> },
      { id: 'elec', keyKind: 'dot', color: 'var(--q-n)', label: <RichText text={s.scene.legendElectrons} /> },
      { id: 'holes', keyKind: 'dot', color: 'var(--q-p)', label: <RichText text={s.scene.legendHoles} /> },
      {
        id: 'mu',
        keyKind: st.muMode === 'equilibrium' ? 'dashed' : 'solid',
        color: 'var(--q-EF)',
        label: <RichText text={s.scene.legendMu} />
      }
    ],
    [st.muMode]
  )

  const tools = (
    <>
      <ToolToggle
        pressed={st.muMode === 'free'}
        onToggle={st.toggleMuFree}
        quantity="EF"
        title={s.tools.muFreeTitle}
      >
        {s.tools.muFree}
      </ToolToggle>
      <ToolToggle
        pressed={st.tools.amplifyTails}
        onToggle={() => st.toggleTool('amplifyTails')}
        quantity="n"
        title={s.tools.amplifyTailsTitle}
      >
        {s.tools.amplifyTails}
      </ToolToggle>
      <ToolToggle
        pressed={st.tools.balanceView}
        onToggle={() => st.toggleTool('balanceView')}
        quantity="p"
        title={s.tools.balanceViewTitle}
      >
        {s.tools.balanceView}
      </ToolToggle>
    </>
  )

  const params = (
    <div className="sc-params">
      {PARAMS.map((spec) => (
        <ParamSlider
          key={spec.id}
          quantity={spec.quantity}
          symbol={spec.symbol}
          label={s.params[spec.id]}
          value={sliderValues[spec.id]}
          min={spec.min}
          max={spec.max}
          step={spec.step}
          unit={spec.unit}
          digits={spec.digits}
          active={st.highlight === spec.quantity}
          onChange={(v) => st.setParam(spec.id, v)}
          onHighlight={setHighlight}
        />
      ))}
      <div className="sc-quick-group" role="group" aria-label={s.quickMu.group}>
        <span>{s.quickMu.group}:</span>
        <button
          type="button"
          className="sc-quick-btn"
          aria-pressed={st.muMode === 'free' && Math.abs(st.muFreeEv) < 0.02}
          title={s.quickMu.evTitle}
          onClick={() => st.quickMu('ev')}
        >
          {s.quickMu.ev}
        </button>
        <button
          type="button"
          className="sc-quick-btn"
          aria-pressed={st.muMode === 'equilibrium'}
          title={s.quickMu.eqTitle}
          onClick={() => st.quickMu('eq')}
        >
          {s.quickMu.eq}
        </button>
        <button
          type="button"
          className="sc-quick-btn"
          aria-pressed={st.muMode === 'free' && Math.abs(st.muFreeEv - shown.eg) < 0.02}
          title={s.quickMu.ecTitle}
          onClick={() => st.quickMu('ec')}
        >
          {s.quickMu.ec}
        </button>
      </div>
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
      <SceneView tag={s.scene.dosTag} hint={s.scene.dosHint}>
        <div className="sc-canvas-wrap">
          <ChartLegend entries={legendEntries} ariaLabel={s.scene.dosTag} />
          <div className="sc-canvas-box">
            <DosAndOccupancyView
              model={model}
              eg={shown.eg}
              muMode={st.muMode}
              amplifyTails={st.tools.amplifyTails}
              highlight={st.highlight}
              onPickMu={onPickMu}
              onNudgeMu={onNudgeMu}
            />
          </div>
        </div>
      </SceneView>
      <SceneView
        tag={st.tools.balanceView ? s.scene.balanceTag : s.scene.bandsTag}
        hint={st.tools.balanceView ? s.scene.balanceHint : s.scene.bandsHint}
      >
        <BandsOrBalanceView
          model={model}
          eg={shown.eg}
          balanceView={st.tools.balanceView}
          muMode={st.muMode}
          highlight={st.highlight}
          onPickMu={onPickMu}
        />
      </SceneView>
    </>
  )

  const aside = (
    <>
      <Panel title={s.formula.title} className="formula-panel">
        <LiveFormula
          tex={FERMI_DIRAC_FORMULA}
          highlight={st.highlight}
          onHighlight={setHighlight}
          pulse={st.pulse}
          ariaLabel={s.formula.aria}
          className="formula-main"
        />
        <div className="formula-defs">
          {DOS_FORMULAS.map((tex) => (
            <LiveFormula
              key={tex}
              tex={tex}
              display={false}
              highlight={st.highlight}
              onHighlight={setHighlight}
              pulse={st.pulse}
            />
          ))}
          {CARRIER_FORMULAS.map((tex) => (
            <LiveFormula
              key={tex}
              tex={tex}
              display={false}
              highlight={st.highlight}
              onHighlight={setHighlight}
              pulse={st.pulse}
            />
          ))}
          <LiveFormula
            tex={MASS_ACTION_FORMULA}
            display={false}
            highlight={st.highlight}
            onHighlight={setHighlight}
            pulse={st.pulse}
          />
          <LiveFormula
            tex={MU_INTRINSIC_FORMULA}
            display={false}
            highlight={st.highlight}
            onHighlight={setHighlight}
            pulse={st.pulse}
          />
        </div>
        <SemiconductorValues model={model} st={st} />
      </Panel>
      <TheoryPanel onHighlight={setHighlight} />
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

function SemiconductorValues({
  model,
  st
}: {
  readonly model: SemiconductorModel
  readonly st: SemiconductorIntrinsicState
}): JSX.Element {
  const v = s.values
  const sum = model.summary
  const chargeText =
    sum.chargeSign === 'neutral'
      ? v.chargeNeutral
      : sum.chargeSign === 'positive'
        ? v.chargePositive
        : v.chargeNegative

  return (
    <>
      <dl
        className="values"
        onPointerOver={(e) => hoverTarget(e, st.setHighlight)}
        onPointerLeave={() => st.setHighlight(null)}
      >
        <dt>{v.muPosition}</dt>
        <dd>
          <span className="num" data-q="EF">
            <Tex tex="\htmlData{q=EF}{\mu}" /> = {formatNumber(sum.muEv, 3)} eV
          </span>
          {st.muMode === 'equilibrium' && <span className="sub"> · {v.muEqNote}</span>}
        </dd>

        <dt>{v.carriers}</dt>
        <dd>
          <span className="num" data-q="n">
            <Tex tex="\htmlData{q=n}{n}" /> = {formatScientific(sum.nCm3, 2)} cm⁻³
          </span>
          <br />
          <span className="num" data-q="p">
            <Tex tex="\htmlData{q=p}{p}" /> = {formatScientific(sum.pCm3, 2)} cm⁻³
          </span>
        </dd>

        <dt>{v.intrinsic}</dt>
        <dd className="num">
          {formatScientific(sum.niCm3, 2)} cm⁻³
        </dd>

        <dt>{v.neff}</dt>
        <dd className="num sub">
          N_C = {formatScientific(sum.nCcm3, 2)} · N_V = {formatScientific(sum.nVcm3, 2)} cm⁻³
        </dd>

        <dt>{v.chargeBalance}</dt>
        <dd>
          <span className="sc-charge-badge">
            <span className="sc-charge-dot" data-charge={sum.chargeSign} aria-hidden="true" />
            <span>{chargeText}</span>
          </span>
        </dd>
      </dl>
      {sum.nearEdgeWarning && <p className="sc-warning">{v.boltzmannWarning}</p>}
    </>
  )
}

function TheoryPanel({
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
