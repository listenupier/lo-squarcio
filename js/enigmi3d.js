/* Il Baratro — rompicapo delle stanze: la scena. Dieci banchi di pietra, ferro, legno e cera, fatti di sola geometria e delle foto CC0 di art/materiali.
   Regole in js/dnd5e/enigmi5e.js, testi e tasti in js/enigmi.js. Qui dentro non si decide niente: si mostra lo stato che arriva e si dice che cosa ha toccato il dito.
     const s = SQ_ENIGMI3D.apri(canvas, { tocca(mossa), fermo(perché), suona(nome, volume), quadri })
     s.mostra(e, subito)   porta la scena allo stato e
     s.spazio({ x, y, w, h })   il rettangolo dello schermo in cui deve stare il rompicapo
     s.vinto(fine)  s.chiudi()
   Ogni banco: { W, H, incl, mostra, presa, giu?, muovi?, su?, tocca?, tempo?, vinto? }. */
(function (root) {
  'use strict';
  const E5 = typeof module !== 'undefined' ? require('./dnd5e/enigmi5e.js') : root.SQ_ENIGMI5E;

  /* ---- Conti puri, provati in test/enigmi3d.test.js ---- */
  const DENTI = 20;                       // denti per unità di raggio: così due ruote qualunque hanno lo stesso passo
  const denti = (r) => Math.round(r * DENTI);
  /* rotazione di b perché i suoi denti cadano nei vuoti di a */
  function ingrana(a, b, ta) {
    const fi = Math.atan2(b.y - a.y, b.x - a.x), giro = Math.PI * 2, p = (fi - ta) * denti(a.r) / giro;
    return fi + Math.PI - (0.5 - p) * giro / denti(b.r);
  }
  /* angolo più corto da a a b, in tacche di un giro di n */
  const corto = (a, b, n) => { const d = (((b - a) % n) + n) % n; return d > n / 2 ? d - n : d; };
  /* quanto deve stare lontana la telecamera perché W×H stia nel rettangolo, su uno schermo alto alt */
  const distanza = (W, H, q, alt, fov) => { const t = Math.tan(fov / 2) * 2; return Math.max(H * alt / q.h, W * alt / q.w) / t; };
  const PURO = { denti, ingrana, corto, distanza };
  if (typeof module !== 'undefined') { module.exports = PURO; return; }

  const doc = root.document, PI = Math.PI;
  const calmo = () => Boolean(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const morbido = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), frena = (t) => 1 - Math.pow(1 - t, 3);
  const scatto = (t) => { const c = 1.5; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

  /* ---- Segni: sei figure incise, sempre le stesse in tutto il gioco ---- */
  const SEGNI = ['l\'occhio', 'l\'uncino', 'la chiave', 'la campana', 'la goccia', 'la catena'];
  function segno(g, k, x, y, r) {
    g.save(); g.translate(x, y); g.scale(r, r); g.lineWidth = 0.17; g.lineCap = g.lineJoin = 'round'; g.beginPath();
    if (k === 0) { g.moveTo(-0.95, 0); g.quadraticCurveTo(0, -1.05, 0.95, 0); g.quadraticCurveTo(0, 1.05, -0.95, 0); g.stroke(); g.beginPath(); g.arc(0, 0, 0.3, 0, PI * 2); g.fill(); }
    else if (k === 1) { g.arc(0.05, -0.68, 0.2, 0, PI * 2); g.moveTo(0.05, -0.46); g.lineTo(0.05, 0.25); g.arc(-0.3, 0.3, 0.36, 0, PI, false); g.lineTo(-0.44, 0.1); g.stroke(); }
    else if (k === 2) { g.arc(0, -0.5, 0.36, 0, PI * 2); g.moveTo(0, -0.14); g.lineTo(0, 0.9); g.moveTo(0, 0.86); g.lineTo(0.4, 0.86); g.moveTo(0, 0.48); g.lineTo(0.3, 0.48); g.stroke(); }
    else if (k === 3) { g.moveTo(-0.78, 0.5); g.quadraticCurveTo(-0.46, 0.3, -0.46, -0.2); g.arc(0, -0.26, 0.46, PI, 0); g.quadraticCurveTo(0.46, 0.3, 0.78, 0.5); g.closePath(); g.stroke(); g.beginPath(); g.arc(0, 0.76, 0.17, 0, PI * 2); g.fill(); }
    else if (k === 4) { g.moveTo(0, -0.92); g.bezierCurveTo(0.25, -0.4, 0.6, -0.05, 0.6, 0.35); g.arc(0, 0.35, 0.6, 0, PI); g.bezierCurveTo(-0.6, -0.05, -0.25, -0.4, 0, -0.92); g.fill(); }
    else { for (const [a, b] of [[-0.36, -0.36], [0.36, 0.36]]) { g.save(); g.translate(a, b); g.rotate(PI / 4); g.beginPath(); g.ellipse(0, 0, 0.6, 0.33, 0, 0, PI * 2); g.stroke(); g.restore(); } }
    g.restore();
  }
  const tela = (w, h, f) => { const c = doc.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
  const figura = {};
  const segnoURL = (k) => figura[k] || (figura[k] = tela(72, 72, (g) => { g.fillStyle = g.strokeStyle = '#efdfb8'; segno(g, k, 36, 36, 27); }).toDataURL());

  /* ---- Materiali: le foto già in casa ---- */
  const carica = (f) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = f; });
  const foto = {};
  /* -c è il colore; -r sono quattro riquadri grigi: pendenza x, pendenza y, ruvidezza, altezza */
  async function foto1(nome) {
    if (foto[nome]) return foto[nome];
    const [c, r] = await Promise.all([carica(`art/materiali/${nome}-c.webp`), carica(`art/materiali/${nome}-r.webp`)]);
    if (!c || !r) return null;
    const L = 256, g = tela(L * 4, L, (q) => q.drawImage(r, 0, 0, L * 4, L)).getContext('2d').getImageData(0, 0, L * 4, L).data;
    const pezzo = (f) => tela(L, L, (q) => { const d = q.createImageData(L, L); for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const v = f((k) => g[(y * L * 4 + x + k * L) * 4]), i = (y * L + x) * 4; d.data[i] = v[0]; d.data[i + 1] = v[1]; d.data[i + 2] = v[2]; d.data[i + 3] = 255; } q.putImageData(d, 0, 0); });
    return (foto[nome] = { c, n: pezzo((k) => [k(0), k(1), 235]), r: pezzo((k) => [k(2), k(2), k(2)]) });
  }

  function apri(canvas, opz) {
    const T = root.THREE, vivi = [], butta = [], tw = [];
    const tieni = (x) => { butta.push(x); return x; };
    const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.15;
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 80), mondo = new T.Group();
    S.background = new T.Color(0x070605); S.add(mondo);
    let banco = null, tipo = '', stato = null, q = { x: 0, y: 0, w: 1, h: 1 }, chiuso = false, dito = null, guarda = { x: 0, y: 0 }, vista = { x: 0, y: 0 }, prima = 0, pronto = null, ultimo = 0;

    /* riflessi: una stanza buia con una finestra calda e un filo di freddo, senza file */
    (() => {
      const P = new T.PMREMGenerator(R), Z = new T.Scene(), luce = (c, k, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); Z.add(m); };
      Z.background = new T.Color(0x0a0807);
      luce(0xffb060, 9, -5, 5, 4, 3, 3); luce(0xffd9a0, 3, 2, 6, 5, 6, 0.8); luce(0x6f93b8, 2.2, 6, 1, 3, 1.2, 6); luce(0x553318, 1.4, 0, -6, 2, 10, 3);
      S.environment = tieni(P.fromScene(Z, 0.03).texture); P.dispose();
    })();
    S.environment && S.add(new T.HemisphereLight(0x9fb2c8, 0x3a2414, 0.22));
    const chiave = new T.SpotLight(0xffc88a, 150, 60, 0.5, 0.8, 2), brace = new T.PointLight(0xff8a3a, 0, 14, 2), fredda = new T.DirectionalLight(0x7f9fc4, 0.35);
    R.physicallyCorrectLights = true;
    chiave.position.set(-6, 8.5, 11.5); chiave.castShadow = true; chiave.shadow.mapSize.set(1024, 1024); chiave.shadow.bias = -0.0006; chiave.shadow.normalBias = 0.03; chiave.shadow.radius = 5; chiave.shadow.camera.near = 4; chiave.shadow.camera.far = 32;
    fredda.position.set(6, -1, 5); brace.position.set(0, 0, 3);
    S.add(chiave, chiave.target, fredda, brace);

    /* ---- Attrezzi per i banchi ---- */
    const trama = (img, rip, colore) => { const t = tieni(new T.CanvasTexture(img)); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rip, rip); t.anisotropy = 4; if (colore) t.encoding = T.sRGBEncoding; return t; };
    const mat = {};
    async function materiali() {
      const [pie, leg, fer, roc] = await Promise.all(['broken_wall', 'rough_wood', 'metal_plate_02', 'rock_04'].map(foto1));
      const fa = (n, f, rip, { rilievo = 0.8, ...o }, colore = true) => { mat[n] = tieni(new T.MeshStandardMaterial({ ...(f ? { ...(colore ? { map: trama(f.c, rip, true) } : {}), normalMap: trama(f.n, rip), roughnessMap: trama(f.r, rip) } : {}), ...o })); if (f) mat[n].normalScale.set(rilievo, rilievo); };
      fa('muro', pie, 0.16, { color: 0x8d8478, roughness: 1, metalness: 0, envMapIntensity: 0.35 });
      fa('pietra', roc, 0.3, { color: 0xd8cbb4, roughness: 0.95, metalness: 0, envMapIntensity: 0.5 });
      fa('pietra2', roc, 0.24, { color: 0x8f8472, roughness: 1, metalness: 0, envMapIntensity: 0.4 });
      fa('legno', leg, 0.34, { color: 0xb98d62, roughness: 0.85, metalness: 0, envMapIntensity: 0.5 });
      fa('legno2', leg, 0.3, { color: 0x6b4a31, roughness: 0.9, metalness: 0, envMapIntensity: 0.45 });
      fa('ferro', fer, 0.45, { color: 0x4d4a47, roughness: 0.6, metalness: 0.9 }, false);
      fa('ruggine', fer, 0.45, { color: 0x7a4327, roughness: 0.95, metalness: 0.45 }, false);
      fa('ottone', fer, 0.5, { color: 0xd8a34c, roughness: 0.42, metalness: 1 }, false);
      fa('rame', fer, 0.5, { color: 0xb5673c, roughness: 0.5, metalness: 1 }, false);
      fa('osso', null, 1, { color: 0xe2d3ae, roughness: 0.7, metalness: 0 });
      fa('nero', null, 1, { color: 0x0c0a08, roughness: 0.95, metalness: 0, envMapIntensity: 0.2 });
    }
    /* un materiale simile a un altro, che può accendersi da solo */
    const copia = (m, o = {}) => { const c = tieni(m.clone()); for (const k in o) c[k] && c[k].isColor ? c[k].set(o[k]) : (c[k] = o[k]); return c; };
    const mesh = (geo, m, x = 0, y = 0, z = 0, padre = mondo) => { const o = new T.Mesh(tieni(geo), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; padre.add(o); return o; };
    const gruppo = (x = 0, y = 0, z = 0, padre = mondo) => { const g = new T.Group(); g.position.set(x, y, z); padre.add(g); return g; };
    /* sagoma tirata su, con gli spigoli smussati: la luce li disegna. Poggia su z = 0 */
    const solido = (sagoma, alto, sm = 0.04, curve = 8) => { const g = new T.ExtrudeGeometry(sagoma, { depth: Math.max(0.001, alto - sm * 2), bevelEnabled: sm > 0, bevelSize: sm, bevelThickness: sm, bevelOffset: -sm, bevelSegments: 2, curveSegments: curve }); g.translate(0, 0, sm); return g; };
    const rett = (w, h, r = 0.08, cx = 0, cy = 0) => { const s = new T.Shape(), a = cx - w / 2, b = cy - h / 2; s.moveTo(a + r, b); s.lineTo(a + w - r, b); s.quadraticCurveTo(a + w, b, a + w, b + r); s.lineTo(a + w, b + h - r); s.quadraticCurveTo(a + w, b + h, a + w - r, b + h); s.lineTo(a + r, b + h); s.quadraticCurveTo(a, b + h, a, b + h - r); s.lineTo(a, b + r); s.quadraticCurveTo(a, b, a + r, b); return s; };
    const lastra = (w, h, alto, r, sm) => solido(rett(w, h, r), alto, sm);
    const tondo = (r, alto, n = 32, r2 = r) => { const g = new T.CylinderGeometry(r2, r, alto, n); g.rotateX(PI / 2); g.translate(0, 0, alto / 2); return g; };
    const chiodo = (x, y, z, r = 0.07, m = mat.ferro, padre = mondo) => mesh(new T.SphereGeometry(r, 12, 8), m, x, y, z, padre);
    function cornice(W, H, sp, alto, m = mat.legno2) {
      const s = rett(W + sp * 2, H + sp * 2, 0.1); s.holes.push(rett(W, H, 0.05));
      const c = mesh(solido(s, alto, 0.05), m, 0, 0, 0);
      for (const a of [-1, 1]) for (const b of [-1, 1]) { mesh(lastra(sp * 1.5, sp * 1.5, 0.05, 0.05, 0.015), mat.ferro, a * (W / 2 + sp / 2), b * (H / 2 + sp / 2), alto - 0.01); chiodo(a * (W / 2 + sp / 2), b * (H / 2 + sp / 2), alto + 0.03, sp * 0.22); }
      return c;
    }
    const inciso = (w, h, dis, o = {}) => { const t = trama(tela(Math.round(w), Math.round(h), dis), 1, true); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; return tieni(new T.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, ...o })); };
    /* un segno che sembra scavato: scuro, con il bordo basso in luce */
    const targa = (k, lato, x, y, z, padre, colore = '#140d07') => { const m = mesh(new T.PlaneGeometry(lato, lato), inciso(128, 128, (g) => { g.fillStyle = g.strokeStyle = 'rgba(255,226,170,.5)'; segno(g, k, 65, 67, 48); g.fillStyle = g.strokeStyle = colore; segno(g, k, 64, 64, 48); }), x, y, z, padre); m.castShadow = false; return m; };
    const aloneT = tieni(new T.CanvasTexture(tela(128, 128, (g) => { const a = g.createRadialGradient(64, 64, 0, 64, 64, 64); a.addColorStop(0, 'rgba(255,220,160,1)'); a.addColorStop(0.25, 'rgba(255,170,80,.45)'); a.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = a; g.fillRect(0, 0, 128, 128); })));
    const alone = (x, y, z, d, c = 0xffffff, padre = mondo) => { const s = new T.Sprite(tieni(new T.SpriteMaterial({ map: aloneT, color: c, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }))); s.position.set(x, y, z); s.scale.setScalar(d); s.raycast = () => {}; padre.add(s); return s; };

    /* acqua di lumite: scura, increspata, con un filo di luce propria */
    const acquaM = (o) => { const m = new T.MeshStandardMaterial({ color: 0x0b3f3c, emissive: 0x17907f, emissiveIntensity: 0.2, roughness: 0.12, metalness: 0.35, transparent: true, opacity: 0.94, normalMap: mat.pietra.normalMap || null, envMapIntensity: 1.5, ...o }); m.normalScale.set(0.45, 0.45); return tieni(m); };
    /* ---- Movimenti ---- una voce per chiave: la nuova prende il posto della vecchia */
    function anima(chi, ms, f, { curva = morbido, attesa = 0, fine } = {}) {
      const i = tw.findIndex((t) => t.chi === chi);
      if (i >= 0) tw.splice(i, 1);
      if (ms <= 0 || calmo()) { f(1); if (fine) fine(); return; }
      tw.push({ chi, da: performance.now() + attesa, ms, f, curva, fine });
    }
    const vai = (o, p, ms = 260, opz2 = {}) => { const a = o.position.clone(), b = new T.Vector3(p.x ?? a.x, p.y ?? a.y, p.z ?? a.z); if (a.distanceToSquared(b) < 1e-8) return; const su = opz2.salto || 0; anima(o.uuid + 'p', ms, (t) => { o.position.lerpVectors(a, b, t); if (su) o.position.z += Math.sin(Math.min(1, t) * PI) * su; }, opz2); };
    const suona = (n, v) => opz.suona && opz.suona(n, v);
    const nega = (o) => { const x = o.position.x; anima(o.uuid + 'p', 260, (t) => { o.position.x = x + Math.sin(t * PI * 5) * 0.05 * (1 - t); }, { curva: (t) => t }); };
    const K = { get stato() { return stato; } };

    /* ================= I dieci banchi ================= */
    const BANCHI = {
      /* ---- Canali scavati nella pietra ---- */
      tubi(e) {
        const { w, h } = e.d, X = (c) => (c % w) - (w - 1) / 2, Y = (c) => (h - 1) / 2 - Math.floor(c / w), pezzi = [], A = 0.485, C = 0.17, ALTO = 0.3;
        mesh(lastra(w + 0.1, h + 0.1, 0.1, 0.05, 0.02), mat.nero, 0, 0, -0.1);
        cornice(w + 0.08, h + 0.08, 0.26, 0.42, mat.pietra2);
        const pol = (l) => { const s = new T.Shape(); l.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); return s; };
        const arco = (r, da, a) => [...Array(11)].map((_, i) => { const t = da + (a - da) * i / 10; return [A + Math.cos(t) * r, A + Math.sin(t) * r]; });
        const SAGOME = {
          5: [pol([[-A, -A], [-C, -A], [-C, A], [-A, A]]), pol([[C, -A], [A, -A], [A, A], [C, A]])],
          3: [pol([[A, A], ...arco(A - C, PI, PI * 1.5)]), pol([[-A, A], [-A, -A], [A, -A], ...arco(A + C, PI * 1.5, PI)])],
          7: [pol([[-A, -A], [-C, -A], [-C, A], [-A, A]]), pol([[C, C], [A, C], [A, A], [C, A]]), pol([[C, -A], [A, -A], [A, -C], [C, -C]])]
        };
        const GEO = {}, acqua = new T.PlaneGeometry(0.96, 0.96), secco = tieni(new T.MeshStandardMaterial({ color: 0x15100c, roughness: 1 }));
        const bagnato = () => acquaM({ opacity: 0, emissiveIntensity: 0 });
        for (let c = 0; c < w * h; c++) {
          const g = gruppo(X(c), Y(c), 0), k = e.d.k[c], fisso = e.d.fissi.includes(c), m = fisso ? mat.ruggine : mat.pietra;
          g.userData.m = { c }; g.rotation.z = -e.d.g[c] * PI / 2;
          mesh(lastra(0.96, 0.96, 0.06, 0.03, 0), secco, 0, 0, 0, g);
          (GEO[k] = GEO[k] || SAGOME[k].map((s) => solido(s, ALTO, 0.045))).forEach((q2) => mesh(q2, m, 0, 0, 0.04, g));
          if (fisso) for (const a of [-1, 1]) for (const b of [-1, 1]) chiodo(a * 0.36, b * 0.36, ALTO + 0.05, 0.06, mat.ferro, g);
          const a = mesh(acqua, bagnato(), 0, 0, 0.16, g); a.castShadow = false;
          pezzi.push({ g, a, giri: e.d.g[c], pieno: false });
        }
        /* bocca da cui arriva e vasca in cui deve finire */
        const lato = (x, y, dx) => { const s = pol([[-0.45, C], [0.45, C], [0.45, 0.4], [-0.45, 0.4]]), t = pol([[-0.45, -0.4], [0.45, -0.4], [0.45, -C], [-0.45, -C]]); for (const z of [s, t]) mesh(solido(z, 0.5, 0.05), mat.ferro, x + dx * 0.4, y, 0); const f = mesh(new T.PlaneGeometry(0.9, 0.4), bagnato(), x + dx * 0.4, y, 0.18); f.castShadow = false; return f; };
        const ya = (h - 1) / 2 - e.d.da, yb = (h - 1) / 2 - e.d.a, da = lato(-w / 2, ya, -1), a = lato(w / 2, yb, 1);
        const bocca = mesh(new T.TorusGeometry(0.42, 0.1, 10, 28), mat.ottone, -w / 2 - 0.85, yb * 0 + ya, 0.3); bocca.rotation.y = PI / 2.6;
        const vasca = mesh(tondo(0.5, 0.5, 32), mat.ottone, w / 2 + 1, yb, 0), pelo = mesh(new T.CircleGeometry(0.42, 32), bagnato(), w / 2 + 1, yb, 0.51); vasca.castShadow = true;
        const accendi = (o, si, att, sub) => { const d0 = o.material.opacity; anima(o.uuid, sub ? 0 : 260, (t) => { const v = d0 + ((si ? 1 : 0) - d0) * t; o.material.opacity = v; o.material.emissiveIntensity = v * 0.3; o.visible = v > 0.01; }, { attesa: att }); };
        accendi(da, true, 0, true); accendi(a, false, 0, true); accendi(pelo, false, 0, true);
        return {
          W: w + 3.7, H: h + 0.7, incl: 0.2,
          mostra(s, sub) {
            const b = E5.TIPI.tubi.bagnate(s.d);
            pezzi.forEach((p, c) => {
              const giri = p.giri + ((s.d.g[c] - p.giri) % 4 + 4) % 4;
              if (giri !== p.giri) { const x = p.g.rotation.z; p.giri = giri; if (!sub) suona('scala', 0.3); anima(p.g.uuid, sub ? 0 : 240, (t) => { p.g.rotation.z = x + (-giri * PI / 2 - x) * t; p.g.position.z = Math.sin(Math.min(1, t) * PI) * 0.34; }); }
              const si = c in b; if (si !== p.pieno || sub) { p.pieno = si; accendi(p.a, si, sub || !si ? 0 : 200 + b[c] * 60, sub); }
            });
            accendi(a, s.fatto, s.fatto && !sub ? 1000 : 0, sub); accendi(pelo, s.fatto, s.fatto && !sub ? 1200 : 0, sub);
          },
          tocca: (u) => (u.c === undefined ? null : u),
          tempo(t) { pezzi.forEach((p, i) => { if (p.pieno && p.a.material.opacity > 0.9) p.a.material.emissiveIntensity = 0.3 + Math.sin(t * 3 - i * 0.7) * 0.12; }); }
        };
      },

      /* ---- Ferri che scorrono in un telaio ---- */
      catenaccio(e) {
        const N = e.d.n, C0 = -(N - 1) / 2, pz = [], riga = e.d.f[0][2], yr = -C0 - riga;
        mesh(lastra(N + 0.1, N + 0.1, 0.12, 0.04, 0.02), mat.nero, 0, 0, -0.12);
        for (let i = 1; i < N; i++) for (const v of [0, 1]) mesh(new T.BoxGeometry(v ? 0.025 : N, v ? N : 0.025, 0.02), mat.ferro, v ? i - N / 2 : 0, v ? 0 : i - N / 2, 0.005);
        /* telaio aperto a destra, dove il chiavistello deve uscire */
        const sp = 0.34, m = N / 2 + 0.04, su = m + sp - (yr + 0.52), giu = (yr - 0.52) + m + sp;
        for (const [W, H, x, y] of [[N + 0.08 + sp * 2, sp, 0, m + sp / 2], [N + 0.08 + sp * 2, sp, 0, -m - sp / 2], [sp, N + 0.08, -m - sp / 2, 0], [sp, su - sp, m + sp / 2, m - (su - sp) / 2], [sp, giu - sp, m + sp / 2, -m + (giu - sp) / 2]]) if (H > 0.05) mesh(lastra(W, H, 0.62, 0.05, 0.05), mat.legno2, x, y, 0);
        for (const a of [-1, 1]) for (const b of [-1, 1]) chiodo(a * (m + sp / 2), b * (m + sp / 2), 0.64, 0.09);
        const bocca = mesh(lastra(0.9, 1.3, 0.3, 0.1, 0.05), mat.ferro, m + sp + 0.5, yr, -0.02), foro = mesh(lastra(0.6, 0.82, 0.02, 0.05, 0), mat.nero, m + sp + 0.4, yr, 0.29); bocca.receiveShadow = foro.receiveShadow = true;
        const px = (f) => (f[0] ? C0 + f[1] : C0 + f[1] + (f[3] - 1) / 2), py = (f) => (f[0] ? -C0 - f[2] - (f[3] - 1) / 2 : -C0 - f[2]);
        e.d.f.forEach((f, i) => {
          const g = gruppo(px(f), py(f), 0.03), W = f[0] ? 0.88 : f[3] - 0.12, H = f[0] ? f[3] - 0.12 : 0.88, ma = i === 0 ? mat.ottone : i % 3 === 1 ? mat.legno : mat.ferro;
          mesh(lastra(W, H, 0.42, 0.1, 0.06), ma, 0, 0, 0, g);
          if (i === 0) { const an = mesh(new T.TorusGeometry(0.24, 0.07, 10, 24), mat.ottone, W / 2 - 0.42, 0, 0.5, g); an.rotation.x = 0.35; mesh(lastra(0.5, 0.18, 0.06, 0.04, 0.02), mat.ferro, -W / 2 + 0.45, 0, 0.41, g); }
          else if (i % 3 === 1) for (const s of [-1, 1]) { const z = f[3] / 2 - 0.34; mesh(lastra(f[0] ? 0.92 : 0.16, f[0] ? 0.16 : 0.92, 0.46, 0.03, 0.02), mat.ferro, f[0] ? 0 : s * z, f[0] ? s * z : 0, 0, g); chiodo(f[0] ? 0 : s * z, f[0] ? s * z : 0, 0.47, 0.055, mat.ottone, g); }
          else for (let k = 0; k < f[3]; k++) chiodo(f[0] ? 0 : k - (f[3] - 1) / 2, f[0] ? k - (f[3] - 1) / 2 : 0, 0.43, 0.075, mat.ferro, g);
          g.userData.i = i; pz.push(g);
        });
        let pr = null;
        return {
          W: N + 2.1, H: N + 0.9, incl: 0.24, piano: 0.4,
          mostra(s, sub) { s.d.f.forEach((f, i) => { if (!pr || pr.i !== i) vai(pz[i], { x: i === 0 && s.fatto ? px(f) + 1.1 : px(f), y: py(f) }, sub ? 0 : i === 0 && s.fatto ? 620 : 170, { curva: frena }); }); },
          giu(u, p) { if (u.i === undefined) return false; const f = stato.d.f[u.i], [a, b] = E5.TIPI.catenaccio.corsa(stato.d.f, u.i); pr = { i: u.i, v: f[0], p0: f[0] ? p.y : p.x, da: f[f[0] ? 2 : 1], a, b }; return true; },
          muovi(p) { const o = pr, c = Math.max(o.a, Math.min(o.b, o.da + (o.v ? o.p0 - p.y : p.x - o.p0))), f = stato.d.f[o.i].slice(); o.ora = c; f[o.v ? 2 : 1] = c; pz[o.i].position.set(px(f), py(f), 0.06); if (Math.round(c) !== o.t) { if (o.t !== undefined) suona('scala', 0.16); o.t = Math.round(c); } },
          su() { const o = pr, a = Math.round(o.ora ?? o.da); pr = null; pz[o.i].position.z = 0.03; if (a !== o.da) return { i: o.i, a }; this.mostra(stato); return null; }
        };
      },

      /* ---- Tre anelli di pietra con un disegno d'ottone ---- */
      anelli(e) {
        const RAG = [[0.72, 1.44], [1.5, 2.22], [2.28, 3]], an = [], n = e.d.sett, r = E5.caso('anelli' + e.seme);
        mesh(tondo(3.35, 0.3, 64), mat.pietra2, 0, 0, -0.3);
        for (let i = 0; i < n; i++) { const a = PI / 2 - i / n * PI * 2; mesh(tondo(i ? 0.045 : 0.11, 0.1, 10), i ? mat.ferro : mat.ottone, Math.cos(a) * 3.17, Math.sin(a) * 3.17, 0); }
        /* il disegno passa da un anello all'altro: rami storti che partono dall'occhio. Torna intero solo quando sono dritti */
        const PX = 1024, dis = tela(PX, PX, (g) => {
          g.translate(PX / 2, PX / 2); g.scale(PX / 6.2, PX / 6.2); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = 'round';
          let a = -PI / 2;
          for (let i = 0; i < 7; i++) {
            const st = (r() - 0.5) * 0.9, z = i ? 0.09 : 0.2, b = a + st;
            g.lineWidth = z; g.beginPath(); g.moveTo(Math.cos(a) * 0.5, Math.sin(a) * 0.5); g.bezierCurveTo(Math.cos(a + st * 0.9) * 1.3, Math.sin(a + st * 0.9) * 1.3, Math.cos(a - st * 0.7) * 2.1, Math.sin(a - st * 0.7) * 2.1, Math.cos(b) * 2.78, Math.sin(b) * 2.78); g.stroke();
            g.beginPath(); g.arc(Math.cos(b) * 2.78, Math.sin(b) * 2.78, i ? 0.13 : 0.2, 0, PI * 2); g.fill();
            a += PI * 2 / 7 * (0.72 + r() * 0.5);
          }
          g.lineWidth = 0.05; for (const q2 of [1.08, 1.86]) for (let i = 0; i < 5; i++) { const u = r() * 6.3; g.beginPath(); g.arc(0, 0, q2, u, u + 0.5 + r() * 0.9); g.stroke(); }
        });
        const al = tieni(new T.CanvasTexture(dis)); al.anisotropy = 4;
        /* oro battuto nella pietra: la maschera è il disegno */
        const oro = tieni(new T.MeshStandardMaterial({ color: 0xe0aa50, metalness: 1, roughness: 0.36, alphaMap: tieni(new T.CanvasTexture(tela(PX, PX, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, PX, PX); g.drawImage(dis, 0, 0); }))), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, emissive: 0xffa030, emissiveIntensity: 0.12 }));
        RAG.forEach(([a, b], i) => {
          const g = gruppo(0, 0, 0), s = new T.Shape(), f = new T.Path(); s.absarc(0, 0, b, 0, PI * 2); f.absarc(0, 0, a, 0, PI * 2, true); s.holes.push(f);
          mesh(solido(s, 0.42 + (2 - i) * 0.1, 0.05, 48), i === 1 ? mat.pietra2 : mat.pietra, 0, 0, 0, g);
          const geo = new T.RingGeometry(a + 0.05, b - 0.05, 72, 1), p = geo.attributes.position, uv = geo.attributes.uv; for (let k = 0; k < p.count; k++) uv.setXY(k, p.getX(k) / 6.2 + 0.5, p.getY(k) / 6.2 + 0.5);
          const o = mesh(geo, oro, 0, 0, 0.425 + (2 - i) * 0.1, g); o.castShadow = false;
          g.userData.i = i; an.push({ g, tacca: e.d.pos[i] }); g.rotation.z = -e.d.pos[i] / n * PI * 2;
        });
        const mozzo = gruppo(0, 0, 0); mesh(tondo(0.66, 0.72, 40, 0.58), mat.ferro, 0, 0, 0, mozzo); const oc = targa(0, 0.95, 0, 0, 0.725, mozzo, '#f0b04a'); oc.renderOrder = 2;
        let pr = null;
        const ang = (p) => Math.atan2(p.y, p.x), giro = PI * 2 / n;
        const porta = (i, pos, sub) => { const o = an[i], d = corto(o.tacca, pos, n), da = o.g.rotation.z; o.tacca += d; const a = -o.tacca * giro; if (Math.abs(a - da) < 1e-6) return; anima(o.g.uuid, sub ? 0 : 340, (t) => { o.g.rotation.z = da + (a - da) * t; }, { curva: scatto }); };
        return {
          W: 6.9, H: 6.9, incl: 0.3, piano: 0.45,
          mostra(s, sub) { let mosso = false; an.forEach((o, i) => { if (corto(o.tacca, s.d.pos[i], n)) mosso = true; porta(i, s.d.pos[i], sub); }); if (mosso && !sub) suona('a_terra', 0.28); },
          giu(u, p) { if (u.i === undefined) return false; pr = { i: u.i, a: ang(p), somma: 0 }; return true; },
          muovi(p) { const a = ang(p); let d = a - pr.a; if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; pr.a = a; pr.somma += d; const l = Math.max(-giro, Math.min(giro, pr.somma)), o = an[pr.i]; anima(o.g.uuid, 0, () => {}); o.g.rotation.z = -o.tacca * giro + l; for (const [j, v] of stato.d.lega[pr.i]) an[j].g.rotation.z = -an[j].tacca * giro + l * v; },
          su(mosso) {
            const o = pr; pr = null;
            if (mosso && Math.abs(o.somma) < giro * 0.35) { an.forEach((_, i) => { const x = an[i], da = x.g.rotation.z, a = -x.tacca * giro; anima(x.g.uuid, 200, (t) => { x.g.rotation.z = da + (a - da) * t; }); }); return null; }
            return { i: o.i, v: mosso ? (o.somma < 0 ? 1 : -1) : 1 };
          },
          ferma() { an.forEach((x) => { const da = x.g.rotation.z, a = -x.tacca * giro; anima(x.g.uuid, 200, (t) => { x.g.rotation.z = da + (a - da) * t; }); }); },
          vinto() { anima('oro', 900, (t) => { oro.emissiveIntensity = 0.12 + Math.sin(t * PI * 0.75) * 0.9; }); }
        };
      },

      /* ---- Tessere di un affresco ---- */
      mosaico(e) {
        const { w, h } = e.d, L = w === 3 ? 1.5 : 1.25, G = L + 0.05, X = (p) => ((p % w) - (w - 1) / 2) * G, Y = (p) => ((h - 1) / 2 - Math.floor(p / w)) * G, te = [];
        mesh(lastra(w * G + 0.1, h * G + 0.1, 0.1, 0.03, 0), mat.nero, 0, 0, -0.1);
        cornice(w * G + 0.06, h * G + 0.06, 0.3, 0.42);
        const tex = tieni(new T.Texture()); tex.encoding = T.sRGBEncoding; tex.anisotropy = 4;
        const q0 = (opz.quadri || ['art/cap_04.webp']), dip = tieni(new T.MeshStandardMaterial({ map: tex, roughness: 0.75, metalness: 0, envMapIntensity: 0.4, normalMap: mat.pietra.normalMap || null }));
        dip.normalScale.set(0.25, 0.25);
        const attesa = carica(q0[e.d.q % q0.length]).then((i) => { if (!i) return; const Q = 768, r = w / h, iw = Math.min(i.width, i.height * r), ih = iw / r; tex.image = tela(Q, Math.round(Q / r), (g, a, b) => { g.filter = 'brightness(1.45) contrast(1.02) saturate(1.25)'; g.drawImage(i, (i.width - iw) / 2, (i.height - ih) / 2, iw, ih, 0, 0, a, b); }); tex.needsUpdate = true; });
        for (let t = 0; t < w * h; t++) {
          const g = gruppo(0, 0, 0); mesh(lastra(L, L, 0.24, 0.05, 0.035), mat.pietra, 0, 0, 0, g);
          const geo = new T.PlaneGeometry(L - 0.08, L - 0.08), uv = geo.attributes.uv; for (let k = 0; k < 4; k++) uv.setXY(k, ((t % w) + uv.getX(k)) / w, (h - 1 - Math.floor(t / w) + uv.getY(k)) / h);
          mesh(geo, dip, 0, 0, 0.243, g).castShadow = false; te.push(g);
        }
        let scelta = -1, pr = null;
        const posto = (p) => { const x = Math.round(p.x / G + (w - 1) / 2), y = Math.round((h - 1) / 2 - p.y / G); return x >= 0 && y >= 0 && x < w && y < h ? y * w + x : -1; };
        const posa = (s, sub) => s.d.p.forEach((t, p) => { te[t].userData.posto = p; const su = p === scelta ? 0.32 : 0, o = te[t], lontana = Math.hypot(o.position.x - X(p), o.position.y - Y(p)) > 0.1; vai(o, { x: X(p), y: Y(p), z: su }, sub ? 0 : lontana ? 380 : 140, { salto: lontana && !sub ? 0.5 : 0 }); });
        return {
          W: w * G + 0.75, H: h * G + 0.75, incl: 0.16, piano: 0.3, attesa,
          mostra(s, sub) { scelta = -1; posa(s, sub); if (!sub) suona('carta_posa', 0.5); },
          giu(u) { if (u.posto === undefined) return false; pr = { p: u.posto, o: te[stato.d.p[u.posto]] }; return true; },
          muovi(p) { anima(pr.o.uuid + 'p', 0, () => {}); pr.o.position.set(p.x, p.y, 0.5); pr.su = posto(p); },
          su(mosso) {
            const o = pr; pr = null;
            if (mosso) { if (o.su >= 0 && o.su !== o.p) { scelta = -1; return { a: o.p, b: o.su }; } posa(stato); return null; }
            if (scelta < 0 || scelta === o.p) { scelta = scelta === o.p ? -1 : o.p; suona('tocca', 0.4); posa(stato); return null; }
            const a = scelta; scelta = -1; return { a, b: o.p };
          },
          ferma() { scelta = -1; posa(stato); }
        };
      },

      /* ---- Serratura a rulli ---- */
      combinazione(e) {
        const { n, k } = e.d, RR = 1.15, LG = 1.12, rul = [], ruota = PI * 2 / k, W = n * LG;
        const scelta = (e.d.prove.length ? e.d.prove[e.d.prove.length - 1].c : E5.TIPI.combinazione.misure[e.liv].doppi ? Array(n).fill(0) : [...Array(n).keys()]).slice();
        mesh(lastra(W + 1.5, 4.1, 0.5, 0.25, 0.08), mat.ferro, 0, 0, -0.9);
        for (const a of [-1, 1]) { mesh(lastra(0.42, 3.1, 1.25, 0.12, 0.07), mat.ferro, a * (W / 2 + 0.27), 0, -0.5); for (const b of [-1.2, 1.2]) chiodo(a * (W / 2 + 0.27), b, 0.78, 0.1, mat.ottone); }
        /* finestra: due staffe d'ottone tengono la riga che conta */
        for (const b of [-1, 1]) mesh(lastra(W + 0.9, 0.12, 0.12, 0.04, 0.03), mat.ottone, 0, b * 0.64, 1.0);
        for (let i = 0; i < n; i++) {
          const g = gruppo((i - (n - 1) / 2) * LG, 0, 0), o = new T.Group(); g.add(o);
          const cil = new T.CylinderGeometry(RR, RR, LG - 0.1, 48); cil.rotateZ(PI / 2); mesh(cil, i % 2 ? mat.rame : mat.ottone, 0, 0, 0, o);
          for (const a of [-1, 1]) { const b = new T.TorusGeometry(RR, 0.045, 8, 48); b.rotateY(PI / 2); mesh(b, mat.ferro, a * (LG / 2 - 0.06), 0, 0, o); }
          for (let s = 0; s < k; s++) { const t = gruppo(0, 0, 0, o); t.rotation.x = -s * ruota; targa(s, 0.8, 0, 0, RR + 0.012, t); const d = gruppo(0, 0, 0, o); d.rotation.x = -(s + 0.5) * ruota; mesh(new T.BoxGeometry(LG - 0.16, 0.035, 0.03), mat.nero, 0, 0, RR, d); }
          g.userData.r = i; o.rotation.x = scelta[i] * ruota; rul.push({ g, o, t: scelta[i] });
        }
        const occhi = [...Array(n)].map((_, i) => chiodo((i - (n - 1) / 2) * LG, -1.72, -0.36, 0.13, copia(mat.nero, { emissive: 0x000000 })));
        const leva = gruppo(W / 2 + 1.05, -0.2, 0.1); mesh(new T.CylinderGeometry(0.08, 0.11, 1.7, 12), mat.ferro, 0, 0.85, 0, leva); mesh(new T.SphereGeometry(0.24, 20, 14), mat.ottone, 0, 1.75, 0, leva); mesh(tondo(0.3, 0.4, 24), mat.ferro, 0, 0, -0.3, leva); leva.userData.leva = true;
        const gira = (i, d) => { const u = rul[i], da = u.o.rotation.x; u.t += d; scelta[i] = ((u.t % k) + k) % k; suona('gettone', 0.35); anima(u.o.uuid, 220, (t) => { u.o.rotation.x = da + (u.t * ruota - da) * t; }, { curva: scatto }); if (opz.scelta) opz.scelta(scelta.slice()); };
        let pr = null, prove = e.d.prove.length;
        return {
          W: W + 2.9, H: 4.5, incl: 0.1, piano: 1, scelta: () => scelta.slice(),
          mostra(s, sub) {
            const u = s.d.prove[s.d.prove.length - 1];
            if (s.d.prove.length !== prove && !sub) { const nuova = leva.rotation; anima('leva', 460, (t) => { nuova.x = Math.sin(t * PI) * 1.1; }, { curva: (t) => t }); suona(s.fatto ? 'segreto' : 'scudo', 0.5); u.c.forEach((x, i) => { if (scelta[i] !== x) gira(i, corto(scelta[i], x, k)); }); }
            prove = s.d.prove.length;
            /* le spie dicono quante, mai quali: prima quelle al posto giusto */
            if (u) occhi.forEach((o, i) => { const c = i < u.posto ? 0xff8a14 : i < u.posto + u.quasi ? 0xd9cfb6 : 0x000000; o.material.emissive.set(c); o.material.emissiveIntensity = i < u.posto ? 1 : 0.35; });
          },
          giu(u, p) { if (u.leva) { pr = { leva: true }; return true; } if (u.r === undefined) return false; pr = { r: u.r, y: p.y, y0: p.y }; return true; },
          muovi(p) { if (pr.leva) return; while (Math.abs(p.y - pr.y) > 0.75) { const d = p.y > pr.y ? -1 : 1; gira(pr.r, d); pr.y -= d * 0.75; pr.fatto = true; } },
          su(mosso) { const o = pr; pr = null; if (o.leva) return { c: scelta.slice() }; if (!o.fatto && (!mosso || Math.abs(o.y - o.y0) < 0.75)) gira(o.r, o.y0 > 0.25 ? 1 : o.y0 < -0.25 ? -1 : 1); return null; }
        };
      },

      /* ---- Candele su una griglia di ferro ---- */
      lampade(e) {
        const { w, h } = e.d, P = 1.3, X = (c) => ((c % w) - (w - 1) / 2) * P, Y = (c) => ((h - 1) / 2 - Math.floor(c / w)) * P, cn = [], r = E5.caso('cera' + e.seme);
        mesh(lastra(w * P + 0.5, h * P + 0.5, 0.2, 0.15, 0.05), mat.pietra2, 0, 0, -0.2);
        for (let c = 0; c < w * h; c++) { if (c % w < w - 1) mesh(new T.BoxGeometry(P, 0.07, 0.05), mat.ferro, X(c) + P / 2, Y(c), 0.02); if (c + w < w * h) mesh(new T.BoxGeometry(0.07, P, 0.05), mat.ferro, X(c), Y(c) - P / 2, 0.02); }
        const fiammaT = tieni(new T.CanvasTexture(tela(64, 128, (g) => { const f = (s, c0, c1) => { const a = g.createRadialGradient(32, 92, 2, 32, 80, 62 * s); a.addColorStop(0, c0); a.addColorStop(1, c1); g.fillStyle = a; g.beginPath(); g.moveTo(32, 122 - 100 * s - 12); g.bezierCurveTo(32 + 8 * s, 60, 32 + 26 * s, 74, 32 + 18 * s, 102); g.quadraticCurveTo(32, 122, 32 - 18 * s, 102); g.bezierCurveTo(32 - 26 * s, 74, 32 - 8 * s, 60, 32, 122 - 100 * s - 12); g.fill(); }; g.filter = 'blur(2px)'; f(1, 'rgba(255,190,90,1)', 'rgba(255,90,10,.25)'); f(0.66, 'rgba(255,250,220,1)', 'rgba(255,200,90,.5)'); })));
        const cera = mat.osso.color;
        for (let c = 0; c < w * h; c++) {
          const g = gruppo(X(c), Y(c), 0), a = 0.5 + r() * 0.35, ce = copia(mat.osso, { color: cera, emissive: 0xff7a22, emissiveIntensity: 0 });
          mesh(tondo(0.4, 0.09, 28, 0.46), mat.ferro, 0, 0, 0, g); mesh(tondo(0.27, a, 20, 0.24), ce, 0, 0, 0.06, g);
          for (let k = 0; k < 3; k++) { const t = r() * 6.3, l = 0.15 + r() * a * 0.6; mesh(new T.CapsuleGeometry(0.035 + r() * 0.02, l, 3, 6).rotateX(PI / 2), ce, Math.cos(t) * 0.25, Math.sin(t) * 0.25, a - l / 2, g); }
          mesh(tondo(0.018, 0.1, 6), mat.nero, 0, 0, a + 0.05, g);
          const f = new T.Sprite(tieni(new T.SpriteMaterial({ map: fiammaT, blending: T.AdditiveBlending, depthWrite: false, transparent: true, color: new T.Color(1.6, 1.4, 1.2) }))); f.center.set(0.5, 0.06); f.position.set(0, 0, a + 0.1); f.raycast = () => {}; g.add(f);
          const al = alone(0, 0, a + 0.3, 1.5, 0xffffff, g), presa = mesh(tondo(0.5, a + 0.1, 12), mat.nero, 0, 0, 0, g); presa.visible = false; // un bersaglio più largo della candela
          g.userData.m = { c }; cn.push({ g, f, al, ce, a, v: 0, on: null, fase: r() * 9 });
        }
        return {
          W: w * P + 0.8, H: h * P + 1.5, incl: 0.72, buio: true,
          mostra(s, sub) { let n = 0; cn.forEach((q2, c) => { const on = Boolean(s.d.l[c]); if (on === q2.on) return; q2.on = on; if (!sub) n++; const da = q2.v; anima(q2.g.uuid, sub ? 0 : on ? 420 : 220, (t) => { q2.v = da + ((on ? 1 : 0) - da) * t; }, { attesa: sub ? 0 : 60 * (n % 5) }); }); if (n) suona('lanterna', 0.35); },
          tocca: (u) => (u.c === undefined ? null : u),
          tempo(t) {
            let tot = 0;
            for (const q2 of cn) { const z = calmo() ? 1 : 1 + Math.sin(t * 11 + q2.fase) * 0.06 + Math.sin(t * 23 + q2.fase * 3) * 0.04, v = Math.max(0, q2.v); tot += v; q2.f.scale.set(0.34 * v * (2 - z), 0.72 * v * z, 1); q2.f.visible = v > 0.02; q2.al.material.opacity = v * 0.32 * z; q2.ce.emissiveIntensity = v * 0.28 * z; }
            brace.intensity = 4 + tot / cn.length * 38; brace.position.set(0, 0.4, 2.6);
          }
        };
      },

      /* ---- Bilancia ---- */
      bilancia(e) {
        const pesi = e.d.pesi, BR = 2.3, su = gruppo(0, 1.75, 0), pz = [], n = pesi.length, r = E5.caso('fagotto' + e.seme);
        mesh(lastra(8.2, 0.42, 1.7, 0.08, 0.05), mat.legno2, 0, -2.95, -0.7); mesh(lastra(8.2, 0.12, 0.16, 0.04, 0.03), mat.ottone, 0, -2.95, 0.98);
        const col = new T.LatheGeometry([[0.75, 0], [0.75, 0.12], [0.5, 0.22], [0.24, 0.5], [0.16, 1], [0.22, 2.2], [0.13, 2.4], [0.13, 4.3], [0.24, 4.42], [0.05, 4.7]].map((p) => new T.Vector2(...p)), 28); mesh(col, mat.ottone, 0, -2.74, -0.25);
        mesh(solido((() => { const s = new T.Shape(); s.moveTo(-BR - 0.12, 0); s.quadraticCurveTo(-BR * 0.4, 0.12, 0, 0.36); s.quadraticCurveTo(BR * 0.4, 0.12, BR + 0.12, 0); s.quadraticCurveTo(0, -0.16, -BR - 0.12, 0); return s; })(), 0.16, 0.03), mat.ottone, 0, 0, -0.08, su);
        const ago = mesh(new T.ConeGeometry(0.06, 0.9, 8), mat.ferro, 0, 0.75, 0.02, su); ago.castShadow = false; mesh(tondo(0.17, 0.3, 20), mat.ferro, 0, 0.08, -0.15, su);
        /* tacca di mezzo: l'ago la deve toccare */
        for (let i = -3; i <= 3; i++) { const a = PI / 2 - i * 0.12, t = mesh(new T.BoxGeometry(i ? 0.03 : 0.06, i ? 0.12 : 0.24, 0.03), i ? mat.ferro : mat.ottone, Math.cos(a) * 1.38, 1.75 + Math.sin(a) * 1.38, -0.1); t.rotation.z = a - PI / 2; }
        const piatto = (l) => { const g = gruppo(l * BR, 1.75, 0), p = new T.LatheGeometry([[0, 0], [0.7, 0.02], [1.02, 0.14], [1.08, 0.24], [1.0, 0.18], [0.6, 0.08], [0, 0.06]].map((q2) => new T.Vector2(...q2)), 40); mesh(p, mat.ottone, 0, -2.75, 0, g); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + 0.5, A = new T.Vector3(0, -0.02, 0), B = new T.Vector3(Math.cos(a) * 1.02, -2.53, Math.sin(a) * 1.02); mesh(new T.TubeGeometry(new T.LineCurve3(A, B), 1, 0.022, 6), mat.ferro, 0, 0, 0, g); } return g; };
        const sx = piatto(-1), dx = piatto(1);
        /* la cosa da pesare: un fagotto legato */
        const sac = new T.SphereGeometry(0.66, 28, 20), P = sac.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x), k = 1 + Math.sin(a * 5 + y * 3) * 0.05 + (y > 0.3 ? -(y - 0.3) * 0.9 : 0); P.setXYZ(i, x * k, y * (y < 0 ? 0.72 : 1.12), z * k); } sac.computeVertexNormals();
        mesh(sac, copia(mat.legno2, { color: 0xa08a68 }), 0, -2.2, 0, sx); const la = new T.TorusGeometry(0.24, 0.05, 8, 20); la.rotateX(PI / 2); mesh(la, mat.legno, 0, -1.6, 0, sx); mesh(new T.ConeGeometry(0.3, 0.34, 12, 1, true).rotateX(PI), copia(mat.legno2, { color: 0xa08a68, side: T.DoubleSide }), 0, -1.42, 0, sx);
        const RG = (v) => 0.25 + v * 0.028, AL = (v) => 0.36 + v * 0.035, MX = 7.4 / n;
        pesi.forEach((v, i) => {
          const g = gruppo(0, 0, 0), R0 = RG(v), A = AL(v); mesh(new T.CylinderGeometry(R0 * 0.94, R0, A, 28), i % 2 ? mat.rame : mat.ottone, 0, A / 2, 0, g); mesh(new T.CylinderGeometry(R0 * 0.3, R0 * 0.42, 0.12, 16), mat.ferro, 0, A + 0.05, 0, g); mesh(new T.SphereGeometry(R0 * 0.36, 14, 10), mat.ferro, 0, A + 0.18, 0, g);
          /* le tacche: quante sono, tanto pesa */
          const t = mesh(new T.PlaneGeometry(0.46, 0.46), inciso(128, 128, (c) => { const D = [[], [[1, 1]], [[0, 1], [2, 1]], [[0, 2], [1, 0], [2, 2]], [[0, 0], [2, 0], [0, 2], [2, 2]], [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]], [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [2, 2]], [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [0, 2], [1, 2], [2, 2]], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]]][v]; c.fillStyle = '#120b05'; for (const [x, y] of D) { c.beginPath(); c.arc(28 + x * 36, 28 + y * 36, 14, 0, PI * 2); c.fill(); } }), 0, A / 2, R0 + 0.012, g); t.castShadow = false;
          const pr = mesh(new T.BoxGeometry(Math.min(MX * 0.98, 1.05), 1.15, 0.7), mat.nero, 0, 0.45, 0, g); pr.visible = false;
          g.userData.m = { i }; pz.push({ g, su: null });
        });
        const casa = (i) => ({ x: (i - (n - 1) / 2) * MX, y: -2.72, z: 0.55 });
        const posti = (s) => { const l = pesi.map((_, i) => i).filter((i) => s.d.su[i]), out = {}; l.forEach((i, k) => { const f = Math.floor(k / 3), m = Math.min(3, l.length - f * 3); out[i] = { x: ((k % 3) - (m - 1) / 2) * 0.68, y: -2.62, z: 0.5 - f * 0.62 }; }); return out; };
        let ang = 0, vel = 0, meta = 0;
        const applica = () => { su.rotation.z = ang; for (const [g, l] of [[sx, -1], [dx, 1]]) g.position.set(Math.cos(ang) * l * BR, 1.75 + Math.sin(ang) * l * BR, 0); };
        return {
          W: 8.4, H: 6.6, incl: 0.13,
          mostra(s, sub) {
            const p = posti(s);
            pz.forEach((o, i) => { const d = Boolean(s.d.su[i]); if (o.su !== d) { const w = new T.Vector3(); o.g.getWorldPosition(w); (d ? dx : mondo).add(o.g); if (o.su !== null) { o.g.parent.worldToLocal(w); o.g.position.copy(w); suona('gettone', 0.55); } o.su = d; vai(o.g, d ? p[i] : casa(i), sub ? 0 : 420, { salto: 0.9 }); } else if (d) vai(o.g, p[i], sub ? 0 : 260); });
            meta = Math.tanh(-E5.TIPI.bilancia.scarto(s.d) / 7) * 0.3; if (sub) { ang = meta; applica(); }
          },
          tocca: (u) => (u.i === undefined ? null : u),
          tempo(t, dt) { if (calmo()) { ang = meta; vel = 0; } else { vel += (meta - ang) * 26 * dt; vel *= Math.exp(-2.6 * dt); ang += vel * dt; } applica(); }
        };
      },

      /* ---- Ingranaggi ---- */
      ingranaggi(e) {
        const I = E5.TIPI.ingranaggi, LX = 3.1, OX = -(I.W + LX) / 2, OY = I.H / 2, P = (p) => ({ x: OX + p.x, y: OY - p.y });
        mesh(lastra(I.W + 0.2, I.H + 0.2, 0.2, 0.1, 0.04), mat.legno2, OX + I.W / 2, 0, -0.2); mesh(lastra(LX - 0.15, I.H + 0.2, 0.12, 0.1, 0.04), mat.pietra2, OX + I.W + LX / 2 + 0.05, 0, -0.2);
        for (const a of [0.02, I.W - 0.02]) for (const b of [-1, 1]) chiodo(OX + a, b * (I.H / 2), 0.02, 0.09);
        const ruotaG = (r) => {
          const n = denti(r), s = new T.Shape(), a = PI * 2 / n, est = r + 0.05, int = r - 0.065;
          for (let i = 0; i < n; i++) { const t = i * a, q2 = (R0, d) => [Math.cos(t + d * a) * R0, Math.sin(t + d * a) * R0]; if (!i) s.moveTo(...q2(int, -0.3)); s.lineTo(...q2(int, -0.29)); s.lineTo(...q2(est, -0.14)); s.lineTo(...q2(est, 0.14)); s.lineTo(...q2(int, 0.29)); }
          s.closePath();
          const raggi = r > 0.9 ? 5 : 4, m0 = r * 0.36, m1 = r * 0.74; // finestre fra i raggi
          for (let i = 0; i < raggi; i++) { const f = new T.Path(), da = i / raggi * PI * 2 + 0.2, a2 = (i + 1) / raggi * PI * 2 - 0.2; f.absarc(0, 0, m1, da, a2, false); f.absarc(0, 0, m0, a2 - 0.12, da + 0.12, true); f.closePath(); s.holes.push(f); }
          return solido(s, 0.22, 0.02, 10);
        };
        const crea1 = (r, m) => { const g = gruppo(0, 0, 0), o = new T.Group(); g.add(o); mesh(ruotaG(r), m, 0, 0, 0, o); mesh(tondo(r * 0.24, 0.34, 20), mat.ferro, 0, 0, 0, o); const pr = mesh(tondo(Math.max(r, 0.62), 0.2, 16), mat.nero, 0, 0, 0, g); pr.visible = false; return { g, o, r }; };
        const perni = e.d.perni.map((p, i) => { const q2 = P(p), g = gruppo(q2.x, q2.y, 0); mesh(tondo(0.2, 0.05, 20), mat.ferro, 0, 0, 0, g); mesh(tondo(0.1, 0.42, 16), mat.ferro, 0, 0, 0, g); const al = alone(0, 0, 0.35, 1.5, 0xffffff, g), pr = mesh(tondo(0.6, 0.1, 12), mat.nero, 0, 0, 0, g); pr.visible = false; g.userData.perno = i; return { g, al }; });
        const fisse = e.d.fisse.map((f, i) => { const u = crea1(f.r, i ? copia(mat.ruggine, { color: 0x9a4a2c }) : mat.ferro), q2 = P(f); u.g.position.set(q2.x, q2.y, 0.06); if (!i) { mesh(lastra(0.7, 0.16, 0.1, 0.06, 0.03), mat.ottone, 0.3, 0, 0.32, u.o); mesh(tondo(0.1, 0.4, 14), mat.legno, 0.58, 0, 0.36, u.o); } else { u.targa = targa(0, 0.42, 0, 0, 0.35, u.o, '#f0b04a'); } return u; });
        const sciolte = e.d.ruote.map((r, i) => { const u = crea1(r, i % 2 ? mat.rame : mat.ottone); u.g.userData.i = i; return u; });
        const nR = e.d.ruote.length, casa = (i) => { const c = i % 2, f = Math.floor(i / 2), fi = Math.ceil(nR / 2); return { x: OX + I.W + LX / 2 + 0.05 + (c ? 0.72 : -0.72), y: ((fi - 1) / 2 - f) * 1.5 + (c ? -0.18 : 0.18), z: 0.02 }; };
        let pr = null, scelta = -1, gira = null, th = 0, corre = 0;
        const taglia = (u, k) => { const a = u.g.scale.x; if (Math.abs(a - k) > 0.01) anima(u.g.uuid + 's', 200, (t) => u.g.scale.setScalar(a + (k - a) * t)); };
        const posa = (s, sub) => sciolte.forEach((u, i) => { const p = s.d.su[i], q2 = p < 0 ? casa(i) : { ...P(s.d.perni[p]), z: 0.06 }; if (sub) { u.g.scale.setScalar(p < 0 ? 0.62 : 1); } else taglia(u, p < 0 ? (i === scelta ? 0.74 : 0.62) : 1); vai(u.g, { ...q2, z: q2.z + (i === scelta ? 0.4 : 0) }, sub ? 0 : 260); });
        /* le ruote girano come denti veri: ognuna prende l'angolo da quella che la muove */
        const angoli = () => { const l = I.poste(stato.d), id = (o) => (typeof o.id === 'string' ? fisse[+o.id[1]] : sciolte[o.id]), fatti = { f0: th }, fila = [l[0]]; id(l[0]).o.rotation.z = th; while (fila.length) { const a = fila.shift(); for (const b of l) if (!(b.id in fatti) && I.prende(a, b)) { const A = { ...P(a), r: a.r }, B = { ...P(b), r: b.r }; fatti[b.id] = ingrana(A, B, fatti[a.id]); id(b).o.rotation.z = fatti[b.id]; fila.push(b); } } };
        const vicino = (p, i) => { let m = null; stato.d.perni.forEach((q2, k) => { const w = P(q2), d = Math.hypot(w.x - p.x, w.y - p.y); if (d < 0.85 && (!m || d < m.d)) m = { k, d, ok: I.entra(stato.d, i, k) }; }); return m; };
        const luci = (i, k) => perni.forEach((o, j) => { const u = i >= 0 && !stato.d.su.includes(j); o.al.material.opacity = u ? (j === k ? 0.95 : 0.35) : 0; o.al.material.color.set(j === k && !I.entra(stato.d, i, j) ? 0xff3020 : 0xffffff); });
        return {
          W: I.W + LX + 0.5, H: I.H + 0.6, incl: 0.22, piano: 0.3,
          mostra(s, sub) { scelta = -1; luci(-1); posa(s, sub); gira = I.treno(s.d); if (!sub) suona('scudo', 0.3); corre = 1; },
          giu(u) { if (u.i === undefined && u.perno === undefined) return false; pr = u.i !== undefined ? { i: u.i } : { perno: u.perno }; return true; },
          muovi(p) { if (pr.i === undefined) return; const u = sciolte[pr.i]; anima(u.g.uuid + 'p', 0, () => {}); const v = vicino(p, pr.i), q2 = v && v.ok ? P(stato.d.perni[v.k]) : p; u.g.position.set(q2.x, q2.y, 0.5); taglia(u, 1); pr.v = v; pr.fuori = p.x > OX + I.W; luci(pr.i, v ? v.k : -1); },
          su(mosso) {
            const o = pr; pr = null; luci(-1);
            if (o.perno !== undefined) { if (scelta < 0 || mosso) return null; const i = scelta; scelta = -1; return { i, p: o.perno }; }
            if (mosso) { if (o.v && stato.d.su[o.i] !== o.v.k) return { i: o.i, p: o.v.k }; if (!o.v && o.fuori && stato.d.su[o.i] >= 0) return { i: o.i, p: -1 }; posa(stato); return null; }
            if (stato.d.su[o.i] >= 0) return { i: o.i, p: -1 };
            scelta = scelta === o.i ? -1 : o.i; suona('tocca', 0.4); posa(stato); luci(scelta); return null;
          },
          ferma() { scelta = -1; luci(-1); posa(stato); },
          tempo(t, dt) { if (!pr) { const v = gira === null ? 0 : stato.fatto ? 1.7 : 0.35; corre += (v - corre) * Math.min(1, dt * 3); if (!calmo()) th += corre * dt; } angoli(); if (gira === null) fisse[0].o.rotation.z = th + Math.sin(t * 40) * 0.012; }
        };
      },

      /* ---- Scrigno da girare fra le mani ---- */
      scrigno(e) {
        const L = 2.7, M = L / 2, g = gruppo(0, 0, 0), bo = [];
        const cubo = solido(rett(L, L, 0.16), L, 0.12); cubo.translate(0, 0, -M); mesh(cubo, mat.legno2, 0, 0, 0, g);
        /* facce: 0 davanti, 1 destra, 2 dietro, 3 sinistra, 4 sopra, 5 sotto */
        const VOLTI = [[0, 0], [0, PI / 2], [0, PI], [0, -PI / 2], [-PI / 2, 0], [PI / 2, 0]];
        VOLTI.forEach(([rx, ry], f) => {
          const v = gruppo(0, 0, 0, g); v.rotation.set(rx, ry, 0);
          const c = rett(L * 0.96, L * 0.96, 0.12); c.holes.push(rett(L * 0.78, L * 0.78, 0.08)); mesh(solido(c, 0.09, 0.025), mat.ferro, 0, 0, M - 0.02, v);
          for (const a of [-1, 1]) for (const b of [-1, 1]) chiodo(a * L * 0.435, b * L * 0.435, M + 0.07, 0.06, mat.ottone, v);
          const b = gruppo(0, 0.24, M, v), m = copia(mat.ottone, { emissive: 0xff9a30, emissiveIntensity: 0 }); mesh(tondo(0.72, 0.05, 36), mat.ferro, 0, 0, -0.01, b); const t = gruppo(0, 0, 0, b); mesh(tondo(0.6, 0.26, 36, 0.55), m, 0, 0, 0, t); targa(e.d.s[f], 0.8, 0, 0, 0.268, t); b.userData.m = { f }; bo.push({ t, m, giu: null });
          const s = e.d.segni[f];
          if (s) { const o = mesh(new T.PlaneGeometry(1.5, 0.5), inciso(384, 128, (q2) => {
            q2.fillStyle = q2.strokeStyle = '#f2c878'; const fr = (x) => { q2.lineWidth = 9; q2.lineCap = q2.lineJoin = 'round'; q2.beginPath(); q2.moveTo(x - 36, 64); q2.lineTo(x + 32, 64); q2.moveTo(x + 10, 42); q2.lineTo(x + 34, 64); q2.lineTo(x + 10, 86); q2.stroke(); };
            if (s.v === 'posto') for (let i = 0; i <= s.f; i++) q2.fillRect(192 - s.f * 19 + i * 38 - 7, 32, 14, 64); else if (s.v === 'poi') { fr(130); segno(q2, e.d.s[s.f], 250, 64, 42); } else { segno(q2, e.d.s[s.f], 134, 64, 42); fr(250); } }, { metalness: 0.4, emissive: 0x3a2408 }), 0, -0.76, M + 0.012, v); o.castShadow = false; }
        });
        g.rotation.set(0.42, -0.55, 0); let pr = null, vx = 0, vy = 0, n = e.d.premuti.length;
        const Yv = new T.Vector3(0, 1, 0), Xv = new T.Vector3(1, 0, 0), ruota = (a, b) => { g.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(Yv, a)); g.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(Xv, b)); };
        return {
          W: 5, H: 4.9, incl: 0, piano: 1.6, libero: true,
          mostra(s, sub) {
            if (!sub && s.d.premuti.length < n) { suona('scudo', 0.7); anima('scossa', 420, (t) => { mondo.position.x = Math.sin(t * PI * 6) * 0.09 * (1 - t); }, { curva: (t) => t }); } else if (!sub && s.d.premuti.length > n) suona('gettone', 0.7);
            n = s.d.premuti.length;
            bo.forEach((b, f) => { const p = s.d.premuti.includes(f); if (b.giu === p) return; b.giu = p; const da = b.t.position.z, a = p ? -0.17 : 0, e0 = b.m.emissiveIntensity; anima(b.t.uuid, sub ? 0 : 260, (t) => { b.t.position.z = da + (a - da) * t; b.m.emissiveIntensity = e0 + ((p ? 0.4 : 0) - e0) * t; }); });
          },
          giu(u, p, px2) { pr = { u, x: px2.x, y: px2.y }; vx = vy = 0; return true; },
          muovi(p, px2) { const k = 0.0095; vy = (px2.x - pr.x) * k; vx = (px2.y - pr.y) * k; pr.x = px2.x; pr.y = px2.y; ruota(vy, vx); },
          su(mosso) { const u = pr.u; pr = null; if (mosso) return null; vx = vy = 0; return u.f === undefined ? null : { f: u.f }; },
          tempo(t, dt) { if (!pr && !calmo() && Math.abs(vx) + Math.abs(vy) > 0.0004) { ruota(vy, vx); const k = Math.exp(-4 * dt); vx *= k; vy *= k; } }
        };
      },

      /* ---- Ampolle ---- */
      ampolle(e) {
        const { cap, meta } = e.d, U = 3.5 / Math.max(...cap), RG = 0.72, P = 2.15, am = [], FO = 0.1;
        mesh(lastra(7.4, 0.5, 2, 0.08, 0.05), mat.legno2, 0, -2.35, -1); mesh(lastra(7.4, 4.6, 0.2, 0.1, 0.04), mat.pietra2, 0, 0.1, -1.25);
        const vetro = tieni(new T.MeshPhysicalMaterial({ color: 0xbfd6cf, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false, envMapIntensity: 1.6 })), orlo = tieni(new T.MeshStandardMaterial({ color: 0xcfe4dc, roughness: 0.1, transparent: true, opacity: 0.55, envMapIntensity: 1.6 }));
        const liq = () => acquaM({ emissiveIntensity: 0.16 });
        cap.forEach((c, i) => {
          const g = gruppo((i - 1) * P, -2.08, 0), o = new T.Group(), A = c * U; g.add(o);
          const l = mesh(new T.CylinderGeometry(RG - 0.06, RG - 0.06, 1, 32).translate(0, 0.5, 0), liq(), 0, FO, 0, o), v = mesh(new T.CylinderGeometry(RG, RG, A + 0.35, 36, 1, true), vetro, 0, FO + (A + 0.35) / 2, 0, o); v.renderOrder = 3; v.castShadow = false;
          mesh(new T.TorusGeometry(RG, 0.045, 10, 40).rotateX(PI / 2), orlo, 0, FO + A + 0.35, 0, o); mesh(new T.CylinderGeometry(RG + 0.05, RG + 0.12, FO, 36), mat.ferro, 0, FO / 2, 0, o);
          for (let k = 1; k <= c; k++) { const m = k === meta, t = new T.TorusGeometry(RG + 0.008, m ? 0.032 : 0.011, 6, m ? 40 : 14, m ? PI * 2 : 0.7).rotateX(PI / 2); if (!m) t.rotateY(-PI / 2 + 0.35 + PI); const q2 = mesh(t, m ? copia(mat.ottone, { emissive: 0xff9a30, emissiveIntensity: 0.5 }) : mat.osso, 0, FO + k * U, 0, o); q2.castShadow = false; }
          const pr = mesh(new T.CylinderGeometry(P * 0.47, P * 0.47, 4.4, 10), mat.nero, 0, 2.1, 0, g); pr.visible = false;
          g.userData.v = i; am.push({ g, o, l, q: e.d.q[i], A });
        });
        const flusso = mesh(new T.CylinderGeometry(0.06, 0.045, 1, 8).translate(0, -0.5, 0), liq(), 0, 0, 0); flusso.visible = false; flusso.castShadow = false;
        const livello = (a, q2) => { a.q = q2; a.l.scale.y = Math.max(0.001, q2 * U); a.l.visible = q2 > 0.01; };
        let pr = null, scelta = -1;
        const casa = (i) => ({ x: (i - 1) * P, y: -2.08, z: 0 }), posa = () => am.forEach((a, i) => { a.o.rotation.z = 0; vai(a.g, { ...casa(i), y: -2.08 + (i === scelta ? 0.3 : 0), z: i === scelta ? 0.4 : 0 }, 200); });
        return {
          W: 7.6, H: 5.3, incl: 0.1, piano: 0.7,
          mostra(s, sub) {
            scelta = -1; const da = am.findIndex((a, i) => s.d.q[i] < a.q), a = am.findIndex((o, i) => s.d.q[i] > o.q);
            if (sub || da < 0 || a < 0 || calmo()) { s.d.q.forEach((q2, i) => livello(am[i], q2)); posa(); return; }
            const A = am[da], B = am[a], l = a > da || (a === da + 1) ? -1 : 1, q0 = A.q, q1 = B.q, f0 = s.d.q[da], f1 = s.d.q[a], x = casa(a).x + l * (RG + 0.72), y = -2.08 + Math.max(0, B.A - A.A) * 0.75 + 1.1, p0 = A.g.position.clone();
            suona('corrente', 0.3);
            anima('versa', 1250, (t) => {
              const u = Math.min(1, t / 0.28), z = Math.min(1, Math.max(0, (t - 0.28) / 0.46)), f = Math.max(0, (t - 0.76) / 0.24), k = morbido(u) * (1 - morbido(f));
              A.g.position.set(p0.x + (x - p0.x) * morbido(u) + (casa(da).x - x) * morbido(f), p0.y + (y - p0.y) * morbido(u) + (-2.08 - y) * morbido(f), 0.5 * k); A.o.rotation.z = l * k * 1.05;
              livello(A, q0 + (f0 - q0) * z); livello(B, q1 + (f1 - q1) * z);
              flusso.visible = z > 0.02 && z < 0.98; if (flusso.visible) { const w = new T.Vector3(-l * RG, FO + A.A + 0.35, 0); A.o.localToWorld(w); mondo.worldToLocal(w); flusso.position.set(casa(a).x + l * 0.25, w.y, w.z); flusso.scale.y = Math.max(0.1, w.y - (-2.08 + FO + B.q * U)); }
            }, { curva: (t) => t, fine: () => { flusso.visible = false; posa(); } });
          },
          giu(u) { if (u.v === undefined || tw.some((t) => t.chi === 'versa')) return false; pr = { v: u.v }; return true; },
          muovi(p) { const a = am[pr.v]; anima(a.g.uuid + 'p', 0, () => {}); a.g.position.set(p.x, Math.max(-2.08, p.y - 1.6), 0.9); pr.su = Math.max(0, Math.min(2, Math.round(p.x / P + 1))); },
          su(mosso) { const o = pr; pr = null; if (mosso) { if (o.su !== o.v) return { da: o.v, a: o.su }; posa(); return null; } if (scelta < 0 || scelta === o.v) { scelta = scelta === o.v ? -1 : o.v; suona('tocca', 0.4); posa(); return null; } const da = scelta; scelta = -1; return { da, a: o.v }; },
          ferma() { scelta = -1; posa(); }
        };
      }
    };

    /* ---- Il dito ---- */
    const raggio = new T.Raycaster(), piano = new T.Plane(new T.Vector3(0, 0, 1), 0), pu = new T.Vector2();
    const mira = (ev) => { const b = canvas.getBoundingClientRect(); pu.set((ev.clientX - b.left) / b.width * 2 - 1, 1 - (ev.clientY - b.top) / b.height * 2); raggio.setFromCamera(pu, cam); };
    const inPiano = () => { piano.constant = -(banco.piano || 0.2); const p = new T.Vector3(), l = raggio.ray.clone().applyMatrix4(mondo.matrixWorld.clone().invert()); return l.intersectPlane(piano, p) || p; };
    function sotto() {
      for (const h of raggio.intersectObjects(mondo.children, true)) { for (let o = h.object; o && o !== mondo; o = o.parent) { const u = o.userData; if (u.m) return { ...u.m }; if (['i', 'v', 'posto', 'perno', 'r', 'leva'].some((k) => u[k] !== undefined)) return u; } if (h.object.visible && banco.libero) return {}; }
      return {};
    }
    const manda = (m) => { if (!m) return; if (opz.tocca(m) === false && banco.ferma) banco.ferma(); };
    function giu(ev) {
      if (!banco || dito || stato.fatto) return;
      ev.preventDefault(); mira(ev);
      const u = sotto(), p = inPiano();
      dito = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, mosso: false, u, tiene: banco.giu ? banco.giu(u, p, { x: ev.clientX, y: ev.clientY }) : false };
      try { canvas.setPointerCapture(ev.pointerId); } catch (x) { /* dita simulate */ }
    }
    function muove(ev) {
      const b = canvas.getBoundingClientRect();
      if (ev.pointerType === 'mouse') guarda = { x: (ev.clientX - b.left) / b.width - 0.5, y: (ev.clientY - b.top) / b.height - 0.5 };
      if (!dito || ev.pointerId !== dito.id) { if (ev.pointerType === 'mouse' && banco && !stato.fatto) { mira(ev); const u = sotto(); canvas.style.cursor = Object.keys(u).length ? 'pointer' : banco.libero ? 'grab' : 'default'; } return; }
      if (!dito.mosso && Math.hypot(ev.clientX - dito.x, ev.clientY - dito.y) < 9) return;
      dito.mosso = true;
      if (dito.tiene) { mira(ev); banco.muovi(inPiano(), { x: ev.clientX, y: ev.clientY }); }
    }
    function su(ev) {
      if (!dito || ev.pointerId !== dito.id) return;
      const d = dito; dito = null;
      if (d.tiene) { if (ev.type === 'pointercancel') { banco.su(true); if (banco.ferma) banco.ferma(); else banco.mostra(stato); return; } manda(banco.su(d.mosso)); } else if (!d.mosso && ev.type === 'pointerup' && banco.tocca) manda(banco.tocca(d.u));
    }
    canvas.addEventListener('pointerdown', giu); canvas.addEventListener('pointermove', muove); canvas.addEventListener('pointerup', su); canvas.addEventListener('pointercancel', su);

    /* ---- Telecamera e disegno ---- */
    function misura() {
      const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
      R.setPixelRatio(Math.min(root.devicePixelRatio || 1, 2)); R.setSize(w, h, false);
      cam.aspect = w / h;
      /* il centro del rompicapo cade al centro del rettangolo libero, non dello schermo */
      cam.setViewOffset(w, h, w / 2 - (q.x + q.w / 2), h / 2 - (q.y + q.h / 2), w, h);
      cam.updateProjectionMatrix();
    }
    function inquadra() {
      if (!banco) return;
      const h = canvas.clientHeight || 1, fov = cam.fov * PI / 180, d = distanza(banco.W, banco.H * Math.cos(banco.incl) + Math.sin(banco.incl) * 0.9, q, h, fov) + 0.5, k = banco.libero ? 0.15 : 1, a = -banco.incl + vista.y * 0.16 * k, b = vista.x * 0.17 * k;
      cam.position.set(Math.sin(b) * d, Math.sin(a) * d, Math.cos(a) * Math.cos(b) * d); cam.up.set(0, 1, 0); cam.lookAt(0, 0, 0);
    }
    function disegna(ora) {
      if (chiuso) return;
      prima = root.requestAnimationFrame(disegna);
      if (!banco || ora - ultimo < (tw.length || dito ? 0 : 30)) return; // da fermi bastano 30 quadri al secondo
      quadro(ora);
    }
    function quadro(ora) {
      const dt = Math.min(0.05, (ora - ultimo) / 1000 || 0.016), t = ora / 1000; ultimo = ora;
      for (const w of tw.slice()) { const k = (performance.now() - w.da) / w.ms; if (k < 0) continue; w.f(k >= 1 ? 1 : w.curva(k)); if (k >= 1) { const i = tw.indexOf(w); if (i >= 0) tw.splice(i, 1); if (w.fine) w.fine(); } }
      const mx = calmo() ? 0 : guarda.x || Math.sin(t * 0.35) * 0.16, my = calmo() ? 0 : guarda.y || Math.sin(t * 0.27) * 0.12, z = Math.min(1, dt * 3);
      vista.x += (mx - vista.x) * z; vista.y += (my - vista.y) * z;
      if (banco.tempo) banco.tempo(t, dt);
      chiave.intensity = (banco.buio ? 60 : 420) * (calmo() ? 1 : 1 + Math.sin(t * 9) * 0.015 + Math.sin(t * 17.3) * 0.012);
      inquadra(); R.render(S, cam);
    }

    async function mostra(e, sub) {
      if (!banco || tipo !== e.tipo + e.liv + e.seme) {
        stato = e; tipo = e.tipo + e.liv + e.seme;
        await (pronto = pronto || materiali());
        if (chiuso) return;
        const m = mesh(new T.PlaneGeometry(60, 40), mat.muro, 0, 0, -1.4, S); m.castShadow = false; const uv = m.geometry.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) * 60, uv.getY(i) * 40);
        const b = BANCHI[e.tipo](e); if (b.attesa) await b.attesa;
        if (chiuso) return;
        banco = b; misura(); b.mostra(stato, true); vivi.push(b);
        if (opz.pronto) opz.pronto();
        return;
      }
      stato = e; banco.mostra(e, sub);
    }
    R.setClearColor(0x070605, 1); prima = root.requestAnimationFrame(disegna);
    return {
      mostra, quadro, banco: () => banco, camera: cam, mondo,
      spazio(r) { q = r; misura(); },
      nega() { if (banco) { const x = mondo; anima('scossa', 300, (t) => { x.position.x = Math.sin(t * PI * 5) * 0.06 * (1 - t); }, { curva: (t) => t }); if (banco.ferma) banco.ferma(); else banco.mostra(stato); } },
      scelta: () => (banco && banco.scelta ? banco.scelta() : null),
      vinto() { if (banco && banco.vinto) banco.vinto(); const da = brace.intensity; brace.position.set(0, 0, 3.4); anima('lampo', 1300, (t) => { brace.intensity = da + Math.sin(t * PI) * 90; }, { curva: frena }); },
      chiudi() { chiuso = true; root.cancelAnimationFrame(prima); for (const x of butta) if (x && x.dispose) x.dispose(); R.dispose(); if (R.forceContextLoss) R.forceContextLoss(); }
    };
  }
  root.SQ_ENIGMI3D = { ...PURO, SEGNI, segnoURL, apri };
})(typeof globalThis !== 'undefined' ? globalThis : this);
