---
tipo: capitolo
id: c04
titolo: Il Tessitore di Volti
strato: "[[02 Il Fondaco]]"
movimento: I
atto: II
versioni: [A, B, C]
personaggi: [Tessa, Il Tessitore di Volti, Alvise Mezzaluce, Zanetta Spluga, Gnese Cima]
segni_creati: [tessa_liberata, tessa_finita, ivo_amico, c04_ivo_ali, c04_volto_bruno]
segni_letti: [ivo_amico, c02_nessa_dita, c03_maren_mano, c03_duilio_spezzato, c01_ghita_salva, c01_ragazzo_salvo, c04_volto_bruno, tessa_liberata]
stato: bozza
---
# C04 Il Tessitore di Volti

**Sinossi.** Nella galleria dei pellami del Fondaco, l'ultimo banco vende facce. Dietro il banco, in una sala bassa, il [[Il Tessitore di Volti|Tessitore]] tiene viva [[Tessa]] per il suo nome. Una delle facce che porta parla con la voce di Giobatta. Quando cade, dietro la poltrona compare la Porta senza Cardini, che porta ai [[03 I Broli|Broli]].

## Struttura
- **APERTURA**: c04_banco
- **CHIAVE 1**: c04_sarta (dopo la 2ª stanza)
- **CHIAVE 2**: c04_volti (dopo la 4ª stanza)
- **BOSS**: [[Il Tessitore di Volti]]
- **CHIUSURA**: c04_soglia

Scene di raccordo e di bivio: c04_fili (prova di squadra), c04_sali (intimità), c04_teste, c04_tessitore (il boss), c04_porta.

## Collegamenti
- Viene da: [[C03 Gravità storta]] (legge `ivo_amico`, `c03_maren_mano`, `c03_duilio_spezzato`), [[C02 Il Cordaio Impiccato]] (legge `c02_nessa_dita`), [[C01 La corda tagliata]] (`c01_ghita_salva`, `c01_ragazzo_salvo`: la testa di gesso che riconoscete).
- Porta a: `tessa_liberata` e `tessa_finita` (C15, [[Tessa]]); `ivo_amico` (C06, C17), che può nascere anche qui; `c04_ivo_ali` e `c04_volto_bruno` sono letti in questo stesso capitolo (c04_sali, c04_soglia). `c04_volto_bruno` pesa anche in [[C09 Le campane]] (la metà destra del volto che manca a Giobatta).
- Il Tessitore muore sempre in questo capitolo. Se `tessa_liberata`, i [[Mondatori]] la riprendono subito dopo e la portano giù: la ritrovate in C15.

## Versione A (completa)

### SCENA c04_banco — Facce e pelle
Immagine: volto
Testo: La galleria dei pellami è una navata di banchi sotto i lucernai. Mercanti di tre lingue vendono cuoio, cera, filo. L'ultimo banco ha un'insegna d'ossa e un cartello: FACCE E PELLE, SU MISURA. Appese a ganci, a file, facce ben pulite. Una donna ne prova una davanti a uno specchio, la gira, la restituisce. Il garzone non ha faccia: pelle liscia e due fori per gli occhi.

DIALOGO
- Il garzone (la voce da una gola senza bocca): «Per misura? Per ricordo? Per sostituzione? Il padrone riceve in fondo, dopo i fili.»
- [[Gnese Cima]] (piatta, a tutti): «Dite i nomi, uno alla volta. Per l'ordine di marcia. Qui ci perdiamo.»
- [[Alvise Mezzaluce]] (guardando una faccia da vicino, ripetendo uno dei vostri nomi nel posto sbagliato, poi ridendo un attimo dopo): «Quanto, per una che la gente ricordi, gloria? Così, per sapere.»

SCELTE
1. Chiedete del padrone → c04_fili
   Riuscita: «In fondo. Dietro i fili. Non toccate i fili.» Il garzone gira la testa come un cane che sente un nome. Effetti: xp 10
