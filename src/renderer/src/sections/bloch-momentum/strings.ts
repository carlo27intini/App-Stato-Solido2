/**
 * Stringhe della sezione «Quasi-impulso, k + G e velocità», pronte per la traduzione.
 * Fonti: dispensa Parte 3, r. 649–705, 769–896, domande R6, R7, R10 (r. 2397–2406, 2466–2469).
 *
 * Regole sul markup:
 * - niente asterischi Markdown; `RichText` interpreta solo $…$ (KaTeX);
 * - tooltip e aria-label sono testo semplice, senza `_`, `^`, `{`, `}`;
 * - le chiavi usate su canvas passano per `drawMathText`/`drawRichText`;
 * - mai chiamare ħk «impulso» o «quantità di moto» (è il quasi-impulso o impulso cristallino).
 */
import type { GuideContent } from '../../ui/GuidePanel'

const psi = '\\htmlData{q=psi}{\\psi}'
const u = '\\htmlData{q=psi}{u}'
const k = '\\htmlData{q=k}{k}'
const G = '\\htmlData{q=a}{G}'
const m = '\\htmlData{q=a}{m}'
const a = '\\htmlData{q=a}{a}'
const VG = '\\htmlData{q=VG}{V_G}'
const V2G = '\\htmlData{q=V2G}{V_{2G}}'
const E = '\\htmlData{q=E}{E}'
const v = '\\htmlData{q=v}{v}'
const NB = '\u00A0'

