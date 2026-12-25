/* Esito del dado (?ui=aaa): quando il d20 si ferma il numero uscito si stacca e si ingrandisce,
   il bonus gli si somma, poi l'esito arriva su una pennellata. 20 e 1 naturali hanno un movimento loro.
   Vale per i tiri dello scontro (js/dado3d.js) e per le prove della storia (js/ui.js, lampo del dado).
   Breve, si salta con un tocco; col movimento ridotto compare fermo e sparisce. */
(function (root) {
  'use strict';
  const DURATA_MS = 1900;
  const RIDOTTO_MS = 1100;
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function tipoDi(nat, cls) {
    if (nat === 20 || cls === 'crit') return 'crit';
    if (nat === 1 || cls === 'fumble') return 'fumble';
    return cls === 'ko' ? 'ko' : 'ok';
  }

  /* modello di js/dado3d.js (modelloTiro): serve il conto del d20 */
  function daModello(m) {
    const c = m && m.conti;
    if (!c || c.nat == null) return null;
    const nat = +c.nat, mod = +c.mod || 0;
    return {
      nat, mod,
      tot: c.tot != null ? +c.tot : nat + mod,
      contro: c.contro != null ? +c.contro : null,
      tipo: tipoDi(nat, m.esito && m.esito.cls),
      testo: (m.esito && m.esito.testo) || '',
      nota: m.subisce || m.danno || '',
      frase: m.frase || '',
      nemico: Boolean(m.nemico),
    };
  }

  /* lampo della prova di storia (S().flash con k:'dado') */
  function daFlash(f) {
    if (!f || f.k !== 'dado' || f.d == null) return null;
    const nat = +f.d, tot = f.tot != null ? +f.tot : nat;
    return { nat, mod: tot - nat, tot, contro: null, tipo: tipoDi(nat, f.ok ? 'ok' : 'ko'), testo: f.esito || (f.ok ? 'Riuscito' : 'Fallito'), nota: '' };
  }

  function html(d) {
    const segno = d.mod < 0 ? '−' : '+';
    const mod = d.mod ? `<span class="es4-mod">${segno} ${Math.abs(d.mod)}</span>` : '';
    const nat = d.tipo === 'crit' ? '<p class="es4-nat-lbl">Venti naturale</p>' : d.tipo === 'fumble' ? '<p class="es4-nat-lbl">Uno naturale</p>' : '';
    /* sotto il totale resta il conto: senza bonus il dado basta, e il «contro» da solo */
    const parti = [d.mod ? `dado ${d.nat} ${segno} ${Math.abs(d.mod)}` : '', d.contro != null ? `contro ${d.contro}` : ''].filter(Boolean);
    const contro = d.mod ? `<span class="es4-sotto">${parti.join(' · ')}</span>` : (d.contro != null ? `<span class="es4-contro">contro ${d.contro}</span>` : '');
    return `<div class="es4 ${e(d.tipo)}${d.nemico ? ' nemico' : ''}" role="status" aria-live="polite">${d.frase ? `<p class="es4-chi">${e(d.frase)}</p>` : ''}${nat}`
      + `<div class="es4-conto"><b class="es4-nat">${d.nat}</b>${mod}<b class="es4-tot">${d.tot}</b>${contro}</div>`
      + `<div class="es4-pen"><span>${e(d.testo)}</span></div>`
      + (d.nota ? `<p class="es4-nota">${e(d.nota)}</p>` : '')
      + '</div>';
  }

  /* parte DOM: un esito alla volta, sopra tutto; il tocco lo toglie subito */
  let attuale = null, timer = 0, finito = null;
  function togli() {
    if (finito) { const f = finito; finito = null; f(); }
    if (timer) root.clearTimeout(timer);
    timer = 0;
    if (attuale && attuale.parentNode) attuale.parentNode.removeChild(attuale);
    attuale = null;
  }
  /* opz.ms = quanto dura; opz.fine = chiamata una volta, quando il velo comincia a togliersi o lo si tocca */
  function mostra(d, opz = {}) {
    const doc = root.document;
    if (!d || !doc || doc.documentElement.dataset.ui !== 'aaa') return false;
    togli();
    const ridotto = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const wrap = doc.createElement('div');
    wrap.className = 'es4-velo' + (ridotto ? ' fermo' : '');
    wrap.innerHTML = html(d);
    wrap.addEventListener('pointerdown', togli);
    const ms = ridotto ? Math.min(RIDOTTO_MS, opz.ms || RIDOTTO_MS) : opz.ms || DURATA_MS;
    if (wrap.style && wrap.style.setProperty) wrap.style.setProperty('--es4-ms', ms + 'ms');
    doc.body.appendChild(wrap);
    attuale = wrap;
    finito = opz.fine || null;
    timer = root.setTimeout(togli, ms);
    return true;
  }

  const SQ_ESITO_V4 = { daModello, daFlash, html, mostra, togli, DURATA_MS };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ_ESITO_V4;
  else root.SQ_ESITO_V4 = SQ_ESITO_V4;
})(typeof globalThis !== 'undefined' ? globalThis : this);