2. Guardate le facce da vicino → c04_fili
   Prova: MEN 13
   Riuscita: Sono ben conciate: sale, cera, tendini tesi sugli stampi. Nessuna ha l'età di chi muore di vecchiaia. Effetti: xp 20
   Fallimento: Una vi apre un occhio. Era solo il tendine. Effetti: eco +1
3. Seguite la donna con la faccia nuova → c04_fili
   Riuscita: La donna esce dalla galleria con la faccia di un'altra. Il marito la guarda e dice: «Ti sta bene.» Effetti: xp 10, eco +1
4. Studiate i tagli sulle pelli → c04_fili
   Requisito: classe scorticatore
   Riuscita: Mano ferma, coltello da cucina. Chi lavora qui ama i suoi attrezzi. Effetti: xp 20

AMBIENTE
- Sotto il banco, in una cassetta di sale, c'è una fila di orecchie pareggiate, come tappi.

REGIA
- Brusio di mercato in tre lingue, poi una pausa quando il garzone parla. Il garzone ha la voce di un'altra persona, che non è nella stanza.

LOG
- Scoperto: il Tessitore vende facce su misura in una galleria del Fondaco; il suo garzone non ne ha una.
- Personaggi: il garzone, Gnese Cima, Alvise Mezzaluce.
- Segni: nessuno.
- Aperto: perché Gnese chiede i nomi a voce alta; perché Alvise chiede il prezzo di una faccia che si ricordi.

### SCENA c04_fili — I fili
Immagine: lama
Testo: Dietro il banco si apre un laboratorio basso. Dal soffitto pendono cento fili con ami, e a ogni filo una striscia di pelle fresca: orecchie, labbra, palpebre. Si muovono tutte nella stessa direzione, piano, come alghe in una corrente. Una voce di donna, vicinissima, dice con calma: «Non toccate i fili. Toccate me.»

DIALOGO
- [[Zanetta Spluga]] (una mano sulla corda tesa lungo la parete, l'altra a mezz'aria): «Il varco è in alto, tre passi dopo la quarta lampada. Lo dico una volta, e non l'ho mai percorso.»

SCELTE
1. Passate sotto i fili, in fila → c04_sarta
   Prova: SQUADRA AGI 30
   Riuscita: Strisciate tra le pelli. Una vi accarezza una guancia e si ritira. Effetti: xp 25
   Fallimento: Un amo vi prende la guancia e porta via un lembo. Effetti: vita -4
2. Tagliate i fili davanti a voi → c04_sarta
   Prova: SQUADRA FOR 30
   Riuscita: I fili gridano a bocca chiusa. Cadono mucchi di pelle. Effetti: xp 15, eco +1
   Fallimento: Gli ami si chiudono sul braccio. Vi liberate lasciando carne. Effetti: vita -3, eco +1
3. Seguite la corrente d'aria → c04_sarta
   Requisito: razza falenidi
   Riuscita: Le ali sentono il vento. C'è un varco alto, tra le cuciture, esattamente dove l'ha detto Zanetta. Effetti: xp 20

AMBIENTE
- Su un filo, al centro, una striscia di pelle porta il tatuaggio di sei anelli: è un polso, tagliato netto.

REGIA
- Fruscio di pelle contro pelle. La voce di donna arriva da un punto che cambia a ogni frase.

LOG
- Scoperto: i fili reggono pezzi di pelle fresca; qualcuno, vicino, vi chiama.
- Personaggi: Zanetta Spluga.
- Segni: nessuno.
- Aperto: come fa Zanetta a sapere dove sta il varco.

### SCENA c04_sarta — Tessa
Immagine: ossa
Testo: Una donna è ancora viva. Sta sdraiata su una tavola, con la faccia coperta da un panno bagnato. Ha le braccia scuoiate fino ai gomiti, con tanta cura che i muscoli sembrano fiori. Sotto la pelle dell'avambraccio, dalla parte del cuore, un segno: una vena di lumite bianca che sale fino al telaio sopra di lei e vibra. «Tagliatemi» dice. «Tagliate dove ho il nome.»

