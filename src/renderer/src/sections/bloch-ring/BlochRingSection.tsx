/**
 * Sezione «Anello di N atomi e k permessi» (dispensa Parte 3, r. 631–647, 707–766; fig. `anello`):
 * Vista 1 — «Anello» (N atomi, frecce di fase e^{ikja}, onda radiale Re ψ(x), «Fai il giro»);
 * Vista 2 — «k permessi» (bande 1–2 con N punti, asse −π/a…2π/a, ripiegamento e contatore).
 */
import { useCallback, type JSX, type PointerEvent } from 'react'
import { ParamSlider, Panel, Stepper, ToolToggle } from '../../ui/controls'
import { formatNumber } from '../../ui/format'
import { GuidePanel } from '../../ui/GuidePanel'
import { FOLLOW, GLIDE, useTweened } from '../../ui/motion'
import { SceneView, SectionLayout } from '../../ui/shell'
import { RichText, Tex } from '../../ui/tex'
import { isQuantityId, type QuantityId } from '../../ui/theme'
import { LiveFormula } from '../../viz/LiveFormula'
import { AllowedKPlot } from './AllowedKPlot'
import { DEFINITIONS, MAIN_FORMULA } from './formulas'
import { NUMERICS, PARAMS } from './manifest'
import { useBlochRingModel, type BlochRingModel } from './model'
import { RingView } from './RingView'
import { useBlochRingStore, type BlochRingState } from './store'
import { strings as s } from './strings'
import './blochRing.css'

function hoverQuantity(e: PointerEvent, setHighlight: (q: QuantityId | null) => void): void {
  const term = (e.target as Element).closest?.('[data-q]')
  const q = term?.getAttribute('data-q')
  setHighlight(isQuantityId(q) ? q : null)
}

