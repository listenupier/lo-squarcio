'use strict';
/* I segni per terra (segni5e.js): le quattro magie sul luogo, le tre strade che ci lavorano e i loro nodi. */
const test = require('node:test');
const assert = require('node:assert/strict');
globalThis.SQ_DATA = globalThis.SQ_DATA || require('../js/data.js');
const CB = require('../js/dnd5e/combat5e.js');
const CR = require('../js/dnd5e/creatura5e.js');
const CO = require('../js/dnd5e/condizioni5e.js');
const G = require('../js/dnd5e/griglia5e.js');
const R5 = require('../js/dnd5e/rules5e.js');
const MG = require('../js/dnd5e/magia5e.js');
const NV = require('../js/dnd5e/nemici-v2.js');
const PV = require('../js/dnd5e/privilegi5e.js');
const GU = require('../js/dnd5e/guardia5e.js');
const SG = require('../js/dnd5e/segni5e.js');
const DEMO = require('../js/scontro5e-demo.js');

const mappa = () => ({ cols: 12, rows: 9, celle: Array.from({ length: 9 }, () => Array(12).fill(0)) });
const ARMI = { mago: ['bastone'], ladro: ['stocco'], guerriero: ['mazza'], barbaro: ['mazza'], ranger: ['arco_lungo'], warlock: ['pugnale'], chierico: ['mazza'], stregone: ['pugnale'], bardo: ['stocco'], paladino: ['mazza'], druido: ['bastone'], monaco: ['bastone'], ecomante: ['pugnale'] };
const eroe = (classe, livello, x, y, extra = {}, id = 'a') => CR.daPg(Object.assign(R5.creaPg({ id, nome: id, razza: 'nano', classe, livello, stats: { FOR: 16, DES: 16, COS: 14, INT: 16, SAG: 14, CAR: 16 }, armi: ARMI[classe], incantesimi: extra.incantesimi || [] }), extra), { x, y });
const nemico = (x, y, uid = 'm1', extra = {}) => Object.assign(CR.daMostro(NV.scheda('sodd'), { x, y }, uid), { tratto: null, hp: 200, hpMax: 200, ca: 5, taglia: 'media' }, extra);
const scontro = (...creature) => { let i = 0; return CB.creaScontro({ mappa: mappa(), creature, rng: () => (i++ === 0 ? 0.99 : 0.02) }); };
const fai = (s, m, tiro = 0.5) => CB.azione(s, m, { rng: () => tiro });
const passa = (s) => { const r = s.round; for (let i = 0; i < 9 && s.round === r; i++) fai(s, { tipo: 'fine' }); };
const pulito = (r) => { for (const e of r.eventi) if (e.testo) assert.ok(!/undefined|NaN|null/.test(e.testo), e.testo); };
const inc = (id) => ({ incantesimi: [id] });

test('Cenere Viva: ferisce subito, brucia chi resta e chi passa, compagni compresi, e dopo tre giri si spegne', () => {
  const a = eroe('mago', 3, 2, 4, inc('cenere_viva')), m = nemico(6, 4), s = scontro(a, m);
  const r = fai(s, { tipo: 'incantesimo', id: 'cenere_viva', x: 6, y: 4 }, 0.02);
  assert.ok(r.ok, r.errore); pulito(r);
  assert.equal(SG.tutti(s).length, 5); assert.ok(m.hp < 200);
  const prima = a.hp;
  a.x = 4; const v = fai(s, { tipo: 'muovi', a: { x: 5, y: 4 } }); assert.ok(v.ok, v.errore);
  assert.ok(a.hp < prima, 'il fuoco non guarda in faccia nessuno');
  m.condizioni = [{ id: 'trattenuto' }]; const h = m.hp;
  passa(s); assert.ok(m.hp < h);
  passa(s); assert.equal(SG.tutti(s).length, 5); passa(s); assert.equal(SG.tutti(s).length, 0);
});

test('Pietre in Piedi: un muro di traverso che ferma passi e vista, e poi la casella torna libera', () => {
  const a = eroe('mago', 5, 2, 4, inc('pietre_in_piedi')), m = nemico(8, 4), s = scontro(a, m);
  const r = fai(s, { tipo: 'incantesimo', id: 'pietre_in_piedi', x: 5, y: 4 });
  assert.ok(r.ok, r.errore); pulito(r);
  for (const y of [3, 4, 5]) assert.equal(s.mappa.celle[y][5], 1);
  assert.equal(G.copertura(s.mappa, [], a, m).livello, 3);
  passa(s); passa(s);
  for (const y of [3, 4, 5]) assert.equal(s.mappa.celle[y][5], 0);
  assert.equal(fai(scontro(eroe('mago', 5, 2, 4, inc('pietre_in_piedi')), nemico(8, 4)), { tipo: 'incantesimo', id: 'pietre_in_piedi', x: 11, y: 8 }).errore, 'fuori_gittata');
});

