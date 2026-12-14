---
tipo: capitolo
id: c10
titolo: Il Campanaro
strato: "[[05 Lo Stormo]]"
movimento: II
atto: V
versioni: [A, B, C]
personaggi: [Il Campanaro, Giobatta Cima, Adelasia Cassone]
segni_creati: [lumite_rivelata, campane_zitte, campane_riparate, c10_pagine_strappate, c10_nomi_letti, c10_braccio_di_bruno]
segni_letti: [nome_aperto, bruno_salvo, c09_nome_udito]
stato: bozza
---
# C10 Il Campanaro

**Sinossi.** Nel cuore dello Stormo l'ultimo automa del [[Primo Popolo]] suona mille campane, una alla volta, da quarant'anni. Tre vecchi Coristi di cristallo cantano un accordo sempre uguale. In un archivio c'è il libro dei conti: ogni settimana, tre barili di lumite dal Taglio; ogni condannato firmato dal [[Reggimento di Orlo]], l'ultima firma di [[Adelasia Cassone]]. La compagnia scopre che il Taglio è un commercio e che la lumite è fatta di nomi. Poi decide cosa farne delle campane.

## Struttura
- **APERTURA**: c10_sala
- **CHIAVE 1**: c10_coristi (dopo la 2ª stanza)
- **CHIAVE 2**: c10_libro (dopo la 4ª stanza)
- **BOSS**: [[Il Campanaro]] (scena c10_campanaro, due fasi)
- **CHIUSURA**: c10_discesa_zitte / c10_discesa_riparate (a seconda di `campane_zitte` o `campane_riparate`)

