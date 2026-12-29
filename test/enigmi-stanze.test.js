/* I rompicapo dentro un luogo a stanze: gesto, mosse che restano, indizi, premi, porta serrata, partite salvate prima. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const ES = require('../js/dnd5e/esplora5e.js');
const EN = require('../js/dnd5e/enigmi5e.js');
const { LUOGHI } = require('../js/content/esplora_v2.js');
const CB = require('../js/dnd5e/combat5e.js');
const L5 = require('../js/scontro5e-live.js');
const DEMO = require('../js/scontro5e-demo.js');
const R5 = require('../js/dnd5e/rules5e.js');
const RV = require('../js/content/ritmo_v2.js');
const E3 = require('../js/esplora3d.js');

function partita(n = 2, seed = 7) {
  const S = { strato: 0, membri: [], pgs: {}, log: [] };
  for (let i = 0; i < n; i++) {
    const p = R5.creaDaArchetipo(['muro', 'ombra', 'corda', 'scintilla'][i % 4], { id: 'p' + i, livello: 1 });
    Object.assign(p, { v5e: true, stato: 'ok', owner: 'd' + i, nome: p.nome + i });
    S.membri.push(p.id); S.pgs[p.id] = p;
  }
  L5.avvia(S, [['sodd']], 'evento', { seed, variante: RV.OBIETTIVI.c02 });
  const s = S.combat5e.scontro;
  s.esplora.scoperte = ['a', 'c', 'e', 'g'];
  s.esplora.nascosti = {};
  return S;
}
const eroe = (s, x, y) => { const c = CB.attivo(s); c.x = x; c.y = y; return c; };
const az = (s, m) => CB.azione(s, m, { rng: () => 0.5 });
const inizia = (S, id) => { const s = S.combat5e.scontro, q = LUOGHI.cantina_ferri.enigmi.find((k) => k.id === id), c = eroe(s, ...{ scolo: [6, 8], banco: [5, 1], chiusa: [9, 2] }[id]); assert.ok(q); return { s, c, w: s.esplora.enigmi[id] }; };
/* finisce il rompicapo, anche in più gesti e giri */
function risolvi(s, c, id) {
  let r;
  for (let k = 0; k < 40 && !s.esplora.enigmi[id].finito; k++) {
    const x = ES.enigmaDi(s, c, id);
    if (!x || !x.passi || EN.prossima(x.e) == null) { Object.assign(s.turno, { azioni: 2, azione: true }); r = az(s, { tipo: 'enigma', id }); assert.ok(r.ok, r.errore); const w = s.esplora.enigmi[id]; w.mani[c.id].n = 7; continue; }
    r = az(s, { tipo: 'enigma', id, m: EN.prossima(x.e) });
    assert.ok(r.ok, r.errore);
  }
  return r;
}

test('ogni rompicapo di un luogo sta su un posto occupato o su una porta, e la porta serrata non è mai l\'unica strada', () => {
  for (const [id, L] of Object.entries(LUOGHI)) for (const q of L.enigmi || []) {
    assert.ok(q.tipi.every((t) => EN.TIPI[t]) && q.nome && q.dice && q.vinto, `${id}: ${q.id}`);
    if (!q.porta) { assert.match(L.pianta[q.y][q.x], /[A-Z]/); assert.ok(E3.FORME[q.forma]); continue; }
    const m = ES.mappaDi(id), porte = ES.porteDi(m), p = porte.find((z) => z.id === q.porta);
    assert.deepEqual([p.x, p.y], [q.x, q.y]);
    const viste = new Set([L.partenza]);
    for (let k = 0; k < porte.length; k++) for (const z of porte) if (z !== p && z.tra.some((t) => viste.has(t))) z.tra.forEach((t) => viste.add(t));
    assert.ok(Object.keys(L.stanze).every((t) => viste.has(t)), `${id}: senza ${q.id} si arriva dappertutto`);
  }
  assert.ok(E3.GLIFI.enigma && E3.TINTA_SEGNO.enigma);
});

test('cambiano da una partita all\'altra', () => {
  const visti = new Set();
  for (let k = 1; k < 25; k++) { const e = partita(2, k).combat5e.scontro.esplora.enigmi; visti.add(Object.values(e).map((q) => q.tipo).join()); }
  assert.ok(visti.size > 8, String(visti.size));
});

