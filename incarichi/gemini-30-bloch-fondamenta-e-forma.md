# Incarico Gemini 30 — Capitolo «Teorema di Bloch»: fondamenta e sezione «La forma di Bloch» (`bloch-form`)

**Ruolo: autore.** Primo incarico del capitolo, prima degli incarichi 31–33. Regole comuni: `incarichi/gemini-bloch-regole-sezioni.md`, da leggere prima di questo file.

L'incarico ha tre parti, da fare in quest'ordine:
- **A.** Fisica.
- **B.** Infrastruttura del capitolo.
- **C.** Sezione.

Consegna solo con tutte e tre verdi.

## Permessi di questo incarico (in aggiunta alle regole comuni)
Solo per questo incarico puoi toccare i file comuni qui sotto, **solo nelle righe indicate**, rileggendo ogni file subito prima di modificarlo. Nessuno lo riscrive per intero.

È un'eccezione decisa dalla regia con l'accordo dell'utente (2026-12-06). Per `AGENTS.md` valgono come «righe indicate nell'incarico»: non è un conflitto con le regole.
- `src/renderer/src/physics/bloch.ts` e `physics/bloch.test.ts`: file nuovi.
- `src/renderer/src/physics/index.ts`: una riga, `export * from './bloch'`.
- `src/renderer/src/sections/bloch.ts`: nuovo, il registro del capitolo.
- `src/renderer/src/sections/registry.ts`: import del registro, spread nella lista, il capitolo in `CHAPTERS` e in `ALL_CHAPTERS`.
- `src/renderer/src/strings.ts`: titolo del capitolo, i quattro titoli di sezione, il `footnote`.
- `src/renderer/src/home/`:
  - `HomeScreen.tsx`: il riquadro e il commento in testa;
  - `home.css`: solo la griglia;
  - `blochPreviews.ts` e `blochPreviews.test.ts`: file nuovi.
- `src/renderer/src/sections/bloch-form/`: la sezione.

## A. Fisica: `physics/bloch.ts`
TypeScript puro, niente React né DOM. Ogni funzione ha un commento con la riga della dispensa da cui viene. Si appoggia a `centralEquation1d.ts` (`CentralSolution1D`, `blochCoefficients`) e a `emptyLattice.ts` (`foldToFirstZone1D`), senza duplicarli.

Funzioni richieste: i nomi sono fissi, i dettagli dei tipi sono tuoi.
- **`blochWave1D(solution, band, xs, options?)`**, con `options = { labelShift?: number; phase?: number }`. Restituisce:
  - `label`: l'etichetta k + mG in Å⁻¹, con m = `labelShift` (default 0);
  - `u`: u_{k+mG}(x) campionata, parte reale e immaginaria. È u_k(x) = Σ_G c_G e^{iGx} moltiplicata per e^{−imGx};
  - `psi`: ψ(x) = e^{ikx}u_k(x), che **non dipende da m** (r. 795–803);
  - `density`: |ψ|², con media 1 su una cella, come `blochDensity1D`.

  `phase` (rad) moltiplica tutto per e^{iφ} e serve alla continuità lungo k (regole comuni, «Segno e fase di u_k»). Normalizzazione: Σ|c_G|² = 1, quindi u_k ha |u|² di media 1.