DIALOGO
- [[Tessa]] (con la bocca contro il panno): «Non guardate le braccia. Guardate me.»
- [[Tessa]]: «Il filo è il mio nome. Se lo taglia lui, lo tiene. Se lo tagliate voi, cerca una carne dove stare.»
- [[Tessa]] (dopo una pausa): «Se mi lasciate qui mi trovano. Se mi portate su mi trovano lo stesso. Meglio che sia qualcuno che mi ha visto.»
- [[Alvise Mezzaluce]] (rigido, un passo avanti): «Cerca una carne. Sentito, gloria? Cerca.»

SCELTE
1. Lasciate che Alvise prenda il filo → c04_sali
   Riuscita: Alvise alza un'ala senza chiedere. Il filo vi si pianta dentro e la membrana diventa carta secca, bianca. Tessa si affloscia: respira, non è più legata a niente. Alvise non fa una battuta. Effetti: xp 30, rapporto: Alvise Mezzaluce +1, +segno: tessa_liberata, +segno: c04_ivo_ali
2. Prendete voi il filo → c04_sali
   Prova: MEN 15
   Riuscita: Il filo entra nel palmo e risale al gomito, bianco e vivo. Lo sentite dire sillabe che non sono vostre. Tessa respira. Effetti: eco +2, xp 30, +segno: tessa_liberata
   Fallimento: Il filo vi sfugge e trova la carne più vicina: l'ala di Alvise. Effetti: eco +1, +segno: tessa_liberata, +segno: c04_ivo_ali
3. Colpite dove ha il nome → c04_sali
   Riuscita: Un solo colpo, dove il filo entra. Tessa non dice niente, e la mano le si apre sul tavolo. Il filo cade, e si spegne con un suono di unghia su vetro. Effetti: eco +1, +segno: tessa_finita
4. Fasciatele il braccio con un nodo dell'Ordine → c04_sali
   Requisito: classe cerusico
   Prova: MEN 15
   Riuscita: Il sangue si ferma. Con la sutura giusta il filo smette di tirare, e nessuno deve pagare. Tessa vive. Effetti: xp 40, +segno: tessa_liberata
   Fallimento: Non basta. Tessa muore con i vostri nodi addosso. Effetti: eco +1, +segno: tessa_finita

AMBIENTE
- Sotto la tavola c'è un secchio di aghi d'osso spezzati, tutti della stessa lunghezza: ne ha usati e rotti a decine.

REGIA
- Il filo di lumite vibra nel telaio con un suono basso. Lasciate una pausa lunga dopo «Cerca una carne».

LOG
- Scoperto: Tessa porta il suo nome come un filo di lumite sotto la pelle, legato al telaio del Tessitore.
- Personaggi: Tessa, Alvise Mezzaluce.
- Segni: +tessa_liberata oppure +tessa_finita; +c04_ivo_ali se il filo passa a Alvise.
- Aperto: cosa resta di Alvise, se ha pagato.

### SCENA c04_sali — La stanza dei sali
Immagine: fuoco
Testo: Una stanza stretta, con i muri bianchi di sale grosso, quello che si usa per conservare la pelle. Dall'altra parte della porta il tavolo di Tessa è silenzioso. Spezzate quello che resta: formaggio duro, un quarto di fiasco. Nessuno ha fame, ma nessuno si alza. I grigi si siedono in cerchio con il carico. Bastiana passa la gavetta senza guardare chi la prende.

DIALOGO
- [[Zanetta Spluga]] (la schiena al muro, la testa inclinata): «Il sale tiene ferme le voci. Qui si sta bene. Lo dico una volta, e a pagamento.»

SCELTE
1. Fasciate l'ala di Alvise → c04_teste
   Requisito: ?segno: c04_ivo_ali
   Riuscita: La membrana è carta secca, e sotto la carta il filo di lumite cammina piano come un verme bianco. Alvise guarda il soffitto mentre lavorate. «Non mi serviva volare, comunque.» Effetti: xp 20, rapporto: Alvise Mezzaluce +1, +segno: ivo_amico
2. Chiedete a Gnese di mostrarvi la mano → c04_teste
   Requisito: ?segno: c02_nessa_dita
   Riuscita: Gnese la mostra, ma solo a metà. Con l'altra annoda un pezzo di spago, lenta, ma i nodi vengono bene. «Otto» dice. «Ancora otto.» Effetti: xp 15, rapporto: Gnese Cima +1
