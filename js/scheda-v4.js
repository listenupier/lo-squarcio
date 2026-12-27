/* Scheda del personaggio v4 (?ui=aaa), dalla tavola di stile di Pietro (riquadro «Borin»).
   Solo HTML: i dati li prepara ui.js. Il resto della scheda (zaino, scelte di livello) va in d.sotto. */
(function (root) {
  'use strict';
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ICO = 'art/comandi/';
  const CAR = [['FOR', 'Forza'], ['DES', 'Destrezza'], ['COS', 'Costituzione'], ['INT', 'Intelligenza'], ['SAG', 'Saggezza'], ['CAR', 'Carisma']];

  /* percentuale della barra, sempre tra 0 e 100 */
  function quota(v, max) {
    const m = Number(max) || 0;
    if (m <= 0) return 0;
    return Math.max(0, Math.min(100, Math.round((Number(v) || 0) / m * 100)));
  }

  const barra = (k, nome, v, max) => `<div class="sk4-barra sk4-${k}"><div class="sk4-bt"><span>${nome}</span><b>${e(v)} / ${e(max)}</b></div><i style="--q:${quota(v, max)}%"></i></div>`;

  function vista(d) {
    const st = d.stats || {};
    const car = CAR.map(([k, n]) => `<li><span>${n}</span><b>${e(st[k] ?? 10)}</b></li>`).join('');
    // prendi = l'azione che mette in mano quell'arma: c'è solo fuori dallo scontro, sulle armi che non si tengono già
    const ogg = (d.oggetti || []).map((o) => {
      const dentro = `${o.fig || `<img src="${ICO}${o.ico || 'attacca'}.svg" alt="" width="24" height="24">`}<span>${e(o.nome)}${o.nota ? `<small>${e(o.nota)}</small>` : ''}${o.prendi ? '<small class="sk4-prendi">Tocca per impugnare</small>' : ''}</span>`;
      return o.prendi ? `<li><button type="button" class="sk4-ogg" data-a="${e(JSON.stringify(o.prendi))}">${dentro}</button></li>` : `<li class="sk4-ogg${o.mano ? ' sk4-mano' : ''}">${dentro}</li>`;
    }).join('');
    const poteri = (d.poteri || []).map((p) => `<li class="sk4-pot"><img src="${ICO}poteri.svg" alt="" width="24" height="24"><span><b>${e(p.nome)}</b>${p.sub ? `<small>${e(p.sub)}</small>` : ''}</span>${p.desc ? `<p>${e(p.desc)}</p>` : ''}</li>`).join('');
    return `<section class="sk4" aria-labelledby="sk4-nome">
<div class="sk4-sfondo" aria-hidden="true"><span class="sk4-volto">${d.volto || ''}</span></div>
<div class="sk4-main">
 <header class="sk4-testa">
  <div><h1 id="sk4-nome" class="sk4-nome">${e(d.nome)}</h1><p class="sk4-chi">${e(d.chi)}</p></div>
  <p class="sk4-liv">Livello <b>${e(d.livello)}</b></p>
 </header>
 ${d.scelte ? `<div class="sk4-scelte">${d.scelte}</div>` : ''}
 <div class="sk4-col">
  <ul class="sk4-car" aria-label="Caratteristiche">${car}</ul>
  <div class="sk4-destra">
   ${barra('vita', 'Vita', d.hp, d.hpMax)}
   ${d.sanMax ? barra('san', 'Sanità', d.san, d.sanMax) : ''}
   <p class="sk4-riga"><span>Lumite</span><b>${e(d.lumite ?? 0)}</b></p>
   <p class="sk4-riga sk4-ca"><img src="${ICO}armatura.svg" alt="" width="24" height="24"><span>Classe Armatura</span><b>${e(d.ca)}</b></p>
   ${ogg ? `<ul class="sk4-oggetti" aria-label="Equipaggiamento">${ogg}</ul>` : ''}
  </div>
 </div>
 ${poteri ? `<div class="sk4-poteri"><h2>${(d.poteri || []).length > 1 ? 'Poteri' : 'Potere'}</h2><ul>${poteri}</ul></div>` : ''}
 ${d.sotto ? `<div class="sk4-sotto">${d.sotto}</div>` : ''}
</div>
</section>`;
  }

  /* versione corta per lo scontro: chi è, vita, armatura, caratteristiche, cosa porta, poteri */
  function compatta(d) {
    const st = d.stats || {};
    const ogg = (d.oggetti || []).map((o) => `<li>${o.fig || `<img src="${ICO}${o.ico || 'attacca'}.svg" alt="" width="22" height="22">`}<span>${e(o.nome)}${o.nota ? ` <small>${e(o.nota)}</small>` : ''}</span></li>`).join('');
    const pot = (d.poteri || []).map((p) => `<li><b>${e(p.nome)}</b>${p.sub ? ` <small>${e(p.sub)}</small>` : ''}${p.desc ? `<p>${e(p.desc)}</p>` : ''}</li>`).join('');
    return `<div class="sk4c">
<p class="sk4c-chi"><b>${e(d.nome)}</b> ${e(d.chi)} · livello ${e(d.livello)}</p>
${d.primo ? d.primo + (ogg ? `<h3>Equipaggiamento</h3><ul class="sk4c-ogg">${ogg}</ul>` : "") : ""}
${barra('vita', 'Vita', d.hp, d.hpMax)}
<p class="sk4c-ca">Classe Armatura <b>${e(d.ca)}</b>${d.lumite != null ? ` · Lumite <b>${e(d.lumite)}</b>` : ''}</p>
<ul class="sk4c-car">${CAR.map(([k, n]) => `<li><span>${n.slice(0, 3)}</span><b>${e(st[k] ?? 10)}</b></li>`).join('')}</ul>
${ogg && !d.primo ? `<h3>Equipaggiamento</h3><ul class="sk4c-ogg">${ogg}</ul>` : ''}
${pot ? `<h3>Poteri</h3><ul class="sk4c-pot">${pot}</ul>` : ''}
${d.sotto || ''}
</div>`;
  }

  const SQ_SCHEDA_V4 = { vista, compatta, quota, CAR };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ_SCHEDA_V4;
  else root.SQ_SCHEDA_V4 = SQ_SCHEDA_V4;
})(typeof globalThis !== 'undefined' ? globalThis : this);
