/* Versus «La Corsa al Fondo»: regole del motore (lobby, turno, scontro, patti, Eco, vittoria, viste). */
const test = require('node:test');
const assert = require('node:assert/strict');
const K = require('../js/versus/carte-versus.js');
const R = require('../js/versus/regole-versus.js');
const B = require('../js/versus/bot-versus.js');

function tavolo(n = 3, seme = 7) {
  const S = R.nuova({ seme, host: 'd0' });
  for (let i = 0; i < n; i++) assert.equal(R.applica(S, { type: 'unisciti', nome: 'G' + i }, { dev: 'd' + i }), null);
  assert.equal(R.applica(S, { type: 'inizia' }, { dev: 'd0' }), null);
  for (let i = 0; i < n; i++) assert.equal(R.applica(S, { type: 'pronto' }, { dev: 'd' + i }), null);
  // ordine fisso per i test
  S.ordine = S.giocatori.map((g) => g.id); S.turno = { chi: 'd0', fase: 'soglia', stigmaPreso: false, n: 1 };
  // niente Leggi, debiti e scommesse: hanno le loro prove
  S.legge = null; for (const g of S.giocatori) { g.lumite = 0; g.debito = null; g.vocazione = 'predone'; }
  S.agguato = null;
  for (const g of S.giocatori) { S.scarti.soglie.push(...g.mano.filter((u) => K.carta(u).mazzo === 'soglie')); S.scarti.reliquiari.push(...g.mano.filter((u) => K.carta(u).mazzo === 'reliquiari')); g.mano = []; }
  return S;
}
const g = (S, id) => S.giocatori.find((x) => x.id === id);
const inCima = (S, mazzo, uid) => S.mazzi[mazzo].push(uid);

test('catalogo: mazzi pieni, creature dai nemici v2 con immagine, Guardiano fuori dal mazzo', () => {
  const so = K.mazzoSoglie(), re = K.mazzoReliquiari();
  assert.ok(so.length >= 100 && re.length >= 50);
  assert.equal(new Set(so).size, so.length);
  assert.ok(K.CREATURE.length >= 40);
  for (const c of K.CREATURE) { assert.ok(c.img && /^nemico_\d\d_/.test(c.img), c.id); assert.ok(c.forza > 0 && c.cd >= 10); }
  assert.ok(!so.some((u) => K.carta(u).guardiano));
  assert.ok(K.GUARDIANO.guardiano && K.GUARDIANO.img);
  for (const u of [...so, ...re]) assert.ok(K.carta(u), u);
});

test('lobby: solo l\'host inizia, servono 2 giocatori, si parte con 4+4 carte e Eco 20', () => {
  const S = R.nuova({ seme: 1, host: 'd0' });
  R.applica(S, { type: 'unisciti', nome: 'Ada' }, { dev: 'd0' });
  assert.match(R.applica(S, { type: 'inizia' }, { dev: 'd0' }), /almeno 2/);
  R.applica(S, { type: 'unisciti', nome: 'Bo' }, { dev: 'd1' });
  assert.match(R.applica(S, { type: 'inizia' }, { dev: 'd1' }), /Solo chi ha aperto/);
  assert.equal(R.applica(S, { type: 'inizia' }, { dev: 'd0' }), null);
  for (const x of S.giocatori) { assert.equal(x.strato, 1); assert.equal(x.san, K.SAN_MAX); assert.ok(x.mano.length >= 8); }
  assert.match(R.applica(S, { type: 'unisciti', nome: 'Tardi' }, { dev: 'd9' }), /già iniziata/);
  assert.equal(R.applica(S, { type: 'unisciti', nome: 'Ada' }, { dev: 'd0' }), null, 'chi si ricollega non riceve errore');
});

test('varcare una creatura apre lo scontro e la finestra; l\'Orrore toglie Eco', () => {
  const S = tavolo();
  inCima(S, 'soglie', 'harkul#1');
  assert.equal(R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 1000 }), null);
  assert.ok(S.scontro && S.finestra);
  assert.equal(S.finestra.scade, 1000 + K.EROE_MS);
  assert.equal(g(S, 'd0').san, K.SAN_MAX - K.carta('harkul#1').orrore);
  assert.deepEqual(R.inAttesa(S), ['d0'], 'chi non ha carte giocabili passa da solo');
});

test('vittoria: si scende di strato e si pescano Reliquiari; allo strato 11 serve il Guardiano', () => {
  const S = tavolo();
  inCima(S, 'soglie', 'harkul#1');
  R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 });
  S.scontro.bonusEroe = 50;
  assert.equal(R.applica(S, { type: 'passo' }, { dev: 'd0', ora: 10 }), null);
  assert.equal(S.scontro, null); assert.ok(S.tiro.vinto);
  assert.equal(g(S, 'd0').strato, 2);
  assert.equal(g(S, 'd0').mano.length, K.carta('harkul#1').premio);
  assert.equal(S.turno.fase, 'pegno');
  // strato 11: uccidere una creatura non porta al fondo
  const T = tavolo(); g(T, 'd0').strato = 11;
  inCima(T, 'soglie', 'harkul#1'); R.applica(T, { type: 'varca' }, { dev: 'd0', ora: 0 }); T.scontro.bonusEroe = 50;
  R.applica(T, { type: 'passo' }, { dev: 'd0', ora: 1 });
  assert.equal(g(T, 'd0').strato, 11); assert.equal(T.fase, 'gioco');
});

test('il Guardiano si sfida solo dallo strato 11 e chi lo abbatte vince', () => {
  const S = tavolo();
  inCima(S, 'soglie', 'furia_del_pozzo#1'); R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 });
  assert.match(R.applica(S, { type: 'guardiano' }, { dev: 'd0', ora: 0 }), /strato 11/);
  g(S, 'd0').strato = 11;
  assert.equal(R.applica(S, { type: 'guardiano' }, { dev: 'd0', ora: 0 }), null);
  assert.ok(K.carta(S.scontro.creature[0].uid).guardiano);
  assert.match(R.applica(S, { type: 'chiedi_aiuto', a: 'd1', premio: 1 }, { dev: 'd0', ora: 0 }), /da soli/);
  S.scontro.bonusEroe = 50;
  R.applica(S, { type: 'passo' }, { dev: 'd0', ora: 1 });
  assert.equal(S.fase, 'fine'); assert.equal(S.vincitore, 'd0'); assert.equal(g(S, 'd0').strato, 12);
  assert.match(R.applica(S, { type: 'varca' }, { dev: 'd1' }), /finita/);
  assert.ok(!S.scarti.soglie.some((u) => K.carta(u).guardiano), 'il Guardiano non finisce negli scarti');
});

