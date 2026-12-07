# Rapporto — Incarico Gemini 31: Sezione «Anello di N atomi e k permessi» (`bloch-ring`)

## 1. Cosa ho fatto

- Creata la sezione `src/renderer/src/sections/bloch-ring/`:
  - `manifest.ts`: parametri (`a` in `2–6 Å`, default `3`; `V_G` in `−3–0 eV`, default `−1`; `kFrac` continuo in `−1–1 π/a` per «k qualunque»), `N` (`2–32`, default `8`), `s` (`0–N−1`, default `1`), `band` (`1–2`, default `1`), durata animazione «Fai il giro» `1,2 s`.
  - `store.ts`: stato Zustand (`useBlochRingStore`), `nearestAllowedS`, clamp di `s` dentro `0…N−1` quando cambia `N` con transizione `glide` sul raggio dell'anello, commutazione fluida tra `s` e `k` continuo in «k qualunque», selezione da clic sulla vista 2 (`selectAllowed` / `selectContinuous`).
  - `model.ts` e `model.test.ts`: calcolo dei $N$ valori permessi tramite `allowedBlochK`, onde sull'anello `[0, Na]` con `blochWave1D`, continuità di fase `advanceRingPhase` (`blochOverlap1D` + `realGaugePhase1D` così $\operatorname{Re}\psi$ non sparisce e non salta di segno al variare di $N$), finestra verticale fissa `energyWindow2Bands` per `(a, V_G)` e scarto di chiusura `|e^{ikNa} − 1|`.
  - `formulas.ts`: formula viva principale su due righe (`\begin{gathered}`) e definizioni (`C^N = 1`, `\Delta k = 2\pi/(Na) = 2\pi/L`), con colori `k`, `s`, `C`, `\Delta k` in `k`, `a` in `a` e `\psi` in `psi`.
  - `strings.ts`: testi, tooltip e `aria-label` senza `_`, `^`, `{`, `}` letterali; scheda guida con L'idea (e «Come leggere la scena»), Parametri (con $\bar V = 0$), Cosa provare (3 esperimenti), Dettagli formali chiuso (dimostrazione di Kittel, Alonso–Finn con refuso della slide 14, limiti delle dimostrazioni semplici con rimando a «La forma di Bloch», condizioni di Born–von Karman e collegamenti con «Il punto di vista del chimico» e «Riempimento») e `.foot`.
  - `RingView.tsx`: vista 1 («Anello») su Canvas 2D con raggio interpolato (`Smoothed`), $N$ atomi in neutro, frecce di fase all'angolo $kja$ in `k`, onda radiale $\operatorname{Re}\psi(x)$ in `realPartWave`, arco $a$ nel quadrante superiore sinistro, arco $x + Na \equiv x$, animazione «Fai il giro» di `1,2 s` a passi discreti (`C, C², …, C^N = 1`) al clic e salto visibile sulla giunzione per `k` non ammessi («k qualunque»).
  - `AllowedKPlot.tsx`: vista 2 («k permessi») con `viz/plot.ts`, bande $E_1(k)$ ed $E_2(k)$ nella prima zona con gli $N$ punti permessi, asse $k \in [-\pi/a, 2\pi/a]$ con gli $N$ valori (cerchio vuoto in $-\pi/a$ e pieno in $+\pi/a$ per $N$ pari), quota $\Delta k = 2\pi/(Na)$, freccia di ripiegamento per $s > N/2$ (es. $1{,}25\pi/a \mapsto -0{,}75\pi/a$) e collegamento al clic per scegliere $s$ (e banda) o $k$ continuo.
  - `BlochRingSection.tsx` e `blochRing.css`: layout `SectionLayout` con i 2 `ToolToggle` («Fai il giro», «k qualunque»), righe informative fisse `.bloch-ring-info` e `.bloch-ring-counter` (`24 px`), pannello valori e `GuidePanel`.
- Aggiornata la sola riga `bloch-ring` in `src/renderer/src/sections/bloch.ts` (`import { BlochRingSection }` e `component: BlochRingSection`). Nessun altro file comune modificato.

### File creati e modificati (`git status -s`)
- Nuovi: `src/renderer/src/sections/bloch-ring/` (`AllowedKPlot.tsx`, `BlochRingSection.tsx`, `RingView.tsx`, `blochRing.css`, `formulas.ts`, `manifest.ts`, `model.ts`, `model.test.ts`, `store.ts`, `strings.ts`).
- Modificato per questa sezione: `M src/renderer/src/sections/bloch.ts`.

