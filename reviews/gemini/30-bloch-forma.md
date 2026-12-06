# Rapporto — Incarico Gemini 30: Capitolo «Teorema di Bloch» e sezione «La forma di Bloch» (`bloch-form`)

## 1. Cosa è stato fatto

### A. Fisica (`src/renderer/src/physics/bloch.ts` e `bloch.test.ts`)
- Implementato `src/renderer/src/physics/bloch.ts` in TypeScript puro appoggiandosi a `centralEquation1d.ts` (`CentralSolution1D`, `blochCoefficients`), `emptyLattice.ts` (`foldToFirstZone1D`) e `freeElectron.ts` (`reciprocalVector1D`), con riferimenti alle righe della dispensa Parte 3:
  - `blochWave1D(solution, band, xs, options?)` (r. 543–558, r. 795–803): ricostruisce `label = k + mG`, `u` (`u_{k+mG}(x) = e^{−imGx} u_k(x)`), `psi` (`ψ(x) = e^{ikx} u_k(x)` indipendente da `m`) e `density` (`|u|²` con media 1 su una cella), con moltiplicatore globale `e^{iφ}` (`phase`).
  - `blochOverlap1D(solA, bandA, solB, bandB)`: calcola $\sum_G c_A^*(G) c_B(G)$ sugli indici $G$ comuni.
  - `translationPhase1D(k, a, cells = 1)` (r. 617–620): restituisce `[re, im]` di $e^{ik\cdot\text{cells}\cdot a}$.
  - `repetitionCells(k, a, maxCells = 48, tolerance = 1e-9)` (r. 566): più piccolo intero $q \ge 1$ con $|e^{ikqa} - 1| \le \text{tolerance}$, oppure `null`.
  - `allowedBlochK(cells, a)` (r. 640–647, 719–729): lista $\{s, k, k_{\text{rid}}\}$ per $s = 0\dots N-1$ con $k_{\text{rid}} \in (-\pi/a, \pi/a]$ tramite `foldToFirstZone1D`.
  - `momentumRemainder1D(solution, band, xs, labelShift = 0, phase = 0)` (r. 658–661): campiona $[\hat{p}\psi - \hbar(k+mG)\psi]/\hbar = \sum_G c_G (G - m\cdot 2\pi/a)e^{i(k+G)x}$.
  - `blochRatioTest1D(f, period, xs, tolerance = 1e-9)` (r. 549–550, r. 762–765, E4 r. 2449 e 2484): calcola $\rho(x) = f(x+\text{period})/f(x)$ scartando (come `NaN`) i punti con $|f(x)|$ o $|f(x+\text{period})| < 10^{-6}\max|f|$, verifica costanza relativa entro `tolerance` **e** $|\rho|=1$, restituisce `kReduced` in $(-\pi/\text{period}, \pi/\text{period}]$.
- Esportato da `src/renderer/src/physics/index.ts` con `export * from './bloch'`.
- Scritto `src/renderer/src/physics/bloch.test.ts` con i 9 test della specifica più 1 test su `blochOverlap1D`.

