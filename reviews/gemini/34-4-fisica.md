# Parte 4 — Revisione Fisica (tutte e quattro le sezioni e `physics/bloch.ts`)

## 1. Cosa ho fatto
Ho esaminato riga per riga `src/renderer/src/physics/bloch.ts`, `src/renderer/src/physics/bloch.test.ts`, `src/renderer/src/physics/constants.ts`, `src/renderer/src/physics/centralEquation1d.ts`, e i `model.ts` / `formulas.ts` / `strings.ts` di tutte e quattro le sezioni del capitolo (`bloch-form`, `bloch-ring`, `bloch-momentum`, `bloch-test`). Ho inoltre reimplementato da zero in modo del tutto indipendente (senza importare nulla da `src/renderer/src/physics/`) l'equazione centrale 1D, il diagonalizzatore simmetrico di Jacobi, la velocità via Hellmann–Feynman vs differenze finite $(1/\hbar)\,\mathrm{d}E/\mathrm{d}k$, il resto di $\hat{p}\psi$, il test del rapporto E4 e i casi limite critici negli script `crosscheck/bloch/crosscheck_bloch.mjs` e `crosscheck/bloch/crosscheck_edge_cases.mjs`.

## 2. Cosa ho verificato davvero
- Esecuzione di `node crosscheck/bloch/crosscheck_bloch.mjs` e `node crosscheck/bloch/crosscheck_edge_cases.mjs` (exit 0): accordo fino a $10^{-10}$ tra calcolo indipendente e `physics/bloch.ts` su energie del reticolo vuoto (dispensa r. 877–880), stato d'apertura di `bloch-momentum`, velocità Hellmann–Feynman vs $(1/\hbar)\,\mathrm{d}E/\mathrm{d}k$ per $V_G \in \{0, -10^{-6}, -10^{-3}, -0{,}05, -3\}\ \text{eV}$, resto di $\hat{p}\psi$, flesso banda 1, e tutte le funzioni E4 / `verifica_bloch.py` E9.
- Verifica degli import in `src/renderer/src/physics/`: comando `grep -rnE "from ['\"].*(viz|ui|sections)" src/renderer/src/physics/` → nessuna occorrenza (`CLEAN`).
- Verifica delle 13 funzioni pubbliche esportate da `src/renderer/src/physics/bloch.ts` contro i test in `src/renderer/src/physics/bloch.test.ts`.
- Suite Vitest completa (`npm test -- --maxWorkers=2`): 574/574 test verdi (inclusi 21 in `bloch.test.ts` e i test di modello delle 4 sezioni).

## 3. Cosa non ho potuto verificare
- Comportamento con potenziali complessi non pari ($V_{-G} = V_G^* \neq V_G$): `solveCentralEquation1D` accetta solo `fourier: readonly number[]` reali (matrice reale simmetrica), quindi i rami `im ? im[j] : 0` in `bloch.ts` sono predisposti per vettori complessi ma non sono esercitati da `centralEquation1d.ts` nei test.

---

## 4. Giudizi espliciti richiesti dall'incarico 34

