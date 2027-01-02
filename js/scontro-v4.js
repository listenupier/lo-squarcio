/* Scontro v4 (?ui=aaa): disposizione delle tavole di Pietro (p0-haldrim, PC e telefono in orizzontale).
   Stesse azioni dello scontro classico (data-u s5e:*), stessa mappa (#board3d-s5e) e stessa fascia del gruppo (#fascia5e-slot).
   La mappa la disegna js/board3d.js: qui solo la cornice intorno. */
(function (root) {
  'use strict';
  const ICO = 'art/comandi/';
  /* icona per ogni azione: chiave del motore -> file in art/comandi */
  const ICONE = {
    attacca: 'attacca', scatto: 'scatto', disimpegno: 'disimpegno', schivata: 'schivata', poteri: 'poteri', altro: 'altro',
    afferra: 'afferra', spingi_via: 'spingi-via', spingi_giu: 'butta-a-terra', aiuto: 'aiuta', nascondi: 'nascondi', prepara: 'prepara', forma: '../icone/poteri/nodo-catene'
  };
  const IC = () => root.SQ_ICONE_COND || (typeof require === 'function' ? require('./icone-condizioni.js') : null);
  const condHtml = (l) => (IC() ? IC().lista(l) : e(l.join(', ')));
  const e = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icona = (k) => (ICONE[k] ? `<img class="sv4-ico" src="${ICO}${ICONE[k]}.svg" alt="" width="24" height="24">` : '<i class="sv4-ico"></i>');

  const eroe = (c) => c && c.lato === 'pg' && !c.alleato;
  /* ordine di turno da qui in avanti, al massimo 7 posti. Gli eroi che agiscono insieme stanno in un posto solo: «Borin + Lyra» */
  function ordine(sc) {
    if (!sc || !Array.isArray(sc.ordine)) return [];
    const vivo = (c) => c && c.stato !== 'morto' && (c.lato === 'pg' || c.stato === 'attivo');
    const n = sc.ordine.length, posti = [];
    let prima = -1;
    for (let k = 0; k < n; k++) {
      const i = (sc.idx + k) % n, c = sc.creature[sc.ordine[i]];
      if (!vivo(c)) continue;
      const u = posti[posti.length - 1];
      if (sc.insieme && u && u.eroi && eroe(c) && i > prima) u.nomi.push(c.nome);
      else posti.push({ eroi: eroe(c), nomi: [c.nome] });
      prima = i;
    }
    return posti.slice(0, 7).map((p) => p.nomi.join(' + '));
  }

  /* gli eroi che agiranno per primi dopo il turno in corso: chi aspetta sa di dover preparare la mossa */
  function prossimiEroi(sc) {
    if (!sc || sc.finito || !Array.isArray(sc.ordine)) return [];
    const n = sc.ordine.length, cr = (k) => sc.creature[sc.ordine[(sc.idx + k) % n]];
    let k = 1;
    if (sc.insieme && eroe(cr(0))) while (sc.idx + k < n && eroe(cr(k))) k++;
    const out = [];
    for (; k < n; k++) {
      const c = cr(k);
      if (eroe(c) && c.stato === 'attivo') {
        out.push(c.id);
        if (!sc.insieme) break;
      } else if (out.length && !eroe(c)) break;
      if (out.length && (sc.idx + k + 1) % n === 0) break;
    }
    return out;
  }

  /* «Tocca a Borin, con Lyra e Pip» quando più eroi giocano insieme */
  function titolo(v) {
    const altri = (v.insieme || []).filter((x) => x !== v.turnoDi);
    const elenco = altri.length > 2 ? `altri ${altri.length}` : altri.join(' e ');
    if (v.tuoTurno) return `Tocca a ${v.turnoDi}${altri.length ? `, con ${elenco}` : ''}`;
    return `Attendi: ${v.turnoDi}${altri.length ? `${altri.length === 1 ? ' e ' : altri.length === 2 ? ', ' : ' e '}${elenco}` : ''}`;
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
  function ultimoTiro(v, sc) {
    const ev = (v.eventi || []).slice().reverse().find((x) => x.tiro != null && (x.tipo === 'colpo' || x.tipo === 'mancato' || x.tipo === 'salvezza'));
    if (!ev) return '';
    const n = typeof ev.tiro === 'object' ? (ev.tiro.tot != null ? ev.tiro.tot : ev.tiro.totale) : ev.tiro;
    if (n == null) return '';
    const chi = sc && sc.creature && sc.creature[ev.a] ? sc.creature[ev.a].nome : '';
    const esito = ev.tipo === 'mancato' ? `mancato${chi ? ' ' + chi : ''}` : ev.inflitti ? `${chi ? chi + ' ' : ''}−${ev.inflitti} Sangue` : ev.colpito ? 'a segno' : 'resiste';
    return `${n} · ${esito}`;
  }

  /* una riga di spiegazione sotto ogni comando principale */
  const SPIEGA = {
    attacca: 'colpisci chi è accanto',
    scatto: 'il doppio dei passi',
    disimpegno: 'te ne vai senza colpi',
    schivata: 'più difficile colpirti'
  };
  function voce(k, nome, attiva, extra) {
    const sp = nome.sp || SPIEGA[nome.k];
    return `<button type="button" class="sv4-voce${sp ? ' sv4-princ' : ''}" data-u="${k}" ${attiva ? '' : 'disabled'} ${extra || ''}>${icona(nome.k)}<span class="sv4-et">${e(nome.t)}${sp ? `<small>${sp}</small>` : ''}</span></button>`;
  }

  /* icone dei poteri (art/icone/poteri, da scripts/icone/simboli.json): chiave del motore pot:nome_potere */
  const ICO_POT = 'art/icone/poteri/';
  const POTERI = new Set(['recupera-fiato', 'azione-impetuosa', 'ira', 'mira-ferma', 'sfuggi', 'scatto-rapido', 'raffica-di-colpi', 'punizione-divina', 'imposizione-delle-mani', 'preda', 'preghiera-di-vita', 'recupero-arcano', 'stregoneria-innata', 'voce-del-patto', 'ispirazione', 'forma-selvatica', 'campione', 'attacco-extra', 'attacco-furtivo', 'patto-feroce', 'eco-nota', 'eco-presta', 'eco-falso', 'eco-coro', 'nodo-spazzata', 'nodo-respinta', 'nodo-urlo', 'nodo-manciata', 'nodo-freccia-in-canna', 'nodo-luce-che-respinge', 'nodo-cerchio-di-luce', 'nodo-scarica', 'nodo-catene', 'nodo-nota-rotta', 'nodo-rovi', 'nodo-onda', 'nodo-nome-gridato', 'str-muraglia', 'str-boia', 'str-frana', 'str-ceppo', 'str-senza-volto', 'str-fiele', 'str-pietra', 'str-mille-mani', 'str-custodia', 'str-castigo', 'str-branco', 'str-lungo-tiro', 'str-mano-viva', 'str-cenere', 'str-scriba-scudi', 'str-scriba-roghi', 'str-sangue-caldo', 'str-vena-storta', 'str-patto-sete', 'str-patto-coro', 'str-canto-guerra', 'str-canto-funebre', 'str-custode-nomi', 'str-bocca-vuota', 'str-radice', 'str-artiglio', 'str-argine', 'str-filo-teso', 'str-scriba-luoghi', 'nodo-ai-suoi-piedi', 'str-confine', 'str-semina', 'str-corrente', 'str-ferita-resa', 'str-rintocco', 'str-miccia', 'str-canto-storto', 'str-crepa', 'str-corda-corta', 'str-patto-soglia', 'nodo-strattone', 'nodo-porta-fuori']);
  /* incantesimi: icona cercata dal nome italiano (Dardo di Fuoco → dardo-di-fuoco) */
  const ICO_INC = 'art/icone/incantesimi/';
  const INCANTESIMI = new Set(['segugio-di-cenere','vedetta-di-sale','guscio-di-ferro','bende-di-luce','patto-della-ferita','coro-degli-argani','sale-negli-occhi','presa-delle-radici','scheggia-del-fondo','debito-delle-ossa','manto-di-quiete','fiato-della-forgia','filo-vitale','ago-di-sale','rintocco-cavo','arma-spirituale','armatura-di-agathys','beffa-crudele','benedizione','blocca-persone','calmare-emozioni','controincantesimo','cura-ferite-di-massa','cura-ferite','dardo-di-fuoco','dardo-incantato','deflagrazione-occulta','disintegrazione','dissolvi-magie','fiamma-sacra','guida','individuazione-del-magico','invisibilita','luce','mani-brucianti','mano-magica','marchio-del-cacciatore','muro-di-fuoco','onda-tonante','palla-di-fuoco','parola-guaritrice','passo-velato','porta-dimensionale','raggio-di-gelo','raggio-rovente','rinascita','ristorare-inferiore','ristorare-superiore','scudo','silenzio','sonno','sortilegio','spiriti-guardiani','stabilizzare','tocco-gelido','velocita','cenere-viva','luce-che-ricorda','terra-che-beve','pietre-in-piedi']);
  /* icone arrivate dopo, montate da scripts/asset/importa.py: 'poteri/eco-nota', 'incantesimi/luce'... */
  const ASSET = root.SQ_ASSET4 || (typeof require === 'function' ? require('./asset4.js') : { icone: [] });
  for (const i of ASSET.icone) { const [dove, n] = i.split('/'); if (dove === 'poteri') POTERI.add(n); if (dove === 'incantesimi') INCANTESIMI.add(n); }
  const slug = (n) => String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const OCCHIO = '<i class="sv4-ico sv4-occhio" aria-hidden="true"></i>';
  /* lo stesso segno che la cosa ha sulla mappa: si legge una volta e vale per tutt'e due */
  function segnoDi(k) {
    const E3 = root.SQ_ESPLORA3D || (typeof require === 'function' ? require('./esplora3d.js') : null), [a, b] = String(k || '').split(':');
    const t = { por: 'porta', esa: 'punto', fre: 'punto', sce: 'scelta', dom: 'persona', eni: 'enigma' }[a] || (a === 'ges' && { spartisci: 'roba', rimetti: 'roba', prendi: 'roba', passa: 'roba', usa: 'roba', varco: 'varco', origlia: 'porta', sbarra: 'sbarrata', assisti: 'lanterna', stacca: 'lanterna', appicca: 'fuoco', secchio: 'acqua', cogli: 'roba', spegni: 'acqua', rintocca: 'acqua' }[b]);
    return t && E3 ? `<svg class="sv4-ico" viewBox="0 0 32 32" width="24" height="24" aria-hidden="true" style="color:${E3.TINTA_SEGNO[t]}"><path d="${E3.GLIFI[t]}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>` : '';
  }
  function iconaPotere(k, nome) {
    if (/^(ind:|ges:(occhi|copri|respira))/.test(k || '')) return OCCHIO;
    if (/^(gua|pie):/.test(k || '')) return `<svg class="sv4-ico" viewBox="0 0 32 32" width="24" height="24" aria-hidden="true" style="color:${k[0] === 'g' ? '#a9c6e8' : '#ff8f6a'}"><path d="${k[0] === 'g' ? 'M16 4l10 4v8c0 6-4 10-10 12C10 26 6 22 6 16V8z' : 'M16 3l3 9 9-3-6 7 6 7-9-3-3 9-3-9-9 3 6-7-6-7 9 3z'}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/></svg>`;
    if (/^ges:tira/.test(k || '')) return `<svg class="sv4-ico" viewBox="0 0 32 32" width="24" height="24" aria-hidden="true" style="color:#bfe3d2"><path d="M22 6a3 3 0 1 0 .01 0M20 14l-6 3-6-2M20 14v7l4 6M20 21l-5 6M12 9l-5 5 5 5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const segno = segnoDi(k);
    if (segno) return segno;
    const dove = { por: 'porta', esa: 'cerca', fre: 'cerca', sce: 'cerca', dom: 'scheda', ind: 'cerca', ges: /sbarra|origlia/.test(k) ? 'porta' : 'cerca' }[String(k || '').split(':')[0]];
    if (dove) return `<img class="sv4-ico" src="art/icone/menu/${dove}.svg" alt="" width="24" height="24">`;
    const dono = (root.SQ_DONI5E || (typeof require === 'function' ? require('./dnd5e/doni5e.js') : null))?.def(String(k || '').slice(4));
    if (dono) return `<img class="sv4-ico" src="${ICO_POT}${dono.icona}.svg" alt="" width="24" height="24">`;
    const id = String(k || '').replace(/^[a-z]+:/, '').replace(/_/g, '-');
    const inc = slug(nome);
    /* alcuni poteri hanno un id corto nel motore (impeto, mani, raffica): vale il nome mostrato */
    const pot = POTERI.has(id) ? id : /^pot:/.test(k) && POTERI.has(inc) ? inc : '';
    if (pot) return `<img class="sv4-ico" src="${ICO_POT}${pot}.svg" alt="" width="24" height="24">`;
    return INCANTESIMI.has(inc) ? `<img class="sv4-ico" src="${ICO_INC}${inc}.svg" alt="" width="24" height="24">` : icona('poteri');
  }
  const usi = (n) => (n == null ? '' : `<i class="sv4-n">${n === 1 ? '1 rimasto' : n + ' rimasti'}</i>`);
  function pannelloPoteri(div, v) {
    return div.prioritarie.map((a) => `<button type="button" class="sv4-voce sv4-pot" data-u="s5e:${a.k}" aria-pressed="${v.modo === a.k}" ${a.ok ? '' : 'disabled'}>${iconaPotere(a.k, a.n)}<span class="sv4-et">${e(a.n)}${a.prezzo ? `<i class="sv4-n">${e(a.prezzo)}</i>` : usi(a.resto)}${a.d ? `<small>${e(a.d)}</small>` : ''}</span></button>`).join('');
  }
  /* i poteri stanno subito tra i comandi quando sono pochi; oltre, dietro «Poteri» */
  const POTERI_IN_VISTA = 4;

  /* cosa sta facendo chi è di turno: l'ultima riga di cronaca col suo nome */
  function cheFa(v) {
    const n = v.turnoDi;
    if (!n) return '';
    return (v.log || []).slice().reverse().find((t) => String(t).includes(n)) || '';
  }
  function pannelloAltro(div, v) {
    return div.manovre.map((a) => `<button type="button" class="sv4-voce" data-u="s5e:${a.k}" aria-pressed="${v.modo === a.k}" ${a.ok ? '' : 'disabled'}>${icona(a.k)}<span>${e(a.n)}</span></button>`).join('');
  }

  /* turno senza più niente da fare: né passi né azione né un potere pronto */
  const finito = (v) => { const r = v.risorse || {}; return Boolean(v.tuoTurno && !v.esito && !r.azione && !(r.attacchiRimasti > 0) && !(r.movimento > 0) && !(v.azioni || []).some((a) => a.ok && !/^gua:/.test(a.k || ''))); };

  /* i passi: quanti ne restano su quanti, con un segno per ciascuno finché ci stanno */
  function passi(r) {
    const ora = r.movimento || 0, tot = r.movimentoTot;
    if (!(tot > 0)) return `<span class="sv4-passi">Passi ${ora}</span>`;
    const segni = tot <= 12 ? `<i class="sv4-pd" aria-hidden="true">${Array.from({ length: tot }, (_, i) => `<i${i < ora ? ' class="on"' : ''}></i>`).join('')}</i>` : '';
    return `<span class="sv4-passi${ora ? '' : ' speso0'}">Passi ${ora} di ${tot}${segni}</span>`;
  }

  /* chi cercano i mostri, adesso: cambia mentre ci si muove */
  function cerca4(v) {
    const l = (v.luogo && v.luogo.voglie) || [];
    return l.length ? ' ' + l.slice(0, 2).map((x) => (x.posa ? `${x.chi} ${x.posa}.` : `${x.chi} cerca ${x.n}: adesso è ${x.nome}.`)).join(' ') + (l.length > 2 ? ` E altri ${l.length - 2}.` : '') : '';
  }
  /* luoghi a stanze: due tacche per le due azioni; i passi si contano solo quando un movimento è a metà */
  function conto(r) {
    const segni = `<i class="sv4-pd sv4-az" aria-hidden="true">${Array.from({ length: Math.max(r.azioniTot, r.azioni) }, (_, i) => `<i${i < r.azioni ? ' class="on"' : ''}></i>`).join('')}</i>`;
    return `<span class="sv4-passi${r.azioni ? '' : ' speso0'}">Azioni ${r.azioni}${segni}</span>${r.movimento ? `<span>${r.movimento === 1 ? '1 passo' : r.movimento + ' passi'}</span>` : ''}${r.attacchiRimasti > 0 ? `<span>${r.attacchiRimasti === 1 ? '1 attacco' : r.attacchiRimasti + ' attacchi'}</span>` : ''}`;
  }

  /* cosa si può ancora fare, a parole: quando non c'è altro da dire */
  function guida(v) {
    const r = v.risorse;
    if (!v.tuoTurno || v.esito || !r) return '';
    const pi = (v.azioni || []).find((x) => /^pie:/.test(x.k || ''));
    if (pi) return `${pi.desc} Scegli che cosa gli fa.`;
    const paura = r.orrore ? ` Se resti qui, a fine giro prova d'orrore contro ${r.orrore.cosa}: reggi al ${Math.round(r.orrore.p * 100)}%.` : '';
    if (finito(v)) return 'Hai usato tutto: tocca «Fine turno».' + paura;
    const p = r.movimento || 0, puo = r.azione || r.attacchiRimasti > 0;
    if (r.azioni !== undefined) { // luoghi a stanze: due azioni, e muoversi è una di queste
      const acc = r.eludi ? ` ${r.eludi.nome} ti sta addosso: per andartene o fare altro devi eluderlo (${Math.round(r.eludi.p * 100)}%). Colpirlo no.` : cerca4(v);
      if (r.mucchio) return r.mucchio === 1 ? 'C\'è ancora una cosa da spartire: chi la prende? Non costa niente.' : `Prima spartitevi le cose: ne restano ${r.mucchio}. Prendere, rimettere e passarsele adesso non costa niente.`;
      if (r.azioni === r.azioniTot && !p) return v.luogo && v.luogo.calmo ? '' : v.round === 1 ? `Hai ${r.azioni} azioni: muoverti (${r.movimentoTot} passi), aprire, cercare, parlare, colpire. Anche due volte la stessa.` : (acc + paura).trim();
      const ho = [r.azioni ? (r.azioni === 1 ? '1 azione' : `${r.azioni} azioni`) : '', r.attacchiRimasti > 0 ? (r.attacchiRimasti === 1 ? '1 attacco' : `${r.attacchiRimasti} attacchi`) : '', p ? (p === 1 ? '1 passo' : `${p} passi`) : ''].filter(Boolean);
      return ho.length ? `Ti restano: ${ho.join(', ')}.${r.azioni === 1 && paura ? paura : acc}` : `Hai fatto tutto: fine turno.${paura}`;
    }
    if (p === r.movimentoTot && r.azione && v.round === 1) return `Puoi fare ${p === 1 ? '1 passo' : p + ' passi'} (una casella l'uno, anche in diagonale) e un'azione, nell'ordine che vuoi.`;
    if (p === r.movimentoTot && r.azione) return '';
    const restano = p ? (p === 1 ? 'Ti resta 1 passo' : `Ti restano ${p} passi`) : 'Passi finiti';
    return `${restano}${puo ? (p ? ' e l\'azione.' : ': ti resta l\'azione.') : '. Azione usata.'}`;
  }

  /* le armi: quella in mano si vede coi suoi potenziamenti, le altre si prendono senza spendere niente */
  const figArma = (a) => { const N = root.SQ_NEGOZIO; /* subito, non in ritardo: il pannello si apre e si tocca in un attimo */ return N ? N.immagine(a.base && root.SQ_IMG && !root.SQ_IMG.ha('o_' + a.id) ? a.base : a.id + (a.forma && a.forma.i ? '_b' : ''), 'sv4-arma', a.grado, a.tempra).replace(' loading="lazy"', '') : icona('attacca'); };
  const nomeArma = (a) => e(a.nome) + (a.grado ? ` +${a.grado}` : '');
  function pannelloArmi(v) {
    return (v.armi || []).map((a) => `<button type="button" class="sv4-voce sv4-pot sv4-armi" data-u="s5e:arm:${e(a.id)}" aria-pressed="${!!a.mano}">${figArma(a)}<span class="sv4-et">${nomeArma(a)}<small>${a.mano ? 'in mano' : a.tratto ? e(a.tratto.n) : ''}</small></span></button>`).join('');
  }
  function scopo(x) {
    return `<p class="sv4-scopo-t">${e(x.testo)}</p>${x.onore ? '<p>Alla fine lo giudicano gli altri.</p>' : `<p>Fatto ${x.fatto} di ${x.serve}. Se ci riesci perdi un trauma.</p>`}<p>Non dirlo a nessuno. Potete vincere lo stesso.</p>`;
  }
  function azioni(v, div, pan, ctx) {
    const r = v.risorse || {};
    if (ctx.ultimo) return '<div class="sv4-lista"><p class="sv4-nota">Il dado sta ancora rotolando.</p></div>';
    if (v.esito) {
      return `<div class="sv4-lista"><p class="sv4-nota">${v.esito === 'vittoria' ? 'Scontro vinto.' : 'Scontro perso.'}</p></div>${ctx.fine || ''}`;
    }
    // porte e cose da esaminare stanno per prime e in vista, mai dietro «Poteri»
    const luogo = div.prioritarie.filter((a) => a.luogo);
    if (luogo.length) div = { ...div, prioritarie: div.prioritarie.filter((a) => !a.luogo) };
    const zaino = ctx.zaino ? `<button type="button" class="sv4-voce sv4-zaino" data-u="s5e_pannello:zaino" aria-pressed="${pan === 'zaino'}"><img class="sv4-ico" src="art/icone/menu/zaino.svg" alt="" width="24" height="24"><span class="sv4-et">Zaino</span></button>${tastoMaster(ctx, pan, 'sv4-master')}` : '';
    if (!v.tuoTurno) {
      const fa = v.turnoDiPg ? cheFa(v) : '';
      return `<div class="sv4-lista sv4-attesa"><p class="sv4-nota">${v.turnoDiPg ? `Tocca a <b>${e(v.turnoDi)}</b>.` : 'Tocca ai nemici.'}</p>${fa ? `<p class="sv4-fa">${e(fa)}</p>` : ''}
${v.turnoDiPg && ctx.alleato ? `<button type="button" class="sv4-voce" data-u="s5e_pannello:alleato" aria-pressed="${pan === 'alleato'}"><img class="sv4-ico" src="art/icone/menu/scheda.svg" alt="" width="24" height="24"><span class="sv4-et">Scheda <small>di ${e(v.turnoDi)}</small></span></button>` : ''}${ctx.attesa || ''}${zaino}</div>`;
    }
    const fine = `<button type="button" class="sv4-fine${finito(v) ? ' sv4-ora' : ''}" data-u="s5e:fine">Fine turno</button>`;
    if (pan === 'poteri' || pan === 'altro' || pan === 'armi') {
      const titolo = { poteri: 'Poteri', altro: 'Altro', armi: 'Le tue armi' }[pan];
      return `<div class="sv4-pan-h"><b>${titolo}</b><button type="button" class="sv4-x" data-u="s5e_pannello:${pan}" aria-label="Chiudi">×</button></div>
<div class="sv4-lista">${pan === 'poteri' ? pannelloPoteri(div, v) : pan === 'armi' ? pannelloArmi(v) : pannelloAltro(div, v)}<button type="button" class="sv4-voce sv4-indietro" data-u="s5e_pannello:${pan}"><span>Indietro</span></button></div>${fine}`;
    }
    const puoColpire = (r.azione || r.attacchiRimasti > 0) && (v.celleAttacco || []).length > 0;
    const premuto = (k) => `aria-pressed="${v.modo === k}"`;
    const mano = (v.armi || []).find((a) => a.mano);
    // l'abilità speciale è la firma del personaggio: sempre in vista, subito dopo l'arma
    const doni = div.prioritarie.filter((a) => a.dono).map((a) => (a.ok ? a : { ...a, d: 'usata, torna al prossimo giro' }));
    let altri = div.prioritarie.filter((a) => !a.dono);
    altri = altri.filter((a) => a.ok).concat(altri.filter((a) => !a.ok)); // prima quelli che si possono usare
    // dove nessuno vi cerca non ci sono armi in mano: solo quello che si può fare qui, e lo zaino
    if (v.luogo && v.luogo.calmo) return `<div class="sv4-lista">${luogo.length ? `<span class="sv4-tel-pot sv4-qui">${pannelloPoteri({ prioritarie: luogo }, v)}</span>` : '<p class="sv4-nota">Tocca una persona, una cosa o una porta con il segno. Tocca di nuovo per andarci accanto.</p>'}${zaino}</div>${luogo.length ? `<div class="sv4-pc-pot"><b>Qui</b>${pannelloPoteri({ prioritarie: luogo }, v)}</div>` : ''}${fine}`;
    const inVista = altri.length > 0 && altri.length <= POTERI_IN_VISTA;
    // con guardia o porte in cima, o coi poteri scritti uno per uno, la lista scorre: salgono subito dopo l'arma, se no non si vedono
    const su = luogo.length > 0 || inVista;
    const poteri = inVista ? `<span class="sv4-tel-pot">${pannelloPoteri({ prioritarie: altri }, v)}</span>` : altri.length ? voce('s5e_pannello:poteri', { k: 'poteri', t: 'Poteri' }, true) : '';
    // porte e cose per prime, ma se c'è un nemico a portata viene prima l'attacco
    const quiVicino = luogo.length ? `<span class="sv4-tel-pot sv4-qui">${pannelloPoteri({ prioritarie: luogo }, v)}</span>` : '';
    return `<div class="sv4-lista">
${v.scopo ? `<button type="button" class="sv4-voce sv4-scopo" data-u="s5e_pannello:scopo" aria-pressed="${pan === 'scopo'}">${OCCHIO}<span class="sv4-et">Il tuo scopo<small>segreto, tocca per leggere</small></span></button>` : ''}
${r.porti && r.porti.length ? `<p class="sv4-nota sv4-porti">Porti: ${r.porti.map((x) => `<b title="${e(x.d)}">${e(x.n)}</b>`).join(', ')}</p>` : ''}
${puoColpire ? '' : quiVicino}
${voce('s5e_attacca', { k: 'attacca', t: 'Attacca', sp: puoColpire ? (mano && mano.lontano ? 'colpisci da lontano' : '') : r.azione || r.attacchiRimasti > 0 ? 'nessuno a portata' : 'azione già usata' }, puoColpire, premuto('attacca'))}
${mano ? `<button type="button" class="sv4-voce sv4-in-mano" data-u="s5e_pannello:armi">${figArma(mano)}<span class="sv4-et">${nomeArma(mano)}<small>${v.armi.length > 1 ? 'in mano, tocca per cambiare' : 'in mano'}</small></span></button>` : ''}
${mano && mano.forma ? `<button type="button" class="sv4-voce sv4-forma" data-u="s5e:forma" ${mano.forma.puo ? '' : 'disabled'}>${figArma({ ...mano, forma: { i: mano.forma.i ? 0 : 1 } })}<span class="sv4-et">${e(mano.forma.mossa)}<small>${mano.forma.puo ? `ora ${e(mano.forma.ora.n.toLowerCase())}, non costa niente` : `ora ${e(mano.forma.ora.n.toLowerCase())}, di nuovo al prossimo turno`}</small></span></button>` : ''}
${puoColpire ? quiVicino : ''}
${doni.length ? `<span class="sv4-tel-pot sv4-dono">${pannelloPoteri({ prioritarie: doni }, v)}</span>` : ''}
${su ? poteri : ''}
${r.azioni !== undefined ? '' : `${voce('s5e:scatto', { k: 'scatto', t: 'Scatto' }, r.azione, premuto('scatto'))}
${voce('s5e:disimpegno', { k: 'disimpegno', t: 'Disimpegno' }, r.azione, premuto('disimpegno'))}
`}${voce('s5e:schivata', { k: 'schivata', t: 'Schivata' }, r.azione, premuto('schivata'))}
${su ? '' : poteri}
${div.manovre.length ? voce('s5e_pannello:altro', { k: 'altro', t: 'Altro' }, true) : ''}
${zaino}
</div>${luogo.length || div.prioritarie.length ? `<div class="sv4-pc-pot"><b>${luogo.length ? 'Qui' : 'Poteri'}</b>${pannelloPoteri({ prioritarie: luogo.concat(doni, altri) }, v)}</div>` : ''}${fine}`;
  }

  /* dentro le stanze: scrivere al Master che cosa si fa, e leggere quello che solo il proprio eroe sa */
  const tastoMaster = (ctx, pan, cls) => (ctx.master ? `<button type="button" class="sv4-voce ${cls}" data-u="s5e_pannello:master" aria-pressed="${pan === 'master'}">${icona('altro')}<span class="sv4-et">Altra idea<small>${ctx.sussurro ? 'e solo tu sai una cosa' : 'scrivila al Master'}</small></span></button>` : '');
  function menu(ctx) {
    return `<div class="sv4-menu-pan" role="dialog" aria-label="Menu">
<div class="sv4-pan-h"><b>Menu</b><button type="button" class="sv4-x" data-u="s5e_pannello:menu" aria-label="Chiudi">×</button></div>
<button type="button" class="sv4-riga" data-u="s5e_pannello:cronaca">Cronaca dello scontro</button>
<button type="button" class="sv4-riga" data-u="impostazioni">Impostazioni</button>
${typeof ctx.intero === 'boolean' ? `<button type="button" class="sv4-riga" data-u="s5e_intero">${ctx.intero ? 'Esci dallo schermo intero' : 'Schermo intero'}</button>
` : ''}${ctx.codice ? `<button type="button" class="sv4-riga sv4-val" data-u="qr"><span>Fai entrare o rientrare qualcuno</span><i>${e(ctx.codice)}</i></button>
` : ''}<button type="button" class="sv4-riga" data-u="tab:scheda">Scheda</button>
<button type="button" class="sv4-riga" data-u="tab:diario">Diario</button>
${ctx.esci ? '<button type="button" class="sv4-riga" data-u="s5e_esci">Esci dallo scontro</button>' : ''}
</div>`;
  }

  /* foglio sopra la mappa: zaino proprio o scheda dell'alleato di turno (html già pronto da ui.js) */
  function foglio(k, titolo, corpo) {
    return `<div class="sv4-menu-pan sv4-foglio" role="dialog" aria-label="${titolo}">
<div class="sv4-pan-h"><b>${titolo}</b><button type="button" class="sv4-x" data-u="s5e_pannello:${k}" aria-label="Chiudi">×</button></div>
<div class="sv4-foglio-b">${corpo}</div></div>`;
  }

  function cronaca(v) {
    return `<div class="sv4-menu-pan sv4-cronaca" role="dialog" aria-label="Cronaca">
<div class="sv4-pan-h"><b>Cronaca</b><button type="button" class="sv4-x" data-u="s5e_pannello:cronaca" aria-label="Chiudi">×</button></div>
<div class="sv4-cronaca-b">${(v.log || []).slice(-14).reverse().map((t) => `<p>${e(t)}</p>`).join('')}</div></div>`;
  }

  /* ctx: { titolo, ultimo (l'ultimo dado rotola: niente esito), div, pan, sc, messaggio (html), consiglio (html), fine (html), scossa, suono, esci } */
  /* una riga sotto il titolo: obiettivo diverso dal solito e regola dello strato */
  const avviso4 = (v) => [v.obiettivo !== 'Abbatteteli tutti' && v.obiettivo, v.regola].filter(Boolean).join(' · ');
  /* luoghi a stanze: il giro ha due tempi, prima voi e poi il Baratro (che non sempre fa qualcosa), e si vede sempre a quale siete */
  const FASI = [['eroi', 'Eroi'], ['mostri', 'Il Baratro']];
  const strisciaFasi = (ora) => `<p class="sv4-fasi">${FASI.map(([k, n]) => (k === ora ? `<b aria-current="step">${n}</b>` : `<span>${n}</span>`)).join('')}</p>`;
  /* i cartelli da aprire al cambio di fase, in ordine. «prima» e chiaveFase dicono a che punto era l'ultima schermata.
     Se i mostri si sono solo mossi non c'è un dado che li annunci: il loro cartello passa comunque, prima di quello degli eroi */
  const chiaveFase = (v, fase) => `${v.round}:${fase}`;
  function cartelli(prima, v, fase) {
    if (!v || !v.luogo || v.esito || !prima || prima === chiaveFase(v, fase)) return [];
    const [giro, era] = prima.split(':'), d = v.luogo.detto && v.luogo.detto.giro === v.round ? v.luogo.detto.testo : '';
    const baratro = (testo) => ({ fase: 'mostri', sopra: '', titolo: 'Il Baratro', testo }), eroi = (testo) => ({ fase: 'eroi', sopra: `Giro ${v.round}`, titolo: 'Tocca agli eroi', testo });
    if (fase === 'mostri') return [baratro('')];
    // se c'è stato un dado il Baratro si è già annunciato: quello che è successo dopo lo dice il cartello degli eroi
    if (era === 'mostri' || Number(giro) === v.round) return [eroi(d)];
    return [baratro(d || (v.nemici > 0 ? '' : 'Non si muove niente.')), eroi('')];
  }
  /* «Solo la mappa»: volti, mosse e diario si tolgono finché non si ritocca */
  const segno4 = (d) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" aria-hidden="true"><path d="${d}"/></svg>`;
  const OCCHIO_APERTO = segno4('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'), OCCHIO_CHIUSO = segno4('M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5');
  function vista(v, ctx) {
    const r = v.risorse || {};
    const nem = nemicoInVista(v, ctx.sc);
    const ord = ordine(ctx.sc);
    const pan = ctx.pan;
    const tiro = ultimoTiro(v, ctx.sc);
    const nemTxt = nem ? `<b>${e(nem.nome)}</b> · ${nem.hp}/${nem.hpMax}${nem.ca != null ? ` · Armatura ${nem.ca}` : ''}${nem.cond.length ? `<i class="cnd-l">${condHtml(nem.cond)}</i>` : ''}` : '';
    return `<div class="arena5e sv4${ctx.piana ? ' sv4-piana' : ''}${pan ? ' sv4-con-' + pan : ''}">
<header class="sv4-top">
 <span class="sv4-giro">Giro ${v.round || 1}${v.borsa || ''}</span>
 <div class="sv4-tit${ctx.dadoNemico ? ' sv4-sotto' : ''}"><h2>${ctx.titolo}</h2>${v.luogo && v.luogo.calmo ? '' : v.luogo && !v.esito ? strisciaFasi(ctx.fase || 'eroi') : ord.length > 1 ? `<p>${ord.map(e).join(' › ')}</p>` : ''}${!v.esito && avviso4(v) ? `<b class="sv4-ob" role="status">${e(avviso4(v))}</b>` : ''}</div>
 ${!v.esito && v.tuoTurno && !ctx.dadoNemico ? `<div class="sv4-ris">${r.azioni !== undefined ? conto(r) : `${passi(r)}<span class="${r.azione ? '' : 'speso'}">${r.azione ? 'Azione' : r.attacchiRimasti > 0 ? r.attacchiRimasti + ' attacchi' : 'Azione usata'}</span>`}${v.luogo && v.luogo.indizi ? `<span class="sv4-ind">${v.luogo.indizi === 1 ? '1 indizio' : v.luogo.indizi + ' indizi'}</span>` : ''}</div>` : '<div class="sv4-ris"></div>'}
 ${v.esito ? '' : `<button type="button" class="sv4-sola" data-u="s5e_pannello:mappa" aria-pressed="${pan === 'mappa'}">${pan === 'mappa' ? OCCHIO_CHIUSO : OCCHIO_APERTO}<span>${pan === 'mappa' ? 'Mostra i comandi' : 'Solo la mappa'}</span></button>`}
 <button type="button" class="sv4-apri-menu" data-u="s5e_pannello:menu" aria-label="Menu" aria-expanded="${pan === 'menu'}"><i></i><i></i><i></i></button>
</header>
<aside class="sv4-gruppo"><div id="fascia5e-slot"></div></aside>
<div class="sv4-mappa arena-mappa">
 <div class="board3d-wrap"><div id="board3d-s5e" style="width:100%;height:100%"></div></div>
 ${ctx.messaggio || ''}${ctx.consiglio || ''}
</div>
<aside class="sv4-nemico">${nem ? `<b>${e(nem.nome)}</b><span>Vita ${nem.hp}/${nem.hpMax}</span>${nem.ca != null ? `<span>Armatura ${nem.ca}</span>` : ''}${nem.cond.length ? `<i class="cnd-l">${condHtml(nem.cond)}</i>` : ''}` : ''}</aside>
<nav class="sv4-azioni" aria-label="Azioni">${azioni(v, ctx.div, pan, ctx)}</nav>
<footer class="sv4-piede">
 <div class="sv4-log">${(v.log || []).slice(-2).map((t) => `<p>${e(t)}</p>`).join('')}</div>
 <div class="sv4-tiro">${tiro ? `<img src="${ICO}d20.svg" alt="" width="24" height="24"><span>${e(tiro)}</span>` : ''}</div>
 <div class="sv4-nem-riga">${nemTxt}</div>
 ${!v.esito && v.tuoTurno && ctx.div.manovre.length && !(v.luogo && v.luogo.calmo) ? `<div class="sv4-pc-altro"><b>Altro</b>${pannelloAltro(ctx.div, v)}${ctx.zaino ? `<button type="button" class="sv4-voce sv4-pc-zaino" data-u="s5e_pannello:zaino" aria-pressed="${pan === 'zaino'}"><span>Zaino</span></button>` : ''}</div>` : ''}
</footer>
${pan === 'menu' ? menu(ctx) : ''}${pan === 'cronaca' ? cronaca(v) : ''}${pan === 'zaino' && ctx.zaino ? foglio('zaino', 'Zaino', ctx.zaino) : ''}${pan === 'master' && ctx.master ? foglio('master', 'Che cosa fate?', ctx.master) : ''}${pan === 'scopo' && v.scopo ? foglio('scopo', `Lo scopo di ${e(v.scopo.nome)}`, scopo(v.scopo)) : ''}${pan === 'alleato' && ctx.alleato ? foglio('alleato', e(v.turnoDi || 'Alleato'), ctx.alleato) : ''}
</div>`;
  }

  /* le cose grosse successe da poco (un crollo, l'obiettivo che si scopre): un cartello ciascuna, una volta sola */
  const avvisiNuovi = (v, visto) => ((v && v.luogo && v.luogo.avvisi) || []).filter((a) => a.n > visto).map((a) => ({ fase: a.tipo, sopra: '', titolo: a.titolo, testo: a.testo }));

  const SQ_SCONTRO_V4 = { avvisiNuovi, vista, ordine, prossimiEroi, titolo, cartelli, chiaveFase, nemicoInVista, ultimoTiro, guida, finito, cheFa, iconaPotere, ICONE, SPIEGA };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ_SCONTRO_V4;
  else root.SQ_SCONTRO_V4 = SQ_SCONTRO_V4;
})(typeof globalThis !== 'undefined' ? globalThis : this);
