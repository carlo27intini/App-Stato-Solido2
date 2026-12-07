/**
 * Stringhe della sezione «La forma di Bloch», pronte per la traduzione.
 * Fonti: dispensa Parte 3, §§ «Il teorema di Bloch» (r. 524–636) e «Elettroni quasi liberi» (r. 1457–1462).
 *
 * Regole sul markup:
 * - niente asterischi Markdown; `RichText` interpreta solo $…$ (KaTeX);
 * - tooltip e aria-label sono testo semplice, senza `_`, `^`, `{`, `}` («V di G», «u di k»);
 * - le chiavi `scene.canvas*` e `scene.*Math` finiscono su canvas (`drawMathText`/`drawRichText`), che
 *   disegna pedici e apici veri: il `_` o il `^` che si legge qui è sintassi, non testo a schermo.
 */
import type { GuideContent } from '../../ui/GuidePanel'

const psi = '\\htmlData{q=psi}{\\psi}'
const uk = '\\htmlData{q=psi}{u_k}'
const k = '\\htmlData{q=k}{k}'
const a = '\\htmlData{q=a}{a}'
const VG = '\\htmlData{q=VG}{V_G}'
const V2G = '\\htmlData{q=V2G}{V_{2G}}'
const E = '\\htmlData{q=E}{E}'
const Vx = '\\htmlData{q=VG}{V(x)}'

