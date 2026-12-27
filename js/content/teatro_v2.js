/* Il Baratro — regia del teatro della storia (js/teatro.js): chi c'è in scena, dove sta, che cosa si tocca.
   I punti sono in centesimi del disegno [x, y], y dall'alto. Dove si cammina lo dice js/content/quadri_v2.js.
   Scena senza riga qui: il personaggio si ricava dal dialogo e l'azione dal verbo della scelta. */
(function (root) {
  'use strict';
  /* nome nel dialogo -> figura in art/storia (mezzo busto: alto = altezza in centesimi del palco; intera: metri = statura, sta nel luogo con gli altri) */
  /* parla: stesso corpo con la bocca aperta e una mano mossa, si alterna a file mentre dice la battuta.
     provvisoria: il disegno è ancora quello vecchio a china. Accanto agli eroi dipinti stona (Pietro, 27 dic): di chi è intero si vede solo la sagoma in controluce, i mezzi busti non si mostrano.
     Quando arriva la figura dipinta si cambia il file e si toglie la parola. */
  const FIGURE = {
    'Caldrith Venn': { file: 'storia/caldrith', parla: 'storia/caldrith-parla', intera: true, metri: 1.82 },
    'Ysolde Marrenth': { file: 'storia/ysolde', parla: 'storia/ysolde-parla', intera: true, metri: 1.45 },
    'Aldous Marr': { file: 'storia/aldous', parla: 'storia/aldous-parla', intera: true, metri: 1.8 },
    'Aldric Vael': { file: 'storia/aldric', alto: 70, provvisoria: true },
    'Ilwen Marr': { file: 'storia/ilwen', parla: 'storia/ilwen-parla', intera: true, metri: 1.68 },
    'Maelis Ornavane': { file: 'storia/maelis', alto: 68, provvisoria: true },
    'Nello scolo': { file: 'scontro/harkul-fronte', intera: true, metri: 1.85, buio: true },
    'Ysmera Tolle': { file: 'storia/ysmera', alto: 68, provvisoria: true }
  };
  /* chi: personaggio in scena (null = nessuno, è già dipinto nel fondo); npc: dove poggia i piedi, se non è il posto del quadro;
     punto: la cosa che si tocca; guarda: che cosa si legge toccandola, se la prima frase d'ambiente parla di una cosa che nel disegno non si vede;
     atti: per indice della scelta scritta nel copione, quando il verbo non basta */
  const SCENE = {
    c01_sala: { chi: 'Caldrith Venn', punto: [42, 36], guarda: 'Le monete uscite dalla borsa sono tutte uguali. Nessuna ha un graffio.' },
    c01_anticipo: { chi: null, npc: [64, 90], punto: [79, 16], atti: { 0: 'parla', 1: 'esamina', 2: 'va' } },
    c01_lampade: { chi: null, npc: [56, 77.5], punto: [30, 71], atti: { 0: 'davanti', 1: 'parla', 2: 'aspetta' } },
    c01_scale: { chi: null, npc: [63, 92], punto: [58, 62], atti: { 0: 'parla', 1: 'esamina', 2: 'davanti', 3: 'fila' } },
    c01_scolo: { chi: 'Nello scolo', atti: { 0: 'dietro', 1: 'colpisce', 2: 'colpisce' } },
    c01_cantine: { chi: null, npc: [72, 74], punto: [70.6, 47], atti: { 0: 'avvicina', 1: 'esamina', 2: 'parla' } },
    c01_travi: { chi: null, atti: { 0: 'fila', 1: 'esamina', 2: 'aspetta' } },
    c01_cassa: { chi: null, punto: [50, 49], atti: { 0: 'esamina', 1: 'esamina', 2: 'colpisce' } },
    c01_risalita: { chi: null, npc: [67, 52], punto: [32, 64], atti: { 0: 'parla', 1: 'va', 2: 'esamina' } },
    c02_cella: { chi: 'Ysolde Marrenth', punto: [48, 93], atti: { 0: 'avvicina', 1: 'aspetta', 2: 'esamina' } },
    c02_ferri: { chi: 'Ysolde Marrenth', atti: { 0: 'parla', 1: 'esamina', 2: 'colpisce', 3: 'nasconde' } },
    c02_diario: { chi: 'Ysolde Marrenth', punto: [42, 57], atti: { 0: 'esamina', 1: 'lascia', 2: 'parla' } },
    c02_ultime: { chi: 'Ysolde Marrenth', npc: [31, 93], punto: [60, 84], atti: { 0: 'esamina', 1: 'parla', 2: 'lascia' } },
    c02_tenda: { chi: null, atti: { 0: 'nasconde', 1: 'colpisce', 2: 'avvicina' } },
    c02_uscita: { chi: null, npc: [66, 78], punto: [66, 48], atti: { 0: 'parla', 1: 'davanti', 2: 'fugge' } },
    c03_porto: { chi: 'Aldric Vael', atti: { 0: 'avvicina', 1: 'parla', 2: 'lascia' } },
    c03_taverna: { chi: 'Ilwen Marr', atti: { 0: 'parla', 1: 'parla', 2: 'aspetta', 3: 'esamina' } },
    c03_aldous: { chi: 'Aldous Marr', atti: { 0: 'parla', 1: 'avvicina', 2: 'lascia' } },
    c03_lumite: { chi: 'Aldric Vael', atti: { 0: 'brucia', 1: 'lascia', 2: 'parla' } },
    c03_notte: { chi: 'Aldric Vael', atti: { 0: 'parla', 1: 'lascia', 2: 'nasconde' } },
    c03_reti: { chi: null, atti: { 0: 'parla', 1: 'fugge', 2: 'colpisce' } }
  };
  const API = { FIGURE, SCENE };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.SQ_TEATRO_V2 = API;
})(typeof window !== 'undefined' ? window : globalThis);
