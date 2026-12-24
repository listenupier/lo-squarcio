---
tipo: capitolo
id: c11
titolo: Gli ibridi
strato: "[[06 Selvane]]"
movimento: I
atto: II
versioni: [A]
personaggi: [I Selvani]
segni_creati: [c11_stigma_mostrato, c11_stigma_nascosto, c11_cacciato, c11_sangue_preso]
segni_letti: [c10_rogo_fermato, c10_rogo_lasciato]
stato: bozza v2
---
# C11 Gli ibridi

**Sinossi.** Il culto Selvani vive nelle gallerie alte di una miniera di cristallo, sopra una falda nera, e fa ibridi con il sangue di Innsmouth. Gli Stigmi nascono da questo sangue e si sviluppano più in fretta in chi ne ha già. Un personaggio con uno Stigma visibile viene cacciato dal villaggio con pietre.

## Struttura
- **APERTURA**: c11_palafitte
- **CHIAVE 1**: c11_stigma (dopo la 2ª stanza)
- **CHIAVE 2**: c11_cura (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c11_notte

Scene di raccordo e di bivio: c11_cacciata.

## Collegamenti
- Viene da: [[C10 Il rogo]].
- Porta a: `c11_stigma_mostrato`, `c11_cacciato` e `c11_sangue_preso` pesano in C12 e C21.

## Versione A (completa)

### SCENA c11_palafitte — Le case nella miniera
Immagine: pozzo
Testo: Selvane è una miniera di cristallo. Le case sono scavate nelle gallerie alte, una lampada per porta. Più in basso i binari arrugginiti scendono dritti in un'acqua nera e ferma. Gli abitanti hanno mani con una membrana tra le dita, occhi che non si chiudono, schiene piegate dal lavoro o da altro. Nessuno si copre. Vi osservano da dietro i vetri senza voltarsi, come si osserva il tempo. Un uomo con le branchie sul collo vi indica la mensa.

SCELTE
1. Seguite l'uomo alla mensa → c11_stigma
   Riuscita: Vi fa strada senza parlare. I puntelli scricchiolano e nessuno cede.
2. Chiedete cosa sono → c11_stigma
   Prova: MEN 12
   Riuscita: «Selvani. Un sangue vecchio, dal mare di sotto. Non chiediamo scusa.» Effetti: xp 15
   Fallimento: L'uomo tace. Lo sguardo gli si fa fermo come un vetro. Effetti: eco +1
3. Evitate di toccare l'acqua → c11_stigma
   Riuscita: L'acqua riflette il cielo che non c'è. Meglio così.

AMBIENTE
- Sott'acqua passa qualcosa di lungo, a distanza costante.

REGIA
- Un piccone lontano, che non cambia mai ritmo. Un gorgoglio, sotto i binari.

LOG
- Scoperto: I Selvani vivono in una miniera di cristallo e hanno sangue di Innsmouth.
- Personaggi: un Selvano
- Segni: nessuno
- Aperto: Da dove viene il sangue

### SCENA c11_stigma — Lo Stigma
Immagine: volto
Testo: Nella mensa, un personaggio si toglie il guanto per bere. Sulla pelle c'è uno Stigma: un segno che compare a chi ha toccato troppo il Baratro, scuro, a forma di squame. Un silenzio nuovo riempie la stanza. I Selvani, senza dire niente, posano le tazze. Uno si alza e va alla porta. Fuori, nella galleria, una lampada si è messa a tremare. «Tilmar», dice qualcuno. «Il lampionaio. Viene sempre, quando uno si scopre.»

DIALOGO
- Un anziano Selvano (piano): «Il sangue vi riconosce. Per questo non lo chiamiamo malattia.»

SCELTE
1. Mostrate lo Stigma a testa alta → c11_cura
   Riuscita: Qualcuno annuisce. Qualcuno stringe le labbra. Nessuno parla. Effetti: xp 15, +segno: c11_stigma_mostrato
2. Rimettete il guanto → c11_cura
   Riuscita: Il gesto è già visto. Un Selvano sorride, a mezza bocca. Effetti: +segno: c11_stigma_nascosto
3. Spiegate come l'avete preso → c11_cura
   Prova: MEN 12
   Riuscita: Il Selvano più anziano annuisce. «Succede. A chi guarda giù.» Effetti: xp 20
   Fallimento: Il racconto non convince. Le tazze restano sul tavolo. Effetti: eco +1

AMBIENTE
- Alle travi sono appesi cristalli color osso, uno per ogni neonato.

REGIA
- Un silenzio denso. Una tazza posata troppo forte.

LOG
- Scoperto: Gli Stigmi sono visibili e riconosciuti dai Selvani.
- Personaggi: un anziano Selvano
- Segni: ?c11_stigma_mostrato ?c11_stigma_nascosto
- Aperto: Cosa fanno agli estranei con lo Stigma

### SCENA c11_cura — La cura
Immagine: lama
Testo: Uno dei Selvani vi avvicina a mezza voce. «Si può togliere», dice, indicando lo Stigma. «Con il sangue di uno di noi. Non fa guarire: fa passare.» Ha una fiala di vetro scuro con un liquido denso. «Il prezzo è che chi lo dà vi seguirà per sempre, in sogno.» La proposta ha l'aria di un affare normale.

SCELTE
1. Accettate il sangue → c11_cacciata
   Riuscita: Il liquido è tiepido. Lo Stigma si schiarisce, ma qualcuno nella stanza chiude gli occhi per davvero. Effetti: eco -1, +segno: c11_sangue_preso
2. Rifiutate → c11_cacciata
   Riuscita: Il Selvano annuisce, senza offesa. «Ci sono altre vie. Peggiori.» Effetti: xp 10
3. Chiedete cosa succede a chi lo dà → c11_cacciata
   Prova: MEN 13
   Riuscita: «Non dorme più bene. E prima o poi ve lo viene a chiedere indietro.» Effetti: xp 20
   Fallimento: Nessuna risposta. La fiala ritorna in tasca. Effetti: eco +1

AMBIENTE
- La fiala è calda, come tenuta a lungo contro la pelle.

REGIA
- Un gorgoglio sotto il pavimento, che dura poco.

LOG
- Scoperto: Il sangue dei Selvani rimuove gli Stigmi a un prezzo.
- Personaggi: un Selvano
- Segni: ?c11_sangue_preso
- Aperto: Chi dà il sangue

### SCENA c11_cacciata — La cacciata
Immagine: porta
Testo: Quando uscite dalla mensa trovate la galleria sbarrata. Un gruppo di abitanti, ordinato, in silenzio, tiene pietre piatte e rotonde in mano. Non vi minacciano: si limitano a stare. «Chi ha uno Stigma vecchio deve andarsene», dice il più anziano. «Non per cattiveria. Perché il villaggio lo sente.»

SCELTE
1. Uscite con calma → c11_notte
   Riuscita: Le pietre non volano. Una sfiora il puntello vicino e rotola giù per i binari, fino all'acqua. È un avvertimento. Effetti: +segno: c11_cacciato
2. Discutete con loro → c11_notte
   Prova: MEN 14
   Riuscita: Alla fine vi lasciano restare fino all'alba, a una condizione: lo Stigma in vista. Effetti: xp 25
   Fallimento: Una pietra vi colpisce alla spalla. Nessuno ha lanciato, e tutti sembrano aver lanciato. Effetti: vita -3, +segno: c11_cacciato
3. Estraete l'arma → c11_notte
   Prova: FOR 13
   Riuscita: Il silenzio si fa fermo. Nessuno cede, nessuno attacca. Vi lasciano passare con le pietre ancora in mano. Effetti: eco +1, +segno: c11_cacciato
   Fallimento: La mischia è breve. Vi ritrovate più in basso, sui binari, senza zaino. Effetti: vita -4, +segno: c11_cacciato

AMBIENTE
- Le pietre sono lisce, scelte con cura.

REGIA
- Il tonfo di una pietra sull'acqua. Poi nessun suono.

LOG
- Scoperto: Il villaggio caccia chi ha uno Stigma.
- Personaggi: i Selvani
- Segni: ?c11_cacciato
- Aperto: Perché lo sentono

### SCENA c11_notte — La notte fuori dal villaggio
Immagine: lanterna
Testo: Accampati in una galleria morta, vicino all'acqua, guardate le lampade basse del villaggio. Chi ha lo Stigma è silenzioso. Aldous si siede accanto a lui senza dire niente. Ilwen conta le lampade riflesse. Nell'acqua, a distanza, qualcosa di lungo si muove, in cerchio, paziente, come un cane che aspetta.

SCELTE
1. Vegliate a turni → fine_capitolo
   Riuscita: La notte passa. Il villaggio ha le luci spente alla fine, tutte insieme. Effetti: xp 15
2. Chiedete ad Aldous cosa pensa → fine_capitolo
   Riuscita: «Che a volte è meglio essere cacciati che accolti.» Non spiega. Effetti: xp 10
3. Dormite tutti insieme → fine_capitolo
   Riuscita: Il sonno è leggero. Nessuno sogna. Effetti: eco -1

AMBIENTE
- Il fumo del villaggio sale sottile, in colonna, senza vento.

REGIA
- Il fruscio di qualcosa che gira in cerchio nell'acqua.

LOG
- Scoperto: Il gruppo accampa fuori da Selvane.
- Personaggi: Ilwen Marr, Aldous Marr
- Segni: nessuno
- Aperto: Cosa gira nell'acqua

