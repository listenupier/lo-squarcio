/* Baratro D&D 5e — L'albero dei potenziamenti: un solo posto per crescere.
   Punti (dai livelli): caratteristiche e nodi della classe o della strada. Lumite (dagli scontri): armi, armature e magie, da +1 a +3, e la tempra.
   Sta sulla scheda: pg.nodi [id], pg.potenz {id: 1-3}, pg.tempre {arma: id}. I nodi di ogni classe stanno in nodi5e.js.
   Un nodo fa una di tre cose, tutte con mattoni che lo scontro conosce già:
     fx     effetto sempre attivo (armi-speciali5e.js)
     potere un pulsante nuovo (stessa forma dei poteri di strade5e.js)
     mod    migliora un potere che hai: {potere, usi, dadi, raggio, cond, piu:[passi in più]} */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const D5 = isNode ? require('./data5e.js') : root.SQ_DND5E;
  const R5 = isNode ? require('./rules5e.js') : root.SQ_RULES5E;
  const STR = isNode ? require('./strade5e.js') : root.SQ_STRADE5E;

  const dado = (f, se, per) => ({ fa: 'dado', f, se, per: per || 'arma' });
  const { NODI, RIGHE } = isNode ? require('./nodi5e.js') : root.SQ_NODI5E;

  // elenco piatto: ogni nodo sa classe, ramo, strada e chi gli sta sopra
  const TUTTI = {};
  for (const [classe, a] of Object.entries(NODI)) {
    const metti = (lista, dove) => lista.forEach((x, i) => { TUTTI[x.id] = Object.assign(x, { classe, dopo: i ? lista[i - 1].id : null, ...dove }); });
    a.rami.forEach((r) => metti(r.nodi, { ramo: r.nome }));
    for (const [strada, l] of Object.entries(a.strade)) metti(l, { strada });
  }
  const ha = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
  const def = (id) => (ha(TUTTI, id) ? TUTTI[id] : null);
  const presi = (p) => ((p && p.nodi) || []).filter(def);
  const costo = (p) => presi(p).reduce((t, id) => t + TUTTI[id].c, 0);

  /* ---- Prendere un nodo ---- */
  // '' se si può prendere, altrimenti che cosa manca (testo per il giocatore). I punti li conta rules.js.
  function manca(p, id) {
    const x = def(id);
    if (!x || !R5.livClasse(p, x.classe)) return 'Non è della tua classe';
    if (presi(p).includes(id)) return 'Ce l\'hai già';
    const s = STR.di(p);
    if (x.strada && (!s || s.id !== x.strada)) return `Serve la strada ${STR.def(x.strada).nome}`;
    if (x.dopo && !presi(p).includes(x.dopo)) return `Prima serve ${TUTTI[x.dopo].n}`;
    if (R5.forza(p, x.classe) < x.liv) return `Serve il livello ${x.liv}`;
    return '';
  }
  // solo nodi che gli spettano, nell'ordine in cui si prendono, entro i punti dati: per schede che arrivano da fuori e per chi cambia strada
  function pulisci(p, punti = Infinity) {
    const tieni = { ...p, nodi: [] };
    let resto = punti;
    for (const id of [...new Set((p && p.nodi) || [])]) if (def(id) && !manca(tieni, id) && TUTTI[id].c <= resto) { tieni.nodi.push(id); resto -= TUTTI[id].c; }
    return tieni.nodi;
  }

  /* ---- Fucina: armi, armature e magie ---- */
  const MAX = 3, COSTI = [70, 120, 170], LIVELLI = [1, 4, 8];
  const TEMPRA = { liv: 5, da: 2, costo: 300 };
  const TEMPRE = {
    brace: { n: 'Brace', ico: 'fuoco', t: 'I colpi sono di fuoco, e il primo di ogni tuo turno toglie più Sangue.', cresce: 4, fx: [dado(4, 'primo')], tipo: 'fuoco' },
    sete: { n: 'Sete', ico: 'goccia', t: 'Una volta per turno, quando ferisci un nemico recuperi un po\' di Vita.', fx: [{ fa: 'cura_colpo', chi: 'me' }] },
    filo: { n: 'Filo', ico: 'lama', t: 'Fai un colpo critico con un numero in meno sul dado.', fx: [{ fa: 'critico' }] },
    fiele: { n: 'Fiele', ico: 'veleno', t: 'La prima volta che ferisci un nemico lo avveleni: nel suo turno attacca con svantaggio.', fx: [{ fa: 'avvelena' }] }
  };
  // cosa ferma il prossimo grado, o ''. sconto: livello della fucina costruita ad Aldrenn (0-3), che apre anche i gradi
  function fermo(p, grado, fucina) {
    if (grado >= MAX) return `Già al massimo (+${MAX})`;
    if ((p.livello || 1) < LIVELLI[grado] && (fucina || 0) <= grado) return `Serve il livello ${LIVELLI[grado]}`;
    return '';
  }
  const prezzo = (grado, fucina) => Math.round((COSTI[grado] || 0) * (1 - 0.1 * (fucina || 0)));
  const magiaForte = (sp) => Boolean(sp && (sp.danno || sp.cura || sp.pfTemp));
  // le magie che ha senso potenziare: quelle con un numero
  const magie = (p) => ((p && p.incantesimi) || []).map((id) => D5.INCANTESIMI[id]).filter(magiaForte);
  const grado = (p, id) => (p && p.potenz && p.potenz[id]) || 0;
  // quanto aggiunge ogni grado a danni, cure e Vita temporanea di una magia
  const perGrado = (sp) => (sp.livello ? 1 + Math.ceil(sp.livello / 2) : 1);
  const forzaMagia = (c, sp) => grado(c, sp.id) * perGrado(sp);

  const tempraDi = (p, arma) => { const t = p && p.tempre && p.tempre[arma]; return ha(TEMPRE, t) && grado(p, arma) >= TEMPRA.da ? t : null; };
  const tipoTempra = (p, arma) => { const t = tempraDi(p, arma); return (t && TEMPRE[t].tipo) || null; };
  function pulisciTempre(t) {
    const o = {};
    if (t && typeof t === 'object') for (const k of Object.keys(t).slice(0, 12)) if (ha(TEMPRE, t[k])) o[k] = t[k];
    return o;
  }

  /* ---- Effetti nello scontro ---- */
  const VOCI = {};
  for (const x of Object.values(TUTTI)) if (x.fx) VOCI[`nodo:${x.id}`] = { n: x.n, posto: 'nodo', per: {}, fx: x.fx, aff: [], t: x.t };
  function voce(id) {
    if (ha(VOCI, id)) return VOCI[id];
    const m = /^tempra:([^:]+):(\w+)$/.exec(id || '');
    if (m && ha(TEMPRE, m[2])) return { n: TEMPRE[m[2]].n, posto: 'tempra', arma: m[1], per: {}, fx: TEMPRE[m[2]].fx, aff: [], t: TEMPRE[m[2]].t };
    return STR.voce(id);
  }
  // tutto quello che è sempre attivo: strada, nodi e tempre delle armi che porta
  function effetti(p) {
    const armi = [...((p && p.armi) || []), ...(p && p.speciali && !Array.isArray(p.speciali) && p.speciali.arma ? [p.speciali.arma] : [])];
    return STR.effetti(p)
      .concat(presi(p).filter((id) => TUTTI[id].fx).map((id) => `nodo:${id}`))
      .concat(armi.filter((a) => tempraDi(p, a)).map((a) => `tempra:${a}:${tempraDi(p, a)}`));
  }

  // i poteri che ha già (p.id…) più quelli dei nodi, con i miglioramenti addosso
  function poteri(c, base) {
    const miei = presi(c).map((id) => TUTTI[id]);
    if (!miei.length) return base;
    const tutti = base.concat(miei.filter((x) => x.potere).map((x) => ({ id: `nodo_${x.id}`, lv: x.liv, usi: () => 1, strada: 'nodo', ...x.potere })));
    return tutti.map((p) => {
      const mod = miei.filter((x) => x.mod && x.mod.potere === p.id);
      if (!mod.length) return p;
      const q = { ...p, fai: (p.fai || []).map((f) => ({ ...f })), piu: [] };
      for (const { mod: m, t } of mod) {
        if (m.usi && q.usi) { const u = q.usi; q.usi = (l) => u(l) + m.usi; }
        for (const f of q.fai) {
          if (m.dadi && f.dadi) f.dadi = [f.dadi[0] + m.dadi, f.dadi[1]];
          if (m.raggio) { if (Number.isFinite(f.r)) f.r += m.raggio; if (Number.isFinite(f.chi)) f.chi += m.raggio; }
          if (m.cond && f.f === 'scoppio') f.cond = m.cond;
        }
        if (m.piu) q.piu.push(...m.piu);
        q.desc = `${q.desc} ${t}`;
      }
      if (!p.fai) delete q.fai;
      return q;
    });
  }
  // quanto danno i soli nodi per un effetto contato altrove (le Voci dell'Ecomante)
  const daNodi = (p, fa) => presi(p).flatMap((id) => TUTTI[id].fx || []).filter((f) => f.fa === fa).reduce((t, f) => t + f.n, 0);
  const passivi = (p) => presi(p).map((id) => TUTTI[id]).filter((x) => !x.potere).map((x) => ({ lv: x.liv, nome: x.n, desc: x.t }));

  const SQ_ALBERO5E = { NODI, RIGHE, TUTTI, def, presi, costo, manca, pulisci, MAX, COSTI, LIVELLI, TEMPRA, TEMPRE, fermo, prezzo, magie, magiaForte, grado, perGrado, forzaMagia,
    tempraDi, tipoTempra, pulisciTempre, voce, effetti, daNodi, poteri, passivi };
  if (isNode) module.exports = SQ_ALBERO5E;
  else root.SQ_ALBERO5E = SQ_ALBERO5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
