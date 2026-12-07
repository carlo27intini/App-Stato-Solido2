# Parte 6 — Sintesi di fine capitolo «Teorema di Bloch»

## 1. Verdetto per sezione (e modulo di fisica)

| Sezione / modulo | Verdetto | Motivo in breve |
|---|---|---|
| `bloch-form` | **Approvata con correzioni** | Fisica e grafica solide; restano la nota degenere errata (bloccante, già in `minori-da-fare.md`), l'etichetta «periodicità di $\psi$» e i ritocchi minori elencati sotto. |
| `bloch-ring` | **Approvata con correzioni** | Grafica, didattica e fedeltà al corso approvate; un solo problema fisico importante: la nota «$V_G = 0$» scatta anche a $V_G = -0{,}05\ \text{eV}$ in $k = 0$, banda 2. |
| `bloch-momentum` | **Approvata con correzioni** | Fisica verificata al $10^{-10}$, console/test/build verdi; 3 difetti grafici importanti (clip della 4ª fascia `resto p̂ψ` a $m = \pm 2$, freccia `+2G` sopra `1ª zona`, nota troncata a 800 px) e 1 punto didattico importante (unità/dipendenza da $m$ di `resto max di p̂ψ`). *(Nota: la nota degenere a $k = \pi/a$ con $V = 0$, non vista in Parte 1, è stata verificata presente a schermo in Parte 3.)* |
| `bloch-test` | **Approvata con correzioni** | Grafica responsiva ottima e calcoli sulle 7 candidate corretti; 1 bloccante testuale («Non è periodica a passo $a$, ma lo diventa con passo $2a$») e 1 importante in «Cosa provare» ($e^{iqx}$ a $q = 3\pi/a$). |
| `physics/bloch.ts` | **Approvata con correzioni** | Formule, costanti, unità e separazione dei livelli corretti; 1 bug importante in `blochRatioTest1D` (singolo punto valido e zeri non condivisi) e 1 test diretto mancante (`translationPhase1D`). |

*(Verifica tecnica globale: `typecheck` verde, `npm test -- --maxWorkers=2` 46/46 file e 574/574 test verdi, `npm run build` verde, permessi degli incarichi 32–33 rispettati, 0 errori console e 0 `.katex-error` navigando tutte e 4 le sezioni dalla home.)*

---

## 2. Elenco unico dei problemi (senza doppioni, in ordine di gravità)

### Bloccanti
1. **`bloch-test`** — `src/renderer/src/sections/bloch-test/strings.ts:107` — **Bloccante** *(Parti 1, 5)*
   - *Cosa si vede / riproduzione:* selezionando `(c) cos(πx/2a)` con «Passo a», l'Esito scrive «Non è periodica a passo a, ma lo diventa con passo 2a:» (falso: $\cos(\pi x/2a)$ ha periodo $4a$ e con passo $2a$ diventa *di Bloch*, non *periodica*; contraddice R6 e dispensa r. 569–572).
   - *Correzione proposta:* sostituire la frase con «Non è di Bloch con passo a, ma lo diventa con passo 2a:».
2. **`bloch-form`** — `src/renderer/src/sections/bloch-form/strings.ts:72–73` — **Bloccante** *(Parte 4; già in `minori-da-fare.md`)*
   - *Cosa si vede / riproduzione:* preset «Senza potenziale ($V = 0$)», $k = 0$, banda $n = 2$ (con «Parte immaginaria»): la nota dice «qui compare la combinazione reale scelta dal calcolo», ma il calcolo disegna un'onda viaggiante complessa $e^{\pm iGx}$ ($\mathrm{Im}\,\psi \neq 0$, $|\psi| = 1$).
   - *Correzione proposta:* riscrivere la nota come già indicato dalla regia in `minori-da-fare.md` («qui compare una delle due onde piane, $e^{iGx}$ o $e^{-iGx}$», con il $G$ in gioco).

