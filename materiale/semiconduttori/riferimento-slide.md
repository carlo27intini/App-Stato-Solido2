# Riferimento rapido — Semiconduttori (Slide del corso + integrazione testi)

Estratto strutturato dai due pacchetti di slide del professore (*Semiconduttori — Parte 1*, 30 slide; *Semiconduttori — Parte 2*, 38 slide), integrato con i riferimenti standard usati nel corso (**Ashcroft–Mermin** Cap. 28 e Appendice B; **Kittel** Cap. 8; **Hofmann** Cap. 7; **Grosso–Parravicini** Cap. 13; **Ibach–Lüth** Cap. 12/13) e allineato alle convenzioni del progetto ([progetto.md](../../progetto.md), `materiale/parte3/dispensa.tex`, `materiale/parte4/dispensa.tex`).

---

## 1. Mappa dei contenuti delle slide del professore

### Parte 1 (30 slide) — Semiconduttori intrinseci, potenziale chimico e portatori

1. **Definizione di semiconduttore vs metallo e isolante** (slide 1–6, Hofmann Cap. 7, Fig. 7.1, Tab. 7.1):
   - La conducibilità $\sigma$ varia di oltre 27 ordini di grandezza nei solidi e dipende fortemente da $T$: non basta da sola a definire un semiconduttore.
   - A $T = 0\text{ K}$, in un isolante/semiconduttore il potenziale chimico $\mu$ cade in una regione proibita con densità degli stati $g(E) = 0$ (banda di valenza VB completamente piena, banda di conduzione CB completamente vuota); nei metalli $g(E_F) \neq 0$.
   - A $T \neq 0$ la distribuzione di Fermi–Dirac presenta una «soft zone» di larghezza $\approx 4k_B T \approx 100\text{ meV}$ attorno a $\mu$ a $300\text{ K}$. Convenzionalmente si parla di **semiconduttore** per $E_g \lesssim 3\text{ eV}$ e di **isolante** per gap maggiori.
   - **Tabella 7.1 (gap a temperatura ambiente)**:
     - Semiconduttori: InSb ($0{,}18\text{ eV}$), InAs ($0{,}36\text{ eV}$), Ge ($0{,}67\text{ eV}$), Si ($1{,}11\text{ eV}$), GaAs ($1{,}43\text{ eV}$), CdSe ($1{,}74\text{ eV}$), SiC ($2{,}36\text{ eV}$).
     - Isolanti: Diamante ($5{,}5\text{ eV}$), $\text{MgF}_2$ ($11\text{ eV}$).

2. **Significato termodinamico del potenziale chimico $\mu$** (slide 7, 13; Ashcroft–Mermin Appendice B, eq. B.1–B.7):
   - Insieme gran canonico: $\mu = F(N+1,V,T) - F(N,V,T) = (\partial f/\partial n)_T = G/N = (\partial u/\partial n)_s = -T(\partial s/\partial n)_u$.
   - Nei metalli $E_F$ (ultimo livello occupato a $T=0$) e $\mu(T)$ quasi coincidono; nei semiconduttori $\mu$ cade nel gap (dove non esistono stati permessi) e dipende sensibilmente da $T$ e dal drogaggio: è quindi più rigoroso parlare di **potenziale chimico $\mu(T)$** (anche se in letteratura molti chiamano $E_F$ il livello di Fermi dipendente da $T$).

3. **Neutralità di carica e stima qualitativa di $\mu$** (slide 8–9, Fig. 7.1c–d):
   - Gli elettroni eccitati in CB provengono dalla VB: nel caso intrinseco $n = p$.
   - Se $\mu$ fosse vicino al massimo di valenza (VBM), molti stati della VB si svuoterebbero ma pochissimi elettroni raggiungerebbero la CB (carica netta positiva); se fosse vicino al minimo di conduzione (CBM), carica netta negativa → nell’intrinseco $\mu$ deve trovarsi vicino a metà gap.

