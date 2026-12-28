/* Il Baratro — rompicapo delle stanze: le regole, senza schermo e senza rete.
   Ogni rompicapo nasce da un seme, quindi è sempre diverso, e ha sempre una soluzione. Lo stato è solo JSON: resta tra un turno e l'altro
   e si manda agli altri telefoni così com'è.
     crea(tipo, seme, liv)   liv 1 facile, 2 medio, 3 difficile
     muovi(e, m)             cambia e. Torna {ok, costo, fatto, esito} oppure {ok:false, errore}, che non costa niente
     prossima(e)             una mossa giusta da qui: aiuto, giocatori finti, prove
     manca(e)                quante mosse buone mancano
     passi(eroe, abilità)    quante mosse dà un gesto
   Tipi: tubi, catenaccio, anelli, mosaico, combinazione, lampade, bilancia, ingranaggi, scrigno, ampolle.
   Testi: js/content/enigmi_v2.js. Schermo: js/enigmi.js e js/enigmi3d.js. */
(function (root) {
  'use strict';

  const caso = (t) => {
    let h = 2166136261;
    for (const c of String(t)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return () => { h = (h + 0x6d2b79f5) | 0; let x = Math.imul(h ^ (h >>> 15), 1 | h); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  };
  const tra = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const mescola = (l, r) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const conta = (n) => [...Array(n).keys()];
  const intero = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
  const NO = (errore) => ({ errore });

  /* giro in ampiezza: quante mosse dalla posizione alla prima che va bene, e la prima mossa della strada più corta */
  function cerca(inizio, chiave, mosse, bene, limite = 60000) {
    if (bene(inizio)) return { passi: 0, prima: null };
    const visti = new Set([chiave(inizio)]);
    let fila = [{ s: inizio, prima: null }];
    for (let passi = 1; fila.length && visti.size < limite; passi++) {
      const dopo = [];
      for (const q of fila) for (const [m, s] of mosse(q.s)) {
        const k = chiave(s);
        if (visti.has(k)) continue;
        visti.add(k);
        if (bene(s)) return { passi, prima: q.prima || m };
        dopo.push({ s, prima: q.prima || m });
      }
      fila = dopo;
    }
    return null;
  }

  /* ---- Tubi: girare i pezzi finché l'acqua passa ----  bit: 1 su, 2 destra, 4 giù, 8 sinistra */
  const LATI = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const gira = (k, r) => { r = ((r % 4) + 4) % 4; return ((k << r) | (k >> (4 - r))) & 15; };
  const TUBI = {
    misure: [null, { w: 4, h: 3, da: 4, a: 5, fermi: 0 }, { w: 5, h: 4, da: 6, a: 8, fermi: 1 }, { w: 6, h: 4, da: 9, a: 11, fermi: 2 }],
    nuovo(r, liv) {
      const { w, h, da, a, fermi } = TUBI.misure[liv], ent = tra(r, 0, h - 1), usc = tra(r, 0, h - 1), via = [], visti = new Set();
      const vai = (x, y) => {
        const c = y * w + x;
        visti.add(c); via.push(c);
        if (x === w - 1 && y === usc && via.length >= a + fermi) return true;
        for (const d of mescola([0, 1, 2, 3], r)) { const X = x + LATI[d][0], Y = y + LATI[d][1]; if (X >= 0 && Y >= 0 && X < w && Y < h && !visti.has(Y * w + X) && vai(X, Y)) return true; }
        visti.delete(c); via.pop();
        return false;
      };
      if (!vai(0, ent)) return null;
      const k = conta(w * h).map(() => [5, 3, 3, 7][Math.floor(r() * 4)]), g = k.map(() => tra(r, 0, 3)), serve = {};
      const verso = (p, q) => LATI.findIndex(([x, y]) => q === p + y * w + x);
      via.forEach((c, i) => {
        const m = (i ? 1 << verso(c, via[i - 1]) : 8) | (i < via.length - 1 ? 1 << verso(c, via[i + 1]) : 2);
        serve[c] = m;
        k[c] = r() < 0.18 ? 7 : m === 5 || m === 10 ? 5 : 3;
        if (k[c] === 7 && ![0, 1, 2, 3].some((q) => (gira(7, q) & m) === m)) k[c] = 3;
      });
      const storti = mescola(via, r), quanti = tra(r, da, a), fissi = [];
      storti.forEach((c, i) => {
        const buone = [0, 1, 2, 3].filter((q) => (gira(k[c], q) & serve[c]) === serve[c]), male = [0, 1, 2, 3].filter((q) => !buone.includes(q));
        g[c] = i < quanti ? male[Math.floor(r() * male.length)] : buone[Math.floor(r() * buone.length)];
        if (i >= quanti && fissi.length < fermi) fissi.push(c);
      });
      const d = { w, h, da: ent, a: usc, k, g, fissi, ultimo: -1 };
      return TUBI.manca(d) >= da && !TUBI.fatto(d) ? d : null; // l'acqua può trovare una scorciatoia tra i pezzi in più: si tengono solo quelli lunghi abbastanza
    },
    bocche: (d, c) => gira(d.k[c], d.g[c]),
    /* dove arriva l'acqua adesso: { cella: da che distanza } */
    bagnate(d) {
      const out = {}, inizio = d.da * d.w;
      if (!(TUBI.bocche(d, inizio) & 8)) return out;
      out[inizio] = 0;
      for (const fila = [inizio]; fila.length;) {
        const c = fila.shift(), x = c % d.w, y = (c - x) / d.w;
        LATI.forEach(([a, b], i) => {
          const X = x + a, Y = y + b, q = Y * d.w + X;
          if (X < 0 || Y < 0 || X >= d.w || Y >= d.h || q in out || !(TUBI.bocche(d, c) & (1 << i)) || !(TUBI.bocche(d, q) & (1 << ((i + 2) % 4)))) return;
          out[q] = out[c] + 1; fila.push(q);
        });
      }
      return out;
    },
    fatto(d) { const f = d.a * d.w + d.w - 1; return f in TUBI.bagnate(d) && Boolean(TUBI.bocche(d, f) & 2); },
    /* girare ancora lo stesso pezzo non costa: si paga il pezzo, non lo scatto */
    muovi(d, m) {
      if (!intero(m.c, d.w * d.h)) return NO('non_vale');
      if (d.fissi.includes(m.c)) return NO('arrugginito');
      const costo = d.ultimo === m.c ? 0 : 1;
      d.g[m.c] = (d.g[m.c] + 1) % 4;
      d.ultimo = m.c;
      return { costo };
    },
    /* la strada dell'acqua che chiede di girare meno pezzi: l'elenco dei pezzi da girare.
       Prima, all'indietro, quanto manca almeno da ogni cella; poi si cerca la strada vera, che non passa due volte dallo stesso pezzo */
    risolvi(d) {
      const { w, h } = d, N = w * h, fine = d.a * w + w - 1, dopo = [];
      for (let c = 0; c < N; c++) for (let da = 0; da < 4; da++) {
        const l = [], x = c % w, y = (c - x) / w;
        for (let e = 0; e < 4; e++) {
          const m = (1 << da) | (1 << e), va = (TUBI.bocche(d, c) & m) === m, X = x + LATI[e][0], Y = y + LATI[e][1];
          if (e === da || (!va && (d.fissi.includes(c) || ![0, 1, 2, 3].some((q) => (gira(d.k[c], q) & m) === m)))) continue;
          if (c === fine && e === 1) l.push([-1, va ? 0 : 1]);
          else if (X >= 0 && Y >= 0 && X < w && Y < h) l.push([(Y * w + X) * 4 + ((e + 2) % 4), va ? 0 : 1]);
        }
        dopo.push(l);
      }
      const almeno = Array(N * 4).fill(99);
      for (let cambia = true; cambia;) { cambia = false; dopo.forEach((l, i) => { for (const [n, q] of l) { const v = q + (n < 0 ? 0 : almeno[n]); if (v < almeno[i]) { almeno[i] = v; cambia = true; } } }); }
      const inizio = d.da * w * 4 + 3, visti = new Set(), giro = [];
      const vai = (i, resta) => {
        const c = i >> 2;
        if (almeno[i] > resta || visti.has(c)) return false;
        visti.add(c);
        for (const [n, q] of dopo[i]) {
          if (q > resta) continue;
          if (q) giro.push(c);
          if (n < 0 || vai(n, resta - q)) return true;
          if (q) giro.pop();
        }
        visti.delete(c);
        return false;
      };
      for (let k = almeno[inizio]; k <= N; k++) if (vai(inizio, k)) return giro;
      return null;
    },
    prossima(d) { const s = TUBI.risolvi(d); return s.length ? { c: s.includes(d.ultimo) ? d.ultimo : s[0] } : null; },
    manca: (d) => TUBI.risolvi(d).length
  };

  /* ---- Catenaccio: far scorrere i ferri finché il primo esce a destra ----  ferro: [verso 0 orizzontale 1 verticale, x, y, lungo] */
  const LATO = 6;
  const BANCA = [null, '002201130253141315120002 0022130215230152122214031202 01221303023214221242150211320352 002201021413035213031232 002211421033025214130243 01220442134210421142021200021513 01220202142301321532110203531323 00221033153303021412122202530332 012210220142140303331303 0022141201021523100212130142 002203521102024312030232 0022121213231032043201031412 012202430102003203521303 0122113303521423101313021512 01220302141215131002113314331102 0022005315331313013203031512 002213120253150302320103 012215131102044202521313 012214121013151304520302 00220312003212120042132212421512 0022021310321002024315131222 0022131210320203142213331142 00221523122201020212133201520353 0022131315121542025212231002',
    '01221513034313221403120210121132 00221132035211020243023213121403 00220143001215220253120301320313 00220052014312031322152214121502 012210321313123304520012114214130203 0022005213220342113203031202153200121233 0122020302530343141310421503113200021012 0122013210320252141204520113150313320432 0122154213231132151212421003142203031202 00221313024201531413001210420032 0122004304521432003213330202131204121523 0122040204421322104214131003114203530103 00221242110214221312140213420442 0022140201430152010302121322045212221532 002212421502110214131303122215230342 0022120214031222132302521522114210331302 002202421132021313220353142301021002 0022044203120202100211421102142212220402 0022021204121522014314220202103212221322 012200421022140301030432044202321342 002210331232142201520212034313221513 0022104200121313024315330402020204121222 01221332001312320442030214130102 0022132300521512045212220102044203031412',
    '002203121102120214220243122210020153 012212420343130314131512001210220352 0122044210420032140214221512123200031312 002202421142000210421413151213030452 00220302013312031513134204520442001203120052 00221033035312121322140301031242152200121133 0022025302031212023214321513103214120242 002203421322103204521102015214131212151212320202 0022130215221213141203321032005313421442 00221413124200521522011200330343045213221002 01221023000214220153151200131332044202031232 0122150204421403013210220332114200120353 002213021002120200431533013201521432151204021412 00221542121204120043131303420002142201530132 0022121202331042151314021312113303530103 0022141204320202123215031032005312121102 002202330152100211320343152210320402110213121203 0022034202131242152215021042020312220012 00221302141202421133122204420253040201020012 00221042035313031432003300021212014315121412 0122104215221012000203431413025312321302 01221132035201021012124210421403152203420233 0122141215021102101313420202013213121433 012213420442045214130133124211021202']; // scripts/enigmi-banca.js
  const CATENACCIO = {
    leggi: (t) => t.match(/..../g).map((q) => [...q].map(Number)),
    nuovo(r, liv) {
      const l = BANCA[liv].split(' '), f = CATENACCIO.leggi(l[Math.floor(r() * l.length)]);
      if (r() < 0.5) for (const q of f) q[2] = LATO - q[2] - (q[0] ? q[3] : 1); // allo specchio
      return { n: LATO, f };
    },
    piene(f, senza) { const g = new Uint8Array(LATO * LATO); f.forEach(([v, x, y, l], i) => { if (i !== senza) for (let k = 0; k < l; k++) g[(y + (v ? k : 0)) * LATO + x + (v ? 0 : k)] = 1; }); return g; },
    /* fin dove scorre un ferro: [minimo, massimo] della sua coordinata */
    corsa(f, i) {
      const [v, x, y, l] = f[i], g = CATENACCIO.piene(f, i), libera = (p) => p >= 0 && p < LATO && !g[v ? p * LATO + x : y * LATO + p];
      let a = v ? y : x, b = a;
      while (libera(a - 1)) a--;
      while (libera(b + l)) b++;
      return [a, b];
    },
    fatto: (d) => d.f[0][1] === LATO - d.f[0][3],
    muovi(d, m) {
      if (!intero(m.i, d.f.length) || !intero(m.a, LATO)) return NO('non_vale');
      const f = d.f[m.i], asse = f[0] ? 2 : 1, [a, b] = CATENACCIO.corsa(d.f, m.i);
      if (m.a === f[asse]) return NO('fermo');
      if (m.a < a || m.a > b) return NO('bloccato');
      f[asse] = m.a;
      return { costo: 1 };
    },
    risolvi(f0) {
      const pos = f0.map((f) => f[f[0] ? 2 : 1]), con = (p) => f0.map((f, i) => (f[0] ? [1, f[1], p[i], f[3]] : [0, p[i], f[2], f[3]]));
      return cerca(pos, (p) => p.join(''), (p) => {
        const f = con(p), out = [];
        for (let i = 0; i < p.length; i++) { const [a, b] = CATENACCIO.corsa(f, i); for (let q = a; q <= b; q++) if (q !== p[i]) { const n = p.slice(); n[i] = q; out.push([{ i, a: q }, n]); } }
        return out;
      }, (p) => p[0] === LATO - f0[0][3]);
    },
    prossima: (d) => CATENACCIO.risolvi(d.f).prima,
    manca: (d) => CATENACCIO.risolvi(d.f).passi
  };

  /* ---- Anelli: tre anelli di pietra, girarne uno ne trascina un altro ----  lega[i] = [[altro, verso]] */
  const ANELLI = {
    misure: [null, { sett: 8, da: 3, a: 5 }, { sett: 8, da: 5, a: 7 }, { sett: 12, da: 8, a: 10 }],
    nuovo(r, liv) {
      const { sett, da, a } = ANELLI.misure[liv], v = () => (r() < 0.5 ? 1 : -1);
      const lega = liv === 1 ? [[[1, v()]], [], [[1, v()]]] : liv === 2 ? [[[1, v()]], [[2, v()]], []] : [[[1, v()]], [[2, v()]], [[0, v()]]];
      const d = { sett, lega, pos: [0, 0, 0] };
      for (let i = 0; i < a * 2; i++) ANELLI.muovi(d, { i: tra(r, 0, 2), v: v() });
      const m = ANELLI.manca(d);
      return m >= da && m <= a ? d : null;
    },
    fatto: (d) => d.pos.every((p) => p === 0),
    dopo(d, pos, i, v) { const p = pos.slice(), g = (j, q) => { p[j] = (p[j] + q + d.sett) % d.sett; }; g(i, v); for (const [j, s] of d.lega[i]) g(j, s * v); return p; },
    muovi(d, m) { if (!intero(m.i, 3) || (m.v !== 1 && m.v !== -1)) return NO('non_vale'); d.pos = ANELLI.dopo(d, d.pos, m.i, m.v); return { costo: 1 }; },
    risolvi: (d) => cerca(d.pos, (p) => p.join(), (p) => [0, 1, 2].flatMap((i) => [1, -1].map((v) => [{ i, v }, ANELLI.dopo(d, p, i, v)])), (p) => p.every((q) => q === 0)),
    prossima: (d) => ANELLI.risolvi(d).prima,
    manca: (d) => ANELLI.risolvi(d).passi
  };

  /* ---- Mosaico: scambiare due tessere alla volta ----  p[posto] = tessera */
  const MOSAICO = {
    misure: [null, { w: 3, h: 3, scambi: 4 }, { w: 4, h: 3, scambi: 7 }, { w: 4, h: 4, scambi: 11 }],
    nuovo(r, liv) {
      const { w, h, scambi } = MOSAICO.misure[liv], d = { w, h, p: conta(w * h), q: Math.floor(r() * 1000) };
      for (let giro = 0; MOSAICO.manca(d) < scambi && giro < 500; giro++) {
        const a = tra(r, 0, w * h - 1), b = tra(r, 0, w * h - 1), prima = MOSAICO.manca(d);
        [d.p[a], d.p[b]] = [d.p[b], d.p[a]];
        if (MOSAICO.manca(d) < prima) [d.p[a], d.p[b]] = [d.p[b], d.p[a]];
      }
      return d;
    },
    fatto: (d) => d.p.every((t, i) => t === i),
    muovi(d, m) {
      if (!intero(m.a, d.p.length) || !intero(m.b, d.p.length) || m.a === m.b) return NO('non_vale');
      [d.p[m.a], d.p[m.b]] = [d.p[m.b], d.p[m.a]];
      return { costo: 1 };
    },
    prossima(d) { const a = d.p.findIndex((t, i) => t !== i); return a < 0 ? null : { a, b: d.p[a] }; },
    manca(d) { const v = new Set(); let giri = 0; d.p.forEach((_, i) => { if (v.has(i)) return; giri++; for (let j = i; !v.has(j); j = d.p[j]) v.add(j); }); return d.p.length - giri; }
  };

  /* ---- Combinazione: si prova, e i chiodi dicono quanti segni sono al loro posto e quanti solo presenti ---- */
  const COMBINAZIONE = {
    misure: [null, { n: 3, k: 5, doppi: false }, { n: 4, k: 6, doppi: false }, { n: 4, k: 6, doppi: true }],
    nuovo(r, liv) { const { n, k, doppi } = COMBINAZIONE.misure[liv]; return { n, k, doppi, s: doppi ? conta(n).map(() => tra(r, 0, k - 1)) : mescola(conta(k), r).slice(0, n), prove: [] }; },
    giudica(s, c) {
      const posto = c.filter((x, i) => x === s[i]).length, comuni = [...new Set(c)].reduce((t, x) => t + Math.min(c.filter((y) => y === x).length, s.filter((y) => y === x).length), 0);
      return { posto, quasi: comuni - posto };
    },
    fatto: (d) => d.prove.some((p) => p.posto === d.n),
    muovi(d, m) {
      if (!Array.isArray(m.c) || m.c.length !== d.n || !m.c.every((x) => intero(x, d.k))) return NO('non_vale');
      if (d.prove.some((p) => p.c.join() === m.c.join())) return NO('gia_provata');
      const g = COMBINAZIONE.giudica(d.s, m.c);
      d.prove.push({ c: m.c.slice(), ...g });
      return { costo: 1, esito: g.posto === d.n ? 'apre' : 'prova' };
    },
    possibili(d) {
      const out = [], vai = (c) => {
        if (c.length === d.n) { if (d.prove.every((p) => { const g = COMBINAZIONE.giudica(c, p.c); return g.posto === p.posto && g.quasi === p.quasi; })) out.push(c); return; }
        for (let x = 0; x < d.k; x++) if (d.doppi || !c.includes(x)) vai([...c, x]);
      };
      vai([]);
      return out;
    },
    prossima(d) { const l = COMBINAZIONE.possibili(d); return { c: l[Math.floor(l.length / 2)] }; },
    manca: (d) => { const n = COMBINAZIONE.possibili(d).length; return n <= 1 ? 1 : Math.min(6, 1 + Math.ceil(Math.log(n) / Math.log(5))); }
  };

  /* ---- Lampade: toccarne una cambia anche quelle accanto. Devono essere tutte accese ---- */
  const LAMPADE = {
    misure: [null, { w: 3, h: 3, da: 3, a: 4 }, { w: 4, h: 3, da: 5, a: 6 }, { w: 4, h: 4, da: 6, a: 7 }],
    nuovo(r, liv) {
      const { w, h, da, a } = LAMPADE.misure[liv], d = { w, h, l: Array(w * h).fill(1) };
      for (const c of mescola(conta(w * h), r).slice(0, tra(r, da, a))) LAMPADE.muovi(d, { c });
      const m = LAMPADE.manca(d);
      return m >= da && m <= a ? d : null;
    },
    croce: (d, c) => { const x = c % d.w, y = (c - x) / d.w; return [[0, 0], ...LATI].map(([a, b]) => [x + a, y + b]).filter(([X, Y]) => X >= 0 && Y >= 0 && X < d.w && Y < d.h).map(([X, Y]) => Y * d.w + X); },
    fatto: (d) => d.l.every(Boolean),
    muovi(d, m) { if (!intero(m.c, d.l.length)) return NO('non_vale'); for (const q of LAMPADE.croce(d, m.c)) d.l[q] = 1 - d.l[q]; return { costo: 1 }; },
    /* si prova ogni prima riga: le altre vengono da sé, ognuna deve accendere quella sopra */
    risolvi(d) {
      let meglio = null;
      for (let m = 0; m < 1 << d.w; m++) {
        const p = { ...d, l: d.l.slice() }, tocchi = [], t = (c) => { LAMPADE.muovi(p, { c }); tocchi.push(c); };
        for (let x = 0; x < d.w; x++) if (m >> x & 1) t(x);
        for (let c = d.w; c < p.l.length; c++) if (!p.l[c - d.w]) t(c);
        if (LAMPADE.fatto(p) && (!meglio || tocchi.length < meglio.length)) meglio = tocchi;
      }
      return meglio;
    },
    prossima: (d) => { const s = LAMPADE.risolvi(d); return s && s.length ? { c: s[0] } : null; },
    manca: (d) => { const s = LAMPADE.risolvi(d); return s ? s.length : Infinity; }
  };

  /* ---- Bilancia: da una parte una cosa che non si sa quanto pesa, dall'altra i pesi con le tacche ---- */
  const BILANCIA = {
    misure: [null, { n: 5, usa: 2, max: 7 }, { n: 6, usa: 3, max: 9 }, { n: 7, usa: 4, max: 9 }],
    nuovo(r, liv) {
      const { n, usa, max } = BILANCIA.misure[liv], pesi = mescola(conta(max), r).slice(0, n).map((x) => x + 1);
      const d = { o: mescola(pesi, r).slice(0, usa).reduce((t, x) => t + x, 0), pesi, su: pesi.map(() => 0) };
      return BILANCIA.manca(d) === usa ? d : null;
    },
    scarto: (d) => d.pesi.reduce((t, p, i) => t + (d.su[i] ? p : 0), 0) - d.o,
    fatto: (d) => BILANCIA.scarto(d) === 0,
    muovi(d, m) { if (!intero(m.i, d.pesi.length)) return NO('non_vale'); d.su[m.i] = 1 - d.su[m.i]; return { costo: 1 }; },
    risolvi(d) {
      let meglio = null;
      for (let m = 0; m < 1 << d.pesi.length; m++) {
        if (d.pesi.reduce((t, p, i) => t + (m >> i & 1 ? p : 0), 0) !== d.o) continue;
        const l = conta(d.pesi.length).filter((i) => (m >> i & 1) !== d.su[i]);
        if (!meglio || l.length < meglio.length) meglio = l;
      }
      return meglio;
    },
    prossima: (d) => { const s = BILANCIA.risolvi(d); return s.length ? { i: s[0] } : null; },
    manca: (d) => BILANCIA.risolvi(d).length
  };

  /* ---- Ingranaggi: le ruote sciolte sui perni giusti, finché la manovella muove l'ultima ----
     Misure in caselle. fisse: [manovella, ultima]; su[i] = perno della ruota sciolta i, o -1 */
  const TOCCA = 0.06; // sotto questa differenza i denti si prendono
  const lontano = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const INGRANAGGI = {
    W: 8.4, H: 4.8,
    misure: [null, { catena: 2, finti: 1, extra: 1 }, { catena: 3, finti: 2, extra: 1 }, { catena: 4, finti: 2, extra: 2 }],
    nuovo(r, liv) {
      const { catena, finti, extra } = INGRANAGGI.misure[liv], RAGGI = liv === 3 ? [0.6, 0.8, 1] : [0.7, 0.95, 1.2], W = INGRANAGGI.W, H = INGRANAGGI.H, raggio = () => RAGGI[tra(r, 0, 2)];
      const giri = [{ x: 0.9, y: 0.9 + r() * (H - 1.8), r: 0.8 }];
      for (let i = 0; i <= catena; i++) {
        const u = giri[giri.length - 1], R = i === catena ? 0.8 : raggio(), a = (r() - 0.5) * 2.5, q = { x: u.x + Math.cos(a) * (u.r + R), y: u.y + Math.sin(a) * (u.r + R), r: R };
        if (q.x < R || q.y < R || q.x > W - R || q.y > H - R || giri.slice(0, -1).some((o) => lontano(o, q) < o.r + R + 0.25)) return null;
        giri.push(q);
      }
      if (giri[giri.length - 1].x < W * 0.62) return null;
      const fisse = [giri[0], giri[giri.length - 1]], veri = giri.slice(1, -1), perni = veri.map(({ x, y }) => ({ x, y }));
      for (let t = 0; perni.length < catena + finti && t < 400; t++) {
        const q = { x: 0.7 + r() * (W - 1.4), y: 0.7 + r() * (H - 1.4) };
        if (giri.every((o) => lontano(o, q) > o.r + 0.3) && perni.every((o) => lontano(o, q) > 0.9)) perni.push(q);
      }
      if (perni.length < catena + finti) return null;
      const ordine = mescola(conta(perni.length), r), ruote = mescola([...veri.map((o) => o.r), ...conta(extra).map(raggio)], r);
      const d = { perni: ordine.map((i) => perni[i]), fisse, ruote, su: ruote.map(() => -1) };
      return INGRANAGGI.manca(d) === catena ? d : null;
    },
    poste: (d) => d.fisse.map((f, i) => ({ ...f, id: 'f' + i })).concat(d.ruote.map((r, i) => ({ r, i, id: i, p: d.su[i] })).filter((o) => o.p >= 0).map((o) => ({ ...o, ...d.perni[o.p] }))),
    prende: (a, b) => Math.abs(lontano(a, b) - a.r - b.r) < TOCCA,
    urta: (a, b) => lontano(a, b) < a.r + b.r - TOCCA,
    /* chi gira, e da che parte: { id: ±1 }. Se tre ruote si mordono in cerchio il treno è bloccato: null */
    treno(d) {
      const l = INGRANAGGI.poste(d), v = { f0: 1 };
      for (const fila = [l[0]]; fila.length;) { const a = fila.shift(); for (const b of l) if (b !== a && INGRANAGGI.prende(a, b)) { if (b.id in v) { if (v[b.id] === v[a.id]) return null; } else { v[b.id] = -v[a.id]; fila.push(b); } } }
      return v;
    },
    fatto: (d) => { const t = INGRANAGGI.treno(d); return Boolean(t && 'f1' in t); },
    entra(d, i, p) { const q = { ...d.perni[p], r: d.ruote[i] }; return INGRANAGGI.poste(d).every((o) => o.id === i || (o.p !== p && !INGRANAGGI.urta(o, q))); },
    muovi(d, m) {
      if (!intero(m.i, d.ruote.length) || !(m.p === -1 || intero(m.p, d.perni.length)) || d.su[m.i] === m.p) return NO('non_vale');
      if (m.p >= 0 && !INGRANAGGI.entra(d, m.i, m.p)) return NO('non_entra');
      d.su[m.i] = m.p;
      return { costo: 1 };
    },
    /* la catena da finire con meno mosse */
    risolvi(d) {
      let meglio = null;
      const fine = d.fisse[1], vai = (ultima, l, usate, perni) => {
        if (INGRANAGGI.prende(ultima, fine)) {
          const s = d.su.map((p, i) => (i in usate ? usate[i] : -1)), conta1 = d.su.filter((p, i) => (i in usate ? p !== usate[i] : p >= 0 && l.some((o) => INGRANAGGI.urta(o, { ...d.perni[p], r: d.ruote[i] }) || INGRANAGGI.prende(o, { ...d.perni[p], r: d.ruote[i] })))).length;
          if (!meglio || conta1 < meglio.n) meglio = { n: conta1, s, usate };
          return;
        }
        d.ruote.forEach((r, i) => { if (i in usate) return; d.perni.forEach((q, p) => {
          if (perni.includes(p)) return;
          const o = { ...q, r };
          if (!INGRANAGGI.prende(ultima, o) || INGRANAGGI.urta(o, fine) || l.some((z) => z !== ultima && (INGRANAGGI.urta(z, o) || INGRANAGGI.prende(z, o)))) return;
          vai(o, [...l, o], { ...usate, [i]: p }, [...perni, p]);
        }); });
      };
      vai(d.fisse[0], [d.fisse[0]], {}, []);
      return meglio;
    },
    prossima(d) {
      const z = INGRANAGGI.risolvi(d);
      for (const [i, p] of Object.entries(z.usate)) if (d.su[i] !== p && INGRANAGGI.entra(d, Number(i), p)) return { i: Number(i), p };
      const i = d.su.findIndex((p, j) => p >= 0 && p !== z.usate[j]);
      return i < 0 ? null : { i, p: -1 };
    },
    manca: (d) => { const z = INGRANAGGI.risolvi(d); return z ? z.n : Infinity; }
  };

  /* ---- Scrigno: sei facce, sei bottoni, un ordine solo ----  segni[f] = { v: 'poi' | 'prima', f: altra }, { v: 'posto', f: quale } oppure null */
  const SCRIGNO = {
    nuovo(r, liv) {
      const ordine = mescola(conta(6), r), segni = Array(6).fill(null);
      ordine.forEach((f, i) => { const poi = i < 5 && (liv === 1 || i === 0 || r() < 0.5); segni[f] = liv === 3 && r() < 0.35 ? { v: 'posto', f: i } : poi ? { v: 'poi', f: ordine[i + 1] } : i ? { v: 'prima', f: ordine[i - 1] } : null; });
      if (liv === 1) segni[ordine[5]] = null;
      if (liv === 3) for (const f of mescola(conta(6), r)) { const era = segni[f]; segni[f] = null; if (SCRIGNO.quanti(segni) !== 1) segni[f] = era; }
      return SCRIGNO.quanti(segni) === 1 && (liv < 3 || segni.some((s) => s && s.v === 'posto')) ? { ordine, segni, s: mescola(conta(6), r), premuti: [] } : null;
    },
    quanti(segni) {
      let n = 0;
      const vai = (l) => {
        if (l.length === 6) { if (l.every((f, i) => { const s = segni[f]; return !s || (s.v === 'posto' ? s.f === i : l[i + (s.v === 'poi' ? 1 : -1)] === s.f); })) n++; return; }
        for (let f = 0; f < 6; f++) if (!l.includes(f)) vai([...l, f]);
      };
      vai([]);
      return n;
    },
    fatto: (d) => d.premuti.length === 6,
    muovi(d, m) {
      if (!intero(m.f, 6)) return NO('non_vale');
      if (d.premuti.includes(m.f)) return NO('gia_premuto');
      if (d.ordine[d.premuti.length] === m.f) { d.premuti.push(m.f); return { costo: 1, esito: 'tiene' }; }
      d.premuti = [];
      return { costo: 1, esito: 'scatta' };
    },
    prossima: (d) => ({ f: d.ordine[d.premuti.length] }),
    manca: (d) => 6 - d.premuti.length
  };

  /* ---- Ampolle: travasare finché in una resta la misura giusta ---- */
  const AMPOLLE = {
    misure: [null, { da: 3, a: 4 }, { da: 5, a: 6 }, { da: 7, a: 8 }],
    nuovo(r, liv) {
      const { da, a } = AMPOLLE.misure[liv], c = tra(r, 2, 5), b = tra(r, c + 1, 8), g = tra(r, b + 1, 12), meta = tra(r, 1, b), d = { cap: [g, b, c], q: [g, 0, 0], meta };
      if ([b, c, g].includes(meta)) return null;
      const s = AMPOLLE.risolvi(d);
      return s && s.passi >= da && s.passi <= a ? d : null;
    },
    versa(d, q, da, a) { const n = q.slice(), v = Math.min(n[da], d.cap[a] - n[a]); n[da] -= v; n[a] += v; return v ? n : null; },
    fatto: (d) => d.q.includes(d.meta),
    muovi(d, m) {
      if (!intero(m.da, 3) || !intero(m.a, 3) || m.da === m.a) return NO('non_vale');
      const q = AMPOLLE.versa(d, d.q, m.da, m.a);
      if (!q) return NO(d.q[m.da] ? 'piena' : 'vuota');
      d.q = q;
      return { costo: 1 };
    },
    risolvi: (d) => cerca(d.q, (q) => q.join(), (q) => conta(9).map((i) => [Math.floor(i / 3), i % 3]).filter(([x, y]) => x !== y).map(([x, y]) => [{ da: x, a: y }, AMPOLLE.versa(d, q, x, y)]).filter(([, n]) => n), (q) => q.includes(d.meta)),
    prossima: (d) => AMPOLLE.risolvi(d).prima,
    manca: (d) => AMPOLLE.risolvi(d).passi
  };

  const TIPI = { tubi: TUBI, catenaccio: CATENACCIO, anelli: ANELLI, mosaico: MOSAICO, combinazione: COMBINAZIONE, lampade: LAMPADE, bilancia: BILANCIA, ingranaggi: INGRANAGGI, scrigno: SCRIGNO, ampolle: AMPOLLE };

  function crea(tipo, seme, liv = 1) {
    const T = TIPI[tipo], L = Math.max(1, Math.min(3, Math.round(liv))), r = caso(`${tipo}:${L}:${seme}`);
    for (let giro = 0; giro < 20000; giro++) { const d = T.nuovo(r, L); if (d && !T.fatto(d)) return { tipo, liv: L, seme: String(seme), mosse: 0, fatto: false, d }; }
    throw new Error('rompicapo non riuscito: ' + tipo);
  }
  function muovi(e, m) {
    if (!e || e.fatto || !m || typeof m !== 'object') return { ok: false, errore: 'non_vale' };
    const T = TIPI[e.tipo], x = T.muovi(e.d, m);
    if (x.errore) return { ok: false, errore: x.errore };
    e.mosse += x.costo;
    e.fatto = T.fatto(e.d);
    return { ok: true, costo: x.costo, fatto: e.fatto, esito: x.esito || '' };
  }
  const prossima = (e) => (e.fatto ? null : TIPI[e.tipo].prossima(e.d));
  const manca = (e) => (e.fatto ? 0 : TIPI[e.tipo].manca(e.d));

  /* quante mosse dà un gesto: 3, più il modificatore della caratteristica, più 1 a chi è competente. Mai meno di 2 né più di 7 */
  const INDIZIO = 2; // mosse in più per un indizio
  function passi(c, ab, ABILITA) {
    const D = ABILITA || (typeof module !== 'undefined' ? require('./data5e.js') : root.SQ_DND5E).ABILITA, a = D[ab] || {}, v = ((c && c.stats) || {})[a.stat] || 10;
    return Math.max(2, Math.min(7, 3 + Math.floor((v - 10) / 2) + (((c && c.competenze) || []).includes(ab) ? 1 : 0)));
  }

  const SQ_ENIGMI5E = { TIPI, NOMI: Object.keys(TIPI), INDIZIO, crea, muovi, prossima, manca, passi, caso, mescola };
  if (typeof module !== 'undefined') module.exports = SQ_ENIGMI5E;
  else root.SQ_ENIGMI5E = SQ_ENIGMI5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
