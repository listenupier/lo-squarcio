/* Il Baratro — Versus: giocatore automatico semplice.
   Serve per la simulazione (durata e bilanciamento) e per riempire i posti vuoti al tavolo.
   bot.azione(S, id) restituisce l'azione che quel giocatore farebbe ora, o null se non tocca a lui. */
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const K = isNode ? require('./carte-versus.js') : root.SQ_VSCARTE;
  const R = isNode ? require('./regole-versus.js') : root.SQ_VS;
  const { carta } = K;

  /* Caratteri dei bot: lo sciacallo ostacola chi è avanti, accetta patti per tradirli e taglia le corde;
     il mercante aiuta chi paga e tradisce solo sul finale; il cauto gioca per sé. */
  const CARATTERI = {
    sciacallo: { nome: 'Sciacallo', affossa: -3, distacco: 2, tradisce: 0, patto: 0 },
    mercante: { nome: 'Mercante', affossa: -1, distacco: -1, tradisce: 9, patto: 1 },
    cauto: { nome: 'Cauto', affossa: -1, distacco: 1, tradisce: 0, patto: 1 }
  };
  const ORDINE_CARATTERI = ['sciacallo', 'mercante', 'cauto'];
  function azione(S, id) {
    if (S.fase !== 'gioco') return null;
    const g = S.giocatori.find((x) => x.id === id); if (!g) return null;
    const car = g.carattere || 'cauto', CH = CARATTERI[car] || CARATTERI.cauto;
    // Prima del primo turno: indossa il meglio, poi pronto
    if (S.prep) {
      if (S.prep.pronti.includes(id)) return null;
      for (const uid of g.mano) {
        const c = carta(uid); if (c.tipo !== 'equip') continue;
        if (c.bonus > R.puoEquipaggiare(g, uid).daTogliere.reduce((s, u) => s + carta(u).bonus, 0)) return { type: 'equipaggia', uid };
      }
      return { type: 'pronto' };
    }
    // Scambio: accetta se non ci perde
    if (S.scambio && S.scambio.a === id) {
      const x = S.scambio, c = carta(x.uid);
      return { type: 'rispondi_scambio', si: x.vuole ? c.bonus > carta(x.vuole).bonus || (car === 'mercante' && c.valore > carta(x.vuole).valore) : x.lumite <= (c.valore || 0) * (car === 'mercante' ? 1 : .75) };
    }
    const sc = S.scontro;
    const gioc = R.giocabili(S, id);
    // Prima della mossa altrui: maledice chi è avanti, tende trappole se può permetterselo, aiuta chi è indietro
    if (S.agguato) {
      if (S.turno.chi === id || S.agguato.passati.includes(id) || !gioc.length) return null;
      const t = S.giocatori.find((x) => x.id === S.turno.chi), davanti = t.strato >= g.strato, molto = t.strato >= Math.max(...S.giocatori.map((x) => x.strato)) && t.strato >= g.strato + (car === 'sciacallo' ? 0 : 2);
      const sus = gioc.find((x) => x.azione === 'sussurro'); if (sus && davanti) return { type: 'sussurro', uid: sus.uid, a: t.id };
      const pot = gioc.filter((x) => carta(x.uid).tipo === 'potenziamento' && carta(x.uid).bonus > 0).sort((a, b) => carta(a.uid).bonus - carta(b.uid).bonus);
      if (pot.length > 1 && molto) return { type: 'gioca', uid: pot[0].uid };
      const mon = gioc.filter((x) => carta(x.uid).tipo === 'monouso');
      if (car === 'mercante' && mon.length > 1 && t.strato <= g.strato - 2) return { type: 'gioca', uid: mon[0].uid, lato: 'eroe' };
      return { type: 'passo' };
    }
    // Finestra di scontro
    if (sc && S.finestra) {
      if (S.finestra.passati.includes(id)) return null;
      if (sc.patto && sc.patto.a === id && !sc.alleato) {
        const eroe = S.giocatori.find((x) => x.id === sc.eroe);
        const haVf = g.mano.some((u) => carta(u).tipo === 'voltafaccia');
        if (car === 'sciacallo') return { type: 'rispondi_patto', si: haVf || sc.patto.premio >= 1 };
        if (car === 'mercante') return { type: 'rispondi_patto', si: (sc.patto.premio >= 2 || (sc.patto.premio >= 1 && eroe.strato <= g.strato + 1)) && eroe.strato < 10 };
        return { type: 'rispondi_patto', si: eroe.strato < 10 && (sc.patto.premio >= 1 || g.strato < eroe.strato) };
      }
      const fe = R.forzaEroe(S) + 3.5, fc = R.forzaCreature(S) + 3.5;
      if (sc.eroe === id) {
        const bonus = gioc.find((x) => carta(x.uid).tipo === 'monouso' && carta(x.uid).bonus);
        if (fe <= fc && bonus && !carta(bonus.uid).costoSan) return { type: 'gioca', uid: bonus.uid, lato: 'eroe' };
        const sangue = gioc.find((x) => carta(x.uid).costoSan);
        if (sangue && fe <= fc && fe + 5 > fc && g.san > 6) return { type: 'gioca', uid: sangue.uid, lato: 'eroe' };
        const guardiano = sc.creature.some((c) => carta(c.uid).guardiano);
        if (fe <= fc + 3 && !sc.alleato && !sc.patto && !guardiano && !sc.creature.some((c) => carta(c.uid).senzaAiuto) && !sc.chiesto && (sc.richieste || 0) < 2) {
          const cand = S.giocatori.filter((x) => x.id !== id && !x.perduto && x.strato < 10).sort((a, b) => R.forzaPropria(b) - R.forzaPropria(a))[0];
          if (cand) { sc.chiesto = true; return { type: 'chiedi_aiuto', a: cand.id, premio: Math.max(1, Math.min(2, Math.floor(sc.creature.length))) }; }
        }
        const limato = gioc.find((x) => carta(x.uid).dadoMin); if (limato && fe <= fc + 2 && fe > fc - 5) return { type: 'gioca', uid: limato.uid };
        const fuga = gioc.find((x) => carta(x.uid).fugaCerta);
        if (fe <= fc && fuga && !sc.fugaCerta.includes(id)) return { type: 'gioca', uid: fuga.uid };
        return { type: 'passo' };
      }
      if (sc.alleato === id) {
        const vf = gioc.find((x) => carta(x.uid).tipo === 'voltafaccia');
        const eroe = S.giocatori.find((x) => x.id === sc.eroe);
        const vuole = car === 'sciacallo' ? fe > fc - 4 : car === 'mercante' ? eroe.strato >= CH.tradisce && eroe.strato >= g.strato : fe > fc - 2 && (eroe.strato >= g.strato || fe - fc < 6);
        if (vf && vuole) return { type: 'gioca', uid: vf.uid };
        return { type: 'passo' };
      }
      if (R.puoPossedere(S, id)) return { type: 'possiedi' };
      if (R.puoScommettere(S, id) && g.lumite >= 200) {
        const pe = R.probEroe(S), sabota = gioc.some((x) => (carta(x.uid).bonus || 0) > 0);
        if (sabota && car !== 'mercante' && pe > .5) return { type: 'scommetti', su: 'creature' };
        if (pe > .25 && pe < .75) return { type: 'scommetti', su: pe >= .5 ? 'eroe' : 'creature' };
      }
      const puntato = sc.scommesse[id] && sc.scommesse[id].su === 'creature';
      // Rivale: affossa chi è vicino al fondo se sta vincendo
      const eroe = S.giocatori.find((x) => x.id === sc.eroe);
      // Lusinga: lo sciacallo ruba i patti altrui (per tradirli), il mercante quelli generosi
      const lus = gioc.find((x) => carta(x.uid).tipo === 'lusinga');
      if (lus && ((car === 'sciacallo' && g.mano.some((u) => carta(u).tipo === 'voltafaccia')) || (car === 'mercante' && sc.patto.premio >= 2))) return { type: 'gioca', uid: lus.uid };
      // Cappio: taglia l'alleato di chi sta per vincere
      const cap = gioc.find((x) => carta(x.uid).tipo === 'cappio');
      if (cap && fe > fc && eroe.strato >= g.strato - CH.distacco && (car !== 'mercante' || eroe.strato >= 8)) return { type: 'gioca', uid: cap.uid };
      if (fe > fc + CH.affossa && (puntato || eroe.strato >= g.strato - CH.distacco)) {
        const pot = gioc.find((x) => carta(x.uid).tipo === 'potenziamento' && (carta(x.uid).bonus > 0 || (carta(x.uid).doppia && !sc.creature[0].doppia)));
        if (pot) return { type: 'gioca', uid: pot.uid, i: 0 };
        const mon = gioc.find((x) => carta(x.uid).tipo === 'monouso' && carta(x.uid).bonus);
        if (mon && eroe.strato >= (car === 'sciacallo' ? 4 : 7)) return { type: 'gioca', uid: mon.uid, lato: 'creature' };
        const ric = gioc.find((x) => carta(x.uid).tipo === 'richiamo');
        if (ric && eroe.strato >= (car === 'sciacallo' ? 3 : 5)) return { type: 'gioca', uid: ric.uid };
      }
      return { type: 'passo' };
    }
    if (!S.turno || S.turno.chi !== id || g.perduto) return null;
    const f = S.turno.fase;
    if (f === 'soglia') return { type: 'varca' };
    // Fuori scontro: sistemarsi
    for (const x of gioc) {
      const c = carta(x.uid);
      if (x.azione === 'equipaggia') {
        const r = R.puoEquipaggiare(g, x.uid);
        const perso = typeof r === 'string' ? 99 : r.daTogliere.reduce((s, u) => s + carta(u).bonus, 0);
        if (c.bonus > perso) return { type: 'equipaggia', uid: x.uid };
      }
      if (x.azione === 'usa' && (c.tipo !== 'monouso' || g.san <= K.SAN_MAX - c.cura)) return { type: 'usa', uid: x.uid };
      if (x.azione === 'furto') { const t = S.giocatori.filter((y) => y.id !== id && y.mano.length).sort((a, b) => (b.strato - a.strato) || (b.mano.length - a.mano.length))[0]; if (t) return { type: 'furto', uid: x.uid, a: t.id }; }
    }
    if (!S.turno.comprato && g.lumite >= R.costoStrato(S, g) && g.strato < K.VENN_FONDO) return { type: 'compra_strato' };
    // Sussurri sul leader
    const sus = gioc.find((x) => x.azione === 'sussurro');
    if (sus) { const altri = S.giocatori.filter((x) => x.id !== id && !x.perduto).sort((a, b) => b.strato - a.strato); if (altri[0] && altri[0].strato >= g.strato) return { type: 'sussurro', uid: sus.uid, a: altri[0].id }; }
    if (f === 'scelta') {
      const mia = R.forzaPropria(g) - (g.malus || 0);
      const G = R.guardianoDi(S), rischio = G.perdita === 'precipita' ? 3 : 1;
      if ((g.strato >= 11 || R.fondoSale(S)) && mia + R.daLegge(S, g) + R.sigilloDi(S) * (g.sigilli || 0) >= G.forza + R.extraGuardiano(S) + rischio) return { type: 'guardiano' };
      const cr = g.mano.filter((u) => carta(u).tipo === 'creatura').sort((a, b) => R.forzaCarta(S, g, a) - R.forzaCarta(S, g, b))[0];
      if (cr && R.forzaCarta(S, g, cr) <= R.forzaDaSolo(S, g, cr) - 2 && g.san > 6) return { type: 'sfida', uid: cr };
      return { type: 'fruga' };
    }
    if (f === 'pegno') {
      if (S.turno.preda && K.bonusBestia(S.turno.preda) > K.bonusBestia(g.bestia)) return { type: 'incatena' };
      if (!S.turno.stigmaPreso && g.stigmi.length === 0 && g.san > 12 && g.strato >= 4) return { type: 'abbraccia_stigma' };
      if (g.mano.length > K.MANO_MAX) {
        const val = (u) => K.pregio(u) * (car === 'sciacallo' && ['potenziamento', 'richiamo', 'voltafaccia', 'cappio', 'lusinga', 'sussurro'].includes(carta(u).tipo) && (carta(u).bonus || 1) > 0 ? 2 : 1);
        const ord = g.mano.slice().sort((a, b) => val(a) - val(b));
        return { type: 'pegno', uids: ord.slice(0, g.mano.length - K.MANO_MAX) };
      }
      return { type: 'fine' };
    }
    return null;
  }

  // Gioca una partita intera tra bot. Restituisce statistiche.
  function partita(n, seme, maxPassi, caratteri) {
    const S = R.nuova({ seme, host: 'b0' });
    for (let i = 0; i < n; i++) R.applica(S, { type: 'unisciti', nome: 'Bot ' + i, bot: true, carattere: caratteri ? caratteri[i % caratteri.length] : ORDINE_CARATTERI[i % 3] }, { dev: 'b' + i });
    R.applica(S, { type: 'inizia' }, { dev: 'b0' });
    let ora = 0, passi = 0, scontri = 0, ultimoScontro = 0, perduti = 0, tradimenti = 0;
    const MAX = maxPassi || 20000;
    while (S.fase === 'gioco' && passi < MAX) {
      passi++; ora += 500;
      let fatto = false;
      for (const g of S.giocatori) {
        const a = azione(S, g.id); if (!a) continue;
        const e = R.applica(S, a, { dev: g.id, ora });
        if (e && a.type !== 'passo') { // azione rifiutata: per sicurezza il bot passa o chiude
          const alt = S.finestra || S.agguato ? { type: 'passo' } : { type: 'fine' };
          if (R.applica(S, alt, { dev: g.id, ora })) continue;
        }
        fatto = true; break;
      }
      if (!fatto) { ora += 13000; R.applica(S, { type: 'tick' }, { ora }); }
      if (S.scontriN !== ultimoScontro) { scontri++; ultimoScontro = S.scontriN; }
    }
    for (const l of S.log) { if (/è Perduto/.test(l.txt)) perduti++; if (/Voltafaccia/.test(l.txt)) tradimenti++; }
    const posto = S.vincitore ? S.ordine.indexOf(S.vincitore) : -1;
    return { finita: S.fase === 'fine', turni: S.turno.n, giri: Math.ceil(S.turno.n / n), scontri, perduti, tradimenti, posto, passi, S };
  }

  const SQ_VSBOT = { azione, partita, CARATTERI, ORDINE_CARATTERI };
  if (isNode) module.exports = SQ_VSBOT; else root.SQ_VSBOT = SQ_VSBOT;
})(typeof window !== 'undefined' ? window : globalThis);
