/* Il Baratro v2 — vie d'uscita: il primo scontro di ogni capitolo si può evitare, pagando (scelta di Pietro, 24 dicembre). I capi no.
   Prova di gruppo: tirano tutti, ne basta la metà. Se riesce non si combatte, si paga il prezzo e l'esperienza è la stessa
   dello scontro: con meno, chi evita sempre arriva debole ai capi (misurato: 12,6% di sconfitte in quattro contro 8,1%).
   Se fallisce si combatte come sempre.
   [capitolo, scena, scelta, abilità, difficoltà, riuscita, fallimento, prezzo a testa, altro] */
(function(root){
'use strict';
const VIE=[
 ['c01','c01_scale','Passate uno alla volta, solo sui gradini già contati','furtivita',11,
  'La fune attorno alla gru si gonfia, annusa, e si riavvolge. A metà strada una borsa scivola nel pozzo, e nessuno si sporge a guardare dove.',
  'Qualcuno pesta un gradino non ancora contato. L\'uomo smette di contare. La fune no.',{lumite:-8}],
 ['c02','c02_ferri','Fingetevi sacchi tra i sacchi','intrattenere',11,
  'Vi sedete contro il muro, curvi, con i mantelli sulla testa. Sodd vi passa accanto, vi conta, ne solleva uno per provare il peso. Poi lo posa e torna a girare per le stanze. Adesso sapete che passo ha.',
  'Uno dei sacchi starnutisce. Gli altri, quelli veri, si voltano.',{eco:2},{segno:'c02_inosservati'}],
 ['c03','c03_taverna','Date da mangiare alla balla di stoffa che respira','natura',12,
  'Respira solo quando ha fame. Le svuotate davanti le vostre provviste e lei ci si chiude sopra, piano. Uscite dalla porta della cucina, a pancia vuota.',
  'Mangia tutto in un boccone. Poi si gira verso chi ha ancora le mani unte.',{lumite:-14}],
 ['c04','c04_portico','Completate le formule sulle tavolette di cera','storia',12,
  'Una donna con la bocca cucita vi mette davanti una tavoletta dopo l\'altra. Sono formule di dogana, vecchie di cent\'anni. Le completate tutti, a turno. Sivane riscuote la tassa e si fa da parte.',
  'Una formula è sbagliata. Sivane la cancella con il pollice, e guarda chi l\'ha scritta.',{lumite:-18}],
 ['c05','c05_tazza','Aggirate gli alberi gonfi dal lato senza frutti','sopravvivenza',12,
  'Quelli con la faccia hanno i frutti tutti da una parte. Passate dall\'altra, in fila, a quattro zampe nel fango. I rami si portano via i mantelli e un po\' di pelle.',
  'Il lato giusto era l\'altro. Il primo frutto scoppia a un palmo da voi.',{hp:-5}],
 ['c06','c06_tela','Restate immobili finché il sogno non guarda altrove','arcano',12,
  'I sogni non vedono quello che non si muove. L\'uomo dei rami vi passa in mezzo e vi cerca. Quando se ne va, ognuno di voi ha dimenticato una canzone.',
  'Uno di voi sogna di muoversi. Qui basta.',{eco:3}],
 ['c07','c07_archivio','Voltate le schegge, e mandate la luce altrove','arcano',12,
  'La luce segue chi legge. Girate cento nomi verso il muro, uno a testa, uno dopo l\'altro, e l\'esca con la lanterna se ne va dietro alla luce, nella galleria sbagliata. La lumite scotta: vi restano le dita bruciate.',
  'Una scheggia resta girata. Basta una.',{hp:-6}],
 ['c08','c08_pagina','Sciogliete i nodi di Dolven, invece di tagliarli','rapidita_mano',12,
  'La sua fune non finisce, però ogni nodo sciolto è un passo che non fa. Quando smette di tirare, tiene stretta la vostra borsa al posto vostro.',
  'Un nodo sciolto ne stringe altri tre.',{lumite:-24}],
 ['c09','c09_cappella','Battete sulle assi il ritmo delle loro campane','intrattenere',12,
  'Con le nocche, con i talloni: tre colpi e una pausa. Nell\'acqua i campanari si fermano, credono che sia ora, e tornano giù a suonare. A voi il ritmo resta nelle mani fino a notte.',
  'Sbagliate la pausa. Non è più l\'ora: è un allarme.',{eco:3}],
 ['c10','c10_scelta','Bloccate le ruote dei Ghel e salite sulla catasta','atletica',13,
  'Infilate i remi tra i raggi e le ruote si piantano. I Ghel restano appesi a guardarvi mentre tagliate le corde. L\'uomo è vivo. Voi avete i palmi scorticati.',
  'Una ruota spezza il remo, e riparte. Tagliate le corde lo stesso.',{hp:-8},{segno:'c10_condannato_salvo',vai:'c10_gola'}],
 ['c11','c11_stigma','Calmate il tremito del lampionaio','medicina',13,
  'Gli tenete i polsi, uno per volta, e contate con lui finché il tremito non passa. Tilmar guarda la lampada ferma, stupito, e ve la fa pagare. Poi se ne va a passo normale.',
  'Il tremito passa a voi. La lampada cade.',{lumite:-32}],
 ['c12','c12_conchiglia','Trattate il carrello come una bestia da tiro','addestrare_animali',13,
  'Voce bassa, mani aperte, nessun movimento di lato. Dolgrim vi fruga le tasche con il gancio, mangia quello che luccica, e si accuccia ai piedi della scala.',
  'Non gli piace quello che avete in tasca. Gli piacete voi.',{lumite:-36}],
 ['c13','c13_cella','Fasciate il gong prima che suoni','rapidita_mano',13,
  'Mantelli, una corda, nessuna parola. Yune apre la bocca di bronzo e ne esce un soffio. I Noruuni non si voltano. I mantelli restano lì, e quello che c\'era dentro anche.',
  'Una piega si apre. Il primo rintocco vi arriva nei denti.',{lumite:-40}],
 ['c14','c14_registro','Raccontate a Karth una fuga che non c\'è','inganno',13,
  'Karth ripete tutto quello che sente. Gli date un pezzo di storia a testa, e lui corre a riferirla nel corridoio sbagliato. Una delle cose che gli avete detto, però, era vera.',
  'Due versioni diverse. Se ne accorge, e si lecca le labbra.',{eco:4}],
 ['c15','c15_sacerdoti','Leggete la marea e lasciateli passare sotto','natura',14,
  'L\'acqua nera segue la marea, e chi ci vive anche. Salite sugli scogli un attimo prima, e i Nereth vi sfilano sotto i piedi. Il freddo vi resta nelle ossa.',
  'La marea cambia senza chiedervi niente.',{hp:-11}],
 ['c16','c16_tavolo','Battete i piedi tutti insieme','intimidire',14,
  'Le mani pallide sentono il passo di qualcosa di più grande, e si chiudono a pugno. Maelis segna il rumore nel libro, e lo mette sul vostro conto.',
  'Una non si chiude. Conta le proprie dita, e chiama le altre.',{lumite:-50}],
 ['c17','c17_accampamento','Leggete a Vorgul i giorni segnati sul muro','storia',14,
  'Li leggete a turno, uno per uno. Sono i suoi. Vorgul ascolta la sua pena fino all\'ultima tacca, poi si siede. Ci vuole gran parte della notte.',
  'Ne saltate uno. Lui no.',{eco:4}],
 ['c18','c18_iscrizione','Mettetevi in fila come per la conta','intrattenere',14,
  'A occhi bassi, le mani dietro la schiena. Zhurak vi passa davanti e vi conta con le chiavi. Il numero torna. Sul polso vi resta un segno di ruggine che non viene via.',
  'Il numero non torna. Con lui non torna quasi mai.',{eco:4}],
 ['c19','c19_incrinatura','Compilate il modulo di Oroc, in tre copie','storia',14,
  'Nome, strato, motivo della discesa. Oroc legge con tutti gli occhi, e timbra. La tassa è segnata in fondo, in piccolo.',
  'Manca una firma. Ne bastava una.',{lumite:-65}],
 ['c20','c20_offerta','Pensate tutti lo stesso nome inventato','arcano',15,
  'L\'inchiostro sulle mani di Lisaeu beve quello che crede vero. Lei scrive il nome, soddisfatta, e si volta dall\'altra parte. Per un\'ora nessuno di voi è sicuro del proprio.',
  'Uno di voi ha pensato il suo.',{eco:5}],
 ['c21','c21_ritmo','Restituite a Gaul l\'osso che gli manca','medicina',15,
  'Strisciava perché non era intero. Lo cercate nel mucchio tutti insieme, al buio, tra schegge che tagliano. Gaul si distende, e non si muove più.',
  'L\'osso era di un altro. L\'altro lo rivuole.',{hp:-15}],
 ['c22','c22_parete','Recitate la scena del rilievo davanti a Ymrik','intrattenere',15,
  'Uno versa, gli altri si voltano. Ymrik guarda dalla sua sedia di pietra, e alla fine batte due dita sul bracciolo: potete passare. La parte di chi si volta vi resta addosso.',
  'Uno di voi dimentica la parte. Era l\'unica cosa da non dimenticare.',{eco:5}],
 ['c23','c23_trono','Attraversate i cerchi senza calpestare un nome','acrobazia',15,
  'Tra un nome e l\'altro c\'è mezzo piede. Valkor segue i vostri passi con il dito sulla pagina, e non trova niente da segnare. Il dio-rospo, divertito, vi lascia arrivare. Le gambe vi tremano per un\'ora.',
  'Un tallone, una lettera sola. Il libro si apre.',{hp:-18},{vai:'c23_cerchi',scontro:['valkor']}]
];
const STAT={FOR:'FOR',DES:'AGI',INT:'MEN',SAG:'MEN',CAR:'MEN',COS:'FOR'};
const ABI={atletica:'FOR',acrobazia:'DES',furtivita:'DES',rapidita_mano:'DES'};
/* La via prende destinazione e nemici da una scelta vicina che porta a combattere, così segue ogni cambio della storia. */
function conVie(scene){
 return scene.map(sc=>{
  const v=VIE.find(x=>x[1]===sc.id);if(!v)return sc;
  const [,,t,abilita,cd,ok,ko,prezzo,altro={}]=v;
  const esiti=(sc.scelte||[]).flatMap(o=>[o.ok,o.ko].filter(e=>e&&Array.isArray(e.scontro)).map(e=>({e,vai:e.vai||o.vai})));
  const m=esiti.find(x=>(!altro.vai||x.vai===altro.vai)&&(!altro.scontro||x.e.scontro[0]===altro.scontro[0]))||esiti[0];if(!m)return sc;
  const stanze=(m.e.variante||{}).tipo==='esplora'; // un luogo a stanze è il capitolo: non si salta, chi riesce ci entra in vantaggio (il segno sta in «sapute»)
  const vai=altro.vai||m.vai,lotta={scontro:m.e.scontro.slice(),variante:m.e.variante?{...m.e.variante}:undefined};
  return{...sc,scelte:[...sc.scelte,{t,via:true,vai,prova:{stat:STAT[ABI[abilita]||'INT'],cd,abilita,gruppo:true},
   ok:{testo:ok,...prezzo,tutti:1,vai,...(stanze?lotta:{evitato:{scontro:lotta.scontro,variante:lotta.variante}}),...(altro.segno?{segno:altro.segno}:{})},
   ko:{testo:ko,vai,...lotta,...(altro.segno&&!stanze?{segno:altro.segno}:{})}}]}});
}
const P={VIE,conVie};
if(typeof module!=='undefined'&&module.exports)module.exports=P;
root.SQ_VIE_V2=P;
})(typeof window!=='undefined'?window:globalThis);
