/**
 * Sezione «È una funzione di Bloch?» (dispensa Parte 3, r. 543–550, 569–572, 762–765,
 * domanda R6 r. 2397–2398 / 2466–2467, esercizio E4 r. 2449 / 2484).
 * Vista 1 — «ψ(x) e ψ(x+a)» e rapporto lungo x (modulo su [0, 3], fase/π su [−1, 1]);
 * Vista 2 — «Esito» (fasore o nuvola sul cerchio unitario + u_k(x) su 3 celle sovrapposte).
 */
import { useMemo, useState, type JSX, type PointerEvent } from 'react'
import { ParamSlider, Panel, PresetMenu, ToolToggle } from '../../ui/controls'
import { formatNumber } from '../../ui/format'
import { GuidePanel } from '../../ui/GuidePanel'
import { FOLLOW, GLIDE, useTweened } from '../../ui/motion'
import { SceneView, SectionLayout } from '../../ui/shell'
import { RichText, Tex } from '../../ui/tex'
import { isQuantityId, type QuantityId } from '../../ui/theme'
import { LiveFormula } from '../../viz/LiveFormula'
import { definitionsFormulaTex, mainFormulaTex } from './formulas'
import { CANDIDATES, Q_PARAM, type CandidateId } from './manifest'
import { useBlochTestModel, type BlochTestModel } from './model'
import { RatioCompareView, type HoverSampleInfo } from './RatioCompareView'
import { useBlochTestStore } from './store'
import { CANDIDATE_FORMULA_TEX, strings as s } from './strings'
import { VerdictView } from './VerdictView'
import './blochTest.css'

const CANDIDATE_OPTIONS = CANDIDATES.map((c) => ({
  id: c.id,
  label: s.params.candidates[c.id]
}))

function hoverQuantity(e: PointerEvent, setHighlight: (q: QuantityId | null) => void): void {
  const term = (e.target as Element).closest?.('[data-q]')
  const q = term?.getAttribute('data-q')
  setHighlight(isQuantityId(q) ? q : null)
}

