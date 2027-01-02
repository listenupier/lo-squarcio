/* Baratro D&D 5e — Medaglioni: otto accessori permanenti fatti al campo con i reperti di lavorazione (campo5e.js, materie).
   Si portano al collo uno alla volta; gli altri restano nella borsa e si cambiano fuori dagli scontri.
   pg.medaglie = quelli posseduti, pg.medaglia = quello al collo. Aiutano soprattutto fuori dalla griglia: prove, raccolta, chi comincia. */
(function (root) {
  'use strict';

  // reperto, prezzo in lumite, segno di una scelta fatta (metà prezzo), perché, effetto: prove, avvio (iniziativa), scudo (Vita temporanea), raccolta (quota in più)
  const TUTTI = {
    gabbia: { n: 'Medaglione di gabbia', da: 'ribattino', costo: 18, segno: 'c03_aldous_con_voi', chi: 'Aldous vi dà una mano', scudo: 3, t: 'Cominci ogni scontro con almeno 3 Vita temporanea.' },
    reti: { n: 'Medaglione delle reti', da: 'stagno', costo: 18, segno: 'c05_prigioniero_salvato', chi: 'Il cantiniere vi ricambia', prove: ['atletica', 'sopravvivenza'], t: '+2 ad Atletica e Sopravvivenza nelle scene.' },
    cantina: { n: 'Medaglione di cantina', da: 'garza', costo: 20, segno: 'c05_te_bevuto', chi: 'Avete bevuto il tè di Maelis', raccolta: 0.5, t: 'Quando cerchi lumite al campo ne trovi metà in più.' },
    dolmor: { n: 'Medaglione di Dolmor', da: 'selce', costo: 22, segno: 'c07_nomi_letti', chi: 'Avete letto i nomi sul ripiano', avvio: 2, t: '+2 per decidere chi comincia, in ogni scontro.' },
    selvane: { n: 'Medaglione di Selvane', da: 'giunco', costo: 26, segno: 'c12_selvana_con_voi', chi: 'La donna Selvana intreccia con voi', prove: ['medicina', 'natura'], t: '+2 a Medicina e Natura nelle scene.' },
    bracieri: { n: 'Medaglione dei bracieri', da: 'rame', costo: 28, segno: 'c13_testimone_liberato', chi: 'Il testimone ricambia', prove: ['persuasione', 'intuizione'], t: '+2 a Persuasione e Intuizione nelle scene.' },
    stella: { n: 'Medaglione stellare', da: 'meteorite', costo: 32, segno: 'c17_stelle_lette', chi: 'Avete letto le stelle', prove: ['arcano', 'storia'], t: '+2 ad Arcano e Storia nelle scene.' },
    vasche: { n: 'Medaglione delle vasche', da: 'argento_coppa', costo: 34, segno: 'c21_aldous_portato', chi: 'Aldous annoda la catena con voi', avvio: 1, scudo: 6, t: 'Cominci ogni scontro con almeno 6 Vita temporanea e +1 per decidere chi comincia.' }
  };
  const ha = (k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(TUTTI, k);
  const posseduti = (p) => [...new Set(Array.isArray(p && p.medaglie) ? p.medaglie : [])].filter(ha);
  const alCollo = (p) => (p && ha(p.medaglia) && posseduti(p).includes(p.medaglia) ? TUTTI[p.medaglia] : null);
  const prova = (p, ab) => { const m = alCollo(p); return m && m.prove && m.prove.includes(ab) ? 2 : 0; };
  const raccolta = (p) => 1 + ((alCollo(p) || {}).raccolta || 0);
  const prezzo = (S, k) => { const m = TUTTI[k]; return S && S.c && S.c.segni && S.c.segni[m.segno] ? Math.ceil(m.costo / 2) : m.costo; };
  function ottieni(p, k) {
    p.medaglie = [...posseduti(p), k];
    if (!alCollo(p)) p.medaglia = k;
  }
  /* k: un medaglione posseduto, oppure null per toglierlo. Ritorna l'errore da mostrare, o niente. */
  function indossa(p, k) {
    if (k === null) { if (!alCollo(p)) return 'Non porti nessun medaglione'; delete p.medaglia; return; }
    if (!ha(k) || !posseduti(p).includes(k)) return 'Non ce l\'hai';
    if (p.medaglia === k) return 'Lo porti già';
    p.medaglia = k;
  }
  // ogni scontro: la protezione non si somma ad altra Vita temporanea
  function entra(p, c) {
    const m = alCollo(p); if (!m) return;
    if (m.scudo) c.hpTemp = Math.max(c.hpTemp || 0, m.scudo);
    if (m.avvio) c.sveglio = (c.sveglio || 0) + m.avvio;
  }

  const SQ_MEDAGLIONI5E = { TUTTI, posseduti, alCollo, prova, raccolta, prezzo, ottieni, indossa, entra };
  if (typeof module !== 'undefined') module.exports = SQ_MEDAGLIONI5E;
  else root.SQ_MEDAGLIONI5E = SQ_MEDAGLIONI5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
