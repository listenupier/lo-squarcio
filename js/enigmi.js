/* Il Baratro — rompicapo delle stanze: lo schermo. Sta fuori da #app come js/giochi.js e non tocca lo stato della partita.
     SQ_ENIGMI.mostra(v, f)   v = null lo chiude
     v: { chiave, e, titolo?, testo?, passi (null = senza limite), passiMax, indizi, puoIndizio, puoGesto (gli resta un gesto per altre mosse), guarda (nome di chi gioca, se non tocca a me), premio }
     f: { mossa(m), indizio(), gesto(), lascia() }
   Regole js/dnd5e/enigmi5e.js, scena js/enigmi3d.js, testi js/content/enigmi_v2.js. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined';
  const E5 = node ? require('./dnd5e/enigmi5e.js') : root.SQ_ENIGMI5E;
  const TX = node ? require('./content/enigmi_v2.js') : root.SQ_ENIGMI_V2;

  /* che cosa succede a questo tocco: { ok } oppure { ok: false, perche }. La mossa vera la fa chi ospita */
  function prova(v, m) {
    if (v.e.fatto) return { ok: false, perche: '' };
    if (v.guarda) return { ok: false, perche: `Adesso ci lavora ${v.guarda}.` };
    const r = E5.muovi(JSON.parse(JSON.stringify(v.e)), m);
    if (!r.ok) return { ok: false, perche: TX.NO[r.errore] || '' };
    if (v.passi !== null && r.costo > v.passi) return { ok: false, perche: `Hai finito le mosse. Il rompicapo resta così: si riprende ${v.puoGesto ? 'con un\'altra azione' : 'al prossimo turno'}${v.puoIndizio ? ', o con un indizio' : ''}.` };
    return { ok: true, r };
  }
  if (node) { module.exports = { prova }; return; }

  const doc = root.document, esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const suona = (n, q) => { try { root.SQ_SFX.play(n, q); } catch (e) { /* senza suoni si gioca lo stesso */ } };
  let el = null, v = null, f = {}, scena = null, chiave = '', visto = '', fatto = false, detto = 0, attesa = 0;
  const $ = (s) => el.querySelector(s);

  function crea() {
    el = doc.createElement('section');
    el.id = 'enigma'; el.setAttribute('aria-label', 'Rompicapo');
    el.innerHTML = '<canvas class="en-scena" aria-hidden="true"></canvas><aside class="en-lato"><div class="en-testa"></div><div class="en-mosse" role="status"></div><div class="en-prove"></div><div class="en-tasti"></div></aside><p class="en-detto" role="status"></p><div class="en-carta" role="dialog"></div>';
    el.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-en]');
      if (!b || b.disabled) return;
      if (b.dataset.en === 'lascia') return f.lascia();
      if (b.dataset.en === 'indizio') return f.indizio();
      if (b.dataset.en === 'gesto') return f.gesto();
      if (b.dataset.en === 'prova') return tocca({ c: scena.scelta() });
    });
    doc.body.append(el);
    root.addEventListener('resize', misura);
    root.addEventListener('keydown', (ev) => { if (v && ev.key === 'Escape') f.lascia(); });
  }
  function di(t) { if (!t) return; const p = $('.en-detto'); p.textContent = t; p.classList.add('on'); root.clearTimeout(detto); detto = root.setTimeout(() => p.classList.remove('on'), 3200); }
  function tocca(m) {
    const r = prova(v, m);
    if (!r.ok) { di(r.perche); if (r.perche) suona('errore', 0.4); scena.nega(); return false; }
    /* se la mossa si perde per strada la scena torna com'era */
    root.clearTimeout(attesa);
    attesa = root.setTimeout(() => { if (v && scena && !v.e.fatto) scena.mostra(v.e); }, 2500);
    f.mossa(m);
    return true;
  }
  function misura() {
    if (!v || !scena) return;
    const W = el.clientWidth, H = el.clientHeight, l = $('.en-lato').getBoundingClientRect(), b = el.getBoundingClientRect();
    if (W > H) scena.spazio({ x: l.right - b.left + 6, y: 8, w: W - (l.right - b.left) - 14, h: H - 16 });
    else scena.spazio({ x: 6, y: l.bottom - b.top + 6, w: W - 12, h: H - (l.bottom - b.top) - 24 });
  }
  function disegna() {
    const t = TX.TIPI[v.e.tipo], d = v.e.d, finite = v.passi === 0 && !v.e.fatto;
    $('.en-testa').innerHTML = `<h2>${esc(v.titolo || t.nome)}</h2><p class="en-storia">${esc(v.testo || t.testo)}</p><p class="en-regola">${esc(t.regola)}</p><p class="en-tocco">${esc(t.tocco)}</p>${t.legenda ? `<ul>${t.legenda.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`;
    $('.en-mosse').innerHTML = v.guarda ? `<b>${esc(v.guarda)}</b> ci sta lavorando` : v.passi === null ? `<b>${v.e.mosse}</b> ${v.e.mosse === 1 ? 'mossa fatta' : 'mosse fatte'}` : `<span class="en-tacche" aria-hidden="true">${Array.from({ length: Math.max(v.passiMax || 0, v.passi) }, (_, i) => `<i class="${i < v.passi ? 'on' : ''}"></i>`).join('')}</span>${finite ? 'Mosse finite' : `<b>${v.passi}</b> ${v.passi === 1 ? 'mossa' : 'mosse'}`}`;
    $('.en-prove').innerHTML = v.e.tipo !== 'combinazione' || !d.prove.length ? '' : `<p class="en-chiodi"><i class="g"></i> al posto giusto <i class="q"></i> altrove</p>${d.prove.slice(-4).map((p) => `<div class="en-prova" aria-label="${p.c.map((k) => root.SQ_ENIGMI3D.SEGNI[k]).join(', ')}: ${p.posto} al posto giusto, ${p.quasi} altrove">${p.c.map((k) => `<img alt="" src="${root.SQ_ENIGMI3D.segnoURL(k)}">`).join('')}<span>${'<i class="g"></i>'.repeat(p.posto)}${'<i class="q"></i>'.repeat(p.quasi)}${'<i></i>'.repeat(d.n - p.posto - p.quasi)}</span></div>`).join('')}`;
    el.classList.toggle('con-prove', v.e.tipo === 'combinazione' && d.prove.length > 0);
    $('.en-tasti').innerHTML = `${v.e.tipo === 'combinazione' && !v.guarda && !finite ? '<button type="button" class="en-b en-forte" data-en="prova">Prova</button>' : ''}${v.puoIndizio && !v.guarda && !v.e.fatto ? `<button type="button" class="en-b" data-en="indizio">Un indizio: +${E5.INDIZIO} mosse</button>` : ''}${finite && v.puoGesto && !v.guarda ? '<button type="button" class="en-b en-forte" data-en="gesto">Un\'altra azione</button>' : ''}<button type="button" class="en-b${finite && !v.puoGesto ? ' en-forte' : ''}" data-en="lascia">${v.guarda ? 'Chiudi' : finite ? 'Torna alla stanza' : 'Lascia'}</button>`;
    if (!v.e.fatto) { $('.en-carta').classList.remove('on'); el.classList.remove('finito'); }
  }
  function fine(subito) {
    const t = TX.TIPI[v.e.tipo], c = $('.en-carta'), k = chiave;
    if (!subito) { scena.vinto(); root.setTimeout(() => suona('segreto', 0.7), 350); }
    root.setTimeout(() => {
      if (!v || chiave !== k) return;
      c.innerHTML = `<h2>${esc(t.finito)}</h2>${v.premio ? `<p>${esc(v.premio)}</p>` : ''}<button type="button" class="en-b en-forte" data-en="lascia">Avanti</button>`;
      c.classList.add('on'); el.classList.add('finito');
    }, subito ? 0 : v.e.tipo === 'tubi' ? 2600 : 1900);
  }
  function mostra(nuova, azioni) {
    if (!nuova) {
      v = null; chiave = visto = '';
      if (el) el.hidden = true;
      if (scena) { scena.chiudi(); scena = null; }
      root.clearTimeout(attesa);
      doc.body.classList.remove('con-enigma');
      return;
    }
    if (!el) crea();
    v = nuova; f = azioni; el.hidden = false; doc.body.classList.add('con-enigma');
    const k = [v.chiave, v.e.tipo, v.e.liv, v.e.seme].join('|');
    if (k !== chiave) {
      chiave = k; fatto = false; visto = JSON.stringify(v.e.d);
      if (scena) scena.chiudi();
      /* una tela nuova ogni volta: chiudendo la scena si restituisce la memoria grafica, e quella tela non serve più */
      const c = $('.en-scena'), n = c.cloneNode(false); c.replaceWith(n);
      el.classList.remove('pronto', 'finito'); $('.en-carta').classList.remove('on'); $('.en-detto').classList.remove('on');
      disegna();
      try { scena = root.SQ_ENIGMI3D.apri(n, { tocca, suona, quadri: TX.QUADRI, pronto: () => el.classList.add('pronto') }); } catch (err) { scena = null; $('.en-detto').textContent = 'Questo telefono non riesce a disegnare il rompicapo.'; $('.en-detto').classList.add('on'); return; }
      misura(); scena.mostra(v.e, true); misura();
      if (v.e.fatto) { fatto = true; fine(true); }
      return;
    }
    disegna();
    if (!scena) return;
    const ora = JSON.stringify(v.e.d);
    if (ora !== visto) { visto = ora; root.clearTimeout(attesa); scena.mostra(v.e); }
    if (v.e.fatto && !fatto) { fatto = true; fine(false); }
  }
  root.SQ_ENIGMI = { prova, mostra, aperto: () => Boolean(v), scena: () => scena };
})(typeof globalThis !== 'undefined' ? globalThis : this);
