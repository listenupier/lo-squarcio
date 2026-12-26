// Il QR del tavolo si legge davvero? Lo disegna nel browser e lo rilegge con due lettori diversi (jsQR e ZXing),
// a più grandezze, storto, sfocato e poco illuminato.
// Uso: npm i --no-save playwright jsqr @zxing/library pngjs ; node scripts/prova-qr.js
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const { chromium } = require('playwright'), jsQR = require('jsqr'), Z = require('@zxing/library'), { PNG } = require('pngjs');
const LINK = ['https://listenupier.github.io/lo-squarcio/demo-v2/?t=ABCD', 'https://listenupier.github.io/lo-squarcio/?campagna=v2&t=WXYZ'];
const CASI = [
  ['120 px', 120, ''], ['92 px', 92, ''], ['240 px', 240, ''],
  ['240 px storto', 240, 'transform:rotate(17deg)'], ['240 px di sbieco', 240, 'transform:perspective(500px) rotateY(32deg)'],
  ['240 px sfocato', 240, 'filter:blur(1.4px)'], ['240 px al buio', 240, 'filter:brightness(.45) contrast(.7)'],
];
const zxing = (d, w, h) => {
  const g = new Uint8ClampedArray(w * h); for (let i = 0; i < g.length; i++) g[i] = (d[i * 4] * 77 + d[i * 4 + 1] * 150 + d[i * 4 + 2] * 29) >> 8;
  const bmp = new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.RGBLuminanceSource(g, w, h)));
  try { return new Z.QRCodeReader().decode(bmp, new Map([[Z.DecodeHintType.TRY_HARDER, true]])).getText(); } catch (e) { return null; }
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 420, height: 420 }, deviceScaleFactor: 2 });
  await p.setContent('<body style="margin:0;background:#0b0a0c;display:grid;place-items:center;height:100vh"><div id="q"></div></body>');
  for (const f of ['lib/qrcode.js', 'js/qr-tavolo.js']) await p.addScriptTag({ content: fs.readFileSync(path.join(ROOT, f), 'utf8') });
  let male = 0;
  for (const url of LINK) for (const [nome, lato, stile] of CASI) {
    await p.evaluate(([u, l, s]) => { const q = document.getElementById('q'); q.style.cssText = `width:${l}px;height:${l}px;${s}`; q.innerHTML = window.SQ_QR4.disegna(u); }, [url, lato, stile]);
    const im = PNG.sync.read(await p.screenshot()), d = new Uint8ClampedArray(im.data);
    const a = jsQR(d, im.width, im.height)?.data === url, z = zxing(d, im.width, im.height) === url;
    if (!a && !z) male++;
    console.log(`${nome.padEnd(18)} jsQR ${a ? 'sì' : 'NO'}  ZXing ${z ? 'sì' : 'NO'}`);
  }
  await b.close(); console.log(male ? `${male} casi non letti da nessuno dei due` : 'tutti letti'); process.exit(male ? 1 : 0);
})();
