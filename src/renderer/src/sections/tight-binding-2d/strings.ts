/**
 * Stringhe in italiano della sezione «Legami forti in 2D».
 */
export const strings = {
  title: 'Legami forti in 2D',
  lattice: {
    label: 'Reticolo',
    square: 'Quadrato',
    graphene: 'Grafene',
    squareTitle: 'Reticolo quadrato con un orbitale s per atomo (banda unica)',
    grapheneTitle: 'Grafene: nido d’ape con due atomi A e B per cella (bande π e π*)'
  },
  params: {
    t: 'integrale di salto',
    a: 'passo reticolare',
    aFixed: 'passo fisso $a = 2{,}46\\,\\text{Å}$ ($a_{\\mathrm{CC}} = 1{,}42\\,\\text{Å}$)',
    electronsLabel: 'Elettroni per cella'
  },
  tools: {
    fill: 'Riempimento',
    fillTitle: 'Mostra il livello di Fermi e la linea di Fermi sulla superficie',
    mass: 'Massa efficace',
    massTitle: 'Quadrato: paraboloide osculatore al fondo; grafene: massa da curvatura contro massa lineare',
    compare: 'Confronto',
    compareTitle: 'Quadrato: parabola dell’elettrone libero; grafene: cono di Dirac attorno a K'
  },
  views: {
    surface: {
      title: 'Superficie E(k)',
      hint: '$E(k_x, k_y)$ sulla prima zona di Brillouin',
      ariaLabel: 'Superficie 3D dell’energia E(k) sopra la prima zona di Brillouin',
      resetView: 'Vista iniziale',
      focusK: 'Vai a K',
      webglUnavailable: 'WebGL non è disponibile in questo ambiente: le altre due viste restano attive.',
      loading: 'Caricamento vista 3D…',
      legendAria: 'Legenda della superficie 3D',
      bandS: 'Banda $s$',
      bandPi: 'Banda $\\pi$',
      bandPiStar: 'Banda $\\pi^*$',
      bz: 'Prima zona',
      path: 'Cammino $\\mathbf{k}$',
      fermi: '$E_F$ (linea di Fermi)',
      paraboloid: 'Paraboloide osculatore',
      freeElectron: 'Elettrone libero',
      diracCone: 'Cono di Dirac'
    },
    bands: {
      title: 'Bande lungo il cammino',
      titleGraphene: 'Bande lungo il cammino e g(E)',
      ariaLabel: 'Diagramma delle bande lungo il cammino di alta simmetria',
      energyAxis: 'E (eV)',
      dosAxis: 'g(E)',
      legendAria: 'Legenda del diagramma a bande'
    },
    realSpace: {
      title: 'Spazio reale',
      ariaLabel: 'Reticolo bidimensionale nello spazio reale con cella primitiva',
      legendAria: 'Legenda dello spazio reale',
      atomS: 'Atomo (orbitale $s$)',
      atomA: 'Sottoreticolo A',
      atomB: 'Sottoreticolo B',
      cell: 'Cella primitiva',
      nn: 'Primi vicini $\\boldsymbol{\\delta}_i$'
    }
  },
  values: {
    heading: 'Valori',
    gamma: 'E(Γ)',
    x: 'E(X)',
    m: 'E(M)',
    k: 'E(K)',
    width: 'Larghezza W',
    selectedK: 'Stato $\\mathbf{k}$',
    selectedE: 'E(k)',
    vF: 'Velocità di Fermi $v_F$',
    vFOverC: '$v_F / c$',
    dosEf: '$g(E_F)$',
    fermiLevel: 'Livello di Fermi $E_F$',
    mStarBottom: '$m^*$ al fondo ($\\Gamma$)',
    mStarCurvature: '$m^*$ (curvatura)',
    mStarLinearDivergence: 'diverge (dispersione lineare)',
    mTilde: '$\\tilde{m} = \\hbar q / v_F$',
    grapheneFillingHint:
      'Banda $\\pi$ piena (2 elettroni $\\pi$ per cella): $E_F$ passa esattamente per i vertici $K$ e $K\'$ dove $g(E_F) = 0$ (semimetallo).'
  },
  theory: {
    heading: 'In breve',
    points: [
      'In due dimensioni $E(k_x, k_y)$ è una superficie sopra la prima zona di Brillouin: i diagrammi lungo $\\Gamma\\text{–}X\\text{–}M\\text{–}\\Gamma$ o $\\Gamma\\text{–}M\\text{–}K\\text{–}\\Gamma$ sono tagli di quella superficie.',
      'Nel reticolo quadrato la banda $s$ è larga $8t$; con 1 elettrone per cella $E_F = \\bar{E}_s$ e la linea di Fermi $|k_x| + |k_y| = \\pi/a$ è un quadrato ruotato di 45°.',
      'Nel grafene i due atomi equivalenti A e B per cella (come la catena biatomica con $E_A = E_B$) chiudono il gap: le bande $\\pi$ e $\\pi^*$ si toccano nei vertici $K$ e $K\'$ formando coni di Dirac, con $g(E_F) = 0$. Su una dispersione lineare $\\mathrm{d}^2E/\\mathrm{d}k^2 = 0$, quindi $m^*$ da curvatura diverge (mentre $\\tilde{m} = \\hbar q/v_F \\to 0$).'
    ],
    linkTitle: 'Collegamento con «Legami forti»',
    linkBody:
      'La formula del grafene è la stessa della catena biatomica A–B con $E_A = E_B = \\bar{E}_p$: l’equivalenza dei due sottoreticoli annulla il gap nei vertici $K$ e $K\'$.'
  }
} as const
