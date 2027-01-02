/* Baratro D&D 5e — il registro dei nomi: quelli cancellati dalle scelte del gruppo e quelli custoditi, con il doppio prezzo
   (chi lo dà perde il ricordo, chi lo conosceva lo dimentica: Pietro, 14 dicembre 2026). Legge i segni della storia, non ne aggiunge.
   Qui sta anche «il primo vuoto» del capitolo 7: chi ha bruciato un nome perde un punto di Eco per sempre. */
(function (root) {
  'use strict';
  // [segno, chi, che cosa non si ricorda più, chi ha dimenticato]
  const CANCELLATI = [
    ['c03_lumite_bruciata', 'Un nome di Vessarak', 'Era dentro una scheggia grande come una prugna. Vi ha scaldati una notte.', 'Nessuno saprà più dire chi fosse.'],
    ['c04_nome_dato', 'Un nome dato a Ysmera', 'Chi l\'ha dato ricorda di aver conosciuto qualcuno. Non chi.', 'Quella persona, incontrandovi, chiederebbe la strada.'],
    ['c06_nome_perso', 'Un nome perso a Corvenne', 'Se n\'è andato nel sonno. Al risveglio c\'era già il vuoto.', 'Da qualche parte qualcuno ha smesso di aspettarvi.'],
    ['c09_ferita_curata', 'Un nome dato al fuoco di Ymrath', 'La ferita si è chiusa. Del volto è rimasto un taglio di capelli.', 'Il bronzo è liscio, dove c\'era scritto.'],
    ['c10_condannato_bruciato', 'L\'uomo del rogo', 'Lo hanno cantato fino alla quarta strofa. La quinta era cenere.', 'I suoi, a Ymrath, apparecchiano per uno in meno e non sanno perché.'],
    ['c21_nome_bruciato', 'Una ragazza che sapeva contare', 'Vi cuciva le ferite. Il nome l\'ha preso il Cancello.', 'Suo padre accenna una canzone, e si ferma a metà.', 'c21_nome_tenuto'],
    ['c21_nome_prestato', 'Il nome di uno di voi', 'È tra le ossa del Cancello, al posto di un altro.', 'Gli altri ci mettono un momento, prima di chiamarvi.'],
    ['c24_nome_ilwen', 'Ilwen Marr', 'L\'avete pronunciato per l\'ultima volta davanti al varco.', 'Aldous ha alzato la testa, e l\'ha riabbassata.'],
    ['c24_nome_ysmera', 'Ysmera Tolle', 'Sulle sue mappe resta un punto senza casa.', 'Nessuno ricorda chi vi ha insegnato la strada.'],
    ['c24_nome_aldous', 'Aldous Marr', 'Lo ha detto una volta sola, come si annoda una corda.', 'Sua figlia risale senza sapere chi l\'ha fatta risalire.'],
    ['c24_nome_proprio', 'Il vostro', 'L\'ultima riga del registro.', 'Nessuno, mai più, saprà chi eravate.'],
    ['c24_tutti_nomi', 'I vostri, tutti', 'L\'ultimo che ha firmato non sapeva più chi fosse il primo.', 'Aldrenn è in piedi, e non sa chi ringraziare.']
  ];
  const CUSTODITI = [
    ['c03_lumite_intatta', 'La scheggia di Vessarak', 'Avete avuto freddo, e non l\'avete accesa.'],
    ['c07_nomi_letti', 'I nomi di Dolmor', 'Letti ad alta voce, uno per uno, su un ripiano pieno di polvere.'],
    ['c08_bruciare_mai', 'I nomi delle lampade', 'Avete giurato di non bruciarne più.', 'c08_giuramento_rotto'],
    ['c09_nome_tenuto', 'Un nome che amate', 'Il sacerdote di Ymrath lo voleva. La ferita ve la siete curata da soli.'],
    ['c13_testimone_liberato', 'Il testimone di Noruun', 'Ha potuto raccontare la sua storia a mani libere.'],
    ['c18_nome_pronunciato', 'Il giuramento sulla scala', 'Non bruciare più nomi, detto sapendo che cosa tengono addormentato.'],
    ['c21_nome_tenuto', 'Ilwen Marr', 'È rimasta al Cancello. Il suo nome no: lo sapete ancora tutti.']
  ];
  const cap = (s) => +s.slice(1, 3);
  const segniDi = (S) => (S && S.c && S.c.segni) || {};
  function elenco(S) {
    const g = segniDi(S);
    return {
      cancellati: CANCELLATI.filter((x) => g[x[0]] && !(x[4] && g[x[4]])).map(([s, chi, ricordo, altri]) => ({ chi, ricordo, altri, cap: cap(s) })),
      custoditi: CUSTODITI.filter((x) => g[x[0]] && !(x[3] && g[x[3]])).map(([s, chi, ricordo]) => ({ chi, ricordo, cap: cap(s) }))
    };
  }
  const bruciato = (S) => { const g = segniDi(S); return !!(g.c03_lumite_bruciata || g.c04_nome_dato); };
  /* Il primo vuoto: si chiama quando il segno c07_sanita_persa arriva per la prima volta. Ritorna la riga da mostrare, o ''. */
  function vuoto(S, p) {
    const c = S.c; if (!c || c.vuoto || !bruciato(S)) return '';
    const vivi = (S.membri || []).map((id) => S.pgs[id]).filter((x) => x && x.v5e && x.stato === 'ok');
    const chi = p && p.v5e ? p : vivi.sort((a, b) => a.san - b.san)[0]; if (!chi) return '';
    chi.sanMax = Math.max(1, (chi.sanMax || 50) - 3); chi.san = Math.min(chi.san == null ? chi.sanMax : chi.san, chi.sanMax);
    c.vuoto = chi.id;
    return chi.nome + ': −3 Eco massimo, per sempre';
  }
  const SQ_NOMI5E = { CANCELLATI, CUSTODITI, elenco, bruciato, vuoto };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ_NOMI5E;
  else root.SQ_NOMI5E = SQ_NOMI5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
