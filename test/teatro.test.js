'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const T = require('../js/teatro.js'), R = require('../js/content/teatro_v2.js');
const { carica } = require('../scripts/controlla-contenuti.js');
const scene = Object.values(carica().scene), perId = new Map(scene.map((s) => [s.id, s]));

test('il verbo della scelta decide che cosa si vede', () => {
  const casi = { 'Passate dietro la guardia': 'dietro', 'Passate alle sue spalle in silenzio': 'dietro', 'Passate davanti alla guardia': 'davanti',
    'Restate nascosti e ascoltate': 'nasconde', 'Restate in silenzio': 'aspetta', 'Chiedete come si chiama': 'parla', 'Avvicinatevi alla cassa': 'avvicina',
    'Bruciate il frammento': 'brucia', 'Colpite per primi': 'colpisce', 'Lasciate il diario dov\'è': 'lascia', 'Tirate dritto verso le scale': 'va', 'Leggete il registro': 'esamina', '{eroe} mette mano alla gru': 'esamina' };
  for (const [t, atto] of Object.entries(casi)) assert.equal(T.attoDi(t), atto, t);
});

test('ogni scelta della campagna ha la sua azione, e non sono tutte uguali', () => {
  const conta = {}; let n = 0;
  for (const s of scene) for (const o of s.scelte || []) { const a = T.attoScelta(s.id, s.scelte, o.t); assert.ok(T.ATTI.includes(a), s.id + ': ' + a); conta[a] = (conta[a] || 0) + 1; n++; }
  assert.ok(conta.esamina / n < 0.45, `troppe scelte senza un verbo riconosciuto: ${conta.esamina} su ${n}`);
});

test('la regia parla di scene, scelte, azioni e disegni che esistono', () => {
  for (const [id, r] of Object.entries(R.SCENE)) {
    const s = perId.get(id); assert.ok(s, 'scena inesistente ' + id);
    if (r.chi) assert.ok(R.FIGURE[r.chi], id + ': figura inesistente ' + r.chi);
    for (const [i, a] of Object.entries(r.atti || {})) { assert.ok(s.scelte[i], `${id}: scelta ${i}`); assert.ok(T.ATTI.includes(a), id + ': ' + a); }
  }
  for (const f of Object.values(R.FIGURE)) for (const file of [f.file, f.parla].filter(Boolean)) assert.ok(fs.existsSync(path.join(__dirname, '../art', file + '.webp')), file);
});

const Q = require('../js/content/quadri_v2.js'), P5 = require('../js/passi.js');
const DISEGNI = [...Object.keys(Q.QUADRI), 'un_disegno_senza_quadro'];
const eroi = (n) => Array.from({ length: n }, (_, i) => ({ k: 'e' + i, metri: 1.2 + (i % 4) * 0.2 }));
const alPosto = (L, n) => { const E = eroi(n), p = T.postiEroi(L, E); return E.map((e) => ({ ...e, p: p[e.k] })); };

test('ogni quadro misura un disegno che esiste, e i suoi posti stanno sul pavimento', () => {
  for (const [nome, q] of Object.entries(Q.QUADRI)) {
    assert.ok(fs.existsSync(path.join(__dirname, '../art', nome + '.webp')), nome);
    const pav = P5.pavimento(q);
    assert.ok(q.pav.every((p) => p[1] > q.o), nome + ': pavimento sopra l\'orizzonte');
    assert.ok(pav.dentro(q.gruppo), nome + ': gruppo fuori dal pavimento');
  }
});

test('chi è più lontano è più piccolo, e a ogni metro si va e si torna senza errore', () => {
  for (const d of DISEGNI) {
    const pav = T.luogoDi('x', d).pav; assert.ok(pav.alta(95) > pav.alta(80), d);
    const p = [40, 90], q = pav.disegno(pav.mondo(p)); assert.ok(Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-6, d);
  }
});

