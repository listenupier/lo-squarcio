/* Baratro — Scontro tattico 5e dentro la partita vera.
   Stato serializzabile in S.combat5e (gira sull'host, i client lo ricevono con S). Nessun DOM.
   I dadi vengono da un seed salvato nello stato: un salvataggio ripreso dà gli stessi tiri. */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const req = (p, g) => (isNode ? require(p) : root[g]);
  const DEMO = () => req('./scontro5e-demo.js', 'SQ_SCONTRO5E_DEMO');
  const CB = () => req('./dnd5e/combat5e.js', 'SQ_COMBAT5E');
  const CA = () => (isNode ? require('./campo5e.js') : root.SQ_CAMPO5E);
  const CR = () => req('./dnd5e/creatura5e.js', 'SQ_CREATURA5E');
  const BR = () => req('./dnd5e/bridge.js', 'SQ_BRIDGE5E');
  const SA = () => req('./dnd5e/sanita5e.js', 'SQ_SANITA5E');
  const NV2 = () => req('./dnd5e/nemici-v2.js', 'SQ_NEMICI5E');
  const ST = () => req('./dnd5e/stanza5e.js', 'SQ_STANZA5E');
  const BE = () => req('./bestiario5e.js', 'SQ_BESTIARIO5E');
  const SR = () => req('./dnd5e/strati5e.js', 'SQ_STRATI5E');
  const OB = () => req('./dnd5e/obiettivi5e.js', 'SQ_OBIETTIVI5E');
  const MC = () => req('./dnd5e/mosse-capi5e.js', 'SQ_MOSSE5E');
  const FE = () => req('./dnd5e/ferite5e.js', 'SQ_FERITE5E');
  const ES = () => req('./dnd5e/esplora5e.js', 'SQ_ESPLORA5E');
  const MAP = () => req('./mapgen.js', 'SQ_MAPGEN');

  const TEMPO_TURNO = 90000;
  // in tanti si aspetta meno chi è distratto: dopo questo tempo il personaggio si difende e passa
  const tempoTurno = (n) => (n >= 5 ? 60000 : TEMPO_TURNO);
  // eroi che giocano insieme: si pensa nello stesso momento, quindi bastano 20 secondi in più a testa
  const PER_COMPAGNO = 20000;
  const TEMPO_ENIGMA = 45000; // quanto resta almeno, sul turno, dopo ogni mossa a un rompicapo
  const TEMPO_LENTO = 30000; // chi ha già lasciato scadere un turno senza fare niente
  const RIENTRO = 10000, RITMO_ASSENTE = 1500; // chi si stacca: tempo per rientrare, poi ritmo delle mosse automatiche
  const INSIEME_DA = 5;
  // in tanti la stanza si allarga (di lato: il telefono sta in orizzontale)
  const misuraMappa = (n, cols, rows) => (n >= 5 ? { cols: cols + 2, rows: rows < 8 ? rows + 1 : rows } : { cols, rows });
  const MAX_LOG = 40;
  // Punti esperienza per grado di sfida (numeri della regola 5e)
  const XP_PER_GS = { 0: 10, 0.125: 25, 0.25: 50, 0.5: 100, 1: 200, 2: 450, 3: 700, 4: 1100, 5: 1800, 6: 2300, 7: 2900,
    8: 3900, 9: 5000, 10: 5900, 11: 7200, 12: 8400, 13: 10000, 14: 11500, 15: 13000, 16: 15000, 17: 18000, 18: 20000,
    19: 22000, 20: 25000, 21: 33000, 22: 41000, 23: 50000, 24: 62000, 25: 75000, 26: 90000, 27: 105000, 28: 120000,
    29: 135000, 30: 155000 };
  const xpPerGs = (gs) => {
    const k = Object.keys(XP_PER_GS).map(Number).sort((a, b) => a - b).filter((x) => x <= (Number(gs) || 0)).pop();
    return XP_PER_GS[k === undefined ? 0 : k];
  };

  const is5e = (p) => !!(p && p.v5e && p.stats);
  // Il gioco usa lo scontro 5e solo se TUTTI i PG attivi sono 5e (i vecchi salvataggi restano col vecchio combattimento)
  function puoUsare(S, attivi) {
    return attivi.length > 0 && attivi.every(is5e) && !S.combat && !S.combat5e;
  }

  // Dadi deterministici dal seed: stesso seed e stesso contatore, stesso numero
  function rngDi(st) {
    return () => {
      st.n = (st.n || 0) + 1;
      let t = (st.seed + st.n * 0x6d2b79f5) >>> 0;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function schedaSmarrito(S, id) {
    const x = (S.smarriti || []).find((z) => z.id === id);
    if (!x) return null;
    return { n: 'Smarrito: ' + x.nome, vita: 20 + x.lvl * 6 + x.s * 6, atk: 3 + x.lvl + x.s, dif: 12 + Math.floor(x.lvl / 2) + x.s,
      danno: [2, 6, x.s], eco: 2, s: x.s, t: 'Era uno di voi.' };
  }

  // Quanti nemici: seguono i giocatori in partita. Nello scontro 5e i nemici sono i v2 dello strato:
  // i vecchi id (capo/alfa/elite) diventano il capo v2, gli smarriti restano, gli id v2 (anche i boss) passano così come sono.
  function listaNemici(S, lista, attivi, rng, origine) {
    const D = DEMO();
    const M = (root.SQ_DATA || (isNode ? require('./data.js') : {})).MOSTRI || {};
    const NV = NV2();
    const out = [];
    let capo = origine === 'elite' || origine === 'fondo';
    for (const [id, mod] of lista) {
      if (id.startsWith('smarrito_') || NV.scheda(id)) out.push({ id, mod: mod || null });
      else if ((M[id] && M[id].elite) || mod === 'alfa') capo = true;
    }
    if (capo && !out.some((n) => NV.scheda(n.id) && NV.scheda(n.id).elite)) {
      const c = NV.capo(Math.max(0, Math.min(11, S.strato)));
      if (c) out.unshift({ id: c.id, mod: null });
    }
    // con un capo in campo c'è un comune in meno: il capo da solo vale più di un comune
    const bersaglio = Math.max(2, D.mostriPerGiocatori(attivi.length) - (out.some((n) => NV.scheda(n.id) && NV.scheda(n.id).elite) ? 1 : 0));
    // i boss finali stanno da soli: hanno già azioni leggendarie e tana (js/dnd5e/nemici-v2.js, SCALA_BOSS)
    if (out.some((n) => NV.scheda(n.id) && NV.scheda(n.id).ruolo === 'boss')) return out.slice(0, 7).map((n) => ({ ...n, elite: true }));
    const pool = D.mostriDelloStrato(S.strato);
    while (out.length < bersaglio && pool.length) out.push({ id: pool[Math.floor(rng() * pool.length)].id, mod: null });
    return out.slice(0, 7).map((n) => ({ ...n, elite: Boolean((NV.scheda(n.id) && NV.scheda(n.id).elite) || n.mod === 'alfa') }));
  }

  // esperienza a testa di uno scontro che non si combatte (js/content/vie_v2.js)
  function stimaXp(S, ids, variante) {
    const attivi = S.membri.map((id) => S.pgs[id]).filter((p) => p && p.stato === 'ok'), n = Math.max(1, attivi.length), va = variante || {};
    const tutti = listaNemici(S, ids.map((id) => [id]), attivi, () => 0, 'evento');
    const meno = (va.nemiciInMeno || 0) + (n === 1 ? va.menoDaSolo || 0 : 0);
    return Math.round(tutti.slice(0, Math.max(1, tutti.length - meno)).reduce((t, x) => { const v = NV2().scheda(x.id); return t + (v ? xpPerGs(v.cr) : 0); }, 0) / n);
  }

  function avvia(S, lista, origine, opts = {}) {
    const attivi = opts.attivi || S.membri.map((id) => S.pgs[id]).filter((p) => p && p.stato === 'ok');
    const D = DEMO();
    const st = { v: 1, seed: Number.isFinite(opts.seed) ? opts.seed : Math.floor(Math.random() * 1e9), n: 0, origine: origine || 'mostro',
      strato: S.strato, turnoK: '', turnoT: 0, sel: {}, modo: {}, msg: {}, log: [], nemici: [], xp5e: 0 };
    const rng = rngDi(st);
    // variante dello scontro breve (js/content/ritmo_v2.js): terreno stretto, obiettivo «resisti», un nemico in meno
    const va = opts.variante || null;
    const mis = misuraMappa(attivi.length, (va && va.cols) || 12, (va && va.rows) || 9);
    const luogo = va && va.tipo === 'esplora' ? va.luogo : null;
    const mappa = luogo ? ES().mappaDi(luogo, S.strato) : MAP().generaStanza({ strato: S.strato, seed: Math.floor(rng() * 1e9), ...mis });
    const occupate = new Set();
    const protettoFisso=luogo&&ES().luogoDi(luogo).protetto;
    if(protettoFisso)occupate.add(protettoFisso.x+','+protettoFisso.y);
    const postiPg = D.celleLibere(mappa, mappa.spawnPg, attivi.length, occupate);
    const L = luogo && ES().luogoDi(luogo), tutti = L && L.calmo ? [] : listaNemici(S, lista, attivi, rng, origine);
    const meno = va ? (va.nemiciInMeno || 0) + (attivi.length === 1 ? va.menoDaSolo || 0 : 0) : 0;
    const nem = meno ? tutti.slice(0, Math.max(1, tutti.length - meno)) : tutti.slice(), xpPieni = luogo ? nem.slice() : null;
    const capoLuogo = L && L.agguato ? nem.splice(Math.max(0, nem.findIndex((x) => x.id === lista[lista.length - 1][0])), 1)[0] : null; // il capo del capitolo non aspetta in una stanza: scende se lo svegliano
    if (luogo) nem.length = Math.min(nem.length, ES().quanti(luogo, attivi.length)); // quasi vuoto: gli altri arrivano dopo, annunciati
    // scontri a stanze: i nemici aspettano dietro le porte, e in fondo alla lista c'è chi salirà dalla botola
    const esplora = luogo ? ES().stato(luogo, mappa, attivi.length, rng) : null, inAttesa = nem.length;
    if (luogo && !L.calmo) { const pool = L.salgono ? L.salgono.map((id) => ({ id })) : D.mostriDelloStrato(S.strato).filter((x) => !capoLuogo || x.id !== capoLuogo.id); for (let i = 0; i < ES().ARRIVI(attivi.length, luogo); i++) nem.push({ id: pool[Math.floor(rng() * pool.length)].id, mod: null, elite: false }); }
    if (capoLuogo) nem.push(capoLuogo);
    const officia = L && L.rito && L.rito.officiante, stR = officia && mappa.stanze[officia.y][officia.x]; // chi compie il rito aspetta al suo posto (esplora5e.js, «ferma»)
    if (officia) (esplora.nascosti[stR] = []).push({ id: 'officiante', x: officia.x, y: officia.y });
    const postiM = luogo ? nem.map((_, i) => { if (i >= inAttesa) return { x: -1, y: -1 }; const st = ES().tana(luogo, i), q = ES().posto({ ...esplora }, mappa, st, rng); (esplora.nascosti[st] = esplora.nascosti[st] || []).push({ id: `m${i + 1}`, ...q }); return q; }) : D.celleLibere(mappa, mappa.spawnMostri, nem.length, occupate);
    const M = (root.SQ_DATA || (isNode ? require('./data.js') : {})).MOSTRI || {};
    const creature = attivi.map((p, i) => {
      const c = CR().daPg(p, postiPg[i]);
      delete c.ref;
      CA().entra(p, c);
      if(esplora && !L.calmo && ['corpo','mente'].includes(p.presidio)){
        c.presidio=p.presidio;
        delete p.presidio;
      }
      return c;
    });
    let totaleXp = 0;
    /* nei luoghi a stanze un colpo solo non deve mettere a terra un eroe sano: in media toglie al massimo metà della sua Vita */
    const vitaMedia = creature.reduce((t, c) => t + c.hpMax, 0) / Math.max(1, creature.length);
    const frena = (c) => { if (luogo) for (const a of c.attacchi) a.danno[2] = Math.min(a.danno[2] || 0, Math.max(0, Math.floor(vitaMedia * ES().COLPO - a.danno[0] * (a.danno[1] + 1) / 2))); };
    nem.forEach((n, i) => {
      const v2 = NV2().scheda(n.id);
      const base = v2 || (n.id.startsWith('smarrito_') ? schedaSmarrito(S, n.id) : M[n.id]);
      if (!base) return;
      const scheda = v2 ? NV2().perGiocatori(v2, attivi.length) : BR().convertiMostroLegacy({ id: n.id, ...base, elite: n.elite }, S.strato);
      const c = CR().daMostro(scheda, postiM[i], `m${i + 1}`);
      const tp = { ...tempra(S.strato, attivi.length, n.elite || (v2 && v2.ruolo === 'boss'), attivi.map((p) => p.classe)) }, pr = presagio(attivi);
      tp.vita *= pr.vita; tp.danno *= pr.danno;
      if (v2 && v2.ruolo === 'capo') { const k = capo(S.strato, attivi.length); tp.vita *= k.vita; tp.danno *= k.danno; c.forzaColpo = k.colpo; if (k.rapidi) c.azioniLeggendarie = c.azioniLeggendarieMax = k.rapidi; }
      if (v2 && (v2.ruolo === 'capo' || v2.ruolo === 'boss')) { const f = freno(S.strato, n.id, attivi.length); tp.danno *= f; tp.vita *= 1 - (1 - f) * 0.6; }
      // luoghi a stanze: pochi nemici in campo per volta, quindi ognuno deve pesare
      if (luogo) { const f = ES().FORZA(attivi.length); if (L.gregari && !(capoLuogo && i === nem.length - 1)) { tp.vita *= L.gregari.vita; tp.danno *= L.gregari.danno; } tp.vita *= f.vita; tp.danno *= f.danno * (capoLuogo && i === nem.length - 1 ? L.agguato.danno || 1 : 1); }
      c.hpMax = Math.max(1, Math.round(c.hpMax * tp.vita)); c.hp = c.hpMax;
      for (const a of c.attacchi) a.danno[2] = (a.danno[2] || 0) + Math.round((a.danno[0] * (a.danno[1] + 1) / 2 + (a.danno[2] || 0)) * (tp.danno - 1));
      frena(c);
      if (luogo && L.gregari && L.gregari.spavento && !(capoLuogo && i === nem.length - 1)) c.spavento = L.gregari.spavento;
      if (capoLuogo && i === nem.length - 1 && L.agguato.spavento) c.spavento = L.agguato.spavento; // un capo che si sveglia per forza spaventa meno di uno che si va a cercare
      if (capoLuogo && i === nem.length - 1) { c.hpMax = c.hp = Math.max(1, Math.round(c.hpMax * (L.agguato.vita || 1))); }
      if (va && va.vita) { c.hpMax = Math.max(1, Math.round(c.hpMax * va.vita)); c.hp = c.hpMax; }
      // il numero serve solo a distinguere due nemici uguali
      const uguali = nem.filter((x) => x.id === n.id).length;
      c.nome = uguali > 1 ? `${scheda.nome} ${nem.slice(0, i + 1).filter((x) => x.id === n.id).length}` : scheda.nome;
      c.tipoMostro = n.id;
      if (luogo && L.marea && (L.marea.nuota || []).includes(n.id)) c.passoLieve = true; // in acqua ci vive
      if (!luogo) creature.push(c);
      else if (capoLuogo && i === nem.length - 1) esplora.agguato.push(c);
      else if (i >= inAttesa) esplora.arrivi.push(c);
      else { const l = Object.values(esplora.nascosti).find((x) => x.some((o) => o.id === c.id)); l[l.findIndex((o) => o.id === c.id)] = c; }
      if (!luogo && i < inAttesa) totaleXp += xpPerGs(scheda.cr);
      st.nemici.push({ id: n.id, elite: n.elite });
    });
    if (officia) {
      const v2 = NV2().scheda(officia.id), sch = NV2().perGiocatori(v2, attivi.length), c = CR().daMostro(sch, { x: officia.x, y: officia.y }, 'officiante'), tp = tempra(S.strato, attivi.length, false, attivi.map((p) => p.classe)), f = ES().FORZA(attivi.length);
      c.hp = c.hpMax = Math.max(1, Math.round(c.hpMax * tp.vita * f.vita * (officia.vita || 1)));
      for (const a of c.attacchi) a.danno[2] = (a.danno[2] || 0) + Math.round((a.danno[0] * (a.danno[1] + 1) / 2 + (a.danno[2] || 0)) * (tp.danno * f.danno - 1));
      frena(c);
      Object.assign(c, { nome: officia.nome || sch.nome, tipoMostro: officia.id, officia: true });
      const l = esplora.nascosti[stR]; l[l.findIndex((o) => o.id === 'officiante')] = c;
    }
    if (luogo) totaleXp = xpPieni.reduce((t, n) => { const v = NV2().scheda(n.id); return t + (v ? xpPerGs(v.cr) : 0); }, 0) * (L.pesoXp || 1); // l'esperienza resta quella dello scontro intero
    // alleato di una scelta passata (js/content/bivi_v2.js): sta dalla parte del gruppo, lo muove il gioco
    const al = va && va.alleato;
    if (al) {
      const posto = D.celleLibere(mappa, mappa.spawnPg, 1, occupate)[0];
      if (posto) creature.push(Object.assign(CR().daMostro(al, posto, al.id), { lato: 'pg', alleato: true, img: al.img || null, tipoMostro: null }));
    }
    st.xp5e = Math.round(totaleXp / Math.max(1, attivi.length));
    // chi va protetto sta fermo dietro al gruppo; non combatte, e i nemici lo cercano (obiettivi5e.js)
    if (va && va.tipo === 'proteggi' && va.protetto) {
      const posto = D.celleLibere(mappa, mappa.spawnPg, 1, occupate)[0], l = attivi.reduce((t, p) => t + (p.livello || 1), 0) / attivi.length;
      const vita = Math.round((8 + 4 * l) * (1 + attivi.length * 0.2));
      if (posto) creature.push(Object.assign(CR().daMostro({ id: 'protetto', nome: va.protetto.nome, ca: 13 + Math.floor(l / 5), hp: vita, vel: 5, stats: { FOR: 10, DES: 12, COS: 14, INT: 10, SAG: 12, CAR: 10 }, cr: 0.25, attacchi: [] }, posto, 'protetto'), { lato: 'pg', alleato: true, protetto: true, img: va.protetto.img || null, tipoMostro: null }));
    }
    if (L && L.protetto) { // chi va tenuto in piedi in un luogo a stanze: sta fermo, non combatte, i nemici lo cercano (esplora5e.js, «proteggi»)
      const P = L.protetto, l = attivi.reduce((t, p) => t + (p.livello || 1), 0) / attivi.length, vita = Math.round((12 + 4 * l) * (1 + attivi.length * 0.2) * (P.vita || 1));
      creature.push(Object.assign(CR().daMostro({ id: 'protetto', nome: P.nome, ca: 13 + Math.floor(l / 5), hp: vita, vel: 0, stats: { FOR: 10, DES: 12, COS: 14, INT: 10, SAG: 12, CAR: 10 }, cr: 0.25, attacchi: [] }, { x: P.x, y: P.y }, 'protetto'), { lato: 'pg', alleato: true, protetto: true, aspetto: P.aspetto, volto: P.volto || null, img: null, tipoMostro: null }));
    }
    // Ultime a entrare: nessuna evocazione può sottrarre il posto a un PNG di storia.
    for(const p of attivi){
      if(!p.evoca)continue;
      const id='eco_'+p.id;
      if(creature.some(c=>c.id===id))continue;
      const posto=D.celleLibere(mappa,mappa.spawnPg,1,occupate)[0];
      if(!posto)continue; // conserva il richiamo per il prossimo incontro
      const l=p.livello||1;
      const scheda={id,nome:'Eco di '+p.nome,ca:12,hp:6+2*l,vel:6,cr:0,
        stats:{FOR:10,DES:14,COS:10,INT:8,SAG:12,CAR:8},
        attacchi:[{id:'eco',nome:'Graffio',bonus:4+Math.floor(l/4),danno:[1,6,1],tipo:'necrotico'}]};
      if(p.formaEco==='brina')Object.assign(scheda,{
        nome:'Arciere di brina di '+p.nome,ruolo:'artigliere',ca:11,hp:3+2*l,vel:5,
        attacchi:[{id:'brina',nome:'Dardo di gelo',bonus:4+Math.floor(l/4),danno:[1,6,0],tipo:'freddo',gittata:[5,10]}]
      });
      if(p.formaEco==='baluardo')Object.assign(scheda,{
        nome:'Baluardo di sale di '+p.nome,ca:16,hp:9+3*l,vel:3,
        attacchi:[{id:'sale',nome:'Pugno di sale',bonus:3+Math.floor(l/4),danno:[1,4,0],tipo:'contundente'}]
      });
      creature.push(Object.assign(CR().daMostro(scheda,posto,id),
        {lato:'pg',alleato:true,evocatoda:p.id,tipoMostro:null}));
      delete p.evoca;delete p.formaEco;
    }
    if (luogo) for (const c of creature) c.sveglio = ES().PRONTI + (c.sveglio || 0);
    st.scontro = CB().creaScontro({ mappa, creature, rng });
    if (luogo) { st.scontro.esplora = esplora; for (const t of [...ES().ricorda(st.scontro, (S.c && S.c.segni) || {}), ...((va && va.richiami) || [])]) { st.log.push(t); ES().avvisa(st.scontro, 'stanza', 'Quello che avete fatto', t); } CB().dueAzioni(st.scontro.turno); }
    st.scontro.insieme = attivi.length >= INSIEME_DA || !!luogo; // in un luogo a stanze tutto il gruppo si muove insieme, in qualunque numero
    OB().imposta(st.scontro, va);
    SR().imposta(st.scontro);
    BE().incontra(S, st.scontro);
    st.log.push(L && L.calmo ? 'Nessuno vi corre dietro. Muovetevi, e parlate con chi trovate.' : luogo ? 'La porta è chiusa. Per ora non c\'è nessuno.' : "Lo scontro comincia. Tira l'iniziativa.");
    for(const c of creature)if(c.evocatoda)st.log.push(c.nome+' combatterà per tre round.');
    if (va && va.testo) st.log.push(va.testo);
    if (al && al.entra) st.log.push(al.entra);
    S.combat5e = st;
    pronto(S);
    const demo = demoDi(st, null);
    D.aggiungiLog(demo, SA().controlla(st.scontro, { rng }));
    D.giocaMostri(demo, rng);
    segnaTurno(st, Date.now());
    return st;
  }

  // I tratti di chi avete davanti, uno per tipo di nemico: si leggono sulla carta che apre lo scontro
  function trattiInCampo(st) {
    const NV = NV2(), visti = new Set();
    // in un luogo a stanze non si dice chi c'è dietro le porte: si spiega come ci si muove
    if (ES().calmo(st.scontro)) return [{ chi: 'Il turno', nome: 'Due azioni a testa', testo: 'Muoversi è un\'azione. Aprire una porta, parlare o esaminare qualcosa è l\'altra.' },
      { chi: 'Le cose', nome: 'Da toccare', testo: 'Ogni segno sulla mappa è una persona o una cosa. Una scelta vale per tutti: parlatene prima.' }];
    if (st.scontro.esplora) return [{ chi: 'Il turno', nome: 'Due azioni a testa', testo: 'Muoversi, aprire una porta, cercare, colpire: ognuna ne costa una. Toccate una porta e si sente che cosa c\'è dietro.' },
      { chi: 'Cose', nome: 'Da esaminare', testo: 'Con calma può andare male. In fretta riesce sempre, ma fa rumore.' },
      { chi: 'Allarme', nome: 'Sale a ogni giro', testo: 'Il prossimo guaio è scritto in alto. Restate vicini quando si spengono le lampade.' }];
    return [SR().carta(st.scontro)].filter(Boolean).concat(st.nemici.map((n) => NV.scheda(n.id)).filter((n) => n && n.tratto && !visti.has(n.id) && visti.add(n.id))
      .slice(0, 3).map((n) => { const t = MC().di(n) || NV.TRATTI[n.tratto]; return { chi: n.nome, nome: t.nome, testo: t.testo }; }))
      .concat(Object.values(st.scontro.creature).some((c) => c.ruolo === 'capo' && c.azioniLeggendarieMax) ? [{ chi: 'Il capo', nome: 'Colpi rapidi', testo: 'Siete in tanti: colpisce anche fuori dal suo turno chi gli resta vicino.' }] : [])
      .concat(st.nemici.some((n) => n.elite) ? [{ chi: 'Colpi forti', nome: 'Annunciati', testo: 'Quando la zona diventa rossa, uscite prima del suo turno.' }] : [])
      .concat((st.scontro.oggetti || []).slice(0, 1).map((o) => ({ chi: ST().OGGETTI[o.tipo].nome, nome: 'Da usare', testo: `Standoci accanto: ${ST().OGGETTI[o.tipo].breve}.` })));
  }

  // Tempra dei nemici: con i poteri di classe un gruppo unito è forte, quindi giù in fondo resistono e picchiano di più.
  // Lo strato 0 (primo atto, si impara) resta com'è. Tarata con le simulazioni: qualche sconfitta, mai un muro.
  function tempra(strato, n, grosso, classi) {
    const T = root.SQ_TEMPRA || TEMPRA;
    const cl = [].concat(classi || []);
    // da soli i capi sono i muri veri: un po' meno vita, qualunque sia la classe
    if (n === 1) {
      const t = SOLO[cl[0]] || (strato && cl[0] === 'ladro' ? LADRO_SOLO : { vita: 1, danno: 1 });
      return grosso && strato ? { vita: t.vita * 0.85, danno: t.danno } : t;
    }
    const base = !strato ? { vita: INIZIO[n] || 1, danno: 1 } : T[Math.min(8, Math.max(1, n))] || T[4];
    const t = grosso ? { vita: 1 + (base.vita - 1) / 2, danno: 1 + (base.danno - 1) / 2 } : base;
    // in gruppo conta chi c'è: più il gruppo è fragile (due maghi, un mago e un ladro), meno i nemici resistono e picchiano
    const media = cl.length ? cl.reduce((x, c) => x + (FRAGILITA[c] || 0), 0) / cl.length : 0;
    const k = Math.max(0, media - 0.3) / 0.7 * (strato ? 1 : 0.8);
    const d = strato === 2 ? 0.85 : 1; // al terzo strato i dadi dei nemici crescono prima della Vita degli eroi
    return k || d < 1 ? { vita: Math.max(0.5, t.vita - 0.8 * k), danno: Math.max(0.45, t.danno - 0.9 * k) * d } : t;
  }
  // Più reperti porta addosso il gruppo, più chi sta sotto se ne accorge: senza, a metà campagna non si perderebbe più.
  // Conta la media a testa (0-3). Un reperto resta sempre un vantaggio: il contrappeso vale meno di quello che dà.
  function presagio(pgs) {
    const RP = req('./dnd5e/reperti5e.js', 'SQ_REPERTI5E'), P = (root.SQ_PRESAGIO || PRESAGIO)[Math.min(4, Math.max(1, pgs.length))];
    const m = RP && pgs.length ? pgs.reduce((t, p) => t + RP.attivi(p).filter((id) => !RP.DUBBI[id]).length, 0) / pgs.length : 0;
    // le armi speciali contano allo stesso modo: di più quelle in mano a chi sono adatte, di meno armature, scudo ed elmo
    const SP = req('./dnd5e/armi-speciali5e.js', 'SQ_SPECIALI5E'), Q = (root.SQ_PESO_SPECIALI || PESO_SPECIALI)[Math.min(4, Math.max(1, pgs.length))];
    const a = SP && pgs.length ? pgs.reduce((t, p) => t + SP.portate(p).reduce((x, id) => x + (SP.def(id).posto === 'arma' ? 1 : 0.5) * (SP.adatto(p, id) ? 1 : 0.6), 0), 0) / pgs.length : 0;
    // le strade di classe: un terzo del peso al livello 3, due al 6, tutto al 10; chi non ha ancora scelto non pesa
    const STR = req('./dnd5e/strade5e.js', 'SQ_STRADE5E'), W = (root.SQ_PESO_STRADE || PESO_STRADE)[Math.min(4, Math.max(1, pgs.length))];
    const v = STR && pgs.length ? pgs.reduce((t, p) => t + (STR.effetti(p).length + STR.poteriDi(p).length) / 3, 0) / pgs.length : 0;
    return { vita: 1 + P.vita * m + Q.vita * a + W.vita * v, danno: 1 + P.danno * m + Q.danno * a + W.danno * v };
  }
  // I capi degli strati: «teso ma giusto» (Pietro, 23 dic). colpo = quanto pesa il colpo annunciato rispetto al normale.
  /* Quanto si frenano i capi rispetto a CAPI, SCALA_BOSS e RITOCCHI, che erano tarati su eroi freschi e un livello più alti.
     Qui la misura è la campagna intera (23 dic 2026: livelli, lumite, armature e ferite veri): al primo tentativo un capo su dieci
     vince contro gruppi da 2 a 8, invece di uno su quattro in 4.
     24 dic: colonne da 6 a 8 rimisurate con tutti gli eroi al tavolo (prima il simulatore ne metteva 5): capi persi 28-44% senza, 5-12% con. Chiave: strato (0-10) o nome del boss; colonne: da 1 a 8 giocatori. */
  function freno(strato, id, n) {
    const t = root.SQ_FRENO || FRENO, r = t[id] || t[strato];
    return (r && r[Math.min(8, Math.max(1, n)) - 1]) || 1;
  }
  const FRENO = {
    2: [1, 0.65, 0.7, 0.6, 0.85, 0.64, 0.84, 0.7],
    3: [1, 0.95, 1, 0.85, 1, 0.92, 0.74, 0.61],
    4: [1, 0.9, 0.85, 0.5, 0.5, 0.28, 0.35, 0.36],
    5: [1, 0.7, 0.75, 0.5, 0.62, 0.42, 0.47, 0.47],
    6: [1, 0.6, 0.55, 0.43, 0.6, 0.5, 0.48, 0.44],
    7: [1, 0.7, 0.8, 0.6, 0.75, 0.5, 0.61, 0.5],
    8: [1, 0.8, 0.8, 0.59, 0.9, 0.55, 0.68, 0.66],
    9: [1, 0.9, 0.8, 0.58, 0.8, 0.41, 0.55, 0.53],
    10: [1, 0.7, 0.55, 0.4, 0.55, 0.28, 0.36, 0.32],
    tsathoggua: [1, 0.95, 0.75, 0.7, 0.6, 0.46, 0.4, 0.38],
    yhuun: [1, 1, 0.95, 0.7, 0.85, 0.7, 0.67, 0.71],
    nyarlathotep: [1, 1, 1, 1, 1, 0.79, 0.99, 0.78]
  };
  function capo(strato, n) {
    const k = (root.SQ_CAPI || CAPI)[Math.min(8, Math.max(1, n))] || CAPI[4];
    // Gruvar arriva al primo livello, quando si cade con due colpi: vale metà dell'aggiunta
    return strato || n === 1 ? k : { vita: 1 + (k.vita - 1) / 2, danno: 1 + (k.danno - 1) / 2, colpo: k.colpo, rapidi: k.rapidi };
  }
  /* In tanti i capi durano di più invece di picchiare molto di più: così si perde qualche volta, ma nessuno cade al primo colpo.
     rapidi: da sei giocatori in su, quanti colpi in più a giro, subito dopo il turno di un eroe che gli sta addosso (azioni leggendarie del motore). */
  const CAPI = { 1: { vita: 0.85, danno: 0.85, colpo: 0.4 }, 2: { vita: 1.1, danno: 1.08, colpo: 1 }, 3: { vita: 1.35, danno: 1.25, colpo: 1 }, 4: { vita: 2.4, danno: 1.62, colpo: 1.1 },
    5: { vita: 2.6, danno: 1.65, colpo: 1.2 }, 6: { vita: 3.6, danno: 1.9, colpo: 1.4, rapidi: 1 }, 7: { vita: 3.7, danno: 1.9, colpo: 1.4, rapidi: 1 }, 8: { vita: 3.7, danno: 1.9, colpo: 1.4, rapidi: 1 } };
  const PESO_SPECIALI = { 1: { vita: 0.03, danno: 0.03 }, 2: { vita: 0.1, danno: 0.06 }, 3: { vita: 0.15, danno: 0.1 }, 4: { vita: 0.18, danno: 0.12 } };
  const PESO_STRADE = { 1: { vita: 0.05, danno: 0.03 }, 2: { vita: 0.15, danno: 0.1 }, 3: { vita: 0.22, danno: 0.16 }, 4: { vita: 0.28, danno: 0.2 } };
  const PRESAGIO = { 1: { vita: 0.05, danno: 0.05 }, 2: { vita: 0.07, danno: 0.09 }, 3: { vita: 0.11, danno: 0.14 }, 4: { vita: 0.15, danno: 0.21 } };
  // Quanto una classe soffre senza qualcuno davanti (0 = regge da sola la prima fila). Tarato con le campagne simulate.
  const FRAGILITA = { ranger: 0.3, druido: 0.4, ladro: 0.5, chierico: 0.5, ecomante: 0.6, warlock: 0.6, bardo: 0.7, monaco: 0.8, stregone: 0.8, mago: 1 };
  /* Chi gioca da solo con una classe fragile non ha nessuno davanti: nemici più deboli, dal primo scontro all'ultimo.
     Tarato con le simulazioni; le classi che mancano (guerriero, barbaro, paladino, ladro, ranger, druido) reggono già da sole. */
  const FRAGILE = { vita: 0.65, danno: 0.6 }, MOLTO_FRAGILE = { vita: 0.5, danno: 0.5 };
  const SOLO = { chierico: FRAGILE, mago: { vita: 0.5, danno: 0.4 }, bardo: FRAGILE, warlock: MOLTO_FRAGILE, ecomante: MOLTO_FRAGILE, stregone: MOLTO_FRAGILE, monaco: MOLTO_FRAGILE };
  const LADRO_SOLO = { vita: 0.75, danno: 0.7 }; // allo strato 0 regge, più giù no
  const TEMPRA = { 1: { vita: 1, danno: 1 }, 2: { vita: 1.2, danno: 1.25 }, 3: { vita: 1.25, danno: 1.3 }, 4: { vita: 1.25, danno: 1.3 },
    // da sei in su i nemici restano sei: sono loro a diventare più forti (campagne simulate, circa la stessa quota di scontri persi)
    5: { vita: 1.3, danno: 1.2 }, 6: { vita: 1.6, danno: 1 }, 7: { vita: 1.7, danno: 1 }, 8: { vita: 1.9, danno: 1.1 } };
  // nel primo strato non picchiano di più nemmeno in tanti (al primo livello si cade con un colpo), resistono soltanto
  const INIZIO = { 6: 1.15, 7: 1.35, 8: 1.5 };

  function chiaveTurno(st) {
    const s = st.scontro;
    // nel turno condiviso la chiave resta la stessa finché non ha finito tutto il gruppo
    return s.insieme && CB().blocco(s).length ? `${s.round}:g${s.ordine[CB().fineBlocco(s) + 1] || 'fine'}` : `${s.round}:${s.idx}`;
  }
  function segnaTurno(st, ora) {
    st.turnoK = chiaveTurno(st);
    st.turnoT = ora;
    st.turnoN = CB().blocco(st.scontro).length;
  }

  // Un involucro con la forma della demo: selezione e modo sono per giocatore
  function demoDi(st, dev) {
    return { scontro: st.scontro, selezione: (dev && st.sel[dev]) || null, modo: (dev && st.modo[dev]) || null, log: st.log, eventi: st.eventi || (st.eventi = []), messaggio: '' };
  }
  function salvaDemo(st, dev, demo) {
    if (!dev) return;
    st.sel[dev] = demo.selezione || null;
    st.modo[dev] = demo.modo || null;
    st.msg[dev] = demo.messaggio || '';
  }

  // Dopo un caricamento (o su un client) le funzioni non ci sono più: si ricollegano
  function pronto(S) {
    const st = S.combat5e;
    if (!st || !st.scontro) return null;
    if (typeof st.scontro.orrore !== 'function') DEMO().collegaSanita(demoDi(st, null));
    return st;
  }

  function potaLog(st) {
    if (st.log.length > MAX_LOG) st.log.splice(0, st.log.length - MAX_LOG);
    const l = st.scontro.log;
    if (l && l.length > MAX_LOG) l.splice(0, l.length - MAX_LOG);
  }

  const finito = (S) => !!(S.combat5e && S.combat5e.scontro && S.combat5e.scontro.finito);

  // l'eroe di questo telefono che può agire adesso: prima quello attivo, poi gli altri del gruppo che gioca insieme
  function chiAgisce(S, s, dev) {
    return CB().blocco(s).find((id) => S.pgs[id] && S.pgs[id].owner === dev) || null;
  }

  // a = {k:'tocca', x, y} | {k:'bottone', tipo}. Ritorna una stringa d'errore, come SQ.applica.
  function applica(S, a, ctx = {}) {
    const st = pronto(S);
    if (!st) return 'Nessuno scontro';
    const s = st.scontro;
    if (s.finito) return 'Lo scontro è finito';
    const att = CB().attivo(s);
    if (!(att && att.lato === 'pg' && S.pgs[att.id])) return 'Tocca ai mostri';
    const dev = ctx.dev || '';
    const chi = chiAgisce(S, s, dev) || (ctx.master ? att.id : null);
    if (!chi) return 'Non è il tuo turno';
    if (st.lenti) delete st.lenti[chi];
    const rng = rngDi(st);
    const demo = demoDi(st, dev);
    if (chi !== att.id) DEMO().aggiungiLog(demo, CB().passaA(s, chi, { rng }).eventi);
    if (a.k === 'tocca') {
      if (!Number.isFinite(a.x) || !Number.isFinite(a.y)) return 'Casella non valida';
      DEMO().tocca(demo, { x: a.x | 0, y: a.y | 0 }, { rng });
    } else if (a.k === 'bottone') {
      if (typeof a.tipo !== 'string') return 'Azione non valida';
      DEMO().bottone(demo, a.tipo, { rng });
      if (/^en[icm]:/.test(a.tipo)) st.turnoT = Math.max(st.turnoT || 0, Date.now() - Math.max(0, limite(S) - TEMPO_ENIGMA)); // chi lavora a un rompicapo ha sempre un po' di tempo per finire le mosse
    } else return 'Azione sconosciuta';
    salvaDemo(st, dev, demo);
    // dopo una mossa che passa il turno, gli altri giocatori vedono ripartire l'orologio
    const k = chiaveTurno(st);
    if (k !== st.turnoK) {
      segnaTurno(st, Date.now());
      st.sel = {};
      st.modo = {};
      st.msg = {};
    }
    potaLog(st);
    specchia(S);
    return null;
  }

  /* quanto si aspetta il turno in corso: meno se chi manca ha già lasciato scadere il turno prima */
  function limite(S) {
    const st = S.combat5e, s = st.scontro, b = CB().blocco(s);
    if (b.length && b.every((id) => st.lenti && st.lenti[id])) return TEMPO_LENTO;
    const eroi = Object.values(s.creature).filter((c) => c.lato === 'pg' && !c.alleato).length;
    return tempoTurno(eroi) + PER_COMPAGNO * (Math.max(1, st.turnoN || 1) - 1);
  }

  // Dopo 90 secondi (60 da cinque giocatori in su) il PG di turno fa Schivata e passa (come nel vecchio combattimento)
  function tick(S, ora = Date.now()) {
    const st = pronto(S);
    if (!st || st.scontro.finito) return 'nulla';
    const k = chiaveTurno(st);
    if (st.turnoK !== k) {
      segnaTurno(st, ora);
      return null;
    }
    // chi si è staccato dal tavolo non si aspetta: dopo qualche secondo per rientrare, il suo eroe lo muove il gioco
    const via = CB().blocco(st.scontro).find((id) => S.assenti && S.assenti[id] && ora - S.assenti[id] >= RIENTRO);
    if (via) {
      if (ora - Math.max(st.turnoT || 0, st.soloT || 0) < RITMO_ASSENTE) return 'nulla';
      const rng = rngDi(st), demo = demoDi(st, null);
      if (via !== CB().attivo(st.scontro).id) DEMO().aggiungiLog(demo, CB().passaA(st.scontro, via, { rng }).eventi);
      DEMO().giocaAssente(demo, rng);
      st.soloT = ora;
      if (chiaveTurno(st) !== k) { segnaTurno(st, ora); st.sel = {}; st.modo = {}; st.msg = {}; }
      potaLog(st);
      specchia(S);
      return null;
    }
    // salvataggio ripreso dopo una lunga pausa: l'orologio riparte, nessuno perde il turno
    if (ora - st.turnoT > TEMPO_TURNO * 20) { st.turnoT = ora; return null; }
    const att = CB().attivo(st.scontro);
    if (!att || att.lato !== 'pg') return 'nulla';
    const eroi = Object.values(st.scontro.creature).filter((c) => c.lato === 'pg' && !c.alleato).length;
    if (ora - st.turnoT <= limite(S)) return 'nulla';
    const rng = rngDi(st);
    const demo = demoDi(st, null);
    // chi del gruppo non ha ancora finito si difende e passa
    for (let i = 0; i < eroi && !st.scontro.finito && chiaveTurno(st) === k; i++) {
      (st.lenti || (st.lenti = {}))[CB().attivo(st.scontro).id] = 1; // la prossima volta si aspetta meno, finché non fa una mossa
      CB().azione(st.scontro, { tipo: 'schivata' }, { rng });
      DEMO().bottone(demo, 'fine', { rng });
    }
    segnaTurno(st, ora);
    st.sel = {};
    st.modo = {};
    st.msg = {};
    potaLog(st);
    specchia(S);
    return null;
  }

  // Scrive nei PG della partita ciò che è successo nello scontro. Stati legacy: ok / terra / recuperato.
  // Durante lo scontro la scheda dei PG (barra vita, Eco, slot) segue subito i valori reali, senza cambiare lo stato.
  function specchia(S) {
    const st = S.combat5e;
    if (!st || !st.scontro) return;
    for (const c of Object.values(st.scontro.creature)) {
      if (c.lato !== 'pg') continue;
      const p = S.pgs[c.id];
      if (!p) continue;
      p.hp = Math.max(0, Math.min(p.hpMax, c.hp));
      if (c.slot) p.slot = { ...c.slot };
      if (Number.isFinite(c.san)) p.san = c.san;
      if (root.SQ && root.SQ.sanSync) root.SQ.sanSync(p);
    }
  }

  function riportaNeiPg(S) {
    const st = S.combat5e;
    BE().chiudi(S, st.scontro);
    for (const c of Object.values(st.scontro.creature)) {
      if (c.lato !== 'pg') continue;
      const p = S.pgs[c.id];
      if (!p) continue;
      p.hp = Math.max(0, Math.min(p.hpMax, c.hp));
      if (c.slot) p.slot = { ...c.slot };
      // l'arma scelta nello scontro resta in mano anche dopo
      const mano = (c.attacchi || []).map((a) => a.id).find((id) => (p.armi || []).includes(id));
      if (mano) p.armi = [mano, ...p.armi.filter((x) => x !== mano)];
      if (Number.isFinite(c.san)) p.san = c.san;
      if (Array.isArray(c.follieIndefinite)) p.follieIndefinite = [...c.follieIndefinite];
      p.ferite = [...(c.ferite || [])];
      if (Number.isFinite(c.san)) p.san = FE().sollievo(c);
      if (c.tenaciaUsata) p.tenaciaUsata = true; // orco: torna con il riposo lungo (rules.js, slotRipristina)
      p.condizioni = [];
      if (c.fuori) { // fuori fino a fine capitolo: il campo lo rimette in piedi (campagna.js, iniziaCapitolo)
        p.stato = 'recuperato';
        p.hp = Math.max(1, p.hp);
      } else if (c.stato === 'perduto') {
        // SAN a 0: la mente si spezza. Il personaggio viene riportato in superficie in catatonia e riparte con poco Eco.
        p.stato = 'recuperato';
        p.hp = Math.max(1, p.hp);
        p.san = Math.max(5, Math.round((p.sanMax || 50) * 0.1));
      } else if (c.stato === 'attivo') {
        p.stato = 'ok';
        if (p.hp < 1) p.hp = 1;
      } else {
        p.stato = 'terra';
        p.hp = 0;
      }
    }
  }

  // Vista per un giocatore: ciò che la demo mostra, ma solo il PG di turno del giocatore può agire
  function vista(S, dev) {
    const st = pronto(S);
    if (!st) return null;
    const demo = demoDi(st, dev);
    demo.messaggio = (dev && st.msg[dev]) || '';
    const s = st.scontro;
    const chi = chiAgisce(S, s, dev);
    if (chi) demo.scontro = CB().conAttivo(s, chi);
    const v = DEMO().vista(demo);
    const att = CB().attivo(s);
    const pg = att && att.lato === 'pg' ? S.pgs[att.id] : null;
    const mio = !!chi;
    // chi sta agendo nello stesso momento (vuoto se si gioca uno alla volta)
    v.insieme = s.insieme ? CB().blocco(s).map((id) => s.creature[id].nome) : [];
    // lo scopo di chi è impazzito: solo sul suo telefono. Se un telefono tiene più eroi, solo quello di chi sta giocando
    const miei = dev == null ? [] : Object.values(s.creature).filter((c) => c.scopo && S.pgs[c.id] && S.pgs[c.id].owner === dev), folle = miei.find((c) => att && c.id === att.id) || miei[0];
    v.scopo = folle ? { nome: folle.nome, ...FE().scopo(folle) } : null;
    v.tuoTurno = mio;
    v.turnoDiMio = mio;
    v.turnoDiPg = !!pg && !st.scontro.finito;
    if (!mio) {
      v.celleMovimento = v.celleVicine = [];
      v.celleAttacco = [];
      v.azioni = [];
    }
    v.nemici = s.esplora ? v.pedine.filter((p) => p.tipo === 'mostro').length : st.nemici.length;
    return v;
  }

  const SQ_LIVE5E = { stimaXp, tempra, presagio, freno, trattiInCampo, TEMPO_TURNO, tempoTurno, limite, RIENTRO, XP_PER_GS, xpPerGs, puoUsare, avvia, applica, tick, finito, riportaNeiPg, vista, pronto, rngDi };

  if (isNode) module.exports = SQ_LIVE5E;
  else root.SQ_LIVE5E = SQ_LIVE5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
