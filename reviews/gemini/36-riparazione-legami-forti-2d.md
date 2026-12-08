# Rapporto incarico Gemini 36 — Riparazione di «Legami forti in 2D»

## 1. Cosa hai fatto

Riparata la sezione «Legami forti in 2D» (`src/renderer/src/sections/tight-binding-2d/`) e la vista 3D dedicata (`src/renderer/src/viz/Surface3D.tsx`), senza toccare `ui/`, `physics/`, `real-bands/`, `home/`, `registry.ts` o le altre sezioni:

- **Layout e altezza superficie 3D** (`tightBinding2d.css`, `TightBinding2DSection.tsx`):
  - Aggiunto `.scene:has(.tb2d-scene) { grid-template-rows: minmax(0, 1fr); }` e alzata la fascia inferiore a `clamp(220px, 28.5vh, 246px)` così a `1100×800` tutte le viste rispettano i minimi (`>= 300 px` superficie, `>= 150 px` bande e spazio reale).
  - Racchiusi legenda e canvas/scena in `.tb2d-view-col` + `.tb2d-canvas-box` in `TightBinding2DSection.tsx` così `<ChartLegend />` resta sopra l'area grafica senza sovrapporsi al canvas né causare straripamenti.
  - Sotto `960 px` di larghezza o `740 px` di altezza (`800×700`), applicato lo schema a colonna verticale su `.stage:has(.tb2d-scene)` (`display: flex; flex-direction: column; overflow-y: auto;` con figli `flex: 0 0 auto`), evitando la sovrapposizione di `.params` su `.tb2d-bottom-row` e garantendo le altezze minime con scorrimento della sola colonna centrale.
- **Scheda «In breve» e testi a schermo** (`TightBinding2DSection.tsx`, `strings.ts`, `formulas.ts`):
  - Sostituito `<Tex>` con `<RichText>` in «In breve», nelle voci della legenda, nel parametro fisso `a`, nei titoli dei `Valori` e nel suggerimento di riempimento del grafene; riscritte le formule in `strings.ts` tra `$…$`.
  - Corretto `\dd` → `\mathrm{d}` in `formulas.ts` (riga 41).
  - Eliminati tutti i trattini bassi `_` visibili a schermo (`Superficie E(k)`, hint KaTeX, legende, `Valori`, `a_CC`, `title` dei pulsanti).
  - Sostituito `10^${exp}` con esponenti Unicode in `formatVelocitySci` (`9,06·10⁵ m/s`).
  - Nel grafene, quando `isEffectiveMassDivergent(model.summary.curvatureMassRatio)` è vero, sostituito `→ ∞ (flesso)` con `diverge (dispersione lineare)` e spiegazione nella scheda «In breve» (dispensa P4 §«La massa efficace nel grafene», r. 1903–1906 e r. 2355).
- **Inquadratura iniziale, grafene, «Vai a K», strumenti e punto stato** (`Surface3D.tsx`, `model.ts`, `PathBandPlot.tsx`, `TightBinding2DSection.tsx`):
  - Calcolata in `Surface3D.tsx` la camera iniziale (`fitCameraToBounds`) dal riquadro 3D di superfici, prima zona di Brillouin ed etichette dei punti di simmetria con FOV e rapporto d'aspetto del canvas, ricalcolata in `ResizeObserver` finché la vista è in modalità iniziale.
  - Nel grafene (`model.ts`, `TightBinding2DSection.tsx`): angolo iniziale `{ theta: 0.22, phi: 1.28 }`, banda π opaca (`opacity: 0.94`, 7 livelli), banda π* trasparente (`opacity: 0.30`, 7 livelli nel colore `toneColor('conductionBands')`) così le due bande e i punti di contatto $K, K'$ sono riconoscibili all'apertura.
  - «Vai a K» (`computeFocusCamera` in `Surface3D.tsx`): camera a `theta: -0.38`, `phi: 1.34`, `radius: max(0.42·bzRadius, 0.48·bzRadius / max(0.75, aspect))`, zoom minimo abbassato a `0.25·bzRadius`.
  - Piano $E_F$ limitato al poligono della prima zona di Brillouin (`bzOutline`) con `opacity: 0.11`; nel grafene con `Riempimento` attivo, marcatori ai 6 vertici $K, K'$ nel colore di $E_F$.
  - Confronto e paraboloide limitati alle zone di validità: cono di Dirac con `|E| ≤ t` sia in 3D (`coneR = t / ħv_F`) sia in `PathBandPlot.tsx`; paraboloide osculatore del quadrato fino a `E ≤ 0` (`r <= 2/a`); parabola elettrone libero fino a `E ≤ 4t` senza alterare `eRange`.
  - Punto dello stato scelto (e punti $K/K'$ di $E_F$) scalati in `renderNow()` in proporzione alla distanza dalla camera per mantenere raggio costante su schermo (`5,5 px` per lo stato scelto, `4,8 px` per $K/K'$).
