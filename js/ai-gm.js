/* Lo Squarcio — Master IA Gemini con Structured JSON e Fallback Offline */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined' && module.exports;

  const PAROLE_VIETATE = [
    'antica oscurità',
    'si risveglia',
    'un brivido vi percorre',
    'il destino',
    'sussurri ancestrali',
    'aura di mistero',
    'non siete soli',
    'improvvisamente',
    'come se',
    'avvolto nel mistero',
    'palpabile',
    'inquietante'
  ];

  const DEFAULT_MODEL = 'gemini-2.5-flash';

  const SCENE_FALLBACK = [
    {
      narrazione: 'Il cunicolo di basalto si restringe fino a sfiorare le spalle. Dalla volta gocciola acqua ferrosa che macchia la pietra e spegne le faville delle torce.',
      scelte: ['Sonda il pavimento con un\'asta', 'Avanza rasente la parete destra', 'Raccogli un campione di fango']
    },
    {
      narrazione: 'Una grata di ferro arrugginito sbarra il passaggio. Oltre le sbarre giacciono ossa spezzate, un fodero vuoto e una lanterna spenta con olio ancora denso.',
      scelte: ['Forza la grata con una leva', 'Cerca un passaggio laterale', 'Esamina i cardini per trappole']
    },
    {
      narrazione: 'Il soffitto crollato forma una rampa di detriti verso il livello inferiore. Polvere di calce e odore di zolfo salgono dalle crepe tra i macigni.',
      scelte: ['Scendi lungo i detriti in cordata', 'Sposta i massi più piccoli', 'Ascolta i rumori dal basso']
    },
    {
      narrazione: 'Un ponte di assi marce attraversa una fenditura larga tre metri. Le corde di canapa sono sfilacciate e umide di muffa nera.',
      scelte: ['Attraversa uno alla volta', 'Verifica la tenuta dei pali', 'Cerca un appiglio sulla roccia']
    },
    {
      narrazione: 'Tre nicchie scavate nella parete ospitano urne di terracotta sigillate con cera grigia. Sul pavimento restano impronte fresche di stivali chiodati.',
      scelte: ['Segui le impronte nel corridoio', 'Rompi il sigillo di un\'urna', 'Copri le tracce e prosegui']
    }
  ];

  const SCELTE_DEFAULT = [
    'Avanza con cautela',
    'Esamina i dintorni',
    'Prepara le armi'
  ];

  function clampInt(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, Math.round(n)));
  }

  function trovaParolaVietata(testo) {
    if (!testo || typeof testo !== 'string') return null;
    const lower = testo.toLowerCase();
    for (let i = 0; i < PAROLE_VIETATE.length; i++) {
      if (lower.includes(PAROLE_VIETATE[i])) return PAROLE_VIETATE[i];
    }
    return null;
  }

  function validaRisposta(rawJson) {
    let raw = rawJson;
    if (typeof raw === 'string') {
      try {
        raw = JSON.parse(raw.trim());
      } catch (e) {
        return { ok: false, errore: 'JSON non valido' };
      }
    }
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { ok: false, errore: 'Risposta non valida' };
    }

    if (typeof raw.narrazione !== 'string' || !raw.narrazione.trim()) {
      return { ok: false, errore: 'narrazione mancante o vuota' };
    }

    if (!Array.isArray(raw.scelte_rapide) || raw.scelte_rapide.length === 0) {
      return { ok: false, errore: 'scelte_rapide mancante o vuoto' };
    }

    const scelte = [];
    for (let i = 0; i < raw.scelte_rapide.length && scelte.length < 4; i++) {
      const s = raw.scelte_rapide[i];
      if (typeof s !== 'string' || !s.trim()) {
        return { ok: false, errore: 'scelte_rapide contiene elementi non validi' };
      }
      scelte.push(s.trim());
    }

    const testiDaControllare = [raw.narrazione].concat(scelte);
    if (raw.png && typeof raw.png.battuta === 'string') {
      testiDaControllare.push(raw.png.battuta);
    }
    for (let i = 0; i < testiDaControllare.length; i++) {
      const vietata = trovaParolaVietata(testiDaControllare[i]);
      if (vietata) {
        return { ok: false, errore: 'Parola vietata rilevata: ' + vietata };
      }
    }

    const narrazione = raw.narrazione.trim().slice(0, 600);

    let png = null;
    if (
      raw.png &&
      typeof raw.png === 'object' &&
      typeof raw.png.id === 'string' &&
      raw.png.id.trim() &&
      typeof raw.png.battuta === 'string' &&
      raw.png.battuta.trim()
    ) {
      png = { id: raw.png.id.trim(), battuta: raw.png.battuta.trim() };
    }

    let richiesta_tiro = null;
    if (raw.richiesta_tiro && typeof raw.richiesta_tiro === 'object') {
      const rt = raw.richiesta_tiro;
      richiesta_tiro = {
        chi: typeof rt.chi === 'string' && rt.chi.trim() ? rt.chi.trim() : 'gruppo',
        tipo: rt.tipo === 'ts' ? 'ts' : 'abilita',
        stat: typeof rt.stat === 'string' && rt.stat.trim() ? rt.stat.trim().toUpperCase() : 'SAG',
        cd: clampInt(rt.cd, 8, 22, 12)
      };
      if (typeof rt.abilita === 'string' && rt.abilita.trim()) {
        richiesta_tiro.abilita = rt.abilita.trim();
      }
    }

    const ef = raw.effetti && typeof raw.effetti === 'object' ? raw.effetti : {};
    const effetti = {
      eco: clampInt(ef.eco, -2, 3, 0),
      hp: clampInt(ef.hp, -12, 12, 0),
      lumite: clampInt(ef.lumite, -30, 30, 0),
      condizione: typeof ef.condizione === 'string' && ef.condizione.trim() ? ef.condizione.trim() : null
    };

    const avvia_combattimento =
      typeof raw.avvia_combattimento === 'string' && raw.avvia_combattimento.trim()
        ? raw.avvia_combattimento.trim()
        : null;

    return {
      ok: true,
      dati: {
        sorgente: raw.sorgente === 'fallback' ? 'fallback' : 'gemini',
        narrazione,
        png,
        richiesta_tiro,
        effetti,
        avvia_combattimento,
        scelte_rapide: scelte
      }
    };
  }

  function costruisciPrompt({ stato, azioneGiocatore, scenaAncora } = {}) {
    const st = stato || {};
    const strato = st.strato != null ? st.strato : 1;
    const turno = st.turno != null ? st.turno : 1;
    const eco = st.eco != null ? st.eco : 0;
    const lumite = st.lumite != null ? st.lumite : 50;
    const partyTxt = Array.isArray(st.party) && st.party.length
      ? st.party.map((p) => `${p.nome || p.classe || 'Avventuriero'}(HP ${p.hp ?? '?'}/${p.hpMax ?? '?'})`).join(', ')
      : 'gruppo standard';

    const ancoraTxt = scenaAncora && (scenaAncora.titolo || scenaAncora.testo)
      ? `\nScena ancora: ${scenaAncora.titolo || ''} — ${scenaAncora.testo || ''}`.trim()
      : '';

    return [
      'Sei il Master IA di "Lo Squarcio" (D&D 5e grimdark sotterraneo).',
      'Stile: dettagli sensoriali concreti, frasi asciutte, max 90 parole (<= 600 caratteri).',
      `VIETATO usare queste espressioni: ${PAROLE_VIETATE.join(', ')}.`,
      `Stato: Strato ${strato}, Turno ${turno}, Eco ${eco}, Lumite ${lumite}. Party: ${partyTxt}.`,
      ancoraTxt,
      `Azione giocatore: ${azioneGiocatore || 'Osserva l\'ambiente.'}`,
      'Rispondi SOLO con JSON valido conforme a questo schema:',
      '{"narrazione":"string","png":{"id":"string","battuta":"string"}|null,"richiesta_tiro":{"chi":"string","tipo":"abilita|ts","stat":"FOR|DES|COS|INT|SAG|CAR","abilita":"string","cd":8..22}|null,"effetti":{"eco":-2..3,"hp":-12..12,"lumite":-30..30,"condizione":"string|null"},"avvia_combattimento":"string|null","scelte_rapide":["2..4 scelte brevi con verbo"]}'
    ].filter(Boolean).join('\n');
  }

  function fallbackProcedurale({ stato, azioneGiocatore, scenaAncora, rng } = {}) {
    const rand = typeof rng === 'function' ? rng : Math.random;

    if (scenaAncora && (scenaAncora.titolo || scenaAncora.testo)) {
      const testoBase = [scenaAncora.titolo, scenaAncora.testo].filter(Boolean).join(' — ').trim();
      const narrazione = (testoBase || SCENE_FALLBACK[0].narrazione).slice(0, 600);
      const rawScelte = Array.isArray(scenaAncora.scelte) ? scenaAncora.scelte : [];
      const scelte = rawScelte
        .map((s) => (typeof s === 'string' ? s : (s && s.t) || ''))
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 4);

      for (let i = 0; scelte.length < 2 && i < SCELTE_DEFAULT.length; i++) {
        if (!scelte.includes(SCELTE_DEFAULT[i])) scelte.push(SCELTE_DEFAULT[i]);
      }

      return {
        sorgente: 'fallback',
        narrazione,
        png: null,
        richiesta_tiro: null,
        effetti: { eco: 0, hp: 0, lumite: 0, condizione: null },
        avvia_combattimento: null,
        scelte_rapide: scelte
      };
    }

    const idx = Math.floor(Math.max(0, Math.min(0.999999, rand())) * SCENE_FALLBACK.length);
    const scelta = SCENE_FALLBACK[idx] || SCENE_FALLBACK[0];
    const strato = stato && stato.strato != null ? stato.strato : 1;
    const prefisso = azioneGiocatore ? `Strato ${strato}. ` : '';

    return {
      sorgente: 'fallback',
      narrazione: (prefisso + scelta.narrazione).slice(0, 600),
      png: null,
      richiesta_tiro: null,
      effetti: { eco: 0, hp: 0, lumite: 0, condizione: null },
      avvia_combattimento: null,
      scelte_rapide: scelta.scelte.slice(0, 4)
    };
  }

  async function chiediAlMaster({ apiKey, modello, stato, azioneGiocatore, scenaAncora, fetchFn, rng } = {}) {
    const fb = () => fallbackProcedurale({ stato, azioneGiocatore, scenaAncora, rng });
    const key = typeof apiKey === 'string' ? apiKey.trim() : '';
    const doFetch = fetchFn || (typeof globalThis !== 'undefined' ? globalThis.fetch : null);

    if (!key || typeof doFetch !== 'function') {
      return fb();
    }

    const model = (typeof modello === 'string' && modello.trim()) || DEFAULT_MODEL;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
    const prompt = costruisciPrompt({ stato, azioneGiocatore, scenaAncora });

    try {
      const res = await doFetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.7 }
        })
      });

      if (!res || !res.ok) return fb();

      const data = await res.json();
      const text = data &&
        data.candidates &&
        data.candidates[0] &&
        data.candidates[0].content &&
        data.candidates[0].content.parts &&
        data.candidates[0].content.parts[0] &&
        data.candidates[0].content.parts[0].text;

      if (!text) return fb();

      const validato = validaRisposta(text);
      if (!validato.ok) return fb();

      return { ...validato.dati, sorgente: 'gemini' };
    } catch (e) {
      return fb();
    }
  }

  const SQ_AIGM = {
    PAROLE_VIETATE,
    validaRisposta,
    costruisciPrompt,
    fallbackProcedurale,
    chiediAlMaster
  };

  if (isNode) module.exports = SQ_AIGM;
  root.SQ_AIGM = SQ_AIGM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
