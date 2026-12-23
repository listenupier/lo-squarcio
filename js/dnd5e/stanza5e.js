/* Baratro D&D 5e — La stanza che combatte: oggetti da usare (argano di Haldrim, bilancia di Vessarak)
   e colpi forti dei capi, sempre annunciati un turno prima. Stato solo JSON: s.oggetti, m.annuncio.
   Chi chiama: combat5e.js (mosse «oggetto», «annuncia», «colpo_annunciato»), ia-mostri5e.js, scontro5e-demo.js (cosa mostrare). */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const R5 = isNode ? require('./rules5e.js') : root.SQ_RULES5E;
  const G = isNode ? require('./griglia5e.js') : root.SQ_GRIGLIA5E;
  const CO = isNode ? require('./condizioni5e.js') : root.SQ_CONDIZIONI5E;

  const CD_OGGETTO = 13;
  // colpito: chi non resiste. «di»: il capo che lì dentro ha il suo punto debole
  const OGGETTI = {
    argano: { nome: 'Argano', comando: 'Molla l\'argano', stat: 'DES', dadi: [2, 6, 0], tipo: 'contundente', condizione: 'prono', di: 'gruvar',
      breve: 'il carico cade sulla zona segnata', usa: 'molla l\'argano: il carico precipita', debole: 'Il carico prende Gruvar in pieno' },
    bilancia: { nome: 'Bilancia', comando: 'Rovescia la bilancia', stat: 'FOR', dadi: [1, 8, 0], tipo: 'contundente', condizione: 'trattenuto', di: 'dovren',
      breve: 'i pesi inchiodano la zona segnata', usa: 'rovescia la bilancia: i pesi piovono', debole: 'I pesi falsi sbilanciano Dovren' }
  };
  const lista = (s) => Object.values(s.creature);
  const eroi = (s) => lista(s).filter((c) => c.lato === 'pg' && !c.alleato && c.stato === 'attivo');
  const dentro = (celle, c) => celle.some((q) => q.x === c.x && q.y === c.y);
  // caselle libere attorno a un punto, lui compreso
  function zona(mappa, x, y, raggio = 1) {
    const out = [];
    for (let j = y - raggio; j <= y + raggio; j++) for (let i = x - raggio; i <= x + raggio; i++) if (G.libera(mappa, i, j)) out.push({ x: i, y: j });
    return out;
  }

  /* ---- Oggetti ---- */
  const prepara = (mappa) => (mappa.oggetti || []).filter((o) => OGGETTI[o.tipo]).map((o) => ({ id: o.id, tipo: o.tipo, celle: o.celle, zona: zona(mappa, o.mira.x, o.mira.y), usato: false }));
  const colpiti = (s, o) => lista(s).filter((c) => c.stato === 'attivo' && dentro(o.zona, c));
  const accanto = (c, o) => o.celle.some((q) => G.distanza(c, q) <= 1);
  // Mani di Officina: allo gnomo basta l'azione bonus
  const bonus = (s, c) => c.razza === 'gnomo' && s.turno.bonus;
  function motivoNo(s, c, o) {
    if (!o || o.usato) return 'oggetto_usato';
    if (!accanto(c, o)) return 'oggetto_lontano';
    return bonus(s, c) || s.turno.azione ? null : 'nessuna_azione';
  }
  function elenco(s, c) {
    return (s.oggetti || []).filter((o) => !o.usato).map((o) => {
      const motivo = motivoNo(s, c, o);
      return { id: o.id, nome: OGGETTI[o.tipo].comando, breve: OGGETTI[o.tipo].breve, bonus: bonus(s, c), vicino: accanto(c, o), ok: !motivo, motivo, bersagli: colpiti(s, o) };
    });
  }
  function usa(s, c, mossa, eventi, rng, H) {
    const o = (s.oggetti || []).find((x) => x.id === mossa.id);
    const no = c.lato !== 'pg' ? 'mossa_sconosciuta' : motivoNo(s, c, o);
    if (no) return H.ko(no);
    if (bonus(s, c)) s.turno.bonus = false;
    else { s.turno.azione = false; s.turno.attacchiRimasti = 0; }
    o.usato = true;
    const T = OGGETTI[o.tipo];
    const presi = colpiti(s, o);
    H.emetti(s, eventi, { tipo: 'oggetto', id: c.id, oggetto: o.id, parola: T.nome.toLowerCase(), testo: `${c.nome} ${T.usa}${presi.length ? '' : ', ma sotto non c\'è nessuno'}.` });
    const base = R5.tiraDadi(T.dadi, { rng }).tot;
    for (const t of presi) {
      if (t.stato !== 'attivo') continue;
      const debole = t.tipoMostro === T.di;
      const ts = debole ? { ok: false, tot: 0 } : CO.tiroSalvezza(t, T.stat, CD_OGGETTO, { rng, contro: T.condizione });
      const q = debole ? base * 2 : ts.ok ? Math.floor(base / 2) : base;
      if (!ts.ok) {
        CO.aggiungi(t, T.condizione, T.condizione === 'prono' ? {} : { fonte: c.id, scade: { quando: 'fine', di: t.id } });
        interrompi(s, t, eventi, H);
      }
      H.infliggi(s, c, t, q, T.tipo, eventi, rng, debole ? `${T.debole}: ${q} danni` : `${t.nome} ${ts.ok ? 'si scansa in parte' : 'non si scansa'} (${ts.tot} contro ${CD_OGGETTO}): ${q} danni`);
      if (s.finito) break;
    }
    H.controllaFine(s, eventi);
    return H.ok(eventi);
  }

  /* ---- Colpi annunciati ----
     Un turno il capo prepara il colpo e la zona si accende, il turno dopo il colpo cade lì, chiunque ci sia. */
  const RAGGIO_VISTA = 6;
  const cd = (m) => 11 + Math.floor((m.cr || 0) / 2);
  // Dovren pesa la stanza: due piatti, metà sinistra e metà destra. Cade quello con più eroi; pari, o uno di scarto, non cade niente
  const piatto = (s, c) => (c.x < s.mappa.cols / 2 ? 0 : 1);
  function piattoCheCade(s, m) {
    const e = eroi(s);
    if (m.annuncio && Number.isInteger(m.annuncio.lato)) return m.annuncio.lato; // un eroe solo: vale dov'era quando è stato pesato
    const destra = e.filter((c) => piatto(s, c) === 1).length, sinistra = e.length - destra;
    return Math.abs(destra - sinistra) <= 1 ? null : destra > sinistra ? 1 : 0;
  }
  function celleAnnuncio(s, m) {
    if (!m.annuncio) return [];
    if (m.annuncio.tipo !== 'pesa') return m.annuncio.celle;
    const lato = piattoCheCade(s, m), out = [];
    if (lato !== null) for (let y = 0; y < s.mappa.rows; y++) for (let x = 0; x < s.mappa.cols; x++) if (G.libera(s.mappa, x, y) && piatto(s, { x }) === lato) out.push({ x, y });
    return out;
  }
  const annuncianti = (s) => lista(s).filter((m) => m.lato !== 'pg' && m.stato === 'attivo' && m.annuncio);
  function pericolo(s) {
    const viste = new Set(), out = [];
    for (const m of annuncianti(s)) for (const q of celleAnnuncio(s, m)) { const k = G.chiave(q.x, q.y); if (!viste.has(k)) { viste.add(k); out.push(q); } }
    return out;
  }
  function avviso(s) {
    const m = annuncianti(s)[0];
    if (!m) return '';
    if (m.annuncio.tipo === 'pesa') {
      if (Number.isInteger(m.annuncio.lato)) return `${m.nome} ti ha pesato: passa dall'altra metà della stanza prima del suo turno.`;
      return piattoCheCade(s, m) === null ? `${m.nome} pesa la stanza: siete in equilibrio. Restate divisi così.` : `${m.nome} pesa la stanza: dividetevi a metà tra sinistra e destra prima del suo turno.`;
    }
    return `${m.nome} prepara ${m.annuncio.nome}: uscite dalla zona rossa prima del suo turno.`;
  }

  // alla fine del suo turno il capo prepara il colpo: dove ci sono più eroi insieme
  function annuncia(s, m, eventi, H) {
    if (m.lato === 'pg' || m.annuncio || CO.incapacitato(m)) return H.ko('non_carica');
    const bersagli = eroi(s).filter((c) => !CO.ha(c, 'invisibile'));
    if (!bersagli.length) return H.ko('nessun_bersaglio');
    const rc = m.ricarica;
    if (rc) {
      const raggio = rc.raggio || 3;
      if (!rc.pronta || !bersagli.some((c) => G.distanza(c, m) <= raggio + 1)) return H.ko('non_carica');
      m.annuncio = { tipo: 'ricarica', nome: rc.nome, celle: zona(s.mappa, m.x, m.y, raggio) };
    } else {
      if (m.ruolo !== 'capo') return H.ko('non_carica');
      if (m.riposaColpo) { m.riposaColpo = false; return H.ko('non_carica'); }
      if (m.tratto === 'pesa') {
        m.annuncio = { tipo: 'pesa', nome: 'il peso', ...(eroi(s).length === 1 ? { lato: piatto(s, bersagli[0]) } : {}) };
      } else {
        const vicini = bersagli.filter((c) => G.distanza(c, m) <= RAGGIO_VISTA);
        if (!vicini.length) return H.ko('nessun_bersaglio');
        const quanti = (c) => vicini.filter((o) => G.distanza(o, c) <= 1).length, merito = (c) => (s.merito || {})[c.id] || 0;
        const t = vicini.slice().sort((a, b) => quanti(b) - quanti(a) || merito(b) - merito(a) || (a.id < b.id ? -1 : 1))[0];
        m.annuncio = { tipo: 'zona', nome: m.tratto === 'gru' ? 'la catena' : 'un colpo pesante', celle: zona(s.mappa, t.x, t.y) };
      }
    }
    H.emetti(s, eventi, { tipo: 'tratto', id: m.id, parola: 'si prepara', testo: avviso(s) });
    return H.ok(eventi);
  }
  function interrompi(s, m, eventi, H) {
    if (!m.annuncio) return;
    m.annuncio = null;
    H.emetti(s, eventi, { tipo: 'tratto', id: m.id, parola: 'interrotto', testo: `${m.nome} perde la presa: il colpo che preparava non arriverà.` });
  }
  // all'inizio del suo turno il colpo cade. Poi il capo gioca normalmente (i boss finali no: l'attacco speciale costa l'azione)
  function scarica(s, m, eventi, rng, H) {
    const a = m.annuncio;
    if (m.lato === 'pg' || !a) return H.ko('non_carica');
    const celle = celleAnnuncio(s, m);
    if (a.tipo === 'ricarica') { const r = H.usaRicarica(s, m, eventi, rng, celle); m.annuncio = null; return r; }
    const pesa = a.tipo === 'pesa';
    m.annuncio = null;
    m.riposaColpo = true;
    const presi = lista(s).filter((c) => c.lato === 'pg' && c.stato === 'attivo' && dentro(celle, c));
    if (!presi.length) {
      if (pesa) CO.aggiungi(m, 'sbilanciato', { fonte: m.id, scade: { quando: 'inizio', di: m.id } });
      H.emetti(s, eventi, { tipo: 'tratto', id: m.id, parola: pesa ? 'sbilanciato' : 'a vuoto',
        testo: pesa ? `I piatti restano pari e ${m.nome} barcolla: fino al suo prossimo turno lo attaccate con vantaggio.` : `Il colpo di ${m.nome} cade sulla pietra vuota.` });
      return H.ok(eventi);
    }
    const att = (m.attacchi || [])[0], [n, f, b] = att.danno, danno = Math.max(1, Math.round(R5.tiraDadi([n * 2, f, Math.round((b || 0) * 1.5)], { rng }).tot * (m.forzaColpo || 1))), stat = pesa ? 'FOR' : 'DES';
    H.emetti(s, eventi, { tipo: 'tratto', id: m.id, parola: pesa ? 'il piatto cade' : 'colpo pesante', testo: pesa ? `Il piatto più pesante di ${m.nome} cade.` : `${m.nome} scarica il colpo che preparava.` });
    for (const t of presi) {
      const ts = CO.tiroSalvezza(t, stat, cd(m), { rng });
      const q = ts.ok ? Math.floor(danno / 2) : danno;
      H.infliggi(s, m, t, q, att.tipoDanno, eventi, rng, `${t.nome} ${ts.ok ? 'si ripara in parte' : 'è preso in pieno'} (${ts.tot} contro ${cd(m)}): ${q} danni`);
      if (s.finito) break;
    }
    H.controllaFine(s, eventi);
    return H.ok(eventi);
  }
  // Gruvar sotto metà Vita: l'argano finisce in mano sua
  function strappa(s, m, eventi, H) {
    m.trattoUsato = true;
    const o = (s.oggetti || []).find((x) => x.tipo === 'argano' && !x.usato);
    if (o) o.usato = true;
    for (const a of m.attacchi) if (a.tipo === 'mischia') a.portata = 2;
    H.emetti(s, eventi, { tipo: 'tratto', id: m.id, parola: 'strappa', testo: `${m.nome} ${o ? 'strappa l\'argano dal muro' : 'scioglie tutta la catena'}: da ora colpisce anche a due caselle.` });
  }

  const SQ_STANZA5E = { OGGETTI, CD_OGGETTO, zona, prepara, elenco, usa, colpiti, annuncia, scarica, interrompi, strappa, pericolo, avviso, piattoCheCade, piatto };
  if (isNode) module.exports = SQ_STANZA5E;
  else root.SQ_STANZA5E = SQ_STANZA5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
