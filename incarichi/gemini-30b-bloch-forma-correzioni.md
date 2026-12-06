# Incarico Gemini 30b — Correzioni a «La forma di Bloch» (`bloch-form`)

**Ruolo: autore di sezione.** Si esegue dopo l'incarico 30 e prima del 31. Correggi i problemi che i revisori hanno trovato nella sezione consegnata. Valgono le regole comuni in `incarichi/gemini-bloch-regole-sezioni.md`.

**Da leggere prima:**
- `reviews/bloch/bloch-form-critico-grafico.md` e `reviews/bloch/bloch-form-studente.md`, i due rapporti;
- il tuo rapporto `reviews/gemini/30-bloch-forma.md`;
- dispensa `materiale/parte3/dispensa.tex`, r. 553–572, e la figura `materiale/parte3/figs/bloch.tex`.

**Permessi:**
- scrivi in `src/renderer/src/sections/bloch-form/`;
- in `physics/bloch.ts` puoi aggiungere una funzione, con i suoi test in `physics/bloch.test.ts`;
- in `home/blochPreviews.ts` solo per il punto 17.

Nessun altro file comune; `ui/` e `viz/` no. Se un punto richiede un file comune, scrivilo nel rapporto e vai avanti.

La regia ha già verificato che typecheck, test e build passano e che i numeri a schermo del preset iniziale sono giusti. Non rompere ciò che funziona: la formula viva collegata a scena e cursori, i fasori, la parentesi «ψ si ripete dopo 8 celle», le misure senza scorrimento.

---

## A. Problemi gravi

### 1. La fase globale di ψ: Re ψ non deve mai sparire
**Che cosa succede:** in banda 2 a k = π/a e in banda 4 a k = 0, Re ψ è identicamente nulla, perché lo stato esce tutto immaginario. L'incarico 30 chiedeva già, al bordo di zona, «ψ reale con il segno alterno».

**Regola da implementare** (verificata dalla regia sui numeri):
1. Si tiene il trasporto di fase per continuità che c'è già (`advancePhaseFromAnchor`), con la fase φ_tr.
2. A ogni passo del trasporto si calcola, sulla cella centrata sullo ione x ∈ [−a/2, a/2):
   z = ∫ψ² dx / ∫|ψ|² dx, con |z| ≤ 1.
3. La fase che rende ψ «il più reale possibile» è φ* = −½ arg z. È definita a meno di π: prendi, fra φ* e φ* + π, quella più vicina a φ_tr.
4. Nuova fase: φ = φ_tr + |z| · wrap(φ* − φ_tr).

Perché funziona:
- Negli stati stazionari (k = 0 e k = π/a con V ≠ 0) |z| = 1 e ψ diventa reale.
- Dove |z| è piccolo (onde viaggianti) quasi ogni fase dà la stessa norma di Re ψ, e conta la continuità.
- Il peso |z| evita salti quando k scorre.
- Nella banda 1, a k piccolo, u_k esce quasi reale: Im u/Re u ≈ 0,06 con il nuovo preset del punto 2. Così Re ψ ≈ cos kx · u_k, come nella didascalia della dispensa.

Metti il calcolo di z e φ* in una funzione pura di `physics/bloch.ts`, per esempio `realGauge1D(solution, band, phase)` → `{ z, phiStar }`, e richiamala dal modello.

**Test** (in `bloch.test.ts`, a = 3 Å, 11 onde piane):
- Con (V_G, V_2G) = (−3; −1,5) e (−1; −0,5), bande 1–4, k = 0 e k = π/a:
  - ‖Im ψ‖/‖ψ‖ < 10⁻³ sulla cella centrale, con la fase della regola;
  - il resto della regia sta tra 2·10⁻⁶ e 3·10⁻⁴: al bordo non è zero per la base asimmetrica.
- Spazzando k da 0 a 1 e ritorno (in π/a, a passi di 1/24) per le bande 1–4: ‖Re ψ‖² ≥ 0,4 ‖ψ‖² a ogni passo, con lo stesso potenziale.
- Con V = 0 a k = π/a la regola non deve dare NaN (z = 0 → si tiene φ_tr).

### 2. Il preset «Figura della dispensa» deve mostrare la modulazione
Con V_G = −1 eV e V_2G = −0,5 eV, u_k a k = 0,25 π/a varia solo del 30 % (max/min = 1,30): Re ψ sembra un coseno puro. Il valore l'aveva scelto la regia, e l'errore è suo.

**Nuovo preset e stato all'apertura:**
- a = 3 Å, V_G = −3 eV, V_2G = −1,5 eV, k = 0,25 π/a, n = 1.
- Valori dei cursori all'apertura uguali al preset: nel manifest V_G = −3 e V_2G = −1,5.

**Numeri attesi:**
- u_k max/min ≈ 2,2;
- E = −1,03 eV.

