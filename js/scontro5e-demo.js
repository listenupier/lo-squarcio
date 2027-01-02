/* Baratro — Demo dello scontro tattico 5e: stato, tocchi a due fasi (anteprima poi azione) e vista per il tabellone.
   Nessun DOM qui: la vista in js/ui.js disegna ciò che restituisce vista(). */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const req = (p, g) => (isNode ? require(p) : root[g]);
  const R5 = req('./dnd5e/rules5e.js', 'SQ_RULES5E');
  const BR = req('./dnd5e/bridge.js', 'SQ_BRIDGE5E');
  const CR = req('./dnd5e/creatura5e.js', 'SQ_CREATURA5E');
  const G = req('./dnd5e/griglia5e.js', 'SQ_GRIGLIA5E');
  const DN = req('./dnd5e/danno5e.js', 'SQ_DANNO5E');
  const CB = req('./dnd5e/combat5e.js', 'SQ_COMBAT5E');
  const GU = isNode ? require('./dnd5e/guardia5e.js') : root.SQ_GUARDIA5E;
  const SG = isNode ? require('./dnd5e/segni5e.js') : root.SQ_SEGNI5E;
  const IA = req('./dnd5e/ia-mostri5e.js', 'SQ_IAMOSTRI5E');
  const CO = req('./dnd5e/condizioni5e.js', 'SQ_CONDIZIONI5E');
  const SA = req('./dnd5e/sanita5e.js', 'SQ_SANITA5E');
  const MG = req('./dnd5e/magia5e.js', 'SQ_MAGIA5E');
  const PV = req('./dnd5e/privilegi5e.js', 'SQ_PRIVILEGI5E');
  const DO = req('./dnd5e/doni5e.js', 'SQ_DONI5E');
  const RZ = req('./dnd5e/razze5e.js', 'SQ_RAZZE5E');
  const ST = req('./dnd5e/stanza5e.js', 'SQ_STANZA5E');
  const SR = req('./dnd5e/strati5e.js', 'SQ_STRATI5E');
  const OB = req('./dnd5e/obiettivi5e.js', 'SQ_OBIETTIVI5E');
  const RO = isNode ? require('./dnd5e/roba5e.js') : root.SQ_ROBA5E;
  const ES = req('./dnd5e/esplora5e.js', 'SQ_ESPLORA5E');
  const EN = req('./dnd5e/enigmi5e.js', 'SQ_ENIGMI5E');
  const NV2 = req('./dnd5e/nemici-v2.js', 'SQ_NEMICI5E');
  const D5I = req('./dnd5e/data5e.js', 'SQ_DND5E');
  const ALB = req('./dnd5e/albero5e.js', 'SQ_ALBERO5E');
  const C4 = req('./colpi4.js', 'SQ_COLPI4');

  // Azioni che chiedono un bersaglio: il pulsante sceglie la modalità, poi si tocca il nemico (anteprima, poi conferma)
  const MODI = {
    afferra: { nome: 'Afferra', mossa: { tipo: 'afferra' } },
    spingi_via: { nome: 'Spingi via', mossa: { tipo: 'spingi', modo: 'indietro' } },
    spingi_giu: { nome: 'Butta a terra', mossa: { tipo: 'spingi', modo: 'prono' } },
    aiuto: { nome: 'Aiuta', mossa: { tipo: 'aiuto' } }
  };
  const ERRORI = {
    forma_usata: 'Hai già cambiato forma in questo turno.',
    nessuna_azione: 'Hai già usato l\'azione in questo turno.',
    porta_serrata: 'Non ha maniglia: bisogna lavorare alla serratura.',
    enigma_fermo: 'Hai finito le mosse: serve un\'altra azione.',
    enigma_mossa: 'Così non si può.',
    indizio_al_buio: 'Al buio non si leggono gli indizi.',
    niente_indizi: 'Non avete più indizi.',
    richiamo_attivo: 'Hai già un’evocazione in campo.',
    niente_posto: 'Lì non c\'è posto: scegli una casella libera.',
    prezzo_troppo_alto: 'Ti costerebbe più di quello che hai.',
    niente_fuochi: 'Nessun nemico è accanto a un fuoco.',
    niente_semi: 'Nessun nemico e nessun compagno ferito è accanto a un tuo seme.',
    niente_cariche: 'Nessun nemico ha addosso una carica.',
    niente_coppia: 'Serve un secondo nemico.',
    niente_corda: 'Prima lega due nemici insieme.',
    niente_lacci: 'Nessun nemico è abbastanza vicino a un tuo laccio.',
    casella_occupata: 'Lì non puoi ricomparire: la casella è occupata.',
    non_puo_agire: 'Sei a terra: puoi solo finire il turno.',
    incapacitato: 'Non riesci ad agire.',
    sei_visto: 'Ti vedono: serve un muro che ti copra quasi del tutto.',
    non_sei_a_terra: 'Sei già in piedi.',
    movimento_insufficiente: 'Non ti resta abbastanza movimento per rialzarti.',
    non_sei_afferrato: 'Nessuno ti tiene.',
    velocita_zero: 'Non puoi muoverti: sei bloccato.',
    bersaglio_troppo_grande: 'È troppo grande per te.',
    spinta_impossibile: 'Dietro di lui non c\'è spazio.',
    gia_afferrato: 'Lo stai già tenendo.',
    fuori_portata: 'Devi essergli accanto.',
    bersaglio_non_valido: 'Non è un bersaglio valido.',
    nessuna_azione_bonus: 'Hai già usato l\'azione bonus.',
    copertura_totale: 'Da qui non lo vedi: c\'è un muro o la nebbia.',
    serve_altra_arma_leggera: 'Per la seconda arma serve un\'altra arma leggera.',
    serve_attacco_leggero: 'Prima attacca con un\'arma leggera.',
    potere_finito: 'L\'hai già usato: torna al prossimo scontro.',
    nessuno_vicino: 'Nessun nemico è abbastanza vicino.',
    nessuno_a_portata: 'Nessun compagno lo ha a portata della sua arma.',
    dono_usato: 'L\'hai già usata in questo giro: torna al prossimo.',
    mancano_voci: 'Non hai abbastanza Voci, e di Eco te ne resta troppo poca.',
    hai_ancora_azione: 'Usa prima l\'azione che hai.',
    sei_illeso: 'Non sei ferito.',
    ti_sei_mosso: 'Solo se in questo turno non ti sei ancora mosso.',
    gia_attivo: 'È già attivo.',
    cariche_piene: 'Le tue cariche magiche sono già piene.',
    potere_sconosciuto: 'Non hai questo potere.',
    niente_slot: 'Non hai più cariche magiche per questo incantesimo.',
    fuori_gittata: 'È troppo lontano per questo incantesimo.',
    incantesimo_non_disponibile: 'Questo incantesimo non si può ancora lanciare.',
    incantesimo_sconosciuto: 'Non conosci questo incantesimo.',
    oggetto_usato: 'È già stato usato.',
    nessun_oggetto: 'Nessun oggetto da usare entro 6 caselle.',
    niente_da_zittire: 'Serve contro chi prepara colpi: un capo, o chi ha un attacco speciale.',
    oggetto_lontano: 'Devi starci accanto per usarlo.',
    scegli: 'Scegliete che cosa fare.',
    manca_pezzo: 'Manca ancora qualcosa: cercate nelle altre stanze.'
  };
  const SP = req('./dnd5e/armi-speciali5e.js', 'SQ_SPECIALI5E');
  const NOMI_CONDIZIONE = {
    follia: 'folle', prono: 'a terra', afferrato: 'afferrato', invisibile: 'nascosto', aiuto: 'distratto', trattenuto: 'trattenuto',
    stordito: 'stordito', paralizzato: 'paralizzato', avvelenato: 'avvelenato', accecato: 'accecato', spaventato: 'spaventato',
    benedetto: 'benedetto', guidato: 'guidato', velocizzato: 'veloce', segnato: 'segnato', silenziato: 'senza voce', scudo_magico: 'scudo',
    ira: 'in Ira', mira: 'mira', ispirato: 'ispirato', punizione: 'lama di luce', incitato: 'incitato', innata: 'magia piena', forma: 'forma selvatica', sbilanciato: 'sbilanciato',
    fiaccato: 'intontito', incalzato: 'incalzato', in_guardia: 'in guardia', rallentato: 'rallentato', sanguina: 'sanguina', incatenato: 'incatenato',
    dado_in_piu: 'due dadi', riparato: 'riparato', slancio: 'passi in più', punto_debole: 'punto debole', cresciuto: 'cresciuto', serrato: 'serrato', frastornato: 'frastornato', ingannato: 'ingannato'
  };
  const condizioniDi = (c) => (c.condizioni || []).map((x) => NOMI_CONDIZIONE[x.id] || x.id)
    .filter((v, i, a) => a.indexOf(v) === i);
  const MAP = req('./mapgen.js', 'SQ_MAPGEN');

  const MAX_LOG = 40;
  const lista = (demo) => Object.values(demo.scontro.creature);

  const DANNI_ARCANI = new Set(['fuoco', 'freddo', 'fulmine', 'acido', 'necrotico', 'radioso', 'psichico', 'forza', 'tuono']);
  const stileVfxDa = (e) => {
    if (e.tipo === 'cura') return 'cura';
    if (e.tipo === 'scudo' || e.tipo === 'buff') return 'scudo';
    if (e.tipo === 'incantesimo' || DANNI_ARCANI.has(e.tipoDanno)) return 'arcano';
    const spec = SP.def(e.attacco);
    const arma = e.attacco && D5I && D5I.ARMI && D5I.ARMI[spec ? spec.base : e.attacco];
    if (e.distanza || e.gittata || (arma && arma.tipo === 'distanza')) return 'arco';
    return 'lama';
  };
  // che cosa si vede partire e arrivare (js/colpi4.js): arma, magia o attacco del nemico, e da quanto lontano
  function colpoDa(e, s) {
    if (!C4) return null;
    const chi = s && s.creature && s.creature[e.da], spec = e.attacco && SP.def(e.attacco);
    const arma = spec ? spec.base : e.attacco, D = D5I || {};
    return C4.aspetto({
      tipoDanno: e.tipoDanno, dist: e.dist || 1, addosso: e.tipo === 'danno',
      attacco: chi && (chi.attacchi || []).find((a) => a.id === e.attacco),
      arma: D.ARMI && D.ARMI[arma] ? arma : null, magia: e.tipo === 'incantesimo' ? (D.INCANTESIMI || {})[e.attacco] : null
    });
  }
  // la mossa sulla mappa: da dove, per quali caselle, e in che modo (a piedi, spinto, sparito e ricomparso)
  function passoDa(e) {
    if (e.tipo === 'muovi' && e.da && e.via && e.via.length) return { tipo: 'passo', a: e.id, da: e.da, via: e.via, modo: 'piedi' };
    if (e.tipo === 'spingi' && e.spinto) return { tipo: 'passo', a: e.a, da: e.spinto.da, via: e.spinto.via, modo: 'spinta', chi: e.da };
    if (e.tipo === 'sbalzo') return { tipo: 'passo', a: e.a, da: e.da, via: e.via, modo: 'spinta', chi: e.chi };
    if (e.tipo === 'teletrasporto' && e.da) return { tipo: 'passo', a: e.id, da: e.da, via: [[e.x, e.y]], modo: 'lampo' };
    return null;
  }
  // Eventi strutturati per la grafica (numeri di danno, tiri): id progressivo, solo i tipi che servono
  function evStrutturato(e, s) {
    if (['attacco', 'opportunita', 'preparato', 'risposta', 'incantesimo'].includes(e.tipo) && typeof e.colpito === 'boolean') {
      return { tipo: e.colpito ? 'colpo' : 'mancato', a: e.a, da: e.da, inflitti: e.inflitti || 0, crit: Boolean(e.crit), colpito: e.colpito,
        tiro: e.tiro, dadiDanno: e.dadiDanno || [], tipoDanno: e.tipoDanno || null, stileVfx: stileVfxDa(e), colpo4: colpoDa(e, s), ...(e.colpito ? {} : { difesa: e.difesa || 'vuoto' }) };
    }
    if (e.tipo === 'salvezza' && e.tiro) return { tipo: 'salvezza', a: e.id, inflitti: 0, crit: false, colpito: !e.ok, tiro: e.tiro, stileVfx: 'arcano' };
    if (e.tipo === 'danno') return { tipo: 'colpo', a: e.a, da: e.da, inflitti: e.inflitti || 0, crit: false, colpito: true, stileVfx: stileVfxDa(e), colpo4: colpoDa(e, s) };
    if (e.tipo === 'cura') return { tipo: 'cura', a: e.id, inflitti: e.cura || 0, crit: false, colpito: true, stileVfx: 'cura' };
    // gesti da far vedere sulla mappa: mosse, poteri di classe, chi lancia una magia
    if (e.tipo === 'scatto' || e.tipo === 'disimpegno' || e.tipo === 'schivata') return { tipo: 'gesto', a: e.id, gesto: e.tipo };
    if (e.tipo === 'buff' && e.potere) return { tipo: 'gesto', a: e.id, potere: e.potere, su: e.su || e.id };
    if (e.tipo === 'incantesimo' && e.spell) {
      const sp = (D5I && D5I.INCANTESIMI[e.spell]) || {};
      // le magie con tiro per colpire partono dopo il dado; le altre si vedono subito, dove cadono
      return { tipo: 'gesto', a: e.id, magia: e.spell, su: e.su || e.id, ...(e.su && ['ts', 'automatico'].includes(sp.tipo) ? { colpo4: C4 && C4.aspetto({ magia: sp, dist: distanzaDi(s, e.id, e.su) }) } : {}),
        ...(sp.area ? { zona: { area: sp.area, cella: e.cella || e.da } } : {}) };
    }
    if (e.tipo === 'spingi' || e.tipo === 'afferra') return { tipo: 'gesto', a: e.da, su: e.a, manovra: e.riuscito ? 'spintone' : 'resiste' };
    if (e.tipo === 'morte') return { tipo: 'morte', a: e.id, inflitti: 0, crit: false, colpito: true };
    if (e.parola) return { tipo: 'parola', a: e.id, parola: e.parola, inflitti: 0, crit: false, colpito: true };
    if (e.tipo === 'turno') return { tipo: 'turno', a: e.id, inflitti: 0, crit: false, colpito: true };
    return null;
  }
  const distanzaDi = (s, a, b) => (s && s.creature[a] && s.creature[b] ? Math.max(1, G.distanza(s.creature[a], s.creature[b])) : 1);
  // quello che si sente e non viene da un colpo (js/suoni.js): il nome del suono, o niente
  const SUONO_PAROLA = { 'si prepara': 'annuncio', 'punto debole': 'punto_debole', 'ti sentono': 'rumore', lanterna: 'lanterna' };
  function suonoDi(e, s) {
    if (e.tipo === 'tratto') return SUONO_PAROLA[e.parola] || null;
    if (e.tipo === 'ts_morte' || e.tipo === 'corrente') return e.tipo;
    if (e.tipo === 'cade') return s && s.creature[e.id] && s.creature[e.id].lato === 'pg' ? 'a_terra' : null;
    if (e.tipo === 'nascondi') return e.riuscito && s && s.regola === 'nebbia' ? 'nebbia' : null;
    if (e.tipo === 'fine') return e.obiettivo ? 'obiettivo' : null;
    return null;
  }
  function aggiungiLog(demo, eventi) {
    if (!demo.eventi) demo.eventi = [];
    for (const e of eventi || []) {
      if (e.testo) demo.log.push(e.testo);
      const suono = suonoDi(e, demo.scontro);
      for (const x of [evStrutturato(e, demo.scontro), passoDa(e), suono && { tipo: 'suono', suono, a: e.id }]) {
        if (!x) continue;
        const ult = demo.eventi.length ? demo.eventi[demo.eventi.length - 1].id : 0;
        // una parola («si rialza», «avvelenato») o un suono aspettano il dado che li ha causati: «dopo» è quel tiro
        const tiro = (x.tipo === 'parola' || x.tipo === 'suono' || x.tipo === 'passo' || (x.tipo === 'colpo' && !x.tiro)) && [...demo.eventi].reverse().find((y) => y.tiro);
        demo.eventi.push({ id: ult + 1, ...x, ...(tiro ? { dopo: tiro.id } : {}) });
      }
    }
    if (demo.log.length > MAX_LOG) demo.log.splice(0, demo.log.length - MAX_LOG);
    if (demo.eventi.length > 60) demo.eventi.splice(0, demo.eventi.length - 60);
  }

  function celleLibere(mappa, preferite, n, occupate) {
    const out = [];
    const prova = (c) => {
      const k = G.chiave(c.x, c.y);
      if (out.length < n && G.libera(mappa, c.x, c.y) && !occupate.has(k)) {
        occupate.add(k);
        out.push({ x: c.x, y: c.y });
      }
    };
    (preferite || []).forEach(prova);
    // finiti i posti segnati si resta dalla stessa parte: la casella più vicina a quelli, meglio se non attaccata a chi c'è già
    const base = (preferite || []).length ? preferite : [{ x: 0, y: 0 }];
    const cx = base.reduce((t, c) => t + c.x, 0) / base.length, cy = base.reduce((t, c) => t + c.y, 0) / base.length;
    const attaccata = (c) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => occupate.has(G.chiave(c.x + dx, c.y + dy)));
    // ci si allarga di fianco, mai verso gli altri: nelle stanze grandi farsi avanti pesa il doppio (chi parte dal fondo si allarga in orizzontale)
    const grande = mappa.cols >= 12 && mappa.partenza, giu = mappa.partenza === 'fondo', k = grande ? 2 : 1;
    const costo = (c) => (giu ? Math.abs(c.y - cy) * k + Math.abs(c.x - cx) / 2 : Math.abs(c.x - cx) * k + Math.abs(c.y - cy) / 2) + (attaccata(c) ? 1.5 : 0);
    while (out.length < n) {
      let meglio = null;
      for (let y = 0; y < mappa.rows; y++) for (let x = 0; x < mappa.cols; x++) {
        if (!G.libera(mappa, x, y) || occupate.has(G.chiave(x, y))) continue;
        const v = costo({ x, y });
        if (!meglio || v < meglio.v - 1e-9) meglio = { x, y, v };
      }
      if (!meglio) break;
      prova(meglio);
    }
    return out;
  }

  // Nemici dello strato: i comuni v2 (3 per strato). Con {legacy:true} i vecchi mostri di data.js, solo per i test di confronto.
  function mostriDelloStrato(strato, opts = {}) {
    if (!opts.legacy) return NV2.comuni(Math.max(0, Math.min(11, strato)));
    const M = ((root.SQ_DATA || (isNode && require('./data.js'))) || {}).MOSTRI || {};
    let pool = Object.keys(M).filter((k) => M[k].s === strato && !M[k].elite);
    if (!pool.length) pool = Object.keys(M).filter((k) => !M[k].elite);
    return pool.map((k) => ({ id: k, ...M[k] }));
  }

  function giocaMostri(demo, rng) {
    for (let i = 0; i < 50 && !demo.scontro.finito; i++) {
      const c = CB.attivo(demo.scontro);
      if (c.lato !== 'pg' || c.alleato) aggiungiLog(demo, IA.giocaTurno(demo.scontro, { rng }));
      else if (SA.automatico(c)) aggiungiLog(demo, SA.turnoFolle(demo.scontro, { rng }));
      else break;
    }
  }

  /* L'eroe di chi si è staccato dal tavolo: gioca da solo, semplice e prudente, finché il giocatore non rientra.
     Niente poteri e magie con cariche (sono di chi gioca), tranne curare un compagno a terra. */
  function giocaAssente(demo, rng) {
    const s = demo.scontro, c = CB.attivo(s);
    if (s.finito || !c || c.lato !== 'pg' || c.alleato) return;
    const fai = (m) => {
      const r = CB.azione(s, m, { rng }); aggiungiLog(demo, r.eventi);
      const p = r.ok && !s.finito && CB.attivo(s) === c && GU.consiglia(s, c); // un colpo pieno non si spreca
      if (p) aggiungiLog(demo, CB.azione(s, { tipo: 'pieno', id: p }, { rng }).eventi);
      return r.ok;
    };
    const mio = () => !s.finito && CB.attivo(s) === c && c.stato === 'attivo';
    const tutte = () => Object.values(s.creature);
    const vie = () => { const r = G.raggiungibili(s.mappa, tutte(), c, CB.passiDisponibili(s, c)); return { r, celle: [...r].map(([k, v]) => { const [x, y] = k.split(',').map(Number); return { x, y, costo: v.costo }; }).filter((q) => !ST.preso(s, c, q) && !SG.brucia(s, q.x, q.y)) }; };
    if (mio() && !CO.incapacitato(c)) {
      if (!c.guardia && c.ca >= 16 && GU.guardie(s, c).some((g) => g.id === 'contrattacca')) fai({ tipo: 'guardia', id: 'contrattacca' });
      if (CO.ha(c, 'prono')) fai({ tipo: 'rialzati' });
      if (ST.preso(s, c)) { const q = vie().celle.sort((a, b) => a.costo - b.costo)[0]; if (q) fai({ tipo: 'muovi', a: { x: q.x, y: q.y } }); }
      const aTerra = tutte().find((o) => o.lato === 'pg' && ['privo_di_sensi', 'stabilizzato'].includes(o.stato));
      if (mio() && aTerra) {
        const cura = MG.elenco(s, c).filter((e) => e.ok && e.bersaglio === 'alleato' && D5I.INCANTESIMI[e.id].cura && G.distanza(c, aTerra) <= Math.max(1, D5I.INCANTESIMI[e.id].gittata)).sort((a, b) => a.livello - b.livello)[0];
        if (cura) fai({ tipo: 'incantesimo', id: cura.id, bersaglio: aTerra.id, x: aTerra.x, y: aTerra.y });
      }
      const O = s.obiettivo && !s.obiettivo.perso ? s.obiettivo : null;
      if (mio() && s.esplora && s.esplora.giu) { // chi va tenuto in piedi è a terra: prima si corre a rialzarlo
        const p = tutte().find((o) => o.protetto), su = () => { const g = ES.gesti(s, c).find((x) => x.tipo === 'solleva'); return Boolean(g && s.turno.azione && fai({ tipo: 'solleva', id: g.id })); };
        if (p && !su()) { const q = vie().celle.filter((o) => G.distanza(o, p) <= 1).sort((a, b) => a.costo - b.costo)[0]; if (q && fai({ tipo: 'muovi', a: { x: q.x, y: q.y } })) su(); }
      }
      if (mio() && s.esplora) esploraDaSolo(demo, c, fai, mio, rng);
      const corre = O && O.tipo === 'raggiungi', arrivato = (q) => O.celle.some((z) => z.x === q.x && z.y === q.y);
      if (mio() && corre && !arrivato(c)) {
        const lontano = (q) => Math.min(...O.celle.map((z) => G.distanza(z, q)));
        const q = vie().celle.sort((a, b) => lontano(a) - lontano(b) || a.costo - b.costo)[0];
        if (q && lontano(q) < lontano(c)) fai({ tipo: 'muovi', a: { x: q.x, y: q.y } });
      }
      const mio1 = mio() && s.esplora && !RO.inMano(s, c).length && RO.mucchio(s)[0];
      if (mio1) fai({ tipo: 'spartisci', id: mio1.id });
      if (mio() && s.esplora) for (const g of ES.gesti(s, c)) { // cose in mano: l'unguento a chi sta male, l'olio addosso al mostro
        const x = g.tipo === 'usa' && RO.inMano(s, c).find((r) => r.id === g.id);
        if (x && s.turno.azione && !ES.daEludere(s, c) && (['olio', 'frutto'].includes(x.che) || tutte().some((o) => o.lato === 'pg' && G.distanza(o, c) <= 1 && (x.che === 'unguento' ? o.hp <= o.hpMax * 0.5 : o.san <= o.sanMax * 0.6)))) { fai({ tipo: 'usa', id: g.id }); break; }
      }
      const conCosa = (da, o) => { const a = attaccoUtile(da, o, s.mappa), t = trucchettoMigliore(s, da, o, a); return t ? { tipo: 'incantesimo', id: t.id, bersaglio: o.id, x: o.x, y: o.y } : a ? { tipo: 'attacca', bersaglio: o.id, attacco: a.id } : null; };
      let mosso = false;
      for (let k = 0; k < 10 && mio() && (s.turno.azione || s.turno.attacchiRimasti > 0); k++) {
        const { visibilita } = visibilitaPg(demo);
        const nemici = tutte().filter((o) => o.lato !== 'pg' && o.stato === 'attivo' && mostrato(demo, visibilita, o))
          .sort((a, b) => (O && O.tipo === 'interrompi' ? (b.id === O.chi) - (a.id === O.chi) : 0) || ST.farebbePagare(a) - ST.farebbePagare(b) || a.hp - b.hp || G.distanza(a, c) - G.distanza(b, c));
        const mossa = nemici.map((o) => conCosa(c, o)).find(Boolean) || nemici.map((o) => { const a = lancio(s, c, o); return a && { tipo: 'attacca', bersaglio: o.id, attacco: a.id }; }).find(Boolean);
        if (mossa) { if (fai(mossa)) continue; break; }
        if (mosso || (corre && arrivato(c)) || !CB.passiDisponibili(s, c)) break;
        mosso = true;
        const { r, celle } = vie();
        const vicini = nemici.slice().sort((a, b) => G.distanza(a, c) - G.distanza(b, c));
        const q = celle.filter((p) => vicini.some((o) => conCosa({ ...c, x: p.x, y: p.y }, o)))
          .sort((a, b) => opportunitaLungo(demo, c, G.percorso(r, a)).length - opportunitaLungo(demo, c, G.percorso(r, b)).length || a.costo - b.costo)[0]
          || (vicini[0] || tutte().find((o) => o.lato !== 'pg' && o.stato === 'attivo') ? IA.passoVerso(s, c, vicini[0] || tutte().find((o) => o.lato !== 'pg' && o.stato === 'attivo'), r) : null);
        if (!q || ST.preso(s, c, q) || !fai({ tipo: 'muovi', a: { x: q.x, y: q.y } })) break;
      }
      // luoghi a stanze: l'azione rimasta serve a non spaventarsi, poi a rimettersi in sesto
      for (let k = 0; k < 2 && mio() && s.esplora && s.turno.azione; k++) {
        const g = ES.gesti(s, c), quale = ['solleva', 'spegni', 'copri', 'occhi', 'cura', 'respira'].map((t) => g.find((x) => x.tipo === t)).find(Boolean);
        if (!quale || !fai({ tipo: quale.tipo, id: quale.id })) break;
      }
      if (mio() && s.turno.azione) fai({ tipo: 'schivata' });
    }
    if (!s.finito && CB.attivo(s) === c) bottone(demo, 'fine', { rng });
  }

  /* L'eroe che gioca da solo in un luogo a stanze: fa quello che ha accanto, poi va verso la meta più vicina.
     Con un nemico in campo pensa prima a quello, a meno che non sia già accanto alla grata. */
  function esploraDaSolo(demo, c, fai, mio) {
    const s = demo.scontro, chiuso = (o) => !G.raggiungibili(s.mappa, [], c, s.mappa.cols * s.mappa.rows * 2).has(G.chiave(o.x, o.y)), pericolo = () => lista(demo).some((o) => o.lato !== 'pg' && o.stato === 'attivo' && !chiuso(o)); // dietro una porta chiusa non fa paura
    for (let k = 0; k < 8 && mio(); k++) {
      if (ES.salvabile(s, c) && fai({ tipo: 'indizio' })) continue;
      if (s.turno.azione && !ES.daEludere(s, c) && ES.gesti(s, c).some((g) => g.tipo === 'prendi') && fai({ tipo: 'prendi', id: '' })) continue;
      if (s.turno.azione && ES.sommerse(s).length > 1 && ES.gesti(s, c).some((g) => g.tipo === 'rintocca') && fai({ tipo: 'rintocca', id: '' })) continue;
      const meta = ES.cose(s).find((o) => o.tipo === 'meta' && o.pronta && ES.accanto(c, o.celle));
      if (meta && s.turno.azione) { if (fai({ tipo: 'esamina', id: meta.id })) continue; return; }
      if (pericolo()) { // un'azione serve per colpire; con l'altra, se niente lo tiene, si può ancora cercare
        const lì = s.turno.azioni > 1 && !ES.daEludere(s, c) && ES.cose(s).find((o) => o.segnato && ES.accanto(c, o.celle));
        if (lì && fai({ tipo: 'esamina', id: lì.id })) continue;
        const via = (ES.mete(s)[0] || [])[0]; // quando basta arrivare, prima si arriva e poi si colpisce
        if (!(via && via.tipo === 'arrivo' && s.turno.azione)) return;
      }
      const passi = CB.passiDisponibili(s, c), raggiunte = G.raggiungibili(s.mappa, lista(demo), c, passi);
      let fatto = false;
      for (const gruppo of ES.mete(s)) {
        if (gruppo[0] && gruppo[0].tipo === 'arrivo') { // ci si deve stare sopra
          const li = (q) => gruppo[0].celle.some((z) => z.x === q.x && z.y === q.y);
          if (li(c)) break;
          const tutte = G.raggiungibili(s.mappa, lista(demo), c, 999), fine = [...tutte].map(([k, v]) => { const [x, y] = k.split(',').map(Number); return { x, y, costo: v.costo }; }).filter(li).sort((a, b) => a.costo - b.costo)[0];
          const via = fine ? G.percorso(tutte, fine) : [], q = via.slice().reverse().find((z) => raggiunte.has(G.chiave(z.x, z.y)));
          if (q) { fatto = fai({ tipo: 'muovi', a: { x: q.x, y: q.y } }); break; }
          continue;
        }
        const qui = gruppo.find((o) => ES.accanto(c, o.celle) && s.turno.azione);
        if (qui && qui.tipo === 'porta' && s.turno.azioni > 1 && ES.gesti(s, c).some((g) => g.tipo === 'origlia' && g.id === qui.id)) fai({ tipo: 'origlia', id: qui.id });
        if (qui) { fatto = fai(qui.tipo === 'porta' ? { tipo: 'apri', id: qui.id } : qui.tipo === 'persona' ? { tipo: 'parla', id: qui.id, via: qui.domande[0].i } : { tipo: 'esamina', id: qui.id, ...(qui.tipo === 'scelta' ? { via: Math.max(0, qui.vie.findIndex((v) => ES.viaPer(s, c, v))) } : {}) }); break; }
        const verso = gruppo.filter((o) => !ES.accanto(c, o.celle)).map((o) => vicinoA(s, c, o.celle, raggiunte)).filter(Boolean).sort((a, b) => a.quanto - b.quanto)[0];
        if (verso) { fatto = fai({ tipo: 'muovi', a: { x: verso.x, y: verso.y } }); break; }
      }
      if (!fatto) break;
    }
    // non resta altro da fare: se c'è un rompicapo a portata di mano, l'azione va lì
    const o = mio() && s.turno.azione && ES.cose(s).find((q) => q.tipo === 'enigma' && ES.accanto(c, q.celle));
    if (!o || !fai({ tipo: 'enigma', id: o.id })) return;
    for (let k = 0; k < 8 && mio(); k++) { const x = ES.enigmaDi(s, c, o.id), m = x && x.passi && !x.e.fatto && EN.prossima(x.e); if (!m || !fai({ tipo: 'enigma', id: o.id, m })) return; }
  }

  const ORDINE_ARCHETIPI = ['muro', 'ombra', 'corda', 'scintilla', 'segnato'];
  // Livello del gruppo atteso per strato (tarato con le simulazioni, vedi test/bilanciamento)
  const LIVELLO_PER_STRATO = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const livelloPerStrato = (strato) => LIVELLO_PER_STRATO[Math.max(0, Math.min(LIVELLO_PER_STRATO.length - 1, strato))];
  // I nemici seguono i giocatori in partita. Dal sesto in poi non aumentano: diventano più forti (tempra), così il giro non si allunga
  const mostriPerGiocatori = (n) => Math.max(2, Math.min(6, n + 1));

  // Eco: vede solo ciò che la luce dei PG mostra (o chi gli sta addosso). Si ricollega a ogni caricamento.
  function collegaSanita(demo) {
    SA.collega(demo.scontro, { vede: (s, p, m) => m.stato === 'attivo' && visibile(demo, visibilitaPg(demo).visibilita, m) &&
      G.copertura(s.mappa, [], p, m).livello < 3 });
  }

  function avvia({ strato = 0, seed = 1, giocatori = 2, archetipi = null, livello = null, nMostri = null, cols = null, rows = 9, vitaMostri = 1, capo = false, rng = Math.random } = {}) {
    archetipi = archetipi || ORDINE_ARCHETIPI.slice(0, Math.max(1, Math.min(5, giocatori)));
    nMostri = nMostri || mostriPerGiocatori(archetipi.length);
    cols = cols || (archetipi.length >= 5 ? 14 : 12); // come in partita: in tanti la stanza si allarga
    livello = livello || livelloPerStrato(strato);
    const mappa = MAP.generaStanza({ strato, seed, cols, rows });
    const occupate = new Set();
    const postiPg = celleLibere(mappa, mappa.spawnPg, archetipi.length, occupate);
    const postiM = celleLibere(mappa, mappa.spawnMostri, nMostri, occupate);
    const creature = archetipi.map((a, i) => CR.daPg(R5.creaDaArchetipo(a, { id: `pg_${a}`, livello }), postiPg[i]));
    const pool = mostriDelloStrato(strato);
    postiM.forEach((pos, i) => {
      const m = capo && !i ? NV2.capo(Math.max(0, Math.min(11, strato))) : pool[Math.floor(rng() * pool.length)];
      const scheda = m.v2 ? m : BR.convertiMostroLegacy(m, strato);
      const c = CR.daMostro(scheda, pos, `m${i + 1}`);
      c.nome = postiM.length > 1 && !(capo && !i) ? `${scheda.nome} ${i + 1}` : scheda.nome;
      if (vitaMostri !== 1) { c.hpMax = Math.max(1, Math.round(c.hpMax * vitaMostri)); c.hp = c.hpMax; }
      creature.push(c);
    });
    const demo = {
      scontro: CB.creaScontro({ mappa, creature, rng }),
      selezione: null,
      modo: null,
      log: ['Lo scontro comincia. Tira l\'iniziativa.'],
      messaggio: ''
    };
    SR.imposta(demo.scontro);
    collegaSanita(demo);
    aggiungiLog(demo, SA.controlla(demo.scontro, { rng }));
    giocaMostri(demo, rng);
    return demo;
  }

  function probabilita(att, bers, attacco, creature, mappa) {
    const f = DN.fontiVantaggio(att, bers, attacco, { creature });
    const cop = mappa ? G.copertura(mappa, creature, att, bers) : { livello: 0, bonusCa: 0 };
    if (cop.livello && cop.livello < 3) f.motivi = f.motivi.concat(`copertura ${cop.nome} (+${cop.bonusCa} alla Classe Armatura)`);
    const serve = bers.ca + DO.difesa(bers) + RZ.difesa(bers, creature) + (cop.livello < 3 ? cop.bonusCa : 0) + SP.caInPiu(bers, creature, attacco) - attacco.bonus - SP.fora(att, bers, attacco);
    const p = Math.min(0.95, Math.max(0.05, (21 - serve) / 20));
    let out = p;
    if (f.vantaggio && !f.svantaggio) out = 1 - (1 - p) ** 2;
    else if (f.svantaggio && !f.vantaggio) out = p * p;
    return { probabilita: Math.round(out * 100) / 100, motivi: f.motivi };
  }

  // Seconda arma leggera come azione bonus, se l'azione Attacco ha già usato un'arma leggera
  // si può tirare da qui con quest'arma da lontano
  const aTiro = (a, d, mappa, att, bers) => a.tipo === 'distanza' && a.gittata && d <= a.gittata[1] && !(mappa && G.copertura(mappa, [], att, bers).livello === 3);

  function attaccoSecondaArma(s, att, bers) {
    if (!s.turno.bonus || !s.turno.leggeraUsata) return null;
    const d = G.distanza(att, bers);
    return (att.attacchi || []).find((a) => a.leggera && a.id !== s.turno.leggeraUsata && (a.tipo === 'mischia' ? d <= (a.portata || 1) : aTiro(a, d, s.mappa, att, bers))) || null;
  }

  // prima l'arma che si tiene in mano, se arriva; da vicino un arco cede il posto a una lama, se c'è
  function attaccoUtile(att, bers, mappa) {
    const d = G.distanza(att, bers), mano = SP.inMano(att);
    if (mano && mano.tipo === 'mischia' && d <= (mano.portata || 1)) return mano;
    if (mano && (d > 1 || SP.tiroPulito(att, mano)) && aTiro(mano, d, mappa, att, bers)) return mano;
    const mis = (att.attacchi || []).find((a) => a.vicino && d <= 1) || (att.attacchi || []).find((a) => a.tipo === 'mischia' && d <= (a.portata || 1));
    if (mis) return mis;
    if (mappa && G.copertura(mappa, [], att, bers).livello === 3) return null;
    return (att.attacchi || []).find((a) => a.tipo === 'distanza' && a.gittata && d <= a.gittata[1]) || null;
  }

  // lanciare l'arma che si ha in mano: solo a chi non si riesce a raggiungere in questo turno
  function lancio(s, att, bers) {
    const a = SP.inMano(att), d = G.distanza(att, bers);
    if (!a || a.tipo !== 'mischia' || !a.gittata || d > a.gittata[0] || G.copertura(s.mappa, [], att, bers).livello === 3) return null;
    const celle = [...G.raggiungibili(s.mappa, Object.values(s.creature), att, CB.passiDisponibili(s, att)).keys()].map((k) => { const [x, y] = k.split(',').map(Number); return { x, y }; });
    return celle.some((p) => !ST.preso(s, att, p) && G.distanza(p, bers) <= (a.portata || 1)) ? null : CB.lanciata(a, d);
  }

  function visibilitaPg(demo) {
    const s = demo.scontro;
    const luci = lista(demo).filter((c) => c.lato === 'pg' && c.stato === 'attivo')
      .map((c) => ({ x: c.x, y: c.y, raggioChiara: c.luce ? 5 : 2, raggioPenombra: Math.max(c.luce ? 9 : 4, c.scurovisione || 0) }));
    const visibilita = MAP.calcolaVisibilita(s.mappa, luci);
    // scontri a stanze: una stanza scoperta la vedono tutti, una chiusa nessuno
    if (s.esplora) for (let y = 0; y < s.mappa.rows; y++) for (let x = 0; x < s.mappa.cols; x++) { const i = y * s.mappa.cols + x; visibilita[i] = ES.scoperta(s, x, y) ? Math.max(1, visibilita[i]) : 0; }
    return { luci, visibilita };
  }

  /* luoghi a stanze: il primo mostro da eludere lungo la strada, con le probabilità; null se nessuno la sbarra */
  function eludiLungo(s, c, percorso) {
    let prev = { x: c.x, y: c.y };
    for (const p of percorso) {
      const x = ES.daEludere(s, c, (e) => { const a = (e.attacchi || []).find((q) => q.tipo === 'mischia'), port = a ? a.portata || 1 : 1; return G.distanza(e, prev) <= port && G.distanza(e, p) > port; });
      if (x) return x;
      prev = p;
    }
    return null;
  }
  function opportunitaLungo(demo, c, percorso) {
    if (demo.scontro.turno.disimpegno) return [];
    if (demo.scontro.esplora) { const x = eludiLungo(demo.scontro, c, percorso); return x ? [x.nome] : []; }
    const nomi = [];
    let prev = { x: c.x, y: c.y };
    const usate = new Set();
    for (const p of percorso) {
      for (const e of lista(demo)) {
        if (e.lato === c.lato || e.stato !== 'attivo' || !e.reazione || usate.has(e.id)) continue;
        const a = (e.attacchi || []).find((x) => x.tipo === 'mischia');
        if (!a) continue;
        const port = a.portata || 1;
        if (G.distanza(e, prev) <= port && G.distanza(e, p) > port) {
          usate.add(e.id);
          nomi.push(e.nome);
        }
      }
      prev = p;
    }
    return nomi;
  }

  // Visibile se illuminato, oppure accanto a un PG attivo (chi ti sta addosso lo senti anche al buio)
  function visibile(demo, visibilita, o) {
    if (visibilita[o.y * demo.scontro.mappa.cols + o.x] > 0) return true;
    return lista(demo).some((c) => c.lato === 'pg' && c.stato === 'attivo' && G.distanza(c, o) <= 1);
  }

  // Nel primo round i nemici si vedono tutti: sono quelli che vi hanno sorpresi. Poi vale la nebbia di guerra.
  function mostrato(demo, visibilita, o) {
    return visibile(demo, visibilita, o) || (o.lato !== 'pg' && demo.scontro.round <= 1);
  }

  function stessaSelezione(sel, cella, tipo) {
    return sel && sel.x === cella.x && sel.y === cella.y && sel.tipo === tipo;
  }

  // Incantesimo con bersaglio: primo tocco = anteprima, secondo = lancio
  function toccaIncantesimo(demo, c, cella, visto, rng, fine) {
    const s = demo.scontro;
    const id = demo.modo.slice(4);
    const sp = D5I.INCANTESIMI[id];
    const chi = lista(demo).find((o) => o.x === cella.x && o.y === cella.y && (o.stato === 'morto') === (id === 'rinascita'));
    const mod = MG.bersaglioDi(sp);
    if ((mod === 'nemico' || mod === 'alleato') && (!chi || (chi.lato !== c.lato && !visto(chi)) || (mod === 'nemico' ? chi.lato === c.lato : chi.lato !== c.lato))) {
      demo.modo = null;
      demo.selezione = null;
      return fine(`${sp.nome}: annullato.`);
    }
    if (stessaSelezione(demo.selezione, cella, demo.modo)) {
      demo.selezione = null;
      demo.modo = null;
      const r = CB.azione(s, { tipo: 'incantesimo', id, bersaglio: chi && chi.id, x: cella.x, y: cella.y }, { rng });
      aggiungiLog(demo, r.eventi);
      return fine(r.ok ? '' : ERRORI[r.errore] || 'Non si può.');
    }
    if (sp.evocato) {
      const motivo=MG.bloccoRichiamo(s,c,sp,cella);
      if(motivo){demo.selezione=null;return fine(ERRORI[motivo]||ERRORI.niente_posto);}
      demo.selezione={x:cella.x,y:cella.y,tipo:demo.modo,bersaglio:null};
      return fine(sp.nome+' apparirà qui per tre giri. Tocca di nuovo per evocare.');
    }
    if (sp.tipo === 'utilita' && mod === 'cella') {
      demo.selezione = { x: cella.x, y: cella.y, tipo: demo.modo, bersaglio: null };
      return fine(`${sp.nome}: ricompari qui. Tocca di nuovo per lanciare.`);
    }
    if (sp.tipo === 'luogo') {
      const celle = SG.valide(s, c, id, cella.x, cella.y), presi = SG.dentro(s, celle), amici = presi.filter((o) => o.lato === 'pg').map((o) => o.nome);
      if (!celle.length) { demo.selezione = null; return fine(ERRORI.niente_posto); }
      demo.selezione = { x: cella.x, y: cella.y, tipo: demo.modo, bersaglio: null, celle: celle.map(([x, y]) => ({ x, y })) };
      const sopra = presi.filter((o) => o.lato !== 'pg' && visto(o)).map((o) => o.nome).join(', ');
      return fine(`${sp.nome}: ${celle.length} caselle${sopra ? `, con dentro ${sopra}` : ''}${id === 'cenere_viva' && amici.length ? `. Attenzione, brucia anche ${amici.join(', ')}` : ''}. Tocca di nuovo per lanciare.`);
    }
    const a = MG.anteprima(s, c, id, cella);
    const nomi = a.bersagli.map((o) => o.nome).join(', ') || 'nessuno';
    const det = [a.attacco != null ? `per colpire +${a.attacco}` : '', a.cd != null ? `Difficoltà ${a.cd}` : '', a.dannoMedio != null ? `circa ${a.dannoMedio} Sangue` : ''].filter(Boolean).join(', ');
    demo.selezione = { x: cella.x, y: cella.y, tipo: demo.modo, bersaglio: chi && chi.id };
    return fine(`${sp.nome}: colpisce ${nomi}${det ? ` (${det})` : ''}. Tocca di nuovo per lanciare.`);
  }

  // Trucchetto migliore dell'arma contro questo nemico (o l'unico che ci arriva): chi lancia magie tocca il nemico e basta
  function trucchettoMigliore(s, c, bers, attacco) {
    if (!s.turno.azione) return null;
    let migliore = null;
    let valore = 0;
    if (attacco) {
      const pr = probabilita(c, bers, attacco, Object.values(s.creature), s.mappa).probabilita;
      valore = pr * (attacco.danno[0] * (attacco.danno[1] + 1) / 2 + (attacco.danno[2] || 0)) * CR.attacchiPerAzione(c);
    }
    for (const e of MG.elenco(s, c)) {
      const sp = D5I.INCANTESIMI[e.id];
      if (!e.ok || sp.livello !== 0 || !['attacco', 'ts'].includes(sp.tipo) || e.bersaglio !== 'nemico' || !sp.danno) continue;
      if (G.distanza(c, bers) > Math.max(1, sp.gittata)) continue;
      if (sp.id !== 'fiamma_sacra' && G.copertura(s.mappa, Object.values(s.creature), c, bers).livello === 3) continue;
      const t = MG.trucchettoDi(c, sp);
      const p = t.cd ? Math.min(0.95, Math.max(0.05, (t.cd - 1 - CO.bonusTs(bers, sp.ts)) / 20)) : probabilita(c, bers, t.attacco, Object.values(s.creature), s.mappa).probabilita;
      if (p * t.medio > valore) { valore = p * t.medio; migliore = { id: sp.id, sp, p }; }
    }
    return migliore;
  }

  // Potere di classe con bersaglio: primo tocco = anteprima, secondo = uso
  function toccaPotere(demo, c, cella, visto, rng, fine) {
    const s = demo.scontro;
    const id = demo.modo.slice(4);
    const p = PV.trova(c, id);
    const chi = lista(demo).find((o) => o.x === cella.x && o.y === cella.y && o.stato !== 'morto');
    if (!p || !chi || (chi.lato !== c.lato && !visto(chi)) || !PV.valido(s, c, p, chi)) {
      demo.modo = null;
      demo.selezione = null;
      return fine(p ? `${p.nome}: annullato.` : ERRORI.potere_sconosciuto);
    }
    if (stessaSelezione(demo.selezione, cella, demo.modo)) {
      demo.selezione = null;
      demo.modo = null;
      const r = CB.azione(s, { tipo: 'potere', id, bersaglio: chi.id }, { rng });
      aggiungiLog(demo, r.eventi);
      return fine(r.ok ? (r.eventi.find((e) => e.testo) || {}).testo || '' : ERRORI[r.errore] || 'Non si può.');
    }
    demo.selezione = { x: cella.x, y: cella.y, tipo: demo.modo, bersaglio: chi.id };
    return fine(`${p.nome} su ${chi.id === c.id ? 'di te' : chi.nome}: ${p.breve}. Tocca di nuovo per usarlo.`);
  }

  // Oggetto della stanza (argano, bilancia): toccato una volta dice chi colpisce, la seconda si usa. Vale il pulsante, l'oggetto o la sua zona
  function provaOggetto(demo, c, id, rng, fine) {
    const s = demo.scontro;
    const o = ST.elenco(s, c).find((x) => x.id === id);
    const modo = 'ogg:' + id;
    if (!o) return fine(ERRORI.oggetto_usato);
    const chi = o.bersagli.map((t) => (t.id === c.id ? 'te' : t.nome)).join(', ');
    if (!o.ok) {
      demo.modo = null;
      demo.selezione = null;
      return fine(o.motivo === 'oggetto_lontano' ? `${ST.OGGETTI[s.oggetti.find((x) => x.id === id).tipo].nome}: da accanto lo puoi usare, ${o.breve}.` : ERRORI[o.motivo]);
    }
    if (demo.modo === modo) {
      demo.modo = null;
      const r = CB.azione(s, { tipo: 'oggetto', id }, { rng });
      aggiungiLog(demo, r.eventi);
      return fine(r.ok ? (r.eventi[0] || {}).testo || '' : ERRORI[r.errore] || 'Non si può.');
    }
    demo.modo = modo;
    demo.selezione = null;
    return fine(`${o.nome}: ${chi ? `colpisce ${chi}` : 'adesso sotto non c\'è nessuno'}${o.bonus ? ' (azione bonus)' : ''}. Tocca di nuovo per usarlo.`);
  }

  const nAzioni = (n) => `${n} ${n === 1 ? 'azione' : 'azioni'}`;
  // luoghi a stanze: quante azioni costa una strada, oltre ai passi già presi
  const quanteAzioni = (s, c, costo) => { const t = s.turno, molt = Math.max(1, Math.round(passiPieni(s) / Math.max(1, CB.passiDisponibili(s, c)))); return Math.max(0, Math.ceil((costo * molt - t.movimento) / (t.corsa || 1))); };
  const passiPieni = (s) => s.turno.movimento + (s.turno.azioni || 0) * (s.turno.corsa || 0);
  const nPassi = (n) => `${n} ${n === 1 ? 'passo' : 'passi'}`;

  // Primo tocco: percorso, costo e quanti passi restano. Secondo: si va
  function versoCella(demo, c, cella, raggiunte, rng, fine) {
    const s = demo.scontro;
    if (stessaSelezione(demo.selezione, cella, 'muovi')) {
      demo.selezione = null;
      const r = CB.azione(s, { tipo: 'muovi', a: { x: cella.x, y: cella.y } }, { rng });
      aggiungiLog(demo, r.eventi);
      return fine(r.ok ? '' : 'Movimento non possibile.');
    }
    const costo = raggiunte.get(G.chiave(cella.x, cella.y)).costo;
    const percorso = G.percorso(raggiunte, cella);
    const opportunita = opportunitaLungo(demo, c, percorso);
    demo.selezione = { x: cella.x, y: cella.y, tipo: 'muovi', anteprima: { percorso, costo, opportunita } };
    const ingombro = !c.passoLieve && percorso.some((p) => G.difficile(s.mappa, G.chiave(p.x, p.y)));
    const resta = CB.passiDisponibili(s, c) - costo;
    if (s.esplora) {
      const t = s.turno, m = eludiLungo(s, c, percorso), a = quanteAzioni(s, c, costo);
      return fine(`${nPassi(costo)}${ingombro ? ' (il terreno ingombro ne costa due)' : ''}: ${a ? nAzioni(a) : 'già compresi'}${a ? `, poi ${t.azioni - a ? `te ne resta ${t.azioni - a}` : 'non te ne restano'}` : ''}${m ? `. Prima devi eludere ${m.nome}: ${perCento(m.p)}` : ''}. Tocca di nuovo per muoverti.`);
    }
    return fine(`${nPassi(costo)}${ingombro ? ' (il terreno ingombro ne costa due)' : ''}, poi te ne ${resta === 1 ? 'resta 1' : `restano ${resta}`}${ST.preso(s, c, cella) ? '. Attenzione: lì sta per cadere il colpo' : ''}${opportunita.length ? `. Attenzione: uscendo dalla loro portata ti colpiranno al volo ${opportunita.join(', ')}` : ''}. Tocca di nuovo per muoverti.`);
  }

  // Perché lì non si arriva, in numeri
  function troppoLontano(s, c, cella) {
    const hai = CB.passiDisponibili(s, c);
    if (!hai) return 'Hai finito i passi di questo turno.';
    const tutte = G.raggiungibili(s.mappa, Object.values(s.creature), c, 99).get(G.chiave(cella.x, cella.y));
    if (!tutte) return 'Lì non puoi arrivare: la strada è chiusa.';
    const conScatto = s.turno.azione && tutte.costo <= hai + (CB.passiTotali(s, c) || 0);
    return `Servono ${nPassi(tutte.costo)}, te ne ${hai === 1 ? 'resta 1' : `restano ${hai}`}.${conScatto ? ' Con Scatto ci arrivi.' : ''}`;
  }

  // Nemico toccato ma fuori tiro: si propone la casella più vicina da cui colpirlo, e il secondo tocco ci porta
  function avvicinati(demo, c, bers, rng, fine) {
    const s = demo.scontro;
    const raggiunte = G.raggiungibili(s.mappa, lista(demo), c, CB.passiDisponibili(s, c));
    const sel = demo.selezione;
    if (sel && sel.tipo === 'muovi' && sel.verso === bers.id) return versoCella(demo, c, { x: sel.x, y: sel.y }, raggiunte, rng, fine);
    demo.selezione = null;
    const puo = s.turno.azione || s.turno.attacchiRimasti > 0;
    if (!puo) return fine('Hai già usato l\'azione in questo turno.');
    const da = [...raggiunte].map(([k, v]) => { const [x, y] = k.split(',').map(Number); return { x, y, costo: v.costo }; })
      .filter((p) => !ST.preso(s, c, p) && (attaccoUtile({ ...c, x: p.x, y: p.y }, bers, s.mappa)))
      .sort((p, q) => (opportunitaLungo(demo, c, G.percorso(raggiunte, p)).length - opportunitaLungo(demo, c, G.percorso(raggiunte, q)).length) || (p.costo - q.costo) || (p.y - q.y) || (p.x - q.x))[0];
    if (!da) return fine(`${bers.nome} è fuori portata: con i passi che ti restano (${CB.passiDisponibili(s, c)}) non arrivi a colpirlo.`);
    versoCella(demo, c, da, raggiunte, rng, fine);
    demo.selezione.verso = bers.id;
    return fine(`${bers.nome} è lontano. Con ${demo.messaggio.replace(/ Tocca di nuovo per muoverti\.$/, '')} Tocca di nuovo per avvicinarti, poi colpiscilo.`);
  }

  /* ---- Scontri a stanze: porte, punti da esaminare, meta (js/dnd5e/esplora5e.js) ----
     Primo tocco: che cosa si sa e che cosa costa. Secondo: si fa. Da lontano il secondo tocco porta lì accanto. */
  const perCento = (p) => `${Math.round(p * 100)}%`;
  const diRito = (s, c) => { const m = ES.migliore(s, c); return `${D5I.ABILITA[m.ab].nome} ${perCento(ES.probabile(c, m, s))}`; };
  function dilloCosa(s, c, o) {
    if (o.tipo === 'punto') return `${o.nome}: ${D5I.ABILITA[o.ab].nome}, ${perCento(ES.probabile(c, o, s))} di riuscire con calma. In fretta è sicuro, ma l'allarme sale di 2.`;
    if (o.tipo === 'scelta') return `${o.nome}. ${o.testo}`;
    if (o.tipo === 'persona' || o.tipo === 'varco') return `${o.nome}. ${o.chi}`;
    if (o.tipo === 'roba') return `${o.nome}: ${o.d}. Raccogliere costa un'azione.`;
    if (o.tipo === 'enigma') return `${o.nome}. È un rompicapo: un'azione dà ${EN.passi(c, o.ab)} mosse, e il lavoro resta fatto. Premio: ${o.dice}.`;
    if (o.rito) return `${o.nome}: ${o.breve}. ${diRito(s, c)}. Costa un'azione.`;
    return o.pronta ? `${o.nome}: ${o.breve}. Costa un'azione.` : o.senza;
  }
  const passiEnigma = (s, c, o) => (o && o.tipo === 'enigma' ? (ES.enigmaDi(s, c, o.id) || { passi: 0 }).passi : 0);
  function toccaLuogo(demo, c, cella, rng, fine) {
    const s = demo.scontro, qui = (celle) => celle.some((q) => q.x === cella.x && q.y === cella.y);
    const porta = s.esplora.porte.find((p) => !p.aperta && !ES.serratura(s, p) && ES.visibilePorta(s, p) && qui([p])), sopra = lista(demo).some((o) => o.stato !== 'morto' && qui([o])), cosa = !porta && ES.cose(s).find((o) => qui(o.celle) && !(sopra && ['roba', 'varco'].includes(o.tipo)));
    if (!porta && !cosa && ES.pauraIn(s, cella.x, cella.y)) return fine(`${ES.pauraIn(s, cella.x, cella.y).nome}. A fine giro fa paura a chi è entro 3 caselle. Da accanto, coprirla costa un'azione e vale per tutti.`);
    if (!porta && !cosa) return ES.scoperta(s, cella.x, cella.y) ? null : fine('Lì non siete ancora entrati.');
    const celle = porta ? [porta] : cosa.celle, dice = porta ? `La porta è chiusa: aprirla costa un'azione. ${ES.dietro(s, porta)}` : dilloCosa(s, c, cosa);
    if (ES.accanto(c, celle)) {
      const conferma = stessaSelezione(demo.selezione, cella, 'luogo');
      if (conferma) {
        demo.selezione = null;
        const r = CB.azione(s, porta ? { tipo: 'apri', id: porta.id } : cosa.tipo === 'roba' ? { tipo: 'prendi', id: '' } : cosa.tipo === 'varco' ? { tipo: 'varco', id: '' } : { tipo: cosa.tipo === 'enigma' ? 'enigma' : 'esamina', id: cosa.id }, { rng });
        aggiungiLog(demo, r.eventi);
        return fine(r.ok ? r.eventi.filter((e) => e.testo).slice(porta ? 1 : 0).map((e) => e.testo).slice(0, 2).join(' ') : ERRORI[r.errore] || 'Non si può.');
      }
      if (!s.turno.azione && !passiEnigma(s, c, cosa) && !(cosa && cosa.tipo === 'roba' && RO.libero(s))) { demo.selezione = null; return fine(ERRORI.nessuna_azione); }
      if (cosa && cosa.tipo === 'meta' && !cosa.pronta) { demo.selezione = null; return fine(dice); }
      if (cosa && (cosa.tipo === 'scelta' || cosa.tipo === 'persona')) { demo.selezione = null; return fine(`${dice} Scegliete fra i comandi.`); }
      demo.selezione = { x: cella.x, y: cella.y, tipo: 'luogo' };
      return fine(`${dice} Tocca di nuovo per ${porta ? 'aprirla' : cosa.tipo === 'punto' ? 'esaminare' : cosa.tipo === 'enigma' ? 'metterti al lavoro' : cosa.tipo === 'roba' ? 'raccogliere' : cosa.tipo === 'varco' ? 'passare' : 'farlo'}.`);
    }
    const passi = CB.passiDisponibili(s, c), sel = demo.selezione, raggiunte = G.raggiungibili(s.mappa, lista(demo), c, passi);
    if (sel && sel.tipo === 'muovi' && sel.perLuogo === G.chiave(cella.x, cella.y)) return versoCella(demo, c, { x: sel.x, y: sel.y }, raggiunte, rng, fine);
    const q = vicinoA(s, c, celle, raggiunte);
    demo.selezione = null;
    if (!q) return fine(passi ? `${dice} Da qui non ci arrivi.` : `${dice} Hai finito i passi di questo turno.`);
    versoCella(demo, c, q, raggiunte, rng, fine);
    demo.selezione.perLuogo = G.chiave(cella.x, cella.y);
    return fine(`${dice} Tocca di nuovo per ${ES.accanto(q, celle) ? 'andarci accanto' : 'avvicinarti: ci arrivi al prossimo turno'}.`);
  }
  /* la casella da raggiungere adesso per finire accanto a un posto, anche in più turni; null se non c'è strada */
  function vicinoA(s, c, celle, raggiunte) {
    const tutte = G.raggiungibili(s.mappa, Object.values(s.creature), c, s.mappa.cols * s.mappa.rows * 2);
    const meta = [...tutte].map(([k, v]) => { const [x, y] = k.split(',').map(Number); return { x, y, costo: v.costo }; }).filter((q) => ES.accanto(q, celle)).sort((a, b) => a.costo - b.costo || a.y - b.y || a.x - b.x)[0];
    if (!meta) return null;
    const via = G.percorso(tutte, meta);
    for (let i = via.length - 1; i >= 0; i--) if (raggiunte.has(G.chiave(via[i].x, via[i].y))) return { ...via[i], quanto: meta.costo };
    return null;
  }

  function tocca(demo, cella, opts = {}) {
    const rng = opts.rng || Math.random;
    const s = demo.scontro;
    const fine = (messaggio) => {
      demo.messaggio = messaggio;
      return { demo, messaggio };
    };
    if (s.finito) return fine('Lo scontro è finito.');
    const c = CB.attivo(s);
    if (c.lato !== 'pg') return fine('Tocca ai mostri.');
    if (c.stato !== 'attivo') {
      demo.selezione = null;
      return fine(c.fuori ? `${c.nome} è fuori fino a fine capitolo: tocca «Fine turno».` : c.stato === 'perduto' ? `${c.nome} ha perso la mente: tocca «Fine turno».` : `${c.nome} è a terra: tocca «Fine turno».`);
    }
    const { visibilita } = visibilitaPg(demo);
    const visto = (o) => mostrato(demo, visibilita, o);
    const nella = (celle) => celle.some((q) => q.x === cella.x && q.y === cella.y);
    if (s.esplora && !demo.modo) { const r = toccaLuogo(demo, c, cella, rng, fine); if (r) return r; }
    const ogg = (s.oggetti || []).find((o) => !o.usato && (nella(o.celle) || (demo.modo === 'ogg:' + o.id && nella(o.zona))));
    if (ogg) return provaOggetto(demo, c, ogg.id, rng, fine);
    if (demo.modo && demo.modo.startsWith('ogg:')) demo.modo = null;
    if (demo.modo && demo.modo.startsWith('pot:')) return toccaPotere(demo, c, cella, visto, rng, fine);
    // trucchetto proposto da solo toccando un nemico: se poi si tocca altrove non c'è niente da annullare
    if (demo.modo && demo.selezione && demo.selezione.auto && !stessaSelezione(demo.selezione, cella, demo.modo)) {
      demo.modo = null;
      demo.selezione = null;
    }
    if (demo.modo && demo.modo.startsWith('inc:')) return toccaIncantesimo(demo, c, cella, visto, rng, fine);
    const bers = lista(demo).find((o) => o.x === cella.x && o.y === cella.y && o.stato === 'attivo');
    if (bers && bers.lato !== c.lato && !visto(bers)) {
      demo.selezione = null;
      return fine('Non vedi nulla lì.');
    }
    const aTerra = !bers && lista(demo).find((o) => o.x === cella.x && o.y === cella.y && o.stato !== 'morto');
    if (aTerra) {
      demo.selezione = null;
      return fine(`${aTerra.nome} è a terra qui: puoi passarci, non fermarti.`);
    }

    if (demo.modo && MODI[demo.modo]) {
      const modo = MODI[demo.modo];
      if (!bers || bers.lato === c.lato) {
        demo.modo = null;
        demo.selezione = null;
        return fine(`${modo.nome}: annullato.`);
      }
      if (G.distanza(c, bers) > 1) {
        demo.selezione = null;
        return fine(`${modo.nome}: devi essere accanto a ${bers.nome}.`);
      }
      if (stessaSelezione(demo.selezione, cella, demo.modo)) {
        demo.selezione = null;
        demo.modo = null;
        const r = CB.azione(s, { ...modo.mossa, bersaglio: bers.id }, { rng });
        aggiungiLog(demo, r.eventi);
        return fine(r.ok ? (r.eventi[0] || {}).testo || '' : ERRORI[r.errore] || 'Non si può.');
      }
      let det = '';
      if (modo.mossa.tipo !== 'aiuto') {
        const cd = CB.cdManovra(c);
        const usaFor = R5.mod(bers.stats.FOR || 10) >= R5.mod(bers.stats.DES || 10);
        det = ` ${bers.nome} prova a resistere con la ${usaFor ? 'Forza' : 'Destrezza'}: deve fare almeno ${cd} (la Difficoltà).`;
      }
      demo.selezione = { x: cella.x, y: cella.y, tipo: demo.modo, bersaglio: bers.id };
      return fine(`${modo.nome} ${bers.nome}.${det} Tocca di nuovo per farlo.`);
    }

    if (bers && bers.lato !== c.lato) {
      const seconda = s.turno.attacchiRimasti <= 0 && !s.turno.azione ? attaccoSecondaArma(s, c, bers) : null;
      const attacco = seconda || attaccoUtile(c, bers, s.mappa) || lancio(s, c, bers);
      const tr = seconda ? null : trucchettoMigliore(s, c, bers, attacco);
      if (tr) {
        demo.modo = 'inc:' + tr.id;
        demo.selezione = { x: cella.x, y: cella.y, tipo: demo.modo, bersaglio: bers.id, auto: true };
        return fine(`${tr.sp.nome} contro ${bers.nome}: ${Math.round(tr.p * 100)}% di colpire. Tocca di nuovo per lanciare.`);
      }
      if (!attacco) return avvicinati(demo, c, bers, rng, fine);
      if (!seconda && s.turno.attacchiRimasti <= 0 && !s.turno.azione) {
        demo.selezione = null;
        return fine('Hai già usato l\'azione in questo turno.');
      }
      if (stessaSelezione(demo.selezione, cella, 'attacca')) {
        demo.selezione = null;
        const r = CB.azione(s, { tipo: 'attacca', bersaglio: bers.id, attacco: attacco.id, bonus: Boolean(seconda) }, { rng });
        aggiungiLog(demo, r.eventi);
        return fine(r.ok ? (r.eventi.find((e) => e.tipo === 'attacco') || {}).testo || '' : 'Attacco non possibile.');
      }
      const pr = probabilita(c, bers, attacco, lista(demo), s.mappa);
      demo.selezione = { x: cella.x, y: cella.y, tipo: 'attacca', bersaglio: bers.id, anteprima: { attacco: attacco.id, ...pr } };
      return fine(`${seconda ? 'Seconda arma (azione bonus): ' : ''}${attacco.nome} contro ${bers.nome}: ${Math.round(pr.probabilita * 100)}% di colpire${pr.motivi.length ? ` (${pr.motivi.join(', ')})` : ''}.${ST.farebbePagare(bers) ? ` ${bers.nome} te la farà pagare.` : ''} Tocca di nuovo per attaccare.`);
    }
    if (bers) {
      demo.selezione = null;
      return fine(bers.id === c.id ? 'Sei qui.' : `C'è ${bers.nome}: puoi passarci, non fermarti.`);
    }

    const raggiunte = G.raggiungibili(s.mappa, lista(demo), c, CB.passiDisponibili(s, c));
    const k = G.chiave(cella.x, cella.y);
    if (!raggiunte.has(k)) {
      demo.selezione = null;
      return fine(G.libera(s.mappa, cella.x, cella.y) ? troppoLontano(s, c, cella) : 'Lì non si passa.');
    }
    return versoCella(demo, c, cella, raggiunte, rng, fine);
  }

  function bottone(demo, tipo, opts = {}) {
    const rng = opts.rng || Math.random;
    demo.selezione = null;
    if (demo.scontro.finito) return { demo, messaggio: 'Lo scontro è finito.' };
    if (tipo.startsWith('ogg:')) {
      const c = CB.attivo(demo.scontro);
      if (!c || c.lato !== 'pg' || c.stato !== 'attivo') return { demo, messaggio: demo.messaggio = ERRORI.non_puo_agire };
      return provaOggetto(demo, c, tipo.slice(4), rng, (messaggio) => { demo.messaggio = messaggio; return { demo, messaggio }; });
    }
    if (/^(por|esa|fre|sce|dom|ind):/.test(tipo)) {
      demo.modo = null;
      const [cosa, id, via] = tipo.split(':'), r = CB.azione(demo.scontro, cosa === 'por' ? { tipo: 'apri', id } : cosa === 'ind' ? { tipo: 'indizio' } : cosa === 'dom' ? { tipo: 'parla', id, via: Number(via) } : { tipo: 'esamina', id, fretta: cosa === 'fre', ...(via ? { via: Number(via) } : {}) }, { rng });
      aggiungiLog(demo, r.eventi);
      demo.messaggio = r.ok ? r.eventi.filter((e) => e.testo && e.tipo !== 'capito').slice(tipo.startsWith('por:') ? 1 : 0).map((e) => e.testo).slice(0, 2).join(' ') : ERRORI[r.errore] || 'Non si può.';
      return { demo, messaggio: demo.messaggio };
    }
    if (/^(gua|pie):/.test(tipo)) {
      demo.modo = null;
      const [k, id] = tipo.split(':'), r = CB.azione(demo.scontro, { tipo: k === 'gua' ? 'guardia' : 'pieno', id }, { rng });
      aggiungiLog(demo, r.eventi);
      demo.messaggio = r.ok ? (r.eventi.find((e) => e.testo) || {}).testo || '' : ERRORI[r.errore] || 'Non si può.';
      return { demo, messaggio: demo.messaggio };
    }
    // rompicapo: «eni» ci si mette al lavoro, «enc» si spende un indizio, «enm» è una mossa (il resto è la mossa in JSON)
    if (/^en[icm]:/.test(tipo)) {
      demo.modo = null;
      const [cosa, id] = tipo.split(':');
      let m = null;
      if (cosa === 'enm') try { m = JSON.parse(tipo.slice(5 + id.length)); } catch (e) { /* mossa illeggibile */ }
      const r = cosa === 'enm' && !(m && typeof m === 'object') ? { ok: false, errore: 'enigma_mossa', eventi: [] } : CB.azione(demo.scontro, { tipo: 'enigma', id, ...(m ? { m } : {}), ...(cosa === 'enc' ? { indizio: true } : {}) }, { rng });
      aggiungiLog(demo, r.eventi || []);
      demo.messaggio = r.ok ? (r.eventi || []).filter((e) => e.testo).map((e) => e.testo).slice(0, 2).join(' ') : ERRORI[r.errore] || 'Non si può.';
      return { demo, messaggio: demo.messaggio };
    }
    if (tipo.startsWith('ges:')) {
      demo.modo = null;
      const [, gesto, id] = tipo.split(':'), r = GESTI_NOMI[gesto] ? CB.azione(demo.scontro, { tipo: gesto, id }, { rng }) : { ok: false, eventi: [] };
      aggiungiLog(demo, r.eventi);
      demo.messaggio = r.ok ? (r.eventi.find((e) => e.testo) || {}).testo || '' : ERRORI[r.errore] || 'Non si può.';
      return { demo, messaggio: demo.messaggio };
    }
    if (tipo.startsWith('arm:')) {
      demo.modo = null;
      const r = CB.azione(demo.scontro, { tipo: 'impugna', attacco: tipo.slice(4) }, { rng });
      aggiungiLog(demo, r.eventi);
      const a = r.ok ? SP.inMano(CB.attivo(demo.scontro)) : null;
      demo.messaggio = a ? `In mano: ${a.nome}. ${(SP.trattoDi(a) || {}).t || ''}` : ERRORI[r.errore] || 'Non si può.';
      return { demo, messaggio: demo.messaggio };
    }
    if (tipo === 'forma') {
      demo.modo = null;
      const r = CB.azione(demo.scontro, { tipo: 'forma' }, { rng }), f = r.ok ? SP.forma(CB.attivo(demo.scontro)) : null;
      aggiungiLog(demo, r.eventi);
      demo.messaggio = f ? `${f.ora.n}. ${f.ora.t}` : ERRORI[r.errore] || 'Non si può.';
      return { demo, messaggio: demo.messaggio };
    }
    if (tipo.startsWith('inc:')) {
      const sp = D5I.INCANTESIMI[tipo.slice(4)];
      if (!sp) return { demo, messaggio: ERRORI.incantesimo_sconosciuto };
      if (MG.bersaglioDi(sp) === 'nessuno') {
        demo.modo = null;
        const r = CB.azione(demo.scontro, { tipo: 'incantesimo', id: sp.id }, { rng });
        aggiungiLog(demo, r.eventi);
        demo.messaggio = r.ok ? '' : ERRORI[r.errore] || 'Non si può.';
        return { demo, messaggio: demo.messaggio };
      }
      demo.modo = demo.modo === tipo ? null : tipo;
      demo.messaggio = demo.modo ? `${sp.nome}: ${sp.evocato ? 'tocca una casella libera per il richiamo' : sp.tipo === 'luogo' ? 'tocca dove, anche dove non c\'è nessuno' : 'tocca il bersaglio'}.` : '';
      return { demo, messaggio: demo.messaggio };
    }
    if (tipo.startsWith('lan:')) {
      demo.modo = null;
      const r = CB.azione(demo.scontro, { tipo: 'lanterna', bersaglio: tipo.slice(4) }, { rng });
      aggiungiLog(demo, r.eventi);
      demo.messaggio = r.ok ? r.eventi[0].testo : ERRORI[r.errore] || 'Non si può.';
      return { demo, messaggio: demo.messaggio };
    }
    if (tipo.startsWith('pot:')) {
      const c = CB.attivo(demo.scontro);
      const p = c && c.lato === 'pg' ? PV.trova(c, tipo.slice(4)) : null;
      if (!p) return { demo, messaggio: demo.messaggio = ERRORI.potere_sconosciuto };
      if (!p.bersaglio) {
        demo.modo = null;
        const r = CB.azione(demo.scontro, { tipo: 'potere', id: p.id }, { rng });
        aggiungiLog(demo, r.eventi);
        demo.messaggio = r.ok ? (r.eventi.find((e) => e.testo) || {}).testo || '' : ERRORI[r.errore] || 'Non si può.';
        return { demo, messaggio: demo.messaggio };
      }
      demo.modo = demo.modo === tipo ? null : tipo;
      demo.messaggio = demo.modo ? `${p.nome}: tocca ${p.bersaglio === 'alleato' ? 'chi aiutare (anche te)' : p.bersaglio === 'nemico' ? 'un nemico accanto a te' : 'un nemico'}.` : '';
      return { demo, messaggio: demo.messaggio };
    }
    if (MODI[tipo]) {
      demo.modo = demo.modo === tipo ? null : tipo;
      demo.messaggio = demo.modo ? `${MODI[tipo].nome}: tocca il nemico accanto a te.` : '';
      return { demo, messaggio: demo.messaggio };
    }
    demo.modo = null;
    const r = CB.azione(demo.scontro, { tipo }, { rng });
    aggiungiLog(demo, r.eventi);
    if (tipo === 'fine') giocaMostri(demo, rng);
    demo.messaggio = r.ok ? (tipo === 'fine' ? '' : (r.eventi[0] || {}).testo || '') : (ERRORI[r.errore] || 'Non si può.');
    return { demo, messaggio: demo.messaggio };
  }

  // riga breve sotto il nome di una magia
  function breveInc(c, sp) {
    if (sp.evocato) return 'alleato per 3 giri';
    if (sp.paga && sp.tipo!=='luogo') {
      const prezzo=sp.paga.vita?'-'+sp.paga.vita+' Vita':'-'+sp.paga.eco+' Eco';
      return prezzo+' · '+breveInc(c,{...sp,paga:null});
    }
    if (sp.tipo === 'luogo') return `${sp.paga ? (sp.paga.vita ? `−${sp.paga.vita} Vita: ` : `−${sp.paga.eco} Eco: `) : ''}${SG.MAGIE[sp.id].breve}`;
    if (sp.danno) { const [n, d, b] = MG.dadiDanno(c, sp); return `${n * (sp.raggi || 1)}d${d}${b ? `+${b}` : ''} ${sp.dannoTipo || 'danni'}${sp.area ? ' · area' : ''}`; }
    if (sp.cura) return `cura ${sp.cura[0]}d${sp.cura[1]}${sp.tutti ? ' · tutti' : ''}`;
    if (sp.pfTemp) return `+${sp.pfTemp} Vita temporanea`;
    if (sp.condizione) return `${sp.tipo === 'buff' ? 'rende' : 'blocca:'} ${sp.condizione.replace(/_/g, ' ')}`;
    if (sp.dannoExtra) return '+1d6 a ogni tuo colpo';
    if (sp.id === 'rinascita') return 'rialza un morto accanto';
    if (sp.id === 'luce') return 'si vede più lontano';
    if (sp.id === 'mano_magica') return 'usa un oggetto da lontano';
    if (sp.tipo === 'utilita' && MG.bersaglioDi(sp) === 'cella') return 'ricompari altrove';
    return '';
  }

  const GESTI_NOMI = {
    libero: ['Provateci', ''],
    origlia: ['Origlia alla porta', 'chi c\'è di là, e lo cogli di sorpresa'],
    sbarra: ['Sbarra la porta', 'li ferma per due giri'],
    assisti: ['Fai luce a chi cerca', 'due dadi alla prossima ricerca'],
    respira: ['Riprendi fiato', '+5 Eco, una volta sola'],
    copri: ['Copri quella cosa', 'non farà più paura a nessuno'],
    cura: ['Cura', 'allarme +1'],
    rintocca: ['Suona la campana', 'l\'acqua scende di una stanza, allarme +1'],
    solleva: ['Rialza', 'torna in piedi a metà Vita'],
    stacca: ['Stacca la lanterna', 'fa luce dove vai, qui resta buio'],
    appicca: ['Tira la lanterna', '1d8 + fuoco che resta'],
    secchio: ['Riempi il secchio', 'per spegnere il fuoco'],
    cogli: ['Stacca il frutto gonfio', 'non scoppia più, e si può tirare'],
    spegni: ['Soffoca il fuoco', 'Destrezza 12, o ti bruci'],
    spartisci: ['Prendi tu', ''], rimetti: ['Rimetti', ''], prendi: ['Prendi', ''], passa: ['Passa', ''], usa: ['Usa', ''], tira: ['Tira via', ''], varco: ['Passa di qui', ''],
    occhi: ['Abbassa gli occhi', 'due dadi contro la paura a fine giro']
  };
  // i passi già pagati e non ancora fatti: fuori dalle stanze sono tutti quelli del turno
  const avanzo = (s, c) => { const n = CB.passiDisponibili(s, c); return s.turno.azioni ? Math.floor(n * s.turno.movimento / Math.max(1, passiPieni(s))) : n; };
  function azioniDisponibili(s, c) {
    if (!c || c.lato !== 'pg' || c.stato !== 'attivo' || s.finito) return [];
    const az = s.turno.azione;
    const puoAtt = az || s.turno.attacchiRimasti > 0;
    const accanto = Object.values(s.creature).some((o) => o.lato !== c.lato && o.stato === 'attivo' && G.distanza(o, c) <= 1);
    const out = [
      { k: 'afferra', n: 'Afferra', ok: puoAtt && accanto },
      { k: 'spingi_via', n: 'Spingi via', ok: puoAtt && accanto },
      { k: 'spingi_giu', n: 'Butta a terra', ok: puoAtt && accanto },
      { k: 'aiuto', n: 'Aiuta', ok: az && accanto },
      { k: 'nascondi', n: 'Nascondi', ok: az },
      { k: 'prepara', n: 'Prepara', ok: az }
    ];
    // trucchetti per primi (la mossa di ogni turno), poi i poteri, poi le magie con cariche
    const poteri = [];
    const conCariche = [];
    for (const p of PV.elenco(s, c)) poteri.push({ k: 'pot:' + p.id, n: p.nome, ok: p.ok, potere: true, dono: p.dono, d: p.breve, desc: p.desc, resto: p.rimasti, prezzo: p.prezzo, bonus: p.costo === 'bonus' });
    for (const e of MG.elenco(s, c)) {
      if (e.motivo === 'presto') continue;
      const sp = D5I.INCANTESIMI[e.id];
      (e.livello > 0 ? conCariche : out).push({ k: 'inc:' + e.id, n: e.nome, ok: e.ok, incantesimo: true, livello: e.livello, d: e.motivo==='richiamo'?'evocazione già attiva':breveInc(c, sp), desc: sp.desc, bonus: sp.tempo === 'bonus',
        resto: e.livello > 0 ? Object.entries(c.slot || {}).reduce((t, [l, q]) => t + (Number(l) >= e.livello ? q : 0), 0) : null });
    }
    out.push(...poteri, ...conCariche);
    for (const o of ST.elenco(s, c).filter((x) => x.vicino)) out.unshift({ k: 'ogg:' + o.id, n: o.nome, ok: o.ok, oggetto: true, bonus: o.bonus, d: o.bersagli.length ? `ora colpisce ${o.bersagli.length === 1 ? o.bersagli[0].nome : o.bersagli.length}` : 'ora non colpisce nessuno', desc: o.breve });
    if (s.esplora) {
      const puoGesto = az;
      for (const g of ES.gesti(s, c)) out.unshift({ k: `ges:${g.tipo}:${g.id}`, n: GESTI_NOMI[g.tipo][0], ok: Boolean(puoGesto || g.gratis), luogo: true, d: GESTI_NOMI[g.tipo][1], ...(g.che ? { n: g.id === c.id ? `Togli ${g.che}` : `Aiuta ${g.chi}`, d: `via ${g.che}, allarme +1` } : {}), ...(g.nome ? { n: g.nome } : {}), ...(g.d ? { d: g.d } : {}) });
      for (const o of ES.cose(s).filter((x) => !['roba', 'varco'].includes(x.tipo) && ES.accanto(c, x.celle)).reverse()) {
        const si = puoGesto && (o.tipo !== 'meta' || o.pronta);
        if (o.tipo === 'punto') out.unshift({ k: 'esa:' + o.id, n: o.comando, ok: si, luogo: true, d: `con calma: ${perCento(ES.probabile(c, o, s))}` }, { k: 'fre:' + o.id, n: 'Rovista in fretta', ok: si, luogo: true, d: `sicuro, ma allarme +${RO.ha(s, c, 'piano') ? 1 : 2}` });
        else if (o.tipo === 'enigma') { const n = passiEnigma(s, c, o); out.unshift({ k: 'eni:' + o.id, n: n ? 'Torna al rompicapo' : o.cominciato ? 'Riprendi il rompicapo' : 'Risolvi il rompicapo', ok: Boolean(n || puoGesto), luogo: true, d: `${n || EN.passi(c, o.ab)} mosse: ${o.dice}` }); }
        else if (o.tipo === 'scelta') out.unshift(...o.vie.map((v, i) => ({ v, i })).filter(({ v }) => ES.viaPer(s, c, { solo: v.solo, se: v.se })).map(({ v, i }) => ({ k: `sce:${o.id}:${i}`, n: v.n, ok: puoGesto && ES.viaPer(s, c, v), luogo: true, d: v.prova ? `${D5I.ABILITA[v.prova.ab].nome} ${perCento(ES.probabile(c, { ab: v.prova.ab, cd: v.prova.cd, celle: o.celle }))}: ${v.d}` : v.d })));
        else if (o.tipo === 'persona') out.unshift(...o.domande.map((q) => ({ k: `dom:${o.id}:${q.i}`, n: q.n, ok: puoGesto, luogo: true, d: q.d })));
        else out.unshift({ k: 'esa:' + o.id, n: o.comando, ok: si, luogo: true, d: o.rito ? `${diRito(s, c)}: ${o.breve}` : o.breve });
      }
      const sal = ES.salvabile(s, c);
      if (sal) out.unshift({ k: 'ind:', n: sal.costo > 1 ? `Spendi ${sal.costo} indizi` : 'Spendi un indizio', ok: true, luogo: true, d: sal.cosa });
      for (const p of s.esplora.porte.filter((q) => !q.aperta && !ES.serratura(s, q) && ES.accanto(c, [q]))) out.unshift({ k: 'por:' + p.id, n: 'Apri la porta', ok: az, luogo: true, d: `poi entri di ${nPassi(ES.spazio(s.turno))}`, desc: ES.dietro(s, p) });
    }
    if (s.esplora) { const el = ES.daEludere(s, c); if (el) for (const a of out) if (/^(ges|esa|fre|sce|dom|por|eni):/.test(a.k) && !/^ges:(occhi|spartisci|rimetti)/.test(a.k) && !/^Torna/.test(a.n)) a.d = `prima eludi ${el.nome}: ${perCento(el.p)}`; }
    if (s.esplora && s.round === 1 && !RO.inMano(s, c).length) out.sort((x, y) => y.k.startsWith('ges:spartisci') - x.k.startsWith('ges:spartisci')); // prima di muoversi si spartiscono le cose
    // un pulsante solo: dice la guardia che hai, toccarlo passa alla prossima
    const gu = GU.guardie(s, c), ora = gu.findIndex((g) => g.scelta);
    if (gu.length > 1) out.unshift({ k: 'gua:' + gu[(ora + 1) % gu.length].id, n: gu[Math.max(0, ora)].n, ok: true, luogo: true, d: `${gu[Math.max(0, ora)].d}. Tocca per cambiare`, desc: gu.map((g) => `${g.n}: ${g.d}.`).join(' ') });
    for (const g of GU.effetti(s, c).reverse()) out.unshift({ k: 'pie:' + g.id, n: g.n, ok: true, luogo: true, d: g.d, desc: `Colpo pieno su ${g.chi}.` });
    if (SR.lanterna(s) === c) for (const a of Object.values(s.creature).filter((o) => SR.puoPassare(s, c, o)).sort((p, q) => G.distanza(p, c) - G.distanza(q, c)).slice(0, 4)) out.push({ k: 'lan:' + a.id, n: `Lanterna a ${a.nome}`, ok: s.turno.bonus, bonus: true });
    if (s.regola === 'rumore') out.unshift({ k: 'chiama', n: 'Fatti sentire', ok: s.turno.bonus && SR.sentito(s) !== c, potere: true, bonus: true, d: 'i nemici cercano te' });
    if (CO.ha(c, 'prono')) out.unshift({ k: 'rialzati', n: 'Rialzati', ok: CO.velocita(c) > 0 && (c.razza === 'tabaxi' || (s.esplora ? passiPieni(s) : s.turno.movimento) >= Math.ceil(c.vel / 2)) });
    if (CO.ha(c, 'afferrato')) out.unshift({ k: 'liberati', n: 'Liberati', ok: az });
    return out;
  }

  // le armi di chi è di turno: la prima è quella in mano
  function armiDi(s, c) {
    if (!c || c.lato !== 'pg' || c.stato !== 'attivo' || s.finito) return [];
    const mano = SP.inMano(c);
    return (c.attacchi || []).filter((a) => a.speciale || D5I.ARMI[a.id]).map((a) => ({ id: a.id, base: a.base || a.id, nome: a.nome, grado: a.speciale && !SP.PRONTE.includes(a.speciale) ? 0 : ALB.grado(c, a.id), tempra: a.speciale ? '' : ALB.tempraDi(c, a.id) || '', mano: a === mano, lontano: !!(a.gittata && a.tipo === 'distanza'), tratto: SP.trattoDi(a), ...(a === mano && SP.forma(c) ? { forma: SP.forma(c) } : {}) }));
  }

  function vista(demo) {
    const s = demo.scontro;
    const tutte = lista(demo);
    const att = CB.attivo(s);
    const { luci, visibilita } = visibilitaPg(demo);
    const visto = (c) => mostrato(demo, visibilita, c);
    const pedine = tutte
      .filter((c) => (c.lato === 'pg' ? c.stato !== 'morto' : c.stato === 'attivo' && visto(c)))
      .map((c) => ({
        id: c.id, tipo: c.lato === 'pg' ? 'pg' : 'mostro', nome: c.nome, x: c.x, y: c.y,
        hp: c.hp, hpMax: c.hpMax, maxHp: c.hpMax, turno: !s.finito && att && att.id === c.id,
        condizioni: condizioniDi(c)
      }));
    let celleMovimento = [], celleVicine = []; // vicine: con un'azione sola
    let celleAttacco = [];
    if (!s.finito && att && att.lato === 'pg' && att.stato === 'attivo') {
      const sel = demo.selezione;
      if (sel && sel.tipo === 'muovi') {
        celleMovimento = sel.anteprima.percorso;
      } else {
        celleMovimento = [...G.raggiungibili(s.mappa, tutte, att, CB.passiDisponibili(s, att)).keys()]
          .map((k) => { const [x, y] = k.split(',').map(Number); return { x, y }; });
        if (s.turno.azioni > 1) celleVicine = [...G.raggiungibili(s.mappa, tutte, att, CB.passiVicini(s, att)).keys()].map((k) => { const [x, y] = k.split(',').map(Number); return { x, y }; });
      }
      const puoAttaccare = s.turno.azione || s.turno.attacchiRimasti > 0;
      const nemici = tutte.filter((c) => c.lato !== 'pg' && c.stato === 'attivo' && visto(c));
      if (demo.modo && demo.modo.startsWith('ogg:')) {
        const o = ST.elenco(s, att).find((x) => 'ogg:' + x.id === demo.modo);
        celleAttacco = o ? o.bersagli.map((t) => ({ x: t.x, y: t.y })) : [];
      } else if (sel && sel.celle) { // magia sul luogo: la forma che prenderebbe, e chi c'è dentro
        celleMovimento = sel.celle;
        celleAttacco = nemici.filter((o) => sel.celle.some((q) => q.x === o.x && q.y === o.y)).map((o) => ({ x: o.x, y: o.y }));
      } else if (sel && sel.tipo !== 'muovi') {
        celleAttacco = [{ x: sel.x, y: sel.y }];
      } else if (demo.modo && demo.modo.startsWith('pot:')) {
        const p = PV.trova(att, demo.modo.slice(4));
        celleAttacco = p ? tutte.filter((o) => (o.lato === 'pg' || visto(o)) && PV.valido(s, att, p, o)).map((o) => ({ x: o.x, y: o.y })) : [];
      } else if (demo.modo && demo.modo.startsWith('inc:')) {
        const sp = D5I.INCANTESIMI[demo.modo.slice(4)];
        const alleati = tutte.filter((o) => o.lato === 'pg' && (o.stato === 'morto') === (sp.id === 'rinascita'));
        if (sp.tipo === 'luogo') {
          // tutte le caselle a cui si arriva
          celleMovimento = [];
          for (let y = 0; y < s.mappa.rows; y++) for (let x = 0; x < s.mappa.cols; x++) if (G.distanza(att, { x, y }) <= sp.gittata && G.copertura(s.mappa, [], att, { x, y }).livello < 3 && SG.valide(s, att, sp.id, x, y).some(([a, b]) => a === x && b === y)) celleMovimento.push({ x, y });
          celleAttacco = [];
        } else if (sp.evocato) {
          celleMovimento=[];
          for(let y=0;y<s.mappa.rows;y++)for(let x=0;x<s.mappa.cols;x++){
            if(!MG.bloccoRichiamo(s,att,sp,{x,y}))celleMovimento.push({x,y});
          }
          celleAttacco=[];
        } else if (sp.tipo === 'utilita' && MG.bersaglioDi(sp) === 'cella') {
          // teletrasporto: le caselle libere a portata al posto del movimento
          celleMovimento = [];
          for (let y = 0; y < s.mappa.rows; y++) for (let x = 0; x < s.mappa.cols; x++) {
            if (G.libera(s.mappa, x, y) && G.distanza(att, { x, y }) <= sp.gittata && !tutte.some((o) => o.stato !== 'morto' && o.x === x && o.y === y)) celleMovimento.push({ x, y });
          }
          celleAttacco = [];
        } else {
          celleAttacco = (MG.bersaglioDi(sp) === 'alleato' ? alleati : nemici).filter((o) => G.distanza(o, att) <= Math.max(1, sp.gittata)).map((o) => ({ x: o.x, y: o.y }));
        }
      } else if (demo.modo) {
        celleAttacco = nemici.filter((c) => G.distanza(c, att) <= 1).map((c) => ({ x: c.x, y: c.y }));
      } else if (puoAttaccare) {
        celleAttacco = nemici.filter((c) => attaccoUtile(att, c, s.mappa) || lancio(s, att, c) || trucchettoMigliore(s, att, c, null)).map((c) => ({ x: c.x, y: c.y }));
      } else {
        celleAttacco = nemici.filter((c) => attaccoSecondaArma(s, att, c)).map((c) => ({ x: c.x, y: c.y }));
      }
    }
    return {
      pedine,
      celleMovimento,
      celleVicine: demo.modo ? [] : celleVicine,
      celleAttacco,
      // zona del colpo annunciato, oggetti ancora da usare con la loro zona, caselle dove il passo costa doppio
      pericolo: s.finito ? [] : ST.pericolo(s),
      // «prova»: le caselle che la magia scelta toccherebbe, prima di confermare
      segni: SG.vista(s).concat(((demo.selezione && demo.selezione.celle) || []).map((q) => ({ t: 'prova', x: q.x, y: q.y }))),
      avviso: s.finito ? '' : ST.avviso(s),
      obiettivo: OB.testo(s),
      regola: s.esplora ? ES.allarme(s) : SR.testo(s),
      luogo: ES.vista(s),
      meta: OB.segni(s),
      oggetti: s.finito ? [] : (s.oggetti || []).filter((o) => !o.usato).map((o) => ({ id: o.id, celle: o.celle, zona: o.zona, scelto: demo.modo === 'ogg:' + o.id })),
      luci,
      visibilita,
      log: demo.log.slice(-6),
      eventi: (demo.eventi || []).slice(),
      turnoDi: att ? att.nome : '',
      turnoId: att ? att.id : null,
      tuoTurno: !s.finito && att && att.lato === 'pg',
      risorse: s.turno ? { movimento: att ? avanzo(s, att) : 0, movimentoTot: att ? CB.passiTotali(s, att) : null, azione: s.turno.azione, ...(s.turno.azioni != null ? { azioni: s.turno.azioni, azioniTot: CB.AZIONI, eludi: ES.daEludere(s, att), orrore: ES.provaOrrore(s, att), porti: RO.inMano(s, att), mucchio: s.round === 1 ? RO.mucchio(s).length : 0 } : {}), attacchiRimasti: s.turno.attacchiRimasti, bonus: s.turno.bonus } : null,
      azioni: azioniDisponibili(s, att),
      armi: armiDi(s, att),
      modo: demo.modo || null,
      selezione: demo.selezione ? { x: demo.selezione.x, y: demo.selezione.y, tipo: demo.selezione.tipo } : null,
      pg: tutte.filter((c) => c.lato === 'pg').map((c) => ({ id: c.id, nome: c.nome, hp: c.hp, hpMax: c.hpMax, stato: c.stato, condizioni: condizioniDi(c), san: c.san, sanMax: c.sanMax })),
      round: s.round,
      esito: s.esito,
      messaggio: demo.messaggio
    };
  }

  const SQ_SCONTRO5E_DEMO = { probabilita, avvia, tocca, bottone, vista, livelloPerStrato, mostriPerGiocatori, collegaSanita, giocaMostri, giocaAssente, celleLibere, aggiungiLog, mostriDelloStrato };

  if (isNode) module.exports = SQ_SCONTRO5E_DEMO;
  else root.SQ_SCONTRO5E_DEMO = SQ_SCONTRO5E_DEMO;
})(typeof globalThis !== 'undefined' ? globalThis : this);
