# Incarico Gemini 31b — Correzioni ad «Anello di N atomi e k permessi» (`bloch-ring`)

**Ruolo: autore di sezione.** Si esegue dopo l'incarico 31 e prima del 32. Correggi i problemi che i revisori hanno trovato nella sezione consegnata. Valgono le regole comuni in `incarichi/gemini-bloch-regole-sezioni.md`.

**Da leggere prima:**
- `reviews/bloch/bloch-ring-critico-grafico.md` e `reviews/bloch/bloch-ring-studente.md`, i due rapporti;
- il tuo rapporto `reviews/gemini/31-bloch-anello.md`;
- dispensa `materiale/parte3/dispensa.tex`, r. 638–647 e 707–766, e la figura `materiale/parte3/figs/anello.tex`.

**Permessi:** scrivi solo in `src/renderer/src/sections/bloch-ring/`. Nessun file comune: `ui/`, `viz/` e `physics/` no. Se un punto richiede un file comune, scrivilo nel rapporto e vai avanti.

La regia ha già verificato:
- typecheck, test (556) e build passano;
- i numeri dell'incarico 31 a schermo sono giusti;
- la pagina non scorre alle tre dimensioni e la console è pulita.

Non rompere ciò che funziona:
- il clic sui punti della vista «k permessi» che sceglie s e banda;
- la giunzione aperta di «k qualunque»;
- le righe di nota ad altezza fissa;
- la continuità della fase al variare di N.

---

## A. Problemi gravi

### 1. Etichetta dell'asse k tagliata e sovrapposta
- **Che cosa succede.** A 800×700 «k (Å⁻¹)» è tagliata dal bordo inferiore del riquadro. A 1100 e a 1280 l'esponente tocca «2π/a».
- **Inoltre:** le tacche sono in π/a, ma l'etichetta dice Å⁻¹ (studente, minore 14).
- **Correzione:**
  - scrivi l'etichetta come «k (π/a)», coerente con le tacche;
  - mettila dove c'è spazio garantito, per esempio a destra dell'asse alla stessa altezza delle tacche, oppure riserva il margine in `buildFrames`;
  - metti una tacca anche sotto «2π/a».
- **Controllo:** nessuna scritta dell'asse tocca un'altra o il bordo, alle tre dimensioni e con N da 2 a 32.

### 2. Freccia di ripiegamento sopra la quota Δk
- **Che cosa succede.**
  - Con N = 8 e s = 6 o 7 l'arco tratteggiato passa sopra «Δk = 2π/(Na)»; con s = 5 la sfiora.
  - La scritta «1,25π/a ↦ −0,75π/a» galleggia circa 80 px sopra la freccia, staccata.
- **Correzione:**
  - la quota Δk va dove l'arco non passa mai (per esempio sotto l'asse, o fra due punti dal lato opposto al ripiegamento);
  - le scritte vanno disegnate dopo le curve e gli archi, con il fondo;
  - la scritta del ripiegamento va accanto all'arco, vicino al suo vertice.
- **Due cerchi vuoti diversi.** Il k fuori zona non deve sembrare il cerchio vuoto di −π/a, che vuol dire «stesso stato di π/a, non contato».
  - Per il k fuori zona usa un segno diverso, per esempio un cerchio tratteggiato.
  - Oppure aggiungi una legenda di una riga.
- **Controllo:** per N = 8 e s = 5, 6, 7, in banda 1 e in banda 2, alle tre dimensioni, nessuna sovrapposizione. Prova anche N = 32, s = 17 e s = 31.

### 3. Il ripiegamento e le onde: perché 3 lobi e non 5
- **Che cosa succede.** Con N = 8 e s = 5 i valori dicono «k = 1,25 π/a», ma l'onda sull'anello ha 3 lobi in banda 1 e 5 lobi in banda 2. Nessun testo lo spiega, e lo studente rischia di credere che e^{i1,25πx/a} ed e^{−i0,75πx/a} siano la stessa onda.
- **La fisica.** La regia ha verificato che la scena è giusta.
  - k = 1,25 π/a e k = −0,75 π/a differiscono di G = 2π/a: danno lo stesso C = e^{ika}, quindi lo stesso stato. L'etichetta k è definita a meno di G.
  - Le due onde piane coincidono **solo sugli atomi**: per questo le frecce non cambiano. La differenza e^{iGx} è periodica e finisce in u_k.
  - Quante oscillazioni ha ψ lo decide la banda.
    - In banda 1 domina e^{−i0,75πx/a}: 3 lobi su 8a.
    - In banda 2 domina e^{i1,25πx/a}: 5 lobi.
