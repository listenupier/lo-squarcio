// Cambiare classe al campo: una o due classi, senza guadagnarci e senza perdere niente per sempre
const test = require('node:test');
const assert = require('node:assert/strict');
globalThis.SQ_DATA = globalThis.SQ_DATA || require('../js/data.js');
const SQ = require('../js/rules.js');
const D5 = require('../js/dnd5e/data5e.js');
const R5 = require('../js/dnd5e/rules5e.js');
const CL = require('../js/dnd5e/classi5e.js');
const PR = require('../js/dnd5e/progressione5e.js');
const MK = require('../js/dnd5e/mercato5e.js');
const PV = require('../js/dnd5e/privilegi5e.js');
const L5 = require('../js/scontro5e-live.js');
const { comuni } = require('../js/dnd5e/nemici-v2.js');
const K = Object.keys(D5.CLASSI);

const eroe = (classe, livello, extra = {}) => { const d = D5.DOTAZIONE[classe]; const p = Object.assign(R5.creaPg({ id: 'a', owner: 'd', nome: 'Eroe', razza: 'umano', classe, livello, stats: d.stats, competenze: d.abilita, armi: d.armi, armatura: d.armatura, scudo: d.scudo, incantesimi: d.incantesimi }), { v5e: true, genere: 'm', gilda: 'cavatore', lumite: 100, zaino: [] }, extra); p.hpMax = p.hp = R5.hpMax(p); p.ca = R5.calcolaCA(p); return p; };
const tavolo = (p, fase = 'citta') => { const S = SQ.nuovaCampagna('Prova'); assert.equal(SQ.applica(S, { type: 'unisci', pg: p }, { dev: 'd' }), null); S.fase = fase; return { S, p: S.pgs.a, fai: (z) => SQ.applica(S, { pid: 'a', ...z }, { dev: 'd' }) }; };
const somma = (s) => Object.values(s).reduce((a, b) => a + b);

test('ogni coppia di classi parte con caratteristiche che bastano a tutte e due, e la somma non cambia', () => {
  for (const a of K) for (const b of [null, ...K]) {
    if (a === b) continue;
    const s = CL.caratteristiche(a, b);
    assert.equal(somma(s), D5.SOMMA_PARTENZA, a + b);
    if (b) assert.ok(PR.puoMulticlasse({ stats: s, classe: a }, b).ok, `${a} ${b} ${JSON.stringify(s)}`);
    assert.ok(Math.max(...Object.values(s)) <= 17 && Math.min(...Object.values(s)) >= 7, `${a} ${b} ${JSON.stringify(s)}`);
    if (!b) assert.deepEqual(s, D5.DOTAZIONE[a].stats);
  }
});

test('da Guerriero a Mago: cambia il mestiere, resta la persona, i punti tornano tutti', () => {
  const { p, fai } = tavolo(eroe('guerriero', 5, { potenz: { ascia_battaglia: 2 } }));
  assert.equal(fai({ type: 'punto5e', stat: 'FOR' }), null); assert.equal(fai({ type: 'nodo', nodo: 'spazzata' }), null); assert.equal(fai({ type: 'strada', strada: 'boia' }), null);
  assert.equal(fai({ type: 'classi', prima: 'mago' }), null);
  assert.equal(p.classe, 'mago'); assert.equal(p.livello, 5); assert.equal(p.nome, 'Eroe'); assert.equal(p.lumite, 100);
  assert.deepEqual(p.stats, D5.DOTAZIONE.mago.stats); assert.equal(p.nodi, undefined); assert.equal(p.strada, undefined);
  assert.equal(SQ.puntiPendenti(p), 7); assert.ok(p.incantesimi.includes('dardo_fuoco')); assert.equal(SQ.magiePendenti(p), 4);
  assert.ok(p.armi.includes('bastone')); assert.equal(p.armatura, null); assert.equal(p.scudo, false);
  assert.deepEqual(p.deposito, { armi: ['ascia_battaglia'], armatura: 'cotta_maglia', scudo: true });
  assert.equal(p.hpMax, R5.hpMax(p)); assert.equal(p.ca, R5.calcolaCA(p));
});

