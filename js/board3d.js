/* I Nomi nella Lumite — Tabellone Tattico 2.5D/3D Three.js (Mobile-First) */
(function (root) {
  'use strict';

  const TILE_SIZE = 1;
  const STRATO_TINT = [
    0x1b2420, 0x241d17, 0x172119, 0x1d1f24,
    0x231c18, 0x1e1916, 0x15181c, 0x101c22,
    0x1c1718, 0x211b15, 0x191214, 0x0d0b0e
  ];

  /* ---------- animazioni leggere del tabellone (pure, testabili) ----------
     Entrate con ease-out; durate brevi; con "riduci movimento" niente onde né rimbalzi. */
  const ONDA_PASSO_MS = 90;    // ritardo per ogni passo di distanza dal personaggio
  const ONDA_MAX_PASSI = 6;
  const ENTRATA_MS = 220;      // comparsa di una cella raggiungibile
  const PULSA_MS = 280;        // pulsazione della cella toccata
  const RIMBALZO_MS = 260;     // rimbalzo della pedina attiva all'arrivo
  const OPACITA_CELLA = 0.34;
  const FOG_PX = 16;         // pixel di nebbia per casella (serve al tratteggio)
  const LENTO_MS = 30;       // oltre questo tempo per disegno la resa si alleggerisce da sola
  const BORDO_SP = 0.07;     // spessore del contorno del movimento (in caselle)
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
  function anelloEvidenza(t) {
    const u = clamp01(t);
    return { scala: 1 + 0.3 * Math.abs(Math.sin(3 * Math.PI * u)), opacita: 0.95 * (1 - u * u) };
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
    if (visVal === 1) return 'rgba(40,38,44,0.5)';
    return 'rgba(52,50,56,0.9)';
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

  // pavimento di lastre: ogni casella un tono, fughe scure, bordo smussato (luce in alto a sinistra), granuli, qualche crepa
  function texturaPavimento(THREE, mappa, tint, px) {
    const cols = mappa.cols || 10;
    const rows = mappa.rows || 10;
    const c = canvas2d(cols * px, rows * px);
    const ctx = c.getContext('2d');
    const r = (tint >> 16) & 255, g = (tint >> 8) & 255, b = tint & 255;
    const seed = mappa.id || 'mappa';
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        // pietra neutra calda, con appena un'ombra del colore dello strato: non si confonde col verde del movimento
        const t = tonoCella(seed, x, y);
        const X = x * px, Y = y * px;
        ctx.fillStyle = 'rgb(' + Math.min(255, (92 + r * 0.5) * t | 0) + ',' + Math.min(255, (82 + g * 0.5) * t | 0) + ',' + Math.min(255, (70 + b * 0.5) * t | 0) + ')';
        ctx.fillRect(X, Y, px, px);
        let h = hashStr(seed + 'g' + x + ',' + y);
        for (let i = 0; i < px / 2; i++) {
          h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
          ctx.fillStyle = (h & 1) ? 'rgba(255,240,215,0.07)' : 'rgba(0,0,0,0.14)';
          ctx.fillRect(X + (h % px), Y + ((h >>> 8) % px), 2, 2);
        }
        if (h % 6 === 0) {
          ctx.strokeStyle = 'rgba(0,0,0,0.32)';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(X + px * 0.2, Y + px * 0.3); ctx.lineTo(X + px * 0.5, Y + px * 0.55); ctx.lineTo(X + px * 0.78, Y + px * 0.48); ctx.stroke();
        }
        const s = Math.max(2, px / 24);
        ctx.fillStyle = 'rgba(255,236,200,0.10)'; ctx.fillRect(X + s, Y + s, px - 2 * s, s); ctx.fillRect(X + s, Y + s, s, px - 2 * s);
        ctx.fillStyle = 'rgba(0,0,0,0.30)'; ctx.fillRect(X + s, Y + px - 2 * s, px - 2 * s, s); ctx.fillRect(X + px - 2 * s, Y + s, s, px - 2 * s);
      }
    }
    ctx.strokeStyle = 'rgba(8,6,4,0.9)';
    ctx.lineWidth = Math.max(2, px / 14);
    for (let x = 0; x <= cols; x++) { ctx.beginPath(); ctx.moveTo(x * px, 0); ctx.lineTo(x * px, rows * px); ctx.stroke(); }
    for (let y = 0; y <= rows; y++) { ctx.beginPath(); ctx.moveTo(0, y * px); ctx.lineTo(cols * px, y * px); ctx.stroke(); }
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 2;
    return tex;
  }

  // lati dei muri: corsi di blocchi di pietra sfalsati
  function texturaMuro(THREE, px) {
    const c = canvas2d(px, px);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#2a221b';
    ctx.fillRect(0, 0, px, px);
    const file = 4, hF = px / file;
    for (let i = 0; i < file; i++) {
      const off = (i % 2) * px / 4;
      for (let j = -1; j < 3; j++) {
        const k = 0.78 + ((i * 7 + j * 13 + 20) % 5) * 0.07;
        ctx.fillStyle = 'rgb(' + (112 * k | 0) + ',' + (96 * k | 0) + ',' + (80 * k | 0) + ')';
        ctx.fillRect(off + j * px / 2 + 1, i * hF + 1, px / 2 - 2, hF - 2);
        ctx.fillStyle = 'rgba(255,235,200,0.10)';
        ctx.fillRect(off + j * px / 2 + 1, i * hF + 1, px / 2 - 2, 1);
      }
    }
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
    ctx.fillStyle = '#14100c';
    ctx.beginPath();
    ctx.arc(64, 64, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = isPg ? '#cfe8d8' : '#a3141c';
    ctx.stroke();

    const iniziale = (token.nome || (isPg ? 'P' : 'M')).trim().charAt(0).toUpperCase() || '?';
    ctx.fillStyle = '#e8e0cb';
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
        ctx.drawImage(img, r.sx, r.sy, r.sw, r.sh, 6, 6, 116, 116);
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

    renderer.setPixelRatio(Math.min(root.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = false;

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
    const camera = new THREE.OrthographicCamera(
      (-frustumSize * aspect) / 2,
      (frustumSize * aspect) / 2,
      frustumSize / 2,
      -frustumSize / 2,
      0.1,
      100
    );

    const mapGroup = new THREE.Group();
    const highlightGroup = new THREE.Group();
    const tokenGroup = new THREE.Group();
    const lightGroup = new THREE.Group();
    const fxGroup = new THREE.Group();
    scene.add(mapGroup, highlightGroup, tokenGroup, lightGroup, fxGroup);

    const nav = typeof navigator !== 'undefined' ? navigator : {};
    const QUALITA = sceltaQualita({ qualita: options.qualita, mobile: isMobile, core: nav.hardwareConcurrency, memoria: nav.deviceMemory });
    // luce più bassa e fredda attorno, calda dove ci sono le torce: il tavolo «si accende» vicino ai personaggi
    scene.add(new THREE.AmbientLight(0xc8c0b0, 0.4));
    scene.add(new THREE.HemisphereLight(0x8e9aae, 0x2a1a10, 0.32));
    const ombraTex = texturaOmbra(THREE);
    // torcia del personaggio di turno: una sola luce che passa di pedina in pedina (numero di luci costante)
    const torcia = new THREE.PointLight(0xffa452, 0, 5.2, 1.4);
    torcia.position.set(0, 1.15, 0);
    scene.add(torcia);
    const dirLight = new THREE.DirectionalLight(0xffe7c2, 0.5);
    dirLight.position.set(6, 12, 8);
    scene.add(dirLight);

    const state = {
      mappa: null,
      vista: vistaIniziale({ vista: options.vista, larghezza: width, altezza: height }),
      zoom: 1,
      panX: 0,
      panZ: 0,
      tokens: [],
      tokenEntries: new Map(),
      fogMesh: null,
      fogCanvas: null,
      fogCtx: null,
      fogTex: null,
      diceAnim: null,
      chiaveCelle: '',
      onda: null,
      impulsi: [],
      evidenze: [],
      tempi: [],
      ridotta: false,
      centra: null,
      rafId: 0,
      disposed: false
    };

    // Zoom che fa entrare tutta la mappa nel riquadro (anche in verticale sul telefono)
    function zoomAdatto() {
      if (!state.mappa) return 1;
      const w = containerEl.clientWidth || 360;
      const h = containerEl.clientHeight || 320;
      const asp = w / h;
      const cols = state.mappa.cols || 10;
      const rows = state.mappa.rows || 10;
      let larg;
      let alt;
      if (state.vista === 'iso') {
        larg = ((cols + rows) * TILE_SIZE) / Math.SQRT2;
        alt = larg * 0.62 + 1.2;
      } else {
        larg = cols * TILE_SIZE;
        alt = rows * TILE_SIZE;
      }
      const margine = 1.08;
      const z = Math.min((frustumSize * asp) / (larg * margine), frustumSize / (alt * margine));
      return Math.max(0.3, Math.min(1.4, z));
    }

    function updateCameraTransform() {
      const w = containerEl.clientWidth || 360;
      const h = containerEl.clientHeight || 320;
      const asp = w / h;
      const halfH = (frustumSize / state.zoom) / 2;
      const halfW = halfH * asp;
      camera.left = -halfW;
      camera.right = halfW;
      camera.top = halfH;
      camera.bottom = -halfH;
      camera.updateProjectionMatrix();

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
      });
    }

    function stepAnimations(now) {
      let active = false;

      // Smooth token movement
      state.tokenEntries.forEach((entry) => {
        const dx = entry.targetX - entry.root.position.x;
        const dz = entry.targetZ - entry.root.position.z;
        if (Math.abs(dx) > 0.005 || Math.abs(dz) > 0.005) {
          entry.root.position.x += dx * 0.24;
          entry.root.position.z += dz * 0.24;
          entry.inMoto = true;
          active = true;
        } else {
          entry.root.position.x = entry.targetX;
          entry.root.position.z = entry.targetZ;
          if (entry.inMoto) {
            entry.inMoto = false;
            if (entry.token && entry.token.turno && !RID) entry.rimbalzoDa = now;
          }
        }
        // pedina attiva: piccolo rimbalzo all'arrivo
        if (entry.rimbalzoDa) {
          const t = (now - entry.rimbalzoDa) / RIMBALZO_MS;
          entry.root.position.y = rimbalzo(t);
          if (t >= 1) { entry.rimbalzoDa = 0; entry.root.position.y = 0; } else active = true;
        }
      });

      // celle raggiungibili: compaiono a onda dal personaggio
      if (state.onda) {
        let fatte = true;
        for (const c of state.onda.celle) {
          const t = (now - state.onda.start - c.ritardo) / ENTRATA_MS;
          const e = entrataCella(t);
          c.mesh.material.opacity = OPACITA_CELLA * e.opacita;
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

    function renderLoop(now) {
      state.rafId = 0;
      if (state.disposed) return;
      const keepGoing = stepAnimations(now || performance.now());
      billboardTokens();
      const t0 = performance.now();
      renderer.render(scene, camera);
      controllaLentezza(performance.now() - t0);
      if (keepGoing) {
        state.rafId = root.requestAnimationFrame(renderLoop);
      }
    }

    /* auto-riduzione: se i disegni restano lenti (mediana > LENTO_MS su 12 disegni) spegne le luci in più, una volta sola */
    function controllaLentezza(ms) {
      if (QUALITA !== 'alta' || state.ridotta) return;
      state.tempi.push(ms);
      if (state.tempi.length < 12) return;
      const ord = state.tempi.slice().sort((a, b) => a - b);
      state.tempi = [];
      if (ord[6] <= LENTO_MS) return;
      state.ridotta = true;
      for (const e of state.tokenEntries.values()) if (e.lume) e.lume.visible = false;
      lightGroup.children.forEach((l, i) => { if (i >= 2) l.visible = false; });
    }

    function requestRender() {
      if (state.disposed || state.rafId) return false;
      state.rafId = root.requestAnimationFrame(renderLoop);
      return true;
    }

    function caricaMappa(mappa, stratoIdx = 0) {
      if (!mappa) return;
      state.mappa = mappa;
      disposeGroup(mapGroup);
      disposeGroup(highlightGroup);
      state.chiaveCelle = '';
      state.onda = null;
      disposeGroup(lightGroup);
      state.fogMesh = null;

      const cols = mappa.cols || 10;
      const rows = mappa.rows || 10;
      const tintHex = STRATO_TINT[Math.max(0, Math.min(11, stratoIdx | 0))];

      // Floor
      const floorGeo = new THREE.PlaneGeometry(cols * TILE_SIZE, rows * TILE_SIZE);
      const pxCella = Math.max(16, Math.min(QUALITA === 'alta' ? 64 : 32, Math.floor(2048 / Math.max(cols, rows))));
      const floorMat = new THREE.MeshStandardMaterial({
        map: texturaPavimento(THREE, mappa, tintHex, pxCella),
        roughness: 0.94,
        metalness: 0.02
      });
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.rotation.x = -Math.PI / 2;
      mapGroup.add(floor);

      // Ink-manga grid lines
      const gridPoints = [];
      const halfW = (cols * TILE_SIZE) / 2;
      const halfH = (rows * TILE_SIZE) / 2;
      for (let x = 0; x <= cols; x++) {
        const px = -halfW + x * TILE_SIZE;
        gridPoints.push(new THREE.Vector3(px, 0.01, -halfH), new THREE.Vector3(px, 0.01, halfH));
      }
      for (let y = 0; y <= rows; y++) {
        const pz = -halfH + y * TILE_SIZE;
        gridPoints.push(new THREE.Vector3(-halfW, 0.01, pz), new THREE.Vector3(halfW, 0.01, pz));
      }
      const gridGeo = new THREE.BufferGeometry().setFromPoints(gridPoints);
      const gridMat = new THREE.LineBasicMaterial({ color: 0x8a7458, transparent: true, opacity: 0.28 });
      mapGroup.add(new THREE.LineSegments(gridGeo, gridMat));

      // Walls & water/chasms
      const wallGeo = new THREE.BoxGeometry(TILE_SIZE * 0.98, 0.9, TILE_SIZE * 0.98);
      const latoMuro = new THREE.MeshStandardMaterial({ map: texturaMuro(THREE, QUALITA === 'alta' ? 64 : 32), roughness: 0.95 });
      const cimaMuro = new THREE.MeshStandardMaterial({ color: 0x8a7860, roughness: 0.9 });
      const wallMat = [latoMuro, latoMuro, cimaMuro, latoMuro, latoMuro, latoMuro];
      const waterGeo = new THREE.PlaneGeometry(TILE_SIZE * 0.96, TILE_SIZE * 0.96);
      const waterMat = new THREE.MeshStandardMaterial({ color: 0x13222a, roughness: 0.35, metalness: 0.2 });
      let wallCount = 0;
      let waterCount = 0;

      const celle = mappa.celle || [];
      for (let y = 0; y < rows; y++) {
        const row = celle[y] || [];
        for (let x = 0; x < cols; x++) {
          const val = row[x];
          if (val !== 1 && val !== 2) continue;
          const wpos = gridToWorld(x, y, cols, rows, TILE_SIZE);
          if (val === 1) {
            const wall = new THREE.Mesh(wallGeo, wallMat);
            wall.position.set(wpos.x, 0.45, wpos.z);
            mapGroup.add(wall);
            wallCount++;
          } else {
            const water = new THREE.Mesh(waterGeo, waterMat);
            water.rotation.x = -Math.PI / 2;
            water.position.set(wpos.x, 0.015, wpos.z);
            mapGroup.add(water);
            waterCount++;
          }
        }
      }
      if (wallCount === 0) {
        wallGeo.dispose();
        latoMuro.dispose();
        cimaMuro.dispose();
      }
      if (waterCount === 0) {
        waterGeo.dispose();
        waterMat.dispose();
      }

      // Lumite PointLights
      const luci = Array.isArray(mappa.luci) ? mappa.luci : [];
      for (const l of luci.slice(0, QUALITA === 'alta' ? 6 : 2)) {
        const wpos = gridToWorld(l.x, l.y, cols, rows, TILE_SIZE);
        const light = new THREE.PointLight(0x3fb59a, 1.15, (l.raggioPenombra || 5) * 1.4, 1.6);
        light.position.set(wpos.x, 1.4, wpos.z);
        lightGroup.add(light);
      }

      // Fog of War overlay canvas
      const fogCanvas = document.createElement('canvas');
      fogCanvas.width = cols * FOG_PX;
      fogCanvas.height = rows * FOG_PX;
      const fogCtx = fogCanvas.getContext('2d');
      fogCtx.clearRect(0, 0, fogCanvas.width, fogCanvas.height);
      const fogTex = new THREE.CanvasTexture(fogCanvas);
      fogTex.magFilter = THREE.LinearFilter;
      fogTex.minFilter = THREE.LinearFilter;

      const fogGeo = new THREE.PlaneGeometry(cols * TILE_SIZE, rows * TILE_SIZE);
      const fogMat = new THREE.MeshBasicMaterial({
        map: fogTex,
        transparent: true,
        depthWrite: false
      });
      const fogMesh = new THREE.Mesh(fogGeo, fogMat);
      fogMesh.rotation.x = -Math.PI / 2;
      fogMesh.position.y = 0.95;
      mapGroup.add(fogMesh);

      state.fogCanvas = fogCanvas;
      state.fogCtx = fogCtx;
      state.fogTex = fogTex;
      state.fogMesh = fogMesh;

      state.panX = 0;
      state.panZ = 0;
      state.zoomManuale = false;
      state.zoom = zoomAdatto();
      updateCameraTransform();
      requestRender();
    }

    function aggiornaFog(visibilitaUint8Array) {
      if (!state.mappa || !state.fogCtx || !state.fogTex || !visibilitaUint8Array) return;
      const cols = state.mappa.cols || 10;
      const rows = state.mappa.rows || 10;
      const ctx = state.fogCtx;
      const P = FOG_PX;
      ctx.clearRect(0, 0, cols * P, rows * P);
      ctx.lineWidth = 2;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const v = visibilitaUint8Array[y * cols + x];
          ctx.fillStyle = calcolaColoreFog(v);
          ctx.fillRect(x * P, y * P, P, P);
          if (v === 2) continue;
          // tratteggio diagonale: «qui non vedi», diverso da un muro
          ctx.strokeStyle = v === 1 ? 'rgba(170,165,160,0.12)' : 'rgba(170,165,160,0.22)';
          ctx.beginPath();
          for (let k = -P; k < P; k += 8) { ctx.moveTo(x * P + k, y * P + P); ctx.lineTo(x * P + k + P, y * P); }
          ctx.stroke();
        }
      }
      state.fogTex.needsUpdate = true;
      requestRender();
    }

    function evidenziaCelle(celleMovimento = [], celleAttacco = [], opz = {}) {
      if (!state.mappa) return;
      const attivo = state.tokens.find((t) => t.turno);
      const origine = attivo ? { x: attivo.x, y: attivo.y } : null;
      const sel = opz && opz.selezione && Number.isFinite(opz.selezione.x) ? opz.selezione : null;
      const chiave = chiaveCelle(celleMovimento, celleAttacco, origine) + (sel ? '|sel:' + sel.tipo + ':' + sel.x + ',' + sel.y : '');
      if (chiave === state.chiaveCelle) return; // stesso insieme: niente da ridisegnare, niente onda
      state.chiaveCelle = chiave;
      disposeGroup(highlightGroup);
      const celleOnda = [];
      const cols = state.mappa.cols || 10;
      const rows = state.mappa.rows || 10;
      const geo = new THREE.PlaneGeometry(TILE_SIZE * 0.88, TILE_SIZE * 0.88);

      const addCells = (cells, color) => {
        for (const c of cells || []) {
          const mat = new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity: RID ? OPACITA_CELLA : 0,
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

      const percorso = Boolean(sel && sel.tipo === 'muovi');
      addCells(celleMovimento, percorso ? 0x6fdcbc : 0x3fb59a);
      addCells(celleAttacco, 0xa3141c);
      geo.dispose();
      if (percorso) disegnaPercorso(celleMovimento, cols, rows);
      else disegnaConfine(celleMovimento, cols, rows);
      if (sel) disegnaCornice(sel, sel.tipo === 'muovi' ? 0xffd98a : 0xff5a5f, cols, rows);
      state.onda = celleOnda.length ? { start: performance.now(), celle: celleOnda } : null;
      requestRender();
    }

    // contorno netto del movimento raggiungibile: strisce sottili sui lati di confine
    function disegnaConfine(celle, cols, rows) {
      const bordi = bordiConfine(celle);
      if (!bordi.length) return;
      const mat = new THREE.MeshBasicMaterial({ color: 0x9ff5da, transparent: true, opacity: 0.95, depthWrite: false });
      const geoH = new THREE.PlaneGeometry(TILE_SIZE, BORDO_SP);
      for (const b of bordi) {
        const wp = gridToWorld(b.x, b.y, cols, rows, TILE_SIZE);
        const m = new THREE.Mesh(geoH, mat);
        m.rotation.x = -Math.PI / 2;
        if (b.lato === 'e' || b.lato === 'o') m.rotation.z = Math.PI / 2;
        const d = TILE_SIZE / 2 - BORDO_SP / 2;
        m.position.set(wp.x + (b.lato === 'e' ? d : b.lato === 'o' ? -d : 0), 0.035, wp.z + (b.lato === 's' ? d : b.lato === 'n' ? -d : 0));
        highlightGroup.add(m);
      }
    }

    // percorso scelto: un punto d'ottone per ogni passo
    function disegnaPercorso(celle, cols, rows) {
      const geoP = new THREE.CircleGeometry(0.13, 16);
      const mat = new THREE.MeshBasicMaterial({ color: 0xffe3a6, transparent: true, opacity: 0.95, depthWrite: false });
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

    function aggiornaPedine(tokens = []) {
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
          const baseMat = new THREE.MeshStandardMaterial({ color: 0x1c1613, roughness: 0.7 });
          const base = new THREE.Mesh(baseGeo, baseMat);
          base.position.y = 0.04;
          rootObj.add(base);

          const ombra = new THREE.Mesh(
            new THREE.PlaneGeometry(1.05, 1.05),
            new THREE.MeshBasicMaterial({ map: ombraTex, transparent: true, depthWrite: false })
          );
          ombra.rotation.x = -Math.PI / 2;
          ombra.position.set(0.08, 0.012, 0.08);
          rootObj.add(ombra);
          // in qualità alta ogni PG porta una piccola luce calda (la torcia di turno è più forte)
          let lume = null;
          if (QUALITA === 'alta' && !state.ridotta && tok.tipo !== 'mostro') {
            lume = new THREE.PointLight(0xffb066, 0.55, 3.2, 1.6);
            lume.position.set(0, 1.0, 0);
            rootObj.add(lume);
          }

          const ringGeo = new THREE.RingGeometry(0.37, 0.44, 24);
          const ringMat = new THREE.MeshBasicMaterial({ color: 0xcfe8d8, side: THREE.DoubleSide });
          const ring = new THREE.Mesh(ringGeo, ringMat);
          ring.rotation.x = -Math.PI / 2;
          ring.position.y = 0.02;
          rootObj.add(ring);

          const tex = createStandeeCanvasTexture(THREE, tok, () => requestRender());
          const standeeGeo = new THREE.PlaneGeometry(0.76, 0.92);
          const standeeMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
          const standee = new THREE.Mesh(standeeGeo, standeeMat);
          standee.position.y = 0.52;
          rootObj.add(standee);

          const hpBg = new THREE.Mesh(
            new THREE.PlaneGeometry(0.68, 0.09),
            new THREE.MeshBasicMaterial({ color: 0x170f0a, side: THREE.DoubleSide })
          );
          hpBg.position.set(0, 0.52, 0.002);
          standee.add(hpBg);

          const hpFill = new THREE.Mesh(
            new THREE.PlaneGeometry(0.64, 0.06),
            new THREE.MeshBasicMaterial({ color: tok.tipo === 'mostro' ? 0xd8343d : 0x3fb59a, side: THREE.DoubleSide })
          );
          hpFill.position.set(0, 0.52, 0.006);
          standee.add(hpFill);

          // alone «tocca a te»: largo e chiaro, visibile anche dall'alto e sopra le celle
          const alone = new THREE.Mesh(
            new THREE.RingGeometry(0.47, 0.62, 32),
            new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.9, depthWrite: false, depthTest: false, side: THREE.DoubleSide })
          );
          alone.rotation.x = -Math.PI / 2;
          alone.position.y = 0.05;
          alone.renderOrder = 9;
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
            targetX: wp.x,
            targetZ: wp.z,
            token: tok
          };
          state.tokenEntries.set(tok.id, entry);
        }

        entry.token = tok;
        entry.targetX = wp.x;
        entry.targetZ = wp.z;

        const baseColor = tok.turno ? 0xc9a25e : (tok.tipo === 'mostro' ? 0xa3141c : 0xcfe8d8);
        entry.base.material.color.setHex(baseColor);
        entry.ring.material.color.setHex(baseColor);
        entry.ring.visible = Boolean(tok.turno);
        entry.alone.visible = Boolean(tok.turno);
        if (tok.turno && torcia.parent !== entry.root) entry.root.add(torcia);

        const maxHp = Math.max(1, tok.maxHp ?? tok.hpMax ?? 1);
        const ratio = Math.max(0, Math.min(1, (tok.hp ?? maxHp) / maxHp));
        entry.hpFill.scale.x = Math.max(0.01, ratio);
        entry.hpFill.visible = ratio > 0;
      }

      // torcia: accesa sulla pedina di turno, spenta se non c'è nessuno di turno
      const diTurno = state.tokens.find((t) => t.turno);
      torcia.intensity = diTurno ? (diTurno.tipo === 'mostro' ? 0.9 : 1.7) : 0;
      torcia.color.setHex(diTurno && diTurno.tipo === 'mostro' ? 0xff6a4a : 0xffa452);

      // Remove stale tokens
      for (const [id, entry] of state.tokenEntries.entries()) {
        if (!activeIds.has(id)) {
          if (torcia.parent === entry.root) { scene.add(torcia); torcia.position.set(0, 1.15, 0); }
          if (entry.ombra) entry.ombra.material.map = null; // la texture dell'ombra è condivisa: non va buttata
          disposeGroup(entry.root);
          tokenGroup.remove(entry.root);
          state.tokenEntries.delete(id);
        }
      }

      requestRender();
    }

    // dove sta la pedina sullo schermo (px, sopra la testa del segnalino): per i numeri di danno
    const vTmp = new THREE.Vector3();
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
        const color = opts.crit ? 0x3fb59a : (opts.fumble ? 0xa3141c : 0xe8e0cb);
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
    let dragDist = 0;
    let lastPinchDist = 0;

    function pulsaCella(cell) {
      const wp = gridToWorld(cell.x, cell.y, state.mappa.cols, state.mappa.rows, TILE_SIZE);
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(TILE_SIZE * 0.92, TILE_SIZE * 0.92),
        new THREE.MeshBasicMaterial({ color: 0xe0c48c, transparent: true, opacity: 0.6, depthWrite: false })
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
        new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.95, depthWrite: false, depthTest: false, side: THREE.DoubleSide })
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

    function handleTap(clientX, clientY) {
      if (!state.mappa) return;
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      const hit = new THREE.Vector3();
      if (!raycaster.ray.intersectPlane(floorPlane, hit)) return;

      const cell = worldToGrid(hit.x, hit.z, state.mappa.cols, state.mappa.rows, TILE_SIZE);
      if (cell.x < 0 || cell.x >= state.mappa.cols || cell.y < 0 || cell.y >= state.mappa.rows) return;

      pulsaCella(cell);
      const tok = state.tokens.find((t) => t.x === cell.x && t.y === cell.y);
      if (tok) onTokenClick(tok);
      else onCellClick(cell);
    }

    function onPointerDown(e) {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) dragDist = 0;
      if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    }

    function onPointerMove(e) {
      const prev = pointers.get(e.pointerId);
      if (!prev) return;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      dragDist += Math.hypot(dx, dy);

      if (pointers.size === 1) {
        const scale = (frustumSize / state.zoom) / (containerEl.clientHeight || 320);
        if (state.vista === 'iso') {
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
        if (lastPinchDist > 0) {
          state.zoomManuale = true;
          state.zoom = Math.max(0.3, Math.min(2.8, state.zoom * (dist / lastPinchDist)));
          updateCameraTransform();
          requestRender();
        }
        lastPinchDist = dist;
      }
    }

    function onPointerUp(e) {
      const wasSingle = pointers.size === 1;
      pointers.delete(e.pointerId);
      lastPinchDist = 0;
      if (wasSingle && dragDist < 8) {
        handleTap(e.clientX, e.clientY);
      }
    }

    function onPointerCancel(e) {
      pointers.delete(e.pointerId);
      lastPinchDist = 0;
    }

    function onWheel(e) {
      e.preventDefault();
      const factor = e.deltaY > 0 ? 0.9 : 1.1;
      state.zoomManuale = true;
      state.zoom = Math.max(0.3, Math.min(2.8, state.zoom * factor));
      updateCameraTransform();
      requestRender();
    }

    function onResize() {
      if (state.disposed) return;
      const w = containerEl.clientWidth || 360;
      const h = containerEl.clientHeight || 320;
      renderer.setSize(w, h);
      if (!state.zoomManuale) state.zoom = zoomAdatto();
      updateCameraTransform();
      requestRender();
    }

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerCancel);
    dom.addEventListener('wheel', onWheel, { passive: false });
    root.addEventListener('resize', onResize);

    updateCameraTransform();
    requestRender();

    return {
      caricaMappa,
      aggiornaPedine,
      aggiornaFog,
      evidenziaCelle,
      posizioneSchermo,
      evidenziaPedina,
      toggleVista,
      getVista() { return state.vista; },
      animaDado3D,
      requestRender,
      dispose() {
        if (state.disposed) return;
        state.disposed = true;
        if (state.rafId) root.cancelAnimationFrame(state.rafId);
        dom.removeEventListener('pointerdown', onPointerDown);
        dom.removeEventListener('pointermove', onPointerMove);
        dom.removeEventListener('pointerup', onPointerUp);
        dom.removeEventListener('pointercancel', onPointerCancel);
        dom.removeEventListener('wheel', onWheel);
        root.removeEventListener('resize', onResize);
        disposeGroup(mapGroup);
        disposeGroup(highlightGroup);
        disposeGroup(tokenGroup);
        disposeGroup(lightGroup);
        disposeGroup(fxGroup);
        state.tokenEntries.clear();
        renderer.dispose();
        if (dom.parentNode) dom.parentNode.removeChild(dom);
      }
    };
  }

  const SQ_BOARD3D = {
    init,
    gridToWorld,
    worldToGrid,
    calcolaColoreFog,
    bordiConfine,
    vistaIniziale,
    sceltaQualita,
    tonoCella,
    proiettaSuSchermo,
    ritaglioRitratto,
    anim: { ritardoOnda, entrataCella, pulsazione, rimbalzo, anelloEvidenza, EVIDENZA_MS, chiaveCelle, ONDA_PASSO_MS, ENTRATA_MS, PULSA_MS, RIMBALZO_MS }
  };

  if (typeof module !== 'undefined') module.exports = SQ_BOARD3D;
  else root.SQ_BOARD3D = SQ_BOARD3D;
})(typeof globalThis !== 'undefined' ? globalThis : this);