3. Disegnate con Zanetta sul tavolo → c04_teste
   Requisito: ?segno: c03_maren_mano
   Riuscita: Zanetta disegna con la mano che le resta. Il tratto è meno sicuro, e lei se ne accorge. «Con una mano si disegna quello che serve.» Effetti: xp 15, rapporto: Zanetta Spluga +1
4. Sedetevi accanto a Duilio → c04_teste
   Requisito: ?segno: c03_duilio_spezzato
   Riuscita: Duilio, la gamba steccata, non porta niente per la prima volta. Alvise gli passa il pane. «Portava tutto. Adesso lo portiamo noi.» Duilio dice una parola sola: «Porto io.» Effetti: xp 15, rapporto: Alvise Mezzaluce +1
5. Mangiate in silenzio → c04_teste
   Riuscita: Il sale vi asciuga la bocca. Qualcuno racconta una storia e non la finisce. Nessuno gliela chiede. Effetti: vita +6, eco +1
6. Restate con Alvise finché non tace → c04_teste
   Requisito: !segno: ivo_amico
   Riuscita: Alvise racconta una storia che si smentisce da sola. Poi smette di ridere un attimo prima della fine. Voi restate, e lui se ne accorge. Effetti: xp 20, rapporto: Alvise Mezzaluce +1, +segno: ivo_amico

AMBIENTE
- Sul muro di sale, a un'altezza che nessuno raggiunge in piedi, qualcuno ha inciso con un chiodo una riga di segni: sei anelli, uno cancellato.

REGIA
- Fuoco basso, quasi niente luce. Lasciate silenzio dopo la prima battuta: è la veglia, non lo spettacolo.

LOG
- Scoperto: nella stanza dei sali le voci stanno ferme; il gruppo si ferma a mangiare.
- Personaggi: Alvise Mezzaluce, Zanetta Spluga, Gnese Cima, i grigi.
- Segni: ?c04_ivo_ali, ?c02_nessa_dita, ?c03_maren_mano, ?c03_duilio_spezzato; +ivo_amico se vi fermate con Alvise.
- Aperto: nessuno.

### SCENA c04_teste — Le teste di gesso
Immagine: volto
Testo: Dietro i fili, uno stanzone con una dozzina di teste di gesso su sostegni di ferro. Ognuna porta una maschera di pelle tesa su stampi di cera. Una, in fondo, la riconoscete: stava in fila con voi, sul tavolato del Taglio. La pelle è fresca di giorni. Gli occhi sono ancora umidi. Sullo scaffale più alto, in barattoli di vetro, occhi di ogni colore.

DIALOGO
- Il garzone (da un angolo, la voce senza bocca): «Gli occhi si vendono a coppia. Dispari, a metà prezzo.»
- [[Zanetta Spluga]] (le dita sul bordo dello scaffale, senza fretta): «Quanti barattoli. Non ne sento il fondo.»

SCELTE
1. Chiudete gli occhi al volto → c04_volti
   Riuscita: Un volto mormora qualcosa con le labbra cucite. Non è un grazie: è un numero. Effetti: eco -1, xp 15
2. Portate via un volto → c04_volti
   Prova: MEN 15
   Riuscita: È pelle vera, trattata con sale e cera. Il tendine è ancora elastico. Effetti: lumite 35, xp 15
   Fallimento: Il volto si attacca alla mano. Lo staccate col coltello. Effetti: vita -4
3. Chiedete a Zanetta cosa cerca → c04_volti
   Riuscita: «Niente» dice. Ma ha la mano ferma su un barattolo, e conta i respiri prima di toglierla. Effetti: xp 20
4. Dite il nome del volto → c04_volti
   Requisito: ?segno: c01_ghita_salva
   Riuscita: «Nino» dite. Il garzone, dall'angolo: «Il nome non conta. Il volto sì.» Effetti: eco +1
5. Dite il nome della donna → c04_volti
   Requisito: ?segno: c01_ragazzo_salvo
   Riuscita: «Ghita» dite. Il garzone, dall'angolo: «Il nome non conta. Il volto sì.» Effetti: eco +1