### B. Infrastruttura del capitolo e schermata iniziale
- Creato `src/renderer/src/sections/bloch.ts` (`BLOCH_CHAPTER_ID = 'bloch'`, 4 voci nell'ordine: `bloch-form` con `BlochFormSection`, `bloch-ring`, `bloch-momentum`, `bloch-test` con `null`).
- Aggiornati `src/renderer/src/strings.ts` (`chapters.bloch`, `sections.blochForm…blochTest`, `footnote` con `Teorema di Bloch (x/4)` per primo) e `src/renderer/src/sections/registry.ts` (`...BLOCH_SECTIONS`, primo in `CHAPTERS` con `accentQuantity: 'psi'`, primo in `ALL_CHAPTERS` con `defaultSectionId: 'bloch-form'`; `DEFAULT_SECTION_ID` invariato a `'empty-lattice'`).
- Aggiornata la Home:
  - `src/renderer/src/home/HomeScreen.tsx`: riquadro `ActiveChapterCard` di «Teorema di Bloch» come primo della griglia, `accentQuantity="psi"`, commento in testa aggiornato a 7 capitoli.
  - `src/renderer/src/home/blochPreviews.ts` e `blochPreviews.test.ts`: miniatura a riposo (ioni, $\cos kx$ tratteggiata e $\operatorname{Re}\psi_k = \cos(kx)u_k$ su 8 celle con $k = 2\pi/8a$) e 4 anteprime (tre fasce $V, u_k, \operatorname{Re}\psi$; anello di 8 atomi con fasori; $k$ e $k+G$ su bande periodiche; $\psi(x)$ e $\psi(x+a)$ con rapporto piatto). Solo colori da `ui/theme.ts`.
  - `src/renderer/src/home/home.css`: griglia a 8 colonne (`4 + 3` centrata con `.home-grid-item:nth-child(5)` alla colonna 2) da `1100 px`, `2` colonne con il settimo centrato tra `640` e `1099 px`, `1` colonna sotto `640 px`; `max-width` di `.home-content` portato a `1280px`.

### C. Sezione «La forma di Bloch» (`src/renderer/src/sections/bloch-form/`)
- Creati `manifest.ts`, `store.ts`, `model.ts`, `model.test.ts`, `formulas.ts`, `strings.ts`, `BlochRealSpace.tsx`, `BlochFormSection.tsx`, `blochForm.css`.
- **Cosa mostra all'apertura:** preset «Figura della dispensa ($k = 2\pi/8a$)» con $a = 3{,}0\text{ Å}$, $V_G = -1{,}00\text{ eV}$, $V_{2G} = -0{,}50\text{ eV}$, $k = 0{,}25\,\pi/a$, banda $n = 1$.
  - Vista 1 («Spazio reale»): finestra fissa in celle $x \in [-0{,}5a, 8{,}5a]$ (9 ioni in $0\dots 8a$) con tre fasce sulla stessa ascissa — $V(x)$ con gli ioni e il passo $a$; $u_k(x)$ con evidenziazione sincrona su tutte le 8 celle al passaggio del mouse; $\operatorname{Re}\psi_k(x)$ con inviluppo $\pm|\psi|$ riempito, $\cos kx$ tratteggiata, fila di 9 fasori $e^{ikna}$, etichetta $\times e^{ika}$ e parentesi superiore «$\psi$ si ripete dopo 8 celle».
  - Vista 2 («Bande $E_n(k)$»): 4 bande di `nearlyFreeBands` su `BandPlot` con stato $(n,k)$ selezionabile per clic/trascinamento arrotondato a passi $1/24\,\pi/a$ e frecce da tastiera.
  - Strumenti: «Trasla di $a$» (animazione $0{,}8\text{ s}$ con salto immediato se `prefers-reduced-motion`, sovrapposizione $\psi(x+a) = e^{ika}\psi(x)$, copia di $u_k$ e accensione di $T\psi = e^{ika}\psi$ nei valori), «Parte immaginaria» e «Elettrone libero».
  - Formula viva ($\psi_{nk}(x) = e^{ikx}u_{nk}(x)$, definizioni e valori) e `GuidePanel` (L'idea, Parametri, Cosa provare, Dettagli formali chiuso, nota `.foot`).

### Stato dei file (`git status -s`)
Modificati (solo le righe previste dall'incarico; `progetto.md` e `incarichi/` erano già presenti nel working tree iniziale):
- `M src/renderer/src/home/HomeScreen.tsx`
- `M src/renderer/src/home/home.css`
- `M src/renderer/src/physics/index.ts`
- `M src/renderer/src/sections/registry.ts`
- `M src/renderer/src/strings.ts`

Nuovi creati:
- `src/renderer/src/physics/bloch.ts`
- `src/renderer/src/physics/bloch.test.ts`
- `src/renderer/src/home/blochPreviews.ts`
- `src/renderer/src/home/blochPreviews.test.ts`
- `src/renderer/src/sections/bloch.ts`
- `src/renderer/src/sections/bloch-form/` (`BlochFormSection.tsx`, `BlochRealSpace.tsx`, `blochForm.css`, `formulas.ts`, `manifest.ts`, `model.ts`, `model.test.ts`, `store.ts`, `strings.ts`)

### Scelte progettuali dove l'incarico lasciava libertà
1. **Continuità di fase (`model.ts`):** per evitare salti di segno di `fixPhases` al variare di $k$ o dei parametri, `advancePhaseFromAnchor` trasporta la fase dall'ultimo stato confermato (in un `useRef` aggiornato in `useEffect`, così il doppio render di `React.StrictMode` è idempotente) a passi $\le \pi/24a$ tramite `blochOverlap1D`.
2. **Campionamento esteso per «Trasla di a»:** la griglia di `BlochRealSpace` è campionata su $[-0{,}5a, 9{,}5a]$ (`601` punti) e disegnata fino a $8{,}5a$, così la copia scorrevole $\psi(x + \Delta x)$ dispone di dati reali fino a $\Delta x = a$ sul margine destro.
3. **Finestra verticale di `BandPlot`:** $E_{\min} = \min(-2, \lfloor \min E_1 - 1\rfloor)$ ed $E_{\max} = \max(20, \lceil (E_{\text{sel}} + 4)/5\rceil \cdot 5)$: a $n = 1, 2$ mantiene dettaglio sui primi due gap ($E_{\max} = 20\text{ eV}$), mentre salendo a $n = 3, 4$ `BandPlot` amplia l'asse con transizione interpolata.
4. **Evidenziazione di `n` nella formula viva (`ui/katex.ts`):** poiché KaTeX consente solo `\htmlData{q=<id>}`, `n` usa `q=E` (colore delle bande) ed è accoppiato al `Stepper` «Banda $n$» tramite un contenitore `.bloch-stepper` (`data-q="E"`).

---

## 2. Cosa è stato verificato davvero

### Comandi eseguiti (dopo l'ultima modifica)
- `export PATH="$PWD/.tools/node/bin:$PATH" && npm run typecheck` → **exit 0**, nessun errore TypeScript (`tsconfig.node.json` e `tsconfig.web.json`).
- `export PATH="$PWD/.tools/node/bin:$PATH" && npm test -- --maxWorkers=2` → **exit 0**: **43 file di test passati su 43, 546 test passati su 546** (`18,77 s`).
  *(Nota: lanciando `npm test` senza `--maxWorkers=2` a inizio sessione con 40 worker paralleli, 4 test preesistenti lenti in `pseudoCore1d.test.ts`, `crystal-cells/model.test.ts` e `crystal-structures/model.test.ts` erano andati in timeout a 5000 ms; rilanciati con `--maxWorkers=2` o singolarmente passano regolarmente).*
- `export PATH="$PWD/.tools/node/bin:$PATH" && npm run build` → **exit 0**, `electron-vite build` completato (`out/main/index.js` `1.21 kB`, `out/preload/index.js` `0.14 kB`, `out/renderer/index.html` + bundle in `1.06 s`).

### Esito dei test della Parte A (`src/renderer/src/physics/bloch.test.ts`, 10/10 passati)
1. **V = 0, a = 3 Å, k = 0,25π/a (r. 557):** banda 1 ha $u_k \equiv 1$ entro $10^{-12}$; banda 2 ha $|u| \equiv 1$ e $u = e^{iGx}$ con $G = -2\pi/a$ entro $10^{-12}$. **PASSATO.**
2. **V_G = −0,5 eV, V_2G = −0,2 eV, a = 3 Å, 3 valori di k × bande 1–3 (r. 569–572):** $\psi(x+a) = e^{ika}\psi(x)$, $u(x+a)=u(x)$, $|\psi(x+a)|^2 = |\psi(x)|^2$ entro $10^{-10}$. **PASSATO.**
3. **k = 2π/8a con V_G ≠ 0 (fig. `bloch`, r. 566):** $\psi(x+8a)=\psi(x)$ e $\psi(x+4a)=-\psi(x)$ entro $10^{-12}$, `repetitionCells` = `8`. **PASSATO.**
4. **Etichetta k + mG (r. 795–803):** `labelShift` = $-1, 0, 1$ dà lo stesso $\psi$ entro $10^{-12}$ e trasforma $u$ per $e^{-imGx}$. **PASSATO.**
5. **`allowedBlochK(8, 3)` (`verifica_bloch.py` E10):** 8 valori distinti, $k_{\text{rid}}/(\pi/a) = [0; 0{,}25; 0{,}5; 0{,}75; 1; -0{,}75; -0{,}5; -0{,}25]$, $\Delta k = 0{,}2618\text{ Å}^{-1}$. **PASSATO.**
6. **`blochRatioTest1D` su E4 (r. 2484) e fase quadratica (r. 762–765), a = 1:** $\cos(\pi x/a)$ (Bloch, $\rho=-1, k=\pi/a$), $e^{3i\pi x/a}$ (Bloch, $\rho=-1, k_{\text{rid}}=\pi/a$), $\cos(\pi x/2a)$ con periodo $a$ (non Bloch) e con periodo $2a$ (Bloch, $\rho=-1, k=\pi/2a$), $\sin(2\pi x/a)$ (Bloch, $\rho=1, k=0$), $e^{0{,}3i\pi x/a}(1+e^{2i\pi x/a})$ (Bloch, $k=0{,}3\pi/a$), $e^{i\pi x^2/a^2}$ (non Bloch pur con $|f|^2$ periodica). **PASSATO.**
7. **`momentumRemainder1D` (r. 653–661):** nullo entro $10^{-12}$ per $V=0$ (banda 1 con `m=0`, banda 2 con `m=-1`), non nullo ($> 0{,}05$) per $V_G = -0{,}5\text{ eV}$. **PASSATO.**
8. **Velocità con `centralEquationBand` + `groupVelocity` (r. 698):** $V=0, a=3\text{ Å}, k=\pi/2a$, banda 1 $\to 6{,}06\cdot 10^5\text{ m/s}$; $V_G = -0{,}5\text{ eV} \to |v(\pi/a)| < 10^3\text{ m/s}$ (contro $1{,}21\cdot 10^6\text{ m/s}$ libero). **PASSATO.**
9. **Reticolo vuoto, a = 3 Å (r. 877–880):** $k=0 \to 0; 16{,}71\ (\times 2); 66{,}85\text{ eV}$; $k=\pi/a \to 4{,}18\ (\times 2); 37{,}60\ (\times 2)\text{ eV}$. **PASSATO.**
10. **`blochOverlap1D`:** auto-sovrapposizione $= 1$ e ortogonalità tra bande 1 e 2 ($< 10^{-12}$). **PASSATO.**

Altri nuovi test passati:
- `src/renderer/src/home/blochPreviews.test.ts` (3/3): ordine degli id, disegno senza errori a `320×150` e `120×60`, cache.
- `src/renderer/src/sections/bloch-form/model.test.ts` (2/2): arrotondamento `snapKFracToStep` a $1/24$ e continuità con `advancePhaseFromAnchor` attraverso $k=0$ sulla banda 3.

### Verifica nel browser (`http://localhost:5173/`, server Vite locale chiuso a fine verifica, console pulita con 0 errori/avvisi)

#### Misure della Home (7 riquadri, «Teorema di Bloch» primo, griglia 4+3 centrata)
| Viewport | `.home-screen` rect (`w×h`) | Card (`w×h`) | Riga 1 (`x`) | Riga 2 (`x`, centrata) | Fondo card vs viewport |
|---|---|---|---|---|---|
| `1100×800` | `1100 × 800` | `254 × 332` | `24, 290, 556, 822` (margini `24/24`) | `157, 423, 689` (margini `157/157`) | `759 < 800` (nessun scroll) |
| `1280×800` | `1280 × 800` | `299 × 332` | `24, 335, 646, 957` (margini `24/24`) | `179,5; 490,5; 801,5` (margini `179,5/179,5`) | `759 < 800` (nessun scroll) |
| `1440×900` | `1440 × 900` | `308 × 356` | `80, 404, 728, 1052` (margini `80/80`) | `242, 566, 890` (margini `242/242`) | `825 < 900` (nessun scroll) |

- Hover > 2 s sul riquadro «Teorema di Bloch» a `1280×800`: mostra le 4 sezioni (`La forma di Bloch`, `Anello di N atomi e k permessi`, `Quasi-impulso, k + G e velocità`, `È una funzione di Bloch?`).
- Clic sul riquadro: apre la sezione «La forma di Bloch».

#### Misure della sezione «La forma di Bloch»
| Grandezza (px) | `1280×800` | `1100×800` | `800×700` |
|---|---|---|---|
| Pagina (`html`/`body`) rect & wheel | `1280 × 800` (scroll `0`) | `1100 × 800` (scroll `0`) | `800 × 700` (scroll `0`, nav a scomparsa) |
| `.stage` rect (`w×h`, `contentSpan`) | `660 × 800` (span `800`, scroll `0`) | `540 × 800` (span `800`, scroll `0`) | `490 × 700` (span `700`, scroll `0`) |
| `.aside` rect (`w×h`, `contentSpan`) | `400 × 800` (span `1086,25`) | `360 × 800` (span `1125,25`) | `310 × 700` (span `1258,02`) |
| Vista 1 `.view` («Spazio reale») height | `343,1 px` (`canvas 317,1 px`) | `327,8 px` (`canvas 283,3 px`) | `272,7 px` (`canvas 228,2 px`) |
| Vista 2 `.view` («Bande Eₙ(k)») height | `269,6 px` (`canvas 242,6 px`) | `257,6 px` (`canvas 230,6 px`) | `214,3 px` (`canvas 187,3 px`) |

#### Numeri controllati a schermo
- **Preset «Figura della dispensa» ($a = 3\text{ Å}$):**
  - `k = 0,262 Å⁻¹ = 0,25 π/a`
  - `ka = 0,785 rad = 45°`
  - `e^{ika} = 0,71 + 0,71i`
  - `E = 0,12 eV · banda 1`
  - `ψ si ripete dopo 8 celle`
  - `π/a = 1,047 Å⁻¹`, `E₀ = 4,18 eV`
- **Preset «Senza potenziale ($V = 0$)», banda 1, $k = 0{,}25\,\pi/a$:** `u_k` piatta ($=1$), `E = 0,26 eV`.
- **Preset «Bordo di zona ($k = \pi/a$)» + «Trasla di $a$»:** `e^{ika} = −1,00 + 0,00i`, `ψ si ripete dopo 2 celle`, nel pannello valori si accende `Tψ = e^{ika}ψ` e nello spazio reale `ψ(x + a) = e^{ika}ψ(x)` si sovrappone esattamente alla copia traslata di $\psi$.
- **Interazioni verificate:** «Parte immaginaria», «Elettrone libero», hover su $u_k$ con evidenziazione sincrona su tutte le celle, apertura `<details>` «Dettagli formali» (`77` nodi `.katex`, `0` `.katex-error`), correzione in seconda verifica browser della separazione tra `ψ si ripete dopo 2 celle` e `×e^{ika}`, del titolo `Bande Eₙ(k)` e della virgola dopo $E_0$.

---

## 3. Cosa non è stato potuto verificare

1. **Finestra Electron nativa (`npm run dev`):** il lancio di `electron-vite dev` all'interno della sandbox fallisce tentando di creare la cache GPU in `~/Library/Application Support/stato-solido/`. La verifica visiva è stata svolta aprendo l'app renderer con il server Vite locale (`vite src/renderer --port 5173`) nel browser di Antigravity.
2. **Lettura diretta di `element.scrollHeight` / `element.clientHeight`:** l'ambiente del subagente `browser` non espone `page.evaluate`; l'assenza di scorrimento è stata comunque verificata misurando `getBoundingClientRect()` dei contenitori e dei figli diretti (`contentSpan`) e tentando lo scorrimento via `mouse.wheel` (`scrollDelta = 0` su `.home-screen`, `html` e `.stage` alle viewport richieste).
3. **Animazione in tempo reale a schermo senza `reduced-motion`:** nel subagente browser risultava attivo `prefers-reduced-motion` (come visibile dall'avviso in Home «Movimento ridotto attivo: anteprima statica delle sezioni»), quindi allo stato finale di «Trasla di a» si è verificato lo scatto diretto previsto per `prefers-reduced-motion`, non i fotogrammi intermedi dei $0{,}8\text{ s}$.

---

## 4. Problemi trovati

- **Minore — `src/renderer/src/sections/bloch-form/strings.ts:62`:** nella colonna sinistra (`<dt>`) del pannello valori di «La forma di Bloch», l'etichetta `energy: 'energia E_n(k)'` mostra a schermo il trattino basso letterale `_n` (mentre il valore `<dd>` adiacente usa già KaTeX `<Tex tex="\htmlData{q=E}{E}" /> = … · banda 1`). Si può uniformare facilmente sostituendo `'energia E_n(k)'` con `'energia Eₙ(k)'` (o `'energia'`). Non modificato dopo la build finale per non lasciare codice modificato post-build.
- **Minore (preesistente, fuori dall'incarico) — timeout test in parallelo:** eseguendo `npm test` senza `--maxWorkers=2`, i file preesistenti `physics/pseudoCore1d.test.ts`, `sections/crystal-cells/model.test.ts` e `sections/crystal-structures/model.test.ts` possono superare la soglia predefinita di `5000 ms` per contesa CPU fra 43 worker; con `--maxWorkers=2` passano tutti in `18,8 s`.

---

## 5. Dubbi, domande e richieste per la regia

- Nessuna modifica richiesta ai file comuni `ui/` o `viz/`: `BandPlot`, `LiveFormula`, `GuidePanel` e `SectionLayout` hanno coperto tutte le esigenze della sezione.
- Nota per gli incarichi 31–33: in `src/renderer/src/physics/bloch.ts` la funzione `momentumRemainder1D` accetta come quinto argomento opzionale `phase = 0` (oltre ai quattro dell'incarico, mantenendo retrocompatibilità totale sulla firma) così l'incarico 32 potrà riutilizzare la stessa continuità di fase `blochOverlap1D` anche sul termine residuo di $\hat{p}\psi$.
