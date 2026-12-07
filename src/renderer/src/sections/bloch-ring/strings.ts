/**
 * Stringhe della sezione «Anello di N atomi e k permessi», pronte per la traduzione.
 * Fonti: dispensa Parte 3, r. 631–647, 707–766; fig. `anello`.
 *
 * Regole sul markup:
 * - niente asterischi Markdown; `RichText` interpreta solo $…$ (KaTeX);
 * - tooltip e aria-label sono testo semplice, senza `_`, `^`, `{`, `}`;
 * - le chiavi usate su canvas passano per `drawMathText`/`drawRichText`.
 */
import type { GuideContent } from '../../ui/GuidePanel'

const psi = '\\htmlData{q=psi}{\\psi}'
const uk = '\\htmlData{q=psi}{u_k}'
const k = '\\htmlData{q=k}{k}'
const s = '\\htmlData{q=k}{s}'
const C = '\\htmlData{q=k}{C}'
const a = '\\htmlData{q=a}{a}'
const VG = '\\htmlData{q=VG}{V_G}'
const E = '\\htmlData{q=E}{E}'
const NB = '\u00A0'

export const strings = {
  chapter: 'Teorema di Bloch',
  title: 'Anello di N atomi e k permessi',
  toolsLabel: 'Strumenti della sezione',
  asideLabel: 'Formula viva e guida alla sezione',

  tools: {
    tour: 'Fai il giro',
    tourTitle: 'Esegue N traslazioni di passo a lungo l’anello e mostra C, C², … fino al ritorno sull’atomo 0',
    freeK: 'k qualunque',
    freeKTitle: 'Sostituisce s con un cursore continuo di k per verificare che per k non permessi l’onda non si chiude'
  },

  params: {
    nCells: {
      label: 'Celle N',
      decrease: 'Riduci il numero di celle N',
      increase: 'Aumenta il numero di celle N'
    },
    s: {
      label: 'Indice s',
      decrease: 'Diminuisci indice s',
      increase: 'Aumenta indice s'
    },
    band: {
      label: 'Banda n',
      decrease: 'Scendi di banda',
      increase: 'Sali di banda'
    },
    a: 'Passo reticolare a',
    vG: 'Prima armonica V di G del potenziale',
    kFrac: 'Vettore d’onda k continuo (in unità π/a)'
  },

  scene: {
    ringTag: 'Anello',
    ringAria: 'Anello di N atomi con frecce di fase e parte reale di psi come scostamento radiale.',
    ringHintDefault: `condizione periodica sull’anello di lunghezza $L = N${a}$: $${psi}(x + N${a}) = ${psi}(x)$`,
    ringHintFreeKAllowed: `questo $${k}$ soddisfa $e^{i${k}N${a}} = 1$: l’onda si chiude sull’anello`,
    ringNoteForbidden: `$e^{i${k}N${a}} \\neq 1$: stato non ammesso sull’anello (salto nella giunzione)`,
    ringNoteDegenerate:
      `$${VG} = 0$: qui due bande hanno la stessa energia. Sono due stati distinti, le onde $e^{iqx}$ ed $e^{-iqx}$, con la stessa parte reale: per questo la figura è uguale.`,
    ringNoteFolded:
      `$${k}$ e $${k} - G$: stesso $${C}$, stesso stato; frecce uguali, quanti lobi lo decide la banda.`,
    ringNoteTourDone: (n: number) => `giro completato in ${n} passi: $${C}^{${n}} = 1$`,
    ringNoteTourForbidden: `dopo $N$ passi la fase non torna a quella di partenza: $e^{i${k}N${a}} \\neq 1$`,
    ringZeroLegend: 'cerchio: Re ψ = 0',
    ringWaveLegend: 'Re ψ(x)',
    ringArrowLegend: 'fasi $C^{j} = e^{ikja}$',
    ringJunctionLabel: 'giunzione',
    ringPeriodLabel: 'x + Na ≡ x',
    allowedTag: 'k permessi',
    allowedHint: 'clicca su un punto o sull’asse per scegliere s e banda',
    allowedAria:
      'Diagramma delle bande E di n e k e asse dei k permessi nella prima zona di Brillouin. Clicca per scegliere s o banda.',
    energyAxis: 'E (eV)',
    kAxis: 'k (π/a)',
    deltaKLabel: 'Δk = 2π/(Na)',
    counterText: (n: number) =>
      `N = ${n} celle → ${n} valori di k → ogni banda: ${n} livelli, ${2 * n} posti con lo spin`
  },

  formula: {
    title: 'Formula viva',
    aria: 'psi di x più N a uguale e alla i k N a per psi di x uguale psi di x, implica k uguale 2 pi greco s diviso N a per s da 0 a N meno 1'
  },

  values: {
    waveVector: 'vettore d’onda k',
    kReduced: 'k ridotto (1ª zona)',
    deltaK: 'passo Δk',
    stepFactor: 'fattore di passo C',
    energy: 'energia Eₙ(k)',
    bandLabel: (n: number) => `banda ${n}`,
    counting: 'stati per banda',
    countingValue: (n: number) => `${n} livelli, ${2 * n} posti`,
    tourStatus: 'giro completo Cᴺ',
    tourIdle: 'premi «Fai il giro»',
    tourForbidden: `$e^{i${k}N${a}} \\neq 1$ (aperto)`
  },

  guide: {
    title: 'Guida',
    idea: [
      `Chiudere il cristallo di $N$ celle ad anello (condizioni periodiche $${psi}(x+N${a})=${psi}(x)$) non cambia la fisica di un cristallo grande, ma rende contabili gli stati: $N$ celle danno esattamente $N$ valori permessi di $ {${k} = 2\\pi ${s}/(N${a})}$, spaziati di $ {\\Delta ${k} = 2\\pi/L}$.`,
      `Come leggere la scena: l’atomo $j$, in $ {x = j${a}}$ con $ {j = 0, 1, \\dots, N-1}$, è un punto grigio sul cerchio di riferimento (dove $ {\\mathrm{Re}\\,${psi} = 0}$). La freccia sull’atomo $j$ è il numero complesso $\\htmlData{q=k}{C^j = e^{ikj${a}}}$ nel piano complesso: verso destra fase $0$, verso l’alto fase $\\pi/2$. L’onda bianca è $\\mathrm{Re}\\,${psi}(x)$; in basso le bande $${E}_1(${k}), ${E}_2(${k})$ mostrano gli $N$ livelli e i $2N$ posti.`
    ],
    parameters: [
      `$N$ fissa quanti $${k}$ ci sono e quanto sono vicini $({\\Delta ${k} = 2\\pi/N${a}})$: portando $N$ a $32$ i punti si infittiscono fino a sembrare continui, ma restano $ {N = 32}$ livelli e $64$ posti. L’anello a schermo non è in scala, quindi con $N$ grande gli atomi si avvicinano ma $${a}$ resta lo stesso.`,
      `$${s}$ sceglie lo stato in $0\\dots N-1$: $-\\pi/${a}$ e $\\pi/${a}$ differiscono di $ {G = 2\\pi/${a}}$ e danno lo stesso $ {${C} = -1}$, quindi sono lo stesso stato e si contano una volta (con $N$ dispari nessun $k$ permesso cade sul bordo). Con «k qualunque» un cursore continuo sostituisce $${s}$.`,
      `$${a}$ scala la cella e il bordo $\\pi/${a}$; $${VG}$ (con media $ {\\bar V = 0}$, per cui $${E}$ può essere negativa) cambia soltanto la forma delle bande e di $${uk}$, non il numero di stati.`
    ],
    tryThis: [
      `Con $ {N = 8}$, premi «Fai il giro» per $ {${s} = 1}$${NB}$({${C} = 0{,}71 + 0{,}71i})$ e poi per $ {${s} = 4}$${NB}$({${C} = -1})$: a ogni passo la traslazione moltiplica per $${C}$ e dopo $N$ passi la freccia torna dov’era${NB}$({${C}^8 = 1})$.`,
      `Attiva «k qualunque», sposta $${k}$ tra due valori permessi e osserva la giunzione in cima all’anello: $ {e^{i${k}N${a}} \\neq 1}$, l’onda non si chiude.`,
      `Con $ {N = 8}$ e $ {${s} = 5}$ passa dalla banda $1$ alla $2$: le frecce restano uguali, l’onda passa da $3$ a $5$ lobi. $e^{i1{,}25\\pi x/${a}}$ ed $e^{-i0{,}75\\pi x/${a}}$ coincidono sugli atomi, perché differiscono per $e^{iGx}$, che vale $1$ su ogni $ {x = j${a}}$; quel fattore è periodico e finisce in $${uk}$. Quale delle due onde domina lo decide la banda.`
    ],
    details: [
      {
        heading: `Dimostrazione con l’anello di Kittel (dispensa,${NB}r.${NB}711–730)`,
        paragraphs: [
          'Su un anello di $N$ atomi a passo $a$ nessuna posizione è privilegiata: per stati non degeneri ${T\\psi(x) = \\psi(x+a) = C\\,\\psi(x)}$ con $C$ costante. Ripetendo la traslazione $N$ volte si torna al punto di partenza: ${\\psi(x+Na) = C^N\\psi(x) = \\psi(x)}$, quindi ${C^N = 1}$ e ${C = e^{i2\\pi s/N}}$ per ${s = 0, 1, \\dots, N-1}$.',
          'La funzione di prova ${\\psi(x) = u_k(x)e^{i2\\pi sx/(Na)}}$ con ${u_k(x+a) = u_k(x)}$ soddisfa ${\\psi(x+a) = C\\psi(x)}$: con ${k = 2\\pi s/(Na)}$ si ottengono insieme la forma di Bloch e gli $N$ valori permessi. I punti $-\\pi/a$ e $+\\pi/a$ danno lo stesso stato e si contano una sola volta.'
        ]
      },
      {
        heading: `Argomento di Alonso–Finn e refuso della slide 14 (r.${NB}739–760)`,
        paragraphs: [
          'Dall’uguaglianza delle densità ${|\\psi(x)|^2 = |\\psi(x+a)|^2}$ (per stati non degeneri) segue ${\\psi(x) = C\\,\\psi(x+a)}$ con ${|C| = 1}$, cioè ${C = e^{ika}}$. Moltiplicando per $e^{+ikx}$ si ottiene ${e^{ikx}\\psi(x)} = {e^{ik(x+a)}\\psi(x+a)}$: definendo ${u(x) \\equiv e^{ikx}\\psi(x)}$ periodica di periodo $a$, segue ${\\psi(x) = u(x)\\,e^{-ikx}}$.',
          'Refuso corretto dalla dispensa (slide 14): la slide scrive ${\\exp(-ikx)\\exp(ika)\\psi(x+a)}$ ${= \\exp(ik[x+a])\\psi(x+a)}$, con un segno sbagliato $({e^{-ikx}e^{ika} = e^{-ik(x-a)}})$; bisogna moltiplicare per $e^{+ikx}$. Il segno all’esponente di ${\\psi = u e^{-ikx}}$ dipende solo dalla convenzione ${\\psi(x) = e^{ika}\\psi(x+a)}$ invece di ${\\psi(x+a) = e^{ika}\\psi(x)}$.'
        ]
      },
      {
        heading: `Limiti delle dimostrazioni semplici (r.${NB}762–765)`,
        paragraphs: [
          'Le dimostrazioni semplici valgono soltanto per stati non degeneri: da ${|\\psi(x)| = |\\psi(x+a)|}$ non segue in generale ${\\psi(x) = C\\,\\psi(x+a)}$ con $C$ costante indipendente da $x$, perché combinazioni degeneri possono accumulare una fase dipendente da $x$. Inoltre $k$ compare solo come parametro e soltanto la forma d’onda piana suggerisce che sia un vettore d’onda. La dimostrazione rigorosa con gli operatori di traslazione ${[T_{\\mathbf{R}}, H] = 0}$ è nella sezione «La forma di Bloch».'
        ]
      },
      {
        heading: `Condizioni di Born–von Karman e collegamenti (r.${NB}634–635, 646, 688)`,
        paragraphs: [
          'In tre dimensioni le condizioni periodiche di Born–von Karman su ${N_1 \\times N_2 \\times N_3}$ celle impongono ${\\psi(\\mathbf{r}+N_i\\mathbf{a}_i) = \\psi(\\mathbf{r})}$, rendendo reali i coefficienti $x_i$ di ${\\mathbf{k} = \\sum_i x_i\\mathbf{b}_i}$ (in una dimensione è proprio ${k = 2\\pi s/(Na)}$, cioè ${x = s/N}$) e dando ${N = N_1 N_2 N_3}$ stati per banda $(2N$ posti con lo spin).',
          `Collegamenti: nella dispensa, «Il punto di vista del chimico» (r.${NB}146–186) ottiene lo stesso conteggio $(N$ atomi con un orbitale danno $N$ livelli e $2N$ posti); nelle sezioni a bande, lo strumento «Riempimento» usa questi $2N$ posti per collocare gli elettroni e il livello di Fermi $E_F$.`
        ]
      }
    ],
    foot: 'Il potenziale ${V(x) = 2V_G\\cos(2\\pi x/a)}$ $(con\\text{ } {\\bar V = 0})$ è risolto con l’equazione centrale a 11 onde piane come in «Elettroni quasi liberi»; la disposizione dell’anello segue la figura «anello» della dispensa.'
  } satisfies GuideContent
} as const
