const test = require('node:test');
const assert = require('node:assert/strict');
const CB = require('../js/dnd5e/combat5e.js');
const CR = require('../js/dnd5e/creatura5e.js');
const CO = require('../js/dnd5e/condizioni5e.js');
const DN = require('../js/dnd5e/danno5e.js');
const D5 = require('../js/dnd5e/data5e.js');
const R5 = require('../js/dnd5e/rules5e.js');
const G = require('../js/dnd5e/griglia5e.js');
const NV = require('../js/dnd5e/nemici-v2.js');
const IA = require('../js/dnd5e/ia-mostri5e.js');
const DEMO = require('../js/scontro5e-demo.js');
const RZ = require('../js/dnd5e/razze5e.js');

const mappa = (extra = {}) => ({ cols: 12, rows: 8, celle: Array.from({ length: 8 }, () => Array(12).fill(0)), ...extra });
const STATS = { FOR: 10, DES: 10, COS: 10, INT: 10, SAG: 10, CAR: 10 };
const scheda = (razza, extra = {}) => R5.creaPg({ id: 'a', nome: 'Ada', razza, classe: 'guerriero', livello: 1, stats: STATS, armi: ['spada_lunga'], ...extra });
const eroe = (razza, x = 4, y = 4, extra = {}) => Object.assign(CR.daPg(scheda(razza), { x, y }), extra);
const nemico = (x, y, uid = 'm1', extra = {}) => Object.assign(CR.daMostro(NV.scheda('sodd'), { x, y }, uid), { tratto: null, hp: 200, hpMax: 200 }, extra);
const scontro = (creature, m = mappa()) => { let i = 0; return CB.creaScontro({ mappa: m, creature, rng: () => (i++ === 0 ? 0.99 : 0.02) }); };
const sequenza = (...v) => { let i = 0; return () => v[Math.min(i++, v.length - 1)]; };

test('resistenze: nano al veleno, tiefling al fuoco, dragonide al freddo, metà danni', () => {
  for (const [r, t] of [['nano', 'veleno'], ['tiefling', 'fuoco'], ['dragonide', 'freddo'], ['aasimar', 'necrotico']]) {
    const c = eroe(r, 4, 4, { hp: 50, hpMax: 50 });
    assert.equal(DN.applicaDanno(c, 10, t).inflitti, 5, r);
    assert.equal(DN.applicaDanno(c, 10, 'tagliente').inflitti, 10);
  }
});

test('due dadi per resistere: nano contro il veleno, halfling contro la paura, gnomo con la mente', () => {
  const dadi = (r, stat, contro) => CO.tiroSalvezza(eroe(r), stat, 5, { rng: () => 0.6, contro }).dadi.length;
  assert.equal(dadi('nano', 'COS', 'avvelenato'), 2);
  assert.equal(dadi('nano', 'COS'), 1);
  assert.equal(dadi('halfling', 'SAG', 'spaventato'), 2);
  assert.equal(dadi('halfling', 'SAG'), 1);
  for (const s of ['INT', 'SAG', 'CAR']) assert.equal(dadi('gnomo', s), 2);
  assert.equal(dadi('gnomo', 'DES'), 1);
});

test('halfling: un 1 sul dado si ritira, nello scontro e nelle prove della storia; passa tra nemici più grandi', () => {
  assert.equal(CO.tiroSalvezza(eroe('halfling'), 'COS', 5, { rng: sequenza(0, 0.7) }).tiro, 15);
  assert.equal(CO.tiroSalvezza(eroe('nano'), 'COS', 5, { rng: sequenza(0, 0.7) }).tiro, 1);
  assert.equal(R5.provaAbilita(scheda('halfling'), 'percezione', 10, { rng: sequenza(0, 0.7) }).tiro, 15);
  // corridoio di una casella, un nemico medio in mezzo
  const m = mappa(); m.celle = m.celle.map((r, y) => r.map(() => (y === 4 ? 0 : 1)));
  const passa = (r) => G.raggiungibili(m, [eroe(r, 2, 4), nemico(4, 4)], eroe(r, 2, 4), 6).has('5,4');
  assert.equal(passa('halfling'), true);
  assert.equal(passa('umano'), false);
});

