/* Il Baratro — teatro della storia: fondo dipinto, personaggio, gruppo di chi gioca; recita la scelta del tavolo.
   Sta fuori da #app, che si riscrive a ogni tocco. Legge soltanto lo stato: in rete non passa niente.
   Regia scena per scena in js/content/teatro_v2.js; spiegazione in docs/superpowers/specs/2026-12-26-teatro-storia-design.md */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const REGIA = node ? require('./content/teatro_v2.js') : root.SQ_TEATRO_V2;

  /* ---------- puro: dal testo della scelta all'azione ---------- */
  /* l'ordine conta: «passate dietro» prima di «passate», «restate nascosti» prima di «restate» */
  const VERBI = [
    ['dietro', /\b(pass\w+|sgusci\w+|scivol\w+|aggira\w*)\b.*\b(dietro|alle spalle|alle sue spalle|di lato)\b|^aggirat/i],
    ['davanti', /\bpass(ate|a)\b.*\b(davanti|a testa alta|accanto|in mezzo)\b/i],
    ['nasconde', /nascond|nascost|^spia|fingetevi|^coprite/i],
    ['fila', /uno alla volta|in fila|senza (un )?rumore/i],
    ['fugge', /\bfugg|scappat|ritirat|dal retro|allontanat/i],
    ['brucia', /^(bruciat|accendet|riaccendet)/i],
    ['colpisce', /^(colpi|attacc|affront|combatt|spacc|spezz|rompet|abbatt|impugn|sfidat|strapp|tagliat|distrugg|tirate(gli|le)?\b(?! dritto)|fermatel|bloccat|intervenit|rovesciat|lanciat)/i],
    ['lascia', /^(lasciat|rifiut|evitat|ignorat|uscit|tornat|voltat|rinviat|andate|andatevene|risalit)/i],
    ['va', /^(scendet|proseguit|seguit|salit|entrat|attraversat|avanzat|camminat|guadat|esplorat|tirate dritto|passat)/i],
    ['avvicina', /^(avvicinat|accettat|stringet|offri|aiutat|date|dategli|slegat|curat|abbracci|consegnat|portat|sedet)/i],
    ['aspetta', /^(aspettat|restat|dormit|vegliat|tacet|ascoltat|non |resistet|riposat|contat|pensat)/i],
    ['parla', /^(chiedet|dite|dit|parlat|rispondet|raccontat|provate a parlar|ringraziat|promettet|giurat|chiamat|gridat|pronunciat|recitat|interrogat|spiegat|convincet|salutat|mentit|accusat|cantat|ordinat|provate a)/i]
  ];
  const ATTI = ['dietro', 'davanti', 'nasconde', 'fila', 'fugge', 'brucia', 'colpisce', 'lascia', 'va', 'avvicina', 'aspetta', 'parla', 'esamina'];
  /* chi guarda, legge, prende o tocca va verso il punto della scena: è anche il caso di chi non rientra altrove */
  function attoDi(testo) {
    const t = String(testo || '').replace(/^\{eroe\}\s*/, '').trim();
    for (const [atto, re] of VERBI) if (re.test(t)) return atto;
    return 'esamina';
  }
  /* la scelta presa, cercata nella scena: indice del copione e azione della regia, se c'è */
  function attoScelta(sceneId, scelte, testo) {
    const r = (REGIA.SCENE[sceneId] || {}).atti || {};
    const o = (scelte || []).findIndex((s) => s && s.t === testo);
    return (o >= 0 && r[o]) || attoDi(testo);
  }

  /* ---------- puro: dove stanno le figure ---------- */
  /* n eroi a sinistra, su due file da quattro in su; piccoli = quanto si rimpiccioliscono per starci */
  function posti(n) {
    const due = n > 3, perFila = due ? Math.ceil(n / 2) : n, out = [];
    for (let i = 0; i < n; i++) {
      const dietro = due && i % 2 === 1, k = due ? i >> 1 : i;
      out.push({ x: Math.round((n === 1 ? 24 : 9 + (k + (dietro ? 0.5 : 0)) * (36 / Math.max(1, perFila - (due ? 0.5 : 1)))) * 10) / 10, z: dietro ? 0.2 : 0.04 });
    }
    return out;
  }
  /* punto del disegno (centesimi) -> punto del palco: il fondo riempie il palco e quello che avanza ai lati è tagliato */
  const sulPalco = (x, largo, alto, formato) => 50 + (x - 50) * Math.max(1, (alto * (formato || 16 / 9)) / largo);
  const misuraGruppo = (n) => (n <= 3 ? 1 : n <= 5 ? 0.86 : 0.74);
  /* profondità -> quota dei piedi e grandezza */
  const SUOLO = 26; // quanto sale il pavimento da davanti a in fondo, in centesimi del palco
  const quota = (z, suolo) => 6 + z * (suolo || SUOLO);
  const grande = (z) => 1 - z * 0.62;

  /* ---------- puro: il copione dell'azione ----------
     Passi in ordine: t = quando parte, ms = quanto dura. chi: 'gruppo' | 'attore' | 'altri' | 'npc' | 'palco'. */
  function copione(atto, ok, luogo, base) {
    const npc = luogo.npc, p = luogo.punto, P = [];
    const muovi = (t, chi, x, z, ms, piu) => P.push({ t, ms, chi, a: { x, z, ...(piu || {}) } });
    const segno = (t, chi, fx, ms) => P.push({ t, ms: ms || 700, chi, fx });
    const accanto = npc.x - 22;
    switch (atto) {
      case 'dietro':
        /* in fila, più lontano di lui: spariscono dietro la sua figura e riappaiono dall'altra parte */
        muovi(200, 'gruppo', npc.x - 30, npc.z + 0.2, 1100, { passo: 1 });
        muovi(1350, 'gruppo', ok ? 112 : npc.x - 6, npc.z + 0.22, ok ? 2100 : 1000, { passo: 1, scarto: 260 });
        if (!ok) { segno(2500, 'npc', 'si-volta', 900); segno(2650, 'palco', 'allarme', 900); }
        break;
      case 'davanti':
        muovi(200, 'gruppo', npc.x - 26, Math.max(0, npc.z - 0.16), 1100, { passo: 1 });
        muovi(1350, 'gruppo', ok ? 112 : npc.x - 14, Math.max(0, npc.z - 0.16), ok ? 2200 : 1000, { passo: 1, scarto: 240 });
        segno(1700, 'npc', ok ? 'segue' : 'si-volta', 1200);
        if (!ok) segno(2400, 'palco', 'allarme', 900);
        break;
      case 'fila':
        muovi(200, 'gruppo', npc.x - 8, 0.34, 1700, { passo: 1, scarto: 420 });
        muovi(2300, 'gruppo', ok ? 112 : npc.x, 0.42, 1500, { passo: 1, scarto: 300 });
        if (!ok) segno(2700, 'palco', 'allarme', 900);
        break;
      case 'nasconde':
        muovi(150, 'gruppo', 4, 0.3, 1000, { passo: 1, scarto: 120, stretti: 1 });
        segno(1100, 'gruppo', 'abbassa', 2400); segno(1100, 'palco', 'buio', 2600);
        segno(1700, 'npc', ok ? 'segue' : 'si-volta', 1200);
        if (!ok) segno(2300, 'palco', 'allarme', 900);
        break;
      case 'fugge':
        muovi(150, 'gruppo', -24, 0.1, 1500, { passo: 1, verso: -1, scarto: 110 });
        segno(300, 'npc', 'segue', 1200);
        if (!ok) segno(1300, 'palco', 'allarme', 900);
        break;
      case 'lascia':
        segno(150, 'attore', 'no', 700);
        muovi(950, 'gruppo', -6, 0.02, 1700, { passo: 1, verso: -1, scarto: 160 });
        if (!ok) segno(1300, 'palco', 'allarme', 900);
        break;
      case 'va':
        muovi(150, 'gruppo', 60, 0.86, 2700, { passo: 1, spalle: 1, scarto: 200, stretti: 1, svanisce: ok ? 1 : 0 });
        if (!ok) segno(2300, 'palco', 'allarme', 900);
        break;
      case 'avvicina':
        muovi(150, 'attore', accanto + 6, npc.z + 0.02, 1100, { passo: 1 });
        muovi(500, 'altri', null, null, 900, { avanti: 7, passo: 1 });
        segno(1400, 'npc', ok ? 'annuisce' : 'si-volta', 1100);
        if (!ok) segno(1900, 'palco', 'allarme', 800);
        break;
      case 'parla':
        muovi(150, 'attore', accanto, npc.z + 0.04, 900, { passo: 1 });
        segno(1150, 'attore', 'parla', 1100);
        segno(2200, 'npc', ok ? 'annuisce' : 'no', 1200);
        break;
      case 'colpisce':
        muovi(100, 'attore', accanto + 4, npc.z + 0.03, 420, { passo: 1 });
        segno(560, 'palco', 'botta', 520);
        segno(600, 'npc', ok ? 'indietreggia' : 'segue', 800);
        if (!ok) { muovi(900, 'attore', accanto - 14, 0.06, 420); segno(1000, 'palco', 'allarme', 900); }
        muovi(700, 'altri', null, null, 700, { avanti: 9, passo: 1 });
        break;
      case 'brucia':
        muovi(150, 'attore', p.x - 10, p.z * 0.6, 1000, { passo: 1 });
        segno(1200, 'attore', 'china', 900); segno(1500, 'palco', 'fiamma', 2300);
        if (!ok) segno(2300, 'palco', 'allarme', 900);
        break;
      case 'aspetta':
        segno(200, 'gruppo', 'respira', 3200); segno(200, 'palco', 'tempo', 3200);
        if (!ok) segno(2300, 'palco', 'allarme', 900);
        break;
      default: /* esamina */
        muovi(150, 'attore', p.x - 9, p.z * 0.75, 1200, { passo: 1, spalle: p.z > 0.4 ? 1 : 0 });
        segno(1450, 'attore', 'china', 1500); segno(1500, 'palco', ok ? 'trova' : 'allarme', 1500);
    }
    return P;
  }
  const durata = (P, n) => Math.max(...P.map((x) => x.t + x.ms + ((x.a && x.a.scarto) || 0) * Math.max(0, n - 1)), 0) + 350;

  const PUBBLICO = { ATTI, attoDi, attoScelta, posti, misuraGruppo, copione, durata, quota, grande, sulPalco };
  if (node) { module.exports = PUBBLICO; return; }

  /* ---------- palco ---------- */
  const doc = root.document, esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ridotto = () => root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const spento = /[?&]storia=ferma(&|$)/.test(root.location.search);
  const acceso = () => !spento && doc.documentElement.dataset.ui === 'aaa';
  const url = (f) => 'art/' + f + '.webp';
  let palco = null, vista = null, chiaveScena = '', chiaveEsito = '', timer = [], scritto = 0, parlaT = 0;

  function crea() {
    palco = doc.createElement('section');
    palco.id = 'teatro'; palco.setAttribute('aria-label', 'La scena');
    palco.innerHTML = '<div class="te-camera"><div class="te-fondo"></div><div class="te-nebbia"></div><div class="te-figure"></div></div><div class="te-luce"></div><div class="te-dida" aria-live="polite"></div>';
    palco.addEventListener('click', tocco);
    doc.body.append(palco);
  }
  const $ = (s) => palco.querySelector(s);

  function figuraHtml(f) {
    const im = (l, c) => `<img class="te-im ${c}" src="${esc(url(l))}" alt="" draggable="false">`;
    return `<div class="te-fig ${f.npc ? 'te-npc' : 'te-eroe'}${f.busto ? ' te-busto' : ''}${f.buio ? ' te-scuro' : ''}" data-k="${esc(f.k)}" style="--alto:${f.alto}">
      <i class="te-ombra"></i><div class="te-corpo">${im(f.fronte, 'te-fr')}${f.retro ? im(f.retro, 'te-re') : ''}</div>${f.nome && !f.npc ? `<span class="te-nome">${esc(f.nome)}<i style="--v:${f.vita}"></i></span>` : ''}</div>`;
  }
  /* mette una figura in un posto; ms 0 = subito */
  function metti(el, x, z, ms, o) {
    o = o || {};
    el.style.transitionDuration = ms + 'ms';
    el.style.left = x + '%'; el.style.bottom = (el.classList.contains('te-busto') ? -2 : quota(z, vista && vista.suolo)) + '%';
    el.style.setProperty('--g', el.classList.contains('te-busto') ? 1 : grande(z));
    el.style.zIndex = el.classList.contains('te-busto') ? 98 : Math.round(90 - z * 80);
    if (o.verso !== undefined) el.classList.toggle('te-gira', o.verso < 0);
    if (o.spalle !== undefined) el.classList.toggle('te-spalle', !!o.spalle);
    el.classList.toggle('te-via', !!o.svanisce);
    el._x = x; el._z = z;
  }
  function luogo() {
    const r = REGIA.SCENE[vista.scena] || {}, busto = vista.npc && !vista.npc.intera;
    /* se la regia dice «disegno», le misure valgono sul fondo dipinto: cambiano quando il palco si allarga */
    const cine = palco.classList.contains('te-cinema'), W = cine ? root.innerWidth : palco.clientWidth, H = cine ? root.innerHeight : palco.clientHeight;
    const p = (q) => (r.disegno ? { ...q, x: Math.max(8, Math.min(94, sulPalco(q.x, W, H))) } : { ...q });
    return { npc: r.npc ? p(r.npc) : { x: 76, z: busto ? 0 : 0.2 }, punto: r.punto ? p(r.punto) : { x: 58, z: 0.5 }, busto };
  }
  function disponi(ms) {
    const L = luogo(), el = [...palco.querySelectorAll('.te-eroe')], pp = posti(el.length);
    el.forEach((e, i) => { metti(e, pp[i].x, pp[i].z, ms, { verso: 1, spalle: 0 }); e.classList.remove('te-passo'); });
    const n = $('.te-npc'); if (n) metti(n, L.npc.x, L.npc.z, ms, {});
  }
  function montaScena() {
    ferma();
    $('.te-fondo').innerHTML = vista.fondo ? `<img src="${esc(vista.fondo)}" alt="" draggable="false">` : '';
    palco.classList.toggle('te-bordo', !!vista.bordo);
    palco.classList.toggle('te-folla', vista.eroi.length > 5);
    const g = misuraGruppo(vista.eroi.length);
    let h = vista.eroi.map((e) => figuraHtml({ ...e, alto: Math.round(e.alto * 36 * g * 10) / 10 })).join('');
    if (vista.npc) h += figuraHtml({ ...vista.npc, npc: true, busto: !vista.npc.intera, fronte: vista.npc.file, k: 'npc' });
    const L = luogo();
    if (vista.ambiente) h += `<button type="button" class="te-punto" aria-label="Guarda meglio" style="left:${L.punto.x}%;bottom:${quota(L.punto.z, vista.suolo) + 4}%"></button>`;
    $('.te-figure').innerHTML = h;
    disponi(0); didascalia('');
  }

  /* ---------- parole ---------- */
  function didascalia(testo, nome, lento) {
    const d = $('.te-dida'); root.clearInterval(scritto); root.clearTimeout(parlaT);
    palco.classList.remove('te-parla');
    if (!testo) { d.innerHTML = ''; d.classList.remove('on'); return; }
    d.innerHTML = (nome ? `<b>${esc(nome)}</b>` : '') + '<p></p>'; d.classList.add('on');
    const p = d.querySelector('p'), fine = () => { root.clearInterval(scritto); p.textContent = testo; palco.classList.remove('te-parla'); };
    if (!lento || ridotto()) return fine();
    /* il testo intero c'è da subito, trasparente: così il riquadro non cresce mentre si scrive */
    p.innerHTML = '<span></span><span class="te-resto"></span>';
    const [a, b] = p.children, t0 = root.performance.now(); b.textContent = testo; palco.classList.add('te-parla');
    scritto = root.setInterval(() => { const n = Math.floor((root.performance.now() - t0) / 34); a.textContent = testo.slice(0, n); b.textContent = testo.slice(n); if (n >= testo.length) fine(); }, 50);
  }
  function parla(nome, testo) { if (palco && vista && testo) { didascalia(testo, nome, true); } }
  function tocco(e) {
    if (palco.classList.contains('te-cinema')) return chiudi();
    if (e.target.closest('.te-punto')) return didascalia(vista.ambiente, '', true);
    if (e.target.closest('.te-npc') && vista.battuta) return parla(vista.battuta.nome, vista.battuta.testo);
    if ($('.te-dida').classList.contains('on')) didascalia('');
  }

  /* ---------- azione ---------- */
  const dopo = (ms, f) => timer.push(root.setTimeout(f, ms));
  function ferma() {
    timer.forEach(root.clearTimeout); timer = [];
    if (palco) palco.className = palco.className.split(' ').filter((c) => c === 'te-bordo').join(' ');
    doc.body.classList.remove('te-recita');
  }
  function esegui(passo, attore) {
    const eroi = [...palco.querySelectorAll('.te-eroe')], npc = $('.te-npc');
    const chi = passo.chi === 'gruppo' ? eroi : passo.chi === 'attore' ? [attore] : passo.chi === 'altri' ? eroi.filter((x) => x !== attore) : passo.chi === 'npc' ? [npc] : [palco];
    /* apre la fila chi è già davanti */
    const avanti = passo.a && passo.a.verso < 0 ? -1 : 1;
    chi.filter(Boolean).sort((a, b) => avanti * ((b._x || 0) - (a._x || 0))).forEach((el, i) => {
      if (passo.fx) { const c = 'fx-' + passo.fx; el.classList.remove(c); void el.offsetWidth; el.classList.add(c); dopo(passo.ms, () => el.classList.remove(c)); return; }
      const a = passo.a, n = chi.length;
      dopo((a.scarto || 0) * i, () => {
        /* il gruppo non finisce tutto nello stesso punto: ognuno tiene la sua distanza */
        const largo = a.stretti ? 6 : 9, x = a.x == null ? el._x + a.avanti : a.x + (n < 2 || a.x > 100 || a.x < 0 ? 0 : -i * largo * avanti);
        if (a.passo) { el.classList.add('te-passo'); dopo(passo.ms, () => el.classList.remove('te-passo')); }
        metti(el, x, a.z == null ? el._z : a.z, passo.ms, a);
      });
    });
  }
  function recita() {
    const e = vista.esito;
    const attore = [...palco.querySelectorAll('.te-eroe')].find((x) => x.dataset.k === e.chi) || $('.te-eroe');
    if (!attore) return;
    palco.classList.add('te-cinema');
    const P = copione(e.atto, e.ok, luogo());
    doc.body.classList.add('te-recita');
    didascalia(e.scelta);
    /* il palco si allarga prima, l'azione parte appena c'è spazio */
    const via = 520;
    P.forEach((p) => dopo(via + p.t, () => esegui(p, attore)));
    dopo(via + durata(P, vista.eroi.length) + 500, chiudi);
  }
  function chiudi() { ferma(); palco.classList.add('te-fatto'); didascalia(''); disponi(700); }
  /* il dado si guarda fino in fondo: l'azione parte quando il suo velo si chiude */
  function quandoLibero(chiave) {
    const ov = doc.getElementById('ov');
    if (chiave !== chiaveEsito) return;
    if ((ov && ov.classList.contains('on')) || doc.querySelector('.es4-velo')) return void root.setTimeout(() => quandoLibero(chiave), 120);
    recita();
  }

  /* v = null (niente storia sullo schermo) oppure { scena, fondo, bordo, eroi, npc, battuta, ambiente, esito } */
  function aggiorna(v) {
    if (!v || !acceso()) {
      if (palco) { ferma(); palco.hidden = true; }
      doc.body.classList.remove('con-teatro'); return;
    }
    if (!palco) crea();
    const primo = !vista; vista = v; palco.hidden = false; doc.body.classList.add('con-teatro');
    const ks = [v.scena, v.fondo, v.eroi.map((e) => e.k + e.fronte).join()].join('|');
    if (ks !== chiaveScena) {
      const cambia = chiaveScena.split('|')[0] !== v.scena;
      chiaveScena = ks; montaScena(); if (cambia) chiaveEsito = '';
      if (!primo && !ridotto()) palco.classList.add('te-entra');
    }
    v.eroi.forEach((e) => { const i = palco.querySelector(`.te-eroe[data-k="${root.CSS.escape(e.k)}"] .te-nome i`); if (i) i.style.setProperty('--v', e.vita); });
    const ke = v.esito ? v.scena + '|' + v.esito.scelta : '';
    if (ke !== chiaveEsito) {
      chiaveEsito = ke;
      /* aprendo la pagina su un esito già letto non si recita di nuovo */
      if (ke && !primo && !ridotto()) root.setTimeout(() => quandoLibero(ke), 60);
    }
  }
  root.SQ_TEATRO = { ...PUBBLICO, aggiorna, parla, acceso };
})(typeof window !== 'undefined' ? window : globalThis);
