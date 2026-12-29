/* Baratro D&D 5e — Scontro tattico a turni su griglia (SRD 5.2): iniziativa, movimento, azioni, attacchi di opportunità */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const D5 = isNode ? require('./data5e.js') : root.SQ_DND5E;
  const R5 = isNode ? require('./rules5e.js') : root.SQ_RULES5E;
  const G = isNode ? require('./griglia5e.js') : root.SQ_GRIGLIA5E;
  const DN = isNode ? require('./danno5e.js') : root.SQ_DANNO5E;
  const CR = isNode ? require('./creatura5e.js') : root.SQ_CREATURA5E;
  const CO = isNode ? require('./condizioni5e.js') : root.SQ_CONDIZIONI5E;
  const EC = isNode ? require('./ecomante5e.js') : root.SQ_ECOMANTE5E;
  const MG = isNode ? require('./magia5e.js') : root.SQ_MAGIA5E;
  const PV = isNode ? require('./privilegi5e.js') : root.SQ_PRIVILEGI5E;
  const DO = isNode ? require('./doni5e.js') : root.SQ_DONI5E;
  const FE = isNode ? require('./ferite5e.js') : root.SQ_FERITE5E;
  const RP = isNode ? require('./reperti5e.js') : root.SQ_REPERTI5E;
  const SP = isNode ? require('./armi-speciali5e.js') : root.SQ_SPECIALI5E;

  const SG = isNode ? require('./segni5e.js') : root.SQ_SEGNI5E;
  const RZ = isNode ? require('./razze5e.js') : root.SQ_RAZZE5E;
  const BE = isNode ? require('../bestiario5e.js') : root.SQ_BESTIARIO5E;
  const SR = isNode ? require('./strati5e.js') : root.SQ_STRATI5E;
  const ST = isNode ? require('./stanza5e.js') : root.SQ_STANZA5E;
  const MC = isNode ? require('./mosse-capi5e.js') : root.SQ_MOSSE5E;
  const OB = isNode ? require('./obiettivi5e.js') : root.SQ_OBIETTIVI5E;
  const GU = isNode ? require('./guardia5e.js') : root.SQ_GUARDIA5E;
  const RO = isNode ? require('./roba5e.js') : root.SQ_ROBA5E;
  const ES = isNode ? require('./esplora5e.js') : root.SQ_ESPLORA5E;

  const lista = (s) => Object.values(s.creature);
  const ok = (eventi = []) => ({ ok: true, eventi });
  const ko = (errore) => ({ ok: false, errore, eventi: [] });

  function nuovoTurno(c) {
    // la velocità 0 (afferrato, ecc.) si controlla al momento di muoversi: chi si libera può ancora usare il suo movimento
    return { movimento: c.vel, movimentoTot: c.vel, azione: true, bonus: true, attacchiRimasti: 0, disimpegno: false, leggeraUsata: null };
  }



  /* luoghi a stanze: ogni eroe ha due azioni. Muoversi è un'azione e dà i suoi passi (t.corsa), che si comprano da soli camminando e si possono
     interrompere per fare altro. t.azione resta «ha ancora un'azione»: tutto il motore la spende come sempre, il conto lo tiene eseguiAzione */
  const AZIONI = 2;
  function dueAzioni(t) {
    Object.assign(t, { azioni: AZIONI, azione: true, corsa: t.movimento, movimento: 0, movimentoTot: t.movimento });
    return t;
  }
  // un turno salvato quando c'erano ancora azione e gesto
  const allinea = (s) => {
    const t = s.turno, c = s.esplora && t && t.azioni == null && 'gesto' in t && s.creature[s.ordine[s.idx]];
    if (!c || c.lato !== 'pg' || c.alleato) return;
    Object.assign(t, { azioni: (t.azione ? 1 : 0) + (t.gesto ? 1 : 0), corsa: c.vel, movimentoTot: c.vel });
    t.azione = t.azioni > 0;
    delete t.gesto;
  };
  // passi che mancano: si prendono spendendo un'azione alla volta. Falso, e niente speso, se non bastano
  function conPassi(t, n) {
    if (t.azioni && t.movimento + t.azioni * t.corsa >= n) while (t.movimento < n) { t.azioni -= 1; t.movimento += t.corsa; t.azione = t.azioni > 0; }
    return t.movimento >= n;
  }
  const passiInTutto = (t) => t.movimento + (t.azioni ? t.azioni * t.corsa : 0);

  const perIniziativa = (a, b) => (b.iniziativa - a.iniziativa) || (b.modDes - a.modDes) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

  function creaScontro({ mappa, creature, rng = Math.random }) {
    const s = {
      mappa,
      creature: {},
      ordine: [],
      idx: 0,
      round: 1,
      turno: null,
      log: [],
      finito: false,
      esito: null
    };
    if ((mappa.oggetti || []).length) s.oggetti = ST.prepara(mappa);
    const adunata = RP.adunata(creature); // Corno di Mirak
    for (const c of creature) {
      const des = R5.mod((c.stats && c.stats.DES) || 10);
      c.iniziativa = R5.tiraD20({ bonus: des + (c.lato === 'pg' ? adunata : 0) + SP.iniziativa(c) + RP.iniziativa(c) + RZ.iniziativa(c) + (c.sveglio || 0), fortunato: RZ.fortunato(c), rng }).tot;
      c.modDes = des;
      s.creature[c.id] = c;
    }
    s.ordine = creature.slice().sort(perIniziativa).map((c) => c.id);
    const primo = s.creature[s.ordine[0]];
    primo.reazione = true;
    primo.schivata = false;
    s.turno = nuovoTurno(primo);
    return s;
  }

  function attivo(s) {
    return s.creature[s.ordine[s.idx]];
  }

  /* ---- Eroi vicini giocano insieme (s.insieme, tavoli da cinque in su) ----
     Gli eroi di fila nell'ordine agiscono nello stesso momento. Il motore ne muove sempre uno alla volta:
     quando un altro eroe del gruppo fa una mossa passa lui davanti, e il turno a metà di chi c'era resta in s.sospesi. */
  const eroe = (c) => c && c.lato === 'pg' && !c.alleato;
  function fineBlocco(s) {
    let j = s.idx;
    while (j + 1 < s.ordine.length && eroe(s.creature[s.ordine[j + 1]])) j += 1;
    return j;
  }
  /* L'ordine del giro che comincia, secondo la regola del tavolo (s.ordineTurni):
     'caso' = gli eroi si scambiano i posti a sorte e giocano uno alla volta, i mostri restano al loro posto; 'insieme' = eroi vicini nello stesso momento.
     Dove nessuno vi cerca non si fa la fila: lì sempre insieme. */
  function giroNuovo(s, rng) {
    s.insieme = s.ordineTurni === 'insieme' || ES.calmo(s);
    if (s.insieme) { s.ordine.sort((a, b) => perIniziativa(s.creature[a], s.creature[b])); return; }
    const posti = s.ordine.map((id, i) => i).filter((i) => eroe(s.creature[s.ordine[i]])), chi = posti.map((i) => s.ordine[i]);
    for (let i = chi.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [chi[i], chi[j]] = [chi[j], chi[i]]; }
    posti.forEach((p, i) => { s.ordine[p] = chi[i]; });
  }
  // il primo giro: chi apre lo scontro è appena cambiato, il suo turno si prepara da capo
  function primoGiro(s, rng = Math.random) {
    const prima = s.ordine[0];
    giroNuovo(s, rng);
    if (s.ordine[0] === prima) return;
    const c = attivo(s);
    c.reazione = true;
    c.schivata = false;
    s.turno = nuovoTurno(c);
    if (s.esplora && eroe(c)) dueAzioni(s.turno);
  }
  // chi può agire adesso, il primo è l'attivo
  function blocco(s) {
    const c = attivo(s);
    if (s.finito || !eroe(c)) return [];
    if (!s.insieme) return [c.id];
    return s.ordine.slice(s.idx, fineBlocco(s) + 1)
      .filter((id) => id === c.id || (s.creature[id].stato === 'attivo' && !CO.incapacitato(s.creature[id])));
  }
  function ordineCon(s, id) {
    const o = s.ordine.filter((x) => x !== id);
    o.splice(s.idx, 0, id);
    return o;
  }
  // il turno appena cominciato di una creatura. Velocità: movimento doppio e un attacco in più con l'azione
  function turnoDi(c) {
    const t = nuovoTurno(c);
    if (CO.ha(c, 'slancio')) DO.piuPassi(t); // un compagno gli ha dato il passo (doni5e.js)
    const meno = Math.min(Math.max(0, t.movimento - (FE.passi(c) ? 2 : 0)), SP.passiInMeno(c) + FE.passi(c)); // le ferite non inchiodano: due passi restano sempre
    if (meno) { t.movimento -= meno; t.movimentoTot -= meno; }
    return CO.ha(c, 'velocizzato') ? { ...t, movimento: t.movimento * 2, movimentoTot: t.movimento * 2, attaccoVeloce: true } : t;
  }
  // lo scontro come lo vede un eroe del gruppo prima della sua prima mossa: solo da guardare, non cambia niente
  function conAttivo(s, id) {
    if (attivo(s).id === id || !blocco(s).includes(id)) return s;
    const nuovo = () => { const t = turnoDi(s.creature[id]); return s.esplora ? dueAzioni(t) : t; };
    return { ...s, ordine: ordineCon(s, id), turno: (s.sospesi && s.sospesi[id]) || nuovo() };
  }
  function passaA(s, id, opts = {}) {
    if (attivo(s).id === id) return ok();
    if (!blocco(s).includes(id)) return ko('non_tocca_a_te');
    const eventi = [];
    if (!s.sospesi) s.sospesi = {};
    s.sospesi[attivo(s).id] = s.turno;
    s.ordine = ordineCon(s, id);
    entraInTurno(s, eventi, opts.rng || Math.random);
    return ok(eventi);
  }
  // riprende il turno lasciato a metà, oppure ne comincia uno nuovo
  function entraInTurno(s, eventi, rng) {
    const id = attivo(s).id;
    const t = s.sospesi && s.sospesi[id];
    if (!t) return avviaTurno(s, eventi, rng);
    delete s.sospesi[id];
    s.turno = t;
  }

  function emetti(s, eventi, ev) {
    eventi.push(ev);
    if (ev.testo) s.log.push(ev.testo);
    // merito per il bottino: danno inflitto ai nemici da ciascun personaggio
    if (ev.da && ev.inflitti > 0 && s.creature) {
      const da = s.creature[ev.da], a = s.creature[ev.a];
      if (da && a && da.lato === 'pg' && a.lato !== 'pg') {
        if (!s.merito) s.merito = {};
        s.merito[ev.da] = (s.merito[ev.da] || 0) + ev.inflitti;
      }
    }
  }

  // obiettivo raggiunto (obiettivi5e.js): testo della vittoria, o niente
  function vinciSe(s, eventi, testo) {
    if (!testo) return false;
    s.finito = true;
    s.esito = 'vittoria';
    emetti(s, eventi, { tipo: 'fine', esito: 'vittoria', obiettivo: true, testo });
    return true;
  }
  // sconfitta decisa dal luogo (esplora5e.js): si è fatto troppo tardi
  function perdiSe(s, eventi, testo) {
    s.finito = true;
    s.esito = 'sconfitta';
    emetti(s, eventi, { tipo: 'fine', esito: 'sconfitta', testo });
  }
  // danno che viene dal luogo e non da una creatura
  function ferisci(s, bers, quantita, tipo, eventi, rng, testo) {
    return infliggi(s, { id: null, nome: 'Il luogo', lato: 'luogo' }, bers, quantita, tipo, eventi, rng, testo);
  }
  // caselle attraversate, camminando o spinti: il fuoco del luogo e quello lasciato dalle magie
  function calpesta(s, c, via, eventi, rng) {
    ES.calpesta(s, c, via, eventi, rng, { emetti, ferisci });
    SG.calpesta(s, c, via, eventi, rng, { emetti, ferisci });
  }
  const conSegni = { emetti, infliggi, ferisci, calpesta, scatta: SG.scatta };
  function controllaFine(s, eventi) {
    if (s.finito) return true;
    const tutte = lista(s);
    const mostriVivi = tutte.some((c) => c.lato !== 'pg' && c.stato === 'attivo') || ES.ancora(s); // dietro le porte chiuse c'è ancora qualcuno
    const pgAttivi = tutte.some((c) => c.lato === 'pg' && !c.alleato && c.stato === 'attivo'); // un alleato da solo non salva la compagnia
    if (!mostriVivi || !pgAttivi) {
      s.finito = true;
      s.esito = !mostriVivi ? 'vittoria' : 'sconfitta';
      emetti(s, eventi, { tipo: 'fine', esito: s.esito, testo: s.esito === 'vittoria' ? 'Lo scontro è vinto.' : 'La compagnia è caduta.' });
    } else if (s.esplora) ES.caduto(s, eventi, { emetti });
    else vinciSe(s, eventi, OB.caduto(s, (testo) => emetti(s, eventi, { tipo: 'obiettivo', testo })));
    return s.finito;
  }

  // perché il colpo è andato a vuoto, per la grafica: Schivata scelta, tiro fermato da armatura o scudo, o mancato e basta
  const difesaDi = (bers, r) => bers.schivata ? 'schivata' : !r.fumble && r.tot >= 10 + (bers.modDes || 0) ? 'parata' : 'vuoto';
  // la soglia vera: il riparo, Velocità e Scudo alzano la Classe Armatura scritta sulla scheda
  function perche(bers, r) {
    if (r.fumble && r.tot >= r.ca) return `un 1 sul dado manca sempre.`;
    const piu = r.ca - bers.ca;
    return `fa ${r.tot}, serviva almeno ${r.ca} (${piu > 0 ? `Classe Armatura ${bers.ca}, più ${piu} per ripari e protezioni` : 'la sua Classe Armatura'}).`;
  }
  function colpisci(s, att, bers, attacco, eventi, rng, tipoEv) {
    let r = DN.tiraAttacco(att, bers, attacco, { creature: lista(s), mappa: s.mappa, rng });
    if (r.errore) return r;
    if (RP.ritira(att, r)) {
      emetti(s, eventi, { tipo: 'tratto', id: att.id, parola: 'si ritira', testo: `${att.nome} manca (${r.tot}), ma l'Abaco di Kyrmund conta di nuovo.` });
      r = DN.tiraAttacco(att, bers, attacco, { creature: lista(s), mappa: s.mappa, rng });
    }
    const arma = SP.ritira(att, r, attacco);
    if (arma) {
      emetti(s, eventi, { tipo: 'tratto', id: att.id, parola: 'si ritira', testo: `${att.nome} manca (${r.tot}), ma ha ${arma}: ritira.` });
      r = DN.tiraAttacco(att, bers, attacco, { creature: lista(s), mappa: s.mappa, rng });
    }
    if (!r.colpito && RZ.ispirazione(att)) {
      emetti(s, eventi, { tipo: 'tratto', id: att.id, parola: 'si ritira', testo: `${att.nome} manca (${r.tot}), ma stringe i denti e ritira.` });
      r = DN.tiraAttacco(att, bers, attacco, { creature: lista(s), mappa: s.mappa, rng });
    }
    PV.dopoAttacco(att, r, bers);
    RP.dopoTiro(att, bers);
    SP.dopoTiro(att, bers, attacco);
    if (reazioneScudo(s, bers, r, eventi)) r = { ...r, colpito: false, danni: 0, ca: r.ca + 5 };
    // l'Aiuto vale per un solo attacco di un alleato
    const aiuti = CO.trova(bers, 'aiuto').filter((x) => x.fonte !== att.id && x.dati && x.dati.lato === att.lato);
    if (aiuti.length) CO.togli(bers, 'aiuto', aiuti[0].fonte);
    // chi attacca da nascosto si rivela
    const coperto = CO.trova(att, 'invisibile').find((x) => x.fonte === 'nascondersi');
    if (coperto) {
      CO.togli(att, 'invisibile', 'nascondersi');
      emetti(s, eventi, { tipo: 'rivelato', id: att.id, testo: coperto.dati && coperto.dati.faccia ? `I nemici riconoscono ${att.nome}.` : `${att.nome} esce dall'ombra.` });
    }
    const mano = r.colpito && s.esplora ? RO.forza(s, att, attacco) : 0;
    if (mano) r = { ...r, danni: r.danni + mano };
    const base = {
      tipo: tipoEv, da: att.id, a: bers.id, attacco: attacco.id, dist: G.distanza(att, bers), tot: r.tot,
      tiro: { dado: 'd20', valore: r.tiro, dadi: r.dadi, mod: r.mod, totale: r.tot, contro: r.ca, vantaggio: r.vantaggio,
        esito: r.crit ? 'critico' : r.colpito ? 'successo' : r.fumble ? 'fallimento critico' : 'fallimento' },
      colpito: r.colpito, crit: r.crit, danni: r.danni, motivi: r.motivi
    };
    const pre = tipoEv === 'opportunita' ? 'Attacco di opportunità: ' : tipoEv === 'preparato' ? 'Azione preparata: ' : tipoEv === 'risposta' ? 'Risposta: ' : '';
    if (!r.colpito) {
      emetti(s, eventi, { ...base, difesa: difesaDi(bers, r), testo: `${pre}${att.nome} manca ${bers.nome}: ${perche(bers, r)}` });
      const graffio = r.fumble ? 0 : SP.striscio(att, attacco);
      if (graffio) infliggi(s, att, bers, graffio, r.tipoDanno, eventi, rng, `${attacco.nome} lo prende di striscio: ${graffio} Sangue`);
      GU.risponde(s, att, bers, eventi, rng, colpisci, conSegni);
      return r;
    }
    const d = DN.applicaDanno(bers, SP.dimezza(s, bers, RP.dazio(s, bers, SP.intercede(s, att, bers, GU.para(s, att, bers, attacco, r, r.danni, eventi, rng, conSegni), r.tipoDanno, eventi, rng, { infliggi }), eventi, { emetti }), eventi, { emetti }), r.tipoDanno, { crit: r.crit });
    impara(s, att, bers, r.tipoDanno, eventi);
    emetti(s, eventi, { ...base, inflitti: d.inflitti, dadiDanno: r.dadiDanno, tipoDanno: r.tipoDanno,
      testo: `${pre}${att.nome} colpisce ${bers.nome}${r.crit ? ' con un colpo critico' : ''}: ${d.inflitti} Sangue${r.note && r.note.length ? ` (${r.note.join(', ')})` : ''}.` });
    MC.ferito(s, att, bers, d.inflitti);
    dopoDanno(s, bers, d, eventi, rng, { crit: r.crit });
    trattiAlColpo(s, att, bers, attacco, d, eventi, rng);
    RP.dopoColpo(s, att, bers, attacco, r, d, eventi, rng, { emetti, infliggi });
    SP.dopoColpo(s, att, bers, attacco, r, d, eventi, rng, { emetti, infliggi });
    RP.abbattuto(s, att, bers, eventi, { emetti });
    SP.abbattuto(s, att, bers, eventi, { emetti }, attacco);
    GU.segna(s, att, bers, r, tipoEv);
    if (attacco.magia) SG.dopoMagia(s, att, bers, eventi, conSegni, rng);
    else if (tipoEv === 'attacco') SG.dopoColpo(s, att, bers, attacco, eventi, rng, conSegni);
    return r;
  }

  /* ---- Tratti dei nemici (nemici-v2.js, TRATTI): ciò che ognuno fa di suo ---- */
  const cdTratto = (m) => 10 + Math.floor((m.cr || 0) / 2);
  const potenzaTratto = (m) => 2 + Math.floor((m.cr || 0) / 2);
  const TRATTI_COLPO = {
    atterra: { stat: 'FOR', condizione: 'prono', testo: 'finisce a terra', parola: 'a terra' },
    veleno: { stat: 'COS', condizione: 'avvelenato', testo: 'è avvelenato: nel suo turno attacca con svantaggio', parola: 'avvelenato' },
    paura: { stat: 'SAG', condizione: 'spaventato', testo: 'ha paura: nel suo turno attacca con svantaggio', parola: 'ha paura' }
  };

  function trattiAlColpo(s, att, bers, attacco, d, eventi, rng) {
    if (bers.tratto === 'spine' && attacco.tipo === 'mischia' && att.stato === 'attivo' && d.inflitti > 0) {
      const q = potenzaTratto(bers);
      infliggi(s, bers, att, q, 'perforante', eventi, rng, `Le spine di ${bers.nome} feriscono ${att.nome}: ${q} Sangue`);
    }
    if (!att.tratto || att.stato !== 'attivo' || d.inflitti <= 0) return;
    if (att.tratto === 'drena' && att.hp < att.hpMax) {
      const q = Math.min(att.hpMax - att.hp, Math.floor(d.inflitti / 2));
      if (q > 0) {
        att.hp += q;
        emetti(s, eventi, { tipo: 'cura', id: att.id, cura: q, testo: `${att.nome} beve la vita di ${bers.nome} e ne recupera ${q}.` });
      }
    }
    if (bers.stato !== 'attivo') return;
    if (att.tratto === 'corrode' && (bers.corroso || 0) < 2) {
      bers.corroso = (bers.corroso || 0) + 1;
      bers.ca -= 1;
      emetti(s, eventi, { tipo: 'tratto', id: bers.id, parola: 'armatura −1', testo: `La protezione di ${bers.nome} si corrode: Classe Armatura ${bers.ca}.` });
    }
    const t = TRATTI_COLPO[att.tratto];
    if (!t || CO.ha(bers, t.condizione)) return;
    const cd = cdTratto(att);
    const ts = CO.tiroSalvezza(bers, t.stat, cd, { rng, contro: t.condizione });
    if (ts.ok) return;
    CO.aggiungi(bers, t.condizione, t.condizione === 'prono' ? {} : { fonte: att.id, scade: { quando: 'fine', di: bers.id } });
    emetti(s, eventi, { tipo: 'condizione', id: bers.id, condizione: t.condizione, parola: t.parola, testo: `${bers.nome} ${t.testo} (${ts.tot} contro ${cd}).` });
  }

  // Ciò che succede a un nemico ferito o abbattuto. Restituisce true se si è rialzato.
  function trattiAlDanno(s, m, d, eventi) {
    if (!m.tratto || m.lato === 'pg') return false;
    if (d.stato === 'morto' && m.tratto === 'ultimo_fiato' && !m.trattoUsato) {
      m.trattoUsato = true;
      m.stato = 'attivo';
      m.hp = Math.max(1, Math.floor(m.hpMax / 4));
      emetti(s, eventi, { tipo: 'tratto', id: m.id, parola: 'si rialza', testo: `${m.nome} cade… e si rialza. Gli restano ${m.hp} di Vita.` });
      return true;
    }
    if (m.stato !== 'attivo' || m.trattoUsato || m.hp > m.hpMax / 2) return false;
    if (m.tratto === 'gru') ST.strappa(s, m, eventi, { emetti });
    else if (m.tratto === 'furia') {
      m.trattoUsato = true;
      m.furia = true;
      emetti(s, eventi, { tipo: 'tratto', id: m.id, parola: 'furia', testo: `${m.nome} è ferito e si infuria: da ora attacca con vantaggio.` });
    } else if (m.tratto === 'comando') {
      const altri = lista(s).filter((x) => x !== m && x.lato === m.lato && x.stato === 'attivo');
      if (!altri.length) return false;
      m.trattoUsato = true;
      for (const x of altri) CO.aggiungi(x, 'incitato', { fonte: m.id, scade: { quando: 'fine', di: x.id } });
      emetti(s, eventi, { tipo: 'tratto', id: m.id, parola: 'ordine', testo: `${m.nome} grida un ordine: gli altri attaccano con vantaggio nel prossimo turno.` });
    }
    return false;
  }

  function scoppia(s, m, eventi, rng) {
    if (m.trattoUsato) return;
    m.trattoUsato = true;
    const q = potenzaTratto(m) * 2;
    emetti(s, eventi, { tipo: 'tratto', id: m.id, parola: 'scoppia', testo: `${m.nome} scoppia!` });
    for (const x of lista(s).filter((c) => c !== m && c.stato === 'attivo' && G.distanza(c, m) <= 1)) {
      const ts = CO.tiroSalvezza(x, 'DES', cdTratto(m), { rng });
      const danni = ts.ok ? Math.floor(q / 2) : q;
      infliggi(s, m, x, danni, m.attacchi[0].tipoDanno, eventi, rng, `${x.nome} ${ts.ok ? 'si ripara in parte' : 'è investito in pieno'}: ${danni} Sangue`);
    }
  }

  // Scudo (reazione): parte da solo se +5 alla Classe Armatura trasforma il colpo in un mancato
  function reazioneScudo(s, bers, r, eventi) {
    if (!r.colpito || r.crit || bers.lato !== 'pg' || !bers.reazione || CO.incapacitato(bers)) return false;
    if (!(bers.incantesimi || []).includes('scudo') || r.tot >= r.ca + 5) return false;
    const liv = MG.slotLibero(bers, 1);
    if (liv === null) return false;
    bers.slot[liv] -= 1;
    bers.reazione = false;
    CO.aggiungi(bers, 'scudo_magico', { fonte: bers.id, scade: { quando: 'inizio', di: bers.id } });
    emetti(s, eventi, { tipo: 'reazione', id: bers.id, testo: `${bers.nome} alza uno Scudo di forza: il colpo scivola via.` });
    return true;
  }

  // Controincantesimo (reazione) contro l'attacco speciale di un boss: prova con la caratteristica magica contro 16
  const CD_CONTROINCANTESIMO = 16;
  function controincanta(s, boss, eventi, rng) {
    const mago = lista(s).find((x) => x.lato !== boss.lato && x.lato === 'pg' && x.stato === 'attivo' && x.reazione && !CO.incapacitato(x)
      && (x.incantesimi || []).includes('controincantesimo') && MG.slotLibero(x, 3) !== null && G.distanza(x, boss) <= 12);
    if (!mago) return false;
    const liv = MG.slotLibero(mago, 3);
    mago.slot[liv] -= 1;
    mago.reazione = false;
    const mod = R5.mod((mago.stats && mago.stats[MG.statInc(mago)]) || 10);
    const tiro = Math.floor(rng() * 20) + 1;
    const ok = tiro + mod >= CD_CONTROINCANTESIMO;
    emetti(s, eventi, { tipo: 'reazione', id: mago.id, ok,
      testo: ok ? `${mago.nome} usa Controincantesimo e spezza ${boss.ricarica.nome}!`
        : `${mago.nome} prova un Controincantesimo (${tiro + mod} contro ${CD_CONTROINCANTESIMO}), ma non basta.` });
    return ok;
  }

  // Dopo un danno: morte, caduta, concentrazione, prese
  function dopoDanno(s, bers, d, eventi, rng, opts = {}) {
    SG.beve(s, bers, d.inflitti, eventi, conSegni);
    SG.tende(s, bers, d, eventi, rng, conSegni);
    if (trattiAlDanno(s, bers, d, eventi)) return;
    if (!RP.regge(s, bers, d, eventi, { emetti }) && !SP.regge(s, bers, d, eventi, { emetti })) RZ.regge(s, bers, d, eventi, { emetti });
    if (FE.danno(s, bers, d, Boolean(opts.crit), eventi, rng, { emetti })) d = { ...d, stato: bers.stato }; // luoghi a stanze: il primo crollo non mette fuori gioco
    if (d.stato === 'morto') {
      emetti(s, eventi, { tipo: 'morte', id: bers.id, testo: `${bers.nome} ${bers.lato === 'pg' ? 'muore' : 'cade e non si rialza'}.` });
    } else if (d.stato === 'privo_di_sensi' && bers.hp === 0) {
      emetti(s, eventi, { tipo: 'cade', id: bers.id, testo: `${bers.nome} cade privo di sensi.` });
    }
    EC.raccogli(s, bers, eventi, { emetti });
    if (bers.concentrazione && d.inflitti > 0) {
      const cc = CO.controllaConcentrazione(bers, d.inflitti, { rng });
      if (!cc.mantenuta) MG.rompiConcentrazione(s, bers);
      emetti(s, eventi, { tipo: 'concentrazione', id: bers.id, mantenuta: cc.mantenuta,
        testo: cc.mantenuta ? `${bers.nome} resta concentrato.` : `${bers.nome} perde la concentrazione.` });
    }
    verificaPrese(s, eventi);
    if (d.stato === 'morto' && bers.tratto === 'scoppia') scoppia(s, bers, eventi, rng);
  }

  // il bestiario si scrive colpendo (js/bestiario5e.js)
  function impara(s, att, bers, tipo, eventi) {
    if (!att || att.lato !== 'pg' || bers.lato === 'pg') return;
    const x = BE.prova(s, bers, tipo);
    if (x) emetti(s, eventi, { tipo: 'tratto', id: bers.id, parola: x === 'debole' ? 'punto debole' : 'resiste', testo: `${bers.nome.replace(/ \d+$/, '')}: ${x === 'debole' ? 'il punto debole è' : 'regge bene il danno'} ${tipo}. Lo segnate nel Diario.` });
  }

  // Danno senza tiro per colpire (incantesimi): stesso seguito di un colpo
  function infliggi(s, att, bers, quantita, tipo, eventi, rng, testo) {
    const d = DN.applicaDanno(bers, quantita, tipo, {});
    impara(s, att, bers, tipo, eventi);
    emetti(s, eventi, { tipo: 'danno', da: att.id, a: bers.id, inflitti: d.inflitti, tipoDanno: tipo, testo: `${testo}${d.inflitti !== quantita ? `: ne arrivano ${d.inflitti}, per le sue difese o debolezze` : ''}.` });
    MC.ferito(s, att, bers, d.inflitti);
    dopoDanno(s, bers, d, eventi, rng);
    RP.abbattuto(s, att, bers, eventi, { emetti });
    SP.abbattuto(s, att, bers, eventi, { emetti });
    return d;
  }

  function trascinati(s, c) {
    return lista(s).filter((o) => o.stato !== 'morto' && CO.trova(o, 'afferrato').some((x) => x.fonte === c.id));
  }

  // Muoversi da prono o trascinando qualcuno costa il doppio (5.2)
  function moltiplicatoreMovimento(s, c) {
    let m = 1;
    if (CO.ha(c, 'prono')) m += 1;
    // 5.2: trascinare costa 1 in più a quadretto, salvo creature minuscole o di due taglie più piccole
    const t = trascinati(s, c);
    const ic = G.TAGLIE.indexOf(c.taglia || 'media');
    if (t.some((o) => { const io = G.TAGLIE.indexOf(o.taglia || 'media'); return io > 0 && io > ic - 2; })) m += 1;
    return m;
  }

  function inPortataPreparata(e, a, pos, s) {
    const d = G.distanza(e, pos);
    if (a.tipo === 'mischia') return d <= (a.portata || 1);
    if (!a.gittata || d > a.gittata[0]) return false;
    return G.copertura(s.mappa, [], e, pos).livello < 3;
  }

  function muovi(s, c, dest, eventi, rng) {
    if (CO.velocita(c) === 0 || SP.ferma(c)) return ko('velocita_zero');
    const molt = moltiplicatoreMovimento(s, c);
    const raggiunte = G.raggiungibili(s.mappa, lista(s), c, Math.floor(passiInTutto(s.turno) / molt));
    const k = G.chiave(dest.x, dest.y);
    if (!raggiunte.has(k)) return ko('non_raggiungibile');
    const passi = G.percorso(raggiunte, dest);
    const tirati = trascinati(s, c).slice(0, 1);
    let prev = { x: c.x, y: c.y };
    const dopo = [], partenza = [c.x, c.y], via = []; // la strada davvero fatta: la mappa la fa vedere casella per casella
    let costoPrev = 0, fermo = false;
    c.passi = (c.passi || 0) + passi.length;
    const stanze = s.esplora && eroe(c); // qui i mostri si eludono: niente colpo sicuro a chi se ne va
    for (const p of passi) {
      conPassi(s.turno, (raggiunte.tutti.get(G.chiave(p.x, p.y)).costo - costoPrev) * molt);
      if (stanze && !SP.silenzioso(c)) {
        const lascia = (e) => { const a = (e.attacchi || []).find((x) => x.tipo === 'mischia'), q = a ? a.portata || 1 : 1; return !tirati.includes(e) && G.distanza(e, prev) <= q && G.distanza(e, p) > q; };
        if (!ES.elude(s, c, lascia, eventi, rng, { emetti, colpisci })) { fermo = true; break; }
      } else if (!s.turno.disimpegno && !SP.silenzioso(c)) {
        for (const e of lista(s)) {
          if (e.lato === c.lato || e.stato !== 'attivo' || !e.reazione || CO.incapacitato(e)) continue;
          if (tirati.includes(e) || CO.ha(c, 'invisibile')) continue;
          const att = (e.attacchi || []).find((a) => a.tipo === 'mischia');
          if (!att) continue;
          const portata = att.portata || 1;
          if (G.distanza(e, prev) <= portata && G.distanza(e, p) > portata) {
            e.reazione = false;
            const r = colpisci(s, e, c, att, eventi, rng, 'opportunita');
            if (c.stato !== 'attivo') break;
            if (SG.ferma(e, r)) {
              fermo = true;
              emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'fermo lì', testo: `${e.nome} non lo lascia passare: ${c.nome} resta dov'è.` });
              break;
            }
          }
        }
        if (c.stato !== 'attivo' || fermo) break;
      }
      const costo = raggiunte.tutti.get(G.chiave(p.x, p.y)).costo;
      s.turno.movimento -= (costo - costoPrev) * molt;
      costoPrev = costo;
      c.x = p.x;
      c.y = p.y;
      via.push([p.x, p.y]);
      for (const t of tirati) {
        // il trascinato segue solo se la casella lasciata è libera e gli è accanto; altrimenti la presa salta
        const altri = lista(s).some((o) => o !== t && o !== c && o.stato !== 'morto' && o.x === prev.x && o.y === prev.y);
        if (!altri && G.distanza(t, prev) <= 1) {
          t.x = prev.x;
          t.y = prev.y;
        }
      }
      // Azione preparata: chi aspettava colpisce appena il nemico entra in portata
      for (const e of lista(s)) {
        if (e.lato === c.lato || !e.preparato || e.stato !== 'attivo' || !e.reazione || CO.incapacitato(e) || CO.ha(c, 'invisibile')) continue;
        const a = (e.attacchi || []).find((x) => x.id === e.preparato.attacco) || (e.attacchi || [])[0];
        if (!a || inPortataPreparata(e, a, prev, s) || !inPortataPreparata(e, a, p, s)) continue;
        e.reazione = false;
        e.preparato = null;
        colpisci(s, e, c, a, eventi, rng, 'preparato');
        if (c.stato !== 'attivo') break;
      }
      // Lunga Attesa: la freccia parte al primo passo che si vede, da qualunque distanza dell'arco
      for (const e of c.stato === 'attivo' && !CO.ha(c, 'invisibile') ? lista(s) : []) {
        if (e.lato === c.lato || e.stato !== 'attivo' || !e.reazione || CO.incapacitato(e)) continue;
        const w = SP.inAttesa(e);
        if (!w || !inPortataPreparata(e, w.arma, p, s)) continue;
        e.reazione = false;
        if (SP.agguato(s, e, c, eventi, rng, { emetti, infliggi })) { fermo = true; break; }
      }
      const inciampa = c.stato === 'attivo' && SG.scatta(s, c, prev, p, dopo, rng, conSegni, partenza);
      prev = p;
      if (c.stato !== 'attivo' || inciampa || fermo) break;
    }
    if (fermo) s.turno.movimento = 0;
    if (costoPrev > 0) {
      const [fx, fy] = via[via.length - 1]; // una soglia può averlo già riportato indietro
      emetti(s, eventi, { tipo: 'muovi', id: c.id, x: fx, y: fy, da: partenza, via, testo: `${c.nome} si muove.` });
    }
    eventi.push(...dopo); // il laccio scatta quando si è già visto arrivare chi ci cade
    if (via.length) calpesta(s, c, via, eventi, rng);
    SG.lascia(s, c, partenza[0], partenza[1], eventi, conSegni);
    spostaSeSovrapposto(s, c);
    verificaPrese(s, eventi);
    controllaFine(s, eventi);
    return ok(eventi);
  }

  // 5.2: chi si ferma per forza nello spazio di un altro finisce nella casella libera più vicina
  function spostaSeSovrapposto(s, c) {
    if (c.stato === 'morto') return;
    const occupata = (x, y) => lista(s).some((o) => o !== c && o.stato !== 'morto' && o.x === x && o.y === y);
    if (!occupata(c.x, c.y)) return;
    const visti = new Set([G.chiave(c.x, c.y)]);
    const coda = [{ x: c.x, y: c.y }];
    while (coda.length) {
      const p = coda.shift();
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const q = { x: p.x + dx, y: p.y + dy };
          const k = G.chiave(q.x, q.y);
          if (visti.has(k) || !G.libera(s.mappa, q.x, q.y)) continue;
          visti.add(k);
          if (!occupata(q.x, q.y)) {
            c.x = q.x;
            c.y = q.y;
            return;
          }
          coda.push(q);
        }
      }
    }
  }

  // Le prese finiscono se chi afferra cade, è incapacitato o non è più adiacente
  function verificaPrese(s, eventi) {
    for (const o of lista(s)) {
      for (const pr of CO.trova(o, 'afferrato')) {
        const f = s.creature[pr.fonte];
        if (f && f.stato === 'attivo' && !CO.incapacitato(f) && G.distanza(f, o) <= 1 && o.stato !== 'morto') continue;
        CO.togli(o, 'afferrato', pr.fonte);
        if (o.stato !== 'morto') emetti(s, eventi, { tipo: 'libero', id: o.id, testo: `${o.nome} non è più afferrato.` });
      }
    }
  }

  // Un attacco dell'azione Attacco (anche Afferrare e Spingere ne prendono il posto)
  function consumaAttacco(s, c) {
    const daAzione = s.turno.attacchiRimasti <= 0;
    if (daAzione && !s.turno.azione) return 'nessuna_azione';
    if (daAzione) {
      s.turno.azione = false;
      s.turno.attacchiRimasti = CR.attacchiPerAzione(c) - 1 + (s.turno.attaccoVeloce ? 1 : 0);
      s.turno.attaccoVeloce = false;
    } else {
      s.turno.attacchiRimasti -= 1;
    }
    return null;
  }

  function cdManovra(c) {
    return 8 + R5.mod((c.stats && c.stats.FOR) || 10) + CO.bonusCompetenza(c);
  }

  function manovra(s, c, mossa, eventi, rng) {
    const bers = s.creature[mossa.bersaglio];
    if (!bers || bers.lato === c.lato || bers.stato === 'morto') return ko('bersaglio_non_valido');
    if (G.distanza(c, bers) > 1) return ko('fuori_portata');
    if (G.TAGLIE.indexOf(bers.taglia || 'media') > G.TAGLIE.indexOf(c.taglia || 'media') + 1) return ko('bersaglio_troppo_grande');
    if (c.lato !== 'pg' && !(c.manovre || []).includes(mossa.tipo)) return ko('manovra_non_disponibile');
    let destSpinta = null;
    if (mossa.tipo === 'spingi' && mossa.modo !== 'prono') {
      destSpinta = { x: bers.x + Math.sign(bers.x - c.x), y: bers.y + Math.sign(bers.y - c.y) };
      const occupata = lista(s).some((o) => o.stato !== 'morto' && o.x === destSpinta.x && o.y === destSpinta.y);
      if (!G.libera(s.mappa, destSpinta.x, destSpinta.y) || occupata) return ko('spinta_impossibile');
    }
    if (mossa.tipo === 'afferra' && CO.trova(bers, 'afferrato').some((x) => x.fonte === c.id)) return ko('gia_afferrato');
    const err = consumaAttacco(s, c);
    if (err) return ko(err);
    const cd = cdManovra(c);
    const usaFor = CO.bonusTs(bers, 'FOR') >= CO.bonusTs(bers, 'DES');
    const ts = CO.tiroSalvezza(bers, usaFor ? 'FOR' : 'DES', cd, { rng });
    const nomeTs = usaFor ? 'Forza' : 'Destrezza';
    const base = { tipo: mossa.tipo, da: c.id, a: bers.id, cd, tiro: ts.tiro, tot: ts.tot, riuscito: !ts.ok };
    if (ts.ok) {
      emetti(s, eventi, { ...base, testo: `${c.nome} prova ${mossa.tipo === 'afferra' ? 'ad afferrare' : 'a spingere'} ${bers.nome}, ma ${bers.nome} resiste con la ${nomeTs}: ${ts.tot} contro una Difficoltà di ${cd}.` });
      return ok(eventi);
    }
    if (mossa.tipo === 'afferra') {
      CO.aggiungi(bers, 'afferrato', { fonte: c.id, dati: { cd } });
      emetti(s, eventi, { ...base, testo: `${c.nome} afferra ${bers.nome}.` });
    } else if (destSpinta) {
      const partenza = [bers.x, bers.y];
      bers.x = destSpinta.x;
      bers.y = destSpinta.y;
      emetti(s, eventi, { ...base, spinto: { da: partenza, via: [[bers.x, bers.y]] }, testo: `${c.nome} spinge indietro ${bers.nome}.` });
      SG.scatta(s, bers, { x: partenza[0], y: partenza[1] }, bers, eventi, rng, conSegni);
      calpesta(s, bers, [[bers.x, bers.y]], eventi, rng);
      controllaFine(s, eventi);
      verificaPrese(s, eventi);
    } else {
      CO.aggiungi(bers, 'prono');
      emetti(s, eventi, { ...base, testo: `${c.nome} butta a terra ${bers.nome}.` });
    }
    return ok(eventi);
  }

  // Visto da un nemico: niente copertura tre quarti o totale e non nel buio oltre la sua scurovisione
  function vistoDa(s, nemico, c) {
    if (nemico.stato !== 'attivo' || CO.incapacitato(nemico) || CO.ha(nemico, 'accecato')) return false;
    if (G.copertura(s.mappa, [], nemico, c).livello >= 2) return false;
    if (typeof s.buio === 'function' && s.buio(c.x, c.y) && G.distanza(nemico, c) > (nemico.scurovisione || 0)) return false;
    return true;
  }

  function nascondi(s, c, eventi, rng) {
    if (!s.turno.azione) return ko('nessuna_azione');
    const osservatori = lista(s).filter((e) => e.lato !== c.lato && vistoDa(s, e, c));
    if (osservatori.length) return ko('sei_visto');
    s.turno.azione = false;
    s.turno.attacchiRimasti = 0;
    const p = CO.prova(c, 'furtivita', 15, { rng });
    if (!p.ok) {
      emetti(s, eventi, { tipo: 'nascondi', id: c.id, riuscito: false, tot: p.tot, testo: `${c.nome} prova a nascondersi, ma fa rumore: ${p.tot}, serviva almeno 15.` });
      return ok(eventi);
    }
    CO.aggiungi(c, 'invisibile', { fonte: 'nascondersi', dati: { furtivita: p.tot } });
    emetti(s, eventi, { tipo: 'nascondi', id: c.id, riuscito: true, tot: p.tot, testo: `${c.nome} si nasconde nell'ombra (${p.tot}).` });
    return ok(eventi);
  }

  // A inizio turno un nemico che vede un nascosto lo trova se la sua Percezione passiva arriva alla Furtività
  function cercaNascosti(s, cercatore, eventi) {
    if (cercatore.stato !== 'attivo') return;
    const comp = (cercatore.competenze || []).includes('percezione') ? CO.bonusCompetenza(cercatore) : 0;
    const passiva = 10 + R5.mod((cercatore.stats && cercatore.stats.SAG) || 10) + comp;
    for (const o of lista(s)) {
      if (o.lato === cercatore.lato) continue;
      const voce = CO.trova(o, 'invisibile').find((x) => x.fonte === 'nascondersi');
      if (!voce || !vistoDa(s, cercatore, o)) continue;
      if (passiva >= ((voce.dati && voce.dati.furtivita) || 0)) {
        CO.togli(o, 'invisibile', 'nascondersi');
        emetti(s, eventi, { tipo: 'trovato', id: o.id, da: cercatore.id, testo: `${cercatore.nome} scopre ${o.nome}.` });
      }
    }
  }

  // un'arma da mischia fatta per essere lanciata: se il nemico è lontano, vola
  const lanciata = (a, dist) => (a && a.tipo === 'mischia' && a.gittata && dist > (a.portata || 1) ? { ...a, tipo: 'distanza' } : a);

  function attacca(s, c, mossa, eventi, rng) {
    const bers = s.creature[mossa.bersaglio];
    // forzato: solo la follia (furia) fa colpire un alleato
    const furia = mossa.forzato && CO.trova(c, 'follia').some((x) => x.dati && x.dati.effetto === 'furia');
    if (!bers || bers.id === c.id || (bers.lato === c.lato && !furia) || (bers.stato !== 'attivo' && bers.stato !== 'privo_di_sensi')) return ko('bersaglio_non_valido');
    const attacco = lanciata((c.attacchi || []).find((a) => a.id === mossa.attacco) || (c.attacchi || [])[0], G.distanza(c, bers));
    if (!attacco) return ko('nessun_attacco');
    if (mossa.bonus) {
      // Combattere con due armi: azione bonus con un'altra arma leggera, senza modificatore positivo al danno
      if (!s.turno.bonus) return ko('nessuna_azione_bonus');
      if (!s.turno.leggeraUsata) return ko('serve_attacco_leggero');
      if (!attacco.leggera || attacco.id === s.turno.leggeraUsata) return ko('serve_altra_arma_leggera');
      const secondaria = SP.seconda(c, attacco) ? attacco : { ...attacco, danno: [attacco.danno[0], attacco.danno[1], Math.min(0, attacco.danno[2] || 0)] };
      const r = colpisci(s, c, bers, secondaria, eventi, rng, 'attacco');
      if (r.errore) return ko(r.errore);
      s.turno.bonus = false;
      controllaFine(s, eventi);
      return ok(eventi);
    }
    if (s.turno.attacchiRimasti <= 0 && !s.turno.azione) return ko('nessuna_azione');
    const r = colpisci(s, c, bers, attacco, eventi, rng, 'attacco');
    if (r.errore) return ko(r.errore);
    consumaAttacco(s, c);
    if (attacco.leggera) s.turno.leggeraUsata = attacco.id;
    controllaFine(s, eventi);
    return ok(eventi);
  }

  function avviaTurno(s, eventi, rng) {
    const c = attivo(s);
    c.reazione = true;
    c.schivata = false;
    c.preparato = null;
    c.passi = 0;
    c.scudoGiu = false;
    CO.scadenze(lista(s), 'inizio', c.id);
    PV.nuovoTurno(lista(s).filter((x) => !(s.sospesi && s.sospesi[x.id]))); // chi ha il turno a metà non ricomincia
    s.turno = turnoDi(c);
    if (s.esplora && eroe(c)) dueAzioni(s.turno);
    emetti(s, eventi, { tipo: 'turno', id: c.id, round: s.round });
    RP.inizioTurno(s, c, eventi, { emetti });
    SP.inizioTurno(s, c, eventi, { emetti });
    inizioTurnoBoss(s, c, eventi, rng);
    SP.sanguina(s, c, eventi, rng, { infliggi });
    cercaNascosti(s, c, eventi);
  }

  /* ---- Boss: azioni leggendarie e attacco speciale a ricarica ---- */
  const RAGGIO_RICARICA = 3;
  const nemiciDi = (s, c) => lista(s).filter((x) => x.lato !== c.lato && x.stato === 'attivo');

  // all'inizio del proprio turno il boss recupera le azioni leggendarie e tenta di ricaricare l'attacco speciale (5-6 sul d6)
  function inizioTurnoBoss(s, c, eventi, rng) {
    if (c.azioniLeggendarieMax) c.azioniLeggendarie = c.azioniLeggendarieMax;
    const rc = c.ricarica;
    if (!rc || rc.pronta) return;
    const tiro = Math.floor(rng() * 6) + 1;
    if (tiro < (rc.min || 5)) return;
    rc.pronta = true;
    emetti(s, eventi, { tipo: 'ricarica_pronta', id: c.id, tiro, testo: `${c.nome} raccoglie le forze: ${rc.nome} è di nuovo pronta.` });
  }

  // a fine turno di un'altra creatura ogni boss a portata spende un'azione leggendaria per un attacco
  function azioniLeggendarie(s, uscente, eventi, rng) {
    for (const b of lista(s)) {
      if (s.finito) return;
      if (b === uscente || b.lato === 'pg' || b.stato !== 'attivo' || !(b.azioniLeggendarie > 0) || CO.incapacitato(b)) continue;
      const colpo = attaccoLeggendario(s, b);
      if (!colpo) continue;
      b.azioniLeggendarie -= 1;
      const n = eventi.length;
      colpisci(s, b, colpo.bers, colpo.attacco, eventi, rng, 'attacco');
      for (let i = n; i < eventi.length; i++) if (eventi[i].da === b.id) eventi[i].leggendaria = true;
      controllaFine(s, eventi);
    }
  }

  function attaccoLeggendario(s, b) {
    const bersagli = nemiciDi(s, b).filter((x) => !CO.ha(x, 'invisibile')).sort((p, q) => (p.hp - q.hp) || (p.id < q.id ? -1 : 1));
    for (const attacco of b.attacchi || []) {
      const lim = attacco.tipo === 'distanza' && attacco.gittata ? attacco.gittata[0] : attacco.portata || 1;
      const bers = bersagli.find((x) => G.distanza(b, x) <= lim && (attacco.tipo !== 'distanza' || G.lineaDiVista(s.mappa, b, x)));
      if (bers) return { bers, attacco };
    }
    return null;
  }

  // attacco speciale: tiro salvezza per tutti i nemici entro RAGGIO_RICARICA, danno pieno se falliscono, metà se riescono
  // celle: la zona annunciata il turno prima (stanza5e.js); senza, tutti quelli entro il raggio
  function usaRicarica(s, c, eventi, rng, celle) {
    const rc = c.ricarica;
    if (!rc || !rc.pronta) return ko('non_carica');
    if (!s.turno.azione) return ko('nessuna_azione');
    const bersagli = nemiciDi(s, c).filter((x) => (celle ? celle.some((q) => q.x === x.x && q.y === x.y) : G.distanza(c, x) <= (rc.raggio || RAGGIO_RICARICA)));
    if (!bersagli.length && !celle) return ko('nessun_bersaglio');
    s.turno.azione = false;
    s.turno.attacchiRimasti = 0;
    rc.pronta = false;
    const danno = R5.tiraDadi(rc.danno, { rng }).tot;
    emetti(s, eventi, { tipo: 'ricarica_usata', id: c.id, testo: `${c.nome} scatena ${rc.nome}${bersagli.length ? '!' : ', ma la zona è vuota.'}` });
    if (!bersagli.length) return ok(eventi);
    if (controincanta(s, c, eventi, rng)) {
      controllaFine(s, eventi);
      return ok(eventi);
    }
    for (const t of bersagli) {
      const ts = CO.tiroSalvezza(t, rc.stat, rc.cd, { rng });
      const q = ts.ok ? Math.floor(danno / 2) : danno;
      infliggi(s, c, t, q, rc.tipo, eventi, rng, `${t.nome} ${ts.ok ? 'resiste in parte' : 'non resiste'} (${ts.tot} contro ${rc.cd}): ${q} Sangue`);
      if (s.finito) break;
    }
    controllaFine(s, eventi);
    return ok(eventi);
  }

  // tana del boss: all'inizio di ogni giro un effetto su tutti i nemici del boss, a turno (mai lo stesso due volte di fila).
  // Tiro salvezza: chi fallisce subisce danno pieno o la condizione fino alla fine del suo turno; chi riesce, metà danno e niente condizione.
  function azioneTana(s, eventi, rng) {
    for (const b of lista(s)) {
      if (s.finito) return;
      if (b.lato === 'pg' || b.stato !== 'attivo' || !Array.isArray(b.tana) || !b.tana.length || CO.incapacitato(b)) continue;
      const i = (Number.isInteger(b.tanaUltima) ? b.tanaUltima + 1 : 0) % b.tana.length;
      b.tanaUltima = i;
      const t = b.tana[i];
      emetti(s, eventi, { tipo: 'tana', id: b.id, effetto: t.nome, testo: `${t.nome}. ${t.testo || ''}`.trim() });
      const danno = t.tipo === 'danno' && t.danno ? R5.tiraDadi(t.danno, { rng }).tot : 0;
      for (const x of nemiciDi(s, b)) {
        const ts = CO.tiroSalvezza(x, t.stat, t.cd, { rng, contro: t.condizione });
        if (t.tipo === 'danno') {
          const q = ts.ok ? Math.floor(danno / 2) : danno;
          infliggi(s, b, x, q, t.tipoDanno, eventi, rng, `${x.nome} ${ts.ok ? 'resiste in parte' : 'non resiste'} (${ts.tot} contro ${t.cd}): ${q} Sangue`);
          if (s.finito) return;
        } else if (!ts.ok && t.condizione) {
          CO.aggiungi(x, t.condizione, { fonte: b.id, scade: { quando: 'fine', di: x.id } });
          emetti(s, eventi, { tipo: 'condizione', id: x.id, condizione: t.condizione, testo: `${x.nome} non resiste (${ts.tot} contro ${t.cd}): ${t.condizione.replace(/_/g, ' ')}.` });
        }
      }
      controllaFine(s, eventi);
    }
  }

  function passa(s, eventi, rng) {
    const uscente = attivo(s);
    if (uscente) azioniLeggendarie(s, uscente, eventi, rng);
    if (s.finito) return;
    if (uscente) {
      CO.scadenze(lista(s), 'fine', uscente.id);
      for (const id of MG.ritiraSalvezze(uscente, rng)) emetti(s, eventi, { tipo: 'condizione_finita', id: uscente.id, testo: `${uscente.nome} si scrolla di dosso: ${id.replace(/_/g, ' ')}.` });
      for (const f of CO.tickTurni(uscente)) {
        if (f === 'follia') emetti(s, eventi, { tipo: 'rinsavisce', id: uscente.id, testo: `${uscente.nome} torna in sé.` });
      }
    }
    for (let guardia = 0; guardia < s.ordine.length * 3 + 3; guardia++) {
      s.idx += 1;
      if (s.idx >= s.ordine.length) {
        s.idx = 0;
        s.round += 1;
        s.sospesi = null;
        if (s.ordineTurni) giroNuovo(s, rng);
        else if (s.insieme) s.ordine.sort((a, b) => perIniziativa(s.creature[a], s.creature[b]));
        if (vinciSe(s, eventi, OB.fineGiro(s, (testo) => emetti(s, eventi, { tipo: 'obiettivo', testo })))) return;
        if ((s.round - 1) % 2 === 0) SR.corrente(s, (testo) => emetti(s, eventi, { tipo: 'corrente', testo }));
        azioneTana(s, eventi, rng);
        if (s.finito) return;
        SG.fineGiro(s, eventi, rng, conSegni);
        if (controllaFine(s, eventi)) return;
        ES.fineGiro(s, eventi, rng, { emetti, ferisci, perdi: perdiSe, vinci: vinciSe }); // scontri a stanze: il luogo reagisce
        if (controllaFine(s, eventi)) return;
      }
      const c = attivo(s);
      // gli effetti legati al turno di chi viene saltato scadono comunque
      if (c.stato !== 'attivo') {
        CO.scadenze(lista(s), 'inizio', c.id);
        CO.tickTurni(c); // anche a terra il tempo della follia scorre
      }
      if (c.lato !== 'pg' && c.stato === 'morto') {
        s.ordine.splice(s.idx, 1);
        s.idx -= 1;
        continue;
      }
      if (c.stato === 'privo_di_sensi' && c.lato === 'pg') {
        const t = R5.tsMorte(c, { rng });
        emetti(s, eventi, { tipo: 'ts_morte', id: c.id, tiro: t.tiro, successi: t.successi, fallimenti: t.fallimenti,
          testo: t.rialzato ? `${c.nome} tira 20 contro la morte e si rialza con 1 di Vita!`
            : `${c.nome} lotta contro la morte: tira ${t.tiro}, ${t.tiro >= 10 ? 'tiene duro' : 'scivola via'} (salvezze ${t.successi} su 3, cedimenti ${t.fallimenti} su 3).` });
        if (c.stato === 'morto') emetti(s, eventi, { tipo: 'morte', id: c.id, testo: `${c.nome} muore.` });
        if (c.stato === 'stabilizzato') emetti(s, eventi, { tipo: 'stabile', id: c.id, testo: `${c.nome} è stabile, ma resta a terra.` });
        if (c.stato === 'attivo') {
          CO.aggiungi(c, 'prono');
          entraInTurno(s, eventi, rng);
          return;
        }
        continue;
      }
      if (c.stato !== 'attivo') continue;
      if (c.colto) { CO.scadenze(lista(s), 'inizio', c.id); CO.tickTurni(c); emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'colto di sorpresa', testo: `${c.nome} non ha ancora capito che cosa succede.` }); continue; }
      entraInTurno(s, eventi, rng);
      return;
    }
    controllaFine(s, eventi);
  }

  // Dopo ogni mossa riuscita: gancio dell'orrore (Eco), se collegato
  function azione(s, mossa, opts = {}) {
    allinea(s);
    const chi = attivo(s);
    const r = eseguiAzione(s, mossa, opts);
    if (r.ok && s.esplora && (mossa.tipo === 'attacca' || SR.rumorosa(mossa))) ES.rompe(s, chi, r.eventi, { emetti });
    if (r.ok && s.esplora && mossa.tipo === 'muovi') ES.siMuove(s, chi, r.eventi, { emetti });
    if (r.ok && chi && SR.rumorosa(mossa, (chi.attacchi || []).find((a) => a.id === mossa.attacco) || (chi.attacchi || [])[0]) && SR.rumore(s, chi)) {
      emetti(s, r.eventi, { tipo: 'tratto', id: chi.id, parola: 'ti sentono', testo: `Hanno sentito ${chi.nome}: ora vanno da quella parte.` });
    }
    SR.aggiorna(s);
    MG.ripulisci(s);
    for (const c of lista(s)) if (c.avviso) { // tiri ritirati nei tiri per resistere (condizioni5e.js)
      emetti(s, r.eventi, { tipo: 'tratto', id: c.id, parola: 'si ritira', testo: c.avviso });
      delete c.avviso;
    }
    if (r.ok && s.turno && s.turno.ancora && (!s.turno.azione || s.turno.azioni)) {
      if (s.turno.azioni != null) s.turno.azioni += 1;
      s.turno.azione = true;
      s.turno.ancora = false;
    }
    if (r.ok && !s.finito && s.esplora) ES.arrivati(s, r.eventi, { emetti, vinci: vinciSe }); // chi è arrivato è arrivato: non si aspetta la fine del giro
    if (r.ok && !s.finito && typeof s.orrore === 'function') {
      s.orrore(s, r.eventi, opts.rng || Math.random);
      controllaFine(s, r.eventi);
    }
    return r;
  }

  /* luoghi a stanze: chi ha speso «l'azione» ne ha spesa una delle sue */
  function eseguiAzione(s, mossa, opts = {}) {
    const t = s.turno, prima = t && t.azioni != null && { ...t };
    const r = conEludi(s, mossa, opts);
    if (!prima || s.turno !== t) return r;
    if (prima.azione && !t.azione && t.azioni === prima.azioni) {
      t.azioni = Math.max(0, t.azioni - 1);
      t.azione = t.azioni > 0;
      if (prima.attacchiRimasti > 0) t.attacchiRimasti = prima.attacchiRimasti; // i colpi che restavano non si perdono facendo altro in mezzo
    } else if (!prima.azione && t.azione) t.azioni = Math.max(1, t.azioni); // un'azione ridata da un potere
    return r;
  }
  // con un mostro accanto tutto ciò che non è combattere o muoversi chiede prima di eluderlo. Una mossa sbagliata non fa tirare niente
  function conEludi(s, mossa, opts) {
    const c = attivo(s), deve = s.esplora && !s.finito && s.turno && s.turno.azione && !ES.gratuito(s, mossa) && ES.GESTI.has(mossa.tipo) && mossa.tipo !== 'occhi' && ES.puo(s, c, mossa);
    if (!deve) return esegui(s, mossa, opts);
    const ev = [];
    if (!ES.elude(s, c, (m) => G.distanza(m, c) <= 1, ev, opts.rng || Math.random, { emetti, colpisci })) {
      s.turno.azione = false;
      controllaFine(s, ev);
      return ok(ev);
    }
    const r = esegui(s, mossa, opts);
    if (ev.length) r.eventi.unshift(...ev);
    return r;
  }
  function esegui(s, mossa, opts = {}) {
    const rng = opts.rng || Math.random;
    if (s.finito) return ko('scontro_finito');
    const c = attivo(s);
    if (mossa.attore && mossa.attore !== c.id) return ko('non_tocca_a_te');
    const eventi = [];
    const vivo = mossa.tipo !== 'fine';
    if (vivo && c.stato !== 'attivo') return ko('non_puo_agire');
    if (vivo && CO.incapacitato(c)) return ko('incapacitato');
    switch (mossa.tipo) {
      case 'muovi':
        return muovi(s, c, mossa.a || {}, eventi, rng);
      case 'attacca':
        return attacca(s, c, mossa, eventi, rng);
      // l'arma in mano è la prima: cambiarla non costa niente
      case 'impugna': {
        const a = (c.attacchi || []).find((x) => x.id === mossa.attacco && (x.speciale || D5.ARMI[x.id]));
        if (!a) return ko('nessun_attacco');
        c.attacchi = [a, ...c.attacchi.filter((x) => x !== a)];
        emetti(s, eventi, { tipo: 'impugna', id: c.id, testo: `${c.nome} impugna: ${a.nome}.` });
        return ok(eventi);
      }
      // un'arma che cambia forma (armi-speciali5e.js, forme): gratis, una volta per turno
      case 'forma': {
        if (!SP.forma(c)) return ko('nessun_attacco');
        const f = SP.cambiaForma(c);
        if (!f) return ko('forma_usata');
        emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: f.poi.n.toLowerCase(), testo: `${c.nome} cambia forma a ${SP.inMano(c).nome}: ${f.poi.n.toLowerCase()}.` });
        SP.dopoForma(s, c, eventi, { emetti });
        verificaPrese(s, eventi);
        return ok(eventi);
      }
      case 'incantesimo':
        return MG.lancia(s, c, mossa, eventi, rng, { ...conSegni, emetti, colpisci, infliggi, controllaFine, ok, ko });
      case 'potere':
        return PV.usa(s, c, mossa, eventi, rng, { ...conSegni, emetti, colpisci, infliggi, consumaAttacco, controllaFine, verificaPrese, ok, ko });
      case 'oggetto':
        return ST.usa(s, c, mossa, eventi, rng, { emetti, infliggi, controllaFine, ok, ko });
      case 'apri':
        return ES.apri(s, c, mossa, eventi, rng, { emetti, ok, ko });
      case 'esamina':
        return ES.esamina(s, c, mossa, eventi, rng, { emetti, vinci: vinciSe, ok, ko });
      case 'parla':
        return ES.parla(s, c, mossa, eventi, rng, { emetti, ok, ko });
      case 'enigma':
        return ES.enigma(s, c, mossa, eventi, rng, { emetti, ok, ko });
      case 'indizio':
        return ES.indizio(s, c, mossa, eventi, rng, { emetti, ok, ko });
      case 'stacca':
      case 'appicca':
      case 'secchio':
      case 'cogli':
      case 'spegni':
      case 'copri':
      case 'cura':
      case 'solleva':
      case 'libero':
      case 'rintocca':
      case 'occhi':
      case 'spartisci': case 'rimetti': case 'prendi': case 'passa': case 'usa': case 'tira': case 'varco':
      case 'origlia':
      case 'sbarra':
      case 'assisti':
      case 'respira':
        return ES.gesto(s, c, mossa, eventi, rng, { emetti, ferisci, ok, ko });
      case 'guardia':
        return GU.metti(s, c, mossa.id, eventi, { emetti, ok, ko });
      case 'pieno': {
        const r = GU.pieno(s, c, mossa.id, eventi, rng, { ...conSegni, ok, ko });
        if (r.ok) { verificaPrese(s, eventi); controllaFine(s, eventi); }
        return r;
      }
      case 'umore':
        return ES.faUmore(s, c, eventi, rng, { emetti, ferisci, ok, ko });
      case 'annuncia':
        return ST.annuncia(s, c, eventi, { emetti, ok, ko });
      case 'colpo_annunciato':
        return ST.scarica(s, c, eventi, rng, { emetti, infliggi, usaRicarica, controllaFine, ok, ko });
      case 'chiama':
        if (s.regola !== 'rumore' || c.lato !== 'pg') return ko('mossa_sconosciuta');
        if (!s.turno.bonus) return ko('nessuna_azione_bonus');
        s.turno.bonus = false;
        return ok(eventi);
      case 'lanterna': {
        const a = s.creature[mossa.bersaglio];
        if (s.regola !== 'lanterna' || !SR.puoPassare(s, c, a)) return ko('bersaglio_non_valido');
        if (!s.turno.bonus) return ko('nessuna_azione_bonus');
        s.turno.bonus = false;
        s.lanterna = a.id;
        emetti(s, eventi, { tipo: 'tratto', id: a.id, parola: 'lanterna', testo: `${c.nome} passa la lanterna a ${a.nome}.` });
        return ok(eventi);
      }
      case 'afferra':
      case 'spingi':
        return manovra(s, c, mossa, eventi, rng);
      case 'scatto':
      case 'disimpegno':
      case 'schivata':
        if (s.turno.azioni != null && mossa.tipo !== 'schivata') return ko('mossa_sconosciuta'); // nelle stanze si corre muovendosi due volte, e i mostri si eludono
        if (mossa.tipo === 'scatto' && SP.ferma(c)) return ko('velocita_zero'); // con l'arco in attesa non si cammina
        if (!s.turno.azione) return ko('nessuna_azione');
        s.turno.azione = false;
        s.turno.attacchiRimasti = 0;
        if (mossa.tipo === 'scatto') PV.passiInPiu(s, c);
        if (mossa.tipo === 'disimpegno') s.turno.disimpegno = true;
        if (mossa.tipo === 'schivata') c.schivata = true;
        emetti(s, eventi, { tipo: mossa.tipo, id: c.id, testo: `${c.nome}: ${mossa.tipo === 'scatto' ? 'Scatto' : mossa.tipo === 'disimpegno' ? 'Disimpegno' : 'Schivata'}.` });
        return ok(eventi);
      case 'rialzati': {
        if (!CO.ha(c, 'prono')) return ko('non_sei_a_terra');
        const costo = c.razza === 'tabaxi' ? 0 : Math.ceil(c.vel / 2);
        if (CO.velocita(c) === 0 || !conPassi(s.turno, costo)) return ko('movimento_insufficiente');
        s.turno.movimento -= costo;
        CO.togli(c, 'prono');
        emetti(s, eventi, { tipo: 'rialzati', id: c.id, testo: `${c.nome} si rialza.` });
        return ok(eventi);
      }
      case 'liberati': {
        const prese = CO.trova(c, 'afferrato');
        if (!prese.length) return ko('non_sei_afferrato');
        if (!s.turno.azione) return ko('nessuna_azione');
        s.turno.azione = false;
        s.turno.attacchiRimasti = 0;
        const cd = (prese[0].dati && prese[0].dati.cd) || 10;
        const abil = CO.bonusProva(c, 'atletica') >= CO.bonusProva(c, 'acrobazia') ? 'atletica' : 'acrobazia';
        const p = CO.prova(c, abil, cd, { rng });
        if (p.ok) CO.togli(c, 'afferrato', prese[0].fonte);
        emetti(s, eventi, { tipo: 'liberati', id: c.id, riuscito: p.ok, tot: p.tot, cd,
          testo: p.ok ? `${c.nome} si libera: ${p.tot} contro una Difficoltà di ${cd}.` : `${c.nome} non riesce a liberarsi: fa ${p.tot}, serviva ${cd}.` });
        return ok(eventi);
      }
      case 'lascia': {
        const o = s.creature[mossa.bersaglio];
        if (!o || !CO.trova(o, 'afferrato').some((x) => x.fonte === c.id)) return ko('bersaglio_non_valido');
        CO.togli(o, 'afferrato', c.id);
        emetti(s, eventi, { tipo: 'libero', id: o.id, testo: `${c.nome} lascia andare ${o.nome}.` });
        return ok(eventi);
      }
      case 'aiuto': {
        if (!s.turno.azione) return ko('nessuna_azione');
        const bers = s.creature[mossa.bersaglio];
        if (!bers || bers.lato === c.lato || bers.stato !== 'attivo' || G.distanza(c, bers) > 1) return ko('bersaglio_non_valido');
        s.turno.azione = false;
        s.turno.attacchiRimasti = 0;
        CO.aggiungi(bers, 'aiuto', { fonte: c.id, scade: { quando: 'inizio', di: c.id }, dati: { lato: c.lato } });
        emetti(s, eventi, { tipo: 'aiuto', id: c.id, a: bers.id, testo: `${c.nome} distrae ${bers.nome}: il prossimo alleato che lo attacca ha vantaggio.` });
        return ok(eventi);
      }
      case 'nascondi':
        return nascondi(s, c, eventi, rng);
      case 'ricarica':
        return usaRicarica(s, c, eventi, rng);
      case 'prepara': {
        if (!s.turno.azione) return ko('nessuna_azione');
        const a = (c.attacchi || []).find((x) => x.id === mossa.attacco) || (c.attacchi || [])[0];
        if (!a) return ko('nessun_attacco');
        s.turno.azione = false;
        s.turno.attacchiRimasti = 0;
        c.preparato = { attacco: a.id };
        emetti(s, eventi, { tipo: 'prepara', id: c.id, testo: `${c.nome} aspetta: colpirà il primo nemico che entra in portata.` });
        return ok(eventi);
      }
      case 'fine':
        passa(s, eventi, rng);
        return ok(eventi);
      default:
        return ko('mossa_sconosciuta');
    }
  }

  function chiudi(s) {
    for (const c of lista(s)) {
      if (c.lato !== 'pg' || !c.ref) continue;
      c.ref.hp = c.hp;
      c.ref.stato = c.stato === 'attivo' ? 'ok' : c.stato;
      c.ref.morte = { ...(c.morte || { successi: 0, fallimenti: 0 }) };
      if (Number.isFinite(c.san)) c.ref.san = c.san;
      if (Array.isArray(c.follieIndefinite)) c.ref.follieIndefinite = [...c.follieIndefinite];
    }
    return s;
  }

  // quante caselle può ancora fare, e quante ne aveva in tutto questo turno (null se il salvataggio è vecchio)
  function passiTotali(s, c) {
    if (!Number.isFinite(s.turno.movimentoTot)) return null;
    return Math.floor(s.turno.movimentoTot / moltiplicatoreMovimento(s, c));
  }

  function passiDisponibili(s, c) {
    if (CO.velocita(c) === 0 || SP.ferma(c)) return 0;
    allinea(s);
    return Math.floor(passiInTutto(s.turno) / moltiplicatoreMovimento(s, c));
  }

  // luoghi a stanze: quanto lontano si arriva spendendo al massimo un'azione sola
  function passiVicini(s, c) {
    const t = s.turno;
    return t.azioni ? Math.floor((t.movimento || t.corsa) / moltiplicatoreMovimento(s, c)) : passiDisponibili(s, c);
  }

  const SQ_COMBAT5E = { AZIONI, dueAzioni, passiVicini, infliggi, lanciata, creaScontro, primoGiro, attivo, blocco, fineBlocco, conAttivo, passaA, azione, chiudi, vistoDa, cdManovra, passiDisponibili, passiTotali, controllaFine };

  if (isNode) module.exports = SQ_COMBAT5E;
  else root.SQ_COMBAT5E = SQ_COMBAT5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
