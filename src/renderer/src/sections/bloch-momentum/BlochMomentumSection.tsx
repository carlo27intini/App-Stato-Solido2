/**
 * Sezione «Quasi-impulso, k + G e velocità» (dispensa Parte 3, r. 649–705 e r. 769–896):
 * Vista 1 — «Due nomi, uno stato» (ψ ferma, onda e^{i(k+mG)x}, u_{k+mG}, pesi |c_G|², strumento «p̂ψ»);
 * Vista 2 — «Bande nello schema periodico» (5 zone [−5π/a, 5π/a], freccia mG, sonda v, «Elettrone libero»).
 */
import { useCallback, type JSX, type PointerEvent } from 'react'
import { ParamSlider, Panel, PresetMenu, Stepper, ToolToggle } from '../../ui/controls'
import { formatNumber } from '../../ui/format'
import { GuidePanel } from '../../ui/GuidePanel'
import { easeInOutCubic, FOLLOW, GLIDE, useTweened, type Transition } from '../../ui/motion'
import { SceneView, SectionLayout } from '../../ui/shell'
import { RichText, Tex } from '../../ui/tex'
import { isQuantityId, type QuantityId } from '../../ui/theme'
import { LiveFormula } from '../../viz/LiveFormula'
import { DEFINITIONS, MAIN_FORMULA } from './formulas'
import { LabelTransformView } from './LabelTransformView'
import { NUMERICS, PARAMS, PRESETS } from './manifest'
import { useBlochMomentumModel, type BlochMomentumModel } from './model'
import { PeriodicBandPlot } from './PeriodicBandPlot'
import { useBlochMomentumStore, type BlochMomentumState } from './store'
import { strings as s } from './strings'
import './blochMomentum.css'

const PRESET_OPTIONS = PRESETS.map((p) => ({
  id: p.id,
  label: s.presets.items[p.id] ?? p.id
}))

const M_TWEEN: Transition = { duration: 420, easing: easeInOutCubic }

function hoverQuantity(e: PointerEvent, setHighlight: (q: QuantityId | null) => void): void {
  const term = (e.target as Element).closest?.('[data-q]')
  const q = term?.getAttribute('data-q')
  setHighlight(isQuantityId(q) ? q : null)
}

function degeneratePair(kFrac: number, band: number): string {
  if (Math.abs(kFrac) < 1e-9) {
    return band <= 2 ? 'e^{iGx}\\ \\text{ed}\\ e^{-iGx}' : 'e^{2iGx}\\ \\text{ed}\\ e^{-2iGx}'
  }
  return band <= 1 ? 'e^{i\\pi x/a}\\ \\text{ed}\\ e^{-i\\pi x/a}' : 'e^{3i\\pi x/a}\\ \\text{ed}\\ e^{-3i\\pi x/a}'
}

