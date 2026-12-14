---
tipo: capitolo
id: c17
titolo: Il Kaiadas
strato: "[[11 Il Kaiadas]]"
movimento: III
atto: IX
versioni: [A, B, C]
personaggi: [Il Cordaio Impiccato, Giobatta Cima, Gnese Cima, Zanetta Spluga, Alvise Mezzaluce, Diacono Cerafredda, Madre Bonadonna del Sale, Vescovo Gaudenzio]
segni_creati: [traditore_risparmiato, traditore_ucciso, c17_traditore_sfuggito, c17_gettati_salutati, c17_capo_morto]
segni_letti: [cordaio_frammento, cordaio_bruciato, bruno_salvo, bruno_abbandonato, ivo_amico, indovinello_maren, c14_corda_ladro, lumite_rivelata, nome_aperto]
stato: bozza
---
# C17 Il Kaiadas

**Sinossi.** Il pozzo dove si gettavano i condannati, prima che Orlo esistesse. Si scende con le ossa di chi è caduto prima. Sul fondo vivono i Gettati: braccia troppo lunghe per cadere, pelle liscia come cera. Sono i discendenti di quelli che sono sopravvissuti alla caduta. Il frammento del Cordaio parla con la voce di [[Giobatta Cima]], o il suo nome manca. Poi il culto scende, e con il culto il traditore della Notte della Bocca, più forte: qui si decide se vive o muore.

## Struttura
- **APERTURA**: c17_orlo
- **CHIAVE 1**: c17_ossario (dopo la 2ª stanza)
- **CHIAVE 2**: c17_arrivo (dopo la 4ª stanza)
- **BOSS**: il traditore della [[La Notte della Bocca|Notte della Bocca]] ([[Gnese Cima]], [[Zanetta Spluga]] o [[Alvise Mezzaluce]], secondo il sorteggio `traditore`), in forma di dilemma più che di duello (scena c17_dilemma)
- **CHIUSURA**: c17_fondo

## Collegamenti
- Viene da: [[C16 La Matricola]] (`lumite_rivelata` come verità intera), [[C14 Il Ribasso]] (`c14_corda_ladro`), [[C02 Il Cordaio Impiccato]] (`cordaio_frammento` / `cordaio_bruciato`), [[C09 Le campane]] (`bruno_salvo` / `bruno_abbandonato`), [[C03 Gravità storta]] (`ivo_amico`, `indovinello_maren`), [[C06 La Madre delle Radici]] (il sorteggio `traditore`).
- Porta a: [[C18 Il Baratro]] (`traditore_risparmiato`, `traditore_ucciso`, `c17_traditore_sfuggito`, `c17_gettati_salutati`, `c17_capo_morto`).

## Versione A (completa)

### SCENA c17_orlo — L'orlo del pozzo
Immagine: orlo_pozzo
Testo: Un buco nel mondo. Dall'orlo non si vede il fondo, né la luce. Un lungo scivolo di ossa spinge giù, e le ossa sono tiepide, come lasciate da poco. Qui venivano gettati i condannati prima che esistesse la Calata. Qui ancora cadono, nel buio, e nessuno li sente toccare terra. Vi accorgete che il vento che sale ha un sapore di pane e di sale.

SCELTE
1. Scendete sulle ossa → c17_gettati
   Riuscita: scricchiolano sotto i piedi. Alcune sono ancora tiepide. Effetti: xp 25, eco +1
2. Calatevi a corda lungo la parete → c17_gettati
   Prova: SQUADRA AGI 30
   Riuscita: la corda scorre. Avete le mani nere ma intere. Effetti: xp 50
   Fallimento: la corda si sfila. Cadete per un tratto, poi vi riprendete. Effetti: vita -6
3. Legatevi alla corda della Lunga → c17_gettati
   Requisito: ?segno: c14_corda_ladro
   Riuscita: la corda del ladro arriva fino a qui, annodata a ogni pezzo con un nome piccolo. Scendete appesi a un lavoro di dieci anni. Effetti: xp 60, eco -1

AMBIENTE
- Il bordo del pozzo è consumato da mani che si sono aggrappate. Una sola lunghezza è più liscia delle altre, ed è bassa.

REGIA
- Fate cadere qualcosa di piccolo dal tavolo, una moneta, e non guardate dove finisce.

LOG
- Scoperto: il Kaiadas è un pozzo; si scende per ossa o per corda.
- Personaggi: nessuno.
- Segni: ?c14_corda_ladro.
- Aperto: chi vive sul fondo.

