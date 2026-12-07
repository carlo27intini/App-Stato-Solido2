# Rapporto incarico 32 — Sezione «Quasi-impulso, k + G e velocità» (`bloch-momentum`)

## 1. Cosa ho fatto

Ho realizzato e registrato la terza sezione del capitolo «Teorema di Bloch» (`bloch-momentum`), seguendo `incarichi/gemini-32-bloch-quasi-impulso.md`, `incarichi/gemini-bloch-regole-sezioni.md` e la dispensa Parte 3 (r. 649–705, 769–896, domande R6, R7, R10).

### File creati e modificati (per questa sezione)
- Creati in `src/renderer/src/sections/bloch-momentum/`:
  - `manifest.ts` — parametri (`a` in 2…6 Å, default 3; `vG` in −4…0 eV, default −3; `v2G` in −2…0 eV, default −1,5; `kFrac` in −1…1 π/a, default 0,40), preset (`opening`, `empty`, `zone-edge`, `inflection`) e costanti numeriche (11 onde piane, 3 bande, 193 punti nella prima zona, finestra di 4 celle `[−0,5a, 3,5a]`).
  - `store.ts` — store Zustand con `params`, `band` (0–2 → `n = 1–3`), `m` (−2…2), `tools` (`momentum` per «p̂ψ», `freeElectron` per «Elettrone libero»), preset «Flesso» calcolato dinamicamente tramite `blochMaxVelocityK1D`, selezione su una delle 5 zone della Vista 2 che imposta `(k, n, m)` e navigazione da tastiera.
  - `model.ts` — calcolo delle bande `E_n(k)` su 11 onde piane, asse `E` fisso per `(a, V_G, V_2G)` (`energyWindow3Bands`), continuità di fase con `blochOverlap1D` + `realGaugePhase1D` (`advanceMomentumPhase`), ψ(x) ferma al variare di `m`, trasformazione interpolata di `e^{i(k+mG)x}` e `u_{k+mG}(x) = e^{-imGx}u_k(x)`, pesi `|c_G|²` sulle 5 onde centrali (`computeFiveWeights`), resto `[p̂ψ − ħ(k+mG)ψ]/ħ` (`momentumRemainder1D`) e velocità `v_n(k)` (`blochVelocity1D`).
  - `model.test.ts` — 4 test unitari su pesi, identità di traslazione, numeri del reticolo vuoto (r. 877–880), velocità nei casi chiave, resto di `p̂ψ`, finestra verticale `energyWindow3Bands` e punto di flesso.
  - `LabelTransformView.tsx` — Vista 1 («Due nomi, uno stato») su Canvas 2D: 4 celle con guide sugli ioni e passo `a`; tre fasce allineate (ψ(x) immobile, onda di partenza `e^{i(k+mG)x}` con valore `k + mG` in `π/a`, parte periodica `u_{k+mG}(x)`), più quarta fascia opzionale con il resto di `p̂ψ` (Å⁻¹) e stato «p̂ψ non è proporzionale a ψ» / «p̂ψ = ħ(k+mG)ψ (autostato di p̂)»; riga identità in alto a destra con segno di spunta `✓`; riquadro dei pesi `|c_G|²` a lato della fascia 1 con ascissa `k + G (π/a)`, barra selezionata evidenziata (cliccabile per impostare `m`) e percentuale sopra le tre barre più alte.
  - `PeriodicBandPlot.tsx` — Vista 2 («Bande nello schema periodico») con `viz/plot.ts`: bande `E_n(k)` (`n = 1–3`) ripetute periodicamente su 5 zone `[−5π/a, 5π/a]`, tacche sui bordi di zona `(±1, ±3, ±5)` e `0`, prima zona ombreggiata, asse `E` fisso per `(a, V_G, V_2G)`, punti `k` e `k + mG` alla stessa energia collegati da una freccia orizzontale etichettata `mG` (colore `a`), sonda di velocità sul punto in `k` (tangente e valore `v` in `10⁵ m/s`, colore `v`), parabola libera `E_k` tratteggiata attivabile con «Elettrone libero».
  - `formulas.ts` — formula viva principale su due righe (`ψ_k(x) = e^{i(k+G)x}[e^{-iGx}u_k(x)]` / `= ψ_{k+G}(x), E_{k+G} = E_k`) e definizioni di `p̂ψ_k` e `v_n(k)`.
  - `strings.ts` — tutte le stringhe d'interfaccia e la scheda guida («L’idea», «Come intervengono i parametri», «Cosa provare», «Dettagli formali» chiuso con dimostrazioni e note sulle slide 17 e 25, `.foot`).
  - `blochMomentum.css` e `BlochMomentumSection.tsx` — impaginazione `SectionLayout`, strumenti `ToolToggle`, 4 cursori + 2 stepper (`n` e `m`) + `PresetMenu`, riga informativa ad altezza fissa sotto Vista 1, lista valori e `GuidePanel`.