**E negativa:** l'energia si misura dalla media del potenziale, V̄ = 0. Scrivilo in una riga dei «Parametri» della guida.

Gli altri numeri del preset non cambiano:
- k = 0,262 Å⁻¹;
- 45°;
- 0,71 + 0,71i;
- 8 celle.

### 3. La striscia di u_k e la fascia di ψ devono dire che cosa sono
- Etichetta **«Re u_k(x)»**, con una **linea dello zero** sottile e neutra.
- Con «Parte immaginaria», il tratteggio ha la sua etichetta «Im u_k(x)»; lo stesso vale per «Im ψ_k(x)» nella fascia 3.
- La fascia piena attorno a Re ψ ha un'etichetta breve, **«±|ψ| = ±|u_k|»**: è l'unica immagine della densità periodica.
- ψ e u restano nel colore `psi`, ma il passaggio del mouse deve distinguerle:
  - su **u** nella formula si accende la fascia di u_k;
  - su **ψ** si accendono la fascia di Re ψ e l'inviluppo.
  - Se `\htmlData` accetta un secondo attributo (per esempio `\htmlData{q=psi, part=u}{u}`), leggilo nella sezione senza toccare `ui/`.
  - Se non si può, scrivilo nel rapporto.
- Nella guida, sotto «L'idea», aggiungi la riga **«Come leggere la scena»**: rosso V(x) con gli ioni; rosa Re u_k; bianco Re ψ; fascia ±|ψ|; tratteggio giallo cos kx; frecce gialle e^{ikna}, cioè la fase di ψ sullo ione n.
- Nella stessa riga, o in `.foot`, spiega che u_k in generale è complessa e che Re ψ = cos kx · Re u_k − sin kx · Im u_k. La figura della dispensa disegna una u_k reale: vale per k piccolo nella banda più bassa.

