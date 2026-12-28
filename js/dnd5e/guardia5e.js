/* Baratro 5e — guardia e colpo pieno: due scelte in più nello scontro, sempre col d20.
   Guardia: si sceglie nel proprio turno e resta. Usa la reazione, una volta a giro, senza fermare nessuno ad aspettare.
   Colpo pieno: chi supera di 5 la difesa (o fa critico) sceglie che cosa fa il colpo, una volta per turno. */
(function (root) {
  const isNode = typeof module !== 'undefined' && module.exports;
  const G = isNode ? require('./griglia5e.js') : root.SQ_GRIGLIA5E;
  const CO = isNode ? require('./condizioni5e.js') : root.SQ_CONDIZIONI5E;

  const OLTRE = 5, SPINTA = 2;
  const GUARDIE = {
    schiva: { n: 'Guardia: schiva', d: 'se resisti con la Destrezza, metà Sangue' },
    contrattacca: { n: 'Guardia: rispondi', d: 'se ti manca da vicino, lo colpisci' },
    copri: { n: 'Guardia: fai da scudo', d: 'metà del colpo di chi hai accanto va a te' }
  };
  const EFFETTI = {
    spingi: { n: 'Spingilo via', d: 'due caselle, anche nel fuoco' },
    atterra: { n: 'Buttalo a terra', d: 'due dadi a chi lo colpisce da vicino' },
    sbilancia: { n: 'Sbilancialo', d: 'attacca male nel suo turno' }
  };
  const attiva = (s) => Boolean(s && s.esplora);
  const lista = (s) => Object.values(s.creature);
  const lama = (c) => (c.attacchi || []).find((a) => a.tipo === 'mischia' && (a.portata || 1) >= 1) || null;
  const pronto = (c, quale) => c.lato === 'pg' && c.stato === 'attivo' && c.reazione && !CO.incapacitato(c) && (c.guardia || 'schiva') === quale;

  /* le guardie che questa creatura può prendere, con quella scelta segnata */
  function guardie(s, c) {
    if (!attiva(s) || c.lato !== 'pg' || !lista(s).some((o) => o.lato !== 'pg' && o.stato === 'attivo')) return [];
    const soli = lista(s).filter((o) => o.lato === 'pg' && o.stato === 'attivo').length < 2;
    return Object.keys(GUARDIE).filter((k) => (k !== 'contrattacca' || lama(c)) && (k !== 'copri' || !soli)).map((k) => ({ id: k, ...GUARDIE[k], scelta: (c.guardia || 'schiva') === k }));
  }
  function metti(s, c, id, eventi, H) {
    if (!guardie(s, c).some((g) => g.id === id)) return H.ko('mossa_sconosciuta');
    c.guardia = id;
    H.emetti(s, eventi, { tipo: 'guardia', id: c.id, testo: `${c.nome}, ${GUARDIE[id].n.toLowerCase()}: ${GUARDIE[id].d}.` });
    return H.ok(eventi);
  }

  /* il colpo di un mostro è andato a segno: chi schiva o chi fa da scudo lo dimezza. Restituisce i danni che restano a chi era il bersaglio */
  function para(s, att, bers, attacco, r, danni, eventi, rng, H) {
    if (!attiva(s) || att.lato === 'pg' || bers.lato !== 'pg' || danni < 2) return danni;
    const scudo = attacco.tipo === 'mischia' && lista(s).find((c) => c !== bers && pronto(c, 'copri') && G.distanza(c, bers) <= 1);
    if (scudo) {
      const suo = Math.floor(danni / 2);
      scudo.reazione = false;
      H.emetti(s, eventi, { tipo: 'reazione', id: scudo.id, parola: 'fa da scudo', testo: `${scudo.nome} si mette in mezzo.` });
      H.infliggi(s, att, scudo, suo, r.tipoDanno, eventi, rng, `${scudo.nome} prende metà del colpo: ${suo} Sangue`);
      return danni - suo;
    }
    if (r.crit || !pronto(bers, 'schiva')) return danni;
    bers.reazione = false;
    const cd = 8 + (attacco.bonus || 0), t = CO.tiroSalvezza(bers, 'DES', cd, { rng });
    H.emetti(s, eventi, { tipo: 'reazione', id: bers.id, ok: t.ok, parola: t.ok ? 'schiva' : 'non basta', testo: t.ok ? `${bers.nome} si scansa in tempo (${t.tot} contro ${cd}): metà Sangue.` : `${bers.nome} prova a scansarsi: ${t.tot}, serviva ${cd}.` });
    return t.ok ? Math.ceil(danni / 2) : danni;
  }
  /* il mostro ha mancato da vicino: chi è in guardia per rispondere colpisce */
  function risponde(s, att, bers, eventi, rng, colpisci) {
    if (!attiva(s) || att.lato === 'pg' || att.stato !== 'attivo' || !pronto(bers, 'contrattacca') || !lama(bers) || G.distanza(att, bers) > (lama(bers).portata || 1)) return;
    bers.reazione = false;
    colpisci(s, bers, att, lama(bers), eventi, rng, 'risposta');
  }

  function segna(s, att, bers, r, tipoEv) {
    const t = s.turno;
    if (attiva(s) && att.lato === 'pg' && tipoEv === 'attacco' && t && !t.pienoFatto && bers.stato === 'attivo' && (r.crit || r.tot >= r.ca + OLTRE)) t.pieno = bers.id;
  }
  function via(s, c, m) {
    const out = [], dx = Math.sign(m.x - c.x), dy = Math.sign(m.y - c.y);
    for (let i = 1; i <= SPINTA; i++) {
      const x = m.x + dx * i, y = m.y + dy * i;
      if (!G.libera(s.mappa, x, y) || lista(s).some((o) => o.stato !== 'morto' && o !== m && o.x === x && o.y === y)) break;
      out.push([x, y]);
    }
    return out;
  }
  function effetti(s, c) {
    const m = attiva(s) && c.lato === 'pg' && s.turno && s.turno.pieno && s.creature[s.turno.pieno];
    if (!m || m.stato !== 'attivo') return [];
    const grosso = G.TAGLIE.indexOf(m.taglia || 'media') > G.TAGLIE.indexOf(c.taglia || 'media') + 1;
    return Object.keys(EFFETTI).filter((k) => (k === 'spingi' ? !grosso && via(s, c, m).length : k === 'atterra' ? !grosso && !CO.ha(m, 'prono') : !CO.ha(m, 'fiaccato'))).map((k) => ({ id: k, su: m.id, chi: m.nome, ...EFFETTI[k] }));
  }
  function pieno(s, c, id, eventi, rng, H) {
    const e = effetti(s, c).find((x) => x.id === id);
    if (!e) return H.ko('mossa_sconosciuta');
    const m = s.creature[e.su];
    s.turno.pieno = null; s.turno.pienoFatto = true;
    if (id === 'spingi') {
      const v = via(s, c, m), da = [m.x, m.y];
      [m.x, m.y] = v[v.length - 1];
      H.emetti(s, eventi, { tipo: 'spingi', da: c.id, a: m.id, riuscito: true, spinto: { da, via: v }, testo: `${c.nome} spinge via ${m.nome}.` });
      H.calpesta(s, m, v, eventi, rng);
    } else {
      if (id === 'atterra') CO.aggiungi(m, 'prono'); else CO.aggiungi(m, 'fiaccato', { fonte: c.id, scade: { quando: 'fine', di: m.id } });
      H.emetti(s, eventi, { tipo: 'condizione', id: m.id, condizione: id === 'atterra' ? 'prono' : 'fiaccato', parola: id === 'atterra' ? 'a terra' : 'sbilanciato', testo: id === 'atterra' ? `${c.nome} butta a terra ${m.nome}.` : `${c.nome} sbilancia ${m.nome}: nel suo turno attacca male.` });
    }
    return H.ok(eventi);
  }

  /* chi gioca da solo: nel fuoco se c'è, a terra se un compagno è vicino, se no sbilanciato */
  function consiglia(s, c) {
    const e = effetti(s, c), m = e.length && s.creature[e[0].su], ha = (k) => e.find((x) => x.id === k);
    if (!m) return null;
    const caldo = ha('spingi') && via(s, c, m).some(([x, y]) => (s.esplora.fuochi || []).some((f) => f.x === x && f.y === y));
    const amici = lista(s).some((o) => o !== c && o.lato === 'pg' && o.stato === 'attivo' && G.distanza(o, m) <= 2);
    return ((caldo && ha('spingi')) || (amici && ha('atterra')) || ha('sbilancia') || e[0]).id;
  }

  const SQ_GUARDIA5E = { OLTRE, GUARDIE, EFFETTI, guardie, metti, para, risponde, segna, effetti, pieno, consiglia, lama };
  if (isNode) module.exports = SQ_GUARDIA5E;
  else root.SQ_GUARDIA5E = SQ_GUARDIA5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