4. **Trasporto in VB e CB: elettroni e lacune** (slide 10–12, 17–19; Fig. 7.2, Fig. 6.16, Fig. 7.3):
   - Una banda completamente piena non conduce ($\delta k = (e/\hbar)\mathcal{E}\tau$ sposta gli stati ma per simmetria $\sum \mathbf{v}_n(\mathbf{k}) = 0$).
   - Equazioni semiclassiche: $\hbar \dot{\mathbf{k}} = -e\mathcal{E}$, $v_g = \frac{1}{\hbar}\frac{dE}{dk}$, $m^* = \hbar^2 \left(\frac{d^2 E}{dk^2}\right)^{-1}$.
   - In CB (vicino al minimo): $q = -e$, $m_e^* > 0$, accelerazione $a = (-e)\mathcal{E}/m_e^*$.
   - In VB (vicino al massimo, curvatura negativa): elettroni con $q = -e$ e $m^* < 0$ sono equivalenti a **lacune** con carica positiva $q = +e$ e massa efficace positiva $m_h^* = -m^* > 0$, accelerazione $a = e\mathcal{E}/m_h^*$.

5. **Modello parabolico, densità degli stati $g_{C,V}(E)$ e approssimazione non degenere** (slide 14–27, eq. 7.1–7.6):
   - **Zero delle energie**: al massimo della banda di valenza, $E_V = 0$ e $E_C = E_g$ (coerente con `kDotP.ts` e `materiale/parte4/dispensa.tex`).
   - Dispersioni paraboliche:
     $$E(\mathbf{k}) = E_g + \frac{\hbar^2 k^2}{2m_e^*} \quad (\text{CB}), \qquad E(\mathbf{k}) = -\frac{\hbar^2 k^2}{2m_h^*} \quad (\text{VB})$$
   - Densità degli stati (per unità di energia, con fattore 2 di spin incluso):
     $$g_C(E) = \frac{V}{2\pi^2}\left(\frac{2m_e^*}{\hbar^2}\right)^{3/2}(E - E_g)^{1/2} \quad (E > E_g), \qquad g_V(E) = \frac{V}{2\pi^2}\left(\frac{2m_h^*}{\hbar^2}\right)^{3/2}(-E)^{1/2} \quad (E < 0)$$
   - Nota sulle bande indirette (Si, Ge) vs dirette (GaAs): ai fini delle densità integrate $n$ e $p$, conta la distribuzione in energia e non la posizione in $\mathbf{k}$ dei minimi (integrando su più valli equivalenti, vedi §3 sull’integrazione con Kittel / Ashcroft–Mermin).
   - Integrali esatti dei portatori:
     $$n = \frac{1}{V}\int_{E_C}^\infty g_C(E)\,f(E,T)\,dE, \qquad p = \frac{1}{V}\int_{-\infty}^{E_V} g_V(E)\,[1 - f(E,T)]\,dE$$
   - **Caso non degenere** (approssimazione di Boltzmann, valida per $E_g - \mu \gg k_B T$ e $\mu \gg k_B T$, cioè $3k_B T$ o più dentro il gap):
     $$f(E,T) \approx e^{-(E-\mu)/k_B T} \ (\text{CB}), \qquad 1 - f(E,T) \approx e^{(E-\mu)/k_B T} \ (\text{VB})$$
   - Usando $\int_0^\infty x^{1/2} e^{-x}\,dx = \sqrt{\pi}/2$:
     $$n = N_{\text{eff}}^C(T)\,e^{-(E_g - \mu)/k_B T}, \qquad p = N_{\text{eff}}^V(T)\,e^{-\mu/k_B T}$$
     con densità effettive degli stati ($N_C, N_V$ nei testi di elettronica e Tab. 13.1):
     $$N_{\text{eff}}^C(T) = 2\left(\frac{2\pi m_e^* k_B T}{h^2}\right)^{3/2} = 2\left(\frac{m_e^* k_B T}{2\pi\hbar^2}\right)^{3/2}, \qquad N_{\text{eff}}^V(T) = 2\left(\frac{2\pi m_h^* k_B T}{h^2}\right)^{3/2}$$

