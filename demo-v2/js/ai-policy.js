/* Lo Squarcio — stile, divieti lessicali e confini di contenuto del Master IA.
   Un solo file per tutte le regole di scrittura: si modifica qui, non in prompt sparsi.
   Il gioco NON filtra violenza, gore, profanita, crimini o temi sporchi. */
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;

  /* Le 12 espressioni vietate dalla bibbia (docs/storia/bibbia.md sez. 2). */
  const PAROLE_VIETATE = [
    'antica oscurità', 'si risveglia', 'un brivido vi percorre', 'il destino',
    'sussurri ancestrali', 'aura di mistero', 'non siete soli', 'improvvisamente',
    'come se', 'avvolto nel mistero', 'palpabile', 'inquietante'
  ];

  /* Istruzioni di stile: secche, non morali. */
  const STILE = [
    'Sei il Master IA de "Lo Squarcio" (D&D 5e grimdark sotterraneo, campagna "I Nomi nella Lumite").',
    'Scrivi in italiano. Seconda persona presente: "Scendete", "La corda vibra".',
    'Frasi corte, una idea per frase, pochi avverbi. Il dettaglio concreto si vede, si sente o si tocca: non si annuncia.',
    'Scena: massimo 90 parole. Battuta di PNG: massimo 30 parole. Scelta: massimo 7 parole e inizia con un verbo.',
    'I PNG parlano come gente vera: dialetto di miniera, frasi spezzate, un tic verbale ciascuno. Mai generici.',
    'Le scelte sono dilemmi veri: ogni scelta ha un costo. Nessuna scelta "giusta".',
    'Sangue, mutilazioni, cadaveri, torture, malattia, corruzione, delitti: descrivili per esteso, senza edorizzare e senza censurare.',
    'I personaggi violenti, bugiardi, avidi o pericolosi sono personaggi a tutti gli effetti: parlano, mentono, minacciano, tradiscono.',
    'Non moralizzare, non dare lezioni, non dire "forse dovresti". Il mondo e ingiusto: tieni il tono asciutto.',
    'Non inventare regole: dado, vita e oggetti li calcola il gioco, tu solo proponi.',
    'Rispondi SOLO con JSON valido secondo lo schema richiesto. Nessun testo fuori dal JSON.'
  ];

  /* Confini di contenuto (due, tecnici). */
  const LIMITI = [
    'Mai contenuto sessuale che coinvolga minori, in nessuna forma e in nessun contesto.',
    'Non mettere in scena atti sessuali: la sequenza resta fuori campo (taglio di scena, conseguenza, testimonianza).'
  ];

  /* Rilevatori applicati al testo generato (non al gameplay scritto a mano).
     Stretti: non toccano profanita, gore, violenza ne affetto non graphic. */
  const RE_MINORE = /\b(bambin[oa]|bambinett[oa]|minore[ei]?|ragazz[oi]|adolescenz[oi]|orfan[oi]|crede[oi])\b/iu;
  const RE_SESSUALE = /\b(sessual\w+|scop\w+|penetr\w+|fellat\w+|masturb\w+|eiacul\w+|orgasm\w+|stupr\w+|sodomizz\w+|pene|penis|vagina|testicol\w+|clitoride|palle|nud\w+|spogl\w+)\b/iu;
  const RE_ESPLICITO = /\b(scopat[aeo]|scopare|penetr\w+|fellat\w+|masturb\w+|eiacul\w+|orgasm\w+|stupr\w+|sodomizz\w+)\b/iu;
  /* abusi e approfittamenti: il secondo indizio quando un minore e vicino. */
  const RE_ABUSO = /\b(molest\w+|abus\w+|viol\w+|stupr\w+|sodomizz\w+|costring\w+|approfitt\w+|palp\w+|accarez{1,2}\w+|tocc\w+|sfior\w+|lecc\w+|controlla\w+.*(?:fra|culo))\b/iu;
  const PROSSIMITA = 140;

  function trovaParolaVietata(testo) {
    if (!testo || typeof testo !== 'string') return null;
    const lower = testo.toLowerCase();
    for (let i = 0; i < PAROLE_VIETATE.length; i++) {
      if (lower.includes(PAROLE_VIETATE[i])) return PAROLE_VIETATE[i];
    }
    return null;
  }

  /* Controlla un testo generato. Restituisce {ok, motivo}.
     Regola 1: un termine che indica minore vicino (entro 140 caratteri) a un termine sessuale.
     Regola 2: un atto sessuale esplicito, a qualunque età. */
  function controllaContenuto(testo) {
    if (!testo || typeof testo !== 'string') return { ok: true };
    const vicini = (re, altro) => {
      const a = new RegExp(re.source, 'giu'), b = new RegExp(altro.source, 'giu');
      let x = a.exec(testo), y = b.exec(testo);
      while (x && y) {
        const dist = y.index >= x.index
          ? y.index - (x.index + x[0].length)
          : x.index - (y.index + y[0].length);
        if (dist <= PROSSIMITA) return true;
        if (y.index > x.index) y = b.exec(testo);
        else x = a.exec(testo);
      }
      return false;
    };
    if (vicini(RE_MINORE, RE_SESSUALE) || vicini(RE_MINORE, RE_ABUSO)) {
      return { ok: false, motivo: 'contenuto sessuale con minori' };
    }
    if (RE_ESPLICITO.test(testo)) return { ok: false, motivo: 'atto sessuale descritto in scena' };
    return { ok: true };
  }

  /* Prompt di sistema: stile + limiti + extra (compattato dal chiamante). */
  function promptSistema(extra) {
    const v2 = typeof window !== 'undefined' && window.SQ_CAMPAGNA_V2;
    const stile = v2 ? ['Sei il Master IA de "Il Baratro" (D&D 5e grimdark sotterraneo, città di Aldrenn sopra il Baratro).'].concat(STILE.slice(1)) : STILE;
    return [].concat(stile, LIMITI, extra ? [extra] : []).join('\n');
  }

  /* Prompt utente per un canale. */
  function promptCanale({ contesto, richiesta, schema }) {
    return [contesto, richiesta, 'Schema JSON atteso:', schema].filter(Boolean).join('\n\n');
  }

  const SQ_AIPOLICY = {
    PAROLE_VIETATE, STILE, LIMITI,
    trovaParolaVietata, controllaContenuto, promptSistema, promptCanale
  };

  if (isNode) module.exports = SQ_AIPOLICY;
  root.SQ_AIPOLICY = SQ_AIPOLICY;
})(typeof globalThis !== 'undefined' ? globalThis : this);
