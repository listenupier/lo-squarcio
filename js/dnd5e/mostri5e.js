/* Baratro D&D 5e (SRD 5.2) — Mostri GS 0-30, budget PE scontri, ricarica 5-6, resistenze e azioni leggendarie. */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';

  // Tabella PE per Grado di Sfida (GS 0 fino a GS 30, SRD 5.2)
  const PE_GS = {
    0: 10, 0.125: 25, 0.25: 50, 0.5: 100,
    1: 200, 2: 450, 3: 700, 4: 1100, 5: 1800,
    6: 2300, 7: 2900, 8: 3900, 9: 5000, 10: 5900,
    11: 7200, 12: 8400, 13: 10000, 14: 11500, 15: 13000,
    16: 15000, 17: 18000, 18: 20000, 19: 22000, 20: 25000,
    21: 33000, 22: 41000, 23: 50000, 24: 62000, 25: 75000,
    26: 90000, 27: 105000, 28: 120000, 29: 135000, 30: 155000
  };

  // Soglie PE per PG (basso, moderato, alto) livelli 1-20 (SRD 5.2)
  const BUDGET_PG = [
    [50, 75, 100], [100, 150, 200], [150, 225, 400], [250, 375, 500], [500, 750, 1100],
    [600, 1000, 1400], [750, 1300, 1700], [1000, 1700, 2100], [1300, 2000, 2600], [1600, 2300, 3100],
    [1900, 2900, 4100], [2200, 3700, 4700], [2600, 4200, 5400], [2900, 4900, 6200], [3300, 5400, 7800],
    [3800, 6100, 9800], [4500, 7200, 11700], [5000, 8700, 14200], [5500, 10700, 17200], [6400, 13200, 22000]
  ];

  function peDaGs(cr) {
    const n = Number(cr);
    if (Object.prototype.hasOwnProperty.call(PE_GS, n)) return PE_GS[n];
    const k = Math.max(0, Math.min(30, Math.round(n) || 0));
    return PE_GS[k] || 10;
  }

  function difficoltaScontro(livelliPg, crsMostri) {
    const pg = Array.isArray(livelliPg) ? livelliPg : [];
    const mo = Array.isArray(crsMostri) ? crsMostri : [];
    let basso = 0, moderato = 0, alto = 0;
    for (const l of pg) {
      const row = BUDGET_PG[Math.max(1, Math.min(20, Math.floor(l) || 1)) - 1];
      basso += row[0]; moderato += row[1]; alto += row[2];
    }
    const peMostri = mo.reduce((s, cr) => s + peDaGs(cr), 0);
    const grado = peMostri >= alto ? 'mortale' : peMostri >= moderato ? 'alto' : peMostri >= basso ? 'moderato' : 'basso';
    return { peMostri, soglie: { basso, moderato, alto }, grado };
  }

  function tiraRicarica(min = 5, rng = Math.random) {
    const tiro = Math.floor(rng() * 6) + 1;
    return { tiro, ricaricata: tiro >= (Number(min) || 5) };
  }

  function usaResistenzaLeggendaria(creatura) {
    if (!creatura || (Number(creatura.resistenzeLeggendarie) || 0) <= 0) return false;
    creatura.resistenzeLeggendarie -= 1;
    return true;
  }

  function usaAzioneLeggendaria(creatura, costo = 1) {
    const c = Math.max(1, Math.floor(costo) || 1);
    if (!creatura || (Number(creatura.azioniLeggendarie) || 0) < c) return false;
    creatura.azioniLeggendarie -= c;
    return true;
  }

  function ripristinaAzioniLeggendarie(creatura) {
    if (!creatura) return;
    creatura.azioniLeggendarie = Number(creatura.azioniLeggendarieMax) || 3;
  }

  const SQ_MOSTRI5E = {
    PE_GS, BUDGET_PG, peDaGs, difficoltaScontro,
    tiraRicarica, usaResistenzaLeggendaria, usaAzioneLeggendaria, ripristinaAzioniLeggendarie
  };
  if (isNode) module.exports = SQ_MOSTRI5E;
  else root.SQ_MOSTRI5E = SQ_MOSTRI5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