6. **Legge di azione di massa e concentrazione intrinseca** (slide 28–30):
   - Il prodotto $np$ è **indipendente da $\mu$**:
     $$np = N_{\text{eff}}^C N_{\text{eff}}^V e^{-E_g/k_B T} = 4\left(\frac{k_B T}{2\pi\hbar^2}\right)^3 (m_e^* m_h^*)^{3/2} e^{-E_g/k_B T}$$
   - Per l’intrinseco ($n_i = p_i = \sqrt{np}$):
     $$n_i = p_i = 2\left(\frac{k_B T}{2\pi\hbar^2}\right)^{3/2}(m_e^* m_h^*)^{3/4} e^{-E_g/2k_B T}$$
   - **Ordini di grandezza a confronto** (con $N_{\text{eff}}^C \sim 10^{25}\text{ m}^{-3}$ nella stima di slide 29, contro metalli Tab. 5.1 $\sim 10^{28}\text{ m}^{-3}$):
     - InSb ($E_g = 0{,}18\text{ eV}$): $n_i \approx 2\times 10^{22}\text{ m}^{-3}$ ($150\text{ K}$), $6\times 10^{23}\text{ m}^{-3}$ ($300\text{ K}$).
     - Si ($E_g = 1{,}11\text{ eV}$): $n_i \approx 4\times 10^{6}\text{ m}^{-3}$ ($150\text{ K}$), $2\times 10^{16}\text{ m}^{-3}$ ($300\text{ K}$).
     - Diamante ($E_g = 5{,}5\text{ eV}$): $n_i \approx 6\times 10^{-68}\text{ m}^{-3}$ ($150\text{ K}$), $1\times 10^{-21}\text{ m}^{-3}$ ($300\text{ K}$).

---

### Parte 2 (38 slide) — $\mu(T)$, misure sperimentali, drogaggio, trasporto e modello idrogenoide quantistico

1. **Posizione di $\mu(T)$ nell’intrinseco** (slide 1–2):
   - Uguagliando $n = p$:
     $$\mu(T) = \frac{E_g}{2} + \frac{3}{4}k_B T\ln\!\left(\frac{m_h^*}{m_e^*}\right)$$
   - A $T = 0\text{ K}$ (o se $m_e^* = m_h^*$): $\mu = E_g/2$. Poiché tipicamente $m_h^* > m_e^*$, al crescere di $T$ il potenziale chimico sale sopra la metà del gap per mantenere $n = p$.

2. **Misura sperimentale di $E_g$ e $m^*$** (slide 2–7, Fig. 7.4, Tab. 7.3):
   - **Assorbimento ottico**: nei materiali a gap diretto (es. GaAs) forte assorbimento per $h\nu \ge E_g$.
   - **Risonanza di ciclotrone** (eq. 7.16): in campo magnetico statico $B$, orbite circolari con pulsazione $\omega_c = \frac{eB}{m^*}$; livelli quantizzati di Landau $E_n = E_0 + (n+\frac{1}{2})\hbar\omega_c$; assorbimento risonante di onda RF quando $\omega_{\text{RF}} = \omega_c$.
   - **Tabella 7.3 (masse efficaci in unità di $m_0$)**:
     - Ge: $m_e^*/m_0 = 0{,}60$, $m_h^*/m_0 = 0{,}28$
     - Si: $m_e^*/m_0 = 0{,}43$, $m_h^*/m_0 = 0{,}54$
     - CdSe: $m_e^*/m_0 = 0{,}13$, $m_h^*/m_0 = 0{,}45$
     - InSb: $m_e^*/m_0 = 0{,}015$ ($0{,}014$ in slide 7), $m_h^*/m_0 = 0{,}39$ ($0{,}4$)
     - InAs: $m_e^*/m_0 = 0{,}026$ ($0{,}022$ in slide 7), $m_h^*/m_0 = 0{,}41$ ($0{,}4$)
     - GaAs: $m_e^*/m_0 = 0{,}065$, $m_h^*/m_0 = 0{,}50$
     - Confronto con metalli (slide 7): Na ($1{,}2$), Cu ($0{,}99$), Sb ($0{,}85$).

