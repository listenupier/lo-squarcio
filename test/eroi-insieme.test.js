// Eroi vicini nell'ordine giocano insieme (scelta di Pietro, 23 dicembre): solo da cinque giocatori in su
const test = require('node:test');
const assert = require('node:assert/strict');
globalThis.SQ_DATA = require('../js/data.js');
const SQ = require('../js/rules.js');
const R5 = require('../js/dnd5e/rules5e.js');
const D5 = require('../js/dnd5e/data5e.js');
const CB = require('../js/dnd5e/combat5e.js');
const L5 = require('../js/scontro5e-live.js');

const ARC = D5.ARCHETIPI.map((a) => a.id);
function scontro(n, seed = 3) {
  const S = SQ.nuovaCampagna('Prova');
  for (let i = 0; i < n; i++) SQ.applica(S, { type: 'unisci', pg: Object.assign(R5.creaDaArchetipo(ARC[i % ARC.length], { id: 'p' + i, owner: 'd' + i, nome: 'Eroe ' + i }), { v5e: true, genere: 'm', gilda: 'cavatore', lumite: 20, zaino: [] }) }, { dev: 'd' + i });
  L5.avvia(S, [[require('../js/dnd5e/nemici-v2.js').comuni(0)[0].id]], 'evento', { seed });
  return S;
}
// ordine scelto a mano: tre eroi di fila, un nemico, il resto
function conGruppo(n = 5) {
  const S = scontro(n), s = S.combat5e.scontro, nem = Object.values(s.creature).filter((c) => c.lato !== 'pg').map((c) => c.id);
  s.ordine = ['p0', 'p1', 'p2', nem[0], 'p3', 'p4', ...nem.slice(1)];
  s.ordine.forEach((id, i) => { s.creature[id].iniziativa = 30 - i; });
  s.idx = 0; s.round = 1; s.sospesi = null; s.turno = { movimento: 6, azione: true, bonus: true, attacchiRimasti: 0, disimpegno: false, leggeraUsata: null };
  for (const c of Object.values(s.creature)) if (c.lato === 'pg') { c.hp = c.hpMax = 200; c.condizioni = []; c.stato = 'attivo'; delete c.follia; }
  return S;
}
const fai = (S, i, tipo) => L5.applica(S, { k: 'bottone', tipo }, { dev: 'd' + i });

test('fino a quattro giocatori si gioca uno alla volta, da cinque insieme', () => {
  assert.equal(scontro(4).combat5e.scontro.insieme, false);
  assert.equal(scontro(5).combat5e.scontro.insieme, true);
});

test('tre eroi di fila agiscono in qualunque ordine, chi viene dopo il nemico no', () => {
  const S = conGruppo(), s = S.combat5e.scontro;
  assert.deepEqual(CB.blocco(s), ['p0', 'p1', 'p2']);
  for (const i of [0, 1, 2]) assert.equal(L5.vista(S, 'd' + i).tuoTurno, true);
  assert.equal(L5.vista(S, 'd1').turnoId, 'p1');
  assert.equal(L5.vista(S, 'd3').tuoTurno, false);
  assert.equal(fai(S, 3, 'schivata'), 'Non è il tuo turno');
  assert.equal(fai(S, 2, 'schivata'), null);
  assert.equal(s.creature.p2.schivata, true);
  assert.equal(L5.vista(S, 'd0').risorse.azione, true, 'l\'azione degli altri non è spesa');
  assert.equal(L5.vista(S, 'd2').risorse.azione, false);
});

test('il turno lasciato a metà si riprende com\'era e nessuno agisce due volte', () => {
  const S = conGruppo(), s = S.combat5e.scontro;
  fai(S, 0, 'scatto');
  const passi = L5.vista(S, 'd0').risorse.movimento;
  fai(S, 1, 'schivata');
  fai(S, 1, 'fine');
  assert.equal(L5.vista(S, 'd1').tuoTurno, false);
  assert.equal(fai(S, 1, 'schivata'), 'Non è il tuo turno');
  assert.deepEqual(L5.vista(S, 'd0').risorse.movimento, passi);
  assert.equal(L5.vista(S, 'd0').risorse.azione, false);
  const k = S.combat5e.turnoK;
  fai(S, 0, 'fine');
  assert.equal(S.combat5e.turnoK, k, 'manca ancora p2: stesso turno');
  assert.equal(s.round, 1);
  fai(S, 2, 'fine');
  assert.notEqual(S.combat5e.turnoK, k);
});

test('chi guarda i comandi non cambia lo scontro', () => {
  const S = conGruppo(), prima = JSON.stringify(S);
  for (let i = 0; i < 5; i++) L5.vista(S, 'd' + i);
  assert.equal(JSON.stringify(S), prima);
});

test('tempo scaduto: tutto il gruppo si difende e passa', () => {
  const S = conGruppo(), st = S.combat5e, s = st.scontro;
  L5.tick(S, 1000);
  assert.equal(st.turnoN, 3);
  assert.equal(L5.tick(S, 1000 + 99000), 'nulla', '60 secondi più 20 per ogni compagno');
  L5.tick(S, 1000 + 101000);
  for (const id of ['p0', 'p1', 'p2']) assert.equal(s.creature[id].schivata, true);
  assert.ok(!CB.blocco(s).includes('p0'));
});

test('partite a caso con mosse mescolate: ogni eroe al massimo un turno per giro, sempre fino alla fine', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const S = scontro(5 + seed % 4, seed);
    let s = S.combat5e.scontro;
    let x = seed * 7919; const caso = (n) => { x = (x * 16807) % 2147483647; return x % n; };
    const finiti = new Set();
    let passi = 0;
    while (!s.finito && ++passi < 4000) {
      const b = CB.blocco(s), id = b[caso(b.length)], dev = S.pgs[id].owner, v = L5.vista(S, dev), giro = s.round;
      assert.ok(v.tuoTurno && v.turnoId === id);
      assert.ok(!finiti.has(giro + id), 'due turni nello stesso giro');
      const c = v.celleAttacco[0] || v.celleMovimento[caso(v.celleMovimento.length || 1)];
      if (c && caso(4)) { L5.applica(S, { k: 'tocca', x: c.x, y: c.y }, { dev }); if (!s.finito) L5.applica(S, { k: 'tocca', x: c.x, y: c.y }, { dev }); } else { finiti.add(giro + id); L5.applica(S, { k: 'bottone', tipo: 'fine' }, { dev }); }
      // salvato e ripreso a metà: il gruppo riparte da dov'era
      if (passi % 50 === 0) { S.combat5e = JSON.parse(JSON.stringify(S.combat5e)); L5.pronto(S); s = S.combat5e.scontro; }
    }
    assert.ok(passi < 4000);
  }
});
