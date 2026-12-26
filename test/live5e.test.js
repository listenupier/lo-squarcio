const test = require('node:test');
const assert = require('node:assert/strict');

globalThis.SQ_DATA = require('../js/data.js');
const SQ = require('../js/rules.js');
const L5 = require('../js/scontro5e-live.js');
const R5 = require('../js/dnd5e/rules5e.js');
const CB = require('../js/dnd5e/combat5e.js');

let seed = 5;
SQ.rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const M = { dev: 'host', master: true };

function pg5(id, owner, arch) {
  const p = R5.creaDaArchetipo(arch, { id, owner, nome: id });
  p.v5e = true; p.genere = 'm'; p.gilda = 'cavatore'; p.lumite = 20; p.zaino = p.zaino || p.equip || [];
  return p;
}
function gruppo(n = 2, v5 = true) {
  const S = SQ.nuovaCampagna('Test');
  const archi = ['muro', 'ombra', 'corda', 'scintilla', 'segnato'];
  for (let i = 0; i < n; i++) {
    const id = 'p' + i, dev = 'd' + i;
    const p = v5 || i > 0 ? pg5(id, dev, archi[i]) : SQ.nuovoPg({ id, owner: dev, nome: id, razza: 'gravano', gilda: 'lanterna' });
    assert.equal(SQ.applica(S, { type: 'unisci', pg: p }, { dev }), null);
  }
  SQ.applica(S, { type: 'scendi', strato: 0 }, M);
  return S;
}
const aTurno = (S) => CB.attivo(S.combat5e.scontro);
const devDi = (S) => S.pgs[aTurno(S).id].owner;

test('scontro 5e parte se tutti i PG sono 5e, con giocatori+1 mostri', () => {
  const S = gruppo(2);
  assert.equal(SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M), null);
  assert.ok(S.combat5e, 'combat5e');
  assert.equal(S.combat, null);
  const mostri = Object.values(S.combat5e.scontro.creature).filter((c) => c.lato !== 'pg');
  assert.equal(mostri.length, 3);
});

test('gruppo misto o vecchio salvataggio: resta il vecchio combattimento', () => {
  const S = gruppo(2, false);
  assert.equal(SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M), null);
  assert.ok(S.combat);
  assert.ok(!S.combat5e);
});

test('lo stato sopravvive a JSON e riprende', () => {
  const S = gruppo(2);
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  const S2 = JSON.parse(JSON.stringify(S));
  assert.ok(L5.pronto(S2));
  assert.equal(typeof S2.combat5e.scontro.orrore, 'function');
  const v = L5.vista(S2, 'd0');
  assert.ok(v);
});

test('solo il padrone del PG di turno agisce', () => {
  const S = gruppo(2);
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  const mio = devDi(S);
  const altro = mio === 'd0' ? 'd1' : 'd0';
  assert.equal(SQ.applica(S, { type: 's5e', k: 'bottone', tipo: 'fine' }, { dev: altro }), 'Non è il tuo turno');
  assert.equal(SQ.applica(S, { type: 's5e', k: 'bottone', tipo: 'fine' }, { dev: mio }), null);
});

test('vista: solo chi è di turno ha azioni', () => {
  const S = gruppo(2);
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  const mio = devDi(S), altro = mio === 'd0' ? 'd1' : 'd0';
  assert.equal(L5.vista(S, mio).tuoTurno, true);
  assert.equal(L5.vista(S, altro).tuoTurno, false);
  assert.deepEqual(L5.vista(S, altro).azioni, []);
});

test('dopo 90 secondi il PG si difende e passa', () => {
  const S = gruppo(2);
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  const st = S.combat5e;
  const prima = aTurno(S).id;
  const t0 = st.turnoT;
  assert.equal(L5.tick(S, t0 + 1000), 'nulla');
  assert.equal(aTurno(S).id, prima);
  L5.tick(S, t0 + L5.TEMPO_TURNO + 1000);
  assert.notEqual(`${st.scontro.round}:${st.scontro.idx}`, st.turnoK === '' ? '' : null);
  assert.ok(aTurno(S).id !== prima || st.scontro.round > 1);
});

test('vittoria: XP, ritorno al gioco normale, PG in piedi', () => {
  const S = gruppo(2);
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  const st = S.combat5e;
  for (const c of Object.values(st.scontro.creature)) if (c.lato !== 'pg') { c.hp = 0; c.stato = 'morto'; }
  st.scontro.finito = true; st.scontro.esito = 'vittoria';
  const xp0 = S.pgs.p0.xp;
  SQ._.fine5e(S);
  assert.equal(S.combat5e, null);
  assert.ok(S.pgs.p0.xp > xp0, 'xp');
  assert.equal(S.pgs.p0.stato, 'ok');
});

