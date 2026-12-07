/**
 * Stringhe della sezione «È una funzione di Bloch?», pronte per la traduzione.
 * Fonti: dispensa Parte 3, r. 543–550, 569–572, 762–765, domanda R6 (r. 2397–2398, 2466–2467),
 * esercizio E4 (r. 2449, 2484) e script `verifica_bloch.py` blocco E9.
 *
 * Regole sul markup:
 * - niente asterischi Markdown; `RichText` interpreta solo $…$ (KaTeX);
 * - nessuna stringa a schermo (inclusi `<option>`, tooltip e `aria-label`) contiene `_`, `^`, `{`, `}` letterali;
 * - mai «ψ periodica» (periodiche sono u_k e |ψ|²); mai K al posto di G.
 */
import type { GuideContent } from '../../ui/GuidePanel'
import type { CandidateId } from './manifest'

const psi = '\\htmlData{q=psi}{\\psi}'
const uk = '\\htmlData{q=psi}{u_k}'
const k = '\\htmlData{q=k}{k}'
const a = '\\htmlData{q=a}{a}'
const G = '\\htmlData{q=a}{G}'
const NB = '\u00A0'

export const CANDIDATE_FORMULA_TEX: Record<CandidateId, string> = {
  'cos-pi': '\\cos(\\pi x/a)',
  'exp-3pi': 'e^{3i\\pi x/a}',
  'cos-half-pi': '\\cos(\\pi x/2a)',
  'sin-2pi': '\\sin(2\\pi x/a)',
  'bloch-mix': 'e^{0{,}3i\\pi x/a}(1 + e^{2i\\pi x/a})',
  'plane-wave': 'e^{iqx}',
  'quad-phase': 'e^{i\\pi x^2/a^2}'
}

