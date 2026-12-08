/**
 * Testi in italiano della sezione «Regimi in temperatura e legge di azione di massa».
 * Fonte: slide Parte 2 §§13–20 (Fig. 7.7, Fig. 13.8, Si:P 10¹⁵ cm⁻³).
 */
export const strings = {
  chapter: 'Semiconduttori',
  title: 'Regimi in temperatura e legge di massa',
  toolsLabel: 'Strumenti sui regimi di temperatura',
  asideLabel: 'Formula viva e guida alla sezione',

  tools: {
    donor: 'Tipo n (N_D)',
    donorTitle: 'Semiconduttore drogato con donatori (elettroni maggioritari)',
    acceptor: 'Tipo p (N_A)',
    acceptorTitle: 'Semiconduttore drogato con accettori (lacune maggioritarie)',
    linearScale: 'Scala lineare (n/N)',
    linearScaleTitle: 'Mostra la frazione di portatori su T lineare (come slide 17) al posto del grafico logaritmico di Arrhenius'
  },

  params: {
    tempK: 'Temperatura T',
    logDopDonor: 'Drogaggio log₁₀ N_D',
    logDopAcceptor: 'Drogaggio log₁₀ N_A',
    eg: 'Gap E_g',
    epsIonDonor: 'Ionizzazione donatore ε_d',
    epsIonAcceptor: 'Ionizzazione accettore ε_a'
  },

  presets: {
    label: 'Campione',
    free: 'Parametri liberi',
    note: 'Neutralità esatta con degenerazione g_d = 2, g_a = 4 (Ashcroft–Mermin Cap. 28)',
    item: (name: string, eg: string, eps: string): string =>
      `${name} · E_g = ${eg} eV · ε = ${eps} meV`
  },

  scene: {
    arrheniusTag: 'Concentrazione dei portatori vs 1000/T (Fig. 7.7b / 13.8)',
    arrheniusHint: 'clicca o trascina la temperatura T (sinistra = alta T, destra = bassa T)',
    arrheniusAria: 'Grafico logaritmico della concentrazione di elettroni e lacune rispetto a 1000/T con i tre regimi: intrinseco, estrinseco e freeze-out',
    linearTag: 'Frazione ionizzata rispetto alla temperatura T (slide 17)',
    linearHint: 'plateau estrinseco attorno a 300 K: stabilità operativa dei dispositivi',
    linearAria: 'Frazione normalizzata dei portatori maggioritari rispetto alla temperatura in Kelvin',
    muTag: 'Posizione del potenziale chimico μ(T) nel gap e schema delle bande',
    muHint: 'a bassa T vicino al livello drogante, ad alta T converge verso metà gap',
    muAria: 'Andamento del potenziale chimico nel gap in funzione della temperatura e schema dei livelli occupati',
    invTAxis: '1000/T (K⁻¹)',
    tAxis: 'T (K)',
    logAxis: 'log₁₀ (cm⁻³)',
    fracAxis: 'portatori / N',
    regimeIntrinsic: 'intrinseco',
    regimeExtrinsic: 'estrinseco (saturazione)',
    regimeFreezeOut: 'freeze-out',
    legendN: 'elettroni n',
    legendP: 'lacune p',
    legendNi: 'intrinseco n_i',
    legendMu: 'potenziale chimico μ(T)',
    legendImpurity: 'livello impurità'
  },

  formula: {
    title: 'Formula viva',
    aria: 'Equazione di neutralità di carica: n più N A meno uguale a p più N D più'
  },

  values: {
    regime: 'Regime corrente',
    regimes: {
      'freeze-out': 'Freeze-out (ionizzazione parziale)',
      extrinsic: 'Estrinseco / saturazione (stabile)',
      intrinsic: 'Intrinseco (eccitazione banda–banda)'
    },
    mu: 'Potenziale chimico μ(T)',
    majority: 'Portatori maggioritari',
    minority: 'Portatori minoritari',
    ionization: 'Frazione ionizzata',
    intrinsicVal: 'Intrinseco n_i(T)'
  },

  theory: {
    title: 'Guida alla sezione',
    blocks: [
      {
        heading: 'L’idea',
        paragraphs: [
          'Un semiconduttore drogato rimane elettricamente neutro a ogni temperatura: la carica negativa libera più gli accettori ionizzati deve bilanciare la carica positiva delle lacune più i donatori ionizzati. Al variare di $\\htmlData{q=T}{T}$ il potenziale chimico $\\htmlData{q=EF}{\\mu}(\\htmlData{q=T}{T})$ si aggiusta automaticamente per soddisfare questa condizione.',
          'Ne nascono tre regimi netti (slide 15–16): a bassissima temperatura (freeze-out) le impurità trattengono i loro portatori; a temperatura intermedia (regione estrinseca) tutte le impurità sono ionizzate e i portatori restano fissi a $\\approx N_D$ (o $N_A$); ad alta temperatura l’eccitazione termica attraverso $\\htmlData{q=E}{E_g}$ supera il drogaggio e il comportamento torna intrinseco.'
        ]
      },
      {
        heading: 'Come intervengono i parametri',
        paragraphs: [
          'Aumentando il drogaggio $\\htmlData{q=n}{N_D}$ (o $\\htmlData{q=p}{N_A}$), il plateau estrinseco si alza e si allarga verso temperature più alte: serve più energia termica prima che $n_i(T)$ raggiunga $N_D$.',
          'Allargando $\\htmlData{q=E}{E_g}$ si sposta a sinistra (verso $T$ maggiori) la salita intrinseca di pendenza $-E_g/2$, mentre $\\htmlData{q=Ei}{\\varepsilon_d}$ controlla la pendenza $-\\varepsilon_d/2$ nel freeze-out e la temperatura di completa ionizzazione.'
        ]
      },
      {
        heading: 'Cosa provare',
        paragraphs: [
          'Con il campione Si : P ($10^{15}\\text{ cm}^{-3}$), osserva il plateau piatto tra $\\sim 130\\text{ K}$ e $450\\text{ K}$: è la finestra di stabilità che rende possibili i dispositivi elettronici a temperatura ambiente. Guarda come i portatori minoritari $\\htmlData{q=p}{p} = n_i^2 / N_D$ crollano sotto $n_i$.',
          'Trascina $\\htmlData{q=T}{T}$ da $30\\text{ K}$ a $900\\text{ K}$ (o attiva «Scala lineare ($n/N$)» per vedere la curva della slide 17) e segui il potenziale chimico $\\htmlData{q=EF}{\\mu}$ che scende da sopra $E_d$ fino a metà gap.',
          'Confronta Si ($E_g = 1{,}12\\text{ eV}$) con Ge ($E_g = 0{,}66\\text{ eV}$): nel Germanio il regime intrinseco arriva già poco sopra $300\\text{ K}$!'
        ]
      }
    ],
    details: {
      title: 'Dettagli formali',
      blocks: [
        {
          heading: 'Statistica delle impurità e legge di azione di massa',
          paragraphs: [
            'Per la repulsione coulombiana locale sullo stesso sito donatore, un atomo donatore può ospitare $0$ oppure $1$ elettrone (con spin $\\uparrow$ o $\\downarrow$): dalla funzione di gran partizione segue $N_D^+ = N_D / [1 + 2\\exp((\\mu - E_d)/k_BT)]$ (Ashcroft–Mermin Cap. 28).',
            'Nel regime non degenere vale sempre $\\htmlData{q=n}{n}\\htmlData{q=p}{p} = n_i^2$: aumentando i portatori maggioritari per drogaggio, i portatori minoritari si riducono per ricombinazione nella stessa misura.'
          ]
        }
      ]
    },
    foot: 'Fonte: slide del corso Parte 2 §§13–20 (Hofmann Fig. 7.7, Ibach–Lüth Fig. 13.8, Si:P slide 17), integrate con Ashcroft–Mermin Cap. 28.'
  }
} as const
