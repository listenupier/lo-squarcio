#!/usr/bin/env node
/* Fotografa le armi 3D rifatte (art/armi3d/<id>_<grado>.glb) e ne fa le figure del negozio, della scheda e dello scontro:
   art/o_<id>.webp (grado 0) e art/o_<id>_1, _2, _3.webp. Stessa inquadratura per i quattro gradi, così si vede che cosa cambia.
   Uso: NODE_PATH=$(npm root -g) node scripts/oggetti3d/foto_armi.js <id> ...   (serve Playwright; three.js e i materiali sono quelli del gioco) */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const R = path.join(__dirname, '..', '..'), IDS = process.argv.slice(2);

/* gira nella pagina: torna le quattro figure in WebP */
async function scatta(id) {
  const CORTE = { spadone: 0.78, stocco: 0.76, spada_lunga: 0.86, scimitarra: 0.92, bastone: 0.6, lancia: 0.5, giavellotto: 0.62, picca: 0.44, tridente: 0.56, maglio: 0.8, arco_lungo: 0.8, alabarda: 0.62, falce_guerra: 0.68, ascia_bipenne: 0.86 }; // in un quadratino un'arma lunga diventa un filo: nella figura si accorcia un po'
  const GIRO = { balestra_mano: -0.42, balestra_leggera: -0.42, balestra_pesante: -0.42 }; // le balestre si guardano dall'alto, non di fianco
  const K = window.SQ_CORPO3D, T = window.THREE, S = 1536, F = 512, tele = (n) => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
  const r = window.__r || (window.__r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })); r.setSize(S, S, false); r.setClearColor(0, 0);
  const testi = window.__t || (window.__t = {}), foto = (n, i, g) => { if (!testi[n]) { const t = new T.Texture(i); t.flipY = g; t.anisotropy = 8; t.needsUpdate = true; testi[n] = t; } return testi[n]; };
  const pose = [], box = new T.Box3();
  for (let g = 0; g < 4; g++) {
    const a = await K.caricaArma(id, g), m = new T.Mesh(K.geometriaArma(T, a, ['arma']), K.materialeArma(T, r, a, 'nuda', foto, {}));
    m.material.envMapIntensity = 1.25; m.rotation.set(0, id in GIRO ? Math.PI + GIRO[id] : Math.PI / 2 - 0.34, 0); m.scale.y = CORTE[id] || 1;
    const o = new T.Group(); o.add(m); o.rotation.z = -Math.PI / 4; o.updateMatrixWorld(true); box.union(new T.Box3().setFromObject(o, true)); pose.push({ o, m });
  }
  const c = box.getCenter(new T.Vector3()), d = box.getSize(new T.Vector3()), l = Math.max(d.x, d.y) * 1.05 / 2, cam = new T.OrthographicCamera(-l, l, l, -l, 0.1, 20); cam.position.set(c.x, c.y, 6);
  const fuori = [];
  for (const [g, { o, m }] of pose.entries()) {
    const s = new T.Scene(); s.add(o);
    const luci = [new T.HemisphereLight(0xcfd3dc, 0x2a2320, 0.45), new T.DirectionalLight(0xfff0dc, 0.9), new T.DirectionalLight(0x8fb0e0, 0.35)]; luci[1].position.set(-7, 9, 3.5); luci[2].position.set(5, -1, 2); s.add(...luci);
    r.render(s, cam); const nitida = tele(F), n = nitida.getContext('2d'); n.imageSmoothingQuality = 'high'; if (!g) n.filter = 'brightness(.82)'; n.drawImage(r.domElement, 0, 0, F, F);
    // seconda foto: solo la lumite, per l'alone
    let alone = null;
    if (m.material.emissiveMap) {
      s.remove(...luci); m.material.envMapIntensity = 0; m.material.needsUpdate = true; r.render(s, cam);
      alone = tele(F); const q = alone.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(r.domElement, 0, 0, F, F);
      const p = q.getImageData(0, 0, F, F); for (let i = 0; i < p.data.length; i += 4) { const v = Math.max(p.data[i], p.data[i + 1], p.data[i + 2]) / 255; p.data[i + 3] *= v * v; } q.putImageData(p, 0, 0);
    }
    const f = tele(F), x = f.getContext('2d');
    if (alone) for (const [b, k] of [[16, 0.75], [5, 0.6]]) { x.filter = `blur(${b}px)`; x.globalAlpha = k; x.drawImage(alone, 0, 0); }
    x.filter = 'none'; x.globalAlpha = 1; x.drawImage(nitida, 0, 0);
    if (alone) { x.globalCompositeOperation = 'lighter'; x.filter = 'blur(3px)'; x.globalAlpha = 0.35; x.drawImage(alone, 0, 0); }
    fuori.push(f.toDataURL('image/webp', 0.88));
  }
  return fuori;
}

(async () => {
  const pagina = '<!doctype html><script src="/lib/three.min.js"></script><script src="/js/mosse3d.js"></script><script src="/js/corpo3d.js"></script>';
  const srv = http.createServer((q, s) => { const u = q.url.split('?')[0]; if (u === '/') { s.writeHead(200, { 'content-type': 'text/html' }); return s.end(pagina); } fs.readFile(path.join(R, path.normalize(u)), (e, b) => { s.writeHead(e ? 404 : 200); s.end(b); }); });
  await new Promise((k) => srv.listen(0, '127.0.0.1', k));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('pageerror', (e) => console.error(e.message));
  await p.goto('http://127.0.0.1:' + srv.address().port + '/');
  const reg = path.join(__dirname, 'potenziate.json'), segni = JSON.parse(fs.readFileSync(reg, 'utf8'));
  for (const id of IDS) {
    const f = (await p.evaluate(scatta, id)).map((u) => Buffer.from(u.split(',')[1], 'base64'));
    f.forEach((d, g) => fs.writeFileSync(path.join(R, 'art', `o_${id}${g ? '_' + g : ''}.webp`), d));
    segni[id] = crypto.createHash('sha1').update(f[0]).digest('hex'); console.log(id, f.map((d) => (d.length >> 10) + ' KB').join(' '));
  }
  fs.writeFileSync(reg, JSON.stringify(Object.fromEntries(Object.entries(segni).sort(([x], [y]) => (x < y ? -1 : 1))), null, 1));
  await b.close(); srv.close();
})();
