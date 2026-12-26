/* Codice QR del tavolo nello stile del gioco: segni d'inchiostro su pergamena, occhi col cuore cremisi, la voragine al centro.
   Resta un QR normale: scuro su chiaro, bordo libero di quattro moduli e correzione alta, perché il centro è coperto.
   Lo leggono jsQR e ZXing anche a 120 px (test/qr-tavolo.test.js, scripts/prova-qr.js). */
(function (root) {
  'use strict';
  const CARTA = '#e4dac2', INCHIOSTRO = '#17120e', CREMISI = '#7d151c', BORDO = 4, LATO = 0.94, CURVA = 0.3;
  const n2 = (x) => Math.round(x * 100) / 100;
  /* m = matrice di vero/falso; il disegno è in unità di modulo */
  function daMatrice(m) {
    const n = m.length, t = n + BORDO * 2, C = n / 2, R = Math.max(3, Math.floor(n * 0.2) / 2);
    const occhio = (x, y) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
    const centro = (x, y) => Math.hypot(x + 0.5 - C, y + 0.5 - C) < R + 0.35;
    const g = (1 - LATO) / 2, r = CURVA, l = LATO - 2 * r;
    let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (!m[y][x] || occhio(x, y) || centro(x, y)) continue;
      d += `M${n2(x + g + r)} ${n2(y + g)}h${n2(l)}q${r} 0 ${r} ${r}v${n2(l)}q0 ${r} -${r} ${r}h-${n2(l)}q-${r} 0 -${r} -${r}v-${n2(l)}q0 -${r} ${r} -${r}z`;
    }
    const occhi = [[0, 0], [n - 7, 0], [0, n - 7]].map(([x, y]) => `<rect x="${x + 0.5}" y="${y + 0.5}" width="6" height="6" rx="1.5" fill="none" stroke="${INCHIOSTRO}"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx=".8" fill="${CREMISI}"/>`).join('');
    /* la voragine: archi che scendono verso un punto solo */
    const arco = (k, w) => `<ellipse cx="${C}" cy="${n2(C - R * 0.42 + R * 0.95 * (1 - k))}" rx="${n2(R * 0.8 * k)}" ry="${n2(R * 0.3 * k)}" fill="none" stroke="${CARTA}" stroke-width="${n2(w * R)}"/>`;
    const segno = `<circle cx="${C}" cy="${C}" r="${R}" fill="${INCHIOSTRO}"/>${arco(1, 0.09)}${arco(0.7, 0.08)}${arco(0.42, 0.07)}<circle cx="${C}" cy="${n2(C + R * 0.56)}" r="${n2(R * 0.13)}" fill="#b3252e"/>`;
    return `<svg class="qr4" viewBox="${-BORDO} ${-BORDO} ${t} ${t}" role="img" aria-label="Codice QR per entrare al tavolo"><rect x="${-BORDO}" y="${-BORDO}" width="${t}" height="${t}" fill="${CARTA}"/><path d="${d}" fill="${INCHIOSTRO}"/>${occhi}${segno}</svg>`;
  }
  /* genera = lib/qrcode.js */
  function disegna(testo, genera = root.qrcode) {
    if (!genera || !testo) return '';
    try {
      const q = genera(0, 'H'); q.addData(testo); q.make();
      const n = q.getModuleCount();
      return daMatrice(Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => q.isDark(y, x))));
    } catch (e) { return ''; }
  }
  const SQ_QR4 = { disegna, daMatrice };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ_QR4;
  else root.SQ_QR4 = SQ_QR4;
})(typeof globalThis !== 'undefined' ? globalThis : this);
