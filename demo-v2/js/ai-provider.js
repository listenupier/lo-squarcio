/* Lo Squarcio — adattatori provider per il Master IA.
   Ogni provider espone: genera({prompt, sistema, modello, apiKey, endpoint, fetchFn, signal}) -> testo grezzo.
   Il resto del gioco non sa quale provider si sta usando. */
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;

  const GEMINI_DEFAULT = 'gemini-flash-latest'; // alias di Google: segue l'ultimo Flash (2.5 Flash ritirato, risponde 404)
  const TIMEOUT_MS = 30000;

  function getFetch(fetchFn) {
    if (typeof fetchFn === 'function') return fetchFn;
    if (typeof globalThis !== 'undefined' && typeof globalThis.fetch === 'function') return globalThis.fetch.bind(globalThis);
    return null;
  }

  function conTimeout(signal, ms) {
    if (typeof AbortController === 'undefined') return { signal: signal || null, libera: () => {} };
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), ms);
    if (signal) {
      if (signal.aborted) ac.abort();
      else signal.addEventListener('abort', () => ac.abort(), { once: true });
    }
    return { signal: ac.signal, libera: () => clearTimeout(t) };
  }

  /* Errore Gemini in parole semplici, col dettaglio tecnico in coda. */
  function spiegaErrore(status, msg, modello) {
    const m = String(msg || '');
    let s;
    if (/API key not valid|API_KEY_INVALID/i.test(m) || status === 401) s = 'Chiave non valida: ricopiala da aistudio.google.com/apikey';
    else if (status === 403) s = 'Chiave senza permesso per Gemini (progetto bloccato o API non attiva)';
    else if (status === 429) s = 'Quota gratuita finita per ora: riprova tra un minuto (o domani se è quella giornaliera)';
    else if (status === 404) s = 'Modello «' + modello + '» non trovato da Google';
    else if (status >= 500) s = 'Gemini è sovraccarico o in errore: riprova tra poco';
    else if (status === 400 && /location|region|country/i.test(m)) s = 'Gemini non è disponibile dal tuo paese con questa chiave';
    else s = 'Gemini ha rifiutato la richiesta';
    return s + ' (' + (status || 'senza risposta') + (m ? ': ' + m.slice(0, 100) : '') + ')';
  }

  function estraiTestoGemini(data) {
    const c = data && data.candidates && data.candidates[0];
    const parts = c && c.content && c.content.parts;
    if (!Array.isArray(parts) || !parts.length) return null;
    const txt = parts.map(p => (p && typeof p.text === 'string' ? p.text : '')).join('');
    return txt.trim() || null;
  }

  function estraiTestoOpenAI(data) {
    const ch = data && data.choices && data.choices[0];
    const msg = ch && (ch.message || ch.delta);
    const txt = msg && typeof msg.content === 'string' ? msg.content : null;
    return txt && txt.trim() ? txt.trim() : null;
  }

  const PROVIDER = {
    /* Generazione con output JSON nativa. */
    gemini: {
      nome: 'gemini',
      modelloDefault: GEMINI_DEFAULT,
      async genera({ prompt, sistema, modello, apiKey, endpoint, fetchFn, signal, temperatura }) {
        const doFetch = getFetch(fetchFn);
        const key = typeof apiKey === 'string' ? apiKey.trim() : '';
        if (!doFetch || !key) return null;
        const m = modello || GEMINI_DEFAULT;
        const url = (endpoint || 'https://generativelanguage.googleapis.com/v1beta/models') +
          `/${encodeURIComponent(m)}:generateContent`;
        const body = {
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: typeof temperatura === 'number' ? temperatura : 0.7
          }
        };
        if (sistema) body.systemInstruction = { parts: [{ text: sistema }] };
        const t = conTimeout(signal, TIMEOUT_MS);
        try {
          const res = await doFetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
            body: JSON.stringify(body),
            signal: t.signal
          });
          if (!res || !res.ok) {
            let msg = '';
            try { const j = await res.json(); msg = (j && j.error && j.error.message) || ''; } catch (z) { /* corpo non JSON */ }
            SQ_AIPROV.ultimoErrore = spiegaErrore(res ? res.status : 0, msg, m);
            return null;
          }
          SQ_AIPROV.ultimoErrore = null;
          const data = await res.json();
          const testo = estraiTestoGemini(data);
          if (!testo) SQ_AIPROV.ultimoErrore = 'Gemini ha risposto senza testo (filtro o risposta vuota)';
          return testo;
        } catch (e) {
          SQ_AIPROV.ultimoErrore = 'Gemini non raggiungibile: ' + ((e && e.name === 'AbortError') ? 'tempo scaduto' : 'rete o blocco del browser');
          return null;
        } finally {
          t.libera();
        }
      }
    },

    /* Endpoint compatibile con le API OpenAI (self-hosted o altri provider). */
    'openai-compat': {
      nome: 'openai-compat',
      modelloDefault: 'gpt-4o-mini',
      async genera({ prompt, sistema, modello, apiKey, endpoint, fetchFn, signal, temperatura }) {
        const doFetch = getFetch(fetchFn);
        if (!doFetch || !endpoint) return null;
        const messages = [];
        if (sistema) messages.push({ role: 'system', content: sistema });
        messages.push({ role: 'user', content: prompt });
        const body = {
          model: modello || 'gpt-4o-mini',
          messages,
          temperature: typeof temperatura === 'number' ? temperatura : 0.7
        };
        const headers = { 'Content-Type': 'application/json' };
        if (apiKey) headers.Authorization = 'Bearer ' + apiKey;
        const t = conTimeout(signal, TIMEOUT_MS);
        try {
          const res = await doFetch(endpoint, {
            method: 'POST',
            headers,
            body: JSON.stringify(body),
            signal: t.signal
          });
          if (!res || !res.ok) return null;
          const data = await res.json();
          return estraiTestoOpenAI(data);
        } catch (e) {
          return null;
        } finally {
          t.libera();
        }
      }
    }
  };

  PROVIDER.custom = PROVIDER['openai-compat'];

  function ottieni(nome) {
    return PROVIDER[nome] || null;
  }

  function elenco() {
    return Object.keys(PROVIDER);
  }

  const SQ_AIPROV = { PROVIDER, ottieni, elenco, GEMINI_DEFAULT, spiegaErrore, ultimoErrore: null };
  if (isNode) module.exports = SQ_AIPROV;
  root.SQ_AIPROV = SQ_AIPROV;
})(typeof globalThis !== 'undefined' ? globalThis : this);
