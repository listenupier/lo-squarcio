/* Il Baratro — l'account: le stesse partite e lo stesso eroe su ogni telefono. Senza account si gioca come sempre.
   Qui c'è la logica; con Firebase parla solo il `servizio` (firebase/servizio.js, compilato in lib/firebase-conto.min.js).
   Una partita ha S.idPartita (chi lo conosce può sedersi) e S.rev, che cresce a ogni cambiamento sul telefono che ospita:
   tra due copie vale sempre quella con la rev più alta, chiunque l'abbia ospitata. */
(function (root) {
  'use strict';
  const PAUSA = 20000;

  function crea({ servizio, memoria, archivio, segreti, dev, avvisa = () => {}, riavvia = () => {}, nuovoDev, pausa = PAUSA }) {
    let utente = null, attesa = null, timer = null, invio = null, remote = [], errore = '';
    const seduto = new Set(), inviate = new Map(), controllate = new Set();

    const scheda = (S, code, ora = Date.now()) => ({
      nome: String(S.nome || '').slice(0, 60), cap: S.c.cap | 0, finita: S.c.fase === 'epilogo', code: code || '', t: ora, rev: S.rev | 0,
      eroi: (S.membri || []).map((i) => S.pgs[i]).filter(Boolean).slice(0, 12).map((p) => ({ nome: p.nome, owner: p.owner })),
    });
    /* chi ospita chiude in busta quello che gli altri non devono leggere; la copia di un ospite è già chiusa */
    const testo = (S, ruolo) => JSON.stringify(ruolo === 'ospita' ? segreti.perTelefono(S, dev) : S);

    /* ---------- accesso ---------- */
    async function avvia() {
      utente = await servizio.avvia();
      if (utente) await entrato();
      return utente;
    }
    async function entrato() {
      const uid = utente.uid, profilo = await servizio.leggiProfilo(uid), di = memoria.get('sq_dev_di');
      const altrui = di && di !== uid;
      if (!profilo) {
        const mio = altrui ? nuovoDev() : dev;
        await servizio.scriviProfilo(uid, { dev: mio });
        memoria.set('sq_dev_di', uid);
        if (mio !== dev) { memoria.set('sq_dev', mio); return riavvia(); }
      } else if (profilo.dev !== dev) {
        if (!altrui) archivio.cambiaDev(dev, profilo.dev);
        memoria.set('sq_dev', profilo.dev); memoria.set('sq_dev_di', uid);
        return riavvia();
      } else memoria.set('sq_dev_di', uid);
      await sincronizza();
    }
    const accedi = (come) => async (...a) => { utente = await servizio[come](...a); await entrato(); return utente; };
    /* uscendo, le partite che sono al sicuro nell'account si tolgono dal telefono: può essere quello di un amico */
    async function esci() {
      await sincronizza();
      if (errore) throw new Error('Senza internet non esco: qualche partita potrebbe non essere ancora nell\'account');
      const su = new Set(remote.map((x) => x.id));
      for (const x of archivio.elenco(dev)) if (su.has(x.id)) archivio.togli(x.id);
      for (const k of ['sq_dev', 'sq_dev_di', 'sq_lobby', 'sq_hostcode', 'sq_join', 'sq_ospite', 'sq_miei', 'sq_mio', 'sq_bk']) memoria.del(k);
      await servizio.esci();
      utente = null; riavvia();
    }

    /* ---------- partite ---------- */
    async function scrivi(S, ruolo, code) {
      const id = S.idPartita;
      if (!seduto.has(id) && await servizio.siedi(id, utente.uid)) seduto.add(id);
      const esito = await servizio.scrivi(id, utente.uid, scheda(S, code), testo(S, ruolo), !seduto.has(id));
      seduto.add(id);
      if (esito !== 'avanti') inviate.set(id, S.rev | 0);
      return esito;
    }
    async function sincronizza() {
      if (!utente) return [];
      try {
        remote = await servizio.elenco(utente.uid);
        for (const x of remote) seduto.add(x.id);
        for (const x of archivio.elenco(dev)) {
          if (!/^[a-z0-9]{20}$/.test(x.id)) continue;
          const r = remote.find((y) => y.id === x.id);
          if (r && r.rev >= x.rev) continue;
          const v = archivio.apri(x.id);
          if (v && await scrivi(v.S, v.ruolo, v.code) !== 'avanti') remote = remote.filter((y) => y.id !== x.id).concat({ id: x.id, ...scheda(v.S, v.code, x.t) });
        }
        errore = '';
      } catch (e) { errore = 'rete'; }
      return remote;
    }
    /* a ogni cambiamento della partita aperta; scrive al massimo una volta ogni PAUSA */
    function salva(S, { ruolo, code }) {
      if (!utente || !S || !S.idPartita) return;
      attesa = { S, ruolo, code };
      if (!timer) timer = setTimeout(invia, pausa);
    }
    function invia() {
      clearTimeout(timer); timer = null;
      const a = attesa; attesa = null;
      if (!a || !utente) return invio || Promise.resolve();
      return invio = (invio || Promise.resolve()).then(async () => {
        const { S, ruolo, code } = a, id = S.idPartita;
        if (inviate.get(id) === (S.rev | 0)) return;
        if (ruolo === 'ospita' && !controllate.has(id)) { attesa = attesa || a; return; } // prima si guarda se l'account ne ha una più nuova
        try {
          if (ruolo !== 'ospita') { if (!seduto.has(id) && await servizio.siedi(id, utente.uid)) seduto.add(id); if (S.nube && seduto.has(id)) return; }
          if (await scrivi(S, ruolo, code) === 'avanti' && ruolo === 'ospita') avvisa('avanti', S);
          else if (ruolo === 'ospita') S.nube = true;
          errore = '';
        } catch (e) { errore = 'rete'; if (ruolo === 'ospita') delete S.nube; attesa = attesa || a; if (!timer) timer = setTimeout(invia, pausa * 2); }
      });
    }
    /* chi apre un tavolo chiede se l'account ha una copia più avanti di `rev` (gli altri hanno giocato senza di lui) */
    async function controlla(id, rev) {
      if (!utente || !id) return null;
      const r = await servizio.leggiScheda(id);
      controllate.add(id);
      if (attesa && !timer) timer = setTimeout(invia, pausa);
      return r && r.rev > rev ? leggi(id, r) : null;
    }
    async function leggi(id, r) {
      const t = await servizio.leggiStato(id), S = t && JSON.parse(t);
      return S && S.v === 3 ? { S: segreti.riapri(S), code: r.code } : null;
    }
    /* telefono e account insieme, una riga per partita */
    function elenco() {
      const tutte = new Map(archivio.elenco(dev).map((x) => [x.id, x]));
      if (utente) for (const r of remote) {
        const l = tutte.get(r.id);
        if (l && l.rev >= r.rev) { l.conto = true; continue; }
        tutte.set(r.id, { ...r, ruolo: l ? l.ruolo : 'conto', conto: true, mio: r.eroi.find((e) => e.owner === dev)?.nome || null, compagni: r.eroi.filter((e) => e.owner !== dev).map((e) => e.nome) });
      }
      return [...tutte.values()].sort((a, b) => a.finita - b.finita || b.t - a.t);
    }
    /* la copia più avanti tra telefono e account */
    async function apri(id) {
      const l = archivio.apri(id), r = utente && remote.find((x) => x.id === id);
      if (r && (!l || r.rev > l.rev)) {
        try { const x = await leggi(id, r); if (x) return { ...x, ruolo: l ? l.ruolo : 'conto' }; } catch (e) { if (!l) throw e; }
      }
      return l && { S: segreti.riapri(l.S), code: l.code, ruolo: l.ruolo };
    }
    async function togli(id) {
      if (utente && remote.some((x) => x.id === id)) { await servizio.togli(id, utente.uid); remote = remote.filter((x) => x.id !== id); seduto.delete(id); }
      archivio.togli(id);
    }
    return {
      avvia, sincronizza, salva, invia, controlla, elenco, apri, togli, esci,
      google: accedi('google'), email: accedi('email'), registra: accedi('registra'), scorda: (m) => servizio.scorda(m),
      get utente() { return utente; }, get errore() { return errore; },
    };
  }

  const FRASI = {
    'auth/invalid-credential': 'Email o password sbagliata', 'auth/wrong-password': 'Email o password sbagliata', 'auth/user-not-found': 'Email o password sbagliata',
    'auth/invalid-email': 'L\'email non è scritta bene', 'auth/missing-password': 'Scrivi la password', 'auth/weak-password': 'La password è troppo corta: almeno 6 caratteri',
    'auth/email-already-in-use': 'Questa email ha già un account: tocca «Entra»', 'auth/too-many-requests': 'Troppi tentativi: riprova tra qualche minuto',
    'auth/popup-blocked': 'Il browser ha bloccato la finestra di Google: riprova, oppure usa email e password',
    'auth/popup-closed-by-user': 'Finestra di Google chiusa prima di finire', 'auth/cancelled-popup-request': 'Finestra di Google chiusa prima di finire',
    'auth/network-request-failed': 'Internet assente o instabile', 'auth/unauthorized-domain': 'Questo indirizzo non è autorizzato in Firebase',
  };
  const frase = (e) => FRASI[e && e.code] || (e && !e.code && e.message) || 'Accesso non riuscito: riprova';

  const SQ_CONTO = { crea, frase };
  if (typeof module !== 'undefined') module.exports = SQ_CONTO;
  else root.SQ_CONTO = SQ_CONTO;
})(typeof globalThis !== 'undefined' ? globalThis : this);
