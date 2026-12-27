/* Baratro D&D 5e — Ecomante: niente cariche magiche, parla con chi è morto qui.
   Voci: ne ha poche all'inizio dello scontro e ne raccoglie una ogni volta che qualcuno cade (una sola per ogni creatura, amico o nemico).
   I suoi poteri costano Voci; quelle che mancano le paga con la Sanità. Sotto 10 di Sanità i morti non accettano più:
   così nessuno può perdersi da solo. Fuori dallo scontro le sue visioni non mentono (visioni5e.js).
   Dati e conti qui; i pulsanti sono in privilegi5e.js, che chiama anche usa(). */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const R5 = isNode ? require('./rules5e.js') : root.SQ_RULES5E;
  const G = isNode ? require('./griglia5e.js') : root.SQ_GRIGLIA5E;
  const CO = isNode ? require('./condizioni5e.js') : root.SQ_CONDIZIONI5E;
  const STR = isNode ? require('./strade5e.js') : root.SQ_STRADE5E;
  const AL = isNode ? require('./albero5e.js') : root.SQ_ALBERO5E;

  const MASSIMO = 5, SANITA_PER_VOCE = 3, SANITA_MINIMA = 10, GITTATA = 12;
  const livE = (c) => R5.forza(c, 'ecomante');
  const e = (c) => Boolean(c && c.lato === 'pg' && livE(c) > 0);
  const sag = (c) => R5.mod((c.stats && c.stats.SAG) || 10);
  const dadi = (lv) => 1 + (lv >= 5) + (lv >= 11);
  const cd = (c) => 8 + R5.pb(c.livello || 1) + sag(c);
  // Voci in più e sconto sulla Sanità: dalla strada e dai nodi dell'albero
  const inPiu = (c, fa) => { const x = STR.di(c); return AL.daNodi(c, fa) + (x ? x.tre.fx.filter((f) => f.fa === fa).reduce((t, f) => t + f.n, 0) : 0); };

  const POTERI = [
    { id: 'eco_nota', nome: 'Voce nota', lv: 1, costo: 'bonus', usi: null, voci: 1, bersaglio: 'nemico_lontano', breve: 'lo distrae',
      desc: 'Azione bonus: il nemico sente qualcuno che ha ucciso. Se non resiste con la Saggezza attacca con svantaggio fino alla fine del suo turno, e il prossimo attacco di un compagno contro di lui ha vantaggio.' },
    { id: 'eco_presta', nome: 'Vita prestata', lv: 1, costo: 'bonus', usi: null, voci: 1, bersaglio: 'alleato', breve: 'cura, anche chi è a terra',
      desc: 'Azione bonus: un morto cede il respiro che gli restava. Tu o un compagno entro 12 caselle recuperate 1 dado da 8 + Saggezza + metà del tuo livello in Vita, anche da terra.' },
    { id: 'eco_falso', nome: 'Falso compagno', lv: 3, costo: 'azione', usi: null, voci: 2, bersaglio: 'nemico_lontano', breve: 'colpisce i suoi',
      desc: 'Azione: il nemico non riconosce più nessuno e colpisce il suo vicino, oppure se stesso se è solo. Il danno è quello del suo attacco, più 1 dado da 8 per ogni dado del tuo Sussurro; metà se resiste con la Saggezza.' },
    { id: 'eco_coro', nome: 'Coro dei caduti', lv: 5, costo: 'azione', usi: null, voci: 3, bersaglio: 'nemico_lontano', breve: 'danni in un\'area',
      desc: 'Azione: tutti i morti gridano insieme. Il bersaglio e i nemici entro 2 caselle da lui subiscono 5 dadi da 8 di danni psichici (7 dal livello 9), metà se resistono con la Saggezza.' }
  ];
  const PASSIVI = [
    { lv: 1, nome: 'Voci', desc: `Cominci ogni scontro con 1 Voce (2 dal livello 5) e ne raccogli una quando qualcuno cade, fino a ${MASSIMO}. Le Voci pagano i tuoi poteri. Se non bastano, ognuna che manca costa ${SANITA_PER_VOCE} di Sanità; sotto ${SANITA_MINIMA} non puoi più pagare così.` },
    { lv: 1, nome: 'Sussurro', desc: 'Il tuo attacco, fino a 12 caselle: 1 dado da 8 + Saggezza di danni psichici (2 dadi dal livello 5, 3 dall\'11). Funziona anche con un nemico accanto.' },
    { lv: 1, nome: 'Orecchio dei morti', desc: 'Senti le voci sotto metà Sanità invece che sotto il 30%, e quando parlano di una scelta ti dicono il vero.' }
  ];

  const inizio = (c) => Math.min(MASSIMO, 1 + (livE(c) >= 5) + inPiu(c, 'voci'));
  // chi entra nello scontro: Voci e Sussurro (l'attacco viene prima delle armi)
  function applica(c) {
    if (!e(c)) return c;
    const lv = livE(c);
    c.voci = inizio(c);
    c.attacchi = [{ id: 'sussurro', nome: 'Sussurro', tipo: 'distanza', bonus: sag(c) + R5.pb(c.livello || 1), danno: [dadi(lv), 8, sag(c)], tipoDanno: 'psichico', portata: 1, gittata: [GITTATA, GITTATA], magia: true, vicino: true }]
      .concat((c.attacchi || []).filter((a) => a.id !== 'sussurro'));
    return c;
  }

  // quanto costa adesso un potere: { voci, san, ok }
  function prezzo(c, p) {
    const n = Math.min(c.voci || 0, p.voci), san = (p.voci - n) * (SANITA_PER_VOCE - inPiu(c, 'sconto'));
    return { voci: n, san, ok: san === 0 || (Number.isFinite(c.san) && c.san - san >= SANITA_MINIMA) };
  }
  const nVoci = (n) => `${n} ${n === 1 ? 'Voce' : 'Voci'}`;
  function etichetta(c, p) {
    const q = prezzo(c, p);
    return [q.voci ? `${nVoci(q.voci)} di ${c.voci}` : '', q.san ? `${q.san} Sanità` : ''].filter(Boolean).join(' + ');
  }
  function paga(c, p) { const q = prezzo(c, p); c.voci = (c.voci || 0) - q.voci; if (q.san) c.san -= q.san; return q; }

  // qualcuno è caduto: gli Ecomanti in piedi raccolgono la sua Voce, una volta sola per creatura
  function raccogli(s, caduto, eventi, H) {
    if (!caduto || caduto.voceData || caduto.stato === 'attivo') return;
    const chi = Object.values(s.creature).filter((c) => e(c) && c.stato === 'attivo' && c.id !== caduto.id);
    if (!chi.length) return;
    caduto.voceData = true;
    for (const c of chi) {
      if ((c.voci || 0) >= MASSIMO) continue;
      c.voci = (c.voci || 0) + 1;
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: '+1 Voce', testo: `${c.nome} raccoglie la voce di ${caduto.nome}: ora ha ${nVoci(c.voci)}.` });
    }
  }

  function resiste(t, c, rng, contro) { return CO.tiroSalvezza(t, 'SAG', cd(c), { rng, ...(contro ? { contro } : {}) }); }
  function usa(s, c, p, t, eventi, rng, H, cura) {
    const q = paga(c, p), lv = livE(c), d = cd(c);
    H.emetti(s, eventi, { tipo: 'buff', id: c.id, potere: p.id, su: t.id, testo: `${c.nome}: ${p.nome}${q.san ? `. I morti vogliono altro in cambio: perde ${q.san} di Sanità` : ''}.` });
    if (p.id === 'eco_nota') {
      const r = resiste(t, c, rng, 'spaventato');
      if (!r.ok) {
        CO.aggiungi(t, 'spaventato', { fonte: c.id, scade: { quando: 'fine', di: t.id } });
        CO.aggiungi(t, 'aiuto', { fonte: c.id, scade: { quando: 'inizio', di: c.id }, dati: { lato: c.lato } });
      }
      H.emetti(s, eventi, { tipo: 'tratto', id: t.id, parola: r.ok ? 'resiste' : 'si volta', testo: `${t.nome} ${r.ok ? 'non si volta' : 'si volta verso qualcuno che non c\'è'} (${r.tot} contro ${d}).` });
    } else if (p.id === 'eco_presta') {
      cura(s, t, R5.tiraDadi([1, 8, Math.max(0, sag(c)) + Math.floor(lv / 2)], { rng }).tot, eventi, H);
    } else if (p.id === 'eco_falso') {
      const altro = Object.values(s.creature).filter((o) => o.id !== t.id && o.lato === t.lato && o.stato === 'attivo' && G.distanza(o, t) <= 1).sort((a, b) => a.hp - b.hp || (a.id < b.id ? -1 : 1))[0] || t;
      const a = (t.attacchi || [])[0], r = resiste(t, c, rng);
      const pieno = Math.max(1, (a ? R5.tiraDadi(a.danno, { rng }).tot : 0) + R5.tiraDadi([dadi(lv), 8, 0], { rng }).tot), danno = r.ok ? Math.floor(pieno / 2) : pieno;
      H.infliggi(s, c, altro, danno, a ? a.tipoDanno : 'psichico', eventi, rng, `${t.nome} ${r.ok ? 'esita, ma' : 'non riconosce più nessuno e'} colpisce ${altro === t ? 'se stesso' : altro.nome} (${r.tot} contro ${d}): ${danno} danni`);
    } else if (p.id === 'eco_coro') {
      const centro = { x: t.x, y: t.y }, pieno = R5.tiraDadi([lv >= 9 ? 7 : 5, 8, 0], { rng }).tot;
      for (const o of Object.values(s.creature)) {
        if (s.finito) break;
        if (o.lato === c.lato || o.stato !== 'attivo' || G.distanza(o, centro) > 2 || G.copertura(s.mappa, [], centro, o).livello >= 3) continue;
        const r = resiste(o, c, rng), danno = r.ok ? Math.floor(pieno / 2) : pieno;
        H.infliggi(s, c, o, danno, 'psichico', eventi, rng, `${o.nome} ${r.ok ? 'resiste in parte' : 'non resiste'} (${r.tot} contro ${d}): ${danno} danni`);
      }
    }
  }

  const SQ_ECOMANTE5E = { POTERI, PASSIVI, MASSIMO, SANITA_PER_VOCE, SANITA_MINIMA, e, inizio, applica, prezzo, etichetta, raccogli, usa };
  if (isNode) module.exports = SQ_ECOMANTE5E;
  else root.SQ_ECOMANTE5E = SQ_ECOMANTE5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
