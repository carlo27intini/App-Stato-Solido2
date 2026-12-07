# Incarico 34 — Revisione di fine capitolo «Teorema di Bloch»

**Ruolo: revisore.** Sola lettura sul progetto. Come da `AGENTS.md`:
- scrivi solo i rapporti in `reviews/gemini/`;
- puoi mettere calcoli indipendenti in `crosscheck/bloch/`.

Non modifichi codice, test, `progetto.md`, `incarichi/` o `materiale/`. Non esegui gli script Python di `materiale/`: li leggi soltanto. Niente commit.

## Situazione
Gemini ha scritto le sezioni 32 (`bloch-momentum`) e 33 (`bloch-test`). Nessuno le ha ancora controllate: né la regia né i revisori. Le altre due sezioni del capitolo sono già state riviste:
- `bloch-form` e `bloch-ring` sono approvate per grafica e studente;
- i loro difetti minori sono in `reviews/bloch/minori-da-fare.md`;
- non hanno ancora avuto la revisione di fisica e di fedeltà al corso.

Fai tu tutta la revisione di fine capitolo, in cinque ruoli. Ciascun ruolo ha la sua descrizione in `.claude/agents/`: leggila e seguila per intero (criteri e forma del rapporto). La riga `tools:` in cima a quei file non ti riguarda: usa i tuoi strumenti equivalenti.

| Parte | Ruolo (`.claude/agents/`) | Sezioni | Rapporto |
|---|---|---|---|
| 1 | `studente.md` | `bloch-momentum`, `bloch-test` | `reviews/gemini/34-1-studente.md` |
| 2 | `critico-grafico.md` | `bloch-momentum`, `bloch-test` | `reviews/gemini/34-2-grafica.md` |
| 3 | verifica tecnica (sotto) | `bloch-momentum`, `bloch-test` | `reviews/gemini/34-3-verifica-tecnica.md` |
| 4 | `revisore-fisica.md` | tutte e quattro, più `physics/bloch.ts` | `reviews/gemini/34-4-fisica.md` |
| 5 | `fedelta-corso.md` | tutte e quattro | `reviews/gemini/34-5-fedelta-corso.md` |
| 6 | sintesi | tutto | `reviews/gemini/34-6-sintesi.md` |

**Ordine.** Fai la parte 1 per prima, prima di leggere il codice e i rapporti di Gemini: lo studente non li ha visti. Le altre parti nell'ordine che preferisci; la sintesi per ultima.

**Gravità** (come `AGENTS.md`):
- **bloccante**: fisica o numero sbagliati, contraddizione con la dispensa, errore in console, NaN o «Infinity» a schermo, test o build rotti, sezione inutilizzabile a una delle tre dimensioni;
- **importante**: testo sovrapposto o tagliato, scorrimento, un concetto della lista «Che cosa deve capire lo studente» che non passa, colore che contraddice «un colore = una grandezza»;
- **minore**: tutto il resto.

Distingui i difetti dalle preferenze personali. Non scrivere «sembra corretto»: o l'hai verificato, o scrivi che non l'hai fatto.

## Da leggere
1. `AGENTS.md`, `CLAUDE.md` e, in `progetto.md`, le parti «Notazione», «Design visivo», «Meccanismo delle formule vive» e «Capitolo 4 — Teorema di Bloch».
2. Le specifiche:
   - `incarichi/gemini-32-bloch-quasi-impulso.md`;
   - `incarichi/gemini-33-bloch-test.md`;
   - le regole comuni `incarichi/gemini-bloch-regole-sezioni.md`, comprese le due parti «Lezioni».
3. La dispensa `materiale/parte3/dispensa.tex`:
   - r. 524–896 (teorema di Bloch e periodicità nello spazio reciproco);
   - domande R6–R10, r. 2397–2406, e soluzioni, r. 2466–2469;
   - esercizio E4, r. 2449, e soluzione, r. 2484.

   Numeri di controllo in `materiale/parte3/verifica_bloch.py`: da leggere, non da eseguire.
4. Solo dopo la parte 1:
   - i rapporti di Gemini `reviews/gemini/32-bloch-quasi-impulso.md` e `33-bloch-test.md`;
   - per non ripetere difetti già noti, `reviews/bloch/minori-da-fare.md`.

## Come aprire l'app
La porta 5173 è libera. Prima di ogni comando:

```
export PATH="$PWD/.tools/node/bin:$PATH"
```

- Avvia il server con `npm run dev:web` (porta 5173) e apri `http://localhost:5173/`.
- Non usare `npx`: su questa macchina si blocca.
- A fine lavoro chiudi il server e non lasciare processi attivi.
- Se il browser chiede un permesso per l'indirizzo, chiedilo all'utente in chat: non consegnare senza aver guardato l'app.

