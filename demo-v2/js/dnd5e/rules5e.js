/* Baratro D&D 5e — Motore regole SRD 5.2 + meccaniche dark fantasy (Eco, Follia, Luce 12 Strati) */
(function (root) {
  'use strict';

  const D5 = typeof module !== 'undefined' ? require('./data5e.js') : root.SQ_DND5E;
  const RZ = typeof module !== 'undefined' ? require('./razze5e.js') : root.SQ_RAZZE5E;

  function mod(val) {
    return Math.floor((val - 10) / 2);
  }

  function pb(lvl) {
    const n = Math.max(1, lvl || 1);
    return Math.ceil(n / 4) + 1;
  }

  function livelloDaXp(xp) {
    const val = xp || 0;
    const xpTable = D5.XP_LIVELLI;
    for (let i = xpTable.length - 1; i >= 0; i--) {
      if (val >= xpTable[i]) return i + 1;
    }
    return 1;
  }

  /* Multiclasse: pg.classe è la prima classe, pg.classi = {classe: livelli} c'è solo per chi ne ha due. */
  function classiDi(p) {
    if (!p) return [];
    const altre = p.classi ? Object.entries(p.classi).filter(([k, l]) => D5.CLASSI[k] && l > 0) : [];
    if (!altre.length) return [[p.classe, p.livello || 1]];
    return altre.sort(([a], [b]) => (b === p.classe) - (a === p.classe));
  }
  const livClasse = (p, k) => (classiDi(p).find(([c]) => c === k) || [k, 0])[1];
  // quanto vale una classe per poteri, attacchi e cariche: con due classi il doppio dei suoi livelli, ma sempre un livello meno
  // di chi ne ha una sola. Misurato (24 dic 2026): dividersi a metà perdeva il 16-18% dei capi, così il 7-9% come gli altri.
  const forza = (p, k) => { const l = livClasse(p, k), tot = (p && p.livello) || 1; return l && l < tot ? Math.max(l, Math.min(tot - 1, 2 * l)) : l; };
  // armi, armatura e scudo che sa usare: la seconda classe non insegna l'armatura pesante
  const PESI = ['nessuna', 'leggera', 'media', 'pesante'];
  function mestiere(p) {
    const cl = classiDi(p).map(([k]) => D5.CLASSI[k]).filter(Boolean);
    if (!cl.length) return null;
    const peso = Math.max(...cl.map((c, i) => Math.min(i ? 2 : 3, PESI.indexOf(c.armaturaMax))));
    return { armi: [...new Set(cl.flatMap((c) => c.armi))], armaturaMax: PESI[Math.max(0, peso)], scudo: cl.some((c) => c.scudo) };
  }
  // difesa senza armatura: barbaro (Costituzione) o monaco (Saggezza, senza scudo)
  const difesaNuda = (pg, scudo) => Math.max(0, livClasse(pg, 'barbaro') ? mod(pg.stats.COS) : 0, livClasse(pg, 'monaco') && !scudo ? mod(pg.stats.SAG) : 0);

  function calcolaCA(pg) {
    const desMod = mod(pg.stats.DES);
    // armi-speciali5e.js: un'armatura con un nome copre quella comune
    const speciale = pg.speciali && D5.armaturaSpeciale ? D5.armaturaSpeciale(pg) : null;
    const armatura = speciale || (pg.armatura ? D5.ARMATURE[pg.armatura] : null);
    const scudo = Boolean(pg.scudo || (pg.speciali && pg.speciali.scudo));
    let ca;

    if (!armatura) {
      ca = 10 + desMod + difesaNuda(pg, scudo);
    } else if (armatura.tipo === 'veste') {
      // non è peggio della difesa senza armatura di barbari e monaci
      ca = Math.max(armatura.caBase + desMod, 10 + desMod + difesaNuda(pg, scudo));
    } else if (armatura.tipo === 'leggera') {
      ca = armatura.caBase + Math.min(armatura.maxDes ?? Infinity, desMod);
    } else if (armatura.tipo === 'media') {
      ca = armatura.caBase + Math.min(armatura.maxDes ?? 2, desMod);
    } else {
      ca = armatura.caBase;
    }

    if (pg.razza === 'lucertola') ca = Math.max(ca, 13 + desMod); // le scaglie valgono quanto un'armatura leggera
    if (pg.razza === 'ferrato') ca += 1;
    if (armatura && pg.potenz) ca += pg.potenz[speciale ? speciale.id : 'armatura'] || 0;
    if (scudo) ca += 2;
    if (D5.caSpeciale) ca += D5.caSpeciale(pg);
    return ca;
  }

  function hpMax(pg) {
    const classeObj = D5.CLASSI[pg.classe];
    const razzaObj = D5.RAZZE[pg.razza];
    const dv = (classeObj && classeObj.dv) || 8;
    const lvl = Math.max(1, pg.livello || 1);
    const modCos = mod(pg.stats.COS);
    const bonusHp = pg.bonusHpLivello !== undefined
      ? pg.bonusHpLivello
      : ((razzaObj && razzaObj.bonusHpLivello) || 0);

    const lv1 = Math.max(1, dv + modCos + bonusHp);
    if (lvl === 1) return lv1;
    const dadi = classiDi(pg).reduce((t, [k, l], i) => t + (l - (i ? 0 : 1)) * (((D5.CLASSI[k] || {}).dv || 8) / 2 + 1), 0);
    return Math.max(lvl, lv1 + dadi + (lvl - 1) * (modCos + bonusHp));
  }

  function creaPg(opts = {}) {
    const razzaObj = D5.RAZZE[opts.razza] || D5.RAZZE.umano;
    const classeObj = D5.CLASSI[opts.classe] || D5.CLASSI.guerriero;
    const lvl = Math.max(1, opts.livello || 1);

    const pg = {
      id: opts.id || 'pg_' + Math.random().toString(36).slice(2, 8),
      owner: opts.owner || 'player',
      nome: opts.nome || classeObj.nome,
      razza: razzaObj.id,
      classe: classeObj.id,
      livello: lvl,
      xp: opts.xp !== undefined ? opts.xp : (D5.XP_LIVELLI[lvl - 1] || 0),
      stats: { FOR: 10, DES: 10, COS: 10, INT: 10, SAG: 10, CAR: 10, ...(opts.stats || {}) },
      competenze: RZ.competenze(razzaObj.id, classeObj.id, Array.isArray(opts.competenze) ? opts.competenze : []),
      tsCompetenti: [...classeObj.ts],
      armi: Array.isArray(opts.armi) ? [...opts.armi] : [],
      armatura: opts.armatura || null,
      scudo: Boolean(opts.scudo),
      incantesimi: Array.isArray(opts.incantesimi) ? [...opts.incantesimi] : [],
      semePaura: opts.semePaura || D5.SEMI_PAURA[0].id,
      equip: Array.isArray(opts.equip) ? [...opts.equip] : [],
      velBase: razzaObj.vel,
      scurovisione: razzaObj.scurovisione,
      bonusHpLivello: razzaObj.bonusHpLivello,
      sfinimento: 0,
      eco: 0,
      cicatrice: 0,
      follia: [],
      condizioni: [],
      stato: 'ok',
      morte: { successi: 0, fallimenti: 0 },
      dadiVitaDisp: lvl
    };

    pg.hpMax = hpMax(pg);
    pg.hp = pg.hpMax;
    pg.ca = calcolaCA(pg);
    // Eco (bibbia 2.2): SAG x 5, massimo 100. Sostituisce l'Eco nel motore 5e; eco resta per il motore vecchio.
    pg.sanMax = Math.min(100, pg.stats.SAG * 5);
    pg.san = pg.sanMax;
    pg.follieIndefinite = [];
    pg.stigmi = [];
    pg.background = (D5.BACKGROUND || []).some((b) => b.id === opts.background) ? opts.background : null;
    return pg;
  }

  // Personaggio di livello iniziale con la dotazione della sua classe: la stessa strada per chi è creato a mano e per gli eroi pronti
  /* opts.dotazione: le scelte fatte alla creazione, già controllate da js/dnd5e/creazione5e.js */
  function creaEroe(opts = {}) {
    const classe = D5.CLASSI[opts.classe] ? opts.classe : 'guerriero', d = opts.dotazione || D5.DOTAZIONE[classe];
    return Object.assign(creaPg({ ...opts, classe, stats: d.stats, competenze: d.abilita, armi: d.armi, armatura: d.armatura, scudo: d.scudo, incantesimi: d.incantesimi, equip: [] }), { dote: 1 });
  }

  function creaDaArchetipo(archetipoId, opts = {}) {
    const arch = D5.ARCHETIPI.find((a) => a.id === archetipoId);
    if (!arch) throw new Error(`Archetipo sconosciuto: ${archetipoId}`);
    return creaEroe({
      id: opts.id, owner: opts.owner, nome: opts.nome || arch.nome, livello: opts.livello,
      razza: arch.razza, classe: arch.classe, semePaura: arch.semePaura, background: opts.background
    });
  }

  /* I personaggi creati a mano prima del 26 dic 2026 partivano con 72 punti di caratteristica invece di 75 (l'eroina maga con 74).
     Quanti ne mancano si ricava dalla scheda: non cambia quando li si spende, quindi vale anche per le partite già iniziate. */
  function puntiArretrati(pg) {
    const somma = Object.values((pg && pg.stats) || {}).reduce((t, v) => t + v, 0);
    const manca = D5.SOMMA_PARTENZA - (somma - (pg.puntiFatti || 0) - 2 * (pg.asiFatti || 0));
    return manca > 0 && manca <= 3 ? manca : 0;
  }

  /* Le schede nate prima della dotazione comune (26 dic 2026) ricevono, una volta sola, le armi e le magie di partenza che mancavano.
     dote = già fatto: senza questo segno un'arma venduta tornerebbe a ogni partita. Dà soltanto, non toglie niente. */
  function completaDote(pg) {
    const d = pg && pg.v5e && D5.DOTAZIONE[pg.classe];
    if (!d || pg.dote) return [];
    pg.dote = 1;
    const nuove = [], medio = (a) => a.danno[0] * (a.danno[1] + 1) / 2, agile = (a) => a.stat === 'DES';
    pg.armi = pg.armi || []; pg.incantesimi = pg.incantesimi || [];
    for (const id of d.armi) {
      const k = D5.ARMI[id];
      if (pg.armi.length >= 4 || pg.armi.some((x) => D5.ARMI[x] && D5.ARMI[x].tipo === k.tipo && agile(D5.ARMI[x]) === agile(k) && medio(D5.ARMI[x]) >= medio(k))) continue;
      // nello scontro si usa la prima arma da mischia: quella giusta va davanti, a meno che l'altra sia già stata potenziata
      const curata = pg.armi.some((x) => (pg.potenz && pg.potenz[x]) || (pg.tempre && pg.tempre[x]));
      if (k.tipo === 'mischia' && !curata) pg.armi.unshift(id); else pg.armi.push(id);
      nuove.push(id);
    }
    for (const id of d.incantesimi) if (pg.incantesimi.length - (pg.magieFatte || 0) < d.incantesimi.length && !pg.incantesimi.includes(id)) { pg.incantesimi.push(id); nuove.push(id); }
    return nuove;
  }

  function tiraD20(opts = {}) {
    const {
      vantaggio = false,
      svantaggio = false,
      sfinimento = 0,
      bonus = 0,
      fortunato = false,
      rng = Math.random
    } = opts;

    const d20 = () => Math.floor(rng() * 20) + 1;
    // halfling: un 1 naturale si ritira, una volta per dado
    const roll = () => { const d = d20(); return d === 1 && fortunato ? d20() : d; };
    let dadi;
    let scelto;

    // Vantaggio e svantaggio si annullano: un solo tiro di d20
    if (vantaggio && !svantaggio) {
      dadi = [roll(), roll()];
      scelto = Math.max(dadi[0], dadi[1]);
    } else if (svantaggio && !vantaggio) {
      dadi = [roll(), roll()];
      scelto = Math.min(dadi[0], dadi[1]);
    } else {
      const d = roll();
      dadi = [d];
      scelto = d;
    }

    const tot = scelto + bonus - 2 * sfinimento;
    return {
      dadi,
      scelto,
      tot,
      crit: scelto === 20,
      fumble: scelto === 1
    };
  }

  function tiraDadi(spec, opts = {}) {
    const [n, d, b = 0] = spec;
    const { crit = false, rng = Math.random } = opts;
    const count = crit ? n * 2 : n;
    const tiri = [];
    let sum = 0;
    for (let i = 0; i < count; i++) {
      const r = Math.floor(rng() * d) + 1;
      tiri.push(r);
      sum += r;
    }
    return { tot: sum + b, tiri };
  }

  function provaAbilita(pg, abilitaId, cd, opts = {}) {
    const ab = D5.ABILITA[abilitaId];
    if (!ab) throw new Error(`Abilità sconosciuta: ${abilitaId}`);
    const modStat = mod(pg.stats[ab.stat]);
    const competente = Array.isArray(pg.competenze) && pg.competenze.includes(abilitaId);
    const pbApplicato = competente ? pb(pg.livello || 1) : 0;
    const bonus = modStat + pbApplicato + (opts.bonus || 0);

    const esito = tiraD20({
      vantaggio: Boolean(opts.vantaggio),
      svantaggio: Boolean(opts.svantaggio),
      sfinimento: pg.sfinimento || 0,
      fortunato: RZ.fortunato(pg),
      bonus,
      rng: opts.rng
    });

    return {
      ok: cd != null ? esito.tot >= cd : true,
      tot: esito.tot,
      tiro: esito.scelto,
      bonus,
      modStat,
      pbApplicato,
      crit: esito.crit,
      fumble: esito.fumble
    };
  }

  function tiroSalvezza(pg, stat, cd, opts = {}) {
    const modStat = mod(pg.stats[stat]);
    const tsList = pg.tsCompetenti || (D5.CLASSI[pg.classe] && D5.CLASSI[pg.classe].ts) || [];
    const pbApplicato = tsList.includes(stat) ? pb(pg.livello || 1) : 0;

    const eco = pg.eco || 0;
    const isMentale = stat === 'INT' || stat === 'SAG' || stat === 'CAR';
    const malusEco = isMentale ? (eco >= 7 ? -2 : (eco >= 4 ? -1 : 0)) : 0;
    const bonus = modStat + pbApplicato + malusEco + (opts.bonus || 0);

    const esito = tiraD20({
      vantaggio: Boolean(opts.vantaggio),
      svantaggio: Boolean(opts.svantaggio),
      sfinimento: pg.sfinimento || 0,
      fortunato: RZ.fortunato(pg),
      bonus,
      rng: opts.rng
    });

    return {
      ok: cd != null ? esito.tot >= cd : true,
      tot: esito.tot,
      tiro: esito.scelto,
      bonus,
      crit: esito.crit,
      fumble: esito.fumble
    };
  }

  function applicaEco(pg, delta, opts = {}) {
    const rng = opts.rng || Math.random;
    const prev = pg.eco || 0;
    const cicatrice = pg.cicatrice || 0;
    const next = Math.max(cicatrice, Math.min(10, prev + delta));
    pg.eco = next;

    let follia = null;
    if (prev < 7 && next >= 7) {
      pg.cicatrice = Math.min(9, cicatrice + 1);
      const entry = D5.ECO_FOLLIA_LUNGA[Math.floor(rng() * D5.ECO_FOLLIA_LUNGA.length)];
      follia = { tipo: 'lunga', ...entry };
      if (Array.isArray(pg.follia)) pg.follia.push(follia);
    } else if (prev < 4 && next >= 4) {
      const entry = D5.ECO_FOLLIA_BREVE[Math.floor(rng() * D5.ECO_FOLLIA_BREVE.length)];
      follia = { tipo: 'breve', ...entry };
      if (Array.isArray(pg.follia)) pg.follia.push(follia);
    }

    const smarrito = next >= 10;
    if (smarrito) pg.stato = 'smarrito';

    return {
      eco: pg.eco,
      cicatrice: pg.cicatrice || 0,
      follia,
      smarrito
    };
  }

  function verificaLuceStrato(pg, stratoIdx, haLumite, haTorcia) {
    const strato = D5.STRATI_LUCE[stratoIdx] || D5.STRATI_LUCE[0];
    const luce = strato.luce;
    const scurovisione = (pg && pg.scurovisione) || 0;

    if (haLumite) {
      return { accecato: false, svantaggioPercezione: false, ecoExtra: 0 };
    }
    if (haTorcia) {
      return luce === 'buio_eco'
        ? { accecato: false, svantaggioPercezione: true, ecoExtra: 0 }
        : { accecato: false, svantaggioPercezione: false, ecoExtra: 0 };
    }

    if (luce === 'chiara') {
      return { accecato: false, svantaggioPercezione: false, ecoExtra: 0 };
    }
    if (luce === 'penombra') {
      return scurovisione > 0
        ? { accecato: false, svantaggioPercezione: false, ecoExtra: 0 }
        : { accecato: false, svantaggioPercezione: true, ecoExtra: 0 };
    }
    if (luce === 'buio') {
      return scurovisione > 0
        ? { accecato: false, svantaggioPercezione: true, ecoExtra: 0 }
        : { accecato: true, svantaggioPercezione: true, ecoExtra: 1 };
    }
    // buio_eco: scurovisione inefficace
    return { accecato: true, svantaggioPercezione: true, ecoExtra: 1 };
  }

  function riposoBreve(pg, dadiVitaSpesi = 0, opts = {}) {
    const disp = pg.dadiVitaDisp || 0;
    const dadiUsati = Math.max(0, Math.min(dadiVitaSpesi, disp));
    const dv = (D5.CLASSI[pg.classe] && D5.CLASSI[pg.classe].dv) || 8;
    const modCos = mod(pg.stats.COS);

    let curaTot = 0;
    for (let i = 0; i < dadiUsati; i++) {
      const r = tiraDadi([1, dv, modCos], { rng: opts.rng });
      curaTot += Math.max(1, r.tot);
    }

    pg.dadiVitaDisp = disp - dadiUsati;
    const prevHp = pg.hp;
    const maxHp = pg.hpMax || hpMax(pg);
    pg.hp = Math.min(maxHp, prevHp + curaTot);
    const curati = pg.hp - prevHp;

    const prevEco = pg.eco || 0;
    const cic = pg.cicatrice || 0;
    const haInsonnia = Array.isArray(pg.follia) && pg.follia.some((f) => f.id === 'insonnia');
    if (!haInsonnia && prevEco > cic) {
      pg.eco = prevEco - 1;
    }
    const ecoRimossa = prevEco - (pg.eco || 0);

    return { curati, ecoRimossa, dadiUsati };
  }

  function riposoLungo(pg, opts = {}) {
    if (!opts.luogoSicuro) {
      return { ok: false, motivo: 'luogo_non_sicuro', curati: 0, sfinimentoRimosso: 0, ecoRimossa: 0 };
    }
    if (!opts.haRazione) {
      return { ok: false, motivo: 'nessuna_razione', curati: 0, sfinimentoRimosso: 0, ecoRimossa: 0 };
    }

    const maxHp = pg.hpMax || hpMax(pg);
    const curati = Math.max(0, maxHp - pg.hp);
    pg.hp = maxHp;

    const maxDv = pg.livello || 1;
    const recDv = Math.max(1, Math.floor(maxDv / 2));
    pg.dadiVitaDisp = Math.min(maxDv, (pg.dadiVitaDisp || 0) + recDv);

    const prevSf = pg.sfinimento || 0;
    pg.sfinimento = Math.max(0, prevSf - 1);
    const sfinimentoRimosso = prevSf - pg.sfinimento;

    const prevEco = pg.eco || 0;
    const cic = pg.cicatrice || 0;
    pg.eco = Math.max(cic, prevEco - 2);
    const ecoRimossa = prevEco - pg.eco;

    pg.follia = [];

    return { ok: true, curati, sfinimentoRimosso, ecoRimossa };
  }

  function tsMorte(pg, opts = {}) {
    const esito = tiraD20({ rng: opts.rng });
    const tiro = esito.scelto;
    if (!pg.morte) pg.morte = { successi: 0, fallimenti: 0 };

    if (tiro === 20) {
      pg.hp = 1;
      pg.stato = 'attivo';
      pg.morte = { successi: 0, fallimenti: 0 };
      return { stato: 'attivo', tiro, successi: 0, fallimenti: 0, rialzato: true };
    }

    if (tiro === 1) {
      pg.morte.fallimenti += 2;
    } else if (tiro >= 10) {
      pg.morte.successi += 1;
    } else {
      pg.morte.fallimenti += 1;
    }

    if (pg.morte.fallimenti >= 3) {
      pg.stato = 'morto';
    } else if (pg.morte.successi >= 3) {
      pg.stato = 'stabilizzato';
    } else if (!pg.stato) {
      pg.stato = 'privo_di_sensi';
    }

    return {
      stato: pg.stato,
      tiro,
      successi: pg.morte.successi,
      fallimenti: pg.morte.fallimenti,
      rialzato: false
    };
  }

  function distanzaGriglia(a, b) {
    return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
  }

  function attaccoArma(attaccante, bersaglio, armaId, opts = {}) {
    const arma = D5.ARMI[armaId];
    if (!arma) throw new Error(`Arma sconosciuta: ${armaId}`);

    const isAccurata = arma.proprieta && arma.proprieta.includes('accurata');
    const modStat = isAccurata
      ? Math.max(mod(attaccante.stats.FOR), mod(attaccante.stats.DES))
      : mod(attaccante.stats[arma.stat]);

    const classeObj = mestiere(attaccante);
    const competente = opts.competente !== undefined
      ? opts.competente
      : (!classeObj ||
          classeObj.armi.includes(arma.cat) ||
          classeObj.armi.includes(armaId) ||
          (Array.isArray(attaccante.armi) && attaccante.armi.includes(armaId)));

    const pbApp = competente ? pb(attaccante.livello || 1) : 0;
    const bonusAttacco = modStat + pbApp + (opts.bonusAttacco || 0);

    const esitoD20 = tiraD20({
      vantaggio: Boolean(opts.vantaggio),
      svantaggio: Boolean(opts.svantaggio),
      sfinimento: attaccante.sfinimento || 0,
      bonus: bonusAttacco,
      rng: opts.rng
    });

    const caBersaglio = bersaglio.ca != null ? bersaglio.ca : calcolaCA(bersaglio);
    const crit = esitoD20.crit;
    const fumble = esitoD20.fumble;
    const colpito = !fumble && (crit || esitoD20.tot >= caBersaglio);

    let danni = 0;
    if (colpito) {
      const resDanni = tiraDadi(
        [arma.danno[0], arma.danno[1], modStat + (opts.bonusDanno || 0)],
        { crit, rng: opts.rng }
      );
      danni = Math.max(1, resDanni.tot);
    }

    return {
      colpito,
      crit,
      fumble,
      tiro: esitoD20.scelto,
      danni,
      tipoDanno: arma.dannoTipo,
      esitoD20
    };
  }

  const SQ_RULES5E = {
    mod,
    pb,
    livelloDaXp,
    creaPg,
    creaEroe,
    creaDaArchetipo,
    puntiArretrati,
    completaDote,
    classiDi,
    livClasse,
    forza,
    mestiere,
    calcolaCA,
    hpMax,
    tiraD20,
    tiraDadi,
    provaAbilita,
    tiroSalvezza,
    applicaEco,
    verificaLuceStrato,
    riposoBreve,
    riposoLungo,
    tsMorte,
    distanzaGriglia,
    attaccoArma
  };

  if (typeof module !== 'undefined') module.exports = SQ_RULES5E;
  else root.SQ_RULES5E = SQ_RULES5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
