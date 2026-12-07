# Revisione grafica dopo le correzioni 31b — «Anello di N atomi e k permessi» (`bloch-ring`)

Revisore: `critico-grafico`, 2026-12-07.

**Verdetto: da correggere.** C'è un solo problema grave: a 800×700 le etichette C^j di fine giro si sovrappongono. Si corregge con poco. Tutti e due i problemi gravi del primo rapporto sono risolti.

## Condizioni della prova
- Server già attivo su localhost:5173. Sezione aperta dalla home a 1280×800, 1100×800 e 800×700. Nessun file modificato.
- Le schermate a 1280 e a 1100 arrivano ridotte (×0,62 e ×0,73). I dettagli li ho controllati a 800×700, che arriva a grandezza piena.
- Non posso eseguire codice nella pagina: le misure sono stimate dalle schermate. `prefers-reduced-motion` era attivo, quindi di «Fai il giro» ho visto solo lo stato finale.

## Problemi del primo rapporto
| # | Esito | Dove l'ho visto |
|---|---|---|
| G1 Etichetta dell'asse k | risolto | «k (π/a)» a destra dell'asse, intera a 800×700; c'è la tacca sotto 2. |
| G2 Arco sopra la quota Δk | risolto | Quota Δk sotto l'asse. N = 8 con s = 5, 6, 7 in banda 1 e 2, N = 32 con s = 17 e 31: nessun incrocio. La scritta del ripiegamento sta sul vertice dell'arco, con il fondo. |
| 1 Anello piccolo | risolto | A 1100: cerchio degli atomi di circa 158 px di diametro, frecce di circa 20 px con N = 8 e di circa 10 px con N = 32, distinte. Gli atomi si vedono. |
| 2 Colore di V_G usato per altro | risolto | Giunzione, crocette e nota in colori neutri. |
| 3 Asse k fino a 2π/a | non toccato, come previsto | La scritta del ripiegamento non galleggia più. |
| 4 Colonna destra | risolto | Valori su una riga a 1280 e a 1100, su due a 800. «⟹ C = …» va su una riga sua. La guida resta ferma passando da s = 4 a s = 5. |
| 5 Due strumenti insieme | risolto in parte | «giunzione» ora sta fuori, con la linea di richiamo. In circa 30 px restano il cerchio del giro (ora bianco), due punti bianchi, il tratteggio, la freccia gialla e la freccia tratteggiata bianca: il salto si legge, ma a fatica. |
| 6 Stato finale di «Fai il giro» | risolto in parte | Le C^j compaiono anche con il movimento ridotto e l'arco sta sotto le frecce. Ma le etichette si sovrappongono: vedi il grave nuovo. |
| 7 Arco «x + Na ≡ x» | risolto | Grigio; si spegne passando su ψ e si accende passando su a. |
| 8 Quota Δk con frazioni piccole | risolto | Frazioni leggibili. |
| 9 Passaggio del mouse su V_G | non toccato, come previsto | — |
| 10 «a» sulla cresta dell'onda | risolto | Provato con s = 4 e con N = 32. |
| 11 A capo nella guida | risolto in parte | «dov'era (C⁸ = 1)» e «(r. 762–765)» ora sono a posto. Restano a 1100: «vicini (» e «conteggio (» a fine riga; «(C =» / «0,71 + 0,71i)»; «C =» / «−1»; «V̄ =» / «0». Nei Dettagli formali: «ψ(x +» / «a)» in tre punti. |
| 12 Due cerchi vuoti diversi | risolto | Il k fuori zona ha un cerchio tratteggiato. |

## Misure e console
- **Scorrimento:** nessuno alle tre dimensioni, provato con la rotellina sulla colonna centrale.
- **Altezza delle viste:** a 1100×800 circa 300 e 280 px; a 800×700 circa 255 e 235 px. La regia le ha lette dal DOM: 306 e 283 px a 1100×800.
- **Console:** nessun errore e nessun avviso; solo i messaggi informativi di Vite e React DevTools.
- **Numeri a schermo:** coincidono con l'incarico.
  - s = 5: E = 2,09 eV in banda 1 e 6,73 eV in banda 2, con 3 e 5 lobi e le frecce uguali.
  - V_G = 0, s = 4: 4,18 eV in tutte e due le bande, con la nota. La nota compare anche per s = 0 in banda 2.
  - k = −0,38 π/a: C = 0,37 − 0,93i, E = 0,46 eV.
