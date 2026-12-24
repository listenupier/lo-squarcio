---
tipo: capitolo
id: c10
titolo: Il rogo
strato: "[[05 Ymrath]]"
movimento: I
atto: II
versioni: [A]
personaggi: [Il condannato, Il sacerdote di cenere]
segni_creati: [c10_rogo_fermato, c10_rogo_lasciato, c10_condannato_salvo, c10_condannato_bruciato]
segni_letti: [c09_nome_ceduto, c09_ferita_curata]
stato: bozza v2
---
# C10 Il rogo

**Sinossi.** In cima alla torre maggiore gli Ymrathi ballano attorno a un corpo vivo, legato a un palo, mentre le fiamme salgono lente. Il gruppo può fermarlo o lasciare che bruci. Chi si espone perde Sanità: la città non perdona chi spegne il fuoco.

## Struttura
- **APERTURA**: c10_piazza
- **CHIAVE 1**: c10_scelta (dopo la 2ª stanza)
- **CHIAVE 2**: c10_dopo (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c10_sera

Scene di raccordo e di bivio: .

## Collegamenti
- Viene da: [[C09 I santi bruciati]].
- Porta a: `c10_rogo_fermato`, `c10_rogo_lasciato`, `c10_condannato_salvo` pesano in C16 e C24.

## Versione A (completa)

### SCENA c10_piazza — Il rogo
Immagine: fuoco
Testo: A mezzogiorno la terrazza della torre maggiore si riempie: è l'unica piazza rimasta sopra l'acqua. Ai bordi girano le ruote delle campane, ognuna con un Ghel legato ai raggi. Gli Ymrathi sono in cerchio intorno a una catasta, e sulla catasta c'è un palo, e al palo un uomo con le mani legate dietro la schiena. Non grida. Il canto è lento. Un sacerdote tiene una torcia di lumite grigia e aspetta che il canto arrivi alla quarta strofa. La fiamma, quando partirà, salirà piano.

SCELTE
1. Chiedete chi è l'uomo → c10_scelta
   Riuscita: «Uno che ha venduto un nome», dice una donna. «Quello sbagliato.» Effetti: xp 10
2. Contate quanti sono i fedeli → c10_scelta
   Prova: AGI 12
   Riuscita: Quaranta, forse cinquanta. Pochi armati, ma tutti vicini. Effetti: xp 15
   Fallimento: Il canto vi fa perdere il conto. Effetti: eco +1
3. Guardate l'uomo in faccia → c10_scelta
   Prova: MEN 12
   Riuscita: Ha gli occhi aperti e vi vede. Non chiede niente. Sa già come finisce. Effetti: eco +1
   Fallimento: Distogliete lo sguardo prima di capire. Effetti: eco +1

AMBIENTE
- Il legno della catasta è già stato cosparso di cenere, per far salire il fumo.

REGIA
- Il canto accelera di una nota a ogni strofa. Il sacerdote alza la torcia.

LOG
- Scoperto: Gli Ymrathi stanno per bruciare un uomo vivo.
- Personaggi: il condannato, il sacerdote di cenere
- Segni: nessuno
- Aperto: Cosa ha fatto davvero

### SCENA c10_scelta — La torcia
Immagine: lama
Testo: La torcia si abbassa. Un attimo prima di toccare il legno c'è un silenzio lungo quanto un respiro. Nessuno si muove. Se volete intervenire, è adesso: dopo, il fuoco decide per voi. L'uomo sul palo vi guarda, o forse guarda dietro di voi.

DIALOGO
- Il sacerdote di cenere (calmo): «Ogni fuoco spento ne accende un altro altrove. Chi lo spegne risponde del successivo.»

SCELTE
1. Intervenite con le armi → c10_dopo
   Prova: FOR 14
   Riuscita: Spezzate il palo, tagliate le corde. Gli Ymrathi arretrano di un passo, poi due. Nessuno vi aggredisce: vi guardano. Effetti: xp 30, eco +2, +segno: c10_rogo_fermato, +segno: c10_condannato_salvo
   Fallimento: Una mazza vi raggiunge alle costole mentre tagliate. L'uomo cade con voi. Effetti: vita -4, eco +2, +segno: c10_rogo_fermato, +segno: c10_condannato_salvo
2. Lasciate che bruci → c10_dopo
   Riuscita: Il fuoco sale. Ilwen si copre il viso. Nessuno parla. Dopo, tutto sembra più normale del dovuto. Effetti: eco +1, +segno: c10_rogo_lasciato, +segno: c10_condannato_bruciato
3. Offrite un nome al posto suo → c10_dopo
   Prova: MEN 14
   Riuscita: Il sacerdote ascolta. Annuisce. «Un nome per un uomo: è un conto che torna.» L'uomo viene slegato. Effetti: xp 25, eco +1, +segno: c10_condannato_salvo
   Fallimento: Il sacerdote scuote la testa. «Il vostro nome non è il suo.» Effetti: eco +1, +segno: c10_condannato_bruciato

AMBIENTE
- Il fumo bianco sale dritto, senza vento.

REGIA
- Un silenzio lungo quanto un respiro. Poi il crepitio, oppure il rumore di una corda che si taglia.

LOG
- Scoperto: Il gruppo decide del rogo.
- Personaggi: il condannato, il sacerdote di cenere
- Segni: ?c10_rogo_fermato ?c10_rogo_lasciato
- Aperto: Cosa succede a chi lo spegne

### SCENA c10_dopo — Dopo il fuoco
Immagine: ossa
Testo: Quando la catasta ha finito di consumarsi, la cenere è tiepida e uguale a quella delle ciotole. Qualcuno ha raccolto una manciata e la versa a mano, con cura, in una ciotola. Se l'uomo è salvo è seduto a terra, con le mani che tremano. Se non lo è, resta un odore. In entrambi i casi, sotto la torre l'acqua riprende a muoversi come prima.

SCELTE
1. Parlate con chi resta → c10_sera
   Prova: MEN 12
   Riuscita: Nessuno vi accusa. Alcuni sembrano sollevati, altri delusi, tutti uguali. Effetti: xp 15
   Fallimento: Vi evitano. Qualcuno sputa per terra senza guardarvi. Effetti: eco +1
2. Lasciate la torre subito → c10_sera
   Riuscita: Camminate con la cenere sui vestiti. Quella sul viso non va via.
3. Raccogliete un pugno di cenere → c10_sera
   Riuscita: È tiepida e leggera. Dentro c'è una scheggia di lumite, più grande delle altre. Effetti: lumite 30

AMBIENTE
- Sul palo, ormai spoglio, qualcuno ha inciso una croce.

REGIA
- I campanili hanno ripreso il canto, con una nota più bassa.

LOG
- Scoperto: Il rogo è finito.
- Personaggi: il sacerdote di cenere
- Segni: nessuno
- Aperto: Chi era l'uomo

### SCENA c10_sera — Chi si espone
Immagine: occhio
Testo: Alla sera uno di voi non riesce a dormire. Chi ha spento il fuoco sente il fuoco dentro, e chi lo ha lasciato bruciare sente il fumo. Ilwen e Aldous non parlano. Il sacerdote di cenere viene a sedersi a pochi passi e dice a bassa voce: «La città non perdona. Né chi accende, né chi spegne.»

SCELTE
1. Ditegli che non vi interessa → fine_capitolo
   Riuscita: Annuisce. «Domani lo direte meglio.»
2. Chiedete cosa intende → fine_capitolo
   Prova: MEN 13
   Riuscita: «Che ogni scelta ha un nome in lumite. Il suo, o il vostro.» Effetti: xp 20
   Fallimento: Tace e se ne va. Effetti: eco +1
3. Offritegli il silenzio → fine_capitolo
   Riuscita: Siede in silenzio. Dopo un po' ve ne accorgete: non fa rumore nemmeno respirando.

AMBIENTE
- Il sacerdote ha cenere nelle pieghe delle dita, sempre.

REGIA
- Un vento caldo, dal pelo dell'acqua. Il canto si abbassa e si spegne.

LOG
- Scoperto: Chi interviene perde Sanità.
- Personaggi: il sacerdote di cenere
- Segni: nessuno
- Aperto: Cosa vuole davvero

