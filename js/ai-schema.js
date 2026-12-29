/* Lo Squarcio — validazione delle risposte del Master IA.
   Funzioni pure, senza dipendenze: testabili in Node, usabili nel browser.
   Tre schemi: dialogo, azione, narrativa. */
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;

  const STILE_STRATEGIE = ['FOR', 'DES', 'COS', 'INT', 'SAG', 'CAR', 'AGI', 'MEN'];
  const LIMITE = { eco: [-2, 3], hp: [-12, 12], lumite: [-30, 30] };
  const CD_MIN = 8, CD_MAX = 22;
  const MAX_NARRAZIONE = 600;
  const MAX_BATTUTA = 240;

  function clampInt(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, Math.round(n)));
  }

  function clamp01(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return 0;
    return Math.max(-1, Math.min(1, n > 0 ? 1 : n < 0 ? -1 : 0));
  }

  function testo(val, max) {
    if (typeof val !== 'string') return '';
    return val.trim().slice(0, max);
  }

  function parse(raw) {
    let r = raw;
    if (typeof r === 'string') {
      let t = r.trim();
      try { r = JSON.parse(t); } catch (e) {
        /* Gemini a volte avvolge il JSON in ```json ... ``` o ci mette una frase davanti */
        t = t.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '');
        const a = t.indexOf('{'), b = t.lastIndexOf('}');
        if (a < 0 || b <= a) return null;
        try { r = JSON.parse(t.slice(a, b + 1)); } catch (e2) { return null; }
      }
    }
    if (!r || typeof r !== 'object' || Array.isArray(r)) return null;
    return r;
  }

  /* ---------- effetti ---------- */
  function validaEffetti(raw) {
    const ef = raw && typeof raw === 'object' ? raw : {};
    const out = {
      eco: clampInt(ef.eco, LIMITE.eco[0], LIMITE.eco[1], 0),
      hp: clampInt(ef.hp, LIMITE.hp[0], LIMITE.hp[1], 0),
      lumite: clampInt(ef.lumite, LIMITE.lumite[0], LIMITE.lumite[1], 0),
      condizione: typeof ef.condizione === 'string' && ef.condizione.trim() ? testo(ef.condizione, 40) : null
    };
    return out;
  }

  function validaTiro(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const stat = typeof raw.stat === 'string' && raw.stat.trim()
      ? raw.stat.trim().toUpperCase()
      : 'SAG';
    const t = {
      chi: typeof raw.chi === 'string' && raw.chi.trim() ? testo(raw.chi, 40) : 'gruppo',
      tipo: raw.tipo === 'ts' ? 'ts' : 'abilita',
      stat: STILE_STRATEGIE.includes(stat) ? stat : 'SAG',
      cd: clampInt(raw.cd, CD_MIN, CD_MAX, 12)
    };
    if (typeof raw.abilita === 'string' && raw.abilita.trim()) t.abilita = testo(raw.abilita, 40);
    return t;
  }

  function validaScelte(raw, min, max) {
    if (!Array.isArray(raw)) return [];
    const out = [];
    for (let i = 0; i < raw.length && out.length < max; i++) {
      const s = testo(raw[i], 120);
      if (s) out.push(s);
    }
    if (out.length < min) return out;
    return out;
  }

  /* ---------- schema: azione libera dentro una stanza. Il premio è una lista chiusa, il resto lo fa il motore ---------- */
  const PREMI = ['indizio', 'calma', 'respiro', 'cura', 'niente'];
  function validaStanza(raw) {
    const r = parse(raw), narrazione = r && testo(r.narrazione, 400);
    if (!narrazione) return { ok: false, errore: 'racconto mancante' };
    const abilita = testo(r.abilita, 40) || null;
    return { ok: true, dati: { narrazione, abilita, cd: clampInt(r.cd, 10, 18, 13), premio: PREMI.includes(r.premio) ? r.premio : 'niente', ok: testo(r.ok, 300), ko: testo(r.ko, 300) } };
  }

  /* ---------- schema: dialogo con un PNG ---------- */
  function validaDialogo(raw) {
    const r = parse(raw);
    if (!r) return { ok: false, errore: 'JSON non valido' };

    const battuta = testo(r.battuta, MAX_BATTUTA);
    if (!battuta) return { ok: false, errore: 'battuta mancante o vuota' };

    const cs = r.conseguenze && typeof r.conseguenze === 'object' ? r.conseguenze : {};
    const relazioni = [];
    if (Array.isArray(cs.relazioni)) {
      for (const rel of cs.relazioni) {
        if (!rel || typeof rel !== 'object') continue;
        const pngId = typeof rel.pngId === 'string' ? rel.pngId.trim() : '';
        if (!pngId) continue;
        relazioni.push({ pngId, delta: clamp01(rel.delta) });
      }
    }

    const segni = [];
    if (Array.isArray(cs.segni)) {
      for (const sg of cs.segni) {
        const s = testo(sg, 40);
        if (s) segni.push(s);
      }
    }

    const oggetti = [];
    if (Array.isArray(cs.oggetti)) {
      for (const og of cs.oggetti) {
        if (!og || typeof og !== 'object') continue;
        const id = typeof og.id === 'string' ? og.id.trim() : '';
        if (!id) continue;
        oggetti.push({ id, azione: og.azione === 'perdi' ? 'perdi' : 'prendi' });
      }
    }

    const stati = [];
    if (Array.isArray(cs.stati)) {
      for (const st of cs.stati) {
        if (!st || typeof st !== 'object') continue;
        const pngId = typeof st.pngId === 'string' ? st.pngId.trim() : '';
        const stato = typeof st.stato === 'string' ? st.stato.trim() : '';
        if (pngId && stato) stati.push({ pngId, stato });
      }
    }

    return {
      ok: true,
      dati: {
        battuta,
        emozione: testo(r.emozione, 30) || null,
        intonazione: testo(r.intonazione, 60) || null,
        conseguenze: {
          relazioni,
          segni,
          oggetti,
          stati
        }
      }
    };
  }

  /* ---------- schema: azione libera ---------- */
  function validaAzione(raw) {
    const r = parse(raw);
    if (!r) return { ok: false, errore: 'JSON non valido' };

    const narrazione = testo(r.narrazione, MAX_NARRAZIONE);
    if (!narrazione) return { ok: false, errore: 'narrazione mancante o vuota' };

    /* le scelte rapide sono un aiuto: se mancano non si butta una buona risposta */
    const scelte = validaScelte(r.scelte_rapide, 0, 4).filter(x => x.length <= 60);
    const tiro = validaTiro(r.richiesta_tiro);
    let esiti = null;
    if (tiro && r.esiti && typeof r.esiti === 'object') {
      const ok = testo(r.esiti.ok, 300), ko = testo(r.esiti.ko, 300);
      if (ok && ko) esiti = { ok, ko };
    }

    return {
      ok: true,
      dati: {
        narrazione,
        richiesta_tiro: tiro,
        esiti,
        effetti: validaEffetti(r.effetti),
        mostro: typeof r.mostro === 'string' && r.mostro.trim() ? r.mostro.trim() : null,
        scelte_rapide: scelte
      }
    };
  }

  /* ---------- schema: narrativa di scena ---------- */
  function validaNarrativa(raw) {
    const r = parse(raw);
    if (!r) return { ok: false, errore: 'JSON non valido' };
    const testoScena = testo(r.testo, MAX_NARRAZIONE);
    if (!testoScena) return { ok: false, errore: 'testo mancante o vuoto' };
    return {
      ok: true,
      dati: {
        titolo: testo(r.titolo, 80) || null,
        testo: testoScena
      }
    };
  }

  /* ---------- validazione di sostanza: contro il canone vivo ---------- */
  /* canone = { png: {id:true}, oggetti: {id:true}, mostri: {id:{s:strato}}, segni: {id:true} } */
  function validaControCanone(dati, canone, stato) {
    const c = canone || {};
    const scartati = [];
    const accettati = JSON.parse(JSON.stringify(dati));

    if (accettati.conseguenze) {
      accettati.conseguenze.relazioni = (accettati.conseguenze.relazioni || []).filter(r => {
        if (c.png && c.png[r.pngId]) return true;
        scartati.push('relazione sconosciuta: ' + r.pngId);
        return false;
      });
      accettati.conseguenze.segni = (accettati.conseguenze.segni || []).filter(s => {
        if (c.segni && c.segni[s]) return true;
        scartati.push('segno sconosciuto: ' + s);
        return false;
      });
      accettati.conseguenze.oggetti = (accettati.conseguenze.oggetti || []).filter(o => {
        if (c.oggetti && c.oggetti[o.id]) return true;
        scartati.push('oggetto sconosciuto: ' + o.id);
        return false;
      });
      accettati.conseguenze.stati = (accettati.conseguenze.stati || []).filter(s => {
        if (c.png && c.png[s.pngId]) return true;
        scartati.push('PNG sconosciuto: ' + s.pngId);
        return false;
      });
    }

    if (accettati.mostro) {
      const m = c.mostri && c.mostri[accettati.mostro];
      const strato = stato && stato.strato != null ? stato.strato : null;
      if (!m) {
        scartati.push('mostro sconosciuto: ' + accettati.mostro);
        accettati.mostro = null;
      } else if (strato != null && m.s != null && m.s !== strato) {
        scartati.push('mostro di altro strato: ' + accettati.mostro);
        accettati.mostro = null;
      }
    }

    return { dati: accettati, scartati };
  }

  const SQ_AISCHEMA = {
    LIMITE, CD_MIN, CD_MAX, MAX_NARRAZIONE,
    parse, clampInt, validaEffetti, validaTiro, validaScelte,
    validaDialogo, validaAzione, validaStanza, validaNarrativa, validaControCanone
  };

  if (isNode) module.exports = SQ_AISCHEMA;
  root.SQ_AISCHEMA = SQ_AISCHEMA;
})(typeof globalThis !== 'undefined' ? globalThis : this);
