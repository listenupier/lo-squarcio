---
tipo: capitolo
id: c11
titolo: Ciò che chiama
strato: "[[06 Le Discenderie]]"
movimento: II
atto: VI
versioni: [A, B, C]
personaggi: [Adelasia Cassone, Giobatta Cima]
segni_creati: [orsola_tradita, c11_patto_tenuto, c11_morti_detti]
segni_letti: [lumite_rivelata, patto_orsola, c10_nomi_letti, c10_pagine_strappate]
stato: bozza
---
# C11 Ciò che chiama

**Sinossi.** In fondo alle miniere, dove le rampe finiscono, c'è un letto di lumite pieno di corpi. Su un muro i nomi della compagnia, e accanto a ognuno il nome di un morto che ha pesato su di loro. La scheggia che li ha chiamati si accende davanti a tutti e dice chi l'ha accesa. Poi arriva [[Adelasia Cassone]], con le guardie, a prendersi il [[Il Coro|Coro]].

## Struttura
- **APERTURA**: c11_fondo
- **CHIAVE 1**: c11_nomi (dopo la 2ª stanza)
- **CHIAVE 2**: c11_scheggia (dopo la 4ª stanza; poi una scena per ogni valore di `scheggia`)
- **BOSS**: nessuno
- **CHIUSURA**: c11_ultima_voce

## Collegamenti
- Viene da: [[C10 Il Campanaro]] (segni letti: `lumite_rivelata`, `c10_nomi_letti`, `c10_pagine_strappate`), [[C08 Il Leviatano]] (`patto_orsola`).
- Porta a: [[C12 Il Coro]] (`orsola_tradita`, `c11_morti_detti`, sorteggio `scheggia` già rivelato), [[C18 Il Baratro]] (`orsola_tradita`, `c11_patto_tenuto`: chi ha il patto e lo rompe qui non è escluso dai finali).

## Versione A (completa)

### SCENA c11_fondo — Il letto di lumite
Immagine: letto_lumite
Testo: La scala finisce. Il fondo non ha pavimento: è un letto di lumite alto fino alle ginocchia, e dentro ci sono i corpi. Teste, mani, un cappello da marinaio, una scarpa di bambino vuota. Ogni passo scricchiola. La luce viene dai morti, non da fuori. Più avanti, sul letto, i corpi sono più fitti, e hanno tutti la faccia girata verso di voi.
Varianti:
- Il letto di lumite arriva alle ginocchia e brilla di una luce verde che sale dal basso. Dentro, ben visibili, ci sono i corpi: gente di ogni età, un cappello da marinaio, una scarpa di bambino senza il piede. Ogni passo fa un rumore di vetro che si rompe lontano.

SCELTE
1. Camminate sui corpi → c11_voci
   Effetti: eco +1, xp 20
2. Cercate un sentiero tra le mani → c11_voci
   Prova: SQUADRA MEN 30
   Riuscita: tra le mani c'è una pista di vuoti, larga un passo. Passate in fila. Effetti: xp 40
   Fallimento: le mani si chiudono sulle caviglie quando fate un passo falso. Effetti: vita -3
3. Volate basso sul letto → c11_voci
   Requisito: razza stormiti
   Effetti: xp 30

AMBIENTE
- Il cappello da marinaio è identico a quello visto nei fianchi del Leviatano: stessa fascia, stesso nodo.

REGIA
- Luce verde pulsante, un battito ogni cinque secondi. Quando qualcuno parla, il battito rallenta.

LOG
- Scoperto: il fondo delle Discenderie è un letto di lumite pieno di corpi.
- Personaggi: nessuno.
- Segni: nessuno.
- Aperto: cosa dicono i corpi.

### SCENA c11_voci — I morti parlano
Immagine: letto_lumite
Testo: I morti parlano, uno per volta, con le voci di chi avete perso. La madre di uno di voi chiede se ha mangiato. Un compagno ripete l'ultima battuta, la stessa, uguale. Una voce di donna dice un nome, e poi lo ripete, e lo ripete. Le voci si fermano sempre un attimo prima del vostro nome. Poi qualcuna lo dice.

DIALOGO
- Una voce di donna (nel letto, a bocca chiusa): «Gnese. Gnese. Gnese.»
- La madre di uno di voi (dal basso, senza fretta): «Hai mangiato? Hai mangiato?»

SCELTE
1. Rispondete con il nome giusto → c11_nomi
   Requisito: ?segno: c10_nomi_letti
   Riuscita: le voci riconoscono chi ha già detto i nomi in bocca, e per un momento si abbassano. Effetti: eco -1, xp 40
