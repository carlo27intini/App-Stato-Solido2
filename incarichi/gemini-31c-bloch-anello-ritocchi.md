# Incarico Gemini 31c — Ritocchi finali ad «Anello di N atomi e k permessi» (`bloch-ring`)

**Ruolo: autore di sezione.** Si esegue dopo il 31b e prima del 32. Valgono le regole comuni in `incarichi/gemini-bloch-regole-sezioni.md`.

È un incarico breve. Al secondo giro lo studente ha approvato la sezione. Il revisore grafico ha trovato un solo problema grave: le etichette C^j si sovrappongono a 800×700. Qui ci sono quel problema e i ritocchi che costano poco. Il resto è nella lista di fine capitolo.

**Da leggere prima:** `reviews/bloch/bloch-ring-critico-grafico-2.md` e `reviews/bloch/bloch-ring-studente-2.md`.

**Permessi:** scrivi solo in `src/renderer/src/sections/bloch-ring/`. Nessun file comune.

**Da non rompere:** tutto quello che i due rapporti segnano come risolto. In particolare:
- la quota Δk sotto l'asse;
- l'anello grande;
- la nota del ripiegamento;
- le note ad altezza fissa (34 px);
- nessuno scorrimento alle tre dimensioni.

---

## 1. Etichette C^j di fine giro (grave)
- **Che cosa succede.** A 800×700, con N = 32, «C²» copre l'«1» di «C³² = 1». Con N = 11–12 «C¹¹» tocca «C¹² = 1».
- **Inoltre:**
  - «C^N = 1» compare due volte, sull'atomo 0 e al centro: al centro, per N > 12, si legge in colonna «C¹³ = 1 / N = 13 / C¹³ = 1»;
  - il fondo delle etichette taglia l'onda Re ψ (s = 4 e s = 6);
  - a 1024 px le etichette si leggono appena.
- **Correzione:**
  - **Una sola «C^N = 1».** Mettila accanto all'atomo 0, fuori dall'anello e sopra le frecce, con il fondo. Al centro lascia solo «N = …».
  - **Le altre C^j** (tutte per N ≤ 12; per N > 12 solo C, C², C^{N−1}) vanno vicino alla loro freccia, con un corpo di almeno 11 px.
  - **Nessuna etichetta** tocca un'altra etichetta, una freccia o l'atomo 0.
  - **Niente fondo pieno** che interrompa l'onda: usa un alone sottile (contorno del testo nel colore di fondo) oppure posizioni che evitano la curva.
- **Controllo:** N = 2, 8, 11, 12, 13 e 32, con s = 1 e s = 4, alle tre dimensioni.

## 2. Note sotto l'anello: testo neutro, simboli nel loro colore
- **Che cosa succede.**
  - La riga cambia colore con lo stato: rosa per il ripiegamento, verde per la degenerazione, giallo per il giro.
  - Il colore tinge anche i simboli: nella nota rosa k, C e G sono rosa, mentre altrove k e C sono gialli. Va contro «un colore = una grandezza».
- **Correzione:**
  - il testo di tutte le note in `TOKENS.textSoft`, quello dello stato non ammesso in `TOKENS.text`;
  - ogni simbolo nel colore della sua grandezza, con `\htmlData{q=…}` come nella guida: k, s e C in `k`, a in `a`, ψ in `psi`, V_G in `VG`, E in `E`.
  - Che cosa dice la nota lo dice il testo, non il colore.

## 3. Nota sugli stati degeneri: due stati distinti
- **Che cosa succede.** Con V_G = 0, N = 8 e s = 4 le bande 1 e 2 mostrano la stessa figura. Lo studente rischia di credere che siano un solo stato, contro il conteggio di 2N posti per banda.
- **La fisica, secondo la regia.**
  - Con V = 0 la matrice dell'equazione centrale è diagonale.
  - In k = π/a le due bande sono le onde piane e^{iπx/a} ed e^{−iπx/a}: due stati distinti, con la stessa parte reale cos(πx/a) e la stessa fase sugli atomi.
  - Per questo la figura è identica.
  - Ogni loro combinazione ha la stessa energia: per questo lo stato non è unico.