### Importanti
3. **`physics/bloch.ts`** — `src/renderer/src/physics/bloch.ts:399–416` — **Importante** *(Parte 4)*
   - *Cosa si vede / riproduzione:* `blochRatioTest1D` dichiara di Bloch anche funzioni non di Bloch se resta un solo punto valido (`xs = [0.3]` su $e^{i\pi x^2/a^2}$) oppure se scarta punti dove si annulla solo il numeratore o solo il denominatore (funzione rettangolare `[0, 1.3]` su 7–8 punti; riprodotto con `node crosscheck/bloch/crosscheck_edge_cases.mjs`).
   - *Correzione proposta:* saltare solo gli zeri comuni a $\psi(x)$ e $\psi(x+p)$, bocciare subito la funzione se uno solo dei due è nullo, e richiedere almeno due punti validi prima di dichiarare costante il rapporto; aggiungere i relativi test in `physics/bloch.test.ts`.
4. **`bloch-ring`** — `src/renderer/src/sections/bloch-ring/model.ts:210–212` — **Importante** *(Parte 4)*
   - *Cosa si vede / riproduzione:* con $s = 0$, banda $n = 2$, $a = 3\ \text{Å}$, $V_G = -0{,}05\ \text{eV}$, il gap del secondo ordine fra bande 2 e 3 è $0{,}30\ \text{meV} < 1\ \text{meV}$ e compare la nota «$V_G = 0$: qui due bande hanno la stessa energia…» pur essendo $V_G \neq 0$.
   - *Correzione proposta:* subordinare il flag di degenerazione anche al controllo che $V_G$ sia nullo entro una piccola soglia (come già fatto in `bloch-momentum`).
5. **`bloch-momentum`** — `src/renderer/src/sections/bloch-momentum/LabelTransformView.tsx:243` — **Importante** *(Parte 2)*
   - *Cosa si vede / riproduzione:* con strumento «p̂ψ» attivo e $m = \pm 2$ (es. apertura + $m = +2$), le curve bianca e rosa della 4ª fascia `resto p̂ψ` vengono tagliate di netto ai bordi superiore e inferiore.
   - *Correzione proposta:* togliere o abbassare il pavimento fisso di scala verticale (oggi 8 pixel per unità) nella 4ª fascia, così che l'ampiezza massima del resto stia sempre per intero dentro la fascia.
6. **`bloch-momentum`** — `src/renderer/src/sections/bloch-momentum/PeriodicBandPlot.tsx:153–166, 253–276` — **Importante** *(Parte 2)*
   - *Cosa si vede / riproduzione:* a `1100×800` (e `1280×800`) con `a = 2,0 Å, V_G = -4, V_2G = -2, k = -1, n = 3, m = +2`, la freccia orizzontale ciano `+2G` attraversa in pieno la scritta `1ª zona`.
   - *Correzione proposta:* disegnare l'etichetta `1ª zona` con sfondo opaco dopo le frecce oppure alzare il margine superiore dell'asse $E$ / spostare l'etichetta quando l'energia selezionata cade nella fascia alta.
7. **`bloch-momentum`** — `src/renderer/src/sections/bloch-momentum/strings.ts:82` e `blochMomentum.css:68–79` — **Importante** *(Parte 2)*
   - *Cosa si vede / riproduzione:* a `800×700` con «p̂ψ» attivo ($V \neq 0$), la riga informativa sotto Vista 1 è troncata con ellissi proprio sulla parola finale («…per nessun...»).
   - *Correzione proposta:* accorciare di qualche carattere la frase per $V \neq 0$ così che entri intera in 490 px.
8. **`bloch-momentum`** — `src/renderer/src/sections/bloch-momentum/strings.ts:128, 139` e `formulas.ts:28` — **Importante** *(Parte 1)*
   - *Cosa si vede / riproduzione:* a strumento «p̂ψ» spento, la riga `resto max di p̂ψ: 0,982 Å⁻¹` mostra unità $\text{Å}^{-1}$ senza indicare `/\hbar` e cresce cambiando $m$ senza che la formula o la guida spieghino che misura lo scarto da $\hbar(k+mG)\psi$.
   - *Correzione proposta:* chiarire nell'etichetta della riga che il resto è diviso per $\hbar$ (e riferito a $k+mG$) e aggiungere una mezza frase in «Come intervengono i parametri» sul perché varia con $m$.
