/* Baratro D&D 5e — I segni: quello che magie, strade e nodi lasciano per terra, in ogni scontro.
   Stato solo JSON in mappa.segni: [{t, x, y, fino, di, dati}]. fino = ultimo giro in cui il segno c'è. Sta sulla mappa, così lo legge anche chi conta il tiro (danno5e.js).
     brace   chi ci passa o ci finisce il giro si brucia, eroi compresi. Nei luoghi a stanze è fuoco vero (baratro5e.js): si allarga e fa luce
     pietra  un muro: non si passa e non si vede attraverso. La casella torna libera quando cade
     sete    si cammina al doppio del costo, e il Sangue perso dai nemici lì dentro diventa Vita di chi l'ha lanciata
     luce    chi colpisce un nemico lì dentro ha vantaggio
     laccio  il primo nemico che ci passa cade, se non resiste con la Destrezza; dati.sotto = chi ce l'ha già ai piedi (scatta se si muove)
     crepa   si cammina al doppio del costo; con «Inghiotte» ferisce i nemici che ci finiscono il giro
     soglia  il primo nemico che ci entra, se non resiste con la Saggezza, torna da dove era partito
     sacro   i nemici attaccano con svantaggio chi ci sta sopra
     campana suona a fine giro: cura i compagni vicini e ferisce i nemici vicini
     confine i nemici che ci passano si feriscono, e chi non resiste si ferma lì
     seme    niente, finché il druido non lo fa sbocciare; rovo: rallenta tutti e a fine giro ferisce i nemici
   Fuori dalla mappa, scritti sui nemici: il conto (c.conto = {di, fino, resto}), le ferite degli eroi tornano a lui; la corda (c.corda = {con, fino, di}), chi ferisce uno ferisce anche l'altro; le cariche (c.cariche = {n, di}), che lo stregone fa esplodere.
   Qui stanno anche le spinte: un nemico spinto passa sui segni come se ci camminasse, ed è così che due strade si combinano.
   Chi chiama: magia5e.js (tipo 'luogo'), strade5e.js (passi dei poteri), combat5e.js (passi, danni, fine giro), danno5e.js, guardia5e.js. */
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined';
  const G = isNode ? require('./griglia5e.js') : root.SQ_GRIGLIA5E;
  const R5 = isNode ? require('./rules5e.js') : root.SQ_RULES5E;
  const CO = isNode ? require('./condizioni5e.js') : root.SQ_CONDIZIONI5E;
  const SP = isNode ? require('./armi-speciali5e.js') : root.SQ_SPECIALI5E;
  const BA = () => (isNode ? require('./baratro5e.js') : root.SQ_BARATRO5E); // si carica dopo

  const BRUCIA = [1, 6, 0], CADE = [1, 6, 0], SBATTE = [1, 6, 0];
  const CORDA = 3, SOGLIE = 2, STRATTONE = 4; // giri della corda, soglie aperte insieme per ognuno, caselle dello strattone
  const SEMI = 4, CONFINE = 3, CONTO = 2, TRAVERSA = 5; // semi a terra per ognuno, giri del confine e del conto, caselle della corsa del monaco
  const CARICHE = 3, SUONA = 3, PASSI_BALLO = 4; // cariche su un nemico, giri della campana, caselle che fa chi balla
  const LACCI = 3, STRAPPO = 2; // lacci a terra insieme per ognuno, caselle da cui lo strappo tira
  const CROCE = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
  const quadro = (r) => { const l = []; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) l.push([x, y]); return l; };

  const lista = (s) => Object.values(s.creature);
  const tutti = (s) => s.mappa.segni || [];
  const qui = (mappa, t, x, y) => (mappa.segni || []).find((q) => q.t === t && q.x === x && q.y === y) || null;
  const ha = (c, fa) => SP.di(c, fa).length > 0;
  const capo = (c) => c.ruolo === 'capo' || c.ruolo === 'boss';
  const occupata = (s, x, y, tranne) => lista(s).some((o) => o !== tranne && o.stato !== 'morto' && o.x === x && o.y === y);
  const brucia = (s, x, y) => Boolean(qui(s.mappa, 'brace', x, y) || (s.esplora && BA().brucia(s, x, y)));
  // i fuochi non toccano chi ha «Mani fredde», né i suoi compagni finché è in piedi
  const alSicuro = (s, c) => c.lato === 'pg' && lista(s).some((o) => o.lato === 'pg' && o.stato === 'attivo' && ha(o, 'mani_fredde'));

  const INGOMBRA = new Set(['sete', 'crepa', 'rovo']); // rallentano chi ci passa

  /* ---- Mettere e togliere ---- */
  function metti(s, t, celle, di, giri, dati) {
    const m = s.mappa, messi = [];
    if (!m.segni) m.segni = [];
    const fino = s.round + giri - 1 + (di && ha(di, 'dura') ? 1 : 0);
    for (const [x, y] of celle) {
      if (!G.libera(m, x, y) || (m.stanze && s.esplora && !s.esplora.scoperte.includes(m.stanze[y][x]) && t !== 'pietra')) continue;
      if (t === 'brace' && s.esplora) { if (BA().accendi(s, x, y)) messi.push([x, y]); continue; }
      const k = G.chiave(x, y), gia = qui(m, t, x, y);
      if (t === 'pietra') {
        if (occupata(s, x, y) || (s.oggetti || []).some((o) => o.celle.some((q) => q.x === x && q.y === y))) continue;
        m.celle[y][x] = 1;
      }
      if (gia) { gia.fino = Math.max(gia.fino, fino); messi.push([x, y]); continue; }
      const q = { t, x, y, fino, di: di ? di.id : null, ...(dati ? { dati } : {}) };
      if (INGOMBRA.has(t)) {
        if (!Array.isArray(m.difficile)) m.difficile = [...(m.difficile || [])];
        if (!m.difficile.includes(k)) { m.difficile.push(k); q.dati = { ...(q.dati || {}), ingombra: true }; }
      }
      m.segni.push(q);
      messi.push([x, y]);
    }
    return messi;
  }
  function togli(s, chi) {
    const m = s.mappa, via = tutti(s).filter(chi);
    if (!via.length) return via;
    m.segni = m.segni.filter((q) => !via.includes(q));
    for (const q of via) {
      // una porta richiusa mentre le pietre erano sulla soglia resta chiusa
      if (q.t === 'pietra' && !(s.esplora && s.esplora.porte.some((p) => p.x === q.x && p.y === q.y && !p.aperta))) m.celle[q.y][q.x] = 0;
      if (q.dati && q.dati.ingombra) {
        // se sotto c'è un altro segno che rallenta, la casella resta difficile finché dura quello
        const altro = m.segni.find((z) => INGOMBRA.has(z.t) && z.x === q.x && z.y === q.y), k = G.chiave(q.x, q.y);
        if (altro) altro.dati = { ...(altro.dati || {}), ingombra: true };
        else m.difficile = m.difficile.filter((z) => z !== k);
      }
    }
    return via;
  }

  /* ---- Chi ci passa ---- */
  function scottato(s, c, eventi, rng, H, testo) {
    if (c.stato !== 'attivo' || alSicuro(s, c)) return;
    H.ferisci(s, c, R5.tiraDadi(BRUCIA, { rng }).tot, 'fuoco', eventi, rng, testo);
  }
  // una volta sola per mossa, come nei luoghi a stanze (lì ci pensa baratro5e.js)
  function calpesta(s, c, via, eventi, rng, H) {
    if (s.esplora || c.stato !== 'attivo' || !via.some(([x, y]) => qui(s.mappa, 'brace', x, y))) return;
    scottato(s, c, eventi, rng, H, `${c.nome} passa nel fuoco`);
  }
  // un passo da «da» a «a»: il laccio o la soglia scattano? Chi ci cade si ferma. «origine» = da dove si era mosso
  function scatta(s, c, da, a, eventi, rng, H, origine) {
    if (c.lato === 'pg' || c.stato !== 'attivo' || !tutti(s).length) return false;
    const porta = !capo(c) && qui(s.mappa, 'soglia', a.x, a.y);
    if (porta && rimanda(s, c, porta, origine || [da.x, da.y], eventi, rng, H)) return true;
    const riga = qui(s.mappa, 'confine', a.x, a.y);
    if (riga && !qui(s.mappa, 'confine', da.x, da.y) && sbarra(s, c, riga, eventi, rng, H)) return true;
    if (c.stato !== 'attivo' || s.finito) return true;
    const l = tutti(s).find((q) => q.t === 'laccio' && (q.dati && q.dati.sotto ? q.dati.sotto === c.id && q.x === da.x && q.y === da.y : q.x === a.x && q.y === a.y));
    if (!l) return false;
    return prende(s, c, l, eventi, rng, H);
  }
  // il confine del paladino ferisce chi lo passa e ferma chi non resiste; i capi si feriscono e basta
  function sbarra(s, c, q, eventi, rng, H) {
    const chi = s.creature[q.di] || c, cd = 8 + R5.pb(chi.livello || 1) + R5.mod((chi.stats && chi.stats.CAR) || 10), ts = CO.tiroSalvezza(c, 'SAG', cd, { rng }), fermo = !ts.ok && !capo(c);
    const n = R5.tiraDadi([2, 8, 0], { rng }).tot;
    H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: fermo ? 'di qui no' : 'passa il confine', testo: `${c.nome} ${fermo ? 'si ferma sul confine' : 'passa il confine'} di ${chi.nome} (${ts.tot} contro ${cd}).` });
    if (fermo && ha(chi, 'ginocchio') && !CO.ha(c, 'prono')) CO.aggiungi(c, 'prono');
    H.infliggi(s, chi, c, ts.ok ? Math.floor(n / 2) : n, 'radioso', eventi, rng, `Il confine brucia ${c.nome}`);
    return fermo;
  }
  function rimanda(s, c, q, [x, y], eventi, rng, H) {
    const chi = s.creature[q.di] || c, cd = 8 + R5.pb(chi.livello || 1) + R5.mod((chi.stats && chi.stats.CAR) || 10), ts = CO.tiroSalvezza(c, 'SAG', cd, { rng });
    togli(s, (z) => z === q);
    if (ts.ok || occupata(s, x, y, c) || !G.libera(s.mappa, x, y)) {
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'passa la soglia', testo: `${c.nome} attraversa la soglia di ${chi.nome} e non si perde (${ts.tot} contro ${cd}).` });
      return false;
    }
    const da = [c.x, c.y];
    c.x = x; c.y = y;
    H.emetti(s, eventi, { tipo: 'spingi', da: chi.id, a: c.id, riuscito: true, spinto: { da, via: [[x, y]] }, testo: `${c.nome} entra nella soglia ed esce da dove era partito (${ts.tot} contro ${cd}).` });
    if (ha(chi, 'soglia_fredda')) H.infliggi(s, chi, c, R5.tiraDadi([2, 6, 0], { rng }).tot, 'necrotico', eventi, rng, `La soglia morde ${c.nome}`);
    return true;
  }
  function prende(s, c, l, eventi, rng, H) {
    const chi = s.creature[l.di] || c;
    togli(s, (q) => q === l);
    const cd = 8 + R5.pb(chi.livello || 1) + R5.mod((chi.stats && chi.stats.DES) || 10), ts = CO.tiroSalvezza(c, 'DES', cd, { rng, contro: 'prono' });
    H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: ts.ok ? 'schiva il laccio' : 'nel laccio', testo: ts.ok ? `Il filo di ${chi.nome} si tende, ma ${c.nome} tiene i piedi (${ts.tot} contro ${cd}).` : `Il filo si tende: ${c.nome} finisce nel laccio di ${chi.nome} (${ts.tot} contro ${cd}).` });
    if (!ts.ok && !CO.ha(c, 'prono')) CO.aggiungi(c, 'prono');
    if (!ts.ok && ha(chi, 'legato') && !capo(c)) CO.aggiungi(c, 'trattenuto', { fonte: chi.id, scade: { quando: 'fine', di: c.id } });
    if (ha(chi, 'filo_unto')) metti(s, 'brace', [[c.x, c.y]], chi, 2);
    const danni = R5.tiraDadi([CADE[0] + (chi.livello >= 5 ? 1 : 0) + (chi.livello >= 11 ? 1 : 0), CADE[1], 0], { rng }).tot;
    H.infliggi(s, chi, c, ts.ok ? Math.max(1, Math.floor(danni / 2)) : danni, 'contundente', eventi, rng, `Il laccio ferisce ${c.nome}`);
    return !ts.ok;
  }
  // quando si alza dalla casella di partenza, chi ha la strada dei lacci ne lascia uno
  function lascia(s, c, x, y, eventi, H) {
    if (c.lato === 'pg' && c.stato === 'attivo' && ha(c, 'soglie') && s.turno && !s.turno.soglia && (c.x !== x || c.y !== y)) {
      const max = SOGLIE + (ha(c, 'tre_soglie') ? 1 : 0);
      if (metti(s, 'soglia', [[x, y]], c, 2 + (ha(c, 'tre_soglie') ? 1 : 0)).length) {
        s.turno.soglia = true;
        const mie = tutti(s).filter((q) => q.t === 'soglia' && q.di === c.id), troppe = mie.slice(0, Math.max(0, mie.length - max));
        if (troppe.length) togli(s, (q) => troppe.includes(q));
        H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'soglia', testo: `Dove stava ${c.nome} resta una soglia aperta.` });
      }
    }
    if (c.lato !== 'pg' || c.stato !== 'attivo' || !ha(c, 'lacci') || !s.turno || s.turno.laccio || (c.x === x && c.y === y)) return;
    if (!laccio(s, c, x, y)) return;
    s.turno.laccio = true;
    H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'laccio', testo: `${c.nome} lascia un laccio dov'era.` });
  }
  function laccio(s, c, x, y, sotto) {
    if (qui(s.mappa, 'laccio', x, y) || !metti(s, 'laccio', [[x, y]], c, 99, sotto ? { sotto } : null).length) return false;
    const miei = tutti(s).filter((q) => q.t === 'laccio' && q.di === c.id), troppi = miei.slice(0, Math.max(0, miei.length - (ha(c, 'tela') ? LACCI + 2 : LACCI)));
    if (troppi.length) togli(s, (q) => troppi.includes(q));
    return true;
  }

  /* ---- Spingere ---- */
  // tirare m verso c è spingerlo dal lato opposto
  const verso = (c, m) => ({ x: 2 * m.x - c.x, y: 2 * m.y - c.y });
  /* m va via da «da» di n caselle, e passa sui segni. Con la strada Argine chi sbatte contro un muro, una pietra o qualcuno si fa male.
     Restituisce le caselle fatte. I capi non si spostano e non sbattono. */
  function spingi(s, c, m, n, eventi, rng, H, da = c, verbo = 'spinge via') {
    if (m.stato !== 'attivo' || capo(m) || G.TAGLIE.indexOf(m.taglia || 'media') > G.TAGLIE.indexOf(c.taglia || 'media') + 1) return 0;
    const dx = Math.sign(m.x - da.x), dy = Math.sign(m.y - da.y), partenza = [m.x, m.y], via = [];
    if (!dx && !dy) return 0;
    let sbatte = false, preso = false;
    for (let i = 0; i < n && !preso; i++) {
      const x = m.x + dx, y = m.y + dy;
      if (!G.libera(s.mappa, x, y) || occupata(s, x, y, m)) { sbatte = true; break; }
      const prima = { x: m.x, y: m.y };
      m.x = x; m.y = y; via.push([x, y]);
      if (i === 0) H.emetti(s, eventi, { tipo: 'spingi', da: c.id, a: m.id, riuscito: true, spinto: { da: partenza, via }, testo: `${c.nome} ${verbo} ${m.nome}.` });
      preso = scatta(s, m, prima, m, eventi, rng, H);
    }
    if (via.length) H.calpesta(s, m, via, eventi, rng);
    if (sbatte && ha(c, 'sposta') && m.stato === 'attivo' && !s.finito) {
      const forte = ha(c, 'schianto');
      H.emetti(s, eventi, { tipo: 'tratto', id: m.id, parola: 'sbatte', testo: `${m.nome} non ha dove andare e sbatte.` });
      if (forte && !CO.ha(m, 'prono')) CO.aggiungi(m, 'prono');
      H.infliggi(s, c, m, R5.tiraDadi([SBATTE[0] + (forte ? 1 : 0), SBATTE[1], 0], { rng }).tot, 'contundente', eventi, rng, `L'urto ferisce ${m.nome}`);
    }
    return via.length;
  }
  // il primo colpo in mischia a segno di ogni turno sposta chi lo prende
  function dopoColpo(s, att, bers, attacco, eventi, rng, H) {
    if (att.lato !== 'pg' || attacco.magia || !s.turno || s.finito) return;
    if (attacco.tipo === 'mischia' && !s.turno.crepa && bers.lato !== 'pg' && ha(att, 'crepa')) {
      s.turno.crepa = true;
      if (metti(s, 'crepa', (ha(att, 'crepa_larga') ? CROCE : [[0, 0]]).map(([a, b]) => [bers.x + a, bers.y + b]), att, 2).length) H.emetti(s, eventi, { tipo: 'tratto', id: bers.id, parola: 'il pavimento cede', testo: `Sotto ${bers.nome} il pavimento si spacca.` });
    }
    conduce(s, att, bers, eventi, rng, H);
    semina(s, att, bers, eventi, H);
    primoColpo(s, att, bers, attacco, eventi, H);
    stona(s, att, bers, eventi, rng, H);
    const lontano = G.distanza(att, bers);
    if (attacco.tipo === 'distanza' && !s.turno.tirato && lontano > 1 && bers.stato === 'attivo' && ha(att, 'tira')) {
      s.turno.tirato = true;
      spingi(s, att, bers, Math.min(ha(att, 'corda_lunga') ? 2 : 1, lontano - 1), eventi, rng, H, verso(att, bers), 'tira a sé');
      return;
    }
    if (attacco.tipo !== 'mischia' || s.turno.spinto || !ha(att, 'sposta')) return;
    if (bers.stato !== 'attivo' || G.distanza(att, bers) > 1 || s.finito) return;
    s.turno.spinto = true;
    spingi(s, att, bers, 1, eventi, rng, H);
  }
  // un colpo di opportunità di chi ha «Nessuno passa» ferma chi se ne andava
  const ferma = (e, r) => Boolean(r && r.colpito && ha(e, 'ferma'));

  /* ---- Paladino, monaco, druido: che cosa lascia il primo colpo del turno ---- */
  function primoColpo(s, c, m, attacco, eventi, H) {
    if (attacco.tipo !== 'mischia' || m.lato === 'pg' || s.turno.primoSegno) return;
    if (ha(c, 'illumina')) {
      s.turno.primoSegno = true;
      if (m.stato === 'attivo' && metti(s, 'luce', [[m.x, m.y]], c, 1).length) H.emetti(s, eventi, { tipo: 'tratto', id: m.id, parola: 'in piena luce', testo: `Il colpo di ${c.nome} accende il pavimento sotto ${m.nome}: chi lo attacca ha vantaggio.` });
    } else if (ha(c, 'scivola')) {
      s.turno.primoSegno = s.turno.disimpegno = true;
      s.turno.movimento += 2;
      if (Number.isFinite(s.turno.movimentoTot)) s.turno.movimentoTot += 2;
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'scivola via', testo: `${c.nome} colpisce ed è già altrove: 2 passi in più, e nessuno lo colpisce mentre se ne va.` });
    }
  }
  function seme(s, c, x, y) {
    if (qui(s.mappa, 'seme', x, y) || !metti(s, 'seme', [[x, y]], c, 99).length) return false;
    const miei = tutti(s).filter((q) => q.t === 'seme' && q.di === c.id), troppi = miei.slice(0, Math.max(0, miei.length - SEMI));
    if (troppi.length) togli(s, (q) => troppi.includes(q));
    return true;
  }
  function semina(s, c, m, eventi, H) {
    if (!s.turno || s.turno.seme || c.lato !== 'pg' || m.lato === 'pg' || !ha(c, 'semina')) return;
    s.turno.seme = true;
    if (seme(s, c, m.x, m.y)) H.emetti(s, eventi, { tipo: 'tratto', id: m.id, parola: 'un seme', testo: `Sotto ${m.nome} resta un seme.` });
  }
  const raggioSeme = (c) => (ha(c, 'radici_lunghe') ? 2 : 1);
  const daiSemi = (s, c, chi) => { const l = tutti(s).filter((q) => q.t === 'seme' && q.di === c.id); return chi.filter((o) => l.some((q) => G.distanza(q, o) <= raggioSeme(c))); };
  const feriti = (s) => lista(s).filter((o) => o.lato === 'pg' && o.stato === 'attivo' && o.hp < o.hpMax);

  /* ---- Il conto dell'Ecomante: quello che gli eroi perdono lo perde anche chi porta il conto ---- */
  function rende(s, ferito, q, eventi, rng, H) {
    if (!(q > 0)) return;
    for (const c of lista(s)) if (c.lato === 'pg' && c.stato === 'attivo' && ha(c, 'raccoglie') && c.raccolto !== s.round && Number.isFinite(c.voci) && c.voci < 5) {
      c.raccolto = s.round; c.voci += 1;
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: '+1 Voce', testo: `Qualcuno, là sotto, ha sentito la ferita di ${ferito.nome}: ${c.nome} ha una Voce in più.` });
    }
    for (const o of vivi(s).filter((z) => z.conto && z.conto.fino >= s.round && z.conto.resto > 0)) {
      if (s.finito) return;
      const k = o.conto, c = s.creature[k.di] || ferito, n = Math.min(q, k.resto);
      k.resto -= n;
      H.infliggi(s, c, o, n + (ha(c, 'interessi') ? R5.tiraDadi([1, 6, 0], { rng }).tot : 0), 'necrotico', eventi, rng, `La ferita di ${ferito.nome} torna a ${o.nome}`);
    }
  }
  function apreConto(s, c, o) { o.conto = { di: c.id, fino: s.round + CONTO - 1, resto: 10 + 2 * (c.livello || 1) }; }
  // chi cade lascia il conto al più vicino e, con «Semi vivi», un seme dov'era
  function lasciato(s, m, eventi, H) {
    for (const c of lista(s)) if (c.lato === 'pg' && c.stato === 'attivo' && ha(c, 'semi_vivi')) seme(s, c, m.x, m.y);
    const k = m.conto, c = k && s.creature[k.di];
    delete m.conto;
    if (!c || k.fino < s.round || !ha(c, 'eredita')) return;
    const o = vivi(s).filter((z) => z !== m && !z.conto).sort((a, b) => G.distanza(a, m) - G.distanza(b, m))[0];
    if (!o) return;
    apreConto(s, c, o);
    H.emetti(s, eventi, { tipo: 'tratto', id: o.id, parola: 'porta il conto', testo: `${m.nome} cade, e il conto passa a ${o.nome}.` });
  }

  /* ---- Cariche dello stregone e nota stonata del bardo ---- */
  // un'arma che tocca un nemico carico fa saltare una scintilla su quello accanto
  function conduce(s, att, m, eventi, rng, H) {
    const c = m.lato !== 'pg' && m.cariche && s.creature[m.cariche.di];
    if (!c || s.turno.scintilla || !ha(c, 'conduce')) return;
    const o = vivi(s).filter((z) => z !== m && G.distanza(z, m) <= 2).sort((a, b) => G.distanza(a, m) - G.distanza(b, m))[0];
    if (!o) return;
    s.turno.scintilla = true;
    H.infliggi(s, c, o, R5.tiraDadi([1, 6, 0], { rng }).tot, 'fulmine', eventi, rng, `Una scintilla salta da ${m.nome} a ${o.nome}`);
  }
  // il primo nemico ferito nel turno perde la reazione: chi gli sta accanto se ne va senza essere colpito
  function stona(s, c, m, eventi, rng, H) {
    if (!s.turno || s.turno.stona || c.lato !== 'pg' || m.lato === 'pg' || m.stato !== 'attivo' || s.finito || !ha(c, 'stona')) return;
    s.turno.stona = true;
    m.reazione = false;
    H.emetti(s, eventi, { tipo: 'tratto', id: m.id, parola: 'stordito dal canto', testo: `La nota stonata confonde ${m.nome}: fino al suo turno non colpisce chi si allontana.` });
    if (ha(c, 'barcolla')) spingi(s, c, m, 1, eventi, rng, H, c, 'fa barcollare');
  }
  // chi cade carico passa le cariche al nemico più vicino
  function salta(s, m, eventi, H) {
    const k = m.cariche, c = k && s.creature[k.di];
    delete m.cariche;
    if (!c || !ha(c, 'cariche_saltano')) return;
    const o = vivi(s).filter((z) => z !== m && G.distanza(z, m) <= 6).sort((a, b) => G.distanza(a, m) - G.distanza(b, m))[0];
    if (!o) return;
    o.cariche = { n: Math.min(CARICHE, (o.cariche ? o.cariche.n : 0) + k.n), di: c.id };
    H.emetti(s, eventi, { tipo: 'tratto', id: o.id, parola: `carico ×${o.cariche.n}`, testo: `${m.nome} cade, e le sue cariche saltano addosso a ${o.nome}.` });
  }

  /* ---- La corda: due nemici legati si dividono le ferite ---- */
  const legatiA = (s, m) => (m.corda && m.corda.fino >= s.round ? m.corda.con.map((id) => s.creature[id]).filter((o) => o && o.stato === 'attivo') : []);
  const legatiDa = (s, c) => lista(s).filter((o) => o.stato === 'attivo' && o.corda && o.corda.di === c.id && legatiA(s, o).length);
  const eco = new Set(); // la ferita che arriva dalla corda non rimbalza
  function tende(s, m, d, eventi, rng, H) {
    if (m.cariche && d.stato === 'morto') salta(s, m, eventi, H);
    if (m.lato === 'pg') rende(s, m, d.inflitti, eventi, rng, H);
    else if (d.stato === 'morto') lasciato(s, m, eventi, H);
    if (m.lato === 'pg' || !m.corda || eco.has(s)) return;
    const altri = legatiA(s, m), c = s.creature[m.corda.di] || m, caduto = d.stato === 'morto';
    eco.add(s);
    try {
      for (const o of altri) {
        const q = Math.floor(d.inflitti / 2);
        if (q > 0) H.infliggi(s, c, o, q, 'forza', eventi, rng, `La corda si tende e ferisce anche ${o.nome}`);
        if (!caduto || o.stato !== 'attivo' || !ha(c, 'peso_morto')) continue;
        if (!capo(o)) CO.aggiungi(o, 'trattenuto', { fonte: c.id, scade: { quando: 'fine', di: o.id } });
        H.infliggi(s, c, o, R5.tiraDadi([2, 8, 0], { rng }).tot, 'contundente', eventi, rng, `${m.nome} cade e il suo peso trascina ${o.nome}`);
      }
    } finally { eco.delete(s); }
  }

  /* ---- Danni ---- */
  // il Sangue di un nemico caduto nella terra che beve torna a chi l'ha lanciata, fino a livello + 3 a giro
  function beve(s, m, q, eventi, H) {
    if (!(q > 1) || m.lato === 'pg') return;
    const z = qui(s.mappa, 'sete', m.x, m.y), c = z && s.creature[z.di];
    if (!c || c.stato !== 'attivo' || c.hp >= c.hpMax) return;
    if (!c.bevuto || c.bevuto.round !== s.round) c.bevuto = { round: s.round, q: 0 };
    const v = Math.min(Math.floor(q / 2), (c.livello || 1) + 3 - c.bevuto.q, c.hpMax - c.hp);
    if (v <= 0) return;
    c.bevuto.q += v;
    c.hp += v;
    H.emetti(s, eventi, { tipo: 'cura', id: c.id, cura: v, testo: `La terra beve, e ${c.nome} recupera ${v} di Vita.` });
  }
  // chi mette il fuoco sotto il primo nemico che ferisce con una magia, a ogni turno
  function dopoMagia(s, c, m, eventi, H, rng) {
    if (s.turno && !s.turno.carica && m.lato !== c.lato && m.stato === 'attivo' && ha(c, 'carica')) {
      s.turno.carica = true;
      m.cariche = { n: Math.min(CARICHE, (m.cariche ? m.cariche.n : 0) + 1), di: c.id };
      H.emetti(s, eventi, { tipo: 'tratto', id: m.id, parola: m.cariche.n === 1 ? 'carico' : `carico ×${m.cariche.n}`, testo: `La magia di ${c.nome} resta addosso a ${m.nome}: ${m.cariche.n === 1 ? 'una carica' : m.cariche.n + ' cariche'}.` });
    }
    stona(s, c, m, eventi, rng, H);
    semina(s, c, m, eventi, H);
    if (!s.turno || s.turno.scia || !ha(c, 'scia') || m.lato === c.lato) return;
    s.turno.scia = true;
    if (metti(s, 'brace', [[m.x, m.y]], c, 2).length) H.emetti(s, eventi, { tipo: 'tratto', id: m.id, parola: 'fuoco sotto', testo: `La magia di ${c.nome} resta per terra e brucia.` });
  }
  // la prima cura con una magia di ogni turno lascia terra sacra sotto chi la riceve
  function benedice(s, c, t, eventi, H) {
    if (!s.turno || s.turno.sacro || !ha(c, 'sacro')) return;
    s.turno.sacro = true;
    if (metti(s, 'sacro', (ha(c, 'sacro_largo') ? CROCE : [[0, 0]]).map(([a, b]) => [t.x + a, t.y + b]), c, 2).length) H.emetti(s, eventi, { tipo: 'tratto', id: t.id, parola: 'terra sacra', testo: `Sotto ${t.nome} la terra è sacra: chi lo attacca ha svantaggio.` });
  }
  const svantaggio = (mappa, att, bers) => (att.lato !== 'pg' && bers.lato === 'pg' && qui(mappa, 'sacro', bers.x, bers.y) ? 'terra sacra' : null);
  function rintocca(s, q, eventi, rng, H) {
    const c = s.creature[q.di];
    if (!c) return;
    const r = ha(c, 'campana_larga') ? 3 : 2, vicino = (o) => o.stato === 'attivo' && G.distanza(o, q) <= r && G.copertura(s.mappa, [], q, o).livello < 3;
    H.emetti(s, eventi, { tipo: 'segni', testo: `La campana di ${c.nome} suona.` });
    for (const o of lista(s).filter((z) => z.lato === 'pg' && vicino(z) && z.hp < z.hpMax)) {
      const v = Math.min(o.hpMax - o.hp, 2 + Math.floor((c.livello || 1) / 2));
      o.hp += v;
      H.emetti(s, eventi, { tipo: 'cura', id: o.id, cura: v, testo: `${o.nome} recupera ${v} di Vita.` });
    }
    const cd = 8 + R5.pb(c.livello || 1) + R5.mod((c.stats && c.stats.SAG) || 10);
    for (const o of vivi(s).filter(vicino)) {
      if (s.finito) break;
      if (ha(c, 'campana_paura') && !CO.tiroSalvezza(o, 'SAG', cd, { rng, contro: 'spaventato' }).ok) CO.aggiungi(o, 'spaventato', { fonte: c.id, scade: { quando: 'fine', di: o.id } });
      H.infliggi(s, c, o, R5.tiraDadi([1, 8, 0], { rng }).tot, 'radioso', eventi, rng, `Il rintocco scuote ${o.nome}`);
    }
  }
  const vantaggio = (mappa, att, bers) => (att.lato === 'pg' && bers.lato !== 'pg' && qui(mappa, 'luce', bers.x, bers.y) ? 'la luce lo tradisce' : null);

  /* ---- Fine giro: chi è rimasto nel fuoco si brucia, poi cade quello che ha finito il suo tempo ---- */
  function fineGiro(s, eventi, rng, H) {
    if (!tutti(s).length) return;
    if (!s.esplora) for (const c of lista(s)) if (!s.finito && qui(s.mappa, 'brace', c.x, c.y)) scottato(s, c, eventi, rng, H, `Il fuoco è addosso a ${c.nome}`);
    for (const c of lista(s)) {
      const q = c.lato !== 'pg' && c.stato === 'attivo' && !s.finito && qui(s.mappa, 'crepa', c.x, c.y), chi = q && s.creature[q.di];
      if (chi && ha(chi, 'inghiotte')) H.infliggi(s, chi, c, R5.tiraDadi([1, 8, 0], { rng }).tot, 'contundente', eventi, rng, `La crepa si chiude addosso a ${c.nome}`);
    }
    for (const c of vivi(s)) {
      const q = !s.finito && qui(s.mappa, 'rovo', c.x, c.y), chi = q && s.creature[q.di];
      if (chi) H.infliggi(s, chi, c, R5.tiraDadi([1, 8, 0], { rng }).tot, 'perforante', eventi, rng, `I rovi stringono ${c.nome}`);
    }
    for (const q of tutti(s).filter((z) => z.t === 'campana')) if (!s.finito) rintocca(s, q, eventi, rng, H);
    const via = togli(s, (q) => q.fino < s.round);
    if (via.some((q) => q.t === 'pietra')) H.emetti(s, eventi, { tipo: 'segni', testo: 'Le pietre ricadono nel pavimento: di lì si passa di nuovo.' });
  }

  /* ---- Magie che agiscono sul luogo (data5e.js, tipo 'luogo'): forma, durata, che cosa succede appena cadono ---- */
  const MAGIE = {
    cenere_viva: { t: 'brace', giri: 3, breve: 'fuoco per terra, 3 giri' },
    luce_che_ricorda: { t: 'luce', giri: 2, breve: 'vantaggio su chi è dentro, 2 giri' },
    terra_che_beve: { t: 'sete', giri: 3, breve: 'rallenta, e il loro Sangue ti cura' },
    pietre_in_piedi: { t: 'pietra', giri: 2, breve: 'un muro di 3 caselle, 2 giri' }
  };
  /* le caselle toccate, prima di guardare che cosa c'è sopra. Il muro sta di traverso rispetto a chi lo chiama */
  function forma(c, id, x, y) {
    const largo = ha(c, 'largo') ? 1 : 0, t = MAGIE[id].t;
    if (t === 'pietra') {
      const oriz = Math.abs(y - c.y) >= Math.abs(x - c.x), l = [];
      for (let i = -1 - largo; i <= 1 + largo; i++) l.push(oriz ? [x + i, y] : [x, y + i]);
      return l;
    }
    if (t === 'brace') return largo ? quadro(1).map(([a, b]) => [x + a, y + b]) : CROCE.map(([a, b]) => [x + a, y + b]);
    return quadro(1 + largo).filter(([a, b]) => Math.abs(a) + Math.abs(b) < 4).map(([a, b]) => [x + a, y + b]);
  }
  // le caselle che cambierebbero davvero: per l'anteprima e per non sprecare la carica
  function valide(s, c, id, x, y) {
    const pietra = MAGIE[id].t === 'pietra', st = s.mappa.stanze, nota = (a, b) => !s.esplora || !st || s.esplora.scoperte.includes(st[b][a]) || (/\d/.test(st[b][a]) && pietra);
    return forma(c, id, x, y).filter(([a, b]) => G.libera(s.mappa, a, b) && nota(a, b) && !(pietra && (occupata(s, a, b) || (s.oggetti || []).some((o) => o.celle.some((q) => q.x === a && q.y === b)))));
  }
  const dentro = (s, celle, lato) => lista(s).filter((o) => o.stato === 'attivo' && (!lato || (o.lato === 'pg') === (lato === 'pg')) && celle.some(([x, y]) => o.x === x && o.y === y));

  function lancia(s, c, sp, cella, celle, forza, eventi, rng, H) {
    const { t, giri } = MAGIE[sp.id], presi = dentro(s, celle, 'mostri');
    metti(s, t, celle, c, giri);
    if (t === 'brace') {
      const tiro = R5.tiraDadi(forza.danno, { rng }).tot;
      for (const m of presi) {
        if (s.finito) break;
        const ts = CO.tiroSalvezza(m, 'DES', forza.cd, { rng }), q = ts.ok ? Math.floor(tiro / 2) : tiro;
        if (q > 0) H.infliggi(s, c, m, q, 'fuoco', eventi, rng, `${m.nome} ${ts.ok ? 'salta indietro in tempo' : 'ha il fuoco sotto i piedi'} (${ts.tot} contro ${forza.cd}): ${q} Sangue`);
      }
    } else if (t === 'luce' && s.esplora) {
      // nei luoghi a stanze: la stanza torna chiara, e si accende uno dei punti che nascondono qualcosa
      const e = s.esplora, k = (s.mappa.stanze[cella.y] || [])[cella.x], p = e.punti.find((q) => q.stanza === k && q.pieno && !q.fatto && !q.segnato);
      e.buie = e.buie.filter((z) => z !== k);
      if (p) p.segnato = true;
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'ricorda', testo: p ? 'La luce ricorda chi è passato di qui: un punto della stanza resta acceso. Cercate lì.' : 'La luce ricorda chi è passato di qui, ma in questa stanza non ha lasciato niente.' });
    }
    if (presi.length && t !== 'brace') H.emetti(s, eventi, { tipo: 'tratto', id: presi[0].id, parola: t === 'luce' ? 'in piena luce' : 'la terra trattiene', testo: t === 'luce' ? 'Chi colpisce un nemico nella luce ha vantaggio.' : 'Lì dentro ogni passo costa il doppio.' });
  }

  /* ---- Poteri delle strade ---- */
  const fuochi = (s) => tutti(s).filter((q) => q.t === 'brace').map((q) => ({ x: q.x, y: q.y })).concat(s.esplora ? s.esplora.fuochi : []);
  const vicinoAlFuoco = (s) => { const f = fuochi(s); return lista(s).filter((o) => o.lato !== 'pg' && o.stato === 'attivo' && f.some((q) => G.distanza(q, o) <= 1)); };
  const tirabili = (s, c) => { const l = tutti(s).filter((q) => q.t === 'laccio' && q.di === c.id), r = ha(c, 'tela') ? STRAPPO + 2 : STRAPPO;
    return lista(s).filter((o) => o.lato !== 'pg' && o.stato === 'attivo' && l.some((q) => G.distanza(q, o) <= r)); };
  // dove si atterra saltando addosso a m: la casella libera accanto a lui più vicina, senza un muro di mezzo
  function atterra(s, c, m) {
    return quadro(1).map(([a, b]) => ({ x: m.x + a, y: m.y + b })).filter((q) => (q.x !== c.x || q.y !== c.y) && G.libera(s.mappa, q.x, q.y) && !occupata(s, q.x, q.y, c) && G.copertura(s.mappa, [], c, q).livello < 3)
      .sort((p, q) => Number(brucia(s, p.x, p.y)) - Number(brucia(s, q.x, q.y)) || G.distanza(p, c) - G.distanza(q, c))[0] || null;
  }
  // la corsa del monaco: le caselle attraverso t fino alla prima libera dall'altra parte, o niente se c'è un muro
  function oltre(s, c, t) {
    const dx = t.x - c.x, dy = t.y - c.y, n = Math.max(Math.abs(dx), Math.abs(dy)), via = [];
    if (!n || n > TRAVERSA) return null;
    for (let i = 1; i <= n + 3; i++) {
      const x = c.x + Math.round((dx * i) / n), y = c.y + Math.round((dy * i) / n);
      if (!G.libera(s.mappa, x, y)) return null;
      via.push([x, y]);
      if (i > n && !occupata(s, x, y, c)) return via;
    }
    return null;
  }
  // cinque caselle di traverso, davanti a chi le traccia, dalla parte del nemico scelto
  function riga(s, c, t) {
    const dx = t.x - c.x, dy = t.y - c.y, oriz = Math.abs(dy) > Math.abs(dx), k = ha(c, 'linea_lunga') ? 3 : 2, l = [];
    for (let i = -k; i <= k; i++) l.push(oriz ? [c.x + i, c.y + Math.sign(dy)] : [c.x + Math.sign(dx), c.y + i]);
    return l;
  }
  const carichi = (s, c) => vivi(s).filter((o) => o.cariche && o.cariche.di === c.id);
  const vivi = (s) => lista(s).filter((o) => o.lato !== 'pg' && o.stato === 'attivo');
  // perché un potere sui segni adesso non serve a niente
  function vuoto(s, c, f) {
    if (f.f === 'richiama') return vicinoAlFuoco(s).length ? null : 'niente_fuochi';
    if (f.f === 'strappa') return tirabili(s, c).length ? null : 'niente_lacci';
    if (f.f === 'detona') return carichi(s, c).length ? null : 'niente_cariche';
    if (f.f === 'sboccia') return daiSemi(s, c, vivi(s).concat(feriti(s))).length ? null : 'niente_semi';
    if (f.f === 'lega' || f.f === 'balla') return vivi(s).length > 1 ? null : 'niente_coppia';
    if (f.f === 'strattone') return legatiDa(s, c).length ? null : 'niente_corda';
    return null;
  }
  // il bersaglio va bene per questo passo? (privilegi5e.js, valido)
  const puo = (s, c, f, t) => (f.f === 'scambio' ? t !== c && !capo(t) && !CO.ha(c, 'afferrato') && t.stato === 'attivo' : f.f === 'balla' ? !capo(t) : f.f === 'attraversa' ? !CO.ha(c, 'afferrato') && Boolean(oltre(s, c, t)) : f.f === 'balzo' ? Boolean(atterra(s, c, t)) : true);

  function potere(s, c, f, t, cd, dadi, eventi, rng, H) {
    if (f.f === 'richiama') {
      const presi = vicinoAlFuoco(s), tiro = R5.tiraDadi(dadi, { rng }).tot;
      for (const m of presi) {
        if (s.finito) break;
        const ts = CO.tiroSalvezza(m, 'DES', cd, { rng }), q = ts.ok ? Math.floor(tiro / 2) : tiro;
        H.infliggi(s, c, m, q, 'fuoco', eventi, rng, `Il fuoco si alza attorno a ${m.nome} (${ts.tot} contro ${cd}): ${q} Sangue`);
      }
      if (ha(c, 'non_spegne')) { for (const q of tutti(s)) if (q.t === 'brace') q.fino = Math.max(q.fino, s.round + 1); if (s.esplora) s.esplora.fuochi.forEach((q) => { q.eta = 0; }); }
      else { togli(s, (q) => q.t === 'brace'); if (s.esplora) s.esplora.fuochi = []; }
    } else if (f.f === 'strappa') {
      for (const m of tirabili(s, c)) {
        if (s.finito || m.stato !== 'attivo') continue;
        const l = tutti(s).filter((q) => q.t === 'laccio' && q.di === c.id && !occupata(s, q.x, q.y, m)).sort((a, b) => G.distanza(a, m) - G.distanza(b, m))[0];
        if (!l || G.distanza(l, m) > (ha(c, 'tela') ? STRAPPO + 2 : STRAPPO)) continue;
        if (!capo(m) && (m.x !== l.x || m.y !== l.y)) {
          const da = [m.x, m.y];
          m.x = l.x; m.y = l.y;
          H.emetti(s, eventi, { tipo: 'spingi', da: c.id, a: m.id, riuscito: true, spinto: { da, via: [[l.x, l.y]] }, testo: `${c.nome} tira il filo e trascina ${m.nome}.` });
          H.calpesta(s, m, [[l.x, l.y]], eventi, rng);
        }
        if (m.stato === 'attivo') prende(s, m, l, eventi, rng, H);
      }
    } else if (f.f === 'confine') {
      const l = riga(s, c, t);
      togli(s, (q) => q.t === 'confine' && q.di === c.id);
      metti(s, 'confine', l, c, CONFINE + (ha(c, 'finche_reggo') ? 2 : 0));
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'di qui no', testo: `${c.nome} traccia un confine di luce.` });
      for (const o of dentro(s, l, 'mostri')) if (!s.finito) sbarra(s, o, qui(s.mappa, 'confine', o.x, o.y) || { di: c.id }, eventi, rng, H);
    } else if (f.f === 'sboccia') {
      const nemici = daiSemi(s, c, vivi(s)), amici = daiSemi(s, c, feriti(s)), semi = togli(s, (q) => q.t === 'seme' && q.di === c.id), tiro = R5.tiraDadi(dadi, { rng }).tot;
      if (ha(c, 'rovi_restano')) metti(s, 'rovo', semi.flatMap((q) => CROCE.map(([a, b]) => [q.x + a, q.y + b])), c, 2);
      for (const o of amici) {
        const v = Math.min(o.hpMax - o.hp, 4 + Math.floor((c.livello || 1) / 2));
        o.hp += v;
        H.emetti(s, eventi, { tipo: 'cura', id: o.id, cura: v, testo: `I germogli danno ${v} di Vita a ${o.nome}.` });
      }
      for (const o of nemici) {
        if (s.finito || o.stato !== 'attivo') continue;
        const ts = CO.tiroSalvezza(o, 'FOR', cd, { rng }), n = ts.ok ? Math.floor(tiro / 2) : tiro;
        if (!ts.ok && !capo(o)) CO.aggiungi(o, 'trattenuto', { fonte: c.id, scade: { quando: 'fine', di: o.id } });
        H.infliggi(s, c, o, n, 'perforante', eventi, rng, `I germogli ${ts.ok ? 'graffiano' : 'afferrano'} ${o.nome} (${ts.tot} contro ${cd}): ${n} Sangue`);
      }
    } else if (f.f === 'attraversa') {
      const via = oltre(s, c, t), da = [c.x, c.y], [x, y] = via[via.length - 1], presi = dentro(s, via, 'mostri');
      const accanto = ha(c, 'vento_largo') ? vivi(s).filter((o) => !presi.includes(o) && via.some(([a, b]) => G.distanza({ x: a, y: b }, o) <= 1)) : [], fuoco = via.some(([a, b]) => brucia(s, a, b));
      c.x = x; c.y = y;
      H.emetti(s, eventi, { tipo: 'muovi', id: c.id, x, y, da, via, testo: `${c.nome} attraversa ${presi.map((o) => o.nome).join(' e ')} ed esce dall'altra parte.` });
      if (ha(c, 'porta_fuoco') && fuoco) metti(s, 'brace', presi.map((o) => [o.x, o.y]), c, 2);
      else H.calpesta(s, c, via, eventi, rng);
      const tiro = R5.tiraDadi(dadi, { rng }).tot;
      for (const o of [...presi, ...accanto]) {
        if (s.finito || c.stato !== 'attivo') break;
        const ts = CO.tiroSalvezza(o, 'DES', cd, { rng }), n = Math.floor(tiro / (ts.ok ? 2 : 1) / (presi.includes(o) ? 1 : 2));
        if (n > 0) H.infliggi(s, c, o, n, 'contundente', eventi, rng, `${c.nome} passa ${presi.includes(o) ? 'attraverso' : 'accanto a'} ${o.nome} (${ts.tot} contro ${cd}): ${n} Sangue`);
        if (presi.includes(o) && ha(c, 'risucchio') && G.distanza(c, o) > 1) spingi(s, c, o, Math.min(2, G.distanza(c, o) - 1), eventi, rng, H, verso(c, o), 'si trascina dietro');
      }
    } else if (f.f === 'conto') {
      const l = [t, ...(ha(c, 'in_solido') ? vivi(s).filter((o) => o !== t).sort((a, b) => G.distanza(a, t) - G.distanza(b, t)).slice(0, 1) : [])];
      for (const o of vivi(s)) if (o.conto && o.conto.di === c.id) delete o.conto;
      for (const o of l) apreConto(s, c, o);
      H.emetti(s, eventi, { tipo: 'tratto', id: t.id, parola: 'porta il conto', testo: `Ogni ferita che ricevete torna anche a ${l.map((o) => o.nome).join(' e a ')}.` });
    } else if (f.f === 'campana') {
      togli(s, (q) => q.t === 'campana' && q.x === c.x && q.y === c.y);
      metti(s, 'campana', [[c.x, c.y]], c, SUONA);
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'campana', testo: `${c.nome} pianta una campana: suonerà alla fine di ogni giro.` });
    } else if (f.f === 'detona') {
      const l = carichi(s, c).map((o) => ({ o, n: o.cariche.n }));
      for (const { o } of l) delete o.cariche;
      for (const { o, n } of l) {
        if (s.finito) break;
        if (ha(c, 'calamita')) for (const z of vivi(s).filter((v) => v !== o && G.distanza(v, o) === 2)) spingi(s, c, z, 1, eventi, rng, H, verso(o, z), 'attira');
        const accanto = vivi(s).filter((z) => z !== o && G.distanza(z, o) <= 1), tiro = R5.tiraDadi([dadi[0] * n, dadi[1], 0], { rng }).tot;
        for (const z of [o, ...accanto]) {
          if (s.finito || z.stato !== 'attivo') continue;
          const ts = CO.tiroSalvezza(z, 'DES', cd, { rng }), q = Math.floor(tiro / (z === o ? 1 : 2) / (ts.ok ? 2 : 1));
          if (q > 0) H.infliggi(s, c, z, q, 'fulmine', eventi, rng, z === o ? `${n === 1 ? 'La carica' : 'Le cariche'} su ${o.nome} esplod${n === 1 ? 'e' : 'ono'} (${ts.tot} contro ${cd}): ${q} Sangue` : `L'esplosione prende anche ${z.nome}: ${q} Sangue`);
        }
      }
    } else if (f.f === 'balla') {
      const ts = CO.tiroSalvezza(t, 'SAG', cd, { rng });
      if (ts.ok) { H.infliggi(s, c, t, R5.tiraDadi([1, 8, 0], { rng }).tot, 'psichico', eventi, rng, `${t.nome} si tappa le orecchie (${ts.tot} contro ${cd})`); return; }
      const altri = () => vivi(s).filter((o) => o !== t).sort((a, b) => G.distanza(a, t) - G.distanza(b, t) || a.hp - b.hp), o = altri()[0];
      if (!o) return;
      const a = (t.attacchi || []).find((x) => x.tipo === 'mischia') || (t.attacchi || [])[0];
      if (a && a.tipo === 'mischia' && G.distanza(t, o) > (a.portata || 1)) {
        const r = G.raggiungibili(s.mappa, lista(s), t, PASSI_BALLO), q = [...r.keys()].map((k) => { const [x, y] = k.split(',').map(Number); return { x, y }; }).sort((p, z) => Math.max(a.portata || 1, G.distanza(p, o)) - Math.max(a.portata || 1, G.distanza(z, o)) || G.distanza(p, t) - G.distanza(z, t))[0];
        if (q && G.distanza(q, o) < G.distanza(t, o)) {
          const da = [t.x, t.y], via = G.percorso(r, q).map((p) => [p.x, p.y]);
          t.x = q.x; t.y = q.y;
          H.emetti(s, eventi, { tipo: 'muovi', id: t.id, x: q.x, y: q.y, da, via, testo: `${t.nome} balla, e non sa perché.` });
          H.calpesta(s, t, via, eventi, rng);
        }
      } else H.emetti(s, eventi, { tipo: 'tratto', id: t.id, parola: 'balla', testo: `${t.nome} balla, e non sa perché.` });
      let colpito = false;
      for (const v of altri().slice(0, ha(c, 'bis') ? 2 : 1)) {
        if (!a || s.finito || t.stato !== 'attivo') break;
        const r = H.colpisci(s, t, v, a, eventi, rng, 'attacco');
        colpito = colpito || Boolean(r && r.colpito);
      }
      if (colpito && ha(c, 'applauso')) for (const z of lista(s)) if (z.lato === 'pg' && z.stato === 'attivo' && G.distanza(z, c) <= 6) CO.aggiungi(z, 'mira', { fonte: c.id });
    } else if (f.f === 'balzo') {
      const q = atterra(s, c, t), da = [c.x, c.y];
      if (!q) return;
      c.x = q.x; c.y = q.y;
      H.emetti(s, eventi, { tipo: 'muovi', id: c.id, x: q.x, y: q.y, da, via: [[q.x, q.y]], testo: `${c.nome} salta addosso a ${t.nome}.` });
      H.calpesta(s, c, [[q.x, q.y]], eventi, rng);
      const presi = vivi(s).filter((o) => G.distanza(o, c) <= 1), tiro = R5.tiraDadi(dadi, { rng }).tot;
      metti(s, 'crepa', presi.map((o) => [o.x, o.y]), c, 2);
      for (const o of presi) {
        if (s.finito || c.stato !== 'attivo') break;
        const ts = CO.tiroSalvezza(o, 'FOR', cd, { rng, contro: 'prono' }), n = ts.ok ? Math.floor(tiro / 2) : tiro;
        if (!ts.ok && ha(c, 'polvere') && !CO.ha(o, 'prono')) CO.aggiungi(o, 'prono');
        H.infliggi(s, c, o, n, 'contundente', eventi, rng, `Il pavimento salta sotto ${o.nome} (${ts.tot} contro ${cd}): ${n} Sangue`);
      }
    } else if (f.f === 'lega') {
      const altri = vivi(s).filter((o) => o !== t).sort((a, b) => G.distanza(a, t) - G.distanza(b, t) || b.hp - a.hp).slice(0, ha(c, 'tre_legati') ? 2 : 1), l = [t, ...altri];
      for (const o of vivi(s)) if (o.corda && (l.includes(o) || o.corda.di === c.id || o.corda.con.some((id) => l.some((z) => z.id === id)))) delete o.corda;
      for (const o of l) o.corda = { con: l.filter((z) => z !== o).map((z) => z.id), fino: s.round + CORDA - 1, di: c.id };
      H.emetti(s, eventi, { tipo: 'tratto', id: t.id, parola: 'legati', testo: `${c.nome} lega ${l.map((o) => o.nome).join(' a ')}: chi ferisce uno ferisce anche ${l.length > 2 ? 'gli altri' : 'l\'altro'}.` });
    } else if (f.f === 'strattone') {
      const l = legatiDa(s, c), perno = l.find(capo) || l[0];
      for (const o of l) {
        if (s.finito || o === perno || o.stato !== 'attivo') continue;
        const lontano = G.distanza(o, perno);
        if (lontano > 1) spingi(s, c, o, Math.min(STRATTONE, lontano - 1), eventi, rng, H, verso(perno, o), 'strattona');
        if (G.distanza(o, perno) > 1) continue;
        for (const z of [o, perno]) if (z.stato === 'attivo' && !s.finito) H.infliggi(s, c, z, R5.tiraDadi([1, 8, 0], { rng }).tot, 'contundente', eventi, rng, `${z.nome} sbatte contro l'altro`);
      }
    } else if (f.f === 'scambio') {
      const qua = [c.x, c.y], la = [t.x, t.y];
      [c.x, c.y] = la; [t.x, t.y] = qua;
      H.emetti(s, eventi, { tipo: 'spingi', da: c.id, a: t.id, riuscito: true, spinto: { da: la, via: [qua] }, testo: `${c.nome} e ${t.nome} si scambiano di posto.` });
      H.emetti(s, eventi, { tipo: 'muovi', id: c.id, x: c.x, y: c.y, da: qua, via: [la], testo: `${c.nome} è già dall'altra parte.` });
      H.calpesta(s, c, [la], eventi, rng);
      H.calpesta(s, t, [qua], eventi, rng);
      if (t.lato === 'pg') { for (const o of [c, t]) if (o.stato === 'attivo') o.hpTemp = Math.max(o.hpTemp || 0, 4 + (c.livello || 1)); } else {
        scatta(s, t, { x: la[0], y: la[1] }, t, eventi, rng, H);
        if (ha(c, 'a_pezzi') && t.stato === 'attivo' && !s.finito) {
          CO.aggiungi(t, 'spaventato', { fonte: c.id, scade: { quando: 'fine', di: t.id } });
          H.infliggi(s, c, t, R5.tiraDadi([2, 8, 0], { rng }).tot, 'psichico', eventi, rng, `${t.nome} arriva dall'altra parte a pezzi`);
        }
      }
    } else if (f.f === 'ai_piedi') {
      laccio(s, c, t.x, t.y, t.id);
      H.emetti(s, eventi, { tipo: 'tratto', id: t.id, parola: 'laccio ai piedi', testo: `Se ${t.nome} si muove, il laccio scatta.` });
    }
  }

  // per chi disegna: solo tipo, posto e quanti giri restano
  const vista = (s) => tutti(s).map((q) => ({ t: q.t, x: q.x, y: q.y, giri: q.fino - s.round + 1 }))
    .concat(lista(s).filter((o) => o.stato === 'attivo' && o.corda).flatMap((o) => legatiA(s, o).filter((z) => o.id < z.id).map((z) => ({ t: 'corda', x: o.x, y: o.y, a: [z.x, z.y], giri: o.corda.fino - s.round + 1 }))))
    .concat(vivi(s).filter((o) => o.cariche).map((o) => ({ t: 'fulmine', x: o.x, y: o.y, n: o.cariche.n })))
    .concat(vivi(s).filter((o) => o.conto && o.conto.fino >= s.round && o.conto.resto > 0).map((o) => ({ t: 'conto', x: o.x, y: o.y })));

  const SQ_SEGNI5E = { atterra, MAGIE, alSicuro, metti, togli, brucia, calpesta, scatta, lascia, spingi, dopoColpo, ferma, beve, dopoMagia, benedice, vantaggio, svantaggio, fineGiro, forma, valide, dentro, lancia, vuoto, puo, tende, potere, vista, tutti, qui, ha };
  if (isNode) module.exports = SQ_SEGNI5E;
  else root.SQ_SEGNI5E = SQ_SEGNI5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