- **Prima verifica, con un test in `model.test.ts`:** con V_G = 0 e k = π/a, controlla che ognuna delle due bande abbia un solo coefficiente c_G di modulo 1. Controlla anche che `blochOverlap1D` fra banda 1 e banda 2 valga circa 0.
- **Testo** (se la verifica conferma; deve stare nei 34 px a 1100×800):
  «V_G = 0: qui due bande hanno la stessa energia. Sono due stati distinti, le onde e^{iqx} ed e^{−iqx}, con la stessa parte reale: per questo la figura è uguale.»
  - Usa `V_{G}` in KaTeX: il cursore si chiama V_G, non V.
  - Se il calcolo dà invece combinazioni (coseno e seno), non usare questo testo: scrivi nel rapporto che cosa hai trovato e lascia la nota di oggi, con V_G al posto di V.

## 4. Guida: il perché di «lo decide la banda»
- **In «Cosa provare»** il terzo esperimento diventa solo: «Con N = 8 e s = 5 passa dalla banda 1 alla 2: le frecce restano uguali, l'onda passa da 3 a 5 lobi».
- **Subito dopo, nello stesso punto,** aggiungi: «e^{i1,25πx/a} ed e^{−i0,75πx/a} coincidono sugli atomi, perché differiscono per e^{iGx}, che vale 1 su ogni x = ja; quel fattore è periodico e finisce in u_k. Quale delle due onde domina lo decide la banda.»
- **Il pezzo «Porta N a 32»** (i punti quasi continui, 32 livelli e 64 posti) va nella frase su N di «Come intervengono i parametri». Così «Cosa provare» resta di tre esperimenti.

## 5. Formula viva: una sola formula per le definizioni
- **Che cosa succede.** Le due righe «ψ(x+a) = C ψ(x), C^N = 1» e «⟹ C = e^{i2πs/N}» sono due formule separate. Passando su ψ o su a la seconda riga non si attenua; passando su ψ non si attenua neanche la riga di Δk.
- **Correzione:** rendi le definizioni un'unica formula viva su più righe (`\begin{gathered}…\end{gathered}`, come la principale). Così l'attenuazione vale per tutte le righe.

## 6. Piccoli spostamenti
- **Quota Δk con N = 2–4.** Le stanghette della quota passano sopra i numeri «0» e «1» dell'asse, e lo «0» sembra «ø». Scegli la coppia di punti della quota lontano dalle tacche numerate, oppure sposta la quota più in basso dei numeri.
- **Riga «giro completo Cᴺ» a 800×700.** Va su due righe a riposo e su una con il giro attivo, così la guida si sposta di circa 15 px. Accorcia il testo a riposo (per esempio «premi «Fai il giro»») o riserva sempre due righe.
- **Scritta del ripiegamento a 800×700.** Non deve toccare il bordo del grafico delle bande né i punti della banda 1 (N = 8, s = 6 e 7).
- **N = 32 e s = 17.** Il cerchio tratteggiato in 1,06 π/a tocca il punto pieno di π/a. Disegna il cerchio tratteggiato un po' sopra l'asse, oppure più piccolo.

## 7. A capo nella guida (terzo giro: risolvilo alla radice)
In KaTeX la formula in riga va a capo dopo «=», «+» e le relazioni. Una formula racchiusa tra graffe, per esempio `${\psi(x+a)}$`, resta un blocco unico.
- **Formule brevi:** racchiudi tra graffe tutte quelle della guida e dei Dettagli formali che oggi si spezzano:
  - «ψ(x +» / «a)»;
  - «C =» / «−1»;
  - «C =» / «0,71 + 0,71i»;
  - «V̄ =» / «0».
- **Parentesi:** metti dentro la formula la parentesi aperta che la precede, per esempio `$(\Delta k = 2\pi/Na)$`. Così «(» non resta a fine riga: «quanto sono vicini (», «conteggio (».
- **Controllo:** a 1280, 1100 e 800 nessuna riga della guida finisce con «(», «=» o «+».

---

## Verifica dell'autore
Come nelle regole comuni: typecheck, test e build; browser alle tre dimensioni; console pulita.

Nel rapporto, per ogni punto da 1 a 7, scrivi fatto / non fatto / in parte, con quello che hai visto a schermo. Per il punto 3 aggiungi l'esito del test sui coefficienti.

## Rapporto
`reviews/gemini/31c-bloch-anello-ritocchi.md`.
