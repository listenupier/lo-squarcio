/* Baratro D&D 5e — Condizioni, tiri salvezza in combattimento e concentrazione (SRD 5.2) */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const D5 = isNode ? require('./data5e.js') : root.SQ_DND5E;
  const R5 = isNode ? require('./rules5e.js') : root.SQ_RULES5E;

  const RZ = isNode ? require('./razze5e.js') : root.SQ_RAZZE5E;

  const INCAPACITANTI = ['incapacitato', 'paralizzato', 'stordito', 'pietrificato', 'privo_di_sensi'];
  const VELOCITA_ZERO = ['afferrato', 'trattenuto', 'paralizzato', 'stordito', 'pietrificato', 'privo_di_sensi', 'serrato'];
  const FALLISCE_FOR_DES = ['paralizzato', 'stordito', 'pietrificato', 'privo_di_sensi'];

  function lista(c) {
    if (!Array.isArray(c.condizioni)) c.condizioni = [];
    return c.condizioni;
  }

  function ha(c, id) {
    if (c.stato === 'privo_di_sensi' && (id === 'privo_di_sensi' || id === 'prono' || id === 'incapacitato')) return true;
    return lista(c).some((x) => (typeof x === 'string' ? x : x.id) === id);
  }

  function trova(c, id) {
    return lista(c).filter((x) => (typeof x === 'string' ? x : x.id) === id);
  }

  function aggiungi(c, id, opts = {}) {
    const l = lista(c);
    const fonte = opts.fonte || null;
    const i = l.findIndex((x) => x.id === id && (x.fonte || null) === fonte);
    const voce = { id, fonte, ...(opts.scade ? { scade: { ...opts.scade } } : {}), ...(opts.dati ? { dati: opts.dati } : {}) };
    if (i >= 0) l[i] = voce;
    else l.push(voce);
    if (incapacitato(c) && c.concentrazione) c.concentrazione = null;
    return voce;
  }

  function togli(c, id, fonte) {
    const l = lista(c);
    c.condizioni = l.filter((x) => !(x.id === id && (fonte === undefined || (x.fonte || null) === fonte)));
  }

  function incapacitato(c) {
    return INCAPACITANTI.some((id) => ha(c, id));
  }

  function velocita(c) {
    if (VELOCITA_ZERO.some((id) => ha(c, id))) return 0;
    return c.vel;
  }

  function bonusCompetenza(c) {
    if (c.lato === 'pg') return R5.pb(c.livello || 1);
    const gs = typeof c.cr === 'string' && c.cr.includes('/')
      ? Number(c.cr.split('/')[0]) / Number(c.cr.split('/')[1]) : Number(c.cr) || 0;
    if (gs < 5) return 2;
    return Math.min(9, 2 + Math.ceil((gs - 4) / 4));
  }

  function competenteTs(c, stat) {
    const l = c.tsCompetenti || (c.lato === 'pg' && D5.CLASSI[c.classe] && D5.CLASSI[c.classe].ts) || c.ts || [];
    return l.includes(stat);
  }

  function bonusTs(c, stat) {
    return R5.mod((c.stats && c.stats[stat]) || 10) + (competenteTs(c, stat) ? bonusCompetenza(c) : 0);
  }

  function bonusProva(c, abilita) {
    const ab = D5.ABILITA[abilita];
    const stat = ab ? ab.stat : abilita;
    const comp = Array.isArray(c.competenze) && c.competenze.includes(abilita);
    return R5.mod((c.stats && c.stats[stat]) || 10) + (comp ? bonusCompetenza(c) : 0);
  }

  // Resistenza leggendaria (boss): un tiro salvezza fallito diventa riuscito, finché ne restano
  function conResistenzaLeggendaria(c, r) {
    if (r.ok || c.lato === 'pg' || !(Number(c.resistenzeLeggendarie) > 0)) return r;
    c.resistenzeLeggendarie -= 1;
    return { ...r, ok: true, leggendaria: true };
  }

  // opts.contro: la condizione da cui ci si difende (alcune razze tirano due dadi). opts.sanita: tiro di Eco, qui l'umano non spende l'Ispirazione
  function tiroSalvezza(c, stat, cd, opts = {}) {
    if ((stat === 'FOR' || stat === 'DES') && FALLISCE_FOR_DES.some((id) => ha(c, id))) {
      return conResistenzaLeggendaria(c, { ok: false, autoFallito: true, tot: 0, tiro: 0 });
    }
    // Benedizione: +1d4 ai tiri salvezza
    const bonus = bonusTs(c, stat) + (opts.bonus || 0) + (ha(c, 'benedetto') ? R5.tiraDadi([1, 4, 0], { rng: opts.rng }).tot : 0);
    const svantaggio = Boolean(opts.svantaggio) || (stat === 'DES' && ha(c, 'trattenuto'));
    // Schivata: vantaggio ai TS di Destrezza finché puoi muoverti e non sei incapacitato
    const schiva = stat === 'DES' && c.schivata && !incapacitato(c) && velocita(c) !== 0;
    const tira = () => R5.tiraD20({ vantaggio: Boolean(opts.vantaggio) || schiva || (stat === 'DES' && ha(c, 'velocizzato')) || RZ.vantaggioTs(c, stat, opts.contro),
      svantaggio, sfinimento: c.sfinimento || 0, bonus, fortunato: RZ.fortunato(c), rng: opts.rng });
    let e = tira();
    if (e.tot < cd && !opts.sanita && RZ.ispirazione(c)) {
      c.avviso = `${c.nome} non resisteva (${e.tot}), ma stringe i denti e ritira.`; // lo racconta combat5e.js a fine mossa
      e = tira();
    }
    return conResistenzaLeggendaria(c, { ok: e.tot >= cd, autoFallito: false, tot: e.tot, tiro: e.scelto, dadi: e.dadi, bonus });
  }

  function prova(c, abilita, cd, opts = {}) {
    // Guida: +1d4 alla prossima prova, poi svanisce
    const guida = ha(c, 'guidato') ? R5.tiraDadi([1, 4, 0], { rng: opts.rng }).tot : 0;
    if (guida) togli(c, 'guidato');
    const bonus = bonusProva(c, abilita) + (opts.bonus || 0) + guida;
    const svantaggio = Boolean(opts.svantaggio) || ha(c, 'avvelenato') || ha(c, 'spaventato');
    const e = R5.tiraD20({ vantaggio: Boolean(opts.vantaggio), svantaggio, sfinimento: c.sfinimento || 0, bonus, fortunato: RZ.fortunato(c), rng: opts.rng });
    return { ok: cd == null ? true : e.tot >= cd, tot: e.tot, tiro: e.scelto, bonus };
  }

  // Toglie le condizioni che scadono all'inizio o alla fine del turno della creatura indicata
  function scadenze(creature, quando, idTurno) {
    const tolte = [];
    for (const c of creature) {
      const prima = lista(c);
      c.condizioni = prima.filter((x) => {
        const via = x.scade && x.scade.quando === quando && x.scade.di === idTurno;
        if (via) tolte.push({ id: c.id, condizione: x.id });
        return !via;
      });
    }
    return tolte;
  }

  // A fine turno di chi le porta: le condizioni con dati.turni calano di 1; a 0 spariscono, con quelle che ne dipendono (fonte = id)
  function tickTurni(c) {
    const finite = [];
    for (const x of lista(c)) {
      if (!x.dati || !Number.isFinite(x.dati.turni)) continue;
      x.dati.turni -= 1;
      if (x.dati.turni <= 0) finite.push(x.id);
    }
    if (finite.length) c.condizioni = lista(c).filter((x) => !finite.includes(x.id) && !finite.includes(x.fonte));
    return finite;
  }

  function iniziaConcentrazione(c, effetto) {
    c.concentrazione = { ...effetto };
    return c.concentrazione;
  }

  function cdConcentrazione(danno) {
    return Math.min(30, Math.max(10, Math.floor(danno / 2)));
  }

  function controllaConcentrazione(c, danno, opts = {}) {
    if (!c.concentrazione || danno <= 0) return { mantenuta: Boolean(c.concentrazione), tiro: null };
    if (c.stato !== 'attivo' || incapacitato(c)) {
      const persa = c.concentrazione;
      c.concentrazione = null;
      return { mantenuta: false, tiro: null, persa };
    }
    const cd = cdConcentrazione(danno);
    const t = tiroSalvezza(c, 'COS', cd, { rng: opts.rng });
    if (t.ok) return { mantenuta: true, tiro: t, cd };
    const persa = c.concentrazione;
    c.concentrazione = null;
    return { mantenuta: false, tiro: t, cd, persa };
  }

  const SQ_CONDIZIONI5E = {
    INCAPACITANTI, ha, trova, bonusTs, bonusProva, aggiungi, togli, incapacitato, velocita, bonusCompetenza,
    tiroSalvezza, prova, scadenze, tickTurni, iniziaConcentrazione, cdConcentrazione, controllaConcentrazione
  };

  if (isNode) module.exports = SQ_CONDIZIONI5E;
  else root.SQ_CONDIZIONI5E = SQ_CONDIZIONI5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
