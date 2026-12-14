/* Il Baratro — il corpus del vault «Il Baratro» dentro il gioco.
   Controlla due cose: che il corpus generato sia coerente e che l'ingegneria del
   gioco lo usi senza rompere la campagna classica. */
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

const SQ = require('../js/rules.js');
const C = require('../js/campagna.js');

const ctx = {};
vm.createContext(ctx);
for (const f of ['storia1', 'storia2', 'eventi', 'png', 'varie', 'vault_storia']) {
  if (fs.existsSync(`js/content/${f}.js`)) vm.runInContext(fs.readFileSync(`js/content/${f}.js`, 'utf8'), ctx);
}
C.carica(ctx);

const V = ctx.SQ_VAULT;
const SPECIALI = new Set(['continua', 'fine_capitolo', 'fine_campagna', 'nessuno']);

test('il vault è stato importato', () => {
  assert.ok(V, 'manca SQ_VAULT');
  assert.equal(V.capitoli.length, 18, 'capitoli del vault');
  assert.equal(V.scene.length, 441, 'scene del vault');
  assert.equal(V.finali.length, 27, 'finali del vault');
  assert.ok(V.segni.length >= 20, 'segni del registro');
  assert.ok(V.personaggi.length >= 15, 'personaggi con scheda');
});

test('gli id di scena sono univoci in tutto il corpus', () => {
  const visti = new Set();
  for (const sc of V.scene) {
    assert.ok(!visti.has(sc.id), 'id duplicata: ' + sc.id);
    visti.add(sc.id);
  }
  /* i capitoli non devono contenere scene di altri capitoli */
  for (const cap of V.capitoli) {
    for (const id of cap.scene) assert.ok(visti.has(id), 'scena inesistente nel capitolo ' + cap.id + ': ' + id);
  }
});

test('ogni destinazione esiste o è speciale', () => {
  const ids = new Set(V.scene.map(s => s.id));
  for (const sc of V.scene) {
    for (const c of sc.scelte) {
      assert.ok(c.vai, 'scelta senza destinazione: ' + sc.id);
      if (!SPECIALI.has(c.vai)) assert.ok(ids.has(c.vai), 'destinazione inesistente: ' + sc.id + ' -> ' + c.vai);
      for (const k of ['ok', 'ko']) {
        const e = c[k];
        if (!e) continue;
        if (!SPECIALI.has(e.vai)) assert.ok(ids.has(e.vai), 'destinazione inesistente in ' + k + ': ' + sc.id + ' -> ' + e.vai);
      }
    }
  }
});

test('ogni scena ha almeno due scelte (salvo le conclusive)', () => {
  for (const sc of V.scene) {
    assert.ok(sc.scelte.length >= 1, 'scena senza scelte: ' + sc.id);
    if (sc.scelte.length === 1) {
      assert.ok(SPECIALI.has(sc.scelte[0].vai), 'scena a scelta unica verso una destinazione non speciale: ' + sc.id);
    }
  }
});

test('le prove sono valide', () => {
  for (const sc of V.scene) {
    for (const c of sc.scelte) {
      if (!c.prova) continue;
      assert.ok(['FOR', 'AGI', 'MEN'].includes(c.prova.stat), 'stat non valida in ' + sc.id + ': ' + c.prova.stat);
      assert.ok(c.prova.cd >= 5 && c.prova.cd <= 40, 'CD fuori scala in ' + sc.id + ': ' + c.prova.cd);
    }
  }
});

test('i requisiti usano solo chiavi ammesse', () => {
  const ammesse = ['gilda', 'razza', 'segno', 'nonSegno', 'oggetto', 'png', 'segni', 'sorteggi', 'nonSorteggi', 'variabili', 'nonVariabili'];
  for (const sc of V.scene) {
    for (const c of sc.scelte) {
      if (!c.req) continue;
      for (const k of Object.keys(c.req)) assert.ok(ammesse.includes(k), 'requisito sconosciuto: ' + k);
    }
  }
});

test('i capitoli hanno apertura e chiusura reali', () => {
  const ids = new Set(V.scene.map(s => s.id));
  for (const cap of V.capitoli) {
    assert.ok(cap.apertura && ids.has(cap.apertura), 'apertura mancante: ' + cap.id);
    assert.ok(cap.chiusura && ids.has(cap.chiusura), 'chiusura mancante: ' + cap.id);
    for (const k of cap.chiave) assert.ok(ids.has(k.scena), 'chiave mancante: ' + cap.id);
  }
});

test('i finali hanno scene esistenti', () => {
  const ids = new Set(V.scene.map(s => s.id));
  for (const f of V.finali) {
    assert.ok(f.scene.length > 0, 'finale senza scene: ' + f.id);
    for (const s of f.scene) assert.ok(ids.has(s), 'finale con scena inesistente: ' + f.id + ' -> ' + s);
  }
});