2. Dite che sapete cosa sono → c11_nomi
   Requisito: ?segno: lumite_rivelata
   Effetti: eco +1, xp 40
3. Non rispondete a nessuno → c11_nomi
   Effetti: xp 20
4. Rispondete a una voce che conoscete → c11_nomi
   Effetti: eco +1, xp 20

AMBIENTE
- Se Giobatta è con voi, le sue ventidue voci rispondono al letto, una per una, e lui stringe i denti.

REGIA
- Fate dire le voci a bassa voce, in successione, mai sovrapposte. Lasciate un buco prima del nome di chi ascolta.

LOG
- Scoperto: i corpi nel letto parlano con le voci dei morti di chi li ascolta.
- Personaggi: [[Giobatta Cima]] (le voci nel fianco, se è con voi).
- Segni: letto ?segno: c10_nomi_letti, letto ?segno: lumite_rivelata.
- Aperto: chi vi ha chiamati.

### SCENA c11_nomi — I vostri nomi sul muro
Immagine: muro_nomi
Testo: Su un muro di lumite chiara leggete i vostri nomi, nitidi, in una grafia da cancelleria. Accanto a ciascuno, un secondo nome: quello di un morto. Un fratello, un compagno di cava, una famiglia, un padre. Vi hanno chiamato loro, o ne portano la colpa. Più in alto, due righe sono più fresche delle altre: la lumite è ancora molle. Conoscete quei nomi. Sul terzo c'è uno spazio vuoto.

SCELTE
1. Toccate il vostro nome → c11_detti
   Effetti: eco +1, xp 30
2. Grattate via il vostro nome → c11_detti
   Prova: SQUADRA FOR 30
   Riuscita: il nome si stacca a scaglie e il nome accanto si spegne. Qualcuno, nel letto, smette di parlare. Effetti: eco -1, xp 20
   Fallimento: il nome ricresce più netto, e la lumite morde la mano che l'ha grattato. Effetti: vita -4, eco +1
3. Leggete i due nomi nuovi in cima → c11_detti
   Effetti: eco +1, xp 20

AMBIENTE
- Il muro è caldo come un fianco. A un'altezza, dove una mano si appoggia, la lumite è consumata a forma di palmo.

REGIA
- Fate leggere i nomi veri dei giocatori, uno alla volta, senza dire quali sono i morti accanto. Quelli li dicono i giocatori, dopo.

LOG
- Scoperto: accanto al nome di ognuno c'è il nome di un morto che lo riguarda; due nomi nuovi sono in cima, un terzo spazio è libero.
- Personaggi: nessuno.
- Segni: nessuno.
- Aperto: chi ha acceso la scheggia.

### SCENA c11_detti — I morti detti a voce alta
Immagine: muro_nomi
Testo: Nessuno ve lo chiede, ma uno comincia. Dice chi era il morto accanto al suo nome, a voce bassa, senza guardare nessuno. Poi un altro. Chi parla guarda il muro. Chi ascolta non risponde. La lumite davanti a ognuno si fa un poco più calda quando il nome viene detto per intero. Nessuno ride, nessuno consola.

SCELTE
1. Dite a voce alta chi era il morto → c11_scheggia
   Effetti: eco -1, xp 40, +segno: c11_morti_detti
2. Ascoltate gli altri e tacete → c11_scheggia
   Effetti: xp 20
3. Tenete una mano sulla spalla di chi parla → c11_scheggia
   Effetti: eco -1, xp 20

AMBIENTE
- Per terra, a metà del muro, una forcina da donna è stata infilata a forza tra due cristalli.

REGIA
- Chiedete ai giocatori di dire, in una frase, chi era il morto del loro personaggio. Non commentate nessuna risposta.

LOG
- Scoperto: dire il nome del morto per intero scalda il suo nome sul muro e scalda chi lo dice.
- Personaggi: nessuno.
- Segni: +c11_morti_detti.
- Aperto: il Coro lo ricorderà.

### SCENA c11_scheggia — L'incavo
Immagine: incavo_scheggia
Testo: Sotto i nomi, nel muro, c'è un incavo della forma esatta della scheggia. La scheggia che portate vibra da quando siete scesi. Quando la accostate all'incavo, la lumite si apre intorno, piano, come un occhio, e il muro vi mostra la mano che l'ha accesa.

SCELTE
1. Posate la scheggia nell'incavo → c11_scheggia_morti
   Requisito: ?sorteggio: scheggia=morti
