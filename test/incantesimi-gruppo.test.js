/* Punto 16 dell'audit: buff di gruppo, marchi, teletrasporti, Scudo e Controincantesimo nello scontro 5e. */
const test = require('node:test');
const assert = require('node:assert/strict');

globalThis.SQ_DATA = require('../js/data.js');
const MG = require('../js/dnd5e/magia5e.js');
const CB = require('../js/dnd5e/combat5e.js');
const CR = require('../js/dnd5e/creatura5e.js');
const R5 = require('../js/dnd5e/rules5e.js');
const CO = require('../js/dnd5e/condizioni5e.js');
const NV = require('../js/dnd5e/nemici-v2.js');

const mappa = (cols = 12, rows = 8) => ({ cols, rows, celle: Array.from({ length: rows }, () => Array(cols).fill(0)) });
const pg = (arch, id, x, y, inc) => {
  const c = CR.daPg(R5.creaDaArchetipo(arch, { id, livello: 7 }), { x, y });
  if (inc) c.incantesimi = inc;
  return c;
};
const mostro = (id, x, y, extra = {}) => CR.daMostro({ id: 'x', nome: id, ca: 12, hp: 60, maxHp: 60,
  stats: { FOR: 10, DES: 10, COS: 10, INT: 10, SAG: 10, CAR: 10 }, attacchi: [{ nome: 'morso', bonus: 4, danno: [1, 6, 0] }], cr: 2, ...extra }, { x, y }, id);
function scontro(creature, chi) {
  const s = CB.creaScontro({ mappa: mappa(), creature, rng: () => 0.5 });
  s.idx = s.ordine.indexOf(chi);
  s.turno = { movimento: 6, azione: true, bonus: true, attacchiRimasti: 0, disimpegno: false, leggeraUsata: null };
  return s;
}
const lancia = (s, mossa, rng = () => 0.5) => CB.azione(s, { tipo: 'incantesimo', ...mossa }, { rng });

test('buff, marchi e teletrasporti ora si possono lanciare; silenzio e simili restano fuori dallo scontro', () => {
  const D5 = require('../js/dnd5e/data5e.js');
  for (const id of ['guida', 'benedizione', 'velocita', 'sortilegio', 'marchio_cacciatore', 'passo_velato', 'porta_dimensionale', 'dissolvi_magie']) {
    assert.ok(MG.lanciabile(D5.INCANTESIMI[id]), id);
  }
  for (const id of ['silenzio', 'individuazione_magico', 'scudo', 'controincantesimo']) assert.equal(MG.lanciabile(D5.INCANTESIMI[id]), false, id);
});

test('Benedizione: fino a tre alleati vicini prendono +1d4 ai tiri salvezza', () => {
  const chi = pg('corda', 'chi', 1, 1, ['benedizione']);
  const a = pg('muro', 'a', 2, 1), b = pg('ombra', 'b', 1, 2), c = pg('scintilla', 'c', 2, 2), lontano = pg('muro', 'z', 11, 7);
  const m = mostro('m', 9, 1);
  const s = scontro([chi, a, b, c, lontano, m], 'chi');
  const r = lancia(s, { id: 'benedizione' });
  assert.equal(r.ok, true);
  const benedetti = [chi, a, b, c, lontano].filter((x) => CO.ha(x, 'benedetto'));
  assert.equal(benedetti.length, 3);
  assert.equal(CO.ha(lontano, 'benedetto'), false);
  // +1d4 al tiro salvezza: con rng fisso il d4 vale 3
  const x = benedetti[0];
  const senza = CO.tiroSalvezza({ ...x, condizioni: [] }, 'SAG', 30, { rng: () => 0.5 }).tot;
  const con = CO.tiroSalvezza(x, 'SAG', 30, { rng: () => 0.5 }).tot;
  assert.equal(con - senza, 3);
});

test('Velocità: Classe Armatura +2 e movimento doppio al turno dopo', () => {
  const mago = pg('scintilla', 'mago', 1, 1, ['velocita']);
  const a = pg('muro', 'a', 2, 1);
  const m = mostro('m', 9, 1);
  const s = scontro([mago, a, m], 'mago');
  mago.slot[3] = 1;
  const ca = a.ca;
  assert.equal(lancia(s, { id: 'velocita', bersaglio: 'a' }).ok, true);
  assert.ok(CO.ha(a, 'velocizzato'));
  // CA +2 contro un attacco
  const DN = require('../js/dnd5e/danno5e.js');
  const r = DN.tiraAttacco(m, a, { ...m.attacchi[0], portata: 20 }, { rng: () => 0.5 });
  assert.equal(r.ca, ca + 2);
  // al turno di «a» il movimento raddoppia
  s.idx = s.ordine.indexOf('a') - 1;
  if (s.idx < 0) s.idx = s.ordine.length - 1;
  CB.azione(s, { tipo: 'fine' }, { rng: () => 0.5 });
  if (CB.attivo(s).id === 'a') assert.equal(s.turno.movimento, a.vel * 2);
});

