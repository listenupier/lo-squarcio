---
tipo: evento
strato: "[[06 Le Discenderie]]"
---
# Eventi 06 Le Discenderie

Dodici eventi nelle rampe di miniera. Binari arrugginiti, carrelli, lanterne e lumite estratta a mani nude.

### SCENA e01_binario — Il binario piegato
Immagine: binari storti nel buio
Testo: Un binario si piega sotto i vostri piedi, e il carrello che lo segue si ferma con un colpo. Dal carrello esce una mano di donna, tesa verso il binario. Un cavatore con il casco di ferro vi dice che la donna è nel carrello dal turno precedente, e che il carrello parte appena il binario torna dritto.
SCELTE
1. Raddrizzate il binario con la leva → continua
   Prova: FOR 12
   Riuscita: Il carrello riparte, e la mano cade sul binario, con un anello. Effetti: xp 30, oggetto: anello da cavatore (Comune)
   Fallimento: La leva vi scivola e vi schiaccia le dita. Effetti: vita -6
2. Aprite il carrello e tirate fuori la donna → continua
   Riuscita: La donna è viva, con gli occhi bianchi, e non parla. Effetti: xp 25, rapporto: Nessa Tagliacorda +1
REGIA
- Il binario deve cigolare come un osso che si riallinea.

### SCENA e02_carrello — Il carrello della lumite
Immagine: carrello pieno di cristalli bianchi
Testo: Un carrello è pieno di cristalli bianchi, che brillano come sale bagnato. Il conducente dorme con la testa sul manubrio, e il carrello scende da solo lungo la rampa. Dentro ci sono tre cristalli più grandi, con sopra incisi nomi di morti. Il conducente si sveglia, e vi chiede se li volete vendere al mercato dei Brulli.
SCELTE
1. Prendete i cristalli più grandi → continua
   Prova: AGI 12
   Riuscita: I cristalli vi scottano il palmo, e il conducente si rimette a dormire. Effetti: lumite +80, xp 30
   Fallimento: Il carrello sbanda e vi trascina con sé nella rampa. Effetti: vita -7
2. Dite al conducente che non venderete niente → continua
   Riuscita: Lui vi augura di morire in fretta, e poi si addormenta. Effetti: xp 15, rapporto: Bruno Tagliacorda +1
REGIA
- Il carrello deve scendere con uno scatto ogni dieci metri.

### SCENA e03_caposquadra — Il caposquadra
Immagine: capannone con lanterne appese
Testo: Un caposquadra con la voce rauca vi assegna un turno di scavo. Il turno dura quanto una candela. Le lanterne del capannone si spengono una alla volta. Lui dice che chi non finisce il turno resta nella roccia. Il suo fiato è freddo, e la sua mano ha un anello di corda nera al dito.
SCELTE
1. Accettate il turno e scavate fino alla candela → continua
   Prova: FOR 11
   Riuscita: Finite il turno e il caposquadra vi dà un colpo di spalla. Effetti: xp 35, lumite +20
   Fallimento: La roccia cede e vi strappa la cinghia. Effetti: vita -6
2. Rifiutate il turno e chiedete il suo nome → continua
   Prova: MEN 12
   Riuscita: Lui vi dice il nome e vi toglie il turno. Effetti: xp 20, eco +1
   Fallimento: Lui vi fa scrivere il vostro nome sul muro. Effetti: vita -2, eco +1
REGIA
- La candela deve bruciare con un fischio sottile.

### SCENA e04_turno — Il turno dei morti
Immagine: galleria con lampade di ferro
Testo: In una galleria i cavatori lavorano in silenzio accanto a dodici corpi ancora legati alla pala. Il ritmo dei colpi è preciso. Un ragazzo smette di battere e vi chiede di prendere il suo posto per un'ora, perché i corpi non lo lasciano riposare. Dice che la roccia li ha già accettati.
SCELTE
1. Prendete la pala e battete a ritmo → continua
   Prova: SQUADRA FOR 20
   Riuscita: Il ritmo vi entra nel petto e la roccia si apre in una vena di lumite. Effetti: lumite +60, xp 30
   Fallimento: Un colpo sbagliato vi spezza un dito. Effetti: vita -6
2. Restituite la pala al ragazzo e andatevene → continua
   Riuscita: Il ragazzo riprende a battere, e i corpi tacciono. Effetti: xp 15