export function BlochMomentumSection(): JSX.Element {
  const st = useBlochMomentumStore()
  const shown = useTweened(st.params, st.transition === 'glide' ? GLIDE : FOLLOW)
  const { m: mShown } = useTweened({ m: st.m }, M_TWEEN)
  const model = useBlochMomentumModel(shown, st.band, st.m, mShown)

  const setHighlight = st.setHighlight
  const onPickPeriodic = useCallback(
    (kFrac: number, band: number, m: number) =>
      useBlochMomentumStore.getState().selectOnPeriodicPlot(kFrac, band, m),
    []
  )
  const onNudge = useCallback((dk: number, dBand: number) => useBlochMomentumStore.getState().nudge(dk, dBand), [])
  const onPickM = useCallback((m: number) => useBlochMomentumStore.getState().setM(m), [])

  const sliderValues = st.transition === 'glide' ? shown : st.params

  const tools = (
    <>
      <ToolToggle
        pressed={st.tools.momentum}
        onToggle={() => st.toggleTool('momentum')}
        quantity="psi"
        title={s.tools.momentumTitle}
      >
        {s.tools.momentum}
      </ToolToggle>
      <ToolToggle
        pressed={st.tools.freeElectron}
        onToggle={() => st.toggleTool('freeElectron')}
        quantity="Ek"
        title={s.tools.freeElectronTitle}
      >
        {s.tools.freeElectron}
      </ToolToggle>
    </>
  )

  const params = (
    <>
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

      <div
        className={'bloch-mom-stepper' + (st.highlight === 'E' ? ' is-active' : '')}
        data-q="E"
        onMouseEnter={() => setHighlight('E')}
        onMouseLeave={() => setHighlight(null)}
        onFocus={() => setHighlight('E')}
        onBlur={() => setHighlight(null)}
      >
        <Stepper
          label={s.steppers.band.label}
          value={st.band + 1}
          min={1}
          max={NUMERICS.bands}
          onChange={st.setBand}
          decreaseLabel={s.steppers.band.decrease}
          increaseLabel={s.steppers.band.increase}
        />
      </div>

      <div
        className={'bloch-mom-stepper' + (st.highlight === 'a' ? ' is-active' : '')}
        data-q="a"
        onMouseEnter={() => setHighlight('a')}
        onMouseLeave={() => setHighlight(null)}
        onFocus={() => setHighlight('a')}
        onBlur={() => setHighlight(null)}
      >
        <Stepper
          label={s.steppers.m.label}
          value={st.m}
          min={NUMERICS.minM}
          max={NUMERICS.maxM}
          onChange={st.setM}
          decreaseLabel={s.steppers.m.decrease}
          increaseLabel={s.steppers.m.increase}
        />
      </div>

      <PresetMenu
        label={s.presets.label}
        freeLabel={s.presets.free}
        options={PRESET_OPTIONS}
        value={st.presetId}
        onSelect={st.applyPreset}
      />
    </>
  )

  const infoContent = model.selection.isDegenerate ? (
    <span className="view-note">
      <RichText text={s.scene.noteDegenerate(degeneratePair(model.selection.kFrac, model.selection.band))} />
    </span>
  ) : st.tools.momentum ? (
    <span className="view-note">
      <RichText
        text={
          model.selection.isZeroPotential
            ? model.remainderIsZeroTarget
              ? s.scene.noteMomentumZero
              : s.scene.noteMomentumFreeOtherM
            : s.scene.noteMomentumNonZero
        }
      />
    </span>
  ) : (
    <span>{s.scene.realHintDefault}</span>
  )

  const scene = (
    <div className="bloch-mom-scene">
      <SceneView tag={s.scene.realTag}>
        <div className="bloch-mom-real-wrap">
          <LabelTransformView
            a={model.a}
            kFrac={model.selection.kFrac}
            m={model.selection.m}
            mShown={model.selection.mShown}
            cellGrid={model.cellGrid}
            psiRe={model.psiRe}
            psiIm={model.psiIm}
            planeWaveRe={model.planeWaveRe}
            planeWaveIm={model.planeWaveIm}
            uRe={model.uRe}
            uIm={model.uIm}
            uMaxAbs={model.uMaxAbs}
            weights={model.weights}
            top3WeightIndices={model.top3WeightIndices}
            showMomentum={st.tools.momentum}
            remainderRe={model.remainderRe}
            remainderIm={model.remainderIm}
            remainderScaleMax={model.remainderScaleMax}
            remainderIsZeroTarget={model.remainderIsZeroTarget}
            highlight={st.highlight}
            onPickM={onPickM}
          />
          <div
            className="bloch-mom-info"
            aria-live="polite"
            onPointerOver={(e) => hoverQuantity(e, setHighlight)}
            onPointerLeave={() => setHighlight(null)}
          >
            {infoContent}
          </div>
        </div>
      </SceneView>
      <SceneView tag={s.scene.bandsTag} hint={s.scene.bandsHint}>
        <PeriodicBandPlot
          zoneEdge={model.zoneEdge}
          G1={model.G1}
          bands={model.bands}
          eRange={model.eRange}
          k={model.selection.k}
          kFrac={model.selection.kFrac}
          band={model.selection.band}
          m={model.selection.m}
          mShown={model.selection.mShown}
          energy={model.selection.energy}
          velocity={model.selection.velocity}
          slope={model.selection.slope}
          showFreeElectron={st.tools.freeElectron}
          highlight={st.highlight}
          onPick={onPickPeriodic}
          onNudge={onNudge}
        />
      </SceneView>
    </div>
  )

  const aside = (
    <>
      <Panel title={s.formula.title} className="formula-panel">
        <LiveFormula
          tex={MAIN_FORMULA}
          highlight={st.highlight}
          onHighlight={setHighlight}
          pulse={st.pulse}
          ariaLabel={s.formula.aria}
          className="formula-main"
        />
        <div className="formula-defs bloch-mom-defs">
          <LiveFormula
            tex={DEFINITIONS}
            display={true}
            highlight={st.highlight}
            onHighlight={setHighlight}
            pulse={st.pulse}
          />
        </div>
        <Values model={model} st={st} onHighlight={setHighlight} />
      </Panel>
      <GuidePanel guide={s.guide} onHighlight={setHighlight} highlight={st.highlight} />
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

function Values({
  model,
  onHighlight
}: {
  model: BlochMomentumModel
  st: BlochMomentumState
  onHighlight: (q: QuantityId | null) => void
}): JSX.Element {
  const v = s.values
  const sel = model.selection
  const vScaled = sel.velocity / 1e5
  const vDisplay = Math.abs(vScaled) < 0.005 ? 0 : vScaled

  return (
    <dl
      className="values"
      onPointerOver={(e) => hoverQuantity(e, onHighlight)}
      onPointerLeave={() => onHighlight(null)}
    >
      <dt>{v.waveVector}</dt>
      <dd>
        <span className="nowrap">
          <Tex tex="\htmlData{q=k}{k}" /> = <Num value={sel.kFrac} digits={2} width={5} /> π/a
        </span>{' '}
        <span className="sub nowrap">
          (<Num value={sel.k} digits={3} /> Å⁻¹)
        </span>
      </dd>

      <dt>{v.shiftedLabel}</dt>
      <dd>
        <span className="nowrap">
          <Tex tex="\htmlData{q=k}{k}+\htmlData{q=a}{m}\htmlData{q=a}{G}" /> ={' '}
          <Num value={sel.kShiftedFrac} digits={2} width={5} /> π/a
        </span>{' '}
        <span className="sub nowrap">
          (<Num value={sel.kShifted} digits={3} /> Å⁻¹)
        </span>
      </dd>

      <dt>{v.energy}</dt>
      <dd>
        <span className="nowrap">
          <Tex tex="\htmlData{q=E}{E}" /> = <Num value={sel.energy} digits={2} width={5} /> eV
        </span>
        <span className="sub">
          {' · '}
          <span className="nowrap">{v.bandLabel(sel.band + 1)}</span>
          {sel.m !== 0 ? ` (${v.equalNote})` : ''}
        </span>
      </dd>

      <dt>{v.velocity}</dt>
      <dd>
        <span className="nowrap">
          <Tex tex="\htmlData{q=v}{v}" /> = <Num value={vDisplay} digits={2} width={5} /> {v.velocityUnit}
        </span>
        {sel.isZeroPotential && (
          <span className="bloch-mom-free-note">
            {v.freePlaneWaveNote(sel.dominantGMultiple, formatNumber(sel.dominantQ, 2))}
          </span>
        )}
      </dd>

      <dt>{v.remainderMax}</dt>
      <dd>
        <span className="nowrap">
          <Num value={model.remainderMaxTarget} digits={3} width={5} /> Å⁻¹
        </span>
        {model.remainderIsZeroTarget && <span className="sub"> · {v.remainderZeroHint}</span>}
      </dd>
    </dl>
  )
}

function Num({ value, digits = 2, width }: { value: number; digits?: number; width?: number }): JSX.Element {
  return (
    <span className="num value-num" style={width ? { minWidth: `${width}ch` } : undefined}>
      {formatNumber(value, digits)}
    </span>
  )
}
