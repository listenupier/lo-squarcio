/* Il Baratro — regia del teatro della storia (js/teatro.js): chi c'è in scena, dove sta, che cosa si tocca.
   Le misure sono in centesimi del palco: x da sinistra, z = profondità (0 davanti, 1 in fondo).
   Scena senza riga qui: il personaggio si ricava dal dialogo e l'azione dal verbo della scelta. */
(function (root) {
  'use strict';
  /* nome nel dialogo -> figura in art/storia (lati = larghezza/altezza; alto = altezza in centesimi del palco) */
  const FIGURE = {
    'Caldrith Venn': { file: 'storia/caldrith', lati: 0.413, alto: 84 },
    'Ysolde Marrenth': { file: 'storia/ysolde', lati: 0.815, alto: 62 },
    'Aldous Marr': { file: 'storia/aldous', lati: 0.995, alto: 66 },
    'Aldric Vael': { file: 'storia/aldric', lati: 0.941, alto: 70 },
    'Ilwen Marr': { file: 'storia/ilwen', lati: 0.938, alto: 68 },
    'Maelis Ornavane': { file: 'storia/maelis', lati: 0.913, alto: 68 },
    'Nello scolo': { file: 'scontro/harkul-fronte', lati: 0.378, alto: 40, intera: true, buio: true },
    'Ysmera Tolle': { file: 'storia/ysmera', lati: 0.908, alto: 68 }
  };
  /* chi: personaggio in scena (null = nessuno, è già dipinto nel fondo); npc: dove sta; punto: che cosa si tocca;
     disegno: le misure di npc e punto sono prese sul fondo dipinto (il personaggio è già lì); suolo: quanto sale il pavimento;
     guarda: che cosa si legge toccando il punto, se la prima frase d'ambiente parla di una cosa che nel disegno non si vede;
     atti: per indice della scelta scritta nel copione, quando il verbo non basta */
  const SCENE = {
    c01_sala: { chi: 'Caldrith Venn', disegno: true, punto: { x: 42, z: 2 }, guarda: 'Le monete uscite dalla borsa sono tutte uguali. Nessuna ha un graffio.' },
    c01_anticipo: { chi: null, disegno: true, npc: { x: 66, z: 0.25 }, punto: { x: 79, z: 2.4 }, atti: { 0: 'parla', 1: 'esamina', 2: 'va' } },
    c01_lampade: { chi: null, disegno: true, npc: { x: 58, z: 0.4 }, punto: { x: 36, z: 0.7 }, atti: { 0: 'davanti', 1: 'parla', 2: 'aspetta' } },
    c01_scale: { chi: null, npc: { x: 70, z: 0.4 }, punto: { x: 60, z: 0.6 }, atti: { 0: 'parla', 1: 'esamina', 2: 'davanti', 3: 'fila' } },
    c01_scolo: { chi: 'Nello scolo', npc: { x: 64, z: 0.2 }, atti: { 0: 'dietro', 1: 'colpisce', 2: 'colpisce' } },
    c01_cantine: { chi: null, disegno: true, npc: { x: 72, z: 0.8 }, punto: { x: 72, z: 1.5 }, atti: { 0: 'avvicina', 1: 'esamina', 2: 'parla' } },
    c01_travi: { chi: null, atti: { 0: 'fila', 1: 'esamina', 2: 'aspetta' } },
    c01_cassa: { chi: null, disegno: true, npc: { x: 54, z: 0.4 }, punto: { x: 54, z: 1.7 }, atti: { 0: 'esamina', 1: 'esamina', 2: 'colpisce' } },
    c01_risalita: { chi: null, disegno: true, suolo: 60, npc: { x: 67, z: 0.75 }, punto: { x: 30, z: 0.5 }, atti: { 0: 'parla', 1: 'va', 2: 'esamina' } },
    c02_cella: { chi: 'Ysolde Marrenth', atti: { 0: 'avvicina', 1: 'aspetta', 2: 'esamina' } },
    c02_ferri: { chi: 'Ysolde Marrenth', atti: { 0: 'parla', 1: 'esamina', 2: 'colpisce', 3: 'nasconde' } },
    c02_diario: { chi: 'Ysolde Marrenth', atti: { 0: 'esamina', 1: 'lascia', 2: 'parla' } },
    c02_ultime: { chi: 'Ysolde Marrenth', atti: { 0: 'esamina', 1: 'parla', 2: 'lascia' } },
    c02_tenda: { chi: null, atti: { 0: 'nasconde', 1: 'colpisce', 2: 'avvicina' } },
    c02_uscita: { chi: null, disegno: true, suolo: 40, npc: { x: 66, z: 0.45 }, punto: { x: 62, z: 1 }, atti: { 0: 'parla', 1: 'davanti', 2: 'fugge' } },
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
