# Revisione grafica — «La forma di Bloch» (`bloch-form`) e riquadro Bloch nella home

Revisore: `critico-grafico`, 2026-12-06, dopo l'incarico Gemini 30.

**Verdetto: da correggere.** Tre problemi gravi, tutti localizzati e di correzione breve.

## Condizioni della prova
- Home vista a 1440×900, 1280×800, 1100×800 e 800×700; sezione a 1280×800, 1100×800 e 800×700. Viewport riportato a «desktop» alla fine.
- Nel browser del pannello era attivo `prefers-reduced-motion` (la home scriveva «Movimento ridotto attivo»).
  - L'animazione di «Trasla di a» non si è potuta vedere: verificato solo che lo stato finale compaia subito.
  - La durata di 0,8 s (`manifest.ts`, `translateDurationSec`) e l'arresto del ciclo a fine corsa sono letti nel codice, non visti.
- Niente JavaScript: lo scorrimento è provato con la rotella; le altezze delle viste sono stime dalle schermate.
- Il `<select>` dei preset non si apre nel pannello: gli stati dei preset sono stati ricreati con cursori, frecce e clic sulle bande.
- Console pulita: solo i messaggi di Vite e di React DevTools.

## Problemi gravi
1. **Re ψ piatta a zero in alcuni stati.**
   - Stati: banda n = 2 con k = π/a («Bordo di zona», poi «+», oppure con le frecce lungo la banda); banda n = 4 con k = 0, dove anche u_k è piatta. Visti a 800×700 e 1100×800.
   - Lo stato è tutto immaginario: restano solo l'inviluppo e cos kx, e senza «Parte immaginaria» l'onda non si vede.
   - Atteso: scegliere la fase globale in modo che Re ψ abbia la norma massima (ψ reale nelle onde stazionarie), senza perdere la continuità lungo k.
   - File: `sections/bloch-form/model.ts`.
2. **Markup letterale a schermo** (`sections/bloch-form/strings.ts`):
   - titolo nei Dettagli formali «Da |c| = 1 a c = e^{ik·R} e forma in 3D» (`guide.details[1].heading`);
   - «energia E_n(k)» (`values.energy`);
   - «passa su una cella di u_k…» (`scene.realHintDefault`);
   - tooltip degli strumenti, con «u_k», «e^{ika}ψ(x)», «Im u_k e Im ψ_k», «E_k» (`tools.*Title`);
   - aria-label dei cursori «V_G», «V_{2G}» (`params`).
