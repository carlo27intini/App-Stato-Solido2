/**
 * Stringhe della sezione «La forma di Bloch», pronte per la traduzione.
 * Fonti: dispensa Parte 3, §§ «Il teorema di Bloch» (r. 524–636) e «Elettroni quasi liberi» (r. 1457–1462).
 * Niente asterischi Markdown nelle stringhe: RichText interpreta solo $…$.
 */
import type { GuideContent } from '../../ui/GuidePanel'

const psi = '\\htmlData{q=psi}{\\psi}'
const uk = '\\htmlData{q=psi}{u_k}'
const k = '\\htmlData{q=k}{k}'
const a = '\\htmlData{q=a}{a}'
const VG = '\\htmlData{q=VG}{V_G}'
const V2G = '\\htmlData{q=V2G}{V_{2G}}'
const E = '\\htmlData{q=E}{E}'

export const strings = {
  chapter: 'Teorema di Bloch',
  title: 'La forma di Bloch',
  toolsLabel: 'Strumenti della sezione',
  asideLabel: 'Formula viva e guida alla sezione',

  tools: {
    translate: 'Trasla di a',
    translateTitle: 'Trasla ψ e u_k di un passo reticolare a verso sinistra e confronta con e^{ika}ψ(x)',
    imag: 'Parte immaginaria',
    imagTitle: 'Mostra anche Im u_k e Im ψ_k tratteggiate',
    freeElectron: 'Elettrone libero',
    freeElectronTitle: 'Sovrappone i rami liberi E_k (V = 0) sul diagramma delle bande'
  },

  params: {
    a: 'Passo reticolare a',
    vG: 'Prima armonica V_G del potenziale',
    v2G: 'Seconda armonica V_{2G} del potenziale',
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
    realAria: 'Potenziale periodico V(x) con gli ioni, parte periodica u_k(x), fasori e funzione di Bloch Re ψ_k(x) su otto celle.',
    realHintDefault: 'passa su una cella di u_k per confrontare punti equivalenti',
    realHintHover: (cellPos: string) => `punto equivalente x₀ + na (x₀ = ${cellPos} a) evidenziato in tutte le celle`,
    noteZeroVHigherBand:
      'Con $V = 0$ nello schema ridotto $u = e^{iGx}$: è l’onda piana $e^{i(k+G)x}$, vedi «Quasi-impulso, $k + G$ e velocità».',
    noteDegenerate: 'Stato degenere ($V = 0$): qualunque combinazione lineare è autostato.',
    ionsLabel: 'ioni',
    vLabel: 'V(x)',
    uLabel: 'u_k(x)',
    psiLabel: 'Re ψ_k(x)',
    cosLabel: 'cos kx',
    phasorFactor: '×e^{ika}',
    repeatCells: (q: number) => (q === 1 ? 'ψ si ripete dopo 1 cella' : `ψ si ripete dopo ${q} celle`),
    translateSliding: 'Tψ(x) = ψ(x + Δx)',
    translateDone: 'ψ(x + a) = e^{ika}ψ(x)',
    bandsTag: 'Bande Eₙ(k)',
    bandsHint: 'clicca o trascina per scegliere (n, k) · frecce della tastiera',
    bandsAria: 'Diagramma E_n(k) nella prima zona di Brillouin. Clic o trascinamento per scegliere banda e k; frecce per spostarsi.',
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
    energy: 'energia E_n(k)',
    bandLabel: (n: number) => `banda ${n}`,
    repetition: 'periodicità di ψ',
    repeatYes: (q: number) => (q === 1 ? 'ψ si ripete dopo 1 cella' : `ψ si ripete dopo ${q} celle`),
    repeatBeyond: 'oltre 48 celle',
    zoneEdge: 'bordo di zona π/a',
    e0: 'energia libera al bordo',
    translationActive: 'traslazione di a',
    translationEq: 'Tψ = e^{ika}ψ',
    translationInactive: 'attiva «Trasla di a» per verificare'
  },

  guide: {
    title: 'Guida',
    idea: [
      `In un potenziale periodico $V(x+${a})=V(x)$, ogni autostato è un’onda piana modulata da una funzione con il periodo del reticolo: $${psi}(x) = e^{i${k}x}\\,${uk}(x)$ (dispensa, § «Il teorema di Bloch»).`,
      `Il teorema usa solo la periodicità di $V$ e non dice nulla sulle energie $${E}_n(${k})$, che vengono dai modelli.`
    ],
    parameters: [
      `$${k}$ sceglie di quanto ruota la fase da una cella alla successiva: $\\psi(x+${a}) = e^{i${k}${a}}\\,\\psi(x)$.`,
      `$${VG}$ e $${V2G}$ deformano $${uk}$ attorno agli ioni (con $${VG} < 0$ la carica si raccoglie sulle buche).`,
      `$${a}$ cambia la scala della cella e l’energia di bordo $E_0,$ ma non la forma del teorema.`
    ],
    tryThis: [
      `Con «Figura della dispensa» ($${k} = 2\\pi/8${a}$) conta le celle prima che $${psi}$ si ripeta: i fasori compiono un giro completo in 8 celle.`,
      `Con «Senza potenziale» (sulla banda $n = 1$) $${uk}$ diventa piatta ($u_k = 1$); poi aumenta $|${VG}|$ per vedere la modulazione sugli ioni.`,
      `Con «Bordo di zona» ($${k} = \\pi/${a}$) premi «Trasla di $a$»: $e^{i${k}${a}} = -1$ e $${psi}$ cambia segno a ogni cella.`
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
        heading: 'Da |c| = 1 a c = e^{ik·R} e forma in 3D',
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
        heading: 'Collegamenti e refusi delle slide',
        paragraphs: [
          'Collegamento con «Elettroni quasi liberi»: al bordo di zona ($k = \\pi/a$), le onde stazionarie $\\psi_c = e^{i\\pi x/a}(1 + e^{-2\\pi ix/a})$ e $\\psi_s = e^{i\\pi x/a}(1 - e^{-2\\pi ix/a})$ hanno esattamente la forma di Bloch.',
          'Refuso corretto dalla dispensa (slide 5): «Block wave function» sta per Bloch; il rimando alla «slide 55» per l’indice $n$ va letto come slide 24–25.'
        ]
      }
    ],
    foot: 'Il potenziale a coseno è un esempio scelto dall’app (equazione centrale a 11 onde piane); la figura della dispensa usa buche più strette.'
  } satisfies GuideContent
} as const
