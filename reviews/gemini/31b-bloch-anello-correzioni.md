# Rapporto incarico `gemini-31b-bloch-anello-correzioni.md` — `bloch-ring`

## 1. Cosa ho fatto

Ho applicato tutte le 10 correzioni richieste in `incarichi/gemini-31b-bloch-anello-correzioni.md` (derivate dai rapporti `reviews/bloch/bloch-ring-critico-grafico.md` e `reviews/bloch/bloch-ring-studente.md`, nel rispetto di `AGENTS.md` e `incarichi/gemini-bloch-regole-sezioni.md`) sulla sola sezione `src/renderer/src/sections/bloch-ring/`.

### Elenco dei file toccati
- `src/renderer/src/sections/bloch-ring/model.ts`
- `src/renderer/src/sections/bloch-ring/model.test.ts`
- `src/renderer/src/sections/bloch-ring/formulas.ts`
- `src/renderer/src/sections/bloch-ring/strings.ts`
- `src/renderer/src/sections/bloch-ring/AllowedKPlot.tsx`
- `src/renderer/src/sections/bloch-ring/RingView.tsx`
- `src/renderer/src/sections/bloch-ring/BlochRingSection.tsx`
- `src/renderer/src/sections/bloch-ring/blochRing.css`

Nessun file di `ui/`, `viz/`, `physics/`, `bloch.ts`, altri autori o Fononi è stato toccato.

### Tabella di stato dei punti 1–10

| Punto | File toccati | Modifica applicata e riscontro a schermo | Stato |
| :--- | :--- | :--- | :--- |
| **1. Asse `k (π/a)` e tacca `2π/a`** | `AllowedKPlot.tsx`, `strings.ts` | Etichetta asse aggiornata a `k (π/a)`, allineata a destra senza toccare `2` e senza tagli a `800×700` (`kAxisY = h - 42`, `PAD.r = 58`), tacca aggiunta sotto `2`. | Verificato |
| **2. Parentesi `Δk`, etichetta ripiegamento e cerchio `k > π/a`** | `AllowedKPlot.tsx` | Parentesi `Δk = 2π/(Na)` spostata sotto l'asse `k` (`kAxisY + 12`, etichetta a `kAxisY + 29`); arco di ripiegamento con cerchio tratteggiato per `k > π/a` distinto dal cerchietto cavo a `-π/a`; etichetta ripiegamento (`1,25π/a ↦ −0,75π/a`, `1,50π/a ↦ −0,50π/a`) disegnata dopo l'arco con sfondo `TOKENS.bg` al vertice; stato non permesso marcato con `×` neutra (`TOKENS.text`). | Verificato |
| **3. Ripiegamento e numero di lobi (`s > N/2`)** | `strings.ts`, `BlochRingSection.tsx`, `blochRing.css` | Messaggio informativo dedicato (`$k$ e $k - G$: stesso $C$, stesso stato; frecce uguali, quanti lobi lo decide la banda.`) nella riga `.bloch-ring-info` a altezza fissa (`34 px`, zero ellipsis); spiegazione aggiunta nella Guida (*Cosa provare* e *Come intervengono i parametri*, incluso il fatto che con `N` dispari nessun punto cade sul bordo zona). | Verificato |
| **4. Anello più grande, atomi, frecce ed etichetta `a`** | `RingView.tsx`, `strings.ts` | Raggio massimo scalato con `N` (`0.84..1.00`, vedi misure sotto); atomi di raggio `4.4` (`N ≤ 20`) / `4.0` (`N > 20`) disegnati sopra la coda delle frecce; `a` e `x + Na ≡ x` posizionati all'esterno della cresta dell'onda; nota «non in scala» in Guida. | Verificato |
| **5. Colori (`VG` e `x + Na ≡ x`)** | `AllowedKPlot.tsx`, `RingView.tsx`, `BlochRingSection.tsx`, `blochRing.css` | Rimosso il rosso/corallo `VG` da avvisi, `k` non permesso, cerchio di ripiegamento e giunzione (ora in colori neutri + forma/tratteggio); arco `x + Na ≡ x` in `TOKENS.muted` che non si accende su hover di `ψ`, ma solo su `a`. | Verificato |
| **6. Stato finale «Fai il giro», `C^j` e `prefers-reduced-motion`** | `RingView.tsx`, `strings.ts` | Etichette statiche `C^j` mostrate a fine giro anche con `prefers-reduced-motion: reduce` (`N ≤ 12`: tutti i `C^j`; `N > 12`: `C^{N} = 1`, `C`, `C^2`, `C^{N-1}`); arco del giro più sottile e semi-trasparente disegnato sotto le frecce; definizione di `C^j = e^{ikja}` in Guida (*Come leggere la scena*). | Verificato |
| **7. Colonna destra (Definizioni, `Values`, `\dfrac`)** | `formulas.ts`, `BlochRingSection.tsx`, `blochRing.css` | Definizione `C` spezzata su due righe prima di `⟹ C = ...`; `Δk` con `\dfrac{2\pi}{Na} = \dfrac{2\pi}{L}`; `Values` compattati su 1 riga a `1280`/`1100` e ≤ 2 righe a `800×700` (`k = 1,25 π/a (1,309 Å⁻¹)`), senza riga extra sotto per `s > N/2`. | Verificato |
| **8. Entrambi i bottoni attivi con `k` non permesso** | `RingView.tsx` | Giunzione disegnata per ultima sopra le onde e frecce in tratto neutro, con etichetta esterna «giunzione» e linea guida. | Verificato |
| **9. Stati degeneri (`V_G = 0`, banda 1 vs banda 2)** | `model.ts`, `model.test.ts`, `strings.ts`, `BlochRingSection.tsx` | Rilevata degenerazione (`|E_band − E_neighbor| < 1e-3` eV) in `model.ts`; nota `V = 0: a questo k due bande hanno la stessa energia; lo stato non è unico e la scena ne mostra uno dei possibili.` con precedenza: `k` non permesso → degenere → ripiegato → giro → default; richiamo in Guida (*Dettagli formali*). | Verificato |
| **10. Testi, refusi, leggibilità e KaTeX** | `strings.ts` | Introdotto indice `j` (`x = ja`, `j = 0, 1, ..., N − 1`) e orientamento nel piano complesso (`→` fase `0`, `↑` fase `π/2`), legenda `cerchio: Re ψ = 0`, corretti refusi (`gli N valori`, `(N atomi`), corretto `$` mancante in `strings.ts` (zero warning KaTeX in console). | Verificato |

