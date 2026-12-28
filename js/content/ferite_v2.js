/* Il Baratro — ferite, traumi e scopi segreti. Solo nomi, testi ed effetti: le regole stanno in js/dnd5e/ferite5e.js.
   Effetti possibili (numeri che si tolgono): passi, colpire, cercare, orrore. «perde»: Vita o Eco persa a ogni fine giro. */
(function(root){
const FERITE=[
 {id:'gamba',nome:'Gamba storta',breve:'2 passi in meno',passi:2,testo:'{eroe} appoggia il piede e il ginocchio va da un\'altra parte.'},
 {id:'mano',nome:'Mano rotta',breve:'−2 per colpire',colpire:2,testo:'Qualcosa cede nella mano di {eroe}, con il rumore di un ramo verde.'},
 {id:'taglio',nome:'Taglio aperto',breve:'−1 Vita a fine giro',perde:'vita',testo:'Il taglio di {eroe} non si chiude. Gocciola a tempo.'},
 {id:'occhio',nome:'Occhio chiuso',breve:'−3 per cercare',cercare:3,testo:'{eroe} ha il sangue in un occhio. L\'altro fa quello che può.'}
];
const TRAUMI=[
 {id:'tremito',nome:'Mani che tremano',breve:'−3 per cercare',cercare:3,testo:'{eroe} si guarda le mani. Non smettono.'},
 {id:'voce',nome:'La voce',breve:'−2 contro gli orrori',orrore:2,testo:'{eroe} sente dire il proprio nome, piano, da dietro il muro.'},
 {id:'passo',nome:'Passo corto',breve:'1 passo in meno',passi:1,testo:'{eroe} comincia a contare i passi. Ne fa di meno per non sbagliare.'},
 {id:'ombra',nome:'L\'ombra sbagliata',breve:'−1 per colpire',colpire:1,testo:'{eroe} colpirebbe meglio, se la sua ombra si muovesse insieme a lui.'}
];
const GRAVE={id:'grave',nome:'Gravemente ferito',breve:'2 passi in meno, non si cura qui',passi:2};
/* Chi impazzisce riceve uno scopo che vede solo lui. Dà fastidio, ma non impedisce mai di vincere.
   conta: che cosa lo fa avanzare (ferite5e.js); serve: quante volte; da: in quanti bisogna essere. onore: lo giudicano i compagni, a voce. */
const SCOPI=[
 {id:'fruga',conta:'fretta',serve:2,da:1,testo:'Le cose vanno tirate fuori in fretta, prima che cambino posto. Rovista in fretta due volte.'},
 {id:'ultimo',conta:'pezzo',serve:1,da:1,testo:'Devi essere tu a finire il lavoro. Metti al suo posto uno dei pezzi con le tue mani.'},
 {id:'porte',conta:'porta',serve:2,da:1,testo:'Dietro ogni porta c\'è qualcuno che aspetta te. Apri due porte con le tue mani.'},
 {id:'vicino',conta:'vicino',serve:3,da:2,testo:'Se resti staccato da loro, spariscono. Finisci tre giri accanto a un compagno.'},
 {id:'solo',conta:'solo',serve:2,da:2,testo:'Uno di loro non è uno di loro. Finisci due giri lontano da tutti, almeno quattro caselle.'},
 {id:'nomi',onore:true,da:2,testo:'Se chiami qualcuno per nome, qualcos\'altro risponde. Fino alla fine non dire più il nome di nessuno.'},
 {id:'sussurro',onore:true,da:2,testo:'Vi stanno ascoltando dai muri. Fino alla fine parla solo sottovoce, e fai abbassare la voce agli altri.'},
 {id:'terza',onore:true,da:3,testo:'Quello che si muove con le tue gambe non sei più tu. Fino alla fine parla di te come se parlassi di un altro.'}
];
const SQ_FERITE_V2={FERITE,TRAUMI,GRAVE,SCOPI};
if(typeof module!=='undefined')module.exports=SQ_FERITE_V2;else root.SQ_FERITE_V2=SQ_FERITE_V2;
})(typeof globalThis!=='undefined'?globalThis:this);
