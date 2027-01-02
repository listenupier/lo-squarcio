// Multiclasse giocabile: i livelli nuovi vanno alla classe scelta, ogni classe conta per i suoi livelli
const test = require('node:test');
const assert = require('node:assert/strict');
globalThis.SQ_DATA = require('../js/data.js');
const SQ = require('../js/rules.js');
const R5 = require('../js/dnd5e/rules5e.js');
const D5 = require('../js/dnd5e/data5e.js');
const MG = require('../js/dnd5e/magia5e.js');
const PV = require('../js/dnd5e/privilegi5e.js');
const CR = require('../js/dnd5e/creatura5e.js');
const STR = require('../js/dnd5e/strade5e.js');
const MK = require('../js/dnd5e/mercato5e.js');
const L5 = require('../js/scontro5e-live.js');
const { comuni } = require('../js/dnd5e/nemici-v2.js');

const STATS = { FOR: 14, DES: 14, COS: 14, INT: 14, SAG: 14, CAR: 14 };
const eroe = (classi, extra = {}) => {
  const [prima, l] = Object.entries(classi)[0], liv = Object.values(classi).reduce((a, b) => a + b);
  const p = Object.assign(R5.creaPg({ id: 'p0', owner: 'd0', nome: 'Eroe', razza: 'umano', classe: prima, livello: liv, stats: STATS, armi: ['stocco'], incantesimi: MG.iniziali(prima) }), { v5e: true, genere: 'm', gilda: 'cavatore', lumite: 20, zaino: [] }, extra);
  if (Object.keys(classi).length > 1) p.classi = { ...classi };
  void l; p.hpMax = p.hp = R5.hpMax(p); p.ca = R5.calcolaCA(p);
  return p;
};
const tavolo = (p) => { const S = SQ.nuovaCampagna('Prova'); assert.equal(SQ.applica(S, { type: 'unisci', pg: p }, { dev: 'd0' }), null); return S; };
const cr = (p) => CR.daPg(p, { x: 1, y: 1 });

test('chi ha una classe sola resta com\'era', () => {
  const p = eroe({ mago: 5 });
  assert.deepEqual(R5.classiDi(p), [['mago', 5]]);
  assert.deepEqual(MG.slotDi(p), MG.slotsMassimi('mago', 5));
  assert.equal(MG.guadagnateDi(p), 4);
});

test('Vita, attacchi e cariche contano i livelli di ogni classe', () => {
  const p = eroe({ guerriero: 5, mago: 3 });
  assert.equal(p.hpMax, (10 + 2) + 4 * (6 + 2) + 3 * (4 + 2));
  assert.equal(CR.attacchiPerAzione(cr(p)), 2);
  assert.equal(CR.attacchiPerAzione(cr(eroe({ guerriero: 5, paladino: 5 }))), 2, 'non si sommano');
  assert.equal(CR.attacchiPerAzione(cr(eroe({ guerriero: 4, mago: 4 }))), 2, 'a metà non si resta indietro');
  assert.equal(CR.attacchiPerAzione(cr(eroe({ guerriero: 2, mago: 6 }))), 1, 'due livelli non bastano');
  assert.deepEqual(MG.slotDi(p), MG.slotsMassimi('mago', 6));
  assert.deepEqual(MG.slotDi(eroe({ mago: 3, chierico: 2 })), MG.slotsMassimi('mago', 5));
  assert.deepEqual(MG.slotDi(eroe({ mago: 3, paladino: 3 })), MG.slotsMassimi('mago', 5));
  assert.deepEqual(MG.slotDi(eroe({ mago: 1, warlock: 1 })), { 1: 3 });
});

test('le magie nuove seguono quanto vale la classe, non il livello totale', () => {
  const p = eroe({ guerriero: 5, mago: 3 });
  const liv = SQ.magieImparabili(p).map((x) => x.livello);
  assert.ok(liv.length); assert.equal(Math.max(...liv), 3); // vale come un mago di livello 6, non di 8
});

