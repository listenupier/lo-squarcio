/* L'albero dei potenziamenti: la schermata. Quattro pagine: Albero (nodi della classe e della strada), Corpo (caratteristiche), Armi e magie (fucina), Classi.
   Si tocca un sigillo, si legge che cosa cambia (prima e dopo, contato dal motore), si prende.
   Solo HTML e conti: le regole stanno in js/dnd5e/albero5e.js, le azioni in rules.js, i tocchi in ui.js («albero:…»). */
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined';
  const usa = (file, nome) => (isNode ? require(file) : root[nome]);
  const AL = usa('./dnd5e/albero5e.js', 'SQ_ALBERO5E'), STR = usa('./dnd5e/strade5e.js', 'SQ_STRADE5E'), D5 = usa('./dnd5e/data5e.js', 'SQ_DND5E');
  const R5 = usa('./dnd5e/rules5e.js', 'SQ_RULES5E'), CR = usa('./dnd5e/creatura5e.js', 'SQ_CREATURA5E'), MG = usa('./dnd5e/magia5e.js', 'SQ_MAGIA5E');
  const PV = usa('./dnd5e/privilegi5e.js', 'SQ_PRIVILEGI5E'), SP = usa('./dnd5e/armi-speciali5e.js', 'SQ_SPECIALI5E'), CL = usa('./dnd5e/classi5e.js', 'SQ_CLASSI5E');

  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CAR = { FOR: ['Forza', 'Colpi in mischia più forti e precisi.'], DES: ['Destrezza', 'Archi, lame leggere, difesa e chi agisce prima.'], COS: ['Costituzione', 'Più Vita, a ogni livello.'],
    INT: ['Intelligenza', 'Le magie del mago; indagare e ricordare.'], SAG: ['Saggezza', 'Le magie di chierico, druido e ranger; accorgersi delle cose.'], CAR: ['Carisma', 'Le magie di bardo, stregone, warlock e paladino; convincere.'] };

  /* segni dei nodi: un tratto solo, come art/comandi */
  const SEGNI = {
    cuore: 'M12 20C6 15.5 3.5 12 3.5 8.6 3.5 6 5.4 4.2 7.7 4.2c1.9 0 3.4 1.1 4.3 2.9.9-1.8 2.4-2.9 4.3-2.9 2.3 0 4.2 1.8 4.2 4.4 0 3.4-2.5 6.9-8.5 11.4ZM7 10.5h2.6l1.4-2.6 2 4.8 1.2-2.2H17',
    occhio: 'M2.5 12C5.4 7.7 8.5 5.6 12 5.6s6.6 2.1 9.5 6.4c-2.9 4.3-6 6.4-9.5 6.4S5.4 16.3 2.5 12ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM12 2v1.6M5 4l1 1.4M19 4l-1 1.4',
    testa: 'M8 21v-3.5c-2.5-1.4-4-3.8-4-6.5C4 6.6 7.4 3 12 3c4.2 0 7 3 7 6.800l1.8 3.4-2 .8v2.500c0 1.1-.8 2-2 2H15V21M12 14.500v-7M9 10l3-3 3 3',
    clessidra: 'M6 3h12M6 21h12M7.5 3v3.500c0 2.500 4.500 3.500 4.500 5.500s-4.500 3-4.500 5.500V21M16.500 3v3.500c0 2.500-4.500 3.500-4.500 5.500s4.500 3 4.500 5.500V21',
    libro: 'M12 6C10 4.500 7 4 3 4.200V18.500C7 18.300 10 19 12 20.500 14 19 17 18.300 21 18.500V4.200C17 4 14 4.500 12 6ZM12 6V20.500M6 8.500l3 .6M6 12l3 .6M15 9.100l3-.6M15 12.600l3-.6',
    mira: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM12 1.500V6M12 18v4.500M1.500 12H6M18 12h4.500',
    gruppo: 'M12 4a2.6 2.6 0 1 0 0 5.2A2.6 2.6 0 0 0 12 4ZM7 20c0-5 1.8-8 5-8s5 3 5 8M5.2 8a1.9 1.9 0 1 0 0 3.8M2 19c0-3.3.9-5.3 2.8-5.9M18.8 8a1.9 1.9 0 1 1 0 3.8M22 19c0-3.3-.9-5.3-2.8-5.9',
    passo: 'M4 6l6 6-6 6M10 6l6 6-6 6M16 6l5 6-5 6',
    lama: 'M20.5 3.5L9.5 14.5M20.5 3.5l-5 .8L6.8 13l4.2 4.2 8.7-8.7.8-5ZM5 11.5l7.5 7.5M8 16l-4.5 4.5',
    doppio: 'M4.5 12a7.5 7.5 0 0 1 12.9-5.2M19.5 12a7.5 7.5 0 0 1-12.9 5.2M17.8 3v4.2h-4.2M6.2 21v-4.2h4.2',
    giro: 'M3 14c1-6 6-10 13-9.5M16 4.5l-3-2M16 4.5l-2.5 2.8M21 10c0 6-5 10-11 9.5M7 17c2.5 0 5-1.5 6-4M9 12.5l5-1',
    terra: 'M2.5 20h19M5 16.5l5-1.5 3.5 1 5.5-3M12 3v8M8.5 8L12 11.5 15.5 8',
    scudo: 'M12 3l7.5 2.5v6c0 4.5-2.9 7.6-7.5 9.5-4.6-1.9-7.5-5-7.5-9.5v-6L12 3ZM12 7v9.5M8.5 10.5h7',
    corona: 'M12 21v-9M7 21h10M12 12c-3.5 0-6-2-6-5V3l3 2.5L12 2l3 3.5L18 3v4c0 3-2.5 5-6 5Z',
    goccia: 'M12 3c3.8 4.8 5.8 8 5.8 10.9A5.8 5.8 0 0 1 12 20a5.8 5.8 0 0 1-5.8-6.1C6.2 11 8.2 7.8 12 3ZM9 14.5c.2 1.6 1.2 2.6 2.7 2.8',
    fuoco: 'M12 21c-4 0-6.5-2.6-6.5-6 0-3 2-4.7 3.3-6.8.9-1.5 1-3.2.7-5.2 3 1.2 4.7 3.5 4.9 6.3.8-.5 1.3-1.3 1.5-2.3 1.7 2 2.6 4.4 2.6 7.2 0 4.2-2.5 6.8-6.5 6.8ZM12 21c-1.7 0-2.8-1.2-2.8-2.9 0-1.8 1.5-2.7 2.5-4.6 1.9 1.3 3.1 2.8 3.1 4.7 0 1.7-1.1 2.8-2.8 2.8Z',
    veleno: 'M9.5 3h5M10.5 3v5L5.8 16.5C4.6 18.8 5.8 21 8.3 21h7.4c2.5 0 3.7-2.2 2.5-4.5L13.5 8V3M7.5 14.5h9M10 17.5h.01M13.5 18.5h.01',
    strada: 'M12 22V12M12 12C12 8 7 8 6 3M12 12c0-4 5-4 6-9M3.5 5.5L6 3l2.5 2.5M15.5 5.5L18 3l2.5 2.5',
    stella: 'M12 2.5l2 7.5 7.5 2-7.5 2-2 7.5-2-7.5-7.5-2 7.5-2 2-7.5Z'
  };
  const segno = (k) => `<svg class="al4-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${SEGNI[k] || SEGNI.stella}"/></svg>`;

  /* ---- Prima e dopo: due schede messe a confronto con i numeri che userà lo scontro ---- */
  const fmt = (n) => (n >= 0 ? '+' : '−') + Math.abs(n);
  const fascia = ([n, d, b]) => (n ? `${Math.max(1, n + (b || 0))}-${n * d + (b || 0)}` : `${Math.max(1, d + (b || 0))}`);
  function numeri(p) {
    const q = { ...p, livello: p.livello || 1 };
    q.ca = R5.calcolaCA(q); q.hpMax = R5.hpMax(q);
    const c = CR.daPg(q, { x: 0, y: 0 }), m = new Map([['Vita', q.hpMax], ['Classe Armatura', q.ca], ['Passi a turno', c.vel], ['Iniziativa', fmt(R5.mod(q.stats.DES) + SP.iniziativa(c))]]);
    for (const a of c.attacchi) { m.set(`${a.nome}: per colpire`, fmt(a.bonus)); m.set(`${a.nome}: Sangue`, fascia(a.danno)); if (a.tipoDanno) m.set(`${a.nome}: tipo`, a.tipoDanno); }
    for (const sp of AL.magie(q)) {
      if (sp.tipo === 'attacco') m.set(`${sp.nome}: per colpire`, fmt(MG.bonusAttacco(c, sp)));
      if (sp.tipo === 'ts') m.set(`${sp.nome}: Difficoltà`, MG.cdIncantesimi(c, sp));
      if (sp.danno) m.set(`${sp.nome}: Sangue`, fascia(MG.dadiDanno(c, sp)));
      if (sp.cura) m.set(`${sp.nome}: cura`, fascia([sp.cura[0], sp.cura[1], (sp.aggMod ? R5.mod(q.stats[MG.statInc(c, sp)]) : 0) + SP.curaPiu(c) + AL.forzaMagia(c, sp)]));
      if (sp.pfTemp) m.set(`${sp.nome}: Vita temporanea`, sp.pfTemp + AL.forzaMagia(c, sp));
    }
    for (const x of PV.diPg(c)) if (x.usi) m.set(`${x.nome}: volte a scontro`, x.usi(PV.livP(c, x)));
    return m;
  }
  function confronto(prima, dopo) {
    const a = numeri(prima), b = numeri(dopo), out = [];
    for (const [k, v] of b) if (String(a.get(k)) !== String(v) && !(a.get(k) == null && /volte a scontro/.test(k) && v === 1)) out.push([k, a.has(k) ? a.get(k) : 'no', v]);
    return out;
  }

  /* ---- Che cosa c'è nel riquadro del sigillo toccato ---- */
  const tasto = (a, testo, no) => `<button type="button" class="al4-prendi" data-a="${e(JSON.stringify(a))}" ${no ? 'disabled' : ''}>${e(testo)}</button>`;
  const nPunti = (n) => `${n} ${n === 1 ? 'punto' : 'punti'}`;
  const LIBERO = { albero: 'Tocca un sigillo per vedere che cosa cambia.', corpo: 'Tocca una caratteristica per vedere che cosa cambia.', armi: 'Tocca un oggetto o una magia per potenziarli.', classi: '' };

  function dettaglioNodo(d, id) {
    const x = AL.def(id), p = d.p, preso = AL.presi(p).includes(id), no = AL.manca(p, id);
    const dadi = x.cresce ? `Al tuo livello: ${[1, 2, 3][SP.grado(p.livello) - 1]} ${SP.grado(p.livello) === 1 ? 'dado' : 'dadi'} da ${x.cresce}. Un dado in più ai livelli 5 e 11.` : '';
    const poveri = !no && d.punti < x.c;
    return { ico: segno(x.ico), nome: x.n, sopra: x.strada ? STR.def(x.strada).nome : x.ramo, testo: [x.t, dadi].filter(Boolean),
      righe: preso || (no && !/livello|Prima/.test(no)) ? [] : confronto(p, { ...p, nodi: [...AL.presi(p), id] }),
      azione: preso ? '<p class="al4-gia">Preso</p>' : no ? `<p class="al4-no">${e(no)}</p>` : poveri ? `<p class="al4-no">Costa ${nPunti(x.c)}, ne hai ${d.punti}</p>` : d.puoi ? tasto({ type: 'nodo', pid: p.id, nodo: id }, `Prendi, ${nPunti(x.c)}`) : '' };
  }
  function dettaglioStrada(d, id, passo) {
    const s = STR.def(id), p = d.p, mia = STR.di(p), liv = R5.livClasse(p, s.classe), q = { tre: [3, s.tre.t], sei: [6, `${s.sei.nome}. ${s.sei.desc} Una volta a scontro.`], dieci: [10, s.dieci.t] };
    const testo = passo ? [q[passo][1]] : [s.breve, `Livello 3: ${s.tre.t}`, `Livello 6: ${q.sei[1]}`, `Livello 10: ${s.dieci.t}`];
    let az = '';
    if (mia === s) az = `<p class="al4-gia">${passo && R5.forza(p, s.classe) < q[passo][0] ? `Arriva da solo al livello ${q[passo][0]}` : passo ? 'Già tuo, senza spendere punti' : 'È la tua strada'}</p>`;
    else if (liv < STR.DAL) az = `<p class="al4-no">Si sceglie dal livello ${STR.DAL}</p>`;
    else if (mia && !d.campo) az = '<p class="al4-no">Si cambia strada solo al campo</p>';
    else if (d.puoi) az = tasto({ type: 'strada', pid: p.id, strada: id }, mia ? 'Cambia strada' : 'Prendi questa strada');
    return { ico: segno('strada'), nome: passo === 'sei' ? s.sei.nome : s.nome, sopra: passo ? `${s.nome}, livello ${q[passo][0]}` : 'Strada', testo, righe: [], azione: az };
  }
  function dettaglioCorpo(d, k) {
    const p = d.p, v = p.stats[k] || 10, su = { ...p, stats: { ...p.stats, [k]: v + 1 } };
    const righe = v >= 20 ? [] : confronto(p, su), testo = [CAR[k][1]];
    if (v < 20 && v % 2 === 0) testo.push(`Conta a coppie: ${v + 1} da solo non cambia i colpi, a ${v + 2} si sente.`);
    return { ico: `<b class="al4-num">${v}</b>`, nome: CAR[k][0], sopra: 'Corpo', testo, righe,
      azione: v >= 20 ? '<p class="al4-gia">Al massimo</p>' : d.punti < 1 ? '<p class="al4-no">Nessun punto da spendere</p>' : d.puoi ? tasto({ type: 'punto5e', pid: p.id, stat: k }, `+1 ${CAR[k][0]}, 1 punto`) : '' };
  }

  // tutto quello che si può portare da +1 a +3: {k: slot per l'azione, id, nome, tipo}
  function pezzi(p) {
    const spec = SP.portate(p).map((id) => ({ id, s: SP.def(id) })).filter((x) => ['arma', 'armatura'].includes(x.s.posto));
    return [...spec.map((x) => ({ k: 'speciale:' + x.id, id: x.id, nome: x.s.n, tipo: x.s.posto })),
      ...(p.armi || []).filter((id) => D5.ARMI[id]).map((id) => ({ k: 'arma:' + id, id, nome: D5.ARMI[id].nome, tipo: 'arma' })),
      ...(p.armatura && D5.ARMATURE[p.armatura] ? [{ k: 'armatura', id: 'armatura', dis: p.armatura, nome: D5.ARMATURE[p.armatura].nome, tipo: 'armatura' }] : []),
      ...AL.magie(p).map((sp) => ({ k: 'magia:' + sp.id, id: sp.id, nome: sp.nome, tipo: 'magia', sp }))];
  }
  function dettaglioPezzo(d, k) {
    const p = d.p, x = pezzi(p).find((y) => y.k === k);
    if (!x) return null;
    const g = AL.grado(p, x.id), no = AL.fermo(p, g, d.fucina), c = AL.prezzo(g, d.fucina);
    const righe = g < AL.MAX ? confronto(p, { ...p, potenz: { ...(p.potenz || {}), [x.id]: g + 1 } }) : [];
    const az = no ? `<p class="${g >= AL.MAX ? 'al4-gia' : 'al4-no'}">${e(no)}</p>` : p.lumite < c ? `<p class="al4-no">Costa ${c} lumite, ne hai ${p.lumite}</p>`
      : !d.campo ? '<p class="al4-no">Si lavora al campo o ad Aldrenn</p>' : d.puoi ? tasto({ type: 'potenzia', pid: p.id, slot: x.k }, `Porta a +${g + 1}, ${c} lumite`) : '';
    return { ico: figura(d, x), pezzo: x.nome, nome: x.nome + (g ? ` +${g}` : ''), sopra: x.tipo === 'magia' ? (x.sp.livello ? `Magia di livello ${x.sp.livello}` : 'Trucchetto') : x.tipo === 'arma' ? 'Arma' : 'Armatura',
      testo: x.tipo === 'magia' ? [x.sp.desc] : [], righe, azione: az, tempre: x.tipo === 'arma' ? tempre(d, x, g) : '' };
  }
  function tempre(d, x, g) {
    const p = d.p, T = AL.TEMPRA, ora = AL.tempraDi(p, x.id), sel = d.tempra && AL.TEMPRE[d.tempra] ? d.tempra : ora, chiusa = g < T.da ? `Si apre a +${T.da}` : (p.livello || 1) < T.liv ? `Serve il livello ${T.liv}` : '';
    const t = sel && AL.TEMPRE[sel];
    const az = !t || chiusa || sel === ora ? '' : p.lumite < T.costo ? `<p class="al4-no">Costa ${T.costo} lumite, ne hai ${p.lumite}</p>` : !d.campo ? '<p class="al4-no">Si lavora al campo o ad Aldrenn</p>' : d.puoi ? tasto({ type: 'tempra', pid: p.id, arma: x.id, tempra: sel }, `Tempra: ${t.n}, ${T.costo} lumite`) : '';
    return `<div class="al4-tempre"><h4>Tempra${chiusa ? ` <small>${e(chiusa)}</small>` : ''}</h4><div class="al4-fila">${Object.entries(AL.TEMPRE).map(([k, y]) => `<button type="button" class="al4-sig piccolo ${ora === k ? 'preso' : chiusa ? 'chiuso' : 'aperto'}" data-u="albero_t:${k}" aria-pressed="${sel === k}">${segno(y.ico)}<span>${e(y.n)}</span></button>`).join('')}</div>${t ? `<p>${e(t.t)}</p>` : '<p>Una sola per arma: cambia il modo in cui ferisce.</p>'}${az}</div>`;
  }
  const figura = (d, x) => (d.figura ? d.figura(x) : segno(x.tipo === 'magia' ? 'stella' : x.tipo === 'arma' ? 'lama' : 'scudo'));

  /* ---- Pagine ---- */
  const ramo = (dal, al, on) => `<svg class="al4-ramo${on ? ' on' : ''}" viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true"><path d="M20 0C${dal} 30 ${al} 65 20 100"/></svg>`;
  function sigillo(d, { k, nome, ico, stato, sotto, quadro }) {
    return `<button type="button" class="al4-sig ${stato}${quadro ? ' quadro' : ''}${d.nuovo === k ? ' nuovo' : ''}" data-u="albero_s:${k}" aria-pressed="${d.sel === k}"><i>${segno(ico)}</i><span>${e(nome)}</span>${sotto ? `<small>${e(sotto)}</small>` : ''}</button>`;
  }
  const nodo = (d, x) => {
    const preso = AL.presi(d.p).includes(x.id), stato = preso ? 'preso' : AL.manca(d.p, x.id) ? 'chiuso' : d.punti >= x.c ? 'aperto' : 'attesa';
    return sigillo(d, { k: 'n.' + x.id, nome: x.n, ico: x.ico, stato });
  };
  /* Una riga è un livello: a sinistra quando si apre e quanto costa, poi i nodi. Il ramo che scende da sopra è acceso se il nodo è preso. */
  function riga(liv, vale, celle, prima) {
    const aperta = vale >= liv;
    return `<div class="al4-riga${aperta ? ' aperta' : ''}"><div class="al4-liv"><small>livello</small><b>${liv}</b><small>${nPunti(AL.RIGHE.costo[liv])}</small></div>${celle.map((c, i) => `<div class="al4-cella${c.spenta ? ' spenta' : ''}">${prima ? '' : ramo(i % 2 ? 4 : 34, i % 2 ? 32 : 8, c.on)}${c.h}</div>`).join('')}</div>`;
  }
  function rami(d, k, vale) {
    const l = AL.NODI[k].rami, ha = (x) => AL.presi(d.p).includes(x.id);
    return `<div class="al4-mestiere"><div class="al4-riga al4-capi"><span></span>${l.map((r) => `<h4>${e(r.nome)}</h4>`).join('')}</div>${AL.RIGHE.classe.map((liv, i) => riga(liv, vale, l.map((r) => ({ on: ha(r.nodi[i]), h: nodo(d, r.nodi[i]) })), !i)).join('')}</div>`;
  }
  function strade(d, k, vale) {
    const p = d.p, vie = STR.perClasse(k), mia = STR.di(p), liv = R5.livClasse(p, k), qui = mia && mia.classe === k;
    const PASSI = [['tre', 'Primo passo', 'strada'], ['sei', '', 'stella'], ['dieci', 'Fino in fondo', 'corona']];
    const titolo = qui ? 'La tua strada' : mia ? 'Strade' : liv < STR.DAL ? `Al livello ${STR.DAL} scegli una strada` : 'Scegli una strada';
    return `<div class="al4-strade${vie.length > 2 ? ' tre' : ''}"><h4 class="al4-bivio">${titolo}<small>${qui ? 'il quadrato è gratis, il cerchio costa punti' : mia ? `segui già ${e(mia.nome)}: se ne può avere una` : 'è una specialità: una sola, e al campo si cambia'}</small></h4>
<div class="al4-riga al4-capi"><span></span>${vie.map((s) => `<button type="button" class="al4-via${mia === s ? ' mia' : ''}" data-u="albero_s:s.${s.id}" aria-pressed="${d.sel === 's.' + s.id}"><b>${e(s.nome)}</b><small>${mia === s ? 'presa' : e(s.breve)}</small></button>`).join('')}</div>
${AL.RIGHE.strada.map((l, i) => riga(l, vale, vie.flatMap((s) => { const [passo, nome, ico] = PASSI[i], on = mia === s && vale >= l, x = AL.NODI[k].strade[s.id][i], spenta = Boolean(mia && mia !== s);
    return [{ on, spenta, h: sigillo(d, { k: `s.${s.id}.${passo}`, nome: nome || s.sei.nome, ico, stato: on ? 'preso' : 'chiuso', quadro: 1 }) }, { on: AL.presi(p).includes(x.id), spenta, h: nodo(d, x) }]; }), !i)).join('')}</div>`;
  }
  function paginaAlbero(d) {
    const p = d.p, tutte = R5.classiDi(p);
    return '<p class="al4-regola">Ogni riga si apre a un livello. Dentro un ramo si scende un passo alla volta.</p>' + tutte.map(([k, l]) => {
      const vale = R5.forza(p, k);
      return `<div class="al4-classe">${tutte.length > 1 ? `<h3>${e(D5.nomeClasse(k, d.p.genere))}<small>livello ${l}${vale !== l ? `, qui vale ${vale}` : ''}</small></h3>` : ''}<div class="al4-chioma">${rami(d, k, vale)}${strade(d, k, vale)}</div></div>`;
    }).join('') + (AL.presi(p).length && d.campo && d.puoi ? `<div class="al4-fondo"><button type="button" class="al4-link" data-a="${e(JSON.stringify({ type: 'nodi_via', pid: p.id }))}">Riprendi i ${nPunti(AL.costo(p))} dei nodi e ricomincia</button></div>` : '');
  }

  /* ---- Classi: due posti, si riempiono toccando un mestiere, e il riquadro dice come diventi prima di cambiare davvero ---- */
  const nomeC = (k, chi) => D5.nomeClasse(k, chi.genere);
  const pianoDi = (d) => { const ora = CL.pianoDi(d.p), l = d.p.livello || 1, q = d.piano || ora; return q.seconda && l > 1 ? { ...q, n: Math.max(1, Math.min(l - 1, q.n || Math.floor(l / 2))) } : { prima: q.prima, seconda: null, n: 0 }; };
  const nomePiano = (q, l, chi) => (q.seconda ? `${nomeC(q.prima, chi)} ${l - q.n} e ${nomeC(q.seconda, chi)} ${q.n}` : nomeC(q.prima, chi));
  function paginaClassi(d) {
    const l = d.p.livello || 1, q = pianoDi(d), posto = l > 1 && d.posto === 'seconda' ? 'seconda' : 'prima';
    const slot = (k, tit, c, n) => `<button type="button" class="al4-posto${posto === k ? ' ora' : ''}" data-u="albero_c:posto:${k}" aria-pressed="${posto === k}" ${k === 'seconda' && l < 2 ? 'disabled' : ''}><small>${tit}</small><b>${c ? e(nomeC(c, d.p)) : l < 2 ? 'dal livello 2' : 'nessuna'}</b>${c ? `<span>livello ${n}</span>` : l < 2 ? '' : '<span>facoltativa</span>'}</button>`;
    const conta = q.seconda ? `<div class="al4-bilancia" role="group" aria-label="Livelli della seconda classe"><button type="button" data-u="albero_c:n:${q.n - 1}" ${q.n <= 1 ? 'disabled' : ''} aria-label="Un livello alla prima">‹</button><span>sposta un livello</span><button type="button" data-u="albero_c:n:${q.n + 1}" ${q.n >= l - 1 ? 'disabled' : ''} aria-label="Un livello alla seconda">›</button></div>` : '';
    const tessera = (k) => `<li><button type="button" class="al4-tess" data-u="albero_c:${posto}:${k}" aria-pressed="${q[posto] === k}" ${q[posto === 'prima' ? 'seconda' : 'prima'] === k ? 'disabled' : ''}><b>${e(nomeC(k, d.p))}</b><small>${e((d.ruoli || {})[k] || '')}</small></button></li>`;
    return `<p class="al4-regola">Una classe sola arriva prima ai poteri più forti. Con due hai i poteri di tutte e due, ma un po' più tardi.</p>
<div class="al4-posti">${slot('prima', 'La tua classe', q.prima, l - q.n)}${conta || '<i class="al4-piu" aria-hidden="true">+</i>'}${slot('seconda', 'Seconda classe', q.seconda, q.n)}</div>
<h3>${posto === 'prima' ? 'Scegli la tua classe' : 'Scegli la seconda classe'}</h3><ul class="al4-tessere">${posto === 'seconda' ? `<li><button type="button" class="al4-tess" data-u="albero_c:seconda:" aria-pressed="${!q.seconda}"><b>Nessuna</b><small>Una classe sola, tutta tua</small></button></li>` : ''}${Object.keys(D5.CLASSI).map(tessera).join('')}</ul>`;
  }
  const poteriDi = (p) => new Map([...PV.diPg(p).filter((x) => !x.strada).map((x) => [x.nome, x.breve || '']), ...PV.passiviDi(p).map((x) => [x.nome, ''])]);
  function dettaglioClassi(d) {
    const p = d.p, l = p.livello || 1, ora = CL.pianoDi(p), q = pianoDi(d), testa = { ico: segno('strada'), sopra: CL.stesso(ora, q) ? 'Adesso sei' : 'Diventeresti', nome: nomePiano(q, l, p), righe: [] };
    if (CL.stesso(ora, q)) return { ...testa, testo: [d.campo ? 'Tocca un\'altra classe per vedere come diventeresti. Non cambia niente finché non confermi.' : 'Si cambia classe solo al campo o ad Aldrenn.'],
      extra: q.seconda && d.puoi ? prossimo(p, q) : '', azione: '' };
    const nuovo = JSON.parse(JSON.stringify(p)), no = CL.cambia(nuovo, q);
    if (no) return { ...testa, testo: [no], azione: '' };
    if (nuovo.nodi) nuovo.nodi = AL.pulisci(nuovo);
    const prima = poteriDi(p), dopo = poteriDi(nuovo), su = [...dopo].filter(([k]) => !prima.has(k)), via = [...prima.keys()].filter((k) => !dopo.has(k)), nuove = !CL.uguali(ora, q);
    const righe = [['Vita', p.hpMax, nuovo.hpMax], ['Classe Armatura', p.ca, nuovo.ca], ...(d.puntiDi ? [['Punti da spendere', d.punti, d.puntiDi(nuovo)]] : [])].filter(([, a, b]) => a !== b);
    const maghi = (x) => R5.classiDi(x).map(([k]) => k).filter((k) => D5.CLASSI[k].incantatore), magie = (a, b) => maghi(a).filter((k) => !maghi(b).includes(k)).map((k) => `Le magie da ${nomeC(k, p)}`);
    const elenco = (tit, l2) => (l2.length ? `<h4>${tit}</h4><ul class="al4-el">${l2.map((x) => `<li>${x}</li>`).join('')}</ul>` : '');
    const extra = elenco('Guadagni', su.map(([k, b]) => `<b>${e(k)}</b>${b ? ` <small>${e(b)}</small>` : ''}`).concat(magie(nuovo, p).map((x) => `<b>${x}</b>`))) + elenco('Lasci', via.concat(magie(p, nuovo)).map(e));
    const testo = nuove ? ['Le caratteristiche si riordinano per il mestiere nuovo e tutti i punti tornano da spendere. Quello che non sai più usare resta da parte, e torna se cambi idea.'] : ['Sposti solo i livelli: caratteristiche e magie restano.'];
    return { ...testa, testo, righe, extra, azione: !d.campo ? '<p class="al4-no">Si cambia al campo o ad Aldrenn</p>' : d.puoi ? tasto({ type: 'classi', pid: p.id, prima: q.prima, seconda: q.seconda, n: q.n }, `Diventa ${nomePiano(q, l, p)}`) : '' };
  }
  function prossimo(p, q) {
    const ora = p.prossima || p.classe;
    return `<h4>Il prossimo livello va a</h4><div class="al4-scelta">${[q.prima, q.seconda].map((k) => `<button type="button" data-u="crescita:${e(p.id)}:${k}" aria-pressed="${k === ora}" ${k === ora ? 'disabled' : ''}>${e(nomeC(k, p))}</button>`).join('')}</div>`;
  }
  function paginaCorpo(d) {
    const p = d.p, pri = (D5.CLASSI[p.classe] || {}).statPri;
    return `<ul class="al4-corpo">${Object.entries(CAR).map(([k, [n]]) => { const v = p.stats[k] || 10; return `<li><button type="button" class="al4-car" data-u="albero_s:c.${k}" aria-pressed="${d.sel === 'c.' + k}"><span>${n}${k === pri ? '<small>la più importante per te</small>' : k === 'COS' ? '<small>dà Vita</small>' : ''}</span><b>${v}</b><i style="--q:${Math.max(0, Math.min(100, (v - 6) / 14 * 100))}%"></i></button></li>`; }).join('')}</ul>`;
  }
  function paginaArmi(d) {
    const p = d.p, tutti = pezzi(p), riga = (x) => { const g = AL.grado(p, x.id), t = x.tipo === 'arma' && AL.tempraDi(p, x.id); return `<li><button type="button" class="al4-pezzo g${g}${t ? ' t-' + t : ''}${d.nuovo === 'p.' + x.k ? ' nuovo' : ''}" data-u="albero_s:p.${e(x.k)}" aria-pressed="${d.sel === 'p.' + x.k}"><span class="al4-fig">${figura(d, x)}</span><span class="al4-pn">${e(x.nome)}${g ? ` +${g}` : ''}${t ? `<small>${e(AL.TEMPRE[t].n)}</small>` : ''}</span><span class="al4-gradi" aria-hidden="true">${[1, 2, 3].map((i) => `<i class="${i <= g ? 'on' : ''}"></i>`).join('')}</span></button></li>`; };
    const lista = (tit, l) => (l.length ? `<h3>${tit}</h3><ul class="al4-pezzi">${l.map(riga).join('')}</ul>` : '');
    return (d.magieNuove || '') + lista('Armi', tutti.filter((x) => x.tipo === 'arma')) + lista('Armatura', tutti.filter((x) => x.tipo === 'armatura')) + lista('Magie', tutti.filter((x) => x.tipo === 'magia'));
  }

  const PAGINE = { albero: ['Albero', paginaAlbero], corpo: ['Corpo', paginaCorpo], armi: ['Armi e magie', paginaArmi], classi: ['Classi', paginaClassi] };
  function dettaglio(d) {
    if (d.pagina === 'classi') return dettaglioClassi(d);
    const s = String(d.sel || ''), r = s.slice(2);
    if (s[0] === 'n' && AL.def(r)) return dettaglioNodo(d, r);
    if (s[0] === 's' && STR.def(r.split('.')[0])) return dettaglioStrada(d, ...r.split('.'));
    if (s[0] === 'c' && CAR[r]) return dettaglioCorpo(d, r);
    if (s[0] === 'p') return dettaglioPezzo(d, r);
    return null;
  }
  /* d: {p scheda, punti, puoi (seduto e fuori dallo scontro), campo, fucina, pagina, sel, tempra, nuovo, avviso {albero, armi}, volto, figura(x), magieNuove, lumite, piano {prima, seconda, n} e posto ('prima'|'seconda') della pagina Classi, ruoli {classe: frase}, puntiDi(p)} */
  function vista(d) {
    const p = d.p, pag = PAGINE[d.pagina] ? d.pagina : 'albero', x = dettaglio(d);
    const riquadro = x ? `<aside class="al4-det aperto" aria-live="polite">${pag === 'classi' ? '' : '<button type="button" class="al4-x" data-u="albero_s:" aria-label="Chiudi">×</button>'}<header><span class="al4-dico">${x.ico}</span><div><small>${e(x.sopra)}</small><h2>${e(x.nome)}</h2></div></header>${x.testo.map((t) => `<p>${e(t)}</p>`).join('')}${x.righe.length ? `<dl class="al4-cfr">${x.righe.slice(0, 7).map(([k, a, b]) => [x.pezzo && k.startsWith(x.pezzo + ': ') ? k.slice(x.pezzo.length + 2).replace(/^./, (l) => l.toUpperCase()) : k, a, b]).map(([k, a, b]) => `<div><dt>${e(k)}</dt><dd><s>${e(a)}</s><b>${e(b)}</b></dd></div>`).join('')}</dl>` : ''}${x.extra || ''}${x.azione}${x.tempre || ''}</aside>` : `<aside class="al4-det"><p class="al4-vuoto">${LIBERO[pag]}</p></aside>`;
    return `<section class="al4 p-${pag}${x ? ' con-det' : ''}" aria-label="Albero dei potenziamenti">
<header class="al4-testa"><button type="button" class="al4-esci" data-u="albero_via">${e(d.esci || 'Scheda')}</button><div class="al4-chi">${d.volto ? `<span class="al4-volto">${d.volto}</span>` : ''}<div><h1>${e(p.nome)}</h1><small>${e(nomePiano(CL.pianoDi(p), p.livello || 1, p))}, livello ${e(p.livello || 1)}</small></div></div>
<p class="al4-punti${d.punti ? ' ne-ha' : ''}"><b>${d.punti}</b><span>${d.punti === 1 ? 'punto' : 'punti'}</span></p><p class="al4-lum">${d.lumite || `<b>${e(p.lumite || 0)}</b><span>lumite</span>`}</p></header>
<nav class="al4-nav" aria-label="Pagine">${Object.entries(PAGINE).map(([k, [n]]) => `<button type="button" data-u="albero_p:${k}" ${k === pag ? 'aria-current="page"' : ''}>${n}${(d.avviso || {})[k] ? '<i class="dot"></i>' : ''}</button>`).join('')}</nav>
<div class="al4-corpo-pag">${PAGINE[pag][1](d)}</div>${riquadro}</section>`;
  }

  const SQ_ALBERO = { vista, confronto, dettaglio, pezzi, SEGNI, PAGINE };
  if (isNode) module.exports = SQ_ALBERO;
  else root.SQ_ALBERO = SQ_ALBERO;
})(typeof globalThis !== 'undefined' ? globalThis : this);