test('tornando indietro si riprendono armi, armatura e scudo, e la scheda regge il cambio di telefono', () => {
  const { p, fai } = tavolo(eroe('guerriero', 5, { potenz: { ascia_battaglia: 2 } }));
  const comp = [...p.competenze].sort();
  assert.equal(fai({ type: 'classi', prima: 'mago' }), null);
  const q = tavolo(JSON.parse(JSON.stringify(p)));
  assert.deepEqual(q.p.deposito, p.deposito); assert.deepEqual(q.p.stats, p.stats);
  assert.equal(q.fai({ type: 'classi', prima: 'guerriero' }), null);
  assert.ok(q.p.armi.includes('ascia_battaglia')); assert.equal(q.p.armatura, 'cotta_maglia'); assert.equal(q.p.scudo, true); assert.equal(q.p.potenz.ascia_battaglia, 2);
  assert.deepEqual([...q.p.competenze].sort(), comp, 'avanti e indietro non regala abilità'); assert.deepEqual(q.p.incantesimi, []);
});

test('una seconda classe si aggiunge al campo dividendo i livelli, e i livelli si spostano senza toccare il resto', () => {
  const { p, fai } = tavolo(eroe('guerriero', 6));
  assert.equal(fai({ type: 'classi', prima: 'guerriero', seconda: 'mago', n: 2 }), null);
  assert.deepEqual(p.classi, { guerriero: 4, mago: 2 }); assert.ok(p.stats.INT >= 13);
  assert.ok(p.incantesimi.includes('dardo_fuoco')); assert.ok(p.armi.includes('ascia_battaglia'));
  assert.equal(fai({ type: 'punto5e', stat: 'INT' }), null); const stats = { ...p.stats }, magie = [...p.incantesimi];
  assert.equal(fai({ type: 'classi', prima: 'guerriero', seconda: 'mago', n: 3 }), null);
  assert.deepEqual(p.classi, { guerriero: 3, mago: 3 }); assert.deepEqual(p.stats, stats); assert.deepEqual(p.incantesimi, magie);
  assert.equal(fai({ type: 'classi', prima: 'guerriero' }), null); assert.equal(p.classi, undefined);
});

test('quando non si può, dice perché', () => {
  const { S, fai } = tavolo(eroe('guerriero', 3));
  assert.equal(fai({ type: 'classi', prima: 'guerriero' }), 'È già così');
  assert.equal(fai({ type: 'classi', prima: '__proto__' }), 'Classe non valida');
  assert.equal(fai({ type: 'classi', prima: 'mago', seconda: 'mago', n: 1 }), 'Scegli due classi diverse');
  assert.match(fai({ type: 'classi', prima: 'mago', seconda: 'ladro', n: 3 }), /almeno un livello/);
  S.fase = 'mappa'; assert.match(fai({ type: 'classi', prima: 'mago' }), /campo/);
  assert.match(tavolo(eroe('guerriero', 1)).fai({ type: 'classi', prima: 'guerriero', seconda: 'mago', n: 1 }), /livello 2/);
  assert.equal(SQ.applica(S, { type: 'classi', pid: 'a', prima: 'mago' }, { dev: 'altro' }), 'Non tuo');
});

test('ogni cambio dà una scheda che sa usare quello che porta, entra in uno scontro e passa il controllo', () => {
  let n = 0;
  for (const a of K) for (const b of K) for (const due of [false, true]) {
    if (a === b) continue;
    const { S, p, fai } = tavolo(eroe(a, 6, { xp: D5.XP_LIVELLI[5] })), chi = `${a} ${b} ${due}`;
    assert.equal(fai({ type: 'classi', prima: due ? a : b, seconda: due ? b : null, n: due ? 3 : 0 }), null, chi);
    assert.ok(p.armi.length && p.armi.every((x) => MK.saUsareArma(p, D5.ARMI[x])), chi);
    if (p.armatura) assert.ok(MK.saUsareArmatura(p, D5.ARMATURE[p.armatura]), chi);
    const q = tavolo(JSON.parse(JSON.stringify(p))).p;
    for (const k of ['classe', 'classi', 'stats', 'armi', 'armatura', 'scudo', 'incantesimi', 'hpMax', 'ca', 'deposito']) assert.deepEqual(q[k], p[k], `${chi} ${k}`);
    assert.equal(SQ.puntiPendenti(p), 6 + 2 * (due || !['guerriero'].includes(b) ? 1 : 2), chi);
    L5.avvia(S, [[comuni(0)[0].id]], 'evento', { seed: ++n });
    assert.ok(PV.elenco(S.combat5e.scontro, S.combat5e.scontro.creature.a).length >= 1, chi);
  }
});

