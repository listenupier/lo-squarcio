/* I segni lasciati per terra dalle magie, dalle strade e dai nodi (regole: js/dnd5e/segni5e.js), disegnati sul tabellone.
   Ognuno si riconosce dalla forma, non solo dal colore: fiamme, pietre in piedi, crepe rosse, chiarore, cappio.
   Restano fermi: a riposo la mappa non si ridisegna di continuo. Chi chiama: board3d.js, evidenziaCelle. */
(function (root) {
  'use strict';
  const N = 128, TELE = {};
  const caso = (n) => { let a = (n * 2654435761) >>> 0; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; };

  const DISEGNI = {
    // terra spaccata, con il Sangue che scorre nelle crepe
    sete(c, r) {
      const s = c.createRadialGradient(64, 64, 8, 64, 64, 76); s.addColorStop(0, 'rgba(92,6,10,.88)'); s.addColorStop(1, 'rgba(48,4,8,.6)');
      c.fillStyle = s; c.fillRect(0, 0, N, N); c.lineCap = 'round';
      for (let i = 0; i < 7; i++) {
        let x = 64 + (r() - 0.5) * 30, y = 64 + (r() - 0.5) * 30; const a = (i / 7) * 6.283 + r();
        for (const [l, col] of [[7, 'rgba(12,0,2,.9)'], [2.6, 'rgba(255,64,54,.95)']]) { c.strokeStyle = col; c.lineWidth = l; c.beginPath(); c.moveTo(x, y); for (let k = 1; k < 5; k++) c.lineTo(x + Math.cos(a + Math.sin(k * 2 + i) * 0.5) * k * 17, y + Math.sin(a + Math.sin(k * 2 + i) * 0.5) * k * 17); c.stroke(); }
      }
    },
    // lastre spaccate: scaglie di pietra smosse e il vuoto nero nelle fessure
    crepa(c, r) {
      c.fillStyle = 'rgba(8,6,5,.82)'; c.fillRect(0, 0, N, N);
      for (let i = 0; i < 9; i++) {
        const x = 20 + (i % 3) * 44 + (r() - 0.5) * 14, y = 20 + Math.floor(i / 3) * 44 + (r() - 0.5) * 14, g = 15 + r() * 8, v = 86 + r() * 60;
        c.beginPath(); for (let k = 0; k < 6; k++) { const a = k * 1.047 + r() * 0.7; c.lineTo(x + Math.cos(a) * g, y + Math.sin(a) * g); } c.closePath();
        c.fillStyle = `rgb(${v},${v * 0.92},${v * 0.82})`; c.fill(); c.strokeStyle = 'rgba(232,220,196,.5)'; c.lineWidth = 2; c.stroke();
      }
    },
    // un vortice che si apre nel pavimento
    soglia(c) {
      const s = c.createRadialGradient(64, 64, 4, 64, 64, 58); s.addColorStop(0, 'rgba(0,0,0,1)'); s.addColorStop(0.7, 'rgba(38,8,60,.95)'); s.addColorStop(1, 'rgba(150,80,220,0)');
      c.fillStyle = s; c.fillRect(0, 0, N, N); c.lineCap = 'round';
      for (let i = 0; i < 4; i++) { c.beginPath(); for (let k = 0; k < 26; k++) { const a = i * 1.571 + k * 0.13, g = 52 - k * 1.8; c.lineTo(64 + Math.cos(a) * g, 64 + Math.sin(a) * g); } c.strokeStyle = 'rgba(206,150,255,.95)'; c.lineWidth = 4; c.stroke(); }
    },
    // un cerchio d'oro inciso, con la croce di raggi al centro
    sacro(c) {
      const s = c.createRadialGradient(64, 64, 6, 64, 64, 64); s.addColorStop(0, 'rgba(255,220,130,.4)'); s.addColorStop(1, 'rgba(120,80,20,.12)');
      c.fillStyle = s; c.fillRect(0, 0, N, N); c.strokeStyle = 'rgba(255,216,130,.95)'; c.lineWidth = 4;
      for (const r of [54, 42]) { c.beginPath(); c.arc(64, 64, r, 0, 6.283); c.stroke(); }
      for (let i = 0; i < 8; i++) { const a = i * 0.785; c.beginPath(); c.moveTo(64 + Math.cos(a) * 12, 64 + Math.sin(a) * 12); c.lineTo(64 + Math.cos(a) * (i % 2 ? 26 : 40), 64 + Math.sin(a) * (i % 2 ? 26 : 40)); c.stroke(); }
    },
    // il pavimento inciso d'oro da cui sale il confine (i fasci di luce sono in 3D)
    confine(c) {
      const s = c.createRadialGradient(64, 64, 4, 64, 64, 72); s.addColorStop(0, 'rgba(255,214,120,.75)'); s.addColorStop(1, 'rgba(255,170,60,.12)');
      c.fillStyle = s; c.fillRect(0, 0, N, N); c.strokeStyle = 'rgba(255,240,196,.95)'; c.lineWidth = 4;
      for (const g of [50, 30]) { c.beginPath(); c.moveTo(64, 64 - g); c.lineTo(64 + g, 64); c.lineTo(64, 64 + g); c.lineTo(64 - g, 64); c.closePath(); c.stroke(); }
    },
    // tralci spinosi buttati alla rinfusa, più fitti al centro
    rovo(c, r) {
      const s = c.createRadialGradient(64, 64, 10, 64, 64, 70); s.addColorStop(0, 'rgba(10,14,8,.8)'); s.addColorStop(1, 'rgba(10,14,8,.15)');
      c.fillStyle = s; c.fillRect(0, 0, N, N); c.lineCap = 'round';
      for (let i = 0; i < 13; i++) {
        const a = r() * 6.283, x = 64 - Math.cos(a) * 58, y = 64 - Math.sin(a) * 58, b = a + (r() - 0.5) * 1.3, piega = (r() - 0.5) * 70, v = 38 + r() * 34, P = [];
        for (let k = 0; k <= 14; k++) { const u = k / 14, w = Math.sin(u * 3.14) * piega; P.push([x + Math.cos(b) * u * 112 - Math.sin(b) * w, y + Math.sin(b) * u * 112 + Math.cos(b) * w]); }
        for (const [l, col] of [[8, 'rgba(6,8,4,.85)'], [4, `rgb(${v * 1.5},${v * 1.45},${v * 0.7})`]]) { c.strokeStyle = col; c.lineWidth = l; c.beginPath(); for (const q of P) c.lineTo(...q); c.stroke(); }
        c.strokeStyle = 'rgba(214,200,150,.95)'; c.lineWidth = 2; for (let k = 1; k < 14; k += 2) { const d = b + (k % 4 === 1 ? 1.3 : -1.3); c.beginPath(); c.moveTo(...P[k]); c.lineTo(P[k][0] + Math.cos(d) * 9, P[k][1] + Math.sin(d) * 9); c.stroke(); }
      }
    },
    luce(c) {
      const s = c.createRadialGradient(64, 64, 4, 64, 64, 90); s.addColorStop(0, 'rgba(255,226,160,.42)'); s.addColorStop(1, 'rgba(255,196,104,.22)');
      c.fillStyle = s; c.fillRect(0, 0, N, N);
      c.strokeStyle = 'rgba(255,236,190,.5)'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; c.beginPath(); c.moveTo(64 + Math.cos(a) * 18, 64 + Math.sin(a) * 18); c.lineTo(64 + Math.cos(a) * 34, 64 + Math.sin(a) * 34); c.stroke(); }
    },
    // dove cadrà la magia, prima di confermare
    prova(c) {
      c.fillStyle = 'rgba(196,40,30,.5)'; c.fillRect(0, 0, N, N); c.strokeStyle = 'rgba(255,170,140,.95)'; c.lineWidth = 9; c.strokeRect(5, 5, N - 10, N - 10);
    },
    // un cappio con il capo che esce dalla casella
    laccio(c) {
      for (const [l, col, d] of [[13, 'rgba(0,0,0,.6)', 3], [8, '#c9a468', 0], [2, '#f4e2b4', -2]]) {
        c.strokeStyle = col; c.lineWidth = l; c.lineCap = 'round'; c.beginPath(); c.ellipse(60, 58 + d, 34, 28, 0.3, 0, 6.283); c.stroke(); c.beginPath(); c.moveTo(86, 78 + d); c.quadraticCurveTo(98, 100 + d, 122, 104 + d); c.stroke();
      }
    }
  };
  function tela(t, k) {
    const id = t + k;
    if (!TELE[id]) { const q = root.document.createElement('canvas'); q.width = q.height = N; DISEGNI[t](q.getContext('2d'), caso(k + 7)); TELE[id] = q; }
    return TELE[id];
  }

  // la grana della roccia: macchie, venature chiare e la terra ancora attaccata in basso
  function roccia(r) {
    if (TELE.roccia) return TELE.roccia;
    const q = root.document.createElement('canvas'); q.width = q.height = N;
    const c = q.getContext('2d');
    c.fillStyle = '#b3a894'; c.fillRect(0, 0, N, N);
    for (let i = 0; i < 900; i++) { const v = r(); c.fillStyle = v < 0.6 ? `rgba(18,15,13,${0.08 + r() * 0.2})` : `rgba(190,180,160,${0.05 + r() * 0.12})`; const g = 1 + r() * r() * 11; c.fillRect(r() * N, r() * N, g, g * (0.5 + r())); }
    c.lineCap = 'round';
    for (let i = 0; i < 9; i++) { let x = r() * N, y = r() * N; c.strokeStyle = i % 3 ? 'rgba(10,8,7,.75)' : 'rgba(196,186,166,.4)'; c.lineWidth = i % 3 ? 2 : 1; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) c.lineTo(x += (r() - 0.5) * 26, y += 6 + r() * 16); c.stroke(); }
    const t = c.createLinearGradient(0, N * 0.55, 0, N); t.addColorStop(0, 'rgba(20,14,10,0)'); t.addColorStop(1, 'rgba(20,14,10,.9)'); c.fillStyle = t; c.fillRect(0, 0, N, N);
    return (TELE.roccia = q);
  }
  // una pietra alzata dal pavimento, larga quasi quanto la casella, con due schegge ai piedi
  function pietra(THREE, r) {
    const map = new THREE.CanvasTexture(roccia(caso(5)));
    map.encoding = THREE.sRGBEncoding;
    const mat = new THREE.MeshStandardMaterial({ map, roughness: 0.95, metalness: 0, flatShading: true });
    const uno = (alto, largo) => {
      const g = new THREE.CylinderGeometry(0.24, 0.5, 1, 7, 6), p = g.attributes.position, giro = r() * 6, pende = (r() - 0.5) * 0.3;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), w = 0.86 + 0.16 * Math.sin(a * 2 + giro + y * 3) + 0.1 * Math.sin(a * 5 + giro * 3 + y * 11);
        p.setXYZ(i, x * w + (y + 0.5) * pende, y + (y > 0.45 ? Math.cos(a + giro) * 0.09 : 0), z * w);
      }
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat);
      m.scale.set(largo, alto, largo * 0.8); m.position.y = alto / 2 - 0.04; m.rotation.y = r() * 3; m.castShadow = m.receiveShadow = true;
      return m;
    };
    const g = new THREE.Group();
    g.add(uno(1.2 + r() * 0.35, 0.95));
    for (const l of [-1, 1]) { const q = uno(0.22 + r() * 0.3, 0.3); q.position.x = l * 0.36; q.position.z = 0.2 + r() * 0.2; q.rotation.z = -l * 0.25; g.add(q); }
    return g;
  }

  // la campana appesa tra due pali
  function campana(THREE) {
    const g = new THREE.Group(), legno = new THREE.MeshStandardMaterial({ color: 0x5a3d26, roughness: 0.9 }), bronzo = new THREE.MeshStandardMaterial({ color: 0xc08a3e, roughness: 0.38, metalness: 0.55, side: THREE.DoubleSide });
    const asse = (l, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...l), legno); m.position.set(x, y, z); m.castShadow = true; g.add(m); };
    asse([0.09, 1.25, 0.09], -0.4, 0.62, 0); asse([0.09, 1.25, 0.09], 0.4, 0.62, 0); asse([1, 0.1, 0.11], 0, 1.24, 0);
    const forma = [[0.02, 0.52], [0.13, 0.5], [0.18, 0.4], [0.2, 0.2], [0.25, 0.07], [0.32, 0]].map(([x, y]) => new THREE.Vector2(x, y));
    const m = new THREE.Mesh(new THREE.LatheGeometry(forma, 18), bronzo); m.position.y = 0.64; m.castShadow = true; g.add(m);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), bronzo); b.position.y = 0.62; g.add(b);
    return g;
  }
  // le cariche: una scheggia di fulmine per ognuna, attorno alla testa del nemico
  function fulmini(THREE, n) {
    const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: 0x9fd8ff, toneMapped: false, depthTest: false, transparent: true });
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.1), mat); m.scale.y = 2; m.position.set((i - (n - 1) / 2) * 0.27, 1.75, 0.1); m.renderOrder = 9; g.add(m); }
    return g;
  }

  // un germoglio: foglie basse e un bocciolo chiaro
  function germoglio(THREE) {
    const g = new THREE.Group(), verde = new THREE.MeshStandardMaterial({ color: 0x3f5a22, roughness: 0.85 }), palla = new THREE.SphereGeometry(0.16, 10, 6);
    const pezzo = (x, y, z, sx, sy, sz, ry, rz, mat) => { const m = new THREE.Mesh(palla, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(0, ry, rz); m.castShadow = true; g.add(m); };
    for (let i = 0; i < 6; i++) { const a = i * 1.047, l = 0.2 + (i % 2) * 0.07; pezzo(Math.cos(a) * l, 0.11, Math.sin(a) * l, 1.35, 0.22, 0.6, -a, 0.45, verde); }
    pezzo(0, 0.24, 0, 0.3, 1.6, 0.3, 0, 0, verde);
    pezzo(0, 0.52, 0, 0.6, 0.95, 0.6, 0, 0, new THREE.MeshStandardMaterial({ color: 0xd9c98a, emissive: 0x6a5a20, roughness: 0.6 }));
    return g;
  }
  // il confine: fasci di luce che salgono dal pavimento, più forti in basso
  function fasci(THREE, r) {
    if (!TELE.fascio) { const q = root.document.createElement('canvas'); q.width = 8; q.height = N; const c = q.getContext('2d'), s = c.createLinearGradient(0, 0, 0, N); s.addColorStop(0, 'rgba(255,200,100,0)'); s.addColorStop(1, 'rgba(255,214,130,.8)'); c.fillStyle = s; c.fillRect(0, 0, 8, N); TELE.fascio = q; }
    const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(TELE.fascio), transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    for (let i = 0; i < 5; i++) { const h = 0.7 + r() * 0.6, m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, h, 6, 1, true), mat); m.position.set((i % 2 ? 0.26 : -0.26) * (i === 4 ? 0 : 1), h / 2, (i < 2 ? -0.28 : 0.28) * (i === 4 ? 0 : 1)); g.add(m); }
    return g;
  }
  // il conto: una clessidra viola sopra la testa di chi pagherà
  function clessidra(THREE) {
    const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: 0xc79bff, toneMapped: false, depthTest: false, transparent: true });
    for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.22, 4), mat); m.position.set(0, 1.78 + s * 0.1, 0.1); if (s > 0) m.rotation.x = Math.PI; m.renderOrder = 9; g.add(m); }
    return g;
  }

  const chiave = (segni) => (segni || []).map((q) => q.t.slice(0, 3) + q.x + ',' + q.y + (q.a ? '>' + q.a : '') + (q.n || '')).join(' ');
  /* un gruppo con tutti i segni; i fuochi sono gli stessi dei luoghi a stanze (esplora3d.js) */
  function gruppo(THREE, mappa, segni) {
    const g = new THREE.Group(), E3 = root.SQ_ESPLORA3D, posto = (q) => [q.x - (mappa.cols - 1) / 2, q.y - (mappa.rows - 1) / 2];
    const fuochi = segni.filter((q) => q.t === 'brace');
    if (fuochi.length && E3) g.add(E3.fuochi(THREE, mappa, { fuochi }));
    for (const q of segni) {
      const [x, z] = posto(q), k = (q.x * 7 + q.y * 13) % 4;
      if (q.t === 'pietra') { const m = pietra(THREE, caso(q.x * 31 + q.y * 17 + 3)); m.position.x = x; m.position.z = z; g.add(m); }
      if (q.t === 'seme' || q.t === 'conto') { const m = q.t === 'seme' ? germoglio(THREE) : clessidra(THREE); m.position.x = x; m.position.z = z; g.add(m); continue; }
      if (q.t === 'campana' || q.t === 'fulmine') { const c = q.t === 'campana', m = c ? campana(THREE) : fulmini(THREE, q.n); if (c) m.scale.setScalar(1.25); m.position.x = x; m.position.z = z - (c ? 0.3 : 0); g.add(m); continue; }
      if (q.t === 'corda') { // tesa tra i due nemici legati, all'altezza della vita
        const [x2, z2] = posto({ x: q.a[0], y: q.a[1] }), l = Math.hypot(x2 - x, z2 - z) || 0.01;
        for (const [g2, colore] of [[0.055, 0x1a0c08], [0.032, 0xff5a3c]]) {
          const m = new THREE.Mesh(new THREE.CylinderGeometry(g2, g2, l, 6), new THREE.MeshBasicMaterial({ color: colore, toneMapped: false, transparent: true, depthTest: g2 > 0.05 }));
          m.position.set((x + x2) / 2, 0.62, (z + z2) / 2); m.rotation.order = 'YXZ'; m.rotation.set(Math.PI / 2, Math.atan2(x2 - x, z2 - z), 0);
          g.add(m);
        }
        continue;
      }
      if (q.t === 'confine') { const m = fasci(THREE, caso(q.x * 31 + q.y * 17)); m.position.x = x; m.position.z = z; g.add(m); }
      if (!DISEGNI[q.t]) continue;
      const mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(tela(q.t, ['sete', 'crepa', 'rovo'].includes(q.t) ? k : 0)), transparent: true, depthWrite: false, toneMapped: false, blending: q.t === 'luce' ? THREE.AdditiveBlending : THREE.NormalBlending });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(q.t === 'laccio' ? 0.86 : 1, q.t === 'laccio' ? 0.86 : 1), mat);
      m.rotation.x = -Math.PI / 2; m.position.set(x, 0.018, z);
      g.add(m);
    }
    return g;
  }

  const SQ_SEGNI4 = { gruppo, chiave };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ_SEGNI4;
  else root.SQ_SEGNI4 = SQ_SEGNI4;
})(typeof globalThis !== 'undefined' ? globalThis : this);
