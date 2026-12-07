# Parte 3 — Verifica tecnica (`bloch-momentum` e `bloch-test`)

## 1. Cosa ho fatto
Ho eseguito i controlli tecnici richiesti dall'incarico 34 su `bloch-momentum` e `bloch-test` (e sulla navigazione sequenziale dell'intero capitolo): `typecheck`, suite completa di test Vitest (`--maxWorkers=2`), build di produzione, audit dei permessi tramite `git status -s` e `git diff`, controllo console/KaTeX su tutte e quattro le sezioni dalla schermata iniziale, e verifica puntuale di tutti i numeri a schermo richiesti dagli incarichi 32, 33 e 34.

## 2. Comandi eseguiti ed esiti

Tutti eseguiti con `export PATH="$PWD/.tools/node/bin:$PATH"`:

| Comando | Esito | Dettaglio |
|---|---|---|
| `npm run typecheck` | **OK (exit 0)** | `tsc --noEmit -p tsconfig.node.json && tsc --noEmit -p tsconfig.web.json`, 0 errori. |
| `npm test -- --maxWorkers=2` | **OK (exit 0)** | **46/46 file di test passati, 574/574 test passati** in `18,78 s` (conferma i 574 test dichiarati da Gemini; nessun timeout su `pseudoCore1d`). |
| `npm run build` | **OK (exit 0)** | `typecheck` + `electron-vite build`: main (`1,21 kB`, `54 ms`), preload (`0,14 kB`, `18 ms`), renderer (`393` moduli in `1,05 s`). |

## 3. Controllo permessi (`git status -s` e `git diff`)

Confrontando `git status -s` e `git diff` con i file dichiarati nei rapporti `32-bloch-quasi-impulso.md` e `33-bloch-test.md`:

- **File attribuibili agli incarichi 32 e 33 (tutti entro i permessi):**
  - `src/renderer/src/sections/bloch-momentum/` (nuova cartella — incarico 32)
  - `src/renderer/src/sections/bloch-test/` (nuova cartella — incarico 33)
  - `src/renderer/src/sections/bloch.ts` (solo righe di import e registrazione di `bloch-momentum` e `bloch-test`, oltre a `bloch-ring` del 31)
  - `src/renderer/src/physics/bloch.ts` (aggiunte `blochVelocity1D`, `blochMaxVelocityK1D`, `blochRatioCurve1D`, `blochPeriodicPart1D` senza alterare firme preesistenti)
  - `src/renderer/src/physics/bloch.test.ts` (aggiunti i test relativi a 32 e 33)
  - `reviews/gemini/32-bloch-quasi-impulso.md` e `reviews/gemini/33-bloch-test.md`
- **Altri file presenti in `git status -s` (NON attribuibili a 32/33, verificate le diff):**
  - `incarichi/gemini-31b…`, `gemini-31c…`, `gemini-32…`, `gemini-33…`, `gemini-bloch-regole-sezioni.md`, `revisione-34…`, `progetto.md`, `reviews/bloch/*`, `reviews/gemini/30b…31c`: file della regia e degli incarichi 30b–31c non ancora committati.
  - `src/renderer/src/home/blochPreviews.ts`: diff verificato (`git diff`) — contiene solo l'inviluppo `±|ψ|` nella miniatura della home (incarico 30b), nulla di 32/33.
  - `src/renderer/src/sections/bloch-form/*` e `src/renderer/src/sections/bloch-ring/*`: modifiche degli incarichi 30b–31c.
- **Conclusione permessi:** **OK**, nessuna violazione di permessi da parte degli incarichi 32 e 33.

## 4. Console e `.katex-error` sulle quattro sezioni del capitolo

Aperte in sequenza dalla schermata iniziale `http://localhost:5173/` a `1280×800`:

| # | Sezione | Errori console (navigazione pulita) | `.katex-error` |
|---|---|---|---|
| 1 | `La forma di Bloch` (`bloch-form`) | **0** | **0** |
| 2 | `Anello di N atomi e k permessi` (`bloch-ring`) | **0** | **0** |
| 3 | `Quasi-impulso, k + G e velocità` (`bloch-momentum`) | **0** | **0** |
| 4 | `È una funzione di Bloch?` (`bloch-test`) | **0** | **0** |

**Nota tecnica minore (non bloccante):** durante la Parte 1, quando nella pagina era rimasta attiva una selezione di testo del browser sopra un nodo testuale dinamico che si accorciava al clic rapido, la console ha registrato `Uncaught IndexSizeError: Failed to execute 'setEnd' on 'Range'` (`http://localhost:5173/:21`). Nella navigazione normale (senza selezione di testo attiva) non si è mai presentato alcun errore né warning.

## 5. Numeri controllati a schermo

