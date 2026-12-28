#!/usr/bin/env node
/* Misura la difficoltà: gioca da solo scontri della campagna con gruppi diversi e conta le sconfitte, senza e con armi speciali.
   Uso: [DUREZZA=1.5] node scripts/misura-scontri.js [partite per caso, 40] [gruppo, tutti] [strati, 0-11]
   Il giocatore simulato è discreto, non bravo: usa poteri e magie, cura chi è a terra, non si coordina. I numeri servono per confronti,
   non come previsione di quanto perderanno le persone. */
'use strict';
const R = require('path').join(__dirname, '../js/');
globalThis.SQ_DATA = require(R + 'data.js');
const L5 = require(R + 'scontro5e-live.js'), CB = require(R + 'dnd5e/combat5e.js'), G = require(R + 'dnd5e/griglia5e.js');
const R5 = require(R + 'dnd5e/rules5e.js'), D5 = require(R + 'dnd5e/data5e.js'), MG = require(R + 'dnd5e/magia5e.js'), PV = require(R + 'dnd5e/privilegi5e.js');
const NV = require(R + 'dnd5e/nemici-v2.js'), RP = require(R + 'dnd5e/reperti5e.js'), SP = require(R + 'dnd5e/armi-speciali5e.js');
const ST = require(R + 'dnd5e/stanza5e.js'), STR = require(R + 'dnd5e/strade5e.js');
const DEMO = require(R + 'scontro5e-demo.js'), CR = require(R + 'dnd5e/creatura5e.js');

const KIT = {
  guerriero: ['nano', { FOR: 16, COS: 15, DES: 12, SAG: 10, INT: 8, CAR: 10 }, ['spada_lunga'], 'cotta_maglia', true],
  barbaro: ['orco', { FOR: 16, COS: 15, DES: 14, SAG: 10, INT: 8, CAR: 8 }, ['ascia_bipenne'], null, false],
  paladino: ['umano', { FOR: 16, CAR: 15, COS: 13, DES: 10, SAG: 10, INT: 8 }, ['spada_lunga'], 'cotta_maglia', true],
  ladro: ['halfling', { DES: 16, COS: 14, SAG: 12, CAR: 12, INT: 10, FOR: 8 }, ['stocco', 'arco_corto'], 'armatura_cuoio', false],
  ranger: ['elfo', { DES: 16, SAG: 14, COS: 14, FOR: 10, INT: 10, CAR: 8 }, ['arco_lungo', 'spada_corta'], 'corazza_scaglie', false],
  monaco: ['mezzelfo', { DES: 16, SAG: 15, COS: 14, FOR: 10, INT: 8, CAR: 8 }, ['bastone'], null, false],
  chierico: ['nano', { SAG: 16, COS: 14, FOR: 14, DES: 10, CAR: 10, INT: 8 }, ['mazza'], 'corazza_scaglie', true],
  druido: ['elfo', { SAG: 16, COS: 14, DES: 14, FOR: 10, INT: 10, CAR: 8 }, ['bastone'], 'cuoio_borchiato', true],
  mago: ['gnomo', { INT: 16, DES: 14, COS: 14, SAG: 12, CAR: 8, FOR: 8 }, ['bastone'], null, false],
  stregone: ['tiefling', { CAR: 16, DES: 14, COS: 14, SAG: 10, INT: 10, FOR: 8 }, ['pugnale'], null, false],
  warlock: ['tiefling', { CAR: 16, DES: 14, COS: 14, SAG: 10, INT: 10, FOR: 8 }, ['pugnale'], 'armatura_cuoio', false],
  ecomante: ['umano', { SAG: 16, DES: 14, COS: 14, INT: 10, CAR: 10, FOR: 8 }, ['pugnale'], 'armatura_cuoio', false],
  bardo: ['mezzelfo', { CAR: 16, DES: 14, COS: 14, SAG: 10, INT: 10, FOR: 8 }, ['stocco'], 'armatura_cuoio', false]
};
const GRUPPI = {
  guerriero: ['guerriero'], mago: ['mago'], ladro: ['ladro'],
  due_forti: ['guerriero', 'chierico'], due_agili: ['ladro', 'ranger'],
  tre: ['guerriero', 'chierico', 'ladro'], tre_fragili: ['mago', 'bardo', 'warlock'], eco: ['ecomante'], due_eco: ['guerriero', 'ecomante'], tre_eco: ['guerriero', 'ecomante', 'ladro'], quattro_eco: ['paladino', 'ecomante', 'mago', 'ranger'], cinque_eco: ['guerriero', 'chierico', 'ladro', 'mago', 'ecomante'], tre_misti: ['barbaro', 'druido', 'stregone'],
  quattro: ['paladino', 'monaco', 'mago', 'ranger'],
  cinque: ['guerriero', 'chierico', 'ladro', 'mago', 'warlock'], sei: ['paladino', 'monaco', 'mago', 'ranger', 'druido', 'ladro'],
  sette: ['guerriero', 'chierico', 'ladro', 'mago', 'warlock', 'barbaro', 'bardo'], otto: ['paladino', 'monaco', 'mago', 'ranger', 'druido', 'ladro', 'guerriero', 'stregone']
};
/* Per tarare senza toccare il gioco: TARA='{"SQ_CAPI":{…},"SQ_TEMPRA":{…}}' (scontro5e-live.js). STRATI=1: una riga per strato. */
if (process.env.TARA) Object.assign(globalThis, JSON.parse(process.env.TARA));
const DUREZZA = Number(process.env.DUREZZA) || 1;
const LIVELLI = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const ARM = { cotta_maglia: [[8, 'armatura_piastre'], [5, 'corazza_strisce']], corazza_scaglie: [[6, 'mezza_piastra']], armatura_cuoio: [[3, 'cuoio_borchiato']] };

