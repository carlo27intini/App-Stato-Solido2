/**
 * Stringhe e formule firma della schermata iniziale.
 * Notazione conforme a progetto.md e alle dispense del corso.
 */
export const homeStrings = {
  appSubtitle: 'Simulazioni interattive dai reticoli cristallini alle bande energetiche e ai fononi',
  gridAriaLabel: 'Macro-capitoli del corso',
  backToLandingLabel: 'Presentazione',
  creditsPrefix: 'Un progetto a cura di',
  statsChapters: (count: number): string => (count === 1 ? '1 capitolo attivo' : `${count} capitoli attivi`),
  statsSections: (count: number): string => (count === 1 ? '1 simulazione' : `${count} simulazioni`),
  previewGlobalHint: 'Fermati 2 s su un capitolo per l’anteprima delle sezioni',
  sectionsCountFor: (count: number): string => (count === 1 ? '1 sezione' : `${count} sezioni`),
  upcomingBadge: 'in arrivo',
  upcomingFooterNote: 'In preparazione',
  reducedMotionNotice: 'Movimento ridotto: anteprima statica',
  openChapterCue: 'Apri capitolo',
  inPreparationCue: 'Anteprima sezioni',
  activeAriaLabelFor: (title: string, sectionsCount: string, hasAvailable: boolean): string =>
    hasAvailable
      ? `${title}, ${sectionsCount}. Apri la prima sezione del capitolo.`
      : `${title}, ${sectionsCount}. Apri l’anteprima delle sezioni in preparazione.`,
  sectionJumpAriaLabel: (chapterTitle: string, sectionTitle: string): string =>
    `${sectionTitle} (${chapterTitle})`,
  previewListAriaLabel: (title: string): string => `Elenco sezioni: ${title}`,
  upcomingAriaLabel: (title: string): string => `${title}, capitolo in arrivo, non ancora disponibile.`,
  /** Formula rappresentativa di ciascun capitolo (colorata con \htmlData{q=...} da ui/theme.ts). */
  chapterFormulas: {
    bloch: '\\htmlData{q=psi}{\\psi}_{\\htmlData{q=k}{k}} = e^{i\\htmlData{q=k}{k}x}\\htmlData{q=psi}{u}_{\\htmlData{q=k}{k}}',
    bands: '\\hat{H}\\htmlData{q=psi}{\\psi}_{n\\htmlData{q=k}{k}} = \\htmlData{q=E}{E_n}(\\htmlData{q=k}{k})\\htmlData{q=psi}{\\psi}_{n\\htmlData{q=k}{k}}',
    crystallography: '\\mathbf{R} = n_1\\htmlData{q=a}{\\mathbf{a}_1} + n_2\\htmlData{q=a}{\\mathbf{a}_2}',
    reciprocal: '2\\htmlData{q=hkl}{d}\\sin\\htmlData{q=braggAngle}{\\theta} = n\\htmlData{q=lambda}{\\lambda}',
    phonons: '\\htmlData{q=omega}{\\omega}(\\htmlData{q=k}{k}) = 2\\sqrt{\\htmlData{q=C}{C}/\\htmlData{q=M}{M}}\\,|\\sin(\\htmlData{q=k}{k}\\htmlData{q=a}{a}/2)|',
    semiconductors: '\\htmlData{q=E}{E_c},\\; \\htmlData{q=E}{E_v},\\; \\htmlData{q=E}{E_g}',
    transport: '\\htmlData{q=sigma}{\\sigma} = \\htmlData{q=n}{n}e^2\\htmlData{q=tau}{\\tau}/m'
  }
} as const
