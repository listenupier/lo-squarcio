/* Icone delle condizioni (stile v4): sempre icona + nome accanto, mai icona da sola.
   Accetta l'id del motore (prono, privo_di_sensi) o il nome mostrato (a terra, nascosto). */
(function (root) {
  const DIR = 'art/icone/condizioni/';
  const FILE = new Set(['accecato', 'affascinato', 'afferrato', 'assordato', 'avvelenato', 'incapacitato', 'invisibile',
    'paralizzato', 'pietrificato', 'privo_di_sensi', 'prono', 'spaventato', 'stordito', 'trattenuto']);
  /* nomi mostrati nello scontro che non coincidono con l'id */
  const ALIAS = { 'a terra': 'prono', nascosto: 'invisibile', 'privo di sensi': 'privo_di_sensi', svenuto: 'privo_di_sensi' };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function file(nome) {
    const k = String(nome || '').trim().toLowerCase();
    const id = ALIAS[k] || k.replace(/\s+/g, '_');
    return FILE.has(id) ? `${DIR}${id}.svg` : null;
  }

  /* una condizione: <span class="cnd"><img> nome</span>; senza icona resta il solo nome */
  function chip(nome) {
    const f = file(nome);
    return `<span class="cnd">${f ? `<img src="${f}" alt="" width="14" height="14">` : ''}${esc(nome)}</span>`;
  }

  const lista = (nomi) => (Array.isArray(nomi) ? nomi : []).filter(Boolean).map(chip).join('');

  const SQ_ICONE_COND = { file, chip, lista };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ_ICONE_COND;
  else root.SQ_ICONE_COND = SQ_ICONE_COND;
})(typeof window !== 'undefined' ? window : globalThis);
