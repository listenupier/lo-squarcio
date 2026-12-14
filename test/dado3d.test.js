const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const carica = (ridotto = false) => {
  const ctx = { Math, matchMedia: () => ({ matches: ridotto }) };
  ctx.globalThis = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/dado3d.js'), 'utf8'), ctx);
  return ctx.SQ_DADO3D;
};

test('dado: arresto con piccolo rimbalzo breve (150-350ms), parte e torna a riposo', () => {
  const D3 = carica();
  assert.ok(D3.ASSESTA_MS >= 150 && D3.ASSESTA_MS <= 350);
  const k = D3.assesto();
  assert.ok(k.length >= 3);
  assert.equal(k[0].transform, 'none');
  assert.equal(k[k.length - 1].transform, 'none');
  // il salto resta piccolo: al massimo 10px
  const salti = k.map((f) => Number((/translateY\((-?[\d.]+)px\)/.exec(f.transform) || [0, 0])[1]));
  assert.ok(Math.min(...salti) >= -10 && Math.min(...salti) < 0);
});

test('dado: con "riduci movimento" niente rotazione né dado fisico', async () => {
  const D3 = carica(true);
  assert.equal(D3.ridotto(), true);
  assert.equal(await D3.fisico(12), false);
  assert.equal(carica(false).ridotto(), false);
});

const uguale = (a, b) => assert.deepEqual(JSON.parse(JSON.stringify(a)), b);
/* ---- Overlay del tiro 5e: parte pura (modello dai dati dell'evento) ---- */
test('tiro: riga «valore + mod = totale contro CA» per un attacco con campo tiro', () => {
  const D3 = carica();
  const m = D3.modelloTiro({ tipo: 'colpo', da: 'p1', a: 'm1', inflitti: 7, crit: false, colpito: true,
    tiro: { dado: 20, valore: 14, mod: 5, totale: 19, contro: 15, esito: 'colpito' }, dadiDanno: [4, 3], tipoDanno: 'tagliente' }, (id) => ({ p1: 'Ilse' })[id]);
  assert.equal(m.chi, 'Ilse');
  assert.equal(m.numero, 14);
  uguale(m.dadi, [{ n: 14, spento: false }]);
  assert.equal(m.riga, '14 + 5 = 19 contro CA 15');
  uguale(m.esito, { testo: 'Colpito', cls: 'ok' });
  assert.equal(m.danno, '4 + 3 → 7 danni · tagliente');
});

test('tiro: modificatore negativo e salvezza contro CD', () => {
  const D3 = carica();
  const m = D3.modelloTiro({ tipo: 'mancato', a: 'p1', colpito: false, tiro: { dado: 20, valore: 9, mod: -1, totale: 8, contro: 13, esito: 'fallito', tipo: 'salvezza' } });
  assert.equal(m.riga, '9 − 1 = 8 contro CD 13');
  uguale(m.esito, { testo: 'Fallito', cls: 'ko' });
  assert.equal(m.danno, '');
});

test('tiro: 20 naturale è critico (ottone), 1 naturale è fallimento critico (rosso)', () => {
  const D3 = carica();
  uguale(D3.testoEsito({ colpito: true, crit: true, tiro: { valore: 20 } }), { testo: 'Critico!', cls: 'crit' });
  uguale(D3.testoEsito({ colpito: false, tiro: { dado: 20, valore: 1 } }), { testo: 'Fallimento critico', cls: 'fumble' });
  uguale(D3.testoEsito({ colpito: true, crit: true }), { testo: 'Critico!', cls: 'crit' });
  uguale(D3.testoEsito({ colpito: false }), { testo: 'Mancato', cls: 'ko' });
  uguale(D3.testoEsito({ colpito: true }), { testo: 'Colpito', cls: 'ok' });
});

test('tiro: vantaggio con due dadi, quello scartato è spento', () => {
  const D3 = carica();
  const m = D3.modelloTiro({ tipo: 'colpo', colpito: true, inflitti: 5, tiro: { dado: 20, valore: 17, mod: 3, totale: 20, contro: 14, vantaggio: 'vantaggio', dadi: [6, 17] } });
  uguale(m.dadi, [{ n: 17, spento: false }, { n: 6, spento: true }]);
  assert.equal(m.modo, 'Vantaggio');
  const s = D3.modelloTiro({ tipo: 'mancato', colpito: false, tiro: { valore: 4, mod: 3, totale: 7, contro: 14, vantaggio: 'svantaggio', dadi: [4, 4] } });
  uguale(s.dadi, [{ n: 4, spento: false }, { n: 4, spento: true }]);
  assert.equal(s.modo, 'Svantaggio');
});

test('tiro: senza campo tiro non si inventa il d20, si mostra il danno e l\'esito', () => {
  const D3 = carica();
  const m = D3.modelloTiro({ tipo: 'colpo', da: 'm1', a: 'p1', inflitti: 9, crit: true, colpito: true });
  uguale(m.dadi, []);
  assert.equal(m.numero, 9);
  assert.equal(m.sotto, 'danni');
  assert.equal(m.riga, '');
  assert.equal(m.esito.cls, 'crit');
  const x = D3.modelloTiro({ tipo: 'mancato', colpito: false, inflitti: 0 });
  assert.equal(x.numero, null);
  assert.equal(x.esito.testo, 'Mancato');
});

