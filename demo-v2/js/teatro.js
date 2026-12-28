/* Il Baratro — teatro della storia: fondo dipinto, personaggio, gruppo di chi gioca; recita la scelta del tavolo.
   Sta fuori da #app, che si riscrive a ogni tocco. Legge soltanto lo stato: in rete non passa niente.
   Regia scena per scena in js/content/teatro_v2.js, stanze in js/content/quadri_v2.js, passi in js/passi.js; spiegazione in docs/superpowers/specs/2026-12-26-teatro-storia-design.md */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const REGIA = node ? require('./content/teatro_v2.js') : root.SQ_TEATRO_V2;
  const QUADRI = node ? require('./content/quadri_v2.js') : root.SQ_QUADRI, PASSI = node ? require('./passi.js') : root.SQ_PASSI, GAMBE = node ? null : root.SQ_GAMBE;

  /* ---------- puro: dal testo della scelta all'azione ---------- */
  /* l'ordine conta: «passate dietro» prima di «passate», «restate nascosti» prima di «restate» */
  const VERBI = [
    ['dietro', /\b(pass\w+|sgusci\w+|scivol\w+|aggira\w*)\b.*\b(dietro|alle spalle|alle sue spalle|di lato)\b|^aggirat/i],
    ['davanti', /\bpass(ate|a)\b.*\b(davanti|a testa alta|accanto|in mezzo)\b/i],
    ['nasconde', /nascond|nascost|^spia|fingetevi|^coprite/i],
    ['fila', /uno alla volta|in fila|senza (un )?rumore/i],
    ['fugge', /\bfugg|scappat|ritirat|dal retro|allontanat/i],
    ['brucia', /^(bruciat|accendet|riaccendet|date fuoco)/i],
    ['va', /^andate (?!via|vene)/i],
    ['esamina', /^tornate a guardare/i],
    ['aspetta', /^lasciate che\b/i],
    ['colpisce', /^(colpi|attacc|affront|combatt|spacc|spezz|rompet|abbatt|impugn|sfidat|strapp|tagliat|distrugg|tirate(gli|le)?\b(?! dritto)|fermatel|bloccat|intervenit|rovesciat|lanciat)/i],
    ['lascia', /^(lasciat|evitat|ignorat|uscit|tornat|voltat|rinviat|andate|andatevene|risalit)/i],
    ['va', /^(scendet|proseguit|seguit|salit|entrat|attraversat|avanzat|camminat|guadat|esplorat|tirate dritto|passat)/i],
    ['avvicina', /^(avvicinat|accettat|stringet|offri|aiutat|date|dategli|slegat|curat|abbracci|consegnat|portat|sedet)/i],
    ['aspetta', /^(aspettat|restat|dormit|vegliat|tacet|ascoltat|non |resistet|riposat|contat|pensat)/i],
    ['parla', /^(rifiut|chiedet|dite|dit|parlat|rispondet|raccontat|provate a parlar|ringraziat|promettet|giurat|chiamat|gridat|pronunciat|recitat|interrogat|spiegat|convincet|salutat|mentit|accusat|cantat|ordinat|provate a)/i]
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

  /* ---------- puro: il luogo ---------- */
  /* tutto quello che serve per recitare in una scena: pavimento, chi c'è, che cosa si guarda, da dove si entra e si esce */
  function luogoDi(sceneId, disegno) {
    const q = QUADRI.quadro(disegno), r = REGIA.SCENE[sceneId] || {}, pav = PASSI.pavimento(q), npc = r.npc || q.npc, punto = r.punto || q.punto || (q.vicino ? [60, 58] : [npc[0], pav.vicino(npc)[1] - 14]);
    /* le tavole vecchie hanno il bordo di carta, che resta fuori dallo schermo: nessuno ci cammina */
    const orlo = q.orlo !== undefined ? q.orlo : /^(sfondo|cap)_/.test(disegno) ? 0.07 : 0;
    return { orlo, q, pav, npc, punto, piede: pav.vicino([punto[0] - 3, Math.max(punto[1] + 4, q.vicino ? 118 : 0)]), entrata: q.entrata, avanti: q.avanti };
  }
  /* i più bassi davanti, così si vedono tutti */
  function postiEroi(L, eroi) {
    const p = PASSI.posti(L.pav, L.q.gruppo, eroi.length, L.q.vicino ? 0.62 : 1).sort((a, b) => b[1] - a[1]), out = {};
    eroi.map((e, i) => ({ ...e, i })).sort((a, b) => a.metri - b.metri || a.i - b.i).forEach((e, i) => { out[e.k] = p[i]; });
    return out;
  }
  /* dove guarda chi sta fermo in p: a destra o a sinistra, e di spalle se quello che guarda è ben più in fondo.
     Di spalle solo chi è più vicino a noi (davanti = true): degli altri si vede la faccia */
  function sguardo(L, p, verso, davanti) {
    const A = L.pav.mondo(p), B = L.pav.mondo(verso), dx = B[0] - A[0], dz = B[1] - A[1];
    return { gira: dx < -0.15, spalle: !!davanti && dz > 1 && Math.abs(dx) < dz * 1.3 };
  }

  /* dove si ferma chi cammina verso p: sul pavimento, e non addosso a chi c'è già (altri = i loro piedi) */
  function libero(L, p, altri) {
    const sotto = 98 - L.orlo * 100, q = L.pav.vicino([p[0], Math.min(p[1], sotto)]), dist = (a) => Math.min(...altri.map((o) => L.pav.metri(a, o)), Infinity); if (dist(q) >= 0.45) return q;
    let meglio = q, d0 = dist(q);
    for (let g = 0; g < 40; g++) { const r = 0.5 + Math.floor(g / 8) * 0.35, a = (g % 8) * (Math.PI / 4), w = L.pav.accanto(q, Math.cos(a) * r, Math.sin(a) * r), d = w[1] > sotto ? 0 : dist(w); if (d >= 0.45) return w; if (d > d0) { d0 = d; meglio = w; } }
    return meglio;
  }
  /* chi c'è sotto il dito in p: conta il corpo, non il riquadro trasparente del disegno. figure = [{ k, p, metri }] */
  function sotto(L, p, figure) {
    return figure.filter((f) => { const h = (L.pav.alta(f.p[1]) * f.metri) / PASSI.UOMO; return Math.abs(p[0] - f.p[0]) < Math.max(1.6, (h * 0.17) / PASSI.FORMATO) && p[1] < f.p[1] + 1 && p[1] > f.p[1] - h; }).sort((a, b) => b.p[1] - a.p[1])[0] || null;
  }

  /* ---------- puro: il copione dell'azione ----------
     eroi = [{ k, p }] con la posizione di adesso; attore = la k di chi agisce.
     Passi in ordine: t = quando parte, ms = quanto dura; chi = k di un eroe | 'npc' | 'palco'; via = strada sul pavimento oppure fx = gesto. */
  const CORSA = 3.6, PASSO = 1.9; // metri al secondo
  function copione(atto, ok, L, eroi, attore) {
    const P = [], qui = {}, ora = {}, pav = L.pav, npc = pav.vicino(L.npc);
    eroi.forEach((e) => { qui[e.k] = e.p; ora[e.k] = 0; });
    const segno = (t, chi, fx, ms) => P.push({ t, ms: ms || 700, chi, fx });
    function cammina(k, dove, o) {
      o = o || {};
      const via = pav.percorso(qui[k], dove), l = pav.lunga(via);
      const ms = Math.round(Math.max(380, Math.min(o.max || 2600, (l / (o.corre ? CORSA : PASSO)) * 1000)));
      const t = Math.max(ora[k], o.t || 0);
      if (l > 0.05) { P.push({ t, ms, chi: k, via, corre: !!o.corre, svanisce: !!o.esce }); ora[k] = t + ms; } else ora[k] = t;
      qui[k] = dove; return ora[k];
    }
    /* apre la fila chi è già più vicino alla meta */
    const fila = (meta) => eroi.map((e) => e.k).sort((a, b) => pav.metri(qui[a], meta) - pav.metri(qui[b], meta));
    const altri = eroi.map((e) => e.k).filter((k) => k !== attore), n = eroi.length;
    const verso = (k, meta, quota) => { const A = pav.mondo(qui[k]), B = pav.mondo(meta); return pav.vicino(pav.disegno([A[0] + (B[0] - A[0]) * quota, A[1] + (B[1] - A[1]) * quota])); };
    /* un posto libero vicino a lui: prima di fianco e verso di noi, così chi agisce si vede */
    const accantoA = (posti) => posti.map(([x, z]) => pav.accanto(npc, x, z)).find((p) => altri.every((k) => pav.metri(qui[k], p) > 0.6)) || pav.accanto(npc, ...posti[0]);
    const allarme = (t) => segno(t, 'palco', 'allarme', 900);
    const ritardo = (ms) => Math.min(ms, 2100 / Math.max(1, n - 1)); // in otto non si aspetta il doppio
    const passaggio = (fondo, scarto) => {
      const prima = pav.accanto(npc, -1, fondo), oltre = pav.accanto(npc, 1, fondo); let t = 0;
      fila(prima).forEach((k, i) => {
        cammina(k, ok ? prima : pav.accanto(npc, -1 - i * 0.55, fondo - (i % 2) * 0.4), { t: 150 + i * ritardo(scarto), max: 1900 });
        if (ok) { cammina(k, oltre, { max: 1300 }); cammina(k, L.avanti, { esce: 1, max: 1700 }); }
        t = i ? t : ora[k];
      });
      return t; // quando il primo gli è accanto
    };
    let t;
    switch (atto) {
      case 'dietro': /* più in fondo di lui: la sua figura li copre mentre passano */
        t = passaggio(0.9, 420); if (!ok) { segno(t, 'npc', 'si-volta', 900); allarme(t + 150); }
        break;
      case 'davanti':
        t = passaggio(-0.9, 380); segno(Math.max(300, t - (ok ? 2600 : 200)), 'npc', ok ? 'segue' : 'si-volta', 1200); if (!ok) allarme(t + 200);
        break;
      case 'fila':
        fila(L.avanti).forEach((k, i) => {
          if (ok) cammina(k, L.avanti, { t: 150 + i * ritardo(620), esce: 1, max: 3200 });
          else cammina(k, verso(k, L.avanti, Math.max(0.15, 0.6 - i * 0.12)), { t: 150 + i * ritardo(420), max: 1800 });
        });
        if (!ok) allarme(2000);
        break;
      case 'nasconde': {
        const angolo = L.q.riparo || L.q.pav.map((p) => pav.vicino(p)).sort((a, b) => pav.metri(b, npc) - pav.metri(a, npc))[0];
        const p = PASSI.posti(pav, angolo, n, 0.6);
        fila(angolo).forEach((k, i) => { const f = cammina(k, p[i], { t: 100 + i * 90, corre: 1, max: 1500 }); segno(f, k, 'abbassa', 2400); });
        segno(1200, 'palco', 'buio', 2600); segno(1900, 'npc', ok ? 'segue' : 'si-volta', 1200); if (!ok) allarme(2500);
        break;
      }
      case 'fugge':
        fila(L.entrata).forEach((k, i) => cammina(k, L.entrata, { t: 100 + i * 130, corre: 1, esce: 1, max: 2200 }));
        segno(300, 'npc', 'segue', 1200); if (!ok) allarme(1100);
        break;
      case 'lascia':
        segno(100, attore, 'no', 700);
        fila(L.entrata).forEach((k, i) => cammina(k, L.entrata, { t: 850 + i * ritardo(240), esce: 1, max: 2800 }));
        if (!ok) allarme(1500);
        break;
      case 'va':
        fila(L.avanti).forEach((k, i) => cammina(k, ok ? L.avanti : verso(k, L.avanti, 0.65), { t: 100 + i * ritardo(300), esce: ok, max: 3400 }));
        if (!ok) allarme(2000);
        break;
      case 'avvicina':
        t = cammina(attore, accantoA([[-0.9, -0.3], [0.9, -0.3], [-1, 0.3]]), { t: 150 });
        altri.forEach((k, i) => cammina(k, verso(k, npc, 0.32), { t: 600 + i * 120, max: 1400 }));
        segno(t + 100, 'npc', ok ? 'annuisce' : 'si-volta', 1100); if (!ok) allarme(t + 500);
        break;
      case 'parla':
        t = cammina(attore, accantoA([[-1.2, -0.4], [1.2, -0.4], [-1.3, 0.3], [1.1, 0.4]]), { t: 150 });
        segno(t + 80, attore, 'parla', 1100); segno(t + 1150, 'npc', ok ? 'annuisce' : 'no', 1200);
        break;
      case 'colpisce':
        t = cammina(attore, accantoA([[-0.8, -0.2], [0.8, -0.2], [-0.9, 0.3]]), { t: 100, corre: 1, max: 1300 });
        segno(t, 'palco', 'botta', 520); segno(t + 40, 'npc', ok ? 'indietreggia' : 'segue', 800);
        altri.forEach((k, i) => cammina(k, verso(k, npc, 0.4), { t: t + 60 + i * 90, corre: 1, max: 900 }));
        if (!ok) { cammina(attore, verso(attore, eroi.find((e) => e.k === attore).p, 0.6), { t: t + 350, corre: 1 }); allarme(t + 400); }
        break;
      case 'brucia':
        t = cammina(attore, L.piede, { t: 150 }); segno(t + 50, attore, 'china', 900); segno(t + 350, 'palco', 'fiamma', 2300); if (!ok) allarme(t + 1200);
        break;
      case 'aspetta':
        eroi.forEach((e) => segno(200, e.k, 'respira', 3200)); segno(200, 'palco', 'tempo', 3200); if (!ok) allarme(2300);
        break;
      default: /* esamina */
        t = cammina(attore, L.piede, { t: 150 }); segno(t + 50, attore, 'china', 1500); segno(t + 100, 'palco', ok ? 'trova' : 'allarme', 1500);
    }
    return P.sort((x, y) => x.t - y.t);
  }
  const durata = (P) => Math.max(...P.map((x) => x.t + x.ms), 0) + 350;

  const PUBBLICO = { ATTI, attoDi, attoScelta, luogoDi, postiEroi, sguardo, libero, sotto, copione, durata };
  if (node) { module.exports = PUBBLICO; return; }

  /* ---------- palco ---------- */
  const doc = root.document, esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ridotto = () => root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const spento = /[?&]storia=ferma(&|$)/.test(root.location.search);
  const acceso = () => !spento && doc.documentElement.dataset.ui === 'aaa';
  const url = (f) => 'art/' + f + '.webp';
  let palco = null, vista = null, chiaveScena = '', chiaveEsito = '', timer = [], scritto = 0, parlaT = 0;
  let manda = () => {}, scelto = null; // scelto = quale dei miei eroi cammina
  let L = null, figure = new Map(), W = 0, H = 0, giro = 0, prima = 0;
  const cam = { x: 50, y: 60, z: 1, ax: 50, ay: 60, az: 1 }; // dove guarda adesso e dove sta andando

  function crea() {
    palco = doc.createElement('section');
    palco.id = 'teatro'; palco.setAttribute('aria-label', 'La scena');
    palco.innerHTML = '<div class="te-camera"><div class="te-mondo"><div class="te-fondo"></div><div class="te-figure"></div></div><div class="te-nebbia"></div><div class="te-primo"></div></div><div class="te-luce"></div><button type="button" class="te-apri"></button><div class="te-dida" aria-live="polite"></div>';
    palco.addEventListener('click', tocco); esplora(false);
    doc.body.append(palco);
    new root.ResizeObserver(() => { if (L && !palco.hidden) { inquadra(true); figure.forEach(posa); muovi(); } }).observe(palco);
  }
  const $ = (s) => palco.querySelector(s);

  /* ---------- figure nel luogo ---------- */
  function figuraHtml(f) {
    const im = (l, c) => `<img class="te-im ${c}" src="${esc(url(l))}" alt="" draggable="false">`, tutte = (c) => im(f.fronte, 'te-fr') + (f.retro ? im(f.retro, 'te-re') : '') + (f.parla ? im(f.parla, 'te-pa') : '');
    if (f.busto) return `<div class="te-fig te-npc te-busto${f.buio ? ' te-scuro' : ''}" style="--alto:${f.alto}"><div class="te-corpo">${tutte()}</div></div>`;
    return `<div class="te-fig ${f.npc ? 'te-npc' : 'te-eroe'}${f.provvisoria ? ' te-sagoma' : f.buio ? ' te-scuro' : ''}" data-k="${esc(f.k)}"${f.colore ? ` style="--colore:${f.colore}"` : ''}><i class="te-piedi"></i><div class="te-stesa">${tutte()}</div><div class="te-corpo"><div class="te-giro">${tutte()}</div></div>${f.nome && !f.npc ? `<span class="te-nome">${esc(f.nome)}<i style="--v:${f.vita}"></i></span>` : ''}</div>`;
  }
  /* mette la figura dove dicono i suoi piedi: grandezza, luce e ombra vengono dal posto */
  function posa(f) {
    const [x, y] = f.p, alta = (L.pav.alta(y) * f.metri) / PASSI.UOMO, k = alta / f.base, s = f.el.style;
    s.transform = `translate3d(${(x * W) / 100}px,${(y * H) / 100}px,0) translate(-50%,-97%) scale(${k.toFixed(4)})`;
    s.setProperty('--g', k.toFixed(3)); s.zIndex = Math.round(y * 10);
    const c = PASSI.chiarore(L.pav, f.p, L.q.luci, L.q.base), b = Math.round(c.luce * 20) / 20, w = Math.round(c.caldo * 20) / 20;
    if (f.b !== b || f.w !== w) { f.b = b; f.w = w; s.setProperty('--lume', b); s.setProperty('--caldo', w); }
    if (!f.stesa) return;
    /* l'ombra è la figura stessa stesa a terra, dalla parte opposta alla luce più vicina */
    const [vx, vy] = c.da ? PASSI.ombra(L.pav, f.p, c.da, f.metri) : [6 * (alta / 50), 2.5 * (alta / 50)], h = (alta * H) / 100;
    f.stesa.style.transform = `matrix(${f.gira ? -1 : 1},0,${((-vx * W) / 100 / h).toFixed(3)},${((-vy * H) / 100 / h).toFixed(3)},0,0)`;
    f.stesa.style.opacity = Math.min(0.8, 0.5 + c.forte * 0.6).toFixed(2);
  }
  function guarda(f, o) {
    if (o.gira !== undefined) { f.gira = o.gira; f.el.classList.toggle('te-gira', o.gira); }
    if (o.spalle !== undefined) f.el.classList.toggle('te-spalle', !!o.spalle);
  }
  const versoChi = () => (vista.npc || (REGIA.SCENE[vista.scena] || {}).npc ? L.npc : L.punto);
  function mira(f) { if (f.k !== 'npc') guarda(f, sguardo(L, f.p, versoChi(), davanti(f))); posa(f); }
  /* un terzo del gruppo, i più vicini a chi guarda */
  const davanti = (f) => { const e = [...figure.values()].filter((x) => x.k !== 'npc'); return e.filter((x) => x !== f && (x.meta || x.p)[1] > f.p[1]).length < Math.floor((e.length + 1) / 3); };

  /* ---------- camera ---------- */
  function inquadra(subito) {
    const largo = palco.clientWidth, alto = palco.clientHeight; if (!largo) return;
    const w = Math.max(largo, alto * PASSI.FORMATO), h = w / PASSI.FORMATO;
    if (Math.abs(w - W) > 0.5) { W = w; H = h; const m = $('.te-mondo').style; m.width = w + 'px'; m.height = h + 'px'; }
    if (subito) { cam.x = cam.ax; cam.y = cam.ay; cam.z = cam.az; }
    /* le tavole vecchie hanno il bordo di carta: non si esce mai dal disegno */
    const orlo = L.orlo, z = Math.max(cam.z, 1 / (1 - 2 * orlo));
    const fermo = (c, lato, pieno) => { const a = lato - pieno * z * (1 - orlo), b = -pieno * z * orlo; return Math.max(a, Math.min(b, lato / 2 - (c / 100) * pieno * z)); };
    $('.te-mondo').style.transform = `translate3d(${fermo(cam.x, largo, W).toFixed(1)}px,${fermo(cam.y, alto, H).toFixed(1)}px,0) scale(${z.toFixed(4)})`;
  }
  const punta = (x, y, z) => { cam.ax = x; cam.ay = y; cam.az = z; };
  /* mentre si recita la camera sta sul gruppo e su chi ha davanti; da stretta sta sul luogo */
  function segui() {
    const vivi = [...figure.values()].filter((f) => !f.via_), cine = palco.classList.contains('te-cinema'), io = figure.get(scelto);
    if (!cine) {
      if (palco.classList.contains('te-esplora')) {
        /* a tutto schermo: chi cammina al centro, e le teste di tutti dentro se ci stanno */
        const su = Math.min(...vivi.map((f) => f.p[1] - (L.pav.alta(f.p[1]) * f.metri) / PASSI.UOMO)) - 4, giu = Math.max(...vivi.map((f) => f.p[1])) + 8, c = io || vivi[0];
        const vede = (palco.clientHeight / H) * 100, testa = c ? c.p[1] - L.pav.alta(c.p[1]) * 0.5 : 60;
        return punta(c ? c.p[0] : 50, giu - su <= vede ? (su + giu) / 2 : testa, 1);
      }
      /* chi ha già camminato resta al centro: il luogo scorre con lui */
      if (io && io.seguito && !io.via_ && !L.q.vicino) return punta(io.p[0], io.p[1] - L.pav.alta(io.p[1]) * 0.45, 1);
      /* al centro fra il più a sinistra e il più a destra, senza allontanarsi troppo da quello che il luogo mostra */
      const f0 = L.q.fuoco || 50, bordi = vivi.flatMap((f) => { const m = (L.pav.alta(f.p[1]) * f.metri) / PASSI.UOMO * 0.12; return [f.p[0] - m, f.p[0] + m]; });
      const mezzo = !L.q.vicino && bordi.length ? (Math.min(...bordi) + Math.max(...bordi)) / 2 : f0;
      return punta(Math.max(f0 - 9, Math.min(f0 + 9, mezzo)), 64, 1);
    }
    const mossi = vivi.filter((f) => f.strada), g = mossi.length ? mossi : vivi; if (!g.length) return punta(50, 60, 1);
    const x = g.reduce((s, f) => s + f.p[0], 0) / g.length, n = figure.get('npc'), tutti = n ? [...g, n] : g;
    if (L.q.vicino) return punta(x * 0.6 + L.npc[0] * 0.4, 66, 1.02);
    /* dalla testa più alta ai piedi più bassi, con un po' d'aria: nessuno resta tagliato */
    const su = Math.min(...tutti.map((f) => f.p[1] - (L.pav.alta(f.p[1]) * f.metri) / PASSI.UOMO)) - 5, giu = Math.max(...tutti.map((f) => f.p[1])) + 13;
    punta(x * 0.6 + L.npc[0] * 0.4, (su + giu) / 2, Math.max(1, Math.min(1.22, ((palco.clientHeight / H) * 100) / (giu - su))));
  }

  /* ---------- orologio: passi e camera ---------- */
  function muovi() { if (!giro && palco && !palco.hidden) { prima = root.performance.now(); giro = root.requestAnimationFrame(batti); } }
  function batti(t) {
    giro = 0; if (!vista || !L || palco.hidden) return;
    const dt = Math.min(80, t - prima); prima = t; let vivo = false;
    figure.forEach((f) => {
      const s = f.strada; if (!s) return;
      const q = Math.min(1, (t - s.t0) / s.ms); if (q < 0) { vivo = true; return; }
      /* parte e si ferma con dolcezza, in mezzo va a passo costante */
      const e = q < 0.15 ? (q * q) / 0.3 / 0.85 : q > 0.85 ? 1 - ((1 - q) * (1 - q)) / 0.3 / 0.85 : (q - 0.075) / 0.85, m = L.pav.aMetri(s.via, e * s.lunga);
      f.p = m.p;
      if (Math.hypot(m.dx, m.dz) > 0.05) guarda(f, { gira: Math.abs(m.sx) > 1.5 ? m.sx < 0 : f.gira, spalle: m.dz > Math.abs(m.dx) * 0.55 });
      f.el.classList.add('te-passo');
      f.verso = f.verso === undefined ? Math.abs(m.dx) : f.verso + (Math.abs(m.dx) / (Math.hypot(m.dx, m.dz) || 1) - f.verso) * 0.12;
      gambe(f, q < 1 && passoDi(f, e * s.lunga, s));
      if (s.svanisce) f.el.style.opacity = Math.min(1, (1 - q) * 4);
      if (q >= 1) { f.strada = null; f.el.classList.remove('te-passo', 'te-corre'); if (s.svanisce) f.via_ = true; else if (!s.resta) mira(f); if (s.poi) s.poi(); } else vivo = true;
      posa(f);
    });
    segui();
    const k = 1 - Math.exp(-dt / 420), d = Math.abs(cam.ax - cam.x) + Math.abs(cam.ay - cam.y) + Math.abs(cam.az - cam.z) * 60;
    if (d > 0.15) { cam.x += (cam.ax - cam.x) * k; cam.y += (cam.ay - cam.y) * k; cam.z += (cam.az - cam.z) * k; inquadra(); vivo = true; }
    if (vivo) giro = root.requestAnimationFrame(batti);
  }
  /* le gambe si muovono con la strada fatta, non con l'orologio: chi va piano fa passi lenti */
  const passoDi = (f, d, s) => GAMBE.passo(d, s.lunga, f.metri, Math.min(1, f.verso), f.el.classList.contains('te-corre'));
  function gambe(f, p) {
    const e = GAMBE && p && vista.eroi.find((x) => x.k === f.k), file = e && (f.el.classList.contains('te-spalle') && e.retro ? e.retro : e.fronte);
    let c = f.tela; if (e && !c) { c = f.tela = doc.createElement('canvas'); c.className = 'te-im te-ga'; f.el.querySelector('.te-corpo .te-giro').append(c); }
    const alta = (L.pav.alta(f.p[1]) * f.metri * H) / PASSI.UOMO / 100;
    f.el.classList.toggle('te-gambe', !!(e && GAMBE.disegna(c, file, alta * cam.z * Math.min(2, root.devicePixelRatio || 1), p.fase, p.apre)));
  }
  function avvia(f, via, ms, o) {
    o = o || {};
    f.strada = { via, lunga: L.pav.lunga(via), ms: Math.max(1, ms), t0: root.performance.now(), svanisce: o.svanisce, resta: o.resta, poi: o.poi };
    f.el.classList.toggle('te-corre', !!o.corre); muovi();
  }

  function montaScena(entra) {
    ferma(); L = luogoDi(vista.scena, vista.disegno); figure = new Map();
    const fondo = vista.fondo ? `<img src="${esc(vista.fondo)}" alt="" draggable="false">` : '';
    $('.te-fondo').innerHTML = fondo;
    palco.classList.toggle('te-folla', vista.eroi.length > 3);
    palco.classList.toggle('te-vicino', !!L.q.vicino);
    const busto = vista.npc && !vista.npc.intera;
    let h = vista.eroi.map((e) => figuraHtml(e)).join('');
    if (vista.npc && !busto) h += figuraHtml({ ...vista.npc, npc: true, fronte: vista.npc.file, k: 'npc' });
    /* i pezzi del disegno che stanno davanti a chi cammina: una porta, un tavolo */
    if (fondo) h += (L.q.davanti || []).map(([y, c]) => `<div class="te-davanti" style="z-index:${Math.round(y * 10)};clip-path:polygon(${c.map((p) => p[0] + '% ' + p[1] + '%').join()})">${fondo}</div>`).join('');
    if (vista.ambiente) h += `<button type="button" class="te-punto" aria-label="Guarda meglio" style="left:${L.punto[0]}%;top:${L.punto[1]}%"><i></i></button>`;
    $('.te-figure').innerHTML = h;
    $('.te-primo').innerHTML = busto ? figuraHtml({ ...vista.npc, busto: true, fronte: vista.npc.file }) : '';
    /* i disegni per camminare si chiedono subito: al primo tocco sono pronti */
    if (GAMBE && !L.q.vicino && !ridotto()) vista.eroi.forEach((e) => { GAMBE.pronta(e.fronte); if (e.retro) GAMBE.pronta(e.retro); });
    segui(); inquadra(true);
    const orlo = Math.max(...L.q.pav.map((p) => p[1])), pp = postiEroi(L, vista.eroi), nuova = (el, k, metri, p) => {
      const f = { el, k, metri, p, base: (L.pav.alta(orlo) * metri) / PASSI.UOMO, stesa: el.querySelector('.te-stesa'), gira: false };
      el.style.height = f.base + '%'; figure.set(k, f); return f;
    };
    vista.eroi.forEach((e, i) => {
      const q = !L.q.vicino && vista.passi[e.k]; nuova($(`.te-eroe[data-k="${root.CSS.escape(e.k)}"]`), e.k, e.metri, q ? L.pav.vicino(q) : pp[e.k]).arrivo = q ? q.join() : '';
    });
    vista.eroi.forEach((e, i) => {
      const f = figure.get(e.k); mira(f);
      if (!entra) return;
      /* si arriva da dove si entra, uno dopo l'altro */
      const via = L.pav.percorso(L.entrata, f.p); f.meta = f.p; f.p = L.entrata; f.el.style.opacity = 0;
      const poi = () => { if (figure.get(e.k) !== f || !f.meta) return; f.meta = null; f.el.style.opacity = ''; avvia(f, via, Math.max(700, Math.min(2300, (L.pav.lunga(via) / PASSO) * 1000))); };
      posa(f); dopo(250 + i * Math.min(300, 1500 / vista.eroi.length), poi);
    });
    const n = $('.te-figure .te-npc'); if (n) { const f = nuova(n, 'npc', vista.npc.metri || 1.75, L.pav.vicino(L.npc)); posa(f); }
    didascalia('');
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
    if (e.target.closest('.te-apri')) return esplora(!palco.classList.contains('te-esplora'));
    const io = figure.get(scelto), va = io && !io.via_ && !L.q.vicino;
    if (e.target.closest('.te-punto')) { const f = () => didascalia(vista.ambiente, '', true); return va ? verso(io, L.piede, f, L.punto) : f(); }
    const r = $('.te-mondo').getBoundingClientRect(), p = [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100];
    const chi = L.q.vicino ? e.target.closest('.te-fig') : e.target.closest('.te-busto') || (sotto(L, p, [...figure.values()].filter((f) => !f.via_)) || {}).el;
    if (chi && chi.classList.contains('te-npc')) {
      const f = () => vista.battuta && parla(vista.battuta.nome, vista.battuta.testo), lui = figure.get('npc');
      if (!va || !lui || L.pav.metri(io.p, lui.p) < 1.7) return f();
      const lato = io.p[0] < lui.p[0] ? -1 : 1, chi1 = altri(io);
      /* un posto accanto a lui dove non si finisce nascosti dietro un compagno */
      const coperto = (a) => chi1.filter((o) => o[1] > a[1] - 1 && Math.abs(o[0] - a[0]) < (L.pav.alta(o[1]) * 0.36) / PASSI.FORMATO).length, voto = (a) => Math.abs(L.pav.metri(a, lui.p) - 1.1) + coperto(a) * 2;
      const posto = [[lato * 1.1, -0.3], [-lato * 1.1, -0.3], [lato, 0.4], [lato * 0.7, -0.9], [-lato * 0.7, -0.9]].map(([a, b]) => libero(L, L.pav.accanto(lui.p, a, b), chi1)).sort((a, b) => voto(a) - voto(b))[0];
      return verso(io, posto, () => { guarda(lui, { gira: io.p[0] > lui.p[0] }); posa(lui); f(); }, lui.p);
    }
    if (chi) {
      const k = chi.dataset.k, e1 = vista.eroi.find((x) => x.k === k) || {};
      if (vista.miei.includes(k)) scelto = k;
      return didascalia(e1.nome || '');
    }
    if ($('.te-dida').classList.contains('on')) didascalia('');
    if (va) verso(io, p);
  }

  /* ---------- si tocca un punto e il proprio eroe ci cammina ---------- */
  const altri = (f) => [...figure.values()].filter((x) => x !== f && !x.via_).map((x) => (x.strada ? x.strada.via[x.strada.via.length - 1] : x.meta || x.p));
  /* arrivo: che cosa succede quando è lì; guardando: il punto verso cui si gira */
  function verso(f, p, arrivo, guardando) {
    const q = libero(L, p, altri(f)).map((n) => Math.round(n * 10) / 10), qui = L, fine = () => {
      if (L !== qui) return;
      if (guardando) { guarda(f, { gira: guardando[0] < f.p[0], spalle: L.pav.mondo(guardando)[1] - L.pav.mondo(f.p)[1] > 1.2 }); posa(f); }
      if (arrivo) arrivo();
    };
    f.seguito = true; f.arrivo = q.join(); segnala(q); cammina(f, q, fine); manda(f.k, q[0], q[1]);
  }
  function cammina(f, q, fine) {
    f.meta = null; f.el.style.opacity = '';
    const via = L.pav.percorso(f.p, q), m = L.pav.lunga(via);
    if (ridotto() || m < 0.08) { f.strada = null; f.p = q; f.el.classList.remove('te-passo', 'te-corre', 'te-gambe'); posa(f); if (fine) fine(); return muovi(); }
    /* lontano si va di corsa: nessuno aspetta dieci secondi */
    const corre = m > 6; avvia(f, via, Math.max(320, (m / (corre ? 3.4 : PASSO)) * 1000), { corre, resta: true, poi: fine });
  }
  /* gli eroi degli altri telefoni: camminano da dove sono fino a dove dice il tavolo */
  function camminate(passi) {
    if (L.q.vicino || palco.classList.contains('te-cinema')) return;
    figure.forEach((f, k) => { const q = passi[k]; if (!q || f.via_ || f.arrivo === q.join()) return; f.arrivo = q.join(); cammina(f, L.pav.vicino(q)); });
  }
  /* un filo di luce a terra dove si sta andando, schiacciato come il pavimento */
  function segnala(q) {
    const s = doc.createElement('i'), h = L.pav.alta(q[1]); s.className = 'te-meta';
    s.style.cssText = `left:${q[0]}%;top:${q[1]}%;width:${h * 0.42 / PASSI.FORMATO}%;height:${h * 0.1}%;z-index:${Math.round(q[1] * 10) - 1}`;
    $('.te-figure').append(s); root.setTimeout(() => s.remove(), 900);
  }
  /* il luogo a tutto schermo, per girarci dentro */
  function esplora(si) {
    palco.classList.toggle('te-esplora', si); doc.body.classList.toggle('te-recita', si);
    $('.te-apri').textContent = si ? 'Torna alla storia' : 'Esplora'; if (L) { segui(); inquadra(true); muovi(); }
  }

  /* ---------- azione ---------- */
  const dopo = (ms, f) => timer.push(root.setTimeout(f, ms));
  function ferma() {
    if (palco && palco.classList.contains('te-esplora')) esplora(false);
    timer.forEach(root.clearTimeout); timer = [];
    if (palco) palco.className = palco.className.split(' ').filter((c) => c === 'te-folla' || c === 'te-vicino').join(' ');
    doc.body.classList.remove('te-recita');
    /* chi stava camminando è già arrivato */
    figure.forEach((f) => {
      const s = f.strada; f.el.classList.remove('te-passo', 'te-corre', 'te-gambe');
      if (f.meta) { f.p = f.meta; f.meta = null; f.el.style.opacity = ''; mira(f); }
      if (!s) return;
      f.strada = null; f.p = s.via[s.via.length - 1]; f.via_ = !!s.svanisce; f.el.style.opacity = f.via_ ? 0 : ''; mira(f);
    });
  }
  function esegui(passo) {
    if (passo.via) { const f = figure.get(passo.chi); if (f) avvia(f, passo.via, passo.ms, passo); return; }
    const el = passo.chi === 'palco' ? palco : passo.chi === 'npc' ? $('.te-npc') : (figure.get(passo.chi) || {}).el; if (!el) return;
    /* chi risponde guarda chi gli si è avvicinato, da qualunque lato sia arrivato (le figure dei personaggi nascono girate a sinistra) */
    const lui = figure.get('npc'), chi = figure.get(vista.esito && attoreOra);
    if (lui && chi && !chi.via_ && passo.chi === 'npc') { guarda(lui, { gira: chi.p[0] > lui.p[0] }); posa(lui); }
    const c = 'fx-' + passo.fx; el.classList.remove(c); void el.offsetWidth; el.classList.add(c); dopo(passo.ms, () => el.classList.remove(c));
  }
  function recita() {
    const e = vista.esito, eroi = vista.eroi.map((x) => ({ k: x.k, p: (figure.get(x.k) || {}).p })).filter((x) => x.p);
    if (!eroi.length) return;
    ferma(); // chi stava ancora entrando è al suo posto
    eroi.forEach((x) => { x.p = figure.get(x.k).p; });
    attoreOra = eroi.some((x) => x.k === e.chi) ? e.chi : eroi[0].k;
    copioneOra = copione(e.atto, e.ok, L, eroi, attoreOra);
    palco.classList.add('te-cinema'); doc.body.classList.add('te-recita'); didascalia(e.scelta); muovi();
    /* il palco si allarga prima, l'azione parte appena c'è spazio */
    const via = 520;
    copioneOra.forEach((p) => dopo(via + p.t, () => esegui(p)));
    dopo(via + durata(copioneOra) + 500, chiudi);
  }
  let copioneOra = [], attoreOra = '';
  /* si salta alla fine: ognuno resta dove l'azione lo ha portato, chi è uscito è uscito */
  function chiudi() {
    ferma();
    copioneOra.forEach((p) => { const f = p.via && figure.get(p.chi); if (!f) return; f.p = p.via[p.via.length - 1]; f.via_ = p.svanisce; f.el.style.opacity = p.svanisce ? 0 : ''; mira(f); });
    copioneOra = []; palco.classList.add('te-fatto'); didascalia(''); muovi();
  }
  /* il dado si guarda fino in fondo: l'azione parte quando il suo velo si chiude */
  function quandoLibero(chiave) {
    const ov = doc.getElementById('ov');
    if (chiave !== chiaveEsito) return;
    if ((ov && ov.classList.contains('on')) || doc.querySelector('.es4-velo')) return void root.setTimeout(() => quandoLibero(chiave), 120);
    recita();
  }

  /* v = null (niente storia sullo schermo) oppure { scena, disegno, fondo, bordo, eroi, npc, battuta, ambiente, esito } */
  function aggiorna(v, m) {
    if (m) manda = m;
    if (!v || !acceso()) {
      if (palco) { ferma(); palco.hidden = true; }
      doc.body.classList.remove('con-teatro'); return;
    }
    if (!palco) crea();
    const primo = !vista; vista = v; palco.hidden = false; doc.body.classList.add('con-teatro');
    const ks = [v.scena, v.fondo, v.eroi.map((e) => e.k + e.fronte).join()].join('|');
    if (ks !== chiaveScena) {
      const cambia = chiaveScena.split('|')[0] !== v.scena;
      chiaveScena = ks; copioneOra = []; montaScena(cambia && !primo && !ridotto()); if (cambia) chiaveEsito = '';
      if (!primo && !ridotto()) palco.classList.add('te-entra');
    }
    v.eroi.forEach((e) => { const i = palco.querySelector(`.te-eroe[data-k="${root.CSS.escape(e.k)}"] .te-nome i`); if (i) i.style.setProperty('--v', e.vita); });
    if (!v.miei.includes(scelto) || !v.eroi.some((e) => e.k === scelto)) scelto = v.eroi.some((e) => e.k === v.io) ? v.io : null;
    camminate(v.passi);
    const ke = v.esito ? v.scena + '|' + v.esito.scelta : '';
    if (ke !== chiaveEsito) {
      chiaveEsito = ke;
      /* aprendo la pagina su un esito già letto non si recita di nuovo */
      if (ke && !primo && !ridotto()) root.setTimeout(() => quandoLibero(ke), 60);
    }
  }
  root.SQ_TEATRO = { ...PUBBLICO, aggiorna, parla, acceso };
})(typeof window !== 'undefined' ? window : globalThis);
