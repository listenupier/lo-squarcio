/* Il Baratro — dalla scheda del personaggio al suo corpo 3D nello scontro.
   Qui non si disegna niente: si dice COME deve essere (corpo, abito, che cosa tiene nelle mani, come colpisce). Chi costruisce il modello legge la ricetta.
   Vale per i personaggi creati, di ogni razza, genere, classe e abito; gli eroi pronti sono un caso come gli altri. */
(function (root) {
  'use strict';
  const nodo = typeof module !== 'undefined' && module.exports;
  const AS = () => (nodo ? require('./dnd5e/aspetto5e.js') : root.SQ_ASPETTO5E);
  const D5 = () => (nodo ? require('./dnd5e/data5e.js') : root.SQ_DND5E);

  /* corpo: alto = caselle (come STATURA in js/scena4.js); il resto va da 0 a 1, 0,5 = un umano medio.
     gambe = lunghezza rispetto al corpo, testa = grandezza rispetto al corpo */
  const RAZZE = {
    umano: { alto: 1.24, gambe: 0.5, spalle: 0.5, massa: 0.45, muscoli: 0.5, testa: 0.5, tratti: [] },
    mezzelfo: { alto: 1.27, gambe: 0.55, spalle: 0.45, massa: 0.35, muscoli: 0.45, testa: 0.48, tratti: ['orecchie_corte'] },
    elfo: { alto: 1.3, gambe: 0.62, spalle: 0.4, massa: 0.22, muscoli: 0.4, testa: 0.45, tratti: ['orecchie_lunghe'] },
    nano: { alto: 1.05, gambe: 0.12, spalle: 0.85, massa: 0.75, muscoli: 0.75, testa: 0.8, tratti: ['barba_lunga'] },
    halfling: { alto: 0.93, gambe: 0.25, spalle: 0.4, massa: 0.55, muscoli: 0.35, testa: 0.8, tratti: ['ricci'] },
    gnomo: { alto: 0.9, gambe: 0.22, spalle: 0.35, massa: 0.4, muscoli: 0.25, testa: 0.9, tratti: ['naso_grande', 'orecchie_corte'] },
    orco: { alto: 1.34, gambe: 0.45, spalle: 0.95, massa: 0.65, muscoli: 0.95, testa: 0.5, tratti: ['zanne', 'pelle_grigia'] },
    tiefling: { alto: 1.28, gambe: 0.56, spalle: 0.48, massa: 0.35, muscoli: 0.5, testa: 0.48, tratti: ['corna', 'coda', 'pelle_cenere'] },
    dragonide: { alto: 1.34, gambe: 0.48, spalle: 0.85, massa: 0.6, muscoli: 0.8, testa: 0.6, tratti: ['muso', 'scaglie', 'coda'] },
    goliath: { alto: 1.55, gambe: 0.55, spalle: 1, massa: 0.6, muscoli: 1, testa: 0.4, tratti: ['calvo', 'pelle_grigia'] },
    aasimar: { alto: 1.28, gambe: 0.55, spalle: 0.45, massa: 0.35, muscoli: 0.5, testa: 0.48, tratti: ['pelle_chiara'] },
    duergar: { alto: 1.04, gambe: 0.14, spalle: 0.8, massa: 0.55, muscoli: 0.8, testa: 0.8, tratti: ['barba_lunga', 'pelle_grigia'] },
    goblin: { alto: 0.96, gambe: 0.2, spalle: 0.45, massa: 0.4, muscoli: 0.45, testa: 0.9, tratti: ['naso_grande', 'orecchie_lunghe'] },
    hobgoblin: { alto: 1.28, gambe: 0.5, spalle: 0.7, massa: 0.5, muscoli: 0.75, testa: 0.5, tratti: ['orecchie_lunghe'] },
    changeling: { alto: 1.24, gambe: 0.52, spalle: 0.42, massa: 0.32, muscoli: 0.42, testa: 0.5, tratti: ['pelle_chiara'] },
    ferrato: { alto: 1.4, gambe: 0.55, spalle: 0.65, massa: 0.4, muscoli: 0.7, testa: 0.42, tratti: ['calvo', 'pelle_grigia'] },
    bugbear: { alto: 1.5, gambe: 0.3, spalle: 1, massa: 0.9, muscoli: 1, testa: 0.6, tratti: ['barba_lunga', 'zanne', 'orecchie_lunghe'] },
    lucertola: { alto: 1.3, gambe: 0.48, spalle: 0.7, massa: 0.5, muscoli: 0.75, testa: 0.6, tratti: ['muso', 'scaglie', 'coda'] },
    coboldo: { alto: 0.94, gambe: 0.2, spalle: 0.42, massa: 0.35, muscoli: 0.45, testa: 0.9, tratti: ['muso', 'scaglie'] },
    kenku: { alto: 1.16, gambe: 0.42, spalle: 0.45, massa: 0.35, muscoli: 0.45, testa: 0.6, tratti: ['becco', 'piume'] },
    tabaxi: { alto: 1.26, gambe: 0.58, spalle: 0.45, massa: 0.25, muscoli: 0.65, testa: 0.5, tratti: ['muso', 'pelo'] }
  };
  /* le differenze tra uomo e donna si sommano alla razza; la barba è solo degli uomini */
  const DONNA = { alto: 0.97, spalle: -0.14, massa: -0.04, muscoli: -0.12 };

  /* abito: la base la decide «veste» (0 corazza, 1 cuoio, 2 tunica); i pezzi della classe ci vanno sopra, così due classi con la stessa base non sembrano uguali */
  const BASI = ['corazza', 'cuoio', 'tunica'];
  const CLASSI = {
    guerriero: { pezzi: ['spallacci', 'bracciali_ferro', 'mantello_corto'], tinta: 'ferro' },
    barbaro: { pezzi: ['pelliccia', 'cinture', 'braccia_nude'], tinta: 'sangue_secco' },
    paladino: { pezzi: ['spallacci', 'gorgiera', 'tabarro', 'mantello_lungo'], tinta: 'avorio' },
    chierico: { pezzi: ['stola', 'reliquiario', 'cappuccio_basso'], tinta: 'cera' },
    ladro: { pezzi: ['cappuccio', 'bandoliera', 'foderi'], tinta: 'nero_fumo' },
    ranger: { pezzi: ['cappuccio_basso', 'faretra', 'mantello_corto'], tinta: 'muschio' },
    monaco: { pezzi: ['fasce_mani', 'cintura_stoffa', 'braccia_nude'], tinta: 'ocra' },
    bardo: { pezzi: ['farsetto', 'mantellina', 'strumento'], tinta: 'vino' },
    mago: { pezzi: ['cappuccio_basso', 'libro_cintura', 'maniche_larghe'], tinta: 'notte' },
    stregone: { pezzi: ['collo_alto', 'maniche_larghe', 'vene_lumite'], tinta: 'brace' },
    warlock: { pezzi: ['cappuccio', 'catene', 'maniche_larghe'], tinta: 'viola_spento' },
    druido: { pezzi: ['radici', 'pelliccia', 'talismani'], tinta: 'corteccia' },
    ecomante: { pezzi: ['maschera_gola', 'campanelle', 'mantello_lungo'], tinta: 'piombo' }
  };
  const VESTE = { guerriero: 0, barbaro: 0, paladino: 0, chierico: 0, ladro: 1, ranger: 1, monaco: 1, bardo: 1, mago: 2, stregone: 2, warlock: 2, druido: 2, ecomante: 2 };

  /* come colpisce ogni arma. calata: dall'alto; taglio: in diagonale; ampio: a due mani, da un lato all'altro; affondo: di punta */
  const FAMIGLIE = {
    affondo: ['pugnale', 'stocco', 'spada_corta', 'lancia', 'tridente', 'picca', 'guanti_ferrati'],
    taglio: ['falce_corta', 'sciabola', 'spada_lunga', 'scimitarra', 'falcetto', 'frusta'],
    calata: ['mannaia', 'ascia_battaglia', 'ascia_lancio', 'mazza', 'martello_guerra', 'mazzafrusto', 'scettro', 'bastone'],
    ampio: ['spadone', 'ascia_bipenne', 'maglio', 'alabarda', 'falce_guerra', 'randello'],
    arco: ['arco_corto', 'arco_lungo', 'arco_composito'],
    balestra: ['balestra_leggera', 'balestra_pesante', 'balestra_mano'],
    lancio: ['giavellotto', 'fionda']
  };
  const DI = Object.fromEntries(Object.entries(FAMIGLIE).flatMap(([f, armi]) => armi.map((a) => [a, f])));
  /* un'arma mai vista (speciale o nuova) si capisce dalle sue proprietà */
  function famiglia(id, dati) {
    if (DI[id]) return DI[id];
    const a = dati || (D5() && D5().ARMI[id]) || {}, p = a.proprieta || [];
    if (a.tipo === 'distanza') return p.includes('ricarica') ? 'balestra' : p.includes('munizioni') ? 'arco' : 'lancio';
    if (p.includes('due_mani')) return 'ampio';
    return a.dannoTipo === 'perforante' ? 'affondo' : a.dannoTipo === 'contundente' ? 'calata' : 'taglio';
  }

  /* che cosa sta in quale mano. L'arco sta nella sinistra e la destra tende; chi impugna a due mani non mostra lo scudo;
     una seconda arma leggera va nella sinistra */
  function mani(armi, scudo) {
    const [prima, seconda] = armi || [], A = (D5() && D5().ARMI) || {}, p = (a) => (a && (a.proprieta || (A[a.id] || {}).proprieta)) || [];
    if (!prima) return { destra: null, sinistra: scudo ? { id: 'scudo' } : null, due: false, mossa: 'affondo' };
    const mossa = famiglia(prima.id, prima.proprieta ? prima : null), due = p(prima).includes('due_mani');
    if (mossa === 'arco') return { destra: null, sinistra: prima, due: true, mossa };
    if (due) return { destra: prima, sinistra: null, due, mossa };
    const altra = !scudo && seconda && p(prima).includes('leggera') && p(seconda).includes('leggera') && famiglia(seconda.id) !== 'balestra' ? seconda : null;
    return { destra: prima, sinistra: scudo ? { id: 'scudo' } : altra, due, mossa };
  }

  const fra = (v) => Math.max(0, Math.min(1, v)), tondo = (v) => Math.round(v * 1000) / 1000;
  /* aspetto = { razza, genere, classe, veste, arma | armi:[{id, grado, tempra}], scudo } come lo manda js/ui.js alle pedine */
  function ricetta(aspetto) {
    const a = aspetto || {}, r = RAZZE[a.razza], c = CLASSI[a.classe];
    if (!r || !c) return null;
    const donna = a.genere === 'f', veste = [0, 1, 2].includes(a.veste) ? a.veste : VESTE[a.classe];
    const corpo = { razza: a.razza, donna, ...r, tratti: r.tratti.filter((t) => !(donna && t.startsWith('barba'))) };
    if (donna) { corpo.alto = tondo(corpo.alto * DONNA.alto); for (const k of ['spalle', 'massa', 'muscoli']) corpo[k] = tondo(fra(corpo[k] + DONNA[k])); }
    // statura e corporatura scelte alla creazione
    const M = a.look && AS() ? AS().MISURE : null;
    corpo.largo = M ? M.largo[a.look.largo] || 1 : 1;
    if (M) corpo.alto = tondo(Math.min(Math.max(corpo.alto, AS().MASSIMO), corpo.alto * (M.alto[a.look.alto] || 1)));
    // sotto una tunica le braccia nude non si vedono, sotto una corazza nemmeno le fasce del monaco
    const pezzi = c.pezzi.filter((p) => !(veste === 0 && p === 'fasce_mani') && !(veste === 2 && p === 'braccia_nude'));
    return { corpo, abito: { base: BASI[veste], pezzi, tinta: c.tinta }, mani: mani(a.armi || (a.arma ? [a.arma] : []), a.scudo) };
  }

  const API = { RAZZE, CLASSI, BASI, FAMIGLIE, famiglia, mani, ricetta };
  if (nodo) module.exports = API;
  else root.SQ_RICETTA3D = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
