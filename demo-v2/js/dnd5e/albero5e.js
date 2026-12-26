/* Baratro D&D 5e — L'albero dei potenziamenti: un solo posto per crescere.
   Punti (dai livelli): caratteristiche e nodi della classe o della strada. Lumite (dagli scontri): armi, armature e magie, da +1 a +3, e la tempra.
   Sta sulla scheda: pg.nodi [id], pg.potenz {id: 1-3}, pg.tempre {arma: id}. I nodi delle altre classi si aggiungono in NODI e basta.
   Un nodo fa una di tre cose, tutte con mattoni che lo scontro conosce già:
     fx     effetto sempre attivo (armi-speciali5e.js)
     potere un pulsante nuovo (stessa forma dei poteri di strade5e.js)
     mod    migliora un potere che hai: {potere, usi, dadi, raggio, cond, piu:[passi in più]} */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const D5 = isNode ? require('./data5e.js') : root.SQ_DND5E;
  const R5 = isNode ? require('./rules5e.js') : root.SQ_RULES5E;
  const STR = isNode ? require('./strade5e.js') : root.SQ_STRADE5E;

  const dado = (f, se, per) => ({ fa: 'dado', f, se, per: per || 'arma' });

  /* rami: titolo e nodi dall'alto in basso; ogni nodo chiede quello sopra. liv = livelli nella classe, c = punti.
     strade: tre nodi per strada, che si aprono solo a chi l'ha presa. */
  const NODI = {
    guerriero: {
      rami: [
        { nome: 'Fiato', nodi: [
          { id: 'fiato_lungo', n: 'Fiato lungo', liv: 2, c: 1, ico: 'cuore', t: 'Recupera fiato ti ridà anche Vita pari al tuo livello.', mod: { potere: 'recupera_fiato', piu: [{ f: 'cura', chi: 'me', n: 0, x: 1 }] } },
          { id: 'testa_alta', n: 'Testa alta', liv: 5, c: 1, ico: 'testa', t: 'Recupera fiato ti toglie anche paura e veleno.', mod: { potere: 'recupera_fiato', piu: [{ f: 'togli', cond: ['spaventato', 'avvelenato'] }] } },
          { id: 'fiato_per_tutti', n: 'Fiato per tutti', liv: 9, c: 2, ico: 'gruppo', t: 'Quando recuperi fiato, tu e i compagni entro 2 caselle prendete Vita temporanea pari a 4 + il tuo livello.', mod: { potere: 'recupera_fiato', piu: [{ f: 'scorza', chi: 2, x: 1 }] } }] },
        { nome: 'Impeto', nodi: [
          { id: 'slancio', n: 'Slancio', liv: 2, c: 1, ico: 'passo', t: 'Con Azione impetuosa ti muovi anche di 3 caselle in più, e chi lasci non può colpirti.', mod: { potere: 'impeto', piu: [{ f: 'passi', n: 3 }] } },
          { id: 'primo_colpo', n: 'Primo colpo', liv: 6, c: 2, ico: 'lama', t: 'Il primo colpo a segno di ogni tuo turno fa danni in più.', cresce: 4, fx: [dado(4, 'primo')] },
          { id: 'non_e_finita', n: 'Non è finita', liv: 10, c: 3, ico: 'doppio', t: 'Azione impetuosa si usa due volte a scontro.', mod: { potere: 'impeto', usi: 1 } }] },
        { nome: 'Manovre', nodi: [
          { id: 'spazzata', n: 'Spazzata', liv: 1, c: 1, ico: 'giro', t: 'Pulsante nuovo: con un\'azione ferisci tutti i nemici accanto a te.',
            potere: { nome: 'Spazzata', breve: 'ferisce tutti i vicini', desc: 'Azione: ogni nemico accanto a te subisce 2 dadi da 8, metà se resiste con la Destrezza.', costo: 'azione', fai: [{ f: 'scoppio', r: 1, su: 'me', ts: 'DES', dadi: [2, 8], tipo: 'tagliente' }] } },
          { id: 'falciata', n: 'Falciata', liv: 4, c: 1, ico: 'terra', t: 'La Spazzata fa un dado da 8 in più e getta a terra chi non resiste.', mod: { potere: 'nodo_spazzata', dadi: 1, cond: 'prono' } },
          { id: 'da_capo', n: 'Da capo', liv: 8, c: 2, ico: 'clessidra', t: 'La Spazzata si usa due volte a scontro.', mod: { potere: 'nodo_spazzata', usi: 1 } }] },
        { nome: 'Guardia', nodi: [
          { id: 'occhi_aperti', n: 'Occhi aperti', liv: 1, c: 1, ico: 'occhio', t: 'All\'inizio dello scontro agisci quasi sempre tra i primi (+4 all\'iniziativa).', fx: [{ fa: 'iniziativa', n: 4 }] },
          { id: 'guardia_alta', n: 'Guardia alta', liv: 5, c: 2, ico: 'scudo', t: '+1 alla tua Classe Armatura.', fx: [{ fa: 'ca', n: 1 }] },
          { id: 'ultimo_in_piedi', n: 'Ultimo in piedi', liv: 9, c: 3, ico: 'corona', t: 'La prima volta che cadresti in ogni scontro resti in piedi con 1 di Vita.', fx: [{ fa: 'regge' }] }] }],
      strade: {
        muraglia: [
          { id: 'spalla_a_spalla', n: 'Spalla a spalla', liv: 4, c: 1, ico: 'gruppo', t: '+1 alla tua Classe Armatura quando hai un compagno accanto.', fx: [{ fa: 'spalla', n: 1 }] },
          { id: 'muro_largo', n: 'Muro largo', liv: 7, c: 1, ico: 'scudo', t: 'Dietro di me arriva a 5 caselle e si usa due volte a scontro.', mod: { potere: 'str_muraglia', usi: 1, raggio: 3 } },
          { id: 'pietra_viva', n: 'Pietra viva', liv: 10, c: 2, ico: 'cuore', t: 'All\'inizio del tuo turno, se sei sotto metà Vita, ne recuperi un po\'.', fx: [{ fa: 'ricresce', n: 1 }] }],
        boia: [
          { id: 'odore_di_sangue', n: 'Odore di sangue', liv: 4, c: 1, ico: 'goccia', t: 'Quando abbatti un nemico prendi Vita temporanea pari a 2 + il tuo livello.', fx: [{ fa: 'scorza' }] },
          { id: 'nessun_appello', n: 'Nessun appello', liv: 7, c: 1, ico: 'lama', t: 'Sentenza si usa due volte a scontro.', mod: { potere: 'str_boia', usi: 1 } },
          { id: 'il_prossimo', n: 'Il prossimo', liv: 10, c: 2, ico: 'doppio', t: 'Una volta a scontro, quando abbatti un nemico nel tuo turno puoi agire ancora.', fx: [{ fa: 'ancora' }] }] }
    },
    mago: {
      rami: [
        { nome: 'Cariche', nodi: [
          { id: 'seconda_lettura', n: 'Seconda lettura', liv: 2, c: 1, ico: 'doppio', t: 'Recupero arcano si usa due volte a scontro.', mod: { potere: 'recupero_arcano', usi: 1 } },
          { id: 'pagina_gratis', n: 'Pagina gratis', liv: 5, c: 2, ico: 'libro', t: 'La prima magia con una carica che lanci in ogni scontro non la consuma.', fx: [{ fa: 'gratis' }] },
          { id: 'mente_salda', n: 'Mente salda', liv: 9, c: 2, ico: 'scudo', t: 'Quando usi Recupero arcano prendi anche Vita temporanea pari a 4 + il tuo livello.', mod: { potere: 'recupero_arcano', piu: [{ f: 'scorza', chi: 'me', x: 1 }] } }] },
        { nome: 'Parola', nodi: [
          { id: 'voce_ferma', n: 'Voce ferma', liv: 1, c: 1, ico: 'fuoco', t: 'Le tue magie fanno 1 danno in più, che cresce ai livelli 5 e 11.', fx: [{ fa: 'danno', n: 1, per: 'magia' }] },
          { id: 'parola_esatta', n: 'Parola esatta', liv: 5, c: 2, ico: 'mira', t: 'Le tue magie colpiscono meglio e resisterti è più difficile: +1 a entrambi.', fx: [{ fa: 'magia_cd', n: 1 }, { fa: 'magia_colpire', n: 1 }] },
          { id: 'prima_parola', n: 'Prima parola', liv: 9, c: 3, ico: 'stella', t: 'La prima magia che ferisce in ogni tuo turno fa danni in più.', cresce: 6, fx: [dado(6, 'primo', 'magia')] }] },
        { nome: 'Spinta', nodi: [
          { id: 'respinta', n: 'Respinta', liv: 1, c: 1, ico: 'giro', t: 'Pulsante nuovo: se ti stanno addosso li ferisci tutti e li butti a terra.',
            potere: { nome: 'Respinta', breve: 'butta a terra i vicini', desc: 'Azione bonus: ogni nemico accanto a te subisce 1 dado da 8 e cade a terra; se resiste con la Forza subisce metà e resta in piedi.', costo: 'bonus', fai: [{ f: 'scoppio', r: 1, su: 'me', ts: 'FOR', dadi: [1, 8], tipo: 'forza', cond: 'prono' }] } },
          { id: 'largo', n: 'Fate largo', liv: 4, c: 1, ico: 'passo', t: 'Con Respinta ti muovi anche di 3 caselle in più, e chi lasci non può colpirti.', mod: { potere: 'nodo_respinta', piu: [{ f: 'passi', n: 3 }] } },
          { id: 'ancora_largo', n: 'Ancora largo', liv: 8, c: 2, ico: 'clessidra', t: 'Respinta si usa due volte a scontro.', mod: { potere: 'nodo_respinta', usi: 1 } }] },
        { nome: 'Mente', nodi: [
          { id: 'gia_letto', n: 'Già letto', liv: 1, c: 1, ico: 'occhio', t: 'All\'inizio dello scontro agisci quasi sempre tra i primi (+4 all\'iniziativa).', fx: [{ fa: 'iniziativa', n: 4 }] },
          { id: 'mente_chiusa', n: 'Mente chiusa', liv: 5, c: 1, ico: 'testa', t: 'Perdi un terzo di Sanità in meno.', fx: [{ fa: 'sanita' }] },
          { id: 'nota_a_margine', n: 'Nota a margine', liv: 9, c: 3, ico: 'corona', t: 'La prima volta che cadresti in ogni scontro resti in piedi con 1 di Vita.', fx: [{ fa: 'regge' }] }] }],
      strade: {
        scriba_scudi: [
          { id: 'inchiostro_vivo', n: 'Inchiostro vivo', liv: 4, c: 1, ico: 'cuore', t: 'All\'inizio del tuo turno, se sei sotto metà Vita, ne recuperi un po\'.', fx: [{ fa: 'ricresce', n: 1 }] },
          { id: 'altra_pagina', n: 'Altra pagina', liv: 7, c: 1, ico: 'libro', t: 'Pagina bianca si usa due volte a scontro.', mod: { potere: 'str_scriba_scudi', usi: 1 } },
          { id: 'scudo_di_carta', n: 'Scudo di carta', liv: 10, c: 2, ico: 'gruppo', t: 'I compagni accanto a te hanno +1 alla Classe Armatura.', fx: [{ fa: 'guardia', n: 1 }] }],
        scriba_roghi: [
          { id: 'brucia_ancora', n: 'Brucia ancora', liv: 4, c: 1, ico: 'fuoco', t: 'Quando abbatti un nemico prendi Vita temporanea pari a 2 + il tuo livello.', fx: [{ fa: 'scorza' }] },
          { id: 'rogo_largo', n: 'Rogo largo', liv: 7, c: 1, ico: 'giro', t: 'Pagina che brucia fa un dado da 8 in più e brucia anche una casella più in là, tutt\'intorno.', mod: { potere: 'str_scriba_roghi', dadi: 1, raggio: 1 } },
          { id: 'due_roghi', n: 'Due roghi', liv: 10, c: 2, ico: 'doppio', t: 'Pagina che brucia si usa due volte a scontro.', mod: { potere: 'str_scriba_roghi', usi: 1 } }] }
    }
  };

  // elenco piatto: ogni nodo sa classe, ramo, strada e chi gli sta sopra
  const TUTTI = {};
  for (const [classe, a] of Object.entries(NODI)) {
    const metti = (lista, dove) => lista.forEach((x, i) => { TUTTI[x.id] = Object.assign(x, { classe, dopo: i ? lista[i - 1].id : null, ...dove }); });
    a.rami.forEach((r) => metti(r.nodi, { ramo: r.nome }));
    for (const [strada, l] of Object.entries(a.strade)) metti(l, { strada });
  }
  const ha = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
  const def = (id) => (ha(TUTTI, id) ? TUTTI[id] : null);
  const presi = (p) => ((p && p.nodi) || []).filter(def);
  const costo = (p) => presi(p).reduce((t, id) => t + TUTTI[id].c, 0);

  /* ---- Prendere un nodo ---- */
  // '' se si può prendere, altrimenti che cosa manca (testo per il giocatore). I punti li conta rules.js.
  function manca(p, id) {
    const x = def(id);
    if (!x || !R5.livClasse(p, x.classe)) return 'Non è della tua classe';
    if (presi(p).includes(id)) return 'Ce l\'hai già';
    const s = STR.di(p);
    if (x.strada && (!s || s.id !== x.strada)) return `Serve la strada ${STR.def(x.strada).nome}`;
    if (x.dopo && !presi(p).includes(x.dopo)) return `Prima serve ${TUTTI[x.dopo].n}`;
    if (R5.forza(p, x.classe) < x.liv) return `Serve il livello ${x.liv}`;
    return '';
  }
  // solo nodi che gli spettano, nell'ordine in cui si prendono, entro i punti dati: per schede che arrivano da fuori e per chi cambia strada
  function pulisci(p, punti = Infinity) {
    const tieni = { ...p, nodi: [] };
    let resto = punti;
    for (const id of [...new Set((p && p.nodi) || [])]) if (def(id) && !manca(tieni, id) && TUTTI[id].c <= resto) { tieni.nodi.push(id); resto -= TUTTI[id].c; }
    return tieni.nodi;
  }

  /* ---- Fucina: armi, armature e magie ---- */
  const MAX = 3, COSTI = [70, 120, 170], LIVELLI = [1, 4, 8];
  const TEMPRA = { liv: 5, da: 2, costo: 300 };
  const TEMPRE = {
    brace: { n: 'Brace', ico: 'fuoco', t: 'I colpi sono di fuoco, e il primo di ogni tuo turno fa danni in più.', cresce: 4, fx: [dado(4, 'primo')], tipo: 'fuoco' },
    sete: { n: 'Sete', ico: 'goccia', t: 'Una volta per turno, quando ferisci un nemico recuperi un po\' di Vita.', fx: [{ fa: 'cura_colpo', chi: 'me' }] },
    filo: { n: 'Filo', ico: 'lama', t: 'Fai un colpo critico con un numero in meno sul dado.', fx: [{ fa: 'critico' }] },
    fiele: { n: 'Fiele', ico: 'veleno', t: 'La prima volta che ferisci un nemico lo avveleni: nel suo turno attacca con svantaggio.', fx: [{ fa: 'avvelena' }] }
  };
  // cosa ferma il prossimo grado, o ''. sconto: livello della fucina costruita ad Aldrenn (0-3), che apre anche i gradi
  function fermo(p, grado, fucina) {
    if (grado >= MAX) return `Già al massimo (+${MAX})`;
    if ((p.livello || 1) < LIVELLI[grado] && (fucina || 0) <= grado) return `Serve il livello ${LIVELLI[grado]}`;
    return '';
  }
  const prezzo = (grado, fucina) => Math.round((COSTI[grado] || 0) * (1 - 0.1 * (fucina || 0)));
  const magiaForte = (sp) => Boolean(sp && (sp.danno || sp.cura || sp.pfTemp));
  // le magie che ha senso potenziare: quelle con un numero
  const magie = (p) => ((p && p.incantesimi) || []).map((id) => D5.INCANTESIMI[id]).filter(magiaForte);
  const grado = (p, id) => (p && p.potenz && p.potenz[id]) || 0;
  // quanto aggiunge ogni grado a danni, cure e Vita temporanea di una magia
  const perGrado = (sp) => (sp.livello ? 1 + Math.ceil(sp.livello / 2) : 1);
  const forzaMagia = (c, sp) => grado(c, sp.id) * perGrado(sp);

  const tempraDi = (p, arma) => { const t = p && p.tempre && p.tempre[arma]; return ha(TEMPRE, t) && grado(p, arma) >= TEMPRA.da ? t : null; };
  const tipoTempra = (p, arma) => { const t = tempraDi(p, arma); return (t && TEMPRE[t].tipo) || null; };
  function pulisciTempre(t) {
    const o = {};
    if (t && typeof t === 'object') for (const k of Object.keys(t).slice(0, 12)) if (ha(TEMPRE, t[k])) o[k] = t[k];
    return o;
  }

  /* ---- Effetti nello scontro ---- */
  const VOCI = {};
  for (const x of Object.values(TUTTI)) if (x.fx) VOCI[`nodo:${x.id}`] = { n: x.n, posto: 'nodo', per: {}, fx: x.fx, aff: [], t: x.t };
  function voce(id) {
    if (ha(VOCI, id)) return VOCI[id];
    const m = /^tempra:([^:]+):(\w+)$/.exec(id || '');
    if (m && ha(TEMPRE, m[2])) return { n: TEMPRE[m[2]].n, posto: 'tempra', arma: m[1], per: {}, fx: TEMPRE[m[2]].fx, aff: [], t: TEMPRE[m[2]].t };
    return STR.voce(id);
  }
  // tutto quello che è sempre attivo: strada, nodi e tempre delle armi che porta
  function effetti(p) {
    const armi = [...((p && p.armi) || []), ...(p && p.speciali && !Array.isArray(p.speciali) && p.speciali.arma ? [p.speciali.arma] : [])];
    return STR.effetti(p)
      .concat(presi(p).filter((id) => TUTTI[id].fx).map((id) => `nodo:${id}`))
      .concat(armi.filter((a) => tempraDi(p, a)).map((a) => `tempra:${a}:${tempraDi(p, a)}`));
  }

  // i poteri che ha già (p.id…) più quelli dei nodi, con i miglioramenti addosso
  function poteri(c, base) {
    const miei = presi(c).map((id) => TUTTI[id]);
    if (!miei.length) return base;
    const tutti = base.concat(miei.filter((x) => x.potere).map((x) => ({ id: `nodo_${x.id}`, lv: x.liv, usi: () => 1, strada: 'nodo', ...x.potere })));
    return tutti.map((p) => {
      const mod = miei.filter((x) => x.mod && x.mod.potere === p.id);
      if (!mod.length) return p;
      const q = { ...p, fai: (p.fai || []).map((f) => ({ ...f })), piu: [] };
      for (const { mod: m, t } of mod) {
        if (m.usi && q.usi) { const u = q.usi; q.usi = (l) => u(l) + m.usi; }
        for (const f of q.fai) {
          if (m.dadi && f.dadi) f.dadi = [f.dadi[0] + m.dadi, f.dadi[1]];
          if (m.raggio) { if (Number.isFinite(f.r)) f.r += m.raggio; if (Number.isFinite(f.chi)) f.chi += m.raggio; }
          if (m.cond && f.f === 'scoppio') f.cond = m.cond;
        }
        if (m.piu) q.piu.push(...m.piu);
        q.desc = `${q.desc} ${t}`;
      }
      if (!p.fai) delete q.fai;
      return q;
    });
  }
  const passivi = (p) => presi(p).map((id) => TUTTI[id]).filter((x) => !x.potere).map((x) => ({ lv: x.liv, nome: x.n, desc: x.t }));

  const SQ_ALBERO5E = { NODI, TUTTI, def, presi, costo, manca, pulisci, MAX, COSTI, LIVELLI, TEMPRA, TEMPRE, fermo, prezzo, magie, magiaForte, grado, perGrado, forzaMagia,
    tempraDi, tipoTempra, pulisciTempre, voce, effetti, poteri, passivi };
  if (isNode) module.exports = SQ_ALBERO5E;
  else root.SQ_ALBERO5E = SQ_ALBERO5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