test('mettersi al lavoro costa un\'azione sola; le mosse sono contate e il lavoro resta', () => {
  const { s, c, w } = inizia(partita(), 'scolo');
  assert.ok(az(s, { tipo: 'enigma', id: 'scolo' }).ok);
  assert.equal(s.turno.azioni, 1);
  const n = ES.enigmaDi(s, c, 'scolo').passi;
  assert.ok(n >= 2 && n <= 7);
  assert.ok(az(s, { tipo: 'enigma', id: 'scolo' }).ok, 'riaprirlo non costa');
  assert.equal(s.turno.azione, true);
  const m = EN.prossima(w.e);
  assert.ok(az(s, { tipo: 'enigma', id: 'scolo', m }).ok);
  assert.equal(ES.enigmaDi(s, c, 'scolo').passi, n - 1);
  const fatto = JSON.stringify(w.e);
  s.round += 1;
  assert.equal(ES.enigmaDi(s, c, 'scolo').passi, 0, 'le mosse non passano al giro dopo');
  assert.equal(JSON.stringify(s.esplora.enigmi.scolo.e), fatto);
  assert.equal(az(s, { tipo: 'enigma', id: 'scolo', m }).ok, false);
  assert.equal(JSON.stringify(JSON.parse(JSON.stringify(s.esplora))), JSON.stringify(s.esplora), 'solo JSON');
});

test('una mossa sbagliata o illeggibile non costa niente e non rompe niente', () => {
  const S = partita(), { s, c } = inizia(S, 'banco');
  az(s, { tipo: 'enigma', id: 'banco' });
  const n = ES.enigmaDi(s, c, 'banco').passi, prima = JSON.stringify(s.esplora.enigmi.banco.e);
  for (const m of [{}, { c: 99 }, { i: -1, a: 'x' }, { a: 1e9, b: null }, { f: 'no' }, { c: ['x'] }, { da: 5, a: 5 }]) assert.equal(az(s, { tipo: 'enigma', id: 'banco', m }).ok, false, JSON.stringify(m));
  for (const t of ['enm:banco:', 'enm:banco:{', 'enm:banco:7', 'enm:boh:{"c":1}', 'eni:', 'enc:boh']) assert.equal(L5.applica(S, { k: 'bottone', tipo: t }, { dev: S.pgs[c.id].owner }), null);
  assert.equal(JSON.stringify(s.esplora.enigmi.banco.e), prima);
  assert.equal(ES.enigmaDi(s, c, 'banco').passi, n);
});

test('un indizio dà due mosse, solo a chi ci sta lavorando e mai al buio', () => {
  const { s, c } = inizia(partita(), 'scolo');
  s.esplora.indizi = 2;
  assert.equal(az(s, { tipo: 'enigma', id: 'scolo', indizio: true }).ok, false);
  az(s, { tipo: 'enigma', id: 'scolo' });
  const n = ES.enigmaDi(s, c, 'scolo').passi;
  assert.ok(az(s, { tipo: 'enigma', id: 'scolo', indizio: true }).ok);
  assert.equal(ES.enigmaDi(s, c, 'scolo').passi, n + 2);
  assert.equal(s.esplora.indizi, 1);
  s.esplora.buie = ['g'];
  assert.equal(ES.enigmaDi(s, c, 'scolo').puoIndizio, false);
  assert.equal(az(s, { tipo: 'enigma', id: 'scolo', indizio: true }).errore, 'indizio_al_buio');
});

test('risolti danno il premio una volta sola', () => {
  const a = inizia(partita(), 'scolo');
  a.s.esplora.allarme = 5;
  risolvi(a.s, a.c, 'scolo');
  assert.equal(a.s.esplora.indizi, 2);
  assert.equal(a.s.esplora.allarme, 3);
  assert.ok(ES.enigmaDi(a.s, a.c, 'scolo').e.fatto, 'resta leggibile per il cartello finale');
  assert.equal(ES.cose(a.s).some((o) => o.id === 'scolo'), false);
  assert.equal(az(a.s, { tipo: 'enigma', id: 'scolo' }).ok, false);
});

test('la porta serrata non si apre a mano; risolta si apre, e aperta da altri non si risolve più', () => {
  const a = inizia(partita(), 'chiusa'), p = a.s.esplora.porte.find((q) => q.id === '1');
  assert.equal(az(a.s, { tipo: 'apri', id: '1' }).errore, 'porta_serrata');
  assert.ok(!ES.mete(a.s).flat().some((o) => o.tipo === 'porta' && o.id === '1'));
  risolvi(a.s, a.c, 'chiusa');
  assert.equal(p.aperta, true);
  assert.ok(a.s.esplora.scoperte.includes('f'));
  p.aperta = false; a.s.mappa.celle[p.y][p.x] = 1; Object.assign(a.s.turno, { azioni: 2, azione: true });
  assert.ok(az(a.s, { tipo: 'apri', id: '1' }).ok, 'se poi sbatte, si riapre come le altre');
  const b = inizia(partita(), 'chiusa'), H = { emetti: (s, ev, x) => ev.push(x), ok: () => 0, ko: () => 0, perdi() {} };
  b.s.esplora.evento = 4; b.s.esplora.allarme = 20; // l'assalto apre tutte le porte
  ES.fineGiro(b.s, [], () => 0.5, H);
  assert.equal(b.s.esplora.porte.find((q) => q.id === '1').aperta, true);
  assert.equal(b.s.esplora.enigmi.chiusa.finito, true);
});

