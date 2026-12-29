/* Baratro D&D 5e — Poteri di classe nello scontro (attivi e passivi).
   Si ricaricano a ogni scontro: nel Baratro tra due scontri c'è sempre il tempo di un riposo breve.
   Attivi: pulsanti (combat5e, mossa {tipo:'potere', id, bersaglio}). Passivi: ganci chiamati da danno5e, combat5e e magia5e. */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const R5 = isNode ? require('./rules5e.js') : root.SQ_RULES5E;
  const G = isNode ? require('./griglia5e.js') : root.SQ_GRIGLIA5E;
  const CO = isNode ? require('./condizioni5e.js') : root.SQ_CONDIZIONI5E;

  const SG = isNode ? require('./segni5e.js') : root.SQ_SEGNI5E;
  const STR = isNode ? require('./strade5e.js') : root.SQ_STRADE5E;
  const AL = isNode ? require('./albero5e.js') : root.SQ_ALBERO5E;
  const EC = isNode ? require('./ecomante5e.js') : root.SQ_ECOMANTE5E;
  const RZ = isNode ? require('./razze5e.js') : root.SQ_RAZZE5E;
  const DO = isNode ? require('./doni5e.js') : root.SQ_DONI5E;

  const FISICI = ['contundente', 'perforante', 'tagliente'];
  const GITTATA_GRIDO = 12;
  const m = (c, k) => R5.mod((c.stats && c.stats[k]) || 10);
  const vita = (n) => `${n} di Vita`;

  // costo: 'azione' | 'bonus' | null (gratis). bersaglio: 'nessuno' | 'nemico' (accanto) | 'nemico_lontano' | 'alleato'
  const POTERI = {
    guerriero: [
      { id: 'recupera_fiato', nome: 'Recupera fiato', lv: 1, costo: 'bonus', usi: (l) => (l >= 4 ? 2 : 1), breve: '1d10 + livello di Vita',
        desc: 'Azione bonus: recuperi 1 dado da 10 + il tuo livello in Vita.' },
      { id: 'impeto', nome: 'Azione impetuosa', lv: 2, costo: null, usi: () => 1, breve: 'un\'altra azione',
        desc: 'Una volta a scontro: un\'altra azione in questo turno.' }
    ],
    barbaro: [
      { id: 'ira', nome: 'Ira', lv: 1, costo: 'bonus', usi: () => 1, breve: 'metà danni, colpi più forti',
        desc: 'Azione bonus: per tutto lo scontro i danni fisici ti fanno metà male e in mischia fai +2 Sangue (+3 dal livello 9).' }
    ],
    ladro: [
      { id: 'mira_ferma', nome: 'Mira ferma', lv: 1, costo: 'bonus', usi: null, breve: 'vantaggio, ma resti fermo',
        desc: 'Azione bonus, se non ti sei mosso: il prossimo attacco ha vantaggio (e quindi l\'Attacco furtivo). In questo turno non ti muovi.' },
      { id: 'sfuggi', nome: 'Sfuggi', lv: 2, costo: 'bonus', usi: null, breve: 'via senza farti colpire',
        desc: 'Azione bonus: Disimpegno. Ti allontani senza attacchi di opportunità.' },
      { id: 'scatto_scaltro', nome: 'Scatto rapido', lv: 2, costo: 'bonus', usi: null, breve: 'passi raddoppiati',
        desc: 'Azione bonus: Scatto.' }
    ],
    monaco: [
      { id: 'raffica', nome: 'Raffica di colpi', lv: 1, costo: 'bonus', usi: (l) => l + 1, bersaglio: 'nemico', breve: '1 colpo in più (2 dal liv. 2)',
        desc: 'Azione bonus: un colpo a mani nude in più, due dal livello 2.' }
    ],
    paladino: [
      { id: 'punizione', nome: 'Punizione divina', lv: 1, costo: null, usi: (l) => 1 + Math.floor(l / 3), breve: '+2d8 al prossimo colpo',
        desc: 'Il prossimo colpo in mischia che va a segno fa +2 dadi da 8 di danni radiosi (+3 dal livello 9).' },
      { id: 'mani', nome: 'Imposizione delle mani', lv: 1, costo: 'azione', usi: () => 1, bersaglio: 'alleato', breve: '5 × livello di Vita',
        desc: 'Azione: chi tocchi (anche tu) recupera 5 × il tuo livello in Vita.' }
    ],
    ranger: [
      { id: 'preda', nome: 'Preda', lv: 1, costo: 'bonus', usi: (l) => (l >= 5 ? 3 : 2), bersaglio: 'nemico_lontano', breve: '+1d6 a ogni tuo colpo',
        desc: 'Azione bonus: segni un nemico. Ogni tuo colpo gli fa 1 dado da 6 di Sangue in più.' }
    ],
    chierico: [
      { id: 'incanala', nome: 'Preghiera di vita', lv: 2, costo: 'azione', usi: (l) => (l >= 6 ? 2 : 1), breve: 'cura tutti i vicini',
        desc: 'Azione: dividi 5 × il tuo livello in Vita tra gli alleati feriti entro 6 caselle, te compreso.' }
    ],
    mago: [
      { id: 'recupero_arcano', nome: 'Recupero arcano', lv: 1, costo: 'bonus', usi: () => 1, breve: 'ricarica una magia',
        desc: 'Azione bonus: recuperi la carica magica spesa più alta, fino a metà del tuo livello.' }
    ],
    stregone: [
      { id: 'innata', nome: 'Stregoneria innata', lv: 1, costo: 'bonus', usi: (l) => (l >= 5 ? 2 : 1), breve: 'magie con vantaggio',
        desc: 'Azione bonus: per tutto lo scontro i tuoi attacchi magici hanno vantaggio.' }
    ],
    warlock: [
      { id: 'patto_oscuro', nome: 'Voce del patto', lv: 1, costo: 'bonus', usi: () => 1, bersaglio: 'nemico_lontano', breve: 'spaventa un nemico',
        desc: 'Azione bonus: il nemico resiste con la Saggezza o resta spaventato (attacca con svantaggio) fino alla fine del tuo prossimo turno.' }
    ],
    bardo: [
      { id: 'ispirazione', nome: 'Ispirazione', lv: 1, costo: 'bonus', usi: (l) => (l >= 5 ? 4 : 3), bersaglio: 'alleato', breve: '+1d6 per colpire',
        desc: 'Azione bonus: tu o un alleato aggiungete 1 dado da 6 (da 8 dal livello 5) al prossimo tiro per colpire.' }
    ],
    druido: [
      { id: 'forma', nome: 'Forma selvatica', lv: 1, costo: 'bonus', usi: () => 1, breve: 'artigli e pelle dura',
        desc: 'Azione bonus: 4 + 3 × livello di Vita temporanea e artigli (1 dado da 8 + Saggezza) per tutto lo scontro.' }
    ]
  };

  POTERI.ecomante = EC.POTERI; // ecomante5e.js

  // Passivi: solo descrizione per la scheda, gli effetti sono nei ganci più sotto e in creatura5e
  const PASSIVI = {
    guerriero: [{ lv: 3, nome: 'Campione', desc: 'Fai un colpo critico anche con 19 sul dado da 20.' }, { lv: 5, nome: 'Attacco extra', desc: 'Attacchi due volte con un\'azione (tre dal livello 11).' }],
    barbaro: [{ lv: 5, nome: 'Attacco extra', desc: 'Attacchi due volte con un\'azione.' }],
    ranger: [{ lv: 5, nome: 'Attacco extra', desc: 'Attacchi due volte con un\'azione.' }],
    paladino: [{ lv: 5, nome: 'Attacco extra', desc: 'Attacchi due volte con un\'azione.' }],
    monaco: [{ lv: 5, nome: 'Attacco extra', desc: 'Attacchi due volte con un\'azione.' }],
    ladro: [{ lv: 1, nome: 'Attacco furtivo', desc: 'Una volta per turno, se hai vantaggio o un alleato è accanto al bersaglio: 1 dado da 6 di Sangue in più, uno in più ogni due livelli.' }],
    warlock: [{ lv: 2, nome: 'Patto feroce', desc: 'Ogni raggio della Deflagrazione Occulta aggiunge il tuo Carisma ai danni.' }],
    ecomante: EC.PASSIVI
  };
  const passivi = (classe, livello) => (PASSIVI[classe] || []).filter((p) => (livello || 1) >= p.lv);

  // poteri della classe, poi quello della strada (strade5e.js) e quello della razza (razze5e.js)
  const di = (classe, livello, razza, strada) => (POTERI[classe] || []).concat(STR.poteri(classe, livello || 1, strada), RZ.poteri(razza)).filter((p) => (livello || 1) >= p.lv);
  // i poteri di una creatura: con due classi ognuna dà i suoi, ai suoi livelli (p.liv)
  // per prima l'abilità speciale scelta alla creazione (doni5e.js), che è di chi gioca e non della classe
  const diPg = (c) => DO.poteri(c).concat(diClasse(c));
  function diClasse(c) {
    const cl = R5.classiDi(c);
    if (cl.length < 2) return AL.poteri(c, di(c.classe, c.livello, c.razza, c.strada));
    const suoi = cl.flatMap(([k]) => { const l = R5.forza(c, k); return (POTERI[k] || []).filter((p) => l >= p.lv).map((p) => ({ ...p, liv: l })); });
    return AL.poteri(c, suoi.concat(STR.poteriDi(c), RZ.poteri(c.razza).filter((p) => (c.livello || 1) >= p.lv)));
  }
  const passiviDi = (c) => R5.classiDi(c).flatMap(([k]) => passivi(k, R5.forza(c, k)));
  const livP = (c, p) => p.liv || c.livello || 1;
  const trovaP = (c, id) => diPg(c).find((p) => p.id === id);

  function usiIniziali(c) {
    const o = {};
    for (const p of diPg(c)) if (p.usi) o[p.id] = p.usi(livP(c, p));
    return o;
  }
  // salvataggi aperti a metà scontro prima dei poteri: si danno le cariche piene
  function rimasti(c, p) {
    if (!p.usi) return null;
    if (!c.poteri) c.poteri = usiIniziali(c);
    return c.poteri[p.id] == null ? p.usi(livP(c, p)) : c.poteri[p.id];
  }

  function motivoNo(s, c, p) {
    if (p.dono && DO.motivoNo(s, c)) return DO.motivoNo(s, c);
    if (p.usi && rimasti(c, p) <= 0) return 'potere_finito';
    if (p.costo === 'bonus' && !s.turno.bonus) return 'nessuna_azione_bonus';
    if (p.costo === 'azione' && !s.turno.azione) return 'nessuna_azione';
    if (p.costo === 'attacco' && !s.turno.azione && s.turno.attacchiRimasti <= 0) return 'nessuna_azione';
    if (p.voci && !EC.prezzo(c, p).ok) return 'mancano_voci';
    if (p.id === 'impeto' && s.turno.azione) return 'hai_ancora_azione';
    if (p.id === 'recupera_fiato' && c.hp >= c.hpMax) return 'sei_illeso';
    if (p.id === 'mira_ferma' && ((s.turno.azioni != null ? c.passi > 0 : s.turno.movimento < c.vel) || CO.ha(c, 'mira'))) return 'ti_sei_mosso';
    if (p.id === 'punizione' && CO.ha(c, 'punizione')) return 'gia_attivo';
    if (p.id === 'ira' && CO.ha(c, 'ira')) return 'gia_attivo';
    if (p.id === 'farsi_grande' && CO.ha(c, 'cresciuto')) return 'gia_attivo';
    if (p.id === 'sgusciare' && s.turno.disimpegno) return 'gia_attivo';
    if (p.id === 'agguato' && CO.velocita(c) === 0) return 'velocita_zero';
    if (p.id === 'urlo_del_branco' && !vicini(s, c, 2).length) return 'nessuno_vicino';
    if (p.id === 'faccia_rubata' && CO.ha(c, 'invisibile')) return 'gia_attivo';
    if (p.id === 'recupero_arcano' && slotDaRidare(c, livP(c, p)) === null) return 'cariche_piene';
    if (p.strada) return p.id === 'str_vena_storta' && slotDaRidare(c) === null ? 'cariche_piene' : STR.motivoNo(s, c, p);
    return null;
  }

  const vicini = (s, c, n) => Object.values(s.creature).filter((o) => o.lato !== c.lato && o.stato === 'attivo' && G.distanza(c, o) <= n);

  function elenco(s, c) {
    return diPg(c).map((p) => {
      const motivo = motivoNo(s, c, p);
      return { id: p.id, nome: p.nome, breve: p.breve, desc: p.desc, costo: p.costo, dono: Boolean(p.dono), bersaglio: p.bersaglio || 'nessuno', rimasti: rimasti(c, p), ...(p.voci ? { prezzo: EC.etichetta(c, p) } : {}), ok: !motivo, motivo };
    });
  }

  function slotDaRidare(c, lv) {
    const max = Math.max(1, Math.ceil((lv || c.livello || 1) / 2));
    const k = Object.keys(c.slotMax || {}).map(Number).filter((l) => l <= max && (c.slot[l] || 0) < c.slotMax[l]).sort((a, b) => b - a);
    return k.length ? k[0] : null;
  }

  // chi può essere scelto come bersaglio di un potere
  function valido(s, c, p, t) {
    if (!t || t.stato === 'morto' || (p.fai && !p.fai.every((f) => SG.puo(s, c, f, t)))) return false;
    if (p.bersaglio === 'alleato') return t.lato === c.lato && (!p.dono || t.stato === 'attivo') && G.distanza(c, t) <= (p.id === 'mani' ? 1 : p.raggio || GITTATA_GRIDO);
    if (t.lato === c.lato || t.stato !== 'attivo') return false;
    if (p.id === 'agguato' && !SG.atterra(s, c, t)) return false;
    if (p.bersaglio === 'nemico') return G.distanza(c, t) <= 1;
    return G.distanza(c, t) <= (p.raggio || GITTATA_GRIDO) && G.copertura(s.mappa, [], c, t).livello < 3;
  }

  function cura(s, t, q, eventi, H) {
    const giu = t.hp === 0;
    const vera = Math.min(q, t.hpMax - t.hp);
    t.hp += vera;
    if (giu && t.hp > 0) { t.stato = 'attivo'; t.morte = { successi: 0, fallimenti: 0 }; CO.aggiungi(t, 'prono'); }
    H.emetti(s, eventi, { tipo: 'cura', id: t.id, cura: vera, testo: `${t.nome} recupera ${vita(vera)}${giu ? ' e si rialza a fatica' : ''}.` });
  }

  // Scatto, da azione o da potere: altri passi pari alla velocità, contati anche nel totale del turno
  function passiInPiu(s, c) {
    const n = CO.velocita(c);
    s.turno.movimento += n;
    if (Number.isFinite(s.turno.movimentoTot)) s.turno.movimentoTot += n;
  }

  function usa(s, c, mossa, eventi, rng, H) {
    const p = trovaP(c, mossa.id);
    if (!p) return H.ko('potere_sconosciuto');
    const no = motivoNo(s, c, p);
    if (no) return H.ko(no);
    const t = p.bersaglio ? s.creature[mossa.bersaglio] : null;
    if (p.bersaglio && !valido(s, c, p, t)) return H.ko(p.bersaglio === 'nemico' ? 'fuori_portata' : 'bersaglio_non_valido');
    const sotto = p.id === 'ordine_secco' ? RZ.agliOrdini(s, c, t) : null;
    if (p.id === 'ordine_secco' && !sotto) return H.ko('nessuno_a_portata');
    if (p.usi) { const r = rimasti(c, p); c.poteri[p.id] = r - 1; }
    if (p.costo === 'bonus') s.turno.bonus = false;
    if (p.costo === 'azione') { s.turno.azione = false; s.turno.attacchiRimasti = 0; }
    if (p.costo === 'attacco') H.consumaAttacco(s, c);
    const lv = livP(c, p), pb = R5.pb(c.livello || 1);
    const di1 = (testo, extra) => H.emetti(s, eventi, { tipo: 'buff', id: c.id, potere: p.id, testo, ...(extra || {}) });
    const segna = (chi, id, dati) => CO.aggiungi(chi, id, { fonte: c.id, dati: dati || {} });
    switch (p.id) {
      case 'recupera_fiato': di1(`${c.nome} riprende fiato.`); cura(s, c, R5.tiraDadi([1, 10, lv], { rng }).tot, eventi, H); break;
      case 'impeto': s.turno.azione = true; di1(`${c.nome} non si ferma: un'altra azione!`); break;
      case 'ira': segna(c, 'ira'); di1(`${c.nome} va in Ira: il dolore non conta più.`); break;
      case 'mira_ferma': s.turno.movimento = s.turno.corsa = 0; segna(c, 'mira'); di1(`${c.nome} si ferma e prende la mira.`); break;
      case 'sfuggi': s.turno.disimpegno = true; di1(`${c.nome} scivola via: nessuno riesce a colpirlo mentre si allontana.`); break;
      case 'scatto_scaltro': passiInPiu(s, c); di1(`${c.nome} scatta.`); break;
      case 'raffica': {
        const mod = Math.max(m(c, 'DES'), m(c, 'FOR'));
        const colpo = { id: 'raffica', nome: 'Raffica', tipo: 'mischia', bonus: mod + pb, danno: [1, lv >= 11 ? 10 : lv >= 5 ? 8 : 6, mod], tipoDanno: 'contundente', portata: 1, gittata: null };
        for (let i = 0; i < (lv >= 2 ? 2 : 1) && t.stato === 'attivo'; i++) H.colpisci(s, c, t, colpo, eventi, rng, 'attacco');
        break;
      }
      case 'punizione': segna(c, 'punizione'); di1(`La lama di ${c.nome} si accende di luce.`); break;
      case 'mani': di1(`${c.nome} posa le mani su ${t.id === c.id ? 'di sé' : t.nome}.`, { su: t.id }); cura(s, t, 5 * lv, eventi, H); break;
      case 'preda': CO.aggiungi(t, 'segnato', { fonte: c.id, dati: { turni: 20, dannoExtra: [1, 6, 0] } }); di1(`${c.nome} sceglie la preda: ${t.nome}.`, { su: t.id }); break;
      case 'incanala': {
        di1(`${c.nome} prega ad alta voce, e qualcosa ascolta.`);
        let resto = 5 * lv;
        const feriti = Object.values(s.creature).filter((o) => o.lato === c.lato && o.stato !== 'morto' && o.hp < o.hpMax && G.distanza(o, c) <= 6).sort((a, b) => a.hp / a.hpMax - b.hp / b.hpMax);
        feriti.forEach((o, i) => { const q = Math.min(o.hpMax - o.hp, Math.ceil(resto / (feriti.length - i))); if (q > 0) { cura(s, o, q, eventi, H); resto -= q; } });
        break;
      }
      case 'recupero_arcano': { const l = slotDaRidare(c, lv); c.slot[l] = (c.slot[l] || 0) + 1; di1(`${c.nome} ritrova una magia di livello ${l}.`); break; }
      case 'innata': segna(c, 'innata'); di1(`La magia di ${c.nome} trabocca.`); break;
      case 'patto_oscuro': {
        const cd = 8 + pb + m(c, 'CAR');
        const r = CO.tiroSalvezza(t, 'SAG', cd, { rng, contro: 'spaventato' });
        if (!r.ok) CO.aggiungi(t, 'spaventato', { fonte: c.id, dati: { turni: 2 } });
        di1(r.ok ? `${t.nome} sente la voce del patto e la ignora (${r.tot} contro ${cd}).` : `${t.nome} sente la voce del patto e trema (${r.tot} contro ${cd}).`, { su: t.id });
        break;
      }
      case 'ispirazione': segna(t, 'ispirato', { dado: lv >= 5 ? 8 : 6 }); di1(`${c.nome} ispira ${t.id === c.id ? 'se stesso' : t.nome}.`, { su: t.id }); break;
      case 'forma': {
        c.hpTemp = Math.max(c.hpTemp || 0, 4 + 3 * lv);
        const mod = m(c, 'SAG');
        c.attacchi = [{ id: 'artigli', nome: 'Artigli', tipo: 'mischia', bonus: mod + pb, danno: [lv >= 5 ? 2 : 1, 8, mod], tipoDanno: 'tagliente', portata: 1, gittata: null, leggera: false }].concat((c.attacchi || []).filter((a) => a.id !== 'artigli'));
        RZ.braccia(c);
        segna(c, 'forma');
        di1(`${c.nome} cambia pelle: ${vita(c.hpTemp)} temporanea e artigli.`);
        break;
      }
      case 'soffio': {
        const cd = 8 + pb + m(c, 'COS');
        const presi = Object.values(s.creature).filter((o) => o.lato !== c.lato && o.stato === 'attivo' && G.inCono(c, t, o, p.raggio) && G.copertura(s.mappa, [], c, o).livello < 3);
        di1(`${c.nome} spalanca le fauci e il gelo riempie l'aria.`, { su: t.id });
        const danno = R5.tiraDadi([RZ.dadiSoffio(lv), 10, 0], { rng }).tot;
        for (const o of presi) {
          const ts = CO.tiroSalvezza(o, 'DES', cd, { rng });
          const q = ts.ok ? Math.floor(danno / 2) : danno;
          H.infliggi(s, c, o, q, 'freddo', eventi, rng, `${o.nome} ${ts.ok ? 'si ripara in parte' : 'gela'} (${ts.tot} contro ${cd}): ${q} Sangue`);
          if (s.finito) break;
        }
        break;
      }
      case 'scatto_furioso': passiInPiu(s, c); c.hpTemp = Math.max(c.hpTemp || 0, pb); di1(`${c.nome} abbassa la testa e carica.`); break;
      case 'intesa': CO.aggiungi(t, 'aiuto', { fonte: `intesa:${c.id}`, scade: { quando: 'inizio', di: c.id }, dati: { lato: c.lato } }); di1(`${c.nome} indica il punto debole di ${t.nome}: il prossimo attacco ha vantaggio.`, { su: t.id }); break;
      case 'spallata': {
        const cd = 8 + pb + m(c, 'FOR'), ts = CO.tiroSalvezza(t, 'FOR', cd, { rng });
        if (ts.ok) { di1(`${c.nome} carica di spalla, ma ${t.nome} regge (${ts.tot} contro ${cd}).`, { su: t.id }); break; }
        const da = [t.x, t.y], via = { x: t.x + Math.sign(t.x - c.x), y: t.y + Math.sign(t.y - c.y) };
        const mosso = !(t.immobile || t.vel === 0) && G.libera(s.mappa, via.x, via.y) && !Object.values(s.creature).some((o) => o !== t && o.stato !== 'morto' && o.x === via.x && o.y === via.y);
        if (mosso) { t.x = via.x; t.y = via.y; }
        CO.aggiungi(t, 'prono');
        // stesso evento di chi spinge a mano: la mappa lo fa vedere allo stesso modo
        H.emetti(s, eventi, { tipo: 'spingi', da: c.id, a: t.id, cd, tiro: ts.tiro, tot: ts.tot, riuscito: true, ...(mosso ? { spinto: { da, via: [[t.x, t.y]] } } : {}), testo: `${c.nome} carica di spalla: ${t.nome} ${mosso ? 'finisce indietro e ' : ''}cade a terra (${ts.tot} contro ${cd}).` });
        if (mosso) { H.calpesta(s, t, [[t.x, t.y]], eventi, rng); H.scatta(s, t, { x: da[0], y: da[1] }, t, eventi, rng, H); H.verificaPrese(s, eventi); }
        break;
      }
      case 'tocco_chiaro': di1(`${c.nome} posa una mano ${t.id === c.id ? 'sulla propria ferita' : `su ${t.nome}`}: sotto le dita la pelle si fa chiara.`, { su: t.id }); cura(s, t, R5.tiraDadi([pb, 4, 0], { rng }).tot, eventi, H); break;
      case 'farsi_grande': segna(c, 'cresciuto'); di1(`${c.nome} cresce di una testa, e l'armatura con lui.`); break;
      case 'serrarsi': CO.aggiungi(c, 'serrato', { fonte: c.id, scade: { quando: 'inizio', di: c.id } }); di1(`${c.nome} pianta i piedi e chiude ogni giuntura.`); break;
      case 'tirare_a_se': {
        const cd = 8 + pb + m(c, 'FOR'), ts = CO.tiroSalvezza(t, 'FOR', cd, { rng }), da = [t.x, t.y], via = [];
        const libera = (x, y) => G.libera(s.mappa, x, y) && !Object.values(s.creature).some((o) => o !== t && o.stato !== 'morto' && o.x === x && o.y === y);
        if (!ts.ok && !(t.immobile || t.vel === 0)) while (G.distanza(c, t) > 1) {
          const x = t.x + Math.sign(c.x - t.x), y = t.y + Math.sign(c.y - t.y);
          if (!libera(x, y)) break;
          t.x = x; t.y = y; via.push([x, y]);
        }
        if (!via.length) { di1(`${c.nome} allunga un braccio, ma ${t.nome} ${ts.ok ? `si divincola (${ts.tot} contro ${cd})` : 'non si sposta'}.`, { su: t.id }); break; }
        H.emetti(s, eventi, { tipo: 'spingi', da: c.id, a: t.id, cd, tiro: ts.tiro, tot: ts.tot, riuscito: true, spinto: { da, via }, testo: `${c.nome} allunga un braccio e si trascina davanti ${t.nome} (${ts.tot} contro ${cd}).` });
        H.verificaPrese(s, eventi);
        break;
      }
      case 'morso': {
        const forte = Math.max(m(c, 'FOR'), m(c, 'DES')), prima = t.hp + (t.hpTemp || 0);
        H.colpisci(s, c, t, { id: 'morso', nome: 'Morso', tipo: 'mischia', bonus: forte + pb, danno: [1, 6, forte], tipoDanno: 'perforante', portata: 1, gittata: null }, eventi, rng, 'attacco');
        if (t.hp + (t.hpTemp || 0) < prima && c.stato === 'attivo') { c.hpTemp = Math.max(c.hpTemp || 0, 2 + pb); di1(`${c.nome} riprende fiato: ${vita(c.hpTemp)} temporanea.`); }
        break;
      }
      case 'urlo_del_branco': for (const o of vicini(s, c, 2)) CO.aggiungi(o, 'frastornato', { fonte: c.id, scade: { quando: 'inizio', di: c.id } }); di1(`${c.nome} urla, e i nemici intorno non sanno più da che parte guardare.`); break;
      case 'voce_rubata': {
        const cd = 8 + pb + Math.max(m(c, 'CAR'), m(c, 'SAG'), m(c, 'DES')), ts = CO.tiroSalvezza(t, 'SAG', cd, { rng });
        if (!ts.ok) CO.aggiungi(t, 'ingannato', { fonte: c.id, scade: { quando: 'inizio', di: c.id } });
        di1(ts.ok ? `${t.nome} sente una voce che conosce, e non ci casca (${ts.tot} contro ${cd}).` : `${t.nome} si volta: qualcuno l'ha chiamato con la voce di un amico (${ts.tot} contro ${cd}).`, { su: t.id });
        break;
      }
      case 'agguato': {
        const q = SG.atterra(s, c, t), da = [c.x, c.y];
        c.x = q.x; c.y = q.y;
        H.emetti(s, eventi, { tipo: 'muovi', id: c.id, x: q.x, y: q.y, da, via: [[q.x, q.y]], testo: `${c.nome} salta accanto a ${t.nome} senza un rumore.` });
        H.verificaPrese(s, eventi);
        H.calpesta(s, c, [[q.x, q.y]], eventi, rng);
        if (c.stato === 'attivo') segna(c, 'dado_in_piu');
        break;
      }
      case 'sgusciare': s.turno.disimpegno = true; di1(`${c.nome} passa fra le gambe e le lame: nessuno riesce a colpirlo mentre se ne va.`); break;
      case 'ordine_secco': di1(`${c.nome} grida un ordine a ${sotto.o.nome}: ${t.nome}, adesso.`, { su: t.id }); sotto.o.reazione = false; H.colpisci(s, sotto.o, t, sotto.a, eventi, rng, 'attacco'); break;
      // come chi è nascosto (combat5e.js): il primo attacco lo rivela; nessuna Percezione arriva a 99
      case 'faccia_rubata': CO.aggiungi(c, 'invisibile', { fonte: 'nascondersi', scade: { quando: 'inizio', di: c.id }, dati: { furtivita: 99, faccia: true } }); di1(`${c.nome} cambia faccia, e per i nemici è uno di loro.`); break;
      default: if (p.dono) { DO.usa(s, c, p, t, eventi, rng, H); break; } if (p.voci) { EC.usa(s, c, p, t, eventi, rng, H, cura); break; } if (!p.strada) return H.ko('potere_sconosciuto'); STR.usa(s, c, p, t, eventi, rng, H, cura);
    }
    if (p.piu && p.piu.length && !s.finito) STR.passi(s, c, p, p.piu, t, eventi, rng, H, cura);
    H.controllaFine(s, eventi);
    return H.ok(eventi);
  }

  /* ---- Passivi ---- */
  // vantaggio dato dai poteri: [motivo, …]
  function vantaggi(att, bers, attacco) {
    const out = [];
    if (CO.ha(att, 'mira')) out.push('hai preso la mira');
    if (CO.ha(att, 'dado_in_piu')) out.push('un dado in più');
    if (attacco.magia && CO.ha(att, 'innata')) out.push('stregoneria innata');
    return out;
  }
  const criticoDa = (att) => (att.lato === 'pg' && R5.forza(att, 'guerriero') >= 3 ? 19 : 20);
  const bonusColpire = (att, rng) => { const x = CO.trova(att, 'ispirato')[0]; return x ? R5.tiraDadi([1, (x.dati && x.dati.dado) || 6, 0], { rng }).tot : 0; };

  const dadiFurtivo = (lv) => Math.ceil((lv || 1) / 2);
  function furtivoPossibile(att, bers, attacco, netto, creature) {
    if (att.lato !== 'pg' || !R5.livClasse(att, 'ladro') || att.furtivoUsato || attacco.magia || netto === 'svantaggio') return false;
    if (attacco.tipo !== 'distanza' && !['pugnale', 'stocco', 'spada_corta'].includes(attacco.base || attacco.id)) return false;
    return netto === 'vantaggio' || (creature || []).some((o) => o.id !== att.id && o.lato === att.lato && o.stato === 'attivo' && G.distanza(o, bers) <= 1);
  }
  // danni in più su un colpo a segno: {danni, note, segni} (segni = cosa consumare)
  function danniExtra(att, bers, attacco, { crit, rng, netto, creature }) {
    const out = { danni: 0, note: [], segni: [] };
    if (att.lato !== 'pg') return out;
    const lv = (k) => R5.forza(att, k);
    const tira = (n, d) => R5.tiraDadi([n, d, 0], { crit, rng }).tot;
    const piu = (q, nota) => { out.danni += q; out.note.push(`${nota} +${q}`); };
    if (furtivoPossibile(att, bers, attacco, netto, creature)) { piu(tira(dadiFurtivo(R5.livClasse(att, 'ladro')), 6), 'Attacco furtivo'); out.segni.push('furtivo'); }
    if (CO.ha(att, 'ira') && attacco.tipo === 'mischia' && !attacco.magia) piu(lv('barbaro') >= 9 ? 3 : 2, 'Ira');
    if (CO.ha(att, 'cresciuto') && !attacco.magia) piu(tira(1, 4), 'Farsi grande');
    if (att.razza === 'goblin' && !att.colpoBasso && !attacco.magia) { piu(tira(1, 6), 'Colpo basso'); out.segni.push('colpo_basso'); }
    if (CO.ha(att, 'punizione') && attacco.tipo === 'mischia' && !attacco.magia) { piu(tira(lv('paladino') >= 9 ? 3 : 2, 8), 'Punizione divina'); out.segni.push('punizione'); }
    const debole = DO.colpoDebole(att, bers, { crit, rng });
    if (debole) { piu(debole, 'Punto debole'); out.segni.push('punto_debole'); }
    if (attacco.id === 'deflagrazione_occulta' && lv('warlock') >= 2) piu(Math.max(0, m(att, 'CAR')), 'Patto');
    return out;
  }
  // dopo il tiro: si consumano mira, ispirazione, punizione e furtivo
  function dopoAttacco(att, r, bers) {
    if (att.lato !== 'pg') return;
    CO.togli(att, 'mira');
    CO.togli(att, 'dado_in_piu');
    if (bers && (r.segni || []).includes('punto_debole')) CO.togli(bers, 'punto_debole');
    CO.togli(att, 'ispirato');
    for (const k of r.segni || []) { if (k === 'furtivo') att.furtivoUsato = true; else if (k === 'colpo_basso') att.colpoBasso = true; else CO.togli(att, k); }
  }
  const dimezza = (bers, tipo) => (CO.ha(bers, 'ira') || CO.ha(bers, 'serrato')) && FISICI.includes(tipo);
  function nuovoTurno(creature) { for (const c of creature) if (c.furtivoUsato) c.furtivoUsato = false; }

  const SQ_PRIVILEGI5E = { POTERI, PASSIVI, passivi, passiviDi, di, diPg, livP, trova: trovaP, usiIniziali, elenco, valido, usa, vantaggi, criticoDa, bonusColpire, danniExtra, dopoAttacco, dimezza, nuovoTurno, passiInPiu, dadiFurtivo };

  if (isNode) module.exports = SQ_PRIVILEGI5E;
  else root.SQ_PRIVILEGI5E = SQ_PRIVILEGI5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
