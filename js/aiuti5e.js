/* Baratro — Aiuti una tantum nello scontro 5e (tutorial leggero per chi parte da zero).
   Ogni aiuto compare una sola volta per giocatore (per telefono), quando serve; poi sparisce per sempre. Nessun DOM. */
(function (root) {
  'use strict';

  const AIUTI = [
    { id: 'calmo', quando: (v) => v.tuoTurno && Boolean(v.luogo) && v.luogo.calmo,
      titolo: 'Qui nessuno vi insegue', testo: 'Tocca una persona o una porta, poi di nuovo per andarci accanto. Hai due azioni a giro: muoverti, aprire, parlare. Con chi parla si sceglie insieme, una volta sola.' },
    // luoghi a stanze: all'inizio non c'è nessuno da colpire, si aprono porte e si cerca
    { id: 'stanze', quando: (v) => v.tuoTurno && Boolean(v.luogo) && !v.luogo.calmo,
      titolo: 'Che cosa c\'è di là?', testo: 'Tocca una porta chiusa o una cosa cerchiata d\'oro, poi di nuovo per andarci accanto. Ogni giro hai due azioni: muoverti, aprire, cercare, parlare, colpire. Le caselle dentro la linea chiara costano un\'azione, le altre due.' },
    { id: 'frugare', quando: (v) => v.tuoTurno && Boolean(v.luogo) && (v.azioni || []).some((a) => /^fre:/.test(a.k || '') && a.ok),
      titolo: 'Con calma o in fretta', testo: 'Con calma si tira un dado: se va male, l\'allarme sale di 1. In fretta si trova di sicuro, ma l\'allarme sale di 2.' },
    { id: 'benvenuto', quando: (v) => v.tuoTurno && (!v.luogo || !v.luogo.calmo) && (!v.luogo || v.nemici > 0),
      titolo: 'Tocca a te', testo: 'Tocca una casella chiara per vedere il percorso, poi toccala di nuovo per muoverti. Tocca un nemico per vedere la probabilità di colpirlo, poi di nuovo per attaccare.' },
    { id: 'nemici_rossi', quando: (v) => v.tuoTurno && (v.celleAttacco || []).length > 0,
      titolo: 'Casella rossa', testo: 'I nemici che puoi colpire adesso sono segnati in rosso. Ogni turno hai movimento, un\'azione e (a volte) un\'azione bonus.' },
    { id: 'poteri', quando: (v) => v.tuoTurno && (v.azioni || []).some((a) => a.potere && a.ok),
      titolo: 'Il tuo potere', testo: 'È nella fila sotto la mappa. Il numero nel cerchio dice quante volte puoi usarlo in questo scontro: torna tutto al prossimo, quindi non risparmiarlo.' },
    { id: 'incantesimi', quando: (v) => v.tuoTurno && (v.azioni || []).some((a) => a.incantesimo),
      titolo: 'Incantesimi', testo: 'Quelli con un numero nel cerchio si consumano e tornano col riposo. Quelli senza numero sono gratis, sempre.' },
    { id: 'paura', quando: (v) => Boolean(v.luogo) && (v.pg || []).some((p) => Number.isFinite(p.san) && p.san < p.sanMax),
      titolo: 'Sangue e Paura', testo: 'I colpi tolgono Sangue: scende la Vita, la barra rossa. Le paure tolgono Eco, la barra azzurra: è quanto resta di te. Un mostro vicino fa paura a ogni giro. Allontanati, abbassa gli occhi, o spendi un indizio.' },
    { id: 'indizio', quando: (v) => v.tuoTurno && (v.azioni || []).some((a) => a.k === 'ind:' && a.ok),
      titolo: 'Un indizio', testo: 'Gli indizi sono di tutti. Uno cambia l\'ultima prova andata male, o cancella l\'ultima paura. Al buio non si possono usare.' },
    { id: 'eco', quando: (v) => (v.pg || []).some((p) => Number.isFinite(p.san) && Number.isFinite(p.sanMax) && p.san < p.sanMax) && !v.luogo,
      titolo: 'Eco', testo: 'Eco: quanto resta di te. Vedere certi mostri fa paura e te ne toglie. Sotto metà compare uno Stigma, sotto 20 una follia, e a zero la mente si spezza. Sotto il 30% vedi cose che gli altri non vedono. Alcune mentono: guarda bene l\'occhio che le accompagna.' },
    { id: 'fine_turno', quando: (v) => v.tuoTurno && v.risorse && !v.risorse.azione && !(v.risorse.attacchiRimasti > 0) && v.risorse.movimento === 0,
      titolo: 'Turno finito', testo: 'Hai usato tutto: premi «Fine turno» per passare al prossimo.' }
  ];

  // Il prossimo aiuto da mostrare, o null. visti = {id: true}; visti.tutti = true li spegne tutti.
  function prossimo(v, visti = {}) {
    if (!v || visti.tutti) return null;
    return AIUTI.find((a) => !visti[a.id] && a.quando(v)) || null;
  }

  const SQ_AIUTI5E = { AIUTI, prossimo };
  if (typeof module !== 'undefined') module.exports = SQ_AIUTI5E;
  else root.SQ_AIUTI5E = SQ_AIUTI5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
