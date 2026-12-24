/* Il Baratro v2 — i capi si annunciano: un segno due scene prima, e il nome quando arrivano.
   indizio = frase in fondo alla scena indicata (chi gioca impara che cosa lo aspetta, mai i numeri);
   arrivo = frase in coda a ogni esito che apre lo scontro con quel capo.
   Tsathoggua e Nyarlathotep li presenta già la storia. */
(function(root){
const node=typeof module!=='undefined';
const CAPI={
 gruvar:{scena:'c02_cella',indizio:'Sopra il soffitto qualcosa di pesante si sposta lungo una rotaia. La Maestra segue il rumore con gli occhi. «Gruvar», dice. «Prima muoveva le casse. Adesso muove chi vuole uscire.»',
  arrivo:'La rotaia si ferma sopra di voi. Gruvar scende lungo le sue catene, enorme, con la lanterna crepata sull\'elmo, e una mano è già sulla leva della gru.'},
 dovren:{scena:'c04_portico',indizio:'Dal molo arriva un tonfo di ottone, poi un altro. Ysmera inclina la testa. «È Dovren, la bilancia della dogana», dice. «Pesa chi passa. Se siete tutti dalla stessa parte, vi trova pesanti.»',
  arrivo:'Sopra la porta della dogana due piatti d\'ottone si abbassano, e in mezzo si apre un occhio. Dovren ha smesso di fare l\'insegna.'},
 sarvik:{scena:'c06_sonno',indizio:'Prima di chiudere gli occhi sentite delle cesoie, nel frutteto. Un colpo, una pausa, un colpo. Qualcuno pota di notte. Maelis lo chiama Sarvik, e chiude sempre le persiane prima di dirlo.',
  arrivo:'Le cesoie, adesso, sono dentro la stanza. Sarvik il potatore si china a guardarvi, cerca il ramo di troppo, e lo trova.'},
 mirak:{scena:'c08_lettura',indizio:'Lontano, nella nebbia, un corno suona due note. Qualcuno, più lontano ancora, risponde «arrivo». Ilwen stringe la corda. «Mirak», dice. «Chiama quelli che si perdono. Poi li tiene.»',
  arrivo:'Il corno suona da vicino. Mirak esce dalla nebbia, e la nebbia dietro di lui è piena di persone che hanno risposto.'},
 kordath:{scena:'c10_piazza',indizio:'Sopra la catasta pende una campana senza battaglio. Un ragazzo se ne accorge guardando voi che guardate. «Kordath è sceso a camminare», spiega. «Quando il canto finisce, torna.»',
  arrivo:'Il canto è finito. Kordath, il battaglio, arriva a passi che fanno tremare i denti, e non vi serve chiedere che cosa manchi alla campana.'},
 aurgon:{scena:'c12_tempio',indizio:'Lungo la scala, a ogni pianerottolo, qualcuno ha graffiato un orario di uscita, e poi lo ha corretto. «È Aurgon, il caposquadra», dice la donna Selvana. «Il suo turno non finisce. Nemmeno quello degli altri.»',
  arrivo:'Una lampada da miniera si accende in fondo alla sala. Aurgon guarda l\'orario graffiato sul vetro, lo corregge, e vi mette in lista.'},
 menulor:{scena:'c14_racconto',indizio:'A metà racconto il testimone abbassa la voce. «Chi parla, qui, poi incontra Menulor. Porta una maschera da cerimonia. Quando se ne va, nessuno sa più come vi chiamavate.»',
  arrivo:'La fila dei Ceneri si apre per lasciar passare una maschera da cerimonia. Menulor non chiede i vostri nomi. È venuto a prenderli.'},
 emmerac:{scena:'c16_mezzanotte',indizio:'Sotto il pelo dell\'acqua una luce gialla gira intorno all\'isolotto. Gli adepti ritirano i piedi. «Emmerac», mormora uno. «Un elmo da palombaro. Dentro non c\'è nessuno da anni, e cammina lo stesso.»',
  arrivo:'L\'acqua si gonfia e ne esce un elmo d\'ottone, grande come una campana. Emmerac sale sulla piattaforma e versa mare a ogni passo.'},
 ithrenn:{scena:'c18_arco',indizio:'Dal fondo della scalinata sale un rumore di catene: non una, tante, e tutte a tempo. Ysmera le conta. «Cento», dice. «E una mano sola che le tiene. In questa prigione lo chiamavano Ithrenn.»',
  arrivo:'Cento catene si tendono insieme. All\'altro capo c\'è Ithrenn, con un anello al dito per ricordarsi quante sono. Ne prepara altre, una per ciascuno di voi.'},
 kyrmund:{scena:'c20_bottega',indizio:'Dalla stanza sul retro arriva un ticchettio secco, d\'osso contro osso. «Kyrmund fa i conti», dice Venn, e versa. «Non disturbatelo. Quando un conto non torna, esce a cercare la differenza.»',
  arrivo:'Il ticchettio nel retro si ferma. Kyrmund deve piegarsi in due per passare dalla porta. Ha l\'abaco d\'osso in mano e vi guarda uno alla volta: siete voi, la differenza.'},
 vhaalor:{scena:'c22_citta',indizio:'In una fontana asciutta c\'è un trono rovesciato, e sul trono la forma di un corpo. Aldous passa la mano sulla scritta senza sapere perché gli fa male. «Vhaalor», legge. «Il primo gettato. Gli hanno lasciato la corona.»',
  arrivo:'Il registro dei padroni si apre da solo. Vhaalor si alza dalla prima riga: un cadavere con la corona, e tutta la pazienza di chi è caduto per primo.'},
 yhuun:{scena:'c22_sera',indizio:'Sotto la fontana la roccia deglutisce. Ysmera ritira la mano. «Yhuun», dice. «È la bocca, non la gola. Sta davanti a chi dorme, e morde chi arriva con le armi in mano.»',
  arrivo:'Il pavimento davanti a Tsathoggua si spacca in una fila di denti di pietra. Yhuun, la bocca della roccia, si apre tra voi e il dio-rospo, e il dio-rospo non ha nemmeno alzato una palpebra.'}
};
/* Chi va dal dio-rospo con le armi trova prima Yhuun: chi parla, o dice un nome, no. */
const SCAMBI=[{scena:'c23_trono',scelta:0,scontro:['yhuun']}];
function conCapi(scene){
 const ind={};for(const k in CAPI)(ind[CAPI[k].scena]=ind[CAPI[k].scena]||[]).push({testo:CAPI[k].indizio});
 const arriva=e=>{if(!e||!Array.isArray(e.scontro))return e;const c=e.scontro.map(n=>CAPI[n]).find(Boolean);
  return c?{...e,testo:[e.testo,c.arrivo].filter(Boolean).join('\n\n')}:e};
 return scene.map(sc=>{
  const scelte=(sc.scelte||[]).map((o,i)=>{const x=SCAMBI.find(x=>x.scena===sc.id&&x.scelta===i),cambia=e=>{if(!x||!e||!e.scontro)return e;const n={...e,scontro:x.scontro.slice()};delete n.variante;return n};
   return{...o,ok:arriva(cambia(o.ok)),...(o.ko?{ko:arriva(cambia(o.ko))}:{})}});
  return{...sc,scelte,...(ind[sc.id]?{seguiti:[...(sc.seguiti||[]),...ind[sc.id]]}:{})}});
}
const SQ_CAPI_V2={CAPI,SCAMBI,conCapi};
if(node)module.exports=SQ_CAPI_V2;else root.SQ_CAPI_V2=SQ_CAPI_V2;
})(typeof globalThis!=='undefined'?globalThis:this);
