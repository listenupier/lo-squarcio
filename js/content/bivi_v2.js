/* Il Baratro v2 — bivi: nei primi capitoli alcune scelte cambiano davvero la strada.
   - SCENE: scene che si vedono solo se si imbocca quella via;
   - MODIFICHE: uscite del vault che portano altrove, con o senza scontro;
   - ALLEATI: chi avete aiutato combatte al vostro fianco (creatura guidata dal gioco, js/scontro5e-live.js).
   Il vault è generato e non si tocca a mano. Va caricato prima di campagna_v2.js. */
(function(root){
const node=typeof module!=='undefined';
const STRETTO={tipo:'stretto',nemiciInMeno:1,cols:8,rows:5,testo:'Il passaggio è stretto: poco spazio per girare attorno.'};
const SCENE=[
 {id:'c01_scolo',cap:'c01',titolo:'Lo scolo',vis:'lanterna',
  testo:'La grata cede senza rumore. Lo scolo scende accanto alle scale, basso, con un dito d\'acqua tiepida. Dalle fessure vedete la rampa: un uomo in giacca da cantiniere conta i gradini, e nessuna lanterna riesce a dargli un\'ombra. Più avanti, nell\'acqua, qualcosa di magro raschia un nome dalla pietra. Non vi ha ancora sentito.',
  scelte:[
   {t:'Passate alle sue spalle in silenzio',prova:{stat:'AGI',cd:12},
    ok:{testo:'Un passo alla volta. Raschia, e non si volta. Siete già sotto, e nessuno vi ha contati.',xp:35,segno:'c01_uomo_senza_ombra',vai:'c01_cantine'},
    ko:{testo:'L\'acqua vi tradisce. La cosa smette di raschiare e si volta, senza fretta.',segno:'c01_uomo_senza_ombra',scontro:['sodd'],variante:STRETTO,vai:'c01_cantine'}},
   {t:'Colpite per primi',prova:null,
    ok:{testo:'Si accorge di voi quando è tardi. Quasi.',segno:'c01_uomo_senza_ombra',scontro:['sodd'],variante:{...STRETTO,vita:.65,testo:'Lo avete colto di sorpresa: è già ferito.'},vai:'c01_cantine'}},
   {t:'Fategli crollare addosso la grata',prova:{stat:'FOR',cd:13},
    ok:{testo:'Il ferro cade di piatto. Sotto, qualcosa si muove ancora per un poco, poi smette.',xp:35,vai:'c01_cantine'},
    ko:{testo:'Il ferro vi scappa di mano e fa un rumore che si sente fino in fondo.',hp:-2,scontro:['sodd'],variante:STRETTO,vai:'c01_cantine'}}]},
 {id:'c01_travi',cap:'c01',titolo:'Sopra le travi',vis:'lanterna',
  testo:'Con il canto chiuso nel legno, la cantina è muta. Adesso sentite bene il passo sopra di voi: lento, da un gancio all\'altro. Seguiva il suono, e il suono non c\'è più. Si ferma. Ascolta. Le scale sono a venti passi.',
  scelte:[
   {t:'Attraversate la cantina senza un rumore',prova:{stat:'AGI',cd:13},
    ok:{testo:'Venti passi, e nessuno dei venti si sente. Sopra di voi un gancio dondola, vuoto.',xp:40,vai:'c01_risalita'},
    ko:{testo:'Al dodicesimo passo la cassa urta un tavolo. Il gancio smette di dondolare.',scontro:['harkul'],vai:'c01_risalita'}},
   {t:'Lanciate una moneta in fondo alla cantina',prova:null,
    ok:{testo:'La moneta tintinna lontano, e il passo la segue. Era una di quelle con un nome sopra. Vi sembra di averlo saputo.',lumite:-10,eco:1,vai:'c01_risalita'}},
   {t:'Aspettatelo sotto la lanterna',prova:null,
    ok:{testo:'Scende dove volevate voi: in piena luce, con le spalle ai ganci.',scontro:['harkul'],variante:{vita:.75,testo:'Lo avete aspettato alla luce: parte svantaggiato.'},vai:'c01_risalita'}}]},
 {id:'c02_tenda',img:'cap_02',cap:'c02',titolo:'Dietro la tenda',vis:'lanterna',
  testo:'Passi sulle scale. Avete appena il tempo di scivolare dietro la tenda di cuoio. Entrano due Ceneri, maschere di ceramica, e non salutano. Uno infila la mano nella tasca della Maestra e ne tira fuori il diario. Lei non si oppone. Guarda la tenda.',
  scelte:[
   {t:'Restate nascosti e ascoltate',prova:null,
    ok:{testo:'«Per il forno», dice uno. «Per il mercante», lo corregge l\'altro. «Paga meglio.» Se ne vanno senza spegnere la lanterna.',xp:35,segno:'c02_diario_lasciato',vai:'c02_ultime'}},
   {t:'Spegnete la lanterna e strappateglielo',prova:{stat:'AGI',cd:13},
    ok:{testo:'Buio, una spallata, cuoio caldo tra le mani. Quando riaccendono, la tenda si muove ancora e voi non ci siete più.',xp:40,segno:'c02_diario_preso',vai:'c02_ultime'},
    ko:{testo:'Avete il diario. Avete anche una mano guantata sulla spalla.',segno:'c02_diario_preso',scontro:['gruvar'],vai:'c02_ultime'}},
   {t:'Uscite allo scoperto e affrontateli',prova:null,
    ok:{testo:'Il diario cade a terra tra voi e loro. Nessuno si china a prenderlo.',segno:'c02_diario_preso',scontro:['gruvar'],vai:'c02_ultime'}}]},
 {id:'c02_molo',img:'sfondo_05',cap:'c02',titolo:'Il molo di notte',vis:'lanterna',
  testo:'La porta di servizio dà su un molo deserto. Su una bitta siede una donna giovane con le mani rosse, e fa nodi su una corda che non lega niente. Conta sottovoce. «Sette», dice quando vi vede. «Vi aspettavo a nove.» Alle vostre spalle i Ceneri provano la maniglia.',
  scelte:[
   {t:'Aiutatela a tendere la corda sulla porta',prova:null,
    ok:{testo:'Un nodo, due, tre. La maniglia gira a vuoto. Vi fascia un graffio che non avevate notato. «Ilwen», dice. «Scendo anch\'io.»',hp:4,xp:15,segno:'c02_ilwen_molo',vai:'fine_capitolo'}},
   {t:'Chiedetele una barca',prova:{stat:'MEN',cd:12},
    ok:{testo:'«Di là.» Remate senza lanterna. Lei resta a riva, e la sua voce vi conta finché non la sentite più.',xp:25,segno:'c02_ilwen_molo',vai:'fine_capitolo'},
    ko:{testo:'«Barche, no. Ne mancano sempre.» Tornate indietro per i vicoli, con il fiato dei Ceneri sul collo.',eco:1,vai:'fine_capitolo'}}]},
 {id:'c03_reti',cap:'c03',titolo:'Il magazzino delle reti',vis:'lanterna',
  testo:'Senza il nome di Aldric le porte del porto restano chiuse. Vi tocca un magazzino di reti, mezzo allagato. A notte fonda qualcuno solleva la sbarra da fuori. Sono in tre, portuali, con un solo coltello e molta fame. Dietro di loro, tra le reti, si muove una cosa che loro non hanno visto.',
  scelte:[
   {t:'Avvertiteli e combattete accanto a loro',prova:null,
    ok:{testo:'Il più vecchio si volta, vede, e vi lancia una lanterna invece del coltello.',segno:'c03_portuali',scontro:['ombrell'],alleato:'portuale',vai:'c03_taverna'}},
   {t:'Lasciate che li prenda e uscite dal retro',prova:null,
    ok:{testo:'Le reti si chiudono. Nella tasca di una giacca abbandonata c\'è di che pagare una settimana. Nessuno vi chiede com\'è arrivata a voi.',lumite:35,eco:2,vai:'c03_taverna'}},
   {t:'Tagliate le reti addosso a tutti',prova:{stat:'AGI',cd:13},
    ok:{testo:'Cadono in un solo mucchio, uomini e cosa. Gli uomini ne escono di corsa. La cosa no.',xp:40,segno:'c03_portuali',vai:'c03_taverna'},
    ko:{testo:'Le reti prendono i tre. La cosa resta libera, e guarda voi.',scontro:['ombrell'],vai:'c03_taverna'}}]},
 {id:'c04_palo',img:'cap_04',cap:'c04',titolo:'Al suo posto',vis:'lanterna',
  testo:'Il Cenere aspetta. La piazza trattiene il fiato. Il prigioniero vi guarda, e scuote appena la testa: no. Avete il tempo di un respiro prima che i sette si ricordino di essere sette.',
  scelte:[
   {t:'Tagliate i lacci e correte',prova:{stat:'AGI',cd:13},
    ok:{testo:'La folla si apre davanti a voi e si richiude dietro. Nessuno ha visto niente. Lo giureranno tutti.',xp:45,segno:'c04_palo_libero',vai:'c04_portico'},
    ko:{testo:'I lacci cedono, ma la folla è lenta. Il primo Cenere vi raggiunge ai piedi del palco.',segno:'c04_palo_libero',scontro:['marchak'],vai:'c04_portico'}},
   {t:'Comprate la sua vita',prova:null,
    ok:{testo:'Il Cenere pesa la lumite nel palmo. «Per oggi», dice. L\'uomo viene slegato, e non riesce a stare in piedi.',lumite:-30,segno:'c04_palo_libero',vai:'c04_portico'}},
   {t:'Abbassate gli occhi e tornate tra la folla',prova:null,
    ok:{testo:'Il coltello riprende. Il suono non cambia, ma adesso lo riconoscete.',eco:1,vai:'c04_portico'}}]}
];
/* scelta = posizione nella scena del vault; esiti = quali uscite cambiano; piu = frase aggiunta all'esito */
const MODIFICHE=[
 {scena:'c01_lampade',scelta:1,esiti:['ok'],vai:'c01_scolo',piu:'Con un dito vi indica una grata, accanto alla porta.'},
 {scena:'c01_cassa',scelta:1,esiti:['ok'],vai:'c01_travi',senzaScontro:true},
 {scena:'c02_diario',scelta:1,esiti:['ok'],vai:'c02_tenda',senzaScontro:true,senzaSegno:true,piu:'Poi si volta verso le scale. «Nascondetevi.»'},
 {scena:'c02_uscita',scelta:2,esiti:['ok'],vai:'c02_molo'},
 {scena:'c03_porto',scelta:0,esiti:['ok'],segno:'c03_aldric_mano',piu:'Fa un cenno, e uno dei suoi falenidi si stacca dal muro e vi segue.'},
 {scena:'c03_porto',scelta:2,esiti:['ok'],vai:'c03_reti'},
 {scena:'c03_aldous',scelta:1,esiti:['ok'],piu:'Slega un\'ascia corta dalla cintura. Combatterà con voi.'},
 {scena:'c04_piazza',scelta:0,esiti:['ok'],vai:'c04_palo',testo:'Un Cenere vi guarda con calma. «Sì. Se volete prendere il suo posto.» Poi si fa da parte, e vi porge il coltello dal manico.'},
 {scena:'c05_prigione',scelta:0,esiti:['ok'],lumite:60,piu:'Maelis vi fa scivolare una borsa nel palmo, come una mancia.'},
 {scena:'c05_prigione',scelta:2,esiti:['ok'],piu:'Prima dell\'alba qualcuno ha già aperto la gabbia. Il cantiniere vi aspetta sotto gli alberi, con una sbarra di ferro in mano.'}
];
/* Chi combatte con voi, e quando: la prima regola vera vince. «se» è una condizione sui segni, come nelle scene. */
const CHI={
 falenide:{nome:'Falenide di Aldric',ca:12,vita:.8,vel:7,attacco:'Lama corta',dado:6,tipo:'tagliente',entra:'Un falenide di Aldric apre le ali e si mette davanti a voi.'},
 portuale:{nome:'Portuale',ca:11,vita:.8,vel:6,attacco:'Uncino da carico',dado:6,tipo:'perforante',entra:'Il portuale pianta i piedi accanto a voi.'},
 aldous:{nome:'Aldous Marr',ca:14,vita:1,vel:5,attacco:'Ascia da cordaio',dado:8,tipo:'tagliente',img:'pg_umano_cacciatore',entra:'Aldous Marr scende con voi, l\'ascia nella mano di cristallo.'},
 cantiniere:{nome:'Il cantiniere',ca:12,vita:.9,vel:6,attacco:'Sbarra di ferro',dado:8,tipo:'contundente',img:'pg_umano_sangue',entra:'Il cantiniere di Haldrim alza la sbarra. «Uno ve lo devo.»'}
};
const REGOLE=[
 {scene:['c03_taverna'],se:{segno:'c03_aldric_mano'},chi:'falenide'},
 {scene:['c05_alba','c06_tela'],se:{segno:'c05_prigioniero_salvato'},chi:'cantiniere'},
 {scene:['c03_lumite','c04_nome','c07_arco','c08_corpo','c12_','c15_'],se:{segno:'c03_aldous_con_voi'},chi:'aldous'}
];
/* L'alleato di questo scontro, o null. ok(req) dice se la condizione è vera; livello = media del gruppo. */
function alleatoPer(scena,ok,livello,diretto){
 const r=diretto?{chi:diretto}:REGOLE.find(x=>x.scene.some(s=>s.endsWith('_')?String(scena).startsWith(s):s===scena)&&ok(x.se));
 const a=r&&CHI[r.chi];if(!a)return null;
 const l=Math.max(1,Math.round(livello||1));
 return{id:'alleato_'+r.chi,nome:a.nome,img:a.img||null,entra:a.entra,ca:a.ca+Math.floor(l/4),hp:Math.round((8+6*l)*a.vita),vel:a.vel,multiattacco:l>=5?2:1,
  stats:{FOR:14,DES:12,COS:14,INT:10,SAG:12,CAR:10},cr:Math.max(.25,l/3),
  attacchi:[{id:'att_0',nome:a.attacco,bonus:4+Math.floor(l/3),danno:[1,a.dado,2+Math.floor(l/4)],tipo:a.tipo}]};
}
/* Aggiunge i bivi alle scene già pronte (dopo ritmo e conseguenze). strati = {c01:0,...} */
function conBivi(scene,strati){
 const mod={};MODIFICHE.forEach(m=>(mod[m.scena]=mod[m.scena]||[]).push(m));
 const cambia=(e,m)=>{const o={...e};
  if(m.vai)o.vai=m.vai;if(m.senzaScontro){delete o.scontro;delete o.variante}if(m.senzaSegno)delete o.segno;
  if(m.segno)o.segno=m.segno;if(m.lumite)o.lumite=m.lumite;
  if(m.testo)o.testo=m.testo;if(m.piu)o.testo=[o.testo,m.piu].filter(Boolean).join(' ');return o};
 const out=scene.map(sc=>{const l=mod[sc.id];if(!l)return sc;
  return{...sc,scelte:sc.scelte.map((o,i)=>{const m=l.find(x=>x.scelta===i);if(!m)return o;
   const n={...o};m.esiti.forEach(k=>{if(o[k])n[k]=cambia(o[k],m)});return n})}});
 for(const s of SCENE)out.push({tipo:'capitolo',req:null,varianti:[],dialogo:[],ambiente:[],regia:[],strato:(strati||{})[s.cap]||0,bivio:true,...s,
  scelte:s.scelte.map(o=>({...o,vai:o.ok.vai,ok:{...o.ok},...(o.ko?{ko:{...o.ko}}:{})}))});
 return out;
}
const SQ_BIVI_V2={SCENE,MODIFICHE,CHI,REGOLE,alleatoPer,conBivi};
if(node)module.exports=SQ_BIVI_V2;else root.SQ_BIVI_V2=SQ_BIVI_V2;
})(typeof globalThis!=='undefined'?globalThis:this);
