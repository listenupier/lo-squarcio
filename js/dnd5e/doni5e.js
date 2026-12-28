/* Baratro D&D 5e — Abilità speciali: una per personaggio, scelta alla creazione (pg.dono).
   Regola unica: una volta a giro, nel proprio turno, gratis (non spende azione né azione bonus), su di sé o su un compagno entro 2 caselle.
   Stessa forma dei poteri di classe (privilegi5e.js), che le mette in lista e le fa usare. Le condizioni che lasciano si leggono in danno5e, privilegi5e e combat5e. */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const CO = () => (isNode ? require('./condizioni5e.js') : root.SQ_CONDIZIONI5E);
  const R5 = () => (isNode ? require('./rules5e.js') : root.SQ_RULES5E);
  const VICINO = 2, OCCHIO = 8, PASSI = 2, RIPARO = 2;

  // forza che cresce poco: dado del colpo in più e Vita temporanea
  const dado = (l) => (l >= 9 ? 8 : l >= 5 ? 6 : 4);
  const tempra = (l) => 2 + Math.floor((l || 1) / 2);

  const DONI = [
    { id: 'dono_dado', nome: 'Un dado in più', icona: 'ispirazione', breve: 'il prossimo tiro usa due dadi',
      desc: 'Tu o un compagno vicino: al prossimo tiro per colpire, o per cercare qualcosa, si tirano due dadi e si tiene il migliore.' },
    { id: 'dono_riparo', nome: 'Fare scudo', icona: 'str-muraglia', breve: '+2 alla Difesa fino al tuo prossimo turno',
      desc: 'Tu o un compagno vicino: +2 alla Difesa fino al tuo prossimo turno.' },
    { id: 'dono_passo', nome: 'Dare il passo', icona: 'scatto-rapido', breve: '2 passi in più',
      desc: 'Tu o un compagno vicino: 2 passi in più, subito se è il suo turno, altrimenti nel prossimo.' },
    { id: 'dono_fiato', nome: 'Stringere i denti', icona: 'recupera-fiato', breve: 'Vita temporanea',
      desc: 'Tu o un compagno vicino: qualche punto di Vita temporanea, che si perde prima di quella vera. Cresce con il livello.' },
    { id: 'dono_voce', nome: 'Voce calma', icona: 'imposizione-delle-mani', breve: 'ridà Sanità, toglie la paura', aScontro: 3,
      desc: 'Tu o un compagno vicino: la paura passa e torna un po\' di Sanità, 1 dado da 4. Al massimo tre volte a scontro.' },
    { id: 'dono_debole', nome: 'Punto debole', icona: 'preda', breve: 'il prossimo colpo fa più male', nemico: true,
      desc: 'Indichi un nemico che vedi entro 8 caselle: il prossimo colpo che lo prende, di chiunque, fa 1 dado in più di danni.' }
  ].map((d) => ({ lv: 1, costo: null, dono: true, usi: d.aScontro ? () => d.aScontro : null, bersaglio: d.nemico ? 'nemico_lontano' : 'alleato', raggio: d.nemico ? OCCHIO : VICINO, ...d }));

  const def = (id) => DONI.find((d) => d.id === id) || null;
  const poteri = (c) => { const d = c && def(c.dono); return d ? [d] : []; };
  const motivoNo = (s, c) => (c.donoGiro === s.round ? 'dono_usato' : null);

  function usa(s, c, p, t, eventi, rng, H) {
    const chi = t.id === c.id ? 'sé' : t.nome, l = c.livello || 1;
    const di = (testo) => H.emetti(s, eventi, { tipo: 'buff', id: c.id, potere: p.id, su: t.id, testo });
    c.donoGiro = s.round;
    if (p.id === 'dono_dado') { CO().aggiungi(t, 'dado_in_piu', { fonte: 'dono' }); di(`${c.nome} trova le parole giuste per ${chi}: due dadi al prossimo tiro.`); }
    else if (p.id === 'dono_riparo') { CO().aggiungi(t, 'riparato', { fonte: 'dono', scade: { quando: 'inizio', di: c.id } }); di(`${c.nome} fa scudo a ${chi}: +${RIPARO} alla Difesa.`); }
    else if (p.id === 'dono_passo') {
      // chi è già a metà del suo turno li ha subito; gli altri quando comincia
      const turno = t.id === c.id ? s.turno : s.sospesi && s.sospesi[t.id];
      if (turno) piuPassi(turno); else CO().aggiungi(t, 'slancio', { fonte: 'dono', scade: { quando: 'fine', di: t.id } });
      di(`${c.nome} dà il passo a ${chi}: ${PASSI} caselle in più.`);
    } else if (p.id === 'dono_fiato') { t.hpTemp = Math.max(t.hpTemp || 0, tempra(l)); di(`${c.nome} fa stringere i denti a ${chi}: ${tempra(l)} di Vita temporanea.`); }
    else if (p.id === 'dono_voce') {
      const max = Number.isFinite(t.sanMax) ? t.sanMax : 0, q = Number.isFinite(t.san) ? Math.max(0, Math.min(R5().tiraDadi([1, 4, 0], { rng }).tot, max - t.san)) : 0;
      CO().togli(t, 'spaventato');
      if (q) t.san += q;
      di(`${c.nome} parla piano a ${chi}: la paura passa${q ? `, ${q} di Sanità in più` : ''}.`);
    } else { CO().aggiungi(t, 'punto_debole', { fonte: 'dono', dati: { dado: dado(l), lato: c.lato } }); di(`${c.nome} vede il punto debole di ${t.nome}.`); }
  }

  const piuPassi = (turno) => { turno.movimento += PASSI; if (Number.isFinite(turno.movimentoTot)) turno.movimentoTot += PASSI; };
  const difesa = (c) => (CO().ha(c, 'riparato') ? RIPARO : 0);
  // danni in più del punto debole: si consuma col primo colpo dei compagni di chi l'ha indicato
  function colpoDebole(att, bers, opts) {
    const x = CO().trova(bers, 'punto_debole').find((y) => y.dati && y.dati.lato === att.lato);
    return x ? R5().tiraDadi([1, x.dati.dado || 4, 0], opts).tot : 0;
  }

  const SQ_DONI5E = { DONI, VICINO, PASSI, RIPARO, def, poteri, motivoNo, usa, piuPassi, difesa, colpoDebole, dado, tempra };
  if (isNode) module.exports = SQ_DONI5E;
  else root.SQ_DONI5E = SQ_DONI5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
