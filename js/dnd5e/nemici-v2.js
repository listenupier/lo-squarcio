/* Baratro D&D 5e — I 48 nemici v2 (4 per strato: 3 comuni + 1 capo) più i due boss finali.
   Nomi e concetti dal file «Nomi scelti v2» e dai prompt immagini. Numeri generati da una curva unica per strato e ruolo
   (tarata con test/bilanciamento5e), così nessun mostro è fuori scala come i vecchi dati. Id = nome minuscolo. */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const CR_PER_STRATO = [0.25, 0.5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  // Moltiplicatori per ruolo: gregario = poco vita; bruto = molta vita; artigliere = colpisce da lontano; capo = boss dello strato
  const RUOLI = {
    gregario: { hp: 0.85, ca: -1, atk: 0, dado: 0 },
    bruto: { hp: 1.35, ca: 1, atk: 0, dado: 0 },
    artigliere: { hp: 0.8, ca: 0, atk: 0, dado: 0 },
    capo: { hp: 2.8, ca: 1, atk: 1, dado: 1 }
  };
  // Dado di danno per strato: [numero dadi, facce, bonus]
  const DANNO_STRATO = [[1, 6, 0], [1, 6, 1], [1, 8, 1], [2, 6, 1], [2, 6, 2], [2, 8, 1], [2, 8, 1], [2, 8, 2], [2, 8, 2], [3, 6, 2], [3, 6, 2], [3, 8, 1]];

  // [strato 0-11, nome, ruolo, nome attacco, tipo danno, extra]
  const ELENCO = [
    [0, 'Harkul', 'gregario', 'Gancio da carico', 'perforante'],
    [0, 'Veyrn', 'gregario', 'Stretta di fune', 'contundente', { manovre: ['afferra'] }],
    [0, 'Sodd', 'bruto', 'Sacco pesante', 'contundente'],
    [0, 'Gruvar', 'capo', 'Catena di gru', 'contundente', { taglia: 'grande', manovre: ['afferra', 'spingi'] }],
    [1, 'Ombrell', 'bruto', 'Fauci di stoffa', 'necrotico'],
    [1, 'Sivane', 'artigliere', 'Tavoletta di cera', 'psichico', { gittata: [6, 12] }],
    [1, 'Marchak', 'gregario', 'Marchio rovente', 'fuoco'],
    [1, 'Dovren', 'capo', 'Piatto della bilancia', 'contundente', { taglia: 'grande' }],
    [2, 'Isvar', 'bruto', 'Ramo innestato', 'contundente'],
    [2, 'Moroth', 'gregario', 'Nube di insetti', 'perforante', { resistenze: ['contundente', 'perforante', 'tagliente'], vulnerabilita: ['fuoco'], taglia: 'piccola' }],
    [2, 'Pellun', 'bruto', 'Frutto scoppiato', 'acido'],
    [2, 'Sarvik', 'capo', 'Cesoie', 'tagliente'],
    [3, 'Aelwyn', 'artigliere', 'Respiro di nebbia', 'freddo', { gittata: [4, 8] }],
    [3, 'Lurr', 'artigliere', 'Esca di lanterna', 'psichico', { gittata: [6, 12] }],
    [3, 'Dolven', 'gregario', 'Fune infinita', 'contundente', { manovre: ['afferra'] }],
    [3, 'Mirak', 'capo', 'Corno del richiamo', 'tuono'],
    [4, 'Nuvren', 'gregario', 'Campana annegata', 'contundente'],
    [4, 'Ghel', 'bruto', 'Ruota che gira', 'contundente'],
    [4, 'Isaule', 'artigliere', 'Rintocco', 'tuono', { gittata: [6, 12] }],
    [4, 'Kordath', 'capo', 'Battaglio', 'contundente', { taglia: 'grande' }],
    [5, 'Dolgrim', 'bruto', 'Carrello folle', 'contundente'],
    [5, 'Vesk', 'gregario', 'Petto vuoto', 'necrotico'],
    [5, 'Tilmar', 'artigliere', 'Lume di lumite', 'radioso', { gittata: [6, 12] }],
    [5, 'Aurgon', 'capo', 'Piccone del turno', 'perforante'],
    [6, 'Bardel', 'gregario', 'Mano sigillata', 'psichico'],
    [6, 'Yune', 'bruto', 'Gong', 'tuono', { immunita: ['psichico'] }],
    [6, 'Karth', 'artigliere', 'Lingua sciolta', 'psichico', { gittata: [6, 12] }],
    [6, 'Menulor', 'capo', 'Maschera del rito', 'psichico'],
    [7, 'Nereth', 'gregario', 'Acqua nera', 'necrotico'],
    [7, 'Tuul', 'gregario', 'Dita striscianti', 'freddo', { manovre: ['afferra'], taglia: 'piccola' }],
    [7, 'Vask', 'artigliere', 'Rete d\'ossa', 'perforante', { gittata: [6, 12] }],
    [7, 'Emmerac', 'capo', 'Elmo di ottone', 'contundente'],
    [8, 'Zhurak', 'gregario', 'Mazzo di chiavi', 'contundente'],
    [8, 'Ael', 'bruto', 'Catena viva', 'contundente', { manovre: ['afferra'] }],
    [8, 'Vorgul', 'gregario', 'Manette spezzate', 'contundente', { taglia: 'grande' }],
    [8, 'Ithrenn', 'capo', 'Cento catene', 'contundente', { manovre: ['afferra', 'spingi'] }],
    [9, 'Veth', 'gregario', 'Numeri dipinti', 'psichico'],
    [9, 'Oroc', 'artigliere', 'Timbro', 'necrotico', { gittata: [6, 12] }],
    [9, 'Lisaeu', 'artigliere', 'Mani d\'inchiostro', 'necrotico', { gittata: [4, 8] }],
    [9, 'Kyrmund', 'capo', 'Abaco d\'osso', 'contundente'],
    [10, 'Gaul', 'gregario', 'Ossa strisciate', 'necrotico'],
    [10, 'Ymrik', 'bruto', 'Sedia di pietra', 'contundente'],
    [10, 'Seloth', 'gregario', 'Ancora', 'contundente', { manovre: ['afferra'] }],
    [10, 'Vhaalor', 'capo', 'Corona del primo gettato', 'necrotico'],
    [11, 'Illyr', 'artigliere', 'Mano di cristallo', 'radioso', { gittata: [6, 12] }],
    [11, 'Tsu', 'artigliere', 'Voce senza corpo', 'psichico', { gittata: [6, 12], resistenze: ['contundente', 'perforante', 'tagliente'] }],
    [11, 'Valkor', 'bruto', 'Libro chiuso', 'psichico'],
    [11, 'Yhuun', 'capo', 'Fauci della roccia', 'contundente', { taglia: 'grande' }]
  ];

  /* Punti deboli e resistenze dei comuni, da scoprire colpendo (js/bestiario5e.js): [debole, resiste]. Si ricavano da come sono fatti. */
  const DIFESE = {
    veyrn: ['tagliente', 'contundente'], sodd: ['perforante', 'contundente'],
    ombrell: ['fuoco', 'contundente'], sivane: ['fuoco', 'freddo'], marchak: ['freddo', 'fuoco'],
    isvar: ['fuoco', 'perforante'], pellun: ['tagliente', 'contundente'],
    aelwyn: ['radioso', 'perforante'], lurr: ['contundente', 'freddo'], dolven: ['tagliente', 'contundente'],
    nuvren: ['contundente', 'tagliente'], ghel: ['fuoco', 'perforante'], isaule: ['contundente', 'tuono'],
    dolgrim: ['contundente', 'tagliente'], vesk: ['radioso', 'perforante'], tilmar: ['contundente', 'radioso'],
    bardel: ['tagliente', 'psichico'], yune: ['contundente', null], karth: ['tagliente', 'psichico'],
    nereth: ['freddo', 'fuoco'], tuul: ['tagliente', 'contundente'], vask: ['contundente', 'perforante'],
    zhurak: ['radioso', 'necrotico'], ael: ['contundente', 'perforante'], vorgul: ['perforante', 'necrotico'],
    veth: ['tagliente', 'psichico'], oroc: ['fuoco', 'necrotico'], lisaeu: ['freddo', 'perforante'],
    gaul: ['contundente', 'perforante'], ymrik: ['forza', 'tagliente'], seloth: ['radioso', 'freddo'],
    illyr: ['contundente', 'tagliente'], tsu: ['forza', null], valkor: ['fuoco', 'contundente']
  };

  /* Tratti: una cosa sola per nemico, che il giocatore impara a riconoscere e a cui può rispondere.
     L'effetto è in combat5e.js (trattiAlColpo, trattiAlDanno) e danno5e.js (branco, furia, incitato). Il testo si legge sulla carta del nemico. */
  const TRATTI = {
    branco: { nome: 'In branco', testo: 'Colpisce con vantaggio chi ha già un altro nemico addosso. Non fatevi circondare.' },
    atterra: { nome: 'Atterra', testo: 'Quando colpisce può gettarvi a terra. Si resiste con la Forza.' },
    veleno: { nome: 'Avvelena', testo: 'Chi viene colpito attacca con svantaggio nel suo turno. Si resiste con la Costituzione.' },
    paura: { nome: 'Fa paura', testo: 'Chi viene colpito attacca con svantaggio nel suo turno. Si resiste con la Saggezza.' },
    drena: { nome: 'Beve la vita', testo: 'Recupera metà del danno che fa. Abbattetelo in fretta.' },
    spine: { nome: 'Spine', testo: 'Chi lo colpisce da vicino si ferisce. Meglio da lontano.' },
    scoppia: { nome: 'Scoppia', testo: 'Quando muore ferisce chi gli sta accanto, compagni compresi.' },
    ultimo_fiato: { nome: 'Ultimo fiato', testo: 'La prima volta che cade si rialza con un quarto della Vita.' },
    gru: { nome: 'Uomo della gru', testo: 'Sotto metà Vita strappa l\'argano e colpisce a due caselle. Fategli cadere addosso il carico.' },
    pesa: { nome: 'Pesa la stanza', testo: 'Fa cadere il lato con più eroi. Dividetevi a metà tra sinistra e destra: resta scoperto.' },
    furia: { nome: 'Furia', testo: 'Sotto metà Vita attacca con vantaggio.' },
    comando: { nome: 'Comando', testo: 'A metà Vita incita gli altri: il loro prossimo turno attaccano con vantaggio.' },
    corrode: { nome: 'Corrode', testo: 'Ogni colpo toglie 1 alla Classe Armatura fino a fine scontro (al massimo 2).' }
  };
  const TRATTO_DI = {
    harkul: 'branco', sodd: 'atterra', gruvar: 'gru',
    ombrell: 'drena', sivane: 'paura', marchak: 'branco', dovren: 'pesa',
    isvar: 'spine', moroth: 'veleno', pellun: 'scoppia', sarvik: 'corrode',
    aelwyn: 'veleno', lurr: 'paura', mirak: 'comando',
    nuvren: 'branco', ghel: 'atterra', isaule: 'paura', kordath: 'furia',
    dolgrim: 'atterra', vesk: 'ultimo_fiato', tilmar: 'scoppia', aurgon: 'comando',
    bardel: 'branco', yune: 'atterra', karth: 'veleno', menulor: 'paura',
    nereth: 'drena', vask: 'corrode', emmerac: 'furia',
    zhurak: 'branco', ael: 'spine', vorgul: 'ultimo_fiato', ithrenn: 'comando',
    veth: 'paura', oroc: 'corrode', lisaeu: 'veleno', kyrmund: 'comando',
    gaul: 'ultimo_fiato', ymrik: 'atterra', vhaalor: 'drena',
    illyr: 'scoppia', tsu: 'paura', valkor: 'spine', yhuun: 'furia'
  };

  const slug = (n) => n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

  const difesa = (nome, i) => [(DIFESE[slug(nome)] || [])[i]].filter(Boolean);
  function genera(strato, nome, ruolo, attacco, tipo, extra = {}) {
    const R = RUOLI[ruolo];
    const base = strato <= 6 ? 9 + 5.5 * strato : 42 + 2.5 * (strato - 6);
    // i primi capi sono il primo vero esame di un gruppo di livello 1-3: meno vita e un dado di danno in meno
    const capoMorbido = ruolo === 'capo' && strato <= 3;
    const hp = Math.max(6, Math.round(base * (capoMorbido ? 2 : R.hp)));
    const ca = clamp(10 + Math.round(strato * 0.65) + R.ca, 10, 18);
    const bonus = 2 + Math.round(strato * 0.6) + R.atk;
    const [n, d, b] = DANNO_STRATO[strato];
    const capo = ruolo === 'capo';
    const cr = capo ? CR_PER_STRATO[strato] + 2 : CR_PER_STRATO[strato];
    const stats = {
      FOR: clamp(10 + bonus, 6, 22), DES: clamp(10 + (ca - 10), 8, 22), COS: clamp(10 + Math.floor((hp - 8) / 8) * 2, 8, 22),
      INT: 8 + Math.floor(strato / 2), SAG: 10 + Math.floor(strato / 2) + (capo ? 2 : 0), CAR: 8 + Math.floor(strato / 3) + (capo ? 2 : 0)
    };
    const att = { id: 'att_0', nome: attacco, bonus, danno: [n + (capoMorbido && strato <= 1 ? 0 : R.dado), d, b], tipo };
    if (extra.gittata) att.gittata = [...extra.gittata];
    return {
      id: slug(nome), nome, strato, ruolo, cr, ca, hp, maxHp: hp, vel: extra.vel || 6, taglia: extra.taglia || 'media', stats,
      multiattacco: 1, manovre: extra.manovre || [], tratto: TRATTO_DI[slug(nome)] || null, attacchi: [att],
      resistenze: extra.resistenze || difesa(nome, 1), immunita: extra.immunita || [], vulnerabilita: extra.vulnerabilita || difesa(nome, 0),
      scurovisione: 12, elite: capo, v2: true, img: `nemico_${String(strato + 1).padStart(2, '0')}_${slug(nome)}`
    };
  }

  const NEMICI = {};
  for (const [s, nome, ruolo, att, tipo, extra] of ELENCO) NEMICI[slug(nome)] = genera(s, nome, ruolo, att, tipo, extra);
  // Yhuun sta davanti a Tsathoggua (js/content/capi_v2.js): due capi nello stesso capitolo, quindi il primo dura e picchia meno.
  // Partite simulate: 0-7% di sconfitte da uno a sette giocatori; con i numeri di serie arrivava al 38%.
  { const y = NEMICI.yhuun; y.hp = y.maxHp = Math.round(y.hp * 0.7); y.attacchi[0].danno = [2, 8, 1]; }

  // Ritratti dei boss: due illustrazioni già pronte, finché non c'è la loro.
  // Boss finali (C23 Tsathoggua, C24 Nyarlathotep): mostri completi del motore con tratti leggendari e ricarica
  const BOSS = {
    tsathoggua: { id: 'tsathoggua', nome: 'Tsathoggua', img: 'nemico_12_tsathoggua', strato: 11, ruolo: 'boss', cr: 14, ca: 17, hp: 235, maxHp: 235, vel: 4, taglia: 'enorme',
      stats: { FOR: 22, DES: 8, COS: 22, INT: 14, SAG: 16, CAR: 18 }, multiattacco: 2, manovre: ['afferra'],
      attacchi: [
        { id: 'att_0', nome: 'Pseudopodo', bonus: 10, danno: [3, 8, 4], tipo: 'necrotico', portata: 2 },
        { id: 'att_1', nome: 'Soffio di fango nero', bonus: 10, danno: [4, 8, 2], tipo: 'acido', gittata: [6, 12] }
      ],
      ricarica: { nome: 'Marea del Pozzo', min: 5, cd: 17, stat: 'COS', danno: [6, 8, 0], tipo: 'necrotico' },
      // tana: un effetto all'inizio di ogni giro, a turno, mai lo stesso due volte di fila
      tana: [
        { nome: 'Il fango si alza', testo: 'Il fondo del Pozzo si gonfia e afferra le caviglie.', tipo: 'condizione', stat: 'FOR', cd: 15, condizione: 'trattenuto' },
        { nome: 'Esalazioni del Pozzo', testo: 'Dal fango sale un vapore che brucia la gola.', tipo: 'danno', stat: 'COS', cd: 15, danno: [2, 6, 0], tipoDanno: 'veleno' }
      ],
      resistenzeLeggendarie: 3, azioniLeggendarie: 3,
      resistenze: ['contundente', 'perforante', 'tagliente'], immunita: ['veleno'], vulnerabilita: [],
      scurovisione: 24, elite: true, v2: true, img: 'm_caigo_che_cammina' },
    nyarlathotep: { id: 'nyarlathotep', nome: 'Nyarlathotep', strato: 11, ruolo: 'boss', cr: 16, ca: 18, hp: 200, maxHp: 200, vel: 6, taglia: 'grande',
      stats: { FOR: 14, DES: 18, COS: 20, INT: 24, SAG: 20, CAR: 26 }, multiattacco: 2, manovre: [],
      attacchi: [
        { id: 'att_0', nome: 'Voce del Caos', bonus: 11, danno: [3, 8, 5], tipo: 'psichico', gittata: [6, 12] },
        { id: 'att_1', nome: 'Lama delle Mille Forme', bonus: 11, danno: [3, 10, 4], tipo: 'forza', portata: 2 }
      ],
      ricarica: { nome: 'Frattura del Nome', min: 6, cd: 19, stat: 'SAG', danno: [6, 10, 0], tipo: 'psichico' },
      tana: [
        { nome: 'Mille voci', testo: 'Ognuno sente il proprio nome detto da una voce che non conosce.', tipo: 'condizione', stat: 'SAG', cd: 16, condizione: 'spaventato' },
        { nome: 'Il buio si piega', testo: 'Le ombre si chiudono come una mano.', tipo: 'danno', stat: 'DES', cd: 16, danno: [3, 6, 0], tipoDanno: 'psichico' }
      ],
      resistenzeLeggendarie: 3, azioniLeggendarie: 3,
      resistenze: ['contundente', 'perforante', 'tagliente'], immunita: [], vulnerabilita: [],
      scurovisione: 24, elite: true, v2: true, img: 'm_l_appello' }
  };
  Object.assign(NEMICI, BOSS);

  // I boss finali seguono quanti giocano (1-8): vita, attacchi, azioni leggendarie, danno dell'attacco speciale.
  // Tarato con la campagna simulata per intero (livello 10-14 all'arrivo, armi non magiche): si vince, ma non sempre al primo colpo.
  const SCALA_BOSS = {
    1: { hp: 0.86, multi: 1, legg: 0, dadi: 0.6, ca: -1, atk: 0 },
    2: { hp: 0.9, multi: 1, legg: 1, dadi: 0.7, ca: -1, atk: 0 },
    3: { hp: 1.2, multi: 2, legg: 1, dadi: 0.91, ca: -1, atk: 1 },
    4: { hp: 1.8, multi: 2, legg: 1, dadi: 1.05, ca: -1, atk: 1 },
    5: { hp: 2.2, multi: 2, legg: 2, dadi: 1.12, ca: -1, atk: 1 },
    6: { hp: 2.7, multi: 2, legg: 2, dadi: 1.2, ca: -1, atk: 2 },
    7: { hp: 3.1, multi: 2, legg: 2, dadi: 1.1, ca: -1, atk: 3 },
    8: { hp: 3.8, multi: 3, legg: 3, dadi: 1.2, ca: -1, atk: 3 }
  };
  // 23 dic: l'attacco speciale si annuncia un turno prima (stanza5e.js) e chi sta attento lo evita, quindi più vita e colpi più precisi.
  // Nyarlathotep colpisce la mente da lontano e nessuna armatura aiuta: ha la sua scala.
  const RITOCCHI = { nyarlathotep: {
    1: { hp: 0.85, atk: 1, dadi: 0.6 },
    2: { hp: 0.88, atk: -1, dadi: 0.63 },
    3: { hp: 1.1, atk: -1, dadi: 0.6 },
    4: { hp: 1.5, atk: 0, dadi: 0.72 },
    5: { hp: 1.82, atk: 0, dadi: 0.91 },
    6: { hp: 2.8, atk: 2, dadi: 0.9 },
    7: { hp: 2.9, atk: 2, dadi: 0.75 },
    8: { hp: 3.6, multi: 2, legg: 2, atk: 2, dadi: 0.95 }
  } };
  function perGiocatori(sch, n) {
    if (!sch || sch.ruolo !== 'boss') return sch;
    const g = clamp(Math.floor(n) || 1, 1, 8), k = { ...SCALA_BOSS[g], ...(RITOCCHI[sch.id] || {})[g] };
    const hp = Math.round(sch.hp * k.hp);
    const dadi = (d) => [Math.max(1, Math.round(d[0] * k.dadi)), d[1], d[2]];
    return { ...sch, hp, maxHp: hp, ca: sch.ca + k.ca, multiattacco: k.multi, azioniLeggendarie: k.legg, resistenze: [],
      attacchi: sch.attacchi.map((a) => ({ ...a, bonus: a.bonus + k.atk })),
      ricarica: { ...sch.ricarica, danno: dadi(sch.ricarica.danno) },
      tana: sch.tana.map((t) => (t.danno ? { ...t, danno: dadi(t.danno) } : t)) };
  }

  const scheda = (id) => NEMICI[id] || null;
  const comuni = (strato) => Object.values(NEMICI).filter((n) => n.strato === strato && n.ruolo !== 'capo' && n.ruolo !== 'boss');
  const capo = (strato) => Object.values(NEMICI).find((n) => n.strato === strato && n.ruolo === 'capo') || null;

  const SQ_NEMICI5E = { NEMICI, ELENCO, RUOLI, TRATTI, SCALA_BOSS, RITOCCHI, perGiocatori, scheda, comuni, capo, genera, slug };
  if (isNode) module.exports = SQ_NEMICI5E;
  else root.SQ_NEMICI5E = SQ_NEMICI5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
