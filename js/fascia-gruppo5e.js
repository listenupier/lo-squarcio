/* Baratro — fascia del gruppo nello scontro 5e (solo grafica).
   Un riquadro per personaggio: ritratto, nome, barra PF «PF/PFmax», CA. Fissa in basso, sopra le schede.
   Legge i PF dalle pedine della vista (e dalla creatura dello scontro per CA e per chi è caduto): non cambia vista() né combat5e.
   Quando i PF calano: flash rosso, poi la parte persa scorre via dopo 250ms; il numero fa uno scatto, il riquadro trema 120ms.
   Sotto il 30% la barra è rossa e pulsa 3 volte. A terra: ritratto in bianco e nero con una X.
   Con "riduci movimento" solo il cambio di colore. Tocco su un riquadro: opz.onTocco(id). */
(function (root) {
  'use strict';

  const SOGLIA_BASSA = 0.3;
  const RITARDO_PERSO_MS = 250;
  const SCORRE_MS = 450;
  const TREMA_MS = 120;
  const SCATTO_MS = 220;
  const VIA_MS = 1800;

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n, d = 0) => (Number.isFinite(+n) ? +n : d);

  /* ---------- parte pura ---------- */
  function formattaPf(hp, hpMax) {
    const m = Math.max(0, Math.round(num(hpMax)));
    const h = Math.max(0, Math.min(m || Infinity, Math.round(num(hp))));
    return `${h}/${m}`;
  }

  function quota(hp, hpMax) {
    const m = num(hpMax);
    return m > 0 ? Math.max(0, Math.min(1, num(hp) / m)) : 0;
  }

  /* 'terra' (0 PF o caduto), 'basso' (sotto il 30%), 'ok' */
  function statoPf(hp, hpMax, statoCreatura) {
    if (num(hp) <= 0 || ['morto', 'morente', 'terra', 'svenuto', 'perduto'].includes(statoCreatura)) return 'terra';
    return quota(hp, hpMax) < SOGLIA_BASSA ? 'basso' : 'ok';
  }

  /* I personaggi del gruppo nell'ordine d'iniziativa (sc.ordine), poi gli altri nell'ordine delle creature.
     I PF vengono dalla pedina se c'è (è quello che vede questo telefono), altrimenti dalla creatura. */
  function membri(v, sc) {
    const pedine = (v && Array.isArray(v.pedine) ? v.pedine : []).filter((p) => p && p.tipo === 'pg');
    const crea = (sc && sc.creature) || {};
    const ids = [];
    const metti = (id) => { if (id != null && !ids.includes(id)) ids.push(id); };
    for (const id of (sc && Array.isArray(sc.ordine) ? sc.ordine : [])) if (crea[id] && crea[id].lato === 'pg') metti(id);
    for (const c of Object.values(crea)) if (c && c.lato === 'pg') metti(c.id);
    for (const p of pedine) metti(p.id);
    return ids.map((id) => {
      const p = pedine.find((x) => x.id === id) || {};
      const c = crea[id] || {};
      const hpMax = num(p.hpMax ?? p.maxHp ?? c.hpMax);
      const hp = Math.max(0, num(p.hp ?? c.hp));
      return {
        id,
        nome: p.nome || c.nome || '',
        hp,
        hpMax,
        ca: c.ca ?? null,
        // luoghi a stanze: accanto alla Vita c'è l'Eco, e sotto le ferite e i traumi
        eco: sc && sc.esplora && Number.isFinite(c.san) ? { ora: c.san, max: num(c.sanMax, c.san), quota: quota(c.san, num(c.sanMax, c.san)) } : null,
        segni: root.SQ_FERITE5E && sc && sc.esplora ? root.SQ_FERITE5E.di(c).map((f) => ({ nome: f.nome, mente: root.SQ_FERITE5E.trauma(f.id) })) : [],
        folle: Boolean(c.scopo),
        quota: quota(hp, hpMax),
        pf: formattaPf(hp, hpMax),
        stato: statoPf(hp, hpMax, c.stato),
        turno: Boolean(p.turno),
        cond: Array.isArray(p.condizioni) ? p.condizioni.filter(Boolean) : []
      };
    });
  }

  /* Chi ha perso PF rispetto a prima: prima = { id: hp } */
  function cali(prima, lista) {
    const out = [];
    for (const m of lista || []) {
      const h0 = prima && Object.prototype.hasOwnProperty.call(prima, m.id) ? prima[m.id] : null;
      if (h0 != null && m.hp < h0) out.push({ id: m.id, da: h0, a: m.hp });
    }
    return out;
  }

  /* scritte del riquadro, senza sigle: «Vita 8/10» e «Armatura 14» (la Classe Armatura) */
  const etichette = (m) => [`Vita ${m.pf}`, m.ca != null ? `Armatura ${m.ca}` : ''];

  /* la barra entra sotto il 30% adesso (pulsa una volta per discesa, non a ogni ridisegno) */
  const entraInBasso = (statoPrima, statoOra) => statoOra === 'basso' && Boolean(statoPrima) && statoPrima !== 'basso';

  /* ---------- DOM ---------- */
  const ridotto = () => Boolean(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  let box = null;
  let prima = {};
  let statoPrima = {};
  let primaEco = {};
  let opzioni = {};

  function riquadro(m, ritratto) {
    const b = root.document.createElement('button');
    b.type = 'button';
    b.className = 'fg-pg';
    b.dataset.id = String(m.id);
    b.innerHTML = `<span class="fg-rt">${ritratto || `<span class="fg-iniz">${esc(m.nome.charAt(0).toUpperCase())}</span>`}<i class="fg-x" aria-hidden="true"></i></span>
<span class="fg-dati"><span class="fg-nome">${esc(m.nome)}</span>
<span class="fg-barra"><i class="fg-perso"></i><i class="fg-pf"></i></span><span class="fg-barra fg-eco" hidden><i></i></span>
<span class="fg-riga"><b class="fg-num"></b><b class="fg-san" hidden></b><span class="fg-ca"></span></span><span class="fg-segni"></span><span class="fg-cond"></span></span>`;
    b.addEventListener('click', () => { if (opzioni.onTocco) opzioni.onTocco(m.id); });
    return b;
  }

  function anima(el, k, ms) {
    if (el && el.animate && !ridotto()) el.animate(k, { duration: ms, easing: 'cubic-bezier(.2,.8,.3,1)' });
  }

  function scorriPerso(perso, q) {
    if (ridotto()) {
      perso.style.transition = 'none';
      perso.style.transform = `scaleX(${q})`;
      return;
    }
    clearTimeout(perso._t);
    perso._t = setTimeout(() => {
      perso.style.transition = `transform ${SCORRE_MS}ms cubic-bezier(.4,0,.2,1)`;
      perso.style.transform = `scaleX(${q})`;
    }, RITARDO_PERSO_MS);
  }

  // quanto hai perso, accanto al tuo ritratto: rosso il Sangue, azzurro l'Eco
  function volaVia(b, testo, classe) {
    const via = root.document.createElement('b');
    via.className = classe; via.textContent = testo;
    b.appendChild(via); setTimeout(() => via.remove(), VIA_MS);
  }
  function aggiornaRiquadro(b, m) {
    const perso = b.querySelector('.fg-perso');
    const n = b.querySelector('.fg-num');
    const h0 = prima[m.id];
    b.setAttribute('aria-label', `${m.nome}: vita ${m.hp} su ${m.hpMax}${m.ca != null ? `, difesa ${m.ca}` : ''}${m.stato === 'terra' ? ', a terra' : ''}`);
    b.classList.toggle('turno', m.turno);
    b.classList.toggle('basso', m.stato === 'basso');
    b.classList.toggle('terra', m.stato === 'terra');
    b.classList.toggle('via', Boolean(opzioni.assenti && opzioni.assenti[m.id]));
    const [vita, difesa] = etichette(m);
    n.textContent = vita;
    if (n.dataset) n.dataset.v = m.pf;
    b.querySelector('.fg-ca').textContent = difesa;
    const caEl = b.querySelector('.fg-ca'); if (caEl.dataset) caEl.dataset.v = m.ca != null ? m.ca : '';
    const cnd = b.querySelector('.fg-cond');
    const cndK = (m.cond || []).join('|');
    if (cnd && cnd.dataset && cnd.dataset.k !== cndK) {
      cnd.dataset.k = cndK;
      const IC = root.SQ_ICONE_COND;
      cnd.innerHTML = IC ? IC.lista(m.cond) : (m.cond || []).map(esc).join(', ');
    }
    const be = b.querySelector('.fg-eco'), ne = b.querySelector('.fg-san');
    if (be && ne && be.firstElementChild) {
      be.hidden = ne.hidden = !m.eco;
      if (m.eco) {
        be.firstElementChild.style.transform = `scaleX(${m.eco.quota})`;
        ne.textContent = m.eco.ora;
        b.setAttribute('aria-label', `${b.getAttribute('aria-label')}, Eco ${m.eco.ora} su ${m.eco.max}${m.segni.length ? ', ' + m.segni.map((x) => x.nome).join(', ') : ''}${m.folle ? ', folle' : ''}`);
        const e0 = primaEco[m.id];
        if (e0 != null && m.eco.ora < e0) volaVia(b, `−${e0 - m.eco.ora}`, 'fg-via fg-paura');
      }
      b.classList.toggle('folle', Boolean(m.folle));
      const k = m.segni.map((x) => x.nome).join('|'), sg = b.querySelector('.fg-segni');
      if (sg && sg.dataset && sg.dataset.k !== k) { sg.dataset.k = k; sg.innerHTML = m.segni.map((x) => `<i class="${x.mente ? 'mente' : ''}">${esc(x.nome)}</i>`).join(''); }
    }
    b.querySelector('.fg-pf').style.transform = `scaleX(${m.quota})`;
    if (h0 != null && m.hp < h0) {
      b.classList.remove('colpito'); void b.offsetWidth; b.classList.add('colpito');
      perso.classList.add('flash');
      volaVia(b, `−${h0 - m.hp}`, 'fg-via');
      scorriPerso(perso, m.quota);
      setTimeout(() => { perso.classList.remove('flash'); b.classList.remove('colpito'); }, RITARDO_PERSO_MS + SCORRE_MS);
      anima(n, [{ transform: 'none' }, { transform: 'translateY(-3px) scale(1.18)', offset: 0.4 }, { transform: 'none' }], SCATTO_MS);
      anima(b, [{ transform: 'none' }, { transform: 'translateX(-3px)', offset: 0.25 }, { transform: 'translateX(3px)', offset: 0.6 }, { transform: 'none' }], TREMA_MS);
    } else if (h0 == null || m.hp > h0) {
      perso.style.transition = 'none';
      perso.style.transform = `scaleX(${m.quota})`;
    }
    if (entraInBasso(statoPrima[m.id], m.stato)) {
      b.classList.remove('pulsa'); void b.offsetWidth; b.classList.add('pulsa');
    }
  }

  const MANOVRE_5E = new Set(['afferra', 'spingi_via', 'spingi_giu', 'aiuto', 'nascondi', 'prepara']);

  /* divide v.azioni in prioritarie (incantesimi, rialzati, liberati, altro) e le 6 manovre situazionali */
  function separaAzioni(azioni) {
    const prioritarie = [];
    const manovre = [];
    for (const a of (Array.isArray(azioni) ? azioni : [])) {
      if (!a) continue;
      if (MANOVRE_5E.has(a.k)) manovre.push(a);
      else prioritarie.push(a);
    }
    return { prioritarie, manovre };
  }

  function chiudiFascia() {
    if (box) { box.remove(); box = null; }
    root.document.body.classList.remove('fascia5e');
    prima = {};
    primaEco = {};
    statoPrima = {};
  }

  function aggiorna(v, sc, opz = {}) {
    if (!root.document) return;
    opzioni = opz;
    const lista = v && sc ? membri(v, sc) : [];
    if (!lista.length) return chiudiFascia();
    const target = opz.contenitore || root.document.body;
    const inFlusso = Boolean(opz.contenitore);
    if (!box) {
      box = root.document.createElement('nav');
      box.id = 'fascia5e';
      box.setAttribute('aria-label', 'Il gruppo');
    }
    if (box.parentNode !== target) target.appendChild(box);
    box.classList.toggle('in-flusso', inFlusso);
    root.document.body.classList.toggle('fascia5e', !inFlusso);
    const visti = new Set();
    const vecchi = new Map([...box.children].map((b) => [b.dataset.id, b]));
    lista.forEach((m, i) => {
      visti.add(String(m.id));
      const b = vecchi.get(String(m.id)) || riquadro(m, opz.ritratto ? opz.ritratto(m.id) : '');
      if (box.children[i] !== b) box.insertBefore(b, box.children[i] || null);
      aggiornaRiquadro(b, m);
    });
    for (const [id, b] of vecchi) if (!visti.has(id)) b.remove();
    prima = Object.fromEntries(lista.map((m) => [m.id, m.hp]));
    primaEco = Object.fromEntries(lista.map((m) => [m.id, m.eco ? m.eco.ora : null]));
    statoPrima = Object.fromEntries(lista.map((m) => [m.id, m.stato]));
  }

  const SQ_FASCIA5E = { etichette, formattaPf, quota, statoPf, membri, cali, entraInBasso, separaAzioni, aggiorna, SOGLIA_BASSA, RITARDO_PERSO_MS, TREMA_MS };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ_FASCIA5E;
  else root.SQ_FASCIA5E = SQ_FASCIA5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
