/* Il Baratro — a schermo: l'elenco delle partite nella home e la finestra dell'account. */
(function (root) {
  'use strict';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const giorno = (t) => new Date(t).setHours(0, 0, 0, 0);
  function quando(t, ora = Date.now()) {
    const g = Math.round((giorno(ora) - giorno(t)) / 864e5);
    return g <= 0 ? 'oggi' : g === 1 ? 'ieri' : g < 14 ? g + ' giorni fa' : 'il ' + new Date(t).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' });
  }
  const nomi = (l) => (l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l[l.length-1] : l[0] || '');
  function riga(x, capitoli, ora) {
    const chi = [x.mio && `Giochi ${x.mio}`, x.compagni.length && `${x.mio ? 'con' : 'Al tavolo'} ${nomi(x.compagni)}`].filter(Boolean).join(' ');
    return `<li class="pt-riga"><div class="pt-chi"><strong>${esc(x.nome)}</strong><small>${chi ? esc(chi) + '. ' : ''}${x.finita ? 'Finita' : `Capitolo ${Math.min(capitoli, x.cap + 1)} di ${capitoli}`}, ${quando(x.t, ora)}</small></div>
 <button type="button" class="pt-vai" data-u="partita:${esc(x.id)}">${x.finita ? 'Rivedi' : 'Rientra'}</button><button type="button" class="pt-togli" data-u="togli_partita:${esc(x.id)}" aria-label="Togli ${esc(x.nome)}">Togli</button></li>`;
  }
  /* la più recente in vista, le altre dietro un tocco */
  function elenco(voci, { capitoli, aperto, ora = Date.now() }) {
    if (!voci.length) return '';
    const [prima, ...altre] = voci;
    return `<section class="pt" aria-label="Le tue partite"><h2 class="hv-tit pt-tit">Le tue partite</h2><ul>${riga(prima, capitoli, ora)}</ul>${altre.length
      ? `<details data-k="partite" ${aperto ? 'open' : ''}><summary>${altre.length === 1 ? 'Un\'altra partita' : `Altre ${altre.length} partite`}</summary><ul>${altre.map((x) => riga(x, capitoli, ora)).join('')}</ul></details>` : ''}</section>`;
  }

  const G = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M23 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.2a5.3 5.3 0 0 1-2.3 3.5v2.9h3.7c2.2-2 3.4-5 3.4-8.5z"/><path fill="#34A853" d="M12 23.5c3.1 0 5.7-1 7.600-2.800l-3.700-2.900c-1 .7-2.300 1.100-3.900 1.1-3 0-5.5-2-6.400-4.700H1.800v3A11.5 11.5 0 0 0 12 23.5z"/><path fill="#FBBC05" d="M5.600 14.200a6.900 6.900 0 0 1 0-4.400v-3H1.800a11.5 11.5 0 0 0 0 10.400z"/><path fill="#EA4335" d="M12 5.100c1.700 0 3.200.6 4.400 1.700l3.300-3.300A11.5 11.5 0 0 0 1.800 6.800l3.800 3C6.500 7.100 9 5.100 12 5.100z"/></svg>';
  function finestra({ utente, errore }) {
    if (utente) return `<h2>Il tuo account</h2><p>Sei <b>${esc(utente.nome)}</b>. ${errore ? 'Ora manca internet: le partite sono su questo telefono e salgono appena torna.' : 'Le tue partite sono al sicuro: le ritrovi entrando con questo account da qualunque telefono o computer.'}</p>
 <p class="ct-msg" role="alert"></p><button type="button" class="ct-bt" data-c="esci">Esci dall'account</button><p class="ct-nota">Uscendo, le partite spariscono da questo telefono ma restano nell'account.</p>`;
    return `<h2>Accedi</h2><div class="ct-colonne"><div><p>Ritrovi le tue partite e il tuo personaggio da qualunque telefono, anche se quello che ospitava non c'è. Senza account si gioca lo stesso.</p>
 <button type="button" class="ct-bt ct-google" data-c="google">${G}Continua con Google</button><p class="ct-msg" role="alert"></p></div>
 <form><label for="ct-mail">Email</label><input id="ct-mail" type="email" autocomplete="email" required><label for="ct-pw">Password</label><input id="ct-pw" type="password" autocomplete="current-password" minlength="6" required>
 <div class="ct-due"><button type="submit" class="ct-bt" data-c="email">Entra</button><button type="submit" class="ct-bt" data-c="registra">Crea account</button></div>
 <button type="button" class="ct-lieve" data-c="scorda">Password dimenticata</button></form></div>`;
  }
  /* conto: SQ_CONTO.crea; frase: dal codice d'errore al testo; fatto: dopo un accesso riuscito */
  function apri({ conto, frase, fatto }) {
    const d = document.createElement('dialog');
    d.className = 'ct';
    d.innerHTML = `<button type="button" class="ct-chiudi" data-c="chiudi" aria-label="Chiudi">Chiudi</button><div>${finestra(conto)}</div>`;
    const msg = (t) => { d.querySelector('.ct-msg').textContent = t; };
    const fai = async (azione, attesa) => {
      const bt = [...d.querySelectorAll('button')]; bt.forEach((b) => { b.disabled = b.dataset.c !== 'chiudi'; }); msg(attesa);
      try { await azione(); return true; } catch (e) { msg(frase(e)); return false; } finally { bt.forEach((b) => { b.disabled = false; }); }
    };
    d.addEventListener('submit', (e) => e.preventDefault());
    d.addEventListener('click', async (e) => {
      const k = e.target === d ? 'chiudi' : e.target.closest('[data-c]')?.dataset.c;
      if (!k) return;
      if (k === 'chiudi') return d.close();
      if (k === 'esci') { await fai(() => conto.esci(), 'Metto al sicuro le partite…'); return; }
      const mail = d.querySelector('#ct-mail'), pw = d.querySelector('#ct-pw');
      if (k === 'scorda') {
        if (!mail.reportValidity()) return;
        if (await fai(() => conto.scorda(mail.value.trim()), 'Mando l\'email…')) msg('Se l\'account esiste, ti arriva un\'email per cambiare la password. Guarda anche nella posta indesiderata.');
        return;
      }
      if (k !== 'google' && !d.querySelector('form').reportValidity()) return;
      if (await fai(() => (k === 'google' ? conto.google() : conto[k](mail.value.trim(), pw.value)), 'Un momento…')) { d.close(); fatto(); }
    });
    d.addEventListener('close', () => d.remove());
    document.body.appendChild(d); d.showModal();
    return d;
  }
  const SQ_CONTO_VISTA = { quando, elenco, finestra, apri };
  if (typeof module !== 'undefined') module.exports = SQ_CONTO_VISTA;
  else root.SQ_CONTO_VISTA = SQ_CONTO_VISTA;
})(typeof globalThis !== 'undefined' ? globalThis : this);