test('Luce che Ricorda: costa Eco e dà vantaggio su chi è dentro, solo agli eroi', () => {
  const a = eroe('mago', 3, 5, 4, { ...inc('luce_che_ricorda'), san: 40 }), m = nemico(6, 4), s = scontro(a, m);
  assert.ok(fai(s, { tipo: 'incantesimo', id: 'luce_che_ricorda', x: 6, y: 4 }).ok);
  assert.equal(a.san, 37);
  s.turno.azione = true;
  const r = fai(s, { tipo: 'attacca', bersaglio: 'm1', attacco: a.attacchi[0].id });
  assert.ok(r.eventi.find((e) => e.tipo === 'attacco').motivi.includes('la luce lo tradisce'));
  assert.equal(SG.vantaggio(s.mappa, m, a), null);
});

test('Terra che Beve: costa Vita, rallenta, e il Sangue dei nemici torna a chi l\'ha lanciata, con un tetto a giro', () => {
  const a = eroe('warlock', 3, 5, 4, inc('terra_che_beve')), m = nemico(6, 4), s = scontro(a, m), hp = a.hp;
  assert.ok(fai(s, { tipo: 'incantesimo', id: 'terra_che_beve', x: 6, y: 4 }).ok);
  assert.equal(a.hp, hp - 3); assert.ok(G.difficile(s.mappa, '7,4'));
  a.hp = 5; SG.beve(s, m, 40, [], { emetti() {} }); assert.equal(a.hp, 11);
  SG.beve(s, m, 40, [], { emetti() {} }); assert.equal(a.hp, 11);
  passa(s); passa(s); passa(s); assert.ok(!G.difficile(s.mappa, '7,4'));
  a.hp = 3; s.turno.azione = true;
  assert.equal(MG.elenco(s, a).find((x) => x.id === 'terra_che_beve').motivo, 'prezzo');
});

test('Argine: spinge, chi sbatte si fa male, Travolgi porta nel fuoco, i capi restano dove sono', () => {
  const a = eroe('guerriero', 6, 4, 4, { strada: 'argine' }), m = nemico(5, 4), s = scontro(a, m);
  let r = fai(s, { tipo: 'attacca', bersaglio: 'm1', attacco: 'mazza' });
  assert.ok(r.ok); pulito(r); assert.equal(m.x, 6);
  m.x = 5; SG.metti(s, 'brace', [[7, 4]], a, 2); s.turno.azione = true;
  r = fai(s, { tipo: 'potere', id: 'str_argine', bersaglio: 'm1' });
  assert.ok(r.ok, r.errore); pulito(r); assert.equal(m.x, 8); assert.ok(r.eventi.some((e) => /passa nel fuoco/.test(e.testo || '')));
  const H = { emetti() {}, infliggi: (z, q, b, d) => { b.hp -= d; return { inflitti: d }; }, calpesta() {} };
  m.x = 11; const h = m.hp; assert.equal(SG.spingi(s, a, m, 2, [], () => 0.5, H, { x: 10, y: 4 }), 0); assert.ok(m.hp < h);
  m.ruolo = 'capo'; m.x = 5; assert.equal(SG.spingi(s, a, m, 2, [], () => 0.5, H), 0);
});

test('Argine, i nodi: colpo pieno e guardia anche fuori dai luoghi a stanze, e solo per chi li ha', () => {
  const nodi = ['mano_pesante', 'contro_il_muro', 'mai_scoperto'], b = eroe('guerriero', 10, 4, 5, {}, 'b');
  const a = eroe('guerriero', 10, 4, 4, { strada: 'argine', nodi }), m = nemico(5, 4), s = scontro(a, b, m);
  assert.equal(GU.guardie(s, a).length, 3); assert.equal(GU.guardie(s, b).length, 0);
  fai(s, { tipo: 'attacca', bersaglio: 'm1', attacco: 'mazza' }, 0.9);
  assert.ok(GU.effetti(s, a).some((e) => e.id === 'atterra'));
  assert.ok(DEMO.vista({ scontro: s, log: [], eventi: [], modo: null, selezione: null }).azioni.some((x) => x.k === 'pie:atterra'));
  assert.ok(fai(s, { tipo: 'pieno', id: 'atterra' }).ok); assert.ok(CO.ha(m, 'prono'));
});

test('Argine, livello 10: chi viene colpito mentre se ne va resta fermo', () => {
  const a = eroe('guerriero', 10, 5, 4, { strada: 'argine' }), m = nemico(4, 4), s = scontro(m, a);
  a.reazione = true;
  const r = fai(s, { tipo: 'muovi', a: { x: 1, y: 4 } }, 0.6);
  assert.ok(r.ok, r.errore); assert.equal(m.x, 4); assert.equal(s.turno.movimento, 0);
});