export const strings = {
  chapter: 'Teorema di Bloch',
  title: 'La forma di Bloch',
  toolsLabel: 'Strumenti della sezione',
  asideLabel: 'Formula viva e guida alla sezione',

  tools: {
    translate: 'Trasla di a',
    translateTitle:
      'Trasla ψ e u di un passo reticolare a e confronta ψ(x + a) con ψ(x) moltiplicata per il fattore di Bloch',
    imag: 'Parte immaginaria',
    imagTitle: 'Mostra anche le parti immaginarie di u e di ψ, tratteggiate',
    freeElectron: 'Elettrone libero',
    freeElectronTitle: 'Sovrappone le bande dell’elettrone libero (V = 0) al diagramma delle bande'
  },

  params: {
    a: 'Passo reticolare a',
    vG: 'Prima armonica V di G del potenziale',
    v2G: 'Seconda armonica V di 2G del potenziale',
    kFrac: 'Vettore d’onda k (in unità π/a)'
  },

  bandStepper: {
    label: 'Banda n',
    decrease: 'Scendi di banda',
    increase: 'Sali di banda'
  },

  presets: {
    label: 'Preset',
    free: 'Libero',
    items: {
      dispensa: 'Figura della dispensa (k = 2π/8a)',
      free: 'Senza potenziale (V = 0)',
      'zone-edge': 'Bordo di zona (k = π/a)',
      'zone-center': 'Centro di zona (k = 0)'
    } as Record<string, string>
  },

  scene: {
    realTag: 'Spazio reale (9 celle: x ∈ [−0,5a, 8,5a])',
    realAria:
      'Potenziale periodico V di x con gli ioni, parte periodica u di k, fasori e funzione di Bloch psi di k su nove celle.',
    realHintDefault: 'passa con il mouse su una cella per confrontare i punti equivalenti di u e di ψ',
    realHintHover: (cellPos: string) =>
      `punti equivalenti x₀ + na con x₀ = ${cellPos} a: uguali su u, diversi su ψ per il fattore di Bloch`,
    noteZeroVHigherBand:
      'Con $V = 0$ e $k$ nella prima zona, $u_k = e^{iGx}$: lo stato è l’onda piana $e^{i(k+G)x}$.',
    /** Stato degenere con V = 0: dice quale coppia di onde piane ha la stessa energia. */
    noteDegenerate: (pair: string) =>
      `Con $V = 0$ le onde $${pair}$ hanno la stessa energia: qui compare la combinazione reale scelta dal calcolo.`,
    ionsLabel: 'ioni',
    vLabel: 'V(x)',
    // etichette canvas: prefisso in tondo + matematica con pedici veri
    reWord: 'Re',
    imWord: 'Im',
    uMath: 'u_{k}(x)',
    psiMath: 'ψ_{k}(x)',
    envelopeLabel: '±|ψ| = ±|u_{k}|',
    cosLabel: 'cos kx',
    phasorRowLabel: 'e^{ikna}',
    repeatCells: (q: number) => (q === 1 ? 'ψ si ripete dopo 1 cella' : `ψ si ripete dopo ${q} celle`),
    translateSliding: 'Tψ(x) = ψ(x + Δx)',
    translateCopy: 'ψ(x + a)',
    translateFactor: 'e^{ika}ψ(x)',
    translateSame: 'coincidono',
    translateU: 'u(x + a) = u(x)',
    bandsTag: 'Bande Eₙ(k)',
    bandsHint: 'clicca o trascina per scegliere (n, k) · frecce della tastiera',
    bandsAria:
      'Diagramma delle bande E di n e k nella prima zona di Brillouin. Clic o trascinamento per scegliere banda e k; frecce per spostarsi.',
    energyAxis: 'E (eV)',
    kAxis: 'k (Å⁻¹)',
    bandsLegend: 'E_n(k)',
    freeLegend: 'elettrone libero E_k',
    e0: 'E_{0}'
  },

  formula: {
    title: 'Formula viva',
    aria: 'psi di n k uguale e alla i k x per u di n k; u periodica di passo a equivale a psi di x più a uguale e alla i k a per psi di x'
  },

  values: {
    waveVector: 'vettore d’onda',
    phaseKa: 'fase per cella ka',
    phaseFactor: 'fattore di Bloch',
    energy: 'energia Eₙ(k)',
    bandLabel: (n: number) => `banda ${n}`,
    repetition: 'periodicità di ψ',
    repeatYes: (q: number) => (q === 1 ? 'ψ si ripete dopo 1 cella' : `ψ si ripete dopo ${q} celle`),
    repeatBeyond: 'oltre 48 celle',
    wavelength: 'lunghezza d’onda',
    wavelengthInfinite: 'infinita (k = 0)',
    wavelengthCells: 'celle',
    zoneEdge: 'bordo di zona π/a',
    e0: 'energia libera al bordo',
    translationActive: 'traslazione di a',
    translationInactive: 'attiva «Trasla di a» per verificare'
  },

  guide: {
    title: 'Guida',
    idea: [
      `In un potenziale periodico $V(x+${a})=V(x)$, ogni autostato è un’onda piana modulata da una funzione con il periodo del reticolo: $${psi}(x) = e^{i${k}x}\\,${uk}(x)$ (dispensa, § «Il teorema di Bloch»).`,
      `Il teorema usa solo la periodicità di $V$ e non dice nulla sulle energie $${E}_n(${k})$, che vengono dai modelli: il potenziale a coseno serve soltanto ad avere una $${uk}$ vera da guardare.`,
      `Come leggere la scena: in rosso $${Vx}$ con gli ioni; in rosa $\\mathrm{Re}\\,${uk}$ (la parte periodica); in bianco $\\mathrm{Re}\\,\\psi$, dentro la fascia rosa $\\pm|\\psi| = \\pm|${uk}|$; il tratteggio giallo è $\\htmlData{q=k}{\\cos kx}$; le frecce gialle sono $\\htmlData{q=k}{e^{ikna}}$, cioè la fase di $\\psi$ sullo ione $n$. In generale $${uk}$ è complessa e $\\mathrm{Re}\\,\\psi = \\cos kx\\,\\mathrm{Re}\\,${uk} - \\sin kx\\,\\mathrm{Im}\\,${uk}$: la figura della dispensa disegna una $${uk}$ reale, e questo vale per $${k}$ piccolo nella banda più bassa.`
    ],
    parameters: [
      `$${k}$ sceglie di quanto ruota la fase da una cella alla successiva: $\\psi(x+${a}) = e^{i${k}${a}}\\,\\psi(x)$.`,
      `$${VG}$ e $${V2G}$ deformano $${uk}$ attorno agli ioni (con $${VG} < 0$ la carica si raccoglie sulle buche).`,
      `$${a}$ cambia l’energia di bordo $E_0 = \\hbar^2\\pi^2/2m_0a^2$: a parità di $${VG}$ il potenziale pesa di più rispetto all’energia cinetica e $${uk}$ si deforma di più. Il teorema non cambia.`,
      `$n$ sceglie la banda: nelle bande alte $${uk}$ oscilla di più, perché contiene onde piane con $G$ più grandi (con $V = 0$ è $e^{iGx}$). L’energia si misura dalla media del potenziale, $\\bar V = 0$: per questo $${E}$ può essere negativa.`
    ],
    tryThis: [
      `Con «Figura della dispensa» ($${k} = 2\\pi/8${a}$) conta le celle prima che $\\psi$ si ripeta: i fasori compiono un giro completo in 8 celle. Poi passa con il mouse su una cella: i punti equivalenti di $${uk}$ hanno la stessa altezza, quelli di $\\psi$ differiscono per $e^{i${k}${a}}$.`,
      `Con «Senza potenziale» (banda $n = 1$) $${uk}$ diventa piatta ($u_k = 1$); poi aumenta $|${VG}|$ per vedere la modulazione sugli ioni. Attiva «Elettrone libero»: le bande si staccano dalla parabola ai bordi di zona ($k = \\pm\\pi/a$) e al centro ($k = 0$), dove si aprono i gap.`,
      `Con «Bordo di zona» ($${k} = \\pi/${a}$) premi «Trasla di $a$»: $e^{i${k}${a}} = -1$ e $\\psi$ cambia segno a ogni cella.`
    ],
    details: [
      {
        heading: 'Dimostrazione con gli operatori di traslazione (8 passi)',
        paragraphs: [
          '1. L’unica ipotesi su $H = p^2/2m_0 + V(x)$ è $V(x+a) = V(x)$. 2. Traslando $x \\to x+a$ il termine cinetico non cambia e $V(x+a) = V(x)$, quindi anche $T\\psi(x) = \\psi(x+a)$ è soluzione alla stessa energia $E$.',
          '3. In termini dell’operatore discreto $T_{\\mathbf{R}}f(\\mathbf{r}) = f(\\mathbf{r}+\\mathbf{R})$, $[T_{\\mathbf{R}}, H] = 0$. 4. Le traslazioni commutano fra loro: $T_{\\mathbf{R}}T_{\\mathbf{R}\'} = T_{\\mathbf{R}+\\mathbf{R}\'}$.',
          '5. Operatori che commutano hanno autostati comuni: $H\\psi = E\\psi$ e $T_{\\mathbf{R}}\\psi = c(\\mathbf{R})\\psi$. 6. Poiché $|\\psi(\\mathbf{r}+\\mathbf{R})|^2 = |\\psi(\\mathbf{r})|^2$, segue $|c(\\mathbf{R})| = 1$.',
          '7. La regola di composizione $c(\\mathbf{R}+\\mathbf{R}\') = c(\\mathbf{R})c(\\mathbf{R}\')$ rende la fase lineare: $c(\\mathbf{R}) = e^{i\\mathbf{k}\\cdot\\mathbf{R}}$ (in 1D $c(a) = e^{ika}$). 8. Definendo $u(x) \\equiv e^{-ikx}\\psi(x)$ si verifica $u(x+a) = u(x)$, cioè $\\psi_k = e^{ikx}u_k$ e $T\\psi_k = e^{ika}\\psi_k$.'
        ]
      },
      {
        heading: 'Da $|c| = 1$ a $c = e^{i\\mathbf{k}\\cdot\\mathbf{R}}$ e forma in 3D',
        paragraphs: [
          'Il solo modulo $|c(\\mathbf{R})| = 1$ darebbe una fase $e^{i\\theta(\\mathbf{R})}$ qualunque: è la legge di gruppo $c(\\mathbf{R}+\\mathbf{R}\') = c(\\mathbf{R})c(\\mathbf{R}\')$ a imporre $\\theta$ lineare in $\\mathbf{R}$. Scrivendo $c(\\mathbf{a}_i) = e^{2\\pi i x_i}$ sui vettori primitivi si ottiene $\\mathbf{k} = x_1\\mathbf{b}_1 + x_2\\mathbf{b}_2 + x_3\\mathbf{b}_3$ con $x_i$ reali (condizioni periodiche di Born–von Karman).',
          'In tre dimensioni: $\\psi_{n\\mathbf{k}}(\\mathbf{r}+\\mathbf{R}) = e^{i\\mathbf{k}\\cdot\\mathbf{R}}\\,\\psi_{n\\mathbf{k}}(\\mathbf{r})$ per ogni vettore $\\mathbf{R}$ del reticolo di Bravais.'
        ]
      },
      {
        heading: 'La funzione d’onda non è periodica',
        paragraphs: [
          'Periodica è soltanto $u_{n\\mathbf{k}}(\\mathbf{r})$ e con essa la densità $|\\psi_{n\\mathbf{k}}(\\mathbf{r})|^2 = |u_{n\\mathbf{k}}(\\mathbf{r})|^2$. La $\\psi_{n\\mathbf{k}}$ accumula invece il fattore di fase $e^{i\\mathbf{k}\\cdot\\mathbf{R}}$ a ogni cella ed è periodica solo per $\\mathbf{k} = 0$ o per $\\mathbf{k}$ vettore del reticolo reciproco.'
        ]
      },
      {
        heading: 'Quando ψ si ripete (e perché il numero di celle salta)',
        paragraphs: [
          '$\\psi$ si ripete dopo $q$ celle solo se $ka/2\\pi$ è una frazione ridotta $p/q$. La lunghezza d’onda $\\lambda = 2\\pi/k$ vale $qa$ soltanto per $p = 1$; per $p > 1$ la fase compie $p$ giri in $q$ celle. Perciò, muovendo $k$ di un passo, $q$ salta (8, 48, 6, …) mentre $\\lambda$ varia con continuità: nei valori a destra sono scritte entrambe.'
        ]
      },
      {
        heading: 'Collegamenti e refusi delle slide',
        paragraphs: [
          'Collegamento con «Elettroni quasi liberi»: al bordo di zona ($k = \\pi/a$), le onde stazionarie $\\psi_c = e^{i\\pi x/a}(1 + e^{-2\\pi ix/a})$ e $\\psi_s = e^{i\\pi x/a}(1 - e^{-2\\pi ix/a})$ hanno esattamente la forma di Bloch.',
          'Refuso corretto dalla dispensa (slide 5): «Block wave function» sta per Bloch; il rimando alla «slide 55» per l’indice $n$ va letto come slide 24–25.'
        ]
      }
    ],
    foot: 'Il potenziale a coseno è un esempio scelto dall’app, calcolato come in «Elettroni quasi liberi» (equazione centrale); la figura della dispensa usa buche più strette.'
  } satisfies GuideContent
} as const