- **`blochOverlap1D(solA, bandA, solB, bandB)`**: Σ_G c_A*(G) c_B(G) sugli indici G comuni, come numero complesso. Il modello lo usa per scegliere `phase` tra un k e il successivo.
- **`translationPhase1D(k, a, cells = 1)`**: e^{ik·cells·a} come [re, im] (r. 617–620).
- **`repetitionCells(k, a, maxCells = 48)`**: il più piccolo q ≥ 1 con e^{ikqa} = 1, a tolleranza 1e-9; `null` se non esiste fino a `maxCells`. Per k = 2π/8a dà 8 (didascalia della figura, r. 566).
- **`allowedBlochK(cells, a)`**: per s = 0…N−1, `{ s, k: 2πs/Na, kReduced }`. `kReduced` sta in (−π/a, π/a] e viene da `foldToFirstZone1D` (r. 640–647, 719–729).
- **`momentumRemainder1D(solution, band, xs, labelShift = 0)`**: [p̂ψ − ħ(k+mG)ψ]/ħ in Å⁻¹. Vale e^{i(k+mG)x}·(1/i)·du_{k+mG}/dx = Σ_G c_G (G − m·2π/a) e^{i(k+G)x}, campionato come parte reale e immaginaria (r. 658–661).
- **`blochRatioTest1D(f, period, xs, tolerance = 1e-9)`**:
  - `f: (x) => [re, im]` è la funzione candidata.
  - Calcola ρ(x) = f(x+period)/f(x) nei punti `xs`. Salta i punti dove |f(x)| o |f(x+period)| stanno sotto 1e-6 del massimo e li segna come `NaN`.
  - Restituisce:
    - `ratioRe`, `ratioIm` (Float64Array);
    - `isBloch`: ρ costante entro `tolerance` relativa **e** |ρ| = 1;
    - `ratio`: [re, im] oppure `null`;
    - `kReduced`: la fase di ρ divisa per `period`, in (−π/period, π/period]; `null` se non è Bloch;
    - `maxDeviation`.

  Serve all'incarico 33 (esercizio E4, r. 2449 e 2484).

Test in `physics/bloch.test.ts`. Ognuno cita nel nome la riga della dispensa o il limite analitico.
1. V = 0 (fourier tutti nulli), a = 3 Å, k = 0,25π/a:
   - banda 1: u_k ≡ 1 in ogni punto (r. 557);
   - banda 2: |u| ≡ 1 e u = e^{iGx} con G = −2π/a, cioè il ramo libero e^{i(k−2π/a)x}.
2. V_G = −0,5 eV, V_2G = −0,2 eV, a = 3 Å, per tre valori di k e le bande 1–3:
   - ψ(x+a) = e^{ika}ψ(x) entro 1e-10;
   - u(x+a) = u(x);
   - |ψ(x+a)|² = |ψ(x)|² (r. 569–572).
3. k = 2π/8a con V_G ≠ 0: ψ(x+8a) = ψ(x), ψ(x+4a) = −ψ(x), `repetitionCells` = 8 (r. 566).
4. Etichetta k + G:
   - `blochWave1D` con `labelShift` = −1, 0, 1 dà lo stesso `psi` entro 1e-12;
   - `u` cambia per il fattore e^{−imGx} (r. 795–803).
5. `allowedBlochK(8, 3)`:
   - 8 valori distinti;
   - `kReduced`/(π/a) = 0; 0,25; 0,5; 0,75; 1; −0,75; −0,5; −0,25;
   - passo Δk = 0,2618 Å⁻¹ = 2π/Na (`verifica_bloch.py`, E10).
6. `blochRatioTest1D` sull'E4 (r. 2484), con a = 1:
   - cos(πx/a) → Bloch, ρ = −1, k = π/a;
   - e^{3iπx/a} → Bloch, ρ = −1, k ridotto = π/a;
   - cos(πx/2a) → non Bloch;
   - lo stesso cos(πx/2a) con `period` = 2a → Bloch, ρ = −1;
   - sin(2πx/a) → ρ = 1, k = 0;
   - e^{0,3iπx/a}(1 + e^{2iπx/a}) → k = 0,3π/a;
   - e^{iπx²/a²} → **non** Bloch, anche se |f|² è periodica (r. 762–765).
7. `momentumRemainder1D`:
   - V = 0, banda 1, `labelShift` 0 → resto nullo;
   - V = 0, banda 2 con l'etichetta del suo ramo libero → nullo;
   - V_G = −0,5 eV → resto non nullo (r. 653–661).
8. Velocità con le funzioni esistenti (`centralEquationBand` + `groupVelocity`):
   - V = 0, a = 3 Å, k = π/2a, banda 1 → v = ħk/m₀ = 6,06·10⁵ m/s (r. 698);
   - V_G = −0,5 eV → |v(π/a)| < 10³ m/s, contro 1,21·10⁶ m/s dell'elettrone libero in π/a. La base dell'equazione centrale non è simmetrica attorno a π/a, quindi non pretendere lo zero esatto.
