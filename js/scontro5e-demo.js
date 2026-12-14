/* Baratro — Demo dello scontro tattico 5e: stato, tocchi a due fasi (anteprima poi azione) e vista per il tabellone.
   Nessun DOM qui: la vista in js/ui.js disegna ciò che restituisce vista(). */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const req = (p, g) => (isNode ? require(p) : root[g]);
  const R5 = req('./dnd5e/rules5e.js', 'SQ_RULES5E');
  const BR = req('./dnd5e/bridge.js', 'SQ_BRIDGE5E');
  const CR = req('./dnd5e/creatura5e.js', 'SQ_CREATURA5E');
  const G = req('./dnd5e/griglia5e.js', 'SQ_GRIGLIA5E');
  const DN = req('./dnd5e/danno5e.js', 'SQ_DANNO5E');
  const CB = req('./dnd5e/combat5e.js', 'SQ_COMBAT5E');
  const IA = req('./dnd5e/ia-mostri5e.js', 'SQ_IAMOSTRI5E');
  const MAP = req('./mapgen.js', 'SQ_MAPGEN');

  const MAX_LOG = 40;
  const lista = (demo) => Object.values(demo.scontro.creature);

  function aggiungiLog(demo, eventi) {
    for (const e of eventi || []) if (e.testo) demo.log.push(e.testo);
    if (demo.log.length > MAX_LOG) demo.log.splice(0, demo.log.length - MAX_LOG);
  }

  function celleLibere(mappa, preferite, n, occupate) {
    const out = [];
    const prova = (c) => {
      const k = G.chiave(c.x, c.y);
      if (out.length < n && G.libera(mappa, c.x, c.y) && !occupate.has(k)) {
        occupate.add(k);
        out.push({ x: c.x, y: c.y });
      }
    };
    (preferite || []).forEach(prova);
    for (let y = 0; y < mappa.rows && out.length < n; y++) {
      for (let x = 0; x < mappa.cols && out.length < n; x++) prova({ x, y });
    }
    return out;
  }

  function mostriDelloStrato(strato) {
    const M = (root.SQ_DATA && root.SQ_DATA.MOSTRI) || {};
    let pool = Object.keys(M).filter((k) => M[k].s === strato && !M[k].elite);
    if (!pool.length) pool = Object.keys(M).filter((k) => !M[k].elite);
    return pool.map((k) => ({ id: k, ...M[k] }));
  }

  function giocaMostri(demo, rng) {
    for (let i = 0; i < 50 && !demo.scontro.finito && CB.attivo(demo.scontro).lato !== 'pg'; i++) {
      aggiungiLog(demo, IA.giocaTurno(demo.scontro, { rng }));
    }
  }

  function avvia({ strato = 0, seed = 1, archetipi = ['muro', 'ombra'], nMostri = 3, rng = Math.random } = {}) {
    const mappa = MAP.generaStanza({ strato, seed, cols: 10, rows: 8 });
    const occupate = new Set();
    const postiPg = celleLibere(mappa, mappa.spawnPg, archetipi.length, occupate);
    const postiM = celleLibere(mappa, mappa.spawnMostri, nMostri, occupate);
    const creature = archetipi.map((a, i) => CR.daPg(R5.creaDaArchetipo(a, { id: `pg_${a}` }), postiPg[i]));
    const pool = mostriDelloStrato(strato);
    postiM.forEach((pos, i) => {
      const m = pool[Math.floor(rng() * pool.length)];
      const scheda = BR.convertiMostroLegacy(m, strato);
      const c = CR.daMostro(scheda, pos, `m${i + 1}`);
      c.nome = `${scheda.nome} ${i + 1}`;
      creature.push(c);
    });
    const demo = {
      scontro: CB.creaScontro({ mappa, creature, rng }),
      selezione: null,
      log: ['Lo scontro comincia. Tira l\'iniziativa.'],
      messaggio: ''
    };
    giocaMostri(demo, rng);
    return demo;
  }

  function probabilita(att, bers, attacco, creature) {
    const f = DN.fontiVantaggio(att, bers, attacco, { creature });
    const serve = bers.ca - attacco.bonus;
    const p = Math.min(0.95, Math.max(0.05, (21 - serve) / 20));
    let out = p;
    if (f.vantaggio && !f.svantaggio) out = 1 - (1 - p) ** 2;
    else if (f.svantaggio && !f.vantaggio) out = p * p;
    return { probabilita: Math.round(out * 100) / 100, motivi: f.motivi };
  }

  function attaccoUtile(att, bers, mappa) {
    const d = G.distanza(att, bers);
    const mis = (att.attacchi || []).find((a) => a.tipo === 'mischia' && d <= (a.portata || 1));
    if (mis) return mis;
    if (mappa && !G.lineaDiVista(mappa, att, bers)) return null;
    return (att.attacchi || []).find((a) => a.tipo === 'distanza' && a.gittata && d <= a.gittata[1]) || null;
  }

  function visibilitaPg(demo) {
    const s = demo.scontro;
    const luci = lista(demo).filter((c) => c.lato === 'pg' && c.stato === 'attivo')
      .map((c) => ({ x: c.x, y: c.y, raggioChiara: 2, raggioPenombra: Math.max(4, c.scurovisione || 0) }));
    return { luci, visibilita: MAP.calcolaVisibilita(s.mappa, luci) };
  }

  function opportunitaLungo(demo, c, percorso) {
    if (demo.scontro.turno.disimpegno) return [];
    const nomi = [];
    let prev = { x: c.x, y: c.y };
    const usate = new Set();
    for (const p of percorso) {
      for (const e of lista(demo)) {
        if (e.lato === c.lato || e.stato !== 'attivo' || !e.reazione || usate.has(e.id)) continue;
        const a = (e.attacchi || []).find((x) => x.tipo === 'mischia');
        if (!a) continue;
        const port = a.portata || 1;
        if (G.distanza(e, prev) <= port && G.distanza(e, p) > port) {
          usate.add(e.id);
          nomi.push(e.nome);
        }
      }
      prev = p;
    }
    return nomi;
  }

  // Visibile se illuminato, oppure accanto a un PG attivo (chi ti sta addosso lo senti anche al buio)
  function visibile(demo, visibilita, o) {
    if (visibilita[o.y * demo.scontro.mappa.cols + o.x] > 0) return true;
    return lista(demo).some((c) => c.lato === 'pg' && c.stato === 'attivo' && G.distanza(c, o) <= 1);
  }

  function stessaSelezione(sel, cella, tipo) {
    return sel && sel.x === cella.x && sel.y === cella.y && sel.tipo === tipo;
  }

  function tocca(demo, cella, opts = {}) {
    const rng = opts.rng || Math.random;
    const s = demo.scontro;
    const fine = (messaggio) => {
      demo.messaggio = messaggio;
      return { demo, messaggio };
    };
    if (s.finito) return fine('Lo scontro è finito.');
    const c = CB.attivo(s);
    if (c.lato !== 'pg') return fine('Tocca ai mostri.');
    if (c.stato !== 'attivo') {
      demo.selezione = null;
      return fine(`${c.nome} è a terra: tocca «Fine turno».`);
    }
    const { visibilita } = visibilitaPg(demo);
    const visto = (o) => visibile(demo, visibilita, o);
    const bers = lista(demo).find((o) => o.x === cella.x && o.y === cella.y && o.stato === 'attivo');
    if (bers && bers.lato !== c.lato && !visto(bers)) {
      demo.selezione = null;
      return fine('Non vedi nulla lì.');
    }
    const aTerra = !bers && lista(demo).find((o) => o.x === cella.x && o.y === cella.y && o.stato !== 'morto');
    if (aTerra) {
      demo.selezione = null;
      return fine(`${aTerra.nome} è a terra qui: puoi passarci, non fermarti.`);
    }

    if (bers && bers.lato !== c.lato) {
      const attacco = attaccoUtile(c, bers, s.mappa);
      if (!attacco) {
        demo.selezione = null;
        return fine(`${bers.nome} è fuori portata o dietro un muro.`);
      }
      if (s.turno.attacchiRimasti <= 0 && !s.turno.azione) {
        demo.selezione = null;
        return fine('Hai già usato l\'azione in questo turno.');
      }
      if (stessaSelezione(demo.selezione, cella, 'attacca')) {
        demo.selezione = null;
        const r = CB.azione(s, { tipo: 'attacca', bersaglio: bers.id, attacco: attacco.id }, { rng });
        aggiungiLog(demo, r.eventi);
        return fine(r.ok ? (r.eventi.find((e) => e.tipo === 'attacco') || {}).testo || '' : 'Attacco non possibile.');
      }
      const pr = probabilita(c, bers, attacco, lista(demo));
      demo.selezione = { x: cella.x, y: cella.y, tipo: 'attacca', bersaglio: bers.id, anteprima: { attacco: attacco.id, ...pr } };
      return fine(`${attacco.nome} contro ${bers.nome}: ${Math.round(pr.probabilita * 100)}% di colpire${pr.motivi.length ? ` (${pr.motivi.join(', ')})` : ''}. Tocca di nuovo per attaccare.`);
    }
    if (bers) {
      demo.selezione = null;
      return fine(bers.id === c.id ? 'Sei qui.' : `C'è ${bers.nome}: puoi passarci, non fermarti.`);
    }

    const raggiunte = G.raggiungibili(s.mappa, lista(demo), c, s.turno.movimento);
    const k = G.chiave(cella.x, cella.y);
    if (!raggiunte.has(k)) {
      demo.selezione = null;
      return fine(G.libera(s.mappa, cella.x, cella.y) ? 'Non ci arrivi con il movimento che ti resta.' : 'Lì non si passa.');
    }
    if (stessaSelezione(demo.selezione, cella, 'muovi')) {
      demo.selezione = null;
      const r = CB.azione(s, { tipo: 'muovi', a: { x: cella.x, y: cella.y } }, { rng });
      aggiungiLog(demo, r.eventi);
      return fine(r.ok ? '' : 'Movimento non possibile.');
    }
    const percorso = G.percorso(raggiunte, cella);
    const opportunita = opportunitaLungo(demo, c, percorso);
    demo.selezione = { x: cella.x, y: cella.y, tipo: 'muovi', anteprima: { percorso, costo: raggiunte.get(k).costo, opportunita } };
    return fine(`${raggiunte.get(k).costo} quadretti${opportunita.length ? `. Attenzione: ti attaccheranno ${opportunita.join(', ')}` : ''}. Tocca di nuovo per muoverti.`);
  }

  function bottone(demo, tipo, opts = {}) {
    const rng = opts.rng || Math.random;
    demo.selezione = null;
    if (demo.scontro.finito) return { demo, messaggio: 'Lo scontro è finito.' };
    const r = CB.azione(demo.scontro, { tipo }, { rng });
    aggiungiLog(demo, r.eventi);
    if (tipo === 'fine') giocaMostri(demo, rng);
    const errori = { nessuna_azione: 'Hai già usato l\'azione in questo turno.', non_puo_agire: 'Sei a terra: puoi solo finire il turno.' };
    demo.messaggio = r.ok ? '' : (errori[r.errore] || 'Non si può.');
    return { demo, messaggio: demo.messaggio };
  }

  function vista(demo) {
    const s = demo.scontro;
    const tutte = lista(demo);
    const att = CB.attivo(s);
    const { luci, visibilita } = visibilitaPg(demo);
    const visto = (c) => visibile(demo, visibilita, c);
    const pedine = tutte
      .filter((c) => (c.lato === 'pg' ? c.stato !== 'morto' : c.stato === 'attivo' && visto(c)))
      .map((c) => ({
        id: c.id, tipo: c.lato === 'pg' ? 'pg' : 'mostro', nome: c.nome, x: c.x, y: c.y,
        hp: c.hp, hpMax: c.hpMax, maxHp: c.hpMax, turno: !s.finito && att && att.id === c.id
      }));
    let celleMovimento = [];
    let celleAttacco = [];
    if (!s.finito && att && att.lato === 'pg' && att.stato === 'attivo') {
      const sel = demo.selezione;
      if (sel && sel.tipo === 'muovi') {
        celleMovimento = sel.anteprima.percorso;
      } else {
        celleMovimento = [...G.raggiungibili(s.mappa, tutte, att, s.turno.movimento).keys()]
          .map((k) => { const [x, y] = k.split(',').map(Number); return { x, y }; });
      }
      const puoAttaccare = s.turno.azione || s.turno.attacchiRimasti > 0;
      if (sel && sel.tipo === 'attacca') {
        celleAttacco = [{ x: sel.x, y: sel.y }];
      } else if (puoAttaccare) {
        celleAttacco = tutte.filter((c) => c.lato !== 'pg' && c.stato === 'attivo' && visto(c) && attaccoUtile(att, c, s.mappa))
          .map((c) => ({ x: c.x, y: c.y }));
      }
    }
    return {
      pedine,
      celleMovimento,
      celleAttacco,
      luci,
      visibilita,
      log: demo.log.slice(-6),
      turnoDi: att ? att.nome : '',
      tuoTurno: !s.finito && att && att.lato === 'pg',
      risorse: s.turno ? { movimento: s.turno.movimento, azione: s.turno.azione, attacchiRimasti: s.turno.attacchiRimasti } : null,
      pg: tutte.filter((c) => c.lato === 'pg').map((c) => ({ id: c.id, nome: c.nome, hp: c.hp, hpMax: c.hpMax, stato: c.stato })),
      round: s.round,
      esito: s.esito,
      messaggio: demo.messaggio
    };
  }

  const SQ_SCONTRO5E_DEMO = { avvia, tocca, bottone, vista };

  if (isNode) module.exports = SQ_SCONTRO5E_DEMO;
  else root.SQ_SCONTRO5E_DEMO = SQ_SCONTRO5E_DEMO;
})(typeof globalThis !== 'undefined' ? globalThis : this);