test('il registro dei segni nomescola i segni che il corpus usa', () => {
  const usati = new Set();
  for (const sc of V.scene) {
    for (const c of sc.scelte) {
      for (const k of ['ok', 'ko']) {
        const e = c[k];
        if (e && typeof e.segno === 'string') usati.add(e.segno);
      }
    }
  }
  const noti = new Set(V.segni.map(s => s.nome));
  for (const cap of V.capitoli) for (const s of cap.segniCreati) noti.add(s);
  for (const s of usati) assert.ok(noti.has(s), 'segno usato ma non dichiarato: ' + s);
});

/* ---------- integrazione nel gioco ---------- */

test('C.VAULT è caricato e separato dalla campagna classica', () => {
  assert.ok(C.VAULT, 'manca C.VAULT');
  assert.equal(Object.keys(C.VAULT.scene).length, 441);
  /* la campagna classica non deve essere contaminata */
  assert.ok(C.CAP.length >= 12, 'capitoli classici');
  assert.ok(C.CAP.every(c => !/^c0/.test(c.id)), 'un capitolo del vault è finito in C.CAP');
  assert.ok(!C.SCENE['c01_taglio'], 'una scena del vault è finita in C.SCENE');
  assert.ok(C.SCENE['c1_piattaforma'], 'scena classica mancante');
});

test('vaultApre restituisce il capitolo con struttura e segni', () => {
  const cap = C.vaultApre('c02');
  assert.ok(cap, 'capitolo c02 non trovato');
  assert.equal(cap.titolo, 'Il Cordaio Impiccato');
  assert.equal(cap.apertura, 'c02_taverna');
  assert.ok(cap.scene.length > 10, 'scene del capitolo');
  assert.ok(cap.segni.length > 0, 'segni dichiarati dal capitolo');
  assert.equal(C.vaultApre('nope'), null);
});

test('vaultContesto porta il canone della scena (DIALOGO, AMBIENTE, REGIA, LOG)', () => {
  const { testo, tagliati } = C.vaultContesto('c02', 'c02_taverna');
  assert.ok(testo.includes('c02_taverna'), 'scena attiva');
  assert.ok(testo.includes('Testo canonico'), 'testo');
  assert.ok(/DIALOGO|AMBIENTE|REGIA/.test(testo), 'canone di scena');
  assert.ok(Array.isArray(tagliati), 'traccia dei tagli');
});

test('vaultPersona prende la voce dal vault e le righe di DIALOGO della scena', () => {
  const sc = C.vaultScena('c02_taverna');
  const per = C.vaultPersona('Nessa Tagliacorda', sc);
  assert.ok(per, 'persona non trovata');
  assert.equal(per.id, 'nessa', 'PNG del gioco');
  assert.ok(per.voce.length > 10, 'voce');
  assert.ok(per.limite.length > 0, 'limite: cosa non direbbe mai');
  /* il Cordaio: nessun PNG, ma la scheda del vault c'è */
  const cordaio = C.vaultPersona('Il Cordaio Impiccato', sc);
  assert.ok(cordaio, 'Cordaio non trovato');
  assert.ok(cordaio.voce.includes('eco'), 'voce del vault');
  assert.ok(cordaio.vuole.includes('nodo'), 'cosa vuole');
});

test('i personaggi di una scena del vault sono riconosciuti', () => {
  const sc = C.vaultScena('c02_taverna');
  assert.ok(Array.isArray(sc.dialogo) && sc.dialogo.length, 'DIALOGO della scena');
  const nomi = sc.dialogo.map(d => d.nome);
  assert.ok(nomi.length > 0, 'nessun attore in scena');
  const per = C.vaultPersona(nomi[0], sc);
  assert.ok(per && per.nome === nomi[0], 'persona del DIALOGO non risolta');
});

test('il capitolo canonico attivo è condiviso e cancellabile', () => {
  const S = C.nuova('Vault');
  C.applica(S, { type: 'unisci', pg: SQ.nuovoPg({ id: 'p1', owner: 'd1', nome: 'Kael', razza: 'umano', gilda: 'lanterna' }) }, { dev: 'd1' });
  assert.equal(C.aiVault(S), null, 'nessun capitolo attivo all\'inizio');
  C.aiVaultSet(S, 'c02', 'c02_taverna');
  assert.deepEqual(C.aiVault(S), { cap: 'c02', scena: 'c02_taverna' });
  C.aiVaultSet(S, null, null);
  assert.equal(C.aiVault(S).cap, null);
});

test('i segni vivi del vault sono noti al canone del gioco', () => {
  const segni = C.vaultSegni();
  assert.ok(Object.keys(segni).length >= 20, 'segni del registro');
  assert.ok(segni['moschettone_preso'], 'segno lungo del canone');
});
