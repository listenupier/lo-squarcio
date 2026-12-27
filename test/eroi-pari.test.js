// Eroi pronti (Borin, Maren, Pip, Lyra, Vesper) e personaggi creati a mano: a parità di classe e razza partono identici
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
globalThis.SQ_DATA = require('../js/data.js');
const SQ = require('../js/rules.js');
const R5 = require('../js/dnd5e/rules5e.js');
const D5 = require('../js/dnd5e/data5e.js');
const MG = require('../js/dnd5e/magia5e.js');

const forza = (p) => { const { id, owner, nome, semePaura, background, ...resto } = p; return resto; };
const somma = (o) => Object.values(o).reduce((a, b) => a + b, 0);
const PESI = ['nessuna', 'leggera', 'media', 'pesante'];

test('un eroe pronto e uno creato con la stessa razza e classe sono identici, a ogni livello', () => {
  for (const a of D5.ARCHETIPI) for (const livello of [1, 5, 12]) {
    assert.deepEqual(forza(R5.creaDaArchetipo(a.id, { livello })), forza(R5.creaEroe({ razza: a.razza, classe: a.classe, livello })), a.id);
  }
});

test('nessuna classe parte con più punti di un\'altra, e la distribuzione è ammessa dalle regole', () => {
  assert.deepEqual(Object.keys(D5.DOTAZIONE).sort(), Object.keys(D5.CLASSI).sort());
  for (const [k, d] of Object.entries(D5.DOTAZIONE)) {
    assert.equal(somma(d.stats), D5.SOMMA_PARTENZA, k);
    const piu = Object.values(d.stats).sort((a, b) => b - a).map((v, i) => v - [15, 14, 13, 12, 10, 8][i]);
    assert.ok(piu.every((x) => x >= 0 && x <= 2), `${k}: ${piu}`);
    assert.equal(Math.max(...Object.values(d.stats)), d.stats[D5.CLASSI[k].statPri], `${k}: la caratteristica della classe è la più alta`);
  }
});

test('ogni dotazione contiene solo cose che la classe sa usare', () => {
  for (const [k, d] of Object.entries(D5.DOTAZIONE)) {
    const c = D5.CLASSI[k];
    for (const a of d.armi) assert.ok(c.armi.includes(a) || c.armi.includes(D5.ARMI[a].cat), `${k}: ${a}`);
    if (d.armatura) assert.ok(PESI.indexOf(D5.ARMATURE[d.armatura].tipo) <= PESI.indexOf(c.armaturaMax), `${k}: ${d.armatura}`);
    if (d.scudo) assert.ok(c.scudo, `${k}: scudo`);
    assert.equal(d.abilita.length, c.numAbilita, `${k}: numero di competenze`);
    for (const a of d.abilita) assert.ok(c.abilitaScelta.includes(a), `${k}: ${a}`);
    assert.equal(d.incantesimi.length > 0, Boolean(c.incantatore), `${k}: magie`);
    for (const i of d.incantesimi) assert.ok(D5.INCANTESIMI[i].classi.includes(k) && D5.INCANTESIMI[i].livello <= 1, `${k}: ${i}`);
    assert.deepEqual(MG.iniziali(k), d.incantesimi);
  }
});

const siede = (p) => { const S = SQ.nuovaCampagna('T'); assert.equal(SQ.applica(S, { type: 'unisci', pg: Object.assign(p, { v5e: true, genere: 'm', gilda: 'cavatore', lumite: 20, zaino: [] }) }, { dev: 'd' }), null); return S; };
const VECCHIO = { FOR: 15, COS: 14, DES: 13, SAG: 12, INT: 10, CAR: 8 }; // creato a mano prima del 26 dic 2026

test('un personaggio creato prima recupera i tre punti (più quello del primo livello), una volta sola, anche tornando a sedersi', () => {
  const p = R5.creaPg({ id: 'p', owner: 'd', nome: 'Vecchio', razza: 'nano', classe: 'guerriero', stats: VECCHIO, armi: ['spada_lunga'] });
  let S = siede(p);
  assert.equal(SQ.puntiPendenti(S.pgs.p), 4);
  for (const stat of ['FOR', 'COS', 'COS', 'SAG']) assert.equal(SQ.applica(S, { type: 'punto5e', pid: 'p', stat }, { dev: 'd' }), null);
  assert.equal(SQ.puntiPendenti(S.pgs.p), 0);
  assert.notEqual(SQ.applica(S, { type: 'punto5e', pid: 'p', stat: 'FOR' }, { dev: 'd' }), null);
  S = siede(JSON.parse(JSON.stringify(S.pgs.p)));
  assert.equal(SQ.puntiPendenti(S.pgs.p), 0);
  assert.equal(somma(S.pgs.p.stats), 76);
});

