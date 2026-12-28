/* Il Baratro v2 — rompicapo delle stanze: i testi (regole: js/dnd5e/enigmi5e.js, schermo: js/enigmi.js).
   nome e testo sono quelli generici: un luogo può darne di suoi. regola dice che cosa si vuole ottenere, tocco come si fa, finito che cosa si vede alla fine. */
(function (root) {
  'use strict';
  const TIPI = {
    tubi: { nome: 'I canali', testo: 'Qualcuno ha girato le pietre perché l\'acqua non arrivasse più in fondo.', regola: 'Porta l\'acqua dalla bocca alla vasca.', tocco: 'Tocca una pietra per girarla. Girare ancora la stessa non costa altre mosse. Quelle arrugginite sono ferme.', finito: 'L\'acqua trova la strada e corre fino in fondo.' },
    catenaccio: { nome: 'Il catenaccio', testo: 'I ferri si tengono fermi a vicenda. Quello d\'ottone è l\'unico che conta.', regola: 'Fai uscire il ferro d\'ottone a destra.', tocco: 'Trascina i ferri: ognuno scorre solo nel suo verso.', finito: 'Il ferro d\'ottone scatta fuori, e dietro si muove qualcosa di pesante.' },
    anelli: { nome: 'I tre anelli', testo: 'Il disegno era uno solo, prima che la pietra girasse.', regola: 'Rimetti insieme il disegno d\'ottone. Il ramo più grosso punta alla tacca più grande.', tocco: 'Trascina un anello per girarlo di una tacca. Qualcuno se ne porta dietro un altro.', finito: 'I rami tornano interi. Per un istante l\'occhio guarda te.' },
    mosaico: { nome: 'L\'affresco', testo: 'Lo hanno staccato pezzo per pezzo e rimesso al buio.', regola: 'Ricomponi l\'affresco.', tocco: 'Trascina una tessera su un\'altra per scambiarle, o toccale tutte e due.', finito: 'L\'ultima tessera entra. Adesso si capisce che cosa volevano nascondere.' },
    combinazione: { nome: 'La serratura a rulli', testo: 'Quattro carcerieri, uno dopo l\'altro, e nessuno ha mai lasciato scritta la combinazione.', regola: 'Trova i segni giusti, nell\'ordine giusto.', tocco: 'Gira i rulli, poi prova. Girarli non costa, provare sì.', finito: 'I rulli si fermano insieme, con un rumore solo.' },
    lampade: { nome: 'Le candele sorelle', testo: 'Sono state fatte con lo stesso grasso. Quello che capita a una lo sentono le vicine.', regola: 'Accendi tutte le candele.', tocco: 'Toccare una candela cambia lei e quelle accanto: chi è accesa si spegne, chi è spenta si accende.', finito: 'Bruciano tutte. Nessuna trema più.' },
    bilancia: { nome: 'La bilancia', testo: 'Nel fagotto c\'è qualcosa che nessuno ha voluto scrivere sul registro.', regola: 'Pareggia il peso del fagotto: l\'ago deve stare sulla tacca di mezzo.', tocco: 'Tocca un peso per metterlo sul piatto o toglierlo. Le tacche dicono quanto pesa.', finito: 'L\'ago si ferma nel mezzo. Il fagotto, adesso, sembra più leggero.' },
    ingranaggi: { nome: 'La macchina ferma', testo: 'Le ruote le hanno tolte, non rotte. Pensavano di tornare.', regola: 'Collega la manovella alla ruota con l\'occhio.', tocco: 'Trascina le ruote sui perni: i denti devono toccarsi. Ne avanza sempre qualcuna.', finito: 'La macchina riparte come se non si fosse mai fermata.' },
    scrigno: { nome: 'Lo scrigno', testo: 'Sei facce, sei bottoni. Chi l\'ha chiuso ha lasciato detto l\'ordine, ma a modo suo.', regola: 'Premi i sei bottoni nell\'ordine giusto. Se sbagli, risalgono tutti.', tocco: 'Trascina per girarlo, tocca un bottone per premerlo.', legenda: ['freccia e segno: quello viene subito dopo', 'segno e freccia: quello viene subito prima', 'aste: il suo posto nella fila'], finito: 'Tutti i bottoni restano giù. Il coperchio prende fiato.' },
    ampolle: { nome: 'Le tre ampolle', testo: 'Una dose sola fa bene. Le altre le hanno provate su qualcuno.', regola: 'Lascia in un\'ampolla l\'acqua esatta fino alla tacca d\'oro.', tocco: 'Trascina un\'ampolla su un\'altra per versare. Si ferma quando una è vuota o l\'altra è piena.', finito: 'La misura è giusta. L\'acqua smette di muoversi.' }
  };
  /* perché una mossa non si può fare */
  const NO = { arrugginito: 'Questa è arrugginita: non gira.', bloccato: 'Di lì non passa.', non_entra: 'Qui urta un\'altra ruota.', gia_provata: 'Questa l\'hai già provata.', gia_premuto: 'È già premuto.', piena: 'Quella è già piena.', vuota: 'Questa è vuota.' };
  /* dipinti già in gioco, fatti a pezzi dal mosaico */
  const QUADRI = ['scena_c02_uscita', 'scena_c01_risalita', 'scena_c02_diario', 'pg_campanati_corpo', 'scena_c01_lampade', 'scena_c02_ferri', 'cap_04', 'scena_c02_cella'].map((n) => `art/${n}.webp`);
  const SQ_ENIGMI_V2 = { TIPI, NO, QUADRI };
  if (typeof module !== 'undefined') module.exports = SQ_ENIGMI_V2;
  else root.SQ_ENIGMI_V2 = SQ_ENIGMI_V2;
})(typeof globalThis !== 'undefined' ? globalThis : this);
