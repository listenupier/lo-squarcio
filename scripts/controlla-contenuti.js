#!/usr/bin/env node
/* Controlla tutta la campagna senza giocarla. Errori = la partita si rompe o promette una cosa che non esiste. Avvisi = si gioca, ma va guardato.
   Uso: node scripts/controlla-contenuti.js [--tutto]   (esce con 1 se ci sono errori; --tutto elenca anche ogni avviso)
   Lo usa anche test/controllo-contenuti.test.js, quindi un errore ferma le prove. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = path.join(__dirname, '..') + path.sep;
globalThis.SQ_DATA = globalThis.SQ_DATA || require(R + 'js/data.js');
const SQ = require(R + 'js/rules.js'), C = require(R + 'js/campagna.js'), D5 = require(R + 'js/dnd5e/data5e.js'), NV = require(R + 'js/dnd5e/nemici-v2.js');
const MG = require(R + 'js/dnd5e/magia5e.js'), PV = require(R + 'js/dnd5e/privilegi5e.js'), STR = require(R + 'js/dnd5e/strade5e.js'), RP = require(R + 'js/dnd5e/reperti5e.js');

// la campagna come la vede il gioco
function carica() {
  const V2 = require(R + 'js/content/campagna_v2.js'), ctx = {};
  vm.createContext(ctx);
  for (const f of ['vault_v2_storia', 'png', 'varie']) vm.runInContext(fs.readFileSync(R + 'js/content/' + f + '.js', 'utf8'), ctx);
  const A = V2.adatta(ctx.SQ_VAULT_V2, NV);
  Object.assign(ctx, { SQ_STORIA1: { capitoli: A.capitoli, scene: A.scene }, SQ_STORIA2: { capitoli: [], scene: [], finali: A.finali }, SQ_STORIA3: { capitoli: [], scene: [] },
    SQ_EVENTI2: require(R + 'js/content/eventi_v2.js'), SQ_PERSONALI: require(R + 'js/content/personali_v2.js'), SQ_DONI: require(R + 'js/content/reperti_v2.js') });
  C.carica(ctx);
  return { capitoli: C.CAP, scene: [...A.scene, ...ctx.SQ_PERSONALI, ...ctx.SQ_EVENTI2, ...ctx.SQ_DONI] };
}

const SPECIALI = ['continua', 'fine_capitolo', 'fine_campagna'];
const VIETATE = /\b(Orlo|Taglio|Squarcio|terribile|misterios[oaie]|epic[oaie]|inquietant[ei])\b/;
const rami = (o) => [['ok', o.ok], ['ko', o.ko]].filter(([, e]) => e && typeof e === 'object');
const segniDi = (e) => [e.segno, ...(e.segni || [])].filter((x) => typeof x === 'string');
const elenco = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);

function controlla(dati = carica()) {
  const errori = [], avvisi = [], E = (dove, t) => errori.push(`${dove}: ${t}`), A = (tipo, dove, t) => avvisi.push({ tipo, dove, t });
  const { capitoli, scene } = dati, S = {};
  for (const s of scene) { if (S[s.id]) E(s.id, 'due scene con lo stesso nome'); S[s.id] = s; }
  const nemico = (id) => Boolean(NV.NEMICI[id] || NV.scheda(id));
  const oggetti = SQ.D.OGGETTI || {}, creati = new Set(), chiesti = new Map();
  const chiede = (r, dove) => { if (r) for (const x of [r.segno, r.nonSegno, ...(r.segni || [])].filter(Boolean)) if (!chiesti.has(x)) chiesti.set(x, dove); };

  for (const s of Object.values(S)) for (const o of s.scelte || []) for (const [, e] of rami(o)) segniDi(e).forEach((x) => creati.add(x));
  require(R + 'js/content/luoghi_v2.js').segni().forEach((x) => creati.add(x)); // nascono frugando (js/luogo5e.js)

  const abilita = {}; let prove = 0;
  for (const s of Object.values(S)) {
    const sc = s.scelte || [];
    if (!sc.length && !s.dono) E(s.id, 'nessuna scelta: la partita si ferma qui');
    else if (sc.every((o) => o.req)) A('nessuna scelta libera', s.id, 'ogni scelta chiede qualcosa: se manca tutto, il gioco offre comunque la prima');
    const testo = [s.titolo, s.testo, ...sc.map((o) => o.t), ...sc.flatMap((o) => rami(o).map(([, e]) => e.testo))].filter(Boolean).join(' ');
    const v = testo.match(VIETATE); if (v) A('parola da evitare', s.id, v[0]);
    chiede(s.req, s.id); for (const x of [...(s.varianti || []), ...(s.seguiti || [])]) chiede(x.req || x.se, s.id);
    sc.forEach((o, i) => {
      const dove = `${s.id}, scelta ${i + 1}`;
      chiede(o.req, dove);
      if (o.req && o.req.classe && !D5.CLASSI[o.req.classe]) E(dove, `classe inesistente ${o.req.classe}`);
      if (o.req && o.req.razza && !D5.RAZZE[o.req.razza]) E(dove, `razza inesistente ${o.req.razza}`);
      if (o.prova) {
        prove++;
        const a = o.prova.abilita;
        if (!['FOR', 'AGI', 'MEN'].includes(o.prova.stat)) E(dove, `prova senza caratteristica (${o.prova.stat}): la scena non si disegna`);
        if (a && !D5.ABILITA[a]) E(dove, `abilità inesistente ${a}`);
        if (!(o.prova.cd >= 5 && o.prova.cd <= 25)) E(dove, `difficoltà ${o.prova.cd} fuori misura`);
        abilita[a || o.prova.stat] = (abilita[a || o.prova.stat] || 0) + 1;
      }
      if (!rami(o).length && !o.vai) E(dove, 'non porta da nessuna parte');
      for (const [k, e] of [...rami(o), ['', o]]) {
        for (const d of elenco(e.vai)) if (!S[d] && !SPECIALI.includes(d) && !/^dono|^evento|^pers/.test(d)) E(dove, `${k} porta a ${d}, che non esiste`);
        for (const n of elenco(e.scontro)) if (!nemico(n)) E(dove, `nemico inesistente ${n}`);
        for (const g of elenco(e.oggetto)) if (!oggetti[g] && !RP.REPERTI[g] && !['caso', 'raro'].includes(g)) E(dove, `oggetto inesistente ${g}`);
      }
    });
    // qualunque cosa si scelga, riesca o no, si combatte
    const liberi = sc.filter((o) => !o.req || o.identita);
    if (liberi.length && liberi.every((o) => rami(o).length && rami(o).every(([, e]) => elenco(e.scontro).length))) A('scontro inevitabile', s.id, elenco(rami(liberi[0])[0][1].scontro).join(', '));
  }

  for (const [x, dove] of chiesti) if (!creati.has(x)) A('segno mai creato dalle scene', dove, x);

  // dal primo all'ultimo passo di ogni capitolo
  for (const c of capitoli) {
    const tappe = [...elenco(c.apertura), ...elenco(c.chiave).map((k) => k.scena || k), ...elenco(c.chiusura)];
    for (const t of tappe) if (!S[t]) E(c.id, `tappa ${t} inesistente`);
    const viste = new Set(), coda = tappe.filter((t) => S[t]);
    while (coda.length) { const id = coda.pop(); if (viste.has(id) || !S[id]) continue; viste.add(id); for (const o of S[id].scelte || []) for (const [, e] of [...rami(o), ['', o]]) coda.push(...elenco(e.vai)); }
    for (const id of Object.keys(S)) if (id.startsWith(c.id + '_') && !viste.has(id)) A('scena irraggiungibile', id, c.titolo);
    if (![...viste].some((id) => (S[id].scelte || []).some((o) => rami(o).some(([, e]) => ['fine_capitolo', 'fine_campagna'].includes(e.vai)) || ['fine_capitolo', 'fine_campagna'].includes(o.vai)))) E(c.id, 'il capitolo non finisce mai');
  }

  // regole: ogni classe e ogni razza giocabile è intera
  for (const [k, c] of Object.entries(D5.CLASSI)) {
    if (!PV.di(k, 1).length) A('classe senza poteri al primo livello', k, c.incantatore ? 'ha le magie' : c.nome);
    if (STR.perClasse(k).length < 2) A('classe con una strada sola', k, c.nome);
  }
  for (const [k, r] of Object.entries(D5.RAZZE)) for (const t of r.tratti || []) if (!t.desc) E(k, `tratto ${t.id} senza descrizione`);
  for (const sp of Object.values(D5.INCANTESIMI)) {
    if (!MG.utile(sp)) A('magia che nessuno può usare', sp.id, sp.nome);
    for (const k of sp.classi || []) if (!D5.CLASSI[k]) E(sp.id, `classe inesistente ${k}`);
  }
  for (let i = 0; i < SQ.D.STRATI.length; i++) {
    const capo = NV.capo(i); if (!capo) E(SQ.D.STRATI[i].n, 'strato senza capo');
    if (!NV.comuni(i).length) E(SQ.D.STRATI[i].n, 'strato senza nemici comuni');
  }
  for (const a of Object.keys(D5.ABILITA)) if (!abilita[a]) A('abilità mai chiesta nella storia', a, D5.ABILITA[a].nome);
  const prima = Object.entries(abilita).sort((a, b) => b[1] - a[1])[0];
  if (prima && prima[1] / prove > 0.2) A('una sola abilità decide troppo', prima[0], `${prima[1]} prove su ${prove}`);
  return { errori, avvisi, numeri: { scene: Object.keys(S).length, prove, abilita } };
}

module.exports = { carica, controlla };
if (require.main === module) {
  const r = controlla(), per = {};
  for (const a of r.avvisi) (per[a.tipo] = per[a.tipo] || []).push(a);
  console.log(`${r.numeri.scene} scene, ${r.numeri.prove} prove\n\nERRORI: ${r.errori.length}`);
  r.errori.forEach((e) => console.log('  ' + e));
  console.log(`\nAVVISI: ${r.avvisi.length}`);
  const tutto = process.argv.includes('--tutto');
  for (const [t, l] of Object.entries(per)) { console.log(`  ${t}: ${l.length}`); l.slice(0, tutto ? 999 : 4).forEach((a) => console.log(`    ${a.dove}: ${a.t}`)); if (!tutto && l.length > 4) console.log('    …'); }
  console.log('\nProve per abilità: ' + Object.entries(r.numeri.abilita).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', '));
  process.exit(r.errori.length ? 1 : 0);
}