### 5.1 `bloch-momentum` ($a = 3{,}0\ \text{Å}$)

| Controllo | Valore atteso | Valore visto a schermo | Esito |
|---|---|---|---|
| Reticolo vuoto ($V = 0$), $k = 0$: $E_1, E_2, E_3$ | `0`; `16,71`; `16,71 eV` | `0,00`; `16,71`; `16,71 eV` | **OK** |
| Reticolo vuoto ($V = 0$), $k = \pi/a$: $E_1, E_2, E_3$ | `4,18`; `4,18`; `37,60 eV` | `4,18`; `4,18`; `37,60 eV` | **OK** |
| Reticolo vuoto, $k = \pi/a$, bande 1 e 2: $v = \pm\hbar q/m_0$ e nota degenere | `∓12,12 · 10⁵ m/s`, velocità opposte, nota degenere | Banda 1: `−12,12 · 10⁵ m/s` (`q = k − G = −1,05 Å⁻¹`); Banda 2: `+12,12 · 10⁵ m/s` (`q = k = 1,05 Å⁻¹`); nota degenere `V_G = 0: qui due bande hanno la stessa energia. Sono due stati distinti, le onde e^{iπx/a} ed e^{-iπx/a}, con velocità opposte.` | **OK** |
| Reticolo vuoto, $k = 0$, bande 2 e 3: $v = \pm\hbar q/m_0$ e nota degenere | `∓24,25 · 10⁵ m/s`, velocità opposte, nota degenere | Banda 2: `−24,25 · 10⁵ m/s` (`q = k − G = −2,09 Å⁻¹`); Banda 3: `+24,25 · 10⁵ m/s` (`q = k + G = 2,09 Å⁻¹`); nota degenere `…e^{iGx} ed e^{-iGx}, con velocità opposte.` | **OK** |
| Reticolo vuoto, $k = \pi/a$, bande 3 e 4 | Banda 4 non raggiungibile (`max = 3`) | `Banda n` ha max `3` (`+` disabilitato); banda 3 dà `E = 37,60 eV`, `v = −36,37 · 10⁵ m/s` (`q = k − 2G = −3,14 Å⁻¹`). | **OK** (banda 4 non prevista) |
| Reticolo vuoto, banda 1, $k = 0{,}50\,\pi/a$ | `v = 6,06 · 10⁵ m/s`, resto = 0 per $m = 0$ e ≠ 0 per $m = 1$ | `v = 6,06 · 10⁵ m/s` (`q = k = 0,52 Å⁻¹`), resto `0,000 Å⁻¹ · autostato di p̂` ($m = 0$) e `2,094 Å⁻¹` ($m = 1$) | **OK** |
| Potenziale d'apertura ($V_G = -3, V_{2G} = -1{,}5$), $k = \pi/a$, bande 1–3 | $\|v\| < 0{,}01 \cdot 10^5\ \text{m/s}$ | Banda 1 (`0,60 eV`): `0,00`; Banda 2 (`7,08 eV`): `0,00`; Banda 3 (`37,53 eV`): `0,00 · 10⁵ m/s` | **OK** |
| Potenziale d'apertura, $k$ interno (`0,40 π/a`): $v$ vs pendenza da due $E$ vicini | `E(0,39) = -0,76`, `E(0,41) = -0,71 eV` → $\Delta E / (\hbar \Delta k) \approx 3{,}6 \cdot 10^5$ (con arrotondamento a 0,01 eV; esatto `3,3503 · 10⁵ m/s`) | `E(0,39) = −0,76 eV`, `E(0,40) = −0,74 eV`, `E(0,41) = −0,71 eV`; `v = 3,35 · 10⁵ m/s` | **OK** |
| $E(k + mG) = E(k)$ per $m = -2 \dots +2$, tutti i 5 punti dentro il grafico | `−0,74 eV` costante; 5 zone `[-5, 5]` | `−0,74 eV` identica per tutti gli $m$; punti in `−3,60`, `−1,60`, `0,40`, `2,40`, `4,40 π/a` tutti dentro `[-5, 5]` | **OK** |
| Freccia $mG$ lunga $m \cdot 2\pi/a$ ($m = \pm 1, \pm 2$) | Da `0,40` a `2,40`, `4,40`, `−1,60`, `−3,60 π/a` | Verificato su schermate (`+G`, `+2G`, `−G`, `−2G`), lunghezza esatta `m · 2π/a` | **OK** |
| Barre dei pesi $|c_G|^2$ all'apertura e invarianza con $m$ | Seconda barra qualche %, 3 percentuali sopra, barre uguali per ogni $m$ | `7,7%` (`−1,6`), `90%` (`0,4`), `1,8%` (`2,4`), identiche per $m = -2 \dots +2$ | **OK** |
| Preset «Flesso» (banda 1) | `k ≈ 0,625 π/a` (snappato `0,62 π/a`), `v ≈ 4,20 · 10⁵ m/s` | `k = 0,62 π/a`, `E = −0,15 eV`, `v = 4,20 · 10⁵ m/s` | **OK** |