test('tiro: si mostrano solo attacchi e tiri, al massimo gli ultimi 3', () => {
  const D3 = carica();
  const ev = [{ id: 1, tipo: 'turno' }, { id: 2, tipo: 'colpo', inflitti: 3, colpito: true }, { id: 3, tipo: 'cura', inflitti: 4 },
    { id: 4, tipo: 'mancato', colpito: false }, { id: 5, tipo: 'morte' }, { id: 6, tipo: 'colpo', inflitti: 2, colpito: true },
    { id: 7, tipo: 'prova', tiro: { valore: 12, mod: 2, totale: 14, contro: 10, esito: 'riuscito' } }];
  uguale(D3.tiriDaMostrare(ev).map((e) => e.id), [4, 6, 7]);
  uguale(D3.tiriDaMostrare(null), []);
});

test('tiro: durata totale 1,6-2s con rotazione di circa 900ms', () => {
  const D3 = carica();
  assert.ok(D3.TIRO_MS.rotazione >= 800 && D3.TIRO_MS.rotazione <= 1000);
  assert.ok(D3.TIRO_MS.totale >= 1600 && D3.TIRO_MS.totale <= 2000);
});

test('tiro: campi veri del motore (dado "d20", esito successo/fallimento/critico, salvezza)', () => {
  const D3 = carica();
  const att = (esito, valore, colpito) => ({ tipo: colpito ? 'colpo' : 'mancato', colpito, crit: esito === 'critico', inflitti: colpito ? 6 : 0,
    tiro: { dado: 'd20', valore, mod: 4, totale: valore + 4, contro: 13, vantaggio: null, esito } });
  uguale(D3.testoEsito(att('successo', 12, true)), { testo: 'Colpito', cls: 'ok' });
  uguale(D3.testoEsito(att('fallimento', 5, false)), { testo: 'Mancato', cls: 'ko' });
  uguale(D3.testoEsito(att('critico', 20, true)), { testo: 'Critico!', cls: 'crit' });
  uguale(D3.testoEsito(att('fallimento critico', 1, false)), { testo: 'Fallimento critico', cls: 'fumble' });
  assert.equal(D3.modelloTiro(att('successo', 12, true)).riga, '12 + 4 = 16 contro CA 13');
  // salvezza: colpito = !ok (il bersaglio non resiste)
  const ts = (esito, ok) => ({ tipo: 'salvezza', a: 'm1', colpito: !ok, inflitti: 0, tiro: { dado: 'd20', valore: 11, mod: 2, totale: 13, contro: 14, vantaggio: null, esito } });
  uguale(D3.testoEsito(ts('successo', true)), { testo: 'Resiste', cls: 'ok' });
  uguale(D3.testoEsito(ts('fallimento', false)), { testo: 'Fallisce', cls: 'ko' });
  const m = D3.modelloTiro(ts('fallimento', false), (id) => ({ m1: 'Pallido' })[id]);
  assert.equal(m.chi, 'Pallido');
  assert.equal(m.riga, '11 + 2 = 13 contro CD 14');
  assert.equal(D3.tiriDaMostrare([ts('successo', true)]).length, 1);
  // vantaggio senza i due dadi nell'evento: un solo dado, etichetta sì, nessun dado inventato
  const v = D3.modelloTiro({ ...att('successo', 15, true), tiro: { dado: 'd20', valore: 15, mod: 4, totale: 19, contro: 13, vantaggio: 'vantaggio', esito: 'successo' } });
  assert.equal(v.dadi.length, 1);
  assert.equal(v.modo, 'Vantaggio');
});

test('tiro: tiro.dadi del motore, due d20 affiancati, acceso quello scelto', () => {
  const D3 = carica();
  const sv = D3.modelloTiro({ tipo: 'mancato', colpito: false, tiro: { dado: 'd20', valore: 6, dadi: [6, 17], mod: 3, totale: 9, contro: 14, vantaggio: 'svantaggio', esito: 'fallimento' } });
  uguale(sv.dadi, [{ n: 6, spento: false }, { n: 17, spento: true }]);
  assert.equal(sv.modo, 'Svantaggio');
  const uno = D3.modelloTiro({ tipo: 'colpo', colpito: true, inflitti: 4, tiro: { dado: 'd20', valore: 11, dadi: [11], mod: 3, totale: 14, contro: 12, vantaggio: null, esito: 'successo' } });
  assert.equal(uno.dadi.length, 1);
  assert.equal(uno.modo, '');
  // salvezza con due dadi ma vantaggio null: etichetta dedotta dal dado scelto
  const ts = D3.modelloTiro({ tipo: 'salvezza', colpito: false, tiro: { dado: 'd20', valore: 15, dadi: [3, 15], mod: 1, totale: 16, contro: 13, vantaggio: null, esito: 'successo' } });
  assert.equal(ts.modo, 'Vantaggio');
  uguale(ts.dadi, [{ n: 15, spento: false }, { n: 3, spento: true }]);
});
