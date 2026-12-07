# Revisione grafica — «Anello di N atomi e k permessi» (`bloch-ring`)

Revisore: `critico-grafico`, 2026-12-07, dopo l'incarico 31.

**Verdetto: da correggere.** Due difetti gravi, entrambi testo sovrapposto nella vista «k permessi». Si correggono con poco. Il resto funziona e i numeri sono giusti.

## Condizioni della prova
- Server già attivo su localhost:5173. Sezione aperta dalla home a 1280×800, 1100×800 e 800×700. Nessun file modificato.
- Le schermate a 1280 e a 1100 arrivano ridotte (×0,62 e ×0,73), quindi i dettagli piccoli li ho controllati a 800×700, che arriva a grandezza piena.
- Il pannello non ha uno strumento per eseguire codice nella pagina: le misure sono stimate dalle schermate, non lette dal DOM. La regia le ha prese dal DOM: 341/315 px a 1280×800, 306/283 px a 1100×800, 255/235 px a 800×700, senza scorrimento della pagina.
- `prefers-reduced-motion` quasi certamente attivo. In tre prove «Fai il giro» era già allo stato finale alla prima schermata, e cambiando N l'anello non si è mai visto interpolare. Non ho visto il movimento: giudico solo gli stati finali.

## Misure e console
- **Scorrimento della pagina:** nessuno alle tre dimensioni, provato con la rotellina sulla colonna centrale. A 800×700 neanche la colonna centrale scorre: la riga «Banda n» entra appena. Scorre solo la colonna destra, come previsto.
- **Altezza delle viste a 1100×800:** Anello circa 305 px (riquadro di disegno circa 250); k permessi circa 300. Tutte e due sopra i 240 px.
- **Altezza delle viste a 800×700:** riquadri di disegno circa 200 e 180 px.
- **Console:** pulita in tutti gli stati, compresa la guida con «Dettagli formali» aperti. Nessun markup letterale.
- **Numeri a schermo:** coincidono con l'incarico.
  - All'apertura: Δk = 0,262 Å⁻¹ = 0,25 π/a; C = 0,71 + 0,71i; E = 0,13 eV; «8 livelli, 16 posti».
  - s = 4: C = −1,00.
  - s = 5: 1,309 Å⁻¹ = 1,25 π/a ↦ −0,785 Å⁻¹ = −0,75 π/a.
  - N = 2 e N = 32: 4 e 64 posti.
  - k = −0,38 π/a: −0,398 Å⁻¹, giunzione aperta.

## Problemi gravi
1. **L'etichetta «k (Å⁻¹)» è tagliata e tocca «2π/a».** A 800×700 è tagliata dal bordo inferiore del riquadro e illeggibile. A 1100 e a 1280 è intera, ma l'esponente tocca «2π/a», che le sta subito sopra. Causa: l'asse k sta a h − 0,41·margine e l'etichetta 29 px più sotto, con il margine minimo di 66 px. File: `AllowedKPlot.tsx`, `buildFrames` e la riga di `s.scene.kAxis`.
2. **L'arco del ripiegamento attraversa la scritta della quota Δk.** Con N = 8, per s = 6 e s = 7, l'arco tratteggiato passa sopra «Δk = 2π/(Na)», a 1100×800 e a 800×700; vale anche in banda 2. Per s = 5 la sfiora a circa 4 px. File: `AllowedKPlot.tsx`, `arcPeakY` e l'ordine di disegno: la quota è disegnata prima dell'arco.

## Problemi minori
1. **L'anello è piccolo.** A 1100×800 è largo circa 120 px in un riquadro di 540×255. Le frecce di fase sono lunghe circa 9 px; a N = 32 circa 7,5 px e si fondono in una corona gialla puntinata, così il verso della fase non si legge. Il raggio arriva al più al 74 % del massimo, e con N = 8, a = 3 Å a circa il 70 % di quel valore. File: `RingView.tsx`, `maxOuterR`, `baseR`, `dialR` ≤ 12.
2. **Un colore per due cose.** Giunzione, «giunzione», «e^{ikNa} ≠ 1», k non ammesso sull'asse e sulla banda usano il colore di V_G. Il cursore V_G, nello stesso pannello, è dello stesso corallo. File: `RingView.tsx:74`, `AllowedKPlot.tsx:87`.
3. **L'asse k arriva fino a 2π/a.** La prima zona occupa circa il 64 % della larghezza, e il terzo destro resta vuoto finché s ≤ N/2. La scritta «1,25π/a ↦ −0,75π/a» galleggia a metà altezza, circa 80 px sopra la freccia, staccata da lei.
4. **Colonna destra.**
   - A 800×700 k, k ridotto e Δk vanno a capo su due righe ciascuno.
   - k ridotto con «(ripiegato da k > π/a)» va su tre righe; a 1280 su due.
   - «C = e^{i2πs/N}» va a capo già a 1100×800, non solo a 800.
   - Passando a s > N/2 il pannello si allunga di una riga e la guida scende.
   - File: `BlochRingSection.tsx`, `formulas.ts`.
5. **Tutti e due gli strumenti attivi con k non ammesso.** In cima all'anello si accavallano in circa 25 px: cerchio rosso del giro, tratteggio, due punti, freccia sfasata, «giunzione» e freccia dell'atomo 0. Il salto quasi non si legge (`RingView.tsx`).
6. **Stato finale di «Fai il giro».** L'arco giallo di 3 px copre la circonferenza e le frecce gialle. Che la freccia «sia tornata dov'era» lo dice solo il testo «C⁸ = 1».
7. **Arco «x + Na ≡ x».** È nel colore di ψ ed è l'unico oggetto rosa dell'anello, mentre Re ψ è bianca. Resta acceso anche passando su a. Preferenza: un neutro.
8. **Quota della seconda definizione.** «Δk = 2π/Na = 2π/L» ha le frazioni piccole del testo in riga: a 800 si legge a fatica (`formulas.ts`).
9. **Passaggio del mouse su V_G.** Si spegne tutto, anche le bande, che pure dipendono da V_G.
10. **La «a» sull'anello.** L'etichetta tocca la cresta dell'onda per s = 4 e per N = 32 (`RingView.tsx`).
11. **A capo nella guida.**
    - «(» a fine riga: «per s = 1 (», «torna dov'era (»;
    - «(r. 762–» spezzato;
    - formule spezzate dopo «+» nei Dettagli formali (`strings.ts`).
12. **Due cerchi vuoti di significato diverso** sull'asse quando s > N/2: −π/a (stesso stato di π/a, non contato) e il k non ridotto.

**Colori nominati dalla guida:** corrispondono. Frecce gialle sì; onda bianca sì (bianco azzurrato); atomi grigi sì, ma sono puntini di circa 3 px in parte coperti dalla base delle frecce.

## Le due cose riuscite meglio
1. **Il collegamento fra le viste.**
   - Il clic su un punto delle bande o dell'asse sceglie s e banda (s = 6, banda 2, E = 9,49 eV) e l'anello si aggiorna subito.
   - Passando su k si accendono insieme s, C e Δk nella formula, nella guida e nel selettore di s.
2. **L'onda sull'anello fa vedere la quantizzazione.**
   - Ha s lobi per s piccolo, quattro lobi alterni al bordo di zona, tre lobi per s = 5 (dal k ridotto).
   - Con «k qualunque» la giunzione si apre in modo evidente.
   - La riga di nota ad altezza fissa evita ogni salto della scena.