test('Filo teso: lascia lacci camminando, il nemico ci cade, lo Strappo ce lo trascina', () => {
  const a = eroe('ladro', 6, 3, 4, { strada: 'filo_teso', nodi: ['ai_suoi_piedi', 'filo_unto'] }), m = nemico(6, 4), s = scontro(a, m);
  assert.ok(fai(s, { tipo: 'muovi', a: { x: 3, y: 5 } }).ok);
  assert.deepEqual(SG.tutti(s).map((q) => [q.t, q.x, q.y]), [['laccio', 3, 4]]);
  fai(s, { tipo: 'muovi', a: { x: 2, y: 5 } }); assert.equal(SG.tutti(s).length, 1, 'uno a turno');
  assert.equal(fai(s, { tipo: 'potere', id: 'str_filo_teso' }).errore, 'niente_lacci');
  m.x = 5;
  const r = fai(s, { tipo: 'potere', id: 'str_filo_teso' }, 0.02);
  assert.ok(r.ok, r.errore); pulito(r); assert.deepEqual([m.x, m.y], [3, 4]); assert.ok(CO.ha(m, 'prono')); assert.ok(m.hp < 200);
  assert.ok(SG.qui(s.mappa, 'brace', 3, 4) && !SG.qui(s.mappa, 'laccio', 3, 4));
  s.turno.bonus = true; m.condizioni = [];
  assert.ok(fai(s, { tipo: 'potere', id: 'nodo_ai_suoi_piedi', bersaglio: 'm1' }).ok);
  fai(s, { tipo: 'fine' }); const v = fai(s, { tipo: 'muovi', a: { x: 6, y: 4 } }, 0.02);
  assert.ok(v.ok, v.errore); assert.equal(m.x, 4, 'si ferma dove cade');
});

test('Scriba dei luoghi: il fuoco resta sotto chi ferisce, il Richiamo lo fa scoppiare, al 10 non brucia i suoi', () => {
  const con = (livello, nodi = []) => { const a = eroe('mago', livello, 3, 4, { strada: 'scriba_luoghi', nodi, ...inc('dardo_fuoco') }), m = nemico(6, 4), s = scontro(a, m); fai(s, { tipo: 'incantesimo', id: 'dardo_fuoco', bersaglio: 'm1' }, 0.6); return { a, m, s }; };
  const { s, m } = con(6), h = m.hp;
  assert.ok(SG.qui(s.mappa, 'brace', 6, 4));
  const r = fai(s, { tipo: 'potere', id: 'str_scriba_luoghi' }); assert.ok(r.ok, r.errore); pulito(r);
  assert.ok(m.hp < h); assert.equal(SG.tutti(s).length, 0);
  const z = con(10, ['inchiostro_lento', 'riga_larga', 'non_si_cancella']);
  fai(z.s, { tipo: 'potere', id: 'str_scriba_luoghi' }); assert.equal(SG.tutti(z.s).length, 1);
  assert.equal(SG.forma(z.a, 'cenere_viva', 6, 4).length, 9); assert.equal(SG.forma(z.a, 'pietre_in_piedi', 6, 4).length, 5);
  const hp = z.a.hp; SG.metti(z.s, 'brace', [[3, 5]], z.a, 2); fai(z.s, { tipo: 'muovi', a: { x: 3, y: 5 } }); assert.equal(z.a.hp, hp);
});

test('due strade insieme: il guerriero spinge nel laccio del ladro', () => {
  const a = eroe('guerriero', 6, 4, 4, { strada: 'argine' }), b = eroe('ladro', 6, 2, 2, { strada: 'filo_teso' }, 'b'), m = nemico(5, 4), s = scontro(a, b, m);
  SG.metti(s, 'laccio', [[6, 4]], b, 9);
  const r = fai(s, { tipo: 'potere', id: 'str_argine', bersaglio: 'm1' }, 0.3);
  assert.ok(r.ok, r.errore); pulito(r); assert.equal(m.x, 6); assert.ok(CO.ha(m, 'prono'));
});