9. **`bloch-test`** — `src/renderer/src/sections/bloch-test/strings.ts:152` — **Importante** *(Parti 1, 5)*
   - *Cosa si vede / riproduzione:* in «Cosa provare» si dice di portare $e^{iqx}$ a $q = 3\pi/a$ e che «è identico alla (b) (cambia solo la parte periodica $u_k$)», ma a $q = 3\pi/a$ le due funzioni coincidono anche in $u_k = e^{2i\pi x/a}$.
   - *Correzione proposta:* scrivere che coincide in tutto con la `(b)` (inclusa $u_k$), oppure confrontarlo con la `(a)` $\cos(\pi x/a)$ (stesso fasore $-1$ e stesso $k_{\mathrm{rid}} = \pi/a$, ma diversa $u_k$).
10. **`bloch-form`** — `src/renderer/src/sections/bloch-form/strings.ts:112` — **Importante** *(Parte 5)*
    - *Cosa si vede / riproduzione:* nei Valori l'etichetta della riga «$\psi$ si ripete dopo 8 celle» è `periodicità di ψ`, che indebolisce la regola «$\psi$ non è periodica».
    - *Correzione proposta:* rinominare l'etichetta in «ripetizione di $\psi$».

### Minori
11. **`bloch-momentum`** (`PeriodicBandPlot.tsx:327`, Parte 2): a `800×700` con «Elettrone libero» attivo, la legenda `elettrone libero E_k` taglia il ramo destro della parabola → spostarla in un angolo libero o più a sinistra.
12. **`bloch-momentum`** (`BlochMomentumSection.tsx:318`, Parte 2): con $m \neq 0$ la parentesi `(uguale in k e k + mG)` nei Valori si spezza su due righe → racchiuderla in un blocco indivisibile o accorciarla («uguale in $k+mG$»).
13. **`bloch-momentum`** (`manifest.ts:47` vs `store.ts:97`, Parti 1, 2): «Bordo di zona» ripristina sempre `V_G = -3, V_2G = -1,5` mentre «Flesso» lo fa solo se $V = 0$, senza avvisare lo studente → renderli coerenti e chiarirlo nella guida.
14. **`bloch-momentum`** (`strings.ts:135, 161, 174, 187`, Parte 5): dichiarare nel `.foot` anche i preset sul potenziale a coseno come esempi dell'app; evitare il doppio uso di $n$ (intero in $G=2\pi n/a$ e indice di banda) nella stessa scheda; uniformare i grassetti vettoriali in $H_{\mathbf{k}}u_{\mathbf{k}}$ e nella citazione della slide 25.
15. **`bloch-test`** (`RatioCompareView.tsx:638, 283, 294`, `VerdictView.tsx:85–90`, Parti 1, 2): spostare leggermente a destra l'etichetta `fase ka/π = 1,00` per non coprire metà del cerchio vuoto in $x = -0{,}5a$ (e in `exp(iπx²/a²)` evitare di coprire la prima rampa); uniformare il tratteggio della legenda sinistra e destra di $\psi(x+a)$; staccare `-1` e `i` sul cerchio unitario a `800×700`.
16. **`bloch-test`** (`formulas.ts:33`, `strings.ts:133, 147, 153`, Parti 1, 5): aggiungere il multiplo intero nella formula di riduzione ($k \equiv k - n\frac{2\pi}{a}$); indicare «(con $a = 3\ \text{Å}$)» accanto ai valori in $\text{Å}^{-1}$; chiamare direttamente «cursore $q$» in «Come intervengono i parametri»; correggere «nella prima fascia $|\psi(x)|^2 \equiv 1$» in «nel riquadro dell'esito $|\psi(x)|^2 \equiv 1$».
17. **`physics/bloch.test.ts`** (`r. 259, 368–369, 381`, Parte 4): aggiungere test unitario diretto per `translationPhase1D`, verificare segni opposti delle velocità agli incroci degeneri ($k = \pi/a$ e $k = 0$) in `blochVelocity1D`, e verificare la derivata nulla nel test di `blochMaxVelocityK1D`.

---

