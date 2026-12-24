/* Baratro D&D 5e — La notte al campo: tra un capitolo e l'altro ogni eroe fa una cosa sola.
   I vantaggi per lo scontro stanno in pg.notte e si consumano nel primo scontro che segue (scontro5e-live.js, avvia). */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const CO = isNode ? require('./dnd5e/condizioni5e.js') : root.SQ_CONDIZIONI5E;

  const SANITA_FUOCO = 6, SANITA_FUORI = 3, SANITA_MINIMA = 10, INIZIATIVA = 10;
  const quota = (v, max) => (max ? (Number.isFinite(v) ? v : max) / max : 1);
  const viteDi = (p) => quota(p.hp, p.hpMax), menteDi = (p) => quota(p.san, p.sanMax);
  // il compagno messo peggio; da soli vale per sé
  const peggiore = (p, tutti, come) => tutti.filter((x) => x.id !== p.id).sort((a, b) => come(a) - come(b))[0] || p;
  const bottino = (strato) => 10 + 5 * ((strato || 0) + 1);
  const calma = (p) => { const m = p.sanMax || 50; p.san = Math.min(m, (Number.isFinite(p.san) ? p.san : m) + SANITA_FUOCO); };

  const SCELTE = {
    guardia: { nome: 'Fai la guardia', desc: () => 'Nel prossimo scontro agisci tra i primi.',
      fa: (p) => { p.notte = { tipo: 'guardia' }; return 'resta di guardia tutta la notte.'; } },
    lama: { nome: 'Prepara il primo colpo', desc: () => 'Nel prossimo scontro il tuo primo attacco ha vantaggio.',
      fa: (p) => { p.notte = { tipo: 'lama' }; return 'prepara con cura il primo colpo.'; } },
    ferite: { nome: 'Cuci le ferite', desc: (p, tutti) => { const x = peggiore(p, tutti, viteDi); return `${x === p ? 'Torni' : `${x.nome} torna`} in piena salute, con un po' di Vita in più nel prossimo scontro.`; },
      fa: (p, tutti) => {
        const x = peggiore(p, tutti, viteDi);
        x.hp = x.hpMax; x.scorza = 4 + (p.livello || 1);
        return x === p ? 'si ricuce da solo le ferite.' : `ricuce le ferite di ${x.nome}.`;
      } },
    fuoco: { nome: 'Parla accanto al fuoco', desc: (p, tutti) => `${tutti.length > 1 ? 'Tu e il compagno più scosso ritrovate' : 'Ritrovi'} ${SANITA_FUOCO} di Sanità.`,
      fa: (p, tutti) => {
        const x = peggiore(p, tutti, menteDi);
        calma(p); if (x !== p) calma(x);
        return x === p ? 'parla da solo al fuoco, finché la voce smette di tremare.' : `resta a parlare con ${x.nome} finché il fuoco si abbassa.`;
      } },
    fuori: { nome: 'Cerca lumite', desc: (p, tutti, strato) => `Ne trovi ${bottino(strato)}, ma perdi ${SANITA_FUORI} di Sanità.`,
      no: (p) => ((Number.isFinite(p.san) ? p.san : p.sanMax || 50) - SANITA_FUORI < SANITA_MINIMA ? 'La tua mente non reggerebbe un\'altra notte là fuori' : ''),
      fa: (p, tutti, strato) => {
        p.lumite = (p.lumite || 0) + bottino(strato);
        p.san = (Number.isFinite(p.san) ? p.san : p.sanMax || 50) - SANITA_FUORI;
        return `esce a cercare e torna con ${bottino(strato)} lumite. Non dice cosa ha visto.`;
      } }
  };

  const fatte = (S) => (S.c && S.c.notte && S.c.notte.cap === S.c.cap ? S.c.notte.fatte : {});
  const aperta = (S, p) => Boolean(S.c && S.c.fase === 'citta' && S.c.cap > 0 && p && p.v5e && p.stato === 'ok');
  const compagni = (S) => S.membri.map((id) => S.pgs[id]).filter((p) => p && p.v5e && p.stato === 'ok');

  // per lo schermo: null se non è il momento
  function elenco(S, p) {
    if (!aperta(S, p)) return null;
    const mia = fatte(S)[p.id] || null, tutti = compagni(S);
    return { fatta: mia && SCELTE[mia] ? SCELTE[mia].nome : null,
      voci: Object.entries(SCELTE).map(([id, x]) => ({ id, nome: x.nome, desc: x.desc(p, tutti, S.strato), motivo: x.no ? x.no(p) : '' })) };
  }

  // ritorna { errore } oppure { testo }
  function scegli(S, p, id) {
    if (!aperta(S, p)) return { errore: 'Si sceglie solo al campo' };
    if (!Object.prototype.hasOwnProperty.call(SCELTE, id)) return { errore: 'Scelta non valida' };
    if (fatte(S)[p.id]) return { errore: 'La notte è una sola' };
    const x = SCELTE[id], no = x.no ? x.no(p) : '';
    if (no) return { errore: no };
    if (!S.c.notte || S.c.notte.cap !== S.c.cap) S.c.notte = { cap: S.c.cap, fatte: {} };
    S.c.notte.fatte[p.id] = id;
    return { testo: x.fa(p, compagni(S), S.strato) };
  }

  // primo scontro dopo il campo: quello che si è preparato passa alla creatura e si consuma
  function entra(p, c) {
    if (p.scorza) c.hpTemp = Math.max(c.hpTemp || 0, p.scorza);
    if (p.notte && p.notte.tipo === 'guardia') c.sveglio = INIZIATIVA;
    if (p.notte && p.notte.tipo === 'lama') CO.aggiungi(c, 'mira', { fonte: c.id });
    delete p.scorza; delete p.notte;
  }

  const SQ_CAMPO5E = { SCELTE, elenco, scegli, entra, bottino };
  if (isNode) module.exports = SQ_CAMPO5E;
  else root.SQ_CAMPO5E = SQ_CAMPO5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
