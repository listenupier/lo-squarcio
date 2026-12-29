/* Lo specchio della creazione: il corpo 3D che si vedrà nello scontro, dal vivo, mentre si scelgono capelli, pelle e abiti.
   Una tela sola che passa da una schermata all'altra. Si gira trascinando. Dove il 3D non c'è resta la figura dipinta. */
(function (root) {
  'use strict';
  const SGUARDO = -14, FERMO_MS = 1000 / 30, VISTE = { figura: { y: 0.04, alto: 1.12 }, viso: { y: 0.37, alto: 0.4 } };
  let V = null, guasto = false;

  function crea() {
    const T = root.THREE, r = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    r.setClearColor(0, 0); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1;
    if (T.SRGBColorSpace) r.outputColorSpace = T.SRGBColorSpace;
    const scena = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, 0.1, 20), giro = new T.Group();
    const luce = (c, f, x, y, z) => { const l = new T.DirectionalLight(c, f); l.position.set(x, y, z); scena.add(l); };
    luce(0xffe2c0, 1.25, -2.2, 2.6, 3.4); luce(0x8fb0dc, 1.3, 2.8, 1.6, -3); luce(0xffa566, 0.25, 2.6, -0.6, 2.2); scena.add(new T.AmbientLight(0xa8a49e, 0.3), giro);
    const tela = r.domElement; tela.className = 'c5-tela'; tela.setAttribute('role', 'img');
    V = { r, scena, cam, giro, tela, corpo: null, chi: '', vuole: '', angolo: 0.35, vista: 'figura', y: VISTE.figura.y, alto: VISTE.figura.alto, dove: null, prima: 0, giri: 0 };
    let x = null;
    tela.addEventListener('pointerdown', (e) => { x = e.clientX; try { tela.setPointerCapture(e.pointerId); } catch (_) { /* dito già alzato */ } });
    tela.addEventListener('pointermove', (e) => { if (x === null) return; V.angolo += (e.clientX - x) * 0.011; x = e.clientX; });
    for (const n of ['pointerup', 'pointercancel']) tela.addEventListener(n, () => { x = null; });
    tela.addEventListener('webglcontextlost', (e) => { if (!V || V.tela !== tela) return; /* chiuso da noi */ e.preventDefault(); guasto = true; chiudi(); });
    return V;
  }
  function via() {
    if (!V || !V.corpo) return;
    const c = V.corpo; V.giro.remove(c.mesh); c.geo.dispose(); c.mesh.material.map.dispose(); c.mesh.material.dispose(); c.ossa.dispose(); V.corpo = null;
  }
  function chiudi() {
    if (!V) return;
    const v = V; root.cancelAnimationFrame(v.giri); via(); V = null; segnala(v.dove, false); v.tela.remove(); v.r.dispose(); if (v.r.forceContextLoss) v.r.forceContextLoss(); /* i telefoni tengono pochi disegni 3D aperti insieme */
  }
  /* la figura dipinta si nasconde solo quando il corpo c'è davvero */
  const segnala = (dove, si) => { const s = dove && dove.closest('.c5-scena'); if (s) { s.classList.toggle('viva', si); s.classList.toggle('vicina', Boolean(si && V && V.vista === 'viso')); } };

  function disegna(ora) {
    if (!V) return;
    V.giri = root.requestAnimationFrame(disegna);
    if (!V.tela.isConnected) { if (ora - V.prima > 1500) chiudi(); return; } // si è usciti dalla creazione
    if (ora - V.prima < FERMO_MS || root.document.hidden || !V.corpo) return;
    V.prima = ora;
    const K = root.SQ_CORPO3D, L = V.dove.clientWidth, H = V.dove.clientHeight, c = V.corpo, m = VISTE[V.vista];
    if (!L || !H) return;
    if (V.L !== L || V.H !== H) { V.L = L; V.H = H; V.r.setPixelRatio(Math.min(2, root.devicePixelRatio || 1)); V.r.setSize(L, H); V.cam.aspect = L / H; V.cam.setViewOffset(L, H, L * 0.06, 0, L, H); V.cam.updateProjectionMatrix(); }
    const lisci = c.nuovo ? 1 : 0.2; c.nuovo = false;
    // la statura si vede: la macchina da presa inquadra sempre la stessa altezza, i piedi restano a terra
    const alto = V.vista === 'viso' ? m.alto * c.alto : m.alto * 1.34, y = V.vista === 'viso' ? (0.5 + m.y) * c.alto : alto * 0.47;
    V.alto += (alto - V.alto) * lisci; V.y += (y - V.y) * lisci;
    const largo = V.vista === 'viso' ? 0 : Math.max(0, 0.62 * 1.34 / V.cam.aspect - V.alto), d = (V.alto + largo) / 2 / Math.tan(10 * Math.PI / 180);
    V.cam.position.set(0, V.y + d * 0.07, d); V.cam.lookAt(0, V.y, 0);
    V.giro.rotation.y = V.angolo;
    const posa = K.attesa(root.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ora);
    if (posa.testa && posa.testa.length === 3) posa.testa[0] += SGUARDO; // in guardia si guarda la lama, qui si guarda chi sceglie
    K.matrici(K.scheletro(posa, c.chi), c.ossa.boneMatrices); c.ossa.update();
    V.r.render(V.scena, V.cam);
  }

  /* dove = il riquadro della schermata; aspetto = come lo mandano le pedine allo scontro (js/ui.js) */
  function mostra(dove, aspetto, vista) {
    const P = root.SQ_PERSONA3D, R = root.SQ_RICETTA3D, K = root.SQ_CORPO3D, T = root.THREE;
    if (guasto || !P || !R || !K || !T) return false;
    try { if (!V) crea(); } catch (_) { guasto = true; return false; }
    if (V.tela.parentNode !== dove) dove.appendChild(V.tela);
    V.dove = dove; V.vista = VISTE[vista] ? vista : 'figura'; V.tela.setAttribute('aria-label', 'Il tuo personaggio. Trascina per girarlo.');
    if (!V.giri) V.giri = root.requestAnimationFrame(disegna);
    const ric = R.ricetta(aspetto), cosa = P.veste(aspetto, ric, 0), chi = P.nome(cosa), v = V, misura = () => { v.corpo.alto = ric.corpo.alto; v.corpo.mesh.scale.set(ric.corpo.alto * ric.corpo.largo, ric.corpo.alto, ric.corpo.alto * ric.corpo.largo); v.corpo.mesh.position.y = ric.corpo.alto / 2; };
    segnala(dove, Boolean(V.corpo));
    if (v.vuole === chi) { if (v.corpo && v.chi === chi) misura(); return true; }
    v.vuole = chi;
    P.carica(cosa).then((dati) => {
      if (V !== v || v.vuole !== chi) return; // nel frattempo si è scelto altro
      const primo = !v.corpo, geo = P.geometria(T, dati), ossa = K.ossatura(T, dati.chi.nomi), map = new T.Texture(dati.immagine); map.anisotropy = 4; if (T.SRGBColorSpace) map.colorSpace = T.SRGBColorSpace; map.needsUpdate = true;
      via();
      const mesh = K.pelle(T, geo, new T.MeshStandardMaterial({ map, alphaTest: 0.42, side: T.DoubleSide, roughness: 0.72, metalness: 0.04 }), ossa);
      v.corpo = { mesh, geo, ossa, chi: dati.chi, nuovo: primo }; v.chi = chi; v.giro.add(mesh); misura(); segnala(v.dove, true);
    }).catch(() => { if (V === v && v.vuole === chi) { v.vuole = ''; if (!v.corpo) segnala(v.dove, false); } });
    return true;
  }

  root.SQ_SPECCHIO3D = { mostra, chiudi, pronto: () => Boolean(V && V.corpo && V.chi === V.vuole) };
})(typeof globalThis !== 'undefined' ? globalThis : this);