### Scelte progettuali principali
- **Riga informativa a wrapping stabile (`blochRing.css`)**: anziché troncare con `text-overflow: ellipsis` a larghezze intermedie (dove `ringNoteDegenerate` risultava troncata a `1100×800`), `.bloch-ring-info` ha altezza fissa `34 px` (`flex: 0 0 34px; line-height: 16px; white-space: normal;`) a tutti i viewport: in questo modo le note corte restano su 1 riga (`1100`/`1280`), la nota degenere va a capo su 2 righe senza tagli e la scena non salta cambiando stato.
- **Dimensionamento dell'anello (`RingView.tsx`)**: raggio esterno scalato tra `0.84` e `1.00` del raggio massimo disponibile in funzione di `N` (`maxOuterR = Math.max(54, Math.min(w * 0.44, h * 0.47))`), mantenendo sia la buona proporzione verticale dell'anello (`N = 8`), sia una spaziatura leggibile delle frecce a `N = 32`.

### Schermata iniziale e numeri osservati a schermo
Nella schermata iniziale (`N = 8`, `s = 1`, `a = 3,0 Å`, `V_G = -1,00 eV`, `banda = 1`, entrambi i bottoni spenti):
- `vettore d’onda k`: `k = 0,25 π/a (0,262 Å⁻¹)`
- `k ridotto (1ª zona)`: `k_rid = 0,25 π/a (0,262 Å⁻¹)`
- `passo Δk`: `Δk = 0,25 π/a (0,262 Å⁻¹)`
- `fattore di passo C`: `C = 0,71 + 0,71i`
- `energia E_n(k)`: `E = 0,13 eV · banda 1`
- `stati per banda`: `8 livelli, 16 posti`
- `giro completo C^N`: `attiva «Fai il giro» per verificare`
- Riga informativa anello: `condizione periodica sull’anello di lunghezza L=Na: ψ(x+Na)=ψ(x)`
- Contatore sotto il grafico `k permessi`: `N = 8 celle → 8 valori di k → ogni banda: 8 livelli, 16 posti con lo spin`

Altre configurazioni verificate:
- Ripiegamento (`N = 8, s = 5, banda 1`): `k = 1,25 π/a (1,309 Å⁻¹)`, `k_rid = -0,75 π/a (-0,785 Å⁻¹)`, `C = -0,71 - 0,71i`, `E = 2,09 eV · banda 1`, nota `k e k−G: stesso C, stesso stato; frecce uguali, quanti lobi lo decide la banda.`, etichetta sull'arco `1,25π/a ↦ −0,75π/a`.
- Ripiegamento a `800×700` (`N = 8, s = 6, banda 1`): `k = 1,50 π/a (1,571 Å⁻¹)`, `k_rid = -0,50 π/a (-0,524 Å⁻¹)`, `C = 0,00 - 1,00i`, `E = 0,89 eV · banda 1`, etichetta `1,50π/a ↦ −0,50π/a`.
- Stati degeneri (`V_G = 0`, `N = 8`, `s = 4`): `k = 1,00 π/a (1,047 Å⁻¹)`, `C = -1,00 + 0,00i`, `E = 4,18 eV · banda 1` e `E = 4,18 eV · banda 2`, entrambi con la nota completa su 2 righe senza troncamento (`sw = 540, cw = 540`).
- Entrambi i bottoni attivi con `k` non permesso (`k = -0,38 π/a (-0,398 Å⁻¹)`): `C = 0,37 - 0,93i`, `E = 0,46 eV · banda 1`, `giro completo C^N`: `e^{ikNa} ≠ 1 (non si chiude)`.