test('sconfitta: fuga col d20 contro la CD; se fallisce arriva la Ferita della creatura', () => {
  let visto = { salvo: 0, preso: 0 };
  for (let seme = 1; seme < 40; seme++) {
    const S = tavolo(3, seme);
    inCima(S, 'soglie', 'sodd#1'); R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 });
    S.scontro.bonusCreature = 50; const san0 = g(S, 'd0').san;
    R.applica(S, { type: 'passo' }, { dev: 'd0', ora: 1 });
    assert.equal(S.tiro.vinto, false);
    const f = S.tiro.fughe[0]; assert.equal(f.cd, K.carta('sodd#1').cd);
    if (f.ok) { visto.salvo++; assert.equal(g(S, 'd0').san, san0 - 2); }
    else { visto.preso++; assert.equal(g(S, 'd0').san, san0 - 2 - K.carta('sodd#1').ferita.n); }
  }
  assert.ok(visto.salvo > 0 && visto.preso > 0);
});

test('patto: l\'alleato somma la sua forza e prende il premio pattuito', () => {
  const S = tavolo();
  g(S, 'd1').strato = 5; g(S, 'd0').strato = 6;
  inCima(S, 'soglie', 'kordath#1'); R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 });
  const prima = R.forzaEroe(S);
  assert.equal(R.applica(S, { type: 'chiedi_aiuto', a: 'd1', premio: 1 }, { dev: 'd0', ora: 0 }), null);
  assert.ok(R.inAttesa(S).includes('d1'));
  assert.equal(R.applica(S, { type: 'rispondi_patto', si: true }, { dev: 'd1', ora: 0 }), null);
  assert.equal(R.forzaEroe(S), prima + R.forzaPropria(g(S, 'd1')));
  S.scontro.bonusEroe = 60;
  R.applica(S, { type: 'passo' }, { dev: 'd0', ora: 1 });
  R.applica(S, { type: 'passo' }, { dev: 'd1', ora: 1 });
  assert.ok(S.tiro.vinto);
  assert.equal(g(S, 'd1').mano.length, 1);
  assert.equal(g(S, 'd0').mano.length, K.carta('kordath#1').premio - 1);
});

test('Voltafaccia: l\'alleato passa con le creature, riceve lo Stigma Spergiuro e incassa se l\'eroe perde', () => {
  const S = tavolo();
  inCima(S, 'soglie', 'harkul#1'); R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 });
  R.applica(S, { type: 'chiedi_aiuto', a: 'd1', premio: 2 }, { dev: 'd0', ora: 0 });
  R.applica(S, { type: 'rispondi_patto', si: true }, { dev: 'd1', ora: 0 });
  g(S, 'd1').mano.push('voltafaccia#1');
  assert.equal(R.applica(S, { type: 'gioca', uid: 'voltafaccia#1' }, { dev: 'd1', ora: 5 }), null);
  assert.equal(S.scontro.traditore, 'd1'); assert.ok(g(S, 'd1').stigmi.includes('spergiuro'));
  S.scontro.bonusCreature = 50;
  R.applica(S, { type: 'passo' }, { dev: 'd0', ora: 6 }); R.applica(S, { type: 'passo' }, { dev: 'd1', ora: 6 });
  assert.equal(S.tiro.vinto, false);
  assert.equal(g(S, 'd1').mano.length, 2);
  assert.equal(S.tiro.fughe.length, 1, 'il traditore non fugge');
});

test('finestra: il dado aspetta «Combatti»; poi 12 secondi per gli altri, e ogni carta ridà la parola all\'eroe', () => {
  const S = tavolo();
  g(S, 'd2').mano.push('furia_del_pozzo#1');
  inCima(S, 'soglie', 'harkul#1'); R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 });
  assert.deepEqual(R.inAttesa(S).sort(), ['d0', 'd2']);
  assert.equal(R.applica(S, { type: 'tick' }, { ora: 20000 }), 'nulla', 'dopo 20 secondi chi combatte sta ancora scegliendo');
  assert.equal(R.applica(S, { type: 'passo' }, { dev: 'd0', ora: 21000 }), null);
  assert.ok(S.scontro, 'd2 può ancora intervenire');
  assert.equal(S.finestra.scade, 21000 + K.FINESTRA_MS);
  assert.equal(R.applica(S, { type: 'gioca', uid: 'furia_del_pozzo#1', i: 0 }, { dev: 'd2', ora: 23000 }), null);
  assert.equal(S.scontro.creature[0].bonus, 5);
  assert.deepEqual(S.finestra.passati, [], 'tutti possono rispondere di nuovo');
  assert.equal(S.finestra.scade, 23000 + K.RISPOSTA_MS);
  assert.equal(R.applica(S, { type: 'tick' }, { ora: 40000 }), 'nulla');
  assert.equal(R.applica(S, { type: 'tick' }, { ora: 23000 + K.RISPOSTA_MS }), null, 'chi non risponde combatte comunque');
  assert.equal(S.scontro, null); assert.ok(S.tiro);
});

test('finestra: una carta giocata subito non accorcia il tempo dell\'eroe', () => {
  const S = tavolo();
  g(S, 'd2').mano.push('furia_del_pozzo#1');
  inCima(S, 'soglie', 'harkul#1'); R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 });
  R.applica(S, { type: 'gioca', uid: 'furia_del_pozzo#1', i: 0 }, { dev: 'd2', ora: 2000 });
  assert.equal(S.finestra.scade, K.EROE_MS);
});

test('patto senza risposta: decade dopo 20 secondi e l\'eroe può chiedere a un altro', () => {
  const S = tavolo();
  inCima(S, 'soglie', 'harkul#1'); R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 });
  R.applica(S, { type: 'chiedi_aiuto', a: 'd1', premio: 1 }, { dev: 'd0', ora: 50000 });
  assert.equal(R.applica(S, { type: 'tick' }, { ora: 65000 }), 'nulla');
  assert.equal(R.applica(S, { type: 'tick' }, { ora: 70000 }), null);
  assert.equal(S.scontro.patto, null); assert.equal(S.tiro, null);
  assert.equal(R.applica(S, { type: 'chiedi_aiuto', a: 'd2', premio: 1 }, { dev: 'd0', ora: 75000 }), null);
});

test('creatura troppo forte: si può sfidare lo stesso e cercare aiuto', () => {
  const S = tavolo();
  inCima(S, 'soglie', 'kordath#1'); R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 });
  assert.equal(R.applica(S, { type: 'sfida', uid: 'kordath#1' }, { dev: 'd0', ora: 0 }), null);
  assert.equal(R.applica(S, { type: 'chiedi_aiuto', a: 'd1', premio: 2 }, { dev: 'd0', ora: 0 }), null);
});

