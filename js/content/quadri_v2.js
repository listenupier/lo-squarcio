/* Il Baratro — i luoghi della storia come stanze vere: dove si cammina, da dove si entra, da dove si esce.
   Punti in centesimi del disegno [x, y], y dall'alto, sempre dove poggiano i piedi. Regole in js/passi.js.
   o = orizzonte; u = [y, altezza di una persona con i piedi lì]; pav = pavimento; buchi = ingombri da aggirare;
   gruppo = dove si fermano gli eroi; npc = dove sta chi parla; entrata = da dove arrivano (e dove tornano se se ne vanno);
   avanti = dove prosegue la storia; luci = [x, y, raggio in metri, forza, calda 0-1]; base = luce che c'è comunque;
   orlo = quanto bordo di carta si taglia, se non è il solito 0.07;
   davanti = [y, contorno]: pezzi del disegno che coprono chi sta più in fondo di y; fuoco = che x tenere al centro quando il palco è stretto.
   Un disegno nuovo cambia le misure: si rifanno guardandolo con una griglia (scripts/quadro-griglia.py). */
(function (root) {
  'use strict';
  /* disegni senza pavimento (primi piani, mare, dirupi): il gruppo guarda la scena da vicino, con i piedi fuori dal quadro */
  const VICINO = { vicino: true, o: 40, u: [126, 74], pav: [[-4, 116], [78, 116], [78, 138], [-4, 138]], gruppo: [38, 124], npc: [66, 122], entrata: [-16, 130], avanti: [52, 108], luci: [], base: 0.82 };
  const QUADRI = {
    scena_c01_sala: { o: 23.5, u: [59, 41], pav: [[9, 67], [22, 60], [66, 60], [92, 66], [92, 99], [9, 99]], gruppo: [35.5, 81], npc: [60, 68], entrata: [2, 90], avanti: [2, 88],
      luci: [[80, 66, 2.6, 0.6, 0]], base: 0.62, davanti: [[100, [[0, 0], [7.9, 0], [7.9, 100], [0, 100]]]], fuoco: 48 },
    scena_c01_anticipo: { o: 45, u: [76, 36], pav: [[34, 66], [47, 64], [60, 74], [60, 99], [6, 99], [24, 82]], gruppo: [31, 86], npc: [62, 91], entrata: [18, 106], avanti: [37, 62],
      luci: [[78, 88, 2.5, 0.4, 1], [30, 73, 3, 0.4, 1]], base: 0.66, fuoco: 48, davanti: [[92, [[66, 63], [69, 61], [71, 64], [71, 69], [74, 68], [72, 82], [73, 91], [60, 92], [58, 89], [61, 84], [62, 74], [64, 69]]]] },
    scena_c01_lampade: { o: 51, u: [77, 30], pav: [[22, 77], [46, 72], [66, 74], [70, 81], [80, 85], [78, 99], [22, 99], [23, 86]], gruppo: [36, 89], npc: [56, 77.5], entrata: [20, 106], avanti: [64, 74],
      luci: [[64, 80, 2.5, 0.5, 1], [14, 87, 3, 0.3, 1]], base: 0.66, fuoco: 46,
      davanti: [[78, [[56.5, 47.5], [59.3, 48.5], [60, 53], [59.6, 57], [62.5, 57.2], [66, 57], [66, 59.4], [60, 60], [59.4, 67], [60, 77], [55, 78], [54.6, 73], [52.8, 70], [53.6, 61], [54.4, 53]]], [88, [[15.2, 17], [17.4, 20], [16.6, 34], [16, 87], [12.4, 87], [13.2, 34], [12.8, 20]]]] },
    scena_c01_cantine: { o: 42, u: [66, 26], pav: [[1, 66], [58, 65.5], [90, 66], [99, 69], [99, 99], [1, 99]], buchi: [[[58.5, 60], [82, 60], [82, 67.5], [58.5, 67.5]]],
      gruppo: [11, 83], npc: [66, 71], entrata: [-4, 92], avanti: [-4, 92], luci: [[92, 72, 3, 0.6, 1]], base: 0.62 },
    scena_c01_risalita: { o: -43, u: [95, 36], pav: [[45, 88], [57, 54], [73, 51], [68, 88], [62, 99], [43, 99]], gruppo: [53, 90], npc: [67, 52], entrata: [47, 108], avanti: [67, 49],
      luci: [[66, 50, 4, 0.5, 1]], base: 0.62, fuoco: 52 },
    scena_c02_cella: { o: 34, u: [84, 58], pav: [[24, 86], [36, 75], [48, 73], [78, 75], [94, 90], [94, 99], [24, 99]], buchi: [[[47, 75], [64, 75], [64, 88], [47, 88]], [[64, 79], [77, 79], [77, 92], [64, 92]]],
      gruppo: [35, 88], npc: [57, 91], entrata: [18, 92], avanti: [18, 92], luci: [[58, 82, 2.2, 0.55, 0]], base: 0.62, davanti: [[97, [[12, 13], [23.4, 8], [23.4, 96], [13, 99]]]], fuoco: 47 },
    scena_c02_uscita: { o: 11, u: [76, 31], pav: [[44, 96], [56, 77], [92, 77], [84, 99], [44, 99]], gruppo: [58, 91], npc: [66, 78], entrata: [50, 108], avanti: [80, 58],
      luci: [[65, 77, 3, 0.35, 1]], base: 0.66, fuoco: 58, davanti: [[77.5, [[60, 44], [63, 44], [65, 46], [67, 48], [66.5, 54], [64.5, 54], [64.5, 76], [57.5, 76], [58, 60]]], [77.5, [[70, 47], [73, 47], [76, 54], [77.5, 76], [71, 76], [70, 60]]]] },
    cap_02: { o: 28, u: [85, 60], pav: [[8, 84], [22, 76], [46, 72], [66, 71], [61, 86], [61, 99], [8, 99]], buchi: [[[23, 73], [43, 73], [43, 88], [23, 88]]], gruppo: [51, 83], npc: [35, 91], entrata: [60, 68], avanti: [66, 66],
      luci: [[84, 88, 2.4, 0.5, 1]], base: 0.6, davanti: [[100, [[62, 81], [79, 64], [100, 70], [100, 100], [66, 100]]]], fuoco: 48 },
    cap_04: { o: 50, u: [79, 27], pav: [[46, 73], [74, 75], [74, 83], [88, 99], [8, 99], [17, 89], [45, 87]], gruppo: [38, 90], npc: [62, 86], entrata: [16, 106], avanti: [58, 71], luci: [], base: 0.85, fuoco: 46 },
    cap_01: { o: 35, u: [80, 43], pav: [[52, 77], [60, 81], [71, 81], [90, 82], [95, 90], [95, 99], [28, 99], [31, 94], [52, 94]], gruppo: [65, 89], npc: [84, 88], entrata: [106, 94], avanti: [80, 77],
      luci: [[80, 74, 2.6, 0.4, 1], [33, 80, 3, 0.4, 1]], base: 0.68, fuoco: 64 },
    cap_05: { o: 40, u: [80, 42], pav: [[7, 71], [16, 66], [36, 66], [41, 72], [40, 77], [17, 81], [16, 99], [5, 99]], gruppo: [25, 73], npc: [37, 73], entrata: [-4, 92], avanti: [27, 64],
      luci: [[17, 70, 3, 0.4, 1], [48, 72, 3, 0.35, 1]], base: 0.66, fuoco: 40, davanti: [[97, [[17.8, 83], [35, 74], [36.4, 78], [41.4, 78], [41.4, 81], [37, 84], [38, 97], [20, 98.5]]]] },
    scena_c02_diario: { o: 35, u: [68, 31], pav: [[65, 72], [72, 68], [88, 68], [91, 84], [92, 99], [63, 99], [64, 84]], gruppo: [73, 82], npc: [86, 87], entrata: [83, 66], avanti: [83, 66], luci: [[57, 70, 2.4, 0.5, 1]], base: 0.62, fuoco: 60 },
    sfondo_01: { o: 58, u: [82, 28], pav: [[24, 86], [42, 81], [66, 86], [76, 91], [76, 99], [30, 99], [26, 92]], gruppo: [42, 89], npc: [63, 92], entrata: [48, 108], avanti: [27, 78], luci: [[58, 86, 3, 0.45, 1]], base: 0.6 },
    sfondo_02: { orlo: 0.015, o: 42, u: [82, 30], pav: [[44, 95], [58, 89], [79, 90], [81, 76], [85, 82], [86, 99], [44, 99]], gruppo: [59, 95], npc: [77, 94], entrata: [54, 110], avanti: [82, 73], luci: [[80, 80, 3, 0.4, 1]], base: 0.66, fuoco: 60 },
    sfondo_03: { o: 48, u: [90, 46], pav: [[32, 85], [45, 79], [60, 79], [72, 85], [66, 96], [60, 99], [36, 99]], gruppo: [42, 87], npc: [61, 88], entrata: [46, 108], avanti: [50, 76], luci: [], base: 0.85 },
    sfondo_06: { o: 52, u: [85, 36], pav: [[33, 81], [46, 77], [60, 86], [66, 99], [28, 99], [30, 89]], gruppo: [42, 88], npc: [59, 92], entrata: [38, 108], avanti: [46, 68], luci: [[64, 80, 3, 0.5, 1]], base: 0.6 },
    sfondo_07: { o: 58, u: [85, 32], pav: [[34, 85], [44, 81], [62, 81], [68, 85], [78, 99], [22, 99]], gruppo: [39, 88], npc: [61, 90], entrata: [40, 108], avanti: [53, 73], luci: [[50, 88, 3, 0.35, 0]], base: 0.7 },
    sfondo_08: { o: 48, u: [76, 30], pav: [[52, 81], [66, 78], [84, 74], [92, 77], [94, 88], [80, 87], [66, 92], [56, 94], [50, 88]], gruppo: [63, 85], npc: [81, 82], entrata: [106, 84], avanti: [91, 72], luci: [], base: 0.78, fuoco: 62 },
    sfondo_09: { o: 46, u: [85, 38], pav: [[28, 81], [43, 73], [49, 84], [49, 99], [24, 99]], gruppo: [37, 87], npc: [48, 90], entrata: [30, 108], avanti: [45, 61], luci: [], base: 0.82, fuoco: 44 },
    sfondo_10: { o: 50, u: [90, 42], pav: [[28, 98], [42, 90], [49, 82], [57, 77], [80, 77], [84, 90], [92, 99], [28, 99]], buchi: [[[51, 84], [75, 84], [79, 91], [79, 100], [51, 100]]],
      davanti: [[98, [[51.8, 82.8], [53.5, 81.4], [54.5, 76], [59, 76], [59.5, 81.6], [69.6, 80.6], [69.8, 78.4], [74, 78.2], [74.5, 81.8], [75.8, 82.6], [75, 90], [79, 92], [79, 100], [52, 100]]]], gruppo: [42, 91], npc: [48, 88], entrata: [32, 108], avanti: [72, 73], luci: [[66, 80, 4, 0.35, 0]], base: 0.7, fuoco: 50 },
    sfondo_11: { o: 45, u: [72, 24], pav: [[38, 84], [47, 77], [58, 77], [66, 84], [66, 92], [60, 98], [34, 98], [30, 92]], gruppo: [42, 89], npc: [59, 87], entrata: [44, 108], avanti: [51, 73], luci: [[51, 72, 4, 0.4, 0]], base: 0.7 },
    sfondo_12: { orlo: 0.015, o: 45, u: [85, 30], pav: [[10, 70], [18, 68], [21, 83], [31, 90.5], [46, 94.5], [56, 94.5], [56, 99], [24, 99], [10, 90]], gruppo: [18, 89], npc: [33, 96], entrata: [-4, 84], avanti: [37, 92], luci: [[50, 84, 4, 0.35, 0]], base: 0.72, fuoco: 38 }
  };
  const API = { QUADRI, VICINO, quadro: (nome) => QUADRI[nome] || VICINO };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.SQ_QUADRI = API;
})(typeof window !== 'undefined' ? window : globalThis);
