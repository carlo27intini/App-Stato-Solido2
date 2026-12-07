# Regole comuni per il capitolo «Teorema di Bloch» (incarichi Gemini 30–33)

Ogni incarico del capitolo rimanda a questo file. In caso di conflitto vale l'incarico.

## Da leggere prima
1. `AGENTS.md`, `CLAUDE.md`.
2. In `progetto.md`: «Capitolo 4 — Teorema di Bloch», «Notazione» (riga «Bloch»), «Design visivo», «Meccanismo delle formule vive».
3. La dispensa `materiale/parte3/dispensa.tex`, **righe 497–896, lette davvero** (problema della struttura a bande, teorema di Bloch, periodicità nello spazio reciproco). Poi le righe che cita il tuo incarico. Le figure sono in `materiale/parte3/figs/` (`bloch.tex`, `anello.tex`, `zone.tex`); lo script `materiale/parte3/verifica_bloch.py` ricalcola i numeri: leggilo, non eseguirlo.
4. Il codice che riusi:
   - **Fisica.** `physics/centralEquation1d.ts`: `PeriodicPotential1D`, `potentialAt`, `solveCentralEquation1D`, `nearlyFreeBands`, `centralEquationBand`, `blochCoefficients`. Poi `physics/density.ts` (`blochDensity1D`, `zoneEdgeStandingWave`), `physics/semiclassical.ts` (`groupVelocity`, `bandSlope`), `physics/freeElectron.ts`, `physics/emptyLattice.ts`, `physics/constants.ts`. Dall'incarico 30 c'è anche `physics/bloch.ts`.
   - **Sezione modello.** `sections/empty-lattice/`: manifest, store Zustand, `model.ts`, `formulas.ts`, `strings.ts`, una vista su canvas propria (`EmptyLatticeRealSpace.tsx`) e `*Section.tsx` con `SectionLayout`. Per gli stati di Bloch dei quasi liberi guarda `sections/nearly-free/model.ts`.
   - **Scheda guida.** `ui/GuidePanel.tsx`, con un esempio d'uso in `sections/recip-bragg/`.
   - **Componenti.** `ui/controls.tsx` (`ParamSlider`, `Stepper`, `ToolToggle`, `PresetMenu`, `Panel`), `ui/shell.tsx` (`SectionLayout`, `SceneView`), `ui/motion.ts` (`useTweened`, `Smoothed`, `useReducedMotion`), `viz/LiveFormula.tsx`, `viz/BandPlot.tsx`, `viz/canvas.ts` (`useCanvasDraw`, `drawMathText`), `viz/plot.ts`.