test('sul telefono: primo tocco mostra le caselle, secondo lancia, e i segni arrivano a chi disegna', () => {
  const a = eroe('mago', 3, 2, 4, inc('cenere_viva')), m = nemico(6, 4), s = scontro(a, m), d = { scontro: s, log: [], eventi: [], modo: null, selezione: null };
  DEMO.bottone(d, 'inc:cenere_viva', { rng: () => 0.5 });
  assert.ok(DEMO.vista(d).celleMovimento.length > 20);
  assert.match(DEMO.tocca(d, { x: 6, y: 4 }, { rng: () => 0.5 }).messaggio, /5 caselle, con dentro/);
  assert.deepEqual([DEMO.vista(d).celleMovimento.length, DEMO.vista(d).celleAttacco.length], [5, 1]);
  DEMO.tocca(d, { x: 6, y: 4 }, { rng: () => 0.5 });
  assert.equal(DEMO.vista(d).segni.length, 5); assert.deepEqual(JSON.parse(JSON.stringify(s.mappa.segni)), s.mappa.segni);
});

test('scontri interi con i mostri che giocano da soli: nessun errore e la mappa torna com\'era', () => {
  for (let k = 1; k < 25; k++) {
    let seme = k * 7919; const rng = () => { seme = (seme * 16807) % 2147483647; return (seme - 1) / 2147483646; };
    const a = eroe('mago', 6, 2, 4, { strada: 'scriba_luoghi', incantesimi: ['cenere_viva', 'pietre_in_piedi', 'luce_che_ricorda', 'dardo_fuoco'] }), b = eroe('ladro', 6, 3, 5, { strada: 'filo_teso' }, 'b');
    const s = CB.creaScontro({ mappa: mappa(), creature: [a, b, nemico(8, 4, 'm1', { hp: 60 }), nemico(9, 5, 'm2', { hp: 60 })], rng }), d = { scontro: s, log: [], eventi: [], modo: null, selezione: null };
    for (let g = 0; g < 40 && !s.finito; g++) {
      const c = CB.attivo(s);
      if (c.lato === 'pg') { const m = Object.values(s.creature).find((o) => o.lato !== 'pg' && o.stato === 'attivo'); if (c === a) for (const id of ['pietre_in_piedi', 'cenere_viva', 'luce_che_ricorda', 'dardo_fuoco']) CB.azione(s, { tipo: 'incantesimo', id, x: m.x - (id === 'pietre_in_piedi' ? 1 : 0), y: m.y, bersaglio: m.id }, { rng }); DEMO.giocaAssente(d, rng); if (!s.finito && CB.attivo(s) === c) CB.azione(s, { tipo: 'fine' }, { rng }); }
      else DEMO.giocaMostri(d, rng);
      for (const o of Object.values(s.creature)) if (o.stato === 'attivo') assert.ok(o.x >= 0 && o.y >= 0 && o.x < 12 && o.y < 9 && !s.mappa.celle[o.y][o.x], 'nessuno dentro una pietra');
    }
    SG.togli(s, () => true);
    assert.equal(s.mappa.celle.flat().reduce((t, x) => t + x, 0), 0);
  }
});

test('nel luogo a stanze: fuoco vero, luce sul buio e sui punti da cercare, pietre che poi ricadono', () => {
  const L5 = require('../js/scontro5e-live.js'), RV = require('../js/content/ritmo_v2.js');
  const p = R5.creaDaArchetipo('scintilla', { id: 'p0', livello: 5 });
  Object.assign(p, { v5e: true, stato: 'ok', owner: 'd0', incantesimi: ['cenere_viva', 'luce_che_ricorda', 'pietre_in_piedi'] });
  const S = { strato: 0, membri: ['p0'], pgs: { p0: p }, log: [] };
  L5.avvia(S, [['sodd']], 'evento', { seed: 5, variante: RV.OBIETTIVI.c02 });
  const s = S.combat5e.scontro, c = Object.values(s.creature).find((x) => x.lato === 'pg'), k = s.mappa.stanze[c.y][c.x];
  s.idx = s.ordine.indexOf(c.id);
  const lancia = (id) => {
    s.turno.azione = true;
    for (let y = 0; y < s.mappa.rows; y++) for (let x = 0; x < s.mappa.cols; x++) if (s.mappa.stanze[y][x] === k && G.distanza(c, { x, y }) === 3) { const r = fai(s, { tipo: 'incantesimo', id, x, y }); if (r.ok) { pulito(r); return true; } }
    return false;
  };
  s.esplora.buie = [k];
  assert.ok(lancia('luce_che_ricorda')); assert.ok(!s.esplora.buie.includes(k));
  const muri = s.mappa.celle.flat().filter(Boolean).length;
  assert.ok(lancia('pietre_in_piedi')); assert.ok(s.mappa.celle.flat().filter(Boolean).length > muri);
  SG.togli(s, (q) => q.t === 'pietra'); assert.equal(s.mappa.celle.flat().filter(Boolean).length, muri);
  assert.ok(lancia('cenere_viva')); assert.ok(s.esplora.fuochi.length > 0); assert.equal(SG.tutti(s).filter((q) => q.t === 'brace').length, 0);
});

