/* Lo Squarcio — Master IA: orchestratore.
   Compone il contesto canonico, chiama il provider, valida la risposta, applica i filtri
   e ricade sul fallback procedurale quando qualcosa non torna.
   Canali: dialogo (con un PNG), azione (fuori copione), narrativa (atmosfera di scena). */
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;

  const POLICY = (isNode ? require('./ai-policy.js') : root.SQ_AIPOLICY);
  const SCHEMA = (isNode ? require('./ai-schema.js') : root.SQ_AISCHEMA);
  const PROV = (isNode ? require('./ai-provider.js') : root.SQ_AIPROV);

  const LIMITE_MEMORIA = 8;

  /* ---------- contesto canonico ---------- */
  function descrParty(stato) {
    const p = stato && Array.isArray(stato.party) ? stato.party : [];
    if (!p.length) return 'nessun personaggio in scena';
    return p.map(x => `${x.nome || x.classe || 'Avventuriero'} (${x.classe || '?'}, vita ${x.hp ?? '?'}/${x.hpMax ?? '?'}, Eco ${x.eco ?? 0})`).join('; ');
  }

  function descrScena(scenaAncora) {
    if (!scenaAncora) return '';
    const parti = [];
    if (scenaAncora.titolo) parti.push('Scena: ' + scenaAncora.titolo);
    if (scenaAncora.testo) parti.push('Testo canonico: ' + scenaAncora.testo);
    if (Array.isArray(scenaAncora.scelte) && scenaAncora.scelte.length) {
      parti.push('Scelte gia previste: ' + scenaAncora.scelte.map(s => (typeof s === 'string' ? s : (s && s.t) || '')).filter(Boolean).join(' / '));
    }
    if (scenaAncora.prova) parti.push('Prova gia prevista: ' + JSON.stringify(scenaAncora.prova));
    if (scenaAncora.vai) parti.push('Destinazione prevista: ' + scenaAncora.vai);
    return parti.join('\n');
  }

  function descrPNG(personaggio) {
    if (!personaggio) return '';
    const p = [];
    p.push('Personaggio: ' + (personaggio.nome || personaggio.id));
    if (personaggio.ruolo) p.push('Ruolo: ' + personaggio.ruolo);
    if (personaggio.chi) p.push('Chi è: ' + personaggio.chi);
    if (personaggio.fazione) p.push('Fazione: ' + personaggio.fazione);
    if (personaggio.voce) p.push('Come parla: ' + personaggio.voce);
    if (personaggio.vuole) p.push('Vuole: ' + personaggio.vuole);
    if (personaggio.aspetto) p.push('Aspetto: ' + personaggio.aspetto);
    if (personaggio.segreto) p.push('Segreto (non lo rivela spontaneamente): ' + personaggio.segreto);
    if (personaggio.limite) p.push('Non dice mai: ' + personaggio.limite);
    if (personaggio.predatore) p.push('E un predatore: parla con falsa dolcezza, manipola la vittima, sceglie le parole per farle cedere.');
    if (Array.isArray(personaggio.battute) && personaggio.battute.length) p.push('Tic e frasi ricorrenti: ' + personaggio.battute.join(' / '));
    if (Array.isArray(personaggio.righeDialogo) && personaggio.righeDialogo.length) {
      p.push('Le sue battute in questa scena (la sua voce, il suo ritmo):\n' + personaggio.righeDialogo
        .map(d => ((d.tono ? '(' + d.tono + ') ' : '') + '«' + d.battuta + '»')).join('\n'));
    }
    return p.join('\n');
  }

  function costruisciContesto({ stato, scenaAncora, personaggio, memo, canoneScena } = {}) {
    const st = stato || {};
    const blocchi = [];
    blocchi.push('Stato: strato ' + (st.strato != null ? st.strato : 1) + ', fase ' + (st.fase || 'gioco') + ', Eco ' + (st.eco || 0) + ', lumite ' + (st.lumite != null ? st.lumite : 0) + '.');
    blocchi.push('Compagnia: ' + descrParty(st));
    if (Array.isArray(st.segni) && st.segni.length) blocchi.push('Segni di campagna: ' + st.segni.join(', '));
    const scena = descrScena(scenaAncora);
    if (scena) blocchi.push(scena);
    if (canoneScena) blocchi.push('Canone della scena (non contraddirlo, non andare oltre):\n' + String(canoneScena).slice(0, 4000));
    const png = descrPNG(personaggio);
    if (png) blocchi.push(png);
    if (memo && Array.isArray(memo.scambi) && memo.scambi.length) {
      const ultimi = memo.scambi.slice(-LIMITE_MEMORIA);
      blocchi.push('Cosa e successo finora in questa scena:\n' + ultimi.map(x => `${x.ruolo}: ${x.testo}`).join('\n'));
    }
    return blocchi.join('\n\n');
  }

  /* ---------- fallback procedurale ---------- */
  const SCENE_FALLBACK = [
    {
      narrazione: 'Il cunicolo di basalto si restringe fino a sfiorare le spalle. Dalla volta gocciola acqua ferrosa che macchia la pietra e spegne le faville delle torce.',
      scelte: ['Sonda il pavimento con un\'asta', 'Avanza rasente la parete destra', 'Raccogli un campione di fango']
    },
    {
      narrazione: 'Una grata di ferro arrugginito sbarra il passaggio. Oltre le sbarre giacciono ossa spezzate, un fodero vuoto e una lanterna spenta con olio ancora denso.',
      scelte: ['Forza la grata con una leva', 'Cerca un passaggio laterale', 'Esamina i cardani per trappole']
    },
    {
      narrazione: 'Il soffitto crollato forma una rampa di detriti verso il livello inferiore. Polvere di calce e odore di zolfo salgono dalle crepe tra i macigni.',
      scelte: ['Scendi lungo i detriti in cordata', 'Sposta i massi più piccoli', 'Ascolta i rumori dal basso']
    }
  ];

  const SCELTE_DEFAULT = ['Avanza con cautela', 'Esamina i dintorni', 'Prepara le armi'];

  function fallbackAzione({ stato, azioneGiocatore, scenaAncora, rng } = {}) {
    const rand = typeof rng === 'function' ? rng : Math.random;
    if (scenaAncora && (scenaAncora.titolo || scenaAncora.testo)) {
      const testoBase = [scenaAncora.titolo, scenaAncora.testo].filter(Boolean).join(' — ').trim();
      let scelte = Array.isArray(scenaAncora.scelte) ? scenaAncora.scelte : [];
      scelte = scelte.map(s => (typeof s === 'string' ? s : (s && s.t) || '')).map(s => s.trim()).filter(Boolean).slice(0, 4);
      for (let i = 0; i < SCELTE_DEFAULT.length && scelte.length < 2; i++) {
        if (!scelte.includes(SCELTE_DEFAULT[i])) scelte.push(SCELTE_DEFAULT[i]);
      }
      return {
        sorgente: 'fallback', canale: 'azione',
        narrazione: (testoBase || SCENE_FALLBACK[0].narrazione).slice(0, 600),
        richiesta_tiro: null,
        effetti: { eco: 0, hp: 0, lumite: 0, condizione: null },
        mostro: null,
        scelte_rapide: scelte
      };
    }
    const idx = Math.floor(Math.max(0, Math.min(0.999999, rand())) * SCENE_FALLBACK.length);
    const scelta = SCENE_FALLBACK[idx] || SCENE_FALLBACK[0];
    const strato = stato && stato.strato != null ? stato.strato : 1;
    const prefisso = azioneGiocatore ? `Strato ${strato}. ` : '';
    return {
      sorgente: 'fallback', canale: 'azione',
      narrazione: (prefisso + scelta.narrazione).slice(0, 600),
      richiesta_tiro: null,
      effetti: { eco: 0, hp: 0, lumite: 0, condizione: null },
      mostro: null,
      scelte_rapide: scelta.scelte.slice(0, 4)
    };
  }

  function fallbackDialogo({ personaggio, testoGiocatore } = {}) {
    const nome = personaggio && personaggio.nome ? personaggio.nome : 'Costui';
    const righe = personaggio && Array.isArray(personaggio.righeDialogo) ? personaggio.righeDialogo : [];
    const battute = personaggio && Array.isArray(personaggio.battute) ? personaggio.battute : [];
    let battuta = null;
    if (righe.length && righe[0].battuta) battuta = righe[0].battuta;
    else if (battute.length) battuta = battute[0];
    if (!battuta) battuta = 'Non ti rispondo. Non ancora.';
    if (testoGiocatore) {
      battuta = nome + ' vi guarda. «' + battuta + '»';
    }
    return {
      sorgente: 'fallback', canale: 'dialogo',
      battuta,
      emozione: null, intonazione: null,
      conseguenze: { relazioni: [], segni: [], oggetti: [], stati: [] }
    };
  }

  function fallbackNarrativa({ scenaAncora } = {}) {
    const testo = scenaAncora && (scenaAncora.testo || scenaAncora.titolo)
      ? String(scenaAncora.testo || scenaAncora.titolo)
      : SCENE_FALLBACK[0].narrazione;
    return {
      sorgente: 'fallback', canale: 'narrativa',
      titolo: (scenaAncora && scenaAncora.titolo) || null,
      testo: testo.slice(0, 600)
    };
  }

  /* ---------- helper di chiamata ---------- */
  async function chiamaProvider({ provider, modello, apiKey, endpoint, prompt, sistema, fetchFn, signal, temperatura }) {
    const prov = PROV.ottieni(provider || 'gemini');
    if (!prov) return null;
    const raw = await prov.genera({ prompt, sistema, modello, apiKey, endpoint, fetchFn, signal, temperatura });
    if (typeof raw !== 'string' || !raw.trim()) return null;
    if (POLICY.trovaParolaVietata(raw)) return null;
    if (!POLICY.controllaContenuto(raw).ok) return null;
    return raw;
  }

  /* ---------- canali pubblici ---------- */
  async function chiediDialogo(opts = {}) {
    const fb = () => fallbackDialogo(opts);
    const contesto = costruisciContesto(opts);
    const richiesta = [
      'Il giocatore parla a ' + ((opts.personaggio && opts.personaggio.nome) || 'questo personaggio') + ':',
      '«' + (opts.testoGiocatore || '') + '»',
      'Rispondi nel personaggio: una sola battuta, massimo 30 parole, con il suo accento e i suoi tic.',
      'Non dire ciò che la scena non gli dà: se non lo sa, rispondi di mondo, di silenzio, o con quello che dice davvero.',
      'Non spiegare, non riassumere, non descrivere la scena, non fare domande al tavolo.',
      'Se la frase del giocatore merita una reazione rumorosa, reagisci.'
    ].join('\n');
    const schema = '{"battuta":"string","emozione":"string|null","intonazione":"string|null","conseguenze":{"relazioni":[{"pngId":"string","delta":-1}],"segni":["string"],"oggetti":[{"id":"string","azione":"prendi|perdi"}],"stati":[{"pngId":"string","stato":"string"}]}}';
    const prompt = POLICY.promptCanale({ contesto, richiesta, schema });
    const raw = await chiamaProvider(Object.assign({}, opts, {
      prompt, sistema: POLICY.promptSistema(), temperatura: 0.8
    }));
    if (!raw) return fb();
    const v = SCHEMA.validaDialogo(raw);
    if (!v.ok) return fb();
    const ris = Object.assign({ sorgente: 'gemini', canale: 'dialogo' }, v.dati);
    if (opts.canone) {
      const sub = SCHEMA.validaControCanone(ris, opts.canone, opts.stato);
      ris.conseguenze = sub.dati.conseguenze;
      ris.scartati = sub.scartati;
    }
    return ris;
  }

  async function chiediAzione(opts = {}) {
    const fb = () => fallbackAzione(opts);
    const contesto = costruisciContesto(opts);
    const richiesta = [
      'Il giocatore fa questa azione: «' + (opts.azioneGiocatore || '') + '»',
      'Descrivi cosa succede ora. Se serve un tiro, chiedilo. Non risolvere il tiro: il gioco lo tira.'
    ].join('\n');
    const schema = '{"narrazione":"string","richiesta_tiro":{"chi":"string","tipo":"abilita|ts","stat":"FOR|DES|COS|INT|SAG|CAR|AGI|MEN","abilita":"string","cd":8..22},"effetti":{"eco":-2..3,"hp":-12..12,"lumite":-30..30,"condizione":"string|null"},"mostro":"string|null","scelte_rapide":["2..4 stringhe brevi con verbo"]}';
    const prompt = POLICY.promptCanale({ contesto, richiesta, schema });
    const raw = await chiamaProvider(Object.assign({}, opts, {
      prompt, sistema: POLICY.promptSistema(), temperatura: 0.7
    }));
    if (!raw) return fb();
    const v = SCHEMA.validaAzione(raw);
    if (!v.ok) return fb();
    const ris = Object.assign({ sorgente: 'gemini', canale: 'azione' }, v.dati);
    if (opts.canone) {
      const sub = SCHEMA.validaControCanone(ris, opts.canone, opts.stato);
      ris.mostro = sub.dati.mostro;
      ris.scartati = sub.scartati;
    }
    return ris;
  }

  async function narraScena(opts = {}) {
    const fb = () => fallbackNarrativa(opts);
    const contesto = costruisciContesto(opts);
    const richiesta = 'Riscrivi l\'atmosfera di questa scena con parole tue. Non cambiare meccanica, non cambiare gli esiti possibili.';
    const schema = '{"titolo":"string|null","testo":"string"}';
    const prompt = POLICY.promptCanale({ contesto, richiesta, schema });
    const raw = await chiamaProvider(Object.assign({}, opts, {
      prompt, sistema: POLICY.promptSistema(), temperatura: 0.8
    }));
    if (!raw) return fb();
    const v = SCHEMA.validaNarrativa(raw);
    if (!v.ok) return fb();
    return Object.assign({ sorgente: 'gemini', canale: 'narrativa' }, v.dati);
  }

  /* ---------- compatibilita: API precedente (usata dai test e dalla UI) ---------- */
  function validaRisposta(rawJson) {
    const v = SCHEMA.validaAzione(rawJson);
    if (!v.ok) return { ok: false, errore: v.errore };
    let raws = rawJson;
    if (typeof rawJson === 'string') { try { raws = JSON.parse(rawJson); } catch (e) { raws = {}; } }
    let png = null;
    if (raws && raws.png && typeof raws.png === 'object' && typeof raws.png.id === 'string' && typeof raws.png.battuta === 'string') {
      png = { id: raws.png.id.trim(), battuta: raws.png.battuta.trim() };
    }
    const testi=[v.dati.narrazione].concat(v.dati.scelte_rapide).concat(png?[png.battuta]:[]);
    for (const t of testi) {
      const vietata=POLICY.trovaParolaVietata(t);
      if (vietata) return { ok: false, errore: 'Parola vietata rilevata: ' + vietata };
    }
    if (!POLICY.controllaContenuto(testi.join(' ')).ok) return { ok: false, errore: 'Contenuto fuori confine' };
    return {
      ok: true,
      dati: {
        sorgente: raws && raws.sorgente === 'fallback' ? 'fallback' : 'gemini',
        narrazione: v.dati.narrazione,
        png,
        richiesta_tiro: v.dati.richiesta_tiro,
        effetti: v.dati.effetti,
        avvia_combattimento: v.dati.mostro,
        scelte_rapide: v.dati.scelte_rapide
      }
    };
  }

  function costruisciPrompt({ stato, azioneGiocatore, scenaAncora } = {}) {
    const contesto = costruisciContesto({ stato, scenaAncora });
    const richiesta = 'Azione giocatore: ' + (azioneGiocatore || "Osserva l'ambiente.");
    const schema = '{"narrazione":"string","richiesta_tiro":null,"effetti":{"eco":0,"hp":0,"lumite":0,"condizione":null},"mostro":null,"scelte_rapide":["string"]}';
    return POLICY.promptCanale({ contesto, richiesta, schema });
  }

  function fallbackProcedurale(opts = {}) {
    const r = fallbackAzione(opts);
    return {
      sorgente: 'fallback',
      narrazione: r.narrazione,
      png: null,
      richiesta_tiro: null,
      effetti: r.effetti,
      avvia_combattimento: null,
      scelte_rapide: r.scelte_rapide
    };
  }

  async function chiediAlMaster(opts = {}) {
    const r = await chiediAzione(opts);
    return {
      sorgente: r.sorgente,
      narrazione: r.narrazione,
      png: null,
      richiesta_tiro: r.richiesta_tiro,
      effetti: r.effetti,
      avvia_combattimento: r.mostro,
      scelte_rapide: r.scelte_rapide
    };
  }

  const SQ_AIGM = {
    PAROLE_VIETATE: POLICY.PAROLE_VIETATE,
    costruisciContesto,
    chiediDialogo, chiediAzione, narraScena,
    fallbackAzione, fallbackDialogo, fallbackNarrativa,
    validaRisposta, costruisciPrompt, fallbackProcedurale, chiediAlMaster
  };

  if (isNode) module.exports = SQ_AIGM;
  root.SQ_AIGM = SQ_AIGM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