## Collegamenti
- Viene da: [[C09 Le campane]] (segni letti: `bruno_salvo` decide cosa sceglie l'automa e se Giobatta si butta sulla corda; `c09_nome_udito` apre la prima riga del libro; `nome_aperto` risuona negli affreschi).
- Porta a: [[C11 Ciò che chiama]] (`lumite_rivelata`, `c10_nomi_letti`, `c10_pagine_strappate`), [[C12 Il Coro]] (`campane_zitte` / `campane_riparate`, `lumite_rivelata`, `c10_braccio_di_bruno`), [[C13 La Sordina]] (`campane_zitte` / `campane_riparate`).

## Versione A (completa)

### SCENA c10_sala — La sala del battaglio
Immagine: telaio_campane
Testo: Dentro la cupola, una sala tonda. Al centro un telaio di bronzo con mille corde. Ogni corda sale al soffitto e scende fino a una campana, fuori, sui tetti. Un automa alto il doppio di un uomo le tocca una per volta, senza fretta. Non ha faccia, solo due fessure. Gli ingranaggi cantano a tempo, e la sala risponde.
Varianti:
- Una sala tonda sotto la cupola. Il telaio al centro è un bosco di corde di bronzo tese dal soffitto al pavimento. Tra le corde cammina un automa alto il doppio di voi, che le sfiora una per una con due dita. Quando ne tocca una, fuori suona una campana.

DIALOGO
- [[Il Campanaro]] (voce di ingranaggi, senza voltarsi): «Non toccate le corde. Non ho finito.»

SCELTE
1. Guardate l'automa lavorare → c10_affreschi
   Effetti: xp 20
2. Attraversate il telaio sotto le corde → c10_affreschi
   Prova: SQUADRA AGI 30
   Riuscita: passate nelle pause tra un colpo e l'altro, uno dietro l'altro, senza sfiorare niente. Effetti: xp 40
   Fallimento: una corda tesa vi frusta il braccio al passaggio. Effetti: vita -4
3. Parlategli nella lingua del Primo Popolo → c10_affreschi
   Requisito: razza campanati
   Effetti: xp 30, eco +1

AMBIENTE
- Ogni corda ha un nodo diverso. Sul pavimento, una scia di polvere consumata gira intorno al telaio, a passo d'uomo.

REGIA
- Fate battere un ritmo regolare sul tavolo, un colpo ogni tre secondi. Quando l'automa parla, fermatelo.

LOG
- Scoperto: lo Stormo è suonato da un automa; ogni campana ha la sua corda.
- Personaggi: [[Il Campanaro]].
- Segni: nessuno.
- Aperto: cosa suona, e per chi.

### SCENA c10_affreschi — Il fresco della scala
Immagine: affreschi
Testo: Sulle pareti della scala che gira intorno alla sala corrono affreschi: gente alta e magra che scende una spirale, mano nella mano. Ogni pannello è più scuro del precedente. Nell'ultimo i corpi sono cristalli verdi, in cerchio, con la bocca aperta. Sotto il cerchio qualcuno ha dipinto una fila di campane piccole, una per ciascun cristallo.

SCELTE
1. Seguite gli affreschi fino all'ultimo → c10_coristi
   Effetti: xp 20
2. Accostate la ferita all'ultimo pannello → c10_coristi
   Requisito: ?segno: nome_aperto
   Effetti: eco +1, xp 40
3. Copiate la fila delle campane piccole → c10_coristi
   Effetti: xp 30

AMBIENTE
- Nell'ultimo pannello, una sola figura non è cristallo: ha la bocca chiusa e una corda in mano.

REGIA
- Per chi porta la ferita, lasciate un secondo di silenzio: la bocca sul petto sembra imitare quella del dipinto.

LOG
- Scoperto: il Primo Popolo scese e si lasciò cristallizzare in cerchio; per ogni cristallo c'è una campana.
- Personaggi: nessuno.
- Segni: letto ?segno: nome_aperto.
- Aperto: chi è la figura che tiene la corda.

### SCENA c10_coristi — I vecchi Coristi
Immagine: coristi_cristallo
Testo: Tre figure di cristallo siedono contro il muro, con le mani sulle ginocchia. Non respirano. Aprono la bocca insieme, e in fondo alla gola brilla qualcosa di verde. Cantano un solo accordo lunghissimo. Dal pavimento vi sale una vibrazione ai piedi. Ogni tanto, dentro l'accordo, una parola: sempre la stessa.

DIALOGO
- I tre Coristi (insieme, senza muovere le labbra): «Tre barili. Tre barili. Tre barili.»

SCELTE
1. Ascoltate fino alla fine → c10_lettura
   Effetti: eco +1, xp 40
2. Rompete la gola a uno di loro → c10_lettura
   Riuscita: il cristallo si apre come ghiaccio e un nome esce di bocca, dritto in petto a chi ha colpito. Effetti: lumite +100, eco +2
3. Cantate l'accordo con loro → c10_lettura
   Prova: SQUADRA MEN 30
   Riuscita: l'accordo si assesta e per un respiro l'automa fuori si ferma. Effetti: xp 50, eco -1
   Fallimento: la nota vi si spezza in gola e l'accordo ricomincia più forte. Effetti: vita -3

AMBIENTE
- Ai piedi di uno dei tre, una campanella da mano, piccola, caduta di lato. Ha il batacchio legato con filo grigio.

REGIA
- Se potete, tenete una nota lunga con la voce, bassa, per tutta la durata della lettura. Fate tacere solo sull'ultimo «barili».

LOG
- Scoperto: i Coristi ripetono un numero, «tre barili», come un lavoro.
- Personaggi: nessuno.
- Segni: nessuno.
- Aperto: che cosa sono i barili.

### SCENA c10_lettura — Il fornello dei fonditori
Immagine: focolare_bronzo
Testo: Dietro i Coristi, una nicchia con un fornello di bronzo ancora tiepido. Vi sedete in cerchio, spalla contro spalla. Il fumo sale dritto, sottile. Chi porta il Nome Aperto si accosta al fuoco con la mano sul petto. Fuori, le campane battono a un'altra velocità, più lenta, come chi dorme.

DIALOGO
- [[Giobatta Cima]] (se è con voi, piano, a una persona sola): «Dammi il nome. Lo leggo io. Non l'ho fatto mai per nessuno.»

SCELTE
1. Leggetevi i nomi a turno ad alta voce → c10_libro
   Effetti: eco -1, xp 30
2. Fatevi leggere il nome da Giobatta → c10_libro
   Requisito: ?segno: bruno_salvo
   Riuscita: Giobatta lo legge una volta, poi una seconda, e la terza volta le ventidue voci lo dicono con lui. Effetti: eco -1, rapporto: Giobatta Cima +1
3. Dormite a turni senza dire niente → c10_libro
   Effetti: vita +4

AMBIENTE
- Su una mensola del fornello, un pezzo di pane del Primo Popolo, nero e duro come un sasso. Lo spezzate in tanti quanti siete.

REGIA
- Fate dire i nomi veri dei giocatori, uno alla volta, senza fretta. Chi ascolta non risponde.

LOG
- Scoperto: leggere ad alta voce il proprio nome toglie un po' di Eco anche qui, senza il tempio.
- Personaggi: [[Giobatta Cima]] (se salvo).
- Segni: letto ?segno: bruno_salvo.
- Aperto: perché i nomi, detti, tengono.

### SCENA c10_libro — Il libro dei conti
Immagine: archivio_bronzo
Testo: Nell'archivio c'è un libro di conti scritto con inchiostro ancora fresco, in mano di Orlo. Una cassa, calata di recente con una corda, lo teneva dentro. Ogni riga: un nome, una data, una colpa, la firma del Consiglio, una cifra di lumite. A fine pagina, una somma. Tre barili a settimana. Sull'ultima riga la firma è di Adelasia Cassone.

DIALOGO
- La riga in fondo (Adelasia Cassone, in grafia pulita): «Visto. O. Fumo.»

SCELTE
1. Strappate le pagine → c10_verita
   Effetti: xp 30, +segno: c10_pagine_strappate
2. Cercate i vostri nomi → c10_verita
   Riuscita: li trovate in una colonna a parte, con un trattino accanto: «sospesi, scheggia. O.F.» Effetti: xp 30
3. Leggete a voce alta i nomi → c10_verita
   Effetti: eco +1, +segno: c10_nomi_letti
4. Cercate la prima riga del libro → c10_verita
   Requisito: ?segno: c09_nome_udito
   Riuscita: la prima pagina non è di Orlo: è scritta nella stessa grafia che c'era ai piedi delle nicchie. La prima riga è il nome che avete sentito toccandone una. Effetti: xp 40, eco +1

AMBIENTE
- Nello scaffale sotto il leggio, vasetti di vetro con un cartellino ciascuno. In ogni vasetto, un frammento verde.

REGIA
- Leggete lentamente almeno cinque righe del libro: nome, data, colpa. Lasciate che il numero di righe da solo faccia il peso.

LOG
- Scoperto: il Consiglio firma ogni condanna; l'ultima firma è di Adelasia; tre barili a settimana.
- Personaggi: [[Adelasia Cassone]] (firma), [[Reggimento di Orlo]] (nominato).
- Segni: +c10_pagine_strappate o +c10_nomi_letti; letto ?segno: c09_nome_udito.
- Aperto: cosa c'è nei vasetti.

### SCENA c10_verita — I vasetti
Immagine: vasetti_nomi
Testo: Sullo scaffale, file di vasetti di vetro, uno per riga del libro. In ogni vasetto un frammento di lumite, e sul cartellino un nome. Leggete uno di quei nomi. Il frammento si accende, e dice il suo stesso nome con la voce di un uomo che non è nella stanza. È la voce di uno che avete visto cadere al Taglio, o di uno che non avete mai incontrato.

DIALOGO
- Il frammento nel vasetto (un uomo, appena nato): «Ismaele Cobi. Ismaele Cobi.»
- [[Il Campanaro]] (dalla porta, sentite i passi prima delle parole): «I conti non si portano via.»

SCELTE
1. Posate il vasetto, piano → c10_campanaro
   Effetti: eco +1, +segno: lumite_rivelata
2. Rompete tutti i vasetti → c10_campanaro
   Riuscita: i frammenti si spengono uno per uno, e in ognuno una voce finisce a metà del nome. Effetti: vita -2, eco +1, +segno: lumite_rivelata
3. Chiedete all'automa cosa suona → c10_campanaro
   Effetti: xp 30, +segno: lumite_rivelata
4. Voltate le spalle ai vasetti, senza leggere → c10_campanaro
   Riuscita: Vi tappate le orecchie e contate i passi del Campanaro. Il frammento finisce il suo nome senza di voi. «Non è vero,» dite. Non ancora. Effetti: xp 10, eco +1

AMBIENTE
- La lumite che portate in tasca, se ne avete, ha smesso di fare luce e ha cominciato a fare un suono. Piccolo, in tono con i vasetti.

REGIA
- Qui la musica si spegne del tutto. Fate sentire una voce sola, quella del frammento, e fatela finire a metà quando si rompe il vasetto.

LOG
- Scoperto: la lumite è fatta di nomi; ogni frammento ha una voce e un nome; il Taglio è un commercio.
- Personaggi: [[Il Campanaro]] (arriva).
- Segni: +lumite_rivelata (non la ha chi volta le spalle ai vasetti: è l'unico modo di non saperlo, e chiude alcuni finali).
- Aperto: l'automa ha qualcosa da dire, ma prima vuole il libro.

### SCENA c10_campanaro — Il Campanaro
Immagine: automa_battaglio
Testo: L'automa si ferma, per la prima volta, e gira verso di voi le due fessure. Scende dal telaio. Nella mano di bronzo regge un battaglio come un martello. Colpisce un'asse del pavimento: ogni colpo fa suonare una campana, fuori, e il suono vi arriva al petto. Uno di voi è già preso da una corda di campana che gli si avvolge al collo. L'automa lo solleva.
Varianti:
- L'automa lascia il telaio. Le corde, dietro di lui, restano tese. Tiene in pugno il battaglio come una mazza e batte il pavimento: ogni colpo suona una campana e vi sposta l'aria. Una corda gli parte dal braccio e va a stringersi al collo di uno di voi, che comincia a salire.

DIALOGO
- [[Il Campanaro]] (a scatti): «Chi ferma le campane non sa cosa sveglia.»
- [[Il Campanaro]]: «Io segno. Io suono. Un nome, un colpo.»

SCELTE
1. Tagliate la corda col coltello → c10_battaglio
   Riuscita: la lama rimbalza sul bronzo e vi apre il polso. La corda cede. Chi era sospeso cade in piedi. Effetti: vita -6, xp 60
2. Calate una campana sul suo braccio → c10_battaglio
   Prova: SQUADRA AGI 30
   Riuscita: la campana cade sull'avambraccio e lo spezza di netto. La corda si allenta. Effetti: xp 70
   Fallimento: la campana cade di striscio e prende chi è sospeso. Effetti: vita -8, xp 40
3. Fate scegliere a Giobatta: si butta sulla corda → c10_battaglio
   Requisito: ?segno: bruno_salvo
   Riuscita: Giobatta afferra la corda con il braccio di cristallo. Il cristallo regge un attimo, poi esplode. Chi era sospeso scende. Effetti: xp 70, +segno: c10_braccio_di_bruno

BARK
- Il Campanaro · entra in combattimento · «Non toccate i conti.»
- Il Campanaro · colpo · «Un nome. Un colpo.»
- Il Campanaro · seconda fase (metà vita) · «Allora sentitele tutte.» (le mille corde suonano insieme: danno a tutti)
- Il Campanaro · muore · «Ho segnato… male. Ho contato… male.»

AMBIENTE
- Ogni colpo di battaglio lascia sul pavimento un cerchio di polvere pulita.

REGIA
- Fase 1: martello e corda (un colpo ogni tre secondi). Fase 2: tutte le campane insieme, un colpo ogni secondo, poi il silenzio.

LOG
- Scoperto: il Campanaro difende il libro e il ritmo; è un automa senza volontà propria che ha contato quarant'anni.
- Personaggi: [[Il Campanaro]], [[Giobatta Cima]] (se salvo).
- Segni: +c10_braccio_di_bruno (se Giobatta si sacrifica); letto ?segno: bruno_salvo.
- Aperto: cosa farne delle campane.

### SCENA c10_battaglio — Il battaglio
Immagine: telaio_leva
Testo: Il Campanaro cade in ginocchio. Gli ingranaggi si fermano uno dopo l'altro, a scatti, come un orologio cui togli la molla. Davanti a voi il telaio con mille corde e una leva d'osso. Da un lato un cesto di corde nuove. Dall'altro le forbici da cordaio, lasciate da chi suonava prima, la lama arrugginita dal sale.

DIALOGO
- [[Il Campanaro]] (da terra, lento): «Se non suono, loro sentono. Se suono, dormono. Io non so quale sia meglio.»

SCELTE
1. Zittite le campane con le forbici → c10_discesa_zitte
   Effetti: eco +1, +segno: campane_zitte
2. Riparate le corde e rimettete in moto → c10_discesa_riparate
   Prova: SQUADRA AGI 30
   Riuscita: riannodate corda dopo corda, con i nodi di chi suonava prima. Il telaio si tende. Effetti: xp 60, +segno: campane_riparate
   Fallimento: le corde reggono, le mani no. Effetti: vita -4, +segno: campane_riparate
3. Chiedete al Campanaro di scegliere → c10_automa
   Effetti: xp 20

AMBIENTE
- Sul pavimento, accanto alla leva, un cerchio liscio: il posto di chi suonava prima. È largo come un uomo.

REGIA
- Lasciate parlare il Campanaro lentissimo, una sillaba ogni mezzo secondo. Poi tutti fermi, fino alla scelta.

LOG
- Scoperto: le campane tengono addormentati i morti che stanno più sotto; zittirle o riparare il telaio è una scelta.
- Personaggi: [[Il Campanaro]].
- Segni: +campane_zitte o +campane_riparate, oppure rimandate all'automa.
- Aperto: quello che sentirà chi sta sotto.

### SCENA c10_automa — La scelta dell'automa
Immagine: automa_inginocchiato
Testo: Il Campanaro non risponde subito. Gira le fessure verso il cesto delle corde, poi verso le forbici. Resta così a lungo. Poi alza il braccio sano e lo tende, indicando non l'uno né l'altro, ma voi. Aspetta che qualcuno parli per i vivi. Se nessuno parla, sceglierà come ha sempre fatto: quello che costa meno a chi sta sotto.

DIALOGO
- [[Il Campanaro]] (piano): «Chi parla per loro? Io sono stato zitto per quarant'anni. Non ho avuto altro che il compito.»

SCELTE
1. Lasciate che l'automa decida → c10_discesa_zitte
   Requisito: !segno: bruno_salvo
   Riuscita: l'automa prende le forbici e taglia una corda alla volta, senza fretta, dalla più bassa alla più alta. Effetti: eco +1, +segno: campane_zitte
2. Lasciate che Giobatta parli per le campane → c10_discesa_riparate
   Requisito: ?segno: bruno_salvo
   Riuscita: Giobatta dice: «Una corda tagliata si può riannodare», e l'automa prende il cesto. Effetti: xp 40, rapporto: Giobatta Cima +1, +segno: campane_riparate
3. Ripensateci: tornate alla leva → c10_battaglio
   Effetti: xp 10

AMBIENTE
- Il Campanaro ha tre dita rotte. Le muove ancora, piano, come per contare.

REGIA
- Se potete, fate durare il silenzio prima della risposta il doppio di quanto sembra giusto.

LOG
- Scoperto: l'automa sceglie in base a chi parla per i vivi; Giobatta, se presente, parla.
- Personaggi: [[Il Campanaro]], [[Giobatta Cima]] (se salvo).
- Segni: +campane_zitte (senza Giobatta) o +campane_riparate (con Giobatta); letto ?segno: bruno_salvo.
- Aperto: cosa farà il Coro quando sentirà il silenzio o le campane.

### SCENA c10_discesa_zitte — Dopo il silenzio
Immagine: scala_calda
Condizione: ?segno: campane_zitte
Testo: Dal portone in fondo sale una scala senza fine. Alle vostre spalle le campane non suonano più. È un silenzio che avete già sentito, ma non così largo. Il pavimento sotto i piedi è caldo. La lumite nei muri pulsa lenta. Qualcuno, laggiù, canta il vostro nome e quello di chi non c'è più, e adesso lo sentite bene.

SCELTE
1. Scendete → fine_capitolo
   Effetti: xp 30

AMBIENTE
- Sulla ringhiera, nel punto in cui si appoggia la mano, il bronzo è consumato a forma di dita.

REGIA
- Tagliate ogni suono tranne uno: una voce, lontana, che dice i nomi.

LOG
- Scoperto: senza campane i morti sotto sentono tutto.
- Personaggi: nessuno.
- Segni: letto ?segno: campane_zitte.
- Aperto: il canto che sale dal fondo.

### SCENA c10_discesa_riparate — Dopo il telaio
Immagine: scala_calda
Condizione: ?segno: campane_riparate
Testo: Dal portone in fondo sale una scala senza fine. Alle vostre spalle le campane riprendono: lente, regolari, a colpi che si ripetono. Il pavimento sotto i piedi è caldo. La lumite nei muri pulsa a tempo. Più in basso, qualcuno canta il vostro nome e quello di chi non c'è più. Canta piano, a occhi chiusi, come chi viene cullato.

SCELTE
1. Scendete → fine_capitolo
   Effetti: xp 30

AMBIENTE
- Sul gradino più alto, il segno rotondo di un piede nudo, nel bronzo. Nessuno dei vostri.

REGIA
- Le campane continuano dietro tutta la scena, a un colpo ogni quattro secondi.

LOG
- Scoperto: con il telaio riparato le campane tengono i morti sotto in un sonno stanco.
- Personaggi: nessuno.
- Segni: letto ?segno: campane_riparate.
- Aperto: il canto che sale dal fondo.

## Versione B (scaletta)
**Il coro di bronzo.** Stesso scopo: capire la lumite, decidere delle campane.
1. Apertura: invece di un telaio, un bosco di campane a grappolo appese a travi; un automa sale e scende una scala a pioli per suonarle. Prova di squadra AGI per non farsi colpire dai battagli che oscillano.
2. Gli affreschi sono bassorilievi di bronzo; l'ultimo mostra un cerchio di cristalli con la bocca aperta (`nome_aperto` letto).
3. I Coristi sono quattro, non tre, e cantano all'interno di campane capovolte (stessa rivelazione: «tre barili»).
4. Intimità: il fonditore ha lasciato un forno; si leggono i nomi a vicenda come nella versione A (`bruno_salvo` letto).
5. Il libro dei conti è una serie di targhe di bronzo, una per settimana, ognuna con le firme del Consiglio e l'ultima di Adelasia. Bruciare la targa dà `c10_pagine_strappate`; leggere i nomi dà `c10_nomi_letti`.
6. I campioni di lumite sono dentro le campane piccole: ogni campana suona un nome. `lumite_rivelata`.
7. Boss: [[Il Campanaro]] con un banditore di bronzo per braccio. Scelta di costo: uno è appeso alla campana grande; Giobatta (se salvo) si offre di tenere la corda (`c10_braccio_di_bruno`), oppure si taglia (vita -6).
8. Scelta finale identica: `campane_zitte`, `campane_riparate`, o l'automa decide (secondo `bruno_salvo`).

## Versione C (scaletta)
**La cupola sommersa.** Stesso scopo, luogo e colpo di scena diversi.
1. Apertura: la cupola è allagata fino alla vita da acqua nera e tiepida. Il Campanaro suona dall'alto di una passerella. Prova di squadra FOR per attraversare l'acqua.
2. Un affresco sommerso mostra la spirale dei cristalli; si vede solo se si tiene la lanterna sotto la superficie.
3. I Coristi sono tre statue sul fondo, con la bocca che ruota nella corrente.
4. Intimità: un'isola di bronzo con un fuoco di sego; si leggono i nomi a vicenda.
5. Il libro dei conti galleggia, rilegato in pelle di pesce, con inchiostro che non si scioglie. Ogni pagina ha una voce che la legge: `c10_nomi_letti` se la si ascolta, `c10_pagine_strappate` se la si porta via.
6. Sotto la passerella, un letto di vasetti di vetro: la lumite parla. `lumite_rivelata`.
7. Il Campanaro cala la passerella sui giocatori. Scelta di costo: chi tiene la passerella in alto (vita -6) o chi taglia le funi (Giobatta, se salvo, `c10_braccio_di_bruno`).
8. Scelta finale: forbici (`campane_zitte`), corde nuove (`campane_riparate`) o l'automa decide.

## Da collegare
- `c10_nomi_letti` e `c10_pagine_strappate` sono letti in [[C11 Ciò che chiama]] (scene c11_voci e c11_orsola_vuole).
- `c10_braccio_di_bruno` è letto in [[C12 Il Coro]] (scena c12_addii).
- `campane_zitte` e `campane_riparate` sono letti in C12 (scene c12_corridoio) e da [[C13 La Sordina]].
- `lumite_rivelata`: letto in C11, C12, C14, C16, C17 e nei finali; è un filtro vero perché c10_verita ha una scelta (la 4) che non lo crea. Le altre tre lo creano; le scelte che lo richiedono non sono mai l'unica strada, e ogni scena finale di C18 ha «Fate ciò che potete».
- Convenzione per le scene doppie a seconda del segno (`c10_discesa_zitte` / `c10_discesa_riparate`): ognuna ha `Condizione` e viene raggiunta da una sola scelta, quindi non serve alcun router.
