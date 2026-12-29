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
    return p.map(x => {
      const chi = [x.razza, x.classe, x.livello ? 'liv. ' + x.livello : '', x.background].filter(Boolean).join(', ');
      return `${x.nome || x.classe || 'Avventuriero'} (${chi || '?'}; vita ${x.hp ?? '?'}/${x.hpMax ?? '?'}, Eco ${x.eco ?? 0})`;
    }).join('; ');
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
    if (st.capitolo && st.capitolo.titolo) {
      blocchi.push('Capitolo ' + (st.capitolo.n || '?') + ': ' + st.capitolo.titolo +
        (st.capitolo.sinossi ? '\nDi cosa parla (per te, non rivelare il seguito): ' + String(st.capitolo.sinossi).slice(0, 500) : ''));
    }
    if (Array.isArray(st.segni) && st.segni.length) blocchi.push('Segni di campagna: ' + st.segni.join(', '));
    if (Array.isArray(st.recenti) && st.recenti.length) blocchi.push('Ultime cose successe al tavolo (dalla più vecchia):\n' + st.recenti.slice(-6).join('\n'));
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

  /* Regista offline: senza chiave Gemini capisce il verbo dell'azione, chiede la prova giusta e dice come va.
     Ogni riga: parole chiave, abilità, caratteristica, difficoltà, tentativo, riuscita, fallimento. */
  const REGISTA = [
    [/(osserv|guard|scrut|studi|cap|fiss|legg)[^.]*?[^a-zàèéìòù](nascond(e|a|ono|ano)(?![a-z])|mente(?![a-z])|mentendo|sincer|bugi|nervos|espression|in faccia|(sue|loro|le|gli|il suo|suoi) (mani|occhi|volto|viso) (di|del|della|dello|a) (?!cadaver|mort|corp|statu)[a-z]+)/, 'Intuizione', 'SAG', 12, 'Smettete di ascoltare le parole e guardate il resto.', 'Eccolo: un gesto fermato a metà. Sa qualcosa, e adesso sa che lo sapete.', 'Vi restituisce lo sguardo, tranquillo. O è sincero, o è molto bravo.'],
    [/tracc|impront|orme|segu(o|i|ia)/, 'Sopravvivenza', 'SAG', 12, 'Vi chinate a terra e cercate un segno di passaggio.', 'Il segno c\'è, ed è fresco: qualcuno è passato da poco, e adesso sapete da che parte.', 'Troppi passi, tutti uguali. Alcuni sono i vostri.'],
    [/ascolt|orecchi|origli|rumor/, 'Percezione', 'SAG', 12, 'Trattenete il fiato e ascoltate.', 'Sotto il silenzio c\'è un ritmo. Lo riconoscete prima che lui riconosca voi.', 'Sentite solo il vostro sangue. Poi, per un istante, due battiti che non sono vostri.'],
    [/scassin|serratur|lucchett|rub(o|a|i)|sfil|borsegg/, 'Rapidità di Mano', 'DES', 14, 'Le dita lavorano piano, dove nessuno guarda.', 'Un piccolo scatto. Nessuno ha visto niente.', 'Il metallo stride. Qualcuno, da qualche parte, smette di parlare.'],
    [/nascond|furtiv|silenzi|sgattaiol|di soppiatto/, 'Furtività', 'DES', 13, 'Abbassate la luce e vi fate piccoli contro la pietra.', 'Il buio vi prende per roba sua. Per ora siete invisibili.', 'Un sasso rotola. L\'eco lo ripete più volte del dovuto.'],
    [/forz|spacc|romp|sfond|sollev|spost|sping|tir(o|a|iamo) (la|il|su)|arrampic|scal(o|a|iamo)/, 'Atletica', 'FOR', 13, 'Piantate i piedi e ci mettete la schiena.', 'Cede. La polvere cade a lungo prima di toccare qualcosa.', 'Non si muove di un dito. Le mani, invece, sanguinano.'],
    [/salt|equilibr|schiv|capriol/, 'Acrobazia', 'DES', 13, 'Misurate la distanza e vi buttate.', 'Atterrate dove volevate, senza un suono.', 'Il bordo si sbriciola sotto il piede. Vi afferrate all\'ultimo.'],
    [/minacc|intimid|spavent|url(o|a|iamo)/, 'Intimidire', 'CAR', 13, 'Fate un passo avanti e lasciate parlare la lama.', 'Gli occhi si abbassano. Chi avevate davanti adesso misura le parole.', 'Nessuno arretra. Quaggiù hanno visto di peggio.'],
    [/ment(o|i|ire|iamo)|ingann|fing|bluff|invent/, 'Inganno', 'CAR', 13, 'Raccontate una storia che sta quasi in piedi.', 'Ci credono. O gli conviene crederci.', 'Una pausa troppo lunga. Hanno capito.'],
    [/convinc|persuad|tratt(o|a|iamo)|chied|parl|preg(o|hiamo) (lo|la|di)/, 'Persuasione', 'CAR', 12, 'Scegliete le parole con cura.', 'Qualcosa si ammorbidisce. Vi dicono una cosa che non volevano dire.', 'La risposta è un silenzio educato.'],
    [/cur(o|a|iamo)|fasci|medic|ferit|cadaver|corpo|corpi|mort(o|i)/, 'Medicina', 'SAG', 12, 'Controllate la carne, il colore, il freddo.', 'Il corpo racconta com\'è andata. Non è stata la caduta.', 'Non c\'è modo di capirlo. Vi resta solo l\'odore sulle mani.'],
    [/pregh|prego|rito|altare|icona|dio|santo|bened/, 'Religione', 'INT', 13, 'Cercate il nome giusto da pronunciare qui.', 'Il simbolo è più vecchio del dio che dicono rappresenti. Adesso sapete a chi non rivolgervi.', 'Pregate. Qualcosa ascolta, ma non è chi avete chiamato.'],
    [/magi|run(a|e)|incant|lumite|simbol|(ri)?legg/, 'Arcano', 'INT', 13, 'Seguite le linee con gli occhi, senza toccarle.', 'Lo schema ha un senso. Serve a tenere dentro qualcosa.', 'Le linee si spostano appena smettete di guardarle. La testa vi pulsa.'],
    [/cerc|guard|osserv|esamin|controll|ispezion|frug|perquis/, 'Indagare', 'INT', 12, 'Vi prendete il tempo di guardare davvero.', 'Un dettaglio stona, e adesso che l\'avete visto non potete più ignorarlo. Vi servirà.', 'Tutto sembra al suo posto. È questo che non vi piace.']
  ];
  const REGISTA_LIBERO = [
    'Lo fate. Il Baratro lascia fare: è il suo modo di guardare meglio.',
    'Funziona, più o meno. Ma la scelta che avete davanti non si è spostata.',
    'Nessuno vi ferma. Nessuno, qui, ferma mai nessuno.',
    'Ci provate, e per un momento vi sembra di avere tempo. Poi qualcosa, più in basso, si muove.'
  ];
  const normale = (t) => String(t || '').toLowerCase();
  /* Conta il verbo detto per primo («ascolto in silenzio» è ascoltare), e solo a inizio parola («momento» non è mentire). */
  const REGISTA_INIZIO = REGISTA.map(r => new RegExp('(?:^|[^a-zàèéìòù])(?:' + r[0].source + ')'));
  function trovaRegista(testo) {
    const t = normale(testo);
    const ultima = REGISTA.length - 1; // guardare e cercare sono generici: valgono solo se non c'è altro
    let scelta = null, dove = Infinity;
    REGISTA_INIZIO.forEach((re, i) => {
      const m = re.exec(t);
      if (m && (i === ultima ? !scelta : m.index < dove)) { dove = m.index; scelta = REGISTA[i]; }
    });
    return scelta;
  }

  function fallbackAzione({ stato, azioneGiocatore, scenaAncora, rng } = {}) {
    const rand = typeof rng === 'function' ? rng : Math.random;
    if (scenaAncora && (scenaAncora.titolo || scenaAncora.testo)) {
      const testoBase = [scenaAncora.titolo, scenaAncora.testo].filter(Boolean).join(' — ').trim();
      let scelte = Array.isArray(scenaAncora.scelte) ? scenaAncora.scelte : [];
      scelte = scelte.map(s => (typeof s === 'string' ? s : (s && s.t) || '')).map(s => s.trim()).filter(Boolean).slice(0, 4);
      for (let i = 0; i < SCELTE_DEFAULT.length && scelte.length < 2; i++) {
        if (!scelte.includes(SCELTE_DEFAULT[i])) scelte.push(SCELTE_DEFAULT[i]);
      }
      if (azioneGiocatore) {
        const m = trovaRegista(azioneGiocatore);
        const libera = REGISTA_LIBERO[Math.floor(Math.max(0, Math.min(0.999999, rand())) * REGISTA_LIBERO.length)];
        return {
          sorgente: 'fallback', canale: 'azione',
          narrazione: m ? m[4] : libera,
          richiesta_tiro: m ? { chi: 'gruppo', tipo: 'abilita', stat: m[2], abilita: m[1], cd: m[3] } : null,
          esiti: m ? { ok: m[5], ko: m[6] } : null,
          effetti: { eco: 0, hp: 0, lumite: 0, condizione: null },
          mostro: null,
          scelte_rapide: scelte
        };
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

  function fallbackDialogo({ personaggio, testoGiocatore, memo, rng } = {}) {
    const righe = personaggio && Array.isArray(personaggio.righeDialogo) ? personaggio.righeDialogo : [];
    const battute = personaggio && Array.isArray(personaggio.battute) ? personaggio.battute : [];
    // non sempre la stessa: prima chi risponde a tono (una parola in comune), poi una a caso tra quelle non ancora dette
    const tutte = [...new Set(righe.map(r => r && r.battuta).concat(battute).filter(Boolean))];
    const dette = new Set((memo && Array.isArray(memo.scambi) ? memo.scambi : []).map(x => x.testo));
    const nuove = tutte.filter(t => !dette.has(t));
    const scelta = nuove.length ? nuove : tutte;
    const parole = normale(testoGiocatore).split(/[^a-zàèéìòù]+/).filter(w => w.length > 4).map(w => w.slice(0, 5));
    const rand = typeof rng === 'function' ? rng : Math.random;
    const battuta = scelta.find(t => parole.some(w => normale(t).includes(w)))
      || scelta[Math.floor(rand() * scelta.length)] || 'Non ti rispondo. Non ancora.';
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
      'Descrivi in 2-4 frasi cosa succede ora, dentro questa scena e con queste persone. Non spostare il gruppo in un altro luogo e non chiudere la scena: le scelte scritte restano quelle.',
      'Se l\'esito è incerto chiedi UN tiro (abilità 5e in italiano: Atletica, Acrobazia, Furtività, Rapidità di Mano, Arcano, Storia, Indagare, Natura, Religione, Addestrare Animali, Intuizione, Medicina, Percezione, Sopravvivenza, Inganno, Intimidire, Intrattenere, Persuasione; CD 10 facile, 13 media, 15 difficile, 18 molto difficile).',
      'Con un tiro: "narrazione" racconta solo il tentativo, NON l\'esito; scrivi in "esiti" una frase se riesce e una se fallisce. Il dado lo tira il gioco.',
      'Se l\'azione è impossibile, insensata o contro il tono, dillo nel mondo (non funziona, costa caro) senza tiro.',
      'Effetti: di norma tutti 0. Danni (hp negativi) solo se l\'azione è pericolosa; lumite o cure solo come premio di un tiro riuscito, piccoli. Il gioco può ridurli.',
      'Non far comparire mostri (mostro: null) salvo che la scena ne abbia già uno.'
    ].join('\n');
    const schema = '{"narrazione":"string","richiesta_tiro":{"chi":"string","tipo":"abilita|ts","stat":"FOR|DES|COS|INT|SAG|CAR","abilita":"string","cd":8..22}|null,"esiti":{"ok":"string","ko":"string"}|null,"effetti":{"eco":0..3,"hp":-8..8,"lumite":0..10,"condizione":"string|null"},"mostro":null,"scelte_rapide":["0..3 azioni brevi, max 6 parole, con verbo"]}';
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

  /* azione libera dentro un luogo a stanze: il Master propone una prova e un premio da una lista chiusa, il motore fa il resto (esplora5e.js, proponi) */
  const PREMIO_DI = { Percezione: 'indizio', Indagare: 'indizio', Arcano: 'indizio', Storia: 'indizio', Natura: 'indizio', Religione: 'indizio', Sopravvivenza: 'indizio', Intuizione: 'indizio', Medicina: 'cura', Persuasione: 'respiro', Intrattenere: 'respiro', 'Addestrare Animali': 'respiro' };
  function fallbackStanza({ azioneGiocatore, rng } = {}) {
    const m = trovaRegista(azioneGiocatore), rand = typeof rng === 'function' ? rng : Math.random;
    return { sorgente: 'fallback', canale: 'stanza', narrazione: m ? m[4] : REGISTA_LIBERO[Math.floor(rand() * 0.999999 * REGISTA_LIBERO.length)], abilita: m ? m[1] : null, cd: m ? m[3] : 13, premio: m ? PREMIO_DI[m[1]] || 'calma' : 'niente', ok: m ? m[5] : '', ko: m ? m[6] : '' };
  }
  async function chiediStanza(opts = {}) {
    const richiesta = [
      'Un eroe, nella stanza descritta sopra, fa questo: «' + (opts.azioneGiocatore || '') + '»',
      'In "narrazione" racconta in 1-3 frasi SOLO il tentativo, senza dire se riesce. In "ok" e "ko" una frase per ciascun esito.',
      'Scegli UNA abilità 5e in italiano (Atletica, Acrobazia, Furtività, Rapidità di Mano, Arcano, Storia, Indagare, Natura, Religione, Addestrare Animali, Intuizione, Medicina, Percezione, Sopravvivenza, Inganno, Intimidire, Intrattenere, Persuasione) e una difficoltà: 10 facile, 13 media, 15 difficile, 18 molto difficile.',
      'Scegli UN premio: "indizio" se così può capire qualcosa, "calma" se fa perdere le tracce o confonde chi li cerca, "respiro" se rincuora, "cura" se medica, "niente" se è solo un gesto.',
      'Il dado e il premio li gestisce il gioco. Non aprire porte, non far trovare oggetti, chiavi o pezzi, non far comparire né morire nessuno, non spostare il gruppo, non svelare stanze chiuse o segreti.',
      'Se l\'azione è impossibile o fuori luogo raccontalo in "narrazione" e metti abilita: null.'
    ].join('\n');
    const schema = '{"narrazione":"string","abilita":"string|null","cd":10..18,"premio":"indizio|calma|respiro|cura|niente","ok":"string","ko":"string"}';
    const raw = await chiamaProvider(Object.assign({}, opts, { prompt: POLICY.promptCanale({ contesto: costruisciContesto(opts), richiesta, schema }), sistema: POLICY.promptSistema(), temperatura: 0.7 }));
    const v = raw ? SCHEMA.validaStanza(raw) : { ok: false };
    return v.ok ? Object.assign({ sorgente: 'gemini', canale: 'stanza' }, v.dati) : fallbackStanza(opts);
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

  /* ---------- il capo in combattimento ----------
     Sceglie solo tra gli eroi che il motore permette (ia-mostri5e.js, scelte). Dadi, danni e regole restano del gioco.
     null = nessuna risposta buona: decide il motore, e nessuno aspetta. */
  const MAX_FRASE = 90;
  function validaMossa(raw, scelte) {
    const r = SCHEMA.parse(raw);
    if (!r) return null;
    const tra = (lista, v) => (typeof v === 'string' && (lista || []).includes(v.trim()) ? v.trim() : null);
    const attacco = tra(scelte.attacco, r.attacco), colpo = tra(scelte.colpo, r.colpo);
    if (!attacco && !colpo) return null;
    let frase = typeof r.frase === 'string' ? r.frase.replace(/[«»"<>\n]/g, ' ').replace(/\s+/g, ' ').trim() : '';
    if (frase.length > MAX_FRASE || POLICY.trovaParolaVietata(frase) || !POLICY.controllaContenuto(frase).ok) frase = '';
    return { attacco, colpo, frase: frase || null };
  }

  async function chiediMossa(opts = {}) {
    const { capo, eroi, scelte, recenti } = opts;
    if (!capo || !scelte || (scelte.attacco || []).length < 2) return null;
    const contesto = [
      'Combattimento a turni. Muovi ' + capo.nome + ' (vita ' + capo.vita + '%).' + (capo.mossa ? ' Il suo colpo forte: ' + capo.mossa : ''),
      'Eroi in piedi:\n' + eroi.map(e => `- id ${e.id}: ${e.nome}, ${e.classe}, vita ${e.vita}%, a ${e.distanza} caselle, danni fatti al capo ${e.danni}`).join('\n'),
      (recenti || []).length ? 'Ultimi fatti:\n' + recenti.slice(-4).join('\n') : ''
    ].filter(Boolean).join('\n\n');
    const richiesta = [
      'Scegli chi attacca nel prossimo turno, da nemico astuto ma leale: non sempre lo stesso, e per un motivo che i giocatori possano capire.',
      '"attacco": un id tra ' + scelte.attacco.join(', ') + '.',
      scelte.colpo && scelte.colpo.length ? '"colpo": su chi prepara il colpo forte, un id tra ' + scelte.colpo.join(', ') + '.' : '"colpo": null.',
      '"frase": quello che il capo dice agli eroi mentre lo fa, massimo 12 parole, oppure null.'
    ].join('\n');
    const raw = await chiamaProvider(Object.assign({}, opts, {
      prompt: POLICY.promptCanale({ contesto, richiesta, schema: '{"attacco":"string","colpo":"string|null","frase":"string|null"}' }),
      sistema: POLICY.promptSistema(), temperatura: 0.8
    }));
    return raw ? validaMossa(raw, scelte) : null;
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
    const r = fallbackAzione(Object.assign({}, opts, { azioneGiocatore: '' }));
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
    chiediDialogo, chiediAzione, chiediStanza, narraScena, chiediMossa, validaMossa,
    fallbackAzione, fallbackDialogo, fallbackNarrativa,
    validaRisposta, costruisciPrompt, fallbackProcedurale, chiediAlMaster
  };

  if (isNode) module.exports = SQ_AIGM;
  root.SQ_AIGM = SQ_AIGM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