test('umano: il primo attacco mancato si ritira, una volta a scontro; il tiro di Eco non la consuma', () => {
  const c = eroe('umano', 4, 4), s = scontro([c, nemico(5, 4)]);
  CO.tiroSalvezza(c, 'SAG', 30, { rng: () => 0.1, sanita: true });
  assert.ok(!c.ispirazioneUsata);
  const r = CB.azione(s, { tipo: 'attacca', bersaglio: 'm1' }, { rng: sequenza(0.1, 0.95, 0.5) });
  assert.ok(r.eventi.some((e) => e.parola === 'si ritira'));
  assert.ok(r.eventi.find((e) => e.tipo === 'attacco').colpito);
  s.turno.azione = true; s.turno.attacchiRimasti = 0;
  assert.ok(!CB.azione(s, { tipo: 'attacca', bersaglio: 'm1' }, { rng: () => 0.1 }).eventi.some((e) => e.parola === 'si ritira'));
});

test('orco: non cade la prima volta, e il segno resta sulla scheda fino al riposo lungo', () => {
  const colpo = { id: 'x', nome: 'x', tipo: 'mischia', bonus: 50, danno: [0, 1, 12], tipoDanno: 'tagliente', portata: 1, gittata: null };
  const o = eroe('orco', 4, 4, { hp: 5, hpMax: 40 }), s = scontro([nemico(5, 4, 'm1', { attacchi: [colpo] }), o]);
  CB.azione(s, { tipo: 'attacca', bersaglio: 'a' }, { rng: () => 0.5 });
  assert.deepEqual([o.hp, o.stato, o.tenaciaUsata], [1, 'attivo', true]);
  s.turno.azione = true;
  CB.azione(s, { tipo: 'attacca', bersaglio: 'a' }, { rng: () => 0.5 });
  assert.equal(o.stato, 'privo_di_sensi');
  assert.equal(CR.daPg({ ...scheda('orco'), tenaciaUsata: true }, { x: 0, y: 0 }).tenaciaUsata, true);
  globalThis.SQ_DATA = globalThis.SQ_DATA || require('../js/data.js');
  const SQ = require('../js/rules.js'), p = { ...scheda('orco'), v5e: true, tenaciaUsata: true };
  SQ.slotRipristina(p, 0.5); assert.equal(p.tenaciaUsata, true);
  SQ.slotRipristina(p, 1); assert.ok(!p.tenaciaUsata);
});

test('elfo: una casella in più e il terreno ingombro non lo rallenta', () => {
  const m = mappa({ difficile: Array.from({ length: 8 }, (_, y) => `5,${y}`) });
  const costo = (r) => G.raggiungibili(m, [], eroe(r, 4, 4), 7).get('5,4').costo;
  assert.equal(eroe('elfo').vel, 7);
  assert.equal(costo('elfo'), 1);
  assert.equal(costo('nano'), 2);
});

test('tiefling: Dardo di Fuoco con qualunque classe', () => {
  assert.ok(eroe('tiefling').incantesimi.includes('dardo_fuoco'));
  const s = scontro([eroe('tiefling'), nemico(8, 4)]);
  const r = CB.azione(s, { tipo: 'incantesimo', id: 'dardo_fuoco', bersaglio: 'm1' }, { rng: () => 0.9 });
  assert.ok(r.ok, r.errore);
});

test('poteri di razza: compaiono tra i pulsanti, costano il giusto e finiscono', () => {
  const nemici = [nemico(5, 4), nemico(6, 4, 'm2'), nemico(2, 4, 'm3')];
  const d = eroe('dragonide'), s = scontro([d, ...nemici]);
  assert.ok(DEMO.vista({ scontro: s, log: [], eventi: [] }).azioni.some((a) => a.k === 'pot:soffio' && a.ok && a.resto === 2));
  const r = CB.azione(s, { tipo: 'potere', id: 'soffio', bersaglio: 'm1' }, { rng: () => 0.5 });
  assert.ok(r.ok);
  assert.deepEqual(nemici.map((n) => n.hp < 200), [true, true, false], 'solo davanti');
  assert.equal(s.turno.azione, false);
  assert.equal(CB.azione(s, { tipo: 'potere', id: 'soffio', bersaglio: 'm1' }, { rng: () => 0.5 }).errore, 'nessuna_azione');
  const o = eroe('orco'), t = scontro([o, nemico(9, 4)]);
  assert.ok(CB.azione(t, { tipo: 'potere', id: 'scatto_furioso' }).ok);
  assert.deepEqual([t.turno.movimento, o.hpTemp, t.turno.azione, t.turno.bonus], [12, 2, true, false]);
  const z = eroe('mezzelfo'), n = nemico(5, 4), u = scontro([z, n]);
  assert.ok(CB.azione(u, { tipo: 'potere', id: 'intesa', bersaglio: 'm1' }).ok);
  assert.equal(DN.fontiVantaggio(z, n, z.attacchi[0], { creature: [z, n] }).vantaggio, true);
  CB.azione(u, { tipo: 'attacca', bersaglio: 'm1' }, { rng: () => 0.5 });
  assert.equal(DN.fontiVantaggio(z, n, z.attacchi[0], { creature: [z, n] }).vantaggio, false, 'vale un attacco');
});

