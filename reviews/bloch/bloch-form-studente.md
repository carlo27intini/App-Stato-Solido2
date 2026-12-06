# Prova dello studente — «La forma di Bloch» (`bloch-form`)

Revisore: `studente`, 2026-12-06, dopo l'incarico Gemini 30.

**Verdetto: da correggere.**

## Condizioni della prova
- Pannello fisso a 1024×768, con schermate ridotte a 800×600.
- Il `<select>` dei preset non si poteva comandare: i preset sono stati ricreati a mano con i cursori.
- Le etichette della scena sono state lette anche in `strings.ts`.

## 1. Che cosa ho capito
- u_k ha il periodo a: i punti equivalenti hanno la stessa altezza in ogni cella. Senza potenziale, in banda 1, è piatta.
- ψ = e^{ikx}u_k non è periodica: passando da una cella alla successiva prende il fattore e^{ika}, che ha modulo 1. Per questo |ψ|² è periodica e ψ no.
- e^{ika} è l'autovalore di T. I fasori ruotano di ka da uno ione al successivo.
- Per k = 2π/8a la fase accumulata in 8 celle è 2π, quindi ψ si ripete dopo 8 celle.
- Al bordo di zona e^{ika} = −1 e ψ si ripete dopo 2 celle. A k = 0 ψ è periodica.

## 2. Che cosa mi ha confuso
- **Preset «Figura della dispensa»:** Re ψ è quasi un coseno puro e u_k quasi piatta. La modulazione non si vede; l'anteprima della home invece la mostra.
- **Striscia «u_k(x)»:** non dice se è u_k, Re u_k o |u_k| e non ha la linea dello zero.
  - Con «Parte immaginaria» compare un tratteggio senza etichetta.
  - Applicando la didascalia della dispensa (Re ψ = cos kx · u_k) le curve non tornano, soprattutto al bordo di zona.
- **Fascia viola attorno a Re ψ:** non ha etichetta.
- **Passaggio del mouse su ψ nella formula:** si accendono insieme ψ e u_k, come se fossero la stessa cosa.
- **Periodicità che salta:** muovendo k di un solo scatto il numero di celle salta (8 → 48 → 6 → 16 → 24 → 48 → 4), senza spiegazione e senza legame con λ = 2π/k.

## 3. Stati in cui la figura non diceva niente o sembrava sbagliata
- **Stato iniziale:** si vede una sinusoide quasi pura.
- **«Trasla di a» a k generico:** compare una sola copia tratteggiata, e non si vede che coincide con e^{ika}ψ. Non c'è nessuna copia di u_k. L'animazione non si è vista.
- **Banda 2 o bordo di zona:** u_k cambia radicalmente e nessuna scritta lo spiega.
- **V = 0 in banda 2:**
  - la nota rimanda a una sezione non ancora disponibile;
  - usa «schema ridotto» senza introdurlo;
  - spinge fuori l'etichetta «cos kx».
- **V = 0, banda 2, k = 0:** la nota «Stato degenere» non dice quale combinazione è mostrata.
- **a = 6 Å:** ψ si concentra sugli ioni, ma la guida dice che a cambia solo la scala.

## 4. La scheda guida
Aiuta: «L'idea» è fedele alla dispensa e i tre «Cosa provare» funzionano.

Manca:
- una riga «come leggere la scena»;
- che cosa sono i fasori;
- un invito a confrontare i punti equivalenti su u_k e su ψ;
- come vedere la modulazione;
- perché la periodicità salta;
- che cosa guardare con «Elettrone libero».

Pesa: nella nota in fondo, «equazione centrale a 11 onde piane» è gergo non ancora introdotto.

## 5. Cosa è servito di più
1. I fasori con la parentesi e i numeri della formula viva che cambiano con k; il passaggio del mouse su k.
2. I tre casi limite: k = 0, V = 0, bordo di zona con «Trasla di a».

## Problemi
**Gravi**
1. Preset «Figura della dispensa»: la modulazione di Re ψ da parte di u_k non si vede.
2. Striscia u_k:
   - mostra solo la parte reale senza dirlo e senza linea dello zero;
   - ψ e u_k si accendono insieme;
   - la didascalia della dispensa non torna con le curve.

**Minori**
3. La fascia ±|ψ| non ha etichetta.
4. Punti equivalenti:
   - sono segnati solo su u_k;
   - sopra uno ione il sottotitolo dice «x₀ = 0,99 a».
5. «Trasla di a» a k generico: la coincidenza non si vede e manca la copia di u_k.
6. I fasori non sono mai definiti.
7. Il salto della periodicità non è spiegato.
8. Bande alte e note per V = 0:
   - u_k cambia senza spiegazione;
   - la nota rimanda a una sezione non disponibile;
   - «schema ridotto» non è introdotto;
   - l'etichetta «cos kx» viene tagliata.
9. La frase della guida su a è smentita a 6 Å.
10. La nota degenere non dice quale combinazione è mostrata.
11. Il passaggio del mouse su e^{ikx} e su a nella formula non produce nulla.
12. «Elettrone libero»:
    - la legenda copre la banda alta;
    - la guida non dice cosa osservare.
13. Gergo nella nota in fondo alla guida.
14. A 1024×768 la fascia di Re ψ è alta circa 25 px.