2. Posate la scheggia nell'incavo → c11_scheggia_consiglio
   Requisito: ?sorteggio: scheggia=consiglio
3. Posate la scheggia nell'incavo → c11_scheggia_culto
   Requisito: ?sorteggio: scheggia=culto

AMBIENTE
- Sul bordo dell'incavo, una ruga di polvere bianca: sale, o zucchero.

REGIA
- Pausa lunga. Il battito del letto si ferma mentre la scheggia entra nell'incavo.

LOG
- Scoperto: la scheggia si accende nell'incavo e dice chi l'ha accesa.
- Personaggi: nessuno.
- Segni: letto sorteggio `scheggia`.
- Aperto: una scena diversa per ogni valore del sorteggio.

### SCENA c11_scheggia_morti — I morti
Immagine: incavo_morti
Condizione: ?sorteggio: scheggia=morti
Testo: La luce nell'incavo sale dal basso. I nomi sul muro si accendono uno alla volta. Non c'è né mano né scalpello: la scheggia è stata chiamata da dentro. Dal letto una voce sola, fatta di tutte, risponde senza parlare ai nomi della compagnia. Ogni morto accanto a ognuno di voi dice la stessa frase, a modo suo, nel proprio accento.

DIALOGO
- I vostri morti (insieme, ciascuno a modo suo): «Eravamo vicini. Eri l'ultimo ad avere il mio nome in bocca.»

SCELTE
1. Chiedete perché proprio voi → c11_orsola
   Effetti: eco +1, xp 40
2. Chiedete di tacere → c11_orsola
   Effetti: xp 20
3. Dite i nomi dei vostri morti → c11_orsola
   Requisito: ?segno: c11_morti_detti
   Riuscita: il letto si placa e i corpi si girano a guardarvi, uno alla volta. Effetti: eco -1, xp 60

AMBIENTE
- La scheggia nell'incavo non è più fredda. Ha preso la temperatura di una mano.

REGIA
- Le voci dei morti: tutte a bassa voce. La frase la dicono quasi insieme, con una sillaba di ritardo l'una sull'altra.

LOG
- Scoperto: la chiamata è vera dall'inizio: i vostri morti vi hanno indicati.
- Personaggi: nessuno.
- Segni: letto ?segno: c11_morti_detti.
- Aperto: chi ha mai davvero deciso.

### SCENA c11_scheggia_consiglio — Il Consiglio
Immagine: incavo_consiglio
Condizione: ?sorteggio: scheggia=consiglio
Testo: Sul bordo dell'incavo la lumite mostra una ruga di scalpello, netta, da bottega. Una O, e sotto un numero: undici. La scheggia ne ha una gemella per ogni condannato mandato giù, e nessuna ha mai preso. La vostra sì. Sul retro, nel cristallo, una riga di inchiostro dentro la pietra: «Mandateli giù. Se è falsa, la renderanno vera.»

DIALOGO
- I vostri morti (dal letto, bassi): «Chi ha scritto il vostro nome non ci pensava. Noi sì.»

SCELTE
1. Giurate di restituire il conto a Adelasia → c11_orsola
   Effetti: xp 30
2. Tenete il segreto per ora → c11_orsola
   Effetti: xp 20
3. Strappate la scheggia dall'incavo → c11_orsola
   Effetti: eco +1, xp 30

AMBIENTE
- La O dello scalpello è la stessa, nella forma, della firma sull'ultima riga del libro.

REGIA
- Rallentate sull'ultima riga di inchiostro. Poi lasciate parlare i morti: bassi, senza rabbia.

LOG
- Scoperto: la chiamata era falsa; [[Adelasia Cassone]] ha fatto incidere la scheggia per mandare giù condannati sacrificabili; l'Appello l'ha sentita e l'ha resa vera.
- Personaggi: [[Adelasia Cassone]] (nominata).
- Segni: nessuno.
- Aperto: cosa dirà Adelasia quando arriva.

### SCENA c11_scheggia_culto — La Santa Gola
Immagine: incavo_culto
Condizione: ?sorteggio: scheggia=culto
Testo: L'incavo ha un bordo di sale grosso, quello della [[Santa Gola]]. Sul retro della scheggia, sotto i vostri nomi, uno spillo d'osso è stato piantato di traverso. Chi l'ha messo aveva la mano leggera e il tempo di farlo. Era una mano che avete visto al lavoro, giù per le corde, e che non ha mai tremato. «Nomi interi», dice la lumite, in una voce che non è dei morti. «Vivi già chiamati.»