3. **Drogaggio $n$ e $p$ e modello idrogenoide semplice** (slide 8–13, Fig. 7.5, Fig. 7.6, eq. 7.17–7.18):
   - Densità atomica del Si: $\approx 5\times 10^{28}\text{ m}^{-3}$ ($5\times 10^{22}\text{ cm}^{-3}$); $n_i(300\text{ K}) \approx 1{,}5\times 10^{16}\text{ m}^{-3}$ ($1{,}5\times 10^{10}\text{ cm}^{-3}$) → basta ~1 impurità su $10^{12}$ atomi di Si per dominare i portatori! Limite tecnologico di purezza $\sim 10^{18}\text{ m}^{-3}$ ($10^{12}\text{ cm}^{-3}$).
   - **Donatori** (gruppo V in Si/Ge: P, As, Sb): 4 elettroni nei legami $sp^3$, il 5° legato debolmente allo ione positivo → livello $E_d$ appena sotto CBM.
   - **Accettori** (gruppo III in Si/Ge: B, Al, Ga, In): accettano un elettrone dalla VB creando una lacuna legata allo ione negativo → livello $E_a$ appena sopra VBM.
   - Modello idrogenoide in mezzo dielettrico $\varepsilon_s$ (o $\varepsilon_r$) con massa efficace $m^*$:
     $$\varepsilon_d = E_c - E_d = \mathrm{Ry}\cdot \frac{m_e^*/m_0}{\varepsilon_s^2} \approx 13{,}606\text{ eV}\cdot \frac{m_e^*/m_0}{\varepsilon_s^2}, \qquad a_d = a_0\,\frac{\varepsilon_s}{m_e^*/m_0}$$
     Con i valori delle slide per Si ($\varepsilon_{\text{Si}} = 11{,}7$, $m_e^* = 0{,}43\,m_0$): $\varepsilon_d \approx 43\text{ meV}$ ($\approx 40\text{ meV}$), $a_d \approx 27\,a_0$ (oppure $\approx 30\text{ meV}$ e $40\,a_0$ in Grosso–Parravicini con $m_c^*/m_0 \approx 0{,}3$).

4. **Regimi in temperatura del semiconduttore drogato e legge di azione di massa** (slide 13–20, Fig. 7.7, Fig. 13.8):
   - Condizione di neutralità di carica:
     $$n + N_A^- = p + N_D^+$$
   - Tre regimi per un semiconduttore di tipo $n$ (con $N_D$ donatori e $N_A = 0$):
     1. **Freeze-out** (bassa $T$, $k_B T \ll \varepsilon_d$): donatori quasi non ionizzati, $\mu$ tra $E_d$ e CBM, $\ln n$ vs $1/k_B T$ ha pendenza $-\varepsilon_d/2$ (nell’ipotesi $N_A = 0$).
     2. **Regione estrinseca / di saturazione** ($T$ intermedie, es. $\sim 125\text{–}400\text{ K}$ per Si tipico): quasi tutti i donatori ionizzati, $n \approx N_D \gg n_i$, stabile con $T$ (chiave operativa dei dispositivi); $\mu(T)$ scende progressivamente verso $E_g/2$.
     3. **Regione intrinseca** (alta $T$, $n_i \gtrsim N_D$): domina l’eccitazione banda-banda, $\ln n$ vs $1/k_B T$ ha pendenza $-E_g/2$, $\mu \to E_g/2$ (+ termine logaritmico delle masse).
   - **Legge di azione di massa nel drogato**: $np = n_i^2$ resta valida in regione estrinseca finché vale l’approssimazione non degenere. I portatori **minoritari** sono soppressi ($p = n_i^2 / N_D \ll n_i$) per ricombinazione elettrone–lacuna, ma restano essenziali per i dispositivi (diodi, transistor).