export function BlochRingSection(): JSX.Element {
  const st = useBlochRingStore()
  const shown = useTweened(st.params, st.transition === 'glide' ? GLIDE : FOLLOW)
  const model = useBlochRingModel(st.nCells, st.s, st.band, shown, st.tools.freeK)

  const setHighlight = st.setHighlight
  const onPickAllowed = useCallback(
    (pickedS: number, pickedBand?: number) => useBlochRingStore.getState().selectAllowed(pickedS, pickedBand),
    []
  )
  const onPickContinuous = useCallback(
    (kFrac: number, pickedBand?: number) => useBlochRingStore.getState().selectContinuous(kFrac, pickedBand),
    []
  )

  const sliderValues = st.transition === 'glide' ? shown : st.params
  const aSpec = PARAMS[0]
  const vGSpec = PARAMS[1]
  const kSpec = PARAMS[2]

  const tools = (
    <>
      <ToolToggle
        pressed={st.tools.tour}
        onToggle={() => st.toggleTool('tour')}
        quantity="k"
        title={s.tools.tourTitle}
      >
        {s.tools.tour}
      </ToolToggle>
      <ToolToggle
        pressed={st.tools.freeK}
        onToggle={() => st.toggleTool('freeK')}
        quantity="k"
        title={s.tools.freeKTitle}
      >
        {s.tools.freeK}
      </ToolToggle>
    </>
  )

  const params = (
    <>
      <Stepper
        label={s.params.nCells.label}
        value={st.nCells}
        min={NUMERICS.minCells}
        max={NUMERICS.maxCells}
        onChange={st.setN}
        decreaseLabel={s.params.nCells.decrease}
        increaseLabel={s.params.nCells.increase}
      />

      {st.tools.freeK ? (
        <ParamSlider
          quantity={kSpec.quantity}
          symbol={kSpec.symbol}
          label={s.params.kFrac}
          value={sliderValues.kFrac}
          min={kSpec.min}
          max={kSpec.max}
          step={kSpec.step}
          unit={kSpec.unit}
          digits={kSpec.digits}
          active={st.highlight === 'k'}
          onChange={(v) => st.setParam('kFrac', v)}
          onHighlight={setHighlight}
        />
      ) : (
        <div
          className={'bloch-ring-stepper' + (st.highlight === 'k' ? ' is-active' : '')}
          data-q="k"
          onMouseEnter={() => setHighlight('k')}
          onMouseLeave={() => setHighlight(null)}
          onFocus={() => setHighlight('k')}
          onBlur={() => setHighlight(null)}
        >
          <Stepper
            label={s.params.s.label}
            value={st.s}
            min={0}
            max={st.nCells - 1}
            onChange={st.setS}
            decreaseLabel={s.params.s.decrease}
            increaseLabel={s.params.s.increase}
          />
        </div>
      )}

      <ParamSlider
        quantity={aSpec.quantity}
        symbol={aSpec.symbol}
        label={s.params.a}
        value={sliderValues.a}
        min={aSpec.min}
        max={aSpec.max}
        step={aSpec.step}
        unit={aSpec.unit}
        digits={aSpec.digits}
        active={st.highlight === 'a'}
        onChange={(v) => st.setParam('a', v)}
        onHighlight={setHighlight}
      />

      <ParamSlider
        quantity={vGSpec.quantity}
        symbol={vGSpec.symbol}
        label={s.params.vG}
        value={sliderValues.vG}
        min={vGSpec.min}
        max={vGSpec.max}
        step={vGSpec.step}
        unit={vGSpec.unit}
        digits={vGSpec.digits}
        active={st.highlight === 'VG'}
        onChange={(v) => st.setParam('vG', v)}
        onHighlight={setHighlight}
      />

      <div
        className={'bloch-ring-stepper' + (st.highlight === 'E' ? ' is-active' : '')}
        data-q="E"
        onMouseEnter={() => setHighlight('E')}
        onMouseLeave={() => setHighlight(null)}
        onFocus={() => setHighlight('E')}
        onBlur={() => setHighlight(null)}
      >
        <Stepper
          label={s.params.band.label}
          value={st.band + 1}
          min={1}
          max={NUMERICS.bands}
          onChange={st.setBand}
          decreaseLabel={s.params.band.decrease}
          increaseLabel={s.params.band.increase}
        />
      </div>
    </>
  )

  // Precedenza nella riga fissa: stato non ammesso → degenere → ripiegamento → giro → base.
  // Il testo resta neutro (`TOKENS.textSoft` / `TOKENS.text`), i singoli simboli prendono il colore della grandezza.
  const ringInfo = !model.isAllowed ? (
    <span className="bloch-ring-alert">
      <RichText text={st.tools.tour ? s.scene.ringNoteTourForbidden : s.scene.ringNoteForbidden} />
    </span>
  ) : model.isDegenerate ? (
    <span>
      <RichText text={s.scene.ringNoteDegenerate} />
    </span>
  ) : model.isFolded ? (
    <span>
      <RichText text={s.scene.ringNoteFolded} />
    </span>
  ) : st.tools.tour ? (
    <span>
      <RichText text={s.scene.ringNoteTourDone(model.nCells)} />
    </span>
  ) : st.tools.freeK ? (
    <span>
      <RichText text={s.scene.ringHintFreeKAllowed} />
    </span>
  ) : (
    <span>
      <RichText text={s.scene.ringHintDefault} />
    </span>
  )

  const scene = (
    <div className="bloch-ring-scene">
      <SceneView tag={s.scene.ringTag}>
        <div className="bloch-ring-wrap">
          <RingView
            nCells={model.nCells}
            a={model.a}
            k={model.k}
            xs={model.xs}
            psiRe={model.psiRe}
            psiMaxAbs={model.psiMaxAbs}
            isAllowed={model.isAllowed}
            tourActive={st.tools.tour}
            tourRunId={st.tourRunId}
            highlight={st.highlight}
          />
          <div
            className="bloch-ring-info"
            aria-live="polite"
            onPointerOver={(e) => hoverQuantity(e, setHighlight)}
            onPointerLeave={() => setHighlight(null)}
          >
            {ringInfo}
          </div>
        </div>
      </SceneView>
      <SceneView tag={s.scene.allowedTag} hint={s.scene.allowedHint}>
        <div className="bloch-ring-wrap">
          <AllowedKPlot
            nCells={model.nCells}
            s={model.s}
            a={model.a}
            band={model.band}
            zoneEdge={model.zoneEdge}
            bands={model.bands}
            eRange={model.eRange}
            allowedPoints={model.allowedPoints}
            activeK={model.k}
            activeKFrac={model.kFrac}
            activeKReduced={model.kReduced}
            activeKReducedFrac={model.kReducedFrac}
            selectedEnergy={model.energy}
            freeK={model.freeK}
            isAllowed={model.isAllowed}
            isFolded={model.isFolded}
            highlight={st.highlight}
            onPickAllowed={onPickAllowed}
            onPickContinuous={onPickContinuous}
          />
          <div className="bloch-ring-counter" aria-live="polite">
            {s.scene.counterText(model.nCells)}
          </div>
        </div>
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
        <div className="formula-defs bloch-ring-defs">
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
  st,
  onHighlight
}: {
  model: BlochRingModel
  st: BlochRingState
  onHighlight: (q: QuantityId | null) => void
}): JSX.Element {
  const v = s.values
  const [cRe, cIm] = model.stepFactor
  const cImSign = cIm >= -0.005 ? '+' : '−'
  const cImAbs = Math.abs(cIm) < 0.005 ? 0 : Math.abs(cIm)

  return (
    <dl
      className="values"
      onPointerOver={(e) => hoverQuantity(e, onHighlight)}
      onPointerLeave={() => onHighlight(null)}
    >
      <dt>{v.waveVector}</dt>
      <dd>
        <span className="nowrap">
          <Tex tex="\htmlData{q=k}{k}" /> = <Num value={model.kFrac} digits={2} width={5} /> π/a
        </span>{' '}
        <span className="sub nowrap">
          (<Num value={model.k} digits={3} /> Å⁻¹)
        </span>
      </dd>

      <dt>{v.kReduced}</dt>
      <dd>
        <span className="nowrap">
          <Tex tex="\htmlData{q=k}{k}_{\mathrm{rid}}" /> = <Num value={model.kReducedFrac} digits={2} width={5} /> π/a
        </span>{' '}
        <span className="sub nowrap">
          (<Num value={model.kReduced} digits={3} /> Å⁻¹)
        </span>
      </dd>

      <dt>{v.deltaK}</dt>
      <dd>
        <span className="nowrap">
          <Tex tex="\Delta\htmlData{q=k}{k}" /> = <Num value={model.deltaKFrac} digits={2} width={4} /> π/a
        </span>{' '}
        <span className="sub nowrap">
          (<Num value={model.deltaK} digits={3} /> Å⁻¹)
        </span>
      </dd>

      <dt>{v.stepFactor}</dt>
      <dd>
        <span className="nowrap">
          <Tex tex="\htmlData{q=k}{C}" /> = <Num value={cRe} digits={2} width={5} />
        </span>{' '}
        <span className="nowrap">
          {cImSign} <Num value={cImAbs} digits={2} width={4} />
          <i>i</i>
        </span>
      </dd>

      <dt>{v.energy}</dt>
      <dd>
        <span className="nowrap">
          <Tex tex="\htmlData{q=E}{E}" /> = <Num value={model.energy} digits={2} width={5} /> eV
        </span>
        <span className="sub">
          {' · '}
          <span className="nowrap">{v.bandLabel(model.band + 1)}</span>
        </span>
      </dd>

      <dt>{v.counting}</dt>
      <dd>{v.countingValue(model.nCells)}</dd>

      <dt>{v.tourStatus}</dt>
      <dd>
        {!model.isAllowed ? (
          <span className="bloch-ring-alert">
            <RichText text={v.tourForbidden} />
          </span>
        ) : st.tools.tour ? (
          <span className="bloch-ring-tour-lit" data-q="k">
            <Tex tex="\htmlData{q=k}{C}^{N} = 1" />
          </span>
        ) : (
          <span className="sub">{v.tourIdle}</span>
        )}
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