DIALOGO
- I vostri morti (dal letto, piano): «Non siamo stati noi. Ci hanno usati. Ci hanno detto che era per salvarvi.»

SCELTE
1. Giurate di trovare chi l'ha piantata → c11_orsola
   Effetti: xp 30
2. Chiedete cosa farà il culto dei nomi interi → c11_orsola
   Effetti: eco +1, xp 30
3. Toccate lo spillo con la ferita → c11_orsola
   Requisito: ?segno: nome_aperto
   Riuscita: la bocca sul petto sussurra una sillaba che non è sua, in una voce che conoscete. Effetti: eco +1, xp 50

AMBIENTE
- Tra il sale dell'incavo, una goccia di cera nera, ancora molle. Nessuno la tocca.

REGIA
- Fate dire alla lumite la frase sui «nomi interi» con una voce di sala d'archivio, fredda e ordinata.

LOG
- Scoperto: la scheggia l'ha piantata il traditore per la Santa Gola; vi volevano «interi», vivi e chiamati, per il rito della [[La Notte della Bocca|Notte della Bocca]].
- Personaggi: nessuno.
- Segni: letto ?segno: nome_aperto.
- Aperto: cosa ottiene il traditore a questo punto.

### SCENA c11_orsola — Adelasia scende
Immagine: orsola_rampa
Testo: Adelasia scende l'ultima rampa con quattro guardie. Il vestito è pulito, i capelli a posto. Si ferma sull'ultimo gradino, perché non c'è altro dove mettere i piedi. Lascia cadere una tazza di porcellana. Si rompe sul cristallo senza rumore. «Il Coro è mio», dice, con la voce con cui ordina la cena.

DIALOGO
- [[Adelasia Cassone]] (gentile, quasi stanca): «Cari. Che luogo. Ho aspettato quarant'anni di lavoro per arrivare qui.»

SCELTE
1. Ricordatele il patto → c11_orsola_patto
   Requisito: ?segno: patto_orsola
2. Ascoltate cosa vuole → c11_orsola_vuole
   Requisito: !segno: patto_orsola
3. Puntate l'arma su Adelasia → c11_presa
   Effetti: xp 20, +segno: orsola_tradita
   (Per chi ha il patto è la rottura; chi non lo ha firmato ha già `orsola_tradita` da C08.)
4. Lasciate parlare Venanzio → c11_orsola_vuole
   Requisito: ?segno: c08_venanzio_fiala, !segno: patto_orsola
   Effetti: xp 30, eco -1
   (Venanzio Sughero, salvato con la fiala, si mette tra Adelasia e voi: le guardie esitano, ed Adelasia parla prima di ordinare.)
5. Lasciate parlare Venanzio → c11_orsola_patto
   Requisito: ?segno: c08_venanzio_fiala, ?segno: patto_orsola
   Effetti: xp 30, eco -1
   (Stessa scena della 4 per chi ha il patto: Venanzio si mette in mezzo e Adelasia ricorda a tutti che cosa è stato firmato.)

AMBIENTE
- Le guardie non guardano il letto. Una di loro ha già i guanti di cuoio fradici di lumite.

REGIA
- Adelasia parla senza alzare la voce, come a una cena. Aspettate che finisca ogni frase.

LOG
- Scoperto: Adelasia è scesa di persona a prendere il Coro.
- Personaggi: [[Adelasia Cassone]].
- Segni: letto ?segno: c08_venanzio_fiala (Venanzio si mette in mezzo).
- Aperto: cosa ne farà.

### SCENA c11_orsola_patto — Il patto
Immagine: orsola_rampa
Condizione: ?segno: patto_orsola
Testo: Adelasia sorride senza mostrare i denti. Stringe le mani davanti alla vita, come a una funzione. Le guardie abbassano le armi di un dito. «Siete di parola, cari. Ve ne sono grata.» Allunga il collo, guarda il letto di lumite sotto i suoi piedi, e per un attimo ha l'espressione di chi guarda una dispensa piena.

DIALOGO
- [[Adelasia Cassone]]: «Voi entrate. Io entro dietro di voi. Il resto lo faccio io.»

SCELTE
1. Tenete fede al patto → c11_presa
   Effetti: rapporto: Adelasia Cassone +1, xp 20, +segno: c11_patto_tenuto
2. Rompete il patto davanti a lei → c11_presa
   Effetti: xp 30, +segno: orsola_tradita

AMBIENTE
- La tazza rotta ai suoi piedi ha lasciato una macchia di tè sul cristallo. Il cristallo non l'ha assorbita.

