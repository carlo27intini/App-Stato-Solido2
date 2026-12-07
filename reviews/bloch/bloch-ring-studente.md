# Prova dello studente — «Anello di N atomi e k permessi» (`bloch-ring`)

Revisore: `studente`, 2026-12-07, dopo l'incarico 31.

**Verdetto: da correggere.** C'è un solo problema grave, sul ripiegamento con s = 5. Il resto funziona bene.

## Che cosa ho capito
Chiudo N celle ad anello. Dopo N passi di a torno al punto di partenza, quindi ψ(x+Na) = ψ(x). Un passo moltiplica ψ per C: le frecce gialle girano dello stesso angolo da un atomo al successivo. Il giro intero moltiplica per C^N, che deve valere 1. Quindi C è una radice N-esima dell'unità e k = 2πs/Na: sono N valori, distanti 2π/Na. Se scelgo un k fuori da questa griglia, l'onda non si richiude e resta un salto nel punto di giunzione: la quantizzazione nasce da lì. Ogni banda ha N livelli e 2N posti con lo spin. a e V_G cambiano la forma delle bande, non il numero degli stati. −π/a e π/a sono lo stesso stato perché danno lo stesso C = −1. Questo però l'ho dedotto io confrontando la riga «fattore di passo C»: la sezione non lo dice.

Le due cose che mi hanno aiutato di più:
- «k qualunque», con la giunzione rossa;
- il clic su −π/a, che seleziona π/a e unisce i due punti con una linea tratteggiata.

## Risposte alle domande
1. **Perché N valori:** sì, in meno di un minuto. Che ±π/a siano lo stesso stato lo vedo dal cerchio vuoto, dal clic su −π/a e dal cursore a −1,00 π/a, che dà k_rid = +1,00 π/a. Il perché non è scritto da nessuna parte.
2. **«Fai il giro»:** solo in parte. `prefers-reduced-motion` è attivo: vedo soltanto lo stato finale, cioè la scritta «giro completato in 8 passi: C⁸ = 1» e C⁸ = 1 al centro. C, C², … non compaiono mai.
3. **«k qualunque»:** sì. È lo strumento migliore della sezione. Funziona bene anche insieme a «Fai il giro»: con un k non permesso la scritta dice che dopo N passi la fase non torna e che e^{ikNa} ≠ 1.
4. **Ripiegamento:** come cambio di etichetta sì (freccia tratteggiata, scritta «ripiegato da k > π/a»). I 3 lobi no: vedi il problema grave.
5. **Conteggio:** sì. Ci sono il contatore sotto il grafico e la riga «stati per banda». Con N = 32 i punti si infittiscono e i conti diventano 32 livelli e 64 posti.
6. **Guida e «Dettagli formali»:** sì, sono coerenti con le r. 638–647 e 707–766. Il refuso della slide 14 è spiegato bene: dice dove sta l'errore (e^{−ikx}e^{ika} = e^{−ik(x−a)}) e da quale convenzione dipende il segno finale.
7. **Che cosa mi ha confuso:** vedi i problemi qui sotto.

## Problema grave
G1. **s = 5, N = 8, banda 1.**
- Che cosa succede: la formula viva dice «vettore d'onda k = 1,25 π/a», ma l'onda sull'anello ha 3 lobi. Nessun testo lo spiega. Passando per caso alla banda 2, con lo stesso s e lo stesso k_rid, compaiono 5 lobi.
- Il rischio: credere che e^{i1,25πx/a} ed e^{−i0,75πx/a} siano la stessa onda. In realtà coincidono solo sugli atomi (le frecce infatti non cambiano). La differenza e^{i2πx/a} è periodica e finisce in u_k, e quale onda si vede dipende dalla banda.
- Che cosa mi avrebbe aiutato: in «Cosa provare», una frase come «con s = 5 passa dalla banda 1 alla 2: le frecce restano uguali, l'onda passa da 3 a 5 lobi». Servirebbe anche come spiegazione del perché ±π/a sono lo stesso stato.

## Problemi minori
1. **«Fai il giro» con movimento ridotto** (il più importante dei minori): non resta nessuna traccia statica dei passi C^j. La guida non dice che la freccia sull'atomo j vale C^j, che basterebbe a ricostruirli.
2. **Perché ±π/a sono lo stesso stato:** la guida non lo spiega. Nei «Dettagli formali» è solo affermato: «danno lo stesso stato e si contano una sola volta».
3. **Formula viva, riga di Kittel:** con la finestra a 1024 px, «C =» resta a fine riga ed e^{i2πs/N} va a capo, in piccolo.
4. **Colore di ψ:** nella formula è violetto, nella scena l'onda è bianca. Passando su ψ si attenuano le frecce, ma l'onda resta bianca.
5. **Guida, «Come leggere la scena»:** in e^{ikja} l'indice j non è introdotto. Inoltre non c'è nessun riferimento al piano complesso (→ = fase 0): chi non ha visto la sezione precedente può leggere le frecce come direzioni nello spazio.
6. **Formula viva, passaggio del mouse:** su C, k, s o Δk si accendono tutti e quattro insieme, quindi non riesco a isolare C.
7. **N dispari (N = 9):** non c'è nessun punto a ±π/a. È giusto, ma niente lo dice.
8. **N = 32:** l'anello cresce poco e a schermo gli atomi si avvicinano con a fisso a 3 Å, come se a diminuisse. Eppure la guida dice «l'anello si allarga».
9. **«k qualunque»:**
   - i valori permessi sono segnati solo sull'asse in basso, non sulla traccia del cursore;
   - spegnendo lo strumento, s salta al valore permesso più vicino senza avviso (da 0,37 π/a a s = 1).
10. **V_G = 0, s = 4:** le bande 1 e 2 sono degeneri (4,18 eV) e la scena mostra un'onda stazionaria. Le dimostrazioni valgono «per stati non degeneri», ma qui non c'è nessuna nota.
11. **s = 1, N = 8:** l'onda a un lobo sembra solo un cerchio spostato. Il cerchio grigio, che fa da zero per Re ψ, non ha etichetta.
12. **«Dettagli formali», Born–von Karman:** la frase «rendendo reali i coefficienti x_i» è coerente con la r. 634, ma non dice x_i = m_i/N_i, che è proprio il conteggio.
13. **Refusi:**
    - «i N valori» invece di «gli N valori»;
    - «conteggio ( N atomi», con uno spazio dopo la parentesi;
    - «La forma di Bloch» è citata come testo semplice, non come collegamento (la dimostrazione con gli operatori comunque c'è).
14. **Asse k:** l'etichetta dice «k (Å⁻¹)», ma le tacche sono in π/a. «2π/a» compare a destra senza tacca.

**Nota sulla prova:** per lo strumento le schermate erano a 800×600, e i dettagli dell'anello (frecce, giunzione) erano piccoli. L'indice laterale non si chiudeva, perché il pulsante era fuori dalla vista.