test('inizio: 4 Soglie e 4 Reliquiari a caso a testa, ci si veste insieme, poi parte il primo turno', () => {
  const S = R.nuova({ seme: 5, host: 'd0' });
  for (let i = 0; i < 3; i++) R.applica(S, { type: 'unisciti', nome: 'G' + i }, { dev: 'd' + i });
  assert.equal(R.applica(S, { type: 'inizia' }, { dev: 'd0', ora: 0 }), null);
  for (const x of S.giocatori) { assert.equal(x.mano.length, 8); assert.equal(x.mano.filter((u) => K.carta(u).mazzo === 'soglie').length, 4); assert.ok(K.VOCAZIONI[x.vocazione]); }
  assert.equal(new Set(S.giocatori.map((x) => x.vocazione)).size, 3, 'vocazioni diverse');
  assert.ok(R.applica(S, { type: 'varca' }, { dev: S.turno.chi, ora: 1 }), 'non si varca prima che tutti siano pronti');
  const chi = S.giocatori.find((x) => x.mano.some((u) => K.carta(u).tipo === 'equip')), eq = chi.mano.find((u) => K.carta(u).tipo === 'equip');
  assert.equal(R.applica(S, { type: 'equipaggia', uid: eq }, { dev: chi.id, ora: 1 }), null);
  R.applica(S, { type: 'pronto' }, { dev: 'd0', ora: 2 }); R.applica(S, { type: 'pronto' }, { dev: 'd1', ora: 2 });
  assert.ok(S.prep);
  assert.equal(R.applica(S, { type: 'tick' }, { ora: K.PREP_MS }), null, 'chi dorme non ferma il tavolo');
  assert.equal(S.prep, null); S.agguato = null; assert.equal(R.applica(S, { type: 'varca' }, { dev: S.turno.chi, ora: K.PREP_MS }), null);
});

test('scambio: oggetto contro oggetto, contro lumite o in regalo; mai durante uno scontro', () => {
  const S = tavolo(), a = g(S, 'd0'), b = g(S, 'd1');
  const [x, y] = K.mazzoReliquiari().filter((u) => K.carta(u).tipo === 'equip');
  for (const m of ['mazzi', 'scarti']) S[m].reliquiari = S[m].reliquiari.filter((u) => u !== x && u !== y);
  a.mano.push(x); b.equip.push(y);
  assert.ok(R.applica(S, { type: 'offri', a: 'd1', uid: y }, { dev: 'd0', ora: 0 }), 'solo roba tua');
  assert.equal(R.applica(S, { type: 'offri', a: 'd1', uid: x, vuole: y }, { dev: 'd0', ora: 0 }), null);
  assert.ok(R.applica(S, { type: 'rispondi_scambio', si: true }, { dev: 'd2', ora: 0 }), 'risponde solo chi riceve');
  assert.equal(R.applica(S, { type: 'rispondi_scambio', si: true }, { dev: 'd1', ora: 0 }), null);
  assert.ok(a.mano.includes(y) && b.mano.includes(x) && !b.equip.includes(y));
  assert.match(R.applica(S, { type: 'offri', a: 'd1', uid: y, lumite: 200 }, { dev: 'd0', ora: 0 }), /non ha 200/);
  b.lumite = 200; R.applica(S, { type: 'offri', a: 'd1', uid: y, lumite: 200 }, { dev: 'd0', ora: 0 });
  R.applica(S, { type: 'rispondi_scambio', si: true }, { dev: 'd1', ora: 0 });
  assert.equal(a.lumite, 200); assert.equal(b.lumite, 0);
  R.applica(S, { type: 'offri', a: 'd0', uid: y }, { dev: 'd1', ora: 0 });
  assert.equal(R.applica(S, { type: 'tick' }, { ora: K.SCAMBIO_MS }), null); assert.equal(S.scambio, null);
  inCima(S, 'soglie', 'harkul#1'); R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 });
  assert.ok(R.applica(S, { type: 'offri', a: 'd0', uid: y }, { dev: 'd1', ora: 0 }));
});

test('rivincita: stesso tavolo, tutto da capo', () => {
  const { S } = B.partita(3, 4);
  assert.ok(R.applica(S, { type: 'rivincita' }, { dev: 'b1' }));
  assert.equal(R.applica(S, { type: 'rivincita' }, { dev: 'b0' }), null);
  assert.equal(S.fase, 'lobby'); assert.equal(S.giocatori.length, 3);
  assert.equal(R.applica(S, { type: 'inizia' }, { dev: 'b0', ora: 0 }), null);
  assert.ok(S.giocatori.every((x) => x.mano.length === 8 && !x.equip.length && x.strato === 1));
});

test('Sussurri: colpiscono il bersaglio; il Sigillo antico li annulla da solo', () => {
  const S = tavolo();
  inCima(S, 'soglie', 'furia_del_pozzo#1'); R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 });
  g(S, 'd0').mano.push('voce_nel_pozzo#1', 'eco_dei_morti#1');
  assert.equal(R.applica(S, { type: 'sussurro', uid: 'voce_nel_pozzo#1', a: 'd1' }, { dev: 'd0' }), null);
  assert.equal(g(S, 'd1').san, K.SAN_MAX - 6);
  g(S, 'd2').mano.push('sigillo_antico#1');
  R.applica(S, { type: 'sussurro', uid: 'eco_dei_morti#1', a: 'd2' }, { dev: 'd0' });
  assert.equal(g(S, 'd2').san, K.SAN_MAX); assert.ok(!g(S, 'd2').mano.includes('sigillo_antico#1'));
  g(S, 'd1').mano.push('eco_dei_morti#2');
  assert.match(R.applica(S, { type: 'sussurro', uid: 'eco_dei_morti#2', a: 'd0' }, { dev: 'd1' }), /Ora non puoi/, 'fuori dal tuo turno, senza finestra, no');
});

test('Eco a 0: Perduto per un giro, salta il turno, torna con 10 Eco e uno Stigma', () => {
  const S = tavolo();
  g(S, 'd1').san = 3; g(S, 'd0').mano.push('voce_nel_pozzo#1');
  inCima(S, 'soglie', 'furia_del_pozzo#1'); R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 });
  R.applica(S, { type: 'sussurro', uid: 'voce_nel_pozzo#1', a: 'd1' }, { dev: 'd0' });
  assert.equal(g(S, 'd1').perduto, true);
  assert.equal(R.applica(S, { type: 'fine' }, { dev: 'd0', ora: 0 }), null);
  assert.equal(S.turno.chi, 'd2', 'd1 salta il turno');
  assert.equal(g(S, 'd1').perduto, false); assert.equal(g(S, 'd1').san, K.SAN_RITORNO);
  assert.equal(g(S, 'd1').stigmi.length, 1);
});

