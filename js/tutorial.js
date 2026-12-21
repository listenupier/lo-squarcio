/* Baratro — Tutorial interattivo "Capitolo 0" (4 step guidati con simulazione D&D 5e) */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const D5 = isNode ? require('./dnd5e/data5e.js') : root.SQ_DND5E;
  const RULES = isNode ? require('./dnd5e/rules5e.js') : root.SQ_RULES5E;
  const MAPGEN = isNode ? require('./mapgen.js') : root.SQ_MAPGEN;

  const STEP = [
    {
      id: 'movimento',
      titolo: 'Passo 1 · Muoversi sulla griglia',
      istruzione: 'Sposta il tuo personaggio lungo il cunicolo verso i Ratti di Sentina.',
      consiglio: 'Ogni quadretto vale 1,5 m. La luce della tua pedina svela la nebbia di guerra.',
      azioneRichiesta: 'muovi'
    },
    {
      id: 'prova',
      titolo: 'Passo 2 · Prova di Abilità (d20)',
      istruzione: 'Ascolta i graffi nell\'oscurità: esegui una prova di Percezione (Difficoltà 10).',
      consiglio: 'Tiri un dado da 20 facce e aggiungi il bonus di Saggezza e quello di Competenza (+2 al livello 1). Devi arrivare almeno alla Difficoltà.',
      azioneRichiesta: 'prova'
    },
    {
      id: 'attacco',
      titolo: 'Passo 3 · Attacco contro la Classe Armatura',
      istruzione: 'Colpisci un Ratto di Sentina con la tua arma.',
      consiglio: 'Se il dado da 20 più il tuo bonus arriva almeno alla Classe Armatura del bersaglio (11), lo colpisci e tiri i danni dell\'arma. Un 20 sul dado è un critico: tiri i dadi dei danni due volte!',
      azioneRichiesta: 'attacca'
    },
    {
      id: 'lumite_eco',
      titolo: 'Passo 4 · Lumite e Sanità',
      istruzione: 'Accendi la lumite per illuminare il buio e osserva quanto pesa il buio sulla Sanità.',
      consiglio: 'Senza luce o Scurovisione negli strati profondi sei Accecato. La Sanità scende: sotto metà compare uno Stigma, sotto 20 una follia, a zero la mente si spezza.',
      azioneRichiesta: 'lumite_eco'
    }
  ];

  function normalizzaPg(pg) {
    if (pg && pg.stats && typeof pg.stats.FOR === 'number') {
      return {
        ...pg,
        stats: { ...pg.stats },
        competenze: Array.isArray(pg.competenze) ? [...pg.competenze] : [],
        armi: Array.isArray(pg.armi) && pg.armi.length ? [...pg.armi] : ['pugnale'],
        follia: Array.isArray(pg.follia) ? [...pg.follia] : [],
        condizioni: Array.isArray(pg.condizioni) ? [...pg.condizioni] : []
      };
    }
    return RULES.creaDaArchetipo('muro', { nome: (pg && pg.nome) || 'Iseo' });
  }

  function trovaCelleLibereMostri(mappa, pgPos, count) {
    const res = [];
    const occupate = new Set([`${pgPos.x},${pgPos.y}`]);
    for (const s of mappa.spawnMostri || []) {
      const k = `${s.x},${s.y}`;
      if (!occupate.has(k) && mappa.celle[s.y]?.[s.x] === 0) {
        res.push({ x: s.x, y: s.y });
        occupate.add(k);
        if (res.length >= count) return res;
      }
    }
    for (let y = 0; y < mappa.rows && res.length < count; y++) {
      for (let x = mappa.cols - 1; x >= 0 && res.length < count; x--) {
        const k = `${x},${y}`;
        if (!occupate.has(k) && mappa.celle[y][x] === 0) {
          res.push({ x, y });
          occupate.add(k);
        }
      }
    }
    return res;
  }

  function avviaTutorial(pg) {
    const mappa = MAPGEN.generaStanza({ strato: 0, seed: 101, cols: 8, rows: 6 });
    const pgNorm = normalizzaPg(pg);
    const pgPos = mappa.spawnPg && mappa.spawnPg[0]
      ? { x: mappa.spawnPg[0].x, y: mappa.spawnPg[0].y }
      : { x: 1, y: 4 };
    const posMostri = trovaCelleLibereMostri(mappa, pgPos, 2);
    const nemici = posMostri.map((pos, idx) => ({
      uid: `ratto_${idx + 1}`,
      id: 'ratto_sentina',
      nome: `Ratto di Sentina ${idx + 1}`,
      tipo: 'mostro',
      x: pos.x,
      y: pos.y,
      hp: 7,
      max: 7,
      ca: 11,
      atk: 3
    }));

    const visibilita = MAPGEN.calcolaVisibilita(mappa, [{ x: pgPos.x, y: pgPos.y, raggioChiara: 2, raggioPenombra: 4 }]);

    return {
      step: 0,
      completato: false,
      mappa,
      visibilita,
      pg: pgNorm,
      pgPos,
      nemici,
      ultimoEsito: null,
      log: ['Capitolo 0 avviato: 2 Ratti di Sentina si muovono nel cunicolo.']
    };
  }

  function scegliProssimaCella(mappa, pgPos, nemici, destOpt) {
    if (
      destOpt &&
      Number.isInteger(destOpt.x) &&
      Number.isInteger(destOpt.y) &&
      mappa.celle[destOpt.y]?.[destOpt.x] === 0 &&
      (destOpt.x !== pgPos.x || destOpt.y !== pgPos.y)
    ) {
      return { x: destOpt.x, y: destOpt.y };
    }
    const target = nemici[0] || { x: mappa.cols - 1, y: 0 };
    const occupate = new Set(nemici.map((n) => `${n.x},${n.y}`));
    let best = null;
    let bestDist = Infinity;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = pgPos.x + dx;
        const ny = pgPos.y + dy;
        if (nx < 0 || nx >= mappa.cols || ny < 0 || ny >= mappa.rows) continue;
        if (mappa.celle[ny][nx] !== 0) continue;
        if (occupate.has(`${nx},${ny}`)) continue;
        const d = Math.abs(nx - target.x) + Math.abs(ny - target.y);
        if (d < bestDist) {
          bestDist = d;
          best = { x: nx, y: ny };
        }
      }
    }
    return best || { x: pgPos.x, y: pgPos.y };
  }

  function avanzaStep(statoTut, azione, opts = {}) {
    if (!statoTut || statoTut.completato) return statoTut;
    const stepObj = STEP[statoTut.step];
    if (!stepObj || azione !== stepObj.azioneRichiesta) {
      return {
        ...statoTut,
        ultimoEsito: {
          ok: false,
          azione,
          messaggio: `Azione fuori sequenza: esegui "${stepObj ? stepObj.azioneRichiesta : ''}".`
        }
      };
    }

    const pg = normalizzaPg(statoTut.pg);
    const nemici = statoTut.nemici.map((n) => ({ ...n }));
    let pgPos = { ...statoTut.pgPos };
    let visibilita = statoTut.visibilita;
    let ultimoEsito;

    if (azione === 'muovi') {
      const da = { ...pgPos };
      pgPos = scegliProssimaCella(statoTut.mappa, pgPos, nemici, opts.dest);
      visibilita = MAPGEN.calcolaVisibilita(statoTut.mappa, [{ x: pgPos.x, y: pgPos.y, raggioChiara: 2, raggioPenombra: 4 }]);
      const dist = RULES.distanzaGriglia(da, pgPos);
      ultimoEsito = {
        ok: true,
        azione: 'muovi',
        da,
        a: pgPos,
        distanza: dist,
        messaggio: `Ti sposti di ${dist} ${dist === 1 ? 'casella' : 'caselle'} verso i ratti.`
      };
    } else if (azione === 'prova') {
      const abilita = opts.abilita || 'percezione';
      const cd = Number.isFinite(opts.cd) ? opts.cd : 10;
      const res = RULES.provaAbilita(pg, abilita, cd, { rng: opts.rng });
      ultimoEsito = {
        ok: true,
        azione: 'prova',
        abilita,
        tiro: res.tiro,
        tot: res.tot,
        cd,
        successo: res.ok,
        messaggio: `Percezione: tiro ${res.tiro}, totale ${res.tot}, servivano ${cd} (Difficoltà) (${res.ok ? 'riuscita!' : 'fallita, ma hai imparato il tiro!'}).`
      };
    } else if (azione === 'attacca') {
      const bersaglio = nemici.find((n) => n.hp > 0) || nemici[0];
      const armaId = (pg.armi && D5.ARMI[pg.armi[0]] ? pg.armi[0] : 'pugnale');
      const res = RULES.attaccoArma(pg, bersaglio, armaId, { rng: opts.rng });
      if (res.colpito) {
        bersaglio.hp = Math.max(0, bersaglio.hp - res.danni);
      }
      ultimoEsito = {
        ok: true,
        azione: 'attacca',
        armaId,
        bersaglio: bersaglio.nome,
        colpito: res.colpito,
        crit: res.crit,
        fumble: res.fumble,
        tiro: res.tiro,
        danni: res.danni,
        messaggio: res.colpito
          ? `Colpisci ${bersaglio.nome} (d20 ${res.tiro}${res.crit ? ' CRITICO' : ''}) per ${res.danni} danni!`
          : `Manchi ${bersaglio.nome} (tiro ${res.tiro}, serviva almeno ${bersaglio.ca}: la sua Classe Armatura).`
      };
    } else if (azione === 'lumite_eco') {
      const luce = RULES.verificaLuceStrato(pg, 0, true, false);
      const ecoRes = RULES.applicaEco(pg, 1);
      // 1 punto Eco del vecchio motore = 3 di Sanità, come in partita
      const sanMax = pg.sanMax || Math.min(100, (pg.stats.SAG || 10) * 5);
      pg.sanMax = sanMax;
      pg.san = Math.max(0, (Number.isFinite(pg.san) ? pg.san : sanMax) - 3);
      ultimoEsito = {
        ok: true,
        azione: 'lumite_eco',
        luce,
        eco: ecoRes,
        messaggio: `Lumite accesa (${luce.accecato ? 'accecato' : 'visibilità chiara'}). Il buio ti ha già tolto 3 punti di Sanità: ora ne hai ${pg.san} su ${sanMax}.`
      };
    }

    const nextStep = statoTut.step + 1;
    const completato = nextStep >= STEP.length;
    return {
      ...statoTut,
      step: nextStep,
      completato,
      pg,
      pgPos,
      nemici,
      visibilita,
      ultimoEsito,
      log: [ultimoEsito.messaggio, ...(statoTut.log || [])].slice(0, 20)
    };
  }

  const SQ_TUTORIAL = {
    STEP,
    avviaTutorial,
    avanzaStep
  };

  if (isNode) module.exports = SQ_TUTORIAL;
  else root.SQ_TUTORIAL = SQ_TUTORIAL;
})(typeof globalThis !== 'undefined' ? globalThis : this);
