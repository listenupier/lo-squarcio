const test = require('node:test');
const assert = require('node:assert/strict');

const P = require('../js/ai-policy.js');

test('PAROLE_VIETATE contiene le 12 espressioni della bibbia', () => {
  assert.equal(P.PAROLE_VIETATE.length, 12);
  assert.ok(P.PAROLE_VIETATE.includes('antica oscurità'));
  assert.ok(P.PAROLE_VIETATE.includes('improvvisamente'));
});

test('trovaParolaVietata e case-insensitive', () => {
  assert.equal(P.trovaParolaVietata('Improvvisamente la porta si chiude.'), 'improvvisamente');
  assert.equal(P.trovaParolaVietata('La corda vibra.'), null);
  assert.equal(P.trovaParolaVietata(null), null);
});

test('controllaContenuto lascia passare violenza, gore e profanità', () => {
  const violenza = 'Lo squartano vivo sulla piattaforma. Il sangue arriva fino alle rotaie.';
  assert.equal(P.controllaContenuto(violenza).ok, true);
  const profana = '«Che cazzo volete?» grida. Nessuno risponde.';
  assert.equal(P.controllaContenuto(profana).ok, true);
  const pena = 'Lo pasteggiano a frammenti, gli strappano le unghie del piede, uno per uno.';
  assert.equal(P.controllaContenuto(pena).ok, true);
});

test('controllaContenuto segnala contenuto sessuale con minori', () => {
  const r = P.controllaContenuto('La bambina viene toccata mentre nessuno guarda.');
  assert.equal(r.ok, false);
  assert.ok(r.motivo.includes('minori'));
});

test('controllaContenuto segnala atto sessuale descritto in scena', () => {
  const r = P.controllaContenuto('L\'uomo la penetra dietro la porta.');
  assert.equal(r.ok, false);
  assert.ok(r.motivo.includes('sessuale'));
});

test('promptSistema include stile e limiti, senza moralizzare', () => {
  const s = P.promptSistema();
  assert.ok(s.includes('Master IA'));
  assert.ok(s.includes('Non moralizzare'));
  assert.ok(s.includes('senza censurare'));
  assert.ok(P.LIMITI.length === 2);
});

test('promptCanale compone contesto, richiesta e schema', () => {
  const p = P.promptCanale({ contesto: 'Stato: strato 2', richiesta: 'Fai qualcosa', schema: '{"a":1}' });
  assert.ok(p.includes('Stato: strato 2'));
  assert.ok(p.includes('Fai qualcosa'));
  assert.ok(p.includes('{"a":1}'));
});