test('sconfitta: si torna in città, PG recuperati', () => {
  const S = gruppo(2);
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  const st = S.combat5e;
  for (const c of Object.values(st.scontro.creature)) if (c.lato === 'pg') { c.hp = 0; c.stato = 'a_terra'; }
  st.scontro.finito = true; st.scontro.esito = 'sconfitta';
  SQ._.fine5e(S);
  assert.equal(S.combat5e, null);
  assert.ok(!S.combat);
  assert.ok(S.fase !== 'combattimento');
});

test('PG con Sanità a 0 torna con poca Sanità', () => {
  const S = gruppo(2);
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  const c = S.combat5e.scontro.creature.p0;
  c.san = 0; c.stato = 'perduto';
  L5.riportaNeiPg(S);
  assert.equal(S.pgs.p0.stato, 'recuperato');
  assert.ok(S.pgs.p0.san >= 5);
});

test('lo stato si clona (BroadcastChannel) e si serializza senza funzioni', () => {
  const S = gruppo(2);
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  assert.doesNotThrow(() => structuredClone(S));
  assert.ok(!JSON.stringify(S).includes('function'));
});

test('XP per grado di sfida crescono', () => {
  assert.equal(L5.xpPerGs(1), 200);
  assert.equal(L5.xpPerGs(5), 1800);
  assert.equal(L5.xpPerGs(0.5), 100);
});

test('durante lo scontro: niente nuovo mostro, lascia o unisci', () => {
  const S = gruppo(2);
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  const sc = S.combat5e.scontro;
  assert.equal(SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M), 'Combattimento in corso');
  assert.equal(SQ.applica(S, { type: 'lascia', pid: 'p0' }, { dev: 'd0' }), 'Combattimento in corso');
  assert.equal(S.combat5e.scontro, sc);
});

test('Eco legacy sui PG 5e = Sanità (1 Eco = 3 SAN), niente morte da Eco', () => {
  const S = gruppo(2);
  const p = S.pgs.p0, m = p.sanMax;
  SQ._.eco(S, p, 2);
  assert.equal(p.san, m - 6);
  assert.ok(p.eco >= 1);
  SQ._.eco(S, p, -1);
  assert.equal(p.san, m - 3);
  SQ._.eco(S, p, 99);
  assert.notEqual(p.stato, 'morto');
  assert.equal(p.stato, 'recuperato');
  assert.ok(p.san >= 5);
  assert.equal(S.smarriti.length, 0);
});

test('tempio ripristina la Sanità dei PG 5e', () => {
  const S = gruppo(2);
  const p = S.pgs.p0;
  SQ._.eco(S, p, 3);
  S.fase = 'citta';
  p.lumite = 500;
  assert.equal(SQ.applica(S, { type: 'tempio', pid: 'p0' }, { dev: 'd0' }), null);
  assert.equal(p.san, p.sanMax);
  assert.equal(p.eco, 0);
});

test('background v2 sul PG: 6 valori, validati, salvati', () => {
  const D5 = require('../js/dnd5e/data5e.js');
  assert.equal(D5.BACKGROUND.length, 6);
  const p = R5.creaDaArchetipo('muro', { id: 'x', owner: 'd', background: 'chirurgo' });
  assert.equal(p.background, 'chirurgo');
  assert.equal(R5.creaDaArchetipo('muro', { id: 'y', owner: 'd', background: 'boh' }).background, null);
  const S = SQ.nuovaCampagna('T');
  p.v5e = true; p.gilda = 'cavatore'; p.genere = 'm'; p.zaino = [];
  SQ.applica(S, { type: 'unisci', pg: p }, { dev: 'd' });
  assert.equal(S.pgs.x.background, 'chirurgo');
});

