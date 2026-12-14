---
tipo: capitolo
id: c14
titolo: Il Ribasso
strato: "[[08 Il Ribasso]]"
movimento: III
atto: VII
versioni: [A, B, C]
personaggi: [Il ladro di corde, Adelasia Cassone, Giobatta Cima]
segni_creati: [c14_ribasso_pagato, c14_corda_ladro]
segni_letti: [ladro_liberato, patto_orsola, orsola_tradita, lumite_rivelata, bruno_salvo]
stato: bozza
---
# C14 Il Ribasso

**Sinossi.** Gallerie basse, allagate d'acqua nera e tiepida, con la lumite sciolta sotto il pelo come sale. Qui ogni cosa si pesa. Una bilancia grande come una barca tiene a bada i conti, e le radici che pendono dal soffitto pesano chi respira. Uno di voi finisce sotto: l'acqua chiede un prezzo uguale, e qualcun altro deve pagarlo. In fondo, dall'alto, cala un secchio con un messaggio. Chi lo manda dipende da chi avete salvato, e da chi no.

## Struttura
- **APERTURA**: c14_acqua
- **CHIAVE 1**: c14_bilancia (dopo la 2ª stanza)
- **CHIAVE 2**: c14_annegato (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c14_messaggio_ladro / c14_messaggio_orsola / c14_messaggio_nessuno (a seconda di `ladro_liberato` e `patto_orsola`)

## Collegamenti
- Viene da: [[C13 La Sordina]] (la voce dal basso), [[C02 Il Cordaio Impiccato]] (`ladro_liberato`), [[C08 Il Leviatano]] (`patto_orsola`, `orsola_tradita` da C11).
- Porta a: [[C16 La Matricola]] (`c14_ribasso_pagato`: il registro lo ricorda), [[C17 Il Kaiadas]] (`c14_corda_ladro`: la corda del ladro fino al pozzo), [[C18 Il Baratro]] (`ladro_liberato`).

## Versione A (completa)

### SCENA c14_acqua — L'acqua nera
Immagine: acqua_nera
Testo: L'acqua sale dalle caviglie al petto senza fretta. È tiepida, e porta lumite sciolta come sale: la sentite sulle labbra, dolce, poi metallica. Sotto il pelo galleggiano corpi con la faccia in giù, a una distanza uguale tra loro. Una corda tesa taglia il buio da una riva all'altra. Un uomo con un secchio legato in vita vi aspetta sul primo gradino, in acqua fino alla pancia, e non si muove.

DIALOGO
- [[Personaggi minori#Ciro Fango]] (piano, quasi fischiando): «La corda c'è. Voi non la vedete. Non è un problema mio.»

SCELTE
1. Attraversate aggrappati alla corda → c14_tariffa
   Prova: SQUADRA FOR 30
   Riuscita: le mani bruciano, la corda tiene. Passate in fila, ognuno con la testa dell'altro davanti. Effetti: xp 40
   Fallimento: la corda cede a metà. L'acqua vi trascina prima di restituirvi sulla riva. Effetti: vita -5, eco +1
2. Nuotate sotto i corpi → c14_tariffa
   Requisito: razza caighi
   Riuscita: toccate i morti. Alcuni hanno monete in bocca. Le prendete. Effetti: lumite 60, eco +1
3. Pagate Ciro perché vi porti → c14_tariffa
   Riuscita: vi porta per una via che solo lui vede, e vi fa pagare due volte. Effetti: lumite -40, xp 20

AMBIENTE
- Un corpo, nel mezzo, ha le mani incrociate sul petto e un moschettone legato al polso. L'acqua lo fa girare piano.

REGIA
- Fate passare un bicchiere d'acqua tiepida di mano in mano fino alla fine della scena. Nessuno lo beve.

LOG
- Scoperto: lo strato è allagato d'acqua nera con lumite sciolta; c'è una corda tesa e una guida, Ciro Fango.
- Personaggi: [[Personaggi minori#Ciro Fango]].
- Segni: nessuno.
- Aperto: perché i corpi galleggiano tutti alla stessa distanza.

### SCENA c14_tariffa — Il prezzo della risalita
Immagine: cartello_cenere
Testo: Una piattaforma di legno marcio, sopra il pelo dell'acqua. Su un cartello, scritto con la cenere: PREZZO PER LA RISALITA. Sotto, una tariffa in nomi, ognuno con una cifra. Il vostro è già lì. Anche quello del morto che portate sulla scheggia. Le cifre sono precise, a due decimali, e accanto a ogni cifra una sigla: «g».

SCELTE
1. Leggete la cifra → c14_bilancia
   Riuscita: un numero stupido, esatto. Qualcuno ha pesato la vostra vita e l'ha messa a listino. Effetti: xp 20, eco +1
2. Capite cosa misurano → c14_bilancia
   Requisito: ?segno: lumite_rivelata
   Riuscita: grammi di nome. La cifra è quanta lumite ci caverebbero. Il vostro pesa trentuno. Effetti: eco +1, xp 40
3. Cancellate il vostro nome → c14_bilancia
   Riuscita: la cenere si rifà da sola, con una riga in più. Effetti: lumite 25, xp 10

AMBIENTE
- Sotto la tariffa, un chiodo con un secchiello vuoto. Il chiodo è nuovo; il secchiello ha il manico consumato da una mano sola.

REGIA
- Chi legge la cifra la dica ad alta voce senza commentarla. Se avete la rivelazione, dite «grammi» e lasciate cadere il silenzio.

LOG
- Scoperto: i nomi hanno un prezzo, espresso in peso; il Ribasso fa i conti.
- Personaggi: nessuno.
- Segni: ?lumite_rivelata.
- Aperto: chi tiene il registro dei pesi.

### SCENA c14_bilancia — La bilancia
Immagine: bilancia_barca
Testo: Una bilancia grande come una barca. Su un piatto, lumite in blocchi; sull'altro, un uomo senza gambe, seduto a mani giunte. Il suo peso è esatto. Gli ingranaggi sopra di lui tintinnano come un orologio da tasca. Vi guarda arrivare e sorride come chi ha già fatto il conto. Il piatto del contrappeso è vuoto, e aspetta qualcosa che peserà quanto voi.

DIALOGO
- [[Personaggi minori#Sisto Peso]] (cantilenando): «Il ribasso è equo. Ciò che dai, ti torna.»

SCELTE
1. Mettete un oggetto sul piatto → c14_annegato
   Riuscita: il piatto scende. L'uomo sorride con tutta la faccia. Un giorno ve lo restituirà, cambiato. Effetti: lumite -30, xp 35
2. Truccate la bilancia → c14_annegato
   Prova: AGI 14
   Riuscita: un filo di sabbia nera sul piatto, e nessuno se ne accorge. Il piatto sale, e l'uomo senza gambe smette di sorridere. Muore leggero, a mani giunte. Effetti: lumite 120, eco +1
   Fallimento: il piatto si inclina. Il ribasso morde il polso di chi ha provato. Effetti: vita -5
3. Salite voi sulla bilancia → c14_annegato
   Riuscita: pesate poco. L'uomo lo trova interessante e vi dice quanti nomi portate. Effetti: eco +1, xp 40

AMBIENTE
- Sul piatto del contrappeso, incisi nel legno, undici segni di conto a gruppi di cinque. L'ultimo gruppo è incompleto.

REGIA
- Se potete, accompagnate la scena con un metronomo lento, o con le nocche sul legno. Fermatelo quando il piatto si muove.

LOG
- Scoperto: la bilancia pesa chi passa; Sisto Peso fa da contrappeso.
- Personaggi: [[Personaggi minori#Sisto Peso]].
- Segni: nessuno.
- Aperto: che cosa succede a chi non paga.

### SCENA c14_annegato — Le radici
Immagine: radici_nere
Testo: Dal soffitto pendono radici nere e lucide. Si muovono quando respirate. Alcune hanno mani. Una vi sfiora i capelli con attenzione quasi tenera, poi una seconda prende uno di voi alla caviglia, e il Ribasso lo tira giù senza fretta. L'acqua si chiude sopra la testa. Dal piatto della bilancia, alle vostre spalle, un tintinnio: il ribasso vuole un peso uguale.

DIALOGO
- [[Personaggi minori#Sisto Peso]] (dalla bilancia, senza alzare la voce): «Equo. Uno scende, uno paga.»

SCELTE
1. Pagate con la vostra carne → c14_isola
   Riuscita: chi paga si lascia incidere un taglio profondo sul braccio e lo immerge fino al gomito. L'acqua sente il sangue e molla. Effetti: vita -8, xp 50, +segno: c14_ribasso_pagato
2. Pagate con un nome → c14_isola
   Requisito: ?segno: lumite_rivelata
   Riuscita: chi paga dice a voce alta il nome del proprio morto e lo lascia nell'acqua. Si spegne qualcosa sulla scheggia. L'acqua molla. Effetti: eco -1, xp 50, +segno: c14_ribasso_pagato
3. Tagliate la radice → c14_isola
   Prova: SQUADRA AGI 30
   Riuscita: la radice sanguina e grida da molto sopra, da dove siete venuti. Chi era sotto torna a galla, vivo, tossendo nero. Effetti: xp 60, eco +1
   Fallimento: la radice si stringe prima di cedere. Chi era sotto torna su pieno d'acqua, e nessuno ha tempo di chiedergli come sta. Effetti: vita -6

AMBIENTE
- Una delle radici ha cinque dita e un'unghia mangiata. È della stessa misura della mano di uno di voi.

REGIA
- Chi paga lo dice ad alta voce: «Pago io». Nessun altro deve potersi offrire prima. Se due si offrono insieme, decide chi ha detto «pago» per ultimo.

LOG
- Scoperto: il Ribasso prende uno di voi e restituisce solo contro un peso uguale; si può pagare con il corpo o con un nome.
- Personaggi: [[Personaggi minori#Sisto Peso]].
- Segni: +c14_ribasso_pagato (se si paga) ?lumite_rivelata.
- Aperto: dove va il nome lasciato nell'acqua.

### SCENA c14_isola — Il pezzo di fango
Immagine: isola_fango
Testo: Un pezzo di fango duro, largo quanto un tavolo, esce dall'acqua come la schiena di una bestia. Salite tutti. Uno vomita acqua nera. Un altro stringe l'avambraccio di chi ha pagato, forte, senza dire niente. Sotto il pelo, a dieci passi, una crepa di lumite fa un po' di luce verde. Basta per vedersi in faccia, e per accorgersi di quanto ognuno è cambiato da quando siete partiti.

SCELTE
1. Asciugatevi a vicenda, panni e schiena → c14_secchio
   Effetti: vita +4, xp 20
2. Parlate dei morti sotto il pelo → c14_secchio
   Riuscita: uno dice un nome. Un altro, un altro. Nessuno consola. L'acqua si fa un poco più ferma. Effetti: eco -1, xp 30
3. Lasciate che Giobatta canti a bocca chiusa → c14_secchio
   Requisito: ?segno: bruno_salvo
   Riuscita: Giobatta canta senza parole. Le ventidue voci nel braccio ascoltano, e per la durata del canto tacciono. Effetti: xp 40, rapporto: Giobatta Cima +1

AMBIENTE
- Sul fango, impresse, due orme di bambino che entrano in acqua e non ne escono. Hanno la stessa lunghezza da anni.

REGIA
- Abbassate le luci, o accendete una candela sola. Per due minuti nessuno parla.

LOG
- Scoperto: sul fango si è al sicuro, per poco; l'acqua cambia chi l'ha pagata.
- Personaggi: [[Giobatta Cima]] (se salvo).
- Segni: ?bruno_salvo.
- Aperto: chi sta per calare il secchio.

### SCENA c14_secchio — Il secchio dall'alto
Immagine: secchio_corda
Testo: Una corda scende dalla volta con un secchio legato alla fine. Dondola a un palmo dal pelo dell'acqua. Dentro, avvolto nello straccio, un messaggio. La corda non è di Orlo: ha fibre di canapa mescolate a fibre di ogni altro tipo, fili rubati e riannodati. Ciro Fango la guarda da lontano e non la tocca. «Non è per me» dice. «È per voi.»

DIALOGO
- [[Personaggi minori#Ciro Fango]] (senza avvicinarsi): «Un secchio che scende per qualcuno non l'ho mai visto scendere per niente.»

SCELTE
1. Prendete il messaggio dal secchio → c14_messaggio_ladro
   Requisito: ?segno: ladro_liberato
2. Prendete il messaggio dal secchio → c14_messaggio_orsola
   Requisito: !segno: ladro_liberato, ?segno: patto_orsola
3. Prendete il messaggio dal secchio → c14_messaggio_nessuno
   Requisito: !segno: ladro_liberato, !segno: patto_orsola

AMBIENTE
- La corda, vista da vicino, è fatta di centinaia di pezzetti annodati, ognuno col suo nodo, e ogni nodo ha un nome piccolo scritto con il carbone.

REGIA
- Fate dondolare qualcosa di piccolo davanti alla luce: una chiave, una moneta. Smette quando qualcuno allunga la mano.

LOG
- Scoperto: qualcuno cala un secchio per voi; la corda è fatta di fili rubati.
- Personaggi: [[Personaggi minori#Ciro Fango]].
- Segni: ?ladro_liberato ?patto_orsola.
- Aperto: chi è l'altro capo della corda.

### SCENA c14_messaggio_ladro — La Lunga
Immagine: messaggio_ladro
Condizione: ?segno: ladro_liberato
Testo: Sul pezzo di straccio, in carbone, in una calligrafia da cordaio: «La Lunga arriva fin qui. Legatevi. Dieci anni di furti: nessuno ha mai pesato quanto. Sentii tirare dal basso, e non era un peso. Non ve lo dico ad alta voce. Il nome di uno dei miei: Tommaso Greve. Ditelo, se qualcuno lo chiede.» Non c'è firma. Sul bordo, il nodo da ladro, quello che avete già visto sulla gabbia.

DIALOGO
- [[Il ladro di corde]] (la voce, dal fondo della corda, lontanissima, senza che nessuno la senta): «Io ho un debito con Giobatta. Non glielo dico.»

SCELTE
1. Agganciatevi alla corda → fine_capitolo
   Riuscita: il capo mobile si lascia legare con un moschettone, e la corda tira appena, come da una mano che sa che c'è qualcuno. Effetti: xp 60, eco -1, +segno: c14_corda_ladro
2. Ripetete a voce alta il nome di Tommaso Greve → fine_capitolo
   Riuscita: l'acqua ferma un attimo. Il nome si posa sul pelo come una foglia. Effetti: eco -1, xp 50
3. Tagliate il capo, non vi fidate → fine_capitolo
   Riuscita: la corda cade nell'acqua senza rumore. In alto, qualcuno la sente cadere. Effetti: lumite 30, eco +1

AMBIENTE
- Il moschettone del secchio è uguale a quello che avete visto sulla corda maestra, ma più piccolo, e senza sangue.

REGIA
- Leggete il messaggio con la voce più bassa del tavolo. Alla frase sul tirare dal basso, fate una pausa lunga.

LOG
- Scoperto: il ladro liberato in C02 ha costruito una corda fino al Ribasso; ha sentito dal basso un richiamo, non un peso.
- Personaggi: [[Il ladro di corde]].
- Segni: ?ladro_liberato +c14_corda_ladro (se vi agganciate).
- Aperto: dove arriva la corda, e chi sta all'altro capo.

### SCENA c14_messaggio_orsola — Il tè
Immagine: messaggio_orsola
Condizione: !segno: ladro_liberato, ?segno: patto_orsola
Testo: Dentro il secchio, un biglietto crema piegato in quattro, e accanto una tazza di porcellana. Il tè è tiepido, e sa di limone. Sul biglietto, in una grafia da cancelleria, pulita: «Cari, i miei ho dovuto fermarli io: non erano all'altezza. Il patto è in piedi, per quel che vale a questa profondità. Scendete, e non tardate: il tè si fredda. O. F.» Sul fondo della tazza, tre granelli di lumite.

DIALOGO
- [[Adelasia Cassone]] (la grafia, ma si legge come una voce): «Vi offro sempre qualcosa, cari. Non è per gentilezza.»

SCELTE
1. Bevete il tè → fine_capitolo
   Riuscita: sa di casa. Per un momento nessuno ricorda perché. Effetti: vita +4, eco +1
2. Rovesciate il tè nell'acqua → fine_capitolo
   Riuscita: l'acqua nera lo prende senza rumore, come una moneta. Effetti: xp 30, lumite 20
3. Leggete il biglietto con un occhio ai fili del secchio → fine_capitolo
   Requisito: ?segno: orsola_tradita
   Riuscita: la grafia è pulita, ma ha una piega nuova: la firma è ripassata due volte. Il patto che Adelasia dice «in piedi» ha già rotto una gamba. Effetti: xp 40, eco +1

AMBIENTE
- La tazza ha una crepa sottile sul bordo. L'ha fatta il viaggio, o una mano.

REGIA
- Fate passare una tazza vera, anche vuota, di mano in mano. Chi la tiene, la tiene fino alla fine.

LOG
- Scoperto: Adelasia manda tè e biglietti anche qui; i suoi uomini sono morti a bordo.
- Personaggi: [[Adelasia Cassone]].
- Segni: ?patto_orsola ?orsola_tradita.
- Aperto: dove si trova Adelasia ora.

### SCENA c14_messaggio_nessuno — Il secchio vuoto
Immagine: secchio_vuoto
Condizione: !segno: ladro_liberato, !segno: patto_orsola
Testo: Lo straccio nel secchio è bianco. Lo svolgete. Dentro c'è un pizzico di sale grigio, e nient'altro. Il capo della corda, in alto, è tagliato netto: l'hanno tagliato dopo averlo calato. Chiunque abbia mandato il secchio ha lasciato soltanto il sale. Ciro Fango annusa il pizzico e si ritrae di due passi. «Mondatori» dice. «Sono passati da qui, e non erano quelli che vi seguono.»

SCELTE
1. Seguite il sale fino alla riva → fine_capitolo
   Riuscita: il sale è stato lasciato a ogni attracco, uno ogni cento passi, come briciole. Effetti: xp 50, eco +1
2. Buttate il secchio nell'acqua → fine_capitolo
   Effetti: xp 20
3. Chiedete a Ciro dove portano le tracce → fine_capitolo
   Riuscita: «Giù» dice. «Dove portano tutte.» Effetti: xp 30, lumite -20

AMBIENTE
- Il sale è grigio, ruvido, con dentro schegge di cristallo che brillano soltanto se lo guardate di lato.

REGIA
- Fate passare un pizzico vero di sale. Chi lo tiene, lo lascia cadere nel palmo dell'altro.

LOG
- Scoperto: qualcuno ha calato il secchio e lo ha tagliato dopo, lasciando solo sale; il culto è passato di qui con un'altra squadra, non quella che vi segue.
- Personaggi: [[Personaggi minori#Ciro Fango]].
- Segni: nessuno.
- Aperto: chi guida i Mondatori.

## Versione B (scaletta)
**Il lago dei pesi.** Stesso scopo: attraversare l'acqua, pagare, ricevere o no un messaggio.
1. Apertura: il Ribasso è un lago coperto da una cupola bassa; si attraversa su una chiatta che affonda a ogni passo: prova di squadra FOR per spingerla.
2. Raccordo: la tariffa è scritta sul fondo della chiatta, in carboncino; letta con `lumite_rivelata`, mostra l'unità (grammi di nome).
3. Chiave 1: la bilancia è un'asta con due ceste appese a una trave; il contrappeso è Sisto Peso, che parla per cantilena.
4. Cost-scelta: un compagno scivola in acqua e le radici lo prendono; si paga con la carne o con un nome (`c14_ribasso_pagato`).
5. Intimità: una zattera di pelle di pesce; Giobatta (se salvo) canta senza parole.
6. Chiusura: il secchio scende da un pozzo; stesse tre varianti (ladro, Adelasia, nessuno).

## Versione C (scaletta)
**La cisterna.** Stesso scopo, luogo e colpo di scena diversi.
1. Apertura: una cisterna di mattoni, una scala che scende in acqua; una corda rossa di canapa tesa a pelo.
2. Raccordo: il cartello della tariffa è inciso nella pietra e si legge solo sott'acqua.
3. Chiave 1: la bilancia è appesa a una volta; i contrappesi sono corpi senza nome.
4. Cost-scelta: un compagno viene tirato giù dall'acqua; chi paga con il corpo si lascia cavare un dente (vita -8), chi paga con un nome lo dice sul pelo.
5. Intimità: una nicchia asciutta con un fuoco di sego; Ciro Fango racconta il suo nome per intero, una sola volta.
6. Chiusura: il messaggio arriva in una bottiglia di vetro scura; stesse tre varianti.

## Da collegare
- `c14_ribasso_pagato`: letto in [[C16 La Matricola]] (scena c16_righe: il registro conta chi ha pagato).
- `c14_corda_ladro`: letto in [[C17 Il Kaiadas]] (scena c17_orlo) e in [[C18 Il Baratro]] (c18_soglia).
- `ladro_liberato`: letto qui (c14_secchio) e atteso in [[C18 Il Baratro]].
- Nel messaggio del ladro compare un nome di morto, Tommaso Greve, inventato qui: se [[Il ladro di corde]] ha già i nomi dei suoi dieci compagni nella nota, allinearlo.
