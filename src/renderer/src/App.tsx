import { lazy, Suspense, useEffect, useState, type JSX } from 'react'
import { HomeScreen } from './home/HomeScreen'
import { LandingScreen } from './home/landing/LandingScreen'
import { CHAPTERS, SECTIONS, UPCOMING_CHAPTERS } from './sections/registry'
import { shellStrings } from './strings'
import { useNavigationStore } from './ui/navigation'
import { AppShell } from './ui/shell'

// Laboratorio dei componenti di cristallografia (incarico 18): solo in sviluppo, con #lab-cristallo.
// In produzione import.meta.env.DEV è false e il modulo non entra nella build.
const CrystalLab = import.meta.env.DEV ? lazy(() => import('./dev/CrystalLab')) : null
const LAB_HASH = '#lab-cristallo'

function useLocationHash(): string {
  const [hash, setHash] = useState(() => (typeof window !== 'undefined' ? window.location.hash : ''))
  useEffect(() => {
    const onChange = (): void => setHash(window.location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return hash
}

export function App(): JSX.Element {
  // All'avvio dell'applicazione mostrare la presentazione scorrevole; da «Avvia il simulatore»
  // si passa all'hub dei capitoli (HomeScreen) e da lì alle sezioni interattive.
  const view = useNavigationStore((s) => s.view)
  const activeSectionId = useNavigationStore((s) => s.activeSectionId)
  const openSimulator = useNavigationStore((s) => s.openSimulator)
  const openLanding = useNavigationStore((s) => s.openLanding)
  const setActiveSectionId = useNavigationStore((s) => s.navigateTo)
  const hash = useLocationHash()

  if (CrystalLab && hash === LAB_HASH) {
    return (
      <Suspense fallback={null}>
        <CrystalLab />
      </Suspense>
    )
  }

  if (!activeSectionId) {
    if (view === 'landing') {
      return (
        <LandingScreen
          onLaunchSimulator={openSimulator}
          onSelectSection={setActiveSectionId}
        />
      )
    }
    return (
      <HomeScreen
        onSelectSection={setActiveSectionId}
        onBackToLanding={openLanding}
      />
    )
  }

  const entry = SECTIONS.find((x) => x.id === activeSectionId && x.component)
  if (!entry || !entry.component) {
    return (
      <HomeScreen
        onSelectSection={setActiveSectionId}
        onBackToLanding={openLanding}
      />
    )
  }
  const Section = entry.component

  return (
    <AppShell
      labels={shellStrings}
      chapters={CHAPTERS}
      upcoming={UPCOMING_CHAPTERS}
      activeSectionId={entry.id}
      onSelectSection={setActiveSectionId}
      onGoHome={() => setActiveSectionId(null)}
    >
      <Section />
    </AppShell>
  )
}