9. Reticolo vuoto, a = 3 Å (r. 877–880):
   - in k = 0 le prime energie sono 0; 16,71 (×2); 66,85 eV;
   - in k = π/a sono 4,18 (×2); 37,60 (×2) eV.

## B. Infrastruttura del capitolo
1. **`sections/bloch.ts`**, sul modello di `sections/crystallography.ts`. `BLOCH_CHAPTER_ID = 'bloch'` e `BLOCH_SECTIONS` con quattro voci, in quest'ordine:
   - `bloch-form`: «La forma di Bloch», con il componente;
   - `bloch-ring`: «Anello di N atomi e k permessi», `null`;
   - `bloch-momentum`: «Quasi-impulso, k + G e velocità», `null`;
   - `bloch-test`: «È una funzione di Bloch?», `null`.

   Commento in testa: «l'autore di ciascuna sezione tocca solo la sua riga».
2. **`strings.ts`**:
   - `chapters.bloch: 'Teorema di Bloch'`;
   - `sections.blochForm`, `blochRing`, `blochMomentum`, `blochTest` con i titoli sopra;
   - nel `footnote`, «Teorema di Bloch (x/4)» come primo capitolo.
3. **`registry.ts`**:
   - `...BLOCH_SECTIONS` in `SECTIONS`;
   - in `CHAPTERS` il capitolo `bloch` **per primo**, `accentQuantity: 'psi'`;
   - in `ALL_CHAPTERS` per primo, `status: 'active'`, `defaultSectionId: 'bloch-form'`.

   `DEFAULT_SECTION_ID` resta `empty-lattice`. Non toccare le righe degli altri capitoli.
4. **Home.**
   - **`HomeScreen.tsx`.** Riquadro `ActiveChapterCard` come **primo** elemento della griglia, con `accentQuantity="psi"` e le sezioni filtrate per `chapterId === 'bloch'`. Aggiorna il commento in testa: sette capitoli, Bloch primo.
   - **`blochPreviews.ts`.** Miniature con il callback `draw`, come `home/crystalPreviews.ts`; colori solo da `ui/theme.ts`.
     - Riposo: lo schizzo della figura `bloch`, cioè gli ioni, Re ψ = cos(kx)·u_k su 8 celle con k = 2π/8a, e cos kx tratteggiata.
     - Anteprima, una per sezione nell'ordine del registro:
       - le tre fasce V, u_k, Re ψ;
       - l'anello di 8 atomi con le frecce di fase;
       - due punti k e k + G alla stessa energia su bande periodiche;
       - ψ(x) e ψ(x+a) con il rapporto piatto.
   - **`blochPreviews.test.ts`.** Come `crystalPreviews.test.ts`: id nell'ordine del registro, ogni schizzo disegna senza errori a 320×150 e 120×60.
   - **Griglia (`home.css`).** Con sette riquadri e la griglia attuale a tre colonne la home scorrerebbe a 1100×800. Quindi:
     - **da 1100 px:** 4 + 3, con la seconda riga centrata; per esempio `grid-template-columns: repeat(8, 1fr)`, ogni riquadro `span 2`, il quinto che parte dalla colonna 2;
     - **da 640 a 1099 px:** 2 colonne, con l'ultimo riquadro centrato (`repeat(4, 1fr)`, `span 2`, il settimo alla colonna 2);
     - **sotto 640 px:** una colonna.

     Allarga `max-width` di `.home-content` se serve, perché i riquadri non scendano sotto ~250 px di larghezza a 1100 px.

     Misure richieste:
     - a 1100×800 e 1280×800 la home non scorre (`scrollHeight` = `clientHeight` di `.home-screen`);
     - a 1440×900 tutto resta centrato;
     - il passaggio del mouse sul riquadro Bloch mostra le quattro sezioni, le tre non fatte attenuate;
     - il clic porta a «La forma di Bloch».

