/* Baratro D&D 5e — Magia nello scontro: slot incantesimo (numeri 5e), trucchetti, attacchi, tiri salvezza,
   aree, cure, condizioni con concentrazione. Nessun DOM. Gli effetti non ancora scritti (buff a gruppo, reazioni,
   utilità) risultano non lanciabili invece di fallire in silenzio. */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const ST = isNode ? require('./stanza5e.js') : root.SQ_STANZA5E;
  const R5 = isNode ? require('./rules5e.js') : root.SQ_RULES5E;
  const D5 = isNode ? require('./data5e.js') : root.SQ_DND5E;
  const G = isNode ? require('./griglia5e.js') : root.SQ_GRIGLIA5E;
  const CO = isNode ? require('./condizioni5e.js') : root.SQ_CONDIZIONI5E;

  const SP = isNode ? require('./armi-speciali5e.js') : root.SQ_SPECIALI5E;
  const AL = isNode ? require('./albero5e.js') : root.SQ_ALBERO5E;
  const SG = isNode ? require('./segni5e.js') : root.SQ_SEGNI5E;
  const STAT_INC = { mago: 'INT', stregone: 'CAR', bardo: 'CAR', warlock: 'CAR', paladino: 'CAR', chierico: 'SAG', druido: 'SAG', ranger: 'SAG' };
  // Slot per livello d'incantatore pieno (indice = livello - 1; valori = slot di livello 1, 2, 3...)
  const PIENO = [[2], [3], [4, 2], [4, 3], [4, 3, 2], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2],
    [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1],
    [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1, 1], [4, 3, 3, 3, 3, 1, 1, 1, 1], [4, 3, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 3, 2, 2, 1, 1]];
  // nomi per esteso nei testi della cronaca (solo testo)
  const CON_CAR = { FOR: 'la Forza', DES: 'la Destrezza', COS: 'la Costituzione', INT: "l'Intelligenza", SAG: 'la Saggezza', CAR: 'il Carisma' };
  const nDanni = (q) => `${q} Sangue`;
  const lvlSlotPatto = (l) => (l >= 9 ? 5 : Math.ceil(l / 2));
  const nSlotPatto = (l) => (l >= 17 ? 4 : l >= 11 ? 3 : l >= 2 ? 2 : 1);

  const aOggetto = (arr) => { const o = {}; arr.forEach((n, i) => { if (n > 0) o[i + 1] = n; }); return o; };

  function slotsMassimi(classe, livello) {
    const l = Math.max(1, Math.min(20, Math.floor(livello) || 1));
    const tipo = D5.CLASSI[classe] && D5.CLASSI[classe].incantatore;
    if (tipo === 'pieno') return aOggetto(PIENO[l - 1]);
    if (tipo === 'mezzo') return aOggetto(PIENO[Math.ceil(l / 2) - 1]); // SRD 5.2: paladino e ranger lanciano già al 1°
    if (tipo === 'patto') return { [lvlSlotPatto(l)]: nSlotPatto(l) };
    return {};
  }

  /* Multiclasse: gli incantatori sommano i livelli (paladino e ranger valgono metà, per eccesso) su un'unica tabella;
     le cariche del patto si aggiungono alle altre. */
  function slotDi(p) {
    const cl = R5.classiDi(p);
    if (cl.length < 2) return slotsMassimi(p.classe, p.livello || 1);
    if (cl.filter(([k]) => D5.CLASSI[k].incantatore).length === 1) { const [k] = cl.find(([x]) => D5.CLASSI[x].incantatore); return slotsMassimi(k, R5.forza(p, k)); }
    const di = (tipo) => cl.filter(([k]) => D5.CLASSI[k].incantatore === tipo);
    const pieni = di('pieno').reduce((t, [, l]) => t + l, 0) + di('mezzo').reduce((t, [, l]) => t + Math.ceil(l / 2), 0);
    const out = pieni ? aOggetto(PIENO[Math.min(20, pieni) - 1]) : {};
    for (const [, l] of di('patto')) out[lvlSlotPatto(l)] = (out[lvlSlotPatto(l)] || 0) + nSlotPatto(l);
    return out;
  }

  // Gli slot si condividono. La caratteristica dipende dalla classe che ha insegnato la magia.
  function fonti(p, sp) {
    if (!sp || !Array.isArray(sp.classi)) return [];
    return R5.classiDi(p).map(([k]) => k).filter(k => {
      if (!STAT_INC[k] || !sp.classi.includes(k)) return false;
      const slot = slotsMassimi(k, R5.forza(p, k));
      return sp.livello <= Math.max(0, ...Object.keys(slot).map(Number));
    });
  }
  function fonte(p, sp) {
    const possibili = fonti(p, sp);
    const scelta = sp && p.fontiMagie?.[sp.id];
    if (possibili.includes(scelta)) return scelta;
    // Schede precedenti e poteri iniziali. A parità prevale la prima classe.
    return possibili.sort((a,b) => (p.stats?.[STAT_INC[b]] || 0) - (p.stats?.[STAT_INC[a]] || 0))[0];
  }
  function ripristinaFonti(p, dati) {
    const valide = {};
    if (dati && typeof dati === 'object' && p.classi) {
      for (const id of p.incantesimi || []) {
        const sp = D5.INCANTESIMI[id];
        if (sp && sp.id === id && fonti(p, sp).includes(dati[id])) valide[id] = dati[id];
      }
    }
    if (Object.keys(valide).length) p.fontiMagie = valide;
    else delete p.fontiMagie;
  }
  const statInc = (c, sp) => {
    const origine = sp && fonte(c, sp);
    if (origine) return STAT_INC[origine];
    // Tratti di razza e prove generiche mantengono la regola precedente.
    const sue = R5.classiDi(c).map(([k]) => STAT_INC[k]).filter(Boolean);
    return (sue.length ? sue : ['INT', 'SAG', 'CAR']).sort((a, b) => ((c.stats || {})[b] || 0) - ((c.stats || {})[a] || 0))[0];
  };
  const modInc = (c, sp) => R5.mod((c.stats && c.stats[statInc(c, sp)]) || 10);
  const pbDi = (c) => R5.pb(c.livello || 1);
  // sp: la magia che si lancia, per contare i gradi presi alla fucina (albero5e.js)
  const cdIncantesimi = (c, sp) => 8 + pbDi(c) + modInc(c, sp) + SP.cd(c) + (sp ? AL.grado(c, sp.id) : 0);
  const bonusAttacco = (c, sp) => pbDi(c) + modInc(c, sp) + SP.colpireMagia(c) + (sp ? AL.grado(c, sp.id) : 0);

  const MODO_BERSAGLIO = {
    // chi serve toccare: 'nemico', 'alleato', 'cella' (area), 'nessuno' (su di sé / tutti)
    attacco: 'nemico', automatico: 'nemico', cura: 'alleato', buff: 'alleato'
  };

  function lanciabile(sp) {
    if (!sp) return false;
    if (sp.tempo !== 'azione' && sp.tempo !== 'bonus') return false;
    if (sp.tipo === 'evocazione') return Boolean(sp.evocato);
    if (['attacco', 'automatico', 'ts'].includes(sp.tipo)) return true;
    if (sp.tipo === 'cura') return true;
    if (sp.tipo === 'buff') return Boolean(sp.pfTemp || sp.condizione);
    if (sp.tipo === 'debuff') return Boolean(sp.dannoExtra);
    if (sp.id === 'silenzio' || sp.tipo === 'luogo') return true;
    if (sp.tipo === 'utilita') return Boolean(UTILITA[sp.id]);
    return false;
  }

  // Utilità che hanno senso in scontro: chi tocca e cosa fa (le altre servono fuori, nel racconto)
  const UTILITA = { passo_velato: 'cella', porta_dimensionale: 'cella', dissolvi_magie: 'alleato', luce: 'alleato', mano_magica: 'nessuno' };

  // Mano Magica: l'oggetto della stanza a portata che adesso prende più nemici
  const oggettoPerMano = (s, c, sp) => (s.oggetti || []).filter((o) => !o.usato && o.celle.some((q) => G.distanza(c, q) <= sp.gittata))
    .map((o) => ({ o, n: ST.colpiti(s, o).filter((t) => t.lato !== c.lato).length })).sort((a, b) => b.n - a.n).map((x) => x.o)[0] || null;
  // Silenzio serve solo contro chi prepara colpi: i capi e chi ha un attacco speciale che si ricarica
  const daZittire = (m) => m.lato !== 'pg' && m.stato === 'attivo' && Boolean(m.annuncio || m.ricarica || m.ruolo === 'capo') && !CO.ha(m, 'silenziato');
  const mortoVicino = (s, c) => Object.values(s.creature).some((o) => o.lato === c.lato && o.stato === 'morto' && G.distanza(o, c) <= 1);

  function bersaglioDi(sp) {
    if (sp.tipo === 'luogo' || sp.tipo === 'evocazione') return 'cella';
    if (sp.tipo === 'ts') return sp.area && ['cono', 'cubo', 'aura'].includes(sp.area) ? (sp.area === 'aura' ? 'nessuno' : 'cella') : sp.area ? 'cella' : 'nemico';
    if (sp.tipo === 'cura' && sp.tutti) return 'nessuno';
    if (sp.tipo === 'buff' && (sp.gittata === 0 || sp.bersagli)) return 'nessuno';
    if (sp.tipo === 'debuff' || sp.id === 'silenzio') return 'nemico';
    if (sp.tipo === 'utilita') return UTILITA[sp.id] || 'nessuno';
    return MODO_BERSAGLIO[sp.tipo] || 'nessuno';
  }

  function slotLibero(c, livelloMin, scelto) {
    if (!livelloMin) return 0;
    const s = c.slot || {};
    if (scelto && scelto >= livelloMin && s[scelto] > 0) return scelto;
    for (let l = livelloMin; l <= 9; l++) if (s[l] > 0) return l;
    return null;
  }

  // Elenco per l'interfaccia: ogni incantesimo conosciuto, con motivo se ora non si può lanciare
  const haEco = (s,c) => Object.values(s.creature).some(o => o.evocatoda === c.id && o.stato !== 'morto');
  function bloccoRichiamo(s,c,sp,cella) {
    if (haEco(s,c)) return 'richiamo_attivo';
    if (!Number.isInteger(cella.x) || !Number.isInteger(cella.y) || !G.libera(s.mappa,cella.x,cella.y) ||
        Object.values(s.creature).some(o=>o.stato!=='morto' && o.x===cella.x && o.y===cella.y)) return 'casella_occupata';
    if (G.distanza(c,cella)>sp.gittata) return 'fuori_gittata';
    if (coperto(s,c,cella)) return 'copertura_totale';
    return '';
  }
  function elenco(s, c) {
    const out = [];
    for (const id of c.incantesimi || []) {
      const sp = D5.INCANTESIMI[id];
      if (!sp) continue;
      let motivo = null;
      if (!lanciabile(sp)) motivo = 'presto';
      else if (sp.tempo === 'bonus' ? !s.turno.bonus : !s.turno.azione) motivo = 'azione';
      else if (slotLibero(c, sp.livello) === null) motivo = 'slot';
      else if (!puoPagare(c, sp)) motivo = 'prezzo';
      else if (sp.evocato && haEco(s,c)) motivo = 'richiamo';
      else if (id === 'mano_magica' && !oggettoPerMano(s, c, sp)) motivo = 'oggetto';
      else if (id === 'silenzio' && !Object.values(s.creature).some((o) => daZittire(o) && G.distanza(o, c) <= sp.gittata)) motivo = 'voce';
      else if (id === 'rinascita' && !mortoVicino(s, c)) motivo = 'caduto';
      else if (id === 'luce' && c.luce && !Object.values(s.creature).some((o) => o.lato === c.lato && !o.luce && o.stato === 'attivo' && G.distanza(o, c) <= 1)) motivo = 'luce';
      out.push({ id, nome: sp.nome, livello: sp.livello, ok: !motivo, motivo, bersaglio: bersaglioDi(sp), tipo: sp.tipo, concentrazione: sp.concentrazione });
    }
    return out;
  }

  /* alcune magie chiedono anche Vita o Eco (paga: {vita} o {eco}): mai l'ultimo punto, e chi non ha l'Eco sulla scheda non può */
  const puoPagare = (c, sp) => !sp.paga || (sp.paga.vita ? c.hp > sp.paga.vita : (c.san || 0) > sp.paga.eco);

  const scalaCantrip = (c) => { const l = c.livello || 1; return 1 + (l >= 5) + (l >= 11) + (l >= 17); };

  function dadiDanno(c, sp) {
    let [n, d, b] = [sp.danno[0], sp.danno[1], sp.bonus || 0];
    if (sp.scalaCantrip) n *= scalaCantrip(c);
    if (sp.aggMod) b += modInc(c, sp);
    b += AL.forzaMagia(c, sp);
    return [n, d, b];
  }

  function creatureInArea(s, c, sp, cella) {
    const tutte = Object.values(s.creature).filter((o) => o.stato !== 'morto');
    const dist = (o) => Math.hypot(o.x - cella.x, o.y - cella.y);
    if (sp.area === 'sfera') return tutte.filter((o) => dist(o) <= 4);
    if (sp.area === 'muro') return tutte.filter((o) => dist(o) <= 1.5);
    if (sp.area === 'aura') return tutte.filter((o) => o.id !== c.id && G.distanza(o, c) <= 3);
    if (sp.area === 'cono' || sp.area === 'cubo') {
      return tutte.filter((o) => o.id !== c.id && G.inCono(c, cella, o, 3, sp.area === 'cono' ? 0.7 : 0.35));
    }
    return [];
  }

  function coperto(s, c, t) {
    return G.copertura(s.mappa, Object.values(s.creature), c, t).livello === 3;
  }

  function rompiConcentrazione(s, c) {
    if (!c) return;
    for (const o of Object.values(s.creature)) {
      o.condizioni = (o.condizioni || []).filter((x) => !(x && x.fonte === c.id && x.dati && x.dati.conc));
    }
    c.concentrazione = null;
  }

  // Condizioni a concentrazione il cui lanciatore non si concentra più (incapacitato, SAN 0, morto): spariscono
  function ripulisci(s) {
    const tutte = Object.values(s.creature);
    for (const o of tutte) {
      if (!o.condizioni || !o.condizioni.length) continue;
      o.condizioni = o.condizioni.filter((x) => {
        if (!(x && x.dati && x.dati.conc)) return true;
        const f = s.creature[x.fonte];
        return Boolean(f && f.concentrazione && f.stato === 'attivo');
      });
    }
    for (const c of tutte) {
      if (!c.concentrazione) continue;
      const vive = tutte.some((o) => (o.condizioni || []).some((x) => x && x.fonte === c.id && x.dati && x.dati.conc));
      if (!vive && c.concentrazione.spell && !c.concentrazione.nessunaCondizione) {
        const sp = D5.INCANTESIMI[c.concentrazione.spell];
        if (sp && (sp.condizione || sp.pfTemp)) c.concentrazione = null;
      }
    }
  }

  // Anteprima per l'interfaccia: chi verrà colpito, CD o probabilità, danno medio
  function anteprima(s, c, id, cella) {
    const sp = D5.INCANTESIMI[id];
    if (!sp) return null;
    const mod = bersaglioDi(sp);
    const bers = Object.values(s.creature).find((o) => o.x === cella.x && o.y === cella.y && o.stato !== 'morto');
    let bersagli = [];
    if (sp.tipo === 'luogo') bersagli = SG.dentro(s, SG.valide(s, c, id, cella.x, cella.y));
    else if (mod === 'cella') bersagli = creatureInArea(s, c, sp, cella);
    else if (mod === 'nessuno') bersagli = sp.tipo === 'ts' ? creatureInArea(s, c, sp, c) : [c];
    else if (bers) bersagli = [bers];
    const dm = sp.danno ? (() => { const [n, d, b] = dadiDanno(c, sp); return Math.round((n * (d + 1) / 2 + b) * (sp.raggi || 1)); })() : null;
    return { sp, bersagli, cd: sp.tipo === 'ts' || (sp.tipo === 'luogo' && sp.danno) ? cdIncantesimi(c, sp) : null, dannoMedio: dm,
      attacco: sp.tipo === 'attacco' ? bonusAttacco(c, sp) : null };
  }

  function lancia(s, c, mossa, eventi, rng, H) {
    const { emetti, colpisci, infliggi, controllaFine, ok, ko } = H;
    let sp = D5.INCANTESIMI[mossa.id];
    if (!sp || !(c.incantesimi || []).includes(sp.id)) return ko('incantesimo_sconosciuto');
    if (!lanciabile(sp)) return ko('incantesimo_non_disponibile');
    if (sp.tempo === 'bonus' ? !s.turno.bonus : !s.turno.azione) return ko(sp.tempo === 'bonus' ? 'nessuna_azione_bonus' : 'nessuna_azione');
    const liv = slotLibero(c, sp.livello, mossa.livelloSlot);
    if (liv === null) return ko('niente_slot');
    if (!puoPagare(c, sp)) return ko('prezzo_troppo_alto');
    if (sp.id === 'mano_magica') {
      const o = oggettoPerMano(s, c, sp);
      return o ? ST.usa(s, c, { id: o.id, mano: true }, eventi, rng, H) : ko('nessun_oggetto');
    }

    const mod = bersaglioDi(sp);
    const tutte = Object.values(s.creature);
    let principale = null;
    let cella = null, segni = null;
    if (mod === 'nemico' || mod === 'alleato') {
      principale = s.creature[mossa.bersaglio];
      if (!principale || (principale.stato === 'morto') !== (sp.id === 'rinascita')) return ko('bersaglio_non_valido');
      if (mod === 'nemico' && (principale.lato === c.lato || principale.stato !== 'attivo')) return ko('bersaglio_non_valido');
      if (mod === 'alleato' && principale.lato !== c.lato) return ko('bersaglio_non_valido');
      if (sp.id === 'silenzio' && !daZittire(principale)) return ko('niente_da_zittire');
      if (G.distanza(c, principale) > Math.max(1, sp.gittata)) return ko('fuori_gittata');
      if (principale.id !== c.id && sp.id !== 'fiamma_sacra' && coperto(s, c, principale)) return ko('copertura_totale');
      if (sp.id === 'rinascita' && tutte.some((o) => o !== principale && o.stato !== 'morto' && o.x === principale.x && o.y === principale.y)) return ko('casella_occupata');
    } else if (mod === 'cella') {
      cella = { x: mossa.x, y: mossa.y };
      if (!Number.isFinite(cella.x) || !Number.isFinite(cella.y)) return ko('bersaglio_non_valido');
      const gc = ['cono', 'cubo'].includes(sp.area) ? 99 : sp.gittata;
      if (G.distanza(c, cella) > gc) return ko('fuori_gittata');
      if (sp.tipo === 'luogo') {
        if (coperto(s, c, cella)) return ko('copertura_totale');
        segni = SG.valide(s, c, sp.id, cella.x, cella.y);
        if (!segni.length) return ko('niente_posto');
      }
      if (sp.evocato) {
        const motivo = bloccoRichiamo(s,c,sp,cella);
        if (motivo) return ko(motivo);
      }
      if (sp.tipo === 'utilita') {
        // teletrasporto: solo su una casella libera e non occupata
        const occupata = tutte.some((o) => o !== c && o.stato !== 'morto' && o.x === cella.x && o.y === cella.y);
        if (!G.libera(s.mappa, cella.x, cella.y) || occupata) return ko('casella_occupata');
      }
    }

    // con una carica più alta del necessario la magia è più forte: un dado in più per livello
    if (sp.livello > 0 && liv > sp.livello) {
      const su = liv - sp.livello;
      sp = { ...sp, ...(sp.danno ? { danno: [sp.danno[0] + su, sp.danno[1]] } : {}), ...(sp.cura ? { cura: [sp.cura[0] + su, sp.cura[1]] } : {}), ...(sp.pfTemp ? { pfTemp: sp.pfTemp * liv } : {}) };
    }
    // si paga solo dopo i controlli
    if (sp.tempo === 'bonus') s.turno.bonus = false;
    else { s.turno.azione = false; s.turno.attacchiRimasti = 0; }
    const gratis = sp.livello > 0 && SP.gratis(c);
    if (sp.livello > 0 && !gratis) c.slot[liv] -= 1;
    if (sp.paga && sp.paga.vita) c.hp -= sp.paga.vita;
    if (sp.paga && sp.paga.eco) c.san -= sp.paga.eco;
    if (sp.concentrazione) rompiConcentrazione(s, c);
    emetti(s, eventi, { tipo: 'incantesimo', id: c.id, spell: sp.id, su: principale ? principale.id : null, cella: cella ? [cella.x, cella.y] : null, da: [c.x, c.y],
      testo: `${c.nome} lancia ${sp.nome}${sp.livello > 0 ? ` ${gratis ? '(senza spendere la carica)' : `(usa una carica magica di livello ${liv})`}` : ''}${sp.paga ? `, e ci mette ${sp.paga.vita ? `${sp.paga.vita} di Vita` : `${sp.paga.eco} di Eco`}` : ''}.` });
    // danni in più delle armi speciali sulle magie senza tiro per colpire
    const magico = { id: sp.id, magia: true, tipo: 'distanza' };
    const extra = (t) => SP.danniExtra(c, t, magico, { rng, creature: tutte }).danni;

    if (sp.evocato) {
      H.evoca(s,c,sp,cella,eventi);
    } else if (sp.tipo === 'luogo') {
      SG.lancia(s, c, sp, cella, segni, sp.danno ? { danno: dadiDanno(c, sp), cd: cdIncantesimi(c, sp) } : null, eventi, rng, H);
    } else if (sp.tipo === 'attacco') {
      const raggi = sp.scalaRaggi ? scalaCantrip(c) : (sp.raggi || 1);
      const att = {
        id: sp.id, nome: sp.nome, tipo: sp.gittata <= 1 ? 'mischia' : 'distanza', bonus: bonusAttacco(c, sp),
        danno: dadiDanno(c, sp), tipoDanno: sp.dannoTipo, portata: Math.max(1, sp.gittata), gittata: [sp.gittata, sp.gittata], magia: true
      };
      for (let i = 0; i < raggi && principale.stato !== 'morto'; i++) colpisci(s, c, principale, att, eventi, rng, 'incantesimo');
    } else if (sp.tipo === 'automatico') {
      const [n, d, b] = dadiDanno(c, sp);
      const q = R5.tiraDadi([n, d, b], { rng }).tot + extra(principale);
      const e = infliggi(s, c, principale, q, sp.dannoTipo, eventi, rng, `${sp.nome} colpisce ${principale.nome} senza bisogno di tiri: ${nDanni(q)}`);
      SP.dopoDanno(s, c, principale, magico, e.inflitti, eventi, { ...H, rng });
      SG.dopoMagia(s, c, principale, eventi, H, rng);
    } else if (sp.tipo === 'ts') {
      const bersagli = mod === 'nemico' ? [principale] : creatureInArea(s, c, sp, mod === 'nessuno' ? c : cella)
        .filter((o) => o.stato === 'attivo' && (sp.id === 'fiamma_sacra' || !coperto(s, c, o) || o.id === c.id));
      const cd = cdIncantesimi(c, sp);
      const tiro = sp.danno ? R5.tiraDadi(dadiDanno(c, sp), { rng }).tot : 0;
      if (!bersagli.length) emetti(s, eventi, { tipo: 'incantesimo', id: c.id, testo: 'Nessuno è stato colpito.' });
      let ferito = null;
      for (const t of bersagli) {
        const r = CO.tiroSalvezza(t, sp.ts, cd, { rng, contro: sp.condizione });
        emetti(s, eventi, { tipo: 'salvezza', id: t.id, ok: r.ok, tot: r.tot, cd,
          tiro: { dado: 'd20', valore: r.tiro, dadi: r.dadi || [r.tiro], mod: r.tot - r.tiro, totale: r.tot, contro: cd, vantaggio: null,
            esito: r.tiro === 20 ? 'critico' : r.ok ? 'successo' : r.tiro === 1 ? 'fallimento critico' : 'fallimento' },
          testo: `${t.nome} tira per resistere con ${CON_CAR[sp.ts] || sp.ts}: ${r.tot} contro una Difficoltà di ${cd}. ${r.ok ? 'Resiste.' : 'Non ce la fa.'}` });
        if (sp.danno) {
          const pieno = tiro + (t.lato !== c.lato ? extra(t) : 0);
          const q = r.ok ? (sp.livello === 0 ? 0 : Math.floor(pieno / 2)) : pieno;
          if (q > 0 && infliggi(s, c, t, q, sp.dannoTipo, eventi, rng, `${sp.nome} ferisce ${t.nome}: ${nDanni(q)}`).inflitti > 0 && t.lato !== c.lato) ferito = t;
        }
        if (sp.condizione && !r.ok && t.stato === 'attivo') {
          CO.aggiungi(t, sp.condizione, { fonte: c.id, dati: { turni: 10, conc: Boolean(sp.concentrazione), rs: { stat: sp.ts, cd } } });
          emetti(s, eventi, { tipo: 'condizione', id: t.id, testo: `${t.nome} è ${sp.condizione.replace(/_/g, ' ')}.` });
        }
      }
      if (ferito) {
        SP.dopoDanno(s, c, ferito, magico, 1, eventi, { ...H, rng });
        SG.dopoMagia(s, c, ferito, eventi, H, rng);
      }
    } else if (sp.id === 'rinascita') {
      Object.assign(principale, { stato: 'attivo', hp: 1, morte: { successi: 0, fallimenti: 0 } });
      CO.aggiungi(principale, 'prono');
      emetti(s, eventi, { tipo: 'cura', id: principale.id, cura: 1, testo: `${principale.nome} riapre gli occhi, con 1 di Vita.` });
    } else if (sp.id === 'luce') {
      principale.luce = true;
      emetti(s, eventi, { tipo: 'buff', id: principale.id, testo: `${principale.nome} fa luce: il buio si allontana.` });
    } else if (sp.tipo === 'cura') {
      const bers = sp.tutti
        ? tutte.filter((o) => o.lato === c.lato && o.stato !== 'morto' && G.distanza(o, c) <= sp.gittata).slice(0, 6)
        : [principale];
      const tiro = sp.cura ? R5.tiraDadi([sp.cura[0], sp.cura[1], sp.aggMod ? modInc(c, sp) : 0], { rng }).tot + SP.curaPiu(c) + AL.forzaMagia(c, sp) : 0;
      for (const t of bers) {
        if (sp.cura) {
          const q = Math.max(1, tiro);
          const eraGiu = t.hp === 0;
          t.hp = Math.min(t.hpMax, t.hp + q);
          if (eraGiu && t.hp > 0) {
            t.stato = 'attivo';
            t.morte = { successi: 0, fallimenti: 0 };
            CO.aggiungi(t, 'prono');
          }
          emetti(s, eventi, { tipo: 'cura', id: t.id, cura: q, testo: `${t.nome} recupera ${q} di Vita${eraGiu ? ' e si rialza a fatica' : ''}.` });
          if (t.lato === c.lato) SG.benedice(s, c, t, eventi, H);
        }
        if (sp.id === 'stabilizzare' && t.hp === 0 && t.stato === 'privo_di_sensi') {
          t.stato = 'stabilizzato';
          emetti(s, eventi, { tipo: 'stabile', id: t.id, testo: `${t.nome} è stabile.` });
        }
        for (const cond of sp.rimuoveCond || []) CO.togli(t, cond);
        if (sp.sospendeFollia || sp.curaFollia) {
          CO.togli(t, 'follia');
          if (sp.curaFollia) t.follieIndefinite = [];
          emetti(s, eventi, { tipo: 'rinsavisce', id: t.id, testo: `${t.nome} torna lucido.` });
        }
      }
    } else if (sp.tipo === 'buff' && sp.bersagli) {
      // Benedizione: gli alleati più vicini entro la gittata, te compreso
      const vicini = tutte.filter((o) => o.lato === c.lato && o.stato === 'attivo' && G.distanza(o, c) <= sp.gittata)
        .sort((p, q) => G.distanza(p, c) - G.distanza(q, c) || (p.id < q.id ? -1 : 1)).slice(0, sp.bersagli);
      for (const t of vicini) {
        CO.aggiungi(t, sp.condizione, { fonte: c.id, dati: { turni: 10, conc: Boolean(sp.concentrazione) } });
        emetti(s, eventi, { tipo: 'buff', id: t.id, testo: `${t.nome} è ${sp.condizione.replace(/_/g, ' ')}.` });
      }
    } else if (sp.tipo === 'debuff') {
      CO.aggiungi(principale, 'segnato', { fonte: c.id, dati: { turni: 10, conc: Boolean(sp.concentrazione), dannoExtra: [...sp.dannoExtra, 0].slice(0, 3) } });
      emetti(s, eventi, { tipo: 'condizione', id: principale.id, testo: `${principale.nome} è segnato: ogni colpo di ${c.nome} gli farà più male.` });
    } else if (sp.id === 'silenzio') {
      // niente tiro: il colpo che sta preparando si spegne di sicuro. Poi, alla fine di ogni suo turno, prova a liberarsi
      CO.aggiungi(principale, 'silenziato', { fonte: c.id, dati: { turni: 10, conc: true, rs: { stat: 'SAG', cd: cdIncantesimi(c, sp) } } });
      emetti(s, eventi, { tipo: 'condizione', id: principale.id, testo: `Attorno a ${principale.nome} non c'è più nessun suono.` });
      ST.interrompi(s, principale, eventi, H);
    } else if (sp.tipo === 'utilita' && mod === 'cella') {
      const partenza = [c.x, c.y];
      c.x = cella.x;
      c.y = cella.y;
      emetti(s, eventi, { tipo: 'teletrasporto', id: c.id, x: c.x, y: c.y, da: partenza, testo: `${c.nome} svanisce e ricompare poco lontano.` });
    } else if (sp.id === 'dissolvi_magie') {
      // toglie le condizioni messe da creature dell'altro lato (magie, urla, fango della tana)
      const prima = (principale.condizioni || []).length;
      principale.condizioni = (principale.condizioni || []).filter((x) => {
        const f = x && x.fonte && s.creature[x.fonte];
        return !(f && f.lato !== principale.lato);
      });
      const tolte = prima - principale.condizioni.length;
      emetti(s, eventi, { tipo: 'buff', id: principale.id, testo: tolte ? `Gli effetti nemici su ${principale.nome} si dissolvono.` : `Su ${principale.nome} non c'era niente da dissolvere.` });
    } else if (sp.tipo === 'buff') {
      const t = principale || c;
      if (sp.pfTemp) {
        const q = sp.pfTemp + AL.forzaMagia(c, sp);
        t.hpTemp = Math.max(t.hpTemp || 0, q);
        emetti(s, eventi, { tipo: 'buff', id: t.id, testo: `${t.nome} guadagna ${q} di Vita temporanea, che si consuma per prima.` });
      }
      if (sp.condizione) {
        CO.aggiungi(t, sp.condizione, { fonte: c.id, dati: { turni: 10, conc: Boolean(sp.concentrazione) } });
        emetti(s, eventi, { tipo: 'buff', id: t.id, testo: `${t.nome} diventa ${sp.condizione.replace(/_/g, ' ')}.` });
      }
    }

    if (sp.concentrazione && c.stato === 'attivo') CO.iniziaConcentrazione(c, { spell: sp.id });
    controllaFine(s, eventi);
    return ok(eventi);
  }

  // A fine turno chi porta una condizione da incantesimo può ritirare il salvataggio
  function ritiraSalvezze(c, rng) {
    const via = [];
    for (const x of c.condizioni || []) {
      if (!x || !x.dati || !x.dati.rs) continue;
      const r = CO.tiroSalvezza(c, x.dati.rs.stat, x.dati.rs.cd, { rng });
      if (r.ok) via.push(x);
    }
    if (via.length) c.condizioni = c.condizioni.filter((x) => !via.includes(x));
    return via.map((x) => x.id);
  }

  // l'attacco di un trucchetto, per confrontarlo con l'arma: {attacco} con tiro per colpire oppure {cd, ts} se il bersaglio resiste
  function trucchettoDi(c, sp) {
    const danno = dadiDanno(c, sp);
    if (sp.scalaRaggi) danno[0] *= scalaCantrip(c);
    return { danno, medio: danno[0] * (danno[1] + 1) / 2 + (danno[2] || 0), cd: sp.tipo === 'ts' ? cdIncantesimi(c, sp) : null,
      attacco: { id: sp.id, tipo: sp.gittata <= 1 ? 'mischia' : 'distanza', bonus: bonusAttacco(c, sp), portata: 1, gittata: [sp.gittata, sp.gittata], magia: true } };
  }

  // Reazioni che partono da sole (combat5e): non hanno un pulsante, ma si possono imparare
  const REAZIONI = ['scudo', 'controincantesimo'];
  // Magie che lavorano da sole fuori dagli scontri: nessun pulsante, chi le sa ha un aiuto nelle prove (campagna.js, bonus5e)
  const SEMPRE = ['individuazione_magico'];
  const utile = (sp) => lanciabile(sp) || REAZIONI.includes(sp.id) || SEMPRE.includes(sp.id);
  const ordine = (a, b) => b.livello - a.livello || (a.nome < b.nome ? -1 : 1);
  // Magie che un personaggio può imparare ora: della sua classe, di un livello che sa lanciare, non già note
  function imparabili(classe, livello, note = []) {
    const max = Math.max(0, ...Object.keys(slotsMassimi(classe, livello)).map(Number));
    if (!max) return [];
    return Object.values(D5.INCANTESIMI).filter((sp) => sp.livello <= max && (sp.classi || []).includes(classe) && !note.includes(sp.id) && utile(sp))
      .sort(ordine);
  }
  // Quante magie nuove si sono guadagnate salendo di livello: una a livello, una ogni due per chi è incantatore a metà
  function guadagnate(classe, livello) {
    const tipo = D5.CLASSI[classe] && D5.CLASSI[classe].incantatore;
    const l = livello || 1;
    return tipo === 'mezzo' ? Math.floor(l / 2) : tipo ? l - 1 : 0;
  }
  // le stesse due domande per chi ha due classi: ognuna conta per i suoi livelli
  function imparabiliDi(p) {
    const cl = R5.classiDi(p), viste = new Map();
    for (const [k] of cl) for (const sp of imparabili(k, R5.forza(p, k), p.incantesimi || [])) viste.set(sp.id, sp);
    return [...viste.values()].sort(ordine);
  }
  const guadagnateDi = (p) => R5.classiDi(p).reduce((t, [k], i) => {
    const l = R5.forza(p, k);
    const tipo = D5.CLASSI[k] && D5.CLASSI[k].incantatore;
    return t + (i ? (tipo === 'mezzo' ? Math.ceil(l / 2) : tipo ? l : 0) : guadagnate(k, l));
  }, 0);
  // Magie di partenza: quelle della dotazione di classe (data5e.js); senza, due trucchetti e tre magie di primo livello che servono davvero
  function iniziali(classe) {
    if (!D5.CLASSI[classe] || !D5.CLASSI[classe].incantatore) return [];
    if (D5.DOTAZIONE[classe]) return [...D5.DOTAZIONE[classe].incantesimi];
    const mie = Object.values(D5.INCANTESIMI).filter((sp) => (sp.classi || []).includes(classe) && utile(sp));
    const danno = (sp) => (sp.danno ? 0 : 1);
    const di = (l, n) => mie.filter((sp) => sp.livello === l).sort((a, b) => danno(a) - danno(b)).slice(0, n).map((sp) => sp.id);
    return di(0, 2).concat(di(1, 3));
  }

  const SQ_MAGIA5E = { bloccoRichiamo, fonti, fonte, ripristinaFonti, REAZIONI, SEMPRE, utile, imparabili, guadagnate, imparabiliDi, guadagnateDi, slotDi, iniziali, trucchettoDi, dadiDanno, slotsMassimi, statInc, cdIncantesimi, bonusAttacco, elenco, lancia, anteprima, rompiConcentrazione,
    ritiraSalvezze, ripulisci, lanciabile, bersaglioDi, creatureInArea, slotLibero };

  if (isNode) module.exports = SQ_MAGIA5E;
  else root.SQ_MAGIA5E = SQ_MAGIA5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