- **Nota degenere a 800×700:** va su due righe e sta nei 34 px, con circa 4 px di margine.

## Problema grave nuovo
- **Etichette C^j sovrapposte a 800×700 (`RingView.tsx`, passo 6).**
  - **Con N = 32:** «C²» copre l'«1» di «C³² = 1», e si legge «C³² = |C²».
  - **Con N = 11–12:** «C¹¹» tocca «C¹² = 1».
  - **A 1100 e a 1280:** le etichette restano separate, con circa 5 px di distanza.
  - **Cosa ci si aspetterebbe:** nessuna sovrapposizione anche a 800×700. Per esempio, per N > 12 si può togliere l'etichetta sull'atomo 0, che il centro già ripete, oppure portarla fuori dall'anello.

## Problemi minori rimasti o nuovi
1. **Quota Δk sui numeri dell'asse con N = 2–4.** Le stanghette della quota passano sopra «0» (N = 2 e 3) e sopra «1» (N = 2 e 4); lo «0» sembra «ø». File: `AllowedKPlot.tsx`, scelta di `j0`.
2. **C^N = 1 ripetuto.** Con N = 8, «C⁸ = 1» compare sull'atomo 0 e al centro, a circa 20 px di distanza. Per N > 12 al centro si legge in colonna «C¹³ = 1 / N = 13 / C¹³ = 1». In più lo ripetono la riga di nota e i valori.
3. **Le etichette C^j interrompono l'onda Re ψ.** Il loro fondo taglia la curva per s = 4 e per s = 6 in banda 1.
4. **Colori delle note.** La riga cambia colore con lo stato: giallo per il giro, rosa per il ripiegamento, verde per la degenerazione, neutro per lo stato non ammesso, grigio a riposo.
   - Il colore da solo non dice di che nota si tratta.
   - Il colore della nota tinge anche i simboli. Nella nota rosa k, C e G sono rosa; nella nota verde V e k sono verdi. Altrove k e C sono gialli: questo va contro «un colore = una grandezza», ed è un difetto.
   - Proposta: testo neutro, e ogni simbolo nel colore della sua grandezza tramite `\htmlData`, come nella guida. Scegliere il neutro come colore di base è una mia preferenza.
5. **Formula viva: righe che non si attenuano.** Le definizioni spezzate sono formule separate, e l'attenuazione vale per una formula alla volta.
   - Passando su ψ o su a, la riga «⟹ C = e^{i2πs/N}» resta accesa.
   - Passando su ψ, resta accesa anche la riga di Δk.
   - File: `BlochRingSection.tsx`. Correzione possibile: una sola formula viva su due righe.
6. **La guida si sposta a 800×700.** La riga «giro completo Cᴺ» va su due righe a riposo e su una con il giro attivo o con k non ammesso: la guida sale di circa 15 px.
7. **Scritta del ripiegamento a 800×700.** Sta sul bordo inferiore del grafico delle bande e a 1–2 px dai punti della banda 1 (N = 8, s = 6 e 7). Con N = 32 e s = 17 il cerchio tratteggiato in 1,06 π/a tocca il punto pieno di π/a.

## Le due cose riuscite meglio
1. **Con N = 8 e s = 5 la scena mostra il ripiegamento.** Le frecce restano uguali, l'onda passa da 3 a 5 lobi, e la nota dice «stesso stato» e «lo decide la banda». L'anello ora è grande e le frecce si leggono anche con N = 32.
2. **La vista «k permessi» è pulita in tutti i casi di ripiegamento provati.** La quota Δk sta sotto l'asse, la scritta sta sul vertice dell'arco, il cerchio tratteggiato distingue il k fuori zona, e l'etichetta «k (π/a)» è coerente con le tacche.
