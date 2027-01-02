/* Il Baratro — arredi presi da scansioni vere, spenti di norma. Le caselle piene le decide sempre mapgen; se i file mancano lo strato resta quello di sempre.
   ?polyhaven  Corvenne con i pezzi Poly Haven: CC0, si possono pubblicare. Li rifà scripts/arredi3d/cuoci_polyhaven.py
   ?megascans  Dolmor con i pezzi Megascans (Fab, Standard License): i file stanno in megascans/, fuori dal repo e dalla demo perché la licenza
               non permette di ridistribuirli. Li rifà grafica/strumenti/megascans/cuoci.py */
(function (root) {
  'use strict';
  const CARTELLA = 'megascans/';
  const VERSIONE = '20261229b';
  /* strato → { chiede: parametro che lo accende, cartella, suoli: suolo diverso dal solito, con la forma di SUOLI in js/materiali4.js,
     restano: gli arredi di sempre che le scansioni non hanno } */
  const LUOGHI = {
    2: { chiede: 'polyhaven', cartella: 'art/arredi/polyhaven/', suoli: null, restano: /^(gabbia|lucciole|canne|frutti|erba)$/ },
    3: { chiede: 'megascans', cartella: CARTELLA, suoli: { suolo: [CARTELLA + 'suolo_vulcanico', CARTELLA + 'suolo_muschio'], passo: [3.6, 4.4] }, restano: /^(lume|orlo|lanterna_curva|ponte_rotto|picchetti|corda)$/ }
  };

  function attivo(search, strato) {
    const v = LUOGHI[strato] ? new URLSearchParams(search || '').get(LUOGHI[strato].chiede) : null;
    return v !== null && v !== '0';
  }
  const suoli = (search, strato) => (attivo(search, strato) ? LUOGHI[strato].suoli : null);
  const unisci = (mega, base, strato) => ({ quanti: mega.length, modelli: [...mega, ...base.filter((m) => LUOGHI[strato].restano.test(m.n))] });
  /* i posti delle scansioni e quelli dei vecchi arredi, ognuno con i numeri della sua lista */
  const spartisci = (posti, quanti) => [posti.filter((p) => p.m < quanti), posti.filter((p) => p.m >= quanti).map((p) => ({ ...p, m: p.m - quanti }))];

  /* alberi e ponti hanno bisogno di terra sotto: quelli finiti sul vuoto si tolgono. Le rocce scendono fin giù e restano */
  const SUL_VUOTO = -1;
  const conTerra = (posti, modelli) => posti.filter((p) => !(p.y < SUL_VUOTO && /^(albero|ceppo|ponte|lanterna|tronco)/.test(modelli[p.m].n)));

  /* crepe a terra: solo figura, su caselle libere */
  function crepe(mappa, modelli) {
    const m = modelli.findIndex((x) => x.uso === 'crepa'), out = [];
    if (m < 0) return out;
    const sorte = (x, y, k) => { const s = Math.sin((x + 1) * 12.9898 + (y + 1) * 78.233 + k * 37.719) * 43758.5453; return s - Math.floor(s); };
    for (let y = 0; y < mappa.rows; y++) for (let x = 0; x < mappa.cols; x++) {
      if (mappa.celle[y][x] !== 0 || sorte(x, y, 1) > 0.07) continue;
      out.push({ m, uso: 'crepa', x: x - (mappa.cols - 1) / 2, z: y - (mappa.rows - 1) / 2, y: 0, r: sorte(x, y, 2) * 6.283, s: 0.75 + sorte(x, y, 3) * 0.2 });
    }
    return out;
  }

  /* quattro riquadri grigi (sopra normale x e y, sotto ruvidezza e ombra) → r, g normale, b ruvidezza, a ombra. Riga 0 in basso, come le uv */
  function ricomponi(px, lato) {
    const fuori = new Uint8Array(lato * lato * 4), w = lato * 2;
    for (let y = 0; y < lato; y++) for (let x = 0; x < lato; x++) {
      const da = (lato - 1 - y) * w + x, a = (y * lato + x) * 4;
      [da, da + lato, da + lato * w, da + lato * w + lato].forEach((i, k) => { fuori[a + k] = px[i * 4]; });
    }
    return fuori;
  }
  function trama(THREE, img) {
    const lato = img.width / 2, c = document.createElement('canvas');
    c.width = c.height = img.width;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const t = new THREE.DataTexture(ricomponi(g.getImageData(0, 0, img.width, img.width).data, lato), lato, lato, THREE.RGBAFormat);
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    return t;
  }

  const pronti = {}, attese = {};
  const chiave = (strato, leggero) => strato + 'mega' + (leggero ? 'b' : '');
  const indirizzo = (strato, leggero) => LUOGHI[strato].cartella + 'strato_' + String(strato + 1).padStart(2, '0') + (leggero ? 'b' : '') + '.js?v=' + VERSIONE;
  const immagine = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('immagine degli arredi scansionati rotta')); i.src = src; });
  function scarica(strato, leggero) {
    const k = chiave(strato, leggero), dati = () => root.SQ_ARREDI_DATI && root.SQ_ARREDI_DATI[k];
    if (dati()) return Promise.resolve(dati());
    return new Promise((ok, no) => {
      const el = document.createElement('script');
      el.src = indirizzo(strato, leggero);
      el.onload = () => (dati() ? ok(dati()) : no(new Error('file degli arredi scansionati vuoto')));
      el.onerror = () => no(new Error('file degli arredi scansionati assenti: vedi js/megascans.js'));
      document.head.appendChild(el);
    });
  }
  /* un kit come quello di arredi3d, con in più { quanti, base, rilievo }. leggero: telefoni e qualità bassa */
  function carica(strato, leggero) {
    const k = chiave(strato, leggero), A = root.SQ_ARREDI3D;
    if (attese[k]) return attese[k];
    attese[k] = A.carica(strato).then((base) => scarica(strato, leggero).then(async (d) => {
      const [atlante, rilievo] = await Promise.all([immagine(d.atlante), immagine(d.rilievo)]);
      const u = unisci(A.sciogli(d), base.modelli, strato);
      delete root.SQ_ARREDI_DATI[k];
      return { ...u, atlante, pavimento: base.pavimento, rilievo, base };
    }).catch((e) => { root.console.warn(e.message); return base; })).then((kit) => (pronti[k] = kit));
    attese[k].catch(() => { delete attese[k]; });
    return attese[k];
  }

  const API = { LUOGHI, attivo, suoli, indirizzo, unisci, spartisci, conTerra, crepe, ricomponi, trama, carica, pronto: (strato, leggero) => pronti[chiave(strato, leggero)] || null };
  if (typeof module !== 'undefined') module.exports = API;
  else root.SQ_MEGASCANS = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
