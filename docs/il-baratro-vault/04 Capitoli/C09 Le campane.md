---
tipo: capitolo
id: c09
titolo: Le campane
strato: "[[05 Lo Stormo]]"
movimento: II
atto: V
versioni: [A, B, C]
personaggi: [Bruno Tagliacorda, Nessa Tagliacorda]
segni_creati: [bruno_salvo, bruno_abbandonato, c09_nome_udito, c09_pozzo_ascoltato, c09_corda_tagliata, c09_bugia_a_bruno]
segni_letti: [nome_aperto, bocca_compiuta, c09_nome_udito, c09_pozzo_ascoltato, c09_corda_tagliata, c09_bugia_a_bruno]
stato: bozza
---
# C09 Le campane

**Sinossi.** Sotto Orlo e sotto la Notte della Bocca, la compagnia sbuca nella città di bronzo del [[Primo Popolo]]: torri campanarie sommerse, campane che suonano da sole. Da un pozzo una voce d'uomo ripete «Nessa… scusa». È [[Bruno Tagliacorda]], vivo, mezzo cristallo, con ventidue voci nel fianco: confessa la corda tagliata. Chi lo porta su si porta dietro la sua colpa; chi lo lascia la lascia a lui.

## Struttura
- **APERTURA**: c09_piazza
- **CHIAVE 1**: c09_pozzo (dopo la 2ª stanza)
- **CHIAVE 2**: c09_confessione (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c09_uscita_salvo / c09_uscita_solo (a seconda di `bruno_salvo` o `bruno_abbandonato`)

## Collegamenti
- Viene da: [[C08 Il Leviatano]] e da [[C06 La Madre delle Radici]] (segni letti: `nome_aperto`, `bocca_compiuta`; il sorteggio `traditore` decide la scena con Bruno e la figlia).
- Porta a: [[C10 Il Campanaro]] (`bruno_salvo` decide quale scelta fa il Campanaro se lo lasciate scegliere; `c09_nome_udito` pesa nel libro dei conti), [[C12 Il Coro]] (`bruno_salvo`, `bruno_abbandonato`, `c09_bugia_a_bruno`), [[C17 Il Kaiadas]] (`bruno_salvo`, `bruno_abbandonato`).

## Versione A (completa)

### SCENA c09_piazza — La piazza di bronzo
Immagine: piazza_bronzo
Testo: La scala sbuca su una piazza di bronzo. Case a cupola, vuote, con la porta a un palmo da terra, fatta per gente più alta di voi. Su ogni tetto una campana. Suonano tutte e nessuno le tocca. Ogni colpo vi viaggia nei denti. Il bronzo sotto gli stivali è tiepido e trema. Le lanterne ballano sui ganci.
Varianti:
- Una piazza tonda, di bronzo, con le case a cupola chiuse come conchiglie. Le campane sui tetti suonano da sole, a colpi che non si ripetono. Il metallo sotto le suole vibra. Sul palato avete un sapore di sangue e di moneta.

SCELTE
1. Tappatevi le orecchie e avanzate → c09_nicchie
   Effetti: xp 20, vita -2
2. Cercate il ritmo e seguitelo → c09_nicchie
   Prova: SQUADRA MEN 30
   Riuscita: sotto i colpi trovate una battuta che torna ogni nove, e camminate nelle pause. Effetti: xp 40
   Fallimento: il ritmo cambia appena lo seguite. Qualcuno sanguina dal naso. Effetti: vita -3, eco +1
3. Salite sui tetti con le ali → c09_nicchie
   Requisito: razza stormiti
   Effetti: xp 30
4. Lasciate che la ferita risponda → c09_nicchie
   Requisito: ?segno: nome_aperto
   Effetti: eco +1, xp 40

AMBIENTE
- Sulla soglia di una cupola, un paio di stivali da fonditore, lunghi due spanne più dei vostri, riempiti di sabbia.

REGIA
- Una campana ogni cinque secondi, mai due uguali. Dopo la scelta, lasciate cadere un colpo solo, molto basso, prima di girare la carta.

LOG
- Scoperto: la città di bronzo del Primo Popolo è viva di suoni, e nessuno suona.
- Personaggi: nessuno.
- Segni: letto ?segno: nome_aperto (la ferita risponde alle campane).
- Aperto: da dove viene la voce che si sente sotto le campane.

### SCENA c09_nicchie — La via delle nicchie
Immagine: nicchie
Testo: Una via di nicchie di vetro nero, una ogni dieci passi. In ognuna sta in piedi una figura alta e magra con le mani aperte. Sono lumite, e a fondo si vedono ancora le ossa. Ai piedi di ogni nicchia c'è un nome inciso, in lettere che non conoscete. Le campane qui suonano più piano. Il vetro non prende la luce delle lanterne: ne dà.
Varianti:
- Le nicchie corrono ai due lati della via, tutte uguali, tutte occupate. Dentro, figure di cristallo con le mani aperte come per mostrare che non hanno niente. Ai loro piedi, nomi incisi. La luce che le attraversa è verde e viene da loro.

SCELTE
1. Toccate una nicchia → c09_pozzo
   Effetti: eco +1, xp 30, +segno: c09_nome_udito
2. Passate oltre senza toccare → c09_pozzo
   Effetti: xp 10
3. Staccate una scheggia dalla nicchia → c09_pozzo
   Riuscita: il vetro si spezza con un suono di dito bagnato sul bicchiere. In mano avete lumite buona. Effetti: lumite +50, eco +1

DIALOGO
- La figura nella nicchia (a bocca chiusa, una voce d'uomo che vi arriva dalle dita, se la toccate): «Piano. Piano.»

AMBIENTE
- Una nicchia, l'unica, è vuota. Sul fondo c'è l'impronta di un corpo seduto, lucida come un osso.

REGIA
- Abbassate la voce. Qui le campane arrivano ovattate; tenete la pausa più lunga del solito dopo «Piano».

LOG
- Scoperto: le figure nelle nicchie sono morti del Primo Popolo, fatti pietra; hanno un nome ciascuna.
- Personaggi: nessuno.
- Segni: +c09_nome_udito (chi tocca la nicchia sente un nome pronunciato).
- Aperto: il vetro nero fa la stessa luce delle lanterne di Orlo.

### SCENA c09_pozzo — Il pozzo che parla
Immagine: pozzo
Testo: In mezzo alla piazza c'è un pozzo con il bordo di bronzo consumato dalle mani. Dal fondo sale una voce d'uomo, roca, sempre uguale, con lo stesso fiato a ogni giro. Dice un nome. Poi dice una parola. Poi ricomincia. Dal bordo pende una corda marcia. Il capo è tagliato di fresco.

DIALOGO
- La voce del pozzo (uomo, roca, senza tono): «Nessa… scusa. Nessa… scusa. Nessa… scusa.»

SCELTE
1. Calatevi nel pozzo → c09_calata
   Effetti: xp 20
2. Ascoltate la voce fino in fondo → c09_calata
   Riuscita: dopo «scusa» la voce passa a una lista: ventidue nomi, uno per respiro, poi ricomincia da Nessa. Effetti: eco +1, +segno: c09_pozzo_ascoltato
3. Gettate giù una lanterna accesa → c09_calata
   Effetti: xp 20

AMBIENTE
- Sulla pietra, accanto al bordo, ci sono dei segni di unghie. Dall'interno verso l'esterno.

REGIA
- Fate dire la frase a una voce sola, senza intonazione, e ripetetela ogni volta che si torna sulla carta. Silenzio vero prima del primo «scusa».

LOG
- Scoperto: la voce che chiama Nessa viene da un pozzo che porta il suono dal fondo della città; l'uomo laggiù non smette.
- Personaggi: [[Bruno Tagliacorda]] (solo voce), [[Nessa Tagliacorda]] (nominata).
- Segni: +c09_pozzo_ascoltato (chi ascolta tutta la lista).
- Aperto: chi sono i ventidue nomi.

### SCENA c09_calata — La corda marcia
Immagine: pozzo_corda
Testo: Scendete in due, uno sopra e uno sotto, sulla stessa corda. A metà pozzo un filo cede. Chi è sotto pende sul vuoto e la corda tiene un solo peso. Chi regge sente le fibre sfilarsi tra le dita. Più in basso, nel buio, una campana rotta risponde a ogni scossa con un colpo sordo.

SCELTE
1. Tagliate la corda sopra chi pende → c09_bruno
   Riuscita: la corda scatta e chi pende cade sul fondo di bronzo. Chi regge è salvo, con la lama ancora in mano. Effetti: vita -8, +segno: c09_corda_tagliata
2. Reggete finché la mano cede → c09_bruno
   Prova: SQUADRA FOR 30
   Riuscita: tirate su chi pende a mani nude, un palmo alla volta. Effetti: xp 40
   Fallimento: la corda vi scortica i palmi fino all'osso, e chi pende scivola a pochi metri dal fondo. Effetti: vita -6, eco +1
3. Annodate la vostra corda alla sua → c09_bruno
   Requisito: classe cordaio
   Effetti: xp 30

AMBIENTE
- Ogni dieci braccia, nel muro del pozzo, c'è un anello di ferro. Qualcuno ha tagliato tutte le corde, e le ha tagliate sempre allo stesso modo.

REGIA
- Musica sospesa, un solo suono basso. Tenete la scelta 1 senza commento: il taglio ha già detto quello che doveva.

LOG
- Scoperto: la corda tagliata è qui, in piccolo; chi taglia qui lo fa per salvare uno e perdere l'altro.
- Personaggi: nessuno.
- Segni: +c09_corda_tagliata (se avete tagliato la corda sopra un compagno).
- Aperto: chi ha tagliato le altre corde del pozzo.

### SCENA c09_bruno — La fonderia
Immagine: fonderia
Testo: In fondo il pozzo si apre in una fonderia di campane: stampi di terra, bronzo colato e mai finito, un tino di scorie. Tra due campane spaccate siede un uomo. Mezza faccia è lumite chiara, trasparente. Il braccio destro è un unico cristallo fino alla spalla. L'occhio buono vi trova. Nel cristallo del fianco si muovono ombre.

DIALOGO
- [[Bruno Tagliacorda]] (piano, senza alzare la testa): «Ho sentito le campane cambiare. Siete venuti per me. Vi aspettavo diversi.»
- Una voce nel fianco (un uomo, da lontano): «Capo.»
- Un'altra voce, poco dopo, sfasata: «Capo.»

SCELTE
1. Dite i vostri nomi → c09_confessione
   Effetti: xp 20
2. Chiedetegli cosa gli è successo → c09_confessione
   Effetti: xp 20
3. Posate la lanterna e sedetevi → c09_confessione
   Effetti: rapporto: Bruno Tagliacorda +1

AMBIENTE
- Sul tino, una corda annodata: ventidue nodi, uno per ogni voce nel suo fianco.

REGIA
- Le voci del fianco entrano sempre un poco dopo quelle di Bruno, come un'eco che arriva in ritardo di mezza battuta.

LOG
- Scoperto: Bruno Tagliacorda è vivo, per metà cristallo, e porta nel fianco una voce per ogni uomo che ha perso.
- Personaggi: [[Bruno Tagliacorda]].
- Segni: nessuno.
- Aperto: perché ha tagliato.

### SCENA c09_confessione — Ventidue nodi
Immagine: fonderia_nodi
Testo: Bruno racconta guardando il cristallo del braccio, non voi. Le parole escono a pezzi, e a ogni pezzo una voce del fianco ne ripete uno, sbagliato di poco. Le campane sopra di voi non si sentono più. Resta il fiato di un uomo che ha detto la stessa cosa molte volte, a nessuno.

DIALOGO
- [[Bruno Tagliacorda]] (a pezzi): «Eravamo ventitré sulla corda. Nessa era sopra di me, la più leggera. La corda ha cominciato a cedere. Ho tagliato sotto di lei.»
- Le ventidue voci (una dopo l'altra, sfasate): «Tenevamo, capo. Tenevamo. Reggeva.»
- [[Bruno Tagliacorda]]: «Ho detto i loro nomi uno per uno, prima di risalire. Poi non sono più riuscito a salire.»

SCELTE
1. Ditegli che avete sentito i nomi → c09_figlia
   Requisito: ?segno: c09_pozzo_ascoltato
   Effetti: rapporto: Bruno Tagliacorda +1, xp 30
2. Ditegli che avete tagliato anche voi → c09_figlia
   Requisito: ?segno: c09_corda_tagliata
   Effetti: rapporto: Bruno Tagliacorda +1, xp 30
3. Ascoltate le voci senza parlare → c09_figlia
   Effetti: eco +1, xp 30

AMBIENTE
- Sul fianco del cristallo, a ogni nome, si accende un punto più chiaro. Se ne contano ventidue.

REGIA
- Pausa lunga dopo «Reggeva». Non dite se è vero.

LOG
- Scoperto: Bruno ha tagliato la corda sotto sua figlia; ventidue uomini sono caduti; non si sa se la corda avrebbe retto.
- Personaggi: [[Bruno Tagliacorda]], [[Nessa Tagliacorda]] (la figlia salvata).
- Segni: letto ?segno: c09_pozzo_ascoltato, letto ?segno: c09_corda_tagliata.
- Aperto: dov'è Nessa adesso.

### SCENA c09_figlia — «Dov'è Nessa?»
Immagine: fonderia_nodi
Testo: Bruno si ferma. Le voci si fermano con lui. Il cristallo del braccio schiocca piano, come ghiaccio che si assesta. Alza l'occhio buono, quello vivo. Vi guarda uno per uno, e conta.

DIALOGO
- [[Bruno Tagliacorda]] (fermo): «L'ho sentita scendere con voi, o l'ho sognata. Dov'è?»

SCELTE
1. Ditegli che è con la Santa Gola → c09_figlia_traditrice
   Requisito: ?sorteggio: traditore=nessa
2. Ditegli che è morta → c09_figlia_morta
   Requisito: !sorteggio: traditore=nessa
3. Mentite: è viva e al sicuro → c09_figlia_bugia
   Effetti: xp 10

AMBIENTE
- Sul tino, accanto ai nodi, una forcina da donna. Qualcuno la tiene lì da anni.

REGIA
- Nessuna musica. Il silenzio dura quanto serve a uno di voi per decidere.

LOG
- Scoperto: Bruno ha una domanda sola.
- Personaggi: [[Bruno Tagliacorda]], [[Nessa Tagliacorda]].
- Segni: letto ?sorteggio traditore (nessa o altri).
- Aperto: cosa risponde la compagnia.

### SCENA c09_figlia_traditrice — Sangue suo
Immagine: fonderia_nodi
Condizione: ?sorteggio: traditore=nessa
Testo: Bruno non chiede come. Chiude l'occhio buono e resta così. Il cristallo del braccio si incrina in un punto, e le ventidue voci tacciono tutte insieme. Poi ridacchia, una volta, con la mezza bocca che gli resta. Non è una risata. Somiglia al rumore di una corda sotto sforzo.

DIALOGO
- [[Bruno Tagliacorda]] (senza aprire l'occhio): «Allora è mia figlia davvero.»
- [[Bruno Tagliacorda]]: «Ha tagliato sotto di voi per salire. Non ha avuto nemmeno una corda da tagliare, poverina. Ha dovuto usare la bocca.»

SCELTE
1. Giurate di riportarla indietro → c09_veglia
   Effetti: rapporto: Bruno Tagliacorda +1
2. Dite che andrete a prenderla e basta → c09_veglia
   Effetti: xp 20
3. Tacete → c09_veglia
   Effetti: eco +1

AMBIENTE
- La forcina sul tino cade da sola dal bordo e rotola fino ai vostri piedi.

REGIA
- Se avete un tamburo o un tavolo, fate un colpo solo, a mano piatta, sulla frase «con la bocca».

LOG
- Scoperto: Bruno sa che sua figlia ha venduto i vostri nomi, e non si stupisce.
- Personaggi: [[Bruno Tagliacorda]], [[Nessa Tagliacorda]] (traditrice, con la [[Santa Gola]]).
- Segni: letto ?sorteggio traditore=nessa.
- Aperto: se Bruno la vuole viva o altro.

### SCENA c09_figlia_morta — Il frutteto
Immagine: fonderia_nodi
Condizione: !sorteggio: traditore=nessa
Testo: Bruno non dice niente. Le ventidue voci invece parlano, tutte a mezza voce, come a un malato che si è svegliato accanto a un letto vuoto. Il cristallo del braccio non si muove. Con la mano buona Bruno raccoglie la forcina dal tino e se la rigira tra le dita, come se non sapesse a cosa serva.

DIALOGO
- [[Bruno Tagliacorda]] (poco dopo): «Allora è sotto. Con loro.»
- [[Bruno Tagliacorda]]: «Chi l'ha venduta?»
- Le ventidue voci (piano): «Capo. Capo. Capo.»

SCELTE
1. Ditegli chi è stato → c09_veglia
   Effetti: rapporto: Bruno Tagliacorda +1, xp 20
2. Ditegli che non serve saperlo → c09_veglia
   Effetti: xp 10
3. Ditegli come è morta, senza giri → c09_veglia
   Effetti: eco +1, rapporto: Bruno Tagliacorda +1

AMBIENTE
- Sul tino, una macchia umida sotto la forcina: Bruno non ha pianto, ma il bronzo l'ha preso comunque.

REGIA
- Non fate parlare Bruno per un respiro intero dopo «Con loro». Fate parlare le voci.

LOG
- Scoperto: Bruno sa che sua figlia è morta nella [[La Notte della Bocca|Notte della Bocca]] e che qualcuno dei suoi l'ha venduta.
- Personaggi: [[Bruno Tagliacorda]], [[Nessa Tagliacorda]] (morta).
- Segni: letto ?sorteggio traditore (maren o ivo).
- Aperto: cosa farà Bruno di questa notizia.

### SCENA c09_figlia_bugia — La moneta falsa
Immagine: fonderia_nodi
Testo: Dite che Nessa sta bene, che vi aspetta di sopra. Bruno annuisce, troppo in fretta, come chi accetta una moneta falsa per non litigare sul resto. Le ventidue voci non dicono niente. Una, la più lontana, comincia a ridere piano, e viene zittita dalle altre.

DIALOGO
- [[Bruno Tagliacorda]] (guardando il cristallo, non voi): «Bene. È bene. Vi credo.»

SCELTE
1. Tenete il punto → c09_veglia
   Effetti: +segno: c09_bugia_a_bruno, rapporto: Bruno Tagliacorda -1
2. Cambiate discorso: chiedete della fonderia → c09_veglia
   Effetti: +segno: c09_bugia_a_bruno, xp 10

AMBIENTE
- La forcina è scomparsa dal tino. Non l'avete visto prenderla.

REGIA
- Una pausa lunga e normale, poi passate alla scena dopo senza commento.

LOG
- Scoperto: la compagnia ha mentito a Bruno su Nessa; lui finge di crederci.
- Personaggi: [[Bruno Tagliacorda]], [[Nessa Tagliacorda]] (nominata).
- Segni: +c09_bugia_a_bruno.
- Aperto: quando Bruno lo scoprirà.

### SCENA c09_veglia — La cucina dei fonditori
Immagine: focolare
Testo: Sotto il pozzo c'è la cucina dei fonditori: un focolare spento, una pentola di bronzo, una panca lunga. Accendete un poco di carbone. Fa caldo per un'ora. Chi porta il Nome Aperto si siede più vicino al fuoco degli altri, perché la bocca sul petto smette di sussurrare quando qualcosa la scalda.

DIALOGO
- [[Bruno Tagliacorda]] (porgendo una fiaschetta): «Era sua. Per le mani fredde. Io non l'ho mai aperta.»

SCELTE
1. Tenete la mano sulla ferita di un compagno → c09_scelta
   Requisito: ?segno: nome_aperto
   Effetti: eco -1, rapporto: Bruno Tagliacorda +1
2. Dividete la fiaschetta con Bruno → c09_scelta
   Effetti: rapporto: Bruno Tagliacorda +1, vita +3
3. Montate la guardia, lasciate dormire gli altri → c09_scelta
   Effetti: xp 30

AMBIENTE
- Sul muro sopra il focolare, una fila di tacche di gesso. Dopo la ventiduesima, nessuna.

REGIA
- Crepitio di fuoco piccolo, voci basse. Se riuscite, abbassate il tono della lettura per tutta la scena.

LOG
- Scoperto: la ferita del Nome Aperto si placa con il calore; Bruno conserva la fiaschetta di Nessa.
- Personaggi: [[Bruno Tagliacorda]].
- Segni: letto ?segno: nome_aperto.
- Aperto: se Bruno verrà via con voi.

### SCENA c09_scelta — Portarlo su
Immagine: fonderia_nodi
Testo: Bruno non cammina. La lumite gli cresce nel fianco, e a ogni passo di prova apre una bocca nuova, piccola, con denti di vetro. Se lo portate su, le ventidue voci vengono con lui. Se lo lasciate, resta tra le campane con loro, a ripetere che è colpa sua. Non vi chiede di portarlo.

SCELTE
1. Legatelo e portatelo con voi → c09_uscita_salvo
   Prova: SQUADRA FOR 30
   Riuscita: lo issate lungo il pozzo con la corda doppia, a turno, senza fermarvi. Effetti: xp 50, +segno: bruno_salvo
   Fallimento: la lumite gli apre una bocca nel fianco durante la salita e morde chi lo regge. Effetti: vita -6, eco +1, +segno: bruno_salvo
2. Lasciate Bruno tra le campane → c09_uscita_solo
   Effetti: eco +1, +segno: bruno_abbandonato
3. Tagliate la lumite dal suo fianco → c09_uscita_salvo
   Prova: SQUADRA MEN 30
   Riuscita: il cristallo si apre e le voci tacciono una a una, nell'ordine in cui sono cadute. Bruno respira. Effetti: xp 60, eco -1, +segno: bruno_salvo
   Fallimento: il cristallo si richiude sulle mani di chi opera. Bruno sviene. Effetti: vita -6, +segno: bruno_salvo

DIALOGO
- [[Bruno Tagliacorda]] (sottovoce): «Se mi portate, portate anche loro. Pensateci prima.»

AMBIENTE
- Appoggiati al muro, i ventidue nodi della corda: Bruno li ha sciolti uno a uno mentre aspettava.

REGIA
- Lasciate un tempo vuoto dopo la scelta. Nessun commento musicale: solo le campane lontane, riprese appena.

LOG
- Scoperto: portare Bruno è un debito, lasciarlo è un altro.
- Personaggi: [[Bruno Tagliacorda]].
- Segni: +bruno_salvo o +bruno_abbandonato.
- Aperto: cosa farà Bruno con le ventidue voci.

### SCENA c09_uscita_salvo — Con Bruno
Immagine: scala_stormo
Condizione: ?segno: bruno_salvo
Testo: Risalite dal pozzo uno alla volta, Bruno legato in mezzo. Le campane si fermano un colpo, poi riprendono. Le ventidue voci contano i gradini della scala ad alta voce, ognuna per conto proprio. Lontano, in fondo alla via, un portone di bronzo aperto: dentro, una luce fredda e ferma. Bruno guarda dove lo portate e non chiede dove.

DIALOGO
- [[Bruno Tagliacorda]] (a un passo da voi): «Non è che mi dobbiate qualcosa.»

SCELTE
1. Risalite verso il portone → fine_capitolo
   Effetti: xp 30

AMBIENTE
- Alle vostre spalle il pozzo ha smesso di dire «scusa». Dopo un po' la voce ricomincia, da lontano, da dentro Bruno.

REGIA
- Fate cadere il silenzio sul punto in cui il pozzo smette di parlare.

LOG
- Scoperto: Bruno viene con voi, con le ventidue voci nel fianco.
- Personaggi: [[Bruno Tagliacorda]].
- Segni: letto ?segno: bruno_salvo.
- Aperto: il portone aperto in fondo alla via.

### SCENA c09_uscita_solo — Senza Bruno
Immagine: scala_stormo
Condizione: ?segno: bruno_abbandonato
Testo: Risalite dal pozzo senza voltarvi. Le campane si fermano un colpo, poi riprendono. Da sotto vi segue una voce sola, quella di Bruno, che dice «Scusate». Un'altra, dopo, più giovane, dice «Capo, tenevamo». Poi la piazza copre tutto. In fondo alla via c'è un portone di bronzo aperto: dentro, una luce fredda e ferma.

SCELTE
1. Andate verso il portone → fine_capitolo
   Effetti: xp 20

AMBIENTE
- Sulla panca della cucina è rimasta la fiaschetta, ancora chiusa. Nessuno l'ha presa.

REGIA
- Chiudete su una campana sola, bassa, e poi niente.

LOG
- Scoperto: Bruno resta tra le campane con le sue voci.
- Personaggi: [[Bruno Tagliacorda]] (lasciato).
- Segni: letto ?segno: bruno_abbandonato.
- Aperto: se Bruno scenderà o salirà da solo.

## Versione B (scaletta)
**La campana che chiama.** Stesso scopo: trovare Bruno, ascoltare la confessione, scegliere.
1. Apertura: i colpi delle campane non sono casuali, battono i nomi della compagnia. Prova di squadra MEN per non rispondere ai nomi (segno `nome_aperto` letto: chi è marchiato risponde a bocca aperta).
2. La via delle nicchie è un ossario di bronzo: le figure sono stampi di campane con dentro un morto. Toccarne una dà `c09_nome_udito`.
3. Il «pozzo» è un tubo acustico di bronzo lungo mille braccia: la voce viene da una sola campana, grande come una stanza, dove Bruno vive dentro come un battaglio. Ascoltare tutta la lista dà `c09_pozzo_ascoltato`.
4. Si entra nella campana con un argano: scelta di squadra, un compagno scende, un altro regge. Chi taglia l'argano per salvare chi regge crea `c09_corda_tagliata`.
5. Bruno è seduto sul bordo interno della campana, la lumite gli entra nel bronzo. Confessione identica, detta con la campana che amplifica ogni sillaba.
6. La figlia (condizioni `traditore`): se Nessa è traditrice, Bruno bussa tre volte sul bronzo e la campana risponde con il rumore di una corda tesa; altrimenti si lascia battere dalla campana finché non sanguina. La bugia crea `c09_bugia_a_bruno`.
7. Intimità: nella campana si dorme come dentro un tamburo; chi ha il Nome Aperto sta zitto per ore.
8. Scelta: portarlo (`bruno_salvo`, con una prova di squadra per farlo uscire dal bronzo) o lasciarlo (`bruno_abbandonato`).

## Versione C (scaletta)
**Il campanile storto.** Stesso scopo, luogo diverso.
1. Apertura: la piazza è vuota ma un campanile storto è chiuso con una catena nuova. Prova di squadra FOR per forzarla.
2. Dentro si sale per gradini larghi, fatti per gambe lunghe. A metà il battaglio, grande come un uomo, è fermo con una corda nuova (la corda di Bruno).
3. Una voce dall'alto, attraverso il bronzo, dice «Nessa… scusa» (`c09_pozzo_ascoltato` se ascoltate fino ai nomi).
4. In cima Bruno è legato al battaglio con la sua stessa corda: si è appeso per non lasciarlo suonare. La lumite lo ha preso per metà.
5. Confessione identica; le ventidue voci rispondono dalle campane dei tetti, una per campanile.
6. Un compagno deve scegliere: tagliare la corda del battaglio per liberare Bruno (taglia la corda, `c09_corda_tagliata`, e le campane urlano) o salire e sciogliere i nodi uno a uno (vita -6 per le mani).
7. Intimità: un pasto freddo sul tetto, con tutta la città di bronzo ai piedi e le campane sotto.
8. Scelta finale: portarlo (`bruno_salvo`) o lasciarlo appeso (`bruno_abbandonato`).

## Da collegare
- Condizione `!sorteggio: traditore=nessa` e `?sorteggio: traditore=nessa`: uso `!` anche per i sorteggi, come per i segni. Se il motore non la legge, sdoppiare in due scene `?sorteggio: traditore=maren` e `=ivo`.
- Le scene di bivio per sorteggio e per segno sono raggiunte da scelte con `Requisito` esclusivi, come in c09_figlia: il motore mostra solo la scelta valida.
- `c09_nome_udito` è letto in [[C10 Il Campanaro]] (scena c10_libro).
- `c09_bugia_a_bruno` e `c09_corda_tagliata` sono letti qui o in [[C12 Il Coro]] (scena c12_addii).
- `bruno_salvo` e `bruno_abbandonato`: letti in c10_automa, c12_nome, c12_addii; da leggere anche in [[C17 Il Kaiadas]] e [[C18 Il Baratro]].
- `movimento: II` e `atto: V` sono stati scelti da me per C09–C12 (non indicati nel brief).
