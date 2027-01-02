/* Baratro D&D 5e — I due binari di un luogo a stanze, uguali fra loro:
   danno → Vita → ferita → gravemente ferito → fuori;   orrore → Eco → trauma → folle con uno scopo segreto → fuori.
   Si prendono solo nei luoghi a stanze (s.esplora); gli effetti restano sull'eroe fino all'inizio del capitolo dopo (pg.ferite).
   Stato solo JSON sulla creatura: ferite [id], crolli {corpo, mente}, scopo {id, fatto}, fuori 'corpo'|'mente', mancata (l'ultima prova fallita, che un indizio può salvare).
   Nomi e testi: js/content/ferite_v2.js. Chi chiama: combat5e.js (danni, passi), danno5e.js (tiri), esplora5e.js (orrori, cure, indizi). */
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined';
  const CO = () => (isNode ? require('./condizioni5e.js') : root.SQ_CONDIZIONI5E); // si carica dopo questo file
  const T = () => (isNode ? require('../content/ferite_v2.js') : root.SQ_FERITE_V2);

  const MASSIMO = 2;           // ferite e, a parte, traumi: oltre non se ne aggiungono, così chi è ridotto male può ancora giocare
  const COLPO_FORTE = 0.3;    // quota della Vita massima in un colpo solo
  const SOGLIA = 0.3, SCARTO = 0.2, RISALE = 0.5; // crollo della mente: quota della Eco massima, distanza da come si è entrati, dove si risale
  const PERDITA = [0, 0.16, 0.22, 0.28], CD = 12, FORTE = 5;

  const tutte = () => [...T().FERITE, ...T().TRAUMI, T().GRAVE];
  const def = (id) => tutte().find((f) => f.id === id) || null;
  const trauma = (id) => T().TRAUMI.some((f) => f.id === id);
  const di = (c) => (c.ferite || []).map(def).filter(Boolean);
  const somma = (c, campo) => di(c).reduce((t, f) => t + (f[campo] || 0), 0);
  const eroe = (c) => Boolean(c && c.lato === 'pg' && !c.alleato);
  const pesca = (l, rng) => l[Math.floor(rng() * l.length)];
  const max = (c) => c.sanMax || 50;

  function segna(s, c, banco, eventi, rng, H) {
    const mie = c.ferite || [], libere = banco.filter((f) => !mie.includes(f.id));
    if (!libere.length || mie.filter((id) => banco.some((f) => f.id === id)).length >= MASSIMO) return null;
    const f = pesca(libere, rng);
    // Consuma il tiro ordinario anche quando interviene il presidio.
    if(c.presidio===(trauma(f.id)?'mente':'corpo')){
      const nome=c.presidio==='mente'?'Nodo di quiete':'Stecca d’argano';
      delete c.presidio;
      H.emetti(s,eventi,{tipo:'presidio',id:c.id,parola:nome,testo:c.nome+' evita «'+f.nome+'». '+nome+' consumato.'});
      return null;
    }
    c.ferite = [...mie, f.id];
    H.emetti(s, eventi, { tipo: 'ferita', id: c.id, ferita: f.id, mente: trauma(f.id), parola: f.nome, testo: `${f.testo.replace('{eroe}', c.nome)} ${f.nome}: ${f.breve}.` });
    return f.id;
  }

  /* una cosa grossa che tutti devono vedere: diventa un cartello (scontro-v4.js) */
  function avvisa(s, tipo, titolo, testo) { const e = s.esplora; if (e) { const l = e.avvisi || []; e.avvisi = [...l, { n: l.length ? l.at(-1).n + 1 : 1, tipo, titolo, testo }].slice(-4); } }

  /* ---- Il corpo ---- */
  // dopo ogni danno in un luogo a stanze. d = esito di applicaDanno
  function danno(s, c, d, crit, eventi, rng, H) {
    if (!s.esplora || !eroe(c) || d.inflitti <= 0 || c.fuori) return false;
    if (c.stato === 'privo_di_sensi' || c.stato === 'morto') {
      c.morte = null;
      if (c.crolli && c.crolli.corpo) { esce(s, c, 'corpo', eventi, H); return true; }
      c.crolli = { ...(c.crolli || {}), corpo: 1 };
      c.stato = 'attivo';
      c.hp = Math.ceil(c.hpMax / 2);
      c.ferite = [...(c.ferite || []), T().GRAVE.id];
      avvisa(s, 'sangue', `${c.nome} è gravemente ferito`, 'Si rialza con metà Vita e 2 passi in meno. Se cade ancora, è fuori fino a fine capitolo.');
      H.emetti(s, eventi, { tipo: 'crollo', id: c.id, parola: 'gravemente ferito', testo: `${c.nome} cade, e si rialza. È gravemente ferito: ${T().GRAVE.breve}. Se la Vita finisce ancora, è fuori fino a fine capitolo.` });
      return true;
    }
    if (c.stato === 'attivo' && (crit || d.inflitti >= c.hpMax * COLPO_FORTE)) segna(s, c, T().FERITE, eventi, rng, H);
    return false;
  }
  function esce(s, c, perche, eventi, H) {
    c.fuori = perche;
    c.stato = 'perduto';
    c.concentrazione = null;
    if (perche === 'corpo') c.hp = 0;
    avvisa(s, perche === 'corpo' ? 'sangue' : 'paura', `${c.nome} è fuori`, 'Torna al prossimo capitolo. Adesso tocca a voi.');
    H.emetti(s, eventi, { tipo: 'crollo', id: c.id, parola: 'fuori', testo: perche === 'corpo' ? `${c.nome} non si rialza più, per oggi. Lo portate via voi: torna al prossimo capitolo.` : `${c.nome} si siede e smette di rispondere. Lo portate via voi: torna al prossimo capitolo.` });
  }

  /* ---- La mente ---- */
  const soglia = (c) => { if (!c.sogliaMente) c.sogliaMente = Math.max(1, Math.round(Math.min(max(c) * SOGLIA, c.san - max(c) * SCARTO))); return c.sogliaMente; };
  const cd = (c, peso) => CD + peso + somma(c, 'orrore');
  const costa = (c, peso) => Math.max(1, Math.round(max(c) * PERDITA[peso]));
  // toglie Eco per un orrore; se la mente crolla lo racconta
  function perdi(s, c, q, eventi, rng, H) {
    if (!Number.isFinite(c.san) || c.fuori) return 0;
    const sotto = soglia(c), prima = c.san;
    if (c.sanEntrata == null) c.sanEntrata = prima;
    c.san = Math.max(1, c.san - q);
    if (c.san <= sotto) crolla(s, c, eventi, rng, H);
    return Math.max(0, prima - Math.max(1, prima - q));
  }
  function crolla(s, c, eventi, rng, H) {
    c.mancata = null;
    if (c.crolli && c.crolli.mente) { esce(s, c, 'mente', eventi, H); return; }
    c.crolli = { ...(c.crolli || {}), mente: 1 };
    c.san = Math.max(c.san, Math.round(max(c) * RISALE));
    c.sogliaMente = Math.max(1, Math.round(max(c) * SOGLIA));
    const n = Object.values(s.creature).filter((o) => eroe(o) && !o.fuori).length, presi = Object.values(s.creature).map((o) => o.scopo && o.scopo.id);
    const banco = T().SCOPI.filter((x) => x.da <= n), nuovi = banco.filter((x) => !presi.includes(x.id));
    c.scopo = { id: pesca(nuovi.length ? nuovi : banco, rng).id, fatto: 0 };
    avvisa(s, 'paura', `${c.nome} impazzisce`, 'Adesso vuole qualcosa, e lo legge solo sul suo telefono. Potete vincere lo stesso.');
    H.emetti(s, eventi, { tipo: 'crollo', mente: true, id: c.id, parola: 'impazzisce', testo: `${c.nome} impazzisce. Adesso vuole qualcosa, e lo sa solo lui. Se la mente crolla ancora, è fuori fino a fine capitolo.` });
  }
  // tiro contro un orrore. peso 1-3. Torna { ok, persa }
  function orrore(s, c, peso, cosa, eventi, rng, H, opts = {}) {
    const serve = cd(c, peso), t = CO().tiroSalvezza(c, 'SAG', serve, { rng, sanita: true, vantaggio: opts.vantaggio });
    if (t.ok) { H.emetti(s, eventi, { tipo: 'orrore', id: c.id, parola: 'regge', testo: `Prova d'orrore: ${c.nome} guarda ${cosa} e regge. ${t.tot}, serviva ${serve}.` }); return { ok: true, persa: 0 }; }
    const q = costa(c, peso), c0 = Boolean(c.crolli && c.crolli.mente);
    H.emetti(s, eventi, { tipo: 'orrore', id: c.id, persa: q, parola: `−${q} Eco`, testo: `Prova d'orrore: ${c.nome} guarda ${cosa}. ${t.tot}, serviva ${serve}. Perde ${q} di Eco.` });
    const persa = perdi(s, c, q, eventi, rng, H);
    if (c.fuori || Boolean(c.crolli && c.crolli.mente) !== c0) return { ok: false, persa };
    const id = t.tot <= serve - FORTE ? segna(s, c, T().TRAUMI, eventi, rng, H) : null;
    c.mancata = { tipo: 'orrore', san: persa, trauma: id };
    return { ok: false, persa };
  }

  /* ---- Curarsi ---- */
  const curabili = (c) => (c.ferite || []).filter((id) => id !== T().GRAVE.id);
  function cura(c) { const id = curabili(c).at(-1); if (!id) return null; c.ferite = c.ferite.filter((x) => x !== id); return def(id); }
  // il taglio che non si chiude: a fine giro, mai l'ultimo punto
  function sanguina(s, c, eventi, H) {
    if (c.stato !== 'attivo' || !di(c).some((f) => f.perde === 'vita') || c.hp <= 1) return;
    c.hp -= 1;
    H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: '−1 Vita', testo: `Il taglio di ${c.nome} gocciola: −1 Vita. Qualcuno lo fasci.` });
  }

  /* ---- Lo scopo segreto ---- */
  const scopo = (c) => { const x = c && c.scopo && T().SCOPI.find((q) => q.id === c.scopo.id); return x ? { testo: x.testo, onore: Boolean(x.onore), fatto: Math.min(c.scopo.fatto, x.serve || 0), serve: x.serve || 0 } : null; };
  function conta(c, cosa) { const x = c && c.scopo && T().SCOPI.find((q) => q.id === c.scopo.id); if (x && x.conta === cosa && c.scopo.fatto < x.serve) c.scopo.fatto += 1; }
  // a fine scontro gli scopi si scoprono: chi ce l'ha fatta perde un trauma
  function svela(s, eventi, H) {
    for (const c of Object.values(s.creature)) {
      const x = scopo(c);
      if (!x) continue;
      const si = !x.onore && x.fatto >= x.serve;
      if (si) { const t = (c.ferite || []).filter(trauma).at(-1); if (t) c.ferite = c.ferite.filter((y) => y !== t); }
      H.emetti(s, eventi, { tipo: 'svelato', id: c.id, testo: `Lo scopo segreto di ${c.nome}: «${x.testo}» ${x.onore ? 'Ce l\'ha fatta? Ditelo voi.' : si ? 'Ce l\'ha fatta.' : 'Non ce l\'ha fatta.'}` });
    }
  }
  // tornando alla storia: metà della Eco persa lì si riprende
  const sollievo = (c) => (c.sanEntrata != null && c.san < c.sanEntrata && !c.fuori ? c.san + Math.floor((c.sanEntrata - c.san) / 2) : c.san);

  const SQ_FERITE5E = { MASSIMO, avvisa, def, di, trauma, danno, orrore, perdi, costa, cd, curabili, cura, sanguina, scopo, conta, svela, sollievo, segna,
    passi: (c) => somma(c, 'passi'), colpire: (c) => somma(c, 'colpire'), cercare: (c) => somma(c, 'cercare') };
  if (isNode) module.exports = SQ_FERITE5E;
  else root.SQ_FERITE5E = SQ_FERITE5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
