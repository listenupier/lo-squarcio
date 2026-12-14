---
tipo: capitolo
id: c22
titolo: I resti dei servi
strato: "[[11 Dhurgaal]]"
movimento: I
atto: III
versioni: [A]
personaggi: [Ysmera Tolle, Aldous Marr]
segni_creati: [c22_servi_capiti, c22_servi_ignorati, c22_frase_letta, c22_lumite_presa]
segni_letti: [c21_ilwen_resta, c21_aldous_dimentica, c18_iscrizione_letta]
stato: bozza v2
---
# C22 I resti dei servi

**Sinossi.** Dhurgaal conserva i resti di una città antica, ridotta a cenere di lumite. Gli Shoggoth nacquero come servi e poi scelsero di custodire il varco. Sulle pareti, una frase: «ci siamo ribellati perché ci hanno chiesto di dimenticare».

## Struttura
- **APERTURA**: c22_citta
- **CHIAVE 1**: c22_parete (dopo la 2ª stanza)
- **CHIAVE 2**: c22_archivio (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c22_sera

Scene di raccordo e di bivio: .

## Collegamenti
- Viene da: [[C21 Ilwen]]. Legge `c21_ilwen_resta`, `c21_aldous_dimentica`, `c18_iscrizione_letta`.
- Porta a: `c22_servi_capiti` e `c22_frase_letta` pesano in C23, C24 e nei finali.

## Versione A (completa)

### SCENA c22_citta — La città senza nome
Immagine: ossa
Testo: Oltre l'arco, Dhurgaal è una città di colonne senza tetto, di scale che salgono e finiscono nel vuoto, di fontane secche. Tutto è fatto di cenere di lumite compressa: un materiale morbido, che si sbriciola sotto le dita e lascia un sapore dolce sulla lingua. Nessuno ha costruito questa città per gli esseri umani. Le porte sono troppo larghe, i gradini troppo alti.

SCELTE
1. Esplorate le colonne → c22_parete
   Prova: AGI 12
   Riuscita: Sui capitelli ci sono segni che non sono scrittura e non sono immagini: sono entrambi. Effetti: xp 20
   Fallimento: Una colonna cede sotto la mano. Vi graffiate sulla pietra tagliente. Effetti: vita -2
2. Fate un giro di ricognizione → c22_parete
   Riuscita: Camminate a lungo. Tutti i muri guardano nella stessa direzione. Effetti: xp 15
3. Raccogliete la cenere dolce → c22_parete
   Riuscita: La cenere ha il peso di un ricordo. Ne riempite le borse. Effetti: lumite 5, +segno: c22_lumite_presa

AMBIENTE
- Lungo le strade, a intervalli regolari, ci sono vasche vuote con un residuo nero sul fondo.

REGIA
- Il vento qui ha un suono più basso, quasi una nota di organo.

LOG
- Scoperto: Dhurgaal è una città antica fatta di lumite.
- Personaggi: nessuno
- Segni: ?c22_lumite_presa
- Aperto: Chi ha costruito la città

### SCENA c22_parete — La parete dei servi
Immagine: muro_nomi
Testo: In un grande salone senza soffitto, sulla parete più alta, c'è una scena a rilievo. Esseri di forma indistinta, a cui l'artista ha dato mille occhi, versano da una coppa un liquido nero in vasche d'argento, e davanti a loro, grandi e lontani, stanno altri esseri a cono, fermi, con il capo girato altrove. Sotto, una sola frase, scalpellata a fondo: «Ci siamo ribellati perché ci hanno chiesto di dimenticare.»

DIALOGO
- Ysmera Tolle (bassa): «Gli Shoggoth non sono nati mostri. Gli hanno chiesto di dimenticare, e loro non l'hanno fatto.»

SCELTE
1. Leggete la frase ad alta voce → c22_archivio
   Prova: MEN 13
   Riuscita: La frase suona vera. Un coro di voci ribelli sembra rispondere dalle vasche. Effetti: xp 30, eco +1, +segno: c22_frase_letta
   Fallimento: La frase vi attraversa senza lasciare nulla. Effetti: eco +1, +segno: c22_frase_letta
2. Studiate il rilievo → c22_archivio
   Prova: MEN 12
   Riuscita: Capite: erano servi. Avevano una memoria, e gli hanno chiesto di spegnerla. Effetti: xp 25, +segno: c22_servi_capiti
   Fallimento: Il rilievo ha troppi dettagli per essere capito. Effetti: eco +1
3. Distogliete lo sguardo → c22_archivio
   Riuscita: Alcune cose si capiscono meglio senza guardarle. Effetti: +segno: c22_servi_ignorati

AMBIENTE
- Ai piedi della parete ci sono vasi di pietra, ancora tiepidi.

REGIA
- Un'eco bassa, come un coro che si ricorda una nota.

LOG
- Scoperto: Gli Shoggoth erano servi e si ribellarono per non dimenticare.
- Personaggi: Ysmera Tolle
- Segni: ?c22_frase_letta ?c22_servi_capiti ?c22_servi_ignorati
- Aperto: Perché custodiscono il varco

### SCENA c22_archivio — L'archivio dei servi
Immagine: tre_registri
Testo: Più in basso c'è una camera con tre registri di pietra, ognuno grande come un tavolo. Il primo è una lista di nomi di servi. Il secondo, una lista di nomi di padroni. Il terzo è vuoto, e sulla sua cornice c'è scritto: il nome che manca. Aldous passa le dita sul registro dei servi, senza leggerlo, e sembra riconoscere un'abitudine.

SCELTE
1. Leggete il registro dei servi → c22_sera
   Prova: MEN 13
   Riuscita: Trovate un nome che ricorda quello di Ilwen. Non è lo stesso. È più antico. Effetti: xp 30, eco +1, +segno: c22_servi_capiti
   Fallimento: I nomi si sovrappongono come acqua. Effetti: eco +1
2. Scrivete un nome sul registro vuoto → c22_sera
   Prova: MEN 14
   Riuscita: La pietra assorbe l'inchiostro. Il nome resta, e qualcosa, nel Cancello, si calma. Effetti: xp 40, eco -1, +segno: c22_servi_capiti
   Fallimento: L'inchiostro si asciuga prima di toccare la pietra. Effetti: eco +1
3. Lasciate stare i registri → c22_sera
   Riuscita: Alcune cose è meglio non toccarle. Effetti: +segno: c22_servi_ignorati

AMBIENTE
- Sul registro dei padroni la polvere è spessa. Su quello dei servi, no: qualcuno lo tocca ancora.

REGIA
- Pietra che scorre piano su pietra, come un coperchio che si muove.

LOG
- Scoperto: Tre registri: servi, padroni e il nome che manca.
- Personaggi: Aldous Marr
- Segni: ?c22_servi_capiti
- Aperto: Qual è il nome che manca

### SCENA c22_sera — L'ultima sera a Dhurgaal
Immagine: fuoco
Testo: Accendete un fuoco piccolo sul bordo di una fontana. Aldous, che non ricorda perché è qui, sta intrecciando una fune con le mani. Ysmera siede vicina al fuoco e parla di una cosa che ha sentito nel corpo di Vhaal-Morn, quando siete scesi: non un'ostilità, ma un'attesa. Qualcuno, in basso, aspetta di essere ricordato.

DIALOGO
- Ysmera Tolle (assorta): «Quello che sta in basso non ci odia. Ci aspetta.»

SCELTE
1. Chiedete a Ysmera cosa intende → fine_capitolo
   Prova: MEN 12
   Riuscita: «Il corpo ha un nome, ed è un nome che nessuno ricorda. Lo aspetta da secoli.» Effetti: xp 30
   Fallimento: Ysmera non ha le parole. Effetti: eco +1
2. Dormite, siete stanchi → fine_capitolo
   Riuscita: Un sonno profondo, senza ritmo. Il primo da settimane. Effetti: vita +5
3. Parlate con Aldous → fine_capitolo
   Riuscita: Aldous vi racconta una storia di mare. Sembra una storia vera. Non c'entra con voi. Effetti: xp 15

AMBIENTE
- La fune di Aldous è lunga quanto la sua altezza. Intreccia senza guardare.

REGIA
- Il crepitio del fuoco, e un respiro lontano, lunghissimo.

LOG
- Scoperto: Il corpo di Vhaal-Morn aspetta un nome che nessuno ricorda.
- Personaggi: Ysmera Tolle, Aldous Marr
- Segni: nessuno
- Aperto: Quale nome manca