- Modificati (entro i permessi):
  - `src/renderer/src/physics/bloch.ts` — aggiunte `blochVelocity1D` (calcolo esatto via Hellmann–Feynman `v = (ħ/m₀) Σ |c_G|² (k+G)`, valido anche agli incroci degeneri con `V = 0`) e `blochMaxVelocityK1D` (ricerca del flesso su griglia + sezione aurea).
  - `src/renderer/src/physics/bloch.test.ts` — aggiunti 4 test per `blochVelocity1D` e `blochMaxVelocityK1D`.
  - `src/renderer/src/sections/bloch.ts` — registrata la riga `bloch-momentum` con `BlochMomentumSection`.

*(Nota su `git status`: la working tree contiene anche modifiche/file non ancora committati di incarichi precedenti su `bloch-form`, `bloch-ring`, `home/blochPreviews.ts`, `progetto.md`, `incarichi/`, `reviews/`.)*

### Cosa mostra la sezione all'apertura
- Parametri iniziali: `a = 3,0 Å`, `V_G = −3,00 eV`, `V_2G = −1,50 eV`, `k = 0,40 π/a`, `n = 1`, `m = 0` (preset «Potenziale d’esempio (apertura)»).
- Vista 1: tre fasce allineate su 4 celle (`ψ`, `e^{i(k+mG)x}`, `u_{k+mG}`), riga identità con `✓` in alto a destra e riquadro `Pesi |c_G|²` con le 5 barre (`90%` in `0,4`, `7,7%` in `−1,6`, `1,8%` in `2,4`).
- Vista 2: 5 zone `[−5π/a, 5π/a]`, bande `1–3` ripetute periodicamente, prima zona ombreggiata, stato selezionato a `E = −0,74 eV` con tangente verde-acqua `v = 3,35·10⁵ m/s`.

---

## 2. Cosa ho verificato davvero (comandi ed esiti)

1. **Typecheck**:
   - `export PATH="$PWD/.tools/node/bin:$PATH" && npm run typecheck` → **esito 0** (nessun errore in `tsconfig.node.json` e `tsconfig.web.json`).
2. **Test unitari**:
   - `./node_modules/.bin/vitest run src/renderer/src/physics/bloch.test.ts src/renderer/src/sections/bloch-momentum/model.test.ts` → **22/22 passati** (18 in `bloch.test.ts`, 4 in `bloch-momentum/model.test.ts`).
   - Nota: eseguendo `./node_modules/.bin/vitest run --maxWorkers=2` sull'intera suite, 1 test preesistente di un'altra sezione (`pseudoCore1d.test.ts`, riga 394) è andato in timeout a 5000 ms per contesa CPU; rieseguito isolatamente (`./node_modules/.bin/vitest run src/renderer/src/physics/pseudoCore1d.test.ts`) è passato (`14/14` in `8,06 s`).
   - `./node_modules/.bin/vitest run --maxWorkers=1` su tutta la suite → **45 file su 45 passati, 566 test su 566 passati** (`36,00 s`).