export function BlochTestSection(): JSX.Element {
  const st = useBlochTestStore()
  const { qFrac: qShown } = useTweened({ qFrac: st.qFrac }, st.transition === 'glide' ? GLIDE : FOLLOW)
  const model = useBlochTestModel(st.candidateId, st.periodFactor, qShown)
  const [hoverInfo, setHoverInfo] = useState<HoverSampleInfo | null>(null)

  const setHighlight = st.setHighlight
  const mainTex = useMemo(() => mainFormulaTex(st.periodFactor), [st.periodFactor])
  const defsTex = useMemo(() => definitionsFormulaTex(st.periodFactor), [st.periodFactor])

  const tools = (
    <div className="bloch-test-seg" role="group" aria-label={s.tools.periodGroup}>
      <ToolToggle
        pressed={st.periodFactor === 1}
        onToggle={() => st.setPeriodFactor(1)}
        quantity="a"
        title={s.tools.period1Title}
      >
        {s.tools.period1}
      </ToolToggle>
      <ToolToggle
        pressed={st.periodFactor === 2}
        onToggle={() => st.setPeriodFactor(2)}
        quantity="a"
        title={s.tools.period2Title}
      >
        {s.tools.period2}
      </ToolToggle>
    </div>
  )

  const params = (
    <>
      <PresetMenu
        label={s.params.candidateLabel}
        freeLabel={s.params.candidateFree}
        options={CANDIDATE_OPTIONS}
        value={st.candidateId}
        onSelect={(id) => {
          if (id) st.selectCandidate(id as CandidateId)
        }}
        note={s.params.candidateNotes[st.candidateId]}
      />
      {st.candidateId === 'plane-wave' && (
        <ParamSlider
          quantity={Q_PARAM.quantity}
          symbol={Q_PARAM.symbol}
          label={s.params.qLabel}
          value={qShown}
          min={Q_PARAM.min}
          max={Q_PARAM.max}
          step={Q_PARAM.step}
          unit={Q_PARAM.unit}
          digits={Q_PARAM.digits}
          active={st.highlight === Q_PARAM.quantity}
          onChange={st.setQFrac}
          onHighlight={setHighlight}
        />
      )}
    </>
  )

  const stepText = st.periodFactor === 2 ? '2a' : 'a'
  const view1InfoText = hoverInfo ? (
    <span>
      {s.scene.view1HintHover(
        formatNumber(hoverInfo.cell, 2),
        formatNumber(hoverInfo.plusCell, 2),
        Number.isFinite(hoverInfo.modulus) ? formatNumber(hoverInfo.modulus, 2) : '∞',
        hoverInfo.phaseOverPi !== null ? formatNumber(hoverInfo.phaseOverPi, 2) : null,
        hoverInfo.isZeroDenom
      )}
    </span>
  ) : (
    <span>
      <RichText text={s.scene.view1HintDefault(stepText)} />
    </span>
  )

  const verdictLine = model.isBloch ? (
    <div className="bloch-test-verdict is-bloch" aria-live="polite">
      <span className="bloch-test-verdict-badge">{s.scene.verdictBlochPrefix(model.periodFactor)}</span>
      <span className="bloch-test-verdict-math" data-q="k">
        <RichText
          text={
            model.wasFolded
              ? s.scene.verdictFolded(
                  formatNumber(model.kNaturalFrac ?? 0, 2),
                  formatNumber(model.kReducedFrac ?? 0, 2)
                )
              : s.scene.verdictDirect(formatNumber(model.kReducedFrac ?? 0, 2))
          }
        />
      </span>
      {model.isZoneEdge && (
        <span className="bloch-test-verdict-edge">
          {' · '}
          {model.periodFactor === 2 ? s.scene.verdictEdge2a : s.scene.verdictEdge1a}
        </span>
      )}
    </div>
  ) : (
    <div className="bloch-test-verdict is-not-bloch" aria-live="polite">
      <span className="bloch-test-verdict-badge">{s.scene.verdictNotBloch(model.periodFactor)}</span>
      {model.isBlochWith2a && model.periodFactor === 1 && (
        <span className="bloch-test-suggest">
          <span>{s.scene.suggest2aText}</span>
          <button
            type="button"
            className="bloch-test-suggest-btn"
            onClick={() => st.setPeriodFactor(2)}
          >
            {s.scene.suggest2aButton}
          </button>
        </span>
      )}
    </div>
  )

  const scene = (
    <div className="bloch-test-scene">
      <SceneView tag={s.scene.view1Tag(st.periodFactor)} hint={s.scene.view1Hint}>
        <div className="bloch-test-wrap">
          <RatioCompareView model={model} highlight={st.highlight} onHoverSample={setHoverInfo} />
          <div className="bloch-test-info" aria-live="polite">
            {view1InfoText}
          </div>
        </div>
      </SceneView>
      <SceneView tag={s.scene.view2Tag} hint={s.scene.view2Hint(model.isBloch)}>
        <div className="bloch-test-wrap">
          {verdictLine}
          <VerdictView model={model} highlight={st.highlight} />
        </div>
      </SceneView>
    </div>
  )

  const aside = (
    <>
      <Panel title={s.formula.title} className="formula-panel">
        <LiveFormula
          tex={mainTex}
          highlight={st.highlight}
          onHighlight={setHighlight}
          pulse={st.pulse}
          ariaLabel={s.formula.aria}
          className="formula-main"
        />
        <div className="formula-defs bloch-test-defs">
          <LiveFormula
            tex={defsTex}
            display={true}
            highlight={st.highlight}
            onHighlight={setHighlight}
            pulse={st.pulse}
          />
        </div>
        <Values model={model} onHighlight={setHighlight} />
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
  model: BlochTestModel
  onHighlight: (q: QuantityId | null) => void
}): JSX.Element {
  const v = s.values

  return (
    <dl
      className="values"
      onPointerOver={(e) => hoverQuantity(e, onHighlight)}
      onPointerLeave={() => onHighlight(null)}
    >
      <dt>{v.candidate}</dt>
      <dd data-q="psi">
        <Tex tex={`\\htmlData{q=psi}{\\psi(x)} = ${CANDIDATE_FORMULA_TEX[model.candidateId]}`} />
      </dd>

      <dt>{v.ratio(model.periodFactor)}</dt>
      <dd>
        {model.isBloch && model.ratio !== null ? (
          <RatioFormatted re={model.ratio[0]} im={model.ratio[1]} />
        ) : (
          <>
            <span className="bloch-test-nonconst">{v.ratioNonConst}</span>{' '}
            <span className="sub nowrap">
              (
              {model.hasModulusOverflow
                ? v.maxDevDiverges
                : v.maxDev(formatNumber(model.maxDeviation, 2))}
              )
            </span>
          </>
        )}
      </dd>

      <dt>{v.phaseKa(model.periodFactor)}</dt>
      <dd>
        {model.isBloch && model.phaseOverPi !== null ? (
          <span className="nowrap">
            <Num value={model.phaseOverPi} digits={2} width={5} />
          </span>
        ) : (
          <span className="sub">{v.phaseVaries}</span>
        )}
      </dd>

      {model.isBloch && model.wasFolded && model.kNaturalFrac !== null && model.kNatural !== null && (
        <>
          <dt>{v.kRaw}</dt>
          <dd>
            <span className="nowrap">
              <Tex tex="\htmlData{q=k}{k}" /> = <Num value={model.kNaturalFrac} digits={2} width={5} /> π/a
            </span>{' '}
            <span className="sub nowrap">
              (<Num value={model.kNatural} digits={3} /> Å⁻¹)
            </span>
          </dd>
        </>
      )}

      <dt>{v.kReduced}</dt>
      <dd>
        {model.isBloch && model.kReducedFrac !== null && model.kReduced !== null ? (
          <>
            <span className="nowrap">
              <Tex tex="\htmlData{q=k}{k}_{\mathrm{rid}}" /> = <Num value={model.kReducedFrac} digits={2} width={5} /> π/a
            </span>{' '}
            <span className="sub nowrap">
              (<Num value={model.kReduced} digits={3} /> Å⁻¹)
            </span>
          </>
        ) : (
          <span className="sub">{v.kUndefined}</span>
        )}
      </dd>

      <dt>{v.ukWritten}</dt>
      <dd>
        {model.isBloch && model.ukFormulaTex !== null ? (
          <span data-q="psi">
            <Tex tex={`\\htmlData{q=psi}{u_k(x)} = ${model.ukFormulaTex}`} />
          </span>
        ) : (
          <>
            <span className="sub">{v.ukNotExists}</span>
            {model.isBlochWith2a && model.periodFactor === 1 && (
              <span className="sub"> ({v.ukNote2a})</span>
            )}
          </>
        )}
      </dd>
    </dl>
  )
}

function RatioFormatted({ re, im }: { re: number; im: number }): JSX.Element {
  const reClean = Math.abs(re) < 0.005 ? 0 : re
  const imClean = Math.abs(im) < 0.005 ? 0 : im
  const imSign = imClean >= 0 ? '+' : '−'
  if (imClean === 0) {
    return (
      <span className="nowrap" data-q="k">
        <Num value={reClean} digits={2} width={5} />
      </span>
    )
  }
  return (
    <span className="nowrap" data-q="k">
      <Num value={reClean} digits={2} width={5} /> {imSign} <Num value={Math.abs(imClean)} digits={2} width={4} />
      <i>i</i>
    </span>
  )
}

function Num({ value, digits = 2, width }: { value: number; digits?: number; width?: number }): JSX.Element {
  return (
    <span className="num value-num" style={width ? { minWidth: `${width}ch` } : undefined}>
      {formatNumber(value, digits)}
    </span>
  )
}