3. **800×700, nota di stato.**
   - Note che lo causano: «Con V = 0 nello schema ridotto…» (V = 0, n ≥ 2) oppure «Stato degenere» (V = 0, k = 0, n = 2).
   - Effetti a 800×700:
     - la nota occupa 2–3 righe dell'intestazione e schiaccia il canvas;
     - «ioni» si sovrappone a «V(x)»;
     - «cos kx» è tagliata;
     - la fascia di Re ψ scende a circa 30 px.
   - A tutte le larghezze la vista salta di 20–40 px quando la nota compare o sparisce.
   - La nota degenere va a capo dopo «(».
   - Atteso: la nota in una riga ad altezza fissa, oppure dentro il canvas.
   - File: `BlochFormSection.tsx` (riga 139, `view-note`) e `BlochRealSpace.tsx` (fasce, righe 77–87).

## Problemi minori
4. **Formula viva** (`formulas.ts`).
   - «u(x+a) = u(x) ⟺ ψ(x+a) = e^{ika}ψ(x)» va a capo dopo «=» a 1280 e a 1100, e dentro «(x + / a)» a 800.
   - Meglio due righe volute, con «⟺» all'inizio della seconda.
5. **Valori a capo nel pannello di destra.**
   - A 1100 «π/a» resta da solo a capo.
   - A 800 in «0,71 + 0,71 / i» la «i» resta da sola.
   - Serve `white-space: nowrap` sui gruppi numero + unità (`BlochFormSection.tsx`).
6. **«Trasla di a» insieme a «Parte immaginaria»** (`BlochRealSpace.tsx`, righe ~485–575).
   - Ci sono due curve rosa tratteggiate quasi uguali (Im ψ e ψ(x+a)) e due gialle (cos kx ed e^{ika}ψ).
   - e^{ika}ψ è una funzione d'onda: va nella famiglia `psi`/`realPartWave`, non in `k`.
   - La scritta «ψ(x + a) = e^{ika}ψ(x)» non ha fondo.
7. **Graffa «ψ si ripete dopo q celle» invisibile per q = 1, 2** (`BlochRealSpace.tsx`, righe 341–368). Il fondo dell'etichetta copre la linea e il testo esce a sinistra della cella 0.
8. **L'asse E delle bande cambia con lo stato scelto.**
   - Va da 0–20 a 0–25 (n = 2, k = 0) e a 0–70 (n = 4).
   - All'apertura la banda 4 è quasi tutta fuori.
   - Con n = 4 la legenda copre la banda 4.
   - Atteso: un intervallo fisso per i parametri dati, e la legenda con fondo o in un angolo libero.
9. **Gerarchia a 800×700.** V(x) domina, mentre la fascia di Re ψ è la più bassa (circa 35 px). Meno ampiezza od opacità per V, più altezza alla fascia 3 (`BlochRealSpace.tsx`, righe 83–87).
10. **Frecce dei fasori.** Non si attenuano quando si accende un'altra grandezza; probabilmente `drawArrow` ignora `globalAlpha` (`BlochRealSpace.tsx`, riga ~393).
11. **Nota degenere gialla** (`data-q='k'`). Parla dello stato: meglio `psi` o neutra (`BlochFormSection.tsx`, riga 140).
12. **Etichetta E₀ nel grafico delle bande.**
    - Si sovrappone a bande e parabola libera vicino a −π/a, con «Elettrone libero» attivo e con a = 6 Å.
    - A k = π/a, banda 1, la guida orizzontale del punto scelto le passa sopra.
13. **Guide sugli ioni.** Sono neutre a riposo e diventano `a` solo al passaggio del mouse. Le regole le vogliono in `a`: basta un azzurro tenue anche a riposo.
14. **Home, elenco al passaggio del mouse sul riquadro Bloch.** Le tre sezioni non ancora fatte sono attenuate troppo poco rispetto a «La forma di Bloch».

## Suggerimenti
- **Miniatura di Bloch** (`blochPreviews.ts`, `drawBlochResting`): è quasi tutta neutra. Un inviluppo ±|ψ| o la u_k in rosa la legherebbe all'accento `psi`.
- **Finestra in k fissa a ±1,7 Å⁻¹:** con a = 6 Å la zona occupa un terzo della larghezza; si potrebbe adattarla a π/a.
- **Punti equivalenti:** oggi il passaggio del mouse su una cella li segna solo su u_k. Segnarli anche su Re ψ mostrerebbe che ψ non si ripete.

## Cosa è a posto
- **Home:**
  - Bloch è il primo dei 7 riquadri, tutti uguali.
  - Disposizione 4 + 3 centrata a 1440, 1280 e 1100 senza scorrimento; a 800 due colonne con l'ultimo riquadro centrato.
  - Il clic porta a «La forma di Bloch».
- **Sezione:**
  - Nessuno scorrimento alle tre dimensioni nello stato iniziale.
  - Altezza delle viste (spazio reale / bande): circa 320/250 px a 1100×800 e circa 340/256 px a 1280×800.
  - La finestra resta di 9 celle quando cambia a.
- **Colori:** k giallo, a azzurro, V rosso, E verde, ψ e u rosa.
- **Numeri della «Figura della dispensa»:** tutti giusti.
  - k = 0,262 Å⁻¹ = 0,25 π/a; ka = 45°; e^{ika} = 0,71 + 0,71i.
  - «ψ si ripete dopo 8 celle».
  - π/a = 1,047 Å⁻¹; E₀ = 4,18 eV.

## Le due cose riuscite meglio
1. **Collegamento della formula viva.** Funziona in entrambi i sensi: scena, cursori, guida. I punti equivalenti di u_k sono uniti da un tratteggio in tutte le celle.
2. **Fasori con la graffa a k = 2π/8a.** Si leggono senza testo; a π/a si alternano → ←.