test('Caldrith Venn: si vende per lumite e si compra uno strato per turno, sempre più caro, mai oltre il nono', () => {
  const S = tavolo();
  inCima(S, 'soglie', 'furia_del_pozzo#1'); R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 });
  const me = g(S, 'd0'); me.mano.push('ancora_del_martire#1', 'falce_di_corvenne#1');
  R.applica(S, { type: 'vendi', uid: 'ancora_del_martire#1' }, { dev: 'd0' });
  R.applica(S, { type: 'vendi', uid: 'falce_di_corvenne#1' }, { dev: 'd0' });
  assert.equal(me.lumite, 1400);
  assert.equal(R.applica(S, { type: 'compra_strato' }, { dev: 'd0' }), null);
  assert.equal(me.strato, 2); assert.equal(me.lumite, 400);
  me.lumite = 5000;
  assert.match(R.applica(S, { type: 'compra_strato' }, { dev: 'd0' }), /per turno/);
  S.turno.comprato = false; assert.equal(R.costoStrato(S, me), K.COSTO_STRATO + K.RINCARO);
  assert.equal(R.applica(S, { type: 'compra_strato' }, { dev: 'd0' }), null); assert.equal(me.lumite, 5000 - K.COSTO_STRATO - K.RINCARO);
  S.turno.comprato = false; me.strato = K.VENN_FONDO;
  assert.match(R.applica(S, { type: 'compra_strato' }, { dev: 'd0' }), /si conquistano/);
});

test('equipaggiamento: due mani al massimo, uno per testa e corpo, un solo oggetto ingombrante', () => {
  const S = tavolo(); const me = g(S, 'd0');
  me.mano.push('gancio_da_porto#1', 'ascia_dei_pontieri#1', 'falce_di_corvenne#1', 'elmo_da_palombaro#1', 'corazza_annerita#1', 'cappuccio_cucito#1');
  for (const u of ['gancio_da_porto#1', 'ascia_dei_pontieri#1']) assert.equal(R.applica(S, { type: 'equipaggia', uid: u }, { dev: 'd0' }), null);
  R.applica(S, { type: 'equipaggia', uid: 'falce_di_corvenne#1' }, { dev: 'd0' });
  assert.deepEqual(me.equip, ['falce_di_corvenne#1'], 'l\'arma a due mani toglie le altre');
  R.applica(S, { type: 'equipaggia', uid: 'elmo_da_palombaro#1' }, { dev: 'd0' });
  R.applica(S, { type: 'equipaggia', uid: 'corazza_annerita#1' }, { dev: 'd0' });
  assert.ok(!me.equip.includes('elmo_da_palombaro#1'), 'due ingombranti no: l\'elmo torna in mano');
  R.applica(S, { type: 'equipaggia', uid: 'cappuccio_cucito#1' }, { dev: 'd0' });
  assert.equal(me.equip.length, 3);
  assert.equal(R.forzaPropria(me), 1 + 4 + 3 + 1);
});

test('Pegno: non si chiude il turno con più di 5 carte; l\'eccesso diventa lumite', () => {
  const S = tavolo();
  inCima(S, 'soglie', 'furia_del_pozzo#1'); R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 });
  R.applica(S, { type: 'fruga' }, { dev: 'd0' });
  const me = g(S, 'd0'); me.mano.push('olio_di_balena#1', 'olio_di_balena#2', 'polvere_nera#1', 'polvere_nera#2', 'fiala_di_icore#1');
  assert.match(R.applica(S, { type: 'fine' }, { dev: 'd0' }), /lasciane 2/);
  me.vocazione = 'chirurgo';
  assert.equal(R.applica(S, { type: 'pegno', uids: ['olio_di_balena#1', 'polvere_nera#1'] }, { dev: 'd0' }), null);
  assert.equal(me.lumite, 50 + 100);
  assert.equal(R.applica(S, { type: 'fine' }, { dev: 'd0' }), null);
  assert.equal(S.turno.chi, 'd1');
});

test('vista per telefono: le mani altrui e i mazzi non si vedono mai', () => {
  const S = tavolo();
  for (const x of S.giocatori) x.mano.push('voltafaccia#' + (S.giocatori.indexOf(x) + 1));
  const V = R.vistaPer(S, 'd1', 0);
  assert.equal(V.io, 'd1');
  assert.deepEqual(V.giocatori.find((x) => x.id === 'd1').mano, ['voltafaccia#2']);
  for (const x of V.giocatori.filter((x) => x.id !== 'd1')) { assert.deepEqual(x.mano, []); assert.equal(x.nMano, 1); }
  assert.equal(typeof V.mazzi.soglie, 'number'); assert.equal(V.rngS, undefined);
  const testo = JSON.stringify(V);
  assert.ok(!testo.includes('voltafaccia#1') && !testo.includes('voltafaccia#3'));
});

test('simulazione: 4 bot finiscono sempre la partita, in tempi ragionevoli e senza vantaggio forte di posto', () => {
  const posti = [0, 0, 0, 0]; let turni = 0; const N = 120;
  for (let s = 1; s <= N; s++) { const r = B.partita(4, s); assert.ok(r.finita, 'seme ' + s); posti[r.posto]++; turni += r.turni; }
  const medi = turni / N;
  assert.ok(medi > 25 && medi < 90, 'turni medi ' + medi);
  for (const p of posti) assert.ok(p > N * 0.12, 'posti ' + posti);
});

test('allo strato 11 ogni creatura uccisa spezza un sigillo: +2 contro il Guardiano', () => {
  const S = tavolo(); g(S, 'd0').strato = 11;
  inCima(S, 'soglie', 'harkul#1'); R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 }); S.scontro.bonusEroe = 50;
  R.applica(S, { type: 'passo' }, { dev: 'd0', ora: 1 });
  assert.equal(g(S, 'd0').sigilli, 1);
  R.applica(S, { type: 'fine' }, { dev: 'd0' }); S.turno = { chi: 'd0', fase: 'scelta', n: 9 };
  R.applica(S, { type: 'guardiano' }, { dev: 'd0', ora: 2 });
  assert.equal(R.forzaEroe(S), R.forzaPropria(g(S, 'd0')) + R.sigilloDi(S));
});

test('una creatura troppo forte (6+ sopra la tua forza) non si combatte: resta in mano', () => {
  const S = tavolo();
  inCima(S, 'soglie', 'kordath#1'); assert.equal(R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 }), null);
  assert.equal(S.scontro, null); assert.ok(g(S, 'd0').mano.includes('kordath#1')); assert.equal(S.turno.fase, 'scelta');
});

