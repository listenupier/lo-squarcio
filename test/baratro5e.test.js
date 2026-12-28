'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const BA = require('../js/dnd5e/baratro5e.js');
const ES = require('../js/dnd5e/esplora5e.js');
const CB = require('../js/dnd5e/combat5e.js');
const IA = require('../js/dnd5e/ia-mostri5e.js');
const L5 = require('../js/scontro5e-live.js');
const R5 = require('../js/dnd5e/rules5e.js');
const RV = require('../js/content/ritmo_v2.js');
const V4 = require('../js/scontro-v4.js');
const E3 = require('../js/esplora3d.js');
const { LUOGHI } = require('../js/content/esplora_v2.js');

function scontro(n = 1, seed = 7) {
  const S = { strato: 0, membri: [], pgs: {}, log: [] };
  for (let i = 0; i < n; i++) { const p = R5.creaDaArchetipo(['muro', 'ombra', 'corda'][i], { id: 'p' + i, livello: 3 }); Object.assign(p, { v5e: true, stato: 'ok', owner: 'd' + i }); S.membri.push(p.id); S.pgs[p.id] = p; }
  L5.avvia(S, [['sodd']], 'evento', { seed, variante: RV.OBIETTIVI.c02 });
  return S.combat5e.scontro;
}
const sempre = (v) => ({ rng: () => v });
/* un mostro in campo, preso da quelli nascosti e messo dove serve */
function mostro(s, x, y) { const e = s.esplora, k = Object.keys(e.nascosti).find((q) => e.nascosti[q].length), m = k ? e.nascosti[k].shift() : e.arrivi.shift(); Object.assign(m, { x, y, iniziativa: 1 }); s.creature[m.id] = m; s.ordine.push(m.id); return m; }

test('chi passa nel fuoco si brucia una volta sola, e il fuoco si allarga e poi muore', () => {
  const s = scontro(), c = CB.attivo(s); c.x = 0; c.y = 7; c.hp = c.hpMax = 60; s.mappa.stanze[7][1] === 'a' || assert.fail('pianta cambiata');
  assert.equal(BA.accendi(s, 1, 7), true); assert.equal(BA.accendi(s, 1, 7), false, 'già accesa');
  assert.equal(BA.accendi(s, 2, 5), false, 'mai in una stanza che non avete visto');
  CB.azione(s, { tipo: 'muovi', a: { x: 1, y: 7 } }, sempre(0.5));
  const dopo = c.hp; assert.ok(dopo < 60 && dopo >= 56);
  let massimo = 0;
  for (let i = 0; i < 9; i++) { c.hp = 60; CB.azione(s, { tipo: 'fine' }, sempre(0.5)); massimo = Math.max(massimo, s.esplora.fuochi.length); }
  assert.ok(massimo > 1 && massimo <= BA.MASSIMO);
});

test('il fuoco si spegne: a mani nude con un tiro, col secchio sempre', () => {
  const s = scontro(), c = CB.attivo(s); c.x = 0; c.y = 7; c.hp = c.hpMax = 60;
  BA.accendi(s, 1, 7);
  assert.equal(CB.azione(s, { tipo: 'spegni' }, sempre(0.01)).ok, true); assert.equal(s.esplora.fuochi.length, 1); assert.ok(c.hp < 60);
  Object.assign(s.turno, { azione: true, gesto: true }); c.secchio = true; BA.accendi(s, 2, 7);
  assert.equal(CB.azione(s, { tipo: 'spegni' }, sempre(0.01)).ok, true); assert.equal(s.esplora.fuochi.length, 0); assert.equal(c.secchio, false);
});

test('la lanterna staccata lascia la stanza al buio ma fa luce a chi la porta; tirata, brucia un mostro', () => {
  const s = scontro(2), c = CB.attivo(s), altro = Object.values(s.creature).find((o) => o !== c && o.lato === 'pg');
  Object.assign(c, { x: 0, y: 7 }); Object.assign(altro, { x: 3, y: 7 });
  assert.equal(CB.azione(s, { tipo: 'stacca' }).ok, true);
  assert.deepEqual(s.esplora.buie, ['a']); assert.equal(BA.scuro(s, c), false); assert.equal(BA.scuro(s, altro), false, 'è entro tre caselle');
  altro.x = 4; assert.equal(BA.scuro(s, altro), true);
  const m = mostro(s, 2, 8), hp = m.hp; Object.assign(s.turno, { azione: true, gesto: true });
  assert.equal(CB.azione(s, { tipo: 'appicca', id: m.id }, sempre(0.5)).ok, true);
  assert.ok(m.hp < hp); assert.ok(BA.brucia(s, 2, 8)); assert.equal(c.lume, false); assert.equal(BA.scuro(s, altro), false, 'il fuoco fa luce');
});