Dimensioni: **1280×800, 1100×800 e 800×700**. A ogni dimensione guarda la sezione in tre stati:
- appena aperta;
- con tutti gli strumenti attivi;
- con i parametri agli estremi.

Guarda anche ogni preset e ogni candidata.

---

## Parte 1 — Studente (`bloch-momentum`, `bloch-test`)
- Usa ciascuna sezione come uno studente che ha letto la dispensa fino a r. 896 e non ha visto il codice.
- Segui la scheda guida, «Cosa provare» compreso, e scrivi che cosa hai capito con parole tue.
- Solo dopo confronta con i punti «Che cosa deve capire lo studente» degli incarichi 32 e 33. Per ogni punto: passa / passa in parte / non passa, e perché.
- **Domande su cui voglio una risposta esplicita:**
  1. Dopo `bloch-momentum`, sai dire perché ħk non è la quantità di moto? E perché ψ non cambia quando cambia m?
  2. Dopo `bloch-test`, sai risolvere da solo l'E4 (a), (b) e (c), compreso il caso con passo 2a?
  3. Che cosa ti ha confuso? Un termine non spiegato, un colore, una scritta, un numero che sembra contraddire un altro.

## Parte 2 — Grafica (`bloch-momentum`, `bloch-test`)
Segui `critico-grafico.md`. **Voglio un giudizio esplicito su:**
1. **Coerenza con `bloch-form` e `bloch-ring`**: stessi pannelli, stessi colori per le stesse grandezze, stesse note neutre, stessa impaginazione dei valori. Elenca ogni differenza.
2. **Etichette sui canvas**: sovrapposizioni, testi tagliati, scritte attraversate da curve, LaTeX grezzo (`\psi`, `^{`, `_`).
3. **Formula viva**: passando su ogni termine colorato, si accende la cosa giusta nella scena e nei cursori? Elenca i termini che non fanno nulla.
4. **Movimento**:
   - in `bloch-momentum`, durante la transizione di m, ψ deve restare ferma in ogni fotogramma;
   - con `prefers-reduced-motion: reduce` attivo, le transizioni devono sparire. Se il tuo browser non lo emula, scrivilo tra le cose non verificate.
5. **Misure**: nessuno scorrimento a 1280×800 e 1100×800; ogni vista alta almeno 240 px a 1100×800.
6. **Scelte di Gemini fuori dall'incarico**: dimmi se aiutano o confondono.
   - `bloch-momentum`:
     - il preset in più «Potenziale d'esempio (apertura)»;
     - «Bordo di zona» e «Flesso» che rimettono il potenziale se V = 0: lo studente se ne accorge?
     - il clic su una barra dei pesi che imposta m.
   - `bloch-test`:
     - |ψ|² disegnata al posto di u_k quando la funzione non è di Bloch;
     - le etichette «exp(…)» nel menu delle candidate.

## Parte 3 — Verifica tecnica (`bloch-momentum`, `bloch-test`)
1. **Comandi**: `npm run typecheck`, `npm test -- --maxWorkers=2` e `npm run build` (circa 90 s). Riporta l'esito e il numero di test.
   - Gemini dichiara 574 test verdi.
   - Con i worker predefiniti il test `pseudoCore1d` a volte va in timeout: è un problema noto, per questo `--maxWorkers=2`.
2. **Permessi**:
   - confronta i file elencati nei rapporti 32 e 33 con `git status`;
   - segnala ogni file fuori da questi: `sections/bloch-momentum/`, `sections/bloch-test/`, le loro due righe in `sections/bloch.ts`, `physics/bloch.ts` e `physics/bloch.test.ts`.
   - Nota: anche le modifiche degli incarichi 30b–31c non sono ancora in un commit. Attribuisci un file a 32 o 33 solo se il contenuto lo mostra.
3. **Console**: apri le quattro sezioni del capitolo una dopo l'altra, partendo dalla schermata iniziale. Servono zero errori in console e zero `.katex-error`.
4. **Numeri a schermo**: una tabella con valore atteso, valore visto e OK / non OK, per tutti i numeri delle sezioni «Numeri da controllare a schermo» degli incarichi 32 e 33. In più, questi controlli:
   - **`bloch-momentum`**:
     - «Reticolo vuoto» (V_G = V_2G = 0): v = ±ħq/m₀, con velocità opposte nelle due bande che si incrociano e la nota degenere, in tre incroci:
       - k = π/a, bande 1 e 2;
       - k = 0, bande 2 e 3;
       - k = π/a, bande 3 e 4, se la banda 4 è raggiungibile.

       Gemini calcola v con Σ|c_G|²(k+G): se il calcolo agli incroci desse una combinazione di due onde, v verrebbe 0 o un valore intermedio. Questo è il punto da controllare.
     - Con il potenziale d'apertura: v in un k interno, confrontata con la pendenza della banda letta da due valori di E vicini.
     - La freccia mG lunga m·2π/a per m = ±1 e ±2.
     - Le barre dei pesi uguali per ogni m.
   - **`bloch-test`**:
     - nessun NaN o «Infinity» in nessuna candidata, con passo a e con passo 2a, e per q agli estremi del cursore;
     - con passo 2a, per (a) e (b) il k ridotto vale 0, perché il rapporto è 1;
     - il suggerimento «prova il passo 2a» compare solo per (c), non per e^{iπx²/a²};
     - sin(2πx/a) è dichiarata di Bloch, anche se i suoi zeri rendono il rapporto non definito in alcuni punti.