export const strings = {
  chapter: 'Teorema di Bloch',
  title: 'È una funzione di Bloch?',
  toolsLabel: 'Passo di prova del teorema di Bloch',
  asideLabel: 'Formula viva e guida alla sezione',

  tools: {
    periodGroup: 'Passo del test',
    period1: 'Passo a',
    period1Title: 'Esegue il test di Bloch confrontando psi di x più a con psi di x',
    period2: 'Passo 2a',
    period2Title: 'Esegue il test di Bloch con periodo doppio 2a (prima zona da meno pi su 2a a più pi su 2a)'
  },

  params: {
    candidateLabel: 'Candidata',
    candidateFree: 'Scegli funzione…',
    qLabel: 'Vettore d’onda libero q (in unità π/a)',
    candidates: {
      'cos-pi': '(a) cos(πx/a)',
      'exp-3pi': '(b) exp(3iπx/a)',
      'cos-half-pi': '(c) cos(πx/2a)',
      'sin-2pi': 'sin(2πx/a)',
      'bloch-mix': 'exp(0,3iπx/a)·(1 + exp(2iπx/a))',
      'plane-wave': 'exp(iqx) (q libero)',
      'quad-phase': 'exp(iπx²/a²)'
    } satisfies Record<CandidateId, string>,
    candidateNotes: {
      'cos-pi': 'E4 (a): $\\psi(x) = \\cos(\\pi x/a)$',
      'exp-3pi': 'E4 (b): $\\psi(x) = e^{3i\\pi x/a}$',
      'cos-half-pi': 'E4 (c): $\\psi(x) = \\cos(\\pi x/2a)$',
      'sin-2pi': 'Esempio dallo script: $\\psi(x) = \\sin(2\\pi x/a)$',
      'bloch-mix': 'Esempio dallo script: $\\psi(x) = e^{0{,}3i\\pi x/a}(1 + e^{2i\\pi x/a})$',
      'plane-wave': 'Esempio dell’app: $\\psi(x) = e^{iqx}$',
      'quad-phase': 'Controesempio dell’app: $\\psi(x) = e^{i\\pi x^2/a^2}$ ($|\\psi|^2 \\equiv 1$)'
    } satisfies Record<CandidateId, string>
  },

  scene: {
    view1Tag: (periodFactor: 1 | 2) =>
      periodFactor === 2 ? 'ψ(x) e ψ(x + 2a), e il rapporto ψ(x + 2a)/ψ(x)' : 'ψ(x) e ψ(x + a), e il rapporto ψ(x + a)/ψ(x)',
    view1Hint: 'passa con il mouse per confrontare x e x + passo',
    view1Aria:
      'Confronto fra psi di x e la copia traslata del passo scelto su quattro celle, seguito da modulo e fase del rapporto lungo x.',
    view1HintDefault: (stepText: string) =>
      `confronto $\\psi(x)$ e $\\psi(x + ${stepText})$: di Bloch solo se modulo e fase sono costanti`,
    view1HintHover: (xCell: string, xPlusCell: string, modText: string, phaseText: string | null, isZero: boolean) =>
      isZero
        ? `x = ${xCell} a → ${xPlusCell} a: ψ(x) = 0, rapporto non definito`
        : phaseText !== null
          ? `x = ${xCell} a → ${xPlusCell} a: |ρ| = ${modText}, arg/π = ${phaseText}`
          : `x = ${xCell} a → ${xPlusCell} a: |ρ| = ${modText} (ψ(x+passo) = 0)`,
    reWord: 'Re',
    imWord: 'Im',
    psiLabel: 'ψ(x)',
    shiftedLabel: (periodFactor: 1 | 2) => (periodFactor === 2 ? 'ψ(x+2a)' : 'ψ(x+a)'),
    stepArrowLabel: (periodFactor: 1 | 2) => (periodFactor === 2 ? '+2a' : '+a'),
    modAxisTitle: (periodFactor: 1 | 2) => (periodFactor === 2 ? '|ψ(x+2a)/ψ(x)|' : '|ψ(x+a)/ψ(x)|'),
    phaseAxisTitle: 'arg/π',
    changesWithXBadge: 'cambia con x',
    zeroUndefinedNote: 'cerchio vuoto: ψ(x) = 0',
    overflowNote: '↑ oltre scala (> 3)',
    reImLegend: '— Re   -- Im',

    view2Tag: 'Esito',
    view2Hint: (isBloch: boolean) =>
      isBloch ? 'fasore del rapporto e verifica della periodicità di uₖ' : 'nuvola dei rapporti nel piano complesso',
    view2Aria:
      'Esito del test di Bloch: fasore sul cerchio unitario o nuvola di punti sparsi e parte periodica u di k su tre celle sovrapposte.',
    verdictBlochPrefix: (periodFactor: 1 | 2) => (periodFactor === 2 ? 'È di Bloch (passo 2a):' : 'È di Bloch (passo a):'),
    verdictNotBloch: (periodFactor: 1 | 2) => (periodFactor === 2 ? 'Non è di Bloch con passo 2a' : 'Non è di Bloch con passo a'),
    verdictFirstZone: 'nella prima zona',
    verdictFolded: (kNat: string, kRed: string) => `$k = ${kNat}\\,\\pi/a \\equiv ${kRed}\\,\\pi/a$ nella prima zona`,
    verdictDirect: (kRed: string) => `$k = ${kRed}\\,\\pi/a$ (nella prima zona)`,
    verdictEdge2a: 'bordo della zona del reticolo di passo 2a',
    verdictEdge1a: 'bordo della prima zona',
    suggest2aText: 'Non è periodica a passo a, ma lo diventa con passo 2a:',
    suggest2aButton: 'Attiva passo 2a',
    phasorPanelTitle: 'Cerchio unitario',
    phasorNonConst: 'non costante',
    uPanelTitle: (compact: boolean) =>
      compact ? '$u_k(x)$ (3 celle)' : '$u_k(x) = e^{-ikx}ψ(x)$ (3 celle)',
    uOverlayTitle: '3 celle sovrapposte',
    uOverlayMatch: 'coincidono ✓',
    noUForHalfCos: 'Nessuna uₖ di periodo a: anche |ψ|² = cos²(πx/2a) ha periodo 2a, non a.',
    noUForQuadPhase: '|ψ(x)|² ≡ 1 è periodica di passo a, ma la fase di ψ(x+a)/ψ(x) ruota con x: non esiste uₖ periodica.'
  },

  formula: {
    title: 'Formula viva',
    aria: 'rapporto psi di x più passo diviso psi di x uguale e alla i k per passo costante equivale a psi di x uguale e alla i k x per u di k periodica; k ridotto nella prima zona e definizione di u di k'
  },

  values: {
    candidate: 'candidata ψ(x)',
    ratio: (periodFactor: 1 | 2) => (periodFactor === 2 ? 'rapporto ψ(x+2a)/ψ(x)' : 'rapporto ψ(x+a)/ψ(x)'),
    ratioNonConst: 'non costante',
    maxDev: (val: string) => `scarto max ${val}`,
    maxDevDiverges: 'diverge dove ψ(x) = 0',
    phaseKa: (periodFactor: 1 | 2) => (periodFactor === 2 ? 'fase 2ka/π' : 'fase ka/π'),
    phaseVaries: 'varia con x',
    kRaw: 'k nella formula',
    kReduced: 'k ridotto (1ª zona)',
    kUndefined: 'non definito',
    ukWritten: 'parte periodica uₖ(x)',
    ukNotExists: 'non esiste',
    ukNote2a: 'esiste con passo 2a'
  },

  guide: {
    title: 'Guida',
    idea: [
      `Per sapere se una funzione $${psi}(x)$ è di Bloch per il passo reticolare $${a}$, il criterio pratico (da fare anche a mano negli esercizi) è dividere $${psi}(x+${a})$ per $${psi}(x)$: è di Bloch se e solo se il rapporto è la stessa costante complessa $e^{i${k}${a}}$ (di modulo $1$) per ogni $x$.`,
      `Dalla fase di quella costante si legge $${k}$ a meno di multipli di $${G} = 2\\pi/${a}$ e lo si riporta nella prima zona di Brillouin $(-\\pi/${a},\\,\\pi/${a}]$; dividendo $${psi}$ per $e^{i${k}x}$ resta la funzione periodica $${uk}(x) = e^{-i${k}x}${psi}(x)$.`
    ],
    parameters: [
      `Il menu sceglie la funzione candidata $${psi}(x)$ da mettere alla prova; per $e^{iqx}$ compare il cursore $${k}$ (etichettato $q$ da $-4\\pi/${a}$ a $4\\pi/${a}$) per verificare che ogni onda piana è di Bloch ma con $${k}$ ridotto nella prima zona.`,
      `L’interruttore «Passo a / Passo 2a» rifà il test sul reticolo di passo doppio $2${a}$, dove la prima zona si dimezza in $(-\\pi/2${a},\\,\\pi/2${a}]$.`
    ],
    tryThis: [
      `Scorri le tre funzioni dell’esercizio E4 una dopo l’altra: $(a)$ $\\cos(\\pi x/${a})$ ha rapporto $-1$ (con zeri comuni in $0{,}5${a}, 1{,}5${a}\\dots$), $(b)$ $e^{3i\\pi x/${a}}$ si riduce di $${G}=2\\pi/${a}$ fino a $\\pi/${a}$, $(c)$ $\\cos(\\pi x/2${a})$ varia con $x$ e diverge negli zeri ma diventa di Bloch attivando «Passo 2a» ($k = 0{,}50\\,\\pi/${a}$).`,
      `Scegli $e^{iqx}$ e porta $q$ a $3\\,\\pi/${a}$: il fasore vale $-1$ e $k$ ridotto è $\\pi/${a}$, identico alla $(b)$ (cambia solo la parte periodica $u_k$).`,
      `Scegli $e^{i\\pi x^2/${a}^2}$: nella prima fascia $|\\psi(x)|^2 \\equiv 1$ è periodica, ma la fase di $\\psi(x+${a})/\\psi(x)$ gira lungo tutto il cerchio unitario invece di fermarsi in un punto.`
    ],
    details: [
      {
        heading: `Soluzione dell’esercizio E4 (dispensa,${NB}r.${NB}2449 e${NB}2484)`,
        paragraphs: [
          'Si controlla se $\\psi(x+a)/\\psi(x)$ è costante in $x$.',
          '(a) $\\cos(\\pi(x+a)/a) = -\\cos(\\pi x/a)$: sì, $e^{ika} = -1$, $k = \\pi/a$, $u_k(x) = e^{-i\\pi x/a}\\cos(\\pi x/a) = \\frac{1}{2}(1 + e^{-2i\\pi x/a})$.',
          '(b) $e^{3i\\pi(x+a)/a} = e^{3i\\pi}e^{3i\\pi x/a} = -e^{3i\\pi x/a}$: sì, $k = 3\\pi/a \\equiv \\pi/a$ (si sottrae $G = 2\\pi/a$), $u_k(x) = e^{2i\\pi x/a}$.',
          '(c) $\\cos(\\pi(x+a)/2a) = -\\sin(\\pi x/2a)$, che non è proporzionale a $\\cos(\\pi x/2a)$: no per il passo $a$. Con passo $2a$, $\\cos(\\pi(x+2a)/2a) = -\\cos(\\pi x/2a)$: sì, $k = \\pi/2a = 0{,}50\\,\\pi/a$, sul bordo della zona del reticolo di passo $2a$.'
        ]
      },
      {
        heading: `Domanda R6 (r.${NB}2397–2398, 2466–2467) e «la funzione d’onda non è periodica» (r.${NB}569–572)`,
        paragraphs: [
          'R6: per una funzione di Bloch vale $\\psi(x+a) = e^{ika}\\psi(x)$ con $u_k$ periodica. Sono false sia l’idea che $\\psi_k$ sia periodica come il reticolo, sia che $\\psi_k$ sia autostato dell’impulso ($\\hat{p}\\psi_k \\neq \\hbar k\\psi_k$).',
          'Periodica è soltanto $u_{n\\mathbf{k}}(\\mathbf{r})$ e con essa la densità $|\\psi_{n\\mathbf{k}}(\\mathbf{r})|^2$: la $\\psi_{n\\mathbf{k}}$ accumula il fattore $e^{i\\mathbf{k}\\cdot\\mathbf{R}}$ da una cella all’altra (ed è periodica solo per $\\mathbf{k} = 0$ o $\\mathbf{k}$ vettore reciproco).'
        ]
      },
      {
        heading: `Perché $|\\psi(x)| = |\\psi(x+a)|$ non basta (r.${NB}762–765)`,
        paragraphs: [
          'Nelle dimostrazioni semplici, da $|\\psi(x)|^2 = |\\psi(x+a)|^2$ non segue in generale $\\psi(x+a) = C\\,\\psi(x)$ con $C$ costante indipendente da $x$: le due funzioni possono differire per una fase dipendente da $x$ (come $e^{i\\pi x^2/a^2}$, o combinazioni di stati degeneri). La dimostrazione rigorosa usa il commutatore $[T_{\\mathbf{R}}, H] = 0$.'
        ]
      },
      {
        heading: 'Collegamenti con gli altri capitoli',
        paragraphs: [
          'Reticolo vuoto e schemi di zona: mostra il ripiegamento $k \\mapsto k - G$ nella prima zona.',
          'Zone di Brillouin: definisce la prima zona e i suoi bordi ($\\pm\\pi/a$ per passo $a$, $\\pm\\pi/2a$ per passo $2a$).',
          'Elettroni quasi liberi: costruisce con lo stesso potenziale le onde stazionarie al bordo di zona $\\psi_c$ e $\\psi_s$, che hanno esattamente la forma di Bloch di $(a)$.'
        ]
      }
    ],
    foot: 'Le candidate $\\sin(2\\pi x/a)$ ed $e^{0{,}3i\\pi x/a}(1 + e^{2i\\pi x/a})$ provengono dallo script di verifica del corso; l’onda piana libera $e^{iqx}$ e il controesempio a fase quadratica $e^{i\\pi x^2/a^2}$ sono esempi dell’app.'
  } satisfies GuideContent
} as const
