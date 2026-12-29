/* Lobby v4 (?ui=aaa): codice della partita, chi è seduto e se è pronto, «Comincia la discesa».
   Solo HTML: i dati li prepara ui.js. Tavola di riferimento: stile-v4 «03 Lobby». */
(function (root) {
  'use strict';
  const POSTI_MAX = 8;
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* «Pronto» o «Pronta» secondo il personaggio; chi non ha posato il gettone è «In attesa» */
  function statoGiocatore(p, pronti, fase) {
    if (fase !== 'citta') return 'Al tavolo';
    if (!pronti || !pronti[p.id]) return 'In attesa';
    return p.genere === 'f' ? 'Pronta' : 'Pronto';
  }

  /* posti liberi da mostrare: almeno uno finché non si arriva al massimo */
  function postiLiberi(n) {
    if (n >= POSTI_MAX) return 0;
    return Math.max(1, Math.min(POSTI_MAX, 4) - n);
  }

  /* scena della tavola mobile: pozzo dipinto, argano in tre pezzi (telaio, corde, tamburo) sopra lo sfondo,
     tutti registrati sulla stessa tela 2532×1170 (css/lobby-v4.css li posiziona in unità della tela) */
  const SCENA = `<div class="lv4-scena" aria-hidden="true"><div class="mz-palco"><img class="mz-fondo" src="art/lobby/fondo.webp" alt="" decoding="async"><img class="mz-telaio" src="art/lobby/telaio.webp" alt="" decoding="async"><div class="mz-corde"><img src="art/lobby/corde.webp" alt="" decoding="async"></div><div class="mz-tam"><img src="art/lobby/tamburo.webp" alt="" decoding="async"><i class="mz-giri"></i></div></div><i class="lv4-nebbia"></i></div>`;

  /* il codice si legge lettera per lettera, come nella tavola */
  const codiceSpaziato = (c) => e(String(c || '').split('').join(' '));

  const NOME_LUNGO = 8; /* da 8 lettere il nome non sta intero in una colonna da 8 su telefono */
  function riga(r) {
    const volto = r.img ? `<span class="lv4-volto">${r.img}</span>` : '<span class="lv4-volto"></span>';
    return `<li class="lv4-riga${r.mio ? ' mio' : ''}${r.pronto ? ' pronto' : ''}${r.via ? ' via' : ''}">${volto}<b${String(r.nome || '').length >= NOME_LUNGO ? ' class="lungo"' : ''}>${e(r.nome)}</b><i>${e(r.stato)}</i></li>`;
  }

  function vista(d) {
    const righe = (d.righe || []).map(riga).join('');
    const liberi = Array.from({ length: postiLiberi((d.righe || []).length) }, () => '<li class="lv4-riga libero"><span class="lv4-volto"></span><b>Posto libero</b><i></i></li>').join('');
    const bottone = d.bottone
      ? `<button type="button" class="lv4-via${d.bottone.scelto ? ' scelto' : ''}" ${d.bottone.attr}>${e(d.bottone.testo)}</button>`
      : '';
    return `<section class="lv4" aria-labelledby="lv4-tit">
${SCENA}
<div class="lv4-col">
 <h1 id="lv4-tit" class="lv4-tit">Lobby</h1>${d.nome ? `<p class="lv4-nome">${e(d.nome)}</p>` : ''}
 ${d.codice ? `<p class="lv4-cod-lbl">Codice della partita</p>
 <button type="button" class="lv4-cod" data-u="copialink" aria-label="Codice ${e(d.codice)}: tocca per copiare il link">${codiceSpaziato(d.codice)}</button>` : '<p class="lv4-cod-lbl lv4-solo">Partita su questo telefono</p>'}
 ${d.codice ? `<button type="button" class="lv4-copia" data-u="copialink">Copia codice</button>` : ''}
 ${d.codice && d.qr ? `<button type="button" class="lv4-qr" data-u="qr" aria-label="Mostra il codice QR grande">${d.qr}</button>` : ''}
 <p class="lv4-conto">${(d.righe || []).length} / ${POSTI_MAX} giocatori</p>
 <ul class="lv4-lista">${righe}${liberi}</ul>
 ${d.nota ? `<p class="lv4-nota">${e(d.nota)}</p>` : ''}
 ${bottone}
 ${d.sotto || ''}
</div>
</section>`;
  }

  const SQ_LOBBY_V4 = { vista, statoGiocatore, postiLiberi, POSTI_MAX };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ_LOBBY_V4;
  else root.SQ_LOBBY_V4 = SQ_LOBBY_V4;

  /* «Comincia la discesa»: prima l'argano gira e le corde scendono nel pozzo, poi il gettone si posa davvero */
  const GIRO_MS = 1300;
  let girando = false;
  function argano(ev) {
    const b = ev.target.closest && ev.target.closest('.lv4-via');
    if (!b || b.dataset.via === '1' || b.classList.contains('scelto') || !/discesa/.test(b.textContent)) return;
    if (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    ev.preventDefault();
    ev.stopImmediatePropagation();
    if (girando) return;
    girando = true;
    const lv = b.closest('.lv4');
    if (lv) lv.classList.add('gira');
    root.setTimeout(() => {
      girando = false;
      const ora = b.isConnected ? b : root.document.querySelector('.lv4-via');
      if (ora) { ora.dataset.via = '1'; ora.click(); delete ora.dataset.via; }
      const l2 = root.document.querySelector('.lv4');
      if (l2) l2.classList.remove('gira');
    }, GIRO_MS);
  }
  if (root.document && root.document.addEventListener) root.document.addEventListener('click', argano, true);
})(typeof globalThis !== 'undefined' ? globalThis : this);
