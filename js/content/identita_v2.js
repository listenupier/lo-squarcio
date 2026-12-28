/* Il Baratro v2 — «chi sei apre porte»: scelte in più, aperte dall'origine, dalla classe o dalla razza di chi è al tavolo.
   Una sola per scena, sempre senza tiro: il vantaggio è essere quella persona, non avere fortuna.
   come = la scelta della scena di cui si segue la strada (destinazione, scontro, segni); pace = lo scontro non c'è.
   {eroe} è chi ha quell'origine, classe o razza: mai dire se è uomo o donna. Gli effetti vanno a lui o a lei.
   poi = una frase che torna in una scena più avanti, se questa scelta è stata presa. */
(function(root){
const node=typeof module!=='undefined';
const a=(scena,req,come,t,testo,altro)=>{const{pace,poi,...fx}=altro||{};return{scena,req,come,t,pace:!!pace,poi:poi||null,ok:{testo,...fx}}};
const o=(bg,l)=>l.map(x=>a(x[0],{bg},...x.slice(1)));
const IDENTITA=[
/* ---------- L'Archivista di Velmar ---------- */
...o('archivista',[
 ['c01_anticipo',1,'{eroe} conosce quei nomi','Li legge con il pollice, senza abbassare gli occhi. Sono nomi di Velmar: cancellati, pagati a riga. Qualcuno li ha tolti dai registri e li ha messi in tasca a voi. Uno dice Ysolde.',{xp:20}],
 ['c02_ferri',1,'{eroe} strappa la pagina con i vostri nomi','Sa dove guardare: ultima colonna, in fondo, «da sentire». Ci siete tutti. La pagina viene via senza rumore, come vengono via le pagine a chi lo ha fatto di mestiere.',{xp:20,segno:'id_arch_pagina',poi:['c02_uscita','Il Cenere sfoglia avanti e indietro. Cerca una pagina che non trova, e deve ricominciare da capo.']}],
 ['c05_tazza',1,'{eroe} legge il libro al contrario','A Velmar si impara a leggere dal lato sbagliato del banco. Le entrate sono persone, le uscite sono inverni caldi. Maelis se ne accorge tardi, e chiude il libro con più forza del necessario.',{xp:25}],
 ['c07_archivio',1,'{eroe} sa come è ordinato','Non per nome. Non per data. Per peso. {eroe} cammina fino allo scaffale giusto come si torna a un vecchio banco di lavoro, e la Maestra è lì, in ordine, tra due sconosciuti.',{xp:30,eco:-1}],
 ['c14_registro',0,'{eroe} riconosce la mano che ha scritto','Le P con la gamba lunga. Quella mano ha insegnato a mezza Velmar, e anche a {eroe}. «Non era un aguzzino», dice. «Era un copista. Lo pagavano a riga.» Nessuno sa se sia meglio o peggio.',{xp:35}],
 ['c18_iscrizione',0,'{eroe} completa le parole consumate','Dove il chiodo ha ceduto, {eroe} sa cosa manca: ha cancellato frasi così per anni, e adesso ne rimette in piedi una. L\'ultima riga dice: «Se leggi, continua tu».',{xp:45,eco:-2}]]),
/* ---------- Il Cacciatore Ghorun ---------- */
...o('cacciatore',[
 ['c02_uscita',0,'{eroe} saluta come si salutano i Ghorun','Due dita sul polso, poi giù. I Ceneri rispondono prima di pensarci. Uno chiude il registro a metà del vostro nome. «Non sapevo che foste dei nostri», dice. {eroe} non lo corregge.',{xp:25,segno:'id_cacc_saluto',poi:['c04_piazza','Uno dei sette Ceneri vi vede tra la folla. Due dita sul polso, poi giù. Aspetta che {cacciatore} risponda.']}],
 ['c04_palo',1,'{eroe} reclama il prigioniero','«È mio. Lo cerco da due inverni.» Lo dice con la voce del mestiere, e i Ceneri slegano l\'uomo e glielo consegnano. Lui trema fino al portico. Non sa ancora che era una bugia.',{xp:45}],
 ['c09_valle',0,'{eroe} guarda le impronte sulle assi','Quelle che arrivano alle campane sono scalze e bagnate, quelle che se ne vanno portano scarpe. Qualcuno sale dall\'acqua a farsi cancellare. {eroe} lo dice piano, e il canto intorno a voi perde una voce.',{xp:25}],
 ['c14_ceneri',0,'{eroe} dà un ordine ai Ceneri','«Casa di Ferro. Il testimone lo porto su io.» È la formula giusta, detta con la stanchezza giusta. La fila si apre. Il Cenere con il bordo spezzato guarda {eroe} passare e, per educazione, non dice che ha capito.',{pace:true,vai:'c14_uscita',xp:150,segno:'c14_testimone_al_sicuro'}],
 ['c16_mezzanotte',2,'{eroe} sa come circondano','Tre squadre, e la terza sempre in ritardo: glielo hanno insegnato loro. C\'è un buco largo dodici respiri sotto l\'isolotto. Ci passate in undici.',{xp:35}],
 ['c19_dopo',0,'{eroe} segue le piume','Una piuma ogni venti passi, sempre a destra. Un falenide che perde piume non sta fuggendo: vuole essere trovato e non sa chiederlo. {eroe} ha preso molte persone così. Questa la raggiunge e basta.',{xp:45}]]),
/* ---------- Il Chirurgo Sethis ---------- */
...o('chirurgo',[
 ['c02_cella',2,'{eroe} si occupa delle mani','Dieci stecche, ricavate dalla spalliera. {eroe} lavora in fretta e in silenzio, e per una volta non dice quanto costa. La Maestra piega un dito, poi un altro. «Potrei scrivere ancora», dice. Lo dice come si dice un nome.',{xp:25,segni:['id_chir_mani'],poi:['c02_ultime','Le mani sul bracciolo sono dritte, fasciate con ordine. Le ha guardate più volte, come una cosa ritrovata.']}],
 ['c03_taverna',1,'{eroe} infila il secondo ago','Cucite in due, uno per lato, senza parlarvi. Ilwen smette di contare a undici: è il numero a cui si ferma quando si fida. Alla fine confronta i punti. «I tuoi sono più piccoli», ammette.',{xp:20,hp:5}],
 ['c09_offerta',1,'{eroe} chiude la ferita senza prendere niente','Ago, filo, acqua bollita. Il sacerdote guarda le mani di {eroe} come si guarda una bestemmia ben detta. «E il prezzo?», chiede. È la prima volta che un Sethis risponde: «Nessuno».',{hp:8,xp:30,segni:['id_chir_gratis'],poi:['c09_sera','Prima di andarsene posa accanto a {chirurgo} un rotolo di bende pulite. Non sono un dono, dice. Sono una domanda.']}],
 ['c11_stigma',2,'{eroe} spiega cos\'è uno Stigma','«Non è contagio. È una cicatrice che ha fretta.» Mostra il bordo, il colore, dove si ferma. I Selvani ascoltano. Uno, in fondo, si scopre il collo e si mette in fila.',{xp:30}],
 ['c13_scena',0,'{eroe} prende l\'ago dalla mano del Noruuno','Non con la forza: con il gesto di chi dà il cambio in sala. Il Noruuno cede il posto per abitudine. {eroe} pulisce le dita del testimone, una alla volta, e l\'ago non torna più indietro.',{xp:35,eco:-1}],
 ['c21_dopo',1,'{eroe} visita Aldous','Pupille, polso, lingua. Niente di rotto. «È stato tolto bene», dice {eroe}, e gli costa ammirare il lavoro. Poi prescrive l\'unica cura che ha: fargli fare nodi, tutti i giorni. Le mani ricordano per conto loro.',{xp:50,eco:-1}]]),
/* ---------- L'Esule Iluen ---------- */
...o('esule',[
 ['c04_mappa',1,'{eroe} ha già sognato questa mappa','Mette il dito dove il foglio è vuoto. «Qui manca un punto.» Ysmera resta ferma a lungo, poi bagna la penna e lo segna. «Quello», dice, «non l\'avevo detto a nessuno.»',{xp:25}],
 ['c06_sonno',0,'{eroe} fa da guida nel sogno','Nel sonno di {eroe} ci sono sempre state troppe porte. Stanotte servono. Una per ciascuno, e l\'acqua resta fuori. La voce che contava si interrompe, incuriosita.',{xp:25,eco:-2,segno:'id_esul_guida',poi:['c06_risveglio','Tutti ricordano la stessa cosa: una porta aperta, e {esule} che teneva la maniglia.']}],
 ['c08_corpo',0,'{eroe} sa quanti nomi mancano','«Quarantuno.» Lo dice prima della Maestra, con la stessa voce. La Maestra tace. Sul margine del foglio, dove c\'era una macchia, adesso si legge il numero.',{xp:30,eco:1}],
 ['c15_sigillo',0,'{eroe} ripete il nome all\'acqua','Lo pronuncia come nei sogni, con una sillaba in più in fondo. L\'acqua scende di un dito. Il sacerdote si inginocchia, e non davanti al sigillo.',{xp:40,eco:1}],
 ['c17_notte',2,'{eroe} riconosce la città','Ci ha abitato ogni notte per anni. Sa quale finestra non guardare e quando voltarsi. Vi fa stare spalle contro spalle, a occhi bassi, finché le torri non si stancano di voi.',{xp:45}],
 ['c21_ritmo',0,'{eroe} risponde al ritmo','Batte due dita sul petto, fuori tempo. Il conto esita e riprende da capo. Avete guadagnato un respiro. Ilwen guarda {eroe} come si guarda qualcuno che nuota dove gli altri annegano.',{xp:60,eco:1}]]),
/* ---------- Il Sangue Morrel ---------- */
...o('sangue',[
 ['c03_porto',1,'{eroe} tocca l\'acqua nera','L\'acqua si alza a incontrare la mano. Le catene di tutte le navi suonano insieme, una volta. Aldric smette di sorridere. «Morrel», dice. «Allora il prezzo lo fate voi.»',{lumite:40,segno:'id_sang_acqua',poi:['c03_notte','A {sangue} non chiede niente. Offre il posto lontano dalla finestra, dalla parte dove non si sente l\'acqua.']}],
 ['c06_tela',1,'{eroe} segue il filo dei Morrel','È più grosso degli altri, ed è bagnato. {eroe} lo prende in mano e scende senza trattenere il fiato: in quell\'acqua, a quanto pare, non serve. Voi tenete l\'altro capo.',{xp:35}],
 ['c11_palafitte',1,'{eroe} si toglie le scarpe ed entra in acqua','Nessuno parla. L\'acqua arriva alle ginocchia e si scalda. Una vecchia esce sui binari e guarda il naso, la fronte, le mani. «Ne mancava ancora», dice, e fa aggiungere un piatto.',{xp:25,hp:10}],
 ['c15_caverna',0,'Le mani di roccia si voltano verso {eroe}','Non tutte. Quelle più vicine. Una ha il palmo aperto, all\'altezza giusta. I Thessali rompono il cerchio per la prima volta quella notte, e vi fanno passare in mezzo.',{xp:30}],
 ['c16_chiusa',0,'{eroe} chiede all\'acqua di salire','Lo chiede a bassa voce, come si chiede a un parente. La chiusa si apre da sola. La marea entra, solleva gli adepti con le corde e tutto, e porta via le lanterne dei Ceneri a una a una.',{xp:520,eco:2}],
 ['c23_discesa',0,'{eroe} sente l\'umido e sa la strada','L\'aria sa della casa di quando si era bambini: muri bagnati, brodo, silenzio. {eroe} cammina nel buio senza tendere le mani. Il respiro, là in fondo, cambia passo per aspettarvi.',{xp:60,eco:1}]]),
/* ---------- Il Predone Drakan ---------- */
...o('predone',[
 ['c01_risalita',1,'{eroe} conta le monete davanti a lui','Tutte, una per una, ad alta voce. Ne mancano nove. Caldrith Venn le ha già in mano, come se le avesse sempre avute. «Mi piace chi controlla», dice. Il sorriso resta uguale.',{lumite:85}],
 ['c02_tenda',1,'{eroe} sfila il diario mentre passano','La regola dei Drakan: la mano entra quando l\'altro guarda la porta. I Ceneri salgono le scale con una tasca più leggera. La Maestra, dalla sedia, ha quasi un sorriso.',{pace:true,xp:45,segni:['id_pred_mano'],poi:['c02_ultime','Prima cerca con gli occhi {predone}. «Quella mano», dice. «Tienila per le cose che contano.»']}],
 ['c10_dopo',2,'{eroe} fruga nella cenere giusta','Chi prepara un rogo si toglie gli anelli e li posa vicino. Sempre. {eroe} li trova sotto la terza pietra. Sono piccoli, quasi tutti. Li conta due volte prima di metterli via.',{lumite:65,eco:1}],
 ['c19_citta',0,'{eroe} entra dove non guarda nessuno','Le case vuote si somigliano: la roba buona sta dietro la stufa. Qui, dietro ogni stufa, c\'è un pacco con un nome e la scritta «per il viaggio». {eroe} ne prende uno solo. Quello senza nome.',{xp:20,lumite:60}],
 ['c20_scelta',1,'{eroe} si è già messo in tasca il cucchiaino','Quello di Venn. «Se non lo guarda nessuno...» Non finisce la frase. Il metallo è tiepido e non fa ombra. In fondo alla strada la luce della bottega si riaccende, e si rispegne.',{lumite:90,eco:1,segno:'id_pred_cucchiaino',poi:['c24_maschera','Una delle facce si ferma su {predone}. «Il mio cucchiaino», dice, con la voce del mercante. Per un istante sembra offeso davvero.']}],
 ['c22_citta',2,'{eroe} sa cosa vale e cosa no','Assaggia la cenere, sputa, cambia colonna. «Questa è di scarto. Questa no.» I servi che hanno costruito la città nascondevano la parte buona in basso, dove i padroni non si chinavano.',{lumite:110,xp:20}]]),
/* ---------- le classi ---------- */
a('c10_gola',{classe:'guerriero'},0,'{eroe} sceglie il punto in cui fermarsi','Tre passi dopo la strettoia, non prima: chi arriva deve girarsi di fianco. {eroe} mette un palo in mano all\'uomo del rogo e gli mostra dove tenere i piedi. Adesso siete voi ad aspettare.',{xp:60,hp:6}),
a('c12_crollo',{classe:'barbaro'},0,'{eroe} regge l\'architrave','Il soffitto scende e trova due braccia. {eroe} urla una volta sola, e poi tiene. Passano tutti e nove, e la donna Selvana per ultima. L\'architrave cade un attimo dopo, offeso.',{xp:170,hp:-3}),
a('c14_nicchie',{classe:'ladro'},0,'{eroe} fa strada tra i morti','Un piede dove c\'è polvere, mai dove manca: dove manca, passa qualcuno. Menulor cammina avanti e indietro dall\'altra parte del muro. A un certo punto cammina soltanto indietro.',{xp:420}),
a('c07_roccia',{classe:'ranger'},1,'{eroe} cammina controvento','La nebbia qui non si muove a caso: entra ed esce. {eroe} aspetta che entri e vi fa muovere quando esce. Arrivate in fondo asciutti, e con una corda in più, raccolta strada facendo.',{xp:25}),
a('c09_cappella',{classe:'chierico'},1,'{eroe} dice la preghiera intera','I santi hanno una quarta strofa, che qui non canta nessuno. Chiede scusa ai morti. Il sacerdote di cenere muove le labbra insieme a {eroe}: la conosceva. Si era proibito di ricordarla.',{xp:30,eco:-2}),
a('c08_decisione',{classe:'paladino'},0,'{eroe} giura, a mani nude','Appoggia il palmo sulla roccia calda finché non fa male, e giura. Nessun altro parla. Poi, uno alla volta, appoggiate la mano anche voi. Resta un\'impronta sola, più grande di tutte.',{xp:35,eco:-1}),
a('c20_offerta',{classe:'mago'},0,'{eroe} trova l\'errore nel patto','«Un nome chiude il varco. Non hai detto da che parte.» {eroe} lo dice come si corregge un compito. Venn posa la tazza con molta cura. Il tè, dentro, sta girando al contrario.',{xp:55}),
a('c17_pianura',{classe:'stregone'},0,'{eroe} lascia che le stelle si avvicinino','La magia di {eroe} non è mai stata studiata, e il cielo qui nemmeno. Si riconoscono. Una stella scende fino a un palmo dal suo viso, poi si sposta di lato: di là.',{xp:40,eco:1}),
a('c24_maschera',{classe:'warlock'},1,'{eroe} parla da firmatario a firmatario','«Anch\'io ho un padrone. Il mio, almeno, si fa vedere.» I volti si fermano tutti insieme. Tra uno e l\'altro, per un attimo, c\'è la cosa che li indossa, e non era pronta.',{xp:80}),
a('c12_voci',{classe:'ecomante'},0,'{eroe} risponde alle voci','Le altre persone sentono una fila di sillabe. {eroe} sente una fila. Lascia passare i primi, tiene il posto a chi è stanco. Quando la quiete torna, è un po\' meno finta.',{xp:35,eco:-1}),
a('c03_notte',{classe:'bardo'},1,'{eroe} suona finché dormono tutti','Una canzone da porto, di quelle con troppe strofe. Aldous batte il tempo con le dita di cristallo. Ilwen, dall\'altro angolo, batte lo stesso tempo. Nessuno dei due lo fa notare.',{hp:6,eco:-1,xp:15}),
a('c05_dopo',{classe:'druido'},1,'{eroe} parla con gli alberi innestati','Sono tre alberi in uno, e non vanno d\'accordo. {eroe} appoggia la fronte alla corteccia e ascolta la lite. Uno dei tre ha visto dove il Concilio seppellisce i registri: sotto di sé. Non gli piace.',{hp:6,xp:40}),
a('c13_ingresso',{classe:'monaco'},1,'{eroe} risponde con le mani','Due dita al petto, poi al suolo: ho fatto voto anch\'io. Il Noruuno che controllava le labbra ritira la mano, e si inchina. Da quel momento vi lasciano passare per primi alle svolte.',{xp:25,eco:-1}),
/* ---------- le razze ---------- */
a('c08_fine_atto',{razza:'umano'},2,'{eroe} incide il nome della sua strada','Non il proprio. Una via di Aldrenn, tre lampioni, un fornaio. «Se devo pensare che lassù brucia qualcuno», dice, «voglio ricordarmi per chi fa luce.»',{xp:35,eco:-2}),
a('c18_arco',{razza:'nano'},1,'{eroe} batte l\'osso con le nocche','Suona pieno a sinistra e vuoto a destra. Come in miniera. «Non lo hanno costruito», dice {eroe}. «Lo hanno puntellato. Reggeva già da solo, e qualcuno ha avuto paura che smettesse.»',{xp:35}),
a('c05_biblioteca',{razza:'elfo'},2,'{eroe} riconosce gli innesti dei Broli','La stessa mano, la stessa lama obliqua. Quegli alberi vengono dalla casa che ha cacciato {eroe}, e chiunque portasse quel nome. Maelis versa il tè più piano. «Speravo che non lo notasse nessuno.»',{xp:20}),
a('c17_accampamento',{razza:'halfling'},0,'{eroe} rifà i nodi con Ilwen','Gente delle Corde, da una parte e dall\'altra. Si passano la fune senza guardarla. A metà del terzo nodo Ilwen dice, alla corda, quello che non ha detto a nessuno: che scendendo ha smesso di contare i gradini.',{xp:30,eco:-1}),
a('c16_scena',{razza:'tiefling'},1,'{eroe} guarda l\'ombra, non il mercante','Chi è segnato dal Baratro sa dove guardare. L\'ombra di Venn si volta un attimo prima di lui, e per quell\'attimo ha paura. {eroe} se lo tiene per sé fino a sera. Poi lo dice, e nessuno ha più freddo.',{xp:40,eco:-2}),
a('c19_incrinatura',{razza:'orco'},0,'{eroe} tira i due bordi insieme','Anni di casse alla Calata, e nessuna pesava così. {eroe} pianta i piedi e chiude le braccia. La crepa cede di tre dita. Aldous, accanto, dice solo: «Ah. Ecco come si fa».',{xp:45,hp:-2}),
a('c01_scale',{razza:'gnomo'},1,'{eroe} mette mano alla gru','Un perno, una molla, uno sputo. La gru gira su sé stessa e il carico passa tra voi e l\'uomo senza ombra. Lui fa un passo indietro. È il primo che gli vedete fare di sua volontà.',{xp:20}),
a('c10_scelta',{razza:'dragonide'},0,'{eroe} respira sulla torcia','Il fuoco riconosce il fuoco, e obbedisce al più vecchio. La torcia si piega, si spegne, fuma. Nel silenzio qualcuno perde la strofa. Avete il tempo di tagliare le corde, e non molto di più.',{xp:40,eco:1}),
a('c15_sacerdoti',{razza:'mezzelfo'},0,'{eroe} dice due verità diverse','A lui una, ai suoi un\'altra, e nessuna delle due è falsa. Metà della vita di {eroe} è stata questa. Il sacerdote porge l\'anello d\'osso e si congratula con la persona sbagliata.',{xp:35}),
a('m3_voce',{razza:'goliath'},0,'{eroe} appoggia la spalla al muro','Non lo colpisce. Ci si appoggia, come ci si appoggia a una bestia per farla spostare. Le pietre ci pensano un poco, poi scendono una a una, senza rumore. Dentro, nessuno vi ha sentito arrivare.',{xp:45}),
a('c08_lampade',{razza:'aasimar'},1,'{eroe} posa la mano sul vetro','La scheggia smette di tremare. Sotto il palmo di {eroe} la luce si fa chiara e ferma, e il nome si legge da solo. Poi si spegne, piano, come chi finalmente può dormire. Ne restano sei.',{xp:35,eco:-2}),
a('c17_alba',{razza:'duergar'},2,'{eroe} spegne la lanterna','Al buio la roccia si legge meglio. {eroe} segue la linea con due dita e conta le giunture sottovoce, come si faceva nelle gallerie senza lume. «Qui sotto è vuoto», dice. Ysmera aveva appena aperto bocca per dirlo.',{xp:40}),
a('c04_partenza',{razza:'goblin'},0,'{eroe} passa sotto la porta','La serratura è buona, e {eroe} non la guarda neanche. Sotto il battente c\'è una fessura alta una spanna, da cui esce aria tiepida. Un respiro, una spalla, poi l\'altra. Il chiavistello scatta da dentro. Ysmera conta i cardini e non dice niente.',{xp:35}),
a('c07_vigilia',{razza:'hobgoblin'},0,'{eroe} assegna i turni di guardia','Quattro parole a testa: chi, quando, dove, con cosa. Nessuno discute. Aldous, che aveva deciso di restare sveglio, si ritrova coricato con la coperta addosso. «Chi veglia sempre non veglia mai», dice {eroe}. Ilwen smette di contare e dorme.',{xp:35}),
a('c20_bottega',{razza:'changeling'},1,'{eroe} gli restituisce il sorriso','Lo stesso sorriso, la stessa piega, lo stesso cappotto blu. Per un momento ci sono due Caldrith Venn, uno per lato del banco. Il primo posa la teiera. «Molto somigliante», dice, e per la prima volta gli trema una mano.',{xp:40}),
a('c11_notte',{razza:'ferrato'},0,'{eroe} veglia per tutti','Non si siede e non si stanca. Per ore l\'unico rumore vicino al fuoco è un ticchettio leggero, regolare, dentro il petto di {eroe}. La cosa nell\'acqua gira ancora tre volte, poi se ne va. All\'alba Aldous trova la sua coperta rimboccata.',{xp:35}),
a('c02_molo',{razza:'bugbear'},0,'{eroe} tende la corda sulla porta','Le braccia di {eroe} arrivano da uno stipite all\'altro. Due giri, uno strattone, e la corda suona come una sartia. Di là spingono in quattro. La porta si apre di un dito, poi si richiude. «Otto», dice la donna, e per la prima volta smette di contare.',{xp:35}),
a('c12_tempio',{razza:'lucertola'},0,'{eroe} assaggia l\'acqua del pozzo','L\'acqua del pozzo non bagna, e a {eroe} non piace. Ne tiene un sorso in bocca, chiude le palpebre di dentro, scende nuotando accanto alla scala. Quando risale fa un cenno: è profonda, è fredda, e in basso nessuno si muove.',{xp:35}),
a('c21_soglia',{razza:'coboldo'},1,'{eroe} scava una via di fuga','Cinque secondi, un\'increspatura. {eroe} conta con le unghie sulla pietra, trova il punto in cui la cenere non trema e comincia a scavare. Quando ha finito c\'è un buco stretto, puntellato con tre ossa. «Regge», dice. Ha già fatto di peggio.',{xp:35}),
a('c09_sera',{razza:'kenku'},2,'{eroe} ripete il canto della torre','Una strofa sola, con la voce esatta di chi canta lassù. Il sacerdote lascia cadere il cucchiaio. Poi risponde alla domanda che nessuno ha ancora fatto, a bassa voce, guardando {eroe} come si guarda un parente morto.',{xp:35}),
a('c22_sera',{razza:'tabaxi'},2,'{eroe} gioca con la fune di Aldous','Un capo della fune si muove, e {eroe} ci mette sopra una mano. Aldous tira, {eroe} non molla. Vanno avanti così per un bel pezzo, seri tutti e due. Alla fine lui ride, e per un momento ricorda il nome di una nave.',{xp:35})
];
/* Aggiunge le scelte (e le frasi che tornano) alle scene già pronte: dopo i bivi, prima delle abilità. */
function conIdentita(scene){
 const piu={},frasi={};
 for(const x of IDENTITA){piu[x.scena]=x;if(x.poi)(frasi[x.poi[0]]=frasi[x.poi[0]]||[]).push({req:{segno:x.ok.segno&&/^id_/.test(x.ok.segno)?x.ok.segno:x.ok.segni.find(s=>/^id_/.test(s))},testo:x.poi[1]})}
 return scene.map(sc=>{const x=piu[sc.id],f=frasi[sc.id];if(!x&&!f)return sc;const n={...sc};
  if(f)n.seguiti=[...(sc.seguiti||[]),...f];
  if(x){const b=(sc.scelte[x.come]||{}).ok||{},ok={vai:b.vai};
   if(b.scontro&&!x.pace){ok.scontro=b.scontro.slice();if(b.variante)ok.variante={...b.variante};if(b.alleato)ok.alleato=b.alleato}
   Object.assign(ok,x.ok);
   /* il segno della strada seguita resta, anche quando questa scelta ne aggiunge uno suo */
   const segni=[...new Set([b.segno,...(b.segni||[]),...(x.ok.segni||[])].filter(s=>s&&s!==x.ok.segno))];
   if(!x.ok.segno&&segni.length)ok.segno=segni.shift();
   if(segni.length)ok.segni=segni;else delete ok.segni;
   n.scelte=[...sc.scelte,{t:x.t,vai:ok.vai,prova:null,req:{...x.req},identita:true,ok}]}
  return n});
}
const SQ_IDENTITA_V2={IDENTITA,conIdentita};
if(node)module.exports=SQ_IDENTITA_V2;else root.SQ_IDENTITA_V2=SQ_IDENTITA_V2;
})(typeof globalThis!=='undefined'?globalThis:this);
