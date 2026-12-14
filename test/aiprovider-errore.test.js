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
