/* Il Baratro — pedine 3D: chi è in campo diventa una miniatura (corpo di classe + testa di razza, o la figura del nemico).
   Modelli e atlanti nascono da scripts/pedine3d e si caricano a gruppi: eroi, alleati, nemici dello strato, boss. */
(function (root) {
  'use strict';
  const VERSIONE = '20261222d';
  /* proporzioni della razza: [altezza, larghezza, testa] */
  const RAZZE = {
    umano: [1, 1, 1], nano: [0.8, 1.14, 1.04], elfo: [1.05, 0.93, 0.97], halfling: [0.72, 0.88, 0.98], tiefling: [1.02, 0.97, 1],
    orco: [1.1, 1.14, 1.06], gnomo: [0.68, 0.86, 0.98], dragonide: [1.08, 1.08, 1.06], mezzelfo: [1.01, 0.96, 1],
    goliath: [1.24, 1.2, 1], aasimar: [1.02, 0.95, 1], duergar: [0.79, 1.08, 1.04],
    goblin: [0.73, 0.9, 1.04], hobgoblin: [1.03, 1.06, 1], changeling: [1, 0.94, 1],
    ferrato: [1.08, 1, 1], bugbear: [1.16, 1.24, 1.06], lucertola: [1.04, 1.06, 1.06], coboldo: [0.72, 0.9, 1.04], kenku: [0.92, 0.94, 1.02], tabaxi: [1.02, 0.94, 1]
  };
  const TESTA = { goliath: 'umano', aasimar: 'umano', duergar: 'nano', goblin: 'gnomo', hobgoblin: 'orco', changeling: 'umano', ferrato: 'umano', bugbear: 'orco', lucertola: 'dragonide', coboldo: 'dragonide', kenku: 'umano', tabaxi: 'umano' }; // razze senza una testa propria tra le miniature
  const CORPO = { ecomante: 'warlock' }; // classi senza una miniatura propria
  const BOSS = new Set(['tsathoggua', 'nyarlathotep']);

  /* aspetto = { razza, classe, genere } | { nemico, strato } | { alleato } → { gruppo, chiave, pezzi } o null */
  function ricetta(a) {
    if (!a) return null;
    if (a.nemico) {
      if (BOSS.has(a.nemico)) return { gruppo: 'boss', chiave: a.nemico, pezzi: [{ n: a.nemico, s: [1, 1, 1], p: [0, 0, 0] }] };
      if (!Number.isInteger(a.strato)) return null;
      return { gruppo: String(a.strato), chiave: a.nemico, pezzi: [{ n: a.nemico, s: [1, 1, 1], p: [0, 0, 0] }] };
    }
    if (a.alleato) return { gruppo: 'alleati', chiave: 'al_' + a.alleato, pezzi: [{ n: a.alleato, s: [1, 1, 1], p: [0, 0, 0] }] };
    const r = RAZZE[a.razza];
    if (!r || !a.classe) return null;
    const corpo = CORPO[a.classe] || a.classe;
    const f = a.genere === 'f' ? '_f' : '', testa = (TESTA[a.razza] || a.razza) + f;
    return {
      gruppo: 'eroi', chiave: a.classe + '_' + a.razza + f,
      pezzi: [{ n: corpo, s: [r[1], r[0], r[1]], p: [0, 0, 0] }, { n: testa, s: [r[2], r[2], r[2]], su: corpo, k: r }]
    };
  }

  const pronti = {};
  const attese = {};
  const file = (g) => (/^\d+$/.test(g) ? 'strato_' + String(Number(g) + 1).padStart(2, '0') : g);
  function carica(gruppo) {
    if (attese[gruppo]) return attese[gruppo];
    attese[gruppo] = new Promise((ok, no) => {
      const el = document.createElement('script');
      el.src = 'art/pedine/' + file(gruppo) + '.js?v=' + VERSIONE;
      el.onload = ok;
      el.onerror = () => no(new Error('pedine non trovate'));
      document.head.appendChild(el);
    }).then(async () => {
      const d = root.SQ_PEDINE_DATI[gruppo];
      const atlante = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = d.atlante; });
      const modelli = {};
      for (const m of root.SQ_ARREDI3D.sciogli(d)) modelli[m.n] = m;
      delete root.SQ_PEDINE_DATI[gruppo]; // il testo in base64 non serve più
      return (pronti[gruppo] = { modelli, atlante });
    });
    attese[gruppo].catch(() => { /* senza figure restano i ritratti */ });
    return attese[gruppo];
  }

  /* unisce i pezzi di una ricetta in una geometria sola; altezza = punto più alto, per la barra della vita */
  function geometria(THREE, kit, ric) {
    const L = [];
    for (const p of ric.pezzi) {
      const m = kit.modelli[p.n];
      if (!m) return null;
      let pos = p.p;
      if (p.su) { // la testa sta sul collo del corpo, che ha le proporzioni della razza
        const c = kit.modelli[p.su] && kit.modelli[p.su].collo;
        if (!c) return null;
        pos = [c[0] * p.k[1], c[2] * p.k[0], -c[1] * p.k[1]];
      }
      L.push({ m, s: p.s, pos });
    }
    const nv = L.reduce((t, q) => t + q.m.v, 0);
    const ni = L.reduce((t, q) => t + q.m.i, 0);
    const pos = new Float32Array(nv * 3);
    const uv = new Uint16Array(nv * 2);
    const lis = new Int8Array(nv * 3);
    const ind = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let v = 0;
    let k = 0;
    let altezza = 0;
    for (const { m, s, pos: o } of L) {
      for (let i = 0; i < m.v; i++) {
        for (let a = 0; a < 3; a++) pos[(v + i) * 3 + a] = (m.pos[i * 3 + a] / 2000) * s[a] + o[a];
      }
      altezza = Math.max(altezza, (m.alt || 0) * s[1] + o[1]);
      uv.set(m.uv, v * 2);
      lis.set(root.SQ_STILE3D.lisce(m), v * 3);
      for (let i = 0; i < m.i; i++) ind[k + i] = m.ind[i] + v;
      v += m.v;
      k += m.i;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('liscia', new THREE.BufferAttribute(lis, 3, true));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true));
    g.setIndex(new THREE.BufferAttribute(ind, 1));
    g.userData.altezza = altezza;
    return g;
  }

  const SQ_PEDINE3D = { RAZZE, ricetta, carica, pronto: (g) => pronti[g] || null, geometria };
  if (typeof module !== 'undefined') module.exports = SQ_PEDINE3D;
  else root.SQ_PEDINE3D = SQ_PEDINE3D;
})(typeof globalThis !== 'undefined' ? globalThis : this);