AMBIENTE
- Sul sostegno della testa che riconoscete c'è ancora un guscio di noce, incastrato tra il ferro e il gesso.

REGIA
- Il garzone parla piano. Pausa dopo «dispari, a metà prezzo». Nessuna musica.

LOG
- Scoperto: il Tessitore compra anche i volti dei caduti del Taglio; vende occhi a coppia.
- Personaggi: il garzone, Zanetta Spluga.
- Segni: ?c01_ghita_salva, ?c01_ragazzo_salvo.
- Aperto: perché Zanetta non si stacca dallo scaffale.

### SCENA c04_volti — Il Tessitore
Immagine: volto
Testo: Il Tessitore siede in una poltrona di ossa, al centro di una sala piena di facce sui muri. Ha la faccia coperta di facce, cucite una sopra l'altra come squame. Ogni bocca parla con una voce diversa: prezzi, nomi di donne, orari di marea. Una bocca, in mezzo alla fronte, vi guarda e parla con la voce di Giobatta. Le altre tacciono, per educazione.

DIALOGO
- [[Il Tessitore di Volti]] (con tutte le bocche, in dissonanza): «Clienti. Che bellezza. Un volto non si compra: si noleggia. Il vostro lo si paga in anticipo.»
- [[Il Tessitore di Volti]] (la bocca di mezzo, con la voce di [[Giobatta Cima]], stanca): «Il passaggio costa una faccia. L'ha pagata uno che aveva fretta.»
- [[Gnese Cima]] (la voce piatta, le dita nel cavo): «Quanto, per averlo intero?»
- [[Il Tessitore di Volti]] (a Zanetta, con tre bocche): «E la signora cieca. Si ricorda la strada, signora? Era già passata di qui, al contrario.»
- [[Zanetta Spluga]] (calma): «Non mi ricordo di niente.»
- [[Alvise Mezzaluce]] (troppo presto): «Un morto, gloria. Si può rimettere una faccia a uno già caduto?» Il Tessitore: «Si noleggia. Non si restituisce.»

SCELTE
1. Restate in piedi → c04_tessitore
   Riuscita: Le facce ridono, tutte, in dissonanza. Poi tacciono per educazione. Effetti: xp 15
2. Sedetevi sulla poltrona → c04_tessitore
   Riuscita: La poltrona è calda e un poco umida. Vi ricorda una mano. Effetti: eco +1, xp 10
3. Sguainate l'arma → c04_tessitore
   Requisito: classe cavatore
   Riuscita: Le facce arretrano una alla volta. Si ricorderanno di voi. Effetti: xp 20
4. Ascoltate la faccia di Giobatta → c04_tessitore
   Prova: MEN 13
   Riuscita: La bocca dice, a bassa voce, solo per voi: «Dite a mia figlia che costa poco. Dite che non è il prezzo.» Poi le altre bocche la coprono. Effetti: xp 25, eco +1
   Fallimento: Le altre bocche parlano prima. Sentite solo una cifra. Effetti: eco +1

AMBIENTE
- Nella parete di facce, a un'altezza d'uomo, c'è un vuoto: lo spazio di una faccia tolta e non ancora sostituita.

REGIA
- Il Tessitore non dice mai «io». Alla battuta di Gnese, silenzio di un respiro prima che parli una sola bocca.

LOG
- Scoperto: il Tessitore noleggia facce e sa del passato di Zanetta; la faccia di mezzo parla con la voce di Giobatta.
- Personaggi: il Tessitore di Volti, Giobatta Cima (voce), Gnese Cima, Zanetta Spluga, Alvise Mezzaluce.
- Segni: nessuno.
- Aperto: cosa significa «al contrario»; cosa vuole Gnese dal Tessitore.

### SCENA c04_tessitore — Ancora caldo
Immagine: volto
Testo: Il Tessitore si alza. La faccia più nuova, in mezzo alla fronte, non ha una sola cucitura: pelle d'uomo, barba grigia, e sotto la barba mezza mandibola di cristallo che nessuno ha inciso. Gli occhi si aprono umidi. Le mani, lunghe e sempre calde, trovano sul tavolo l'ago d'osso senza guardare. Tutte le bocche dicono insieme una cifra.