## Parte 4 — Fisica (tutte e quattro le sezioni e `physics/bloch.ts`)
Segui `revisore-fisica.md`. Puoi rifare i calcoli in modo indipendente in `crosscheck/bloch/`, per esempio con uno script Node tuo, senza importare il codice dell'app. **Voglio un giudizio esplicito su:**
1. Ogni funzione pubblica di `physics/bloch.ts` ha un test con un numero preso dalla dispensa o da un limite analitico (regola di `CLAUDE.md`)? Elenca le funzioni senza test.
2. **`blochVelocity1D`** (formula di Hellmann–Feynman, (ħ/m₀)Σ_G|c_G|²(k+G)):
   - è uguale a (1/ħ)dE/dk lontano dalle degenerazioni?
   - che cosa fa agli incroci con V = 0 e vicino a essi, per V_G piccolo ma non nullo?
   - la costante ħ/m₀ viene dal file unico delle costanti?
3. **`blochRatioCurve1D`, `blochPeriodicPart1D`, `blochRatioTest1D`**:
   - con quale tolleranza decidono «costante»?
   - come trattano i punti in cui ψ(x) = 0, quelli in cui ψ(x+a) = 0, e quelli in cui si annullano tutte e due?
   - può succedere che una funzione venga dichiarata di Bloch guardando un solo x?
4. **u_{k+mG} = e^{−imGx}u_k** e il resto di p̂ψ:
   - segni e unità (Å⁻¹);
   - con V = 0 il resto si annulla per un solo m.
5. **`bloch-form` e `bloch-ring`**:
   - la convenzione di fase (`realGaugePhase1D`) e la normalizzazione di ψ;
   - i k permessi 2πs/Na e la loro riduzione alla prima zona;
   - le note sugli stati degeneri. Quella di `bloch-form` è già segnata come errata in `minori-da-fare.md`: confermalo o smentiscilo.
6. **Separazione dei livelli**: `physics/` non importa nulla da `viz/`, `ui/` o `sections/`; le unità sono Å ed eV.

## Parte 5 — Fedeltà al corso (tutte e quattro le sezioni)
Segui `fedelta-corso.md`. **Voglio un giudizio esplicito su:**
1. **Notazione** come nella tabella di `progetto.md`:
   - E, non ε;
   - G, non K;
   - m₀;
   - ψ_k e u_k.
2. **Frasi vietate**: «ψ periodica»; «impulso» o «quantità di moto» detti di ħk.
3. **Citazioni di righe** nelle schede guida e nei «Dettagli formali»: corrispondono a ciò che dice la dispensa in quelle righe?
4. **Note sulle slide**: il segno della slide 14, il fattore e^{−iGx} della slide 17 e la nota sulla slide 25 sono riportati come nella dispensa?
5. **Soluzioni**: quelle di E4 e R6 sono fedeli alla dispensa, senza aggiunte presentate come del corso?
6. **Contenuti dell'app**: ciò che non è nella dispensa (la candidata e^{iπx²/a²}, la lettura di |c_G|² come probabilità, i preset in più) è dichiarato nel `.foot` come esempio dell'app?

## Parte 6 — Sintesi
Il file `reviews/gemini/34-6-sintesi.md`, al massimo due pagine, serve alla regia per scrivere l'incarico finale di correzione. Contenuto:
1. **Verdetto per sezione**: approvata / approvata con correzioni / da rifare in parte.
2. **Elenco unico dei problemi**, senza doppioni fra le parti, in ordine di gravità. Per ciascuno:
   - un numero;
   - la sezione;
   - il file e, se la conosci, la riga;
   - la gravità;
   - che cosa si vede e come riprodurlo;
   - la correzione proposta, a parole e senza codice;
   - la parte che l'ha trovato.
3. **A parte, i problemi nei file comuni** (`ui/`, `viz/`, `home/`, `strings.ts`): per correggerli serve un permesso esplicito.
4. **`reviews/bloch/minori-da-fare.md`**, voce per voce: ancora presente / risolta / non verificabile.
5. Le cose non verificate, con il motivo.

## Consegna
I sei file indicati sopra. Server chiuso, nessun processo attivo, nessun file modificato fuori da `reviews/gemini/` e `crosscheck/bloch/`.