test('ogni classe vale il doppio dei suoi livelli, ma sempre un livello meno di chi ne ha una sola', () => {
  const v = (cl) => Object.keys(cl).map((k) => R5.forza(eroe(cl), k));
  assert.deepEqual(v({ guerriero: 5 }), [5]);
  assert.deepEqual(v({ guerriero: 1, mago: 1 }), [1, 1]);
  assert.deepEqual(v({ guerriero: 5, mago: 5 }), [9, 9]);
  assert.deepEqual(v({ guerriero: 8, mago: 2 }), [9, 4]);
  assert.equal(SQ.puntiPendenti(eroe({ guerriero: 4, mago: 4 })), SQ.puntiPendenti(eroe({ mago: 8 })), 'gli aumenti seguono il livello totale');
});

test('l\'attacco furtivo conta solo i livelli da ladro: con due attacchi sarebbe il più forte di tutti', () => {
  const dadi = (cl) => { const c = cr(eroe(cl)); let max = 0; for (let i = 0; i < 400; i++) max = Math.max(max, PV.danniExtra(c, { id: 'x', x: 2, y: 1 }, { id: 'stocco', tipo: 'mischia' }, { crit: false, rng: Math.random, netto: 'vantaggio', creature: [] }).danni); return max; };
  assert.ok(dadi({ guerriero: 5, ladro: 5 }) <= 18); assert.ok(dadi({ ladro: 10 }) > 18);
});

test('i poteri sono quelli di tutte e due, con gli usi giusti', () => {
  const c = cr(eroe({ ladro: 3, paladino: 6 })), ids = PV.diPg(c).map((x) => x.id);
  for (const id of ['mira_ferma', 'sfuggi', 'punizione', 'mani']) assert.ok(ids.includes(id), id);
  assert.equal(c.poteri.punizione, 3);
  assert.equal(PV.criticoDa(cr(eroe({ guerriero: 1, ladro: 6 }))), 20);
  assert.equal(PV.criticoDa(cr(eroe({ ladro: 5, guerriero: 3 }))), 19);
  assert.ok(cr(eroe({ guerriero: 3, ecomante: 2 })).attacchi.some((a) => a.id === 'sussurro'));
});

test('la seconda classe insegna armi e armatura, ma non quella pesante', () => {
  const m = eroe({ mago: 5, guerriero: 1 });
  const voci = MK.catalogo(m, {}).map((v) => v.id);
  assert.ok(voci.includes('spada_lunga')); assert.ok(voci.includes('mezza_piastra')); assert.ok(!voci.includes('armatura_piastre'));
  assert.ok(MK.catalogo(eroe({ guerriero: 5, mago: 1 }), {}).some((v) => v.id === 'armatura_piastre'));
});

test('la strada si apre al terzo livello di una delle due classi, e ne vale una sola', () => {
  const p = eroe({ guerriero: 2, mago: 3 });
  assert.equal(STR.aperte(p).length, 3); assert.ok(STR.aperte(p).every((x) => x.classe === 'mago'));
  const S = tavolo({ ...p, xp: D5.XP_LIVELLI[4] });
  assert.equal(SQ.applica(S, { type: 'strada', pid: 'p0', strada: STR.perClasse('guerriero')[0].id }, { dev: 'd0' }), 'Si sceglie dal livello 3');
  assert.equal(SQ.applica(S, { type: 'strada', pid: 'p0', strada: STR.perClasse('mago')[0].id }, { dev: 'd0' }), null);
  assert.equal(STR.effetti(S.pgs.p0).length, 1); assert.equal(STR.poteriDi(S.pgs.p0).length, 0);
});

