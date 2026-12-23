/* Interfaccia nuova, predefinita dal 23 dic 2026 (il gioco si tiene in orizzontale, la classica non lo regge).
   ?ui=classica riporta alla vecchia, ?ui=aaa (&tema=vo) torna alla nuova: la scelta resta ricordata sul telefono.
   Mette data-ui e data-tema su <html>: css/aaa.css fa il resto. */
(function (root) {
  'use strict';
  /* un solo tema per ora: forme di Veglia, colori di Ossario (scelta di Pietro, 22 dic). I colori stanno in css/aaa.css */
  const TEMI = {
    vo: { nome: 'Veglia ossario' },
  };
  const TEMA_PREDEFINITO = 'vo';
  const CHIAVE = 'sq_ui2'; /* nuova chiave: la vecchia salvava «classica» anche senza scelta */

  const temaValido = (t) => (Object.prototype.hasOwnProperty.call(TEMI, t) ? t : TEMA_PREDEFINITO);

  /* search: la query dell'indirizzo; salvato: {ui,tema} o null. Puro, per i test. */
  function leggiTema(search, salvato) {
    const q = new URLSearchParams(search || '');
    const ui = q.get('ui');
    if (ui === 'classica') return { ui: 'classica', tema: null };
    if (ui !== 'aaa' && salvato && salvato.ui === 'classica') return { ui: 'classica', tema: null };
    const tema = q.get('tema') || (salvato && salvato.tema) || TEMA_PREDEFINITO;
    return { ui: 'aaa', tema: temaValido(tema) };
  }

  function leggiSalvato(storage) {
    try { return JSON.parse(storage.getItem(CHIAVE) || 'null'); } catch (e) { return null; }
  }

  function salva(storage, scelta) {
    try { storage.setItem(CHIAVE, JSON.stringify(scelta)); } catch (e) { /* memoria privata o piena: vale solo per questa visita */ }
  }
  function applica(doc, scelta) {
    const html = doc.documentElement;
    if (scelta.ui !== 'aaa') { delete html.dataset.ui; delete html.dataset.tema; return; }
    html.dataset.ui = 'aaa';
    html.dataset.tema = scelta.tema;
  }

  /* cambio dal gioco: un tema di TEMI, oppure null per tornare alla classica */
  function scegli(tema) {
    const scelta = tema ? { ui: 'aaa', tema: temaValido(tema) } : { ui: 'classica', tema: null };
    salva(root.localStorage, scelta);
    applica(root.document, scelta);
    return scelta;
  }
  function attuale() {
    const h = root.document && root.document.documentElement;
    return h && h.dataset.ui === 'aaa' ? { ui: 'aaa', tema: h.dataset.tema } : { ui: 'classica', tema: null };
  }

  const API = { TEMI, TEMA_PREDEFINITO, leggiTema, scegli, attuale };
  if (typeof module !== 'undefined') { module.exports = API; return; }
  root.SQ_TEMA_UI = API;
  const scelta = leggiTema(root.location.search, leggiSalvato(root.localStorage));
  if (new URLSearchParams(root.location.search).has('ui')) salva(root.localStorage, scelta); /* solo scelte esplicite */
  applica(root.document, scelta);
})(typeof window !== 'undefined' ? window : globalThis);