test('i mostri non attaccano sempre: colpiti reagiscono, e mai due volte di fila a non far niente', () => {
  const s = scontro(), m = mostro(s, 4, 7), conta = {}, U = LUOGHI.cantina_ferri.umori; let prima = '', k = 0;
  const rng = () => ((k = (k * 16807 + 11) % 2147483647) / 2147483647);
  for (let i = 0; i < 400; i++) { m.hp = m.hpMax; m.hpPrima = m.hpMax; const u = BA.umore(s, m, U, rng); conta[u] = (conta[u] || 0) + 1; assert.ok(!(u !== 'attacca' && prima !== 'attacca' && prima)); prima = u; }
  assert.ok(conta.attacca > 200 && conta.attacca < 340, JSON.stringify(conta)); assert.ok(conta.avvicina && conta.fissa && conta.sfonda && conta.spegne && conta.chiama && !conta.beve);
  m.umore = ''; m.hpPrima = m.hp; m.hp -= 1; assert.equal(BA.umore(s, m, U, () => 0.99), 'attacca');
  for (const u of U) if (u.id !== 'attacca') {
    const z = scontro(1, 3), q = mostro(z, 4, 7), c = Object.values(z.creature).find((o) => o.lato === 'pg'); c.hp = c.hpMax; z.turno = { ...z.turno }; q.umore = u.id; z.idx = z.ordine.indexOf(q.id);
    const r = CB.azione(z, { tipo: 'umore' }, sempre(0.5)); assert.equal(r.ok, true, u.id); assert.equal(c.hp, c.hpMax); assert.ok(r.eventi[0].testo.includes(q.nome));
  }
});

test('una partita intera con fuoco e umori finisce sempre, e nessun mostro resta a metà turno', () => {
  for (let seed = 1; seed < 6; seed++) {
    const s = scontro(3, seed); let k = seed; const rng = () => ((k = (k * 16807 + 11) % 2147483647) / 2147483647);
    for (let i = 0; i < 400 && !s.finito; i++) { const c = CB.attivo(s); if (c.lato === 'pg') CB.azione(s, { tipo: 'fine' }, { rng }); else IA.giocaTurno(s, { rng }); assert.notEqual(CB.attivo(s) === c && c.lato !== 'pg' && !s.finito && Object.values(s.creature).filter((o) => o.stato === 'attivo').length > 1, true); }
    assert.ok(s.finito);
  }
});

test('chi vi indica un posto accende la porta giusta, senza dire com\'è la stanza', () => {
  const s = scontro(3), p = s.esplora.punti.find((q) => q.stanza !== 'c'); p.segnato = true;
  const v = ES.vista(s); assert.deepEqual(v.porte.filter((q) => q.segnata).map((q) => q.id), ['4']); assert.equal(v.cose.some((o) => o.id === p.id), false);
});

test('la fase si chiama Il Baratro, si annuncia sempre e dice anche quando non succede niente', () => {
  const v = (nemici, detto) => ({ round: 2, nemici, luogo: { detto } });
  assert.deepEqual(V4.cartelli('1:eroi', v(0, null), 'eroi').map((c) => c.titolo + '|' + c.testo), ['Il Baratro|Non si muove niente.', 'Tocca agli eroi|']);
  assert.equal(V4.cartelli('1:eroi', v(1, { giro: 2, testo: 'Buio.' }), 'eroi')[0].testo, 'Buio.');
});

test('ogni stanza ha un nome e un pavimento suo, e il segno di ogni cosa esiste', () => {
  for (const L of Object.values(LUOGHI)) {
    const suoli = Object.values(L.stanze).map((q) => q.suolo);
    assert.equal(new Set(suoli).size, suoli.length, 'due stanze uguali'); for (const k of suoli) assert.ok(E3.SUOLI[k], k);
    assert.ok(Object.values(L.stanze).every((q) => q.nome));
  }
  const s = scontro(3), l = ES.vista(s), g = E3.gettoni(l);
  assert.ok(g.some((o) => o.tipo === 'porta') && g.some((o) => o.tipo === 'persona')); assert.ok(g.every((o) => E3.GLIFI[o.tipo]));
});

test('in tanti gli arrivi sono più fitti, ma il tempo per finire non si accorcia', () => {
  const s = scontro(3), e = s.esplora, ev = LUOGHI[e.luogo].eventi;
  e.ritmo = 0.85; e.evento = 0;
  assert.ok(ES.vista(s).soglia < ev[0].a);
  e.evento = ev.length - 1;
  assert.equal(ES.vista(s).soglia, ev[ev.length - 1].a);
});
