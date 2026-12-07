/**
 * Stato condiviso minimo per la navigazione tra presentazione scorrevole,
 * hub dei capitoli e sezioni interattive.
 */
import { create } from 'zustand'

export type HomeView = 'landing' | 'hub'

interface NavigationState {
  readonly view: HomeView
  readonly activeSectionId: string | null
  readonly openSimulator: () => void
  readonly openLanding: () => void
  readonly navigateTo: (sectionId: string | null) => void
}

export const useNavigationStore = create<NavigationState>((set) => ({
  view: 'landing',
  activeSectionId: null,
  openSimulator: () => set({ view: 'hub', activeSectionId: null }),
  openLanding: () => set({ view: 'landing', activeSectionId: null }),
  navigateTo: (activeSectionId) =>
    set((state) => ({
      activeSectionId,
      view: activeSectionId !== null ? 'hub' : state.view
    }))
}))
