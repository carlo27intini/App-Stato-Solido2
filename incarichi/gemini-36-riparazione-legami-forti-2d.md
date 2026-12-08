# Incarico Gemini 36 — Riparazione di «Legami forti in 2D»

**Ruolo: autore delle correzioni alla sezione.** Un solo autore, nessun altro incarico in parallelo. Leggi prima `AGENTS.md`, la riga «vetrina 2D» e il punto 3 della Roadmap in `progetto.md`, gli incarichi 12 e 15 e il rapporto `reviews/gemini/12-vetrina-2d.md`.

## Perché questo incarico
L'incarico 15 (riparazione) è stato scritto il 15/11 ma **non è mai stato eseguito**. La regia ha riaperto la sezione l'8/12, dopo la nuova grafica del 7/12: i difetti sono gli stessi, e le misure coincidono con quelle del 15. Questo incarico sostituisce la **parte A** del 15. La parte B («Bande dei materiali veri») resta fuori: non toccare `real-bands/`.

**Accettato, non riaprire:** la fisica di `physics/tightBinding2d.ts` e del modello della sezione. Valori controllati di nuovo l'8/12:
- quadrato con t = 1 eV e a = 3 Å: E(Γ) = −4, E(X) = 0, E(M) = +4 eV, W = 8 eV, m* al fondo 0,423 m₀;
- grafene con t = 2,8 eV: ±8,40 eV in Γ, ±2,80 in M, 0 in K, v_F = 9,06·10⁵ m/s = c/331.

Restano invariati anche il clic sulla superficie che sceglie lo stato, la rotazione e `three` caricata solo all'apertura della sezione.

## Permessi, solo per questo incarico
Puoi scrivere solo in:
- `src/renderer/src/sections/tight-binding-2d/`;
- `src/renderer/src/viz/Surface3D.tsx`, che usa solo questa sezione.

Non toccare `ui/`, `physics/`, gli altri file di `viz/`, `home/`, `registry.ts`, `App.tsx` e le altre sezioni. Se serve una modifica in un file comune, non farla: descrivila nel rapporto. Nessuna dipendenza nuova, niente commit.

## Misure della regia (8/12, larghezza × altezza in px)

| Vista | 1440×900 | 1100×800 | 800×700 |
|---|---|---|---|
| Superficie E(k) (canvas 3D) | 820×24 | 540×5 | 490×0 |
| Bande lungo il cammino | 481×192 | 315×168 | 490×156 |
| Spazio reale | 331×191 | 217×167 | 490×155 |

A 1440×900 la colonna «In breve» è larga 535 px in 399 px. In console ci sono una ventina di avvisi di KaTeX.

## Correzioni

1. **La superficie 3D non si vede. È la causa principale.**
   - **Causa.** `.scene` ha due righe di griglia, 36fr e 64fr (`ui/ui.css:322–326`). `.tb2d-scene` è il suo unico figlio, quindi finisce nella prima riga (272 px a 1440×900) e la seconda riga, 484 px, resta vuota.
   - **Correzione.** Nel foglio della sezione, come fa `real-bands/realBands.css:13`: `.scene:has(.tb2d-scene) { grid-template-rows: minmax(0, 1fr); }`. Ripetila dentro `@media (max-height: 740px)`, perché `ui/ui.css:781` ridefinisce `.scene` lì.
   - **Prova della regia.** Con questa sola regola, iniettata nel browser, la superficie diventa 820×508 a 1440×900.
   - **Minimi:**
     - superficie: 360 px di altezza a 1440×900 e 300 px a 1100×800;
     - bande e spazio reale: 150 px.
   - **A 800×700** scorre solo la colonna centrale, con gli stessi minimi di 1100×800.
   - **Da 1100×800 in su** la pagina non scorre.

2. **Scheda «In breve» illeggibile.** I paragrafi passano da `<Tex>` (`TightBinding2DSection.tsx:392` e `397`), quindi tutto il testo è composto come formula: senza spazi, largo più della colonna e con gli avvisi di KaTeX in console.
   - Usa `RichText` di `ui/tex`, come fanno le altre sezioni.
   - Riscrivi `strings.ts` con le formule tra `$…$` (k_x, Ē_s, E_F, π/a, ħq/v_F…).

3. **Formula di m̃ in rosso.** `\dd` non è un comando di KaTeX (`formulas.ts:41`): usa `\mathrm{d}`. Oggi a schermo ci sono 4 errori rossi.

4. **Inquadratura iniziale.**
   - **Oggi.** Con l'altezza corretta, nel quadrato la cima della superficie esce dal riquadro e l'etichetta X è tagliata in basso. Nel grafene la superficie esce da tutti i lati.
   - **Dove nasce.** Il raggio fisso `3,15·bzRadius` (`Surface3D.tsx:86–90`) non tiene conto del rapporto d'aspetto né dell'altezza della superficie (`eScale`, riga 216).
   - **Correzione.** Calcola la distanza della camera dal riquadro che contiene zona, superficie ed etichette, con FOV e rapporto d'aspetto del canvas, e ricalcolala quando il canvas cambia dimensione.
   - **Requisito.** All'apertura, dopo «Vista iniziale» e dopo il cambio di reticolo, alle tre finestre, stanno dentro il riquadro:
     - tutta la zona di Brillouin;
     - tutta la superficie;
     - tutte le etichette.

