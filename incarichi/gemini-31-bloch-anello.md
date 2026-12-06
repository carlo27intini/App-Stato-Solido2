# Incarico Gemini 31 — Sezione «Anello di N atomi e k permessi» (`bloch-ring`)

**Ruolo: autore di sezione.** Da eseguire dopo la consegna e la verifica dell'incarico 30. Regole comuni: `incarichi/gemini-bloch-regole-sezioni.md`.

**Permessi:**
- scrivi in `src/renderer/src/sections/bloch-ring/`;
- nella riga `bloch-ring` di `sections/bloch.ts`: l'import e il componente al posto di `null`;
- eventuali funzioni nuove in `physics/bloch.ts`, con i loro test.

Nessun altro file comune.

**Dispensa:** r. 638–647 (N celle, N valori di k), r. 707–766 (anello di Kittel, argomento di Alonso–Finn, refuso della slide 14, limiti delle dimostrazioni semplici), r. 631–636 (condizioni di Born–von Karman). Figura: `materiale/parte3/figs/anello.tex`.

**Fisica già pronta** (`physics/bloch.ts`, incarico 30):
- `allowedBlochK(cells, a)`;
- `blochWave1D`, `translationPhase1D`, `blochOverlap1D`;
- l'equazione centrale per la banda.

## Che cosa deve capire lo studente
1. Un cristallo di N celle chiuso ad **anello** (condizioni periodiche) impone ψ(x+Na) = ψ(x). Per Bloch ψ(x+Na) = e^{ikNa}ψ(x), quindi e^{ikNa} = 1 e k = 2πs/Na, con s = 0…N−1 (r. 640–642).
2. Sono **N valori**, distanti Δk = 2π/Na = 2π/L, che riempiono uniformemente la prima zona; −π/a è lo stesso stato di π/a (r. 644–646, didascalia della figura `anello`).
3. Una banda ha **N livelli** e **2N posti** con lo spin. Con N grande i k diventano quasi continui (r. 646, 688).
4. Nel linguaggio di Kittel: la traslazione di un passo moltiplica ψ per C, il giro completo per C^N = 1, quindi C = e^{i2πs/N} (r. 714–729).

## Viste (2)
**Vista 1 — «Anello»** (canvas proprio `RingView.tsx`, principale):
- N atomi su una circonferenza, in neutro;
- su ogni atomo j una **freccia di fase** all'angolo 2πsj/N rispetto all'atomo 0 (colore `k`): è la fase di ψ in quell'atomo;
- attorno al cerchio, la **parte reale dell'onda** Re ψ(x) disegnata come scostamento radiale (tono `realPartWave`), campionata su [0, Na] con `blochWave1D` allo stesso k;
- per un k permesso l'onda si chiude su sé stessa.

Strumenti:
- **«Fai il giro»** (animazione di 1,2 s, solo al clic): una traslazione alla volta, N passi. A ogni passo un contatore mostra C, C², …, C^N; la freccia dell'atomo 0 torna dov'era e compare «C^N = 1».
- **«k qualunque»**: sblocca un cursore continuo di k al posto di s. Se k non è permesso l'onda **non si chiude**: un salto evidente nel punto di giunzione, e l'etichetta «e^{ikNa} ≠ 1: stato non ammesso sull'anello». Così si vede da dove viene la quantizzazione.

**Vista 2 — «k permessi»** (canvas proprio con `viz/plot.ts`):
- **In alto:** la banda E_n(k) nella prima zona, dall'equazione centrale, con gli **N punti** ai k permessi su ogni banda mostrata (bande 1 e 2). Il punto di s scelto è evidenziato.
- **In basso:** l'asse −π/a…π/a con gli N valori. Cerchio vuoto in −π/a, pieno in π/a se N è pari. Il passo Δk è segnato da una quota.
- Per s ≥ N/2 una freccia mostra il ripiegamento: k = 2πs/Na fuori dalla zona ↦ k ridotto (per esempio s = 5, N = 8: 1,25π/a ↦ −0,75π/a).
- Un contatore: «N = 8 celle → 8 valori di k → ogni banda: 8 livelli, 16 posti con lo spin».

Le due viste sono collegate: il clic su un punto della vista 2 sceglie s, e l'anello si aggiorna. Gli atomi dell'anello non sono cliccabili: l'indice j dell'atomo non è s.

## Parametri e stato all'apertura
- **N**: `Stepper`, da 2 a 32, default 8 (figura `anello`).
- **s**: `Stepper`, da 0 a N−1, default 1.
- **a**: 3 Å; cursore da 2 a 6 Å.
- **V_G**: −3…0 eV, default −1. Serve solo a dare forma alla banda e a u_k, e la scheda lo dice.
- **n**: `Stepper` 1–2.

Cambiare N riporta s dentro 0…N−1 e anima l'anello che si allarga o si stringe.

## Formula viva
- **Principale:** ψ(x+Na) = e^{ikNa} ψ(x) = ψ(x) ⇒ k = 2πs/(Na), s = 0, 1, …, N−1.
- **Definizioni:**
  - ψ(x+a) = C ψ(x), C^N = 1 ⇒ C = e^{i2πs/N};
  - Δk = 2π/(Na) = 2π/L.
- **Valori:**
  - k e k ridotto (Å⁻¹ e π/a);
  - Δk;
  - C = e^{i2πs/N} con due decimali;
  - E_n(k) del punto scelto;
  - N livelli e 2N posti.

Colori: k e s in `k`, a in `a`, ψ in `psi`.

## Scheda guida
- **L'idea:** chiudere il cristallo ad anello non cambia la fisica di un cristallo grande, ma rende contabili gli stati: N celle danno N valori di k.
- **Parametri:** N fissa quanti k ci sono e quanto sono vicini; s sceglie quale; V_G cambia la forma della banda, non il numero di stati.
- **Cosa provare:**
  1. Con N = 8 premi «Fai il giro» per s = 1 e per s = 4.
  2. Con «k qualunque» scegli un k fra due permessi e guarda la giunzione.
  3. Porta N a 32: i punti diventano quasi continui.
- **Dettagli formali**, chiuso:
  - la dimostrazione con l'anello (r. 711–730);
  - l'argomento della probabilità di Alonso–Finn (r. 739–751), con il **refuso della slide 14** (r. 753–760): si moltiplica per e^{+ikx}; con la convenzione ψ(x) = e^{ika}ψ(x+a) si ottiene ψ = u e^{−ikx};
  - i limiti delle dimostrazioni semplici (r. 762–765), con il rimando alla dimostrazione con gli operatori in «La forma di Bloch»;
  - le condizioni di Born–von Karman (r. 634–635).
- **Collegamenti:** «Il punto di vista del chimico» (N atomi → N livelli, r. 146–186) e «Riempimento» negli strumenti delle sezioni a bande.

## Numeri da controllare a schermo (a = 3 Å, N = 8)
- Δk = 0,262 Å⁻¹ = 0,25 π/a.
- k ridotti, in π/a: 0; 0,25; 0,5; 0,75; 1; −0,75; −0,5; −0,25 (`verifica_bloch.py`, E10).
- s = 5 → k = 1,25 π/a ≡ −0,75 π/a.
- C per s = 1: 0,71 + 0,71i; per s = 4: −1.
- «8 livelli, 16 posti».

## Da evitare
- −π/a e π/a contati come due stati distinti;
- frecce di fase che saltano di segno al cambio di N;
- animazioni a riposo;
- «impulso» per ħk.

## Rapporto
`reviews/gemini/31-bloch-anello.md`, con la struttura di `AGENTS.md` e delle regole comuni.
