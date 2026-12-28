/* Baratro D&D 5e — Catena dell'attacco e del danno (SRD 5.2) */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const R5 = isNode ? require('./rules5e.js') : root.SQ_RULES5E;
  const G = isNode ? require('./griglia5e.js') : root.SQ_GRIGLIA5E;
  const CO = isNode ? require('./condizioni5e.js') : root.SQ_CONDIZIONI5E;

  const RZ = isNode ? require('./razze5e.js') : root.SQ_RAZZE5E;
  const FE = isNode ? require('./ferite5e.js') : root.SQ_FERITE5E;
  const DO = isNode ? require('./doni5e.js') : root.SQ_DONI5E;
  const PV = isNode ? require('./privilegi5e.js') : root.SQ_PRIVILEGI5E;
  const RP = isNode ? require('./reperti5e.js') : root.SQ_REPERTI5E;
  const SP = isNode ? require('./armi-speciali5e.js') : root.SQ_SPECIALI5E;
  const SG = isNode ? require('./segni5e.js') : root.SQ_SEGNI5E;

  const INERMI = ['paralizzato', 'stordito', 'pietrificato', 'privo_di_sensi'];

  function fontiVantaggio(att, bers, attacco, contesto = {}) {
    const motivi = [];
    let vantaggio = false;
    let svantaggio = false;
    const dist = G.distanza(att, bers);

    if (bers.schivata && bers.stato === 'attivo' && !CO.incapacitato(bers) && CO.velocita(bers) !== 0) {
      svantaggio = true;
      motivi.push('il bersaglio schiva');
    }
    if (attacco.tipo === 'distanza' && !SP.tiroPulito(att, attacco)) {
      const minaccia = (contesto.creature || []).some((c) =>
        c.lato !== att.lato && c.stato === 'attivo' && c.id !== att.id && G.distanza(c, att) === 1) && !attacco.vicino;
      if (minaccia) {
        svantaggio = true;
        motivi.push('nemico adiacente');
      }
      if (attacco.gittata && dist > attacco.gittata[0]) {
        svantaggio = true;
        motivi.push('gittata lunga');
      }
    }
    const ha = (c, id) => CO.ha(c, id);
    const sv = (motivo) => { svantaggio = true; motivi.push(motivo); };
    const va = (motivo) => { vantaggio = true; motivi.push(motivo); };
    // condizioni di chi attacca
    if (ha(att, 'accecato')) sv('sei accecato');
    if (ha(att, 'avvelenato')) sv('sei avvelenato');
    if (ha(att, 'spaventato')) sv('hai paura');
    if (ha(att, 'fiaccato')) sv('è intontito dal colpo');
    if (ha(att, 'ingannato')) sv('cerca una voce che non c\'è');
    if (ha(att, 'prono')) sv('sei a terra');
    if (ha(att, 'trattenuto')) sv('sei trattenuto');
    if (CO.trova(att, 'afferrato').some((x) => x.fonte !== bers.id)) sv('sei afferrato');
    if (ha(att, 'invisibile')) va(CO.trova(att, 'invisibile').some((x) => x.fonte === 'nascondersi') ? 'sei nascosto' : 'sei invisibile');
    for (const x of PV.vantaggi(att, bers, attacco)) va(x);
    if (RP.vantaggio(att)) va(RP.vantaggio(att));
    if (RP.svantaggio(att, bers)) sv(RP.svantaggio(att, bers));
    if (SP.vantaggio(att, bers, attacco)) va(SP.vantaggio(att, bers, attacco));
    if (SP.svantaggio(att, bers)) sv(SP.svantaggio(att, bers));
    // tratti dei nemici (nemici-v2.js, TRATTI)
    if (att.tratto === 'branco' && (contesto.creature || []).some((c) => c.id !== att.id && c.lato === att.lato && c.stato === 'attivo' && G.distanza(c, bers) <= 1)) va('attaccano in branco');
    if (att.furia) va('è infuriato');
    if (ha(att, 'incitato')) va('è incitato dal capo');
    if (contesto.mappa && SG.vantaggio(contesto.mappa, att, bers)) va(SG.vantaggio(contesto.mappa, att, bers));
    if (contesto.mappa && SG.svantaggio(contesto.mappa, att, bers)) sv(SG.svantaggio(contesto.mappa, att, bers));
    // condizioni del bersaglio
    if (CO.trova(bers, 'incalzato').some((x) => x.fonte === att.id)) va('lo stai incalzando');
    if (ha(bers, 'sbilanciato')) va('ha perso l\'equilibrio');
    if (ha(bers, 'invisibile')) sv('non vedi il bersaglio');
    if (ha(bers, 'frastornato')) va('non sa dove guardare');
    if (ha(bers, 'accecato')) va('il bersaglio non vede');
    if (ha(bers, 'trattenuto')) va('il bersaglio è trattenuto');
    if (INERMI.some((id) => ha(bers, id))) va(bers.stato === 'privo_di_sensi' ? 'bersaglio a terra privo di sensi' : 'bersaglio inerme');
    else if (ha(bers, 'prono')) {
      if (dist <= 1) va('bersaglio a terra');
      else sv('bersaglio a terra, lontano');
    }
    if (CO.trova(bers, 'aiuto').some((x) => x.fonte !== att.id && x.dati && x.dati.lato === att.lato)) va('un alleato ti aiuta');
    return { vantaggio, svantaggio, motivi };
  }

  function controllaDistanza(att, bers, attacco) {
    const dist = G.distanza(att, bers);
    if (attacco.tipo === 'distanza') {
      const lunga = attacco.gittata ? attacco.gittata[1] : attacco.portata;
      return dist <= lunga ? null : 'fuori_gittata';
    }
    return dist <= (attacco.portata || 1) ? null : 'fuori_portata';
  }

  function tiraAttacco(att, bers, attacco, opts = {}) {
    const errore = controllaDistanza(att, bers, attacco);
    if (errore) return { errore };
    const cop = opts.mappa ? G.copertura(opts.mappa, opts.creature || [], att, bers) : { livello: 0, nome: 'nessuna', bonusCa: 0 };
    if (cop.livello === 3) return { errore: 'copertura_totale' };
    const fonti = fontiVantaggio(att, bers, attacco, opts);
    const esito = R5.tiraD20({
      vantaggio: fonti.vantaggio,
      svantaggio: fonti.svantaggio,
      sfinimento: att.sfinimento || 0,
      fortunato: RZ.fortunato(att),
      // Benedizione: +1d4 al tiro per colpire
      bonus: attacco.bonus + (CO.ha(att, 'benedetto') ? R5.tiraDadi([1, 4, 0], { rng: opts.rng }).tot : 0) + PV.bonusColpire(att, opts.rng) + SP.fora(att, bers, attacco) + RZ.colpire(att, bers, opts.creature) - FE.colpire(att),
      rng: opts.rng
    });
    let crit = esito.crit || esito.scelto >= PV.criticoDa(att) - RP.somma(att, 'critico') - SP.critico(att, attacco);
    const netto = fonti.vantaggio && !fonti.svantaggio ? 'vantaggio' : fonti.svantaggio && !fonti.vantaggio ? 'svantaggio' : null;
    let extra = { danni: 0, note: [], segni: [] };
    // Velocità +2, Scudo +5 alla Classe Armatura
    const caEffettiva = bers.ca + cop.bonusCa + (CO.ha(bers, 'velocizzato') ? 2 : 0) + (CO.ha(bers, 'scudo_magico') ? 5 : 0) + DO.difesa(bers) + RZ.difesa(bers, opts.creature) + SP.caInPiu(bers, opts.creature, attacco);
    const colpito = crit || (!esito.fumble && esito.tot >= caEffettiva);
    if (colpito && (CO.ha(bers, 'privo_di_sensi') || CO.ha(bers, 'paralizzato')) && G.distanza(att, bers) <= 1) {
      crit = true;
    }
    let danni = 0;
    let dadiDanno = [];
    if (colpito) {
      const r = R5.tiraDadi(attacco.danno, { crit, rng: opts.rng });
      danni = Math.max(1, r.tot);
      dadiDanno = r.tiri;
      // Sortilegio / Marchio del Cacciatore: +1d6 se il bersaglio è segnato da chi attacca
      const segno = CO.trova(bers, 'segnato').find((x) => x.fonte === att.id);
      if (segno) danni += R5.tiraDadi((segno.dati && segno.dati.dannoExtra) || [1, 6, 0], { crit, rng: opts.rng }).tot;
      extra = PV.danniExtra(att, bers, attacco, { crit, rng: opts.rng, netto, creature: opts.creature });
      const rep = RP.danniExtra(att, bers, { crit, rng: opts.rng, creature: opts.creature });
      const spe = SP.danniExtra(att, bers, attacco, { crit, rng: opts.rng, creature: opts.creature });
      danni += extra.danni + rep.danni + spe.danni;
      extra.note = extra.note.concat(rep.note, spe.note);
    }
    return {
      colpito,
      crit: colpito && crit,
      tiro: esito.scelto,
      dadi: esito.dadi,
      tot: esito.tot,
      mod: esito.tot - esito.scelto,
      vantaggio: netto,
      note: extra.note,
      segni: extra.segni,
      fumble: esito.fumble,
      dadiDanno,
      danni,
      tipoDanno: attacco.tipoDanno,
      ca: caEffettiva,
      copertura: cop.nome,
      motivi: cop.livello ? fonti.motivi.concat(`copertura ${cop.nome} (+${cop.bonusCa} CA)`) : fonti.motivi
    };
  }

  function applicaDanno(bers, quantita, tipo, opts = {}) {
    let q = Math.max(0, Math.floor(quantita));
    if ((bers.immunita || []).includes(tipo)) q = 0;
    else {
      if ((bers.resistenze || []).includes(tipo) || PV.dimezza(bers, tipo)) q = Math.floor(q / 2);
      if ((bers.vulnerabilita || []).includes(tipo)) q *= 2;
    }
    const inflitti = q;
    const res = { inflitti, stato: bers.stato, mortoSulColpo: false, giaATerra: bers.hp === 0 };
    if (q <= 0) return res;

    if (bers.lato === 'pg' && bers.hp === 0 && (bers.stato === 'privo_di_sensi' || bers.stato === 'stabilizzato')) {
      bers.stato = 'privo_di_sensi';
      if (q >= bers.hpMax) {
        bers.stato = 'morto';
        res.mortoSulColpo = true;
      } else {
        if (!bers.morte) bers.morte = { successi: 0, fallimenti: 0 };
        bers.morte.fallimenti += opts.crit ? 2 : 1;
        if (bers.morte.fallimenti >= 3) bers.stato = 'morto';
      }
      res.stato = bers.stato;
      return res;
    }

    const assorbiti = Math.min(bers.hpTemp || 0, q);
    bers.hpTemp = (bers.hpTemp || 0) - assorbiti;
    q -= assorbiti;
    const resto = q - bers.hp;
    bers.hp = Math.max(0, bers.hp - q);

    if (bers.hp === 0) {
      if (bers.lato !== 'pg') {
        bers.stato = 'morto';
      } else if (resto >= bers.hpMax) {
        bers.stato = 'morto';
        res.mortoSulColpo = true;
      } else {
        bers.stato = 'privo_di_sensi';
        bers.morte = { successi: 0, fallimenti: 0 };
        bers.schivata = false;
      }
    }
    res.stato = bers.stato;
    return res;
  }

  const SQ_DANNO5E = { fontiVantaggio, tiraAttacco, applicaDanno };

  if (isNode) module.exports = SQ_DANNO5E;
  else root.SQ_DANNO5E = SQ_DANNO5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
