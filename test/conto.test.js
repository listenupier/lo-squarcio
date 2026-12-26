// L'account: le partite seguono la persona. Il servizio qui è finto; le regole vere si provano con scripts/prova-conto.sh
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../js/partite.js'), C = require('../js/conto.js'), segreti = require('../js/segreti.js');

const memoria = () => { const m = new Map(); return { get: (k, f = null) => (m.has(k) ? JSON.parse(m.get(k)) : f), set: (k, v) => { m.set(k, JSON.stringify(v)); return true; }, del: (k) => m.delete(k) }; };
const nuvola = () => ({ profili: {}, partite: {}, stati: {}, rete: true });
function servizio(N, chi) {
  const via = (f) => async (...a) => { if (!N.rete) throw Object.assign(new Error('rete'), { code: 'unavailable' }); return f(...a); };
  const mia = (id) => N.partite[id] && N.partite[id].membri.includes(chi);
  return {
    avvia: async () => ({ uid: chi, nome: chi }), google: async () => ({ uid: chi, nome: chi }), esci: async () => {},
    leggiProfilo: via((u) => N.profili[u] || null), scriviProfilo: via((u, p) => { N.profili[u] = p; }),
    elenco: via(() => Object.entries(N.partite).filter(([id]) => mia(id)).map(([id, d]) => ({ id, ...structuredClone(d) }))),
    leggiScheda: via((id) => (mia(id) ? structuredClone(N.partite[id]) : null)), leggiStato: via((id) => (mia(id) ? N.stati[id] : null)),
    siedi: via((id) => { const p = N.partite[id]; if (!p) return false; if (!p.membri.includes(chi)) p.membri.push(chi); return true; }),
    scrivi: via((id, uid, s, t, nuova) => { if (nuova) { assert.ok(!N.partite[id]); N.partite[id] = { ...s, membri: [uid] }; } else { assert.ok(mia(id)); if (N.partite[id].rev > s.rev) return 'avanti'; Object.assign(N.partite[id], s); } N.stati[id] = t; return 'ok'; }),
    togli: via((id) => { const p = N.partite[id]; p.membri = p.membri.filter((x) => x !== chi); if (!p.membri.length) { delete N.partite[id]; delete N.stati[id]; } }),
  };
}
// un telefono: al riavvio rilegge la sua memoria, come la pagina ricaricata
function telefono(N, chi, dev) {
  const m = memoria(); m.set('sq_dev', dev);
  const t = { m, avvisi: [], riavvii: 0 };
  t.accendi = async () => {
    t.a = P.crea(m); let ancora = false;
    t.dev = m.get('sq_dev') || (m.set('sq_dev', dev + 'bis'), dev + 'bis');
    t.c = C.crea({ servizio: servizio(N, chi), memoria: m, archivio: t.a, segreti, dev: t.dev, pausa: 5, nuovoDev: () => 'nuovo' + chi, avvisa: (k) => t.avvisi.push(k), riavvia: () => { ancora = true; t.riavvii++; } });
    await t.c.avvia(); if (ancora) await t.accendi();
    return t;
  };
  return t;
}
const pg = (id, owner, nome, san) => ({ id, owner, nome, v5e: true, san, sanMax: 50, stato: 'ok' });
const partita = () => ({ v: 3, nome: 'Giovedì', rev: 1, membri: ['a', 'b'], pgs: { a: pg('a', 'dPietro', 'Borin', 40), b: pg('b', 'dLuca', 'Lyra', 12) }, c: { cap: 2, fase: 'scena', scena: 's', seme: 7 } });
const ospita = async (t, S, code = 'K7QX') => { t.a.salva(S, { code, ruolo: 'ospita' }); await t.c.controlla(S.idPartita, S.rev); t.c.salva(S, { code, ruolo: 'ospita' }); await t.c.invia(); };
const siede = async (t, S, code = 'K7QX') => { const x = segreti.perTelefono(S, t.dev); t.a.salva(x, { code, ruolo: 'ospite' }); t.c.salva(x, { code, ruolo: 'ospite' }); await t.c.invia(); };

test('dal telefono nuovo, con lo stesso account, si ritrova la partita e lo stesso eroe', async () => {
  const N = nuvola(), casa = await telefono(N, 'pietro', 'dPietro').accendi(), S = partita();
  await ospita(casa, S);
  const nuovo = await telefono(N, 'pietro', 'altro').accendi();
  assert.equal(nuovo.dev, 'dPietro'); assert.equal(nuovo.riavvii, 1);
  const x = nuovo.c.elenco()[0];
  assert.deepEqual([x.nome, x.mio, x.compagni, x.code], ['Giovedì', 'Borin', ['Lyra'], 'K7QX']);
  const v = await nuovo.c.apri(x.id);
  assert.equal(v.S.pgs.b.san, 12); assert.equal(v.S.sigillo, undefined);
});

