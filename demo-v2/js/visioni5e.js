/* Visioni private: sotto il 30% di Sanità un eroe vede e sente cose che gli altri non hanno.
   Le calcola il suo telefono, sempre uguali per la stessa scena (niente passa in rete, gli altri vedono la scena vera).
   Portano un occhio e «solo tu lo vedi», e possono mentire. Il segno che si impara: chi mente ha l'occhio crepato e le
   lettere che tremano; chi dice il vero ha l'occhio intero e le lettere ferme. Il gioco lo suggerisce, non lo spiega.
   Non toccano mai mappa, Vita, pulsanti e avvisi dei capi: quelli dicono sempre il vero. */
(function (root) {
  'use strict';
  const SOGLIA = 0.3, SOGLIA_ECOMANTE = 0.5, NOTTE = 0.29, DAL_STRATO = 2;

  const quota = (p) => { const m = Number(p && p.sanMax) || 50; return (Number.isFinite(p && p.san) ? p.san : m) / m; };
  const ecomante = (p) => Boolean(p && p.classe === 'ecomante'); // sente prima, e sulle scelte sente il vero
  const attiva = (p) => Boolean(p && p.v5e && p.stato === 'ok' && quota(p) < (ecomante(p) ? SOGLIA_ECOMANTE : SOGLIA));

  // numero fisso da un testo: stessa scena e stesso eroe, stessa visione anche dopo aver ricaricato la pagina
  function semeDa(...pezzi) {
    let h = 2166136261;
    for (const c of pezzi.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), h | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const scegli = (l, r) => l[Math.floor(r() * l.length)];

  const LUOGO = [
    'Le pareti si allontanano di un passo ogni volta che respiri. Se trattieni il fiato, aspettano.',
    'C\'è una porta in più. Ha la maniglia di casa tua.',
    'Per terra c\'è un paio di scarpe bagnate, della tua misura. Le tue sono asciutte.',
    'Conti le ombre. Ce n\'è una che non appartiene a nessuno, e ha appena smesso di muoversi.',
    'Qualcuno, molto vicino, sta ripetendo il tuo nome per impararlo.',
    'Senti odore di pane. Qui non cuoce niente da cento anni.',
    'La fiamma della lanterna si piega verso di te. Non c\'è vento.',
    'Sul muro c\'è la tua scrittura. Dice di non fidarti di chi legge.',
    'Una mano piccola ti prende due dita. Guardi giù: non c\'è nessuno, e la stretta resta.',
    'Il pavimento batte piano, come un polso. Il tuo ha preso lo stesso ritmo.',
    'Ricordi di essere già morto in questa stanza. Ricordi anche chi guardava.',
    'Il silenzio finisce una frase che non avevi sentito cominciare: «…quindi tocca a te».'
  ];
  /* la paura scelta alla creazione: torna qui, metà delle volte */
  const PAURE = {
    buio_assoluto: ['La tua lanterna è accesa. La vedi accesa. Intorno a te è buio lo stesso.', 'Il buio davanti a te ha preso fiato.', 'Qualcuno spegne le luci una alla volta, venendo da questa parte.'],
    spazi_stretti: ['Il soffitto si è abbassato di un dito mentre parlavate. Nessuno china la testa.', 'Allarghi le braccia e tocchi tutte e due le pareti. Prima non ci arrivavi.', 'La roccia ti si appoggia alla schiena, con garbo, come una mano.'],
    campane: ['Una campana suona sotto i tuoi piedi. Ha contato fino al tuo numero.', 'Il metallo che porti addosso vibra piano. Risponde a qualcosa.', 'Dopo l\'ultimo rintocco qualcuno dice «presente», con la tua voce.'],
    sangue: ['Ti sanguinano le unghie. Le guardi meglio: sono pulite, ma il pavimento no.', 'C\'è un dito per terra. Conti i tuoi due volte.', 'La macchia sul muro si allarga quando non la guardi.'],
    acqua_nera: ['Hai le scarpe piene d\'acqua. Qui è asciutto.', 'Sotto la pietra senti nuotare. Ti segue.', 'In una pozza larga un palmo c\'è una mano aperta, molto in fondo.'],
    tradimento: ['Qualcuno ha appena detto il tuo nome sottovoce. Ora tacciono tutti.', 'Il nodo della tua corda è stato rifatto. Non da te.', 'Si sono guardati tra loro. Tu eri voltato, ma lo sai.']
  };
  const COMPAGNO = [
    '{c} muove le labbra in ritardo rispetto alla voce.',
    '{c} non proietta ombra. Un attimo dopo sì, ma è la tua.',
    '{c} ti sorride. Dietro i denti c\'è un\'altra fila, e aspetta.',
    'Hai visto {c} nascondere qualcosa sotto il mantello. Ha capito che hai visto.',
    '{c} dice: «Lasciamolo qui». Nessun altro si volta.',
    'Il respiro di {c} si è fermato da un pezzo. Continua a camminare.',
    '{c} ha le mani sporche di sangue fresco. Se le asciuga e tornano pulite.',
    '{c} ti ringrazia per una cosa che non hai ancora fatto.'
  ];
  const LOTTA = [
    'Le ferite del nemico si chiudono mentre le guardi.',
    'Il nemico parla con la voce di tua madre. Ti chiede di aspettare.',
    'Il sangue per terra scorre verso di te, in salita.',
    'Tutti si fermano per un istante. Solo tu te ne accorgi.',
    'Senti i passi di qualcuno alle tue spalle. Hanno il tuo stesso peso.',
    '{c} tiene l\'arma puntata verso di te. No: verso il nemico. No.',
    '{c} conta sottovoce i colpi che ti restano.'
  ];
  // frasi sulle scelte: identiche quando dicono il vero e quando mentono
  const INDIZI = {
    lotta: ['Dietro «{o}» senti qualcuno che trattiene il fiato, con un\'arma in mano.', '«{o}»: la vedi finire nel sangue, e il sangue è caldo.'],
    mente: ['«{o}» ti guarda. Chi la sceglie lascerà qui un pezzo di sé.', 'Una voce ti prega: non «{o}». Quello che c\'è dopo non si dimentica.']
  };
  const effetti = (o) => [o.ok, o.ko].filter((e) => e && typeof e === 'object');
  const VERO = {
    lotta: (o) => effetti(o).some((e) => (Array.isArray(e.scontro) && e.scontro.length) || e.mostro),
    mente: (o) => effetti(o).some((e) => Number(e.eco) > 0)
  };

  /* Visione di una scena, o null. scelte: quelle che il giocatore vede; compagni: i nomi degli altri. */
  function scena({ seme, scena: id, pg, scelte = [], compagni = [] }) {
    if (!attiva(pg) || !id) return null;
    const r = semeDa(seme, id, pg.id), k = r();
    if (scelte.length > 1 && k < 0.5) {
      const tipo = r() < 0.5 ? 'lotta' : 'mente', dice = r() < 0.5 || ecomante(pg);
      const vere = scelte.filter((o) => VERO[tipo](o)), false_ = scelte.filter((o) => !VERO[tipo](o));
      const vera = dice ? vere.length > 0 : !false_.length;
      if (!vera && ecomante(pg)) return null;
      const o = scegli(vera ? vere : false_, r);
      return { tipo, vera, testo: scegli(INDIZI[tipo], r).replace('{o}', o.t) };
    }
    if (compagni.length && k < 0.78) return { tipo: 'compagno', vera: false, testo: scegli(COMPAGNO, r).replace('{c}', scegli(compagni, r)) };
    const mie = PAURE[pg.semePaura];
    return { tipo: 'luogo', vera: false, testo: scegli(mie && r() < 0.5 ? mie : LUOGO, r) };
  }

  // Nello scontro: un sussurro ogni due giri, mai informazioni sul campo
  function lotta({ seme, giro, pg, compagni = [] }) {
    if (!attiva(pg)) return null;
    const r = semeDa(seme, 'lotta', Math.floor(giro / 2), pg.id);
    if ((giro + Math.floor(semeDa(seme, pg.id)() * 2)) % 2) return null;
    const l = compagni.length ? LOTTA : LOTTA.filter((t) => !t.includes('{c}'));
    return { tipo: 'lotta', vera: false, testo: scegli(l, r).replace('{c}', compagni.length ? scegli(compagni, r) : '') };
  }

  /* Le notti storte: all'inizio di un capitolo, dallo strato 3 in giù, a uno di voi (due da cinque giocatori in su) la mente scende sotto la soglia.
     Tocca a chi ne ha avute meno, così prima o poi capita a tutti; da soli, un capitolo ogni tre. Il capitolo dopo il riposo lo riporta su. */
  function notte(S, membri, rng) {
    const c = S.c, conti = c.notti || (c.notti = {}), vivi = membri.filter((p) => p.v5e && p.stats && p.stato === 'ok');
    if (S.strato < DAL_STRATO || !vivi.length || (vivi.length === 1 && c.cap % 3)) return [];
    const presi = [];
    for (let n = vivi.length >= 5 ? 2 : 1; n > 0; n--) {
      const liberi = vivi.filter((p) => !presi.includes(p)), min = Math.min(...liberi.map((p) => conti[p.id] || 0));
      const p = scegli(liberi.filter((x) => (conti[x.id] || 0) === min), rng);
      conti[p.id] = min + 1;
      p.san = Math.min(quota(p) * p.sanMax, Math.floor(p.sanMax * NOTTE));
      presi.push(p);
    }
    return presi;
  }

  const occhio = (vera) => '<svg class="visione-occhio" viewBox="0 0 32 20" aria-hidden="true"><path d="M1 10C6 3 11 1 16 1s10 2 15 9c-5 7-10 9-15 9S6 17 1 10Z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="16" cy="10" r="4.4" fill="currentColor"/>' + (vera ? '' : '<path d="M17 1l-2 5 3 3-4 4 2 6" fill="none" stroke="#c8321f" stroke-width="1.6"/>') + '</svg>';
  const pulisci = (t) => String(t).replace(/[&<>"]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]));
  // chi: nome da scrivere se sullo stesso telefono giocano in due
  // breve: nello scontro basta l'occhio, la scritta c'è solo se serve un nome
  function html(v, chi, breve) {
    return v ? `<aside class="visione${v.vera ? ' vera' : ''}" role="note"><span class="visione-chi">${occhio(v.vera)}${chi ? `Solo ${pulisci(chi)} lo vede` : breve ? '' : 'Solo tu lo vedi'}</span><span class="visione-t">${pulisci(v.testo)}</span></aside>` : '';
  }

  const SQ_VISIONI = { SOGLIA, LUOGO, PAURE, COMPAGNO, LOTTA, INDIZI, VERO, quota, attiva, scena, lotta, notte, html };
  if (typeof module !== 'undefined') module.exports = SQ_VISIONI;
  else root.SQ_VISIONI = SQ_VISIONI;
})(typeof globalThis !== 'undefined' ? globalThis : this);
