/* Il Baratro v2 — correzioni di canone ai testi generati (js/content/vault_v2_storia.js non si tocca a mano).
   Si applicano per prime, in campagna_v2.adatta: tutto il resto (conseguenze, bivi, stanze) lavora già sul testo giusto.
   Perché: docs/fonte-di-verita/02-capitoli-scelte-finali.md, «Lavori di fedeltà». Ogni «da» deve trovarsi una volta sola (test/canone_v2.test.js).
   Non si cambia l'ordine delle scelte: i salvataggi e i ricordi le citano per numero. */
(function(root){
const node=typeof module!=='undefined';
/* [scena, da, a] sul testo; [scena, scelta, 'ok'|'ko', {campi}] su un esito; [scena,'log',{campi}] sul registro */
const TESTI=[
 /* 7: il vuoto colpisce chi ha bruciato un nome. Senza nomi bruciati resta un avvertimento; la versione piena è in conseguenze_v2.js */
 ['c07_sanita','uno di voi si ferma. Non ha paura, non è ferito. Ha solo smesso di riconoscere una cosa che prima era ovvia: il suono del proprio nome pronunciato da altri. Ha un\'espressione serena e piena di un vuoto nuovo. Il sonno di Hypnos è arrivato fin qui, e qualcosa non tornerà come prima.',
  'uno di voi si ferma. Lo chiamate, e per il tempo di un respiro non si volta. Poi sì, e ride, e dice che era sovrappensiero. Nessuno di voi ha bruciato un nome: il sonno di Hypnos ha bussato, e non ha trovato la porta aperta. Nella polvere, accanto alle vostre, ci sono le orme di qualcuno che l\'aveva lasciata aperta.'],
 /* 8: si sa che qualcosa si è mosso, non che cosa. E la lista ha un autore, non ancora un nome */
 ['c08_pagina','Il corpo sotto la roccia si è mosso. Per un respiro.','Qualcosa, sotto la roccia, si è mosso. Per un respiro.'],
 ['c08_corpo','una forma larga e vuota, disegnata con l\'inchiostro più scuro. «Non è un mostro», dice la Maestra. «È un corpo. E dorme finché ha addosso un nome. Ogni nome bruciato ne leva un po\'.»',
  'una forma larga e vuota, disegnata con l\'inchiostro più scuro. «Non è un mostro», dice la Maestra. «Non so che cosa sia. So che dorme finché ha addosso un nome. Ogni nome bruciato ne leva un po\'.»'],
 /* 11: lo Stigma viene dal sangue di Innsmouth */
 ['c11_stigma','un segno che compare a chi ha toccato troppo il Baratro, scuro, a forma di squame.','un segno scuro, a forma di squame. Lo porta il sangue di Innsmouth, che qui sta nell\'acqua, nelle vene dei Selvani e nei tagli di chi scende.'],
 /* 15: «il sigillo è un corpo» si capisce al 18. Qui il sacerdote lo dice come si dice una preghiera */
 ['c15_sacerdoti','«Il sigillo è un corpo che dorme, e noi teniamo i nomi lontani dal fuoco.','«Il sigillo dorme, e noi teniamo i nomi lontani dal fuoco.'],
 /* 17: Cthulhu lo sente solo chi dorme */
 ['c17_notte','Nel cuore della notte le catene si tendono tutte insieme, e dal pozzo in mezzo alle celle sale una città di pietra nera:','Chi è di guardia, quella notte, non vede niente: un pozzo vuoto, le catene ferme. Chi dorme fa lo stesso sogno, tutti. Le catene si tendono insieme, e dal pozzo in mezzo alle celle sale una città di pietra nera:'],
 /* 19: la crepa è colpa della discesa, non della città */
 ['c19_incrinatura','e a ogni lampo di lumite bruciata nella città, il bordo si allarga di un dito. Ilwen ha contato: da quando siete ad Aumeril, si è allargata di tre dita.',
  'e il bordo ha tacche fresche, larghe un dito, come quelle su uno stipite. Ilwen le ha contate. «Una per ogni scheggia bruciata da quando scendiamo», dice. «Questa è il fuoco di Xhorneth.» Lo aveva acceso suo padre.'],
 /* 22: prima ribelli, poi custodi per scelta */
 ['c22_parete','Sotto, una sola frase, scalpellata a fondo: «Ci siamo ribellati perché ci hanno chiesto di dimenticare.»',
  'Sotto, una sola frase, scalpellata a fondo: «Ci siamo ribellati perché ci hanno chiesto di dimenticare.» Più in basso qualcuno ha continuato, con una mano meno esperta: gli stessi esseri in piedi davanti a un arco chiuso, di spalle, e nessun padrone. «Poi siamo rimasti noi a guardia. Non ce l\'ha chiesto nessuno.»'],
];
const ESITI=[
 ['c08_pagina',1,'ok',{testo:'«Il Concilio. Ma uno solo ha scritto la lista, e non era dei loro.» La voce arriva al nome, si ferma, e volta pagina.'}],
 ['c13_testimone',1,'ok',{testo:'«C\'era un altro uomo, a Haldrim. Guanti sottili, cappotto buono. Leggeva il registro come si legge un menu. I Ceneri gli tenevano la lampada.»'}],
 ['c17_notte',2,'ok',{testo:'Il primo che riesce a svegliarsi scuote gli altri. Correte nel buio con le coperte in spalla. Dietro di voi il pozzo è vuoto. Il ritmo, no.'}],
 ['c22_parete',1,'ok',{testo:'Capite: erano servi. Avevano una memoria, e gli hanno chiesto di spegnerla. Si sono ripresi quella, e poi si sono messi davanti al varco, perché erano gli unici a ricordare perché va tenuto chiuso.'}],
 /* 21: Ilwen muore sempre (Pietro, 2 gennaio 2027). Quello che cambia è se qualcuno, dopo, sa ancora come si chiamava */
 ['c21_ritmo',1,'ok',{segno:'c21_polso_tenuto'}],
 ['c21_cancello',0,'ko',{testo:'Le ossa vi respingono, e l\'arco si stringe. Ilwen resta sola dall\'altra parte. Sentite la sua voce arrivare a cento, poi niente.'}],
 ['c21_cancello',1,'ok',{testo:'Ilwen vi guarda e non risponde. Poi viene verso di voi, un passo solo. Si slega la corda dalla vita, ci fa un nodo in più e ve la mette in mano. «Questa serve a voi», dice. «Le mani servono qui.» Quando trovate le parole è già tornata tra le ossa, e l\'arco si chiude.',segno:undefined,segni:['c21_nome_bruciato','c21_corda_ilwen']}],
 ['c21_cancello',1,'ko',{testo:'Ilwen non si muove. «Non è una scelta, è un conto.» Poi ricomincia da uno, e l\'arco si chiude sulla sua voce.'}],
 ['c21_cancello',2,'ok',{testo:'Aldous si dibatte. Piange. Lo portate fuori, e il suo urlo si spegne a metà. Era un nome.'}],
 ['c21_cancello',2,'ko',{testo:'Aldous vi sfugge e corre da lei. Ilwen lo abbraccia per il tempo di un numero, poi lo spinge, forte, con tutte e due le mani. Vi cade addosso mentre l\'arco si chiude. «Chi era?», chiede.'}],
 ['c21_dopo',0,'ko',{testo:'Le parole escono nell\'ordine sbagliato. Aldous annuisce lo stesso, per educazione.'}],
];
const LOG={
 c08_pagina:{personaggi:'Ysolde Marrenth'},
 c08_corpo:{scoperto:'Sotto Aldrenn dorme qualcosa, tenuto fermo dai nomi.'},
 c11_stigma:{scoperto:'Gli Stigmi vengono dal sangue di Innsmouth, e i Selvani li riconoscono.'},
 c15_sacerdoti:{scoperto:'I Thessali custodiscono i nomi perché il sigillo continui a dormire.'},
 c17_notte:{scoperto:'Cthulhu sale di notte, e lo sente solo chi dorme.'},
 c19_incrinatura:{scoperto:'Ogni scheggia di lumite bruciata ha allargato la crepa del Cancello.'},
 c22_parete:{scoperto:'Gli Shoggoth erano servi. Si ribellarono per non dimenticare, e poi scelsero di custodire il varco.'},
};
const TITOLI={c08_corpo:'La forma sotto la roccia'};
function conCanone(scene){
 return scene.map(sc=>{
  const t=TESTI.filter(x=>x[0]===sc.id),e=ESITI.filter(x=>x[0]===sc.id),l=LOG[sc.id];if(!t.length&&!e.length&&!l&&!TITOLI[sc.id])return sc;
  const o={...sc,testo:t.reduce((s,x)=>s.split(x[1]).join(x[2]),sc.testo)};
  if(TITOLI[sc.id])o.titolo=TITOLI[sc.id];if(l)o.log={...(sc.log||{}),...l};
  if(e.length)o.scelte=sc.scelte.map((s,i)=>{const n={...s};e.filter(x=>x[1]===i).forEach(x=>{const r={...n[x[2]],...x[3]};if(r.segno===undefined)delete r.segno;n[x[2]]=r});return n});
  return o});
}
const SQ_CANONE_V2={TESTI,ESITI,LOG,TITOLI,conCanone};
if(node)module.exports=SQ_CANONE_V2;else root.SQ_CANONE_V2=SQ_CANONE_V2;
})(typeof globalThis!=='undefined'?globalThis:this);
