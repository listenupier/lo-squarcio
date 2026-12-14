const test = require('node:test');
const assert = require('node:assert/strict');

const AIGM = require('../js/ai-gm.js');

const okFetch = (payload) => async () => ({
  ok: true,
  json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(payload) }] } }] })
});

const rawAzione = {
  narrazione: 'La corda si tende. Il peso scende di un palmo.',
  richiesta_tiro: { chi: 'kael', tipo: 'abilita', stat: 'SAG', abilita: 'percezione', cd: 13 },
  effetti: { eco: 1, hp: -2, lumite: 0, condizione: null },
  mostro: null,
  scelte_rapide: ['Sonda la corda', 'Scendi in cordata']
};

const rawDialogo = {
  battuta: '«Uno, due, tre. Ok. Scendo io per prima.»',
  emozione: 'paura',
  intonazione: 'tesa',
  conseguenze: { relazioni: [{ pngId: 'nessa', delta: 1 }], segni: [], oggetti: [], stati: [] }
};

test('chiediAzione chiama Gemini e restituisce la risposta validata', async () => {
  let url = null;
  const res = await AIGM.chiediAzione({
    apiKey: 'k',
    stato: { strato: 2, party: [{ nome: 'Kael', hp: 18, hpMax: 24, eco: 1 }] },
    azioneGiocatore: 'Tiro la corda',
    scenaAncora: { titolo: 'Il pozzo', testo: 'La corda penzola.' },
    fetchFn: async (u) => { url = u; return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(rawAzione) }] } }] }) }; }
  });
  assert.ok(url.includes('generateContent'));
  assert.equal(res.sorgente, 'gemini');
  assert.equal(res.canale, 'azione');
  assert.equal(res.narrazione.includes('corda'), true);
  assert.equal(res.scelte_rapide.length, 2);
});

test('chiediAzione ricade sul fallback se il provider fallisce o il JSON e rotto', async () => {
  const res = await AIGM.chiediAzione({
    apiKey: 'k',
    azioneGiocatore: 'Avanzo',
    scenaAncora: { titolo: 'Il pozzo', testo: 'La corda penzola.', scelte: [{ t: 'Scendi' }] },
    fetchFn: async () => ({ ok: false, status: 500, json: async () => ({}) })
  });
  assert.equal(res.sorgente, 'fallback');
  assert.ok(res.narrazione.length > 0);
});

test('chiediDialogo restituisce la battuta del personaggio', async () => {
  const res = await AIGM.chiediDialogo({
    apiKey: 'k',
    personaggio: { id: 'nessa', nome: 'Nessa Tagliacorda', voce: 'Secca', vuole: 'Suo padre' },
    testoGiocatore: 'Scendiamo insieme?',
    fetchFn: okFetch(rawDialogo)
  });
  assert.equal(res.sorgente, 'gemini');
  assert.equal(res.canale, 'dialogo');
  assert.ok(res.battuta.includes('Scendo io'));
});

test('chiediDialogo ricade sul fallback se la risposta non ha battuta', async () => {
  const res = await AIGM.chiediDialogo({
    apiKey: 'k',
    personaggio: { id: 'nessa', nome: 'Nessa Tagliacorda' },
    testoGiocatore: 'Chi sei?',
    fetchFn: okFetch({ emozione: 'paura' })
  });
  assert.equal(res.sorgente, 'fallback');
  assert.ok(res.battuta.length > 0);
});

test('narraScena riscrive il testo ma non la meccanica', async () => {
  const res = await AIGM.narraScena({
    apiKey: 'k',
    scenaAncora: { titolo: 'Il pozzo', testo: 'La corda penzola.' },
    fetchFn: okFetch({ titolo: 'Il pozzo', testo: 'La corda penzola nera, gocciolando.' })
  });
  assert.equal(res.sorgente, 'gemini');
  assert.ok(res.testo.includes('gocciolando'));
});

test('il fallback del dialogo usa le battute del personaggio', () => {
  const fb = AIGM.fallbackDialogo({
    personaggio: { nome: 'Nessa', battute: ['Non risalite.'] },
    testoGiocatore: 'Andiamo?'
  });
  assert.equal(fb.sorgente, 'fallback');
  assert.ok(fb.battuta.includes('Non risalite'));
});

test('costruisciContesto include scena, party, PNG e memoria', () => {
  const c = AIGM.costruisciContesto({
    stato: { strato: 3, fase: 'scena', party: [{ nome: 'Kael', hp: 18, hpMax: 24 }], segni: ['ivo_amico'] },
    scenaAncora: { titolo: 'La torre', testo: 'Maren disegna alla memoria.' },
    personaggio: { nome: 'Maren la Cieca', voce: 'Parla piano', segreto: 'Ha toccato le campane' },
    memo: { scambi: [{ ruolo: 'Giocatore', testo: 'Avete toccato le campane?' }] }
  });
  assert.ok(c.includes('strato 3'));
  assert.ok(c.includes('Kael'));
  assert.ok(c.includes('La torre'));
  assert.ok(c.includes('Maren la Cieca'));
  assert.ok(c.includes('Ha toccato le campane'));
  assert.ok(c.includes('Avete toccato le campane'));
  assert.ok(c.includes('ivo_amico'));
});

test('la memoria di scena e limitata agli ultimi scambi', () => {
  const scambi = [];
  for (let i = 0; i < 30; i++) scambi.push({ ruolo: 'Giocatore', testo: 'mossa ' + i });
  const c = AIGM.costruisciContesto({
    stato: { strato: 1, party: [] },
    memo: { scambi }
  });
  assert.ok(c.includes('mossa 29'));
  assert.ok(!c.includes('mossa 5 '));
});

test('il prompt di sistema vieta le parole della bibbia e non moralizza', async () => {
  const res = await AIGM.chiediAzione({
    apiKey: 'k',
    azioneGiocatore: 'Avanti',
    fetchFn: okFetch(rawAzione)
  });
  assert.equal(res.sorgente, 'gemini');
  const poli = require('../js/ai-policy.js');
  assert.ok(poli.promptSistema().includes('Non moralizzare'));
});
