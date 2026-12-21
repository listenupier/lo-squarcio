/* Baratro D&D 5e — Adattatore di compatibilità per scene, prove e mostri legacy di Claude */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const D5 = isNode ? require('./data5e.js') : root.SQ_DND5E;
  const R5 = isNode ? require('./rules5e.js') : root.SQ_RULES5E;

  const DEFAULT_ABILITA_5E = {
    FOR: 'atletica',
    DES: 'acrobazia',
    COS: null,
    INT: 'indagare',
    SAG: 'percezione',
    CAR: 'persuasione'
  };

  const CR_PER_STRATO = [0.25, 0.5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  const ATTACCO_PER_ABIL = {
    veleno: { nome: 'Tocco Venefico', tipo: 'veleno' },
    area: { nome: "Onda d'Eco", tipo: 'psichico' },
    doppio: { nome: 'Doppio Artiglio', tipo: 'tagliente' },
    ruba: { nome: 'Mano Lesta', tipo: 'perforante' },
    corazza: { nome: 'Impatto Pesante', tipo: 'contundente' },
    rigenera: { nome: 'Sferzata di Radici', tipo: 'contundente' }
  };

  function slugId(nome) {
    const slug = String(nome || 'mostro')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
    return slug || 'mostro';
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  /**
   * Mappa una prova legacy {stat, cd} nella corrispondente caratteristica e abilità 5e.
   */
  function mappaProvaLegacy(provaLegacy, contestoTesto) {
    const { stat, cd, abilita } = provaLegacy || {};
    const txt = String(contestoTesto || '');

    // l'abilità scritta nella scena vince su quella indovinata dal testo
    if (abilita && D5.ABILITA[abilita]) return { stat5e: D5.ABILITA[abilita].stat, abilita, cd };

    if (stat === 'FOR') {
      return { stat5e: 'FOR', abilita: 'atletica', cd };
    }

    if (stat === 'AGI') {
      if (/silenz|nascond|ombra|furtiv|piano|sgattaiol|strisci/i.test(txt)) {
        return { stat5e: 'DES', abilita: 'furtivita', cd };
      }
      if (/ruba|borsegg|nodo|scassin|corda|afferra|prendi/i.test(txt)) {
        return { stat5e: 'DES', abilita: 'rapidita_mano', cd };
      }
      return { stat5e: 'DES', abilita: 'acrobazia', cd };
    }

    if (stat === 'MEN') {
      if (/parl|convinc|menti|ingann|chied|negozi|minacc|intimid/i.test(txt)) {
        if (/minacc|intimid|urla/i.test(txt)) {
          return { stat5e: 'CAR', abilita: 'intimidire', cd };
        }
        if (/menti|ingann|fingi/i.test(txt)) {
          return { stat5e: 'CAR', abilita: 'inganno', cd };
        }
        return { stat5e: 'CAR', abilita: 'persuasione', cd };
      }
      if (/leggi|decifr|studia|cerca|esamin|ricorda|storia|mappa|registro/i.test(txt)) {
        return { stat5e: 'INT', abilita: 'indagare', cd };
      }
      if (/prega|altare|coro|campan|ritual|bened/i.test(txt)) {
        return { stat5e: 'INT', abilita: 'religione', cd };
      }
      return { stat5e: 'SAG', abilita: 'percezione', cd };
    }

    if (Object.prototype.hasOwnProperty.call(DEFAULT_ABILITA_5E, stat)) {
      const abilitaValida = abilita && D5.ABILITA[abilita] ? abilita : DEFAULT_ABILITA_5E[stat];
      return { stat5e: stat, abilita: abilitaValida, cd };
    }

    return { stat5e: 'SAG', abilita: 'percezione', cd };
  }

  /**
   * Risolve una prova di scena legacy delegando al motore regole 5e.
   */
  function risolviProvaScena(pg, provaLegacy, contestoTesto, opts = {}) {
    const mapped = mappaProvaLegacy(provaLegacy, contestoTesto);
    const res = mapped.abilita && D5.ABILITA[mapped.abilita]
      ? R5.provaAbilita(pg, mapped.abilita, mapped.cd, opts)
      : R5.tiroSalvezza(pg, mapped.stat5e, mapped.cd, opts);

    return {
      ...res,
      stat5e: mapped.stat5e,
      abilita: mapped.abilita,
      cd: mapped.cd
    };
  }

  /**
   * Converte un mostro legacy di js/data.js in uno statblock D&D 5e.
   */
  function convertiMostroLegacy(mostroData, stratoIdx) {
    const m = mostroData || {};
    const strato = clamp(
      Number.isFinite(stratoIdx) ? stratoIdx : (Number.isFinite(m.s) ? m.s : 0),
      0,
      11
    );
    const elite = Boolean(m.elite);
    const ca = Math.max(10, Number(m.dif) || 10);
    const hp = Math.max(4, Number(m.vita) || 4);
    const atk = Number.isFinite(m.atk) ? m.atk : 2;
    const eco = Number(m.eco) || 0;
    const abil = m.abil || null;

    const baseCr = CR_PER_STRATO[strato] !== undefined ? CR_PER_STRATO[strato] : 1;
    const cr = clamp(elite ? (baseCr < 1 ? 1 : baseCr + 2) : baseCr, 0.25, 12);

    const dannoRaw = Array.isArray(m.danno) ? m.danno : [1, 6, 0];
    const danno = [
      Math.max(1, Number(dannoRaw[0]) || 1),
      Math.max(4, Number(dannoRaw[1]) || 6),
      Number(dannoRaw[2]) || 0
    ];

    const profiloAtk = (abil && ATTACCO_PER_ABIL[abil]) || {
      nome: 'Colpo',
      tipo: eco >= 2 ? 'necrotico' : 'contundente'
    };

    const stats = {
      FOR: clamp(10 + atk, 6, 22),
      DES: clamp(10 + (ca - 10) + (abil === 'doppio' ? 2 : 0), 8, 22),
      COS: clamp(10 + Math.floor((hp - 8) / 8) * 2, 8, 22),
      INT: clamp((eco > 0 ? 10 : 6) + Math.floor(strato / 2), 4, 20),
      SAG: clamp(10 + Math.floor(strato / 2) + (elite ? 2 : 0), 8, 20),
      CAR: clamp((eco > 0 ? 10 + eco * 2 : 6) + Math.floor(strato / 3), 4, 20)
    };

    return {
      id: m.id || slugId(m.n),
      nome: m.n || 'Creatura del Baratro',
      strato,
      cr,
      ca,
      hp,
      maxHp: hp,
      vel: 6,
      stats,
      attacchi: [{
        nome: profiloAtk.nome,
        bonus: atk,
        danno,
        tipo: profiloAtk.tipo
      }],
      eco,
      abil,
      elite,
      desc: m.t || ''
    };
  }

  /**
   * Converte una scelta di scena legacy preservando esiti/requisiti e mappando l'eventuale prova.
   */
  function mappaSceltaScena(sceltaLegacy, scenaTesto) {
    if (!sceltaLegacy) return null;
    if (!sceltaLegacy.prova) return { ...sceltaLegacy };

    const contesto = [sceltaLegacy.t, scenaTesto].filter(Boolean).join(' ');
    const mapped = mappaProvaLegacy(sceltaLegacy.prova, contesto);
    return {
      ...sceltaLegacy,
      prova: {
        ...sceltaLegacy.prova,
        stat: mapped.stat5e,
        stat5e: mapped.stat5e,
        abilita: mapped.abilita,
        cd: mapped.cd
      }
    };
  }

  const SQ_BRIDGE5E = {
    mappaProvaLegacy,
    risolviProvaScena,
    convertiMostroLegacy,
    mappaSceltaScena
  };

  if (isNode) module.exports = SQ_BRIDGE5E;
  else root.SQ_BRIDGE5E = SQ_BRIDGE5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