test('competenze in più: elfo Percezione, umano una, mezzelfo due, mai doppie', () => {
  const n = (r) => RZ.competenze(r, 'ladro', ['furtivita']);
  assert.deepEqual(n('nano'), ['furtivita']);
  assert.deepEqual(n('elfo'), ['furtivita', 'percezione']);
  assert.equal(n('umano').length, 2);
  assert.equal(n('mezzelfo').length, 3);
  for (const r of Object.keys(D5.RAZZE)) assert.equal(new Set(n(r)).size, n(r).length);
});

test('goliath: passo lungo, e la spallata ricaccia indietro e butta a terra chi non regge', () => {
  assert.equal(eroe('goliath').vel, 7);
  const g = eroe('goliath'), n = nemico(5, 4), s = scontro([g, n]);
  const r = CB.azione(s, { tipo: 'potere', id: 'spallata', bersaglio: 'm1' }, { rng: () => 0 });
  assert.ok(r.ok, r.errore);
  assert.deepEqual([n.x, n.y, CO.ha(n, 'prono')], [6, 4, true]);
  assert.deepEqual([s.turno.azione, s.turno.bonus, g.poteri.spallata], [true, false, 1]);
  assert.ok(r.eventi.some((e) => e.spinto), 'la mappa sa da dove a dove');
  // chi resiste resta dov'è; col muro alle spalle cade ma non si sposta
  const h = eroe('goliath'), m2 = nemico(5, 4), t = scontro([h, m2]);
  assert.ok(CB.azione(t, { tipo: 'potere', id: 'spallata', bersaglio: 'm1' }, { rng: () => 0.99 }).ok);
  assert.deepEqual([m2.x, CO.ha(m2, 'prono')], [5, false]);
  const k = eroe('goliath', 10, 4), m3 = nemico(11, 4), u = scontro([k, m3]);
  assert.ok(CB.azione(u, { tipo: 'potere', id: 'spallata', bersaglio: 'm1' }, { rng: () => 0 }).ok);
  assert.deepEqual([m3.x, CO.ha(m3, 'prono')], [11, true]);
});

test('aasimar: il tocco rialza un compagno caduto, una volta a scontro, senza spendere l\'azione', () => {
  const a = eroe('aasimar'), b = eroe('umano', 5, 4, { id: 'b', nome: 'Bice', hp: 0, stato: 'privo_di_sensi', morte: { successi: 0, fallimenti: 1 } }), s = scontro([a, b, nemico(9, 4)]);
  assert.ok(CB.azione(s, { tipo: 'potere', id: 'tocco_chiaro', bersaglio: 'b' }, { rng: () => 0.5 }).ok);
  assert.deepEqual([b.hp, b.stato, s.turno.azione, s.turno.bonus], [6, 'attivo', true, false]);
  s.turno.bonus = true;
  assert.equal(CB.azione(s, { tipo: 'potere', id: 'tocco_chiaro', bersaglio: 'b' }, { rng: () => 0.5 }).errore, 'potere_finito');
  const lontano = eroe('umano', 7, 4, { id: 'b', hp: 3 }), t = scontro([eroe('aasimar'), lontano, nemico(9, 4)]);
  assert.ok(!CB.azione(t, { tipo: 'potere', id: 'tocco_chiaro', bersaglio: 'b' }, { rng: () => 0.5 }).ok, 'solo chi è accanto');
});

