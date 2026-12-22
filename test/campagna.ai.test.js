const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

const SQ = require('../js/rules.js');
const C = require('../js/campagna.js');

const ctx = {};
vm.createContext(ctx);
for (const f of ['storia1', 'storia2', 'eventi', 'png', 'varie']) {
  if (fs.existsSync(`js/content/${f}.js`)) vm.runInContext(fs.readFileSync(`js/content/${f}.js`, 'utf8'), ctx);
}
C.carica(ctx);

function partita() {
  const S = C.nuova('Test IA');
  C.applica(S, { type: 'unisci', pg: SQ.nuovoPg({ id: 'p1', owner: 'd1', nome: 'Kael', razza: 'umano', gilda: 'lanterna' }) }, { dev: 'd1' });
  return S;
}

test('il canone elenca PNG, oggetti, mostri e segni reali', () => {
  const canone = C.canone();
  assert.ok(Object.keys(canone.png).length > 10);
  assert.ok(canone.oggetti['pugnale']);
  assert.ok(canone.mostri['topo_sentina']);
  assert.ok(Object.keys(canone.segni).length > 0);
});

test('applicaIA: fiducia solo con PNG esistenti; segni e regali mai dall\'IA', () => {
  const S = partita();
  const out = C.applicaIA(S, {
    canale: 'dialogo',
    conseguenze: {
      relazioni: [{ pngId: 'nessa', delta: 1 }, { pngId: 'fantasma', delta: 1 }],
      segni: ['nessa_con_voi', 'segno_fantasma'],
      oggetti: [{ id: 'pugnale', azione: 'prendi' }, { id: 'drago', azione: 'prendi' }],
      stati: []
    }
  });
  assert.equal(S.c.png.nessa, 1);
  assert.equal(S.c.png.fantasma, undefined);
  // i segni decidono bivi e finali: li mette solo la storia scritta
  assert.equal(S.c.segni.nessa_con_voi, undefined);
  assert.equal(S.c.segni.segno_fantasma, undefined);
  const capo = SQ.capo(S);
  assert.ok(!capo.zaino.includes('pugnale'));
  assert.ok(!capo.zaino.includes('drago'));
  assert.ok(out.length >= 2);
});

test('applicaIA: un passo di fiducia per personaggio per scena', () => {
  const S = partita();
  const ris = { canale: 'dialogo', conseguenze: { relazioni: [{ pngId: 'nessa', delta: 1 }], segni: [], oggetti: [], stati: [] } };
  C.applicaIA(S, ris); C.applicaIA(S, ris); C.applicaIA(S, ris);
  assert.equal(S.c.png.nessa, 1);
});

test('applicaIA: premi solo dopo un tiro riuscito, una volta per scena', () => {
  const S = partita();
  const capo = SQ.capo(S);
  const l0 = capo.lumite;
  // senza tiro: niente lumite
  C.applicaIA(S, { canale: 'azione', effetti: { eco: 0, hp: 0, lumite: 20, condizione: null } });
  assert.equal(capo.lumite, l0);
  // con tiro sicuro (CD minima, d20 forzato a 20)
  const orig = SQ._.d; SQ._.d = () => 20;
  try {
    const t = () => ({ canale: 'azione', richiesta_tiro: { chi: 'gruppo', tipo: 'abilita', stat: 'SAG', cd: 8 }, effetti: { eco: 0, hp: 0, lumite: 30, condizione: null } });
    C.applicaIA(S, t());
    const dopo1 = SQ.attivi(S).reduce((a, p) => a + (p.lumite || 0), 0);
    C.applicaIA(S, t());
    const dopo2 = SQ.attivi(S).reduce((a, p) => a + (p.lumite || 0), 0);
    assert.equal(dopo1, l0 + 10, 'primo premio dato, ridotto a 10');
    assert.equal(dopo2, dopo1, 'secondo premio nella stessa scena negato');
  } finally { SQ._.d = orig; }
});

test('applicaIA registra lo stato di un PNG conosciuto', () => {
  const S = partita();
  C.applicaIA(S, { canale: 'dialogo', conseguenze: { relazioni: [], segni: [], oggetti: [], stati: [{ pngId: 'ivo', stato: 'ferito' }] } });
  assert.equal(S.c.pngStato.ivo, 'ferito');
});

test('applicaIA tira il dado col motore di gioco quando il Master chiede un tiro', () => {
  const S = partita();
  let seed = 7;
  const rng = SQ.rng;
  SQ.rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const out = C.applicaIA(S, {
    canale: 'azione',
    richiesta_tiro: { chi: 'p1', tipo: 'abilita', stat: 'FOR', abilita: 'forza', cd: 10 },
    effetti: { eco: 0, hp: -3, lumite: 0, condizione: null }
  });
  SQ.rng = rng;
  assert.ok(S.flash && S.flash.k === 'dado');
  assert.ok(out.some(x => /riuscita|fallita/.test(x)));
});

test('aiChat e aiMemo tengono traccia della scena senza perdere la chat', () => {
  const S = partita();
  S.c.scena = 'c1_discesa';
  C.aiChat(S, { chi: 'Master IA', testo: 'La corda vibra.' });
  const memo = C.aiMemo(S);
  assert.equal(memo.scena, 'c1_discesa');
  assert.equal(memo.chat.length, 1);
  S.c.scena = 'c2_discesa';
  const memo2 = C.aiMemo(S);
  assert.equal(memo2.scena, 'c2_discesa');
  assert.equal(memo2.chat.length, 1);
});

test('aiMemoPush limita la memoria della scena', () => {
  const S = partita();
  for (let i = 0; i < 40; i++) C.aiMemoPush(S, 'Giocatore', 'mossa ' + i);
  assert.ok(S.c.ai.scambi.length <= 16);
  assert.ok(S.c.ai.scambi[S.c.ai.scambi.length - 1].testo.includes('mossa 39'));
});
