/**
 * Stringhe, metadati dei capitoli in ordine di percorso e crediti della pagina
 * di presentazione scorrevole («Fisica dello stato solido»).
 */
import type { QuantityId } from '../../ui/theme'

export interface ProjectAuthor {
  readonly firstName: string
  readonly lastName: string
  readonly fullName: string
  readonly initials: string
}

/** Autori in ordine alfabetico per cognome (Intini, Rinna, Riva, Roberto). */
export const PROJECT_AUTHORS: readonly ProjectAuthor[] = [
  { firstName: 'Carlo', lastName: 'Intini', fullName: 'Carlo Intini', initials: 'CI' },
  { firstName: 'Emanuele', lastName: 'Rinna', fullName: 'Emanuele Rinna', initials: 'ER' },
  { firstName: 'Carlo Alberto', lastName: 'Riva', fullName: 'Carlo Alberto Riva', initials: 'CR' },
  { firstName: 'Filippo', lastName: 'Roberto', fullName: 'Filippo Roberto', initials: 'FR' }
] as const

export type LandingChapterId =
  | 'crystallography'
  | 'reciprocal-diffraction'
  | 'transport'
  | 'bloch'
  | 'bands'
  | 'semiconductors'
  | 'phonons'

export interface LandingChapterBeat {
  readonly id: LandingChapterId
  readonly indexLabel: string
  readonly title: string
  readonly tagline: string
  readonly description: string
  readonly formulaTex: string
  readonly stageCaption: string
  readonly accentQuantity: QuantityId
  readonly upcoming?: boolean
}

