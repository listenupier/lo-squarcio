const test = require('node:test');
const assert = require('node:assert/strict');

const AIGM = require('../js/ai-gm.js');

function seqRng(values) {
  let i = 0;
  return () => {
    const v = values[i % values.length];
    i += 1;
    return v;
  };
}

function makeValidRaw(overrides = {}) {
  return {
    narrazione: 'La torcia sfrigola contro la parete umida di basalto. Odore di ruggine e muschio marcio sale dal cunicolo.',
    png: { id: 'vespera', battuta: 'Tieni bassa la lama, qui il soffitto cede.' },
    richiesta_tiro: { chi: 'gruppo', tipo: 'abilita', stat: 'SAG', abilita: 'percezione', cd: 13 },
    effetti: { eco: 1, hp: -2, lumite: -5, condizione: null },
    avvia_combattimento: null,
    scelte_rapide: ['Sonda il pavimento con l\'asta', 'Prosegui lungo il muro', 'Spegni la lanterna'],
    ...overrides
  };
}

test('PAROLE_VIETATE contiene le 12 espressioni vietate della bibbia', () => {
  assert.ok(Array.isArray(AIGM.PAROLE_VIETATE));
  assert.equal(AIGM.PAROLE_VIETATE.length, 12);
  assert.ok(AIGM.PAROLE_VIETATE.includes('antica oscurità'));
  assert.ok(AIGM.PAROLE_VIETATE.includes('improvvisamente'));
  assert.ok(AIGM.PAROLE_VIETATE.includes('inquietante'));
});

test('validaRisposta accetta una risposta valida e normalizza i campi', () => {
  const res = AIGM.validaRisposta(makeValidRaw());
  assert.equal(res.ok, true);
  assert.equal(res.dati.sorgente, 'gemini');
  assert.equal(res.dati.png.id, 'vespera');
  assert.equal(res.dati.richiesta_tiro.cd, 13);
  assert.deepEqual(res.dati.effetti, { eco: 1, hp: -2, lumite: -5, condizione: null });
  assert.equal(res.dati.scelte_rapide.length, 3);
});

test('validaRisposta accetta anche stringa JSON valida', () => {
  const res = AIGM.validaRisposta(JSON.stringify(makeValidRaw()));
  assert.equal(res.ok, true);
  assert.equal(res.dati.effetti.eco, 1);
});

test('validaRisposta rifiuta JSON rotto e narrazione vuota; le scelte rapide sono facoltative', () => {
  assert.equal(AIGM.validaRisposta('{non valido').ok, false);
  assert.equal(AIGM.validaRisposta(null).ok, false);
  assert.equal(AIGM.validaRisposta(makeValidRaw({ narrazione: '   ' })).ok, false);
  assert.equal(AIGM.validaRisposta(makeValidRaw({ scelte_rapide: [] })).ok, true);
  assert.equal(AIGM.validaRisposta(makeValidRaw({ scelte_rapide: null })).dati.scelte_rapide.length, 0);
  assert.equal(AIGM.validaRisposta(makeValidRaw({ scelte_rapide: ['   '] })).dati.scelte_rapide.length, 0);
});

test('validaRisposta rifiuta qualsiasi parola vietata (case-insensitive)', () => {
  const r1 = AIGM.validaRisposta(makeValidRaw({
    narrazione: 'Improvvisamente la porta di ferro si chiude alle vostre spalle.'
  }));
  assert.equal(r1.ok, false);

  const r2 = AIGM.validaRisposta(makeValidRaw({
    narrazione: 'Un soffio freddo esce dalla fessura.',
    png: { id: 'vespera', battuta: 'Sento un\'ANTICA OSCURITÀ laggiù.' }
  }));
  assert.equal(r2.ok, false);

  const r3 = AIGM.validaRisposta(makeValidRaw({
    scelte_rapide: ['Segui il sentiero', 'Torna indietro']
  }));
  assert.equal(r3.ok, true);

  const r4 = AIGM.validaRisposta(makeValidRaw({
    scelte_rapide: ['Affronta il destino', 'Torna indietro']
  }));
  assert.equal(r4.ok, false);
});

test('validaRisposta applica clamping su effetti e richiesta_tiro.cd e taglia narrazione > 600 char', () => {
  const lunga = 'A'.repeat(650);
  const res = AIGM.validaRisposta(makeValidRaw({
    narrazione: lunga,
    effetti: { eco: 99, hp: -50, lumite: 120, condizione: 'avvelenato' },
    richiesta_tiro: { chi: 'kael', tipo: 'ts', stat: 'COS', cd: 40 }
  }));
  assert.equal(res.ok, true);
  assert.ok(res.dati.narrazione.length <= 600);
  assert.equal(res.dati.effetti.eco, 3);
  assert.equal(res.dati.effetti.hp, -12);
  assert.equal(res.dati.effetti.lumite, 30);
  assert.equal(res.dati.effetti.condizione, 'avvelenato');
  assert.equal(res.dati.richiesta_tiro.cd, 22);

  const resMin = AIGM.validaRisposta(makeValidRaw({
    effetti: { eco: -10, hp: 50, lumite: -100, condizione: null },
    richiesta_tiro: { chi: 'kael', tipo: 'abilita', stat: 'FOR', abilita: 'atletica', cd: 2 }
  }));
  assert.equal(resMin.ok, true);
  assert.equal(resMin.dati.effetti.eco, -2);
  assert.equal(resMin.dati.effetti.hp, 12);
  assert.equal(resMin.dati.effetti.lumite, -30);
  assert.equal(resMin.dati.richiesta_tiro.cd, 8);
});

