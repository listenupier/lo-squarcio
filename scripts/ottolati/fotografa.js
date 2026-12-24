#!/usr/bin/env node
/* Fotografa un modello 3D da 8 lati con la telecamera del gioco: una striscia sola, art/scontro/<nome>-otto.webp.
   Uso: node scripts/ottolati/fotografa.js <modello.glb> <nome> <cartella di three>
   <nome> deve avere già la figura dipinta <nome>-fronte.webp: ne prende tinta e luminosità.
   three serve solo qui (npm i three in una cartella a parte): il gioco non lo scarica.
   Stampa le misure da mettere in OTTO di js/scena4.js. Primo riquadro = guarda chi gioca, poi gira verso destra di 45 gradi alla volta. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const [, , glb, nome, three] = process.argv;
if (!glb || !nome || !three) { console.error('Uso: node scripts/ottolati/fotografa.js <modello.glb> <nome> <cartella di three>'); process.exit(1); }
const arte = path.join(__dirname, '../../art/scontro');
const FILE = { '/': path.join(__dirname, 'pagina.html'), '/modello.glb': glb, '/dipinto.webp': path.join(arte, nome + '-fronte.webp') };
const TIPI = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp' };
const server = http.createServer((q, a) => {
  const u = q.url.split('?')[0], f = FILE[u] || (u.startsWith('/three/') ? path.join(three, path.normalize(u.slice(7))) : '');
  fs.readFile(f, (e, b) => { a.writeHead(e ? 404 : 200, { 'content-type': TIPI[path.extname(f)] || 'application/octet-stream' }); a.end(b); });
});
server.listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const p = await b.newPage(); p.on('pageerror', (e) => console.error(e.message));
    await p.goto(`http://127.0.0.1:${server.address().port}/`); await p.waitForFunction(() => window.fotografa);
    const { immagine, misure } = await p.evaluate(() => window.fotografa()), dati = Buffer.from(immagine.split(',')[1], 'base64');
    fs.writeFileSync(path.join(arte, nome + '-otto.webp'), dati);
    console.log(nome + '-otto.webp', Math.round(dati.length / 1000) + ' KB', JSON.stringify(misure));
  } finally { await b.close(); server.close(); }
});
