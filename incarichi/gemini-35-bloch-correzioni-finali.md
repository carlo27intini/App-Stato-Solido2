# Incarico Gemini 35 — Correzioni finali del capitolo «Teorema di Bloch»

**Ruolo: autore di sezione.** È l'ultimo incarico del capitolo. Valgono le regole comuni di `incarichi/gemini-bloch-regole-sezioni.md`, comprese le due parti «Lezioni».

**Permessi.** Puoi scrivere solo in:
- `src/renderer/src/sections/bloch-form/`, `bloch-ring/`, `bloch-momentum/`, `bloch-test/`;
- `src/renderer/src/physics/bloch.ts` e `physics/bloch.test.ts`.

Non toccare:
- `home/`: è appena stata rifatta da un altro lavoro;
- `ui/`, `viz/` e `sections/bloch.ts`.

Se una correzione richiede un file comune, non farla: descrivila nel rapporto.

**Da leggere prima:**
- `reviews/gemini/34-6-sintesi.md`: l'elenco dei problemi, numerati da 1 a 17, con file, riga e correzione proposta;
- `reviews/bloch/minori-da-fare.md`.

Per i dettagli di un punto apri il rapporto della parte che l'ha trovato (`reviews/gemini/34-1` … `34-5`). Qui sotto ci sono solo le **decisioni della regia**: dove la sintesi lascia una scelta, vale quanto scritto qui.

**Da non rompere:** quello che è già approvato.
- `bloch-ring`: le etichette C^j, le note neutre alte 34 px, la quota Δk.
- `bloch-momentum`: ψ che resta ferma quando cambia m, il grafico su cinque zone, la velocità con V = 0.
- `bloch-test`: gli assi fissi del rapporto, e nessun NaN o «Infinity».
- In tutte le sezioni: nessuno scorrimento a 1280×800 e 1100×800.

---

## A. Problemi della sintesi, 1–17: tutti da fare
Segui la correzione proposta nella sintesi, con queste decisioni.

- **1** (`bloch-test`, frase sul passo 2a). Scrivi: «Non è di Bloch con passo a, ma lo diventa con passo 2a:». Cerca in tutte e quattro le sezioni ogni altra frase che dica «periodica» di ψ e correggila allo stesso modo.
- **2** (`bloch-form`, nota degenere). Usa lo stesso testo di `bloch-ring` e `bloch-momentum`, con il valore di q scritto in π/a:
  > «V = 0: qui due bande hanno la stessa energia. Sono due stati distinti, le onde e^{iqx} ed e^{−iqx}, con q = … π/a: il calcolo ne mostra una.»

  Prima controlla con un test in `model.test.ts` che, con V = 0, k = 0 e banda 2, ci sia un solo coefficiente c_G di modulo 1.
- **3** (`blochRatioTest1D`):
  - salta solo i punti dove ψ(x) e ψ(x+p) sono nulli **tutti e due**;
  - se uno solo dei due è nullo, la funzione non è di Bloch;
  - servono almeno due punti validi.

  Aggiungi i test con i due controesempi della sintesi (un solo punto valido; funzione rettangolare). Poi ricontrolla a schermo che sin(2πx/a) e la (a) restino di Bloch.
- **4** (`bloch-ring`, nota degenere con V_G piccolo). La nota compare solo se V_G = 0 esatto, come fa `bloch-momentum`.
- **8** (`bloch-momentum`, riga «resto max di p̂ψ»):
  - etichetta: «resto max di [p̂ψ − ħ(k+mG)ψ]/ħ»;
  - in «Come intervengono i parametri», mezza frase: cambiando m cambia ħ(k+mG), quindi cambia lo scarto.
- **9** (`bloch-test`, «Cosa provare»). Il secondo esperimento diventa:
  > «Porta e^{iqx} a q = 3π/a: è esattamente la (b), con lo stesso k ridotto π/a e la stessa u_k = e^{2iπx/a}. Confrontala con la (a): stesso rapporto −1 e stesso k, ma u_k diversa.»
