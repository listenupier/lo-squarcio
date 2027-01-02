/* Baratro D&D 5e — La notte al campo: tra un capitolo e l'altro ogni eroe fa una cosa sola.
   I vantaggi per lo scontro stanno in pg.notte e si consumano nel primo scontro che segue (scontro5e-live.js, avvia). */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const CO = isNode ? require('./dnd5e/condizioni5e.js') : root.SQ_CONDIZIONI5E;

  const ME = isNode ? require('./medaglioni5e.js') : root.SQ_MEDAGLIONI5E;

  const SANITA_FUOCO = 6, SANITA_FUORI = 3, SANITA_MINIMA = 10, INIZIATIVA = 10;
  const quota = (v, max) => (max ? (Number.isFinite(v) ? v : max) / max : 1);
  const viteDi = (p) => quota(p.hp, p.hpMax), menteDi = (p) => quota(p.san, p.sanMax);
  // il compagno messo peggio; da soli vale per sé
  const peggiore = (p, tutti, come) => tutti.filter((x) => x.id !== p.id).sort((a, b) => come(a) - come(b))[0] || p;
  const bottino = (strato) => 10 + 5 * ((strato || 0) + 1);
  const resa = (p,strato) => Math.round(bottino(strato)*(p.venaDoppia===true?2:1)*ME.raccolta(p));
  const calma = (p) => { const m = p.sanMax || 50; p.san = Math.min(m, (Number.isFinite(p.san) ? p.san : m) + SANITA_FUOCO); };

  // Un reperto di lavorazione per strato. Le due destinazioni sono alternative.
  const utensili={
    forgia:['Forgia','Tenaglie da cordaio','c03_aldous_con_voi','Aldous'],
    cucina:['Cucina','Paiolo del cantiniere','c05_prigioniero_salvato','Il cantiniere'],
    alchimia:['Alambicco','Filtro di canna','c12_selvana_con_voi','La donna Selvana'],
    runa:['Banco delle rune','Bulino senza numero','c14_cenere_con_voi','Il Cenere']
  };
  const materie=[
    ['ribattino','Ribattino di gabbia','forgia'],['stagno','Stagno delle reti','cucina'],
    ['garza','Garza di cantina','alchimia'],['selce','Selce di Dolmor','runa'],
    ['ferro_rogo','Ferro del rogo','forgia'],['giunco','Giunco di Selvane','alchimia'],
    ['basalto','Basalto inciso','runa'],['rame','Rame dei bracieri','cucina'],
    ['meteorite','Scheggia stellare','runa'],['tela_vael','Tela delle vele','alchimia'],
    ['argento_coppa','Argento delle vasche','cucina'],['maglia_fondo','Anello di catena','forgia']
  ];
  const quanti=(p,k)=>p.materie?.[k]??0;
  function dotazione(p){
    return [...materie.filter(([k])=>quanti(p,k)>0).map(([k,n])=>n+' ×'+quanti(p,k)),
      ...Object.entries(utensili).filter(([k])=>p.utensili?.[k]===true).map(([,u])=>u[1])].join(' · ');
  }
  const fonte=strato=>materie[strato]||materie[0];
  const SCELTE = {
    guardia: { nome: 'Fai la guardia', desc: () => 'Nel prossimo scontro agisci tra i primi.',
      fa: (p) => { p.notte = { tipo: 'guardia' }; return 'resta di guardia tutta la notte.'; } },
    lama: { nome: 'Prepara il primo colpo', desc: () => 'Nel prossimo scontro il tuo primo attacco ha vantaggio.',
      fa: (p) => { p.notte = { tipo: 'lama' }; return 'prepara con cura il primo colpo.'; } },
    ferite: { nome: 'Cuci le ferite', desc: (p, tutti) => { const x = peggiore(p, tutti, viteDi); return `${x === p ? 'Torni' : `${x.nome} torna`} in piena salute, con un po' di Vita in più nel prossimo scontro.`; },
      fa: (p, tutti) => {
        const x = peggiore(p, tutti, viteDi);
        x.hp = x.hpMax; x.scorza = Math.max(x.scorza||0,4 + (p.livello || 1));
        return x === p ? 'si ricuce da solo le ferite.' : `ricuce le ferite di ${x.nome}.`;
      } },
    fuoco: { nome: 'Parla accanto al fuoco', desc: (p, tutti) => `${tutti.length > 1 ? 'Tu e il compagno più scosso ritrovate' : 'Ritrovi'} ${SANITA_FUOCO} di Eco.`,
      fa: (p, tutti) => {
        const x = peggiore(p, tutti, menteDi);
        calma(p); if (x !== p) calma(x);
        return x === p ? 'parla da solo al fuoco, finché la voce smette di tremare.' : `resta a parlare con ${x.nome} finché il fuoco si abbassa.`;
      } },
    fuori: { nome: 'Cerca lumite', desc: (p, tutti, strato) => `${p.venaDoppia===true?"Carta della vena doppia attiva. ":""}Ne trovi ${resa(p,strato)} e raccogli una scaglia e «${fonte(strato)[1]}» (${utensili[fonte(strato)[2]][0]}), ma perdi ${SANITA_FUORI} di Eco.`,
      no: (p) => ((Number.isFinite(p.san) ? p.san : p.sanMax || 50) - SANITA_FUORI < SANITA_MINIMA ? 'La tua mente non reggerebbe un\'altra notte là fuori' : ''),
      fa: (p, tutti, strato) => {
        const raccolto=resa(p,strato),[k,n]=fonte(strato);
        p.materie={...p.materie,[k]:quanti(p,k)+1};
        p.lumite = (p.lumite || 0) + raccolto;
        delete p.venaDoppia;
        p.scaglie = (p.scaglie || 0) + 1;
        p.san = (Number.isFinite(p.san) ? p.san : p.sanMax || 50) - SANITA_FUORI;
        return `esce a cercare e torna con ${raccolto} lumite, una scaglia e «${n}». Non dice cosa ha visto.`;
      } }
  };

  const famigli = {
    nebbia: ['Gatto di nebbia','Indagare e Percezione',['indagare','percezione']],
    falena: ['Falena del velo','Furtività e Inganno',['furtivita','inganno']],
    rospo: ['Rospo di salina','Medicina e Sopravvivenza',['medicina','sopravvivenza']]
  };
  const legame = p => Object.prototype.hasOwnProperty.call(famigli,p?.famiglio) ? famigli[p.famiglio] : null;
  const fiuto = (p,ab) => (legame(p)?.[2].includes(ab) ? 2 : 0) + ME.prova(p,ab);
  const nomeEco = p => p.formaEco==='brina'?'Arciere di brina':p.formaEco==='baluardo'?'Baluardo di sale':'Eco';
  const ricette = {
    falena: ['Lega la falena del velo','Ti segue nella campagna. +2 a Furtività e Inganno nelle scene.',p=>{p.famiglio='falena'}],
    rospo: ['Lega il rospo di salina','Ti segue nella campagna. +2 a Medicina e Sopravvivenza nelle scene.',p=>{p.famiglio='rospo'}],
    brina: ['Evoca un arciere di brina','Tira a distanza fino a 10 caselle. Dura tre round nel prossimo scontro o finché resti in piedi.',p=>{p.evoca=true;p.formaEco='brina'}],
    baluardo: ['Evoca un baluardo di sale','Lento e corazzato, combatte in mischia. Dura tre round nel prossimo scontro o finché resti in piedi.',p=>{p.evoca=true;p.formaEco='baluardo'}],
    infuso: ['Bolli la corteccia','Ogni compagno in piedi, te incluso, recupera 4 Vita e 2 Eco.',(p,tutti)=>{
      for(const x of tutti)if(x.hp>0 && Number.isFinite(x.hpMax)){
        x.hp=Math.min(x.hpMax,x.hp+4);
        const max=x.sanMax||50;
        x.san=Math.min(max,(x.san??max)+2);
      }
    }],
    vena: ['Carta della vena doppia','Raddoppia la lumite della prossima ricerca al campo. Si consuma una volta sola.',p=>{p.venaDoppia=true}],
    famiglio: ['Lega il gatto di nebbia','Ti segue nella campagna. +2 a Indagare e Percezione nelle scene.',p=>{p.famiglio='nebbia'}],
    evoca: ['Evoca un’Eco','Combatte da sola nei primi tre round del prossimo scontro. Si dissolve se cadi.',p=>{p.evoca=true}],
    forgia: ['Forgia un rostro','Vantaggio al primo attacco e 2 Vita temporanea.',p=>{
      p.notte={tipo:'lama'}; p.scorza=Math.max(2,p.scorza||0);
    }],
    alchimia: ['Distilla il sale','Recuperi 10 Eco.',p=>{
      const max=p.sanMax||50;
      p.san=Math.min(max,(p.san??max)+10);
    }],
    runa: ['Incidi una runa','Agisci fra i primi e hai vantaggio al primo attacco.',p=>{
      p.notte={tipo:'runa'};
    }],
    cucina: ['Prepara il brodo','Almeno 4 Vita temporanea per ciascuno, senza cumulo.',(p,tutti)=>{
      tutti.forEach(x=>{x.scorza=Math.max(4,x.scorza||0)});
    }]
  };
  for(const [id,[nome,desc,effetto]] of Object.entries(ricette)){
    SCELTE[id]={nome,desc:()=>desc+' Costa 1 scaglia.',
      no:p=>!Number.isSafeInteger(p.scaglie)||p.scaglie<1?'Manca una scaglia':
        id==='vena'&&p.venaDoppia===true?'Hai una carta ancora da usare':
        ['famiglio','falena','rospo'].includes(id)&&p.famiglio?'Il famiglio è già con te':
        ['evoca','brina','baluardo'].includes(id)&&p.evoca?'Hai già preparato il richiamo':
        id==='alchimia'&&(p.san??p.sanMax??50)>=(p.sanMax||50)?'Eco già piena':'',
      fa:(p,tutti)=>{effetto(p,tutti);p.scaglie--;return 'usa una scaglia per la preparazione «'+nome+'».'}
    };
  }
  const lavori=new Set();
  for(const [k,n,tipo] of materie){
    const [stazione,strumento,segno,maestro]=utensili[tipo];
    const prezzo=S=>S.c.segni?.[segno]?0:5;
    const manca=p=>!Number.isSafeInteger(quanti(p,k))||quanti(p,k)<1;
    const consuma=p=>{p.materie[k]--;if(!p.materie[k])delete p.materie[k]};
    const attrezzo='attrezzo_'+k,usa='lavora_'+k;
    lavori.add(attrezzo);lavori.add(usa);
    SCELTE[attrezzo]={
      nome:stazione+' · '+strumento,
      visibile:(S,p)=>!manca(p)&&!p.utensili?.[tipo],
      desc:(p,t,strato,S)=>n+' e '+(prezzo(S)?'5 lumite.':'0 lumite. '+maestro+' ti ha mostrato come fare.')+
        ' Per il resto della campagna paghi 4 lumite in meno per ogni scorta di questa stazione (minimo 1).',
      no:(p,S)=>manca(p)?'Manca '+n:p.utensili?.[tipo]?'Strumento già pronto':
        !Number.isSafeInteger(p.lumite)||p.lumite<prezzo(S)?'Servono 5 lumite':'',
      fa:(p,t,strato,S)=>{
        consuma(p);p.lumite-=prezzo(S);p.utensili={...p.utensili,[tipo]:true};
        return 'trasforma «'+n+'» in «'+strumento+'».';
      }
    };
    SCELTE[usa]={
      nome:ricette[tipo][0]+' · '+n,visibile:(S,p)=>!manca(p),
      desc:()=>ricette[tipo][1]+' Consuma «'+n+'» al posto della scaglia.',
      no:p=>manca(p)?'Manca '+n:SCELTE[tipo].no({...p,scaglie:1}),
      fa:(p,t)=>{consuma(p);ricette[tipo][2](p,t);return 'usa «'+n+'» per «'+ricette[tipo][0]+'».'}
    };
  }
  // Medaglioni: un reperto preciso e una notte, per un aiuto che resta tutta la campagna.
  for(const [k,m] of Object.entries(ME.TUTTI)){
    const id='medaglia_'+k,reperto=materie.find(x=>x[0]===m.da)[1];
    const manca=p=>!Number.isSafeInteger(quanti(p,m.da))||quanti(p,m.da)<1;
    lavori.add(id);
    SCELTE[id]={
      nome:m.n,visibile:(S,p)=>!manca(p)&&!ME.posseduti(p).includes(k),
      desc:(p,t,strato,S)=>{const q=ME.prezzo(S,k);return m.t+' Consuma «'+reperto+'» e '+q+' lumite.'+(q<m.costo?' '+m.chi+': metà prezzo.':'')+' Resta tuo; al collo se ne porta uno solo.'},
      no:(p,S)=>manca(p)?'Manca '+reperto:ME.posseduti(p).includes(k)?'Ce l\'hai già':
        !Number.isSafeInteger(p.lumite)||p.lumite<ME.prezzo(S,k)?'Servono '+ME.prezzo(S,k)+' lumite':'',
      fa:(p,t,strato,S)=>{
        p.materie[m.da]--;if(!p.materie[m.da])delete p.materie[m.da];
        p.lumite-=ME.prezzo(S,k);ME.ottieni(p,k);
        return 'chiude «'+reperto+'» in «'+m.n+'».';
      }
    };
  }
  // Un'intera notte per produrre una scorta trasportabile.
  const scorte = {
    prepara_tazza:['Cucina','te_serre',13,5,'tazza'],
    prepara_rifiuto:['Forgia','ferro_lucchetti',12,5,'rifiuto'],
    prepara_lettura:['Alambicco','inchiostro_nomi',16,7,'lettura'],
    prepara_silenzio:['Banco delle rune','cera_muta',19,7,'silenzio'],
    prepara_stigmi:['Alambicco','benda_selvani',22,11,'stigmi'],
    prepara_soglia:['Forgia','chiodo_cancello',32,15,'soglia'],
    prepara_astri:['Cucina','sale_xhorneth',36,17,'astri'],
    prepara_attesa:['Banco delle rune','sigillo_rinvio',38,20,'attesa'],
    stecca: ['Forgia','stecca_argano',12,3],
    nodo: ['Banco delle rune','nodo_quiete',16,6],
    fascia: ['Alambicco','impacco_scolo',3,1],
    cera: ['Banco delle rune','sigillo_cera',8,2],
    razione: ['Cucina','razione_minatori',10,2],
    grani: ['Forgia','rosario_sale',15,4]
  };
  for(const [id,[stazione,item,costo,cap,origine]] of Object.entries(scorte)){
    const tipo=Object.keys(utensili).find(k=>utensili[k][0]===stazione);
    const prezzo=p=>p?.utensili?.[tipo]===true?Math.max(1,costo-4):costo;
    const oggetto=(isNode?require('./data.js'):root.SQ_DATA).OGGETTI[item];
    SCELTE[id]={
      visibile:S=>!origine||S.c.ricordi?.[ricordi[origine][0]]?.id===origine,
      nome:stazione+' · '+oggetto.n,
      desc:p=>oggetto.t+'. Nello zaino per 1 scaglia e '+prezzo(p)+' lumite.'+(prezzo(p)<costo?' '+utensili[tipo][1]+' · risparmi '+(costo-prezzo(p))+'.':''),
      no:(p,S)=>!SCELTE[id].visibile(S)?'Ricetta non appresa':
        origine&&S.c.ricordi[ricordi[origine][0]].cap>=S.c.cap?'Dalla prossima sosta':S.c.cap<cap?'Disponibile alla sosta '+cap:
        !Number.isSafeInteger(p.scaglie)||p.scaglie<1?'Manca una scaglia':
        !Number.isSafeInteger(p.lumite)||p.lumite<prezzo(p)?'Servono '+prezzo(p)+' lumite':
        p.zaino!=null&&!Array.isArray(p.zaino)?'Zaino non disponibile':'',
      fa:p=>{
        p.zaino=[...(p.zaino||[]),item];
        p.scaglie--;p.lumite-=prezzo(p);
        return 'ripone nello zaino «'+oggetto.n+'».';
      }
    };
  }
  const ha=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const preparazione=id=>ha(ricette,id)||ha(scorte,id);
  // Un solo ricordo per bivio e per compagnia. Nessuna scadenza dopo lo sblocco.
  const ricordi = {
    tazza:['maelis',5,'c05_te_bevuto','Tè delle serre','Maelis lascia il fondo dolce. Filtralo con un lembo di lino.','te_serre'],
    rifiuto:['maelis',5,'c05_patto_rifiutato','Ferro dei lucchetti','A un rifiuto, Maelis chiude il libro. Piega un ferro a forma di fermaglio.','ferro_lucchetti'],
    lettura:['ripiano',7,'c07_nomi_letti','Inchiostro dei nomi','I nomi pronunciati restano sulla lingua. Sciogli il nero delle schegge.','inchiostro_nomi'],
    silenzio:['ripiano',7,'c07_nomi_ignorati','Cera muta','Sul ripiano avete lasciato i nomi al buio. Incidi una runa senza voce.','cera_muta'],
    stigmi:['selvani',11,'c11_stigma_mostrato','Benda dei Selvani','Hai mostrato lo Stigma. Lascia scoperto il segno e fascia i bordi.','benda_selvani'],
    soglia:['thessali',15,'c15_sigillo_noto','Chiodo del Cancello','Conosci il nome del sigillo. Battilo nel ferro finché il metallo tace.','chiodo_cancello'],
    astri:['stelle',17,'c17_stelle_lette','Sale di Xhorneth','Disponi i grani nel disegno delle stelle prima di gettarli nel brodo.','sale_xhorneth'],
    attesa:['venn',20,'c20_offerta_differita','Sigillo del rinvio','Venn vi ha dato tempo. Imprimi nella cera il solco di una penna asciutta.','sigillo_rinvio'],
    impronta:['cassa',1,'c01_cassa_sigillata','Cera intatta','Avete richiuso la cassa. Riproduci il sigillo a memoria.','sigillo_cera'],
    scheggia:['cassa',1,'c01_cassa_aperta','Scheggia di Haldrim','Avete aperto la cassa. Pesta la polvere rimasta nelle cuciture.','impacco_scolo'],
    ciotola:['valle',9,'c09_ferita_curata','La ciotola restituita','Avete curato la ferita. In fondo alla ciotola è rimasto del sale.','rosario_sale'],
    respiro:['conchiglia',12,'c12_conchiglia_presa','Il ritmo della conchiglia','Incidi nella cera una tacca per ogni respiro.','sigillo_cera'],
    pane:['testimone',13,'c13_testimone_liberato','Mani libere','Il testimone ha impastato il pane. Resta a vegliare il forno.','razione_minatori'],
    voce:['testimone',13,'c13_testimone_ascoltato','La ricetta del testimone','Hai ascoltato il testimone. Prova il suo impacco.','impacco_scolo'],
    incisione:['iscrizione',18,'c18_iscrizione_letta','La vena chiusa','Ricopia nella cera la scritta della Maestra.','sigillo_cera'],
    posto:['ilwen',21,'c21_nome_tenuto','Il posto di Ilwen','Cucina contando le porzioni come faceva lei: una in più.','razione_minatori']
  };
  function ricordo(S,id){
    const [gruppo,cap,segno,nome,storia,item]=ricordi[id], c=S.c;
    // «posto» vale anche per le partite in cui Ilwen era uscita viva (prima del 2 gennaio 2027)
    const g=c.segni||{},vale=g[segno]||(id==='posto'&&g.c21_ilwen_salvata&&!g.c21_nome_bruciato);
    if(!(c.cap>=cap && vale)||c.ricordi?.[gruppo])return null;
    const o=(isNode?require('./data.js'):root.SQ_DATA).OGGETTI[item];
    return {gruppo,item,id,nome,desc:storia+' '+o.n+' · '+o.t+'. Una notte, senza spese. Una sola volta per il gruppo.'+(scorte['prepara_'+id]?' Imparate la ricetta per le prossime soste.':'')};
  }
  function memoria(S){
    return Object.values(S.c?.ricordi||{}).filter(x=>x&&ha(ricordi,x.id)).map(x=>{
      const r=ricordi[x.id],o=(isNode?require('./data.js'):root.SQ_DATA).OGGETTI[r[5]];
      return 'Sosta '+x.cap+' · '+r[3]+' — '+x.nome+' ha preparato '+o.n+'. '+r[4]+(scorte['prepara_'+x.id]?' Ricetta appresa · '+SCELTE['prepara_'+x.id].desc():'');
    });
  }
  const fatte = (S) => (S.c && S.c.notte && S.c.notte.cap === S.c.cap ? S.c.notte.fatte : {});
  const aperta = (S, p) => Boolean(S.c && S.c.fase === 'citta' && S.c.cap > 0 && p && p.v5e && p.stato === 'ok');
  const compagni = (S) => S.membri.map((id) => S.pgs[id]).filter((p) => p && p.v5e && p.stato === 'ok');

  // per lo schermo: null se non è il momento
  const riti={ritmo:'Ritmo di Ilwen',cenere:'Patto del nome bruciato',morso:'Patto della fame',patto:'Patto del guardiano',purifica:'Rito della cenere'};
  function offerta(S,p){
    if(!aperta(S,p)||S.combat||S.combat5e||!S.membri.includes(p.id))return null;
    const debito=p.debitoFondo??0;
    if(!Number.isInteger(debito)||debito<0||debito>100)return null;
    const fascia=Math.floor(debito/20),costo=12+2*fascia,perdita=2+fascia;
    const titolo=['Integro','Sussurrato','Segnato','Vincolato','Consacrato'][Math.min(4,fascia)];
    const blocco=debito+costo>100?'Supereresti 100 Debito':
      (p.san??p.sanMax??50)-perdita<SANITA_MINIMA?'Eco insufficiente':'';
    // Il primo segno di salvezza può precedere il sacrificio al Cancello.
    const segni=S.c.segni||{};
    const cancello=S.c.cap>=21&&!p.ritoCancello?
      (segni.c21_nome_tenuto?'ritmo':segni.c21_nome_bruciato?'cenere':segni.c21_ilwen_salvata?'ritmo':null):null;
    const impedimento=cancello==='ritmo'?(debito?'':'Non hai Debito'):
      blocco||(!compagni(S).some(x=>(x.scorza||0)<5)?'Tutti hanno già almeno 5 Vita temporanea':'');
    return {cancello,impedimento,debito,costo,perdita,titolo,blocco,puoPurificare:debito>0&&Number.isSafeInteger(p.scaglie)&&p.scaglie>0};
  }
  function rito(S,p,id){
    const o=offerta(S,p);
    if(!o)return {errore:'Rito non disponibile'};
    if(id==='ritmo'||id==='cenere'){
      if(id!==o.cancello||o.impedimento)return {errore:'Rito del Cancello non disponibile'};
      if(id==='ritmo')p.debitoFondo=Math.max(0,o.debito-20);
      else{
        p.debitoFondo=o.debito+o.costo;
        p.san=(p.san??p.sanMax??50)-o.perdita;
        for(const x of compagni(S))x.scorza=Math.max(x.scorza||0,5);
      }
      p.ritoCancello=id;
    }else if(id==='patto'||id==='morso'){
      if(o.blocco)return {errore:o.blocco};
      p.debitoFondo=o.debito+o.costo;
      p.san=(p.san??p.sanMax??50)-o.perdita;
      if(id==='morso'){
        p.notte={tipo:'lama'};
        for(const x of compagni(S))if(x.hp>0&&Number.isFinite(x.hpMax))x.hp=Math.min(x.hpMax,x.hp+5);
      }else{
        p.scorza=Math.max(p.scorza||0,8);
        p.notte={tipo:'guardia'};
      }
    }else{
      if(!o.puoPurificare)return {errore:'Servono un debito e una scaglia'};
      p.debitoFondo=Math.max(0,o.debito-8);
      p.scaglie--;
    }
    S.c.notte={cap:S.c.cap,fatte:{...fatte(S),[p.id]:id}};
    return {testo:riti[id]+' · Debito '+o.debito+' → '+p.debitoFondo};
  }
  // in che riquadro del campo sta ogni voce; l'ordine è quello della schermata
  const GRUPPI=['La notte','Ricordi','Medaglioni','Preparazioni','Compagni e richiami','Scorte per lo zaino','Al banco'];
  const gruppo=id=>ha(ricordi,id)?'Ricordi':id.startsWith('medaglia_')?'Medaglioni':lavori.has(id)?'Al banco':
    ha(scorte,id)?'Scorte per lo zaino':['famiglio','falena','rospo','evoca','brina','baluardo'].includes(id)?'Compagni e richiami':
    ha(ricette,id)?'Preparazioni':'La notte';
  function elenco(S, p) {
    if (!aperta(S, p)) return null;
    const mia = fatte(S)[p.id] || null, tutti = compagni(S);
    return { fatta: mia ? (riti[mia]||ricordi[mia]?.[3]||SCELTE[mia]?.nome||null) : null,
      voci: Object.keys(ricordi).map(id=>ricordo(S,id)).filter(Boolean).map(x=>({...x,motivo:p.zaino!=null&&!Array.isArray(p.zaino)?'Zaino non disponibile':''})).concat(Object.entries(SCELTE).filter(([id,x])=>x.visibile?.(S,p)!==false&&(!preparazione(id)||p.scaglie>0||scorte[id]?.[4])).map(([id, x]) => ({ id, nome: x.nome, desc: x.desc(p, tutti, S.strato,S), motivo: x.no ? x.no(p,S) : '' }))).map(v=>({...v,gruppo:gruppo(v.id)})) };
  }

  // ritorna { errore } oppure { testo }
  function scegli(S, p, id) {
    if (!aperta(S, p)) return { errore: 'Si sceglie solo al campo' };
    if(typeof id!=='string'||(!ha(SCELTE,id)&&!ha(riti,id)&&!ha(ricordi,id)))return {errore:'Scelta non valida'};
    if(!S.membri.includes(p.id)||S.pgs[p.id]!==p||S.combat||S.combat5e)return {errore:'Non disponibile'};
    if(Object.prototype.hasOwnProperty.call(riti,id)){
      if(fatte(S)[p.id])return {errore:'La notte è una sola'};
      return rito(S,p,id);
    }

    if (fatte(S)[p.id]) return { errore: 'La notte è una sola' };
    if(ha(ricordi,id)){
      const r=ricordo(S,id);
      if(!r)return {errore:'Ricordo non disponibile'};
      if(p.zaino!=null&&!Array.isArray(p.zaino))return {errore:'Zaino non disponibile'};
      S.c.ricordi={...S.c.ricordi,[r.gruppo]:{id,cap:S.c.cap,nome:p.nome}};
      S.c.notte={cap:S.c.cap,fatte:{...fatte(S),[p.id]:id}};
      p.zaino=[...(p.zaino||[]),r.item];
      return {testo:'conserva il ricordo «'+r.nome+'».'};
    }
    const x = SCELTE[id], no = x.no ? x.no(p,S) : '';
    if (no) return { errore: no };
    if (!S.c.notte || S.c.notte.cap !== S.c.cap) S.c.notte = { cap: S.c.cap, fatte: {} };
    S.c.notte.fatte[p.id] = id;
    return { testo: x.fa(p, compagni(S), S.strato,S) };
  }

  // primo scontro dopo il campo: quello che si è preparato passa alla creatura e si consuma
  function entra(p, c) {
    if (p.scorza) c.hpTemp = Math.max(c.hpTemp || 0, p.scorza);
    if (p.notte && ['guardia','runa'].includes(p.notte.tipo)) c.sveglio = INIZIATIVA;
    if (p.notte && ['lama','runa'].includes(p.notte.tipo)) CO.aggiungi(c, 'mira', { fonte: c.id });
    delete p.scorza; delete p.notte;
    ME.entra(p, c);
  }

  const richiedeCapitolo = id => typeof id!=='string'||ha(ricordi,id)||preparazione(id)||lavori.has(id)||ha(riti,id)||id==='fuori'||id==='ferite';
  const SQ_CAMPO5E = { GRUPPI, dotazione, memoria, legame, fiuto, nomeEco, richiedeCapitolo, SCELTE, elenco, scegli, entra, bottino, offerta };
  if (isNode) module.exports = SQ_CAMPO5E;
  else root.SQ_CAMPO5E = SQ_CAMPO5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
