/* Il Baratro — che cosa sa ogni telefono. Il telefono che ospita ha lo stato vero; agli altri manda una copia in cui ciò che
   non li riguarda non c'è (la Sanità altrui e il segreto personale, content/confidenze_v2.js). Le parti tolte viaggiano chiuse in S.sigillo, perché se il tavolo si spegne
   un altro telefono deve poter continuare senza perdere niente: si riaprono solo in quel momento.
   È una busta chiusa, non una cassaforte: chi smonta il codice può aprirla. Basta a non leggerla per caso. */
(function (root) {
  'use strict';
  const CHIAVE = 'baratro';
  const giraBit = (t) => { let o = ''; for (let i = 0; i < t.length; i++) o += String.fromCharCode(t.charCodeAt(i) ^ CHIAVE.charCodeAt(i % CHIAVE.length)); return o; };
  const chiudi = (o) => btoa(giraBit(encodeURIComponent(JSON.stringify(o))));
  const apriBusta = (t) => { try { return JSON.parse(decodeURIComponent(giraBit(atob(String(t))))); } catch (e) { return null; } };
  const CAMPI = ['san', 'eco', 'segreto'];
  const prendi = (o, campi) => { const via = {}; for (const k of campi || CAMPI) if (o[k] !== undefined) { via[k] = o[k]; delete o[k]; } return Object.keys(via).length ? via : null; };
  const creature = (S) => (S.combat5e && S.combat5e.scontro && S.combat5e.scontro.creature) || {};

  // la copia per un telefono: S non si tocca
  function perTelefono(S, dev) {
    if (!S || !S.pgs) return S;
    // alla fine della campagna il finale dipende dalla mente di tutti, e ogni telefono lo calcola da sé: resta chiuso solo il segreto personale
    const campi = S.c && S.c.fase === 'epilogo' ? ['segreto'] : CAMPI;
    const C = JSON.parse(JSON.stringify(S)), busta = { pg: {}, cr: {} }, cr = creature(C);
    for (const [id, p] of Object.entries(C.pgs)) {
      if (!p || !p.v5e || p.owner === dev) continue;
      const a = prendi(p, campi), b = cr[id] && prendi(cr[id], campi);
      if (a) busta.pg[id] = a;
      if (b) busta.cr[id] = b;
    }
    delete C.sigillo;
    if (Object.keys(busta.pg).length || Object.keys(busta.cr).length) C.sigillo = chiudi(busta);
    return C;
  }
  // chi prende il tavolo riapre la busta: torna lo stato vero (modifica S e lo restituisce)
  function riapri(S) {
    if (!S || !S.sigillo) return S;
    const b = apriBusta(S.sigillo), cr = creature(S);
    delete S.sigillo;
    for (const id in (b && b.pg) || {}) if (S.pgs[id]) Object.assign(S.pgs[id], b.pg[id]);
    for (const id in (b && b.cr) || {}) if (cr[id]) Object.assign(cr[id], b.cr[id]);
    return S;
  }
  const SQ_SEGRETI = { perTelefono, riapri };
  if (typeof module !== 'undefined') module.exports = SQ_SEGRETI;
  else root.SQ_SEGRETI = SQ_SEGRETI;
})(typeof globalThis !== 'undefined' ? globalThis : this);