test('Crepa: il colpo spacca il pavimento, il Balzo scavalca, la crepa ferisce a fine giro', () => {
  const a = eroe('barbaro', 10, 4, 4, { strada: 'crepa', nodi: ['pavimento_marcio', 'a_gambe_all_aria'] }), m = nemico(5, 4), z = nemico(9, 4, 'm2'), s = scontro(a, m, z);
  fai(s, { tipo: 'attacca', bersaglio: 'm1', attacco: 'mazza' });
  assert.equal(SG.tutti(s).filter((q) => q.t === 'crepa').length, 5); assert.ok(G.difficile(s.mappa, '5,4'));
  const r = fai(s, { tipo: 'potere', id: 'str_crepa', bersaglio: 'm2' }, 0.02);
  assert.ok(r.ok, r.errore); pulito(r); assert.equal(G.distanza(a, z), 1); assert.ok(z.hp < 200 && CO.ha(z, 'prono')); assert.ok(SG.qui(s.mappa, 'crepa', 9, 4));
  const h = z.hp; z.condizioni.push({ id: 'trattenuto' }); passa(s); assert.ok(z.hp < h);
  passa(s); passa(s); assert.ok(!G.difficile(s.mappa, '5,4'));
});

test('due segni che rallentano nella stessa casella: finito uno resta l\'altro', () => {
  const a = eroe('mago', 3, 1, 1), s = scontro(a, nemico(9, 7));
  SG.metti(s, 'crepa', [[5, 5]], a, 1); SG.metti(s, 'sete', [[5, 5]], a, 3);
  SG.togli(s, (q) => q.t === 'crepa'); assert.ok(G.difficile(s.mappa, '5,5'));
  SG.togli(s, () => true); assert.ok(!G.difficile(s.mappa, '5,5'));
});

test('Corda corta: tira, lega due nemici, la ferita passa una volta sola, lo Strattone li fa sbattere', () => {
  const a = eroe('ranger', 10, 1, 4, { strada: 'corda_corta', nodi: ['tira_forte', 'strattone'] }), m = nemico(6, 4), z = nemico(9, 4, 'm2'), s = scontro(a, m, z);
  const arco = a.attacchi.find((x) => x.tipo === 'distanza');
  assert.ok(fai(s, { tipo: 'attacca', bersaglio: 'm1', attacco: arco.id }).ok); assert.equal(m.x, 4);
  assert.equal(fai(s, { tipo: 'potere', id: 'nodo_strattone' }).errore, 'niente_corda');
  let r = fai(s, { tipo: 'potere', id: 'str_corda_corta', bersaglio: 'm1' }); assert.ok(r.ok, r.errore); pulito(r);
  assert.equal(SG.vista(s).filter((q) => q.t === 'corda').length, 1); assert.doesNotThrow(() => JSON.stringify(s));
  const h = [m.hp, z.hp]; s.turno.azione = true; s.turno.attacchiRimasti = 0;
  fai(s, { tipo: 'attacca', bersaglio: 'm1', attacco: arco.id });
  assert.equal(h[1] - z.hp, Math.floor((h[0] - m.hp) / 2));
  s.turno.bonus = true; r = fai(s, { tipo: 'potere', id: 'nodo_strattone' }); assert.ok(r.ok, r.errore); pulito(r); assert.equal(G.distanza(m, z), 1);
  m.hp = 1; const zh = z.hp; s.turno.azione = true; s.turno.attacchiRimasti = 0;
  fai(s, { tipo: 'attacca', bersaglio: 'm1', attacco: arco.id }); assert.equal(m.stato, 'morto'); assert.ok(z.hp < zh); assert.ok(CO.ha(z, 'trattenuto'));
  assert.equal(SG.vista(s).filter((q) => q.t === 'corda').length, 0);
});

