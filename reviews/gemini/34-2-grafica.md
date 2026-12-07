# Parte 2 — Critico grafico (`bloch-momentum` e `bloch-test`)

## 1. Cosa ho fatto
Ho ispezionato le sezioni **«Quasi-impulso, k + G e velocità»** (`bloch-momentum`) e **«È una funzione di Bloch?»** (`bloch-test`) nel browser in esecuzione su `http://localhost:5173/` alle tre dimensioni **1280×800**, **1100×800** e **800×700** (ciascuna in tre stati: apertura, tutti gli strumenti attivi, parametri agli estremi), confrontandole visivamente con `bloch-form` e `bloch-ring` a 1280×800 secondo i criteri di `.claude/agents/critico-grafico.md`, `progetto.md` («Design visivo», «Meccanismo delle formule vive») e `incarichi/gemini-bloch-regole-sezioni.md`. Ho poi controllato nei sorgenti CSS/TSX le cause esatte dei difetti visti sulle schermate.

## 2. Cosa ho verificato davvero
- Schermate pulite e misure di ingombro DOM (`boundingBox()`) di `bloch-momentum` e `bloch-test` a 1280×800, 1100×800 e 800×700 nei tre stati, oltre a tutte le 7 candidate di `bloch-test` (passo $a$ e passo $2a$) e ai 5 preset di `bloch-momentum`.
- Schermate di confronto di `bloch-form` e `bloch-ring` a 1280×800.
- Passaggio del mouse su tutti i termini colorati (`[data-q]`) delle formule vive in entrambe le sezioni.
- Navigazione pulita su tutte e 4 le sezioni del capitolo: 0 errori in console e 0 `.katex-error`.

## 3. Cosa non ho potuto verificare
- **`prefers-reduced-motion: reduce`**: nella sandbox browser disponibile `page.emulateMedia()` non è supportato, quindi non ho potuto verificare dal vivo la disattivazione delle transizioni. A livello di codice: `bloch-momentum` usa `useTweened` (`ui/motion.ts`), `Smoothed` + `useReducedMotion()` (`PeriodicBandPlot.tsx:75`) e `@media (prefers-reduced-motion: reduce)` (`blochMomentum.css:125`); `bloch-test` usa `useTweened` (`BlochTestSection.tsx:38`) e `@media (prefers-reduced-motion: reduce)` (`blochTest.css:142`).
- **Fluidità fotogramma per fotogramma durante la transizione di $m$ in `bloch-momentum`**: l'ispezione visiva in browser è avvenuta su stati stazionari e schermate; a livello di codice `model.ts:306–322` e `LabelTransformView.tsx:301` passano `psiRe`/`psiIm` direttamente da `baseState.wave0.psi` (indipendenti da `mShown`), quindi $\psi(x)$ non può muoversi durante la transizione di `mShown`. Non è stato però registrato un video a 60 fps.
- **`scrollHeight` diretto via `page.evaluate`**: non disponibile nella sandbox; verificato tramite somma dei `boundingBox()` di `header`, `scenes`, `controls` rispetto all'altezza di `main` e ispezione visiva delle schermate.

---

## 4. Giudizi espliciti richiesti dall'incarico 34