test('duergar: si fa grande fino alla fine dello scontro, e la paura lo prende meno', () => {
  const d = eroe('duergar'), n = nemico(5, 4), s = scontro([d, n]);
  assert.equal(CO.tiroSalvezza(d, 'SAG', 5, { rng: () => 0.6, contro: 'spaventato' }).dadi.length, 2);
  const colpo = () => { const prima = n.hp; s.turno.azione = true; s.turno.attacchiRimasti = 0; CB.azione(s, { tipo: 'attacca', bersaglio: 'm1' }, { rng: () => 0.9 }); return prima - n.hp; };
  const senza = colpo();
  assert.ok(CB.azione(s, { tipo: 'potere', id: 'farsi_grande' }).ok);
  assert.equal(colpo() - senza, 4);
  assert.ok(DEMO.condizioniDi ? DEMO.condizioniDi(d).includes('cresciuto') : CO.ha(d, 'cresciuto'));
  s.turno.bonus = true;
  assert.ok(!CB.azione(s, { tipo: 'potere', id: 'farsi_grande' }).ok, 'una volta sola');
});

test('ogni razza ha qualcosa che si usa al tavolo, e il testo del potere dice le stesse cose della scheda', () => {
  for (const r of ['goliath', 'aasimar', 'duergar', 'goblin', 'hobgoblin', 'changeling', 'ferrato', 'bugbear', 'lucertola', 'coboldo', 'kenku', 'tabaxi']) {
    assert.equal(RZ.poteri(r).length, 1, r);
    const t = D5.RAZZE[r].tratti.find((x) => x.id === RZ.poteri(r)[0].id);
    assert.ok(t && t.nome === RZ.poteri(r)[0].nome, r);
  }
});

test('goblin: sguscia via senza farsi colpire quante volte vuole; il primo colpo a segno fa più male, una volta sola', () => {
  const g = eroe('goblin'), n = nemico(5, 4), s = scontro([g, n]);
  assert.equal(g.taglia, 'piccola');
  assert.ok(CB.azione(s, { tipo: 'potere', id: 'sgusciare' }).ok);
  assert.deepEqual([s.turno.disimpegno, s.turno.azione, s.turno.bonus], [true, true, false]);
  assert.ok(CB.azione(s, { tipo: 'muovi', x: 2, y: 4 }, { rng: () => 0.9 }).eventi.every((e) => e.tipo !== 'opportunita'));
  const h = eroe('goblin'), m = nemico(5, 4), t = scontro([h, m]);
  const colpo = () => { const prima = m.hp; t.turno.azione = true; t.turno.attacchiRimasti = 0; CB.azione(t, { tipo: 'attacca', bersaglio: 'm1' }, { rng: () => 0.9 }); return prima - m.hp; };
  const primo = colpo();
  assert.equal(primo - colpo(), 6);
});

test('hobgoblin: al suo ordine colpisce chi ha il nemico a portata; senza nessuno non si spende niente', () => {
  const h = eroe('hobgoblin', 1, 1), b = eroe('umano', 6, 4, { id: 'b', nome: 'Bice' }), n = nemico(5, 4), s = scontro([h, b, n]);
  b.reazione = true;
  const r = CB.azione(s, { tipo: 'potere', id: 'ordine_secco', bersaglio: 'm1' }, { rng: () => 0.9 });
  assert.ok(r.ok, r.errore);
  assert.ok(n.hp < 200 && r.eventi.some((e) => e.tipo === 'attacco' && e.da === 'b' && e.a === 'm1'));
  assert.deepEqual([b.reazione, h.poteri.ordine_secco, s.turno.azione, s.turno.bonus], [false, 1, true, false]);
  const k = eroe('hobgoblin', 1, 1), lontano = eroe('umano', 1, 2, { id: 'b' }), t = scontro([k, lontano, nemico(5, 4)]);
  assert.equal(CB.azione(t, { tipo: 'potere', id: 'ordine_secco', bersaglio: 'm1' }, { rng: () => 0.9 }).errore, 'nessuno_a_portata');
  assert.equal(t.turno.bonus, true);
});

test('hobgoblin: con un compagno accanto ha 1 di Difesa in più', () => {
  const h = eroe('hobgoblin'), b = eroe('umano', 4, 5, { id: 'b' });
  assert.deepEqual([RZ.difesa(h, [h, b]), RZ.difesa(h, [h]), RZ.difesa(b, [h, b])], [1, 0, 0]);
});