test('costruisciPrompt include stato, azione giocatore, scenaAncora e schema JSON', () => {
  const prompt = AIGM.costruisciPrompt({
    stato: { strato: 4, turno: 7, eco: 2, lumite: 45, party: [{ nome: 'Kael', hp: 18, hpMax: 24 }] },
    azioneGiocatore: 'Esamino il bassorilievo sul pilastro',
    scenaAncora: { titolo: 'Sala delle Catene', testo: 'Anelli di ferro pendono dal soffitto.' }
  });
  assert.equal(typeof prompt, 'string');
  assert.ok(prompt.includes('4'));
  assert.ok(prompt.includes('45'));
  assert.ok(prompt.includes('Esamino il bassorilievo sul pilastro'));
  assert.ok(prompt.includes('Sala delle Catene'));
  assert.ok(prompt.includes('scelte_rapide'));
});

test('fallbackProcedurale usa scenaAncora se fornita e produce RispostaMaster valida', () => {
  const fb = AIGM.fallbackProcedurale({
    stato: { strato: 2 },
    azioneGiocatore: 'Apro la cassa',
    scenaAncora: {
      titolo: 'Deposito Allagato',
      testo: 'Acqua nera arriva alle caviglie. Casse marce galleggiano lungo il muro.',
      scelte: [{ t: 'Fruga nelle casse' }, { t: 'Prosegui sul bordo' }]
    }
  });
  assert.equal(fb.sorgente, 'fallback');
  assert.ok(fb.narrazione.includes('Deposito Allagato'));
  assert.deepEqual(fb.scelte_rapide, ['Fruga nelle casse', 'Prosegui sul bordo']);
  const check = AIGM.validaRisposta(fb);
  assert.equal(check.ok, true);
});

test('fallbackProcedurale senza scenaAncora genera narrazione e 3 scelte senza parole vietate', () => {
  const fb = AIGM.fallbackProcedurale({
    stato: { strato: 6 },
    azioneGiocatore: 'Ascolto oltre la porta',
    rng: seqRng([0.2])
  });
  assert.equal(fb.sorgente, 'fallback');
  assert.ok(fb.narrazione.length > 0 && fb.narrazione.length <= 600);
  assert.equal(fb.scelte_rapide.length, 3);
  const check = AIGM.validaRisposta(fb);
  assert.equal(check.ok, true);
});

test('chiediAlMaster ritorna fallback se apiKey vuota, fetch mancante, errore rete o HTTP !ok', async () => {
  let called = 0;
  const rEmptyKey = await AIGM.chiediAlMaster({
    apiKey: '   ',
    stato: { strato: 1 },
    azioneGiocatore: 'Avanzo',
    fetchFn: async () => { called += 1; return { ok: true }; }
  });
  assert.equal(called, 0);
  assert.equal(rEmptyKey.sorgente, 'fallback');

  const rNetErr = await AIGM.chiediAlMaster({
    apiKey: 'fake-key',
    stato: { strato: 1 },
    azioneGiocatore: 'Avanzo',
    fetchFn: async () => { throw new Error('network down'); }
  });
  assert.equal(rNetErr.sorgente, 'fallback');

  const rHttpErr = await AIGM.chiediAlMaster({
    apiKey: 'fake-key',
    stato: { strato: 1 },
    azioneGiocatore: 'Avanzo',
    fetchFn: async () => ({ ok: false, status: 503, json: async () => ({}) })
  });
  assert.equal(rHttpErr.sorgente, 'fallback');
});

test('chiediAlMaster ritorna fallback se Gemini risponde con JSON invalido o parole vietate', async () => {
  const rBadJson = await AIGM.chiediAlMaster({
    apiKey: 'fake-key',
    stato: { strato: 3 },
    azioneGiocatore: 'Osservo',
    fetchFn: async () => ({
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: 'non è json' }] } }]
      })
    })
  });
  assert.equal(rBadJson.sorgente, 'fallback');

  const rForbidden = await AIGM.chiediAlMaster({
    apiKey: 'fake-key',
    stato: { strato: 3 },
    azioneGiocatore: 'Osservo',
    fetchFn: async () => ({
      ok: true,
      json: async () => ({
        candidates: [{
          content: {
            parts: [{
              text: JSON.stringify(makeValidRaw({ narrazione: 'Un brivido vi percorre la schiena.' }))
            }]
          }
        }]
      })
    })
  });
  assert.equal(rForbidden.sorgente, 'fallback');
});

test('chiediAlMaster chiama endpoint Gemini corretto e ritorna risposta validata con sorgente gemini', async () => {
  let capturedUrl = null;
  let capturedInit = null;
  const payload = makeValidRaw({
    effetti: { eco: 10, hp: -20, lumite: 5, condizione: null }
  });

  const res = await AIGM.chiediAlMaster({
    apiKey: 'secret+key',
    stato: { strato: 5, lumite: 60, eco: 1 },
    azioneGiocatore: 'Accendo il braciere',
    fetchFn: async (url, init) => {
      capturedUrl = url;
      capturedInit = init;
      return {
        ok: true,
        json: async () => ({
          candidates: [{ content: { parts: [{ text: JSON.stringify(payload) }] } }]
        })
      };
    }
  });

  assert.equal(
    capturedUrl,
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent'
  );
  assert.equal(capturedInit.headers['x-goog-api-key'], 'secret+key');
  assert.ok(!capturedUrl.includes('key='));
  const body = JSON.parse(capturedInit.body);
  assert.equal(body.generationConfig.responseMimeType, 'application/json');
  assert.equal(body.generationConfig.temperature, 0.7);
  assert.equal(res.sorgente, 'gemini');
  assert.equal(res.effetti.eco, 3);
  assert.equal(res.effetti.hp, -12);
  assert.equal(res.effetti.lumite, 5);
});
