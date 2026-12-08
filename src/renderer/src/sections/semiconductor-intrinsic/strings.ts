/**
 * Testi in italiano della sezione «Bande, Fermi–Dirac e posizione di μ».
 * Fonte: slide del corso Parte 1 §§1–30, Parte 2 §§1–2.
 */
export const strings = {
  chapter: 'Semiconduttori',
  title: 'Bande, Fermi–Dirac e posizione di μ',
  toolsLabel: 'Strumenti su potenziale chimico e visualizzazione',
  asideLabel: 'Formula viva e guida alla sezione',

  tools: {
    muFree: 'μ libero',
    muFreeTitle: 'Trascina μ ovunque nel gap o ai bordi per vedere lo squilibrio di carica (slide 8–9)',
    amplifyTails: 'Amplifica code',
    amplifyTailsTitle: 'Rende visibili le code termiche in CB e VB anche a temperatura ambiente',
    balanceView: 'Bilancio log(n, p)',
    balanceViewTitle: 'Mostra log₁₀ n(μ) e log₁₀ p(μ) al posto delle parabole E(k)'
  },

  quickMu: {
    group: 'Posizioni rapide di μ',
    ev: 'μ su E_V',
    evTitle: 'Sposta μ al massimo della valenza (VBM): molte lacune, quasi zero elettroni',
    eq: 'Equilibrio (n = p)',
    eqTitle: 'Riporta μ nella posizione di equilibrio intrinseco (neutralità di carica)',
    ec: 'μ su E_C',
    ecTitle: 'Sposta μ al minimo della conduzione (CBM): molti elettroni, quasi zero lacune'
  },

  params: {
    eg: 'Gap E_g',
    me: 'Massa efficace DOS elettroni m_e*/m₀',
    mh: 'Massa efficace DOS lacune m_h*/m₀',
    tempK: 'Temperatura T'
  },

  presets: {
    label: 'Materiale',
    free: 'Parametri liberi',
    note: 'Masse DOS (includono le valli equivalenti; Kittel Cap. 8, Tab. 13.1)',
    item: (name: string, eg: string, me: string, mh: string): string =>
      `${name} · E_g = ${eg} eV · m_e* = ${me} · m_h* = ${mh}`
  },

  scene: {
    dosTag: 'Densità degli stati g(E) e distribuzione di Fermi–Dirac f(E)',
    dosAria: 'Grafico con asse orizzontale dell’energia E: densità degli stati in valenza e conduzione con sovrapposta la distribuzione di Fermi–Dirac. Clicca o trascina per spostare μ.',
    dosHint: 'clicca o trascina μ sull’asse E (frecce ←/→)',
    bandsTag: 'Bande paraboliche E(k) (asse E orizzontale allineato)',
    bandsAria: 'Dispersioni paraboliche E(k) in valenza e conduzione orientate lungo l’asse orizzontale E',
    bandsHint: 'curvature ∝ 1/m_h* (VB) e 1/m_e* (CB)',
    balanceTag: 'Bilancio di carica log₁₀ n(μ) e log₁₀ p(μ)',
    balanceAria: 'Andamento logaritmico delle concentrazioni di elettroni e lacune al variare di μ',
    balanceHint: 'l’incrocio fissa μ dove n = p (neutralità)',
    bandsCbLabel: 'CB',
    bandsVbLabel: 'VB',
    muLabel: 'μ',
    evLabel: 'E_V = 0',
    ecLabel: 'E_C = E_g',
    fermiLabel: 'f(E)',
    dosGcLabel: 'g_C(E)',
    dosGvLabel: 'g_V(E)',
    electronsLabel: 'elettroni n',
    holesLabel: 'lacune p',
    gapLabel: 'gap proibito',
    eAxis: 'E (eV)',
    kAxis: 'k (Å⁻¹)',
    dosAxis: 'g(E)',
    logAxis: 'log₁₀ (cm⁻³)',
    amplifiedBadge: (factor: string) => `code amplificate ×${factor}`,
    legendDos: 'DOS g_V(E), g_C(E)',
    legendFermi: 'Fermi–Dirac f(E, μ, T)',
    legendElectrons: 'elettroni in CB: f·g_C',
    legendHoles: 'lacune in VB: (1−f)·g_V',
    legendMu: 'potenziale chimico μ'
  },

  formula: {
    title: 'Formula viva',
    aria: 'Distribuzione di Fermi–Dirac: f di E uguale a 1 su 1 più esponenziale di E meno mu su k B T'
  },

  values: {
    neff: 'Densità effettive',
    carriers: 'Portatori (n, p)',
    intrinsic: 'Concentrazione intrinseca n_i',
    muPosition: 'Potenziale chimico μ',
    muEqNote: 'equilibrio (n = p)',
    chargeBalance: 'Neutralità di carica',
    chargePositive: 'carica + (p ≫ n): troppi stati VB svuotati',
    chargeNegative: 'carica − (n ≫ p): troppi stati CB occupati',
    chargeNeutral: 'neutro (n = p): equilibrio intrinseco',
    boltzmannWarning: 'μ vicino a un bordo: oltre il limite di Boltzmann'
  },

  theory: {
    title: 'Guida alla sezione',
    blocks: [
      {
        heading: 'L’idea',
        paragraphs: [
          'In un semiconduttore a $T = 0\\text{ K}$ la banda di valenza (VB) è piena e la banda di conduzione (CB) è vuota: nel gap tra $\\htmlData{q=E}{E_V} = 0$ e $\\htmlData{q=E}{E_C} = \\htmlData{q=E}{E_g}$ la densità degli stati $g(E)$ è nulla. A $\\htmlData{q=T}{T} > 0$ la distribuzione di Fermi–Dirac $\\htmlData{q=EF}{f(E,\\mu,T)}$ acquista code termiche larghe $\\sim 4k_B\\htmlData{q=T}{T}$ ($\approx 100\\text{ meV}$ a $300\\text{ K}$).',
          'Dove deve trovarsi $\\htmlData{q=EF}{\\mu}$? Per conservare la neutralità elettrica del cristallo, gli elettroni eccitati in CB ($\\htmlData{q=n}{n}$) devono uguagliare le lacune lasciate in VB ($\\htmlData{q=p}{p}$). Se $\\htmlData{q=EF}{\\mu}$ stesse su $E_V$ o su $E_C$, una banda si svuoterebbe/riempirebbe enormemente mentre l’altra resterebbe quasi intatta.'
        ]
      },
      {
        heading: 'Come intervengono i parametri',
        paragraphs: [
          'Allargando il gap $\\htmlData{q=E}{E_g}$, la coda di $\\htmlData{q=EF}{f(E)}$ decade ancora di più prima di toccare la CB e $\\htmlData{q=n}{n_i} \\propto e^{-\\htmlData{q=E}{E_g}/2k_B\\htmlData{q=T}{T}}$ crolla di ordini di grandezza. Alzando $\\htmlData{q=T}{T}$ la transizione di Fermi–Dirac si addolcisce e cresce l’eccitazione banda–banda.',
          'Le masse efficaci $\\htmlData{q=mstar}{m_e^*}$ e $\\htmlData{q=mh}{m_h^*}$ controllano l’ampiezza di $g_C(E)$ e $g_V(E)$ ($\\propto (m^*)^{3/2}$): se $\\htmlData{q=mh}{m_h^*} > \\htmlData{q=mstar}{m_e^*}$, $\\htmlData{q=EF}{\\mu}(T)$ sale leggermente sopra $E_g/2$ per bilanciare le due code.'
        ]
      },
      {
        heading: 'Cosa provare',
        paragraphs: [
          'Premi «$\\mu$ su $E_V$» e poi «$\\mu$ su $E_C$» (slide 8–9 del corso): vedrai esplodere l’area azzurra delle lacune $\\htmlData{q=p}{p}$ nel primo caso e l’area corallo degli elettroni $\\htmlData{q=n}{n}$ nel secondo, con un enorme squilibrio di carica. Poi premi «Equilibrio ($n = p$)».',
          'Attiva «Bilancio $\\log(n, p)$» per osservare le due rette logaritmiche: solo al loro incrocio $\\htmlData{q=n}{n}$ e $\\htmlData{q=p}{p}$ si equivalgono. Attiva «Amplifica code» (o alza $\\htmlData{q=T}{T}$ verso $1500\\text{ K}$) per vedere le code termiche anche all’equilibrio.'
        ]
      }
    ],
    details: {
      title: 'Dettagli formali',
      blocks: [
        {
          heading: 'Densità degli stati 3D e approssimazione di Boltzmann',
          paragraphs: [
            'Con zero di energia al VBM ($E_V = 0$, $E_C = \\htmlData{q=E}{E_g}$): $g_C(E) = \\frac{1}{2\\pi^2}(2\\htmlData{q=mstar}{m_e^*}/\\hbar^2)^{3/2}\\sqrt{E - E_g}$ per $E > E_g$ e $g_V(E) = \\frac{1}{2\\pi^2}(2\\htmlData{q=mh}{m_h^*}/\\hbar^2)^{3/2}\\sqrt{-E}$ per $E < 0$.',
            'Nel regime non degenere ($E_g - \\mu \\gg k_BT$ e $\\mu \\gg k_BT$), $f(E) \\simeq e^{-(E-\\mu)/k_BT}$ e $1 - f(E) \\simeq e^{(E-\\mu)/k_BT}$ danno $\\htmlData{q=n}{n} = N_C e^{-(E_g-\\mu)/k_BT}$ e $\\htmlData{q=p}{p} = N_V e^{-\\mu/k_BT}$, con $N_{C,V} = 2(m^* k_BT / 2\\pi\\hbar^2)^{3/2}$.'
          ]
        },
        {
          heading: 'Legge di azione di massa e potenziale chimico intrinseco',
          paragraphs: [
            'Il prodotto $\\htmlData{q=n}{n}\\htmlData{q=p}{p} = N_C N_V e^{-E_g/k_BT} = n_i^2$ è indipendente da $\\htmlData{q=EF}{\\mu}$. Imponendo $n = p$ segue $\\htmlData{q=EF}{\\mu}(T) = \\frac{E_g}{2} + \\frac{3}{4}k_BT\\ln(\\htmlData{q=mh}{m_h^*}/\\htmlData{q=mstar}{m_e^*})$.'
          ]
        }
      ]
    },
    foot: 'Fonte: slide del corso (Hofmann Cap. 7, Grosso–Parravicini Cap. 13), integrate con Ashcroft–Mermin Cap. 28 e Kittel Cap. 8. Preset a 300 K con masse DOS (valli equivalenti incluse per Si e Ge).'
  }
} as const
