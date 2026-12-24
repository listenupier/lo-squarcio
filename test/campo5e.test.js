// La notte al campo: una scelta a testa, una volta per sosta, che pesa nel primo scontro dopo
const test = require('node:test');
const assert = require('node:assert/strict');
globalThis.SQ_DATA = require('../js/data.js');
const SQ = require('../js/rules.js');
const CA = require('../js/campo5e.js');
const R5 = require('../js/dnd5e/rules5e.js');
const CO = require('../js/dnd5e/condizioni5e.js');
const L5 = require('../js/scontro5e-live.js');
const { comuni } = require('../js/dnd5e/nemici-v2.js');

function campo(n = 2) {
  const S = SQ.nuovaCampagna('Prova'); S.strato = 1; S.c = { cap: 2, fase: 'citta' };
  ['muro', 'corda', 'ombra'].slice(0, n).forEach((a, i) => SQ.applica(S, { type: 'unisci', pg: Object.assign(R5.creaDaArchetipo(a, { id: 'p' + i, owner: 'd' + i, nome: 'Eroe ' + i }), { v5e: true, genere: 'm', gilda: 'cavatore', lumite: 20, zaino: [] }) }, { dev: 'd' + i }));
  return S;
}
const scontro = (S) => { L5.avvia(S, [[comuni(0)[0].id]], 'evento', { seed: 4 }); return S.combat5e.scontro.creature; };

test('una sola scelta per sosta, solo al campo e mai prima del primo capitolo', () => {
  const S = campo(), p = S.pgs.p0;
  assert.equal(CA.elenco(S, p).voci.length, 5);
  assert.ok(CA.scegli(S, p, 'guardia').testo);
  assert.equal(CA.scegli(S, p, 'lama').errore, 'La notte è una sola');
  assert.equal(CA.elenco(S, p).fatta, 'Fai la guardia'); assert.equal(CA.elenco(S, S.pgs.p1).fatta, null);
  S.c.cap = 3; assert.equal(CA.elenco(S, p).fatta, null, 'nuova sosta, nuova notte');
  S.c.fase = 'gioco'; assert.equal(CA.elenco(S, p), null); assert.ok(CA.scegli(S, p, 'lama').errore);
  S.c.fase = 'citta'; S.c.cap = 0; assert.equal(CA.elenco(S, p), null);
  assert.equal(CA.scegli(campo(), campo().pgs.p0, 'toString').errore, 'Scelta non valida');
});

test('guardia, primo colpo e ferite passano al primo scontro e poi finiscono', () => {
  const S = campo(3);
  CA.scegli(S, S.pgs.p0, 'guardia'); CA.scegli(S, S.pgs.p1, 'lama'); S.pgs.p1.hp = 1; CA.scegli(S, S.pgs.p2, 'ferite');
  assert.equal(S.pgs.p1.hp, S.pgs.p1.hpMax);
  const c = scontro(S);
  assert.equal(c.p0.sveglio, 10); assert.ok(CO.ha(c.p1, 'mira')); assert.equal(c.p1.hpTemp, 5);
  S.combat5e = null; const d = scontro(S);
  assert.equal(d.p0.sveglio, undefined); assert.ok(!CO.ha(d.p1, 'mira')); assert.equal(d.p1.hpTemp, 0);
});

test('il fuoco calma i due più scossi, la ricerca costa Sanità e non svuota la mente', () => {
  const S = campo(3), [a, b, c] = ['p0', 'p1', 'p2'].map((k) => S.pgs[k]);
  a.san = 20; b.san = b.sanMax; c.san = 10;
  CA.scegli(S, a, 'fuoco'); assert.equal(a.san, 26); assert.equal(c.san, 16); assert.equal(b.san, b.sanMax);
  assert.ok(CA.scegli(S, b, 'fuori').testo); assert.equal(b.lumite, 40); assert.equal(b.san, b.sanMax - 3);
  c.san = 11; assert.ok(CA.scegli(S, c, 'fuori').errore); assert.equal(CA.elenco(S, c).fatta, null);
});