## C. Sezione «La forma di Bloch» (`bloch-form`)
**Dispensa:** r. 524–636 (enunciato, figura `bloch`, dimostrazione con gli operatori di traslazione, approfondimento). Figura: `materiale/parte3/figs/bloch.tex`.

### Che cosa deve capire lo studente
1. In un potenziale periodico l'autostato è un'**onda piana modulata**: ψ_k = e^{ikx}u_k, con u_k uguale in ogni cella. e^{ikx} dice come l'elettrone si propaga, u_k com'è fatto dentro la cella attorno agli ioni (r. 552–558).
2. Forma equivalente: da una cella alla successiva ψ si moltiplica per la stessa fase, ψ(x+a) = e^{ika}ψ(x), cioè Tψ = e^{ika}ψ (r. 549–550, 620).
3. **ψ non è periodica**; lo sono u_k e |ψ|². ψ è periodica solo per k = 0, o per k pari a un vettore reciproco (r. 569–572).
4. Senza potenziale u_k = 1 (banda più bassa): u_k è ciò che il potenziale aggiunge all'onda piana (r. 557).

### Viste (2)
**Vista 1 — «Spazio reale»** (principale, canvas proprio `BlochRealSpace.tsx`). Finestra fissa in **celle**, non in Å: x ∈ [−0,5a, 8,5a], ioni in x = 0…8a, così la figura della dispensa ci sta tutta. Tre fasce sulla stessa ascissa, come la figura:
1. **V(x)** e gli ioni (colore `VG`), con il passo a segnato. Fascia bassa.
2. **u_k(x)**: Re continua, Im tratteggiata (Im solo con lo strumento «Parte immaginaria»); colore `psi`. Le celle sono separate da guide verticali. Passando con il mouse su una cella, la stessa porzione di u_k si accende in **tutte** le celle: è uguale ovunque.
3. **Re ψ_k(x)** (tono `realPartWave`), con l'inviluppo ±|ψ| (riempimento leggero `psi`, periodico) e l'onda cos kx tratteggiata (colore `k`, ampiezza 1), come nella figura.
   - Una fila di **fasori** sopra la fascia, uno per ione: freccia all'angolo k·na (colore `k`) rispetto alla cella 0.
   - Tra due fasori vicini l'etichetta «×e^{ika}».
   - Se `repetitionCells` ≤ 8, una parentesi graffa sopra le celle indica «ψ si ripete dopo q celle».

