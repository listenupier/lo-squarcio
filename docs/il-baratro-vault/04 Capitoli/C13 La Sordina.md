---
tipo: capitolo
id: c13
titolo: La Sordina
strato: "[[07 La Sordina]]"
movimento: III
atto: VII
versioni: [A, B, C]
personaggi: [Il Mastro del Silenzio, Il Coro, Giobatta Cima]
segni_creati: [c13_alfabeto_mani, c13_voce_venduta, c13_sottrazione]
segni_letti: [campane_zitte, campane_riparate, coro_ascoltato, c12_sonno, c12_coro_libero, c12_signora, c12_cuore, nome_aperto, bruno_salvo]
stato: bozza
---
# C13 La Sordina

**Sinossi.** Sotto il [[Il Coro|Coro]] la scala di vetro entra in un silenzio che mangia i suoni: la sordina di un telaio di campane grande come uno strato. I Sordinati hanno la bocca cucita e parlano con le mani incise nella roccia. Il [[Il Mastro del Silenzio|Mastro del Silenzio]] taglia le lingue a chi scende, e lo chiama sottrazione: un nome non detto non può essere letto. Uno di voi smette di respirare. Un altro può pagare con la voce.

## Struttura
- **APERTURA**: c13_soglia
- **CHIAVE 1**: c13_mani (dopo la 2ª stanza)
- **CHIAVE 2**: c13_cucitura (dopo la 4ª stanza)
- **BOSS**: [[Il Mastro del Silenzio]] (scena c13_mastro, due fasi)
- **CHIUSURA**: c13_voce

