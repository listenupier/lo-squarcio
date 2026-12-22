/* Interfaccia AAA (prova): ?ui=aaa (&tema=vo), ricordata sul telefono. ?ui=classica la spegne.
   Mette data-ui e data-tema su <html>: css/aaa.css fa il resto. Nessun effetto se non attivata. */
(function (root) {
  'use strict';
  /* un solo tema per ora: forme di Veglia, colori di Ossario (scelta di Pietro, 22 dic). I colori stanno in css/aaa.css */
  const TEMI = {
    vo: { nome: 'Veglia ossario' },
  };
  const TEMA_PREDEFINITO = 'vo';
  const CHIAVE = 'sq_ui';

  const temaValido = (t) => (Object.prototype.hasOwnProperty.call(TEMI, t) ? t : TEMA_PREDEFINITO);

  /* search: la query dell'indirizzo; salvato: {ui,tema} o null. Puro, per i test. */
  function leggiTema(search, salvato) {
    const q = new URLSearchParams(search || '');
    const ui = q.get('ui');
    if (ui === 'classica') return { ui: 'classica', tema: null };
    const attiva = ui === 'aaa' || (salvato && salvato.ui === 'aaa');
    if (!attiva) return { ui: 'classica', tema: null };
    const tema = q.get('tema') || (salvato && salvato.tema) || TEMA_PREDEFINITO;
    return { ui: 'aaa', tema: temaValido(tema) };
  }

  function leggiSalvato(storage) {
    try { return JSON.parse(storage.getItem(CHIAVE) || 'null'); } catch (e) { return null; }
  }

  function applica(doc, scelta, storage) {
    const html = doc.documentElement;
    try { storage.setItem(CHIAVE, JSON.stringify(scelta)); } catch (e) { /* memoria privata o piena: vale solo per questa visita */ }
    if (scelta.ui !== 'aaa') { delete html.dataset.ui; delete html.dataset.tema; return; }
    html.dataset.ui = 'aaa';
    html.dataset.tema = scelta.tema;
  }

  /* cambio dal gioco: un tema di TEMI, oppure null per tornare alla classica */
  function scegli(tema) {
    const scelta = tema ? { ui: 'aaa', tema: temaValido(tema) } : { ui: 'classica', tema: null };
    applica(root.document, scelta, root.localStorage);
    return scelta;
  }
  function attuale() {
    const h = root.document && root.document.documentElement;
    return h && h.dataset.ui === 'aaa' ? { ui: 'aaa', tema: h.dataset.tema } : { ui: 'classica', tema: null };
  }

  const API = { TEMI, TEMA_PREDEFINITO, leggiTema, scegli, attuale };
  if (typeof module !== 'undefined') { module.exports = API; return; }
  root.SQ_TEMA_UI = API;
  applica(root.document, leggiTema(root.location.search, leggiSalvato(root.localStorage)), root.localStorage);
})(typeof window !== 'undefined' ? window : globalThis);