5. **Effetto Hall e conducibilità elettrica** (slide 21–25, eq. 7.19):
   - Coefficiente di Hall $R_H$ dà segno e densità dei portatori dominanti ($R_H < 0$ per tipo $n$, $R_H > 0$ per tipo $p$; spiega anche $R_H > 0$ in metalli come Bi dove $E_F$ è vicino a un massimo di banda).
   - **Conducibilità** (eq. 7.19):
     $$\sigma = e\,(n\mu_e + p\mu_h), \qquad \mu_{e,h} = \frac{e\tau_{e,h}}{m_{e,h}^*}$$
   - Dipendenza da $T$: nei metalli $n$ è costante e $\tau(T)$ cala per scattering fononico → $\sigma$ cala con $T$; nei semiconduttori intrinseci la crescita esponenziale di $n,p$ domina sul calo della mobilità → $\sigma$ cresce con $T$ (mentre in regione estrinseca a $n \approx N_D$ costante può anche calare leggermente come in un metallo!).

6. **Trattazione quantistica dei livelli di impurità (Grosso–Parravicini, Cap. 13)** (slide 26–38, eq. 13.9–13.16, Tab. 13.1, Fig. 13.4–13.5 + dimostrazioni del professore):
   - Hamiltoniana con impurità: $\left[\frac{\mathbf{p}^2}{2m_0} + V(\mathbf{r}) + V_I(\mathbf{r})\right]\phi(\mathbf{r}) = E\phi(\mathbf{r})$.
   - Espansione sugli autostati di Bloch del cristallo perfetto $\phi(\mathbf{r}) = \sum_{n'\mathbf{k}'} A_{n'}(\mathbf{k}')\psi_{n'}(\mathbf{k}',\mathbf{r})$ → sistema integrale accoppiato (eq. 13.12a–b):
     $$[E_n(\mathbf{k}) - E]A_n(\mathbf{k}) + \sum_{n'\mathbf{k}'} U_{nn'}(\mathbf{k},\mathbf{k}')A_{n'}(\mathbf{k}') = 0, \qquad U_{nn'}(\mathbf{k},\mathbf{k}') = \int \psi_n^*(\mathbf{k},\mathbf{r})\,V_I(\mathbf{r})\,\psi_{n'}(\mathbf{k}',\mathbf{r})\,d\mathbf{r}$$
   - Approssimazione a singola banda parabolica di conduzione ($E_c(\mathbf{k}) = E_c + \hbar^2 k^2/2m_c^*$) e potenziale d’impurità liscio su scala della cella elementare ($U(\mathbf{k},\mathbf{k}') \approx \frac{1}{V}\int e^{-i(\mathbf{k}-\mathbf{k}')\cdot\mathbf{r}} V_I(\mathbf{r})\,d\mathbf{r}$).
   - **Funzione inviluppo (envelope function)** $F(\mathbf{r}) = \frac{1}{\sqrt{V}}\sum_{\mathbf{k}} A(\mathbf{k})e^{i\mathbf{k}\cdot\mathbf{r}}$ e dimostrazione dell’equazione effettiva nello spazio reale (eq. 13.14–13.15):
     $$\left[-\frac{\hbar^2}{2m_c^*}\nabla^2 + V_I(\mathbf{r})\right]F(\mathbf{r}) = (E - E_c)F(\mathbf{r}), \qquad V_I(r) = -\frac{e^2}{4\pi\varepsilon_0\varepsilon_s r} \ \text{(SI)}$$
     *(Nota: Grosso–Parravicini scrive $-e^2/\varepsilon_s r$ in unità gaussiane; in SI compare $1/4\pi\varepsilon_0$, risultato numerico identico: $\mathrm{Ry}\cdot(m_c^*/m_0)/\varepsilon_s^2$).*
   - **Tabella 13.1 — Proprietà di Si, Ge, GaAs a 300 K** (Grosso–Parravicini):

