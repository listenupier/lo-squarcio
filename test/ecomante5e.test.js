const test = require('node:test');
const assert = require('node:assert/strict');
globalThis.SQ_DATA = globalThis.SQ_DATA || require('../js/data.js');
const EC = require('../js/dnd5e/ecomante5e.js');
const CB = require('../js/dnd5e/combat5e.js');
const CR = require('../js/dnd5e/creatura5e.js');
const CO = require('../js/dnd5e/condizioni5e.js');
const PV = require('../js/dnd5e/privilegi5e.js');
const D5 = require('../js/dnd5e/data5e.js');
const R5 = require('../js/dnd5e/rules5e.js');
const DEMO = require('../js/scontro5e-demo.js');
const G4 = require('../js/gesti4.js');
const VI = require('../js/visioni5e.js');

const mappa = () => ({ cols: 14, rows: 8, celle: Array.from({ length: 8 }, () => Array(14).fill(0)) });
const STATS = { FOR: 10, DES: 14, COS: 14, INT: 10, SAG: 16, CAR: 10 };
const eco = (livello = 5, extra = {}, id = 'a') => Object.assign(R5.creaPg({ id, nome: id, razza: 'umano', classe: 'ecomante', livello, stats: { ...STATS }, competenze: [], armi: ['pugnale'], armatura: 'armatura_cuoio' }), { v5e: true, livello }, extra);
const nem = (id, x, y, extra = {}) => Object.assign(CR.daMostro({ id: 'n', nome: id, ca: 5, hp: 200, maxHp: 200, stats: { SAG: 1 }, cr: 1, attacchi: [{ nome: 'Morso', bonus: 4, danno: [1, 6, 2], tipo: 'perforante' }] }, { x, y }, id), extra);
const scena = (p, nemici, altri = []) => {
  const s = CB.creaScontro({ mappa: mappa(), creature: [CR.daPg(p, { x: 2, y: 2 }), ...altri, ...nemici], rng: () => 0.5 });
  s.idx = s.ordine.indexOf(p.id); s.turno = { movimento: 6, azione: true, bonus: true, attacchiRimasti: 0 };
  return s;
};
const usa = (s, id, bersaglio, rng = () => 0.5) => CB.azione(s, { tipo: 'potere', id, bersaglio }, { rng });

test('comincia con le sue Voci e il Sussurro davanti alle armi; nessuna carica magica; le altre classi non cambiano', () => {
  const c = CR.daPg(eco(1), { x: 0, y: 0 });
  assert.equal(c.voci, 1); assert.equal(c.attacchi[0].id, 'sussurro'); assert.equal(c.attacchi[1].id, 'pugnale');
  assert.deepEqual(c.attacchi[0].danno, [1, 8, 3]); assert.deepEqual(c.slotMax, {});
  assert.equal(CR.daPg(eco(5), { x: 0, y: 0 }).voci, 2);
  assert.equal(CR.daPg(eco(5, { strada: 'custode_nomi' }), { x: 0, y: 0 }).voci, 3);
  assert.equal(CR.daPg(eco(11), { x: 0, y: 0 }).attacchi[0].danno[0], 3);
  const g = CR.daPg(R5.creaPg({ id: 'g', nome: 'g', razza: 'nano', classe: 'guerriero', livello: 5, stats: STATS, competenze: [], armi: ['pugnale'] }), { x: 0, y: 0 });
  assert.equal(g.voci, undefined); assert.equal(g.attacchi[0].id, 'pugnale');
});

test('i poteri costano Voci; quelle che mancano le paga la Sanità, mai sotto 10', () => {
  const s = scena(eco(5, { san: 40, sanMax: 80 }), [nem('m1', 5, 2), nem('m2', 6, 2)]), c = s.creature.a;
  assert.ok(usa(s, 'eco_nota', 'm1').ok); assert.equal(c.voci, 1); assert.equal(c.san, 40);
  const r = usa(s, 'eco_coro', 'm1'); assert.ok(r.ok, r.errore);
  assert.equal(c.voci, 0); assert.equal(c.san, 34); assert.match(r.eventi.map((e) => e.testo).join(' '), /perde 6 di Sanità/);
  s.turno.azione = s.turno.bonus = true; c.san = 12;
  assert.equal(usa(s, 'eco_nota', 'm1').errore, 'mancano_voci'); assert.equal(c.san, 12); assert.equal(s.turno.bonus, true);
  c.san = 13; assert.ok(usa(s, 'eco_nota', 'm1').ok); assert.equal(c.san, 10);
  const b = CR.daPg(eco(5, { san: 40, strada: 'bocca_vuota' }), { x: 0, y: 0 }); b.voci = 0;
  assert.equal(EC.prezzo(b, EC.POTERI.find((p) => p.id === 'eco_coro')).san, 6);
});