### SCENA c17_gettati — I Gettati
Immagine: gettati_cerchio
Testo: Dal buio escono sagome magre, con la pelle liscia come cera e le braccia troppo lunghe per cadere. Non attaccano. Aspettano, in cerchio, che qualcuno li saluti. In fondo al cerchio c'è una culla fatta di costole, e dentro un neonato con le braccia già lunghe. Una donna, la prima del cerchio, vi guarda le mani e poi il petto di chi porta il Nome Aperto.

DIALOGO
- [[Personaggi minori#Cenno]] (lenta, tonda, fatta di vocali): «Giù. Voi. Giù?»
- [[Personaggi minori#Cenno]] (indicando la culla): «Le madri cadevano. Alcune restavano. Noi siamo nate dopo.»

SCELTE
1. Salutate → c17_ossario
   Riuscita: vi rispondono con una voce di bambino, poi di vecchio, poi di donna. Il cerchio si apre. Effetti: xp 40, eco +1, +segno: c17_gettati_salutati
2. Estraete l'arma → c17_ossario
   Riuscita: il cerchio si stringe. Le braccia lunghe si alzano e non si abbassano finché non rinfoderate. Effetti: vita -4, xp 15
3. Chiedete a Cenno chi sono i Gettati → c17_ossario
   Requisito: ?segno: lumite_rivelata
   Riuscita: «Quelli di sopra ci chiamano leggende. Siamo i figli di quelli gettati prima che ci fosse Orlo. I ceppati, i matricolati, gli ossuti: cugini.» Effetti: eco +1, xp 50, +segno: c17_gettati_salutati
4. Mostrate la bocca sul petto → c17_ossario
   Requisito: ?segno: nome_aperto
   Riuscita: Cenno posa due dita sulla ferita. La bocca sussurra, e il cerchio lo ripete in coro, a mezza voce. Poi si sposta, e vi lascia passare. Effetti: eco +1, xp 40, +segno: c17_gettati_salutati

AMBIENTE
- Le braccia dei Gettati hanno un gomito in più, a metà tra spalla e polso: servono a non cadere, non a colpire.

REGIA
- Chi interpreta Cenno parla molto lentamente, sulle vocali. Tutti, nel cerchio, ripetono l'ultima parola della frase, a mezza voce.

LOG
- Scoperto: i Gettati sono i figli dei condannati gettati prima di Orlo; le razze profonde discendono da loro.
- Personaggi: [[Personaggi minori#Cenno]].
- Segni: +c17_gettati_salutati ?lumite_rivelata ?nome_aperto.
- Aperto: dove portano il cerchio.

### SCENA c17_ossario — L'ossario che respira
Immagine: ossario
Testo: Una montagna di ossa che si muove da sola, come una grande bestia dormiente. Ogni tanto una mano sale in superficie e ci ricade. È il modo in cui il pozzo respira. Una donna molto vecchia vive sul fianco, in una nicchia tra due femori, con una coperta di tela cerata sulle ginocchia. Parla come chi ha dormito lunghissimo e si è appena svegliato.

DIALOGO
- [[Personaggi minori#Madre Costa]] (rauca, appoggiata): «Tutti gli ossi hanno un nome. Siete venuti a prendere il vostro?»

SCELTE
1. Tirate fuori il frammento del Cordaio → c17_frammento
   Requisito: ?segno: cordaio_frammento
2. Dite a Madre Costa del Cordaio che avete bruciato → c17_fuoco
   Requisito: ?segno: cordaio_bruciato
   Riuscita: «Un uomo senza nome cammina tra le ossa a cercare il suo» dice, e lo vedete: una sagoma di cenere che solleva le ossa una a una e le posa. Nessuno lo ferma. Effetti: eco +1, xp 40
3. Cercate l'osso col vostro nome → c17_fuoco
   Prova: MEN 14
   Riuscita: tra mille ossa ne trovate una, piccola, con un nome in grafia da cancelleria. Non è il vostro. Ma vi somiglia. Effetti: xp 40, eco +1
   Fallimento: l'ossario si muove. Un femore vi prende alla caviglia e vi tira finché Madre Costa non batte tre colpi. Effetti: vita -4
4. Attraversate senza svegliarlo → c17_fuoco
   Prova: SQUADRA AGI 30
   Riuscita: passate in punta di piedi. Non vi guarda nemmeno. Effetti: xp 40
   Fallimento: un osso scatta. Il mucchio si solleva, poi si ricompone. Effetti: vita -6, eco +1

AMBIENTE
- Sul fianco dell'ossario, una mano ferma tiene un osso lungo: è il femore di una donna, con un nastro rosso legato intorno.

REGIA
- Fate un rumore lento, di scricchiolio, come un mucchio che si assesta: sassolini in una scatola, scossa ogni dieci secondi.

LOG
- Scoperto: l'ossario respira; Madre Costa sa che tutti gli ossi hanno un nome; il Cordaio bruciato è una sagoma di cenere che cerca il suo.
- Personaggi: [[Personaggi minori#Madre Costa]], [[Il Cordaio Impiccato]] (cenere, se bruciato).
- Segni: ?cordaio_frammento ?cordaio_bruciato.
- Aperto: che cosa dice il frammento, se lo avete.

### SCENA c17_frammento — La voce nel frammento
Immagine: frammento_voce
Condizione: ?segno: cordaio_frammento
Testo: Il frammento di lumite che avete tolto al Cordaio si accende nella tasca. Dentro, una riga incisa, che nessuno ha mai saputo leggere, comincia a parlare con voce d'uomo, a bassa voce, con le pause di chi non ha dormito. Dice quello che il Cordaio ripeteva a ogni respiro, ma ora la voce ha un'età, e un peso, e un modo di prendere fiato prima dell'ultima parola.

DIALOGO
- La voce nel frammento ([[Giobatta Cima]], dieci anni prima): «Scusatemi. Non c'era altro modo.»
- La voce nel frammento: «Mi chiamavano. Per nome. Tutti e sedici.»

SCELTE
1. Lasciate che Giobatta risponda alla sua voce → c17_fuoco
   Requisito: ?segno: bruno_salvo
   Riuscita: Giobatta ascolta, con la mano di cristallo sulla bocca. Poi risponde alla propria voce, piano: «Era vero.» Le ventidue voci non dicono niente. Effetti: eco -1, xp 60, rapporto: Giobatta Cima +1
2. Ascoltate la frase fino in fondo → c17_fuoco
   Riuscita: la voce ripete, e a ogni ripetizione cade una parola. Alla terza resta solo «per nome». Effetti: eco +1, xp 40
3. Date il frammento a Madre Costa → c17_fuoco
   Riuscita: lo prende con due dita e lo mette nella culla dei Gettati. La voce continua, a bocca chiusa, finché il neonato non si addormenta. Effetti: lumite -50, xp 40

AMBIENTE
- La riga incisa sul frammento, ora che la voce parla, si legge: è il nome di Giobatta, ripetuto undici volte, ogni volta un po' più corto.

REGIA
- Se avete registrato una voce d'uomo, fatela partire a volume basso. Altrimenti una voce sola, da leggere piano, senza recitare.

LOG
- Scoperto: il frammento del Cordaio parla con la voce di Giobatta di dieci anni prima: lo chiamavano per nome; ha tagliato per non scendere.
- Personaggi: [[Giobatta Cima]] (voce; presente se salvo), [[Il Cordaio Impiccato]].
- Segni: ?cordaio_frammento ?bruno_salvo.
- Aperto: chi lo chiamava.

### SCENA c17_fuoco — La lanterna sotto le ossa
Immagine: lanterna_ossa
Testo: Sotto un cumulo di ossa, una lanterna di lumite ancora accesa. Non appartiene a nessuno. Vi sedete attorno, con le spalle contro il bordo dell'ossario che respira. Per un po' ascoltate quel respiro e vi accorgete di respirare con lui. I Gettati vi guardano da lontano, in cerchio, senza avvicinarsi. Qualcuno spezza il pane che resta in tante parti quanti siete.

SCELTE
1. Lasciate che Giobatta parli ai Gettati con le sue voci → c17_arrivo
   Requisito: ?segno: bruno_salvo
   Riuscita: le ventidue voci dicono i loro nomi, uno per uno, e i Gettati li ripetono a occhi chiusi. Per la prima volta nessuna dice che è colpa sua. Effetti: eco -1, xp 50, rapporto: Giobatta Cima +1
2. Ascoltate la voce che sale dal pozzo → c17_arrivo
   Requisito: ?segno: bruno_abbandonato
   Riuscita: da molto sopra una voce fatta di ventidue voci dice: «Non risalite. Scusate.» Nessuno risponde. Poi, più basso: «Tenetevi a destra.» Effetti: eco +1, xp 40
3. Dividete il lume e raccontate una cosa → c17_arrivo
   Riuscita: ognuno dice qualcosa che non aveva ancora detto, e l'ossario si ferma un momento, come chi ascolta. Effetti: eco -1, xp 30

AMBIENTE
- Nella lanterna, sotto il vetro, un nome scritto con la punta di uno spillo. Il nome è rovesciato, per essere letto da dentro.

REGIA
- Abbassate le luci. Una candela sola, come in C15, ma stavolta tenetela in mezzo, non in un angolo.

LOG
- Scoperto: l'ossario respira, e chi gli sta vicino respira con lui; Giobatta, se salvo, parla ai Gettati con le sue voci.
- Personaggi: [[Giobatta Cima]] (se salvo o come voce).
- Segni: ?bruno_salvo ?bruno_abbandonato.
- Aperto: chi sta scendendo sul pozzo.

### SCENA c17_arrivo — Il sale scende
Immagine: sale_scende
Testo: Dall'orlo, molto in alto, scende una pioggia sottile di sale grigio. Poi le torce: una fila di lumi gialli che gira intorno alla parete come una vite. Mondatori, con le lame in spalla e i pugni di sale nelle borse, a passo di processione. In testa a tutti, due figure: il capo del culto, e accanto un'altra, più piccola, che cammina un po' avanti con una lumite chiara a coprirle un avambraccio. Vi vede e rallenta.

SCELTE
1. Aspettate il traditore → c17_traditore_nessa
   Requisito: ?sorteggio: traditore=nessa
2. Aspettate il traditore → c17_traditore_maren
   Requisito: ?sorteggio: traditore=maren
3. Aspettate il traditore → c17_traditore_ivo
   Requisito: ?sorteggio: traditore=ivo

AMBIENTE
- I Mondatori camminano in coppie, il pugno di sale chiuso. Ogni dieci passi uno lo lascia cadere, e il sale non fa rumore.

REGIA
- Fate cadere sale vero sul tavolo, a manciate, uno ogni dieci secondi. Se non c'è sale, zucchero, e nessuno lo mangia.

LOG
- Scoperto: il culto è sceso dopo di voi; il traditore della Notte della Bocca è tra loro.
- Personaggi: nessuno (il traditore compare nelle scene seguenti).
- Segni: ?sorteggio traditore.
- Aperto: chi sta al centro.

### SCENA c17_traditore_nessa — Gnese
Immagine: nessa_lumite
Condizione: ?sorteggio: traditore=nessa
Testo: Gnese ha un avambraccio trasformato in lumite chiara, e porta la mano come si porta un arnese. I capelli sono legati con una cordicella nuova. Alle sue spalle, quattro Mondatori con il sale in pugno. Non guarda voi. Guarda dietro di voi, tra le ossa, dove si muove qualcosa. Poi conta: uno, due, tre. Si ferma. Le dita tremano: ha contato un compagno in più, o in meno.

DIALOGO
- [[Gnese Cima]] (secca, sottovoce): «Uno. Due. Tre. Siete in tre. Il quarto posto lo tengo io.»
- [[Gnese Cima]]: «Dov'è?»

SCELTE
1. Lasciate che Giobatta le parli → c17_dilemma
   Requisito: ?segno: bruno_salvo
   Riuscita: Giobatta esce dall'ombra con la mano di cristallo aperta. Gnese lo guarda. L'arma le cala di due dita. Lui dice: «Scusa.» Effetti: xp 70, rapporto: Giobatta Cima +1
2. Ditele dove l'avete lasciato → c17_dilemma
   Requisito: ?segno: bruno_abbandonato
   Riuscita: lo dite per intero, senza girarci intorno. Gnese non alza l'arma. Per un momento non conta niente. Effetti: eco +1, xp 50
3. Alzate l'arma → c17_dilemma
   Riuscita: Gnese alza il mento, e i Mondatori si dispongono in semicerchio. Effetti: xp 20

AMBIENTE
- Sul bordo della manica della giacca di Gnese, un sale grigio che prima non c'era.

REGIA
- Chi interpreta Gnese conta ad alta voce, ogni volta che ha qualcosa da non dire.

LOG
- Scoperto: Gnese è con il culto, ha lumite chiara nel braccio e cerca ancora suo padre.
- Personaggi: [[Gnese Cima]], [[Giobatta Cima]] (se salvo).
- Segni: ?bruno_salvo ?bruno_abbandonato.
- Aperto: che cosa farà con voi.

### SCENA c17_traditore_maren — Zanetta
Immagine: maren_occhi
Condizione: ?sorteggio: traditore=maren
Testo: Zanetta ha una benda nuova e due occhi di lumite incastonati sotto, bianchi, che vedono. Cammina con una mano sulla corda, l'altra a mezz'aria, come se leggesse. La Santa Gola la segue a due passi, senza cercare di sorpassarla: la strada la conosce lei. Si ferma sul ripiano, sporge il mento verso di voi e vi guarda uno per uno, come si guardano toponimi su una carta.

DIALOGO
- [[Zanetta Spluga]] (tecnica, a tono piatto): «Tre passi avanti c'è un gradino. Lo dico una volta: lo dico a pagamento.»
- [[Zanetta Spluga]]: «Il vostro nome sta bene lì. Gli altri li metto dopo.»

SCELTE
1. Ditele la risposta dell'indovinello → c17_dilemma
   Requisito: ?segno: indovinello_maren
   Riuscita: «Il nome.» Zanetta sobbalza, e per un attimo gli occhi nuovi non vedono niente. Poi la benda si stringe. Effetti: xp 60, eco -1
2. Chiedetele cosa vede → c17_dilemma
   Riuscita: «Una strada» dice. «Una sola. Voi ci siete già.» Effetti: eco +1, xp 30
3. Alzate l'arma → c17_dilemma
   Riuscita: Zanetta inclina la testa, come se la mossa fosse già sulla mappa. Effetti: xp 20

AMBIENTE
- Gli occhi di lumite hanno sotto una sottile riga nera: la prima linea di una mappa non finita.

REGIA
- Chi interpreta Zanetta parla con precisione, misurando: «a tre passi», «un quarto di corda».

LOG
- Scoperto: Zanetta ha occhi di lumite e guida la Santa Gola sulla strada giusta.
- Personaggi: [[Zanetta Spluga]].
- Segni: ?indovinello_maren.
- Aperto: che cosa farà con voi.

### SCENA c17_traditore_ivo — Alvise
Immagine: ivo_ali
Condizione: ?sorteggio: traditore=ivo
Testo: Alvise ha ali di lumite blu, dure come vetro, che sbattono senza rumore. Il cappello con la piuma bruciata non c'è più. I Mondatori lo trattano da pari: gli lasciano il passo, gli passano l'acqua. Non dice «gloria». Guarda voi con la bocca chiusa, come chi ha ancora in gola una battuta che non è riuscito a dire, e si decide a non dirla.

DIALOGO
- [[Alvise Mezzaluce]] (senza sorriso, a voce piatta): «Non sono venuto per parlare.»
- [[Alvise Mezzaluce]]: «Quanto devo? Non lo so più. Hanno cancellato la cifra.»

SCELTE
1. Ricordategli il pane → c17_dilemma
   Requisito: ?segno: ivo_amico
   Riuscita: Alvise si ferma, poi dice il vostro nome per intero e sbaglia una sillaba, come chi ha dimenticato come si fa. Le ali si abbassano. Effetti: xp 70, eco -1
2. Ditegli che non gli dovete niente → c17_dilemma
   Riuscita: la bocca di Alvise si storce in un mezzo sorriso che non arriva a niente. Effetti: xp 30
3. Alzate l'arma → c17_dilemma
   Riuscita: le ali scattano in avanti. I Mondatori si fermano. Effetti: xp 20

AMBIENTE
- Tra le ali di lumite, in un punto vicino alla spalla, la piuma bruciata del cappello è rimasta incastrata, nera su blu.

REGIA
- Chi interpreta Alvise non dice «gloria» per tutto il capitolo. Se qualcuno lo dice per lui, ride.

LOG
- Scoperto: Alvise ha ali di lumite blu e un seguito di Mondatori; non dice più «gloria».
- Personaggi: [[Alvise Mezzaluce]].
- Segni: ?ivo_amico.
- Aperto: che cosa farà con voi.

### SCENA c17_dilemma — Un nome intero
Immagine: dilemma_ossa
Testo: Il traditore alza la mano: due Mondatori prendono uno di voi per le braccia e lo trascinano al centro del cerchio. Il sale cade a manciate. «Un nome intero» dice il traditore. «Uno solo, per la Gola. Poi vi lascio andare.» La lama è sulla gola di chi è tenuto. L'ossario respira, a tempo con voi, a tempo con loro. I Gettati stanno a guardare, in cerchio, a braccia lunghe.

DIALOGO
- Il traditore (senza guardare il prigioniero): «Non c'è altro modo. Ve lo avrei detto prima, ma non avrei avuto il fiato.»

SCELTE
1. Uccidete il traditore → c17_capo
   Prova: SQUADRA FOR 36
   Riuscita: la lama del traditore si abbassa tardi. Cade, e il sale si macchia di rosso. Sul viso, per un momento, l'espressione di chi ha aspettato questa fine. Effetti: xp 90, eco +1, +segno: traditore_ucciso
   Fallimento: la lama vi apre il fianco prima di cedere. Il traditore cade comunque. Effetti: vita -10, eco +1, +segno: traditore_ucciso
2. Risparmiate il traditore → c17_capo
   Prova: MEN 15
   Riuscita: dite il suo nome, quello vero. L'arma cala. Il prigioniero respira. Il traditore resta in piedi, senza capire cosa farne. Effetti: xp 80, eco -1, +segno: traditore_risparmiato
   Fallimento: il traditore esita, poi stringe. La lama taglia, non abbastanza per uccidere. Cala l'arma, tardi. Effetti: vita -8, xp 40, +segno: traditore_risparmiato
3. Cedete un nome al posto del prigioniero → c17_capo
   Riuscita: uno di voi dice il proprio nome per intero ai Mondatori. Il sale lo prende. Il prigioniero viene lasciato. Chi ha dato resta in piedi, con meno nome di prima. Il traditore si allontana con il culto. Effetti: eco +2, xp 60, +segno: c17_traditore_sfuggito
4. Lasciate che passino → c17_capo
   Riuscita: i Mondatori sciolgono il prigioniero, che cade in ginocchio. Il traditore va avanti, verso il fondo, e non si volta. Effetti: vita -6, xp 20, +segno: c17_traditore_sfuggito

BARK
- Il traditore · entra in combattimento · (alza la mano, e i Mondatori si dispongono)
- Il traditore · colpo · «Un nome. Uno solo.»
- Il traditore · seconda fase (metà vita) · (la lumite del braccio si apre in una lama lunga come un remo, e il sale si leva come nebbia)
- Il traditore · muore · (senza dire una parola, guardando uno di voi)

AMBIENTE
- Il sale sul pavimento ha preso la forma di una bocca, grande come una stanza, con i denti verso l'alto.

REGIA
- Se potete, scegliete a caso chi dei giocatori è il prigioniero, senza che nessuno lo sappia prima. Quando il traditore parla, fermate ogni suono nella stanza.

LOG
- Scoperto: il traditore vuole un nome intero in cambio di tutti; lo uccidete, lo risparmiate, o lo lasciate al culto.
- Personaggi: il traditore ([[Gnese Cima]], [[Zanetta Spluga]] o [[Alvise Mezzaluce]]).
- Segni: +traditore_ucciso o +traditore_risparmiato o +c17_traditore_sfuggito.
- Aperto: il capo del culto, alle spalle.

### SCENA c17_capo — Chi porta il sale
Immagine: capo_culto
Testo: Il capo del culto non ha mosso un passo. Ha guardato tutto dall'orlo del cerchio con le mani giunte, come a una funzione. Ora il pozzo lo guarda a sua volta. Le ossa del pavimento si spostano di un palmo verso di lui. I Gettati chiudono il cerchio senza una parola. I Mondatori, uno dopo l'altro, smettono di lasciare cadere il sale.

SCELTE
1. Voltatevi verso il Diacono → c17_capo_cera
   Requisito: ?sorteggio: capo_culto=cerafredda
2. Voltatevi verso la Badessa → c17_capo_livia
   Requisito: ?sorteggio: capo_culto=livia
3. Voltatevi verso il Vescovo → c17_capo_gaud
   Requisito: ?sorteggio: capo_culto=gaudenzio

AMBIENTE
- A terra, nel sale, un cerchio di impronte che si stringono intorno a un solo paio di scarpe.

REGIA
- Nessun suono. Chi parla aspetta che la stanza intera abbia smesso di respirare.

LOG
- Scoperto: il Kaiadas riconosce il capo del culto.
- Personaggi: il capo del culto ([[Diacono Cerafredda]], [[Madre Bonadonna del Sale]] o [[Vescovo Gaudenzio]]).
- Segni: ?sorteggio capo_culto.
- Aperto: chi muore e chi vince.

### SCENA c17_capo_cera — Il Diacono
Immagine: cera_pozzo
Condizione: ?sorteggio: capo_culto=cerafredda
Testo: Il [[Diacono Cerafredda]] ha le candele sul petto, tutte accese, in file strette. Non cerca di difendersi. Guarda il pozzo come si guarda il tavolo di un'ultima cena. Il Kaiadas non lo ferma: lo aspetta. I Gettati, in cerchio, hanno la faccia di chi riconosce una cosa e non sa ancora dire che cosa. Cenno fa un passo avanti, e nessuno la ferma.

DIALOGO
- [[Diacono Cerafredda]] (a mezza voce, senza girarsi): «Una sola offerta ancora, e poi basta. Lo prometto.»

SCELTE
1. Costringetelo all'ultima offerta → c17_fondo
   Riuscita: il Diacono dà all'orlo l'unico nome che gli resta e si getta. Le candele si spengono una dopo l'altra, in fila, mentre cade. Effetti: eco +1, xp 70, +segno: c17_capo_morto
2. Lasciate che i Gettati lo guardino → c17_fondo
   Requisito: ?segno: c17_gettati_salutati
   Riuscita: i Gettati lo riconoscono per ciò che è. Cenno gli posa due dita sulla fronte, e lui cade senza che nessuno l'abbia toccato. Effetti: xp 80, +segno: c17_capo_morto
3. Lasciatelo risalire → c17_fondo
   Riuscita: lo guardate andare verso la parete, le candele sul petto, un gradino alla volta. Il culto ha ancora un volto. Effetti: xp 20

AMBIENTE
- Una candela, sul petto del Diacono, è già spenta: la più piccola, in basso, a sinistra.

REGIA
- Chi interpreta il Diacono parla a voce molto bassa. Tutti accendono, nella stanza, una candela vera e la tengono accesa.

LOG
- Scoperto: il Diacono può morire gettandosi o per mano dei Gettati.
- Personaggi: [[Diacono Cerafredda]].
- Segni: ?c17_gettati_salutati +c17_capo_morto (se muore).
- Aperto: chi dirige il culto, dopo.

### SCENA c17_capo_livia — La Badessa
Immagine: livia_giara
Condizione: ?sorteggio: capo_culto=livia
Testo: La [[Madre Bonadonna del Sale]] ha con sé una giara di salamoia grande come un bambino. Dentro, sott'acqua, il volto di una novizia che ha dubitato, con gli occhi aperti. Bonadonna tiene la giara con le due braccia e la porta in avanti, come si porta un'ostia. I Mondatori, nel cerchio, si sono voltati dall'altra parte. Uno solo guarda la giara, e trema.

DIALOGO
- [[Madre Bonadonna del Sale]] (dolce, senza alzare la testa): «Cara figlia, conservati. Il sale fa bene.»

SCELTE
1. Apritele la giara → c17_fondo
   Riuscita: la salamoia scende sul pavimento. La novizia respira per la prima volta in anni. La Badessa si inginocchia, apre la bocca per conservarsi, e il sale la finisce in poche ore. Effetti: eco +1, xp 70, +segno: c17_capo_morto
2. Lasciate la giara chiusa → c17_fondo
   Riuscita: la Badessa vi guarda con gratitudine. Passa con la giara tra le braccia. Il culto ha ancora una voce. Effetti: xp 20

AMBIENTE
- Il coperchio della giara ha scritto il nome della novizia, con la calligrafia di chi non sapeva ancora scrivere bene.

REGIA
- Gettate un cucchiaio di sale in un bicchiere d'acqua sul tavolo. Non toccate più il bicchiere.

LOG
- Scoperto: la giara della Badessa ha un volto dentro; aprirla uccide lei.
- Personaggi: [[Madre Bonadonna del Sale]].
- Segni: +c17_capo_morto (se muore).
- Aperto: chi dirige il culto, dopo.

### SCENA c17_capo_gaud — Il Vescovo
Immagine: gaudenzio_fame
Condizione: ?sorteggio: capo_culto=gaudenzio
Testo: Il [[Vescovo Gaudenzio]] cammina con il corteo ridotto, la veste a brandelli. Il Kaiadas gli ha acceso la fame di colpo: le mani gli tremano, la lingua gli esce dalla bocca a ogni respiro. Guarda i corpi sul fondo dell'ossario come si guarda una tavola imbandita. Con un ultimo sforzo di dignità tiene le mani giunte, e le tiene con tutta la forza che gli resta.

DIALOGO
- [[Vescovo Gaudenzio]] (con la voce che gli esce a pezzi): «Perdonatemi. Non è per me. È per il dio.»

SCELTE
1. Gettategli un corpo davanti → c17_fondo
   Riuscita: il Vescovo si getta sul corpo, e l'ossario si richiude su di lui. Dalle ossa sale un solo rumore, breve. Effetti: eco +1, xp 70, +segno: c17_capo_morto
2. Fatelo passare → c17_fondo
   Riuscita: il Vescovo vi supera di corsa, verso il fondo, tenendosi le mani strette. Il culto lo seguirà ancora. Effetti: xp 20

AMBIENTE
- Il corteo del Vescovo ha una lanterna ancora accesa, appesa a un bastone: la tengono in alto, in due, a turno.

REGIA
- Chi interpreta il Vescovo ha la bocca piena di saliva. Si ferma a metà di ogni frase, senza che nessuno sappia perché.

LOG
- Scoperto: la fame del Vescovo ritorna di colpo, e può ucciderlo.
- Personaggi: [[Vescovo Gaudenzio]].
- Segni: +c17_capo_morto (se muore).
- Aperto: chi dirige il culto, dopo.

### SCENA c17_fondo — Il fondo che non c'è
Immagine: fondo_molle
Testo: Cadete ancora un tratto, poi toccate qualcosa di molle, caldo e vivo. Non è il fondo. Sopra di voi, per la prima volta, le campane suonano tutte insieme, a un tono basso, uguale. Vi chiamano per nome, uno per uno. Il Kaiadas sotto di voi si muove piano, a tempo con il suono, come un animale che si riconosce chiamato. Alle spalle, i Gettati iniziano a cantare lo stesso nome.

SCELTE
1. Rispondete alle campane → fine_capitolo
   Riuscita: il suono scende in profondità. Ora sanno dove siete. Effetti: xp 50, eco +1
2. Vi tappate le orecchie → fine_capitolo
   Riuscita: il nome arriva comunque, dall'interno. Effetti: xp 40, eco +1
3. Chiamate il traditore per nome → fine_capitolo
   Requisito: ?segno: traditore_risparmiato
   Riuscita: chi avete risparmiato alza gli occhi. Per la prima volta in settimane lo guardate in faccia, e non sapete cosa vedete. Effetti: xp 60, eco -1

AMBIENTE
- Ai piedi di ognuno di voi, in cerchio, le ossa si dispongono in un'unica fila, come per indicare una strada.

REGIA
- Fate battere un rintocco basso, un colpo ogni tre secondi, e fermatelo solo quando qualcuno ha scelto.

LOG
- Scoperto: sotto il Kaiadas non c'è il fondo ma qualcosa di vivo; le campane suonano tutte insieme.
- Personaggi: nessuno.
- Segni: ?traditore_risparmiato.
- Aperto: il Baratro.

## Versione B (scaletta)
**La scala delle ossa.** Stesso scopo: scendere, scoprire i Gettati, rincontrare il traditore.
1. Apertura: invece di un pozzo, una scala a chiocciola fatta di ossa; il parapetto è fatto di costole; prova di squadra AGI per non scivolare.
2. Raccordo: i Gettati abitano le nicchie della scala; la culla è sulla rampa, appesa a un gancio.
3. Chiave 1: Madre Costa vive in un nicchione; si cerca l'osso col proprio nome. Il frammento del Cordaio (`cordaio_frammento`) parla; con `cordaio_bruciato` una sagoma di cenere sale le rampe.
4. Intimità: una lanterna sotto un cumulo, il pane diviso; Giobatta (se salvo) parla ai Gettati.
5. Chiave 2: il culto scende dalla rampa opposta; si guadagna tempo a gettare ossa dal parapetto.
6. Boss-dilemma: il traditore a metà scala, un compagno tenuto sul vuoto; stesse scelte (`traditore_ucciso`, `traditore_risparmiato`, `c17_traditore_sfuggito`).
7. Capo del culto: il Diacono si getta dalla scala, la Badessa è stritolata dalla giara, il Vescovo cade sull'ossario (`c17_capo_morto`).
8. Chiusura: il fondo molle e le campane.

## Versione C (scaletta)
**Il lago di cera.** Stesso scopo, luogo e colpo di scena diversi.
1. Apertura: il fondo del pozzo è un lago di cera tiepida; si attraversa su una zattera di ossa tirata con una corda.
2. Raccordo: i Gettati emergono dalla cera, come statue; si salutano con un gesto della mano.
3. Chiave 1: la culla è galleggiante; Madre Costa la spinge con un remo. Il frammento parla quando la cera sale; il Cordaio bruciato è un'ombra sotto la superficie.
4. Intimità: una zattera ferma, un fuoco di sego, un pasto condiviso.
5. Chiave 2: i Mondatori scendono su zattere di sale; il sale in acqua sale come un coagulo.
6. Boss-dilemma: il traditore su una zattera, un compagno legato al remo; stesse scelte e stessi segni.
7. Capo del culto: la sua morte o la sua fuga si decide sul lago.
8. Chiusura: le campane fanno vibrare la cera.

## Da collegare
- `traditore_risparmiato` e `traditore_ucciso`: letti in [[C18 Il Baratro]] (la compagnia al libro) e dai finali.
- `c17_traditore_sfuggito`: assenza di entrambi i segni precedenti; letto in [[C18 Il Baratro]] (c18_fuoco e c18_libro). Serve ai finali con traditore «vincitore» ([[La scheggia piantata]], [[Il sonno]], [[La notte di Orlo]], [[Il commercio dei nomi]]), che chiedono l'assenza di `traditore_ucciso` e `traditore_risparmiato`.
- `c17_gettati_salutati`: letto qui (c17_capo_cera) e in [[C18 Il Baratro]] (c18_soglia).
- `c17_capo_morto`: letto in [[C18 Il Baratro]] (Mondatori senza guida alla soglia).
- La condizione `?sorteggio: capo_culto=...` e `?sorteggio: traditore=...` è usata nelle `Requisito` delle scelte di instradamento, come in [[C09 Le campane]] (c09_figlia).
- `cordaio_bruciato` e `cordaio_frammento` sono letti in c17_ossario; `bruno_salvo` e `bruno_abbandonato` in c17_fuoco, c17_frammento, c17_traditore_nessa.
