/* Lo Squarcio — eventi casuali (85). */
this.SQ_EVENTI2=[
/* ===== STRATO 0 — Gola Verde ===== */
{id:"s0_aldo_catena",titolo:"La catena di Aldo",vis:"corda",strati:[0],png:"aldo_sbieco",peso:2,
 testo:"Aldo Sbieco è legato alla carrucola con una catena da bestiame. Ha il polso gonfio. Il sorvegliante russa a venti passi. «Spezzatela, spezzatela», sussurra. «Il debito passa ai figli, sapete».",
 scelte:[
  {t:"Spezzate la catena a martellate",prova:{stat:"FOR",cd:11},ok:{testo:"La maglia cede. Aldo scompare nel muschio senza ringraziare. Poi, da lontano, un fischio basso: grazie.",xp:15,png:{id:"aldo_sbieco",rel:1},vai:"continua"},ko:{testo:"Il martello rimbalza. Il sorvegliante si sveglia e vi spacca il naso con il manico prima di capire chi siete.",hp:-5,png:{id:"aldo_sbieco",rel:-1},vai:"continua"}},
  {t:"Denunciate la fuga al sorvegliante",ok:{testo:"Il sorvegliante vi dà trenta monete di lumite. Aldo vi guarda finché le catene non lo trascinano via. Non dice nulla.",lumite:30,eco:1,png:{id:"aldo_sbieco",rel:-1},vai:"continua"}}]},
{id:"s0_aldo_ricatto",titolo:"Aldo non dimentica",vis:"lama",strati:[0],png:"aldo_sbieco",req:{png:{id:"aldo_sbieco",rel:-1}},peso:2,
 testo:"Aldo ha cambiato lato. Porta un bracciale di sorvegliante e una lanterna. Vi ferma sul sentiero. «So cosa portate, non l'avete dichiarato. Dichiarare, dichiarare. O pagate me».",
 scelte:[
  {t:"Pagategli il silenzio",ok:{testo:"Conta le monete due volte. Poi ne tiene una in più e vi sorride con la bocca sola.",lumite:-40,png:{id:"aldo_sbieco",rel:1},vai:"continua"}},
  {t:"Chiudetegli la bocca con la forza",prova:{stat:"FOR",cd:12},ok:{testo:"Lo mettete a terra. Resta lì, a ripetere «forza, forza», finché non perde i sensi.",xp:20,vai:"continua"},ko:{testo:"È più forte di quanto sembri. Vi lascia un taglio sul braccio e fugge a chiamare gli altri.",hp:-6,vai:"continua"}}]},
{id:"s0_agnese_ossa",titolo:"La madre senza figlio",vis:"ossa",strati:[0,1],png:"agnese_rocca",peso:2,
 testo:"Agnese Rocca scava a mani nude in una frana. Porta una cintura rossa in mano, la sua, non la sua. «Ti ho chiamato figlio. Scusate. Aiutatemi, è qui sotto, lo sento».",
 scelte:[
  {t:"Scavate con lei",prova:{stat:"FOR",cd:11},ok:{testo:"Sotto i massi, una mano con un anello. Non è di Bastiano. Agnese lo bacia comunque, e lo seppellisce.",xp:20,png:{id:"agnese_rocca",rel:1},vai:"continua"},ko:{testo:"Un sasso vi schiaccia la mano. Agnese continua a scavare, senza accorgersi del sangue.",hp:-5,png:{id:"agnese_rocca",rel:1},vai:"continua"}},
  {t:"Dite che è tutto inutile",ok:{testo:"Agnese smette di scavare. Vi guarda a lungo. «Ho pagato per lui», dice piano. Non vi spiega altro.",eco:1,png:{id:"agnese_rocca",rel:-1},vai:"continua"}}]},
{id:"s0_agnese_grazie",titolo:"Il corpo di Bastiano",vis:"ossa",strati:[0,1],png:"agnese_rocca",req:{png:{id:"agnese_rocca",rel:1}},peso:2,
 testo:"Agnese vi aspetta a un bivio con un sacco di tela. Dentro, ossa piccole, pulite, ancora legate con la cintura rossa. «Era lui. L'ho trovato ieri. Vorrei darvi qualcosa. Ho solo questo».",
 scelte:[
  {t:"Accettate il suo ultimo lumite",ok:{testo:"Sono dieci monete, strette in un pugno caldo. Agnese piange senza fare rumore.",lumite:-10,xp:25,png:{id:"agnese_rocca",rel:1},vai:"continua"}},
  {t:"Portate il sacco fino all'Orlo",prova:{stat:"MEN",cd:12},ok:{testo:"Le ossa pesano poco. Il viaggio, molto. Nel sacco qualcosa tintinna. Una moneta. La tenete.",xp:30,lumite:20,vai:"continua"},ko:{testo:"Nel sacco, qualcuno canta piano. Ve lo portate dietro fino al ritorno, nelle orecchie.",eco:2,xp:20,vai:"continua"}}]},
{id:"s0_gavino_fune",titolo:"Il boia sul bordo",vis:"pozzo",strati:[0],png:"gavino_mannaro",peso:2,
 testo:"Gavino Mannaro siede sul bordo con una fune tra le ginocchia. Ai piedi, un uomo in catene, già legato per la calata. «Da regolamento, nessuno passa». Gli occhi del condannato vi cercano.",
 scelte:[
  {t:"Pagate per allungargli la corda",ok:{testo:"Gavino conta le monete. «Da regolamento, la corda non finisce. Non finisce mai». Cala l'uomo piano, a lungo.",lumite:-30,xp:15,png:{id:"gavino_mannaro",rel:1},vai:"continua"}},
  {t:"Rubate la fune e tagliatela",prova:{stat:"AGI",cd:12},ok:{testo:"Il condannato scompare giù, vivo, per ora. Gavino non vi guarda. Vi fissa le mani, a lungo.",xp:25,png:{id:"gavino_mannaro",rel:-1},vai:"continua"},ko:{testo:"Gavino vi blocca il polso. Pesa come una pietra. Vi spezza due dita e vi lascia andare.",hp:-7,png:{id:"gavino_mannaro",rel:-1},vai:"continua"}}]},
{id:"s0_gavino_debito",titolo:"La corda lenta",vis:"corda",strati:[0],png:"gavino_mannaro",req:{png:{id:"gavino_mannaro",rel:1}},peso:2,
 testo:"Gavino vi aspetta all'ultimo argano. Ha il cuoio dei nomi aperto sul ginocchio. «Da regolamento ve lo dico: sul cuoio c'è anche il vostro. Tengo la corda lenta. Per ora».",
 scelte:[
  {t:"Chiedetegli di cancellare il nome",ok:{testo:"Raschia la riga con l'unghia. Non è cancellato, solo illeggibile. «Da regolamento, basta».",lumite:-25,xp:20,png:{id:"gavino_mannaro",rel:1},vai:"continua"}},
  {t:"Ordinategli di tacere",ok:{testo:"Gavino annuisce. «Da regolamento, anche questo». Per un attimo sembra più vecchio di tutta la gola.",eco:1,xp:15,vai:"continua"}}]},
{id:"s0_tilde_conti",titolo:"La contabile della Mano",vis:"moneta",strati:[0],png:"tilde_cappio",peso:2,
 testo:"Tilde Cappio ha steso un registro su un barile. Sorride. Ha le dita sporche d'inchiostro e polvere di lumite. «A conti fatti, sul vostro debito mi manca una firma. Una sola. Anche di un compagno».",
 scelte:[
  {t:"Firmate per un compagno",ok:{testo:"La firma non è la sua. Tilde la soffia per asciugarla. «A conti fatti, vi sono grata». Ve lo ricorderà, di sicuro.",lumite:-20,png:{id:"tilde_cappio",rel:1},vai:"continua"}},
  {t:"Strappate la pagina",prova:{stat:"AGI",cd:11},ok:{testo:"La pagina è in tasca prima che alzi gli occhi. Il registro, ora, ha un buco. Tilde non perdona i buchi.",xp:20,png:{id:"tilde_cappio",rel:-1},vai:"continua"},ko:{testo:"Tilde vi pianta il pennino nella mano. «A conti fatti, vi costa meno di una firma».",hp:-4,png:{id:"tilde_cappio",rel:-1},vai:"continua"}}]},
{id:"s0_tilde_taglio",titolo:"Il conto presentato",vis:"lama",strati:[0],png:"tilde_cappio",req:{png:{id:"tilde_cappio",rel:-1}},peso:2,
 testo:"Due lame di Tilde vi aspettano sul ponte di corda, con un foglio sigillato. Una dice: «A conti fatti, il vostro debito è scaduto». L'altra ha già in mano un coltello.",
 scelte:[
  {t:"Tagliate il ponte dietro di voi",prova:{stat:"AGI",cd:12},ok:{testo:"Il ponte cade con loro sopra. Nessuno grida. Nel muschio, giù, il rumore dura troppo poco.",xp:30,eco:1,png:{id:"tilde_cappio",rel:-1},vai:"continua"},ko:{testo:"Il coltello vi sfiora le costole. Passate, ma sanguinando.",hp:-6,xp:15,vai:"continua"}},
  {t:"Pagate il debito in lumite",ok:{testo:"Le lame contano. «A conti fatti, tornano». Il sigillo resta sul foglio, e dentro, un'altra cifra.",lumite:-60,png:{id:"tilde_cappio",rel:1},vai:"continua"}}]},
{id:"s0_fedra_corpo",titolo:"Fedra e il corpo caldo",vis:"ossa",strati:[0,1,2],png:"fedra_cenci",peso:2,
 testo:"Fedra Cenci ha trascinato un corpo fuori da una frana. È caldo. Un cristallo verde gli esce dalla ferita al petto. «Poverino. Il cristallo è mio, il resto vostro. O il contrario. Decidete».",
 scelte:[
  {t:"Prendete il cristallo, lei il corpo",prova:{stat:"MEN",cd:11},ok:{testo:"Il cristallo si stacca con uno schiocco umido. Valeva la fatica. Fedra annuisce.",lumite:40,png:{id:"fedra_cenci",rel:1},vai:"continua"},ko:{testo:"Il cristallo canta quando lo toccate. Una nota sola, dentro i denti.",eco:2,lumite:20,png:{id:"fedra_cenci",rel:1},vai:"continua"}},
  {t:"Bruciate il corpo con un cerino",ok:{testo:"Fedra urla. La lumite nel petto scoppietta e vola via in scintille verdi. «Poverino. Poverino. Poverina io».",eco:-1,lumite:-10,png:{id:"fedra_cenci",rel:-1},vai:"continua"}}]},
{id:"s0_fedra_ritorno",titolo:"Il carro dei morti",vis:"ossa",strati:[0,1],png:"fedra_cenci",req:{png:{id:"fedra_cenci",rel:1}},peso:2,
 testo:"Fedra vi chiama da un carro rovesciato. Ha una gamba incastrata. Accanto, tre morti legati, e un quarto vivo a metà che respira male. «Poverino. Poverina io. Tiratemi fuori».",
 scelte:[
  {t:"Liberatela dal carro",prova:{stat:"FOR",cd:12},ok:{testo:"La gamba esce piegata. Fedra non si lamenta. Vi lascia un cristallo grande come un pugno. «Poverini, voi».",lumite:50,xp:15,vai:"continua"},ko:{testo:"La leva scivola. Il carro vi schiaccia un piede. Fedra è libera, ma voi no, per un po'.",hp:-6,xp:15,vai:"continua"}},
  {t:"Finite il ferito per pietà",ok:{testo:"Un colpo secco. Smette di respirare male. Fedra annuisce. «Poverino. Quasi un favore».",eco:1,xp:10,png:{id:"fedra_cenci",rel:1},vai:"continua"}}]},
{id:"s0_dente_sangue",titolo:"Dente Rosso sul tetto",vis:"lama",strati:[0],png:"dente_rosso",peso:2,
 testo:"Dente Rosso sta accovacciato sul bordo della piattaforma, un coltello sporco in pugno. Sorride con tre denti. «Io non c'ero, capito? Ma voi ci siete. E avete una corda buona».",
 scelte:[
  {t:"Dategli la corda e il coltello",ok:{testo:"Lui annusa il filo. «Capito. Capito». Sale e sparisce. Dietro di lui, il silenzio ha il sapore di un debito.",lumite:-15,png:{id:"dente_rosso",rel:1},vai:"continua"}},
  {t:"Disarmatelo prima che parli",prova:{stat:"AGI",cd:12},ok:{testo:"Gli torcete il polso. Il coltello cade nel vuoto. Dente Rosso vi guarda con odio puro, e cade dietro.",xp:25,png:{id:"dente_rosso",rel:-1},vai:"continua"},ko:{testo:"Siete lenti. Il coltello vi apre una guancia. Dente Rosso ride, capito, capito.",hp:-5,png:{id:"dente_rosso",rel:-1},vai:"continua"}}]},
{id:"s0_dente_vendetta",titolo:"Il ladro di corde",vis:"corda",strati:[0],png:"dente_rosso",req:{png:{id:"dente_rosso",rel:-1}},peso:2,
 testo:"Una corda vi cala addosso, un nodo scorsoio. Dente Rosso sta sopra, su un'asse. «Capito? Capito che non ti dimentico? Io non c'ero, ma ora ci sono».",
 scelte:[
  {t:"Tagliate il nodo e saltate su",prova:{stat:"AGI",cd:12},ok:{testo:"Lo afferrate per la caviglia. Dente Rosso cade a testa in giù. Il verso che fa resta con voi.",xp:30,png:{id:"dente_rosso",rel:-1},vai:"continua"},ko:{testo:"Il nodo vi strozza un attimo. Quando vi liberate, Dente è già lontano. Vi resta il segno al collo.",hp:-7,vai:"continua"}},
  {t:"Lasciate che il nodo scivoli",ok:{testo:"Cedete la corda e il suo sorriso. Dente se ne va con tutto il vostro cordame.",lumite:-30,png:{id:"dente_rosso",rel:1},vai:"continua"}}]},
{id:"s0_zita_carrucola",titolo:"Mancia alla carrucola",vis:"lanterna",strati:[0],png:"zita_carrucola",peso:2,
 testo:"Zita Carrucola controlla un argano con una mano sola, l'altra tiene una lampada spenta. Le ali tremano. «Gira, gira. Una lampada, una sola. O la corda scende dolce come il latte, o come un sasso».",
 scelte:[
  {t:"Datele la vostra lanterna",ok:{testo:"Zita l'accarezza come un gattino. La carrucola scende liscia, silenziosa. Dietro di voi, il buio sembra più fitto.",lumite:-20,png:{id:"zita_carrucola",rel:1},vai:"continua"}},
  {t:"Minacciatela di tagliarle le ali",prova:{stat:"MEN",cd:11},ok:{testo:"Zita impallidisce. La corda fila senza intoppi. Nessuno vi saluta, mentre scendete.",xp:15,png:{id:"zita_carrucola",rel:-1},vai:"continua"},ko:{testo:"Zita molla il freno. Cadete dieci metri prima che la corda prenda.",hp:-6,png:{id:"zita_carrucola",rel:-1},vai:"continua"}}]},
{id:"s0_nanni_ferro",titolo:"Il mercenario ubriaco",vis:"lanterna",strati:[0,1],png:"nanni_ferro",peso:2,
 testo:"Nanni Ferro dorme contro un barile. Ha una spada lunga in grembo e la bocca aperta. Sul petto, un sacchetto di lumite. Qualcuno, dietro una colonna, sta aspettando che si svegli per derubarlo.",
 scelte:[
  {t:"Svegliatelo e avvertitelo",ok:{testo:"Nanni balza in piedi e vi abbraccia, rompendovi una costola. Il ladro scappa. «Paga e basta», dice, e vi allunga lumite.",hp:-3,lumite:15,xp:10,png:{id:"nanni_ferro",rel:1},vai:"continua"}},
  {t:"Prendete il sacchetto prima",prova:{stat:"AGI",cd:12},ok:{testo:"Le dita sono leggere. Il sacchetto è vostro. Nanni russa. Dietro la colonna, il ladro vi guarda e annuisce.",lumite:45,png:{id:"nanni_ferro",rel:-1},vai:"continua"},ko:{testo:"Nanni apre un occhio e vi spezza il naso. «Paga e basta», borbotta, e riprende a dormire.",hp:-5,png:{id:"nanni_ferro",rel:-1},vai:"continua"}}]},
{id:"s0_nanni_ingaggio",titolo:"Il capitano sotto il crollo",vis:"lanterna",strati:[0,1],png:"nanni_ferro",req:{png:{id:"nanni_ferro",rel:1}},peso:2,
 testo:"Nanni è sobrio e pallido. Ha davanti un cumulo di sassi e una mano che spunta. «Paga e basta. Lì sotto c'è il mio capitano. L'ho lasciato io. Aiutatemi a togliere».",
 scelte:[
  {t:"Scavate con lui, a mani nude",prova:{stat:"FOR",cd:12},ok:{testo:"Il capitano è vivo, per poco. Dice un nome e muore. Nanni piange come un ragazzo. Il nome è il vostro.",xp:30,eco:1,vai:"continua"},ko:{testo:"Il cumulo frana di nuovo. Vi rompe due costole. Nanni resta a scavare da solo.",hp:-8,xp:15,vai:"continua"}},
  {t:"Dite di lasciarlo dov'è",ok:{testo:"Nanni si alza. Vi guarda. Poi sputa a terra e se ne va, e non ha più nulla da dire.",eco:1,png:{id:"nanni_ferro",rel:-1},vai:"continua"}}]},
{id:"s0_sora_te",titolo:"Il tè di Sora Pina",vis:"fuoco",strati:[0],png:"sora_pina",peso:2,
 testo:"Sora Pina ha montato un fuoco e una teiera su una piattaforma di cuoio. Il vapore sa di cera e di terra. «Bevi, tesoro. Giù non c'è niente di caldo». La tazza trema un po' sulla tavola.",
 scelte:[
  {t:"Bevete il tè fino in fondo",prova:{stat:"MEN",cd:11},ok:{testo:"Il tè ha un sapore di casa e di sale. Sognate lo Squarcio per un attimo, poi tutto passa.",hp:8,png:{id:"sora_pina",rel:1},vai:"continua"},ko:{testo:"Le tazze vi parlano. Al risveglio avete la bocca che sa di cenere e un nome non vostro in testa.",hp:4,eco:2,png:{id:"sora_pina",rel:1},vai:"continua"}},
  {t:"Rifiutate e versate il tè a terra",ok:{testo:"Sora Pina non si offende. «Tesoro, ti serviva». Il tè sfrigola sulla pietra e lascia una macchia verde.",lumite:-10,png:{id:"sora_pina",rel:-1},vai:"continua"}}]},
{id:"s0_dario_foglio",titolo:"Il foglio dei nomi",vis:"lettera",strati:[0,1],png:"dario_occhio",peso:2,
 testo:"Dario Occhio vi ferma con due dita sul braccio. Guarda altrove. Con l'altra mano vi mostra un foglio con quattro nomi, uno è il vostro. «Un nome è un nome, signor Mestiere. Posso cancellarlo, o venderlo».",
 scelte:[
  {t:"Pagate perché lo cancelli",ok:{testo:"Dario passa un dito sulla riga. Il nome resta, ma è più chiaro. «Per ora è cancellato, signor Mestiere».",lumite:-50,png:{id:"dario_occhio",rel:1},vai:"continua"}},
  {t:"Minacciatelo col pugnale",prova:{stat:"AGI",cd:12},ok:{testo:"Dario alza le mani. «Io non uccido». Strappa il foglio da solo. Ma tra i frammenti, un secondo foglio, più nuovo.",xp:20,eco:1,png:{id:"dario_occhio",rel:-1},vai:"continua"},ko:{testo:"Dario si sposta di lato e vi lascia un taglio sulla coscia. «Un nome è un nome. Anche il mio».",hp:-5,png:{id:"dario_occhio",rel:-1},vai:"continua"}}]},
{id:"s0_mino_ali",titolo:"Le ali di Mino",vis:"lanterna",strati:[0,1],png:"mino_ali",peso:2,
 testo:"Mino Ali Bruciate è appeso a un gancio con le ali come stracci di carta nera. Respira a scatti. Davanti a lui, una lampada accesa, dall'altra parte del vuoto. «Scusi. Scusi, se la prendo... posso volare ancora?»",
 scelte:[
  {t:"Portategli la lampada",prova:{stat:"AGI",cd:12},ok:{testo:"La lampada attraversa il vuoto, tra le sue mani. Le ali fumano un attimo. Poi Mino ride come un bambino.",xp:25,png:{id:"mino_ali",rel:1},vai:"continua"},ko:{testo:"Scivolate sul bordo. Salvate la lampada, non il ginocchio. Mino aspetta, scusandosi.",hp:-5,png:{id:"mino_ali",rel:1},vai:"continua"}},
  {t:"Spegnete la lampada, fa male",ok:{testo:"Il buio gli cala addosso. Mino chiede scusa a tutti e smette di respirare a scatti. Non smette di respirare.",eco:1,png:{id:"mino_ali",rel:-1},vai:"continua"}}]},
{id:"s0_berta_quota",titolo:"La quota di Berta",vis:"lumite",strati:[0,1],png:"berta_tenaglia",peso:2,
 testo:"Berta Tenaglia sta davanti a una galleria con un fischietto. Dentro, sei picconi battono. «Lavorare, lavorare. La quota è completa. Voglio sigillarla». Uno dei sei picconi si ferma. Una voce chiede aiuto.",
 scelte:[
  {t:"Fermate Berta con la forza",prova:{stat:"FOR",cd:12},ok:{testo:"Berta cade all'indietro, imprecando. I sei escono. Uno vi stringe la mano con la sua, sporca di roccia.",xp:30,png:{id:"berta_tenaglia",rel:-1},vai:"continua"},ko:{testo:"Berta vi scaraventa contro il muro. La galleria si chiude. Sei picconi, poi cinque. Poi nulla.",hp:-8,eco:1,png:{id:"berta_tenaglia",rel:-1},vai:"continua"}},
  {t:"Lasciatela sigillare e prendete la mancia",ok:{testo:"Berta vi allunga un sacchetto. «Lavorare, lavorare». I picconi smettono uno a uno. Contate fino a sei.",lumite:50,eco:1,png:{id:"berta_tenaglia",rel:1},vai:"continua"}}]},
{id:"s0_ratti_cadavere",titolo:"Dopo il Taglio",vis:"ossa",strati:[0],peso:2,
 testo:"Un condannato è atterrato sulla roccia a venti metri sotto il bordo. Vivo, la gamba piegata. Intorno a lui, i ratti di cava aspettano. Ha ancora la corda spezzata al collo.",
 scelte:[
  {t:"Scendete a trascinarlo via",prova:{stat:"AGI",cd:12},ok:{testo:"Lo caricate in spalla mentre i ratti scattano. Vi dice un nome che non è il suo e poi sviene.",xp:30,vai:"continua"},ko:{testo:"I ratti sono più veloci. Vi ritrovate a combattere con un moribondo sulle spalle.",hp:-4,mostro:"ratto",vai:"continua"}},
  {t:"Scendete a rubargli la lumite",ok:{testo:"Ha una scheggia nel colletto. La prendete. Vi guarda mentre lo fate. Non dice niente.",lumite:25,eco:1,vai:"continua"}}]},
/* ===== STRATO 1 — Foresta Capovolta ===== */
{id:"s1_brenno_mappa",titolo:"La mappa col sangue",vis:"mappa",strati:[1],png:"brenno_radice",peso:2,
 testo:"Brenno Radice è seduto a testa in giù su un ramo, con una gamba spezzata e una pergamena sotto il braccio. Il bordo è nero di sangue secco. «Misura prima. Poi passi. Ho misurato male». Vi allunga la mappa con due dita.",
 scelte:[
  {t:"Prendete la mappa e andate",ok:{testo:"La pergamena è calda. La gola nord è tracciata in rosso. Brenno non vi chiede di restare, ma non smette di guardarvi andare.",xp:25,eco:1,png:{id:"brenno_radice",rel:-1},vai:"continua"}},
  {t:"Steccategli la gamba e portatelo",prova:{stat:"FOR",cd:12},ok:{testo:"Brenno è pesante come un masso. Arrivate a un tratto sicuro. Vi lascia la mappa, senza dire niente, e solo dopo vi dice grazie.",xp:35,png:{id:"brenno_radice",rel:1},oggetto:"bende",vai:"continua"},ko:{testo:"Il ramo cede. Cadete in due su una radice. Brenno non si lamenta. Voi sì.",hp:-7,png:{id:"brenno_radice",rel:1},vai:"continua"}}]},
{id:"s1_lisa_taglia",titolo:"Niente di personale",vis:"lama",strati:[1,2],png:"lisa_ragno",peso:2,
 testo:"Lisa Ragno è seduta su un tronco, affila un coltello sottile. Davanti ha un cappuccio sporco di terra. Dentro, una testa di Grigio con gli occhi aperti. «Niente di personale. Il vostro amico Alvise vale di più».",
 scelte:[
  {t:"Offritele il doppio per lasciar stare",ok:{testo:"Lisa pesa la borsa con la mano. «Niente di personale». Rimette il coltello nel fodero e non si volta.",lumite:-60,png:{id:"lisa_ragno",rel:1},vai:"continua"}},
  {t:"Colpitela prima che si alzi",prova:{stat:"AGI",cd:13},ok:{testo:"Siete più veloci. Lisa cade seduta, con una smorfia di sorpresa vera. «Nemmeno questo è personale», dice.",xp:30,png:{id:"lisa_ragno",rel:-1},vai:"continua"},ko:{testo:"Lisa vi taglia la mano con un movimento solo. Ride, senza cattiveria.",hp:-7,png:{id:"lisa_ragno",rel:-1},vai:"continua"}}]},
{id:"s1_lisa_agguato",titolo:"Lisa torna",vis:"lama",strati:[1,2],png:"lisa_ragno",req:{png:{id:"lisa_ragno",rel:-1}},peso:2,
 testo:"Un coltello vi sfiora l'orecchio e si pianta in un tronco. Lisa Ragno scende da un ramo senza rumore. Ha la mano fasciata. «Niente di personale. Ma adesso lo è, un po'».",
 scelte:[
  {t:"Affrontatela di fronte",ok:{testo:"Lisa è ferita ma non ferma. Il duello è breve e sporco.",xp:15,png:{id:"lisa_ragno",rel:-1},mostro:"caso",vai:"continua"}},
  {t:"Offritele il nome del mandante",prova:{stat:"MEN",cd:13},ok:{testo:"Lisa si ferma. «Questo lo so già. Ma nessuno me lo aveva mai detto in faccia». Scompare, senza colpire.",xp:35,eco:1,png:{id:"lisa_ragno",rel:1},vai:"continua"},ko:{testo:"Lisa ride. «Mi prendete in giro». Un coltello vi sfiora lo stomaco. Poi se ne va.",hp:-6,vai:"continua"}}]},
{id:"s1_ottone_nome",titolo:"Il nome di una moglie",vis:"volto",strati:[1],png:"ottone_mezzomuso",peso:2,
 testo:"Un uomo in ginocchio tra le radici raschia la pietra. Metà faccia è liscia come cera. Parla con una voce e ne sentite sotto un'altra. «Aspetta, aspetta. Il nome. Un nome da fiore. Aiutatemi».",
 scelte:[
  {t:"Provate a ricordarglielo",prova:{stat:"MEN",cd:12},ok:{testo:"«Viola». Dite così, a caso. Ottone piange con un occhio solo. «Viola. Viola. Grazie». Poi se ne va, svelto.",xp:30,png:{id:"ottone_mezzomuso",rel:1},vai:"continua"},ko:{testo:"Dite un nome sbagliato. Ottone urla con tre voci. Prima di fuggire, vi morde la mano.",hp:-6,eco:1,png:{id:"ottone_mezzomuso",rel:-1},vai:"continua"}},
  {t:"Colpitelo prima che muti",ok:{testo:"Il colpo è pulito. Il corpo cede come un sacco. Dalla bocca, tre voci dicono tre nomi. Nessuno è Viola.",xp:15,eco:1,png:{id:"ottone_mezzomuso",rel:-1},vai:"continua"}}]},
{id:"s1_ottone_dono",titolo:"Il fiore di Ottone",vis:"volto",strati:[1],png:"ottone_mezzomuso",req:{png:{id:"ottone_mezzomuso",rel:1}},peso:2,
 testo:"Ottone Mezzomuso vi aspetta in una radura. Ha le mani piene di terra. Davanti a lui, un tumulo con un fiore secco. «Aspetta, aspetta. Lei è qui. L'ho ricordata. Per voi, un favore. Un po' di me».",
 scelte:[
  {t:"Accettate un po' della sua voce",ok:{testo:"Una delle tre voci passa in voi. Per un'ora sapete dove sono i mostri. Poi vi sentite sporchi.",eco:2,xp:30,png:{id:"ottone_mezzomuso",rel:1},vai:"continua"}},
  {t:"Dite che basta così",ok:{testo:"Ottone annuisce, lento. «Aspetta. Tornerò quando potrò». Il fiore sul tumulo si apre a metà.",lumite:-10,xp:20,png:{id:"ottone_mezzomuso",rel:1},vai:"continua"}}]},
{id:"s1_pia_funghi",titolo:"Dolce dolce",vis:"radici",strati:[1],png:"pia_foglia",peso:2,
 testo:"Pia Foglia raccoglie funghi in un cestino sporco. Dalla bocca le esce una nota bassa, continua. Alza un fungo viola verso di voi. «Dolce dolce. Fa sentire chi non c'è più. Un morso solo».",
 scelte:[
  {t:"Mordete il fungo",prova:{stat:"MEN",cd:12},ok:{testo:"Una voce sconosciuta vi dice dove scavare. Trovate un deposito. Sulla bocca, il sapore di un nome.",lumite:45,eco:1,png:{id:"pia_foglia",rel:1},vai:"continua"},ko:{testo:"Vedete vostra madre. Vi dice cose. Ora non vi lascia dormire.",eco:2,hp:-3,png:{id:"pia_foglia",rel:1},vai:"continua"}},
  {t:"Rovesciatele il cestino",ok:{testo:"I funghi rotolano. Pia ride a scatti e ne raccoglie uno a uno, senza ascoltarvi. Le dita le tremano.",lumite:-15,png:{id:"pia_foglia",rel:-1},vai:"continua"}}]},
{id:"s1_tomaso_pelle",titolo:"La bottega di Tomaso",vis:"volto",strati:[1,2],png:"tomaso_pelle",peso:2,
 testo:"Tomaso Pelle ha steso tre pelli intere ad asciugare tra due rami. Sono gonfie d'aria, sembrano dormire. Uno ha un anello al dito. «Con garbo, con garbo. Quello lì era vostro amico, credo».",
 scelte:[
  {t:"Comprate la pelle dell'amico",ok:{testo:"Tomaso la piega con cura. L'anello vi resta in mano. Dentro, un'incisione: un nome e una data di ieri.",lumite:-40,eco:1,png:{id:"tomaso_pelle",rel:1},vai:"continua"}},
  {t:"Costringetelo a bruciarle",prova:{stat:"FOR",cd:12},ok:{testo:"Le pelli bruciano con un odore dolce. Tomaso non si oppone. Guarda il fuoco come si guarda un lutto.",xp:25,png:{id:"tomaso_pelle",rel:-1},vai:"continua"},ko:{testo:"Tomaso sa dove tagliare. Vi apre l'avambraccio con grazia. «Con garbo, vi dicevo».",hp:-7,png:{id:"tomaso_pelle",rel:-1},vai:"continua"}}]},
{id:"s1_cenno_lettera",titolo:"Cenno e la lettera",vis:"lettera",strati:[1,2],png:"cenno_grigio",peso:2,
 testo:"Cenno, un Grigio sporco di sangue e muschio, vi aspetta dietro un tronco. Stringe una lettera con il sigillo spezzato. «Siamo vivi, per ora. Questa la vendo. Il prezzo è un posto sicuro. Al fuoco, con voi».",
 scelte:[
  {t:"Accoglietelo e prendete la lettera",ok:{testo:"La lettera è di Adelasia Cassone, scritta in un bel corsivo. «Eliminate i testimoni». Cenno dorme vicino al fuoco, per la prima volta in giorni.",xp:35,eco:1,png:{id:"cenno_grigio",rel:1},vai:"continua"}},
  {t:"Prendete la lettera, cacciatelo",prova:{stat:"FOR",cd:12},ok:{testo:"Cenno si arrende senza lottare. Vi guarda, mentre leggete. «Per ora, almeno, ora sapete».",xp:25,png:{id:"cenno_grigio",rel:-1},vai:"continua"},ko:{testo:"Cenno è più svelto. Vi lascia un morso sul polso e scappa con la lettera.",hp:-5,png:{id:"cenno_grigio",rel:-1},vai:"continua"}}]},
{id:"s1_cenno_ritorno",titolo:"Il disertore",vis:"lettera",strati:[1,2],png:"cenno_grigio",req:{png:{id:"cenno_grigio",rel:1}},peso:2,
 testo:"Cenno vi chiama dall'ombra di un tronco, trafelato. Dietro di lui, a cento passi, la lanterna di Alvise ondeggia. «Ci cercano. Ho la mappa dei suoi. Datemi un'ora di vantaggio, o vendetemi».",
 scelte:[
  {t:"Fermate gli inseguitori",prova:{stat:"AGI",cd:13},ok:{testo:"Tendete un filo tra due tronchi. Due grigi cadono. Alvise fischia, richiama i suoi. Cenno vi lascia la mappa.",xp:35,vai:"continua"},ko:{testo:"Il filo si spezza. Una freccia vi trapassa il polpaccio.",hp:-7,xp:15,vai:"continua"}},
  {t:"Consegnatelo a Alvise per un favore",ok:{testo:"Alvise vi paga con una mappa buona. Cenno vi guarda mentre lo legano. Ha una lacrima sola.",lumite:35,eco:2,png:{id:"cenno_grigio",rel:-1},vai:"continua"}}]},
{id:"s1_ivo_mappe",titolo:"Il baratto di Alvise",vis:"mappa",strati:[1,2,3],png:"ivo",peso:2,
 testo:"Alvise Mezzaluce atterra davanti a voi con un battito d'ali di polvere. Ha una mappa arrotolata e un sorriso. «Che puntualità, per la gloria. Vi propongo uno scambio. La mia strada per la vostra, senza trucchi».",
 scelte:[
  {t:"Scambiate le mappe davvero",ok:{testo:"Alvise copia in fretta. La sua mappa è onesta, o quasi. «Per la gloria, siete bravi». Le sue ali tremano un po'.",lumite:-20,xp:20,png:{id:"ivo",rel:1},vai:"continua"}},
  {t:"Gli date una mappa falsa",prova:{stat:"MEN",cd:13},ok:{testo:"Alvise ci casca. Ve ne andate con la sua, vera, e con un nodo sullo stomaco.",xp:30,eco:1,png:{id:"ivo",rel:-1},vai:"continua"},ko:{testo:"Alvise capisce a metà. Le ali sbattono. Vi vendica con un sasso in pieno viso.",hp:-6,png:{id:"ivo",rel:-1},vai:"continua"}}]},
{id:"s1_scimmie_festa",titolo:"Scimmie nel soffitto",vis:"radici",strati:[1],peso:2,
 testo:"Da un ramo pende un corpo in tunica, sgozzato da poco, i piedi ancora mossi da tic. Sopra, tre scimmie-radice mangiano in silenzio e vi fissano senza smettere. Una tiene in mano un sacchetto di lumite.",
 scelte:[
  {t:"Rubate il sacchetto dal ramo",prova:{stat:"AGI",cd:12},ok:{testo:"Il sacchetto cade tra le vostre dita. Le scimmie non si muovono. Ma contano ogni vostro passo.",lumite:40,vai:"continua"},ko:{testo:"La scimmia più grossa scende a testa in giù e vi graffia il volto.",hp:-4,mostro:"scimmia",vai:"continua"}},
  {t:"Allontanatevi in silenzio",ok:{testo:"Vi seguono con gli occhi. Una scimmia lascia cadere un osso ai vostri piedi. Un invito, o una minaccia.",eco:1,vai:"continua"}}]},
{id:"s1_madre_radici_vene",titolo:"Radici nella gola",vis:"radici",strati:[1],peso:2,
 testo:"Un esploratore giace con la bocca spalancata. Dalla gola gli spuntano radici sottili, bianche. Respira ancora. Con gli occhi vi supplica. Ha il cinturone pieno di lumite e un coltello nella mano libera.",
 scelte:[
  {t:"Strappate le radici piano",prova:{stat:"MEN",cd:13},ok:{testo:"Le radici escono una a una con un suono umido. L'uomo vomita sangue e vi bacia la mano. Vi lascia il cinturone.",lumite:45,xp:25,vai:"continua"},ko:{testo:"Le radici si contraggono. Una vi entra sotto l'unghia. L'uomo muore con gli occhi aperti.",hp:-5,eco:1,xp:10,vai:"continua"}},
  {t:"Gli date il colpo di grazia",ok:{testo:"Gli occhi si chiudono. Dalla bocca esce un respiro quasi gentile. Il cinturone è vostro.",lumite:30,eco:1,vai:"continua"}}]},
/* ===== STRATO 2 — Cattedrale delle Ossa ===== */
{id:"s2_fra_verso",titolo:"Il verso incompleto",vis:"campana",strati:[2],png:"fra_cinerio",peso:2,
 testo:"Fra Cinerio predica a un cerchio di Coristi vuoti. Le tuniche si muovono col suo ritmo. Ha la lingua cucita di traverso. «Il verso dice: chi canta non cade. Il verso dice poi altro. Cantate con me».",
 scelte:[
  {t:"Cantate con lui il primo verso",prova:{stat:"MEN",cd:13},ok:{testo:"La voce vi esce da sola, profonda. I Coristi tacciono. Fra Cinerio piange e vi benedice con tre dita tagliate.",xp:30,eco:1,png:{id:"fra_cinerio",rel:1},vai:"continua"},ko:{testo:"Le parole sono quelle sbagliate. Vi escono dalla bocca come sangue. I Coristi si voltano.",hp:-5,eco:2,png:{id:"fra_cinerio",rel:-1},vai:"continua"}},
  {t:"Gli strappate il libro dei versi",prova:{stat:"AGI",cd:13},ok:{testo:"Fra Cinerio grida con la bocca dei Coristi. Nel libro, una pagina con il vostro nome scritto a penna fresca.",xp:30,eco:1,png:{id:"fra_cinerio",rel:-1},vai:"continua"},ko:{testo:"Il libro vi cade addosso con le sue mani. Vi taglia la guancia con una pagina.",hp:-4,png:{id:"fra_cinerio",rel:-1},vai:"continua"}}]},
{id:"s2_fra_coristi",titolo:"I fedeli di Fra Cinerio",vis:"coro",strati:[2],png:"fra_cinerio",req:{png:{id:"fra_cinerio",rel:-1}},peso:2,
 testo:"Fra Cinerio ha richiamato i Coristi. Sono una dozzina, in cerchio, le tuniche vuote che si alzano con un solo respiro. Lui sta in mezzo e parla con tutte le bocche: «Il verso dice: chi non canta, cada».",
 scelte:[
  {t:"Rompete il cerchio a colpi",ok:{testo:"I Coristi cadono uno a uno. Il canto non smette. Cambia soltanto di tono.",xp:15,mostro:"corista",vai:"continua"}},
  {t:"Cantate il suo verso al contrario",prova:{stat:"MEN",cd:14},ok:{testo:"Il coro si sfalda in una nota storta. Fra Cinerio cade in ginocchio e ride. «Il verso dice: finalmente».",xp:35,eco:2,png:{id:"fra_cinerio",rel:1},vai:"continua"},ko:{testo:"Il verso al contrario vi taglia la lingua dentro. Sputate sangue per mezz'ora.",hp:-6,eco:2,vai:"continua"}}]},
{id:"s2_marta_corpo",titolo:"Uno in meno",vis:"corda",strati:[2,3],png:"marta_ossa",peso:2,
 testo:"Marta Ossa ha legato un corpo alla corda con tre nodi. Non è ancora freddo. Ha la bocca piena di cristallo verde. Marta vi guarda. «Uno in meno. Aiutatemi a portarlo su o aiutatemi a lasciarlo giù».",
 scelte:[
  {t:"Aiutate a portarlo su",prova:{stat:"FOR",cd:13},ok:{testo:"Il corpo pesa come un bue. Marta fa una tacca sulla corda. «Uno in meno». Vi regala una corda benedetta.",xp:30,oggetto:"corda_benedetta",png:{id:"marta_ossa",rel:1},vai:"continua"},ko:{testo:"La corda scivola. Il corpo vi cade addosso. Rotolate in due sul pavimento di ossa.",hp:-6,png:{id:"marta_ossa",rel:1},vai:"continua"}},
  {t:"Staccate il cristallo dalla bocca",ok:{testo:"Il cristallo viene via con denti e lingua. Marta non dice niente. Annota qualcosa sulla corda.",lumite:55,eco:1,png:{id:"marta_ossa",rel:-1},vai:"continua"}}]},
{id:"s2_marta_corda",titolo:"La corda di Marta",vis:"corda",strati:[2,3],png:"marta_ossa",req:{png:{id:"marta_ossa",rel:1}},peso:2,
 testo:"Marta vi ferma sul bordo di un pozzo di ossa. Ha una corda annodata, con ventidue tacche. «Uno in meno. Ne ho una libera. Se cadete, io tiro. Se tirate, io vengo». Lo dice senza girarsi.",
 scelte:[
  {t:"Legatevi alla sua corda",ok:{testo:"La corda stringe sul fianco. Marta annuisce. Nessuno dei due parla più. Il pozzo è lungo.",xp:25,hp:4,eco:-1,lumite:-15,png:{id:"marta_ossa",rel:1},vai:"continua"}},
  {t:"Rifiutate e scendete da soli",prova:{stat:"AGI",cd:13},ok:{testo:"Scendete di roccia in roccia. Marta vi guarda andare. «Uno in meno», dice piano. Forse a voi.",xp:35,vai:"continua"},ko:{testo:"Una presa cede. Vi salvate un braccio, ma la caduta dura troppo.",hp:-8,vai:"continua"}}]},
{id:"s2_osvaldo_shh",titolo:"Shhh",vis:"occhio",strati:[2,3],png:"osvaldo_coro",peso:2,
 testo:"Un uomo canticchia a mezza voce appoggiato a una colonna. Ha la bocca piena di una seconda lingua, che si muove da sola. «Shhh. Sentite? No? Beati. Me la fate tacere, per favore? Solo un'ora».",
 scelte:[
  {t:"Tappategli la bocca con uno straccio",prova:{stat:"FOR",cd:13},ok:{testo:"La seconda lingua si divincola nello straccio. Osvaldo sospira. «Shhh. Grazie». Vi indica una nicchia con un cristallo.",lumite:40,png:{id:"osvaldo_coro",rel:1},vai:"continua"},ko:{testo:"La seconda lingua vi morde il dito fino all'osso. Osvaldo non smette di chiedere scusa.",hp:-5,png:{id:"osvaldo_coro",rel:1},vai:"continua"}},
  {t:"Ascoltate cosa dice la voce",prova:{stat:"MEN",cd:14},ok:{testo:"La seconda lingua dice dove sono i vivi. Tre nomi, uno è il vostro. Osvaldo piange. «Shhh. Scusate».",xp:35,eco:2,png:{id:"osvaldo_coro",rel:-1},vai:"continua"},ko:{testo:"La voce vi parla con quella di vostro padre. Rimane in testa tutto il giorno.",eco:3,png:{id:"osvaldo_coro",rel:-1},vai:"continua"}}]},
{id:"s2_sibilla_decifra",titolo:"Tre voci, un'ombrita",vis:"occhio",strati:[2,3],png:"sibilla_tre_voci",peso:2,
 testo:"Sibilla Tre Voci è accovacciata con l'orecchio su una lastra. Disegna con il carbone su una pietra: lettere che si ritraggono. «Dice il coro. No, dico io. Posso tradurre. Ma costa un nome».",
 scelte:[
  {t:"Datele un nome vero",ok:{testo:"Dite il nome di un amico morto. Sibilla lo scrive e lo cancella. «Dice il coro: grazie». La lastra vi mostra una via.",xp:30,eco:1,png:{id:"sibilla_tre_voci",rel:1},vai:"continua"}},
  {t:"Datele un nome falso",prova:{stat:"MEN",cd:14},ok:{testo:"Sibilla annusa il nome e lo accetta. La traduzione che vi dà è parziale, ma buona.",xp:25,lumite:20,png:{id:"sibilla_tre_voci",rel:-1},vai:"continua"},ko:{testo:"Sibilla sente la bugia. «Dice il coro: mentitore». La lastra vi vibra sotto i piedi. Vi sbalza a terra.",hp:-5,eco:1,png:{id:"sibilla_tre_voci",rel:-1},vai:"continua"}}]},
{id:"s2_dorino_cortese",titolo:"Ci tenevo",vis:"lama",strati:[2,3],png:"dorino_lama",peso:2,
 testo:"Dorino Lama sta in cima a una colonna di ossa, con le ali ripiegate e un coltello sottile. Vi guarda senza fretta. «Ci tenevo a conoscervi. Il prezzo è stato buono. Scegliete come finire».",
 scelte:[
  {t:"Trattate un prezzo più alto",prova:{stat:"MEN",cd:14},ok:{testo:"Dorino sospira. «Ci tenevo a un contratto pulito». Accetta, e vi regala un'ora di vantaggio e un nome falso.",xp:30,lumite:-30,png:{id:"dorino_lama",rel:1},vai:"continua"},ko:{testo:"Dorino sorride. Il coltello vi lascia un taglio netto alla clavicola. «Ci tenevo, ci tenevo».",hp:-7,png:{id:"dorino_lama",rel:-1},vai:"continua"}},
  {t:"Salite a combatterlo",prova:{stat:"AGI",cd:14},ok:{testo:"Gli saltate addosso. Cade, vi guarda con sincera curiosità. «Ci tenevo a questo, sapete».",xp:40,png:{id:"dorino_lama",rel:-1},vai:"continua"},ko:{testo:"Dorino vi spinge giù. Cadete sulle ossa. Lui scende con garbo e vi finisce con un solo colpo al fianco.",hp:-9,png:{id:"dorino_lama",rel:-1},vai:"continua"}}]},
{id:"s2_bice_volti",titolo:"Un punto e via",vis:"volto",strati:[2],png:"bice_filo",peso:2,
 testo:"Bice Filo lavora a un tavolo di ossa con un ago e un filo di tendine. Davanti, una faccia tagliata di fresco, appena lavata. Ha gli occhi chiusi e la bocca che sorride. «Un punto e via. Vi serve un volto nuovo?»",
 scelte:[
  {t:"Comprate un volto per un'amica",ok:{testo:"Bice lo avvolge in una foglia. Ha il peso di una mano. Quando lo prendete, il volto si muove nel panno.",lumite:-45,eco:1,xp:15,png:{id:"bice_filo",rel:1},vai:"continua"}},
  {t:"Strappatele l'ago e la faccia",prova:{stat:"FOR",cd:13},ok:{testo:"Bice ride e piange insieme. Dietro di lei, tre volti appesi aprono gli occhi e vi guardano. Poi si richiudono.",xp:30,eco:1,png:{id:"bice_filo",rel:-1},vai:"continua"},ko:{testo:"L'ago vi si pianta nel dorso della mano e Bice tira. Il filo non è un filo normale.",hp:-6,png:{id:"bice_filo",rel:-1},vai:"continua"}}]},
{id:"s2_rina_squadra",titolo:"Tum, tum",vis:"coro",strati:[2,3],png:"rina_pietra",peso:2,
 testo:"Rina Pietra picchia due volte il pugno sul petto. Da un cortile vuoto si sentono sette voci, cantate in fila, con i nomi della sua squadra. «Ho lasciato io. Ora sono lì. Aiutatemi a spezzarli».",
 scelte:[
  {t:"Combattete accanto a lei",ok:{testo:"Rina combatte piangendo senza fiato. Tum, tum. Dopo, tace per ore.",xp:25,png:{id:"rina_pietra",rel:1},mostro:"corista",vai:"continua"}},
  {t:"Dite che sono già perduti",prova:{stat:"MEN",cd:13},ok:{testo:"Rina vi guarda. Poi annuisce, lenta. «Tum, tum. Forse. Andiamo». Vi fa strada fino a un deposito.",xp:30,lumite:30,eco:1,png:{id:"rina_pietra",rel:-1},vai:"continua"},ko:{testo:"Rina vi colpisce al petto con il pugno di pietra. Un colpo solo. Tum.",hp:-8,png:{id:"rina_pietra",rel:-1},vai:"continua"}}]},
{id:"s2_maren_indovinello",titolo:"Zanetta e il filo",vis:"torre",strati:[1,2],png:"maren",peso:2,
 testo:"Zanetta Spluga è seduta su un ramo a testa in giù. Con un dito traccia una mappa sulla corteccia. È stanca, e parla per indovinelli. «Quello che cade verso l'alto torna sempre. Indovina chi. Rispondi giusto e ti do una via».",
 scelte:[
  {t:"Rispondete: «Chi ha perso la corda»",prova:{stat:"MEN",cd:13},ok:{testo:"Zanetta sorride con la bocca. «Quasi. Ma abbastanza». Vi traccia una via sicura sulla corteccia.",xp:35,png:{id:"maren",rel:1},vai:"continua"},ko:{testo:"«No», dice Zanetta. «Sbagliato». Un'ombra vi passa sugli occhi. Per un attimo siete ciechi.",hp:-3,eco:2,png:{id:"maren",rel:-1},vai:"continua"}},
  {t:"Chiedetele di non parlare per enigmi",ok:{testo:"Zanetta tace a lungo. Poi, piano: «Mi costa molto». Vi dà una via vera. Ha le mani che tremano.",xp:20,lumite:-20,eco:1,png:{id:"maren",rel:1},vai:"continua"}}]},
{id:"s2_ossario_baratto",titolo:"Il baratto dell'ossario",vis:"ossa",strati:[2],peso:2,
 testo:"Un ossario strisciante si ferma davanti a voi. Non attacca. Dentro, tra le costole, brilla un frammento di lumite grande come una mela. L'ammasso si china. Offre. Vuole un pezzo di voi in cambio.",
 scelte:[
  {t:"Offritegli una ciocca di capelli",ok:{testo:"L'ossario prende i capelli e li avvolge in una costola. Rilascia il frammento. Il peso che sentite sulla testa dura giorni.",lumite:60,eco:1,vai:"continua"}},
  {t:"Offritegli un dito spezzato",prova:{stat:"FOR",cd:13},ok:{testo:"Dolore netto, poi un freddo dolce. L'ossario si ritira con il dito. Il frammento è vostro.",lumite:80,hp:-6,vai:"continua"},ko:{testo:"L'ossario non si accontenta. Si avventa su di voi, tutto d'un colpo.",hp:-4,mostro:"ossario",vai:"continua"}}]},
{id:"s2_tessitore_baratto",titolo:"Il baratto del Tessitore",vis:"volto",strati:[2],peso:2,
 testo:"Il Tessitore di Volti vi aspetta con tre facce cucite sulla sua. Una è la vostra, quasi. Tiene in mano un cristallo e vi parla con la voce di vostra madre. «Un favore. Un dito. Solo un dito».",
 scelte:[
  {t:"Dategli un dito del piede",ok:{testo:"Il Tessitore si china con garbo. Un colpo preciso, poi il cristallo vi cade in grembo. Il dolore arriva dopo, in ritardo.",lumite:70,hp:-7,eco:1,vai:"continua"}},
  {t:"Rifiutate e sfoderate",ok:{testo:"Il Tessitore sospira con la voce di vostra madre. «Peccato». Si getta addosso a voi.",xp:20,mostro:"tessitore",vai:"continua"}}]},
{id:"s2_coristi_nomi",titolo:"I nomi cantati",vis:"coro",strati:[2,3],peso:2,
 testo:"Il coro canta in una navata vuota. Riconoscete il vostro nome, poi quello di vostro fratello, poi di gente morta. Una voce nuova canta: «Restate. Qui nessuno è solo. Restate a sentirci».",
 scelte:[
  {t:"Restate ad ascoltare",prova:{stat:"MEN",cd:14},ok:{testo:"Vi sedete. Il canto vi scalda e vi svuota. Quando vi alzate, sapete cose che non vi riguardano.",xp:40,eco:2,vai:"continua"},ko:{testo:"Quando vi riscuotete, avete le labbra spaccate e il canto in bocca. Non si spegne per ore.",hp:-4,eco:3,vai:"continua"}},
  {t:"Fuggite tappandovi le orecchie",ok:{testo:"Il canto si fa dolce, poi triste. Vi segue per due sale. Poi si ferma. Per sempre, forse.",hp:-3,xp:15,vai:"continua"}}]},
{id:"s2_lumite_ossa",titolo:"Pozzo di vertebre",vis:"lumite",strati:[2],peso:2,
 testo:"Un pozzo di vertebre di animali giganti. Tra le ossa, sacche di lumite che pulsano a tempo con il vostro cuore. Più scendete, più le sacche sono grandi. In fondo, un corpo umano le abbraccia.",
 scelte:[
  {t:"Scendete a raccogliere tutto",prova:{stat:"AGI",cd:13},ok:{testo:"Raccogliete sacche piene. Il corpo in fondo ha il volto di un compagno. Non lo riconoscete. Lui sì.",lumite:75,eco:2,vai:"continua"},ko:{testo:"Una vertebra cede. Cadete sul corpo. Si muove sotto di voi, lento.",hp:-6,lumite:30,eco:1,vai:"continua"}},
  {t:"Prendetene una sola",ok:{testo:"Una sacca, calda come un cuore. La lumite dentro canta piano. Non la dimenticherete.",lumite:30,eco:1,xp:10,vai:"continua"}}]},
{id:"s2_ivo_notte",titolo:"Un fuoco per due gilde",vis:"fuoco",strati:[2,3],png:"ivo",req:{png:{id:"ivo",rel:1}},peso:2,
 testo:"Alvise ha acceso un fuoco di ossa in una nicchia. Un solo bicchiere, e tre Grigi che dormono. «Per la gloria, sedetevi. Mi serve parlare con qualcuno che non mi paghi». Vi porge la fiasca. Il liquore sa di cenere.",
 scelte:[
  {t:"Sedete e bevete con lui",ok:{testo:"Parlate poco. Alvise dice i nomi dei suoi morti, tutti. Poi dorme. Voi no. Il fuoco ha il rumore di una voce.",hp:6,eco:1,xp:25,png:{id:"ivo",rel:1},vai:"continua"}},
  {t:"Prendete la sua mappa mentre dorme",prova:{stat:"AGI",cd:13},ok:{testo:"Alvise russa piano. La mappa è vostra, e lo sguardo dei Grigi dormienti non si muove.",xp:35,lumite:30,eco:1,png:{id:"ivo",rel:-1},vai:"continua"},ko:{testo:"Un Grigio apre gli occhi e vi pianta il gomito nel fianco. Alvise si sveglia con calma.",hp:-5,png:{id:"ivo",rel:-1},vai:"continua"}}]},
/* ===== STRATO 3 — Mare di Nebbia ===== */
{id:"s3_ulfo_zattera",titolo:"La nave è la nave",vis:"acqua",strati:[3],png:"ulfo_remo",peso:2,
 testo:"Una zattera di ossa e corda galleggia nella nebbia. Ulfo Remo è al timone con un remo spaccato. Quattro uomini remano senza voce, la testa bassa. «La nave è la nave. Salite, e pagate la traversata».",
 scelte:[
  {t:"Salite e pagate in lumite",ok:{testo:"La nebbia scorre lenta sulle assi. Ulfo non parla. Dopo un'ora, i quattro remano un po' più piano, e non sapete perché.",lumite:-40,xp:25,png:{id:"ulfo_remo",rel:1},vai:"continua"}},
  {t:"Salite e guardate i rematori",prova:{stat:"MEN",cd:14},ok:{testo:"Hanno le bocche cucite. Sono Smarriti, tenuti insieme col filo. Ulfo li ha venduti uno a uno. Lo sapete ora.",xp:30,eco:2,png:{id:"ulfo_remo",rel:-1},vai:"continua"},ko:{testo:"Uno dei rematori vi guarda. Poi vi prende la faccia con entrambe le mani e la tira. Ulfo lo ferma.",hp:-5,eco:1,png:{id:"ulfo_remo",rel:-1},vai:"continua"}}]},
{id:"s3_ulfo_vendetta",titolo:"La nave tradita",vis:"acqua",strati:[3],png:"ulfo_remo",req:{png:{id:"ulfo_remo",rel:-1}},peso:2,
 testo:"Ulfo vi aspetta su un isolotto di nebbia condensata, i quattro cuciti dietro di lui. Ha un arpione. «La nave è la nave. Chi sa troppo, la nave lo ingoia». I rematori alzano i remi, piano.",
 scelte:[
  {t:"Tagliate i fili ai rematori",prova:{stat:"AGI",cd:14},ok:{testo:"I fili cedono. Gli Smarriti cadono in acqua senza gridare. Ulfo urla il vostro nome. L'arpione manca di poco.",xp:40,eco:1,png:{id:"ulfo_remo",rel:-1},vai:"continua"},ko:{testo:"Un remo vi colpisce alla spalla. L'arpione vi sfiora l'orecchio. Siete costretti a combattere.",hp:-5,mostro:"annegato",vai:"continua"}},
  {t:"Dategli quello che vuole",ok:{testo:"Ulfo prende lumite e un anello. Vi lascia andare. Dietro di voi, i rematori cantano qualcosa a bocca chiusa.",lumite:-60,eco:1,vai:"continua"}}]},
{id:"s3_nives_lenza",titolo:"Tira e aspetta",vis:"acqua",strati:[3],png:"nives_lenza",peso:2,
 testo:"Nives Lenza è seduta sul bordo di una piattaforma, con una lenza d'osso che sparisce nella nebbia. Parla piano come ai pesci. «Tira e aspetta». Qualcosa di grosso ha abboccato, e la lenza si tende.",
 scelte:[
  {t:"Aiutatela a tirare",prova:{stat:"FOR",cd:14},ok:{testo:"Dalla nebbia esce un annegato, sgocciolante, con ancora il cinturone. Dentro, lumite. Nives non lo guarda in faccia.",lumite:50,png:{id:"nives_lenza",rel:1},vai:"continua"},ko:{testo:"La lenza vi taglia le mani. L'annegato esce con un urlo solo, e vi si butta addosso.",hp:-4,mostro:"annegato",png:{id:"nives_lenza",rel:1},vai:"continua"}},
  {t:"Tagliate la lenza",ok:{testo:"La lenza cade nella nebbia. Qualcosa di grosso si allontana. Nives vi guarda a lungo e non dice niente.",eco:1,xp:15,png:{id:"nives_lenza",rel:-1},vai:"continua"}}]},
{id:"s3_nives_pesce",titolo:"Il pesce con la tua faccia",vis:"specchio",strati:[3],png:"nives_lenza",req:{png:{id:"nives_lenza",rel:1}},peso:2,
 testo:"Nives vi chiama a mezza voce. Ha una vasca d'acqua nera e dentro, un pesce che ha il vostro volto, ma ingrandito. Respira piano, con le branchie. «Tira e aspetta. Ieri ne ho preso uno così. Oggi vi aspettava».",
 scelte:[
  {t:"Liberatelo nella nebbia",ok:{testo:"Il pesce affonda senza fretta. Sentite qualcosa lasciarvi: una nota, un peso. Nives vi benedice con un dito bagnato.",eco:-2,lumite:-20,png:{id:"nives_lenza",rel:1},vai:"continua"}},
  {t:"Vendetelo alla Mano Cinerea",ok:{testo:"Nives lo infila in un sacco. Il pesce vi guarda finché non si chiude. Vi pagano bene, in seguito. Vi sentite più leggeri e peggiori.",lumite:60,eco:1,png:{id:"nives_lenza",rel:-1},vai:"continua"}}]},
{id:"s3_marzia_lettera",titolo:"Contiamoci",vis:"lettera",strati:[3,4],png:"marzia_fune",peso:2,
 testo:"Marzia Fune sta seduta con tre uomini su un relitto. Sono magri, stanchi. Lei tiene una lettera sul ginocchio, con il sigillo di Adelasia. «Contiamoci. Tre. Sono tre. Questa dice che devono morire. Non so come dirglielo».",
 scelte:[
  {t:"Leggete la lettera a tutti",prova:{stat:"MEN",cd:14},ok:{testo:"Un silenzio lungo. Poi uno dei tre si alza e dice: «Allora non scendiamo. Torniamo». Marzia piange senza fare rumore.",xp:35,png:{id:"marzia_fune",rel:1},vai:"continua"},ko:{testo:"Il più giovane urla e vi colpisce. Marzia lo ferma. Ma qualcosa tra voi è rotto.",hp:-5,xp:15,png:{id:"marzia_fune",rel:1},vai:"continua"}},
  {t:"Chiedete la lettera e tacete",ok:{testo:"Marzia ve la dà con le mani che tremano. «Contiamoci, ancora». Un uomo vi guarda con sospetto. Non sa niente. Per ora.",eco:1,xp:25,png:{id:"marzia_fune",rel:-1},vai:"continua"}}]},
{id:"s3_marzia_grigi",titolo:"I tre di Marzia",vis:"lanterna",strati:[3,4],png:"marzia_fune",req:{png:{id:"marzia_fune",rel:1}},peso:2,
 testo:"Marzia vi raggiunge con due dei suoi tre. Il terzo manca. Ha la mano fasciata. «Contiamoci. Uno è morto. Voi vi ho visti. Posso chiedervi di portare gli ultimi due su, a Orlo?»",
 scelte:[
  {t:"Accettate di scortarli fuori",prova:{stat:"FOR",cd:14},ok:{testo:"Li portate al bordo della nebbia. I due vi stringono la mano. Marzia vi lascia una borsa. «Contiamoci, ora siamo in tre. Con voi».",xp:35,lumite:40,vai:"continua"},ko:{testo:"Un'ombra vi aspetta al passaggio. Combattete per proteggerli. Uno non ce la fa.",hp:-6,xp:20,mostro:"medusa",vai:"continua"}},
  {t:"Rifiutate: non avete tempo",ok:{testo:"Marzia annuisce senza rabbia. «Contiamoci. Capisco». I due dietro di lei vi guardano come si guarda una porta chiusa.",eco:1,png:{id:"marzia_fune",rel:-1},vai:"continua"}}]},
{id:"s3_giacomo_relitto",titolo:"Chi trova tiene",vis:"acqua",strati:[3],png:"giacomo_zattera",peso:2,
 testo:"Giacomo Zattera ha una barca di ossa e un arpione. Ride con la bocca piena. Dietro di lui, un relitto di gilda con le casse ancora chiuse. «Chi trova tiene. Ma ho bisogno di due mani in più».",
 scelte:[
  {t:"Aiutatelo a saccheggiare",prova:{stat:"AGI",cd:14},ok:{testo:"Dentro le casse, lumite e un'arma buona. Giacomo vi dà metà e vi saluta con una pacca. Poi affonda una zattera altrui.",lumite:55,oggetto:"caso",png:{id:"giacomo_zattera",rel:1},vai:"continua"},ko:{testo:"Il relitto si rovescia. Vi ritrovate in acqua con un morto che vi abbraccia. Giacomo ride.",hp:-6,eco:1,png:{id:"giacomo_zattera",rel:1},vai:"continua"}},
  {t:"Avvertitelo: il relitto è di altri",ok:{testo:"Giacomo smette di ridere. «Chi trova tiene», ripete. Ha già l'arpione in mano. Alza gli occhi: vi aspetta.",hp:-4,png:{id:"giacomo_zattera",rel:-1},vai:"continua"}}]},
{id:"s3_tetto_patto",titolo:"Un patto",vis:"acqua",strati:[3,4],png:"tetto_ombrita",peso:2,
 testo:"Tetto vi aspetta sulla riva di nebbia, in una barca piatta. Alza un dito. «Un patto. Io passo, tu paghi. Non chiedere dov'è la riva». Dietro di lui, una voce lontana canta una ninnananna.",
 scelte:[
  {t:"Accettate il patto, pagate prima",ok:{testo:"Tetto remando senza una parola. La nebbia vi scorre accanto. Dopo molto, sentite il suo respiro. Era più forte del vostro.",lumite:-35,xp:25,png:{id:"tetto_ombrita",rel:1},vai:"continua"}},
  {t:"Chiedete di nuovo dove sia la riva",prova:{stat:"MEN",cd:14},ok:{testo:"Tetto non vi risponde. Poi, quando siete a metà, dice: «La riva è chi ti aspetta». Vi lascia dove siete.",xp:35,eco:1,png:{id:"tetto_ombrita",rel:-1},vai:"continua"},ko:{testo:"Tetto vi guarda e smette di remare. Vi lascia sull'acqua per un'ora, in silenzio, e la nebbia vi parla.",eco:3,png:{id:"tetto_ombrita",rel:-1},vai:"continua"}}]},
{id:"s3_orsola_te",titolo:"Il tè di Adelasia",vis:"fuoco",strati:[3],png:"orsola",peso:2,
 testo:"Su una piattaforma illuminata a lumite c'è un tavolo apparecchiato. Adelasia Cassone versa il tè con le mani guantate. Due guardie sono a dieci passi, ferme. «Sedetevi, cari. Il tè è ancora caldo».",
 scelte:[
  {t:"Sedete e ascoltate le sue offerte",ok:{testo:"Adelasia parla di patti, di lumite, di un futuro senza Taglio. Ha una voce di zucchero. Bevete. Ve ne andate con un anello d'oro.",hp:6,lumite:40,eco:1,png:{id:"orsola",rel:1},vai:"continua"}},
  {t:"Versate il tè in faccia a un'ombra",prova:{stat:"AGI",cd:14},ok:{testo:"Le guardie scattano. Vi sottraete per un soffio. Adelasia, immobile, sorride. «Cari, che peccato».",xp:35,png:{id:"orsola",rel:-1},vai:"continua"},ko:{testo:"Una guardia vi blocca il braccio. Adelasia soffia sul tè. «Cari, vi ho dato un'occasione».",hp:-7,png:{id:"orsola",rel:-1},vai:"continua"}}]},
{id:"s3_vesto_ordine",titolo:"Ordine ricevuto",vis:"lanterna",strati:[3,5],png:"vesto_guardia",peso:2,
 testo:"Vesto, capitano delle guardie di Adelasia, vi aspetta ritto in una galleria. Alle spalle ha sei uomini con le balestre abbassate. «Ordine ricevuto. Non vi toccheremo. Ma dovete consegnarmi ogni lettera».",
 scelte:[
  {t:"Consegnate le lettere",ok:{testo:"Vesto le legge. Le brucia con la mano sinistra. Poi, a bassa voce: «Non è personale. È l'ordine».",xp:20,lumite:-30,png:{id:"vesto_guardia",rel:1},vai:"continua"}},
  {t:"Fingete di consegnare, poi fuggite",prova:{stat:"AGI",cd:14},ok:{testo:"Le lettere sono false. Voi siete già dietro l'angolo. Vesto non vi insegue. Vi guarda andare, con la bocca dura.",xp:35,png:{id:"vesto_guardia",rel:-1},vai:"continua"},ko:{testo:"Una balestra scatta. Il dardo vi centra la coscia. Vesto abbassa la mano: «Ordine ricevuto».",hp:-8,png:{id:"vesto_guardia",rel:-1},vai:"continua"}}]},
{id:"s3_medusa_agguato",titolo:"Filamenti nella nebbia",vis:"nebbia",strati:[3],peso:2,
 testo:"La nebbia si addensa a forma di gonna. Cinquanta filamenti scendono lenti, trasparenti, con una punta rossa. Un uomo appeso al centro, già mezzo sciolto, vi guarda. Alza una mano che non ha più dita.",
 scelte:[
  {t:"Tagliate i filamenti per salvarlo",prova:{stat:"AGI",cd:14},ok:{testo:"Cade nelle vostre braccia, leggerissimo. Muore dopo un minuto, ringraziandovi in una lingua che non conoscete.",xp:35,vai:"continua"},ko:{testo:"I filamenti vi bruciano il braccio. La medusa si ritira urlando in silenzio.",hp:-6,mostro:"medusa",vai:"continua"}},
  {t:"Ritiratevi in silenzio",ok:{testo:"L'uomo vi guarda andare. Non chiama. Non l'ha mai fatto. Dopo un centinaio di passi, qualcosa si scioglie dietro di voi.",eco:2,xp:10,vai:"continua"}}]},
{id:"s3_pescatore_baratto",titolo:"La lenza d'osso",vis:"acqua",strati:[3],peso:2,
 testo:"Un Pescatore cieco siede su una piattaforma. Getta lenze d'osso nella nebbia. Ha pescato un cinturone con lumite e una mano ancora attaccata. Vi porge il cinturone. Con l'altra mano, indica il vostro viso.",
 scelte:[
  {t:"Dategli un ricordo felice",ok:{testo:"Il pescatore lo prende con due dita, come un pesce. Non ricordate più il pane di casa. Il cinturone è vostro.",lumite:60,eco:2,vai:"continua"}},
  {t:"Rubate il cinturone e fuggite",prova:{stat:"AGI",cd:15},ok:{testo:"Lo avete in mano prima che alzi la testa. Corrette. La lenza vi sfiora il collo e si ritrae.",lumite:55,xp:20,vai:"continua"},ko:{testo:"La lenza vi aggancia al volo. Il pescatore tira.",hp:-5,mostro:"pescatore",vai:"continua"}}]},
{id:"s3_annegati_lumite",titolo:"Il banco degli annegati",vis:"lumite",strati:[3],peso:2,
 testo:"Un banco di nebbia si dirada. Sul fondo, corpi sdraiati in fila, uno accanto all'altro, a occhi aperti. Dal petto di ognuno cresce un grappolo di lumite. Respirano ancora, pianissimo.",
 scelte:[
  {t:"Raccogliete i grappoli",prova:{stat:"MEN",cd:14},ok:{testo:"Uno a uno, piano. I corpi non protestano. Quando avete finito, l'ultimo vi dice: «Grazie». Non sapete per cosa.",lumite:80,eco:2,vai:"continua"},ko:{testo:"Uno apre gli occhi e vi stringe la caviglia. Vi trascina verso il fondo, lentamente.",hp:-6,lumite:40,eco:1,vai:"continua"}},
  {t:"Passate tra i corpi senza toccare",ok:{testo:"Camminate con il fiato sospeso. Una mano vi sfiora il polpaccio. Non vi trattiene. Vi accarezza.",eco:1,xp:25,vai:"continua"}}]},
/* ===== STRATO 4 — Città del Primo Popolo ===== */
{id:"s4_eliodoro_catalogo",titolo:"Catalogo",vis:"campana",strati:[4],png:"eliodoro_bronzo",peso:2,
 testo:"Eliodoro Bronzo cataloga ingranaggi su una stuoia. Davanti a lui, un Guardiano di bronzo immobile, con le giunture aperte. «Catalogo, catalogo. Se mi aiutate a staccare il braccio, vi cedo metà della reliquia».",
 scelte:[
  {t:"Aiutatelo a smontare il braccio",prova:{stat:"FOR",cd:15},ok:{testo:"Il braccio esce con un lamento di metallo. Eliodoro lo avvolge in una tela. Vi dà un cristallo.",lumite:60,xp:25,png:{id:"eliodoro_bronzo",rel:1},vai:"continua"},ko:{testo:"Il Guardiano si sveglia. Il braccio vi piomba sulla spalla. Eliodoro grida: «Catalogo, no, catalogo».",hp:-7,mostro:"guardiano",png:{id:"eliodoro_bronzo",rel:1},vai:"continua"}},
  {t:"Gli dite di lasciar stare il bronzo",ok:{testo:"Eliodoro vi guarda come si guarda un bambino. «Catalogo. Capisco. Ma prima o poi lo prenderò». Si rimette a catalogare.",eco:1,png:{id:"eliodoro_bronzo",rel:-1},vai:"continua"}}]},
{id:"s4_eliodoro_scoperta",titolo:"Il catalogo di Eliodoro",vis:"mappa",strati:[4],png:"eliodoro_bronzo",req:{png:{id:"eliodoro_bronzo",rel:1}},peso:2,
 testo:"Eliodoro vi porta in una stanza del Primo Popolo. Sul pavimento, un mosaico di campane con nomi incisi. Uno è il vostro. «Catalogo. Questo non lo avevo ancora detto a nessuno. Aiutatemi a decifrare, o resterà così».",
 scelte:[
  {t:"Leggete i nomi ad alta voce",prova:{stat:"MEN",cd:15},ok:{testo:"Le campane vibrano. Il mosaico si accende una riga alla volta. Eliodoro annota in fretta. Scoprite un nome di famiglia.",xp:40,eco:2,vai:"continua"},ko:{testo:"Le campane suonano dentro di voi. Vi sentite spaccare il cranio, lento.",hp:-6,eco:3,xp:20,vai:"continua"}},
  {t:"Cancellate il vostro nome col coltello",ok:{testo:"La pietra si spacca con un lamento. Eliodoro grida. Nessun nome sparisce. Una campana, lontano, suona due volte.",hp:-3,eco:1,png:{id:"eliodoro_bronzo",rel:-1},vai:"continua"}}]},
{id:"s4_lena_asciutta",titolo:"Sono asciutta",vis:"acqua",strati:[4],png:"lena_annegata",peso:2,
 testo:"Una donna cammina a piedi nudi lasciando pozzanghere. Dai capelli e dalle maniche le cola acqua nera, senza smettere. Vi prende il polso con una mano fredda. «Sono asciutta, vero? Dimmi che sono asciutta».",
 scelte:[
  {t:"Dite che è asciutta",ok:{testo:"Lena sorride, e per un attimo la sua faccia è quella di prima. Vi dà un anello di bronzo e va via. Lascia una scia d'acqua.",lumite:30,eco:1,png:{id:"lena_annegata",rel:1},vai:"continua"}},
  {t:"Dite che sta annegando da un pezzo",prova:{stat:"MEN",cd:15},ok:{testo:"Lena urla e crolla in una pozza. Quando si alza, ha occhi diversi. «Grazie». Vi dà un nome vero, scritto sul braccio.",xp:40,eco:2,png:{id:"lena_annegata",rel:-1},vai:"continua"},ko:{testo:"Lena vi affoga con le mani. Per dieci secondi non avete aria. Poi vi lascia, piangendo.",hp:-8,png:{id:"lena_annegata",rel:-1},vai:"continua"}}]},
{id:"s4_radu_presto",titolo:"Presto, presto",vis:"mappa",strati:[4,5],png:"radu_sale",peso:2,
 testo:"Radu Sale corre verso di voi, un sacco sulla spalla, la faccia sporca di polvere di bronzo. Si ferma. «Presto, presto. Ho due guardie di Adelasia alle calcagna. Nascondetemi o vendetemi, ma decidete adesso».",
 scelte:[
  {t:"Nascondetelo in un'ombra",prova:{stat:"AGI",cd:15},ok:{testo:"Le guardie passano senza voltarsi. Radu vi dà una mappa, una vera. «Presto, presto. Non vi ho visti, mai».",xp:35,png:{id:"radu_sale",rel:1},vai:"continua"},ko:{testo:"Le guardie vi trovano. Un dardo vi sfiora il fianco. Radu scappa lasciando il sacco.",hp:-6,lumite:30,png:{id:"radu_sale",rel:-1},vai:"continua"}},
  {t:"Consegnatelo alle guardie",ok:{testo:"Le guardie lo trascinano via. Radu vi guarda e non grida. Una moneta d'oro rotola ai vostri piedi.",lumite:70,eco:2,png:{id:"radu_sale",rel:-1},vai:"continua"}}]},
{id:"s4_cesco_due",titolo:"Due volte",vis:"lama",strati:[4,5],png:"cesco_doppio",peso:2,
 testo:"Cesco Doppio appoggia due coltelli su un tavolo di bronzo. Un terzo tiene tra i denti. «Adelasia manda un saluto. Due volte, a chi se lo merita». Nel sacco, due lettere sigillate: una per voi, una per un altro.",
 scelte:[
  {t:"Prendete la lettera, lasciatelo",ok:{testo:"Cesco non protesta. Legge il vostro viso e se ne va. «Due volte. Forse più».",xp:25,eco:1,png:{id:"cesco_doppio",rel:1},vai:"continua"}},
  {t:"Combattetelo per le lettere",prova:{stat:"AGI",cd:16},ok:{testo:"Cesco cade sul bronzo. Le lettere sono vostre. Adelasia vi ha scritto «cari» due volte.",xp:40,lumite:30,png:{id:"cesco_doppio",rel:-1},vai:"continua"},ko:{testo:"Il primo colpo vi taglia. Il secondo, lo stesso punto. Cesco vi lascia a terra.",hp:-9,png:{id:"cesco_doppio",rel:-1},vai:"continua"}}]},
{id:"s4_ilse_rintocco",titolo:"Un rintocco",vis:"campana",strati:[4],png:"ilse_battaglio",peso:2,
 testo:"Ilse Battaglio ha l'orecchio incollato a una campana grande quanto una casa. Trema tutta. La campana vibra senza battaglio. «Un rintocco. Sentite? Mia madre. Mi chiama. Vi prego, tenetemi».",
 scelte:[
  {t:"Tenetela per la vita",prova:{stat:"FOR",cd:15},ok:{testo:"Ilse si divincola e piange. La campana smette. Lei si addormenta tra le vostre braccia, esausta.",xp:30,png:{id:"ilse_battaglio",rel:1},vai:"continua"},ko:{testo:"Ilse vi morde la spalla e si lancia contro la campana. Un colpo sordo, e lei cade a terra con il sangue sulle orecchie.",hp:-6,eco:1,png:{id:"ilse_battaglio",rel:1},vai:"continua"}},
  {t:"Lasciate che vada",ok:{testo:"Ilse sparisce dietro la campana. Per un istante, una voce di donna canta piano, due note. Poi nulla. Una lacrima di lumite vi cade ai piedi.",lumite:40,eco:2,png:{id:"ilse_battaglio",rel:-1},vai:"continua"}}]},
{id:"s4_bruno_scuse",titolo:"Scusate",vis:"volto",strati:[4,5],png:"bruno",peso:2,
 testo:"Un uomo siede tra due campane, col braccio destro che brilla di verde fino alla spalla. Metà faccia è cristallo. Quando alza gli occhi, sono quelli di un padre. «Scusate. Il braccio parla. Non ascoltatelo».",
 scelte:[
  {t:"Gli prendete il braccio tra le mani",prova:{stat:"MEN",cd:16},ok:{testo:"Il braccio canta con voci di morti. Giobatta trema. «Scusate». Una voce nuova dice: «Dì a Gnese che non sono stato io». Poi tace.",xp:40,eco:2,png:{id:"bruno",rel:1},vai:"continua"},ko:{testo:"Il braccio vi stringe il polso. Vi cola dentro qualcosa di caldo. Giobatta piange. «Scusate, scusate».",hp:-5,eco:3,png:{id:"bruno",rel:1},vai:"continua"}},
  {t:"Gli chiedete cosa ha fatto alla corda",ok:{testo:"Giobatta tace. Poi, con un'altra voce: «L'ho tagliata io». Torna alla sua. «Scusate. Scusate».",xp:20,eco:1,png:{id:"bruno",rel:-1},vai:"continua"}}]},
{id:"s4_tobia_e_allora",titolo:"E allora",vis:"ossa",strati:[4,5],png:"tobia_nodo",peso:2,
 testo:"Tobia Nodo siede su un sacco. Intorno a lui, ossa ripulite con cura, di un uomo intero. Ride a vuoto. «E allora. Mi hanno lasciato qui. Avevo fame. Siete di Orlo, potete assolvermi. Fatemi un segno».",
 scelte:[
  {t:"Dite che non c'è niente da assolvere",ok:{testo:"Tobia singhiozza e vi dà il suo sacco. Dentro, un cristallo, un anello e un dente. «E allora, grazie».",lumite:35,eco:1,png:{id:"tobia_nodo",rel:1},vai:"continua"}},
  {t:"Dite che è un cannibale",prova:{stat:"MEN",cd:15},ok:{testo:"Tobia tace. Poi ride piano. «E allora. Lo so». Si alza e parte, senza rancore. Qualcuno, intanto, ha smesso di respirare.",xp:35,png:{id:"tobia_nodo",rel:-1},vai:"continua"},ko:{testo:"Tobia vi prende per il collo. Il pianto e la rabbia fanno lo stesso rumore. Poi vi lascia.",hp:-6,png:{id:"tobia_nodo",rel:-1},vai:"continua"}}]},
{id:"s4_guardiano_ordine",titolo:"Ordine di diecimila anni",vis:"porta",strati:[4],peso:2,
 testo:"Un Guardiano di bronzo occupa un portale. Ruggine alle giunture, una campanella al collo. Vi guarda con due fessure. Non attacca. Pronuncia una frase nella lingua dei costruttori e poi un'altra, ripetuta, uguale.",
 scelte:[
  {t:"Ripetete la frase a occhi chiusi",prova:{stat:"MEN",cd:15},ok:{testo:"Il Guardiano si inchina e si sposta. Dietro la porta, un deposito del Primo Popolo, con lumite pura.",lumite:70,xp:25,eco:1,vai:"continua"},ko:{testo:"Sbagliate una sillaba. Il Guardiano muove il braccio. Il colpo non è una domanda.",hp:-6,mostro:"guardiano",vai:"continua"}},
  {t:"Attaccatelo alle giunture",ok:{testo:"Il Guardiano si muove a scatti. Ma non è lento.",xp:15,mostro:"guardiano",vai:"continua"}}]},
{id:"s4_campanaro_baratto",titolo:"Il baratto delle campane",vis:"campana",strati:[4],peso:2,
 testo:"Il Campanaro vi aspetta ai piedi di una torre. Un grande battaglio gli pende dalla mano. Con una voce di bronzo, ripete: «Un rintocco. Un ricordo. Uno per uno». Davanti a lui, una coppa di lumite. Aspetta un ricordo vostro.",
 scelte:[
  {t:"Dategli il ricordo di una nascita",ok:{testo:"Un rintocco, lungo. Non ricordate più il giorno in cui qualcuno è nato. La coppa è vostra.",lumite:75,eco:1,xp:20,vai:"continua"}},
  {t:"Rifiutate e lo affrontate",ok:{testo:"Il Campanaro non si offende. Alza il battaglio. Un altro rintocco, più forte.",xp:20,mostro:"campanaro",vai:"continua"}}]},
{id:"s4_campane_eco",titolo:"Le campane chiamano",vis:"campana",strati:[4],peso:2,
 testo:"Le campane suonano insieme, per la prima volta in anni. Una voce gentile, nella testa: «Venite. Basta un dito sul battaglio. Vi daremo tutto. La forza, la lumite, i morti». La più grande ha la superficie calda.",
 scelte:[
  {t:"Toccate la campana con un dito",prova:{stat:"MEN",cd:16},ok:{testo:"Un'ondata di forza. Per un'ora siete invincibili. Poi cominciate a sentire i morti, tutti insieme.",hp:8,xp:40,eco:3,vai:"continua"},ko:{testo:"La campana vi mangia il dito. Resta un moncone cauterizzato. Il suono continua a farvi male.",hp:-8,eco:2,vai:"continua"}},
  {t:"Tappatevi le orecchie e andate",ok:{testo:"La voce insiste dolcemente. Dopo mezz'ora vi lascia, delusa. Ha detto un'ultima parola, forse il vostro nome.",eco:1,xp:20,vai:"continua"}}]},
{id:"s4_corda_tradimento",titolo:"La corda dietro di voi",vis:"corda",strati:[4,5],peso:2,
 testo:"Su un ponte del Primo Popolo, un mercenario di gilda vi precede. Non vi guarda. Quando siete a metà, la corda dietro di voi scatta. Lui l'ha tagliata. Sorride. «Mi dispiace, la paga è buona».",
 scelte:[
  {t:"Saltate a prendere il ponte",prova:{stat:"AGI",cd:16},ok:{testo:"Vi attaccate con le mani. Il mercenario non si aspettava che vi teneste. Quando salite, ha già lasciato la sua scia.",xp:40,lumite:30,vai:"continua"},ko:{testo:"Le mani scivolano. Cadete di cinque metri sul bronzo. Il mercenario scompare.",hp:-8,vai:"continua"}},
  {t:"Sparategli un colpo per vendetta",ok:{testo:"Lo prendete alla schiena. Cade tra due campane senza gridare. La sua borsa è piena e ancora calda.",lumite:55,eco:1,xp:15,vai:"continua"}}]},
/* ===== STRATO 5 — Il Fondo ===== */
{id:"s5_gemma_noi",titolo:"Noi, io",vis:"occhio",strati:[5],png:"gemma_voce",peso:2,
 testo:"Una donna siede a gambe incrociate, parla con tre voci che si accavallano. Ha una mano di cristallo, aperta. Nell'altra, un foglio bruciato. «Noi vi aspettavamo. Io no. Io speravo non veniste».",
 scelte:[
  {t:"Prendetele la mano di cristallo",prova:{stat:"FOR",cd:16},ok:{testo:"La mano si stacca con un suono di vetro. Gemma sospira in coro. «Grazie. Noi. Io. Grazie». Dentro la mano, lumite pura.",lumite:80,hp:-4,eco:2,png:{id:"gemma_voce",rel:1},vai:"continua"},ko:{testo:"Gemma urla con tutte le bocche. La mano si chiude sul vostro polso. Sentite le dita incrinarsi.",hp:-8,eco:2,png:{id:"gemma_voce",rel:-1},vai:"continua"}},
  {t:"Chiedetele il foglio bruciato",prova:{stat:"MEN",cd:16},ok:{testo:"Gemma ve lo dà. Sul foglio, mezza mappa del Fondo, con una scritta in fondo: «non scendete interi». Vi sfugge un singhiozzo.",xp:40,eco:2,png:{id:"gemma_voce",rel:1},vai:"continua"},ko:{testo:"Il foglio si sfalda tra le dita. Gemma vi guarda a lungo. «Noi. Io. Mai più».",eco:2,png:{id:"gemma_voce",rel:-1},vai:"continua"}}]},
{id:"s5_vesto_corda",titolo:"La corda del capitano",vis:"corda",strati:[5],png:"vesto_guardia",req:{png:{id:"vesto_guardia",rel:1}},peso:2,
 testo:"Vesto vi aspetta in una galleria vuota. Ha lasciato la balestra a terra e gli occhi sono rossi. «Ordine ricevuto. Ho dato l'ordine di far cadere i miei. La signora vi aspetta. Io non ho più uomini».",
 scelte:[
  {t:"Accettate il suo aiuto",ok:{testo:"Vesto vi guida fino a un passaggio non sorvegliato. Dietro, il rumore di una corda tagliata. «Ordine ricevuto. L'ultimo mio».",xp:30,hp:-3,png:{id:"vesto_guardia",rel:1},vai:"continua"}},
  {t:"Legatelo e lasciatelo",ok:{testo:"Vesto non protesta. «Ordine ricevuto». Vi lascia legarlo con la sua stessa corda. Sul volto, un sollievo strano.",lumite:35,eco:1,png:{id:"vesto_guardia",rel:-1},vai:"continua"}}]},
{id:"s5_zeno_ai_miei",titolo:"Ai miei tempi",vis:"ossa",strati:[5],png:"nonno_zeno",peso:2,
 testo:"Un vecchio siede su una sedia di vertebre, in mezzo a una distesa di lumite viva. Intorno a lui i corpi sono semisciolti nel cristallo. Alza una mano. «Ai miei tempi la lumite era sassi. Venite. Ho da raccontarvi».",
 scelte:[
  {t:"Sedete ad ascoltare Zeno",prova:{stat:"MEN",cd:16},ok:{testo:"Zeno racconta di quarant'anni fa, di una lista di nomi, di una paga. Alla fine, vi consegna il suo anello. Piange.",xp:40,eco:2,png:{id:"nonno_zeno",rel:1},vai:"continua"},ko:{testo:"Zeno racconta e le sue parole vi entrano come sassi. Poi vi parla con la voce di vostro padre.",eco:3,png:{id:"nonno_zeno",rel:1},vai:"continua"}},
  {t:"Staccate la lumite intorno a lui",ok:{testo:"Zeno non fa nulla. Tace mentre staccate. Quando alzate gli occhi, i corpi nella lumite vi guardano, uno per uno.",lumite:80,eco:2,png:{id:"nonno_zeno",rel:-1},vai:"continua"}}]},
{id:"s5_zeno_amici",titolo:"I suoi amici",vis:"coro",strati:[5],png:"nonno_zeno",req:{png:{id:"nonno_zeno",rel:1}},peso:2,
 testo:"Zeno vi aspetta davanti a una parete di lumite. Dentro, undici facce di minatori, vicine come in una foto. «Ai miei tempi, lo scelsi io. Gli amici, per la paga. Aiutatemi a parlargli. Una volta sola».",
 scelte:[
  {t:"Ascoltate gli amici di Zeno",prova:{stat:"MEN",cd:17},ok:{testo:"Undici voci, una dopo l'altra. Nessuna lo odia. Una gli dice: «Ti aspettavamo, vecchio». Zeno si appoggia alla parete e non si muove più.",xp:40,eco:3,png:{id:"nonno_zeno",rel:1},vai:"continua"},ko:{testo:"Le voci vi sommergono. Zeno cade. Voi sanguinate dal naso e vi resta una canzone nelle ossa.",hp:-6,eco:3,xp:15,vai:"continua"}},
  {t:"Rompete la parete per liberarli",prova:{stat:"FOR",cd:17},ok:{testo:"La lumite si apre in schegge. Undici corpi, liquidi, scivolano fuori e restano a terra, calmi. Zeno cade accanto a loro.",xp:35,lumite:50,eco:2,png:{id:"nonno_zeno",rel:1},vai:"continua"},ko:{testo:"Le schegge vi tagliano le braccia. La parete urla con undici voci.",hp:-9,eco:1,vai:"continua"}}]},
{id:"s5_ila_cielo",titolo:"Come è giusto",vis:"lanterna",strati:[5],png:"ila_fondo",peso:2,
 testo:"Ila, un'Ombrita nata laggiù, vi aspetta con una lanterna di fuoco vero. Non guarda la lumite. Guarda la fiamma. «Come è giusto. Voi venite dall'alto. Me la portate, la luce vera?»",
 scelte:[
  {t:"Promettetele di portarla su",ok:{testo:"Ila sorride per la prima volta. Vi dà un sacchetto di cristalli, il suo tesoro. Poi si volta. Sa già che mentite, e lo accetta.",lumite:55,eco:1,png:{id:"ila_fondo",rel:1},vai:"continua"}},
  {t:"Ditele che non salirà mai",prova:{stat:"MEN",cd:16},ok:{testo:"Ila vi guarda. «Come è giusto». Non piange. Spegne la lanterna e vi dà la strada più sicura. Resta al buio.",xp:40,eco:1,png:{id:"ila_fondo",rel:-1},vai:"continua"},ko:{testo:"Ila vi ringhia contro. Un coltello d'osso vi apre l'avambraccio. «Come è giusto», dice, e fugge nel buio.",hp:-7,png:{id:"ila_fondo",rel:-1},vai:"continua"}}]},
{id:"s5_bruno_braccio",titolo:"Il braccio di Giobatta",vis:"lumite",strati:[5],png:"bruno",req:{png:{id:"bruno",rel:1}},peso:2,
 testo:"Giobatta vi ha seguiti in silenzio fino a una spaccatura. Il braccio destro ha ormai preso la spalla. Vi tende un coltello. «Scusate. Tagliatelo. Prima che parli con voce di Gnese». Sulla fronte ha già un'altra voce.",
 scelte:[
  {t:"Tagliate il braccio di Giobatta",prova:{stat:"FOR",cd:17},ok:{testo:"Il braccio cade e canta ancora. Giobatta sviene. Il taglio è netto. Resta un moncone caldo. Il braccio, per terra, chiama Gnese con la sua voce.",xp:40,eco:2,png:{id:"bruno",rel:1},vai:"continua"},ko:{testo:"Il coltello rimbalza sul cristallo. Il braccio vi afferra la gola, per un momento. Giobatta urla.",hp:-8,eco:2,png:{id:"bruno",rel:1},vai:"continua"}},
  {t:"Rifiutate e lo lasciate com'è",ok:{testo:"Giobatta annuisce e si copre il braccio con la mano buona. «Scusate». Le voci, dentro, si fanno più forti.",eco:2,png:{id:"bruno",rel:-1},vai:"continua"}}]},
{id:"s5_orsola_offerta",titolo:"L'offerta di Adelasia",vis:"consiglio",strati:[5],png:"orsola",peso:2,
 testo:"Adelasia Cassone vi aspetta su un tappeto steso sulla pietra viva. Ha due guardie e un samovar. «Cari, siete arrivati fin qui. Vi offro un posto nel mio Fondo. Tutto quello che toccate, lumite. Vi basta un nome».",
 scelte:[
  {t:"Firmate il patto con il vostro nome",ok:{testo:"La penna non raschia. Il nome è scritto, bello, nero. Adelasia sorride. Vi offre il tè. Non lo bevete.",lumite:75,eco:3,xp:20,png:{id:"orsola",rel:1},vai:"continua"}},
  {t:"Rovesciate il samovar sulle guardie",prova:{stat:"AGI",cd:17},ok:{testo:"Il vapore acido acceca una guardia. Adelasia non si muove. «Cari, che peccato». Un'altra guardia vi insegue, poi si ferma.",xp:40,eco:1,png:{id:"orsola",rel:-1},vai:"continua"},ko:{testo:"Il vapore vi scotta le mani. Le guardie vi bloccano. Adelasia vi guarda con pietà.",hp:-9,png:{id:"orsola",rel:-1},vai:"continua"}}]},
{id:"s5_eco_vivente",titolo:"La voce staccata",vis:"occhio",strati:[5],peso:2,
 testo:"Davanti a voi c'è una figura con la vostra voce. Non ha bocca. Parla dal petto, a tre toni: «Venite. Non siete mai stati soli. Qui nessuno vi giudica». Dietro di lei, un tunnel che sale verso il buio.",
 scelte:[
  {t:"Seguite la voce nel tunnel",prova:{stat:"MEN",cd:17},ok:{testo:"La voce vi porta a un deposito di nomi: lumite incisa con ogni vostro compagno. Leggete i primi tre e uscite.",xp:40,lumite:60,eco:3,vai:"continua"},ko:{testo:"La voce vi mostra un ricordo che non è vostro. Si porta via il sapore dell'infanzia.",hp:-4,eco:3,xp:15,vai:"continua"}},
  {t:"Tagliatele la gola",ok:{testo:"La lama passa nel vuoto. La figura si dissolve. Poi, dalle vostre labbra, esce la sua voce. «Peccato».",xp:20,mostro:"eco_vivente",vai:"continua"}}]},
{id:"s5_riflesso_baratto",titolo:"Il riflesso che chiede",vis:"specchio",strati:[5],peso:2,
 testo:"Un Riflesso vi aspetta sul bordo di una pozza. Ha le vostre mani, le vostre cicatrici, ma sorride di più. Tiene una scheggia di lumite. «Un giorno solo. Lasciate che viva un giorno in vece vostra. Poi vi restituisco».",
 scelte:[
  {t:"Cedete un giorno di vita",ok:{testo:"Vi sentite più leggeri. Più tardi, perderete un giorno di memoria. Il Riflesso se ne va con le vostre mani.",lumite:70,eco:2,hp:-4,vai:"continua"}},
  {t:"Affrontatelo",ok:{testo:"Il Riflesso conosce ogni vostra mossa. Combatterlo è come combattere l'ultima volta che avete sbagliato.",xp:30,mostro:"riflesso",vai:"continua"}}]},
{id:"s5_coro_carne",titolo:"La parete che respira",vis:"coro",strati:[5],peso:2,
 testo:"Una parete di carne e cristallo si gonfia e si sgonfia a ritmo. In mezzo, centinaia di facce, tutte con gli occhi chiusi. Dal ventre di una, una vena di lumite pura cola come miele.",
 scelte:[
  {t:"Raccogliete il colaticcio con una fiala",prova:{stat:"AGI",cd:16},ok:{testo:"La fiala si riempie. Le facce, tutte insieme, aprono gli occhi. Vi osservano un secondo. Poi li richiudono.",lumite:80,eco:2,vai:"continua"},ko:{testo:"Una faccia vi morde la mano. Un altro bacio freddo vi attraversa il braccio.",hp:-6,lumite:40,eco:2,vai:"continua"}},
  {t:"Chiudete gli occhi alle facce",ok:{testo:"Una a una, con il pollice. Alla trentesima smettete. Il coro sospira, riconoscente, e una voce sola vi dice il vostro nome.",eco:3,xp:35,vai:"continua"}}]},
{id:"s5_nome_inciso",titolo:"Il vostro nome nella lumite",vis:"lumite",strati:[5],peso:2,
 testo:"Su una parete di lumite, il vostro nome è inciso a graffi regolari, all'altezza degli occhi. Sotto, altri nomi, fitti, in colonna. Ogni nome ha una data. La vostra è di oggi.",
 scelte:[
  {t:"Scalpellate il vostro nome",prova:{stat:"FOR",cd:17},ok:{testo:"La lumite si spacca e fa un rumore di dente. Il nome sparisce. Le sillabe vi restano nella bocca.",xp:35,hp:-4,eco:1,vai:"continua"},ko:{testo:"La lumite vi respinge con una scheggia al viso. Il nome non si scalfisce.",hp:-7,eco:2,vai:"continua"}},
  {t:"Leggete tutti i nomi sotto il vostro",ok:{testo:"Trentadue nomi. Uno è di vostra madre. Uno di vostro figlio, non ancora nato. Una data è domani.",eco:3,xp:40,vai:"continua"}}]},
{id:"s5_compagno_chiede",titolo:"Lasciami qui",vis:"ossa",strati:[5],peso:2,
 testo:"Un esploratore della vostra compagnia è caduto in ginocchio. Ha le mani piene di lumite viva che gli cresce nelle vene. Tira su la manica: il cristallo gli sale fino alla gola. «Lasciami. Non portarmi su. Ti prego».",
 scelte:[
  {t:"Uccidetelo con un colpo solo",prova:{stat:"FOR",cd:16},ok:{testo:"Cade con il sorriso di chi aspettava. La lumite nel petto si spegne piano. Ve ne dà un pezzo.",xp:30,lumite:60,eco:2,vai:"continua"},ko:{testo:"Non riuscite. Lui urla, voi gridate. Il colpo arriva dopo, brutto.",hp:-5,eco:3,xp:15,vai:"continua"}},
  {t:"Portatelo su di peso",prova:{stat:"FOR",cd:17},ok:{testo:"Pesa come un blocco di marmo. Lo trascinate per ore. Quando arrivate al bordo, non è più umano. Ma respira.",xp:40,hp:-5,eco:1,vai:"continua"},ko:{testo:"Cedete il fiato. Lo lasciate a metà strada. Vi grida dietro. Non vi giudicate.",hp:-6,eco:2,vai:"continua"}}]},
{id:"s1_nessa_nodi",titolo:"Uno, due, tre",vis:"corda",strati:[0,1,2],png:"nessa",peso:2,
 testo:"Gnese Cima si è fermata a metà di un ponte di corde. Ha le mani bianche sul passamano. Conta i nodi a voce alta: «Uno, due, tre». Sotto, il vuoto non ha fondo. «Non riesco. Tra i nodi, sento una voce».",
 scelte:[
  {t:"Passatele davanti, tenetele la mano",prova:{stat:"AGI",cd:12},ok:{testo:"Contate con lei. Al quarantesimo nodo smette di tremare. Dall'altra parte, dice: «Mio padre mi chiama. Non dirlo a nessuno».",xp:35,png:{id:"nessa",rel:1},vai:"continua"},ko:{testo:"Un'asse cede. Vi aggrappate in due alla stessa corda. Gnese non lascia la vostra mano, ma voi vi sbucciate i palmi.",hp:-5,xp:20,png:{id:"nessa",rel:1},vai:"continua"}},
  {t:"Ordinatele di smettere di contare",ok:{testo:"Gnese smette. Per un momento il suo viso è nudo. Attraversa da sola, rigida, senza dire una parola. Poi, a metà, ricomincia a contare.",eco:1,xp:15,png:{id:"nessa",rel:-1},vai:"continua"}}]},
/* ===== STRATI 6-11 ===== */
{id:"s6_sordo_lampada",titolo:'Un sordinato regge una lampada spenta',vis:"lanterna",strati:[6],peso:2,
 testo:'In un anfratto, un sordinato regge una lampada spenta con entrambe le mani. Vi guarda. La lampada è fredda, ma lui la porta come se fosse piena. Ti indica la strada con il mento, poi si tocca il petto.',
 scelte:[
  {t:'Accendete la lampada con la vostra lumite',ok:{testo:'Si accende. Per un attimo vedete il suo viso intero, giovane. Poi lui sparisce, e la lampada resta.',lumite:-25,xp:25,vai:"continua"}},
  {t:'Passate oltre',ok:{testo:'Dietro di voi, il suono di una mano che cade a terra.',eco:1,vai:"continua"}}]},
{id:"s6_tre_toccate",titolo:'Tre colpi sul muro',vis:"mano",strati:[6],peso:2,
 testo:"Tre colpi sul muro, ripetuti. Poi un quarto, più forte. Poi nulla. Qualcuno, dall'altra parte, vi sta chiamando a gesti.",
 scelte:[
  {t:'Rispondete con tre colpi',prova:{stat:'MEN',cd:13},ok:{testo:"Il muro risponde. Una porta si apre dove non c'era. Dietro, una scorta di candele.",lumite:60,xp:25,vai:"continua"},ko:{testo:'Il muro si tace. Qualcosa, dentro, ride senza suono.',eco:1,vai:"continua"}},
  {t:'Ignorate',ok:{testo:"I colpi continuano per un po', poi si fanno lenti.",xp:10,vai:"continua"}}]},
{id:"s7_tariffa",titolo:'Il pedaggio del ribasso',vis:"moneta",strati:[7],peso:2,
 testo:"Una figura nell'acqua vi tende la mano aperta. Con l'altra regge una piccola bilancia. «Un pedaggio per chi sale. Un peso per chi scende».",
 scelte:[
  {t:'Pagate trenta lumite',ok:{testo:'Annuisce, e vi lascia un sasso liscio. Scalda le mani.',lumite:-30,xp:25,vai:"continua"}},
  {t:'Rifiutate',prova:{stat:'FOR',cd:14},ok:{testo:'Lo spingete via. Affonda senza lamentarsi.',xp:25,vai:"continua"},ko:{testo:"Vi tira giù per un istante. L'acqua è fredda come una promessa.",hp:-5,vai:"continua"}}]},
{id:"s7_radici_voce",titolo:'Radici che sussurrano',vis:"radici",strati:[7],peso:2,
 testo:'Le radici vi toccano le spalle. Sussurrano nomi di persone che conoscete. Una di loro ha la voce di vostra madre.',
 scelte:[
  {t:'Ascoltate',ok:{testo:'Dice cose che non potevate sapere. Piangete senza capire perché.',eco:1,xp:35,vai:"continua"}},
  {t:'Tagliate le radici',ok:{testo:'Cola un liquido tiepido. Il sussurro si interrompe a metà di una parola.',xp:20,vai:"continua"}}]},
{id:"s8_ergastolano_chiede",titolo:'Il condannato a vita',vis:"volto",strati:[8],peso:2,
 testo:'Un uomo incatenato vi guarda dal fondo della cella. Non chiede la libertà. Chiede solo di sapere che anno è.',
 scelte:[
  {t:"Ditegli l'anno",ok:{testo:"Annuisce. Non è l'anno che sperava. Pianto lento, senza rumore.",xp:30,eco:1,vai:"continua"}},
  {t:'Mentite',ok:{testo:'Sorride, felice. Poi si addormenta con la testa sulle ginocchia.',xp:20,vai:"continua"}}]},
{id:"s8_chiave_vecchia",titolo:'Il portachiavi',vis:"corda",strati:[8],peso:2,
 testo:'Su un chiodo, un mazzo di chiavi di ferro nero. Nessuna è la stessa. Una porta vicina ha una serratura che le somiglia.',
 scelte:[
  {t:'Provate le chiavi',prova:{stat:'AGI',cd:14},ok:{testo:'Una gira. Dietro, un piccolo tesoro, e una candela accesa.',lumite:80,xp:25,vai:"continua"},ko:{testo:'Le chiavi tintinnano troppo. Qualcuno, in fondo alla galleria, si accorge di voi.',hp:-4,eco:1,vai:"continua"}},
  {t:'Lasciate il mazzo',ok:{testo:"Il mazzo ondeggia piano. Tintinna per un po' dopo che siete passati.",xp:10,vai:"continua"}}]},
{id:"s9_registro_riga",titolo:'Una riga lasciata a metà',vis:"lettera",strati:[9],peso:2,
 testo:"Su un leggio, un registro aperto. L'ultima riga è incompleta: «Il condannato…» e poi niente. La penna è ancora calda.",
 scelte:[
  {t:'Completate la riga',ok:{testo:'Scrivete un nome a caso. Si illumina. Lontano, un pianto cessa.',xp:30,eco:1,vai:"continua"}},
  {t:'Strappate la pagina',ok:{testo:'La pagina sanguina inchiostro. Un nome, da qualche parte, è libero.',xp:25,lumite:40,vai:"continua"}}]},
{id:"s9_cancellatore",titolo:'Il cancellatore',vis:"maschera",strati:[9],peso:2,
 testo:'Un uomo con una gomma nera strofina i nomi di una pagina. Dove passa, resta solo carta bianca. «Mi pagano a ore», dice, senza alzare gli occhi.',
 scelte:[
  {t:'Chiedete cosa cancella',ok:{testo:'«Chi non serve più. Chi è già morto due volte». Non vuole dire altro.',xp:30,vai:"continua"}},
  {t:'Offrite il vostro nome da cancellare',ok:{testo:'Si ferma. Per la prima volta alza la testa. «Non ancora», dice.',xp:40,eco:1,vai:"continua"}}]},
{id:"s10_gettato_saluta",titolo:'Un gettato che saluta',vis:"volto",strati:[10],peso:2,
 testo:'Una figura magra, le braccia troppo lunghe, si avvicina. Vi saluta con la mano, lentamente, come qualcuno che ha dimenticato come si fa.',
 scelte:[
  {t:'Salutate',ok:{testo:'Il gettato sorride. Vi offre qualcosa: un dente. Lo accettate.',xp:30,lumite:30,vai:"continua"}},
  {t:"Estraete l'arma",ok:{testo:'Non si difende. Cade in avanti, in ginocchio, e resta così.',xp:15,eco:1,vai:"continua"}}]},
{id:"s10_ossa_cantano",titolo:'Le ossa che cantano',vis:"ossa",strati:[10],peso:2,
 testo:'Il vento nel pozzo soffia tra le costole di un cadavere. Ne esce una melodia triste, perfetta, che sembra conoscervi.',
 scelte:[
  {t:'Cantate con lei',prova:{stat:'MEN',cd:14},ok:{testo:'Le ossa si accordano. La melodia vi accompagna a lungo, come una lanterna.',xp:35,eco:-1,vai:"continua"},ko:{testo:"Stonate. Il canto si interrompe. L'aria diventa fredda.",eco:1,vai:"continua"}},
  {t:'Spezzate la melodia',ok:{testo:'Le ossa cadono. Nel silenzio, sentite finalmente il vostro respiro.',xp:15,vai:"continua"}}]},
{id:"s11_voce_staccata",titolo:'Una voce senza bocca',vis:"coro",strati:[11],peso:2,
 testo:"Una voce fluttua nel buio, staccata dalla bocca che la pronunciava. Ripete una parola sola, sempre diversa. Dopo un po' capite che è il nome di qualcuno che vi ha voluto bene.",
 scelte:[
  {t:'Rispondete alla voce',ok:{testo:'La voce tace, soddisfatta. Si dissolve in un sospiro.',xp:40,eco:1,vai:"continua"}},
  {t:'Ignorate',ok:{testo:"La voce vi segue per un po'. Poi si perde in mezzo alle altre.",xp:15,eco:1,vai:"continua"}}]},
{id:"s11_candela_ultima",titolo:"L'ultima candela",vis:"lumite",strati:[11],peso:2,
 testo:'Su un ripiano, una candela accesa. Qualcuno la mantiene viva da molto tempo: la cera è fresca. Accanto, un pezzo di carta con una sola frase: «Per chi arriva fin qui».',
 scelte:[
  {t:'Prendete la candela',ok:{testo:'È calda in un modo che nessuna fiamma dovrebbe essere. Si spegne e si riaccende quando respirate.',lumite:100,xp:40,vai:"continua"}},
  {t:'Lasciate che bruci',ok:{testo:"Il fuoco si alza un po'. Come un cenno di riconoscenza.",xp:30,eco:-1,vai:"continua"}}]},
];
