const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../js/ai-provider.js');

test('Gemini: errore HTTP lasciato leggibile in ultimoErrore', async () => {
  const fetchFn = async () => ({ ok: false, status: 404, json: async () => ({ error: { message: 'model not found' } }) });
  const r = await P.ottieni('gemini').genera({ prompt: 'x', apiKey: 'k', fetchFn });
  assert.equal(r, null);
  assert.match(P.ultimoErrore, /404.*model not found/);
});

test('Gemini: rete assente e successo azzerano o descrivono l\'errore', async () => {
  const ko = async () => { throw new Error('boom'); };
  await P.ottieni('gemini').genera({ prompt: 'x', apiKey: 'k', fetchFn: ko });
  assert.match(P.ultimoErrore, /non raggiungibile/);
  const ok = async () => ({ ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: '{"a":1}' }] } }] }) });
  const r = await P.ottieni('gemini').genera({ prompt: 'x', apiKey: 'k', fetchFn: ok });
  assert.equal(r, '{"a":1}');
  assert.equal(P.ultimoErrore, null);
});

test('Gemini: errori in parole semplici (chiave, quota, modello)', () => {
  assert.match(P.spiegaErrore(400, 'API key not valid. Please pass a valid API key.', 'm'), /^Chiave non valida/);
  assert.match(P.spiegaErrore(429, 'Resource exhausted', 'm'), /^Quota gratuita finita/);
  assert.match(P.spiegaErrore(404, 'not found', 'gemini-x'), /gemini-x.*non trovato/);
  assert.match(P.spiegaErrore(503, '', 'm'), /sovraccarico/);
});

test('UI: ogni pulsante del Master IA ha il suo caso nel gestore dei tocchi', () => {
  const ui = require('node:fs').readFileSync(require('node:path').join(__dirname, '../js/ui.js'), 'utf8');
  for (const k of ['ai-azione', 'ai-dialogo', 'ai-scena', 'ai-chiedi', 'prova_key', 'salva_key', 'cancella_key']) {
    assert.ok(ui.includes(`case '${k}'`), 'manca il caso ' + k);
  }
  assert.ok(!/\bs\.capo\(s\)/.test(ui), 'masterStato deve usare SQ.capo(s), non s.capo(s)');
});

test('Gemini: dopo «quota finita» non richiama per un minuto (risposta subito dal Regista)', async () => {
  P.azzeraPausa();
  let n = 0;
  const f429 = async () => { n++; return { ok: false, status: 429, json: async () => ({ error: { message: 'Resource exhausted' } }) }; };
  await P.ottieni('gemini').genera({ prompt: 'x', apiKey: 'k429', fetchFn: f429 });
  await P.ottieni('gemini').genera({ prompt: 'x', apiKey: 'k429', fetchFn: f429 });
  assert.equal(n, 1, 'la seconda richiesta non deve partire');
  assert.match(P.ultimoErrore, /Regista offline/);
  assert.ok(P.inPausa('k429'));
  assert.ok(!P.inPausa('altra-chiave'), 'una chiave nuova riparte subito');
  P.azzeraPausa();
});

test('Gemini: se il modello rifiuta il ragionamento corto, riprova senza', async () => {
  P.azzeraPausa();
  const corpi = [];
  const f = async (url, o) => {
    const b = JSON.parse(o.body); corpi.push(b);
    if (b.generationConfig.thinkingConfig) return { ok: false, status: 400, json: async () => ({ error: { message: 'thinking_level is not supported' } }) };
    return { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: '{"a":1}' }] } }] }) };
  };
  const r = await P.ottieni('gemini').genera({ prompt: 'x', apiKey: 'k', fetchFn: f });
  assert.equal(r, '{"a":1}');
  assert.equal(corpi.length, 2);
  P.azzeraPausa();
});
