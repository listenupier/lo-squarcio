/* Il Baratro — contenuti di gioco (carte, mostri, oggetti, eventi) */
(function(root){
/* Razze: 24, derivate da razze.js (id, nome, strato, bonus) + tratti passivi */
const _RZ=(typeof module!=='undefined')?require('./razze.js'):root.SQ_RAZZE;
const TRATTI={
 calatini:{xp:.1,hp:-2,txt:"Forza: +10% esperienza. Debolezza: −2 vita."},
 camalli:{hp:6,dif:-1,txt:"Forza: +6 vita. Debolezza: −1 difesa."},
 fondachieri:{lumite:.2,tiro:-1,txt:"Forza: +20% lumite trovata. Debolezza: −1 al tiro."},
 dragomanni:{sconto:.15,hp:-2,txt:"Forza: −15% sui prezzi. Debolezza: −2 vita."},
 brolanti:{curaRic:2,dif:-1,txt:"Forza: le cure ricevute danno +2. Debolezza: −1 difesa."},
 innestati:{hp:4,ecoPiu:1,txt:"Forza: +4 vita. Debolezza: +1 Eco a ogni discesa."},
 caighi:{fuga:2,danno:-1,txt:"Forza: +2 per fuggire. Debolezza: −1 danno."},
 falenidi:{trappole:2,dif:1,hp:-3,txt:"Forza: +2 contro le trappole, +1 difesa. Debolezza: −3 vita."},
 campanati:{danno:1,fuga:-2,txt:"Forza: +1 danno. Debolezza: −2 per fuggire."},
 stormiti:{tiro:1,hp:-2,txt:"Forza: +1 al tiro. Debolezza: −2 vita."},
 cavatori:{danno:1,hp:2,fuga:-2,txt:"Forza: +1 danno, +2 vita. Debolezza: −2 per fuggire."},
 mulattieri:{hp:4,xp:-.1,txt:"Forza: +4 vita. Debolezza: −10% esperienza."},
 sordinati:{ecoMeno:1,tiro:-1,txt:"Forza: −1 Eco a ogni discesa. Debolezza: −1 al tiro."},
 tacenti:{critDa:19,hp:-2,txt:"Forza: critico già con 19. Debolezza: −2 vita."},
 ribassini:{fuga:2,dif:1,danno:-1,txt:"Forza: +2 per fuggire, +1 difesa. Debolezza: −1 danno."},
 pantanari:{hp:3,curaRic:1,dif:-1,txt:"Forza: +3 vita, cure ricevute +1. Debolezza: −1 difesa."},
 ergastolani:{danno:2,dif:-1,lumite:-.1,txt:"Forza: +2 danno. Debolezza: −1 difesa, −10% lumite."},
 ceppati:{dif:2,fuga:-2,tiro:-1,txt:"Forza: +2 difesa. Debolezza: −2 per fuggire, −1 al tiro."},
 matricolati:{xp:.15,hp:-2,txt:"Forza: +15% esperienza. Debolezza: −2 vita."},
 cifrati:{tiro:1,dif:1,ecoPiu:1,txt:"Forza: +1 al tiro, +1 difesa. Debolezza: +1 Eco a ogni discesa."},
 gettati:{hp:6,tiro:-1,txt:"Forza: +6 vita. Debolezza: −1 al tiro."},
 ossuti:{dif:2,curaRic:-2,txt:"Forza: +2 difesa. Debolezza: le cure ricevute danno −2."},
 tumari:{ecoMeno:1,danno:-1,txt:"Forza: −1 Eco a ogni discesa. Debolezza: −1 danno."},
 uruli:{ecoMeno:1,danno:1,hp:-3,txt:"Forza: −1 Eco a ogni discesa, +1 danno. Debolezza: −3 vita."}
};
const RAZZE=Object.fromEntries(_RZ.map(r=>{const t=TRATTI[r.id]||{};const {txt,...fx}=t;
 return [r.id,{n:r.nome,FOR:r.FOR,AGI:r.AGI,MEN:r.MEN,hp:r.hp,strato:r.strato,t:r.descrizione,tratto:txt||'',fx}]}));
/* nomi vecchi (salvataggi e contenuti precedenti) -> nomi nuovi */
const RAZZA_ALIAS={umano:'calatini',gravano:'cavatori',falenide:'falenidi',ombrita:'tumari'};
const GILDA_ALIAS={lanterna:'cavatore',cartografi:'cordaio',mano:'lumitaro',corda:'cerusico',lame:'scorticatore'};

/* Classi: 12. Ogni classe ha 4 abilità dai livelli 1, 4, 7, 10. */
const RUOLI={
 tank:[[1,1,"Tutta la compagnia +3 difesa fino al tuo prossimo turno.",{tipo:"guardia",dif:3,tutti:true}],[4,1,"Attacco con +2 al tiro e +4 danni.",{tipo:"colpo",tiro:2,danno:4}],[7,2,"Colpisci tutti i nemici.",{tipo:"colpo",area:true}],[10,2,"Attacco con +5 al tiro, danni raddoppiati.",{tipo:"colpo",tiro:5,mult:2}]],
 ariete:[[1,1,"Attacco con +1 al tiro e +3 danni.",{tipo:"colpo",tiro:1,danno:3}],[4,1,"Tutta la compagnia +3 difesa fino al tuo prossimo turno.",{tipo:"guardia",dif:3,tutti:true}],[7,2,"Colpisci tutti i nemici.",{tipo:"colpo",area:true}],[10,2,"Attacco con +4 al tiro, danni raddoppiati.",{tipo:"colpo",tiro:4,mult:2}]],
 scout:[[1,1,"Attacco con +4 al tiro.",{tipo:"colpo",tiro:4}],[4,1,"La compagnia fugge senza tirare.",{tipo:"fuga"}],[7,2,"Colpisci tutti i nemici.",{tipo:"colpo",area:true}],[10,2,"Il colpo è sempre critico.",{tipo:"colpo",critico:true}]],
 scout2:[[1,1,"Se vincete questo scontro trovate un oggetto in più.",{tipo:"fiuto"}],[4,1,"Attacco con +4 al tiro.",{tipo:"colpo",tiro:4}],[7,2,"La compagnia fugge senza tirare.",{tipo:"fuga"}],[10,2,"Il colpo è sempre critico.",{tipo:"colpo",critico:true}]],
 arcano:[[1,1,"Attacco con la Mente: 2d6 + Mente danni, ignora le corazze.",{tipo:"colpo",stat:"MEN",dado:[2,6],ignora:true}],[4,1,"Se vincete questo scontro trovate un oggetto in più.",{tipo:"fiuto"}],[7,2,"Tutti i nemici saltano il prossimo attacco.",{tipo:"stordisci",tutti:true}],[10,3,"4d8 danni, colpisce sempre.",{tipo:"colpo",stat:"MEN",dado:[4,8],sicuro:true}]],
 arcano2:[[1,1,"Tutti i nemici saltano il prossimo attacco.",{tipo:"stordisci",tutti:true}],[4,1,"Attacco con la Mente: 2d6 + Mente danni, ignora le corazze.",{tipo:"colpo",stat:"MEN",dado:[2,6],ignora:true}],[7,2,"La compagnia fugge senza tirare.",{tipo:"fuga"}],[10,3,"4d8 danni, colpisce sempre.",{tipo:"colpo",stat:"MEN",dado:[4,8],sicuro:true}]],
 arcano3:[[1,1,"Se vincete questo scontro trovate un oggetto in più.",{tipo:"fiuto"}],[4,1,"Attacco con la Mente: 2d6 + Mente danni, ignora le corazze.",{tipo:"colpo",stat:"MEN",dado:[2,6],ignora:true}],[7,2,"Tutti i nemici saltano il prossimo attacco.",{tipo:"stordisci",tutti:true}],[10,3,"4d8 danni, colpisce sempre.",{tipo:"colpo",stat:"MEN",dado:[4,8],sicuro:true}]],
 cura:[[1,1,"Cura l'alleato più ferito di 2d6 + Mente e gli toglie 1 Eco.",{tipo:"cura",dado:[2,6],ecoMeno:1}],[4,1,"Rialza un alleato a terra con metà vita.",{tipo:"rialza"}],[7,2,"Cura tutta la compagnia di 1d8 + Mente.",{tipo:"cura",dado:[1,8],tutti:true}],[10,1,"Toglie 3 Eco a ogni alleato.",{tipo:"purifica",eco:3,tutti:true}]],
 cura2:[[1,1,"Rialza un alleato a terra con metà vita.",{tipo:"rialza"}],[4,1,"Cura l'alleato più ferito di 2d6 + Mente e gli toglie 1 Eco.",{tipo:"cura",dado:[2,6],ecoMeno:1}],[7,2,"Cura tutta la compagnia di 1d8 + Mente.",{tipo:"cura",dado:[1,8],tutti:true}],[10,1,"Toglie 3 Eco a ogni alleato.",{tipo:"purifica",eco:3,tutti:true}]],
 coro:[[1,1,"Tutta la compagnia +2 difesa fino al tuo prossimo turno.",{tipo:"guardia",dif:2,tutti:true}],[4,1,"Cura tutta la compagnia di 1d6 + Mente.",{tipo:"cura",dado:[1,6],tutti:true}],[7,2,"Rialza un alleato a terra con metà vita.",{tipo:"rialza"}],[10,1,"Toglie 3 Eco a ogni alleato.",{tipo:"purifica",eco:3,tutti:true}]],
 lama:[[1,1,"Attacco con +4 al tiro, critico già con 18.",{tipo:"colpo",tiro:4,critDa:18}],[4,1,"Attacco con 1d8 danni in più.",{tipo:"colpo",extra:[1,8]}],[7,2,"Attacchi due volte.",{tipo:"colpo",doppio:true}],[10,2,"Se il nemico è sotto metà vita e lo colpisci, muore.",{tipo:"colpo",esecuzione:true}]],
 lama2:[[1,1,"Attacco con +3 al tiro e +3 danni.",{tipo:"colpo",tiro:3,danno:3}],[4,1,"Attacco con 1d8 danni in più.",{tipo:"colpo",extra:[1,8]}],[7,2,"Se il nemico è sotto metà vita e lo colpisci, muore.",{tipo:"colpo",esecuzione:true}],[10,2,"Attacchi due volte.",{tipo:"colpo",doppio:true}]]
};
const mk=(ruolo,nomi)=>RUOLI[ruolo].map((r,i)=>({lv:r[0],n:nomi[i],eco:r[1],t:r[2],fx:r[3]}));
/* fam = famiglia di icone/emblema SVG usata come ripiego se manca l'immagine */
const GILDE={
 cerusico:{n:"Cerusico",stat:"MEN",hp:4,MEN:1,col:"#e07a7a",fam:"corda",t:"Chirurgo di porto, cura tagliando. Nessuno resta giù se c'è un ago.",kit:["pugnale","abiti_cerati","bende"],ab:mk("cura",["Ultimo Punto","Rimettere in piedi","Giro di Bende","Sala Operatoria"])},
 laudese:{n:"Laudese",stat:"MEN",hp:4,MEN:1,col:"#d8b86a",fam:"corda",t:"Canta le laudi della compagnia. La voce tiene insieme chi sta per cedere.",kit:["verga","abiti_cerati","incenso"],ab:mk("coro",["Lauda di Scudo","Salmodia","Voce che Rialza","Coro Pieno"])},
 campanaro:{n:"Campanaro",stat:"FOR",hp:5,FOR:1,col:"#c9a24a",fam:"lanterna",t:"Suona a martello. Ogni rintocco pesa quanto un colpo.",kit:["falce","scaglie","bende"],ab:mk("ariete",["Rintocco","Cordone Teso","Stormo","Campana a Morto"])},
 cordaio:{n:"Cordaio",stat:"AGI",hp:3,AGI:1,col:"#7fc8e0",fam:"cartografi",t:"Lavora le corde della Calata. Sa legare, issare e tagliare al momento giusto.",kit:["arco_corto","cuoio","lanterna_lumite"],ab:mk("scout",["Capo Teso","Via Sicura","Rete di Cime","Ultimo Nodo"])},
 smoccolatore:{n:"Smoccolatore",stat:"MEN",hp:3,MEN:1,col:"#b0a090",fam:"mano",t:"Spegne i lumi. Quello che non si vede non può colpirti.",kit:["pugnale","mantello_scuro","fiala_aria"],ab:mk("arcano2",["Spegni il Lume","Moccolo Incandescente","Uscita nel Buio","Sala al Buio"])},
 cavatore:{n:"Cavatore",stat:"FOR",hp:6,FOR:1,col:"#e0a040",fam:"lanterna",t:"Viene dal Ribasso. Mani da cava, schiena da bestia da soma.",kit:["ascia","scaglie","bende"],ab:mk("tank",["Puntello","Colpo di Piccone","Frana","Ultimo Filone"])},
 fondachiere:{n:"Fondachiere",stat:"AGI",hp:3,AGI:1,col:"#a98f5a",fam:"cartografi",t:"Mercante di fondaco. Conosce il prezzo di ogni cosa, e di ogni persona.",kit:["balestra","cuoio","tonico"],ab:mk("scout2",["Occhio per il Prezzo","Tiro Calcolato","Uscita di Dogana","Saldo in Sangue"])},
 scorticatore:{n:"Scorticatore",stat:"AGI",hp:4,AGI:1,col:"#a080e0",fam:"lame",t:"Mastro di pelle. Colpisce dove la carne è già aperta.",kit:["due_pugnali","mantello_scuro","veleno_ragno"],ab:mk("lama",["Primo Taglio","Lama Avvelenata","Danza di Coltelli","Pelle a Pelle"])},
 confessore:{n:"Confessore",stat:"MEN",hp:3,MEN:1,col:"#c8b0a0",fam:"mano",t:"Ascolta e conosce i segreti. Chi si è confessato non ha più difese.",kit:["bastone","abiti_cerati","sale_nero"],ab:mk("arcano3",["Orecchio al Pertugio","Parola Acida","Silenzio Imposto","Assoluzione Nera"])},
 cucitore:{n:"Cucitore",stat:"MEN",hp:5,MEN:1,col:"#d09a8a",fam:"corda",t:"Ricuce corpi e morti. L'ago non fa differenza.",kit:["pugnale","cuoio","bende"],ab:mk("cura2",["Punto Alzato","Filo Doppio","Cucitura Lunga","Ultima Cucitura"])},
 lumitaro:{n:"Lumitaro",stat:"MEN",hp:3,MEN:1,col:"#5fe0bf",fam:"mano",t:"Vive della lumite. La brucia dentro di sé, a prezzo del proprio nome.",kit:["pugnale","guanti_amianto","fiala_esplosiva"],ab:mk("arcano",["Scintilla","Fiuto di Cristallo","Bagliore Accecante","Fusione"])},
 esattore:{n:"Esattore",stat:"FOR",hp:4,FOR:1,col:"#c84a3a",fam:"lame",t:"Riscuote ciò che gli è dovuto. Un debito non si cancella con la morte.",kit:["spada_lunga","scaglie","bende"],ab:mk("lama2",["Conto Aperto","Interesse","Conto Saldato","Rata Finale"])}
};
const STRATI=[
 {n:"Haldrim",p:"0–250 m",eco:0,col:["#5d6e62","#1d2621"],t:"Porto sul bordo, gru, banchine, corde. Luce diurna tagliata dal vento.",fuga:10},
 {n:"Vessarak",p:"250–600 m",eco:0,col:["#695d4a","#201c15"],t:"Magazzini e dogane di mercanti stranieri scavati nella roccia.",fuga:11,req:"q1"},
 {n:"Corvenne",p:"600 m – 1,2 km",eco:1,col:["#3a5e44","#111f16"],t:"Frutteti murati in fondo alla terra, luce diffusa e nebbia umida.",fuga:12},
 {n:"Dolmor",p:"1,2 – 2 km",eco:1,col:["#5a6b73","#141b20"],t:"Nebbia fitta, persone legate a una corda per non perdersi.",fuga:13,req:"q4"},
 {n:"Ymrath",p:"2 – 3,2 km",eco:1,col:["#6e5c3e","#1a150c"],t:"Torri campanarie sommerse, campane di bronzo illuminate solo da lanterne.",fuga:14,req:"q5"},
 {n:"Selvane",p:"3,2 – 4,5 km",eco:2,col:["#4f463c","#14110e"],t:"Rampe di miniera, binari arrugginiti, carrelli nel buio delle lanterne.",fuga:14,req:"q6"},
 {n:"Noruun",p:"4,5 – 6 km",eco:2,col:["#3c474a","#0e1214"],t:"Silenzio imposto, tutto attutito. Solo rare macchie di lumite.",fuga:15},
 {n:"Thessalor",p:"6 – 7,5 km",eco:2,col:["#2c424a","#0a1114"],t:"Gallerie basse allagate d'acqua nera, bagliori di lumite sotto il pelo.",fuga:16},
 {n:"Xhorneth",p:"7,5 – 9 km",eco:2,col:["#3e3232","#0d0a0a"],t:"Celle scavate nel banco, ceppi e catene. Una sola fonte di luce per scena.",fuga:16},
 {n:"Aumeril",p:"9 – 11 km",eco:3,col:["#3a3530","#0b0908"],t:"Registri di pietra, numeri incisi, nessun nome. Volti metà in ombra.",fuga:17},
 {n:"Dhurgaal",p:"11 – 13 km",eco:3,col:["#2b1e24","#070507"],t:"La fossa dove Aldrenn getta ciò che non vuole vedere. Quasi buio totale, solo lumite e sangue.",fuga:18},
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
 chiamante:{n:"Ciò che chiama",s:5,elite:1,vita:85,atk:9,dif:17,danno:[3,8,2],eco:2,abil:"area",t:"Il fondo del Baratro. Conosce il tuo nome da prima che nascessi."}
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
 te_serre:{n:"Tè delle serre",tipo:"consumo",solo5e:true,fx:{gruppo:2,sollievo:2},rar:2,t:"Ogni eroe in piedi recupera 2 Vita e 2 Eco"},
 ferro_lucchetti:{n:"Ferro dei lucchetti",tipo:"consumo",solo5e:true,fx:{fissa:3,scorza:5},rar:2,t:"Recuperi 3 Vita e ottieni 5 Vita temporanea nel prossimo scontro, senza cumulo"},
 inchiostro_nomi:{n:"Inchiostro dei nomi",tipo:"consumo",solo5e:true,fx:{ecoSolo:8},rar:2,t:"Recuperi 8 Eco"},
 cera_muta:{n:"Cera muta",tipo:"consumo",solo5e:true,fx:{scorza:4,ecoSolo:4},rar:2,t:"Recuperi 4 Eco e ottieni 4 Vita temporanea nel prossimo scontro, senza cumulo"},
 benda_selvani:{n:"Benda dei Selvani",tipo:"consumo",solo5e:true,fx:{fissa:10,ecoSolo:3},rar:2,t:"Recuperi 10 Vita e 3 Eco"},
 chiodo_cancello:{n:"Chiodo del Cancello",tipo:"consumo",solo5e:true,fx:{scorza:10},rar:2,t:"Ottieni 10 Vita temporanea nel prossimo scontro, senza cumulo"},
 sale_xhorneth:{n:"Sale di Xhorneth",tipo:"consumo",solo5e:true,fx:{gruppo:5,sollievo:3},rar:2,t:"Ogni eroe in piedi recupera 5 Vita e 3 Eco"},
 sigillo_rinvio:{n:"Sigillo del rinvio",tipo:"consumo",solo5e:true,fx:{scorza:7,ecoSolo:7},rar:2,t:"Recuperi 7 Eco e ottieni 7 Vita temporanea nel prossimo scontro, senza cumulo"},
 stecca_argano:{n:"Stecca d’argano",tipo:"consumo",solo5e:true,fx:{difesa:"corpo"},rar:1,t:"Nel prossimo luogo a stanze con pericoli evita la prima ferita ordinaria. Restano danni e crolli. Una sola protezione alla volta"},
 nodo_quiete:{n:"Nodo di quiete",tipo:"consumo",solo5e:true,fx:{difesa:"mente"},rar:1,t:"Nel prossimo luogo a stanze con pericoli evita il primo trauma. Restano perdita di Eco e crolli. Una sola protezione alla volta"},
 impacco_scolo:{n:"Impacco dello Scolo",tipo:"consumo",solo5e:true,fx:{fissa:5},prezzo:11,rar:0,t:"Recuperi 5 Vita senza tirare dadi"},
 sigillo_cera:{n:"Sigillo di cera",tipo:"consumo",solo5e:true,fx:{scorza:6},prezzo:28,rar:1,t:"6 Vita temporanea nel prossimo scontro. Non si somma ad altre protezioni"},
 razione_minatori:{n:"Razione dei minatori",tipo:"consumo",solo5e:true,fx:{gruppo:3},prezzo:32,rar:1,t:"Ogni eroe in piedi nella compagnia recupera 3 Vita"},
 rosario_sale:{n:"Rosario di sale",tipo:"consumo",solo5e:true,fx:{sollievo:4},prezzo:49,rar:2,t:"Ogni eroe in piedi nella compagnia recupera 4 Eco"},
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
 diario:{n:"Diario di Zanetta Spluga",tipo:"chiave",t:"Indica la via per la Porta senza Cardini."},
 maschera_tessitore:{n:"Maschera del Tessitore",tipo:"reliquia",fx:{protezione:1},t:"Trofeo di caccia. I mostri hanno −1 al tiro contro di te."},
 chiave_osso:{n:"Chiave d'osso del Cantore",tipo:"chiave",t:"Apre la discesa al Mare di Nebbia."},
 maschera_branchia:{n:"Maschera di branchia",tipo:"chiave",t:"Permette di respirare oltre il Mare di Nebbia."},
 battaglio:{n:"Battaglio della Prima Campana",tipo:"chiave",t:"Zittisce le campane: apre la via al Fondo."},
 nome_fondo:{n:"Il Nome del Fondo",tipo:"chiave",t:"Avete visto il fondo. Siete leggenda."},
 /* --- oggetti con affinità: si trovano nel bottino o dai mercanti, mai nel negozio di Aldrenn --- */
 picco_ribasso:{n:"Picco del Ribasso",tipo:"arma",stat:"FOR",danno:[1,10],tiro:1,prezzo:140,rar:2,unico:1,aff:{gilda:["cavatore"],bonus:{danno:2}},t:"Pesa come un debito."},
 battaglio_rotto:{n:"Battaglio spezzato",tipo:"arma",stat:"FOR",danno:[2,6],tiro:0,prezzo:150,rar:2,unico:1,aff:{gilda:["campanaro"],bonus:{tiro:1,danno:2}},t:"Suona ancora, se colpisce."},
 uncino_riscossione:{n:"Uncino da riscossione",tipo:"arma",stat:"FOR",danno:[1,10],tiro:0,prezzo:150,rar:2,unico:1,aff:{gilda:["esattore"],bonus:{danno:2,lumite:.1}},t:"Ogni colpo è una rata."},
 scalpello_conciatore:{n:"Scalpello da conciatore",tipo:"arma",stat:"AGI",danno:[1,6],tiro:1,prezzo:130,rar:2,unico:1,aff:{gilda:["scorticatore"],bonus:{critDa:19,danno:1}},t:"Sa dove la pelle si apre."},
 coltello_cima:{n:"Coltello da cima",tipo:"arma",stat:"AGI",danno:[1,8],tiro:0,prezzo:70,rar:1,unico:1,aff:{gilda:["cordaio"],bonus:{tiro:2,fuga:2}},t:"Taglia una cima tesa con un colpo."},
 stadera_ferrata:{n:"Stadera ferrata",tipo:"arma",stat:"AGI",danno:[1,8],tiro:0,prezzo:120,rar:2,unico:1,aff:{gilda:["fondachiere"],bonus:{tiro:1,lumite:.2}},t:"Pesa la merce, e chi la porta."},
 bisturi_osso:{n:"Bisturi d'osso",tipo:"arma",stat:"MEN",danno:[1,6],tiro:0,prezzo:70,rar:1,unico:1,aff:{gilda:["cerusico"],bonus:{cura:2}},t:"Taglia per salvare."},
 ago_sudario:{n:"Ago da sudario",tipo:"arma",stat:"MEN",danno:[1,6],tiro:0,prezzo:130,rar:2,unico:1,aff:{gilda:["cucitore"],bonus:{cura:3}},t:"Ha cucito più morti che vivi."},
 turibolo_nero:{n:"Turibolo nero",tipo:"arma",stat:"MEN",danno:[1,8],tiro:0,prezzo:130,rar:2,unico:1,aff:{gilda:["laudese"],bonus:{cura:1,dif:1}},t:"Il fumo sa di casa."},
 spegnitoio:{n:"Spegnitoio",tipo:"arma",stat:"MEN",danno:[1,8],tiro:0,prezzo:70,rar:1,unico:1,aff:{gilda:["smoccolatore"],bonus:{tiro:2}},t:"Una campana di ferro per soffocare i lumi."},
 stola_grata:{n:"Stola della grata",tipo:"armatura",dif:2,prezzo:120,rar:2,unico:1,aff:{gilda:["confessore"],bonus:{MEN:1}},t:"Ha ascoltato mille colpe."},
 guanti_cristallo:{n:"Guanti di cristallo",tipo:"armatura",dif:1,prezzo:220,rar:3,unico:1,aff:{gilda:["lumitaro"],bonus:{MEN:1,danno:2}},t:"Le dita brillano. Non del tutto vostre."},
 cuffia_cuoio:{n:"Cuffia della Sordina",tipo:"armatura",dif:2,prezzo:70,rar:1,unico:1,aff:{razza:["sordinati","tacenti"],bonus:{AGI:1}},t:"Dentro, solo il proprio respiro."},
 ceppo_spezzato:{n:"Ceppo spezzato",tipo:"arma",stat:"FOR",danno:[1,12],tiro:-1,prezzo:200,rar:3,unico:1,aff:{razza:["ergastolani","ceppati"],bonus:{tiro:2,danno:2}},t:"La catena ora la tenete voi."},
 pagina_bianca:{n:"Pagina bianca",tipo:"reliquia",fx:{},prezzo:110,rar:2,unico:1,aff:{razza:["matricolati","cifrati"],bonus:{MEN:1,xp:.1}},t:"L'unica senza nome."},
 polvere_ali:{n:"Polvere d'ali",tipo:"reliquia",fx:{},prezzo:70,rar:1,unico:1,aff:{razza:["falenidi","stormiti"],bonus:{AGI:1,dif:1}},t:"Si posa sulle ciglia e ci si vede al buio."},
 osso_gettato:{n:"Osso di gettato",tipo:"reliquia",fx:{},prezzo:110,rar:2,unico:1,aff:{razza:["gettati","ossuti"],bonus:{hp:6}},t:"Ricorda la caduta."},
 corda_taglio:{n:"Corda della prima discesa",tipo:"arma",stat:"AGI",danno:[2,8],tiro:2,prezzo:600,rar:4,unico:1,capo:1,bonus:{fuga:2},t:"Leggendaria. La prima corda calata sotto Aldrenn."},
 corona_campane:{n:"Corona di campane",tipo:"armatura",dif:4,prezzo:600,rar:4,unico:1,capo:1,bonus:{MEN:1},t:"Leggendaria. Suona quando il buio si avvicina."},
 mannaia_appello:{n:"Mannaia dell'Appello",tipo:"arma",stat:"FOR",danno:[2,10],tiro:1,prezzo:700,rar:4,unico:1,capo:1,bonus:{danno:2},t:"Leggendaria. Ha chiuso più nomi di qualunque penna."}
};
/* potenziamenti alla fucina: "spada_lunga+2" = spada lunga potenziata due volte (fino a +3) */
const RARITA=["Comune","Raro","Epico","Mitico","Leggendario"];
const BASE_OGG=OGGETTI;
const OGG=new Proxy(BASE_OGG,{get(t,k){if(typeof k!=='string'||k in t)return t[k];const m=/^([a-z_]+)\+([1-3])$/.exec(k);const b=m&&t[m[1]];
 if(!b||!['arma','armatura'].includes(b.tipo))return undefined;const n=+m[2];
 return {...b,n:b.n+' +'+n,base:m[1],liv:n,tiro:(b.tiro||0)+(b.tipo==='arma'?n:0),dannoPiu:b.tipo==='arma'?n:0,dif:b.tipo==='armatura'?(b.dif||0)+n:b.dif,prezzo:Math.round((b.prezzo||20)*(1+.6*n))}},has(t,k){return k in t||!!OGG[k]}});
/* la sede della compagnia: si costruisce con la cassa comune */
const SEDE={
 armeria:{n:"Armeria",t:"Il negozio di Aldrenn tiene merce migliore.",costi:[150,400,900],liv:["Merce di un grado migliore","Due gradi migliore","Tre gradi migliore"]},
 fucina:{n:"Fucina",t:"Potenzia armi e armature.",costi:[120,350,800],liv:["Potenziamenti fino a +1","Fino a +2","Fino a +3"]},
 infermeria:{n:"Infermeria",t:"Il tempio costa meno e cura di più.",costi:[100,300,700],liv:["Tempio −30%","Tempio −60%","Tempio gratis"]},
 archivio:{n:"Archivio",t:"Le storie dei caduti insegnano.",costi:[150,450,1000],liv:["+5% esperienza","+10%","+15%"]}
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
 {id:"q3",n:"Il diario di Zanetta",s:1,tipo:"prova",stat:"AGI",cd:13,ogg:"diario",req:["q1"],premio:{lumite:50,fama:2},t:"Zanetta scese quarant'anni fa e tornò senza occhi. Il suo diario indica dove si trova la Porta senza Cardini."},
 {id:"q8",n:"Taglia: il Tessitore di Volti",s:2,tipo:"elite",mostro:"tessitore",ogg:"maschera_tessitore",req:["q1"],premio:{lumite:120,fama:3},t:"Una creatura che indossa i volti degli esploratori scomparsi. Ricompensa altissima dalla Mano Cinerea."},
 {id:"q4",n:"La porta senza cardini",s:2,tipo:"prova",stat:"MEN",cd:15,ogg:"chiave_osso",req:["q2","q3"],premio:{lumite:80,fama:3},t:"Con il diario trovate la porta, con il cristallo la fate cantare. Dietro c'è la chiave per il Mare di Nebbia."},
 {id:"q5",n:"Respirare la nebbia",s:3,tipo:"prova",stat:"AGI",cd:16,ogg:"maschera_branchia",req:["q4"],premio:{lumite:120,fama:3},t:"Nel Mare di Nebbia si soffoca. Un relitto di gilda conserva l'unica maschera che filtra l'aria."},
 {id:"q6",n:"Le campane annegate",s:4,tipo:"elite",mostro:"campanaro",ogg:"battaglio",req:["q5"],premio:{lumite:200,fama:4},t:"Le campane del Primo Popolo suonano da sole. Fermarle significa abbattere chi le suona."},
 {id:"q7",n:"Quello che chiama",s:5,tipo:"elite",mostro:"chiamante",ogg:"nome_fondo",req:["q6"],premio:{lumite:500,fama:10},t:"Il finale della campagna. Scendete fino in fondo e affrontate ciò che chiama."}
];
const FAMA=[{min:0,n:"Corda Grezza"},{min:4,n:"Corda Tesa"},{min:10,n:"Corda d'Acciaio"},{min:18,n:"Corda d'Oro"},{min:30,n:"Leggenda di Aldrenn"}];
const STANZE={
 ingresso:{n:"Ingresso",ic:"⌂"},mostro:{n:"Mostro"},elite:{n:"Élite"},reperto:{n:"Reperto"},evento:{n:"Evento"},
 trappola:{n:"Trappola"},riposo:{n:"Riposo"},mercante:{n:"Mercante"},missione:{n:"Missione"},fondo:{n:"Guardiano"}
};
const D={RAZZE,GILDE,RAZZA_ALIAS,GILDA_ALIAS,STRATI,MOSTRI,OGGETTI:OGG,RARITA,SEDE,TRATTI,EVENTI,TRAPPOLE,MISSIONI,FAMA,STANZE};
if(typeof module!=='undefined')module.exports=D;else root.SQ_DATA=D;
})(this);
