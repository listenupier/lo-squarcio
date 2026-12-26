// Chi si siede porta la scheda dal proprio telefono: il tavolo ricalcola quello che le regole sanno calcolare
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
globalThis.SQ_DATA = require('../js/data.js');
const SQ = require('../js/rules.js');
const R5 = require('../js/dnd5e/rules5e.js');
const D5 = require('../js/dnd5e/data5e.js');
const AL = require('../js/dnd5e/albero5e.js');
const MG = require('../js/dnd5e/magia5e.js');

const eroe = (arc, extra = {}) => ({ ...R5.creaDaArchetipo(arc, { id: 'p1', owner: 'd1', nome: 'Eroe' }), v5e: true, genere: 'm', gilda: 'cavatore', lumite: 20, zaino: [], ...extra });
const siede = (pg) => { const S = SQ.nuovaCampagna('Prova'); assert.equal(SQ.applica(S, { type: 'unisci', pg }, { dev: 'd1' }), null); return S; };
const CAMPI = ['livello', 'xp', 'stats', 'hpMax', 'hp', 'ca', 'armi', 'armatura', 'scudo', 'incantesimi', 'lumite', 'velBase', 'scurovisione', 'tsCompetenti', 'sanMax', 'san', 'speciali', 'strada', 'potenz', 'nodi', 'tempre'];
const foto = (p) => JSON.parse(JSON.stringify(Object.fromEntries(CAMPI.map((k) => [k, p[k]]))));

test('un eroe pronto si siede identico', () => {
  for (const a of D5.ARCHETIPI) { const pg = eroe(a.id); assert.deepEqual(foto(siede(pg).pgs.p1), foto(pg), a.id); }
});

test('chi crea una donna si siede come donna: prima il tavolo perdeva il genere e il volto diventava maschile', () => {
  assert.equal(siede(eroe('muro', { genere: 'f' })).pgs.p1.genere, 'f');
  assert.equal(siede(eroe('muro')).pgs.p1.genere, 'm');
  assert.equal(siede(eroe('muro', { genere: 'x' })).pgs.p1.genere, undefined); // schede vecchie: come prima
});

test('un eroe cresciuto giocando, con punti, aumenti e magie, si siede identico a ogni livello', () => {
  const xp = D5.XP_LIVELLI;
  for (const a of D5.ARCHETIPI) {
    const S = siede(eroe(a.id)), p = S.pgs.p1, fai = (z) => SQ.applica(S, { pid: 'p1', ...z }, { dev: 'd1' });
    for (let l = 2; l <= 20; l++) {
      p.xp = xp[l - 1]; p.livello = l; p.hpMax = R5.hpMax(p); p.hp = p.hpMax;
      for (const n of Object.keys(AL.TUTTI)) if (l % 2) fai({ type: 'nodo', nodo: n });
      for (let g = 0; g < 8 && SQ.puntiPendenti(p); g++) for (const k of ['COS', 'FOR', 'DES', 'SAG', 'INT', 'CAR']) if (fai({ type: 'punto5e', stat: k }) === null) break;
      for (let g = 0; g < 8 && SQ.magiePendenti(p); g++) { const m = SQ.magieImparabili(p)[0]; if (!m) break; fai({ type: 'impara', inc: m.id }); }
      p.lumite = 300 * l;
      const altro = siede(JSON.parse(JSON.stringify(p))).pgs.p1;
      assert.deepEqual(foto(altro), foto(p), `${a.id} livello ${l}`);
    }
  }
});

test('una scheda truccata torna a quello che spetta al suo livello', () => {
  const t = siede(eroe('muro', { livello: 20, hpMax: 999, hp: 999, ca: 40, velBase: 30, scurovisione: 120, bonusHpLivello: 10, lumite: 99999, asiFatti: 7, puntiFatti: 19,
    stats: { FOR: 30, DES: 30, COS: 30, INT: 30, SAG: 30, CAR: 30 }, tsCompetenti: ['FOR', 'DES', 'COS', 'INT', 'SAG', 'CAR'], armi: ['spada_di_dio'], incantesimi: ['disintegrazione', 'inventata'] })).pgs.p1;
  assert.equal(t.livello, 1);
  assert.ok(Object.values(t.stats).reduce((a, b) => a + b) <= 81);
  assert.ok(Math.max(...Object.values(t.stats)) <= 20);
  assert.equal(t.hpMax, R5.hpMax(t)); assert.ok(t.hp <= t.hpMax);
  assert.equal(t.ca, R5.calcolaCA(t));
  assert.equal(t.velBase, D5.RAZZE[t.razza].vel);
  assert.deepEqual(t.tsCompetenti, D5.CLASSI[t.classe].ts);
  assert.deepEqual(t.armi, []); assert.deepEqual(t.incantesimi, []);
  assert.ok(t.lumite <= 1500);
});

test('razza e classe inventate non fanno cadere il tavolo', () => {
  const t = siede(eroe('muro', { razza: 'drago', classe: 'dio' })).pgs.p1;
  assert.ok(D5.RAZZE[t.razza] && D5.CLASSI[t.classe]); assert.ok(MG.slotsMassimi(t.classe, 1));
});

test('il registro dello scontro non dice quanta Sanità resta a un compagno', () => {
  assert.doesNotMatch(fs.readFileSync(__dirname + '/../js/dnd5e/sanita5e.js', 'utf8'), /ne restano \$\{p\.san\}/);
});
