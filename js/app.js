/* Il Baratro installato: installazione, aggiornamenti e versioni diverse allo stesso tavolo.
   Attivo solo nella demo pubblicata: window.SQ_VERSIONE e l'elenco in sw.js li scrive scripts/app-installabile.py. */
(function (root) {
  const ATTESA_CONTROLLO = 2500, ATTESA_SCARICO = 20000, NASCOSTO_A_LUNGO = 600000, MAX_FALLITI = 3;

  /* ---------- decisioni (senza browser, provate in test/app.test.js) ---------- */
  /* la versione dell'altro telefono: 'avanti', 'indietro' o null se si gioca con lo stesso codice o non si sa */
  function confronta(mia, altra) {
    if (!mia || !altra || !altra.v || mia.codice === altra.codice || mia.v === altra.v) return null;
    return altra.v > mia.v ? 'avanti' : 'indietro';
  }
  /* tornati in primo piano: si può ricaricare adesso? */
  const siPuo = ({ casa, scrive, nascostoMs }) => !scrive && (casa || nascostoMs >= NASCOSTO_A_LUNGO);
  /* come si installa qui: 'finestra' (la apre il browser), 'iphone', 'mac', 'menu' o null se è già installato */
  function comeInstallare({ installato, finestra, ua = '', tocchi = 0 }) {
    if (installato) return null;
    if (finestra) return 'finestra';
    if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && tocchi > 1)) return 'iphone';
    if (/Macintosh/.test(ua) && /Safari\//.test(ua) && !/Chrom|Firefox|Edg/.test(ua)) return 'mac';
    return 'menu';
  }
  const A = { confronta, siPuo, comeInstallare, pronto: null, contesto: () => ({ casa: true }), prima() {} };
  if (typeof module !== 'undefined' && module.exports) { module.exports = A; return; }
  root.SQ_APP = A;

  const VER = root.SQ_VERSIONE, doc = root.document, nav = root.navigator, Q = new URLSearchParams(root.location.search);
  const attivo = !!VER && 'serviceWorker' in nav && !Q.has('demo');
  const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
  const leggi = (dove, k) => { try { return root[dove].getItem(k); } catch (e) { return null; } };
  const scrivi = (dove, k, v) => { try { v == null ? root[dove].removeItem(k) : root[dove].setItem(k, v); } catch (e) {} };

  /* ---------- avviso in basso ---------- */
  function avviso(testo, bottone, fai) {
    let e = doc.getElementById('agg');
    if (!testo) { e?.remove(); return; }
    if (!e) { e = doc.createElement('div'); e.id = 'agg'; e.setAttribute('role', 'status'); doc.body.appendChild(e); }
    e.textContent = '';
    const p = doc.createElement('p'); p.textContent = testo; e.appendChild(p);
    if (bottone) {
      const b = doc.createElement('button'); b.type = 'button'; b.className = 'bt'; b.textContent = bottone; b.addEventListener('click', fai);
      const x = doc.createElement('button'); x.type = 'button'; x.className = 'agg-dopo'; x.textContent = 'Dopo'; x.addEventListener('click', () => avviso());
      e.append(b, x);
    }
  }

  /* ---------- aggiornamento ---------- */
  let reg = null, ricarico = false;
  async function ricarica() {
    if (ricarico) return; ricarico = true;
    try { A.prima(); } catch (e) {}
    /* senza copia installata la pagina può arrivare vecchia dalla memoria del browser: la si rinfresca prima */
    if (!nav.serviceWorker?.controller) try { await fetch(root.location.pathname, { cache: 'reload' }); } catch (e) {}
    root.location.reload();
  }
  const finito = (w) => new Promise((ok) => {
    const g = () => { if (w.state === 'installed' || w.state === 'activated') ok(true); else if (w.state === 'redundant') ok(false); };
    w.addEventListener('statechange', g); g();
  });
  /* c'è una versione nuova tutta scaricata? Aspetta lo scarico; false se non c'è, se manca la rete o se è incompleta */
  async function versioneNuova(inizia = () => {}) {
    if (!reg) return false;
    if (reg.waiting) return true;
    try { await reg.update(); } catch (e) { if (!reg.installing) return !!reg.waiting; }
    if (reg.waiting) return true;
    if (!reg.installing || !nav.serviceWorker.controller) return false;
    inizia();
    const ok = await finito(reg.installing);
    if (ok) { scrivi('localStorage', 'sq_agg_falliti', null); return true; }
    const n = (+leggi('localStorage', 'sq_agg_falliti') || 0) + 1; scrivi('localStorage', 'sq_agg_falliti', n);
    if (n >= MAX_FALLITI) await sgancia();
    return false;
  }
  /* via d'uscita: l'aggiornamento non riesce più, si butta la copia e si torna alla rete */
  async function sgancia() {
    scrivi('localStorage', 'sq_agg_falliti', null);
    await reg.unregister();
    for (const k of await caches.keys()) if (k.startsWith('baratro-v2-')) await caches.delete(k);
    reg = null;
  }
  async function applica() {
    const w = reg?.waiting;
    if (!w) return ricarica();
    const passato = new Promise((ok) => nav.serviceWorker.addEventListener('controllerchange', ok, { once: true }));
    w.postMessage('passa'); await Promise.race([passato, dorme(4000)]);
    return ricarica();
  }

  /* all'avvio: prima di sedersi al tavolo si guarda se c'è una versione nuova */
  async function avvio() {
    const aveva = !!nav.serviceWorker.controller;
    try { reg = await nav.serviceWorker.register('sw.js'); } catch (e) { return; }
    if (!aveva) return;
    let scarico = false, scaduto = false;
    const nuova = versioneNuova(() => { scarico = true; if (!scaduto) avviso('Aggiorno il gioco…'); });
    let esito = await Promise.race([nuova, dorme(ATTESA_CONTROLLO).then(() => 'tardi')]);
    if (esito === 'tardi' && scarico) esito = await Promise.race([nuova, dorme(ATTESA_SCARICO).then(() => 'tardi')]);
    if (esito === true) { avviso('Aggiorno il gioco…'); await applica(); return new Promise(() => {}); } /* la pagina sta per ricaricarsi: non ci si siede */
    scaduto = true; avviso();
  }

  /* ---------- versioni al tavolo ---------- */
  let inCorso = false;
  async function raggiungi(v, testo) {
    if (inCorso || leggi('sessionStorage', 'sq_agg_verso') === v) return; /* già provato: si gioca così */
    inCorso = true; scrivi('sessionStorage', 'sq_agg_verso', v); avviso(testo);
    await Promise.race([versioneNuova(), dorme(ATTESA_SCARICO)]);
    await applica();
  }
  /* un ospite riceve lo stato da chi tiene il tavolo */
  A.tavolo = (ver) => { if (attivo && confronta(VER, ver) === 'avanti') raggiungi(ver.v, 'Il tavolo ha una versione più nuova del gioco: mi aggiorno e rientro.'); };
  /* chi tiene il tavolo sente la versione di un ospite */
  let avvisato = '';
  A.ospite = (ver) => {
    if (!attivo || confronta(VER, ver) !== 'avanti' || avvisato === ver.v || leggi('sessionStorage', 'sq_agg_verso') === ver.v) return;
    avvisato = ver.v;
    avviso('Un telefono al tavolo ha una versione più nuova del gioco. Aggiorna anche questo: pochi secondi, la partita riprende da qui.', 'Aggiorna', () => raggiungi(ver.v, 'Aggiorno il gioco…'));
  };

  /* ---------- installazione ---------- */
  let finestra = null;
  const installato = () => !!nav.standalone || ['fullscreen', 'standalone'].some((m) => root.matchMedia(`(display-mode: ${m})`).matches && !doc.fullscreenElement);
  A.modo = () => (VER ? comeInstallare({ installato: installato(), finestra: !!finestra, ua: nav.userAgent, tocchi: nav.maxTouchPoints }) : null);
  A.cambiato = () => {};
  root.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); finestra = e; A.cambiato(); });
  root.addEventListener('appinstalled', () => { finestra = null; nav.storage?.persist?.(); A.cambiato(); });
  const PASSI = {
    iphone: ['Tocca <b>Condividi</b>, il quadrato con la freccia. Se non lo vedi, è dentro i tre puntini.', 'Scegli <b>Aggiungi alla schermata Home</b>, poi <b>Aggiungi</b>.', 'Apri Il Baratro dalla nuova icona.'],
    mac: ['Nel menu <b>File</b> scegli <b>Aggiungi al Dock</b>.', 'Apri Il Baratro dal Dock.'],
    menu: ['Apri il menu del browser, di solito i tre puntini.', 'Scegli <b>Installa app</b> o <b>Aggiungi a schermata Home</b>.', 'Se la voce non c\'è, apri il gioco con Chrome o Edge.'],
  };
  /* salvataggio: testo della partita salvata su questo browser, se c'è */
  A.installa = async (salvataggio) => {
    const modo = A.modo();
    if (modo === 'finestra') { const f = finestra; finestra = null; f.prompt(); await f.userChoice; return A.cambiato(); }
    if (!modo) return;
    const d = doc.createElement('dialog'); d.id = 'installa'; d.setAttribute('aria-labelledby', 'installa-t');
    d.innerHTML = `<h2 id="installa-t">Installa il gioco</h2><ol>${PASSI[modo].map((x) => `<li>${x}</li>`).join('')}</ol>${modo === 'menu' ? '' : `<p>L'app ha una memoria sua. ${salvataggio ? 'Copia il salvataggio adesso e incollalo lì in «Carica un salvataggio».' : 'Le partite iniziate qui non passano da sole.'}</p>`}${modo === 'iphone' ? '<p>I link d\'invito aprono Safari: dall\'app entra al tavolo scrivendo il codice.</p>' : ''}<div class="installa-fondo">${salvataggio && modo !== 'menu' ? '<button type="button" class="bt" data-copia>Copia il salvataggio</button>' : ''}<button type="button" class="bt" data-chiudi>Ho capito</button></div>`;
    d.querySelector('[data-chiudi]').addEventListener('click', () => d.close());
    d.querySelector('[data-copia]')?.addEventListener('click', (e) => { const b = e.currentTarget; nav.clipboard?.writeText(salvataggio).then(() => { b.textContent = 'Copiato'; }, () => { b.textContent = 'Copia non riuscita'; }); });
    d.addEventListener('close', () => d.remove());
    doc.body.appendChild(d); d.showModal();
  };

  if (!attivo) return;
  if (installato()) nav.storage?.persist?.();
  A.pronto = avvio();
  /* il telefono tiene l'app aperta per giorni: si ricontrolla quando torna in primo piano */
  let nascosto = 0;
  doc.addEventListener('visibilitychange', async () => {
    if (doc.visibilityState === 'hidden') { nascosto = Date.now(); return; }
    const nascostoMs = nascosto ? Date.now() - nascosto : 0;
    if (!reg || inCorso || !siPuo({ ...A.contesto(), nascostoMs })) return;
    if (await versioneNuova() && siPuo({ ...A.contesto(), nascostoMs }) && doc.visibilityState === 'visible') { inCorso = true; avviso('Aggiorno il gioco…'); applica(); }
  });
})(typeof window !== 'undefined' ? window : globalThis);
