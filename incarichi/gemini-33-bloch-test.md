# Incarico Gemini 33 — Sezione «È una funzione di Bloch?» (`bloch-test`)

**Ruolo: autore di sezione.** Ultima sezione del capitolo, da eseguire dopo la consegna e la verifica dell'incarico 32. Regole comuni: `incarichi/gemini-bloch-regole-sezioni.md`.

**Permessi:**
- scrivi in `src/renderer/src/sections/bloch-test/`;
- nella riga `bloch-test` di `sections/bloch.ts`;
- eventuali funzioni nuove in `physics/bloch.ts`, con i loro test.

**Dispensa:**
- enunciato e forma equivalente, r. 543–550;
- «la funzione d'onda non è periodica», r. 569–572;
- limiti delle dimostrazioni semplici, r. 762–765;
- esercizio **E4**: testo r. 2449, soluzione r. 2484;
- domanda R6: r. 2397–2398, soluzione r. 2466–2467;
- numeri di controllo in `materiale/parte3/verifica_bloch.py`, blocco «E9».

**Fisica già pronta:** `blochRatioTest1D` (`physics/bloch.ts`); `foldToFirstZone1D`.

## Che cosa deve capire lo studente
1. Il criterio pratico: ψ è una funzione di Bloch per il passo a **se e solo se** ψ(x+a)/ψ(x) è la **stessa costante** in ogni x. Quella costante è e^{ika}, di modulo 1 (r. 549–550; soluzione dell'E4, «si controlla se ψ(x+a)/ψ(x) è costante»).
2. Dalla fase del rapporto si legge k, a meno di 2π/a: si riporta nella prima zona. Poi u_k = e^{−ikx}ψ è periodica.
3. Non basta che |ψ|² sia periodica (r. 762–765): serve che lo sia il rapporto stesso.
4. Una funzione può non essere di Bloch per il passo a ed esserlo per 2a, come cos(πx/2a).

## Funzioni candidate (`PresetMenu`)
Le tre dell'E4, nell'ordine della dispensa, poi le altre:
1. (a) cos(πx/a);
2. (b) e^{3iπx/a};
3. (c) cos(πx/2a);
4. sin(2πx/a) (dallo script);
5. e^{0,3iπx/a}(1 + e^{2iπx/a}) (dallo script);
6. e^{iqx} con q libero: compare un cursore q da −4π/a a 4π/a;
7. e^{iπx²/a²}: |ψ|² è periodica (vale 1), ma ψ **non** è di Bloch. È il controesempio dei limiti delle dimostrazioni semplici; va in `.foot` come esempio dell'app, non della dispensa.

Interruttore **«passo a / passo 2a»**: rifà il test con `period` = 2a.
- Con passo 2a la prima zona è −π/2a < k ≤ π/2a, e k si riporta in quella zona.
- I valori restano scritti in π/a (per la (c), k = 0,50 π/a), con la frase «bordo della zona del reticolo di passo 2a».
- La vista 1 sovrappone ψ(x + 2a) invece di ψ(x + a), e la freccia dice «+2a».

## Viste (2)
**Vista 1 — «ψ(x) e ψ(x+a)»** (canvas proprio, principale). Finestra di 4 celle, due fasce:
1. **ψ(x)**, Re continua e Im tratteggiata (`psi`); sovrapposta, **ψ(x+a)** in neutro tratteggiato (`TOKENS.muted`). È la stessa funzione spostata di una cella, con la freccia «+a» (colore `a`).
2. **Il rapporto ψ(x+a)/ψ(x)** lungo x: il modulo e la fase/π, in due curve.
   - Se è costante sono due **rette orizzontali**: modulo 1 e fase ka/π.
   - Dove ψ(x) = 0 il rapporto non è definito: piccola interruzione, con il punto segnato. Nell'esempio (a) gli zeri di ψ(x) e di ψ(x+a) coincidono.
   - Se il rapporto non è costante, la curva varia e la fascia si colora di neutro scuro con «cambia con x».
   - **Assi fissi.** Il modulo va da 0 a 3, la fase/π da −1 a 1, e la scala non cambia con la candidata.
     - Dove il modulo esce dalla scala, come per (c) cos(πx/2a), che diverge negli zeri di ψ, la curva si interrompe al bordo con una piccola freccia verso l'alto. Niente valori enormi, niente NaN.
     - La fase che salta da +1 a −1 si disegna senza il tratto verticale.

**Vista 2 — «Esito»** (canvas e testo):
- un **fasore** del rapporto sul cerchio unitario (colore `k`), o una nuvola di punti sparsi se il rapporto non è costante;
- la riga dell'esito: «è di Bloch con k = … π/a» più «≡ … π/a nella prima zona», oppure «non è di Bloch con passo a»;
- se è di Bloch, **u_k(x) = e^{−ikx}ψ(x)** disegnata su tre celle, con le tre celle sovrapposte in trasparenza: si vede che coincidono;
- se non è di Bloch con a e lo è con 2a, un suggerimento che accende l'interruttore.

## Formula viva
- **Principale:** ψ(x+a)/ψ(x) = e^{ika}, la stessa costante per ogni x ⇔ ψ(x) = e^{ikx}u_k(x), con u_k(x+a) = u_k(x).
- **Definizioni:**
  - k definito a meno di 2π/a: k ≡ k − 2π/a;
  - u_k(x) = e^{−ikx}ψ(x).
- **Valori:**
  - il rapporto, con due decimali, oppure «non costante», con lo scarto massimo;
  - ka/π;
  - k e k ridotto (π/a e Å⁻¹, con a = 3 Å);
  - u_k in forma scritta per le candidate della dispensa, come nella soluzione dell'E4.

Colori: k in `k`, a in `a`, ψ e u in `psi`.

## Scheda guida
- **L'idea:** un test che si fa a mano su ogni esercizio: dividere ψ(x+a) per ψ(x).
- **Parametri:** la candidata; il passo, a o 2a; q per l'onda piana.
- **Cosa provare:**
  1. Le tre funzioni dell'E4 una dopo l'altra.
  2. e^{iqx} con q = 3π/a: k ridotto π/a, come la (b).
  3. e^{iπx²/a²}: |ψ|² periodica, ma il rapporto gira.
- **Dettagli formali**, chiuso:
  - la soluzione dell'E4 com'è nella dispensa (r. 2484);
  - R6 e la sua soluzione (r. 2397–2398, 2466–2467);
  - «periodica è u_k, non ψ_k» (r. 569–572);
  - perché |ψ(x)| = |ψ(x+a)| non basta (r. 762–765).
- **`.foot`:** le candidate 4 e 5 vengono da `verifica_bloch.py`; la 6 e la 7 sono esempi dell'app.

## Numeri da controllare a schermo (soluzione dell'E4, r. 2484)
- (a) cos(πx/a):
  - rapporto −1, ka/π = 1, k = π/a;
  - u = ½(1 + e^{−2iπx/a}).
- (b) e^{3iπx/a}:
  - rapporto e^{3iπ} = −1, k = 3π/a ≡ π/a, cioè si sottrae G = 2π/a;
  - u = e^{2iπx/a}.
- (c) cos(πx/2a):
  - non di Bloch con passo a, perché cos(π(x+a)/2a) = −sin(πx/2a);
  - con passo 2a: rapporto −1, k = π/2a, il bordo della zona del reticolo di passo 2a.
- sin(2πx/a): rapporto 1, k = 0.
- e^{0,3iπx/a}(1 + e^{2iπx/a}): rapporto e^{0,3iπ} = 0,59 + 0,81i, k = 0,3π/a.
- e^{iqx} con q = 3π/a: k ridotto = π/a.

## Da evitare
- dichiarare di Bloch una funzione per un solo x;
- mostrare NaN o «Infinity» negli zeri di ψ;
- K al posto di G;
- «ψ periodica».

## Rapporto
`reviews/gemini/33-bloch-test.md`, con la struttura di `AGENTS.md` e delle regole comuni. Questo è l'ultimo incarico del capitolo: aggiungi una sezione «Stato del capitolo», con tutte e quattro le sezioni aperte una dopo l'altra e la console pulita.