3. **Build di produzione**:
   - `npm run build` (una volta al termine) → **esito 0** (`tsc` + `electron-vite build` completato in `1,43 s`).
4. **Verifica nel browser** (`npm run dev:web` su `http://localhost:5173/`, poi chiuso a fine verifica con `lsof -i :5173` vuoto):
   - Console pulita (`0` errori in console, `0` `.katex-error`, `57` formule `.katex` renderizzate anche con `<details>` «Dettagli formali» aperto).
   - Verificati al primo giro i numeri su schermo a `1280×800` e poi riverificati con screenshot i 3 ritocchi grafici/testuali a `800×700`, `1100×800` e `1280×800`:

### Numeri controllati a schermo (`a = 3,0 Å`)
- **Stato all'apertura** (`V_G = −3,00`, `V_2G = −1,50 eV`, `k = 0,40 π/a`, `n = 1`, `m = 0`): `E = −0,74 eV`, `v = 3,35 · 10⁵ m/s`, resto max `0,982 Å⁻¹`, pesi `7,7%` (`−1,6`), `90%` (`0,4`), `1,8%` (`2,4`).
- **Cambio etichetta `m`** (`m = 1, 2, −1`): `E = −0,74 eV` resta identica; `k + mG` diventa `2,40`, `4,40`, `−1,60 π/a`; le barre dei pesi restano invariate e su Vista 2 i due punti sono uniti dalla freccia orizzontale `+G`, `+2G`, `−G`.
- **Preset «Bordo di zona»** (`k = 1,00 π/a`, `V_G = −3,00`, `V_2G = −1,50 eV`): `v = 0,00 · 10⁵ m/s` nelle bande `n = 1` (`E = 0,60 eV`), `n = 2` (`E = 7,08 eV`) e `n = 3` (`E = 37,53 eV`).
- **Preset «Flesso»**: `k = 0,62 π/a` (`0,649 Å⁻¹`), `E = −0,15 eV`, `v = 4,20 · 10⁵ m/s` (massima su banda 1).
- **Preset «Reticolo vuoto»** (`V_G = V_2G = 0`):
  - `k = 0,00 π/a`: `E = 0,00` (banda 1), `16,71` (banda 2), `16,71 eV` (banda 3);
  - `k = 1,00 π/a`: `E = 4,18` (banda 1, `v = −12,12 · 10⁵ m/s`), `4,18` (banda 2, `v = +12,12 · 10⁵ m/s`), `37,60 eV` (banda 3), con nota degenere visibile sotto Vista 1;
  - `k = 0,50 π/a`, banda 1, strumento «p̂ψ»: `v = 6,06 · 10⁵ m/s` (`v = ħq/m₀ con q = k = 0,52 Å⁻¹`), resto max `0,000 Å⁻¹ · autostato di p̂` per `m = 0` e `2,094 Å⁻¹` per `m = 1`.

### Misure DOM alle tre dimensioni (rilevate prima dei ritocchi cosmetici; `blochMomentum.css` invariato dopo la misura)
- **`1280×800`**: pagina `1280×800`, nessuno scroll verticale; Vista 1 = `355,44 px` (canvas `304,94 px`), Vista 2 = `279,28 px` (canvas `252,28 px`), `.params` = `116,28 px`.
- **`1100×800`** (sia a 3 fasce sia con «p̂ψ» + «Elettrone libero» attivi): pagina `1100×800`, nessuno scroll verticale; Vista 1 = `321,13 px` (canvas `270,63 px`), Vista 2 = `252,31 px` (canvas `206,81 px`), `.params` = `150,06 px`. Entrambe le viste restano sopra `240 px`.
- **`800×700`**: pagina `800×700`, `aside` scorrevole, `main` scorre verticalmente di ~`13 px` (`.params` `y = 563`, `h = 150,06 px`, previsto dalle regole per `800×700`); Vista 1 = `268,80 px` (canvas `218,30 px`), Vista 2 = `211,20 px` (canvas `165,70 px`).