DIALOGO
- [[Il Tessitore di Volti]] (con la bocca di Giobatta, a bassa voce): «Ancora caldo. Non è stato preso: è stato dato.»
- [[Il Tessitore di Volti]] (con tutte le bocche): «Non è offesa. Ognuno ha la sua faccia di ricambio.»

SCELTE
1. Combattete il Tessitore → c04_porta
   Prova: SQUADRA FOR 30
   Riuscita: L'ago gli resta in mano, e lo usate voi: un punto solo, sotto il mento. Le facce si staccano. Effetti: xp 60
   Fallimento: L'ago vi cuce il braccio al fianco per un momento. Vi liberate lasciando carne. Effetti: vita -6, eco +1
2. Spezzate l'ago d'osso → c04_porta
   Prova: SQUADRA AGI 30
   Riuscita: L'ago si spezza in due e le facce urlano a bocca chiusa. Il Tessitore cade in ginocchio. Effetti: xp 50
   Fallimento: Le schegge d'osso vi entrano nelle mani. Effetti: vita -4
3. Lasciate che Gnese gli parli → c04_porta
   Riuscita: Gnese avanza di un passo. La faccia di Giobatta chiude gli occhi. Per un respiro intero il Tessitore non attacca. Effetti: xp 40, rapporto: Gnese Cima +1, eco +1
4. Lasciate che Tessa prenda l'ago → c04_porta
   Requisito: ?segno: tessa_liberata
   Riuscita: Tessa si alza dalla tavola senza che nessuno glielo chieda. Le braccia sono due nastri. L'ago le sta in mano come un ago. Un punto solo. Effetti: xp 60, rapporto: Alvise Mezzaluce +1

BARK
- Il Tessitore di Volti · entra in combattimento · «Una faccia nuova per voi. Una vecchia per la casa.»
- Il Tessitore di Volti · prima fase, colpo d'ago · «Stare fermi. Un punto solo.»
- Il Tessitore di Volti · seconda fase, si toglie una faccia e ne indossa un'altra · «Questa vi somiglia. Non è la vostra: è meglio.»
- Il Tessitore di Volti · morte · tutte le bocche, in una sola voce: «Chi paga?»

AMBIENTE
- Il tavolo del Tessitore ha una tovaglia di pelle umana, stirata e cucita ai bordi. L'ago d'osso, quando lo prendono, è ancora caldo.

REGIA
- Fase uno: ago e fili dal soffitto. Fase due: si strappa una faccia e ne indossa un'altra, che somiglia a uno di voi. Ogni bocca parla a rotazione. Silenzio di un respiro alla morte.

LOG
- Scoperto: il Tessitore porta un volto che gli è stato dato; si batte con l'ago d'osso.
- Personaggi: il Tessitore di Volti, Gnese Cima, Tessa (se liberata).
- Segni: ?tessa_liberata.
- Aperto: chi gli ha dato la faccia.

### SCENA c04_porta — La Porta senza Cardini
Immagine: porta
Testo: Il Tessitore cade. Le facce, ormai senza voce, si staccano a una a una come scaglie. Dietro la poltrona c'è una porta di bronzo alta tre uomini, senza cardini e senza maniglie. Sul rilievo, la mappa di un viaggio che continua dentro: filari, un muro di rami, un frutteto sotto la roccia, i [[03 I Broli|Broli]]. Tra i brandelli resta la metà destra di un volto, con la pelle ancora tiepida come pane.

DIALOGO
- [[Zanetta Spluga]] (le dita sul rilievo): «Filari. Un frutteto sotto la roccia. Qui sotto ci si arriva da questa porta, e basta.»

