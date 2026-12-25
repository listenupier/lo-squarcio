/* Il Baratro — contatore di fotogrammi per provare lo scontro su un telefono vero: si accende con ?fotogrammi.
   Il gioco a riposo disegna poco apposta; con il contatore acceso disegna di continuo, così il numero dice il caso peggiore. */
(function (root) {
  'use strict';
  const FINESTRA = 240; // fotogrammi ricordati: circa quattro secondi a 60 al secondo
  const attivo = (search) => new URLSearchParams(search || '').has('fotogrammi');
  /* intervalli in millisecondi → fotogrammi al secondo di solito e nei momenti peggiori (uno su venti) */
  function conta(ms) {
    if (!ms.length) return null;
    const o = ms.slice().sort((a, b) => a - b), a = (q) => o[Math.min(o.length - 1, Math.floor(o.length * q))];
    return { solito: Math.round(1000 / a(0.5)), peggio: Math.round(1000 / a(0.95)) };
  }
  function crea(parent) {
    const el = document.createElement('output'), ms = [];
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:absolute;left:8px;bottom:8px;z-index:9;padding:4px 8px;background:rgba(8,7,6,.82);color:#e8dfc8;font:13px/1.35 monospace;pointer-events:none;white-space:pre';
    parent.appendChild(el);
    let prima = 0, scritto = 0;
    return {
      segna(ora, nota) {
        const d = ora - prima;
        prima = ora;
        if (d > 0 && d < 1000) { ms.push(d); if (ms.length > FINESTRA) ms.shift(); }
        if (ora - scritto < 500 || ms.length < 20) return;
        scritto = ora;
        const c = conta(ms);
        el.textContent = `${c.solito} fotogrammi al secondo\n${c.peggio} nei momenti peggiori\n${nota}`;
      },
      butta() { el.remove(); }
    };
  }
  const API = { attivo, conta, crea };
  if (typeof module !== 'undefined') module.exports = API;
  else root.SQ_CONTATORE4 = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
