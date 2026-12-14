/* Baratro D&D 5e — Scontro tattico a turni su griglia (SRD 5.2): iniziativa, movimento, azioni, attacchi di opportunità */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const R5 = isNode ? require('./rules5e.js') : root.SQ_RULES5E;
  const G = isNode ? require('./griglia5e.js') : root.SQ_GRIGLIA5E;
  const DN = isNode ? require('./danno5e.js') : root.SQ_DANNO5E;
  const CR = isNode ? require('./creatura5e.js') : root.SQ_CREATURA5E;

  const lista = (s) => Object.values(s.creature);
  const ok = (eventi = []) => ({ ok: true, eventi });
  const ko = (errore) => ({ ok: false, errore, eventi: [] });

  function nuovoTurno(c) {
    return { movimento: c.vel, azione: true, bonus: true, attacchiRimasti: 0, disimpegno: false };
  }

  function creaScontro({ mappa, creature, rng = Math.random }) {
    const s = {
      mappa,
      creature: {},
      ordine: [],
      idx: 0,
      round: 1,
      turno: null,
      log: [],
      finito: false,
      esito: null
    };
    for (const c of creature) {
      const des = R5.mod((c.stats && c.stats.DES) || 10);
      c.iniziativa = R5.tiraD20({ bonus: des, rng }).tot;
      c.modDes = des;
      s.creature[c.id] = c;
    }
    s.ordine = creature
      .slice()
      .sort((a, b) => (b.iniziativa - a.iniziativa) || (b.modDes - a.modDes) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
      .map((c) => c.id);
    const primo = s.creature[s.ordine[0]];
    primo.reazione = true;
    primo.schivata = false;
    s.turno = nuovoTurno(primo);
    return s;
  }

  function attivo(s) {
    return s.creature[s.ordine[s.idx]];
  }

  function emetti(s, eventi, ev) {
    eventi.push(ev);
    if (ev.testo) s.log.push(ev.testo);
  }

  function controllaFine(s, eventi) {
    if (s.finito) return true;
    const tutte = lista(s);
    const mostriVivi = tutte.some((c) => c.lato !== 'pg' && c.stato === 'attivo');
    const pgAttivi = tutte.some((c) => c.lato === 'pg' && c.stato === 'attivo');
    if (!mostriVivi || !pgAttivi) {
      s.finito = true;
      s.esito = !mostriVivi ? 'vittoria' : 'sconfitta';
      emetti(s, eventi, { tipo: 'fine', esito: s.esito, testo: s.esito === 'vittoria' ? 'Lo scontro è vinto.' : 'La compagnia è caduta.' });
    }
    return s.finito;
  }

  function colpisci(s, att, bers, attacco, eventi, rng, tipoEv) {
    const r = DN.tiraAttacco(att, bers, attacco, { creature: lista(s), mappa: s.mappa, rng });
    if (r.errore) return r;
    const base = {
      tipo: tipoEv, da: att.id, a: bers.id, attacco: attacco.id, tiro: r.tiro, tot: r.tot,
      colpito: r.colpito, crit: r.crit, danni: r.danni, motivi: r.motivi
    };
    const pre = tipoEv === 'opportunita' ? 'Attacco di opportunità: ' : '';
    if (!r.colpito) {
      emetti(s, eventi, { ...base, testo: `${pre}${att.nome} manca ${bers.nome} (${r.tot} contro CA ${bers.ca}).` });
      return r;
    }
    const d = DN.applicaDanno(bers, r.danni, r.tipoDanno, { crit: r.crit });
    emetti(s, eventi, { ...base, inflitti: d.inflitti,
      testo: `${pre}${att.nome} colpisce ${bers.nome}${r.crit ? ' con un critico' : ''}: ${d.inflitti} danni.` });
    if (d.stato === 'morto') {
      emetti(s, eventi, { tipo: 'morte', id: bers.id, testo: `${bers.nome} ${bers.lato === 'pg' ? 'muore' : 'cade e non si rialza'}.` });
    } else if (d.stato === 'privo_di_sensi' && bers.hp === 0) {
      emetti(s, eventi, { tipo: 'cade', id: bers.id, testo: `${bers.nome} cade privo di sensi.` });
    }
    return r;
  }

  function muovi(s, c, dest, eventi, rng) {
    const raggiunte = G.raggiungibili(s.mappa, lista(s), c, s.turno.movimento);
    const k = G.chiave(dest.x, dest.y);
    if (!raggiunte.has(k)) return ko('non_raggiungibile');
    const passi = G.percorso(raggiunte, dest);
    let prev = { x: c.x, y: c.y };
    let costoPrev = 0;
    for (const p of passi) {
      if (!s.turno.disimpegno) {
        for (const e of lista(s)) {
          if (e.lato === c.lato || e.stato !== 'attivo' || !e.reazione) continue;
          const att = (e.attacchi || []).find((a) => a.tipo === 'mischia');
          if (!att) continue;
          const portata = att.portata || 1;
          if (G.distanza(e, prev) <= portata && G.distanza(e, p) > portata) {
            e.reazione = false;
            colpisci(s, e, c, att, eventi, rng, 'opportunita');
            if (c.stato !== 'attivo') break;
          }
        }
        if (c.stato !== 'attivo') break;
      }
      const costo = raggiunte.tutti.get(G.chiave(p.x, p.y)).costo;
      s.turno.movimento -= costo - costoPrev;
      costoPrev = costo;
      c.x = p.x;
      c.y = p.y;
      prev = p;
    }
    if (costoPrev > 0) {
      emetti(s, eventi, { tipo: 'muovi', id: c.id, x: c.x, y: c.y, testo: `${c.nome} si muove.` });
    }
    controllaFine(s, eventi);
    return ok(eventi);
  }

  function attacca(s, c, mossa, eventi, rng) {
    const bers = s.creature[mossa.bersaglio];
    if (!bers || bers.lato === c.lato || (bers.stato !== 'attivo' && bers.stato !== 'privo_di_sensi')) return ko('bersaglio_non_valido');
    const attacco = (c.attacchi || []).find((a) => a.id === mossa.attacco) || (c.attacchi || [])[0];
    if (!attacco) return ko('nessun_attacco');
    const daAzione = s.turno.attacchiRimasti <= 0;
    if (daAzione && !s.turno.azione) return ko('nessuna_azione');
    const r = colpisci(s, c, bers, attacco, eventi, rng, 'attacco');
    if (r.errore) return ko(r.errore);
    if (daAzione) {
      s.turno.azione = false;
      s.turno.attacchiRimasti = CR.attacchiPerAzione(c) - 1;
    } else {
      s.turno.attacchiRimasti -= 1;
    }
    controllaFine(s, eventi);
    return ok(eventi);
  }

  function avviaTurno(s, eventi, rng) {
    const c = attivo(s);
    c.reazione = true;
    c.schivata = false;
    s.turno = nuovoTurno(c);
    emetti(s, eventi, { tipo: 'turno', id: c.id, round: s.round });
  }

  function passa(s, eventi, rng) {
    for (let guardia = 0; guardia < s.ordine.length * 3 + 3; guardia++) {
      s.idx += 1;
      if (s.idx >= s.ordine.length) {
        s.idx = 0;
        s.round += 1;
      }
      const c = attivo(s);
      if (c.lato !== 'pg' && c.stato === 'morto') {
        s.ordine.splice(s.idx, 1);
        s.idx -= 1;
        continue;
      }
      if (c.stato === 'privo_di_sensi' && c.lato === 'pg') {
        const t = R5.tsMorte(c, { rng });
        emetti(s, eventi, { tipo: 'ts_morte', id: c.id, tiro: t.tiro, successi: t.successi, fallimenti: t.fallimenti,
          testo: t.rialzato ? `${c.nome} si rialza con 1 PF!` : `${c.nome} tira contro la morte: ${t.tiro}.` });
        if (c.stato === 'morto') emetti(s, eventi, { tipo: 'morte', id: c.id, testo: `${c.nome} muore.` });
        if (c.stato === 'stabilizzato') emetti(s, eventi, { tipo: 'stabile', id: c.id, testo: `${c.nome} è stabile, ma resta a terra.` });
        if (c.stato === 'attivo') {
          avviaTurno(s, eventi, rng);
          return;
        }
        continue;
      }
      if (c.stato !== 'attivo') continue;
      avviaTurno(s, eventi, rng);
      return;
    }
    controllaFine(s, eventi);
  }

  function azione(s, mossa, opts = {}) {
    const rng = opts.rng || Math.random;
    if (s.finito) return ko('scontro_finito');
    const c = attivo(s);
    if (mossa.attore && mossa.attore !== c.id) return ko('non_tocca_a_te');
    const eventi = [];
    switch (mossa.tipo) {
      case 'muovi':
        if (c.stato !== 'attivo') return ko('non_puo_agire');
        return muovi(s, c, mossa.a || {}, eventi, rng);
      case 'attacca':
        if (c.stato !== 'attivo') return ko('non_puo_agire');
        return attacca(s, c, mossa, eventi, rng);
      case 'scatto':
      case 'disimpegno':
      case 'schivata':
        if (c.stato !== 'attivo') return ko('non_puo_agire');
        if (!s.turno.azione) return ko('nessuna_azione');
        s.turno.azione = false;
        s.turno.attacchiRimasti = 0;
        if (mossa.tipo === 'scatto') s.turno.movimento += c.vel;
        if (mossa.tipo === 'disimpegno') s.turno.disimpegno = true;
        if (mossa.tipo === 'schivata') c.schivata = true;
        emetti(s, eventi, { tipo: mossa.tipo, id: c.id, testo: `${c.nome}: ${mossa.tipo === 'scatto' ? 'Scatto' : mossa.tipo === 'disimpegno' ? 'Disimpegno' : 'Schivata'}.` });
        return ok(eventi);
      case 'fine':
        passa(s, eventi, rng);
        return ok(eventi);
      default:
        return ko('mossa_sconosciuta');
    }
  }

  function chiudi(s) {
    for (const c of lista(s)) {
      if (c.lato !== 'pg' || !c.ref) continue;
      c.ref.hp = c.hp;
      c.ref.stato = c.stato === 'attivo' ? 'ok' : c.stato;
      c.ref.morte = { ...(c.morte || { successi: 0, fallimenti: 0 }) };
    }
    return s;
  }

  const SQ_COMBAT5E = { creaScontro, attivo, azione, chiudi };

  if (isNode) module.exports = SQ_COMBAT5E;
  else root.SQ_COMBAT5E = SQ_COMBAT5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
