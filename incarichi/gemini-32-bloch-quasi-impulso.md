# Incarico Gemini 32 — Sezione «Quasi-impulso, k + G e velocità» (`bloch-momentum`)

**Ruolo: autore di sezione.** Da eseguire dopo la consegna e la verifica dell'incarico 31. Regole comuni: `incarichi/gemini-bloch-regole-sezioni.md`.

**Permessi:**
- scrivi in `src/renderer/src/sections/bloch-momentum/`;
- nella riga `bloch-momentum` di `sections/bloch.ts`;
- eventuali funzioni nuove in `physics/bloch.ts`, con i loro test.

**Dispensa:**
- r. 649–705: quasi-impulso, equazione per u_k, indice di banda, velocità, «il reticolo perfetto non fa resistenza»;
- r. 769–811: periodicità nello spazio reciproco e dimostrazione;
- r. 813–816 e 883–896: osservazioni sulle slide 17 e 25;
- r. 818–880: schemi di zona e reticolo vuoto, solo per i collegamenti e i numeri;
- domande R6, R7, R10: r. 2397–2406, soluzioni r. 2466–2469.

**Fisica già pronta:**
- `blochWave1D` con `labelShift`, `momentumRemainder1D` e `blochOverlap1D` (`physics/bloch.ts`);
- `centralEquationBand` e `groupVelocity` (`physics/semiclassical.ts`);
- `foldToFirstZone1D`.

## Che cosa deve capire lo studente
1. **k e k + G sono due nomi dello stesso stato.** ψ_k = e^{i(k+G)x}[e^{−iGx}u_k], e la parentesi è ancora periodica: quindi ψ_{k+G} = ψ_k ed E_{k+G} = E_k. Funziona solo se G è un vettore del reticolo reciproco (r. 776–811, in particolare r. 805).
2. Uno stato di Bloch **contiene tutte** le onde piane e^{i(k+G)x}, con pesi c_G. Cambiare etichetta cambia solo quale si chiama «di partenza» (r. 787–790).
3. **ħk non è la quantità di moto.** p̂ψ = ħkψ + e^{ikx}(ħ/i)u_k′: il secondo termine non è proporzionale a ψ, perché u_k non è costante. ħk è il **quasi-impulso**, numero quantico della simmetria discreta, definito a meno di ħG (r. 653–669).
4. Lo stato (n, k) ha **velocità media** v_n(k) = (1/ħ)dE_n/dk, non nulla. Si annulla ai bordi di zona e agli estremi delle bande. Il reticolo perfetto non degrada la velocità: niente resistività senza difetti e fononi (r. 692–705).

## Viste (2)
**Vista 1 — «Due nomi, uno stato»** (canvas proprio, principale). Finestra di 4 celle, tre fasce:
1. **ψ(x)**: Re (tono `realPartWave`) e Im tratteggiata (`psi`). **Non si muove** quando cambia l'etichetta.
2. **L'onda di partenza e^{i(k+mG)x}**: Re continua, Im tratteggiata, colore `k`. L'etichetta mostra k + mG in π/a.
3. **La parte periodica u_{k+mG}(x) = e^{−imGx}u_k(x)**: Re e Im, colore `psi`.

Cambiando m (`Stepper` da −2 a 2) le fasce 2 e 3 si trasformano con una transizione interpolata, mentre la fascia 1 resta ferma. In alto a destra una riga «e^{i(k+mG)x} · u_{k+mG}(x) = ψ(x)» con il segno di spunta.

**Riquadro dei pesi**, a lato della fascia 1, in piccolo: le barre |c_G|² delle onde e^{i(k+G)x}, con l'ascissa k + G in π/a. La barra dell'onda di partenza è evidenziata. Cambiando m l'evidenziazione si sposta e **le barre non cambiano**.

**Strumento «p̂ψ»** (`ToolToggle`): una quarta fascia sottile con il resto [p̂ψ − ħ(k+mG)ψ]/ħ (`momentumRemainder1D`, Re e Im, in Å⁻¹), con l'etichetta «p̂ψ non è proporzionale a ψ».
- Con V = 0 il resto si annulla per una sola etichetta: quella dell'onda piana dello stato. È l'elettrone libero, autostato di p̂ con ħ(k+mG).
- Con V_G ≠ 0 non si annulla per nessuna etichetta.

Anche questa fascia resta sopra ~240 px complessivi della vista, a 1100×800.

**Vista 2 — «Bande nello schema periodico»** (canvas proprio con `viz/plot.ts`):
- le bande E_n(k) per k ∈ [−5π/a, 5π/a], ripetute periodicamente (r. 826, schema a zona periodica). Servono cinque zone perché k + mG, con k nella prima zona e m da −2 a 2, cade sempre dentro il grafico. Tacche in π/a sui bordi di zona (±1, ±3, ±5);
- l'asse E fisso per (a, V_G, V_2G): non cambia scala con k, n o m e copre le bande 1–3;
- la prima zona ombreggiata;
- i punti k e k + mG dello stato, **alla stessa energia**, uniti da una freccia orizzontale etichettata mG (colore `a`, come G e i bordi di zona in tutte le sezioni a bande);
- la **sonda di velocità** sul punto in k: tangente alla banda e valore v in 10⁵ m/s, colore `v`;
- lo strumento «Elettrone libero» sovrappone la parabola E_k tratteggiata (tono `Ek`).

Clic o trascinamento sulla curva scelgono k e n; un clic su una copia periodica sceglie la stessa banda e imposta m di conseguenza.

## Parametri e stato all'apertura
- **a**: 3 Å.
- **V_G**: −4…0 eV, default −3.
- **V_2G**: −2…0 eV, default −1,5.
- **k**: cursore in π/a, da −1 a 1, default 0,4.
- **n**: 1–3, default 1.
- **m**: da −2 a 2, default 0.

