/* Il Baratro — Versus «La Corsa al Fondo»: interfaccia, nello stile delle tavole v4 (nero caldo, osso, un solo rosso).
   In partita lo schermo è fisso, a zone: testata, rivali, scena, mano, pozzo (una corda a testa, il più basso è in testa).
   Ogni zona si ridisegna solo se cambia, così le animazioni non ripartono. Le figure stanno in figure-versus.js.
   Disegna solo la vista ricevuta (il proprio stato privato e quello pubblico degli altri) e manda azioni.
   Su chi apre il tavolo, la sessione tiene lo stato vero; sugli altri telefoni arriva tutto dalla rete. */
(function () {
  'use strict';
  const K = window.SQ_VSCARTE, R = window.SQ_VS, SESS = window.SQ_VSSESS, NET = window.SQ_NET, F = window.SQ_VSFIG, esc = F.esc;
  const $ = (s) => document.querySelector(s);
  const Q = new URLSearchParams(location.search);
  // Prova locale (?locale): ogni scheda è un telefono diverso, quindi memoria per scheda
  const MEM = () => (NET.LOCALE ? sessionStorage : localStorage);
  const LS = {
    get(k, f = null) { try { const v = MEM().getItem('sqvs_' + k); return v == null ? f : JSON.parse(v); } catch (e) { return f; } },
    set(k, v) { try { MEM().setItem('sqvs_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { MEM().removeItem('sqvs_' + k); } catch (e) {} }
  };
  const rid = (n) => Array.from({ length: n }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 32)]).join('');
  const codice = () => Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
  const SFX = window.SQ_SFX, D3 = window.SQ_DADO3D;
  const suona = (n, v, r) => { try { SFX && SFX.on && SFX.play(n, v, r); } catch (e) {} };
  const DEV = LS.get('dev') || (() => { const v = rid(12); LS.set('dev', v); return v; })();

  /* foglio: il pannello aperto sopra la partita ({t:'carta',uid} {t:'rivale',id} {t:'aiuto'|'venn'|'diario'|'regole'|'tavolo'}) */
  const APP = { mode: 'home', V: null, sess: null, codice: null, foglio: null, pegno: new Set(), tiroVisto: 0, rivVista: 0, aiuto: { a: null, premio: 1 }, scambio: { a: null }, scheda: 'mano' };

  /* ---------- utilità ---------- */
  function toast(t) { const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = t; document.body.appendChild(e); setTimeout(() => e.remove(), 2600); }
  function stato(t, ok) { const cambia = APP.statoOk !== ok || APP.statoTxt !== t; APP.statoOk = ok; APP.statoTxt = t; if (cambia) setTimeout(render, 0); }
  const io = () => APP.V && APP.V.giocatori.find((g) => g.id === APP.V.io);
  const gioc = (id) => APP.V && APP.V.giocatori.find((g) => g.id === id);
  const nome = (id) => gioc(id)?.nome || '?';
  /* «Odran (bot)» in elenco diventa «Odran»: che è un bot lo dice la sua scheda */
  const corto = (id) => nome(id).replace(/ \(bot\)$/, '');
  const volto = (g) => F.volto(g, APP.V.giocatori);
  const imgUrl = F.url;
  // solo luoghi dipinti, come i mostri: gli sfondi a china degli strati tornano quando saranno ridipinti
  const LUOGHI = ['scontro/strato-01-fondale', 'scontro/strato-02-fondale', 'home/fondo-v4', 'giochi/porto', 'home/verticale', 'lobby/fondo', 'prologo', 'scontro/strato-02-fondale', 'lobby/scena', 'home/fondo-v4', 'home/verticale', 'home/voragine'];
  const fondo = (n) => `art/${LUOGHI[Math.max(1, Math.min(12, n)) - 1]}.webp`;
  /* nel diario i bot si chiamano come gli altri */
  const riga = (l) => esc(l.txt.replace(/ \(bot\)/g, ''));
  const quanti = (n, uno, tanti) => `${n} ${n === 1 ? uno : tanti}`;
  function manda(a) {
    if (!APP.sess) return;
    if (APP.mode === 'host') { const e = APP.sess.azione(a); if (e) toast(e); }
    else APP.sess.manda(a);
  }
  function vibra(p) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} }
  /* scrive una zona solo se è cambiata; chi aveva il cursore su un tasto lo ritrova lì */
  function metti(el, html) {
    if (!el || el._h === html) return false;
    const f = el.contains(document.activeElement) && document.activeElement.dataset ? { ...document.activeElement.dataset } : null;
    el._h = html; el.innerHTML = html;
    if (f && f.a) { const b = [...el.querySelectorAll('[data-a]')].find((x) => x.dataset.a === f.a && x.dataset.v === f.v); if (b) b.focus({ preventScroll: true }); }
    return true;
  }
  const pen = (a, testo, v, off) => `<button type="button" class="pen" data-a="${a}"${v != null ? ` data-v="${esc(v)}"` : ''}${off ? ' disabled' : ''}>${testo}</button>`;
  const via = (a, testo, v, off) => `<button type="button" class="via" data-a="${a}"${v != null ? ` data-v="${esc(v)}"` : ''}${off ? ' disabled' : ''}>${testo}</button>`;

  /* ---------- avvio sessione ---------- */
  function mieDati() { const nomeG = ($('#nome')?.value || LS.get('nome') || '').trim(); return { nomeG, aspetto: aspetto() }; }
  /* l'aspetto si crea; tutto il resto lo danno le carte. Chi non l'ha mai toccato ne riceve uno a caso */
  const aCaso = () => K.ASPETTI[Math.floor(Math.random() * K.ASPETTI.length)];
  function aspetto() { let a = LS.get('aspetto'); if (!K.ASPETTI.includes(a)) { a = aCaso(); LS.set('aspetto', a); } return a; }
  function apri(cod, salvato) {
    const { nomeG, aspetto } = mieDati();
    if (!nomeG && !salvato) { toast('Scrivi il tuo nome'); $('#nome')?.focus(); return; }
    LS.set('nome', nomeG);
    APP.mode = 'host'; APP.codice = cod; LS.set('host', cod); LS.del('join');
    APP.sess = SESS.ospita({
      net: NET, codice: cod, dev: DEV, nome: nomeG || 'Host', aspetto, stato: salvato,
      onVista: (V) => { V.ricevutaIl = Date.now(); ricevi(V); }, onStato: stato,
      salva: (S) => LS.set('tavolo', S)
    });
  }
  function entra(cod) {
    const { nomeG, aspetto } = mieDati();
    if (!nomeG) { toast('Scrivi il tuo nome'); $('#nome')?.focus(); return; }
    LS.set('nome', nomeG);
    APP.mode = 'client'; APP.codice = cod; LS.set('join', cod);
    APP.sess = SESS.entra({ net: NET, codice: cod, dev: DEV, nome: nomeG, aspetto, onVista: ricevi, onErrore: (e) => toast(e), onStato: stato });
    render();
  }
  function esci() {
    try { APP.sess && APP.sess.chiudi(); } catch (e) {}
    if (APP.mode === 'client') LS.del('join');
    APP.sess = null; APP.V = null; APP.mode = 'home'; APP.foglio = null; coda.length = 0; chiudiMomento(); stato('Non collegato'); render();
  }

  function ricevi(V) {
    const prima = APP.V;
    APP.V = V;
    // Alla prima vista (anche rientrando a partita in corso) non si ripetono tiri e carte già viste
    if (!prima) { APP.tiroVisto = V.tiro ? V.tiro.n : 0; APP.rivVista = V.rivelata ? V.rivelata.n : 0; }
    if (V.rivelata && V.rivelata.n !== APP.rivVista) { APP.rivVista = V.rivelata.n; mostraRivelata(V.rivelata); }
    if (V.tiro && V.tiro.n !== APP.tiroVisto) { APP.tiroVisto = V.tiro.n; mostraTiro(V.tiro, prima && prima.scontro); }
    const ioP = prima && prima.fase === 'gioco' && prima.giocatori.find((g) => g.id === V.io), ioO = io();
    if (ioP && ioO && ioP.strato !== ioO.strato && V.fase === 'gioco') mostraStrato(ioO.strato, ioO.strato > ioP.strato);
    if (V.prep && prima && !prima.prep && ioO) { APP.leggeVista = V.leggeN; mostraMano(ioO); mostraLegge(V); }
    if (!prima) { APP.leggeVista = V.leggeN; APP.pagatoVisto = V.pagato ? V.pagato.n : 0; APP.giocataVista = V.giocata ? V.giocata.n : 0; }
    if (V.giocata && V.giocata.n !== APP.giocataVista) { APP.giocataVista = V.giocata.n; setTimeout(() => lancia(V.giocata), 60); }
    if (V.scambio && V.scambio.a === V.io && !(prima && prima.scambio)) { vibra([40, 40, 40]); suona('gettone', .7); }
    if (V.fase === 'gioco' && V.leggeN !== APP.leggeVista) { APP.leggeVista = V.leggeN; mostraLegge(V); }
    if (V.pagato && V.pagato.n !== APP.pagatoVisto) { APP.pagatoVisto = V.pagato.n; mostraDebito(V.pagato); }
    const mio = V.fase === 'gioco' && !V.prep && V.turno && V.turno.chi === V.io;
    if (mio && (!prima || !prima.turno || prima.prep || prima.turno.chi !== V.io)) { vibra([80, 60, 80]); suona('pronto', .7); }
    // Finestra: se posso intervenire, avviso (una volta per finestra)
    const puo = V.finestra && V.finestra.inAttesa.includes(V.io) && !V.finestra.passati.includes(V.io) && V.scontro && V.scontro.eroe !== V.io;
    const kf = V.scontro ? V.scontro.n + ':' + (V.scontro.patto ? V.scontro.patto.a : '') : '';
    if (puo && APP.avvisoFin !== kf) { APP.avvisoFin = kf; vibra(40); suona('tocca', .6); }
    if (V.agguato && V.agguato.inAttesa.includes(V.io) && APP.avvisoAgg !== V.turno.n) { APP.avvisoAgg = V.turno.n; vibra([40, 40, 40]); suona('tocca', .7); }
    // Un suono per l'evento più importante arrivato nel diario
    if (prima && V.log.length) {
      const nuove = V.log.filter((l) => l.n > (APP.logVisto || 0)).map((l) => l.tono);
      const ORD = [['vittoria', 'vittoria'], ['morte', 'morte'], ['tradimento', 'urlo'], ['perduto', 'eco'], ['scendi', 'livello'], ['stigma', 'magia'], ['sussurro', 'campana'], ['patto', 'gettone']];
      const x = ORD.find(([t]) => nuove.includes(t)); if (x) setTimeout(() => suona(x[1], .7), V.tiro && V.tiro.n !== (prima.tiro && prima.tiro.n) ? 1500 : 0);
    }
    if (V.log.length) APP.logVisto = V.log[V.log.length - 1].n;
    if (SFX && SFX.on && V.fase === 'gioco') { const giu = Math.max(...V.giocatori.map((g) => g.strato)); const k = 'amb_' + Math.max(0, Math.min(11, giu - 1)); if (APP.amb !== k) { APP.amb = k; try { SFX.ambiente(k); } catch (e) {} } }
    for (const u of [...APP.pegno]) if (!io()?.mano.includes(u)) APP.pegno.delete(u);
    render();
  }

  /* ---------- momenti: carta scoperta, tiro, cambio di strato. Uno alla volta, in coda ----------
     I miei prendono tutto lo schermo; quelli degli altri restano nella scena e non coprono la mia mano. */
  const coda = []; let ora = null, oraT = null;
  function momento(m) {
    coda.push(m);
    while (coda.length > 3) { const i = coda.findIndex((x) => !x.mio); if (i < 0) break; coda.splice(i, 1); }
    if (!ora) prossimo();
  }
  function chiudiMomento() { clearTimeout(oraT); ora = null; document.querySelectorAll('.mom').forEach((e) => { e.classList.remove('on'); e.innerHTML = ''; }); }
  function prossimo() {
    chiudiMomento(); const m = coda.shift(); if (!m) return;
    const el = (!m.mio && $('#mom-s')) || $('#ov'); ora = m;
    el.innerHTML = m.html; el.classList.add('on'); if (m.fatto) m.fatto(el);
    oraT = setTimeout(prossimo, m.ms);
  }
  document.addEventListener('click', (e) => { if (ora && e.target.closest('.mom')) prossimo(); });

  function mostraTiro(t, sc) {
    const V = APP.V, tu = t.eroe === V.io, mio = tu || !!(sc && (sc.alleato === V.io)) || (t.fughe || []).some((f) => f.id === V.io);
    const e = gioc(t.eroe), cr = sc && K.carta(sc.creature[0].uid), chi = tu ? 'Tu' : corto(t.eroe);
    const fughe = (t.fughe || []).map((f) => `<div class="ti-fuga">${f.certa || !D3 ? '' : D3.html(f.dado)}<p>${esc(f.id === V.io ? 'Fuggi' : corto(f.id) + ' fugge')}: ${f.certa ? 'sparisce nel fumo d\'ambra' : `${f.tot} su ${f.cd}`}<b class="${f.ok ? 'su' : 'giu'}">${f.ok ? 'Salvo' : 'Preso'}</b></p></div>`).join('');
    const puntate = (t.scommesse || []).length ? `<p class="ti-punt">${t.scommesse.map((x) => `${esc(x.id === V.io ? 'Tu' : corto(x.id))} <b class="${x.preso ? 'su' : 'giu'}">${x.preso ? '+' + x.vince : '−' + K.POSTA}</b>`).join('')}</p>` : '';
    momento({
      mio, ms: fughe ? 6200 : 4000,
      html: `<div class="ti ${t.vinto ? 'vinto' : 'perso'}">
        ${e ? `<img class="ti-volto" src="${esc(volto(e))}" alt="">` : ''}${cr && cr.img ? `<img class="ti-volto ti-cr" src="${esc(imgUrl(cr.img))}" alt="">` : ''}
        <div class="ti-c"><div class="ti-dadi"><div>${F.d6(t.dadoEroe)}<p>${esc(chi)}</p><b class="ti-n">${t.forzaEroe}</b></div><i>contro</i><div>${F.d6(t.dadoCreature, 'c')}<p>${esc(cr ? cr.nome : 'Creature')}</p><b class="ti-n">${t.forzaCreature}</b></div></div>
        ${t.vinto ? '<svg class="ti-taglio" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M96 6C74 30 40 62 4 95 44 68 78 38 96 6Z"/><path d="M88 30C70 50 48 72 22 92 52 76 76 54 88 30Z"/></svg>' : ''}<p class="ti-esito">${t.vinto ? 'Vittoria' : 'Sconfitta'}</p>${t.bestia ? `<p class="ti-bestia">${esc(K.carta(t.bestia).nome)} spezza la catena e si rivolta!</p>` : ''}${puntate}${fughe ? `<div class="ti-fughe">${fughe}</div>` : ''}</div></div>`,
      fatto(el) {
        if (D3) el.querySelectorAll('canvas.d3').forEach((cv) => setTimeout(() => D3.anima(cv, 1300), 1500));
        const v = mio ? 1 : .55; suona('dado_lancio', .8 * v); setTimeout(() => { suona('dado_ferma', .9 * v); suona(t.vinto ? 'colpo_lama' : 'colpo_duro', .7 * v); }, 1050);
        if (fughe) setTimeout(() => suona('fuga', .6 * v), 1500);
        if (mio) vibra(t.vinto ? 60 : [120, 40, 120]);
      }
    });
  }
  function mostraRivelata(r) {
    const c = K.carta(r.uid); const evento = c && c.tipo === 'evento'; if (!c || (r.chi !== APP.V.io && !evento)) { suona('carta_gira', .4); return; } // quelle degli altri si vedono già nella scena
    momento({
      mio: true, ms: evento ? 3400 : 2500,
      html: `<div class="ri"><div class="ri-gira"><span class="ri-retro">${F.DORSO}</span><span class="ri-fronte">${F.arte(c)}</span></div><div class="ri-t"><p>${esc(tipoDi(c))}</p><h2>${esc(c.nome)}</h2><p class="ri-d">${esc(c.testo || '')}</p></div></div>`,
      fatto() { suona('carta_gira', .8); if (evento) setTimeout(() => suona('campana', .7), 500); if (c.tipo === 'creatura') setTimeout(() => suona('ringhio', .6), 350); }
    });
  }
  /* la mano iniziale: le otto carte arrivano coperte e si girano una per una, l'ultima è la Vocazione */
  function mostraMano(me) {
    const v = K.VOCAZIONI[me.vocazione], n = me.mano.length;
    const una = (i, fronte, nomeC, cls) => `<div class="da-c ${cls || ''}" style="--i:${i}"><div><span class="da-retro">${F.DORSO}</span><span class="da-fronte">${fronte}<b>${esc(nomeC)}</b></span></div></div>`;
    momento({
      mio: true, ms: 7000,
      html: `<div class="da"><h2>Che cosa ti dà la sorte</h2><div class="da-carte">${me.mano.map((u, i) => una(i, F.arte(K.carta(u)), K.carta(u).nome)).join('')}${una(n, F.arte({ id: 'voc_' + v.id }), v.nome, 'da-voc')}</div><p>${n} carte a caso e una Vocazione. ${esc(v.testo)}</p></div>`,
      fatto() { for (let i = 0; i <= n; i++) setTimeout(() => ora && suona('carta_gira', .5), 900 + i * 260); }
    });
  }
  /* si scende appesi alla corda: il pozzo scorre dietro il mio volto */
  function mostraStrato(n, giu) {
    momento({ mio: true, ms: 2300, html: `<div class="st ${giu ? 'giu' : 'su'}"><div class="st-pozzo"><img src="art/home/verticale.webp" alt=""></div><img class="st-fondo" src="${esc(fondo(n))}" alt=""><span class="st-corda"><img src="${esc(volto(io()))}" alt=""></span><div><p>${giu ? 'Scendi allo strato' : 'Risali allo strato'} ${n}</p><h2>${esc(K.STRATI[n - 1])}</h2></div></div>`, fatto() { suona(giu ? 'livello' : 'fuga', .6); } });
  }
  const CREPA = '<svg class="crepa" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path pathLength="1" d="M0 96 38 88 61 104 96 82 128 97 152 78 190 101 214 86 247 108 281 90 312 103 347 84 372 98 400 90"/><path pathLength="1" d="M96 82 88 52 104 30 97 0M190 101 182 134 199 158 188 200M281 90 296 58 284 34 301 0M247 108 262 141 251 166 270 200M38 88 27 128 41 160 30 200M347 84 361 50 352 22 366 0"/></svg>';
  function mostraLegge(V) {
    const l = R.leggeDi(V), sale = V.crepe === K.CREPE_MAX; if (!l.id) return;
    momento({
      mio: true, ms: 4200,
      html: `<div class="le">${V.crepe ? CREPA : ''}<p>${V.crepe ? esc(V.crepaPer.replace(/ \(bot\)/g, '')) + (sale ? '. È la settima crepa' : `. Crepa ${Math.min(V.crepe, K.CREPE_MAX)} di ${K.CREPE_MAX}`) : 'Una Legge vale per tutti, finché non si apre una crepa'}</p><h2>${sale ? 'Il fondo sale' : esc(l.nome)}</h2><p class="le-t">${sale ? `${esc(guard().nome)} si sfida da qualunque strato. E intanto: ${esc(l.testo)}` : esc(l.testo)}</p></div>`,
      fatto(el) { if (V.crepe) { suona('colpo_duro', .9); vibra([60, 30, 140]); el.firstElementChild.classList.add('trema'); } else suona('campana', .6); }
    });
  }
  function mostraDebito(x) {
    const q = K.DEBITI.find((k) => k.id === x.id), g = gioc(x.chi), mio = x.chi === APP.V.io;
    momento({ mio, ms: 3400, html: `<div class="de"><img src="${esc(volto(g))}" alt=""><div><p>${mio ? 'Debito pagato. Ne hai già un altro' : esc(corto(x.chi)) + ' aveva un debito segreto'}</p><h2>${esc(q.nome)}</h2><p class="le-t">${esc(q.testo)}</p></div></div>`, fatto() { suona('gettone', .8); } });
  }
  /* una carta giocata parte da chi la gioca e colpisce il bersaglio: tutti vedono chi è stato */
  function lancia(x) {
    const V = APP.V, c = K.carta(x.uid), sc = $('#z-scena'), da = document.querySelector(`#z-riv [data-v="rivale:${CSS.escape(x.chi)}"]`); if (!c || !sc || !da || !da.animate) return;
    const su = gioc(x.su) && document.querySelector(`#z-riv [data-v="rivale:${CSS.escape(x.su)}"]`), A = da.getBoundingClientRect(), Z = (su || sc).getBoundingClientRect();
    const e = document.createElement('div'); e.className = 'volo'; e.innerHTML = `${F.arte(c)}<b>${esc(c.nome)}${c.bonus ? ` ${c.bonus > 0 ? '+' : ''}${c.bonus}` : ''}</b><i>${esc(x.chi === V.io ? 'Tu' : corto(x.chi))}</i>`; document.body.appendChild(e);
    const w = e.offsetWidth, h = e.offsetHeight, x0 = A.left + 20, y0 = A.top - h / 3, cx = innerWidth * .5 - w / 2, cy = Math.max(6, innerHeight * .36 - h / 2);
    const x1 = su ? Z.left + 10 : Z.left + Z.width * (x.su === 'eroe' ? .16 : .78) - w / 2, y1 = Z.top + Z.height * (su ? 0 : .3) - h / 4;
    suona('carta_gira', .7);
    e.animate([{ transform: `translate(${x0}px,${y0}px) scale(.3) rotate(-14deg)`, opacity: 0 }, { transform: `translate(${cx}px,${cy}px) scale(1) rotate(-3deg)`, opacity: 1, offset: .24, easing: 'cubic-bezier(.2,.8,.3,1)' }, { transform: `translate(${cx}px,${cy}px) scale(1.02) rotate(-2deg)`, opacity: 1, offset: .7, easing: 'cubic-bezier(.7,0,.9,.4)' }, { transform: `translate(${x1}px,${y1}px) scale(.35) rotate(10deg)`, opacity: .9, offset: .93 }, { transform: `translate(${x1}px,${y1}px) scale(.3)`, opacity: 0 }], { duration: 1900 }).onfinish = () => e.remove();
    setTimeout(() => { suona('colpo_duro', .5); const t = su || sc; t.classList.remove('trema'); void t.offsetWidth; t.classList.add('trema'); }, 1740); setTimeout(() => e.remove(), 2500);
  }

  /* ---------- prima del gioco ---------- */
  const APPESI = [['predone', 0, 71, 78], ['esule', 0, 82, 50], ['cacciatore', 0, 91, 66], ['sangue', 0, 62.5, 33]];
  function vHome() {
    const salv = LS.get('tavolo'), cod = LS.get('host');
    const pre = (Q.get('t') || '').toUpperCase(), riprende = salv && salv.v === 'vs1' && cod && salv.fase !== 'fine';
    const mio = aspetto(), [st, ge, ab] = mio.split('-'), pezzo = (k, t, x) => `<button type="button" class="as-t" ${k === 'stirpe' ? 'data-a="foglio" data-v="stirpe"' : `data-a="aspetto" data-v="${k}"`} aria-label="${t}: ${esc(x)}. Tocca per cambiare"><small>${t}</small><b>${esc(x)}</b></button>`;
    // il volto dopo è già pronto quando si tocca
    for (const x of [`${st}-${ge === 'donna' ? 'uomo' : 'donna'}-${ab}`, `${st}-${ge}-${Object.keys(K.ABITI)[(Object.keys(K.ABITI).indexOf(ab) + 1) % 3]}`]) new Image().src = `art/volti/${x}.webp`;
    return `<div class="pr pr-home"><div class="pr-scena"><img class="pr-fondo" src="art/home/voragine.webp" alt="">${APPESI.map(([k, n, x, y], i) => `<span class="appeso" style="--x:${x}%;--y:${y}%;--i:${i}"><img src="${F.voltoDi(k, n)}" alt=""></span>`).join('')}</div>
      <div class="pr-col">
      <a class="via pr-torna" href="index.html${NET.LOCALE ? '?locale' : ''}">Il Baratro</a>
      <h1>La Corsa al Fondo</h1>
      <p class="pr-tag">Gioco di carte, tutti contro tutti, da 2 a 6 amici, un telefono a testa. Vince chi tocca per primo il fondo: compra aiuti, scommetti sui rivali, tradiscili.</p>
      <label class="pr-nome"><span>Il tuo nome</span><input id="nome" maxlength="18" autocomplete="off" value="${esc(LS.get('nome') || '')}" placeholder="Come ti chiamano"></label>
      <div class="asp"><img src="art/volti/${mio}.webp" alt="Il tuo volto"><div>${pezzo('stirpe', 'Stirpe', K.STIRPI[st][ge === 'donna' ? 1 : 0])}${pezzo('corpo', 'Corpo', ge === 'donna' ? 'Donna' : 'Uomo')}${pezzo('abito', 'Abito', K.ABITI[ab])}<button type="button" class="as-t as-caso" data-a="aspetto" data-v="caso"><b>A caso</b></button></div></div>
      <p class="as-n">È solo l'aspetto. Vocazione, oggetti e forza te li danno le carte, a caso.</p>
      <div class="pr-az">
        ${pre ? '' : `<div class="pr-apri">${riprende ? pen('riprendi', 'Riprendi il tavolo ' + esc(cod)) + via('apri', 'Aprine uno nuovo') : pen('apri', 'Apri un tavolo')}</div>`}
        <div class="pr-entra${pre ? ' pr-invito' : ''}"><label for="jc">${pre ? 'Ti hanno invitato al tavolo' : 'Hai un codice?'}</label><input id="jc" maxlength="4" autocapitalize="characters" autocomplete="off" spellcheck="false" value="${esc(pre)}" placeholder="Codice">${pre ? pen('entra', 'Siediti') + via('apri', 'Apri un tavolo tuo') : via('entra', 'Siediti')}</div>
      </div>
      <button type="button" class="via pr-regole" data-a="foglio" data-v="regole">Come si gioca</button></div></div>`;
  }
  /* le stirpi sono troppe per girarle una alla volta: si aprono tutte insieme, con il volto già del corpo e dell'abito scelti */
  function fStirpe() {
    const [st, ge, ab] = aspetto().split('-');
    return `<h2>La tua stirpe</h2><p>Cambia solo il volto, non la forza.</p><div class="fo-chi fo-stirpi">${Object.entries(K.STIRPI).map(([k, n]) => `<button type="button" data-a="aspetto" data-v="stirpe:${k}" aria-pressed="${k === st}"><img src="art/volti/${k}-${ge}-${ab}.webp" alt=""><b>${esc(n[ge === 'donna' ? 1 : 0])}</b></button>`).join('')}</div>`;
  }
  const linkTavolo = () => location.origin + location.pathname + '?t=' + APP.codice + (NET.LOCALE ? '&locale' : '');
  function vLobby() {
    const V = APP.V, host = APP.mode === 'host', n = V.giocatori.length;
    const posti = Array.from({ length: Math.max(0, Math.min(6, Math.max(n + 1, 3)) - n) });
    return `<div class="pr pr-lobby"><div class="pr-scena"><img class="pr-fondo" src="art/lobby/scena.webp" alt=""></div><div class="pr-col">
      <div class="lo-testa"><div><h1>Al tavolo</h1><p>Codice della sfida</p><button type="button" class="codice" data-a="copia" title="Copia l'invito">${esc(APP.codice)}</button></div><button type="button" class="lo-qr" data-a="foglio" data-v="tavolo" aria-label="Ingrandisci il codice QR">${window.SQ_QR4 ? window.SQ_QR4.disegna(linkTavolo()) : ''}</button></div>
      <ul class="lo-posti">${V.giocatori.map((g) => `<li class="${g.id === V.io ? 'mio' : ''}"><img src="${esc(volto(g))}" alt=""><b>${esc(g.nome.replace(/ \(bot\)$/, ''))}</b><i>${g.bot ? 'Bot' : g.id === V.host ? 'Ospita' : 'Seduto'}</i>${host && g.bot ? `<button type="button" class="lo-via" data-a="togli_bot" data-v="${esc(g.id)}" aria-label="Togli ${esc(g.nome)}">×</button>` : ''}</li>`).join('')}${posti.map(() => `<li class="libero">${host ? '<button type="button" data-a="bot"><span></span><b>Libero</b><i>Metti un bot</i></button>' : '<span></span><b>Libero</b>'}</li>`).join('')}</ul>
      ${host ? `${pen('inizia', 'Comincia la corsa', null, n < 2)}<p class="pr-nota">${n < 2 ? 'Servono almeno due cercatori.' : `${n} su 6 al tavolo. Tieni acceso questo schermo: la partita vive qui.`}</p>` : '<p class="pr-nota">Si parte quando chi tiene il tavolo dà il via.</p>'}
      <div class="lo-piede">${via('foglio', 'Come si gioca', 'regole')}${via('esci', 'Lascia il tavolo')}</div></div></div>`;
  }
  function vAttesa() {
    return `<div class="pr pr-lobby"><div class="pr-scena"><img class="pr-fondo" src="art/lobby/scena.webp" alt=""></div><div class="pr-col"><h1>Tavolo ${esc(APP.codice)}</h1><p class="pr-tag">${esc(APP.statoTxt || 'Collegamento…')}</p>${aiutoRete()}<div class="pr-az">${pen('riprova', 'Riprova ora')}${via('esci', 'Annulla')}</div></div></div>`;
  }
  function vFine() {
    const V = APP.V, w = gioc(V.vincitore), G = guard(), ord = V.giocatori.slice().sort((a, b) => (b.id === V.vincitore) - (a.id === V.vincitore) || b.strato - a.strato);
    return `<div class="pr pr-fine"><div class="pr-scena"><img class="pr-fondo" src="${esc(fondo(12))}" alt=""><img class="fi-volto" src="${esc(volto(w))}" alt=""></div><div class="pr-col">
      <p class="fi-su">${V.vincitore === V.io ? 'Hai vinto la corsa' : 'La corsa è finita'}</p><h1>${esc(corto(w.id))} tocca il fondo</h1>
      <p class="pr-tag">Ha abbattuto ${esc(G.nome)} ed è sceso nel Baratro. Caldrith Venn sorride: il desiderio ha sempre un prezzo.</p>
      <ol class="fi-ord">${ord.map((g) => `<li class="${g.id === V.io ? 'mio' : ''}"><img src="${esc(volto(g))}" alt=""><b>${esc(corto(g.id))}</b><i>${g.id === V.vincitore ? 'Il Baratro' : esc(K.STRATI[g.strato - 1]) + ', strato ' + g.strato}</i></li>`).join('')}</ol>
      <div class="pr-az">${APP.mode === 'host' ? pen('rivincita', 'Rivincita') + via('esci', 'Chiudi il tavolo') : `<p class="pr-nota">Per la rivincita aspetta qui: la dà ${esc(corto(V.host))}.</p>` + via('esci', 'Torna all\'inizio')}${via('foglio', 'Rileggi il diario', 'diario')}</div></div></div>`;
  }

  /* ---------- in gioco: zone fisse ---------- */
  const guard = () => (APP.V && K.carta(APP.V.guardiano)) || K.GUARDIANO;
  const SCHELETRO = `<div class="gi"><div class="gi-fondo"><img id="z-fondo" alt=""></div><header id="z-testa"></header><ul id="z-riv"></ul><section id="z-scena" aria-live="polite"></section><div class="mom" id="mom-s"></div><footer id="z-mano"></footer>
    <aside id="z-pozzo" aria-label="La discesa"><img src="art/home/verticale.webp" alt=""><ol class="pz-tacche">${K.STRATI.map((s, i) => `<li data-s="${i + 1}"><b>${i + 1}</b><span>${esc(s)}</span></li>`).join('')}</ol><div class="pz-corde"></div></aside></div>`;

  function vTesta() {
    const V = APP.V, me = io(), sc = V.scontro, mio = V.turno.chi === V.io;
    const chi = V.prep ? 'Preparati' : sc && sc.patto && sc.patto.a === V.io && !sc.alleato ? 'Ti offrono un patto' : mio ? 'Tocca a <i>te</i>' : `Tocca a <i>${esc(corto(V.turno.chi))}</i>`;
    const t = (v, n) => `<button type="button" data-a="foglio" data-v="${v}"${APP.foglio && APP.foglio.t === v ? ' aria-current="true"' : ''}>${n}</button>`;
    return `<p class="te-lum" title="La tua lumite">${F.LUMITE}${me.lumite}</p><h1>${chi}</h1>${V.legge ? `<button type="button" class="te-legge" data-a="foglio" data-v="legge" aria-label="Legge in vigore: ${esc(R.leggeDi(V).nome)}. Crepe ${V.crepe} di ${K.CREPE_MAX}"><b>${esc(R.leggeDi(V).nome)}</b><span>${Array.from({ length: K.CREPE_MAX }, (_, i) => `<s${i < V.crepe ? ' class="rotta"' : ''}></s>`).join('')}</span></button>` : ''}<nav>${t('diario', 'Diario')}${t('regole', 'Regole')}${t('tavolo', 'Tavolo' + (APP.statoOk === false ? '<s></s>' : ''))}<button type="button" class="te-suono${SFX && SFX.on ? '' : ' no'}" data-a="suono" aria-label="Suono" aria-pressed="${!!(SFX && SFX.on)}">♪</button></nav>`;
  }
  // aiuti e trappole già giocati: valgono al prossimo scontro
  const segno = (g) => (g.malus ? `<sup class="${g.malus > 0 ? 'giu' : 'su'}" title="Al prossimo scontro">${g.malus > 0 ? '−' + g.malus : '+' + -g.malus}</sup>` : '');
  const prossimoSc = (g, tu) => (g.malus ? `<p class="sc-nota">Al prossimo scontro ${tu ? 'avrai' : 'avrà'} <b class="${g.malus > 0 ? 'giu' : 'su'}">${g.malus > 0 ? '−' + g.malus : '+' + -g.malus}</b>.</p>` : '');
  function vRivali() {
    const V = APP.V, sc = V.scontro;
    return V.ordine.map((id) => {
      const g = gioc(id); if (!g) return '';
      const ruolo = sc && sc.eroe === id ? 'combatte' : sc && sc.alleato === id && !sc.traditore ? 'aiuta' : sc && sc.traditore === id ? 'tradisce' : g.assente ? 'assente' : V.prep && V.prep.pronti.includes(id) ? 'pronto' : '';
      return `<li class="${V.turno.chi === id && !V.prep ? 'turno' : ''}${g.perduto ? ' perduto' : ''}"><button type="button" data-a="foglio" data-v="rivale:${esc(id)}"><img src="${esc(volto(g))}" alt=""><span class="rv-t"><b>${esc(corto(id))}</b>${id === V.io ? '<em>tu</em>' : ruolo ? `<em>${ruolo}</em>` : ''}${g.stigmi.length ? `<u title="${quanti(g.stigmi.length, 'Stigma', 'Stigmi')}">${'<s></s>'.repeat(g.stigmi.length)}</u>` : ''}</span><span class="rv-d">${g.perduto ? '<i>Perduto</i>' : `<span aria-label="Eco ${g.san} su ${K.SAN_MAX}">${g.san}/${K.SAN_MAX}</span>`}<span class="rv-f" aria-label="Forza ${V.forze[id]}"><img src="art/comandi/attacca.svg" alt="">${V.forze[id]}${segno(g)}</span></span><span class="barra"><i style="--q:${g.san / K.SAN_MAX}"></i></span></button></li>`;
    }).join('');
  }

  /* pozzo: gli elementi restano gli stessi, così la corda scorre quando qualcuno scende */
  function pozzo() {
    const V = APP.V, z = $('#z-pozzo .pz-corde'), n = V.ordine.length;
    if (z._chi !== V.ordine.join()) { z._chi = V.ordine.join(); z.innerHTML = V.ordine.map((id, i) => `<span class="corda${id === V.io ? ' mia' : ''}" data-id="${esc(id)}" style="--c:${n > 1 ? i / (n - 1) : .5}"><img src="${esc(volto(gioc(id)))}" alt=""></span>`).join(''); void z.offsetHeight; }
    for (const e of z.children) { const g = gioc(e.dataset.id); e.style.setProperty('--s', g.strato); e.title = `${g.nome}: strato ${g.strato}, ${K.STRATI[g.strato - 1]}`; e.classList.toggle('turno', V.turno.chi === g.id); }
    const mio = io().strato; document.querySelectorAll('.pz-tacche li').forEach((l) => l.classList.toggle('qui', +l.dataset.s === mio));
  }

  // probabilità che forza eroe + d6 batta forza creature + d6 (i pareggi li vincono le creature)
  function probVittoria(fe, fc) { let v = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (fe + a > fc + b) v++; return Math.round(v / 36 * 100); }
  function probFuga(cd, mod) { return Math.max(0, Math.min(100, Math.round((21 - (cd - mod)) / 20 * 100))); }
  const daSolo = (g) => R.forzaPropria(g) - (g.malus || 0) + (K.VOCAZIONI[g.vocazione]?.forzaSolo || 0);
  const candidati = () => APP.V.giocatori.filter((g) => g.id !== APP.V.io && !g.perduto);
  function puoChiedere() {
    const V = APP.V, sc = V.scontro;
    return !!(sc && V.finestra && sc.eroe === V.io && !V.finestra.passati.includes(V.io) && !sc.alleato && !sc.patto && (sc.richieste || 0) < 2 && candidati().length && !sc.creature.some((c) => K.carta(c.uid).guardiano || K.carta(c.uid).senzaAiuto));
  }

  function vScontro() {
    const V = APP.V, sc = V.scontro, fin = V.finestra, eroe = sc.eroe === V.io, alleato = sc.alleato === V.io;
    const passato = fin && fin.passati.includes(V.io), attesa = fin ? fin.inAttesa.filter((x) => !fin.passati.includes(x)) : [];
    const fe = sc.forze.eroe, fc = sc.forze.creature, pv = sc.forze.prob, eroeG = gioc(sc.eroe);
    const pf = probFuga(Math.max(...sc.creature.map((c) => K.carta(c.uid).cd)), eroeG ? R.modFuga(eroeG) : 0);
    const punta = V.puoScommettere ? ['eroe', 'creature'].map((x) => `<button type="button" class="punta" data-a="scommetti" data-v="${x}"><span>${x === 'eroe' ? 'Punta su ' + esc(corto(sc.eroe)) : 'Punta contro'}</span><small>${F.LUMITE}${K.POSTA}, rende ${V.quote[x]}</small></button>`).join('') : '', bot = Object.entries(sc.scommesse || {});
    let az = '';
    if (sc.patto && sc.patto.a === V.io && !sc.alleato) az = `<p class="sc-patto"><b>${esc(corto(sc.eroe))}</b> ti promette <b>${quanti(sc.patto.premio, 'Reliquiario', 'Reliquiari')}</b> se scendi al suo fianco con la tua forza (${V.forze[V.io]}).</p><div class="az">${pen('patto_si', 'Accetta')}${via('patto_no', 'Rifiuta')}</div>`;
    else if (eroe && !passato) az = `<div class="az">${puoChiedere() ? (pv < 40 ? pen('foglio', 'Chiedi aiuto', 'aiuto') + via('passo', 'Combatti') : pen('passo', 'Combatti') + via('foglio', 'Chiedi aiuto', 'aiuto')) : pen('passo', 'Combatti') + (sc.patto && !sc.alleato ? `<p>${esc(corto(sc.patto.a))} ci pensa…</p>` : '')}</div><p class="sc-nota">Il dado aspetta te. Poi 12 secondi per gli altri.</p>`;
    else if (fin && !passato && fin.inAttesa.includes(V.io)) az = `<div class="az">${pen('passo', alleato ? 'Pronto' : 'Lascia fare')}${V.puoPossedere ? via('possiedi', `Entra nella creatura <small>+${R.forzaSpettro(io())}</small>`) : ''}${punta || (V.puoPossedere || !V.giocabili.length ? '' : '<p>o gioca una carta</p>')}</div>`;
    else if (fin) az = `<p class="sc-attesa">${attesa.length ? 'Può ancora intervenire: ' + attesa.map((x) => esc(corto(x))).join(', ') : 'Si tira.'}</p>`;
    const chi = esc(eroe ? 'Tu' : corto(sc.eroe)) + (sc.alleato && !sc.traditore ? ' e ' + esc(alleato ? 'tu' : corto(sc.alleato)) : '');
    return `<div class="sc sc-${sc.creature.length}"><div class="sc-cr">${sc.creature.map((c0, i) => { const k = K.carta(c0.uid), c = { ...c0, bonus: c0.bonus + (sc.forze.regole[i] || 0) }; return `<figure>${F.arte(k)}<figcaption><b>${esc(k.nome)}</b>${c.bonus ? `<em class="${c.bonus > 0 ? 'giu' : 'su'}">${c.bonus > 0 ? '+' : ''}${c.bonus}</em>` : ''}${sc.creature.length === 1 && (k.ruolo === 'mostro' || k.genere) ? `<span class="sc-reg">${esc(k.testo)}</span>` : ''}<span>Se ti prende: ${esc(K.testoFerita(k.ferita))}</span></figcaption></figure>`; }).join('')}</div>
      <div class="sc-t"><div class="sc-f"><div><p>${chi}</p><b>${fe}</b></div><i>contro</i><div><p>${sc.traditore ? 'Creature e ' + esc(corto(sc.traditore)) : sc.creature.length > 1 ? 'Creature' : esc(K.carta(sc.creature[0].uid).nome)}</p><b class="giu">${fc}</b></div></div>
      <p class="sc-p"><b class="${pv >= 50 ? 'su' : pv < 30 ? 'giu' : ''}">${pv}%</b> di vincere. Se va male, fuga al ${pf}%.</p>${az}${bot.length ? `<p class="sc-nota sc-punt">${bot.map(([id, x]) => `${esc(id === V.io ? 'Tu' : corto(id))} ${x.su === 'eroe' ? 'per ' + esc(sc.eroe === V.io ? 'te' : corto(sc.eroe)) : 'contro'}`).join(', ')}</p>` : ''}</div>
      ${fin ? '<div class="miccia"><i id="timer"></i></div>' : ''}</div>`;
  }
  const cronaca = (n) => { const L = APP.V.log.filter((l) => l.tono !== 'turno').slice(-n); return L.length ? `<ul class="cronaca">${L.map((l) => `<li>${riga(l)}</li>`).join('')}</ul>` : ''; };
  const mazzo = (a) => `<${a ? 'button type="button" data-a="varca" aria-label="Varca la Soglia"' : 'div'} class="mazzo">${F.DORSO}${F.DORSO}${F.DORSO}</${a ? 'button' : 'div'}>`;
  function vPrep() {
    const V = APP.V, me = io(), v = K.VOCAZIONI[me.vocazione], mg = meglio(), pronto = V.prep.pronti.includes(V.io);
    const deb = me.debito && K.DEBITI.find((x) => x.id === me.debito.id);
    const manca = V.giocatori.filter((g) => !V.prep.pronti.includes(g.id) && g.id !== V.io), og = me.mano.filter((u) => K.carta(u)?.tipo === 'equip').length;
    return `<div class="tu"><div class="tu-t"><h2>${esc(v.nome)}</h2><p>${esc(v.testo)} ${pronto ? '' : og ? `Hai ${quanti(og, 'oggetto', 'oggetti')} da indossare; il resto è per gli altri.` : 'Quello che hai in mano è per gli altri.'}</p>
      ${deb ? `<p class="sc-nota">Debito segreto con Caldrith Venn: ${esc(deb.testo)}</p>` : ''}<div class="az">${pronto ? `<p>${manca.length ? 'Si aspetta ' + manca.map((g) => esc(corto(g.id))).join(', ') + '.' : 'Si parte.'}</p>` : (mg.guadagno > 0 ? pen('meglio', `Indossa il meglio, +${mg.guadagno}`) + via('pronto', 'Sono pronto') : pen('pronto', 'Sono pronto'))}</div></div><img class="tu-volto" src="${esc(volto(me))}" alt=""><div class="miccia"><i id="timer"></i></div></div>`;
  }
  const nomeOg = (u) => esc(K.carta(u).nome) + (K.carta(u).bonus ? ` <small>+${K.carta(u).bonus}</small>` : '');
  /* un'offerta per me copre la scena: rispondere viene prima del resto */
  function vOfferta() {
    const V = APP.V, x = V.scambio, me = io(), c = K.carta(x.uid);
    return `<div class="tu"><div class="tu-t"><h2>${esc(corto(x.da))} ti offre uno scambio</h2><p>Ti dà ${nomeOg(x.uid)}${x.vuole ? ` e vuole ${nomeOg(x.vuole)}` : x.lumite ? ` per ${F.LUMITE}${x.lumite}. Ne hai ${me.lumite}` : ', in regalo'}.${/^\+\d+ in scontro\.$/.test(c.testo) ? '' : ' ' + esc(c.testo || '')}</p><div class="az">${pen('scambio_si', 'Accetta')}${via('scambio_no', 'Rifiuta')}</div></div><figure class="tu-carta">${F.arte(c)}<figcaption>${esc(c.nome)}</figcaption></figure></div>`;
  }
  const vFermo = () => '<div class="tu"><div class="tu-t"><h2>Ti eri assentato</h2><p>Il Baratro sta giocando al posto tuo, così gli altri non aspettano.</p><div class="az">' + pen('eccomi', 'Torno io') + '</div></div></div>';
  function vTurno() {
    const V = APP.V, me = io(), t = V.turno;
    if (t.chi !== V.io) {
      if (V.agguato) {
        const io_ = V.agguato.inAttesa.includes(V.io), altri = V.agguato.inAttesa.filter((x) => x !== V.io), g = gioc(t.chi);
        return `<div class="tu tu-agg"><div class="tu-t"><h2>${io_ ? `${esc(corto(t.chi))} sta per muovere` : esc(corto(t.chi))}</h2>${io_ ? `<p>Vuoi metterci le mani prima? Tocca una carta illuminata: un aiuto, una trappola o una maledizione.</p><div class="az">${pen('passo', 'Lascia fare')}</div>` : `<p>${altri.length ? `${altri.map((x) => esc(corto(x))).join(' e ')} ${altri.length > 1 ? 'possono' : 'può'} ancora intervenire.` : 'Sta per varcare la Soglia.'}</p>${cronaca(2)}`}${prossimoSc(g)}</div><img class="tu-volto" src="${esc(volto(g))}" alt=""><div class="miccia"><i id="timer"></i></div></div>`;
      }
      const offro = V.scambio && V.scambio.da === V.io ? `<div class="az"><p>${esc(corto(V.scambio.a))} valuta il tuo scambio…</p>${via('scambio_no', 'Ritira')}</div>` : '';
      const r = V.rivelata && V.rivelata.chi === t.chi && t.fase !== 'soglia' && K.carta(V.rivelata.uid), g = gioc(t.chi);
      return `<div class="tu tu-altri"><div class="tu-t"><h2>${esc(corto(t.chi))}</h2><p>${t.fase === 'soglia' ? 'Sta per varcare la Soglia.' : t.fase === 'scelta' ? 'Decide se sfidare o frugare.' : 'Sta chiudendo il turno.'}</p>${offro || cronaca(3)}</div>${r ? `<figure class="tu-carta">${F.arte(r)}<figcaption>${esc(r.nome)}</figcaption></figure>` : `<img class="tu-volto" src="${esc(volto(g))}" alt="">`}</div>`;
    }
    if (me.perduto) return '<div class="tu"><div class="tu-t"><h2>Sei Perduto</h2><p>Il tuo turno passa da solo. Per un giro giochi per il Baratro.</p></div></div>';
    if (V.agguato) return `<div class="tu tu-agg"><div class="tu-t"><h2>${esc(K.STRATI[me.strato - 1])}</h2><p>Prima che tu muova, ${V.agguato.inAttesa.map((x) => esc(corto(x))).join(' e ')} ${V.agguato.inAttesa.length > 1 ? 'possono' : 'può'} aiutarti o maledirti. Intanto vestiti.</p>${prossimoSc(me, true)}<div class="az">${pen('varca', 'Varca la Soglia', null, true)}</div></div>${mazzo(false)}<div class="miccia"><i id="timer"></i></div></div>`;
    if (t.fase === 'soglia') return `<div class="tu"><div class="tu-t"><h2>${esc(K.STRATI[me.strato - 1])}</h2><p>Dietro la Soglia può esserci una creatura, un Sussurro o un colpo di fortuna. Prima puoi indossare quello che hai in mano.</p>${prossimoSc(me, true)}<div class="az">${pen('varca', 'Varca la Soglia')}</div></div>${mazzo(true)}</div>`;
    const venn = via('foglio', 'Caldrith Venn', 'venn');
    if (t.fase === 'scelta') {
      const cr = V.giocabili.filter((x) => x.azione === 'sfida').map((x) => ({ uid: x.uid, c: K.carta(x.uid) })).map((x) => ({ ...x, p: probVittoria(R.forzaDaSolo(V, me, x.uid), R.forzaCarta(V, me, x.uid)) })).sort((a, b) => b.p - a.p || b.c.strati - a.c.strati).slice(0, 2);
      const G = guard(), pg = probVittoria(daSolo(me) + R.daLegge(V, me) + R.sigilloDi(V) * (me.sigilli || 0), guard().forza + R.extraGuardiano(V) + (R.leggeDi(V).forzaCreature || 0)), fondoOk = me.strato >= 11 || (R.fondoSale(V) && pg > 0);
      // appena scoperta e troppo forte: è in mano, ma si può sfidare lo stesso e cercare aiuto
      const ru = V.rivelata && V.rivelata.chi === V.io && V.rivelata.uid, grossa = ru && V.giocabili.some((x) => x.uid === ru && x.azione === 'sfida') && R.forzaCarta(V, me, ru) - R.forzaDaSolo(V, me, ru) >= 6 && K.carta(ru);
      if (grossa && !fondoOk) return `<div class="tu"><div class="tu-t"><h2>Troppo forte per te</h2><p>${esc(grossa.nome)} ha forza ${R.forzaCarta(V, me, ru)}, tu ${R.forzaDaSolo(V, me, ru)}. Tienila per un rivale, o sfidala e cerca aiuto: vale ${quanti(grossa.strati, 'strato', 'strati')} e ${quanti(grossa.premio, 'Reliquiario', 'Reliquiari')}.</p>
        <div class="az">${pen('sfida', 'Sfidala e cerca aiuto', ru)}${via('fruga', 'Lasciala e fruga')}${cr.filter((x) => x.uid !== ru && x.p >= 30).slice(0, 1).map((x) => via('sfida', `Sfida ${esc(x.c.nome)} <small>${x.p}%</small>`, x.uid)).join('')}</div></div><figure class="tu-carta">${F.arte(grossa)}<figcaption>${esc(grossa.nome)}</figcaption></figure></div>`;
      return `<div class="tu"><div class="tu-t"><h2>Nessuno ti sbarra la strada</h2><p>${fondoOk ? `${esc(G.nome)} ha forza ${G.forza + R.extraGuardiano(V)}. Tu arrivi con ${daSolo(me) + R.sigilloDi(V) * (me.sigilli || 0)}, da solo.` : cr.length ? 'Puoi cercare guai con una creatura che hai in mano, o frugare e pescare una Soglia coperta.' : 'Fruga nell\'ombra: peschi una Soglia coperta.'}</p>
        <div class="az">${fondoOk ? (pg >= 40 ? pen('guardiano', `Sfida ${esc(G.nome)}, ${pg}%`) + via('fruga', 'Fruga nell\'ombra') : pen('fruga', 'Fruga nell\'ombra') + via('guardiano', `Sfida ${esc(G.nome)} <small>${pg}%</small>`)) : pen('fruga', 'Fruga nell\'ombra')}${cr.map((x) => via('sfida', `Sfida ${esc(x.c.nome)} <small>${x.p}%</small>`, x.uid)).join('')}${venn}</div></div>${mazzo(false)}</div>`;
    }
    const troppe = me.mano.length - K.MANO_MAX, pr = t.preda && K.carta(t.preda), leg = pr ? via('incatena', `Incatena ${esc(pr.nome)} <small>+${K.bonusBestia(t.preda)}${me.bestia ? ', lascia ' + esc(K.carta(me.bestia).nome) : ''}</small>`) : '';
    return `<div class="tu"><div class="tu-t"><h2>${troppe > 0 ? `${quanti(troppe, 'carta', 'carte')} di troppo` : 'Il buio aspetta'}</h2>${troppe > 0 ? `<p>Ne tieni ${K.MANO_MAX}. Tocca quelle da lasciare a Caldrith Venn, che le paga in lumite, oppure indossa o vendi.</p><div class="az">${pen('pegno', APP.pegno.size ? `Lascia ${quanti(APP.pegno.size, 'carta', 'carte')}` : 'Lascia le carte', null, APP.pegno.size < troppe)}${via('pegno_auto', 'Scegli le meno preziose')}${leg || venn}</div>` : `${cronaca(2)}<div class="az">${pen('fine', 'Fine turno')}${leg}${venn}</div>${pr ? '<p class="sc-nota">Al guinzaglio combatte per te, finché il tuo dado non fa 1: allora ti si rivolta contro.</p>' : ''}`}</div></div>`;
  }

  /* ---------- la mano ---------- */
  const SLOT = { mano: 'Una mano', due_mani: 'Due mani', corpo: 'Corpo', testa: 'Testa', amuleto: 'Amuleto', piedi: 'Piedi' };
  function tipoDi(c) {
    return c.tipo === 'creatura' ? (c.guardiano ? 'Guardiano' : (c.ruolo === 'capo' ? 'Signore di strato' : 'Creatura') + (c.genere ? ', ' + { bestia: 'bestia', morto: 'morto', ferro: 'ferro', nebbia: 'nebbia', radice: 'radice' }[c.genere] : '')) : c.tipo === 'equip' ? SLOT[c.slot] : ({ vocazione: 'Vocazione', evento: 'Evento, per tutto il tavolo', sussurro: 'Sussurro', potenziamento: 'Potenziamento', richiamo: 'Richiamo', voltafaccia: 'Tradimento', monouso: 'Si usa una volta', lumite: 'Lumite', scendi: 'Scorciatoia', cappio: 'Inganno', lusinga: 'Inganno', furto: 'Furto' })[c.tipo] || '';
  }
  const cifra = (c) => (c.tipo === 'creatura' ? c.forza : c.bonus ? (c.bonus > 0 ? '+' : '') + c.bonus : c.cura ? '+' + c.cura : c.lumite || '');
  // Oggetti da indossare che migliorano la forza (scelta golosa su una copia)
  function meglio() {
    const V = APP.V, me = io(); if (!me || V.fase !== 'gioco' || (V.scontro && (V.scontro.eroe === V.io || V.scontro.alleato === V.io))) return [];
    const g = JSON.parse(JSON.stringify(me)), scelte = [];
    const cand = g.mano.filter((u) => K.carta(u)?.tipo === 'equip').sort((a, b) => K.carta(b).bonus - K.carta(a).bonus);
    for (const u of cand) {
      const r = R.puoEquipaggiare(g, u); if (typeof r === 'string') continue;
      const perso = r.daTogliere.reduce((t, x) => t + K.carta(x).bonus, 0);
      if (K.carta(u).bonus <= perso) continue;
      for (const x of r.daTogliere) { g.equip.splice(g.equip.indexOf(x), 1); g.mano.push(x); }
      g.mano.splice(g.mano.indexOf(u), 1); g.equip.push(u); scelte.push(u);
    }
    const out = scelte.filter((u) => g.equip.includes(u)), som = (arr) => arr.reduce((t, x) => t + K.carta(x).bonus, 0);
    out.guadagno = som(g.equip) - som(me.equip); return out;
  }
  const scarto = () => { const V = APP.V, me = io(); return !V.scontro && !V.prep && V.turno.chi === V.io && V.turno.fase === 'pegno' && !me.perduto && me.mano.length > K.MANO_MAX; };
  function vMano() {
    const V = APP.V, me = io(), puo = new Set(V.giocabili.map((x) => x.uid).concat(!V.scontro && (V.prep || V.turno.chi === V.io) ? me.mano.filter((u) => K.carta(u)?.tipo === 'equip') : [])), indosso = APP.scheda === 'indosso', lascia = scarto();
    const mg = V.scontro || (V.prep && !V.prep.pronti.includes(V.io)) ? [] : meglio();
    const ord = indosso ? me.equip.concat(me.bestia || []) : me.mano.slice().sort((a, b) => puo.has(b) - puo.has(a));
    const carta = (u) => {
      const c = K.carta(u), sel = APP.pegno.has(u);
      return `<button type="button" class="carta t-${c.tipo}${!indosso && (puo.has(u) || lascia) ? ' puo' : ''}${sel ? ' via-a-venn' : ''}" data-a="carta" data-v="${esc(u)}"${lascia && !indosso ? ` aria-pressed="${sel}"` : ''}>${F.arte(c)}<span class="ca-n">${esc(c.nome)}</span>${cifra(c) !== '' ? `<b>${u === me.bestia ? '+' + K.bonusBestia(u) : cifra(c)}</b>` : ''}</button>`;
    };
    const tab = (v, n, q) => `<button type="button" role="tab" data-a="scheda" data-v="${v}" aria-selected="${APP.scheda === v}">${n} <small>${q}</small></button>`;
    const deb = me.debito && K.DEBITI.find((x) => x.id === me.debito.id);
    return `<div class="ma-testa"><div role="tablist">${tab('mano', 'Mano', me.mano.length)}${tab('indosso', 'Addosso', me.equip.length + (me.bestia ? 1 : 0))}${deb ? `<button type="button" class="ma-deb" data-a="foglio" data-v="legge">Debito <small>${me.debito.fatti}/${deb.n}</small></button>` : ''}</div>${mg.guadagno > 0 ? via('meglio', `Indossa il meglio <small>+${mg.guadagno}</small>`) : ''}</div>
      <div class="mano" style="--n:${ord.length}">${ord.length ? ord.map(carta).join('') : `<p>${indosso ? 'Non indossi niente.' : 'Nessuna carta in mano.'}</p>`}</div>`;
  }
  const puoOffrire = (uid) => { const V = APP.V; return !V.scontro && !V.prep && !V.scambio && !io().perduto && ['equip', 'monouso'].includes(K.carta(uid)?.tipo) && candidati().length > 0; };
  function azioniCarta(uid) {
    const V = APP.V, me = io(), g = V.giocabili.filter((x) => x.uid === uid), c = K.carta(uid), sc = V.scontro;
    const out = [], altri = V.giocatori.filter((x) => x.id !== V.io);
    const fuori = !sc && !V.prep && V.turno?.chi === V.io && V.turno.fase !== 'soglia' && !me.perduto;
    if (uid === me.bestia) return out;
    if (me.equip.includes(uid)) {
      if (!sc || (sc.eroe !== V.io && sc.alleato !== V.io)) out.push(via('togli', 'Toglila', uid));
      if (fuori) out.push(via('vendi', `Vendi ${F.LUMITE}${c.valore}`, uid));
      if (puoOffrire(uid)) out.push(via('foglio', 'Offri a un rivale', 'scambio:' + uid));
      return out;
    }
    for (const x of g) {
      if (x.azione === 'usa') out.push(pen('usa', 'Usa', uid));
      else if (x.azione === 'sfida') out.push(pen('sfida', `Sfidala ora, ${probVittoria(R.forzaDaSolo(V, me, uid), R.forzaCarta(V, me, uid))}%`, uid));
      else if (x.azione === 'furto') for (const t of altri.filter((t) => t.nMano > 0)) out.push(via('furto', `Ruba a ${esc(corto(t.id))} <small>${t.nMano}</small>`, uid + '|' + t.id));
      else if (x.azione === 'sussurro') for (const t of altri.filter((t) => !V.agguato || t.id === V.turno.chi)) out.push(via('sussurro', 'Su ' + esc(corto(t.id)), uid + '|' + t.id));
      else if (x.azione === 'gioca' && V.agguato) {
        const chi = esc(corto(V.turno.chi)), b = Math.abs(c.bonus), piu = `+${b} a ${chi}`, meno = `−${b} a ${chi}`;
        if (c.tipo === 'potenziamento') out.push(c.bonus > 0 ? pen('gioca', 'Trappola: ' + meno, uid) : pen('gioca', 'Aiuto: ' + piu, uid));
        else out.push(pen('gioca_lato', 'Aiuto: ' + piu, uid + '|eroe'), via('gioca_lato', 'Trappola: ' + meno, uid + '|creature'));
      } else if (x.azione === 'gioca') {
        if (c.tipo === 'monouso' && c.costoSan) out.push(pen('gioca_lato', `+${c.bonus} a te, −${c.costoSan} Eco`, uid + '|eroe'));
        else if (c.tipo === 'monouso' && c.bonus) out.push(pen('gioca_lato', `+${c.bonus} a ${esc(sc.eroe === V.io ? 'te' : corto(sc.eroe))}`, uid + '|eroe'), via('gioca_lato', `+${c.bonus} alle creature`, uid + '|creature'));
        else if (c.tipo === 'potenziamento' && sc.creature.length > 1) sc.creature.forEach((cr, i) => out.push(via('gioca_i', 'Su ' + esc(K.carta(cr.uid).nome), uid + '|' + i)));
        else out.push(pen('gioca', 'Gioca', uid));
      }
    }
    // si può indossare in ogni momento, tranne mentre si combatte (regola «equipaggia»)
    if (c.tipo === 'equip' && (!sc || (sc.eroe !== V.io && sc.alleato !== V.io))) out.unshift(pen('equip', 'Indossa', uid));
    if (fuori && c.valore) out.push(via('vendi', `Vendi ${F.LUMITE}${c.valore}`, uid));
    if (puoOffrire(uid)) out.push(via('foglio', 'Offri a un rivale', 'scambio:' + uid));
    if (scarto()) out.push(via('pegno_sel', APP.pegno.has(uid) ? 'Tienila' : 'Lasciala a Venn', uid));
    return out;
  }

  /* ---------- fogli ---------- */
  function fCarta(uid) {
    const V = APP.V, c = K.carta(uid), az = azioniCarta(uid);
    const dati = c.tipo === 'creatura' ? [['Forza', c.forza], ['Orrore', c.orrore], ['Per fuggire', c.cd], ['Premio', quanti(c.premio, 'Reliquiario', 'Reliquiari')]] : [];
    const perche = az.length ? (V.agguato && V.turno.chi !== V.io && V.giocabili.some((x) => x.uid === uid) && c.tipo !== 'sussurro' ? 'Vale per il suo prossimo scontro, e lo vedono tutti.' : '') : uid === io().bestia ? `Al guinzaglio: +${K.bonusBestia(uid)} alla tua forza. Se in uno scontro il tuo dado fa 1, si rivolta.` : c.tipo === 'creatura' ? 'La sfidi nel tuo turno, dopo aver varcato la Soglia. Con un Richiamo dal buio la mandi addosso a un rivale.' : c.tipo === 'voltafaccia' ? 'Serve mentre stai aiutando qualcuno.' : V.scontro ? 'Ora non serve.' : 'Aspetta il momento giusto: uno scontro, o il tuo turno.';
    return `<div class="fo-carta"><div class="fo-fig t-${c.tipo}">${F.arte(c)}</div><div><p class="fo-tipo">${esc(tipoDi(c))}</p><h2>${esc(c.nome)}</h2><p>${esc(c.testo)}</p>${dati.length ? `<dl>${dati.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="fo-ferita">Se ti prende: ${esc(K.testoFerita(c.ferita))}.</p>` : ''}${perche ? `<p class="fo-nota">${perche}</p>` : ''}<div class="az">${az.join('')}</div></div></div>`;
  }
  const CARATTERI = { sciacallo: 'Bot sciacallo: ostacola chi è avanti e tradisce.', mercante: 'Bot mercante: aiuta chi paga.', cauto: 'Bot cauto: gioca per sé.' };
  function fRivale(id) {
    const V = APP.V, g = gioc(id), v = K.VOCAZIONI[g.vocazione];
    return `<div class="fo-carta"><div class="fo-fig fo-volto"><img src="${esc(volto(g))}" alt=""></div><div><p class="fo-tipo">Strato ${g.strato}, ${esc(K.STRATI[g.strato - 1])}</p><h2>${esc(corto(id))}</h2><p><b>${esc(v.nome)}.</b> ${esc(v.testo)}${g.carattere ? '<br>' + CARATTERI[g.carattere] : ''}</p>
      <dl><div><dt>Forza</dt><dd>${V.forze[id]}</dd></div><div><dt>Eco</dt><dd>${g.san}/${K.SAN_MAX}</dd></div><div><dt>Carte</dt><dd>${g.nMano}</dd></div><div><dt>Lumite</dt><dd>${g.lumite}</dd></div></dl>
      ${g.equip.length ? `<ul class="fo-eq">${g.equip.map((u) => { const c = K.carta(u); return `<li>${F.arte(c)}<span>${esc(c.nome)}</span><b>+${c.bonus}</b></li>`; }).join('')}</ul>` : '<p class="fo-nota">Non indossa niente.</p>'}
      ${g.bestia ? `<p class="fo-ferita">Al guinzaglio: <b>${esc(K.carta(g.bestia).nome)}</b>, +${K.bonusBestia(g.bestia)}.</p>` : ''}${id !== V.io && g.mano.length ? `<p class="fo-ferita"><b>Occhi nel buio, in mano ha:</b> ${g.mano.map((u) => esc(K.carta(u).nome)).join(', ')}.</p>` : ''}
      ${g.stigmi.map((s) => `<p class="fo-ferita"><b>${esc(K.STIGMI[s]?.nome)}.</b> ${esc(K.STIGMI[s]?.testo)}</p>`).join('')}</div></div>`;
  }
  function fAiuto() {
    const V = APP.V, sc = V.scontro, C = candidati(), scelto = C.find((g) => g.id === APP.aiuto.a) || C[0], n = APP.aiuto.premio;
    return `<h2>Chi scende con te?</h2><p>La sua forza si somma alla tua. Prometti una parte del bottino: può accettare, rifiutare, o tradirti.</p>
      <div class="fo-chi">${C.map((g) => `<button type="button" data-a="aiuto_a" data-v="${esc(g.id)}" aria-pressed="${g.id === scelto.id}"><img src="${esc(volto(g))}" alt=""><b>${esc(corto(g.id))}</b><i>vinci al ${probVittoria(sc.forze.eroe - (K.VOCAZIONI[io().vocazione]?.forzaSolo || 0) + V.forze[g.id] - (g.stigmi.includes('spergiuro') ? 2 : 0), sc.forze.creature)}%</i></button>`).join('')}</div>
      <div class="az"><div class="fo-conta"><button type="button" data-a="premio" data-v="-1" aria-label="Uno in meno"${n <= 0 ? ' disabled' : ''}>−</button><span><b>${n}</b> ${n === 1 ? 'Reliquiario' : 'Reliquiari'}</span><button type="button" data-a="premio" data-v="1" aria-label="Uno in più"${n >= 5 ? ' disabled' : ''}>+</button></div>${pen('aiuto', 'Offri il patto', scelto.id)}</div>`;
  }
  function fScambio(uid) {
    const C = candidati(), c = K.carta(uid), t = C.find((g) => g.id === APP.scambio.a) || C[0], V = APP.V;
    const prezzi = [100, 200, 300, 500].filter((n) => n <= t.lumite && n <= Math.max(200, (c.valore || 0) * 1.5));
    return `<h2>Offri ${esc(c.nome)}</h2><div class="fo-chi">${C.map((g) => `<button type="button" data-a="scambio_a" data-v="${esc(g.id)}" aria-pressed="${g.id === t.id}"><img src="${esc(volto(g))}" alt=""><b>${esc(corto(g.id))}</b><i>${F.LUMITE}${g.lumite}, forza ${V.forze[g.id]}</i></button>`).join('')}</div>
      <p>Che cosa vuoi in cambio da ${esc(corto(t.id))}?</p><div class="az">${t.equip.map((u) => via('offri', nomeOg(u), uid + '|' + t.id + '|' + u)).join('')}${prezzi.map((n) => via('offri', F.LUMITE + n, uid + '|' + t.id + '||' + n)).join('')}${via('offri', 'Niente, è un regalo', uid + '|' + t.id)}</div>`;
  }
  function fVenn() {
    const me = io(), t = APP.V.turno, costo = R.costoStrato(APP.V, me), tardi = me.strato >= K.VENN_FONDO, si = !t.stigmaPreso && me.stigmi.filter((s) => s !== 'spergiuro').length < K.STIGMI_MAX;
    return `<h2>Caldrith Venn</h2><p>«Tutto ha un prezzo. Il tuo lo conosco già.» Per vendergli qualcosa, tocca un oggetto in mano o addosso.</p>
      <div class="fo-venn"><div><h3>Una corda più lunga</h3><p>Scendi di uno strato. Uno per turno, e ogni volta il prezzo sale di ${K.RINCARO}.</p>${pen('compra', `Paga ${F.LUMITE}${costo}`, null, me.lumite < costo || tardi || t.comprato)}<p class="fo-nota">${tardi ? `Venn non scende oltre lo strato ${K.VENN_FONDO}: gli ultimi si conquistano.` : t.comprato ? 'Per questo turno basta.' : `Ne hai ${me.lumite}.`}</p></div>
      <div><h3>Uno Stigma</h3><p>Due Reliquiari subito. Il segno resta per sempre: un potere e un difetto.</p>${pen('stigma', 'Lascialo entrare', null, !si)}${si ? '' : `<p class="fo-nota">${t.stigmaPreso ? 'Uno per turno.' : 'Non hai più pelle libera.'}</p>`}</div></div>`;
  }
  function fLegge() {
    const V = APP.V, l = R.leggeDi(V), me = io(), q = me.debito && K.DEBITI.find((x) => x.id === me.debito.id), G = guard();
    return `<h2>${esc(l.nome)}</h2><p>${esc(l.testo)}</p><p class="fo-nota">Vale per tutti. Cambia a ogni crepa: quando qualcuno si perde o muore, quando cade un Signore, quando il Guardiano respinge qualcuno.</p>
      <div class="fo-venn"><div><h3>Crepe: ${Math.min(V.crepe, K.CREPE_MAX)} di ${K.CREPE_MAX}</h3><p>${R.fondoSale(V) ? 'Il fondo è salito' : 'Alla settima il fondo sale'}: ${esc(G.nome)} si sfida da qualunque strato. ${esc(G.regola)}</p></div>
      ${q ? `<div><h3>Il tuo debito segreto</h3><p><b>${esc(q.nome)}.</b> ${esc(q.testo)} Sei a ${me.debito.fatti} su ${q.n}.</p><p class="fo-nota">Nessun altro lo vede. Pagato, scendi di uno strato (due se sei ultimo) e peschi un Reliquiario.</p></div>` : ''}</div>`;
  }
  const fDiario = () => `<h2>Diario della corsa</h2><ul class="fo-log">${APP.V.log.slice().reverse().map((l) => `<li class="l-${esc(l.tono)}">${riga(l)}</li>`).join('')}</ul>`;
  function fTavolo() {
    return `<div class="fo-tav"><button type="button" class="fo-qr" data-a="copia" aria-label="Copia l'invito">${window.SQ_QR4 ? window.SQ_QR4.disegna(linkTavolo()) : ''}</button><div><p class="fo-tipo">Tavolo</p><h2 class="fo-cod">${esc(APP.codice)}</h2><p>${esc(APP.statoTxt || '')}${APP.tipo ? ', ' + esc(APP.tipo) : ''}</p>${APP.statoOk === false ? aiutoRete() : ''}<div class="az">${via('copia', 'Copia l\'invito')}${APP.mode === 'client' ? via('riprova', 'Riprova il collegamento') : ''}${via('esci', 'Lascia il tavolo')}</div>${APP.mode === 'host' ? '<p class="fo-nota">La partita vive su questo schermo: se esci si ferma per tutti. La riprendi dalla prima schermata.</p>' : ''}</div></div>`;
  }
  const REGOLE = [
    ['Come si comincia', 'Ognuno riceve a caso 4 Soglie, 4 Reliquiari e una Vocazione: di tuo scegli solo l\'aspetto, la forza la fanno le carte. Nel mazzo ci sono altre Vocazioni: giocane una per cambiare la tua. Prima del primo turno tutti guardano le carte e indossano gli oggetti; si parte quando ognuno è pronto. L\'ordine è a sorte.'],
    ['Lo scopo', 'Scendere per primi allo strato 12. Dallo strato 11 si sfida il Guardiano, e solo chi lo abbatte vince. Ogni creatura uccisa allo strato 11 spezza uno dei suoi sigilli. A ogni partita il Guardiano cambia: Yhuun (forza 18), Tsathoggua (più debole, ma chi perde precipita di 2 strati) o Nyarlathotep (cresce a ogni sfida fallita). In 5 o 6 si parte dallo strato 2.'],
    ['Il tuo turno', 'Varca la Soglia e scopri una carta. Una creatura si combatte subito; se è più forte di te di 6 o più va nella tua mano, e puoi tenerla per un rivale o sfidarla lo stesso cercando aiuto. Un Sussurro ti colpisce. Se non hai combattuto, sfida una creatura che hai in mano o fruga e prendi una Soglia coperta. A fine turno tieni 5 carte: le altre vanno a Caldrith Venn in cambio di lumite.'],
    ['Prima della mossa', 'Quando comincia il turno di qualcuno, gli altri hanno 8 secondi per giocargli una carta a testa: un aiuto o una trappola che varrà al suo prossimo scontro, oppure una maledizione. In tutto non si va oltre 10 in più o in meno. Se nessuno ha carte adatte non si aspetta.'],
    ['I mostri', 'Ognuno ha la sua regola, scritta sulla carta: c\'è chi si attraversa con le lame, chi copre le grida di aiuto, chi cresce con le tue carte. Ognuno ha anche un genere (bestia, morto, ferro, nebbia, radice), e certi oggetti valgono di più contro un genere.'],
    ['Gli eventi', 'Succedono a tutto il tavolo: subito, se escono dalla Soglia; quando vuoi nel tuo turno, se li hai in mano.'],
    ['Lo scontro', 'La tua forza è strato, oggetti e Stigmi, più un dado da 6. La creatura fa lo stesso, e i pareggi sono suoi. Se vinci scendi di uno strato (due per i Signori) e peschi Reliquiari. Se perdi tiri un d20 per fuggire: se non basta, ti prende.'],
    ['La miccia', 'Chi combatte ha un minuto per leggere, giocare carte e cercare aiuto. Quando dice Combatti, gli altri hanno 12 secondi per metterci le mani: rinforzare la creatura, sussurrare, tagliare corde. A ogni carta la parola torna a chi combatte. Chi non ha carte utili passa da solo.'],
    ['Patti e tradimenti', 'Chi combatte può promettere parte del bottino a un rivale perché lo aiuti. Chi ha Voltafaccia tradisce a metà scontro e passa con le creature: riceve lo Stigma Spergiuro, e lo vedono tutti.'],
    ['Leggi e crepe', 'C\'è sempre una Legge del Baratro che vale per tutti: è scritta in alto. Quando qualcuno si perde o muore, cade un Signore o il Guardiano respinge chi lo sfida, si apre una crepa e la Legge cambia. Alla settima crepa il fondo sale: il Guardiano si sfida da qualunque strato.'],
    ['Il debito segreto', 'Caldrith Venn ha dato a ognuno un debito che solo lui vede. Chi lo paga scende di uno strato, due se è ultimo, pesca un Reliquiario e ne riceve un altro. Se un rivale fa qualcosa di strano, forse sta pagando.'],
    ['Le scommesse', 'Quando combatte un altro puoi puntare 100 lumite su di lui o contro. Più è improbabile, più torna. Nessuno ti vieta di aiutare la tua scommessa con una carta.'],
    ['La bestia al guinzaglio', 'Vinto uno scontro puoi incatenare la creatura, una sola alla volta: aggiunge forza. Se in uno scontro il tuo dado fa 1, spezza la catena e si rivolta contro di te.'],
    ['Scambi', 'Fuori dagli scontri puoi offrire un oggetto a un rivale: contro uno che indossa, contro lumite o in regalo. Tocca la carta e scegli a chi.'],
    ['Chi si assenta', 'Se chi deve giocare perde il collegamento, o sta fermo due minuti nel suo turno, il Baratro gioca per lui finché non torna. Le sue carte restano sue.'],
    ['Inganni', 'Cappio reciso taglia fuori l\'alleato. Lusinga ti fa prendere il posto di chi ha ricevuto un patto. Mano lesta ruba una carta a caso. Sangue per sangue dà +5 e costa 3 Eco.'],
    ['Eco', 'Ogni creatura toglie Eco, e anche fuggire costa. A 0 sei Perduto: salti il turno e fino ad allora puoi entrare nelle creature che gli altri combattono, e strappi carte a chi vince. Poi torni con 10 Eco e uno Stigma.'],
    ['Caldrith Venn', 'Nel tuo turno compra gli oggetti a lumite. Con 1000 lumite scendi di uno strato: uno solo per turno, ogni volta il prezzo sale di 500, e oltre lo strato 9 non vende più. Una sola Scorciatoia per turno.'],
    ['I bot', 'Lo Sciacallo ostacola chi è avanti e accetta patti per tradirli. Il Mercante aiuta chi paga. Il Cauto gioca per sé.']
  ];
  const fRegole = () => `<h2>Come si gioca</h2><div class="fo-reg">${REGOLE.map(([t, x]) => `<section><h3>${t}</h3><p>${x}</p></section>`).join('')}</div>`;

  function apriFoglio(v) { const [t, ...r] = v.split(':'); APP.foglio = { t, id: r.join(':') }; suona('tocca', .4); render(); $('#foglio .fo-x')?.focus({ preventScroll: true }); if (t === 'stirpe') $('#foglio [aria-pressed=true]')?.scrollIntoView({ block: 'center' }); }
  function chiudiFoglio() { APP.foglio = null; render(); }
  function foglio() {
    const V = APP.V, f = APP.foglio, el = $('#foglio'), gioco = V && V.fase === 'gioco' && io();
    let h = '';
    if (f) {
      const mieCarte = gioco ? io().mano.concat(io().equip, io().bestia || []) : [];
      if (f.t === 'regole') h = fRegole();
      else if (f.t === 'stirpe' && APP.mode === 'home') h = fStirpe();
      else if (f.t === 'legge' && gioco && V.legge) h = fLegge();
      else if (f.t === 'diario' && V) h = fDiario();
      else if (f.t === 'tavolo' && V) h = fTavolo();
      else if (f.t === 'carta' && mieCarte.includes(f.id)) h = fCarta(f.id);
      else if (f.t === 'rivale' && gioco && gioc(f.id)) h = fRivale(f.id);
      else if (f.t === 'scambio' && gioco && mieCarte.includes(f.id) && puoOffrire(f.id)) h = fScambio(f.id);
      else if (f.t === 'aiuto' && gioco && puoChiedere()) h = fAiuto();
      else if (f.t === 'venn' && gioco && !V.scontro && V.turno.chi === V.io && V.turno.fase !== 'soglia') h = fVenn();
      else APP.foglio = null; // la carta è stata giocata, la finestra si è chiusa
    }
    const giu = el.querySelector('.fo-in')?.scrollTop || 0, stesso = el._t === (h && f.t);
    if (metti(el, h && `<div class="fo-velo" data-a="chiudi"></div><div class="fo-in f-${f.t}" role="dialog" aria-modal="true"><button type="button" class="fo-x" data-a="chiudi" aria-label="Chiudi">×</button>${h}</div>`) && stesso && h) { const n = el.querySelector('.fo-in'); n.style.animation = 'none'; n.scrollTop = giu; }
    el._t = h && f.t; el.classList.toggle('on', !!h);
  }

  function aiutoRete() {
    const e = NET.ultimoErrore;
    const t = e === 'tavolo' ? 'Controlla il codice. Chi ha aperto il tavolo deve tenere la pagina aperta e lo schermo acceso.'
      : e === 'reti' ? 'Il tavolo c\'è, ma le due reti non lasciano passare il collegamento' + (NET.haRelay ? ' nemmeno tramite il relay' : '') + '. Mettete i telefoni sulla stessa rete Wi-Fi, oppure fate aprire il tavolo a chi è in Wi-Fi e riprovate.'
        : e === 'rete' ? 'Questo telefono non riesce a raggiungere internet. Controlla Wi-Fi o dati e riprova.'
          : 'Chi ha aperto il tavolo deve avere la pagina aperta e lo schermo acceso.';
    return `<p class="pr-nota">${t}</p>`;
  }

  /* ---------- disegno ---------- */
  function render() {
    const V = APP.V, app = $('#app');
    if (V && V.fase === 'gioco' && io()) {
      if (!$('.gi')) { app._h = null; app.innerHTML = SCHELETRO; }
      const sc = V.scontro, qui = gioc(sc ? sc.eroe : V.turno.chi) || io(), f = $('#z-fondo'), src = fondo(sc && sc.creature.some((c) => K.carta(c.uid).guardiano) ? 12 : qui.strato);
      if (f.getAttribute('src') !== src) { f.setAttribute('src', src); if (f.animate) f.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: 'ease-out' }); }
      metti($('#z-testa'), vTesta()); metti($('#z-riv'), vRivali()); pozzo();
      const caduto = APP.mode === 'client' && APP.statoOk === false;
      const z = $('#z-scena'), h = caduto ? `<div class="tu"><div class="tu-t"><h2>Collegamento perso</h2><p>${esc(APP.statoTxt || '')}</p>${aiutoRete()}<div class="az">${pen('riprova', 'Riprova ora')}</div></div></div>` : io().assente === 'fermo' ? vFermo() : V.prep ? vPrep() : sc ? vScontro() : V.scambio && V.scambio.a === V.io ? vOfferta() : vTurno();
      // la scena entra con un movimento solo quando cambia davvero, non a ogni ritocco dei numeri
      const k = caduto ? 'rete' : V.prep ? 'prep' : V.scambio && V.scambio.a === V.io && !sc ? 'scambio' : sc ? 'sc' + sc.n : 't' + V.turno.n + V.turno.fase + (V.agguato && V.agguato.inAttesa.includes(V.io) ? 'a' : ''), nuova = z.dataset.k !== k;
      z.dataset.k = k; metti(z, h); z.classList.toggle('entra', nuova); if (nuova) { z.style.animation = 'none'; void z.offsetHeight; z.style.animation = ''; }
      const m = $('.mano'), sx = m ? m.scrollLeft : 0, avevo = z._mano || new Set();
      if (metti($('#z-mano'), vMano())) {
        const n = $('.mano'); n.scrollLeft = sx;
        n.querySelectorAll('.carta').forEach((c) => { if (!avevo.has(c.dataset.v)) c.classList.add('nuova'); });
      }
      z._mano = new Set(io().mano.concat(io().equip));
    } else {
      const tieni = {}; ['nome', 'jc'].forEach((k) => { const e = document.getElementById(k); if (e) tieni[k] = e.value; });
      const col = $('.pr-col')?.scrollTop || 0;
      const h = APP.mode === 'home' ? vHome() : !V ? vAttesa() : V.fase === 'lobby' ? vLobby() : V.fase === 'fine' ? vFine()
        : `<div class="pr pr-lobby"><div class="pr-scena"><img class="pr-fondo" src="art/lobby/scena.webp" alt=""></div><div class="pr-col"><h1>Sono già scesi</h1><p class="pr-tag">Questa corsa è iniziata senza di te.</p><div class="pr-az">${pen('esci', 'Torna all\'inizio')}</div></div></div>`;
      if (metti(app, h)) { const c = $('.pr-col'); if (c) c.scrollTop = col; }
      for (const k in tieni) { const e = document.getElementById(k); if (e && tieni[k]) e.value = tieni[k]; }
    }
    foglio(); aggiornaTimer();
  }
  function aggiornaTimer() {
    const V = APP.V, b = document.getElementById('timer');
    const t = V && (V.finestra || V.agguato || V.prep); if (!t || !b) return;
    const resta = Math.max(0, t.restaMs - (Date.now() - (V.ricevutaIl || Date.now())));
    b.style.setProperty('--q', Math.min(1, resta / (V.finestra ? t.tot || K.FINESTRA_MS : V.agguato ? t.tot : K.PREP_MS)).toFixed(3));
  }
  setInterval(aggiornaTimer, 200);
  // Tipo di collegamento (diretto o via relay), per capire come stanno andando le reti
  setInterval(async () => {
    if (NET.LOCALE || APP.mode === 'home' || !NET.tipo) return;
    try { const t = await NET.tipo(); const arr = [].concat(t || []); const txt = !arr.length ? '' : arr.includes('relay') ? (APP.mode === 'host' ? arr.filter((x) => x === 'relay').length + ' via relay' : 'via relay') : 'diretto';
      if (txt !== APP.tipo) { APP.tipo = txt; window.SQ_VSUI.tipo = txt; } } catch (e) {}
  }, 4000);

  /* ---------- eventi ---------- */
  const poi = (a) => { APP.foglio = null; manda(a); render(); };
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
    const a = el.dataset.a, v = el.dataset.v;
    switch (a) {
      case 'aspetto': {
        const [st, ge, ab] = aspetto().split('-'), gira = (l, x) => l[(l.indexOf(x) + 1) % l.length];
        LS.set('aspetto', v === 'caso' ? aCaso() : v.startsWith('stirpe:') ? `${v.slice(7)}-${ge}-${ab}` : v === 'corpo' ? `${st}-${ge === 'donna' ? 'uomo' : 'donna'}-${ab}` : `${st}-${ge}-${gira(Object.keys(K.ABITI), ab)}`);
      }
        APP.foglio = null; LS.set('nome', ($('#nome')?.value || '').trim()); suona('tocca', .4); return render();
      case 'apri': return apri(codice());
      case 'riprendi': return apri(LS.get('host') || codice(), LS.get('tavolo'));
      case 'entra': { const c = (document.getElementById('jc')?.value || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length !== 4) return toast('Il codice ha 4 caratteri'); return entra(c); }
      case 'esci': return esci();
      case 'riprova': stato('Riprovo…', null); try { NET.riprova(); } catch (x) {} return;
      case 'copia': { const p = navigator.clipboard && navigator.clipboard.writeText(linkTavolo()); if (p) p.then(() => toast('Invito copiato'), () => toast('Codice: ' + APP.codice)); else toast('Codice: ' + APP.codice); return; }
      case 'suono': if (!SFX) return; SFX.on = !SFX.on; if (!SFX.on) APP.amb = null; return render();
      case 'bot': { const r = APP.sess.aggiungiBot(); if (r) toast(r); return; }
      case 'togli_bot': return APP.sess.togliBot(v);
      case 'inizia': return manda({ type: 'inizia' });
      case 'scommetti': return manda({ type: 'scommetti', su: v });
      case 'possiedi': return manda({ type: 'possiedi' });
      case 'incatena': return manda({ type: 'incatena' });
      case 'pronto': return manda({ type: 'pronto' });
      case 'eccomi': return manda({ type: 'eccomi' });
      case 'rivincita': return manda({ type: 'rivincita' });
      case 'scambio_a': APP.scambio.a = v; return render();
      case 'offri': { const [u, t, w, l] = v.split('|'); return poi({ type: 'offri', uid: u, a: t, vuole: w || null, lumite: +l || 0 }); }
      case 'scambio_si': return manda({ type: 'rispondi_scambio', si: true });
      case 'scambio_no': return manda({ type: 'rispondi_scambio', si: false });
      case 'foglio': return apriFoglio(v);
      case 'chiudi': return chiudiFoglio();
      case 'scheda': APP.scheda = v; return render();
      case 'carta': if (scarto() && APP.scheda === 'mano') { if (APP.pegno.has(v)) { APP.pegno.delete(v); return render(); } } return apriFoglio('carta:' + v);
      case 'pegno_auto': { const me = io(), troppe = me.mano.length - K.MANO_MAX; APP.pegno = new Set(me.mano.slice().sort((x, y) => K.pregio(x) - K.pregio(y)).slice(0, troppe)); return render(); }
      case 'varca': return manda({ type: 'varca' });
      case 'fruga': return manda({ type: 'fruga' });
      case 'guardiano': return manda({ type: 'guardiano' });
      case 'fine': APP.pegno.clear(); return manda({ type: 'fine' });
      case 'pegno': { const u = [...APP.pegno]; APP.pegno.clear(); return manda({ type: 'pegno', uids: u }); }
      case 'pegno_sel': if (APP.pegno.has(v)) APP.pegno.delete(v); else APP.pegno.add(v); return chiudiFoglio();
      case 'compra': return poi({ type: 'compra_strato' });
      case 'stigma': return poi({ type: 'abbraccia_stigma' });
      case 'meglio': for (const u of meglio()) manda({ type: 'equipaggia', uid: u }); return;
      case 'equip': return poi({ type: 'equipaggia', uid: v });
      case 'togli': return poi({ type: 'togli', uid: v });
      case 'vendi': return poi({ type: 'vendi', uid: v });
      case 'usa': return poi({ type: 'usa', uid: v });
      case 'sfida': return poi({ type: 'sfida', uid: v });
      case 'sussurro': { const [u, t] = v.split('|'); return poi({ type: 'sussurro', uid: u, a: t }); }
      case 'furto': { const [u, t] = v.split('|'); return poi({ type: 'furto', uid: u, a: t }); }
      case 'gioca': return poi({ type: 'gioca', uid: v });
      case 'gioca_lato': { const [u, l] = v.split('|'); return poi({ type: 'gioca', uid: u, lato: l }); }
      case 'gioca_i': { const [u, i] = v.split('|'); return poi({ type: 'gioca', uid: u, i: +i }); }
      case 'passo': return manda({ type: 'passo' });
      case 'patto_si': return manda({ type: 'rispondi_patto', si: true });
      case 'patto_no': return manda({ type: 'rispondi_patto', si: false });
      case 'aiuto_a': APP.aiuto.a = v; return render();
      case 'premio': APP.aiuto.premio = Math.max(0, Math.min(5, APP.aiuto.premio + +v)); return render();
      case 'aiuto': return poi({ type: 'chiedi_aiuto', a: v, premio: APP.aiuto.premio });
    }
  });
  document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (ora) prossimo(); else if (APP.foglio) chiudiFoglio(); });
  document.addEventListener('pointerdown', () => { try { SFX && SFX.sblocca(); } catch (e) {} }, { once: true, capture: true });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') render(); });

  /* ---------- avvio ---------- */
  if (NET.LOCALE) stato('Prova locale', true);
  const t0 = (Q.get('t') || '').toUpperCase();
  /* gioco installato (js/app.js): prima la versione nuova, poi il tavolo */
  const siediti = () => { if (LS.get('join') && (!t0 || t0 === LS.get('join')) && LS.get('nome')) entra(LS.get('join')); else render(); };
  const AP = window.SQ_APP;
  if (AP) { AP.contesto = () => ({ casa: false, scrive: APP.mode !== 'home' }); /* qui una partita ospitata non riparte da sola: mai ricaricare durante la sfida */ AP.prima = () => NET.chiudi(); }
  if (AP && AP.pronto) { render(); AP.pronto.then(() => { if (!APP.mode || APP.mode === 'home') siediti(); }); } else siediti();
  window.SQ_VSUI = { APP, render, manda };
})();
