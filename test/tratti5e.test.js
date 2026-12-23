const test = require('node:test');
const assert = require('node:assert/strict');
const CB = require('../js/dnd5e/combat5e.js');
const CR = require('../js/dnd5e/creatura5e.js');
const DN = require('../js/dnd5e/danno5e.js');
const IA = require('../js/dnd5e/ia-mostri5e.js');
const NV = require('../js/dnd5e/nemici-v2.js');
const G = require('../js/dnd5e/griglia5e.js');

const mappa = () => ({ cols: 12, rows: 8, celle: Array.from({ length: 8 }, () => Array(12).fill(0)) });
const spada = { id: 'spada', nome: 'Spada', tipo: 'mischia', bonus: 30, danno: [1, 8, 3], tipoDanno: 'tagliente', portata: 1, gittata: null };
const pg = (id, x, y, extra = {}) => ({ id, lato: 'pg', nome: id, x, y, taglia: 'media', vel: 6, ca: 5, hp: 60, hpMax: 60, hpTemp: 0,
  stats: { FOR: 1, DES: 1, COS: 1, SAG: 1 }, livello: 1, classe: 'mago', attacchi: [spada], resistenze: [], immunita: [], vulnerabilita: [],
  condizioni: [], stato: 'attivo', reazione: false, schivata: false, morte: { successi: 0, fallimenti: 0 }, ...extra });
const mostro = (id, x, y, uid, extra = {}) => Object.assign(CR.daMostro(NV.scheda(id), { x, y }, uid || 'm1'), extra);
// il primo della lista ha l'iniziativa
function scontro(creature) {
  let i = 0;
  const s = CB.creaScontro({ mappa: mappa(), creature, rng: () => (i++ === 0 ? 0.99 : 0.01) });
  return s;
}
const medio = () => 0.6;

test('ogni nemico comune o capo ha qualcosa di suo: un tratto o una manovra; il tratto si legge in una frase', () => {
  for (const n of Object.values(NV.NEMICI).filter((x) => x.ruolo !== 'boss')) {
    assert.ok(n.tratto || n.manovre.length, n.id);
    if (n.tratto) {
      const t = NV.TRATTI[n.tratto];
      assert.ok(t && t.nome && t.testo && t.testo.length <= 95, n.id + ' ' + n.tratto);
      assert.equal(CR.daMostro(n, { x: 0, y: 0 }, 'm').tratto, n.tratto);
    }
  }
  for (let s = 0; s < 12; s++) {
    const t = Object.values(NV.NEMICI).filter((n) => n.strato === s && n.ruolo !== 'boss').map((n) => n.tratto).filter(Boolean);
    assert.ok(new Set(t).size >= Math.min(3, t.length), `strato ${s}: tratti tutti diversi`);
  }
});

test('chi si chiama artigliere tira da lontano', () => {
  for (const n of Object.values(NV.NEMICI).filter((x) => x.ruolo === 'artigliere')) assert.ok(n.attacchi[0].gittata, n.id);
});

test('artigliere con un giocatore addosso: arretra e tira', () => {
  const m = mostro('sivane', 5, 4), p = pg('p', 4, 4);
  const s = scontro([m, p]);
  const ev = IA.giocaTurno(s, { rng: medio });
  assert.ok(G.distanza(m, p) > 1, 'si è allontanato');
  assert.ok(G.distanza(m, p) <= 4, 'non così lontano da non poterlo riprendere');
  assert.equal(ev.filter((e) => e.tipo === 'attacco').length, 1);
});

test('artigliere chiuso in un angolo: tira lo stesso, con svantaggio', () => {
  const m = mostro('sivane', 0, 0);
  const s = scontro([m, pg('a', 1, 0), pg('b', 0, 1), pg('c', 1, 1)]);
  const ev = IA.giocaTurno(s, { rng: medio });
  const a = ev.filter((e) => e.tipo === 'attacco');
  assert.equal(a.length, 1);
  assert.equal(a[0].tiro.vantaggio, 'svantaggio');
});

test('i bruti vanno sul più vicino, i capi su chi gli ha fatto più male', () => {
  const b = mostro('isvar', 5, 4), vic = pg('vicino', 6, 4), fer = pg('ferito', 5, 7, { hp: 4 });
  assert.equal(IA.scegliBersaglio(scontro([b, vic, fer]), b).id, 'vicino');
  const c = mostro('sarvik', 5, 4), s = scontro([c, vic, fer, pg('forte', 3, 4)]);
  s.merito = { forte: 30, vicino: 4 };
  assert.equal(IA.scegliBersaglio(s, c).id, 'forte');
});

test('in branco: vantaggio solo se un compagno è addosso al bersaglio', () => {
  const m = mostro('harkul', 5, 4), altro = mostro('sodd', 7, 4, 'm2'), p = pg('p', 6, 4);
  const v = (cr) => DN.fontiVantaggio(m, p, m.attacchi[0], { creature: cr }).vantaggio;
  assert.equal(v([m, altro, p]), true);
  altro.x = 10;
  assert.equal(v([m, altro, p]), false);
});