test('con un mostro addosso bisogna sfuggirgli per mettersi al lavoro, non a ogni mossa', () => {
  const { s, c } = inizia(partita(), 'scolo');
  s.creature.m = { id: 'm', nome: 'M', lato: 'mostri', stato: 'attivo', x: 7, y: 7, hp: 9, hpMax: 9, stats: {} };
  const r = CB.azione(s, { tipo: 'enigma', id: 'scolo' }, { rng: () => 0.01 });
  assert.ok(r.ok);
  assert.equal(s.turno.azioni, 1);
  assert.equal(ES.enigmaDi(s, c, 'scolo'), null, 'azione persa, niente aperto');
  Object.assign(s.turno, { azioni: 2, azione: true });
  CB.azione(s, { tipo: 'enigma', id: 'scolo' }, { rng: () => 0.99 });
  const m = EN.prossima(s.esplora.enigmi.scolo.e), q = CB.azione(s, { tipo: 'enigma', id: 'scolo', m }, { rng: () => 0.01 });
  assert.ok(q.ok && !q.eventi.some((e) => e.tipo === 'prova'));
});

test('due eroi lavorano allo stesso rompicapo, ognuno con le sue mosse', () => {
  const S = partita(2), { s, c } = inizia(S, 'scolo');
  az(s, { tipo: 'enigma', id: 'scolo' });
  const altro = Object.values(s.creature).find((o) => o.lato === 'pg' && o !== c), mie = ES.enigmaDi(s, c, 'scolo').passi;
  altro.x = 7; altro.y = 9;
  assert.equal(L5.applica(S, { k: 'bottone', tipo: 'eni:scolo' }, { dev: S.pgs[altro.id].owner }), null);
  const sue = ES.enigmaDi(s, altro, 'scolo').passi;
  assert.ok(sue > 0);
  L5.applica(S, { k: 'bottone', tipo: 'enm:scolo:' + JSON.stringify(EN.prossima(s.esplora.enigmi.scolo.e)) }, { dev: S.pgs[altro.id].owner });
  assert.equal(ES.enigmaDi(s, altro, 'scolo').passi, sue - 1);
  assert.equal(ES.enigmaDi(s, c, 'scolo').passi, mie);
});

test('comandi, tocchi sulla mappa e segni', () => {
  const S = partita(), { s, c } = inizia(S, 'banco'), dev = S.pgs[c.id].owner;
  assert.ok(L5.vista(S, dev).azioni.some((a) => a.k === 'eni:banco' && a.ok));
  assert.ok(ES.vista(s).cose.some((o) => o.tipo === 'enigma'));
  const segni = E3.gettoni(ES.vista(s));
  assert.equal(segni.filter((o) => o.x === 10 && o.y === 2).length, 1, 'sulla porta serrata un segno solo');
  L5.applica(S, { k: 'tocca', x: 5, y: 0 }, { dev });
  assert.match(L5.vista(S, dev).messaggio, /rompicapo/);
  L5.applica(S, { k: 'tocca', x: 5, y: 0 }, { dev });
  assert.ok(ES.enigmaDi(s, c, 'banco').passi > 0);
});

test('una partita salvata prima dei rompicapo continua senza, con la porta che si apre a mano', () => {
  const { s } = inizia(partita(), 'chiusa');
  delete s.esplora.enigmi;
  assert.ok(ES.vista(s));
  assert.equal(ES.cose(s).some((o) => o.tipo === 'enigma'), false);
  assert.ok(az(s, { tipo: 'apri', id: '1' }).ok);
});

test('chi gioca da solo ci lavora senza bloccarsi', () => {
  const S = partita(1), { s, c } = inizia(S, 'scolo');
  s.esplora.punti.forEach((p) => { p.fatto = true; });
  DEMO.giocaAssente({ scontro: s, log: [], eventi: [] }, () => 0.5);
  assert.ok(c);
});
