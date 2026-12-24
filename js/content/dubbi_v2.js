/* Il Baratro v2 — dove si trovano i sei oggetti con un difetto nascosto (js/dnd5e/reperti5e.js, DUBBI).
   [scena, inizio della scelta, oggetto, frase in più nell'esito riuscito]. Si dà a chi ha fatto la prova. */
(function(root){
const DOVE=[
['c04_piazza','Cercate dove sono i Ceneri','x_guanto','Uno, andandosene, perde un guanto di cuoio cotto. Non torna a prenderlo.'],
['c07_roccia','Cercate un passaggio','x_fibbia','Sulla soglia c\'è una fibbia di piombo, grande come un palmo. È l\'unica cosa fredda di tutto Dolmor.'],
['c09_valle','Ascoltate il canto','x_campanello','Tra le assi galleggia un campanello senza battaglio. Lo scuotete: per un attimo smettete di sentire il canto.'],
['c15_caverna','Riconoscete le bestie','x_dente','In una rete c\'è un dente cavo, tappato con la cera. Dentro, qualcosa di liquido.'],
['c17_pianura','Contate i passi','x_scarpe','Accanto alle orme, a un certo punto, ci sono le scarpe. Le orme continuano.'],
['c19_citta','Esplorate le case','x_occhio','In un piatto, tra la polvere, c\'è un occhio di vetro. Non ha preso un granello.']
];
const conDubbi=scene=>scene.map(s=>{const d=DOVE.filter(x=>x[0]===s.id);if(!d.length)return s;
 return{...s,scelte:s.scelte.map(o=>{const x=d.find(y=>o.t.startsWith(y[1]));return x&&o.ok?{...o,ok:{...o.ok,oggetto:x[2],testo:o.ok.testo+' '+x[3]}}:o})}});
const P={DOVE,conDubbi};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.SQ_DUBBI_V2=P;
})(typeof globalThis!=='undefined'?globalThis:this);
