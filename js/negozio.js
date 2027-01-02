/* Negozio (campo e Aldrenn) per gli eroi 5e: merce con la figura, confronto con quello che si porta, roba da rivendere, merce in arrivo.
   Solo HTML e piccoli effetti: prezzi e regole stanno in js/dnd5e/mercato5e.js, le pozioni in js/rules.js (SQ.pozioni5e).
   Usato anche fuori: immagine(id, cls) = figura di un oggetto; borsa(n) = lumite, uguale in ogni schermata. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const D5 = () => (node ? require('./dnd5e/data5e.js') : root.SQ_DND5E);
  const R5 = () => (node ? require('./dnd5e/rules5e.js') : root.SQ_RULES5E);
  const MC = () => (node ? require('./dnd5e/mercato5e.js') : root.SQ_MERCATO5E);
  const CR = () => (node ? require('./dnd5e/creatura5e.js') : root.SQ_CREATURA5E);
  const e = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const az = (a, testo, cls, off) => `<button type="button" class="ng-bt ${cls || ''}" data-a='${e(JSON.stringify(a))}'${off ? ' disabled' : ''}>${testo}</button>`;

  const SP = () => (node ? require('./dnd5e/armi-speciali5e.js') : root.SQ_SPECIALI5E);
  /* figura di un oggetto: il disegno se c'è (art/o_<id>.webp), altrimenti l'icona di riserva di ui.js.
     grado 1-3: l'arma potenziata ha il suo disegno (o_<id>_<grado>); tempra: un alone del suo colore */
  function immagine(id, cls, grado, tempra) {
    const IMG = root.SQ_IMG, c = 'ng-fig ' + (cls || '') + (tempra ? ' tp-' + e(tempra) : ''), spec = SP() && SP().def(id);
    if (IMG && IMG.ha && grado) {
      const di = (x) => (IMG.ha(`o_${x}_${grado}`) ? `o_${x}_${grado}` : ''), f = di(id) || (spec && !IMG.ha('o_' + id) && di(spec.base));
      if (f) return `<img class="${c}" src="${e(IMG.url(f))}" alt="" loading="lazy" decoding="async">`;
    }
    if (IMG && IMG.ha && IMG.ha('o_' + id)) return `<img class="${c}" src="${e(IMG.url('o_' + id))}" alt="" loading="lazy" decoding="async">`;
    return `<span class="${c} ng-ris">${SQ_NEGOZIO.riserva ? SQ_NEGOZIO.riserva('o_' + id, '') : ''}</span>`;
  }
  const moneta = '<svg class="lum" viewBox="0 0 20 24" aria-hidden="true"><path d="M10 1 17 8 14.5 21 6 23 2.5 9.5Z" fill="#e9dfc6"/><path d="M10 1 8.6 10.4 2.5 9.5ZM8.6 10.4 6 23 2.5 9.5ZM10 1 17 8 8.6 10.4Z" fill="#fffaf0"/><path d="M17 8 14.5 21 6 23 8.6 10.4Z" fill="#b9ab8b"/></svg>';
  const borsa = (n) => `<span class="borsa" title="La tua lumite" aria-label="${n | 0} lumite">${moneta}<strong>${n | 0}</strong></span>`;

  /* quanto fa un'arma in mano a questo eroe, a parole: minimo, massimo, di solito */
  function danni(p, id) {
    const a = SP().def(id) ? SP().attaccoDaArma(p, id) : CR().attaccoDaArma(p, id); if (!a) return null;
    const [n, f, b] = a.danno;
    return { min: Math.max(0, n + b), max: Math.max(0, n * f + b), media: Math.max(0, Math.round(n * (f + 1) / 2 + b - 0.01)) };
  }
  const daLontano = (id) => D5().ARMI[id].tipo === 'distanza';
  function migliore(p, lontano, tranne) {
    return (p.armi || []).filter((x) => D5().ARMI[x] && x !== tranne && daLontano(x) === lontano).map((x) => ({ id: x, nome: D5().ARMI[x].nome, ...danni(p, x) })).sort((a, b) => b.media - a.media)[0] || null;
  }
  /* la Classe Armatura con addosso quel pezzo */
  function difesaCon(p, v) {
    const q = JSON.parse(JSON.stringify(p)); if (v.tipo === 'scudo') q.scudo = true; else { q.armatura = v.id; if (q.potenz) q.potenz.armatura = 0; }
    return R5().calcolaCA(q);
  }

  const TAB = [['arma', 'Armi'], ['armatura', 'Armature'], ['consumo', 'Pozioni'], ['mie', 'Le tue cose']];
  const arrivo = (n) => (n === 1 ? 'tra un capitolo' : `tra ${n} capitoli`);
  function effetto(o) { // pozioni, senza dadi
    const f = o.fx || {}, r = [];
    if (f.cura) r.push(`Ridà da ${f.cura[0] + f.cura[2]} a ${f.cura[0] * f.cura[1] + f.cura[2]} di Vita`);
    if (f.eco) r.push(`${r.length ? 'e' : 'Ridà'} ${3 * f.eco} di Eco`);
    return r.join(' ') || o.t || '';
  }

  /* tutte le voci di una scheda: { k, id, nome, riga, prezzo, stato, tipo, ... }; stato: '' si compra, 'tuo', 'pieno', 'arrivo', 'altrui' */
  function voci(c, tab) {
    const { p, S, campo, SQ, OGGETTI } = c, M = MC();
    if (tab === 'consumo') {
      return SQ.pozioni5e(S).map((x) => {
        const o = OGGETTI[x.id], ne = (p.zaino || []).filter((z) => z === x.id).length;
        return { k: 'pozione:' + x.id, id: x.id, tipo: 'pozione', nome: o.n, riga: effetto(o), prezzo: SQ.prezzo(x.id, false, p), stato: x.tra ? 'arrivo' : '', tra: x.tra, ne };
      });
    }
    if (tab === 'mie') {
      const armi = (p.armi || []).filter((id) => D5().ARMI[id]).map((id, i) => ({ k: 'arma:' + id, id, tipo: 'arma', mano: i === 0, g: (p.potenz || {})[id] || 0, tm: tempraDi(p, id), nome: D5().ARMI[id].nome + piu(p, id), riga: 'Sangue ' + tratto(danni(p, id)), stato: 'mia', vale: (p.armi || []).length > 1 ? M.valore('arma:' + id) : 0 }));
      const arm = p.armatura && D5().ARMATURE[p.armatura] ? [{ k: 'armatura:' + p.armatura, id: p.armatura, tipo: 'armatura', nome: D5().ARMATURE[p.armatura].nome + piu(p, 'armatura'), riga: 'La indossi', stato: 'mia', vale: 0 }] : [];
      const scudo = p.scudo ? [{ k: 'scudo:scudo', id: 'scudo', tipo: 'scudo', nome: 'Scudo', riga: 'Lo porti al braccio', stato: 'mia', vale: 0 }] : [];
      const spec = SP().portate(p).map((id) => [id, true]).concat((p.zaino || []).filter((id) => SP().def(id)).map((id) => [id, false]))
        .map(([id, usa]) => ({ k: 'speciale:' + id, id, tipo: 'speciale', mano: usa && SP().def(id).posto === 'arma', inUso: usa, sa: SP().saUsare(p, id), g: (p.potenz || {})[id] || 0, nome: SP().def(id).n + piu(p, id), riga: usa ? 'La usi adesso' : 'Nello zaino', stato: 'mia', vale: 0 }));
      if (spec.some((v) => v.mano)) armi.forEach((v) => { v.mano = false; });
      const visti = {}; (p.zaino || []).filter((id) => !SP().def(id)).forEach((id) => { visti[id] = (visti[id] || 0) + 1; });
      const zaino = Object.keys(visti).filter((id) => OGGETTI[id]).map((id) => { const o = OGGETTI[id]; return { k: 'zaino:' + id, id, tipo: 'zaino', nome: o.n, riga: o.tipo === 'consumo' ? effetto(o) : 'Nello zaino', ne: visti[id], stato: 'mia', vale: o.prezzo ? Math.floor(o.prezzo / 2) : 0, usa: o.tipo === 'consumo' && !o.combat }; });
      return spec.concat(armi, arm, scudo, zaino);
    }
    const di = (v) => (tab === 'arma') === (v.tipo === 'arma' || v.tipo === 'speciale');
    const riga = (v) => (v.tipo === 'speciale' ? 'Cambia forma' : v.tipo === 'arma' ? 'Sangue ' + tratto(danni(p, v.id)) : 'Difesa ' + difesaCon(p, v));
    const mia = M.catalogo(p, { campo, speciali: c.speciali }).filter(di).map((v) => ({ ...v, unica: v.tipo === 'speciale', riga: riga(v), stato: !v.motivo ? '' : /Porti già/.test(v.motivo) ? 'pieno' : 'tuo' }));
    const altri = M.altrui(p, { campo }).filter(di).map((v) => ({ ...v, riga: 'Non la sai usare', stato: 'altrui' }));
    const o = (a, b) => (b.unica ? 1 : 0) - (a.unica ? 1 : 0) || (a.stato === 'tuo') - (b.stato === 'tuo') || a.prezzo - b.prezzo;
    return mia.sort(o).concat(altri.sort(o));
  }
  const tempraDi = (p, id) => { const A = node ? require('./dnd5e/albero5e.js') : root.SQ_ALBERO5E; return (A && A.tempraDi(p, id)) || ''; };
  const piu = (p, k) => ((p.potenz || {})[k] ? ' +' + p.potenz[k] : '');
  const tratto = (d) => (d ? (d.min === d.max ? String(d.min) : `${d.min}–${d.max}`) : '');

  function carta(v, scelta, p) {
    const poco = v.stato === '' && (p.lumite || 0) < v.prezzo;
    const sotto = v.stato === 'arrivo' ? `<span class="ng-tra">Arriva ${arrivo(v.tra)}</span>` : v.stato === 'tuo' ? '<span class="ng-tua">Ce l\'hai già</span>' : v.stato === 'mia' ? (v.vale ? `<span class="ng-pr">vale ${moneta}${v.vale}</span>` : '') : v.stato === 'altrui' ? '' : `<span class="ng-pr${poco ? ' poco' : ''}">${moneta}${v.prezzo}</span>`;
    return `<button type="button" class="ng-carta ng-${v.stato || 'vende'}${v.tipo === 'speciale' ? ' ng-unica' : ''}" data-u="negozio:${e(v.k)}" aria-pressed="${scelta === v.k}">${immagine(v.id, '', v.g, v.tm)}${v.mano ? '<i class="ng-mano">in mano</i>' : ''}${v.ne ? `<i class="ng-ne">${v.ne}</i>` : ''}<span class="ng-nm">${e(v.nome)}</span><span class="ng-ri">${e(v.riga)}</span>${sotto}</button>`;
  }

  /* barra di confronto: quello che hai (osso) e quello che stai guardando (rosso) */
  function confronto(nomeA, a, nomeB, b, max) {
    const q = (n) => Math.max(3, Math.min(100, Math.round(n / max * 100)));
    const d = b - a;
    return `<div class="ng-conf"><div><span>${e(nomeB)}</span><i style="--q:${q(b)}%" class="ng-new"></i><b>${b}</b></div><div><span>${e(nomeA)}</span><i style="--q:${q(a)}%"></i><b>${a}</b></div>${d ? `<p class="${d > 0 ? 'su' : 'giu'}">${d > 0 ? 'Meglio di ' + d : 'Peggio di ' + -d}</p>` : '<p>Uguale a quello che hai</p>'}</div>`;
  }

  /* come cambia l'arma potenziandola: i quattro aspetti in fila, quello di adesso in evidenza */
  const ASPETTI = ['Com’è', 'Rifinita', 'Incisa', 'Viva'];
  function gradi(id, g) {
    return `<ol class="ng-gradi" aria-label="Come cambia potenziandola">${ASPETTI.map((n, i) => `<li${i === (g || 0) ? ' class="ora" aria-current="true"' : i > (g || 0) ? ' class="poi"' : ''}>${immagine(id, '', i)}<span>${i ? `+${i} ` : ''}${n}</span></li>`).join('')}</ol>`;
  }

  function dettaglio(c, v) {
    const { p, campo } = c; let righe = [], conf = '', fai = '', tratti = '';
    if (v.tipo === 'speciale') {
      const s = SP().def(v.id), x = SP().descrivi(v.id, p);
      tratti = (s.forme || []).map((f) => `<div class="ng-tratto"><b>${e(f.n)}</b><p>${e(f.t)}</p></div>`).join('');
      righe.push(s.forme ? 'Pezzo unico. Nello scontro cambi forma una volta per turno, senza spendere niente.' : s.t, s.posto === 'arma' ? `Come base è ${e(D5().ARMI[s.base].nome.toLowerCase())}: Sangue ${tratto(danni(p, v.id))}.` : '', `${x.adatto ? 'Per te vale anche' : 'In mano a ' + x.chi.join(', ')}: ${s.ta}`);
      if (v.stato === 'mia' && s.forme) tratti += gradi(v.id, v.g);
    } else if (v.tipo === 'arma') {
      const a = D5().ARMI[v.id], pr = a.proprieta || [], d = danni(p, v.id), lon = daLontano(v.id), m = v.stato === 'altrui' ? null : migliore(p, lon, v.id);
      if (v.stato !== 'arrivo') tratti = `<div class="ng-tratto"><b>${e(a.tratto.n)}</b><p>${e(a.tratto.t)}</p></div>`;
      if (v.stato === 'mia') tratti += gradi(v.id, v.g);
      righe.push(lon || pr.includes('lancio') ? `${lon ? 'Colpisce da lontano' : 'Da vicino, o lanciata'}, fino a ${a.gittata[0]} caselle.` : pr.includes('portata') ? 'Colpisce fino a 2 caselle.' : 'Colpisce chi hai accanto.');
      if (v.stato !== 'altrui') {
        const usa = pr.includes('accurata') ? 'Forza o Destrezza, la più alta' : a.stat === 'DES' ? 'Destrezza' : 'Forza';
        righe.push(`Toglie Sangue: da ${d.min} a ${d.max}, di solito ${d.media}. Conta la tua ${usa}.`);
      }
      if (pr.includes('leggera')) righe.push('Leggera: con due armi leggere dai un colpo in più.');
      if (pr.includes('due_mani') && !lon) righe.push(p.scudo ? 'A due mani: quando attacchi abbassi lo scudo fino al tuo turno dopo.' : 'Si usa a due mani.');
      if (m && v.stato !== 'mia') conf = '<h3>Sangue, di solito</h3>' + confronto(m.nome, m.media, a.nome, d.media, Math.max(14, m.media, d.media));
    } else if (v.tipo === 'armatura' || v.tipo === 'scudo') {
      const a = D5().ARMATURE[v.id], ora = R5().calcolaCA(p);
      righe.push(v.tipo === 'scudo' ? 'Si aggiunge all\'armatura che porti.' : { leggera: 'Leggera: la Destrezza ti aiuta a schivare.', media: 'Media: la Destrezza aiuta, ma solo un poco.', pesante: 'Pesante: protegge uguale anche chi è lento.' }[a.tipo] || '');
      if (a.tratto) tratti = `<div class="ng-tratto"><b>Pregio</b><p>${e(a.tratto.pregio)}</p></div><div class="ng-tratto ng-difetto"><b>Difetto</b><p>${e(a.tratto.difetto)}</p></div>`;
      if (v.stato === '') {
        conf = '<h3>Difesa: più è alta, meno ti colpiscono</h3>' + confronto('Ora', ora, 'Con questa', difesaCon(p, v), 22);
        if (v.tipo === 'armatura' && p.armatura && D5().ARMATURE[p.armatura]) righe.push(`Quella che porti (${D5().ARMATURE[p.armatura].nome}${piu(p, 'armatura')}) la lasci al mercante.`);
      }
    } else righe.push(v.riga + '.');

    if (v.stato === '' || v.stato === 'pieno') {
      const ho = p.lumite || 0, poi = ho - v.prezzo, chiedi = v.tipo === 'pozione' ? { type: 'compra', pid: p.id, item: v.id } : { type: 'compra5e', pid: p.id, k: v.k };
      fai = v.stato === 'pieno' ? `<p class="ng-no">Porti già ${MC().MAX_ARMI} armi. Vendine una in «Le tue cose».</p>`
        : `${az(chiedi, `Compra ${moneta}${v.prezzo}`, 'ng-si', poi < 0)}<p class="ng-poi">${poi < 0 ? `Ti mancano <b>${-poi}</b> lumite.` : `Ti restano <b>${poi}</b> lumite.`}</p>`;
    } else if (v.stato === 'arrivo') fai = `<p class="ng-no">Il mercante non ce l'ha ancora: arriva ${arrivo(v.tra)}. Costerà ${moneta}${v.prezzo}.</p>`;
    else if (v.stato === 'altrui') fai = `<p class="ng-no">${e(R5().mestiere(p) && D5().CLASSI[p.classe] ? D5().nomeClasse(p.classe, p.genere) : 'La tua classe')}: non sa usarla. Costa ${moneta}${v.prezzo}.</p>`;
    else if (v.stato === 'tuo') fai = '<p class="ng-no">Ce l\'hai già.</p>';
    else {
      const cambia = v.tipo !== 'speciale' ? '' : v.inUso ? az({ type: 'riponi', pid: p.id, item: v.id }, 'Riponi') : v.sa ? az({ type: 'impugna', pid: p.id, item: v.id }, 'Usa questa', 'ng-si') : '<p class="ng-no">La tua classe non sa usarla.</p>';
      const mano = v.tipo === 'arma' && !v.mano ? az({ type: 'impugna5e', pid: p.id, id: v.id }, 'Tieni in mano', 'ng-si') : v.mano ? '<p class="ng-no">La tieni in mano: nello scontro usi questa per prima.</p>' : '';
      const effettoOra = v.usa && c.SQ.anteprimaScorta(c.S,p,v.id);
      const usa = v.usa ? az({ type: 'usa', pid: p.id, item: v.id }, 'Usa ora', 'ng-si', effettoOra && !effettoOra.utile) : '';
      if(effettoOra) righe.push(effettoOra.testo);
      const vendi = v.vale ? az(v.tipo === 'arma' ? { type: 'vendi5e', pid: p.id, k: v.k } : { type: 'vendi', pid: p.id, item: v.id }, `Vendi ${moneta}${v.vale}`, usa || v.tipo === 'arma' ? '' : 'ng-si') : '';
      const perde = v.tipo === 'arma' && piu(p, v.id) ? '<p class="ng-poi">Venduta, perdi anche il potenziamento.</p>' : '';
      const migliora = root.SQ_ALBERO && v.tipo !== 'zaino' && v.tipo !== 'scudo' && (v.tipo !== 'speciale' || v.inUso) ? `<button type="button" class="ng-bt" data-u="albero:${e(p.id)}:armi">Potenzia</button>` : '';
      fai = cambia + mano + usa + vendi + migliora + perde + (!vendi && v.tipo === 'arma' ? '<p class="ng-no">È la tua ultima arma: non si vende.</p>' : '');
    }
    return `<div class="ng-det" data-k="${e(v.k)}"><div class="ng-grande${v.stato === 'arrivo' ? ' ng-buio' : ''}">${immagine(v.id, '', v.g, v.tm)}</div><div class="ng-testo"><h2>${e(v.nome)}</h2>${tratti}${righe.filter(Boolean).map((t) => `<p>${e(t)}</p>`).join('')}${conf}</div><div class="ng-fai">${fai}</div></div>`;
  }

  /* appena entrati si guarda la cosa più utile che ci si può permettere, non la prima della fila */
  function consigliata(c, l) {
    const p = c.p, ora = R5().calcolaCA(p), utile = (v) => {
      if (v.stato !== '' || v.prezzo > (p.lumite || 0)) return 0;
      if (v.tipo === 'arma') { const m = migliore(p, daLontano(v.id)); return danni(p, v.id).media - (m ? m.media : 0); }
      return v.tipo === 'pozione' || v.tipo === 'speciale' ? 0 : difesaCon(p, v) - ora;
    };
    return l.map((v) => [utile(v), v]).filter((x) => x[0] > 0).sort((a, b) => b[0] - a[0]).map((x) => x[1])[0];
  }

  const NOTE = {
    arma: 'Le armi che sai usare sono tutte in vendita da subito.', armatura: 'Le armature che sai usare sono tutte in vendita da subito.',
    consumo: 'Pozioni e scorte. Usale fuori dallo scontro da «Le tue cose».', mie: 'Quello che porti con te. Il mercante paga metà prezzo.'
  };
  /* c: { p, S, campo, tab, scelta, SQ, OGGETTI, fondo } */
  function vista(c) {
    const tab = TAB.some(([k]) => k === c.tab) ? c.tab : 'arma', l = voci(c, tab), v = l.find((x) => x.k === c.scelta) || consigliata(c, l) || l[0];
    const mia = l.filter((x) => x.stato !== 'altrui'), altri = l.filter((x) => x.stato === 'altrui');
    const nota = NOTE[tab] + (c.campo && (tab === 'arma' || tab === 'armatura') ? ' Quaggiù costano la metà in più che ad Aldrenn.' : '');
    const griglia = (a) => `<div class="ng-griglia">${a.map((x) => carta(x, v && v.k, c.p)).join('')}</div>`;
    return `<section class="ng" aria-label="Negozio"${c.fondo ? ` style="--ng-fondo:url('${e(c.fondo)}')"` : ''}>
<header class="ng-testa"><button type="button" class="ng-esci" data-u="negozio:chiudi">‹ ${c.campo ? 'Al campo' : 'In città'}</button><h1>${c.campo ? 'Il mercante del campo' : 'Il mercato di Aldrenn'}</h1></header>
<nav class="ng-tab" aria-label="Reparti">${TAB.map(([k, n]) => `<button type="button" data-u="neg:${k}" aria-pressed="${tab === k}">${n}</button>`).join('')}${root.SQ_ALBERO ? `<button type="button" data-u="albero:${e(c.p.id)}:armi">Potenziamenti</button>` : ''}</nav>
<div class="ng-banco" data-tab="${tab}"><p class="ng-nota">${nota}</p>${griglia(mia)}${altri.length ? `<h2 class="ng-alt">Non le sai usare</h2>${griglia(altri)}` : ''}</div>
<aside class="ng-lato">${v ? dettaglio(c, v) : ''}</aside>
</section>`;
  }

  /* l'ingresso, nella schermata di campo e città */
  function porta(c) {
    const { p, campo } = c, l = voci(c, 'arma').concat(voci(c, 'armatura'), voci(c, 'consumo')).filter((x) => x.stato === '');
    const puoi = l.filter((x) => x.prezzo <= (p.lumite || 0)), mostra = voci(c, 'arma').filter((x) => x.stato === '').slice(-1).concat(voci(c, 'armatura').filter((x) => x.stato === '').slice(-1), voci(c, 'consumo').filter((x) => x.stato === '').slice(-1));
    return `<button type="button" class="ng-porta" data-u="negozio:apri"><span class="ng-mostra">${mostra.map((x) => immagine(x.id)).join('')}</span><span class="ng-invito"><b>${campo ? 'Il mercante del campo' : 'Il mercato di Aldrenn'}</b><small>${puoi.length === 0 ? 'Per ora non puoi permetterti niente' : puoi.length === 1 ? 'Puoi permetterti una cosa' : `Puoi permetterti ${puoi.length} cose`}</small></span><span class="ng-entra">Entra nel negozio</span></button>`;
  }

  /* ---------- solo nel browser ---------- */
  let scorsa = {}, avuto = null, visto = null;
  /* prima di ridisegnare: dove eravamo nel banco */
  function prima() { const b = root.document.querySelector('.ng-banco'); if (b) scorsa[b.dataset.tab] = b.scrollTop; }
  const possiede = (p) => { const n = {}; (p.armi || []).forEach((x) => { n[x] = 1; }); if (p.armatura) n[p.armatura] = 1; if (p.scudo) n.scudo = 1; Object.values(p.speciali || {}).concat(p.zaino || []).forEach((x) => { n[x] = (n[x] || 0) + 1; }); return n; };
  /* dopo: si torna lì, la lumite scorre verso il numero nuovo, l'oggetto appena preso si mostra */
  function dopo(p, nomi) {
    const doc = root.document, b = doc.querySelector('.ng-banco'); if (b) b.scrollTop = scorsa[b.dataset.tab] || 0; else scorsa = {};
    doc.body.classList.toggle('nel-negozio', !!b);
    let q = doc.getElementById('borsa');
    if (!q) { q = doc.createElement('span'); q.id = 'borsa'; const st = doc.getElementById('stato'); if (st) st.before(q); else doc.body.append(q); }
    q.hidden = !p; if (!p) { visto = avuto = null; return; }
    const ora = p.lumite || 0, chi = p.id;
    if (!visto || visto.chi !== chi || !q.firstChild) { q.innerHTML = borsa(ora); }
    else if (visto.n !== ora) {
      const da = visto.n, t0 = root.performance.now(), num = q.querySelector('strong'), lieve = root.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const segno = doc.createElement('i'); segno.className = 'borsa-d ' + (ora > da ? 'su' : 'giu'); segno.textContent = (ora > da ? '+' : '−') + Math.abs(ora - da); q.append(segno); root.setTimeout(() => segno.remove(), 2200);
      q.firstChild.setAttribute('aria-label', ora + ' lumite');
      const giro = () => { const k = lieve ? 1 : Math.min(1, (root.performance.now() - t0) / 700); if (visto.n !== ora) return; num.textContent = Math.round(da + (ora - da) * (1 - (1 - k) ** 3)); if (k < 1) root.requestAnimationFrame(giro); };
      visto = { chi, n: ora }; giro();
    }
    visto = { chi, n: ora };
    const ho = possiede(p);
    if (b && avuto && avuto.chi === chi) { const nuovo = Object.keys(ho).find((k) => ho[k] > (avuto.ho[k] || 0)); if (nuovo) consegna(nuovo, nomi(nuovo)); }
    avuto = { chi, ho };
  }
  function consegna(id, nome) {
    const doc = root.document; doc.querySelector('.ng-preso')?.remove();
    const d = doc.createElement('div'); d.className = 'ng-preso'; d.setAttribute('role', 'status'); d.innerHTML = `<div>${immagine(id)}<p><small>Adesso è con te</small>${e(nome)}</p></div>`;
    d.addEventListener('click', () => d.remove()); doc.body.append(d); root.setTimeout(() => d.remove(), 1900);
  }

  const SQ_NEGOZIO = { immagine, gradi, borsa, danni, difesaCon, voci, vista, porta, prima, dopo, riserva: null };
  if (node) module.exports = SQ_NEGOZIO;
  else root.SQ_NEGOZIO = SQ_NEGOZIO;
})(typeof globalThis !== 'undefined' ? globalThis : this);