test('da uno a otto eroi in ogni luogo: tutti sul pavimento, nessuno sopra un altro', () => {
  for (const d of DISEGNI) for (let n = 1; n <= 8; n++) {
    const L = T.luogoDi('x', d), E = alPosto(L, n);
    E.forEach((e, i) => { assert.ok(L.pav.dentro(e.p), `${d} in ${n}: ${e.p}`); E.slice(0, i).forEach((a) => assert.ok(L.pav.metri(a.p, e.p) > 0.2, `${d} in ${n}: ${a.k} e ${e.k} insieme`)); });
  }
});

test('le strade non attraversano muri né mobili: fuori si va solo all\'inizio o alla fine, da una porta', () => {
  for (const d of DISEGNI) for (const a of T.ATTI) for (const ok of [true, false]) {
    const L = T.luogoDi('x', d);
    for (const p of T.copione(a, ok, L, alPosto(L, 4), 'e0').filter((x) => x.via)) {
      const v = p.via; assert.ok(v.length > 1);
      v.slice(1, -1).forEach((q) => assert.ok(L.pav.dentro(q), `${d} ${a}: ${q}`));
      for (let i = 1; i < v.length; i++) if (L.pav.dentro(v[i - 1]) && L.pav.dentro(v[i])) for (let t = 0.1; t < 1; t += 0.1) {
        const q = [v[i - 1][0] + (v[i][0] - v[i - 1][0]) * t, v[i - 1][1] + (v[i][1] - v[i - 1][1]) * t];
        assert.ok(L.pav.dentro(q) || L.pav.metri(q, L.pav.vicino(q)) < 0.5, `${d} ${a}: ${q}`);
      }
    }
  }
});

test('riuscita e fallimento si vedono diversi e l\'azione finisce sempre', () => {
  for (const d of DISEGNI) for (const n of [1, 4, 8]) for (const a of T.ATTI) {
    const L = T.luogoDi('x', d), E = alPosto(L, n), si = T.copione(a, true, L, E, 'e0'), no = T.copione(a, false, L, E, 'e0');
    assert.notDeepEqual(si, no, a); assert.ok(si.length);
    for (const P of [si, no]) assert.ok(T.durata(P) > 800 && T.durata(P) < 9000, `${d} ${a} in ${n}: ${T.durata(P)}`);
  }
});

test('chi passa dietro la guardia passa più in fondo di lei e, se riesce, esce; se no resta', () => {
  const L = T.luogoDi('c01_lampade', 'scena_c01_lampade'), E = alPosto(L, 3), npc = L.pav.vicino(L.npc);
  const m = T.copione('dietro', true, L, E, 'e0').filter((p) => p.via);
  assert.ok(m.some((p) => p.via.at(-1)[1] < npc[1] - 0.5)); assert.equal(m.filter((p) => p.svanisce).length, 3);
  assert.ok(!T.copione('dietro', false, L, E, 'e0').some((p) => p.svanisce));
});

/* ---------- toccare un punto per camminarci ---------- */
test('chi cammina si ferma sul pavimento, mai sui muri né addosso a un altro', () => {
  for (const nome of Object.keys(Q.QUADRI)) {
    const L = T.luogoDi('x', nome), altri = Object.values(T.postiEroi(L, eroiDiProva(4)));
    for (let x = 0; x <= 100; x += 10) for (let y = 0; y <= 100; y += 10) {
      const q = T.libero(L, [x, y], altri); assert.ok(L.pav.dentro(q), `${nome}: toccando ${x},${y} si finisce fuori, in ${q}`);
      const via = L.pav.percorso(altri[0], q);
      for (let d = 0, m = L.pav.lunga(via); d < m; d += 0.2) { const p = L.pav.aMetri(via, d).p; assert.ok(L.pav.dentro(p) || Math.hypot(...L.pav.vicino(p).map((n, i) => n - p[i])) < 1.6, `${nome}: verso ${x},${y} si passa in ${p}`); }
    }
    const libera = T.libero(L, altri[0], altri); assert.ok(Math.min(...altri.map((o) => L.pav.metri(o, libera))) > 0.25, nome + ': due eroi nello stesso punto');
  }
});
const eroiDiProva = (n) => Array.from({ length: n }, (_, i) => ({ k: 'p' + i, metri: 1.75 }));

