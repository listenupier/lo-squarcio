---
tipo: capitolo
id: c15
titolo: L'Ergastolo
strato: "[[09 L'Ergastolo]]"
movimento: III
atto: VIII
versioni: [A, B, C]
personaggi: [Il Guardiano dei ceppi, Tessa]
segni_creati: [c15_cella_toccata, c15_chiave_nera, c15_tessa_sciolta]
segni_letti: [tessa_liberata, tessa_finita, c13_alfabeto_mani]
stato: bozza
---
# C15 L'Ergastolo

**Sinossi.** Celle scavate nel banco e una galleria di ceppi, con un solo lume per ogni stanza. L'Ergastolo non si sconta, si abita: i condannati a vita non sono mai usciti. Una cella porta il nome di uno di voi, con la data di domani. Nella cella accanto, [[Tessa]] è viva e ceppata, o c'è soltanto il suo nome. Per aprire un ceppo, uno di voi deve prenderne il posto: la legge del [[Il Guardiano dei ceppi|Guardiano dei ceppi]] è il cambio di cella.

## Struttura
- **APERTURA**: c15_ceppi
- **CHIAVE 1**: c15_tessa_viva / c15_tessa_vuota (dopo la 2ª stanza; secondo `tessa_liberata` o `tessa_finita`)
- **CHIAVE 2**: c15_cambio (dopo la 4ª stanza)
- **BOSS**: [[Il Guardiano dei ceppi]] (scena c15_guardiano, due fasi)
- **CHIUSURA**: c15_chiave

## Collegamenti
- Viene da: [[C14 Il Ribasso]] (il secchio, la corda), [[C04 Il Tessitore di Volti]] (`tessa_liberata` / `tessa_finita`), [[C13 La Sordina]] (`c13_alfabeto_mani`).
- Porta a: [[C16 La Matricola]], [[C18 Il Baratro]] (`c15_cella_toccata`, `c15_chiave_nera`, `c15_tessa_sciolta`).

## Versione A (completa)

### SCENA c15_ceppi — I ceppi
Immagine: galleria_ceppi
Testo: Una galleria senza fine, con un solo lume appeso al soffitto che si sposta con voi. Ogni dieci passi, un ceppo di ferro regge un uomo vivo per le caviglie. Non si lamentano. Quando passate, voltano la testa insieme, di un millimetro, e restano a guardare dove non ci siete più. Le catene, tra un ceppo e l'altro, sono tese come corde d'arpa: basta sfiorarle e tutta la galleria sa dove siete.