test('Patto della soglia: chi ci entra torna da dove era partito; lo Scambio mette il nemico nel fuoco, i capi no', () => {
  const a = eroe('warlock', 10, 4, 4, { strada: 'patto_soglia', nodi: ['soglia_fredda', 'porta_fuori'] }), b = eroe('ladro', 5, 9, 7, {}, 'b'), m = nemico(7, 4), s = scontro(a, m, b);
  assert.ok(fai(s, { tipo: 'muovi', a: { x: 3, y: 4 } }).ok); assert.ok(SG.qui(s.mappa, 'soglia', 4, 4));
  SG.metti(s, 'brace', [[3, 4]], b, 3);
  let r = fai(s, { tipo: 'potere', id: 'str_patto_soglia', bersaglio: 'm1' }); assert.ok(r.ok, r.errore); pulito(r);
  assert.deepEqual([a.x, m.x], [7, 3]); assert.ok(m.hp < 200 && CO.ha(m, 'spaventato'));
  s.turno.bonus = true; r = fai(s, { tipo: 'potere', id: 'nodo_porta_fuori', bersaglio: 'b' }); assert.ok(r.ok, r.errore); assert.deepEqual([a.x, a.y, b.x, b.y], [9, 7, 7, 4]); assert.ok(b.hpTemp > 0);
  while (CB.attivo(s) !== m) fai(s, { tipo: 'fine' });
  r = fai(s, { tipo: 'muovi', a: { x: 4, y: 4 } }, 0.02); assert.ok(r.ok, r.errore); pulito(r); assert.equal(m.x, 3, 'la soglia lo rimanda indietro'); assert.ok(!SG.qui(s.mappa, 'soglia', 4, 4));
  assert.ok(r.eventi.some((e) => e.tipo === 'muovi' && e.x === 4));
  m.ruolo = 'capo'; while (CB.attivo(s) !== a) fai(s, { tipo: 'fine' });
  a.poteri.str_patto_soglia = 1; a.x = 5; a.y = 6; assert.equal(fai(s, { tipo: 'potere', id: 'str_patto_soglia', bersaglio: 'm1' }).errore, 'bersaglio_non_valido');
});

test('Rintocco: chi viene curato sta su terra sacra, la campana cura i suoi e ferisce i nemici per tre giri', () => {
  const a = eroe('chierico', 10, 4, 4, { strada: 'rintocco', nodi: ['terra_larga', 'bronzo_pesante'], ...inc('cura_ferite') }), b = eroe('ladro', 5, 4, 5, {}, 'b'), m = nemico(7, 4), s = scontro(a, m, b);
  b.hp = 5;
  let r = fai(s, { tipo: 'incantesimo', id: 'cura_ferite', bersaglio: 'b' }); assert.ok(r.ok, r.errore); pulito(r);
  assert.equal(SG.tutti(s).filter((q) => q.t === 'sacro').length, 5); assert.ok(SG.svantaggio(s.mappa, m, b)); assert.ok(SG.svantaggio(s.mappa, m, a)); assert.equal(SG.svantaggio(s.mappa, a, m), null);
  r = fai(s, { tipo: 'potere', id: 'str_rintocco' }); assert.ok(r.ok, r.errore); pulito(r); assert.ok(SG.qui(s.mappa, 'campana', 4, 4));
  m.condizioni.push({ id: 'trattenuto' }, { id: 'stordito' }); a.hp = 5; b.hp = 5;
  for (let i = 1; i <= 3; i++) { const h = m.hp; passa(s); assert.ok(m.hp < h, 'giro ' + i); assert.ok(a.hp >= 5 + 7 * i, 'cura al giro ' + i); }
  assert.ok(CO.ha(m, 'spaventato')); assert.equal(SG.tutti(s).filter((q) => q.t === 'campana').length, 0);
  const h = m.hp; passa(s); assert.equal(m.hp, h);
});

test('Miccia: una carica per turno, fino a tre; esplodono insieme anche da lontano; chi cade carico le passa', () => {
  const a = eroe('stregone', 10, 1, 1, { strada: 'miccia', nodi: ['conduce', 'calamita'], ...inc('dardo_fuoco') }), g = eroe('guerriero', 5, 5, 4, {}, 'g'), m = nemico(6, 4), z = nemico(8, 4, 'm2'), s = scontro(a, m, z, g);
  assert.equal(fai(s, { tipo: 'potere', id: 'str_miccia' }).errore, 'niente_cariche');
  const spara = () => { s.turno.azione = true; const r = fai(s, { tipo: 'incantesimo', id: 'dardo_fuoco', bersaglio: 'm1' }); assert.ok(r.ok, r.errore); pulito(r); };
  spara(); spara(); assert.equal(m.cariche.n, 1);
  for (let i = 0; i < 4; i++) { s.turno.carica = false; spara(); } assert.equal(m.cariche.n, 3); assert.equal(SG.vista(s).filter((q) => q.t === 'fulmine')[0].n, 3); assert.doesNotThrow(() => JSON.stringify(s));
  const h = [m.hp, z.hp, g.hp], r = fai(s, { tipo: 'potere', id: 'str_miccia' }); assert.ok(r.ok, r.errore); pulito(r);
  assert.ok(m.hp < h[0] && z.hp < h[1], 'la Calamita ha tirato vicino il secondo'); assert.equal(z.x, 7); assert.equal(g.hp, h[2], 'i compagni no'); assert.ok(!m.cariche);
  m.cariche = { n: 2, di: 'a' }; while (CB.attivo(s) !== g) fai(s, { tipo: 'fine' });
  g.x = m.x - 1; g.y = m.y; const zh = z.hp; fai(s, { tipo: 'attacca', bersaglio: 'm1', attacco: 'mazza' }); assert.ok(z.hp < zh, 'la scintilla salta');
  m.hp = 1; s.turno.azione = true; s.turno.attacchiRimasti = 0; fai(s, { tipo: 'attacca', bersaglio: 'm1', attacco: 'mazza' });
  assert.equal(m.stato, 'morto'); assert.equal(z.cariche.n, 2);
});

