// Stringhe del guscio dell'app (barra laterale, capitoli). Ogni sezione ha il
// proprio file di stringhe in sections/<sezione>/strings.ts.
import { SECTIONS } from './sections/registry'

export const shellStrings = {
  appName: 'Fisica dello stato solido',
  appNote: 'Simulatore interattivo',
  navLabel: 'Capitoli e sezioni',
  upcomingTitle: 'In arrivo',
  unavailableHint: 'Sezione non ancora disponibile',
  openNav: 'Apri l’indice delle sezioni',
  closeNav: 'Chiudi l’indice delle sezioni',
  goHome: 'Torna ai capitoli',
  // Calcolata a ogni lettura dal registro (che importa queste stringhe: niente valore fisso).
  get footnote(): string {
    const count = (chapterId: string): string => {
      const all = SECTIONS.filter((x) => x.chapterId === chapterId)
      const ready = all.filter((x) => x.component !== null).length
      return `${ready}/${all.length}`
    }
    return `Capitoli attivi: Cristallografia (${count('crystallography')}), Reticolo reciproco e diffrazione (${count('reciprocal-diffraction')}), Modelli di trasporto (${count('transport')}), Teorema di Bloch (${count('bloch')}), Teoria delle bande (${count('bands')}), Semiconduttori (${count('semiconductors')}) e Fononi (${count('phonons')}).`
  },
  chapters: {
    bloch: 'Teorema di Bloch',
    bands: 'Teoria delle bande',
    semiconductors: 'Semiconduttori',
    phonons: 'Fononi',
    transport: 'Modelli di trasporto',
    crystallography: 'Cristallografia',
    reciprocal: 'Reticolo reciproco e diffrazione'
  },
  sections: {
    blochForm: 'La forma di Bloch',
    blochRing: 'Anello di N atomi e k permessi',
    blochMomentum: 'Quasi-impulso, k + G e velocità',
    blochTest: 'È una funzione di Bloch?',
    emptyLattice: 'Reticolo vuoto e schemi di zona',
    kronigPenney: 'Kronig–Penney',
    nearlyFree: 'Elettroni quasi liberi',
    tightBinding: 'Legami forti',
    tightBinding2d: 'Legami forti in 2D',
    kp: 'Metodo k·p',
    pseudopotential: 'Pseudopotenziale',
    realBands: 'Bande dei materiali veri',
    phononMonatomic: 'Catena monatomica e prima zona',
    phononDiatomic: 'Catena biatomica e luce IR',
    phonon3d: 'Rami 3D e cristalli reali',
    phononWavepacket: 'Pacchetti d’onda (fase e gruppo)',
    phononQuantum: 'Modi quantizzati e Umklapp',
    phononSpecificHeat: 'Calore specifico e Debye',
    transportDrude: 'Drude: urti e legge di Ohm',
    transportHall: 'Effetto Hall',
    transportFermiGas: 'Gas di Fermi e Fermi–Dirac',
    transportSommerfeld: 'Trasporto di Sommerfeld',
    crystalBravais2d: 'Reticolo, base e reticoli di Bravais 2D',
    crystalCells: 'Celle: primitiva, convenzionale, Wigner–Seitz',
    crystalCubicHcp: 'Reticoli cubici ed esagonale compatto',
    crystalStructures: 'Reticolo + base: le strutture',
    crystalMiller: 'Direzioni e piani: indici di Miller',
    recipBragg: 'Raggi X e legge di Bragg',
    recipLattice: 'Il reticolo reciproco',
    recipEwald: 'Laue ed Ewald',
    recipBrillouin: 'Zone di Brillouin',
    recipStructureFactor: 'Fattore di struttura e diffrattogramma di polvere',
    semiconductorIntrinsic: 'Bande, Fermi–Dirac e posizione di μ',
    semiconductorDoping: 'Drogaggio e modello idrogenoide',
    semiconductorRegimes: 'Regimi in temperatura e legge di massa',
    semiconductorTransport: 'Trasporto, Hall e risonanza di ciclotrone'
  },
  upcoming: []
} as const