### 4.1 Coerenza con `bloch-form` e `bloch-ring`
Lo stile «lavagna animata» (fondo scuro piatto, linee nette, nessun bagliore, pannelli `SectionLayout` / `SceneView` / `Panel` / `GuidePanel`, note neutre senza rosso/corallo d'errore) è coerente in tutte e quattro le sezioni. Differenze rilevate:
1. **Colori delle grandezze:** coerenti con `ui/theme.ts` (`realPartWave` bianco per $\mathrm{Re}\,\psi$, `psi` magenta per $\mathrm{Im}\,\psi$, $u_k$, $|\psi|^2$ e $|\rho|$, `k` giallo/oro per $k$, $e^{ikx}$, fasori e $\arg/\pi$, `a` ciano per $a$, $G$, $m$, bordi di zona e guide ioni, `E` verde per $E_n(k)$, `Ek` per parabola libera, `v` verde-acqua per velocità). Nessuna violazione di «un colore = una grandezza».
2. **Impaginazione dei Valori (`dl.values`):**
   - In `bloch-form` e `bloch-ring` ogni valore resta su una riga compatta; in `bloch-momentum`, quando $m \neq 0$, la nota `(uguale in k e k + mG)` sulla riga `energia Eₙ(k)` va a capo in modo spezzato (`(uguale in k e k` / `+ mG)` a 1280×800; `(uguale` / `in k e k + mG)` a 1100×800).
   - In `bloch-momentum` con $V = 0$, sotto `velocità media v` compare una nota in testo piano non formattato matematicamente (`v = ħq/m₀ con q = k − G = −1,05 Å⁻¹ (onda piana dello stato)`).
3. **Asse $k$ nelle bande:** `bloch-form` (`BandPlot`) usa $k\ (\text{Å}^{-1})$ con tacche $-\pi/a, \pi/a$; `bloch-ring` e `bloch-momentum` usano $k\ (\pi/a)$. Scelta sensata in `bloch-momentum` (5 zone $[-5, 5]\,\pi/a$).
4. **Spazio per i controlli:** `bloch-momentum` ha 4 slider + 2 stepper + `PresetMenu`, che a 1100×800 e 800×700 occupano `150 px` su 4 righe (più alti di `bloch-form` e `bloch-test`).

### 4.2 Etichette sui canvas
- **Nessun LaTeX grezzo** (`\psi`, `^{`, `_`) visibile sui canvas in nessuna delle due sezioni.
- **Sovrapposizioni / tagli trovati** (dettagli nella sezione 5):
  - `bloch-momentum`, Vista 2 (`1100×800`, estremi `a=2, V_G=-4, V_2G=-2, k=-1, n=3, m=2`): la freccia orizzontale ciano `+2G` attraversa in pieno la scritta `1ª zona`.
  - `bloch-momentum`, Vista 1 (`1280×800` e `800×700`, `p̂ψ` attivo, `m = 2`): le curve della 4ª fascia `resto p̂ψ` sono tagliate di netto al bordo superiore e inferiore (colpa di `Math.max(8, ...)` in `LabelTransformView.tsx:243`).
  - `bloch-momentum`, Vista 1 (`800×700`, `p̂ψ` attivo): la didascalia inferiore è troncata con ellissi (`…per nessun...`).
  - `bloch-momentum`, Vista 2 (`800×700`, `Elettrone libero` attivo): l'etichetta `elettrone libero E_k` interseca il ramo destro della parabola tratteggiata.
  - `bloch-test`, Vista 1 (`1280×800`, `1100×800`, `800×700`, `(a) cos(πx/a)`): lo sfondo dell'etichetta `fase ka/π = 1,00` copre la metà destra del cerchio vuoto in $x = -0{,}5a$ (che appare come una `C`).
  - `bloch-test`, Vista 1 (`1280×800`, `800×700`, `exp(iπx²/a²)`): il riquadro dell'etichetta `arg[ψ(x+a)/ψ(x)] / π` interrompe la prima rampa del dente di sega fra $-0{,}5a$ e $0$.
  - `bloch-test`, Vista 2 (`800×700`, `(c)` Passo $a$): sul «Cerchio unitario» le etichette `-1` e `i` sfiorano i punti/cerchio.

### 4.3 Formula viva (hover su ogni termine colorato)
- **`bloch-momentum`**:
  - `ψ` / `u` (`data-q="psi"`): accende fascia 1 ($\psi$) e fascia 3 ($u_{k+mG}$), attenua il resto; nessun cursore (grandezza derivata). *(Non distingue `u` da `ψ`, limite noto di `ui/katex.ts`.)*
  - `k` (`data-q="k"`): accende onda gialla (fascia 2), barra selezionata dei pesi, punto/drop-line in Vista 2 e cursore `k`.
  - `G` (`data-q="a"`): accende guida $a$, bordi della 1ª zona, freccia $mG$, cursore `a` e stepper `Etichetta m`.
  - `E`, `n` (`data-q="E"`): accende le bande $E_n(k)$ e lo stepper `Banda n`.
  - `v` (`data-q="v"`): accende tangente e valore $v$ in Vista 2; nessun cursore (grandezza derivata).
  - **Termini non presenti nella formula:** `V_G` e `V_2G` non compaiono nella formula viva (solo nella guida), quindi dalla formula viva non si evidenziano i due slider del potenziale. Nessun termine colorato nella formula è «morto».
- **`bloch-test`**:
  - `ψ` / `u` (`data-q="psi"`): accende $\psi(x)$ in Vista 1, modulo $|\rho|$ e $u_k(x)$ in Vista 2; nessun cursore (la candidata è un `<select>`).
  - `a` (`data-q="a"`): accende freccia `+a`/`+2a`, guide verticali, tacche `0, a, 2a, 3a` e i pulsanti `Passo a` / `Passo 2a`.
  - `k` (`data-q="k"`): accende la curva gialla `arg/π`, il fasore sul cerchio unitario, l'esito e (quando è selezionata `exp(iqx)`) il cursore `q`.
  - Nessun termine colorato della formula è «morto».

### 4.4 Misure (scroll e altezza minima 240 px a 1100×800)
- **`bloch-momentum`**:
  - `1280×800`: nessuno scorrimento (`main` = 800,00 px); Vista 1 box `355,45 px` (canvas `304,95 px`), Vista 2 box `279,28 px` (canvas `252,28 px`).
  - `1100×800`: nessuno scorrimento (`main` = 800,00 px); Vista 1 box `321,13 px` (canvas `270,63 px`), Vista 2 box `252,32 px` (**canvas `206,82 px`** — il riquadro complessivo supera i 240 px, il solo `<canvas>` scende sotto 240 px per via di titolo+sottotitolo su due righe).
  - `800×700`: lieve scorrimento verticale in `main` di ~9–13 px (`480 px` imposti da `blochMomentum.css:36` + `header 83 px` + `controls 150 px = 713 px > 700 px`, permesso dalle regole per 800×700). Vista 1 box `268,80 px` (canvas `218,30 px`), Vista 2 box `211,20 px` (canvas `165,70 px`).
- **`bloch-test`**:
  - `1280×800`: nessuno scorrimento (`main` = 800,00 px); Vista 1 canvas `325,17 px`, Vista 2 canvas `241,36 px` (`239,16 px` in `(c)` con barra di suggerimento).
  - `1100×800`: nessuno scorrimento (`main` = 800,00 px); Vista 1 canvas `306,67 px` (box ~355 px), Vista 2 canvas `241,36 px` (`218,29 px` in `(c)` Passo $a$; box complessivo ~290 px > 240 px).
  - `800×700`: nessuno scorrimento (`main` = 700,00 px); Vista 1 canvas `233,88 px`, Vista 2 canvas `184,16 px` (`161,09 px` in `(c)` Passo $a$).

### 4.5 Giudizio sulle scelte di Gemini fuori dall'incarico
- **`bloch-momentum`:**
  1. *Preset «Potenziale d'esempio (apertura)»*: **aiuta** — permette di tornare allo stato di riferimento con un clic dopo aver esplorato «Reticolo vuoto» o parametri liberi; non appesantisce il menu.
  2. *«Bordo di zona» e «Flesso» che rimettono $V_G = -3, V_{2G} = -1{,}5\ \text{eV}$ se $V = 0$*: **aiuta in parte, ma confonde leggermente** — garantisce che il preset mostri davvero $v = 0$ o un flesso interno, ma lo studente proveniente da «Reticolo vuoto» non viene avvisato che il potenziale è stato riaccesso (soprattutto perché in «Bordo di zona» `manifest.ts:47` imposta sempre $V_G = -3, V_{2G} = -1{,}5$ anche se lo studente aveva scelto un potenziale personalizzato non nullo, mentre in «Flesso» `store.ts:97–98` lo fa solo se $V = 0$!). Comportamento asimmetrico tra i due preset.
  3. *Clic su una barra dei pesi che imposta $m$*: **aiuta molto** — interazione naturale e coerente con la didascalia; rende immediato il collegamento tra barre $|c_G|^2$ e scelta dell'etichetta $k + mG$.
- **`bloch-test`:**
  4. *$|\psi|^2$ disegnata al posto di $u_k$ quando la funzione non è di Bloch*: **aiuta molto** — in particolare per $e^{i\pi x^2/a^2}$ (dove $|\psi|^2 \equiv 1$ piatto è affiancato alla nuvola di punti sparsi sul cerchio unitario) e per $\cos(\pi x/2a)$ (dove si vede subito il periodo $2a$ di $|\psi|^2$). Scelta didatticamente ottima.
  5. *Etichette «exp(…)» nel menu delle candidate*: **accettabile / compromesso pulito** — dentro `<option>` HTML non è possibile usare KaTeX e le regole vietano `^`, `_`, `{`, `}`; la forma in KaTeX $e^{\dots}$ compare subito sotto il menu (`note`) e nei Valori. (Preferenza personale minore: non disturba.)

---

## 5. Problemi trovati in ordine di gravità

### Bloccanti
Nessuno sul piano puramente grafico (console pulita, zero `.katex-error`, nessun blocco a 1280, 1100 o 800 px).

### Importanti
1. **`bloch-momentum` — Curve della 4ª fascia (`resto p̂ψ`) tagliate verticalmente con $m = \pm 2$ (`LabelTransformView.tsx:243`):**
   - *Dove:* Vista 1, 4ª fascia `resto p̂ψ`, a `1280×800`, `1100×800` e `800×700` con strumento `p̂ψ` attivo e $m = +2$ (o $m = -2$, dove `remainderScaleMax ≈ 6,4 Å⁻¹`).
   - *Cosa si vede:* le curve `Re` (bianca) e `Im` (rosa tratteggiata) vengono troncate di netto contro i bordi superiore e inferiore della fascia.
   - *Causa:* `drawWaveStrip` (`LabelTransformView.tsx:243`) calcola `scale = Math.max(8, (st.h * 0.43) / maxAbs)`. Con `maxAbs ≈ 6,9 Å⁻¹` e `st.h ≈ 52 px`, il rapporto naturale è `~3,2 px/Å⁻¹`, che il pavimento `8` raddoppia oltre il limite della fascia.
   - *Cosa ci si aspetterebbe:* tutta la curva del resto contenuta dentro la fascia (abbassando o rimuovendo il limite minimo `8` per la 4ª fascia).
2. **`bloch-momentum` — Freccia orizzontale `+2G` taglia la scritta `1ª zona` (`PeriodicBandPlot.tsx:153–166, 253–276`):**
   - *Dove:* Vista 2, a `1100×800` (e analogamente a `1280×800` sulle bande alte), estremi `a = 2,0 Å, V_G = -4, V_2G = -2, k = -1, n = 3, m = +2` ($E = 84{,}55\ \text{eV}$).
   - *Cosa si vede:* la linea ciano della freccia `+2G` attraversa esattamente il centro del testo `1ª zona`.
   - *Cosa ci si aspetterebbe:* disegnare l'etichetta `1ª zona` con sfondo dopo le frecce (o con margine superiore `eMax` leggermente più alto / etichetta collocata fuori dalla fascia occupata da `yE`).
3. **`bloch-momentum` — Didascalia inferiore di Vista 1 troncata con ellissi a `800×700` (`blochMomentum.css:68–79`, `strings.ts:82`):**
   - *Dove:* Vista 1, riga informativa inferiore a `800×700` con `p̂ψ` attivo (`V ≠ 0`).
   - *Cosa si vede:* `Con V ≠ 0 lo stato mescola più onde piane: p̂ψ non è proporzionale a ψ per nessun...` (manca proprio `m.`).
   - *Cosa ci si aspetterebbe:* frase leggermente più concisa (es. `V ≠ 0 mescola più onde piane: p̂ψ non è proporzionale a ψ per nessun m.`) in modo che stia intera entro 490 px.

### Minori
4. **`bloch-momentum` — Etichetta `elettrone libero E_k` tocca la parabola tratteggiata a `800×700` (`PeriodicBandPlot.tsx:327`):** in Vista 2 con «Elettrone libero» attivo a `800×700`, `elettrone libero E_k` si sovrappone al ramo destro della parabola libera (ha sfondo `TOKENS.bg`, ma taglia la curva).
5. **`bloch-momentum` — Riga `energia Eₙ(k)` nei Valori va a capo in modo spezzato quando $m \neq 0$ (`BlochMomentumSection.tsx:318`):** `(uguale in k e k + mG)` spezza `k + mG` su due righe a 1280 e 1100 px.
6. **`bloch-momentum` — Asimmetria fra preset «Bordo di zona» e «Flesso» (`manifest.ts:47` vs `store.ts:97`):** «Bordo di zona» sovrascrive sempre `vG = -3, v2G = -1,5` anche se l'utente aveva impostato un altro potenziale non nullo, mentre «Flesso» lo fa solo quando $V = 0$.
7. **`bloch-test` — Lo sfondo di `fase ka/π = 1,00` copre metà del cerchio vuoto sinistro (`RatioCompareView.tsx:638`):** in `(a) cos(πx/a)` a 1280, 1100 e 800 px, l'etichetta parte da `L.plotLeft + 6` e il suo rettangolo di sfondo taglia il cerchio vuoto in $x = -0{,}5a$ (che si vede come una `C`).
8. **`bloch-test` — Etichetta `arg[ψ(x+a)/ψ(x)] / π` copre la prima rampa del dente di sega (`RatioCompareView.tsx:638`):** in `exp(iπx²/a²)`, lo sfondo dell'etichetta interrompe il segmento della fase tra $-0{,}5a$ e $0$.
9. **`bloch-test` — Etichette `-1` e `i` sul «Cerchio unitario» sfiorano i punti/cerchio a `800×700` (`VerdictView.tsx:85–90`):** in `(c)` Passo $a$ a `800×700` la nuvola lungo l'asse reale arriva a contatto con `-1`.
10. **`bloch-test` — Tratteggio incoerente tra legenda sinistra (`-· ψ(x+a)`) e legenda in alto a destra (`-- ψ(x+a)`) (`RatioCompareView.tsx:283, 294`):** due pattern leggermente diversi in apparenza per la stessa curva.

---

## 6. Le due cose riuscite meglio
1. **Impaginazione responsiva di `bloch-test`:** anche a `800×700` mantiene `main = 700,00 px` con zero scorrimento, Formula viva su tre righe senza alcun taglio orizzontale e Vista 2 leggibile con cerchio unitario + 3 celle + sovrapposizione affiancati.
2. **Design visivo della Vista 1 di `bloch-momentum` (eccetto il clip della 4ª fascia):** l'allineamento delle fasce sulle guide degli ioni, il riquadro compatto `Pesi |c_G|²` cliccabile con la pillola ciano sulla colonna attiva e la riga d'identità colorata con `✓` incarnano perfettamente lo stile «lavagna animata».

## 7. Verdetto Parte 2 (Critico grafico)
- **`bloch-momentum`:** **da correggere** (3 difetti importanti: clip della 4ª fascia `resto p̂ψ`, freccia `+2G` su `1ª zona`, troncamento della nota a 800×700).
- **`bloch-test`:** **approvata** dal punto di vista grafico (solo ritocchi minori sui canvas; i difetti bloccante/importante della sezione sono testuali/didattici, riportati nelle Parti 1 e 5).

## 8. Dubbi e domande per la regia
- A `1100×800`, il requisito «ogni vista alta almeno 240 px» si intende sul riquadro `.view` complessivo (`SceneView`) oppure sul solo elemento `<canvas>`? Sul riquadro `.view` passano entrambe le sezioni (`bloch-momentum` Vista 2 = `252 px`; `bloch-test` Vista 2 ≈ `290 px`); sul solo `<canvas>`, Vista 2 scende a `207 px` in `bloch-momentum` e a `218 px` in `bloch-test` nel caso `(c)` con barra di suggerimento.
