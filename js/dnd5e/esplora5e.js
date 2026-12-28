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
  const SA = () => (isNode ? require('./sanita5e.js') : root.SQ_SANITA5E);
  const LUOGHI = () => (isNode ? require('../content/esplora_v2.js') : root.SQ_ESPLORA_V2).LUOGHI;

  const PRONTI = 100;      // iniziativa in più agli eroi: agiscono sempre prima, tutti insieme
  const MENO_CD = 5;       // dopo una ricerca andata male si sa dove guardare
  const RUMORE_FRETTA = 2, RUMORE_ERRORE = 1;
  const INSIEME = (n) => (n >= 6 ? 3 : n >= 3 ? 2 : 1); // quanti salgono dalla botola ogni volta
  const ARRIVI = (n) => 2 * INSIEME(n);                 // e in tutto lo scontro
  // vita e danno in più dei nemici in un luogo a stanze, per numero di eroi (tarato con le simulazioni)
  const PESO = [null, { vita: 1, danno: 1 }, { vita: 1.3, danno: 1.2 }, { vita: 1.4, danno: 1.3 }, { vita: 1.5, danno: 1.4 }, { vita: 1.5, danno: 1.4 }];
  const FORZA = (n) => PESO[Math.min(PESO.length - 1, Math.max(1, n))];
  const VICINI = 3;        // entro quante caselle un compagno basta a non essere soli
  const CD_BUIO = 12;
  /* il «gesto»: la seconda azione di ogni eroe. Paga queste mosse prima dell'azione vera, e non può mai essere un attacco */
  const GESTI = new Set(['esamina', 'origlia', 'sbarra', 'assisti', 'respira', 'scatto']);
  const TENUTA = 2;        // giri che regge una porta sbarrata, se qualcuno spinge
  const RESPIRO = 3;       // Sanità ripresa riprendendo fiato, una volta a testa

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
    return { id: `luogo-${id}`, strato, cols, rows, celle, stanze, muri: [], luci: [], difficile: [], oggetti: [], spawnPg: posti, spawnMostri: [], partenza: 'stanza', bioma: 'luogo' };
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
  /* quanti pezzi servono: di più in tanti, perché si cerca in più stanze insieme */
  const pezzi = (n) => (n >= 5 ? 4 : n >= 2 ? 3 : 2);
  const pesca = (l, rng) => l.splice(Math.floor(rng() * l.length), 1)[0];
  function stato(id, mappa, n, rng) {
    const L = LUOGHI()[id], sacco = L.punti.map((p) => p.id), con = [];
    while (con.length < pezzi(n)) {
      // mai due nella stessa stanza finché ce n'è un'altra: il gruppo deve poter scegliere come dividersi
      const p = pesca(sacco, rng), st = (q) => { const z = L.punti.find((y) => y.id === q); return mappa.stanze[z.y][z.x]; };
      if (con.some((q) => st(q) === st(p)) && sacco.some((q) => !con.some((z) => st(z) === st(q)))) { sacco.unshift(p); continue; }
      con.push(p);
    }
    return { luogo: id, scoperte: [L.partenza], porte: porteDi(mappa), serve: pezzi(n), trovati: 0, messi: 0, allarme: 0, ritmo: n >= 3 ? 0.8 : 1, evento: 0, nascosti: {}, arrivi: [],
      punti: L.punti.map((p) => ({ id: p.id, x: p.x, y: p.y, celle: celleDi(p), stanza: mappa.stanze[p.y][p.x], pieno: con.includes(p.id), fatto: false, meno: 0 })) };
  }
  /* dove aspetta un nemico: lontano dalle porte della sua stanza, mai sopra un altro */
  function posto(s, mappa, stanza, rng) {
    const e = s.esplora || s, usati = new Set([].concat(...Object.values(e.nascosti)).map((c) => G.chiave(c.x, c.y)));
    const porte = e.porte.filter((p) => p.tra.includes(stanza)), celle = [];
    mappa.stanze.forEach((r, y) => r.forEach((k, x) => { if (k === stanza && G.libera(mappa, x, y) && !usati.has(G.chiave(x, y))) celle.push({ x, y, d: Math.min(9, ...porte.map((p) => G.distanza(p, { x, y }))) }); }));
    const lontane = celle.filter((c) => c.d >= 3), tra = lontane.length ? lontane : celle;
    return tra[Math.floor(rng() * tra.length)] || null;
  }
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
  }
  function scopri(s, stanza, eventi, rng, H, colti = false) {
    const e = s.esplora;
    if (e.scoperte.includes(stanza)) return;
    e.scoperte.push(stanza);
    const def = luogo(s).stanze[stanza], chi = e.nascosti[stanza] || [];
    delete e.nascosti[stanza];
    H.emetti(s, eventi, { tipo: 'stanza', stanza, testo: def.entra });
    for (const c of chi) { entra(s, c, rng); if (colti) c.colto = true; }
    if (chi.length && colti) H.emetti(s, eventi, { tipo: 'tratto', id: chi[0].id, parola: 'di sorpresa', testo: `${def.nome}: li avete sentiti prima voi. In questo giro non si muovono.` });
    else if (chi.length) H.emetti(s, eventi, { tipo: 'tratto', id: chi[0].id, parola: 'vi ha visti', testo: chi.length > 1 ? `${def.nome}: vi aspettavano in ${chi.length}.` : `${def.nome}: ${chi[0].nome} vi stava aspettando.` });
  }
  function spalanca(s, p, eventi, rng, H, colti = false) {
    p.aperta = true;
    s.mappa.celle[p.y][p.x] = 0;
    p.sbarrata = 0;
    for (const k of p.tra) scopri(s, k, eventi, rng, H, colti);
  }
  const oltre = (s, p) => p.tra.find((k) => !s.esplora.scoperte.includes(k));
  const dietro = (s, p) => { const k = oltre(s, p); return k ? luogo(s).stanze[k].dietro : 'Dall\'altra parte ci siete già stati.'; };
  const visibilePorta = (s, p) => p.tra.some((k) => s.esplora.scoperte.includes(k));

  /* ---- Mosse ---- */
  const attivoQui = (s) => Boolean(s.esplora && !s.finito);
  function apri(s, c, mossa, eventi, rng, H) {
    const p = attivoQui(s) && s.esplora.porte.find((q) => q.id === mossa.id);
    if (!p || p.aperta || c.lato !== 'pg') return H.ko('mossa_sconosciuta');
    if (!accanto(c, [p])) return H.ko('oggetto_lontano');
    if (s.turno.porta) return H.ko('porta_usata');
    s.turno.porta = true;
    H.emetti(s, eventi, { tipo: 'porta', id: c.id, porta: p.id, parola: 'apre', testo: `${c.nome} apre la porta.` });
    spalanca(s, p, eventi, rng, H, Boolean(p.origliata));
    return H.ok(eventi);
  }
  const stanzaDi = (s, c) => (s.mappa.stanze[c.y] || [])[c.x];
  const nemiciIn = (s, k) => lista(s).some((o) => o.lato !== 'pg' && o.stato === 'attivo' && stanzaDi(s, o) === k);
  /* le altre cose che si possono fare con un gesto, invece di colpire. Ognuna: chi può, adesso, e su che cosa */
  function gesti(s, c) {
    if (!attivoQui(s) || !c || c.lato !== 'pg' || c.alleato) return [];
    const e = s.esplora, out = [], qui = stanzaDi(s, c), pericolo = incombe(s) || lista(s).some((o) => o.lato !== 'pg' && o.stato === 'attivo');
    for (const p of e.porte.filter((q) => accanto(c, [q]))) {
      if (!p.aperta && !p.origliata && oltre(s, p)) out.push({ tipo: 'origlia', id: p.id });
      if (pericolo && p.aperta && !p.rotta && !lista(s).some((o) => o.stato !== 'morto' && o.x === p.x && o.y === p.y)) out.push({ tipo: 'sbarra', id: p.id });
    }
    if (e.scoperte.includes(qui) && !(e.aiuti || {})[qui] && e.punti.some((p) => !p.fatto && p.stanza === qui) && eroi(s).some((o) => o !== c && stanzaDi(s, o) === qui)) out.push({ tipo: 'assisti', id: qui });
    if (Number.isFinite(c.san) && c.san < (c.sanMax || c.san) && !c.haRespirato && !nemiciIn(s, qui)) out.push({ tipo: 'respira', id: '' });
    return out;
  }
  function gesto(s, c, mossa, eventi, rng, H) {
    if (!gesti(s, c).some((g) => g.tipo === mossa.tipo && g.id === (mossa.id || ''))) return H.ko('mossa_sconosciuta');
    if (!s.turno.azione) return H.ko('nessuna_azione');
    s.turno.azione = false;
    s.turno.attacchiRimasti = 0;
    const e = s.esplora, p = e.porte.find((q) => q.id === mossa.id);
    if (mossa.tipo === 'origlia') {
      const n = (e.nascosti[oltre(s, p)] || []).length;
      p.origliata = true;
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'ascolta', testo: `${c.nome} appoggia l'orecchio alla porta. ${dietro(s, p)} ${n > 1 ? `Sono in ${n}: se entrate adesso li cogliete di sorpresa.` : n ? 'C\'è qualcuno: se entrate adesso lo cogliete di sorpresa.' : 'Non c\'è nessuno.'}` });
    } else if (mossa.tipo === 'sbarra') {
      p.aperta = false;
      p.sbarrata = TENUTA;
      s.mappa.celle[p.y][p.x] = 1;
      H.emetti(s, eventi, { tipo: 'porta', id: c.id, porta: p.id, parola: 'sbarra', testo: `${c.nome} chiude la porta e la blocca. Se spingono, regge ${TENUTA} giri.` });
    } else if (mossa.tipo === 'assisti') {
      e.aiuti = { ...(e.aiuti || {}), [mossa.id]: c.id };
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'fa luce', testo: `${c.nome} fa luce a chi cerca: la prossima ricerca di un compagno in questa stanza tira due dadi.` });
    } else {
      const q = Math.min(RESPIRO, (c.sanMax || c.san) - c.san);
      c.san += q;
      c.haRespirato = true;
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'respira', testo: `${c.nome} riprende fiato: +${q} Sanità.` });
    }
    return H.ok(eventi);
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
  /* tutto ciò che si può esaminare e si vede: i punti, la guida, la meta */
  function cose(s) {
    if (!attivoQui(s)) return [];
    const e = s.esplora, L = luogo(s), out = [];
    if (L.guida && !e.guidato) out.push({ id: L.guida.id, tipo: 'guida', nome: L.guida.nome, comando: L.guida.comando, breve: L.guida.breve, celle: celleDi(L.guida) });
    for (const p of e.punti) if (!p.fatto && e.scoperte.includes(p.stanza)) { const d = L.punti.find((q) => q.id === p.id); out.push({ id: p.id, tipo: 'punto', nome: d.nome, comando: `Esamina ${minuscola(d.nome)}`, celle: p.celle, segnato: Boolean(p.segnato), ab: d.ab, cd: d.cd - p.meno }); }
    for (const q of L.scelte || []) if (!(e.scelti || {})[q.id] && e.scoperte.includes(s.mappa.stanze[q.y][q.x])) out.push({ id: q.id, tipo: 'scelta', nome: q.nome, testo: q.testo, vie: q.vie, celle: celleDi(q) });
    const m = L.meta;
    if (m.celle.some((q) => e.scoperte.includes(s.mappa.stanze[q.y][q.x]))) out.push({ id: m.id, tipo: 'meta', nome: m.nome, comando: m.comando, breve: `${e.messi} di ${e.serve} messi`, celle: m.celle, senza: m.senza, pronta: e.trovati > e.messi });
    return out;
  }
  const minuscola = (t) => t.charAt(0).toLowerCase() + t.slice(1);
  /* quanto è probabile riuscirci con calma: si mostra prima di scegliere */
  function probabile(c, o, s) {
    const D = isNode ? require('./data5e.js') : root.SQ_DND5E, ab = D.ABILITA[o.ab];
    const b = R5.mod((c.stats || {})[ab.stat] || 10) + ((c.competenze || []).includes(o.ab) ? R5.pb(c.livello || 1) : 0);
    const q = Math.max(0.05, Math.min(0.95, (21 - (o.cd - b)) / 20)), aiuta = s && ((s.esplora.aiuti || {})[s.mappa.stanze[o.celle[0].y][o.celle[0].x]]);
    return CO.ha(c, 'dado_in_piu') || (aiuta && aiuta !== c.id) ? 1 - (1 - q) * (1 - q) : q;
  }
  function trova(s, c, p, eventi, rng, H) {
    const e = s.esplora, d = luogo(s).punti.find((q) => q.id === p.id);
    p.fatto = true;
    if (p.pieno) {
      e.trovati += 1;
      H.emetti(s, eventi, { tipo: 'trovato', id: c.id, parola: luogo(s).pezzo.uno, testo: `${d.perno} (${e.trovati} di ${e.serve})` });
      return;
    }
    if (d.altro.fa === 'cura') {
      const chi = eroi(s).filter((o) => G.distanza(o, c) <= 1).sort((a, b) => a.hp / a.hpMax - b.hp / b.hpMax)[0] || c;
      const q = Math.min(chi.hpMax - chi.hp, R5.tiraDadi([1, 8, chi.livello || 1], { rng }).tot);
      chi.hp += q;
      H.emetti(s, eventi, { tipo: 'cura', id: chi.id, cura: q, testo: `${d.altro.t} ${q ? `${chi.nome} riprende ${q} di Vita.` : 'Nessuno ne ha bisogno, per ora.'}` });
    } else if (d.altro.fa === 'calma') {
      const q = Number.isFinite(c.san) ? Math.min(3, (c.sanMax || c.san) - c.san) : 0;
      if (q > 0) c.san += q;
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'respira', testo: `${d.altro.t}${q > 0 ? ` ${c.nome} riprende ${q} di Sanità.` : ''}` });
    } else {
      const k = s.mappa.stanze[luogo(s).meta.celle[0].y][luogo(s).meta.celle[0].x], n = (e.nascosti[k] || []).length;
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'ascolta', testo: `${d.altro.t} ${e.scoperte.includes(k) ? '' : n ? luogo(s).spia.uno.replace('{n}', n) : luogo(s).spia.zero}`.trim() });
    }
  }
  function allarma(s, q, c, eventi, H) {
    s.esplora.allarme += q;
    H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'ti sentono', testo: `Il rumore corre per le stanze: allarme a ${s.esplora.allarme}.` });
  }
  function scegli(s, c, o, via, eventi, H) {
    const e = s.esplora, v = o.vie[via];
    e.scelti = { ...(e.scelti || {}), [o.id]: via + 1 };
    H.emetti(s, eventi, { tipo: 'trovato', id: c.id, parola: v.n.split(' ')[0].toLowerCase(), testo: v.testo });
    if (v.fa === 'indica') {
      const p = e.punti.find((q) => q.pieno && !q.fatto && !q.segnato) || e.punti.find((q) => q.pieno && !q.fatto);
      if (p) { p.segnato = true; H.emetti(s, eventi, { tipo: 'indizio', id: c.id, testo: `Ha indicato ${minuscola(luogo(s).stanze[p.stanza].nome)}.` }); }
    }
    if (v.san && Number.isFinite(c.san)) c.san = Math.max(Math.min(c.san, 1), c.san - v.san);
    if (v.allarme) allarma(s, v.allarme, c, eventi, H);
  }
  /* ciò che resta alla storia: le scelte fatte e com'è andata */
  function segni(s) {
    const e = s.esplora, L = luogo(s), out = (L.scelte || []).filter((q) => (e.scelti || {})[q.id]).map((q) => q.vie[e.scelti[q.id] - 1].segno);
    const a = (L.andata || []).find((x) => (x.sotto != null && e.allarme < x.sotto) || (x.sopra != null && e.allarme > x.sopra));
    return a ? out.concat(a.segno) : out;
  }
  function esamina(s, c, mossa, eventi, rng, H) {
    const o = c.lato === 'pg' && cose(s).find((q) => q.id === mossa.id);
    if (!o) return H.ko('mossa_sconosciuta');
    if (!accanto(c, o.celle)) return H.ko('oggetto_lontano');
    if (!s.turno.azione) return H.ko('nessuna_azione');
    const e = s.esplora, L = luogo(s);
    if (o.tipo === 'meta' && !o.pronta) return H.ko('manca_pezzo');
    if (o.tipo === 'scelta' && !o.vie[mossa.via]) return H.ko('scegli');
    s.turno.azione = false;
    s.turno.attacchiRimasti = 0;
    if (o.tipo === 'guida') {
      e.guidato = true;
      const st = [...new Set(e.punti.filter((p) => p.pieno && !p.fatto).map((p) => { p.segnato = true; return p.stanza; }))].map((k) => minuscola(L.stanze[k].nome));
      H.emetti(s, eventi, { tipo: 'trovato', id: c.id, parola: 'parla', testo: st.length ? L.guida.testo.replace('{dove}', st.length > 1 ? `${st.slice(0, -1).join(', ')} e ${st[st.length - 1]}` : st[0]) : L.guida.finito });
      return H.ok(eventi);
    }
    if (o.tipo === 'scelta') { scegli(s, c, o, mossa.via, eventi, H); return H.ok(eventi); }
    if (o.tipo === 'meta') {
      e.messi += 1;
      H.emetti(s, eventi, { tipo: 'trovato', id: c.id, parola: `${e.messi} di ${e.serve}`, testo: `${L.meta.messo.replace('{eroe}', c.nome)} ${e.messi} di ${e.serve}.` });
      if (e.messi >= e.serve) H.vinci(s, eventi, L.vinto);
      return H.ok(eventi);
    }
    const p = e.punti.find((q) => q.id === o.id);
    if (mossa.fretta) { trova(s, c, p, eventi, rng, H); allarma(s, RUMORE_FRETTA, c, eventi, H); return H.ok(eventi); }
    const aiuta = (e.aiuti || {})[p.stanza], due = CO.ha(c, 'dado_in_piu') || Boolean(aiuta && aiuta !== c.id);
    if (CO.ha(c, 'dado_in_piu')) CO.togli(c, 'dado_in_piu');
    else if (due) delete e.aiuti[p.stanza];
    const r = R5.provaAbilita(c, o.ab, o.cd, { rng, vantaggio: due }), ok = r.tiro !== 1 && (r.tiro === 20 || r.tot >= o.cd);
    H.emetti(s, eventi, { tipo: 'prova', id: c.id, ok, testo: `${c.nome} esamina ${minuscola(o.nome)}: ${r.tot}, serviva ${o.cd}.${ok ? '' : ' Niente, e qualcosa cade a terra. Ma ora sa dove guardare.'}` });
    if (ok) trova(s, c, p, eventi, rng, H);
    else { p.meno += MENO_CD; allarma(s, RUMORE_ERRORE, c, eventi, H); }
    return H.ok(eventi);
  }

  /* ---- Il luogo reagisce, a fine giro ---- */
  // in tre o più si cerca in più stanze insieme: il luogo reagisce prima
  const prossimo = (s) => { const v = luogo(s).eventi[s.esplora.evento]; return v ? { ...v, a: Math.round(v.a * (s.esplora.ritmo || 1)) } : null; };
  function arrivo(s, eventi, rng, H) {
    const e = s.esplora, b = luogo(s).botola, k = s.mappa.stanze[b.y][b.x], n = INSIEME(eroi(s).length);
    // se il corridoio è ancora chiuso, chi sale apre la porta da solo
    if (!e.scoperte.includes(k)) { const p = e.porte.find((q) => !q.aperta && q.tra.includes(k) && visibilePorta(s, q)); if (p) spalanca(s, p, eventi, rng, H); }
    for (let i = 0; i < n && e.arrivi.length; i++) {
      const c = e.arrivi.shift(), piene = new Set(lista(s).filter((o) => o.stato !== 'morto').map((o) => G.chiave(o.x, o.y)));
      const q = [].concat(...s.mappa.celle.map((r, y) => r.map((_, x) => ({ x, y })))).filter((z) => G.libera(s.mappa, z.x, z.y) && s.mappa.stanze[z.y][z.x] === k && !piene.has(G.chiave(z.x, z.y)))
        .sort((x, y) => G.distanza(x, b) - G.distanza(y, b))[0];
      if (!q) { e.arrivi.unshift(c); return; }
      c.x = q.x; c.y = q.y;
      entra(s, c, rng);
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'sale', testo: `${c.nome} esce dalla botola.` });
    }
  }
  function buio(s, eventi, rng, H) {
    const tutti = eroi(s);
    for (const c of tutti) {
      if (!Number.isFinite(c.san) || tutti.some((o) => o !== c && G.distanza(o, c) <= VICINI)) continue;
      const t = CO.tiroSalvezza(c, 'SAG', CD_BUIO, { rng, sanita: true });
      const q = t.ok ? 0 : SA().applicaPerdita(c, R5.tiraDadi([1, 4, 0], { rng }).tot, { rng, fonte: 'buio' }).perdita;
      H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: t.ok ? 'resiste' : `−${q} Sanità`, testo: t.ok ? `${c.nome} era da solo al buio, ma tiene duro (${t.tot} contro ${CD_BUIO}).` : `${c.nome} era da solo al buio (${t.tot} contro ${CD_BUIO}): perde ${q} di Sanità.` });
    }
  }
  function fineGiro(s, eventi, rng, H) {
    if (!attivoQui(s)) return;
    const e = s.esplora;
    spingono(s, eventi, rng, H);
    for (const c of lista(s)) delete c.colto;
    e.allarme += 1;
    const v = prossimo(s);
    if (!v || e.allarme < v.a) return;
    e.evento += 1;
    e.detto = { giro: s.round, testo: v.testo };
    H.emetti(s, eventi, { tipo: 'luogo', fa: v.fa, testo: v.testo });
    if (v.fa === 'arrivo') arrivo(s, eventi, rng, H);
    else if (v.fa === 'buio') buio(s, eventi, rng, H);
    else if (v.fa === 'assalto') for (const p of e.porte) if (!p.aperta) spalanca(s, p, eventi, rng, H);
  }
  /* c'è ancora qualcosa da fare anche se in campo non resta nessun nemico in piedi */
  const ancora = (s) => attivoQui(s) && Object.values(s.esplora.nascosti).some((l) => l.length);

  /* ---- Parole e mappa ---- */
  function testo(s) {
    const e = s.esplora, P = luogo(s).pezzo, nome = minuscola(luogo(s).meta.nome);
    if (e.messi) return `Chiudete ${nome}: ${e.messi} di ${e.serve} ${P.tutti}`;
    return e.trovati >= e.serve ? P.avete : `Trovate i ${P.tutti}: ${e.trovati} di ${e.serve}`;
  }
  function allarme(s) {
    const e = s.esplora, v = prossimo(s);
    if (!v) return `Allarme ${e.allarme}`;
    const tra = v.a - e.allarme;
    return `Allarme ${e.allarme}: ${v.prima} ${tra <= 1 ? 'a fine giro' : `tra ${tra} giri`}`;
  }
  const incombe = (s) => { const v = prossimo(s); return Boolean(v && v.a - s.esplora.allarme <= 1); };
  function vista(s) {
    if (!s.esplora) return null;
    const e = s.esplora, L = luogo(s), v = prossimo(s), b = L.botola;
    return { nome: L.nome, scoperte: e.scoperte.slice(), allarme: e.allarme, soglia: v ? v.a : null, prima: v ? v.prima : '', incombe: incombe(s), detto: e.detto || null,
      porte: e.porte.map((p) => ({ id: p.id, x: p.x, y: p.y, coricata: p.coricata, aperta: p.aperta, sbarrata: Boolean(p.sbarrata), vista: visibilePorta(s, p) })),
      cose: cose(s).map((o) => ({ id: o.id, tipo: o.tipo, celle: o.celle, segnato: Boolean(o.segnato || (o.tipo === 'meta' && o.pronta)) })),
      botola: scoperta(s, b.x, b.y) ? { x: b.x, y: b.y, acceso: incombe(s) && v.fa === 'arrivo' } : null };
  }
  /* cosa conviene fare a chi gioca da solo (eroe staccato, simulazioni): mete ordinate per gruppo */
  function mete(s) {
    if (!attivoQui(s)) return [];
    const e = s.esplora, tutte = cose(s), porte = e.porte.filter((p) => !p.aperta && visibilePorta(s, p) && oltre(s, p)).map((p) => ({ id: p.id, tipo: 'porta', celle: [p] }));
    const meta = tutte.filter((o) => o.tipo === 'meta' && o.pronta), pieni = e.trovati >= e.serve;
    if (meta.length) return [meta, porte];
    if (pieni) return [porte];
    return [tutte.filter((o) => o.tipo === 'guida' || o.tipo === 'scelta' || o.segnato), tutte.filter((o) => o.tipo === 'punto' && !e.guidato).concat(porte), porte, tutte.filter((o) => o.tipo === 'punto')];
  }

  const SQ_ESPLORA5E = { PRONTI, ARRIVI, FORZA, GESTI, gesti, gesto, mappaDi, porteDi, stato, posto, tana, scoperta, segni, apri, esamina, cose, probabile, dietro, fineGiro, ancora, testo, allarme, vista, mete, visibilePorta, accanto };
  if (isNode) module.exports = SQ_ESPLORA5E;
  else root.SQ_ESPLORA5E = SQ_ESPLORA5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
