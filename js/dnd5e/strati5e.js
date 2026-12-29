/* Baratro D&D 5e — La regola di ogni strato: una sola, e cambia dove si sta e chi si colpisce, non quanto male fa.
   Stato solo JSON: s.regola, s.rumore {id, round}, s.lanterna (id), mappa.nebbia (caselle) e mappa.segnalati {pg:[id], altri:[id]}.
   La nebbia passa da G.copertura (griglia5e.js), così vale uguale per armi, magie, poteri, nemici e anteprime. */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const G = isNode ? require('./griglia5e.js') : root.SQ_GRIGLIA5E;

  const NEBBIA = 4; // caselle: oltre non si vede
  const LUCE = 4;   // caselle illuminate attorno alla lanterna
  const CORRENTE = 2; // caselle di spinta alla fine dei giri pari
  const REGOLE = {
    nebbia: { chi: 'Nebbia', nome: 'Alla corda', breve: 'Nebbia: si vede a 4 caselle',
      testo: 'Oltre quattro caselle non si vede nessuno, né voi né loro. Se un compagno sta accanto al nemico, la sua corda vi dice dove tirare.' },
    rumore: { chi: 'Silenzio', nome: 'Vi sentono', breve: 'Silenzio: nessuno vi sente ancora',
      testo: 'I nemici vanno su chi ha fatto l\'ultimo rumore: magie, oggetti e armi non leggere. Archi e lame leggere tacciono. «Fatti sentire» li chiama su di te.' },
    corrente: { chi: 'Acqua nera', nome: 'La corrente', breve: 'Acqua ferma',
      testo: 'Alla fine dei giri pari la corrente sposta tutti di due caselle, nemici compresi. Chi ha accanto un ostacolo si tiene; i capi reggono.' },
    lanterna: { chi: 'Buio', nome: 'Una sola lanterna', breve: 'Una sola lanterna',
      testo: 'Da lontano si colpisce solo chi sta entro quattro caselle dalla lanterna. I nemici cercano chi la tiene. Con un\'azione bonus la passate a un compagno.' }
  };
  const DI_STRATO = { 3: 'nebbia', 4: 'corrente', 6: 'rumore', 7: 'corrente', 8: 'lanterna', 10: 'lanterna' };
  const lista = (s) => Object.values(s.creature);
  const regolaDi = (s) => (s && s.mappa && s.mappa.senzaRegola ? null : DI_STRATO[s && s.mappa && s.mappa.strato] || null); // un luogo a stanze con la sua marea non ha anche la corrente

  function imposta(s) {
    s.regola = regolaDi(s);
    if (s.regola === 'nebbia') s.mappa.nebbia = NEBBIA;
    if (s.regola === 'corrente') s.verso = s.mappa.celle.flat().filter(Boolean).length % 2 ? 1 : -1; // cambia da una stanza all'altra
    aggiorna(s);
  }
  // dopo ogni mossa: chi ha un avversario accanto è segnalato a tutta la sua parte
  function aggiorna(s) {
    if (s.regola !== 'nebbia' && s.regola !== 'lanterna') return;
    const vivi = lista(s).filter((c) => c.stato === 'attivo');
    if (s.regola === 'lanterna') {
      const prima = s.creature[s.lanterna], eroi = vivi.filter((c) => c.lato === 'pg' && !c.alleato && !c.protetto);
      if (!eroi.includes(prima) && eroi.length) s.lanterna = (prima ? eroi.sort((a, b) => G.distanza(a, prima) - G.distanza(b, prima) || (a.id < b.id ? -1 : 1)) : eroi.sort((a, b) => b.ca - a.ca || (a.id < b.id ? -1 : 1)))[0].id; // all'inizio la tiene chi è più coperto
      const l = s.creature[s.lanterna];
      s.mappa.nebbia = 1;
      s.mappa.segnalati = { pg: vivi.filter((c) => c.lato !== 'pg' && l && G.distanza(c, l) <= LUCE).map((c) => c.id), altri: lista(s).filter((c) => c.lato === 'pg').map((c) => c.id) };
      return;
    }
    const accanto = (nostro) => lista(s).filter((b) => (b.lato === 'pg') !== nostro && vivi.some((c) => (c.lato === 'pg') === nostro && G.distanza(c, b) <= 1)).map((b) => b.id);
    s.mappa.segnalati = { pg: accanto(true), altri: accanto(false) };
  }

  // chi ha fatto l'ultimo rumore: vale fino alla fine del giro dopo, se è ancora in piedi
  function sentito(s) {
    const r = s.regola === 'rumore' && s.rumore, c = r && s.creature[r.id];
    return c && c.stato === 'attivo' && s.round - r.round <= 1 ? c : null;
  }
  function rumore(s, c) {
    if (s.regola !== 'rumore' || c.lato !== 'pg' || c.stato !== 'attivo') return false;
    const nuovo = sentito(s) !== c;
    s.rumore = { id: c.id, round: s.round };
    return nuovo;
  }
  // fa rumore questa mossa? attacco: l'arma usata
  const rumorosa = (mossa, attacco) => mossa.tipo === 'incantesimo' || mossa.tipo === 'oggetto' || mossa.tipo === 'chiama' ||
    (mossa.tipo === 'attacca' && Boolean(attacco) && attacco.tipo === 'mischia' && !attacco.leggera && !attacco.accurata && attacco.id !== 'senz_armi');

  const lanterna = (s) => (s.regola === 'lanterna' && s.creature[s.lanterna] && s.creature[s.lanterna].stato === 'attivo' ? s.creature[s.lanterna] : null);
  // chi attira i nemici, con le regole che lo prevedono
  const esca = (s) => sentito(s) || (s.round > 1 ? lanterna(s) : null); // nel primo giro no: la lanterna non l'avete ancora scelta voi
  const puoPassare = (s, c, a) => lanterna(s) === c && Boolean(a) && a !== c && a.lato === 'pg' && a.stato === 'attivo' && !a.alleato && !a.protetto && G.distanza(c, a) <= LUCE;

  /* La corrente: verso fisso per tutto lo scontro. Si muove prima chi sta più avanti, così nessuno finisce sopra un altro. */
  const verso = (s) => s.verso || 1;
  const appiglio = (s, c) => [-1, 0, 1].some((j) => [-1, 0, 1].some((i) => (s.mappa.celle[c.y + j] || [])[c.x + i] === 1));
  function corrente(s, dire) {
    if (s.regola !== 'corrente' || s.finito) return;
    const d = verso(s), presi = lista(s).filter((c) => c.stato !== 'morto' && c.ruolo !== 'capo' && c.ruolo !== 'boss' && !c.protetto && !c.officia && !appiglio(s, c)).sort((a, b) => (b.x - a.x) * d);
    const mossi = [];
    for (const c of presi) {
      const x0 = c.x;
      for (let k = 0; k < CORRENTE; k++) {
        if (!G.libera(s.mappa, c.x + d, c.y) || lista(s).some((o) => o !== c && o.stato !== 'morto' && o.x === c.x + d && o.y === c.y)) break;
        c.x += d;
      }
      if (c.x !== x0) mossi.push(c.nome);
    }
    dire(mossi.length ? `La corrente trascina ${mossi.length > 3 ? mossi.length + ' di voi e di loro' : mossi.join(', ')}.` : 'La corrente passa e non prende nessuno.');
  }

  const freccia = (s) => (verso(s) > 0 ? 'a destra' : 'a sinistra');
  function testo(s) {
    if (!s || !s.regola || s.finito) return '';
    if (s.regola === 'rumore') { const c = sentito(s); if (c) return `Sentono ${c.nome}`; }
    if (s.regola === 'corrente') return s.round % 2 ? `Acqua ferma: tira ${freccia(s)} a fine giro ${s.round + 1}` : `A fine giro la corrente tira ${freccia(s)}`;
    if (s.regola === 'lanterna') { const c = lanterna(s); if (c) return `Lanterna: ${c.nome}`; }
    return REGOLE[s.regola].breve;
  }
  const carta = (s) => { const r = REGOLE[regolaDi(s)]; return r ? { chi: r.chi, nome: r.nome, testo: r.testo } : null; };

  const SQ_STRATI5E = { REGOLE, DI_STRATO, NEBBIA, regolaDi, imposta, aggiorna, sentito, lanterna, esca, puoPassare, verso, corrente, rumore, rumorosa, testo, carta };
  if (isNode) module.exports = SQ_STRATI5E;
  else root.SQ_STRATI5E = SQ_STRATI5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