test('Canto storto: la nota toglie la reazione e fa barcollare; chi balla cammina e colpisce i suoi; i capi no', () => {
  const a = eroe('bardo', 10, 1, 4, { strada: 'canto_storto', nodi: ['barcolla', 'quadriglia'] }), m = nemico(2, 4), z = nemico(6, 4, 'm2'), y = nemico(6, 5, 'm3'), s = scontro(a, m, z, y);
  let r = fai(s, { tipo: 'attacca', bersaglio: 'm1', attacco: 'stocco' }); assert.ok(r.ok, r.errore); pulito(r);
  assert.equal(m.reazione, false); assert.equal(m.x, 3);
  assert.equal(CB.azione(s, { tipo: 'potere', id: 'str_canto_storto', bersaglio: 'a' }, { rng: () => 0.5 }).errore, 'bersaglio_non_valido');
  // primo tiro basso (non resiste), poi colpi alti
  let i = 0; const h = [z.hp, y.hp]; r = CB.azione(s, { tipo: 'potere', id: 'str_canto_storto', bersaglio: 'm1' }, { rng: () => (i++ ? 0.8 : 0.02) }); assert.ok(r.ok, r.errore); pulito(r);
  assert.ok(m.x > 3, 'si è mosso'); assert.ok(z.hp < h[0] || y.hp < h[1]); assert.ok(CO.ha(a, 'mira'));
  a.poteri.str_canto_storto = 1; s.turno.bonus = true; m.ruolo = 'capo'; assert.equal(fai(s, { tipo: 'potere', id: 'str_canto_storto', bersaglio: 'm1' }).errore, 'bersaglio_non_valido');
});

test('Voto del confine: accende il nemico colpito, la linea ferma chi passa anche se spinto, i capi si feriscono e basta', () => {
  const a = eroe('paladino', 10, 3, 4, { strada: 'confine', nodi: ['linea_lunga', 'finche_reggo'] }), g = eroe('guerriero', 5, 6, 4, {}, 'g'), m = nemico(7, 4), s = scontro(a, m, g);
  let r = fai(s, { tipo: 'potere', id: 'str_confine', bersaglio: 'm1' }); assert.ok(r.ok, r.errore); pulito(r);
  const l = SG.tutti(s).filter((q) => q.t === 'confine'); assert.equal(l.length, 7); assert.ok(l.every((q) => q.x === 4)); assert.equal(m.hp, 200);
  while (CB.attivo(s) !== m) fai(s, { tipo: 'fine' }); g.x = 9; g.y = 8;
  r = fai(s, { tipo: 'muovi', a: { x: 3, y: 5 } }, 0.02); assert.ok(r.ok, r.errore); pulito(r); assert.equal(m.x, 4); assert.ok(m.hp < 200 && CO.ha(m, 'prono'));
  while (CB.attivo(s) !== a) fai(s, { tipo: 'fine' });
  r = fai(s, { tipo: 'attacca', bersaglio: 'm1', attacco: 'mazza' }); assert.ok(r.ok, r.errore); pulito(r); assert.ok(SG.vantaggio(s.mappa, a, m));
  m.condizioni = []; m.x = 5; m.y = 4; const h = m.hp, ev = [], H = { emetti: (z, e, x) => e.push(x), infliggi: (z, c, o, q) => { o.hp -= q; }, calpesta: () => {}, ferisci: () => {} };
  SG.spingi(s, a, m, 2, ev, () => 0.02, H, { x: 6, y: 4 }); assert.equal(m.x, 4); assert.ok(m.hp < h);
  m.ruolo = 'capo'; m.condizioni = []; assert.equal(SG.scatta(s, m, { x: 5, y: 4 }, { x: 4, y: 4 }, ev, () => 0.02, H), false);
});

