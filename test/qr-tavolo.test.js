/* Il QR del tavolo resta un QR vero: il lettore vero e proprio è in scripts/prova-qr.js, qui si controlla ciò che lo renderebbe illeggibile */
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'), vm = require('vm');
const Q = require('../js/qr-tavolo.js'), ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../lib/qrcode.js'), 'utf8'), ctx);
const qrcode = vm.runInContext('qrcode', ctx), LINK = 'https://listenupier.github.io/lo-squarcio/demo-v2/?t=ABCD';
const luce = (h) => { const [r, g, b] = [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };

test('scuro su chiaro, bordo libero di quattro moduli', () => {
  const s = Q.disegna(LINK, qrcode), n = +s.match(/viewBox="-4 -4 (\d+)/)[1] - 8;
  assert.ok(n >= 21); const carta = s.match(/<rect x="-4" y="-4"[^>]*fill="(#\w{6})"/)[1];
  for (const c of [s.match(/<path[^>]*fill="(#\w{6})"/)[1], ...[...s.matchAll(/rx="\.8" fill="(#\w{6})"/g)].map((x) => x[1])]) assert.ok((luce(carta) + 0.05) / (luce(c) + 0.05) > 6, c);
});

test('il segno al centro copre meno moduli di quanti la correzione ne recuperi', () => {
  const q = qrcode(0, 'H'); q.addData(LINK); q.make(); const n = q.getModuleCount();
  const m = Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => q.isDark(y, x)));
  const s = Q.daMatrice(m), r = +s.match(/<circle cx="[\d.]+" cy="[\d.]+" r="([\d.]+)"/)[1];
  assert.ok(Math.PI * (r + 0.35) ** 2 / (n * n) < 0.06);
  let attesi = 0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (m[y][x] && !((x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7)) && Math.hypot(x + 0.5 - n / 2, y + 0.5 - n / 2) >= r + 0.35) attesi++;
  assert.equal((s.match(/<path d="([^"]*)"/)[1].match(/M/g) || []).length, attesi);
});

test('senza generatore o senza indirizzo non rompe la schermata', () => { assert.equal(Q.disegna('', qrcode), ''); assert.equal(Q.disegna(LINK, undefined), ''); });