test('una sola scorciatoia per turno', () => {
  const S = tavolo(); S.turno.fase = 'scelta';
  g(S, 'd0').mano.push('scorciatoia#1', 'scorciatoia#2');
  assert.equal(R.applica(S, { type: 'usa', uid: 'scorciatoia#1' }, { dev: 'd0', ora: 0 }), null);
  assert.ok(R.applica(S, { type: 'usa', uid: 'scorciatoia#2' }, { dev: 'd0', ora: 0 }));
  assert.equal(g(S, 'd0').strato, 2);
});

test('a ogni partita un Guardiano a caso, con la sua regola', () => {
  const visti = new Set();
  for (let s = 1; s <= 40; s++) { const S = tavolo(3, s); visti.add(S.guardiano); assert.ok(K.carta(S.guardiano).guardiano); }
  assert.equal(visti.size, K.GUARDIANI.length);
});

test('Tsathoggua: chi lo sfida e perde precipita di 2 strati, senza fuga', () => {
  const S = tavolo(); S.guardiano = 'g_tsathoggua'; const e = g(S, 'd0'); e.strato = 11; S.turno.fase = 'scelta';
  assert.equal(R.applica(S, { type: 'guardiano' }, { dev: 'd0', ora: 0 }), null);
  S.scontro.bonusCreature = 50; // perde di sicuro
  for (const x of S.giocatori) R.applica(S, { type: 'passo' }, { dev: x.id, ora: 1 });
  assert.equal(e.strato, 9); assert.equal(S.scontro, null);
});

test('Nyarlathotep: forza secondo i rivali, e cresce a ogni sfida fallita', () => {
  const S = tavolo(4); S.guardiano = 'g_nyarlathotep'; const e = g(S, 'd0'); e.strato = 11; S.turno.fase = 'scelta';
  assert.equal(R.extraGuardiano(S), 3);
  R.applica(S, { type: 'guardiano' }, { dev: 'd0', ora: 0 });
  assert.equal(R.forzaCreature(S), 16);
  S.scontro.bonusCreature = 50;
  for (const x of S.giocatori) R.applica(S, { type: 'passo' }, { dev: x.id, ora: 1 });
  assert.equal(R.extraGuardiano(S), 5);
});

test('Cappio reciso: l\'alleato esce dallo scontro e il patto salta', () => {
  const S = tavolo(); g(S, 'd0').strato = 6; g(S, 'd1').strato = 5;
  inCima(S, 'soglie', 'kordath#1'); R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 });
  R.applica(S, { type: 'chiedi_aiuto', a: 'd1', premio: 1 }, { dev: 'd0', ora: 0 });
  R.applica(S, { type: 'rispondi_patto', si: true }, { dev: 'd1', ora: 0 });
  assert.equal(S.scontro.alleato, 'd1');
  g(S, 'd2').mano.push('cappio_reciso#1');
  assert.equal(R.applica(S, { type: 'gioca', uid: 'cappio_reciso#1' }, { dev: 'd2', ora: 0 }), null);
  assert.equal(S.scontro.alleato, null); assert.equal(S.scontro.patto, null);
});

test('Lusinga: chi la gioca prende il posto di chi ha ricevuto il patto', () => {
  const S = tavolo(); g(S, 'd0').strato = 6;
  inCima(S, 'soglie', 'kordath#1'); R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 });
  R.applica(S, { type: 'chiedi_aiuto', a: 'd1', premio: 2 }, { dev: 'd0', ora: 0 });
  g(S, 'd2').mano.push('lusinga#1');
  assert.equal(R.applica(S, { type: 'gioca', uid: 'lusinga#1' }, { dev: 'd2', ora: 0 }), null);
  assert.equal(S.scontro.patto.a, 'd2');
  assert.equal(R.applica(S, { type: 'rispondi_patto', si: true }, { dev: 'd2', ora: 0 }), null);
  assert.equal(S.scontro.alleato, 'd2');
});

test('Mano lesta ruba una carta; Sangue per sangue dà +5 e costa 3 Eco', () => {
  const S = tavolo(); S.turno.fase = 'scelta';
  g(S, 'd0').mano.push('mano_lesta#1'); g(S, 'd1').mano.push('olio_di_balena#1');
  assert.equal(R.applica(S, { type: 'furto', uid: 'mano_lesta#1', a: 'd1' }, { dev: 'd0', ora: 0 }), null);
  assert.ok(g(S, 'd0').mano.includes('olio_di_balena#1')); assert.equal(g(S, 'd1').mano.length, 0);
  const T = tavolo(); g(T, 'd0').strato = 6; inCima(T, 'soglie', 'kordath#1'); R.applica(T, { type: 'varca' }, { dev: 'd0', ora: 0 });
  const san = g(T, 'd0').san, f = R.forzaEroe(T); g(T, 'd0').mano.push('sangue_per_sangue#1');
  assert.equal(R.applica(T, { type: 'gioca', uid: 'sangue_per_sangue#1', lato: 'eroe' }, { dev: 'd0', ora: 0 }), null);
  assert.equal(R.forzaEroe(T), f + 5); assert.equal(g(T, 'd0').san, san - 3);
});

test('bot con caratteri: tutte le partite finiscono e ogni carattere vince qualche volta', () => {
  const vinti = {};
  for (let s = 1; s <= 60; s++) { const r = B.partita(3, s); assert.ok(r.finita); const w = r.S.giocatori.find((x) => x.id === r.S.vincitore); vinti[w.carattere] = (vinti[w.carattere] || 0) + 1; }
  for (const c of B.ORDINE_CARATTERI) assert.ok(vinti[c] >= 5, c + ' vince troppo poco');
});

/* ---------- Leggi, crepe, debiti, bestie, scommesse, spettri ---------- */
test('Legge e crepe: una Legge vale da subito, ogni crepa la cambia, alla settima il fondo sale', () => {
  const S = tavolo(); S.legge = 'marea';
  g(S, 'd1').san = 1; g(S, 'd0').mano.push('eco_dei_morti#1'); S.turno.fase = 'scelta';
  R.applica(S, { type: 'sussurro', uid: 'eco_dei_morti#1', a: 'd1' }, { dev: 'd0', ora: 0 });
  assert.equal(S.crepe, 1); assert.notEqual(S.legge, 'marea'); assert.ok(K.LEGGI.some((l) => l.id === S.legge));
  assert.ok(R.applica(S, { type: 'guardiano' }, { dev: 'd0', ora: 0 }), 'allo strato 1 no');
  S.crepe = K.CREPE_MAX; S.legge = null; for (const x of S.giocatori) x.lumite = 0; // la Legge uscita a caso può aver dato lumite da scommettere
  assert.equal(R.applica(S, { type: 'guardiano' }, { dev: 'd0', ora: 0 }), null, 'il fondo è salito');
  S.scontro.bonusEroe = 60; R.applica(S, { type: 'passo' }, { dev: 'd0', ora: 1 });
  assert.equal(S.fase, 'fine'); assert.equal(S.vincitore, 'd0');
});