- **Spazio reale** (`RealSpace2DCanvas.tsx`):
  - Centratura e scala calcolate dal riquadro completo degli atomi e dei legami con margine `14 px` su tutti e quattro i lati (sia quadrato sia grafene).

---

## 2. Tabella dei punti 1–11

| Punto | Stato | File | Come l'hai verificato |
|---|---|---|---|
| 1. Altezza superficie 3D e minimi alle tre finestre | **Fatto** | `tightBinding2d.css`, `TightBinding2DSection.tsx` | Misurate via `boundingBox()` su Chromium (`1440×900`, `1100×800`, `800×700`); ispezione visiva delle schermate e prova di scorrimento e clic su `Grafene` a `800×700` |
| 2. Scheda «In breve» leggibile con `RichText` | **Fatto** | `TightBinding2DSection.tsx`, `strings.ts` | Ispezione visiva nelle schermate alle tre finestre; `.katex-error` = 0 |
| 3. Formula di $\tilde{m}$ senza errore rosso | **Fatto** | `formulas.ts` | Verifica visiva nel pannello «Formula viva» (grafene) e controllo DOM `.katex-error` = 0 |
| 4. Inquadratura iniziale (tutta BZ, superficie ed etichette dentro il riquadro) | **Fatto** | `Surface3D.tsx` | Verifica visiva alle tre finestre per quadrato e grafene, dopo «Vista iniziale» e cambio reticolo |
| 5. Grafene: riconoscimento di $\pi$, $\pi^*$ e punti di contatto $K, K'$ | **Fatto** | `model.ts`, `Surface3D.tsx`, `TightBinding2DSection.tsx` | Verifica visiva su `1440x900-grafene.png`, `1100x800-grafene.png`, `800x700-grafene.png` |
| 6. «Vai a K» mostra il cono entro ~$\frac{1}{4}|\Gamma K|$ | **Fatto** | `Surface3D.tsx` | Verifica visiva su `1440x900-grafene-vai-a-k.png`: visibili le due bande attorno a $K$ e il cono completo |
| 7. Strumenti: piano $E_F$ nella BZ, punti $K/K'$, confronto e paraboloide limitati | **Fatto** | `Surface3D.tsx`, `model.ts`, `PathBandPlot.tsx` | Verifica visiva su `1440x900-grafene-strumenti.png` e `1440x900-quadrato-strumenti.png`; `eRange` invariato (`[-4, 4] eV`) |
| 8. Punto dello stato scelto a dimensione fissa su schermo | **Fatto** | `Surface3D.tsx` | Verifica visiva tra `1440x900-grafene.png` e `1440x900-grafene-vai-a-k.png` |
| 9. Spazio reale: legenda sopra e reticolo intero con margine | **Fatto** | `RealSpace2DCanvas.tsx`, `TightBinding2DSection.tsx`, `tightBinding2d.css` | Verifica DOM (`legend.bottom <= canvas.top`) e ispezione visiva alle tre finestre |
| 10. Testi: nessun `_`, `10⁵`, massa grafene da dispersione lineare | **Fatto** | `strings.ts`, `TightBinding2DSection.tsx` | Verifica DOM sul testo visibile di `.section` (`_` assenti), ispezione visiva di `9,06·10⁵ m/s` e `diverge (dispersione lineare)` |
| 11. Console pulita | **In parte** | `formulas.ts`, `TightBinding2DSection.tsx` | 0 `ConsoleErrors` riportati dal browser subagent e `.katex-error` = 0; i `console.warn` non sono esposti separatamente dallo strumento browser usato |

---

## 3. Tabella delle misure (larghezza × altezza in px)

Misure rilevate sul renderer in esecuzione (`http://localhost:5173/`) tramite `boundingBox()`:

| Vista | 1440×900 | 1100×800 | 800×700 |
|---|---|---|---|
| Superficie $E(k)$ (canvas 3D, Quadrato) | 820 × 458,22 | 540 × 346,94 | 490 × 321 |
| Superficie $E(k)$ (canvas 3D, Grafene) | 820 × 498,22 | 540 × 355,56 | 490 × 321 |
| Bande lungo il cammino (Quadrato / Grafene) | 480,56 × 221,5 | 314,84 × 203,5 | 490 × 180,5 |
| Spazio reale (canvas, Quadrato) | 331,42 × 202,91 | 217,16 × 169,73 | 490 × 161,91 |
| Spazio reale (canvas, Grafene) | 331,42 × 187,73 | 217,16 × 154,56 | 490 × 161,91 |

- **Scorrimento:** a `1440×900` e `1100×800` la pagina non scorre; a `800×700` scorre solo la colonna centrale (`.stage`) senza sovrapposizioni (`.params.y = 874 == .tb2d-real-panel.bottom = 874` a riposo; `607 == 607` / `616 == 616` dopo lo scorrimento).
- **Legenda spazio reale:** `legend.bottom <= canvas.top` verificato in tutte le combinazioni.

### Schermate salvate in `reviews/gemini/36-schermate/`
- `1440x900-quadrato.png`, `1440x900-quadrato-strumenti.png`
- `1440x900-grafene.png`, `1440x900-grafene-strumenti.png`, `1440x900-grafene-vai-a-k.png`
- `1100x800-quadrato.png`, `1100x800-grafene.png`
- `800x700-quadrato.png`, `800x700-quadrato-scroll.png`, `800x700-grafene.png`, `800x700-grafene-scroll.png`

---

## 4. Cosa hai verificato davvero

Dopo l'ultima modifica a `tightBinding2d.css`:
- `export PATH="$PWD/.tools/node/bin:$PATH" && npm run typecheck`: **0 errori** (`tsconfig.node.json` e `tsconfig.web.json`).
- `npm test -- --maxWorkers=2`: **47/47 file di test, 579/579 test passati** (durata 13,29 s).
- `npm run build`: **build verde** (main, preload e renderer in 755 ms; `three.module-X_VS2-6U.js` = `1 907,86 kB`, `index-2X38J9Z5.js` = `4 095,02 kB`).
- **Browser (`http://localhost:5173/`, Vite):**
  - Verificate misure e schermate alle tre finestre (`1440×900`, `1100×800`, `800×700`) per quadrato e grafene.
  - Verificati tutti gli strumenti spenti, accesi singolarmente e tutti e tre insieme, più il cambio di reticolo con gli strumenti accesi.
  - Verificati «Vista iniziale», «Vai a K», clic sulla superficie 3D e clic sul grafico delle bande (con aggiornamento coerente di `Stato k` e `E(k)`).
  - Verificati 3 cicli di uscita su «Legami forti» e rientro in «Legami forti in 2D», e apertura di «Legami forti» e «Bande dei materiali veri» (`.katex-error = 0`).
  - Server Vite chiuso a fine verifica (nessun task attivo).

---

## 5. Cosa non hai potuto verificare

1. **Finestra Electron (`npm run dev`):** nell'ambiente sandbox il lancio di Electron tramite `electron-vite dev` fallisce all'avvio su `/Users/emanuelerinna/Library/Application Support/stato-solido/GPUPersistentCache: File exists (17)` e non è possibile ispezionare o pilotare visivamente una finestra Electron nativa da qui. La build di `main`, `preload` e `renderer` è comunque passata senza errori.
2. **«Riduci movimento» (`prefers-reduced-motion: reduce`):** lo strumento browser integrato non supporta `emulateMedia({ reducedMotion: 'reduce' })`, quindi non è stato verificato dal vivo il salto immediato della camera in quella modalità (il codice in `Surface3D.tsx:240` e `PathBandPlot.tsx:41` è rimasto invariato).
3. **Avvisi di console (`console.warn`):** lo strumento browser riporta gli errori (`0 ConsoleErrors`), ma non espone separatamente gli eventuali warning di console.

---

## 6. Problemi trovati

Nessun problema bloccante o importante aperto nella sezione dopo l'ultima modifica.
- **[Minore / non verificato in questo ambiente]**: verifica manuale residua della finestra Electron (`npm run dev`, apertura del grafene) e della modalità `prefers-reduced-motion: reduce`.

---

## 7. Dubbi e domande per la regia

- Nessuno: se l'utente può aprire un attimo `npm run dev` in locale su macOS per confermare WebGL con il grafene nella finestra Electron, il controllo della parte A risulta completo.
