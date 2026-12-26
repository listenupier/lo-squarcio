/* Il Baratro — le partite di questo telefono. Una scheda per partita, più un indice leggero per la home.
   Prima c'era un posto solo (sq_lobby) e una partita nuova cancellava la vecchia.
   `memoria` è LS di ui.js: get(k, riserva), set(k, v) → riuscito?, del(k). */
(function (root) {
  'use strict';
  const INDICE = 'sq_partite', CHIAVE = 'sq_partita_';
  const LETTERE = 'abcdefghijklmnopqrstuvwxyz0123456789';
  /* l'id apre la partita a chi lo conosce (chi si è seduto al tavolo): deve essere impossibile da indovinare */
  function nuovoId() {
    let o = '';
    while (o.length < 20) for (const b of root.crypto.getRandomValues(new Uint8Array(32))) if (b < 252 && o.length < 20) o += LETTERE[b % 36];
    return o;
  }
  const valida = (S) => !!(S && S.v === 3 && S.c && S.pgs);

  function crea(memoria) {
    const indice = () => { const x = memoria.get(INDICE, []); return Array.isArray(x) ? x : []; };
    const provvisorio = (S, code) => 'tavolo-' + code + '-' + (S.c.seme || 0);

    /* true se la copia è al sicuro. L'id lo dà solo chi ospita: un ospite aspetta che arrivi con lo stato. */
    function salva(S, { code, ruolo, ora = Date.now() }) {
      if (!valida(S)) return false;
      if (!S.idPartita && ruolo === 'ospita') S.idPartita = nuovoId();
      const temp = provvisorio(S, code), id = S.idPartita || temp;
      if (!memoria.set(CHIAVE + id, S)) return false;
      const voce = {
        id, code, ruolo, t: ora, nome: S.nome, cap: S.c.cap, rev: S.rev || 0, finita: S.c.fase === 'epilogo',
        eroi: (S.membri || []).map((i) => S.pgs[i]).filter(Boolean).map((p) => ({ nome: p.nome, owner: p.owner })),
      };
      const altre = indice().filter((x) => x.id !== id && x.id !== temp);
      if (id !== temp) memoria.del(CHIAVE + temp);
      return memoria.set(INDICE, [voce, ...altre]);
    }
    function elenco(dev) {
      return indice().map((x) => ({
        ...x, mio: x.eroi.find((e) => e.owner === dev)?.nome || null, compagni: x.eroi.filter((e) => e.owner !== dev).map((e) => e.nome),
      })).sort((a, b) => a.finita - b.finita || b.t - a.t);
    }
    function apri(id) {
      const voce = indice().find((x) => x.id === id), S = voce && memoria.get(CHIAVE + id);
      return valida(S) ? { ...voce, S } : null;
    }
    function togli(id) {
      memoria.del(CHIAVE + id);
      memoria.set(INDICE, indice().filter((x) => x.id !== id));
    }
    /* la partita salvata dalle versioni di prima entra nell'archivio, una volta sola */
    function raccogli(ora = Date.now()) {
      const S = memoria.get('sq_lobby'), code = memoria.get('sq_hostcode');
      if (!valida(S) || !code || S.idPartita) return;
      if (salva(S, { code, ruolo: 'ospita', ora })) memoria.set('sq_lobby', S);
    }
    /* l'account usa un'identità sola: gli eroi di questo telefono passano da quella vecchia a quella dell'account */
    function cambiaDev(da, a) {
      const eroi = (o) => { for (const p of Object.values(o || {})) if (p && p.owner === da) p.owner = a; return o; };
      const partita = (S) => { eroi(S.pgs); if (S.ospite === da) S.ospite = a; return S; };
      const voci = indice();
      for (const x of voci) { const S = memoria.get(CHIAVE + x.id); if (valida(S)) memoria.set(CHIAVE + x.id, partita(S)); eroi(x.eroi); }
      memoria.set(INDICE, voci);
      const lobby = memoria.get('sq_lobby'), miei = memoria.get('sq_miei'), copie = memoria.get('sq_bk'), ospite = memoria.get('sq_ospite');
      if (valida(lobby)) memoria.set('sq_lobby', partita(lobby));
      if (ospite && valida(ospite.S)) memoria.set('sq_ospite', { ...ospite, S: partita(ospite.S) });
      if (miei) memoria.set('sq_miei', eroi(miei));
      if (Array.isArray(copie)) memoria.set('sq_bk', copie.map((b) => ({ ...b, S: valida(b.S) ? partita(b.S) : b.S })));
    }
    return { cambiaDev, salva, elenco, apri, togli, raccogli };
  }

  /* Prima di riaprire una partita ferma da giorni. Gli orologi ripartono (un voto a metà non scade da solo);
     se un aggiornamento ha tolto la scena si torna alla sosta dello stesso capitolo. Risponde 'scena' in quel caso, altrimenti null.
     L'orologio dello scontro 5e lo sistema già scontro5e-live.js (tick). */
  function risveglia(S, C, ora = Date.now()) {
    const c = S.c;
    if (c.votoT) c.votoT = ora;
    if (c.turnoT) c.turnoT = ora;
    if (c.fase !== 'scena' || C.SCENE[c.scena]) return null;
    Object.assign(c, { fase: 'citta', scena: null, esito: null, dopo: null, ritorno: null, voti: {}, votoT: 0, pronti: {} });
    S.fase = 'citta';
    return 'scena';
  }

  const SQ_PARTITE = { crea, risveglia, nuovoId };
  if (typeof module !== 'undefined') module.exports = SQ_PARTITE;
  else root.SQ_PARTITE = SQ_PARTITE;
})(typeof globalThis !== 'undefined' ? globalThis : this);