test('Leggi: ognuna fa quello che dice', () => {
  const S = tavolo(); g(S, 'd1').strato = 5; g(S, 'd2').strato = 5; inCima(S, 'soglie', 'harkul#1'); R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 });
  const e = R.forzaEroe(S), c = R.forzaCreature(S);
  S.legge = 'ultimi'; assert.equal(R.forzaEroe(S), e + 4);
  S.legge = 'fame'; assert.equal(R.forzaCreature(S), c + 3);
  S.legge = 'silenzio'; g(S, 'd1').mano.push('eco_dei_morti#1'); assert.equal(R.giocabili(S, 'd1').length, 0);
  S.legge = 'occhi'; assert.equal(R.vistaPer(S, 'd0', 0).giocatori[1].mano.length, 1);
  S.legge = 'corde'; assert.equal(R.vistaPer(S, 'd0', 0).giocatori[1].mano.length, 0);
  R.applica(S, { type: 'chiedi_aiuto', a: 'd1', premio: 0 }, { dev: 'd0', ora: 0 }); R.applica(S, { type: 'rispondi_patto', si: true }, { dev: 'd1', ora: 0 });
  S.scontro.bonusEroe = 60; R.applica(S, { type: 'passo' }, { dev: 'd0', ora: 1 }); R.applica(S, { type: 'passo' }, { dev: 'd1', ora: 1 });
  assert.equal(g(S, 'd1').strato, 6);
  S.legge = 'svendita'; g(S, 'd0').lumite = 600; assert.equal(R.applica(S, { type: 'compra_strato' }, { dev: 'd0', ora: 1 }), null);
});

test('debito: solo chi ce l\'ha lo vede; pagato vale uno strato, un Reliquiario e un debito nuovo', () => {
  const S = tavolo(), a = g(S, 'd0'); a.debito = { id: 'lingua', fatti: 1 }; S.turno.fase = 'scelta';
  assert.equal(R.vistaPer(S, 'd1', 0).giocatori[0].debito, undefined); assert.equal(R.vistaPer(S, 'd0', 0).giocatori[0].debito.id, 'lingua');
  a.mano.push('eco_dei_morti#1'); R.applica(S, { type: 'sussurro', uid: 'eco_dei_morti#1', a: 'd1' }, { dev: 'd0', ora: 0 });
  assert.equal(a.strato, 2); assert.equal(a.mano.length, 1); assert.notEqual(a.debito.id, 'lingua'); assert.equal(S.pagato.chi, 'd0');
});

test('bestia: la preda si incatena, dà forza, e col dado a 1 si rivolta', () => {
  const S = tavolo(), a = g(S, 'd0');
  inCima(S, 'soglie', 'harkul#1'); R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 }); S.scontro.bonusEroe = 60; R.applica(S, { type: 'passo' }, { dev: 'd0', ora: 1 });
  const f = R.forzaPropria(a); assert.equal(R.applica(S, { type: 'incatena' }, { dev: 'd0', ora: 1 }), null);
  assert.equal(R.forzaPropria(a), f + K.bonusBestia('harkul#1')); assert.ok(R.applica(S, { type: 'incatena' }, { dev: 'd0', ora: 1 }));
  let rivolta = false;
  for (let i = 0; i < 60 && !rivolta; i++) {
    S.turno = { chi: 'd0', fase: 'scelta', n: 9 + i }; a.bestia = 'harkul#1'; a.perduto = false; a.san = 20; S.scarti.soglie = S.scarti.soglie.filter((u) => u !== 'harkul#1');
    a.mano = ['sodd#1']; R.applica(S, { type: 'sfida', uid: 'sodd#1' }, { dev: 'd0', ora: 0 }); S.scontro.bonusEroe = 30; R.applica(S, { type: 'passo' }, { dev: 'd0', ora: 1 });
    if (S.tiro.dadoEroe === 1) { rivolta = true; assert.equal(a.bestia, null); assert.equal(S.tiro.bestia, 'harkul#1'); } else assert.equal(a.bestia, 'harkul#1');
  }
  assert.ok(rivolta);
});

test('scommesse: si punta su uno scontro altrui; chi indovina incassa di più se era improbabile', () => {
  const S = tavolo(); g(S, 'd1').lumite = 100; g(S, 'd2').lumite = 100;
  inCima(S, 'soglie', 'harkul#1'); R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 });
  assert.ok(R.applica(S, { type: 'scommetti', su: 'eroe' }, { dev: 'd0', ora: 0 }), 'chi combatte no');
  S.scontro.bonusEroe = 60; const bassa = R.quota(S, 'eroe'), alta = R.quota(S, 'creature'); assert.ok(alta > bassa);
  R.applica(S, { type: 'passo' }, { dev: 'd0', ora: 0 }); assert.equal(S.finestra.scade, K.SCOMMESSE_MS, 'poca attesa se resta solo da puntare');
  assert.equal(R.applica(S, { type: 'scommetti', su: 'eroe' }, { dev: 'd1', ora: 0 }), null); assert.ok(S.scontro);
  assert.equal(R.applica(S, { type: 'scommetti', su: 'creature' }, { dev: 'd2', ora: 0 }), null);
  assert.equal(S.scontro, null); assert.equal(g(S, 'd1').lumite, bassa); assert.equal(g(S, 'd2').lumite, 0);
});

test('spettro: chi è Perduto entra nella creatura, una volta per scontro', () => {
  const S = tavolo(); g(S, 'd1').perduto = true; g(S, 'd1').san = 0;
  inCima(S, 'soglie', 'harkul#1'); R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 });
  const c = R.forzaCreature(S); assert.equal(R.applica(S, { type: 'possiedi' }, { dev: 'd1', ora: 0 }), null);
  assert.equal(R.forzaCreature(S), c + 3); assert.ok(R.applica(S, { type: 'possiedi' }, { dev: 'd1', ora: 0 })); assert.ok(R.applica(S, { type: 'possiedi' }, { dev: 'd2', ora: 0 }));
});

/* ---------- 27 dic: intervenire prima della mossa, personaggio dalle carte, mostri con regole proprie, eventi ---------- */
// porta il tavolo all'inizio del turno di d1, con le carte date in mano a d0 e d2
function agguato(mani) {
  const S = tavolo(); S.turno = { chi: 'd0', fase: 'pegno', stigmaPreso: false, n: 1 };
  for (const id in mani) g(S, id).mano = mani[id].slice();
  assert.equal(R.applica(S, { type: 'fine' }, { dev: 'd0', ora: 1000 }), null); assert.equal(S.turno.chi, 'd1');
  return S;
}