test('incantesimo dal gioco vero: slot consumati e riportati nel PG', () => {
  const S = SQ.nuovaCampagna('T');
  for (const [id, dev, arch] of [['mg', 'd0', 'scintilla'], ['lad', 'd1', 'ombra']]) {
    const p = pg5(id, dev, arch);
    SQ.applica(S, { type: 'unisci', pg: p }, { dev });
  }
  SQ.applica(S, { type: 'scendi', strato: 0 }, M);
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  const st = S.combat5e;
  const mg = st.scontro.creature.mg;
  mg.slot = { 1: 2 };
  // porta il turno al mago e un nemico accanto
  st.scontro.idx = st.scontro.ordine.indexOf('mg');
  st.scontro.turno = { movimento: 6, azione: true, bonus: true, attacchiRimasti: 1 };
  st.turnoK = `${st.scontro.round}:${st.scontro.idx}`;
  const nem = Object.values(st.scontro.creature).find((c) => c.lato !== 'pg');
  nem.x = mg.x + 1; nem.y = mg.y;
  const v = L5.vista(S, 'd0');
  assert.ok(v.azioni.some((a) => a.k === 'inc:dardo_incantato' && a.ok));
  assert.equal(L5.applica(S, { k: 'bottone', tipo: 'inc:dardo_incantato' }, { dev: 'd0' }), null);
  assert.equal(L5.applica(S, { k: 'tocca', x: nem.x, y: nem.y }, { dev: 'd0' }), null);
  assert.equal(L5.applica(S, { k: 'tocca', x: nem.x, y: nem.y }, { dev: 'd0' }), null);
  assert.equal(mg.slot[1], 1);
  L5.riportaNeiPg(S);
  assert.equal(S.pgs.mg.slot[1], 1);
});

test('vista espone eventi strutturati con id progressivo (per i numeri di danno)', () => {
  const S = gruppo(2);
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  const st = S.combat5e;
  const dev = devDi(S);
  const pg = aTurno(S);
  const nem = Object.values(st.scontro.creature).find((c) => c.lato !== 'pg');
  nem.x = pg.x + 1; nem.y = pg.y;
  L5.applica(S, { k: 'tocca', x: nem.x, y: nem.y }, { dev });
  L5.applica(S, { k: 'tocca', x: nem.x, y: nem.y }, { dev });
  const ev = L5.vista(S, dev).eventi;
  assert.ok(ev.length >= 1);
  // un nemico può aver agito prima: conta che ci sia il colpo di questo personaggio, sul bersaglio giusto
  const e = ev.find((x) => (x.tipo === 'colpo' || x.tipo === 'mancato') && x.da === pg.id);
  assert.ok(e && e.a === nem.id, JSON.stringify(ev));
  assert.ok(ev.every((x, i) => i === 0 || x.id === ev[i - 1].id + 1));
  assert.doesNotThrow(() => structuredClone(S));
});

test('scontro 5e usa i nemici v2: comuni dello strato, capo se elite/fondo', () => {
  const NV = require('../js/dnd5e/nemici-v2.js');
  const S = gruppo(2);
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  const ids = S.combat5e.nemici.map((n) => n.id);
  assert.ok(ids.every((id) => NV.scheda(id)), ids.join());
  const S2 = gruppo(2);
  L5.avvia(S2, [['ratto']], 'fondo', { attivi: Object.values(S2.pgs), seed: 3 });
  assert.ok(S2.combat5e.nemici.some((n) => n.elite));
});

test('scena con scontro:[ids v2] avvia il combattimento 5e e poi riprende la scena', () => {
  const vm = require('vm'), fs = require('fs');
  const C = require('../js/campagna.js');
  const ctx = {};vm.createContext(ctx);for(const f of ['storia1','storia2','storia3','eventi','png','varie'])if(fs.existsSync(`js/content/${f}.js`))vm.runInContext(fs.readFileSync(`js/content/${f}.js`,'utf8'),ctx);
  C.carica(ctx);
  const S = C.nuova('T');
  for (const [id, dev, arch] of [['a1', 'd0', 'muro'], ['a2', 'd1', 'corda']]) {
    SQ.applica(S, { type: 'unisci', pg: pg5(id, dev, arch) }, { dev });
  }
  S.fase = 'mappa'; S.strato = 0;
  S.c.fase = 'scena';
  S.c.esito = { testo: 'x', vai: 'prossima', scontro: ['harkul', 'sodd'] };
  const e = C.applica(S, { type: 'avanti', pid: 'a1' }, { dev: 'd0' });
  assert.equal(e == null ? null : e, null);
  assert.ok(S.combat5e, 'combat5e');
  assert.equal(S.c.dopo, 'prossima');
  assert.ok(S.combat5e.nemici.some((n) => n.id === 'harkul'));
});