### Cosa mostra la sezione all'apertura
All'apertura ($N = 8$, $s = 1$, $a = 3{,}0\text{ Å}$, $V_G = -1{,}00\text{ eV}$, banda $n = 1$):
- nella vista 1 («Anello»): gli 8 atomi sulla circonferenza, le 8 frecce di fase che ruotano di $45^\circ$ a ogni atomo, l'onda $\operatorname{Re}\psi(x)$ chiusa attorno al cerchio, l'arco del passo $a$ e $x + Na \equiv x$, e la riga fissa inferiore con la condizione periodica;
- nella vista 2 («k permessi»): le bande $E_1(k), E_2(k)$ con gli 8 punti permessi per banda, il punto $s = 1$ evidenziato ($E = 0{,}13\text{ eV}$), l'asse $k$ con gli 8 valori (cerchio vuoto in $-\pi/a$, pieno in $+\pi/a$), la quota $\Delta k = 2\pi/(Na)$ e il contatore «N = 8 celle → 8 valori di k → ogni banda: 8 livelli, 16 posti con lo spin»;
- a destra: formula viva, tutti i valori e guida.

### Scelte fatte dove l'incarico lasciava libertà
1. **Asse orizzontale di `AllowedKPlot` su $[−1{,}08\pi/a,\; 2{,}04\pi/a]$**: mantiene la prima zona $[−\pi/a, \pi/a]$ per le bande e ospita sullo stesso asse i valori $k = 2\pi s/(Na) > \pi/a$ ($s > N/2$) così la freccia di ripiegamento va direttamente dal punto fuori zona al suo $k_{\text{rid}} \in (-\pi/a, 0)$.
2. **Sostituzione di `s` con il cursore continuo di `k` in «k qualunque»**: attivando lo strumento, il cursore `k` parte dal $k_{\text{rid}}$ corrente (nessun salto visivo) in $[-1, 1]\,\pi/a$ a passo `0,01 π/a`; disattivandolo, `s` si riaggancia al $k$ permesso più vicino (`nearestAllowedS`).
3. **Raggio dell'anello con `Smoothed`**: il raggio cresce con $\sqrt{N a}$ tra `0,56` e `1,00` del raggio massimo disponibile nel canvas così l'anello si allarga/stringe visibilmente da $N = 2$ a $N = 32$ senza uscire dal riquadro né sovrapporre le frecce a $N = 32$.
4. **Righe informative fisse da `24 px`**: `.bloch-ring-info` e `.bloch-ring-counter` sotto i due canvas evitano salti verticali quando compaiono gli avvisi di «Fai il giro» o «k qualunque».

---

## 2. Cosa ho verificato davvero

### Comandi eseguiti (dopo l'ultima modifica)
- `export PATH="$PWD/.tools/node/bin:$PATH" && npm run typecheck` → **exit 0**, nessun errore TypeScript.
- `export PATH="$PWD/.tools/node/bin:$PATH" && npm test -- --maxWorkers=2` → **exit 0**, **44 file su 44 passati, 556 test su 556 passati** in `18,19 s` (inclusi 4 nuovi test in `src/renderer/src/sections/bloch-ring/model.test.ts`).
- `export PATH="$PWD/.tools/node/bin:$PATH" && npm run build` → **exit 0**, `electron-vite build` completato (`out/main/index.js` `1.21 kB`, `out/preload/index.js` `0.14 kB`, `out/renderer/` in `1.10 s`).
- `grep -n "[_^{}]" src/renderer/src/sections/bloch-ring/strings.ts` → nessun `_`, `^`, `{`, `}` letterale in tooltip, `aria-label` o stringhe piane.

### Verifica nel browser (`Google Chrome 158.0.8127.108` headless su Vite `http://localhost:5173/`, `prefers-reduced-motion: no-preference`, server chiuso a fine verifica)

