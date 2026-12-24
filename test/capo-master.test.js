// Il Master IA muove i capi: sceglie solo tra le mosse permesse, e se sbaglia o tace decide il gioco
const test = require('node:test');
const assert = require('node:assert/strict');
const AI = require('../js/ai-gm.js');
const IA = require('../js/dnd5e/ia-mostri5e.js');
const DEMO = require('../js/scontro5e-demo.js');

const finto = (testo) => async () => ({ ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: testo }] } }] }) });
const S2 = { attacco: ['a', 'b'], colpo: ['a', 'b'] };
const chiedi = (testo, scelte = S2) => AI.chiediMossa({ apiKey: 'finta', fetchFn: finto(testo), scelte, capo: { nome: 'Sarvik', vita: 80, mossa: 'x' }, recenti: [],
  eroi: scelte.attacco.map((id) => ({ id, nome: id, classe: 'Mago', vita: 90, distanza: 2, danni: 0 })) });

function scena(strato = 2, seed = 3) {
  const demo = DEMO.avvia({ strato, seed, giocatori: 4, capo: true, rng: () => 0.5 }), s = demo.scontro;
  const m = Object.values(s.creature).find(IA.comanda), eroi = Object.values(s.creature).filter((c) => c.lato === 'pg');
  for (const c of Object.values(s.creature)) if (c.lato !== 'pg' && c !== m) c.stato = 'morto';
  s.finito = null; m.annuncio = null; m.riposaColpo = false; delete m.ultimo;
  s.idx = s.ordine.indexOf(m.id); s.turno = { movimento: 30, azione: true, bonus: true, attacchiRimasti: 0 };
  for (const c of eroi) { c.hp = c.hpMax = 200; c.stato = 'attivo'; }
  return { s, m, eroi };
}

test('una risposta buona diventa un piano, una cattiva niente', async () => {
  assert.deepEqual(await chiedi('{"attacco":"b","colpo":"a","frase":"Tu, vieni qui."}'), { attacco: 'b', colpo: 'a', frase: 'Tu, vieni qui.' });
  assert.equal(await chiedi('{"attacco":"tutti","colpo":"m1","frase":"x"}'), null);
  assert.equal(await chiedi('non lo so'), null);
  assert.equal((await chiedi('{"attacco":"b","colpo":"a"}', { attacco: ['a', 'b'], colpo: [] })).colpo, null);
  assert.equal((await chiedi(`{"attacco":"b","frase":"${'parola '.repeat(30)}"}`)).frase, null, 'frase troppo lunga: si tiene la mossa, non la frase');
  assert.equal(await chiedi('{"attacco":"a"}', { attacco: ['a'], colpo: [] }), null, 'con un eroe solo non si chiede niente');
});

test('senza rete o senza chiave decide il gioco', async () => {
  const base = { scelte: S2, capo: { nome: 'x', vita: 1 }, eroi: [] };
  assert.equal(await AI.chiediMossa({ ...base, apiKey: '' }), null);
  assert.equal(await AI.chiediMossa({ ...base, apiKey: 'altra', fetchFn: async () => { throw new Error('rete'); } }), null);
});

test('il capo segue il piano, dice la frase e il piano vale un turno', () => {
  const senza = scena(), scelto = IA.scegliBersaglio(senza.s, senza.m).id;
  const { s, m, eroi } = scena(), altro = eroi.find((c) => c.id !== scelto && (m.piano = { attacco: c.id }) && IA.scegliBersaglio(s, m).id === c.id);
  assert.ok(altro, 'almeno un altro eroe è raggiungibile');
  m.piano = { attacco: altro.id, colpo: altro.id, frase: 'Ti ho visto.' };
  const ev = IA.giocaTurno(s, { rng: () => 0.6 });
  assert.ok(ev.some((e) => e.testo === `${m.nome}: «Ti ho visto.»`));
  assert.equal(m.ultimo.id, altro.id); assert.equal(m.piano, undefined); assert.equal(m.turni, 1);
});

test('chi sta per cadere e chi è stato colpito due turni di fila non si può scegliere', () => {
  const { s, m, eroi } = scena();
  eroi[0].hp = 10; m.ultimo = { id: eroi[1].id, volte: 2 };
  assert.deepEqual(IA.scelte(s, m).attacco.sort(), [eroi[2].id, eroi[3].id].sort());
  m.piano = { attacco: eroi[0].id };
  const con = IA.scegliBersaglio(s, m).id; delete m.piano; assert.equal(con, IA.scegliBersaglio(s, m).id, 'piano non valido: decide il gioco');
  for (const c of eroi) c.hp = 10; assert.equal(IA.scelte(s, m).attacco.length, 4);
});

test('il colpo forte si può puntare solo quando prende la mira', () => {
  let puntati = 0;
  for (let st = 0; st < 12; st++) {
    const { s, m, eroi } = scena(st), c = IA.scelte(s, m).colpo;
    if (!c.length) continue;
    puntati++;
    for (const e of eroi) { e.x = m.x; e.y = m.y; }
    m.piano = { colpo: eroi[3].id };
    const r = require('../js/dnd5e/combat5e.js').azione(s, { tipo: 'annuncia' }, { rng: () => 0.5 });
    assert.equal(r.ok, true, `strato ${st}`);
    if (m.annuncio.chi) assert.equal(m.annuncio.chi, eroi[3].id);
  }
  assert.ok(puntati >= 2, String(puntati));
});