test('aumento di caratteristica: si sceglie ai livelli 4, 8... e rispetta i limiti', () => {
  const S = gruppo(2);
  const p = S.pgs.p0;
  assert.equal(SQ.asiPendenti(p), 0);
  p.livello = 4;
  assert.equal(SQ.asiPendenti(p), 1);
  const f0 = p.stats.FOR;
  assert.equal(SQ.applica(S, { type: 'asi', pid: 'p0', stats: { FOR: 3 } }, { dev: 'd0' }), 'Servono +2 a una caratteristica o +1 a due');
  assert.equal(SQ.applica(S, { type: 'asi', pid: 'p0', stats: { FOR: 1, DES: 1, COS: 0 } }, { dev: 'd0' }) !== null, true);
  assert.equal(SQ.applica(S, { type: 'asi', pid: 'p0', stats: { FOR: 1, DES: 1 } }, { dev: 'd1' }), 'Non tuo');
  assert.equal(SQ.applica(S, { type: 'asi', pid: 'p0', stats: { FOR: 1, DES: 1 } }, { dev: 'd0' }), null);
  assert.equal(p.stats.FOR, f0 + 1);
  assert.equal(SQ.asiPendenti(p), 0);
  assert.equal(SQ.applica(S, { type: 'asi', pid: 'p0', stats: { FOR: 2 } }, { dev: 'd0' }), 'Nessun aumento da scegliere');
  // il guerriero ne ha uno in più al livello 6
  const g = S.pgs.p0; g.classe = 'guerriero'; g.livello = 6;
  assert.equal(SQ.asiPendenti(g), 1);
  const D = require('../js/dnd5e/data5e.js');
  assert.equal(D.XP_LIVELLI.length, 20);
});

test('durante lo scontro la scheda del PG segue i PF reali', () => {
  const S = gruppo(2);
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  const c = Object.values(S.combat5e.scontro.creature).find((x) => x.lato === 'pg');
  c.hp = Math.max(0, c.hp - 3);
  L5.tick(S, Date.now() + 1); // qualsiasi passo del motore sincronizza
  L5.applica(S, { k: 'bottone', tipo: 'fine' }, { dev: devDi(S), master: true });
  const p = S.pgs[c.id];
  assert.equal(p.hp, S.combat5e.scontro.creature[c.id].hp);
});

test('bottino 5e: il danno ai nemici diventa merito e il lumite si divide tutto', () => {
  const S = gruppo(2);
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  const sc = S.combat5e.scontro;
  const pgs = Object.values(sc.creature).filter((c) => c.lato === 'pg');
  const nem = Object.values(sc.creature).find((c) => c.lato !== 'pg');
  sc.esito = 'vittoria'; sc.finito = true;
  sc.merito = { [pgs[0].id]: 30, [pgs[1].id]: 10 };
  Object.values(sc.creature).filter((c) => c.lato !== 'pg').forEach((c) => { c.hp = 0; c.stato = 'morto'; });
  const prima = pgs.map((c) => S.pgs[c.id].lumite);
  SQ._.fine5e(S);
  const dopo = pgs.map((c) => S.pgs[c.id].lumite - prima[pgs.indexOf(c)]);
  assert.ok(dopo[0] > dopo[1], 'chi ha fatto più danno prende più lumite');
  assert.ok(nem);
});

test('partita ripresa: un telefono nuovo si riprende un personaggio del gruppo', () => {
  const S = gruppo(2);
  assert.equal(SQ.applica(S, { type: 'riprendi', pid: 'p0' }, { dev: 'nuovo' }), null);
  assert.equal(S.pgs.p0.owner, 'nuovo');
  assert.match(SQ.applica(S, { type: 'riprendi', pid: 'p1' }, { dev: 'nuovo' }), /già un personaggio/);
  assert.equal(SQ.applica(S, { type: 'riprendi', pid: 'zzz' }, { dev: 'altro' }), 'Personaggio non trovato');
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  assert.equal(SQ.applica(S, { type: 'riprendi', pid: 'p1' }, { dev: 'altro' }), null, 'si rientra anche a metà scontro');
  assert.equal(S.pgs.p1.owner, 'altro');
});