| Grandezza | Si | Ge | GaAs |
|---|---|---|---|
| Struttura e passo reticolare $a$ (Å) | Diamante, $5{,}431$ | Diamante, $5{,}646$ | Zincoblenda, $5{,}653$ |
| Gap $E_g$ (eV) | $1{,}12$ (indiretto) | $0{,}66$ (indiretto) | $1{,}43$ (diretto) |
| Affinità elettronica $\chi$ (eV) | $4{,}01$ | $4$ | $4{,}07$ |
| Masse efficaci elettroni ($m_0$) | $m_l^*=0{,}98,\; m_t^*=0{,}19$ | $m_l^*=1{,}64,\; m_t^*=0{,}082$ | $m^*=0{,}063$ |
| Masse efficaci lacune ($m_0$) | $m_{lh}^*=0{,}16,\; m_{hh}^*=0{,}49$ | $m_{lh}^*=0{,}044,\; m_{hh}^*=0{,}28$ | $m_{lh}^*=0{,}09,\; m_{hh}^*=0{,}48$ |
| Valli equivalenti CB ($M_c$) | $6$ | $4$ | $1$ |
| $N_C$ ($\text{cm}^{-3}$) | $2{,}9\times 10^{19}$ | $1{,}04\times 10^{19}$ | $4{,}4\times 10^{17}$ |
| $N_V$ ($\text{cm}^{-3}$) | $1{,}1\times 10^{19}$ | $6{,}1\times 10^{18}$ | $8{,}2\times 10^{18}$ |
| $n_i = p_i$ ($\text{cm}^{-3}$) | $1{,}02\times 10^{10}$ | $2{,}4\times 10^{13}$ | $5\times 10^{6}$ |
| Costante dielettrica statica $\varepsilon_s$ | $11{,}7$ | $16$ | $13{,}2$ |
| Mobilità $\mu_n, \mu_p$ ($\text{cm}^2/\text{V}\cdot\text{s}$) | $1450,\; 500$ | $3800,\; 1800$ | $8500,\; 400$ |
| Diffusione $D_n, D_p$ ($\text{cm}^2/\text{s}$) | $37{,}5,\; 13$ | $98,\; 47$ | $220,\; 10$ |

   - **Energie di ionizzazione sperimentali (Fig. 13.5, Ramdas & Rodriguez 1981, in meV)**:
     - **Si** ($E_g = 1{,}12\text{ eV}$): donatori P ($45{,}59$), As ($53{,}76$), Sb ($42{,}74$), Bi ($70{,}98$), Li ($31{,}24$); accettori B ($45{,}71$), Al ($70{,}18$), Ga ($74{,}05$), In ($156{,}90$).
     - **Ge** ($E_g = 0{,}66\text{ eV}$): donatori P ($12{,}88$), As ($14{,}18$), Sb ($10{,}45$), Bi ($12{,}75$), Li ($8{,}1$); accettori B ($10{,}82$), Al ($11{,}15$), Ga ($11{,}32$), In ($11{,}96$), Tl ($13{,}43$).

---

## 2. Integrazione con i materiali esistenti del corso e i testi di riferimento

