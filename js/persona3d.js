/* Il Baratro — il corpo 3D dei personaggi creati: un corpo per razza e genere, e i pezzi che gli si mettono addosso (abiti, capelli, barba, corna).
   Ogni punto di un abito è legato a tre punti del corpo: lo stesso file veste il nano e l'elfa. I file nascono da scripts/personaggi3d (dati CC0).
   Qui si leggono, si montano in un corpo solo e si uniscono le immagini, così un personaggio costa quanto uno disegnato a mano. Lo muove js/corpo3d.js. */
(function (root) {
  'use strict';
  const VERSIONE = '20290105a', CASA = 'art/persona3d/';

  function testa(b) {
    const n = new DataView(b).getUint32(0, true), t = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
    let o = 4 + n;
    const prendi = (Tipo, q) => { const v = new Tipo(b.slice(o, o + q * Tipo.BYTES_PER_ELEMENT)); o += q * Tipo.BYTES_PER_ELEMENT; return v; };
    return { t, prendi };
  }
  /* pezzi stretti con meshoptimizer (scripts/personaggi3d/comprimi.mjs): vogliono prima `await pronto3d()`. Una riga per punto: rif, num, ossa, pesi; una per punto diviso: di, uv */
  const PASSO_PUNTO = 28, PASSO_DIVISO = 8;
  const meshopt = () => (typeof module !== 'undefined' && module.exports ? require('../lib/meshopt_decoder.js') : root.MeshoptDecoder);
  const pronto3d = () => (meshopt() ? meshopt().ready : Promise.resolve());
  function sciogli(t, prendi) {
    const D = meshopt(), sotto = prendi(Uint16Array, t.s), punti = new Uint8Array(t.p * PASSO_PUNTO), divisi = new Uint8Array(t.n * PASSO_DIVISO), tri = new Uint16Array(t.t * 3);
    D.decodeVertexBuffer(punti, t.p, PASSO_PUNTO, prendi(Uint8Array, t.cp));
    D.decodeVertexBuffer(divisi, t.n, PASSO_DIVISO, prendi(Uint8Array, t.cd));
    D.decodeIndexSequence(new Uint8Array(tri.buffer), t.t * 3, 2, prendi(Uint8Array, t.ct));
    const colonna = (Tipo, righe, passo, da, q) => { const n = righe.length / passo, v = new Tipo(n * q), b = new Uint8Array(v.buffer), largo = q * Tipo.BYTES_PER_ELEMENT; for (let i = 0; i < n; i++) for (let k = 0; k < largo; k++) b[i * largo + k] = righe[i * passo + da + k]; return v; };
    return { ...t, rif: colonna(Uint16Array, punti, PASSO_PUNTO, 0, 3), num: colonna(Int16Array, punti, PASSO_PUNTO, 6, 6), di: colonna(Uint16Array, divisi, PASSO_DIVISO, 0, 1), uv: colonna(Uint16Array, divisi, PASSO_DIVISO, 4, 2), tri, sotto, ossa: colonna(Uint8Array, punti, PASSO_PUNTO, 18, 4), pesi: colonna(Uint8Array, punti, PASSO_PUNTO, 22, 4) };
  }
  function leggiPezzo(b) {
    const { t, prendi } = testa(b);
    if (t.forma) return sciogli(t, prendi);
    return { ...t, rif: prendi(Uint16Array, t.p * 3), num: prendi(Int16Array, t.p * 6), di: prendi(Uint16Array, t.n), uv: prendi(Uint16Array, t.n * 2), tri: prendi(Uint16Array, t.t * 3), sotto: prendi(Uint16Array, t.s), ossa: prendi(Uint8Array, t.p * 4), pesi: prendi(Uint8Array, t.p * 4) };
  }
  function leggiCorpo(b) { const { t, prendi } = testa(b); return { ...t, pos: prendi(Int16Array, t.v * 3) }; }

  /* i punti di un pezzo addosso a quel corpo, in altezze del modello */
  function indossa(p, corpo) {
    const B = corpo.pos, K = 1 / 30000, fuori = new Float32Array(p.p * 3), s = p.scala.map((q, i) => (q ? Math.abs(B[q[0] * 3 + i] - B[q[1] * 3 + i]) * K / q[2] : 1));
    for (let v = 0; v < p.p; v++) for (let i = 0; i < 3; i++) {
      let x = p.num[v * 6 + 3 + i] / 4000 * s[i];
      for (let k = 0; k < 3; k++) x += B[p.rif[v * 3 + k] * 3 + i] * K * p.num[v * 6 + k] / 4000;
      fuori[v * 3 + i] = x;
    }
    return fuori;
  }
  /* luce morbida anche dove l'immagine è tagliata: le normali si sommano sui punti dell'abito, non su quelli divisi */
  function normali(p, pos) {
    const n = new Float32Array(p.p * 3), T = p.tri, D = p.di;
    for (let i = 0; i < T.length; i += 3) {
      const a = D[T[i]] * 3, b = D[T[i + 1]] * 3, c = D[T[i + 2]] * 3, ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      for (const q of [a, b, c]) { n[q] += x; n[q + 1] += y; n[q + 2] += z; }
    }
    for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; }
    return n;
  }
  /* le immagini dei pezzi in un foglio solo: dalle più grandi, a scaffali. Torna [x, y, lato] per ognuna e la misura del foglio */
  function disponi(lati) {
    const area = lati.reduce((s, l) => s + l * l, 0);
    for (const [W, H] of [[1024, 1024], [2048, 1024], [2048, 1536], [2048, 2048], [2560, 2048], [3072, 2048], [3584, 2048], [4096, 2048], [4096, 3072], [4096, 4096]]) {
      if (area > W * H) continue;
      const posti = [], ordine = lati.map((l, i) => i).sort((a, b) => lati[b] - lati[a] || a - b);
      let x = 0, y = 0, alto = 0, entra = true;
      for (const i of ordine) {
        const l = lati[i];
        if (x + l > W) { x = 0; y += alto; alto = 0; }
        if (y + l > H) { entra = false; break; }
        posti[i] = [x, y, l]; x += l; alto = Math.max(alto, l);
      }
      if (entra) return { W, H, posti };
    }
    throw new Error('troppe immagini per un personaggio');
  }
  /* strati = [{ pezzo, nascondi:false }]: il primo è il corpo. Quello che sta sotto un abito non si disegna */
  function monta(corpo, strati) {
    // la testa sua conta da sola: un triangolo del collo mezzo sotto la testa e mezzo sotto la maglia si deve vedere, o fra le due resta un buco
    const abiti = new Set(), capo = new Set();
    strati.forEach((s) => s.pezzo.sotto.forEach((v) => (s.testa ? capo : abiti).add(v)));
    const tutti = (via, a, b, c) => via.has(a) && via.has(b) && via.has(c);
    const foglio = disponi(strati.map((s) => s.pezzo.lato)), parti = strati.map((s, i) => {
      const p = s.pezzo, pos = indossa(p, corpo), nor = normali(p, pos);
      let tri = p.tri;
      if (!i && abiti.size + capo.size) { const t = []; for (let k = 0; k < tri.length; k += 3) { const v = [p.di[tri[k]], p.di[tri[k + 1]], p.di[tri[k + 2]]]; if (!tutti(abiti, ...v) && !tutti(capo, ...v)) t.push(tri[k], tri[k + 1], tri[k + 2]); } tri = t; }
      if (s.corta) { // sotto un'armatura la cotta resta solo su collo e maniche: il resto non si vede, e muovendosi la bucherebbe
        const spalla = corpo.ossa.braccioD[1][1] + 0.01, tronco = [0, 1, 10, 13], t = []; // bacino, busto, cosce
        const coperto = (v) => { let w = 0; for (let j = 0; j < 4; j++) if (tronco.includes(p.ossa[v * 4 + j])) w += p.pesi[v * 4 + j]; return w > 215 && pos[v * 3 + 1] < spalla; };
        for (let k = 0; k < tri.length; k += 3) if (![0, 1, 2].every((j) => coperto(p.di[tri[k + j]]))) t.push(tri[k], tri[k + 1], tri[k + 2]);
        tri = t;
      }
      return { p, pos, nor, tri, posto: foglio.posti[i] };
    });
    const n = parti.reduce((s, q) => s + q.p.n, 0), nt = parti.reduce((s, q) => s + q.tri.length, 0);
    const g = { pos: new Float32Array(n * 3), nor: new Float32Array(n * 3), uv: new Float32Array(n * 2), ossa: new Uint8Array(n * 4), pesi: new Uint8Array(n * 4), ind: n > 65535 ? new Uint32Array(nt) : new Uint16Array(nt), foglio };
    let v = 0, t = 0;
    for (const { p, pos, nor, tri, posto } of parti) {
      const [px, py, l] = posto;
      for (let i = 0; i < p.n; i++) {
        const a = p.di[i], o = v + i;
        for (let k = 0; k < 3; k++) { g.pos[o * 3 + k] = pos[a * 3 + k]; g.nor[o * 3 + k] = nor[a * 3 + k]; }
        for (let k = 0; k < 4; k++) { g.ossa[o * 4 + k] = p.ossa[a * 4 + k]; g.pesi[o * 4 + k] = p.pesi[a * 4 + k]; }
        g.uv[o * 2] = (px + 1 + p.uv[i * 2] / 65535 * (l - 2)) / foglio.W; g.uv[o * 2 + 1] = 1 - (py + 1 + p.uv[i * 2 + 1] / 65535 * (l - 2)) / foglio.H;
      }
      for (let i = 0; i < tri.length; i++) g.ind[t + i] = tri[i] + v;
      v += p.n; t += tri.length;
    }
    return g;
  }
  /* gli stessi punti con molti triangoli in meno: basta per l'ombra a terra e per la sagoma dietro gli ostacoli. I punti vicini mossi dallo stesso osso diventano uno */
  function leggero(g, passo = 0.03) {
    const capo = new Map(), n = g.pos.length / 3, chi = new Uint32Array(n), ind = [], visti = new Set();
    for (let i = 0; i < n; i++) {
      const k = Math.round(g.pos[i * 3] / passo) + '|' + Math.round(g.pos[i * 3 + 1] / passo) + '|' + Math.round(g.pos[i * 3 + 2] / passo) + '|' + g.ossa[i * 4];
      if (!capo.has(k)) capo.set(k, i);
      chi[i] = capo.get(k);
    }
    for (let t = 0; t < g.ind.length; t += 3) {
      const a = chi[g.ind[t]], b = chi[g.ind[t + 1]], c = chi[g.ind[t + 2]];
      if (a === b || b === c || a === c) continue;
      const k = [a, b, c].sort((x, y) => x - y).join();
      if (!visti.has(k)) { visti.add(k); ind.push(a, b, c); }
    }
    return new g.ind.constructor(ind);
  }
  /* cicatrici e pitture sul viso. Sull'immagine della pelle il viso è coricato: la fronte a sinistra, il mento a destra; occhi a (0,83; 0,48) e (0,83; 0,55) */
  const SEGNI = {
    cicatrice: [['rgba(84,30,28,.75)', 0.0085, [[0.785, 0.562], [0.83, 0.553], [0.872, 0.572], [0.905, 0.566]]], ['rgba(226,176,160,.7)', 0.003, [[0.785, 0.562], [0.83, 0.553], [0.872, 0.572], [0.905, 0.566]]]],
    graffi: [0, 1, 2].map((i) => ['rgba(96,28,26,.8)', 0.0055, [[0.848 + i * 0.004, 0.425 + i * 0.022], [0.885 + i * 0.004, 0.44 + i * 0.02], [0.925 - i * 0.006, 0.448 + i * 0.018]]]),
    nera: [['rgba(20,18,20,.82)', 0.034, [[0.83, 0.425], [0.826, 0.48], [0.832, 0.515], [0.826, 0.55], [0.83, 0.607]]]],
    rossa: [[0.468, 0.02], [0.515, 0.013], [0.562, 0.02]].map(([y, l]) => ['rgba(128,26,22,.8)', l, y === 0.515 ? [[0.9, y], [0.96, y]] : [[0.775, y], [0.83, y], [0.915, y]]])
  };
  function segna(k, segno, x, y, l) {
    if (!SEGNI[segno]) return;
    k.save(); k.lineCap = 'round'; k.lineJoin = 'round';
    for (const [colore, largo, punti] of SEGNI[segno]) { k.strokeStyle = colore; k.lineWidth = largo * l; k.beginPath(); punti.forEach(([a, b], i) => k[i ? 'lineTo' : 'moveTo'](x + a * l, y + b * l)); k.stroke(); }
    k.restore();
  }
  /* tinta = colore che moltiplica l'immagine (la trasparenza resta) */
  function dipingi(foglio, strati, scala = 1) {
    const c = root.document.createElement('canvas'); c.width = foglio.W * scala; c.height = foglio.H * scala;
    const k = c.getContext('2d'); k.scale(scala, scala);
    // sotto le immagini piene il fondo è opaco: la luce di contorno (js/scena4.js) cerca i bordi trasparenti e non deve trovarli sulla stoffa
    k.fillStyle = '#2a2622'; k.fillRect(0, 0, foglio.W, foglio.H);
    strati.forEach((s, i) => {
      const [x, y, l] = foglio.posti[i];
      if (s.pelo) k.clearRect(x, y, l, l);
      if (!s.tinta) { k.drawImage(s.immagine, x, y, l, l); segna(k, s.segno, x, y, l); return; }
      const a = root.document.createElement('canvas'); a.width = a.height = l;
      const q = a.getContext('2d');
      q.drawImage(s.immagine, 0, 0, l, l); q.globalCompositeOperation = 'multiply'; q.fillStyle = s.tinta; q.fillRect(0, 0, l, l); q.globalCompositeOperation = 'destination-in'; q.drawImage(s.immagine, 0, 0, l, l);
      k.drawImage(a, x, y); segna(k, s.segno, x, y, l);
    });
    return c;
  }
  function geometria(THREE, g) {
    const o = new THREE.BufferGeometry();
    o.setAttribute('position', new THREE.BufferAttribute(g.pos, 3)); o.setAttribute('normal', new THREE.BufferAttribute(g.nor, 3)); o.setAttribute('uv', new THREE.BufferAttribute(g.uv, 2));
    o.setAttribute('skinIndex', new THREE.BufferAttribute(g.ossa, 4)); o.setAttribute('skinWeight', new THREE.BufferAttribute(g.pesi, 4, true)); o.setIndex(new THREE.BufferAttribute(g.ind, 1));
    return o;
  }
  /* stessi dati sulla scheda grafica, altro elenco di triangoli */
  function geometriaLeggera(THREE, geo, g) {
    const o = new THREE.BufferGeometry();
    for (const k in geo.attributes) o.setAttribute(k, geo.attributes[k]);
    o.setIndex(new THREE.BufferAttribute(leggero(g), 1));
    return o;
  }

  /* ---------- come si veste ognuno: dalla ricetta (js/ricetta3d.js) ai pezzi che esistono davvero ---------- */
  const TINTE = { ferro: '#8d9098', sangue_secco: '#7d4a40', avorio: '#cdc3ae', cera: '#ac9b7c', nero_fumo: '#5c5a5e', muschio: '#74775f', ocra: '#786a58', vino: '#7c4d55', notte: '#59637b', brace: '#96604a', viola_spento: '#6c6076', corteccia: '#7a6751', piombo: '#747d86' };
  const CRINI = { nero: '#4a4340', bruno: '#7a5a41', castano: '#94694a', rame: '#b0683c', biondo: '#c8a878', cenere: '#b9b4ab', argento: '#d6d3ce' };
  const TESTE = {
    umano: { m: ['capelli_corti', 'capelli_indietro', 'capelli_lisci'], f: ['capelli_coda', 'capelli_caschetto', 'capelli_treccia', 'capelli_lunghi'], crini: ['bruno', 'nero', 'castano', 'rame'] },
    mezzelfo: { m: ['capelli_indietro', 'capelli_lisci'], f: ['capelli_coda', 'capelli_treccia'], crini: ['castano', 'nero', 'biondo'] },
    elfo: { m: ['capelli_coda', 'capelli_indietro'], f: ['capelli_coda', 'capelli_treccia'], crini: ['cenere', 'nero', 'biondo'] },
    nano: { m: ['capelli_indietro', 'capelli_corti'], f: ['capelli_treccia', 'capelli_coda'], crini: ['rame', 'bruno', 'cenere'] },
    halfling: { m: ['capelli_corti', 'capelli_ricci'], f: ['capelli_treccia', 'capelli_coda'], crini: ['castano', 'bruno', 'rame'] },
    gnomo: { m: ['capelli_corti'], f: ['capelli_treccia', 'capelli_coda'], crini: ['cenere', 'rame', 'castano'] },
    orco: { m: ['', 'capelli_coda'], f: ['capelli_coda', 'capelli_treccia'], crini: ['nero'] },
    tiefling: { m: ['capelli_indietro', 'capelli_lisci'], f: ['capelli_lunghi', 'capelli_coda'], crini: ['nero', 'bruno'] },
    dragonide: { m: [''], f: [''], crini: ['nero'] },
    lucertola: { m: [''], f: [''], crini: ['nero'] },
    coboldo: { m: [''], f: [''], crini: ['nero'] },
    kenku: { m: [''], f: [''], crini: ['nero'] },
    tabaxi: { m: [''], f: [''], crini: ['nero'] },
    ferrato: { m: [''], f: ['', 'capelli_coda'], crini: ['cenere', 'nero'] },
    bugbear: { m: ['capelli_lisci', 'capelli_ricci'], f: ['capelli_treccia', 'capelli_lunghi', 'capelli_ricci'], crini: ['nero'] },
    goliath: { m: [''], f: ['', 'capelli_coda'], crini: ['nero', 'cenere'] },
    aasimar: { m: ['capelli_lisci', 'capelli_indietro'], f: ['capelli_coda', 'capelli_lunghi', 'capelli_treccia'], crini: ['cenere', 'argento'] },
    duergar: { m: ['', 'capelli_corti'], f: ['capelli_treccia', 'capelli_coda'], crini: ['cenere', 'nero'] },
    goblin: { m: ['', '', 'capelli_indietro'], f: ['capelli_coda'], crini: ['nero'] },
    hobgoblin: { m: ['capelli_coda', 'capelli_indietro'], f: ['capelli_coda', 'capelli_treccia'], crini: ['nero'] },
    changeling: { m: ['capelli_corti', 'capelli_indietro'], f: ['capelli_corti', 'capelli_lisci'], crini: ['argento', 'cenere'] }
  };
  /* teste intere prese dai volti dipinti (scripts/personaggi3d/teste.py): viso, capelli e occhi in un pezzo solo, al posto della testa del corpo.
     In prova: si vedono con ?volti=nuovi, finché non ce l'hanno tutte le razze (due stili di viso nella stessa partita stonano) */
  const AS = () => (typeof module !== 'undefined' && module.exports ? require('./dnd5e/aspetto5e.js') : root.SQ_ASPETTO5E);
  /* le armature che si vedono addosso (scripts/personaggi3d/armature.py); con le altre resta l'abito della classe */
  const ARMATURE = { farsetto_argano: 'conciato', maglia_fonditore: 'petto', guscio_pozzo: 'piastre', giubba_scolo: 'conciato', brigantina: 'scaglie', armatura_piastre: 'piastre', piastre_concilio: 'piastre', cuoio_borchiato: 'cuoio', corteccia_corvenne: 'cuoio', armatura_cuoio: 'conciato', giaco_maglia: 'giaco', corazza_scaglie: 'scaglie', corazza_piastre: 'petto', mezza_piastra: 'mezza', cotta_maglia: 'cotta', corazza_strisce: 'strisce' };
  const ELMI = { piastre: 'piastre_elmo', mezza: 'mezza_elmo', cotta: 'cotta_cappuccio', strisce: 'strisce_elmo' }, GAMBE = ['schinieri', 'bracciali'];
  /* pezzi: che cosa si mette; tinta: quella del metallo o della pelle (manca: quella della classe, schiarita); maniche: la stoffa che spunta sulle braccia (manca: maglia di ferro) */
  const CORAZZE = {
    conciato: { pezzi: ['conciato'], tinta: '#ffffff', maniche: '#8f8a86' }, giaco: { pezzi: ['giaco', 'giaco_spalle'], maniche: 'classe', stoffa: 'imbottito' },
    scaglie: { pezzi: ['scaglie', 'scaglie_spalle'], tinta: '#ffffff', maniche: '#a08a70', altri: ['cuoio_bracci'] }, petto: { pezzi: ['petto'], tinta: '#ffffff', maniche: 'classe', stoffa: 'imbottito' },
    mezza: { pezzi: ['piastre_busto', 'mezza_spalla'], tinta: '#d2d3d6', maniche: '#c4c5ca', stoffa: 'anelli', altri: [...GAMBE, 'cotta_cappuccio'] }, cotta: { pezzi: ['cotta'], forte: true, maniche: '#c4c5ca', stoffa: 'anelli' }, strisce: { pezzi: ['strisce', 'strisce_spalle'], tinta: '#ffffff', maniche: '#8a5a50', altri: GAMBE }
  };
  /* che cosa nasconde l'abito: il cappuccio alzato copre i capelli; ciò che sta sulle spalle si buca con quelli lunghi */
  const DORSO = ['mantello_lungo', 'mantello_corto', 'mantellina', 'cappuccio_basso', 'faretra', 'pelliccia', 'collo_alto'];
  /* chi ha una testa di bestia al posto del viso: un pezzo solo, senza elmo né cappuccio */
  const MUSO = { dragonide: 'testa_drago', lucertola: 'testa_lucertola', coboldo: 'testa_coboldo', kenku: 'testa_kenku', tabaxi: 'testa_tabaxi' };
  function copre(a, ric) {
    const ha = (p) => ric.abito.pezzi.includes(p), arm = ARMATURE[a.armatura], drago = Boolean(MUSO[a.razza]), cappuccio = ha('cappuccio') && !ELMI[arm] && (arm || ric.abito.base !== 'corazza') && !drago;
    return { cappuccio, dorso: cappuccio || DORSO.some(ha), elmo: Boolean(ELMI[arm]) && !drago };
  }
  const nuovi = () => API.volti || /[?&]volti=nuovi/.test(root.location ? root.location.search : ''), RITRATTI = { umano_m: 'testa_umano_m', elfo_f: 'testa_elfo_f' };
  /* figure intere fatte con l'IA dal nostro dipinto (scripts/modelli-ai): corpo, abito e volto in un pezzo solo.
     In prova: si vedono con ?interi=nuovi, solo l'umano guerriero */
  const interi = () => API.interi || /[?&]interi=nuovi/.test(root.location ? root.location.search : ''), INTERI = { umano_m_guerriero: 'intero_umano_m_guerriero' };
  /* a = aspetto (razza, classe, genere, veste…); ric = SQ_RICETTA3D.ricetta(a); seme = un numero che resta uguale per quel personaggio */
  const chiara = (t, k) => '#' + [1, 3, 5].map((i) => { const v = parseInt(String(t || '#888888').slice(i, i + 2), 16); return Math.round(v + (255 - v) * k).toString(16).padStart(2, '0'); }).join('');
  function veste(a, ric, seme = 0) {
    if (!ric || !TESTE[a.razza]) return null;
    const intero = interi() && INTERI[a.razza + '_' + (ric.corpo.donna ? 'f' : 'm') + '_' + a.classe];
    if (intero) return { corpo: intero, base: intero, pelle: { file: intero }, pezzi: [] };
    const drago = MUSO[a.razza], look = a.look, scaglia = drago ? AS().tintaPelle(a.razza, look ? look.pelle : Math.abs(seme + 2) % 4) : null, donna = ric.corpo.donna, s = donna ? 'f' : 'm', T = TESTE[a.razza], scegli = (l, k) => l[Math.abs(seme + k) % l.length], tratti = ric.corpo.tratti, stoffa = look ? AS().tintaStoffa(look.stoffa) : '', tinta = stoffa || TINTE[ric.abito.tinta], ha = (p) => ric.abito.pezzi.includes(p);
    const pelle = { halfling: 'umano', gnomo: 'nano', mezzelfo: 'umano', lucertola: 'dragonide', coboldo: 'dragonide' }[a.razza] || a.razza, crini = CRINI[look ? look.crini : scegli(T.crini, 0)], ritratto = !look && nuovi() && RITRATTI[a.razza + '_' + s], pezzi = drago ? [] : [{ nome: ritratto || 'occhi', tinta: a.razza === 'ferrato' ? '#ffd08a' : undefined }], metti = (nome, t, immagine) => pezzi.push({ nome, tinta: t, immagine });
    if (drago) metti(drago, scaglia); if (a.razza === 'lucertola') metti('coda_rettile', scaglia); if (a.razza === 'tabaxi') metti('coda_gatto', scaglia); if (a.razza === 'bugbear') metti('zanne'); // le sopracciglia sono dipinte sulla pelle (scripts/personaggi3d/volto.py)
    const arm = ARMATURE[a.armatura], elmo = Boolean(ELMI[arm]) && !drago, C = CORAZZE[arm], b = arm === 'piastre' ? 'corazza' : arm || ric.abito.base, bruno = '#a3988f', sotto = copre(a, ric), su = sotto.cappuccio && !(look && look.cappuccio === false), dorso = look ? sotto.dorso : DORSO.some(ha), // capelli lunghi e mantello si bucano a vicenda
      liberi = dorso ? T[s].filter((c) => !/treccia|lunghi/.test(c)) : T[s], scelta = look && (dorso && /treccia|lunghi/.test(look.capelli) ? 'coda' : look.capelli), chioma = drago ? '' : look ? (scelta === 'rasati' ? '' : 'capelli_' + scelta) : scegli(liberi.length ? liberi : ['capelli_coda'], 1);
    if (chioma && !su && !ritratto && !elmo) metti(chioma, crini);
    const barba = look ? (donna || drago || a.razza === 'ferrato' ? 'nessuna' : look.barba) : '', lunga = barba === 'lunga' || (!look && tratti.includes('barba_lunga'));
    if (lunga) { metti('barba_lunga', crini); if (!elmo) metti('barba_corta', crini); metti('baffi', crini); }
    else if (look) { if (barba === 'corta' && !elmo) metti('barba_corta', crini); if (barba === 'corta' || barba === 'baffi') metti('baffi', crini); }
    else if (!ritratto && !elmo && !donna && ['umano', 'mezzelfo', 'gnomo'].includes(a.razza) && seme % 3 === 1) metti('barba_corta', crini);
    if (a.razza === 'ferrato' && !su && !elmo) metti('dischi_ferrato', look ? AS().tintaPelle('ferrato', look.pelle) || '#b8b4ae' : '#b8b4ae');
    if (tratti.includes('corna')) metti('corna_toro', '#8a7a6c'); 
    const ferro = '#b9b6b0', cotta = () => metti('maglia', '#cfcac4'), gambe = () => { metti('calzoni', b === 'corazza' ? '#b9bac4' : '#c2c0ca'); metti('stivali', bruno); };
    if (b === 'tunica') { metti('saio', tinta); metti('scarpe'); if (a.classe === 'mago') metti('cintura'); const sopra = { mago: ['stola_rune'], stregone: ['stola_brace', 'collo_alto'], warlock: ['catene'], druido: ['talismani'], ecomante: ['campanelle'] }[a.classe] || []; for (const p of sopra) metti(p, p === 'stola_rune' ? '#e6dcc4' : undefined); }
    else if (arm) { const stoffa = C ? (C.maniche === 'classe' ? chiara(tinta, 0.1) : C.maniche) : arm === 'cuoio' ? '#b7a893' : ''; metti('maglia', stoffa || '#cfcac4', stoffa ? (C && C.stoffa) || 'farsetto' : undefined); pezzi[pezzi.length - 1].corta = true; gambe(); metti('guanti', bruno); }
    else if (a.classe === 'barbaro') { if (donna) metti('corpetto', '#8f7560'); metti('calzoni', tinta); metti('stivali', bruno); metti('guanti', bruno); metti('tracolla'); metti('fusciacca', '#6a5442'); }
    else if (a.classe === 'monaco') { metti('camicia', tinta); gambe(); metti('fusciacca', '#7a3b34'); }
    else if (b === 'corazza') { cotta(); gambe(); metti('guanti', bruno); }
    else { metti('maglia', stoffa && ['bardo', 'ladro', 'druido'].includes(a.classe) ? stoffa : a.classe === 'bardo' ? '#b08482' : '#d8cfc4', 'farsetto'); gambe(); metti('guanti', bruno); }
    // il ferro va sopra la cotta; chi ha scelto cuoio o tunica non lo porta
    if (arm === 'piastre') { const acciaio = { paladino: '#d6d0c2', chierico: '#cfc8b8', barbaro: '#a39c94' }[a.classe] || '#bfc1c6'; for (const p of ['piastre_busto', 'piastre_spalle', 'piastre_cosce']) metti(p, acciaio); for (const p of ['schinieri', 'bracciali']) metti(p, '#a2a3a8'); if (elmo) metti(ELMI[arm], acciaio); }
    else if (C) { const t = C.tinta || chiara(tinta, C.forte ? 0.2 : 0.55); for (const p of C.pezzi) metti(p, t); for (const p of C.altri || []) if (p !== 'cotta_cappuccio' || elmo) metti(p, '#b4b3b2'); if (elmo) metti(ELMI[arm], arm === 'mezza' ? C.tinta : '#ffffff'); }
    else if (arm === 'cuoio') { const pelle2 = a.armatura === 'corteccia_corvenne' ? '#a5b08a' : { ladro: '#a8a09c', ranger: '#b9b495', bardo: '#d09c8c', warlock: '#9c8fa6', druido: '#b4b08c' }[a.classe] || '#d8c4ac'; for (const p of ['cuoio_busto', 'cuoio_spalle', 'cuoio_bracci']) metti(p, pelle2); }
    else if (b === 'corazza') { if (ha('spallacci') || a.classe === 'guerriero') metti('spallacci', ferro); if (a.classe === 'guerriero') { metti('pettorale', ferro); metti('bracciali', ferro); } if (a.classe === 'paladino') { metti('schinieri', '#c9c2b2'); metti('bracciali', '#c9c2b2'); } }
    if (!arm && (ha('tabarro') || ha('stola'))) { if (b !== 'tunica') metti(ha('mantello_lungo') ? 'tabarro_davanti' : 'tabarro', tinta); }
    const pelo = a.razza === 'bugbear' && !su && b !== 'tunica' && b !== 'corazza'; // il bugbear ha la sua
    if ((ha('pelliccia') || pelo) && !elmo && !['piastre', 'mezza', 'cotta', 'strisce'].includes(arm)) metti('pelliccia', pelo ? '#5e4e44' : a.classe === 'druido' ? '#8a7a62' : '#8c7f74');
    const telo = stoffa || { guerriero: '#6f3d3a', paladino: '#4a5a72', ranger: '#7d8262', bardo: '#8a4a58', ecomante: '#66707a' }[a.classe];
    const manto = ha('mantello_lungo') ? 'mantello_lungo' : ha('mantello_corto') || ha('mantellina') ? 'mantello_corto' : '';
    if (manto && arm) metti(manto + '_arm', telo, manto); else if (manto) metti(manto, telo);
    if (ha('faretra')) metti('faretra');
    if (!arm && ['ladro', 'bardo'].includes(a.classe) && b !== 'tunica') { metti('cintura'); if (a.classe === 'ladro') metti('tracolla'); }
    if (su) metti('cappuccio', tinta); else if (((b === 'tunica' && !ha('pelliccia') && !ha('collo_alto')) || (drago && ha('cappuccio') && b !== 'corazza') || (ha('cappuccio_basso') && !ha('faretra') && !elmo) || (sotto.cappuccio && !su)) && !(arm && lunga)) metti('cappuccio_giu', tinta);
    return { corpo: a.razza + '_' + s, pelle: { file: pelle + '_' + s, tinta: drago ? scaglia : look ? AS().tintaPelle(a.razza, look.pelle) || undefined : { elfo: '#e2d2c6' }[a.razza] }, ...(look && !drago && look.segno !== 'nessuno' ? { segno: look.segno } : {}), pezzi };
  }

  /* un numero dal nome: gli stessi capelli e la stessa barba a ogni scontro, su tutti i telefoni */
  const seme = (nome) => { let h = 7; for (const c of String(nome || '')) h = (h * 31 + c.charCodeAt(0)) % 100003; return h; };
  const nome = (cosa) => [cosa.corpo + (cosa.segno ? '!' + cosa.segno : ''), cosa.pelle.file + (cosa.pelle.tinta || ''), ...cosa.pezzi.map((p) => p.nome + (p.immagine ? '~' + p.immagine : '') + (p.tinta || ''))].join('+');

  const attese = new Map();
  const una = (f, fa) => { if (!attese.has(f)) { const p = fa(CASA + f + '?v=' + VERSIONE); p.catch(() => attese.delete(f)); attese.set(f, p); } return attese.get(f); };
  const numeri = (f, leggi) => una(f, (u) => root.fetch(u).then((r) => { if (!r.ok) throw new Error('manca ' + f); return Promise.all([r.arrayBuffer(), pronto3d()]); }).then(([b]) => leggi(b)));
  const foto = (f) => una(f, (u) => new Promise((ok, no) => { const i = new root.Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('manca ' + f)); i.src = u; }));
  /* sui telefoni la figura è alta poche centinaia di punti: mezza misura occupa un quarto della memoria */
  const piccolo = () => Boolean(root.matchMedia && root.matchMedia('(pointer: coarse)').matches);
  /* che cosa = { corpo:'elfo_f', pelle:{file,tinta}, pezzi:[{nome, tinta}] } */
  async function carica(cosa) {
    const [corpo, base, pelle, ...resto] = await Promise.all([numeri('corpi/' + cosa.corpo + '.bin', leggiCorpo), numeri('pezzi/' + (cosa.base || 'corpo') + '.bin', leggiPezzo), foto('pelle/' + cosa.pelle.file + '.webp'),
      ...cosa.pezzi.map((p) => Promise.all([numeri('pezzi/' + p.nome + '.bin', leggiPezzo), foto('pezzi/' + (p.immagine || p.nome) + '.webp')]))]);
    const strati = [{ pezzo: cosa.pezzi.some((p) => /^testa_/.test(p.nome)) ? { ...base, lato: 512 } : base, /* con una testa sua, del corpo si vedono solo collo e mani */ immagine: pelle, tinta: cosa.pelle.tinta, segno: cosa.segno }, ...resto.map(([pezzo, immagine], i) => ({ pezzo, immagine, testa: /^testa_/.test(cosa.pezzi[i].nome), corta: cosa.pezzi[i].corta, tinta: cosa.pezzi[i].tinta, pelo: /^(capelli|barba|baffi|ciglia|mantello|pelliccia|catene|stola_brace)/.test(cosa.pezzi[i].nome) }))];
    const g = monta(corpo, strati);
    return { ...g, immagine: dipingi(g.foglio, strati, piccolo() ? 0.5 : 1), chi: { ossa: corpo.ossa, gambe: corpo.gambe, presa: corpo.presa, arma: corpo.arma, metri: corpo.metri, nomi: corpo.nomi } };
  }

  const API = { pronto3d, PASSO_PUNTO, PASSO_DIVISO, leggiPezzo, leggiCorpo, indossa, monta, disponi, dipingi, leggero, geometria, geometriaLeggera, TESTE, copre, veste, seme, nome, carica };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.SQ_PERSONA3D = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
