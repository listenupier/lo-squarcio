/* Il Baratro v2 — l'epilogo: che cosa resta di chi avete incontrato, che cosa porta con sé ogni eroe, i numeri della discesa.
   Il finale (finali_v2.js) dice come va il mondo; qui si raccolgono solo cose già successe al tavolo, lette dai segni.
   Regole dei testi: ogni riga deve restare vera con qualunque finale, quindi parla di prima del varco e non del mondo dopo;
   chi il finale nomina o perde qui non compare (chi:). Mai dire se un eroe è uomo o donna. */
(function(root){
const node=typeof module!=='undefined';
/* ogni filo: chi riguarda, poi le varianti in ordine; vale la prima che torna. no: segni che la smentiscono */
const v=(se,t,no=[])=>({se:[].concat(se),t,no});
const FILI=[
{id:'nave',v:[v('c03_nave_salva','A Vessarak una nave pende ancora dal suo gancio. L\'avete tenuta su voi, leva dopo leva.'),v('c03_nave_persa','A Vessarak c\'è un gancio vuoto. Ci avete provato, e chi lavora al porto se lo ricorda.')]},
{id:'cantiniere',v:[v('c05_prigioniero_ceduto','Su un tronco di Corvenne c\'è una croce per un cantiniere che aveva visto un corpo muoversi. L\'avete consegnato voi.'),v('c05_prigioniero_salvato','Un cantiniere di Haldrim è uscito dalla gabbia di Corvenne. Aveva visto un corpo muoversi, e voi gli avete creduto.')]},
{id:'ysolde',chi:['Maestra','Ysolde'],v:[v('c15_ysolde_tenuta','Il nome di Ysolde Marrenth è acceso sotto l\'acqua nera, un palmo più giù della superficie. L\'avete chiesto voi.'),v('c06_filo_tagliato','Ysolde Marrenth ha posato la penna. Credeva di non poterlo fare, prima di voi.'),
 v('c06_filo_cucito','Accanto al filo di Ysolde ci sono tre punti storti. Sono i vostri.'),v('c08_nome_inciso','Il nome della Maestra è entrato nella roccia di Dolmor. Non si legge. C\'è.'),v('c02_nome_detto','Una volta, in una cella, avete detto ad alta voce il nome di Ysolde Marrenth. È uscito da quella stanza prima di voi.')]},
{id:'lumite',v:[v('c08_giuramento_rotto','Avevate giurato di non bruciare più lumite. È durato meno di una lampada.'),v(['c08_bruciare_mai','c08_lampade_spente'],'Avevate giurato di non bruciare più lumite. Sette lampade spente, e sette nomi detti piano nel buio.')]},
{id:'rogo',v:[v('c10_uomo_armato','L\'uomo che doveva bruciare a Ymrath ha raccolto il palo a cui era legato, e l\'ha usato per tenervi accanto la strada.'),v('c10_uomo_lasciato','L\'uomo del rogo l\'avete slegato, e poi lasciato seduto nella gola. Non ha protestato.'),
 v('c10_condannato_bruciato','A Ymrath un uomo è bruciato mentre guardavate. Dopo, tutto è sembrato più normale del dovuto.'),v('c10_condannato_salvo','A Ymrath quaranta fedeli hanno visto che un rogo si può fermare.')]},
{id:'tempio',v:[v('c12_selvana_con_voi','Dieci persone sono uscite dal tempio prima dell\'acqua. La prima cosa che hanno chiesto è stata il pane.'),v('c12_tempio_annegato','L\'argento di un altare è finito nelle vostre borse. Chi ci pregava davanti è rimasto sotto.')]},
{id:'cenere',v:[v('c14_cenere_con_voi','Uno dei Ceneri si è tolto la maschera davanti a voi. Sotto c\'era un viso qualunque, che ricominciava.')]},
{id:'testimone',v:[v('c13_testimone_lasciato','L\'uomo dell\'ago ha finito di parlare perché nessuno lo ha fermato. Eravate lì.'),v('c13_testimone_liberato','L\'uomo dell\'ago ha raccontato la sua storia senza che nessuno gli tenesse la mano ferma.')]},
{id:'chiusa',v:[v('c16_adepti_liberi','Gli adepti della chiusa hanno ancora il segno della corda ai polsi. L\'ultimo nodo, però, l\'hanno fatto loro.'),v('c16_adepti_taciuti','Undici voci, poi nove, poi sette. Qualcuno di voi le conta ancora.'),v('c16_marea','Di Tuul è rimasta la bacchetta con cui batteva il tempo. L\'acqua l\'avete aperta voi.')]},
{id:'vene',v:[v('c18_vene_chiuse','Nel corpo sotto Xhorneth le vene sono chiuse, ognuna con un nome che qualcuno di voi aveva perso.'),v('c18_vene_aperte','Dalle vene del corpo la lumite cola ancora. Ysmera ha sentito riempirsi la vostra borsa, e ha ritirato il chiodo.')]},
{id:'vael',chi:['Aldric'],v:[v('c19_vael_con_voi','Aldric Vael ha ritrovato un nome su un muro. Glielo avete letto voi, e quella volta non ha parlato di debiti.'),v('c19_vael_al_muro','Una lanterna si muove lungo il muro dei nomi. Vael è ripartito dalla prima riga.')]},
{id:'corda',chi:['Ilwen','Aldous'],v:[v('c21_corda_divisa','Ilwen e Aldous Marr hanno tenuto la stessa corda, un capo per uno. Lui non sapeva più perché si fidasse. Si fidava.'),v(['c21_nome_prestato','c21_nome_tenuto'],'Il nome di Ilwen Marr è rimasto fuori dal Cancello, perché dentro c\'è quello di uno di voi.'),v('c21_nome_tenuto','Ilwen Marr ha contato fino in fondo. Il suo nome lo avete portato fuori voi, e lo dite spesso, perché non si consumi.'),v('c21_corda_ilwen','Una corda ha un nodo in più del necessario. Nessuno di voi lo scioglie, e nessuno sa dire perché.'),v('c21_nome_prestato','Ilwen è uscita dal Cancello perché al suo posto c\'era il nome di uno di voi. Non ha saputo chi ringraziare.'),
 v('c21_nome_bruciato','Aldous accennava una canzone, sempre fino a metà. L\'altra metà la sapeva Ilwen.'),v(['c21_ilwen_salvata'],'Il polso di Ilwen batteva a tempo con la terra. L\'avete tenuto finché ha ripreso il suo.')]},
{id:'servi',v:[v('c22_servo_con_voi','I servi di Dhurgaal si sono passati una coppa d\'acqua, di mano in mano. Nessuno aveva mai versato per loro.'),v('c22_servi_comandati','I servi di Dhurgaal hanno obbedito un\'ultima volta. L\'ordine era vostro.')]},
{id:'rospo',v:[v('c23_custode_congedato','Un trono, nel punto più basso, è vuoto. Chi ci sedeva ha ascoltato un giuramento e ha detto che era stanco.'),v('c23_tsathoggua_chiuso','Il dio-rospo ha ascoltato i vostri morti, uno per uno. Li sa ancora tutti.'),v('c23_nomi_taciuti','La sala del dio-rospo è piena di nomi senza padrone. Li avevate voi, e li avete taciuti.')]},
];
/* i sei passati: chi ha chiuso i conti nell'ultima scena personale, e chi ha tenuto il reperto */
const PASSATI={
archivista:['arch','Con Velmar {n} non ha più righe da riempire. I cancellati hanno smesso di aspettare.','{n} porta l\'Indice al fianco. A volte lo apre, e cerca una riga che non c\'è.'],
cacciatore:['cacc','Nessuno insegue più nessuno per conto di {n}.','{n} porta il fischietto d\'osso. Ogni tanto, da qualche parte, una muta alza la testa.'],
chirurgo:['chir','Le mani di {n} sono ferme. L\'ultima visita non aveva un prezzo.','{n} lavora con i ferri del vecchio maestro. Li pulisce due volte, sempre.'],
esule:['esul','La settima sedia non aspetta più {n}.','{n} ha un sonno che ha già visto tutto, e non si spaventa più.'],
sangue:['sang','{n} ha lasciato la tavola della casa sommersa, e la sua gente non ha chiamato indietro nessuno.','{n} non sente più il freddo. È un dono di famiglia.'],
predone:['pred','Nella camera del tesoro non c\'è un cartellino con il nome di {n}.','{n} fa girare tra le dita il dado del fondatore. Il sette esce più spesso di quanto dovrebbe.'],
};
const STATI=[
[p=>(p.follieIndefinite||[]).length>1,'{n} a volte risponde a qualcuno che gli altri non sentono.'],
[p=>(p.stigmi||[]).length>1,'Il Baratro ha lasciato a {n} più di un segno. {n} ha smesso di coprirli.'],
[p=>p.sanMax&&p.san<p.sanMax*.4,'{n} dorme con una lanterna accesa, e non spiega perché.'],
[p=>p.sanMax&&p.san>=p.sanMax*.9,'{n} ricorda tutto. Qualche notte preferirebbe di no.'],
];
const GESTI=['{n} conta gli scalini a ogni scala, sottovoce.','{n} tiene una scheggia di lumite spenta chiusa nel pugno.','{n} si volta ogni volta che una campana tace.','{n} lascia sempre un posto libero accanto al fuoco.',
 '{n} ha inciso le vostre iniziali dentro la cintura.','{n} sa ancora che odore avevano le cantine di Haldrim.','{n} non finisce più la borraccia: lascia un sorso per qualcuno.','{n} sta sempre in fondo alla fila, e conta le schiene.'];
const MORTO='Il nome di {n} lo dicono gli altri, a turno, perché non si consumi.';
const SENZA_NOME='Fuori da questo tavolo nessuno sa più chi eravate. I nomi sono qui, per l\'ultima volta.';

const fili=(S,fin)=>{const g=S.c.segni||{},detto=fin?fin.testo+' '+(fin.perdita||''):'';
 return FILI.filter(f=>!(f.chi||[]).some(n=>detto.includes(n)||g['c24_nome_'+n.toLowerCase()])).map(f=>f.v.find(x=>x.se.every(s=>g[s])&&!x.no.some(s=>g[s]))?.t).filter(Boolean)};
/* una riga a testa, mai due uguali: prima il passato, poi quello che il Baratro ha lasciato, poi un gesto */
const eroi=S=>{const g=S.c.segni||{},usate=new Set(),senza=g.c24_nome_proprio||g.c24_tutti_nomi;
 return S.membri.map(id=>S.pgs[id]).filter(Boolean).map(p=>{let t='';const q=PASSATI[p.background];
  if(!senza){
   if(['morto','caduto'].includes(p.stato))t=MORTO;
   else if(q&&S.c.eroi?.[p.background]===p.id&&(S.c.personali||[]).includes('pers_'+q[0]+'_3'))t=g['pers_'+q[0]+'_saldo']?q[1]:q[2];
   else t=STATI.find(([f,x])=>!usate.has(x)&&f(p))?.[1]||GESTI.find(x=>!usate.has(x))||'';
   usate.add(t)}
  return{id:p.id,nome:p.nome,testo:t.replaceAll('{n}',p.nome)}})};
const numeri=S=>{const B=Object.values(S.bestiario||{}),q=(n,uno,tanti)=>n?[n,n===1?uno:tanti]:null,vinti=Object.values(S.c.giochi||{}).filter(x=>x==='bene').length;
 return[q(S.giorno||0,'giorno laggiù','giorni laggiù'),q(B.reduce((a,b)=>a+(b.b||0),0),'creatura abbattuta','creature abbattute'),q(vinti,'impresa riuscita insieme','imprese riuscite insieme'),q(S.disfatte||0,'volta tutti a terra','volte tutti a terra')].filter(Boolean)};
const epilogo=(S,fin)=>({fili:fili(S,fin),eroi:eroi(S),numeri:numeri(S),senzaNome:(S.c.segni||{}).c24_nome_proprio||(S.c.segni||{}).c24_tutti_nomi?SENZA_NOME:''});
/* da mandare agli amici: solo testo */
const racconto=(S,fin,titolo,testo)=>{const e=epilogo(S,fin);return[`IL BARATRO · ${S.nome}`,titolo+(fin?` (finale ${fin.n} di 31)`:''),'',testo,'',...e.fili.map(t=>'· '+t),'',e.senzaNome,...e.eroi.map(x=>x.testo||x.nome),'',e.numeri.map(([n,t])=>n+' '+t).join(' · ')].join('\n').replace(/\n{3,}/g,'\n\n').trim()};
const API={FILI,PASSATI,GESTI,epilogo,racconto};
if(node)module.exports=API;else root.SQ_EPILOGO_V2=API;
})(typeof globalThis!=='undefined'?globalThis:this);