#### Misure alle tre dimensioni (valori dal DOM)
| Grandezza (px) | `1280×800` | `1100×800` | `800×700` |
|---|---|---|---|
| Pagina (`scrollHeight / clientHeight`) | `800 / 800` | `800 / 800` | `700 / 700` |
| `.stage` (`scrollHeight / clientHeight`) | `800 / 800` | `800 / 800` | `700 / 700` |
| `.aside` (`scrollHeight / clientHeight`) | `1335 / 800` | `1357 / 800` | `1552 / 700` |
| Vista 1 `.view` («Anello») | `660 × 341,1` | `540 × 306,1` | `490 × 254,9` |
| Canvas 1 | `660 × 292,6` | `540 × 257,6` | `490 × 206,4` |
| Vista 2 `.view` («k permessi») | `660 × 314,9` | `540 × 282,6` | `490 × 235,3` |
| Canvas 2 | `660 × 263,9` | `540 × 231,6` | `490 × 184,3` |
| `.bloch-ring-info` / `.bloch-ring-counter` | `24` / `24` | `24` / `24` | `24` / `24` |

#### Numeri e interazioni controllati a schermo
- **Stato iniziale ($N = 8$, $s = 1$, $a = 3{,}0\text{ Å}$, $V_G = -1{,}00\text{ eV}$, banda 1):**
  - `k = 0,262 Å⁻¹ = 0,25 π/a`, `k_rid = 0,262 Å⁻¹ = 0,25 π/a`;
  - `Δk = 0,262 Å⁻¹ = 0,25 π/a`;
  - `C = 0,71 + 0,71i`; `E = 0,13 eV · banda 1`;
  - `8 livelli, 16 posti` e contatore `N = 8 celle → 8 valori di k → ogni banda: 8 livelli, 16 posti con lo spin`.
- **Stati lungo $s$:**
  - `s = 4`: `k = 1,047 Å⁻¹ = 1,00 π/a`, `C = −1,00 + 0,00i`, `E = 3,15 eV · banda 1`.
  - `s = 5`: `k = 1,309 Å⁻¹ = 1,25 π/a`, `k_rid = −0,785 Å⁻¹ = −0,75 π/a (ripiegato da k > π/a)`, `C = −0,71 − 0,71i`, `E = 2,09 eV · banda 1`, freccia di ripiegamento `1,25π/a ↦ −0,75π/a` visibile senza sovrapporsi a `Δk = 2π/(Na)`.
  - Tutti gli 8 $k_{\text{rid}}$ in $\pi/a$ verificati in `model.test.ts`: `[0; 0,25; 0,5; 0,75; 1; −0,75; −0,5; −0,25]`.
- **«Fai il giro» (con movimento non ridotto):** fotogramma intermedio (`450 ms`, contatore `C^5`, arco evidenziato fino all'atomo 5) e stato finale (`1400 ms`, `C^8 = 1` sull'anello e nella colonna valori, freccia tornata sull'atomo 0).
- **«k qualunque» a $k = 0{,}37\,\pi/a$:** salto rosso evidente alla giunzione in cima all'anello, nota `e^{ikNa} ≠ 1: stato non ammesso sull’anello (salto nella giunzione)`, nessuna variazione di altezza delle viste (`341,2` / `315 px`).
- **Cambio di $N$ ($N = 32$ e $N = 2$):** contatore aggiornato a `32 livelli, 64 posti` e `2 livelli, 4 posti`, anello allargato a `N = 32` con 32 frecce leggibili e ristretto a `N = 2`.
- **Clic sulla vista 2, hover e Dettagli formali:** clic su banda 2 a $k = 0{,}50\,\pi/a$ seleziona $s = 2$, banda $2$ (`E = 9,49 eV`); hover su `k` nella formula viva accende `Indice s`, frecce, punti su `AllowedKPlot` e tutti i `k`/`s`/`C` in formula e guida; «Dettagli formali» aperto con `107` nodi `.katex` e `0` `.katex-error`; formula principale a `800×700` verificata intera dentro il pannello (`784 < 800`); console pulita (nessun avviso KaTeX né errore JS dell'app).

---

## 3. Cosa non ho potuto verificare

1. **Finestra Electron nativa (`npm run dev`)**: come negli incarichi precedenti, il lancio di Electron in sandbox non può accedere alla cache GPU utente; la verifica visiva è stata svolta sul renderer servito da Vite in Chrome headless.

---

## 4. Problemi trovati

Nessuno aperto nella sezione dopo le ultime modifiche.

---

## 5. Dubbi e domande per la regia

- Nessuna modifica richiesta ai file comuni `ui/`, `viz/` o `physics/bloch.ts`: l'intera sezione usa i componenti e le funzioni fisiche già presenti.