REGIA
- I colpi devono arrivare ogni volta nello stesso punto, quasi uguali.

### SCENA e05_scalpello — Lo scalpello del Consiglio
Immagine: scalpello con sigillo del Consiglio
Testo: Uno scalpello di ferro nuovo è appoggiato su una cassa, con il sigillo del Consiglio di Orlo inciso sul manico. Un funzionario vi chiede di usarlo per segnare la roccia con il numero del vostro turno. Dice che la roccia segnata non crolla. Lo scalpello è freddo, ma nel metallo corre un battito.
SCELTE
1. Segnate la roccia con il vostro numero → continua
   Prova: MEN 11
   Riuscita: La roccia tace e il segno resta. Effetti: xp 25, oggetto: scalpello del Consiglio (Raro)
   Fallimento: Il numero si incide sulla vostra mano. Effetti: vita -4
2. Gettate lo scalpello nel pozzo → continua
   Riuscita: Lo scalpello sparisce con un tonfo lungo. Effetti: xp 10, rapporto: Ivo Mezzaluce -1
REGIA
- Il battito dello scalpello deve arrivare due volte, anche quando lo lasciate.

### SCENA e06_lumitaio — Il lumitaio
Immagine: banco di fusione con piccole lampade
Testo: Un lumitaio fonde la lumite grezza in lampade basse, con un fuoco verde. Ha le dita nere fino al polso e gli occhi chiusi. Vi dice che la lampada funziona solo con un nome detto sotto voce. Chi la accende deve pagare con un altro nome. Nel banco c'è una lampada accesa, già pronta.
SCELTE
1. Accendete la lampada con il vostro nome → continua
   Prova: MEN 12
   Riuscita: La luce è forte e bianca, e vi dà la vista per tutta la galleria. Effetti: oggetto: lampada di lumite (Raro), xp 30, eco +1
   Fallimento: La luce si spegne e il nome resta sul banco. Effetti: vita -4, eco +1
2. Pagate con un nome di un compagno → continua
   Riuscita: Il lumitaio vi passa la lampada e vi dice di non guardarvi indietro. Effetti: xp 20, rapporto: Ivo Mezzaluce +1
REGIA
- Il fuoco verde deve fare un suono di respiro quando si accende.

### SCENA e07_crollo — Il crollo di una galleria
Immagine: volta di roccia che si incrina
Testo: La volta di una galleria si incrina con un suono lungo. Dalle crepe cade polvere di lumite, bianca e ferma. Un cavatore incastrato a metà vi chiede di tirarlo fuori, ma dietro di lui la galleria respira. Ogni respiro sposta la roccia di un dito. Vi dice che se non lo tirate fuori in fretta, la galleria chiude il conto.
SCELTE
1. Scavate intorno a lui con le mani → continua
   Prova: FOR 12
   Riuscita: Lo tirate fuori, e lui vi lascia un pezzo di roccia che brilla. Effetti: xp 30, oggetto: roccia luminosa (Comune)
   Fallimento: La volta crolla un poco e vi blocca un braccio. Effetti: vita -7
2. Lasciate il cavatore e correte fuori → continua
   Riuscita: La galleria chiude il conto dietro di voi. Effetti: xp 15, eco +1
REGIA
- Il respiro della galleria deve essere visibile nella polvere.

### SCENA e08_minatore — Il minatore che canta
Immagine: sala di scavo con carbone e lumite
Testo: Un minatore canta una canzone di lavoro, con le parole storte. Ogni parola è un nome, e a ogni nome il suo piccone batte più forte. Quando finisce la strofa, si volta e vi dice che il suo turno è stato più lungo di tutti. Ha una piega della bocca che sembra un sorriso, ma non è un sorriso.
SCELTE
1. Cantate con lui la strofa successiva → continua
   Prova: MEN 11
   Riuscita: La canzone vi entra in petto, e lui vi dà la sua razione. Effetti: vita +5, xp 25
   Fallimento: Le parole vi escono sbagliate, e lui vi guarda con disgusto. Effetti: eco +1, xp 5
2. Tacete e continuate a scavare → continua
   Riuscita: Il minatore smette di cantare e vi batte la spalla. Effetti: xp 15
REGIA
- La canzone deve avere un ritmo lento, come quello di un cuore stanco.