SCELTE
1. Strappate la metà del volto di Giobatta → c04_soglia
   Prova: FOR 14
   Riuscita: I fili tendono e cedono. Il volto vi resta in mano e respira. Sotto la barba, cinque dita di cristallo. Lo avvolgete in un panno. Effetti: vita -4, xp 35, rapporto: Gnese Cima +1, +segno: c04_volto_bruno
   Fallimento: Cedono portandosi via un pezzo del vostro palmo. Avete il volto, e una cicatrice. Effetti: vita -8, eco +1, +segno: c04_volto_bruno
2. Lasciatelo dov'è → c04_soglia
   Riuscita: Coprite la faccia con la tela. Alle vostre spalle qualcosa, piano, dice: «Meglio.» Effetti: xp 15, rapporto: Gnese Cima -1
3. Lasciate che Gnese strappi il volto → c04_soglia
   Riuscita: Gnese tira. Non conta, non urla. Quando ha il volto in mano lo bacia sulla fronte e lo avvolge in un panno. Effetti: vita -4, eco +1, xp 30, +segno: c04_volto_bruno

AMBIENTE
- Sul bronzo, sotto il rilievo, c'è un incavo della forma di una mano chiusa: ha il segno di un pollice.

REGIA
- Silenzio dopo la caduta. Le facce che si staccano sono l'unico suono, come di tegole.

LOG
- Scoperto: dietro il Tessitore c'è una Porta senza Cardini che porta ai Broli; sul gesso resta la metà destra del volto di Giobatta.
- Personaggi: Zanetta Spluga, Gnese Cima.
- Segni: +c04_volto_bruno se prendete il volto.
- Aperto: chi ha pagato il passaggio di Giobatta.

### SCENA c04_soglia — Odore di frutta
Immagine: porta
Testo: La porta si apre senza rumore, come una bocca che ha già deciso. Dall'altra parte c'è aria umida e un odore di frutta matura. In fondo a un filare, lontanissima, una luce bassa si muove tra i rami come una lanterna portata da una mano che non ha fretta. Dietro di voi le facce del Tessitore continuano a cadere. Dalla galleria dei pellami arriva un canto a bocca chiusa: tre battute lente e una breve.

DIALOGO
- [[Gnese Cima]] (piano, senza guardare nessuno): «Mondatori. Salgono dal banco. Hanno già il sale in mano.»
- [[Alvise Mezzaluce]] (togliendosi le dita dalle labbra): «Gloria. Andiamo.»

SCELTE
1. Tenete la metà del volto contro il petto → fine_capitolo
   Requisito: ?segno: c04_volto_bruno
   Riuscita: Respira contro la stoffa, piano. Dietro di voi qualcuno conta fino a sette, e si ferma. Effetti: xp 15
2. Lasciate Tessa dal retro, e passate → fine_capitolo
   Requisito: ?segno: tessa_liberata
   Riuscita: Tessa si guarda le braccia, poi la porta. «Se mi lasciate qui mi trovano.» Va comunque, verso il retro, tenendosi al muro. Il canto a bocca chiusa si ferma nella galleria. Un minuto dopo si riaccende, più vicino a lei. Effetti: eco +1
3. Entrate per primi → fine_capitolo
   Riuscita: L'odore vi riempie la bocca. La porta si richiude alle vostre spalle senza un suono. Effetti: xp 20
4. Fate passare Zanetta per prima → fine_capitolo
   Riuscita: Zanetta posa la mano sullo stipite, annusa, e sorride con la bocca sola. «Vi aspettavano» dice. Poi: «Non è una frase mia.» Effetti: xp 15

AMBIENTE
- Sul filare più vicino, un frutto a terra è aperto a metà: dentro, invece del nocciolo, c'è un dente.

REGIA
- Il canto dei Mondatori, lontano, si sovrappone al suono di facce che cadono. La luce in fondo al filare dev'essere l'ultima cosa che si vede.

LOG
- Scoperto: la porta dà sul frutteto più basso dei Broli; i Mondatori salgono dalla galleria.
- Personaggi: Gnese Cima, Alvise Mezzaluce, Zanetta Spluga, Tessa (se liberata).
- Segni: ?c04_volto_bruno, ?tessa_liberata.
- Aperto: dove va Tessa; chi tiene la lanterna in fondo al filare.