- **Che cosa aggiungere.**
  - **Nella riga di nota sotto l'anello**, quando s > N/2 (e solo in modalità s), una frase breve. Per esempio: «k e k − G danno lo stesso C: è lo stesso stato. Le frecce non cambiano; quante oscillazioni ha l'onda lo decide la banda.» Deve stare in una riga a 1100×800. Se non ci sta, accorciala, ma non togliere «stesso stato» e «lo decide la banda».
  - **In «Cosa provare»**, sostituisci la seconda metà del terzo esperimento con: «Con N = 8 e s = 5 passa dalla banda 1 alla 2: le frecce restano uguali, l'onda passa da 3 a 5 lobi. Il k ridotto, −0,75 π/a, è lo stesso; cambia u_k.»
  - **In «Come intervengono i parametri»**, nella frase su s, spiega perché −π/a e π/a sono lo stesso stato e si contano una volta: differiscono di G e danno lo stesso C = −1. Aggiungi: «con N dispari nessun k permesso cade sul bordo di zona».
  - Il numero di lobi non va scritto come regola generale, perché dipende da V_G. Basta l'esempio.
- La sezione «quasi-impulso, k + G» (incarico 32) tratterà a fondo k + G: qui serve solo che la scena non porti a un'idea sbagliata.

---

## B. Correzioni minori da fare ora

### 4. Anello più grande e leggibile
- **Raggio.** L'anello occupa circa 120 px su un riquadro di 540×255 a 1100×800. Porta il raggio esterno (anello + ampiezza dell'onda + frecce + etichette) vicino al massimo che il riquadro consente: almeno l'85 % della metà dell'altezza disponibile, con N = 8.
  - Il raggio può ancora cambiare con N, come chiedeva l'incarico 31, ma fra circa 0,8 e 1 del massimo.
- **Frecce di fase:**
  - lunghe almeno 16 px con N = 8 a 1100×800;
  - almeno 10 px con N = 32, con la punta visibile;
  - a N = 32 non devono fondersi in una corona: se serve, accorcia l'ampiezza dell'onda o sposta le frecce all'interno del cerchio.
- **Atomi:** almeno 4 px di raggio, non coperti dalla base delle frecce.
- **La «a» sull'anello:** non deve toccare la cresta dell'onda (s = 4, N = 32).
  - Mettila fuori dal massimo dell'onda.
  - Oppure usa il posizionamento libero con il fondo, come per le altre etichette.
- **Guida.** Oggi dice «l'anello si allarga». Scrivi invece che l'anello non è in scala: con N grande gli atomi si avvicinano a schermo, ma a resta lo stesso.

### 5. Colori: un colore = una grandezza
- **Il colore di V_G non va usato per altro.**
  - Oggi la giunzione aperta, la parola «giunzione», la nota «e^{ikNa} ≠ 1» e il k non ammesso sull'asse e sulla banda usano il corallo di V_G (`RingView.tsx:74`, `AllowedKPlot.tsx:87`).
  - Per gli avvisi usa i neutri di `TOKENS`, per esempio `TOKENS.text` per il segno e `TOKENS.textSoft` per la nota, e distingui con la forma: un segno di salto o una crocetta per il k non ammesso, il simbolo ≠ nel testo.
  - La giunzione deve restare evidente quanto oggi.
- **Arco «x + Na ≡ x».** Oggi è nel colore di ψ ed è l'unico oggetto rosa dell'anello. Mettilo in un neutro, `TOKENS.muted`.
  - Non deve accendersi passando su ψ.
  - Passando su a può accendersi, perché L = Na.

### 6. «Fai il giro» leggibile anche da fermo
- **Che cosa succede.**
  - Con `prefers-reduced-motion` si vede solo lo stato finale: C, C², … non compaiono mai.
  - Nello stato finale l'arco giallo di 3 px copre la circonferenza e le frecce.
- **Correzione:**
  - Nello stato finale del giro, sempre e non solo con il movimento ridotto, scrivi accanto a ogni freccia la potenza C^j, per N ≤ 12. Per N > 12 scrivi solo C, C², C^{N−1} e C^N = 1.
  - Le scritte restano finché non cambia un parametro o non si spegne lo strumento.
  - L'arco del giro va disegnato sotto le frecce, più sottile o più trasparente, così la freccia dell'atomo 0 tornata al suo posto si vede.
- **In «Come leggere la scena»** aggiungi che la freccia sull'atomo j è C^j = e^{ikja}. Così chi non vede l'animazione può ricostruire i passi.

### 7. Colonna destra e formula viva
- **Valori.**
  - A 1100×800 e a 1280×800 ogni valore sta su una riga.
  - A 800×700 al più su due.
  - Per esempio, scrivi «k = 1,25 π/a (1,309 Å⁻¹)» invece di due uguaglianze in fila.
  - La riga «(ripiegato da k > π/a)» non deve aggiungere una riga solo per s > N/2. Tienila sempre riservata, oppure spostala nella riga di nota del punto 3: passando da s = 4 a s = 5 la guida non deve scendere.
- **Formula delle definizioni.** Spezzala in modo voluto: «ψ(x+a) = C ψ(x), C^N = 1» e sotto «⇒ C = e^{i2πs/N}». Così «C =» non resta a fine riga (oggi va a capo già a 1100×800).
- **Δk.** In «Δk = 2π/(Na) = 2π/L» usa frazioni leggibili (`\dfrac`, oppure 2π/(Na) in riga), non quelle piccole del testo in riga.