### SCENA e09_mulattiere — Il mulattiere
Immagine: mulo legato a una trave di legno
Testo: Un mulattiere porta una mula senza testa e senza coda, che cammina lo stesso. Il mulattiere vi chiede di scortarlo fino al prossimo pozzo, dove scambierà la mula per una lanterna. Dice che la mula ha il suo nome sul collare, e che vi basterà leggerlo ad alta voce per farla camminare meglio.
SCELTE
1. Leggete il nome sul collare ad alta voce → continua
   Prova: MEN 12
   Riuscita: La mula si ferma e si gira verso di voi con un occhio solo. Effetti: xp 25, oggetto: collare di mula (Comune)
   Fallimento: La mula vi calcia e vi fa cadere. Effetti: vita -5
2. Scortate il mulattiere senza parlare → continua
   Riuscita: Il mulattiere vi lascia una lanterna con la sua fiamma. Effetti: xp 20, oggetto: lanterna da mulattiere (Comune)
REGIA
- Il passo della mula deve battere sul legno con un suono secco.

### SCENA e10_vagone — Il vagone dei nomi
Immagine: vagone pieno di tavole di legno
Testo: In un vagone di legno sono ammucchiate tavole con nomi incisi a coltello. Ogni tavola ha un buco nel mezzo, per passare una corda. Un guardiano seduto sopra il vagone dice che le tavole devono essere legate al carrello, altrimenti il carrello non parte. Sulla tavola più alta c'è il vostro nome, inciso di fresco.
SCELTE
1. Legate la vostra tavola al carrello → continua
   Prova: AGI 12
   Riuscita: Il carrello parte senza sforzo, e la tavola diventa leggera come una piuma. Effetti: xp 30, eco -1
   Fallimento: La corda vi sfila dalle mani e vi colpisce il petto. Effetti: vita -5, eco +1
2. Gettate la tavola nel pozzo → continua
   Riuscita: Il guardiano vi sorride, con i denti di una donna. Effetti: xp 15, rapporto: Nessa Tagliacorda -1
REGIA
- Le tavole devono sbattere l'una contro l'altra a ogni scossa.

### SCENA e11_pozzo_nero — Il pozzo nero
Immagine: pozzo di calce con cerchi di ferro
Testo: Un pozzo nero ha un gancio che scende fino a un fondo che non si vede. Un cavatore vi dice che dal fondo si sente ancora il rumore dei picconi di chi è sceso prima. Il gancio è vuoto. Un pezzo di corda pende dal bordo, e vi chiede se volete scendere per recuperare il corpo di un compagno caduto.
SCELTE
1. Scendete nel pozzo con la corda → continua
   Prova: FOR 13
   Riuscita: Trovate un corpo con il piccone in mano e una lumite rossa nella bocca. Effetti: lumite +50, xp 35
   Fallimento: La corda cede a metà e vi lascia appesi al vuoto. Effetti: vita -8
2. Gettate una pietra e ascoltate il fondo → continua
   Prova: MEN 11
   Riuscita: Dal fondo arriva un colpo di piccone, e poi una voce che vi chiama per nome. Effetti: xp 20, eco +1
   Fallimento: La pietra torna su e vi colpisce la spalla. Effetti: vita -3
REGIA
- Il fondo deve restituire il suono con un ritardo di qualche secondo.

### SCENA e12_cavatore — Il cavatore sopravvissuto
Immagine: nicchia di roccia con coperta grigia
Testo: In una nicchia di roccia un cavatore sopravvissuto alla caduta di una volta dorme su una coperta grigia. Ha perso tutte le dita della mano sinistra, ma tiene un piccone con la destra. Quando vi sente, apre un occhio solo e dice che la roccia lo ha tenuto dentro per sei giorni. Chiede se avete acqua.
SCELTE
1. Date al cavatore la vostra acqua → continua
   Riuscita: Lui beve, piange, e vi lascia una pietra piatta con un segno di calce. Effetti: vita +4, xp 25, oggetto: pietra con segno (Comune)
   Fallimento: Lui vi afferra il polso con la mano che ha ancora. Effetti: vita -4
2. Chiedete come ha sopravvissuto → continua
   Prova: MEN 12
   Riuscita: Lui dice che ha mangiato il nome del compagno, e che il nome era dolce. Effetti: xp 30, lumite +20
   Fallimento: Lui dice solo una parola, e la parola è il vostro nome. Effetti: eco +1, xp 5
REGIA
- L'occhio aperto deve brillare per un istante, poi spegnersi.