test('changeling: con la faccia rubata nessuno lo sceglie finché non attacca o finché non torna il suo turno', () => {
  const c = eroe('changeling'), b = eroe('umano', 8, 4, { id: 'b' }), n = nemico(5, 4), s = scontro([c, b, n]);
  assert.ok(['inganno', 'persuasione'].every((a) => RZ.competenze('changeling', []).includes(a)));
  assert.ok(CB.azione(s, { tipo: 'potere', id: 'faccia_rubata' }).ok);
  assert.ok(CO.ha(c, 'invisibile'));
  assert.equal(CB.azione(s, { tipo: 'potere', id: 'faccia_rubata' }).ok, false);
  const r = CB.azione(s, { tipo: 'attacca', bersaglio: 'm1' }, { rng: () => 0.5 });
  assert.equal(r.eventi.find((e) => e.tipo === 'attacco').tiro.dadi.length, 2);
  assert.ok(r.eventi.some((e) => e.tipo === 'rivelato' && /riconoscono/.test(e.testo)));
  assert.equal(CO.ha(c, 'invisibile'), false);
  const d = eroe('changeling'), t = scontro([d, nemico(5, 4)]);
  CB.azione(t, { tipo: 'potere', id: 'faccia_rubata' });
  CB.azione(t, { tipo: 'fine' }, { rng: () => 0.5 });
  const ev = IA.giocaTurno(t, { rng: () => 0.5 });
  assert.ok(!(ev.eventi || ev).some((e) => e.tipo === 'attacco' && e.a === 'a'), 'nessuno lo attacca');
  assert.equal(CB.attivo(t).id, 'a');
  assert.equal(CO.ha(d, 'invisibile'), false);
});

test('ferrato: 1 di Difesa in più e metà danni dal veleno; serrato incassa metà dai colpi ma non si muove', () => {
  const f = eroe('ferrato', 4, 4, { hp: 50, hpMax: 50 }), n = nemico(5, 4), s = scontro([f, n]);
  assert.equal(R5.calcolaCA(scheda('ferrato')), R5.calcolaCA(scheda('umano')) + 1);
  assert.equal(DN.applicaDanno(f, 10, 'veleno').inflitti, 5);
  assert.ok(CB.azione(s, { tipo: 'potere', id: 'serrarsi' }).ok);
  assert.deepEqual([DN.applicaDanno(f, 10, 'tagliente').inflitti, DN.applicaDanno(f, 10, 'fuoco').inflitti], [5, 10]);
  assert.equal(CB.azione(s, { tipo: 'muovi', x: 3, y: 4 }).errore, 'velocita_zero');
  CB.azione(s, { tipo: 'fine' }, { rng: () => 0.01 });
  IA.giocaTurno(s, { rng: () => 0.01 });
  assert.equal(CO.ha(f, 'serrato'), false);
});

test('bugbear: colpisce a 2 caselle con ogni arma da mischia, e tira a sé un nemico lontano', () => {
  const b = eroe('bugbear'), n = nemico(6, 4), s = scontro([b, n]);
  assert.ok(b.attacchi.filter((a) => a.tipo === 'mischia').every((a) => a.portata >= 2));
  assert.ok(CB.azione(s, { tipo: 'attacca', bersaglio: 'm1' }, { rng: () => 0.9 }).ok);
  const c = eroe('bugbear'), m = nemico(7, 4), t = scontro([c, m]);
  const r = CB.azione(t, { tipo: 'potere', id: 'tirare_a_se', bersaglio: 'm1' }, { rng: () => 0 });
  assert.ok(r.ok, r.errore);
  assert.deepEqual([m.x, m.y, t.turno.azione, c.poteri.tirare_a_se], [5, 4, true, 1]);
  assert.ok(r.eventi.some((e) => e.tipo === 'spingi' && e.spinto.via.length === 2));
  const d = eroe('bugbear'), u = scontro([d, nemico(7, 4)]);
  CB.azione(u, { tipo: 'potere', id: 'tirare_a_se', bersaglio: 'm1' }, { rng: () => 0.99 });
  assert.equal(u.creature.m1.x, 7, 'chi resiste non si muove');
});

test('uomo lucertola: scaglie al posto dell\'armatura, e un morso che ridà fiato', () => {
  const nudo = (r) => R5.calcolaCA({ ...scheda(r), armatura: null, scudo: false });
  assert.equal(nudo('lucertola'), 13 + R5.mod(scheda('lucertola').stats.DES));
  const l = eroe('lucertola'), n = nemico(5, 4), s = scontro([l, n]);
  const r = CB.azione(s, { tipo: 'potere', id: 'morso', bersaglio: 'm1' }, { rng: () => 0.9 });
  assert.ok(r.ok, r.errore);
  assert.ok(n.hp < 200 && l.hpTemp > 0);
  assert.deepEqual([s.turno.azione, s.turno.bonus], [true, false]);
  const k = eroe('lucertola'), t = scontro([k, nemico(5, 4)]);
  CB.azione(t, { tipo: 'potere', id: 'morso', bersaglio: 'm1' }, { rng: () => 0.01 });
  assert.equal(k.hpTemp || 0, 0, 'a vuoto non ridà niente');
});