test('Marchio del Cacciatore: i colpi di chi l\'ha lanciato sul bersaglio fanno 1d6 in più', () => {
  const r = pg('ombra', 'r', 1, 1, ['marchio_cacciatore']);
  r.slot = { 1: 2 };
  const m = mostro('m', 2, 1, { ca: 1 });
  const s = scontro([r, m], 'r');
  assert.equal(lancia(s, { id: 'marchio_cacciatore', bersaglio: 'm' }).ok, true);
  assert.ok(CO.ha(m, 'segnato'));
  const DN = require('../js/dnd5e/danno5e.js');
  const att = r.attacchi[0];
  const conMarchio = DN.tiraAttacco(r, m, att, { rng: () => 0.5 });
  const senza = DN.tiraAttacco(r, { ...m, condizioni: [] }, att, { rng: () => 0.5 });
  assert.equal(conMarchio.danni - senza.danni, 4); // 1d6 a metà = 4
});

test('Passo Velato: il lanciatore si sposta in una casella libera entro 6', () => {
  const mago = pg('scintilla', 'mago', 1, 1, ['passo_velato']);
  const m = mostro('m', 2, 1);
  const s = scontro([mago, m], 'mago');
  assert.equal(lancia(s, { id: 'passo_velato', x: 6, y: 4 }).ok, true);
  assert.deepEqual([mago.x, mago.y], [6, 4]);
  assert.equal(s.turno.bonus, false);
  // non sopra un'altra creatura
  s.turno.bonus = true;
  mago.slot[2] = 2;
  assert.equal(lancia(s, { id: 'passo_velato', x: 2, y: 1 }).ok, false);
});

test('Dissolvi Magie: toglie a un alleato le condizioni messe dai nemici', () => {
  const chi = pg('corda', 'chi', 1, 1, ['dissolvi_magie']);
  chi.slot[3] = 1;
  const a = pg('muro', 'a', 2, 1);
  const m = mostro('m', 9, 1);
  CO.aggiungi(a, 'spaventato', { fonte: 'm' });
  CO.aggiungi(a, 'prono');
  const s = scontro([chi, a, m], 'chi');
  assert.equal(lancia(s, { id: 'dissolvi_magie', bersaglio: 'a' }).ok, true);
  assert.equal(CO.ha(a, 'spaventato'), false);
  assert.equal(CO.ha(a, 'prono'), true, 'cadere a terra non è magia');
});

test('Scudo: parte da solo quando un colpo andrebbe a segno di poco, e costa la reazione', () => {
  const mago = pg('scintilla', 'mago', 1, 1, ['scudo']);
  mago.slot = { 1: 1 };
  const m = mostro('m', 2, 1);
  const s = scontro([mago, m], 'm');
  // d20 a 0.5 → 11, +4 = 15: con CA 12-14 colpirebbe, con +5 no
  mago.ca = 13;
  const r = CB.azione(s, { tipo: 'attacca', bersaglio: 'mago', attacco: m.attacchi[0].id }, { rng: () => 0.5 });
  assert.equal(r.ok, true);
  assert.ok(r.eventi.some((e) => e.tipo === 'reazione' && /Scudo/.test(e.testo)));
  assert.equal(mago.hp, mago.hpMax);
  assert.equal(mago.reazione, false);
  assert.equal(mago.slot[1], 0);
});

test('Controincantesimo: un incantatore vicino può spezzare l\'attacco speciale del boss', () => {
  const mago = pg('scintilla', 'mago', 4, 3, ['controincantesimo']);
  mago.slot = { 3: 1 };
  mago.stats.INT = 30; // prova sicura
  const b = CR.daMostro(NV.scheda('tsathoggua'), { x: 4, y: 4 }, 'tsathoggua');
  const s = scontro([mago, b], b.id);
  const hp = mago.hp;
  const r = CB.azione(s, { tipo: 'ricarica' }, { rng: () => 0.5 });
  assert.equal(r.ok, true);
  assert.ok(r.eventi.some((e) => e.tipo === 'reazione' && /Controincantesimo/.test(e.testo)));
  assert.equal(mago.hp, hp);
  assert.equal(mago.slot[3], 0);
  assert.equal(b.ricarica.pronta, false);
});
