# Parte 5 — Fedeltà al corso (tutte e quattro le sezioni del capitolo Bloch)

## 1. Cosa ho fatto
Ho confrontato formule (`formulas.ts`), stringhe d'interfaccia, valori, schede guida, «Dettagli formali» e note `.foot` (`strings.ts`) di tutte e quattro le sezioni del capitolo «Teorema di Bloch» (`bloch-form`, `bloch-ring`, `bloch-momentum`, `bloch-test`) con la tabella «Notazione» di `progetto.md` e con la dispensa `materiale/parte3/dispensa.tex` (r. 146–186, r. 524–896, domande R6–R10 r. 2397–2406 e soluzioni r. 2466–2469, esercizio E4 r. 2449 e soluzione r. 2484), secondo `.claude/agents/fedelta-corso.md`.

## 2. Cosa ho verificato davvero
- Ricerca sistematica via `grep` e lettura integrale di `strings.ts` e `formulas.ts` nelle 4 sezioni su simboli (`E`/`ε`, `G`/`K`, `m₀`/`m`, `ψ_k`, `u_k`), frasi vietate («ψ periodica», «impulso»/«quantità di moto» per $\hbar k$), citazioni di righe della dispensa, note sulle slide (5, 14, 17, 25), soluzioni di E4 e R6, e dichiarazioni `.foot` sui contenuti aggiunti dall'app.

