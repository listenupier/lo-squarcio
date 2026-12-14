/* Baratro D&D 5e — Catena dell'attacco e del danno (SRD 5.2) */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const R5 = isNode ? require('./rules5e.js') : root.SQ_RULES5E;
  const G = isNode ? require('./griglia5e.js') : root.SQ_GRIGLIA5E;

  function fontiVantaggio(att, bers, attacco, contesto = {}) {
    const motivi = [];
    let vantaggio = false;
    let svantaggio = false;
    const dist = G.distanza(att, bers);

    if (bers.schivata && bers.stato === 'attivo') {
      svantaggio = true;
      motivi.push('il bersaglio schiva');
    }
    if (attacco.tipo === 'distanza') {
      const minaccia = (contesto.creature || []).some((c) =>
        c.lato !== att.lato && c.stato === 'attivo' && c.id !== att.id && G.distanza(c, att) === 1);
      if (minaccia) {
        svantaggio = true;
        motivi.push('nemico adiacente');
      }
      if (attacco.gittata && dist > attacco.gittata[0]) {
        svantaggio = true;
        motivi.push('gittata lunga');
      }
    }
    if (bers.stato === 'privo_di_sensi') {
      vantaggio = true;
      motivi.push('bersaglio a terra privo di sensi');
    }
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
    if (attacco.tipo === 'distanza' && opts.mappa && !G.lineaDiVista(opts.mappa, att, bers)) {
      return { errore: 'nessuna_linea_di_vista' };
    }
    const fonti = fontiVantaggio(att, bers, attacco, opts);
    const esito = R5.tiraD20({
      vantaggio: fonti.vantaggio,
      svantaggio: fonti.svantaggio,
      sfinimento: att.sfinimento || 0,
      bonus: attacco.bonus,
      rng: opts.rng
    });
    let crit = esito.crit;
    const colpito = crit || (!esito.fumble && esito.tot >= bers.ca);
    if (colpito && attacco.tipo === 'mischia' && bers.stato === 'privo_di_sensi' && G.distanza(att, bers) <= 1) {
      crit = true;
    }
    let danni = 0;
    if (colpito) {
      const r = R5.tiraDadi(attacco.danno, { crit, rng: opts.rng });
      danni = Math.max(1, r.tot);
    }
    return {
      colpito,
      crit: colpito && crit,
      tiro: esito.scelto,
      dadi: esito.dadi,
      tot: esito.tot,
      danni,
      tipoDanno: attacco.tipoDanno,
      motivi: fonti.motivi
    };
  }

  function applicaDanno(bers, quantita, tipo, opts = {}) {
    let q = Math.max(0, Math.floor(quantita));
    if ((bers.immunita || []).includes(tipo)) q = 0;
    else {
      if ((bers.resistenze || []).includes(tipo)) q = Math.floor(q / 2);
      if ((bers.vulnerabilita || []).includes(tipo)) q *= 2;
    }
    const inflitti = q;
    const res = { inflitti, stato: bers.stato, mortoSulColpo: false };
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