test('agguato: prima della mossa gli altri hanno qualche secondo; chi non ha carte adatte non fa aspettare', () => {
  assert.equal(agguato({}).agguato, null, 'nessuno può intervenire: si gioca subito');
  assert.equal(agguato({ d1: ['ombra_lunga#1'] }).agguato, null, 'le carte di chi muove non contano');
  const S = agguato({ d0: ['furia_del_pozzo#1'], d2: ['ombra_lunga#1', 'olio_di_balena#1'] });
  assert.match(R.applica(S, { type: 'varca' }, { dev: 'd1', ora: 1100 }), /intervenire/);
  assert.deepEqual(R.vistaPer(S, 'd1', 1000).agguato.inAttesa, ['d0', 'd2']);
  assert.equal(R.vistaPer(S, 'd0', 1000).agguato.restaMs, K.AGGUATO_MS);
  assert.match(R.applica(S, { type: 'sussurro', uid: 'ombra_lunga#1', a: 'd0' }, { dev: 'd2', ora: 1200 }), /solo chi sta per muovere/);
  assert.equal(R.applica(S, { type: 'gioca', uid: 'furia_del_pozzo#1' }, { dev: 'd0', ora: 8000 }), null); assert.equal(g(S, 'd1').malus, 5);
  assert.ok(S.agguato.scade >= 13000, 'a chi resta rimangono almeno 5 secondi');
  assert.ok(R.applica(S, { type: 'gioca', uid: 'olio_di_balena#1' }, { dev: 'd1', ora: 8000 }), 'chi muove non gioca su di sé');
  assert.equal(R.applica(S, { type: 'gioca', uid: 'olio_di_balena#1', lato: 'eroe' }, { dev: 'd2', ora: 8100 }), null);
  assert.equal(g(S, 'd1').malus, 2, 'l\'aiuto si somma alla trappola'); assert.equal(S.agguato, null, 'tutti hanno agito');
  inCima(S, 'soglie', 'harkul#1'); assert.equal(R.applica(S, { type: 'varca' }, { dev: 'd1', ora: 8200 }), null);
  assert.equal(R.forzaEroe(S), R.forzaPropria(g(S, 'd1')) - 2); assert.deepEqual(S.scontro.contro, ['d0'], 'la trappola conta per il debito «rovina»');
});

test('agguato: scade da solo, si può lasciar fare, e chi impazzisce per un Sussurro perde il turno', () => {
  const S = agguato({ d0: ['furia_del_pozzo#1'] });
  assert.equal(R.applica(S, { type: 'tick' }, { ora: 5000 }), 'nulla'); assert.equal(R.applica(S, { type: 'tick' }, { ora: 1000 + K.AGGUATO_MS }), null); assert.equal(S.agguato, null);
  const T = agguato({ d0: ['furia_del_pozzo#1'] }); assert.equal(R.applica(T, { type: 'passo' }, { dev: 'd0', ora: 1500 }), null); assert.equal(T.agguato, null);
  const U = agguato({ d0: ['voce_nel_pozzo#1'] }); g(U, 'd1').san = 3;
  assert.equal(R.applica(U, { type: 'sussurro', uid: 'voce_nel_pozzo#1', a: 'd1' }, { dev: 'd0', ora: 1500 }), null);
  assert.ok(g(U, 'd1').perduto); assert.equal(U.turno.chi, 'd2'); assert.equal(U.scontro, null);
});

test('personaggio: si sceglie solo l\'aspetto; la Vocazione arriva a caso e si cambia con una carta', () => {
  const S = R.nuova({ seme: 3, host: 'd0' });
  R.applica(S, { type: 'unisciti', nome: 'Ada', aspetto: 'nano-donna-corazzato', vocazione: 'predone' }, { dev: 'd0' });
  R.applica(S, { type: 'unisciti', nome: 'Bo', aspetto: '"><img>' }, { dev: 'd1' });
  assert.equal(g(S, 'd0').aspetto, 'nano-donna-corazzato'); assert.equal(g(S, 'd0').vocazione, null, 'la Vocazione chiesta non conta');
  assert.ok(K.ASPETTI.includes(g(S, 'd1').aspetto), 'un aspetto inventato diventa uno vero');
  R.applica(S, { type: 'inizia' }, { dev: 'd0', ora: 0 }); assert.ok(K.VOCAZIONI[g(S, 'd0').vocazione]);
  const altra = Object.keys(K.VOCAZIONI).find((v) => v !== g(S, 'd0').vocazione), uid = 'voc_' + altra + '#1';
  g(S, 'd0').mano = [uid]; assert.equal(R.applica(S, { type: 'usa', uid }, { dev: 'd0', ora: 1 }), null, 'anche mentre ci si prepara');
  assert.equal(g(S, 'd0').vocazione, altra); assert.ok(!g(S, 'd0').mano.length);
});

test('mostri: tutti dipinti, con una regola propria che cambia la forza', () => {
  const nel = [...new Set(K.mazzoSoglie().map(K.idDi))].map((x) => K.CARTE[x]).filter((c) => c.tipo === 'creatura');
  assert.ok(nel.length >= 17); for (const c of nel) assert.ok(/^m_/.test(c.img) || K.DIPINTI.includes(c.img), c.id + ': niente figure a china nel mazzo');
  const S = tavolo(), a = g(S, 'd0'), sfida = (id) => { S.scontro = null; S.finestra = null; S.turno = { chi: 'd0', fase: 'scelta', n: 1 }; a.san = 20; a.mano.push(id + '#1'); assert.equal(R.applica(S, { type: 'sfida', uid: id + '#1' }, { dev: 'd0', ora: 0 }), null); return R.forzaCreature(S) - K.carta(id).forza; };
  a.equip = ['ascia_dei_pontieri#1', 'corazza_annerita#1'];
  assert.equal(sfida('strisciante'), -4, 'teme le asce'); assert.equal(sfida('bestia_da_cava'), 4, 'oggetto ingombrante'); assert.equal(sfida('carro_affamato'), 2, 'due oggetti');
  a.lumite = 500; assert.equal(sfida('orecchiuto'), 3); S.crepe = 3; assert.equal(sfida('ossario_strisciante'), 3);
  const f = R.forzaPropria(a); sfida('medusa_di_nebbia'); assert.equal(R.forzaEroe(S), f - 3, 'le armi non contano');
  a.equip = ['mazzafrusto_del_becchino#1']; sfida('annegato'); assert.equal(R.forzaEroe(S), R.forzaPropria(a) + 3, 'vale di più contro i morti');
  sfida('battaglio_vivo'); assert.match(R.applica(S, { type: 'chiedi_aiuto', a: 'd1', premio: 1 }, { dev: 'd0', ora: 0 }), /nessuno può aiutarti/);
});

