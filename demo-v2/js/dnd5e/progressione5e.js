/* Baratro D&D 5e (SRD 5.2) — Progressione 1-20, Point Buy 27, PF retroattivi e Multiclasse completo. */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';

  // Tabella PE SRD 5.2 per livelli 1-20
  const PE_LIVELLO = [
    0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000,
    85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000
  ];
  const ARRAY_STANDARD = [15, 14, 13, 12, 10, 8];
  const COSTO_PB = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };
  const SOGLIE_ASI = [4, 8, 12, 16, 19];

  // Prerequisiti multiclasse SRD 5.2 (valore >= 13; array = almeno una delle caratteristiche, es. Guerriero FOR o DES)
  const PREREQUISITI_MC = {
    barbaro: { tutte: ['FOR'] },
    bardo: { tutte: ['CAR'] },
    chierico: { tutte: ['SAG'] },
    druido: { tutte: ['SAG'] },
    guerriero: { unaDi: ['FOR', 'DES'] },
    ladro: { tutte: ['DES'] },
    mago: { tutte: ['INT'] },
    monaco: { tutte: ['DES', 'SAG'] },
    paladino: { tutte: ['FOR', 'CAR'] },
    ranger: { tutte: ['DES', 'SAG'] },
    stregone: { tutte: ['CAR'] },
    warlock: { tutte: ['CAR'] },
    ecomante: { tutte: ['SAG'] }
  };

  const INCANTATORE = {
    bardo: 1, chierico: 1, druido: 1, mago: 1, stregone: 1,
    paladino: 0.5, ranger: 0.5
  };

  function livelloDaPe(pe) {
    const x = Math.max(0, Number(pe) || 0);
    let liv = 1;
    for (let i = 0; i < PE_LIVELLO.length; i++) if (x >= PE_LIVELLO[i]) liv = i + 1;
    return liv;
  }

  function competenza(livello) {
    const l = Math.max(1, Math.min(20, Math.floor(livello) || 1));
    return 2 + Math.floor((l - 1) / 4);
  }

  // PF massimi con media fissa (dv/2 + 1) ai livelli >= 2 e modificatore COS retroattivo
  function pfLivello(dv, cosMod, livello) {
    const l = Math.max(1, Math.min(20, Math.floor(livello) || 1));
    const d = Math.max(6, Number(dv) || 8);
    const c = Number(cosMod) || 0;
    const perLiv = Math.max(1, Math.floor(d / 2) + 1 + c);
    return Math.max(1, d + c) + (l - 1) * perLiv;
  }

  function aumentiCaratteristica(livello) {
    const l = Math.max(1, Math.min(20, Math.floor(livello) || 1));
    return SOGLIE_ASI.filter((s) => l >= s).length;
  }

  function verificaPointBuy(stats) {
    const chiavi = ['FOR', 'DES', 'COS', 'INT', 'SAG', 'CAR'];
    let spesi = 0;
    for (const k of chiavi) {
      const v = stats && stats[k];
      if (!Number.isInteger(v) || v < 8 || v > 15) return { ok: false, spesi, motivo: 'Valore fuori 8-15: ' + k };
      spesi += COSTO_PB[v];
    }
    return { ok: spesi <= 27, spesi, residui: 27 - spesi };
  }

  function controllaPrerequisito(stats, classe) {
    const req = PREREQUISITI_MC[String(classe || '').toLowerCase()];
    if (!req) return { ok: false, motivo: 'Classe sconosciuta: ' + classe };
    const s = stats || {};
    if (req.tutte) {
      for (const k of req.tutte) if ((Number(s[k]) || 0) < 13) return { ok: false, motivo: `Serve ${k} almeno 13` };
    }
    if (req.unaDi) {
      if (!req.unaDi.some((k) => (Number(s[k]) || 0) >= 13)) return { ok: false, motivo: `Serve ${req.unaDi.join(' o ')} almeno 13` };
    }
    return { ok: true };
  }

  function puoMulticlasse(pg, classeDest) {
    if (!pg || !pg.stats) return { ok: false, motivo: 'Scheda mancante' };
    if (pg.classe) {
      const r0 = controllaPrerequisito(pg.stats, pg.classe);
      if (!r0.ok) return r0;
    }
    return controllaPrerequisito(pg.stats, classeDest);
  }

  function livelloIncantatoreMulticlasse(classi) {
    let tot = 0;
    for (const [cl, liv] of Object.entries(classi || {})) {
      const mult = INCANTATORE[String(cl).toLowerCase()] || 0;
      const l = Math.max(0, Math.floor(liv) || 0);
      tot += mult === 1 ? l : Math.floor(l * mult);
    }
    return tot;
  }

  function attaccoExtraMulticlasse(classi) {
    let max = 1;
    const marziali = new Set(['barbaro', 'guerriero', 'monaco', 'paladino', 'ranger']);
    for (const [cl, liv] of Object.entries(classi || {})) {
      const c = String(cl).toLowerCase();
      const l = Math.floor(liv) || 0;
      if (c === 'guerriero') {
        if (l >= 20) max = Math.max(max, 4);
        else if (l >= 11) max = Math.max(max, 3);
        else if (l >= 5) max = Math.max(max, 2);
      } else if (marziali.has(c) && l >= 5) {
        max = Math.max(max, 2);
      }
    }
    return max;
  }

  const SQ_PROGRESSIONE5E = {
    PE_LIVELLO, ARRAY_STANDARD, PREREQUISITI_MC,
    livelloDaPe, competenza, pfLivello, aumentiCaratteristica,
    verificaPointBuy, puoMulticlasse, livelloIncantatoreMulticlasse, attaccoExtraMulticlasse
  };
  if (isNode) module.exports = SQ_PROGRESSIONE5E;
  else root.SQ_PROGRESSIONE5E = SQ_PROGRESSIONE5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
