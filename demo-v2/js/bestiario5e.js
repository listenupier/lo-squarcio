/* Il Baratro — Bestiario: che cosa la compagnia ha capito dei nemici. Resta per tutta la campagna, uguale per tutti i telefoni.
   Stato solo JSON: S.bestiario = { id: { n: volte incontrato, b: quanti battuti, d: [tipi di danno provati] } }.
   Vita, armatura, mosse e colpi annunciati si leggono sempre: qui sta solo quello che si impara provando, cioè resistenze e punti deboli. */
(function (root) {
  'use strict';

  const BASTANO = 3; // battuti tre dello stesso tipo si sa tutto
  const vive = (scheda) => ['immunita', 'resistenze', 'vulnerabilita'].reduce((t, k) => t.concat((scheda && scheda[k]) || []), []);
  const saTutto = (v) => Boolean(v) && v.b >= BASTANO;
  const noti = (v) => (v ? v.d || [] : []);

  // le difese lette con quello che si sa. note: righe da mostrare; manca: c'è ancora qualcosa da scoprire
  function difese(scheda, v) {
    const f = scheda || {}, tutto = saTutto(v), d = noti(v), vedo = (l) => (l || []).filter((t) => tutto || d.includes(t));
    const note = [['Punto debole', f.vulnerabilita], ['Resiste', f.resistenze], ['Immune', f.immunita]].map(([n, l]) => [n, vedo(l)]).filter(([, l]) => l.length).map(([n, l]) => `${n}: ${l.join(', ')}`);
    return { note, manca: vive(f).some((t) => !tutto && !d.includes(t)) };
  }

  // all'inizio dello scontro: chi c'è in campo, e quello che se ne sa già
  function incontra(S, sc) {
    const B = S.bestiario || (S.bestiario = {});
    const tipi = [...new Set(Object.values(sc.creature).filter((c) => c.lato !== 'pg' && c.tipoMostro && !c.tipoMostro.startsWith('smarrito_')).map((c) => c.tipoMostro))];
    sc.noti = {};
    for (const t of tipi) {
      const v = B[t] || (B[t] = { n: 0, b: 0, d: [] });
      v.n += 1;
      sc.noti[t] = { n: v.n, b: v.b, d: [...noti(v)] };
    }
  }
  /* un eroe ha appena colpito con questo tipo di danno: vero se ha scoperto qualcosa */
  function prova(sc, bers, tipo) {
    const v = sc.noti && sc.noti[bers.tipoMostro];
    if (!v || !tipo || v.d.includes(tipo)) return '';
    v.d.push(tipo);
    if (saTutto(v)) return '';
    return (bers.vulnerabilita || []).includes(tipo) ? 'debole' : (bers.resistenze || []).includes(tipo) || (bers.immunita || []).includes(tipo) ? 'resiste' : '';
  }
  // a scontro finito, vinto o perso: quello che si è capito resta
  function chiudi(S, sc) {
    const B = S.bestiario;
    if (!B || !sc.noti || sc.bestiarioChiuso) return;
    sc.bestiarioChiuso=true;
    for (const t of Object.keys(sc.noti)) {
      if (!B[t]) continue;
      B[t].d = [...new Set([...noti(B[t]), ...noti(sc.noti[t])])];
      B[t].b += Object.values(sc.creature).filter((c) => c.tipoMostro === t && c.stato === 'morto').length;
    }
  }

  // le schede per il Diario, dallo strato più alto al più basso
  function pagine(S, NV, tratto) {
    return Object.entries((S && S.bestiario) || {}).map(([id, v]) => {
      const f = NV.scheda(id);
      if (!f) return null;
      const vere = f.ruolo === 'boss' ? { immunita: f.immunita } : f; // ai boss finali le resistenze si tolgono (nemici-v2.js, perGiocatori)
      const t = tratto ? tratto(f) : NV.TRATTI[f.tratto];
      return { id, nome: f.nome, img: f.img, strato: f.strato, capo: f.ruolo === 'capo' || f.ruolo === 'boss', incontri: v.n, provati: [...new Set(noti(v))], battuti: v.b, tratto: t ? { nome: t.nome, testo: t.testo } : null, ...difese(vere, v) };
    }).filter(Boolean).sort((a, b) => a.strato - b.strato || a.capo - b.capo || (a.nome < b.nome ? -1 : 1));
  }

  const SQ_BESTIARIO5E = { BASTANO, difese, incontra, prova, chiudi, pagine };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ_BESTIARIO5E;
  else root.SQ_BESTIARIO5E = SQ_BESTIARIO5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
