/* Lobby v4 (?ui=aaa): codice della partita, chi è seduto e se è pronto, «Comincia la discesa».
   Solo HTML: i dati li prepara ui.js. Tavola di riferimento: stile-v4 «03 Lobby». */
(function (root) {
  'use strict';
  const POSTI_MAX = 6;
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

  /* il codice si legge lettera per lettera, come nella tavola */
  const codiceSpaziato = (c) => e(String(c || '').split('').join(' '));

  function riga(r) {
    const volto = r.img ? `<span class="lv4-volto">${r.img}</span>` : '<span class="lv4-volto"></span>';
    return `<li class="lv4-riga${r.mio ? ' mio' : ''}${r.pronto ? ' pronto' : ''}">${volto}<b>${e(r.nome)}</b><i>${e(r.stato)}</i></li>`;
  }

  function vista(d) {
    const righe = (d.righe || []).map(riga).join('');
    const liberi = Array.from({ length: postiLiberi((d.righe || []).length) }, () => '<li class="lv4-riga libero"><span class="lv4-volto"></span><b>Posto libero</b><i></i></li>').join('');
    const bottone = d.bottone
      ? `<button type="button" class="lv4-via${d.bottone.scelto ? ' scelto' : ''}" ${d.bottone.attr}>${e(d.bottone.testo)}</button>`
      : '';
    return `<section class="lv4" aria-labelledby="lv4-tit">
<div class="lv4-scena" aria-hidden="true"><i class="lv4-nebbia"></i></div>
<div class="lv4-col">
 <h1 id="lv4-tit" class="lv4-tit">Lobby</h1>
 ${d.codice ? `<p class="lv4-cod-lbl">Codice della partita</p>
 <button type="button" class="lv4-cod" data-u="copialink" aria-label="Codice ${e(d.codice)}: tocca per copiare il link">${codiceSpaziato(d.codice)}</button>` : '<p class="lv4-cod-lbl lv4-solo">Partita su questo telefono</p>'}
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
})(typeof globalThis !== 'undefined' ? globalThis : this);