REGIA
- Dite l'ultima frase di Adelasia con una gentilezza completa. Nessuna minaccia nel tono.

LOG
- Scoperto: Adelasia vuole che apriate la strada.
- Personaggi: [[Adelasia Cassone]].
- Segni: letto ?segno: patto_orsola; +c11_patto_tenuto (se tenete fede) oppure +orsola_tradita (se rompete il patto). Il patto rotto non esclude più dai finali: i finali leggono `c11_patto_tenuto`, non `patto_orsola`.
- Aperto: cosa accade al Coro quando lei entra.

### SCENA c11_orsola_vuole — Quello che vuole
Immagine: orsola_rampa
Testo: Adelasia parla senza fretta, un passo avanti a ogni frase. Dice «Coro» come i mercanti dicono «partita». Il Coro, per lei, è una cosa che obbedisce a chi lo tiene. Un Consiglio che regge il Coro non ha più bisogno del Taglio, né di Orlo, né di voi. Le guardie intanto guardano il soffitto.

DIALOGO
- [[Adelasia Cassone]]: «Quarant'anni a firmare. Per sapere cosa stavo comprando, bisognava vedere.»

SCELTE
1. Mostrate le pagine del libro → c11_presa
   Requisito: ?segno: c10_pagine_strappate
   Riuscita: Adelasia guarda le pagine, poi la sua firma, poi voi. Per la prima volta abbassa la voce. Effetti: xp 40
2. Rifiutate: il Coro non è suo → c11_presa
   Effetti: xp 20
3. Chiedete cosa offre → c11_presa
   Riuscita: Adelasia vi mostra una borsa piena di lumite da barile, tiepida e pesante. Effetti: lumite +100, eco +1

AMBIENTE
- L'orlo del vestito di Adelasia ha un'impronta verde di lumite, come se avesse già camminato sul letto.

REGIA
- Se Adelasia ha nel gruppo qualcuno che l'ha già incontrata, lasciate che sia lui a rispondere per primo.

LOG
- Scoperto: Adelasia vuole il Coro come strumento di governo.
- Personaggi: [[Adelasia Cassone]].
- Segni: letto ?segno: c10_pagine_strappate.
- Aperto: cosa risponde il letto.

### SCENA c11_presa — Il letto risponde
Immagine: letto_presa
Testo: Adelasia alza una mano. Il Coro risponde con un lamento che viene da sotto, e il letto si muove. Le guardie cadono in ginocchio: la lumite cresce loro dai gomiti. Una mano di cristallo si chiude anche sulla caviglia di uno di voi e tira verso il basso. Adelasia, per la prima volta, non sorride. «Cari. Aiutatemi.»

