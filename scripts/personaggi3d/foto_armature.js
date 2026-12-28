#!/usr/bin/env node
/* Le figure delle armature nel negozio e sulla scheda (art/o_<id>.webp): fotografate dagli stessi pezzi 3D che il personaggio ha addosso, senza il corpo.
   Uso: NODE_PATH=$(npm root -g) node scripts/personaggi3d/foto_armature.js [id ...]   (serve Playwright) */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', '..'), D5 = require('../../js/dnd5e/data5e.js');
const IDS = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(D5.ARMATURE).filter((k) => k !== 'scudo');

async function scatta(id) {
  const T = window.THREE, P = window.SQ_PERSONA3D, RI = window.SQ_RICETTA3D, S = 1536, F = 512, SUOI = /^(piastre_(busto|spalle|elmo)|cuoio_(busto|spalle)|conciato|giaco|scaglie|petto|mezza|cotta|strisce)/;
  const a = { razza: 'umano', genere: 'm', classe: 'guerriero', armatura: id }, c = P.veste(a, RI.ricetta(a), 1), [primo, ...altri] = c.pezzi.filter((p) => SUOI.test(p.nome));
  const d = await P.carica({ corpo: c.corpo, base: primo.nome, pelle: { file: '../pezzi/' + (primo.immagine || primo.nome), tinta: primo.tinta }, pezzi: altri }), g = P.geometria(T, d); g.deleteAttribute('skinIndex'); g.computeBoundingBox();
  const r = window.__r || (window.__r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })); r.setSize(S, S, false); r.setClearColor(0, 0); r.outputEncoding = T.sRGBEncoding;
  const t = new T.CanvasTexture(d.immagine); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
  const o = new T.Mesh(g, new T.MeshStandardMaterial({ map: t, side: T.DoubleSide, roughness: 0.62, metalness: 0.15 })), s = new T.Scene(); o.rotation.y = -0.42; s.add(o, new T.HemisphereLight(0xcfd6e4, 0x3a2c22, 0.55)); o.updateMatrixWorld(true);
  for (const [k, f, x, y, z] of [[0xffe6c6, 1.5, -3, 4, 4], [0x8fb0e0, 0.8, 4, 1, -2]]) { const l = new T.DirectionalLight(k, f); l.position.set(x, y, z); s.add(l); }
  const b = new T.Box3().setFromObject(o, true), q = b.getCenter(new T.Vector3()), m = b.getSize(new T.Vector3()), l = Math.max(m.x, m.y) * 1.06 / 2, cam = new T.OrthographicCamera(-l, l, l, -l, 0.1, 20); cam.position.set(q.x, q.y + 0.9, q.z + 6); cam.lookAt(q);
  r.render(s, cam); const f = document.createElement('canvas'); f.width = f.height = F; const x = f.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(r.domElement, 0, 0, F, F); return f.toDataURL('image/webp', 0.88);
}

(async () => {
  const pagina = '<!doctype html>' + ['lib/three.min.js', 'lib/meshopt_decoder.js', 'js/mosse3d.js', 'js/corpo3d.js', 'js/ricetta3d.js', 'js/persona3d.js'].map((s) => `<script src="/${s}"></script>`).join('');
  const srv = http.createServer((q, s) => { const u = q.url.split('?')[0]; if (u === '/') { s.writeHead(200, { 'content-type': 'text/html' }); return s.end(pagina); } fs.readFile(path.join(R, path.normalize(u)), (e, b) => { s.writeHead(e ? 404 : 200); s.end(b); }); });
  await new Promise((k) => srv.listen(0, '127.0.0.1', k));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('pageerror', (e) => console.error(e.message));
  await p.goto('http://127.0.0.1:' + srv.address().port + '/');
  for (const id of IDS) { const d = Buffer.from((await p.evaluate(scatta, id)).split(',')[1], 'base64'); fs.writeFileSync(path.join(R, 'art', `o_${id}.webp`), d); console.log(id, (d.length >> 10) + ' KB'); }
  await b.close(); srv.close();
})();