test('si sceglie dove crescere, i livelli nuovi vanno lì, e la scheda regge il cambio di telefono', () => {
  const S = tavolo(eroe({ guerriero: 1 })), p = S.pgs.p0, fai = (a) => SQ.applica(S, { pid: 'p0', ...a }, { dev: 'd0' });
  assert.equal(fai({ type: 'crescita', classe: 'mago' }), null);
  assert.equal(SQ.applica(S, { type: 'crescita', pid: 'p0', classe: 'ladro' }, { dev: 'altro' }), 'Non tuo');
  SQ._.daiXp(S, p, D5.XP_LIVELLI[2]);
  assert.deepEqual(p.classi, { guerriero: 1, mago: 2 }); assert.equal(p.livello, 3);
  assert.equal(p.incantesimi.filter((i) => D5.INCANTESIMI[i].livello === 0).length, 2, 'due trucchetti');
  assert.equal(SQ.magiePendenti(p), 2); assert.deepEqual(p.slot, MG.slotsMassimi('mago', 2));
  assert.equal(fai({ type: 'crescita', classe: 'ladro' }), 'Al massimo due classi');
  assert.equal(fai({ type: 'crescita', classe: 'guerriero' }), null);
  SQ._.daiXp(S, p, D5.XP_LIVELLI[3]);
  assert.deepEqual(p.classi, { guerriero: 2, mago: 2 });
  const q = tavolo(JSON.parse(JSON.stringify(p))).pgs.p0;
  for (const k of ['classi', 'livello', 'hpMax', 'ca', 'incantesimi', 'slot', 'stats']) assert.deepEqual(q[k], p[k], k);
  assert.equal(SQ.nomeClassi(q), 'Guerriero 2 e Mago 2');
});

test('senza 13 dove serve non si cambia mestiere, e classi inventate cadono', () => {
  const S = tavolo(eroe({ guerriero: 1 }, { stats: { ...STATS, INT: 10 } }));
  assert.match(SQ.applica(S, { type: 'crescita', pid: 'p0', classe: 'mago' }, { dev: 'd0' }), /13/);
  assert.equal(tavolo({ ...eroe({ guerriero: 2 }), classi: { guerriero: 20, dio: 20 } }).pgs.p0.classi, undefined);
  const f = tavolo({ ...eroe({ guerriero: 3 }), classi: { guerriero: 3, mago: 20 } }).pgs.p0;
  assert.equal(f.classi, undefined);
});

test('ogni coppia di classi entra in uno scontro e usa ogni potere senza errori', () => {
  const K = Object.keys(D5.CLASSI); let n = 0;
  for (const a of K) for (const b of K) {
    if (a === b) continue;
    const p = eroe({ [a]: 5, [b]: 5 }, { strada: STR.perClasse(b)[0].id });
    const S = tavolo(p); L5.avvia(S, [[comuni(0)[0].id]], 'evento', { seed: ++n });
    const c = S.combat5e.scontro.creature.p0;
    assert.ok(PV.elenco(S.combat5e.scontro, c).length >= 2, a + b); assert.ok(MG.cdIncantesimi(c) >= 8);
    assert.ok(Number.isFinite(c.hpMax) && Number.isFinite(c.ca), a + b);
  }
});


test('un vecchio piano di crescita non introduce una terza classe al prossimo livello',()=>{
 const s=tavolo(eroe({guerriero:2,mago:1},{xp:D5.XP_LIVELLI[2],prossima:'ladro'}))
 const p=s.pgs.p0
 SQ._.daiXp(s,p,D5.XP_LIVELLI[3]-p.xp)
 assert.deepEqual(p.classi,{guerriero:3,mago:1})
})
test('anteprima di crescita immutabile e identica al passaggio reale di livello',()=>{
 for(const id of Object.keys(D5.CLASSI)){
  const s=tavolo(eroe({guerriero:1})),p=s.pgs.p0
  if(!SQ.classiPossibili(p).find(x=>x.id===id).ok)continue
  const prima=JSON.stringify(p),v=SQ.anteprimaCrescita(p,id)
  assert.equal(JSON.stringify(p),prima)
  if(id!=='guerriero')assert.equal(SQ.applica(s,{type:'crescita',pid:p.id,classe:id},{dev:'d0'}),null)
  SQ._.daiXp(s,p,D5.XP_LIVELLI[1])
  assert.equal(v.vita,p.hpMax)
  assert.equal(v.nome,SQ.nomeClassi(p))
  assert.deepEqual(v.slot,MG.slotDi(p))
  assert.equal(v.magie,SQ.magiePendenti(p))
 }
 assert.equal(SQ.anteprimaCrescita(eroe({guerriero:20}),'mago'),null)
 assert.equal(SQ.anteprimaCrescita(eroe({guerriero:2,mago:1}),'ladro'),null)
})
