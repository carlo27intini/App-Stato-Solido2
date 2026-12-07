# Revisione grafica dopo le correzioni 30b — «La forma di Bloch» (`bloch-form`)

Revisore: `critico-grafico`, 2026-12-07.

**Verdetto: approvata.** Nessun problema grave; restano difetti minori.

## Condizioni della prova
- Sezione vista a 1280×800, 1100×800 e 800×700; home a 1280×800 e 800×700.
- Stati ricreati con cursori e pulsanti, perché il `<select>` dei preset non si apre nel pannello.
- `prefers-reduced-motion` era attivo: l'animazione di «Trasla di a» non si è vista, solo lo stato finale.

## Problemi del primo rapporto
| # | Esito | Dove l'ho visto |
|---|---|---|
| 1 Re ψ piatta | risolto | Bordo di zona banda 2: E = 7,08 eV, Im ψ piatta. Centro di zona banda 4: E = 66,92 eV. |
| 2 Markup letterale | risolto | Tooltip, aria-label, «Eₙ(k)», titolo in KaTeX. |
| 3 Nota che schiaccia la scena | risolto | La riga sotto il canvas ha altezza fissa e la vista non salta. |
| 4 Formula su due righe | risolto | — |
| 5 Valori a capo | risolto | — |
| 6 Trasla + Parte immaginaria | risolto | Tre tratti distinti, legende con fondo. |
| 7 Parentesi per q = 1, 2 | risolto | — |
| 8 Asse E | risolto in parte | Fisso dentro il gruppo, ma cambia con «Elettrone libero». |
| 9 Gerarchia a 800×700 | risolto | Fascia di Re ψ fra 55 e 63 px. |
| 10 Frecce dei fasori | risolto | — |
| 11 Colore della nota | risolto | Ora è rosa. |
| 12 Etichetta E₀ | non risolto | Serve `viz/BandPlot.tsx`. |
| 13 Guide sugli ioni | risolto | — |
| 14 Elenco della home | non toccato, come previsto | — |

## Misure e console
- Nessuno scorrimento alle tre dimensioni.
- Viste ≥ 240 px da 1100×800: circa 316 e 253 px.
- Console pulita.

## Problemi minori rimasti o nuovi
1. **Passaggio del mouse su e^{ikx} nella formula principale.** Accende k solo sulla «x» dell'esponente; su «e» e su «ik» non succede nulla (`formulas.ts`).
2. **Etichette «V(x)» e «ioni»:** non si attenuano quando si accende un'altra grandezza (`BlochRealSpace.tsx`).
3. **Parentesi «ψ si ripete dopo 8 celle»:** resta accesa passando su u (`BlochRealSpace.tsx`).
4. **Formula viva:** passando su u o su ψ si accendono tutti i termini ψ e u. Serve `data-part` in `ui/katex.ts`.
5. **Legende di «Trasla di a»:** coprono creste di Re ψ e di uₖ a 800×700 (`BlochRealSpace.tsx`).
6. **Legenda delle bande con «Elettrone libero»:** copre le bande 3–4 con V = 0 e con a = 6 Å (`viz/BandPlot.tsx` / `energyWindow`).
7. **Asse E con «Elettrone libero»:** il margine per la legenda cambia la scala, da 0–70 a 0–100 nel gruppo 3–4 (`model.ts` / `viz/BandPlot.tsx`).
8. **Etichetta E₀:** si sovrappone alle curve per n = 3–4, con «Elettrone libero» e con a = 6 Å. Disturba poco (`viz/BandPlot.tsx`).
9. **Nota degenere a 800×700:** tocca il bordo inferiore della vista (`blochForm.css`).
10. **A capo nel testo:**
    - virgola a inizio riga nei Dettagli formali;
    - formule spezzate dopo «=» nella guida;
    - «celle» da sola a 800.
11. **Preferenza personale:** nel preset iniziale la banda 1 è quasi piatta nell'asse da 0 a 20 eV.

## Le due cose riuscite meglio
1. Re ψ modulata e sempre visibile; ψ reale con il segno alterno al centro e al bordo di zona.
2. La riga informativa ad altezza fissa con i punti equivalenti su uₖ e su ψ.
