# Rapporto — Incarico Gemini 30b: Correzioni a «La forma di Bloch» (`bloch-form`)

## 1. Cosa ho fatto

### Elenco punto per punto (1–17)

| # | Punto | Esito | File | Riscontro / misura a schermo |
|---|---|---|---|---|
| 1 | Fase globale di $\psi$ ($\operatorname{Re}\psi$ non sparisce) | **Fatto** | `physics/bloch.ts`, `physics/bloch.test.ts`, `sections/bloch-form/model.ts`, `model.test.ts` | Aggiunte `realGauge1D` e `realGaugePhase1D` con $\varphi = \varphi_{\text{tr}} + \|z\|(\varphi^* - \varphi_{\text{tr}})$. In banda 2 a $k = \pi/a$ e banda 4 a $k = 0$ (con «Parte immaginaria» accesa) $\operatorname{Im}\psi$ è piatta a $0$ e $\operatorname{Re}\psi$ ha segno alterno; nei test $\|\operatorname{Im}\psi\|/\|\psi\| \le 1{,}99\cdot 10^{-6}$ e $\min \|\operatorname{Re}\psi\|^2/\|\psi\|^2 \ge 0{,}450$ (bande 1–4). |
| 2 | Preset «Figura della dispensa» modulato | **Fatto** | `sections/bloch-form/manifest.ts`, `strings.ts` | Nuovo stato iniziale $a = 3\,\text{Å}$, $V_G = -3\,\text{eV}$, $V_{2G} = -1{,}5\,\text{eV}$, $k = 0{,}25\,\pi/a$, banda $1$. A schermo: $E = -1{,}03\text{ eV}$, $\max/\min\|u_k\| = 2{,}220$, riga nei «Parametri» su $\bar V = 0$. |
| 3 | Etichette di $u_k$ e $\psi$, distinzione al passaggio del mouse e guida | **Fatto** | `BlochRealSpace.tsx`, `BlochFormSection.tsx`, `strings.ts` | Etichette `Re u_k(x)`, `Im u_k(x)`, `Re ψ_k(x)`, `Im ψ_k(x)`, `±|ψ| = ±|u_k|`, linea dello zero su $u_k$. `ui/katex.ts` consente il solo attributo `data-q`, quindi `BlochFormSection.tsx` legge il simbolo sotto il puntatore (`psiPartOf`): su `u` si accende la fascia 2, su `ψ` la fascia 3 e l'inviluppo. Aggiunta in «L'idea» la riga «Come leggere la scena» e la formula di $\operatorname{Re}\psi$. |
| 4 | Nessun markup letterale a schermo, tooltip o aria-label | **Fatto** | `sections/bloch-form/strings.ts` | `grep -n "[_^{}]" strings.ts` mostra solo espressioni `$…$` per `RichText`/KaTeX e stringhe `drawMathText`/`drawRichText` su canvas. `values.energy = 'energia Eₙ(k)'`, `guide.details[1].heading` in KaTeX, tooltip e `aria-label` in testo semplice («V di G», «u di k», «E di n e k»). |
| 5 | Nota di stato senza schiacciare la scena | **Fatto** | `BlochFormSection.tsx`, `blochForm.css`, `strings.ts` | Sostituito `.view-hint` sopra al canvas con `.bloch-real-info` ad altezza fissa `32 px` sotto il canvas, riservata anche a riposo. A `800×700` l'altezza delle viste resta identica (`273,5 px` / `214,9 px`, `0 px` di salto) quando compare la nota $V = 0$ o degenere. |
| 6 | Formula viva su due righe e hover $e^{ikx}$ / $a$ | **Fatto** | `formulas.ts`, `BlochFormSection.tsx`, `blochForm.css` | Prima definizione in `DEFINITIONS` divisa in due righe con `\iff` all'inizio della seconda (`.bloch-def`). Avvolto `e^{ikx}` in `\htmlData{q=k}{e^{ikx}}`: l'hover su `e^{ikx}` accende `k` (`k = 0,25 π/a`), l'hover su `a` nelle definizioni accende `a` (`3,0 Å`). |
| 7 | Valori a destra senza unità/«i» a capo | **Fatto** | `BlochFormSection.tsx` | Gruppi numero + unità racchiusi in `<span className="nowrap">` (`k`, `π/a`, `rad`, `°`, `0,71` / `+ 0,71i`, `E`, `banda n`, `λ`, `celle`). Verificato a `1280`, `1100` e `800`: nessun `π/a` o `i` isolato a capo. |
| 8 | «Trasla di a» a $k$ generico e con movimento non ridotto | **Fatto** | `BlochRealSpace.tsx`, `strings.ts` | Verificato con `prefers-reduced-motion: no-preference`: durante lo scorrimento compare `Tψ(x) = ψ(x + Δx)`, a fine corsa coincidono `ψ(x + a)` (continua sottile `colPsi`, `1,3 px`) ed `e^{ika}ψ(x)` (tratteggiata `[7, 5]` larga `4,2 px`, `colPale`), entrambe famiglia `psi`, con legenda dotata di fondo e copia `u(x + a) = u(x)` nella fascia 2. Con «Parte immaginaria» attiva, `Im u_k` e `Im ψ_k` usano punteggiatura `[2, 3]` distinta. |
| 9 | Parentesi di ripetizione per $q = 1, 2$ | **Fatto** | `BlochRealSpace.tsx` | Etichetta sopra la linea (`by - 4`) senza sfondo coprente e `midX` limitato a sinistra a `X(0) + lw/2`. Verificato a schermo per `q = 2` (`1280×800`) e `q = 1` (`800×700` e `1280×800`). |
| 10 | Asse $E$ delle bande stabile per gruppo + legenda | **Fatto** | `model.ts`, `model.test.ts`, `BlochFormSection.tsx` | Aggiunta `energyWindow(bands, groupTop, withLegendHeadroom)`: dipende solo dalle bande e dal gruppo (`n = 1–2` vs `n = 3–4`), non da $k$ né da $n$ nel gruppo; con «Elettrone libero» aggiunge margine in alto così la legenda `BandPlot` (dotata di fondo `TOKENS.bg`) non copre la banda 4 (`E_max ≈ 105 eV` in banda 4 con $a = 3\,\text{Å}$). |
| 11 | Gerarchia della vista 1 a `800×700` | **Fatto** | `BlochRealSpace.tsx` | `computeRealLayout`: fascia 1 $V(x)$ ridotta (`40–58 px`, opacità `0,72`), etichette `ioni` e `V(x)` separate alle rispettive righe (`ionY + 4` e `vZeroY + 4`), fascia $\operatorname{Re}\psi$ con altezza d'onda `63,0 px` (≥ `60 px`) a `800×700`. |
| 12 | Frecce dei fasori attenuate fuori highlight | **Fatto** | `BlochRealSpace.tsx` | Passato `alpha: phasorAlpha` nelle opzioni di `drawArrow` (che imposta `ctx.globalAlpha = style.alpha ?? 1` sovrascrivendo il `globalAlpha` esterno). Verificato in `hover-psi-u.png` e `hover-psi-.png`: le frecce dei fasori si attenuano con i quadranti. |
| 13 | Etichetta $E_0$ senza sovrapposizioni in `BandPlot` | **Fatto in parte** (richiede `viz/BandPlot.tsx`) | `BlochFormSection.tsx` (nessuna modifica a `viz/`) | `BandPlot.tsx` (file comune `viz/` non modificabile dall'autore) disegna `levels` prima di `compare`, `bands` e `selection` alla posizione fissa `X(-lv.k) + half + 4`. Con `a = 6 Å` ed «Elettrone libero» o in banda `4`, la parabola libera o la banda 1 passa ancora su $E_0$. Richiesta di modifica riportata al § 5. |
| 14 | Guide sugli ioni in azzurro tenue anche a riposo | **Fatto** | `BlochRealSpace.tsx` | Guide in `withAlpha(quantityColor('a'), 0.24)` a riposo (`0.7` su hover `a`). |
| 15 | Punti equivalenti anche su $\operatorname{Re}\psi$ e $x_0 \in [-0{,}5; 0{,}5)a$ | **Fatto** | `BlochRealSpace.tsx` | `handlePointerMove` usa `c - Math.round(c)` centrato sullo ione (`x₀ = 0,00 a` sullo ione); i punti equivalenti compaiono sia su $\operatorname{Re} u_k$ sia su $\operatorname{Re}\psi_k$ (dove mostrano i valori diversi per $e^{ika}$). |
| 16 | Testi della guida e lunghezza d'onda $\lambda$ | **Fatto** | `strings.ts`, `model.ts`, `BlochFormSection.tsx` | Aggiornati testi su $a$ ($E_0$ vs peso del potenziale), bande alte ($e^{iGx}$), gap su «Elettrone libero», nota `.foot` («calcolata come in “Elettroni quasi liberi” (equazione centrale)»). Aggiunta spiegazione dei salti $q$ vs $p/q$ nei Dettagli formali e la riga `lunghezza d’onda: λ = 2π/k = 24,0 Å = 8,00 celle` nel pannello Valori. |
| 17 | Miniatura della home con tocco `psi` | **Fatto** | `src/renderer/src/home/blochPreviews.ts` | Aggiunto l'inviluppo riempito $\pm|\psi| = \pm|u_k|$ nel colore `QUANTITIES.psi.color` in `drawBlochResting`, verificato a `1280×800`. |

### File modificati (`git status -s`)
- `M src/renderer/src/home/blochPreviews.ts`
- `M src/renderer/src/physics/bloch.ts`
- `M src/renderer/src/physics/bloch.test.ts`
- `M src/renderer/src/sections/bloch-form/BlochFormSection.tsx`
- `M src/renderer/src/sections/bloch-form/BlochRealSpace.tsx`
- `M src/renderer/src/sections/bloch-form/blochForm.css`
- `M src/renderer/src/sections/bloch-form/formulas.ts`
- `M src/renderer/src/sections/bloch-form/manifest.ts`
- `M src/renderer/src/sections/bloch-form/model.ts`
- `M src/renderer/src/sections/bloch-form/model.test.ts`
- `M src/renderer/src/sections/bloch-form/strings.ts`

### Cosa mostra la sezione all'apertura
All'apertura il preset «Figura della dispensa (k = 2π/8a)» imposta $a = 3{,}0\text{ Å}$, $V_G = -3{,}00\text{ eV}$, $V_{2G} = -1{,}50\text{ eV}$, $k = 0{,}25\,\pi/a$, banda $n = 1$: nella vista 1 compaiono $V(x)$ con gli ioni e $a = 3{,}0\text{ Å}$, $\operatorname{Re} u_k(x)$ con linea dello zero e modulazione netta, la parentesi superiore «ψ si ripete dopo 8 celle», i 9 fasori $e^{ikna}$ e $\operatorname{Re}\psi_k(x)$ con l'inviluppo $\pm|\psi| = \pm|u_k|$ e $\cos kx$ tratteggiata; nella vista 2 le bande $E_n(k)$ con il punto scelto a $E = -1{,}03\text{ eV}$; sotto il canvas è riservata la riga informativa fissa; a destra la formula viva su due righe per l'equivalenza, tutti i valori (incluso $\lambda = 2\pi/k$) e la scheda guida aggiornata.

### Scelte dove l'incarico lasciava libertà
1. **Riga di stato fissa sotto il canvas (`.bloch-real-info`)**: collocata sotto al canvas della vista 1 a `32 px` fissi (2 righe a `800×700`), in modo da mostrare il suggerimento predefinito, le coordinate dei punti equivalenti o le note di stato senza mai far saltare l'altezza del canvas.
2. **Distinzione `u` / `ψ` al passaggio del mouse**: non potendo aggiungere un secondo attributo a `\htmlData` senza toccare `ui/katex.ts`, `BlochFormSection.tsx` usa `onPointerOverCapture` su `.bloch-aside` leggendo il testo iniziale del nodo `[data-q="psi"]` (`'u'` vs `'ψ'`).
3. **Margine verticale in `energyWindow` con «Elettrone libero»**: invece di cambiare la posizione della legenda in `viz/BandPlot.tsx`, quando il confronto è attivo `energyWindow` aggiunge il 45% di escursione sopra la banda superiore del gruppo così la legenda in alto a destra resta in un angolo libero.
4. **Lunghezza d'onda $\lambda = 2\pi/k$**: aggiunta una riga nel pannello `Values` (in Å e in celle) e un blocco nei «Dettagli formali» per spiegare perché $q$ salta al variare di $k$.

---

## 2. Cosa ho verificato davvero

### Comandi eseguiti (dopo l'ultima modifica)
- `export PATH="$PWD/.tools/node/bin:$PATH" && npm run typecheck` → **exit 0**, nessun errore TypeScript (`tsconfig.node.json` e `tsconfig.web.json`).
- `export PATH="$PWD/.tools/node/bin:$PATH" && npm test -- --maxWorkers=2` → **exit 0**, **43 file di test su 43 passati, 552 test su 552 passati** in `18,32 s` (inclusi 14 test in `physics/bloch.test.ts`, 4 in `sections/bloch-form/model.test.ts` e 3 in `home/blochPreviews.test.ts`).
- `export PATH="$PWD/.tools/node/bin:$PATH" && npm run build` → **exit 0**, `npm run typecheck` + `electron-vite build` completato (`out/main/index.js` `1.21 kB`, `out/preload/index.js` `0.14 kB`, `out/renderer/` in `961 ms`).
- `grep -n "[_^{}]" src/renderer/src/sections/bloch-form/strings.ts` → nessun `_`, `^`, `{`, `}` letterale in tooltip, `aria-label`, suggerimenti o testi piani.

### Verifica nel browser (`Google Chrome 158.0.8127.108` headless via CDP su `http://localhost:5173/`, `prefers-reduced-motion: no-preference`, server locale chiuso a fine verifica)

#### Misure alle tre dimensioni (valori letti dal DOM: `getBoundingClientRect()`, `scrollHeight`, `clientHeight`)
| Grandezza (px) | `1280×800` | `1100×800` | `800×700` | `800×700` (nota degenere) |
|---|---|---|---|---|
| Pagina (`documentElement.scrollHeight / clientHeight`) | `800 / 800` | `800 / 800` | `700 / 700` | `700 / 700` |
| `.stage` (`scrollHeight / clientHeight`) | `800 / 800` | `800 / 800` | `700 / 700` | `700 / 700` |
| `.aside` (`scrollHeight / clientHeight`) | `1474 / 800` | `1644 / 800` | `1836 / 700` | `1816 / 700` |
| Vista 1 `.view` («Spazio reale») | `660 × 344` | `540 × 328,7` | `490 × 273,5` | `490 × 273,5` |
| Canvas 1 | `660 × 287,5` | `540 × 272,2` | `490 × 217` | `490 × 217` |
| Riga `.bloch-real-info` | `660 × 32` | `540 × 32` | `490 × 32` | `490 × 32` |
| Zona onda $\operatorname{Re}\psi$ (`waveBot − waveTop`) | `103,5` | `96,8` | `63,0` | `63,0` |
| Vista 2 `.view` («Bande Eₙ(k)») | `660 × 270,3` | `540 × 258,3` | `490 × 214,9` | `490 × 214,9` |
| Canvas 2 | `660 × 243,3` | `540 × 231,3` | `490 × 187,9` | `490 × 187,9` |

#### Numeri e stati controllati a schermo
- **«Figura della dispensa» ($a = 3\,\text{Å}, V_G = -3\,\text{eV}, V_{2G} = -1{,}5\,\text{eV}, k = 0{,}25\,\pi/a, n = 1$):**
  - `k = 0,262 Å⁻¹ = 0,25 π/a`, `ka = 0,785 rad = 45°`, `e^{ika} = 0,71 + 0,71i`;
  - `E = −1,03 eV · banda 1`;
  - `ψ si ripete dopo 8 celle`, `λ = 2π/k = 24,0 Å = 8,00 celle`;
  - `π/a = 1,047 Å⁻¹`, `E₀ = 4,18 eV`;
  - $\max/\min |u_k| = 2{,}220$ (misurato nel test sullo stesso stato).
- **«Bordo di zona» ($k = \pi/a$):** `e^{ika} = −1,00 + 0,00i`, `ψ si ripete dopo 2 celle`, `E = 0,60 eV` (banda 1) ed `E = 7,08 eV` (banda 2); con «Parte immaginaria» attiva, $\operatorname{Im}\psi_k$ è piatta a zero in entrambe le bande e $\operatorname{Re}\psi_k$ alterna il segno da una cella all'altra.
- **«Centro di zona», banda 4:** `E = 66,92 eV`, `ψ si ripete dopo 1 cella`, $\operatorname{Re}\psi_k$ ampia e non nulla, $\operatorname{Im}\psi_k$ piatta a zero.
- **«Senza potenziale» ($V = 0$):** in banda 1 a $k = 0{,}25\,\pi/a$, $u_k = 1$ piatta e `E = 0,26 eV`; in banda 2 a $k = 0{,}25\,\pi/a$, `E = 12,80 eV` e compare la nota senza «schema ridotto»; in banda 2 a $k = 0$, `E = 16,71 eV` e compare la nota degenere con $e^{iGx}$ ed $e^{-iGx}$.
- **Interazioni verificate nelle schermate:** animazione «Trasla di a» a metà corsa (`350 ms`) e a fine corsa (`1100 ms`), anche con «Parte immaginaria» accesa e con $q = 1, 2$; hover su `u`, `ψ`, `e^{ikx}`, `a` nella formula viva; hover sullo ione (`x₀ = 0,00 a`) e dentro la cella (`x₀ = 0,29 a`); apertura «Dettagli formali» con `119` nodi `.katex` e `0` `.katex-error`; home con miniatura Bloch aggiornata a `1280×800`.
- **Console:** nessun errore o avviso JS dell'app (solo messaggi Vite, React DevTools e un 404 su favicon assente).

---

## 3. Cosa non ho potuto verificare

1. **Finestra Electron nativa (`npm run dev`)**: non eseguita (come nell'incarico 30, la sandbox non consente l'accesso a `~/Library/Application Support/` per Electron); tutta la verifica visiva è avvenuta in Chrome headless sul renderer servito da Vite.

---

## 4. Problemi trovati

- **Minore — Sovrapposizione dell'etichetta $E_0$ in `BandPlot` (`src/renderer/src/viz/BandPlot.tsx`, r. 263–286):** con «Elettrone libero» attivo e $a = 6{,}0\text{ Å}$ (oppure in banda $4$ a $a = 3{,}0\text{ Å}$), la parabola libera e la banda 1 passano sull'etichetta `E₀`, perché `BandPlot` disegna `levels` prima di `compare` e `bands` e fissa la posizione a `X(-lv.k) + half + 4`. Non risolto nella sezione perché `viz/BandPlot.tsx` è un file comune fuori dai permessi dell'incarico.

---

## 5. Dubbi e domande per la regia

- **Richiesta per `src/renderer/src/viz/BandPlot.tsx` (punto 13):** per evitare che `E₀` sia attraversata da bande, parabola libera o linea orizzontale della selezione (anche in `nearly-free`), si propone di disegnare le etichette dei `levels` dopo `bands`/`compare`/`selection` usando `placeFreeLabel` (già in `viz/canvas.ts`) con `backdrop: TOKENS.bg` e `curvePoints` delle curve visibili, oppure fuori dalla prima zona quando `k` lo consente.
- **Nota su `src/renderer/src/ui/katex.ts` (punto 3):** `trust` accetta oggi il solo attributo `data-q`. In `bloch-form` la distinzione tra `u` e `ψ` funziona già leggendo il testo del termine in `BlochFormSection.tsx`, quindi non è necessaria una modifica immediata a `ui/katex.ts` a meno di voler introdurre un attributo `data-part` per altre sezioni.
