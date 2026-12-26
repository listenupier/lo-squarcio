'use strict';
/* Ogni azione che l'interfaccia manda deve essere accettata dalla campagna: l'aumento di caratteristica («asi»)
   era gestito dal motore ma non arrivava mai, perché campagna.js non lo lasciava passare. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const leggi = (f) => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');

test('le azioni mandate da ui.js passano tutte da campagna.js', () => {
  const ui = leggi('ui.js') + leggi('albero-v4.js');
  const camp = leggi('campagna.js');
  const mandate = new Set([...ui.matchAll(/(?:bt\(|manda\(|stringify\(|a:|puo\?|tasto\()\{ ?type: ?'([a-z0-9_]+)'/g)].map((m) => m[1]));
  const accettate = new Set([...camp.matchAll(/case '([a-z0-9_]+)'/g)].map((m) => m[1]));
  const mancanti = [...mandate].filter((t) => !accettate.has(t) && !['ciao', 'ai_richiesta', 'tick', 'avanti', 'copia'].includes(t));
  assert.ok(mandate.has('nodo') && mandate.has('usa') && mandate.has('voto'));
  assert.deepEqual(mancanti, []);
});

test('lo zaino dei personaggi 5e si vede e si usa dalla scheda', () => {
  const ui = leggi('ui.js');
  assert.equal((ui.match(/h\+=zainoBox\(p,al,citta\)/g) || []).length, 2);
});
