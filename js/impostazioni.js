/* Il Baratro — le impostazioni: un posto solo, dalla schermata iniziale, dalla lobby e dallo scontro.
   Solo HTML: i dati li prepara ui.js (`impostazioni()`), i comandi sono i soliti data-u, data-a e data-vol.
   Le voci dipendono da dove si è: «Partita» e «Turni» esistono soltanto dentro una partita. */
(function (root) {
  'use strict';
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NOMI = { partita: 'Partita', turni: 'Turni', suoni: 'Suoni e dadi', account: 'Account', master: 'Master IA', gioco: 'Aiuto e app' };

  const tasto = (u, testo, cls = '') => `<button type="button" class="im-bt ${cls}" data-u="${e(u)}">${e(testo)}</button>`;
  /* interruttore: la voce a sinistra, sì o no a destra */
  const interruttore = (attr, testo, si) => `<button type="button" class="im-riga im-si" role="switch" aria-checked="${!!si}" ${attr}><span>${e(testo)}</span><i aria-hidden="true">${si ? 'sì' : 'no'}</i></button>`;

  /* quali voci ci sono adesso */
  function voci(d) {
    return ['partita', 'turni', 'suoni', 'account', 'master', 'gioco'].filter((k) => (k === 'account' ? d.account : k in d && d[k]));
  }

  const VISTE = {
    partita(p) {
      const chi = p.eroi.map((x) => `<li><span><b>${e(x.nome)}</b><small>${e([x.mio && 'sei tu', x.tiene && !p.solo && 'tiene la partita', x.via && 'non è collegato'].filter(Boolean).join(', ') || 'al tavolo')}</small></span>${x.passa ? `<button type="button" class="im-bt lieve" data-u="passa_tavolo:${e(x.id)}">Passa la partita</button>` : ''}</li>`).join('');
      const tiene = p.solo ? '' : p.ospito
        ? `<p>La partita passa da questo telefono. ${p.eroi.some((x) => x.passa) ? 'Se esci, continua da sola su un altro.' : 'Se esci, chi si collega dopo non trova nessuno.'}</p>`
        : '<p>La partita passa dal telefono di chi la tiene. Se esci, gli altri continuano.</p>';
      return `<h3>${e(p.nome)}</h3><p>Capitolo ${p.cap} di ${p.capitoli}. Si salva da sola.</p>
${p.codice ? `<div class="im-codice"><span>Codice<b>${e(p.codice)}</b></span>${tasto('copialink', 'Copia il link')}${tasto('qr', 'Mostra il QR')}</div>` : ''}
${chi ? `<ul class="im-chi">${chi}</ul>` : ''}${tiene}
<div class="im-fondo">${tasto('esci', 'Esci dalla partita', 'forte')}<small>Resta salvata: la ritrovi nella schermata iniziale.</small></div>`;
    },
    /* regole del tavolo (C.REGOLE in js/campagna.js): le cambia chi ospita, le leggono tutti */
    turni(t) {
      return t.regole.map((r) => `<fieldset ${t.ospito ? '' : 'disabled'}><legend>${e(r.titolo)}</legend><div class="im-scelte">${r.voci.map((v) => `<button type="button" aria-pressed="${v.v === r.ora}" data-a="${e(JSON.stringify({ type: 'regola', k: r.k, v: v.v }))}">${e(v.n)}</button>`).join('')}</div>${r.nota ? `<p>${e(r.nota)}</p>` : ''}</fieldset>`).join('')
        + (t.ospito ? '' : '<p>Valgono per tutti: le cambia chi tiene la partita.</p>');
    },
    suoni(s) {
      const riga = (k, n) => `<label class="im-riga im-vol"><span>${n}</span><input type="range" min="0" max="100" step="5" value="${s.volumi[k]}" style="--p:${s.volumi[k]}%" data-vol="${k}" ${s.accesi ? '' : 'disabled'}><output>${s.volumi[k]}</output></label>`;
      return `${interruttore('data-u="suoni_accesi"', 'Suoni su questo telefono', s.accesi)}
${riga('effetti', 'Dadi e colpi')}${riga('ambiente', 'Ambiente')}${riga('musica', 'Musica')}
${s.tavolo ? `${interruttore(`data-a="${e(JSON.stringify({ type: 'altoparlante', on: !s.tavolo.uno }))}"`, 'Suona un telefono solo', s.tavolo.uno)}<p>${s.tavolo.altro ? `Al tavolo suona il telefono di ${e(s.tavolo.altro)}. Qui senti i tuoi tocchi e il tuo turno.` : s.tavolo.uno ? 'Al tavolo suona questo telefono.' : 'Utile se siete nella stessa stanza.'}</p>` : ''}
${interruttore('data-u="toggle_scossa"', 'Scuoti il telefono per tirare i dadi', s.scossa)}`;
    },
    account(a) {
      return a.entrato
        ? `<h3>${a.nome ? `Sei ${e(a.nome)}` : 'Sei entrato'}</h3><p>Le tue partite sono nel tuo account: le ritrovi entrando da qualunque telefono o computer.</p>${tasto('conto', 'Gestisci l\'account')}`
        : `<h3>Non sei entrato</h3><p>Le partite restano solo su questo telefono. Con un account le ritrovi ovunque, anche tra settimane o se manca chi le teneva.</p>${tasto('conto', 'Accedi o crea un account', 'forte')}`;
    },
    master: (m) => `<h3>${m.attivo ? 'Il Master IA è attivo' : 'Il Master IA è spento'}</h3><p>${m.attivo ? 'Parla, risponde e muove i capi.' : 'Si gioca lo stesso, con risposte più semplici.'} La chiave serve solo a chi tiene la partita e resta su questo telefono.</p>${m.html}`,
    gioco: (g) => `${g.installa ? `<h3>Installa il gioco</h3><p>Si apre a tutto schermo, come un'app.</p>${tasto('installa', 'Installa')}` : ''}
${g.copia ? `<h3>Copia del salvataggio</h3><p>Un testo da incollare su un altro telefono, in «Carica un salvataggio». Con un account non serve.</p>${tasto('copiasave', 'Copia il salvataggio')}` : ''}
<details data-k="im_come" ${g.aperto ? 'open' : ''}><summary>Come si gioca</summary>${g.come}</details>${g.versione ? `<p>Versione del ${e(g.versione)}</p>` : ''}`,
  };

  function vista(d, scelta) {
    const l = voci(d), ora = l.includes(scelta) ? scelta : l[0];
    return `<div class="im-pag" role="dialog" aria-modal="true" aria-labelledby="im-t"><div class="im-lato"><h2 id="im-t">Impostazioni</h2><nav aria-label="Voci">${l.map((k) => `<button type="button" data-imp="${k}" data-u="impostazioni:${k}" ${k === ora ? 'aria-current="page"' : ''}>${NOMI[k]}</button>`).join('')}</nav></div>
<section class="im-corpo" aria-label="${NOMI[ora]}">${VISTE[ora](d[ora])}</section><button type="button" class="im-chiudi" data-u="impostazioni_via">Chiudi</button></div>`;
  }

  /* Al riavvio della pagina si torna al tavolo solo se è un ricarico appena fatto (aggiornamento, ingresso nell'account,
     pagina ricaricata per sbaglio). Chi riapre il gioco dopo resta nella schermata iniziale e sceglie lui. */
  const RICARICO = 60000;
  const ricaricoFresco = (t, ora = Date.now()) => t > 0 && ora - t >= 0 && ora - t < RICARICO;

  /* la versione pubblicata è l'ora di uscita in UTC (AAAAMMGGhhmmss): si legge come data */
  function versione(v) {
    const m = /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)/.exec(v || '');
    return m ? new Date(Date.UTC(m[1], m[2] - 1, m[3], m[4], m[5])).toLocaleString('it-IT', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : String(v || '');
  }

  const M = { vista, voci, ricaricoFresco, versione, NOMI };
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
  else root.SQ_IMPOSTAZIONI = M;
})(typeof globalThis !== 'undefined' ? globalThis : this);