### 5.2 `bloch-test` ($a = 3{,}0\ \text{Å}$)

| Controllo | Valore atteso | Valore visto a schermo | Esito |
|---|---|---|---|
| `(a) cos(πx/a)`, passo $a$ | di Bloch, rapporto `−1`, `ka/π = 1`, `k = π/a`, `u = ½(1 + e^{−2iπx/a})` | `È di Bloch (passo a)`, rapporto `−1,00`, `1,00`, `k_rid = 1,00 π/a (1,047 Å⁻¹)`, `u_k(x) = ½(1 + e^{−2iπx/a})` | **OK** |
| `(a) cos(πx/a)`, passo $2a$ | rapporto `1`, `k_rid = 0` | `È di Bloch (passo 2a)`, rapporto `1,00`, `2ka/π = 0,00`, `k_rid = 0,00 π/a (0,000 Å⁻¹)`, `u_k = cos(πx/a)` | **OK** |
| `(b) exp(3iπx/a)`, passo $a$ | di Bloch, rapporto `−1`, `k = 3π/a ≡ π/a`, `u = e^{2iπx/a}` | `È di Bloch (passo a)`, rapporto `−1,00`, `k = 3,00 π/a`, `k_rid = 1,00 π/a`, `u_k = e^{2iπx/a}` | **OK** |
| `(b) exp(3iπx/a)`, passo $2a$ | rapporto `1`, `k_rid = 0` | `È di Bloch (passo 2a)`, rapporto `1,00`, `2ka/π = 0,00`, `k_rid = 0,00 π/a`, `u_k = e^{3iπx/a}` | **OK** |
| `(c) cos(πx/2a)`, passo $a$ | Non di Bloch, suggerimento passo `2a` | `Non è di Bloch con passo a`, pulsante `Attiva passo 2a` *(NB: testo del suggerimento errato: «Non è periodica…», v. Parti 1 e 5)* | **OK (calcolo)** / **NON OK (testo)** |
| `(c) cos(πx/2a)`, passo $2a$ | di Bloch, rapporto `−1`, `k = 0,50 π/a`, bordo zona `2a` | `È di Bloch (passo 2a)`, rapporto `−1,00`, `2ka/π = 1,00`, `k_rid = 0,50 π/a (0,524 Å⁻¹)`, `bordo della zona del reticolo di passo 2a`, `u_k = ½(1 + e^{−iπx/a})` | **OK** |
| `sin(2πx/a)`, passo $a$ e $2a$ | di Bloch anche con zeri, rapporto `1`, `k = 0` | `È di Bloch`, rapporto `1,00`, `k_rid = 0,00 π/a`, cerchi vuoti sugli zeri | **OK** |
| `exp(0,3iπx/a)·(1+exp(2iπx/a))`, passo $a$ | rapporto `0,59 + 0,81i`, `k = 0,30 π/a` | `0,59 + 0,81i`, `ka/π = 0,30`, `k_rid = 0,30 π/a`, `u_k = 1 + e^{2iπx/a}` | **OK** |
| `exp(iqx)` con `q = 3,00 π/a`, passo $a$ | `k_rid = 1,00 π/a` come `(b)` | rapporto `−1,00`, `k = 3,00 π/a ≡ 1,00 π/a`, `u_k = e^{2iπx/a}` | **OK** |
| `exp(iqx)` agli estremi `q = −4, 0, +4 π/a`, passo $a$ e $2a$ | Nessun `NaN` o `Infinity`, `k_rid = 0` | rapporto `1,00`, `k_rid = 0,00 π/a`, nessun `NaN` / `Infinity` | **OK** |
| `exp(iπx²/a²)`, passo $a$ e $2a$ | Non di Bloch, **nessun** suggerimento passo `2a` | `Non è di Bloch con passo a` / `2a`, nessun pulsante `Attiva passo 2a`, nessun `NaN` / `Infinity` | **OK** |

## 6. Cosa non ho potuto verificare
- Avvio dell'app Electron pacchettizzata (`npm run dev` / binario `out/main/index.js`): la verifica interattiva è stata fatta sul renderer servito da `npm run dev:web`.

## 7. Problemi trovati (tecnici)
- **Minore — `IndexSizeError` in console solo con selezione testo attiva** (`http://localhost:5173/:21`): non bloccante, assente nella navigazione normale.
- Nessun altro problema tecnico su build, typecheck, test, permessi, console o valori numerici.

## 8. Dubbi e domande per la regia
Nessuno su questa parte.
