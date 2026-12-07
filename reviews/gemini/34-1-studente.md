# Parte 1 — Revisione Studente (`bloch-momentum` e `bloch-test`)

## 1. Cosa ho fatto
Ho aperto l'app in esecuzione su `http://localhost:5173/` (viewport 1280×800) prima di leggere il codice sorgente e i rapporti dell'autore, con le sole conoscenze della dispensa Parte 3 fino a r. 896 (più R6–R10 ed E4). Ho esplorato dall'interfaccia le due sezioni **«Quasi-impulso, k + G e velocità»** (`bloch-momentum`) e **«È una funzione di Bloch?»** (`bloch-test`): ho letto formula viva, valori numerici, guida, «Cosa provare» e «Dettagli formali», ho provato tutti i cursori, gli stepper, gli interruttori, i preset, le candidate (con passo $a$ e passo $2a$), il clic sulle barre dei pesi e il passaggio del mouse sui termini colorati delle formule. Solo al termine ho confrontato l'esperienza con i punti «Che cosa deve capire lo studente» degli incarichi 32 e 33.

## 2. Cosa ho verificato davvero
- `bloch-momentum` su `http://localhost:5173/` a 1280×800: stato iniziale, variazione di $m \in \{-2, -1, 0, +1, +2\}$, clic sulle barre dei pesi $|c_G|^2$, attivazione di `p̂ψ` ed `Elettrone libero`, tutti i 5 preset del menu, controllo di «Reticolo vuoto» in $k = 0$ e $k = \pi/a$ per bande $n = 1, 2, 3$, passaggio del mouse su tutti i termini colorati della formula viva (`ψ`, `k`, `a`/`G`, `E`, `v`), lettura completa della guida e dei «Dettagli formali».
- `bloch-test` su `http://localhost:5173/` a 1280×800: tutte e 7 le candidate del menu sia con «Passo a» sia con «Passo 2a», cursore $q$ di `exp(iqx)` agli estremi ($-4\pi/a$, $+4\pi/a$) e in punti intermedi ($1{,}30\pi/a$, $2{,}40\pi/a$, $3{,}00\pi/a$, $-2{,}50\pi/a$), passaggio del mouse sulla formula viva (`ψ`, `a`, `k`) e sul canvas superiore, lettura completa della guida e dei «Dettagli formali».

