// Creazione del personaggio: più scelte (armi, magie, competenze, caratteristiche, abito) ma stessa forza di partenza per tutti
const test = require('node:test');
const assert = require('node:assert/strict');
globalThis.SQ_DATA = require('../js/data.js');
const SQ = require('../js/rules.js');
const D5 = require('../js/dnd5e/data5e.js');
const R5 = require('../js/dnd5e/rules5e.js');
const MG = require('../js/dnd5e/magia5e.js');
const CZ = require('../js/dnd5e/creazione5e.js');
const S4 = require('../js/scena4.js');
const VIS = require('../js/visioni5e.js');
const CLASSI = Object.keys(D5.CLASSI);
const PESI = ['nessuna', 'leggera', 'media', 'pesante'];
const ord = (l) => [...l].sort();

test('senza scelte si parte dalla dotazione della classe', () => {
  for (const k of CLASSI) assert.deepEqual(CZ.dotazione(k), D5.DOTAZIONE[k], k);
});

test('ogni arma proposta è usabile dalla classe e la prima è quella consigliata', () => {
  for (const k of CLASSI) {
    const c = D5.CLASSI[k], d = D5.DOTAZIONE[k], l = CZ.opzioni(k).armi;
    assert.deepEqual([l[0].armi, l[0].scudo], [d.armi, d.scudo], k);
    for (const o of l) {
      for (const a of o.armi) assert.ok(c.armi.includes(a) || c.armi.includes(D5.ARMI[a].cat), `${k}: ${a}`);
      if (o.scudo) assert.ok(c.scudo && !o.armi.some((a) => D5.ARMI[a].tipo === 'mischia' && D5.ARMI[a].proprieta.includes('due_mani')), k);
      assert.ok(o.nome && o.nota, k);
    }
    assert.ok(PESI.indexOf(D5.ARMATURE[d.armatura]?.tipo || 'nessuna') <= PESI.indexOf(c.armaturaMax));
  }
});

test('le caratteristiche si scambiano ma restano gli stessi sei numeri', () => {
  const s = { ...D5.DOTAZIONE.guerriero.stats }, t = CZ.scambia(s, 'FOR', 'DES');
  assert.equal(t.FOR, s.DES); assert.equal(t.DES, s.FOR);
  assert.deepEqual(ord(Object.values(t)), ord(Object.values(s)));
  assert.deepEqual(CZ.dotazione('guerriero', { stats: t }).stats, t);
});

test('una scelta non valida torna al consigliato, senza rompere la creazione', () => {
  const d = D5.DOTAZIONE.mago;
  const x = CZ.dotazione('mago', { armi: 99, stats: { FOR: 20, DES: 20, COS: 20, INT: 20, SAG: 20, CAR: 20 }, competenze: ['atletica', 'arcano'], incantesimi: ['palla_fuoco', 'cura_ferite'] });
  assert.deepEqual(x, d);
  assert.deepEqual(CZ.dotazione('mago', { stats: { FOR: 17, INT: 17 } }).stats, d.stats);
});

test('magie e competenze: sempre lo stesso numero, solo della classe e usabili', () => {
  for (const k of CLASSI) {
    const d = D5.DOTAZIONE[k], o = CZ.opzioni(k);
    assert.equal(o.competenze.quante, d.abilita.length, k);
    for (const g of o.magie) {
      assert.equal(g.quante, d.incantesimi.filter((i) => D5.INCANTESIMI[i].livello === g.livello).length, k);
      for (const i of g.lista) assert.ok(D5.INCANTESIMI[i].classi.includes(k) && D5.INCANTESIMI[i].livello === g.livello && MG.utile(D5.INCANTESIMI[i]), `${k}: ${i}`);
    }
  }
  const m = CZ.dotazione('mago', { incantesimi: ['dardo_fuoco', 'tocco_gelido', 'mani_brucianti', 'scudo', 'sonno'], competenze: ['storia', 'medicina'] });
  assert.deepEqual(ord(m.incantesimi), ord(['dardo_fuoco', 'tocco_gelido', 'mani_brucianti', 'scudo', 'sonno']));
  assert.deepEqual(ord(m.abilita), ['medicina', 'storia']);
});

