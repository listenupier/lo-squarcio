/* Il Baratro — la Master IA recitante sul canone del vault.
   Controlla che la persona, il contesto e le conseguenze scartate arrivino al motore
   solo nella forma canonica, e che senza chiave si ricada sul fallback. */
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

const SQ = require('../js/rules.js');
const C = require('../js/campagna.js');
const AIGM = require('../js/ai-gm.js');
const SCHEMA = require('../js/ai-schema.js');

const ctx = {};
vm.createContext(ctx);
for (const f of ['storia1', 'storia2', 'eventi', 'png', 'varie', 'vault_storia']) {
  if (fs.existsSync(`js/content/${f}.js`)) vm.runInContext(fs.readFileSync(`js/content/${f}.js`, 'utf8'), ctx);
}
C.carica(ctx);

const LIVIA = 'Madre Bonadonna del Sale';
const SCENA_LIVIA = 'c01_culto_livia';

function partita() {
  const S = C.nuova('Test vault IA');
  C.applica(S, { type: 'unisci', pg: SQ.nuovoPg({ id: 'p1', owner: 'd1', nome: 'Kael', razza: 'umano', gilda: 'lanterna' }) }, { dev: 'd1' });
  return S;
}

function fetchGemini(testoJson, chiamate) {
  return async () => {
    chiamate.n++;
    return {
      ok: true,
      json: async () => ({ candidates: [{ content: { parts: [{ text: testoJson }] } }] })
    };
  };
}

test('la persona di un PNG del vault prende voce e tic dalla scheda canonica', () => {
  const p = C.vaultPersona(LIVIA, C.vaultScena(SCENA_LIVIA));
  assert.ok(p, 'persona non trovata');
  assert.match(p.voce, /materno/);
  assert.match(p.ruolo || '', /\S/);
});

test('con il vault attivo aiPersona legge la persona dal capitolo, non dalla scena classica', () => {
  const S = partita();
  C.aiVaultSet(S, 'c01', SCENA_LIVIA);
  const p = C.aiPersona(LIVIA, S);
  assert.ok(p);
  assert.match(p.voce, /materno/);
});

test('il contesto del Master include il canone di scena quando è passato', () => {
  const canoneScena = 'SCENA c01_culto_livia — Testo canonico: prova di canone';
  const testo = AIGM.costruisciContesto({ stato: { strato: 1 }, canoneScena });
  assert.ok(testo.includes('Canone della scena'));
  assert.ok(testo.includes('prova di canone'));
});

test('il contesto della scena del vault contiene il testo canonico della scena', () => {
  const S = partita();
  C.aiVaultSet(S, 'c01', SCENA_LIVIA);
  const cano = C.aiScenaCanone(S);
  assert.ok(cano.testo.includes('SCENA ' + SCENA_LIVIA));
  const testo = AIGM.costruisciContesto({ stato: {}, canoneScena: cano.testo });
  assert.ok(testo.includes('SCENA ' + SCENA_LIVIA));
});

test('validaControCanone scarta PNG, segni, oggetti e mostri che non esistono nel canone', () => {
  const canone = C.canone();
  const dati = {
    battuta: 'Parlo.',
    conseguenze: {
      relazioni: [{ pngId: 'fantasma', delta: 1 }, { pngId: 'nessa', delta: 1 }],
      segni: ['segno_fantasma', 'nessa_con_voi'],
      oggetti: [{ id: 'drago', azione: 'prendi' }, { id: 'pugnale', azione: 'prendi' }],
      stati: [{ pngId: 'fantasma', stato: 'ferito' }]
    },
    mostro: 'drago_inesistente'
  };
  const out = SCHEMA.validaControCanone(dati, canone, { strato: 1 });
  assert.ok(out.scartati.length >= 5, 'scarti attesi: ' + out.scartati.join('; '));
  assert.deepEqual(out.dati.conseguenze.relazioni.map(r => r.pngId), ['nessa']);
  assert.deepEqual(out.dati.conseguenze.segni, ['nessa_con_voi']);
  assert.deepEqual(out.dati.conseguenze.oggetti.map(o => o.id), ['pugnale']);
  assert.equal(out.dati.conseguenze.stati.length, 0);
  assert.equal(out.dati.mostro, null);
});

test('senza chiave il dialogo ricade sul fallback senza chiamare il provider', async () => {
  const chiamate = { n: 0 };
  const ris = await AIGM.chiediDialogo({
    provider: 'gemini', apiKey: '', fetchFn: fetchGemini('{}', chiamate),
    personaggio: { nome: LIVIA, voce: 'materno' }, testoGiocatore: 'Chi sei?',
    canone: C.canone(), stato: { strato: 1 }
  });
  assert.equal(ris.sorgente, 'fallback');
  assert.equal(chiamate.n, 0);
  assert.ok(ris.battuta && ris.battuta.length > 0);
});

test('le conseguenze scartate dal canone non arrivano al motore di gioco', async () => {
  const S = partita();
  const risposta = JSON.stringify({
    battuta: 'Figlio mio, prendi il pugnale.',
    emozione: null, intonazione: null,
    conseguenze: {
      relazioni: [{ pngId: 'fantasma', delta: 2 }],
      segni: ['segno_fantasma'],
      oggetti: [{ id: 'drago', azione: 'prendi' }, { id: 'pugnale', azione: 'prendi' }],
      stati: []
    }
  });
  const chiamate = { n: 0 };
  const ris = await AIGM.chiediDialogo({
    provider: 'gemini', apiKey: 'chiave-finta', fetchFn: fetchGemini(risposta, chiamate),
    personaggio: { nome: LIVIA, voce: 'materno' }, testoGiocatore: 'Cosa devo fare?',
    canone: C.canone(), stato: { strato: 1 }, endpoint: 'https://example.test/v1beta/models'
  });
  assert.equal(chiamate.n, 1, 'il provider doveva essere chiamato');
  assert.ok(ris.scartati && ris.scartati.length >= 2, 'scarti attesi');
  C.applicaIA(S, ris);
  assert.equal(S.c.png.fantasma, undefined);
  assert.equal(S.c.segni.segno_fantasma, undefined);
  const capo = SQ.capo(S);
  assert.ok(!capo.zaino.includes('drago'));
  // l'IA non regala oggetti, nemmeno esistenti: li danno solo la storia e il negozio
  assert.ok(!capo.zaino.includes('pugnale'));
});