### Collegamento con le dispense già presenti (`parte3` e `parte4`)
- `materiale/parte3/dispensa.tex` (§§9, 13): introduce già $E_g$, il modello semiclassico ($\hbar\dot{\mathbf{k}} = -e[\boldsymbol{\mathcal{E}} + \mathbf{v}\times\mathbf{B}]$, con $\boldsymbol{\mathcal{E}}$ per il campo elettrico per distinguerlo dall'energia $E$), la massa efficace $m^*$ e le lacune $m_h = -m^*$.
- `materiale/parte4/dispensa.tex` (§§3, 5): la sezione *Metodo k·p* (`src/renderer/src/sections/k-dot-p/`) usa già lo zero dell'energia al VBM ($E_V = 0$, $E_C = E_g$) e i preset GaAs ($E_g = 1{,}43\text{ eV}$), InSb ($0{,}18\text{ eV}$), Ge ($0{,}66\text{ eV}$), Si ($1{,}12\text{ eV}$), collegandosi direttamente alle tabelle di questo capitolo.

### Precisazioni da Ashcroft–Mermin (Cap. 28) e Kittel (Cap. 8)
Per rendere i calcoli numerici completi e coerenti senza discrepanze tra i due libri e le slide:
1. **Massa efficace della densità degli stati ($m_{de}^*, m_{dh}^*$) per bande multivalle e degeneri (Kittel Cap. 8, Ashcroft–Mermin Cap. 28)**:
   - Nei semiconduttori reali con $M_c$ valli ellissoidali equivalenti (es. Si: $M_c = 6$; Ge: $M_c = 4$):
     $$m_{de}^* = M_c^{2/3}\,(m_l^* m_t^{*\,2})^{1/3}$$
     (Per Si: $6^{2/3}(0{,}98\cdot 0{,}19^2)^{1/3} \approx 1{,}08\,m_0$, che dà $N_C \approx 2{,}8\text{–}2{,}9\times 10^{19}\text{ cm}^{-3}$ a $300\text{ K}$, in accordo esatto con la Tabella 13.1 delle slide! Con il singolo valore $0{,}43\,m_0$ della Tab. 7.3 di Hofmann si ha invece un modello isotropo semplificato.)
   - Per la banda di valenza (lacune pesanti + leggere):
     $$m_{dh}^* = \bigl((m_{hh}^*)^{3/2} + (m_{lh}^*)^{3/2}\bigr)^{2/3}$$
     (Per Si: $(0{,}49^{3/2} + 0{,}16^{3/2})^{2/3} \approx 0{,}55\,m_0$, molto vicino allo $0{,}54\,m_0$ della Tab. 7.3 di Hofmann!)
2. **Statistica esatta di ionizzazione delle impurità (Ashcroft–Mermin Cap. 28, eq. 28.30–28.35)**:
   - Un livello donatore può ospitare $0$ oppure $1$ elettrone (con spin $\uparrow$ o $\downarrow$; la doppia occupazione è vietata dalla repulsione coulombiana locale $U$). Quindi nel gran canonico compare il **fattore di degenerazione di spin $g_d = 2$**:
     $$n_d = N_D\,\frac{1}{\frac{1}{2}e^{(E_d - \mu)/k_B T} + 1}, \qquad N_D^+ = N_D - n_d = N_D\,\frac{1}{1 + 2e^{(\mu - E_d)/k_B T}}$$
   - Analogamente per i livelli accettori (degenerazione $g_a = 4$ per le bande di valenza $J=3/2$, oppure $g_a = 2$ nel modello a singola banda):
     $$N_A^- = N_A\,\frac{1}{1 + g_a\,e^{(E_a - \mu)/k_B T}}$$
   - Risolvendo numericamente l'equazione di neutralità $n(\mu,T) + N_A^-(\mu,T) = p(\mu,T) + N_D^+(\mu,T)$ (anche con gli integrali esatti di Fermi–Dirac $F_{1/2}$ quando $\mu$ si avvicina alle bande o nel caso quasi-degenere), si ottengono in modo continuo e rigoroso tutti e tre i regimi (freeze-out → estrinseco → intrinseco) mostrati in Fig. 7.7 e Fig. 13.8 delle slide.
3. **Relazione di Einstein per trasporto diffusivo** (presente implicitamente in Tab. 13.1 delle slide tramite $\mu_{n,p}$ e $D_{n,p}$):
   $$\frac{D}{\mu} = \frac{k_B T}{e} \quad (\approx 25{,}85\text{ mV a }300\text{ K})$$
   Verificabile sui numeri di Tab. 13.1: per Si, $D_n/\mu_n = 37{,}5/1450 \approx 0{,}0259\text{ V}$; $D_p/\mu_p = 13/500 = 0{,}0260\text{ V}$.