---

## 3. Cosa non ho potuto verificare

- L'app desktop Electron (`npm run dev` / pacchetto avviato da `out/main/index.js`): ho verificato il renderer in browser tramite `npm run dev:web` senza `prefers-reduced-motion`.
- Il comportamento visivo interattivo con `prefers-reduced-motion: reduce` attivo nel browser (la logica usa `useReducedMotion` e `useTweened`/`Smoothed`, ma la verifica visiva in browser è stata fatta con transizioni attive).
- Nella sandbox del subagente browser `page.evaluate` non è abilitato, quindi l'assenza di scroll verticale su `1280×800` e `1100×800` è stata verificata tramite bounding box DOM (`getBoundingClientRect`) e ispezione visiva delle schermate anziché lettura diretta di `scrollHeight`.

---

## 4. Problemi trovati e risolti durante la verifica

*(Nessun problema bloccante residuo; elenco dei difetti trovati al primo giro nel browser e già corretti e riverificati.)*
1. **Importante — Nota errata sotto Vista 1 con `V = 0`, «p̂ψ» attivo e `m ≠ m_stato`** (`BlochMomentumSection.tsx`, r. 154): mostrava «Con V ≠ 0…» anche quando `V_G = V_2G = 0`. Risolto distinguendo il caso `isZeroPotential && !remainderIsZeroTarget` con la nota dedicata `noteMomentumFreeOtherM` in `strings.ts`.
2. **Importante — Formula principale tagliata a destra a `800×700`** (`formulas.ts`, r. 20–22): `= ψ_{k+G}(x)` usciva dal bordo destro della colonna destra larga `310 px`. Risolto spezzando `MAIN_FORMULA` su due righe bilanciate in `\begin{gathered}`.
3. **Minore — Etichetta `k + G (π/a)` a contatto col bordo/pillola nel riquadro pesi e margine sinistro a `800×700`** (`LabelTransformView.tsx`): alzato `baseY` a `by + bh - 34`, spostata la quota `a = 3,0 Å` sopra il segmento `[X(0), X(1)]`, allargato `waveLeft` a `96 px` sotto i `520 px` di larghezza canvas e ridotta a `10 px` l'etichetta `u_{k+mG}(x)`.

---

## 5. Richieste per i file comuni e scelte effettuate

- **Richieste per file comuni (`ui/`, `viz/`, `strings.ts`, `home/`)**: nessuna.
- **Scelte fatte dove l'incarico lasciava libertà**:
  1. **Velocità con `blochVelocity1D` (Hellmann–Feynman)**: invece di affiancare una derivata numerica a un ramo separato per `V = 0`, `blochVelocity1D` usa `(ħ/m₀) Σ_G |c_G|² (k + G)`, che coincide con `(1/ħ)dE/dk` ovunque lontano dagli incroci e dà esattamente `ħq/m₀` agli spigoli degeneri con `V = 0`.
  2. **Transizione interpolata di `m`**: passando `mShown` da `useTweened` (`420 ms`, `easeInOutCubic`), durante il cambio di `m` l'onda `e^{i(k+m_t G)x}` e il fattore `e^{-im_t Gx}u_k(x)` si compensano a ogni fotogramma lasciando `ψ(x)` immobile, mentre la freccia `mG` in Vista 2 scorre orizzontalmente a energia costante.
  3. **Preset**: oltre a «Reticolo vuoto», «Bordo di zona» e «Flesso», ho incluso «Potenziale d’esempio (apertura)» per poter tornare con un clic allo stato iniziale; «Bordo di zona» e «Flesso» ripristinano il potenziale d'esempio se `V = 0` in modo che `v = 0` e il flesso interno siano sempre garantiti.
  4. **Clic nel riquadro dei pesi**: un clic su una barra imposta direttamente `m` al relativo multiplo di `G`.
