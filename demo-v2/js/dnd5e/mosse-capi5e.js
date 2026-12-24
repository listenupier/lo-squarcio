/* Baratro D&D 5e — La mossa di ogni capo: dieci colpi forti, ognuno con una risposta diversa.
   Come tutti i colpi forti sono annunciati un turno prima (js/dnd5e/stanza5e.js): qui si decide solo dove cadono.
   Le caselle rosse si ricalcolano a ogni passo, così chi gioca vede subito se la risposta funziona.
   Se il colpo non prende nessuno il capo perde l'equilibrio: fino al suo prossimo turno lo si attacca con vantaggio.
   Gruvar, Dovren e i due boss finali hanno già il loro, in stanza5e.js e combat5e.js. */
(function (root) {
  'use strict';

  const G = typeof module !== 'undefined' ? require('./griglia5e.js') : root.SQ_GRIGLIA5E;

  const eroi = (s) => Object.values(s.creature).filter((c) => c.lato === 'pg' && !c.alleato && c.stato === 'attivo');
  const cella = (c) => ({ x: c.x, y: c.y });
  const vivo = (s, id) => { const c = s.creature[id]; return c && c.stato === 'attivo' ? c : null; };
  function dove(s, vale) {
    const out = [];
    for (let y = 0; y < s.mappa.rows; y++) for (let x = 0; x < s.mappa.cols; x++) if (G.libera(s.mappa, x, y) && vale({ x, y })) out.push({ x, y });
    return out;
  }
  const muro = (mappa, x, y) => x < 0 || y < 0 || x >= mappa.cols || y >= mappa.rows || mappa.celle[y][x] === 1;
  function appiglio(mappa, q) {
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if ((i || j) && muro(mappa, q.x + i, q.y + j)) return true;
    return false;
  }
  const soli = (s) => { const e = eroi(s); return e.filter((c) => !e.some((o) => o !== c && G.distanza(o, c) <= 1)); };

  /* gruppo: serve più di un eroe in piedi (da soli il capo usa il colpo pesante normale)
     dati(s, m, bersagli): che cosa si ricorda chi prepara il colpo, solo JSON
     celle(s, m, a): dove cadrebbe adesso; avviso: la risposta, detta in una frase; danno: quanto pesa rispetto al colpo pesante */
  const MOSSE = {
    sarvik: { nome: 'Pota chi resta solo', colpo: 'le cesoie', testo: 'Le cesoie cercano chi non ha un compagno accanto. State a coppie.', stat: 'DES', danno: 1, gruppo: true,
      celle: (s) => soli(s).map(cella),
      avviso: (s, m) => (soli(s).length ? `${m.nome} pota chi è solo: ognuno abbia un compagno accanto.` : `${m.nome} cerca chi è solo e non lo trova. Restate vicini così.`) },
    mirak: { nome: 'Il corno', colpo: 'il corno', testo: 'Il corno trascina da lui chi sta a più di tre caselle. Andategli vicino.', stat: 'FOR', danno: 0.8, tira: true,
      celle: (s, m) => dove(s, (q) => G.distanza(q, m) > 3),
      avviso: (s, m) => `${m.nome} porta il corno alla bocca: chi sta a più di tre caselle da lui verrà trascinato.` },
    kordath: { nome: 'Il rintocco', colpo: 'il rintocco', testo: 'L\'onda colpisce a due e tre caselle da lui. Stategli addosso, o lontano.', stat: 'COS', danno: 0.9,
      celle: (s, m) => dove(s, (q) => { const d = G.distanza(q, m); return d === 2 || d === 3; }),
      avviso: (s, m) => `${m.nome} sta per suonare: stategli addosso, oppure ad almeno quattro caselle.` },
    aurgon: { nome: 'La galleria cede', colpo: 'il crollo', testo: 'Cede una fila intera e la colonna che la incrocia. Spostatevi in diagonale.', stat: 'DES', danno: 1, mira: true,
      dati: (s, m, b, chi) => { const t = b.find((c) => c.id === chi) || affollato(b); return { x: t.x, y: t.y }; },
      celle: (s, m, a) => dove(s, (q) => q.x === a.x || q.y === a.y),
      avviso: (s, m) => `${m.nome} fa cedere due gallerie in croce: uscite dalla fila e dalla colonna rosse.` },
    menulor: { nome: 'Prende un nome', colpo: 'il nome', testo: 'Sceglie un eroe. Se un compagno gli sta più vicino, sbaglia nome. Mettetevi in mezzo.', stat: 'SAG', danno: 1.4, gruppo: true, mira: true,
      dati: (s, m, b, chi) => ({ chi: b.some((c) => c.id === chi) ? chi : b.slice().sort((p, q) => ((s.merito || {})[q.id] || 0) - ((s.merito || {})[p.id] || 0) || (p.id < q.id ? -1 : 1))[0].id }),
      celle: (s, m, a) => { const t = vivo(s, a.chi); return t && !coperto(s, m, t) ? [cella(t)] : []; },
      avviso: (s, m, a) => { const t = vivo(s, a.chi);
        return !t ? `${m.nome} ha perso il nome che cercava.` : coperto(s, m, t) ? `${m.nome} cerca ${t.nome}, ma qualcuno gli sta più vicino. Restate così.` : `${m.nome} vuole il nome di ${t.nome}: un compagno gli si metta più vicino di lui.`; } },
    emmerac: { nome: 'L\'ondata', colpo: 'l\'ondata', testo: 'L\'acqua travolge chi non ha un appiglio. Mettetevi accanto a un muro.', stat: 'FOR', danno: 0.8,
      celle: (s) => dove(s, (q) => !appiglio(s.mappa, q)),
      avviso: (s, m) => `${m.nome} chiama l'acqua: mettetevi accanto a un muro o a un ostacolo.` },
    ithrenn: { nome: 'Una catena in due', colpo: 'la catena', testo: 'Lega i due eroi più vicini tra loro. A quattro caselle la catena si spezza.', stat: 'FOR', danno: 1.1, gruppo: true,
      dati: (s, m, b) => ({ due: coppia(eroi(s)) }),
      celle: (s, m, a) => { const d = legati(s, a); return d ? d.map(cella) : []; },
      avviso: (s, m, a) => { const [p, q] = a.due.map((id) => vivo(s, id));
        return !p || !q ? `La catena di ${m.nome} non lega più nessuno.` : legati(s, a) ? `${m.nome} incatena ${p.nome} e ${q.nome}: allontanatevi di quattro caselle.` : `La catena tra ${p.nome} e ${q.nome} è spezzata. Restate lontani.`; } },
    kyrmund: { nome: 'Il conto', colpo: 'il conto', testo: 'Conta gli eroi entro tre caselle da lui. Se sono pari il conto torna, se no colpisce.', stat: 'COS', danno: 1, gruppo: true,
      celle: (s, m) => { const v = contati(s, m); return !v.length ? eroi(s).map(cella) : v.length % 2 ? v.map(cella) : []; },
      avviso: (s, m) => { const n = contati(s, m).length;
        return n && n % 2 === 0 ? `${m.nome} ne conta ${n} vicino a sé: il conto torna. Restate così.` : `${m.nome} ne conta ${n} entro tre caselle: devono essere pari, e almeno due.`; } },
    vhaalor: { nome: 'Il debito', colpo: 'il debito', testo: 'Quando tende la mano, chi lo ferisce paga. Per un turno colpite gli altri.', stat: 'SAG', danno: 0.6, debito: true,
      dati: () => ({ paga: [] }),
      celle: (s, m, a) => a.paga.map((id) => vivo(s, id)).filter(Boolean).map(cella),
      avviso: (s, m, a) => { const n = a.paga.map((id) => vivo(s, id)).filter(Boolean).map((c) => c.nome);
        return n.length ? `${m.nome} farà pagare ${n.join(', ')}. Gli altri non lo tocchino.` : `${m.nome} tende la mano: chi lo ferisce adesso pagherà nel suo turno.`; } },
    yhuun: { nome: 'La bocca', colpo: 'il morso', testo: 'Sotto e sopra chiude i denti. Si salva chi sta in fila con lui, davanti alla gola.', stat: 'DES', danno: 0.9,
      celle: (s, m) => dove(s, (q) => Math.abs(q.y - m.y) > 1),
      avviso: (s, m) => `${m.nome} apre i denti: mettetevi in fila con lui, davanti alla gola.` }
  };

  // chi ha più compagni attorno: lì il colpo fa più danno
  const affollato = (b) => b.slice().sort((p, q) => b.filter((o) => G.distanza(o, q) <= 1).length - b.filter((o) => G.distanza(o, p) <= 1).length || (p.id < q.id ? -1 : 1))[0];
  const coperto = (s, m, t) => eroi(s).some((o) => o !== t && G.distanza(o, m) < G.distanza(t, m));
  const contati = (s, m) => eroi(s).filter((c) => G.distanza(c, m) <= 3);
  function coppia(e) {
    let meglio = null;
    for (let i = 0; i < e.length; i++) for (let j = i + 1; j < e.length; j++) {
      const d = G.distanza(e[i], e[j]);
      if (!meglio || d < meglio.d) meglio = { d, due: [e[i].id, e[j].id] };
    }
    return meglio.due;
  }
  function legati(s, a) {
    const due = a.due.map((id) => vivo(s, id));
    return due[0] && due[1] && G.distanza(due[0], due[1]) < 4 ? due : null;
  }

  // la mossa di una creatura in campo, di una scheda o di un id
  const di = (x) => (x && MOSSE[typeof x === 'string' ? x : x.tipoMostro || x.id]) || null;

  // chi: l'eroe scelto dal piano del Master, per le mosse che prendono la mira
  function prepara(s, m, bersagli, chi) {
    const M = di(m);
    if (!M || (M.gruppo && eroi(s).length < 2)) return null;
    return { tipo: 'mossa', nome: M.colpo, ...(M.dati ? M.dati(s, m, bersagli, chi) : {}) };
  }
  // chi ferisce il capo mentre tende la mano finisce nel conto
  function ferito(s, att, m, inflitti) {
    const a = m && m.annuncio, M = a && a.tipo === 'mossa' && di(m);
    if (M && M.debito && inflitti > 0 && att && att.lato === 'pg' && !att.alleato && !a.paga.includes(att.id)) a.paga.push(att.id);
  }
  // il corno: accanto al capo, sulla casella libera più vicina a dov'era
  function trascina(s, m, c) {
    const occupate = new Set(Object.values(s.creature).filter((o) => o !== c && o.stato !== 'morto').map((o) => G.chiave(o.x, o.y)));
    const q = dove(s, (p) => G.distanza(p, m) === 1 && !occupate.has(G.chiave(p.x, p.y)))
      .sort((p, r) => G.distanza(p, c) - G.distanza(r, c) || p.y - r.y || p.x - r.x)[0];
    if (q) { c.x = q.x; c.y = q.y; }
    return Boolean(q);
  }

  const SQ_MOSSE5E = { MOSSE, di, prepara, ferito, trascina };
  if (typeof module !== 'undefined') module.exports = SQ_MOSSE5E;
  else root.SQ_MOSSE5E = SQ_MOSSE5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