test('la gemella raddoppia forza e premio; il dado limato fa almeno 4', () => {
  const S = tavolo(), a = g(S, 'd0'); a.mano = ['dado_limato#1']; g(S, 'd1').mano = ['gemella#1'];
  inCima(S, 'soglie', 'ratto_di_sentina#1'); R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 });
  assert.equal(R.applica(S, { type: 'gioca', uid: 'gemella#1' }, { dev: 'd1', ora: 0 }), null); assert.equal(R.forzaCreature(S), 4);
  assert.equal(R.applica(S, { type: 'gioca', uid: 'dado_limato#1' }, { dev: 'd0', ora: 0 }), null);
  S.scontro.bonusEroe = 50; R.applica(S, { type: 'passo' }, { dev: 'd0', ora: 0 });
  assert.ok(S.tiro.dadoEroe >= 4); assert.equal(a.strato, 3); assert.equal(a.mano.length, 2);
});

test('eventi: dietro la Soglia accadono subito a tutto il tavolo, e nessuna carta si perde', () => {
  for (const c of K.EVENTI) {
    const S = tavolo(4); g(S, 'd2').strato = 5; g(S, 'd3').lumite = 900; g(S, 'd1').mano = ['furia_del_pozzo#1'];
    S.mazzi.soglie = S.mazzi.soglie.filter((u) => u !== 'furia_del_pozzo#1' && K.idDi(u) !== c.id); S.scarti.soglie = S.scarti.soglie.filter((u) => u !== 'furia_del_pozzo#1' && K.idDi(u) !== c.id);
    inCima(S, 'soglie', c.id + '#1'); assert.equal(R.applica(S, { type: 'varca' }, { dev: 'd0', ora: 0 }), null, c.id);
    assert.ok(S.scarti.soglie.includes(c.id + '#1')); assert.equal(S.turno.fase, 'scelta');
    if (c.ev === 'frana') assert.equal(g(S, 'd2').strato, 4);
    if (c.ev === 'corda') assert.equal(g(S, 'd0').strato, 2);
    if (c.ev === 'mani') { assert.deepEqual(g(S, 'd2').mano, ['furia_del_pozzo#1']); assert.equal(g(S, 'd1').mano.length, 0); }
    if (c.ev === 'gabella') { assert.equal(g(S, 'd3').lumite, 450); assert.equal(g(S, 'd0').lumite, 150); }
    const tutte = S.giocatori.flatMap((x) => x.mano.concat(x.equip)).concat(S.mazzi.soglie, S.mazzi.reliquiari, S.scarti.soglie, S.scarti.reliquiari); assert.equal(new Set(tutte).size, tutte.length, c.id + ': carte doppie');
  }
});

test('nuovi Sussurri: disarma, dona, cambia Vocazione, dimezza, libera la bestia', () => {
  const S = tavolo(), a = g(S, 'd0'), b = g(S, 'd1'); S.turno.fase = 'scelta'; b.strato = 4; g(S, 'd2').strato = 3;
  const lancia = (id) => { a.mano = [id + '#1']; assert.equal(R.applica(S, { type: 'sussurro', uid: id + '#1', a: 'd1' }, { dev: 'd0', ora: 0 }), null, id); };
  b.equip = ['stocco_sottile#1', 'maglia_di_catena#1']; lancia('mani_di_vetro'); assert.deepEqual(b.equip, ['maglia_di_catena#1']); assert.deepEqual(b.mano, ['stocco_sottile#1']);
  lancia('tasche_bucate'); assert.deepEqual(a.mano, ['stocco_sottile#1'], 'va a chi è più indietro');
  b.vocazione = 'esule'; lancia('volto_sbagliato'); assert.notEqual(b.vocazione, 'esule');
  b.lumite = 701; lancia('sete_di_lumite'); assert.equal(b.lumite, 351);
  b.bestia = 'ratto_di_sentina#1'; lancia('catena_spezzata'); assert.equal(b.bestia, null); const san = b.san; lancia('catena_spezzata'); assert.equal(b.san, san - 4);
});

test('ogni carta del mazzo ha la sua figura su disco', () => {
  const fs = require('node:fs'), F = require('../js/versus/figure-versus.js');
  for (const id of new Set([...K.mazzoSoglie(), ...K.mazzoReliquiari()].map(K.idDi))) for (const m of F.arte(K.CARTE[id]).matchAll(/src="([^"?]+)/g)) assert.ok(fs.existsSync(require('node:path').join(__dirname, '..', m[1])), id + ': ' + m[1]);
});

test('trappole sommate: mai oltre il tetto, e nessuna partita resta bloccata', () => {
  const S = tavolo(), b = g(S, 'd1'); S.turno.fase = 'scelta';
  for (let i = 1; i <= 2; i++) for (const id of ['fiato_corto', 'ombra_lunga']) { g(S, 'd0').mano = [id + '#' + i]; R.applica(S, { type: 'sussurro', uid: id + '#' + i, a: 'd1' }, { dev: 'd0', ora: 0 }); }
  assert.equal(b.malus, K.CARICO_MAX);
  assert.ok(B.partita(3, 39 * 7919).finita, 'questa partita si bloccava');
});

test('aspetto: tutte le razze del gioco, con gli stessi nomi, un volto per ogni combinazione e nessun effetto sulle regole', () => {
  const D = require('../js/dnd5e/data5e.js'), fs = require('node:fs'), path = require('node:path');
  const mie = Object.keys(K.STIRPI), figura = (id) => (id === 'orco' ? 'mezzorco' : id);
  assert.deepEqual(mie.slice().sort(), Object.keys(D.RAZZE).map(figura).sort(), 'una razza nuova del gioco va anche qui');
  for (const id of Object.keys(D.RAZZE)) assert.deepEqual(K.STIRPI[figura(id)], [D.nomeRazza(id, 'm'), D.nomeRazza(id, 'f')]);
  assert.equal(K.ASPETTI.length, mie.length * 6);
  for (const a of K.ASPETTI) assert.ok(fs.existsSync(path.join(__dirname, '../art/volti', a + '.webp')), a);
  const partita = (asp) => { const S = R.nuova({ seme: 9, host: 'd0' }); ['d0', 'd1'].forEach((d) => R.applica(S, { type: 'unisciti', nome: d, aspetto: asp }, { dev: d })); R.applica(S, { type: 'inizia' }, { dev: 'd0', ora: 0 }); return [R.forzaDi ? R.forzaDi(S, 'd0') : 0, ...S.giocatori.map((x) => [x.mano, x.vocazione, x.strato, x.san, x.lumite])]; };
  assert.deepEqual(partita('tabaxi-donna-leggero'), partita('nano-uomo-corazzato'), 'solo aspetto');
});