Il potenziale di partenza è quello del preset «Figura della dispensa» di `bloch-form` (lezioni del 30 nelle regole comuni). Con V_G = −1 eV i pesi |c_G|² delle onde diverse da quella di partenza sarebbero quasi invisibili, e anche u_{k+mG} e il resto di p̂ψ. Il potenziale e la soluzione si calcolano come in `sections/bloch-form/model.ts`, con `fourier: [V_G, V_2G]`.

`PresetMenu`:
- «Reticolo vuoto»: V_G = V_2G = 0;
- «Bordo di zona»: k = π/a, v = 0;
- «Flesso»: il k con |v| massima sulla banda 1, calcolato.

**Velocità con V = 0.** Agli incroci del reticolo vuoto (k = 0 per le bande 2–3, k = ±π/a per le bande 1–2 e 3–4) la banda ha uno spigolo. Una derivata numerica simmetrica lì darebbe v = 0, che è sbagliato.
- Con V_G = V_2G = 0 calcola v = ħq/m₀, con q = k + G l'onda piana dello stato (con V = 0 l'equazione centrale dà un solo c_G di modulo 1: verificato nel 31c).
- Agli incroci mostra anche la nota degenere, come in `bloch-ring`: «V_G = 0: qui due bande hanno la stessa energia. Sono due stati distinti, le onde e^{iqx} ed e^{−iqx}, con velocità opposte.»

## Formula viva
- **Principale:** ψ_k(x) = e^{i(k+G)x} [e^{−iGx} u_k(x)] = ψ_{k+G}(x), quindi E_{k+G} = E_k.
- **Definizioni:**
  - p̂ψ_k = ħkψ_k + e^{ikx}(ħ/i)u_k′(x);
  - v_n(k) = (1/ħ) dE_n/dk.
- **Valori:**
  - k e k + mG, in Å⁻¹ e π/a;
  - E (uguale per le due etichette);
  - v (10⁵ m/s);
  - con V = 0, «v = ħq/m₀ con q = k + mG l'onda piana dello stato»;
  - il resto massimo di p̂ψ, in Å⁻¹.

Colori:
- k in `k`;
- G e m in `a`;
- ψ e u in `psi`;
- E in `E`;
- v in `v`.

## Scheda guida
- **L'idea:** k è un'etichetta della simmetria di traslazione e si legge solo a meno di G. Per questo basta la prima zona. ħk si comporta come un impulso nelle equazioni del moto, ma non lo è.
- **Parametri:**
  - m cambia il nome, non lo stato;
  - V_G accende il resto di p̂ψ e piega le bande vicino ai bordi, dove v → 0.
- **Cosa provare:**
  1. Cambia m e guarda quali fasce si muovono.
  2. Con «Reticolo vuoto» accendi «p̂ψ» e trova l'unico m con resto nullo.
  3. Con «Bordo di zona» guarda la tangente orizzontale.
- **Dettagli formali**, chiuso:
  - la dimostrazione ψ_{k+G} = ψ_k ed E_{k+G} = E_k (r. 794–811), con l'**imprecisione della slide 17** (r. 813–816): il fattore è e^{−iGx}, non una fase arbitraria;
  - la dimostrazione con la condizione di Bloch (r. 883–891) e la nota sulla slide 25 (r. 893–896);
  - la definizione di quasi-impulso (r. 665–669) e [p̂, V] = −iħ∇V ≠ 0;
  - l'equazione per u_k con k parametro, e l'indice di banda (r. 671–690);
  - il risultato «il reticolo perfetto non fa resistenza» (r. 700–705), contro Drude.
- **Collegamenti:**
  - «Reticolo vuoto e schemi di zona», con i tre schemi e il ripiegamento;
  - «Modello semiclassico», con la sonda di massa efficace delle sezioni a bande;
  - «Drude» nel capitolo Modelli di trasporto.
- **`.foot`:** il riquadro dei pesi |c_G|² viene dall'equazione centrale; la sua lettura come probabilità dei valori ħ(k+G) dell'impulso non è nella dispensa.

## Numeri da controllare a schermo (a = 3 Å)
- «Reticolo vuoto» (r. 877–880):
  - in k = 0 le energie delle bande 1–3 sono 0; 16,7; 16,7 eV;
  - in k = π/a le bande 1–2 valgono 4,18 eV, e la banda 3 37,6 eV.
- «Reticolo vuoto», banda 1, k = 0,5 π/a: v = 6,06·10⁵ m/s = ħk/m₀; con m = 0 il resto di p̂ψ è nullo.
- «Reticolo vuoto», banda 1, k = π/a: |v| = 12,1·10⁵ m/s (non 0), con la nota degenere. Il segno dipende da quale delle due onde dà il calcolo.
- Stato all'apertura (V_G = −3, V_2G = −1,5 eV), k = π/a: v = 0 (meno di 0,01·10⁵ m/s) nelle bande 1, 2 e 3.
- E(k + mG) = E(k) a schermo per m = −2…2, con le stesse cifre; i cinque punti stanno tutti dentro il grafico.
- Nel riquadro dei pesi, all'apertura, la seconda barra vale qualche per cento. Scrivi la percentuale sopra le tre barre più alte, così si legge anche quando la barra è bassa.

## Da evitare
- «impulso» o «quantità di moto» per ħk;
- una ψ che si muove quando cambia m;
- la freccia G con una lunghezza diversa da 2π/a;
- K al posto di G;
- ε al posto di E.

## Rapporto
`reviews/gemini/32-bloch-quasi-impulso.md`, con la struttura di `AGENTS.md` e delle regole comuni.