## Collegamenti
- Viene da: [[C12 Il Coro]] (segni letti: `coro_ascoltato`, `c12_sonno`, `c12_coro_libero`, `c12_signora`, `c12_cuore`) e [[C10 Il Campanaro]] (`campane_zitte` / `campane_riparate`, che cambiano il tipo di silenzio). Letti anche `nome_aperto` e `bruno_salvo`.
- Porta a: [[C15 L'Ergastolo]] (`c13_alfabeto_mani`: i ceppati non parlano da anni), [[C16 La Matricola]] e [[C18 Il Baratro]] (`c13_sottrazione`, `c13_voce_venduta`).

## Versione A (completa)

### SCENA c13_soglia — La scala senza rumore
Immagine: scala_muta
Testo: La scala di vetro finisce in una soglia di pietra grigia. Passate, e il rumore smette. I passi non fanno suono. Le lanterne ardono senza sibilo. Aprite la bocca e le parole cadono giù come sassi in un pozzo asciutto. Una goccia di sudore vi scende lungo il collo e non sentite arrivare niente: né il freddo, né il tocco. Sul muro, all'altezza dei vostri occhi, c'è una fila di bocche aperte.

SCELTE
1. Comunicate a gesti, uno alla volta → c13_residuo
   Effetti: xp 20
2. Gridate più forte del silenzio → c13_residuo
   Prova: SQUADRA MEN 30
   Riuscita: la voce di tutti dura un istante intera, e qualcosa lontano si volta. Effetti: xp 40
   Fallimento: la gola si strappa. Il silenzio ha il sapore del ferro. Effetti: vita -4, eco +1
3. Ascoltate sotto il silenzio → c13_residuo
   Requisito: ?segno: nome_aperto
   Riuscita: la bocca sul petto batte, e batte da sola: l'unica cosa che sentite. Effetti: eco +1, xp 30

AMBIENTE
- Il primo gradino dopo la soglia ha un'impronta di piede scalzo, piccola, con le dita premute come chi cammina sulle punte.

REGIA
- Fermate ogni suono tranne il vostro respiro. Chi parla lo faccia muovendo la bocca senza voce, finché la scena non lo permette.

LOG
- Scoperto: lo strato inghiotte i suoni; sui muri ci sono bocche impresse nella pietra.
- Personaggi: nessuno.
- Segni: ?nome_aperto.
- Aperto: chi ha tolto il rumore.

### SCENA c13_residuo — Ciò che resta
Immagine: bocche_muro
Testo: Le bocche sul muro sono impronte, come lasciate da un viso premuto nel fango fresco. Dentro ognuna qualcuno ha scritto una parola con la punta del dito e poi l'ha cancellata con il pollice. Il silenzio qui non è vuoto. È tenuto. Ciò che avete lasciato sopra vi ha seguiti fin qui, e ognuno lo sente a modo suo.

SCELTE
1. Posate la mano sul muro, dove il Coro dorme → c13_vibrazione
   Requisito: ?segno: c12_sonno
   Riuscita: la pietra respira piano, a tempo con un sonno che avete cantato voi. Effetti: eco -1, xp 20
2. Seguite le bocche aperte, che cantano senza voce → c13_vibrazione
   Requisito: ?segno: c12_coro_libero
   Riuscita: il canto vi ha seguiti giù per la scala e qui si rompe a pezzi. Ogni bocca ne tiene un pezzo. Effetti: eco +1, xp 30
3. Contate la polvere che sale dietro di voi → c13_vibrazione
   Requisito: ?segno: c12_signora
   Riuscita: le guardie di Adelasia scendono in ordine, a un'ora di scala. Non le sentite: contate la polvere. Effetti: xp 30
4. Seguite il battito nello sterno → c13_vibrazione
   Requisito: ?segno: c12_cuore
   Riuscita: chi porta la cicatrice verde sente il Coro battere a tempo sbagliato rispetto al proprio. Effetti: eco +1, xp 30
5. Leggete cosa dicono le labbra delle bocche → c13_vibrazione
   Requisito: ?segno: coro_ascoltato
   Riuscita: le impronte ripetono una sola frase, con le labbra del Coro: «Siete interi. Scegliete.» Effetti: xp 40
6. Passate oltre → c13_vibrazione
   Effetti: xp 10

AMBIENTE
- Una bocca, a mezza altezza, ha i denti segnati uno per uno con una lama. Qualcuno ha contato quanti.

REGIA
- Se potete, ogni giocatore legga la propria opzione in silenzio e la mimi agli altri, senza parlare.

LOG
- Scoperto: ciò che il Coro è diventato dopo di voi arriva fin qui, e cambia a seconda di ciò che avete scelto in C12.
- Personaggi: [[Il Coro]] (sentito).
- Segni: ?c12_sonno ?c12_coro_libero ?c12_signora ?c12_cuore ?coro_ascoltato.
- Aperto: perché le bocche sono state cancellate.

### SCENA c13_vibrazione — La sordina
Immagine: pavimento_vibra
Testo: Il pavimento vibra. Non è un suono: è la memoria di un suono, passata dalla pietra ai talloni. Qualcuno ha messo una sordina a ciò che suona sopra di voi, come si fa con una campana nei giorni di lutto. Il feltro è grosso quanto uno strato. Più avanti, nella penombra, una fila di persone si inginocchia, a gesti, senza fretta.

SCELTE
1. Ascoltate il vuoto che avete fatto voi → c13_mani
   Requisito: ?segno: campane_zitte
   Riuscita: il bronzo che non c'è vi preme sulle orecchie. Le forbici sembrano ancora in mano. Effetti: eco +1, xp 30
2. Contate i colpi attutiti sotto i piedi → c13_mani
   Requisito: ?segno: campane_riparate
   Riuscita: un colpo ogni quattro secondi, lontano e in feltro. Le campane riparate battono ancora, e questo strato le tiene a bada. Effetti: xp 40
3. Avanzate senza ascoltare → c13_mani
   Effetti: xp 10

AMBIENTE
- Sulle pareti, a tratti, segni di dita ripetuti a tempo: qualcuno ha misurato il ritmo di un suono che non c'è più.

REGIA
- Se avete scelto le campane riparate, battete piano un colpo ogni quattro secondi sul tavolo fino alla fine della scena. Se zittite, nessun colpo.

LOG
- Scoperto: il silenzio dello strato è una sordina: attutisce ciò che suona sopra, o ne tiene il posto.
- Personaggi: nessuno.
- Segni: ?campane_zitte ?campane_riparate.
- Aperto: chi sono quelli in ginocchio.

### SCENA c13_mani — La sala delle mani
Immagine: sala_mani
Testo: Una sala di mani incise nella roccia, centinaia, ciascuna in un gesto diverso, dal pavimento alla volta. Dice la tradizione dei Sordinati: la mano parla quando la bocca è stata tolta. Una tacente ventenne vi guarda in faccia e si batte tre colpi sul petto. Un uomo magro, accanto a lei, vi indica una mano libera sul muro. Poi scrive nella polvere: «Imparate o sbagliate strada.»

DIALOGO
- [[Personaggi minori#Fiato]] (tre colpi sul petto, poi due): «Aspetta. Seguimi.»
- [[Personaggi minori#Orazio Mano]] (scrive nella polvere, rapido): «Questa dice "vieni". Questa dice "non qui".»

SCELTE
1. Imparate l'alfabeto da Orazio Mano → c13_veglia
   Prova: SQUADRA MEN 30
   Riuscita: in un respiro le dita sanno le lettere. Potete parlare, a modo vostro. Effetti: xp 50, +segno: c13_alfabeto_mani
   Fallimento: i gesti si confondono. La roccia vi taglia il palmo, dove avete appoggiato la mano sbagliata. Effetti: vita -3, eco +1
2. Copiate una mano sul vostro palmo → c13_veglia
   Riuscita: nel palmo resta un'impronta calda che vi segue. Effetti: xp 15, lumite 30
3. Cercate la via da soli → c13_veglia
   Riuscita: Orazio Mano imita il vostro gesto e vi indica la strada sbagliata. Tornate. Effetti: vita -2, xp 10

AMBIENTE
- Una mano, in alto, è più grande delle altre e ha cinque dita alla rovescia. Nessuno dei due sa dire chi l'abbia incisa.

REGIA
- Insegnate al tavolo tre gesti veri: «vieni», «aspetta», «scusa». Chi li sa fare, li usa per il resto del capitolo.

LOG
- Scoperto: i Sordinati parlano con le mani; Fiato e Orazio Mano guidano chi vuole imparare.
- Personaggi: [[Personaggi minori#Fiato]], [[Personaggi minori#Orazio Mano]].
- Segni: +c13_alfabeto_mani (se l'alfabeto riesce).
- Aperto: perché i Sordinati si mettono in fila in ginocchio.

### SCENA c13_veglia — Il fuoco senza crepitio
Immagine: fuoco_muto
Testo: In una nicchia accendete lumite verde su un po' di sego. La fiamma si piega e non fa rumore. Mangiate frutta secca che nessuno sente rompersi tra i denti. Fiato si siede tra due di voi e ruba un pezzo di pane con una mano ferma. Per la prima volta da quando siete scesi nessuno ha da dire niente, e tutti hanno le mani occupate a dirlo.

SCELTE
1. Insegnate un gesto a chi non lo sa → c13_cucitura
   Effetti: eco -1, xp 30
2. Vegliate a turni, con la mano alzata → c13_cucitura
   Effetti: vita +4
3. Lasciate dormire Giobatta, per una volta senza le sue voci → c13_cucitura
   Requisito: ?segno: bruno_salvo
   Riuscita: Giobatta chiude gli occhi. Le ventidue voci nel braccio si fermano con lui, come tutte le cose in questo strato. Dorme otto ore. Effetti: xp 40, rapporto: Giobatta Cima +1

AMBIENTE
- Qualcuno ha disposto sei sassi in cerchio attorno al fuoco: sei posti, uno per ogni lingua tagliata che ha mangiato qui.

REGIA
- Fate una pausa di dieci secondi senza dire niente, poi riprendete. Chi vuole dire una cosa la dica con le mani.

LOG
- Scoperto: nel silenzio le voci di Giobatta tacciono; è l'unico posto dove può dormire.
- Personaggi: [[Giobatta Cima]] (se salvo), [[Personaggi minori#Fiato]].
- Segni: ?bruno_salvo.
- Aperto: la fila dei Sordinati in ginocchio.

### SCENA c13_cucitura — I cuciti
Immagine: fila_cuciti
Testo: Una fila di Sordinati in ginocchio, la bocca cucita con filo di lumite, attende davanti a una porta di cuoio. Uno alla volta entrano. Nessuno esce dalla stessa porta. Non sono costretti: dai gesti capite che chiedono di entrare. Chi sta in testa alla fila ha le mani legate dietro la schiena con la propria treccia. Sul pavimento davanti alla porta ci sono lingue seccate, in fila, ognuna con un nome sotto.

DIALOGO
- [[Personaggi minori#Orazio Mano]] (scrive nella polvere): «Vogliono la sottrazione. Così non li leggerà nessuno.»

SCELTE
1. Tagliate il filo al primo della fila → c13_mastro
   Riuscita: l'uomo apre la bocca. Non c'è lingua. Tenta lo stesso di dire un nome, e il fiato gli esce sul vostro polso. Effetti: eco +1, xp 30
2. Leggete i nomi sotto le lingue → c13_mastro
   Riuscita: nessuno li ha mai detti ad alta voce. Il primo viene fuori storto, come un dente tolto. Effetti: eco +1, xp 30
3. Lasciateli entrare → c13_mastro
   Effetti: xp 10

AMBIENTE
- Sotto una lingua, sul sasso, un nome corto. Qualcuno l'ha ripassato più volte con l'unghia fino a farlo diventare un solco.

REGIA
- Nessuna musica. Una persona soltanto, al tavolo, batte con le nocche sul legno ogni volta che entra un Sordinato.

LOG
- Scoperto: i Sordinati si fanno tagliare la lingua di propria volontà; la porta di cuoio è del Mastro.
- Personaggi: [[Personaggi minori#Orazio Mano]].
- Segni: nessuno.
- Aperto: perché una lingua tagliata dovrebbe salvare qualcuno.

### SCENA c13_mastro — Il Mastro del Silenzio
Immagine: mastro_lama
Testo: Dietro la porta c'è la sala d'ascolto. Un uomo piccolo con una cuffia di cuoio sulle orecchie, una lama di vetro in mano, ha già tolto la sua lingua per primo. Vi guarda la bocca, non gli occhi. Porge la lama con il manico verso di voi. È un'offerta. Poi il silenzio si stringe su uno di voi: la gola si chiude, il petto non sale. Non si può nemmeno gridare per chiedere aiuto.

DIALOGO
- [[Il Mastro del Silenzio]] (scrive nell'aria, due dita): «Un nome non detto non viene letto.»
- [[Il Mastro del Silenzio]] (indica la bocca di chi soffoca, poi la vostra): «Uno di voi paga.»

SCELTE
1. Affrontatelo → c13_dopo
   Prova: SQUADRA AGI 30
   Riuscita: la lama di vetro si spezza sulla pietra. La cuffia cade. Il silenzio si apre di colpo su chi soffocava. Effetti: xp 70, eco +1
   Fallimento: il vetro apre un fianco. Chi soffocava si accascia prima di riprendere fiato. Effetti: vita -8, eco +1
2. Offrite la vostra voce per salvare chi soffoca → c13_dopo
   Riuscita: il Mastro annuisce. La lama sfiora la lingua di chi offre, e l'aria entra nel petto dell'altro. Chi ha dato non parlerà più per tutto il viaggio. Effetti: eco +1, xp 60, +segno: c13_voce_venduta
3. Parlategli con le mani, tutti insieme → c13_dopo
   Requisito: ?segno: c13_alfabeto_mani
   Riuscita: «Non siamo venuti a leggere. Siamo venuti a passare.» Il Mastro abbassa la lama. Il silenzio si allenta, lento, e chi soffocava respira. Effetti: xp 80, +segno: c13_sottrazione

BARK
- Il Mastro del Silenzio · entra in combattimento · (porge la lama, il manico verso di voi)
- Il Mastro del Silenzio · colpo · (un gesto secco della mano libera: un compagno non respira)
- Il Mastro del Silenzio · seconda fase (metà vita) · (si strappa la cuffia: tutto ciò che il silenzio tratteneva torna in un colpo solo, e ogni sillaba perduta urla)
- Il Mastro del Silenzio · muore · (un fiato, senza voce: un nome corto, che nessuno raccoglie)

AMBIENTE
- Dalla cuffia pendono tre ciocche di capelli di colori diversi, annodate con filo di lumite. Una è bianca, e piccola.

REGIA
- Fase 1: nessun suono, solo una persona al tavolo che batte un colpo ogni cinque secondi. Fase 2: tutti gridano insieme per tre secondi. Poi niente.

LOG
- Scoperto: il Mastro toglie la voce perché un nome non detto non viene letto; il silenzio può uccidere.
- Personaggi: [[Il Mastro del Silenzio]].
- Segni: +c13_voce_venduta (se qualcuno dà la voce) +c13_sottrazione (se parlate con le mani) ?c13_alfabeto_mani.
- Aperto: che cosa lascia dietro di sé, chi muore senza dire il proprio nome.

### SCENA c13_dopo — Quello che non dice
Immagine: sala_lingue
Testo: Il Mastro è a terra, o seduto, secondo come è andata. La sala è piena di lingue essiccate, appese a fili di rame, ciascuna con un cartellino. Sono centinaia. Ogni cartellino ha un nome e una data. Le date arrivano fino a ieri. Un nome che nessuno ha mai pronunciato dopo il fatto è un nome che non si è depositato: il Mastro lo sapeva, e non lo ha mai scritto da nessuna parte.

SCELTE
1. Leggete a voce alta i nomi dei cartellini → c13_voce
   Effetti: eco +1, xp 40, +segno: c13_sottrazione
2. Bruciate le lingue → c13_voce
   Effetti: lumite 40, xp 20
3. Lasciate tutto ai Sordinati → c13_voce
   Riuscita: Fiato prende la prima lingua e la tiene in mano come si tiene un uccello. Effetti: xp 30

AMBIENTE
- Su una lingua più recente delle altre il cartellino è in grafia di bambino: tre lettere, una rovesciata.

REGIA
- Chi legge i nomi lo fa piano e senza fretta, con una pausa dopo ogni nome. Tutti gli altri tacciono.

LOG
- Scoperto: i nomi sotto le lingue sono i nomi dei Sordinati che non verranno mai letti.
- Personaggi: [[Il Mastro del Silenzio]], [[Personaggi minori#Fiato]].
- Segni: +c13_sottrazione (se leggete i nomi).
- Aperto: se leggerli li condanna o li libera.

### SCENA c13_voce — Una voce dal basso
Immagine: voce_basso
Testo: Il silenzio si apre un attimo, come una porta su un'altra stanza. Da molto sotto una voce piana, senza tono, dice il nome di uno di voi per intero, e subito dopo quello di un morto che gli sta accanto sulla scheggia. Poi il rumore torna di colpo, passi, respiri, tosse. Fa male come l'aria in un polmone sporco. Chi era stato chiamato ha ancora la bocca aperta.

DIALOGO
- Una voce, dal basso (impersonale, da registro): «Il vostro. Poi il suo. Venite.»

SCELTE
1. Rispondete al nome → fine_capitolo
   Effetti: eco +1, xp 50
2. Rispondete a gesti, con la mano alzata → fine_capitolo
   Requisito: ?segno: c13_voce_venduta
   Riuscita: chi non ha più la voce muove le labbra, e la voce risponde lo stesso, da dentro il petto, con un tono che non è il suo. Effetti: eco +2, xp 60
3. Fingete di non aver sentito → fine_capitolo
   Effetti: xp 40

AMBIENTE
- A ogni gradino scendendo, un po' più di rumore: il rumore di acqua che gocciola in una caverna lontana.

REGIA
- Fate dire il nome di uno dei personaggi da una voce che non è quella di nessuno al tavolo. Poi il silenzio.

LOG
- Scoperto: qualcuno sotto conosce i vostri nomi e quelli dei vostri morti, e li legge.
- Personaggi: nessuno.
- Segni: ?c13_voce_venduta.
- Aperto: l'acqua, più giù.

## Versione B (scaletta)
**La cupola di cuoio.** Stesso scopo: attraversare la sordina, decidere il prezzo.
1. Apertura: invece di una scala di vetro, un corridoio rivestito di cuoio chiodato; chi parla vede la sua voce muoversi come fumo.
2. Raccordo: le bocche sono incise in rilievo; ogni segno (`c12_*`, `coro_ascoltato`, `campane_*`) si legge in una bocca diversa.
3. Chiave 1: la sala non ha mani incise ma una parete di dita mozze in fila; Fiato fa da maestra. Prova di squadra MEN per imparare l'alfabeto (`c13_alfabeto_mani`).
4. Intimità: il fuoco si accende su una campana capovolta; Giobatta (se salvo) dorme.
5. Chiave 2: la fila dei Sordinati attende davanti a una campana sorda; il Mastro li batte con un battaglio ricoperto di feltro.
6. Boss: il Mastro con la lama di vetro; un compagno smette di respirare. Stessa scelta: affrontare, dare la voce (`c13_voce_venduta`), parlare a gesti (`c13_sottrazione`).
7. Dopo: le lingue sono dentro vasi di sale; leggere i nomi dà `c13_sottrazione`.
8. Chiusura: la voce dal basso dice il nome, poi il rumore torna.

## Versione C (scaletta)
**Il pozzo d'ovatta.** Stesso scopo, luogo e colpo di scena diversi.
1. Apertura: una discesa a corda dentro un pozzo foderato di ovatta grigia; la corda non fa rumore.
2. Raccordo: sul fondo, tracce dei Sordinati; ogni sorteggio dei segni di C12 diventa un gesto inciso a lato della corda.
3. Chiave 1: una sala dove le mani non sono incise ma vive, mozzate e tenute vive da lumite; insegnano da sole (`c13_alfabeto_mani`).
4. Intimità: si spezza il pane e lo si passa di mano in mano al buio.
5. Chiave 2: i Sordinati si offrono al Mastro in una vasca di cera.
6. Boss: il Mastro vi stringe nel silenzio come in una morsa; un compagno è sul punto di affogare nell'aria. Stesse tre scelte.
7. Dopo: i cartellini sono appesi a una rete.
8. Chiusura: la voce dal basso, e il suono dell'acqua che sale.

## Da collegare
- `c13_alfabeto_mani`: letto qui (c13_mastro) e atteso in [[C15 L'Ergastolo]] (i ceppati non parlano; li capite).
- `c13_voce_venduta`: letto qui (c13_voce) e in [[C18 Il Baratro]] (chi non ha voce, nel leggio).
- `c13_sottrazione`: letto in [[C16 La Matricola]] e in [[C18 Il Baratro]] (spegnere la candela, o sottrarsi alla lista).
- Le bocche del muro (c13_residuo) possono essere riprese nei finali come epiloghi dei Sordinati: [[Personaggi minori#Fiato]] e [[Personaggi minori#Orazio Mano]].
- `movimento: III` e `atto: VII` scelti da me (non nel brief), da armonizzare con C09–C12 (II).
- La voce dal basso di c13_voce è l'[[L'Appello|Appello]], senza nominarlo; il nome compare solo in C16.