test('Semina: un seme a turno, sbocciano insieme, tengono i nemici e curano i compagni, poi restano i rovi', () => {
  const a = eroe('druido', 10, 1, 1, { strada: 'semina', nodi: ['semi_vivi'], ...inc('dardo_fuoco') }), b = eroe('ladro', 5, 7, 5, {}, 'b'), m = nemico(6, 4), z = nemico(10, 7, 'm2'), s = scontro(a, m, z, b);
  assert.equal(fai(s, { tipo: 'potere', id: 'str_semina' }).errore, 'niente_semi');
  let r = fai(s, { tipo: 'incantesimo', id: 'dardo_fuoco', bersaglio: 'm1' }); assert.ok(r.ok, r.errore); pulito(r); assert.ok(SG.qui(s.mappa, 'seme', 6, 4));
  b.hp = 5; const h = [m.hp, z.hp]; r = fai(s, { tipo: 'potere', id: 'str_semina' }, 0.02); assert.ok(r.ok, r.errore); pulito(r);
  assert.ok(m.hp < h[0] && CO.ha(m, 'trattenuto')); assert.equal(z.hp, h[1]); assert.equal(b.hp, 14); assert.ok(!SG.qui(s.mappa, 'seme', 6, 4));
  assert.equal(SG.tutti(s).filter((q) => q.t === 'rovo').length, 5); assert.ok(G.difficile(s.mappa, '6,4'));
  m.condizioni.push({ id: 'stordito' }); const k = m.hp; passa(s); assert.ok(m.hp < k); passa(s); passa(s); assert.ok(!G.difficile(s.mappa, '6,4'));
  while (CB.attivo(s) !== a) fai(s, { tipo: 'fine' });
  m.hp = 1; m.x = 8; m.y = 2; s.turno.seme = true; fai(s, { tipo: 'incantesimo', id: 'dardo_fuoco', bersaglio: 'm1' }, 0.7); assert.equal(m.stato, 'morto'); assert.ok(SG.qui(s.mappa, 'seme', 8, 2));
});

test('Corrente: attraversa chi è in fila, porta il fuoco, se li trascina dietro; un muro lo ferma', () => {
  const a = eroe('monaco', 10, 2, 4, { strada: 'corrente', nodi: ['vento_largo', 'porta_fuoco'] }), m = nemico(4, 4), z = nemico(5, 5, 'm2'), s = scontro(a, m, z);
  SG.metti(s, 'brace', [[3, 4]], a, 3);
  let r = fai(s, { tipo: 'potere', id: 'str_corrente', bersaglio: 'm1' }); assert.ok(r.ok, r.errore); pulito(r);
  assert.deepEqual([a.x, a.y], [5, 4]); assert.equal(a.hp, a.hpMax); assert.ok(m.hp < 200 && z.hp < 200); assert.ok(SG.qui(s.mappa, 'brace', 4, 4));
  const passi = s.turno.movimento; r = fai(s, { tipo: 'attacca', bersaglio: 'm1', attacco: 'bastone' }); assert.ok(r.ok, r.errore); assert.equal(s.turno.movimento, passi + 2); assert.ok(s.turno.disimpegno);
  a.poteri.str_corrente = 1; s.turno.bonus = true; s.mappa.celle[4][3] = 1; assert.equal(fai(s, { tipo: 'potere', id: 'str_corrente', bersaglio: 'm1' }).errore, 'bersaglio_non_valido');
  s.mappa.celle[4][3] = 0; SG.togli(s, () => true); a.x = 1; m.x = 4; z.x = 5; z.y = 4; r = fai(s, { tipo: 'potere', id: 'str_corrente', bersaglio: 'm1' }); assert.ok(r.ok, r.errore); pulito(r); assert.equal(a.x, 6, 'passa anche il secondo');
});

test('Ferita resa: le ferite degli eroi tornano a chi porta il conto, fino al tetto; se cade passa a un altro', () => {
  const a = eroe('ecomante', 10, 1, 4, { strada: 'ferita_resa', nodi: [] }), m = nemico(2, 4), z = nemico(9, 4, 'm2'), s = scontro(a, m, z);
  const voci = a.voci; let r = fai(s, { tipo: 'potere', id: 'str_ferita_resa', bersaglio: 'm1' }); assert.ok(r.ok, r.errore); pulito(r); assert.equal(SG.vista(s).filter((q) => q.t === 'conto').length, 1); assert.doesNotThrow(() => JSON.stringify(s));
  while (CB.attivo(s) !== m) fai(s, { tipo: 'fine' });
  const h = [a.hp, m.hp]; r = fai(s, { tipo: 'attacca', bersaglio: 'a', attacco: m.attacchi[0].id }, 0.8); assert.ok(r.ok, r.errore); pulito(r);
  assert.ok(a.hp < h[0]); assert.equal(h[1] - m.hp, Math.min(30, h[0] - a.hp)); assert.equal(a.voci, Math.min(5, voci + 1));
  m.hp = 1; a.hp = a.hpMax; m.conto.resto = 9; s.turno.azione = true; s.turno.attacchiRimasti = 0; r = fai(s, { tipo: 'attacca', bersaglio: 'a', attacco: m.attacchi[0].id }, 0.8); pulito(r);
  assert.equal(m.stato, 'morto'); assert.equal(z.conto.di, 'a');
});
