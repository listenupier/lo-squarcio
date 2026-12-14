---
tipo: capitolo
id: c07
titolo: La roccia calda
strato: "[[04 Dolmor]]"
movimento: I
atto: I
versioni: [A]
personaggi: [Ilwen Marr, Aldous Marr]
segni_creati: [c07_nomi_letti, c07_nomi_ignorati, c07_sanita_persa, c07_arco_inciso]
segni_letti: [c03_lumite_bruciata, c06_nome_perso]
stato: bozza v2
---
# C07 La roccia calda

**Sinossi.** A Dolmor la roccia è calda. Il gruppo trova un archivio scavato: file di lumite, nomi cristallizzati e una scritta: «non svegliarlo». Il sonno di Hypnos si fa più forte; un personaggio perde il primo punto di Sanità in modo permanente.

## Struttura
- **APERTURA**: c07_roccia
- **CHIAVE 1**: c07_archivio (dopo la 2ª stanza)
- **CHIAVE 2**: c07_arco (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c07_vigilia

Scene di raccordo e di bivio: c07_sanita.

## Collegamenti
- Viene da: [[C06 Hypnos]]. Legge `c03_lumite_bruciata` e `c06_nome_perso`.
- Porta a: `c07_sanita_persa` pesa in C13 e C21.

## Versione A (completa)

### SCENA c07_roccia — La roccia calda
Immagine: scala_calda
Testo: A Dolmor la roccia è calda al tatto, come una fronte con la febbre. Una nebbia fitta copre le gallerie e ci sono persone legate a una corda per non perdersi. Ogni passo risuona, ma la voce no. Ogni tanto, da qualche parte, la pietra sospira.

SCELTE
1. Toccate la parete → c07_archivio
   Riuscita: Il calore sale lungo il braccio. Sotto il polpastrello c'è un ritmo lento. Effetti: eco +1
2. Cercate un passaggio nella nebbia → c07_archivio
   Prova: AGI 13
   Riuscita: Trovate una galleria scavata dall'uomo: ha un'ombra regolare, di tagli netti. Effetti: xp 15
   Fallimento: Vi staccate dalla corda per un attimo. Il silenzio vi mangia due passi. Effetti: vita -2
3. Ascoltate il respiro della roccia → c07_archivio
   Prova: MEN 12
   Riuscita: Non è un respiro. È un conto. Effetti: xp 15
   Fallimento: Ascoltate troppo. Una voce che non è di nessuno ripete un nome che avevate perso. Effetti: eco +1

AMBIENTE
- La nebbia ha un sapore di ferro tiepido.

REGIA
- Una corda tesa tra voi e qualcuno che non vedete. Un respiro che non è vostro.

LOG
- Scoperto: Dolmor è calda e scavata dall'uomo.
- Personaggi: nessuno
- Segni: nessuno
- Aperto: Chi ha scavato qui

### SCENA c07_archivio — L'archivio scavato
Immagine: muro_nomi
Testo: La galleria si apre su un archivio scavato nel masso. Alle pareti ci sono ripiani di lumite grigia, ognuno con un nome inciso a mano sul bordo: migliaia, in file fitte. Le schegge luccicano appena, e la luce segue chi legge. Qualcuno ha lavorato qui per anni, in silenzio, senza lasciare nemmeno un'impronta.

SCELTE
1. Leggete i nomi ad alta voce → c07_arco
   Riuscita: La roccia assorbe ogni sillaba, come se avesse fame. Ilwen smette di contare. Effetti: xp 20, eco +1, +segno: c07_nomi_letti
2. Cercate il nome della Maestra → c07_arco
   Prova: MEN 13
   Riuscita: Ysolde Marrenth è l'ultimo scalino di un ripiano. Il nome è fresco, ancora caldo. Effetti: xp 25, +segno: c07_nomi_letti
   Fallimento: Leggete troppi nomi. Quando alzate gli occhi non sapete più chi cercavate. Effetti: eco +2
3. Non toccate niente → c07_arco
   Riuscita: Il silenzio dell'archivio è più vasto di prima. Sentite i nomi guardarvi. Effetti: +segno: c07_nomi_ignorati

AMBIENTE
- Ogni ripiano ha una scheggia più chiara in fondo, come un posto lasciato per qualcuno.

REGIA
- Il fruscio delle schegge che si illuminano al passaggio, a una a una.

LOG
- Scoperto: L'archivio di Dolmor contiene nomi cristallizzati.
- Personaggi: nessuno
- Segni: ?c07_nomi_letti ?c07_nomi_ignorati
- Aperto: Chi li ha messi qui

### SCENA c07_arco — L'arco inciso
Immagine: porta
Testo: In fondo all'archivio c'è un arco di pietra grezza, con una scritta incisa di recente, con un'unghia, a ripetizione: non svegliarlo. Tutta la parete ne è piena. Alcune righe sono storte, altre ripetute dieci volte. L'ultima è appena cominciata: «non sve». Qualcuno si è fermato lì.

DIALOGO
- Aldous Marr (piano): «Ho tagliato una corda perché non reggeva. Ma questo non è un taglio.»

SCELTE
1. Toccate la scritta incompiuta → c07_sanita
   Riuscita: La pietra è tiepida. Un fremito cammina nella galleria, come di qualcosa che gira nel sonno. Effetti: xp 20, eco +1
2. Chiedete ad Aldous cosa ne pensa → c07_sanita
   Prova: MEN 12
   Riuscita: «Ho già sentito scrivere così. Lo faceva chi non aveva più nessuno da avvisare.» Effetti: xp 15
   Fallimento: Aldous non risponde. Guarda l'arco come se potesse sentirlo. Effetti: eco +1
3. Finite la scritta → c07_sanita
   Riuscita: La pietra si lascia graffiare. «Non svegliarlo», e per un attimo il battito rallenta. Effetti: xp 25, +segno: c07_arco_inciso

AMBIENTE
- Sulle pareti, le unghie hanno lasciato polvere di pietra, ancora fresca.

REGIA
- Un silenzio che pulsa. Ogni sessanta battiti, una pausa lunghissima.

LOG
- Scoperto: Qualcuno ha inciso un avvertimento all'ingresso dell'archivio.
- Personaggi: Aldous Marr
- Segni: ?c07_arco_inciso
- Aperto: Chi o cosa non va svegliato

### SCENA c07_sanita — Il primo vuoto
Immagine: occhio
Testo: Quando uscite dall'arco, uno di voi si ferma. Non ha paura, non è ferito. Ha solo smesso di riconoscere una cosa che prima era ovvia: il suono del proprio nome pronunciato da altri. Ha un'espressione serena e piena di un vuoto nuovo. Il sonno di Hypnos è arrivato fin qui, e qualcosa non tornerà come prima.

SCELTE
1. Aiutate il compagno a ricordare → c07_vigilia
   Prova: MEN 13
   Riuscita: Con pazienza ritrova il proprio nome, ma lo dice come fosse una frase imparata. Effetti: xp 20, +segno: c07_sanita_persa
   Fallimento: Il nome resta lontano. Il compagno sorride con calma. Effetti: eco +2, +segno: c07_sanita_persa
2. Lasciate che il compagno riposi → c07_vigilia
   Riuscita: Dorme tre ore senza sognare. Quando si sveglia chiede quanto manca, e non quanto è passato. Effetti: +segno: c07_sanita_persa
3. Fate un passo indietro per evitare il vuoto → c07_vigilia
   Riuscita: La galleria sembra restringersi. Nessuno vi segue, ma vi sentite osservati. Effetti: eco +1

AMBIENTE
- Il compagno ha lo sguardo sereno di chi ha appena smesso di avere paura.

REGIA
- Il respiro del compagno, regolare, troppo. Fuori dall'arco la nebbia sale.

LOG
- Scoperto: Un personaggio perde un punto di Sanità in modo permanente.
- Personaggi: il compagno
- Segni: +c07_sanita_persa
- Aperto: Cosa è stato portato via

### SCENA c07_vigilia — La veglia
Immagine: lanterna
Testo: Fate un campo in una nicchia, lontano dall'arco. Ilwen conta i vostri respiri finché nessuno la sente più. Aldous si siede con la schiena contro la roccia calda e dice che resterà sveglio. Fuori, la nebbia ha un battito, e dentro di voi qualcosa risponde, in ritardo, per cortesia.

SCELTE
1. Fate i turni di guardia → fine_capitolo
   Riuscita: Il turno passa in silenzio, e qualcuno nota che la nebbia segue il vostro ritmo. Effetti: xp 10
2. Dormite tutti insieme → fine_capitolo
   Riuscita: Il sonno è leggero, ma c'è una voce sotto, a mezza altezza. Effetti: eco +1
3. Ascoltate Ilwen mentre conta → fine_capitolo
   Prova: MEN 12
   Riuscita: Conta all'indietro. Arriva a zero e ricomincia a dieci. Sta aspettando un nome. Effetti: xp 15
   Fallimento: Il conto vi culla e vi addormentate senza volerlo. Effetti: eco +1

AMBIENTE
- Nella nicchia c'è un odore dolce di cera consumata.

REGIA
- La corda tesa tra i dormienti vibra una volta ogni tanto.

LOG
- Scoperto: Il gruppo veglia a Dolmor.
- Personaggi: Ilwen Marr, Aldous Marr
- Segni: nessuno
- Aperto: Cosa conta Ilwen

