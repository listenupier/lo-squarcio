/* Mappa di strato — cartografia incisa su ardesia.
   Funzioni pure: stato di ogni nodo, stile per stato, etichette. Il disegno SVG resta in ui.js (tabellone). */
(function (root) {
  'use strict';

  /* raggio dell'area di tocco invisibile attorno a un nodo, in unità del viewBox (320 di larghezza) */
  const BERSAGLIO_TOCCO = 22;

  /* osso, cenere, ardesia, un solo cremisi: niente oro, niente marrone */
  const STILE = {
    attuale: { fondo: '#efeae2', bordo: '#efeae2', icona: '#0e0e10', tratto: 2.5 },
    raggiungibile: { fondo: '#202024', bordo: '#efeae2', icona: '#efeae2', tratto: 2 },
    fondo: { fondo: '#2a0b0e', bordo: '#ea7d84', icona: '#ea7d84', tratto: 2 },
    visitato: { fondo: '#161619', bordo: '#4a4a50', icona: '#888480', tratto: 1 },
    visto: { fondo: '#202024', bordo: '#6a6a70', icona: '#b0aba5', tratto: 1.2 },
    ignoto: { fondo: '#0e0e10', bordo: '#333338', icona: '#4a4a50', tratto: 1 }
  };

  function statoNodo(n, ctx = {}) {
    if (!n) return 'ignoto';
    if (n.id === ctx.pos) return 'attuale';
    if (ctx.raggiungibili && ctx.raggiungibili.has(n.id)) return 'raggiungibile';
    if (n.tipo === 'fondo') return 'fondo';
    if (n.fatto) return 'visitato';
    return n.visto ? 'visto' : 'ignoto';
  }

  function etichetta(stato, voti = 0) {
    if (stato === 'attuale') return 'Siete qui';
    if (stato === 'raggiungibile') return 'Vota questa stanza' + (voti ? ', ' + voti + ' voti' : '');
    if (stato === 'fondo') return 'Il fondo dello strato';
    if (stato === 'visitato') return 'Stanza già attraversata';
    if (stato === 'ignoto') return 'Stanza non ancora vista';
    return 'Stanza vista';
  }

  const SQ_MAPPA_STRATO = { statoNodo, etichetta, STILE, BERSAGLIO_TOCCO };
  if (typeof module !== 'undefined') module.exports = SQ_MAPPA_STRATO;
  else root.SQ_MAPPA_STRATO = SQ_MAPPA_STRATO;
})(typeof globalThis !== 'undefined' ? globalThis : this);
