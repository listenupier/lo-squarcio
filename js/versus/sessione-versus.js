/* Il Baratro — Versus: la sessione di rete.
   Il telefono di chi apre il tavolo tiene lo stato vero e applica le regole; a ogni telefono manda SOLO la sua vista
   (le carte in mano agli altri non partono mai). Gli altri telefoni mandano azioni e disegnano la vista che ricevono.
   Nessun DOM: la usa ui-versus.js e la provano i test a più telefoni. */
(function (root) {
  'use strict';
  const R = root.SQ_VS, B = root.SQ_VSBOT;
  const RETE = { prefisso: 'squarcio-vs-', canale: 'sqvs-' };
  const BOT_PAUSA = 1400; // ms tra due mosse dei bot, per lasciare il tempo di leggere
  const ASSENTE_MS = 20000, FERMO_MS = 120000;

  function ospita(o) {
    const net = o.net, ora = o.ora || (() => Date.now());
    let S = o.stato && o.stato.v === 'vs1' ? o.stato : R.nuova({ host: o.dev, codice: o.codice, seme: o.seme });
    S.host = o.dev; S.codice = o.codice;
    // Tavolo ripreso: i tempi scaduti a schermo spento ripartono, nessuno scontro si tira da solo
    if (S.finestra) S.finestra.scade = ora() + (S.finestra.tot || 30000);
    if (S.scontro && S.scontro.patto && S.scontro.patto.scade) S.scontro.patto.scade = ora() + 20000;
    if (S.prep) S.prep.scade = ora() + 60000;
    if (S.agguato) S.agguato.scade = ora() + S.agguato.tot;
    if (!S.giocatori.some((g) => g.id === o.dev)) R.applica(S, { type: 'unisciti', nome: o.nome, aspetto: o.aspetto }, { dev: o.dev, ora: ora() });
    let ultimoBot = 0, timer = null, botN = 0;
    const vista = (dev) => R.vistaPer(S, dev, ora());
    function cambiato() {
      o.onVista && o.onVista(vista(o.dev));
      net.diffondiPer((d) => (d === o.dev ? null : { type: 'vs_vista', V: vista(d) }));
      o.salva && o.salva(S);
    }
    function applica(a, dev) {
      const e = R.applica(S, a, { dev, ora: ora() });
      mossa = ora(); const g = S.giocatori.find((x) => x.id === dev), torna = g && g.assente; if (torna) g.assente = false;
      if (!e || torna) cambiato();
      return e;
    }
    /* Chi manca non ferma il tavolo: se tocca a qualcuno che ha perso il collegamento (20 secondi) o che non si muove
       da due minuti nel suo turno, gioca il Baratro al posto suo finché non torna. Con un solo umano si aspetta sempre. */
    let mossa = ora(); const viaDal = new Map();
    function siAspetta() { return S.fase !== 'gioco' ? [] : S.prep ? S.giocatori.filter((g) => !S.prep.pronti.includes(g.id)).map((g) => g.id) : S.finestra ? R.inAttesa(S) : S.agguato ? [] : [S.turno.chi]; }
    function assenti() {
      const umani = S.giocatori.filter((g) => !g.bot); if (S.fase !== 'gioco' || umani.length < 2) return false;
      const chi = siAspetta(), k = S.turno.n + ':' + !!S.prep + ':' + !!S.finestra + ':' + !!S.agguato; let nuovo = false;
      if (k !== fermoSu) { fermoSu = k; mossa = ora(); }
      for (const g of umani) {
        const qui = g.id === o.dev || !net.presente || net.presente(g.id);
        if (qui) viaDal.delete(g.id); else if (!viaDal.has(g.id)) viaDal.set(g.id, ora());
        const perso = !qui && ora() - viaDal.get(g.id) >= ASSENTE_MS, fermo = !S.prep && !S.finestra && chi.includes(g.id) && ora() - mossa >= FERMO_MS;
        if (!g.assente && chi.includes(g.id) && (perso || fermo)) { g.assente = perso ? 'via' : 'fermo'; nuovo = true; }
        else if (g.assente === 'via' && qui) { g.assente = false; nuovo = true; }
      }
      return nuovo;
    }
    let fermoSu = '';
    net.config(RETE);
    net.host(o.codice, o.dev, (m, dev, risp) => {
      if (!m) return;
      if (m.type === 'ciao') { risp({ type: 'vs_vista', V: vista(dev) }); return; }
      if (m.type === 'vs' && m.a) { const e = applica(m.a, dev); if (e) risp({ type: 'vs_errore', e }); }
    }, o.onStato || (() => {}));
    // Battito: chiude le finestre scadute e muove i bot
    function tick() {
      if (S.finestra || S.prep || S.scambio || S.agguato) { const e = R.applica(S, { type: 'tick' }, { ora: ora() }); if (!e) cambiato(); }
      if (assenti()) cambiato();
      // i bot che non hanno niente da giocare prima della mossa altrui passano subito: nessuno li aspetta
      if (S.agguato && B) for (const g of S.giocatori) { if (!S.agguato) { cambiato(); break; } if (!g.bot && !g.assente) continue; const a = B.azione(S, g.id); if (a && a.type === 'passo' && !R.applica(S, a, { dev: g.id, ora: ora() }) && !S.agguato) { cambiato(); break; } }
      if (S.fase === 'gioco' && B && ora() - ultimoBot >= BOT_PAUSA) {
        for (const g of S.giocatori) {
          if (!g.bot && !g.assente) continue;
          const a = B.azione(S, g.id); if (!a) continue;
          let e = R.applica(S, a, { dev: g.id, ora: ora() });
          if (e) e = R.applica(S, S.prep ? { type: 'pronto' } : S.finestra || S.agguato ? { type: 'passo' } : { type: 'fine' }, { dev: g.id, ora: ora() });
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
        const e = R.applica(S, { type: 'unisciti', nome: nomi[(S.giocatori.length - 1) % nomi.length] + ' (bot)', bot: true, carattere: ['sciacallo', 'mercante', 'cauto'][(S.giocatori.filter((g) => g.bot).length) % 3] }, { dev: id, ora: ora() });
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
        if (!unito && V.fase === 'lobby' && !V.giocatori.some((g) => g.id === o.dev) && o.nome) { unito = true; net.manda({ type: 'vs', a: { type: 'unisciti', nome: o.nome, aspetto: o.aspetto } }); }
        V.ricevutaIl = Date.now();
        o.onVista && o.onVista(V);
      } else if (m.type === 'vs_errore') o.onErrore && o.onErrore(m.e);
    }, o.onStato || (() => {}));
    return { manda: (a) => net.manda({ type: 'vs', a }), chiudi: () => net.chiudi() };
  }

  root.SQ_VSSESS = { ospita, entra, RETE };
})(typeof window !== 'undefined' ? window : globalThis);