test('atterra, veleno, paura, corrode: chi non resiste ne porta il segno', () => {
  const prova = (id, dist) => {
    const m = mostro(id, 4, 4), p = pg('p', 4 + dist, 4);
    const s = scontro([m, p]);
    CB.azione(s, { tipo: 'attacca', bersaglio: 'p' }, { rng: () => 0.4 });
    return p;
  };
  const ha = (p, c) => p.condizioni.some((x) => x.id === c);
  assert.ok(ha(prova('sodd', 1), 'prono'));
  assert.ok(ha(prova('moroth', 1), 'avvelenato'));
  assert.ok(ha(prova('lurr', 3), 'spaventato'));
  assert.equal(prova('oroc', 3).ca, 4);
});

test('avvelenato e spaventato durano solo fino alla fine del turno di chi li subisce', () => {
  const m = mostro('moroth', 4, 4), p = pg('p', 5, 4), s = scontro([m, p]);
  CB.azione(s, { tipo: 'attacca', bersaglio: 'p' }, { rng: () => 0.4 });
  CB.azione(s, { tipo: 'fine' }, { rng: medio });
  assert.ok(p.condizioni.some((x) => x.id === 'avvelenato'), 'nel suo turno lo sente');
  CB.azione(s, { tipo: 'fine' }, { rng: medio });
  assert.ok(!p.condizioni.some((x) => x.id === 'avvelenato'));
});

test('drena: recupera metà del danno fatto, mai oltre il massimo', () => {
  const m = mostro('ombrell', 4, 4), p = pg('p', 5, 4), s = scontro([m, p]);
  m.hp = 3;
  CB.azione(s, { tipo: 'attacca', bersaglio: 'p' }, { rng: medio });
  assert.equal(m.hp, 3 + Math.floor((60 - p.hp) / 2));
});

test('spine: chi colpisce in mischia si fa male', () => {
  const m = mostro('isvar', 5, 4), p = pg('p', 4, 4), s = scontro([p, m]);
  m.hp = m.hpMax = 300;
  CB.azione(s, { tipo: 'attacca', bersaglio: 'm1' }, { rng: medio });
  assert.ok(p.hp < 60 && p.hp >= 52);
});

test('scoppia: morendo ferisce chi gli sta accanto, compagni compresi, e lo scontro finisce lo stesso', () => {
  const m = mostro('pellun', 5, 4, 'm1', { hp: 1 }), a = mostro('isvar', 5, 5, 'm2', { hp: 1 }), p = pg('p', 4, 4), s = scontro([p, m, a]);
  CB.azione(s, { tipo: 'attacca', bersaglio: 'm1' }, { rng: medio });
  assert.ok(p.hp < 60);
  assert.equal(a.stato, 'morto');
  assert.equal(s.esito, 'vittoria');
});

test('ultimo fiato: la prima volta che cade si rialza, la seconda no', () => {
  const m = mostro('vesk', 5, 4, 'm1', { hp: 1 }), p = pg('p', 4, 4), s = scontro([p, m]);
  const r = CB.azione(s, { tipo: 'attacca', bersaglio: 'm1' }, { rng: medio });
  assert.equal(m.stato, 'attivo');
  assert.ok(m.hp >= 1 && m.hp <= m.hpMax / 3);
  assert.ok(!r.eventi.some((e) => e.tipo === 'morte') && !s.finito);
  m.hp = 1;
  s.turno.azione = true; s.turno.attacchiRimasti = 0;
  CB.azione(s, { tipo: 'attacca', bersaglio: 'm1' }, { rng: medio });
  assert.equal(m.stato, 'morto');
  assert.ok(s.finito);
});

test('furia e comando scattano una volta sola, sotto metà vita', () => {
  const m = mostro('kordath', 5, 4, 'm1'), p = pg('p', 4, 4), s = scontro([p, m]);
  m.hp = Math.floor(m.hpMax / 2) + 1;
  const r = CB.azione(s, { tipo: 'attacca', bersaglio: 'm1' }, { rng: () => 0.3 });
  assert.ok(m.stato !== 'attivo' || m.furia, 'infuriato');
  assert.equal(r.eventi.filter((e) => e.tipo === 'tratto').length, m.stato === 'attivo' ? 1 : 0);
  const c = mostro('mirak', 5, 4, 'm1'), g = mostro('dolven', 9, 4, 'm2'), q = pg('p', 4, 4), t = scontro([q, c, g]);
  c.hp = Math.floor(c.hpMax / 2) + 1;
  CB.azione(t, { tipo: 'attacca', bersaglio: 'm1' }, { rng: () => 0.3 });
  assert.ok(g.condizioni.some((x) => x.id === 'incitato'));
  assert.equal(DN.fontiVantaggio(g, q, g.attacchi[0], { creature: [c, g, q] }).vantaggio, true);
});

test('ciò che un tratto fa si vede sulla mappa: una parola, legata al tiro che l\'ha causata', () => {
  const DEMO = require('../js/scontro5e-demo.js');
  const m = mostro('vesk', 5, 4, 'm1', { hp: 1 }), s = scontro([pg('p', 4, 4), m]);
  const demo = { log: [], eventi: [] };
  DEMO.aggiungiLog(demo, CB.azione(s, { tipo: 'attacca', bersaglio: 'm1' }, { rng: medio }).eventi);
  const w = demo.eventi.find((e) => e.tipo === 'parola');
  assert.equal(w.parola, 'si rialza');
  assert.equal(w.dopo, demo.eventi.find((e) => e.tiro).id);
});