test('raccoglie una Voce quando qualcuno cade, una volta sola per creatura e fino a 5', () => {
  const amico = CR.daPg(eco(1, {}, 'b'), { x: 3, y: 3 }); amico.hp = 1;
  const s = scena(eco(5), [nem('m1', 4, 2, { hp: 1 }), nem('m2', 6, 2)], [amico]), c = s.creature.a;
  const colpo = CB.azione(s, { tipo: 'attacca', attacco: 'sussurro', bersaglio: 'm1' }, { rng: () => 0.8 });
  assert.ok(colpo.ok, colpo.errore); assert.equal(s.creature.m1.stato, 'morto'); assert.equal(c.voci, 3);
  const H = { emetti: (_, ev, e) => ev.push(e) };
  amico.stato = 'privo_di_sensi'; EC.raccogli(s, amico, [], H); assert.equal(c.voci, 4);
  amico.stato = 'attivo'; EC.raccogli(s, amico, [], H); amico.stato = 'privo_di_sensi'; EC.raccogli(s, amico, [], H); assert.equal(c.voci, 4);
  c.voci = 5; s.creature.m2.stato = 'morto'; EC.raccogli(s, s.creature.m2, [], H); assert.equal(c.voci, 5);
});

test('Voce nota distrae, Vita prestata rialza, Falso compagno fa colpire il vicino o se stesso', () => {
  const amico = CR.daPg(eco(1, {}, 'b'), { x: 3, y: 3 }); amico.hp = 0; amico.stato = 'privo_di_sensi';
  const s = scena(eco(5), [nem('m1', 5, 2), nem('m2', 6, 2), nem('m3', 11, 6)], [amico]), c = s.creature.a, pronto = () => { c.voci = 5; s.turno.azione = s.turno.bonus = true; };
  usa(s, 'eco_nota', 'm1', () => 0.1); assert.ok(CO.ha(s.creature.m1, 'spaventato') && CO.ha(s.creature.m1, 'aiuto'));
  pronto(); assert.ok(usa(s, 'eco_presta', 'b').ok); assert.equal(amico.stato, 'attivo'); assert.ok(amico.hp > 0);
  pronto(); assert.ok(usa(s, 'eco_falso', 'm1').ok); assert.equal(s.creature.m1.hp, 200); assert.ok(s.creature.m2.hp < 200); assert.ok(s.merito.a > 0);
  pronto(); assert.ok(usa(s, 'eco_falso', 'm3').ok); assert.ok(s.creature.m3.hp < 200);
  pronto(); const prima = s.creature.m3.hp; usa(s, 'eco_coro', 'm1'); assert.ok(s.creature.m1.hp < 200); assert.equal(s.creature.m3.hp, prima);
});

test('il Sussurro non ha svantaggio da vicino e chi tocca il nemico usa quello', () => {
  const s = scena(eco(5), [nem('m1', 3, 2)]), c = s.creature.a, DN = require('../js/dnd5e/danno5e.js');
  assert.equal(DN.fontiVantaggio(c, s.creature.m1, c.attacchi[0], { creature: Object.values(s.creature) }).svantaggio, false);
});

test('Appello rialza chi è a terra e dà forza agli altri', () => {
  const amico = CR.daPg(eco(1, {}, 'b'), { x: 3, y: 3 }); amico.hp = 0; amico.stato = 'privo_di_sensi';
  const s = scena(eco(6, { strada: 'custode_nomi' }), [nem('m1', 5, 2)], [amico]);
  const r = usa(s, 'str_custode_nomi'); assert.ok(r.ok, r.errore); assert.equal(amico.stato, 'attivo'); assert.equal(s.creature.a.hpTemp, 10);
  const da = scena(eco(6, { strada: 'custode_nomi' }), [nem('m1', 5, 2)]); assert.ok(usa(da, 'str_custode_nomi').ok, 'anche se nessuno è a terra');
});

test('i pulsanti dicono il prezzo, ogni potere ha il suo gesto, i testi hanno un errore leggibile', () => {
  const s = scena(eco(5, { san: 60 }), [nem('m1', 5, 2)]), l = PV.elenco(s, s.creature.a);
  assert.equal(l.find((p) => p.id === 'eco_nota').prezzo, '1 Voce di 2');
  assert.equal(l.find((p) => p.id === 'eco_coro').prezzo, '2 Voci di 2 + 3 Sanità');
  for (const p of EC.POTERI) assert.ok(G4.POTERI[p.id], p.id);
  assert.ok(PV.passivi('ecomante', 1).length >= 3); assert.equal(D5.CLASSI.ecomante.incantatore, null);
});

test('lo stato si salva e si riprende', () => {
  let s = scena(eco(5), [nem('m1', 5, 2)]); s = JSON.parse(JSON.stringify(s));
  assert.equal(s.creature.a.voci, 2); assert.ok(usa(s, 'eco_falso', 'm1').ok);
});

test('fuori dallo scontro sente prima degli altri, e sulle scelte sente solo il vero', () => {
  const pg = { id: 'a', v5e: true, stato: 'ok', san: 24, sanMax: 60 }, e = { ...pg, classe: 'ecomante' };
  assert.equal(VI.attiva({ ...pg, classe: 'mago' }), false); assert.equal(VI.attiva(e), true);
  const scelte = [{ t: 'Entrate', ok: { scontro: ['sodd'] } }, { t: 'Aspettate', ok: {} }];
  let vere = 0;
  for (let i = 0; i < 200; i++) { const v = VI.scena({ seme: 's' + i, scena: 'x', pg: e, scelte }); if (v && (v.tipo === 'lotta' || v.tipo === 'mente')) { assert.ok(v.vera); vere++; } }
  assert.ok(vere > 10);
});