DIALOGO
- [[Adelasia Cassone]] (la voce sottile, un po' troppo alta): «Cari. Aiutatemi.»

SCELTE
1. Strappate la lumite dalle sue gambe → c11_ultima_voce
   Prova: SQUADRA FOR 30
   Riuscita: tirate a turno, in fila, e il cristallo si spezza all'altezza della caviglia. Effetti: xp 60
   Fallimento: lo liberate, ma il cristallo si porta via un lembo di carne. Effetti: vita -6, xp 30
2. Date il vostro nome al suo posto → c11_ultima_voce
   Riuscita: uno di voi dice il proprio nome a voce alta, e la mano di lumite lo lascia per prendere un po' di chi ha parlato. Effetti: eco +2, xp 50
3. Tirate fuori Adelasia per prima → c11_ultima_voce
   Riuscita: Adelasia è libera in un istante. Chi era preso resta nel cristallo un minuto in più. Effetti: vita -6, rapporto: Adelasia Cassone +1

AMBIENTE
- Una guardia ha già la lumite fino al petto. Non si muove: guarda in basso il proprio gomito, dove una faccia ha cominciato a formarsi.

REGIA
- Fate cadere in silenzio tutte le voci del letto per un secondo, prima di far parlare Adelasia.

LOG
- Scoperto: il letto di lumite risponde al comando di Adelasia con la fame di cui è fatto.
- Personaggi: [[Adelasia Cassone]].
- Segni: nessuno.
- Aperto: cosa sarà di Adelasia e delle guardie.

### SCENA c11_ultima_voce — Scendete interi
Immagine: apertura_lumite
Testo: Dopo, il silenzio. Il letto si ritira, e Adelasia siede sul bordo, senza tazza e senza fretta. Poi dal fondo una voce che conoscete tutti dice un nome, e un altro, e il vostro. «Scendete interi. Vi abbiamo aspettato.» La lumite si apre come una porta. Dall'apertura viene un calore di pane e di carne. Più in basso, gradini a gradoni.

DIALOGO
- La voce dal fondo (molte voci insieme, ma ordinate): «Scendete interi. Vi abbiamo aspettato.»

SCELTE
1. Guardate dentro l'apertura → fine_capitolo
   Effetti: xp 30
2. Rispondete al vostro nome → fine_capitolo
   Effetti: eco +1, xp 20
3. Chiamate un morto per nome → fine_capitolo
   Effetti: eco +1, xp 20

AMBIENTE
- Sulle pareti dell'apertura, nomi incisi a mano, fino in fondo. Ce n'è uno che manca di una lettera.

REGIA
- Un respiro, un calore che sale. Chiudete con un unico accordo lungo e basso.

LOG
- Scoperto: il Coro chiama la compagnia per nome, per intero.
- Personaggi: [[Adelasia Cassone]] (seduta sul bordo).
- Segni: nessuno.
- Aperto: il Coro vi aspetta.

## Versione B (scaletta)
**Il pozzo dei carrelli.** Stesso scopo: i nomi sul muro, la scheggia, Adelasia.
1. Apertura: la rampa finisce in un deposito di carrelli ferroviari pieni di lumite, ciascuno con un corpo sopra. Prova di squadra MEN per non rispondere alle voci dei carrelli.
2. I carrelli parlano con le voci dei morti di chi li guarda; chi ha letto i nomi (`c10_nomi_letti`) li riconosce.
3. Il muro dei nomi è una lavagna da minatori: i nomi della compagnia scritti a gesso, i morti in rosso. Due righe sono ancora bagnate.
4. Intimità: si dicono i morti a voce alta intorno a un carrello come a una tavola (`c11_morti_detti`).
5. La scheggia si accende nel lucchetto di un carrello vuoto: scena per `scheggia` (morti, consiglio, culto) con le stesse tre rivelazioni.
6. Adelasia arriva in carrello, con le guardie; scene `patto_orsola` / rompere il patto (`orsola_tradita`) / ascoltare.
7. I carrelli si mettono in moto verso il basso: scelta di costo (uno è preso dal carrello, un altro offre il nome al suo posto).
8. Chiusura: i binari scendono dentro la porta di lumite.

## Versione C (scaletta)
**La pesa dei morti.** Stesso scopo, luogo e colpo di scena diversi.
1. Apertura: una bilancia da miniera grande come una stanza, con le piastre piene di corpi. Prova di squadra FOR per bilanciarla.
2. I morti sulle piastre parlano ognuno con la voce di un morto della compagnia.
3. Il registro della pesa riporta i nomi dei vivi e, accanto, il peso del morto da pareggiare (`lumite_rivelata` letto).
4. Intimità: si pareggia a voce, dicendo ciascuno chi è il proprio morto (`c11_morti_detti`).
5. La scheggia è il contrappeso della bilancia: quando la si posa si accende e dice chi l'ha accesa, secondo `scheggia`.
6. Adelasia arriva e tenta di spostare i pesi a mano; patto o rottura (`orsola_tradita`).
7. Scelta di costo: la bilancia prende un compagno; si pareggia con un altro nome (eco +2) o con la lumite del barile di Adelasia (vita -6).
8. Chiusura: la piastra si apre sul fondo e il Coro chiama per nome.

## Da collegare
- `orsola_tradita` e `c11_morti_detti` sono letti in [[C12 Il Coro]] (scene c12_corridoio e c12_nome).
- `orsola_tradita` è atteso anche in [[C18 Il Baratro]] (registro). `c11_patto_tenuto` (creato in c11_orsola_patto scelta 1) è letto da C18 e da tutti i finali che prima escludevano `patto_orsola`: chi ha il patto e lo rompe in C11 (o puntando l'arma su Adelasia) ha `patto_orsola` e `orsola_tradita` ma non `c11_patto_tenuto`, e non resta escluso. Chi ha il patto non ha l'opzione «ascoltate» (scelte 2 e 4): passa dalla scena del patto o rompe.
- Il sorteggio `scheggia` è usato con requisiti esclusivi nella scena c11_scheggia; ogni scena figlia ha `Condizione`.
- Nella scena c11_fondo il cappello da marinaio richiama il Leviatano di [[C08 Il Leviatano]] (c'erano facce nel liquido): da confermare con chi scrive C08.
