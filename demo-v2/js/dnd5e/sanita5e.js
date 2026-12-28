/* Baratro D&D 5e — Eco (SAN) lovecraftiana: tiro alla prima vista, follie, dissoluzione. Staccabile dallo scontro.
   Numeri dalla bibbia del progetto, sez. 2.1-2.2. */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const R5 = isNode ? require('./rules5e.js') : root.SQ_RULES5E;
  const G = isNode ? require('./griglia5e.js') : root.SQ_GRIGLIA5E;
  const CO = isNode ? require('./condizioni5e.js') : root.SQ_CONDIZIONI5E;
  const RP = isNode ? require('./reperti5e.js') : root.SQ_REPERTI5E;
  const SP = isNode ? require('./armi-speciali5e.js') : root.SQ_SPECIALI5E;
  const CB = isNode ? require('./combat5e.js') : root.SQ_COMBAT5E;

  // Follia temporanea (1d10 round): d4 sulla tabella
  const FOLLIE_TEMPORANEE = [
    { id: 'paralisi', nome: 'paralisi del terrore', condizione: 'stordito' },
    { id: 'paura', nome: 'terrore', condizione: 'spaventato' },
    { id: 'furia', nome: 'furia paranoica: attacca chiunque gli sia vicino', condizione: null },
    { id: 'fuga', nome: 'fuga disperata', condizione: 'spaventato' }
  ];
  // Follia indefinita (SAN sotto 20): resta finché non si cura fuori dallo scontro
  const FOLLIE_INDEFINITE = [
    { id: 'fobia', nome: 'una fobia che non se ne va' },
    { id: 'allucinazione', nome: 'un\'allucinazione che ritorna' },
    { id: 'ossessione', nome: 'l\'ossessione per un glifo' }
  ];

  function sanIniziale(pg) {
    return Math.min(100, ((pg.stats && pg.stats.SAG) || 10) * 5);
  }

  function perditaPerGs(cr) {
    const g = Number(cr) || 0;
    if (g < 1) return { cd: 11, dadi: [1, 2] };
    if (g <= 2) return { cd: 12, dadi: [1, 3] };
    if (g <= 4) return { cd: 13, dadi: [1, 4] };
    if (g <= 7) return { cd: g < 7 ? 14 : 15, dadi: [1, 6] };
    if (g <= 10) return { cd: 16, dadi: [1, 8] };
    if (g <= 14) return { cd: g <= 12 ? 17 : 18, dadi: [1, 10] };
    if (g <= 18) return { cd: 19, dadi: [2, 8] };
    if (g <= 23) return { cd: g <= 20 ? 20 : g <= 22 ? 21 : 22, dadi: [2, 10] };
    return { cd: Math.min(26, 23 + Math.floor((g - 24) / 2)), dadi: [g < 28 ? 3 : 4, 10] };
  }

  function folliaAttiva(c) {
    return CO.trova(c, 'follia')[0] || null;
  }

  function applicaPerdita(c, quantita, opts = {}) {
    const rng = opts.rng || Math.random;
    const prima = Number.isFinite(c.san) ? c.san : sanIniziale(c);
    const n = SP.sanita(c, RP.sanita(c, Math.max(0, Math.floor(quantita))));
    c.san = Math.max(0, prima - n);
    const res = { perdita: n, san: c.san };
    if (n <= 0) return res;
    if (c.san === 0) {
      c.stato = 'perduto';
      c.concentrazione = null;
      res.perduto = true;
      return res;
    }
    if (n >= 10) {
      const f = FOLLIE_TEMPORANEE[Math.floor(rng() * FOLLIE_TEMPORANEE.length)];
      const turni = Math.floor(rng() * 10) + 1;
      CO.togli(c, 'follia');
      CO.togli(c, 'stordito', 'follia');
      CO.togli(c, 'spaventato', 'follia');
      CO.aggiungi(c, 'follia', { fonte: 'sanita', dati: { effetto: f.id, turni, da: opts.fonte || null } });
      if (f.condizione) CO.aggiungi(c, f.condizione, { fonte: 'follia' });
      res.follia = { effetto: f.id, nome: f.nome, turni };
    }
    if (prima >= 20 && c.san < 20) {
      const f = FOLLIE_INDEFINITE[Math.floor(rng() * FOLLIE_INDEFINITE.length)];
      if (!Array.isArray(c.follieIndefinite)) c.follieIndefinite = [];
      c.follieIndefinite.push(f.id);
      res.indefinita = { id: f.id, nome: f.nome };
    }
    return res;
  }

  // chi entra nello scontro con più di 5 non si perde per quello che vede: resta a 1. Chi ci torna in quello stato, sì.
  const regge = (c, n, prima) => (prima > 5 ? Math.min(n, Math.max(0, c.san - 1)) : n);

  function tiroSanita(c, mostro, opts = {}) {
    const { cd, dadi } = perditaPerGs(mostro.cr);
    const t = CO.tiroSalvezza(c, 'SAG', cd, { rng: opts.rng, sanita: true });
    if (t.ok) return { riuscito: true, perdita: 0, cd, tot: t.tot, san: c.san };
    const d = R5.tiraDadi([dadi[0], dadi[1], 0], { rng: opts.rng });
    return { riuscito: false, cd, tot: t.tot, ...applicaPerdita(c, regge(c, d.tot, opts.prima ?? c.san), { rng: opts.rng, fonte: mostro.id }) };
  }

  function vedeDefault(s, p, m) {
    if (m.stato !== 'attivo' || CO.ha(m, 'invisibile') || CO.ha(p, 'accecato')) return false;
    if (G.copertura(s.mappa, [], p, m).livello === 3) return false;
    if (typeof s.buio === 'function' && s.buio(m.x, m.y) && G.distanza(p, m) > (p.scurovisione || 0)) return false;
    return true;
  }

  // Prima vista di ogni tipo di mostro in ogni scontro: ogni PG che lo vede tira una volta
  function controlla(s, opts = {}) {
    if (s.esplora) return []; // nei luoghi a stanze gli orrori si affrontano a fine giro (ferite5e.js)
    const rng = opts.rng || Math.random;
    const vede = (s.sanita && s.sanita.vede) || vedeDefault;
    if (!s.sanita) s.sanita = { visti: {} };
    const eventi = [];
    const emetti = (ev) => { eventi.push(ev); if (ev.testo) s.log.push(ev.testo); };
    const tutte = Object.values(s.creature);
    for (const p of tutte) {
      if (p.lato !== 'pg' || p.stato !== 'attivo' || !Number.isFinite(p.san)) continue;
      const visti = s.sanita.visti[p.id] || (s.sanita.visti[p.id] = {});
      const inizio = s.sanita.inizio || (s.sanita.inizio = {});
      if (inizio[p.id] == null) inizio[p.id] = p.san;
      for (const m of tutte) {
        if (m.lato === 'pg' || !m.tipoMostro || visti[m.tipoMostro] || p.stato !== 'attivo') continue;
        if (!vede(s, p, m)) continue;
        visti[m.tipoMostro] = true;
        const r = tiroSanita(p, m, { rng, prima: inizio[p.id] });
        // chi è rimasto solo non può aspettare gli alleati: la follia gli dura al massimo 2 giri
        if (r.follia && r.follia.turni > 2 && tutte.filter((x) => x.lato === 'pg' && x.stato === 'attivo').length === 1) {
          r.follia.turni = 2;
          folliaAttiva(p).dati.turni = 2;
        }
        // impazzire durante il proprio turno non deve consumare subito un round
        if (r.follia && CB.attivo(s) === p) {
          const f = folliaAttiva(p);
          f.dati.turni += 1;
        }
        const nomeM = m.nome.replace(/\s+\d+$/, '');
        emetti({ tipo: 'sanita', id: p.id, mostro: m.id, cd: r.cd, tot: r.tot, perdita: r.perdita, san: p.san,
          testo: r.riuscito
            ? `${p.nome} vede ${nomeM} e regge: tiro di Saggezza ${r.tot} contro una Difficoltà di ${r.cd}.`
            : `${p.nome} vede ${nomeM}: tiro di Saggezza ${r.tot}, serviva ${r.cd}. Perde ${r.perdita} di Eco.` });
        if (r.follia) emetti({ tipo: 'follia', id: p.id, effetto: r.follia.effetto, turni: r.follia.turni, testo: `${p.nome} impazzisce: ${r.follia.nome}, per ${r.follia.turni} ${r.follia.turni === 1 ? 'giro' : 'giri'}.` });
        if (r.indefinita) emetti({ tipo: 'follia_indefinita', id: p.id, follia: r.indefinita.id, testo: `Qualcosa si rompe in ${p.nome} per sempre: ${r.indefinita.nome}.` });
        if (r.perduto) emetti({ tipo: 'perduto', id: p.id, testo: `${p.nome} non è più se stesso: la sua mente si dissolve.` });
      }
    }
    if (typeof CB.controllaFine === 'function' && eventi.some((e) => e.tipo === 'perduto')) CB.controllaFine(s, eventi);
    return eventi;
  }

  // Aggancia l'Eco allo scontro: dopo ogni mossa riuscita il motore chiama s.orrore
  function collega(s, opts = {}) {
    // Le funzioni sono NON enumerabili: lo stato resta clonabile (BroadcastChannel) e serializzabile (JSON)
    s.sanita = { visti: (s.sanita && s.sanita.visti) || {}, inizio: (s.sanita && s.sanita.inizio) || {} };
    Object.defineProperty(s.sanita, 'vede', { value: opts.vede || vedeDefault, enumerable: false, writable: true, configurable: true });
    Object.defineProperty(s, 'orrore', { value: (scontro, eventi, rng) => {
      eventi.push(...controlla(scontro, { rng }));
    }, enumerable: false, writable: true, configurable: true });
    return s;
  }

  function vicinoPiuVicino(s, c) {
    return Object.values(s.creature)
      .filter((o) => o.id !== c.id && o.stato === 'attivo')
      .sort((a, b) => (G.distanza(c, a) - G.distanza(c, b)) || (a.id < b.id ? -1 : 1))[0] || null;
  }

  // Turno di un PG in preda alla follia: furia e fuga li gioca il motore, paralisi passa il turno
  function automatico(c) {
    const f = c && c.lato === 'pg' && c.stato === 'attivo' ? folliaAttiva(c) : null;
    return Boolean(f && ['furia', 'fuga', 'paralisi'].includes(f.dati && f.dati.effetto));
  }

  function turnoFolle(s, opts = {}) {
    const rng = opts.rng || Math.random;
    const c = CB.attivo(s);
    const eventi = [];
    const fai = (m) => { const r = CB.azione(s, m, { rng }); eventi.push(...r.eventi); return r; };
    const f = folliaAttiva(c);
    const effetto = f && f.dati ? f.dati.effetto : null;
    if (effetto === 'furia') {
      const a = (c.attacchi || []).find((x) => x.tipo === 'mischia') || (c.attacchi || [])[0];
      let b = vicinoPiuVicino(s, c);
      if (a && b && G.distanza(c, b) > (a.portata || 1)) {
        const raggiunte = G.raggiungibili(s.mappa, Object.values(s.creature), c, CB.passiDisponibili(s, c));
        let meglio = null;
        for (const [k, v] of raggiunte) {
          const [x, y] = k.split(',').map(Number);
          const d = G.distanza({ x, y }, b);
          if (!meglio || d < meglio.d || (d === meglio.d && v.costo < meglio.costo)) meglio = { x, y, d, costo: v.costo };
        }
        if (meglio) fai({ tipo: 'muovi', a: { x: meglio.x, y: meglio.y } });
        b = vicinoPiuVicino(s, c);
      }
      if (a && b && c.stato === 'attivo' && !s.finito && G.distanza(c, b) <= (a.portata || 1)) {
        fai({ tipo: 'attacca', bersaglio: b.id, attacco: a.id, forzato: true });
      }
    } else if (effetto === 'fuga') {
      const daChi = f.dati.da && s.creature[f.dati.da];
      const fonte = (daChi && daChi.stato === 'attivo' ? daChi : null) || Object.values(s.creature).find((o) => o.lato !== c.lato && o.stato === 'attivo');
      if (fonte) {
        fai({ tipo: 'scatto' });
        const raggiunte = G.raggiungibili(s.mappa, Object.values(s.creature), c, CB.passiDisponibili(s, c));
        const via = { x: Math.sign(c.x - fonte.x), y: Math.sign(c.y - fonte.y) };
        let meglio = null;
        for (const [k, v] of raggiunte) {
          const [x, y] = k.split(',').map(Number);
          const dal = (x - c.x) * via.x + (y - c.y) * via.y;
          const d = G.distanza({ x, y }, fonte);
          const punti = d * 10 + (dal >= 0 ? 5 : 0) - v.costo * 0.01;
          if (!meglio || punti > meglio.punti) meglio = { x, y, punti };
        }
        if (meglio && c.stato === 'attivo' && !s.finito) fai({ tipo: 'muovi', a: { x: meglio.x, y: meglio.y } });
      }
    }
    if (!s.finito && CB.attivo(s) === c) fai({ tipo: 'fine' });
    return eventi;
  }

  const SQ_SANITA5E = {
    FOLLIE_TEMPORANEE, FOLLIE_INDEFINITE, sanIniziale, perditaPerGs, applicaPerdita, tiroSanita,
    folliaAttiva, controlla, collega, automatico, turnoFolle
  };

  if (isNode) module.exports = SQ_SANITA5E;
  else root.SQ_SANITA5E = SQ_SANITA5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