5. **Grafene: non si vede che le bande si toccano.** La banda π* è una cupola che copre tutto. In 3D π e π* hanno quasi lo stesso verde (E e il tono `conductionBands`).
   - **Requisito.** Nella vista iniziale si riconoscono le due bande e almeno due punti di contatto, K e K′.
   - **Come.** Scegli tu angolo della camera, opacità di π* e linee di livello. Resta lo stile senza illuminazione e senza bagliori. Colori solo da `ui/theme.ts`.

6. **«Vai a K».**
   - **Oggi.** La camera arriva a `1,45·bzRadius` (`Surface3D.tsx:514`): il riquadro è quasi tutto verde e il punto dello stato è un disco enorme.
   - **Requisito.** Si vede il cono: le due bande attorno a K, in una regione larga circa un quarto di |ΓK|.

7. **Strumenti.**
   - **Riempimento:**
     - **Oggi.** Il piano di E_F è un quadrato di lato `2,25·bzRadius` (`Surface3D.tsx:448–456`), molto più grande della zona. Sul fondo scuro sembra opaco e copre metà della superficie.
     - **Il piano.** Limitalo alla zona di Brillouin (poligono di `bzOutline`) e rendilo più trasparente.
     - **La linea di Fermi** deve restare la cosa più visibile.
     - **Nel grafene**, con E_F = 0, la linea si riduce ai vertici: segna K e K′ con punti nel colore di E_F.
   - **Confronto.**
     - **Oggi.** Il cono di Dirac a fil di ferro esce dal riquadro. Anche nel grafico delle bande il tratteggio del cono corre per tutto il cammino.
     - **Correzione.** Disegnalo solo vicino a K, per esempio per |E| ≤ t, sia in 3D sia nel grafico. Stesso criterio per la parabola dell'elettrone libero e per il paraboloide osculatore del quadrato.

8. **Punto dello stato scelto.** Oggi è una sfera di raggio fisso `0,042·bzRadius` (`Surface3D.tsx:479`). Deve avere la stessa dimensione sullo schermo a qualunque distanza della camera.

9. **Spazio reale.**
   - **Oggi.** La legenda copre la prima fila di atomi, e la fila in alto è tagliata.
   - **Correzione.** Legenda sopra il disegno, senza coprirlo. Reticolo intero dentro il riquadro, con un margine.

10. **Testi a schermo.**
    - **Niente trattini bassi.** Oggi si leggono «Superficie E(k_x, k_y)», «E_F (linea di Fermi)», «Primi vicini δ_i», «Velocità di Fermi v_F», «v_F / c», «g(E_F)», «Livello di Fermi E_F», «m̃ = ħq/v_F», «a_CC» e i suggerimenti dei pulsanti.
    - **Dove va KaTeX.** Le voci di `ChartLegend` accettano un `ReactNode`: usa `<Tex>`. Il `tag` di `SceneView` accetta solo testo: scrivi «Superficie E(k)» e, se serve, metti la formula nell'`hint`.
    - **Esponente.** «9,06·10^5 m/s» diventa «9,06·10⁵ m/s» (`formatVelocitySci`, riga 37).
    - **Massa del grafene.** «m* (curvatura): → ∞ (flesso)» è sbagliato: in K c'è la punta di un cono, non un flesso. Scrivi che la massa da curvatura diverge perché la dispersione è lineare, come dice la dispensa (P4 §«La massa efficace nel grafene», r. 1903–1906, e r. 2355). Il problema è nel testo che passa alla funzione, non in `ui/format.ts`: non toccare quel file.

11. **Console pulita.** Entrando nella sezione e usando tutti i comandi non devono comparire né errori né avvisi. Fa eccezione solo il vecchio errore CSP del worker, che non è di questa sezione.

## Regole
- Stile lavagna: fondo scuro piatto, linee nette, niente ombre né bagliori.
- Un colore = una grandezza fisica.
- Ogni cambio è una transizione interpolata, e rispetta «riduci movimento».
- Italiano, virgola decimale.
- **Prima di consegnare** la build deve passare e devi aver guardato tu le schermate, una per una. Non basta misurare il DOM: la superficie va vista.
- Se la build si rompe per colpa di file non tuoi, fermati e avvisa l'utente.

## Verifica prima di consegnare
1. **Comandi**, dopo l'ultima modifica: `npm run typecheck`, `npm test` e `npm run build`.
2. **Server di sviluppo.** Avvialo tu (`npm run dev:web`) e chiudilo alla fine.
3. **Finestre:** 1440×900, 1100×800 e 800×700.
4. **Combinazioni da guardare:**
   - quadrato e grafene;
   - strumenti tutti spenti, poi ciascuno acceso da solo, poi tutti accesi;
   - «Vista iniziale» e «Vai a K»;
   - clic sulla superficie e sul grafico delle bande;
   - cambio di reticolo con gli strumenti accesi;
   - uscita e rientro dalla sezione tre volte;
   - «riduci movimento».
5. **Finestra Electron** (`npm run dev`): almeno l'apertura della sezione con il grafene.
6. **Le altre sezioni**, «Legami forti» e «Bande dei materiali veri», restano come prima.

## Consegna
Il rapporto va in `reviews/gemini/36-riparazione-legami-forti-2d.md`, con la struttura di `AGENTS.md`. In più:
- la tabella dei punti 1–11, con queste colonne: fatto / non fatto / in parte, file, come l'hai verificato;
- la tabella delle misure qui sopra, rifatta alle tre finestre;
- per ciascuna finestra, una schermata del quadrato e una del grafene, salvate in `reviews/gemini/36-schermate/`;
- cosa non hai potuto verificare.