test('Pietro non c\'è: Luca riapre, gioca, e Pietro al ritorno trova la copia nuova, una sola', async () => {
  const N = nuvola(), p = await telefono(N, 'pietro', 'dPietro').accendi(), l = await telefono(N, 'luca', 'dLuca').accendi(), S = partita();
  await ospita(p, S); await siede(l, S);
  assert.deepEqual(N.partite[S.idPartita].membri, ['pietro', 'luca']);
  const v = await l.c.apri(S.idPartita); assert.equal(v.S.pgs.a.san, 40);
  v.S.c.cap = 4; v.S.rev = 9; await ospita(l, v.S);
  await p.accendi();
  assert.deepEqual(p.c.elenco().map((x) => [x.id, x.cap]), [[S.idPartita, 4]]);
  assert.equal((await p.c.apri(S.idPartita)).S.c.cap, 4);
  // anche se il suo telefono riapre da solo la copia vecchia, se ne accorge prima di scrivere
  const nuova = await p.c.controlla(S.idPartita, 1); assert.equal(nuova.S.c.cap, 4); assert.equal(nuova.S.pgs.b.san, 12);
  assert.equal(N.partite[S.idPartita].cap, 4);
});

test('la copia vecchia non copre mai quella più avanti', async () => {
  const N = nuvola(), p = await telefono(N, 'pietro', 'dPietro').accendi(), S = partita();
  await ospita(p, S); N.partite[S.idPartita].rev = 50; N.partite[S.idPartita].cap = 9;
  S.rev = 3; p.c.salva(S, { ruolo: 'ospita', code: 'K7QX' }); await p.c.invia();
  assert.equal(N.partite[S.idPartita].cap, 9); assert.deepEqual(p.avvisi, ['avanti']);
});

test('chi ospita non ha l\'account: salva l\'ospite che ce l\'ha', async () => {
  const N = nuvola(), l = await telefono(N, 'luca', 'dLuca').accendi(), S = partita(); S.idPartita = P.nuovoId();
  await siede(l, S);
  assert.deepEqual(N.partite[S.idPartita].membri, ['luca']);
  assert.ok(!/"san":40/.test(N.stati[S.idPartita]));
  assert.equal((await l.c.apri(S.idPartita)).S.pgs.a.san, 40);
});

test('se salva già chi ospita, l\'ospite si siede e basta', async () => {
  const N = nuvola(), p = await telefono(N, 'pietro', 'dPietro').accendi(), l = await telefono(N, 'luca', 'dLuca').accendi(), S = partita();
  await ospita(p, S); assert.equal(S.nube, true);
  const prima = N.stati[S.idPartita]; await siede(l, S);
  assert.equal(N.stati[S.idPartita], prima); assert.equal(N.partite[S.idPartita].membri.length, 2);
});

test('partite giocate prima dell\'account: all\'accesso salgono con l\'eroe giusto', async () => {
  const N = nuvola(); N.profili.pietro = { dev: 'casa' };
  const t = telefono(N, 'pietro', 'dPietro'), S = partita(); P.crea(t.m).salva(S, { code: 'K7QX', ruolo: 'ospita' });
  await t.accendi();
  assert.equal(t.dev, 'casa'); assert.equal(t.c.elenco()[0].mio, 'Borin');
  assert.equal(JSON.parse(N.stati[S.idPartita]).pgs.a.owner, 'casa');
});

test('senza rete si gioca e si salva sul telefono; al ritorno della rete la partita sale', async () => {
  const N = nuvola(), p = await telefono(N, 'pietro', 'dPietro').accendi(), S = partita(); await ospita(p, S);
  N.rete = false; S.rev = 5; S.c.cap = 3; p.a.salva(S, { code: 'K7QX', ruolo: 'ospita' }); p.c.salva(S, { ruolo: 'ospita', code: 'K7QX' }); await p.c.invia();
  assert.equal(p.c.errore, 'rete'); assert.equal(N.partite[S.idPartita].cap, 2);
  await assert.rejects(p.c.esci(), /Senza internet/);
  N.rete = true; await p.c.sincronizza(); assert.equal(N.partite[S.idPartita].cap, 3);
});

test('uscire toglie dal telefono le partite dell\'account; chi entra dopo non prende l\'identità di prima', async () => {
  const N = nuvola(), t = telefono(N, 'pietro', 'dPietro'); await t.accendi(); await ospita(t, partita());
  await t.c.esci(); assert.equal(t.a.elenco().length, 0); assert.notEqual(t.m.get('sq_dev'), 'dPietro');
  // stesso telefono, ma l'uscita non c'è stata: entra un'altra persona
  const M = nuvola(), a = telefono(M, 'pietro', 'dPietro'); await a.accendi();
  const b = telefono(M, 'luca', 'dPietro'); b.m.set('sq_dev_di', 'pietro'); await b.accendi();
  assert.equal(b.dev, 'nuovoluca'); assert.equal(M.profili.pietro.dev, 'dPietro');
});

test('togliere una partita: sparisce per me, resta per gli altri', async () => {
  const N = nuvola(), p = await telefono(N, 'pietro', 'dPietro').accendi(), l = await telefono(N, 'luca', 'dLuca').accendi(), S = partita();
  await ospita(p, S); await siede(l, S); await p.c.sincronizza(); await p.c.togli(S.idPartita);
  assert.equal(p.c.elenco().length, 0); assert.deepEqual(N.partite[S.idPartita].membri, ['luca']);
});

test('gli errori di Firebase diventano frasi', () => {
  assert.equal(C.frase({ code: 'auth/invalid-credential' }), 'Email o password sbagliata');
  assert.match(C.frase({ code: 'auth/strano' }), /riprova/);
});
