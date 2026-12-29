/* Baratro D&D 5e — Tattica semplice e deterministica dei mostri comuni (sceglie le mosse, gli esiti restano del motore) */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const CB = isNode ? require('./combat5e.js') : root.SQ_COMBAT5E;
  const G = isNode ? require('./griglia5e.js') : root.SQ_GRIGLIA5E;
  const MC = isNode ? require('./mosse-capi5e.js') : root.SQ_MOSSE5E;
  const CO = isNode ? require('./condizioni5e.js') : root.SQ_CONDIZIONI5E;
  const ES = isNode ? require('./esplora5e.js') : root.SQ_ESPLORA5E;

  const SR = isNode ? require('./strati5e.js') : root.SQ_STRATI5E;

  const lista = (s) => Object.values(s.creature);
  const eucl2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
  const perId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

  function mischia(m) {
    return (m.attacchi || []).find((a) => a.tipo === 'mischia') || null;
  }
  function distanzaAtt(m) {
    return (m.attacchi || []).find((a) => a.tipo === 'distanza') || null;
  }
  function minacciato(s, m) {
    return lista(s).some((c) => c.lato !== m.lato && c.stato === 'attivo' && G.distanza(c, m) === 1);
  }
  // chi ha solo armi da lontano tira anche con un nemico addosso (con svantaggio), invece di restare a guardare
  function puoTirare(s, m, bers) {
    const a = distanzaAtt(m);
    if (!a || !a.gittata || (minacciato(s, m) && mischia(m))) return null;
    if (G.distanza(m, bers) > a.gittata[1]) return null;
    if (G.copertura(s.mappa, lista(s), m, bers).livello === 3) return null;
    return a;
  }

  function celleDiAttacco(s, m, bers, raggiunte) {
    const a = mischia(m);
    if (!a) return [];
    const out = [];
    for (const [k, v] of raggiunte) {
      const [x, y] = k.split(',').map(Number);
      if (G.distanza({ x, y }, bers) <= a.portata) out.push({ x, y, costo: v.costo });
    }
    return out;
  }

  // Senza casella d'attacco raggiungibile: segue il percorso vero (non la linea d'aria) verso il bersaglio
  function passoVerso(s, m, bers, raggiunte) {
    const portata = (mischia(m) || { portata: 1 }).portata;
    const tutto = G.raggiungibili(s.mappa, lista(s), m, s.mappa.cols * s.mappa.rows * 2);
    let meta = null;
    for (const [k, v] of tutto) {
      const [x, y] = k.split(',').map(Number);
      if (G.distanza({ x, y }, bers) > portata) continue;
      if (!meta || v.costo < meta.costo || (v.costo === meta.costo && eucl2({ x, y }, bers) < eucl2(meta, bers))) meta = { x, y, costo: v.costo };
    }
    if (!meta) return null;
    const via = G.percorso(tutto, meta);
    for (let i = via.length - 1; i >= 0; i--) {
      if (raggiunte.has(G.chiave(via[i].x, via[i].y))) return via[i];
    }
    return null;
  }

  /* ---- Il piano del capo ----
     Il Master IA (ai-gm.js, chiediMossa) può scegliere chi colpire e su chi preparare il colpo forte, tra le scelte di qui sotto.
     Il piano sta in m.piano, vale un turno solo e si ricontrolla quando si gioca: se non è più valido decide il gioco.
     Chi sta per cadere e chi è già stato colpito per due turni di fila non si possono scegliere, se c'è qualcun altro. */
  const QUASI_A_TERRA = 0.3, DI_FILA = 2;
  const comanda = (m) => Boolean(m && m.lato !== 'pg' && m.stato === 'attivo' && (m.ruolo === 'capo' || m.ruolo === 'boss'));
  function scelte(s, m) {
    const eroi = lista(s).filter((c) => c.lato === 'pg' && !c.alleato && c.stato === 'attivo' && !CO.ha(c, 'invisibile'));
    const giusti = eroi.filter((c) => c.hp >= c.hpMax * QUASI_A_TERRA && !(m.ultimo && m.ultimo.id === c.id && m.ultimo.volte >= DI_FILA));
    const ids = (giusti.length ? giusti : eroi).map((c) => c.id);
    const M = MC.di(m), mira = m.ruolo === 'capo' && m.tratto !== 'pesa' && !m.ricarica && (M ? M.mira : true);
    return { attacco: ids, colpo: mira ? ids : [] };
  }

  /* ---- Non sempre lo stesso ----
     s.mirati ricorda su chi sono andati gli ultimi attacchi dei nemici (un nome per turno di nemico, due giri di gruppo al massimo).
     I nemici comuni vanno su chi ne ha presi meno; chi ha un suo modo di scegliere lo tiene, finché non esagera con uno solo. */
  const TROPPI = 2;
  const presi = (s, p) => (s.mirati || []).filter((id) => id === p.id).length;
  function segnaMira(s, m, bers) {
    if (m.lato === 'pg') return;
    const gruppo = lista(s).filter((c) => c.lato === 'pg' && c.stato === 'attivo').length;
    s.mirati = [...(s.mirati || []), bers.id].slice(-2 * Math.max(1, gruppo));
  }
  function nonTroppi(s, m, tra) {
    const meno = Math.min(...tra.map((p) => presi(s, p)));
    const ok = tra.filter((p) => presi(s, p) - meno < TROPPI && !(comanda(m) && m.ultimo && m.ultimo.id === p.id && m.ultimo.volte >= DI_FILA));
    return ok.length ? ok : tra;
  }
  // per arrivare a p dovrebbe voltare le spalle a chi ha addosso, e prendersi un colpo
  function siScopre(s, m, p) {
    const a = mischia(m);
    return Boolean(a && G.distanza(m, p) > a.portata && !puoTirare(s, m, p) && minacciato(s, m));
  }

  function scegliBersaglio(s, m) {
    const pg = lista(s).filter((c) => c.lato !== m.lato && c.stato === 'attivo' && !CO.ha(c, 'invisibile'));
    if (!pg.length) return null;
    // c'è qualcuno da proteggere: metà dei nemici va da lui, se lo raggiunge
    const caro = m.lato !== 'pg' && pg.find((c) => c.protetto), dispari = (parseInt(String(m.id).slice(1), 10) || 0) % 2;
    const passi = s.turno && CB.attivo(s) === m ? s.turno.movimento : m.vel;
    const raggiunte = G.raggiungibili(s.mappa, lista(s), m, passi);
    const a = mischia(m);
    const attaccabili = pg.filter((p) =>
      (a && G.distanza(m, p) <= a.portata) || puoTirare(s, m, p) || celleDiAttacco(s, m, p, raggiunte).length);
    const voglia = s.esplora && ES.cercato(s, m), brama = voglia && pg.find((p) => p.id === voglia.id); // luoghi a stanze: va da chi ha dichiarato, se una strada c'è
    if (brama && (attaccabili.includes(brama) || passoVerso(s, m, brama, raggiunte))) return brama;
    if (attaccabili.length) {
      if (caro && dispari && attaccabili.includes(caro)) return caro;
      const voluto = m.piano && comanda(m) && scelte(s, m).attacco.includes(m.piano.attacco) && attaccabili.find((p) => p.id === m.piano.attacco);
      if (voluto) return voluto;
      const esca = m.lato !== 'pg' && SR.esca(s);
      if (esca && attaccabili.includes(esca)) return esca;
      const giusti = m.lato === 'pg' ? attaccabili : nonTroppi(s, m, attaccabili);
      const primo = (voto) => giusti.sort((p, q) => (voto(p) - voto(q)) || (p.hp - q.hp) || perId(p, q))[0];
      // ognuno ha il suo modo: il bruto va sul più vicino, il capo su chi gli fa più male, chi caccia in branco su chi è già impegnato
      if (m.ruolo === 'bruto') return primo((p) => G.distanza(m, p));
      if (m.ruolo === 'capo') return primo((p) => -((s.merito || {})[p.id] || 0));
      if (m.tratto === 'branco') return primo((p) => (lista(s).some((c) => c !== m && c.lato === m.lato && c.stato === 'attivo' && G.distanza(c, p) <= 1) ? 0 : 1));
      return primo((p) => (m.lato === 'pg' ? 0 : presi(s, p) + (siScopre(s, m, p) ? 1 : 0)));
    }
    if (caro && dispari) return caro;
    const esca = m.lato !== 'pg' && SR.esca(s);
    if (esca) return esca;
    return pg.sort((p, q) => (G.distanza(m, p) - G.distanza(m, q)) || (m.lato === 'pg' ? 0 : presi(s, p) - presi(s, q)) || perId(p, q))[0];
  }

  // Chi tira da lontano e ha un nemico addosso arretra di pochi passi: resta raggiungibile, ma costringe a inseguirlo
  const PASSI_ARRETRA = 3;
  function arretra(s, m, eventi, rng) {
    if (mischia(m) || !distanzaAtt(m) || !minacciato(s, m)) return;
    const nemici = lista(s).filter((c) => c.lato !== m.lato && c.stato === 'attivo');
    const passi = Math.min(PASSI_ARRETRA, CB.passiDisponibili(s, m));
    const libere = [...G.raggiungibili(s.mappa, lista(s), m, passi)].map(([k, v]) => { const [x, y] = k.split(',').map(Number); return { x, y, costo: v.costo }; })
      .filter((p) => nemici.every((n) => G.distanza(p, n) > 1));
    const dest = libere.sort((p, q) => (p.costo - q.costo) || (p.x - q.x) || (p.y - q.y))[0];
    if (dest) eventi.push(...CB.azione(s, { tipo: 'muovi', a: { x: dest.x, y: dest.y } }, { rng }).eventi);
  }

  function attaccaFinchePuo(s, m, bers, attacco, eventi, rng) {
    let b = bers;
    segnaMira(s, m, bers);
    // manovra di scheda: prima afferra, poi colpisce
    if ((m.manovre || []).includes('afferra') && attacco.tipo === 'mischia' && G.distanza(m, b) <= 1 &&
        !CO.trova(b, 'afferrato').some((x) => x.fonte === m.id)) {
      const r = CB.azione(s, { tipo: 'afferra', bersaglio: b.id }, { rng });
      eventi.push(...r.eventi);
    }
    for (let i = 0; i < 8 && !s.finito; i++) {
      const r = CB.azione(s, { tipo: 'attacca', bersaglio: b.id, attacco: attacco.id }, { rng });
      eventi.push(...r.eventi);
      if (!r.ok) break;
      if (b.stato !== 'attivo') {
        const altri = lista(s).filter((c) => c.lato !== m.lato && c.stato === 'attivo' && !CO.ha(c, 'invisibile') &&
          (attacco.tipo === 'distanza' ? G.distanza(m, c) <= (attacco.gittata ? attacco.gittata[1] : 1) : G.distanza(m, c) <= attacco.portata));
        if (!altri.length) break;
        b = altri.sort((p, q) => (p.hp - q.hp) || perId(p, q))[0];
      }
    }
  }

  // la frase si dice alla fine del turno: così resta sotto gli occhi di chi gioca dopo
  function chiudiPiano(m, eventi) {
    if (m.piano && m.piano.frase) eventi.push({ tipo: 'voce', id: m.id, testo: `${m.nome}: «${m.piano.frase}»` });
    m.turni = (m.turni || 0) + 1;
    delete m.piano;
  }

  function giocaTurno(s, opts = {}) {
    const rng = opts.rng || Math.random;
    const eventi = [];
    const m = CB.attivo(s);
    if (s.finito || !m) return eventi;
    const posa = s.esplora && m.stato === 'attivo' && m.lato !== 'pg' && ES.posa(s, m); // c'è chi colpisce un giro sì e uno no (esplora5e.js)
    if (posa) { s.log.push(posa.testo); return [{ tipo: 'tratto', id: m.id, parola: posa.parola, testo: posa.testo }, ...CB.azione(s, { tipo: 'fine' }, { rng }).eventi]; }
    if (m.stato === 'attivo' && (m.lato !== 'pg' || m.alleato) && !m.protetto && !m.officia && !CO.incapacitato(m)) {
      if (CO.ha(m, 'prono')) {
        const r = CB.azione(s, { tipo: 'rialzati' }, { rng });
        eventi.push(...r.eventi);
      }
      // il colpo annunciato il turno prima cade adesso, dove si era accesa la zona. Ai boss finali costa l'azione: il turno finisce lì
      if (m.annuncio) {
        const speciale = m.annuncio.tipo === 'ricarica';
        eventi.push(...CB.azione(s, { tipo: 'colpo_annunciato' }, { rng }).eventi);
        if (s.finito) return eventi;
        if (speciale) {
          chiudiPiano(m, eventi);
          eventi.push(...CB.azione(s, { tipo: 'fine' }, { rng }).eventi);
          return eventi;
        }
      }
      // nei luoghi a stanze non attaccano sempre: a volte si avvicinano e basta, spengono una lampada, vanno a una porta
      const umore = s.esplora ? ES.umore(s, m, rng) : 'attacca';
      if (umore !== 'attacca') {
        const chi = umore === 'sfonda' ? ES.portaDi(s, m) : umore === 'avvicina' ? lista(s).filter((o) => o.lato === 'pg' && o.stato === 'attivo').sort((a, b) => G.distanza(a, m) - G.distanza(b, m))[0] : null;
        const q = chi && G.distanza(m, chi) > 1 ? passoVerso(s, m, chi, G.raggiungibili(s.mappa, lista(s), m, CB.passiDisponibili(s, m))) : null;
        if (q) eventi.push(...CB.azione(s, { tipo: 'muovi', a: { x: q.x, y: q.y } }, { rng }).eventi);
        if (m.stato === 'attivo' && !s.finito) eventi.push(...CB.azione(s, { tipo: 'umore' }, { rng }).eventi);
        if (!s.finito && CB.attivo(s) === m) eventi.push(...CB.azione(s, { tipo: 'fine' }, { rng }).eventi);
        return eventi;
      }
      arretra(s, m, eventi, rng);
      const bers = m.stato === 'attivo' && !s.finito ? scegliBersaglio(s, m) : null;
      const inPortataOra = bers && mischia(m) && G.distanza(m, bers) <= mischia(m).portata;
      if (CO.ha(m, 'afferrato') && !inPortataOra && !puoTirare(s, m, bers || m)) {
        const r = CB.azione(s, { tipo: 'liberati' }, { rng });
        eventi.push(...r.eventi);
      }
      const voglia = bers && s.esplora && ES.cercato(s, m);
      if (voglia && voglia.id === bers.id) { const t = `${m.nome} cerca ${voglia.n}: va da ${bers.nome}.`; s.log.push(t); eventi.push({ tipo: 'tratto', id: m.id, parola: `cerca ${bers.nome}`, testo: t }); }
      if (bers) {
        if (comanda(m)) m.ultimo = { id: bers.id, volte: m.ultimo && m.ultimo.id === bers.id ? m.ultimo.volte + 1 : 1 };
        const a = mischia(m);
        if (a && G.distanza(m, bers) <= a.portata) {
          attaccaFinchePuo(s, m, bers, a, eventi, rng);
        } else if (puoTirare(s, m, bers)) {
          attaccaFinchePuo(s, m, bers, puoTirare(s, m, bers), eventi, rng);
        } else {
          const raggiunte = G.raggiungibili(s.mappa, lista(s), m, CB.passiDisponibili(s, m));
          let dest = celleDiAttacco(s, m, bers, raggiunte)
            .sort((p, q) => (p.costo - q.costo) || (eucl2(p, bers) - eucl2(q, bers)))[0];
          if (!dest) dest = passoVerso(s, m, bers, raggiunte);
          if (dest) {
            const r = CB.azione(s, { tipo: 'muovi', a: { x: dest.x, y: dest.y } }, { rng });
            eventi.push(...r.eventi);
          }
          if (!s.finito && m.stato === 'attivo' && a && G.distanza(m, bers) <= a.portata) {
            attaccaFinchePuo(s, m, bers, a, eventi, rng);
          } else if (!s.finito && m.stato === 'attivo' && a && s.esplora) { // non ci arriva: se la prende con chi gli sbarra la strada
            const altro = lista(s).filter((c) => c.lato === 'pg' && c.stato === 'attivo' && !CO.ha(c, 'invisibile') && G.distanza(m, c) <= a.portata).sort((p, q) => presi(s, p) - presi(s, q) || perId(p, q))[0];
            if (altro) attaccaFinchePuo(s, m, altro, a, eventi, rng);
          }
        }
      }
    }
    // un capo che non può agire perde il colpo che preparava; gli altri ne preparano uno nuovo
    if (!s.finito && m.annuncio && CO.incapacitato(m)) m.annuncio = null;
    else if (!s.finito && m.stato === 'attivo' && m.lato !== 'pg' && !m.officia) eventi.push(...CB.azione(s, { tipo: 'annuncia' }, { rng }).eventi);
    if (comanda(m)) chiudiPiano(m, eventi);
    if (!s.finito) {
      const r = CB.azione(s, { tipo: 'fine' }, { rng });
      eventi.push(...r.eventi);
    }
    return eventi;
  }

  const SQ_IAMOSTRI5E = { passoVerso, scegliBersaglio, scelte, comanda, giocaTurno };

  if (isNode) module.exports = SQ_IAMOSTRI5E;
  else root.SQ_IAMOSTRI5E = SQ_IAMOSTRI5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
