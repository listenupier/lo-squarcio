---
tipo: capitolo
id: c03
titolo: La Compagnia Grigia
strato: "[[02 Vessarak]]"
movimento: I
atto: I
versioni: [A]
personaggi: [Aldric Vael, Ilwen Marr, Aldous Marr]
segni_creati: [c03_aldric_debito, c03_aldric_rifiutato, c03_ilwen_con_voi, c03_aldous_con_voi, c03_lumite_bruciata, c03_lumite_intatta]
segni_letti: [c01_cassa_aperta, c02_diario_preso]
stato: bozza v2
---
# C03 La Compagnia Grigia

**Sinossi.** Vessarak è un porto di nebbia. Il capitano Aldric Vael e La Compagnia Grigia offrono protezione in cambio della cassa. Nella taverna Ilwen Marr cuce una ferita senza chiedere nulla, e suo padre Aldous, la guida che tagliò la corda, si offre di unirsi.

## Struttura
- **APERTURA**: c03_porto
- **CHIAVE 1**: c03_taverna (dopo la 2ª stanza)
- **CHIAVE 2**: c03_lumite (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c03_notte

Scene di raccordo e di bivio: c03_aldous.

## Collegamenti
- Viene da: [[C02 La Maestra]].
- Porta a: `c03_aldric_debito` pesa in C09-C12; `c03_ilwen_con_voi` e `c03_aldous_con_voi` pesano in C21 (la morte di Ilwen); `c03_lumite_bruciata` pesa in C07.

## Versione A (completa)

### SCENA c03_porto — Il porto di nebbia
Immagine: corda
Testo: Vessarak ha un porto che non guarda il mare: guarda una parete d'acqua nera, a picco, e le navi sono appese a catene che scendono nel vuoto. Il capitano Aldric Vael vi aspetta a una banchina, con le ali pallide piegate come un mantello e un cappello con una piuma bruciata. Sorride come chi ha già pagato il conto. «Gloria», dice a tutti.

DIALOGO
- Aldric Vael (caldo, un po' stanco): «Mezza luce, mezza fama. La Compagnia ha un motto, ma io lo dico per primo.»

SCELTE
1. Stringete la mano ad Aldric → c03_taverna
   Riuscita: La mano è asciutta e calda. «Amici ne servono, e a Vessarak costano meno degli alleati.»
2. Chiedete cosa vuole in cambio → c03_taverna
   Prova: MEN 12
   Riuscita: «La cassa. Non adesso. Più tardi.» Il sorriso non cambia. Effetti: xp 10
   Fallimento: Ride, ma è una risata studiata. «Un amico non fa conti.» Effetti: eco +1
3. Rifiutate la sua protezione → c03_taverna
   Riuscita: «Come volete. A Vessarak le cose cambiano in fretta.» Effetti: +segno: c03_aldric_rifiutato

AMBIENTE
- Le catene delle navi si muovono insieme, quasi a ritmo.

REGIA
- Il cigolio dei ganci, un colpo lontano di campana sommersa.

LOG
- Scoperto: La Compagnia Grigia controlla i traffici del porto.
- Personaggi: Aldric Vael
- Segni: ?c03_aldric_rifiutato
- Aperto: Cosa vuole davvero Aldric

### SCENA c03_taverna — La taverna del porto
Immagine: lanterna
Testo: Nella taverna c'è odore di zuppa e di sale. Una donna con le mani rosse di nodi siede a un tavolo con una borsa medica aperta. Ha ventiquattro anni e conta sottovoce: nodi, passi, gradini. Quando vede la ferita di uno di voi, la cuce senza chiedere niente, e finisce a mezza conta. È Ilwen Marr, cordaia e medica da campo.

SCELTE
1. Ringraziatela e chiedete il prezzo → c03_aldous
   Riuscita: «Niente. Ho finito di contare i punti. Ne avevo bisogno per smettere.» Effetti: vita +4, +segno: c03_ilwen_con_voi
2. Chiedete come mai conta → c03_aldous
   Prova: MEN 12
   Riuscita: «Perché quando ho smesso, ho perso qualcuno.» Poi riprende: «Quattro. Cinque.» Effetti: xp 15, +segno: c03_ilwen_con_voi
   Fallimento: Lei smette, vi guarda, e riprende da capo senza rispondere. Effetti: eco +1
3. Lasciatela lavorare in silenzio → c03_aldous
   Riuscita: Finisce e vi lascia un'ultima benda. «Sette», dice, a nessuno. Effetti: +segno: c03_ilwen_con_voi

AMBIENTE
- Sul tavolo c'è un rotolo di cima annodato con nodi diversi, uno per ogni persona che ha curato.

REGIA
- Il fruscio del filo, il conteggio a mezza voce, il rumore di una tazza posata.

LOG
- Scoperto: Ilwen Marr è la medica e cordaia della taverna.
- Personaggi: Ilwen Marr
- Segni: +c03_ilwen_con_voi
- Aperto: Chi ha perso

### SCENA c03_aldous — La guida che tagliò la corda
Immagine: volto
Testo: Un uomo anziano entra nella taverna con la schiena dritta. Metà del suo viso è di un cristallo pallido, lattiginoso, e un braccio finisce in un solo pezzo di lumite. È Aldous Marr, cinquantadue anni. Dieci anni fa, con sedici in cordata, tagliò la corda maestra a metà discesa: undici sotto, cinque sopra. Guarda Ilwen e non dice niente per un lungo momento.

DIALOGO
- Aldous Marr (piano, senza difendersi): «Ho fatto il conto più grande che si possa fare. Non ne sono uscito in pari.»

SCELTE
1. Chiedete cosa è successo con la corda → c03_lumite
   Prova: MEN 13
   Riuscita: «La corda tirava. Reggeva il peso di più persone di quante ce ne fossero. Ho tagliato per quelli sopra.» Non si giustifica. Effetti: xp 20
   Fallimento: Sposta lo sguardo. «Non qui.» Effetti: eco +1
2. Offritegli di unirsi al gruppo → c03_lumite
   Riuscita: Annuisce. «Scendo con voi. Non per voi.» Effetti: +segno: c03_aldous_con_voi
3. Evitate di parlargli → c03_lumite
   Riuscita: Si siede a un tavolo lontano da Ilwen, e resta a guardare la schiena della figlia.

AMBIENTE
- Il braccio di cristallo si illumina appena quando qualcuno dice un nome.

REGIA
- Una sedia che scricchiola. Nessuno si muove per un attimo.

LOG
- Scoperto: Aldous Marr è la guida che tagliò la corda e padre di Ilwen.
- Personaggi: Aldous Marr
- Segni: ?c03_aldous_con_voi
- Aperto: Cosa vuole da Ilwen

### SCENA c03_lumite — La prima scelta sulla lumite
Immagine: lumite
Testo: La notte è fredda e la taverna ha un solo braciere. Aldric mette sul tavolo un frammento di lumite grigia, grande quanto una prugna. «Si scalda anche una cena con questa», dice. «Si accende e dura giorni.» Nessuno parla. Sapete cosa c'è dentro, o iniziate a sospettarlo. Basterebbe poco per averlo, o per rifiutarlo.

SCELTE
1. Bruciate il frammento → c03_notte
   Riuscita: La stanza si riempie di una luce pulita, quasi gentile. Qualcuno, lontano, si addormenta senza saperlo. Effetti: xp 15, eco +1, +segno: c03_lumite_bruciata
2. Rifiutate di accenderlo → c03_notte
   Riuscita: Il freddo entra dalle fessure. Ilwen vi guarda a lungo, poi si avvicina al braciere con le mani vuote. Effetti: +segno: c03_lumite_intatta
3. Chiedete cos'è davvero → c03_notte
   Prova: MEN 14
   Riuscita: Aldric abbassa gli occhi. «Non lo so, gloria. So che brucia bene.» Effetti: xp 20
   Fallimento: «È lumite.» Non aggiunge altro. Effetti: eco +1

AMBIENTE
- Il frammento è tiepido anche prima di accenderlo.

REGIA
- Un respiro collettivo, poi lo scatto di un acciarino se qualcuno decide.

LOG
- Scoperto: La lumite si offre per scaldarsi.
- Personaggi: Aldric Vael
- Segni: +c03_lumite_bruciata +c03_lumite_intatta
- Aperto: Cos'è la lumite

### SCENA c03_notte — La notte a Vessarak
Immagine: occhio
Testo: Nella taverna ci si sistema per dormire. Aldric parla piano con i suoi falenidi, poi viene da voi con il cappello in mano: la protezione costa, e il conto arriverà più tardi. Ilwen e suo padre dormono in angoli opposti. Fuori, la nebbia sale lungo i vetri e sembra contare insieme a loro.

SCELTE
1. Accettate il debito con Aldric → fine_capitolo
   Riuscita: Annuisce senza vantarsene. «Non lo dimenticherò.» Effetti: xp 15, +segno: c03_aldric_debito
2. Rinviate ogni accordo → fine_capitolo
   Riuscita: Fa spallucce. «A domani, allora. A Vessarak non c'è fretta di morire.»
3. Spiate Ilwen e Aldous mentre dormono → fine_capitolo
   Prova: AGI 12
   Riuscita: Ilwen si sveglia e smette di fingere: guarda il padre. Lui è sveglio già da un'ora. Effetti: xp 10
   Fallimento: Una tavola scricchiola. Ilwen vi osserva senza dire niente. Effetti: eco +1

AMBIENTE
- Fuori, in acqua, una catena si tende da sola.

REGIA
- Silenzio di taverna, rotto dal conto di Ilwen, che dorme e conta lo stesso.

LOG
- Scoperto: Aldric offre protezione a un prezzo da definire.
- Personaggi: Aldric Vael, Ilwen Marr, Aldous Marr
- Segni: ?c03_aldric_debito
- Aperto: Quando chiederà il conto