test('sotto il dito conta il corpo di chi è più vicino, non il riquadro del disegno', () => {
  const L = T.luogoDi('x', 'sfondo_07'), f = [{ k: 'a', p: [45, 86], metri: 1.75 }, { k: 'b', p: [46, 94], metri: 1.75 }];
  assert.equal(T.sotto(L, [45.5, 80], f).k, 'b'); assert.equal(T.sotto(L, [60, 80], f), null); assert.equal(T.sotto(L, [45, 99], f), null);
});

test('ogni eroe dipinto ha le gambe per camminare, davanti e di schiena', () => {
  const G = require('../js/gambe.js'), radice = path.join(__dirname, '..');
  const eroi = [['', '^(borin|lyra|maren|pip|vesper)-(fronte|retro)\\.webp$'], ['generici/', '-(fronte|retro)\\.webp$']]
    .flatMap(([d, re]) => fs.readdirSync(path.join(radice, 'art/scontro', d)).filter((f) => new RegExp(re).test(f)).map((f) => d + f.replace('.webp', '')));
  assert.equal(eroi.length, 10 + Object.keys(require('../js/dnd5e/data5e.js').RAZZE).length * 12);
  for (const n of eroi) {
    const m = G.FIGURE[n]; assert.ok(m, n + ': manca in passi_figure.js'); assert.ok(fs.existsSync(path.join(radice, 'art/passi', n + '.webp')), n + ': manca art/passi');
    assert.equal(m.s.length, 32, n); assert.ok(m.ys > 0.5 && m.ys < 1 && m.s.every((x) => x > 0 && x < 1), n + ': misure fuori dal disegno');
  }
});

test('il passo parte e finisce a piedi uniti, e il piede che regge resta a terra', () => {
  const { passo, giro, affonda } = require('../js/gambe.js');
  assert.equal(passo(0, 4, 1.75, 1, false).apre, 0); assert.equal(passo(4, 4, 1.75, 1, false).apre, 0);
  assert.ok(passo(2, 4, 1.75, 1, false).apre > passo(2, 4, 1.75, 0, false).apre, 'di lato la gamba si vede aprire di più');
  assert.ok(giro(1.2, false) < giro(1.8, false), 'chi è basso fa passi più corti'); assert.ok(giro(1.8, true) > giro(1.8, false));
  assert.equal(affonda([0, 0], [0, 0]), 0); assert.ok(affonda([0.3, 0], [-0.3, 0.4]) < 0, 'a gambe aperte il corpo scende');
});

test('in ogni scena della campagna c\'è una cosa da toccare, con una riga breve e sua', () => {
  const viste = new Map();
  for (const s of scene) {
    const riga = (R.SCENE[s.id] || {}).guarda || (s.ambiente || [])[0]; assert.ok(riga, s.id + ': niente da guardare');
    assert.ok(riga.length < 160, s.id + ': riga troppo lunga'); assert.ok(!viste.has(riga), s.id + ': stessa riga di ' + viste.get(riga)); viste.set(riga, s.id);
  }
});

test('chi rifiuta parla, chi parte cammina, chi lascia fare aspetta', () => {
  const casi = { 'Rifiutate il tè': 'parla', 'Andate verso Dhurgaal': 'va', 'Andate via senza rispondere': 'lascia', 'Lasciate che bruci': 'aspetta', 'Tornate a guardare la gabbia': 'esamina', 'Date fuoco alla tavola': 'brucia', 'Lasciate la torre subito': 'lascia' };
  for (const [t, atto] of Object.entries(casi)) assert.equal(T.attoDi(t), atto, t);
});
