/* Interfaccia AAA: profondità leggera.
   - carte e copertine che si inclinano verso il dito o il mouse, con un riflesso;
   - braci che salgono sulla copertina della home.
   Solo con <html data-ui="aaa">; niente se l'utente chiede meno movimento. Nessuna libreria. */
(function (root) {
  'use strict';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const tondo = (v) => Math.round(v * 100) / 100 || 0;

  /* x,y: punto dentro l'elemento (px); w,h: dimensioni; max: gradi massimi.
     rx/ry: rotazione in gradi; gx/gy: posizione del riflesso in % (0-100). Puro, per i test. */
  function inclinazione(x, y, w, h, max) {
    if (!(w > 0) || !(h > 0)) return { rx: 0, ry: 0, gx: 50, gy: 50 };
    const nx = clamp(x / w, 0, 1), ny = clamp(y / h, 0, 1);
    return { rx: tondo((0.5 - ny) * 2 * max), ry: tondo((nx - 0.5) * 2 * max), gx: tondo(nx * 100), gy: tondo(ny * 100) };
  }

  const API = { inclinazione };
  if (typeof module !== 'undefined') { module.exports = API; return; }
  root.SQ_UI_FX = API;

  const doc = root.document, html = doc.documentElement;
  const attivo = () => html.dataset.ui === 'aaa' && !root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const INCLINABILI = '.eroe-r,.zaino>.carta,.pick>.carta,.home-c1 .hero,.sch-c1>.carta,.nem,.creat,.carta:has(>.art)';
  const MAX = { hero: 3, carta: 7 };

  /* ---------- inclinazione ---------- */
  let corrente = null, raf = 0, ultimo = null;
  function applica() {
    raf = 0;
    if (!corrente || !ultimo) return;
    const r = corrente.getBoundingClientRect();
    const max = corrente.classList.contains('hero') ? MAX.hero : MAX.carta;
    const t = inclinazione(ultimo.x - r.left, ultimo.y - r.top, r.width, r.height, max);
    const s = corrente.style;
    s.setProperty('--rx', t.rx + 'deg'); s.setProperty('--ry', t.ry + 'deg');
    s.setProperty('--gx', t.gx + '%'); s.setProperty('--gy', t.gy + '%');
  }
  function lascia(el) {
    if (!el) return;
    el.classList.remove('fx-su');
    ['--rx', '--ry', '--gx', '--gy'].forEach((p) => el.style.removeProperty(p));
  }
  doc.addEventListener('pointermove', (e) => {
    if (!attivo()) return;
    const el = e.target.closest && e.target.closest(INCLINABILI);
    if (el !== corrente) { lascia(corrente); corrente = el; if (el) el.classList.add('fx-su'); }
    if (!el) return;
    ultimo = { x: e.clientX, y: e.clientY };
    if (!raf) raf = root.requestAnimationFrame(applica);
  }, { passive: true });
  const fine = () => { lascia(corrente); corrente = null; };
  doc.addEventListener('pointerleave', fine);
  doc.addEventListener('pointercancel', fine);
  doc.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') fine(); });

  /* ---------- braci sulla copertina della home ---------- */
  const N = 34;
  let tela = null, ctx = null, braci = [], visibile = false, loop = 0;
  function nuova(w, h, dalFondo) {
    return { x: Math.random() * w, y: dalFondo ? h + Math.random() * 40 : Math.random() * h, r: 0.6 + Math.random() * 1.6,
      v: 0.25 + Math.random() * 0.6, d: (Math.random() - 0.5) * 0.3, f: Math.random() * Math.PI * 2, a: 0.35 + Math.random() * 0.5 };
  }
  function disegna() {
    loop = 0;
    if (!tela || !tela.isConnected || !visibile || doc.hidden || !attivo()) return;
    const w = tela.width, h = tela.height;
    ctx.clearRect(0, 0, w, h);
    for (const b of braci) {
      b.y -= b.v; b.f += 0.03; b.x += b.d + Math.sin(b.f) * 0.25;
      if (b.y < -10) Object.assign(b, nuova(w, h, true));
      ctx.globalAlpha = b.a * clamp(b.y / h, 0, 1);
      ctx.fillStyle = '#c9ae7b';
      ctx.shadowColor = 'rgba(201,174,123,.8)'; ctx.shadowBlur = 6;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    }
    loop = root.requestAnimationFrame(disegna);
  }
  const osserva = 'IntersectionObserver' in root ? new IntersectionObserver((v) => {
    visibile = v.some((x) => x.isIntersecting);
    if (visibile && !loop) loop = root.requestAnimationFrame(disegna);
  }) : null;
  function aggancia() {
    const hero = doc.querySelector('.home-c1 .hero');
    if (!hero || !attivo()) return;
    if (tela && tela.parentNode === hero) return;
    tela = doc.createElement('canvas');
    tela.className = 'fx-braci'; tela.setAttribute('aria-hidden', 'true');
    hero.appendChild(tela);
    const r = hero.getBoundingClientRect();
    tela.width = Math.max(1, Math.round(r.width)); tela.height = Math.max(1, Math.round(r.height));
    ctx = tela.getContext('2d');
    braci = Array.from({ length: N }, () => nuova(tela.width, tela.height, false));
    if (osserva) { osserva.disconnect(); osserva.observe(hero); } else { visibile = true; }
    if (!loop) loop = root.requestAnimationFrame(disegna);
  }
  doc.addEventListener('visibilitychange', () => { if (!doc.hidden && !loop) loop = root.requestAnimationFrame(disegna); });
  function avvia() {
    const app = doc.getElementById('app');
    if (!app) return;
    new MutationObserver(aggancia).observe(app, { childList: true });
    aggancia();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', avvia); else avvia();
})(typeof window !== 'undefined' ? window : globalThis);
