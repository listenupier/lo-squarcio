/* Il Baratro v2 — cose che si trovano nei luoghi a stanze (regole: js/dnd5e/roba5e.js). Restano nel luogo: non entrano nello zaino.
   fa: cura | calma | olio si usano una volta (usa = il pulsante); le altre valgono finché le porti.
   inizio: quelle che il gruppo si spartisce prima di muoversi, in più dell'equipaggiamento di classe. */
(function(root){
const ROBA={
 unguento:{n:'Unguento',fa:'cura',usa:'Spalma l\'unguento',d:'+Vita a te o a chi hai accanto',testo:'{eroe} spalma l\'unguento. Brucia, poi smette.'},
 sali:{n:'Sali amari',fa:'calma',usa:'Annusa i sali',d:'+Eco a te o a chi hai accanto',testo:'{eroe} rompe la boccetta sotto il naso di {chi}. Il mondo torna al suo posto.'},
 olio:{n:'Fiasca d\'olio',fa:'olio',usa:'Tira l\'olio',d:'1d8 + fuoco che resta',testo:'{eroe} tira la fiasca. Il vetro si rompe, e la fiamma arriva subito dopo.'},
 frutto:{n:'Frutto gonfio',fa:'acido',usa:'Tira il frutto',d:'1d8+2, e schizza chi è accanto',testo:'{eroe} tira il frutto. Prima di arrivare, ha già aperto la bocca.'},
 mannaia:{n:'Mannaia dei ferri',fa:'colpo',piu:2,d:'+2 Sangue in mischia'},
 grembiule:{n:'Grembiule bagnato',fa:'elude',d:'due dadi per eludere: scivola dalle mani'},
 moneta:{n:'Moneta senza faccia',fa:'coraggio',d:'due dadi contro la paura'},
 lente:{n:'Lente dell\'archivista',fa:'cerca',d:'due dadi quando esamini'},
 torcia:{n:'Torcia',fa:'luce',d:'fa luce dove vai, anche al buio'},
 cuneo:{n:'Cuneo di ferro',fa:'cuneo',d:'le porte che sbarri reggono il doppio'},
 corda:{n:'Corda',fa:'corda',d:'tiri via un compagno da 3 caselle'},
 feltro:{n:'Suole di feltro',fa:'piano',d:'rovistando in fretta fai meno rumore'}
};
const INIZIO=['unguento','torcia','olio','sali','cuneo','corda','feltro','unguento','olio'];
const SQ_ROBA_V2={ROBA,INIZIO};
if(typeof module!=='undefined')module.exports=SQ_ROBA_V2;else root.SQ_ROBA_V2=SQ_ROBA_V2;
})(typeof globalThis!=='undefined'?globalThis:this);