### Misure DOM ai 3 viewport e geometria dell'anello a `1100×800`
- **`1280×800`**: viste `660 × 341,1 px` (canvas `660 × 282,6 px`) e `660 × 314,9 px` (canvas `660 × 263,9 px`); `.bloch-ring-info` `660 × 34 px` (`sw = 660, cw = 660`); `Values` tutti su `1` riga (`19,5 px`, anche in stato `s = 5`); `defsH`: `[21.6, 21.6, 32.8]`; `page` e `stage`: `sh = 800, ch = 800`.
- **`1100×800`**: viste `540 × 306,1 px` (canvas `540 × 247,6 px`) e `540 × 282,6 px` (canvas `540 × 231,6 px`); `.bloch-ring-info` `540 × 34 px` (`sw = 540, cw = 540`); `Values` tutti su `1` riga (`19,5 px`, anche in stato `s = 5`); `defsH`: `[21.6, 21.6, 32.8]`; `page` e `stage`: `sh = 800, ch = 800`.
- **`800×700`**: viste `490 × 254,9 px` (canvas `490 × 196,4 px`) e `490 × 235,3 px` (canvas `490 × 184,3 px`); `.bloch-ring-info` `490 × 34 px` (`sw = 490, cw = 490`); `Values` su `1`–`2` righe (`19,5` o `39 px`); `defsH`: `[21.6, 21.6, 32.8]`; `page` e `stage`: `sh = 700, ch = 700`.
- **Raggio e lunghezza frecce a `1100×800`** (canvas anello `540 × 247,6 px`, `halfH = 123,8 px`):
  - **`N = 8`**: `outerR = 103,8 px` (`83,9%` di `halfH`; con onda, frecce ed etichetta `a`/`x + Na ≡ x` supera il `90%`), `baseR = 81,0 px`, passo tra atomi `63,6 px`, lunghezza freccia visibile `20,4 px` (`≥ 16 px`).
  - **`N = 32`**: `outerR = 110,8 px` (`89,5%` di `halfH`), `baseR = 94,2 px`, passo tra atomi `18,5 px`, lunghezza freccia visibile `10,4 px` (`≥ 10 px`).

## 2. Cosa ho verificato davvero

Eseguiti dopo l'ultima modifica (`blochRing.css`), tutti con uscita `0`:
1. **Typecheck**: `export PATH="$PWD/.tools/node/bin:$PATH" && npm run typecheck` (`tsc --noEmit -p tsconfig.node.json && tsc --noEmit -p tsconfig.web.json`) — passato senza errori.
2. **Test unitari**: `npm test -- --maxWorkers=2` — `44` file di test passati su `44`, `557` test passati su `557` in `19,21 s`, compreso `src/renderer/src/sections/bloch-ring/model.test.ts` (`5/5` test passati).
3. **Build di produzione**: `npm run build` — completata (`✓ built in 1.07s`).
4. **Verifica visiva e DOM su browser (Chromium via CDP)**: eseguito `verify_ring_31b.mjs` su server Vite locale (`http://localhost:5173/`, poi arrestato e verificato con `lsof -i :5173` vuoto), ispezionando le schermate a `1280×800`, `1100×800` e `800×700`, gli stati `s = 5`, `s = 6`, `N = 32` (`s = 1` + giro completo), `N = 12` con `prefers-reduced-motion: reduce` + giro completo, «Fai il giro» + «k qualunque» con `k = -0,38 π/a` e `V_G = 0` (`s = 4`, bande 1 e 2). Console priva di errori JS o warning KaTeX (solo 404 di `favicon.ico`).

## 3. Cosa non ho potuto verificare

- L'app impacchettata dentro la finestra nativa Electron (`npm run dev` / binario Electron), avendo verificato la resa web tramite Vite (`npm run dev:web`) e Chromium headless via CDP.
- Il trascinamento manuale continuo dell'utente sullo slider con frame rate in tempo reale (verificato tramite impostazione programmatica degli stati discreti e continui negli screenshot).

## 4. Problemi trovati

Nessun problema residuo bloccante, importante o minore rilevato nei file modificati dopo le verifiche finali. (Il 404 in console riguarda la sola risorsa globale `favicon.ico` assente dal server web di sviluppo, non la sezione `bloch-ring`.)

## 5. Dubbi e domande per la regia

Nessuno.
