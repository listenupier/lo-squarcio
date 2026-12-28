/* Baratro D&D 5e — I segni: quello che magie, strade e nodi lasciano per terra, in ogni scontro.
   Stato solo JSON in mappa.segni: [{t, x, y, fino, di, dati}]. fino = ultimo giro in cui il segno c'è. Sta sulla mappa, così lo legge anche chi conta il tiro (danno5e.js).
     brace   chi ci passa o ci finisce il giro si brucia, eroi compresi. Nei luoghi a stanze è fuoco vero (baratro5e.js): si allarga e fa luce
     pietra  un muro: non si passa e non si vede attraverso. La casella torna libera quando cade
     sete    si cammina al doppio del costo, e il Sangue perso dai nemici lì dentro diventa Vita di chi l'ha lanciata
     luce    chi colpisce un nemico lì dentro ha vantaggio
     laccio  il primo nemico che ci passa cade, se non resiste con la Destrezza; dati.sotto = chi ce l'ha già ai piedi (scatta se si muove)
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
      if (t === 'sete') {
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
      if (q.t === 'sete' && q.dati && q.dati.ingombra) { const k = G.chiave(q.x, q.y); m.difficile = m.difficile.filter((z) => z !== k); }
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
  // un passo da «da» a «a»: il laccio scatta? Chi ci cade si ferma lì
  function scatta(s, c, da, a, eventi, rng, H) {
    if (c.lato === 'pg' || c.stato !== 'attivo' || !tutti(s).length) return false;
    const l = tutti(s).find((q) => q.t === 'laccio' && (q.dati && q.dati.sotto ? q.dati.sotto === c.id && q.x === da.x && q.y === da.y : q.x === a.x && q.y === a.y));
    if (!l) return false;
    return prende(s, c, l, eventi, rng, H);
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
  /* m va via da «da» di n caselle, e passa sui segni. Con la strada Argine chi sbatte contro un muro, una pietra o qualcuno si fa male.
     Restituisce le caselle fatte. I capi non si spostano e non sbattono. */
  function spingi(s, c, m, n, eventi, rng, H, da = c) {
    if (m.stato !== 'attivo' || capo(m) || G.TAGLIE.indexOf(m.taglia || 'media') > G.TAGLIE.indexOf(c.taglia || 'media') + 1) return 0;
    const dx = Math.sign(m.x - da.x), dy = Math.sign(m.y - da.y), partenza = [m.x, m.y], via = [];
    if (!dx && !dy) return 0;
    let sbatte = false, preso = false;
    for (let i = 0; i < n && !preso; i++) {
      const x = m.x + dx, y = m.y + dy;
      if (!G.libera(s.mappa, x, y) || occupata(s, x, y, m)) { sbatte = true; break; }
      const prima = { x: m.x, y: m.y };
      m.x = x; m.y = y; via.push([x, y]);
      if (i === 0) H.emetti(s, eventi, { tipo: 'spingi', da: c.id, a: m.id, riuscito: true, spinto: { da: partenza, via }, testo: `${c.nome} spinge via ${m.nome}.` });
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
    if (att.lato !== 'pg' || attacco.tipo !== 'mischia' || attacco.magia || !s.turno || s.turno.spinto || !ha(att, 'sposta')) return;
    if (bers.stato !== 'attivo' || G.distanza(att, bers) > 1 || s.finito) return;
    s.turno.spinto = true;
    spingi(s, att, bers, 1, eventi, rng, H);
  }
  // un colpo di opportunità di chi ha «Nessuno passa» ferma chi se ne andava
  const ferma = (e, r) => Boolean(r && r.colpito && ha(e, 'ferma'));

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
  function dopoMagia(s, c, m, eventi, H) {
    if (!s.turno || s.turno.scia || !ha(c, 'scia') || m.lato === c.lato) return;
    s.turno.scia = true;
    if (metti(s, 'brace', [[m.x, m.y]], c, 2).length) H.emetti(s, eventi, { tipo: 'tratto', id: m.id, parola: 'fuoco sotto', testo: `La magia di ${c.nome} resta per terra e brucia.` });
  }
  const vantaggio = (mappa, att, bers) => (att.lato === 'pg' && bers.lato !== 'pg' && qui(mappa, 'luce', bers.x, bers.y) ? 'la luce lo tradisce' : null);

  /* ---- Fine giro: chi è rimasto nel fuoco si brucia, poi cade quello che ha finito il suo tempo ---- */
  function fineGiro(s, eventi, rng, H) {
    if (!tutti(s).length) return;
    if (!s.esplora) for (const c of lista(s)) if (!s.finito && qui(s.mappa, 'brace', c.x, c.y)) scottato(s, c, eventi, rng, H, `Il fuoco è addosso a ${c.nome}`);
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
  const vuoto = (s, c, f) => (f.f === 'richiama' && !vicinoAlFuoco(s).length) || (f.f === 'strappa' && !tirabili(s, c).length);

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
    } else if (f.f === 'ai_piedi') {
      laccio(s, c, t.x, t.y, t.id);
      H.emetti(s, eventi, { tipo: 'tratto', id: t.id, parola: 'laccio ai piedi', testo: `Se ${t.nome} si muove, il laccio scatta.` });
    }
  }

  // per chi disegna: solo tipo, posto e quanti giri restano
  const vista = (s) => tutti(s).map((q) => ({ t: q.t, x: q.x, y: q.y, giri: q.fino - s.round + 1 }));

  const SQ_SEGNI5E = { MAGIE, alSicuro, metti, togli, brucia, calpesta, scatta, lascia, spingi, dopoColpo, ferma, beve, dopoMagia, vantaggio, fineGiro, forma, valide, dentro, lancia, vuoto, potere, vista, tutti, qui, ha };
  if (isNode) module.exports = SQ_SEGNI5E;
  else root.SQ_SEGNI5E = SQ_SEGNI5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
