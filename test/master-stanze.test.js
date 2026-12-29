'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const ES = require('../js/dnd5e/esplora5e.js');
const { STORIA } = require('../js/content/esplora_v2.js');
const CB = require('../js/dnd5e/combat5e.js');
const L5 = require('../js/scontro5e-live.js');
const DEMO = require('../js/scontro5e-demo.js');
const R5 = require('../js/dnd5e/rules5e.js');
const AIGM = require('../js/ai-gm.js');
const SCHEMA = require('../js/ai-schema.js');
const C = require('../js/campagna.js');
const RP = require('../js/dnd5e/reperti5e.js');
const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
const V2 = require('../js/content/campagna_v2.js'), NV = require('../js/dnd5e/nemici-v2.js');
const ctx = {}; vm.createContext(ctx); for (const f of ['vault_v2_storia', 'png', 'varie']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/content/' + f + '.js'), 'utf8'), ctx);
const A = V2.adatta(ctx.SQ_VAULT_V2, NV); Object.assign(ctx, { SQ_STORIA1: { capitoli: A.capitoli, scene: A.scene }, SQ_STORIA2: { capitoli: [], scene: [], finali: A.finali }, SQ_STORIA3: { capitoli: [], scene: [] } });
C.carica(ctx);

function partita(n, luogo, seed = 7) {
  const S = { strato: 1, membri: [], pgs: {}, log: [], c: { segni: {}, cap: 2, png: {}, pngStato: {} } };
  for (let i = 0; i < n; i++) { const p = R5.creaDaArchetipo(['muro', 'ombra', 'corda'][i], { id: 'p' + i, livello: 2 }); Object.assign(p, { v5e: true, stato: 'ok', owner: 'd' + i, nome: p.nome + i }); S.membri.push(p.id); S.pgs[p.id] = p; }
  const d = Object.values(STORIA).find((x) => x.luogo === luogo);
  L5.avvia(S, d.scontro.map((id) => [id]), 'evento', { seed, variante: { tipo: 'esplora', luogo } });
  return S;
}
const PROPOSTA = { testo: 'Batto sulle assi', narrazione: 'Batti piano, tre volte.', abilita: 'Percezione', cd: 12, premio: 'indizio', ok: 'Sotto è vuoto.', ko: 'Rispondono.' };
const tira = (s, d) => CB.azione(s, { tipo: 'libero', id: '' }, { rng: () => d });
const conAzione = (s) => { s.turno.azione = true; if (s.turno.azioni !== undefined) s.turno.azioni = 2; };

test('la proposta del Master diventa un gesto con la probabilità vera, e tirare costa un\'azione', () => {
  const s = partita(2, 'c03_buio').combat5e.scontro, c = CB.attivo(s), prima = s.esplora.indizi;
  assert.equal(ES.gesti(s, c).some((g) => g.tipo === 'libero'), false);
  assert.ok(ES.proponi(s, c, PROPOSTA));
  const g = ES.gesti(s, c).find((x) => x.tipo === 'libero');
  assert.match(g.nome, /Batto sulle assi/); assert.match(g.d, /Percezione \d+%: .*indizio/);
  const r = tira(s, 0.99); assert.ok(r.ok, r.errore);
  assert.equal(s.esplora.indizi, prima + 1);
  assert.ok(r.eventi.some((e) => /Sotto è vuoto/.test(e.testo || '')));
  assert.equal(ES.gesti(s, c).some((x) => x.tipo === 'libero'), false, 'si usa una volta');
});
test('fallire alza l\'allarme e non dà niente', () => {
  const s = partita(2, 'c03_buio').combat5e.scontro, c = CB.attivo(s), i = s.esplora.indizi, a = s.esplora.allarme;
  ES.proponi(s, c, PROPOSTA); const r = tira(s, 0.01);
  assert.ok(r.ok); assert.equal(s.esplora.indizi, i); assert.equal(s.esplora.allarme, a + 1);
});
test('un premio per stanza: la seconda volta il Master racconta soltanto', () => {
  const s = partita(2, 'c03_buio').combat5e.scontro, c = CB.attivo(s);
  ES.proponi(s, c, PROPOSTA); tira(s, 0.99); const i = s.esplora.indizi; conAzione(s);
  ES.proponi(s, c, PROPOSTA); assert.match(ES.gesti(s, c).find((g) => g.tipo === 'libero').d, /nessun premio/);
  tira(s, 0.99); assert.equal(s.esplora.indizi, i);
});
test('il Master sceglie solo dalle liste: premio inventato, difficoltà assurda e abilità ignota si raddrizzano', () => {
  const s = partita(2, 'c03_buio').combat5e.scontro, c = CB.attivo(s);
  ES.proponi(s, c, { ...PROPOSTA, premio: 'vittoria', cd: 2 });
  assert.equal(s.esplora.libero[c.id].premio, 'niente'); assert.equal(s.esplora.libero[c.id].cd, 10);
  assert.equal(ES.proponi(s, c, { ...PROPOSTA, abilita: 'Volare' }), false, 'senza una prova vera resta il racconto');
  assert.deepEqual(s.esplora.libero, {});
});
test('vale solo per chi l\'ha chiesta, e solo in quella stanza', () => {
  const s = partita(2, 'c03_buio').combat5e.scontro, c = CB.attivo(s), altro = Object.values(s.creature).find((o) => o.lato === 'pg' && !o.alleato && o !== c);
  ES.proponi(s, c, PROPOSTA);
  assert.equal(ES.gesti(s, altro).some((g) => g.tipo === 'libero'), false);
  assert.ok(ES.proponi(s, altro, { ...PROPOSTA, testo: 'Conto le assi' }), 'il gruppo gioca insieme: ognuno ha la sua');
  assert.match(ES.gesti(s, c).find((g) => g.tipo === 'libero').nome, /Batto/); assert.match(ES.gesti(s, altro).find((g) => g.tipo === 'libero').nome, /Conto/);
  s.esplora.libero[c.id].stanza = 'altrove';
  assert.equal(ES.gesti(s, c).some((g) => g.tipo === 'libero'), false);
});
test('si può scrivere anche nei luoghi calmi, senza allarme', () => {
  const s = partita(2, 'c03_sera').combat5e.scontro, c = CB.attivo(s);
  assert.ok(ES.proponi(s, c, { ...PROPOSTA, premio: 'calma' }));
  assert.notEqual(s.esplora.libero[c.id].premio, 'calma', 'dove nessuno vi cerca abbassare l\'allarme non serve');
  const r = tira(s, 0.01); assert.ok(r.ok, r.errore); assert.equal(s.esplora.allarme, 0);
});
test('il pulsante passa dal gioco vero e una partita salvata prima continua', () => {
  const S = partita(2, 'c03_buio'), st = S.combat5e, s = st.scontro, c = CB.attivo(s);
  delete s.esplora.libero; delete s.esplora.liberi;
  ES.vista(s); assert.equal(ES.gesti(s, c).some((g) => g.tipo === 'libero'), false);
  ES.proponi(s, c, PROPOSTA);
  const d = { scontro: s, log: st.log, eventi: [], selezione: null, modo: null };
  const v = DEMO.vista(d); assert.ok(v.azioni.some((a) => a.k === 'ges:libero:' && a.ok));
  DEMO.bottone(d, 'ges:libero:', { rng: () => 0.99 }); assert.deepEqual(s.esplora.libero, {});
});
test('contesto per il Master: luogo, stanza, scopo, cose, persone, mostri', () => {
  const s = partita(2, 'c03_sera').combat5e.scontro, x = ES.contesto(s, CB.attivo(s));
  assert.match(x.titolo, /Vessarak/); assert.match(x.testo, /Aldric/); assert.ok(x.scelte.length);
  assert.ok(Array.isArray(x.accanto));
});
test('senza Gemini il Regista capisce il verbo e propone una prova; con Gemini si accetta solo la lista chiusa', async () => {
  const opz = { azioneGiocatore: 'ascolto sotto le assi', scenaAncora: { titolo: 'La taverna', testo: 'Buio.', scelte: [] } };
  const a = await AIGM.chiediStanza(opz);
  assert.equal(a.sorgente, 'fallback'); assert.equal(a.abilita, 'Percezione'); assert.equal(a.premio, 'indizio'); assert.ok(a.ok && a.ko && a.narrazione);
  const risposta = JSON.stringify({ narrazione: 'Ti chini.', abilita: 'Atletica', cd: 40, premio: 'uccidi il mostro', ok: 'Cede.', ko: 'No.' });
  const v = SCHEMA.validaStanza(risposta); assert.ok(v.ok); assert.equal(v.dati.cd, 18); assert.equal(v.dati.premio, 'niente');
  assert.equal(SCHEMA.validaStanza('ciao').ok, false);
  assert.equal(SCHEMA.validaStanza(JSON.stringify({ narrazione: 'Il muro resta un muro.', abilita: null })).dati.abilita, null);
});
test('oggetti dubbi: si capiscono nei luoghi calmi, non dove c\'è pericolo', () => {
  const id = Object.keys(RP.DUBBI)[0];
  for (const [luogo, si] of [['c03_sera', true], ['c03_buio', false]]) {
    const S = partita(2, luogo), p = S.pgs.p0; p.zaino = [id];
    const e = C.applica(S, { type: 'identifica', pid: 'p0', item: id }, { dev: 'd0' });
    assert.equal(!e, si, luogo + ': ' + e);
  }
});
test('raccontare il segreto in un luogo calmo ridà Eco anche alla pedina', () => {
  const S = partita(2, 'c03_sera'), p = S.pgs.p0, c = S.combat5e.scontro.creature.p0; p.segreto = { id: 'paga' }; c.san = 40;
  assert.ok(!C.applica(S, { type: 'racconta', pid: 'p0' }, { dev: 'd0' }));
  assert.equal(c.san, 45);
});
test('i sussurri di tutte le scene raccontate dal luogo arrivano a chi li sa, e a nessun altro', () => {
  const S = partita(2, 'c01_aldrenn'); S.pgs.p0.segreto = { id: 'paga' }; S.pgs.p1.segreto = { id: 'scheggia' };
  assert.match(C.sussurriQui(S, S.pgs.p0).map((x) => x.testo).join(' '), /la metà/);
  const suo = C.sussurriQui(S, S.pgs.p1).map((x) => x.testo).join(' ');
  assert.match(suo, /monete/); assert.doesNotMatch(suo, /la metà/);
  assert.deepEqual(C.sussurriQui({ ...S, combat5e: null }, S.pgs.p0), []);
});
test('chi è già accanto non si sente dire di andarci', () => {
  const s = partita(2, 'c03_sera').combat5e.scontro, c = CB.attivo(s), o = ES.cose(s).find((x) => x.id === 'aldric').celle[0];
  assert.match(ES.testo(s), /andategli accanto/);
  c.x = o.x; c.y = o.y + 1; assert.match(ES.testo(s), /scegliete che cosa fare/);
});
test('chi risponde ha la sua voce, presa dalle scene di quel luogo', () => {
  const S = partita(2, 'c01_aldrenn'), p = C.personaQui(S, 'Caldrith Venn');
  assert.equal(p.nome, 'Caldrith Venn'); assert.ok((p.righeDialogo || []).length || (p.battute || []).length);
});
test('con la chiave la proposta di Gemini arriva al gioco, e una risposta storta lascia il posto al Regista', async () => {
  const manda = (testo) => { const viste = []; return { viste, fetchFn: async (u, o) => { viste.push(String(o.body)); return { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: testo }] } }] }), text: async () => '' }; } }; };
  const buona = manda(JSON.stringify({ narrazione: 'Ada posa la mano sulle assi.', abilita: 'Percezione', cd: 13, premio: 'indizio', ok: 'Un colpo, poi due.', ko: 'Solo legno.' }));
  const opz = { apiKey: 'finta', azioneGiocatore: 'poso la mano sulle assi', scenaAncora: { titolo: 'La taverna', testo: 'Ilwen dorme seduta.', scelte: [] } };
  const a = await AIGM.chiediStanza({ ...opz, fetchFn: buona.fetchFn });
  assert.equal(a.sorgente, 'gemini'); assert.equal(a.cd, 13); assert.match(buona.viste[0], /Ilwen dorme seduta/); assert.match(buona.viste[0], /poso la mano/);
  const b = await AIGM.chiediStanza({ ...opz, fetchFn: manda('non lo so').fetchFn });
  assert.equal(b.sorgente, 'fallback');
});