export const LANDING_CHAPTERS: readonly LandingChapterBeat[] = [
  {
    id: 'crystallography',
    indexLabel: '01',
    title: 'Cristallografia',
    tagline: 'Dalla simmetria di traslazione alle strutture dei cristalli reali.',
    description:
      'Costruisci reticoli di Bravais 2D e 3D, confronta celle primitive, convenzionali e di Wigner–Seitz, impacchetta sfere nei reticoli cubici ed esagonali compatti e ricava indici di Miller di piani e direzioni.',
    formulaTex: '\\mathbf{R} = n_1\\htmlData{q=a}{\\mathbf{a}_1} + n_2\\htmlData{q=a}{\\mathbf{a}_2} + n_3\\htmlData{q=a}{\\mathbf{a}_3}',
    stageCaption: 'Cella FCC, vettori primitivi e piano (111)',
    accentQuantity: 'a'
  },
  {
    id: 'reciprocal-diffraction',
    indexLabel: '02',
    title: 'Reticolo reciproco e diffrazione',
    tagline: 'Come i raggi X leggono la periodicità nello spazio dei vettori d’onda.',
    description:
      'Passa dal reticolo diretto al reticolo reciproco, verifica l’equivalenza fra legge di Bragg e condizione di Laue sulla sfera di Ewald, costruisci le zone di Brillouin e calcola estinzioni e diffrattogrammi di polvere.',
    formulaTex: '2\\htmlData{q=hkl}{d}\\sin\\htmlData{q=braggAngle}{\\theta} = n\\htmlData{q=lambda}{\\lambda},\\quad \\Delta\\htmlData{q=k}{\\mathbf{k}} = \\mathbf{G}',
    stageCaption: 'Costruzione di Ewald e spettro di polvere del Si',
    accentQuantity: 'k'
  },
  {
    id: 'transport',
    indexLabel: '03',
    title: 'Modelli di trasporto',
    tagline: 'Conduzione nei metalli: dagli urti di Drude alla statistica di Fermi–Dirac.',
    description:
      'Osserva la velocità di deriva e l’effetto Hall nel modello classico, riempi la densità degli stati con la distribuzione di Fermi–Dirac e sposta la sfera di Fermi sotto campo elettrico nel trasporto di Sommerfeld.',
    formulaTex: '\\htmlData{q=sigma}{\\mathbf{j}} = \\htmlData{q=sigma}{\\sigma}\\,\\htmlData{q=Efield}{\\mathcal{E}},\\quad \\htmlData{q=sigma}{\\sigma} = \\frac{\\htmlData{q=n}{n}e^2\\htmlData{q=tau}{\\tau}}{m}',
    stageCaption: 'Distribuzione di Fermi–Dirac e sfera traslata',
    accentQuantity: 'sigma'
  },
  {
    id: 'bloch',
    indexLabel: '04',
    title: 'Teorema di Bloch',
    tagline: 'Un’onda piana modulata con la stessa periodicità del reticolo.',
    description:
      'Esplora la forma di Bloch cella per cella, chiudi il cristallo ad anello per quantizzare i vettori d’onda permessi, distingui quasi-impulso e impulso vero e metti alla prova funzioni candidate al test di Bloch.',
    formulaTex: '\\htmlData{q=psi}{\\psi}_{\\htmlData{q=k}{k}}(x) = e^{i\\htmlData{q=k}{k}x}\\htmlData{q=psi}{u}_{\\htmlData{q=k}{k}}(x)',
    stageCaption: 'Onda di Bloch, inviluppo periodico e fasi sugli ioni',
    accentQuantity: 'psi'
  },
  {
    id: 'bands',
    indexLabel: '05',
    title: 'Teoria delle bande',
    tagline: 'Come il potenziale periodico apre i gap e separa metalli e isolanti.',
    description:
      'Dal reticolo vuoto a Kronig–Penney, elettroni quasi liberi, legami forti 1D e grafene 2D, metodo k·p, pseudopotenziale e bande 3D di Al, Si, Ge e GaAs con sonda di massa efficace e livello di Fermi.',
    formulaTex: '\\htmlData{q=E}{E_{\\pm}} = E_0 \\pm |\\htmlData{q=VG}{V_G}|,\\quad \\htmlData{q=E}{E_g} = 2|\\htmlData{q=VG}{V_G}|',
    stageCaption: 'Apertura del gap al bordo di zona',
    accentQuantity: 'E'
  },
  {
    id: 'semiconductors',
    indexLabel: '06',
    title: 'Semiconduttori',
    tagline: 'Portatori intrinseci, drogaggio n/p e statistiche nel gap energetico.',
    description:
      'Questo capitolo è in fase di progettazione per le versioni successive: collegherà le bande di valenza e conduzione ai livelli donatori e accettori e alla dinamica di elettroni e lacune.',
    formulaTex: '\\htmlData{q=E}{E_c},\\; \\htmlData{q=E}{E_v},\\; \\htmlData{q=E}{E_g}',
    stageCaption: 'Bande di valenza e conduzione con livelli di drogaggio',
    accentQuantity: 'E',
    upcoming: true
  },
  {
    id: 'phonons',
    indexLabel: '07',
    title: 'Fononi',
    tagline: 'Vibrazioni collettive del reticolo: rami acustici, ottici e calore specifico.',
    description:
      'Simula catene monoatomiche e biatomiche, rami 3D in cristalli reali, pacchetti d’onda con velocità di fase e di gruppo, modi quantizzati con processi Umklapp e la legge T³ del modello di Debye.',
    formulaTex: '\\htmlData{q=omega}{\\omega}(\\htmlData{q=k}{k}) = 2\\sqrt{\\htmlData{q=C}{C}/\\htmlData{q=M}{M}}\\,|\\sin(\\htmlData{q=k}{k}\\htmlData{q=a}{a}/2)|',
    stageCaption: 'Catena biatomica oscillante e rami acustico/ottico',
    accentQuantity: 'omega'
  }
] as const

export const landingStrings = {
  eyebrow: 'Laboratorio interattivo · Corso universitario',
  heroLead:
    'Esplora dal vivo cristalli, diffrazione, trasporto elettronico, bande energetiche e vibrazioni reticolari: ogni parametro muove insieme la scena fisica e la formula matematica.',
  launchCta: 'Avvia il simulatore',
  exploreCta: 'Esplora il percorso',
  navPathLink: 'Percorso',
  navAuthorsLink: 'Autori',
  excursusEyebrow: 'Il percorso in sette capitoli',
  excursusHeading: 'Dalla geometria del cristallo alle quasi-particelle',
  openChapterCta: 'Apri capitolo',
  upcomingBadge: 'In arrivo',
  scrollCue: 'Scorri per attraversare i capitoli',
  closeEyebrow: 'Pronto a sperimentare',
  closeHeading: 'Apri la lavagna interattiva',
  closeBody:
    'Scegli un capitolo dalla griglia del simulatore, varia i parametri fisici e osserva in tempo reale la risposta di curve, reticoli e formule.',
  creditsEyebrow: 'Un progetto a cura di',
  creditsSubline: 'Applicazione didattica locale di Fisica dello Stato Solido',
  stageFormulaLabel: 'Relazione chiave'
} as const
