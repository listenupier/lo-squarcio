/* Il Baratro — Versus «La Corsa al Fondo»: catalogo delle carte.
   Due mazzi: Soglie (creature, Sussurri, potenziamenti, richiami, voltafaccia) e Reliquiari (equipaggiamento, monouso, lumite).
   Le creature nascono dai 48 nemici v2 (nome, strato, ruolo, immagine). Testi originali del Baratro: niente da altri giochi. */
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const NEM = isNode ? require('../dnd5e/nemici-v2.js') : root.SQ_NEMICI5E;

  const STRATI = ['Haldrim', 'Vessarak', 'Corvenne', 'Dolmor', 'Ymrath', 'Selvane', 'Noruun', 'Thessalor', 'Xhorneth', 'Aumeril', 'Dhurgaal', 'Il Baratro'];
  const SAN_MAX = 20; // Eco del Versus: scala corta, leggibile su telefono
  const SAN_RITORNO = 10; // il Perduto torna a metà Eco
  const MANO_MAX = 5;
  const CARICO_MAX = 10; // quanto può pesare al massimo, in tutto, ciò che gli altri mettono sul prossimo scontro di qualcuno
  const VENN_FONDO = 9; // Venn non vende oltre questo strato: gli ultimi si conquistano
  const RINCARO = 500; // ogni strato comprato rende più caro il prossimo, per chi compra; e se ne compra uno solo per turno (Pietro, 27 dic)
  const COSTO_STRATO = 1000; // lumite da Caldrith Venn per scendere di uno strato (mai fino al fondo)
  const FINESTRA_MS = 12000; // finestra per intervenire (scelta di Pietro): parte quando chi combatte dice «Combatti»
  const EROE_MS = 60000;     // tempo di chi combatte per leggere, giocare carte e cercare aiuto
  const RISPOSTA_MS = 30000; // tempo che gli resta almeno dopo ogni carta giocata da altri
  const SCOMMESSE_MS = 6000; // se resta solo chi può scommettere
  const AGGUATO_MS = 8000;   // prima della mossa di chi è di turno: gli altri possono aiutarlo o maledirlo (Pietro, 27 dic)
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
    san: (f) => `perdi ${f.n} Eco`,
    oggetto: (f) => (f.n > 1 ? `perdi i tuoi ${f.n} oggetti migliori` : 'perdi il tuo oggetto migliore'),
    strato: (f) => (f.n > 1 ? `risali di ${f.n} strati` : 'risali di uno strato'),
    stigma: () => 'ricevi uno Stigma',
    scarta: (f) => `perdi ${f.n} carte a caso dalla mano`,
    lumite: (f) => `perdi ${f.n} lumite`,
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
  // I nemici della campagna: entrano nel mazzo solo quando la loro figura è dipinta ed è un mostro (Pietro, 27 dic).
  // Quando arriva un disegno nuovo basta aggiungere qui il nome del file: forza e regole ci sono già.
  // Ombrell, Dovren e Pellun sono dipinti ma sembrano oggetti (balla, bilancia, ceppo): aspettano la versione mostro.
  const DIPINTI = [];
  const CREATURE = Object.values(NEM.NEMICI).filter((n) => n.ruolo !== 'boss' && !(n.strato === 11 && n.ruolo === 'capo')).map(creatura);
  /* I mostri della Sfida: ognuno ha la sua regola. Generi: bestia, morto, ferro, nebbia, radice (alcuni oggetti valgono di più contro un genere). */
  const GENERI = { bestia: 'bestie', morto: 'morti', ferro: 'cose di ferro', nebbia: 'cose di nebbia', radice: 'cose di radice' };
  const mostro = (id, nome, img, strato, genere, forza, orrore, ferita, extra) => ({
    id, tipo: 'creatura', mazzo: 'soglie', nome, img, strato, genere, forza, orrore, ferita, ruolo: 'mostro',
    premio: 1 + Math.floor(strato / 4), strati: 1, cd: 10 + Math.floor(strato / 2), ...extra
  });
  const san = (n) => ({ tipo: 'san', n }), sale = (n) => ({ tipo: 'strato', n }), roba = (n) => ({ tipo: 'oggetto', n });
  const MOSTRI = [
    mostro('ratto_di_sentina', 'Ratto di sentina', 'm_topo_sentina', 0, 'bestia', 2, 1, { tipo: 'scarta', n: 1 }, { testo: 'Cresce mangiando corda e dita. È il più debole di quelli che incontrerai.' }),
    mostro('strisciante', 'Strisciante delle radici', 'm_scimmia_radice', 0, 'radice', 3, 1, roba(1), { teme: 'ascia', testo: 'Teme le asce: -4 se ne impugni una.' }),
    mostro('numerato', 'Il Numerato', 'm_matricolato', 1, 'morto', 3, 1, san(3), { perCarta: 1, testo: 'Conta tutto: +1 ogni 2 carte che hai in mano.' }),
    mostro('orecchiuto', "L'Orecchiuto", 'm_il_muto', 1, 'bestia', 4, 1, { tipo: 'lumite', n: 300 }, { avido: 3, testo: 'Sente tintinnare la lumite: +3 se ne hai 500 o più.' }),
    mostro('annegato', "L'Annegato", 'm_annegato_ribasso', 2, 'morto', 8, 2, san(4), { teme: 'sale', testo: 'Teme il sale: -4 se indossi la Maschera di sale.' }),
    mostro('traghettatore', 'Il Traghettatore cieco', 'm_barcaiolo_cieco', 3, 'morto', 9, 2, sale(1), { ricco: 400, testo: 'Il pedaggio di mille morti: chi lo batte prende 400 lumite.' }),
    mostro('medusa_di_nebbia', 'Medusa di nebbia', 'm_medusa_caigo', 3, 'nebbia', 7, 2, san(4), { ignoraArmi: true, testo: 'Le lame la attraversano: gli oggetti che tieni in mano non contano.' }),
    mostro('battaglio_vivo', 'Battaglio vivo', 'm_battaglio_vivo', 4, 'ferro', 9, 2, san(4), { senzaAiuto: true, testo: 'Il suo rintocco copre le grida: non puoi chiedere aiuto.' }),
    mostro('portatore_della_torre', 'Il Portatore della torre', 'm_campanaro', 4, 'ferro', 13, 3, { tipo: 'strato', n: 1 }, { ruolo: 'capo', strati: 2, premio: 3, cd: 14, testo: 'Signore. Porta sulla schiena la torre che lo ha schiacciato. Vale 2 strati.' }),
    mostro('senza_testa', 'Il Senza Testa', 'm_potatore_senza_testa', 5, 'radice', 11, 2, roba(1), { teme: 'ascia', odia: 'cacciatore', testo: 'Odia il Cacciatore Ghorun: +4 contro di lui. Teme le asce: -4 se ne impugni una.' }),
    mostro('carro_affamato', 'Carro affamato', 'm_carrello_senza_guida', 5, 'ferro', 9, 2, roba(2), { perOggetto: 1, testo: 'Fiuta il metallo: +1 per ogni oggetto che indossi.' }),
    mostro('bestia_da_cava', 'Bestia da cava', 'm_mulo_cava', 6, 'bestia', 12, 2, sale(1), { ingombro: 4, testo: 'Carica chi è lento: +4 se indossi un oggetto ingombrante.' }),
    mostro('voce_staccata', 'La Voce staccata', 'm_voce_staccata', 6, 'nebbia', 11, 5, { tipo: 'stigma' }, { ignoraArmi: true, testo: 'Non ha corpo: gli oggetti che tieni in mano non contano. Il suo Orrore è terribile.' }),
    mostro('sordo_di_ossa', "Il Sordo d'ossa", 'm_sordinato', 7, 'morto', 13, 3, sale(1), { dueDadi: true, testo: 'Non sente il dolore: tira due dadi e tiene il più alto.' }),
    mostro('ossario_strisciante', 'Ossario strisciante', 'm_ossario_strisciante', 8, 'morto', 13, 3, { tipo: 'scarta', n: 3 }, { perCrepa: 1, testo: 'Si nutre del Baratro che cede: +1 per ogni crepa.' }),
    mostro('guardiano_dei_ceppi', 'Guardiano dei ceppi', 'm_guardiano_ceppi', 8, 'ferro', 16, 3, sale(2), { cd: 18, testo: 'Dai suoi ceppi non si scappa: fuggire è difficilissimo.' }),
    mostro('madre_dei_rami', 'La Madre dei rami', 'm_madre_brolo', 9, 'radice', 18, 4, { tipo: 'spoglia' }, { ruolo: 'capo', strati: 2, premio: 4, cd: 16, teme: 'ascia', testo: 'Signora. Teme le asce: -4 se ne impugni una. Vale 2 strati.' })
  ];
  // regola in più per i nemici della campagna già dipinti
  const REGOLE_NEMICI = {
    ombrell: { genere: 'bestia', ferita: { tipo: 'lumite', n: 400 }, testo: 'Una balla di stoffa che respira. Inghiotte monete e mani.' },
    pellun: { genere: 'radice', teme: 'ascia', testo: 'Teme le asce: -4 se ne impugni una.' },
    dovren: { genere: 'ferro', perOggetto: 1, testo: 'Signore. Pesa quello che porti: +1 per ogni oggetto che indossi.' }
  };
  for (const c of CREATURE) Object.assign(c, REGOLE_NEMICI[c.id]);

  // Il Guardiano del fondo: il capo dell'ultimo strato. Non sta nel mazzo: si sfida allo strato 11.
  const GUARDIANO = (() => { const c = creatura(NEM.capo(11)); return { ...c, img: 'm_sigillo_vivo', forza: 18, orrore: 4, premio: 0, strati: 1, cd: 18, guardiano: true, sigillo: 2, titolo: 'il Custode dei sigilli',
    regola: 'Forza 18. Ogni creatura che uccidi allo strato 11 spezza un suo sigillo: +2 contro di lui.', testo: 'Il Guardiano del fondo. Solo chi lo abbatte scende nel Baratro.' }; })();
  // A ogni partita sul fondo attende uno dei Guardiani, ciascuno con la sua regola
  const base = { tipo: 'creatura', mazzo: 'soglie', ruolo: 'capo', strato: 11, premio: 0, strati: 1, guardiano: true, ferita: { tipo: 'strato', n: 1 } };
  const GUARDIANI = [GUARDIANO,
    { ...base, id: 'g_tsathoggua', nome: 'Tsathoggua', titolo: 'il Dormiente', img: 'm_caigo_che_cammina', forza: 15, orrore: 5, cd: 16, sigillo: 2, perdita: 'precipita',
      regola: 'Forza 15, più debole degli altri. Ma chi lo sfida e perde non fugge: precipita di 2 strati e perde 4 Eco. Ogni sigillo spezzato allo strato 11: +2.', testo: 'Dorme sul fondo. Il suo risveglio costa caro.' },
    { ...base, id: 'g_nyarlathotep', nome: 'Nyarlathotep', titolo: 'il Regista', img: 'm_l_appello', forza: 13, perRivale: 1, cresce: 2, orrore: 4, cd: 18, sigillo: 3,
      regola: 'Forza 13, più 1 per ogni rivale al tavolo. Ogni sfida fallita lo rafforza di 2 per tutti. Ogni sigillo spezzato allo strato 11 vale +3.', testo: 'Ha scritto lui questa corsa. Ride di chi cade.' }
  ];

  /* ---------- Altre Soglie ---------- */
  const SUSSURRI = [
    { id: 'eco_dei_morti', nome: 'Eco dei morti', effetto: { tipo: 'san', n: 4 }, testo: 'I nomi dei morti ti chiamano tutti insieme. Perdi 4 Eco.' },
    { id: 'voce_nel_pozzo', nome: 'Voce nel pozzo', effetto: { tipo: 'san', n: 6 }, testo: 'Qualcosa sotto di te conosce il tuo nome. Perdi 6 Eco.' },
    { id: 'corda_spezzata', nome: 'Corda spezzata', effetto: { tipo: 'strato', n: 1 }, testo: 'La fune cede. Risali di uno strato.' },
    { id: 'ruggine_lumite', nome: 'Ruggine di lumite', effetto: { tipo: 'oggetto' }, testo: 'Il metallo marcisce. Perdi il tuo oggetto migliore.' },
    { id: 'mani_vuote', nome: 'Mani vuote', effetto: { tipo: 'scarta', n: 2 }, testo: 'Ti svegli con le tasche cucite. Scarta 2 carte a caso.' },
    { id: 'segno_sul_collo', nome: 'Segno sul collo', effetto: { tipo: 'stigma' }, testo: 'La pelle si apre dove non dovrebbe. Ricevi uno Stigma.' },
    { id: 'ombra_lunga', nome: 'Ombra lunga', effetto: { tipo: 'malus', n: 3 }, testo: 'La tua ombra cammina un passo indietro. -3 al tuo prossimo scontro.' },
    { id: 'debito_venn', nome: 'Debito con Venn', effetto: { tipo: 'lumite', n: 400 }, testo: 'Caldrith Venn riscuote. Perdi 400 lumite.' },
    { id: 'fiato_corto', nome: 'Fiato corto', effetto: { tipo: 'malus', n: 5 }, testo: 'L\'aria si fa fango. -5 al tuo prossimo scontro.' },
    { id: 'mani_di_vetro', nome: 'Mani di vetro', effetto: { tipo: 'disarma' }, testo: 'Le dita non stringono più. Le armi che impugni ti tornano in mano, da indossare di nuovo.' },
    { id: 'tasche_bucate', nome: 'Tasche bucate', effetto: { tipo: 'dona' }, testo: 'La tua carta migliore scivola nella mano di chi è più indietro.' },
    { id: 'volto_sbagliato', nome: 'Volto sbagliato', effetto: { tipo: 'vocazione' }, testo: 'Allo specchio c\'è un altro. La tua Vocazione cambia a caso.' },
    { id: 'sete_di_lumite', nome: 'Sete di lumite', effetto: { tipo: 'meta' }, testo: 'La bevi, e non basta. Perdi metà della tua lumite.' },
    { id: 'catena_spezzata', nome: 'Catena spezzata', effetto: { tipo: 'bestia', n: 4 }, testo: 'Il guinzaglio si apre. Perdi la tua bestia, o 4 Eco se non ne hai.' }
  ].map((c) => ({ ...c, tipo: 'sussurro', mazzo: 'soglie' }));

  const POTENZIAMENTI = [
    { id: 'furia_del_pozzo', nome: 'Furia del pozzo', bonus: 5, testo: 'Gioca su una creatura in scontro: +5 alla sua forza.' },
    { id: 'antico_ridesto', nome: 'Antico ridesto', bonus: 10, testo: 'Gioca su una creatura in scontro: +10 alla sua forza.' },
    { id: 'nebbia_complice', nome: 'Nebbia complice', bonus: 3, testo: 'Gioca su una creatura in scontro: +3 alla sua forza.' },
    { id: 'carne_debole', nome: 'Carne debole', bonus: -5, testo: 'Gioca su una creatura in scontro: -5 alla sua forza.' },
    { id: 'cieca_di_rabbia', nome: 'Cieca di rabbia', bonus: 4, testo: 'Gioca su una creatura in scontro: +4 alla sua forza.' },
    { id: 'incoronata', nome: 'Incoronata di ferro', bonus: 6, premio: 1, testo: 'Gioca su una creatura in scontro: +6 alla sua forza, ma porta un Reliquiario in più.' },
    { id: 'gemella', nome: 'La gemella', bonus: 0, doppia: true, testo: 'La creatura è in due: la sua forza raddoppia, e raddoppia anche il premio.' },
    { id: 'mezza_addormentata', nome: 'Mezza addormentata', bonus: -7, testo: 'Gioca su una creatura in scontro: -7 alla sua forza.' }
  ].map((c) => ({ ...c, tipo: 'potenziamento', mazzo: 'soglie' }));

  const SPECIALI = [
    { id: 'richiamo_dal_buio', nome: 'Richiamo dal buio', tipo: 'richiamo', testo: 'Durante uno scontro altrui aggiungi una creatura dalla tua mano.' },
    { id: 'voltafaccia', nome: 'Voltafaccia', tipo: 'voltafaccia', testo: 'Se sei l\'alleato in uno scontro: passi dalla parte delle creature. Se l\'eroe perde, prendi lo stesso il premio pattuito. Ricevi lo Stigma Spergiuro.' }
  ].map((c) => ({ ...c, mazzo: 'soglie' }));

  /* Eventi: succedono a tutto il tavolo. Dietro la Soglia accadono subito; dalla mano si giocano nel proprio turno. */
  const EVENTI = [
    { id: 'fiera_dei_morti', nome: 'Fiera dei morti', ev: 'fiera', testo: 'I morti svendono: tutti pescano un Reliquiario.' },
    { id: 'notte_lunga', nome: 'Notte lunga', ev: 'notte', testo: 'I lumi si spengono. Tutti perdono 2 Eco.' },
    { id: 'canto_lontano', nome: 'Canto lontano', ev: 'canto', testo: 'Per un attimo il buio tace. Tutti recuperano 4 Eco.' },
    { id: 'frana', nome: 'Frana', ev: 'frana', testo: 'Il pozzo cede sotto chi è più in fondo: risale di uno strato.' },
    { id: 'corda_lanciata', nome: 'Corda lanciata', ev: 'corda', testo: 'Qualcuno getta una fune a chi è più indietro: scende di uno strato.' },
    { id: 'mani_scambiate', nome: 'Mani scambiate', ev: 'mani', testo: 'Ognuno passa tutte le carte che ha in mano a chi gioca dopo di lui.' },
    { id: 'gabella', nome: 'La gabella', ev: 'gabella', testo: 'Caldrith Venn tassa il più ricco: metà della sua lumite va divisa fra gli altri.' },
    { id: 'nomi_confusi', nome: 'Nomi confusi', ev: 'nomi', testo: 'Ognuno si sveglia con la Vocazione di chi gioca dopo di lui.' },
    { id: 'schianto', nome: 'Lo schianto', ev: 'crepa', testo: 'Si apre una crepa: la Legge cambia.' },
    { id: 'conto_aperto', nome: 'Conto aperto', ev: 'conto', testo: 'Chi scopre questa carta pesca 2 Reliquiari, ma perde 3 Eco.' }
  ].map((c) => ({ ...c, tipo: 'evento', mazzo: 'soglie', valore: 0 }));

  /* ---------- Reliquiari ---------- */
  const EQUIP = [
    ['lanterna_di_lumite', 'Lanterna di lumite', 'mano', 1, 200, { orrore: -1 }],
    ['gancio_da_porto', 'Gancio da porto', 'mano', 2, 300],
    ['falce_di_corvenne', 'Falce di Corvenne', 'due_mani', 4, 600],
    ['ascia_dei_pontieri', 'Ascia dei pontieri', 'mano', 3, 400, { tag: 'ascia' }],
    ['balestra_salmastra', 'Balestra salmastra', 'due_mani', 3, 500, { fuga: 1 }],
    ['coltello_di_osso', 'Coltello di osso', 'mano', 1, 100, { fuga: 1 }],
    ['scudo_di_chiglia', 'Scudo di chiglia', 'mano', 2, 300],
    ['maglia_di_catena', 'Maglia di catena', 'corpo', 2, 300],
    ['corazza_annerita', 'Corazza annerita', 'corpo', 3, 500, null, true],
    ['mantello_di_nebbia', 'Mantello di nebbia', 'corpo', 1, 300, { fuga: 3 }],
    ['elmo_da_palombaro', 'Elmo da palombaro', 'testa', 2, 400, { orrore: -1 }, true],
    ['cappuccio_cucito', 'Cappuccio cucito', 'testa', 1, 200],
    ['maschera_di_sale', 'Maschera di sale', 'testa', 1, 300, { orrore: -1, tag: 'sale' }],
    ['amuleto_del_nome', 'Amuleto del nome', 'amuleto', 1, 400, { orrore: -1 }],
    ['dente_di_shoggoth', 'Dente di Shoggoth', 'amuleto', 3, 600],
    ['rosario_di_vertebre', 'Rosario di vertebre', 'amuleto', 2, 400],
    ['stivali_del_guado', 'Stivali del guado', 'piedi', 1, 200, { fuga: 2 }],
    ['ferri_da_ghiaccio', 'Ferri da ghiaccio', 'piedi', 2, 300],
    ['ancora_del_martire', 'Àncora del martire', 'due_mani', 6, 800, null, true],
    ['tamburo_di_pelle', 'Tamburo di pelle', 'mano', 2, 300, { orrore: -1 }],
    ['tridente_del_porto', 'Tridente del porto', 'due_mani', 3, 500, { contro: 'bestia', piu: 3 }],
    ['mazzafrusto_del_becchino', 'Mazzafrusto del becchino', 'mano', 2, 400, { contro: 'morto', piu: 3 }],
    ['martello_spaccaferro', 'Martello spaccaferro', 'mano', 2, 400, { contro: 'ferro', piu: 3 }],
    ['falcetto_delle_radici', 'Falcetto delle radici', 'mano', 1, 300, { contro: 'radice', piu: 4 }],
    ['scettro_spento', 'Scettro spento', 'amuleto', 1, 300, { contro: 'nebbia', piu: 5 }],
    ['spadone_del_carnefice', 'Spadone del carnefice', 'due_mani', 5, 700, null, true],
    ['stocco_sottile', 'Stocco sottile', 'mano', 3, 500],
    ['frusta_di_tendini', 'Frusta di tendini', 'mano', 1, 300, { guinzaglio: 3 }],
    ['arco_di_costola', 'Arco di costola', 'due_mani', 3, 500, { solo: 2 }],
    ['ascia_del_boia', 'Ascia del boia', 'due_mani', 4, 600, { tag: 'ascia' }],
    ['alabarda_del_custode', 'Alabarda del custode', 'due_mani', 3, 500, { aiuto: 3 }],
    ['fionda_del_monello', 'Fionda del monello', 'mano', 1, 200, { ultimo: 3 }],
    ['cuoio_da_strisciante', 'Cuoio da strisciante', 'corpo', 1, 300, { fuga: 2, solo: 1 }]
  ].map(([id, nome, slot, bonus, valore, extra, ingombrante]) => ({
    id, nome, tipo: 'equip', mazzo: 'reliquiari', slot, bonus, valore, ingombrante: !!ingombrante, ...(extra || {}),
    testo: `+${bonus} in scontro.` + (extra?.fuga ? ` +${extra.fuga} per fuggire.` : '') + (extra?.orrore ? ' Orrore -1.' : '') + (extra?.contro ? ` Altri +${extra.piu} contro le ${GENERI[extra.contro]}.`.replace('le morti', 'i morti') : '') + (extra?.solo ? ` Altri +${extra.solo} se combatti da solo.` : '') + (extra?.aiuto ? ` Altri +${extra.aiuto} quando aiuti.` : '') + (extra?.ultimo ? ` Altri +${extra.ultimo} se nessuno è più in alto di te.` : '') + (extra?.guinzaglio ? ` Altri +${extra.guinzaglio} se hai una bestia al guinzaglio.` : '') + (ingombrante ? ' Ingombrante.' : '')
  }));

  const MONOUSO = [
    { id: 'olio_di_balena', nome: 'Olio di balena', bonus: 3, valore: 100, testo: 'In uno scontro: +3 a una parte, a tua scelta.' },
    { id: 'polvere_nera', nome: 'Polvere nera', bonus: 5, valore: 200, testo: 'In uno scontro: +5 a una parte, a tua scelta.' },
    { id: 'fiala_di_icore', nome: 'Fiala di icore', bonus: 2, valore: 100, testo: 'In uno scontro: +2 a una parte, a tua scelta.' },
    { id: 'sale_benedetto', nome: 'Sale benedetto', bonus: 4, valore: 200, testo: 'In uno scontro: +4 a una parte, a tua scelta.' },
    { id: 'fumo_di_ambra', nome: 'Fumo d\'ambra', fugaCerta: true, valore: 200, testo: 'Se perdi lo scontro, fuggi senza tirare.' },
    { id: 'tintura_di_papavero', nome: 'Tintura di papavero', cura: 6, valore: 200, testo: 'Fuori dallo scontro: recuperi 6 Eco.' },
    { id: 'preghiera_spezzata', nome: 'Preghiera spezzata', cura: 10, valore: 300, testo: 'Fuori dallo scontro: recuperi 10 Eco.' },
    { id: 'sigillo_antico', nome: 'Sigillo antico', annulla: true, valore: 300, testo: 'Annulla un Sussurro appena giocato su di te (si usa da solo).' },
    { id: 'sangue_per_sangue', nome: 'Sangue per sangue', bonus: 5, costoSan: 3, valore: 150, testo: 'Nel tuo scontro: +5 alla tua parte, ma perdi 3 Eco.' },
    { id: 'bende_pulite', nome: 'Bende pulite', cura: 4, valore: 100, testo: 'Fuori dallo scontro: recuperi 4 Eco.' },
    { id: 'ascia_da_lancio', nome: 'Ascia da lancio', bonus: 3, valore: 100, testo: 'In uno scontro: +3 a una parte, a tua scelta.' },
    { id: 'dado_limato', nome: 'Dado limato', dadoMin: 4, valore: 200, testo: 'Nel tuo scontro: il tuo dado fa almeno 4.' }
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
    laringe: { id: 'laringe', nome: 'Laringe Alterata', sussurroPesca: true, sanTurno: 1, testo: 'Quando giochi un Sussurro peschi una Soglia; perdi 1 Eco a inizio turno.' },
    spergiuro: { id: 'spergiuro', nome: 'Spergiuro', forzaAiuto: -2, testo: 'Hai tradito un patto: -2 quando aiuti. Tutti lo vedono.' }
  };
  const STIGMI_CASUALI = ['branchie', 'occhio', 'arto', 'laringe'];
  const STIGMI_MAX = 3;

  /* ---------- Vocazioni (i 6 background v2) ---------- */
  const VOCAZIONI = {
    archivista: { id: 'archivista', nome: "L'Archivista di Velmar", testo: 'Conosce i nomi: Orrore -1 in ogni scontro.', orrore: -1 },
    cacciatore: { id: 'cacciatore', nome: 'Il Cacciatore Ghorun', testo: '+1 in scontro quando combatti da solo.', forzaSolo: 1 },
    chirurgo: { id: 'chirurgo', nome: 'Il Chirurgo Sethis', testo: 'A inizio turno recupera 1 Eco.', sanTurno: -1 },
    esule: { id: 'esule', nome: "L'Esule Iluen", testo: '+2 per fuggire.', fuga: 2 },
    sangue: { id: 'sangue', nome: 'Il Sangue Morrel', testo: 'Quando aiuti e si vince, peschi un Reliquiario in più.', premioAiuto: 1 },
    predone: { id: 'predone', nome: 'Il Predone Drakan', testo: 'Da Caldrith Venn vende a valore pieno anche le carte in eccesso.', pegnoPieno: true }
  };

  // La Vocazione non si sceglie: la prima arriva con la mano iniziale, le altre si trovano nel mazzo e si cambiano giocandole
  const CARTE_VOCAZIONE = Object.values(VOCAZIONI).map((v) => ({ id: 'voc_' + v.id, voc: v.id, nome: v.nome, tipo: 'vocazione', mazzo: 'soglie', valore: 0, testo: `Giocala: diventa la tua Vocazione. ${v.testo}` }));

  /* ---------- L'aspetto: si crea, ma non cambia le regole ---------- */
  const STIRPI = { umano: ['Umano', 'Umana'], elfo: ['Elfo', 'Elfa'], mezzelfo: ['Mezzelfo', 'Mezzelfa'], nano: ['Nano', 'Nana'], gnomo: ['Gnomo', 'Gnoma'], halfling: ['Halfling', 'Halfling'], mezzorco: ['Orco', 'Orchessa'], tiefling: ['Tiefling', 'Tiefling'], dragonide: ['Dragonide', 'Dragonide'],
    goliath: ['Goliath', 'Goliath'], aasimar: ['Aasimar', 'Aasimar'], duergar: ['Duergar', 'Duergar'], goblin: ['Goblin', 'Goblin'], hobgoblin: ['Hobgoblin', 'Hobgoblin'], changeling: ['Changeling', 'Changeling'],
    ferrato: ['Ferrato', 'Ferrata'], bugbear: ['Bugbear', 'Bugbear'], lucertola: ['Uomo lucertola', 'Donna lucertola'], coboldo: ['Coboldo', 'Coboldo'], kenku: ['Kenku', 'Kenku'], tabaxi: ['Tabaxi', 'Tabaxi'] };
  const ABITI = { leggero: 'Abiti da viaggio', corazzato: 'Corazza', incantatore: 'Vesti da studioso' };
  const ASPETTI = Object.keys(STIRPI).flatMap((s) => ['uomo', 'donna'].flatMap((g) => Object.keys(ABITI).map((a) => `${s}-${g}-${a}`)));

  /* ---------- Le Leggi del Baratro: ne vale sempre una, per tutti. Ogni crepa la cambia ---------- */
  const LEGGI = [
    { id: 'marea', nome: 'Marea nera', testo: 'Chi perde uno scontro perde 2 Eco in più. Chi vince pesca un Reliquiario in più.', fugaSan: 2, premio: 1 },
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
    ...MOSTRI.concat(CREATURE.filter((c) => DIPINTI.includes(c.img))).map((c) => [c.id, c.strato <= 6 ? 4 : 3]),
    ...SUSSURRI.map((c) => [c.id, 2]),
    ...EVENTI.map((c) => [c.id, ['mani_scambiate', 'nomi_confusi', 'notte_lunga', 'conto_aperto'].includes(c.id) ? 1 : 2]),
    ['furia_del_pozzo', 3], ['antico_ridesto', 2], ['nebbia_complice', 3], ['carne_debole', 2], ['cieca_di_rabbia', 2], ['incoronata', 2], ['gemella', 2], ['mezza_addormentata', 2],
    ['richiamo_dal_buio', 4], ['voltafaccia', 4], ['cappio_reciso', 3], ['lusinga', 2],
    ...CARTE_VOCAZIONE.map((c) => [c.id, 1])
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
  for (const c of [...CARTE_VOCAZIONE, ...CREATURE, ...MOSTRI, ...EVENTI, ...GUARDIANI, ...INGANNI, ...SUSSURRI, ...POTENZIAMENTI, ...SPECIALI, ...EQUIP, ...MONOUSO, ...ALTRI_RELIQUIARI]) CARTE[c.id] = c;
  const idDi = (uid) => String(uid).split('#')[0];
  const carta = (uid) => CARTE[idDi(uid)] || null;
  // Quanto conviene tenere una carta in mano (per il Pegno automatico e i bot)
  function pregio(uid) {
    const c = carta(uid); if (!c) return 0;
    const t = { voltafaccia: 320, cappio: 250, lusinga: 200, furto: 260, potenziamento: 230 + (c.bonus || 0) * 10, richiamo: 160, sussurro: 210, vocazione: 90, evento: 120, scendi: 900, lumite: 400 }[c.tipo];
    if (t != null) return t;
    if (c.tipo === 'equip') return 150 + c.bonus * 60 + ((c.piu || c.solo || c.guinzaglio || 0) * 15);
    if (c.tipo === 'monouso') return 120 + (c.bonus || 3) * 30;
    if (c.tipo === 'creatura') return 40 + Math.max(0, 8 - c.strato) * 10;
    return c.valore || 0;
  }
  function componi(lista) { const out = []; for (const [id, n] of lista) for (let i = 1; i <= n; i++) out.push(id + '#' + i); return out; }

  const SQ_VSCARTE = {
    RINCARO, VENN_FONDO, CARICO_MAX, MOSTRI, EVENTI, GENERI, DIPINTI,
    STRATI, SAN_MAX, SAN_RITORNO, MANO_MAX, COSTO_STRATO, FINESTRA_MS, EROE_MS, RISPOSTA_MS, SCOMMESSE_MS, AGGUATO_MS, PATTO_MS, SCAMBIO_MS, PREP_MS, STIGMI, STIGMI_CASUALI, STIGMI_MAX, VOCAZIONI,
    STIRPI, ABITI, ASPETTI, LEGGI, DEBITI, CREPE_MAX, POSTA, LUMITE_INIZIO, bonusBestia,
    CARTE, GUARDIANO, GUARDIANI, CREATURE, SUSSURRI, POTENZIAMENTI, EQUIP, MONOUSO,
    carta, idDi, testoFerita, pregio, mazzoSoglie: () => componi(SOGLIE), mazzoReliquiari: () => componi(RELIQUIARI)
  };
  if (isNode) module.exports = SQ_VSCARTE; else root.SQ_VSCARTE = SQ_VSCARTE;
})(typeof window !== 'undefined' ? window : globalThis);
