/* Baratro D&D 5e — Scontri a stanze: porte da aprire, stanze coperte, punti da esaminare e un luogo che reagisce.
   Stato solo JSON in s.esplora. Una porta chiusa è una casella piena (1) della mappa: passi, vista e riparo la trattano come un muro.
   I nemici delle stanze chiuse stanno in s.esplora.nascosti, fuori da s.creature, finché la stanza non si scopre.
   Chi chiama: scontro5e-live.js (crea), combat5e.js (mosse «apri» ed «esamina», fineGiro, ancora), scontro5e-demo.js (tocchi e vista),
   obiettivi5e.js (testo). Luoghi e testi: js/content/esplora_v2.js. */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const R5 = isNode ? require('./rules5e.js') : root.SQ_RULES5E;
  const G = isNode ? require('./griglia5e.js') : root.SQ_GRIGLIA5E;
  const CO = isNode ? require('./condizioni5e.js') : root.SQ_CONDIZIONI5E;
  const FE = isNode ? require('./ferite5e.js') : root.SQ_FERITE5E;
  const E5 = isNode ? require('./enigmi5e.js') : root.SQ_ENIGMI5E;
  const LUOGHI = () => (isNode ? require('../content/esplora_v2.js') : root.SQ_ESPLORA_V2).LUOGHI;

  const PRONTI = 100;      // iniziativa in più agli eroi: agiscono sempre prima, tutti insieme
  const MENO_CD = 5;       // dopo una ricerca andata male si sa dove guardare
  const RUMORE_FRETTA = 2, RUMORE_ERRORE = 1;
  const INSIEME = (n) => (n >= 6 ? 3 : n >= 3 ? 2 : 1); // quanti salgono dalla botola ogni volta
  const ARRIVI = (n, id) => { const L = id && LUOGHI()[id]; return L && L.arrivi ? L.arrivi(n) : 2 * INSIEME(n); }; // e in tutto lo scontro
  // vita e danno in più dei nemici in un luogo a stanze, per numero di eroi (tarato con le simulazioni)
  const PESO = [null, { vita: 0.6, danno: 0.8 }, { vita: 2, danno: 2 }, { vita: 2.6, danno: 2.6 }, { vita: 3.2, danno: 3.2 }, { vita: 3.4, danno: 3.5 }];
  const COLPO = 0.5; // un colpo medio toglie al massimo questa parte della Vita di un eroe (scontro5e-live.js)
  const FORZA = (n) => PESO[Math.min(PESO.length - 1, Math.max(1, n))];
  const DEBOLE = 0.8;      // Vita che resta al capo quando si è scoperto dove colpirlo
  const VICINI = 3;        // entro quante caselle un compagno basta a non essere soli
  const QUASI = 5;         // una ricerca mancata di così poco si salva con un indizio; di più, con due
  const PAURA_ENTRO = 3;   // a quante caselle un mostro o una cosa ferma fanno paura
  /* il «gesto»: la seconda azione di ogni eroe. Paga queste mosse prima dell'azione vera, e non può mai essere un attacco */
  const RO = isNode ? require('./roba5e.js') : root.SQ_ROBA5E;
  const BA = isNode ? require('./baratro5e.js') : root.SQ_BARATRO5E;
  const GESTI = new Set(['stacca', 'appicca', 'secchio', 'cogli', 'spegni', 'esamina', 'origlia', 'sbarra', 'assisti', 'respira', 'apri', 'spartisci', 'rimetti', 'prendi', 'passa', 'usa', 'tira', 'varco', 'parla', 'copri', 'cura', 'occhi', 'enigma', 'solleva', 'libero', 'rintocca']);
  const TENUTA = 2;        // giri che regge una porta sbarrata, se qualcuno spinge
  const RESPIRO = 5;       // Eco ripreso riprendendo fiato, una volta a testa

  const lista = (s) => Object.values(s.creature);
  const eroi = (s) => lista(s).filter((c) => c.lato === 'pg' && !c.alleato && c.stato === 'attivo');
  const accanto = (c, celle) => celle.some((q) => G.distanza(c, q) <= 1);
  const luogo = (s) => LUOGHI()[s.esplora.luogo];
  const celleDi = (p) => p.celle || [{ x: p.x, y: p.y }];

  /* ---- La mappa ---- */
  function mappaDi(id, strato = 0) {
    const L = LUOGHI()[id], rows = L.pianta.length, cols = L.pianta[0].length;
    const celle = L.pianta.map((r) => [...r].map((k) => (/[a-z]/.test(k) ? 0 : 1)));
    const stanze = L.pianta.map((r) => [...r].map((k) => (/[a-z]/i.test(k) ? k.toLowerCase() : k)));
    const posti = [];
    stanze.forEach((r, y) => r.forEach((k, x) => { if (k === L.partenza && !celle[y][x]) posti.push({ x, y }); }));
    if (L.inizio) posti.sort((p, q) => G.distanza(p, L.inizio) - G.distanza(q, L.inizio) || p.y - q.y || p.x - q.x); // da dove si comincia
    return { id: `luogo-${id}`, strato, ...(L.marea ? { senzaRegola: true } : {}), cols, rows, celle, stanze, muri: [], luci: [], difficile: (L.frutti || []).map((q) => G.chiave(q.x, q.y)), oggetti: [], spawnPg: posti, spawnMostri: [], partenza: 'stanza', bioma: 'luogo' };
  }
  function porteDi(mappa) {
    const out = [];
    mappa.stanze.forEach((r, y) => r.forEach((k, x) => {
      if (!/\d/.test(k)) return;
      const tra = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].map(([a, b]) => (mappa.stanze[b] || [])[a]).filter((q) => q && /[a-z]/.test(q));
      out.push({ id: k, x, y, tra, aperta: false, coricata: /[a-z]/.test((mappa.stanze[y - 1] || [])[x] || '') });
    }));
    return out;
  }
  /* ---- Gli scopi, uno dopo l'altro ---- */
  const passiDiLuogo = (L) => L.passi || [{ tipo: 'pezzi' }];
  /* «bivio»: lo stesso scopo cambia posto e parole secondo quello che si è deciso qui */
  const passo = (s) => { const p = passiDiLuogo(luogo(s))[s.esplora.passo || 0] || null, b = p && p.bivio && p.bivio.find((q) => segni(s).includes(q.se)); return b ? { ...p, ...b } : p; };
  const calmo = (s) => Boolean(s && s.esplora && (luogo(s).calmo || (passo(s) || {}).quiete));
  /* quanti pezzi servono: di più in tanti, perché si cerca in più stanze insieme */
  const pezzi = (n) => (n >= 5 ? 4 : n >= 2 ? 3 : 2);
  const pesca = (l, rng) => l.splice(Math.floor(rng() * l.length), 1)[0];
  function stato(id, mappa, n, rng) {
    const L = LUOGHI()[id], punti = L.punti || [], sacco = punti.map((p) => p.id), con = [], serve = passiDiLuogo(L).some((p) => p.tipo === 'pezzi') ? (L.pezzi || pezzi)(n) : 0;
    while (con.length < serve) {
      // mai due nella stessa stanza finché ce n'è un'altra: il gruppo deve poter scegliere come dividersi
      const p = pesca(sacco, rng), st = (q) => { const z = punti.find((y) => y.id === q); return mappa.stanze[z.y][z.x]; };
      if (con.some((q) => st(q) === st(p)) && sacco.some((q) => !con.some((z) => st(z) === st(q)))) { sacco.unshift(p); continue; }
      con.push(p);
    }
    const enigmi = {};
    for (const q of L.enigmi || []) enigmi[q.id] = { tipo: q.tipi[Math.floor(rng() * q.tipi.length)], liv: q.liv + (n >= 5 ? 1 : 0), seme: 1 + Math.floor(rng() * 1e6), e: null, mani: {}, finito: false };
    const e = { luogo: id, enigmi, scoperte: [L.partenza], porte: porteDi(mappa), serve, passo: 0, frutti: { xp: 0, lumite: 0, segni: [] }, esiti: {}, agguato: [], trovati: 0, messi: 0, allarme: 0, ritmo: n >= 3 ? 0.85 : n === 1 ? 1.9 : 1, evento: 0, nascosti: {}, arrivi: [], indizi: 0, capito: !L.mistero, parlato: {}, coperte: [], buie: [], tolte: [], fuochi: [], gonfi: (L.frutti || []).map((q) => ({ x: q.x, y: q.y })), annuncio: null, usciti: [],
      punti: punti.map((p) => ({ id: p.id, x: p.x, y: p.y, celle: celleDi(p), stanza: mappa.stanze[p.y][p.x], pieno: con.includes(p.id), fatto: false, meno: 0 })) };
    e.roba = RO.sparge(L, mappa, e.punti, n, rng);
    e.varco = false;
    e.mancano = perQuanti((passiDiLuogo(L)[0] || {}).giri, n) || 0;
    e.avvisi = L.stanze[L.partenza].entra ? [{ n: 1, tipo: 'stanza', titolo: L.stanze[L.partenza].nome, testo: L.stanze[L.partenza].entra }] : [];
    return e;
  }
  /* dove aspetta un nemico: lontano dalle porte della sua stanza, mai sopra un altro */
  function posto(s, mappa, stanza, rng) {
    const e = s.esplora || s, usati = new Set([].concat(...Object.values(e.nascosti)).map((c) => G.chiave(c.x, c.y)));
    const porte = e.porte.filter((p) => p.tra.includes(stanza)), celle = [];
    mappa.stanze.forEach((r, y) => r.forEach((k, x) => { if (k === stanza && G.libera(mappa, x, y) && !usati.has(G.chiave(x, y))) celle.push({ x, y, d: Math.min(9, ...porte.map((p) => G.distanza(p, { x, y }))) }); }));
    const lontane = celle.filter((c) => c.d >= 3), tra = lontane.length ? lontane : celle;
    return tra[Math.floor(rng() * tra.length)] || null;
  }
  const quanti = (id, n) => (LUOGHI()[id].calmo ? 0 : LUOGHI()[id].quanti(n));
  const tana = (id, i) => { const t = LUOGHI()[id].tane; return t[i % t.length]; };

  /* ---- Scoprire ---- */
  const scoperta = (s, x, y) => {
    const e = s.esplora, st = s.mappa.stanze, k = (st[y] || [])[x];
    if (/[a-z]/.test(k || '')) return e.scoperte.includes(k);
    for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) if (e.scoperte.includes((st[j] || [])[i])) return true;
    return false;
  };
  function entra(s, c, rng) {
    c.iniziativa = R5.tiraD20({ bonus: R5.mod((c.stats && c.stats.DES) || 10), rng }).tot;
    c.modDes = R5.mod((c.stats && c.stats.DES) || 10);
    s.creature[c.id] = c;
    s.ordine.push(c.id);
    sceglieVoglia(s, c, rng);
  }
  function scopri(s, stanza, eventi, rng, H, colti = false) {
    const e = s.esplora;
    if (e.scoperte.includes(stanza)) return;
    e.scoperte.push(stanza);
    const def = luogo(s).stanze[stanza], chi = e.nascosti[stanza] || [];
    delete e.nascosti[stanza];
    FE.avvisa(s, 'stanza', def.nome, '');
    H.emetti(s, eventi, { tipo: 'stanza', stanza, testo: def.entra });
    if (luogo(s).meta && luogo(s).meta.celle.some((q) => s.mappa.stanze[q.y][q.x] === stanza)) capisci(s, eventi, H);
    for (const c of chi) { entra(s, c, rng); if (colti) c.colto = true; }
    if (chi.length && colti) H.emetti(s, eventi, { tipo: 'tratto', id: chi[0].id, parola: 'di sorpresa', testo: `${def.nome}: li avete sentiti prima voi. In questo giro non si muovono.` });
    else if (chi.length) H.emetti(s, eventi, { tipo: 'tratto', id: chi[0].id, parola: 'vi ha visti', testo: chi.length > 1 ? `${def.nome}: vi aspettavano in ${chi.length}.` : `${def.nome}: ${chi[0].nome} vi stava aspettando.` });
  }
  function spalanca(s, p, eventi, rng, H, colti = false) {
    p.aperta = true;
    s.mappa.celle[p.y][p.x] = 0;
    p.sbarrata = 0;
    const chiuso = serratura(s, p);
    if (chiuso) s.esplora.enigmi[chiuso.id].finito = true; // aperta da altri: la serratura non serve più
    for (const k of p.tra) scopri(s, k, eventi, rng, H, colti);
  }
  const oltre = (s, p) => p.tra.find((k) => !s.esplora.scoperte.includes(k));
  const dietro = (s, p) => { const k = oltre(s, p); return k ? luogo(s).stanze[k].dietro : 'Dall\'altra parte ci siete già stati.'; };
  const visibilePorta = (s, p) => p.tra.some((k) => s.esplora.scoperte.includes(k));

  /* l'obiettivo vero si scopre: parlando con chi sa, trovando il primo pezzo o arrivando in fondo */
  function capisci(s, eventi, H) {
    if (s.esplora.capito) return;
    s.esplora.capito = true;
    FE.avvisa(s, 'capito', 'Adesso è chiaro', luogo(s).capito);
    H.emetti(s, eventi, { tipo: 'capito', testo: luogo(s).capito });
  }

  /* uno scopo è fatto: si passa al prossimo, e dopo l'ultimo il luogo è vinto */
  function avanti(s, eventi, H) {
    const e = s.esplora;
    e.rotti = 0;
    e.passo = (e.passo || 0) + 1;
    const p = passo(s);
    if (!p) { if (!calmo(s)) FE.svela(s, eventi, H); H.vinci(s, eventi, luogo(s).vinto); return; }
    e.capito = true;
    if (p.annuncio) { FE.avvisa(s, 'capito', p.titolo || 'E adesso', p.annuncio); H.emetti(s, eventi, { tipo: 'capito', testo: p.annuncio }); }
    if (p.allarme) e.allarme += p.allarme;
    if (p.giri) e.mancano = perQuanti(p.giri, tuttiGliEroi(s));
    if (p.sveglia) piomba(s, eventi, Math.random, H); // il capo arriva con lo scopo, non per una scelta
    if (p.quiete) ritirano(s);
    if (p.asciuga && e.acqua) { e.acqua = 0; bagna(s); }
    const porta = p.apre && e.porte.find((q) => q.id === p.apre && !q.aperta); // si apre da sola: chi è a terra davanti alla soglia non deve bloccare gli altri
    if (porta) spalanca(s, porta, eventi, Math.random, H);
    if (p.respiro != null && e.allarme > p.respiro) { // arrivati tardi, il tempo per l'ultimo scopo resta comunque
      e.allarme = p.respiro;
      H.emetti(s, eventi, { tipo: 'luogo', fa: 'respiro', testo: `Per un momento tutto tace: l'allarme scende a ${e.allarme}.` });
    }
    arrivati(s, eventi, H);
  }
  /* «arriva»: due eroi in piedi su tre dentro le caselle */
  const quota = (s) => Math.max(1, Math.ceil(eroi(s).length * 2 / 3));
  /* un numero, o una regola che dipende da quanti siete */
  const perQuanti = (x, n) => (typeof x === 'function' ? x(n) : x), tuttiGliEroi = (s) => lista(s).filter((c) => c.lato === 'pg' && !c.alleato).length;
  /* «piatti»: due zone che devono pesare uguale, al massimo uno di differenza (o «scarto», se si è in tanti) */
  const scarto = (s, p) => perQuanti(p.scarto, tuttiGliEroi(s)) || 1;
  const sui = (s, p) => p.piatti.map((q) => dentro(s, q)), pari = (s, p) => { const [a, b] = p.piatti ? sui(s, p) : [0, 0]; return Math.abs(a - b) <= scarto(s, p); };
  const dentro = (s, p) => eroi(s).filter((c) => p.celle.some((q) => q.x === c.x && q.y === c.y)).length;
  /* «porta»: chi ha fatto l'ultima scelta ha la cosa in mano, e deve arrivarci anche lui. Se cade la raccoglie un altro */
  const chiPorta = (s, p) => (p && p.porta && eroi(s).find((c) => c.id === s.esplora.porta)) || null;
  const portato = (s, p) => { const c = chiPorta(s, p); return !c || p.celle.some((q) => q.x === c.x && q.y === c.y); };
  const ciSono = (s, p) => eroi(s).length > 0 && dentro(s, p) >= quota(s) && pari(s, p) && portato(s, p);
  /* un arrivo con «giri»: non basta esserci, bisogna restarci a fine giro, dopo che i mostri hanno fatto la loro parte */
  function tengono(s, eventi, H) {
    const e = s.esplora, p = passo(s);
    if (!p || p.tipo !== 'arriva' || !p.giri || !ciSono(s, p)) return;
    e.mancano -= 1;
    if (e.mancano <= 0) avanti(s, eventi, H);
    else H.emetti(s, eventi, { tipo: 'luogo', fa: 'pari', testo: `${p.tiene}: ${quantiGiri(e.mancano)}.` });
  }
  /* «lavora»: lo stesso tavolo di «ferma», ma non c'è nessuno da fermare e nessun tempo: si finisce il lavoro */
  function lavorato(s, eventi, H) {
    const F = luogo(s).rito.fatto;
    lascia(s, F);
    FE.avvisa(s, 'capito', F.titolo, F.testo);
    H.emetti(s, eventi, { tipo: 'luogo', fa: 'lavoro', testo: F.testo });
    avanti(s, eventi, H);
  }
  const alTavolo = (s) => ['ferma', 'lavora'].includes((passo(s) || {}).tipo);
  function arrivati(s, eventi, H) {
    const p = attivoQui(s) && passo(s);
    if (p && p.tipo === 'lavora' && eroi(s).length && (s.esplora.rotti || 0) >= servono(s)) { lavorato(s, eventi, H); return; }
    if (p && p.tipo === 'arriva' && !p.giri && ciSono(s, p)) avanti(s, eventi, H);
    else if (p && p.tipo === 'ferma' && eroi(s).length && ((s.esplora.rotti || 0) >= servono(s) || !scriba(s))) fermato(s, eventi, H);
  }
  /* ---- «ferma»: qualcuno compie un rito. Lo si abbatte, o gli si rovina il lavoro. Se finisce non si perde: si va avanti, ma costa ---- */
  const scriba = (s) => lista(s).concat(...Object.values(s.esplora.nascosti)).find((c) => c.officia && c.stato === 'attivo') || null;
  const servono = (s) => perQuanti(luogo(s).rito.serve, tuttiGliEroi(s));
  function fermato(s, eventi, H) {
    const R = luogo(s).rito, o = scriba(s);
    ritirano(s, false);
    for (const k in s.esplora.nascosti) s.esplora.nascosti[k] = s.esplora.nascosti[k].filter((c) => c !== o);
    lascia(s, R.fermo);
    FE.avvisa(s, 'capito', R.fermo.titolo, R.fermo.testo);
    H.emetti(s, eventi, { tipo: 'luogo', fa: 'rito', testo: R.fermo.testo });
    avanti(s, eventi, H);
  }
  function officiano(s, eventi, rng, H) {
    const e = s.esplora, p = passo(s);
    if (!p || p.tipo !== 'ferma') return;
    arrivati(s, eventi, H); // chi scriveva può essere caduto per una ferita, fuori dal turno di tutti
    if (passo(s) !== p) return;
    e.mancano -= 1;
    const K = luogo(s).rito.compiuto;
    if (e.mancano > 0) { H.emetti(s, eventi, { tipo: 'luogo', fa: 'rito', piccolo: true, testo: luogo(s).rito.avanza.replace('{giri}', quantiGiri(e.mancano)) }); return; }
    delete scriba(s).officia;
    lascia(s, K);
    e.allarme += K.allarme || 0;
    FE.avvisa(s, 'paura', K.titolo, K.testo);
    H.emetti(s, eventi, { tipo: 'luogo', fa: 'rito', testo: K.testo });
    for (const c of eroi(s)) if (K.san && Number.isFinite(c.san)) FE.perdi(s, c, K.san, eventi, rng, H);
    if (!s.finito) avanti(s, eventi, H);
  }
  /* una tavoletta rovinata: ognuno con quello che sa fare meglio */
  const migliore = (s, c) => { const P = luogo(s).rito.prova; return P.ab.map((ab) => ({ ab, cd: P.cd, celle: celleDi(luogo(s).rito) })).sort((a, b) => probabile(c, b, s) - probabile(c, a, s))[0]; };
  function rovina(s, c, eventi, rng, H) {
    const e = s.esplora, R = luogo(s).rito, m = migliore(s, c), t = R5.provaAbilita(c, m.ab, m.cd, { rng }), ok = t.tiro !== 1 && (t.tiro === 20 || t.tot >= m.cd);
    if (ok) e.rotti = (e.rotti || 0) + 1;
    H.emetti(s, eventi, { tipo: 'prova', id: c.id, ok, testo: `${c.nome}, ${(isNode ? require('./data5e.js') : root.SQ_DND5E).ABILITA[m.ab].nome}: ${t.tot}, serviva ${m.cd}.` });
    H.emetti(s, eventi, { tipo: 'trovato', id: c.id, parola: ok ? `${e.rotti} di ${servono(s)}` : 'non riesce', testo: ok ? `${R.prova.si.replace('{eroe}', c.nome)} ${e.rotti} di ${servono(s)}.` : R.prova.no.replace('{eroe}', c.nome) });
    if (!ok && R.prova.san && Number.isFinite(c.san)) FE.perdi(s, c, R.prova.san, eventi, rng, H);
    if (!ok && R.prova.allarme) allarma(s, R.prova.allarme, c, eventi, H);
  }
  /* le caselle da segnare sulla mappa, se le stanze sono scoperte */
  const arrivo5 = (s) => { const p = attivoQui(s) && passo(s); return p && p.tipo === 'arriva' ? p.celle.filter((q) => s.esplora.scoperte.includes(s.mappa.stanze[q.y][q.x])) : []; };
  /* ciò che una scelta o una risposta lascia. I premi si contano qui e si incassano solo se il luogo si vince */
  function lascia(s, x) {
    const f = s.esplora.frutti;
    f.xp += x.xp || 0; f.lumite += x.lumite || 0;
    if (x.segno && !f.segni.includes(x.segno)) f.segni.push(x.segno);
    for (const k of x.segni || []) if (!f.segni.includes(k)) f.segni.push(k);
    if (x.oggetto) f.oggetti = [...(f.oggetti || []), x.oggetto];
  }
  /* il capo del capitolo scende dov'è il suo posto, se una scelta l'ha svegliato */
  function piomba(s, eventi, rng, H) {
    const e = s.esplora, a = luogo(s).agguato;
    for (const c of e.agguato.splice(0)) {
      const q = vicinaLibera(s, a, s.mappa.stanze[a.y][a.x]);
      if (!q) { e.agguato.push(c); return; }
      c.x = q.x; c.y = q.y;
      entra(s, c, rng);
      c.capo5 = true;
      if (a.posa) c.sveglio = s.round;
      FE.avvisa(s, 'paura', c.nome, a.testo);
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: a.parola, testo: a.testo });
    }
  }
  /* un capo con la posa colpisce un giro sì e uno no: comincia dalla posa, e in quel giro si corre. Un colpo già annunciato cade lo stesso */
  const inPosa = (s, m) => Boolean(s.esplora && m.sveglio && luogo(s).agguato && luogo(s).agguato.posa && !m.annuncio && (s.round - m.sveglio) % 2 === 0);
  const posa = (s, m) => (inPosa(s, m) ? luogo(s).agguato.posa : null);
  function vicinaLibera(s, b, k) {
    const piene = new Set(lista(s).filter((o) => o.stato !== 'morto').map((o) => G.chiave(o.x, o.y)));
    return [].concat(...s.mappa.celle.map((r, y) => r.map((_, x) => ({ x, y })))).filter((z) => G.libera(s.mappa, z.x, z.y) && s.mappa.stanze[z.y][z.x] === k && !piene.has(G.chiave(z.x, z.y)))
      .sort((x, y) => G.distanza(x, b) - G.distanza(y, b))[0];
  }
  /* ---- «proteggi»: qualcuno da tenere in piedi finché passa il tempo. Se cade restano due giri per rialzarla ---- */
  const A_TERRA = 2;
  const caro = (s) => lista(s).find((c) => c.protetto) || null;
  const daProteggere = (s) => (attivoQui(s) && (passo(s) || {}).tipo === 'proteggi' ? caro(s) : null);
  function caduto(s, eventi, H) {
    const c = daProteggere(s), e = s.esplora;
    if (!c || c.stato === 'attivo' || e.giu) return;
    c.stato = 'stabilizzato'; c.hp = 0; e.giu = A_TERRA;
    FE.avvisa(s, 'paura', `${c.nome} è a terra`, `Avete ${A_TERRA} giri per rialzarla: basta che uno di voi le stia accanto.`);
    H.emetti(s, eventi, { tipo: 'cade', id: c.id, testo: `${c.nome} è a terra. Rialzatela entro ${A_TERRA} giri.` });
  }
  function veglia(s, eventi, H) {
    const c = daProteggere(s), e = s.esplora;
    if (!c) return;
    if (c.stato !== 'attivo') { caduto(s, eventi, H); if (!s.finito && --e.giu <= 0) H.perdi(s, eventi, luogo(s).perso); return; }
    e.giu = 0;
    e.mancano -= 1;
    if (e.mancano <= 0) avanti(s, eventi, H);
  }
  function accorcia(s, n, eventi, H) {
    const e = s.esplora, prima = e.mancano;
    if (!daProteggere(s)) return;
    e.mancano = Math.max(1, e.mancano - n);
    if (prima > e.mancano) H.emetti(s, eventi, { tipo: 'luogo', fa: 'veglia', piccolo: true, testo: `La notte si accorcia: ${quantiGiri(e.mancano)}.` });
  }
  const quantiGiri = (n) => (n === 1 ? 'manca un giro' : `mancano ${n} giri`);
  /* finito il pericolo i mostri se ne vanno. Del tutto: niente aspetta più dietro le porte, e il luogo diventa calmo */
  function ritirano(s, tutto = true) {
    const e = s.esplora, via = lista(s).filter((c) => c.lato !== 'pg').map((c) => c.id), ora = s.ordine[s.idx];
    for (const id of via) delete s.creature[id];
    s.ordine = s.ordine.filter((id) => !via.includes(id));
    s.idx = Math.max(0, s.ordine.indexOf(ora));
    for (const c of lista(s)) c.condizioni = (c.condizioni || []).filter((x) => !via.includes(x.fonte));
    e.annuncio = null;
    if (tutto) { e.nascosti = {}; e.arrivi = []; e.fuochi = []; e.buie = []; BA.spoglia(s); }
  }
  /* una via è di tutti, o solo di chi ha quella storia, razza o classe */
  const viaPer = (s, c, v) => (!v.se || (s.esplora.noti || []).includes(v.se) || segni(s).includes(v.se)) && (!v.solo || Object.keys(v.solo).every((k) => c[k] === v.solo[k])) && (s.esplora.indizi >= (v.indizi || 0));

  /* ---- Mosse ---- */
  const attivoQui = (s) => Boolean(s.esplora && !s.finito);
  /* uno spazio è metà di quanto si fa con un'azione: due spazi per ogni Muoviti */
  const spazio = (t) => Math.ceil((t.corsa || 0) / 2);
  function apri(s, c, mossa, eventi, rng, H) {
    const p = attivoQui(s) && s.esplora.porte.find((q) => q.id === mossa.id);
    if (!p || p.aperta || c.lato !== 'pg') return H.ko('mossa_sconosciuta');
    if (!accanto(c, [p])) return H.ko('oggetto_lontano');
    if (serratura(s, p)) return H.ko('porta_serrata');
    if (!s.turno.azione) return H.ko('nessuna_azione');
    s.turno.azione = false;
    s.turno.attacchiRimasti = 0;
    if (s.turno.corsa) s.turno.movimento += spazio(s.turno); // chi apre può entrare: uno spazio compreso nell'azione
    FE.conta(c, 'porta');
    H.emetti(s, eventi, { tipo: 'porta', id: c.id, porta: p.id, parola: 'apre', testo: `${c.nome} apre la porta.` });
    spalanca(s, p, eventi, rng, H, Boolean(p.origliata));
    return H.ok(eventi);
  }
  const stanzaDi = (s, c) => (s.mappa.stanze[c.y] || [])[c.x];
  const nemiciIn = (s, k) => lista(s).some((o) => o.lato !== 'pg' && o.stato === 'attivo' && stanzaDi(s, o) === k);
  /* le altre cose che si possono fare con un gesto, invece di colpire. Ognuna: chi può, adesso, e su che cosa */
  function gesti(s, c) {
    if (!attivoQui(s) || !c || c.lato !== 'pg' || c.alleato) return [];
    const suo = libero(s, c);
    if (calmo(s)) return suo;
    const e = s.esplora, out = suo, qui = stanzaDi(s, c), pericolo = incombe(s) || lista(s).some((o) => o.lato !== 'pg' && o.stato === 'attivo');
    for (const p of e.porte.filter((q) => accanto(c, [q]))) {
      if (!p.aperta && !p.origliata && oltre(s, p)) out.push({ tipo: 'origlia', id: p.id });
      if (pericolo && p.aperta && !p.rotta && !lista(s).some((o) => o.stato !== 'morto' && o.x === p.x && o.y === p.y)) out.push({ tipo: 'sbarra', id: p.id });
    }
    const cerca = !(e.aiuti || {})[qui] && e.punti.some((p) => !p.fatto && p.stanza === qui) && eroi(s).some((o) => o !== c && stanzaDi(s, o) === qui);
    if (e.scoperte.includes(qui) && (cerca || e.buie.includes(qui)) && (!e.tolte.includes(qui) || c.lume)) out.push({ tipo: 'assisti', id: qui });
    for (const p of paure(s)) if (accanto(c, [p])) out.push({ tipo: 'copri', id: p.id, nome: p.gesto });
    for (const o of eroi(s)) if (G.distanza(o, c) <= 1 && FE.curabili(o).length) out.push({ tipo: 'cura', id: o.id, chi: o.nome, che: FE.def(FE.curabili(o).at(-1)).nome });
    const giu = daProteggere(s);
    if (giu && giu.stato !== 'attivo' && G.distanza(giu, c) <= 1) out.push({ tipo: 'solleva', id: giu.id, chi: giu.nome });
    if (!c.occhiBassi && spavento(s, c)) out.push({ tipo: 'occhi', id: '' });
    out.push(...BA.gesti(s, c, (luogo(s).acqua || []).filter((q) => e.scoperte.includes(s.mappa.stanze[q.y][q.x]))));
    if (Number.isFinite(c.san) && c.san < (c.sanMax || c.san) && !c.haRespirato && !nemiciIn(s, qui)) out.push({ tipo: 'respira', id: '' });
    const M = luogo(s).marea;
    if (M && e.acqua && e.rintocco !== s.round && accanto(c, [M.campana])) out.push({ tipo: 'rintocca', id: '', nome: M.campana.comando });
    out.push(...RO.gesti(s, c, luogo(s)));
    return out;
  }
  /* ---- Il Master (js/ai-gm.js) propone, il gioco decide ----
     Dal Master si prendono parole, un'abilità, una difficoltà e un premio da questa lista. Il dado, il premio e il danno sono di qui.
     Un premio per stanza, di tutto il gruppo: chi riprova nello stesso posto ha solo il racconto. */
  const PREMI = { indizio: 'un indizio', calma: 'allarme −2', respiro: `+${RESPIRO} Eco`, cura: 'un po\' di Vita a chi sta peggio qui accanto', niente: '' };
  const abilitaDi = (nome) => { const A = (isNode ? require('./data5e.js') : root.SQ_DND5E).ABILITA, n = String(nome || '').trim().toLowerCase(); return Object.keys(A).find((k) => k === n || A[k].nome.toLowerCase() === n) || null; };
  /* una proposta a testa, perché più eroi possono pensare nello stesso momento */
  const togliLibero = (e, c) => { const { [c.id]: _, ...altri } = e.libero || {}; e.libero = altri; };
  function proponi(s, c, p) {
    const e = s.esplora;
    if (!attivoQui(s) || !c || c.lato !== 'pg' || c.alleato || c.stato !== 'attivo' || s.finito) return false; // se tocca a lui lo guarda chi chiama: il gruppo gioca insieme
    const ab = p && abilitaDi(p.abilita), t = (x, n) => String(x || '').trim().slice(0, n), stanza = stanzaDi(s, c);
    togliLibero(e, c);
    if (!ab) return false;
    let premio = Object.hasOwn(PREMI, p.premio) ? p.premio : 'niente';
    if (premio === 'calma' && (calmo(s) || !e.allarme)) premio = 'respiro';
    if ((e.liberi || []).includes(stanza)) premio = 'niente';
    e.libero = { ...e.libero, [c.id]: { stanza, ab, cd: Math.max(10, Math.min(18, Math.round(Number(p.cd)) || 13)), premio, testo: t(p.testo, 60), ok: t(p.ok, 300), ko: t(p.ko, 300) } };
    return true;
  }
  function libero(s, c) {
    const l = (s.esplora.libero || {})[c.id];
    if (!l || l.stanza !== stanzaDi(s, c)) return [];
    const nome = (isNode ? require('./data5e.js') : root.SQ_DND5E).ABILITA[l.ab].nome, q = Math.round(100 * probabile(c, { ab: l.ab, cd: l.cd }));
    return [{ tipo: 'libero', id: '', nome: `Provateci: «${l.testo}»`, d: `${nome} ${q}%: ${PREMI[l.premio] || 'qui nessun premio, solo il racconto'}` }];
  }
  function tentaLibero(s, c, eventi, rng, H) {
    const e = s.esplora, l = e.libero[c.id], r = R5.provaAbilita(c, l.ab, l.cd, { rng }), ok = r.tiro !== 1 && (r.tiro === 20 || r.tot >= l.cd);
    togliLibero(e, c);
    if ((e.liberi || []).includes(l.stanza)) l.premio = 'niente'; // un compagno ci ha già provato mentre lui pensava
    if (l.premio !== 'niente') e.liberi = [...(e.liberi || []), l.stanza];
    H.emetti(s, eventi, { tipo: 'prova', id: c.id, ok, testo: `${c.nome}, «${l.testo}»: ${r.tot}, serviva ${l.cd}.` });
    H.emetti(s, eventi, { tipo: 'trovato', id: c.id, parola: ok ? 'riesce' : 'non riesce', testo: (ok ? l.ok : l.ko) || (ok ? 'Funziona.' : 'Non succede niente.') });
    if (!ok) allarma(s, 1, c, eventi, H);
    else if (l.premio === 'indizio') prendiIndizio(s, c, eventi, H);
    else if (l.premio === 'calma') allarma(s, -2, c, eventi, H);
    else if (l.premio === 'respiro') riprendi(s, c, eventi, H);
    else if (l.premio === 'cura') fascia(s, eroi(s).filter((o) => G.distanza(o, c) <= 1).sort((a, b) => a.hp / a.hpMax - b.hp / b.hpMax)[0] || c, eventi, rng, H);
  }
  /* quello che il Master deve sapere per rispondere da qui dentro. Mai ciò che il gruppo non vede ancora */
  function contesto(s, c) {
    const e = completa(s.esplora), L = luogo(s), qui = stanzaDi(s, c), st = L.stanze[qui] || {}, g = gente(s);
    const vedono = cose(s).filter((o) => !['roba', 'varco', 'arrivo'].includes(o.tipo) && o.celle.some((q) => s.mappa.stanze[q.y][q.x] === qui)), m = lista(s).filter((o) => o.lato !== 'pg' && o.stato === 'attivo');
    const righe = [st.entra, `${c.nome} è qui: ${st.nome || L.nome}. Stanze aperte: ${e.scoperte.map((k) => (L.stanze[k] || {}).nome).filter(Boolean).join(', ')}.`, `Scopo: ${testo(s)}.`,
      vedono.length && `In vista: ${vedono.map((o) => o.nome).filter(Boolean).join(', ')}.`, g.length && `Persone: ${g.map((q) => q.nome).join(', ')}.`, m.length ? `Mostri in campo: ${m.map((o) => o.nome).join(', ')}.` : 'Nessun mostro in campo.', calmo(s) ? 'Qui nessuno li cerca.' : `Allarme ${e.allarme}.`];
    return { titolo: `${L.nome}, ${st.nome || ''}`.replace(/, $/, ''), testo: righe.filter(Boolean).join(' '), scelte: vedono.map((o) => o.comando || o.nome).filter(Boolean), accanto: g.filter((q) => G.distanza(q, c) <= 1).map((q) => q.nome) };
  }
  /* spartirsi le cose nel primo giro, e continuare uno scambio cominciato, non costa niente */
  const gratuito = (s, mossa) => ['spartisci', 'rimetti'].includes(mossa.tipo) || (['prendi', 'passa'].includes(mossa.tipo) && RO.libero(s));
  function gesto(s, c, mossa, eventi, rng, H) {
    if (!gesti(s, c).some((g) => g.tipo === mossa.tipo && g.id === (mossa.id || ''))) return H.ko('mossa_sconosciuta');
    const gratis = gratuito(s, mossa);
    if (!gratis) {
      if (!s.turno.azione) return H.ko('nessuna_azione');
      s.turno.azione = false;
      s.turno.attacchiRimasti = 0;
    }
    const e = s.esplora, p = e.porte.find((q) => q.id === mossa.id);
    if (RO.gesto(s, c, mossa, eventi, rng, { ...H, scopri: (k) => scopri(s, k, eventi, rng, H) }, luogo(s))) return H.ok(eventi);
    if (BA.gesto(s, c, mossa, eventi, rng, H)) return H.ok(eventi);
    if (mossa.tipo === 'origlia') {
      const n = (e.nascosti[oltre(s, p)] || []).length;
      p.origliata = true;
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'ascolta', testo: `${c.nome} appoggia l'orecchio alla porta. ${dietro(s, p)} ${n > 1 ? `Sono in ${n}: se entrate adesso li cogliete di sorpresa.` : n ? 'C\'è qualcuno: se entrate adesso lo cogliete di sorpresa.' : 'Non c\'è nessuno.'}` });
    } else if (mossa.tipo === 'sbarra') {
      p.aperta = false;
      p.sbarrata = TENUTA * (RO.ha(s, c, 'cuneo') ? 2 : 1);
      s.mappa.celle[p.y][p.x] = 1;
      H.emetti(s, eventi, { tipo: 'porta', id: c.id, porta: p.id, parola: 'sbarra', testo: `${c.nome} chiude la porta e la blocca. Se spingono, regge ${p.sbarrata} giri.` });
    } else if (mossa.tipo === 'assisti') {
      e.aiuti = { ...(e.aiuti || {}), [mossa.id]: c.id };
      if (e.tolte.includes(mossa.id)) { e.tolte = e.tolte.filter((k) => k !== mossa.id); c.lume = false; }
      if (e.buie.includes(mossa.id)) { e.buie = e.buie.filter((k) => k !== mossa.id); H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'fa luce', testo: `${c.nome} riaccende la lampada. Qui ci si vede di nuovo.` }); }
      else H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'fa luce', testo: `${c.nome} fa luce a chi cerca: la prossima ricerca di un compagno in questa stanza tira due dadi.` });
    } else if (mossa.tipo === 'copri') {
      const d = luogo(s).paure.find((q) => q.id === mossa.id);
      e.coperte.push(d.id);
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'copre', testo: `${c.nome} ${d.copri}` });
    } else if (mossa.tipo === 'cura') {
      const o = s.creature[mossa.id], f = FE.cura(o);
      H.emetti(s, eventi, { tipo: 'tratto', id: o.id, parola: 'via ' + minuscola(f.nome), testo: `${c.nome} ${o === c ? (FE.trauma(f.id) ? 'chiude gli occhi e respira' : 'si medica come può') : `${FE.trauma(f.id) ? 'parla piano con' : 'fascia'} ${o.nome}`}: via ${f.nome}.` });
      allarma(s, 1, c, eventi, H);
    } else if (mossa.tipo === 'rintocca') {
      const M = luogo(s).marea, k = sommerse(s).at(-1);
      e.rintocco = s.round; e.acqua -= 1; bagna(s);
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'rintocco', testo: M.campana.suona.replace('{eroe}', c.nome).replace('{dove}', e.scoperte.includes(k) ? minuscola(luogo(s).stanze[k].nome) : 'una stanza che non avete ancora visto') });
      allarma(s, 1, c, eventi, H);
    } else if (mossa.tipo === 'libero') {
      tentaLibero(s, c, eventi, rng, H);
    } else if (mossa.tipo === 'solleva') {
      const o = s.creature[mossa.id];
      o.hp = Math.ceil(o.hpMax / 2); o.stato = 'attivo'; o.morte = { successi: 0, fallimenti: 0 }; e.giu = 0;
      H.emetti(s, eventi, { tipo: 'cura', id: o.id, cura: o.hp, testo: `${c.nome} rialza ${o.nome}: ${o.hp} di Vita.` });
    } else if (mossa.tipo === 'occhi') {
      c.occhiBassi = true;
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'occhi bassi', testo: `${c.nome} guarda per terra e non alza la testa: a fine giro tira due dadi contro la paura.` });
    } else {
      const q = Math.min(RESPIRO, (c.sanMax || c.san) - c.san);
      c.san += q;
      c.haRespirato = true;
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'respira', testo: `${c.nome} riprende fiato: +${q} Eco.` });
    }
    return H.ok(eventi);
  }
  /* Eludere. Serve per uscire dalla portata di un mostro e per fare altro standogli accanto. Si tira una volta sola, contro il più attento,
     con Destrezza o Forza (la migliore). Riesce: libero da tutti loro fino a fine turno. Fallisce: lui colpisce subito; se prende, l'azione è persa,
     se manca si va avanti. Un mostro ci prova una volta per giro (la sua reazione): chi si prende il colpo libera la strada agli altri. */
  const allerta = (m) => Math.max(9, Math.min(14, 10 + (m.modDes || 0)));
  const braccio = (c) => (CO.bonusTs(c, 'FOR') > CO.bonusTs(c, 'DES') ? 'FOR' : 'DES');
  const vigili = (s, c, vicino) => (!attivoQui(s) || c.lato !== 'pg' || s.turno.disimpegno || CO.ha(c, 'invisibile') ? [] : lista(s).filter((m) => m.lato !== 'pg' && m.stato === 'attivo' && !m.officia && !m.colto && m.reazione !== false && !CO.incapacitato(m)
    && !(s.turno.elusi || []).includes(m.id) && vicino(m))).sort((a, b) => allerta(b) - allerta(a));
  function elude(s, c, vicino, eventi, rng, H) {
    const tutti = vigili(s, c, vicino), m = tutti[0];
    if (!m) return true;
    const cd = allerta(m), t = CO.tiroSalvezza(c, braccio(c), cd, { rng, vantaggio: RO.ha(s, c, 'elude') }), liberi = () => { s.turno.elusi = [...(s.turno.elusi || []), ...tutti.map((q) => q.id)]; return true; };
    H.emetti(s, eventi, { tipo: 'prova', id: c.id, ok: t.ok, testo: t.ok ? `${c.nome} elude ${m.nome}: ${t.tot}, serviva ${cd}.` : `${c.nome} non elude ${m.nome}: ${t.tot}, serviva ${cd}. ${m.nome} colpisce.` });
    if (t.ok) return liberi();
    m.reazione = false;
    const a = (m.attacchi || []).find((x) => x.tipo === 'mischia'), r = a && H.colpisci(s, m, c, a, eventi, rng, 'opportunita');
    return r && !r.colpito && c.stato === 'attivo' ? liberi() : false;
  }
  /* per lo schermo: chi c'è da eludere e quante probabilità ci sono */
  function daEludere(s, c, vicino = (m) => G.distanza(m, c) <= 1) {
    const m = vigili(s, c, vicino)[0];
    if (!m) return null;
    const p = Math.max(0, Math.min(1, (21 - allerta(m) + CO.bonusTs(c, braccio(c))) / 20));
    return { id: m.id, nome: m.nome, p: RO.ha(s, c, 'elude') || c.schivata ? 1 - (1 - p) * (1 - p) : p };
  }

  /* la mossa si può fare davvero? serve a non far tirare per niente chi ha un mostro addosso */
  function puo(s, c, mossa) {
    if (!attivoQui(s) || c.lato !== 'pg') return false;
    if (mossa.tipo === 'apri') { const p = s.esplora.porte.find((q) => q.id === mossa.id); return Boolean(p && !p.aperta && accanto(c, [p]) && !serratura(s, p)); }
    if (mossa.tipo === 'enigma') { const o = !mossa.m && !mossa.indizio && cose(s).find((q) => q.id === mossa.id && q.tipo === 'enigma'); return Boolean(o && accanto(c, o.celle) && !passiDi(s, c, o.id)); } // solo mettersi al lavoro costa il gesto
    if (mossa.tipo !== 'esamina' && mossa.tipo !== 'parla') return gesti(s, c).some((g) => g.tipo === mossa.tipo && g.id === (mossa.id || ''));
    const o = cose(s).find((q) => q.id === mossa.id);
    return Boolean(o && accanto(c, o.celle) && (o.tipo !== 'meta' || o.pronta) && (o.tipo !== 'scelta' || (o.vie[mossa.via] && viaPer(s, c, o.vie[mossa.via]))) && (o.tipo === 'persona') === (mossa.tipo === 'parla'));
  }

  /* ---- Persone e indizi ---- */
  const domande = (s, P) => { const f = s.esplora.parlato[P.id] || []; return P.domande.map((d, i) => ({ i, n: d.n, d: d.d })).filter((d) => !f.includes(d.i) && (P.domande[d.i].dopo == null || f.includes(P.domande[d.i].dopo))); };
  function prendiIndizio(s, c, eventi, H) {
    s.esplora.indizi += 1;
    H.emetti(s, eventi, { tipo: 'indizio', id: c.id, parola: '+1 indizio', testo: `Avete un indizio in più: ${s.esplora.indizi}.` });
  }
  function parla(s, c, mossa, eventi, rng, H) {
    const o = c.lato === 'pg' && cose(s).find((q) => q.id === mossa.id && q.tipo === 'persona');
    if (!o || !o.domande.some((d) => d.i === mossa.via)) return H.ko('mossa_sconosciuta');
    if (!accanto(c, o.celle)) return H.ko('oggetto_lontano');
    if (!s.turno.azione) return H.ko('nessuna_azione');
    const e = s.esplora, L = luogo(s), d = L.persone.find((p) => p.id === o.id).domande[mossa.via];
    s.turno.azione = false;
    s.turno.attacchiRimasti = 0;
    e.parlato = { ...e.parlato, [o.id]: [...(e.parlato[o.id] || []), mossa.via] };
    const p = d.fa === 'indica' && (e.punti.find((q) => q.pieno && !q.fatto && !q.segnato) || e.punti.find((q) => q.pieno && !q.fatto));
    if (p) p.segnato = true;
    H.emetti(s, eventi, { tipo: 'trovato', id: c.id, parola: 'parla', testo: d.fa === 'indica' && !p ? d.finito : d.testo.replace('{dove}', p ? minuscola(L.stanze[p.stanza].nome) : '') });
    if (d.fa === 'indica') capisci(s, eventi, H);
    else if (d.fa === 'indizio') prendiIndizio(s, c, eventi, H);
    else if (d.fa === 'calma') riprendi(s, c, eventi, H);
    else if (d.fa === 'cura') fascia(s, c, eventi, rng, H);
    lascia(s, d);
    if (d.peso) FE.orrore(s, c, d.peso, 'chi parla', eventi, rng, H);
    if (d.allarme) allarma(s, d.allarme, c, eventi, H);
    return H.ok(eventi);
  }
  function riprendi(s, c, eventi, H) {
    const q = Number.isFinite(c.san) ? Math.min(RESPIRO, (c.sanMax || c.san) - c.san) : 0;
    if (q <= 0) return;
    c.san += q;
    H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: `+${q} Eco`, testo: `${c.nome} riprende ${q} di Eco.` });
  }
  function fascia(s, c, eventi, rng, H) {
    const q = Math.min(c.hpMax - c.hp, R5.tiraDadi([1, 8, c.livello || 1], { rng }).tot);
    c.hp += q;
    H.emetti(s, eventi, { tipo: 'cura', id: c.id, cura: q, testo: q ? `${c.nome} riprende ${q} di Vita.` : `${c.nome} non ne ha bisogno, per ora.` });
  }
  /* dopo il tiro: un indizio cambia l'ultima prova andata male. Non costa il gesto; al buio non si può */
  function salvabile(s, c) {
    const m = attivoQui(s) && c && c.lato === 'pg' && c.stato === 'attivo' && c.mancata, e = s.esplora;
    if (!m || BA.scuro(s, c) || e.indizi < (m.costo || 1)) return null;
    if (m.tipo === 'cerca') { const p = e.punti.find((q) => q.id === m.id); return p && !p.fatto ? { costo: m.costo, cosa: 'la ricerca riesce' } : null; }
    return { costo: 1, cosa: `riprende ${m.san} di Eco${m.trauma ? ' e il trauma sparisce' : ''}` };
  }
  function indizio(s, c, mossa, eventi, rng, H) {
    const x = salvabile(s, c), m = c.mancata;
    if (!x) return H.ko('mossa_sconosciuta');
    s.esplora.indizi -= x.costo;
    c.mancata = null;
    H.emetti(s, eventi, { tipo: 'indizio', id: c.id, parola: 'capisce', testo: `${c.nome} ci ripensa, e adesso torna tutto. ${x.costo > 1 ? `${x.costo} indizi spesi` : 'Un indizio speso'}.` });
    if (m.tipo === 'cerca') trova(s, c, s.esplora.punti.find((q) => q.id === m.id), eventi, rng, H);
    else {
      c.san = Math.min(c.sanMax || c.san + m.san, c.san + m.san);
      if (m.trauma) c.ferite = (c.ferite || []).filter((f) => f !== m.trauma);
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: `+${m.san} Eco`, testo: `Non era quello che sembrava: ${c.nome} riprende ${m.san} di Eco.` });
    }
    return H.ok(eventi);
  }

  /* ---- La paura, a fine giro ---- */
  const paure = (s) => (luogo(s).paure || []).filter((p) => s.esplora.scoperte.includes(s.mappa.stanze[p.y][p.x]) && !s.esplora.coperte.includes(p.id));
  const pauraIn = (s, x, y) => paure(s).find((p) => p.x === x && p.y === y) || null;
  /* la cosa più spaventosa che un eroe avrebbe davanti adesso: un mostro o una cosa ferma, entro tre caselle e in vista. Chi l'ha già retta non la teme più */
  /* chi ha già ceduto davanti a una specie di mostro la conosce: la prova dopo pesa uno in meno e si tira due volte. Alla terza non c'è più niente da vedere */
  const ABITUATO = 2, specie = (s, id) => (s.creature[id] && s.creature[id].tipoMostro) || id, ceduto = (s, c, id) => (c.ceduti || {})[specie(s, id)] || 0;
  function spavento(s, c) {
    if (!Number.isFinite(c.san) || c.stato !== 'attivo') return null;
    const visti = { includes: (id) => (c.retti || []).includes(id) || ceduto(s, c, id) >= ABITUATO }, vede = (o) => G.distanza(o, c) <= PAURA_ENTRO && G.copertura(s.mappa, [], c, o).livello < 3;
    const m = lista(s).filter((o) => o.lato !== 'pg' && o.stato === 'attivo' && !visti.includes(o.id) && vede(o)).map((o) => ({ id: o.id, peso: o.spavento || (o.elite || (o.cr || 0) >= 1 ? 2 : 1), cosa: o.nome }));
    const f = paure(s).filter((p) => !visti.includes(p.id) && s.mappa.stanze[p.y][p.x] === stanzaDi(s, c) && G.distanza(p, c) <= PAURA_ENTRO).map((p) => ({ id: p.id, peso: p.peso, cosa: p.cosa }));
    return m.concat(f).sort((a, b) => b.peso - a.peso)[0] || null;
  }
  /* la prova d'orrore che aspetta un eroe a fine giro se resta dov'è: contro chi, quanto pesa, quante probabilità ha di reggere */
  function provaOrrore(s, c) {
    const x = attivoQui(s) && spavento(s, c);
    if (!x) return null;
    const m = s.creature[x.id], peso = Math.max(1, Math.min(3, x.peso + (BA.scuro(s, c) ? 1 : 0) + (m && m.fissa === s.round ? 1 : 0)) - ceduto(s, c, x.id)), due = Boolean(c.occhiBassi) || ceduto(s, c, x.id) > 0 || RO.ha(s, c, 'coraggio'), serve = FE.cd(c, peso);
    const p = Math.max(0, Math.min(1, (21 - serve + CO.bonusTs(c, 'SAG')) / 20));
    return { ...x, peso, due, cd: serve, p: due ? 1 - (1 - p) * (1 - p) : p };
  }
  function spaventa(s, eventi, rng, H) {
    for (const c of eroi(s)) {
      const x = provaOrrore(s, c);
      delete c.occhiBassi;
      if (!x) continue;
      if (FE.orrore(s, c, x.peso, x.cosa, eventi, rng, H, { vantaggio: x.due }).ok) c.retti = [...(c.retti || []), x.id];
      else c.ceduti = { ...(c.ceduti || {}), [specie(s, x.id)]: ceduto(s, c, x.id) + 1 };
    }
  }
  /* fine della fase dei mostri: chi è rimasto dietro una porta sbarrata spinge, finché cede e non si chiude più */
  function spingono(s, eventi, rng, H) {
    const e = s.esplora;
    for (const p of e.porte) {
      if (!p.sbarrata) continue;
      const chi = lista(s).find((o) => o.lato !== 'pg' && o.stato === 'attivo' && p.tra.includes(stanzaDi(s, o)) && !eroi(s).some((h) => stanzaDi(s, h) === stanzaDi(s, o)));
      if (!chi) continue;
      p.sbarrata -= 1;
      if (p.sbarrata > 0) { H.emetti(s, eventi, { tipo: 'tratto', id: chi.id, parola: 'spinge', testo: `${chi.nome} spinge contro la porta sbarrata. Regge ancora.` }); continue; }
      p.rotta = true;
      spalanca(s, p, eventi, rng, H);
      H.emetti(s, eventi, { tipo: 'tratto', id: chi.id, parola: 'sfonda', testo: `La porta sbarrata cede: ${chi.nome} l'ha sfondata.` });
    }
  }
  const inTempo = (s, q) => (q.da || 0) <= (s.esplora.passo || 0) && !(q.fino < (s.esplora.passo || 0)); // «da» uno scopo «fino» a un altro
  /* tutto ciò che si può esaminare e si vede: i punti, la guida, la meta */
  function cose(s) {
    if (!attivoQui(s)) return [];
    const e = s.esplora, L = luogo(s), out = [];
    for (const P of L.persone || []) if (e.scoperte.includes(s.mappa.stanze[P.y][P.x]) && domande(s, P).length) out.push({ id: P.id, tipo: 'persona', nome: P.nome, chi: P.chi, domande: domande(s, P), celle: celleDi(P) });
    for (const p of e.punti) if (!p.fatto && e.scoperte.includes(p.stanza)) { const d = L.punti.find((q) => q.id === p.id); if ((d.da || 0) > (e.passo || 0)) continue; out.push({ id: p.id, tipo: 'punto', nome: d.nome, comando: `Esamina ${minuscola(d.nome)}`, celle: p.celle, segnato: Boolean(p.segnato), ab: d.ab, cd: d.cd - p.meno }); }
    for (const q of L.scelte || []) if (!(e.scelti || {})[q.id] && inTempo(s, q) && e.scoperte.includes(s.mappa.stanze[q.y][q.x])) out.push({ id: q.id, tipo: 'scelta', nome: q.nome, testo: q.testo, vie: q.vie, volto: Boolean(q.aspetto), segnato: (passo(s) || {}).id === q.id, celle: celleDi(q) });
    for (const q of L.enigmi || []) {
      const w = (e.enigmi || {})[q.id], p = q.porta && e.porte.find((z) => z.id === q.porta);
      if (w && !w.finito && (p ? !p.aperta && visibilePorta(s, p) : e.scoperte.includes(s.mappa.stanze[q.y][q.x]))) out.push({ id: q.id, tipo: 'enigma', nome: q.nome, rompicapo: w.tipo, dice: q.dice, ab: q.ab, cominciato: Boolean(w.e), celle: celleDi(q) });
    }
    const m = L.meta;
    const R = L.rito;
    if (R && alTavolo(s) && e.scoperte.includes(s.mappa.stanze[R.y][R.x])) out.push({ id: R.id, tipo: 'meta', rito: true, nome: R.nome, comando: R.comando, breve: `${e.rotti || 0} di ${servono(s)}`, celle: celleDi(R), pronta: true });
    if (m && (passo(s) || {}).tipo === 'pezzi' && m.celle.some((q) => e.scoperte.includes(s.mappa.stanze[q.y][q.x]))) out.push({ id: m.id, tipo: 'meta', nome: m.nome, comando: m.comando, breve: `${e.messi} di ${e.serve} messi`, celle: m.celle, senza: m.senza, pronta: e.trovati > e.messi });
    for (const r of RO.visibili(s)) out.push({ id: r.id, tipo: 'roba', nome: RO.def(r.che).n, d: RO.def(r.che).d, celle: [{ x: r.x, y: r.y }] });
    if (e.varco) RO.capi(L).forEach((q, i) => { if (e.scoperte.includes(s.mappa.stanze[q.y][q.x])) out.push({ id: 'varco' + i, tipo: 'varco', nome: L.varco.nome, chi: L.varco.chi, celle: [{ x: q.x, y: q.y }] }); });
    return out;
  }
  const minuscola = (t) => t.charAt(0).toLowerCase() + t.slice(1);
  /* quanto è probabile riuscirci con calma: si mostra prima di scegliere */
  function probabile(c, o, s) {
    const D = isNode ? require('./data5e.js') : root.SQ_DND5E, ab = D.ABILITA[o.ab];
    const b = R5.mod((c.stats || {})[ab.stat] || 10) + ((c.competenze || []).includes(o.ab) ? R5.pb(c.livello || 1) : 0) - FE.cercare(c);
    const q = Math.max(0.05, Math.min(0.95, (21 - (o.cd - b)) / 20)), aiuta = s && o.celle && ((s.esplora.aiuti || {})[s.mappa.stanze[o.celle[0].y][o.celle[0].x]]);
    return CO.ha(c, 'dado_in_piu') || (aiuta && aiuta !== c.id) || (s && RO.ha(s, c, 'cerca')) ? 1 - (1 - q) * (1 - q) : q;
  }
  function trova(s, c, p, eventi, rng, H) {
    const e = s.esplora, d = luogo(s).punti.find((q) => q.id === p.id);
    p.fatto = true;
    lascia(s, d);
    const V = luogo(s).varco;
    if (V && V.punto === p.id && !e.varco) { e.varco = true; H.emetti(s, eventi, { tipo: 'trovato', id: c.id, parola: 'un passaggio', testo: V.trovato }); }
    const r = !p.pieno && RO.trovata(s, c, p.id), porta = r ? ` ${c.nome} ora ha: ${RO.def(r.che).n} (${RO.def(r.che).d}).` : '';
    if (p.pieno) {
      e.trovati += 1;
      if (e.usciti) capisci(s, eventi, H);
      H.emetti(s, eventi, { tipo: 'trovato', id: c.id, parola: luogo(s).pezzo.uno, testo: `${d.perno} (${e.trovati} di ${e.serve})` });
      return;
    }
    if (d.altro.fa === 'cura') {
      H.emetti(s, eventi, { tipo: 'trovato', id: c.id, parola: r ? RO.def(r.che).n.toLowerCase() : 'bende', testo: d.altro.t + porta });
      if (!r) fascia(s, eroi(s).filter((o) => G.distanza(o, c) <= 1).sort((a, b) => a.hp / a.hpMax - b.hp / b.hpMax)[0] || c, eventi, rng, H);
    } else if (d.altro.fa === 'calma') {
      H.emetti(s, eventi, { tipo: 'trovato', id: c.id, parola: r ? RO.def(r.che).n.toLowerCase() : 'legge', testo: d.altro.t + porta });
      riprendi(s, c, eventi, H);
      prendiIndizio(s, c, eventi, H);
    } else if (d.altro.fa === 'premio') {
      lascia(s, d.altro);
      H.emetti(s, eventi, { tipo: 'trovato', id: c.id, parola: r ? RO.def(r.che).n.toLowerCase() : d.altro.lumite ? `+${d.altro.lumite} lumite a testa` : 'capisce', testo: d.altro.t + porta });
    } else {
      const k = s.mappa.stanze[luogo(s).meta.celle[0].y][luogo(s).meta.celle[0].x], n = (e.nascosti[k] || []).length;
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'ascolta', testo: `${d.altro.t} ${e.scoperte.includes(k) ? '' : n ? luogo(s).spia.uno.replace('{n}', n) : luogo(s).spia.zero}`.trim() + porta });
      prendiIndizio(s, c, eventi, H);
    }
  }
  function allarma(s, q, c, eventi, H) {
    if (calmo(s)) return;
    if (q < 0) { s.esplora.allarme = Math.max(0, s.esplora.allarme + q); H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: `allarme ${q}`, testo: `Vi cercano altrove: l'allarme scende a ${s.esplora.allarme}.` }); return; }
    s.esplora.allarme += q;
    H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'ti sentono', testo: `Il rumore corre per le stanze: allarme a ${s.esplora.allarme}.` });
  }
  function scegli(s, c, o, via, eventi, rng, H) {
    const e = s.esplora, scelta = o.vie[via];
    let v = scelta;
    e.scelti = { ...(e.scelti || {}), [o.id]: via + 1 };
    if (v.indizi) e.indizi -= v.indizi;
    if (v.prova) {
      const cd = v.prova.cd, r = R5.provaAbilita(c, v.prova.ab, cd, { rng }), ok = r.tiro !== 1 && (r.tiro === 20 || r.tot >= cd);
      H.emetti(s, eventi, { tipo: 'prova', id: c.id, ok, testo: `${c.nome}, «${v.n}»: ${r.tot}, serviva ${cd}.` });
      e.esiti = { ...(e.esiti || {}), [o.id]: ok ? 1 : -1 };
      if (!ok) v = v.ko || { testo: 'Non succede niente.' };
    }
    H.emetti(s, eventi, { tipo: 'trovato', id: c.id, parola: v.parola || scelta.n.split(' ')[0].toLowerCase(), testo: v.testo });
    if (scelta.prova || v.xp || v.lumite || v.oggetto) lascia(s, v);
    if (calmo(s) || v.mostra) FE.avvisa(s, 'capito', o.nome, v.testo);
    if (v.fa === 'indica') {
      const p = e.punti.find((q) => q.pieno && !q.fatto && !q.segnato) || e.punti.find((q) => q.pieno && !q.fatto);
      if (p) { p.segnato = true; H.emetti(s, eventi, { tipo: 'indizio', id: c.id, testo: `Ha indicato ${minuscola(luogo(s).stanze[p.stanza].nome)}.` }); }
    } else if (v.fa === 'indizio') prendiIndizio(s, c, eventi, H);
    else if (v.fa === 'debole') for (const m of e.agguato) m.hp = m.hpMax = Math.max(1, Math.round(m.hpMax * DEBOLE));
    else if (v.fa === 'medica') for (const o of eroi(s)) fascia(s, o, eventi, rng, H);
    else if (v.fa === 'sveglia') piomba(s, eventi, rng, H);
    if (v.san && Number.isFinite(c.san)) { H.emetti(s, eventi, { tipo: 'orrore', id: c.id, persa: v.san, parola: `−${v.san} Eco`, testo: `${c.nome} perde ${v.san} di Eco.` }); FE.perdi(s, c, v.san, eventi, rng, H); }
    if (v.allarme) allarma(s, v.allarme, c, eventi, H);
    if (v.allunga && (passo(s) || {}).tipo === 'ferma') { e.mancano += v.allunga; H.emetti(s, eventi, { tipo: 'luogo', fa: 'rito', piccolo: true, testo: luogo(s).rito.avanza.replace('{giri}', quantiGiri(e.mancano)) }); }
    if (v.fa === 'placa' && (passo(s) || {}).tipo === 'ferma') e.rotti = servono(s); // si chiude in «arrivati», come le tavolette rovinate
    if (v.fa === 'spoglia') BA.spoglia(s);
    if (v.lavoro && (passo(s) || {}).tipo === 'lavora') e.rotti = (e.rotti || 0) + v.lavoro;
    if (v.accorcia) accorcia(s, v.accorcia, eventi, H);
    if ((passo(s) || {}).tipo === 'scelta' && passo(s).id === o.id && !s.finito) { e.porta = c.id; avanti(s, eventi, H); }
  }
  /* i premi delle scelte, e le scelte stesse (js/content/indole_v2.js guarda che gente siete) */
  const incasso = (s) => ({ ...(s.esplora.frutti || { xp: 0, lumite: 0 }), scelte: (luogo(s).scelte || []).filter((q) => (s.esplora.scelti || {})[q.id]).map((q) => ({ fatta: q.vie[s.esplora.scelti[q.id] - 1].n, tra: q.vie.map((v) => v.n) })) });
  /* ciò che resta alla storia: le scelte fatte e com'è andata */
  function segni(s) {
    const e = s.esplora, L = luogo(s), dai = (e.frutti || { segni: [] }).segni, out = (L.scelte || []).filter((q) => (e.scelti || {})[q.id]).map((q) => q.vie[e.scelti[q.id] - 1]).filter((v) => !v.prova && v.segno && !dai.includes(v.segno)).map((v) => v.segno).concat(dai);
    const a = (L.andata || []).find((x) => (x.sotto != null && e.allarme < x.sotto) || (x.sopra != null && e.allarme > x.sopra));
    return a ? out.concat(a.segno) : out;
  }
  function esamina(s, c, mossa, eventi, rng, H) {
    const o = c.lato === 'pg' && cose(s).find((q) => q.id === mossa.id);
    if (!o || ['persona', 'roba', 'varco', 'enigma'].includes(o.tipo)) return H.ko('mossa_sconosciuta');
    if (!accanto(c, o.celle)) return H.ko('oggetto_lontano');
    if (!s.turno.azione) return H.ko('nessuna_azione');
    const e = s.esplora, L = luogo(s);
    if (o.tipo === 'meta' && !o.pronta) return H.ko('manca_pezzo');
    if (o.tipo === 'scelta' && !(o.vie[mossa.via] && viaPer(s, c, o.vie[mossa.via]))) return H.ko('scegli');
    s.turno.azione = false;
    s.turno.attacchiRimasti = 0;
    if (o.tipo === 'scelta') { scegli(s, c, o, mossa.via, eventi, rng, H); return H.ok(eventi); }
    if (o.rito) { rovina(s, c, eventi, rng, H); return H.ok(eventi); }
    if (o.tipo === 'meta') {
      e.messi += 1;
      FE.conta(c, 'pezzo');
      H.emetti(s, eventi, { tipo: 'trovato', id: c.id, parola: `${e.messi} di ${e.serve}`, testo: `${L.meta.messo.replace('{eroe}', c.nome)} ${e.messi} di ${e.serve}.` });
      if (e.messi >= e.serve) avanti(s, eventi, H);
      return H.ok(eventi);
    }
    const p = e.punti.find((q) => q.id === o.id);
    if (mossa.fretta) { FE.conta(c, 'fretta'); trova(s, c, p, eventi, rng, H); allarma(s, RUMORE_FRETTA - (RO.ha(s, c, 'piano') ? 1 : 0), c, eventi, H); return H.ok(eventi); }
    const aiuta = (e.aiuti || {})[p.stanza], lente = RO.ha(s, c, 'cerca'), due = CO.ha(c, 'dado_in_piu') || lente || Boolean(aiuta && aiuta !== c.id);
    if (CO.ha(c, 'dado_in_piu')) CO.togli(c, 'dado_in_piu');
    else if (due && !lente) delete e.aiuti[p.stanza];
    const r = R5.provaAbilita(c, o.ab, o.cd + FE.cercare(c), { rng, vantaggio: due }), ok = r.tiro !== 1 && (r.tiro === 20 || r.tot >= o.cd + FE.cercare(c)), manca = o.cd + FE.cercare(c) - r.tot, costo = manca <= QUASI ? 1 : 2;
    H.emetti(s, eventi, { tipo: 'prova', id: c.id, ok, testo: `${c.nome} esamina ${minuscola(o.nome)}: ${r.tot}, serviva ${o.cd + FE.cercare(c)}.${ok ? '' : `${costo === 1 ? ' C\'era quasi' : ' Niente'}, e qualcosa cade a terra. Ma ora sa dove guardare.${e.indizi >= costo ? ` Con ${costo === 1 ? 'un indizio' : 'due indizi'} può ancora riuscire.` : ''}`}` });
    if (ok) trova(s, c, p, eventi, rng, H);
    else { p.meno += MENO_CD; c.mancata = { tipo: 'cerca', id: p.id, costo }; allarma(s, RUMORE_ERRORE, c, eventi, H); }
    return H.ok(eventi);
  }

  /* ---- Rompicapo: il gesto dà un po' di mosse, il lavoro fatto resta lì per chiunque ---- */
  const serratura = (s, p) => (luogo(s).enigmi || []).find((q) => q.porta === p.id && (s.esplora.enigmi || {})[q.id] && !s.esplora.enigmi[q.id].finito) || null;
  const passiDi = (s, c, id) => { const w = (s.esplora.enigmi || {})[id], m = w && w.mani[c.id]; return m && m.giro === s.round ? m.n : 0; };
  function enigma(s, c, mossa, eventi, rng, H) {
    const o = c.lato === 'pg' && cose(s).find((q) => q.id === mossa.id && q.tipo === 'enigma');
    if (!o) return H.ko('mossa_sconosciuta');
    if (!accanto(c, o.celle)) return H.ko('oggetto_lontano');
    const e = s.esplora, w = e.enigmi[o.id], d = luogo(s).enigmi.find((q) => q.id === o.id), mio = w.mani[c.id], restano = passiDi(s, c, o.id);
    if (mossa.indizio) {
      if (!mio || mio.giro !== s.round) return H.ko('enigma_fermo');
      if (BA.scuro(s, c)) return H.ko('indizio_al_buio');
      if (!e.indizi) return H.ko('niente_indizi');
      e.indizi -= 1;
      mio.n += E5.INDIZIO;
      H.emetti(s, eventi, { tipo: 'indizio', id: c.id, parola: 'capisce', testo: `${c.nome} spende un indizio: ${E5.INDIZIO} mosse in più.` });
      return H.ok(eventi);
    }
    if (mossa.m) {
      if (!restano) return H.ko('enigma_fermo');
      const dopo = JSON.parse(JSON.stringify(w.e)), r = E5.muovi(dopo, mossa.m);
      if (!r.ok) return H.ko('enigma_mossa');
      if (r.costo > restano) return H.ko('enigma_fermo');
      w.e = dopo;
      mio.n -= r.costo;
      if (!dopo.fatto) return H.ok(eventi);
      w.finito = true;
      H.emetti(s, eventi, { tipo: 'trovato', id: c.id, parola: 'risolto', testo: d.vinto });
      for (let k = 0; k < (d.premio.indizi || 0); k++) prendiIndizio(s, c, eventi, H);
      if (d.premio.allarme) e.allarme = Math.max(0, e.allarme + d.premio.allarme);
      if (d.premio.apre) { const p = e.porte.find((q) => q.id === d.porta); if (p && !p.aperta) spalanca(s, p, eventi, rng, H, Boolean(p.origliata)); }
      return H.ok(eventi);
    }
    if (restano) return H.ok(eventi);
    if (!s.turno.azione) return H.ko('nessuna_azione');
    s.turno.azione = false;
    s.turno.attacchiRimasti = 0;
    if (!w.e) w.e = E5.crea(w.tipo, w.seme, w.liv);
    w.mani[c.id] = { giro: s.round, n: E5.passi(c, o.ab) };
    H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'al lavoro', testo: `${c.nome} si mette al lavoro: ${minuscola(d.nome)}.` });
    return H.ok(eventi);
  }
  /* tutto quello che serve allo schermo di chi ci lavora (js/enigmi.js); resta leggibile anche a lavoro finito */
  function enigmaDi(s, c, id) {
    const w = s.esplora && (s.esplora.enigmi || {})[id], d = w && luogo(s).enigmi.find((q) => q.id === id);
    if (!w || !w.e || !d || !c) return null;
    const mio = w.mani[c.id], vivo = !w.finito && Boolean(mio) && mio.giro === s.round;
    return { id, e: w.e, luogo: d.nome, passi: passiDi(s, c, id), passiMax: E5.passi(c, d.ab), indizi: s.esplora.indizi, puoIndizio: vivo && s.esplora.indizi > 0 && !BA.scuro(s, c), puoGesto: !w.finito && Boolean(s.turno && s.turno.azione), premio: d.dice, vinto: d.vinto };
  }

  /* ---- Il luogo reagisce, a fine giro ---- */
  // in tre o più si cerca in più stanze insieme: il luogo reagisce prima
  /* in tanti gli arrivi sono più fitti, ma la fine no: otto persone ci mettono di più a passare dalle porte */
  /* caduto il capo del luogo, il tempo non può più far perdere: resta solo da finire */
  const capoCaduto = (s) => !s.esplora.agguato.length && Object.values(s.creature).some((m) => m.capo5) && !lista(s).some((m) => m.capo5 && m.stato === 'attivo');
  const prossimo = (s) => { const v = (luogo(s).eventi || [])[s.esplora.evento]; return v && !(v.fa === 'perso' && capoCaduto(s)) ? { ...v, a: Math.round(v.a * (v.fa === 'perso' ? Math.min(1.35, Math.max(1, s.esplora.ritmo || 1)) : s.esplora.ritmo || 1)) } : null; };
  function arrivo(s, eventi, rng, H, da) {
    const e = s.esplora, b = da || luogo(s).botola, k = s.mappa.stanze[b.y][b.x], n = INSIEME(eroi(s).length);
    // se il corridoio è ancora chiuso, chi sale apre la porta da solo
    if (!e.scoperte.includes(k)) { const p = e.porte.find((q) => !q.aperta && q.tra.includes(k) && visibilePorta(s, q)); if (p) spalanca(s, p, eventi, rng, H); }
    for (let i = 0; i < n && e.arrivi.length; i++) {
      const c = e.arrivi.shift(), q = vicinaLibera(s, b, k);
      if (!q) { e.arrivi.unshift(c); return; }
      c.x = q.x; c.y = q.y;
      entra(s, c, rng);
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'sale', testo: `${c.nome} ${b.esce || 'esce dalla botola'}.` });
    }
  }
  const solo = (s, c, entro = VICINI) => !eroi(s).some((o) => o !== c && G.distanza(o, c) <= entro);
  /* le lampade si spengono: chi è solo si spaventa, e la sua stanza resta al buio finché qualcuno non fa luce */
  function buio(s, eventi, rng, H) {
    const tutti = eroi(s);
    for (const c of tutti.filter((o) => solo(s, o))) {
      const k = stanzaDi(s, c);
      if (/[a-z]/.test(k || '') && !s.esplora.buie.includes(k)) s.esplora.buie.push(k);
      FE.orrore(s, c, tutti.length > 1 ? 2 : 1, 'il buio', eventi, rng, H);
    }
  }
  /* i segnali piccoli: annunciati un giro prima, così ci si può spostare */
  function annuncia(s, rng) {
    const e = s.esplora, n = eroi(s).length, tutti = (luogo(s).segnali || []).filter((x) => (!x.stanza || e.scoperte.includes(x.stanza)) && n >= (x.da || 1) && (x.fa !== 'chiude' || e.porte.some((p) => p.aperta && !p.rotta)));
    const ultimo = e.usciti.at(-1), nuovi = tutti.filter((x) => !e.usciti.includes(x.id)), altri = tutti.filter((x) => x.id !== ultimo), l = nuovi.length ? nuovi : altri.length ? altri : tutti; // mai due volte di fila lo stesso
    if (!nuovi.length) e.usciti = e.usciti.slice(-1);
    const x = l[Math.floor(rng() * l.length)];
    e.annuncio = x ? x.id : null;
    if (x) e.usciti.push(x.id);
  }
  const annunciato = (s) => (luogo(s).segnali || []).find((x) => x.id === s.esplora.annuncio) || null;
  function succede(s, x, eventi, rng, H) {
    const e = s.esplora, li = eroi(s).filter((c) => stanzaDi(s, c) === x.stanza);
    H.emetti(s, eventi, { tipo: 'luogo', fa: x.fa, piccolo: true, testo: x.testo });
    e.detto = { giro: s.round, testo: x.testo };
    if (x.fa === 'ganci') for (const c of li) {
      const t = CO.tiroSalvezza(c, 'DES', x.cd, { rng });
      if (t.ok) H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'si abbassa', testo: `${c.nome} si butta a terra in tempo (${t.tot} contro ${x.cd}).` });
      else H.ferisci(s, c, R5.tiraDadi(x.danno, { rng }).tot, 'perforante', eventi, rng, `Un gancio prende ${c.nome} (${t.tot} contro ${x.cd})`);
    }
    else if (x.fa === 'paura') for (const c of li) FE.orrore(s, c, x.peso, x.cosa, eventi, rng, H);
    else if (x.fa === 'riga') for (const c of li) { prendiIndizio(s, c, eventi, H); FE.orrore(s, c, x.peso, x.cosa, eventi, rng, H); }
    else if (x.fa === 'voce') { for (const c of eroi(s).filter((o) => solo(s, o))) FE.orrore(s, c, x.peso, x.cosa, eventi, rng, H); }
    else if (x.fa === 'fuoco') BA.cade(s, x.stanza, rng);
    else if (x.fa === 'chiude') {
      const l = e.porte.filter((p) => p.aperta && !p.rotta && !lista(s).some((o) => o.stato !== 'morto' && o.x === p.x && o.y === p.y)), p = l[Math.floor(rng() * l.length)];
      if (p) { p.aperta = false; s.mappa.celle[p.y][p.x] = 1; }
    }
  }
  function fineGiro(s, eventi, rng, H) {
    if (!attivoQui(s)) return;
    arrivati(s, eventi, H);
    if (s.finito || calmo(s)) return;
    veglia(s, eventi, H);
    officiano(s, eventi, rng, H);
    tengono(s, eventi, H);
    if (s.finito || calmo(s)) return;
    const e = s.esplora, vivi = eroi(s);
    RO.cadono(s, eventi, H);
    for (const c of vivi) { c.mancata = null; if (!solo(s, c, 1)) FE.conta(c, 'vicino'); if (vivi.length > 1 && solo(s, c)) FE.conta(c, 'solo'); }
    suona(s, eventi, rng, H);
    sale(s, eventi, rng, H);
    guarda(s, eventi, rng, H);
    if (s.finito) return;
    spingono(s, eventi, rng, H);
    for (const c of lista(s)) delete c.colto;
    spaventa(s, eventi, rng, H);
    for (const c of eroi(s)) FE.sanguina(s, c, eventi, H);
    BA.divampa(s, eventi, rng, H);
    if (!tace(s, s.round - 1)) e.allarme += 1; // qui il giro è già cambiato: si guarda quello appena finito
    const x = annunciato(s), v = prossimo(s);
    e.annuncio = null;
    if (v && e.allarme >= v.a) {
      e.evento += 1;
      e.detto = { giro: s.round, testo: v.testo };
      H.emetti(s, eventi, { tipo: 'luogo', fa: v.fa, testo: v.testo });
      if (v.fa === 'arrivo') arrivo(s, eventi, rng, H, v.da);
      else if (v.fa === 'buio') buio(s, eventi, rng, H);
      else if (v.fa === 'assalto') for (const p of e.porte) if (!p.aperta) spalanca(s, p, eventi, rng, H);
      if (v.fa === 'perso') H.perdi(s, eventi, v.testo);
    } else if (x) succede(s, x, eventi, rng, H);
    for (const c of lista(s)) { delete c.fissa; if (c.lato !== 'pg' && c.stato === 'attivo') sceglieVoglia(s, c, rng); }
    if (pausa(s)) { const q = pausa(s); e.detto = { giro: s.round, testo: q.inizia }; H.emetti(s, eventi, { tipo: 'luogo', fa: 'pausa', testo: q.inizia }); }
    if (marea(s)) { e.detto = { giro: s.round, testo: luogo(s).marea.inizia }; H.emetti(s, eventi, { tipo: 'luogo', fa: 'marea', testo: luogo(s).marea.inizia }); }
    if (sguardo(s)) { e.detto = { giro: s.round, testo: sguardo(s).inizia }; H.emetti(s, eventi, { tipo: 'luogo', fa: 'sguardo', testo: sguardo(s).inizia }); }
    if (corno(s)) { e.detto = { giro: s.round, testo: corno(s).inizia }; H.emetti(s, eventi, { tipo: 'luogo', fa: 'corno', testo: corno(s).inizia }); }
    else if (!incombe(s)) annuncia(s, rng); // un annuncio solo per volta: quando sta per succedere una cosa grossa il resto tace
  }
  /* ---- Chi cerca: ogni mostro ha una voglia dichiarata, valida fino alla prossima fase. Il bersaglio si ricalcola a ogni passo degli eroi ---- */
  const VOTI = {
    vicino: (s, m, c) => -G.distanza(m, c), ferito: (s, m, c) => 1 - c.hp / c.hpMax, eco: (s, m, c) => (Number.isFinite(c.san) ? -c.san : -999), luce: (s, m, c) => (c.lume || c.torcia ? 1 : 0),
    solo: (s, m, c) => Math.min(99, ...eroi(s).filter((o) => o !== c).map((o) => G.distanza(o, c))), carico: (s, m, c) => RO.inMano(s, c).length };
  function sceglieVoglia(s, m, rng) {
    const l = (luogo(s).voglie || []).filter((v) => (v.id === 'caro' ? daProteggere(s) : v.id === 'vicino' || eroi(s).length > 1)), tot = l.reduce((t, v) => t + v.peso, 0);
    let r = rng() * tot;
    m.voglia = (l.find((v) => (r -= v.peso) < 0) || { id: null }).id;
  }
  /* { id: chi cerca adesso, n: la voglia a parole }; a parità il più vicino. null se non c'è nessuno */
  function cercato(s, m) {
    const v = attivoQui(s) && m.lato !== 'pg' && (luogo(s).voglie || []).find((q) => q.id === m.voglia), chi = v ? eroi(s).filter((c) => !CO.ha(c, 'invisibile')) : [];
    if (v && v.id === 'caro') { const p = daProteggere(s); return p && p.stato === 'attivo' ? { id: p.id, nome: p.nome, n: v.n, voglia: v.id } : null; }
    if (!chi.length) return null;
    const voto = VOTI[v.id], c = chi.sort((a, b) => voto(s, m, b) - voto(s, m, a) || G.distanza(m, a) - G.distanza(m, b) || (a.id < b.id ? -1 : 1))[0];
    return { id: c.id, nome: c.nome, n: v.n, voglia: v.id };
  }
  const voglie = (s) => lista(s).filter((m) => m.lato !== 'pg' && m.stato === 'attivo' && !m.colto && !m.officia).map((m) => (inPosa(s, m) ? { m: m.id, id: m.id, chi: m.nome, posa: posa(s, m).ora } : { m: m.id, chi: m.nome, ...(cercato(s, m) || {}) })).filter((x) => x.id);

  /* il mostro che in questa fase non attacca: si è già mosso (ia-mostri5e.js), qui succede il resto */
  /* «pausa»: ogni tanti giri il luogo trattiene il respiro. Se nessun eroe fa rumore, i mostri non feriti restano fermi e l'allarme non sale */
  const pausa = (s, giro = s.round) => { const q = attivoQui(s) && !calmo(s) && luogo(s).pausa; return q && giro % q.ogni === 0 ? q : null; };
  const tace = (s, giro = s.round) => Boolean(pausa(s, giro)) && s.esplora.desti !== giro;
  function rompe(s, c, eventi, H) { // un colpo o una magia di un eroe (combat5e.js)
    if (!c || c.lato !== 'pg' || !tace(s)) return;
    s.esplora.desti = s.round;
    H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'vi sentono', testo: pausa(s).rotta.replace('{eroe}', c.nome) });
  }
  /* «corno»: ogni tanti giri, a fine giro, il luogo chiama. Chi è solo e non è accanto a una lampada accesa gli va incontro: niente danno, solo passi.
     Lo si sa dall'inizio del giro. In uno solo contano le lampade, o la lanterna che si porta in mano */
  const corno = (s, giro = s.round) => { const q = attivoQui(s) && !calmo(s) && luogo(s).corno; return q && giro % q.ogni === 0 ? q : null; };
  const alLume = (s, c) => Boolean(c.lume || c.torcia) || (luogo(s).arredi || []).some((q) => q.forma === 'lampione' && G.distanza(q, c) <= 1 && s.mappa.stanze[q.y][q.x] === stanzaDi(s, c) && !s.esplora.buie.includes(stanzaDi(s, c)));
  const chiamati = (s, giro) => { const q = corno(s, giro); return q ? eroi(s).filter((c) => !CO.incapacitato(c) && !CO.ha(c, 'trattenuto') && solo(s, c, q.vicini) && !alLume(s, c)) : []; };
  function suona(s, eventi, rng, H) {
    const giro = s.round - 1, q = corno(s, giro), b = q && (lista(s).find((m) => m.lato !== 'pg' && m.capo5 && m.stato === 'attivo') || luogo(s).botola), vanno = chiamati(s, giro);
    if (!q) return;
    H.emetti(s, eventi, { tipo: 'luogo', fa: 'corno', testo: vanno.length ? q.suona : q.tutti });
    const strada = G.raggiungibili(s.mappa, [], { id: '', x: b.x, y: b.y }, 99), quanto = (z) => { const v = strada.get(G.chiave(z.x, z.y)); return v ? v.costo : 99 + G.distanza(z, b); };
    for (const c of vanno) {
      const r = G.raggiungibili(s.mappa, lista(s), c, q.passi), celle = [...r.keys()].map((k) => { const [x, y] = k.split(',').map(Number); return { x, y }; }).sort((x, y) => quanto(x) - quanto(y) || r.get(G.chiave(x.x, x.y)).costo - r.get(G.chiave(y.x, y.y)).costo), z = celle[0];
      if (!z || quanto(z) >= quanto(c)) continue;
      const da = [c.x, c.y], via = G.percorso(r, z).map((o) => [o.x, o.y]);
      c.x = z.x; c.y = z.y;
      H.emetti(s, eventi, { tipo: 'muovi', id: c.id, x: c.x, y: c.y, da, via, testo: q.va.replace('{eroe}', c.nome) });
      BA.calpesta(s, c, via, eventi, rng, H);
    }
  }
  /* «sguardo»: ogni tanti giri il luogo guarda. Chi in quel giro fa un passo di sua volontà è visto: perde Eco, e l'allarme sale di uno in tutto.
     Chi resta dov'è (e può colpire, cercare, aprire) riprende un po' di Eco. Essere spinti o tirati non conta */
  const sguardo = (s, giro = s.round) => { const q = attivoQui(s) && !calmo(s) && luogo(s).sguardo; return q && giro % q.ogni === 0 ? q : null; };
  function siMuove(s, c, eventi, H) { // un passo di un eroe (combat5e.js)
    if (!c || c.lato !== 'pg' || !sguardo(s) || c.visto === s.round) return;
    c.visto = s.round;
    H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'visto', testo: sguardo(s).visto.replace('{eroe}', c.nome) });
  }
  function guarda(s, eventi, rng, H) {
    const giro = s.round - 1, q = sguardo(s, giro);
    if (!q) return;
    const mossi = eroi(s).filter((c) => c.visto === giro), fermi = eroi(s).filter((c) => c.visto !== giro && !CO.incapacitato(c));
    H.emetti(s, eventi, { tipo: 'luogo', fa: 'sguardo', testo: mossi.length ? q.trova : q.passa });
    for (const c of fermi) if (Number.isFinite(c.san)) c.san = Math.min(c.sanMax || c.san, c.san + q.riposo);
    if (mossi.length) s.esplora.allarme += 1;
    for (const c of mossi) if (Number.isFinite(c.san)) { H.emetti(s, eventi, { tipo: 'orrore', id: c.id, persa: q.san, parola: `−${q.san} Eco`, testo: q.paga.replace('{eroe}', c.nome) }); FE.perdi(s, c, q.san, eventi, rng, H); }
  }
  /* «marea»: ogni tanti giri l'acqua prende la stanza dopo, nell'ordine scritto nel luogo. Dove c'è l'acqua si cammina a metà e a fine giro il freddo toglie Vita;
     chi suona la campana la fa scendere di una stanza, una volta per giro, e si fa sentire. Dove si è in quiete non sale */
  const marea = (s, giro = s.round) => { const q = attivoQui(s) && !calmo(s) && luogo(s).marea; return q && giro % q.ogni === 0 && (s.esplora.acqua || 0) < q.stanze.length ? q.stanze[s.esplora.acqua || 0] : null; };
  const sommerse = (s) => (luogo(s).marea ? luogo(s).marea.stanze.slice(0, s.esplora.acqua || 0) : []);
  function bagna(s) {
    const e = s.esplora, vecchie = new Set(e.bagnate || []), ora = sommerse(s), k = [];
    s.mappa.stanze.forEach((r, y) => [...r].forEach((q, x) => { if (ora.includes(q) && !(s.mappa.difficile || []).some((z) => z === G.chiave(x, y) && !vecchie.has(z))) k.push(G.chiave(x, y)); }));
    s.mappa.difficile = [...(s.mappa.difficile || [])].filter((z) => !vecchie.has(z)).concat(k); e.bagnate = k;
  }
  function sale(s, eventi, rng, H) {
    const e = s.esplora, q = luogo(s).marea, k = q && marea(s, s.round - 1);
    if (!q) return;
    if (k) {
      e.acqua = (e.acqua || 0) + 1; bagna(s);
      if (e.scoperte.includes(k)) H.emetti(s, eventi, { tipo: 'luogo', fa: 'marea', testo: q.sale.replace('{dove}', minuscola(luogo(s).stanze[k].nome)) });
      e.fuochi = e.fuochi.filter((f) => s.mappa.stanze[f.y][f.x] !== k);
    }
    for (const c of eroi(s)) if (sommerse(s).includes(stanzaDi(s, c))) H.ferisci(s, c, q.danno, 'freddo', eventi, rng, q.gelo.replace('{eroe}', c.nome));
  }
  function umore(s, m, rng) {
    if (!attivoQui(s) || m.lato === 'pg') return 'attacca';
    if (tace(s) && !(Number.isFinite(m.hpPrima) && m.hp < m.hpPrima)) return (m.umore = 'dorme');
    return BA.umore(s, m, luogo(s).umori, rng);
  }
  const portaDi = (s, m) => s.esplora.porte.filter((p) => !p.aperta && p.tra.includes(stanzaDi(s, m))).sort((a, b) => Boolean(b.sbarrata) - Boolean(a.sbarrata) || G.distanza(a, m) - G.distanza(b, m))[0] || null;
  function faUmore(s, m, eventi, rng, H) {
    const u = attivoQui(s) && m.lato !== 'pg' && (m.umore === 'dorme' ? pausa(s) : (luogo(s).umori || []).find((q) => q.id === m.umore)), e = s.esplora;
    if (!u) return H.ko('mossa_sconosciuta');
    s.turno.azione = false;
    s.turno.attacchiRimasti = 0;
    H.emetti(s, eventi, { tipo: 'tratto', id: m.id, parola: u.parola, testo: u.testo.replace('{m}', m.nome) });
    if (u.id === 'avvicina' || u.id === 'fissa') { m.fissa = s.round; for (const c of eroi(s)) if (c.retti) c.retti = c.retti.filter((k) => k !== m.id); }
    else if (u.id === 'sfonda') { const p = portaDi(s, m); if (p && accanto(m, [p])) { if (p.sbarrata) p.rotta = true; spalanca(s, p, eventi, rng, H); } }
    else if (u.id === 'spegne') e.buie.push(stanzaDi(s, m));
    else if (u.id === 'chiama') { e.allarme += 1; }
    else if (u.id === 'beve') m.hp = Math.min(m.hpMax, m.hp + Math.ceil(m.hpMax / 4));
    return H.ok(eventi);
  }
  const calpesta = (s, c, via, eventi, rng, H) => { if (attivoQui(s)) BA.calpesta(s, c, via, eventi, rng, H); };
  /* uccidere i mostri non basta mai: il luogo si vince solo con la meta */
  const ancora = (s) => attivoQui(s);

  /* ---- Parole e mappa ---- */
  function testo(s) {
    const q = passo(s);
    if (q && q.piatti) { const n = sui(s, q); return `${q.testo}: ${q.piatti.map((z, i) => `${n[i]} ${z.nome}`).join(', ')} (almeno ${quota(s)} in tutto${scarto(s, q) > 1 ? `, con ${scarto(s, q)} di differenza al massimo` : ''}${s.esplora.mancano > 1 ? `, per ${s.esplora.mancano} giri` : ', a fine giro'})`; }
    if (q && q.tipo === 'ferma') return `${q.testo}: ${s.esplora.rotti ? `${s.esplora.rotti} di ${servono(s)}, ` : ''}${quantiGiri(s.esplora.mancano)}`;
    if (q && q.tipo === 'lavora') return `${q.testo}: ${s.esplora.rotti || 0} di ${servono(s)}`;
    if (q && q.tipo === 'arriva') return `${q.testo}: ${dentro(s, q)} di ${quota(s)}${chiPorta(s, q) && eroi(s).length > 1 ? `, e ${q.conChi || 'ce l\'ha'} ${chiPorta(s, q).nome}` : ''}`;
    if (q && q.tipo === 'proteggi') { const c = caro(s); return c && c.stato !== 'attivo' ? `${c.nome} è a terra: rialzatela, ${quantiGiri(s.esplora.giu)}` : `${q.testo}: ${quantiGiri(s.esplora.mancano)}`; }
    if (q && q.tipo === 'scelta') { // chi è di turno ci è già accanto: non gli si dice di andarci
      const c = s.creature[(s.ordine || [])[s.idx]], o = c && c.lato === 'pg' && cose(s).find((x) => x.id === q.id);
      if (o && accanto(c, o.celle)) return q.testo.replace(/: andate\S* accanto.*$/, ': scegliete che cosa fare');
    }
    if (q && q.testo) return q.testo;
    if (!q) return luogo(s).vinto;
    if (!s.esplora.capito) return luogo(s).mistero;
    const e = s.esplora, P = luogo(s).pezzo, nome = minuscola(luogo(s).meta.nome);
    if (e.messi) return P.tutte ? `Riempite ${nome}: ${e.messi} di ${e.serve} ${P.tutti}` : `Chiudete ${nome}: ${e.messi} di ${e.serve} ${P.tutti}`;
    return e.trovati >= e.serve ? P.avete : `Trovate ${P.tutte ? 'le' : 'i'} ${P.tutti}: ${e.trovati} di ${e.serve}`;
  }
  function allarme(s) {
    if (calmo(s)) return 'Qui nessuno vi cerca';
    const e = s.esplora, v = prossimo(s);
    if (tace(s)) return `${pausa(s).ora} · Allarme ${e.allarme}`;
    if (pausa(s, s.round + 1)) return `Allarme ${e.allarme}: ${pausa(s, s.round + 1).prima}`;
    if (sguardo(s)) return `${sguardo(s).ora} · Allarme ${e.allarme}`;
    if (sguardo(s, s.round + 1)) return `${sguardo(s, s.round + 1).prima} · Allarme ${e.allarme}`;
    if (marea(s)) { const k = marea(s); return `A fine giro l'acqua ${e.scoperte.includes(k) ? `entra: ${minuscola(luogo(s).stanze[k].nome)}` : 'prende un\'altra stanza'} · Allarme ${e.allarme}`; }
    if (corno(s)) { const l = chiamati(s), q = corno(s); return `${q.ora}: ${l.length ? `${l.length > 2 ? `in ${l.length}` : l.map((c) => c.nome).join(' e ')} ${l.length > 1 ? 'sono soli e risponderanno' : 'è solo e risponderà'}` : q.nessuno} · Allarme ${e.allarme}`; }
    if (!v) return capoCaduto(s) ? 'Il peggio è caduto: nessuno vi mette più fretta' : `Allarme ${e.allarme}`;
    const x = annunciato(s);
    if (x) return `Allarme ${e.allarme}. A fine giro: ${x.prima}`;
    const tra = v.a - e.allarme;
    return `Allarme ${e.allarme}: ${v.prima} ${tra <= 1 ? 'a fine giro' : `tra ${tra} giri`}`;
  }
  const incombe = (s) => { const v = prossimo(s); return Boolean(v && v.a - s.esplora.allarme <= 1); };
  /* una partita salvata prima che ci fossero indizi e paura: si completa da sola, con l'obiettivo già noto */
  function completa(e) {
    const base = { ritmo: 1, acqua: 0, indizi: 0, capito: true, parlato: {}, coperte: [], buie: [], tolte: [], fuochi: [], gonfi: [], annuncio: null, usciti: [], enigmi: {}, roba: [], varco: false, passo: 0, frutti: { xp: 0, lumite: 0, segni: [] }, esiti: {}, agguato: [], mancano: 0, giu: 0, noti: [], libero: {}, liberi: [] };
    for (const k in base) if (e[k] === undefined) e[k] = base[k];
    return e;
  }
  /* qualcuno ha indicato un posto dove non siete ancora entrati: si accende la prima porta della strada, non la stanza */
  function versoSegnato(s) {
    const e = s.esplora, w = passo(s), chiesto = w && w.guida && (w.tipo === 'arriva' ? w.celle[0] : w.tipo === 'lavora' ? luogo(s).rito : (luogo(s).scelte || []).find((q) => q.id === w.id)), là = chiesto && s.mappa.stanze[chiesto.y][chiesto.x];
    const p = e.punti.find((q) => q.segnato && !q.fatto && !e.scoperte.includes(q.stanza)) || (là && !e.scoperte.includes(là) ? { stanza: là } : null);
    if (!p) return null;
    const coda = e.scoperte.map((k) => ({ k, da: null })), visti = new Set(e.scoperte);
    while (coda.length) {
      const { k, da } = coda.shift();
      if (k === p.stanza) return da;
      for (const d of e.porte) if (d.tra.includes(k) && !serratura(s, d)) for (const z of d.tra) if (!visti.has(z)) { visti.add(z); coda.push({ k: z, da: da || d.id }); }
    }
    return null;
  }
  /* le persone con un corpo vero: chi le disegna le mette in campo come figure (js/ui.js) */
  /* «segue»: chi si porta via sta un passo dietro a chi lo guida */
  function dietroA(s, q) {
    const w = passo(s), c = w && w.porta && w.segue === q.id && (chiPorta(s, w) || eroi(s)[0]);
    if (!c) return null;
    const piene = new Set(lista(s).filter((o) => o.stato !== 'morto').map((o) => G.chiave(o.x, o.y)));
    for (const [dx, dy] of [[-1, 0], [0, 1], [1, 0], [0, -1], [-1, 1], [1, 1], [-1, -1], [1, -1]]) { const x = c.x + dx, y = c.y + dy; if (G.libera(s.mappa, x, y) && scoperta(s, x, y) && !piene.has(G.chiave(x, y))) return { x, y }; }
    return null;
  }
  const gente = (s) => persone(s).map((q) => ({ ...q, ...(dietroA(s, q) || {}) }));
  const persone = (s) => (luogo(s).scelte || []).concat(luogo(s).persone || []).filter((q) => q.aspetto && s.esplora.scoperte.includes(s.mappa.stanze[q.y][q.x]) && !(q.sparisce && (s.esplora.scelti || {})[q.id]) && (!q.compare || (q.da || 0) <= (s.esplora.passo || 0)) && !(q.fino < (s.esplora.passo || 0))).map((q) => ({ id: q.id, nome: q.chiama || q.nome, x: q.x, y: q.y, aspetto: q.aspetto, senzaOmbra: Boolean(q.senzaOmbra) }));
  function vista(s) {
    if (!s.esplora) return null;
    const e = completa(s.esplora), L = luogo(s), v = calmo(s) ? null : prossimo(s), b = (v && v.da) || L.botola;
    return { nome: L.nome, calmo: calmo(s), gente: gente(s), scoperte: e.scoperte.slice(), allarme: e.allarme, soglia: v ? v.a : null, prima: v ? v.prima : '', incombe: incombe(s), detto: e.detto || null, avvisi: (e.avvisi || []).slice(), indizi: e.indizi, voglie: voglie(s), buie: e.buie.slice(), sommerse: sommerse(s).concat(L.velo || []), chiara: Boolean(L.velo), tolte: e.tolte.slice(), fuochi: e.fuochi.map((f) => ({ x: f.x, y: f.y })), gonfi: e.gonfi.filter((f) => scoperta(s, f.x, f.y)), annuncio: (annunciato(s) || {}).prima || '', paure: paure(s).map((p) => ({ id: p.id, x: p.x, y: p.y })), coperte: e.coperte.slice(),
      porte: e.porte.map((p) => ({ id: p.id, x: p.x, y: p.y, coricata: p.coricata, aperta: p.aperta, sbarrata: Boolean(p.sbarrata), segnata: versoSegnato(s) === p.id, vista: visibilePorta(s, p), serrata: Boolean(serratura(s, p)) })),
      cose: cose(s).map((o) => ({ id: o.id, tipo: o.volto ? 'persona' : o.tipo, corpo: Boolean(o.volto), celle: o.celle, segnato: Boolean(o.segnato || (o.tipo === 'meta' && o.pronta)) })),
      botola: b && scoperta(s, b.x, b.y) ? { x: b.x, y: b.y, acceso: Boolean(v && incombe(s) && v.fa === 'arrivo') } : null };
  }
  /* cosa conviene fare a chi gioca da solo (eroe staccato, simulazioni): mete ordinate per gruppo */
  function mete(s) {
    if (!attivoQui(s)) return [];
    const e = s.esplora, tutte = cose(s), porte = e.porte.filter((p) => !p.aperta && !serratura(s, p) && visibilePorta(s, p) && oltre(s, p)).map((p) => ({ id: p.id, tipo: 'porta', celle: [p] }));
    const richiuse = e.porte.filter((p) => !p.aperta && !p.sbarrata && !serratura(s, p) && !oltre(s, p)).map((p) => ({ id: p.id, tipo: 'porta', celle: [p] })); // il luogo richiude le porte: si riaprono solo se non c'è altra strada
    const meta = tutte.filter((o) => o.tipo === 'meta' && o.pronta), pieni = e.trovati >= e.serve;
    const w = passo(s), arr = arrivo5(s);
    if (w && w.piatti && arr.length && !pari(s, w)) { const [a, b] = sui(s, w); return [[{ id: 'arrivo', tipo: 'arrivo', celle: w.piatti[a > b ? 1 : 0].celle }], richiuse]; }
    if (w && w.tipo === 'arriva') return arr.length ? [[{ id: 'arrivo', tipo: 'arrivo', celle: arr }], richiuse] : [porte, richiuse];
    if (w && w.tipo === 'scelta') { const l = tutte.filter((o) => o.id === w.id); return l.length ? [l, porte, richiuse] : [porte, richiuse]; }
    if (meta.length) return [meta, porte, richiuse];
    if (w && (w.tipo === 'ferma' || w.tipo === 'lavora')) return [porte, richiuse];
    if (pieni) return [porte, richiuse];
    return [tutte.filter((o) => (o.tipo === 'persona' && !(e.parlato[o.id] || []).length) || o.tipo === 'scelta' || o.segnato), tutte.filter((o) => o.tipo === 'punto' && !e.punti.some((p) => p.segnato && !p.fatto)).concat(porte), porte, tutte.filter((o) => o.tipo === 'punto'), richiuse];
  }

  const luogoDi = (id) => LUOGHI()[id];
  /* quello che la storia sa già vale anche qui dentro. Torna le righe da scrivere nella cronaca */
  function ricorda(s, segniStoria) {
    const out = [];
    s.esplora.noti = [...new Set((luogo(s).scelte || []).flatMap((o) => o.vie.map((v) => v.se)).filter((x) => x && segniStoria[x]))];
    for (const q of luogo(s).sapute || []) if (segniStoria[q.segno]) { s.esplora.indizi += q.indizi || 0; if (q.varco) s.esplora.varco = true; if (q.allarme) s.esplora.allarme += q.allarme; if (q.lavoro) s.esplora.rotti = (s.esplora.rotti || 0) + q.lavoro; if (q.debole) for (const m of s.esplora.agguato) m.hp = m.hpMax = Math.max(1, Math.round(m.hpMax * q.debole)); if (q.accorcia) s.esplora.mancano = Math.max(1, s.esplora.mancano - q.accorcia); out.push(q.testo); }
    return out;
  }
  const avvisa = (s, tipo, titolo, testo) => { const l = s.esplora.avvisi || []; s.esplora.avvisi = [...l, { n: l.length ? l.at(-1).n + 1 : 1, tipo, titolo, testo }].slice(-4); };
  const SQ_ESPLORA5E = { sguardo, siMuove, marea, sommerse, bagna, corno, chiamati, pausa, tace, rompe, migliore, proponi, contesto, caduto, accorcia, daProteggere, avvisa, incasso, luogoDi, ricorda, passo, calmo, arrivati, arrivo: arrivo5, viaPer, cercato, voglie, posa, gratuito, provaOrrore, enigma, enigmaDi, serratura, umore, faUmore, portaDi, calpesta, versoSegnato, PRONTI, ARRIVI, FORZA, COLPO, GESTI, pauraIn, puo, elude, daEludere, spazio, parla, indizio, salvabile, spavento, gesti, gesto, quanti, mappaDi, porteDi, stato, posto, tana, scoperta, segni, apri, esamina, cose, probabile, dietro, fineGiro, ancora, testo, allarme, vista, mete, visibilePorta, accanto };
  if (isNode) module.exports = SQ_ESPLORA5E;
  else root.SQ_ESPLORA5E = SQ_ESPLORA5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
