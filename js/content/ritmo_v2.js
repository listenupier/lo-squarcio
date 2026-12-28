/* Il Baratro v2 — ritmo della campagna: quanti scontri per capitolo e le missioni facoltative.
   Unico punto da cambiare per il ritmo: SCONTRI_PER_CAPITOLO (1 = solo lo scontro principale, 2 = anche quello breve).
   Lo scontro breve cade sulle uscite della prima scena chiave del capitolo; il principale resta sulla seconda.
   Le missioni (una per atto) si aprono dopo la prima scena chiave del capitolo indicato e tornano dove la storia continuava.
   Va caricato prima di campagna_v2.js. */
(function(root){
const node=typeof module!=='undefined';
const SCONTRI_PER_CAPITOLO=2;
/* capitoli senza scontro breve: il finale resta com'è */
const SENZA_BREVE=['c24'];
/* lo scontro breve cambia obiettivo o terreno: a capitoli alterni questi due, se OBIETTIVI (sotto) non ne dà uno suo */
const VARIANTI_BREVI=[
 /* il primo scontro della campagna è questo: nemici vicini, si vince solo colpendo */
 {tipo:'stretto',nemiciInMeno:1,cols:8,rows:5,testo:'Il passaggio è stretto: poco spazio per girare attorno.'},
 /* si vince anche solo resistendo, ma sono al completo, arrivano subito e chi non cade non lascia niente (rules.js, chiudi5e) */
 {tipo:'resisti',giri:4,nemiciInMeno:0,menoDaSolo:1,cols:8,rows:6,testo:'Resistete quattro giri e feritene almeno uno: poi si ritirano. Ogni nemico abbattuto vale di più.'}
];
/* Obiettivi dei singoli capitoli (js/dnd5e/obiettivi5e.js): quello che la scena sta già raccontando */
const raggiungi=(meta,testo)=>({tipo:'raggiungi',meta,nemiciInMeno:0,menoDaSolo:1,cols:14,rows:6,testo});
const proteggi=(nome,img,testo)=>({tipo:'proteggi',giri:4,protetto:{nome,img},nemiciInMeno:0,menoDaSolo:1,cols:9,rows:6,testo});
const interrompi=(rito,testo)=>({tipo:'interrompi',giri:4,rito,nemiciInMeno:0,cols:10,rows:6,testo});
/* luogo a stanze: porte, cose da esaminare, allarme (js/content/esplora_v2.js) */
const esplora=(luogo,testo)=>({tipo:'esplora',luogo,nemiciInMeno:0,testo});
const OBIETTIVI={
 c02:esplora('cantina_ferri','Qualcuno sale dal condotto. La grata che lo chiude ha perso i perni: trovateli, e chiudetela.'),
 c03:proteggi('Ilwen Marr','pg_umano_chirurgo_f','Ilwen non smette di cucire. Tenete lontano da lei quella cosa per quattro giri.'),
 c04:interrompi('riempia la tavoletta','Una Sivane non combatte: scrive i vostri nomi. Abbattete lei e le altre si fermano.'),
 c05:raggiungi('il cancello','Il cancello è in fondo. Devono arrivarci due di voi su tre.'),
 c08:raggiungi('la galleria alta','La galleria alta è troppo stretta per la sua fune. Devono arrivarci due di voi su tre.'),
 c11:interrompi('la lampada si accenda','Un Tilmar regge la lampada e non si muove. Abbattete lui prima che faccia luce.'),
 c12:raggiungi('la scala','Sulla scala un carrello non sale. Devono arrivarci due di voi su tre.'),
 c13:proteggi('Il testimone','pg_gettati','Il testimone è ancora legato alla sedia. Teneteli lontani da lui per quattro giri.'),
 c14:interrompi('dia l\'allarme','Un Karth sta prendendo fiato per gridare. Abbattete lui prima che dia l\'allarme.'),
 c15:interrompi('la marea salga','Un Nereth chiama la marea e non si volta. Abbattete lui prima che salga.'),
 c18:raggiungi('la scalinata','Un carceriere non lascia il suo piano. Devono arrivare alla scalinata due di voi su tre.'),
 c19:proteggi('Aldous Marr','pg_umano_cacciatore','Aldous tiene uniti i bordi della crepa e non può lasciarli. Copritelo per quattro giri.'),
 c20:interrompi('finisca di scrivervi','Una Lisaeu sta copiando i vostri nomi. Abbattete lei prima dell\'ultima riga.'),
 c21:raggiungi('l\'arco','L\'arco è in fondo, oltre le ossa. Devono arrivarci due di voi su tre.')
};
/* Missioni facoltative, una per atto: si aprono dopo la prima scena chiave del capitolo «cap». */
const MISSIONI=[
 {id:'m1',atto:'I',cap:'c04',lumite:45,xp:30,
  voce:{titolo:'Una voce al porto',vis:'lanterna',
   testo:"Prima che ripartiate, un ragazzo della dogana vi ferma sotto il portico. La vecchia dogana del molo basso è finita sott'acqua con le casse dentro, dice: casse di lumite con il sigillo ancora intatto. Nessuno ci va più. Di notte, tra le travi, si vedono muovere dei marchi roventi.",
   si:'Andate alla dogana allagata (missione facoltativa)',no:'Non è affar vostro: proseguite'},
  luogo:{titolo:'La dogana allagata',vis:'lanterna',
   testo:"L'acqua arriva alle ginocchia. Le casse sono impilate su un soppalco, i sigilli di cera ancora rossi. Sulle travi qualcosa si muove e lascia segni bruciati nel legno bagnato.",
   furtivo:{t:'Salite in silenzio e calate le casse',stat:'AGI',cd:13,
    ok:"Tre casse scendono senza un rumore. Dentro c'è lumite in barre, avvolta nella tela cerata.",
    ko:"Una trave cede sotto il peso. I segni roventi si voltano tutti verso di voi."},
   forza:{t:'Prendetevele con la forza',testo:"Scendete dal soppalco con le armi in mano. Quelli sulle travi scendono a loro volta."},
   lascia:{t:'Lasciate perdere',testo:"Le casse restano dove sono. L'acqua continua a salire."}}},
 {id:'m2',atto:'II',cap:'c12',lumite:60,xp:40,
  voce:{titolo:'Le cinghie tagliate',vis:'mano',
   testo:"Accanto ai binari un minatore cuce una cinghia da carico e non vi guarda in faccia. Ogni notte, dice, qualcosa nella galleria bassa taglia le cinghie e si porta via quello che c'è nei carrelli. A chi lo ferma darà la paga di una settimana, in lumite.",
   si:'Scendete nella galleria bassa (missione facoltativa)',no:'Lasciate le cinghie a chi le cuce'},
  luogo:{titolo:'La galleria bassa',vis:'pozzo',
   testo:"Tra i puntelli l'acqua è nera e ferma. Un telo da carico pende a metà, gonfio di qualcosa che si muove ancora.",
   furtivo:{t:'Tagliate il telo e guardate cosa c\'è dentro',stat:'MEN',cd:14,
    ok:"Dentro ci sono solo cristalli color osso, e ognuno batte piano. Il minatore vi paga senza fare domande.",
    ko:"Dentro c'è un viso. Poi non c'è più. Qualcosa sale dall'acqua.",eco:1},
   forza:{t:'Aspettate che esca, armi pronte',testo:"L'acqua si gonfia attorno ai puntelli. Escono in più di uno."},
   lascia:{t:'Tornate sui binari',testo:"Il minatore riprende a cucire la cinghia. Non vi chiede niente."}}},
 {id:'m3',atto:'III',cap:'c19',lumite:80,xp:60,
  voce:{titolo:'La casa murata',vis:'porta',
   testo:"In una via di Aumeril tutte le porte sono murate dall'interno. Su una c'è un segno di gesso fresco: qualcuno ci è entrato dopo l'abbandono. Dietro quel muro, dicono i segni, c'è una scorta di lumite che nessuno ha mai bruciato.",
   si:'Abbattete il muro (missione facoltativa)',no:'Lasciate la via com\'è'},
  luogo:{titolo:'Le sedie di pietra',vis:'ossa',
   testo:"Il muro cede al secondo colpo. Dentro, file di sedie di pietra guardano la parete, e su ognuna c'è una lampada spenta piena di lumite. Nell'angolo buio qualcosa si alza.",
   furtivo:{t:'Prendete le lampade senza farvi notare',stat:'AGI',cd:15,
    ok:"Le lampade passano di mano in mano senza un tintinnio. Quello nell'angolo non si volta.",
    ko:"Una lampada urta la pietra. Nell'angolo, qualcosa si volta."},
   forza:{t:'Affrontate quello che si alza',testo:"Si alza piano, come chi ha aspettato a lungo."},
   lascia:{t:'Richiudete il muro',testo:"Ogni lumite bruciata qui allarga il Cancello. Forse è meglio che resti al buio."}}}
];
const RITMO={SCONTRI_PER_CAPITOLO,SENZA_BREVE,VARIANTI_BREVI,OBIETTIVI,MISSIONI};
if(node)module.exports=RITMO;else root.SQ_RITMO_V2=RITMO;
})(this);
