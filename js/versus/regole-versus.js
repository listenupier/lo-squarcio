/* Il Baratro — Versus «La Corsa al Fondo»: motore delle regole.
   Puro e deterministico: applica(S, azione, ctx) cambia lo stato o restituisce un errore leggibile.
   ctx = { dev, ora }: dev è il telefono che chiede (id del giocatore), ora il tempo dell'host in ms.
   Il dado è un generatore con seme dentro lo stato: stessa partita, stessi tiri (test e simulazioni). */
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const K = isNode ? require('./carte-versus.js') : root.SQ_VSCARTE;
  const { carta, STIGMI, VOCAZIONI } = K;

  /* ---------- dado con seme ---------- */
  function rnd(S) { // mulberry32
    let t = (S.rngS = (S.rngS + 0x6D2B79F5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const d = (S, n) => 1 + Math.floor(rnd(S) * n);
  function mescola(S, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  /* ---------- utilità di stato ---------- */
  const gioc = (S, id) => S.giocatori.find((g) => g.id === id) || null;
  const nomeDi = (S, id) => gioc(S, id)?.nome || '?';
  function log(S, txt, tono) { S.log.push({ n: ++S.logN, txt, tono: tono || '' }); if (S.log.length > 80) S.log.shift(); }
  function pesca(S, mazzo) {
    if (!S.mazzi[mazzo].length) { S.mazzi[mazzo] = mescola(S, S.scarti[mazzo]); S.scarti[mazzo] = []; }
    return S.mazzi[mazzo].pop() || null;
  }
  function pescaIn(S, g, mazzo, n) { const prese = []; for (let i = 0; i < n; i++) { const c = pesca(S, mazzo); if (c) { g.mano.push(c); prese.push(c); } } return prese; }
  const scarta = (S, uid) => { const c = carta(uid); if (c && !c.guardiano) S.scarti[c.mazzo].push(uid); };
  const togliDaMano = (g, uid) => { const i = g.mano.indexOf(uid); if (i < 0) return false; g.mano.splice(i, 1); return true; };
  const inScontro = (S, id) => !!(S.scontro && (S.scontro.eroe === id || S.scontro.alleato === id));
  const inAgguato = (S, id) => !!(S.agguato && S.turno.chi !== id && !S.agguato.passati.includes(id));
  const mioTurno = (S, id) => S.fase === 'gioco' && !S.prep && S.turno && S.turno.chi === id;
  const rel = (n) => `${n} ${n === 1 ? 'Reliquiario' : 'Reliquiari'}`;
  const leader = (S) => Math.max(...S.giocatori.map((g) => g.strato));

  /* ---------- forze ---------- */
  const equipaggiati = (g) => g.equip.map(carta).filter(Boolean);
  const somma = (arr, k) => arr.reduce((s, x) => s + (x[k] || 0), 0);
  const stigmiDi = (g) => g.stigmi.map((s) => STIGMI[s]).filter(Boolean);
  const voc = (g) => VOCAZIONI[g.vocazione] || {};
  const leggeDi = (S) => K.LEGGI.find((l) => l.id === S.legge) || {};
  // Bonus della Legge in vigore: chi è più in alto di tutti
  const daLegge = (S, g) => (leggeDi(S).ultimo && g.strato === Math.min(...S.giocatori.map((x) => x.strato)) ? leggeDi(S).ultimo : 0);
  function forzaPropria(g) { return g.strato + K.bonusBestia(g.bestia) + somma(equipaggiati(g), 'bonus') + (g.bestia ? somma(equipaggiati(g), 'guinzaglio') : 0) + somma(stigmiDi(g), 'forza'); }
  /* Regole proprie di mostri e oggetti: dipendono da chi combatte. Valgono sia nello scontro sia per stimare una sfida. */
  const ultimoDi = (S, g) => g.strato === Math.min(...S.giocatori.map((x) => x.strato));
  function regolaMostro(S, c, e) {
    const og = equipaggiati(e), nMano = e.nMano != null ? e.nMano : e.mano.length; let n = 0;
    if (c.perCarta) n += Math.floor(nMano / 2) * c.perCarta;
    if (c.perOggetto) n += og.length * c.perOggetto;
    if (c.perCrepa) n += Math.min(S.crepe || 0, K.CREPE_MAX) * c.perCrepa;
    if (c.avido && e.lumite >= 500) n += c.avido;
    if (c.ingombro && og.some((o) => o.ingombrante)) n += c.ingombro;
    if (c.odia && c.odia === e.vocazione) n += 4;
    if (c.teme && og.some((o) => o.tag === c.teme)) n -= 4;
    return n;
  }
  // Quanto valgono in più (o in meno) gli oggetti di g contro queste creature
  function regolaOggetti(S, g, creature, ruolo) {
    let n = 0; const inMano = (o) => o.slot === 'mano' || o.slot === 'due_mani', nulle = creature.some((c) => c.ignoraArmi);
    for (const o of equipaggiati(g)) {
      if (nulle && inMano(o)) { n -= o.bonus; continue; }
      if (o.contro && creature.some((c) => c.genere === o.contro)) n += o.piu;
      if (o.solo && ruolo === 'solo') n += o.solo;
      if (o.aiuto && ruolo === 'aiuto') n += o.aiuto;
      if (o.ultimo && ultimoDi(S, g)) n += o.ultimo;
    }
    return n;
  }
  // Stime per chi deve decidere se sfidare una carta che ha in mano
  const forzaCarta = (S, g, uid) => { const c = carta(uid); return c.forza + (leggeDi(S).forzaCreature || 0) + regolaMostro(S, c, g); };
  const forzaDaSolo = (S, g, uid) => forzaPropria(g) - (g.malus || 0) + (voc(g).forzaSolo || 0) + daLegge(S, g) + (uid ? regolaOggetti(S, g, [carta(uid)], 'solo') : 0);
  function forzaEroe(S) {
    const sc = S.scontro, e = gioc(S, sc.eroe);
    let f = forzaPropria(e) - (e.malus || 0) + sc.bonusEroe + daLegge(S, e);
    const cr = sc.creature.map((c) => carta(c.uid)); f += regolaOggetti(S, e, cr, sc.alleato ? 'eroe' : 'solo');
    if (sc.alleato && !sc.traditore) f += forzaAiuto(gioc(S, sc.alleato)) + regolaOggetti(S, gioc(S, sc.alleato), cr, 'aiuto');
    if (!sc.alleato && voc(e).forzaSolo) f += voc(e).forzaSolo;
    if (sc.creature.some((c) => carta(c.uid).guardiano)) f += sigilloDi(S) * (e.sigilli || 0);
    return f;
  }
  const TROPPO_FORTE = 6; // una creatura così più forte di te non ti salta addosso: va in mano, e puoi sfidarla lo stesso cercando aiuto
  const SIGILLO = 2; // valore predefinito: ogni creatura uccisa allo strato 11 indebolisce il Guardiano per te
  const guardianoDi = (S) => carta(S.guardiano) || K.GUARDIANO;
  const sigilloDi = (S) => guardianoDi(S).sigillo || SIGILLO;
  // forza in più del Guardiano di questa partita (rivali al tavolo, sfide fallite)
  const extraGuardiano = (S) => { const G = guardianoDi(S); return (G.perRivale || 0) * (S.giocatori.length - 1) + (S.guardianoCresce || 0); };
  function forzaAiuto(g) { return forzaPropria(g) + somma(stigmiDi(g), 'forzaAiuto'); }
  function forzaCreature(S) {
    const sc = S.scontro, e = gioc(S, sc.eroe);
    let f = sc.creature.reduce((s, c) => s + carta(c.uid).forza + c.bonus + regolaMostro(S, carta(c.uid), e), 0) + sc.bonusCreature + (leggeDi(S).forzaCreature || 0);
    if (sc.traditore) f += forzaAiuto(gioc(S, sc.traditore));
    return f;
  }
  function modFuga(g) { return somma(equipaggiati(g), 'fuga') + somma(stigmiDi(g), 'fuga') + (voc(g).fuga || 0); }
  function orroreSu(g, base) {
    if (base <= 0) return 0;
    const prot = equipaggiati(g).filter((c) => c.orrore < 0).length + (voc(g).orrore ? 1 : 0);
    return Math.max(0, base + somma(stigmiDi(g), 'orrore') - prot);
  }

  /* ---------- crepe e Leggi ---------- */
  function cambiaLegge(S) {
    const altre = K.LEGGI.filter((l) => l.id !== S.legge), l = altre[Math.floor(rnd(S) * altre.length)];
    S.legge = l.id; S.leggeN = (S.leggeN || 0) + 1;
    if (l.dono) for (const g of S.giocatori) g.lumite += l.dono;
    log(S, `Legge del Baratro: «${l.nome}». ${l.testo}`, 'legge');
  }
  // Ogni disgrazia grossa apre una crepa: cambia la Legge per tutti e avvicina il fondo
  function crepa(S, perche) {
    if (S.fase !== 'gioco') return;
    S.crepe = (S.crepe || 0) + 1; S.crepaPer = perche;
    log(S, `${perche}: si apre una crepa (${Math.min(S.crepe, K.CREPE_MAX)} di ${K.CREPE_MAX}).`, 'crepa');
    cambiaLegge(S);
    if (S.crepe === K.CREPE_MAX) log(S, `Il fondo sale! Da ora ${guardianoDi(S).nome} si sfida da qualunque strato.`, 'guardiano');
  }
  const fondoSale = (S) => (S.crepe || 0) >= K.CREPE_MAX;

  /* ---------- debiti segreti con Caldrith Venn ---------- */
  function daiDebito(S, g) {
    const liberi = K.DEBITI.filter((x) => x.id !== (g.debito && g.debito.id) && !S.giocatori.some((o) => o.debito && o.debito.id === x.id));
    g.debito = { id: liberi[Math.floor(rnd(S) * liberi.length)].id, fatti: 0 };
  }
  function conta(S, g, ev) {
    const x = g && g.debito && K.DEBITI.find((q) => q.id === g.debito.id); if (!x || x.ev !== ev || S.fase !== 'gioco') return;
    if (++g.debito.fatti < x.n) return;
    // chi è ultimo paga con più disperazione, e scende di due
    const ultimo = g.strato === Math.min(...S.giocatori.map((o) => o.strato)) && g.strato < leader(S), prima = g.strato;
    if (g.strato < 10) g.strato = Math.min(10, g.strato + (ultimo ? 2 : 1));
    pescaIn(S, g, 'reliquiari', 1); g.pagati = (g.pagati || 0) + 1;
    S.pagato = { n: ((S.pagato && S.pagato.n) || 0) + 1, chi: g.id, id: x.id };
    log(S, `${g.nome} paga il suo debito segreto, «${x.nome}»: ${x.testo.replace(/\.$/, '').toLowerCase()}. ${g.strato > prima ? `Scende allo strato ${g.strato} e pesca` : 'Pesca un Reliquiario'}.`, 'debito');
    daiDebito(S, g);
  }

  /* ---------- Sanità, Stigmi, Perduto ---------- */
  function perdiSan(S, g, n, perche) {
    if (n <= 0 || g.perduto) return;
    g.san = Math.max(0, g.san - n);
    log(S, `${g.nome} perde ${n} Sanità${perche ? ' (' + perche + ')' : ''}.`, 'ko');
    if (g.san <= 0) diventaPerduto(S, g);
  }
  function diventaPerduto(S, g) {
    g.perduto = true; g.san = 0;
    log(S, `${g.nome} è Perduto: per un giro gioca per il Baratro.`, 'perduto');
    if (S.scontro) {
      if (S.scontro.eroe === g.id) chiudiScontro(S, 'perduto');
      else if (S.scontro.alleato === g.id) { S.scontro.alleato = null; S.scontro.patto = null; }
    }
    crepa(S, `${g.nome} si è perduto`);
  }
  function daiStigma(S, g, id) {
    if (id === 'spergiuro') { if (!g.stigmi.includes(id)) g.stigmi.push(id); log(S, `${g.nome} riceve lo Stigma Spergiuro: ha tradito un patto.`, 'ko'); return; }
    const liberi = K.STIGMI_CASUALI.filter((s) => !g.stigmi.includes(s));
    if (g.stigmi.filter((s) => s !== 'spergiuro').length >= K.STIGMI_MAX || !liberi.length) { perdiSan(S, g, 3, 'nessuno spazio per un altro Stigma'); return; }
    const s = id && liberi.includes(id) ? id : liberi[Math.floor(rnd(S) * liberi.length)];
    g.stigmi.push(s); log(S, `Sulla pelle di ${g.nome} compare uno Stigma: ${STIGMI[s].nome}. ${STIGMI[s].testo}`, 'stigma');
  }

  /* ---------- effetti (Sussurri e Ferite) ---------- */
  function perdiOggetti(S, g, n) {
    for (let i = 0; i < (n || 1); i++) {
      if (!g.equip.length) return;
      const migliore = g.equip.slice().sort((a, b) => (carta(b).bonus - carta(a).bonus) || (carta(b).valore - carta(a).valore))[0];
      g.equip.splice(g.equip.indexOf(migliore), 1); scarta(S, migliore);
      log(S, `${g.nome} perde ${carta(migliore).nome}.`, 'ko');
    }
  }
  function risali(S, g, n) { const prima = g.strato; g.strato = Math.max(1, g.strato - n); if (g.strato < prima) log(S, `${g.nome} risale a ${K.STRATI[g.strato - 1]} (strato ${g.strato}).`, 'ko'); }
  function spoglia(S, g) {
    log(S, `${g.nome} muore nel buio. Gli altri si dividono il suo equipaggiamento.`, 'morte');
    if (g.bestia) { scarta(S, g.bestia); g.bestia = null; }
    crepa(S, `${g.nome} è morto`);
    const altri = S.giocatori.filter((x) => x.id !== g.id).sort((a, b) => a.strato - b.strato);
    const oggetti = g.equip.slice().sort((a, b) => carta(b).bonus - carta(a).bonus); g.equip = [];
    oggetti.forEach((uid, i) => { if (!altri.length) return scarta(S, uid); const r = altri[i % altri.length]; r.mano.push(uid); log(S, `${r.nome} prende ${carta(uid).nome}.`); });
  }
  // Trappole e aiuti si sommano fino a un tetto: chi non combatte da un po' non deve restare inchiodato
  const carica = (g, n) => { g.malus = Math.max(-K.CARICO_MAX, Math.min(K.CARICO_MAX, (g.malus || 0) + n)); };
  function applicaEffetto(S, g, ef, perche) {
    switch (ef.tipo) {
      case 'san': return perdiSan(S, g, ef.n, perche);
      case 'strato': return risali(S, g, ef.n);
      case 'oggetto': return perdiOggetti(S, g, ef.n || 1);
      case 'stigma': return daiStigma(S, g);
      case 'spoglia': return spoglia(S, g);
      case 'malus': carica(g, ef.n); return log(S, `${g.nome} avrà -${ef.n} al prossimo scontro.`, 'ko');
      case 'lumite': { const tolti = Math.min(g.lumite, ef.n); g.lumite -= tolti; return log(S, `${g.nome} perde ${tolti} lumite.`, 'ko'); }
      case 'disarma': { const armi = g.equip.filter((u) => ['mano', 'due_mani'].includes(carta(u).slot)); g.equip = g.equip.filter((u) => !armi.includes(u)); g.mano.push(...armi); return log(S, armi.length ? `A ${g.nome} cadono le armi: ${armi.map((u) => carta(u).nome).join(' e ')}.` : `${g.nome} non impugnava niente.`, 'ko'); }
      case 'dona': { const t = S.giocatori.filter((x) => x.id !== g.id).sort((a, b) => a.strato - b.strato)[0], u = g.mano.slice().sort((a, b) => K.pregio(b) - K.pregio(a))[0]; if (!t || !u) return; togliDaMano(g, u); t.mano.push(u); return log(S, `Una carta di ${g.nome} scivola nella mano di ${t.nome}.`, 'ko'); }
      case 'vocazione': { const da = Object.keys(VOCAZIONI).filter((v) => v !== g.vocazione); g.vocazione = da[Math.floor(rnd(S) * da.length)]; return log(S, `${g.nome} ora è ${VOCAZIONI[g.vocazione].nome}.`, 'stigma'); }
      case 'meta': { const n = Math.floor(g.lumite / 2); g.lumite -= n; return log(S, `${g.nome} perde ${n} lumite.`, 'ko'); }
      case 'bestia': if (!g.bestia) return perdiSan(S, g, ef.n, perche); log(S, `${carta(g.bestia).nome} scappa da ${g.nome}.`, 'ko'); scarta(S, g.bestia); g.bestia = null; return;
      case 'scarta': for (let i = 0; i < ef.n && g.mano.length; i++) { const uid = g.mano.splice(Math.floor(rnd(S) * g.mano.length), 1)[0]; scarta(S, uid); } return log(S, `${g.nome} scarta ${ef.n} carte a caso.`, 'ko');
    }
  }
  /* ---------- eventi: succedono a tutto il tavolo ---------- */
  function accade(S, g, c) {
    log(S, `${c.nome}. ${c.testo}`, 'evento');
    const strati = S.giocatori.map((x) => x.strato), min = Math.min(...strati), max = Math.max(...strati);
    const dopo = (x) => gioc(S, S.ordine[(S.ordine.indexOf(x.id) + 1) % S.ordine.length]);
    const ruota = (k) => { const v = S.giocatori.map((x) => [dopo(x), x[k]]); for (const [t, y] of v) t[k] = y; };
    switch (c.ev) {
      case 'fiera': for (const x of S.giocatori) pescaIn(S, x, 'reliquiari', 1); return;
      case 'notte': for (const x of S.giocatori) perdiSan(S, x, 2, c.nome); return;
      case 'canto': for (const x of S.giocatori) if (!x.perduto) x.san = Math.min(K.SAN_MAX, x.san + 4); return;
      case 'frana': if (max > min) for (const x of S.giocatori) if (x.strato === max) risali(S, x, 1); return;
      case 'corda': for (const x of S.giocatori) if (x.strato === min && x.strato < 10) { x.strato++; log(S, `${x.nome} scende allo strato ${x.strato}.`, 'scendi'); } return;
      case 'mani': return ruota('mano');
      case 'nomi': { const v = S.giocatori.map((x) => [x, dopo(x).vocazione]); for (const [x, y] of v) x.vocazione = y; return; }
      case 'gabella': { const r = S.giocatori.slice().sort((a, b) => b.lumite - a.lumite)[0], parte = Math.floor(r.lumite / 2 / (S.giocatori.length - 1) / 10) * 10; for (const x of S.giocatori) if (x !== r) { x.lumite += parte; r.lumite -= parte; } return log(S, `${r.nome} paga ${parte} lumite a testa.`, 'patto'); }
      case 'crepa': return crepa(S, 'Uno schianto nel pozzo');
      case 'conto': pescaIn(S, g, 'reliquiari', 2); return perdiSan(S, g, 3, c.nome);
    }
  }
  // Un Sussurro colpisce g: il Sigillo antico in mano lo annulla da solo
  function colpisciSussurro(S, g, uid, da) {
    const c = carta(uid);
    const sig = g.mano.find((u) => carta(u).annulla);
    if (sig) { togliDaMano(g, sig); scarta(S, sig); log(S, `${g.nome} spezza «${c.nome}» con il Sigillo antico.`, 'ok'); return; }
    log(S, `${da ? nomeDi(S, da) + ' sussurra' : 'La Soglia sussurra'} «${c.nome}» su ${g.nome}. ${c.testo}`, 'sussurro');
    applicaEffetto(S, g, c.effetto, c.nome);
  }

  /* ---------- equipaggiamento ---------- */
  function puoEquipaggiare(g, uid) {
    const c = carta(uid); if (!c || c.tipo !== 'equip') return 'Non è un oggetto da indossare';
    const altri = g.equip.filter((u) => u !== uid).map(carta);
    const mani = (x) => x.slot === 'mano' ? 1 : x.slot === 'due_mani' ? 2 : 0;
    const daTogliere = [];
    if (c.slot === 'mano' || c.slot === 'due_mani') {
      let usate = altri.reduce((s, x) => s + mani(x), 0);
      const inMano = g.equip.filter((u) => mani(carta(u)) > 0);
      while (usate + mani(c) > 2 && inMano.length) { const via = inMano.shift(); daTogliere.push(via); usate -= mani(carta(via)); }
    } else { const stesso = g.equip.find((u) => carta(u).slot === c.slot); if (stesso) daTogliere.push(stesso); }
    if (c.ingombrante) { const ing = g.equip.find((u) => carta(u).ingombrante && !daTogliere.includes(u)); if (ing) daTogliere.push(ing); }
    return { daTogliere };
  }

  /* ---------- scontro ---------- */
  // Il dado aspetta l'eroe: finché non dice «Combatti» ha tempo per leggere, cercare aiuto, giocare carte.
  // Da quel momento gli altri hanno i 12 secondi per intervenire; se cambia qualcosa, la parola torna all'eroe.
  function dai(S, ora, ms) { S.finestra.scade = ora + ms; S.finestra.tot = ms; }
  function apriFinestra(S, ora) { S.finestra = { scade: 0, tot: 0, passati: [] }; dai(S, ora, K.EROE_MS); }
  function riapriFinestra(S, ora) {
    const aEroe = !S.finestra.passati.includes(S.scontro.eroe), resta = S.finestra.scade - ora;
    S.finestra.passati = [];
    if (!aEroe || resta < K.RISPOSTA_MS) dai(S, ora, K.RISPOSTA_MS);
  }
  function iniziaScontro(S, eroeId, uid, ora, bonus) {
    const e = gioc(S, eroeId); S.scambio = null;
    S.scontro = { eroe: eroeId, creature: [{ uid, bonus: bonus || 0 }], alleato: null, patto: null, traditore: null, bonusEroe: 0, bonusCreature: 0, fugaCerta: [], scommesse: {}, contro: S.turno.chi === eroeId ? (S.turno.contro || []).slice() : [], n: ++S.scontriN };
    const c = carta(uid);
    log(S, `${e.nome} affronta ${c.nome} (forza ${c.forza + (bonus || 0)}).`, 'scontro');
    perdiSan(S, e, orroreSu(e, c.orrore), 'orrore');
    if (S.scontro) apriFinestra(S, ora);
  }
  function aggiungiCreatura(S, uid) {
    S.scontro.creature.push({ uid, bonus: 0 });
    const c = carta(uid), e = gioc(S, S.scontro.eroe);
    log(S, `Dal buio arriva anche ${c.nome} (forza ${c.forza}).`, 'scontro');
    perdiSan(S, e, orroreSu(e, c.orrore), 'orrore');
    if (S.scontro && S.scontro.alleato) perdiSan(S, gioc(S, S.scontro.alleato), Math.floor(orroreSu(gioc(S, S.scontro.alleato), c.orrore) / 2), 'orrore');
  }
  // Chi deve ancora decidere nella finestra: chi ha passato no; chi non ha nulla da giocare passa da solo (tranne l'eroe, che dice «Combatti»)
  function inAttesa(S) {
    if (!S.finestra || !S.scontro) return [];
    const sc = S.scontro;
    return S.giocatori.filter((g) => {
      if (S.finestra.passati.includes(g.id)) return false;
      if (sc.patto && sc.patto.a === g.id) return true;
      if (g.id === sc.eroe) return true;
      return giocabili(S, g.id).length > 0 || puoPossedere(S, g.id) || puoScommettere(S, g.id);
    }).map((g) => g.id);
  }
  // Solo scommesse in sospeso: bastano pochi secondi
  const soloScommesse = (S) => inAttesa(S).every((id) => id !== S.scontro.eroe && !giocabili(S, id).length && !puoPossedere(S, id) && !(S.scontro.patto && S.scontro.patto.a === id));

  /* ---------- scommesse e possessioni: chi non combatte ha sempre qualcosa da fare ---------- */
  function puoScommettere(S, id) {
    const sc = S.scontro, g = gioc(S, id);
    return !!(sc && S.finestra && g && !g.perduto && id !== sc.eroe && id !== sc.alleato && !sc.scommesse[id] && g.lumite >= K.POSTA);
  }
  // Probabilità esatta, contando i dadi speciali
  const dueDadi = (S) => S.scontro.creature.some((c) => carta(c.uid).dueDadi);
  function probEroe(S) {
    const x = forzaEroe(S) - forzaCreature(S), min = S.scontro.dadoMin || 1, due = dueDadi(S); let v = 0;
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) if (Math.max(a, min) + x > (due ? Math.max(b, c) : b)) v++;
    return v / 216;
  }
  // Quanto torna in mano puntando la posta: più è improbabile, più paga
  function quota(S, su) { const p = su === 'eroe' ? probEroe(S) : 1 - probEroe(S); return Math.round(K.POSTA * (leggeDi(S).scommesse || 1) * Math.max(1, Math.min(5, Math.round(1.8 / Math.max(p, .01)) / 2)) / 10) * 10; }
  function puoPossedere(S, id) {
    const sc = S.scontro, g = gioc(S, id);
    return !!(sc && S.finestra && g && g.perduto && id !== sc.eroe && !sc.contro.includes(id) && !sc.creature.some((c) => carta(c.uid).guardiano));
  }
  const forzaSpettro = (g) => 2 + Math.ceil(g.strato / 2);
  function forseChiudiFinestra(S, ora) {
    if (!S.finestra || !S.scontro) return;
    const attesa = inAttesa(S);
    const patto = !S.scontro.alleato && S.scontro.patto;
    // un patto senza risposta decade, e l'eroe può ancora scegliere
    if (patto && attesa.length && ora >= patto.scade && !S.finestra.passati.includes(S.scontro.eroe)) {
      log(S, `${nomeDi(S, patto.a)} non risponde al patto.`); S.scontro.patto = null; S.seq++;
      if (S.finestra.scade - ora < K.RISPOSTA_MS) dai(S, ora, K.RISPOSTA_MS);
      return;
    }
    if (attesa.length && ora < S.finestra.scade) return;
    if (patto) { log(S, `${nomeDi(S, S.scontro.patto.a)} non risponde al patto.`); S.scontro.patto = null; }
    S.finestra = null; risolvi(S);
  }
  function risolvi(S) {
    const sc = S.scontro, e = gioc(S, sc.eroe);
    const de = Math.max(d(S, 6), sc.dadoMin || 1), dc = dueDadi(S) ? Math.max(d(S, 6), d(S, 6)) : d(S, 6);
    const fe = forzaEroe(S) + de, fc = forzaCreature(S) + dc;
    // la bestia al guinzaglio si rivolta quando il dado dell'eroe fa 1
    const morde = de === 1 && e.bestia ? K.bonusBestia(e.bestia) : 0, bestia = e.bestia;
    const vinto = fe - morde > fc + morde;
    S.tiro = { n: ++S.tiroN, k: 'scontro', eroe: e.id, dadoEroe: de, dadoCreature: dc, forzaEroe: fe - morde, forzaCreature: fc + morde, vinto, fughe: [] };
    if (morde) { S.tiro.bestia = bestia; e.bestia = null; scarta(S, bestia); log(S, `${carta(bestia).nome} spezza la catena e si rivolta contro ${e.nome}!`, 'tradimento'); }
    log(S, `Tiro: ${e.nome} ${fe - morde} (dado ${de}) contro ${fc + morde} (dado ${dc}). ${vinto ? 'Vittoria!' : 'Sconfitta.'}`, vinto ? 'ok' : 'ko');
    e.malus = 0;
    S.tiro.scommesse = [];
    for (const id in sc.scommesse) {
      const x = sc.scommesse[id], g = gioc(S, id), preso = (x.su === 'eroe') === vinto; S.tiro.scommesse.push({ id, su: x.su, preso, vince: preso ? x.torna : 0 });
      if (preso) { g.lumite += x.torna; log(S, `${g.nome} incassa ${x.torna} lumite dalla scommessa.`, 'ok'); }
    }
    sc.scommesse = {};
    const vinte = S.tiro.scommesse.filter((x) => x.preso).map((x) => x.id), contro = sc.contro.slice(), solo = !sc.alleato, alleato = !sc.traditore && sc.alleato, signore = sc.creature.some((c) => carta(c.uid).ruolo === 'capo' && !carta(c.uid).guardiano), prese = vinto ? sc.creature.map((c) => c.uid).filter((u) => K.bonusBestia(u)) : [];
    if (vinto) vittoria(S); else sconfitta(S);
    chiudiScontro(S, vinto ? 'vinto' : 'perso');
    if (S.fase !== 'gioco') return;
    if (vinto) {
      S.turno.preda = prese.sort((a, b) => K.bonusBestia(b) - K.bonusBestia(a))[0] || null;
      if (solo) conta(S, e, 'solo'); else if (alleato) conta(S, gioc(S, alleato), 'aiuto');
      if (e.bestia) conta(S, e, 'bestia');
      if (signore) { conta(S, e, 'signore'); crepa(S, 'Un Signore di strato è caduto'); }
    } else {
      for (const id of contro) conta(S, gioc(S, id), 'rovina');
      for (const f of S.tiro.fughe) if (f.ok) conta(S, gioc(S, f.id), 'fuga');
    }
    for (const id of vinte) conta(S, gioc(S, id), 'scommessa');
  }
  function vittoria(S) {
    const sc = S.scontro, e = gioc(S, sc.eroe);
    const guardiano = sc.creature.some((c) => carta(c.uid).guardiano);
    const L = leggeDi(S), strati = sc.creature.reduce((s, c) => s + carta(c.uid).strati * (c.doppia ? 2 : 1), 0) + (L.strati || 0);
    const tetto = guardiano ? 12 : 11;
    const prima = e.strato; e.strato = guardiano ? 12 : Math.min(tetto, Math.max(e.strato, Math.min(tetto, e.strato + strati)));
    if (e.strato > prima) log(S, `${e.nome} scende a ${K.STRATI[e.strato - 1]} (strato ${e.strato}).`, 'scendi');
    else if (!guardiano) { e.sigilli = (e.sigilli || 0) + 1; log(S, `${e.nome} è allo strato 11: spezza un sigillo del Guardiano (+${sigilloDi(S) * e.sigilli} contro di lui).`, 'scendi'); }
    let premio = sc.creature.reduce((s, c) => s + carta(c.uid).premio * (c.doppia ? 2 : 1) + (c.premio || 0), 0) + (guardiano ? 0 : L.premio || 0);
    // I Perduti rubano una carta ciascuno a chi uccide
    for (const p of S.giocatori.filter((g) => g.perduto && g.id !== e.id)) {
      if (premio <= 1) break; premio--; const c = pescaIn(S, p, 'reliquiari', 1); if (c.length) log(S, `${p.nome}, Perduto, strappa un Reliquiario dal bottino.`, 'perduto');
    }
    if (sc.alleato) {
      const a = gioc(S, sc.alleato), quota = Math.min(premio, sc.patto ? sc.patto.premio : 0);
      premio -= quota; pescaIn(S, a, 'reliquiari', quota + (voc(a).premioAiuto || 0));
      log(S, `${a.nome} riceve ${rel(quota + (voc(a).premioAiuto || 0))} per l'aiuto.`);
      if (L.alleatoScende && a.strato < 11) { a.strato++; log(S, `Corde gemelle: anche ${a.nome} scende, allo strato ${a.strato}.`, 'scendi'); }
    }
    pescaIn(S, e, 'reliquiari', premio);
    const oro = somma(sc.creature.map((c) => carta(c.uid)), 'ricco'); if (oro) { e.lumite += oro; log(S, `${e.nome} raccoglie ${oro} lumite.`, 'ok'); }
    if (premio > 0) log(S, `${e.nome} pesca ${rel(premio)}.`, 'ok');
    if (e.strato >= 12) { S.fase = 'fine'; S.vincitore = e.id; log(S, `${e.nome} abbatte il Guardiano e scende nel Baratro. Ha vinto la corsa al fondo.`, 'vittoria'); }
  }
  function sconfitta(S) {
    const sc = S.scontro;
    const G = sc.creature.map((c) => carta(c.uid)).find((c) => c.guardiano);
    if (G && G.perdita !== 'precipita') crepa(S, `${G.nome} ha respinto ${nomeDi(S, sc.eroe)}`);
    if (G && G.cresce) { S.guardianoCresce = (S.guardianoCresce || 0) + G.cresce; log(S, `${G.nome} ride: ora è più forte di ${G.cresce} per tutti.`, 'guardiano'); }
    if (G && G.perdita === 'precipita') {
      const e = gioc(S, sc.eroe); e.strato = Math.max(1, e.strato - 2); crepa(S, `${G.nome} ha respinto ${e.nome}`);
      log(S, `${G.nome} si rigira nel sonno: ${e.nome} precipita allo strato ${e.strato}.`, 'ko'); perdiSan(S, e, 4, G.nome); return;
    }
    const cd = Math.max(...sc.creature.map((c) => carta(c.uid).cd));
    const chi = [sc.eroe].concat(sc.alleato && !sc.traditore ? [sc.alleato] : []);
    for (const id of chi) {
      const g = gioc(S, id); if (!g || g.perduto) continue;
      const certa = sc.fugaCerta.includes(id), dado = certa ? 20 : d(S, 20), tot = dado + modFuga(g), ok = certa || tot >= cd;
      S.tiro.fughe.push({ id, dado, tot, cd, ok, certa });
      log(S, certa ? `${g.nome} svanisce nel fumo d'ambra.` : `${g.nome} fugge: ${tot} (dado ${dado}) contro CD ${cd}. ${ok ? 'Salvo.' : 'Preso!'}`, ok ? 'ok' : 'ko');
      perdiSan(S, g, 2 + (leggeDi(S).fugaSan || 0), 'fuga');
      if (!ok && !g.perduto) for (const c of sc.creature) { const f = carta(c.uid).ferita; log(S, `${carta(c.uid).nome} raggiunge ${g.nome}.`, 'ko'); applicaEffetto(S, g, f, carta(c.uid).nome); }
    }
    if (sc.traditore) { const t = gioc(S, sc.traditore); const n = sc.patto ? sc.patto.premio : 1; pescaIn(S, t, 'reliquiari', n); log(S, `${t.nome} incassa ${rel(n)} del patto tradito.`, 'ko'); }
  }
  function chiudiScontro(S, esito) {
    const sc = S.scontro; if (!sc) return;
    for (const c of sc.creature) scarta(S, c.uid);
    for (const id in sc.scommesse) gioc(S, id).lumite += K.POSTA; // scontro finito senza tiro: la posta torna
    if (esito === 'perduto') log(S, 'Lo scontro finisce: la creatura torna nel buio.');
    S.scontro = null; S.finestra = null;
    if (S.fase === 'gioco' && S.turno) S.turno.fase = 'pegno';
  }

  /* ---------- carte giocabili ora ---------- */
  function giocabili(S, id) {
    const g = gioc(S, id); if (!g || S.fase !== 'gioco') return [];
    const out = [], altraVoc = (c) => c.tipo === 'vocazione' && c.voc !== g.vocazione;
    if (S.prep) return g.mano.filter((u) => altraVoc(carta(u))).map((uid) => ({ uid, azione: 'usa' }));
    if (inAgguato(S, id)) {
      for (const uid of g.mano) {
        const c = carta(uid);
        if (c.tipo === 'sussurro' && !leggeDi(S).muto) out.push({ uid, azione: 'sussurro' });
        else if ((c.tipo === 'potenziamento' && c.bonus) || (c.tipo === 'monouso' && c.bonus && !c.costoSan && !g.perduto)) out.push({ uid, azione: 'gioca' });
      }
      return out;
    }
    const sc = S.scontro, fin = !!(sc && S.finestra);
    const fuori = !sc && mioTurno(S, id) && ['scelta', 'pegno'].includes(S.turno.fase) && !g.perduto;
    for (const uid of g.mano) {
      const c = carta(uid); if (!c) continue;
      if (fin) {
        if (c.tipo === 'potenziamento') out.push({ uid, azione: 'gioca' });
        else if (c.tipo === 'richiamo' && id !== sc.eroe && g.mano.some((u) => carta(u).tipo === 'creatura')) out.push({ uid, azione: 'gioca' });
        else if (c.tipo === 'voltafaccia' && sc.alleato === id && !sc.traditore) out.push({ uid, azione: 'gioca' });
        else if (c.tipo === 'cappio' && sc.alleato && !sc.traditore && id !== sc.alleato) out.push({ uid, azione: 'gioca' });
        else if (c.tipo === 'lusinga' && sc.patto && !sc.alleato && sc.patto.a !== id && id !== sc.eroe && !g.perduto) out.push({ uid, azione: 'gioca' });
        else if (c.tipo === 'monouso' && ((c.bonus && (!c.costoSan || inScontro(S, id))) || (c.fugaCerta && inScontro(S, id)) || (c.dadoMin && id === sc.eroe && !sc.dadoMin)) && !g.perduto) out.push({ uid, azione: 'gioca' });
        else if (c.tipo === 'sussurro' && !leggeDi(S).muto) out.push({ uid, azione: 'sussurro' });
      } else if (fuori) {
        if (c.tipo === 'equip') out.push({ uid, azione: 'equipaggia' });
        else if (c.tipo === 'monouso' && c.cura && g.san < K.SAN_MAX) out.push({ uid, azione: 'usa' });
        else if (altraVoc(c) || c.tipo === 'evento' || c.tipo === 'lumite' || (c.tipo === 'scendi' && g.strato < 11 && !(S.turno && S.turno.scorciatoia))) out.push({ uid, azione: 'usa' });
        else if (c.tipo === 'sussurro' && !leggeDi(S).muto) out.push({ uid, azione: 'sussurro' });
        else if (c.tipo === 'furto' && S.giocatori.some((x) => x.id !== id && x.mano.length)) out.push({ uid, azione: 'furto' });
        else if (c.tipo === 'creatura' && S.turno.fase === 'scelta') out.push({ uid, azione: 'sfida' });
      }
    }
    return out;
  }

  /* ---------- l'agguato: qualche secondo prima della mossa di chi è di turno ----------
     Ognuno degli altri può giocare una carta su di lui: un aiuto o una trappola per il suo prossimo scontro, o un Sussurro. */
  const attesiAgguato = (S) => (S.agguato ? S.giocatori.filter((g) => inAgguato(S, g.id) && giocabili(S, g.id).length).map((g) => g.id) : []);
  function apriAgguato(S, ora) {
    S.agguato = { scade: ora + K.AGGUATO_MS, tot: K.AGGUATO_MS, passati: [] };
    if (!attesiAgguato(S).length) S.agguato = null;
  }
  // chi ha agito ha finito; agli altri restano almeno cinque secondi per rispondere
  function agito(S, g, ora) { if (!S.agguato) return; S.agguato.passati.push(g.id); S.agguato.scade = Math.max(S.agguato.scade, ora + 5000); }

  /* ---------- turni ---------- */
  function prossimoTurno(S, ora) {
    if (S.fase !== 'gioco') return;
    S.agguato = null;
    for (let giri = 0; giri < S.ordine.length * 2; giri++) {
      const i = (S.ordine.indexOf(S.turno.chi) + 1) % S.ordine.length;
      S.turno = { chi: S.ordine[i], fase: 'soglia', stigmaPreso: false, n: S.turno.n + 1 };
      const g = gioc(S, S.turno.chi);
      if (g.perduto) {
        g.perduto = false; g.san = K.SAN_RITORNO;
        log(S, `${g.nome} torna in sé, con ${K.SAN_RITORNO} Sanità e un segno nuovo. Salta il turno.`, 'perduto');
        daiStigma(S, g); continue;
      }
      inizioTurno(S, g, ora);
      if (g.perduto) continue; // impazzito a inizio turno
      return;
    }
  }
  function inizioTurno(S, g, ora) {
    log(S, `Tocca a ${g.nome}.`, 'turno');
    if (voc(g).sanTurno < 0 && g.san < K.SAN_MAX) { g.san = Math.min(K.SAN_MAX, g.san + 1); }
    const perdita = somma(stigmiDi(g), 'sanTurno'); if (perdita) perdiSan(S, g, perdita, 'Laringe Alterata');
    if (!g.perduto && g.strato <= leader(S) - 2) { pescaIn(S, g, 'reliquiari', 1); log(S, `${g.nome} è indietro: trova un Lumicino (un Reliquiario in più).`, 'ok'); }
    if (!g.perduto) apriAgguato(S, ora || 0);
  }

  /* ---------- azioni ---------- */
  const AZ = {};
  const giocatoreNuovo = (g) => ({ id: g.id, nome: g.nome, aspetto: g.aspetto, vocazione: null, carattere: g.carattere, strato: 1, san: K.SAN_MAX, stigmi: [], perduto: false, lumite: K.LUMITE_INIZIO, mano: [], equip: [], bestia: null, debito: null, pagati: 0, malus: 0, bot: !!g.bot });
  // Lobby
  AZ.unisciti = (S, a, ctx) => {
    if (S.fase !== 'lobby') return gioc(S, ctx.dev) ? null : 'La partita è già iniziata';
    const nome = String(a.nome || '').trim().slice(0, 18); if (!nome) return 'Scrivi un nome';
    const g = gioc(S, ctx.dev);
    const scelto = K.ASPETTI.includes(a.aspetto) ? a.aspetto : null;
    if (g) { g.nome = nome; if (scelto) g.aspetto = scelto; return null; }
    if (S.giocatori.length >= 6) return 'Il tavolo è pieno (massimo 6)';
    const liberi = K.ASPETTI.filter((x) => !S.giocatori.some((o) => o.aspetto && o.aspetto.split('-')[0] === x.split('-')[0]));
    const carattere = a.bot && ['sciacallo', 'mercante', 'cauto'].includes(a.carattere) ? a.carattere : undefined;
    S.giocatori.push(giocatoreNuovo({ id: ctx.dev, nome, aspetto: scelto || liberi[Math.floor(rnd(S) * liberi.length)], carattere, bot: !!a.bot }));
    log(S, `${nome} si unisce al tavolo.`); return null;
  };
  AZ.lascia = (S, a, ctx) => { if (S.fase !== 'lobby') return 'Si esce solo prima di iniziare'; S.giocatori = S.giocatori.filter((g) => g.id !== (a.id && ctx.dev === S.host ? a.id : ctx.dev)); return null; };
  AZ.inizia = (S, a, ctx) => {
    if (S.fase !== 'lobby') return 'La partita è già iniziata';
    if (ctx.dev !== S.host) return 'Solo chi ha aperto il tavolo può iniziare';
    if (S.giocatori.length < 2) return 'Servono almeno 2 giocatori';
    S.mazzi = { soglie: mescola(S, K.mazzoSoglie()), reliquiari: mescola(S, K.mazzoReliquiari()) };
    S.scarti = { soglie: [], reliquiari: [] };
    for (const g of S.giocatori) { pescaIn(S, g, 'soglie', 4); pescaIn(S, g, 'reliquiari', 4); }
    S.ordine = mescola(S, S.giocatori.map((g) => g.id));
    // Tavoli grandi: si parte dallo strato 2, così la partita resta nei 30 minuti
    if (S.giocatori.length >= 5) for (const g of S.giocatori) g.strato = 2;
    // La Vocazione la danno le carte, senza doppioni finché si può
    for (const g of S.giocatori) {
      const tutte = Object.keys(VOCAZIONI), libere = tutte.filter((v) => !S.giocatori.some((x) => x.vocazione === v) && !g.mano.some((u) => carta(u).voc === v)), da = libere.length ? libere : tutte;
      g.vocazione = da[Math.floor(rnd(S) * da.length)];
    }
    for (const g of S.giocatori) daiDebito(S, g);
    S.crepe = 0;
    S.fase = 'gioco'; S.turno = { chi: S.ordine[0], fase: 'soglia', stigmaPreso: false, n: 1 };
    const G = K.GUARDIANI[Math.floor(rnd(S) * K.GUARDIANI.length)]; S.guardiano = G.id;
    log(S, 'La corsa al fondo comincia. Il primo che abbatte il Guardiano dello strato 11 scende nel Baratro e vince.', 'turno');
    log(S, `Sul fondo attende ${G.nome}, ${G.titolo}. ${G.regola}`, 'guardiano');
    cambiaLegge(S);
    // Prima del primo turno tutti guardano le carte ricevute e si vestono insieme
    S.prep = { scade: ctx.ora + K.PREP_MS, pronti: [] };
    return null;
  };
  function comincia(S, ora) { S.prep = null; inizioTurno(S, gioc(S, S.turno.chi), ora); }
  AZ.eccomi = (S, a, ctx) => (gioc(S, ctx.dev) ? null : 'Non sei al tavolo'); // chi si era assentato torna a giocare
  AZ.pronto = (S, a, ctx) => {
    if (!S.prep) return 'La corsa è già cominciata';
    if (!gioc(S, ctx.dev)) return 'Non sei al tavolo';
    if (!S.prep.pronti.includes(ctx.dev)) S.prep.pronti.push(ctx.dev);
    if (S.giocatori.every((g) => S.prep.pronti.includes(g.id))) comincia(S, ctx.ora);
    return null;
  };
  // Stesso tavolo, stessa gente, mazzi nuovi: nessuno deve rientrare con il codice
  AZ.rivincita = (S, a, ctx) => {
    if (S.fase !== 'fine') return 'La partita non è finita';
    if (ctx.dev !== S.host) return 'Solo chi ha aperto il tavolo può ricominciare';
    Object.assign(S, { fase: 'lobby', ordine: [], turno: null, agguato: null, prep: null, scambio: null, scontro: null, finestra: null, tiro: null, rivelata: null, vincitore: null, guardiano: null, guardianoCresce: 0, legge: null, crepe: 0, log: [] });
    S.giocatori = S.giocatori.map((g) => giocatoreNuovo(g));
    log(S, 'Il tavolo si rimette in ordine: si ricomincia.'); return null;
  };
  // Turno
  AZ.varca = (S, a, ctx) => {
    if (!mioTurno(S, ctx.dev) || S.turno.fase !== 'soglia') return 'Ora non puoi varcare la Soglia';
    if (S.agguato) return 'Gli altri hanno ancora qualche secondo per intervenire';
    const g = gioc(S, ctx.dev), uid = pesca(S, 'soglie'); if (!uid) return 'Il mazzo è vuoto';
    const c = carta(uid);
    S.rivelata = { n: ++S.rivelataN, uid, chi: g.id };
    log(S, `${g.nome} varca la Soglia: ${c.nome}.`, 'soglia');
    S.turno.fase = 'scelta';
    if (c.tipo === 'creatura' && forzaCarta(S, g, uid) - forzaDaSolo(S, g, uid) >= TROPPO_FORTE) { g.mano.push(uid); log(S, `${c.nome} è troppo forte per ${g.nome} da solo: resta nella sua mano, se non decide di sfidarla lo stesso.`, 'soglia'); }
    else if (c.tipo === 'creatura') iniziaScontro(S, g.id, uid, ctx.ora);
    else if (c.tipo === 'sussurro') { colpisciSussurro(S, g, uid); scarta(S, uid); if (g.perduto) S.turno.fase = 'pegno'; }
    else if (c.tipo === 'evento') { accade(S, g, c); scarta(S, uid); if (g.perduto) S.turno.fase = 'pegno'; }
    else g.mano.push(uid);
    return null;
  };
  AZ.sfida = (S, a, ctx) => {
    if (!mioTurno(S, ctx.dev) || S.turno.fase !== 'scelta' || S.scontro) return 'Ora non puoi sfidare';
    const g = gioc(S, ctx.dev); if (carta(a.uid)?.tipo !== 'creatura' || !togliDaMano(g, a.uid)) return 'Non hai quella creatura';
    log(S, `${g.nome} scende a cercare guai.`);
    iniziaScontro(S, g.id, a.uid, ctx.ora); return null;
  };
  AZ.guardiano = (S, a, ctx) => {
    if (!mioTurno(S, ctx.dev) || S.turno.fase !== 'scelta' || S.scontro) return 'Ora non puoi sfidare il Guardiano';
    const g = gioc(S, ctx.dev); if (g.strato < 11 && !fondoSale(S)) return 'Il Guardiano si sfida solo dallo strato 11';
    log(S, `${g.nome} scende verso il fondo e sfida il Guardiano.`, 'guardiano');
    const G = guardianoDi(S); iniziaScontro(S, g.id, G.id + '#g', ctx.ora, extraGuardiano(S)); return null;
  };
  AZ.fruga = (S, a, ctx) => {
    if (!mioTurno(S, ctx.dev) || S.turno.fase !== 'scelta' || S.scontro) return 'Ora non puoi frugare';
    const g = gioc(S, ctx.dev); pescaIn(S, g, 'soglie', 1); S.turno.fase = 'pegno';
    log(S, `${g.nome} fruga nell'ombra e prende una Soglia coperta.`); return null;
  };
  AZ.pegno = (S, a, ctx) => {
    if (!mioTurno(S, ctx.dev) || S.turno.fase !== 'pegno') return 'Il Pegno si paga a fine turno';
    const g = gioc(S, ctx.dev), uids = [].concat(a.uids || a.uid || []);
    let tot = 0;
    for (const uid of uids) { if (!togliDaMano(g, uid)) continue; const c = carta(uid); tot += c.valore ? (voc(g).pegnoPieno ? c.valore : Math.floor(c.valore / 2)) : 50; scarta(S, uid); }
    g.lumite += tot; if (uids.length) log(S, `${g.nome} lascia ${uids.length} carte a Caldrith Venn per ${tot} lumite.`);
    return null;
  };
  AZ.fine = (S, a, ctx) => {
    if (!mioTurno(S, ctx.dev) || S.scontro) return 'Ora non puoi finire il turno';
    if (S.turno.fase === 'soglia') return 'Prima varca la Soglia';
    const g = gioc(S, ctx.dev);
    if (g.mano.length > K.MANO_MAX) return `Hai ${g.mano.length} carte: lasciane ${g.mano.length - K.MANO_MAX} a Caldrith Venn`;
    prossimoTurno(S, ctx.ora); return null;
  };
  // Fuori scontro, nel proprio turno
  function fuoriScontro(S, id) { return mioTurno(S, id) && !S.scontro && S.turno.fase !== 'soglia' && !gioc(S, id).perduto; }
  AZ.equipaggia = (S, a, ctx) => {
    const g = gioc(S, ctx.dev); if (!g || S.fase !== 'gioco' || inScontro(S, ctx.dev)) return 'Ora non puoi cambiare equipaggiamento';
    if (!g.mano.includes(a.uid)) return 'Non hai quell\'oggetto';
    const r = puoEquipaggiare(g, a.uid); if (typeof r === 'string') return r;
    for (const via of r.daTogliere) { g.equip.splice(g.equip.indexOf(via), 1); g.mano.push(via); }
    togliDaMano(g, a.uid); g.equip.push(a.uid);
    log(S, `${g.nome} indossa ${carta(a.uid).nome}.`); return null;
  };
  AZ.togli = (S, a, ctx) => {
    const g = gioc(S, ctx.dev); if (!g || inScontro(S, ctx.dev) || !g.equip.includes(a.uid)) return 'Ora non puoi toglierlo';
    g.equip.splice(g.equip.indexOf(a.uid), 1); g.mano.push(a.uid); return null;
  };
  // Uno strato per turno, e ogni volta Venn alza il prezzo: vendere aiuta, ma non basta per arrivare in fondo
  const costoStrato = (S, g) => (leggeDi(S).costoStrato || K.COSTO_STRATO) + K.RINCARO * (g.comprati || 0);
  AZ.vendi = (S, a, ctx) => {
    if (!fuoriScontro(S, ctx.dev)) return 'Si vende a Caldrith Venn solo nel tuo turno, fuori dagli scontri';
    const g = gioc(S, ctx.dev), c = carta(a.uid); if (!c || !c.valore) return 'Caldrith Venn non lo vuole';
    if (!togliDaMano(g, a.uid)) { const i = g.equip.indexOf(a.uid); if (i < 0) return 'Non lo hai'; g.equip.splice(i, 1); }
    g.lumite += c.valore; scarta(S, a.uid); log(S, `${g.nome} vende ${c.nome} a Caldrith Venn per ${c.valore} lumite.`); return null;
  };
  AZ.compra_strato = (S, a, ctx) => {
    if (!fuoriScontro(S, ctx.dev)) return 'Si tratta con Caldrith Venn solo nel tuo turno, fuori dagli scontri';
    const g = gioc(S, ctx.dev), costo = costoStrato(S, g);
    if (g.strato >= K.VENN_FONDO) return `Caldrith Venn non scende oltre lo strato ${K.VENN_FONDO}: gli ultimi si conquistano`;
    if (S.turno.comprato) return 'Caldrith Venn vende uno strato solo per turno';
    if (g.lumite < costo) return `Servono ${costo} lumite`;
    g.lumite -= costo; g.strato++; g.comprati = (g.comprati || 0) + 1; S.turno.comprato = true; log(S, `${g.nome} paga Caldrith Venn e scende a ${K.STRATI[g.strato - 1]} (strato ${g.strato}).`, 'scendi'); return null;
  };
  AZ.usa = (S, a, ctx) => {
    const g = gioc(S, ctx.dev), c = carta(a.uid);
    if (!g || (!fuoriScontro(S, ctx.dev) && !(S.prep && c && c.tipo === 'vocazione'))) return 'Si usa nel tuo turno, fuori dagli scontri'; if (!c || !g.mano.includes(a.uid)) return 'Non hai quella carta';
    if (c.tipo === 'vocazione') { if (c.voc === g.vocazione) return 'È già la tua Vocazione'; g.vocazione = c.voc; log(S, `${g.nome} cambia Vocazione: ora è ${c.nome}.`, 'stigma'); }
    else if (c.tipo === 'evento') { togliDaMano(g, a.uid); scarta(S, a.uid); mostra(S, g, a.uid, null); accade(S, g, c); return null; }
    else if (c.cura) { g.san = Math.min(K.SAN_MAX, g.san + c.cura); log(S, `${g.nome} usa ${c.nome}: Sanità ${g.san}.`, 'ok'); }
    else if (c.tipo === 'lumite') { g.lumite += c.lumite; log(S, `${g.nome} apre ${c.nome}: +${c.lumite} lumite.`, 'ok'); }
    else if (c.tipo === 'scendi') { if (g.strato >= 11) return 'Il fondo non si raggiunge così'; if (S.turno.scorciatoia) return 'Una sola scorciatoia per turno'; S.turno.scorciatoia = true; g.strato++; log(S, `${g.nome} prende una scorciatoia: strato ${g.strato}.`, 'scendi'); }
    else return 'Questa carta non si usa così';
    togliDaMano(g, a.uid); scarta(S, a.uid); return null;
  };
  AZ.abbraccia_stigma = (S, a, ctx) => {
    if (!fuoriScontro(S, ctx.dev) || S.turno.stigmaPreso) return 'Uno Stigma si abbraccia una volta per turno, fuori dagli scontri';
    const g = gioc(S, ctx.dev); if (g.stigmi.filter((s) => s !== 'spergiuro').length >= K.STIGMI_MAX) return 'Hai già 3 Stigmi';
    S.turno.stigmaPreso = true; daiStigma(S, g); pescaIn(S, g, 'reliquiari', 2);
    log(S, `${g.nome} lascia entrare il Baratro e pesca 2 Reliquiari.`, 'stigma'); return null;
  };
  // Sussurri: nel proprio turno fuori scontro, o in una finestra
  AZ.sussurro = (S, a, ctx) => {
    const g = gioc(S, ctx.dev), c = carta(a.uid), t = gioc(S, a.a);
    if (!g || !c || c.tipo !== 'sussurro' || !g.mano.includes(a.uid)) return 'Non hai quel Sussurro';
    if (!t) return 'Scegli su chi';
    if (!giocabili(S, g.id).some((x) => x.uid === a.uid)) return 'Ora non puoi sussurrare';
    if (S.agguato && t.id !== S.turno.chi) return 'Ora puoi colpire solo chi sta per muovere';
    mostra(S, g, a.uid, t.id); togliDaMano(g, a.uid); colpisciSussurro(S, t, a.uid, g.id); scarta(S, a.uid); if (t.id !== g.id) conta(S, g, 'sussurro');
    if (stigmiDi(g).some((s) => s.sussurroPesca)) pescaIn(S, g, 'soglie', 1);
    if (S.finestra) riapriFinestra(S, ctx.ora); agito(S, g, ctx.ora);
    return null;
  };
  AZ.furto = (S, a, ctx) => {
    const g = gioc(S, ctx.dev); if (!giocabili(S, ctx.dev).some((x) => x.uid === a.uid && x.azione === 'furto')) return 'Ora non puoi rubare';
    const t = gioc(S, a.a); if (!t || t.id === g.id) return 'Scegli a chi rubare'; if (!t.mano.length) return `${t.nome} non ha carte`;
    togliDaMano(g, a.uid); scarta(S, a.uid);
    const preso = t.mano.splice(Math.floor(rnd(S) * t.mano.length), 1)[0]; g.mano.push(preso);
    log(S, `${g.nome} allunga la Mano lesta e sfila una carta a ${t.nome}.`, 'ko'); return null;
  };
  AZ.scommetti = (S, a, ctx) => {
    if (!puoScommettere(S, ctx.dev)) return 'Ora non puoi scommettere';
    const g = gioc(S, ctx.dev), su = a.su === 'creature' ? 'creature' : 'eroe', torna = quota(S, su);
    g.lumite -= K.POSTA; S.scontro.scommesse[g.id] = { su, torna };
    log(S, `${g.nome} punta ${K.POSTA} lumite ${su === 'eroe' ? 'su ' + nomeDi(S, S.scontro.eroe) : 'sulle creature'}: ne torna${torna === 1 ? '' : 'no'} ${torna}.`, 'patto'); return null;
  };
  AZ.possiedi = (S, a, ctx) => {
    if (!puoPossedere(S, ctx.dev)) return 'Solo chi è Perduto può entrare in una creatura, una volta per scontro';
    const g = gioc(S, ctx.dev), f = forzaSpettro(g); S.scontro.creature[0].bonus += f; S.scontro.contro.push(g.id);
    log(S, `${g.nome}, Perduto, entra in ${carta(S.scontro.creature[0].uid).nome}: +${f}.`, 'perduto'); riapriFinestra(S, ctx.ora); return null;
  };
  AZ.incatena = (S, a, ctx) => {
    if (!mioTurno(S, ctx.dev) || S.scontro || S.turno.fase !== 'pegno' || !S.turno.preda) return 'Non c\'è nessuna creatura da incatenare';
    const g = gioc(S, ctx.dev), uid = S.turno.preda, i = S.scarti.soglie.indexOf(uid); S.turno.preda = null; if (i < 0) return 'È già sparita nel buio';
    if (g.bestia) scarta(S, g.bestia);
    S.scarti.soglie.splice(i, 1); g.bestia = uid; log(S, `${g.nome} mette ${carta(uid).nome} al guinzaglio: +${K.bonusBestia(uid)}, finché il dado non fa 1.`, 'ok'); return null;
  };
  // L'ultima carta giocata, perché tutti la vedano arrivare
  const mostra = (S, g, uid, su) => { S.giocata = { n: ((S.giocata && S.giocata.n) || 0) + 1, chi: g.id, uid, su: su || null }; };
  // Nello scontro
  const contro = (S, g) => { if (S.scontro && !S.scontro.contro.includes(g.id) && g.id !== S.scontro.eroe) S.scontro.contro.push(g.id); };
  // Carta giocata prima della mossa: vale per il prossimo scontro di chi è di turno (malus negativo = aiuto)
  function giocaInAgguato(S, a, ctx) {
    const g = gioc(S, ctx.dev), c = carta(a.uid), t = gioc(S, S.turno.chi);
    if (!g || !giocabili(S, g.id).some((x) => x.uid === a.uid && x.azione === 'gioca')) return 'Ora non puoi giocarla';
    const aiuto = c.tipo === 'potenziamento' ? -c.bonus : a.lato === 'creature' ? -c.bonus : c.bonus;
    carica(t, -aiuto); togliDaMano(g, a.uid); scarta(S, a.uid); mostra(S, g, a.uid, t.id);
    if (aiuto < 0) (S.turno.contro = S.turno.contro || []).push(g.id);
    log(S, `${g.nome} gioca ${c.nome} prima della mossa: ${t.nome} avrà ${aiuto > 0 ? '+' : ''}${aiuto} al prossimo scontro.`, aiuto > 0 ? 'patto' : 'ko');
    agito(S, g, ctx.ora); return null;
  }
  AZ.gioca = (S, a, ctx) => {
    if (S.agguato) return giocaInAgguato(S, a, ctx);
    const sc = S.scontro; if (!sc || !S.finestra) return 'Nessuno scontro aperto';
    const g = gioc(S, ctx.dev), c = carta(a.uid);
    if (!g || !g.mano.includes(a.uid) || !giocabili(S, g.id).some((x) => x.uid === a.uid && x.azione === 'gioca')) return 'Ora non puoi giocarla';
    if (c.tipo === 'potenziamento') {
      const i = Math.max(0, Math.min(sc.creature.length - 1, a.i | 0)); const x = sc.creature[i]; if (c.doppia && x.doppia) return 'È già in due'; const n = c.doppia ? carta(x.uid).forza : c.bonus;
      x.bonus += n; if (c.doppia) x.doppia = true; if (c.premio) x.premio = (x.premio || 0) + c.premio; if (n > 0) contro(S, g);
      log(S, `${g.nome} gioca ${c.nome} su ${carta(x.uid).nome} (${n > 0 ? '+' : ''}${n}).`, n > 0 ? 'ko' : 'ok');
    } else if (c.tipo === 'richiamo') {
      if (sc.creature.length >= 3) return 'Ci sono già tre creature';
      const cr = g.mano.find((u) => u === a.creatura) || g.mano.find((u) => carta(u).tipo === 'creatura');
      if (!cr || carta(cr).tipo !== 'creatura') return 'Ti serve una creatura in mano';
      togliDaMano(g, cr); log(S, `${g.nome} usa ${c.nome}.`, 'ko'); aggiungiCreatura(S, cr); contro(S, g);
    } else if (c.tipo === 'voltafaccia') {
      sc.traditore = g.id; log(S, `${g.nome} gioca Voltafaccia: tradisce ${nomeDi(S, sc.eroe)} e passa con le creature!`, 'tradimento');
      daiStigma(S, g, 'spergiuro'); contro(S, g);
    } else if (c.tipo === 'cappio') {
      const al = nomeDi(S, sc.alleato); sc.alleato = null; sc.patto = null;
      log(S, `${g.nome} recide la corda: ${al} precipita fuori dallo scontro e il patto salta!`, 'tradimento');
    } else if (c.tipo === 'lusinga') {
      const prima = nomeDi(S, sc.patto.a); sc.patto.a = g.id; sc.patto.scade = ctx.ora + K.PATTO_MS;
      log(S, `${g.nome} si fa avanti al posto di ${prima}: ora il patto di ${nomeDi(S, sc.eroe)} è per lui.`, 'patto');
    } else if (c.tipo === 'monouso' && c.costoSan) {
      sc.bonusEroe += sc.eroe === g.id || sc.alleato === g.id ? c.bonus : 0; log(S, `${g.nome} usa ${c.nome}: +${c.bonus} alla sua parte.`, 'ok'); perdiSan(S, g, c.costoSan, c.nome);
    } else if (c.tipo === 'monouso') {
      if (c.dadoMin) { sc.dadoMin = c.dadoMin; log(S, `${g.nome} tira fuori un ${c.nome}: il suo dado farà almeno ${c.dadoMin}.`, 'ok'); }
      else if (c.fugaCerta) { sc.fugaCerta.push(g.id); log(S, `${g.nome} tiene pronto il ${c.nome}.`); }
      else { const lato = a.lato === 'creature' ? 'creature' : 'eroe'; if (lato === 'eroe') sc.bonusEroe += c.bonus; else { sc.bonusCreature += c.bonus; contro(S, g); } log(S, `${g.nome} usa ${c.nome}: +${c.bonus} ${lato === 'eroe' ? 'a ' + nomeDi(S, sc.eroe) : 'alle creature'}.`, lato === 'eroe' ? 'ok' : 'ko'); }
    }
    togliDaMano(g, a.uid); scarta(S, a.uid); mostra(S, g, a.uid, c.bonus && ((c.tipo === 'monouso' && a.lato !== 'creature') || c.bonus < 0) || c.dadoMin ? 'eroe' : 'creature'); if (['voltafaccia', 'cappio', 'lusinga'].includes(c.tipo)) conta(S, g, 'inganno');
    if (S.scontro && S.finestra) riapriFinestra(S, ctx.ora);
    return null;
  };
  AZ.passo = (S, a, ctx) => {
    if (S.agguato) { if (!inAgguato(S, ctx.dev)) return 'Ora non tocca a te'; S.agguato.passati.push(ctx.dev); return null; }
    if (!S.finestra) return 'Nessuna finestra aperta';
    if (!gioc(S, ctx.dev)) return 'Non sei al tavolo';
    if (!S.finestra.passati.includes(ctx.dev)) { S.finestra.passati.push(ctx.dev); if (ctx.dev === S.scontro.eroe) dai(S, ctx.ora, soloScommesse(S) ? K.SCOMMESSE_MS : K.FINESTRA_MS); }
    if (S.scontro?.patto?.a === ctx.dev && !S.scontro.alleato) { log(S, `${nomeDi(S, ctx.dev)} rifiuta il patto.`); S.scontro.patto = null; }
    forseChiudiFinestra(S, ctx.ora); return null;
  };
  AZ.chiedi_aiuto = (S, a, ctx) => {
    const sc = S.scontro; if (!sc || !S.finestra || sc.eroe !== ctx.dev) return 'Solo chi combatte chiede aiuto';
    if (sc.alleato) return 'Hai già un alleato';
    if ((sc.richieste || 0) >= 2) return 'Hai già chiesto aiuto due volte in questo scontro';
    if (sc.creature.some((c) => carta(c.uid).guardiano)) return 'Contro il Guardiano si scende da soli';
    if (sc.creature.some((c) => carta(c.uid).senzaAiuto)) return 'Il rintocco copre la tua voce: nessuno può aiutarti';
    const t = gioc(S, a.a); if (!t || t.id === ctx.dev || t.perduto) return 'Scegli un alleato valido';
    const premio = Math.max(0, Math.min(5, a.premio | 0));
    sc.richieste = (sc.richieste || 0) + 1; sc.patto = { a: t.id, premio, scade: ctx.ora + K.PATTO_MS };
    S.finestra.passati = S.finestra.passati.filter((x) => x !== t.id && x !== ctx.dev); if (S.finestra.scade - ctx.ora < K.RISPOSTA_MS) dai(S, ctx.ora, K.RISPOSTA_MS);
    log(S, `${nomeDi(S, ctx.dev)} offre un patto a ${t.nome}: ${rel(premio)} del bottino.`, 'patto'); return null;
  };
  AZ.rispondi_patto = (S, a, ctx) => {
    const sc = S.scontro; if (!sc || !sc.patto || sc.patto.a !== ctx.dev || sc.alleato) return 'Nessun patto per te';
    const g = gioc(S, ctx.dev);
    if (!a.si) { log(S, `${g.nome} rifiuta il patto.`); sc.patto = null; }
    else {
      sc.alleato = g.id; log(S, `${g.nome} accetta il patto e scende accanto a ${nomeDi(S, sc.eroe)}.`, 'patto');
      const orr = Math.floor(orroreSu(g, sc.creature.reduce((s, c) => s + carta(c.uid).orrore, 0)) / 2); perdiSan(S, g, orr, 'orrore');
    }
    if (S.finestra) riapriFinestra(S, ctx.ora);
    return null;
  };
  AZ.tick = (S, a, ctx) => {
    if (S.prep) { if (ctx.ora < S.prep.scade) return 'nulla'; comincia(S, ctx.ora); return null; }
    if (S.agguato) { if (ctx.ora < S.agguato.scade) return 'nulla'; S.agguato = null; return null; }
    if (S.scambio && ctx.ora >= S.scambio.scade) { log(S, `${nomeDi(S, S.scambio.a)} non risponde allo scambio.`); S.scambio = null; return null; }
    if (!S.finestra) return 'nulla';
    const prima = S.finestra, patto = S.scontro.patto; forseChiudiFinestra(S, ctx.ora);
    return S.finestra === prima && (!S.scontro || S.scontro.patto === patto) ? 'nulla' : null;
  };
  // Scambi: un oggetto contro lumite, contro un oggetto che l'altro indossa, o in regalo. Solo fuori dagli scontri.
  const barattabile = (uid) => ['equip', 'monouso'].includes(carta(uid)?.tipo);
  const possiede = (g, uid) => g.mano.includes(uid) || g.equip.includes(uid);
  function cedi(da, a, uid) { if (!togliDaMano(da, uid)) da.equip.splice(da.equip.indexOf(uid), 1); a.mano.push(uid); }
  AZ.offri = (S, a, ctx) => {
    const g = gioc(S, ctx.dev), t = gioc(S, a.a);
    if (!g || S.fase !== 'gioco' || S.prep || S.scontro) return 'Si scambia solo fuori dagli scontri';
    if (S.scambio) return 'C\'è già uno scambio in corso';
    if (g.perduto) return 'Sei Perduto: nessuno tratta con te';
    if (!t || t.id === g.id || t.perduto) return 'Scegli con chi scambiare';
    if (!possiede(g, a.uid) || !barattabile(a.uid)) return 'Questa carta non si scambia';
    if (a.vuole && !t.equip.includes(a.vuole)) return `${t.nome} non indossa quell'oggetto`;
    const lumite = a.vuole ? 0 : Math.max(0, Math.min(1000, Math.floor(+a.lumite || 0)));
    if (lumite > t.lumite) return `${t.nome} non ha ${lumite} lumite`;
    S.scambio = { da: g.id, a: t.id, uid: a.uid, vuole: a.vuole || null, lumite, scade: ctx.ora + K.SCAMBIO_MS };
    log(S, `${g.nome} offre ${carta(a.uid).nome} a ${t.nome}${a.vuole ? ' per ' + carta(a.vuole).nome : lumite ? ` per ${lumite} lumite` : ' in regalo'}.`, 'patto'); return null;
  };
  AZ.rispondi_scambio = (S, a, ctx) => {
    const x = S.scambio; if (!x || (x.a !== ctx.dev && !(x.da === ctx.dev && !a.si))) return 'Nessuno scambio per te';
    const da = gioc(S, x.da), t = gioc(S, x.a); S.scambio = null;
    if (!a.si) { log(S, x.a === ctx.dev ? `${t.nome} rifiuta lo scambio.` : `${da.nome} ritira l'offerta.`); return null; }
    if (!possiede(da, x.uid) || (x.vuole && !t.equip.includes(x.vuole)) || t.lumite < x.lumite) { log(S, 'Lo scambio salta: qualcuno non ha più quello che prometteva.'); return null; }
    cedi(da, t, x.uid); if (x.vuole) cedi(t, da, x.vuole); t.lumite -= x.lumite; da.lumite += x.lumite;
    log(S, `${da.nome} e ${t.nome} si stringono la mano: scambio fatto.`, 'patto'); return null;
  };

  function applica(S, a, ctx) {
    ctx = ctx || {};
    if (!a || !AZ[a.type]) return 'Azione sconosciuta';
    if (S.fase === 'fine' && a.type !== 'tick' && a.type !== 'rivincita') return 'La partita è finita';
    const e = AZ[a.type](S, a, { dev: ctx.dev, ora: ctx.ora || 0 });
    if (!e) {
      S.seq++; if (S.finestra) forseChiudiFinestra(S, ctx.ora || 0);
      // Chi impazzisce nel proprio turno lo perde: le carte in eccesso vanno negli scarti
      const t = S.fase === 'gioco' && S.turno && gioc(S, S.turno.chi);
      if (t && t.perduto && !S.scontro) { while (t.mano.length > K.MANO_MAX) scarta(S, t.mano.pop()); prossimoTurno(S, ctx.ora || 0); }
      if (S.agguato && (S.fase !== 'gioco' || !attesiAgguato(S).length)) S.agguato = null;
    }
    return e || null;
  }

  function nuova(opz) {
    opz = opz || {};
    return {
      v: 'vs1', fase: 'lobby', host: opz.host || null, codice: opz.codice || null,
      rngS: (opz.seme >>> 0) || (Date.now() >>> 0), seq: 0, logN: 0, tiroN: 0, rivelataN: 0, scontriN: 0,
      giocatori: [], ordine: [], turno: null, mazzi: { soglie: [], reliquiari: [] }, scarti: { soglie: [], reliquiari: [] },
      legge: null, leggeN: 0, crepe: 0, pagato: null, giocata: null, agguato: null, prep: null, scambio: null, scontro: null, finestra: null, tiro: null, rivelata: null, log: [], vincitore: null
    };
  }

  /* ---------- vista per un telefono: solo ciò che quel giocatore può vedere ---------- */
  function vistaPer(S, dev, ora) {
    const V = JSON.parse(JSON.stringify(S));
    delete V.rngS;
    V.mazzi = { soglie: S.mazzi.soglie.length, reliquiari: S.mazzi.reliquiari.length };
    V.scarti = { soglie: S.scarti.soglie.length, reliquiari: S.scarti.reliquiari.length };
    for (const g of V.giocatori) { g.nMano = g.mano.length; if (g.id !== dev) { delete g.debito; if (!leggeDi(S).scoperte) g.mano = []; } }
    V.io = dev;
    V.giocabili = gioc(S, dev) ? giocabili(S, dev) : [];
    if (S.finestra) { V.finestra.restaMs = Math.max(0, S.finestra.scade - (ora || 0)); delete V.finestra.scade; V.finestra.inAttesa = inAttesa(S); }
    if (S.agguato) { V.agguato.restaMs = Math.max(0, S.agguato.scade - (ora || 0)); delete V.agguato.scade; V.agguato.inAttesa = attesiAgguato(S); }
    if (S.prep) { V.prep.restaMs = Math.max(0, S.prep.scade - (ora || 0)); delete V.prep.scade; }
    if (S.scontro) V.scontro.forze = { eroe: forzaEroe(S), creature: forzaCreature(S), prob: Math.round(probEroe(S) * 100), regole: S.scontro.creature.map((c) => regolaMostro(S, carta(c.uid), gioc(S, S.scontro.eroe))), oggetti: regolaOggetti(S, gioc(S, S.scontro.eroe), S.scontro.creature.map((c) => carta(c.uid)), S.scontro.alleato ? 'eroe' : 'solo') };
    if (S.scontro && S.finestra) { V.puoScommettere = puoScommettere(S, dev); V.quote = { eroe: quota(S, 'eroe'), creature: quota(S, 'creature') }; V.puoPossedere = puoPossedere(S, dev); }
    V.forze = {}; for (const g of S.giocatori) V.forze[g.id] = forzaPropria(g);
    return V;
  }

  const SQ_VS = { SIGILLO: 2, leggeDi, daLegge, fondoSale, puoScommettere, puoPossedere, quota, probEroe, forzaSpettro, guardianoDi, sigilloDi, extraGuardiano, nuova, applica, vistaPer, giocabili, inAttesa, forzaPropria, forzaEroe, forzaCreature, modFuga, puoEquipaggiare, forzaCarta, forzaDaSolo, costoStrato, _: { rnd, d, gioc, orroreSu, prossimoTurno } };
  if (isNode) module.exports = SQ_VS; else root.SQ_VS = SQ_VS;
})(typeof window !== 'undefined' ? window : globalThis);