## 3. Cosa non ho potuto verificare in questa parte
- Fluidità fotogramma per fotogramma delle transizioni (l'esplorazione è stata ispezionata su stati statici e schermate); comportamento con `prefers-reduced-motion: reduce`; comportamenti a 1100×800 e 800×700 (rimandati alla Parte 2).

---

## 4. Esperienza e spiegazione — `bloch-momentum` («Quasi-impulso, k + G e velocità»)

### Aspettative dalla prima schermata
Dal titolo e dalla prima schermata mi aspetto di capire perché $\hbar k$ non sia la vera quantità di moto dell'elettrone nel cristallo, che cosa succeda quando si aggiunge un vettore reciproco $mG$ all'etichetta $k$ (vedendo già le tre fasce $\psi$, $e^{i(k+mG)x}$, $u_{k+mG}$ e le barre dei pesi $|c_G|^2$), e come la pendenza delle bande periodiche $E_n(k)$ dia la velocità media $v$.

### Spiegazione del concetto con parole mie (5 righe)
In un potenziale periodico l'elettrone non è una singola onda piana ma una sovrapposizione di onde $e^{i(k+G)x}$ con pesi $|c_G|^2$, perciò $\hat{p}\psi_k = \hbar k\psi_k + e^{ikx}(\hbar/i)u_k'$ non è un'equazione agli autovalori finché $V \neq 0$ e $\hbar k$ non è la quantità di moto bensì il quasi-impulso. Sostituire $k$ con $k + mG$ cambia solo quale onda piana scegliamo come fattore di partenza e moltiplica la parte periodica $u_k$ per $e^{-imGx}$ (che resta periodica di periodo $a$), lasciando del tutto invariati $\psi(x)$, i pesi $|c_G|^2$ e l'energia $E_n(k)$. Per questo $k$ e $k + mG$ sono due nomi dello stesso stato e tutte le bande si possono leggere nella sola prima zona di Brillouin. Nonostante gli ioni, lo stato $(n, k)$ è stazionario e l'elettrone ha velocità media costante $v_n(k) = (1/\hbar)\,\mathrm{d}E_n/\mathrm{d}k$, che si annulla ai bordi di zona dove il potenziale appiattisce le bande (tangente orizzontale). Un reticolo perfetto quindi non frena l'elettrone: la resistività nasce solo da difetti, impurezze e fononi.

### Confronto con «Che cosa deve capire lo studente» (incarico 32)
1. **$k$ e $k + G$ sono due nomi dello stesso stato ($\psi_{k+G} = \psi_k$, $E_{k+G} = E_k$, funziona solo con $G$ reciproco):** **Passa.** Cambiando $m$ da $-2$ a $+2$ si vede subito che $\psi(x)$ nella prima fascia resta immobile e che $E_n(k)$ resta identica (con la freccia $+mG$ nello schema periodico e la spunta $e^{i(k+mG)x}\cdot u_{k+mG}(x) = \psi(x)\;\checkmark$); la necessità che $G$ sia reciproco è chiarita nei «Dettagli formali».
2. **Uno stato di Bloch contiene tutte le onde piane $e^{i(k+G)x}$ con pesi $c_G$; cambiare etichetta cambia solo quale si chiama «di partenza»:** **Passa.** Il riquadro `Pesi |c_G|²` è molto efficace: le altezze delle barre restano fisse e al variare di $m$ (o cliccando su una barra) si sposta solo l'evidenziazione gialla.
3. **$\hbar k$ non è la quantità di moto ($\hat{p}\psi = \hbar k\psi + e^{ikx}(\hbar/i)u_k'$, resto non nullo per $V \neq 0$, quasi-impulso definito a meno di $\hbar G$):** **Passa in parte.** L'idea di fondo passa benissimo attivando lo strumento `p̂ψ` e confrontando $V \neq 0$ con «Reticolo vuoto» (dove il resto va a zero per un solo $m$). Tuttavia, finché `p̂ψ` è spento, la riga numerica `resto max di p̂ψ: 0,982 Å⁻¹` sotto la formula viva non spiega né perché l'unità sia $\text{Å}^{-1}$ (manca il `/\hbar`) né perché quel numero cambi quando cambia $m$ mentre la seconda formula viva scrive $\hat{p}\psi_k = \hbar k\psi_k + \dots$ (senza $+mG$).
4. **Velocità media $v_n(k) = (1/\hbar)\,\mathrm{d}E_n/\mathrm{d}k$, nulla ai bordi di zona/estremi, reticolo perfetto senza resistività:** **Passa.** La tangente sul grafico $E_n(k)$ nei preset «Bordo di zona» ($v = 0$), «Flesso» ($v = 4{,}20 \cdot 10^5\ \text{m/s}$) e «Reticolo vuoto» ($|v| = 12{,}12 \cdot 10^5\ \text{m/s}$ in $k = \pi/a$) rende il concetto immediato; il collegamento con l'assenza di resistività contro Drude è nei «Dettagli formali». Resta però un salto brusco di segno su «Reticolo vuoto» in $k = \pi/a$ ($n = 1$ dà $-12{,}12$ mentre a $k < \pi/a$ la banda 1 sale con $v > 0$), senza la nota degenere visibile in quel punto.

### Risposta esplicita alla domanda 1 dell'incarico 34
- **Perché $\hbar k$ non è la quantità di moto?** Perché nel potenziale periodico degli ioni la simmetria traslazionale è discreta, $[\hat{p}, V] = -i\hbar\nabla V \neq 0$, quindi $\psi_k$ non è autostato di $\hat{p}$: applicando $\hat{p}$ esce il termine residuo $e^{ikx}(\hbar/i)u_k'(x)$ che non è proporzionale a $\psi_k$ (e non si annulla per nessun $m$ finché $V \neq 0$). Fisicamente lo stato è un mescolamento di più onde piane $e^{i(k+G)x}$ con pesi $|c_G|^2$, e $k$ stesso è definito solo a meno di multipli di $G$.
- **Perché $\psi$ non cambia quando cambia $m$?** Perché moltiplicare e dividere per $e^{imGx}$ equivale a scrivere $\psi_k(x) = e^{i(k+mG)x}[e^{-imGx}u_k(x)]$: la fase $e^{+imGx}$ aggiunta all'onda di partenza è compensata esattamente da $e^{-imGx}$ assorbito nella parte periodica $u_{k+mG}(x)$, che resta periodica di passo $a$ proprio perché $e^{-imGa} = 1$.

### Le due cose che mi hanno aiutato di più (`bloch-momentum`)
1. La vista «Due nomi, uno stato» accoppiata al riquadro cliccabile `Pesi |c_G|²`: vedere $\psi(x)$ e le barre $|c_G|^2$ rimanere perfettamente immobili mentre $e^{i(k+mG)x}$ e $u_{k+mG}(x)$ oscillano più velocemente al variare di $m$ fissa il concetto in un istante.
2. Lo strumento `p̂ψ` confrontato tra potenziale acceso e «Reticolo vuoto»: vedere che con $V = 0$ esiste un unico $m$ che azzera la quarta fascia, mentre con $V \neq 0$ il resto non si azzera mai, rende tangibile la differenza tra impulso e quasi-impulso.

---

## 5. Esperienza e spiegazione — `bloch-test` («È una funzione di Bloch?»)

### Aspettative dalla prima schermata
Dal titolo e dalle due viste mi aspetto di imparare un metodo operativo per decidere se una funzione data soddisfa il teorema di Bloch per passo $a$ (o $2a$), leggere il vettore d'onda ridotto $k$ nella prima zona e costruire la parte periodica $u_k(x)$.

### Spiegazione del concetto con parole mie (5 righe)
Una funzione $\psi(x)$ è di Bloch per il passo reticolare $a$ se e solo se il rapporto $\psi(x+a)/\psi(x)$ è una costante complessa $e^{ika}$ di modulo $1$, indipendente da $x$ (esclusi gli zeri comuni dove il rapporto non è definito). Sul grafico questo si riconosce a colpo d'occhio: modulo $|\rho| = 1$ e fase $\arg\rho/\pi$ devono essere due rette orizzontali e sul cerchio unitario deve comparire un unico fasore fisso, non una nuvola di punti. Non basta che $|\psi(x)|^2$ sia periodica: in $e^{i\pi x^2/a^2}$ il modulo del rapporto è sempre $1$ ma la fase ruota con $x$, quindi non esiste nessuna $u_k$ periodica. Quando il test riesce, dalla fase del fasore si ricava $k$ riportato nella prima zona $(-\pi/a, \pi/a]$ sottraendo multipli di $G = 2\pi/a$, e $u_k(x) = e^{-ikx}\psi(x)$ si ripete identica in ogni cella. Se una funzione fallisce con passo $a$, come $\cos(\pi x/2a)$, può comunque essere di Bloch sul reticolo di passo $2a$, la cui prima zona è dimezzata in $(-\pi/2a, \pi/2a]$.

### Confronto con «Che cosa deve capire lo studente» (incarico 33)
1. **Criterio pratico ($\psi(x+a)/\psi(x) = e^{ika}$ stessa costante di modulo 1 in ogni $x$):** **Passa.** Il confronto visivo di $\psi(x)$, $\psi(x+a)$, $|\rho|$, $\arg/\pi$ e del cerchio unitario rende il criterio chiarissimo.
2. **Dalla fase si legge $k$ a meno di $2\pi/a$, si riporta in 1ª zona, e $u_k = e^{-ikx}\psi$ è periodica:** **Passa.** Il pannello «3 celle sovrapposte» con `coincidono ✓` e lo slider $q$ su $e^{iqx}$ fanno vedere bene sia la riduzione di zona sia la periodicità di $u_k$. (Un piccolo attrito in «Cosa provare», vedi problema importante sotto.)
3. **Non basta che $|\psi|^2$ sia periodica:** **Passa.** La candidata $e^{i\pi x^2/a^2}$ mostra contemporaneamente $|\psi(x)|^2 \equiv 1$ piatto a destra e la fase a dente di sega / cerchio pieno di punti a sinistra: chiarissimo.
4. **Una funzione può non essere di Bloch per passo $a$ ed esserlo per $2a$, come $\cos(\pi x/2a)$:** **Passa in parte.** Il comportamento visivo con il passaggio da «Passo a» a «Passo 2a» è ottimo, ma il messaggio testuale nell'Esito di `(c)` con Passo $a$ dice **`Non è periodica a passo a, ma lo diventa con passo 2a`**, che è falso ($\cos(\pi x/2a)$ ha periodo $4a$, non $2a$: con passo $2a$ diventa *di Bloch*, non *periodica*!) e rischia di piantare esattamente il misconcetto che la sezione combatte.

### Risposta esplicita alla domanda 2 dell'incarico 34
Sì, dopo `bloch-test` so risolvere da solo l'esercizio E4:
- **(a) $\cos(\pi x/a)$:** $\cos(\pi(x+a)/a) = -\cos(\pi x/a)$, rapporto costante $-1 = e^{i\pi}$ (esclusi gli zeri comuni $x = (n+\tfrac12)a$); è di Bloch con $k = \pi/a$ (già in 1ª zona) e $u_k(x) = e^{-i\pi x/a}\cos(\pi x/a) = \tfrac12(1 + e^{-2i\pi x/a})$, periodica di passo $a$.
- **(b) $e^{3i\pi x/a}$:** rapporto $e^{3i\pi(x+a)/a}/e^{3i\pi x/a} = e^{3i\pi} = -1$, costante; è di Bloch con $k = 3\pi/a \equiv \pi/a$ nella 1ª zona (sottraendo $G = 2\pi/a$) e $u_k(x) = e^{-i\pi x/a}e^{3i\pi x/a} = e^{2i\pi x/a}$, periodica di passo $a$.
- **(c) $\cos(\pi x/2a)$:** con passo $a$, $\cos(\pi(x+a)/2a) = -\sin(\pi x/2a)$, il rapporto $-\tan(\pi x/2a)$ dipende da $x$ e diverge negli zeri del coseno, quindi **non** è di Bloch per passo $a$. Con passo $2a$, $\cos(\pi(x+2a)/2a) = -\cos(\pi x/2a)$, rapporto costante $-1 = e^{i\pi}$, quindi **è** di Bloch per passo $2a$ con $2ka = \pi \Rightarrow k = \pi/2a = 0{,}50\,\pi/a$ (bordo della 1ª zona $(-\pi/2a, \pi/2a]$) e $u_k(x) = e^{-i\pi x/2a}\cos(\pi x/2a) = \tfrac12(1 + e^{-i\pi x/a})$, periodica di passo $2a$.

### Le due cose che mi hanno aiutato di più (`bloch-test`)
1. La coppia di grafici $|\psi(x+a)/\psi(x)|$ + $\arg/\pi$ insieme al cerchio unitario e alle «3 celle sovrapposte» di $u_k$: si vede subito il legame tra «rapporto costante», «un solo punto sul cerchio» e «le 3 celle di $u_k$ combaciano».
2. Il controesempio $e^{i\pi x^2/a^2}$: avere $|\psi(x)|^2 \equiv 1$ piatto proprio accanto al cerchio unitario pieno di punti sparsi fa capire in modo definitivo perché la periodicità della densità non basta.

---

## 6. Risposta alla domanda 3 (cosa mi ha confuso) e elenco dei problemi per gravità

### Bloccante
1. **`bloch-test` — Esito di `(c) cos(πx/2a)` con «Passo a» (`Non è periodica a passo a, ma lo diventa con passo 2a`):**
   - *Cosa è successo:* selezionando `(c) cos(πx/2a)` con Passo $a$, il suggerimento accanto al pulsante `Attiva passo 2a` afferma che la funzione «non è periodica a passo $a$, ma lo diventa con passo $2a$».
   - *Perché è bloccante:* è fisicamente falso ($\cos(\pi x/2a)$ ha periodo $4a$; traslata di $2a$ cambia segno!) e contraddice frontalmente il punto chiave del capitolo («$\psi$ non è periodica», R6), inducendo lo studente a confondere «essere di Bloch» con «essere periodica».
   - *Cosa mi avrebbe aiutato:* scrivere «Non è di Bloch con passo $a$, ma lo diventa con passo $2a$:» [Attiva passo 2a].

### Importanti
2. **`bloch-test` — Scheda guida, «Cosa provare» (`Scegli e^{iqx} e porta q a 3π/a: … identico alla (b) (cambia solo la parte periodica u_k)`):**
   - *Cosa è successo:* ho seguito l'istruzione portando $q = 3{,}00\,\pi/a$ su `exp(iqx)` e l'ho confrontato con `(b) exp(3iπx/a)`. Ma le due funzioni sono matematicamente la **stessa** funzione e anche $u_k(x) = e^{2i\pi x/a}$ è identica, non diversa! Sono rimasto confuso cercando una differenza che non esiste.
   - *Cosa mi avrebbe aiutato:* scrivere che coincide in tutto con la `(b)` (stesso fasore, stesso $k$ ridotto e stessa $u_k = e^{2i\pi x/a}$), oppure confrontare $q = 3\pi/a$ con $q = \pi/a$ (o con la `(a)`), dove fasore e $k$ ridotto coincidono ma cambia davvero $u_k$.
3. **`bloch-momentum` — Formula viva e riga `resto max di p̂ψ: 0,982 Å⁻¹`:**
   - *Cosa è successo:* appena aperta la sezione (con strumento `p̂ψ` spento), la riga sotto la formula dice `resto max di p̂ψ: 0,982 Å⁻¹`. Mi ha confuso sia l'unità $\text{Å}^{-1}$ (senza indicare che il resto è diviso per $\hbar$, cosa visibile solo accendendo `p̂ψ`) sia il fatto che cambiando $m$ il valore cresce ($0{,}982 \to 3{,}399 \to 6{,}399\ \text{Å}^{-1}$) mentre la seconda formula viva scrive $\hat{p}\psi_k = \hbar k\psi_k + e^{ikx}(\hbar/i)u_k'$ senza $+mG$ e la guida non spiega perché il resto dipenda da $m$.
   - *Cosa mi avrebbe aiutato:* scrivere l'etichetta della riga come `resto max |p̂ψ − ħ(k+mG)ψ|/ħ` (o indicare `/ħ` già nella riga) e aggiungere una frase in «Come intervengono i parametri» sul fatto che il resto misura lo scarto da $\hbar(k+mG)\psi$ e quindi cambia con $m$.
4. **`bloch-momentum` — «Reticolo vuoto» in $k = \pi/a$, banda 1 (`v = −12,12 · 10⁵ m/s` senza nota degenere):**
   - *Cosa è successo:* in «Reticolo vuoto» ($V = 0$), portando $k$ a $1{,}00\,\pi/a$ su banda $1$, la velocità visualizzata è $-12{,}12 \cdot 10^5\ \text{m/s}$ ($q = k - G = -1{,}05\ \text{Å}^{-1}$), mentre appena a sinistra ($k < \pi/a$) la banda 1 sale con pendenza positiva; inoltre a differenza di $k = 0$ (bande 2 e 3) non è comparsa la nota sullo stato degenere. Uno studente che trascina $k$ fino al bordo vede un salto di segno improvviso senza spiegazione.
   - *Cosa mi avrebbe aiutato:* mostrare anche all'incrocio $k = \pm\pi/a$ (bande 1–2) la nota degenere che spiega l'incrocio dei due rami con velocità opposte $\pm 12{,}12 \cdot 10^5\ \text{m/s}$.

### Minori
5. **`bloch-test` — Formula viva, unità `Å⁻¹` senza dichiarare `a = 3 Å`:** sotto la formula `k ridotto (1ª zona)` compare `1,00 π/a (1,047 Å⁻¹)`, ma in nessuna parte visibile della sezione è indicato il valore di $a$ usato per la conversione. Indicare «(con $a = 3\ \text{Å}$)» eviterebbe il dubbio.
6. **`bloch-test` — Formula viva, riga di riduzione `k ≡ k − 2π/a`:** manca il fattore intero $n$ (o $m$): per $q = 4\pi/a$ bisogna sottrarre $2 \cdot (2\pi/a)$, non solo $2\pi/a$. Scrivere $k \equiv k - n\frac{2\pi}{a}$ (o $k - mG$) sarebbe più pulito.
7. **`bloch-test` — Guida «Come intervengono i parametri»:** la frase «compare il cursore $k$ (etichettato $q$ da $-4\pi/a$ a $4\pi/a$)» è inutilmente contorta; meglio chiamarlo direttamente «il cursore $q$».
8. **`bloch-test` — Legenda del canvas superiore:** a sinistra compare `-· ψ(x+a)` mentre in alto a destra compare `-- ψ(x+a)` (due simboli di tratteggio diversi per la stessa curva).
9. **`bloch-momentum` — Preset «Bordo di zona» e «Flesso» dopo «Reticolo vuoto»:** selezionandoli quando $V = 0$, ripristinano silenziosamente $V_G = -3{,}00\ \text{eV}$ e $V_{2G} = -1{,}50\ \text{eV}$ senza segnalarlo nel nome o in una nota; chi li clicca dopo «Reticolo vuoto» può chiedersi perché i gap si siano riaperti.
10. **`bloch-momentum` — Riquadro `Pesi |c_G|²`:** all'apertura le percentuali etichettate sommano a $99{,}5\%$ ($7{,}7\% + 90\% + 1{,}8\%$); si capisce dove sia lo $0{,}5\%$ solo leggendo il `.foot` («11 onde piane»). È un piccolo attrito, accettabile.
11. **`bloch-momentum` — Selettore Preset:** l'etichetta «Potenziale d'esempio (apertura)» va su tre righe nel controllo a tendina.

---

## 7. Verdetto Parte 1 (Studente)
- **`bloch-momentum`:** **da correggere** (i concetti principali passano bene, ma pesano i due problemi importanti: l'unità/dipendenza da $m$ di `resto max di p̂ψ` prima di accendere lo strumento e il comportamento non spiegato in $k = \pi/a$ su «Reticolo vuoto»).
- **`bloch-test`:** **da correggere** (ottima impostazione didattica, ma c'è un errore **bloccante** — «Non è periodica a passo $a$, ma lo diventa con passo $2a$» in `(c)` — e una contraddizione **importante** in «Cosa provare» su $e^{iqx}$ a $q = 3\pi/a$ rispetto alla `(b)`).

## 8. Dubbi e domande per la regia
- Per `bloch-test`, nella frase di «Cosa provare» su $e^{iqx}$ con $q = 3\pi/a$, si intendeva mostrare che coincide esattamente con `(b)` oppure confrontarla con `(a)` $\cos(\pi x/a)$ (stesso fasore $-1$ e stesso $k_{\mathrm{rid}} = \pi/a$, ma diversa $u_k$)?
