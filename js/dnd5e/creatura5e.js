/* Baratro D&D 5e — Creature unificate (PG e mostri) per lo scontro tattico su griglia */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const D5 = isNode ? require('./data5e.js') : root.SQ_DND5E;
  const R5 = isNode ? require('./rules5e.js') : root.SQ_RULES5E;
  const MG = isNode ? require('./magia5e.js') : root.SQ_MAGIA5E;
  const PV = isNode ? require('./privilegi5e.js') : root.SQ_PRIVILEGI5E;

  const EC = isNode ? require('./ecomante5e.js') : root.SQ_ECOMANTE5E;
  const RZ = isNode ? require('./razze5e.js') : root.SQ_RAZZE5E;
  const RP = isNode ? require('./reperti5e.js') : root.SQ_REPERTI5E;
  const AL = isNode ? require('./albero5e.js') : root.SQ_ALBERO5E;
  const SP = isNode ? require('./armi-speciali5e.js') : root.SQ_SPECIALI5E;

  const METRI_QUADRETTO = 1.5;
  const EXTRA_ATTACCO_2 = ['barbaro', 'ranger', 'paladino', 'monaco'];
  const colpiDi = (k, lv) => (k === 'guerriero' ? (lv >= 20 ? 4 : lv >= 11 ? 3 : lv >= 5 ? 2 : 1) : EXTRA_ATTACCO_2.includes(k) && lv >= 5 ? 2 : 1);

  function quadrettiDaMetri(m) {
    return Math.floor((m || 0) / METRI_QUADRETTO);
  }

  function competenteArma(pg, arma) {
    const classe = R5.mestiere(pg);
    if (!classe) return true;
    return classe.armi.includes(arma.cat) || classe.armi.includes(arma.id) ||
      (Array.isArray(pg.armi) && pg.armi.includes(arma.id));
  }

  function attaccoDaArma(pg, armaId) {
    const arma = D5.ARMI[armaId];
    if (!arma) return null;
    const prop = arma.proprieta || [];
    const modStat = prop.includes('accurata')
      ? Math.max(R5.mod(pg.stats.FOR), R5.mod(pg.stats.DES))
      : R5.mod(pg.stats[arma.stat]);
    const pb = competenteArma(pg, arma) ? R5.pb(pg.livello || 1) : 0;
    return {
      id: arma.id,
      nome: arma.nome,
      tipo: arma.tipo === 'distanza' ? 'distanza' : 'mischia',
      bonus: modStat + pb + ((pg.potenz && pg.potenz[arma.id]) || 0),
      danno: [arma.danno[0], arma.danno[1], modStat + ((pg.potenz && pg.potenz[arma.id]) || 0)],
      tipoDanno: AL.tipoTempra(pg, arma.id) || arma.dannoTipo,
      portata: prop.includes('portata') ? 2 : 1,
      gittata: arma.gittata ? [...arma.gittata] : null,
      leggera: prop.includes('leggera'),
      accurata: prop.includes('accurata'),
      dueMani: prop.includes('due_mani')
    };
  }

  function colpoSenzArmi(pg) {
    const m = R5.mod(pg.stats.FOR);
    return {
      id: 'senz_armi', nome: 'Colpo senz\'armi', tipo: 'mischia',
      bonus: m + R5.pb(pg.livello || 1), danno: [0, 1, 1 + m], tipoDanno: 'contundente',
      portata: 1, gittata: null
    };
  }

  function base(extra) {
    return {
      taglia: 'media', hpTemp: 0, resistenze: [], immunita: [], vulnerabilita: [],
      condizioni: [], stato: 'attivo', reazione: true, schivata: false,
      morte: { successi: 0, fallimenti: 0 },
      ...extra
    };
  }

  function daPg(pg, pos) {
    const attacchi = (pg.armi || []).map((a) => attaccoDaArma(pg, a)).filter(Boolean);
    if (!attacchi.length) attacchi.push(colpoSenzArmi(pg));
    return RZ.braccia(SP.applica(RP.applica(RZ.applica(EC.applica(base({
      lato: 'pg',
      id: pg.id,
      nome: pg.nome,
      x: pos.x,
      y: pos.y,
      vel: Number.isFinite(pg.velBase) ? pg.velBase : 6,
      ca: pg.ca != null ? pg.ca : R5.calcolaCA(pg),
      hp: pg.hp,
      hpMax: pg.hpMax || R5.hpMax(pg),
      stats: { ...pg.stats },
      livello: pg.livello || 1,
      classe: pg.classe,
      ...(pg.background ? { background: pg.background } : {}),
      ...(pg.classi ? { classi: { ...pg.classi } } : {}),
      ...(pg.strada ? { strada: pg.strada } : {}),
      ...(pg.dono ? { dono: pg.dono } : {}),
      ...(pg.nodi && pg.nodi.length ? { nodi: [...pg.nodi] } : {}),
      ...(pg.potenz ? { potenz: { ...pg.potenz } } : {}),
      ...(pg.tempre ? { tempre: { ...pg.tempre } } : {}),
      competenze: [...(pg.competenze || [])],
      ...(pg.tsCompetenti ? { tsCompetenti: [...pg.tsCompetenti] } : {}),
      attacchi,
      ...(pg.scudo || (pg.speciali && pg.speciali.scudo) ? { conScudo: true } : {}),
      poteri: PV.usiIniziali(pg),
      incantesimi: [...(pg.incantesimi || [])],
      ...(pg.fontiMagie ? { fontiMagie: { ...pg.fontiMagie } } : {}),
      slotMax: MG.slotDi(pg),
      slot: pg.slot ? { ...pg.slot } : MG.slotDi(pg),
      scurovisione: quadrettiDaMetri(pg.scurovisione),
      ...(pg.san === 0 ? { stato: 'perduto' } : {}),
      san: Number.isFinite(pg.san) ? pg.san : Math.min(100, ((pg.stats && pg.stats.SAG) || 10) * 5),
      sanMax: Number.isFinite(pg.sanMax) ? pg.sanMax : Math.min(100, ((pg.stats && pg.stats.SAG) || 10) * 5),
      follieIndefinite: [...(pg.follieIndefinite || [])],
      stigmi: [...(pg.stigmi || [])],
      ...((pg.ferite || []).length ? { ferite: [...pg.ferite] } : {}),
      ref: pg
    })), pg), pg), pg));
  }

  function daMostro(scheda, pos, uid) {
    return base({
      lato: 'mostri',
      id: uid,
      tipoMostro: scheda.id,
      ruolo: scheda.ruolo || null,
      tratto: scheda.tratto || null,
      nome: scheda.nome,
      x: pos.x,
      y: pos.y,
      taglia: scheda.taglia || 'media',
      vel: Number.isFinite(scheda.vel) ? scheda.vel : 6,
      ca: scheda.ca,
      hp: scheda.hp,
      hpMax: scheda.maxHp || scheda.hp,
      stats: { ...(scheda.stats || {}) },
      cr: scheda.cr,
      multiattacco: scheda.multiattacco || 1,
      manovre: [...(scheda.manovre || [])],
      competenze: [...(scheda.competenze || [])],
      ts: [...(scheda.ts || [])],
      attacchi: (scheda.attacchi || []).map((a, i) => ({
        id: a.id || `att_${i}`,
        nome: a.nome,
        tipo: a.distanza || a.gittata ? 'distanza' : 'mischia',
        bonus: a.bonus,
        danno: [...a.danno],
        tipoDanno: a.tipo || a.tipoDanno || 'contundente',
        portata: a.portata || 1,
        gittata: a.gittata ? [...a.gittata] : null,
        leggera: Boolean(a.leggera)
      })),
      scurovisione: Number.isFinite(scheda.scurovisione) ? scheda.scurovisione : 12,
      resistenze: [...(scheda.resistenze || [])],
      immunita: [...(scheda.immunita || [])],
      vulnerabilita: [...(scheda.vulnerabilita || [])],
      // boss: azioni e resistenze leggendarie, attacco speciale a ricarica (5-6 sul d6)
      azioniLeggendarie: scheda.azioniLeggendarie || 0,
      azioniLeggendarieMax: scheda.azioniLeggendarie || 0,
      resistenzeLeggendarie: scheda.resistenzeLeggendarie || 0,
      ricarica: scheda.ricarica ? { ...scheda.ricarica, danno: [...scheda.ricarica.danno], pronta: true } : null,
      // tana: effetti all'inizio di ogni giro (combat5e.azioneTana)
      tana: Array.isArray(scheda.tana) ? scheda.tana.map((t) => ({ ...t, ...(t.danno ? { danno: [...t.danno] } : {}) })) : null,
      tanaUltima: -1
    });
  }

  function attacchiPerAzione(c) {
    if (c.lato !== 'pg' || c.alleato) return c.multiattacco || 1;
    return Math.max(...R5.classiDi(c).map(([k]) => colpiDi(k, R5.forza(c, k)))); // due classi: gli attacchi extra non si sommano
  }

  const SQ_CREATURA5E = { daPg, daMostro, attacchiPerAzione, attaccoDaArma, quadrettiDaMetri };

  if (isNode) module.exports = SQ_CREATURA5E;
  else root.SQ_CREATURA5E = SQ_CREATURA5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
