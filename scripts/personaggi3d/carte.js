/* Fotografa i mostri 3D dello scontro e ne fa la carta (schede, ordine di turno, bestiario) e la figura piatta per i telefoni lenti:
   così il nemico descritto è lo stesso che si vede sulla mappa.
   Uso: NODE_PATH=$(npm root -g) node scripts/personaggi3d/carte.js cartella [nome ...]   poi: python3 scripts/personaggi3d/carte.py cartella
   Scrive cartella/<nome>-carta.png, -fronte.png, -retro.png (fondo trasparente). */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '../..'), [FUORI, ...NOMI] = process.argv.slice(2);
/* giro: di quanto si volta il mostro sulla carta; su: da quanto in alto si guarda; ora: che momento dell'attesa */
const VISTA = { tuul: { giro: 20, su: 4, ora: 3300 }, base: { giro: 32, su: 10, ora: 900 }, ombrell: { giro: 40, su: 34, ora: 900 }, marchak: { giro: 50, su: 14, ora: 900 }, isvar: { giro: 52, su: 8, ora: 900 }, lurr: { giro: 40, su: 12, ora: 900 }, sodd: { giro: 38, su: 6, ora: 900 } };

const FOTO = async ([nome, vista]) => {
  const THREE = window.THREE, K = window.SQ_CORPO3D, P = window.SQ_PERSONA3D, M = window.SQ_MOSTRI3D, mostro = M.MOSTRI[nome], dati = await P.carica(mostro.cosa);
  const geo = P.geometria(THREE, dati), s = K.ossatura(THREE, dati.chi && dati.chi.nomi), chi = dati.chi;
  const m = M.mossa({ now: vista.ora, seme: 1, chi, mostro }, {}); K.matrici(m.sk || K.scheletro(m, chi), s.boneMatrices); s.update();
  /* la posa si congela nei vertici: servono la misura vera e le ombre */
  const p = geo.attributes.position, n = geo.attributes.normal, qi = geo.attributes.skinIndex, qw = geo.attributes.skinWeight, B = s.boneMatrices, pos = new Float32Array(p.count * 3), nor = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const v = [p.getX(i), p.getY(i), p.getZ(i)], w = [n.getX(i), n.getY(i), n.getZ(i)], I = [qi.getX(i), qi.getY(i), qi.getZ(i), qi.getW(i)], W = [qw.getX(i), qw.getY(i), qw.getZ(i), qw.getW(i)], t = W[0] + W[1] + W[2] + W[3] || 1;
    for (let k = 0; k < 4; k++) if (W[k]) { const o = I[k] * 16, f = W[k] / t; for (let a = 0; a < 3; a++) { pos[i * 3 + a] += f * (B[o + a] * v[0] + B[o + 4 + a] * v[1] + B[o + 8 + a] * v[2] + B[o + 12 + a]); nor[i * 3 + a] += f * (B[o + a] * w[0] + B[o + 4 + a] * w[1] + B[o + 8 + a] * w[2]); } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', geo.attributes.uv); g.setIndex(geo.index);
  const map = new THREE.Texture(dati.immagine); map.flipY = true; map.anisotropy = 8; if (THREE.SRGBColorSpace) map.colorSpace = THREE.SRGBColorSpace; map.needsUpdate = true;
  const alti = [];
  const scatta = (L, H, giro, su, carta) => {
    const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(L, H, false); r.setClearColor(0, 0); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; if (THREE.SRGBColorSpace) r.outputColorSpace = THREE.SRGBColorSpace;
    const S = new THREE.Scene(), o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.62, metalness: 0.05 })); o.castShadow = o.receiveShadow = true; o.rotation.y = giro * Math.PI / 180; S.add(o); o.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(o, true), c = b.getCenter(new THREE.Vector3()), a = su * Math.PI / 180, d = new THREE.Vector3(0, Math.sin(a), Math.cos(a)), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);
    cam.position.copy(c).addScaledVector(d, 10); cam.lookAt(c); cam.updateMatrixWorld(true);
    const v = new THREE.Vector3(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (let i = 0; i < p.count; i++) { v.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).applyMatrix4(o.matrixWorld).applyMatrix4(cam.matrixWorldInverse); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
    const px = Math.min(L / (x1 - x0), H / (y1 - y0)) * 0.97, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; cam.left = cx - L / 2 / px; cam.right = cx + L / 2 / px; cam.top = cy + H / 2 / px; cam.bottom = cy - H / 2 / px; cam.updateProjectionMatrix();
    const luce = (col, f, x, y, z, ombra) => { const l = new THREE.DirectionalLight(col, f); l.position.copy(c).add(new THREE.Vector3(x, y, z)); l.target.position.copy(c); if (ombra) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0008; l.shadow.normalBias = 0.012; Object.assign(l.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 0.1, far: 12 }); } S.add(l, l.target); };
    if (carta) { luce(0xffe2bd, 2.0, -2.6, 3.4, 3.2, true); luce(0x7fa6d8, 2.6, 3, 1.8, -3); luce(0xff9a55, 0.4, 2.6, -1.2, 2); S.add(new THREE.AmbientLight(0x8a90a0, 0.28)); }
    else { luce(0xfff0dc, 1.15, -2, 4, 3, true); luce(0xa8c0e0, 1.0, 3, 2, -3); S.add(new THREE.AmbientLight(0xb0b4c0, 0.6)); }
    r.render(S, cam); const u = r.domElement.toDataURL('image/png'); r.dispose(); r.forceContextLoss(); if (!carta) alti.push((y1 - y0) * mostro.alto * 1.07); return u;
  };
  return { carta: scatta(1092, 1092, vista.giro, vista.su, true), fronte: scatta(1024, 1024, 28, 22, false), retro: scatta(1024, 1024, 208, 22, false), alti };
};

const TIPI = { js: 'text/javascript', css: 'text/css', html: 'text/html', webp: 'image/webp', json: 'application/json' };
const srv = http.createServer((q, r) => fs.readFile(path.join(R, decodeURIComponent(q.url.split('?')[0])), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TIPI[q.url.split('?')[0].split('.').pop()] || 'application/octet-stream' }); r.end(b); })).listen(0, async () => {
  fs.mkdirSync(FUORI, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('pageerror', (e) => console.log(e.message));
  await p.goto(`http://localhost:${srv.address().port}/index.html?locale`); await p.waitForFunction(() => window.SQ_MOSTRI3D && window.THREE);
  const misure = {};
  for (const n of NOMI.length ? NOMI : await p.evaluate(() => Object.keys(window.SQ_MOSTRI3D.MOSTRI))) {
    try { const f = await p.evaluate(FOTO, [n, { ...VISTA.base, ...VISTA[n] }]); misure[n] = f.alti; delete f.alti; for (const k in f) fs.writeFileSync(path.join(FUORI, `${n}-${k}.png`), Buffer.from(f[k].split(',')[1], 'base64')); console.log('ok', n); } catch (e) { console.log('KO', n, e.message.slice(0, 300)); }
  }
  fs.writeFileSync(path.join(FUORI, 'misure.json'), JSON.stringify(misure));
  await b.close(); srv.close();
});
