/* Il Baratro — Versus «La Corsa al Fondo»: interfaccia del telefono.
   Disegna solo la vista ricevuta (il proprio stato privato e quello pubblico degli altri) e manda azioni.
   Su chi apre il tavolo, la sessione tiene lo stato vero; sugli altri telefoni arriva tutto dalla rete. */
(function () {
  'use strict';
  const K = window.SQ_VSCARTE, R = window.SQ_VS, SESS = window.SQ_VSSESS, NET = window.SQ_NET, IMG = window.SQ_IMG || window.IMG;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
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
  const SFX = window.SQ_SFX, IC = window.SQ_ICO || {}, D3 = window.SQ_DADO3D;
  const suona = (n, v, r) => { try { SFX && SFX.on && SFX.play(n, v, r); } catch (e) {} };
  // Icone per le carte senza illustrazione (le creature hanno la loro)
  const ICONE = {
    lanterna_di_lumite: 'o_lanterna_lumite', gancio_da_porto: 'o_moschettone', falce_di_corvenne: 'o_falce', ascia_dei_pontieri: 'o_ascia', balestra_salmastra: 'o_balestra',
    coltello_di_osso: 'o_pugnale', scudo_di_chiglia: 'o_piastre', maglia_di_catena: 'o_piastre', corazza_annerita: 'o_scaglie', mantello_di_nebbia: 'o_mantello_scuro',
    elmo_da_palombaro: 'o_maschera_branchia', cappuccio_cucito: 'o_abiti_cerati', maschera_di_sale: 'o_maschera_tessitore', amuleto_del_nome: 'o_amuleto', dente_di_shoggoth: 'o_dente',
    rosario_di_vertebre: 'o_amuleto', stivali_del_guado: 'o_cuoio', ferri_da_ghiaccio: 'o_moschettone', ancora_del_martire: 'o_battaglio', tamburo_di_pelle: 'o_campanella',
    olio_di_balena: 'o_tonico', polvere_nera: 'o_fiala_esplosiva', fiala_di_icore: 'o_elisir', sale_benedetto: 'o_sale_nero', fumo_di_ambra: 'o_incenso',
    tintura_di_papavero: 'o_tonico', preghiera_spezzata: 'o_diario', sigillo_antico: 'o_nome_fondo', borsa_di_lumite: 'o_moneta', scrigno_del_naufrago: 'o_moneta',
    scorciatoia: 'o_corda_benedetta', richiamo_dal_buio: 's_mostro', voltafaccia: 'o_due_pugnali',
    cappio_reciso: 'o_lama_lumite', lusinga: 'o_maschera_tessitore', mano_lesta: 'o_guanti_amianto', sangue_per_sangue: 'o_veleno_ragno'
  };
  const ICONA_TIPO = { sussurro: 's_evento', potenziamento: 's_elite', equip: 'o_spada_lunga', monouso: 'o_elisir' };
  function arte(c) {
    const k = ICONE[c.id] || ICONA_TIPO[c.tipo] || 's_reperto', f = IC[k] || IC.s_reperto;
    const bn = c.bonus ? `<span class="bn">${c.bonus > 0 ? '+' : ''}${c.bonus}</span>` : c.lumite ? `<span class="bn">${c.lumite}</span>` : '';
    return `<div class="arte ${c.mazzo} ${c.tipo}">${f ? f('') : ''}${bn}</div>`;
  }
  const PIP = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  const ROT = { 1: [0, 0], 2: [-90, 0], 3: [0, -90], 4: [0, 90], 5: [90, 0], 6: [0, 180] };
  const faccia = (n) => `<i>${Array.from({ length: 9 }, (_, i) => (PIP[n].includes(i + 1) ? '<b></b>' : '<span></span>')).join('')}</i>`;
  const d6 = (n, cls) => `<div class="d6w"><div class="cubo ${cls || ''}" style="--rx:${ROT[n][0]}deg;--ry:${ROT[n][1]}deg">${[1, 2, 3, 4, 5, 6].map(faccia).join('')}</div></div>`;
  const DEV = LS.get('dev') || (() => { const v = rid(12); LS.set('dev', v); return v; })();

  const APP = { mode: 'home', V: null, sess: null, codice: null, sel: null, pegno: new Set(), tiroVisto: 0, rivVista: 0, scelta: null, aiuto: { a: null, premio: 1 }, logAperto: false };

  /* ---------- utilità ---------- */
  function toast(t) { const e = document.createElement('div'); e.className = 'toast'; e.textContent = t; document.body.appendChild(e); setTimeout(() => e.remove(), 2600); }
  function stato(t, ok) { const cambia = APP.statoOk !== ok || APP.statoTxt !== t; APP.statoOk = ok; APP.statoTxt = t; if (cambia && APP.mode === 'client') setTimeout(render, 0); const e = $('#stato'); e.className = 'stato ' + (ok === true ? 'ok' : ok === false ? 'ko' : ''); e.innerHTML = '<i></i>' + esc(t); }
  const io = () => APP.V && APP.V.giocatori.find((g) => g.id === APP.V.io);
  const gioc = (id) => APP.V && APP.V.giocatori.find((g) => g.id === id);
  const nome = (id) => gioc(id)?.nome || '?';
  const imgUrl = (n) => (IMG && IMG.url ? IMG.url(n) : 'art/' + n + '.webp');
  function manda(a) {
    if (!APP.sess) return;
    if (APP.mode === 'host') { const e = APP.sess.azione(a); if (e) toast(e); }
    else APP.sess.manda(a);
  }
  function vibra(p) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} }

  /* ---------- avvio sessione ---------- */
  function apri(cod, salvato) {
    const nomeG = ($('#nome')?.value || LS.get('nome') || '').trim();
    if (!nomeG && !salvato) { toast('Scrivi il tuo nome'); return; }
    const voc = document.querySelector('input[name=voc]:checked')?.value || LS.get('voc') || 'predone';
    LS.set('nome', nomeG); LS.set('voc', voc);
    APP.mode = 'host'; APP.codice = cod; LS.set('host', cod); LS.del('join');
    APP.sess = SESS.ospita({
      net: NET, codice: cod, dev: DEV, nome: nomeG || 'Host', vocazione: voc, stato: salvato,
      onVista: (V) => { V.ricevutaIl = Date.now(); ricevi(V); }, onStato: stato,
      salva: (S) => LS.set('tavolo', S)
    });
  }
  function entra(cod) {
    const nomeG = ($('#nome')?.value || LS.get('nome') || '').trim();
    if (!nomeG) { toast('Scrivi il tuo nome'); return; }
    const voc = document.querySelector('input[name=voc]:checked')?.value || LS.get('voc') || 'predone';
    LS.set('nome', nomeG); LS.set('voc', voc);
    APP.mode = 'client'; APP.codice = cod; LS.set('join', cod);
    APP.sess = SESS.entra({ net: NET, codice: cod, dev: DEV, nome: nomeG, vocazione: voc, onVista: ricevi, onErrore: (e) => toast(e), onStato: stato });
    render();
  }
  function esci() {
    try { APP.sess && APP.sess.chiudi(); } catch (e) {}
    if (APP.mode === 'client') LS.del('join');
    APP.sess = null; APP.V = null; APP.mode = 'home'; stato('Non collegato'); render();
  }

  function ricevi(V) {
    const prima = APP.V;
    APP.V = V;
    // Alla prima vista (anche rientrando a partita in corso) non si ripetono tiri e carte già viste
    if (!prima) { APP.tiroVisto = V.tiro ? V.tiro.n : 0; APP.rivVista = V.rivelata ? V.rivelata.n : 0; }
    const nuovaRiv = V.rivelata && V.rivelata.n !== APP.rivVista, nuovoTiro = V.tiro && V.tiro.n !== APP.tiroVisto;
    if (nuovaRiv) { APP.rivVista = V.rivelata.n; mostraRivelata(V.rivelata); }
    if (nuovoTiro) { APP.tiroVisto = V.tiro.n; const t = V.tiro; if (nuovaRiv) setTimeout(() => mostraTiro(t), 2300); else mostraTiro(t); }
    const mio = V.fase === 'gioco' && V.turno && V.turno.chi === V.io;
    if (mio && (!prima || !prima.turno || prima.turno.chi !== V.io)) { vibra([80, 60, 80]); suona('pronto', .7); }
    // Finestra: se posso intervenire, avviso (una volta per finestra)
    const puo = V.finestra && V.finestra.inAttesa.includes(V.io) && !V.finestra.passati.includes(V.io) && V.scontro && V.scontro.eroe !== V.io;
    const kf = V.scontro ? V.scontro.n + ':' + (V.scontro.patto ? V.scontro.patto.a : '') : '';
    if (puo && APP.avvisoFin !== kf) { APP.avvisoFin = kf; vibra(40); suona('tocca', .6); APP.pulsa = true; }
    // Un suono per l'evento più importante arrivato nel diario
    if (prima && V.log.length) {
      const nuove = V.log.filter((l) => l.n > (APP.logVisto || 0)).map((l) => l.tono);
      const ORD = [['vittoria', 'vittoria'], ['morte', 'morte'], ['tradimento', 'urlo'], ['perduto', 'eco'], ['scendi', 'livello'], ['stigma', 'magia'], ['sussurro', 'campana'], ['patto', 'gettone']];
      const x = ORD.find(([t]) => nuove.includes(t)); if (x) setTimeout(() => suona(x[1], .7), V.tiro && V.tiro.n !== (prima.tiro && prima.tiro.n) ? 1500 : 0);
    }
    if (V.log.length) APP.logVisto = V.log[V.log.length - 1].n;
    if (SFX && SFX.on && V.fase === 'gioco') { const fondo = Math.max(...V.giocatori.map((g) => g.strato)); const k = 'amb_' + Math.min(5, Math.floor((fondo - 1) / 2)); if (APP.amb !== k) { APP.amb = k; try { SFX.ambiente(k); } catch (e) {} } }
    if (APP.sel && !io()?.mano.includes(APP.sel)) APP.sel = null;
    for (const u of [...APP.pegno]) if (!io()?.mano.includes(u)) APP.pegno.delete(u);
    render();
  }

  /* ---------- sovrapposizioni: tiro e carta scoperta ---------- */
  let ovT = null;
  function ov(html, ms) {
    const e = $('#ov'); e.innerHTML = `<div class="box">${html}<p class="xs mut mt">Tocca per chiudere</p></div>`; e.classList.add('on');
    clearTimeout(ovT); ovT = setTimeout(() => e.classList.remove('on'), ms || 3200);
  }
  function mostraTiro(t) {
    const tu = t.eroe === APP.V?.io;
    const fughe = (t.fughe || []).map((f) => `<div class="mt"><p class="sm" style="margin:0">${esc(f.id === APP.V?.io ? 'Fuggi' : nome(f.id) + ' fugge')}: ${f.certa ? 'fumo d\'ambra, salvo' : `d20 + ${f.tot - f.dado} = ${f.tot} contro CD ${f.cd}`}</p>${f.certa || !D3 ? '' : `<div class="d20" data-n="${f.dado}">${D3.html(f.dado)}</div>`}<p class="esito ${f.ok ? 'ok' : 'ko'}" style="font-size:22px">${f.ok ? 'Salvo' : 'Preso!'}</p></div>`).join('');
    ov(`<p class="mut" style="margin:0">${esc(tu ? 'Il tuo scontro' : 'Scontro di ' + nome(t.eroe))}</p>
      <div class="dadi"><div>${d6(t.dadoEroe)}<div class="tiro-num">${esc(tu ? 'Tu' : nome(t.eroe))}: ${t.forzaEroe}</div></div><div>${d6(t.dadoCreature, 'c')}<div class="tiro-num">Creature: ${t.forzaCreature}</div></div></div>
      <div class="esito ${t.vinto ? 'ok' : 'ko'}">${t.vinto ? 'Vittoria' : 'Sconfitta'}</div>${fughe}`, (t.fughe || []).length ? 6500 : 4200);
    if (D3) document.querySelectorAll('#ov canvas.d3').forEach((cv) => setTimeout(() => D3.anima(cv, 1300), 1300));
    suona('dado_lancio', .8); setTimeout(() => { suona('dado_ferma', .9); suona(t.vinto ? 'colpo_lama' : 'colpo_duro', .7); }, 1050);
    if ((t.fughe || []).length) setTimeout(() => suona('fuga', .6), 1500);
    vibra(t.vinto ? 60 : [120, 40, 120]);
  }
  function mostraRivelata(r) {
    const c = K.carta(r.uid); if (!c) return;
    suona('carta_gira', .8); if (c.tipo === 'creatura') setTimeout(() => suona('ringhio', .6), 350);
    ov(`<p class="xs mut">${esc(r.chi === APP.V?.io ? 'Varchi la Soglia' : nome(r.chi) + ' varca la Soglia')}</p>${c.img ? `<img src="${esc(imgUrl(c.img))}" alt="" style="width:100%;border-radius:10px;aspect-ratio:4/3;object-fit:cover">` : arte(c)}<h2 class="mt">${esc(c.nome)}</h2><p class="sm">${esc(c.testo || '')}</p>`, 2200);
  }
  $('#ov').addEventListener('click', () => $('#ov').classList.remove('on'));

  /* ---------- viste ---------- */
  function vHome() {
    const salv = LS.get('tavolo'), cod = LS.get('host');
    const voc = LS.get('voc') || 'predone';
    const pre = (Q.get('t') || '').toUpperCase();
    return `<div class="pan hero" style="text-align:center"><img class="hero-img" src="${esc(imgUrl(K.GUARDIANO.img))}" alt=""><div class="hero-tx"><h1>La Corsa al Fondo</h1>
      <p class="mut">Sfida tra cercatori. Caldrith Venn ha promesso un desiderio a chi tocca per primo il fondo del Baratro. Gli altri sono rivali: si comprano alleanze, si tradiscono, si affossa chi è in testa. Un telefono a testa.</p></div></div>
      <div class="pan"><div class="tit">Il tuo cercatore</div>
      <label for="nome">Nome</label><input id="nome" maxlength="18" autocomplete="off" value="${esc(LS.get('nome') || '')}" placeholder="Il tuo nome">
      <label>Vocazione</label><div class="voc">${Object.values(K.VOCAZIONI).map((v) => `<label><input type="radio" name="voc" value="${v.id}" ${v.id === voc ? 'checked' : ''}><span><b>${esc(v.nome)}</b><br><span class="sm mut">${esc(v.testo)}</span></span></label>`).join('')}</div></div>
      ${NET.LOCALE ? '' : `<div class="pan"><div class="tit">Entra in un tavolo</div><label for="jc">Il codice sul telefono di chi ha aperto</label>
      <input id="jc" maxlength="4" autocapitalize="characters" autocomplete="off" value="${esc(pre)}" placeholder="K7QX" style="font:900 30px Cinzel,serif;letter-spacing:.2em;text-align:center;text-transform:uppercase">
      <button class="bt lum full mt" data-a="entra">Siediti al tavolo</button></div>`}
      <div class="pan"><div class="tit">Apri un tavolo</div><p class="sm mut" style="margin-top:0">Il tuo telefono tiene la partita per tutti: tienilo acceso con il gioco aperto. Puoi aggiungere bot per i posti vuoti.</p>
      ${salv && salv.v === 'vs1' && cod && salv.fase !== 'fine' ? `<button class="bt sang full" data-a="riprendi">Riprendi il tavolo ${esc(cod)}</button>` : ''}
      <button class="bt ${salv && salv.fase !== 'fine' ? 'leg' : 'sang'} full mt" data-a="apri">Apri un tavolo nuovo</button>
      ${NET.LOCALE ? `<p class="xs mut">Prova su un solo dispositivo: apri questa pagina in altre schede con lo stesso indirizzo e usa «Entra» con il codice. <input id="jc" maxlength="4" placeholder="Codice" style="margin-top:6px"><button class="bt leg full mt" data-a="entra">Entra (prova locale)</button></p>` : ''}</div>
      ${regole()}
      <p class="sm" style="text-align:center"><a href="index.html${NET.LOCALE ? '?locale' : ''}" style="color:var(--mut)">Torna alla campagna</a></p>`;
  }
  function regole() {
    return `<details class="pan"><summary>Come si gioca</summary><div class="sm">
      <p><b>Obiettivo.</b> Scendere per primi allo strato 12, Il Baratro. Dallo strato 11 si sfida il Guardiano: solo chi lo abbatte vince. Ogni creatura uccisa allo strato 11 spezza uno dei suoi sigilli. A ogni partita il Guardiano cambia: Yhuun (forza 18), Tsathoggua (più debole, ma chi perde precipita di 2 strati) o Nyarlathotep (cresce a ogni sfida fallita). Con 5-6 giocatori si parte dallo strato 2.</p>
      <p><b>Il turno.</b> 1) Varca la Soglia: scopri una carta. Una creatura si combatte subito (se è più forte di te di 6 o più non sale fin qui: resta nella tua mano); un Sussurro ti colpisce. 2) Se non hai combattuto: sfida una creatura dalla tua mano, oppure fruga e prendi una Soglia coperta. 3) A fine turno tieni al massimo 5 carte: le altre le lasci a Caldrith Venn in cambio di lumite.</p>
      <p><b>Lo scontro.</b> La tua forza è strato + oggetti + Stigmi, più un d6. Il pannello dello scontro mostra le probabilità di vincere e di fuggire. La creatura somma la sua forza e un d6; i pareggi li vince lei. Se vinci scendi di strato (due per i signori) e peschi Reliquiari. Se perdi fuggi con un d20 contro la sua CD: se fallisci arriva la sua Ferita.</p>
      <p><b>La finestra.</b> A ogni scontro tutti hanno 12 secondi per intervenire: potenziare la creatura, aiutare con un oggetto, sussurrare. Ogni carta giocata riapre i 12 secondi. Chi non ha carte utili passa da solo.</p>
      <p><b>Patti e tradimenti.</b> Chi combatte può offrire a un rivale parte del bottino per aiutarlo. Chi ha Voltafaccia può tradire a metà scontro e passare con le creature: riceve lo Stigma Spergiuro, visibile a tutti.</p>
      <p><b>Inganni.</b> Cappio reciso taglia fuori l'alleato di uno scontro. Lusinga ti fa prendere il posto di chi ha ricevuto un patto. Mano lesta ruba una carta a caso. Sangue per sangue dà +5 nel tuo scontro al costo di 3 Sanità.</p>
      <p><b>Bot.</b> Lo Sciacallo ostacola chi è avanti e accetta patti per tradirli; il Mercante aiuta chi paga; il Cauto gioca per sé.</p>
      <p><b>Sanità.</b> Ogni creatura ha un Orrore che toglie Sanità, e anche fuggire costa. A 0 sei Perduto: salti il tuo turno e per un giro giochi per il Baratro (puoi solo affossare gli altri, e rubi una carta a chi uccide). Poi torni con 10 Sanità e uno Stigma.</p>
      <p><b>Stigmi.</b> Marchi permanenti con un potere e un difetto. Puoi anche abbracciarne uno: due Reliquiari subito, ma il segno resta.</p>
      <p><b>Caldrith Venn.</b> Nel tuo turno compra gli oggetti a lumite. Con 1000 lumite scendi di uno strato, ma il fondo non si compra. Una sola Scorciatoia per turno.</p></div></details>`;
  }
  function vLobby() {
    const V = APP.V, host = APP.mode === 'host';
    const link = location.origin + location.pathname + '?t=' + APP.codice + (NET.LOCALE ? '&locale' : '');
    let qr = ''; try { const q = window.qrcode(0, 'M'); q.addData(link); q.make(); qr = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) {}
    return `<div class="pan" style="text-align:center"><div class="tit">Codice del tavolo</div><div class="codice">${esc(APP.codice)}</div>${qr ? `<div class="qr mt">${qr}</div>` : ''}<p class="xs mut">Gli altri aprono la Corsa al Fondo e inseriscono il codice, o inquadrano il QR.</p></div>
      <div class="pan"><div class="tit">Al tavolo (${V ? V.giocatori.length : 0}/6)</div>
      ${V ? V.giocatori.map((g) => `<div class="row sp" style="padding:6px 0;border-bottom:1px solid #222"><span><b>${esc(g.nome)}</b> <span class="xs mut">${esc(K.VOCAZIONI[g.vocazione]?.nome || '')}</span>${g.id === V.host ? ' <span class="tag">tavolo</span>' : ''}</span>${host && g.bot ? `<button class="bt pic leg" data-a="togli_bot" data-v="${esc(g.id)}">Togli</button>` : ''}</div>`).join('') : '<p class="mut">In collegamento…</p>'}
      ${host ? `<div class="grid2 mt"><button class="bt leg" data-a="bot" ${V && V.giocatori.length >= 6 ? 'disabled' : ''}>Aggiungi un bot</button><button class="bt sang" data-a="inizia" ${V && V.giocatori.length >= 2 ? '' : 'disabled'}>Inizia la corsa</button></div><p class="xs mut">Da 2 a 6 giocatori. Consigliati 3-5.</p>` : '<p class="sm mut">Aspetta che chi ha aperto il tavolo inizi la partita.</p>'}
      </div>${regole()}<button class="bt leg full" data-a="esci">Lascia il tavolo</button>`;
  }
  function vRivali() {
    const V = APP.V;
    return `<div class="rivali">${V.ordine.map((id) => { const g = gioc(id); if (!g) return ''; return `<div class="riv ${V.turno?.chi === id ? 'turno' : ''} ${id === V.io ? 'io' : ''} ${g.perduto ? 'perduto' : ''}">
      <div class="n">${esc(g.nome)}${id === V.io ? ' (tu)' : ''}</div>${g.carattere ? `<div class="xs" style="color:var(--oro)">${esc(({ sciacallo: 'Sciacallo: ostacola e tradisce', mercante: 'Mercante: aiuta chi paga', cauto: 'Cauto: gioca per sé' })[g.carattere] || '')}</div>` : ''}
      <div class="xs mut">Strato ${g.strato}/12 · forza ${V.forze[id]}</div><div class="barra"><b style="width:${g.strato / 12 * 100}%"></b></div>
      <div class="xs mut">Sanità ${g.san}/${K.SAN_MAX}</div><div class="barra san"><b style="width:${g.san / K.SAN_MAX * 100}%"></b></div>
      <div class="xs mut">${g.nMano} carte · ${g.lumite} lumite</div>
      ${g.perduto ? '<span class="tag p">Perduto</span>' : ''}${g.stigmi.map((s) => `<span class="tag stig" title="${esc(K.STIGMI[s]?.testo)}">${esc(K.STIGMI[s]?.nome)}</span>`).join('')}
      ${g.equip.length ? `<div class="xs" style="margin-top:3px;color:#bbb">${g.equip.map((u) => esc(K.carta(u)?.nome)).join(', ')}</div>` : ''}</div>`; }).join('')}</div>`;
  }
  const guard = () => (APP.V && K.carta(APP.V.guardiano)) || K.GUARDIANO;
  function vDiscesa() {
    const V = APP.V, G = guard();
    return `<p class="xs mut" style="margin:4px 2px" title="${esc(G.regola)}">Sul fondo attende <b>${esc(G.nome)}</b>, ${esc(G.titolo || '')}: ${esc(G.regola)}</p><div class="discesa" aria-label="La discesa">${K.STRATI.map((s, i) => { const qui = V.giocatori.filter((g) => g.strato === i + 1); const tu = qui.some((g) => g.id === V.io); return `<span class="${i === 11 ? 'f' : qui.length ? 'c' : ''}" title="${esc(s)}${qui.length ? ': ' + esc(qui.map((g) => g.nome).join(', ')) : ''}">${i + 1}${qui.length ? `<span class="pg">${qui.length > 2 ? '×' + qui.length : qui.map((g) => esc(g.nome.slice(0, 1).toUpperCase())).join('')}${tu ? '•' : ''}</span>` : ''}</span>`; }).join('')}</div>`;
  }
  function cartaHtml(uid, opt) {
    const c = K.carta(uid); if (!c) return '';
    opt = opt || {};
    const tipi = { creatura: c.ruolo === 'capo' ? 'Signore di strato' : 'Creatura', sussurro: 'Sussurro', potenziamento: 'Potenziamento', richiamo: 'Richiamo', voltafaccia: 'Tradimento', equip: ({ mano: 'Una mano', due_mani: 'Due mani', corpo: 'Corpo', testa: 'Testa', amuleto: 'Amuleto', piedi: 'Piedi' })[c.slot], monouso: 'Monouso', lumite: 'Lumite', scendi: 'Scorciatoia', cappio: 'Inganno', lusinga: 'Inganno', furto: 'Furto' };
    const st = c.tipo === 'creatura' ? `Forza ${c.forza} · Orrore ${c.orrore} · CD ${c.cd} · premio ${c.premio}<br><span class="mut">Ferita: ${esc(K.testoFerita(c.ferita))}</span>` : c.valore ? `Valore ${c.valore} lumite` : '';
    return `<div class="carta ${c.mazzo} ${opt.gioc ? 'gioc' : ''} ${opt.gioc && APP.pulsa && APP.V?.finestra ? 'puoi' : ''} ${opt.sel ? 'sel' : ''}" data-a="sel" data-v="${esc(uid)}">
      <div class="tp">${esc(tipi[c.tipo] || '')}</div>${c.img ? `<img src="${esc(imgUrl(c.img))}" alt="" loading="lazy">` : arte(c)}<div class="nm">${esc(c.nome)}</div>
      <div class="tx">${esc(c.tipo === 'creatura' ? '' : c.testo)}</div>${st ? `<div class="st">${st}</div>` : ''}${opt.az ? `<div class="az">${opt.az}</div>` : ''}</div>`;
  }
  function azioniCarta(uid) {
    const V = APP.V, me = io(), g = V.giocabili.filter((x) => x.uid === uid), c = K.carta(uid);
    const btn = (a, v, t, cls) => `<button class="bt pic ${cls || ''}" data-a="${a}" data-v="${esc(v)}">${esc(t)}</button>`;
    const out = [];
    const altri = V.giocatori.filter((x) => x.id !== V.io);
    for (const x of g) {
      if (x.azione === 'equipaggia') out.push(btn('equip', uid, 'Indossa', 'lum'));
      else if (x.azione === 'usa') out.push(btn('usa', uid, 'Usa', 'lum'));
      else if (x.azione === 'sfida') out.push(btn('sfida', uid, 'Sfidala ora', 'sang'));
      else if (x.azione === 'furto') for (const t of altri.filter((t) => t.nMano > 0)) out.push(btn('furto', uid + '|' + t.id, 'Ruba a ' + t.nome + ' (' + t.nMano + ')', 'sang'));
      else if (x.azione === 'sussurro') for (const t of [...altri, me]) out.push(btn('sussurro', uid + '|' + t.id, t.id === V.io ? 'Su di te' : 'Su ' + t.nome, t.id === V.io ? 'leg' : ''));
      else if (x.azione === 'gioca') {
        if (c.tipo === 'monouso' && c.costoSan) out.push(btn('gioca_lato', uid + '|eroe', '+' + c.bonus + ' a te (-' + c.costoSan + ' Sanità)', 'lum'));
        else if (c.tipo === 'monouso' && c.bonus) { out.push(btn('gioca_lato', uid + '|eroe', '+' + c.bonus + ' a ' + nome(V.scontro.eroe), 'lum')); out.push(btn('gioca_lato', uid + '|creature', '+' + c.bonus + ' alle creature', 'sang')); }
        else if (c.tipo === 'potenziamento' && V.scontro.creature.length > 1) V.scontro.creature.forEach((cr, i) => out.push(btn('gioca_i', uid + '|' + i, 'Su ' + K.carta(cr.uid).nome)));
        else out.push(btn('gioca', uid, 'Gioca', c.tipo === 'voltafaccia' || c.bonus > 0 ? 'sang' : 'lum'));
      }
    }
    const fuori = !V.scontro && V.turno?.chi === V.io && V.turno.fase !== 'soglia' && !me.perduto;
    if (fuori && c.valore) out.push(btn('vendi', uid, 'Vendi a Venn (' + c.valore + ')', 'leg'));
    if (fuori && V.turno.fase === 'pegno' && me.mano.length > K.MANO_MAX) out.push(btn('pegno_sel', uid, APP.pegno.has(uid) ? 'Tienila' : 'Lasciala a Venn', 'leg'));
    return out.join('');
  }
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
  function vMano() {
    const me = io(); if (!me) return '';
    const V = APP.V, gioc = new Set(V.giocabili.map((x) => x.uid));
    const fuori = !V.scontro && V.turno?.chi === V.io && V.turno.fase !== 'soglia';
    const ord = me.mano.slice().sort((a, b) => (gioc.has(b) - gioc.has(a)));
    const mg = V.scontro ? [] : meglio(); if (!(mg.guadagno > 0)) mg.length = 0;
    return `<div class="pan">${mg.length ? `<button class="bt lum full" data-a="meglio" style="margin-bottom:10px">Indossa il meglio (+${mg.guadagno} forza)</button>` : ''}<div class="row sp"><div class="tit">La tua mano (${me.mano.length}${me.mano.length > K.MANO_MAX ? ', max ' + K.MANO_MAX + ' a fine turno' : ''})</div><span class="xs mut">Tocca una carta</span></div>
      <div class="mano">${ord.length ? ord.map((u) => cartaHtml(u, { gioc: gioc.has(u), sel: APP.sel === u || APP.pegno.has(u), az: APP.sel === u || APP.pegno.has(u) ? azioniCarta(u) : '' })).join('') : '<p class="mut sm">Nessuna carta.</p>'}</div>
      ${me.equip.length ? `<div class="tit mt">Indossi</div><div class="row">${me.equip.map((u) => `<span class="tag" style="font-size:13px;padding:4px 9px">${esc(K.carta(u).nome)} +${K.carta(u).bonus}${fuori ? ` <button class="bt pic leg" style="min-height:28px;padding:2px 7px" data-a="vendi" data-v="${esc(u)}">vendi ${K.carta(u).valore}</button>` : ''}${!V.scontro || (V.scontro.eroe !== V.io && V.scontro.alleato !== V.io) ? ` <button class="bt pic leg" style="min-height:28px;padding:2px 7px" data-a="togli" data-v="${esc(u)}">togli</button>` : ''}</span>`).join('')}</div>` : ''}
      <div class="xs mut mt">${esc(K.VOCAZIONI[me.vocazione]?.nome)}: ${esc(K.VOCAZIONI[me.vocazione]?.testo)}</div></div>`;
  }
  // probabilità che forza eroe + d6 batta forza creature + d6 (i pareggi li vincono le creature)
  function probVittoria(fe, fc) { let v = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (fe + a > fc + b) v++; return Math.round(v / 36 * 100); }
  function probFuga(cd, mod) { return Math.max(0, Math.min(100, Math.round((21 - (cd - mod)) / 20 * 100))); }
  function vScontro() {
    const V = APP.V, sc = V.scontro, me = io();
    const fin = V.finestra;
    const eroe = sc.eroe === V.io, alleato = sc.alleato === V.io, pattoPerMe = sc.patto && sc.patto.a === V.io && !sc.alleato;
    const passato = fin && fin.passati.includes(V.io);
    const attesa = fin ? fin.inAttesa.filter((x) => !fin.passati.includes(x)) : [];
    const candidati = V.giocatori.filter((g) => g.id !== V.io && !g.perduto);
    const guardiano = sc.creature.some((c) => K.carta(c.uid).guardiano);
    let az = '';
    if (pattoPerMe) az = `<p><b>${esc(nome(sc.eroe))}</b> ti offre un patto: <b>${sc.patto.premio} ${sc.patto.premio === 1 ? 'Reliquiario' : 'Reliquiari'}</b> del bottino se lo aiuti. La tua forza (${V.forze[V.io]}) si somma alla sua.</p><div class="grid2"><button class="bt lum" data-a="patto_si">Accetta</button><button class="bt leg" data-a="patto_no">Rifiuta</button></div>`;
    else if (eroe && !passato) {
      az = `<button class="bt sang full" data-a="passo">Combatti ora</button>`;
      if (!sc.alleato && !sc.patto && !guardiano && candidati.length && (sc.richieste || 0) < 2) {
        const disperato = probVittoria(sc.forze.eroe, sc.forze.creature) < 30;
        const sel = APP.aiuto.a && candidati.some((g) => g.id === APP.aiuto.a) ? APP.aiuto.a : candidati[0].id;
        const aperto = APP.aiutoAperto && APP.aiutoAperto.n === sc.n ? APP.aiutoAperto.open : disperato;
        az += `<details class="mt" id="aiutod" data-n="${sc.n}" ${aperto ? 'open' : ''}><summary>Chiedi aiuto a un rivale</summary>${disperato ? '<p class="xs mut" style="margin:4px 0">Da solo è dura. Un rivale che accetta somma la sua forza alla tua, in cambio dei Reliquiari che prometti.</p>' : ''}<label for="aiuto-a">A chi</label><select id="aiuto-a">${candidati.map((g) => `<option value="${esc(g.id)}" ${g.id === sel ? 'selected' : ''}>${esc(g.nome)} (forza ${V.forze[g.id]})</option>`).join('')}</select>
          <label for="aiuto-p">Reliquiari che prometti</label><select id="aiuto-p">${[0, 1, 2, 3, 4, 5].map((n) => `<option ${n === APP.aiuto.premio ? 'selected' : ''}>${n}</option>`).join('')}</select><button class="bt lum full mt" data-a="aiuto">Offri il patto</button></details>`;
      }
      if (sc.patto && !sc.alleato) az += `<p class="sm mut">In attesa della risposta di ${esc(nome(sc.patto.a))}…</p>`;
    } else if (fin && !passato) az = `<button class="bt leg full" data-a="passo">${alleato ? 'Pronto, combatti' : 'Passo'}</button><p class="xs mut">Puoi giocare le carte evidenziate nella tua mano.</p>`;
    else if (fin) az = '<p class="sm mut">Hai passato. Si aspetta il resto del tavolo.</p>';
    const fe = sc.forze.eroe, fc = sc.forze.creature, pv = probVittoria(fe, fc);
    const eroeG = gioc(sc.eroe), cdMax = Math.max(...sc.creature.map((c) => K.carta(c.uid).cd));
    const pf = probFuga(cdMax, eroeG ? R.modFuga(eroeG) : 0);
    const quote = `<p class="xs" style="text-align:center;margin:2px 0 8px"><b style="color:${pv >= 60 ? 'var(--ok)' : pv >= 30 ? 'var(--oro)' : 'var(--sangl)'}">Vittoria ${pv}%</b> · se perde, fuga riuscita ${pf}%</p>`;
    return `<div class="pan scontro"><div class="row sp"><div class="tit">${guardiano ? esc(guard().nome) + ', ' + esc(guard().titolo || 'il Guardiano') : 'Scontro'}</div><span class="xs mut">${esc(nome(sc.eroe))}${sc.alleato ? ' + ' + esc(nome(sc.alleato)) : ''}${sc.traditore ? ' (tradito!)' : ''}</span></div>
      <div class="creature">${sc.creature.map((c) => { const k = K.carta(c.uid); return `<div class="creat">${k.img ? `<img src="${esc(imgUrl(k.img))}" alt="">` : ''}<div class="nm">${esc(k.nome)}</div><div class="xs">Forza ${k.forza}${c.bonus ? ` <b style="color:${c.bonus > 0 ? 'var(--sangl)' : 'var(--ok)'}">${c.bonus > 0 ? '+' : ''}${c.bonus}</b>` : ''} · CD fuga ${k.cd}</div><div class="xs mut">Se fuggi e fallisci: ${esc(K.testoFerita(k.ferita))}</div></div>`; }).join('')}</div>
      <div class="vs"><div><div class="xs mut">${esc(nome(sc.eroe))}</div><div class="f ${fe > fc ? 'ok' : 'ko'}">${fe}</div><div class="xs mut">+ d6</div></div><div class="mut">contro</div><div><div class="xs mut">Creature</div><div class="f">${fc}</div><div class="xs mut">+ d6, vince i pareggi</div></div></div>${quote}
      ${fin ? `<div class="timer"><b id="timer"></b></div><p class="xs mut" id="attesa">${attesa.length ? 'Può ancora intervenire: ' + attesa.map((x) => (x === V.io ? 'tu' : esc(nome(x)))).join(', ') : 'Tutti pronti'}</p>` : ''}
      ${az}</div>`;
  }
  function ultimi(n) { const L = APP.V.log.filter((l) => l.tono !== 'turno').slice(-n); return L.length ? `<ul class="log" style="max-height:none">${L.map((l) => `<li class="${esc(l.tono)}">${esc(l.txt)}</li>`).join('')}</ul>` : ''; }
  function vTurno() {
    const V = APP.V, me = io(), t = V.turno, mio = t.chi === V.io;
    if (!mio) return `<div class="pan"><div class="tit">Turno di ${esc(nome(t.chi))}</div><p class="mut sm" style="margin-top:0">${t.fase === 'soglia' ? 'Sta per varcare la Soglia.' : t.fase === 'scelta' ? 'Decide se sfidare o frugare.' : 'Sta chiudendo il turno.'}</p>${ultimi(4)}${V.giocabili.some((x) => x.azione === 'sussurro') ? '<p class="xs mut">Hai Sussurri: li giochi nel tuo turno, o su chiunque durante uno scontro.</p>' : ''}</div>`;
    if (me.perduto) return `<div class="pan"><div class="tit">Sei Perduto</div><p class="sm">Il tuo turno passa da solo.</p></div>`;
    let h = `<div class="pan"><div class="tit">Tocca a te</div>`;
    if (t.fase === 'soglia') h += `<p class="sm mut" style="margin-top:0">Varca la Soglia: scopri la prima carta del mazzo. Prima puoi indossare oggetti dalla mano.</p><button class="bt sang full" data-a="varca">Varca la Soglia</button>`;
    else if (t.fase === 'scelta') {
      h += `<p class="sm mut" style="margin-top:0">Nessuno scontro. Sfida una creatura dalla tua mano (toccala) o fruga nell'ombra.</p><div class="grid2"><button class="bt leg" data-a="fruga">Fruga nell'ombra</button>${me.strato >= 11 ? '<button class="bt sang" data-a="guardiano">Sfida il Guardiano</button>' : `<button class="bt leg" disabled>Guardiano dallo strato 11</button>`}</div>`;
      if (me.strato >= 11) { const G = guard(); const sg = R.sigilloDi(V); h += `<p class="xs mut">${esc(G.nome)}: forza ${G.forza + R.extraGuardiano(V)} + d6, Orrore ${G.orrore}. La tua forza: ${V.forze[V.io]}${me.malus ? ' -' + me.malus : ''}${me.sigilli ? ' +' + (sg * me.sigilli) + ' (sigilli spezzati)' : ''} + d6. Contro di lui niente alleati. ${esc(G.regola)}</p>`; }
    } else {
      h += ultimi(3);
      const troppe = me.mano.length - K.MANO_MAX;
      if (troppe > 0) h += `<p class="sm">Hai ${me.mano.length} carte: scegline ${troppe} da lasciare a Caldrith Venn (tocca una carta, poi «Lasciala a Venn»). Selezionate: ${APP.pegno.size}.</p><div class="grid2"><button class="bt leg" data-a="pegno_auto">Scegli le meno preziose</button><button class="bt lum" data-a="pegno" ${APP.pegno.size >= troppe ? '' : 'disabled'}>Lascia ${APP.pegno.size} carte</button></div>`;
      h += `<button class="bt sang full mt" data-a="fine" ${troppe > 0 ? 'disabled' : ''}>Fine turno</button>`;
    }
    if (t.fase !== 'soglia') h += `<details class="mt"><summary>Caldrith Venn, il mercante</summary><p class="sm mut">Hai ${me.lumite} lumite. Vendi gli oggetti dalla mano (toccali). Con ${K.COSTO_STRATO} lumite scendi di uno strato (non oltre l'11).</p><div class="grid2"><button class="bt leg" data-a="compra" ${me.lumite >= K.COSTO_STRATO && me.strato < 11 ? '' : 'disabled'}>Scendi di uno strato</button><button class="bt leg" data-a="stigma" ${!t.stigmaPreso && me.stigmi.filter((s) => s !== 'spergiuro').length < K.STIGMI_MAX ? '' : 'disabled'}>Abbraccia uno Stigma</button></div><p class="xs mut">Abbracciare uno Stigma: due Reliquiari subito, ma il segno resta per sempre (un potere e un difetto).</p></details>`;
    return h + '</div>';
  }
  function vLog() {
    const V = APP.V;
    return `<details class="pan" ${APP.logAperto ? 'open' : ''} id="logd"><summary>Diario della corsa</summary><ul class="log">${V.log.slice().reverse().slice(0, 40).map((l) => `<li class="${esc(l.tono)}">${esc(l.txt)}</li>`).join('')}</ul></details>`;
  }
  function vFine() {
    const V = APP.V, w = gioc(V.vincitore);
    const ord = V.giocatori.slice().sort((a, b) => b.strato - a.strato);
    return `<div class="pan hero" style="text-align:center"><img class="hero-img" src="${esc(imgUrl(guard().img))}" alt=""><div class="hero-tx"><h1>${esc(w?.nome)}</h1><p>ha abbattuto ${esc(guard().nome)} ed è sceso nel Baratro.${V.vincitore === V.io ? ' Hai vinto la corsa.' : ''}</p><p class="mut sm">Caldrith Venn sorride. Il desiderio ha sempre un prezzo.</p></div></div>
      <div class="pan"><div class="tit">Classifica</div>${ord.map((g, i) => `<div class="row sp" style="padding:5px 0;border-bottom:1px solid #222"><span>${i + 1}. <b>${esc(g.nome)}</b></span><span class="sm mut">strato ${g.strato}${g.stigmi.length ? ' · ' + g.stigmi.length + (g.stigmi.length === 1 ? ' Stigma' : ' Stigmi') : ''}</span></div>`).join('')}</div>
      ${vLog()}<button class="bt sang full" data-a="esci">Torna all'inizio</button>`;
  }
  function vGioco() {
    const V = APP.V, me = io();
    if (!me) return `<div class="pan"><p>Questa partita è già iniziata senza di te.</p><button class="bt leg full" data-a="esci">Esci</button></div>`;
    return `${vRivali()}${vDiscesa()}${V.scontro ? vScontro() : vTurno()}${vMano()}${vLog()}
      <div class="row sp" style="margin:8px 2px"><span class="xs mut">Tavolo ${esc(APP.codice)}${APP.tipo ? ' · ' + esc(APP.tipo) : ''} · mazzo Soglie ${V.mazzi.soglie} · Reliquiari ${V.mazzi.reliquiari}</span><button class="bt pic leg" data-a="esci">Esci</button></div>`;
  }

  function aiutoRete() {
    const e = NET.ultimoErrore;
    if (e === 'tavolo') return '<p class="sm mut">Controlla il codice. Chi ha aperto il tavolo deve tenere la pagina aperta e lo schermo acceso.</p>';
    if (e === 'reti') return '<p class="sm mut">Il tavolo c\'è, ma le due reti non lasciano passare il collegamento' + (NET.haRelay ? ' nemmeno tramite il relay' : '') + '. Mettete i telefoni sulla stessa rete Wi-Fi, oppure fate aprire il tavolo a chi è in Wi-Fi e riprovate.</p>';
    if (e === 'rete') return '<p class="sm mut">Questo telefono non riesce a raggiungere internet. Controlla Wi-Fi o dati e riprova.</p>';
    return '<p class="sm mut">Chi ha aperto il tavolo deve avere la pagina aperta e lo schermo acceso.</p>';
  }
  function bannerRete() {
    if (APP.mode !== 'client' || APP.statoOk !== false || !APP.V) return '';
    return `<div class="pan" style="border-color:var(--sangl)"><b>Collegamento perso.</b> <span class="sm">${esc(APP.statoTxt || '')}</span>${aiutoRete()}<button class="bt lum full" data-a="riprova">Riprova ora</button></div>`;
  }
  function render() {
    const keep = {}; ['nome', 'jc'].forEach((k) => { const e = document.getElementById(k); if (e) keep[k] = e.value; });
    const sx = window.scrollX, sy = window.scrollY;
    const manoScroll = document.querySelector('.mano')?.scrollLeft || 0;
    let h;
    if (APP.mode === 'home') h = vHome();
    else if (!APP.V) h = `<div class="pan"><div class="tit">Tavolo ${esc(APP.codice)}</div><p>${esc(APP.statoTxt || 'Collegamento…')}</p>${aiutoRete()}<div class="grid2 mt"><button class="bt lum" data-a="riprova">Riprova ora</button><button class="bt leg" data-a="esci">Annulla</button></div></div>`;
    else if (APP.V.fase === 'lobby') h = vLobby();
    else if (APP.V.fase === 'fine') h = vFine();
    else h = vGioco();
    if (APP.V && APP.V.fase !== 'lobby') h = bannerRete() + h;
    $('#app').innerHTML = h; APP.pulsa = false;
    const au = $('#audio'); if (au) au.classList.toggle('off', !(SFX && SFX.on));
    for (const k in keep) { const e = document.getElementById(k); if (e && keep[k]) e.value = keep[k]; }
    const m = document.querySelector('.mano'); if (m) m.scrollLeft = manoScroll;
    window.scrollTo(sx, sy);
    aggiornaTimer();
  }
  function aggiornaTimer() {
    const V = APP.V, b = document.getElementById('timer');
    if (!V || !V.finestra || !b) return;
    const resta = Math.max(0, V.finestra.restaMs - (Date.now() - (V.ricevutaIl || Date.now())));
    b.style.width = (resta / K.FINESTRA_MS * 100) + '%';
  }
  setInterval(aggiornaTimer, 200);
  // Tipo di collegamento (diretto o via relay), per capire come stanno andando le reti
  setInterval(async () => {
    if (NET.LOCALE || APP.mode === 'home' || !NET.tipo) return;
    try { const t = await NET.tipo(); const arr = [].concat(t || []); const txt = !arr.length ? '' : arr.includes('relay') ? (APP.mode === 'host' ? arr.filter((x) => x === 'relay').length + ' via relay' : 'via relay') : 'diretto';
      if (txt !== APP.tipo) { APP.tipo = txt; window.SQ_VSUI.tipo = txt; } } catch (e) {}
  }, 4000);

  /* ---------- eventi ---------- */
  document.addEventListener('toggle', (e) => { if (e.target.id === 'logd') APP.logAperto = e.target.open; if (e.target.id === 'aiutod') APP.aiutoAperto = { n: +e.target.dataset.n, open: e.target.open }; }, true);
  document.addEventListener('change', (e) => {
    if (e.target.id === 'aiuto-a') APP.aiuto.a = e.target.value;
    if (e.target.id === 'aiuto-p') APP.aiuto.premio = +e.target.value;
  });
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
    const a = el.dataset.a, v = el.dataset.v;
    if (a !== 'sel') e.stopPropagation();
    switch (a) {
      case 'apri': return apri(codice());
      case 'riprendi': return apri(LS.get('host') || codice(), LS.get('tavolo'));
      case 'entra': { const c = (document.getElementById('jc')?.value || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length !== 4) return toast('Il codice ha 4 caratteri'); return entra(c); }
      case 'esci': return esci();
      case 'riprova': stato('Riprovo…', null); try { NET.riprova(); } catch (x) {} return;
      case 'bot': { const r = APP.sess.aggiungiBot(); if (r) toast(r); return; }
      case 'togli_bot': return APP.sess.togliBot(v);
      case 'inizia': return manda({ type: 'inizia' });
      case 'sel': {
        if (e.target.closest('button')) return;
        APP.sel = APP.sel === v ? null : v; return render();
      }
      case 'pegno_auto': { const me = io(), troppe = me.mano.length - K.MANO_MAX; APP.pegno = new Set(me.mano.slice().sort((x, y) => K.pregio(x) - K.pregio(y)).slice(0, troppe)); return render(); }
      case 'varca': return manda({ type: 'varca' });
      case 'fruga': return manda({ type: 'fruga' });
      case 'guardiano': return manda({ type: 'guardiano' });
      case 'fine': APP.pegno.clear(); return manda({ type: 'fine' });
      case 'pegno': { const u = [...APP.pegno]; APP.pegno.clear(); return manda({ type: 'pegno', uids: u }); }
      case 'pegno_sel': if (APP.pegno.has(v)) APP.pegno.delete(v); else APP.pegno.add(v); APP.sel = null; return render();
      case 'compra': return manda({ type: 'compra_strato' });
      case 'stigma': return manda({ type: 'abbraccia_stigma' });
      case 'meglio': { APP.sel = null; for (const u of meglio()) manda({ type: 'equipaggia', uid: u }); return; }
      case 'equip': APP.sel = null; return manda({ type: 'equipaggia', uid: v });
      case 'togli': return manda({ type: 'togli', uid: v });
      case 'vendi': APP.sel = null; return manda({ type: 'vendi', uid: v });
      case 'usa': APP.sel = null; return manda({ type: 'usa', uid: v });
      case 'sfida': APP.sel = null; return manda({ type: 'sfida', uid: v });
      case 'sussurro': { const [u, t] = v.split('|'); APP.sel = null; return manda({ type: 'sussurro', uid: u, a: t }); }
      case 'furto': { const [u, t] = v.split('|'); APP.sel = null; return manda({ type: 'furto', uid: u, a: t }); }
      case 'gioca': APP.sel = null; return manda({ type: 'gioca', uid: v });
      case 'gioca_lato': { const [u, l] = v.split('|'); APP.sel = null; return manda({ type: 'gioca', uid: u, lato: l }); }
      case 'gioca_i': { const [u, i] = v.split('|'); APP.sel = null; return manda({ type: 'gioca', uid: u, i: +i }); }
      case 'passo': return manda({ type: 'passo' });
      case 'patto_si': return manda({ type: 'rispondi_patto', si: true });
      case 'patto_no': return manda({ type: 'rispondi_patto', si: false });
      case 'aiuto': { const t = document.getElementById('aiuto-a')?.value, p = +(document.getElementById('aiuto-p')?.value || 1); APP.aiuto = { a: t, premio: p }; return manda({ type: 'chiedi_aiuto', a: t, premio: p }); }
    }
  });
  document.addEventListener('pointerdown', () => { try { SFX && SFX.sblocca(); } catch (e) {} }, { once: true, capture: true });
  $('#audio').addEventListener('click', () => { if (!SFX) return; SFX.on = !SFX.on; if (!SFX.on) APP.amb = null; render(); });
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