### 8. I due strumenti insieme con k non ammesso
In cima all'anello si accavallano in circa 25 px:
- il cerchio del giro;
- il tratteggio;
- due punti;
- la freccia sfasata;
- «giunzione»;
- la freccia dell'atomo 0.

Il salto quasi non si legge.
- Con tutti e due gli strumenti attivi, la giunzione e la sua etichetta vanno disegnate per ultime.
- L'etichetta «giunzione» va spostata fuori dall'anello, con una linea di richiamo se serve.

### 9. Stati degeneri: dirlo a schermo (regola comune)
Le regole comuni chiedono di dirlo quando lo stato non è unico. Con V_G = 0 e s = 4 (k = π/a) le bande 1 e 2 hanno la stessa energia, 4,18 eV; la scena mostra un'onda stazionaria senza dire niente.
- **Quando mostrarla.** Mostra una nota nella riga fissa sotto l'anello quando l'energia della banda mostrata dista meno di 1 meV da quella di una banda vicina. Confronta le energie, non V_G = 0: vale anche per k = 0 in banda 2, degenere con la banda 3.
- **Testo** (esatto su ciò che si vede): «V = 0: a questo k due bande hanno la stessa energia; lo stato non è unico e la scena ne mostra uno dei possibili.»
- **Precedenza** delle note nella riga: stato non ammesso, poi stato degenere, poi ripiegamento (punto 3), poi il testo di base.
- **Dettagli formali.** Nel paragrafo dei limiti ricorda che le dimostrazioni semplici valgono per stati non degeneri.

### 10. Guida: testi
- **«Come leggere la scena»:**
  - introduci j: «l'atomo j, in x = ja, con j = 0, 1, …, N−1»;
  - spiega che la freccia è il numero complesso e^{ikja} disegnato nel piano: verso destra fase 0, verso l'alto fase π/2. Così non si legge come una direzione nello spazio;
  - dai una legenda al cerchio grigio sotto l'onda: è lo zero di Re ψ. Aggiungi una riga nella legenda della scena.
- **Born–von Karman** (Dettagli formali): dopo «rendendo reali i coefficienti x_i» aggiungi il caso 1D della sezione, «in una dimensione è proprio k = 2πs/(Na), cioè x = s/N».
- **Refusi:**
  - «i N valori» → «gli N valori»;
  - «conteggio ( N atomi» → «conteggio (N atomi»;
  - controlla tutte le parentesi seguite da una formula.
- **A capo:**
  - «(» resta a fine riga in «per s = 1 (» e in «torna dov'era (»;
  - «(r. 762–» è spezzato;
  - nei Dettagli formali alcune formule vanno a capo dopo «+».

  Usa spazi non separabili (` `) fra «(» e la formula e dentro i rimandi di riga, oppure riformula le frasi.

---

## Da non fare
- Non cambiare l'estensione dell'asse k fino a 2π/a: resta com'è.
- Il passaggio del mouse su C, k, s e Δk accende tutti e quattro insieme. È un limite del meccanismo comune `data-q`, già in lista per fine capitolo: lascialo.
- Non aggiungere segni sulla traccia del cursore di «k qualunque».

## Numeri da controllare a schermo (a = 3 Å, V_G = −1 eV)
- **N = 8, s = 1:**
  - Δk = 0,262 Å⁻¹ = 0,25 π/a;
  - C = 0,71 + 0,71i;
  - E = 0,13 eV;
  - «8 livelli, 16 posti».
- **N = 8, s = 4:** C = −1; E = 3,15 eV in banda 1.
- **N = 8, s = 5:**
  - k ridotto −0,75 π/a;
  - E = 2,09 eV in banda 1;
  - 3 lobi in banda 1 e 5 lobi in banda 2, con le frecce identiche;
  - la nota del punto 3 visibile.
- **V_G = 0, N = 8, s = 4:** E = 4,18 eV in banda 1 e in banda 2, nota degenere visibile.
- **«k qualunque» a −0,38 π/a:** C = 0,37 − 0,93i; E = 0,46 eV; giunzione aperta, in un colore neutro.
- **«Fai il giro», N = 8, s = 1, stato finale:** C, C², …, C⁸ = 1 accanto alle frecce.

## Verifica dell'autore
Come nelle regole comuni:
- typecheck, test e build;
- browser a 1280×800, 1100×800 e 800×700, senza scorrimento e con le viste ≥ 240 px da 1100×800;
- console pulita;
- prova anche senza `prefers-reduced-motion`.

Per ogni punto da 1 a 10 scrivi nel rapporto: fatto / non fatto / fatto in parte, con il file e una misura o un numero letto a schermo. Per il punto 4 riporta il raggio dell'anello e la lunghezza delle frecce in px, a 1100×800, con N = 8 e N = 32.

## Rapporto
`reviews/gemini/31b-bloch-anello-correzioni.md`, con la struttura di `AGENTS.md`.
