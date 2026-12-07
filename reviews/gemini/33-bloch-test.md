# Rapporto incarico 33 — Sezione «È una funzione di Bloch?» (`bloch-test`)

## 1. Cosa ho fatto

Ho realizzato e registrato la quarta e ultima sezione del capitolo «Teorema di Bloch» (`bloch-test`), seguendo `incarichi/gemini-33-bloch-test.md`, `incarichi/gemini-bloch-regole-sezioni.md` e la dispensa Parte 3 (r. 543–550, 569–572, 762–765, domanda R6 r. 2397–2398 / 2466–2467, esercizio E4 r. 2449 / 2484, script `materiale/parte3/verifica_bloch.py` blocco E9).

### File creati e modificati (per questo incarico)
- **Creati in `src/renderer/src/sections/bloch-test/`**:
  - `manifest.ts` — ordine delle 7 funzioni candidate (`cos-pi`, `exp-3pi`, `cos-half-pi`, `sin-2pi`, `bloch-mix`, `plane-wave`, `quad-phase`), specifica del cursore `q` (`−4…4 π/a`, passo `0,05`, iniziale `2,40`), passo di riferimento `a = 3 Å`, griglia 4 celle (`x ∈ [−0,5a, 3,5a]`, 481 campioni) e costanti numeriche.
  - `store.ts` — store Zustand (`candidateId`, `periodFactor: 1 | 2`, `qFrac`, `transition`, `highlight`, `pulse`).
  - `model.ts` — valutazione complessa delle 7 candidate, verifica del rapporto tramite `blochRatioTest1D`, campionamento puntuale con distinzione fra zeri del denominatore e zeri del solo numeratore (`blochRatioCurve1D`), ripiegamento nella prima zona tramite `foldToFirstZone1D` (su passo `a` o `2a`), ricostruzione di `u_k(x)` su 3 celle (`blochPeriodicPart1D`), nuvola di rapporti complessi per funzioni non di Bloch e forme simboliche scritte di `u_k(x)`.
  - `model.test.ts` — 5 test unitari su tutti i numeri di controllo di E4 (`(a)`, `(b)`, `(c)` per `a` e `2a`), delle candidate 4–5 dello script `verifica_bloch.py` e delle candidate 6–7 (`q = 3π/a` e fase quadratica).
  - `RatioCompareView.tsx` — Vista 1 («ψ(x) e ψ(x+a)», o `2a`) su Canvas 2D: guida verticale sugli ioni `0, a, 2a, 3a` e freccia `+a`/`+2a` in colore `a`; fascia superiore con `ψ(x)` (`Re` continua, `Im` tratteggiata, inviluppo tenue `±|ψ|`) e copia traslata `ψ(x+p)` in `TOKENS.muted` tratteggiato; fascia inferiore divisa in due sottografici ad assi fissi: modulo `|ψ(x+p)/ψ(x)|` su `[0, 3]` (interruzione al bordo `y = 3` con freccia verso l'alto `↑` dove diverge) e `arg/π` su `[−1, 1]` senza tratti verticali ai salti `+1 ↔ −1`. Negli zeri `ψ(x) = 0` con rapporto finito ai lati compaiono un'interruzione e un cerchio vuoto; quando il rapporto varia con `x` la fascia assume fondo neutro scuro `TOKENS.raised` con badge «cambia con x». Al passaggio del mouse mostra la sonda collegata fra `x` e `x + passo`.
  - `VerdictView.tsx` — Vista 2 («Esito») su Canvas 2D: a sinistra il cerchio unitario con fasore `e^{ik·passo}` in colore `k` (o la nuvola dei rapporti campionati se non è di Bloch); a destra `u_k(x) = e^{−ikx}ψ(x)` su 3 celle affiancata alla sovrapposizione in trasparenza delle 3 celle su `[0, passo]` (`coincidono ✓`), oppure il grafico di `|ψ(x)|²` su 3 celle con spiegazione quando non è di Bloch.
  - `formulas.ts` — formula viva principale su tre righe (`ψ(x+p)/ψ(x) = e^{ikp} (costante) ⇔ ψ(x) = e^{ikx}u_k(x), u_k(x+p) = u_k(x)`) e definizioni (`k ≡ k − 2π/p`, `u_k(x) = e^{−ikx}ψ(x)`), aggiornate dinamicamente per passo `a` o `2a`.
  - `strings.ts` — tutte le stringhe di interfaccia e la scheda guida («L’idea», «Come intervengono i parametri», «Cosa provare», «Dettagli formali» chiuso con E4, R6, r. 569–572, r. 762–765 e collegamenti, più `.foot`).
  - `blochTest.css` e `BlochTestSection.tsx` — impaginazione `SectionLayout`, interruttore segmentato «Passo a / Passo 2a» nel topbar, `PresetMenu` + cursore `q` condizionato, riga di esito in testa a Vista 2 con pulsante «Attiva passo 2a» quando la candidata fallisce con `a` ma è di Bloch con `2a`, elenco valori e `GuidePanel`.
- **Modificati (entro i permessi)**:
  - `src/renderer/src/physics/bloch.ts` — aggiunte `blochRatioCurve1D` (campionamento puntuale di `f(x)`, `f(x+p)`, modulo e fase/π in `(−1, 1]` con separazione degli zeri del denominatore) e `blochPeriodicPart1D` (`u_k(x) = e^{−ikx}f(x)`). Le funzioni preesistenti non sono state modificate.
  - `src/renderer/src/physics/bloch.test.ts` — aggiunti 3 test per `blochRatioCurve1D` e `blochPeriodicPart1D`.
  - `src/renderer/src/sections/bloch.ts` — importato `BlochTestSection` e sostituito `null` nella riga `bloch-test`.

### `git status -s` a fine lavoro
- File modificati/aggiunti da questo incarico: `src/renderer/src/sections/bloch-test/` (nuova cartella), `src/renderer/src/sections/bloch.ts`, `src/renderer/src/physics/bloch.ts`, `src/renderer/src/physics/bloch.test.ts`, `reviews/gemini/33-bloch-test.md`.
- Restano inoltre nella working tree modifiche preesistenti non committate di incarichi precedenti (`incarichi/`, `progetto.md`, `reviews/`, `src/renderer/src/home/blochPreviews.ts`, `src/renderer/src/sections/bloch-form/`, `src/renderer/src/sections/bloch-ring/`, `src/renderer/src/sections/bloch-momentum/`).

### Cosa mostra la sezione all'apertura
- Candidata iniziale: `(a) cos(πx/a)` con `Passo a`.
- Vista 1: `Re ψ(x)` (`cos(πx/a)`) e `ψ(x+a)` (`−cos(πx/a)`) opposte di segno sulle 4 celle, con freccia `+a` in alto; sotto, le due rette orizzontali costanti `|ψ(x+a)/ψ(x)| = 1` e `fase ka/π = 1,00`, interrotte dai cerchi vuoti sugli zeri comuni in `x = −0,5a, 0,5a, 1,5a, 2,5a, 3,5a`.
- Vista 2: riga di esito `È di Bloch (passo a): k = 1,00 π/a (nella prima zona) · bordo della prima zona`; a sinistra fasore in `−1` (`e^{ika} = −1,00`); a destra `u_k(x)` su 3 celle e le 3 celle sovrapposte coincidenti (`coincidono ✓`).
- Valori a destra: `ψ(x) = cos(πx/a)`, rapporto `−1,00`, fase `ka/π = 1,00`, `k_rid = 1,00 π/a (1,047 Å⁻¹)`, `u_k(x) = ½(1 + e^{−2iπx/a})`.

---

## 2. Cosa ho verificato davvero (comandi ed esiti)

1. **Typecheck**:
   - `export PATH="$PWD/.tools/node/bin:$PATH" && npm run typecheck` → **esito 0** (`tsc --noEmit -p tsconfig.node.json && tsc --noEmit -p tsconfig.web.json`).
2. **Test unitari**:
   - `./node_modules/.bin/vitest run src/renderer/src/physics/bloch.test.ts src/renderer/src/sections/bloch-test/model.test.ts` → **2/2 file, 26/26 test passati** (21 in `bloch.test.ts`, 5 in `bloch-test/model.test.ts`).
   - Dopo l'ultimo ritocco grafico su `RatioCompareView.tsx`: `./node_modules/.bin/vitest run --maxWorkers=1` su tutta la suite → **46/46 file passati, 574/574 test passati** (`34,92 s`).
3. **Build di produzione** (dopo l'ultima modifica):
   - `export PATH="$PWD/.tools/node/bin:$PATH" && npm run build` → **esito 0** (`typecheck` + `electron-vite build`: main `49 ms`, preload `17 ms`, renderer 393 moduli trasformati in `970 ms`).
4. **Verifica nel browser** (`npm run dev:web` su `http://localhost:5173/`, poi terminato a fine verifica con `lsof -i :5173` privo di processi in ascolto):
   - **0 errori in console** e **0 `.katex-error`** sia su `bloch-test` (con «Dettagli formali» chiuso e aperto) sia sulle altre tre sezioni del capitolo.
   - Verificate interazioni: hover sui termini della formula viva (`k`, `a`, `ψ` → `has-hl`), hover su Vista 1 (aggiornamento riga informativa), apertura «Dettagli formali», clic su «Attiva passo 2a» su `(c)`.

### Numeri controllati a schermo (`a = 3 Å`)
- **`(a) cos(πx/a)` (Passo `a`)**: rapporto `−1,00`, `fase ka/π = 1,00`, `k_rid = 1,00 π/a (1,047 Å⁻¹)`, `u_k(x) = ½(1 + e^{−2iπx/a})`, cerchi vuoti sugli zeri comuni.
- **`(b) exp(3iπx/a)` (Passo `a`)**: rapporto `−1,00`, `fase ka/π = 1,00`, `k = 3,00 π/a (3,142 Å⁻¹)` ridotto a `k_rid = 1,00 π/a (1,047 Å⁻¹)`, `u_k(x) = e^{2iπx/a}`.
- **`(c) cos(πx/2a)`**:
  - con **Passo `a`**: `Non è di Bloch con passo a`, fascia neutra `cambia con x · ↑ oltre scala (> 3)` con frecce verso l'alto al bordo `y = 3`, `fase ka/π: varia con x`, `k ridotto: non definito`, pulsante suggerito `Attiva passo 2a`;
  - cliccando **`Attiva passo 2a`**: rapporto `−1,00`, `fase 2ka/π = 1,00`, `k_rid = 0,50 π/a (0,524 Å⁻¹)`, frase `bordo della zona del reticolo di passo 2a`, `u_k(x) = ½(1 + e^{−iπx/a})`, freccia `+2a` in Vista 1 e 3 celle di passo `2a` (`0, 2a, 4a, 6a`) in Vista 2.
- **`sin(2πx/a)` (Passo `a`)**: rapporto `1,00`, `fase ka/π = 0,00`, `k_rid = 0,00 π/a`.
- **`exp(0,3iπx/a)·(1 + exp(2iπx/a))` (Passo `a`)**: rapporto `0,59 + 0,81i`, `fase ka/π = 0,30`, `k_rid = 0,30 π/a`, `u_k(x) = 1 + e^{2iπx/a}`.
- **`exp(iqx)` (`q` libero)**: cursore `q` da `−4` a `4 π/a`; portato a `3,00 π/a` dà rapporto `−1,00`, `fase ka/π = 1,00`, `k_rid = 1,00 π/a` e `u_k(x) = e^{2iπx/a}`, identico alla `(b)`.
- **`exp(iπx²/a²)`**: `Non è di Bloch con passo a`, `|ψ|² ≡ 1` sul riquadro destro di Vista 2, nuvola distribuita su tutto il cerchio unitario e salti `+1 ↔ −1` della fase in Vista 1 senza tratti verticali.

### Misure DOM alle tre dimensioni (rilevate dopo le correzioni; dopo l'ultimo ritocco delle tacche `|ρ|` i file CSS e il layout non sono cambiati)
- **`1280×800`** (`nav 220`, `main 660×800`, `aside 400×800`):
  - `main`: `scrollHeight = clientHeight = 800 px` (nessuno scroll verticale).
  - `(a)` e `exp(iqx)`: Vista 1 canvas `660 × 325,17 px`, Vista 2 canvas `660 × 241,36 px`, `.params` `660 × 77,47 px`.
  - `(c)` con suggerimento `Passo 2a`: Vista 2 canvas `660 × 239,17 px`.
- **`1100×800`** (`nav 200`, `main 540×800`, `aside 360×800`):
  - `main`: `scrollHeight = clientHeight = 800 px` (nessuno scroll verticale).
  - `(a)` e `exp(iqx)` (`q = 2,40 π/a`): Vista 1 canvas `540 × 306,67 px` (riquadro `~333 px`), Vista 2 canvas `540 × 241,36 px` (riquadro `~269 px`), `.params` `540 × 77,47 px`. Con `q` sul bordo di zona (`k = π/a`) la riga di esito può andare su 2 righe e il canvas di Vista 2 passa a `223,88 px` (riquadro complessivo `~269 px`, oltre i `240 px` richiesti).
- **`800×700`** (`nav` collassata, `main 490×700`, `aside 310×700`):
  - `main`: `scrollHeight = clientHeight = 700 px`, `aside` scorrevole verticalmente.
  - `(a)` e `exp(iqx)`: Vista 1 canvas `490 × 233,88 px`, Vista 2 canvas `490 × 184,16 px`, `.params` `490 × 73,47 px`.
  - `(c)` (Passo `a`, con riga di suggerimento): Vista 2 canvas `490 × 161,09 px`, bottone `Attiva passo 2a` interamente visibile (`110,4 × 22,2 px`).

---

## 3. Cosa non ho potuto verificare

- Avvio dell'app desktop Electron nativa (`npm run dev` / pacchetto in `out/`): la verifica interattiva è stata eseguita sul renderer servito da `npm run dev:web` nel browser integrato.
- Comportamento visivo interattivo con `prefers-reduced-motion: reduce` attivo nel browser: lo stato di `bloch-test` usa `useTweened` (`ui/motion.ts`), che azzera la transizione quando la media query è attiva, ma la verifica visiva nel browser è stata effettuata con transizioni normali.

---

## 4. Problemi trovati e risolti durante la verifica

*(Nessun problema bloccante o importante residuo. Elenco dei difetti emersi nel primo controllo nel browser, già corretti e riverificati sugli screenshot finali.)*
1. **Importante — Stringhe LaTeX non convertite sui canvas** (`strings.ts`, `RatioCompareView.tsx`): comparivano `\psi(x)` nel titolo di Vista 2 e `\arg[...]` nel sottografico `arg/π` quando `!isBloch`, perché `drawMathText`/`drawRichText` usano simboli Unicode diretti. Risolto sostituendo con `ψ` e `arg[$ψ(x+a)/ψ(x)$] / π` e riverificato sugli screenshot.
2. **Importante — Taglio orizzontale della Formula viva a `1100×800` e `800×700`** (`formulas.ts`): la seconda riga `⟺ ψ(x) = e^{ikx} u_k(x), u_k(x+a) = u_k(x)` usciva dal bordo destro del pannello. Risolto portando `MAIN_FORMULA` su tre righe corte in `\begin{gathered}`; nessuna troncatura né scroll orizzontale a `800×700`.
3. **Importante — Collisione tra freccia asintoto `↑` e badge scuro in `(c)` Passo `a`** (`RatioCompareView.tsx`): la freccia in `x = 3a` entrava nel bordo inferiore del badge `cambia con x · ↑ oltre scala (> 3)`. Risolto riservando la fascia superiore (`L.modTop + 2…17`) al titolo e al badge, con il bordo `y = 3` a `L.modTop + 20` e le frecce `↑` sotto `yTop`.
4. **Minore — Sovrapposizione `— Re -- Im` su `3a`/`6a` in Vista 2 a `1280×800` e `1100×800`** (`VerdictView.tsx`): spostata `— Re -- Im` nell'intestazione in alto a destra del pannello `u_k` e accorciato il titolo sotto `230 px` di larghezza (`$u_k(x)$ (3 celle)`).
5. **Minore — Troncamento del footer di Vista 1 e contatto tacche `0, 1, 2, 3` a `800×700`** (`strings.ts`, `RatioCompareView.tsx`): accorciata la frase del footer così resta intera fino a `800×700`; aumentata leggermente la quota di `modH` (`53%` della fascia rapporto) e omessa la cifra intermedia `2` (mantenendo la griglia) quando l'altezza del grafico `|ρ|` è `< 36 px` (`800×700`), lasciando `0, 1, 3` ben spaziati.

---

## 5. Richieste, scelte effettuate e dubbi per la regia

- **Richieste per file comuni (`ui/`, `viz/`, `strings.ts`, `home/`)**: nessuna.
- **Scelte dove l'incarico lasciava libertà**:
  1. **Sottografici separati per modulo `[0, 3]` e fase/π `[−1, 1]`**: invece di sovrapporre due assi verticali diversi sullo stesso riquadro, i due grafici condividono le guide `0, a, 2a, 3a` in due fasce allineate, evitando collisioni tra `|ρ| = 1`, `fase = 1` e le frecce `↑` di uscita da scala.
  2. **Helper puri `blochRatioCurve1D` e `blochPeriodicPart1D` in `physics/bloch.ts`**: anziché alterare `blochRatioTest1D` (che marca `NaN` anche quando `f(x+p) = 0`), ho lasciato intatto `blochRatioTest1D` per il verdetto e aggiunto `blochRatioCurve1D` per distinguere `ψ(x) = 0` (indefinito, interruzione + cerchio vuoto) da `ψ(x+p) = 0` con `ψ(x) ≠ 0` (rapporto `0`, come in `x = 0, 2a` per `(c)`).
  3. **Vista 2 fianco a fianco**: cerchio unitario a sinistra, `u_k(x)` su 3 celle `[0, 3·passo]` al centro e le 3 celle sovrapposte su `[0, passo]` a destra (`coincidono ✓`), in modo che tutte e tre le zone mantengano l'intera altezza della vista anche a `800×700`. Quando `!isBloch`, al posto di `u_k` viene disegnato `|ψ(x)|²` su 3 celle per rendere visibile perché `|ψ|²` periodica non basta.
  4. **Etichette nel `<select>` di `PresetMenu`**: non potendo usare KaTeX dentro `<option>`, le forme esponenziali usano `exp(...)` senza `_`, `^`, `{`, `}` letterali; la formula in KaTeX compare subito sotto il menu (`note` di `PresetMenu`) e nei Valori.

---

## 6. Stato del capitolo «Teorema di Bloch»

Ho aperto in sequenza tutte e quattro le sezioni del capitolo nella stessa sessione browser su `http://localhost:5173/`:

| # | Sezione (`id`) | Stato in `sections/bloch.ts` | Errori console | `.katex-error` | Note di stato |
|---|---|---|---|---|---|
| 1 | La forma di Bloch (`bloch-form`) | Attiva (`BlochFormSection`) | 0 | 0 (119 nodi) | Approvata al 2° giro dai revisori; difetti minori raccolti in `reviews/bloch/minori-da-fare.md`. |
| 2 | Anello di N atomi e k permessi (`bloch-ring`) | Attiva (`BlochRingSection`) | 0 | 0 (129 nodi) | Chiusa dopo 31c; residui minori in `reviews/bloch/minori-da-fare.md`. |
| 3 | Quasi-impulso, k + G e velocità (`bloch-momentum`) | Attiva (`BlochMomentumSection`) | 0 | 0 (116 nodi) | Consegnata e verificata tecnicamente (rapporto `32-bloch-quasi-impulso.md`), in attesa di revisori di fine capitolo. |
| 4 | È una funzione di Bloch? (`bloch-test`) | Attiva (`BlochTestSection`) | 0 | 0 | Completata e verificata tecnicamente e nel browser su tutte e 7 le candidate, passo `a`/`2a` e 3 risoluzioni. |

- **Integrità del capitolo**: `typecheck` verde, `574/574` test unitari verdi (inclusi 21 test in `physics/bloch.test.ts` e i test di modello di tutte e quattro le sezioni), `npm run build` verde (`393` moduli), navigazione completa tra tutte e quattro le sezioni con console pulita e nessuna formula KaTeX in errore.
