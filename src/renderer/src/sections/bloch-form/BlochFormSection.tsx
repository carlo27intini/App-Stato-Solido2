/**
 * Sezione «La forma di Bloch» (dispensa Parte 3, r. 524–636, fig. `bloch`):
 * Vista 1 — Spazio reale a tre fasce (V(x), u_k(x), Re ψ_k(x) con fasori e^{ikna});
 * Vista 2 — Bande E_n(k) interattive (BandPlot).
 */
import { useCallback, useState, type JSX, type PointerEvent } from 'react'
import { ParamSlider, Panel, PresetMenu, Stepper, ToolToggle } from '../../ui/controls'
import { formatNumber } from '../../ui/format'
import { GuidePanel } from '../../ui/GuidePanel'
import { FOLLOW, GLIDE, useTweened } from '../../ui/motion'
import { SceneView, SectionLayout } from '../../ui/shell'
import { RichText, Tex } from '../../ui/tex'
import { isQuantityId, type QuantityId } from '../../ui/theme'
import { BandPlot } from '../../viz/BandPlot'
import { LiveFormula } from '../../viz/LiveFormula'
import { BlochRealSpace, type PsiPart } from './BlochRealSpace'
import { DEFINITIONS, MAIN_FORMULA } from './formulas'
import { NUMERICS, PARAMS, PRESETS } from './manifest'
import { useBlochFormModel, type BlochFormModel } from './model'
import { useBlochFormStore, type BlochFormState } from './store'
import { strings as s } from './strings'
import './blochForm.css'

const PRESET_OPTIONS = PRESETS.map((p) => ({
  id: p.id,
  label: s.presets.items[p.id] ?? p.id
}))

function hoverQuantity(e: PointerEvent, setHighlight: (q: QuantityId | null) => void): void {
  const term = (e.target as Element).closest?.('[data-q]')
  const q = term?.getAttribute('data-q')
  setHighlight(isQuantityId(q) ? q : null)
}

/** Coppia di onde piane degeneri per V = 0, in KaTeX, a seconda di k e della banda (indice 0-based). */
function degeneratePair(kFrac: number, band: number): string {
  if (Math.abs(kFrac) < 1e-9) {
    return band <= 2 ? 'e^{iGx}\\ \\text{ed}\\ e^{-iGx}' : 'e^{2iGx}\\ \\text{ed}\\ e^{-2iGx}'
  }
  return band <= 1
    ? 'e^{i\\pi x/a}\\ \\text{ed}\\ e^{-i\\pi x/a}'
    : 'e^{3i\\pi x/a}\\ \\text{ed}\\ e^{-3i\\pi x/a}'
}

/**
 * ψ e u hanno lo stesso colore (famiglia psi) e lo stesso `data-q`: per distinguerle col mouse si legge,
 * nella sezione, il testo del termine sotto il puntatore (KaTeX consente il solo attributo `data-q`).
 */
function psiPartOf(target: EventTarget | null): PsiPart {
  const term = (target as Element | null)?.closest?.('[data-q="psi"]')
  if (!term) return null
  const first = (term.textContent ?? '').trim().charAt(0)
  return first === 'u' ? 'u' : 'psi'
}

