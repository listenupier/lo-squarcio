/* Il Baratro v2 — I 31 finali canonici (27 morali A-F + 4 cosmici) e la selezione deterministica. */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';

  const FINALI = [
    // A. Chiudere col proprio nome (6)
    { id: 'f01_chiudi_archivista', n: 1, gruppo: 'A', bg: 'archivista', ruolo: 'complice', titolo: 'Il registro bruciato',
      testo: 'Chiudete il varco con il nome dell\'Archivista di Velmar. Nessuno lo ricorda più, e il Concilio che lo aveva usato brucia tutti i suoi registri prima dell\'alba.',
      perdita: 'Ilwen Marr, che lo aveva seguito fino al fondo.' },
    { id: 'f02_chiudi_cacciatore', n: 2, gruppo: 'A', bg: 'cacciatore', ruolo: 'complice', titolo: 'Il nome cancellato',
      testo: 'Il Cacciatore Ghorun si sacrifica per serrare il varco. Il suo nome entra nel registro dei cancellati senza memoria né lapide.',
      perdita: 'Aldous Marr, che lo scambia per il proprio figlio.' },
    { id: 'f03_chiudi_chirurgo', n: 3, gruppo: 'A', bg: 'chirurgo', ruolo: 'mercenario', titolo: 'L\'ultimo pagamento',
      testo: 'Il Chirurgo Sethis chiude il varco con il proprio nome. L\'ultimo pagamento arriva in lumite fredda; poi nessuno lo chiama più.',
      perdita: 'La memoria della Maestra, già morta da tempo.' },
    { id: 'f04_chiudi_esule', n: 4, gruppo: 'A', bg: 'esule', ruolo: 'profeta', titolo: 'Fuori dai sogni',
      testo: 'L\'Esule Iluen crede di salvare il mondo con il sacrificio. Il sogno di Hypnos lo accoglie, e il suo nome svanisce dai sogni dei compagni.',
      perdita: 'Ysmera Tolle, che lo sognava ogni notte.' },
    { id: 'f05_chiudi_morrel', n: 5, gruppo: 'A', bg: 'morrel', ruolo: 'vittima', titolo: 'L\'ultimo nome del Cancello',
      testo: 'Sangue Morrel chiude il varco con il sangue di Innsmouth. Il suo nome diventa l\'ultima riga incisa sul Cancello.',
      perdita: 'Ilwen Marr, che non lo dimentica ma non lo riconosce più.' },
    { id: 'f06_chiudi_predone', n: 6, gruppo: 'A', bg: 'predone', ruolo: 'mercenario', titolo: 'Debito saldato',
      testo: 'Il Predone Drakan si sacrifica per estinguere il debito di Aldric. Il giorno dopo, Aldric Vael non ricorda nemmeno la sua faccia.',
      perdita: 'Aldric Vael.' },

    // B. Aprire per salvare qualcuno (6)
    { id: 'f07_apri_archivista', n: 7, gruppo: 'B', bg: 'archivista', ruolo: 'complice', titolo: 'Il ritorno senza memoria',
      testo: 'Aprite il Cancello per riportare indietro la Maestra. Lei risale viva fino ad Aldrenn, ma non conserva alcun ricordo del Concilio.',
      perdita: 'Il diario dell\'Archivista.' },
    { id: 'f08_apri_cacciatore', n: 8, gruppo: 'B', bg: 'cacciatore', ruolo: 'complice', titolo: 'Uno risale, uno resta',
      testo: 'Il Cacciatore forza il varco per salvare Ilwen. Lei torna alla luce, mentre lui rimane chiuso nel Baratro.',
      perdita: 'La vita del Cacciatore.' },
    { id: 'f09_apri_chirurgo', n: 9, gruppo: 'B', bg: 'chirurgo', ruolo: 'mercenario', titolo: 'Il prezzo della mano',
      testo: 'Il Chirurgo apre il varco per strappare Aldous al fondo. Il Cancello accetta lo scambio e pretende la sua mano destra.',
      perdita: 'La mano destra del Chirurgo.' },
    { id: 'f10_apri_esule', n: 10, gruppo: 'B', bg: 'esule', ruolo: 'profeta', titolo: 'La veglia di Aldrenn',
      testo: 'L\'Esule apre il passo per liberare i sognatori. Hypnos li lascia andare, ma il sonno abbandona per sempre la città di Aldrenn.',
      perdita: 'La quiete della città di Aldrenn.' },
    { id: 'f11_apri_morrel', n: 11, gruppo: 'B', bg: 'morrel', ruolo: 'vittima', titolo: 'Sangue mescolato',
      testo: 'Sangue Morrel apre per salvare la stirpe di Innsmouth. Il sangue si libera, e gli ibridi si mescolano attorno al Cancello.',
      perdita: 'Ilwen Marr.' },
    { id: 'f12_apri_predone', n: 12, gruppo: 'B', bg: 'predone', ruolo: 'mercenario', titolo: 'Riscossione finale',
      testo: 'Il Predone apre per riscuotere il debito di Aldric. Aldric attraversa il varco e sopravvive; il Predone cade sulla soglia.',
      perdita: 'Il Predone Drakan.' },

    // C. Lasciare il varco aperto (6)
    { id: 'f13_aperto_archivista', n: 13, gruppo: 'C', bg: 'archivista', ruolo: 'complice', titolo: 'La città sommersa',
      testo: 'Non chiudete il varco. Cthulhu risale dalle acque profonde e Aldrenn viene sommersa pietra dopo pietra.',
      perdita: 'Aldrenn.' },
    { id: 'f14_aperto_cacciatore', n: 14, gruppo: 'C', bg: 'cacciatore', ruolo: 'complice', titolo: 'Il peso del ritorno',
      testo: 'Il Cacciatore lascia il varco aperto e tenta la risalita. Il debito lasciato laggiù continua a gravare su chi resta in superficie.',
      perdita: 'Ilwen Marr.' },
    { id: 'f15_aperto_chirurgo', n: 15, gruppo: 'C', bg: 'chirurgo', ruolo: 'mercenario', titolo: 'Il conto dei corpi',
      testo: 'Il Chirurgo non chiude e resta a osservare. Il varco si allarga, e lui si limita a contare i corpi.',
      perdita: 'Aldous Marr.' },
    { id: 'f16_aperto_esule', n: 16, gruppo: 'C', bg: 'esule', ruolo: 'profeta', titolo: 'Il mondo sognato',
      testo: 'L\'Esule lascia il varco aperto per fede. Il sogno di Hypnos straripa dal Baratro e prende il posto del mondo.',
      perdita: 'Ysmera Tolle.' },
    { id: 'f17_aperto_morrel', n: 17, gruppo: 'C', bg: 'morrel', ruolo: 'vittima', titolo: 'Vendetta di Innsmouth',
      testo: 'Sangue Morrel non chiude, per vendetta. Ciò che apparteneva a Innsmouth torna in superficie.',
      perdita: 'Ilwen Marr.' },
    { id: 'f18_aperto_predone', n: 18, gruppo: 'C', bg: 'predone', ruolo: 'mercenario', titolo: 'Fuga con le reliquie',
      testo: 'Il Predone non chiude e fugge con le reliquie. Il varco si richiude da solo alle sue spalle, e lui non trova mai la via del ritorno.',
      perdita: 'Il Predone è perduto nel Baratro.' },

    // D. Ritardare col sigillo (3)
    { id: 'f19_sigillo_complice', n: 19, gruppo: 'D', ruolo: 'complice', titolo: 'La pietra provvisoria',
      testo: 'Sigillate il varco con una pietra provvisoria. Azathoth continua a dormire, ma il prezzo della tregua ricade su Aldrenn.',
      perdita: 'Maelis Ornavane.' },
    { id: 'f20_sigillo_vittima', n: 20, gruppo: 'D', ruolo: 'vittima', titolo: 'Tregua in fuga',
      testo: 'Sigillate il passo e fuggite verso la superficie. Il Concilio ritrova comunque le tracce della compagnia.',
      perdita: 'Aldous Marr.' },
    { id: 'f21_sigillo_mercenario', n: 21, gruppo: 'D', ruolo: 'mercenario', titolo: 'Il patto di Caldrith',
      testo: 'Sigillate il varco per denaro. Caldrith Venn si presenta all\'uscita per riscuotere fino all\'ultima moneta del patto.',
      perdita: 'Il patto con Caldrith Venn.' },

    // E. Tradimento e conflitto (5)
    { id: 'f22_lutto', n: 22, gruppo: 'E', titolo: 'Il Lutto si ripete',
      testo: 'Il varco si chiude sul nome di qualcun altro, come si è sempre fatto. Aldrenn torna a bruciare i nomi per conto del Concilio. Nulla nel ciclo è cambiato.',
      perdita: 'La Maestra, già morta, ridotta a un simbolo.' },
    { id: 'f23_concilio', n: 23, gruppo: 'E', titolo: 'Il Concilio vince',
      testo: 'Il nome di Aldous Marr apre le ossa quanto basta perché Ilwen risalga. Ma l\'uomo che avevate venduto a Corvenne ha parlato, e i nomi cancellati restano cancellati. All\'uscita delle cantine, i Ceneri arrestano Ilwen Marr.',
      perdita: 'Ilwen Marr.' },
    { id: 'f24_ilwen_viva', n: 24, gruppo: 'E', titolo: 'Ilwen viva, Aldous morto',
      testo: 'Aldous Marr prende il posto della figlia sul bordo del Cancello. Le ossa si aprono il tempo di un conto, e Ilwen risale da sola. Non sa chi ringraziare.',
      perdita: 'Aldous Marr.' },
    { id: 'f25_maelis_tradisce', n: 25, gruppo: 'E', titolo: 'Maelis tradisce',
      testo: 'Maelis Ornavane consegna la compagnia ai Ceneri del Concilio prima che possiate raggiungere la superficie.',
      perdita: 'Ysmera Tolle.' },
    { id: 'f26_aldric_debito', n: 26, gruppo: 'E', titolo: 'Aldric riscuote il debito',
      testo: 'Aldric Vael apre il Cancello in nome della Compagnia Grigia e reclama ciò che gli era stato promesso.',
      perdita: 'La Compagnia Grigia.' },

    // F. Finale nascosto (1)
    { id: 'f27_sigillo_condiviso', n: 27, gruppo: 'F', nascosto: true, titolo: 'Il sigillo condiviso',
      testo: 'Chiudete il varco incidendo insieme il nome di un alleato scelto dal gruppo. Il suo nome entra nel registro, ma questa volta nessuno lo dimentica perché tutti voi lo ricordate.',
      perdita: 'L\'alleato scelto, ricordato per sempre dalla compagnia.' },

    // Cosmici (4)
    { id: 'f28_follia', n: 28, gruppo: 'cosmico', titolo: 'Follia',
      testo: 'Cthulhu risale dal fondo. La mente della compagnia si spezza e vede la città sommersa per sempre.',
      perdita: 'La ragione della compagnia.' },
    { id: 'f29_risveglio', n: 29, gruppo: 'cosmico', titolo: 'Risveglio',
      testo: 'Azathoth si sveglia. Il mondo cambia forma in un istante e nessuno ricorda come fosse prima.',
      perdita: 'Ogni forma e memoria del mondo.' },
    { id: 'f30_trasformazione', n: 30, gruppo: 'cosmico', titolo: 'Trasformazione',
      testo: 'I corpi della compagnia mutano in Shoggoth. Da questa notte custodite il varco per l\'eternità.',
      perdita: 'L\'umanità della compagnia.' },
    { id: 'f31_sacrificio', n: 31, gruppo: 'cosmico', titolo: 'Sacrificio totale',
      testo: 'Sacrificate tutti i vostri nomi insieme sul Cancello. Aldrenn resta in piedi, ma nessuno in città ricorda chi l\'abbia salvata.',
      perdita: 'Tutti i nomi della compagnia.' }
  ];

  const BG_RUOLO = {
    archivista: 'complice', cacciatore: 'complice',
    chirurgo: 'mercenario', predone: 'mercenario',
    esule: 'profeta', morrel: 'vittima'
  };
  // id del background nel gioco (D5.BACKGROUND) quando non coincide con quello dei finali
  const ALIAS_BG = { sangue: 'morrel'
  };

  function leaderBg(S) {
    const membri = (S && S.membri) || [];
    const pgs = (S && S.pgs) || {};
    const vivi = membri.map((id) => pgs[id]).filter((p) => p && p.stato !== 'morto');
    // chi ha detto il nome (o deciso il varco), se è ancora al tavolo; altrimenti il primo in piedi
    const attore = S && S.c && S.c.decide && vivi.find((x) => x.id === S.c.decide);
    const p = attore || vivi[0] || Object.values(pgs)[0];
    const raw = String((p && (p.bg || p.background || p.archetipo)) || '').toLowerCase();
    for (const k of Object.keys(BG_RUOLO)) if (raw.includes(k)) return k;
    for (const k of Object.keys(ALIAS_BG)) if (raw.includes(k)) return ALIAS_BG[k];
    return 'archivista';
  }

  function mediaSan(S) {
    const pgs = Object.values((S && S.pgs) || {}).filter((p) => p && Number.isFinite(p.san));
    if (!pgs.length) return 100;
    return pgs.reduce((a, p) => a + p.san, 0) / pgs.length;
  }

  const CUSTODITI = ['c03_lumite_intatta', 'c07_nomi_letti', 'c08_bruciare_mai', 'c09_nome_tenuto', 'c13_testimone_liberato', 'c18_nome_pronunciato', 'c21_nome_tenuto'];
  /* I segni lasciati dalle scene (c16-c24, vedi conseguenze_v2.js) tradotti nelle condizioni dei finali. */
  function condizioni(S) {
    const g = { ...((S && S.c && S.c.segni) || {}) };
    const ilwenViva = g.c21_ilwen_salvata && !g.c21_nome_bruciato;
    const pgs = Object.values((S && S.pgs) || {}).filter((p) => p && p.stato !== 'morto');
    const stigmi = pgs.reduce((a, p) => a + ((p.stigmi || []).length), 0);
    const alleato = g.c24_nome_ilwen || g.c24_nome_ysmera;
    /* il nascosto chiede scelte coerenti su tutto il gioco: cinque nomi custoditi su sette, e nessuno venduto */
    const custoditi = CUSTODITI.filter((s) => g[s]).length - (g.c08_giuramento_rotto && g.c08_bruciare_mai ? 1 : 0), degni = custoditi >= 5 && !g.c05_prigioniero_ceduto;
    if (g.c24_tutti_nomi) g.sacrificio_totale = 1;
    else if (alleato && degni && g.c24_sigillo_condiviso && (g.c23_nomi_detti || g.c23_tsathoggua_chiuso)) g.sigillo_condiviso = 1;
    else if (g.c24_nome_aldous) { if (g.c05_prigioniero_ceduto) g.concilio_vince = 1; else g.ilwen_viva_aldous_morto = 1; }
    else if (alleato) { if (ilwenViva) g.concilio_vince = 1; else g.lutto_ripete = 1; }
    else if (g.c24_nome_proprio) g.scelta_finale = 'chiudi';
    else if (g.c24_sigillo_pietra) { if (g.c16_maelis_tradita) g.maelis_tradisce = 1; else g.scelta_finale = 'sigillo'; }
    else if (g.c24_varco_riaperto || g.c24_varco_aperto) {
      if (g.c24_varco_aperto && g.c24_inganno) g.risveglio = 1;
      else if (pgs.length && stigmi >= 2 * pgs.length) g.trasformazione = 1;
      else if (g.c19_debito_pagato) g.aldric_debito = 1;
      else g.scelta_finale = g.c24_varco_riaperto ? 'apri' : 'aperto';
    }
    return g;
  }

  function selezionaFinale(S) {
    const segni = condizioni(S);
    const byId = (id) => FINALI.find((f) => f.id === id);

    // 1. Finale nascosto #27
    if (segni.sigillo_condiviso) return byId('f27_sigillo_condiviso');

    // 2. Finali cosmici
    if (segni.risveglio) return byId('f29_risveglio');
    if (segni.trasformazione) return byId('f30_trasformazione');
    if (segni.sacrificio_totale) return byId('f31_sacrificio');
    if (segni.follia_cosmica || mediaSan(S) < 15) return byId('f28_follia');

    // 3. Finali di tradimento e conflitto (E)
    if (segni.maelis_tradisce) return byId('f25_maelis_tradisce');
    if (segni.aldric_debito) return byId('f26_aldric_debito');
    if (segni.ilwen_viva_aldous_morto) return byId('f24_ilwen_viva');
    if (segni.concilio_vince) return byId('f23_concilio');
    if (segni.lutto_ripete) return byId('f22_lutto');

    // 4. Scelta finale al varco (A, B, C, D)
    const bg = leaderBg(S);
    const scelta = String(segni.scelta_finale || 'chiudi').toLowerCase();
    const mappaGruppo = { chiudi: 'A', apri: 'B', aperto: 'C', sigillo: 'D' };
    const gr = mappaGruppo[scelta] || 'A';
    if (gr === 'D') {
      const ruolo = BG_RUOLO[bg] === 'profeta' ? 'complice' : (BG_RUOLO[bg] || 'complice');
      return FINALI.find((f) => f.gruppo === 'D' && f.ruolo === ruolo) || byId('f19_sigillo_complice');
    }
    return FINALI.find((f) => f.gruppo === gr && f.bg === bg) || FINALI[0];
  }

  const SQ_FINALI_V2 = { FINALI, selezionaFinale };
  if (isNode) module.exports = SQ_FINALI_V2;
  else root.SQ_FINALI_V2 = SQ_FINALI_V2;
})(typeof globalThis !== 'undefined' ? globalThis : this);
