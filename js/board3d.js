/* I Nomi nella Lumite — Tabellone Tattico 2.5D/3D Three.js (Mobile-First) */
(function (root) {
  'use strict';

  const TILE_SIZE = 1;
  const CAMPO = 24;            // v4: apertura della telecamera, in gradi
  /* ---------- animazioni leggere del tabellone (pure, testabili) ----------
     Entrate con ease-out; durate brevi; con "riduci movimento" niente onde né rimbalzi. */
  const ONDA_PASSO_MS = 90;    // ritardo per ogni passo di distanza dal personaggio
  const ONDA_MAX_PASSI = 6;
  const ENTRATA_MS = 220;      // comparsa di una cella raggiungibile
  const PULSA_MS = 280;        // pulsazione della cella toccata
  const RIMBALZO_MS = 260;     // rimbalzo della pedina attiva all'arrivo
  const OPACITA_CELLA = 0.34;
  const BUIO_MAX = 0.8;      // le caselle non viste restano leggibili come sagome (1 = nero pieno)
  /* fluidità: si misura l'intervallo tra un fotogramma e l'altro mentre qualcosa si muove (comprende la scheda grafica,
     che il solo tempo di disegno non vede) e, se è lento, la resa scende di un gradino alla volta */
  const LENTO_MS = 26;       // sotto i 38 fotogrammi al secondo circa
  const PESANTE_MS = 42; // sotto circa 24 fotogrammi al secondo anche alla resa minima: via i corpi 3D
  const CAMPIONE = 14;       // fotogrammi per ogni misura
  const LIVELLI = [
    { densita: 2, ombre: true, luci: 3, lumi: true, contorno: true },
    { densita: 1.5, ombre: true, luci: 1, lumi: false, contorno: true },
    { densita: 1.15, ombre: false, luci: 1, lumi: false, contorno: false },
    { densita: 0.85, ombre: false, luci: 0, lumi: false, contorno: false }
  ];
  const RESPIRO_MS = [45, 60, 110, 0];
  const ATTESA_MS = 4000;    // con la luce viva: quanto si aspettano al massimo pietra, foto e arredi prima di mostrare quel che c'è
  const regolatori = {};
  /* tocco: una casella comoda per il dito è di 44 px; sotto, il tocco si aggancia a ciò che si può scegliere */
  const DITO_PX = 44;
  const AGGANCIO_PX = 24;
  const TRASCINA_PX = 10;    // sotto questo spostamento è un tocco, non un trascinamento
  const LENTE_MS = 260;      // dito fermo: si apre la lente
  const BORDO_SP = 0.07;
  /* movimento in osso monocromo (scelta di Pietro): il contorno è tratteggiato, l'anello del turno resta pieno */
  const COLORI_MOVIMENTO = { cella: 0xcfc8bc, cellaPercorso: 0xe6e0d6, confine: 0xb3ada4, punto: 0xf4f0ea };
  /* tratti di un lato lungo L, centrati sul lato: due tratti al 30%, vuoto agli angoli e al centro */
  function trattiBordo(L) {
    const lungo = L * 0.3;
    return [{ centro: -L * 0.22, lungo }, { centro: L * 0.22, lungo }];
  }     // spessore del contorno del movimento (in caselle)
  const clamp01 = (t) => Math.max(0, Math.min(1, t));
  const easeOut = (t) => 1 - Math.pow(1 - clamp01(t), 3);

  function ritardoOnda(cella, origine) {
    if (!cella || !origine) return 0;
    const passi = Math.max(Math.abs(cella.x - origine.x), Math.abs(cella.y - origine.y));
    return Math.min(passi, ONDA_MAX_PASSI) * ONDA_PASSO_MS;
  }
  function entrataCella(t) {
    const e = easeOut(t);
    return { opacita: e, scala: 0.6 + 0.4 * e };
  }
  function pulsazione(t) {
    return 1 + 0.18 * Math.sin(Math.PI * clamp01(t));
  }
  function rimbalzo(t) {
    const u = clamp01(t);
    if (u === 0 || u === 1) return 0;
    return 0.1 * Math.abs(Math.sin(2 * Math.PI * u)) * (1 - u);
  }
  /* evidenza di una pedina (tocco sulla fascia del gruppo): anello d'ottone che pulsa 3 volte e si spegne */
  const EVIDENZA_MS = 1200;
  const CENTRA_MS = 350;
  const CASELLA_DITO = 48; // lato minimo di una casella sul telefono nei luoghi a stanze, in pixel
  function anelloEvidenza(t) {
    const u = clamp01(t);
    return { scala: 1 + 0.3 * Math.abs(Math.sin(3 * Math.PI * u)), opacita: 0.95 * (1 - u * u) };
  }
  /* ---------- movimento casella per casella e colpo subito ---------- */
  const CRESCE = 0.28, VOLTA_MS = 190;        // quanto ci mette una figura a voltarsi
  const PASSO_MS = 110;        // un passo di pedina
  const PERCORSO_MAX_MS = 880; // un percorso lungo accelera, non dura all'infinito
  const SALTO = 0.07;          // altezza del passo (in caselle)
  const SCOSSA_MS = 420;
  const DIREZIONI = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

  /* percorso su griglia a 8 direzioni che evita i muri (celle === 1) senza tagliare gli spigoli; partenza esclusa */
  function percorsoGriglia(mappa, da, a, presenti = null) {
    if (!da || !a || (da.x === a.x && da.y === a.y)) return [];
    const cols = (mappa && mappa.cols) || 0;
    const rows = (mappa && mappa.rows) || 0;
    const celle = (mappa && mappa.celle) || [];
    const muro = (x, y) => x < 0 || y < 0 || x >= cols || y >= rows || Boolean(celle[y] && celle[y][x] > 0) || Boolean(presenti && !(x === a.x && y === a.y) && presenti.has(x + ',' + y));
    const k = (x, y) => x + ',' + y;
    const prima = new Map([[k(da.x, da.y), null]]);
    const coda = [[da.x, da.y]];
    while (coda.length) {
      const [x, y] = coda.shift();
      if (x === a.x && y === a.y) break;
      for (const [dx, dy] of DIREZIONI) {
        const nx = x + dx, ny = y + dy, nk = k(nx, ny);
        if (prima.has(nk) || muro(nx, ny)) continue;
        if (dx && dy && (muro(x + dx, y) || muro(x, y + dy))) continue;
        prima.set(nk, [x, y]);
        coda.push([nx, ny]);
      }
    }
    if (prima.has(k(a.x, a.y))) {
      const out = [];
      for (let c = [a.x, a.y]; c && !(c[0] === da.x && c[1] === da.y); c = prima.get(k(c[0], c[1]))) out.unshift({ x: c[0], y: c[1] });
      return out;
    }
    if (presenti) return percorsoGriglia(mappa, da, a); // chiuso da altre figure: si passa in mezzo
    // irraggiungibile secondo la mappa (es. spinta): passi in linea d'aria
    const out = [];
    let x = da.x, y = da.y;
    while (x !== a.x || y !== a.y) { x += Math.sign(a.x - x); y += Math.sign(a.y - y); out.push({ x, y }); }
    return out;
  }
  function durataPercorso(passi, ridotto = false) {
    if (ridotto || !passi) return 0;
    return Math.min(passi * PASSO_MS, PERCORSO_MAX_MS);
  }
  /* punti: posizioni mondo (partenza inclusa); t 0..1 sull'intero percorso, velocità costante a passo */
  function puntoLungoPercorso(punti, t) {
    if (!punti || !punti.length) return { x: 0, z: 0, y: 0 };
    const n = punti.length - 1;
    const u0 = clamp01(t);
    if (n <= 0 || u0 === 0) return { x: punti[0].x, z: punti[0].z, y: 0 };
    if (u0 === 1) return { x: punti[n].x, z: punti[n].z, y: 0 };
    const u = u0 * n;
    const i = Math.min(Math.floor(u), n - 1);
    const f = u - i;
    const p0 = punti[i], p1 = punti[i + 1];
    if (f === 0) return { x: p0.x, z: p0.z, y: 0 };
    return { x: p0.x + (p1.x - p0.x) * f, z: p0.z + (p1.z - p0.z) * f, y: SALTO * Math.sin(Math.PI * f) };
  }
  /* bersaglio colpito: scossa laterale che si smorza + lampo cremisi; con riduci movimento solo il lampo */
  function scossaColpo(t, ridotto = false) {
    const u = clamp01(t);
    const lampo = u >= 1 ? 0 : Math.pow(1 - u, 2);
    if (ridotto || u === 0 || u >= 1) return { dx: 0, lampo };
    return { dx: 0.09 * Math.sin(u * Math.PI * 7) * (1 - u), lampo };
  }
  /* pedina oltre il 12% del bordo del riquadro (o non proiettabile): conviene centrarla */
  function fuoriQuadro(p, rect, margine = 0.12) {
    if (!p || !rect || !rect.width || !rect.height) return true;
    const mx = rect.width * margine, my = rect.height * margine;
    return p.x < rect.left + mx || p.x > rect.left + rect.width - mx || p.y < rect.top + my || p.y > rect.top + rect.height - my;
  }

  function chiaveCelle(mov = [], att = [], origine = null) {
    const k = (l) => (l || []).map((c) => c.x + ',' + c.y).join(';');
    return k(mov) + '|' + k(att) + '|' + (origine ? origine.x + ',' + origine.y : '-');
  }

  function gridToWorld(gx, gy, cols, rows, tileSize = TILE_SIZE) {
    const x = (gx - (cols - 1) / 2) * tileSize;
    const z = (gy - (rows - 1) / 2) * tileSize;
    return { x: x === 0 ? 0 : x, z: z === 0 ? 0 : z };
  }

  function worldToGrid(wx, wz, cols, rows, tileSize = TILE_SIZE) {
    const x = Math.round(wx / tileSize + (cols - 1) / 2);
    const y = Math.round(wz / tileSize + (rows - 1) / 2);
    return { x: x === 0 ? 0 : x, y: y === 0 ? 0 : y };
  }

  function calcolaColoreFog(visVal) {
    if (visVal === 2) return 'rgba(0,0,0,0)';
    if (visVal === 1) return 'rgba(14,11,9,0.58)';
    return 'rgba(9,7,6,0.92)';
  }

  /* lati delle celle raggiungibili che confinano con celle fuori dall'insieme: il contorno del movimento */
  function bordiConfine(celle = []) {
    const dentro = new Set((celle || []).map((c) => c.x + ',' + c.y));
    const out = [];
    const LATI = [['n', 0, -1], ['s', 0, 1], ['o', -1, 0], ['e', 1, 0]];
    for (const c of celle || []) {
      for (const [lato, dx, dy] of LATI) if (!dentro.has((c.x + dx) + ',' + (c.y + dy))) out.push({ x: c.x, y: c.y, lato });
    }
    return out;
  }

  /* vista di partenza: dall'alto se il riquadro è stretto o verticale (telefono), inclinata se largo; opz.vista vince */
  function vistaIniziale(opz = {}) {
    if (opz.vista === 'iso' || opz.vista === 'topdown') return opz.vista;
    const w = opz.larghezza || 0;
    const h = opz.altezza || 0;
    if (!w || !h) return 'iso';
    return w < 640 || w / h < 1.15 ? 'topdown' : 'iso';
  }

  /* qualità della resa: «bassa» su telefoni modesti (meno luci, texture piccole), «alta» altrove; opz.qualita vince */
  function sceltaQualita(opz = {}) {
    if (opz.qualita === 'alta' || opz.qualita === 'bassa') return opz.qualita;
    if (!opz.mobile) return 'alta';
    if ((opz.core && opz.core <= 4) || (opz.memoria && opz.memoria <= 3)) return 'bassa';
    return 'alta';
  }

  /* base di un nemico: stella a otto punte. Chi è ostile si riconosce dalla forma, anche senza vedere il rosso. */
  function puntiStella(fuori, dentro, punte = 8) {
    const l = [];
    for (let i = 0; i < punte * 2; i++) {
      const a = (i / (punte * 2)) * Math.PI * 2 + Math.PI / 2;
      const r = i % 2 ? dentro : fuori;
      l.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    return l;
  }
  function geoStella(THREE, fuori, dentro, foro = 0) {
    const forma = new THREE.Shape();
    puntiStella(fuori, dentro).forEach(([x, y], i) => (i ? forma.lineTo(x, y) : forma.moveTo(x, y)));
    if (foro) forma.holes.push(new THREE.Path().absarc(0, 0, foro, 0, Math.PI * 2, true));
    return new THREE.ShapeGeometry(forma, 20);
  }
  /* barra della vita dei nemici: estremità a punta, quella degli eroi è squadrata */
  function geoBarra(THREE, w, h, punta) {
    const f = new THREE.Shape();
    [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2 + punta, 0], [w / 2, h / 2], [-w / 2, h / 2], [-w / 2 - punta, 0]].forEach(([x, y], i) => (i ? f.lineTo(x, y) : f.moveTo(x, y)));
    return new THREE.ShapeGeometry(f);
  }
  /* casella che si può colpire: righe oblique e angoli pieni, distinguibile da quella di movimento anche in grigio */
  function texturaBersaglio(THREE) {
    const c = canvas2d(96, 96);
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(255,255,255,.5)';
    g.fillRect(0, 0, 96, 96);
    g.strokeStyle = '#fff';
    g.lineWidth = 7;
    for (let i = -96; i < 96; i += 24) { g.beginPath(); g.moveTo(i, 96); g.lineTo(i + 96, 0); g.stroke(); }
    g.lineWidth = 16;
    for (const [x, y, a, b] of [[0, 0, 1, 1], [96, 0, -1, 1], [0, 96, 1, -1], [96, 96, -1, -1]]) { g.beginPath(); g.moveTo(x + a * 30, y); g.lineTo(x, y); g.lineTo(x, y + b * 30); g.stroke(); }
    return new THREE.CanvasTexture(c);
  }

  /* regolatore della resa: riceve gli intervalli tra fotogrammi e dice a che livello stare. Se nemmeno l'ultimo gradino
     migliora di almeno il 15% (telefono in risparmio energetico, bloccato a 30) torna alla resa di partenza e smette. */
  function creaRegolatore(partenza = 0, ultimo = LIVELLI.length - 1) {
    const r = { livello: Math.max(0, Math.min(ultimo, partenza | 0)), fermo: false };
    const inizio = r.livello;
    let campioni = [];
    let primaMisura = 0;
    let salta = 2;
    // le animazioni sono brevi: i campioni si sommano da una all'altra, si scarta solo il primo intervallo di ognuna
    r.nuovaSerie = () => { salta = Math.max(salta, 1); };
    // scena nuova con uno shader in più: i primi fotogrammi misurano la preparazione, non il telefono
    r.scaldati = (n) => { campioni = []; salta = Math.max(salta, n); };
    r.misura = (ms) => {
      if (r.fermo || !(ms > 0) || ms > 1000) return false;
      if (salta > 0) { salta -= 1; return false; }
      campioni.push(ms);
      // un telefono molto lento fa pochi fotogrammi: bastano 5 campioni se insieme durano mezzo secondo
      const lenti = campioni.length >= 5 && campioni.reduce((t, x) => t + x, 0) >= 500;
      if (campioni.length < CAMPIONE && !lenti) return false;
      const mediana = campioni.slice().sort((a, b) => a - b)[campioni.length >> 1];
      campioni = [];
      if (mediana <= LENTO_MS) return false;
      if (!primaMisura) primaMisura = mediana;
      if (r.livello < ultimo) { r.livello += 1; salta = 4; return true; }
      // resa minima e ancora a scatti: pesano i corpi 3D, si torna alle figure piatte. Un telefono fermo a 30 al secondo (risparmio energetico) li tiene
      if (!r.piatte && mediana > PESANTE_MS) { r.piatte = true; salta = 4; return true; }
      r.fermo = true;
      if (inizio < ultimo && mediana > primaMisura * 0.85) { r.livello = inizio; r.piatte = false; return true; }
      return false;
    };
    return r;
  }

  /* casella scelta da un tocco. punto e centri in px; lato = px di una casella; candidati = caselle utili (pedine, movimento,
     bersagli). Con caselle comode vale quella toccata; con caselle strette vince il centro utile più vicino, e i bersagli
     hanno un piccolo vantaggio. Mai verso la casella già selezionata: lì il secondo tocco agisce. */
  function scegliTocco(punto, lato, candidati = [], toccata = null) {
    if (!(lato > 0) || lato >= DITO_PX) return toccata;
    const spinta = Math.min(6, (DITO_PX - lato) / 2);
    let scelta = null;
    let meglio = Infinity;
    for (const c of candidati) {
      const d = Math.hypot(c.px - punto.x, c.py - punto.y);
      const dentro = toccata && toccata.x === c.x && toccata.y === c.y;
      if (c.selezionata && !dentro) continue;
      if (!dentro && d > Math.max(AGGANCIO_PX, lato / 2)) continue;
      const punti = d - (c.bersaglio && !c.selezionata ? spinta : 0);
      if (punti < meglio) { meglio = punti; scelta = c; }
    }
    return scelta ? { x: scelta.x, y: scelta.y } : toccata;
  }

  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  /* tono di una lastra di pietra (0,88..1,12): stabile per mappa e casella, così il pavimento non «sfarfalla» */
  function tonoCella(seed, x, y) {
    return 0.88 + ((hashStr(String(seed) + ':' + x + ',' + y) % 1000) / 1000) * 0.24;
  }

  function canvas2d(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  // lati dei muri: blocchi neutri in carbone e grafite
  function texturaMuro(THREE, px) {
    const c = canvas2d(px, px);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0e0e10';
    ctx.fillRect(0, 0, px, px);
    const hF = Math.round(px / 2);
    ctx.fillStyle = '#232327';
    ctx.fillRect(2, 2, px - 4, hF - 4);
    ctx.fillStyle = '#19191b';
    ctx.fillRect(2, hF + 2, px - 4, hF - 4);
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fillRect(2, 2, px - 4, Math.max(2, Math.round(px * 0.04)));
    return new THREE.CanvasTexture(c);
  }

  // ombra finta sotto le pedine: un disco sfumato, costa quasi niente
  function texturaOmbra(THREE) {
    const c = canvas2d(64, 64);
    const ctx = c.getContext('2d');
    const gr = ctx.createRadialGradient(32, 32, 4, 32, 32, 31);
    gr.addColorStop(0, 'rgba(0,0,0,0.78)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  function detectMobile(opts) {
    if (opts && typeof opts.isMobile === 'boolean') return opts.isMobile;
    if (typeof navigator === 'undefined') return false;
    return /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent || '');
  }

  function createHeadlessController() {
    let vista = 'iso';
    let renderPending = false;
    return {
      caricaMappa() { renderPending = true; },
      aggiornaPedine() { renderPending = true; },
      aggiornaFog() { renderPending = true; },
      evidenziaCelle() { renderPending = true; },
      posizioneSchermo() { return null; },
      gesto() { return 0; },
      strada() {},
      corpoSchermo() { return null; },
      cellaSchermo() { return null; },
      evidenziaPedina() { renderPending = true; return false; },
      toggleVista() {
        vista = vista === 'iso' ? 'topdown' : 'iso';
        renderPending = true;
        return vista;
      },
      getVista() { return vista; },
      animaDado3D(valore, opts = {}) {
        renderPending = true;
        return Promise.resolve({
          valore,
          crit: Boolean(opts && opts.crit),
          fumble: Boolean(opts && opts.fumble)
        });
      },
      requestRender() { renderPending = true; return renderPending; },
      dispose() { renderPending = false; }
    };
  }

  /* Spostamento della vista su un asse: se la mappa (metà larghezza metaMappa) entra nella vista (metà metaVista) resta
     centrata, altrimenti ci si sposta solo finché il bordo della mappa tocca il bordo dello schermo. */
  function limitaPan(pan, metaMappa, metaVista) {
    const max = Math.max(0, metaMappa - metaVista);
    return max === 0 ? 0 : Math.max(-max, Math.min(max, pan));
  }

  /* coordinate normalizzate della camera (-1..1, z dentro -1..1) → pixel dello schermo nel riquadro del tabellone */
  function proiettaSuSchermo(ndc, rect) {
    if (!ndc || !rect || !rect.width || !rect.height) return null;
    if (ndc.z < -1 || ndc.z > 1) return null;
    return {
      x: Math.round(rect.left + ((ndc.x + 1) / 2) * rect.width),
      y: Math.round(rect.top + ((1 - ndc.y) / 2) * rect.height)
    };
  }

  /* ritaglio quadrato del ritratto per il medaglione: lato corto intero, in verticale verso l'alto (il volto) */
  function ritaglioRitratto(w, h) {
    const lato = Math.min(w, h);
    return { sx: Math.round((w - lato) / 2), sy: h > w ? Math.round((h - lato) * 0.2) : 0, sw: lato, sh: lato };
  }

  function createStandeeCanvasTexture(THREE, token, onReady) {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const isPg = token.tipo !== 'mostro';
    ctx.fillStyle = '#111113';
    ctx.beginPath();
    ctx.arc(64, 64, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = isPg ? '#cfe8d8' : '#a3141c';
    ctx.stroke();

    const iniziale = (token.nome || (isPg ? 'P' : 'M')).trim().charAt(0).toUpperCase() || '?';
    ctx.fillStyle = '#e4e0da';
    ctx.font = 'bold 58px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(iniziale, 64, 68);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;

    // ritratto (es. nemici v2): disegnato nel medaglione quando carica; se non carica resta l'iniziale
    if (token.imgUrl && typeof Image !== 'undefined') {
      const img = new Image();
      img.onload = () => {
        const r = ritaglioRitratto(img.naturalWidth || img.width, img.naturalHeight || img.height);
        ctx.save();
        ctx.beginPath();
        ctx.arc(64, 64, 55, 0, Math.PI * 2);
        ctx.clip();
        if (token.sigillo) {
          ctx.fillStyle = '#142328';
          ctx.fillRect(0, 0, 128, 128);
          ctx.drawImage(img, 16, 16, 96, 96);
        } else ctx.drawImage(img, r.sx, r.sy, r.sw, r.sh, 6, 6, 116, 116);
        ctx.restore();
        ctx.beginPath();
        ctx.arc(64, 64, 58, 0, Math.PI * 2);
        ctx.lineWidth = 6;
        ctx.strokeStyle = isPg ? '#cfe8d8' : '#a3141c';
        ctx.stroke();
        tex.needsUpdate = true;
        if (onReady) onReady();
      };
      img.src = token.imgUrl;
    }
    return tex;
  }

  function disposeGroup(group) {
    if (!group) return;
    group.traverse((obj) => {
      if (obj.geometry && typeof obj.geometry.dispose === 'function') obj.geometry.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m) continue;
        if (m.map && typeof m.map.dispose === 'function') m.map.dispose();
        if (typeof m.dispose === 'function') m.dispose();
      }
    });
    while (group.children.length > 0) group.remove(group.children[0]);
  }

  const arredi = () => (typeof module !== 'undefined' && module.exports ? require('./arredi3d.js') : root.SQ_ARREDI3D);

  const pedine3d = () => (typeof module !== 'undefined' && module.exports ? require('./pedine3d.js') : root.SQ_PEDINE3D);

  /* vista inclinata: spostamento della mappa in coordinate dello schermo (orizzontale e verticale), con il suo limite */
  const INCLINA = 0.6143; // seno dell'angolo della camera inclinata: quanto si accorcia la profondità
  function limitaPanIso(panX, panZ, cols, rows, metaW, metaH, margine = 0.6) {
    const meta = (cols + rows) / 2 / Math.SQRT2;
    const u = limitaPan((panX - panZ) / Math.SQRT2, meta + margine, metaW);
    const v = limitaPan((panX + panZ) / Math.SQRT2, meta + margine, metaH / INCLINA);
    return { panX: (u + v) / Math.SQRT2, panZ: (v - u) / Math.SQRT2 };
  }

  function init(containerEl, options = {}) {
    const THREE = root.THREE;
    if (!THREE || !containerEl || typeof document === 'undefined') {
      return createHeadlessController();
    }

    const onCellClick = typeof options.onCellClick === 'function' ? options.onCellClick : () => {};
    const onTokenClick = typeof options.onTokenClick === 'function' ? options.onTokenClick : () => {};
    const isMobile = detectMobile(options);
    const RID = Boolean(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: isMobile ? 'low-power' : 'high-performance'
      });
    } catch (_) {
      return createHeadlessController();
    }

    const width = containerEl.clientWidth || 360;
    const height = containerEl.clientHeight || 320;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    containerEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = null; // trasparente: dietro si vede lo sfondo del contenitore (css .board3d-wrap)
    renderer.setClearColor(0x000000, 0);

    const frustumSize = 11;
    const aspect = width / height;
    const piatta = new THREE.OrthographicCamera(
      (-frustumSize * aspect) / 2,
      (frustumSize * aspect) / 2,
      frustumSize / 2,
      -frustumSize / 2,
      0.1,
      100
    );
    // v4: un filo di prospettiva, così chi è davanti è più grande e muri e casse hanno un volume; le altre viste restano piatte
    const profonda = new THREE.PerspectiveCamera(CAMPO, aspect, 1, 100);
    let camera = piatta;

    const mapGroup = new THREE.Group();
    const highlightGroup = new THREE.Group();
    const tokenGroup = new THREE.Group();
    const lightGroup = new THREE.Group();
    const fxGroup = new THREE.Group();
    scene.add(mapGroup, highlightGroup, tokenGroup, lightGroup, fxGroup);

    const nav = typeof navigator !== 'undefined' ? navigator : {};
    const QUALITA = sceltaQualita({ qualita: options.qualita, mobile: isMobile, core: nav.hardwareConcurrency, memoria: nav.deviceMemory });
    // livello di resa: vale per tutta la visita, così ogni scontro riparte da quello che andava bene nel precedente
    const regola = regolatori[QUALITA] || (regolatori[QUALITA] = creaRegolatore(QUALITA === 'alta' ? 0 : 1));
    const densita = () => Math.min(root.devicePixelRatio || 1, LIVELLI[regola.livello].densita);
    // ?resa=1..4: livello fisso, per provare e confrontare
    const fissa = Number(new URLSearchParams((root.location && root.location.search) || '').get('resa'));
    if (fissa >= 1 && fissa <= LIVELLI.length) { regola.livello = fissa - 1; regola.fermo = true; }
    // con la luce viva le ombre restano anche quando la resa scende: toglierle farebbe rifare tutti gli shader, un blocco di oltre un secondo in pieno scontro
    const conOmbre = () => QUALITA === 'alta' && Boolean(viva || LIVELLI[regola.livello].ombre);
    let viva = null; // la luce viva, vedi preparaViva
    renderer.setPixelRatio(densita());
    // luce più bassa e fredda attorno, calda dove ci sono le torce: il tavolo «si accende» vicino ai personaggi
    scene.add(new THREE.AmbientLight(0xc5c1bb, 0.62));
    scene.add(new THREE.HemisphereLight(0xb5b1ab, 0x2a2a2c, 0.5));
    // ombre degli arredi: fisse, calcolate una volta sola a ogni mappa (niente costo per fotogramma)
    renderer.shadowMap.enabled = conOmbre();
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    const ombraTex = texturaOmbra(THREE);
    const bersaglioTex = texturaBersaglio(THREE);
    // torcia del personaggio di turno: una sola luce che passa di pedina in pedina (numero di luci costante)
    const torcia = new THREE.PointLight(0xb5b1ab, 0, 5.2, 1.4);
    torcia.position.set(0, 1.15, 0);
    scene.add(torcia);
    const dirLight = new THREE.DirectionalLight(0xede9e3, 1.05);
    dirLight.position.set(-7, 12, 5);
    if (QUALITA === 'alta') {
      dirLight.castShadow = true;
      dirLight.shadow.mapSize.set(2048, 2048);
      dirLight.shadow.bias = -0.0012;
      dirLight.shadow.normalBias = 0.02;
      const sc = dirLight.shadow.camera;
      sc.left = -13; sc.right = 13; sc.top = 13; sc.bottom = -13; sc.near = 1; sc.far = 34;
    }
    scene.add(dirLight);

    const state = {
      mappa: null,
      vista: vistaIniziale({ vista: options.vista, larghezza: width, altezza: height }),
      zoom: 1,
      panX: 0,
      panZ: 0,
      tokens: [],
      tokenEntries: new Map(),
      buio: null,
      buioDati: null,
      visibilita: null,
      diceAnim: null,
      chiaveCelle: '',
      onda: null,
      impulsi: [],
      evidenze: [],
      utili: { mov: [], att: [], sel: null },
      ultimoFotogramma: 0,
      centra: null,
      rafId: 0,
      v4: null,
      giro: 0,
      pietra: null,
      morenti: [],
      vie: new Map(), // pedina -> { via, modo, dopo }: la prossima mossa come l'ha fatta il motore
      segni: [],
      scie: [],
      stretta: null,
      sonno: 0,
      ripresa: { gira: 0, alza: 0, stringe: 0, x: 0, z: 0 },
      mappaNuova: true,
      disposed: false
    };

    /* v4: comandi appoggiati sopra la mappa. Chi disegna l'interfaccia dice quanti pixel coprono con
       --mappa-sopra, --mappa-sotto, --mappa-sinistra e --mappa-destra; il campo si centra in quel che resta */
    function leggiMargini(w, h) {
      const css = root.getComputedStyle ? root.getComputedStyle(containerEl) : null;
      const m = (nome, tot) => Math.max(0, Math.min(0.4, ((css && parseFloat(css.getPropertyValue('--mappa-' + nome))) || 0) / tot));
      return { sopra: m('sopra', h), sotto: m('sotto', h), sinistra: m('sinistra', w), destra: m('destra', w) };
    }

    /* luoghi a stanze (js/esplora3d.js): si guardano più dall'alto, così i muri non coprono chi sta dietro */
    const E3 = () => root.SQ_ESPLORA3D;
    const aStanze = () => Boolean(state.v4 && state.luogo && E3() && state.mappa && state.mappa.stanze);
    const inPiu = () => (aStanze() ? E3().INCLINA : 0);
    /* da lontano si guarda dall'alto, per leggere la mappa; avvicinandosi la vista scende e i volumi si vedono di fianco. 0 = lontano, 1 = dentro */
    const vicinanza = () => clamp01((state.zoom / (state.zoomBase || state.zoom) - 1) / 0.9);
    const inclinaPiena = () => S4().INCLINAZIONE + inPiu();
    const inclina = () => inclinaPiena() - vicinanza() * (inPiu() + 0.05);
    const girata = () => state.giro + (state.orbita || 0);
    /* che cosa inquadrare: di solito tutta la mappa, nei luoghi a stanze solo la parte scoperta */
    const telefonoSdraiato = () => (root.innerHeight || 720) < 520;
    const TITOLO = 2; // sul telefono titolo e allarme coprono due file: si deve poter portare la prima fila sotto di loro
    const sottoIlTitolo = (q) => (telefonoSdraiato() ? { ...q, rows: q.rows + TITOLO, z: q.z - TITOLO / 2 } : q);
    /* da dentro una stanza: chi si muove lì non sposta la vista, chi cambia stanza se la porta dietro */
    const mira = (x, z) => {
      if (!state.dentro || state.dentro === 'punto' || !aStanze()) return miraA(x, z);
      const g = worldToGrid(x, z, state.mappa.cols, state.mappa.rows, TILE_SIZE), k = letteraDi(g.x, g.y);
      if (k) state.dentro = k;
      const m = E3().misure(state.mappa, state.dentro);
      return { aX: m.x + m.l / 2 - state.mappa.cols / 2, aZ: m.y + m.h / 2 - state.mappa.rows / 2 - (telefonoSdraiato() ? 0.8 : 0.3) };
    };
    const miraA = (x, z) => ({ aX: x, aZ: aStanze() ? sottoIlTitolo({ z, rows: 0 }).z : z });
    const inquadrato = () => (aStanze() ? sottoIlTitolo(E3().quadro(state.mappa, state.luogo)) : { cols: (state.mappa && state.mappa.cols) || 10, rows: (state.mappa && state.mappa.rows) || 10, x: 0, z: 0 });

    /* i comandi sopra la mappa sono comparsi o spariti: il campo si rimette in quel che resta libero */
    function rileggiMargini() {
      if (state.disposed || !state.v4 || !state.mappa || !containerEl.clientWidth) return;
      const m = leggiMargini(containerEl.clientWidth, containerEl.clientHeight || 320), k = Object.values(m).join();
      if (k === Object.values(state.margini || {}).join()) return;
      if (state.zoomManuale) state.margini = m; else state.zoom = zoomAdatto();
      updateCameraTransform();
      requestRender();
    }

    // Zoom che fa entrare tutta la mappa nel riquadro (anche in verticale sul telefono)
    function zoomAdatto() {
      if (!state.mappa) return 1;
      const w = containerEl.clientWidth || 360;
      const h = containerEl.clientHeight || 320;
      const asp = w / h;
      const cols = state.mappa.cols || 10;
      const rows = state.mappa.rows || 10;
      if (state.v4) {
        state.margini = leggiMargini(w, h);
        const q = inquadrato();
        let z = S4().zoomAdatto(asp, frustumSize, q.cols, q.rows, state.giro, state.margini, CAMPO, inclinaPiena());
        // un luogo a stanze tutto scoperto non sta su un telefono: le caselle restano grandi quanto un dito e la vista segue chi tocca
        if (aStanze() && telefonoSdraiato()) z = Math.max(z, Math.min(state.luogo.scoperte.length > 1 ? CASELLA_DITO : CASELLA_DITO * 1.2, h * 0.19) * frustumSize / h); // con una stanza sola ci si avvicina: attorno è tutto nero
        state.zoomBase = z;
        state.ingrandita = (h * z) / frustumSize < 62 ? 1.14 : 1; // caselle piccole (telefono): figure un po' più grandi
        return z;
      }
      let larg;
      let alt;
      if (state.vista === 'iso') {
        larg = ((cols + rows) * TILE_SIZE) / Math.SQRT2;
        alt = larg * 0.62 + 1.2;
      } else {
        larg = cols * TILE_SIZE;
        alt = rows * TILE_SIZE;
        // telefono: conta la grandezza delle caselle. Mezza casella di margine ai lati, l'anello di scenario
        // esce dai bordi; se il riquadro è basso si taglia al massimo un terzo di casella sopra e sotto
        if (w < 600) {
          return Math.max(0.3, Math.min(2.2, (frustumSize * asp) / (larg + TILE_SIZE), frustumSize / (alt * 0.92)));
        }
      }
      const margine = 1.08;
      const z = Math.min((frustumSize * asp) / (larg * margine), frustumSize / (alt * margine));
      return Math.max(0.3, Math.min(1.4, z));
    }

    /* segni e nomi: avvicinandosi crescono meno della stanza, se no la coprono. Da dentro si legge solo il nome della stanza in cui si è */
    function misuraSegni() {
      const k = Math.pow(Math.max(1, state.zoom / (state.zoomBase || state.zoom)), -0.72);
      if (k === state.segniK && state.dentro === state.segniDentro && !state.segniNuovi) return;
      state.segniK = k; state.segniDentro = state.dentro; state.segniNuovi = false;
      for (const g of [mapGroup, highlightGroup]) for (const s of g.children) {
        if (!s.isSprite) continue;
        const b = s.userData.base || (s.userData.base = s.scale.clone());
        s.scale.set(b.x * k, b.y * k, 1);
        if (s.userData.stanza) s.visible = !state.dentro || state.dentro === 'punto' || state.dentro === s.userData.stanza;
      }
    }
    function updateCameraTransform() {
      if (state.v4) misuraSegni();
      camera = state.v4 ? profonda : piatta;
      const w = containerEl.clientWidth || 360;
      const h = containerEl.clientHeight || 320;
      const asp = w / h;
      const halfH = (frustumSize / state.zoom) / 2;
      const halfW = halfH * asp;
      if (!state.v4) {
        camera.left = -halfW;
        camera.right = halfW;
        camera.top = halfH;
        camera.bottom = -halfH;
        camera.updateProjectionMatrix();
      }
      if (state.v4) {
        // telecamera unica delle tavole v4: 40 gradi, sempre dallo stesso lato
        const S = S4();
        const a = S.assi(state.giro);
        const { cols, rows, x: qx, z: qz } = inquadrato();
        // conta lo spazio libero dai comandi: anche le caselle di bordo si possono portare fuori da sotto i volti e le mosse
        const mg = state.margini || { sopra: 0, sotto: 0, sinistra: 0, destra: 0 }, liberoW = halfW * (1 - mg.sinistra - mg.destra), liberoH = halfH * (1 - mg.sotto - (telefonoSdraiato() ? 0 : mg.sopra));
        const u = qx * a.dx + qz * a.dz + limitaPan((state.panX - qx) * a.dx + (state.panZ - qz) * a.dz, (state.giro ? rows : cols) / 2 + 0.6, liberoW);
        const v = qx * a.vx + qz * a.vz + limitaPan((state.panX - qx) * a.vx + (state.panZ - qz) * a.vz, (state.giro ? cols : rows) / 2 + 0.6, liberoH / Math.sin(inclina()));
        state.panX = u * a.dx + v * a.vx;
        state.panZ = u * a.dz + v * a.vz;
        // la ripresa si muove appena: gira di un grado o due e si stringe sui colpi, così i volumi si sentono
        const r = state.ripresa, m = state.margini || { sopra: 0, sotto: 0, sinistra: 0, destra: 0 };
        const D = S.distanza(halfH, CAMPO), vicino = Math.max(1, D - 24), k = vicino / D / (1 + r.stringe);
        const su = (m.sotto - m.sopra) * halfH, lato = (m.destra - m.sinistra) * halfW;
        camera.projectionMatrix.makePerspective((lato - halfW) * k, (lato + halfW) * k, (halfH - su) * k, (-halfH - su) * k, vicino, D + 34);
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
        const alza = 0.3; // le figure salgono oltre l'ultima fila: il campo sta un filo più in basso
        const g = girata() + r.gira, su2 = inclina() + r.alza, px = state.panX + r.x, pz = state.panZ + r.z;
        camera.position.set(px + Math.sin(g) * D * Math.cos(su2), alza + D * Math.sin(su2), pz + Math.cos(g) * D * Math.cos(su2));
        camera.lookAt(px, alza, pz);
        return;
      }
      // vista dall'alto (telefono): la mappa non scivola mai fuori, niente metà schermo vuota
      if (state.vista !== 'iso' && state.mappa) {
        const margine = TILE_SIZE * 0.5;
        state.panX = limitaPan(state.panX, ((state.mappa.cols || 10) * TILE_SIZE) / 2 + margine, halfW);
        state.panZ = limitaPan(state.panZ, ((state.mappa.rows || 10) * TILE_SIZE) / 2 + margine, halfH);
      }

      if (state.vista === 'iso' && state.mappa) {
        const p = limitaPanIso(state.panX, state.panZ, state.mappa.cols || 10, state.mappa.rows || 10, halfW, halfH);
        state.panX = p.panX;
        state.panZ = p.panZ;
      }

      if (state.vista === 'iso') {
        camera.position.set(state.panX + 10, 11, state.panZ + 10);
      } else {
        camera.position.set(state.panX, 16, state.panZ + 0.001);
      }
      camera.lookAt(state.panX, 0, state.panZ);
    }

    function billboardTokens() {
      state.tokenEntries.forEach((entry) => {
        if (entry.standee) {
          entry.standee.quaternion.copy(camera.quaternion);
        }
        if (entry.figura) posaFigura(entry);
      });
    }

    /* la miniatura mostra sempre il davanti, girata di poco verso dove va o verso il nemico. Dall'alto si vedrebbe solo
       la testa: lì si sdraia all'indietro sulla base, come una statuina guardata di fronte. */
    const SDRAIATA = 1.12;
    const SCALA_ISO = 1.25;
    const CHIAREZZA = 1.4; // le figure staccano dal pavimento anche nella penombra
    const SCALA_ALTO = 1.12;
    function posaFigura(entry) {
      if (state.v4) { posaFigura4(entry); return; }
      const iso = state.vista === 'iso';
      const f = entry.figura;
      f.rotation.set(iso ? 0 : -SDRAIATA, 0, 0);
      // dall'alto sta sopra a tutto: gru, rami e travi dello scenario non coprono mai chi è in campo
      f.position.set(0, iso ? 0.08 : 2.2, iso ? 0 : 0.4);
      f.scale.setScalar(iso ? SCALA_ISO : SCALA_ALTO);
      entry.standee.position.y = iso ? 0.52 : 3.6;
      f.children.forEach((m) => { m.rotation.y = (iso ? Math.PI / 4 : 0) + entry.verso * (iso ? 0.5 : 0.28); });
      const alto = f.userData.altezza;
      const y = iso ? 0.12 + alto * SCALA_ISO * 0.82 - entry.standee.position.y * 0.82 : 0.56;
      entry.hpBg.position.y = y;
      entry.hpFill.position.y = y;
      if (entry.segno) entry.segno.position.set(iso ? 0 : 0.33, y + (iso ? 0.24 : -0.12), 0.01);
    }

    /* stile v4: la figura sta in piedi sul centro della casella, con la sua ombra stesa a terra verso il basso a sinistra */
    const schiaccia = new THREE.Matrix4();
    function posaFigura4(entry) {
      const S = S4();
      const f = entry.figura;
      const g = state.giro;
      const d = f.userData.dipinta;
      const lat = S.assi(g);
      const sf = entry.sf || 0;
      const posa = entry.posa || { ...G4().FERMA, x: 0, z: 0, dir: entry.verso || 1 };
      const px = lat.dx * sf + posa.x, pz = lat.dz * sf + posa.z; // il cerchio resta sulla casella, è il corpo che si butta
      f.position.set(px, 0.02, pz);
      entry.standee.position.x = px;
      entry.standee.position.z = pz;
      entry.ombra.position.set(px, 0.018, pz);
      if (d) {
        f.rotation.set(0, g, 0);
        const otto = d.otto ? S.latoOtto(entry.rotta || 0, g) : null; // fotografata da 8 lati: si volta davvero, niente specchio
        // una figura dipinta non si specchia di colpo: si stringe come chi ruota su se stesso, a metà giro cambia lato e si riapre
        const verso = d.otto ? d.guarda : entry.versoVisto === undefined ? entry.verso : entry.versoVisto;
        const spalle = !d.otto && Boolean(entry.versoVisto === undefined ? entry.spalle : entry.spalleViste);
        if (f.userData.otto !== otto || f.userData.verso !== verso || f.userData.spalle !== spalle || f.userData.ingrandita !== state.ingrandita) {
          f.userData.otto = otto;
          f.userData.verso = verso;
          f.userData.spalle = spalle;
          f.userData.ingrandita = state.ingrandita;
          const q = S.angoli({ ...d, alto: d.alto * (state.ingrandita || 1) }, verso, spalle);
          const [davanti, dietro, ombra] = f.children;
          const lato = d.otto ? f.userData.immagini[otto] : f.userData[spalle ? 'retro' : 'fronte'];
          davanti.material.map = dietro.material.map = lato.tex;
          ombra.material.map = lato.ombra;
          const uv = davanti.geometry.attributes.uv, uo = ombra.geometry.attributes.uv;
          for (let i = 0; i < uv.count; i++) {
            const u = (i % (FITTA[0] + 1)) / FITTA[0];
            uv.setX(i, q.specchiata ? 1 - u : u);
            uo.setX(i, q.specchiata ? 1 - u : u);
          }
          uv.needsUpdate = uo.needsUpdate = true;
          f.userData.quadro = { x: q.figura[0][0], alto: q.figura[0][1], largo: q.figura[1][0] - q.figura[0][0], basso: q.figura[2][1] };
          dietro.position.z = 0;
          f.userData.altezza = q.altezza;
          davanti.material.userData.lato = davanti.material.userData.lato || { value: 1 };
          davanti.material.userData.lato.value = q.specchiata ? -1 : 1; // il filo di luce resta a destra anche se la figura si gira
        }
        f.children[0].rotation.x = f.children[1].rotation.x = -inPiu(); // vista più dall'alto: la lastra si piega all'indietro e resta intera
        piegaDipinta(f, posa);
        const vela = entry.vela === undefined ? 1 : entry.vela;
        if (f.userData.vela !== vela) { f.userData.vela = vela; [1, 0.4, viva ? 1 : 0.62].forEach((o, i) => { f.children[i].material.opacity = o * vela; }); }
      } else {
        const eroe = f.userData.eroe, corpo = f.userData.corpo;
        f.rotation.set(0, 0, posa.inclina - posa.dir * posa.piega * 0.7);
        f.scale.set(SCALA_ISO, SCALA_ISO * posa.alto, SCALA_ISO);
        f.position.y += posa.y;
        if (eroe) {
          const s = eroe.scala * (state.ingrandita || 1), a = eroe.geo.attributes;
          f.scale.setScalar(s);
          f.rotation.z = posa.inclina; // il busto lo piegano le ossa
          f.children.forEach((m) => { m.rotation.y = entry.rotta || 0; });
          root.SQ_EROE3D.piega(eroe.dati, posa.mosse || [['riposo', 0, 1]], a.position.array, a.normal.array, eroe.ossa);
          a.position.needsUpdate = a.normal.needsUpdate = true;
        } else if (corpo) {
          const K = root.SQ_CORPO3D, s = corpo.scala * (state.ingrandita || 1) * (1 + CRESCE * (entry.cresce || 0)), ro = entry.rotta || 0;
          f.scale.set(s * corpo.largo, s, s * corpo.largo);
          f.rotation.set(0, ro, posa.inclina, 'ZYX');
          f.position.y += 0.5 * s; // il modello ha il centro a metà altezza
          const sk = K.scheletro(posa.corpo || K.riposo(0), corpo.chi);
          K.matrici(sk, corpo.ossa.boneMatrices);
          corpo.ossa.update();
          const vuota = Boolean(posa.corpo && posa.corpo.vuota > 0.5); // l'arma lanciata è in volo: la mano resta vuota
          corpo.pezzi.forEach((m) => { m.visible = !vuota; K.matriceArma(sk, corpo.chi, 'D', 1 / corpo.chi.metri, m.matrix.elements); });
          corpo.manca.forEach((m) => (corpo.sinistra === 'scudo' ? root.SQ_SCUDO3D.matrice(sk, corpo.chi, m.matrix.elements) : K.matriceArma(sk, corpo.chi, 'S', 1 / corpo.chi.metri, m.matrix.elements)));
          if (corpo.corda) tendiCorda(corpo, sk, posa.corpo || {});
        } else f.children.forEach((m) => { m.rotation.y = g + entry.verso * 0.5; });
        if (entry.ombraVera) entry.ombraVera.visible = !entry.token.senzaOmbra;
        if (entry.ombraVera) {
          const a = S.assi(g);
          f.updateMatrix();
          f.children[0].updateMatrix();
          const kx = S.OMBRA.x * a.dx + S.OMBRA.z * a.vx;
          const kz = S.OMBRA.x * a.dz + S.OMBRA.z * a.vz;
          schiaccia.set(1, kx, 0, 0, 0, 0, 0, 0.022, 0, kz, 1, 0, 0, 0, 0, 1);
          entry.ombraVera.matrix.copy(schiaccia).multiply(f.matrix).multiply(f.children[0].matrix);
        }
      }
      const alto = f.userData.altezza * (d ? 1 : f.userData.eroe || f.userData.corpo ? state.ingrandita || 1 : SCALA_ISO);
      entry.standee.position.y = alto * 0.5;
      const y = (alto * 0.5) * Math.cos(inclina()) + 0.13;
      entry.hpBg.position.y = y;
      entry.hpFill.position.y = y;
      if (entry.punta) entry.punta.position.y = y + 0.2;
    }

    /* la lastra dipinta si piega come un corpo; l'ombra a terra è la stessa forma piegata, vista dalla luce */
    const FITTA = [8, 14];
    function piegaDipinta(f, posa) {
      const { x, alto, largo, basso } = f.userData.quadro, O = S4().OMBRA, piega = G4().piegaPunto;
      const p = f.children[0].geometry.attributes.position, o = f.children[2].geometry.attributes.position, nx = FITTA[0] + 1;
      for (let i = 0; i < p.count; i++) {
        const [X, Y0] = piega(x + ((i % nx) / FITTA[0]) * largo, alto + (Math.floor(i / nx) / FITTA[1]) * (basso - alto), alto, largo, posa, posa.dir);
        const Y = Y0 + posa.y, S = X * (posa.largo === undefined ? 1 : posa.largo);
        p.setXYZ(i, S, Y, 0);
        o.setXYZ(i, S + O.x * Y, 0, O.z * Y);
      }
      p.needsUpdate = o.needsUpdate = true;
    }

    /* sagoma dipinta: torna false se il personaggio non ha ancora la sua figura */
    const dipinti = new Map();
    function vestiDipinta(entry, aspetto) {
      const S = S4();
      const piatta = S.dipinta(aspetto, state.v4.figure === 'dipinte');
      const d = state.v4.otto && !entry.senzaOtto ? S.conOtto(piatta) : piatta;
      if (!d) return false;
      const chiave = (d.otto ? 'otto/' : 'dipinta/') + d.file;
      if (entry.chiaveFigura === chiave) return true;
      entry.chiaveFigura = chiave;
      (d.otto ? S.immagine(d.file + '-otto').then(S.tagliaOtto) : Promise.all(['fronte', 'retro'].map((l) => S.immagine(d.file + '-' + l)))).then((img) => {
        if (state.disposed || entry.chiaveFigura !== chiave || !entry.root.parent) return;
        if (!dipinti.has(chiave)) {
          dipinti.set(chiave, img.map((i) => {
            const tex = new THREE.Texture(i);
            tex.anisotropy = 4;
            tex.needsUpdate = true;
            return { tex, ombra: new THREE.CanvasTexture(S.telaOmbra(i)) };
          }));
        }
        const immagini = dipinti.get(chiave), [fronte, retro] = immagini;
        const { tex, ombra } = fronte;
        const geo = new THREE.PlaneGeometry(1, 1, ...FITTA);
        const davanti = new THREE.Mesh(geo, S.vesteFigura(new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.06 }), { giro: state.giro, vivo: 0.85, viva }));
        davanti.userData.chiaro = 1;
        davanti.renderOrder = 6;
        const dietro = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.4, alphaTest: 0.06, depthWrite: false, depthFunc: THREE.GreaterDepth }));
        dietro.renderOrder = 5;
        const terra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, ...FITTA), new THREE.MeshBasicMaterial({ map: ombra, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide }));
        terra.renderOrder = 3;
        if (viva) terra.layers.set(root.SQ_LUCE4.OMBRE);
        const g = new THREE.Group();
        g.add(davanti, dietro, terra);
        Object.assign(g.userData, { dipinta: d, fronte, retro, immagini });
        g.traverse((m) => { m.frustumCulled = false; });
        togliFigura(entry);
        entry.figura = g;
        entry.root.add(g);
        entry.standee.material.visible = false;
        entry.standee.children[0].visible = false;
        requestRender();
      }, () => { if (entry.chiaveFigura === chiave) { entry.chiaveFigura = ''; if (d.otto) { entry.senzaOtto = true; vestiDipinta(entry, aspetto); } else vestiModello(entry, aspetto); } });
      return true;
    }

    function gira(entry, dx, dy) {
      if (dx || dy) entry.guarda = Math.atan2(dx, dy); // le figure in 3D si voltano davvero, in ogni direzione
      const o = S4().orienta(dx, dy, state.giro);
      if (o.verso) entry.verso = o.verso;
      entry.spalle = o.spalle;
    }
    /* da fermo ognuno guarda l'avversario più vicino; chi cammina si volta all'arrivo */
    function guardaAvversario(entry, tok) {
      let meta = null, vicino = Infinity;
      for (const t of state.tokens) {
        if (tok.tipo === 'png' ? t.tipo !== 'pg' : (t.tipo === 'mostro') === (tok.tipo === 'mostro')) continue; // chi è lì per parlare guarda l'eroe più vicino
        if (t.hp <= 0) continue;
        const dist = Math.hypot(t.x - tok.x, t.y - tok.y);
        if (dist < vicino) { vicino = dist; meta = t; }
      }
      entry.poi = null;
      if (!meta || (entry.moto && entry.moto.andatura === 'spinta')) return;
      const fermo = { verso: entry.verso, spalle: false, guarda: entry.guarda };
      gira(fermo, meta.x - tok.x, meta.y - tok.y);
      if (entry.moto) entry.poi = fermo; else Object.assign(entry, fermo);
    }

    function togliFigura(entry) {
      if (entry.ombraVera) { entry.root.remove(entry.ombraVera); entry.ombraVera.traverse((m) => { if (m.material) m.material.dispose(); }); entry.ombraVera = null; }
      if (!entry.figura) return;
      if (entry.figura.userData.dipinta) entry.figura.children.forEach((m) => m.geometry.dispose());
      if (entry.figura.userData.eroe) entry.figura.userData.eroe.geo.dispose();
      if (entry.figura.userData.corpo) { const c = entry.figura.userData.corpo; c.ossa.dispose(); if (c.corda) { c.corda.geo.dispose(); c.corda.dardo.geometry.dispose(); } }
      entry.root.remove(entry.figura);
      entry.figura.children.forEach((m) => m.material.dispose());
      entry.figura = null;
    }

    /* monta la figura 3D appena i modelli del suo gruppo sono pronti; finché mancano resta il ritratto */
    const geometrie = new Map();
    const materiali = new Map();
    const senza3d = new Set(); // personaggi il cui modello non si è caricato
    /* mai 3D e dipinto insieme: se in campo c'è un mostro o un alleato senza modello, restano tutti dipinti */
    const tutti3d = () => { const M = root.SQ_MOSTRI3D; return Boolean(M) && !regola.piatte && state.tokens.every((t) => !t.aspetto || (!t.aspetto.alleato && (t.tipo !== 'mostro' || M.MOSTRI[t.aspetto.nemico]))); };
    const cerchioSopra = (entry, si) => { const r = entry.ring; if (!r || !state.v4) return; r.renderOrder = si ? 5.7 : 4; r.material.depthTest = !si; };
    function vestiPedina(entry, aspetto) {
      // mentre uno scontro lascia il posto al prossimo la pedina può restare un istante senza scheda: tiene l'aspetto che aveva
      aspetto = entry.aspetto = aspetto || entry.aspetto;
      cerchioSopra(entry, false);
      if (state.v4 && state.v4.corpo3d && (!state.v4.seTutti || tutti3d()) && vestiCorpo(entry, aspetto)) return;
      if (state.v4 && state.v4.eroe3d && vestiEroe(entry, aspetto)) return;
      if (state.v4 && state.v4.figure !== 'modelli' && vestiDipinta(entry, aspetto)) return;
      vestiModello(entry, aspetto);
    }
    /* personaggio in 3D animato: torna false se non esiste ancora o non si è caricato (resta la figura dipinta) */
    function vestiEroe(entry, aspetto) {
      const E = root.SQ_EROE3D, d = S4().dipinta(aspetto, false), chi = d && d.file;
      if (!E || !chi || !E.CHI[chi] || senza3d.has(chi)) return false;
      const chiave = 'eroe3d/' + chi;
      if (entry.chiaveFigura === chiave) return true;
      entry.chiaveFigura = chiave;
      E.carica(chi).then((dati) => {
        if (state.disposed || entry.chiaveFigura !== chiave || !entry.root.parent) return;
        if (!materiali.has(chiave)) {
          const tex = new THREE.Texture(dati.immagine);
          tex.anisotropy = 4;
          tex.needsUpdate = true;
          materiali.set(chiave, tex);
        }
        const geo = E.geometria(THREE, dati);
        const mesh = new THREE.Mesh(geo, S4().vesteFigura(new THREE.MeshBasicMaterial({ map: materiali.get(chiave), transparent: true, side: THREE.DoubleSide }), { giro: state.giro, vivo: 0.85, eroe: true }));
        mesh.userData.chiaro = 1;
        mesh.renderOrder = 6;
        const dietro = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x8a8681, transparent: true, opacity: 0.3, depthWrite: false, depthFunc: THREE.GreaterDepth }));
        dietro.renderOrder = 5;
        const g = new THREE.Group();
        g.add(mesh, dietro);
        g.userData.eroe = { dati, geo, ossa: new Float32Array(dati.ossa * 12), scala: (d.alto * 1.07) / dati.alto };
        g.userData.altezza = d.alto * 1.2;
        g.traverse((m) => { m.frustumCulled = false; });
        togliFigura(entry);
        entry.figura = g;
        entry.root.add(g);
        // lo stampino fa scurire ogni punto del pavimento una volta sola, anche dove braccia e corpo si sovrappongono
        const o = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x050403, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp }));
        o.matrixAutoUpdate = false;
        o.renderOrder = 3;
        o.frustumCulled = false;
        entry.ombraVera = o;
        entry.root.add(o);
        entry.standee.material.visible = false;
        entry.standee.children[0].visible = false;
        requestRender();
      }, () => { if (entry.chiaveFigura === chiave) { senza3d.add(chi); entry.chiaveFigura = ''; vestiPedina(entry, aspetto); } });
      return true;
    }
    /* corpo 3D vero (js/corpo3d.js): pelle, sagoma dietro gli ostacoli e ombra usano le stesse ossa; l'arma in mano è un modello a parte */
    function vestiCorpo(entry, aspetto) {
      if (!aspetto) return false;
      const K = root.SQ_CORPO3D, d = S4().dipinta(aspetto, false), noto = K && d && K.CHI[d.file] && d.file, P = root.SQ_PERSONA3D;
      // chi non ha un corpo suo lo riceve dalla scheda: razza, genere, classe e abito (js/persona3d.js)
      const M = root.SQ_MOSTRI3D, mostro = (M && P && state.v4.mostri3d && M.MOSTRI[aspetto.nemico]) || null; // prova: i mostri veri si vedono con ?mostri=vero
      const cosa = mostro ? mostro.cosa : !noto && P && !aspetto.nemico && !aspetto.alleato && root.SQ_RICETTA3D ? P.veste(aspetto, root.SQ_RICETTA3D.ricetta(aspetto), P.seme(entry.token.nome || entry.token.id)) : null;
      const chi = noto || (cosa && P.nome(cosa));
      if (!K || !chi || senza3d.has('corpo/' + chi)) return false;
      const misure = mostro || noto ? null : root.SQ_RICETTA3D.ricetta(aspetto).corpo, alto = mostro ? mostro.alto : noto ? d.alto : misure.alto, largo = (misure && misure.largo) || 1;
      const arma = K.armaDi(aspetto.arma), Z = root.SQ_SCUDO3D, sin = Z && root.SQ_RICETTA3D && !aspetto.disarmato ? (root.SQ_RICETTA3D.ricetta(aspetto) || { mani: {} }).mani.sinistra : null, scudo = sin && sin.id === 'scudo' ? Z.forma(aspetto.classe, aspetto.armatura) : '';
      const T = root.SQ_TENUTA3D, tiene = mostro || !T ? '' : T.tenuta(K.baseDi(arma.id)), conArco = tiene === 'arco';
      const altra = conArco ? null : sin && !scudo && K.armaDi(sin).id === sin.id ? K.armaDi(sin) : null; // la seconda arma si vede solo quando ha il suo modello
      const chiave = ['corpo3d', aspetto.disarmato ? 'mani' : '', chi, alto, largo, arma.id, arma.grado, arma.tempra, scudo, altra ? altra.id + altra.grado + altra.tempra : ''].join('/');
      if (entry.chiaveFigura === chiave) { cerchioSopra(entry, Boolean(mostro && mostro.basso)); return true; }
      entry.chiaveFigura = chiave;
      Promise.all([cosa ? P.carica(cosa) : K.carica(chi), mostro ? null : K.caricaArma(arma.id, arma.grado), scudo && !conArco ? Z.carica(scudo) : altra ? K.caricaArma(altra.id, altra.grado) : null]).then(([dati, ferro, ferro2]) => {
        if (state.disposed || entry.chiaveFigura !== chiave || !entry.root.parent) return;
        const foto = (nome, img, giu) => {
          if (!materiali.has(nome)) { const t = new THREE.Texture(img); t.flipY = giu; t.anisotropy = 4; t.needsUpdate = true; materiali.set(nome, t); }
          return materiali.get(nome);
        };
        const tieni = (nome, fa) => { if (!geometrie.has(nome)) geometrie.set(nome, fa()); return geometrie.get(nome); };
        const geo = tieni('corpo3d/' + chi, () => (cosa ? P.geometria(THREE, dati) : K.geometria(THREE, dati, false))), ossa = K.ossatura(THREE, dati.chi && dati.chi.nomi);
        const vesti = (o) => S4().vesteFigura(new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, ...o.mat }), { giro: state.giro, vivo: 0.9, eroe: true, ossa: o.ossa, viva: o.ossa ? viva : null });
        const scuro = () => new THREE.MeshBasicMaterial({ color: 0x8a8681, transparent: true, opacity: 0.3, depthWrite: false, depthFunc: THREE.GreaterDepth });
        // tante parti si sovrappongono: col minimo il pavimento si scurisce una volta sola
        const nero = () => (viva ? new THREE.MeshBasicMaterial({ color: 0, side: THREE.DoubleSide }) : new THREE.MeshBasicMaterial({ color: 0x3a2a1e, depthWrite: false, side: THREE.DoubleSide, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.MinEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }));
        const corpo = K.pelle(THREE, geo, vesti({ mat: { map: foto('corpo3d/' + chi, dati.immagine, true), alphaTest: cosa ? 0.42 : 0 }, ossa: true }), ossa);
        if (cosa) corpo.material.color.setScalar(1.6); // le stoffe dei personaggi creati sono più scure della pelle dipinta di Borin
        const geoLieve = cosa ? tieni('corpo3dlieve/' + chi, () => P.geometriaLeggera(THREE, geo, dati)) : geo, dietro = K.pelle(THREE, geoLieve, scuro(), ossa), ombra = K.pelle(THREE, geoLieve, nero(), ossa);
        const codaDi = (a) => { let y = 0; for (const n in a.parti) for (let i = 1, q = a.parti[n].pos; i < q.length; i += 3) y = Math.min(y, q[i]); return y; }; // quanto sporge sotto la mano, in metri
        const inMano = (arma, ferro) => {
          const rifatta = K.RIFATTE.has(arma.id), nomiArma = rifatta ? ['arma'] : ['arma', 'grado1', 'grado2', 'grado3'].slice(0, 1 + arma.grado), gArma = tieni('arma3d/' + arma.id + '/' + arma.grado, () => { const q = K.geometriaArma(THREE, ferro, nomiArma.slice(0, 2)); return K.DI_PIATTO[arma.id] ? q.rotateY(K.DI_PIATTO[arma.id]) : q; });
          const pezzi = [new THREE.Mesh(gArma, rifatta ? ((m) => (viva ? viva.vesteFisica(m) : m))(K.materialeArma(THREE, renderer, ferro, arma.tempra, foto, { hdr: Boolean(viva) })) : vesti({ mat: { map: foto('arma3d/' + arma.id, ferro.immagine, false) } }))];
          if (arma.grado > 1 && !rifatta) pezzi.push(new THREE.Mesh(tieni('lumite3d/' + arma.id + '/' + arma.grado, () => K.geometriaArma(THREE, ferro, nomiArma.slice(2))), new THREE.MeshBasicMaterial({ color: K.TEMPRE[arma.tempra] || K.TEMPRE.nuda, transparent: true, side: THREE.DoubleSide })));
          return { pezzi, ombra: new THREE.Mesh(gArma, nero()) };
        };
        const { pezzi, ombra: ombraArma } = mostro || conArco || aspetto.disarmato ? { pezzi: [], ombra: null } : inMano(arma, ferro);
        // la sinistra: lo scudo legato all'avambraccio, o la seconda arma leggera
        let manca = null, corda = null;
        if (conArco) { // l'arco sta nella sinistra; ogni pedina ha la sua corda, che segue la destra, e una freccia
          manca = inMano(arma, ferro);
          const gA = manca.pezzi[0].geometry.clone(), [fp, fc] = T.freccia(), gF = new THREE.BufferGeometry();
          for (const m of [...manca.pezzi.slice(0, 1), manca.ombra]) m.geometry = gA;
          gF.setAttribute('position', new THREE.BufferAttribute(fp, 3)); gF.setAttribute('color', new THREE.BufferAttribute(fc, 3)); gF.computeVertexNormals();
          const punti = T.corda(gA.attributes.position.array, arma.id), dardo = new THREE.Mesh(gF, vesti({ mat: { vertexColors: true } }));
          dardo.visible = false; dardo.matrixAutoUpdate = false; dardo.renderOrder = 6;
          corda = { geo: gA, ferma: gA.attributes.position.array.slice(), punti, dardo, prima: 0 };
        } else if (scudo) {
          const gS = tieni('scudo3d/' + scudo, () => { const d = Z.geometria(scudo), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(d.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(d.nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(d.uv, 2)); g.setIndex(new THREE.BufferAttribute(d.ind, 1)); return g; });
          manca = { pezzi: [new THREE.Mesh(gS, vesti({ mat: { map: foto('scudo3d/' + scudo, ferro2.immagine, false) } }))], ombra: new THREE.Mesh(gS, nero()) };
        } else if (altra) manca = inMano(altra, ferro2);
        const roba = manca ? [...manca.pezzi, manca.ombra] : [], ombre = [ombraArma, manca && manca.ombra].filter(Boolean);
        const steso = Boolean(mostro && mostro.basso); // chi è largo e basso coprirebbe il suo cerchio: glielo si disegna sopra, ma sempre dietro agli altri
        corpo.renderOrder = steso ? 5.4 : 6; dietro.renderOrder = 5;
        cerchioSopra(entry, steso);
        const g = new THREE.Group();
        g.add(corpo, dietro, ...pezzi, ...(manca ? manca.pezzi : []), ...(corda ? [corda.dardo] : []));
        g.userData.corpo = { chi: { ...(cosa ? dati.chi : K.CHI[chi]), presa2: ferro && !conArco ? ferro.presa2 : null, scorre: tiene === 'asta' ? T.scorre(-codaDi(ferro), dati.chi ? dati.chi.metri : K.CHI[chi].metri) : 0 }, mostro, corda, tenuta: tiene, ossa, pezzi: ombraArma ? [...pezzi, ombraArma] : [], manca: roba, sinistra: manca ? (conArco ? 'arco' : scudo ? 'scudo' : 'lama') : null, scala: alto * 1.07, largo, memoria: {}, mossa: root.SQ_RICETTA3D ? root.SQ_RICETTA3D.famiglia(K.baseDi(arma.id)) : 'calata' };
        g.userData.altezza = alto * 1.2;
        [...pezzi, ...(ombraArma ? [ombraArma] : []), ...roba].forEach((m) => { m.matrixAutoUpdate = false; m.renderOrder = 6; });
        g.traverse((m) => { m.frustumCulled = false; });
        togliFigura(entry);
        entry.figura = g;
        entry.root.add(g);
        const o = new THREE.Group();
        o.add(ombra, ...ombre);
        o.matrixAutoUpdate = false;
        o.children.forEach((m) => { m.renderOrder = 3; m.frustumCulled = false; if (viva) m.layers.set(root.SQ_LUCE4.OMBRE); });
        entry.ombraVera = o;
        entry.root.add(o);
        entry.standee.material.visible = false;
        entry.standee.children[0].visible = false;
        requestRender();
      }).catch(() => { if (entry.chiaveFigura === chiave) { senza3d.add('corpo/' + chi); entry.chiaveFigura = ''; vestiPedina(entry, aspetto); } });
      return true;
    }
    function vestiModello(entry, aspetto) {
      const P = pedine3d();
      const ric = P && P.ricetta(aspetto);
      const chiave = ric ? ric.gruppo + '/' + ric.chiave : '';
      if (entry.chiaveFigura === chiave) return;
      entry.chiaveFigura = chiave;
      if (!ric) return;
      const monta = (kit) => {
        if (state.disposed || entry.chiaveFigura !== chiave || !entry.root.parent) return;
        if (!geometrie.has(chiave)) geometrie.set(chiave, P.geometria(THREE, kit, ric));
        const geo = geometrie.get(chiave);
        if (!geo) return;
        if (!materiali.has(ric.gruppo)) {
          const tex = new THREE.Texture(kit.atlante);
          tex.anisotropy = 2;
          tex.needsUpdate = true;
          materiali.set(ric.gruppo, tex);
        }
        const g = new THREE.Group();
        // la luce è già cotta nell'atlante: nessun calcolo in più per la scheda grafica, e la pedina si legge anche al buio
        const pelle = new THREE.MeshBasicMaterial({ map: materiali.get(ric.gruppo), transparent: true });
        const mesh = new THREE.Mesh(geo, state.v4 ? S4().vesteFigura(pelle, { giro: state.giro, vivo: 0.2, modello: true, viva }) : root.SQ_STILE3D.vestePedina(pelle, state.strato));
        mesh.material.color.setScalar(CHIAREZZA);
        mesh.renderOrder = 6;
        // dietro un arredo resta la sagoma
        const dietro = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
          color: entry.token.tipo === 'mostro' ? 0x8f2a30 : 0x8a8681, transparent: true, opacity: 0.34, depthWrite: false, depthFunc: THREE.GreaterDepth
        }));
        dietro.renderOrder = 5;
        const bordo = new THREE.Mesh(geo, root.SQ_STILE3D.contorno(THREE, state.strato, [1, 1], { pedina: true, spessore: viva ? 0.011 : 0, colore: state.v4 ? (entry.token.tipo === 'mostro' && !viva ? S4().COLORI.rosso : S4().COLORI.nero) : null })); // v4: rosso attorno ai nemici, o si perdono sulla pietra grigia; con la luce viva li stacca la luce e basta un filo scuro
        bordo.renderOrder = 6;
        g.add(mesh, bordo, dietro);
        g.userData.altezza = geo.userData.altezza;
        togliFigura(entry);
        entry.figura = g;
        entry.root.add(g);
        if (state.v4) {
          // ombra vera: la stessa figura schiacciata sul pavimento; scrive in profondità perché non si sommi a se stessa
          const o = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x050403, transparent: true, opacity: 0.45, depthFunc: THREE.LessDepth, side: THREE.DoubleSide }));
          o.matrixAutoUpdate = false;
          o.renderOrder = 3;
          o.frustumCulled = false;
          entry.ombraVera = o;
          entry.root.add(o);
        }
        entry.standee.material.visible = false;
        entry.standee.children[0].visible = false; // la vecchia trasparenza del ritratto
        requestRender();
      };
      const kit = P.pronto(ric.gruppo);
      if (kit) monta(kit);
      else P.carica(ric.gruppo).then(monta, () => {});
    }

    /* ---------- v4: gesti, segni dei poteri, ripresa ---------- */
    const G4 = () => root.SQ_GESTI4;
    /* dove sta davvero la direzione d sullo schermo: da che parte si piega il corpo */
    const versoSchermo = (entry, dx, dz) => {
      const a = S4().assi(state.giro), k = dx * a.dx + dz * a.dz;
      return Math.abs(k) > 0.3 ? k : (entry.verso || 1) * 0.45;
    };
    const rottaVera = (entry) => (entry.guarda === undefined ? (entry.verso || 1) * 0.8 : entry.guarda);
    function rottaDaFermo(entry) {
      const meta = rottaVera(entry), q = Math.atan2(Math.sin(meta - state.giro), Math.cos(meta - state.giro));
      return Math.abs(q) < 2.2 ? state.giro + Math.max(-0.85, Math.min(0.85, q)) : meta;
    }
    /* somma respiro, passi, guardia e gesti in corso in entry.posa; vero se c'è un gesto da finire */
    /* la corda dell'arco segue la destra mentre tira; la freccia va dalla corda all'impugnatura */
    function tendiCorda(corpo, sk, p) {
      const T = root.SQ_TENUTA3D, K = root.SQ_CORPO3D, c = corpo.corda, s = 1 / corpo.chi.metri, M = corpo.manca[0].matrix, tesa = p.tesa || 0, inMano = p.incocca > 0.5;
      const mano = K.matriceArma(sk, corpo.chi, 'D', s, []), H = new THREE.Vector3(mano[12], mano[13], mano[14]), A = new THREE.Vector3().setFromMatrixPosition(M);
      if (tesa > 0 || c.prima > 0) {
        const z = c.punti.length ? c.ferma[c.punti.reduce((a, b) => (b[1] > a[1] ? b : a))[0] + 2] : 0, q = H.clone().applyMatrix4(M.clone().invert());
        T.tendi(c.geo.attributes.position.array, c.ferma, c.punti, [q.x * tesa, q.y * tesa, (q.z - z) * tesa]); c.geo.attributes.position.needsUpdate = true;
      }
      c.prima = tesa; c.dardo.visible = inMano;
      if (inMano) T.matriceFreccia([H.x, H.y, H.z], [A.x, A.y, A.z], s, c.dardo.matrix.elements);
    }
    // un mostro muore a modo suo (js/mostri3d.js), gli altri cadono all'indietro
    const cadeCorpo = (c, ms) => (c.mostro ? root.SQ_MOSTRI3D.caduta(ms, c.chi, c.mostro) : root.SQ_CORPO3D.caduta(ms, c.memoria));
    function atteggia(entry, now) {
      const G = G4();
      // movimento ridotto (impostazione del telefono): ferma, ma completa; senza x e z la figura finiva fuori dal mondo
      if (RID) {
        const dir = entry.verso || 1, steso = entry.token.hp <= 0;
        entry.rotta = rottaDaFermo(entry);
        const corpo = entry.figura && entry.figura.userData.corpo;
        entry.posa = { ...G.FERMA, x: 0, z: 0, dir, ...(corpo ? { corpo: steso ? cadeCorpo(corpo, 1e6) : corpo.mostro ? corpo.mostro.fa.attesa(0, 0, corpo.chi) : root.SQ_CORPO3D.riposo(0) } : steso ? { inclina: -dir * 1.38, y: 0.1 } : {}) };
        return false;
      }
      const p = { ...G.FERMA, x: 0, z: 0, dir: entry.verso || 1 };
      const unisci = (q, dir) => {
        p.alto *= q.alto === undefined ? 1 : q.alto;
        for (const k of ['y', 'inclina', 'passo', 'respiro']) p[k] += q[k] || 0;
        p.piega += (q.piega || 0) * (dir === undefined ? 1 : dir * p.dir);
      };
      const seme = entry.seme === undefined ? (entry.seme = state.semi = (state.semi || 0) + 1) : entry.seme;
      let vivo = false;
      const terra = entry.token.hp <= 0;
      // un corpo 3D cade e si rialza da sé: niente figura inclinata
      const vero = entry.figura && entry.figura.userData.corpo && root.SQ_CORPO3D;
      if (vero) {
        if (terra) {
          if (!entry.cade) entry.cade = { da: entry.vistoVivo ? Math.max(now, entry.colpitoDa || 0) : -1e6, verso: entry.colpoVerso };
          entry.rialza = 0;
        } else {
          if (entry.cade) { entry.rialza = now; entry.cade = null; }
          entry.vistoVivo = true;
        }
        const ms = entry.cade ? now - entry.cade.da : -1, su = entry.rialza ? now - entry.rialza : -1;
        entry.giu = terra ? 1 : 0;
        if (ms >= 0) {
          entry.gesti = [];
          const cv = entry.cade.verso, meta = cv ? Math.atan2(-cv.dx, -cv.dz) : entry.rotta === undefined ? rottaDaFermo(entry) : entry.rotta;
          entry.rotta = entry.rotta === undefined || ms > 700 ? meta : entry.rotta + Math.atan2(Math.sin(meta - entry.rotta), Math.cos(meta - entry.rotta)) * 0.25;
          p.corpo = cadeCorpo(entry.figura.userData.corpo, ms);
          entry.posa = p;
          return vivo || ms < vero.CADUTA.ms + 200;
        }
        if (terra) vivo = true;
        if (entry.rialza) {
          if (su < vero.RIALZA.ms) { { const q = entry.figura.userData.corpo; p.corpo = q.mostro ? root.SQ_MOSTRI3D.rialzata(su, now, seme, q.chi, q.mostro) : vero.rialzata(su, now, seme); } entry.posa = p; return true; }
          entry.rialza = 0;
        }
      }
      entry.giu = entry.giu || 0;
      if (!vero && terra !== entry.giu > 0.999 && (terra || entry.giu > 0)) { // chi è a zero sta steso, chi si rialza si rialza
        entry.giu = Math.max(0, Math.min(1, entry.giu + (terra ? 0.07 : -0.05)));
        vivo = true;
      }
      if (!vero && (terra || entry.giu > 0)) { const g = entry.giu * entry.giu; p.inclina += -p.dir * 1.38 * g; p.y += 0.1 * g; if (terra) { entry.posa = p; return vivo; } }
      if (entry.moto && now >= entry.moto.start) {
        const m = entry.moto, u = clamp01((now - m.start) / m.ms), s = G.andamento(u, m.rampa), corre = Math.min(1, Math.min(u, 1 - u) / m.rampa); // il busto si sporge mentre prende velocità, si raddrizza quando frena
        if (!m.lampo) { const q = G.cammina((m.passi * s) / 2, m.andatura); q.piega *= corre; if (u > 1 - m.rampa && m.andatura !== 'spinta') q.piega -= 0.05 * Math.sin(Math.PI * (1 - u) / m.rampa); unisci(q, m.andatura === 'spinta' ? m.indietro : undefined); }
        else { const via = u < 0.5 ? 1 - u * 2 : u * 2 - 1; entry.vela = via; p.largo = 0.25 + 0.75 * via; p.alto *= 1 + 0.35 * (1 - via); p.y += 0.12 * (1 - via); }
      } else {
        unisci(G.respiro(now, seme));
        if (entry.andatura === 'schivata') { const q = G.guardia(now, seme), a = S4().assi(state.giro); unisci(q); p.x += a.dx * q.lato; p.z += a.dz * q.lato; }
      }
      entry.gesti = (entry.gesti || []).filter((g) => {
        const t = (now - g.inizio) / G.GESTI[g.nome].ms;
        if (t >= 1) return false;
        vivo = true;
        if (t <= 0) return true;
        const q = G.gesto(g.nome, t);
        unisci(q, versoSchermo(entry, g.dx, g.dz));
        p.x += g.dx * q.avanti * g.forza - g.dz * q.lato;
        p.z += g.dz * q.avanti * g.forza + g.dx * q.lato;
        return true;
      });
      // a terra ma vivo: si tiene basso su un ginocchio finché non si rialza
      const basso = (entry.token.condizioni || []).includes('a terra') ? 1 : 0;
      if ((entry.chino || 0) !== basso) { entry.chino = (entry.chino || 0) + Math.sign(basso - (entry.chino || 0)) * 0.08; if (Math.abs(basso - entry.chino) < 0.09) entry.chino = basso; vivo = true; }
      if (entry.chino) { p.alto *= 1 - 0.3 * entry.chino; p.piega += 0.2 * entry.chino; p.inclina -= p.dir * 0.16 * entry.chino; }
      // il duergar che si è fatto grande cresce davvero, un poco per fotogramma
      const grande = (entry.token.condizioni || []).includes('cresciuto') ? 1 : 0;
      if ((entry.cresce || 0) !== grande) { entry.cresce = (entry.cresce || 0) + Math.sign(grande - (entry.cresce || 0)) * 0.05; if (Math.abs(grande - entry.cresce) < 0.06) entry.cresce = grande; vivo = true; }
      if (entry.cresce && !vero) { p.alto *= 1 + CRESCE * entry.cresce; p.largo = (p.largo === undefined ? 1 : p.largo) * (1 + CRESCE * entry.cresce); }
      // chi entra in vista a scontro cominciato esce dal buio, non compare di colpo
      if (entry.vela < 1 && !(entry.moto && entry.moto.lampo)) { entry.vela = Math.min(1, entry.vela + 0.06); vivo = true; }
      // ci si volta: mezzo giro per stringersi, mezzo per riaprirsi
      if (entry.versoVisto === undefined) { entry.versoVisto = entry.verso; entry.spalleViste = Boolean(entry.spalle); }
      if (!entry.volta && (entry.versoVisto !== entry.verso || entry.spalleViste !== Boolean(entry.spalle))) entry.volta = { start: now, girato: false };
      if (entry.volta) {
        const u = (now - entry.volta.start) / VOLTA_MS;
        if (u >= 0.5 && !entry.volta.girato) { entry.volta.girato = true; entry.versoVisto = entry.verso; entry.spalleViste = Boolean(entry.spalle); }
        if (u >= 1) entry.volta = null; else p.largo = (p.largo === undefined ? 1 : p.largo) * Math.max(0.12, Math.abs(Math.cos(Math.PI * clamp01(u))));
        vivo = true;
      }
      const chi = entry.figura && entry.figura.userData;
      if (chi && (chi.eroe || chi.corpo || (chi.dipinta && chi.dipinta.otto))) {
        const m = entry.moto, g = entry.gesti.find((q) => now > q.inizio);
        if (chi.eroe) p.mosse = root.SQ_EROE3D.mosse(now, m ? G.andamento((now - m.start) / m.ms, m.rampa) * m.lungo : null, g && { nome: g.nome, t: (now - g.inizio) / G.GESTI[g.nome].ms });
        if (chi.corpo) {
          const s = chi.corpo.scala * (state.ingrandita || 1) * (1 + CRESCE * (entry.cresce || 0)), fatta = m ? (m.lampo ? 0 : G.andamento(clamp01((now - m.start) / m.ms), m.rampa) * m.lungo) : 0;
          const mossa = g && G.gesto(g.nome, (now - g.inizio) / G.GESTI[g.nome].ms), avanti = g ? mossa.avanti * g.forza : 0;
          p.corpo = (chi.corpo.mostro ? root.SQ_MOSTRI3D : root.SQ_CORPO3D).mossa({ now, mostro: chi.corpo.mostro, chi: chi.corpo.chi, seme, su: inPiu() * 57.3 * 0.55, chino: entry.chino || 0, due: Boolean(chi.corpo.chi.presa2), tenuta: chi.corpo.tenuta, sinistra: chi.corpo.sinistra, gambe: chi.corpo.chi.gambe, arma: chi.corpo.mossa, moto: m && !m.lampo && now >= m.start ? { fatta: fatta / s, lunga: m.lungo / s } : null, gesto: g && { nome: g.nome, ms: now - g.inizio, t: (now - g.inizio) / G.GESTI[g.nome].ms, avanti: avanti / s, lato: g && mossa.lato / s, dMax: (g.nome === 'preso3d' ? 0.25 : 0.4) * g.forza / s } }, chi.corpo.memoria);
          if (g) p.y = 0;
          p.inclina = 0; // si china con le ossa
        }
        // da fermo resta un po' voltato verso chi guarda, così si vede il viso; quando cammina o colpisce va dritto dove deve
        // chi viene colpito o para guarda chi lo attacca, già un attimo prima dell'urto
        const urto = chi.corpo && !m && entry.gesti.find((q) => (q.nome === 'preso3d' || q.nome === 'parata' || q.nome === 'scarto') && now > q.inizio - 260 && (q.dx || q.dz));
        const meta = urto ? Math.atan2(-urto.dx, -urto.dz) : m || g ? rottaVera(entry) : rottaDaFermo(entry);
        if (entry.rotta === undefined) entry.rotta = meta;
        const manca = Math.atan2(Math.sin(meta - entry.rotta), Math.cos(meta - entry.rotta)); // si volta dalla parte più corta
        if (Math.abs(manca) > 0.02) { entry.rotta += manca * 0.22; vivo = true; } else entry.rotta = meta;
      }
      entry.posa = p;
      return vivo;
    }
    const posto = (e) => ({ x: e.moto ? e.targetX : e.root.position.x, z: e.moto ? e.targetZ : e.root.position.z });
    function verso(da, a) {
      const p = posto(da), q = posto(a), l = Math.hypot(q.x - p.x, q.z - p.z) || 1;
      return { dx: (q.x - p.x) / l, dz: (q.z - p.z) / l, lontano: l };
    }
    function avversario(entry) {
      let meglio = null, l = Infinity;
      for (const e of state.tokenEntries.values()) {
        if ((e.token.tipo === 'mostro') === (entry.token.tipo === 'mostro') || e.token.hp <= 0) continue;
        const d = verso(entry, e).lontano;
        if (d < l) { l = d; meglio = e; }
      }
      return meglio;
    }
    function fai(entry, nome, d, quando, forza = 1) {
      entry.gesti = (entry.gesti || []).filter((g) => g.nome !== nome);
      entry.gesti.push({ nome, inizio: quando, dx: d.dx, dz: d.dz, forza });
    }
    /* fa vedere un evento dello scontro (js/ui.js). Torna tra quanti ms arriva il colpo, per sangue e numeri. */
    function mostraGesto(ev) {
      const G = G4();
      if (!state.v4 || !G || !ev || state.disposed) return 0;
      const ora = performance.now();
      const su = state.tokenEntries.get(ev.a);
      if (ev.tipo === 'colpo' || ev.tipo === 'mancato') {
        const chi = ev.da != null && ev.da !== ev.a ? state.tokenEntries.get(ev.da) : null;
        if (!su || RID) return 0;
        let attesa = 0;
        let d = { dx: -(su.verso || 1) * S4().assi(state.giro).dx, dz: -(su.verso || 1) * S4().assi(state.giro).dz };
        if (chi) {
          d = verso(chi, su);
          const C = root.SQ_COLPI4, c4 = C && ev.colpo4;
          const parte = Math.max(0, ...[chi, su].map((e) => (e.moto ? e.moto.start + e.moto.ms - ora : 0))); // prima si arriva, poi si colpisce
          if (c4 && c4.come === 'addosso') attesa = Math.max(0, (chi.arrivo || 0) - ora); // il gesto è già stato fatto: qui il danno arriva
          else {
            const comune = (c4 && C.gesto(c4, ev.crit)) || (ev.stileVfx === 'arcano' ? 'magia' : ev.stileVfx === 'arco' || d.lontano > 2.4 ? 'tiro' : ev.crit ? 'colpaccio' : 'affondo');
            // i corpi 3D hanno gesti loro; in mischia quale colpo sia lo decide l'arma in mano (js/ricetta3d.js)
            const nome = chi.figura && chi.figura.userData.corpo ? { magia: 'magia3d', tiro: 'tiro3d' }[comune] || 'colpo3d' : comune;
            // chi è in diagonale o ha un'arma lunga deve entrare di più, o il colpo cade a vuoto a metà casella
            const vicino = c4 ? c4.come === 'mischia' : d.lontano < 2.4;
            chi.poi = null;
            const volta = () => { gira(chi, d.dx, d.dz); requestRender(); };
            if (parte > 0) setTimeout(() => { if (!state.disposed) volta(); }, parte); else volta();
            fai(chi, nome, d, ora + parte, vicino ? Math.max(0.9, Math.min(1.9, 1 + (d.lontano - 1) * 0.9)) : 1);
            attesa = parte + G.GESTI[nome].colpo * G.GESTI[nome].ms + (c4 ? C.voloMs(c4) : 0); // chi riceve reagisce quando la freccia arriva, non quando parte
          }
        }
        if (ev.tipo === 'colpo') {
          fai(su, su.figura && su.figura.userData.corpo ? 'preso3d' : 'contraccolpo', d, ora + attesa);
          su.colpitoDa = ora + attesa;
          su.colpitoVisto = ora + attesa;
          su.colpoVerso = d; // se muore, cade dalla parte opposta a chi l'ha colpito
          const p = posto(su);
          if (viva) { // il colpo illumina la scena: la magia del suo colore, il ferro con una scintilla
            const e = root.SQ_COLPI4 && root.SQ_COLPI4.ELEMENTI[ev.colpo4 && ev.colpo4.elem], q = Math.hypot(d.dx, d.dz) || 1;
            viva.lampo(p.x - (d.dx / q) * 0.45, 0.8, p.z - (d.dz / q) * 0.45, e ? new THREE.Color(e.medio).toArray().map((x) => Math.pow(x, 2.2)) : [1, 0.62, 0.3], e ? 11 : ev.crit ? 7 : 3, e ? 620 : ev.crit ? 380 : 220, ora + attesa);
          }
          state.stretta = { x: p.x, z: p.z, start: ora + attesa - 120, forza: ev.crit ? 0.15 : 0.05, scossa: ev.crit ? 0.07 : 0.018 };
        } else if (ev.difesa === 'parata') {
          fai(su, 'parata', d, ora + attesa - 170); // l'urto (a 0.24 del gesto) cade insieme al colpo
          const p = posto(su);
          state.stretta = { x: p.x, z: p.z, start: ora + attesa - 100, forza: 0.03, scossa: 0.012 };
        } else fai(su, 'scarto', d, ora + attesa - 150);
        requestRender();
        return attesa;
      }
      if (ev.tipo === 'cura') { if (su && !RID) { fai(su, 'potere', { dx: 0, dz: 0 }, ora); segna(su, 'fiato', false, true); } return 0; }
      if (ev.tipo !== 'gesto' || !su) return 0;
      if (ev.manovra) { // spinta o presa: tutte e due le mani; se resiste, chi la subisce si pianta
        const lui = state.tokenEntries.get(ev.su);
        if (!lui || RID) return 0;
        const d = verso(su, lui);
        gira(su, d.dx, d.dz);
        fai(su, 'spintone', d, ora);
        if (ev.manovra === 'resiste') fai(lui, 'parata', d, ora + 90);
        requestRender();
        return G.GESTI.spintone.colpo * G.GESTI.spintone.ms;
      }
      const v = ev.potere ? G.POTERI[ev.potere] : ev.magia ? { gesto: 'magia', segno: 'cerchio' } : G.mossa(ev.gesto);
      if (!v) return 0;
      const altro = ev.su && ev.su !== ev.a ? state.tokenEntries.get(ev.su) : null;
      const nem = altro || avversario(su);
      const d = nem ? verso(su, nem) : { dx: su.verso || 1, dz: 0 };
      if (v.andatura === 'schivata' || (v.andatura && su.token.turno)) su.andatura = v.andatura;
      if (!RID) fai(su, v.gesto, d, ora);
      let arrivo = 0;
      if (!RID && (ev.colpo4 || ev.zona)) { // la magia parte da qui e cade più tardi: il danno aspetta
        arrivo = G.GESTI[v.gesto].colpo * G.GESTI[v.gesto].ms + (ev.colpo4 ? root.SQ_COLPI4.voloMs(ev.colpo4) : ev.zona.area === 'sfera' || ev.zona.area === 'muro' ? 360 : 0);
        su.arrivo = ora + arrivo + (ev.zona ? 220 : 0);
        gira(su, d.dx, d.dz);
      }
      segna(v.sulBersaglio && altro ? altro : su, v.segno, v.rosso, v.colonna, v.andatura === 'schivata');
      requestRender();
      return arrivo;
    }
    /* segno a terra (e, per i poteri di luce, una colonna che scende): si allarga, gira e svanisce */
    const segniTex = {};
    const segnoTex = (t) => segniTex[t] || (segniTex[t] = new THREE.CanvasTexture(t === 'colonna' ? G4().telaColonna() : G4().telaSegno(t)));
    function segna(entry, tipo, rosso, colonna, resta) {
      const colore = rosso ? S4().COLORI.rossoVivo : 0xfff1d6;
      const pelle = (t) => new THREE.MeshBasicMaterial({ map: segnoTex(t), color: colore, transparent: true, opacity: 0, depthWrite: false, blending: rosso ? THREE.NormalBlending : THREE.AdditiveBlending, side: THREE.DoubleSide });
      const terra = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), pelle(tipo));
      terra.rotation.x = -Math.PI / 2;
      terra.position.y = 0.036;
      terra.renderOrder = 4;
      entry.root.add(terra);
      let luce = null;
      if (colonna) {
        luce = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 3.2), pelle('colonna'));
        luce.rotation.y = state.giro;
        luce.position.y = 1.5;
        luce.renderOrder = 7;
        entry.root.add(luce);
      }
      state.segni.push({ entry, terra, luce, start: performance.now(), ms: 1300, resta });
    }
    function togliSegno(s) {
      for (const m of [s.terra, s.luce]) if (m) { s.entry.root.remove(m); m.geometry.dispose(); m.material.map = null; m.material.dispose(); }
    }
    /* scie dello scatto: copie della sagoma che restano indietro un istante */
    function lasciaScia(entry, now) {
      const f = entry.figura;
      if (!f || !f.userData.dipinta || now - (entry.ultimaScia || 0) < 55) return;
      entry.ultimaScia = now;
      const m = new THREE.Mesh(f.children[0].geometry.clone(), new THREE.MeshBasicMaterial({ map: f.children[0].material.map, transparent: true, opacity: 0.5, alphaTest: 0.03, depthWrite: false, color: 0xb9b2a4 }));
      m.position.copy(entry.root.position).add(f.position);
      m.rotation.y = state.giro;
      m.renderOrder = 5;
      m.frustumCulled = false;
      tokenGroup.add(m);
      state.scie.push({ m, start: now });
    }
    /* segni, scie e ripresa a ogni fotogramma; vero se c'è ancora qualcosa da finire */
    function muoviScena(now) {
      let vivo = false;
      for (const e of state.tokenEntries.values()) if (!RID && ((e.moto && now >= e.moto.start && ['scatto', 'spinta'].includes(e.moto.andatura)) || (e.gesti || []).some((g) => g.nome === 'scarto' && now > g.inizio && now < g.inizio + 260))) lasciaScia(e, now);
      state.scie = state.scie.filter((s) => {
        const t = (now - s.start) / 340;
        if (t >= 1) { tokenGroup.remove(s.m); s.m.geometry.dispose(); s.m.material.map = null; s.m.material.dispose(); return false; }
        s.m.material.opacity = 0.42 * (1 - t);
        vivo = true;
        return true;
      });
      state.segni = state.segni.filter((s) => {
        const t = (now - s.start) / s.ms, tiene = s.resta && s.entry.andatura === 'schivata' && s.entry.root.parent;
        if (t >= 1 && !tiene) { togliSegno(s); return false; }
        const e = easeOut(clamp01(t * 1.6)), via = tiene ? Math.max(0.42, 1 - t) : 1 - clamp01((t - 0.45) / 0.55);
        const k = tiene ? 0.72 : 0.55 + 0.5 * e;
        s.terra.scale.setScalar(RID ? 0.8 : k);
        if (!RID) s.terra.rotation.z = tiene ? now / 2600 : 0.7 * e;
        s.terra.material.opacity = 0.95 * clamp01(t * 6) * via;
        if (s.luce) { s.luce.material.opacity = 0.6 * clamp01(t * 4) * (1 - clamp01((t - 0.3) / 0.6)); s.luce.scale.x = 1.15 - 0.5 * e; }
        if (t < 1) vivo = true;
        return true;
      });
      // ripresa: a riposo oscilla di poco più di un grado, sui colpi si stringe e trema un istante
      const r = state.ripresa;
      r.gira = r.alza = r.stringe = r.x = r.z = 0;
      if (!RID) {
        if (LIVELLI[regola.livello].ombre) { r.gira = 0.024 * Math.sin(now / 5200); r.alza = 0.012 * Math.sin(now / 7300 + 1); }
        const c = state.stretta;
        if (c) {
          const t = (now - c.start) / 720;
          if (t >= 1) state.stretta = null;
          else {
            vivo = true;
            if (t > 0) {
              const k = t < 0.22 ? easeOut(t / 0.22) : 1 - easeOut((t - 0.22) / 0.78), s = c.scossa * Math.max(0, 1 - t * 2.4);
              r.stringe = c.forza * k;
              r.x = (c.x - state.panX) * 0.09 * k + s * Math.sin(now / 11);
              r.z = (c.z - state.panZ) * 0.09 * k + s * Math.cos(now / 13);
            }
          }
        }
        updateCameraTransform();
      }
      return vivo;
    }

    function stepAnimations(now) {
      let active = false;

      // movimento casella per casella lungo il percorso (velocità costante, piccolo passo)
      state.tokenEntries.forEach((entry) => {
        let ox = 0;
        if (entry.moto) {
          const m = entry.moto;
          const t = m.ms > 0 ? (now - m.start) / m.ms : 1;
          const p = m.strada ? G4().sullaStrada(m.strada, m.lampo ? (t < 0.5 ? 0 : m.lungo) : G4().andamento(t, m.rampa) * m.lungo) : puntoLungoPercorso(m.punti, t);
          entry.root.position.x = p.x;
          entry.root.position.z = p.z;
          entry.root.position.y = state.v4 ? 0 : p.y;
          // a ogni curva si guarda dove si va; chi arretra o viene spinto no
          if (m.strada && !m.lampo && t >= 0 && t < 1 && !['disimpegno', 'spinta'].includes(m.andatura)) gira(entry, Math.abs(p.dx) < 0.3 ? 0 : p.dx, Math.abs(p.dz) < 0.3 ? 0 : p.dz);
          if (t >= 1) {
            entry.moto = null;
            entry.vela = 1;
            if (entry.poi) { Object.assign(entry, entry.poi); entry.poi = null; } // arrivato: si volta verso l'avversario
            entry.root.position.y = 0;
            if (entry.token && entry.token.turno && !RID) entry.rimbalzoDa = now;
          } else active = true;
        } else {
          entry.root.position.x = entry.targetX;
          entry.root.position.z = entry.targetZ;
        }
        if (state.v4 && entry.sf !== entry.sfMeta) {
          const d = entry.sfMeta - entry.sf;
          if (RID || Math.abs(d) < 0.01) entry.sf = entry.sfMeta;
          else { entry.sf += d * 0.16; active = true; }
        }
        if (state.v4 && atteggia(entry, now)) active = true;
        // bersaglio colpito: scossa laterale e lampo cremisi sul segnalino
        if (entry.colpitoDa) {
          const t = (now - entry.colpitoDa) / SCOSSA_MS;
          const s = t < 0 ? { dx: 0, lampo: 0 } : scossaColpo(t, RID);
          ox = state.v4 ? 0 : s.dx; // in v4 il corpo ha già il suo contraccolpo
          const pelle = entry.figura ? entry.figura.children[0].material : entry.standee.material;
          const chiaro = entry.figura ? entry.figura.children[0].userData.chiaro || CHIAREZZA : 1;
          pelle.color.setRGB(chiaro, chiaro * (1 - 0.5 * s.lampo), chiaro * (1 - 0.5 * s.lampo));
          if (t >= 1) { entry.colpitoDa = 0; pelle.color.setRGB(chiaro, chiaro, chiaro); } else active = true;
        }
        if (ox) entry.root.position.x += ox;
        // pedina attiva: piccolo rimbalzo all'arrivo
        if (entry.rimbalzoDa) {
          const t = (now - entry.rimbalzoDa) / RIMBALZO_MS;
          entry.root.position.y = state.v4 ? 0 : rimbalzo(t);
          if (t >= 1) { entry.rimbalzoDa = 0; entry.root.position.y = 0; } else active = true;
        }
      });

      if (state.v4 && muoviScena(now)) active = true;

      // chi muore: un colpo, poi cade di fianco e svanisce
      state.morenti = state.morenti.filter((m) => {
        const t = Math.max(0, now - Math.max(m.start, m.entry.celato ? 0 : m.entry.colpitoDa || 0)) / MORTE_MS; // non muore prima che l'arma arrivi
        const cv = m.entry.colpoVerso, ds = state.v4 && cv ? S4().assi(state.giro) : null, lato = ds && cv.dx * ds.dx + cv.dz * ds.dz > 0 ? -1 : 1;
        if (t >= 1) { buttaPedina(m.entry); return false; }
        const via = m.entry.celato;
        const cade = via ? 0 : Math.min(1, Math.max(0, (t - 0.14) / 0.36));
        const resta = via ? Math.max(0, 1 - t * 2.6) : 1 - Math.min(1, Math.max(0, (t - 0.55) / 0.45));
        const f = m.entry.figura, vero = f && f.userData.corpo && root.SQ_CORPO3D;
        if (vero) { // il corpo 3D cade da sé; se era già a terra resta dov'è
          const e = m.entry;
          if (!via && !RID) {
            if (!e.cade) e.cade = { da: Math.max(m.start, e.colpitoDa || 0), verso: e.colpoVerso };
            if (now >= e.cade.da) { if (e.cade.verso) e.rotta = Math.atan2(-e.cade.verso.dx, -e.cade.verso.dz); e.posa = { ...e.posa, x: 0, z: 0, y: 0, inclina: 0, corpo: cadeCorpo(f.userData.corpo, now - e.cade.da) }; posaFigura4(e); }
          }
        } else if (f && !RID && m.asse) f.quaternion.setFromAxisAngle(m.asse, lato * 1.4 * cade * cade).multiply(m.da); // cade di fianco, attorno ai piedi
        m.entry.root.traverse((o) => { if (o.material && o.material.opacity !== undefined) {
          if (o.userData.pieno === undefined) { o.userData.pieno = o.material.opacity; o.material.transparent = true; }
          o.material.opacity = o.userData.pieno * resta;
        } });
        if (f && t > 0 && t < 0.14 && !via) { const c = 0.5 * (1 - t / 0.14); f.children[0].material.color.copy(m.tinta); f.children[0].material.color.g *= 1 - c; f.children[0].material.color.b *= 1 - c; }
        else if (f) f.children[0].material.color.copy(m.tinta).multiplyScalar(1 - 0.45 * cade);
        active = true;
        return true;
      });

      // celle raggiungibili: compaiono a onda dal personaggio
      if (state.svelo) {
        const t = clamp01((now - state.svelo.start) / 900);
        state.svelo.velo.material.opacity = (1 - t) * (1 - t);
        if (t < 1) active = true; else { state.svelo.velo.visible = false; state.svelo = null; }
      }
      if (state.onda) {
        let fatte = true;
        for (const c of state.onda.celle) {
          const t = (now - state.onda.start - c.ritardo) / ENTRATA_MS;
          const e = entrataCella(t);
          c.mesh.material.opacity = opacitaCella(c.mesh.material.map) * e.opacita;
          c.mesh.scale.set(e.scala, e.scala, 1);
          if (t < 1) fatte = false;
        }
        if (fatte) state.onda = null; else active = true;
      }

      // cella toccata: pulsazione breve d'ottone (con "riduci movimento" solo il colore che sfuma)
      if (state.impulsi.length) {
        state.impulsi = state.impulsi.filter((imp) => {
          const t = (now - imp.start) / PULSA_MS;
          if (t >= 1) {
            fxGroup.remove(imp.mesh);
            imp.mesh.geometry.dispose();
            imp.mesh.material.dispose();
            return false;
          }
          imp.mesh.material.opacity = 0.6 * (1 - easeOut(t));
          if (!RID) { const k = pulsazione(t); imp.mesh.scale.set(k, k, 1); }
          return true;
        });
        if (state.impulsi.length) active = true;
      }

      // pedina evidenziata: anello d'ottone pulsante (con "riduci movimento" solo la dissolvenza)
      if (state.evidenze.length) {
        state.evidenze = state.evidenze.filter((ev) => {
          const t = (now - ev.start) / ev.ms;
          if (t >= 1 || state.disposed) {
            if (ev.mesh.parent) ev.mesh.parent.remove(ev.mesh);
            ev.mesh.geometry.dispose();
            ev.mesh.material.dispose();
            return false;
          }
          const a = anelloEvidenza(t);
          ev.mesh.material.opacity = a.opacita;
          if (!RID) ev.mesh.scale.set(a.scala, a.scala, 1);
          return true;
        });
        if (state.evidenze.length) active = true;
      }
      // tabellone che si centra sulla pedina evidenziata
      if (state.centra) {
        const c = state.centra;
        const e = c.ms > 0 ? easeOut((now - c.start) / c.ms) : 1;
        state.panX = c.daX + (c.aX - c.daX) * e;
        state.panZ = c.daZ + (c.aZ - c.daZ) * e;
        if (c.aZoom) state.zoom = c.daZoom + (c.aZoom - c.daZoom) * e;
        if (c.aGiro !== undefined) state.orbita = c.daGiro + (c.aGiro - c.daGiro) * e;
        updateCameraTransform();
        if (e >= 1) state.centra = null; else active = true;
      }

      // 3D d20 roll animation
      if (state.diceAnim) {
        const d = state.diceAnim;
        const t = Math.min(1, (now - d.start) / d.duration);
        const ease = 1 - Math.pow(1 - t, 3);
        d.mesh.position.x = d.fromX * (1 - ease);
        d.mesh.position.z = d.fromZ * (1 - ease);
        d.mesh.position.y = 0.55 + Math.abs(Math.sin(t * Math.PI * 3)) * (1 - t) * 2.2;
        d.mesh.rotation.x = d.rotX * (1 - ease);
        d.mesh.rotation.y = d.rotY * (1 - ease);
        d.mesh.rotation.z = d.rotZ * (1 - ease);
        if (t < 1) {
          active = true;
        } else {
          const resolve = d.resolve;
          const payload = d.payload;
          setTimeout(() => {
            if (!state.disposed && d.mesh.parent) {
              fxGroup.remove(d.mesh);
              d.mesh.geometry.dispose();
              d.mesh.material.dispose();
              requestRender();
            }
          }, 550);
          state.diceAnim = null;
          resolve(payload);
        }
      }

      return active;
    }

    // ?fotogrammi: conta i fotogrammi al secondo e disegna di continuo (js/contatore4.js)
    const contatore = root.SQ_CONTATORE4 && root.SQ_CONTATORE4.attivo(root.location && root.location.search) ? root.SQ_CONTATORE4.crea(containerEl) : null;
    function renderLoop(now) {
      state.rafId = 0;
      if (state.disposed) return;
      const keepGoing = stepAnimations(now || performance.now()) || Boolean(contatore) || Boolean(viva && viva.lampeggia(now || performance.now()));
      billboardTokens();
      const ora = now || performance.now();
      if (!RID) tempoLiquido.value = (ora / 1000) % 3600;
      if (state.ultimoFotogramma && !attesa.manca.size && regola.misura(ora - state.ultimoFotogramma)) applicaLivello();
      if (viva) {
        viva.assi = S4().assi(state.giro);
        viva.muovi(ora, figureViva(), camera);
        viva.disegna(camera, (state.mappa && state.mappa.cols) || 10, (state.mappa && state.mappa.rows) || 10);
      } else renderer.render(scene, camera);
      if (lente.cella) disegnaLente();
      if (contatore) contatore.segna(ora, `resa ${regola.livello + 1} di ${LIVELLI.length}, ${dom.width}×${dom.height}${viva ? ', luce viva' : ''}${viva && viva.foto ? ', foto' : ''}`);
      if (keepGoing) {
        state.ultimoFotogramma = ora;
        state.rafId = root.requestAnimationFrame(renderLoop);
      } else {
        // fermo: il prossimo intervallo sarebbe una pausa, non un fotogramma lento
        state.ultimoFotogramma = 0;
        regola.nuovaSerie();
        // v4: a riposo le figure respirano, con pochi fotogrammi al secondo; sui telefoni lenti restano ferme
        const ogni = state.v4 && !RID && state.tokenEntries.size ? (viva ? viva.gradino.riposo : RESPIRO_MS[regola.livello]) : 0;
        root.clearTimeout(state.sonno);
        if (ogni) state.sonno = root.setTimeout(requestRender, ogni);
      }
    }

    /* porta la scena al livello di resa scelto dal regolatore */
    function applicaLivello() {
      const l = LIVELLI[regola.livello];
      if (state.v4 && state.v4.seTutti) for (const e of state.tokenEntries.values()) if (e.token && e.token.aspetto) vestiPedina(e, e.token.aspetto);
      if (viva) viva.livello(regola.livello);
      if (state.contorno) state.contorno.visible = l.contorno;
      renderer.setPixelRatio(densita());
      for (const e of state.tokenEntries.values()) if (e.lume) e.lume.visible = l.lumi && !viva;
      lightGroup.children.forEach((luce, i) => { luce.visible = i < l.luci && !viva; });
      if (renderer.shadowMap.enabled !== conOmbre()) {
        renderer.shadowMap.enabled = conOmbre();
        renderer.shadowMap.needsUpdate = true;
        dirLight.castShadow = conOmbre();
        mapGroup.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => { m.needsUpdate = true; }); });
      }
    }

    function requestRender() {
      if (state.disposed || state.rafId) return false;
      state.rafId = root.requestAnimationFrame(renderLoop);
      return true;
    }

    /* stile delle tavole v4 (prova): vale solo con ?ui=aaa e sugli strati di js/scena4.js */
    const S4 = () => root.SQ_SCENA4;
    /* «luce viva» (js/luce4.js): spenta con ?luce=spenta; null = tutto come prima */
    function preparaViva(stratoIdx) {
      const L = root.SQ_LUCE4, si = Boolean(state.v4 && L && L.attiva(root.location && root.location.search, stratoIdx));
      if (si === Boolean(viva)) return;
      scartaPedine(); // le figure cambiano materiale
      if (viva) { viva.butta(); viva = null; renderer.setRenderTarget(null); } else { viva = L.crea(THREE, renderer, scene, { fermo: RID, sole: S4().LUCE }); viva.livello(regola.livello); }
    }
    /* materiali fotografici (js/materiali4.js): finché non arrivano, o se mancano, restano quelli calcolati */
    function preparaMateriali(stratoIdx) {
      const M = root.SQ_MATERIALI4, v = viva;
      if (!M || !renderer.capabilities.isWebGL2 || !M.attivi(root.location && root.location.search) || v.fotoDi === stratoIdx) return;
      v.fotoDi = stratoIdx;
      v.senzaFoto = false;
      v.materiali(null);
      const altro = scansioni(stratoIdx) && root.SQ_MEGASCANS.suoli(root.location.search, stratoIdx);
      (altro ? M.carica(THREE, stratoIdx, altro).catch(() => M.carica(THREE, stratoIdx)) : M.carica(THREE, stratoIdx)).then((m) => {
        if (state.disposed || viva !== v || v.fotoDi !== stratoIdx) { m.butta(); return; }
        v.materiali(m);
        arrivato('foto');
      }).catch(() => { if (viva === v && v.fotoDi === stratoIdx) { v.senzaFoto = true; arrivato('foto'); } });
    }
    /* con la luce viva la scena si costruisce una volta sola, quando c'è tutto: ogni passaggio intermedio si vedrebbe cambiare
       e costerebbe al telefono altri shader da preparare. Intanto la tela resta trasparente sopra lo sfondo dello strato */
    const attesa = { manca: new Set(), timer: 0 };
    function mettiInAttesa(cosa) {
      root.clearTimeout(attesa.timer);
      attesa.manca = new Set(cosa);
      dom.style.transition = RID ? '' : 'opacity .4s ease-out';
      dom.style.opacity = attesa.manca.size ? '0' : '1';
      if (attesa.manca.size) attesa.timer = root.setTimeout(() => { attesa.manca.clear(); arrivato(''); }, ATTESA_MS);
    }
    function arrivato(cosa) {
      const aspettava = attesa.manca.delete(cosa) || !cosa;
      if (state.disposed || attesa.manca.size || !state.mappa) return;
      root.clearTimeout(attesa.timer);
      costruisciMappa(state.mappa, state.strato, kitPronto(state.strato));
      if (state.visibilita) aggiornaFog(state.visibilita);
      if (aspettava) dom.style.opacity = '1';
      requestRender();
    }
    /* il liquido attorno al campo e quel che cresce o giace a terra */
    function vestiLuogo(luogo, stratoIdx, mappa) {
      const { cols, rows } = mappa, sp = luogo.forma.specchio;
      if (luogo.acqua) {
        const acqua = new THREE.Mesh(root.SQ_TERRA4.geometriaSpecchio(THREE, null, 0, luogo.acqua), S4().vesteLiquido(THREE, S4().liquido(sp.tipo), { tempo: tempoLiquido, buio: state.buio, cols, rows, giro: state.giro, sfuma: true, viva, quota: sp.quota }));
        acqua.renderOrder = -1;
        mapGroup.add(acqua);
      }
      const d = root.SQ_LUOGHI4.semina(stratoIdx, mappa, state.giro, QUALITA === 'alta' ? 1 : 0.5), g = new THREE.BufferGeometry();
      for (const [nome, dati, n] of [['position', d.pos, 3], ['normal', d.nor, 3], ['color', d.col, 3], ['lume', d.lume, 1], ['materia', d.materia, 1]]) g.setAttribute(nome, new THREE.BufferAttribute(dati, n));
      g.setIndex(new THREE.BufferAttribute(d.ind, 1));
      const mesh = new THREE.Mesh(g, S4().vesteScena(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true }), { buio: state.buio, cols, rows, pietra: state.pietra, giro: state.giro, viva }));
      mesh.castShadow = mesh.receiveShadow = QUALITA === 'alta';
      mapGroup.add(mesh);
    }
    /* gli arredi fuori dal campo seguono il terreno; quelli che finirebbero sott'acqua o nel vuoto si tolgono */
    function posaSulTerreno(posti, stratoIdx, mappa) {
      const F = root.SQ_LUOGHI4.forma(stratoIdx, mappa, state.giro);
      for (let i = posti.length - 1; i >= 0; i--) {
        const p = posti[i];
        if (F.distanza(p.x, p.z) < 0.05) continue;
        const h = F.quota(p.x, p.z);
        if (p.uso === 'bordo' && F.specchio && h < F.specchio.quota - 0.15) posti.splice(i, 1);
        else p.y = Math.max(h, -0.9) / 0.8; // 0.8: gli arredi v4 sono schiacciati, vedi sotto
      }
    }
    function figureViva() {
      const out = [];
      for (const e of state.tokenEntries.values()) {
        const p = e.root.position, f = e.figura ? e.figura.position : { x: 0, z: 0 };
        out.push({ x: p.x + f.x, z: p.z + f.z, alto: Math.max(0.5, ((e.figura && e.figura.userData.altezza) || 1) * 0.92) });
      }
      return out;
    }
    /* arredi scansionati (js/megascans.js): solo se richiesti e con la luce viva */
    const scansioni = (s) => Boolean(viva && root.SQ_MEGASCANS && root.SQ_MEGASCANS.attivo(root.location && root.location.search, s));
    const leggere = () => QUALITA !== 'alta' || isMobile;
    const kitPronto = (s) => (scansioni(s) ? root.SQ_MEGASCANS.pronto(s, leggere()) : arredi() && arredi().pronto(s, veste()));
    const kitCarica = (s) => (scansioni(s) ? root.SQ_MEGASCANS.carica(s, leggere()) : arredi().carica(s, veste()));
    /* le scansioni hanno un atlante loro: una mesh in più accanto a quella degli arredi di sempre */
    function meshScansioni(kit, posti, cols, rows) {
      const tex = new THREE.Texture(kit.atlante);
      tex.anisotropy = 4;
      tex.needsUpdate = true;
      const mat = S4().vesteScena(new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide, transparent: true, alphaTest: 0.45 }), { buio: state.buio, cols, rows, pietra: state.pietra, giro: state.giro, viva, mega: kit.trama || (kit.trama = root.SQ_MEGASCANS.trama(THREE, kit.rilievo)) });
      const mesh = new THREE.Mesh(arredi().fondi(THREE, kit.modelli, posti), mat);
      viva.materie(mesh.geometry, kit.atlante, false);
      mesh.castShadow = mesh.receiveShadow = QUALITA === 'alta';
      mesh.frustumCulled = false;
      mesh.scale.y = 0.8;
      return mesh;
    }
    const veste = () => (state.v4 ? S4().veste(state.stratoV4, Boolean(viva)) : ''); // strato non ancora disegnato: arredi ricchi se ci sono, o quelli di sempre vestiti di pietra
    /* verso chi guarda; dall'alto le figure sono già sdraiate e svaniscono soltanto */
    function asseCaduta() {
      if (state.v4) { const a = S4().assi(state.giro); return new THREE.Vector3(a.vx, 0, a.vz); }
      return state.vista === 'iso' ? new THREE.Vector3(Math.SQRT1_2, 0, Math.SQRT1_2) : null;
    }
    const MORTE_MS = RID ? 700 : 1700;
    function buttaPedina(e) {
      if (e.ombra) e.ombra.material.map = null; // la texture dell'ombra è condivisa: non va buttata
      togliFigura(e); // geometria e atlante sono condivisi: restano per le altre pedine
      disposeGroup(e.root);
      tokenGroup.remove(e.root);
    }
    function scartaPedine() {
      for (const [id, e] of state.tokenEntries) {
        if (torcia.parent === e.root) { scene.add(torcia); torcia.position.set(0, 1.15, 0); }
        buttaPedina(e);
        state.tokenEntries.delete(id);
      }
    }
    /* telefono girato: il campo si guarda dall'altro lato, quindi luci, arredi e figure si rifanno */
    function rigiraV4() {
      if (!state.v4 || !state.mappa) return;
      const g = S4().giro(root.innerWidth, root.innerHeight, state.mappa.cols || 10, state.mappa.rows || 10);
      if (g === state.giro) return;
      scartaPedine();
      preparaV4(state.mappa, state.strato);
      costruisciMappa(state.mappa, state.strato, kitPronto(state.strato));
      if (state.visibilita) aggiornaFog(state.visibilita);
      aggiornaPedine(state.tokens);
    }
    function preparaV4(mappa, stratoIdx) {
      const html = document.documentElement;
      const prima = Boolean(state.v4);
      state.stratoV4 = stratoIdx;
      state.v4 = S4() ? S4().scelta(root.location && root.location.search, html.dataset.ui, stratoIdx) : null;
      if (prima !== Boolean(state.v4)) scartaPedine(); // le pedine dei due stili hanno basi diverse: si rifanno
      if (state.v4) html.dataset.mappa = 'v4'; else delete html.dataset.mappa;
      preparaViva(stratoIdx);
      if (viva) { viva.luogo(stratoIdx); preparaMateriali(stratoIdx); }
      if (!state.v4) { state.giro = 0; dirLight.position.set(-7, 12, 5); return; }
      state.giro = S4().giro(root.innerWidth, root.innerHeight, mappa.cols || 10, mappa.rows || 10);
      const a = S4().assi(state.giro);
      const L = S4().LUCE;
      dirLight.position.set(a.dx * L.destra - a.vx * L.fondo, L.alto, a.dz * L.destra - a.vz * L.fondo);
      const scena = S4().scena(stratoIdx);
      html.style.setProperty('--velo', viva ? 'rgba(6,9,14,.82)' : 'transparent'); // lo sfondo dipinto è chiaro: di notte deve sparire
      html.style.setProperty('--fondale', `url("${S4().fondale(stratoIdx)}")`);
      if (!state.pietra || state.pietra.strato !== stratoIdx) {
        const grigia = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255]), 1, 1); // grigio finché arriva la pietra dipinta
        grigia.needsUpdate = true;
        state.pietra = { strato: stratoIdx, lastre: scena.lastre, dipinta: grigia, intero: grigia, rotto: grigia };
        Promise.all(S4().pietre(stratoIdx).map(S4().immagine)).then((img) => {
          if (state.disposed || state.pietra.strato !== stratoIdx) return; // nel frattempo si è scesi in un altro strato
          const [dipinta, intero, rotto] = img.map((i) => {
            const t = new THREE.Texture(i);
            t.wrapS = t.wrapT = THREE.RepeatWrapping;
            t.anisotropy = 4;
            t.needsUpdate = true;
            return t;
          });
          state.pietra = { strato: stratoIdx, lastre: scena.lastre, dipinta, intero, rotto };
          state.pietra.pronta = true;
          if (state.v4) arrivato('pietra');
        }, () => { if (state.pietra.strato === stratoIdx) { state.pietra.pronta = true; arrivato('pietra'); } });
      }
    }

    const tempoLiquido = { value: 0 };
    function caricaMappa(mappa, stratoIdx = 0, luogo = null) {
      if (!mappa) return;
      state.mappa = mappa;
      state.luogo = luogo;
      state.svelo = null;
      state.mappaNuova = true; // chi non c'è più è rimasto nell'altra stanza, non è morto
      state.morenti.splice(0).forEach((m) => buttaPedina(m.entry));
      state.visibilita = null;
      disposeGroup(highlightGroup);
      state.utili = { mov: [], att: [], sel: null };
      state.chiaveCelle = '';
      state.onda = null;
      state.panX = 0;
      state.panZ = 0;
      state.zoomManuale = false;
      state.dentro = null;
      state.orbita = 0;
      preparaV4(mappa, stratoIdx);
      if (aStanze()) { const q = inquadrato(); state.panX = q.x; state.panZ = q.z; }
      state.zoom = zoomAdatto();
      const cols = mappa.cols || 10;
      const rows = mappa.rows || 10;
      if (state.buio) state.buio.dispose();
      // quanto è buia ogni casella (0 = in luce): la leggono pavimento e arredi, con i bordi sfumati
      state.buioDati = new Uint8Array(cols * rows);
      state.buio = new THREE.DataTexture(state.buioDati, cols, rows, THREE.RedFormat);
      state.buio.unpackAlignment = 1;
      state.buio.magFilter = THREE.LinearFilter;
      state.buio.minFilter = THREE.LinearFilter;
      state.buio.needsUpdate = true;
      const A = arredi();
      const kit = kitPronto(stratoIdx);
      const M = root.SQ_MATERIALI4;
      mettiInAttesa(viva ? [!state.pietra.pronta && 'pietra', M && M.attivi(root.location.search) && renderer.capabilities.isWebGL2 && !viva.foto && !viva.senzaFoto && 'foto', A && !kit && 'arredi'].filter(Boolean) : []);
      costruisciMappa(mappa, stratoIdx, kit);
      if (A && !kit) {
        kitCarica(stratoIdx).then((k) => {
          if (state.disposed || state.mappa !== mappa) return;
          if (viva) { arrivato('arredi'); return; }
          costruisciMappa(mappa, stratoIdx, k);
          if (state.visibilita) aggiornaFog(state.visibilita);
        }).catch(() => { if (viva && state.mappa === mappa) arrivato('arredi'); }); // senza arredi restano i blocchi semplici: si gioca lo stesso
      }
      updateCameraTransform();
      aggiornaTasti();
      requestRender();
    }

    /* relitti e canne galleggiano sull'acqua; sopra una voragine o la brace non c'è dove posarli */
    const quotaPozza = (pericolo) => { const l = S4().liquido(pericolo); return l && !l.brace ? l.quota : null; };

    function costruisciMappa(mappa, stratoIdx, kit) {
      const A = arredi();
      disposeGroup(mapGroup);
      disposeGroup(lightGroup);
      const cols = mappa.cols || 10;
      const rows = mappa.rows || 10;
      const amb = A ? A.ambiente(stratoIdx) : { tinta: 0xffffff, sole: 0xede9e3, luce: 0xffb070 };
      dirLight.color.setHex(amb.sole);
      state.strato = stratoIdx;
      if (attesa.manca.size) return; // manca ancora qualcosa: ci pensa arrivato()
      const stanze = aStanze() ? state.luogo : null;
      if (stanze) mappa = E3().perArredi(mappa, stanze);
      const celle = mappa.celle || [];

      if (A) {
        const lato = Math.max(cols, rows) + A.ANELLO * 2;
        const px = Math.max(24, Math.min(QUALITA === 'alta' ? (isMobile ? 72 : 96) : 48, Math.floor(2048 / lato)));
        const tex = new THREE.CanvasTexture(A.dipingiPavimento(state.v4 ? { ...mappa, celle: celle.map((r) => r.map((c) => (c === 2 ? 0 : c))) } : mappa, state.v4 ? null : kit && kit.pavimento, stratoIdx, px, tonoCella, { nudo: Boolean(state.v4) }));
        tex.anisotropy = QUALITA === 'alta' ? 4 : 1;
        const grezzo = new THREE.MeshLambertMaterial({ map: tex, color: state.v4 ? 0xffffff : amb.tinta, transparent: true });
        const mat = state.v4
          ? S4().vesteScena(grezzo, { buio: state.buio, cols, rows, pietra: state.pietra, giro: state.giro, pavimento: true, viva })
          : A.conBuio(grezzo, state.buio, cols, rows, { sfuma: true, strato: stratoIdx });
        const largo = cols + A.ANELLO * 2, alto = rows + A.ANELLO * 2;
        // con i materiali fotografici ogni strato ha anche una forma sua: molo, gola, dune… (js/luoghi4.js)
        const luogo = !stanze && state.v4 && viva && viva.foto && root.SQ_LUOGHI4 ? root.SQ_LUOGHI4.attorno(stratoIdx, mappa, state.giro) : null;
        const floor = new THREE.Mesh(state.v4 ? root.SQ_TERRA4.geometria(THREE, mappa, { giro: state.giro, unito: Boolean(viva && viva.foto && !viva.foto.lastre), attorno: luogo }, largo, alto) : new THREE.PlaneGeometry(largo, alto), mat);
        if (!state.v4) floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = QUALITA === 'alta';
        floor.renderOrder = -2;
        mapGroup.add(floor);
        if (luogo) vestiLuogo(luogo, stratoIdx, mappa);
        const l = state.v4 && S4().liquido(amb.pericolo);
        if (l && celle.some((r) => r.includes(2))) {
          const acqua = new THREE.Mesh(root.SQ_TERRA4.geometriaSpecchio(THREE, mappa, l.quota), S4().vesteLiquido(THREE, l, { tempo: tempoLiquido, buio: state.buio, cols, rows, giro: state.giro, viva }));
          acqua.renderOrder = -2;
          mapGroup.add(acqua);
        }
      }

      // righe della griglia: sottili, per contare le caselle
      const gridPoints = [];
      const halfW = (cols * TILE_SIZE) / 2;
      const halfH = (rows * TILE_SIZE) / 2;
      for (let x = 1; x < cols; x++) gridPoints.push(new THREE.Vector3(x - halfW, 0.01, -halfH), new THREE.Vector3(x - halfW, 0.01, halfH));
      for (let y = 1; y < rows; y++) gridPoints.push(new THREE.Vector3(-halfW, 0.01, y - halfH), new THREE.Vector3(halfW, 0.01, y - halfH));
      const gridGeo = new THREE.BufferGeometry().setFromPoints(gridPoints);
      const grid = new THREE.LineSegments(gridGeo, new THREE.LineBasicMaterial({ color: 0xb9b3aa, transparent: true, opacity: viva ? 0.2 : state.v4 ? 0.3 : 0.2, depthWrite: false }));
      grid.renderOrder = -1;
      mapGroup.add(grid);

      let arrediVivi = null;
      const muri = stanze ? mettiStanze(mappa, stanze) : [];
      if (kit) {
        const posti = A.disponi(mappa, kit.modelli, { densita: QUALITA === 'alta' ? 1 : 0.6, vista: state.v4 ? (state.giro ? 'ovest' : 'sud') : null, specchio: state.v4 ? quotaPozza(amb.pericolo) : 0 })
          .filter((p) => !stanze || (Math.abs(p.x) < halfW && Math.abs(p.z) < halfH)); // fuori dalle stanze non c'è niente: è tutto nero
        if (state.v4 && viva && viva.foto && root.SQ_LUOGHI4) posaSulTerreno(posti, stratoIdx, mappa);
        const G = kit.quanti ? root.SQ_MEGASCANS : null, [scansiti, soliti] = G ? G.spartisci(G.conTerra(posti, kit.modelli), kit.quanti) : [[], posti];
        const tex = new THREE.Texture(G ? kit.base.atlante : kit.atlante);
        tex.anisotropy = 2;
        tex.needsUpdate = true;
        const grezzo = new THREE.MeshLambertMaterial({ map: tex, color: state.v4 ? 0xffffff : amb.tinta, transparent: Boolean(state.v4) });
        const mat = state.v4
          ? S4().vesteScena(grezzo, { buio: state.buio, cols, rows, pietra: state.pietra, giro: state.giro, viva })
          : A.conBuio(grezzo, state.buio, cols, rows, { lume: true, strato: stratoIdx });
        const mesh = new THREE.Mesh(A.fondi(THREE, G ? kit.modelli.slice(kit.quanti) : kit.modelli, soliti), mat);
        if (viva) viva.materie(mesh.geometry, kit.atlante, !S4().scena(state.stratoV4).prestito);
        mesh.castShadow = mesh.receiveShadow = QUALITA === 'alta';
        mesh.frustumCulled = false;
        if (state.v4) mesh.scale.y = 0.8; // dalla telecamera bassa le casse alte nasconderebbero la casella dietro
        mapGroup.add(mesh);
        arrediVivi = mesh;
        if (G) {
          const m = meshScansioni(kit, [...scansiti, ...G.crepe(mappa, kit.modelli)], cols, rows);
          mapGroup.add(m);
          arrediVivi = [mesh, m];
          regola.scaldati(20);
        }
        state.contorno = null;
        if (!state.v4) {
          const bordo = new THREE.Mesh(mesh.geometry, root.SQ_STILE3D.contorno(THREE, stratoIdx, [cols, rows]));
          bordo.frustumCulled = false;
          bordo.visible = LIVELLI[regola.livello].contorno;
          state.contorno = bordo;
          mapGroup.add(bordo);
        }
      } else {
        // blocchi semplici mentre gli arredi caricano, o se non ci sono
        const wallGeo = new THREE.BoxGeometry(TILE_SIZE * 0.98, 0.9, TILE_SIZE * 0.98);
        const latoMuro = new THREE.MeshLambertMaterial({ map: texturaMuro(THREE, 32) });
        const cimaMuro = new THREE.MeshLambertMaterial({ color: 0x2f2f34 });
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            if (!celle[y] || celle[y][x] !== 1) continue;
            const wpos = gridToWorld(x, y, cols, rows, TILE_SIZE);
            const wall = new THREE.Mesh(wallGeo, [latoMuro, latoMuro, cimaMuro, latoMuro, latoMuro, latoMuro]);
            wall.position.set(wpos.x, 0.45, wpos.z);
            mapGroup.add(wall);
          }
        }
      }

      // luci della stanza, col colore dello strato
      const luci = Array.isArray(mappa.luci) ? mappa.luci : [];
      for (const l of luci.slice(0, QUALITA === 'alta' ? 3 : 1)) {
        const wpos = gridToWorld(l.x, l.y, cols, rows, TILE_SIZE);
        const light = new THREE.PointLight(amb.luce, 0.9, (l.raggioPenombra || 5) * 1.1, 1.5);
        light.position.set(wpos.x + 0.3, 1.1, wpos.z + 0.3);
        lightGroup.add(light);
      }

      if (viva) viva.chiuso = stanze && root.SQ_ESTERNI ? root.SQ_ESTERNI.chiuso(mappa, stanze) : 0;
      if (viva) viva.mappa(arrediVivi, cols, rows, muri);
      renderer.shadowMap.needsUpdate = true;
      lightGroup.children.forEach((luce, i) => { luce.visible = i < LIVELLI[regola.livello].luci && !viva; });
      requestRender();
    }

    /* muri, porte e cose delle stanze scoperte, più il nero sopra quelle che non lo sono ancora */
    function mettiStanze(mappa, l) {
      const { cols, rows } = mappa, tela = new THREE.CanvasTexture(E3().tela(isMobile ? 64 : 128));
      tela.anisotropy = 4;
      const mat = S4().vesteScena(new THREE.MeshLambertMaterial({ map: tela, transparent: true }), { buio: state.buio, cols, rows, pietra: state.pietra, giro: state.giro, viva });
      const mesh = new THREE.Mesh(E3().geometria(THREE, mappa, l), mat);
      if (viva) viva.materie(mesh.geometry, tela.image, true);
      mesh.castShadow = mesh.receiveShadow = QUALITA === 'alta';
      mesh.frustumCulled = false; mesh.renderOrder = -0.95; // prima della tinta dei tappeti (-0.9) e dei bordi del movimento, che altrimenti restavano sotto il feltro
      mapGroup.add(mesh, E3().coperchi(THREE, mappa, l), E3().suoli(THREE, mappa, l, isMobile ? 48 : 72), E3().fuochi(THREE, mappa, l), ...E3().nomi(THREE, mappa, l, () => 0.94 - 2 * state.margini.sopra - (root.innerHeight < 560 && state.margini.sopra ? 0.3 : 0), () => E3().ingombri(mappa, state.tokens || [], state.luogo || l), () => 2 * state.margini.sinistra - 1, () => 1 - 2 * state.margini.destra));
      state.segniNuovi = true;
      const cose = viva && mettiCoseVere(mappa, l);
      // fuori dai luoghi aperti: acqua o nebbia fin dove si vede (js/esterni.js)
      for (const [nome, d] of Object.entries(root.SQ_ESTERNI ? root.SQ_ESTERNI.distese(mappa, l) : {})) {
        const acqua = new THREE.Mesh(root.SQ_TERRA4.geometriaSpecchio(THREE, mappa, 0, d), S4().vesteLiquido(THREE, S4().liquido(nome), { tempo: tempoLiquido, buio: state.buio, cols, rows, giro: state.giro, viva, quota: 0.03 }));
        acqua.renderOrder = -1.8; acqua.frustumCulled = false;
        mapGroup.add(acqua);
      }
      return cose ? [mesh, cose] : [mesh];
    }
    /* i modelli veri delle cose: finché non sono arrivati restano i blocchi, poi la mappa si ridisegna una volta sola */
    function mettiCoseVere(mappa, l) {
      const V = root.SQ_ARREDI_STANZE;
      if (!V) return null;
      if (!V.pronti()) {
        V.carica(isMobile).then(() => { if (state.luogo) arrivato(); }, () => {}); // senza pacchetto restano i blocchi: si gioca lo stesso
        return null;
      }
      const { cols, rows } = mappa, dati = V.pronti(), foglio = new THREE.CanvasTexture(dati.foglio);
      foglio.anisotropy = 4;
      const cose = V.elenco(state.mappa, root.SQ_ESPLORA_V2.LUOGHI[mappa.id.replace(/^luogo-/, '')], l);
      if (!cose.length) return null;
      const mesh = new THREE.Mesh(V.geometria(THREE, dati, cose), S4().vesteScena(new THREE.MeshLambertMaterial({ map: foglio, transparent: true, side: THREE.DoubleSide }), { buio: state.buio, cols, rows, pietra: state.pietra, giro: state.giro, viva, vero: true }));
      mesh.castShadow = mesh.receiveShadow = QUALITA === 'alta';
      mesh.frustumCulled = false;
      mapGroup.add(mesh);
      return mesh;
    }
    /* si apre una porta: la mappa si ridisegna e il nero sopra la stanza nuova si dissolve */
    function aggiornaLuogo(l) {
      const prima = state.luogo;
      state.luogo = l || null;
      if (!aStanze() || !prima || E3().firma(prima) === E3().firma(l)) return;
      const kit = arredi() && arredi().pronto(state.strato, veste());
      costruisciMappa(state.mappa, state.strato, kit);
      const velo = RID ? null : E3().velo(THREE, state.mappa, prima, l);
      // la vista si allarga fino a comprendere la stanza nuova
      const chi = state.turnoId && state.tokenEntries.get(state.turnoId), q = inquadrato();
      state.centra = { daX: state.panX, daZ: state.panZ, ...mira(chi ? chi.targetX : q.x, chi ? chi.targetZ : q.z), daZoom: state.zoom, aZoom: state.zoomManuale ? 0 : zoomAdatto(), start: performance.now(), ms: RID ? 0 : 700 };
      if (velo) { mapGroup.add(velo); state.svelo = { velo, start: performance.now() }; }
      requestRender();
    }

    function aggiornaFog(visibilitaUint8Array) {
      if (!state.mappa || !state.buio || !visibilitaUint8Array) return;
      state.visibilita = visibilitaUint8Array;
      const cols = state.mappa.cols || 10;
      const rows = state.mappa.rows || 10;
      // l'opacità di calcolaColoreFog resta la misura del buio; un po' di penombra lascia leggere la stanza
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const opaco = parseFloat(calcolaColoreFog(visibilitaUint8Array[y * cols + x]).split(',')[3]) || 0;
          state.buioDati[y * cols + x] = Math.round(255 * opaco * BUIO_MAX);
        }
      }
      state.buio.needsUpdate = true;
      requestRender();
    }

    const opacitaCella = (mirino) => (viva ? (mirino ? 0.55 : 0.035) : state.v4 ? 0.2 : OPACITA_CELLA); // con la luce viva basta un velo: di più spegnerebbe buio e ombre
    function evidenziaCelle(celleMovimento = [], celleAttacco = [], opz = {}) {
      if (!state.mappa) return;
      const attivo = state.tokens.find((t) => t.turno);
      const origine = attivo ? { x: attivo.x, y: attivo.y } : null;
      const sel = opz && opz.selezione && Number.isFinite(opz.selezione.x) ? opz.selezione : null;
      state.utili = { mov: celleMovimento || [], att: celleAttacco || [], sel };
      const pericolo = (opz && opz.pericolo) || [], oggetti = (opz && opz.oggetti) || [], meta = (opz && opz.meta) || [], segnali = aStanze() ? E3().segnali(state.luogo) : [];
      const chiave = chiaveCelle(celleMovimento, celleAttacco, origine) + (sel ? '|sel:' + sel.tipo + ':' + sel.x + ',' + sel.y : '')
        + '|m' + meta.map((c) => c.x + ',' + c.y).join(' ') + '|p' + pericolo.map((c) => c.x + ',' + c.y).join(' ') + '|o' + oggetti.map((o) => o.id + (o.scelto ? '!' : '')).join(' ')
        + '|v' + ((opz && opz.vicine) || []).length + '|l' + segnali.map((o) => o.id + (o.forte ? '!' : '')).join(' ') + '|s' + (root.SQ_SEGNI4 ? root.SQ_SEGNI4.chiave(opz && opz.segni) : '');
      if (chiave === state.chiaveCelle) return; // stesso insieme: niente da ridisegnare, niente onda
      state.chiaveCelle = chiave;
      disposeGroup(highlightGroup);
      const celleOnda = [];
      const cols = state.mappa.cols || 10;
      const rows = state.mappa.rows || 10;
      const latoCella = TILE_SIZE * (state.v4 ? 1 : 0.88);
      const geo = new THREE.PlaneGeometry(latoCella, latoCella);

      const addCells = (cells, color, map = null) => {
        for (const c of cells || []) {
          const mat = new THREE.MeshBasicMaterial({
            color,
            map,
            transparent: true,
            opacity: RID ? opacitaCella(map) : 0,
            blending: state.v4 && !map ? THREE.AdditiveBlending : THREE.NormalBlending, // schiarisce uguale al buio e nel fascio di luce
            depthWrite: false
          });
          const m = new THREE.Mesh(geo.clone(), mat);
          const wp = gridToWorld(c.x, c.y, cols, rows, TILE_SIZE);
          m.rotation.x = -Math.PI / 2;
          m.position.set(wp.x, 0.025, wp.z);
          if (!RID) {
            m.scale.set(0.6, 0.6, 1);
            celleOnda.push({ mesh: m, ritardo: ritardoOnda(c, origine) });
          }
          highlightGroup.add(m);
        }
      };

      if (opz && opz.segni && opz.segni.length && root.SQ_SEGNI4) highlightGroup.add(root.SQ_SEGNI4.gruppo(THREE, state.mappa, opz.segni));
      const percorso = Boolean(sel && sel.tipo === 'muovi');
      addCells(celleMovimento, state.v4 ? S4().COLORI.osso : percorso ? COLORI_MOVIMENTO.cellaPercorso : COLORI_MOVIMENTO.cella);
      addCells(celleAttacco, state.v4 ? S4().COLORI.rossoVivo : 0xe23a42, state.v4 ? mirinoTex() : bersaglioTex);
      // obiettivo dello scontro: dove arrivare, chi proteggere o chi fermare
      if (meta.length) {
        riempi(meta, 0xe9e2c8, 0.16, cols, rows);
        disegnaConfine(meta, cols, rows, { colore: 0xf4ecd0, opacita: 0.9, spesso: 0.07, tratteggio: true });
      }
      // colpo annunciato: la zona resta rossa finché non cade. Oggetti da usare: cornice d'ottone su di loro e sulla zona che colpiscono
      if (pericolo.length) {
        riempi(pericolo, 0xc4161f, 0.34, cols, rows);
        disegnaConfine(pericolo, cols, rows, { colore: 0xff4a4a, opacita: 0.95, spesso: 0.075 });
      }
      for (const o of oggetti) {
        if (o.scelto) riempi(o.zona, 0xd9a24a, 0.3, cols, rows);
        disegnaConfine(o.celle, cols, rows, { colore: 0xe6b35c, opacita: 0.95, spesso: 0.06 });
        disegnaConfine(o.zona, cols, rows, { colore: 0xe6b35c, opacita: o.scelto ? 0.95 : 0.5, spesso: 0.05, tratteggio: true });
      }
      for (const o of segnali) {
        if (o.forte) riempi(o.celle, o.colore, 0.16, cols, rows);
        disegnaConfine(o.celle, cols, rows, { colore: o.colore, opacita: o.forte ? 0.95 : 0.6, spesso: o.forte ? 0.07 : 0.045, tratteggio: !o.forte });
      }
      state.segniNuovi = true;
      for (const o of aStanze() ? E3().gettoni(state.luogo) : []) { const s = E3().gettone(THREE, o), wp = gridToWorld(o.x, o.y, cols, rows, TILE_SIZE); s.position.x = wp.x; s.position.z = wp.z; highlightGroup.add(s); }
      geo.dispose();
      if (percorso) disegnaPercorso(celleMovimento, cols, rows);
      else {
        const vicine = (opz && opz.vicine) || []; // luoghi a stanze: la linea piena è un'azione, quella sottile due
        disegnaConfine(celleMovimento, cols, rows, vicine.length ? { colore: S4().COLORI.osso, opacita: 0.45, spesso: 0.03, tratteggio: true } : null);
        if (vicine.length) disegnaConfine(vicine, cols, rows, { colore: S4().COLORI.osso, opacita: 0.95, spesso: 0.055, tratteggio: false });
      }
      if (sel) disegnaCornice(sel, sel.tipo === 'muovi' ? 0xf4f0ea : 0xec7a7e, cols, rows);
      state.onda = celleOnda.length ? { start: performance.now(), celle: celleOnda } : null;
      requestRender();
    }

    // copia a ogni uso: disposeGroup butta anche la texture
    const mirinoTex = () => new THREE.CanvasTexture(S4().telaMirino());

    // contorno netto del movimento raggiungibile: strisce sottili sui lati di confine
    function riempi(celle, colore, opacita, cols, rows) {
      const geo = new THREE.PlaneGeometry(TILE_SIZE, TILE_SIZE);
      const mat = new THREE.MeshBasicMaterial({ color: colore, transparent: true, opacity: opacita, depthWrite: false });
      for (const c of celle) {
        const m = new THREE.Mesh(geo, mat), wp = gridToWorld(c.x, c.y, cols, rows, TILE_SIZE);
        m.rotation.x = -Math.PI / 2;
        m.position.set(wp.x, 0.02, wp.z);
        highlightGroup.add(m);
      }
    }

    // stile: { colore, opacita, spesso, tratteggio } per le zone; senza, è il confine del movimento
    function disegnaConfine(celle, cols, rows, stile = null) {
      const bordi = bordiConfine(celle);
      if (!bordi.length) return;
      const mat = new THREE.MeshBasicMaterial({ color: stile ? stile.colore : state.v4 ? S4().COLORI.osso : COLORI_MOVIMENTO.confine, transparent: true, opacity: stile ? stile.opacita : state.v4 ? 0.6 : 0.9, depthWrite: false });
      const tratti = stile && stile.tratteggio ? [-0.33, 0, 0.33].map((centro) => ({ centro: centro * TILE_SIZE, lungo: TILE_SIZE * 0.19 })) : stile || state.v4 ? [{ centro: 0, lungo: TILE_SIZE }] : trattiBordo(TILE_SIZE); // v4: filo continuo e sottile
      const geoH = new THREE.PlaneGeometry(tratti[0].lungo, stile ? stile.spesso : state.v4 ? 0.035 : BORDO_SP);
      for (const b of bordi) {
        const wp = gridToWorld(b.x, b.y, cols, rows, TILE_SIZE);
        const verticale = b.lato === 'e' || b.lato === 'o';
        const d = TILE_SIZE / 2 - BORDO_SP / 2;
        const bx = wp.x + (b.lato === 'e' ? d : b.lato === 'o' ? -d : 0);
        const bz = wp.z + (b.lato === 's' ? d : b.lato === 'n' ? -d : 0);
        for (const t of tratti) {
          const m = new THREE.Mesh(geoH, mat);
          m.rotation.x = -Math.PI / 2;
          if (verticale) m.rotation.z = Math.PI / 2;
          m.position.set(bx + (verticale ? 0 : t.centro), stile ? 0.045 : 0.035, bz + (verticale ? t.centro : 0));
          highlightGroup.add(m);
        }
      }
    }

    // percorso scelto: un punto d'osso per ogni passo
    function disegnaPercorso(celle, cols, rows) {
      const geoP = new THREE.CircleGeometry(0.13, 16);
      const mat = new THREE.MeshBasicMaterial({ color: COLORI_MOVIMENTO.punto, transparent: true, opacity: 0.95, depthWrite: false });
      for (const c of celle || []) {
        const wp = gridToWorld(c.x, c.y, cols, rows, TILE_SIZE);
        const m = new THREE.Mesh(geoP, mat);
        m.rotation.x = -Math.PI / 2;
        m.position.set(wp.x, 0.04, wp.z);
        highlightGroup.add(m);
      }
    }

    // casella scelta: cornice spessa che resta finché la scelta vale
    function disegnaCornice(cella, colore, cols, rows) {
      const wp = gridToWorld(cella.x, cella.y, cols, rows, TILE_SIZE);
      const mat = new THREE.MeshBasicMaterial({ color: colore, transparent: true, opacity: 1, depthWrite: false, depthTest: false });
      const sp = 0.11;
      const d = TILE_SIZE / 2 - sp / 2;
      for (const [dx, dz, rz] of [[0, -d, 0], [0, d, 0], [-d, 0, 1], [d, 0, 1]]) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(TILE_SIZE, sp), mat);
        m.rotation.x = -Math.PI / 2;
        if (rz) m.rotation.z = Math.PI / 2;
        m.position.set(wp.x + dx, 0.05, wp.z + dz);
        m.renderOrder = 8;
        highlightGroup.add(m);
      }
    }

    /* v4: punta sopra la testa di chi è di turno, d'osso per gli eroi e rossa per i nemici */
    function puntaTurno(standee, nemico) {
      const g = new THREE.Group();
      for (const [k, colore, ordine] of [[1.35, 0x0b0a09, 11], [1, nemico ? S4().COLORI.rossoVivo : 0xfff8ea, 12]]) {
        const f = new THREE.Shape();
        [[-0.15 * k, 0.09 * k], [0, 0.03 * k], [0.15 * k, 0.09 * k], [0, -0.15 * k]].forEach(([x, y], i) => (i ? f.lineTo(x, y) : f.moveTo(x, y)));
        const m = new THREE.Mesh(new THREE.ShapeGeometry(f), new THREE.MeshBasicMaterial({ color: colore, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide }));
        m.renderOrder = ordine;
        g.add(m);
      }
      g.visible = false;
      standee.add(g);
      return g;
    }

    /* base delle tavole v4: niente dischi, solo un anello sottile d'osso o rosso e il nero di contatto sotto i piedi */
    function vestiBase4(gruppo, p) {
      gruppo.children.forEach((m) => { if (m !== p.ring && m !== p.ombra && m.isMesh && m.children.length === 0) m.visible = false; });
      p.ring.geometry.dispose();
      p.ring.geometry = new THREE.RingGeometry(0.4, 0.445, 48);
      p.ring.material.transparent = true;
      p.ring.material.depthWrite = false;
      p.ring.renderOrder = 4;
      p.ring.position.y = 0.03;
      p.ombra.position.set(0, 0.018, 0);
      p.ombra.scale.setScalar(0.8);
      p.ombra.renderOrder = 2;
      if (p.segno) p.segno.visible = false;
      p.hpBg.scale.y = p.hpFill.scale.y = 0.6;
      p.hpFill.material.color.setHex(p.nemico ? S4().COLORI.rossoVivo : S4().COLORI.osso);
    }

    function aggiornaPedine(tokens = [], { celati = [] } = {}) {
      const giaInCampo = state.tokenEntries.size > 0 && !state.mappaNuova;
      state.tokens = Array.isArray(tokens) ? tokens : [];
      if (!state.mappa) return;
      const cols = state.mappa.cols || 10;
      const rows = state.mappa.rows || 10;
      const activeIds = new Set();

      for (const tok of state.tokens) {
        activeIds.add(tok.id);
        const wp = gridToWorld(tok.x, tok.y, cols, rows, TILE_SIZE);
        let entry = state.tokenEntries.get(tok.id);

        if (!entry) {
          const rootObj = new THREE.Group();
          rootObj.position.set(wp.x, 0, wp.z);

          const baseGeo = new THREE.CylinderGeometry(0.36, 0.4, 0.08, 20);
          const baseMat = new THREE.MeshBasicMaterial({ color: 0x171719 });
          const base = new THREE.Mesh(baseGeo, baseMat);
          base.position.y = 0.04;
          rootObj.add(base);
          const nemico = tok.tipo === 'mostro';
          if (nemico) {
            const orlo = new THREE.Mesh(geoStella(THREE, 0.5, 0.39), new THREE.MeshBasicMaterial({ color: 0xece3d2 }));
            orlo.rotation.x = -Math.PI / 2;
            orlo.position.y = 0.082;
            rootObj.add(orlo);
          } else {
            // eroi e alleati: disco tondo e luminoso, con un filo d'osso fuori
            const orlo = new THREE.Mesh(new THREE.CircleGeometry(0.49, 32), new THREE.MeshBasicMaterial({ color: 0xf4efe2 }));
            orlo.rotation.x = -Math.PI / 2;
            orlo.position.y = 0.081;
            const fondo = new THREE.Mesh(new THREE.CircleGeometry(0.33, 28), new THREE.MeshBasicMaterial({ color: 0x14201f }));
            fondo.rotation.x = -Math.PI / 2;
            fondo.position.y = 0.084;
            rootObj.add(orlo, fondo);
          }

          const ombra = new THREE.Mesh(
            new THREE.PlaneGeometry(1.05, 1.05),
            new THREE.MeshBasicMaterial({ map: ombraTex, transparent: true, depthWrite: false })
          );
          ombra.rotation.x = -Math.PI / 2;
          ombra.position.set(0.08, 0.012, 0.08);
          rootObj.add(ombra);
          // in qualità alta ogni PG porta una piccola luce calda (la torcia di turno è più forte)
          let lume = null;
          if (QUALITA === 'alta' && tok.tipo !== 'mostro') {
            lume = new THREE.PointLight(0xbfbbb5, 0.55, 3.2, 1.6);
            lume.position.set(0, 1.0, 0);
            lume.visible = LIVELLI[regola.livello].lumi && !viva;
            rootObj.add(lume);
          }

          const ringGeo = nemico ? geoStella(THREE, 0.425, 0.34, 0.27) : new THREE.RingGeometry(0.33, 0.45, 32);
          const ringMat = new THREE.MeshBasicMaterial({ color: 0xcfe8d8, side: THREE.DoubleSide });
          const ring = new THREE.Mesh(ringGeo, ringMat);
          ring.rotation.x = -Math.PI / 2;
          ring.position.y = 0.086;
          rootObj.add(ring);

          const tex = createStandeeCanvasTexture(THREE, tok, () => requestRender());
          const standeeGeo = new THREE.PlaneGeometry(0.76, 0.92);
          const standeeMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
          const standee = new THREE.Mesh(standeeGeo, standeeMat);
          standee.position.y = 0.52;
          standee.renderOrder = 6;
          rootObj.add(standee);
          // dietro un arredo la pedina resta visibile in trasparenza
          const dietro = new THREE.Mesh(standeeGeo, new THREE.MeshBasicMaterial({
            map: tex, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false, depthFunc: THREE.GreaterDepth
          }));
          dietro.renderOrder = 5;
          standee.add(dietro);

          const hpBg = new THREE.Mesh(
            nemico ? geoBarra(THREE, 0.62, 0.11, 0.09) : new THREE.PlaneGeometry(0.68, 0.09),
            new THREE.MeshBasicMaterial({ color: 0x101012, side: THREE.DoubleSide })
          );
          hpBg.position.set(0, 0.52, 0.002);
          standee.add(hpBg);

          const hpFill = new THREE.Mesh(
            nemico ? geoBarra(THREE, 0.6, 0.065, 0.055) : new THREE.PlaneGeometry(0.64, 0.06),
            new THREE.MeshBasicMaterial({ color: tok.tipo === 'mostro' ? 0xd8343d : 0x3fb59a, side: THREE.DoubleSide })
          );
          hpFill.position.set(0, 0.52, 0.006);
          standee.add(hpFill);

          // segno sopra i nemici: una punta rossa rivolta in basso, uguale in ogni strato e per ogni sagoma
          let segno = null;
          if (nemico) {
            segno = new THREE.Group();
            for (const [k, colore, ordine] of [[1, 0xf4efe2, 11], [0.66, 0xe0232d, 12]]) {
              const f = new THREE.Shape();
              [[-0.2 * k, 0.13 * k], [0, 0.05 * k], [0.2 * k, 0.13 * k], [0, -0.2 * k]].forEach(([x, y], i) => (i ? f.lineTo(x, y) : f.moveTo(x, y)));
              const m = new THREE.Mesh(new THREE.ShapeGeometry(f), new THREE.MeshBasicMaterial({ color: colore, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide }));
              m.renderOrder = ordine;
              segno.add(m);
            }
            segno.position.set(0, 0.74, 0.01); // sul ritratto; con la figura 3D la sposta posaFigura
            standee.add(segno);
          }

          const punta = state.v4 ? puntaTurno(standee, nemico) : null;
          if (state.v4) vestiBase4(rootObj, { base, ring, ombra, segno, hpBg, hpFill, nemico });

          // alone «tocca a te»: largo e chiaro, visibile anche dall'alto e sopra le celle
          const alone = new THREE.Mesh(
            state.v4 ? new THREE.RingGeometry(0.43, 0.52, 48) : new THREE.RingGeometry(0.47, 0.62, 32),
            new THREE.MeshBasicMaterial({ color: 0xf4f0ea, transparent: true, opacity: 0.9, depthWrite: false, depthTest: Boolean(state.v4), side: THREE.DoubleSide })
          );
          alone.rotation.x = -Math.PI / 2;
          alone.position.y = 0.05;
          alone.renderOrder = state.v4 ? 4 : 9;
          alone.visible = false;
          rootObj.add(alone);

          tokenGroup.add(rootObj);
          entry = {
            root: rootObj,
            base,
            ring,
            alone,
            ombra,
            lume,
            standee,
            hpBg,
            hpFill,
            segno,
            punta,
            sf: 0,
            sfMeta: 0,
            targetX: wp.x,
            targetZ: wp.z,
            token: tok,
            figura: null,
            verso: tok.tipo === 'mostro' ? -1 : 1,
            vela: giaInCampo && state.v4 && !RID ? 0 : 1
          };
          state.tokenEntries.set(tok.id, entry);
        }
        vestiPedina(entry, tok.aspetto);

        const ora = performance.now();
        const prima = entry.token;
        if (prima && (prima.x !== tok.x || prima.y !== tok.y)) {
          // parte da dov'è adesso (anche a metà di un passo precedente) e segue le caselle fino all'arrivo
          const via = state.vie.get(tok.id), fine = via && via.via[via.via.length - 1];
          state.vie.delete(tok.id);
          const presenti = new Set(tokens.filter((t) => t.id !== tok.id && t.hp > 0).map((t) => t.x + ',' + t.y));
          // la strada è quella del motore, la stessa mostrata nell'anteprima; senza, se ne cerca una che non passi addosso a nessuno
          const passi = fine && fine[0] === tok.x && fine[1] === tok.y ? via.via.map(([x, y]) => ({ x, y })) : percorsoGriglia(state.mappa, { x: prima.x, y: prima.y }, { x: tok.x, y: tok.y }, presenti);
          const punti = [{ x: entry.root.position.x, z: entry.root.position.z }]
            .concat(passi.map((c) => gridToWorld(c.x, c.y, cols, rows, TILE_SIZE)));
          if (state.v4 && !RID) {
            const G = G4(), modo = via && via.modo, andatura = modo === 'spinta' ? 'spinta' : entry.andatura === 'schivata' ? 'passo' : entry.andatura || 'passo';
            const strada = G.strada(punti), lungo = strada[strada.length - 1].d;
            const ms = modo === 'lampo' ? 520 : G.durata(lungo, andatura);
            const [a, b] = [strada[0], strada[strada.length - 1]];
            entry.moto = lungo > 0 ? { strada, lungo, punti, ms, andatura, lampo: modo === 'lampo', start: ora + ((via && via.dopo) || 0), passi: G.quantiPassi(lungo, andatura), rampa: Math.max(0.1, Math.min(0.5, andatura === 'spinta' ? 0.5 : 0.55 / Math.max(1, lungo))), indietro: versoSchermo(entry, b.x - a.x, b.z - a.z) < 0 ? 1 : -1 } : null;
            if (modo === 'lampo') { segna(entry, 'cerchio'); entry.sf = 0; }
            // chi si allontana fuori dal quadro non cammina nel vuoto: la vista lo segue
            const r = renderer.domElement.getBoundingClientRect();
            if (entry.moto && r.width && (aStanze() || fuoriQuadro(puntoSchermo(gridToWorld(tok.x, tok.y, cols, rows, TILE_SIZE), 0.6), r))) state.centra = { daX: state.panX, daZ: state.panZ, ...mira(wp.x, wp.z), start: ora, ms: Math.max(CENTRA_MS, ms) };
          } else { const ms = durataPercorso(passi.length, RID); entry.moto = ms > 0 ? { punti, start: ora, ms } : null; }
          // si gira verso dove va, a sinistra o a destra dello schermo
          const lato = (tok.x - prima.x) - (state.vista === 'iso' ? tok.y - prima.y : 0);
          if (state.v4) { /* ci si volta strada facendo, curva per curva (stepAnimations) */ }
          else if (lato) entry.verso = Math.sign(lato);
        }
        if (state.v4) guardaAvversario(entry, tok);
        if (prima && Number.isFinite(prima.hp) && Number.isFinite(tok.hp) && tok.hp < prima.hp && !(ora - entry.colpitoVisto < 5000)) entry.colpitoDa = ora;
        // scatto e disimpegno valgono per il turno in cui si scelgono; la schivata fino al proprio turno dopo
        if (prima && entry.andatura && Boolean(prima.turno) !== Boolean(tok.turno) && Boolean(tok.turno) === (entry.andatura === 'schivata')) entry.andatura = null;
        entry.token = tok;
        entry.targetX = wp.x;
        entry.targetZ = wp.z;

        const baseColor = tok.tipo === 'mostro' ? 0xe0232d : 0x3fd0ae;
        // base scura col filo colorato: dice da che parte sta senza rubare la scena alla figura
        entry.base.material.color.setHex(tok.tipo === 'mostro' ? 0x34181a : 0x343438);
        entry.ring.material.color.setHex(state.v4 ? (tok.tipo === 'mostro' ? S4().COLORI.rossoVivo : S4().COLORI.osso) : baseColor);
        entry.alone.visible = Boolean(tok.turno);
        if (entry.punta) {
          // v4: chi è di turno ha l'anello acceso e la punta sopra la testa, gli altri un filo spento
          entry.punta.visible = Boolean(tok.turno) && (!aStanze() || E3().puntaLibera(tok, state.luogo));
          entry.ring.material.opacity = tok.turno ? 1 : tok.tipo === 'mostro' ? 0.8 : tok.tipo === 'png' ? 0 : 0.42;
          entry.alone.material.color.setHex(tok.tipo === 'mostro' ? S4().COLORI.rossoVivo : 0xfff8ea);
        }
        if (tok.turno && torcia.parent !== entry.root) entry.root.add(torcia);

        const maxHp = Math.max(1, tok.maxHp ?? tok.hpMax ?? 1);
        const ratio = Math.max(0, Math.min(1, (tok.hp ?? maxHp) / maxHp));
        entry.hpFill.scale.x = Math.max(0.01, ratio);
        entry.hpFill.visible = ratio > 0;
        if (state.v4) entry.hpBg.visible = entry.hpFill.visible = ratio > 0 && ratio < 1; // tavole v4: barra solo a chi è ferito
      }

      // torcia: accesa sulla pedina di turno, spenta se non c'è nessuno di turno
      const diTurno = state.tokens.find((t) => t.turno);
      torcia.intensity = viva ? 0 : diTurno ? (diTurno.tipo === 'mostro' ? 0.9 : 1.7) : 0;
      torcia.color.setHex(diTurno && diTurno.tipo === 'mostro' ? 0xd9434a : 0xb5b1ab);
      // cambio turno: se chi tocca è fuori quadro, il tabellone lo va a prendere
      const idTurno = diTurno ? diTurno.id : null;
      if (idTurno && idTurno !== state.turnoId) {
        const e = state.tokenEntries.get(idTurno);
        const rect = renderer.domElement.getBoundingClientRect();
        if (e && rect.width && (aStanze() || fuoriQuadro(posizioneSchermo(idTurno), rect))) {
          state.centra = { daX: state.panX, daZ: state.panZ, ...mira(e.targetX, e.targetZ), start: performance.now(), ms: RID ? 0 : CENTRA_MS };
        }
      }
      state.turnoId = idTurno;

      // Remove stale tokens
      for (const [id, entry] of state.tokenEntries.entries()) {
        if (!activeIds.has(id)) {
          if (torcia.parent === entry.root) { scene.add(torcia); torcia.position.set(0, 1.15, 0); }
          state.tokenEntries.delete(id);
          if (state.mappaNuova || !entry.figura) { buttaPedina(entry); continue; }
          const f = entry.figura;
          entry.celato = celati.includes(id); // è vivo, ma nessuno lo vede più: svanisce nel buio, non cade
          if (entry.ombraVera) entry.ombraVera.visible = false;
          if (f.userData.dipinta) f.children[2].visible = false;
          f.children[1].visible = false;
          for (const m of [entry.hpBg, entry.hpFill, entry.alone, entry.segno, entry.punta]) if (m) m.visible = false;
          state.morenti.push({ entry, start: performance.now(), da: f.quaternion.clone(), asse: asseCaduta(), tinta: f.children[0].material.color.clone().setScalar(f.children[0].userData.chiaro || CHIAREZZA) });
        }
      }
      state.mappaNuova = false;
      if (state.v4) {
        const sf = S4().sfalsa(state.tokens, state.giro);
        for (const [id, e] of state.tokenEntries) e.sfMeta = sf[id] || 0;
      }

      requestRender();
    }

    // dove sta la pedina sullo schermo (px, sopra la testa del segnalino): per i numeri di danno
    const vTmp = new THREE.Vector3();
    /* un punto del campo sullo schermo: w = posizione a terra, quota = altezza in caselle */
    function puntoSchermo(w, quota) {
      camera.updateMatrixWorld();
      vTmp.set(w.x, quota, w.z).project(camera);
      return proiettaSuSchermo(vTmp, renderer.domElement.getBoundingClientRect());
    }
    /* petto o mano di chi è in campo, e quanto è grande lì una casella rispetto a 80 px: chi è in fondo ha colpi più piccoli */
    function corpoSchermo(id, quota = 0.62) {
      const e = state.tokenEntries.get(id);
      if (!e || state.disposed) return null;
      const p = e.root.position, S = state.v4 ? S4().assi(state.giro) : { dx: 1, dz: 0 }, q = (e.posa && e.posa.x) || 0, r = (e.posa && e.posa.z) || 0;
      const w = { x: p.x + q + S.dx * (e.sf || 0), z: p.z + r + S.dz * (e.sf || 0) }, alto = (e.figura && e.figura.userData.altezza) || 1.1;
      const c = puntoSchermo(w, alto * quota), l = puntoSchermo({ x: w.x + S.dx, z: w.z + S.dz }, alto * quota);
      return c && l ? { ...c, k: Math.hypot(l.x - c.x, l.y - c.y) / 80 } : null;
    }
    const cellaSchermo = (x, y, quota = 0) => (state.mappa && !state.disposed ? puntoSchermo(gridToWorld(x, y, state.mappa.cols, state.mappa.rows, TILE_SIZE), quota) : null);
    function posizioneSchermo(idPedina) {
      const entry = state.tokenEntries.get(idPedina);
      if (!entry || state.disposed) return null;
      camera.updateMatrixWorld();
      entry.root.getWorldPosition(vTmp);
      vTmp.y += 1.05;
      vTmp.project(camera);
      return proiettaSuSchermo(vTmp, renderer.domElement.getBoundingClientRect());
    }

    function toggleVista() {
      if (state.v4) return state.vista; // una sola telecamera
      state.vista = state.vista === 'iso' ? 'topdown' : 'iso';
      if (!state.zoomManuale) state.zoom = zoomAdatto();
      updateCameraTransform();
      requestRender();
      return state.vista;
    }

    function animaDado3D(valore, opts = {}) {
      return new Promise((resolve) => {
        if (state.disposed) {
          resolve({ valore, crit: Boolean(opts.crit), fumble: Boolean(opts.fumble) });
          return;
        }
        if (state.diceAnim) {
          const prev = state.diceAnim;
          state.diceAnim = null;
          if (prev.mesh.parent) fxGroup.remove(prev.mesh);
          prev.mesh.geometry.dispose();
          prev.mesh.material.dispose();
          prev.resolve(prev.payload);
        }
        const color = opts.crit ? 0x3fb59a : (opts.fumble ? 0xa3141c : 0xe4e0da);
        const geo = new THREE.IcosahedronGeometry(0.45, 0);
        const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.15 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(state.panX - 2.4, 2.2, state.panZ - 1.8);
        fxGroup.add(mesh);

        state.diceAnim = {
          mesh,
          start: performance.now(),
          duration: 850,
          fromX: state.panX - 2.4,
          fromZ: state.panZ - 1.8,
          rotX: Math.PI * 4,
          rotY: Math.PI * 5,
          rotZ: Math.PI * 2,
          resolve,
          payload: { valore, crit: Boolean(opts.crit), fumble: Boolean(opts.fumble) }
        };
        requestRender();
      });
    }

    // Touch & Mouse Controls (1-finger pan, 2-finger pinch zoom, wheel zoom, tap/click raycast)
    const pointers = new Map();
    const raycaster = new THREE.Raycaster();
    const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    let lastPinchDist = 0;

    function pulsaCella(cell) {
      const wp = gridToWorld(cell.x, cell.y, state.mappa.cols, state.mappa.rows, TILE_SIZE);
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(TILE_SIZE * 0.92, TILE_SIZE * 0.92),
        new THREE.MeshBasicMaterial({ color: 0xd9d5cf, transparent: true, opacity: 0.6, depthWrite: false })
      );
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(wp.x, 0.03, wp.z);
      fxGroup.add(mesh);
      state.impulsi.push({ mesh, start: performance.now() });
      requestRender();
    }

    /* Evidenzia una pedina: anello d'ottone pulsante per 1,2s e tabellone centrato su di lei. Non cambia selezioni né celle. */
    function evidenziaPedina(idPedina, ms = EVIDENZA_MS) {
      const entry = state.tokenEntries.get(idPedina);
      if (!entry || state.disposed) return false;
      const mesh = new THREE.Mesh(
        new THREE.RingGeometry(0.46, 0.6, 32),
        new THREE.MeshBasicMaterial({ color: 0xf4f0ea, transparent: true, opacity: 0.95, depthWrite: false, depthTest: false, side: THREE.DoubleSide })
      );
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = 0.06;
      mesh.renderOrder = 10;
      entry.root.add(mesh);
      state.evidenze.push({ mesh, start: performance.now(), ms });
      state.centra = { daX: state.panX, daZ: state.panZ, aX: entry.targetX, aZ: entry.targetZ, start: performance.now(), ms: RID ? 0 : CENTRA_MS };
      requestRender();
      return true;
    }

    const vCentro = new THREE.Vector3();
    /* px di una casella sullo schermo */
    const latoCasella = () => ((containerEl.clientHeight || 320) * state.zoom * TILE_SIZE) / frustumSize;

    /* casella sotto il dito (o quella utile più vicina, se le caselle sono strette); null fuori dalla griglia */
    function casellaDa(clientX, clientY) {
      if (!state.mappa) return null;
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      const { cols, rows } = state.mappa;
      const ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      camera.updateMatrixWorld();
      raycaster.setFromCamera(ndc, camera);
      const hit = new THREE.Vector3();
      if (!raycaster.ray.intersectPlane(floorPlane, hit)) return null;
      const lato = latoCasella();
      const dentro = (c) => c.x >= 0 && c.x < cols && c.y >= 0 && c.y < rows;
      const sel = state.utili.sel;
      let toccata = worldToGrid(hit.x, hit.z, cols, rows, TILE_SIZE);
      if (!dentro(toccata)) toccata = null;

      // vista inclinata: il ritratto sta in piedi e copre la casella dietro; chi tocca il ritratto vuole la pedina
      if ((state.vista === 'iso' || state.v4) && !(sel && toccata && sel.x === toccata.x && sel.y === toccata.y)) {
        let vicina = null;
        let meglio = 1;
        for (const e of state.tokenEntries.values()) {
          e.standee.getWorldPosition(vCentro).project(camera);
          const dx = ((vCentro.x - ndc.x) * rect.width) / 2 / ((state.v4 ? 0.26 : 0.38) * lato); // v4: ai fianchi della figura si tocca la casella dietro
          const dy = ((vCentro.y - ndc.y) * rect.height) / 2 / (0.46 * lato);
          const d = Math.hypot(dx, dy);
          if (d < meglio) { meglio = d; vicina = e.token; }
        }
        if (vicina) return { x: vicina.x, y: vicina.y };
      }

      const candidati = [];
      const viste = new Set();
      const metti = (c, bersaglio) => {
        const k = c.x + ',' + c.y;
        if (viste.has(k)) return;
        viste.add(k);
        const w = gridToWorld(c.x, c.y, cols, rows, TILE_SIZE);
        candidati.push({ x: c.x, y: c.y, px: w.x * lato, py: w.z * lato, bersaglio, selezionata: Boolean(sel && sel.x === c.x && sel.y === c.y) });
      };
      state.utili.att.forEach((c) => metti(c, true));
      state.tokens.forEach((t) => metti(t, false));
      state.utili.mov.forEach((c) => metti(c, false));
      return scegliTocco({ x: hit.x * lato, y: hit.z * lato }, lato, candidati, toccata);
    }

    function scegliCella(cell) {
      pulsaCella(cell);
      const tok = state.tokens.find((t) => t.x === cell.x && t.y === cell.y);
      if (tok) onTokenClick(tok);
      else onCellClick(cell);
    }

    let ultimoTocco = null;
    function handleTap(clientX, clientY, ora = performance.now()) {
      const nome = state.v4 ? nomeSotto(clientX, clientY) : null;
      if (nome) { if (state.dentro === nome) esci(); else entra(nome); return; }
      const cell = casellaDa(clientX, clientY), due = ultimoTocco && ora - ultimoTocco.ora < 340 && Math.hypot(clientX - ultimoTocco.x, clientY - ultimoTocco.y) < 26;
      ultimoTocco = due ? null : { ora, x: clientX, y: clientY };
      const utile = cell && (state.utili.mov.concat(state.utili.att).some((c) => c.x === cell.x && c.y === cell.y) || state.tokens.some((t) => t.x === cell.x && t.y === cell.y));
      if (due && state.v4 && !utile) { // due tocchi dove non c'è niente da fare: dentro la stanza, o di nuovo fuori
        if (vicinanza() > 0.2 || !cell) esci(); else entra(letteraDi(cell.x, cell.y), cell);
        return;
      }
      if (cell) scegliCella(cell);
    }

    /* ---------- lente: dito fermo sulla mappa, si vede ingrandito sopra il dito e si sceglie scorrendo ---------- */
    const lente = { timer: 0, el: null, cella: null, x: 0, y: 0 };
    const LENTE_LATO = 132;

    function apriLente(x, y) {
      lente.timer = 0;
      if (state.disposed || pointers.size !== 1) return;
      if (!lente.el) {
        lente.el = canvas2d(LENTE_LATO * 2, LENTE_LATO * 2);
        lente.el.className = 'b3d-lente';
        lente.el.setAttribute('aria-hidden', 'true');
        lente.el.style.cssText = `position:fixed;z-index:60;width:${LENTE_LATO}px;height:${LENTE_LATO}px;pointer-events:none`;
      }
      document.body.appendChild(lente.el);
      muoviLente(x, y);
    }

    function muoviLente(x, y) {
      lente.x = x;
      lente.y = y;
      lente.cella = casellaDa(x, y) || lente.cella;
      if (!lente.cella) { chiudiLente(); return; }
      const sopra = y - LENTE_LATO - 34;
      lente.el.style.left = Math.max(6, Math.min(root.innerWidth - LENTE_LATO - 6, x - LENTE_LATO / 2)) + 'px';
      lente.el.style.top = (sopra > 6 ? sopra : y + 44) + 'px';
      requestRender();
    }

    function chiudiLente() {
      if (lente.timer) root.clearTimeout(lente.timer);
      lente.timer = 0;
      lente.cella = null;
      if (lente.el && lente.el.parentNode) lente.el.parentNode.removeChild(lente.el);
    }

    // va chiamata subito dopo il disegno: dopo, il canvas WebGL non si può più leggere
    function disegnaLente() {
      const dom = renderer.domElement;
      const rect = dom.getBoundingClientRect();
      const g = lente.el.getContext('2d');
      const L = lente.el.width;
      const w = gridToWorld(lente.cella.x, lente.cella.y, state.mappa.cols, state.mappa.rows, TILE_SIZE);
      vCentro.set(w.x, 0, w.z).project(camera);
      const cx = ((vCentro.x + 1) / 2) * rect.width;
      const cy = ((1 - vCentro.y) / 2) * rect.height;
      const lato = latoCasella();
      const campo = lato * 2.4; // px di mappa dentro la lente: la casella scelta e metà delle vicine
      const k = dom.width / rect.width;
      const z = L / campo;
      g.save();
      g.clearRect(0, 0, L, L);
      g.beginPath();
      g.arc(L / 2, L / 2, L / 2 - 4, 0, Math.PI * 2);
      g.fillStyle = '#0a0a0c';
      g.fill();
      g.clip();
      g.drawImage(dom, (cx - campo / 2) * k, (cy - campo / 2) * k, campo * k, campo * k, 0, 0, L, L);
      // contorno della casella: i quattro angoli proiettati, così vale anche nella vista inclinata
      g.beginPath();
      [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].forEach(([ax, az], i) => {
        vCentro.set(w.x + ax, 0, w.z + az).project(camera);
        const px = (((vCentro.x + 1) / 2) * rect.width - cx) * z + L / 2;
        const py = (((1 - vCentro.y) / 2) * rect.height - cy) * z + L / 2;
        if (i) g.lineTo(px, py); else g.moveTo(px, py);
      });
      g.closePath();
      g.lineWidth = 6;
      g.strokeStyle = state.utili.att.some((c) => c.x === lente.cella.x && c.y === lente.cella.y) ? '#ec7a7e' : '#f4f0ea';
      g.stroke();
      g.restore();
      g.beginPath();
      g.arc(L / 2, L / 2, L / 2 - 4, 0, Math.PI * 2);
      g.lineWidth = 5;
      g.strokeStyle = '#8a8681';
      g.stroke();
    }

    let torsione = 0;
    let gesto = null; // { x, y, tipo: 'tocco' | 'sposta' | 'pizzico' }

    function onPointerDown(e) {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        gesto = { x: e.clientX, y: e.clientY, tipo: state.v4 && e.pointerType === 'mouse' && e.button === 2 ? 'gira' : 'tocco' };
        // fuori dal riquadro il dito continua a essere seguito: niente lente o trascinamenti rimasti a metà
        try { dom.setPointerCapture(e.pointerId); } catch (_) { /* puntatore già sparito */ }
        if (e.pointerType !== 'mouse') lente.timer = root.setTimeout(() => apriLente(e.clientX, e.clientY), LENTE_MS);
      } else {
        chiudiLente();
        if (gesto) gesto.tipo = 'pizzico';
      }
      if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        torsione = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
      }
    }

    function onPointerMove(e) {
      const prev = pointers.get(e.pointerId);
      if (!prev) return;
      if (lente.cella) { pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); muoviLente(e.clientX, e.clientY); return; }
      if (pointers.size === 1 && gesto && gesto.tipo === 'tocco') {
        // il dito trema sempre un po': la mappa si sposta solo oltre la soglia
        if (Math.hypot(e.clientX - gesto.x, e.clientY - gesto.y) < TRASCINA_PX) return;
        gesto.tipo = 'sposta';
        chiudiLente();
      }
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointers.size === 1 && gesto && gesto.tipo === 'gira') {
        ruota(dx * 0.006);
      } else if (pointers.size === 1) {
        state.centra = null;
        const scale = (frustumSize / state.zoom) / (containerEl.clientHeight || 320);
        if (state.v4) {
          const a = S4().assi(girata());
          const ky = scale / Math.sin(inclina());
          state.panX -= dx * scale * a.dx + dy * ky * a.vx;
          state.panZ -= dx * scale * a.dz + dy * ky * a.vz;
        } else if (state.vista === 'iso') {
          state.panX -= (dx + dy) * scale * 0.7;
          state.panZ += (dx - dy) * scale * 0.7;
        } else {
          state.panX -= dx * scale;
          state.panZ -= dy * scale;
        }
        updateCameraTransform();
        requestRender();
      } else if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const gira = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x), cx = (pts[0].x + pts[1].x) / 2, cy = (pts[0].y + pts[1].y) / 2;
        if (lastPinchDist > 0) {
          // il punto fra le dita resta fra le dita: si entra dove si pizzica, non al centro dello schermo
          zoomSu(cx, cy, dist / lastPinchDist, { dx: dx / 2, dy: dy / 2 });
          const d = Math.atan2(Math.sin(gira - torsione), Math.cos(gira - torsione));
          if (state.v4 && Math.abs(d) < 0.5) ruota(-d);
        }
        lastPinchDist = dist;
        torsione = gira;
      }
    }

    function onPointerUp(e) {
      const noto = pointers.delete(e.pointerId);
      lastPinchDist = 0;
      const mirata = lente.cella;
      chiudiLente();
      if (!noto || pointers.size) return;
      const g = gesto;
      gesto = null;
      if (mirata) {
        // dalla lente si sceglie soltanto: non conferma mai un'azione già pronta
        const sel = state.utili.sel;
        if (!(sel && sel.x === mirata.x && sel.y === mirata.y)) scegliCella(mirata);
      } else if (g && g.tipo === 'tocco') handleTap(g.x, g.y, e.timeStamp); // l’ora del dito, non del disegno: un telefono lento non perde il doppio tocco
    }

    function onPointerCancel(e) {
      pointers.delete(e.pointerId);
      lastPinchDist = 0;
      chiudiLente();
      if (!pointers.size) gesto = null;
    }

    function onWheel(e) {
      e.preventDefault();
      zoomSu(e.clientX, e.clientY, Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * 0.0011));
    }

    /* ---------- avvicinarsi: la rotella e le dita entrano dove puntano; un tocco sul nome di una stanza, o due su una casella libera, la inquadrano ---------- */
    const ZOOM_MAX = 4, ORBITA_MAX = 0.7;
    const pianta = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), raggio = new THREE.Raycaster(), puntaXY = new THREE.Vector2();
    function aTerra(clientX, clientY) {
      const r = dom.getBoundingClientRect(), q = new THREE.Vector3();
      if (!r.width) return null;
      camera.updateMatrixWorld();
      raggio.setFromCamera(puntaXY.set(((clientX - r.left) / r.width) * 2 - 1, 1 - ((clientY - r.top) / r.height) * 2), camera);
      return raggio.ray.intersectPlane(pianta, q);
    }
    function zoomSu(clientX, clientY, fattore, sposta) {
      const prima = aTerra(clientX - (sposta ? sposta.dx : 0), clientY - (sposta ? sposta.dy : 0));
      state.centra = null;
      state.zoomManuale = true;
      state.zoom = Math.max(0.3, Math.min(ZOOM_MAX, state.zoom * fattore));
      if (vicinanza() < 0.15) state.dentro = null;
      updateCameraTransform();
      for (let k = 0; prima && k < 2; k++) { // due giri: con la prospettiva il primo non basta
        const dopo = aTerra(clientX, clientY);
        if (!dopo) break;
        state.panX += prima.x - dopo.x; state.panZ += prima.z - dopo.z;
        updateCameraTransform();
      }
      aggiornaTasti();
      requestRender();
    }
    function ruota(d) {
      if (!state.v4) return;
      state.orbita = Math.max(-ORBITA_MAX, Math.min(ORBITA_MAX, (state.orbita || 0) + d));
      updateCameraTransform();
      requestRender();
    }
    const letteraDi = (x, y) => { const k = aStanze() ? (state.mappa.stanze[y] || [])[x] : ''; return /[a-z]/.test(k || '') && state.luogo.scoperte.includes(k) ? k : null; };
    const chiTocca = () => { const e = state.turnoId && state.tokenEntries.get(state.turnoId); return e && e.token; };
    /* inquadra una stanza coi suoi muri, o nelle mappe senza stanze sei caselle attorno a un punto */
    function entra(k, punto) {
      const { cols, rows } = state.mappa; let q;
      if (k) { const m = E3().misure(state.mappa, k); q = { cols: m.l + 1, rows: m.h + 1.2, x: m.x + m.l / 2 - cols / 2, z: m.y + m.h / 2 - rows / 2 - 0.3 }; }
      else { const w = gridToWorld(punto.x, punto.y, cols, rows, TILE_SIZE); q = { cols: 6, rows: 4, x: w.x, z: w.z }; }
      const w = containerEl.clientWidth || 360, h = containerEl.clientHeight || 320, alto = S4().INCLINAZIONE - 0.05;
      const z = Math.min(ZOOM_MAX, Math.max((state.zoomBase || 1) * 1.25, S4().zoomAdatto(w / h, frustumSize, q.cols, q.rows, state.giro, state.margini, CAMPO, alto)));
      state.dentro = k || 'punto';
      state.zoomManuale = true;
      plana(q.x, telefonoSdraiato() ? q.z - 0.5 : q.z, z, 0);
    }
    function esci() {
      const q = inquadrato();
      state.dentro = null;
      state.zoomManuale = false;
      plana(q.x, q.z, zoomAdatto(), 0);
    }
    function plana(x, z, zoom, orbita) {
      state.centra = { daX: state.panX, daZ: state.panZ, aX: x, aZ: z, daZoom: state.zoom, aZoom: zoom, daGiro: state.orbita || 0, aGiro: orbita, start: performance.now(), ms: RID ? 0 : 620 };
      aggiornaTasti();
      requestRender();
    }
    const entraDaChiTocca = () => { const t = chiTocca() || { x: Math.floor(state.mappa.cols / 2), y: Math.floor(state.mappa.rows / 2) }; entra(letteraDi(t.x, t.y), t); };
    /* il nome di stanza sotto il dito */
    function nomeSotto(clientX, clientY) {
      const r = dom.getBoundingClientRect(), v = new THREE.Vector3(), px = latoCasella();
      for (const s of mapGroup.children) {
        if (!s.userData.stanza || !s.material.opacity) continue;
        v.setFromMatrixPosition(s.matrixWorld).project(camera);
        const x = r.left + (v.x * 0.5 + 0.5) * r.width, y = r.top + (0.5 - v.y * 0.5) * r.height;
        if (Math.abs(clientX - x) < Math.max(24, s.scale.x * px / 2) && Math.abs(clientY - y) < Math.max(16, s.scale.y * px / 2)) return s.userData.stanza;
      }
      return null;
    }
    /* i tasti sulla mappa: dentro e fuori, più e meno */
    const tasti = root.document && root.document.createElement ? root.document.createElement('div') : null;
    if (tasti && containerEl.appendChild) {
      tasti.className = 'b3d-tasti';
      tasti.innerHTML = '<button type="button" data-z="stanza"></button><button type="button" data-z="piu" aria-label="Avvicina">+</button><button type="button" data-z="meno" aria-label="Allontana">−</button>';
      tasti.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b || !state.mappa) return;
        e.stopPropagation();
        if (b.dataset.z === 'stanza') { if (vicinanza() > 0.2) esci(); else entraDaChiTocca(); return; }
        const r = dom.getBoundingClientRect(), m = state.margini || { sopra: 0, sotto: 0, sinistra: 0, destra: 0 };
        zoomSu(r.left + r.width * (m.sinistra + 1 - m.destra) / 2, r.top + r.height * (m.sopra + 1 - m.sotto) / 2, b.dataset.z === 'piu' ? 1.3 : 1 / 1.3);
      });
      containerEl.appendChild(tasti);
    }
    function aggiornaTasti() {
      if (!tasti) return;
      tasti.hidden = !state.v4;
      const dentro = state.centra && state.centra.aZoom ? state.centra.aZoom > (state.zoomBase || 1) * 1.15 : vicinanza() > 0.2, b = tasti.firstChild, testo = dentro ? 'Tutta la mappa' : aStanze() ? 'Entra nella stanza' : 'Avvicina';
      if (b && b.textContent !== testo) { b.textContent = testo; b.setAttribute('aria-pressed', String(dentro)); }
    }

    function onResize() {
      if (state.disposed) return;
      const w = Math.floor(containerEl.clientWidth);
      const h = Math.floor(containerEl.clientHeight);
      // riquadro nascosto o in transizione: niente canvas a zero o negativi, si aspetta la misura vera
      if (!(w > 0 && h > 0)) return;
      if (w === state.ultimaW && h === state.ultimaH) return;
      state.ultimaW = w;
      state.ultimaH = h;
      renderer.setSize(w, h);
      rigiraV4();
      if (!state.zoomManuale) state.zoom = zoomAdatto();
      updateCameraTransform();
      // riquadro più piccolo (compaiono consigli o avvisi): chi tocca non deve finire tagliato dal bordo
      const e = state.turnoId ? state.tokenEntries.get(state.turnoId) : null;
      if (e && fuoriQuadro(posizioneSchermo(state.turnoId), renderer.domElement.getBoundingClientRect())) {
        state.panX = e.targetX;
        state.panZ = e.targetZ;
        updateCameraTransform();
      }
      requestRender();
    }

    const dom = renderer.domElement;
    const onMenu = (e) => { if (e.pointerType !== 'mouse') e.preventDefault(); }; // tenere premuto apre la lente, non il menu
    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerCancel);
    dom.addEventListener('lostpointercapture', onPointerCancel); // il riquadro è stato spostato nella pagina a dito giù
    dom.addEventListener('wheel', onWheel, { passive: false });
    dom.addEventListener('contextmenu', onMenu);
    root.addEventListener('resize', onResize);
    // il riquadro cambia anche senza resize della finestra (dock dell'arena, rotazione, tastiera)
    const osservaMisure = typeof root.ResizeObserver === 'function' ? new root.ResizeObserver(() => onResize()) : null;
    if (osservaMisure) osservaMisure.observe(containerEl);

    updateCameraTransform();
    requestRender();

    const livelloResa = () => regola.livello;
    return {
      livelloResa,
      caricaMappa,
      aggiornaPedine,
      aggiornaFog,
      aggiornaLuogo,
      entra: (x, y) => entra(letteraDi(x, y), { x, y }),
      esci,
      rileggiMargini,
      evidenziaCelle,
      posizioneSchermo,
      gesto: mostraGesto,
      strada: (id, via) => { state.vie.set(id, via); }, // le caselle vere della prossima mossa di questa pedina
      corpoSchermo,
      cellaSchermo,
      evidenziaPedina,
      toggleVista,
      getVista() { return state.vista; },
      animaDado3D,
      requestRender,
      dispose() {
        if (state.disposed) return;
        state.disposed = true;
        if (contatore) contatore.butta();
        if (viva) { viva.butta(); viva = null; }
        if (state.rafId) root.cancelAnimationFrame(state.rafId);
        root.clearTimeout(state.sonno);
        state.segni.splice(0).forEach(togliSegno);
        Object.values(segniTex).forEach((t) => t.dispose());
        dom.removeEventListener('pointerdown', onPointerDown);
        dom.removeEventListener('pointermove', onPointerMove);
        dom.removeEventListener('pointerup', onPointerUp);
        dom.removeEventListener('pointercancel', onPointerCancel);
        dom.removeEventListener('lostpointercapture', onPointerCancel);
        dom.removeEventListener('wheel', onWheel);
        dom.removeEventListener('contextmenu', onMenu);
        chiudiLente();
        root.removeEventListener('resize', onResize);
        if (osservaMisure) osservaMisure.disconnect();
        if (state.buio) state.buio.dispose();
        state.tokenEntries.forEach(togliFigura);
        geometrie.forEach((g) => { if (g) g.dispose(); });
        materiali.forEach((t) => t.dispose());
        disposeGroup(mapGroup);
        disposeGroup(highlightGroup);
        disposeGroup(tokenGroup);
        disposeGroup(lightGroup);
        disposeGroup(fxGroup);
        state.tokenEntries.clear();
        renderer.dispose();
        /* senza questo la memoria video resta occupata: circa 50 MB a scontro, che si sommano per tutta la serata */
        if (renderer.forceContextLoss) renderer.forceContextLoss();
        if (dom.parentNode) dom.parentNode.removeChild(dom);
        if (tasti && tasti.parentNode) tasti.parentNode.removeChild(tasti);
      }
    };
  }

  const SQ_BOARD3D = {
    COLORI_MOVIMENTO, trattiBordo,
    init,
    gridToWorld,
    worldToGrid,
    calcolaColoreFog,
    puntiStella,
    bordiConfine,
    vistaIniziale,
    limitaPan,
    limitaPanIso,
    sceltaQualita,
    creaRegolatore,
    scegliTocco,
    LIVELLI,
    tonoCella,
    proiettaSuSchermo,
    ritaglioRitratto,
    percorsoGriglia,
    anim: { ritardoOnda, entrataCella, pulsazione, rimbalzo, anelloEvidenza, EVIDENZA_MS, chiaveCelle, ONDA_PASSO_MS, ENTRATA_MS, PULSA_MS, RIMBALZO_MS, puntoLungoPercorso, durataPercorso, scossaColpo, fuoriQuadro, PASSO_MS, SCOSSA_MS }
  };

  if (typeof module !== 'undefined') module.exports = SQ_BOARD3D;
  else root.SQ_BOARD3D = SQ_BOARD3D;
})(typeof globalThis !== 'undefined' ? globalThis : this);