**Strumento «Trasla di a»** (`ToolToggle` che fa partire un'animazione di 0,8 s):
- la copia di ψ(x+a) scivola di una cella verso sinistra, tratteggiata;
- a fine corsa le si sovrappone e^{ika}ψ(x), e coincidono;
- intanto in u_k la copia traslata coincide con u_k;
- nel pannello dei valori si accende «Tψ = e^{ika}ψ».

Con `prefers-reduced-motion` si mostra subito lo stato finale.

**Vista 2 — «Bande E_n(k)»** (`viz/BandPlot.tsx`, `nearlyFreeBands` su `zonePath1D(a, …)`, 4 bande):
- lo stato scelto (n, k) come punto;
- clic e trascinamento con `onPick`, frecce della tastiera con `onNudge`;
- la parabola libera E_k (`compare`, tono `Ek`) attivabile con lo strumento «Elettrone libero».

### Parametri e stato all'apertura
Parametri:
- **a**: 2–6 Å, passo 0,1, default 3.
- **V_G**: −3…+3 eV, default −1,0.
- **V_2G**: −1,5…+1,5 eV, default −0,5. Le buche si stringono sugli ioni, come nella figura.
- **k**: cursore in unità π/a, da −1 a 1 a **passi di 1/24**, così `repetitionCells` ha senso; anche il clic sulle bande si arrotonda al passo. Default 0,25: è k = 2π/8a della figura.
- **n**: `Stepper` da 1 a 4, default 1.

All'apertura: preset «Figura della dispensa».

`PresetMenu`:
- «Figura della dispensa»: k = 2π/8a, n = 1, V_G = −1, V_2G = −0,5;
- «Senza potenziale»: V_G = V_2G = 0;
- «Bordo di zona»: k = π/a, ψ(x+a) = −ψ(x);
- «Centro di zona»: k = 0, e^{ika} = 1, ψ periodica.

Note sui preset:
- con V = 0 e n ≥ 2 una nota: «nello schema ridotto u = e^{iGx}: è l'onda piana e^{i(k+G)x}, vedi “Quasi-impulso, k + G e velocità”»;
- agli incroci degeneri (V = 0, k = 0 o ±π/a, n ≥ 2): «stato degenere: qualunque combinazione va bene».

Ogni cambio è interpolato: `useTweened` sui parametri e continuità di fase con `blochOverlap1D`.

### Formula viva
- **Principale:** ψ_{nk}(x) = e^{ikx} u_{nk}(x).
  - ψ e u in `psi`;
  - k in `k`;
  - n accende lo `Stepper`.
- **Definizioni:**
  - u_{nk}(x+a) = u_{nk}(x) ⇔ ψ_{nk}(x+a) = e^{ika} ψ_{nk}(x), con a in `a`;
  - Tψ = e^{ika}ψ.
- **Valori sotto la formula:**
  - k in Å⁻¹ e in π/a;
  - ka in rad e in gradi;
  - e^{ika} = cos ka + i sin ka, con due decimali;
  - E_n(k) in eV;
  - «ψ si ripete dopo q celle», oppure «oltre 48 celle»;
  - E₀ = ħ²π²/2m₀a².

### Scheda guida (`GuidePanel`)
- **L'idea:** onda piana per funzione periodica; il teorema usa solo la periodicità di V e non dice nulla sulle energie, che vengono dai modelli (r. 526–528).
- **Parametri:** k sceglie quanto gira la fase da una cella all'altra; V_G e V_2G deformano u_k sugli ioni; a cambia la cella, non la forma del teorema.
- **Cosa provare:**
  1. Con «Figura della dispensa» conta le celle prima che ψ si ripeta.
  2. Con «Senza potenziale» u_k diventa piatta; poi aumenta |V_G|.
  3. Con «Bordo di zona» premi «Trasla di a»: ψ cambia segno a ogni cella.
- **Dettagli formali**, chiuso:
  - la dimostrazione con gli operatori di traslazione in 8 passi (r. 585–628), da |c| = 1 a c = e^{ika};
  - l'approfondimento «da |c| = 1 a c = e^{i**k**·**R**}» (r. 631–636);
  - la forma in 3D, ψ(**r**+**R**) = e^{i**k**·**R**}ψ(**r**);
  - l'osservazione «la funzione d'onda non è periodica» (r. 569–572);
  - il collegamento con «Elettroni quasi liberi»: al bordo ψ_c e ψ_s sono funzioni di Bloch con k = π/a (r. 1457–1462).
- **`.foot`:** il potenziale a coseno è un esempio scelto dall'app; la figura della dispensa usa buche più strette.

### Numeri da controllare a schermo (a = 3 Å)
- π/a = 1,047 Å⁻¹; E₀ = 4,18 eV (r. 878).
- «Figura della dispensa»:
  - k = 0,262 Å⁻¹ = 0,25 π/a;
  - ka = 0,785 rad = 45°;
  - e^{ika} = 0,71 + 0,71i;
  - «ψ si ripete dopo 8 celle».
- «Senza potenziale», banda 1, k = 0,25 π/a: u_k = 1 ovunque; E = 0,26 eV (= ħ²k²/2m₀).
- «Bordo di zona»: e^{ika} = −1; ψ reale con il segno alterno da una cella all'altra.

### Da evitare
- ε al posto di E;
- «impulso» per ħk;
- «ψ periodica»;
- fasori che saltano di segno muovendo k;
- la finestra in Å che cambia il numero di celle visibili al variare di a.

## Rapporto
`reviews/gemini/30-bloch-forma.md`, con la struttura di `AGENTS.md` e delle regole comuni. In più:
- l'esito dei test della parte A, uno per uno;
- le misure della home (1100×800, 1280×800, 1440×900);
- le misure della sezione (1280×800, 1100×800, 800×700).