test('coboldo: +1 per colpire in branco, e un urlo che scopre i nemici vicini per un giro', () => {
  const c = eroe('coboldo'), b = eroe('umano', 6, 4, { id: 'b' }), n = nemico(5, 4), z = nemico(10, 4, 'm2'), s = scontro([c, b, n, z]);
  assert.equal(c.taglia, 'piccola');
  assert.deepEqual([RZ.colpire(c, n, [c, b, n]), RZ.colpire(c, n, [c, n]), RZ.colpire(b, n, [c, b, n])], [1, 0, 0]);
  const senza = DN.tiraAttacco(c, n, c.attacchi[0], { rng: () => 0.5 }).tot, con = DN.tiraAttacco(c, n, c.attacchi[0], { rng: () => 0.5, creature: [c, b, n] }).tot;
  assert.equal(con, senza + 1);
  assert.ok(CB.azione(s, { tipo: 'potere', id: 'urlo_del_branco' }).ok);
  assert.deepEqual([CO.ha(n, 'frastornato'), CO.ha(z, 'frastornato')], [true, false]);
  const r = CB.azione(s, { tipo: 'attacca', bersaglio: 'm1' }, { rng: () => 0.5 });
  assert.equal(r.eventi.find((e) => e.tipo === 'attacco').tiro.dadi.length, 2);
  const t = scontro([eroe('coboldo'), nemico(9, 4)]);
  assert.equal(CB.azione(t, { tipo: 'potere', id: 'urlo_del_branco' }).errore, 'nessuno_vicino');
});

test('kenku: la voce rubata fa attaccare male un nemico fino al suo prossimo turno', () => {
  const k = eroe('kenku'), n = nemico(7, 4), s = scontro([k, n]);
  assert.ok(['furtivita', 'inganno'].every((a) => RZ.competenze('kenku', 'guerriero', []).includes(a)));
  assert.ok(CB.azione(s, { tipo: 'potere', id: 'voce_rubata', bersaglio: 'm1' }, { rng: () => 0 }).ok);
  assert.ok(CO.ha(n, 'ingannato'));
  assert.equal(DN.fontiVantaggio(n, k, n.attacchi[0], {}).svantaggio, true);
  CB.azione(s, { tipo: 'fine' }, { rng: () => 0.5 });
  IA.giocaTurno(s, { rng: () => 0.5 });
  assert.equal(CO.ha(n, 'ingannato'), false);
  const m = nemico(7, 4), t = scontro([eroe('kenku'), m]);
  CB.azione(t, { tipo: 'potere', id: 'voce_rubata', bersaglio: 'm1' }, { rng: () => 0.99 });
  assert.equal(CO.ha(m, 'ingannato'), false);
});

test('tabaxi: salta accanto al nemico con un dado in più, e si rialza gratis', () => {
  const c = eroe('tabaxi'), n = nemico(8, 4), s = scontro([c, n]), passi = s.turno.movimento;
  const r = CB.azione(s, { tipo: 'potere', id: 'agguato', bersaglio: 'm1' }, { rng: () => 0.5 });
  assert.ok(r.ok, r.errore);
  assert.equal(G.distanza(c, n), 1);
  assert.deepEqual([s.turno.movimento, s.turno.azione, c.poteri.agguato], [passi, true, 1]);
  const a = CB.azione(s, { tipo: 'attacca', bersaglio: 'm1' }, { rng: () => 0.5 });
  assert.equal(a.eventi.find((e) => e.tipo === 'attacco').tiro.dadi.length, 2);
  CO.aggiungi(c, 'prono'); s.turno.movimento = 0;
  assert.ok(CB.azione(s, { tipo: 'rialzati' }).ok);
  assert.equal(CO.ha(c, 'prono'), false);
  const p = eroe('tabaxi'), t = scontro([p, nemico(7, 4)]);
  CO.aggiungi(p, 'afferrato', { fonte: 'x' });
  assert.equal(CB.azione(t, { tipo: 'potere', id: 'agguato', bersaglio: 'm1' }).errore, 'velocita_zero');
});
