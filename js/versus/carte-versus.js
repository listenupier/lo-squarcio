/* Il Baratro — Versus «La Corsa al Fondo»: catalogo delle carte.
   Due mazzi: Soglie (creature, Sussurri, potenziamenti, richiami, voltafaccia) e Reliquiari (equipaggiamento, monouso, lumite).
   Le creature nascono dai 48 nemici v2 (nome, strato, ruolo, immagine). Testi originali del Baratro: niente da altri giochi. */
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const NEM = isNode ? require('../dnd5e/nemici-v2.js') : root.SQ_NEMICI5E;

  const STRATI = ['Haldrim', 'Vessarak', 'Corvenne', 'Dolmor', 'Ymrath', 'Selvane', 'Noruun', 'Thessalor', 'Xhorneth', 'Aumeril', 'Dhurgaal', 'Il Baratro'];
  const SAN_MAX = 20; // Sanità del Versus: scala corta, leggibile su telefono
  const SAN_RITORNO = 10; // il Perduto torna a metà Sanità
  const MANO_MAX = 5;
  const COSTO_STRATO = 1000; // lumite da Caldrith Venn per scendere di uno strato (mai fino al fondo)
  const FINESTRA_MS = 12000; // finestra per intervenire (scelta di Pietro): parte quando chi combatte dice «Combatti»
  const EROE_MS = 60000;     // tempo di chi combatte per leggere, giocare carte e cercare aiuto
  const RISPOSTA_MS = 30000; // tempo che gli resta almeno dopo ogni carta giocata da altri
  const SCOMMESSE_MS = 6000; // se resta solo chi può scommettere
  const PATTO_MS = 20000;    // risposta a un patto
  const SCAMBIO_MS = 30000;  // risposta a uno scambio
  const PREP_MS = 90000;     // prima del primo turno: guardare le carte e vestirsi

  /* ---------- Creature ---------- */
  const BONUS_RUOLO = { gregario: 0, artigliere: 1, bruto: 2, capo: 0 };
  // Ferita per fascia di profondità: cosa succede se fuggi e fallisci
  function feritaPer(strato, ruolo) {
    if (ruolo === 'capo') return strato >= 6 ? { tipo: 'spoglia' } : { tipo: 'strato', n: 1 };
    const f = Math.floor(strato / 3);
    if (ruolo === 'gregario') return [{ tipo: 'san', n: 3 }, { tipo: 'oggetto' }, { tipo: 'san', n: 5 }, { tipo: 'strato', n: 1 }][f];
    if (ruolo === 'artigliere') return [{ tipo: 'oggetto' }, { tipo: 'san', n: 4 }, { tipo: 'strato', n: 1 }, { tipo: 'stigma' }][f];
    return [{ tipo: 'san', n: 4 }, { tipo: 'strato', n: 1 }, { tipo: 'oggetto', n: 2 }, { tipo: 'strato', n: 2 }][f];
  }
  const TESTO_FERITA = {
    san: (f) => `perdi ${f.n} Sanità`,
    oggetto: (f) => (f.n > 1 ? `perdi i tuoi ${f.n} oggetti migliori` : 'perdi il tuo oggetto migliore'),
    strato: (f) => (f.n > 1 ? `risali di ${f.n} strati` : 'risali di uno strato'),
    stigma: () => 'ricevi uno Stigma',
    spoglia: () => 'muori: perdi tutto l\'equipaggiamento, che va agli altri'
  };
  const testoFerita = (f) => (TESTO_FERITA[f.tipo] ? TESTO_FERITA[f.tipo](f) : '');

  function creatura(n) {
    const s = n.strato, capo = n.ruolo === 'capo';
    const forza = capo ? Math.round(4 + s * 1.7) : Math.round(2 + s * 1.5 + BONUS_RUOLO[n.ruolo]);
    return {
      id: n.id, tipo: 'creatura', mazzo: 'soglie', nome: n.nome, ruolo: n.ruolo, strato: s, img: n.img,
      forza, orrore: 1 + Math.floor(s / 3) + (capo ? 1 : 0), premio: 1 + Math.floor(s / 4) + (capo ? 1 : 0),
      strati: capo ? 2 : 1, cd: 10 + Math.floor(s / 2) + (capo ? 2 : 0), ferita: feritaPer(s, n.ruolo),
      testo: `${capo ? 'Signore' : 'Creatura'} di ${STRATI[s]}. Attacca con ${n.attacchi?.[0]?.nome || 'artigli'}.`
    };
  }
  const CREATURE = Object.values(NEM.NEMICI).filter((n) => n.ruolo !== 'boss' && !(n.strato === 11 && n.ruolo === 'capo')).map(creatura);
  // Il Guardiano del fondo: il capo dell'ultimo strato. Non sta nel mazzo: si sfida allo strato 11.
  const GUARDIANO = (() => { const c = creatura(NEM.capo(11)); return { ...c, forza: 18, orrore: 4, premio: 0, strati: 1, cd: 18, guardiano: true, sigillo: 2, titolo: 'il Custode dei sigilli',
    regola: 'Forza 18. Ogni creatura che uccidi allo strato 11 spezza un suo sigillo: +2 contro di lui.', testo: 'Il Guardiano del fondo. Solo chi lo abbatte scende nel Baratro.' }; })();
  // A ogni partita sul fondo attende uno dei Guardiani, ciascuno con la sua regola
  const base = { tipo: 'creatura', mazzo: 'soglie', ruolo: 'capo', strato: 11, premio: 0, strati: 1, guardiano: true, ferita: { tipo: 'strato', n: 1 } };
  const GUARDIANI = [GUARDIANO,
    { ...base, id: 'g_tsathoggua', nome: 'Tsathoggua', titolo: 'il Dormiente', img: 'm_caigo_che_cammina', forza: 15, orrore: 5, cd: 16, sigillo: 2, perdita: 'precipita',
      regola: 'Forza 15, più debole degli altri. Ma chi lo sfida e perde non fugge: precipita di 2 strati e perde 4 Sanità. Ogni sigillo spezzato allo strato 11: +2.', testo: 'Dorme sul fondo. Il suo risveglio costa caro.' },
    { ...base, id: 'g_nyarlathotep', nome: 'Nyarlathotep', titolo: 'il Regista', img: 'm_l_appello', forza: 13, perRivale: 1, cresce: 2, orrore: 4, cd: 18, sigillo: 3,
      regola: 'Forza 13, più 1 per ogni rivale al tavolo. Ogni sfida fallita lo rafforza di 2 per tutti. Ogni sigillo spezzato allo strato 11 vale +3.', testo: 'Ha scritto lui questa corsa. Ride di chi cade.' }
  ];

  /* ---------- Altre Soglie ---------- */
  const SUSSURRI = [
    { id: 'eco_dei_morti', nome: 'Eco dei morti', effetto: { tipo: 'san', n: 4 }, testo: 'I nomi dei morti ti chiamano tutti insieme. Perdi 4 Sanità.' },
    { id: 'voce_nel_pozzo', nome: 'Voce nel pozzo', effetto: { tipo: 'san', n: 6 }, testo: 'Qualcosa sotto di te conosce il tuo nome. Perdi 6 Sanità.' },
    { id: 'corda_spezzata', nome: 'Corda spezzata', effetto: { tipo: 'strato', n: 1 }, testo: 'La fune cede. Risali di uno strato.' },
    { id: 'ruggine_lumite', nome: 'Ruggine di lumite', effetto: { tipo: 'oggetto' }, testo: 'Il metallo marcisce. Perdi il tuo oggetto migliore.' },
    { id: 'mani_vuote', nome: 'Mani vuote', effetto: { tipo: 'scarta', n: 2 }, testo: 'Ti svegli con le tasche cucite. Scarta 2 carte a caso.' },
    { id: 'segno_sul_collo', nome: 'Segno sul collo', effetto: { tipo: 'stigma' }, testo: 'La pelle si apre dove non dovrebbe. Ricevi uno Stigma.' },
    { id: 'ombra_lunga', nome: 'Ombra lunga', effetto: { tipo: 'malus', n: 3 }, testo: 'La tua ombra cammina un passo indietro. -3 al tuo prossimo scontro.' },
    { id: 'debito_venn', nome: 'Debito con Venn', effetto: { tipo: 'lumite', n: 400 }, testo: 'Caldrith Venn riscuote. Perdi 400 lumite.' }
  ].map((c) => ({ ...c, tipo: 'sussurro', mazzo: 'soglie' }));

  const POTENZIAMENTI = [
    { id: 'furia_del_pozzo', nome: 'Furia del pozzo', bonus: 5, testo: 'Gioca su una creatura in scontro: +5 alla sua forza.' },
    { id: 'antico_ridesto', nome: 'Antico ridesto', bonus: 10, testo: 'Gioca su una creatura in scontro: +10 alla sua forza.' },
    { id: 'nebbia_complice', nome: 'Nebbia complice', bonus: 3, testo: 'Gioca su una creatura in scontro: +3 alla sua forza.' },
    { id: 'carne_debole', nome: 'Carne debole', bonus: -5, testo: 'Gioca su una creatura in scontro: -5 alla sua forza.' }
  ].map((c) => ({ ...c, tipo: 'potenziamento', mazzo: 'soglie' }));

  const SPECIALI = [
    { id: 'richiamo_dal_buio', nome: 'Richiamo dal buio', tipo: 'richiamo', testo: 'Durante uno scontro altrui aggiungi una creatura dalla tua mano.' },
    { id: 'voltafaccia', nome: 'Voltafaccia', tipo: 'voltafaccia', testo: 'Se sei l\'alleato in uno scontro: passi dalla parte delle creature. Se l\'eroe perde, prendi lo stesso il premio pattuito. Ricevi lo Stigma Spergiuro.' }
  ].map((c) => ({ ...c, mazzo: 'soglie' }));

  /* ---------- Reliquiari ---------- */
  const EQUIP = [
    ['lanterna_di_lumite', 'Lanterna di lumite', 'mano', 1, 200, { orrore: -1 }],
    ['gancio_da_porto', 'Gancio da porto', 'mano', 2, 300],
    ['falce_di_corvenne', 'Falce di Corvenne', 'due_mani', 4, 600],
    ['ascia_dei_pontieri', 'Ascia dei pontieri', 'mano', 3, 400],
    ['balestra_salmastra', 'Balestra salmastra', 'due_mani', 3, 500, { fuga: 1 }],
    ['coltello_di_osso', 'Coltello di osso', 'mano', 1, 100, { fuga: 1 }],
    ['scudo_di_chiglia', 'Scudo di chiglia', 'mano', 2, 300],
    ['maglia_di_catena', 'Maglia di catena', 'corpo', 2, 300],
    ['corazza_annerita', 'Corazza annerita', 'corpo', 3, 500, null, true],
    ['mantello_di_nebbia', 'Mantello di nebbia', 'corpo', 1, 300, { fuga: 3 }],
    ['elmo_da_palombaro', 'Elmo da palombaro', 'testa', 2, 400, { orrore: -1 }, true],
    ['cappuccio_cucito', 'Cappuccio cucito', 'testa', 1, 200],
    ['maschera_di_sale', 'Maschera di sale', 'testa', 1, 300, { orrore: -1 }],
    ['amuleto_del_nome', 'Amuleto del nome', 'amuleto', 1, 400, { orrore: -1 }],
    ['dente_di_shoggoth', 'Dente di Shoggoth', 'amuleto', 3, 600],
    ['rosario_di_vertebre', 'Rosario di vertebre', 'amuleto', 2, 400],
    ['stivali_del_guado', 'Stivali del guado', 'piedi', 1, 200, { fuga: 2 }],
    ['ferri_da_ghiaccio', 'Ferri da ghiaccio', 'piedi', 2, 300],
    ['ancora_del_martire', 'Àncora del martire', 'due_mani', 6, 800, null, true],
    ['tamburo_di_pelle', 'Tamburo di pelle', 'mano', 2, 300, { orrore: -1 }]
  ].map(([id, nome, slot, bonus, valore, extra, ingombrante]) => ({
    id, nome, tipo: 'equip', mazzo: 'reliquiari', slot, bonus, valore, ingombrante: !!ingombrante, ...(extra || {}),
    testo: `+${bonus} in scontro.` + (extra?.fuga ? ` +${extra.fuga} per fuggire.` : '') + (extra?.orrore ? ' Orrore -1.' : '') + (ingombrante ? ' Ingombrante.' : '')
  }));

  const MONOUSO = [
    { id: 'olio_di_balena', nome: 'Olio di balena', bonus: 3, valore: 100, testo: 'In uno scontro: +3 a una parte, a tua scelta.' },
    { id: 'polvere_nera', nome: 'Polvere nera', bonus: 5, valore: 200, testo: 'In uno scontro: +5 a una parte, a tua scelta.' },
    { id: 'fiala_di_icore', nome: 'Fiala di icore', bonus: 2, valore: 100, testo: 'In uno scontro: +2 a una parte, a tua scelta.' },
    { id: 'sale_benedetto', nome: 'Sale benedetto', bonus: 4, valore: 200, testo: 'In uno scontro: +4 a una parte, a tua scelta.' },
    { id: 'fumo_di_ambra', nome: 'Fumo d\'ambra', fugaCerta: true, valore: 200, testo: 'Se perdi lo scontro, fuggi senza tirare.' },
    { id: 'tintura_di_papavero', nome: 'Tintura di papavero', cura: 6, valore: 200, testo: 'Fuori dallo scontro: recuperi 6 Sanità.' },
    { id: 'preghiera_spezzata', nome: 'Preghiera spezzata', cura: 10, valore: 300, testo: 'Fuori dallo scontro: recuperi 10 Sanità.' },
    { id: 'sigillo_antico', nome: 'Sigillo antico', annulla: true, valore: 300, testo: 'Annulla un Sussurro appena giocato su di te (si usa da solo).' },
    { id: 'sangue_per_sangue', nome: 'Sangue per sangue', bonus: 5, costoSan: 3, valore: 150, testo: 'Nel tuo scontro: +5 alla tua parte, ma perdi 3 Sanità.' }
  ].map((c) => ({ ...c, tipo: 'monouso', mazzo: 'reliquiari' }));

  const ALTRI_RELIQUIARI = [
    { id: 'borsa_di_lumite', nome: 'Borsa di lumite', tipo: 'lumite', lumite: 300, valore: 0, testo: 'Giocala: +300 lumite.' },
    { id: 'scrigno_del_naufrago', nome: 'Scrigno del naufrago', tipo: 'lumite', lumite: 600, valore: 0, testo: 'Giocala: +600 lumite.' },
    { id: 'scorciatoia', nome: 'Scorciatoia nella roccia', tipo: 'scendi', valore: 0, testo: 'Nel tuo turno: scendi di uno strato (mai fino al fondo).' },
    { id: 'mano_lesta', nome: 'Mano lesta', tipo: 'furto', valore: 0, testo: 'Nel tuo turno: ruba una carta a caso dalla mano di un rivale.' }
  ].map((c) => ({ ...c, mazzo: 'reliquiari' }));

  /* ---------- Stigmi del Versus: un potere e un difetto ---------- */
  const STIGMI = {
    branchie: { id: 'branchie', nome: 'Branchie del Giuramento', fuga: 3, forza: -1, testo: '+3 per fuggire, -1 in scontro.' },
    occhio: { id: 'occhio', nome: 'Occhio Calcificato', forza: 1, orrore: 1, testo: '+1 in scontro, Orrore +1 contro di te.' },
    arto: { id: 'arto', nome: 'Arto Protoplasmatico', forza: 3, fuga: -2, testo: '+3 in scontro, -2 per fuggire.' },
    laringe: { id: 'laringe', nome: 'Laringe Alterata', sussurroPesca: true, sanTurno: 1, testo: 'Quando giochi un Sussurro peschi una Soglia; perdi 1 Sanità a inizio turno.' },
    spergiuro: { id: 'spergiuro', nome: 'Spergiuro', forzaAiuto: -2, testo: 'Hai tradito un patto: -2 quando aiuti. Tutti lo vedono.' }
  };
  const STIGMI_CASUALI = ['branchie', 'occhio', 'arto', 'laringe'];
  const STIGMI_MAX = 3;

  /* ---------- Vocazioni (i 6 background v2) ---------- */
  const VOCAZIONI = {
    archivista: { id: 'archivista', nome: "L'Archivista di Velmar", testo: 'Conosce i nomi: Orrore -1 in ogni scontro.', orrore: -1 },
    cacciatore: { id: 'cacciatore', nome: 'Il Cacciatore Ghorun', testo: '+1 in scontro quando combatti da solo.', forzaSolo: 1 },
    chirurgo: { id: 'chirurgo', nome: 'Il Chirurgo Sethis', testo: 'A inizio turno recupera 1 Sanità.', sanTurno: -1 },
    esule: { id: 'esule', nome: "L'Esule Iluen", testo: '+2 per fuggire.', fuga: 2 },
    sangue: { id: 'sangue', nome: 'Il Sangue Morrel', testo: 'Quando aiuti e si vince, peschi un Reliquiario in più.', premioAiuto: 1 },
    predone: { id: 'predone', nome: 'Il Predone Drakan', testo: 'Da Caldrith Venn vende a valore pieno anche le carte in eccesso.', pegnoPieno: true }
  };

  /* ---------- Le Leggi del Baratro: ne vale sempre una, per tutti. Ogni crepa la cambia ---------- */
  const LEGGI = [
    { id: 'marea', nome: 'Marea nera', testo: 'Chi perde uno scontro perde 2 Sanità in più. Chi vince pesca un Reliquiario in più.', fugaSan: 2, premio: 1 },
    { id: 'fame', nome: 'Il pozzo ha fame', testo: 'Le creature hanno +3. Ma chi vince scende di uno strato in più.', forzaCreature: 3, strati: 1 },
    { id: 'corde', nome: 'Corde gemelle', testo: 'Chi aiuta e vince scende anche lui di uno strato.', alleatoScende: true },
    { id: 'svendita', nome: 'Venn svende', testo: 'Uno strato costa 600 lumite invece di 1000.', costoStrato: 600 },
    { id: 'silenzio', nome: 'Silenzio di pietra', testo: 'Nessuno può giocare Sussurri.', muto: true },
    { id: 'occhi', nome: 'Occhi nel buio', testo: 'Le mani sono scoperte: tutti vedono le carte di tutti.', scoperte: true },
    { id: 'ultimi', nome: 'Gli ultimi per primi', testo: 'Chi è più in alto di tutti ha +4 in scontro.', ultimo: 4 },
    { id: 'pioggia', nome: 'Pioggia di lumite', testo: 'Tutti ricevono 200 lumite, e le scommesse pagano il doppio.', dono: 200, scommesse: 2 }
  ];
  const CREPE_MAX = 7; // alla settima il fondo sale: il Guardiano si sfida da qualunque strato
  const POSTA = 100;   // quanto si punta su uno scontro altrui
  const LUMITE_INIZIO = 300;

  /* ---------- I debiti: a testa uno, segreto. Chi lo paga scende di uno strato e pesca ---------- */
  const DEBITI = [
    { id: 'mano_amica', nome: 'La mano amica', ev: 'aiuto', n: 2, testo: 'Aiuta qualcuno a vincere 2 scontri.' },
    { id: 'lama', nome: 'La lama nascosta', ev: 'inganno', n: 1, testo: 'Gioca un inganno: Voltafaccia, Cappio reciso o Lusinga.' },
    { id: 'rovina', nome: 'La rovina altrui', ev: 'rovina', n: 1, testo: 'Rinforza una creatura in uno scontro altrui, e fai perdere chi combatte.' },
    { id: 'azzardo', nome: 'L\'azzardo', ev: 'scommessa', n: 3, testo: 'Vinci 3 scommesse.' },
    { id: 'solitario', nome: 'La corda sola', ev: 'solo', n: 3, testo: 'Vinci 3 scontri senza aiuto.' },
    { id: 'corona', nome: 'La corona spezzata', ev: 'signore', n: 1, testo: 'Abbatti un Signore di strato.' },
    { id: 'lingua', nome: 'La lingua nera', ev: 'sussurro', n: 2, testo: 'Gioca 2 Sussurri sui rivali.' },
    { id: 'catena', nome: 'La catena corta', ev: 'bestia', n: 2, testo: 'Vinci 2 scontri con una bestia al guinzaglio.' },
    { id: 'preda', nome: 'La preda', ev: 'fuga', n: 2, testo: 'Fuggi sano e salvo 2 volte.' }
  ];

  /* ---------- Composizione dei mazzi (copie per carta) ---------- */
  const SOGLIE = [
    // Poco più di metà creature: il resto è interazione (Sussurri, potenziamenti, richiami, tradimenti)
    ...CREATURE.map((c) => [c.id, c.strato <= 3 ? 2 : 1]),
    ...SUSSURRI.map((c) => [c.id, 3]),
    ['furia_del_pozzo', 4], ['antico_ridesto', 2], ['nebbia_complice', 4], ['carne_debole', 3],
    ['richiamo_dal_buio', 4], ['voltafaccia', 4], ['cappio_reciso', 3], ['lusinga', 2]
  ];
  const RELIQUIARI = [
    ...EQUIP.map((c) => [c.id, c.bonus >= 4 ? 1 : 2]),
    ...MONOUSO.map((c) => [c.id, 2]),
    ['borsa_di_lumite', 3], ['scrigno_del_naufrago', 2], ['scorciatoia', 2], ['mano_lesta', 2]
  ];

  /* una creatura battuta si può incatenare: morde per te, finché il tuo dado non fa 1 */
  const bonusBestia = (uid) => { const c = carta(uid); return c && c.tipo === 'creatura' && c.ruolo !== 'capo' && !c.guardiano ? Math.max(1, Math.min(4, Math.round(c.forza / 4))) : 0; };

  const CARTE = {};
  const INGANNI = [
    { id: 'cappio_reciso', nome: 'Cappio reciso', tipo: 'cappio', mazzo: 'soglie', valore: 0, testo: 'In uno scontro con un patto: tagli la corda, l\'alleato precipita fuori e il patto salta.' },
    { id: 'lusinga', nome: 'Lusinga', tipo: 'lusinga', mazzo: 'soglie', valore: 0, testo: 'Quando qualcuno offre un patto a un altro: ti fai avanti tu, e il patto ora è per te.' }
  ];
  for (const c of [...CREATURE, ...GUARDIANI, ...INGANNI, ...SUSSURRI, ...POTENZIAMENTI, ...SPECIALI, ...EQUIP, ...MONOUSO, ...ALTRI_RELIQUIARI]) CARTE[c.id] = c;
  const idDi = (uid) => String(uid).split('#')[0];
  const carta = (uid) => CARTE[idDi(uid)] || null;
  // Quanto conviene tenere una carta in mano (per il Pegno automatico e i bot)
  function pregio(uid) {
    const c = carta(uid); if (!c) return 0;
    const t = { voltafaccia: 320, cappio: 250, lusinga: 200, furto: 260, potenziamento: 230 + (c.bonus || 0) * 10, richiamo: 160, sussurro: 210, scendi: 900, lumite: 400 }[c.tipo];
    if (t != null) return t;
    if (c.tipo === 'equip') return 150 + c.bonus * 60;
    if (c.tipo === 'monouso') return 120 + (c.bonus || 3) * 30;
    if (c.tipo === 'creatura') return 40 + Math.max(0, 8 - c.strato) * 10;
    return c.valore || 0;
  }
  function componi(lista) { const out = []; for (const [id, n] of lista) for (let i = 1; i <= n; i++) out.push(id + '#' + i); return out; }

  const SQ_VSCARTE = {
    STRATI, SAN_MAX, SAN_RITORNO, MANO_MAX, COSTO_STRATO, FINESTRA_MS, EROE_MS, RISPOSTA_MS, SCOMMESSE_MS, PATTO_MS, SCAMBIO_MS, PREP_MS, STIGMI, STIGMI_CASUALI, STIGMI_MAX, VOCAZIONI,
    LEGGI, DEBITI, CREPE_MAX, POSTA, LUMITE_INIZIO, bonusBestia,
    CARTE, GUARDIANO, GUARDIANI, CREATURE, SUSSURRI, POTENZIAMENTI, EQUIP, MONOUSO,
    carta, idDi, testoFerita, pregio, mazzoSoglie: () => componi(SOGLIE), mazzoReliquiari: () => componi(RELIQUIARI)
  };
  if (isNode) module.exports = SQ_VSCARTE; else root.SQ_VSCARTE = SQ_VSCARTE;
})(typeof window !== 'undefined' ? window : globalThis);