test('alterna: a posti pieni entra la nuova ed esce la più vecchia dello stesso livello', () => {
  assert.deepEqual(CZ.alterna(['a', 'b'], 'c', 2), ['b', 'c']);
  assert.deepEqual(CZ.alterna(['a', 'b'], 'a', 2), ['b']);
  assert.deepEqual(CZ.alterna(['b'], 'c', 2), ['b', 'c']);
});

test('una scelta lasciata a metà si completa con le consigliate', () => {
  const m = CZ.dotazione('mago', { incantesimi: ['tocco_gelido'], competenze: ['storia'] });
  assert.equal(m.incantesimi.length, D5.DOTAZIONE.mago.incantesimi.length);
  assert.ok(m.incantesimi.includes('tocco_gelido'));
  assert.equal(m.abilita.length, 2); assert.ok(m.abilita.includes('storia'));
});

test('a caso: combinazione sempre valida e mai la figura di un eroe pronto', () => {
  let n = 0; const rng = () => ((n = (n * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (let i = 0; i < 200; i++) {
    const x = CZ.aCaso(rng);
    assert.ok(D5.RAZZE[x.razza] && D5.CLASSI[x.classe] && ['m', 'f'].includes(x.genere) && CZ.VESTI[x.classe].includes(x.veste));
    assert.ok(D5.BACKGROUND.some((b) => b.id === x.background) && D5.SEMI_PAURA.some((b) => b.id === x.semePaura));
    assert.match(S4.dipinta(x, false).file, /^generici\//);
    assert.equal('nome' in x, false); // il nome lo scrive chi gioca (Pietro, 27 dic)
  }
});

test('il primo abito di ogni classe è quello di sempre, e l\'abito scelto cambia la figura', () => {
  for (const k of CLASSI) assert.equal(CZ.VESTI[k][0], S4.VESTE[k], k);
  const b = { razza: 'nano', classe: 'guerriero', genere: 'm' };
  assert.equal(S4.dipinta(b, false).file, 'borin');
  assert.equal(S4.dipinta({ ...b, veste: 0 }, false).file, 'generici/nano-uomo-corazzato');
  assert.equal(S4.dipinta({ ...b, veste: 1 }, false).file, 'generici/nano-uomo-leggero');
});

test('l\'abito arriva al tavolo con il personaggio; valori strani no', () => {
  const siede = (veste) => { const S = SQ.nuovaCampagna('T'); SQ.applica(S, { type: 'unisci', pg: Object.assign(R5.creaEroe({ id: 'p', owner: 'd', razza: 'nano', classe: 'guerriero' }), { v5e: true, genere: 'm', gilda: 'cavatore', zaino: [], veste }) }, { dev: 'd' }); return S.pgs.p; };
  assert.equal(siede(1).veste, 1);
  for (const v of [undefined, 7, 'x', null]) assert.equal('veste' in siede(v), false);
});

test('la paura scelta torna nelle visioni, e ogni paura ha le sue', () => {
  for (const s of D5.SEMI_PAURA) {
    assert.ok(VIS.PAURE[s.id].length >= 3, s.id);
    const pg = { id: 'p', v5e: true, stato: 'ok', san: 5, sanMax: 60, semePaura: s.id };
    const viste = new Set(); for (let i = 0; i < 80; i++) viste.add(VIS.scena({ seme: 1, scena: 'x' + i, pg }).testo);
    assert.ok(VIS.PAURE[s.id].every((t) => viste.has(t)), s.id);
    assert.ok(VIS.LUOGO.some((t) => viste.has(t)), s.id);
  }
});

test('razza e classe seguono il genere scelto', () => {
  const D = require('../js/dnd5e/data5e.js'), SQ = require('../js/rules.js');
  assert.equal(D.nomeRazza('elfo', 'f') + ', ' + D.nomeClasse('bardo', 'f'), 'Elfa, Barda');
  assert.equal(D.nomeRazza('elfo', 'm') + ', ' + D.nomeClasse('bardo'), 'Elfo, Bardo');
  assert.equal(D.nomeClasse('ranger', 'f'), 'Ranger');
  assert.equal(SQ.nomeClassi({ classe: 'guerriero', classi: { guerriero: 2, mago: 2 }, livello: 4, genere: 'f' }), 'Guerriera 2 e Maga 2');
});
