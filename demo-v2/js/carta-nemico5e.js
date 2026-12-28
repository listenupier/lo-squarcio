/* Baratro — carta del nemico nello scontro 5e (solo grafica).
   Si apre al primo tocco su un segnalino nemico, insieme alla selezione del bersaglio (che resta com'è).
   È un foglio in basso senza velo: il secondo tocco sul segnalino arriva ancora al tabellone.
   Si chiude toccando fuori, con la X o con Esc. Animazione: scala .94→1 e opacità, 180ms ease-out; uscita 120ms. */
(function (root) {
  'use strict';

  const APRI_MS = 180;
  const CHIUDI_MS = 120;
  const NON_RIAPRIRE_MS = 700; // il tocco che chiude la carta su un nemico non la riapre subito (è il secondo tocco: l'azione)
  const CURVA = 'cubic-bezier(.23,1,.32,1)';

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const segno = (n) => (n >= 0 ? '+' : '−') + Math.abs(n);
  // glossario: nel browser è globale, nei test si carica dal file accanto
  const IC = () => root.SQ_ICONE_COND || (typeof require === 'function' ? require('./icone-condizioni.js') : null);
  const GL = () => root.SQ_GLOSSARIO5E || (typeof require === 'function' ? require('./glossario5e.js') : null);
  const BE = () => root.SQ_BESTIARIO5E || (typeof require === 'function' ? require('./bestiario5e.js') : null);
  const q = (k) => { const G = GL(); return G ? G.q(k) : ''; };
  // [1,8,3] → «1 dado da 8 +3»: niente notazione «1d8+3» per chi non conosce D&D
  const dadi = (d) => {
    if (!Array.isArray(d)) return '';
    const [n, f, b] = d;
    const G = GL();
    if (G) return G.dadiChiari(n, f, b);
    if (!(n > 0)) return String(b || 0);
    return `${n} ${n === 1 ? 'dado' : 'dadi'} da ${f}${b > 0 ? ' +' + b : b < 0 ? ' −' + Math.abs(b) : ''}`;
  };
  const nomeManovra = (m) => {
    const t = String(m || '').replace(/_/g, ' ');
    return t.charAt(0).toUpperCase() + t.slice(1);
  };

  function azioniDi(creatura, scheda) {
    const fonte = creatura || scheda || {};
    const azioni = [];
    const multi = fonte.multiattacco || 1;
    if (multi > 1) azioni.push({ nome: 'Multiattacco', testo: `${multi} attacchi per azione` });
    for (const a of fonte.attacchi || []) {
      const tipo = a.tipoDanno || a.tipo || '';
      const parti = [`per colpire ${segno(a.bonus || 0)}`, `Sangue ${dadi(a.danno)}${tipo ? ', ' + tipo : ''}`];
      if (Array.isArray(a.gittata)) parti.push(`a distanza ${a.gittata[0]} caselle (fino a ${a.gittata[1]} con svantaggio)`);
      azioni.push({ nome: a.nome || 'Attacco', testo: parti.join(' · ') });
    }
    for (const m of fonte.manovre || []) azioni.push({ nome: nomeManovra(m), testo: 'manovra' });
    return azioni;
  }

  function difeseDi(creatura, scheda, noti) {
    const f = creatura || scheda || {};
    if (noti) return BE().difese(f, noti).note; // solo quello che la compagnia ha scoperto
    const out = [];
    if ((f.resistenze || []).length) out.push('Resiste: ' + f.resistenze.join(', '));
    if ((f.immunita || []).length) out.push('Immune: ' + f.immunita.join(', '));
    if ((f.vulnerabilita || []).length) out.push('Vulnerabile: ' + f.vulnerabilita.join(', '));
    return out;
  }

  // il tratto del nemico: nome e una frase che dice cosa fa e come rispondere
  const trattoDi = (f) => {
    const NV = root.SQ_NEMICI5E || (typeof require === 'function' ? require('./dnd5e/nemici-v2.js') : null);
    // un capo ha la sua mossa: è quella che cambia come ci si muove
    const MC = root.SQ_MOSSE5E || (typeof require === 'function' ? require('./dnd5e/mosse-capi5e.js') : null);
    const mossa = MC && MC.di(f);
    if (mossa) return mossa;
    return (f && f.tratto && NV && NV.TRATTI && NV.TRATTI[f.tratto]) || null;
  };

  /* Dati della carta, puri: pedina della vista (PF, condizioni), creatura dello scontro, scheda del nemico */
  function datiCarta(pedina, creatura, scheda, noti) {
    const p = pedina || {};
    const hpMax = Math.max(0, p.hpMax ?? p.maxHp ?? (creatura && creatura.hpMax) ?? (scheda && scheda.maxHp) ?? 0);
    const hp = Math.max(0, Math.min(hpMax, p.hp ?? (creatura && creatura.hp) ?? hpMax));
    return {
      id: p.id ?? null,
      nome: p.nome || (scheda && scheda.nome) || 'Nemico',
      img: (scheda && scheda.img) || null,
      hp,
      hpMax,
      pct: hpMax > 0 ? Math.round((hp / hpMax) * 100) : 0,
      ca: (creatura && creatura.ca) ?? (scheda && scheda.ca) ?? null,
      tratto: trattoDi(creatura || scheda),
      azioni: azioniDi(creatura, scheda),
      difese: difeseDi(creatura, scheda, noti),
      daScoprire: Boolean(noti) && BE().difese(creatura || scheda, noti).manca,
      condizioni: Array.isArray(p.condizioni) ? [...p.condizioni] : []
    };
  }

  /* Carta dell'alleato: stessi dati della carta nemico, più i suoi incantesimi (nomi dal catalogo, se c'è) */
  function datiAlleato(pedina, creatura, catalogo) {
    const d = datiCarta(pedina, creatura, null);
    const inc = (creatura && creatura.incantesimi) || [];
    const spell = inc.map((id) => {
      const sp = catalogo && catalogo[id];
      if (!sp) return { nome: nomeManovra(id), testo: 'incantesimo' };
      return { nome: sp.nome || nomeManovra(id), testo: sp.livello ? `incantesimo di livello ${sp.livello}, usa una carica magica` : 'trucchetto (gratis, a volontà)' };
    });
    return { ...d, nome: (pedina && pedina.nome) || (creatura && creatura.nome) || 'Alleato', alleato: true, azioni: d.azioni.concat(spell) };
  }

  function html(d, imgUrl) {
    const ritratto = d.ritrattoHtml ? d.ritrattoHtml : imgUrl
      ? `<img class="cn-img" src="${esc(imgUrl)}" alt="" onerror="this.remove()">`
      : '';
    return `<div class="cn-testa">
  <div class="cn-ritratto">${ritratto}<span class="cn-iniz" aria-hidden="true">${esc(d.nome.charAt(0).toUpperCase())}</span></div>
  <div class="cn-titolo"><h2 id="cn-nome">${esc(d.nome)}</h2>
   <div class="cn-pf" aria-label="Punti ferita ${d.hp} su ${d.hpMax}"><div class="cn-barra"><i style="width:${d.pct}%"></i></div><span>Vita <b>${d.hp} / ${d.hpMax}</b>${q('pf')}</span></div>
   ${d.ca != null ? `<div class="cn-ca">Classe Armatura <b>${esc(d.ca)}</b>${q('ca')}</div>` : ''}
  </div>
  <button class="cn-x" type="button" aria-label="Chiudi">×</button>
 </div>
 ${d.condizioni.length ? `<div class="cn-cond">${(IC() ? IC().lista(d.condizioni) : d.condizioni.map((c) => `<span>${esc(c)}</span>`).join(''))}</div>` : ''}
 ${d.tratto ? `<p class="cn-tratto"><b>${esc(d.tratto.nome)}</b> ${esc(d.tratto.testo)}</p>` : ''}
 ${d.azioni.length ? `<ul class="cn-azioni">${d.azioni.map((a) => `<li><b>${esc(a.nome)}</b> ${esc(a.testo)}</li>`).join('')}</ul>` : ''}
 ${d.difese.length || d.daScoprire ? `<p class="cn-difese">${d.difese.map(esc).concat(d.daScoprire ? ['Ha difese o punti deboli che non conoscete: provate danni diversi'] : []).join(' · ')}</p>` : ''}`;
  }

  const daRiaprire = (chiusa, id, ora) => !(chiusa && chiusa.id === id && ora - chiusa.t < NON_RIAPRIRE_MS);

  /* ---------- DOM ---------- */
  let el = null;
  let chiusa = null;
  const ridotto = () => Boolean(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const ora = () => (root.performance ? root.performance.now() : Date.now());

  function fuori(e) {
    if (el && !el.contains(e.target)) chiudi(true);
  }
  function tasto(e) {
    if (e.key === 'Escape') chiudi(false);
  }

  function chiudi(daTocco) {
    if (!el) return;
    const vecchio = el;
    el = null;
    if (daTocco) chiusa = { id: vecchio.dataset.id, t: ora() };
    root.document.removeEventListener('pointerdown', fuori, true);
    root.document.removeEventListener('keydown', tasto);
    const k = ridotto()
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.96)' }];
    const a = vecchio.animate ? vecchio.animate(k, { duration: CHIUDI_MS, easing: CURVA, fill: 'forwards' }) : null;
    if (a) a.onfinish = () => vecchio.remove();
    else vecchio.remove();
  }

  function apri(d, imgUrl) {
    if (!root.document || !d) return false;
    if (!daRiaprire(chiusa, String(d.id), ora())) return false;
    if (el) { el.remove(); el = null; }
    const box = root.document.createElement('section');
    box.className = 'carta-nemico5e' + (d.alleato ? ' alleato' : '');
    box.dataset.id = String(d.id);
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-labelledby', 'cn-nome');
    box.innerHTML = html(d, imgUrl);
    box.querySelector('.cn-x').addEventListener('click', () => chiudi(false));
    root.document.body.appendChild(box);
    el = box;
    const k = ridotto()
      ? [{ opacity: 0 }, { opacity: 1 }]
      : [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }];
    if (box.animate) box.animate(k, { duration: APRI_MS, easing: CURVA });
    // il tocco che ha aperto la carta è già passato: da qui un tocco fuori la chiude
    root.document.addEventListener('pointerdown', fuori, true);
    root.document.addEventListener('keydown', tasto);
    return true;
  }

  /* Aggancio dal tabellone: tok = pedina toccata, sc = scontro attivo, v = vista dopo il tocco */
  function dalTocco(tok, sc, v, opz = {}) {
    if (!tok || (tok.tipo !== 'mostro' && tok.tipo !== 'pg')) return false;
    const pedina = (v && (v.pedine || []).find((p) => p.id === tok.id)) || tok;
    const creatura = sc && sc.creature ? sc.creature[tok.id] : null;
    if (tok.tipo === 'pg') {
      const cat = root.SQ_DND5E && root.SQ_DND5E.INCANTESIMI;
      const rt = opz.ritratto ? opz.ritratto(tok.id) : '';
      return apri({ ...datiAlleato(pedina, creatura, cat), ritrattoHtml: rt || null }, null);
    }
    const NV = root.SQ_NEMICI5E;
    const scheda = NV && creatura ? NV.scheda(creatura.tipoMostro) : null;
    const d = datiCarta(pedina, creatura, scheda, sc && sc.noti && creatura ? sc.noti[creatura.tipoMostro] : null);
    const IM = root.SQ_IMG;
    const url = d.img && IM && IM.files && IM.files[d.img] ? IM.url(d.img) : null;
    return apri(d, url);
  }

  const SQ_CARTA5E = { datiCarta, trattoDi, datiAlleato, html, daRiaprire, apri, chiudi, dalTocco, APRI_MS, CHIUDI_MS };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ_CARTA5E;
  else root.SQ_CARTA5E = SQ_CARTA5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
