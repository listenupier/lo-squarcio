/* Baratro D&D 5e (SRD 5.2) — Esplorazione e ambiente: viaggio, cadute, soffocamento, sfinimento 5.2, oggetti. */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';

  const RITMI = {
    lento: { kmOra: 3, kmGiorno: 27, furtivita: true, percezionePassiva: 0 },
    normale: { kmOra: 4.5, kmGiorno: 36, furtivita: false, percezionePassiva: 0 },
    veloce: { kmOra: 6, kmGiorno: 45, furtivita: false, percezionePassiva: -5 }
  };

  function marciaForzata(oreOltre8) {
    const h = Math.max(1, Math.floor(oreOltre8) || 1);
    return { ore: h, cd: 10 + h, stat: 'COS' };
  }

  // Caduta SRD: 1d6 contundente ogni 3 metri, tetto 20d6
  function dannoCaduta(metri, rng = Math.random) {
    const dadi = Math.min(20, Math.max(0, Math.floor((Number(metri) || 0) / 3)));
    let danno = 0;
    for (let i = 0; i < dadi; i++) danno += Math.floor(rng() * 6) + 1;
    return { dadi, danno, tipo: 'contundente', prono: danno > 0 };
  }

  // Soffocamento: round di sopravvivenza a fiato esaurito = max(1, mod COS)
  function turniSoffocamento(cosMod) {
    return Math.max(1, Math.floor(Number(cosMod) || 0));
  }

  // Sfinimento SRD 5.2: -2 ai tiri d20 per livello, -1,5 m velocità per livello, morte a livello 6
  function sfinimento52(livello) {
    const l = Math.max(0, Math.min(6, Math.floor(livello) || 0));
    return { livello: l, malusD20: l === 0 ? 0 : -2 * l, malusVel: l === 0 ? 0 : -(1.5 * l), morto: l >= 6 };
  }

  function dannoOggetto(ogg, danno) {
    if (!ogg) return { inflitti: 0, hp: 0, rotto: false };
    const d = Math.max(0, Math.floor(Number(danno) || 0));
    const soglia = Number(ogg.soglia) || 0;
    if (d < soglia) return { inflitti: 0, hp: ogg.hp, rotto: ogg.hp <= 0 };
    ogg.hp = Math.max(0, (Number(ogg.hp) || 0) - d);
    return { inflitti: d, hp: ogg.hp, rotto: ogg.hp <= 0 };
  }

  const SQ_AMBIENTE5E = { RITMI, marciaForzata, dannoCaduta, turniSoffocamento, sfinimento52, dannoOggetto };
  if (isNode) module.exports = SQ_AMBIENTE5E;
  else root.SQ_AMBIENTE5E = SQ_AMBIENTE5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