test('cambiare avanti e indietro non regala punti né magie', () => {
  const { p, fai } = tavolo(eroe('mago', 7, { xp: D5.XP_LIVELLI[6] })), inizio = SQ.puntiPendenti(p), mg = SQ.magiePendenti(p);
  for (const k of ['ladro', 'chierico', 'guerriero', 'mago']) assert.equal(fai({ type: 'classi', prima: k }), null);
  assert.equal(SQ.puntiPendenti(p), inizio); assert.equal(SQ.magiePendenti(p), mg); assert.deepEqual([...p.incantesimi].sort(), [...D5.DOTAZIONE.mago.incantesimi].sort());
});

test('la pagina Classi dice come diventi prima di cambiare, e il pulsante manda proprio quel piano', () => {
  const V = require('../js/albero-v4.js'), p = eroe('guerriero', 6), foto = JSON.stringify(p);
  const base = { p, punti: 10, puoi: true, campo: true, pagina: 'classi', ruoli: {}, puntiDi: SQ.puntiPendenti };
  assert.match(V.vista(base), /Adesso sei[\s\S]*Guerriero/);
  const h = V.vista({ ...base, posto: 'seconda', piano: { prima: 'guerriero', seconda: 'mago', n: 2 } });
  assert.match(h, /Diventeresti/); assert.match(h, /Recupero arcano/); assert.match(h, /Le magie da Mago/);
  const a = JSON.parse(/class="al4-prendi" data-a="([^"]+)"/.exec(h)[1].replace(/&quot;/g, '"'));
  assert.deepEqual(a, { type: 'classi', pid: 'a', prima: 'guerriero', seconda: 'mago', n: 2 });
  assert.equal(JSON.stringify(p), foto, 'guardare non cambia la scheda');
  assert.ok(!/al4-prendi/.test(V.vista({ ...base, campo: false, piano: { prima: 'mago', seconda: null, n: 0 } })), 'fuori dal campo si guarda soltanto');
  assert.ok(!/undefined|NaN/.test(h));
});

test('l\'albero mostra ogni riga con il suo livello, per ogni classe', () => {
  const V = require('../js/albero-v4.js');
  for (const k of K) {
    const h = V.vista({ p: eroe(k, 3), punti: 3, puoi: true, campo: true, pagina: 'albero' });
    assert.deepEqual([...h.matchAll(/<div class="al4-liv"><small>livello<\/small><b>(\d+)<\/b>/g)].map((m) => +m[1]), [1, 3, 6, 3, 6, 10], k);
    assert.equal((h.match(/al4-riga aperta/g) || []).length, 3, k); assert.ok(!/undefined|NaN/.test(h), k);
  }
});

test('nessun capo finale annulla tutti i danni di una classe', () => {
  // 27 dic: Nyarlathotep era immune ai danni psichici, gli unici di Ecomante e quasi gli unici del Bardo: da soli perdevano 97 volte su 100
  const NV = require('../js/dnd5e/nemici-v2.js');
  for (const id of ['tsathoggua', 'nyarlathotep']) assert.ok(!NV.scheda(id).immunita.includes('psichico'), id);
});

test('chi cambia mestiere cambia anche abito: niente maghi in corazza', () => {
  const { VESTI } = require('../js/dnd5e/creazione5e.js');
  const p = eroe('guerriero', 3, { veste: 0 });
  assert.equal(CL.cambia(p, { prima: 'mago', seconda: null, n: 0 }), '');
  assert.equal(p.veste, VESTI.mago[0]);
  const q = eroe('ladro', 3, { veste: 1 }); // il cuoio va bene anche al guerriero: resta
  CL.cambia(q, { prima: 'guerriero', seconda: null, n: 0 });
  assert.equal(q.veste, 1);
  const r = eroe('guerriero', 3); // gli eroi pronti non hanno un abito scelto
  CL.cambia(r, { prima: 'mago', seconda: null, n: 0 });
  assert.equal(r.veste, undefined);
});