### 4.1 Copertura dei test delle funzioni pubbliche di `physics/bloch.ts`
Le funzioni esportate da `src/renderer/src/physics/bloch.ts` sono **13**:
- **Con test dedicato in `physics/bloch.test.ts` (12 su 13):** `blochWave1D` (test 1–4), `blochOverlap1D` (test ortogonalità/auto-sovrapposizione), `realGauge1D` e `realGaugePhase1D` (4 test su stati stazionari, degeneri e integrale numerico), `repetitionCells` (test 3, $k = 2\pi/8a \to 8$, fig. `bloch` r. 566), `allowedBlochK` (test 5, $N=8, a=3$, `verifica_bloch.py` E10), `momentumRemainder1D` (test 7, $V=0$ e $V_G = -0{,}5$), `blochRatioTest1D` (test 6, E4 + `verifica_bloch.py` E9 + fase quadratica), `blochRatioCurve1D` (2 test su `cos(πx/a)` e `cos(πx/2a)`), `blochPeriodicPart1D` (test su E4 (a), (b), (c con 2a) e candidata 5), `blochVelocity1D` (3 test: confronto `groupVelocity`, reticolo vuoto, bordo zona), `blochMaxVelocityK1D` (test flesso banda 1).
- **Senza test diretto dedicato in `physics/bloch.test.ts` (1 su 13):**
  - **`translationPhase1D(k, a, cells)`** (`physics/bloch.ts:259`): in `bloch.test.ts` è chiamata soltanto come helper dentro il test 2 (r. 70, con `cells = 1`) senza asserzioni dirette contro un valore analitico (es. $k = \pi/a \Rightarrow [-1, 0]$ o $k = 2\pi s/(Na)$ con `cells = N` $\Rightarrow [1, 0]$). Esiste una verifica indiretta in `sections/bloch-ring/model.test.ts:31–37`, ma manca in `physics/bloch.test.ts`.
  - *(Nota minore: in `blochMaxVelocityK1D` il test di `bloch.test.ts:381–393` controlla che $v$ sia massima su una griglia di 40 punti, ma non verifica un limite analitico né la curvatura nulla $\mathrm{d}v/\mathrm{d}k = 0$ dichiarata nel titolo del test.)*

### 4.2 `blochVelocity1D` (Hellmann–Feynman: $v = (\hbar/m_0)\sum_G |c_G|^2(k+G)$)
- **Uguaglianza con $(1/\hbar)\,\mathrm{d}E/\mathrm{d}k$ lontano dalle degenerazioni:** **verificata.** Per $H(k)_{GG'} = \frac{\hbar^2}{2m_0}(k+G)^2\delta_{GG'} + V_{G-G'}$, $\partial H/\partial k = \frac{\hbar^2}{m_0}(k+G)\delta_{GG'}$, quindi per il teorema di Hellmann–Feynman $\frac{1}{\hbar}\frac{\mathrm{d}E_n}{\mathrm{d}k} = \frac{1}{\hbar}\langle n|\frac{\partial H}{\partial k}|n\rangle = \frac{\hbar}{m_0}\sum_G |c_G|^2(k+G)$. Il crosscheck indipendente (`crosscheck_bloch.mjs`, sez. 3) conferma accordo relativo $< 5 \cdot 10^{-10}$ rispetto a $(1/\hbar)\,\mathrm{d}E/\mathrm{d}k$ per differenze finite su tutte le bande e $k$ interni.
- **Agli incroci con $V = 0$ e per $V_G$ piccolo non nullo:**
  - Con $V_G = V_{2G} = 0$ a $k = \pi/a$ (bande 1–2) e $k = 0$ (bande 2–3), la matrice $H$ è diagonale: il solver di Jacobi in `linalg.ts` non esegue rotazioni e restituisce i vettori della base canonica (un singolo $|c_G| = 1$), per cui `blochVelocity1D` dà esattamente $v = \pm\hbar q/m_0$ (`∓12,12 · 10⁵ m/s` a $\pi/a$, `∓24,25 · 10⁵ m/s` a $0$), mentre una derivata numerica simmetrica darebbe erroneamente $0$. *(Nota architetturale: dipende dal fatto che `eigh` non ruoti il sottospazio degenere di una matrice diagonale; un commento o guardia esplicita nel codice renderebbe questo invariante robusto rispetto a futuri cambi di `eigh`.)*
  - Per $V_G$ piccolo ma non nullo ($V_G = -10^{-6}, -10^{-3}, -0{,}05\ \text{eV}$): esattamente a $k = \pi/a$ il potenziale mescola $\pm\pi/a$ al 50/50 dando $v = 0$ (fisicamente corretto: il gap $2|V_G|$ è aperto); già a $\delta k = 10^{-5}\pi/a$ per $V_G = -10^{-6}\ \text{eV}$ la velocità sale a $12{,}1222 \cdot 10^5\ \text{m/s}$, coincidente al $10^{-10}$ con $(1/\hbar)\,\mathrm{d}E/\mathrm{d}k$ (crosscheck sez. 5).
  - Con 11 onde piane (numero dispari), al bordo $k = \pi/a$ la base è leggermente asimmetrica sull'11ª onda piana, producendo un residuo trascurabile $v \approx 3{,}9\ \text{m/s}$ ($0{,}00004 \cdot 10^5\ \text{m/s}$) in banda 3 (`a = 3, V_G = -3, V_2G = -1,5`).