## Permessi
- Scrivi nella cartella della tua sezione, `src/renderer/src/sections/<id>/`.
- Puoi aggiungere funzioni a `src/renderer/src/physics/bloch.ts` (dall'incarico 30 in poi), ciascuna con il suo test in `physics/bloch.test.ts`. Non cambiare la firma delle funzioni che esistono già: aggiungi.
- Nel registro del capitolo `src/renderer/src/sections/bloch.ts` cambi solo la riga della tua sezione: l'import e `component: …` al posto di `null`.
- I file comuni fuori da qui (`registry.ts`, `strings.ts`, `home/`, `ui/`, `viz/`, `physics/index.ts`) li tocca **solo l'incarico 30**, e solo nelle righe che indica. Negli incarichi 31–33 non si toccano.
- Se ti serve una modifica a `ui/` o `viz/` (per esempio un'opzione nuova di `BandPlot`), non farla: disegna la vista nella cartella della sezione e scrivi la richiesta nel rapporto.
- Mai toccare: le altre sezioni, il capitolo Fononi (vedi `AGENTS.md`), `materiale/`, `incarichi/`, `progetto.md`.
- Niente dipendenze nuove, commit o push.

## Fisica e notazione
- **Notazione della dispensa.**
  - Energia E (mai ε), vettori reciproci G (mai K), G = 2π/a; parabola libera E_k, energia di bordo E₀; massa m₀.
  - ħk è il **quasi-impulso** o impulso cristallino: mai chiamarlo «impulso» o «quantità di moto».
  - Lo stato è (n, k): n indice di banda, contato da 1 a schermo.
- **Potenziale d'esempio.** V(x) = V̄ + 2V_G cos(2πx/a) + 2V_2G cos(4πx/a), con gli ioni in x = na. Con V_G < 0 i minimi stanno sugli ioni (ioni attrattivi): è il default. Usa `PeriodicPotential1D` e l'equazione centrale.
  - Base di 11 onde piane, come in `sections/nearly-free/manifest.ts`.
  - La scheda dice chiaramente che il teorema non dipende dal potenziale: questo serve solo ad avere una u_k vera.
- **Due cose da non scrivere mai.**
  - Che ψ_k sia periodica: periodiche sono u_k e |ψ_k|² (r. 569–572).
  - Che con V = 0 sia sempre u_k = 1. Vale per la banda più bassa con k nella prima zona. Nello schema ridotto la banda n ha u = e^{iGx}, con |u| = 1: è l'elettrone libero e^{i(k+G)x} (r. 557 e r. 818–862).
- **Segno e fase di u_k.** L'equazione centrale fissa la fase di ogni autovettore da sola: la componente più grande è reale positiva. Muovendo k la componente più grande può cambiare, e u_k cambia segno di colpo.
  - In `model.ts` scegli il segno, o la fase, che dà la massima sovrapposizione con lo stato del k precedente sulla stessa banda: le curve devono muoversi con continuità.
  - Agli incroci degeneri del reticolo vuoto (V = 0, k = 0 o ±π/a) lo stato non è unico: dillo a schermo invece di mostrare una scelta a caso.
- **k a schermo.** Sempre in Å⁻¹ e in unità di π/a (due decimali), con il riquadro della prima zona −π/a < k ≤ π/a.
- **Unità.** Å ed eV; costanti solo da `physics/constants.ts`.

## Colori (solo da `ui/theme.ts`, nessun codice esadecimale nella sezione)
- `psi`: u_k, ψ_k e |ψ_k|², che sono tutte la «funzione d'onda». Le distingui con la fascia e l'etichetta: |ψ|² riempita, Im tratteggiata.
- `realPartWave` (tono derivato, `toneColor`): Re ψ_k lungo la catena, come in `tight-binding`.
- `k`: e^{ikx}, l'onda cos kx tratteggiata, i fasori e^{ikna}, k e s.
- `a`: il passo a, le guide sugli ioni, G e i bordi di zona.
- `VG` e `V2G`: il potenziale e le sue componenti.
- `E`: le bande E_n(k). `Ek`: elettrone libero ed E₀. `v`: la velocità di gruppo.
- Ioni e atomi dell'anello in neutro (`TOKENS.muted`, come in `RealSpaceView`).

## Struttura e stile
- Layout `SectionLayout`: scena al centro, parametri sotto, formula viva e scheda guida a destra. **Al massimo 2 viste principali**; tutto il resto come `ToolToggle`, mai una terza vista fissa.
- **Formula viva.**
  - Termini con `\htmlData{q=…}{…}`.
  - Passando con il mouse su un termine si accendono l'oggetto in scena e il cursore.
  - Trascinando un cursore il termine pulsa e sotto la formula scorre il valore.
- **Scheda guida** con `GuidePanel`:
  - «L'idea»: 1–2 frasi;
  - «Come intervengono i parametri»: 2–4 frasi, con i termini colorati;
  - «Cosa provare»: 2–3 esperimenti legati ai preset;
  - «Dettagli formali», chiuso: dimostrazioni e osservazioni della dispensa, con i refusi delle slide che la dispensa corregge.

  Una nota `.foot` per ciò che non viene dalla dispensa. Niente asterischi Markdown nelle stringhe.
- Tutte le stringhe nel `strings.ts` della sezione; identificatori in inglese.
- **Movimento.**
  - Ogni cambio di parametro è interpolato.
  - Le animazioni degli strumenti («Trasla di a», «Fai il giro») durano 0,6–1,2 s e partono solo con un clic.
  - Nessun ciclo di animazione a riposo; `prefers-reduced-motion` rispettato (salto diretto allo stato finale).
- **Misure.**
  - Da 1100×800 in su la pagina non scorre; a 800×700 può scorrere solo la colonna centrale.
  - Nessuna vista principale sotto ~240 px di altezza a 1100×800.
  - Testi mai sovrapposti; console pulita.

## Lezioni dalla prima sezione (incarichi 30 e 30b)
Valgono per tutte le sezioni successive del capitolo.
- **Fase globale di ψ e di u_k.**
  - Usa `realGaugePhase1D` di `physics/bloch.ts` sopra il trasporto di fase per continuità, come in `sections/bloch-form/model.ts`.
  - Così Re ψ non sparisce mai, ed è reale al centro e al bordo di zona.
- **Riferimento per il potenziale.**
  - Con V_G = −1 eV e a = 3 Å la modulazione di u_k quasi non si vede.
  - Quando la sezione deve mostrare la forma di u_k, prendi il preset «Figura della dispensa» di `bloch-form`: V_G = −3 eV, V_2G = −1,5 eV.
  - Con V̄ = 0 le energie possono essere negative: dillo nella guida.
- **Testi con markup.** Nessuna stringa a schermo, in un tooltip o in un aria-label deve contenere `_`, `^`, `{`, `}` letterali.
  - Usa KaTeX/`RichText`, oppure i pedici Unicode.
  - Nei tooltip e negli aria-label usa parole, come «V di G».
- **Note di stato.** Mettile in una riga ad altezza fissa, riservata anche quando è vuota, così la scena non salta. Scrivi con esattezza che cosa mostra la figura: se il calcolo dà un'onda viaggiante, non chiamarla «reale».
- **Etichette.** Ogni curva disegnata ha un'etichetta che dice che cosa è (Re, Im, modulo), e le curve tratteggiate hanno una legenda.
- **Asse E.** Non deve cambiare scala quando cambiano solo k o n dentro lo stesso gruppo di bande.
- **Prove nel browser.** Prova anche senza `prefers-reduced-motion` e scrivi nel rapporto se non ci sei riuscito.

## Lezioni dalla seconda sezione (incarichi 31 e 31b)
- **Scritte nei canvas.**
  - Disegnale dopo curve, archi e frecce, con il fondo.
  - Riserva il margine per le etichette degli assi: alle tre dimensioni nessuna scritta tocca un'altra o il bordo.
  - Prova i casi estremi dei parametri (il valore più piccolo e quello più grande di ogni stepper), non solo lo stato iniziale.
- **Avvisi.** «Non ammesso», «salto», «errore» non prendono il colore di una grandezza (per esempio il corallo di V_G).
  - Usa i neutri di `TOKENS`.
  - Distingui con la forma: crocetta, tratteggio, simbolo ≠.
- **Ciò che lo studente vede deve essere spiegato.** Se la scena mostra qualcosa che sembra contraddire un valore a schermo, una riga di nota lo spiega. Esempio: k = 1,25 π/a, ma un'onda con 3 lobi.
- **Le animazioni lasciano traccia.** Lo stato finale di un'animazione deve far capire i passi anche a chi non ha visto il movimento (con `prefers-reduced-motion` c'è solo quello).
- **Grandezza della scena.** L'oggetto principale occupa quasi tutto il suo riquadro: niente figure piccole al centro di un canvas vuoto.

## Verifica dell'autore
1. `export PATH="$PWD/.tools/node/bin:$PATH"`, poi `npm run typecheck` e `npm test`. Mai `npx`: su questa macchina si blocca.
2. Prima di avviare il server di sviluppo controlla con `lsof -i :5173` se ne gira già uno: in quel caso usa quello e non chiuderlo. Altrimenti avvia `npm run dev:web` e chiudilo a fine lavoro.
3. Apri la sezione dalla home e controllala a 1280×800, 1100×800 e 800×700. Riporta le misure prese dal DOM: altezza delle viste, `scrollHeight` contro `clientHeight` della pagina.
4. Controlla a schermo i numeri indicati nell'incarico.
5. `npm run build` una sola volta, alla fine (dura circa 90 s).

## Rapporto
Nel file di `reviews/gemini/` indicato dall'incarico, con la struttura di `AGENTS.md`, più:
- i file creati e modificati (`git status`);
- cosa mostra la sezione all'apertura;
- i numeri controllati a schermo;
- le misure alle tre dimensioni;
- le richieste per i file comuni;
- le scelte fatte dove l'incarico lascia libertà.
