/* Il Baratro — Versus: la sessione di rete.
   Il telefono di chi apre il tavolo tiene lo stato vero e applica le regole; a ogni telefono manda SOLO la sua vista
   (le carte in mano agli altri non partono mai). Gli altri telefoni mandano azioni e disegnano la vista che ricevono.
   Nessun DOM: la usa ui-versus.js e la provano i test a più telefoni. */
(function (root) {
  'use strict';
  const R = root.SQ_VS, B = root.SQ_VSBOT;
  const RETE = { prefisso: 'squarcio-vs-', canale: 'sqvs-' };
  const BOT_PAUSA = 1400; // ms tra due mosse dei bot, per lasciare il tempo di leggere

  function ospita(o) {
    const net = o.net, ora = o.ora || (() => Date.now());
    let S = o.stato && o.stato.v === 'vs1' ? o.stato : R.nuova({ host: o.dev, codice: o.codice, seme: o.seme });
    S.host = o.dev; S.codice = o.codice;
    if (!S.giocatori.some((g) => g.id === o.dev)) R.applica(S, { type: 'unisciti', nome: o.nome, vocazione: o.vocazione }, { dev: o.dev, ora: ora() });
    let ultimoBot = 0, timer = null, botN = 0;
    const vista = (dev) => R.vistaPer(S, dev, ora());
    function cambiato() {
      o.onVista && o.onVista(vista(o.dev));
      net.diffondiPer((d) => (d === o.dev ? null : { type: 'vs_vista', V: vista(d) }));
      o.salva && o.salva(S);
    }
    function applica(a, dev) {
      const e = R.applica(S, a, { dev, ora: ora() });
      if (!e) cambiato();
      return e;
    }
    net.config(RETE);
    net.host(o.codice, o.dev, (m, dev, risp) => {
      if (!m) return;
      if (m.type === 'ciao') { risp({ type: 'vs_vista', V: vista(dev) }); return; }
      if (m.type === 'vs' && m.a) { const e = applica(m.a, dev); if (e) risp({ type: 'vs_errore', e }); }
    }, o.onStato || (() => {}));
    // Battito: chiude le finestre scadute e muove i bot
    function tick() {
      if (S.finestra) { const e = R.applica(S, { type: 'tick' }, { ora: ora() }); if (!e) cambiato(); }
      if (S.fase === 'gioco' && B && ora() - ultimoBot >= BOT_PAUSA) {
        for (const g of S.giocatori) {
          if (!g.bot) continue;
          const a = B.azione(S, g.id); if (!a) continue;
          let e = R.applica(S, a, { dev: g.id, ora: ora() });
          if (e) e = R.applica(S, S.finestra ? { type: 'passo' } : { type: 'fine' }, { dev: g.id, ora: ora() });
          if (!e) { ultimoBot = ora(); cambiato(); break; }
        }
      }
    }
    if (!o.senzaTimer) timer = setInterval(tick, 400);
    cambiato();
    return {
      get S() { return S; },
      azione: (a) => applica(a, o.dev),
      aggiungiBot() {
        if (S.fase !== 'lobby') return 'La partita è già iniziata';
        const nomi = ['Mirel', 'Odran', 'Sevra', 'Tolvar', 'Ysmet'];
        const id = 'bot-' + (++botN) + '-' + Math.floor(ora() % 10000);
        const vocs = ['archivista', 'cacciatore', 'chirurgo', 'esule', 'sangue', 'predone'];
        const e = R.applica(S, { type: 'unisciti', nome: nomi[(S.giocatori.length - 1) % nomi.length] + ' (bot)', vocazione: vocs[S.giocatori.length % 6], bot: true, carattere: ['sciacallo', 'mercante', 'cauto'][(S.giocatori.filter((g) => g.bot).length) % 3] }, { dev: id, ora: ora() });
        if (!e) cambiato(); return e;
      },
      togliBot(id) { const e = R.applica(S, { type: 'lascia', id }, { dev: o.dev }); if (!e) cambiato(); return e; },
      tick,
      chiudi() { clearInterval(timer); net.chiudi(); }
    };
  }

  function entra(o) {
    const net = o.net;
    let unito = false;
    net.config(RETE);
    net.client(o.codice, o.dev, (m) => {
      if (!m) return;
      if (m.type === 'vs_vista' && m.V) {
        const V = m.V;
        if (!unito && V.fase === 'lobby' && !V.giocatori.some((g) => g.id === o.dev) && o.nome) { unito = true; net.manda({ type: 'vs', a: { type: 'unisciti', nome: o.nome, vocazione: o.vocazione } }); }
        V.ricevutaIl = Date.now();
        o.onVista && o.onVista(V);
      } else if (m.type === 'vs_errore') o.onErrore && o.onErrore(m.e);
    }, o.onStato || (() => {}));
    return { manda: (a) => net.manda({ type: 'vs', a }), chiudi: () => net.chiudi() };
  }

  root.SQ_VSSESS = { ospita, entra, RETE };
})(typeof window !== 'undefined' ? window : globalThis);