## 3. Cosa non ho potuto verificare
- Eventuali altri testi fuori dal capitolo Bloch (fuori ambito dell'incarico).

---

## 4. Giudizi espliciti richiesti dall'incarico 34

### 4.1 Notazione (`progetto.md` «Notazione»)
- **$E$, mai $\varepsilon$:** **OK** su tutte e quattro le sezioni (0 occorrenze di `ε` o `\varepsilon`).
- **$G$, mai $K$:** **OK** su tutte e quattro le sezioni. L'unica comparsa di `K` è nella citazione esplicita del margine della slide 25 in `bloch-momentum/strings.ts:161` («`ψ_{k+K}(r+R) = ψ_k(r+R)`… le slide usano $K$ al posto di $G$»), che riprende fedelmente `dispensa.tex` r. 893–896.
- **$m_0$:** **OK** su tutte e quattro le sezioni (`m_0` / `m₀` sempre con pedice zero, anche dove `dispensa.tex` r. 674 aveva un `m` nudo nell'equazione per $u_k$).
- **$\psi_k$ e $u_k$:** **OK** e coerenti in tutte e quattro le sezioni (con $\psi_{nk}, u_{nk}$ dove è presente l'indice di banda).

### 4.2 Frasi vietate
- **«$\psi$ periodica»:**
  - **VIOLAZIONE BLOCCANTE in `bloch-test/strings.ts:107`:** `suggest2aText: 'Non è periodica a passo a, ma lo diventa con passo 2a:'` riferito a $\psi(x) = \cos(\pi x/2a)$. È falso ($\cos(\pi x/2a)$ ha periodo $4a$, non $2a$: con passo $2a$ diventa *di Bloch*, non *periodica*) e contraddice R6 e `dispensa.tex` r. 569–572.
  - **ATTENZIONE (importante) in `bloch-form/strings.ts:112`:** l'etichetta nei Valori è `repetition: 'periodicità di ψ'` (accanto a `ψ si ripete dopo 8 celle`). Anche se si riferisce alla ripetizione su $q$ celle quando $ka/2\pi = p/q$, usare la parola «periodicità di $\psi$» rischia di indebolire il messaggio centrale «la funzione d'onda non è periodica» (r. 569–572); «ripetizione di $\psi$» sarebbe molto più fedele.
  - Nelle altre occorrenze di `bloch-form`, `bloch-ring`, `bloch-momentum` e `bloch-test`, «periodica» è riferito correttamente a $u_k$, $|\psi|^2$, $V(x)$, o alle condizioni al contorno.
- **«impulso» o «quantità di moto» detti di $\hbar k$:** **OK** su tutte e quattro le sezioni. $\hbar k$ è sempre chiamato «quasi-impulso» (o «impulso cristallino», come in `dispensa.tex` r. 666), e ogni volta che compare «quantità di moto» o «impulso» è per negarlo («non la quantità di moto dell'elettrone», «si comporta come un impulso nelle equazioni del moto con i campi esterni, ma $\hat{p}\psi_k \neq \hbar k\psi_k$», fedele a r. 665–669).

### 4.3 Citazioni di righe della dispensa
Verificate tutte le citazioni di righe presenti nelle guide e nei «Dettagli formali» contro `materiale/parte3/dispensa.tex`:

| Sezione e file | Citazione nell'app | Verifica in `dispensa.tex` | Esito |
|---|---|---|---|
| `bloch-ring/strings.ts:121` | r. 711–730 (anello di Kittel) | `\begin{dimostrazione}[con l'anello di N atomi (Kittel)]`: r. 711–730 | **OK** |
| `bloch-ring/strings.ts:128` | r. 739–760 (Alonso–Finn e slide 14) | Dimostrazione + osservazione refuso slide 14: r. 739–760 | **OK** |
| `bloch-ring/strings.ts:135` | r. 762–765 (limiti dimostrazioni semplici) | Osservazione limiti: r. 762–766 | **OK** |
| `bloch-ring/strings.ts:141` | r. 634–635, 646, 688 (BvK e $2N$ posti) | Born–von Karman r. 634–635; $2N$ posti r. 646 e 688 | **OK** |
| `bloch-ring/strings.ts:144` | r. 146–186 («Il punto di vista del chimico») | `\subsection{N atomi: dalla molecola alla banda}`: r. 146–185 | **OK** |
| `bloch-momentum/strings.ts:150` | r. 794–811 ($\psi_{k+G} = \psi_k, E_{k+G} = E_k$) | Dimostrazione: r. 794–811 | **OK** |
| `bloch-momentum/strings.ts:154` | r. 813–816 (slide 17) | Osservazione imprecisione slide 17: r. 813–816 | **OK** |
| `bloch-momentum/strings.ts:158, 161` | r. 883–896 (condizione di Bloch + slide 25) | Dimostrazione A-M + osservazione slide 25: r. 883–896 | **OK** |
| `bloch-momentum/strings.ts:165` | r. 653–669, 787–790 (quasi-impulso, onde piane) | Quasi-impulso r. 653–669; osservazione onde piane r. 787–790 | **OK** |
| `bloch-momentum/strings.ts:172` | r. 671–690, 700–705 ($H_k u_k$, indice $n$, reticolo perfetto) | Eq. $u_k$ e indice $n$ r. 671–690; reticolo perfetto r. 700–705 | **OK** |
| `bloch-test/strings.ts:157` | r. 2449 e 2484 (E4) | Testo E4 r. 2449; soluzione E4 r. 2484 | **OK** |
| `bloch-test/strings.ts:166` | r. 2397–2398, 2466–2467 (R6) e r. 569–572 | R6 r. 2397–2398, sol. r. 2466–2467; osservazione r. 569–572 | **OK** |
| `bloch-test/strings.ts:173` | r. 762–765 (limiti dimostrazioni semplici) | Osservazione limiti: r. 762–766 | **OK** |

### 4.4 Note sulle slide
- **Slide 14** (`bloch-ring/strings.ts:131` vs `dispensa.tex` r. 753–760): **OK**, fedele (riporta l'errore di segno $\exp(-ikx)\exp(ika) = e^{-ik(x-a)}$, la necessità di $e^{+ikx}$ e il legame con la convenzione $\psi(x) = e^{ika}\psi(x+a)$).
- **Slide 17** (`bloch-momentum/strings.ts:154` vs `dispensa.tex` r. 813–816): **OK**, fedele (fase non «arbitraria», ma $e^{-i\mathbf{G}\cdot\mathbf{r}}$ periodico con stesso modulo $|u_k|$).
- **Slide 25** (`bloch-momentum/strings.ts:161` vs `dispensa.tex` r. 893–896): **OK**, fedele (marginale «$\psi_{k+K}(r+R) = \psi_k(r+R)$» letto come «soddisfano la stessa condizione (8.6)»; solo dettaglio tipografico minore: mancano i grassetti vettoriali nella seconda parte della citazione).
- *(Bonus)* **Slide 5** (`bloch-form/strings.ts:175` vs `dispensa.tex` r. 574–576): **OK**, fedele.

### 4.5 Soluzioni di E4 e R6
- **R6** (`bloch-test/strings.ts:168–169` vs `dispensa.tex` r. 2397–2398, 2466–2467): **OK**, del tutto fedele.
- **E4** (`bloch-test/strings.ts:159–162` vs `dispensa.tex` r. 2484): **OK** sui tre punti `(a)`, `(b)`, `(c)`. Sul punto `(c)` aggiunge lo svolgimento esplicito per il passo $2a$ (`cos(π(x+2a)/2a) = -cos(πx/2a): sì, k = π/2a = 0,50 π/a, sul bordo della zona del reticolo di passo 2a`), corretto matematicamente e coerente con la parentesi della dispensa «(lo sarebbe per il passo $2a$)».
- **Errore di coerenza in «Cosa provare» (`bloch-test/strings.ts:152`):** su $e^{iqx}$ portato a $q = 3\pi/a$ scrive «identico alla (b) (cambia solo la parte periodica $u_k$)», ma $e^{iqx}|_{q=3\pi/a} = e^{3i\pi x/a}$ *è* la `(b)` e ha la **stessa** $u_k = e^{2i\pi x/a}$ (dispensa r. 2484).

### 4.6 Contenuti dell'app dichiarati nel `.foot`
- `bloch-form/strings.ts:179`: dichiara che il potenziale a coseno è un esempio dell'app (la figura della dispensa usa buche più strette). **OK.**
- `bloch-ring/strings.ts:148`: dichiara il potenziale a coseno a 11 onde piane. **OK.**
- `bloch-test/strings.ts:187`: dichiara che `sin(2πx/a)` e `e^{0,3iπx/a}(1+e^{2iπx/a})` vengono dallo script di verifica del corso, mentre $e^{iqx}$ e $e^{i\pi x^2/a^2}$ sono esempi dell'app. **OK.**
- `bloch-momentum/strings.ts:187`: dichiara correttamente che il riquadro dei pesi $|c_G|^2$ viene dall'equazione centrale e che la lettura come probabilità dei valori $\hbar(k+G)$ dell'impulso non è nella dispensa, ma **non menziona** che i preset «Potenziale d'esempio (apertura)», «Bordo di zona» e «Flesso» sul potenziale a coseno ($V_G = -3, V_{2G} = -1{,}5\ \text{eV}$) sono esempi scelti dall'app (minore).

---

## 5. Problemi trovati in ordine di gravità

### Bloccanti
1. **`bloch-test` — Frase «Non è periodica a passo a, ma lo diventa con passo 2a» (`src/renderer/src/sections/bloch-test/strings.ts:107`):**
   - *Cosa differisce:* afferma che $\psi(x) = \cos(\pi x/2a)$ «diventa periodica con passo $2a$», in contrasto diretto con la dispensa.
   - *Riferimento dispensa:* r. 569–572 («la funzione d'onda non è periodica»), R6 r. 2397–2398 e 2466–2467, E4(c) r. 2484 («lo sarebbe [di Bloch] per il passo $2a$»).
   - *Correzione proposta:* sostituire con `'Non è di Bloch con passo a, ma lo diventa con passo 2a:'`.

### Importanti
2. **`bloch-test` — «Cosa provare» su $e^{iqx}$ con $q = 3\pi/a$ (`src/renderer/src/sections/bloch-test/strings.ts:152`):**
   - *Cosa differisce:* afferma che per $q = 3\pi/a$ «cambia solo la parte periodica $u_k$» rispetto alla `(b)` $e^{3i\pi x/a}$, mentre sono la stessa funzione con la stessa $u_k = e^{2i\pi x/a}$.
   - *Riferimento dispensa:* E4(b) r. 2484 ($u = e^{2i\pi x/a}$).
   - *Correzione proposta:* scrivere che coincide con la `(b)` (stesso fasore, stesso $k$ ridotto e stessa $u_k = e^{2i\pi x/a}$), oppure confrontare con la `(a)` $\cos(\pi x/a)$ (stesso fasore $-1$ e stesso $k_{\mathrm{rid}} = \pi/a$, ma diversa $u_k$).
3. **`bloch-form` — Etichetta «periodicità di ψ» nei Valori (`src/renderer/src/sections/bloch-form/strings.ts:112`):**
   - *Cosa differisce:* usa la locuzione «periodicità di $\psi$» accanto a «$\psi$ si ripete dopo $q$ celle», che rischia di suggerire che $\psi$ sia periodica del reticolo.
   - *Riferimento dispensa:* r. 566 («$\psi_k$ si ripete dopo 8 celle») e r. 569–572 («la funzione d'onda non è periodica»).
   - *Correzione proposta:* rinominare la voce in `'ripetizione di ψ'`.

### Minori
4. **`bloch-momentum` — `.foot` non dichiara i preset sul potenziale d'esempio come esempi dell'app (`src/renderer/src/sections/bloch-momentum/strings.ts:187`):** aggiungere una breve frase che dichiari che anche il potenziale a coseno dei preset «Potenziale d'esempio», «Bordo di zona» e «Flesso» è un esempio dell'app.
5. **`bloch-momentum` — Doppio uso di $n$ (intero in $G = 2\pi n/a$ a r. 135 e indice di banda a r. 136–141) nella stessa scheda (`strings.ts:135–141`):** usare $m$ (già presente nella sezione) o precisare «intero $n$» a r. 135 per evitare ambiguità con l'indice di banda $n$.
6. **`bloch-momentum` — Grassetto vettoriale incoerente nell'equazione per $u_k$ (`strings.ts:174`) e nella nota sulla slide 25 (`strings.ts:161`):** uniformare $H_{\mathbf{k}}u_{\mathbf{k}}(\mathbf{r}) \dots = E_{\mathbf{k}}u_{\mathbf{k}}(\mathbf{r})$ (r. 674) e i vettori in grassetto nella citazione della lettura corretta di r. 894–895.
7. **`bloch-test` — Riferimento impreciso alla «prima fascia» per $|\psi(x)|^2 \equiv 1$ (`strings.ts:153`):** in «Cosa provare» dice «nella prima fascia $|\psi(x)|^2 \equiv 1$ è periodica», mentre il grafico di $|\psi(x)|^2 \equiv 1$ è nel riquadro destro dell'Esito (Vista 2); nella prima fascia di Vista 1 c'è l'inviluppo $\pm|\psi|$.

## 6. Verdetto Parte 5 (Fedeltà al corso)
- **`bloch-form`:** **da correggere** (etichetta «periodicità di $\psi$» importante; resta anche la nota degenere errata già in `minori-da-fare.md` e Parte 4).
- **`bloch-ring`:** **approvata** per fedeltà al corso (notazione, dimostrazioni, refuso slide 14, citazioni righe e `.foot` tutti fedeli alla dispensa).
- **`bloch-momentum`:** **approvata** con ritocchi minori (notazione, quasi-impulso, slide 17 e 25, righe tutte fedeli; solo `.foot` sui preset e dettagli tipografici).
- **`bloch-test`:** **da correggere** (frase bloccante «Non è periodica a passo $a$, ma lo diventa con passo $2a$» + errore importante in «Cosa provare» su $e^{iqx}$ a $q = 3\pi/a$).

## 7. Dubbi e domande per la regia
Nessuno su questa parte.
