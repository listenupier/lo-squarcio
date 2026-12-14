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
  const dadi = (d) => {
    if (!Array.isArray(d)) return '';
    const [n, f, b] = d;
    return `${n}d${f}${b > 0 ? '+' + b : b < 0 ? '−' + Math.abs(b) : ''}`;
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
      const parti = [`${segno(a.bonus || 0)} a colpire`, `${dadi(a.danno)} ${tipo}`.trim()];
      if (Array.isArray(a.gittata)) parti.push(`gittata ${a.gittata[0]}/${a.gittata[1]}`);
      azioni.push({ nome: a.nome || 'Attacco', testo: parti.join(' · ') });
    }
    for (const m of fonte.manovre || []) azioni.push({ nome: nomeManovra(m), testo: 'manovra' });
    return azioni;
  }

  function difeseDi(creatura, scheda) {
    const f = creatura || scheda || {};
    const out = [];
    if ((f.resistenze || []).length) out.push('Resiste: ' + f.resistenze.join(', '));
    if ((f.immunita || []).length) out.push('Immune: ' + f.immunita.join(', '));
    if ((f.vulnerabilita || []).length) out.push('Vulnerabile: ' + f.vulnerabilita.join(', '));
    return out;
  }

  /* Dati della carta, puri: pedina della vista (PF, condizioni), creatura dello scontro, scheda del nemico */
  function datiCarta(pedina, creatura, scheda) {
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
      azioni: azioniDi(creatura, scheda),
      difese: difeseDi(creatura, scheda),
      condizioni: Array.isArray(p.condizioni) ? [...p.condizioni] : []
    };
  }

  function html(d, imgUrl) {
    const ritratto = imgUrl
      ? `<img class="cn-img" src="${esc(imgUrl)}" alt="" onerror="this.remove()">`
      : '';
    return `<div class="cn-testa">
  <div class="cn-ritratto">${ritratto}<span class="cn-iniz" aria-hidden="true">${esc(d.nome.charAt(0).toUpperCase())}</span></div>
  <div class="cn-titolo"><h2 id="cn-nome">${esc(d.nome)}</h2>
   <div class="cn-pf" aria-label="Punti ferita ${d.hp} su ${d.hpMax}"><div class="cn-barra"><i style="width:${d.pct}%"></i></div><span><b>${d.hp} / ${d.hpMax}</b> PF</span></div>
   ${d.ca != null ? `<div class="cn-ca">Classe Armatura <b>${esc(d.ca)}</b></div>` : ''}
  </div>
  <button class="cn-x" type="button" aria-label="Chiudi">×</button>
 </div>
 ${d.condizioni.length ? `<div class="cn-cond">${d.condizioni.map((c) => `<span>${esc(c)}</span>`).join('')}</div>` : ''}
 ${d.azioni.length ? `<ul class="cn-azioni">${d.azioni.map((a) => `<li><b>${esc(a.nome)}</b> ${esc(a.testo)}</li>`).join('')}</ul>` : ''}
 ${d.difese.length ? `<p class="cn-difese">${d.difese.map(esc).join(' · ')}</p>` : ''}`;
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
    box.className = 'carta-nemico5e';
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
  function dalTocco(tok, sc, v) {
    if (!tok || tok.tipo !== 'mostro') return false;
    const pedina = (v && (v.pedine || []).find((p) => p.id === tok.id)) || tok;
    const creatura = sc && sc.creature ? sc.creature[tok.id] : null;
    const NV = root.SQ_NEMICI5E;
    const scheda = NV && creatura ? NV.scheda(creatura.tipoMostro) : null;
    const d = datiCarta(pedina, creatura, scheda);
    const IM = root.SQ_IMG;
    const url = d.img && IM && IM.files && IM.files[d.img] ? IM.url(d.img) : null;
    return apri(d, url);
  }

  const SQ_CARTA5E = { datiCarta, html, daRiaprire, apri, chiudi, dalTocco, APRI_MS, CHIUDI_MS };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ_CARTA5E;
  else root.SQ_CARTA5E = SQ_CARTA5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