## Versione B (scaletta)
Stessa tappa, con un Fondaco diverso: un mercato di bottegai sotto i lucernai.
- Il banco del Tessitore è un carro a ruote, fermo sotto un lucernaio, tra venditori di sale e di tele. Il garzone è un bambino con una maschera di cuoio.
- Una cortina di nastri di pelle chiude la bottega: la prova di squadra è attraversarla senza toccare niente. Zanetta indica il passaggio nella cortina.
- Tessa è su una tavola da macellaio. La scelta che costa: il filo cerca una carne; Alvise (o chi voi preferite) ne paga. Stessi segni (`tessa_liberata`, `tessa_finita`, `c04_ivo_ali`).
- La stanza dei sali è una cella frigorifera scavata nel muro. L'amicizia con Alvise nasce se restate con lui (`ivo_amico`).
- Il Tessitore ha una poltrona ricavata da una gru di legno. La bocca di mezzo ha la voce di Giobatta. Boss con le stesse due fasi.
- La Porta senza Cardini è il fondo di una cassa di bronzo. Il volto di Giobatta si può strappare, lasciare o far strappare a Gnese (`c04_volto_bruno`). I Mondatori salgono dal mercato, come in A.

## Versione C (scaletta)
Stessa tappa, con un Tessitore più mercante e meno macellaio.
- La galleria dei pellami è una dogana di conciatori. Per entrare dal Tessitore si paga un dazio in lumite o si lascia un'impronta: chi la lascia sente qualcosa di caldo sul palmo.
- La prova di squadra è una stanza di specchi cuciti: ci si muove in fila, con il peso uguale.
- Tessa non è su una tavola ma in una vasca di sale, con le braccia fuori. Il suo filo di lumite sale al soffitto. La scelta che costa è la stessa.
- Nella stanza dei sali si fa un pasto: vince chi trova per primo qualcosa di vero da dire. `ivo_amico` come in A.
- Il Tessitore tratta: non vuole combattere, vuole un prezzo. Il combattimento scoppia quando Gnese chiede di avere suo padre intero.
- La porta si apre dall'interno, quando cade l'ultima faccia. Il volto di Giobatta si può prendere o lasciare. I Mondatori salgono comunque.

## Da collegare
- `tessa_liberata` e `tessa_finita`: letti in C15 (la ritrovate ceppata nell'Ergastolo, o una cella porta il suo nome). Qui `tessa_liberata` è letto anche in c04_tessitore e c04_soglia: i Mondatori la riprendono subito dopo la porta, come dice la nota di [[Tessa]].
- `ivo_amico`: letto in C06 e C17; può nascere anche in C05 (qui nasce in c04_sali).
- `c04_volto_bruno`: letto in c04_soglia. In [[C09 Le campane]] Giobatta ha mezza faccia di lumite: il volto strappato (la metà destra) può esservi reso, se il revisore vuole aggancio (nel brief del capitolo C09 compare l'opzione «rendetegli il volto»).
- Il Tessitore muore sempre qui (nota del personaggio). Il suo volto sfaldato resta sul pavimento.
- Duilio, Bastiana, Tullio e Casimiro compaiono come grigi in c04_sali; il destino di Duilio (nota: muore nel nido, C06) non è toccato qui.
- Indizi per la [[La Notte della Bocca]]:
  - Gnese: chiede ai compagni di dire i nomi a voce alta «per l'ordine di marcia» (c04_banco); chiede al Tessitore il prezzo di «averlo intero» (c04_volti); il canto dei Mondatori che conosce (c04_soglia).
  - Zanetta: indica un varco che «non ha mai percorso» (c04_fili); il Tessitore dice che è già passata di qui «al contrario» (c04_volti); non si stacca dallo scaffale degli occhi (c04_teste); sa cosa ci si aspetta da lei, «non è una frase mia» (c04_soglia).
  - Alvise: ripete i nomi nei posti sbagliati e ride in ritardo (c04_banco); chiede se una faccia si può rimettere a un morto (c04_volti); il tic delle dita alle labbra (c04_soglia).
- Nota di tono: le facce non sono mai usate come orrore gratuito; ognuna ha un prezzo.
