/* Il Baratro — come si muovono le figure dipinte dello scontro v4: respiro, passi, affondi, colpi subiti, poteri.
   Solo conti: il tempo entra, la posa esce. La figura è una lastra fitta di punti che si piega come un corpo (deforma);
   il tabellone (js/board3d.js) decide quando far partire i gesti e disegna. Nessuna regola di gioco passa di qui. */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2;
  const fra = (v, a, b) => Math.max(a, Math.min(b, v));
  const morbido = (u) => u * u * (3 - 2 * u);
  /* valore a metà strada tra i fotogrammi chiave [[t, v], ...]; prima e dopo resta fermo */
  function chiavi(t, k) {
    if (t <= k[0][0]) return k[0][1];
    for (let i = 1; i < k.length; i++) {
      if (t <= k[i][0]) return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * morbido((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]));
    }
    return k[k.length - 1][1];
  }

  /* avanti, lato, y: spostamento in caselle (avanti = verso il bersaglio del gesto); piega: quanto il busto si sporge;
     inclina: tutta la figura attorno ai piedi (radianti); alto: allungata o raccolta; passo: -1..1, quale piede è alzato;
     respiro: quanto si solleva il petto */
  const FERMA = { avanti: 0, lato: 0, y: 0, piega: 0, inclina: 0, alto: 1, passo: 0, respiro: 0 };
  const somma = (...p) => p.reduce((s, q) => {
    for (const k in q) s[k] = k === 'alto' ? s.alto * q.alto : s[k] + q[k];
    return s;
  }, { ...FERMA });

  /* seme: ognuno respira per conto suo */
  const respiro = (ms, seme = 0) => {
    const f = Math.sin((ms / 3400) * TAU + seme * 2.4);
    return { respiro: 0.013 * f, piega: 0.012 * Math.sin((ms / 5200) * TAU + seme * 1.7) };
  };

  /* ms: tempo di una casella; passi: quanti passi ci stanno. u di cammina() = un passo destro e uno sinistro */
  const ANDATURE = {
    passo: { ms: 300, tetto: 2300, passi: 1.35, piega: 0.06, alto: 1, salto: 0.04 },
    scatto: { ms: 170, tetto: 1400, passi: 1.05, piega: 0.2, alto: 0.97, salto: 0.08 },
    disimpegno: { ms: 260, tetto: 1800, passi: 1.5, piega: -0.07, alto: 0.93, salto: 0.03 },
    spinta: { ms: 210, tetto: 420, passi: 0, piega: -0.16, alto: 0.93, salto: 0 }
  };
  const durata = (caselle, andatura) => { const a = ANDATURE[andatura] || ANDATURE.passo; return caselle > 0 ? Math.min(caselle * a.ms + (a.passi ? 140 : 0), a.tetto) : 0; };

  /* La strada a terra: dai centri delle caselle a una linea che curva, senza spigoli. Restituisce i punti con la distanza percorsa.
     Si passa sempre a meno di mezza casella dal centro: chi gira attorno a una cassa non ci entra dentro. */
  function strada(punti) {
    const p = punti.filter((q, i) => !i || Math.hypot(q.x - punti[i - 1].x, q.z - punti[i - 1].z) > 1e-6);
    const out = [{ x: p[0].x, z: p[0].z, d: 0 }];
    const metti = (x, z) => { const u = out[out.length - 1], l = Math.hypot(x - u.x, z - u.z); if (l > 1e-6) out.push({ x, z, d: u.d + l }); };
    for (let i = 1; i < p.length - 1; i++) {
      const a = { x: (p[i - 1].x + p[i].x) / 2, z: (p[i - 1].z + p[i].z) / 2 }, b = { x: (p[i].x + p[i + 1].x) / 2, z: (p[i].z + p[i + 1].z) / 2 };
      for (let k = 0; k <= 8; k++) { const t = k / 8, r = 1 - t; metti(r * r * a.x + 2 * r * t * p[i].x + t * t * b.x, r * r * a.z + 2 * r * t * p[i].z + t * t * b.z); }
    }
    metti(p[p.length - 1].x, p[p.length - 1].z);
    return out;
  }
  /* parte piano, va, si ferma piano: t e risultato da 0 a 1; r = quanta parte del tempo serve per prendere velocità */
  function andamento(t, r = 0.2) {
    const u = fra(t, 0, 1);
    if (u < r) return (u * u) / (2 * r * (1 - r));
    if (u > 1 - r) return 1 - ((1 - u) * (1 - u)) / (2 * r * (1 - r));
    return (u - r / 2) / (1 - r);
  }
  /* dove si è dopo d caselle di strada, e in che direzione si va */
  function sullaStrada(s, d) {
    if (s.length < 2) return { x: s[0].x, z: s[0].z, dx: 0, dz: 0 };
    let i = 1;
    while (i < s.length - 1 && s[i].d < d) i++;
    const a = s[i - 1], b = s[i], l = b.d - a.d, f = fra((d - a.d) / l, 0, 1);
    return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f, dx: (b.x - a.x) / l, dz: (b.z - a.z) / l };
  }
  /* numero intero di passi: si parte e si arriva con i due piedi a terra */
  const quantiPassi = (caselle, andatura) => { const a = ANDATURE[andatura] || ANDATURE.passo; return a.passi ? Math.max(1, Math.round(caselle * a.passi)) : 0; };
  function cammina(u, andatura) {
    const a = ANDATURE[andatura] || ANDATURE.passo, f = Math.sin(u * TAU);
    return { passo: f, y: a.salto * Math.abs(f), piega: a.piega, inclina: 0.035 * f, alto: a.alto };
  }

  const GESTI = {
    /* si raccoglie, scatta sul bersaglio, resta un attimo nel colpo, torna */
    affondo: { ms: 640, colpo: 0.4, posa: (t) => ({ avanti: chiavi(t, [[0, 0], [0.26, -0.13], [0.4, 0.46], [0.56, 0.4], [1, 0]]), piega: chiavi(t, [[0, 0], [0.26, -0.17], [0.4, 0.24], [0.56, 0.18], [1, 0]]), alto: chiavi(t, [[0, 1], [0.26, 0.93], [0.4, 1.03], [1, 1]]), passo: chiavi(t, [[0.2, 0], [0.36, 0.9], [0.5, 0], [1, 0]]) }) },
    /* il critico: carica più a lungo, entra più a fondo e resta piantato nel colpo */
    colpaccio: { ms: 1000, colpo: 0.46, posa: (t) => ({ avanti: chiavi(t, [[0, 0], [0.34, -0.26], [0.46, 0.62], [0.68, 0.56], [1, 0]]), piega: chiavi(t, [[0, 0], [0.34, -0.26], [0.46, 0.36], [0.68, 0.3], [1, 0]]), alto: chiavi(t, [[0, 1], [0.22, 0.9], [0.36, 1.1], [0.46, 0.97], [1, 1]]), y: chiavi(t, [[0.22, 0], [0.38, 0.2], [0.46, 0], [1, 0]]), passo: chiavi(t, [[0.26, 0], [0.4, 1], [0.5, 0], [1, 0]]) }) },
    /* il colpo d'ascia dei corpi 3D veri: qui solo quanto avanza il corpo, il resto lo fa js/corpo3d.js */
    colpo3d: { ms: 1500, colpo: 560 / 1500, posa: (t) => ({ avanti: 0.4 * chiavi(t * 1500, [[0, 0], [170, -0.05], [380, -0.08], [470, 0.45], [560, 1], [1020, 0.98], [1400, 0], [1500, 0]]) }) },
    /* tiro e magia dei corpi 3D: da fermi, più lunghi perché si vedano caricare; le pose sono in js/colpi3d.js */
    tiro3d: { ms: 1300, colpo: 0.5, posa: () => ({}) },
    magia3d: { ms: 1100, colpo: 0.5, posa: () => ({}) },
    /* i corpi 3D veri quando vengono colpiti: arretrano di un passo, tengono, tornano (i piedi li mette js/corpo3d.js) */
    preso3d: { ms: 900, posa: (t) => ({ avanti: chiavi(t * 900, [[0, 0], [60, 0.13], [170, 0.24], [260, 0.25], [590, 0.23], [800, 0], [900, 0]]) }) },
    /* di punta: raccolta breve, tutto il corpo dietro la lama, rientro svelto */
    stoccata: { ms: 560, colpo: 0.42, posa: (t) => ({ avanti: chiavi(t, [[0, 0], [0.27, -0.12], [0.42, 0.52], [0.54, 0.46], [1, 0]]), piega: chiavi(t, [[0, 0], [0.27, -0.08], [0.42, 0.3], [0.54, 0.24], [1, 0]]), alto: chiavi(t, [[0, 1], [0.27, 0.9], [0.42, 0.95], [1, 1]]), passo: chiavi(t, [[0.22, 0], [0.38, 1], [0.52, 0.2], [1, 0]]) }) },
    /* mazza, ascia, martello: si alza tutto indietro, poi cala con il peso e resta giù un attimo */
    calata: { ms: 820, colpo: 0.5, posa: (t) => ({ avanti: chiavi(t, [[0, 0], [0.34, -0.16], [0.5, 0.4], [0.68, 0.36], [1, 0]]), piega: chiavi(t, [[0, 0], [0.34, -0.26], [0.5, 0.36], [0.68, 0.32], [1, 0]]), alto: chiavi(t, [[0, 1], [0.34, 1.1], [0.5, 0.9], [0.68, 0.92], [1, 1]]), y: chiavi(t, [[0.16, 0], [0.36, 0.07], [0.5, 0], [1, 0]]), passo: chiavi(t, [[0.28, 0], [0.44, 0.9], [0.52, 0], [1, 0]]) }) },
    /* giavellotto, lancia, pugnale tirato: carica indietro, un passo avanti e tutto il corpo segue il braccio */
    lancio: { ms: 780, colpo: 0.5, posa: (t) => ({ avanti: chiavi(t, [[0, 0], [0.34, -0.2], [0.5, 0.26], [0.66, 0.3], [1, 0]]), piega: chiavi(t, [[0, 0], [0.34, -0.3], [0.5, 0.2], [0.64, 0.32], [1, 0]]), alto: chiavi(t, [[0, 1], [0.34, 1.03], [0.5, 1.02], [0.66, 0.94], [1, 1]]), passo: chiavi(t, [[0.26, 0], [0.42, 1], [0.54, 0], [1, 0]]) }) },
    /* tutte e due le mani contro il petto dell'altro */
    spintone: { ms: 620, colpo: 0.4, posa: (t) => ({ avanti: chiavi(t, [[0, 0], [0.24, -0.1], [0.4, 0.42], [0.62, 0.4], [1, 0]]), piega: chiavi(t, [[0, 0], [0.24, -0.1], [0.4, 0.28], [0.62, 0.3], [1, 0]]), alto: chiavi(t, [[0, 1], [0.24, 0.88], [0.4, 0.96], [1, 1]]), passo: chiavi(t, [[0.2, 0], [0.34, 1], [0.48, 0], [1, 0]]) }) },
    /* tende, tiene, lascia andare: il rinculo è all'indietro */
    tiro: { ms: 620, colpo: 0.5, posa: (t) => ({ avanti: chiavi(t, [[0, 0], [0.44, -0.05], [0.54, -0.15], [1, 0]]), piega: chiavi(t, [[0, 0], [0.44, -0.12], [0.54, 0.05], [1, 0]]), alto: chiavi(t, [[0, 1], [0.44, 1.03], [0.6, 0.97], [1, 1]]) }) },
    /* si solleva con la magia, poi la scaglia */
    magia: { ms: 760, colpo: 0.52, posa: (t) => ({ avanti: chiavi(t, [[0, 0], [0.4, -0.06], [0.52, 0.14], [1, 0]]), y: chiavi(t, [[0, 0], [0.42, 0.09], [0.6, 0], [1, 0]]), piega: chiavi(t, [[0, 0], [0.42, -0.12], [0.52, 0.18], [1, 0]]), alto: chiavi(t, [[0, 1], [0.42, 1.07], [0.56, 0.98], [1, 1]]) }) },
    /* avanti = dalla parte opposta a chi colpisce */
    contraccolpo: { ms: 640, posa: (t) => ({ avanti: chiavi(t, [[0, 0], [0.14, 0.3], [0.42, 0.22], [1, 0]]), piega: chiavi(t, [[0, 0], [0.12, 0.26], [0.42, 0.1], [0.68, -0.04], [1, 0]]), alto: chiavi(t, [[0, 1], [0.14, 0.92], [0.5, 0.97], [1, 1]]), y: chiavi(t, [[0, 0], [0.1, 0.05], [0.24, 0], [1, 0]]) }) },
    /* il colpo va a vuoto: si butta di lato e torna in guardia */
    scarto: { ms: 760, posa: (t) => ({ lato: chiavi(t, [[0, 0], [0.22, 0.5], [0.56, 0.46], [1, 0]]), avanti: chiavi(t, [[0, 0], [0.22, 0.16], [0.56, 0.14], [1, 0]]), piega: chiavi(t, [[0, 0], [0.18, 0.28], [0.5, 0.1], [1, 0]]), alto: chiavi(t, [[0, 1], [0.18, 0.78], [0.55, 0.93], [1, 1]]) }) },
    /* l'armatura o lo scudo ferma il colpo: si pianta incontro all'attacco, regge l'urto e respinge */
    parata: { ms: 760, posa: (t) => ({ avanti: chiavi(t, [[0, 0], [0.16, -0.14], [0.24, 0.05], [0.5, 0.03], [0.68, -0.12], [1, 0]]), piega: chiavi(t, [[0, 0], [0.16, -0.2], [0.24, -0.08], [0.5, -0.1], [0.68, -0.22], [1, 0]]), alto: chiavi(t, [[0, 1], [0.16, 0.86], [0.24, 0.82], [0.5, 0.86], [0.68, 1.04], [1, 1]]), inclina: 0 }) },
    scatto: { ms: 520, posa: (t) => ({ alto: chiavi(t, [[0, 1], [0.4, 0.82], [0.62, 1.07], [1, 1]]), piega: chiavi(t, [[0, 0], [0.4, 0.16], [0.7, 0.08], [1, 0]]), y: chiavi(t, [[0.4, 0], [0.62, 0.1], [0.85, 0], [1, 0]]) }) },
    disimpegno: { ms: 560, posa: (t) => ({ avanti: chiavi(t, [[0, 0], [0.34, -0.3], [0.6, -0.24], [1, 0]]), y: chiavi(t, [[0, 0], [0.18, 0.11], [0.36, 0], [1, 0]]), piega: chiavi(t, [[0, 0], [0.3, -0.16], [1, 0]]), alto: chiavi(t, [[0, 1], [0.36, 0.9], [1, 1]]) }) },
    schivata: { ms: 520, posa: (t) => ({ alto: chiavi(t, [[0, 1], [0.4, 0.86], [1, 1]]), lato: chiavi(t, [[0, 0], [0.3, -0.12], [0.65, 0.1], [1, 0]]) }) },
    /* un potere: si raccoglie e si alza */
    potere: { ms: 860, posa: (t) => ({ alto: chiavi(t, [[0, 1], [0.24, 0.9], [0.5, 1.1], [0.72, 1.05], [1, 1]]), y: chiavi(t, [[0.24, 0], [0.5, 0.08], [0.8, 0], [1, 0]]), piega: chiavi(t, [[0, 0], [0.24, 0.1], [0.5, -0.1], [1, 0]]) }) },
    furia: { ms: 980, posa: (t) => ({ alto: chiavi(t, [[0, 1], [0.24, 0.86], [0.42, 1.13], [0.8, 1.08], [1, 1]]), piega: chiavi(t, [[0, 0], [0.24, 0.18], [0.42, -0.14], [0.8, -0.1], [1, 0]]), lato: t > 0.36 && t < 0.86 ? 0.025 * Math.sin(t * 95) : 0 }) }
  };
  /* posa del gesto a t (0..1): agli estremi è sempre la posa ferma, così i gesti si attaccano senza scatti */
  const gesto = (nome, t) => (t <= 0 || t >= 1 || !GESTI[nome] ? { ...FERMA } : somma(GESTI[nome].posa(t)));

  /* chi ha scelto Schivata resta basso e mobile finché non ritocca a lui */
  const guardia = (ms, seme = 0) => {
    const f = Math.sin((ms / 1150) * TAU + seme);
    return { alto: 0.94 + 0.012 * Math.cos((ms / 575) * TAU + seme), lato: 0.045 * f, inclina: -0.05 * f, passo: 0.35 * f };
  };

  /* un punto (x,y) della lastra, piedi nell'origine, H = altezza della figura; dir = da che parte si sporge (-1 o 1) */
  function piegaPunto(x, y, H, L, p, dir) {
    const h = fra(y / H, 0, 1.2), stretto = 1 / Math.sqrt(p.alto);
    let X = x * stretto, Y = y * p.alto;
    X += dir * p.piega * H * Math.pow(h, 1.6);
    Y -= Math.abs(p.piega) * 0.25 * H * h * h; // chi si piega si abbassa: niente gomma
    Y += p.respiro * H * morbido(fra((h - 0.25) / 0.45, 0, 1));
    if (p.passo && h < 0.42) {
      const giu = 1 - h / 0.42, parte = fra(x / (L * 0.16), -1, 1), alza = Math.max(0, p.passo * parte);
      Y += alza * 0.075 * H * giu;
      X += dir * p.passo * parte * 0.045 * H * giu;
    }
    if (p.inclina) { const c = Math.cos(p.inclina), s = Math.sin(p.inclina), q = X; X = q * c + Y * s; Y = Y * c - q * s; }
    return [X, Y];
  }

  /* cosa fa vedere ogni potere: il gesto del corpo, il segno a terra, se il segno è rosso, su chi cade */
  const POTERI = {
    soffio: { gesto: 'magia', segno: 'raggi', sulBersaglio: true },
    scatto_furioso: { gesto: 'furia', segno: 'raggi', andatura: 'scatto' },
    spallata: { gesto: 'furia', segno: 'raggi', andatura: 'scatto', sulBersaglio: true },
    tocco_chiaro: { gesto: 'magia', segno: 'cerchio', sulBersaglio: true },
    farsi_grande: { gesto: 'potere', segno: 'raggi' },
    sgusciare: { gesto: 'disimpegno', segno: 'fuga', andatura: 'disimpegno' },
    ordine_secco: { gesto: 'furia', segno: 'mira', rosso: true, sulBersaglio: true },
    serrarsi: { gesto: 'potere', segno: 'cerchio' },
    tirare_a_se: { gesto: 'furia', segno: 'mira', rosso: true, sulBersaglio: true },
    morso: { gesto: 'furia', segno: 'raggi', rosso: true, sulBersaglio: true },
    urlo_del_branco: { gesto: 'furia', segno: 'raggi', rosso: true },
    voce_rubata: { gesto: 'magia', segno: 'mira', sulBersaglio: true },
    agguato: { gesto: 'furia', segno: 'raggi', andatura: 'scatto' },
    faccia_rubata: { gesto: 'potere', segno: 'cerchio' },
    intesa: { gesto: 'tiro', segno: 'mira', sulBersaglio: true },
    recupera_fiato: { gesto: 'potere', segno: 'fiato' },
    impeto: { gesto: 'furia', segno: 'raggi' },
    ira: { gesto: 'furia', segno: 'schegge', rosso: true },
    mira_ferma: { gesto: 'tiro', segno: 'mira' },
    sfuggi: { gesto: 'disimpegno', segno: 'fuga', andatura: 'disimpegno' },
    scatto_scaltro: { gesto: 'scatto', segno: 'raggi', andatura: 'scatto' },
    raffica: { gesto: 'affondo', segno: 'raggi' },
    punizione: { gesto: 'potere', segno: 'croce', colonna: true },
    mani: { gesto: 'potere', segno: 'croce', colonna: true, sulBersaglio: true },
    preda: { gesto: 'tiro', segno: 'mira', rosso: true, sulBersaglio: true },
    incanala: { gesto: 'potere', segno: 'croce', colonna: true },
    recupero_arcano: { gesto: 'magia', segno: 'cerchio' },
    innata: { gesto: 'furia', segno: 'cerchio', colonna: true },
    patto_oscuro: { gesto: 'magia', segno: 'cerchio', rosso: true, sulBersaglio: true },
    ispirazione: { gesto: 'potere', segno: 'onde', sulBersaglio: true },
    forma: { gesto: 'furia', segno: 'artigli' },
    // Ecomante (js/dnd5e/ecomante5e.js)
    eco_nota: { gesto: 'magia', segno: 'onde', rosso: true, sulBersaglio: true },
    eco_presta: { gesto: 'potere', segno: 'fiato', sulBersaglio: true },
    eco_falso: { gesto: 'magia', segno: 'cerchio', rosso: true, sulBersaglio: true },
    eco_coro: { gesto: 'furia', segno: 'onde', rosso: true, sulBersaglio: true },
    str_custode_nomi: { gesto: 'potere', segno: 'croce', colonna: true },
    str_bocca_vuota: { gesto: 'magia', segno: 'schegge', rosso: true, sulBersaglio: true },
    // poteri delle strade (js/dnd5e/strade5e.js)
    ...Object.fromEntries(['muraglia', 'custodia', 'mano_viva', 'scriba_scudi', 'radice'].map((k) => ['str_' + k, { gesto: 'potere', segno: 'croce', colonna: true }])),
    ...Object.fromEntries(['frana', 'mille_mani', 'sangue_caldo', 'patto_coro'].map((k) => ['str_' + k, { gesto: 'furia', segno: 'schegge', rosso: true }])),
    ...Object.fromEntries(['fiele', 'cenere', 'scriba_roghi', 'patto_sete', 'canto_funebre', 'castigo'].map((k) => ['str_' + k, { gesto: 'magia', segno: 'cerchio', rosso: true, sulBersaglio: true }])),
    ...Object.fromEntries(['boia', 'pietra', 'artiglio'].map((k) => ['str_' + k, { gesto: 'furia', segno: 'raggi' }])),
    // poteri dell'albero (js/dnd5e/albero5e.js)
    nodo_respinta: { gesto: 'magia', segno: 'raggi', rosso: true },
    nodo_spazzata: { gesto: 'furia', segno: 'raggi', rosso: true },
    ...Object.fromEntries(['urlo', 'nome_gridato'].map((k) => ['nodo_' + k, { gesto: 'furia', segno: 'onde', rosso: true }])),
    ...Object.fromEntries(['luce_che_respinge', 'cerchio_di_luce'].map((k) => ['nodo_' + k, { gesto: 'potere', segno: 'croce', colonna: true }])),
    ...Object.fromEntries(['manciata', 'freccia_in_canna'].map((k) => ['nodo_' + k, { gesto: 'tiro', segno: 'mira', rosso: true, sulBersaglio: true }])),
    ...Object.fromEntries(['scarica', 'catene', 'rovi'].map((k) => ['nodo_' + k, { gesto: 'magia', segno: 'schegge', rosso: true, sulBersaglio: true }])),
    nodo_nota_rotta: { gesto: 'magia', segno: 'onde', rosso: true, sulBersaglio: true },
    nodo_onda: { gesto: 'furia', segno: 'onde' },
    str_ceppo: { gesto: 'potere', segno: 'fiato' },
    str_senza_volto: { gesto: 'disimpegno', segno: 'fuga' },
    str_branco: { gesto: 'tiro', segno: 'mira' },
    str_lungo_tiro: { gesto: 'tiro', segno: 'mira', rosso: true, sulBersaglio: true },
    str_vena_storta: { gesto: 'magia', segno: 'cerchio' },
    str_argine: { gesto: 'furia', segno: 'raggi' },
    str_filo_teso: { gesto: 'furia', segno: 'schegge', rosso: true },
    str_scriba_luoghi: { gesto: 'magia', segno: 'cerchio', rosso: true },
    nodo_ai_suoi_piedi: { gesto: 'tiro', segno: 'mira', rosso: true, sulBersaglio: true },
    str_confine: { gesto: 'magia', segno: 'raggi' },
    str_semina: { gesto: 'magia', segno: 'schegge' },
    str_corrente: { gesto: 'scatto', segno: 'raggi' },
    str_ferita_resa: { gesto: 'magia', segno: 'onde', rosso: true, sulBersaglio: true },
    str_rintocco: { gesto: 'magia', segno: 'cerchio' },
    str_miccia: { gesto: 'magia', segno: 'raggi', rosso: true },
    str_canto_storto: { gesto: 'magia', segno: 'cerchio', rosso: true, sulBersaglio: true },
    str_crepa: { gesto: 'furia', segno: 'cerchio' },
    str_corda_corta: { gesto: 'tiro', segno: 'mira', rosso: true, sulBersaglio: true },
    str_patto_soglia: { gesto: 'magia', segno: 'cerchio', rosso: true, sulBersaglio: true },
    nodo_strattone: { gesto: 'furia', segno: 'schegge', rosso: true },
    nodo_porta_fuori: { gesto: 'magia', segno: 'cerchio', sulBersaglio: true },
    str_canto_guerra: { gesto: 'potere', segno: 'onde' }
  };
  const mossa = (nome) => ({ scatto: { gesto: 'scatto', segno: 'raggi', andatura: 'scatto' }, disimpegno: { gesto: 'disimpegno', segno: 'fuga', andatura: 'disimpegno' }, schivata: { gesto: 'schivata', segno: 'scudo', andatura: 'schivata' } }[nome] || null);

  /* segni a terra: solo osso o rosso, disegnati in bianco e tinti dal tabellone */
  function telaSegno(tipo) {
    const N = 256, c = document.createElement('canvas');
    c.width = c.height = N;
    const g = c.getContext('2d');
    g.translate(N / 2, N / 2);
    g.strokeStyle = g.fillStyle = '#fff';
    g.lineCap = 'round';
    const tondo = (r, l, da = 0, a = TAU) => { g.lineWidth = l; g.beginPath(); g.arc(0, 0, r, da, a); g.stroke(); };
    const linea = (l, ...p) => { g.lineWidth = l; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
    const giro = (n, f) => { for (let i = 0; i < n; i++) { g.save(); g.rotate((i / n) * TAU); f(i); g.restore(); } };
    const spina = (r0, r1, l) => { g.beginPath(); g.moveTo(r0, -l); g.lineTo(r1, 0); g.lineTo(r0, l); g.closePath(); g.fill(); };
    if (tipo === 'raggi') { tondo(62, 4); giro(18, (i) => spina(70, i % 2 ? 100 : 122, 3.4)); }
    else if (tipo === 'schegge') { tondo(66, 7); giro(11, (i) => spina(60, i % 3 ? 98 : 124, 10)); giro(11, () => spina(48, 30, 4)); }
    else if (tipo === 'mira') { tondo(100, 4); tondo(70, 2.5); giro(4, () => linea(6, [82, 0], [122, 0])); giro(24, () => linea(2, [92, 0], [100, 0])); g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fill(); }
    else if (tipo === 'croce') { tondo(112, 4); tondo(98, 2); giro(4, () => { spina(20, 94, 9); }); giro(8, () => linea(3, [104, 0], [118, 0])); giro(4, () => { g.rotate(TAU / 8); spina(28, 66, 5); }); }
    else if (tipo === 'cerchio') { tondo(116, 3); tondo(104, 5); tondo(62, 2.5); giro(7, () => { linea(2.5, [104, 0], [Math.cos((3 / 7) * TAU) * 104, Math.sin((3 / 7) * TAU) * 104]); }); giro(14, (i) => { if (i % 2) linea(4, [80, -5], [90, 5]); else { g.beginPath(); g.arc(84, 0, 3.5, 0, TAU); g.fill(); } }); }
    else if (tipo === 'onde') { [44, 72, 100, 122].forEach((r, i) => giro(3, () => tondo(r, 6 - i, 0.15 + i * 0.2, 1.65 + i * 0.12))); }
    else if (tipo === 'artigli') { [-46, 0, 46].forEach((x) => { g.beginPath(); g.moveTo(x + 34, -104); g.quadraticCurveTo(x + 14, 0, x - 26, 104); g.quadraticCurveTo(x - 8, 0, x + 34, -104); g.fill(); }); }
    else if (tipo === 'scudo') { giro(3, () => { tondo(108, 9, 0.2, 1.75); tondo(92, 3, 0.35, 1.6); }); }
    else if (tipo === 'fuga') { tondo(76, 3); giro(5, () => { linea(6, [92, -13], [110, 0], [92, 13]); }); giro(5, () => { g.rotate(TAU / 10); linea(3, [86, 0], [100, 0]); }); }
    else { tondo(80, 4); giro(9, (i) => { g.beginPath(); g.arc(i % 2 ? 100 : 60, 0, i % 2 ? 5 : 3.5, 0, TAU); g.fill(); }); tondo(114, 2); } // fiato
    return c;
  }
  /* luce che scende dall'alto: bianca, più forte al centro e in basso */
  function telaColonna() {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 128;
    const g = c.getContext('2d');
    const o = g.createLinearGradient(0, 0, 64, 0);
    o.addColorStop(0, 'rgba(255,255,255,0)'); o.addColorStop(0.5, 'rgba(255,255,255,.9)'); o.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = o; g.fillRect(0, 0, 64, 128);
    g.globalCompositeOperation = 'destination-in';
    const v = g.createLinearGradient(0, 0, 0, 128);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(0.75, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,.5)');
    g.fillStyle = v; g.fillRect(0, 0, 64, 128);
    return c;
  }

  const API = { strada, andamento, sullaStrada, quantiPassi, FERMA, somma, chiavi, respiro, cammina, durata, ANDATURE, GESTI, gesto, guardia, piegaPunto, POTERI, mossa, telaSegno, telaColonna };
  if (typeof module !== 'undefined') module.exports = API;
  else root.SQ_GESTI4 = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
