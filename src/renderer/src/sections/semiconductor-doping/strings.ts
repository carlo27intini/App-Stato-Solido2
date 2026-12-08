/**
 * Testi in italiano della sezione «Drogaggio e modello idrogenoide».
 * Fonte: slide Parte 2 §§8–13, §§26–38.
 */
export const strings = {
  chapter: 'Semiconduttori',
  title: 'Drogaggio e modello idrogenoide',
  toolsLabel: 'Strumenti su drogaggio e funzione inviluppo',
  asideLabel: 'Formula viva e guida alla sezione',

  tools: {
    donor: 'Tipo n (donatore)',
    donorTitle: 'Impurità pentavalente (P, As, Sb): livello donatore E_d sotto E_c',
    acceptor: 'Tipo p (accettore)',
    acceptorTitle: 'Impurità trivalente (B, Al, Ga, In): livello accettore E_a sopra E_v',
    hydrogenRef: 'Confronto idrogeno (a₀)',
    hydrogenRefTitle: 'Mostra l’orbita microscopica dell’atomo di idrogeno nel vuoto (a₀ = 0,53 Å)',
    experimental: 'Dati reali (Fig. 13.5)',
    experimentalTitle: 'Confronta con le energie di ionizzazione sperimentali in Si e Ge'
  },

  params: {
    eg: 'Gap E_g',
    epsS: 'Costante dielettrica statica ε_s',
    mRatioDonor: 'Massa efficace elettrone m_c*/m₀',
    mRatioAcceptor: 'Massa efficace lacuna m_h*/m₀',
    a: 'Passo reticolare a'
  },

  presets: {
    label: 'Materiale',
    free: 'Parametri liberi',
    note: 'Si, Ge, GaAs da Tab. 13.1 e slide 37 (Grosso–Parravicini)',
    item: (name: string, eg: string, eps: string, a: string): string =>
      `${name} · E_g = ${eg} eV · ε_s = ${eps} · a = ${a} Å`
  },

  scene: {
    orbitTag: 'Spazio reale: reticolo cristallino e funzione inviluppo F(r)',
    orbitHintDonor: 'l’elettrone legato abbraccia molte celle (a_d ≫ a)',
    orbitHintAcceptor: 'la lacuna legata abbraccia molte celle (a_a ≫ a)',
    orbitAria: 'Rappresentazione del reticolo con impurità sostituente, cerchio del raggio idrogenoide efficace e profilo radiale della funzione inviluppo',
    levelsTag: 'Livello nel gap e confronto con misure reali',
    levelsHint: 'livello superficiale (decine di meV) vicino al bordo di banda',
    levelsAria: 'Diagramma del livello di impurità nel gap e scala ingrandita con i dati sperimentali di Ramdas e Rodriguez',
    rAxis: 'r (Å)',
    probAxis: 'P(r) / P_max',
    donorIon: '+',
    acceptorIon: '−',
    envelopeLabel: 'F(r)',
    probLabel: 'P(r) = 4πr²|F(r)|²',
    bohrLabel: 'H nel vuoto (a₀ = 0,53 Å)',
    expTitle: 'Misure reali (meV)',
    expUnavailable: 'Dati sperimentali disponibili per i preset Silicio e Germanio (Fig. 13.5)',
    modelLine: 'modello'
  },

  formula: {
    title: 'Formula viva',
    aria: 'Energia di legame idrogenoide schermata uguale a Rydberg per massa efficace su m zero diviso epsilon s al quadrato'
  },

  values: {
    binding: 'Energia di legame',
    level: 'Livello nel gap',
    radius: 'Raggio efficace',
    latticeRatio: 'Celle abbracciate',
    reduction: 'Riduzione vs 1 Ry (13,6 eV)',
    potentialAtA: 'Potenziale schermato a r = a',
    donorLabel: 'donatore (E_c − ε_d)',
    acceptorLabel: 'accettore (E_v + ε_a)'
  },

  theory: {
    title: 'Guida alla sezione',
    blocks: [
      {
        heading: 'L’idea',
        paragraphs: [
          'Sostituendo un atomo di Silicio (gruppo IV) con Fosforo o Arsenico (gruppo V), quattro elettroni formano i legami covalenti $sp^3$ e il quinto resta debolmente legato allo ione positivo $\\text{P}^+$. All’opposto, un atomo trivalente (B, Al, Ga) accetta un elettrone dalla valenza lasciando una lacuna legata allo ione $\\text{B}^-$.',
          'Due fattori del cristallo indeboliscono enormemente questo legame rispetto all’atomo di idrogeno nel vuoto ($13{,}6\\text{ eV}$, $a_0 = 0{,}53\\text{ Å}$): la schermatura dielettrica del reticolo $\\htmlData{q=epsS}{\\varepsilon_s}$ riduce il potenziale coulombiano, e la piccola massa efficace $\\htmlData{q=mstar}{m^*}$ alleggerisce il moto.'
        ]
      },
      {
        heading: 'Come intervengono i parametri',
        paragraphs: [
          'L’energia di legame scala come $\\varepsilon \\propto (m^*/m_0)/\\htmlData{q=epsS}{\\varepsilon_s^2}$: dividendo per $\\varepsilon_s^2 \\sim 140$ nel Silicio si passa da $13{,}6\\text{ eV}$ a poche decine di $\\text{meV}$ — livelli «superficiali» (shallow), facilmente ionizzabili già a temperatura ambiente ($k_B T \\approx 26\\text{ meV}$).',
          'Il raggio cresce invece come $a_I = a_0\\,\\htmlData{q=epsS}{\\varepsilon_s}/(m^*/m_0)$: raggiunge $20\\text{–}100\\text{ Å}$, abbracciando decine di celle $\\htmlData{q=a}{a}$. Proprio perché l’orbita è così estesa è lecito trattare il cristallo ospite come un dielettrico continuo $\\htmlData{q=epsS}{\\varepsilon_s}$!'
        ]
      },
      {
        heading: 'Cosa provare',
        paragraphs: [
          'Passa da Tipo n a Tipo p e confronta Silicio, Germanio e GaAs: nel GaAs ($\\htmlData{q=mstar}{m_c^*} = 0{,}063\\,m_0$) il raggio donatore $a_d$ supera i $100\\text{ Å}$ ($\\approx 200\\,a_0$) e l’energia di legame scende sotto i $5\\text{ meV}$.',
          'Attiva «Confronto idrogeno ($a_0$)» per vedere quanto sia minuscola l’orbita di Bohr nel vuoto rispetto alla funzione inviluppo $\\htmlData{q=psi}{F(r)}$ nel cristallo.',
          'Con i preset Silicio e Germanio, guarda a destra il confronto con le misure reali di Ramdas e Rodriguez: gli elementi più leggeri (Li, Sb, P, B) seguono da vicino il modello idrogenoide; quelli pesanti (Bi, In) mostrano scostamenti a corto raggio (correzioni di cella centrale).'
        ]
      }
    ],
    details: {
      title: 'Dettagli formali',
      blocks: [
        {
          heading: 'Funzione inviluppo (Grosso–Parravicini Cap. 13)',
          paragraphs: [
            'Espandendo la funzione d’onda dell’impurità sugli autostati di Bloch $\\phi(\\mathbf{r}) = \\sum_{n\'\\mathbf{k}\'} A_{n\'}(\\mathbf{k}\')\\psi_{n\'}(\\mathbf{k}\',\\mathbf{r})$, nell’ipotesi di una singola banda parabolica di massa $m_c^*$ e potenziale d’impurità liscio $V_I(\\mathbf{r})$, la trasformata di Fourier $\\htmlData{q=psi}{F(\\mathbf{r})} = V^{-1/2}\\sum_{\\mathbf{k}} A(\\mathbf{k})e^{i\\mathbf{k}\\cdot\\mathbf{r}}$ soddisfa un’equazione di Schrödinger idrogenoide effettiva.',
            'La densità radiale di probabilità $\\htmlData{q=psi}{P(r)} = 4\\pi r^2|F(r)|^2 = (4r^2/a_I^3)e^{-2r/a_I}$ ha il massimo esattamente a $r = a_I$. Le correzioni di cella centrale nascono quando $V_I(\\mathbf{r})$ vicino al nucleo dell’impurità devia da $-e^2/4\\pi\\varepsilon_0\\varepsilon_s r$.'
          ]
        }
      ]
    },
    foot: 'Fonte: slide del corso Parte 2 §§8–13 e §§26–38 (Hofmann Cap. 7, Grosso–Parravicini Cap. 13, Fig. 13.5 da Ramdas & Rodriguez 1981).'
  }
} as const