export const strings = {
  chapter: 'Teorema di Bloch',
  title: 'Quasi-impulso, k + G e velocità',
  toolsLabel: 'Strumenti della sezione',
  asideLabel: 'Formula viva e guida alla sezione',

  tools: {
    momentum: 'p̂ψ',
    momentumTitle:
      'Mostra una quarta fascia con il resto di p̂ψ diviso ħ, per verificare che p̂ψ non è proporzionale a ψ',
    freeElectron: 'Elettrone libero',
    freeElectronTitle: 'Sovrappone la parabola libera E di k alle bande nello schema periodico'
  },

  params: {
    a: 'Passo reticolare a',
    vG: 'Prima armonica V di G del potenziale',
    v2G: 'Seconda armonica V di 2G del potenziale',
    kFrac: 'Quasi-vettore d’onda k (in unità π/a)'
  },

  steppers: {
    band: {
      label: 'Banda n',
      decrease: 'Scendi di banda',
      increase: 'Sali di banda'
    },
    m: {
      label: 'Etichetta m',
      decrease: 'Diminuisci multiplo m di G',
      increase: 'Aumenta multiplo m di G'
    }
  },

  presets: {
    label: 'Preset',
    free: 'Libero',
    items: {
      opening: 'Potenziale d’esempio (apertura)',
      empty: 'Reticolo vuoto (V = 0)',
      'zone-edge': 'Bordo di zona (k = π/a, v = 0)',
      inflection: 'Flesso (|v| massima, banda 1)'
    } as Record<string, string>
  },

  scene: {
    realTag: 'Due nomi, uno stato (4 celle: x ∈ [−0,5a, 3,5a])',
    realAria:
      'Confronto fra lo stato di Bloch psi fermo, l’onda di partenza e alla i k più m G per x, la parte periodica u corrispondente e i pesi c di G.',
    realHintDefault: `cambia ${'m'} con i tasti −/+ o clicca una barra dei pesi: cambia l’etichetta, non lo stato`,
    noteDegenerate: (pair: string) =>
      `$${VG} = 0$: qui due bande hanno la stessa energia. Sono due stati distinti, le onde $${pair}$, con velocità opposte.`,
    noteMomentumZero:
      'Con $V = 0$ lo stato è una singola onda piana: per questa etichetta $\\hat{p}\\psi = \\hbar(k+mG)\\psi$ (resto nullo).',
    noteMomentumFreeOtherM:
      'Con $V = 0$ lo stato è una singola onda piana: prova un altro $m$ per annullare il resto di $\\hat{p}\\psi$.',
    noteMomentumNonZero:
      'Con $V \\neq 0$ lo stato mescola più onde piane: $\\hat{p}\\psi$ non è proporzionale a $\\psi$ per nessun $m$.',
    // etichette canvas Vista 1
    identityPrefix: 'e^{i(k+mG)x} · u_{k+mG}(x) = ψ(x)',
    reWord: 'Re',
    imWord: 'Im',
    psiMath: 'ψ(x)',
    planeWaveMath: 'e^{i(k+mG)x}',
    uMath: 'u_{k+mG}(x)',
    remainderMath: '[p̂ψ − ħ(k+mG)ψ]/ħ',
    remainderUnit: 'Å⁻¹',
    remainderNotProp: 'p̂ψ non è proporzionale a ψ',
    remainderEigen: 'p̂ψ = ħ(k+mG)ψ (autostato di p̂)',
    weightsTitle: 'Pesi |c_{G}|²',
    weightsXLabel: 'k + G (π/a)',
    legendReIm: '— Re   -- Im',

    // Vista 2 — Bande nello schema periodico
    bandsTag: 'Bande nello schema periodico (5 zone)',
    bandsHint: 'clicca o trascina sulle bande · clic su una copia imposta m',
    bandsAria:
      'Bande E di n e k nello schema a zona periodica su cinque zone da meno 5 pi su a a più 5 pi su a, con la freccia m G e la sonda della velocità.',
    energyAxis: 'E (eV)',
    kAxis: 'k (π/a)',
    firstZoneLabel: '1ª zona',
    freeLegend: 'elettrone libero E_{k}',
    velocityPrefix: 'v ='
  },

  formula: {
    title: 'Formula viva',
    aria: 'psi di k uguale e alla i k più G per x per e alla meno i G x per u di k uguale psi di k più G, quindi E di k più G uguale E di k'
  },

  values: {
    waveVector: 'quasi-vettore k',
    shiftedLabel: 'etichetta k + mG',
    energy: 'energia Eₙ(k)',
    bandLabel: (n: number) => `banda ${n}`,
    equalNote: 'uguale in k e k + mG',
    velocity: 'velocità media v',
    velocityUnit: '· 10⁵ m/s',
    freePlaneWaveNote: (mWave: number, qVal: string) => {
      const shift =
        mWave === 0 ? '' : Math.abs(mWave) === 1 ? (mWave > 0 ? ' + G' : ' − G') : mWave > 0 ? ` + ${mWave}G` : ` − ${Math.abs(mWave)}G`
      return `v = ħq/m₀ con q = k${shift} = ${qVal} Å⁻¹ (onda piana dello stato)`
    },
    remainderMax: 'resto max di p̂ψ',
    remainderZeroHint: 'autostato di p̂'
  },

  guide: {
    title: 'Guida',
    idea: [
      `$${k}$ è un’etichetta della simmetria di traslazione discreta e si legge solo a meno di un vettore del reticolo reciproco $${G} = 2\\pi n/${a}$: per questo basta la prima zona di Brillouin, e ogni stato contiene tutte le onde piane $e^{i(${k}+${G})x}$ con pesi $c_G$.`,
      `Il prodotto $\\hbar ${k}$ è il quasi-impulso (o impulso cristallino), non la quantità di moto dell’elettrone: si comporta come un impulso nelle equazioni del moto con i campi esterni, ma $\\hat{p}${psi}_{${k}} \\neq \\hbar ${k}${psi}_{${k}}$. Lo stato ha comunque una velocità media non nulla $${v}_n(${k}) = \\frac{1}{\\hbar}\\frac{\\mathrm{d}${E}_n}{\\mathrm{d}${k}}$.`
    ],
    parameters: [
      `$${m}$ cambia solo il nome dello stato, da $${k}$ a $${k}+${m}${G}$: l’onda di partenza $e^{i(${k}+${m}${G})x}$ e la parte periodica $${u}_{${k}+${m}${G}} = e^{-i${m}${G}x}${u}_{${k}}$ cambiano insieme in modo esatto, mentre la funzione d’onda $${psi}(x)$ e le altezze $|c_G|^2$ non si muovono.`,
      `$${VG}$ e $${V2G}$ accendono il mescolamento fra le onde piane: con $V \\neq 0$ nasce il resto di $\\hat{p}${psi}$ e le bande si piegano vicino ai bordi di zona, dove $${v} \\to 0$ (tangente orizzontale).`,
      `$${k}$ e $n$ scelgono lo stato $(n, ${k})$ e la pendenza locale delle bande; $${a}$ scala la cella e il passo reciproco $${G} = 2\\pi/${a}$ (l’energia si misura dalla media $\\bar V = 0$, perciò $${E}$ può essere negativa).`
    ],
    tryThis: [
      `Cambia $${m}$ da $-2$ a $+2$ e guarda quali fasce si muovono: $${psi}(x)$ nella prima fascia e le barre $|c_G|^2$ restano immobili, mentre cambia solo la barra evidenziata e l’etichetta nelle fasce $2$ e $3$.`,
      `Scegli «Reticolo vuoto» ($V = 0$) e accendi lo strumento «p̂ψ»: trova l’unico $${m}$ per cui il resto nella quarta fascia va a zero (in banda $1$ è $${m} = 0$, nelle bande $2$ e $3$ è $${m} = \\pm 1$). Con «Elettrone libero» vedi che la parabola libera passa proprio sullo stato.`,
      `Scegli «Bordo di zona» ($${k} = \\pi/${a}$) per vedere la tangente orizzontale ($${v} = 0$); poi passa a «Flesso» (velocità massima sulla banda $1$) oppure a «Reticolo vuoto» in $${k} = \\pi/${a}$ per vedere che senza potenziale i due rami si incrociano con $|${v}| = 12{,}1 \\cdot 10^5$ m/s.`
    ],
    details: [
      {
        heading: `Dimostrazione di $\\psi_{k+G} = \\psi_k$ ed $E_{k+G} = E_k$ (r.${NB}794–811) e slide 17`,
        paragraphs: [
          'Partendo da ${\\psi_k(x) = e^{ikx}u_k(x)}$ e moltiplicando per ${1 = e^{iGx}e^{-iGx}}$, si riscrive ${\\psi_k(x) = e^{i(k+G)x}[e^{-iGx}u_k(x)]}$. Poiché $G$ è un vettore del reticolo reciproco (${e^{-iGa} = 1}$) e ${u_k(x+a) = u_k(x)}$, la parentesi ${u_{k+G}(x) \\equiv e^{-iGx}u_k(x)}$ è ancora periodica di periodo $a$: dunque ${\\psi_{k+G}(x) = \\psi_k(x)}$. Un vettore qualunque al posto di $G$ non conserverebbe la periodicità.',
          'Applicando $H$ a entrambe segue ${E_{k+G}\\psi_k = H\\psi_{k+G} = H\\psi_k = E_k\\psi_k}$, quindi ${E_{k+G} = E_k}$ (a meno di rinominare l’indice $n$).',
          'Imprecisione della slide 17 (r. 813–816): la nota a mano dice che $u_k$ e $u_{k+G}$ differiscono per una fase «arbitraria»; il fattore non è arbitrario, è esattamente ${e^{-i\\mathbf{G}\\cdot\\mathbf{r}}}$ (periodico, con lo stesso modulo $|u_k|$).'
        ]
      },
      {
        heading: `Dimostrazione con la condizione di Bloch (r.${NB}883–896) e slide 25`,
        paragraphs: [
          'Scrivendo ${\\mathbf{k}\' = \\mathbf{k} + \\mathbf{G}}$ con $\\mathbf{k}$ nella prima zona e usando ${e^{i\\mathbf{G}\\cdot\\mathbf{R}} = 1}$, si ha ${e^{i\\mathbf{k}\'\\cdot\\mathbf{R}} = e^{i\\mathbf{k}\\cdot\\mathbf{R}}}$. La condizione ${\\psi(\\mathbf{r}+\\mathbf{R}) = e^{i\\mathbf{k}\'\\cdot\\mathbf{R}}\\psi(\\mathbf{r})}$ coincide quindi con quella di $\\mathbf{k}$.',
          'Nota sulla slide 25 (r. 893–896): l’annotazione nel margine «$\\psi_{k+K}(r+R) = \\psi_k(r+R)$» va letta come «$\\psi_{k+K}$ e $\\psi_k$ soddisfano la stessa condizione (8.6), $\\psi(r+R) = e^{ik\\cdot R}\\psi(r)$» (le slide usano $K$ al posto di $G$).'
        ]
      },
      {
        heading: `Quasi-impulso $\\hbar k$ e commutatore $[\\hat{p}, V] \\neq 0$ (r.${NB}653–669, 787–790)`,
        paragraphs: [
          'Per l’elettrone libero $[\\hat{\\mathbf{p}}, H] = 0$ e le onde piane hanno quantità di moto definita $\\hbar\\mathbf{k}$. Nel cristallo la simmetria è solo discreta e ${[\\hat{\\mathbf{p}}, V(\\mathbf{r})] = -i\\hbar\\nabla V(\\mathbf{r}) \\neq 0}$: gli ioni scambiano impulso con l’elettrone, e $\\hat{\\mathbf{p}}\\psi_{n\\mathbf{k}} = \\hbar\\mathbf{k}\\psi_{n\\mathbf{k}} + e^{i\\mathbf{k}\\cdot\\mathbf{r}}(\\hbar/i)\\nabla u_{n\\mathbf{k}}$ non è un’equazione agli autovalori finché $u_{n\\mathbf{k}}$ non è costante.',
          'Le onde piane $e^{ikx}$ ed $e^{i(k+G)x}$ sono funzioni distinte con energie cinetiche diverse, mentre uno stato di Bloch le contiene tutte (${\\psi_k = \\sum_G c_G e^{i(k+G)x}}$): cambiare $k$ in $k+G$ cambia solo quale onda si chiama «di partenza».'
        ]
      },
      {
        heading: `Equazione per $u_k$, indice di banda $n$ (r.${NB}671–690) e reticolo perfetto (r.${NB}700–705)`,
        paragraphs: [
          'Sostituendo $\\psi_k = e^{ikx}u_k$ nell’equazione di Schrödinger, $e^{ikx}$ si semplifica e resta $H_k u_k = [\\frac{\\hbar^2}{2m_0}(\\frac{1}{i}\\nabla + \\mathbf{k})^2 + V(\\mathbf{r})]u_k = E_k u_k$ con $u_k$ periodica su una sola cella primitiva: problema hermitiano in volume finito con autovalori discreti numerati da $n = 1, 2, 3, \\dots$ e funzioni continue $E_n(\\mathbf{k})$.',
          'Risultato (contro Drude): gli stati $(n, \\mathbf{k})$ sono stazionari con velocità media ${\\mathbf{v}_n(\\mathbf{k}) = \\frac{1}{\\hbar}\\nabla_{\\mathbf{k}}E_n(\\mathbf{k})}$ costante. Un reticolo perfetto e fermo non produce resistività; la resistenza nasce soltanto da difetti, impurezze e vibrazioni termiche (fononi).'
        ]
      },
      {
        heading: 'Collegamenti con gli altri capitoli',
        paragraphs: [
          'Reticolo vuoto e schemi di zona: mostra i tre schemi (esteso, ridotto, periodico) e il ripiegamento dei rami $E_k$ nella prima zona.',
          'Elettroni quasi liberi e Metodo k·p: la sonda della massa efficace sulle sezioni a bande calcola sia la pendenza $v = (1/\\hbar)\\mathrm{d}E/\\mathrm{d}k$ sia la curvatura $m^* = \\hbar^2/(\\mathrm{d}^2E/\\mathrm{d}k^2)$.',
          'Drude: urti e legge di Ohm (capitolo Modelli di trasporto): confronta il cammino libero medio microscopico negli urti con gli ioni con la propagazione senza urti negli autostati di Bloch.'
        ]
      }
    ],
    foot: 'Il riquadro dei pesi $|c_G|^2$ viene dall’equazione centrale (11 onde piane sul potenziale $V_G$, $V_{2G}$); la sua lettura come probabilità dei valori $\\hbar(k+G)$ dell’impulso non è nella dispensa.'
  } satisfies GuideContent
} as const