function dadi(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/* Scheda di metà strada: livello dello strato, un punto a livello, armature comprate, fucina, magie imparate, reperti presi ai capi sopra. */
function scheda(cl, i, strato, gruppo) {
  const [razza, st, armi, arm, scudo] = KIT[cl], stats = { ...st }, livello = LIVELLI[strato], pri = D5.CLASSI[cl].statPri;
  for (let k = 1; k < livello; k++) { if (stats[pri] < 18) stats[pri]++; else if (stats.COS < 18) stats.COS++; }
  if (livello >= 8) stats[pri] = 20; else if (livello >= 4) stats[pri] = Math.min(20, stats[pri] + 2);
  const armatura = arm && ((ARM[arm] || []).find(([l]) => livello >= l) || [0, arm])[1];
  const p = R5.creaPg({ id: 'p' + i, nome: cl, razza, classe: cl, livello, stats, competenze: [], armi, armatura, scudo, incantesimi: MG.iniziali(cl) });
  Object.assign(p, { v5e: true, stato: 'ok', owner: 'd' + i, potenz: {}, zaino: [] });
  const piu = Math.min(3, Math.floor(strato / 4));
  if (piu) { for (const a of armi) p.potenz[a] = piu; if (armatura) p.potenz.armatura = piu; }
  for (let k = 0; k < MG.guadagnate(cl, livello); k++) { const m = MG.imparabili(cl, livello, p.incantesimi).filter((x) => x.danno || x.tipo === 'cura')[0]; if (m) p.incantesimi.push(m.id); }
  p.slot = MG.slotsMassimi(cl, livello);
  const rep = Object.keys(RP.REPERTI).filter((id) => RP.REPERTI[id].da).slice(0, strato);
  p.zaino = rep.filter((_, k) => k % gruppo === i).slice(-3);
  // STRADA=no: senza strade; 0 o 1: sempre la prima o la seconda; altrimenti metà e metà
  const vie = STR.perClasse(cl), quale = process.env.STRADA;
  if (livello >= STR.DAL && quale !== 'no') p.strada = vie[quale === '0' || quale === '1' ? +quale : (i + strato) % 2].id;
  p.ca = R5.calcolaCA(p);
  return p;
}
/* Le armi trovate fin lì: dal capitolo 2 quella di classe, dal 5° strato quella di razza, più le leggendarie già passate, a chi rendono di più. */
function arma(gr, strato, modo) {
  const usate = new Set();
  gr.forEach((p, i) => {
    const mie = Object.keys(SP.SPECIALI).filter((id) => {
      const s = SP.def(id);
      if (!SP.saUsare(p, id) || usate.has(id)) return false;
      if (modo !== 'tutte' && modo !== s.rar) return false;
      if (modo !== 'tutte') return SP.adatto(p, id) && (s.strato == null || s.strato <= strato);
      return s.rar === 2 ? SP.adatto(p, id) && strato * 2 + 1 > i * 2 : s.rar === 3 ? SP.adatto(p, id) && strato >= 4 + i : s.strato <= strato - (s.posto === 'arma' ? 0 : 3);
    }).sort((a, b) => SP.adatto(p, b) - SP.adatto(p, a) || SP.def(b).rar - SP.def(a).rar || (SP.def(b).strato || 0) - (SP.def(a).strato || 0));
    p.speciali = {};
    for (const id of mie) {
      const s = SP.def(id);
      if (p.speciali[s.posto] || (s.rar === 4 && !SP.adatto(p, id))) continue;
      p.speciali[s.posto] = id;
      usate.add(id);
      const piu = p.potenz[p.armi[0]] || 0;
      if (piu) p.potenz[id] = piu;
    }
    p.ca = R5.calcolaCA(p);
  });
}

/* Zona rossa: chi la vede esce, per la via più corta che lo tiene vicino ai nemici. Dovren: chi è di troppo sul piatto pesante passa di là.
   ATTENZIONE=0.8: quante volte il giocatore simulato se ne accorge. */
const ATTENZIONE = Number(process.env.ATTENZIONE) || 0.8;
function esci(s, c, nem, fai, rng) {
  const rosse = new Set(ST.pericolo(s).map((q) => G.chiave(q.x, q.y)));
  if (!ST.preso(s, c) || rng() > ATTENZIONE) return;
  const v = nem[0];
  const vie = () => [...G.raggiungibili(s.mappa, Object.values(s.creature), c, CB.passiDisponibili(s, c)).keys()].map((k) => { const [x, y] = k.split(',').map(Number); return { x, y }; }).filter((q) => !ST.preso(s, c, q))
    .sort((a, b) => Math.max(1, G.distanza(a, v)) - Math.max(1, G.distanza(b, v)) || G.distanza(a, c) - G.distanza(b, c));
  let d = vie()[0];
  if (!d && s.turno.azione && rosse.size > 16 && fai({ tipo: 'scatto' })) d = vie()[0];
  if (d) fai({ tipo: 'muovi', a: d });
}
/* Un turno: poteri che costano poco, cura a chi è a terra, magia più forte, poi colpi; altrimenti ci si avvicina. */
function turno(st, rng) {
  const s = st.scontro, c = CB.attivo(s), fai = (m) => CB.azione(s, m, { rng }).ok;
  const vivi = (lato) => Object.values(s.creature).filter((o) => o.lato === lato && o.stato === 'attivo');
  if (c.condizioni.some((x) => x.id === 'prono')) fai({ tipo: 'rialzati' });
  for (let k = 0; k < 14 && !s.finito && CB.attivo(s) === c && c.stato === 'attivo'; k++) {
    const nem = vivi('mostri').sort((a, b) => G.distanza(a, c) - G.distanza(b, c) || a.hp - b.hp);
    if (!nem.length) break;
    const v = nem.find((o) => !ST.farebbePagare(o)) || nem[0], dist = G.distanza(v, c); // chi farebbe pagare si lascia stare, se c'è altro da colpire
    const ogg = ST.elenco(s, c).find((o) => o.ok && !o.bersagli.some((t) => t.lato === 'pg') && (o.bersagli.length >= 2 || o.bersagli.some((t) => t.ruolo === 'capo')));
    if (ogg && fai({ tipo: 'oggetto', id: ogg.id })) continue;
    const accanto = nem.filter((o) => G.distanza(o, c) <= 1).length, vicini2 = nem.filter((o) => G.distanza(o, c) <= 2).length, folla = nem.filter((o) => G.distanza(o, v) <= 1).length;
    const aTerra = Object.values(s.creature).find((o) => o.lato === 'pg' && ['privo_di_sensi', 'stabilizzato'].includes(o.stato) && G.distanza(o, c) <= 12);
    const pot = PV.elenco(s, c).filter((p) => p.ok).find((p) => ({ eco_nota: !aTerra && (v.ruolo === 'capo' || v.ruolo === 'boss' || c.voci >= 2), eco_presta: aTerra, eco_falso: c.voci >= 1 || c.san > c.sanMax * 0.5, eco_coro: folla >= 2 && (c.voci >= 2 || c.san > c.sanMax * 0.5), str_custode_nomi: dist <= 6, str_bocca_vuota: true, ira: dist <= 6, forma: dist <= 6, innata: true, preda: true, ispirazione: true, punizione: dist <= 1, impeto: dist <= 1, raffica: dist <= 1,
      recupera_fiato: c.hp < c.hpMax / 2, recupero_arcano: true, patto_oscuro: true, mira_ferma: dist <= 1 || c.attacchi.some((a) => a.gittata), mani: c.hp < c.hpMax / 3,
      intesa: dist <= 6, scatto_furioso: dist > 6 || c.hp < c.hpMax / 2, str_muraglia: dist <= 4, str_boia: dist <= 1, str_frana: accanto >= 2 || (accanto && v.ruolo), str_ceppo: dist <= 2, str_senza_volto: dist <= 6, str_fiele: folla >= 2 || v.ruolo, str_pietra: dist <= 1, str_mille_mani: accanto >= 1,
      str_custodia: dist <= 6, str_castigo: v.hp > 20, str_branco: dist <= 6, str_lungo_tiro: folla >= 2, str_mano_viva: true, str_cenere: folla >= 2, str_scriba_scudi: dist <= 8, str_scriba_roghi: true, str_sangue_caldo: vicini2 >= 2, str_vena_storta: true,
      str_patto_sete: c.hp < c.hpMax * 0.7, str_patto_coro: vicini2 >= 2, str_canto_guerra: dist <= 6, str_canto_funebre: folla >= 2, str_radice: c.hp < c.hpMax / 2 || vivi('pg').some((o) => o.hp < o.hpMax / 2), str_artiglio: dist <= 1,
      spallata: dist <= 1, farsi_grande: dist <= 3, ordine_secco: true, faccia_rubata: dist <= 6, serrarsi: accanto >= 1, tirare_a_se: dist >= 2, morso: dist <= 1, urlo_del_branco: vicini2 >= 1, voce_rubata: true, agguato: dist >= 2, tocco_chiaro: c.hp < c.hpMax / 2,
      soffio: dist <= 3 && nem.filter((o) => G.distanza(o, c) <= 3).length >= (c.livello >= 5 ? 1 : 2) }[p.id]));
    if (pot) { const b = pot.id === 'eco_presta' ? aTerra.id : pot.bersaglio === 'alleato' ? c.id : pot.bersaglio === 'nemico' || pot.bersaglio === 'nemico_lontano' ? v.id : null; if (fai({ tipo: 'potere', id: pot.id, bersaglio: b })) continue; }
    const mag = MG.elenco(s, c).filter((x) => x.ok).map((x) => D5.INCANTESIMI[x.id]);
    const giu = Object.values(s.creature).find((o) => o.lato === 'pg' && o.stato === 'privo_di_sensi');
    const cura = giu && mag.find((x) => x.tipo === 'cura' && x.cura && x.livello && !x.tutti);
    if (cura && fai({ tipo: 'incantesimo', id: cura.id, bersaglio: giu.id })) continue;
    const danni = mag.filter((x) => x.livello && x.danno && ['attacco', 'automatico', 'ts'].includes(x.tipo)).sort((a, b) => b.livello - a.livello);
    let lanciata = false;
    for (const sp of danni) {
      const m = MG.bersaglioDi(sp), presi = m === 'nemico' ? [v] : MG.creatureInArea(s, c, sp, m === 'nessuno' ? c : v);
      if (presi.some((o) => o.lato === 'pg') || (m !== 'nemico' && presi.length < 2)) continue;
      if (fai({ tipo: 'incantesimo', id: sp.id, bersaglio: v.id, x: v.x, y: v.y })) { lanciata = true; break; }
    }
    if (lanciata) continue;
    // colpo o trucchetto, quello che rende di più: come quando si tocca il nemico nel gioco
    if (s.turno.azione || s.turno.attacchiRimasti > 0) {
      let meglio = null;
      for (const b of nem.slice(0, 4)) {
        const d = G.distanza(b, c), a = c.attacchi.find((x) => x.vicino && d <= x.gittata[1]) || c.attacchi.find((x) => x.tipo === 'mischia' && d <= x.portata) || c.attacchi.find((x) => x.tipo === 'distanza' && x.gittata && d <= x.gittata[1]);
        const media = (q) => q.danno[0] * (q.danno[1] + 1) / 2 + (q.danno[2] || 0), pr = (q) => DEMO.probabilita(c, b, q, Object.values(s.creature), s.mappa).probabilita;
        const via = (val, m) => { if (!meglio || val > meglio.val + 0.01) meglio = { val, m }; };
        if (a) via(pr(a) * media(a) * CR.attacchiPerAzione(c), { tipo: 'attacca', attacco: a.id, bersaglio: b.id });
        if (s.turno.azione) for (const sp of mag.filter((x) => !x.livello && x.danno && d <= Math.max(1, x.gittata))) {
          const t = MG.trucchettoDi(c, sp);
          via(t.cd ? t.medio * 0.6 : pr(t.attacco) * t.medio, { tipo: 'incantesimo', id: sp.id, bersaglio: b.id, x: b.x, y: b.y });
        }
      }
      if (meglio && fai(meglio.m)) continue;
    }
    const passi = CB.passiDisponibili(s, c);
    if (dist > 1 && passi > 0 && (s.turno.azione || s.turno.attacchiRimasti > 0)) {
      const best = [...G.raggiungibili(s.mappa, Object.values(s.creature), c, passi).keys()].map((q) => q.split(',').map(Number)).map(([x, y]) => ({ x, y }))
        .sort((a, b) => G.distanza(a, v) - G.distanza(b, v))[0];
      if (best && G.distanza(best, v) < dist && fai({ tipo: 'muovi', a: best })) continue;
    }
    break;
  }
  if (!s.finito && CB.attivo(s) === c && c.stato === 'attivo') {
    const nem = vivi('mostri').sort((a, b) => G.distanza(a, c) - G.distanza(b, c));
    if (nem.length) esci(s, c, nem, fai, rng);
  }
  if (!s.finito && CB.attivo(s) === c) DEMO.bottone({ scontro: s, selezione: null, modo: null, log: [], eventi: [], messaggio: '' }, 'fine', { rng });
}
function partita(gruppo, strato, lista, origine, modo, seed) {
  const gr = gruppo.map((cl, i) => scheda(cl, i, strato, gruppo.length));
  if (modo) arma(gr, strato, modo);
  // NOTTE=1: uno del gruppo (due da cinque in su) comincia dopo una notte storta, con l'Eco al 29% (js/visioni5e.js)
  if (process.env.NOTTE && strato >= 2) for (let k = 0; k < (gr.length >= 5 ? 2 : 1); k++) { const p = gr[(seed + k) % gr.length]; p.san = Math.floor(p.sanMax * 0.29); }
  const S = { strato, membri: gr.map((p) => p.id), pgs: Object.fromEntries(gr.map((p) => [p.id, p])), smarriti: [] };
  const st = L5.avvia(S, lista, origine, { seed }), rng = dadi(seed * 31 + strato);
  // DUREZZA=1.5: nemici più forti del vero, per vedere le differenze anche dove si vince quasi sempre
  if (DUREZZA !== 1) for (const c of Object.values(st.scontro.creature)) if (c.lato === 'mostri') {
    c.hpMax = c.hp = Math.round(c.hpMax * DUREZZA);
    for (const a of c.attacchi) a.danno[2] = (a.danno[2] || 0) + Math.round((a.danno[0] * (a.danno[1] + 1) / 2 + (a.danno[2] || 0)) * (DUREZZA - 1));
  }
  let caduto = false;
  const eroi = Object.values(st.scontro.creature).filter((c) => c.lato === 'pg');
  for (let i = 0; i < 400 && !st.scontro.finito; i++) { turno(st, rng); caduto = caduto || eroi.some((c) => c.stato !== 'attivo'); }
  return { perduti: eroi.filter((c) => c.stato === 'perduto').length, vinta: st.scontro.esito === 'vittoria', giri: st.scontro.round, caduto, vita: eroi.reduce((t, c) => t + c.hp / c.hpMax, 0) / eroi.length };
}
function misura(gruppo, strati, modo, N) {
  let perse = 0, tot = 0, giri = 0, bp = 0, bt = 0, cad = 0, cadCapi = 0;
  for (const st of strati) for (let k = 0; k < N; k++) for (const capo of [0, 1]) {
    const id = capo ? (st === 11 ? (k % 2 ? 'nyarlathotep' : 'tsathoggua') : NV.capo(st).id) : NV.comuni(st)[k % NV.comuni(st).length].id;
    const r = partita(gruppo, st, [[id]], 'evento', modo, 1000 * st + k + 1);
    tot++; giri += r.giri; if (!r.vinta) perse++; if (r.caduto) cad++;
    if (capo) { bt++; if (!r.vinta) bp++; if (r.caduto) cadCapi++; }
  }
  return { perse: perse / tot, capi: bp / bt, giri: giri / tot, cade: cad / tot, cadeComuni: (cad - cadCapi) / bt, cadeCapi: cadCapi / bt };
}
module.exports = { GRUPPI, misura, partita, scheda, arma };
if (require.main === module) {
  const N = +process.argv[2] || 40, chi = process.argv[3] && process.argv[3] !== 'tutti' ? process.argv[3].split(',') : Object.keys(GRUPPI);
  const [da, a] = (process.argv[4] || '0-11').split('-').map(Number), strati = Array.from({ length: (a == null ? da : a) - da + 1 }, (_, i) => da + i);
  const pc = (x) => String(Math.round(x * 100)).padStart(3) + '%';
  // MODO=senza: solo senza armi speciali, metà del tempo
  for (const g of chi) for (const m of process.env.MODO === 'senza' ? [null] : [null, 'tutte']) {
    for (const blocco of process.env.STRATI ? strati.map((x) => [x]) : [strati]) {
    const r = misura(GRUPPI[g], blocco, m, N);
    console.log(`${g.padEnd(12)}${process.env.STRATI ? ' s' + String(blocco[0]).padStart(2, '0') : ''} ${m ? 'con  ' : 'senza'} armi: perse ${pc(r.perse)} (capi ${pc(r.capi)})   qualcuno cade ${pc(r.cade)} (comuni ${pc(r.cadeComuni)}, capi ${pc(r.cadeCapi)})   ${r.giri.toFixed(1)} giri`);
    }
  }
}
