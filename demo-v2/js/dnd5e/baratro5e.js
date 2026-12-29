/* Baratro D&D 5e — Fuoco, buio, lanterne e l'umore dei mostri nei luoghi a stanze.
   Fuoco: s.esplora.fuochi [{x,y,eta}]. Chi ci passa o ci resta si brucia, mostri compresi; a ogni giro prende una casella accanto; dopo un po' muore da solo.
   Buio: s.esplora.buie [stanza]. Fa luce chi porta una lanterna (c.lume) e fa luce il fuoco. s.esplora.tolte: le stanze a cui la lanterna è stata presa.
   Umore: a ogni fase del Baratro un mostro può attaccare oppure fare altro (js/content/esplora_v2.js, «umori»).
   Chi chiama: esplora5e.js (gesti, fine giro), combat5e.js (passi, mossa «umore»), ia-mostri5e.js (che cosa fa adesso). */
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined';
  const G = isNode ? require('./griglia5e.js') : root.SQ_GRIGLIA5E;
  const R5 = isNode ? require('./rules5e.js') : root.SQ_RULES5E;
  const CO = isNode ? require('./condizioni5e.js') : root.SQ_CONDIZIONI5E;
  const SG = isNode ? require('./segni5e.js') : root.SQ_SEGNI5E;

  const DURA = 5, MASSIMO = 10, CD_SPEGNI = 12, LUCE = 3, TIRO = 4; // giri di vita di una fiamma, fiamme insieme, prova a mani nude, raggio di luce, lancio della lanterna
  const BRUCIA = [1, 4, 0], SUCCO = [1, 4, 0], LANCIO = [1, 8, 1];
  const lista = (s) => Object.values(s.creature);
  const stanza = (s, o) => (s.mappa.stanze[o.y] || [])[o.x];
  const vivi = (s, lato) => lista(s).filter((c) => (c.lato === 'pg') === (lato === 'pg') && c.stato === 'attivo');
  const brucia = (s, x, y) => s.esplora.fuochi.some((f) => f.x === x && f.y === y);
  const prende = (s, x, y) => G.libera(s.mappa, x, y) && s.esplora.scoperte.includes(stanza(s, { x, y })) && !brucia(s, x, y);

  /* al buio non si leggono gli indizi e la paura pesa di più, a meno che lì vicino qualcosa faccia luce */
  function scuro(s, c) {
    const e = s.esplora, k = stanza(s, c);
    if (!e.buie.includes(k)) return false;
    return !vivi(s, 'pg').some((o) => (o.lume || o.torcia) && G.distanza(o, c) <= LUCE) && !e.fuochi.some((f) => stanza(s, f) === k && G.distanza(f, c) <= LUCE);
  }
  function accendi(s, x, y) {
    if (!prende(s, x, y) || s.esplora.fuochi.length >= MASSIMO) return false;
    s.esplora.fuochi.push({ x, y, eta: 0 });
    return true;
  }
  /* frutti gonfi: s.esplora.gonfi [{x,y}]. Chi ci passa li fa scoppiare: ferisce lui e chi è entro una casella, e si sente */
  const togli = (s, f) => { s.esplora.gonfi = s.esplora.gonfi.filter((q) => q !== f); s.mappa.difficile = (s.mappa.difficile || []).filter((k) => k !== G.chiave(f.x, f.y)); };
  const spoglia = (s) => { for (const f of s.esplora.gonfi || []) togli(s, f); };
  function scoppia(s, f, c, eventi, rng, H) {
    togli(s, f);
    if (c.lato === 'pg') s.esplora.allarme += 1;
    H.emetti(s, eventi, { tipo: 'luogo', fa: 'frutto', x: f.x, y: f.y, testo: `Un frutto gonfio scoppia sotto ${c.nome}.${c.lato === 'pg' ? ` Si è sentito: allarme a ${s.esplora.allarme}.` : ''}` });
    for (const o of lista(s)) if (o.stato === 'attivo' && (o === c || G.distanza(o, f) <= 1)) H.ferisci(s, o, R5.tiraDadi(SUCCO, { rng }).tot, 'acido', eventi, rng, `Il succo brucia ${o.nome}`);
  }
  /* chi attraversa o si ferma su una casella che brucia: una volta sola per mossa */
  function calpesta(s, c, via, eventi, rng, H) {
    for (const f of ((s.esplora || {}).gonfi || []).filter((q) => via.some(([x, y]) => x === q.x && y === q.y))) scoppia(s, f, c, eventi, rng, H);
    if (!s.esplora || !(s.esplora.fuochi || []).length || c.stato !== 'attivo' || SG.alSicuro(s, c) || !via.some(([x, y]) => brucia(s, x, y))) return;
    H.ferisci(s, c, R5.tiraDadi(BRUCIA, { rng }).tot, 'fuoco', eventi, rng, `${c.nome} passa nel fuoco`);
  }
  /* fine giro: il fuoco scotta chi c'è dentro, poi prende una casella accanto */
  function divampa(s, eventi, rng, H) {
    const e = s.esplora;
    if (!e.fuochi.length) return;
    for (const c of lista(s)) if (c.stato === 'attivo' && brucia(s, c.x, c.y) && !SG.alSicuro(s, c)) H.ferisci(s, c, R5.tiraDadi(BRUCIA, { rng }).tot, 'fuoco', eventi, rng, `Il fuoco è addosso a ${c.nome}`);
    e.fuochi.forEach((f) => { f.eta += 1; });
    e.fuochi = e.fuochi.filter((f) => f.eta < DURA);
    const accanto = [];
    for (const f of e.fuochi) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (prende(s, f.x + dx, f.y + dy) && !accanto.some((q) => q.x === f.x + dx && q.y === f.y + dy)) accanto.push({ x: f.x + dx, y: f.y + dy });
    const q = accanto[Math.floor(rng() * accanto.length)];
    if (q && accendi(s, q.x, q.y)) H.emetti(s, eventi, { tipo: 'luogo', fa: 'fuoco', piccolo: true, testo: 'Il fuoco si allarga.' });
    else if (!e.fuochi.length) H.emetti(s, eventi, { tipo: 'luogo', fa: 'fuoco', piccolo: true, testo: 'Il fuoco ha finito quello che aveva da mangiare.' });
  }
  /* una lampada che cade: prende fuoco una casella vuota di quella stanza */
  function cade(s, k, rng) {
    const libere = [];
    s.mappa.stanze.forEach((r, y) => r.forEach((z, x) => { if (z === k && prende(s, x, y) && !lista(s).some((c) => c.stato !== 'morto' && c.x === x && c.y === y)) libere.push({ x, y }); }));
    const q = libere[Math.floor(rng() * libere.length)];
    return Boolean(q && accendi(s, q.x, q.y));
  }

  /* ---- I gesti ---- */
  const bersaglio = (s, c) => vivi(s, 'mostri').filter((m) => G.distanza(m, c) <= TIRO && G.distanza(m, c) > 0 && G.copertura(s.mappa, [], c, m).livello < 3).sort((a, b) => G.distanza(a, c) - G.distanza(b, c))[0] || null;
  function gesti(s, c, acqua) {
    const e = s.esplora, k = stanza(s, c), out = [];
    if (!c.lume && /[a-z]/.test(k || '') && !e.buie.includes(k)) out.push({ tipo: 'stacca', id: '' });
    const m = c.lume && bersaglio(s, c);
    if (m) out.push({ tipo: 'appicca', id: m.id, nome: `Tira la lanterna a ${m.nome}` });
    if (!c.secchio && acqua.some((q) => G.distanza(q, c) <= 1)) out.push({ tipo: 'secchio', id: '' });
    if ((e.gonfi || []).some((f) => G.distanza(f, c) <= 1)) out.push({ tipo: 'cogli', id: '' });
    if (e.fuochi.some((f) => G.distanza(f, c) <= (c.secchio ? 2 : 1))) out.push({ tipo: 'spegni', id: '', ...(c.secchio ? { nome: 'Svuota il secchio sul fuoco', d: 'spegne tutto entro 2 caselle' } : {}) });
    return out;
  }
  function gesto(s, c, mossa, eventi, rng, H) {
    const e = s.esplora, di = (parola, testo) => H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola, testo });
    if (mossa.tipo === 'stacca') {
      const k = stanza(s, c);
      c.lume = true; e.tolte = [...e.tolte, k]; e.buie.push(k);
      di('lanterna', `${c.nome} stacca la lanterna dal muro. La luce adesso va dove va ${c.nome}.`);
    } else if (mossa.tipo === 'appicca') {
      const m = s.creature[mossa.id];
      c.lume = false;
      accendi(s, m.x, m.y);
      di('fuoco', `${c.nome} tira la lanterna. L'olio corre, e la fiamma gli va dietro.`);
      H.ferisci(s, m, R5.tiraDadi(LANCIO, { rng }).tot, 'fuoco', eventi, rng, `La lanterna si rompe addosso a ${m.nome}`);
    } else if (mossa.tipo === 'cogli') {
      const f = e.gonfi.find((q) => G.distanza(q, c) <= 1);
      togli(s, f);
      e.colti = (e.colti || 0) + 1;
      e.roba = [...(e.roba || []), { id: 'f' + e.colti, che: 'frutto', di: c.id }];
      di('frutto gonfio', `${c.nome} stacca il frutto dal picciolo, piano, e se lo mette in tasca. Si muove ancora.`);
    } else if (mossa.tipo === 'secchio') {
      c.secchio = true;
      di('secchio', `${c.nome} riempie il secchio fino all'orlo.`);
    } else if (mossa.tipo === 'spegni') {
      if (c.secchio) { c.secchio = false; e.fuochi = e.fuochi.filter((f) => G.distanza(f, c) > 2); di('spento', `${c.nome} rovescia il secchio. Resta solo il fumo.`); return true; }
      const t = CO.tiroSalvezza(c, 'DES', CD_SPEGNI, { rng });
      if (t.ok) { const via = e.fuochi.slice().sort((a, b) => G.distanza(a, c) - G.distanza(b, c)).slice(0, 2).filter((f) => G.distanza(f, c) <= 1); e.fuochi = e.fuochi.filter((f) => !via.includes(f)); di('spento', `${c.nome} soffoca le fiamme col mantello (${t.tot} contro ${CD_SPEGNI}).`); }
      else H.ferisci(s, c, R5.tiraDadi(BRUCIA, { rng }).tot, 'fuoco', eventi, rng, `Le fiamme non si lasciano soffocare (${t.tot} contro ${CD_SPEGNI})`);
    } else return false;
    return true;
  }

  /* ---- L'umore: che cosa fa adesso questo mostro. Chi è stato colpito reagisce sempre, e nessuno perde tempo due volte di fila ---- */
  function umore(s, m, umori, rng) {
    const ferito = Number.isFinite(m.hpPrima) && m.hp < m.hpPrima, dopo = m.umore && m.umore !== 'attacca', k = stanza(s, m), e = s.esplora;
    m.hpPrima = m.hp;
    const puo = { sfonda: () => e.porte.some((p) => !p.aperta && p.tra.includes(k)), spegne: () => /[a-z]/.test(k || '') && !e.buie.includes(k), beve: () => m.hp <= m.hpMax / 2 };
    const l = ferito || dopo || m.annuncio || m.elite ? [] : (umori || []).filter((u) => !puo[u.id] || puo[u.id]()), tot = l.reduce((t, u) => t + u.peso, 0);
    let r = rng() * tot;
    const u = l.find((x) => (r -= x.peso) < 0) || null;
    m.umore = u ? u.id : 'attacca';
    return m.umore;
  }

  const SQ_BARATRO5E = { DURA, MASSIMO, scuro, accendi, brucia, calpesta, divampa, spoglia, cade, gesti, gesto, umore };
  if (isNode) module.exports = SQ_BARATRO5E;
  else root.SQ_BARATRO5E = SQ_BARATRO5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