- **Costante $\hbar/m_0$ dal file unico delle costanti:** **verificato.** `physics/bloch.ts:11, 583` calcola `((HBAR2_OVER_M0 * weightedQ) / HBAR_EV_S) * ANGSTROM_IN_M` usando esclusivamente `physics/constants.ts`: $(\text{eV}\cdot\text{Å}^2 \cdot \text{Å}^{-1}) / (\text{eV}\cdot\text{s}) \cdot (\text{m}/\text{Å}) = \text{m/s}$ (`1,157676·10⁶ m/s per Å⁻¹`). Unità e costanti esatte.

### 4.3 `blochRatioTest1D`, `blochRatioCurve1D`, `blochPeriodicPart1D`
- **Tolleranza per «costante»:** `blochRatioTest1D` (`physics/bloch.ts:365, 429–432`) usa default `tolerance = 1e-9` (in `bloch-test/manifest.ts:77` è passata `1e-8`) sia sullo scarto relativo `relSpread = maxSpread / Math.max(1, meanMag) <= tolerance` sia sullo scarto dal modulo unitario `unitError = Math.abs(meanMag - 1) <= tolerance`. Soglia cutoff per gli zeri: `cutoff = 1e-6 * maxAmp` (`r. 389, 504`).
- **Trattamento degli zeri ($\psi(x) = 0$, $\psi(x+a) = 0$, entrambi nulli):**
  - `blochRatioCurve1D` (`r. 505–537`): gestisce bene i tre casi — se $|\psi(x)| < \text{cutoff}$ (sia che $\psi(x+p)$ sia nullo o no), marca `isZeroDenom = 1`, `modulus = NaN`, `phaseOverPi = NaN`; se $|\psi(x)| \ge \text{cutoff}$ ma $|\psi(x+p)| < \text{cutoff}$, imposta `modulus = 0`, `phaseOverPi = NaN`, `isZeroDenom = 0`.
  - `blochPeriodicPart1D` (`r. 546–565`): calcola $e^{-ikx} f(x) = (\cos kx - i\sin kx)(f_r + i f_i) = (f_r \cos kx + f_i \sin kx) + i(f_i \cos kx - f_r \sin kx)$ — segni esatti, nessun problema agli zeri.
  - **`blochRatioTest1D` (`r. 399–416`): DUE DIFETTI REALI (importanti/bloccanti nella libreria `physics/`):**
    1. **Scarta i punti dove si annulla solo il numeratore (`a1 < cutoff` con `a0 >= cutoff`) o solo il denominatore (`a0 < cutoff` con `a1 >= cutoff`)** invece di rifiutare la funzione! Per una funzione di Bloch vale $|\psi(x+p)| = |\psi(x)|$, quindi uno zero non condiviso è prova immediata che la funzione *non* è di Bloch. Solo gli zeri comuni (`a0 < cutoff && a1 < cutoff`) vanno saltati.
    2. **Può dichiarare di Bloch una funzione guardando UN SOLO `x`!** Alla r. 414 controlla solo `if (validCount === 0)`: se `validCount === 1`, `maxSpread` è identicamente `0` e, se in quel singolo punto $|\psi(x+p)/\psi(x)| = 1$, la funzione viene dichiarata `isBloch: true`! Il crosscheck (`crosscheck_edge_cases.mjs`) ha riprodotto entrambi i falsi positivi: `exp(iπx²/a²)` su `xs = [0.3]` dà `isBloch: true`, e una funzione rettangolare a supporto compatto su `[0, 1.3]` dà `isBloch: true` persino su una griglia di 7–8 punti! *(Nella UI di `bloch-test` le 7 candidate usano 73 punti e non attivano questi falsi positivi, ma nella funzione pubblica `blochRatioTest1D` il bug esiste ed è esplicitamente vietato dall'incarico 33 «dichiarare di Bloch una funzione per un solo x».)*

### 4.4 $u_{k+mG} = e^{-imGx}u_k$ e resto di $\hat{p}\psi$
- **Segni e unità:**
  - `blochWave1D` (`physics/bloch.ts:125–129`) e `bloch-momentum/model.ts:313–318`: moltiplicano $u_k(x)$ per $e^{-imGx} = \cos(-mGx) + i\sin(-mGx)$, mentre l'onda di partenza è $e^{i(k+mG)x}$. Il prodotto è identicamente $e^{ikx}u_k(x) = \psi(x)$ (dispensa r. 797–798). Segni esatti.
  - `momentumRemainder1D` (`physics/bloch.ts:306–354`): da $\psi = \sum_G c_G e^{i(k+G)x}$, $[\hat{p}\psi - \hbar(k+mG_1)\psi]/\hbar = \sum_G c_G (G - mG_1) e^{i(k+G)x} = e^{i(k+mG_1)x}\frac{1}{i}\frac{\mathrm{d}}{\mathrm{d}x}u_{k+mG_1}(x)$. Il fattore `(g[j] - labelShift) * G1` è in $\text{Å}^{-1}$ e coincide con `rem0 - m·G1·psi` usato in `bloch-momentum/model.ts:320–321`. Segni e unità ($\text{Å}^{-1}$) esatti.
- **Con $V = 0$ il resto si annulla per un solo $m$:** **verificato.** Con $V = 0$ un solo $c_{G_0}$ è non nullo, quindi il resto vale $(G_0 - mG_1)\psi$, che è identicamente nullo se e solo se $m = g_0$ (l'indice dell'unica onda piana dello stato) e ha ampiezza $|g_0 - m| \cdot 2\pi/a \ge 2{,}094\ \text{Å}^{-1}$ per ogni altro $m$.

### 4.5 `bloch-form` e `bloch-ring`
- **Convenzione di fase (`realGauge1D` / `realGaugePhase1D`) e normalizzazione di $\psi$:**
  - Normalizzazione: $\sum_G |c_G|^2 = 1 \Rightarrow \frac{1}{a}\int_{-a/2}^{a/2}|\psi(x)|^2\,\mathrm{d}x = 1$ (media unitaria sulla cella, coerente con `blochDensity1D`).
  - `realGauge1D` (`physics/bloch.ts:199–236`): calcola analiticamente $z = \frac{1}{a}\int_{-a/2}^{a/2}\psi(x)^2\,\mathrm{d}x = \sum_{ij} c_i c_j \frac{2\sin(q_{ij}a/2)}{q_{ij}a}$ con $q_{ij} = 2k + (g_i + g_j)G_1$ e $\varphi^* = -\tfrac12\arg z$ (modulo $\pi$, scelto il ramo più vicino a `phase`). Per $e^{i\varphi}\psi$, $\int (e^{i\varphi}\psi)^2 = e^{2i\varphi}az$, che è reale positivo per $2\varphi = -\arg z$. Formula e implementazione esatte, e `realGaugePhase1D` pesa lo spostamento con $|z| \le 1$ evitando salti dove $|z| \to 0$.
- **$k$ permessi $2\pi s / (Na)$ e riduzione alla prima zona:**
  - `allowedBlochK` (`physics/bloch.ts:291–303`): genera $k = 2\pi s / (Na)$ per $s = 0\dots N-1$ e riduce con `foldToFirstZone1D(k, a)` nell'intervallo $(-\pi/a, \pi/a]$. Per $N = 8, a = 3\ \text{Å}$ dà esattamente $[0;\ 0{,}25;\ 0{,}5;\ 0{,}75;\ 1;\ -0{,}75;\ -0{,}5;\ -0{,}25]\,\pi/a$ e $\Delta k = 0{,}2618\ \text{Å}^{-1}$ (`verifica_bloch.py` E10).
- **Note sugli stati degeneri:**
  1. **`bloch-form` (`strings.ts:72–73`):** **CONFERMATO ERRATO** quanto già segnalato in `reviews/bloch/minori-da-fare.md`. Il testo dice «qui compare la combinazione reale scelta dal calcolo», ma con $V = 0, k = 0$, banda $\ge 2$, `solveCentralEquation1D` restituisce una singola onda viaggiante $e^{\pm iGx}$, per cui $z = 0$ (`crosscheck_edge_cases.mjs` sez. 3) e `realGaugePhase1D` lascia un'onda viaggiante complessa con $\mathrm{Im}\,\psi \neq 0$ e $|\psi| \equiv 1$, *non* una combinazione reale.
  2. **`bloch-ring` (`model.ts:210–212` e `strings.ts:62–63`):** **NUOVO DIFETTO TROVATO!** La condizione `isDegenerate` controlla solo `Math.abs(energy - es[band ± 1]) < 1e-3` (1 meV) **senza controllare che $V_G = 0$**! Poiché `bloch-ring` ha $V_{2G} = 0$, in $k = 0$ ($s = 0$) sulla banda 2 il gap del secondo ordine tra banda 2 e banda 3 è $\approx 2 V_G^2 / E_G$: per $V_G = -0{,}05\ \text{eV}$ ($a = 3\ \text{Å}$) vale `0,30 meV < 1 meV` (`crosscheck_edge_cases.mjs` sez. 2), per cui l'app mostra il messaggio **`V_G = 0: qui due bande hanno la stessa energia…`** anche quando **$V_G = -0{,}05\ \text{eV} \neq 0$**! (In `bloch-momentum/model.ts:244–251`, invece, la verifica di $V_G = 0$ è presente ed è corretta.)

### 4.6 Separazione dei livelli e unità
- `src/renderer/src/physics/` non importa nulla da `viz/`, `ui/` o `sections/`.
- Unità coerenti ovunque: Å, Å⁻¹, eV, m/s (tramite `physics/constants.ts`).

---

## 5. Problemi trovati in ordine di gravità

### Bloccanti
1. **`bloch-form` — Nota degenere falsa a $V = 0$ (`src/renderer/src/sections/bloch-form/strings.ts:72–73`):**
   - *Cosa è sbagliato:* dichiara «qui compare la combinazione reale scelta dal calcolo», mentre il calcolo disegna un'onda viaggiante complessa $e^{\pm iGx}$ ($\mathrm{Im}\,\psi \neq 0$, $|\psi| = 1$). *(Già in `minori-da-fare.md`, qui confermato fisicamente e numericamente.)*
   - *Come riprodurlo:* in `bloch-form`, preset «Senza potenziale ($V = 0$)», $k = 0$, banda $n = 2$ (o $k = \pi/a$, banda 1–2), attivare «Parte immaginaria».

### Importanti
2. **`physics/bloch.ts` — `blochRatioTest1D` accetta un solo punto valido e scarta gli zeri del solo numeratore (`src/renderer/src/physics/bloch.ts:399–416`):**
   - *Cosa è sbagliato:* (a) r. 414 controlla `validCount === 0` invece di richiedere almeno 2 punti validi, permettendo che qualsiasi funzione con $|\psi(x+p)/\psi(x)| = 1$ in un singolo $x$ (es. `exp(iπx²/a²)` su `xs = [0.3]`) sia dichiarata `isBloch: true`; (b) r. 399 scarta come `NaN` i punti dove `a1 < cutoff` con `a0 >= cutoff` (e viceversa), dichiarando di Bloch anche funzioni a supporto compatto (non periodiche in modulo).
   - *Perché:* per il teorema di Bloch (dispensa r. 549–550, 613) $\psi(x+p) = e^{ikp}\psi(x)$ implica $|\psi(x+p)| = |\psi(x)|$ ovunque; uno zero non condiviso contraddice immediatamente la condizione di Bloch, e la costanza non si può decidere su un solo punto.
   - *Come riprodurlo:* `node crosscheck/bloch/crosscheck_edge_cases.mjs` (o chiamare `blochRatioTest1D` su `xs = [0.3]` con `exp(iπx²/a²)`, oppure su una funzione rettangolare `[0, 1.3]` con `period = 1`).
3. **`bloch-ring` — Nota `V_G = 0` mostrata anche con $V_G = -0{,}05\ \text{eV} \neq 0$ (`src/renderer/src/sections/bloch-ring/model.ts:210–212`):**
   - *Cosa è sbagliato:* `isDegenerate` controlla solo `|E_n - E_{n±1}| < 1e-3` eV senza verificare `Math.abs(vG) < 1e-4`.
   - *Perché:* con $V_{2G} = 0$, il gap del secondo ordine in $k = 0$ tra banda 2 e banda 3 per $V_G = -0{,}05\ \text{eV}$ ($a = 3\ \text{Å}$) vale $0{,}30\ \text{meV} < 1\ \text{meV}$, facendo apparire la nota «$V_G = 0$: qui due bande hanno la stessa energia…» mentre lo slider segna $V_G = -0{,}05\ \text{eV}$ (e gli stati sono già le onde stazionarie $\cos/\sin$, non $e^{\pm iqx}$!).
   - *Come riprodurlo:* in `bloch-ring`, impostare $s = 0$, banda $n = 2$, $a = 3{,}0\ \text{Å}$, $V_G = -0{,}05\ \text{eV}$.

### Minori
4. **`physics/bloch.test.ts` — Manca un test unitario diretto per `translationPhase1D` (`physics/bloch.ts:259`):** aggiungere un test diretto su valori analitici ($k = \pi/a \to [-1, 0]$, $k = 2\pi s/(Na)$ con `cells = N` $\to [1, 0]$).
5. **`physics/bloch.ts` — Dipendenza implicita di `blochVelocity1D` (`r. 572–584`) dalla base canonica di `eigh` a $V = 0$:** oggi funziona perché `linalg.ts` usa Jacobi senza rotazioni su matrici diagonali; aggiungere un test esplicito sui tre incroci degeneri ($k = \pi/a$ bande 1–2, $k = 0$ bande 2–3) che verifichi `v_1 = -v_2` e `|v| = ħq/m₀` (in `bloch.test.ts:368–369` si testa solo `Math.abs(v)`, non che i segni siano opposti!).
6. **`physics/bloch.test.ts:381` — Il test di `blochMaxVelocityK1D` dichiara «curvatura nulla» nel titolo ma non controlla `|v(k+h) - v(k-h)|` vicino al massimo.**

## 6. Verdetto Parte 4 (Fisica)
- **`physics/bloch.ts`:** **da correggere** (`blochRatioTest1D` su singolo punto e zeri non condivisi; test mancante su `translationPhase1D`).
- **`bloch-form`:** **da correggere** (nota degenere falsa a $V = 0$, già in `minori-da-fare.md`).
- **`bloch-ring`:** **da correggere** (nota `V_G = 0` scatta anche per $V_G = -0{,}05\ \text{eV}$ in $k = 0$, banda 2).
- **`bloch-momentum`:** **approvata** per la fisica (tutti i calcoli, segni, unità, velocità Hellmann–Feynman e resto di $\hat{p}\psi$ verificati fino a $10^{-10}$).
- **`bloch-test`:** **approvata** per la fisica dei calcoli sulle 7 candidate (una volta sistemato `blochRatioTest1D` in `physics/bloch.ts` e il testo bloccante segnalato nelle Parti 1 e 5).

## 7. Dubbi e domande per la regia
- In `blochRatioTest1D`, è opportuno aggiungere un parametro minimo `minValid = 2` (o verificare direttamente `validCount >= 2` e rifiutare ogni punto con `(a0 < cutoff) !== (a1 < cutoff)`)? La modifica non cambierebbe la firma pubblica.