## 3. Problemi nei file comuni (serve permesso esplicito della regia)
Nessun problema nuovo emerso da 32 e 33 nei file comuni. Restano validi i 3 punti già in `reviews/bloch/minori-da-fare.md`:
- `src/renderer/src/viz/BandPlot.tsx`: disegnare l'etichetta $E_0$ dopo le curve con `placeFreeLabel` e sfondo; spostare la legenda in un angolo libero per eliminare il margine extra su `energyWindow`.
- `src/renderer/src/ui/katex.ts` e `viz/LiveFormula.tsx`: supporto a un attributo `data-part` per distinguere `u` da `ψ` (in `bloch-form`, `bloch-momentum`, `bloch-test`) e `C`, `k`, `s`, `Δk` (in `bloch-ring`) nell'evidenziazione al passaggio del mouse.
- `src/renderer/src/home/`: attenuare di più l'elenco delle sezioni non ancora attive al passaggio del mouse.
- *(Nota browser minore)*: `IndexSizeError` in console solo quando è attiva una selezione di testo del browser sopra un nodo dinamico che si accorcia; non si presenta nella navigazione normale.

---

## 4. Stato di `reviews/bloch/minori-da-fare.md` (voce per voce)

Nessuno degli incarichi 32 e 33 ha toccato `bloch-form`, `bloch-ring` o i file comuni, quindi tutte le voci preesistenti risultano **ancora presenti**:

- **`bloch-form`:**
  - Nota sullo stato degenere («combinazione reale»): **ancora presente** (confermata errata in Parte 4).
  - Formula viva (`e^{ikx}` reagisce solo su `x`; `a` di `u(x+a)` e `T` non reagiscono): **ancora presente** (verificato su `formulas.ts`: `T` non ha `data-q`, `e^{ikx}` è in un blocco unico).
  - Scena (`V(x)`/`ioni` non si attenuano; `ψ si ripete` resta accesa su `u`; legende «Trasla di a» a 800×700; nota degenere a 800×700; linea zero di `u` senza «0»; `q > 9` parentesi sparisce senza scritta): **ancora presente** (verificato sul codice di `BlochRealSpace.tsx` per `q > 9`, `V(x)`, `ioni`, zero di `u`; gli altri due non ritestati a 800×700 ma codice invariato da 30b).
  - Testi ($\lambda$ di $e^{ikx}$; cambio di forma di $u_k$ al bordo fuori dai Dettagli; spiegazione salto celle fuori dai Dettagli; «fascia rosa»; verso di cambio di $a$; quale $G$ a $V = 0$; «equazione centrale» non spiegata; a capo dopo `=` e «celle» sola a 800): **ancora presente** (verificato su `strings.ts`).
  - Asse $E$ con «Elettrone libero» (cambio scala `0–70` → `0–100`): **ancora presente** (`model.ts:163`).
- **`bloch-ring`:**
  - Passaggio mouse su $V_G$ spegne anche le bande; Formula viva `C, k, s, Δk` insieme; «k qualunque» (tacche permessi sul cursore, salto di $s$ senza avviso); asse $k$ fino a $2\pi/a$ (scelta da rivalutare); colore bianco azzurro di $\mathrm{Re}\,\psi$ vs viola formula; affollamento in cima all'anello con i due strumenti insieme; «La forma di Bloch» come testo (voluto): **tutte ancora presenti** (codice di `bloch-ring` invariato da 31c).
- **File comuni (`viz/BandPlot.tsx`, `ui/katex.ts`, `home/`):** **tutte ancora presenti** (file comuni non toccati).

---

## 5. Cose non verificate e motivo
- **`prefers-reduced-motion: reduce` dal vivo nel browser:** la sandbox browser disponibile non supporta `page.emulateMedia()` (verificato comunque nel codice l'uso di `useTweened`, `useReducedMotion` e `@media (prefers-reduced-motion: reduce)`).
- **Fluidità a 60 fps durante la transizione di $m$ in `bloch-momentum`:** ispezionate schermate statiche; verificato nel codice (`model.ts:306–322`, `LabelTransformView.tsx:301`) che `psiRe`/`psiIm` non dipendono da `mShown` e quindi $\psi$ non si muove durante la transizione.
- **Lettura diretta di `scrollHeight` tramite `page.evaluate`:** disabilitato nella sandbox browser; verificato tramite somma dei `boundingBox()` di `header`, `scenes`, `controls` rispetto all'altezza del viewport e ispezione visiva.
- **App Electron pacchettizzata (`npm run dev` / `out/main/index.js`):** verificato il renderer in browser tramite `npm run dev:web` e la build di produzione con `npm run build`.
