/* Il Baratro — mappa dello scontro nello stile delle tavole v4 (prova, solo con ?ui=aaa e solo per gli strati in STRATI).
   Pietra, osso e un solo rosso; una luce fredda dall'alto a destra; una sola telecamera inclinata di 40 gradi.
   Figure: ?figure=dipinte (sagome dipinte in piedi: chi non ha ancora la sua prende in prestito la più vicina)
   oppure ?figure=modelli (miniature 3D). */
(function (root) {
  'use strict';
  /* strati già rifatti; gli altri restano com'erano. Per accenderne uno: i file strato-NN-* in art/scontro, gli arredi
     in art/arredi/strato_NNv4.js e una riga qui. lastre = ogni quante caselle si ripete la texture del pavimento */
  const SCENE = { 0: { lastre: 3.23 }, 1: { lastre: 4 } };
  /* quello che monta scripts/asset/importa.py si accende da solo: strati completi, figure e misure stanno in js/asset4.js */
  const ASSET = root.SQ_ASSET4 || (typeof require === 'function' ? require('./asset4.js') : { versione: '0', figure: {}, strati: {} });
  Object.assign(SCENE, ASSET.strati);
  const STRATI = Object.keys(SCENE).map(Number);
  /* strato non ancora disegnato, acceso lo stesso nello stile v4 (Pietro, 24 dic; ?strati=pronti li lascia com'erano): pietra di uno strato già fatto,
     il suo vecchio sfondo in grigio e i suoi vecchi arredi, che vesteScena spoglia del colore */
  const inPrestito = (s) => ({ prestito: true, lastre: SCENE[s % 2].lastre, da: s % 2 });
  /* strati in prestito con gli arredi ricchi di scripts/arredi3d (cuoci.py --ricco, art/arredi/strato_NNr.js): si vedono con la luce viva */
  const RICCHI = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const veste = (s, viva) => (!scena(s).prestito ? 'v4' : viva && RICCHI.includes(s | 0) ? 'r' : '');
  const scena = (s) => SCENE[s | 0] || inPrestito(s | 0);
  const acceso = (strato, search) => STRATI.includes(strato | 0) || new URLSearchParams(search || '').get('strati') !== 'pronti';
  const nomeStrato = (s) => 'strato-' + String((s | 0) + 1).padStart(2, '0');
  const FIGURE_PREDEFINITE = 'auto';        // dipinta per chi ce l'ha, miniatura per gli altri: ognuno per conto suo
  const INCLINAZIONE = (40 * Math.PI) / 180;
  const SIN = Math.sin(INCLINAZIONE), COS = Math.cos(INCLINAZIONE);
  const VERSIONE = '20290104b';
  const COLORI = { nero: 0x0b0a09, pietra: 0x5c5852, osso: 0xddd6c8, rosso: 0xb3262b, rossoVivo: 0xd2343a };
  const LUCE = { destra: 6, alto: 11, fondo: 5 }; // da dove arriva, rispetto a chi guarda
  const OMBRA = { x: -LUCE.destra / LUCE.alto, z: LUCE.fondo / LUCE.alto }; // dove cade un punto alto 1

  /* alto = altezza sullo schermo in caselle; fronte e retro: lati = larghezza/altezza, piede = punto d'appoggio da sinistra (0-1).
     Immagini e misure escono da scripts/asset/importa.py, che scrive quelle nuove in js/asset4.js: file <nome>-fronte.webp e <nome>-retro.webp, tutte rivolte a destra */
  const PIEDE = 0.045;                      // i piedi visti dall'alto poggiano un filo sopra il bordo dell'immagine
  const ESPOSIZIONE = '2.8';                // quanto le figure staccano dal pavimento scuro
  const DIPINTE = {
    borin: { file: 'borin', alto: 1.05, guarda: 1, fronte: { lati: 0.559, piede: 0.573 }, retro: { lati: 0.602, piede: 0.453 } },
    maren: { file: 'maren', alto: 1.22, guarda: 1, fronte: { lati: 0.393, piede: 0.506 }, retro: { lati: 0.395, piede: 0.438 } },
    pip: { file: 'pip', alto: 0.93, guarda: 1, fronte: { lati: 0.447, piede: 0.555 }, retro: { lati: 0.437, piede: 0.492 } },
    lyra: { file: 'lyra', alto: 1.3, guarda: 1, fronte: { lati: 0.347, piede: 0.473 }, retro: { lati: 0.35, piede: 0.397 } },
    vesper: { file: 'vesper', alto: 1.3, guarda: 1, fronte: { lati: 0.4, piede: 0.52 }, retro: { lati: 0.398, piede: 0.477 } },
    /* strati 1-4: fotografie dei mostri 3D, per i telefoni che non li reggono. GENERATE da scripts/personaggi3d/carte.js e carte.py */
    harkul: { file: 'harkul', alto: 1.56, guarda: 1, fronte: { lati: 1.109, piede: 0.5 }, retro: { lati: 1.115, piede: 0.5 } },
    sodd: { file: 'sodd', alto: 1.79, guarda: 1, fronte: { lati: 0.852, piede: 0.5 }, retro: { lati: 0.898, piede: 0.5 } },
    gruvar: { file: 'gruvar', alto: 2.29, guarda: 1, fronte: { lati: 0.838, piede: 0.5 }, retro: { lati: 0.938, piede: 0.5 } },
    veyrn: { file: 'veyrn', alto: 1.88, guarda: 1, fronte: { lati: 0.799, piede: 0.5 }, retro: { lati: 0.684, piede: 0.5 } },
    marchak: { file: 'marchak', alto: 1.37, guarda: 1, fronte: { lati: 0.961, piede: 0.5 }, retro: { lati: 0.961, piede: 0.5 } },
    ombrell: { file: 'ombrell', alto: 1.03, guarda: 1, fronte: { lati: 1.986, piede: 0.5 }, retro: { lati: 1.732, piede: 0.5 } },
    sivane: { file: 'sivane', alto: 2.39, guarda: 1, fronte: { lati: 0.582, piede: 0.5 }, retro: { lati: 0.551, piede: 0.5 } },
    dovren: { file: 'dovren', alto: 2.62, guarda: 1, fronte: { lati: 0.916, piede: 0.5 }, retro: { lati: 0.869, piede: 0.5 } },
    isvar: { file: 'isvar', alto: 2.15, guarda: 1, fronte: { lati: 0.574, piede: 0.5 }, retro: { lati: 0.521, piede: 0.5 } },
    pellun: { file: 'pellun', alto: 2.02, guarda: 1, fronte: { lati: 0.643, piede: 0.5 }, retro: { lati: 0.73, piede: 0.5 } },
    moroth: { file: 'moroth', alto: 1.34, guarda: 1, fronte: { lati: 1.246, piede: 0.5 }, retro: { lati: 1.082, piede: 0.5 } },
    sarvik: { file: 'sarvik', alto: 2.79, guarda: 1, fronte: { lati: 0.682, piede: 0.5 }, retro: { lati: 0.695, piede: 0.5 } },
    dolven: { file: 'dolven', alto: 1.77, guarda: 1, fronte: { lati: 0.787, piede: 0.5 }, retro: { lati: 0.766, piede: 0.5 } },
    lurr: { file: 'lurr', alto: 1.85, guarda: 1, fronte: { lati: 0.93, piede: 0.5 }, retro: { lati: 0.785, piede: 0.5 } },
    aelwyn: { file: 'aelwyn', alto: 2.07, guarda: 1, fronte: { lati: 0.646, piede: 0.5 }, retro: { lati: 0.621, piede: 0.5 } },
    mirak: { file: 'mirak', alto: 2.12, guarda: 1, fronte: { lati: 0.805, piede: 0.5 }, retro: { lati: 0.746, piede: 0.5 } },
    nuvren: { file: 'nuvren', alto: 1.88, guarda: 1, fronte: { lati: 0.816, piede: 0.5 }, retro: { lati: 0.957, piede: 0.5 } },
    ghel: { file: 'ghel', alto: 1.84, guarda: 1, fronte: { lati: 0.564, piede: 0.5 }, retro: { lati: 0.562, piede: 0.5 } },
    isaule: { file: 'isaule', alto: 2.3, guarda: 1, fronte: { lati: 0.791, piede: 0.5 }, retro: { lati: 0.705, piede: 0.5 } },
    kordath: { file: 'kordath', alto: 2.47, guarda: 1, fronte: { lati: 0.846, piede: 0.5 }, retro: { lati: 0.842, piede: 0.5 } },
    dolgrim: { file: 'dolgrim', alto: 1.83, guarda: 1, fronte: { lati: 0.902, piede: 0.5 }, retro: { lati: 0.85, piede: 0.5 } },
    vesk: { file: 'vesk', alto: 1.68, guarda: 1, fronte: { lati: 0.777, piede: 0.5 }, retro: { lati: 0.748, piede: 0.5 } },
    tilmar: { file: 'tilmar', alto: 1.27, guarda: 1, fronte: { lati: 1.184, piede: 0.5 }, retro: { lati: 1.053, piede: 0.5 } },
    aurgon: { file: 'aurgon', alto: 2.29, guarda: 1, fronte: { lati: 0.816, piede: 0.5 }, retro: { lati: 0.984, piede: 0.5 } },
    yune: { file: 'yune', alto: 1.87, guarda: 1, fronte: { lati: 0.703, piede: 0.5 }, retro: { lati: 0.666, piede: 0.5 } },
    karth: { file: 'karth', alto: 1.42, guarda: 1, fronte: { lati: 1.457, piede: 0.5 }, retro: { lati: 1.424, piede: 0.5 } },
    menulor: { file: 'menulor', alto: 2.86, guarda: 1, fronte: { lati: 0.455, piede: 0.5 }, retro: { lati: 0.453, piede: 0.5 } },
    vask: { file: 'vask', alto: 1.87, guarda: 1, fronte: { lati: 0.752, piede: 0.5 }, retro: { lati: 0.857, piede: 0.5 } },
    emmerac: { file: 'emmerac', alto: 1.95, guarda: 1, fronte: { lati: 1.127, piede: 0.5 }, retro: { lati: 1.195, piede: 0.5 } },
    ael: { file: 'ael', alto: 1.61, guarda: 1, fronte: { lati: 1.125, piede: 0.5 }, retro: { lati: 0.881, piede: 0.5 } },
    vorgul: { file: 'vorgul', alto: 1.96, guarda: 1, fronte: { lati: 0.92, piede: 0.5 }, retro: { lati: 0.936, piede: 0.5 } },
    ithrenn: { file: 'ithrenn', alto: 2.79, guarda: 1, fronte: { lati: 0.854, piede: 0.5 }, retro: { lati: 0.826, piede: 0.5 } },
    lisaeu: { file: 'lisaeu', alto: 1.89, guarda: 1, fronte: { lati: 1.061, piede: 0.5 }, retro: { lati: 1.172, piede: 0.5 } },
    kyrmund: { file: 'kyrmund', alto: 2.34, guarda: 1, fronte: { lati: 0.723, piede: 0.5 }, retro: { lati: 0.639, piede: 0.5 } },
    ymrik: { file: 'ymrik', alto: 1.9, guarda: 1, fronte: { lati: 0.799, piede: 0.5 }, retro: { lati: 0.922, piede: 0.5 } },
    seloth: { file: 'seloth', alto: 1.5, guarda: 1, fronte: { lati: 0.902, piede: 0.5 }, retro: { lati: 1.318, piede: 0.5 } },
    vhaalor: { file: 'vhaalor', alto: 2.27, guarda: 1, fronte: { lati: 0.787, piede: 0.5 }, retro: { lati: 0.76, piede: 0.5 } },
    illyr: { file: 'illyr', alto: 1.58, guarda: 1, fronte: { lati: 0.893, piede: 0.5 }, retro: { lati: 0.779, piede: 0.5 } },
    valkor: { file: 'valkor', alto: 1.27, guarda: 1, fronte: { lati: 1.24, piede: 0.5 }, retro: { lati: 1.082, piede: 0.5 } },
    yhuun: { file: 'yhuun', alto: 2.24, guarda: 1, fronte: { lati: 0.801, piede: 0.5 }, retro: { lati: 0.887, piede: 0.5 } },
    tsathoggua: { file: 'tsathoggua', alto: 2.03, guarda: 1, fronte: { lati: 1.082, piede: 0.5 }, retro: { lati: 1.135, piede: 0.5 } },
    /* provvisori (Pietro, 27 dic: «devono essere mostri»): topo di sentina, medusa e bestia da soma, ritagliati dai dipinti con scripts/asset/ritaglia.py; di spalle si usa la stessa figura */
    /* dal terzo strato in giù: i mostri dipinti per la Sfida che somigliano al nemico */
    bardel: { file: 'bardel', alto: 2.14, guarda: 1, fronte: { lati: 0.332, piede: 0.5 }, retro: { lati: 0.338, piede: 0.5 } },
    nereth: { file: 'nereth', alto: 1.71, guarda: 1, fronte: { lati: 1.137, piede: 0.5 }, retro: { lati: 0.852, piede: 0.5 } },
    tuul: { file: 'tuul', alto: 1.19, guarda: 1, fronte: { lati: 0.762, piede: 0.5 }, retro: { lati: 0.877, piede: 0.5 } },
    zhurak: { file: 'zhurak', alto: 1.37, guarda: 1, fronte: { lati: 1.014, piede: 0.5 }, retro: { lati: 1.078, piede: 0.5 } },
    veth: { file: 'veth', alto: 1.43, guarda: 1, fronte: { lati: 0.939, piede: 0.5 }, retro: { lati: 0.844, piede: 0.5 } },
    oroc: { file: 'oroc', alto: 1.81, guarda: 1, fronte: { lati: 0.793, piede: 0.5 }, retro: { lati: 0.645, piede: 0.5 } },
    gaul: { file: 'gaul', alto: 1.25, guarda: 1, fronte: { lati: 1.604, piede: 0.5 }, retro: { lati: 1.582, piede: 0.5 } },
    tsu: { file: 'tsu', alto: 1.62, guarda: 1, fronte: { lati: 0.514, piede: 0.5 }, retro: { lati: 0.574, piede: 0.5 } },
  };
  const EROI = { 'nano|guerriero': 'borin', 'umano|chierico': 'maren', 'halfling|ladro': 'pip', 'elfo|mago': 'lyra', 'tiefling|warlock': 'vesper' };
  Object.assign(DIPINTE, ASSET.figure);
  /* prova (Pietro, 24 dic), solo con ?eroe=8lati: il modello 3D fotografato da 8 lati, una striscia <nome>-otto.webp con riquadri uguali.
     Immagine e misure escono da scripts/ottolati/fotografa.js. sotto = quota del punto d'appoggio, cresce = quanto il riquadro supera la figura */
  const OTTO = { borin: { lati: 0.728, piede: 0.5, sotto: 0.105, cresce: 1.071 } };
  const DONNE = new Set(['maren', 'lyra', 'ecomante']); // una nana guerriera non è Borin: chi ha l'altro genere prende la figura generica

  /* eroi generici (pacchetto P1): 9 razze x 2 generi x 3 equipaggiamenti, per chi non è uno dei cinque personaggi.
     Per ogni razza: uomo corazzato, leggero, incantatore, poi donna; ogni quartetto è lati e piede di fronte, lati e piede di retro */
  const GENERICI = {
    dragonide: [[0.528, 0.439, 0.549, 0.522], [0.496, 0.425, 0.491, 0.53], [0.543, 0.425, 0.52, 0.453], [0.465, 0.458, 0.508, 0.516], [0.482, 0.462, 0.397, 0.491], [0.445, 0.466, 0.432, 0.449]],
    elfo: [[0.525, 0.527, 0.553, 0.493], [0.47, 0.52, 0.495, 0.516], [0.471, 0.466, 0.485, 0.49], [0.467, 0.495, 0.515, 0.475], [0.467, 0.471, 0.432, 0.516], [0.437, 0.455, 0.425, 0.433]],
    gnomo: [[0.563, 0.496, 0.642, 0.508], [0.566, 0.454, 0.547, 0.458], [0.598, 0.476, 0.64, 0.457], [0.525, 0.484, 0.57, 0.528], [0.536, 0.491, 0.538, 0.451], [0.548, 0.449, 0.513, 0.451]],
    halfling: [[0.623, 0.54, 0.675, 0.503], [0.593, 0.452, 0.579, 0.526], [0.568, 0.466, 0.593, 0.465], [0.567, 0.469, 0.591, 0.509], [0.575, 0.477, 0.542, 0.497], [0.523, 0.461, 0.535, 0.466]],
    mezzelfo: [[0.523, 0.454, 0.553, 0.521], [0.475, 0.434, 0.44, 0.545], [0.489, 0.44, 0.515, 0.464], [0.484, 0.502, 0.535, 0.503], [0.413, 0.488, 0.409, 0.491], [0.46, 0.492, 0.407, 0.484]],
    orco: [[0.567, 0.383, 0.694, 0.514], [0.588, 0.379, 0.572, 0.578], [0.588, 0.402, 0.61, 0.508], [0.523, 0.387, 0.598, 0.552], [0.507, 0.447, 0.463, 0.541], [0.526, 0.427, 0.482, 0.467]],
    nano: [[0.654, 0.513, 0.745, 0.492], [0.654, 0.516, 0.631, 0.563], [0.635, 0.488, 0.612, 0.511], [0.648, 0.46, 0.719, 0.497], [0.584, 0.473, 0.555, 0.514], [0.612, 0.467, 0.609, 0.508]],
    tiefling: [[0.521, 0.439, 0.576, 0.535], [0.483, 0.458, 0.506, 0.521], [0.528, 0.45, 0.536, 0.507], [0.467, 0.488, 0.509, 0.549], [0.399, 0.508, 0.448, 0.478], [0.453, 0.501, 0.452, 0.467]],
    umano: [[0.55, 0.456, 0.552, 0.515], [0.448, 0.393, 0.458, 0.484], [0.51, 0.434, 0.495, 0.481], [0.502, 0.488, 0.511, 0.556], [0.424, 0.512, 0.403, 0.514], [0.499, 0.489, 0.448, 0.486]]
  };
  const STATURA = { umano: 1.24, nano: 1.05, elfo: 1.3, halfling: 0.93, tiefling: 1.28, orco: 1.34, gnomo: 0.9, dragonide: 1.34, mezzelfo: 1.27, goliath: 1.55, aasimar: 1.28, duergar: 1.04, goblin: 0.96, hobgoblin: 1.28, changeling: 1.24, ferrato: 1.4, bugbear: 1.5, lucertola: 1.3, coboldo: 0.94, kenku: 1.16, tabaxi: 1.26 };
  const VESTE = { guerriero: 0, barbaro: 0, paladino: 0, chierico: 0, ladro: 1, ranger: 1, monaco: 1, bardo: 1, mago: 2, stregone: 2, warlock: 2, druido: 2, ecomante: 2 };
  for (const c of Object.keys(VESTE)) if (DIPINTE[c]) EROI['umano|' + c] = c; // classe con un personaggio suo, come l'ecomante
  /* una razza o una classe nuova non tocca questo file: basta che l'importatore abbia montato <razza>-<uomo|donna>-<equipaggiamento o classe> */
  const suoAbito = (a) => [0, 1, 2].includes(a.veste); // scelto alla creazione (js/dnd5e/creazione5e.js)
  function generico(a) {
    const nome = `generici/${a.razza === 'orco' ? 'mezzorco' : a.razza}-${a.genere === 'f' ? 'donna' : 'uomo'}-`, vesti = ['corazzato', 'leggero', 'incantatore'];
    const nuova = DIPINTE[nome + a.classe] || DIPINTE[nome + vesti[suoAbito(a) ? a.veste : VESTE[a.classe]]];
    if (nuova) return nuova;
    const g = GENERICI[a.razza], v = suoAbito(a) ? a.veste : VESTE[a.classe];
    if (!g || v === undefined) return null;
    const f = a.genere === 'f', [lf, pf, lr, pr] = g[(f ? 3 : 0) + v];
    const file = nome + vesti[v];
    return { file, alto: STATURA[a.razza] * (f ? 0.97 : 1), guarda: 1, fronte: { lati: lf, piede: pf }, retro: { lati: lr, piede: pr } };
  }

  /* strati dove personaggi creati e nemici sono in 3D di norma: solo quelli con TUTTI i mostri fatti (js/mostri3d.js). Per spegnere: [] */
  const VERI = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  /* attiva? search: query dell'indirizzo; ui: data-ui di <html>. Puro, per i test. */
  function scelta(search, ui, strato) {
    if (ui !== 'aaa' || !acceso(strato, search)) return null;
    const q = new URLSearchParams(search || ''), f = q.get('figure');
    const vero = q.get('eroe') === 'vero', nuovo = !vero && !q.get('eroe') && !f && VERI.includes(strato || 0); // nuovo = 3D acceso di norma; si spegne con ?eroe=dipinto o svuotando VERI
    return { seTutti: nuovo, mostri3d: nuovo || q.get('mostri') === 'vero', figure: f === 'dipinte' || f === 'modelli' ? f : FIGURE_PREDEFINITE, eroe3d: !['dipinte', 'modelli'].includes(f) && q.get('eroe') === '3d', corpo3d: nuovo || (!['dipinte', 'modelli'].includes(f) && vero), otto: f !== 'modelli' && q.get('eroe') === '8lati' }; // di norma le figure dipinte (bocciati i modelli fatti a mano, 23 dic); eroe=3d li mostra ancora
  }
  const PRESTITO = { guerriero: 'borin', barbaro: 'borin', paladino: 'borin', chierico: 'maren', druido: 'maren', monaco: 'maren', ladro: 'pip', ranger: 'pip', bardo: 'pip', mago: 'lyra', stregone: 'lyra', warlock: 'vesper', ecomante: 'maren' };
  /* figura dipinta di un personaggio, o null se non esiste ancora; prestito = solo per provare lo stile */
  function dipinta(aspetto, prestito) {
    if (!aspetto) return null;
    if (aspetto.nemico) return DIPINTE[String(aspetto.nemico).toLowerCase()] || null;
    if (aspetto.alleato) return DIPINTE['alleato-' + aspetto.alleato] || null;
    /* chi è stato creato da chi gioca ha un abito suo e non prende mai la figura di un eroe pronto */
    const noto = !suoAbito(aspetto) && EROI[aspetto.razza + '|' + aspetto.classe], suo = noto && (!aspetto.genere || (aspetto.genere === 'f') === DONNE.has(noto));
    return (suo && DIPINTE[noto]) || generico(aspetto) || (prestito && DIPINTE[PRESTITO[aspetto.classe]]) || null;
  }
  /* la stessa figura dipinta, ma con i suoi 8 lati; chi non è stato fotografato resta com'è */
  function conOtto(d) {
    const o = d && OTTO[d.file];
    return o ? { ...d, otto: true, alto: d.alto * o.cresce, fronte: o } : d;
  }
  /* quale degli 8 lati si vede: 0 = guarda chi gioca, 2 = destra dello schermo, 4 = di spalle. rotta e g in radianti */
  const latoOtto = (rotta, g) => ((Math.round((rotta - g) / (Math.PI / 4)) % 8) + 8) % 8;
  /* telefono in verticale: si guarda il campo dal lato corto, così le caselle vengono più grandi. Conta lo schermo e non
     il riquadro: un consiglio che appare e lo restringe non deve far girare la mappa */
  const giro = (largo, alto, cols, rows) => (cols > rows && largo < 700 && largo < alto ? -Math.PI / 2 : 0);
  /* assi di chi guarda, sul pavimento: destra e verso chi guarda */
  const assi = (g) => ({ dx: Math.cos(g), dz: -Math.sin(g), vx: Math.sin(g), vz: Math.cos(g) });
  /* margini: quanta parte del riquadro è coperta dai comandi, da 0 a 1; campo: apertura della telecamera in gradi (0 = piatta).
     Con la prospettiva la prima fila è più larga di quella in fondo: lo zoom deve farci stare anche lei */
  function zoomAdatto(aspetto, frustum, cols, rows, g, margini, campo = 0, inclina = INCLINAZIONE) {
    const m = margini || { sopra: 0, sotto: 0, sinistra: 0, destra: 0 };
    const largo = g ? rows : cols, fondo = g ? cols : rows;
    let z = 1, piu = 1;
    for (let i = 0; i < (campo ? 4 : 1); i++) {
      z = Math.max(0.3, Math.min(2.4, (frustum * aspetto * (1 - m.sinistra - m.destra)) / (largo * piu + 0.7), (frustum * (1 - m.sopra - m.sotto)) / (fondo * Math.sin(inclina) + 1.5)));
      if (campo) piu = 1 / (1 - (fondo / 2) * Math.cos(inclina) / distanza(frustum / z / 2, campo));
    }
    return z;
  }
  /* quanto sta lontana la telecamera perché al centro del campo si veda mezza altezza metaH */
  const distanza = (metaH, campo) => metaH / Math.tan((campo * Math.PI) / 360);

  /* i quattro angoli della sagoma in piedi e della sua ombra a terra; coordinate di chi guarda, piede nell'origine */
  function angoli(d, verso, spalle) {
    const lato = d[spalle ? 'retro' : 'fronte'];
    const h = d.alto / COS, w = d.alto * lato.lati, u = verso === d.guarda ? lato.piede : 1 - lato.piede;
    const x0 = -u * w, y0 = -(lato.sotto || PIEDE) * h;
    const figura = [[x0, y0 + h, 0], [x0 + w, y0 + h, 0], [x0, y0, 0], [x0 + w, y0, 0]];
    return { figura, ombra: figura.map(([x, y]) => [x + OMBRA.x * y, 0, OMBRA.z * y]), specchiata: verso !== d.guarda, altezza: h + y0 };
  }

  /* dove guarda chi si sposta (o fissa un bersaglio) di dx,dy caselle: verso = destra/sinistra dello schermo (0 = resta com'è),
     spalle = va soprattutto lontano da chi guarda */
  function orienta(dx, dy, g) {
    const lato = g ? dy : dx, avanti = g ? -dx : dy;
    return { verso: Math.sign(lato), spalle: -avanti > Math.abs(lato) };
  }

  /* figure in fila una dietro l'altra: si spostano a turno di lato, così nessuna sparisce dietro quella davanti.
     posti: [{id,x,y}] in caselle; g = da che lato si guarda. Torna {id: spostamento a destra in caselle}. */
  const SCARTO = 0.22;
  function sfalsa(posti, g) {
    const lato = (p) => (g ? p.y : p.x), fondo = (p) => (g ? p.x : p.y);
    const c = new Set(posti.map((p) => lato(p) + ',' + fondo(p)));
    const out = {};
    for (const p of posti) {
      const pieno = (d) => c.has(lato(p) + ',' + (fondo(p) + d));
      out[p.id] = pieno(1) || pieno(-1) ? (fondo(p) % 2 ? SCARTO : -SCARTO) : 0;
    }
    return out;
  }

  const carico = {};
  const indirizzo = (nome) => 'art/scontro/' + nome + '.webp?v=' + VERSIONE + '-' + ASSET.versione;
  const immagine = (nome) => carico[nome] || (carico[nome] = new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => { delete carico[nome]; no(new Error('immagine non trovata: ' + nome)); };
    i.src = indirizzo(nome);
  }));

  /* ---------- colore ---------- */
  const rgb = (n) => { const l = (v) => Math.pow(v / 255, 2.2).toFixed(4); return `vec3(${l(n >> 16)},${l((n >> 8) & 255)},${l(n & 255)})`; };
  const GLSL = `
    uniform vec4 uAssi;uniform float uVivo;
    float chiaroreV(vec3 c){return dot(c,vec3(.3,.59,.11));}
    vec3 rampa(float v){vec3 n=${rgb(COLORI.nero)},p=${rgb(COLORI.pietra)},o=${rgb(COLORI.osso)};
      return v<.32?mix(n,p,smoothstep(0.,1.,v/.32)*.9+.1*v/.32):mix(p,o,clamp((v-.32)/.75,0.,1.));}
    float rumore(vec2 p){return fract(sin(dot(floor(p),vec2(12.9898,78.233)))*43758.5453)-.5;}
    // fascio di luce che entra dall'alto a destra e si spegne verso il basso a sinistra; w = punto sul pavimento
    float fascio(vec2 w){vec2 q=vec2(dot(w,uAssi.xy),dot(w,uAssi.zw));float s=dot(q,vec2(.64,.77)),l=dot(q,vec2(.77,-.64));
      float righe=.8+.13*sin(s*2.3+.6)+.09*sin(s*5.1+2.)+.05*sin(s*11.);
      return .44+.5*exp(-pow((s-.2)/2.6,2.))*righe*smoothstep(-7.5,5.,l);}`;
  const assiUniform = (g) => { const a = assi(g); return { value: [a.dx, a.dz, a.vx, a.vz] }; };

  /* le tre pietre di uno strato: quella dipinta, comune a tutti, e le sue lastre intere e rotte */
  const pietre = (s) => { const n = nomeStrato(scena(s).da ?? s); return ['pietra', n + '-pavimento', n + '-pavimento-rotto']; };
  const nomeFondale = (s) => nomeStrato(s) + '-fondale' + (scena(s).prestito ? '-provvisorio' : '');
  const fondale = (s) => new URL(indirizzo(nomeFondale(s)), document.baseURI).href;

  /* vero: modelli con la loro foto (js/arredi-stanze.js), che tengono i loro colori.
     pavimento e arredi: la tinta del vecchio atlante sparisce, resta il chiaroscuro, con sopra la pietra dipinta */
  function vesteScena(mat, o) {
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { uBuio: { value: o.buio }, uMisura: { value: [o.cols, o.rows] }, uPietra: { value: o.pietra.dipinta }, uIntero: { value: o.pietra.intero }, uRotto: { value: o.pietra.rotto }, uLastre: { value: o.pietra.lastre }, uAssi: assiUniform(o.giro), uVivo: { value: 1 } }, o.viva && o.viva.uniformi, o.mega && { uMega: { value: o.mega } });
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vMondo;varying vec3 vNorma;varying float vLume;' + (o.pavimento ? 'attribute float tinta;varying float vTinta;' : 'attribute float lume;' + (o.viva ? 'attribute float materia;varying float vMat;' : '')))
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvMondo=(modelMatrix*vec4(position,1.)).xyz;vNorma=mat3(modelMatrix)*normal;vLume=${o.pavimento ? '0.;vTinta=tinta' : o.viva ? 'lume;vMat=materia' : 'lume'};`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D uBuio;uniform sampler2D uPietra;uniform sampler2D uIntero;uniform sampler2D uRotto;uniform float uLastre;uniform vec2 uMisura;varying vec3 vMondo;varying vec3 vNorma;varying float vLume;' + (o.pavimento ? 'varying float vTinta;float pietraA(vec2 q,vec2 l,float u){return mix(texture2D(uPietra,q/vec2(7.,8.6)).r,mix(texture2D(uIntero,l).r,texture2D(uRotto,l).r,u),.5);}' : o.viva ? 'varying float vMat;' : '') + GLSL + (o.viva ? root.SQ_LUCE4.GLSL + root.SQ_LUCE4.FISICA + (o.viva.foto ? root.SQ_LUCE4.FOTO_GLSL : '') : '') + (o.mega ? 'uniform sampler2D uMega;' : ''))
        // con le foto i giunti neri dipinti sulla mappa non devono spegnere la luce, tranne dove il pavimento è a lastre
        .replace('#include <map_fragment>', '#include <map_fragment>' + (o.pavimento && o.viva && o.viva.foto ? '\nif(uMatS.z<.01)diffuseColor.rgb=max(diffuseColor.rgb,vec3(.12));' : ''))
        .replace('#include <output_fragment>', `
          vec2 qC=vMondo.xz/uMisura+.5;vec2 qD=clamp(qC,vec2(.5)/uMisura,1.-vec2(.5)/uMisura);
          vec2 qF=(qC-clamp(qC,0.,1.))*uMisura;float fuori=length(qF);
          float chiaro=1.-texture2D(uBuio,qD).r;float dietro=smoothstep(.15,-.9,dot(qF,uAssi.zw));chiaro=mix(chiaro,max(chiaro,mix(.34,1.25,dietro)),smoothstep(0.,1.2,fuori));
          float tono=max(chiaroreV(diffuseColor.rgb),0.),arriva=chiaroreV(outgoingLight)/max(tono,.02);
          ${o.pavimento
            ? '// la luce arriva da dietro: senza questo i muri di fondo butterebbero davanti a sé una striscia nera e netta\narriva=mix(arriva,max(arriva,1.),dietro*smoothstep(0.,.8,fuori));'
            : '// ostacoli sempre leggibili, anche dove è buio; i muri di fondo si sciolgono nella nebbia verso l\'alto\nchiaro=max(chiaro,.8);float sfuma=max(dietro*smoothstep(1.,2.5,vMondo.y),smoothstep(2.6,4.2,fuori)*(1.-dietro));if(sfuma>.98)discard;diffuseColor.a*=1.-sfuma;'}
          ${o.pavimento
            ? `float parete=1.-smoothstep(.1,.4,vNorma.y),contatto=smoothstep(.0,.055,tono);vec3 nP=abs(vNorma);
          vec2 qT=mix(vMondo.xz,nP.x>nP.z?vMondo.zy:vMondo.xy,step(.5,parete));
          vec2 qL=vec2(dot(qT,uAssi.xy),-dot(qT,uAssi.zw))/uLastre;float usura=smoothstep(.4,.56,texture2D(uPietra,vMondo.xz/37.+.3).r);
          float pelle=pietraA(qT,qL,usura);
          // rilievo: la pietra sale verso la luce e scende dall'altra parte
          vec2 dT=mix(uAssi.xy*.75-uAssi.zw*.65,vec2(.3,.95),step(.5,parete))*.022;
          float rilievo=clamp((pelle-pietraA(qT+dT,qL+vec2(dot(dT,uAssi.xy),-dot(dT,uAssi.zw))/uLastre,usura))*1.5,-.2,.24);
          tono=(contatto*(.13+(pelle+rilievo)*.8)+chiaroreV(diffuseColor.rgb)*.12)*vTinta;
          // pareti delle voragini e del ciglio: corsi di pietra che affondano nel nero
          float corso=smoothstep(.0,.07,abs(fract(vMondo.y/.37+.5*floor(vMondo.x+vMondo.z))-.5));
          float fondo=smoothstep(-.15,-1.7,vMondo.y);tono=mix(tono,(.2+pelle+rilievo)*vTinta*mix(.25,1.,corso)*(1.+.9*smoothstep(-.35,-.03,vMondo.y)),parete);arriva=mix(arriva,max(arriva,mix(1.12,1.45,step(.5,abs(vNorma.x)))),parete);chiaro=mix(chiaro,max(chiaro,.6),parete);`
            : 'vec3 nA=abs(vNorma);vec2 qP=nA.y>max(nA.x,nA.z)?vMondo.xz:(nA.x>nA.z?vMondo.zy:vMondo.xy);tono=pow(tono,.62)*(.88+.2*nA.y)*(.75+2.*texture2D(uPietra,qP/3.1).r);'}
          float v=tono*arriva*fascio(vMondo.xz)*chiaro;
          float via=smoothstep(mix(.4,-1.5,dietro),4.6,fuori);
          outgoingLight=rampa(v);${o.viva ? root.SQ_LUCE4.LUCE_SCENA(o.pavimento, o.viva.foto, o.vero, o.mega) : ''}${o.pavimento ? `outgoingLight=mix(outgoingLight,${rgb(0x0a0908)},fondo);` : ''}
          outgoingLight=mix(outgoingLight,${o.viva ? 'sqrt(uCalda)*vec3(1.35,1.08,.7)' : rgb(COLORI.osso)}*(.5+.5*tono),vLume*.8);${o.viva ? 'outgoingLight=mix(outgoingLight,sqrt(uCalda)*(uHdr>.5?vec3(2.6,1.95,1.05):vec3(1.,1.06,.75)),vLume);' : ''} // i vetri accesi superano il bianco: il passaggio finale li fa brillare

          // lontano si perde nella nebbia, il primo piano affonda nel nero
          outgoingLight=mix(outgoingLight,mix(${rgb(0x090807)},${o.viva ? 'sqrt(uFredda)*vec3(.05,.052,.06)' : rgb(0x4a4741)},dietro),via*mix(.96,.72,dietro));
          outgoingLight*=1.+rumore(gl_FragCoord.xy)*.09${o.viva ? '*uGrana' : ''};
          ${o.pavimento ? 'diffuseColor.a*=1.-smoothstep(2.4,4.6,fuori);' : ''}
          #include <output_fragment>`);
    };
    mat.customProgramCacheKey = () => 'scena4' + (o.pavimento ? 'P' : o.vero ? 'M' : 'A') + (o.viva ? 'V' + (o.viva.foto ? 'F' + (o.viva.foto.due ? 2 : '') + (o.viva.foto.pezze || '') + (o.viva.foto.segno || '') : '') : '') + (o.mega ? 'G' : '');
    return mat;
  }

  /* cosa riempie le caselle pericolose, secondo `pericolo` di js/arredi3d.js; quota = quanto sta sotto il pavimento.
     Le voragini non sono qui: restano un buco. fondo e chiaro in lineare; brace: la luce viene dalle crepe */
  const LIQUIDI = {
    acqua: { quota: -0.13, fondo: [0.022, 0.031, 0.032], chiaro: [0.46, 0.5, 0.47], lento: 1 },
    sangue: { quota: -0.13, fondo: [0.045, 0.004, 0.005], chiaro: [0.5, 0.1, 0.09], lento: 0.45 },
    brace: { quota: -0.3, fondo: [0.012, 0.005, 0.004], chiaro: [0.95, 0.13, 0.05], lento: 0.35, brace: true },
    nebbia: { quota: -0.6, fondo: [0.16, 0.165, 0.175], chiaro: [0.62, 0.64, 0.68], lento: 0.5, nebbia: true }
  };
  const liquido = (pericolo) => LIQUIDI[pericolo] || null;
  /* tempo: {value} in secondi, lo muove il tabellone a ogni fotogramma; fermo con «riduci movimento» */
  function vesteLiquido(THREE, l, o) {
    return new THREE.ShaderMaterial({
      transparent: Boolean(o.sfuma || l.nebbia), depthWrite: !l.nebbia,
      uniforms: { uTempo: o.tempo, uAssi: assiUniform(o.giro), uVivo: { value: 1 }, uBuio: { value: o.buio }, uMisura: { value: [o.cols, o.rows] }, uFondo: { value: l.fondo }, uChiaro: { value: l.chiaro }, uLento: { value: l.lento }, uQuotaA: { value: o.quota ?? l.quota }, ...(o.viva && o.viva.uniformi) },
      vertexShader: 'attribute float riva;varying float vRiva;varying vec2 vP;void main(){vRiva=riva;vec4 m=modelMatrix*vec4(position,1.);vP=m.xz;gl_Position=projectionMatrix*viewMatrix*m;}',
      fragmentShader: `varying float vRiva;varying vec2 vP;uniform float uTempo;uniform float uLento;uniform sampler2D uBuio;uniform vec2 uMisura;uniform vec3 uFondo;uniform vec3 uChiaro;uniform float uQuotaA;${GLSL}${o.viva ? root.SQ_LUCE4.GLSL + root.SQ_LUCE4.FISICA : ''}
        float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
        float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
        void main(){
          float t=uTempo*uLento;vec2 q=vec2(dot(vP,uAssi.xy),dot(vP,uAssi.zw))+40.;
          float buio=1.-texture2D(uBuio,vP/uMisura+.5).r;float luce=fascio(vP)*max(buio,.45);
          ${l.brace ? `
          float a=n(q*2.6+vec2(t*.12,0.)),b=n(q*5.3-vec2(0.,t*.1));float crepa=1.-smoothstep(.0,.11,abs(a+.35*b-.66));
          float vivo=.55+.45*sin(t*1.7+a*9.);vec3 c=uFondo+uChiaro*(crepa*vivo*1.3+.13*vivo+.12*(1.-vRiva));` : l.nebbia ? `
          // mare di nebbia: due strati di fumo che scorrono, più chiari dove batte la luce
          float f=n(q*.55+vec2(t*.10,t*.03))*.6+n(q*1.3-vec2(t*.07,0.))*.28+n(q*2.9+t*.09)*.12;
          vec3 c=uFondo+uChiaro*smoothstep(.18,.85,f)*mix(.55,1.1,luce);` : `
          // increspature lunghe di traverso a chi guarda, e una riga chiara dove il liquido tocca la pietra
          float o1=n(vec2(q.x*1.5+t*.16,q.y*5.+t*.22)),o2=n(vec2(q.x*2.7-t*.2,q.y*9.-t*.13));
          float onda=smoothstep(.56,.8,o1*.6+o2*.5);
          float mosso=vRiva+.10*(n(q*7.+t*.3)-.5);
          float riga=smoothstep(.03,.09,mosso)*(1.-smoothstep(.11,.2,mosso));
          float eco=smoothstep(.3,.36,mosso)*(1.-smoothstep(.38,.46,mosso))*.35;
          vec3 c=uFondo*(1.+1.4*n(q*.9))+uChiaro*(onda*.8+riga*1.1+eco+.12)*luce;`}
          ${o.viva && !l.brace && !l.nebbia ? root.SQ_LUCE4.LUCE_ACQUA : o.viva && l.brace ? 'c=lineare(c)*2.4;c.gb+=c.r*vec2(.20,.012)*smoothstep(.1,1.6,c.r);c=esciF(ariaF(c,vec3(vP.x,0.,vP.y)));' : ''}
          c*=1.+rumore(gl_FragCoord.xy)*${o.viva ? '.02' : '.09'};
          ${o.sfuma || l.nebbia ? 'vec2 qF=max(abs(vP)-uMisura*.5,0.);float alfa=1.-smoothstep(2.4,4.5,length(qF));' : ''}
          gl_FragColor=vec4(c,${l.nebbia ? 'alfa*smoothstep(0.,.55,vRiva)*(.55+.4*f)' : o.sfuma ? 'alfa' : '1.'});
          #include <encodings_fragment>
        }`
    });
  }

  /* figure (dipinte o modellate): stessa luce del pavimento su cui stanno, piedi un po' in ombra, tinte spente */
  function vesteFigura(mat, o) {
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { uAssi: assiUniform(o.giro), uVivo: { value: o.vivo }, uLato: mat.userData.lato || (mat.userData.lato = { value: 1 }) }, o.viva && o.viva.uniformi);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vPiede;varying float vQuota;varying vec3 vNorma;varying vec3 vPosto;' + (o.modello ? 'attribute vec3 liscia;' : ''))
        .replace(o.ossa ? '#include <skinning_vertex>' : '#include <begin_vertex>', (o.ossa ? '#include <skinning_vertex>' : '#include <begin_vertex>') + '\nvPiede=(modelMatrix*vec4(0.,0.,0.,1.)).xz;vPosto=(modelMatrix*vec4(' + (o.ossa ? 'transformed' : 'position') + ',1.)).xyz;vQuota=vPosto.y;vNorma=mat3(modelMatrix)*' + (o.ossa ? 'mat3(skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW)*' : '') + 'vec3(' + (o.modello ? 'liscia' : 'normal') + ');');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vPiede;varying float vQuota;varying vec3 vNorma;varying vec3 vPosto;uniform float uLato;' + GLSL + (o.viva ? root.SQ_LUCE4.GLSL + root.SQ_LUCE4.FISICA : ''))
        .replace('#include <output_fragment>', `
          float l=chiaroreV(outgoingLight);
          float quanta=mix(.92,1.25,clamp((fascio(vPiede)-.42)/.7,0.,1.))*mix(.5,1.,smoothstep(-.02,.42,vQuota));
          ${o.eroe ? `vec3 nN=normalize(vNorma+1e-5);vec3 dL=normalize(vec3(uAssi.x*6.-uAssi.z*1.5,9.,uAssi.y*6.-uAssi.w*1.5));
          outgoingLight=${o.ossa ? 'pow(outgoingLight,vec3(1.34))*vec3(4.5,3.72,2.95)*(.75+.45*max(0.,dot(nN,dL)))' : 'pow(outgoingLight,vec3(1.55))*2.1*(.8+.4*max(0.,dot(nN,dL)))'};${o.ossa ? 'outgoingLight/=1.+.42*outgoingLight;' : ''}l=chiaroreV(outgoingLight);outgoingLight=mix(l*vec3(1.04,1.,.92),outgoingLight,uVivo)+.008;
          outgoingLight+=pow(1.-abs(dot(nN,normalize(cameraPosition-vPosto))),3.)*max(0.,dot(nN,dL))*vec3(.3,.28,.23)*${o.ossa ? '.3' : '1.'};` : o.modello ? `vec3 nN=normalize(vNorma+1e-5);vec3 dL=normalize(vec3(uAssi.x*6.-uAssi.z*1.5,9.,uAssi.y*6.-uAssi.w*1.5));
          l=pow(l,.8)*(.5+1.*max(0.,dot(nN,dL)));outgoingLight=mix(rampa(l*1.05),outgoingLight,.2);outgoingLight+=pow(1.-abs(dot(nN,normalize(cameraPosition-vPosto))),2.5)*max(0.,dot(nN,dL))*vec3(.5,.46,.38);` : `outgoingLight=pow(outgoingLight,vec3(2.1))*${ESPOSIZIONE};l=chiaroreV(outgoingLight);outgoingLight=mix(l*vec3(1.04,1.,.92),outgoingLight,uVivo)+.008;
          float filo=diffuseColor.a*(1.-texture2D(map,vUv+vec2(uLato*.014,.009)).a);outgoingLight+=filo*vec3(.26,.24,.2)*smoothstep(.15,.7,vQuota);`}
          outgoingLight*=quanta*(1.+rumore(gl_FragCoord.xy)*.09);${o.viva && (!o.eroe || o.ossa) ? (o.ossa ? root.SQ_LUCE4.LUCE_CORPO : o.modello ? root.SQ_LUCE4.LUCE_MODELLO : root.SQ_LUCE4.LUCE_FIGURA) : ''}
          #include <output_fragment>`);
    };
    mat.customProgramCacheKey = () => 'figura4' + (o.ossa ? 'O' : o.eroe ? 'E' : o.modello ? 'M' : 'D') + (o.viva ? 'V' : '');
    return mat;
  }

  /* la striscia degli 8 lati tagliata nei suoi riquadri */
  function tagliaOtto(img) {
    const w = img.width / 8;
    return Array.from({ length: 8 }, (_, k) => {
      const c = document.createElement('canvas');
      c.width = w; c.height = img.height;
      c.getContext('2d').drawImage(img, -k * w, 0);
      return c;
    });
  }

  /* ombra della sagoma: la stessa immagine in nero, rimpicciolita perché i bordi vengano morbidi */
  function telaOmbra(img) {
    const c = document.createElement('canvas');
    c.height = 64; c.width = Math.max(8, Math.round((64 * img.width) / img.height));
    const g = c.getContext('2d');
    g.drawImage(img, 3, 3, c.width - 6, c.height - 6);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#050403';
    g.fillRect(0, 0, c.width, c.height);
    return c;
  }
  /* mirino rosso: quattro angoli sulla casella che si può colpire */
  function telaMirino() {
    const c = document.createElement('canvas');
    c.width = c.height = 96;
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(4, 4, 88, 88);
    g.strokeStyle = '#fff'; g.lineWidth = 7;
    for (const [x, y, a, b] of [[7, 7, 1, 1], [89, 7, -1, 1], [7, 89, 1, -1], [89, 89, -1, -1]]) { g.beginPath(); g.moveTo(x + a * 26, y); g.lineTo(x, y); g.lineTo(x, y + b * 26); g.stroke(); }
    return c;
  }

  const API = { VERI, SCENE, STRATI, RICCHI, veste, scena, acceso, nomeFondale, nomeStrato, pietre, fondale, FIGURE_PREDEFINITE, INCLINAZIONE, SIN, COS, COLORI, LUCE, OMBRA, DIPINTE, OTTO, conOtto, latoOtto, tagliaOtto, GENERICI, STATURA, VESTE, EROI, PRESTITO, scelta, dipinta, orienta, giro, assi, zoomAdatto, distanza, sfalsa, angoli, immagine, vesteScena, liquido, vesteLiquido, vesteFigura, telaOmbra, telaMirino };
  if (typeof module !== 'undefined') module.exports = API;
  else root.SQ_SCENA4 = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
