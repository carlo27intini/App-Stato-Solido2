# Seconda prova dello studente — «Anello di N atomi e k permessi» (`bloch-ring`)

Revisore: `studente`, 2026-12-07, dopo le correzioni 31b.

**Verdetto: approvata.** G1 è risolto e non vedo nuovi problemi gravi. Prima di tutto andrebbe sistemata la nota sugli stati degeneri (problema 1 qui sotto).

## I problemi del primo giro
- **G1, s = 5 e N = 8: risolto.** Sotto l'anello ora c'è la riga «k e k − G: stesso C, stesso stato; frecce uguali, quanti lobi lo decide la banda.». Passando dalla banda 1 alla 2, le frecce restano identiche e l'onda passa da 3 a 5 lobi: la scena conferma la nota. In «Cosa provare» c'è l'esempio, con k ridotto −0,75 π/a. In «Come intervengono i parametri» si dice che −π/a e π/a differiscono di G e danno lo stesso C = −1. Anche s = 6 (1,50 ↦ −0,50 π/a, 2 lobi) è coerente.
- **Minori:**
  - risolti: 1 (C^j accanto alle frecce più la frase della guida), 2, 3 (formula spezzata dopo C^N = 1), 5 (j introdotto, piano complesso con destra = fase 0), 7, 8 (anello più grande, «non in scala»), 11 (legenda «cerchio: Re ψ = 0»), 12 (x = s/N) e 14 («k (π/a)», tacca sotto il 2);
  - in parte:
    - 10: la nota c'è ma è incompleta, vedi il problema 1;
    - 13: ora c'è «gli N» e lo spazio dopo «(» non c'è più, ma «conteggio (» resta a fine riga e «La forma di Bloch» è ancora solo testo, non un collegamento;
  - non toccati, come previsto: 4 (l'onda è bianca, ψ nella formula è viola), 6 (passando su s si accendono insieme s, C, k e Δk) e 9 (con k = 0,22 π/a, spegnendo «k qualunque» s passa a 1 senza avviso).
- **«Fai il giro» da fermo:** ora sì. Con N = 8 e s = 1 attorno all'anello leggo C, C², …, C⁷ e «C⁸ = 1» sull'atomo 0. Ogni freccia ruota di 45° rispetto alla precedente e la guida dice che la freccia j è C^j = e^{ikja}. Con N = 13 le etichette sono solo C, C², C¹², C¹³ = 1. Cambiando N con lo strumento attivo il giro si rifà subito (con N = 9 compare C⁹ = 1).
- **Nota sugli stati degeneri (V_G = 0, s = 4):** compare (verde, 4,18 eV in tutte e due le bande) ed è vera. Però non basta: vedi il problema 1.

## Che cosa ho capito adesso
Chiudo N celle ad anello. Un passo di a moltiplica ψ per C, e la freccia sull'atomo j vale C^j. Dopo N passi devo ritrovare ψ, quindi C^N = 1: C è una delle N radici dell'unità e k = 2πs/Na, cioè N valori distanti Δk = 2π/Na. Ogni banda ha quindi N livelli e 2N posti. Se k non è uno di questi valori, la giunzione resta aperta. Un k fuori dalla zona e lo stesso k meno G danno lo stesso C: è lo stesso stato con un'etichetta diversa. Per questo π/a e −π/a si contano una volta sola, e con N dispari nessun k cade sul bordo. Quante oscillazioni ha l'onda non lo dice l'etichetta k: lo decide la banda, attraverso u_k.

## Problemi rimasti o nuovi (nessuno grave)
1. **Nota degenere, banda 1 contro banda 2** (V_G = 0, N = 8, s = 4).
   - Le due bande mostrano esattamente la stessa figura: stessa onda a 4 lobi, stesse frecce. Con V_G = −1,5 eV, invece, la banda 2 ha i nodi sugli atomi ed è un'altra onda.
   - La nota dice «la scena ne mostra uno dei possibili», ma non dice che sono comunque due stati distinti.
   - Il rischio è credere che lì le due bande siano un solo stato, contro il conteggio di 2N posti per banda.
   - Inoltre la nota scrive «V = 0», mentre il cursore si chiama V_G.
2. **Il perché di «lo decide la banda».** Nota e guida dicono «cambia u_k», ma non dicono che e^{iGx} è periodica e finisce in u_k, né che le due onde piane coincidono solo sugli atomi. Ci sono arrivato da solo. In più, in «Cosa provare» l'esempio con N = 8 e s = 5 è attaccato in coda al paragrafo «Porta N a 32»: devo tornare a N = 8 senza che sia un esperimento a parte.
3. **Riga di nota a 1024 px.** La nota del ripiegamento va su due righe, con «banda.» da sola sulla seconda. Il riquadro sotto però non si sposta. La nota è tutta in rosa-viola, lo stesso tono di u_k nella guida: mi chiedo se indichi una grandezza.
4. **A capo nella guida:**
   - «quanto sono vicini (» a fine riga;
   - «lo stesso C =» con «−1» sulla riga dopo;
   - «(C =» con «0,71 + 0,71i)» sotto, in «Cosa provare»;
   - nei Dettagli formali, «ψ(x +» con «a)» sulla riga dopo, più volte.
5. **Etichette C^j piccole.** A 1024 px si leggono appena, perché stanno dentro l'anello e le frecce fuori. Con N = 13, «C¹³ = 1» compare due volte, sull'atomo 0 e al centro.

**Nota sulla prova:** la finestra era fissa a 1024×768, quindi non ho potuto controllare 800 e 1100 px.
