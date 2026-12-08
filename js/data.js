/* Lo Squarcio — contenuti di gioco (carte, mostri, oggetti, eventi) */
(function(root){
const RAZZE={
 umano:{n:"Umano dell'Orlo",FOR:1,AGI:1,MEN:1,hp:3,t:"Nati nella città costruita sul bordo. Versatili e testardi: nessun punto debole, nessun dono speciale. Guadagnano il 10% di XP in più."},
 gravano:{n:"Gravano",FOR:3,AGI:0,MEN:0,hp:6,t:"Pelle di pietra viva, scesi dalle montagne quando lo Squarcio si aprì. Lenti, quasi impossibili da abbattere."},
 falenide:{n:"Falenide",FOR:0,AGI:3,MEN:1,hp:1,t:"Popolo dalle ali di polvere, vedono nel buio totale. Agili e fragili: +2 a evitare le trappole."},
 ombrita:{n:"Ombrita",FOR:0,AGI:1,MEN:3,hp:2,t:"Nati dentro lo Squarcio, da madri che scesero troppo. Scendendo prendono 1 Eco in meno. Gli altri non si fidano."}
};
const GILDE={
 lanterna:{n:"Lanterna di Ferro",stat:"FOR",hp:6,FOR:1,col:"#e0a040",t:"Avanguardia e scorta. Scendono per primi, risalgono per ultimi.",kit:["spada_lunga","scaglie","bende"],
  ab:[{lv:1,n:"Muro di Ferro",eco:1,t:"Tutta la compagnia +3 difesa fino al tuo prossimo turno.",fx:{tipo:"guardia",dif:3,tutti:true}},
      {lv:4,n:"Fendente",eco:1,t:"Attacco con +2 al tiro e +4 danni.",fx:{tipo:"colpo",tiro:2,danno:4}},
      {lv:7,n:"Grido di Guerra",eco:2,t:"Colpisci tutti i nemici.",fx:{tipo:"colpo",area:true}},
      {lv:10,n:"Ultima Lanterna",eco:2,t:"Attacco con +5 al tiro, danni raddoppiati.",fx:{tipo:"colpo",tiro:5,mult:2}}]},
 cartografi:{n:"Cartografi del Silenzio",stat:"AGI",hp:3,AGI:1,col:"#7fc8e0",t:"Esploratori. Conoscono i passaggi e sanno quando tacere.",kit:["arco_corto","cuoio","lanterna_lumite"],
  ab:[{lv:1,n:"Tiro Mirato",eco:1,t:"Attacco con +4 al tiro.",fx:{tipo:"colpo",tiro:4}},
      {lv:4,n:"Via Sicura",eco:1,t:"La compagnia fugge senza tirare.",fx:{tipo:"fuga"}},
      {lv:7,n:"Pioggia di Frecce",eco:2,t:"Colpisci tutti i nemici.",fx:{tipo:"colpo",area:true}},
      {lv:10,n:"Occhio del Fondo",eco:2,t:"Il colpo è sempre critico.",fx:{tipo:"colpo",critico:true}}]},
 mano:{n:"Mano Cinerea",stat:"MEN",hp:3,MEN:1,col:"#b0a090",t:"Cercatori di reliquie e alchimisti. Vendono tutto, a volte anche i compagni.",kit:["pugnale","guanti_amianto","fiala_esplosiva"],
  ab:[{lv:1,n:"Fiala Acida",eco:1,t:"Attacco con la Mente: 2d6 + Mente danni, ignora le corazze.",fx:{tipo:"colpo",stat:"MEN",dado:[2,6],ignora:true}},
      {lv:4,n:"Fiuto del Reperto",eco:1,t:"Se vincete questo scontro trovate un oggetto in più.",fx:{tipo:"fiuto"}},
      {lv:7,n:"Polvere Accecante",eco:2,t:"Tutti i nemici saltano il prossimo attacco.",fx:{tipo:"stordisci",tutti:true}},
      {lv:10,n:"Trasmutazione",eco:3,t:"4d8 danni, colpisce sempre.",fx:{tipo:"colpo",stat:"MEN",dado:[4,8],sicuro:true}}]},
 corda:{n:"Ordine della Corda",stat:"MEN",hp:4,MEN:1,col:"#e07a7a",t:"Guaritori e recuperatori. Nessuno resta giù se c'è una corda.",kit:["bastone","abiti_cerati","corda_benedetta"],
  ab:[{lv:1,n:"Ultimo Nodo",eco:1,t:"Cura l'alleato più ferito di 2d6 + Mente e gli toglie 1 Eco.",fx:{tipo:"cura",dado:[2,6],ecoMeno:1}},
      {lv:4,n:"Rialzare",eco:1,t:"Rialza un alleato a terra con metà vita.",fx:{tipo:"rialza"}},
      {lv:7,n:"Benedizione",eco:2,t:"Cura tutta la compagnia di 1d8 + Mente.",fx:{tipo:"cura",dado:[1,8],tutti:true}},
      {lv:10,n:"Corda dell'Anima",eco:1,t:"Toglie 3 Eco a ogni alleato.",fx:{tipo:"purifica",eco:3,tutti:true}}]},
 lame:{n:"Lame Spezzate",stat:"AGI",hp:4,AGI:1,col:"#a080e0",t:"Cacciatori di taglie. Colpiscono dove fa male.",kit:["due_pugnali","mantello_scuro","veleno_ragno"],
  ab:[{lv:1,n:"Colpo nell'Ombra",eco:1,t:"Attacco con +4 al tiro, critico già con 18.",fx:{tipo:"colpo",tiro:4,critDa:18}},
      {lv:4,n:"Lama Avvelenata",eco:1,t:"Attacco con 1d8 danni in più.",fx:{tipo:"colpo",extra:[1,8]}},
      {lv:7,n:"Danza delle Lame",eco:2,t:"Attacchi due volte.",fx:{tipo:"colpo",doppio:true}},
      {lv:10,n:"Esecuzione",eco:2,t:"Se il nemico è sotto metà vita e lo colpisci, muore.",fx:{tipo:"colpo",esecuzione:true}}]}
};
const STRATI=[
 {n:"La Calata",p:"0–250 m",eco:0,col:["#5d6e62","#1d2621"],t:"Porto sul bordo, gru, banchine, corde. Luce diurna tagliata dal vento.",fuga:10},
 {n:"Il Fondaco",p:"250–600 m",eco:0,col:["#695d4a","#201c15"],t:"Magazzini e dogane di mercanti stranieri scavati nella roccia.",fuga:11,req:"q1"},
 {n:"I Broli",p:"600 m – 1,2 km",eco:1,col:["#3a5e44","#111f16"],t:"Frutteti murati in fondo alla terra, luce diffusa e nebbia umida.",fuga:12},
 {n:"Il Caìgo",p:"1,2 – 2 km",eco:1,col:["#5a6b73","#141b20"],t:"Nebbia fitta, persone legate a una corda per non perdersi.",fuga:13,req:"q4"},
 {n:"Lo Stormo",p:"2 – 3,2 km",eco:1,col:["#6e5c3e","#1a150c"],t:"Torri campanarie sommerse, campane di bronzo illuminate solo da lanterne.",fuga:14,req:"q5"},
 {n:"Le Discenderie",p:"3,2 – 4,5 km",eco:2,col:["#4f463c","#14110e"],t:"Rampe di miniera, binari arrugginiti, carrelli nel buio delle lanterne.",fuga:14,req:"q6"},
 {n:"La Sordina",p:"4,5 – 6 km",eco:2,col:["#3c474a","#0e1214"],t:"Silenzio imposto, tutto attutito. Solo rare macchie di lumite.",fuga:15},
 {n:"Il Ribasso",p:"6 – 7,5 km",eco:2,col:["#2c424a","#0a1114"],t:"Gallerie basse allagate d'acqua nera, bagliori di lumite sotto il pelo.",fuga:16},
 {n:"L'Ergastolo",p:"7,5 – 9 km",eco:2,col:["#3e3232","#0d0a0a"],t:"Celle scavate nel banco, ceppi e catene. Una sola fonte di luce per scena.",fuga:16},
 {n:"La Matricola",p:"9 – 11 km",eco:3,col:["#3a3530","#0b0908"],t:"Registri di pietra, numeri incisi, nessun nome. Volti metà in ombra.",fuga:17},
 {n:"Il Kaiadas",p:"11 – 13 km",eco:3,col:["#2b1e24","#070507"],t:"La fossa dove si gettano i condannati. Quasi buio totale, solo lumite e sangue.",fuga:18},
 {n:"Il Baratro",p:"oltre",eco:3,col:["#1c1224","#050308"],t:"Il fondo, quasi buio assoluto. Prevale il nero pieno e l'appello del Coro.",fuga:19}
];
/* mostri: vita, atk (bonus al tiro), dif, danno [n,d,+], eco inflitta a colpo, abil */
const MOSTRI={
 /* 25 mostri di Baratro (strati 1..12 -> indici s:0..11) */
 topo_sentina:{n:"Topo di sentina",s:0,vita:8,atk:2,dif:10,danno:[1,4,1],eco:0,t:"Grosso come un cane, denti storti, puzza di banchina."},
 impiccato_gassa:{n:"Impiccato alla gassa",s:0,elite:1,vita:26,atk:4,dif:12,danno:[1,8,1],eco:1,t:"Pende dalla gassa del molo da cent'anni. Non è morto abbastanza."},
 pesatore_falso:{n:"Pesatore falso",s:1,vita:11,atk:3,dif:11,danno:[1,6,0],eco:0,abil:"ruba",t:"Fuso alle bilance doganali arrugginite. Ruba lumite a ogni colpo."},
 sigillo_vivo:{n:"Sigillo vivo",s:1,vita:12,atk:3,dif:12,danno:[1,6,1],eco:0,t:"Ammasso strisciante di ceralacca bollente e anelli di ferro."},
 potatore_senza_testa:{n:"Potatore senza testa",s:2,vita:15,atk:4,dif:12,danno:[1,8,0],eco:0,t:"Cesoie arrugginite e rami innestati che spuntano dal collo."},
 madre_brolo:{n:"Madre del Brolo",s:2,elite:1,vita:38,atk:5,dif:13,danno:[1,10,2],eco:1,abil:"rigenera",t:"Un tronco che respira nei frutteti murati. Ogni round ricresce di 4 vita."},
 barcaiolo_cieco:{n:"Barcaiolo cieco",s:3,vita:20,atk:5,dif:13,danno:[1,10,1],eco:0,t:"Getta lenze d'osso nella nebbia guidato da un'esca di lumite."},
 medusa_caigo:{n:"Medusa del Caìgo",s:3,vita:18,atk:5,dif:13,danno:[1,8,1],eco:0,abil:"veleno",t:"Traslucida, galleggia nel caìgo con mani umane appese ai filamenti."},
 caigo_che_cammina:{n:"Caìgo che cammina",s:3,elite:1,vita:44,atk:6,dif:14,danno:[2,6,1],eco:1,abil:"area",t:"Nebbia viva condensata attorno a corde e cadaveri."},
 battaglio_vivo:{n:"Battaglio vivo",s:4,vita:22,atk:6,dif:14,danno:[1,10,1],eco:1,t:"Battaglio di bronzo che striscia su catene spezzate e vibra nel cranio."},
 campanaro:{n:"Il Campanaro",s:4,elite:1,vita:66,atk:7,dif:16,danno:[2,8,3],eco:1,abil:"area",t:"Suona le campane annegate. Ogni rintocco è un ricordo che non è tuo."},
 mulo_cava:{n:"Mulo di cava",s:5,vita:24,atk:6,dif:14,danno:[2,6,1],eco:0,t:"Bestia da soma cieca fusa al giogo e alle cinghie di miniera."},
 carrello_senza_guida:{n:"Carrello senza guida",s:5,vita:26,atk:6,dif:15,danno:[2,6,2],eco:0,abil:"corazza",t:"Carrello di ferro lanciato sui binari, colmo di ossa e lumite."},
 il_muto:{n:"Il Muto",s:6,vita:26,atk:7,dif:15,danno:[2,6,1],eco:1,t:"Bocca cucita e orecchie sproporzionate: sente il battito del cuore."},
 sordinato:{n:"Sordinato",s:6,elite:1,vita:52,atk:7,dif:15,danno:[2,8,1],eco:1,abil:"doppio",t:"Predatore acustico sigillato nella cera, cassa toracica vuota."},
 annegato_ribasso:{n:"Annegato del Ribasso",s:7,vita:28,atk:7,dif:15,danno:[2,6,1],eco:0,abil:"veleno",t:"Gonfio d'acqua nera. Ha ancora lo stemma di gilda."},
 scimmia_radice:{n:"Scimmia-radice",s:7,vita:26,atk:7,dif:15,danno:[1,8,2],eco:0,abil:"doppio",t:"Scimmia pallida e cieca con arti allungati a radice. Attacca due volte."},
 ergastolano:{n:"Ergastolano",s:8,vita:32,atk:7,dif:16,danno:[2,6,2],eco:1,t:"Prigioniero inselvatichito che agita catene spezzate nel buio."},
 guardiano_ceppi:{n:"Guardiano dei ceppi",s:8,vita:36,atk:7,dif:16,danno:[2,6,2],eco:0,abil:"corazza",t:"Automa carceriere arrugginito che trascina ceppi di ferro."},
 matricolato:{n:"Matricolato",s:9,vita:34,atk:8,dif:16,danno:[2,8,1],eco:1,t:"Volto cancellato, pelle coperta di numeri incisi a coltello."},
 scrivano_matricola:{n:"Scrivano della Matricola",s:9,elite:1,vita:60,atk:8,dif:16,danno:[2,8,2],eco:1,abil:"doppio",t:"Cieco con troppe braccia: incide numeri vivi nella carne."},
 il_gettato:{n:"Il Gettato",s:10,vita:38,atk:8,dif:17,danno:[2,8,2],eco:1,t:"Ossa rotte e ricomposte storte: è caduto nel Kaiadas ed è risalito."},
 ossario_strisciante:{n:"Ossario strisciante",s:10,vita:40,atk:8,dif:17,danno:[2,8,2],eco:0,abil:"corazza",t:"Un ammasso di ossa che si trascina. Le prime 3 ferite di ogni colpo non contano."},
 voce_staccata:{n:"Voce staccata",s:11,vita:42,atk:9,dif:17,danno:[2,8,2],eco:2,t:"La tua voce, staccata da te nel buio assoluto. Ti chiama."},
 l_appello:{n:"L'Appello",s:11,elite:1,vita:85,atk:9,dif:17,danno:[3,8,2],eco:2,abil:"area",t:"Boss finale del Baratro. Migliaia di bocche che chiamano il tuo nome."},
 /* alias legacy per compatibilità con campagna e test esistenti */
 ratto:{n:"Ratto di cava",s:0,vita:8,atk:2,dif:10,danno:[1,4,1],eco:0,t:"Grosso come un cane, cieco, affamato."},
 ladro:{n:"Ladro di corde",s:0,vita:10,atk:3,dif:11,danno:[1,6,0],eco:0,abil:"ruba",t:"Un disperato che taglia le corde altrui. Se colpisce, ruba lumite."},
 cordaio:{n:"Il Cordaio Impiccato",s:0,vita:26,atk:4,dif:12,danno:[1,8,1],eco:1,t:"Pende dalla corda maestra da cent'anni. Non è morto abbastanza."},
 scimmia:{n:"Scimmia-radice",s:1,vita:14,atk:4,dif:12,danno:[1,6,1],eco:0,abil:"doppio",t:"Corre a testa in giù sui rami. Attacca due volte."},
 falco:{n:"Falco senz'occhi",s:1,vita:12,atk:6,dif:13,danno:[1,8,0],eco:0,t:"Caccia a orecchio. Non sbaglia quasi mai."},
 madre:{n:"Madre delle Radici",s:1,elite:1,vita:38,atk:5,dif:13,danno:[1,10,2],eco:1,abil:"rigenera",t:"Un tronco che respira. Ogni round ricresce di 4 vita."},
 corista:{n:"Corista vuoto",s:2,vita:18,atk:5,dif:13,danno:[1,8,1],eco:1,t:"Una tunica senza nessuno dentro. Canta, e il canto entra nella testa."},
 ossario:{n:"Ossario strisciante",s:2,vita:24,atk:5,dif:14,danno:[1,10,0],eco:0,abil:"corazza",t:"Un ammasso di ossa che si trascina. Le prime 3 ferite di ogni colpo non contano."},
 tessitore:{n:"Tessitore di Volti",s:2,vita:48,atk:6,dif:14,danno:[2,6,2],eco:1,abil:"doppio",t:"Indossa i volti degli esploratori scomparsi. Uno ti somiglia."},
 medusa:{n:"Medusa d'aria",s:3,vita:22,atk:6,dif:14,danno:[1,10,1],eco:0,abil:"veleno",t:"Galleggia nella nebbia. I filamenti bruciano a lungo: +1d4 danni."},
 pescatore:{n:"Pescatore cieco",s:3,vita:26,atk:6,dif:15,danno:[2,6,1],eco:0,t:"Getta lenze d'osso nella nebbia. Oggi ha abboccato qualcuno."},
 leviatano:{n:"Leviatano di Nebbia",s:3,vita:54,atk:6,dif:15,danno:[2,8,2],eco:1,abil:"area",t:"Solo una parte di lui emerge. Basta. Colpisce tutta la compagnia."},
 guardiano:{n:"Guardiano di bronzo",s:4,vita:34,atk:7,dif:16,danno:[2,6,2],eco:0,abil:"corazza",t:"Un automa del Primo Popolo. Obbedisce a ordini dati diecimila anni fa."},
 annegato:{n:"Annegato",s:4,vita:28,atk:7,dif:15,danno:[2,6,1],eco:0,abil:"veleno",t:"Era uno di voi. Ha ancora lo stemma di gilda."},
 eco_vivente:{n:"Eco vivente",s:5,vita:38,atk:8,dif:16,danno:[2,8,0],eco:1,t:"La tua voce, staccata da te. Ti chiama."},
 riflesso:{n:"Riflesso",s:5,vita:34,atk:8,dif:17,danno:[2,6,3],eco:1,abil:"doppio",t:"Ha la tua faccia e conosce le tue mosse."},
 chiamante:{n:"Ciò che chiama",s:5,elite:1,vita:85,atk:9,dif:17,danno:[3,8,2],eco:2,abil:"area",t:"Il fondo dello Squarcio. Conosce il tuo nome da prima che nascessi."}
};
/* oggetti: arma(stat, danno, tiro) armatura(dif) consumo(fx) reliquia(passiva) chiave */
const OGGETTI={
 pugnale:{n:"Pugnale",tipo:"arma",stat:"AGI",danno:[1,4],tiro:1,prezzo:10,rar:0},
 due_pugnali:{n:"Due pugnali",tipo:"arma",stat:"AGI",danno:[1,6],tiro:1,prezzo:25,rar:0},
 arco_corto:{n:"Arco corto",tipo:"arma",stat:"AGI",danno:[1,6],tiro:1,prezzo:25,rar:0},
 bastone:{n:"Bastone ferrato",tipo:"arma",stat:"FOR",danno:[1,6],tiro:0,prezzo:12,rar:0},
 spada_lunga:{n:"Spada lunga",tipo:"arma",stat:"FOR",danno:[1,8],tiro:0,prezzo:30,rar:0},
 ascia:{n:"Ascia da minatore",tipo:"arma",stat:"FOR",danno:[1,10],tiro:-1,prezzo:45,rar:1},
 falce:{n:"Falce d'osso",tipo:"arma",stat:"MEN",danno:[1,8],tiro:1,prezzo:60,rar:1},
 balestra:{n:"Balestra di gilda",tipo:"arma",stat:"AGI",danno:[1,10],tiro:1,prezzo:80,rar:2},
 lama_lumite:{n:"Lama di lumite",tipo:"arma",stat:"FOR",danno:[1,12],tiro:2,prezzo:150,rar:3},
 verga:{n:"Verga cantante",tipo:"arma",stat:"MEN",danno:[1,12],tiro:2,prezzo:150,rar:3},
 abiti_cerati:{n:"Abiti cerati",tipo:"armatura",dif:1,prezzo:8,rar:0},
 guanti_amianto:{n:"Guanti d'amianto",tipo:"armatura",dif:1,prezzo:10,rar:0},
 mantello_scuro:{n:"Mantello scuro",tipo:"armatura",dif:2,prezzo:20,rar:0},
 cuoio:{n:"Cuoio bollito",tipo:"armatura",dif:2,prezzo:25,rar:0},
 scaglie:{n:"Corazza a scaglie",tipo:"armatura",dif:3,prezzo:50,rar:1},
 piastre:{n:"Piastre del Primo Popolo",tipo:"armatura",dif:5,prezzo:170,rar:3},
 bende:{n:"Bende e unguenti",tipo:"consumo",fx:{cura:[1,6,2]},prezzo:8,rar:0,t:"Cura 1d6+2."},
 tonico:{n:"Tonico di muschio",tipo:"consumo",fx:{cura:[2,6,2]},prezzo:18,rar:0,t:"Cura 2d6+2."},
 elisir:{n:"Elisir di lumite",tipo:"consumo",fx:{cura:[4,6,0]},prezzo:55,rar:2,t:"Cura 4d6."},
 incenso:{n:"Incenso del tempio",tipo:"consumo",fx:{eco:2},prezzo:25,rar:1,t:"Toglie 2 Eco."},
 sale_nero:{n:"Sale nero",tipo:"consumo",fx:{eco:4},prezzo:70,rar:2,t:"Toglie 4 Eco."},
 fiala_aria:{n:"Fiala d'aria pura",tipo:"consumo",fx:{eco:1,cura:[1,6,0]},prezzo:25,rar:1,t:"Toglie 1 Eco e cura 1d6."},
 fiala_esplosiva:{n:"Fiala esplosiva",tipo:"consumo",fx:{bomba:[2,6,0]},prezzo:30,rar:0,combat:1,t:"2d6 danni a tutti i nemici."},
 veleno_ragno:{n:"Veleno di ragno-lume",tipo:"consumo",fx:{veleno:[1,8]},prezzo:18,rar:0,combat:1,t:"Il tuo prossimo colpo fa 1d8 danni in più."},
 corda_benedetta:{n:"Corda benedetta",tipo:"consumo",fx:{rialza:6},prezzo:30,rar:0,t:"Rialza un alleato a terra con 6 vita."},
 lanterna_lumite:{n:"Lanterna di lumite",tipo:"reliquia",fx:{trappole:2},prezzo:35,rar:0,t:"+2 contro le trappole."},
 bussola:{n:"Bussola d'osso",tipo:"reliquia",fx:{eventi:2},prezzo:45,rar:1,t:"+2 nelle prove degli eventi."},
 campanella:{n:"Campanella d'osso",tipo:"reliquia",fx:{protezione:1},prezzo:60,rar:2,t:"I mostri hanno −1 al tiro contro di te."},
 dente:{n:"Dente di gigante",tipo:"reliquia",fx:{danno:1},prezzo:60,rar:2,t:"+1 danni a ogni colpo."},
 moneta:{n:"Moneta senza volto",tipo:"reliquia",fx:{lumite:1},prezzo:80,rar:3,t:"Trovi il 50% di lumite in più."},
 amuleto:{n:"Amuleto di sale",tipo:"reliquia",fx:{ecoScudo:1},prezzo:90,rar:3,t:"Scendendo prendi 1 Eco in meno."},
 moschettone:{n:"Moschettone del Primo Cordaio",tipo:"chiave",t:"Apre la discesa alla Foresta Capovolta."},
 cristallo:{n:"Cristallo di lumite cantante",tipo:"chiave",t:"Vibra vicino alla Porta senza Cardini."},
 diario:{n:"Diario di Maren la Cieca",tipo:"chiave",t:"Indica la via per la Porta senza Cardini."},
 maschera_tessitore:{n:"Maschera del Tessitore",tipo:"reliquia",fx:{protezione:1},t:"Trofeo di caccia. I mostri hanno −1 al tiro contro di te."},
 chiave_osso:{n:"Chiave d'osso del Cantore",tipo:"chiave",t:"Apre la discesa al Mare di Nebbia."},
 maschera_branchia:{n:"Maschera di branchia",tipo:"chiave",t:"Permette di respirare oltre il Mare di Nebbia."},
 battaglio:{n:"Battaglio della Prima Campana",tipo:"chiave",t:"Zittisce le campane: apre la via al Fondo."},
 nome_fondo:{n:"Il Nome del Fondo",tipo:"chiave",t:"Avete visto il fondo. Siete leggenda."}
};
/* eventi: ogni opzione ha prova facoltativa (stat, cd) ed effetti ok/ko.
   effetti: hp, eco, lumite, xp (al capo-cordata, o a tutti con tutti:1), oggetto ("caso" o id), mostro (1 = scontro) */
const EVENTI=[
 {id:"pozzo",n:"Il pozzo che sussurra",t:"Un pozzo nel pozzo. Dal buio arrivano parole quasi comprensibili.",o:[
  {n:"Ascolta",stat:"MEN",cd:12,ok:{xp:20,oggetto:"caso",r:"Le parole indicano un nascondiglio."},ko:{eco:2,r:"Le parole ti restano in testa."}},
  {n:"Getta una moneta",ok:{lumite:-5,eco:-1,tutti:1,r:"Il sussurro tace. Vi sentite più leggeri."}}]},
 {id:"cadavere",n:"Un esploratore caduto",t:"Lo stemma è di un'altra gilda. Lo zaino è ancora pieno.",o:[
  {n:"Fruga nello zaino",stat:"MEN",cd:11,ok:{oggetto:"caso",lumite:15,r:"Bottino pulito."},ko:{mostro:1,r:"Qualcosa stava già mangiando qui."}},
  {n:"Dagli sepoltura",ok:{eco:-1,tutti:1,r:"Un gesto umano, quaggiù, scalda."}}]},
 {id:"ponte",n:"Ponte di corde marce",t:"L'unico passaggio è un ponte che oscilla sul vuoto.",o:[
  {n:"Attraversa di corsa",stat:"AGI",cd:13,ok:{xp:15,r:"Arrivi dall'altra parte e fissi la corda per gli altri."},ko:{hp:-6,r:"Un'asse cede: ti salvi per un pelo."}},
  {n:"Rinforzalo prima",stat:"FOR",cd:12,ok:{xp:10,tutti:1,r:"Passate tutti in sicurezza."},ko:{hp:-3,tutti:1,r:"Il ponte cede a metà: tutti si feriscono."}}]},
 {id:"bambina",n:"Una bambina che chiede aiuto",t:"Una voce di bambina dal buio: «Mi sono persa». Quaggiù non ci sono bambini.",o:[
  {n:"Seguila",stat:"MEN",cd:14,ok:{oggetto:"raro",r:"Ti porta a un altare pieno di reperti, poi svanisce."},ko:{eco:3,r:"Ti ritrovano mentre parli da solo."}},
  {n:"Tira dritto",ok:{eco:1,tutti:1,r:"La voce piange finché non è lontana."}}]},
 {id:"funghi",n:"Funghi luminosi",t:"Un prato di funghi che pulsa piano di luce verde.",o:[
  {n:"Mangiali",stat:"FOR",cd:11,ok:{hp:8,tutti:1,r:"Sanno di terra e di menta. Vi sentite meglio."},ko:{eco:2,r:"Vedi colori che non esistono."}},
  {n:"Raccoglili",ok:{oggetto:"tonico",r:"Ne fai un tonico."}}]},
 {id:"altare",n:"Altare d'ossa",t:"Un altare costruito con ossa di molte specie. Sopra, offerte di lumite.",o:[
  {n:"Prega",stat:"MEN",cd:13,ok:{eco:-2,tutti:1,r:"Il silenzio dopo la preghiera è il primo vero silenzio da giorni."},ko:{eco:2,r:"Qualcosa risponde alla preghiera."}},
  {n:"Prendi le offerte",ok:{lumite:30,eco:1,tutti:1,r:"Lumite facile. Troppo facile."}}]},
 {id:"crollo",n:"Crollo",t:"La parete trema. Sassi, poi massi.",o:[
  {n:"Corri avanti",stat:"AGI",cd:12,ok:{xp:10,r:"Ce la fai."},ko:{hp:-5,r:"Un masso ti prende di striscio."}},
  {n:"Fai da scudo agli altri",stat:"FOR",cd:13,ok:{xp:25,r:"Regge tutto la tua schiena."},ko:{hp:-8,r:"Regge, ma a caro prezzo."}}]},
 {id:"specchio",n:"Lo specchio d'acqua nera",t:"Una pozza perfettamente immobile. Il tuo riflesso arriva un attimo in ritardo.",o:[
  {n:"Guarda a lungo",stat:"MEN",cd:15,ok:{xp:40,eco:-1,r:"Il riflesso ti mostra la strada."},ko:{eco:3,r:"Il riflesso sorride. Tu no."}},
  {n:"Rompi la superficie",ok:{mostro:1,r:"Qualcosa esce dall'acqua."}}]},
 {id:"nido",n:"Nido abbandonato",t:"Uova grandi come teste, tiepide. Forse non così abbandonato.",o:[
  {n:"Prendi un uovo",stat:"AGI",cd:12,ok:{lumite:35,r:"Le uova di questa specie valgono oro in città."},ko:{mostro:1,r:"La madre torna."}},
  {n:"Allontanati piano",ok:{r:"Nessuno vi segue."}}]},
 {id:"canto",n:"Canto nella nebbia",t:"Una melodia che conosci, ma che non hai mai sentito.",o:[
  {n:"Seguila",stat:"MEN",cd:14,ok:{oggetto:"caso",xp:20,r:"Porta a un deposito dimenticato."},ko:{eco:2,hp:-4,r:"Ti risvegli con le mani sanguinanti."}},
  {n:"Tappati le orecchie",ok:{r:"Il canto si allontana."}}]},
 {id:"statua",n:"La statua che piange",t:"Una statua del Primo Popolo. Dagli occhi cola acqua chiara.",o:[
  {n:"Bevi le lacrime",stat:"MEN",cd:12,ok:{hp:10,tutti:1,r:"Acqua dolcissima."},ko:{eco:2,r:"Sapevano di sale e di ricordi."}},
  {n:"Scalfisci la lumite",stat:"FOR",cd:13,ok:{lumite:40,r:"Un bel pezzo."},ko:{hp:-6,r:"La statua ti cade addosso."}}]},
 {id:"rivali",n:"Una compagnia rivale",t:"Esploratori di un'altra gilda, stanchi e carichi di bottino.",o:[
  {n:"Commercia",ok:{lumite:-20,oggetto:"caso",r:"Scambio onesto, almeno sembra."}},
  {n:"Derubali di notte",stat:"AGI",cd:15,ok:{lumite:50,r:"Spariscono senza accorgersene."},ko:{mostro:1,r:"Erano svegli."}}]},
 {id:"gravita",n:"Gravità capovolta",t:"Il pavimento è sopra di voi. Per proseguire bisogna cadere verso l'alto.",o:[
  {n:"Lasciati cadere",stat:"AGI",cd:13,ok:{xp:25,r:"Atterri in piedi sul soffitto."},ko:{hp:-7,r:"Atterri di faccia."}},
  {n:"Cerca un'altra via",ok:{eco:1,tutti:1,r:"Ore di giri a vuoto nel buio."}}]},
 {id:"porta",n:"Una porta chiusa",t:"Una porta di ferro nella roccia viva. Nessuna serratura.",o:[
  {n:"Sfondala",stat:"FOR",cd:14,ok:{oggetto:"raro",r:"Un ripostiglio intatto."},ko:{hp:-4,r:"La spalla si arrende prima della porta."}},
  {n:"Lascia stare",ok:{r:"Alcune porte vanno lasciate chiuse."}}]},
 {id:"nome",n:"Qualcuno sussurra il tuo nome",t:"La voce è di tua madre. Tua madre è a casa, in superficie.",o:[
  {n:"Rispondi",stat:"MEN",cd:16,ok:{xp:50,r:"La voce tace. Hai vinto qualcosa."},ko:{eco:4,r:"Ora lei sa dove sei."}},
  {n:"Non rispondere",ok:{eco:1,r:"Ti chiama per ore."}}]},
 {id:"campo",n:"Accampamento abbandonato",t:"Tende, braci ancora calde, nessuno.",o:[
  {n:"Riposa qui",ok:{hp:6,eco:1,tutti:1,r:"Dormite. Qualcuno, nel sonno, parla con una voce non sua."}},
  {n:"Saccheggia",stat:"MEN",cd:11,ok:{lumite:25,oggetto:"caso",r:"Provviste e lumite."},ko:{mostro:1,r:"I proprietari tornano. Cambiati."}}]},
 {id:"fiume",n:"Fiume di lumite liquida",t:"Un torrente che brilla. Toccarlo brucia, ma vale una fortuna.",o:[
  {n:"Attingi",stat:"AGI",cd:14,ok:{lumite:60,r:"Una fiala piena."},ko:{hp:-8,eco:1,r:"Ustione profonda."}},
  {n:"Aggira il fiume",ok:{r:"Più lungo, più sicuro."}}]},
 {id:"diario_v",n:"Pagine sparse",t:"Fogli di un diario di gilda, inchiodati alla roccia.",o:[
  {n:"Leggi",stat:"MEN",cd:10,ok:{xp:20,tutti:1,r:"Consigli di chi è sceso prima."},ko:{eco:1,r:"L'ultima pagina è scritta con le unghie."}},
  {n:"Bruciale per scaldarvi",ok:{hp:4,tutti:1,r:"Un po' di calore."}}]}
];
const TRAPPOLE=[
 {id:"rete",n:"Rete di corde",stat:"AGI",cd:11,danno:[1,6,0],eco:0,t:"Una rete cade dall'alto."},
 {id:"lastra",n:"Lastra cedevole",stat:"AGI",cd:12,danno:[2,4,0],eco:0,t:"Il pavimento si apre sotto i piedi."},
 {id:"spore",n:"Nube di spore",stat:"FOR",cd:12,danno:[1,4,0],eco:1,t:"Funghi esplodono in una nube dolciastra."},
 {id:"lame",n:"Lame nascoste",stat:"AGI",cd:13,danno:[2,6,0],eco:0,t:"Lame d'osso scattano dalle pareti."},
 {id:"campana",n:"Campana dell'Eco",stat:"MEN",cd:13,danno:[0,0,0],eco:2,t:"Un rintocco che risuona dentro il cranio."},
 {id:"gas",n:"Sacca di nebbia",stat:"FOR",cd:14,danno:[2,6,0],eco:0,t:"Nebbia densa che toglie il respiro."},
 {id:"mani",n:"Ossa che afferrano",stat:"FOR",cd:13,danno:[1,8,0],eco:0,t:"Mani scheletriche escono dal terreno."},
 {id:"riflessi",n:"Galleria di riflessi",stat:"MEN",cd:15,danno:[1,6,0],eco:2,t:"Cento te stessi ti guardano. Uno si muove."}
];
/* missioni: tipo "prova" (stanza missione con prova) o "elite" (stanza missione con mostro élite) */
const MISSIONI=[
 {id:"q1",n:"La corda spezzata",s:0,tipo:"prova",stat:"MEN",cd:12,ogg:"moschettone",req:[],premio:{lumite:30,fama:2},t:"La corda maestra della Gola si è spezzata. Trovate il moschettone originale caduto nel muschio: senza, le gilde non vi autorizzano a scendere oltre."},
 {id:"q2",n:"Lumite che canta",s:1,tipo:"prova",stat:"MEN",cd:13,ogg:"cristallo",req:["q1"],premio:{lumite:50,fama:2},t:"Tra le radici della Foresta Capovolta c'è un cristallo che vibra. Gli studiosi dicono che risponde a una porta."},
 {id:"q3",n:"Il diario di Maren",s:1,tipo:"prova",stat:"AGI",cd:13,ogg:"diario",req:["q1"],premio:{lumite:50,fama:2},t:"Maren scese quarant'anni fa e tornò senza occhi. Il suo diario indica dove si trova la Porta senza Cardini."},
 {id:"q8",n:"Taglia: il Tessitore di Volti",s:2,tipo:"elite",mostro:"tessitore",ogg:"maschera_tessitore",req:["q1"],premio:{lumite:120,fama:3},t:"Una creatura che indossa i volti degli esploratori scomparsi. Ricompensa altissima dalla Mano Cinerea."},
 {id:"q4",n:"La porta senza cardini",s:2,tipo:"prova",stat:"MEN",cd:15,ogg:"chiave_osso",req:["q2","q3"],premio:{lumite:80,fama:3},t:"Con il diario trovate la porta, con il cristallo la fate cantare. Dietro c'è la chiave per il Mare di Nebbia."},
 {id:"q5",n:"Respirare la nebbia",s:3,tipo:"prova",stat:"AGI",cd:16,ogg:"maschera_branchia",req:["q4"],premio:{lumite:120,fama:3},t:"Nel Mare di Nebbia si soffoca. Un relitto di gilda conserva l'unica maschera che filtra l'aria."},
 {id:"q6",n:"Le campane annegate",s:4,tipo:"elite",mostro:"campanaro",ogg:"battaglio",req:["q5"],premio:{lumite:200,fama:4},t:"Le campane del Primo Popolo suonano da sole. Fermarle significa abbattere chi le suona."},
 {id:"q7",n:"Quello che chiama",s:5,tipo:"elite",mostro:"chiamante",ogg:"nome_fondo",req:["q6"],premio:{lumite:500,fama:10},t:"Il finale della campagna. Scendete fino in fondo e affrontate ciò che chiama."}
];
const FAMA=[{min:0,n:"Corda Grezza"},{min:4,n:"Corda Tesa"},{min:10,n:"Corda d'Acciaio"},{min:18,n:"Corda d'Oro"},{min:30,n:"Leggenda dell'Orlo"}];
const STANZE={
 ingresso:{n:"Ingresso",ic:"⌂"},mostro:{n:"Mostro"},elite:{n:"Élite"},reperto:{n:"Reperto"},evento:{n:"Evento"},
 trappola:{n:"Trappola"},riposo:{n:"Riposo"},mercante:{n:"Mercante"},missione:{n:"Missione"},fondo:{n:"Guardiano"}
};
const D={RAZZE,GILDE,STRATI,MOSTRI,OGGETTI,EVENTI,TRAPPOLE,MISSIONI,FAMA,STANZE};
if(typeof module!=='undefined')module.exports=D;else root.SQ_DATA=D;
})(this);
