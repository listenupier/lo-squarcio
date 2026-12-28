/* Creazione del personaggio in sette passi (css/crea-v4.css). Solo HTML: i dati li prepara datiCrea() in ui.js,
   le regole stanno in js/dnd5e/creazione5e.js. A destra la figura intera, che cambia a ogni scelta. */
(function (root) {
  'use strict';
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PASSI = ['Razza', 'Classe', 'Aspetto', 'Passato', 'Abilità', 'Doti', 'Nome'];
  const NOMI_STAT = { FOR: 'Forza', DES: 'Destrezza', COS: 'Costituzione', INT: 'Intelligenza', SAG: 'Saggezza', CAR: 'Carisma' };
  const A_COSA = { FOR: 'colpi pesanti, spinte, corde', DES: 'archi e lame leggere, schivare', COS: 'quanta Vita hai', INT: 'magia da libro, indagare', SAG: 'fede, istinto, e quanto Eco hai', CAR: 'parlare, patti, magia di sangue' };

  const tasto = (u, on, dentro, cls = '') => `<button type="button" class="${cls}" data-u="${e(u)}" aria-pressed="${!!on}">${dentro}</button>`;
  const spiega = (tit, testo, sotto = '') => `<aside class="c5-spiega"><b>${e(tit)}</b><p>${testo}</p>${sotto ? `<p class="c5-storia">${e(sotto)}</p>` : ''}</aside>`;

  function stirpe(d) {
    return `<div class="c5-due" role="group" aria-label="Genere">${tasto('genere:m', d.genere !== 'f', 'Uomo', 'c5-pillola')}${tasto('genere:f', d.genere === 'f', 'Donna', 'c5-pillola')}</div>
<div class="c5-razze" role="group" aria-label="Razza">${d.razze.map((r) => tasto('razza5e:' + r.id, r.id === d.razza.id, `<img src="${e(r.volto)}" alt="" loading="lazy" decoding="async"><span>${e(r.nome)}</span>`, 'c5-razza')).join('')}</div>`;
  }
  function mestiere(d) {
    return `<div class="c5-classi" role="group" aria-label="Classe">${d.classi.map((c) => tasto('classe5e:' + c.id, c.id === d.classe.id, `<img src="${e(c.icona)}" alt=""><span><b>${e(c.nome)}</b><small>${e(c.ruolo)}</small></span>`, 'c5-classe')).join('')}</div>
<p class="c5-nota">Non è per sempre: al campo puoi cambiarla, e dal livello 2 averne due.</p>`;
  }
  /* solo ciò che poi si vede sul corpo 3D (js/dnd5e/aspetto5e.js): a destra c'è lo specchio dal vivo (js/specchio3d.js) */
  function aspetto(d) {
    const L = d.look, o = d.aspetto, riga = (tit, dentro, nota = '') => `<div class="c5-riga"><h3>${tit}${nota ? ` <small>${nota}</small>` : ''}</h3>${dentro}</div>`;
    const colori = (campo, voci) => `<div class="c5-colori" role="group" aria-label="${campo}">${voci.map((v) => `<button type="button" class="c5-colore${v.colore ? '' : ' suo'}" data-u="look:${campo}.${e(v.id)}" aria-pressed="${String(v.id) === String(L[campo])}" aria-label="${e(v.nome)}" title="${e(v.nome)}"${v.colore ? ` style="--c:${e(v.colore)}"` : ''}></button>`).join('')}</div>`;
    const parole = (campo, voci) => `<div class="c5-gettoni" role="group" aria-label="${campo}">${voci.map((v) => tasto(`look:${campo}.${v.id}`, String(v.id) === String(L[campo]), e(v.nome), 'c5-gettone')).join('')}</div>`;
    return [
      riga('Pelle', colori('pelle', o.pelli)),
      o.cappuccio ? riga('Cappuccio', parole('cappuccio', [{ id: true, nome: 'Alzato' }, { id: false, nome: 'Abbassato' }]), 'alzato copre i capelli') : '',
      o.capelli.length ? riga('Capelli', parole('capelli', o.capelli)) : '',
      o.crini.length ? riga(o.capelli.length ? 'Colore' : 'Colore della barba', colori('crini', o.crini)) : '',
      o.barbe.length ? riga('Barba', parole('barba', o.barbe)) : '',
      o.segni.length ? riga('Segni sul viso', parole('segno', o.segni)) : '',
      d.vesti.length > 1 ? riga('Abito', `<div class="c5-gettoni" role="group" aria-label="Abito">${d.vesti.map((v) => tasto('veste:' + v.id, v.id === d.veste, e(v.nome), 'c5-gettone')).join('')}</div>`, 'non cambia la Difesa') : '',
      riga('Colore degli abiti', colori('stoffa', o.stoffe)),
      riga('Statura', parole('alto', [{ id: -1, nome: 'Bassa' }, { id: 0, nome: 'Media' }, { id: 1, nome: 'Alta' }])),
      riga('Corporatura', parole('largo', [{ id: -1, nome: 'Asciutta' }, { id: 0, nome: 'Media' }, { id: 1, nome: 'Robusta' }]))
    ].join('');
  }
  function passato(d) {
    return `<h3>Chi eri</h3><div class="c5-lista" role="group" aria-label="Chi eri">${d.origini.map((b) => tasto('bg:' + b.id, b.id === d.origine.id, `<b>${e(b.nome)}</b><small>${e(b.desc)}</small>`, 'c5-voce')).join('')}</div>
<h3>Che cosa ti fa paura <small>torna quando la mente cede</small></h3><div class="c5-lista" role="group" aria-label="Paura">${d.paure.map((b) => tasto('seme:' + b.id, b.id === d.paura.id, `<b>${e(b.nome)}</b><small>${e(b.desc)}</small>`, 'c5-voce')).join('')}</div>`;
  }
  /* una sola abilità speciale: si usa una volta a giro, su di sé o su chi è vicino (js/dnd5e/doni5e.js) */
  function abilita(d) {
    return `<h3>La tua abilità speciale <small>una volta a giro, gratis</small></h3>
<div class="c5-doni" role="group" aria-label="Abilità speciale">${d.doni.map((x) => tasto('dono:' + x.id, x.id === d.dono.id, `<img src="${e(x.icona)}" alt=""><span><b>${e(x.nome)}</b><small>${e(x.breve)}</small></span>`, 'c5-classe')).join('')}</div>`;
  }
  function doti(d) {
    const gruppo = (tit, quante, voci, u) => (voci.length > quante ? `<h3>${e(tit)} <small>${quante === 1 ? 'una' : quante} a scelta${voci.filter((v) => v.on).length < quante ? `, ne manca${quante - voci.filter((v) => v.on).length === 1 ? ' una' : 'no ' + (quante - voci.filter((v) => v.on).length)}` : ''}</small></h3><div class="c5-gettoni">${voci.map((v) => tasto(`${u}:${v.id}`, v.on, `${v.icona ? `<img src="${e(v.icona)}" alt="">` : ''}<span>${e(v.nome)}</span>`, 'c5-gettone')).join('')}</div>` : '');
    return `<h3>Caratteristiche <small>tocca due numeri per scambiarli</small></h3>
<div class="c5-stat" role="group" aria-label="Caratteristiche">${d.stat.map((s) => tasto('scambia:' + s.id, d.presa === s.id, `<b>${s.v}</b><span>${e(NOMI_STAT[s.id])}</span>${s.pri ? '<i>la tua</i>' : ''}`, `c5-num${s.pri ? ' pri' : ''}`)).join('')}</div>
${d.avviso ? `<p class="c5-avviso">${e(d.avviso)}</p>` : ''}
${d.armi.length > 1 ? `<h3>Arma</h3><div class="c5-armi" role="group" aria-label="Arma">${d.armi.map((a, i) => tasto('arma5e:' + i, i === d.arma, `${a.fig || ''}<span>${e(a.nome)}</span><small>${e(a.danno)}</small>`, 'c5-arma')).join('')}</div>` : ''}
${d.magie.map((g) => gruppo(g.livello ? 'Magie' : 'Trucchetti', g.quante, g.voci, 'magia5e')).join('')}
${gruppo('Competenze', d.competenze.quante, d.competenze.voci, 'comp5e')}
${d.cambiato ? '<button type="button" class="c5-link" data-u="consigliato">Rimetti tutto come consigliato</button>' : ''}`;
  }
  function nome(d) {
    return `<label class="c5-nome"><span>Come ti chiami?</span><input id="pn" maxlength="30" placeholder="Scrivi un nome" autocomplete="off" value="${e(d.nome)}"></label>
<dl class="c5-riepilogo">${d.riepilogo.map(([k, v]) => `<div><dt>${e(k)}</dt><dd>${e(v)}</dd></div>`).join('')}</dl>`;
  }
  const CORPO = [stirpe, mestiere, aspetto, passato, abilita, doti, nome];

  function nota(d) {
    if (d.passo === 0) return spiega(d.razza.nome, d.razza.tratti.map((t) => `<em>${e(t.nome)}.</em> ${e(t.desc)}`).join(' '), d.razza.storia);
    if (d.passo === 1) return spiega(`${d.classe.nome}: ${d.classe.ruolo}`, d.classe.poteri.map((t) => `<em>${e(t.nome)}.</em> ${e(t.desc)}`).join(' '), d.classe.storia);
    if (d.passo === 3) return spiega(d.origine.nome, e(d.origine.desc), d.origine.storia);
    if (d.passo === 4) return spiega(d.dono.nome, e(d.dono.desc));
    if (d.passo === 5) return d.presa ? spiega(NOMI_STAT[d.presa], `Serve per: ${e(A_COSA[d.presa])}. Tocca un altro numero per scambiarli.`) : d.voce ? spiega(d.voce.nome, e(d.voce.desc)) : '';
    return '';
  }

  function piede(d) {
    const ultimo = d.passo === PASSI.length - 1;
    const via = ultimo
      ? d.alTavolo
        ? '<button type="button" class="hv-pennellata c5-via" data-u="crea">Siediti al tavolo</button>'
        : '<button type="button" class="c5-amici" data-u="crea:amici">Apri la lobby con gli amici</button><button type="button" class="hv-pennellata c5-via" data-u="crea:solo">Scendi</button>'
      : `<button type="button" class="hv-pennellata c5-via" data-u="passo5e:${d.passo + 1}">Avanti</button>`;
    const indietro = d.passo ? `<button type="button" class="c5-link" data-u="passo5e:${d.passo - 1}">Indietro</button>` : d.annulla ? '<button type="button" class="c5-link" data-u="nuovo_pg_x">Annulla</button>' : '';
    return `<footer class="c5-piede">${indietro}${ultimo ? '' : '<button type="button" class="c5-link" data-u="acaso">A caso</button>'}${via}</footer>`;
  }

  function vista(d) {
    return `<div class="c4 c5" data-passo="${d.passo}">
<div class="hv-sfondo c4-sfondo" aria-hidden="true">${d.scena}</div>
<div class="c5-scena"><div class="c5-luce" aria-hidden="true"></div><img class="c5-fig${/figure\//.test(d.figura.src) ? "" : " chiara"}" src="${e(d.figura.src)}" alt="${e(`${d.razza.nome}, ${d.classe.nome}`)}" style="--alto:${d.figura.alto}">${d.passo >= 2 ? '<div class="c5-specchio"></div>' : ''}${d.passo === 2 ? `<button type="button" class="c5-zoom" data-u="vicino">${d.vicino ? 'Figura intera' : 'Guarda il viso'}</button>` : ''}
 <div class="c5-targa"><b>${e(d.nome || d.razza.nome)}</b><span>${e(d.nome ? `${d.razza.nome}, ${d.classe.nome}` : d.classe.nome)}</span><ul>${d.numeri.map(([k, v]) => `<li><b>${e(v)}</b>${e(k)}</li>`).join('')}</ul></div></div>
<section class="c5-pan" aria-label="Crea il personaggio">
 <nav class="c5-passi" aria-label="Passi">${PASSI.map((p, i) => `<button type="button" data-u="passo5e:${i}" ${i === d.passo ? 'aria-current="step"' : ''}>${p}</button>`).join('')}</nav>
 <div class="c5-corpo" data-passo="${d.passo}">${CORPO[d.passo](d)}</div>
 ${nota(d)}
 ${piede(d)}
</section></div>`;
  }

  const SQ_CREA_V4 = { vista, PASSI };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ_CREA_V4;
  else root.SQ_CREA_V4 = SQ_CREA_V4;
})(typeof globalThis !== 'undefined' ? globalThis : this);
