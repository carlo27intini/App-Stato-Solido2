# Capitolo «Teorema di Bloch» — difetti minori da raccogliere a fine capitolo

Questo è l'elenco della regia. I difetti qui sotto non bloccano le sezioni: a fine capitolo diventano un unico incarico di correzione. Le parti su `ui/` e `viz/` richiedono un incarico che dia il permesso di toccare quei file.

## `bloch-form` (approvata il 2026-12-07)
Fonti: `bloch-form-critico-grafico-2.md` e `bloch-form-studente-2.md`.

**Per primo**
- **Nota sullo stato degenere** (V = 0, k = 0, banda ≥ 2). Oggi dice «combinazione reale scelta dal calcolo», ma il calcolo mostra l'onda viaggiante e^{±iGx}: Im ≠ 0 e |ψ| costante.
  - Correggere in «qui compare una delle due onde piane, e^{iGx} o e^{−iGx}, con il G scritto».
  - L'errore era nel testo suggerito dalla regia nel 30b.

**Nella sezione** (`sections/bloch-form/`)
- **Formula viva:** il passaggio del mouse su e^{ikx} reagisce solo sulla «x». Anche la a di u(x+a) e la T non reagiscono.
- **Scena:**
  - le etichette «V(x)» e «ioni» non si attenuano;
  - la parentesi «ψ si ripete» resta accesa passando su u;
  - le legende di «Trasla di a» coprono le creste a 800×700;
  - la nota degenere tocca il bordo inferiore a 800×700;
  - la linea dello zero di u non ha l'etichetta «0»;
  - per q > 9 la parentesi sparisce senza una scritta.
- **Testi:**
  - λ = 2π/k va detta lunghezza d'onda di e^{ikx}, non di ψ;
  - il cambio di forma di u_k al bordo di zona in banda 1 va spiegato in una riga fuori dai «Dettagli formali»;
  - la spiegazione del salto del numero di celle va resa visibile fuori dai «Dettagli formali»;
  - colori nella guida: la fascia ±|ψ| non è «rosa» come Re u_k;
  - frase su a: in che verso cambiarlo;
  - nota a V = 0: quale G è in gioco;
  - «(equazione centrale)» non è spiegata;
  - a capo dopo «=» e virgola a inizio riga nella guida; «celle» resta da sola a 800.
- **Asse E con «Elettrone libero»:** il margine per la legenda cambia la scala, da 0–70 a 0–100 nel gruppo 3–4.

## `bloch-ring` (31 consegnato il 2026-12-07; correzioni nel 31b)
Fonti: `bloch-ring-critico-grafico.md` e `bloch-ring-studente.md`. Qui solo ciò che il 31b lascia fuori.
- **Passaggio del mouse su V_G:** si spegne tutto, anche le bande, che dipendono da V_G.
- **Formula viva:** su C, k, s e Δk si accendono tutti e quattro insieme (stesso `data-q`). Va con il `data-part` di `ui/katex.ts`, qui sotto.
- **«k qualunque»:**
  - i k permessi non sono segnati sulla traccia del cursore;
  - spegnendo lo strumento, s salta al permesso più vicino senza avviso.
- **Asse k fino a 2π/a:** la prima zona occupa circa il 64 % della larghezza. È una scelta dell'autore, lasciata nel 31b: rivalutare a fine capitolo.
- **Colore dell'onda:** Re ψ sulla scena è nel tono `realPartWave` (bianco azzurro), mentre ψ nella formula è viola. È coerente con le regole, ma lo studente lo nota.
- **I due strumenti insieme con k non ammesso** (dopo il 31b): in circa 30 px in cima all'anello restano cerchio del giro, punti, tratteggio e due frecce. Il salto si legge, ma a fatica.
- **«La forma di Bloch» citata come testo:** non è un collegamento. È voluto: nel capitolo i collegamenti sono scritti, senza navigazione.

**File comuni**
- `viz/BandPlot.tsx`:
  - l'etichetta E₀ va disegnata dopo le curve, con `placeFreeLabel` e un fondo;
  - la legenda va spostata in un angolo libero, così `energyWindow` non deve più aggiungere margine.
- `ui/katex.ts` e LiveFormula: un attributo `data-part` per distinguere u da ψ nella formula viva.
- Home: l'elenco al passaggio del mouse attenua poco le sezioni non ancora fatte.