DIALOGO
- [[Personaggi minori#Bartolo Anello]] (un rantolo, riconoscete una sola parola): «Giù.»

SCELTE
1. Liberate il più vicino → c15_cella_nome
   Prova: AGI 14
   Riuscita: il ferro cede. L'uomo cade in ginocchio, non vi ringrazia, dice: «Sono il numero quattordici.» Vi segue come un cane, a un passo. Effetti: xp 30, eco +1
   Fallimento: la catena frusta il polso di chi ha provato, e tutta la galleria vibra. Effetti: vita -3
2. Attraversate sotto le catene tese → c15_cella_nome
   Prova: SQUADRA AGI 30
   Riuscita: passate in fila, curvi, senza toccare. Il lume vi accompagna. Effetti: xp 50
   Fallimento: una catena vibra e un'altra risponde. Tutta la galleria, per un istante, canta come uno strumento. Effetti: vita -4, eco +1
3. Parlate ai ceppati con le mani → c15_cella_nome
   Requisito: ?segno: c13_alfabeto_mani
   Riuscita: rispondono. Dicono un numero e una parola: «Undici. Giù.» Qualcuno vi ha contati prima che arrivaste. Effetti: xp 40, eco +1

AMBIENTE
- Sul ferro di ogni ceppo, un numero inciso a freddo. Quello del più vicino è consumato dal sudore di un polso.

REGIA
- Fate dondolare una lampada per tutta la scena. Chi parla lo fa a bassa voce: la galleria risponde.

LOG
- Scoperto: i ceppi reggono uomini vivi; le catene vibrano al minimo tocco.
- Personaggi: [[Personaggi minori#Bartolo Anello]].
- Segni: ?c13_alfabeto_mani.
- Aperto: chi conta i condannati.

### SCENA c15_cella_nome — La cella col vostro nome
Immagine: cella_nome
Testo: Una cella a porta aperta, scavata nel banco. Sul muro, inciso a mano, il nome di uno di voi, con la data di domani. Sul pavimento un giaciglio di paglia ancora caldo. Una scodella, vuota, con il bordo consumato da una bocca. L'unico lume qui è quello di una candela di sego, accesa su un chiodo. Qualcuno è stato qui fino a un momento fa.

SCELTE
1. Entrate a toccare il giaciglio → c15_celle
   Prova: MEN 14
   Riuscita: sentite una vita intera in un istante: tranquilla, con una finestra. Fa più male così. Effetti: xp 40, eco +1, +segno: c15_cella_toccata
   Fallimento: il giaciglio vi trattiene. Uscite a fatica, e una parte di voi resta distesa. Effetti: vita -4, eco +2, +segno: c15_cella_toccata
2. Cancellate la data → c15_celle
   Riuscita: il muro la rifà. Ma più lontano. Effetti: xp 20
3. Spegnete la candela → c15_celle
   Riuscita: il buio cade come una coperta. Quando la riaccendete, la data è sul vostro braccio. Effetti: eco +1, xp 10

AMBIENTE
- Il chiodo che regge la candela è nuovo. Gli altri chiodi della cella sono vecchi e vuoti, e fanno una fila ordinata.

REGIA
- Una sola luce vera sul tavolo: una candela. Quando qualcuno tocca il giaciglio, soffiate sulla fiamma e riaccendetela.

LOG
- Scoperto: l'Ergastolo registra i condannati prima che arrivino; c'è una cella per uno di voi.
- Personaggi: nessuno.
- Segni: +c15_cella_toccata (se toccate il giaciglio).
- Aperto: chi occupava la cella prima.

### SCENA c15_celle — Le celle accanto
Immagine: celle_accanto
Testo: Nella cella accanto una donna rauca tiene in mano un pezzo di ferro tondo e lo gira nel palmo. Gli occhi sono quelli di chi guarda una serratura da anni. Dice che chiavi come quelle non si sono più fatte. Poi indica, con la testa, la cella dopo la sua. Una soglia, un nome inciso, e un lume su una mensola: l'unica luce che c'è.

DIALOGO
- [[Personaggi minori#Ludovica Chiave]] (rauca, tecnica, senza alzare la testa): «Questa è la cella di una che aspettano. Se è già arrivata, non lo so dire.»

SCELTE
1. Guardate nella cella di Tessa → c15_tessa_viva
   Requisito: ?segno: tessa_liberata
2. Guardate nella cella con il nome di Tessa → c15_tessa_vuota
   Requisito: ?segno: tessa_finita
3. Guardate nella cella accanto → c15_cambio
   Requisito: !segno: tessa_liberata, !segno: tessa_finita
   Riuscita: una cella vuota, senza nome. Ludovica scuote la testa: «Quelli che aspettano senza nome sono i peggiori.» Effetti: xp 20

AMBIENTE
- Appesa alla cintola di Ludovica, una fila di chiavi grezze, tutte uguali, nessuna finita.

REGIA
- Se avete tre minuti, lasciate che Ludovica parli a lungo, della serratura che nessuna chiave apre. Poi fermatela a metà frase.

LOG
- Scoperto: nella cella accanto c'è Ludovica Chiave, ceppata, che conosce la serratura senza chiave.
- Personaggi: [[Personaggi minori#Ludovica Chiave]].
- Segni: ?tessa_liberata ?tessa_finita.
- Aperto: che cosa ha fatto l'Ergastolo di Tessa.

### SCENA c15_tessa_viva — La donna ceppata
Immagine: tessa_ceppata
Condizione: ?segno: tessa_liberata
Testo: Tessa è seduta sul giaciglio, il ceppo alle caviglie, le braccia fasciate di stracci fino ai gomiti. Una squadra di Mondatori l'ha ripresa dopo che l'avete lasciata andare e l'ha portata giù «per completarla». Non vi saluta. Vi guarda le mani, una per una. Poi dice quello che disse la prima volta, alla stessa altezza di voce, come chi ripete una lezione.

DIALOGO
- [[Tessa]] (bassa, con la pausa a metà): «Tagliatemi. Dove ho il nome.»
- [[Tessa]] (a chi vuole parlare): «Non guardate le braccia. Guardate me.»

SCELTE
1. Tagliatele il nome sotto la pelle → c15_cambio
   Prova: MEN 14
   Riuscita: la lama trova il segno al primo colpo. Lo estraete: un frammento di lumite con una riga sopra. Lei lo guarda senza ringraziare. Effetti: lumite 60, eco +1
   Fallimento: la lama scivola. Tessa non fa rumore. Effetti: vita -3, eco +1
2. Ditele che la porterete via → c15_cambio
   Riuscita: Tessa non risponde. Alza gli occhi un momento, poi li riabbassa. Effetti: xp 30
3. Restate in silenzio con lei → c15_cambio
   Riuscita: dopo un po' smette di contare le vostre mani. Effetti: eco -1, xp 20

AMBIENTE
- Nello straccio che fascia il braccio destro, cucito con filo bianco, qualcuno ha ricamato un fiore. Non l'ha fatto lei.

REGIA
- Parlate piano, senza mai chiamarla per nome per prima.

LOG
- Scoperto: i Mondatori hanno ripreso Tessa e l'hanno calata nell'Ergastolo.
- Personaggi: [[Tessa]], [[Mondatori]] (nominati).
- Segni: ?tessa_liberata.
- Aperto: come si apre il ceppo.

### SCENA c15_tessa_vuota — La cella senza Tessa
Immagine: cella_tessa
Condizione: ?segno: tessa_finita
Testo: Una cella senza nessuno. Sul muro, il nome di Tessa, inciso a mano, con la data di ieri. Sul giaciglio freddo, una scodella vuota e un pezzo di stoffa piegato in quattro. L'Ergastolo registra i condannati prima che arrivino, e lei non è arrivata: l'avete fermata voi, sopra. Ma il suo posto è stato tenuto.

DIALOGO
- [[Personaggi minori#Ludovica Chiave]] (dalla cella accanto, senza alzare lo sguardo): «Io mi ricordo come è morta. Mi hanno fatto la grazia.»

SCELTE
1. Ascoltate Ludovica → c15_cambio
   Riuscita: lo racconta con le parole giuste, per intero, e non vi risparmia un dettaglio. Poi dice: «Ha chiesto che fosse qualcuno che la guardasse.» Effetti: eco +1, xp 40
2. Lasciate un pezzo di pane nella scodella → c15_cambio
   Riuscita: la scodella resta lì, col pane. Qualcuno lo prenderà. Effetti: eco -1, xp 20
3. Ripassate il suo nome col pollice → c15_cambio
   Riuscita: la scritta si fa più profonda. Effetti: xp 20

AMBIENTE
- Sotto la scodella, sul pavimento, il segno di un cerchio: l'impronta di un ceppo che non è mai stato chiuso.

REGIA
- Una candela, tenuta bassa. Chi parla non la guarda.

LOG
- Scoperto: l'Ergastolo ha tenuto il posto di Tessa; Ludovica ricorda come è morta.
- Personaggi: [[Tessa]] (assente), [[Personaggi minori#Ludovica Chiave]].
- Segni: ?tessa_finita.
- Aperto: chi aprirà il prossimo ceppo.

### SCENA c15_cambio — Cambio di cella
Immagine: ceppo_vuoto
Testo: Il ceppo di ferro ha una serratura grande come un pugno e nessuna chiave. Ludovica Chiave guarda i vostri polsi uno per uno, e dice che un ceppo si apre solo se qualcuno ne prende il posto: è la legge del Guardiano. Un anello vuoto, uguale a quello che regge Bartolo Anello, pende da una trave. Misura le caviglie di uno di voi con gli occhi. Per aprire, uno entra. Per il resto, dice, si vedrà.

DIALOGO
- [[Personaggi minori#Ludovica Chiave]] (a mezza voce): «Non esiste uscita. Solo cambio di cella. Lo dice lui, e ha ragione, per quanto riguarda i ceppi.»

SCELTE
1. Mettete uno di voi nel ceppo di Tessa → c15_veglia
   Requisito: ?segno: tessa_liberata
   Riuscita: l'anello si chiude sulle caviglie di chi entra e si apre su quelle di Tessa. Esce curva, a passi piccoli. Effetti: vita -4, eco +1, xp 60, +segno: c15_tessa_sciolta
2. Mettete uno di voi nel ceppo di Bartolo Anello → c15_veglia
   Riuscita: Bartolo fa tre passi fuori dal ferro e cade: i ceppi erano il suo scheletro. Chi ha preso il suo posto resta, e sente ancora il peso di un uomo morto. Effetti: vita -4, eco +1, xp 40
3. Rifiutate il cambio → c15_veglia
   Riuscita: Ludovica sputa per terra. Il lume si abbassa un poco. Effetti: xp 10

AMBIENTE
- L'anello è tiepido. Chi ci ha vissuto dentro ha lasciato sul ferro una patina lucida, a forma di caviglia.

REGIA
- Chi sta per entrare nel ceppo lo dica per primo. Nessuno può votare al posto suo.

LOG
- Scoperto: i ceppi si aprono solo se qualcuno ne prende il posto; si paga con un corpo.
- Personaggi: [[Personaggi minori#Ludovica Chiave]], [[Personaggi minori#Bartolo Anello]], [[Tessa]] (se liberata).
- Segni: +c15_tessa_sciolta (se salvate Tessa) ?tessa_liberata.
- Aperto: chi resta nel ceppo, e fino a quando.

### SCENA c15_veglia — L'unica luce
Immagine: lume_unico
Testo: C'è una sola luce in questa cella: un lume a sego, su una mensola, che basta per una persona. Vi sedete in cerchio attorno a chi è nel ceppo, con le schiene al buio e le facce al lume. Il ferro tintinna ogni volta che qualcuno si muove. Nessuno ha il coraggio di sedersi più vicino al lume di chi sta in catene. Qualcuno si sposta, e cede il posto.

SCELTE
1. Dividete il lume a turni, un'ora a testa → c15_guardiano
   Effetti: vita +4, xp 20
2. Raccontate a chi è nel ceppo perché siete scesi → c15_guardiano
   Riuscita: una cosa che non avete mai detto, a mezza voce. Chi è nel ceppo la prende tra le mani. Effetti: eco -1, xp 30
3. Fasciate le braccia di Tessa → c15_guardiano
   Requisito: ?segno: c15_tessa_sciolta
   Riuscita: Tessa lascia fare, senza dire grazie. Quando avete finito, appoggia la fronte sulla vostra spalla, un secondo, e poi la ritira. Effetti: xp 40, rapporto: Tessa +1

AMBIENTE
- Il lume proietta sul muro le ombre di tutti, e la catena fa un'altra ombra, più lunga, che arriva fino alla porta.

REGIA
- Spegnete tutte le luci tranne una. Chi parla si avvicina alla luce; chi ascolta resta indietro.

LOG
- Scoperto: nell'Ergastolo si dorme a turni attorno a una sola luce.
- Personaggi: [[Tessa]] (se sciolta).
- Segni: ?c15_tessa_sciolta.
- Aperto: il passo del Guardiano nella galleria.

### SCENA c15_guardiano — Il Guardiano dei ceppi
Immagine: guardiano_chiavi
Testo: Un uomo enorme, incatenato a sé stesso. Una catena gli fa il giro della vita e gli ricade ai piedi con centinaia di chiavi legate. Quando cammina suona. Ha tutte le chiavi addosso e nessuna è la sua. Non guarda in faccia chi parla: guarda i polsi. Conta a bassa voce, per numeri, e si ferma sull'undicesimo. Il lume sul muro oscilla a ogni suo passo.

DIALOGO
- [[Il Guardiano dei ceppi]] (a monosillabi, cadenzato dal tintinnio): «Nove. Dieci. Voi siete undici.»
- [[Il Guardiano dei ceppi]]: «Non esiste uscita. Solo cambio di cella.»

SCELTE
1. Combattetelo → c15_chiave
   Prova: SQUADRA FOR 30
   Riuscita: le catene si tendono come corde d'arco, poi cedono. Il Guardiano cade con tutte le sue chiavi, e nessuna tintinna. Effetti: xp 80, eco +1
   Fallimento: una catena gira intorno a un polso e stringe. Il ferro entra nella pelle. Effetti: vita -8, eco +1
2. Cercate di rubare una chiave → c15_chiave
   Prova: AGI 15
   Riuscita: ne staccate una dalla cintola senza farla suonare. Le altre tintinnano tutte insieme, e vi accorgete che sta ridendo. Effetti: lumite 50, xp 40
   Fallimento: tutte le chiavi suonano. Il Guardiano si volta. Effetti: vita -6
3. Mostrategli chi esce dal ceppo → c15_chiave
   Requisito: ?segno: c15_tessa_sciolta
   Riuscita: Tessa passa davanti a lui, a passi piccoli, libera. Il Guardiano la guarda per la prima volta in faccia. Poi stacca dalla catena una chiave nera e la lascia cadere. «Questa non è mia. Non è mai stata mia.» Effetti: xp 90, eco -1

BARK
- Il Guardiano dei ceppi · entra in combattimento · «Nove. Dieci. Undici.»
- Il Guardiano dei ceppi · colpo · «Cambio di cella.»
- Il Guardiano dei ceppi · seconda fase (metà vita) · (si strappa dalla vita la catena grande: ogni chiave diventa un'arma, e ogni colpo conta un numero)
- Il Guardiano dei ceppi · muore · «Non è… mia.»

AMBIENTE
- Tra le chiavi, una è identica a quella che porta al collo Ludovica. Ha il dente rotto, come a lei.

REGIA
- Sul tavolo, un mazzo di chiavi vere; scuotetelo a tempo di una cifra ogni due secondi, e smettete di colpo alla seconda fase.

LOG
- Scoperto: il Guardiano è stato un boia che si rifiutò di leggere il nome di un bambino; ha tutte le chiavi e nessuna è sua.
- Personaggi: [[Il Guardiano dei ceppi]], [[Tessa]] (se sciolta).
- Segni: ?c15_tessa_sciolta.
- Aperto: la chiave nera.

### SCENA c15_chiave — La chiave senza serratura
Immagine: chiave_nera
Testo: Dal corpo del Guardiano cade una chiave nera, leggerissima. Non apre niente che conosciate. Pesa come un'ammissione. Il lume sul muro si abbassa quando la raccogliete. Nel buio che resta, per un momento sentite tutti i ceppi della galleria aprirsi e richiudersi insieme: un solo battito di ferro. Chi è nel ceppo, se ancora c'è qualcuno, si rialza.

SCELTE
1. La tenete → fine_capitolo
   Riuscita: la chiave diventa calda quando dite il vostro nome. Effetti: xp 50, +segno: c15_chiave_nera
2. La gettate nel buio → fine_capitolo
   Riuscita: non cade. Resta ferma a mezz'aria un istante, poi svanisce. Effetti: xp 40
3. Rimettete a posto chi era nel ceppo → fine_capitolo
   Riuscita: la chiave dà un giro a vuoto nell'aria, e l'anello si apre da solo. Chi era dentro cammina fuori da solo. Effetti: vita +4, xp 30

AMBIENTE
- Sul bordo della chiave, dove l'impugnatura incontra il dente, una sola lettera incisa: la stessa iniziale di uno di voi.

REGIA
- Un solo suono: una chiave vera, fatta cadere sul tavolo una volta.

LOG
- Scoperto: la chiave nera è l'unica che il Guardiano non ha mai potuto provare.
- Personaggi: [[Il Guardiano dei ceppi]].
- Segni: +c15_chiave_nera (se la tenete).
- Aperto: la serratura che la chiave apre.

## Versione B (scaletta)
**Il corridoio dei numeri.** Stesso scopo: ceppi, celle, cambio, chiave.
1. Apertura: una galleria più stretta, i ceppi alle pareti invece che al pavimento; prova di squadra AGI per passare sotto le catene.
2. Raccordo: la cella col nome di uno di voi è una gabbia di ferro; il giaciglio è caldo (`c15_cella_toccata`).
3. Chiave 1: Tessa (se `tessa_liberata`) è legata a un anello nel muro; Ludovica Chiave la guarda dalla grata; se `tessa_finita`, la cella ha solo il nome e una treccia di capelli.
4. Chiave 2 (costo): per aprire il ceppo uno entra; stessa regola, stessi segni (`c15_tessa_sciolta`).
5. Intimità: un'unica brace in un camino spento; ci si scambiano le coperte.
6. Boss: il Guardiano dei ceppi che si trascina dietro una catena con le chiavi; con `c15_tessa_sciolta` la terza scelta evita il combattimento.
7. Chiusura: la chiave nera (`c15_chiave_nera`).

## Versione C (scaletta)
**Le celle in verticale.** Stesso scopo, luogo e colpo di scena diversi.
1. Apertura: una torre di celle, scale a chiocciola, un solo lume che sale con voi; i ceppati sono appesi alle ringhiere.
2. Raccordo: la cella col nome è all'ultimo piano, con la finestra murata (`c15_cella_toccata`).
3. Chiave 1: Tessa (viva) o il suo nome (finita) nelle celle del terzo giro.
4. Chiave 2: il cambio di cella si fa girando una ruota: uno sale, uno scende.
5. Intimità: una cucina sotto la scala con un'unica candela; si mangia da una scodella sola.
6. Boss: il Guardiano dei ceppi sulla scala centrale; la chiave nera cade nella tromba delle scale.
7. Chiusura: la tenete o la lasciate cadere, e la sentite toccare il fondo molto dopo.

## Da collegare
- `c15_cella_toccata`: letto in [[C18 Il Baratro]] (c18_libro: la cella tranquilla come offerta dell'Appello).
- `c15_chiave_nera`: letto in [[C18 Il Baratro]] (c18_libro: il fermaglio del libro).
- `c15_tessa_sciolta`: letto qui (c15_guardiano, c15_veglia) e in [[C18 Il Baratro]] (Tessa alla soglia).
- `c13_alfabeto_mani`: letto qui (c15_ceppi).
- [[Tessa]] ricompare nel finale [[Le facce rimesse]] solo con `tessa_liberata`; qui `c15_tessa_sciolta` dice che è libera dal ceppo, non che ha lasciato il fondo.
- Il numero quattordici (scena c15_ceppi) è un condannato di passaggio: eventualmente da promuovere a minore.
