/* L'aspetto scelto alla creazione: solo ciò che poi si vede sul corpo 3D (js/persona3d.js), in creazione e nello scontro.
   Non cambia nessuna regola. La scheda tiene `look`; chi non ce l'ha (schede di prima) resta com'era, scelto dal nome.
   I ritratti e le figure dipinte della storia sono uno per razza: non seguono queste scelte. */
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const P = () => (isNode ? require('../persona3d.js') : root.SQ_PERSONA3D);

  const CAPELLI = [['rasati', 'Rasati'], ['corti', 'Corti'], ['indietro', 'All\'indietro'], ['lisci', 'Lisci'], ['ricci', 'Ricci'], ['caschetto', 'Sul viso'], ['coda', 'Coda'], ['treccia', 'Treccia'], ['lunghi', 'Lunghi']];
  const CRINI = [['nero', 'Neri', '#231f1e'], ['bruno', 'Bruni', '#4a3223'], ['castano', 'Castani', '#6e4a30'], ['rame', 'Rame', '#94492a'], ['biondo', 'Biondi', '#b8935c'], ['cenere', 'Cenere', '#8f8b84'], ['argento', 'Argento', '#d6d3ce']];
  const BARBE = [['nessuna', 'Nessuna'], ['baffi', 'Baffi'], ['corta', 'Corta'], ['lunga', 'Lunga']];
  const SEGNI = [['nessuno', 'Nessuno'], ['cicatrice', 'Cicatrice'], ['graffi', 'Graffi'], ['nera', 'Pittura nera'], ['rossa', 'Pittura rossa']];
  /* il colore moltiplica quello della stoffa; «classe» lascia i colori di sempre */
  const STOFFE = [['classe', 'Della classe', ''], ['fumo', 'Nero fumo', '#4a484c'], ['ferro', 'Grigio ferro', '#8d9098'], ['avorio', 'Avorio', '#d8cdb6'], ['sangue', 'Rosso sangue', '#8c3a34'], ['vino', 'Vino', '#6e3a4c'], ['brace', 'Brace', '#ab6440'], ['ocra', 'Ocra', '#a88850'], ['muschio', 'Muschio', '#66704c'], ['petrolio', 'Petrolio', '#3f6468'], ['notte', 'Blu notte', '#46587c'], ['viola', 'Viola', '#64507a']];
  /* per ogni pelle: [nome, campione da mostrare, tinta che moltiplica la pelle della razza]. La prima è quella di sempre */
  const UMANE = [['Chiara', '#d3a98a', ''], ['Dorata', '#bd9068', '#e8cda6'], ['Ambrata', '#a0714c', '#c9a07a'], ['Bruna', '#74503a', '#96705a'], ['Scura', '#4d3529', '#6c5046']];
  const ELFICHE = [['Chiara', '#c9b3a4', '#e2d2c6'], ['Dorata', '#b9966f', '#dcc09a'], ['Ambrata', '#97704f', '#bd9674'], ['Bruna', '#6d4e3c', '#8e6c5a'], ['Cenere', '#8f94a0', '#a9b2c8']];
  const GRIGIE = [['Pietra', '#83837f', ''], ['Azzurra', '#6f8191', '#b4cdea'], ['Terra', '#8a7462', '#e8c4a4'], ['Ardesia', '#55565a', '#a0a0a8']];
  const PELLI = {
    umano: UMANE, mezzelfo: UMANE, halfling: UMANE, nano: UMANE, gnomo: UMANE, aasimar: UMANE, elfo: ELFICHE, goliath: GRIGIE, duergar: GRIGIE,
    orco: [['Grigia', '#666a5e', ''], ['Verde', '#5f6950', '#c9d2ac'], ['Terra', '#75604c', '#f0c8a0'], ['Scura', '#45473f', '#a4a49c']],
    tiefling: [['Cenere', '#7d6a6c', ''], ['Rossa', '#8a4742', '#f09a90'], ['Azzurra', '#58658a', '#9cb4f0'], ['Scura', '#4a3d42', '#94828a']],
    goblin: [['Fango', '#74734e', ''], ['Verde', '#66704a', '#d0dcae'], ['Ocra', '#8c7448', '#f4d298'], ['Scura', '#4e4a3a', '#a29e94']],
    hobgoblin: [['Ruggine', '#8c5644', ''], ['Rossa', '#8e4a40', '#f4aca0'], ['Ocra', '#8c6c48', '#f2dcaa'], ['Scura', '#553e38', '#968a88']],
    changeling: [['Cenere', '#b2b0b4', ''], ['Chiara', '#c8a894', '#f6d8c4'], ['Ambrata', '#94714f', '#c8a07c'], ['Scura', '#54443c', '#766660']],
    ferrato: [['Ferro', '#74726e', ''], ['Bronzo', '#84694a', '#ecc290'], ['Brunito', '#44444a', '#8c8c98'], ['Verderame', '#5a7466', '#b4dcc4']],
    bugbear: [['Bruno', '#5a4438', ''], ['Rossiccio', '#6e4632', '#f0b498'], ['Grigio', '#5c5a5a', '#c8ccd8'], ['Nero', '#38302c', '#949090']],
    lucertola: [['Palude', '#74785c', '#a8ac8c'], ['Verde', '#647a54', '#8cac78'], ['Sabbia', '#9c8a66', '#d4c094'], ['Fango', '#5c5148', '#86786c']],
    coboldo: [['Ruggine', '#8a5a44', '#c08468'], ['Fango', '#6e6250', '#a29480'], ['Verde', '#5e6e4c', '#8ca474'], ['Ardesia', '#565a62', '#808692']],
    kenku: [['Corvo', '#34343a', ''], ['Bruno', '#54443a', '#ffd8b8'], ['Cenere', '#74747a', '#ffffff'], ['Blu notte', '#303a50', '#a8bcf0']],
    tabaxi: [['Tigrato', '#6e6254', ''], ['Fulvo', '#96683e', '#ffcc98'], ['Grigio', '#6c6c70', '#d4dcec'], ['Nero', '#38342f', '#8a8480']],
    dragonide: [['Verde', '#7d9a6d', '#9fc08c'], ['Rossa', '#a56c5c', '#d08a74'], ['Azzurra', '#748da4', '#93b0cc'], ['Bronzo', '#ab8b54', '#d8b06c'], ['Nera', '#54545a', '#74747c']]
  };
  const MISURE = { alto: { '-1': 0.94, 0: 1, 1: 1.06 }, largo: { '-1': 0.92, 0: 1, 1: 1.1 } };
  const MASSIMO = 1.58; // caselle: più alto coprirebbe chi gli sta dietro

  const trova = (l, id) => l.find((x) => x[0] === id);
  const pelleDi = (razza, i) => (PELLI[razza] || UMANE)[i] || (PELLI[razza] || UMANE)[0];

  /* dal telefono di un altro arriva di tutto: passa solo ciò che esiste */
  function pulisci(q, razza) {
    if (!q || typeof q !== 'object') return null;
    const uno = (l, v) => (trova(l, v) ? v : l[0][0]), passo = (v) => ([-1, 0, 1].includes(v) ? v : 0);
    return { capelli: uno(CAPELLI, q.capelli), crini: uno(CRINI, q.crini), barba: uno(BARBE, q.barba), pelle: Number.isInteger(q.pelle) && (PELLI[razza] || UMANE)[q.pelle] ? q.pelle : 0, stoffa: uno(STOFFE, q.stoffa), segno: uno(SEGNI, q.segno), alto: passo(q.alto), largo: passo(q.largo), cappuccio: q.cappuccio !== false };
  }

  /* chi ha una testa di bestia: niente capelli, barba o segni sul viso */
  const MUSI = ['dragonide', 'lucertola', 'coboldo', 'kenku', 'tabaxi'];
  /* un aspetto credibile per quella razza, da cui partire */
  function aCaso(razza, genere, rng = Math.random) {
    const uno = (l) => l[Math.floor(rng() * l.length)], T = P().TESTE[razza], uomo = genere !== 'f', nano = ['nano', 'duergar', 'bugbear'].includes(razza), ferro = razza === 'ferrato';
    return pulisci({
      capelli: uno(T[uomo ? 'm' : 'f']).replace('capelli_', '') || 'rasati', crini: uno(T.crini), barba: !uomo ? 'nessuna' : nano ? 'lunga' : ferro ? 'nessuna' : uno(['nessuna', 'nessuna', 'corta', 'baffi']),
      pelle: Math.floor(rng() * (PELLI[razza] || UMANE).length), stoffa: 'classe', segno: rng() < 0.25 ? uno(['cicatrice', 'graffi']) : 'nessuno', alto: 0, largo: 0
    }, razza);
  }

  /* che cosa si può scegliere davvero per quel corpo e quell'abito. copre = SQ_PERSONA3D.copre(…): cappuccio alzato, mantello sulle spalle */
  function opzioni(a, copre) {
    const drago = MUSI.includes(a.razza), su = copre.cappuccio && !(a.look && a.look.cappuccio === false);
    return {
      pelli: (PELLI[a.razza] || UMANE).map(([nome, colore], id) => ({ id, nome, colore })),
      cappuccio: copre.cappuccio, coperti: su,
      capelli: drago || su ? [] : CAPELLI.filter(([id]) => !(copre.dorso && /treccia|lunghi/.test(id))).map(([id, nome]) => ({ id, nome })),
      crini: drago || (su && a.genere === 'f') ? [] : CRINI.map(([id, nome, colore]) => ({ id, nome, colore })),
      barbe: drago || a.razza === 'ferrato' || a.genere === 'f' ? [] : BARBE.map(([id, nome]) => ({ id, nome })),
      segni: drago ? [] : SEGNI.map(([id, nome]) => ({ id, nome })),
      stoffe: STOFFE.map(([id, nome, colore]) => ({ id, nome, colore }))
    };
  }

  const SQ_ASPETTO5E = { MUSI, CAPELLI, CRINI, BARBE, SEGNI, STOFFE, PELLI, MISURE, MASSIMO, pulisci, aCaso, opzioni, tintaPelle: (razza, i) => pelleDi(razza, i)[2], tintaStoffa: (id) => (trova(STOFFE, id) || [])[2] || '' };
  if (isNode) module.exports = SQ_ASPETTO5E;
  else root.SQ_ASPETTO5E = SQ_ASPETTO5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