export function BlochFormSection(): JSX.Element {
  const st = useBlochFormStore()
  const shown = useTweened(st.params, st.transition === 'glide' ? GLIDE : FOLLOW)
  const model = useBlochFormModel(shown, st.params, st.band, st.tools.freeElectron)
  const [hoverCellFrac, setHoverCellFrac] = useState<number | null>(null)
  const [psiPart, setPsiPart] = useState<PsiPart>(null)

  const setHighlight = st.setHighlight
  const onPick = useCallback(
    (k: number, band: number) => useBlochFormStore.getState().selectOnBandPlot(k, band, model.zoneEdge),
    [model.zoneEdge]
  )
  const onNudge = useCallback((dk: number, dBand: number) => useBlochFormStore.getState().nudge(dk, dBand), [])

  const sliderValues = st.transition === 'glide' ? shown : st.params

  const tools = (
    <>
      <ToolToggle
        pressed={st.tools.translate}
        onToggle={() => st.toggleTool('translate')}
        quantity="psi"
        title={s.tools.translateTitle}
      >
        {s.tools.translate}
      </ToolToggle>
      <ToolToggle
        pressed={st.tools.imag}
        onToggle={() => st.toggleTool('imag')}
        quantity="psi"
        title={s.tools.imagTitle}
      >
        {s.tools.imag}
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

  const stateNote = model.selection.isDegenerate
    ? s.scene.noteDegenerate(degeneratePair(model.selection.kFrac, model.selection.band))
    : model.selection.isZeroPotential && model.selection.band >= 1
      ? s.scene.noteZeroVHigherBand
      : null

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
        className={'bloch-stepper' + (st.highlight === 'E' ? ' is-active' : '')}
        data-q="E"
        onMouseEnter={() => setHighlight('E')}
        onMouseLeave={() => setHighlight(null)}
        onFocus={() => setHighlight('E')}
        onBlur={() => setHighlight(null)}
      >
        <Stepper
          label={s.bandStepper.label}
          value={st.band + 1}
          min={1}
          max={NUMERICS.bands}
          onChange={st.setBand}
          decreaseLabel={s.bandStepper.decrease}
          increaseLabel={s.bandStepper.increase}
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

  // Riga di testo ad altezza fissa, riservata anche quando è vuota: la scena non salta quando compare la nota.
  const infoRow = (
    <div className="bloch-real-info" aria-live="polite">
      {hoverCellFrac !== null ? (
        <span>{s.scene.realHintHover(formatNumber(hoverCellFrac, 2))}</span>
      ) : stateNote ? (
        <span className="view-note" data-q="psi">
          <RichText text={stateNote} />
        </span>
      ) : (
        <span>{s.scene.realHintDefault}</span>
      )}
    </div>
  )

  const scene = (
    <div className="bloch-form-scene">
      <SceneView tag={s.scene.realTag}>
        <div className="bloch-real-wrap">
        <BlochRealSpace
          a={model.a}
          k={model.selection.k}
          repeatCells={model.repeatCells}
          cellGrid={model.cellGrid}
          visibleEndIndex={model.visibleEndIndex}
          potentialSamples={model.potentialSamples}
          uRe={model.uRe}
          uIm={model.uIm}
          psiRe={model.psiRe}
          psiIm={model.psiIm}
          translatedPsiRe={model.translatedPsiRe}
          translateActive={st.tools.translate}
          showImag={st.tools.imag}
          highlight={st.highlight}
          psiPart={psiPart}
          onHoverCellFrac={setHoverCellFrac}
        />
        {infoRow}
        </div>
      </SceneView>
      <SceneView tag={s.scene.bandsTag} hint={s.scene.bandsHint}>
        <BandPlot
          bands={model.bands}
          kRange={[-NUMERICS.kWindow, NUMERICS.kWindow]}
          eRange={model.eRange}
          zoneEdge={model.zoneEdge}
          compare={{
            bands: model.freeBands,
            visible: st.tools.freeElectron,
            quantity: 'Ek',
            label: s.scene.freeLegend
          }}
          levels={[{ energy: model.E0, k: model.zoneEdge, label: s.scene.e0, quantity: 'Ek' }]}
          selection={{ k: model.selection.k, energy: model.selection.energy }}
          highlight={st.highlight}
          onPick={onPick}
          onNudge={onNudge}
          labels={{
            ariaLabel: s.scene.bandsAria,
            energyAxis: s.scene.energyAxis,
            kAxis: s.scene.kAxis,
            bandsLegend: s.scene.bandsLegend
          }}
        />
      </SceneView>
    </div>
  )

  const aside = (
    <div
      className="bloch-aside"
      onPointerOverCapture={(e) => setPsiPart(psiPartOf(e.target))}
      onPointerLeave={() => setPsiPart(null)}
    >
      <Panel title={s.formula.title} className="formula-panel">
        <LiveFormula
          tex={MAIN_FORMULA}
          highlight={st.highlight}
          onHighlight={setHighlight}
          pulse={st.pulse}
          ariaLabel={s.formula.aria}
          className="formula-main"
        />
        <div className="formula-defs">
          {DEFINITIONS.map((lines) => (
            <div key={lines[0]} className="bloch-def">
              {lines.map((tex) => (
                <LiveFormula
                  key={tex}
                  tex={tex}
                  display={false}
                  highlight={st.highlight}
                  onHighlight={setHighlight}
                  pulse={st.pulse}
                />
              ))}
            </div>
          ))}
        </div>
        <Values model={model} st={st} onHighlight={setHighlight} />
      </Panel>
      <GuidePanel guide={s.guide} onHighlight={setHighlight} highlight={st.highlight} />
    </div>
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
  model: BlochFormModel
  st: BlochFormState
  onHighlight: (q: QuantityId | null) => void
}): JSX.Element {
  const v = s.values
  const sel = model.selection
  const [phaseRe, phaseIm] = model.translationPhase
  const kaDeg = (model.kaRad * 180) / Math.PI
  const degDigits = Math.abs(kaDeg - Math.round(kaDeg)) < 0.05 ? 0 : 1
  const imSign = phaseIm >= -0.005 ? '+' : '−'
  const imAbs = Math.abs(phaseIm) < 0.005 ? 0 : Math.abs(phaseIm)

  return (
    <dl
      className="values"
      onPointerOver={(e) => hoverQuantity(e, onHighlight)}
      onPointerLeave={() => onHighlight(null)}
    >
      <dt>{v.waveVector}</dt>
      <dd>
        <span className="nowrap">
          <Tex tex="\htmlData{q=k}{k}" /> = <Num value={sel.k} digits={3} width={6} /> Å⁻¹
        </span>
        <span className="sub">
          {' = '}
          <span className="nowrap">
            <Num value={sel.kFrac} digits={2} width={5} /> π/a
          </span>
        </span>
      </dd>

      <dt>{v.phaseKa}</dt>
      <dd>
        <span className="nowrap">
          <Tex tex="\htmlData{q=k}{k}\htmlData{q=a}{a}" /> = <Num value={model.kaRad} digits={3} width={6} /> rad
        </span>
        <span className="sub">
          {' = '}
          <span className="nowrap">
            <Num value={kaDeg} digits={degDigits} width={4} />°
          </span>
        </span>
      </dd>

      <dt>{v.phaseFactor}</dt>
      <dd>
        <span className="nowrap">
          <Tex tex="e^{i\htmlData{q=k}{k}\htmlData{q=a}{a}}" /> = <Num value={phaseRe} digits={2} width={5} />
        </span>{' '}
        <span className="nowrap">
          {imSign} <Num value={imAbs} digits={2} width={4} />
          <i>i</i>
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
        </span>
      </dd>

      <dt>{v.repetition}</dt>
      <dd data-q="psi">{model.repeatCells !== null ? v.repeatYes(model.repeatCells) : v.repeatBeyond}</dd>

      <dt>{v.wavelength}</dt>
      <dd>
        {model.wavelength ? (
          <>
            <span className="nowrap">
              <Tex tex="\lambda = 2\pi/\htmlData{q=k}{k}" /> = <Num value={model.wavelength.angstrom} digits={1} width={4} /> Å
            </span>
            <span className="sub">
              {' = '}
              <span className="nowrap">
                <Num value={model.wavelength.cells} digits={2} width={4} /> {v.wavelengthCells}
              </span>
            </span>
          </>
        ) : (
          <span className="sub">{v.wavelengthInfinite}</span>
        )}
      </dd>

      <dt>{v.zoneEdge}</dt>
      <dd>
        <Tex tex="\pi/\htmlData{q=a}{a}" /> = <Num value={model.zoneEdge} digits={3} width={5} /> Å⁻¹
      </dd>

      <dt>{v.e0}</dt>
      <dd>
        <Tex tex="\htmlData{q=Ek}{E_0}" /> = <Num value={model.E0} digits={2} width={5} /> eV
      </dd>

      <dt>{v.translationActive}</dt>
      <dd>
        {st.tools.translate ? (
          <span className="bloch-translation-lit" data-q="k">
            <Tex tex="T\htmlData{q=psi}{\psi} = e^{i\htmlData{q=k}{k}\htmlData{q=a}{a}}\htmlData{q=psi}{\psi}" />
          </span>
        ) : (
          <span className="sub">{v.translationInactive}</span>
        )}
      </dd>
    </dl>
  )
}

function Num({ value, digits = 2, width }: { value: number; digits?: number; width: number }): JSX.Element {
  return (
    <span className="num value-num" style={{ minWidth: `${width}ch` }}>
      {formatNumber(value, digits)}
    </span>
  )
}
