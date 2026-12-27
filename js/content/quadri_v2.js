/* Il Baratro — i luoghi della storia come stanze vere: dove si cammina, da dove si entra, da dove si esce.
   Punti in centesimi del disegno [x, y], y dall'alto, sempre dove poggiano i piedi. Regole in js/passi.js.
   o = orizzonte; u = [y, altezza di una persona con i piedi lì]; pav = pavimento; buchi = ingombri da aggirare;
   gruppo = dove si fermano gli eroi; npc = dove sta chi parla; entrata = da dove arrivano (e dove tornano se se ne vanno);
   avanti = dove prosegue la storia; luci = [x, y, raggio in metri, forza, calda 0-1]; base = luce che c'è comunque;
   davanti = [y, contorno]: pezzi del disegno che coprono chi sta più in fondo di y; fuoco = che x tenere al centro quando il palco è stretto.
   Un disegno nuovo cambia le misure: si rifanno guardandolo con una griglia (scripts/quadro-griglia.py). */
(function (root) {
  'use strict';
  /* disegni senza pavimento (primi piani, mare, dirupi): il gruppo guarda la scena da vicino, con i piedi fuori dal quadro */
  const VICINO = { vicino: true, o: 40, u: [126, 74], pav: [[-4, 116], [78, 116], [78, 138], [-4, 138]], gruppo: [38, 124], npc: [66, 122], entrata: [-16, 130], avanti: [52, 108], luci: [], base: 0.82 };
  const QUADRI = {
    scena_c01_sala: { o: 23.5, u: [59, 41], pav: [[9, 67], [22, 60], [66, 60], [92, 66], [92, 99], [9, 99]], gruppo: [37, 81], npc: [62, 67], entrata: [2, 90], avanti: [2, 88],
      luci: [[80, 66, 2.6, 0.6, 0]], base: 0.62, davanti: [[100, [[0, 0], [7.9, 0], [7.9, 100], [0, 100]]]], fuoco: 48 },
    scena_c01_anticipo: { o: 45, u: [76, 36], pav: [[34, 66], [47, 64], [60, 74], [60, 99], [6, 99], [24, 82]], gruppo: [31, 86], npc: [62, 91], entrata: [18, 106], avanti: [37, 62],
      luci: [[78, 88, 2.5, 0.4, 1], [30, 73, 3, 0.4, 1]], base: 0.66, fuoco: 48, davanti: [[92, [[66, 63], [69, 61], [71, 64], [71, 69], [74, 68], [72, 82], [73, 91], [60, 92], [58, 89], [61, 84], [62, 74], [64, 69]]]] },
    scena_c01_lampade: { o: 51, u: [77, 30], pav: [[22, 77], [46, 72], [66, 74], [70, 81], [80, 85], [78, 99], [22, 99], [23, 86]], gruppo: [36, 89], npc: [56, 77.5], entrata: [20, 106], avanti: [64, 74],
      luci: [[64, 80, 2.5, 0.5, 1], [14, 87, 3, 0.3, 1]], base: 0.66, fuoco: 46,
      davanti: [[78, [[56.5, 47.5], [59.3, 48.5], [60, 53], [59.6, 57], [62.5, 57.2], [66, 57], [66, 59.4], [60, 60], [59.4, 67], [60, 77], [55, 78], [54.6, 73], [52.8, 70], [53.6, 61], [54.4, 53]]], [88, [[15.2, 17], [17.4, 20], [16.6, 34], [16, 87], [12.4, 87], [13.2, 34], [12.8, 20]]]] },
    scena_c01_cantine: { o: 44, u: [65, 19], pav: [[10, 73], [34, 72], [48, 69], [58, 63], [84, 64], [88, 74], [94, 84], [94, 99], [6, 99]], buchi: [[[63, 60], [80, 60], [80, 66], [63, 66]], [[35, 60], [47, 60], [47, 70], [35, 70]]],
      gruppo: [17, 90], npc: [66, 71], entrata: [4, 104], avanti: [88, 78], luci: [[72, 66, 4, 0.5, 0]], base: 0.6 },
    scena_c01_risalita: { o: -43, u: [95, 36], pav: [[45, 88], [57, 54], [73, 51], [68, 88], [62, 99], [43, 99]], gruppo: [53, 90], npc: [67, 52], entrata: [47, 108], avanti: [67, 49],
      luci: [[66, 50, 4, 0.5, 1]], base: 0.62, fuoco: 52 },
    scena_c02_cella: { o: 34, u: [84, 58], pav: [[24, 86], [36, 75], [48, 73], [78, 75], [94, 90], [94, 99], [24, 99]], buchi: [[[47, 75], [64, 75], [64, 88], [47, 88]], [[64, 79], [77, 79], [77, 92], [64, 92]]],
      gruppo: [35, 88], npc: [57, 91], entrata: [18, 92], avanti: [18, 92], luci: [[58, 82, 2.2, 0.55, 0]], base: 0.62, davanti: [[97, [[12, 13], [23.4, 8], [23.4, 96], [13, 99]]]], fuoco: 47 },
    scena_c02_uscita: { o: 11, u: [76, 31], pav: [[44, 96], [56, 77], [92, 77], [84, 99], [44, 99]], gruppo: [58, 91], npc: [66, 78], entrata: [50, 108], avanti: [80, 58],
      luci: [[65, 77, 3, 0.35, 1]], base: 0.66, fuoco: 58, davanti: [[77.5, [[60, 44], [63, 44], [65, 46], [67, 48], [66.5, 54], [64.5, 54], [64.5, 76], [57.5, 76], [58, 60]]], [77.5, [[70, 47], [73, 47], [76, 54], [77.5, 76], [71, 76], [70, 60]]]] },
    cap_02: { o: 28, u: [85, 60], pav: [[8, 84], [22, 76], [46, 72], [66, 71], [61, 86], [61, 99], [8, 99]], buchi: [[[23, 73], [43, 73], [43, 88], [23, 88]]], gruppo: [51, 83], npc: [35, 91], entrata: [60, 68], avanti: [66, 66],
      luci: [[84, 88, 2.4, 0.5, 1]], base: 0.6, davanti: [[100, [[62, 81], [79, 64], [100, 70], [100, 100], [66, 100]]]], fuoco: 48 },
    cap_04: { o: 50, u: [79, 27], pav: [[46, 73], [74, 75], [74, 83], [88, 99], [8, 99], [17, 89], [45, 87]], gruppo: [38, 90], npc: [62, 86], entrata: [16, 106], avanti: [58, 71], luci: [], base: 0.85, fuoco: 46 },
    sfondo_01: { o: 58, u: [82, 28], pav: [[24, 86], [42, 81], [66, 86], [76, 91], [76, 99], [30, 99], [26, 92]], gruppo: [42, 89], npc: [63, 92], entrata: [48, 108], avanti: [27, 78], luci: [[58, 86, 3, 0.45, 1]], base: 0.6 },
    sfondo_03: { o: 48, u: [90, 46], pav: [[32, 85], [45, 79], [60, 79], [72, 85], [66, 96], [60, 99], [36, 99]], gruppo: [42, 87], npc: [61, 88], entrata: [46, 108], avanti: [50, 76], luci: [], base: 0.85 },
    sfondo_06: { o: 52, u: [85, 36], pav: [[33, 81], [46, 77], [60, 86], [66, 99], [28, 99], [30, 89]], gruppo: [42, 88], npc: [59, 92], entrata: [38, 108], avanti: [46, 68], luci: [[64, 80, 3, 0.5, 1]], base: 0.6 },
    sfondo_07: { o: 58, u: [85, 32], pav: [[34, 85], [44, 81], [62, 81], [68, 85], [78, 99], [22, 99]], gruppo: [39, 88], npc: [61, 90], entrata: [40, 108], avanti: [53, 73], luci: [[50, 88, 3, 0.35, 0]], base: 0.7 },
    sfondo_09: { o: 46, u: [85, 38], pav: [[28, 81], [43, 73], [49, 84], [49, 99], [24, 99]], gruppo: [37, 87], npc: [48, 90], entrata: [30, 108], avanti: [45, 61], luci: [], base: 0.82, fuoco: 44 },
    sfondo_10: { o: 50, u: [90, 42], pav: [[28, 98], [42, 90], [49, 82], [57, 77], [80, 77], [84, 90], [92, 99], [28, 99]], buchi: [[[51, 84], [75, 84], [79, 91], [79, 100], [51, 100]]],
      davanti: [[98, [[51.8, 82.8], [53.5, 81.4], [54.5, 76], [59, 76], [59.5, 81.6], [69.6, 80.6], [69.8, 78.4], [74, 78.2], [74.5, 81.8], [75.8, 82.6], [75, 90], [79, 92], [79, 100], [52, 100]]]], gruppo: [42, 91], npc: [48, 88], entrata: [32, 108], avanti: [72, 73], luci: [[66, 80, 4, 0.35, 0]], base: 0.7, fuoco: 50 }
  };
  const API = { QUADRI, VICINO, quadro: (nome) => QUADRI[nome] || VICINO };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.SQ_QUADRI = API;
})(typeof window !== 'undefined' ? window : globalThis);