- **13** (`bloch-momentum`, preset). Ogni preset imposta uno stato completo, come nelle altre sezioni:
  - «Bordo di zona» e «Flesso» rimettono sempre il potenziale d'apertura (−3 / −1,5 eV), con n = 1 e m = 0;
  - la descrizione del preset nel menu lo dice.
- **14** e **16** (doppio uso di n). Nelle schede guida e nelle formule, n è solo l'indice di banda. Per i vettori del reticolo reciproco scrivi «G, multiplo intero di 2π/a», senza lettera. La riduzione in `bloch-test` diventa «k ≡ k + G, con G multiplo intero di 2π/a».

## B. Voci di `reviews/bloch/minori-da-fare.md`

**`bloch-form`, da fare:**
- **Formula viva:**
  - e^{ikx} deve reagire su tutto il termine, non solo sulla x;
  - la a di u(x+a) e la T devono reagire.
- **Scena:**
  - le etichette «V(x)» e «ioni» si attenuano come le loro curve;
  - le legende di «Trasla di a» non coprono le creste a 800×700;
  - la nota degenere non tocca il bordo inferiore a 800×700;
  - la linea dello zero di u ha l'etichetta «0»;
  - per q > 9, al posto della parentesi, compare la scritta «ψ si ripete dopo q celle, fuori dalla finestra».
- **Testi:** tutte le voci della lista. In particolare:
  - **λ = 2π/k** è la lunghezza d'onda di e^{ikx}, non di ψ;
  - **fuori dai Dettagli formali** vanno spiegati, in una riga ciascuno, il cambio di forma di u_k al bordo di zona e il salto del numero di celle;
  - **«equazione centrale»** va spiegata in mezza frase;
  - **a capo:** le formule brevi vanno tra graffe, come nel 31c.
- **Asse E con «Elettrone libero»:** la scala non deve cambiare. Se il margine si calcola in `bloch-form/model.ts`, correggilo lì. Se dipende da `viz/BandPlot.tsx`, non toccarlo e scrivilo nel rapporto.

**`bloch-ring`, da fare:**
- passando con il mouse su V_G le bande restano accese, perché dipendono da V_G;
- spegnendo «k qualunque», se s salta al k permesso più vicino, una nota neutra lo dice per qualche secondo, nella riga delle note da 34 px.

**Non si fanno** (decisione della regia):
- tutto ciò che richiede `data-part` in `ui/katex.ts`: u e ψ che si accendono insieme; C, k, s e Δk che si accendono insieme; la parentesi «ψ si ripete» accesa su u;
- le tacche dei k permessi sulla traccia del cursore, che richiedono `ui/`;
- l'asse k fino a 2π/a, il colore di Re ψ e «La forma di Bloch» come testo: restano come sono;
- l'affollamento con i due strumenti di `bloch-ring`;
- l'etichetta E₀ e la legenda di `viz/BandPlot.tsx`;
- l'elenco della home.

---

## Verifica dell'autore
- **Comandi:** `npm run typecheck`, `npm test -- --maxWorkers=2` e `npm run build`.
- **Server:** `npm run dev:web`. Se la porta 5173 è occupata, usa quella che Vite assegna e scrivilo nel rapporto. Chiudi il server a fine lavoro.
- **Browser:** le quattro sezioni a 1280×800, 1100×800 e 800×700, aperte dalla nuova schermata iniziale. Console pulita, zero `.katex-error`.
- **Ricontrolla a schermo:**
  - **i numeri degli incarichi 32 e 33** («Numeri da controllare a schermo»);
  - **tutto ciò che hai toccato.**

## Rapporto
`reviews/gemini/35-bloch-correzioni-finali.md`, con:
- per ogni punto della sintesi (1–17) e per ogni voce della parte B: fatto / non fatto / in parte, con quello che hai visto a schermo;
- l'esito dei test nuovi (punti 2 e 3);
- le richieste per i file comuni, se ne sono emerse.