test('a metà campagna i punti di livello e gli aumenti già spesi non si perdono e non si contano due volte', () => {
  const p = R5.creaPg({ id: 'p', owner: 'd', nome: 'Vecchio', razza: 'nano', classe: 'guerriero', livello: 5, stats: { ...VECCHIO, FOR: 18, COS: 17 } });
  Object.assign(p, { puntiFatti: 4, asiFatti: 1 });
  assert.equal(SQ.puntiPendenti(siede(p).pgs.p), 4);
});

test('chi parte oggi non ha punti arretrati; i vecchi eroi pronti da 76 restano come sono', () => {
  for (const c of Object.keys(D5.CLASSI)) assert.equal(SQ.puntiPendenti(siede(R5.creaEroe({ id: 'p', owner: 'd', razza: 'umano', classe: c })).pgs.p), 1, c);
  const pip = R5.creaPg({ id: 'p', owner: 'd', razza: 'halfling', classe: 'ladro', stats: { FOR: 8, DES: 17, COS: 14, INT: 12, SAG: 13, CAR: 12 } });
  const q = siede(pip).pgs.p;
  assert.equal(SQ.puntiPendenti(q), 1); assert.equal(somma(q.stats), 76);
});

test('la schermata di creazione passa dalla stessa strada degli eroi pronti', () => {
  const ui = fs.readFileSync(__dirname + '/../js/ui.js', 'utf8'), crea = ui.slice(ui.indexOf("case 'crea':"));
  assert.match(crea.slice(0, 700), /R5\.creaEroe\(/);
  assert.doesNotMatch(crea.slice(0, 700), /creaPg\(/);
});

const vecchio = (classe, extra) => Object.assign(R5.creaPg({ id: 'p', owner: 'd', nome: 'Vecchio', razza: 'umano', classe, stats: VECCHIO, ...extra }), { v5e: true });

test('una partita già iniziata riceve una volta sola le armi e le magie che mancavano', () => {
  const S = siede(R5.creaEroe({ id: 'q', owner: 'd', razza: 'umano', classe: 'mago' }));
  S.pgs.p = vecchio('ladro', { armi: ['spada_corta'] }); S.membri.push('p');
  SQ.completaDoti(S);
  assert.deepEqual(S.pgs.p.armi, ['stocco', 'spada_corta', 'arco_corto']);
  S.pgs.p.armi = ['spada_corta']; // vende lo stocco e l'arco: non tornano, nemmeno risedendosi
  SQ.completaDoti(S); assert.deepEqual(S.pgs.p.armi, ['spada_corta']);
  assert.deepEqual(siede(JSON.parse(JSON.stringify(S.pgs.p))).pgs.p.armi, ['spada_corta']);
  assert.deepEqual(S.pgs.q.incantesimi, D5.DOTAZIONE.mago.incantesimi);
});

test('il recupero non dà doppioni, non supera la dotazione e lascia davanti un\'arma già potenziata', () => {
  const g = vecchio('guerriero', { armi: ['spada_lunga'] }); R5.completaDote(g); assert.deepEqual(g.armi, ['spada_lunga']);
  const w = vecchio('warlock', { armi: ['mazza'] }); w.potenz = { mazza: 1 }; R5.completaDote(w); assert.deepEqual(w.armi, ['mazza', 'pugnale']);
  const m = vecchio('mago', { armi: ['bastone'], incantesimi: ['dardo_fuoco', 'raggio_gelo', 'dardo_incantato', 'mani_brucianti', 'onda_tonante'] });
  assert.deepEqual(R5.completaDote(m), []);
  const c = vecchio('chierico', { armi: ['mazza'], incantesimi: ['cura_ferite', 'benedizione', 'fiamma_sacra', 'ristorare_inferiore'] }); c.magieFatte = 1;
  assert.deepEqual(R5.completaDote(c), ['luce', 'parola_guaritrice']);
});