### 4. Testo con markup letterale
Nessuna stringa che arriva a schermo, in un tooltip o in un aria-label deve contenere `_`, `^`, `{`, `}` letterali.
- **A schermo:** passa per `RichText`/KaTeX oppure usa i pedici Unicode che esistono («uₖ», «Eₙ(k)», «e^{ika}» → «e^(ika)» solo se non c'è altra via).
- **Nei tooltip:** testo semplice; «V_G» diventa «V di G», perché il pedice G non esiste in Unicode.
- **Negli aria-label:** parole, per esempio «V di G», «u di k».

Elenco dei revisori, da controllare tutto:
- `guide.details[1].heading`;
- `values.energy`;
- `scene.realHintDefault`;
- `tools.*Title`;
- `params.vG` e `params.v2G`;
- `scene.realAria` e `bandsAria`.

Prima di chiudere, fai un `grep` di `_` e `^` in `strings.ts` e controlla le stringhe una per una.

### 5. La nota di stato non deve schiacciare la scena
**Che cosa succede:**
- a 800×700 la nota va su 2–3 righe e taglia «cos kx»;
- «ioni» si sovrappone a «V(x)»;
- la fascia di Re ψ scende a circa 30 px;
- a ogni larghezza la vista salta di 20–40 px quando la nota compare o sparisce.

**Correzione:**
- Dove metterla: in una riga ad altezza fissa, riservata anche quando è vuota, oppure dentro il canvas in un angolo libero.
- Testo della nota per V = 0 e n ≥ 2: «Con V = 0 e k nella prima zona, u_k = e^{iGx}: lo stato è l'onda piana e^{i(k+G)x}.»
  - Niente rimando a sezioni non ancora disponibili.
  - Niente «schema ridotto».
- Testo della nota per lo stato degenere: dire quale combinazione si vede, per esempio «e^{iGx} ed e^{−iGx} hanno la stessa energia: qui compare la combinazione reale scelta dal calcolo».
- Colore: `psi` o neutro, non `k`.

---

## B. Problemi minori

6. **Formula viva** (`formulas.ts`): la definizione va su due righe volute, con «⟺» all'inizio della seconda. Controlla che il passaggio del mouse su e^{ikx} e su a accenda davvero k e a: lo studente non ha visto effetti.
7. **Valori a destra:** usa `white-space: nowrap` sui gruppi numero + unità, così «π/a» e la «i» di «0,71 + 0,71i» non vanno a capo da sole.
8. **«Trasla di a» a k generico.** Alla fine dell'animazione devono vedersi due curve che coincidono:
   - ψ(x + a), cioè la copia traslata, continua e sottile;
   - e^{ika}ψ(x), tratteggiata.

   Entrambe stanno nella famiglia `psi`/`realPartWave`, non in `k`: oggi una è gialla e si confonde con cos kx.

   La copia traslata di u_k nella fascia 2 deve essere visibile e coincidere con u_k.

   La scritta «ψ(x + a) = e^{ika}ψ(x)» ha un fondo. Con «Parte immaginaria» accesa non ci devono essere due tratteggi rosa uguali: dai alle curve tratti diversi o una legenda.

   Verifica l'animazione con il movimento **non** ridotto. Entrambi i revisori avevano `prefers-reduced-motion`: se non riesci a disattivarlo, dillo nel rapporto.
9. **La parentesi per q = 1 e q = 2:** oggi non si vede. Per q ≤ 2 l'etichetta va sopra la parentesi, senza fondo che copra la linea, e non esce a sinistra della cella 0.
10. **Asse E delle bande:**
    - non deve cambiare scala quando cambiano solo k o n dentro lo stesso gruppo;
    - per n = 1–2 l'intervallo copre interamente le bande 1–2 più 3 eV;
    - per n = 3–4 copre le bande 1–4;
    - dipende solo da a, V_G, V_2G e dal gruppo, con la transizione interpolata già usata da `BandPlot`;
    - la legenda va in un angolo libero, con fondo.
11. **Gerarchia della vista 1:**
    - V(x) meno dominante (ampiezza od opacità minori);
    - più altezza alla fascia di Re ψ, che a 800×700 deve restare ≥ 60 px;
    - le etichette «ioni» e «V(x)» non si sovrappongono a nessuna dimensione.
12. **Frecce dei fasori:** si attenuano con il resto quando si accende un'altra grandezza (`globalAlpha` in `drawArrow` o con un colore attenuato).
13. **Etichetta E₀** nel grafico delle bande: non si sovrappone a bande, parabola libera o guida del punto scelto (prova anche a = 6 Å e «Elettrone libero»).
14. **Guide sugli ioni:** azzurro tenue (`a`) anche a riposo.
15. **Punti equivalenti al passaggio del mouse:**
    - segnali anche su Re ψ, non solo su u_k: su u_k i valori sono uguali, su ψ differiscono per e^{ika}, ed è proprio il teorema;
    - la coordinata nel sottotitolo è centrata sullo ione, x₀ ∈ [−0,5; 0,5) a: oggi sopra uno ione scrive «x₀ = 0,99 a».
16. **Guida, testi:**
    - **Frase su a:** a cambia E₀ = ħ²π²/2m₀a². A parità di V_G, il potenziale pesa di più rispetto all'energia cinetica e u_k si deforma di più; il teorema non cambia.
    - **Periodicità che salta** (8 → 48 → 6…): ψ si ripete dopo q celle solo se ka/2π è una frazione p/q ridotta; λ = 2π/k vale qa solo per p = 1. Mettilo in «Cosa provare» o nei valori; per esempio mostra anche λ = 2π/k in Å e in celle.
    - **Bande alte:** una riga che spiega perché u_k oscilla di più nelle bande alte (con V = 0 è e^{iGx}).
    - **«Elettrone libero»:** che cosa osservare, cioè dove le bande si staccano dalla parabola (i gap ai bordi e al centro).
    - **`.foot`:** «equazione centrale a 11 onde piane» → «calcolata come in “Elettroni quasi liberi” (equazione centrale)».
17. **Miniatura nella home** (facoltativo): aggiungi un tocco del colore `psi`, l'inviluppo ±|ψ| o u_k, come le altre miniature che mostrano il colore del capitolo.

**Non fare:** il punto 14 del rapporto grafico sull'elenco della home riguarda il componente comune dei riquadri. Lascialo stare.

---

## Numeri da controllare a schermo (a = 3 Å)
- **«Figura della dispensa»:**
  - k = 0,262 Å⁻¹ = 0,25 π/a; ka = 45°; e^{ika} = 0,71 + 0,71i;
  - E = −1,03 eV, banda 1;
  - «ψ si ripete dopo 8 celle»;
  - u_k visibilmente modulata, con max/min ≈ 2,2.
- **«Bordo di zona»**, con il nuovo potenziale:
  - e^{ika} = −1, E = 0,60 eV in banda 1 e 7,08 eV in banda 2;
  - ψ reale in entrambe le bande: con «Parte immaginaria» Im ψ è piatta a zero;
  - Re ψ ha il segno alterno da una cella all'altra.
- **«Centro di zona», banda 4:** E = 66,92 eV con V_G = −3; ψ reale e non nulla.
- **«Senza potenziale», banda 1, k = 0,25 π/a:** u_k = 1; E = 0,26 eV.

## Verifica dell'autore
Come nelle regole comuni:
- typecheck, test e build;
- browser a 1280×800, 1100×800 e 800×700, senza scorrimento e con le viste ≥ 240 px da 1100×800;
- console pulita.

Per ogni punto da 1 a 17 scrivi nel rapporto: fatto / non fatto / fatto in parte, con il file e una misura o un numero letto a schermo.

## Rapporto
`reviews/gemini/30b-bloch-forma-correzioni.md`, con la struttura di `AGENTS.md`.
