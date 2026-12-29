/* Baratro D&D 5e — Cose da trovare nei luoghi a stanze, passaggi segreti, compagni da tirare via.
   s.esplora.roba: [{ id, che, di: id di chi la porta | null, x, y }]. Stanno solo nel luogo: finito quello, spariscono.
   Prendere e passare sono la stessa azione: chi comincia a scambiare può passare e raccogliere quanto vuole fino a fine turno.
   All'inizio il gruppo si spartisce qualcosa (di: 'gruppo'): nel primo giro prendere, rimettere e passarsi le cose non costa niente; quello che avanza va a chi ha meno.
   Chi cade lascia tutto a terra. s.esplora.varco: il passaggio segreto è stato trovato.
   Chi chiama: esplora5e.js (gesti, ricerca, eludere, paura, fine giro), combat5e.js (danno in mischia). */
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined';
  const G = isNode ? require('./griglia5e.js') : root.SQ_GRIGLIA5E;
  const R5 = isNode ? require('./rules5e.js') : root.SQ_RULES5E;
  const CO = isNode ? require('./condizioni5e.js') : root.SQ_CONDIZIONI5E;
  const BA = isNode ? require('./baratro5e.js') : root.SQ_BARATRO5E;
  const { ROBA, INIZIO } = isNode ? require('../content/roba_v2.js') : root.SQ_ROBA_V2;

  const TIRO = 4, OLIO = [1, 8, 0], ACIDO = [1, 8, 2], SCHIZZI = [1, 4, 0], CALMA = 8, COMPAGNI = 3, TRASCINA = 3; // lancio, danno, Eco dei sali, compagni proposti per volta, caselle (uno spazio)
  const lista = (s) => Object.values(s.creature);
  const eroi = (s) => lista(s).filter((c) => c.lato === 'pg' && !c.alleato);
  const mostri = (s) => lista(s).filter((c) => c.lato !== 'pg' && c.stato === 'attivo');
  const roba = (s) => (s.esplora && s.esplora.roba) || [];
  const def = (che) => ROBA[che];
  const di = (s, c) => (c ? roba(s).filter((r) => r.di === c.id) : []);
  const ha = (s, c, fa) => di(s, c).some((r) => def(r.che).fa === fa);
  const aTerra = (s) => roba(s).filter((r) => !r.di);
  const mucchio = (s) => roba(s).filter((r) => r.di === 'gruppo');
  const PRIMO = 1; // il giro in cui ci si spartisce le cose
  const libero = (s) => Boolean(s.turno && s.turno.scambio) || (s.round === PRIMO && roba(s).some((r) => r.gruppo));
  const occupata = (s, x, y) => lista(s).some((o) => o.stato !== 'morto' && o.x === x && o.y === y);
  const stanza = (s, q) => (s.mappa.stanze[q.y] || [])[q.x];
  const tira = (D) => ['olio', 'acido'].includes(D.fa); // si tira addosso a un mostro
  const nome = (r) => def(r.che).n;

  /* ---- Che cosa c'è nel posto: qualcosa in vista a terra, qualcosa nei punti dove non c'è il pezzo ---- */
  function sparge(L, mappa, punti, n, rng) {
    if (!L.roba) return [];
    const sacco = L.roba.slice(), out = [], usate = new Set([L.partenza, L.meta && mappa.stanze[L.meta.celle[0].y][L.meta.celle[0].x]]);
    const pesca = () => (sacco.length ? sacco.splice(Math.floor(rng() * sacco.length), 1)[0] : null);
    const nuovo = (che, di) => { const r = { id: 'r' + (out.length + 1), che, di: null, ...di }; out.push(r); return r; };
    for (const p of punti) if (!p.pieno) { const d = L.punti.find((q) => q.id === p.id).altro.fa, che = d === 'cura' ? 'unguento' : pesca(); if (che) nuovo(che, { dentro: p.id, x: p.x, y: p.y }); }
    const porte = []; mappa.stanze.forEach((r, y) => r.forEach((k, x) => { if (/\d/.test(k)) porte.push({ x, y }); }));
    for (let i = 0; i < (n >= 5 ? 3 : 2); i++) {
      const celle = [];
      mappa.stanze.forEach((r, y) => r.forEach((k, x) => { if (/[a-z]/.test(k) && !usate.has(k) && G.libera(mappa, x, y) && !porte.some((p) => G.distanza(p, { x, y }) <= 1)) celle.push({ x, y, k }); }));
      const q = celle[Math.floor(rng() * celle.length)], che = q && pesca();
      if (!che) break;
      usate.add(q.k);
      nuovo(che, { x: q.x, y: q.y });
    }
    const scorta = INIZIO.slice();
    const quante = Math.max(n === 1 ? 4 : 2, /* da soli si porta quello che porterebbero in tanti */ Math.min(n, scorta.length));
    for (let i = 0; i < quante; i++) nuovo(scorta.splice(Math.floor(rng() * scorta.length), 1)[0], { di: 'gruppo', gruppo: true });
    return out;
  }
  const visibili = (s) => aTerra(s).filter((r) => !r.dentro && s.esplora.scoperte.includes(stanza(s, r)));
  /* cercando in un punto vuoto si trova la cosa che c'era dentro */
  function trovata(s, c, id) {
    const r = roba(s).find((q) => q.dentro === id);
    if (!r) return null;
    delete r.dentro;
    r.di = c.id;
    return r;
  }

  /* ---- Il passaggio segreto ---- */
  const capi = (L) => (L.varco ? [L.varco.a, L.varco.b] : []);
  function sbocco(s, L, c) {
    if (!s.esplora.varco) return null;
    const [a, b] = capi(L), qui = G.distanza(c, a) <= 1 && stanza(s, c) === stanza(s, a) ? b : G.distanza(c, b) <= 1 && stanza(s, c) === stanza(s, b) ? a : null;
    if (!qui) return null;
    const celle = [];
    for (let y = qui.y - 1; y <= qui.y + 1; y++) for (let x = qui.x - 1; x <= qui.x + 1; x++) if (G.libera(s.mappa, x, y) && stanza(s, { x, y }) === stanza(s, qui) && !occupata(s, x, y)) celle.push({ x, y, d: G.distanza(qui, { x, y }) });
    return celle.sort((p, q) => p.d - q.d)[0] || null;
  }

  /* ---- Tirare via un compagno: lui si sposta di uno spazio, lontano dai mostri, e non deve eludere nessuno ---- */
  function dove(s, o) {
    const m = mostri(s);
    if (!m.some((q) => G.distanza(q, o) <= 1) || CO.ha(o, 'afferrato')) return null;
    const lontano = (q) => Math.min(...m.map((z) => G.distanza(z, q))), vie = G.raggiungibili(s.mappa, lista(s), o, TRASCINA);
    const q = [...vie].map(([k, v]) => { const [x, y] = k.split(',').map(Number); return { x, y, costo: v.costo }; }).filter((p) => lontano(p) > 1).sort((a, b) => lontano(b) - lontano(a) || a.costo - b.costo || a.y - b.y || a.x - b.x)[0];
    return q ? { ...q, via: G.percorso(vie, q).map((p) => [p.x, p.y]) } : null;
  }

  /* ---- I gesti ---- */
  const bersaglio = (s, c) => mostri(s).filter((m) => G.distanza(m, c) <= TIRO && G.distanza(m, c) > 0 && G.copertura(s.mappa, [], c, m).livello < 3).sort((a, b) => G.distanza(a, c) - G.distanza(b, c))[0] || null;
  function perChi(s, c, fa) { // chi ne ha più bisogno, fra sé e chi è accanto
    const manca = fa === 'cura' ? (o) => 1 - Math.max(0, o.hp) / o.hpMax : (o) => (Number.isFinite(o.san) ? 1 - o.san / (o.sanMax || o.san || 1) : 0);
    return eroi(s).filter((o) => !o.fuori && !['morto', 'perduto'].includes(o.stato) && G.distanza(o, c) <= 1 && manca(o) > 0).sort((a, b) => manca(b) - manca(a))[0] || null;
  }
  function gesti(s, c, L) {
    const out = [], gratis = libero(s), qui = visibili(s).filter((r) => G.distanza(r, c) <= 1), mie = di(s, c);
    const vicini = eroi(s).filter((o) => o !== c && G.distanza(o, c) <= 1 && !o.fuori && o.stato !== 'morto').sort((a, b) => a.hp / a.hpMax - b.hp / b.hpMax);
    if (s.round === PRIMO) {
      for (const r of mucchio(s)) out.push({ tipo: 'spartisci', id: r.id, nome: nome(r), d: def(r.che).d, gratis: true });
      for (const r of mie) if (r.gruppo) out.push({ tipo: 'rimetti', id: r.id, nome: `Rimetti: ${nome(r)}`, d: 'lo prende un altro', gratis: true });
    }
    if (qui.length) out.push({ tipo: 'prendi', id: '', nome: `Prendi: ${qui.map(nome).join(', ')}`, d: qui.length > 1 ? 'tutto insieme' : def(qui[0].che).d, gratis });
    for (const r of mie) {
      const D = def(r.che);
      if (!D.usa) continue;
      const m = tira(D) ? bersaglio(s, c) : perChi(s, c, D.fa);
      if (m) out.push({ tipo: 'usa', id: r.id, nome: m === c ? D.usa : `${D.usa}: ${m.nome}`, d: D.d });
    }
    for (const o of vicini.filter((q) => q.stato === 'attivo').slice(0, COMPAGNI)) for (const r of mie) out.push({ tipo: 'passa', id: `${r.id}.${o.id}`, nome: `Dai a ${o.nome}: ${nome(r)}`, d: gratis ? 'state già scambiando: gratis' : 'poi scambiate quanto volete', gratis });
    const lungo = ha(s, c, 'corda') ? eroi(s).filter((o) => o !== c && !o.fuori && o.stato !== 'morto' && G.distanza(o, c) <= 3 && G.copertura(s.mappa, [], c, o).livello < 3) : vicini;
    for (const o of lungo) if (dove(s, o)) out.push({ tipo: 'tira', id: o.id, nome: `Tira via ${o.nome}`, d: 'lontano dai mostri, senza eluderli' });
    if (sbocco(s, L, c)) out.push({ tipo: 'varco', id: '', nome: L.varco.comando, d: 'dall\'altra parte' });
    return out;
  }
  /* falso se il gesto non è di qui. H: { emetti, ferisci, scopri } */
  function gesto(s, c, mossa, eventi, rng, H, L) {
    const dice = (parola, testo, id = c.id) => H.emetti(s, eventi, { tipo: 'tratto', id, parola, testo });
    if (mossa.tipo === 'spartisci' || mossa.tipo === 'rimetti') {
      const r = roba(s).find((q) => q.id === mossa.id), mia = mossa.tipo === 'spartisci';
      r.di = mia ? c.id : 'gruppo';
      dice(mia ? nome(r).toLowerCase() : 'rimette', mia ? `${c.nome} prende: ${nome(r)} (${def(r.che).d}).` : `${c.nome} rimette in mezzo: ${nome(r)}.`);
    } else if (mossa.tipo === 'prendi') {
      const qui = visibili(s).filter((r) => G.distanza(r, c) <= 1);
      for (const r of qui) r.di = c.id;
      s.turno.scambio = true;
      dice('prende', `${c.nome} raccoglie: ${qui.map((r) => `${nome(r)} (${def(r.che).d})`).join(', ')}.`);
    } else if (mossa.tipo === 'passa') {
      const [id, a] = [mossa.id.slice(0, mossa.id.indexOf('.')), mossa.id.slice(mossa.id.indexOf('.') + 1)], r = roba(s).find((q) => q.id === id), o = s.creature[a];
      r.di = o.id;
      s.turno.scambio = true;
      dice(nome(r).toLowerCase(), `${c.nome} passa a ${o.nome}: ${nome(r)} (${def(r.che).d}).`, o.id);
    } else if (mossa.tipo === 'usa') {
      const r = roba(s).find((q) => q.id === mossa.id), D = def(r.che), m = tira(D) ? bersaglio(s, c) : perChi(s, c, D.fa);
      s.esplora.roba = roba(s).filter((q) => q !== r);
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: nome(r).toLowerCase(), testo: D.testo.replace('{eroe}', c.nome).replace('{chi}', m === c ? 'sé stesso' : m.nome).replace('sotto il naso di sé stesso', 'sotto il proprio naso') });
      if (D.fa === 'olio') { BA.accendi(s, m.x, m.y); H.ferisci(s, m, R5.tiraDadi(OLIO, { rng }).tot, 'fuoco', eventi, rng, `L'olio brucia addosso a ${m.nome}`); }
      else if (D.fa === 'acido') {
        const vicini = mostri(s).filter((o) => o !== m && G.distanza(o, m) <= 1);
        H.ferisci(s, m, R5.tiraDadi(ACIDO, { rng }).tot, 'acido', eventi, rng, `Il frutto scoppia addosso a ${m.nome}`);
        for (const o of vicini) if (o.stato === 'attivo') H.ferisci(s, o, R5.tiraDadi(SCHIZZI, { rng }).tot, 'acido', eventi, rng, `Il succo arriva a ${o.nome}`);
      } else if (D.fa === 'cura') {
        const q = Math.min(m.hpMax - Math.max(0, m.hp), R5.tiraDadi([1, 8, m.livello || 1], { rng }).tot), giu = m.stato !== 'attivo';
        m.hp = Math.max(0, m.hp) + q;
        if (giu) { m.stato = 'attivo'; m.morte = { successi: 0, fallimenti: 0 }; CO.aggiungi(m, 'prono'); }
        H.emetti(s, eventi, { tipo: 'cura', id: m.id, cura: q, testo: `${m.nome} riprende ${q} di Vita${giu ? ' e si rialza a fatica' : ''}.` });
      } else { const q = Math.min(CALMA, (m.sanMax || m.san) - m.san); m.san += q; dice(`+${q} Eco`, `${m.nome} riprende ${q} di Eco.`, m.id); }
    } else if (mossa.tipo === 'tira') {
      const o = s.creature[mossa.id], q = dove(s, o), da = [o.x, o.y];
      o.x = q.x; o.y = q.y;
      H.emetti(s, eventi, { tipo: 'muovi', id: o.id, x: q.x, y: q.y, da, via: q.via, testo: `${c.nome} afferra ${o.nome} e lo tira via.` });
      BA.calpesta(s, o, q.via, eventi, rng, H);
    } else if (mossa.tipo === 'varco') {
      const q = sbocco(s, L, c), da = [c.x, c.y];
      c.x = q.x; c.y = q.y;
      H.emetti(s, eventi, { tipo: 'teletrasporto', id: c.id, x: q.x, y: q.y, da, testo: L.varco.passa.replace('{eroe}', c.nome) });
      if (!s.esplora.scoperte.includes(stanza(s, c))) H.scopri(stanza(s, c));
    } else return false;
    luci(s);
    return true;
  }
  const luci = (s) => { for (const c of eroi(s)) c.torcia = ha(s, c, 'luce'); };
  /* chi è caduto o fuori non tiene più niente in mano */
  function cadono(s, eventi, H) {
    for (const r of mucchio(s)) { // finito il primo giro, quello che nessuno ha voluto va a chi ha meno
      const o = eroi(s).filter((q) => q.stato === 'attivo').sort((a, b) => di(s, a).length - di(s, b).length)[0];
      if (!o) break;
      r.di = o.id;
      H.emetti(s, eventi, { tipo: 'tratto', id: o.id, parola: nome(r).toLowerCase(), testo: `Nessuno l'ha voluto: ${nome(r)} va a ${o.nome}.` });
    }
    for (const r of roba(s)) delete r.gruppo;
    for (const c of lista(s)) if (c.stato !== 'attivo') {
      const sue = di(s, c);
      if (!sue.length) continue;
      for (const r of sue) Object.assign(r, { di: null, x: c.x, y: c.y });
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'a terra', testo: `A ${c.nome} cade di mano: ${sue.map(nome).join(', ')}.` });
    }
    luci(s);
  }
  const inMano = (s, c) => di(s, c).map((r) => ({ id: r.id, che: r.che, n: nome(r), d: def(r.che).d }));
  const forza = (s, c, attacco) => (attacco && attacco.tipo === 'mischia' ? di(s, c).reduce((t, r) => t + (def(r.che).piu || 0), 0) : 0);

  const SQ_ROBA5E = { sparge, libero, mucchio, visibili, trovata, capi, gesti, gesto, cadono, inMano, ha, forza, def };
  if (isNode) module.exports = SQ_ROBA5E;
  else root.SQ_ROBA5E = SQ_ROBA5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