test('punti di caratteristica: 1 a livello, tetto 18, la fucina potenzia armi 5e', () => {
  const S = gruppo(2);
  const p = S.pgs.p0;
  p.livello = 3; p.puntiFatti = 0;
  assert.equal(SQ.puntiPendenti(p), 2);
  p.stats.FOR = 17;
  assert.equal(SQ.applica(S, { type: 'punto5e', pid: 'p0', stat: 'FOR' }, { dev: 'd0' }), null);
  assert.equal(p.stats.FOR, 18);
  assert.match(SQ.applica(S, { type: 'punto5e', pid: 'p0', stat: 'FOR' }, { dev: 'd0' }), /18/);
  assert.equal(SQ.applica(S, { type: 'punto5e', pid: 'p0', stat: 'DES' }, { dev: 'd0' }), null);
  assert.equal(SQ.puntiPendenti(p), 0);
  assert.equal(SQ.applica(S, { type: 'punto5e', pid: 'p0', stat: 'DES' }, { dev: 'd0' }), 'Nessun punto da spendere');
  // fucina
  const A = require('../js/dnd5e/creatura5e.js');
  const arma = p.armi[0];
  const prima = A.attaccoDaArma(p, arma);
  S.fase = 'citta'; S.sede = { fucina: 1 }; p.lumite = 500;
  assert.equal(SQ.applica(S, { type: 'potenzia', pid: 'p0', slot: 'arma:' + arma }, { dev: 'd0' }), null);
  const dopo = A.attaccoDaArma(p, arma);
  assert.equal(dopo.bonus, prima.bonus + 1);
  assert.equal(dopo.danno[2], prima.danno[2] + 1);
  assert.match(SQ.applica(S, { type: 'potenzia', pid: 'p0', slot: 'arma:' + arma }, { dev: 'd0' }), /fucina di livello 2/);
});

test('scontro breve del ritmo: mappa stretta, un nemico in meno, obiettivo «resisti» che chiude lo scontro', () => {
  const S = gruppo(2);
  const st = L5.avvia(S, [['harkul']], 'evento', { attivi: Object.values(S.pgs), seed: 4, variante: { tipo: 'stretto', nemiciInMeno: 1, cols: 8, rows: 5 } });
  assert.equal(st.scontro.mappa.cols, 8);
  assert.equal(st.scontro.mappa.rows, 5);
  assert.equal(Object.values(st.scontro.creature).filter((c) => c.lato !== 'pg').length, 2);
  const S2 = gruppo(2);
  const st2 = L5.avvia(S2, [['harkul']], 'evento', { attivi: Object.values(S2.pgs), seed: 4, variante: { tipo: 'resisti', giri: 1, testo: 'Resistete.' } });
  assert.deepEqual(st2.scontro.obiettivo, { tipo: 'resisti', giri: 1 });
  assert.ok(st2.log.includes('Resistete.'));
  // a fine giro 1 lo scontro si chiude con la vittoria
  const s = st2.scontro;
  for (const c of Object.values(s.creature)) if (c.lato !== 'pg') { c.attacchi = []; }
  let g = 0;
  while (!s.finito && g++ < 10) CB.azione(s, { tipo: 'fine' }, { rng: () => 0.5 });
  assert.equal(s.finito, false, 'stando fermi i nemici non si ritirano');
  Object.values(s.creature).find((c) => c.lato !== 'pg').hp -= 1;
  const giro = s.round; g = 0;
  while (!s.finito && g++ < 10) CB.azione(s, { tipo: 'fine' }, { rng: () => 0.5 });
  assert.equal(s.esito, 'vittoria');
  assert.ok(s.round <= giro + 1);
});

test('posti di partenza: dal quarto nemico in poi si resta dalla parte dei nemici, senza ammucchiarsi', () => {
  const DM = require('../js/scontro5e-demo.js'), MG5 = require('../js/mapgen.js');
  for (let strato = 0; strato < 12; strato++) for (let seed = 1; seed <= 40; seed++) for (const [cols, rows] of [[12, 9], [10, 8], [8, 6]]) {
    const m = MG5.generaStanza({ strato, seed, cols, rows }), occ = new Set();
    const pg = DM.celleLibere(m, m.spawnPg, 4, occ), nem = DM.celleLibere(m, m.spawnMostri, 6, occ);
    assert.equal(nem.length, 6);
    assert.equal(new Set([...pg, ...nem].map((c) => `${c.x},${c.y}`)).size, 10, 'nessuna casella doppia');
    const primi = Math.min(...m.spawnMostri.map((c) => c.x));
    if (m.partenza === 'fondo') { for (const c of nem) assert.ok(c.y <= 3, `strato ${strato} seed ${seed}: nemico a ${c.x},${c.y}`); continue; }
    for (const c of nem.slice(3)) assert.ok(c.x >= Math.min(primi, cols - 1) - 2, `strato ${strato} seed ${seed}: nemico a ${c.x},${c.y}`);
  }
});
