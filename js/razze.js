/* Baratro — Le 24 razze (due per strato, dalla Calata al Baratro). */
(function(root){
const SQ_RAZZE=[
 {id:"calatini",nome:"Calatini",strato:1,FOR:1,AGI:1,MEN:1,hp:3,descrizione:"Umani di porto, cappello di cuoio, corde al collo."},
 {id:"camalli",nome:"Camalli",strato:1,FOR:3,AGI:0,MEN:0,hp:5,descrizione:"Facchini, spalle enormi, schiena curva, ganci."},
 {id:"fondachieri",nome:"Fondachieri",strato:2,FOR:0,AGI:1,MEN:2,hp:2,descrizione:"Mercanti stranieri, vesti ricche, sigilli cuciti sul petto."},
 {id:"dragomanni",nome:"Dragomanni",strato:2,FOR:0,AGI:1,MEN:3,hp:2,descrizione:"Interpreti, labbra cucite a metà, mani espressive."},
 {id:"brolanti",nome:"Brolanti",strato:3,FOR:2,AGI:1,MEN:0,hp:4,descrizione:"Gente dei frutteti, pelle a corteccia, sorriso storto, foglie fra i capelli."},
 {id:"innestati",nome:"Innestati",strato:3,FOR:1,AGI:1,MEN:2,hp:4,descrizione:"Corpi con rami innestati nella carne, fiori di carne sulle spalle."},
 {id:"caighi",nome:"Caighi",strato:4,FOR:0,AGI:2,MEN:2,hp:2,descrizione:"Gente della nebbia, vista debole, occhi lattei, una corda legata alla vita."},
 {id:"falenidi",nome:"Falenidi",strato:4,FOR:0,AGI:3,MEN:1,hp:1,descrizione:"Sottili, pallidissimi, antenne, ali polverose, attratti dalla luce."},
 {id:"campanati",nome:"Campanati",strato:5,FOR:2,AGI:0,MEN:2,hp:4,descrizione:"Crani a campana, un battaglio al posto della lingua."},
 {id:"stormiti",nome:"Stormiti",strato:5,FOR:0,AGI:3,MEN:1,hp:2,descrizione:"Ossa leggere, piume di corvo cucite, tremano."},
 {id:"cavatori",nome:"Cavatori",strato:6,FOR:3,AGI:0,MEN:0,hp:6,descrizione:"Bassi e tarchiati, mani enormi, occhi stretti."},
 {id:"mulattieri",nome:"Mulattieri",strato:6,FOR:3,AGI:1,MEN:0,hp:5,descrizione:"Metà uomo metà soma, giogo fuso alle spalle."},
 {id:"sordinati",nome:"Sordinati",strato:7,FOR:1,AGI:1,MEN:2,hp:3,descrizione:"Orecchie tappate di cera, bocche chiuse da fili."},
 {id:"tacenti",nome:"Tacenti",strato:7,FOR:0,AGI:2,MEN:3,hp:2,descrizione:"Nessuna bocca, solo una cicatrice liscia, comunicano con le dita."},
 {id:"ribassini",nome:"Ribassini",strato:8,FOR:1,AGI:3,MEN:0,hp:3,descrizione:"Pelle bagnata, branchie sul collo, piedi palmati."},
 {id:"pantanari",nome:"Pantanari",strato:8,FOR:2,AGI:1,MEN:1,hp:4,descrizione:"Ricoperti di fango secco, occhi che brillano appena."},
 {id:"ergastolani",nome:"Ergastolani",strato:9,FOR:2,AGI:1,MEN:1,hp:4,descrizione:"Tatuaggi di condanna su tutto il corpo, sguardo spento."},
 {id:"ceppati",nome:"Ceppati",strato:9,FOR:3,AGI:0,MEN:1,hp:6,descrizione:"Ceppi e catene fusi alle ossa, avanzano trascinando."},
 {id:"matricolati",nome:"Matricolati",strato:10,FOR:1,AGI:1,MEN:2,hp:3,descrizione:"Numeri incisi sulla pelle, nessun nome, volto anonimo."},
 {id:"cifrati",nome:"Cifrati",strato:10,FOR:0,AGI:1,MEN:3,hp:2,descrizione:"Corpi coperti di registri tatuati, occhi come pagine."},
 {id:"gettati",nome:"Gettati",strato:11,FOR:2,AGI:2,MEN:0,hp:4,descrizione:"Ossa rotte e ricomposte male, caduti e risaliti."},
 {id:"ossuti",nome:"Ossuti",strato:11,FOR:1,AGI:2,MEN:2,hp:2,descrizione:"Scheletrici, pelle tesa, guardano senza occhi."},
 {id:"tumari",nome:"Tumari",strato:12,FOR:1,AGI:1,MEN:3,hp:3,descrizione:"I più antichi, alti, lunghi, volto quasi senza tratti, luce che filtra dalla pelle."},
 {id:"uruli",nome:"Uruli",strato:12,FOR:0,AGI:2,MEN:3,hp:2,descrizione:"Mai visti in piena luce, sagome nere con due punti di bagliore."}
];
if(typeof module!=='undefined')module.exports=SQ_RAZZE;
else root.SQ_RAZZE=SQ_RAZZE;
})(this);
