---
tipo: capitolo
id: c12
titolo: La conchiglia nera
strato: "[[06 Selvane]]"
movimento: I
atto: II
versioni: [A]
personaggi: [I Selvani]
segni_creati: [c12_conchiglia_presa, c12_conchiglia_lasciata, c12_voci_ascoltate, c12_pace_vista]
segni_letti: [c11_stigma_mostrato, c11_cacciato, c09_nome_ceduto]
stato: bozza v2
---
# C12 La conchiglia nera

**Sinossi.** Una reliquia Selvani, una conchiglia nera, mostra una pace falsa: un'illusione di quiete che nasconde la fame del corpo sotto la roccia. Chi la porta sente voci e perde Sanità a fine scena. Il culto dice che protegge. Non è vero.

## Struttura
- **APERTURA**: c12_tempio
- **CHIAVE 1**: c12_conchiglia (dopo la 2ª stanza)
- **CHIAVE 2**: c12_voci (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c12_riva

Scene di raccordo e di bivio: c12_scelta.

## Collegamenti
- Viene da: [[C11 Gli ibridi]].
- Porta a: `c12_conchiglia_presa` e `c12_voci_ascoltate` pesano in C13, C17 e C24.

## Versione A (completa)

### SCENA c12_tempio — Il tempio sommerso
Immagine: pozzo
Testo: L'indomani una donna Selvana vi raggiunge dove i binari entrano in acqua. Dietro di lei cigola Dolgrim, un carrello che nessuno spinge. Non vi guarda: guarda lo Stigma. «Il tempio è aperto a chi è stato cacciato», dice. Vi guida fino a un pozzo della miniera: dentro c'è una scala che scende sott'acqua e che l'acqua non bagna. In fondo c'è un salone circolare, con un altare di pietra e, sull'altare, una conchiglia nera grande come un pane.

SCELTE
1. Seguite la donna → c12_conchiglia
   Riuscita: L'acqua vi lascia passare, come una tenda.
2. Chiedete cosa troverete → c12_conchiglia
   Prova: MEN 12
   Riuscita: «Quiete», dice. Poi, quasi a scusarsi: «È un dono, e come tutti i doni va usato con cautela.» Effetti: xp 15
   Fallimento: Non risponde. Ha gli occhi lucidi. Effetti: eco +1
3. Rifiutate di scendere → c12_conchiglia
   Riuscita: La donna annuisce. «Allora vi aspetto.» Non si muove di un passo.

AMBIENTE
- Le pareti della scala hanno incisioni di conchiglie, a spirale.

REGIA
- Il suono dell'acqua che non cade. Un respiro che è il vostro, rimandato.

LOG
- Scoperto: Il tempio dei Selvani custodisce una reliquia.
- Personaggi: una donna Selvana
- Segni: nessuno
- Aperto: Perché ci invitano

### SCENA c12_conchiglia — La conchiglia
Immagine: lumite
Testo: La conchiglia è nera come l'inchiostro e liscia come un dente. Chi la avvicina all'orecchio sente il mare: non un mare qualunque, il mare di prima, quando tutto era in pace. Il tempio si fa silenzioso. Nessuno ha paura. «È la quiete», dice la donna. «Chi la porta non ha più fame.»

DIALOGO
- La donna Selvana (dolce): «Dentro non c'è niente. Per questo si sta bene.»

SCELTE
1. Ascoltate la conchiglia → c12_voci
   Riuscita: Il mare. Una pace perfetta, piena, in cui non c'è posto per nessun nome. Effetti: xp 15, eco +1, +segno: c12_pace_vista
2. Prendete la conchiglia → c12_voci
   Riuscita: È più pesante di come sembra, e tiepida. La donna sorride senza guardarvi. Effetti: +segno: c12_conchiglia_presa
3. Lasciate la conchiglia → c12_voci
   Riuscita: Guardate un attimo ancora. È un attimo troppo lungo. Effetti: +segno: c12_conchiglia_lasciata

AMBIENTE
- Dentro la conchiglia, nel nero, c'è un'impercettibile luce verde.

REGIA
- Il mare, piano. Dopo un po' non si capisce se viene da fuori o da dentro.

LOG
- Scoperto: La conchiglia mostra una pace artificiale.
- Personaggi: una donna Selvana
- Segni: ?c12_pace_vista ?c12_conchiglia_presa ?c12_conchiglia_lasciata
- Aperto: Cosa nasconde la quiete

### SCENA c12_voci — Le voci
Immagine: occhio
Testo: Dopo un po', sotto la quiete, sentite le voci. Non parole: una fila di sillabe, più basse di un bisbiglio, e dietro un conto lento. Sono voci di persone che hanno dato un nome. Sono i nomi stessi. La pace è un sipario, e dietro respira qualcosa di enorme che ha fame e aspetta.

SCELTE
1. Ascoltate le voci → c12_scelta
   Prova: MEN 14
   Riuscita: Una frase si compone. «Siamo nel corpo.» Poi svanisce. Effetti: xp 30, eco +1, +segno: c12_voci_ascoltate
   Fallimento: Le voci si accavallano. Una chiede aiuto con la vostra voce. Effetti: eco +2, +segno: c12_voci_ascoltate
2. Coprite le orecchie → c12_scelta
   Riuscita: Il suono continua, più basso. Ma vi appartiene meno. Effetti: eco +1
3. Chiedete agli altri se le sentono → c12_scelta
   Riuscita: Ilwen annuisce, con il viso pallido. Aldous no: lui le conosce già. Effetti: xp 10

AMBIENTE
- L'acqua intorno alla stanza è ferma come vetro.

REGIA
- Il conto lento delle voci, un nome ogni tre respiri.

LOG
- Scoperto: Sotto la quiete della conchiglia ci sono le voci dei nomi.
- Personaggi: nessuno
- Segni: ?c12_voci_ascoltate
- Aperto: Chi conta

### SCENA c12_scelta — Cosa farne
Immagine: mano
Testo: La donna Selvana vi porge la conchiglia. «Portatela, se volete. Vi darà pace nelle notti più lunghe.» Il suo sorriso ha un'ombra di compassione. Se la portate, la quiete sarà sempre con voi, e le voci anche. Se la lasciate, il tempio resterà com'è. Qualcuno, dietro l'altare, ha già smesso di respirare.

SCELTE
1. Portate la conchiglia con voi → c12_riva
   Riuscita: Pesa nella tasca come un secondo cuore. Le voci scendono, ma non spariscono. Effetti: eco +1, +segno: c12_conchiglia_presa
2. Distruggete la conchiglia → c12_riva
   Prova: FOR 13
   Riuscita: Si spezza con un rumore di vetro. Il tempio trema. La quiete smette di colpo, e il silenzio che segue è vero. Effetti: xp 30, eco +1
   Fallimento: Resiste. Ve ne andate con la mano ferita. Effetti: vita -3
3. Lasciatela dov'è → c12_riva
   Riuscita: La donna la rimette sull'altare senza dire niente. La stanza respira con sollievo. Effetti: +segno: c12_conchiglia_lasciata

AMBIENTE
- La conchiglia, posata, ha lasciato un cerchio asciutto sull'altare.

REGIA
- Un clic di pietra. Poi il respiro dell'acqua, uguale a sé stesso.

LOG
- Scoperto: Chi porta la conchiglia sente le voci.
- Personaggi: una donna Selvana
- Segni: ?c12_conchiglia_presa ?c12_conchiglia_lasciata
- Aperto: Cosa succede a chi la porta

### SCENA c12_riva — Sulla riva
Immagine: lanterna
Testo: Risalite dalle acque senza bagnarvi. Fuori è l'ora del turno e le case sono vuote. La donna vi accompagna fino ai binari e si ferma. «Il culto dice che protegge», dice. «Io dico solo che fa stare zitti.» Torna indietro senza voltarsi. La sua ombra, sulla roccia, è un po' più corta della sua figura.

SCELTE
1. Chiedete cosa intende → fine_capitolo
   Prova: MEN 12
   Riuscita: «Non lo so. Ma lo dico da tempo, e nessuno mi risponde.» Effetti: xp 15
   Fallimento: Non si volta. Effetti: eco +1
2. La ringraziate → fine_capitolo
   Riuscita: Annuisce senza voltarsi. «Fate presto. Qualcuno scende dietro di voi.» Effetti: xp 10
3. La lasciate andare → fine_capitolo
   Riuscita: Una lampada dondola dove è passata.

AMBIENTE
- Un'ombra lunga sull'acqua, subito sotto la superficie, accompagna la donna.

REGIA
- Il tonfo di una porta, poi l'acqua che si ricompone.

LOG
- Scoperto: La reliquia è una trappola gentile.
- Personaggi: una donna Selvana
- Segni: nessuno
- Aperto: Chi scende dietro di voi

