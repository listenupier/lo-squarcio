/* Le mani di chi gioca, per i telefoni simulati: guarda la mossa giusta sul proprio telefono (lo stato è lo stesso per tutti) e preme il tasto vero.
   Gira dentro la pagina: p.evaluate(mani). Serve window.__x = {APP}. Si ferma con clearInterval(window.__g). Usata da giochi-rete.js e partita-intera.js. */
'use strict';
module.exports = () => {
  let visto = [-1, 0]; const fatti = {}, C = window.SQ_C, GI = window.SQ_GIOCHI5E;
  clearInterval(window.__g); window.__g = setInterval(() => {
    const S = window.__x.APP.S, io = window.__x.APP.mio, id = S && C.gioco(S), g = S?.c.gioco?.id === id ? S.c.gioco : null, premi = (s) => { const e = document.querySelector('#squadra ' + s); if (e && !e.disabled && e.offsetParent) { e.click(); return true; } };
    window.__x.APP.tab = 'gioco'; if (premi('[data-g=comincia]') || !id || g?.fine) return; // nel labirinto lo stato nasce con la prima mossa
    if (g?.tipo === 'ferri' || GI.def(id).tipo === 'ferri') { // le serrature in ordine; al posto del dito tenuto premuto, Invio
      if (S.membri[0] !== io || Date.now() - (fatti.t || 0) < 900) return; fatti.t = Date.now(); const o = GI.enigma(id, S.c.seme).ordine.find((x) => !(g?.aperti || []).includes(x)); return void premi(`.gi-ferro[data-posto="${o}"]`);
    }
    if (g?.tipo === 'manovra') { // l'ordine letto da un altro telefono, a voce: arriva un attimo dopo
      if (!g.via || Date.now() - (fatti.t || 0) < 700) return; const o = Object.values(g.ordini).find((q) => g.leve[q.c]?.pid === io && Date.now() > q.da + 1200); if (o) { fatti.t = Date.now(); premi(`[data-leva="${o.c}"][data-v="${o.v}"]`); } return;
    }
    if (g?.tipo === 'ritmo') {
      if (!g.via) return; if (visto[0] !== g.prova) visto = [g.prova, performance.now()];
      const q = window.SQ_SQUADRA5E.GIRI[g.giro], t = performance.now() - visto[1] - 1600;
      for (const [b, pid] of Object.entries(g.parti)) { const k = g.prova + ':' + b; if (pid === io && !fatti[k] && t >= (4 + +b) * q.passo + 40) { fatti[k] = 1; document.querySelector('.sq-batti').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); } }
      return;
    }
    if (g?.tipo === 'stella') {
      if (!g.via) return; const c = document.querySelector('#squadra .gi-campo'), b = c.querySelector('.sq-passi'); if (visto[0] !== g.prova) visto = [g.prova, performance.now()];
      /* chi non vede il sacerdote si ferma mezzo secondo dopo: il tempo di sentire «Fermi!» */
      const t = performance.now() - visto[1], q = window.SQ_SQUADRA5E.tempi(g.piano).find((k) => t < k.b - (g.vede === io ? 1000 : 500)), giu = !!q && t >= q.a && c.classList.contains('canta');
      if (giu !== !!fatti.giu) { fatti.giu = giu; b.dispatchEvent(new PointerEvent(giu ? 'pointerdown' : 'pointerup', { bubbles: true, cancelable: true, pointerId: 1 })); }
      return;
    }
    if (g?.tipo === 'indizi') {
      /* ognuno mette i nomi che gli toccano (uno su tre), poi tutti dicono sì */
      if (!g.via || Date.now() - (fatti.t || 0) < 300) return; fatti.t = Date.now(); const L = window.SQ_SQUADRA5E.filaDi(GI.def(id), id, S.c.seme), mio = C.presenti(S).findIndex((p) => p.id === io), v = L.dove.findIndex((p, v) => g.fila[p] !== v && v % 3 === mio);
      if (v >= 0) { if (premi(`[data-sq=nome][data-v="${v}"][aria-pressed=false]`) || g.fila.includes(v)) premi(`[data-sq=posto-fila][data-p="${L.dove[v]}"]`); } else if (L.dove.every((p, v) => g.fila[p] === v)) premi('[data-sq=incidi]');
      return;
    }
    if (g?.tipo === 'conchiglie') {
      const m = g.via && GI.compagno(S, id, C.presenti(S), null, Date.now()); if (!m || m.pid !== io || Date.now() - (fatti.t || 0) < 350) return; fatti.t = Date.now();
      premi(`[data-sq=ascolta][data-v="${m.v}"]`); premi('[data-sq=posa]'); return;
    }
    if (g?.tipo === 'trama') {
      /* si trascina davvero: giù sul nodo, via, su dove deve stare */
      const m = g.via && GI.compagno(S, id, C.presenti(S), null, Date.now()); if (!m || m.pid !== io || Date.now() - (fatti.t || 0) < 350) return; fatti.t = Date.now();
      const q = document.querySelector('#squadra .t3-tela'), n = q?.querySelector(`[data-n="${m.v}"]`); if (!n) return; const r = q.getBoundingClientRect(), a = n.getBoundingClientRect();
      const tira = (tipo, x, y) => (tipo === 'pointerdown' ? n : q).dispatchEvent(new PointerEvent(tipo, { bubbles: true, cancelable: true, pointerId: 1, clientX: x, clientY: y })), X = r.left + (m.posto % 1001) / 1000 * r.width, Y = r.top + Math.floor(m.posto / 1001) / 1000 * r.height;
      tira('pointerdown', a.left + a.width / 2, a.top + a.height / 2); tira('pointermove', X, Y); tira('pointerup', X, Y); return;
    }
    if (g?.tipo === 'bilico' || g?.tipo === 'tasselli' || g?.tipo === 'cerchi') {
      const m = g.via && GI.compagno(S, id, C.presenti(S), null, Date.now()); if (!m || m.pid !== io || Date.now() - (fatti.t || 0) < 400) return; fatti.t = Date.now();
      if (m.k === 'passa') return void premi('[data-sq=passa]');
      if (m.k === 'metti') { premi(`[data-sq=prendi][data-v="${m.v}"]`); return void premi(`[data-sq=metti][data-p="${m.posto}"]`); }
      if (m.k === 'prendi') { for (let i = 0; i < 12; i++) if (m.posto >> i & 1) premi(`[data-sq=scegli][data-c="${m.v}"][data-v="${i}"][aria-pressed=false]`); return void premi('[data-sq=prendi]'); }
      /* la pietra: si sceglie, si gira quanto serve, si tocca la crepa dove deve stare */
      const tocca = (e, x, y) => { const r = e.getBoundingClientRect(); for (const t of ['pointerdown', 'pointerup']) e.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 1, clientX: x ?? r.left + r.width / 2, clientY: y ?? r.top + r.height / 2 })); };
      const b = document.querySelector(`#squadra [data-pietra="${m.v}"]`), k = g.via && 'g' + m.v; if (!b) return; if (b.getAttribute('aria-pressed') !== 'true') return tocca(b);
      if ((fatti[k] || 0) < m.leva) { fatti[k] = (fatti[k] || 0) + 1; return void premi('[data-sq=gira]'); }
      const L = window.SQ_SQUADRA5E_QUARTA.crepaDi(id, S.c.seme, g.messe.length), l = window.SQ_SQUADRA5E_QUARTA.copre(L, m.v, m.posto, m.leva), c = document.querySelector('#squadra .q4-crepa'), r = c.getBoundingClientRect(), med = (f) => { const q = l.map(f); return (Math.min(...q) + Math.max(...q) + 1) / 2; };
      return tocca(c, r.left + med((p) => p % 13) / 13 * r.width, r.top + med((p) => Math.floor(p / 13)) / 4 * r.height);
    }
    if (g?.tipo === 'registro') { if (g.via && g.voti[io] === undefined) premi(`[data-sq=voto][data-v="${+g.righe[g.qui].vero}"]`); return; }
    const m = GI.compagno(S, id, C.presenti(S), null, Date.now());
    if (m && m.pid === io && Date.now() - (fatti.t || 0) > 350) { fatti.t = Date.now(); premi(`[data-sq=${m.k}]` + (m.v === undefined ? '' : `[data-v="${m.v}"]`)); }
  }, 25);
};
