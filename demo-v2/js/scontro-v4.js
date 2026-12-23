/* Scontro v4 (?ui=aaa): disposizione delle tavole di Pietro (p0-haldrim, PC e telefono in orizzontale).
   Stesse azioni dello scontro classico (data-u s5e:*), stessa mappa (#board3d-s5e) e stessa fascia del gruppo (#fascia5e-slot).
   La mappa la disegna js/board3d.js: qui solo la cornice intorno. */
(function (root) {
  'use strict';
  const ICO = 'art/comandi/';
  /* icona per ogni azione: chiave del motore -> file in art/comandi */
  const ICONE = {
    attacca: 'attacca', scatto: 'scatto', disimpegno: 'disimpegno', schivata: 'schivata', poteri: 'poteri', altro: 'altro',
    afferra: 'afferra', spingi_via: 'spingi-via', spingi_giu: 'butta-a-terra', aiuto: 'aiuta', nascondi: 'nascondi', prepara: 'prepara'
  };
  const e = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icona = (k) => (ICONE[k] ? `<img class="sv4-ico" src="${ICO}${ICONE[k]}.svg" alt="" width="24" height="24">` : '<i class="sv4-ico"></i>');

  /* ordine di turno da qui in avanti, al massimo 7 nomi */
  function ordine(sc) {
    if (!sc || !Array.isArray(sc.ordine)) return [];
    const vivi = sc.ordine.map((id) => sc.creature[id]).filter((c) => c && c.stato !== 'morto' && (c.lato === 'pg' || c.stato === 'attivo'));
    const i = Math.max(0, vivi.findIndex((c) => c.id === sc.ordine[sc.idx]));
    return vivi.slice(i).concat(vivi.slice(0, i)).slice(0, 7).map((c) => c.nome);
  }

  /* il nemico da mostrare: quello scelto, poi quello a portata, poi il più ferito */
  function nemicoInVista(v, sc) {
    const mostri = (v.pedine || []).filter((p) => p.tipo === 'mostro');
    if (!mostri.length) return null;
    const a = (c) => c && mostri.find((p) => p.x === c.x && p.y === c.y);
    const p = a(v.selezione) || a((v.celleAttacco || [])[0]) || mostri.slice().sort((x, y) => x.hp / x.hpMax - y.hp / y.hpMax)[0];
    const c = sc && sc.creature && sc.creature[p.id];
    return { nome: p.nome, hp: p.hp, hpMax: p.hpMax, ca: c ? c.ca : null, cond: (p.condizioni || []).map((x) => (typeof x === 'string' ? x : x.nome || x.id)).filter(Boolean) };
  }

  /* ultimo tiro di dado: «17 · −4 vita» oppure «9 · mancato» */
  function ultimoTiro(v) {
    const ev = (v.eventi || []).slice().reverse().find((x) => x.tiro != null && (x.tipo === 'colpo' || x.tipo === 'mancato' || x.tipo === 'salvezza'));
    if (!ev) return '';
    const n = typeof ev.tiro === 'object' ? (ev.tiro.tot != null ? ev.tiro.tot : ev.tiro.totale) : ev.tiro;
    if (n == null) return '';
    const esito = ev.tipo === 'mancato' ? 'mancato' : ev.inflitti ? `−${ev.inflitti} vita` : ev.colpito ? 'a segno' : 'resiste';
    return `${n} · ${esito}`;
  }

  function voce(k, nome, attiva, extra) {
    return `<button type="button" class="sv4-voce" data-u="${k}" ${attiva ? '' : 'disabled'} ${extra || ''}>${icona(nome.k)}<span>${e(nome.t)}</span></button>`;
  }

  function pannelloPoteri(div, v) {
    return div.prioritarie.map((a) => `<button type="button" class="sv4-voce sv4-pot" data-u="s5e:${a.k}" aria-pressed="${v.modo === a.k}" ${a.ok ? '' : 'disabled'}><span>${e(a.n)}${a.resto == null ? '' : ` <i class="sv4-n">${a.resto}</i>`}</span>${a.d ? `<small>${e(a.d)}</small>` : ''}</button>`).join('');
  }
  function pannelloAltro(div, v) {
    return div.manovre.map((a) => `<button type="button" class="sv4-voce" data-u="s5e:${a.k}" aria-pressed="${v.modo === a.k}" ${a.ok ? '' : 'disabled'}>${icona(a.k)}<span>${e(a.n)}</span></button>`).join('');
  }

  function azioni(v, div, pan, ctx) {
    const r = v.risorse || {};
    if (ctx.ultimo) return '<div class="sv4-lista"><p class="sv4-nota">Il dado sta ancora rotolando.</p></div>';
    if (v.esito) {
      return `<div class="sv4-lista"><p class="sv4-nota">${v.esito === 'vittoria' ? 'Scontro vinto.' : 'Scontro perso.'}</p></div>${ctx.fine || ''}`;
    }
    if (!v.tuoTurno) return `<div class="sv4-lista"><p class="sv4-nota">${v.turnoDiPg ? 'Tocca a ' + e(v.turnoDi) + '.' : 'Tocca ai nemici.'}</p></div>`;
    const fine = `<button type="button" class="sv4-fine" data-u="s5e:fine">Fine turno</button>`;
    if (pan === 'poteri' || pan === 'altro') {
      const titolo = pan === 'poteri' ? 'Poteri' : 'Altro';
      return `<div class="sv4-pan-h"><b>${titolo}</b><button type="button" class="sv4-x" data-u="s5e_pannello:${pan}" aria-label="Chiudi">×</button></div>
<div class="sv4-lista">${pan === 'poteri' ? pannelloPoteri(div, v) : pannelloAltro(div, v)}<button type="button" class="sv4-voce sv4-indietro" data-u="s5e_pannello:${pan}"><span>Indietro</span></button></div>${fine}`;
    }
    const puoColpire = (r.azione || r.attacchiRimasti > 0) && (v.celleAttacco || []).length > 0;
    return `<div class="sv4-lista">
${voce('s5e_attacca', { k: 'attacca', t: 'Attacca' }, puoColpire)}
${voce('s5e:scatto', { k: 'scatto', t: 'Scatto' }, r.azione)}
${voce('s5e:disimpegno', { k: 'disimpegno', t: 'Disimpegno' }, r.azione)}
${voce('s5e:schivata', { k: 'schivata', t: 'Schivata' }, r.azione)}
${div.prioritarie.length ? voce('s5e_pannello:poteri', { k: 'poteri', t: 'Poteri' }, true) : ''}
${div.manovre.length ? voce('s5e_pannello:altro', { k: 'altro', t: 'Altro' }, true) : ''}
</div>${div.prioritarie.length ? `<div class="sv4-pc-pot"><b>Poteri</b>${pannelloPoteri(div, v)}</div>` : ''}${fine}`;
  }

  function menu(ctx) {
    return `<div class="sv4-menu-pan" role="dialog" aria-label="Menu">
<div class="sv4-pan-h"><b>Menu</b><button type="button" class="sv4-x" data-u="s5e_pannello:menu" aria-label="Chiudi">×</button></div>
<button type="button" class="sv4-riga" data-u="s5e_pannello:cronaca">Cronaca dello scontro</button>
<button type="button" class="sv4-riga" data-u="toggle_scossa">Dadi con lo scuotimento: ${ctx.scossa ? 'sì' : 'no'}</button>
<button type="button" class="sv4-riga" data-u="s5e_suono">Suono: ${ctx.suono ? 'acceso' : 'spento'}</button>
<button type="button" class="sv4-riga" data-u="tab:scheda">Scheda</button>
<button type="button" class="sv4-riga" data-u="tab:diario">Diario</button>
${ctx.esci ? '<button type="button" class="sv4-riga" data-u="s5e_esci">Esci dallo scontro</button>' : ''}
</div>`;
  }

  function cronaca(v) {
    return `<div class="sv4-menu-pan sv4-cronaca" role="dialog" aria-label="Cronaca">
<div class="sv4-pan-h"><b>Cronaca</b><button type="button" class="sv4-x" data-u="s5e_pannello:cronaca" aria-label="Chiudi">×</button></div>
<div class="sv4-cronaca-b">${(v.log || []).slice(-14).reverse().map((t) => `<p>${e(t)}</p>`).join('')}</div></div>`;
  }

  /* ctx: { titolo, ultimo (l'ultimo dado rotola: niente esito), div, pan, sc, messaggio (html), consiglio (html), fine (html), scossa, suono, esci } */
  function vista(v, ctx) {
    const r = v.risorse || {};
    const nem = nemicoInVista(v, ctx.sc);
    const ord = ordine(ctx.sc);
    const pan = ctx.pan;
    const tiro = ultimoTiro(v);
    const nemTxt = nem ? `<b>${e(nem.nome)}</b> · ${nem.hp}/${nem.hpMax}${nem.ca != null ? ` · Armatura ${nem.ca}` : ''}${nem.cond.length ? `<i>${e(nem.cond.join(', '))}</i>` : ''}` : '';
    return `<div class="arena5e sv4${ctx.piana ? ' sv4-piana' : ''}${pan ? ' sv4-con-' + pan : ''}">
<header class="sv4-top">
 <span class="sv4-giro">Giro ${v.round || 1}</span>
 <div class="sv4-tit"><h2>${ctx.titolo}</h2>${ord.length > 1 ? `<p>${ord.map(e).join(' › ')}</p>` : ''}</div>
 ${!v.esito && v.tuoTurno ? `<div class="sv4-ris"><span>Passi ${r.movimento ?? 0}</span><span class="${r.azione ? '' : 'speso'}">${r.azione ? 'Azione' : r.attacchiRimasti > 0 ? r.attacchiRimasti + ' attacchi' : 'Azione usata'}</span></div>` : '<div class="sv4-ris"></div>'}
 <button type="button" class="sv4-apri-menu" data-u="s5e_pannello:menu" aria-label="Menu" aria-expanded="${pan === 'menu'}"><i></i><i></i><i></i></button>
</header>
<aside class="sv4-gruppo"><div id="fascia5e-slot"></div></aside>
<div class="sv4-mappa arena-mappa">
 <div class="board3d-wrap"><div id="board3d-s5e" style="width:100%;height:100%"></div></div>
 ${ctx.messaggio || ''}${ctx.consiglio || ''}
</div>
<aside class="sv4-nemico">${nem ? `<b>${e(nem.nome)}</b><span>Vita ${nem.hp}/${nem.hpMax}</span>${nem.ca != null ? `<span>Armatura ${nem.ca}</span>` : ''}${nem.cond.length ? `<i>${e(nem.cond.join(', '))}</i>` : ''}` : ''}</aside>
<nav class="sv4-azioni" aria-label="Azioni">${azioni(v, ctx.div, pan, ctx)}</nav>
<footer class="sv4-piede">
 <div class="sv4-log">${(v.log || []).slice(-2).map((t) => `<p>${e(t)}</p>`).join('')}</div>
 <div class="sv4-tiro">${tiro ? `<img src="${ICO}d20.svg" alt="" width="24" height="24"><span>${e(tiro)}</span>` : ''}</div>
 <div class="sv4-nem-riga">${nemTxt}</div>
 ${!v.esito && v.tuoTurno && ctx.div.manovre.length ? `<div class="sv4-pc-altro"><b>Altro</b>${pannelloAltro(ctx.div, v)}</div>` : ''}
</footer>
${pan === 'menu' ? menu(ctx) : ''}${pan === 'cronaca' ? cronaca(v) : ''}
</div>`;
  }

  const SQ_SCONTRO_V4 = { vista, ordine, nemicoInVista, ultimoTiro, ICONE };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ_SCONTRO_V4;
  else root.SQ_SCONTRO_V4 = SQ_SCONTRO_V4;
})(typeof globalThis !== 'undefined' ? globalThis : this);
