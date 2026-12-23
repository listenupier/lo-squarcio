/* Home v4: la discesa nel baratro prima di aprire la lobby o di scendere con un eroe,
   e il parallasse leggero del ponte sul PC. Con movimento ridotto l'azione parte subito. */
(function (root) {
  'use strict';
  const DURATA = 2450;
  const CURVA = 'cubic-bezier(.45,0,.45,1)';
  const AZIONI = '.hv [data-u="nuova"], .hv [data-u^="rapida:"], .hv [data-u="riapri"], .c4 [data-u="crea"]';
  const PARALLASSE = { fondo: 6, ponte: 18 };

  const ridotto = () => root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const verticale = () => root.matchMedia('(max-aspect-ratio: 6/5), (max-width: 760px)').matches;

  /* fotogrammi chiave per ogni livello; il ponte esiste solo sul PC */
  function fotogrammi(telefono) {
    const sparisce = [{ opacity: 1 }, { opacity: 0, offset: 0.21 }, { opacity: 0 }];
    return [
      ['.hv-main, .c4-main', sparisce],
      ['.c4-volto', [{ opacity: 1 }, { opacity: 0, offset: 0.35 }, { opacity: 0 }]],
      ['#tabs', sparisce],
      ['header.top', sparisce],
      ['.hv-fondo', telefono
        ? [{ transform: 'none' }, { transform: 'scale(2.2)' }]
        : [{ transform: 'none' }, { transform: 'translate(-9%, 6%) scale(1.85)' }]],
      ['.hv-ponte', [{ transform: 'none' }, { transform: 'translate(-48%, -120%) scale(2.1)' }]],
      ['.hv-velo', telefono
        ? [{ opacity: 0.4, transform: 'none' }, { opacity: 1, transform: 'scale(3) translateY(-20%)' }]
        : [{ opacity: 0.6 }, { opacity: 1, transform: 'translate(-30%, -25%) scale(2.4)' }]],
      ['.hv-sfondo', [{ opacity: 1 }, { opacity: 1, offset: 0.63 }, { opacity: 0 }]],
    ];
  }

  function scendi(doc) {
    const telefono = verticale();
    const animazioni = fotogrammi(telefono)
      .map(([sel, kf]) => {
        const el = doc.querySelector(sel);
        return el ? el.animate(kf, { duration: DURATA, easing: CURVA, fill: 'forwards' }) : null;
      })
      .filter(Boolean);
    return {
      finita: Promise.all(animazioni.map((a) => a.finished.catch(() => null))),
      annulla: () => animazioni.forEach((a) => a.cancel()),
    };
  }

  /* Preme davvero il pulsante e toglie sempre le animazioni: restano ferme sull'ultimo fotogramma,
     quindi testata e schede sarebbero invisibili per tutta la partita. Se intanto la pagina si è
     ridisegnata (per esempio qualcuno si è seduto al tavolo mentre si crea il personaggio), il pulsante premuto non è più nella pagina: vale quello nuovo. */
  function concludi(doc, el, discesa) {
    const b = el.isConnected ? el : doc.querySelector(`.hv [data-u="${el.dataset.u}"], .c4 [data-u="${el.dataset.u}"]`);
    if (b) {
      b.dataset.via = '1';
      b.click();
      delete b.dataset.via;
    }
    discesa.annulla();
  }

  /* Con una partita salvata il primo tocco (js/ui.js) chiede solo conferma: niente discesa a vuoto. */
  function daConfermare(doc, el) {
    if (el.dataset.u === 'riapri' || !doc.querySelector('.hv [data-u="riapri"]')) return false;
    return el.dataset.sicuro !== '1' && !/^Sicuro\?/.test(el.textContent.trim());
  }

  let inCorso = false;
  function intercetta(e) {
    const el = e.target.closest && e.target.closest(AZIONI);
    if (!el || el.dataset.via === '1' || ridotto()) return;
    /* senza nome la creazione si ferma subito con il suo messaggio: niente discesa */
    if (el.dataset.u === 'crea' && !(el.ownerDocument.querySelector('#pn')?.value || '').trim()) return;
    if (!inCorso && daConfermare(el.ownerDocument, el)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (inCorso) return;
    inCorso = true;
    const doc = el.ownerDocument;
    const discesa = scendi(doc);
    discesa.finita.then(() => {
      inCorso = false;
      concludi(doc, el, discesa);
      ['header.top', '#tabs'].forEach((sel) => {
        const n = doc.querySelector(sel);
        if (n) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DURATA / 4 });
      });
      doc.body.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DURATA / 4 });
    }).catch((err) => {
      inCorso = false;
      console.error('discesa', err);
      concludi(doc, el, discesa);
    });
  }

  /* parallasse: il ponte, più vicino, si sposta più dello sfondo */
  let rq = 0;
  function muovi(e) {
    if (rq || inCorso || ridotto() || verticale()) return;
    rq = root.requestAnimationFrame(() => {
      rq = 0;
      const doc = root.document;
      const fondo = doc.querySelector('.hv-fondo');
      const ponte = doc.querySelector('.hv-ponte');
      if (!fondo || !ponte) return;
      const x = e.clientX / root.innerWidth - 0.5;
      const y = e.clientY / root.innerHeight - 0.5;
      fondo.style.translate = `${(-x * PARALLASSE.fondo).toFixed(1)}px ${(-y * PARALLASSE.fondo).toFixed(1)}px`;
      ponte.style.translate = `${(-x * PARALLASSE.ponte).toFixed(1)}px ${(-y * PARALLASSE.ponte).toFixed(1)}px`;
    });
  }

  if (typeof module !== 'undefined') module.exports = { fotogrammi, DURATA, AZIONI, concludi, daConfermare };
  if (root.document && root.matchMedia) {
    root.document.addEventListener('click', intercetta, true);
    root.addEventListener('pointermove', muovi, { passive: true });
  }
})(typeof window !== 'undefined' ? window : globalThis);
