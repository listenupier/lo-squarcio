/* Baratro D&D 5e — Reperti: ciò che i capi degli strati e il passato dei personaggi lasciano in mano.
   Ognuno cambia una cosa sola nello scontro. Stanno nello zaino come gli altri oggetti; valgono i primi MAX (azione «indossa» per cambiare).
   Dati qui, ganci chiamati da creatura5e, danno5e, combat5e e sanita5e. */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const D = isNode ? require('../data.js') : root.SQ_DATA;
  const R5 = isNode ? require('./rules5e.js') : root.SQ_RULES5E;
  const G = isNode ? require('./griglia5e.js') : root.SQ_GRIGLIA5E;
  const CO = isNode ? require('./condizioni5e.js') : root.SQ_CONDIZIONI5E;
  const MAX = 3;

  // da: capo che lo lascia. r5: numeri fissi (ca, danno, vel, critico, resistenze) oppure «fa» = effetto nei ganci
  const REPERTI = {
    r_catena: { n: 'Catena di Gruvar', da: 'gruvar', r5: { fa: 'aggancia' }, t: 'Il primo colpo che metti a segno in ogni scontro getta a terra il nemico.' },
    r_sigillo: { n: 'Sigillo di Dovren', da: 'dovren', r5: { fa: 'dazio' }, t: 'Il primo colpo che ricevi in ogni scontro toglie metà Sangue.' },
    r_cesoie: { n: 'Cesoie di Sarvik', da: 'sarvik', r5: { fa: 'pota' }, t: 'Fai 1 dado da 6 di Sangue in più a chi ha già perso metà della Vita.' },
    r_corno: { n: 'Corno di Mirak', da: 'mirak', r5: { fa: 'adunata' }, t: 'Tutta la compagnia ha +4 all\'iniziativa.' },
    r_battaglio: { n: 'Battaglio di Kordath', da: 'kordath', r5: { critico: 1, fa: 'rintocco' }, t: 'Fai un critico con un numero in meno sul dado. Chi lo subisce ha paura: attacca con svantaggio.' },
    r_lampada: { n: 'Lampada di Aurgon', da: 'aurgon', r5: { fa: 'turno_doppio' }, t: 'Una volta a scontro, quando abbatti un nemico nel tuo turno puoi agire ancora.' },
    r_maschera: { n: 'Maschera di Menulor', da: 'menulor', r5: { fa: 'senza_volto' }, t: 'Il primo attacco di ogni nemico contro di te ha svantaggio.' },
    r_elmo: { n: 'Elmo di Emmerac', da: 'emmerac', r5: { ca: 2, vel: -1 }, t: '+2 alla Classe Armatura, ma ti muovi di una casella in meno.' },
    r_anello: { n: 'Anello di Ithrenn', da: 'ithrenn', r5: { fa: 'cento_catene' }, t: 'Chi ti colpisce da vicino subisce danni: 2 + metà del tuo livello.' },
    r_abaco: { n: 'Abaco di Kyrmund', da: 'kyrmund', r5: { fa: 'riconta' }, t: 'Il primo attacco che sbagli in ogni scontro si ritira da solo.' },
    r_corona: { n: 'Corona di Vhaalor', da: 'vhaalor', r5: { fa: 'primo_gettato' }, t: 'Una volta a scontro, il colpo che ti farebbe cadere ti lascia con 1 di Vita.' },
    r_nome: { n: 'Nome asciutto', da: 'tsathoggua', r5: { fa: 'contro_i_grandi' }, t: 'Fai 1 dado da 10 di Sangue in più ai capi e a ciò che sta in fondo.' },
    // dal passato dei personaggi (js/content/personali_v2.js)
    r_indice: { n: 'Indice di Velmar', r5: { fa: 'letto_prima' }, t: 'Il tuo primo attacco in ogni scontro ha vantaggio.' },
    r_fischietto: { n: 'Fischietto di Ghorun', r5: { fa: 'muta' }, t: 'Fai +3 Sangue ai nemici che hanno accanto un tuo compagno.' },
    r_ferri: { n: 'Ferri di Sethis', r5: { fa: 'sutura' }, t: 'All\'inizio del tuo turno, se sei sotto metà Vita, ne recuperi 2 + un terzo del tuo livello.' },
    r_sonno: { n: 'Sonno di Iluen', r5: { fa: 'gia_visto' }, t: 'Negli scontri perdi metà dell\'Eco.' },
    r_branchia: { n: 'Branchia dei Morrel', r5: { resistenze: ['veleno', 'freddo', 'necrotico'] }, t: 'Freddo, veleno e danni necrotici ti fanno metà male.' },
    r_dado: { n: 'Dado di Drakan', r5: { critico: 1 }, fx: { lumite: 1 }, t: 'Fai un critico con un numero in meno sul dado, e trovi il 50% di lumite in più.' }
  };
  /* Sei oggetti con un difetto nascosto (dove si trovano: js/content/dubbi_v2.js). Il difetto vale subito, che lo si sappia o no.
     pg.capiti[id]: 1 = il difetto è noto, 2 = tolto a pagamento. difetto: numeri come r5, più iniziativa, vulnerabilita, sanita (perdite in più). */
  const DUBBI = {
    x_guanto: { n: 'Guanto del boia', r5: { danno: 2 }, difetto: { ca: -1 }, bene: '+2 Sangue a ogni colpo.', male: 'La mano non torna mai in guardia: 1 in meno alla Classe Armatura.' },
    x_fibbia: { n: 'Fibbia di piombo', r5: { ca: 1 }, difetto: { vel: -1 }, bene: '+1 alla Classe Armatura.', male: 'Pesa più di quanto pesa: ti muovi di una casella in meno.' },
    x_campanello: { n: 'Campanello muto', r5: { resistenze: ['psichico', 'tuono'] }, difetto: { iniziativa: -4 }, bene: 'I danni psichici e da tuono ti fanno metà male.', male: 'Copre anche i passi di chi arriva: 4 in meno all\'iniziativa.' },
    x_dente: { n: 'Dente cavo', r5: { resistenze: ['veleno', 'acido'] }, difetto: { vulnerabilita: ['fuoco'] }, bene: 'Veleno e acido ti fanno metà male.', male: 'Quello che c\'è dentro prende fuoco: i danni da fuoco ti fanno il doppio.' },
    x_scarpe: { n: 'Scarpe di chi è scappato', r5: { vel: 1 }, difetto: { vulnerabilita: ['freddo'] }, bene: 'Ti muovi di una casella in più.', male: 'Sono ancora gelate, dentro: i danni da freddo ti fanno il doppio.' },
    x_occhio: { n: 'Occhio di vetro', r5: { critico: 1 }, difetto: { sanita: 1 }, bene: 'Fai un critico con un numero in meno sul dado.', male: 'Guarda anche per conto suo: ogni volta che perdi Eco, ne perdi 1 in più.' }
  };
  if (D && D.OGGETTI) {
    for (const [id, r] of Object.entries(DUBBI)) D.OGGETTI[id] = { n: r.n, tipo: 'reliquia', fx: {}, r5: r.r5, rar: 3, cimelio: 1, t: r.bene };
    for (const [id, r] of Object.entries(REPERTI)) D.OGGETTI[id] = { n: r.n, tipo: 'reliquia', fx: r.fx || {}, r5: r.r5, rar: r.da ? 4 : 3, cimelio: 1, t: r.t };
    // le vecchie reliquie del bottino valgono anche nello scontro tattico
    if (D.OGGETTI.dente) D.OGGETTI.dente.r5 = { danno: 1 };
    if (D.OGGETTI.campanella) { D.OGGETTI.campanella.r5 = { ca: 1 }; }
  }

  const info = (id) => (D && D.OGGETTI && D.OGGETTI[id]) || null;
  const diScontro = (id) => { const o = info(id); return Boolean(o && o.r5); };
  // quelli che valgono davvero: i primi MAX dello zaino, senza doppioni
  const attivi = (p) => [...new Set((p && p.zaino) || [])].filter(diScontro).slice(0, MAX);
  const diCapo = (nemici) => Object.keys(REPERTI).find((id) => REPERTI[id].da && (nemici || []).includes(REPERTI[id].da)) || null;

  const capito = (p, id) => ((p && p.capiti) || {})[id] || 0;
  // quello che il giocatore può sapere dell'oggetto
  const leggi = (p, id) => { const x = DUBBI[id]; return !x ? '' : `${x.bene} ${capito(p, id) === 2 ? 'Il difetto non c\'è più.' : capito(p, id) ? x.male : 'Qualcosa non torna, ma non sai che cosa.'}`; };
  const cdCapire = (strato) => 12 + Math.floor((strato || 0) / 3);
  const costoTogliere = (strato) => 30 + 10 * (strato || 0);

  // un reperto che si porta addosso passa davanti agli altri
  function indossa(p, id) {
    const i = ((p && p.zaino) || []).indexOf(id);
    if (i < 0 || !diScontro(id)) return 'Non ce l\'hai';
    if (attivi(p).includes(id)) return 'Lo porti già';
    p.zaino.splice(i, 1);
    p.zaino.unshift(id);
    return null;
  }

  const difetti = (c, k) => (c.difetti || []).reduce((t, id) => t + (DUBBI[id].difetto[k] || 0), 0);
  const somma = (c, k) => (c.reperti || []).reduce((t, id) => t + (((info(id) || {}).r5 || {})[k] || 0), 0) + difetti(c, k);
  const ha = (c, fa) => (c.reperti || []).some((id) => ((info(id) || {}).r5 || {}).fa === fa);
  // una volta a scontro
  const libero = (c, fa) => ha(c, fa) && !(c.repertiUsati || {})[fa];
  function consuma(c, fa) { c.repertiUsati = { ...(c.repertiUsati || {}), [fa]: 1 }; }

  // scheda del PG → creatura dello scontro
  function applica(c, pg) {
    c.reperti = attivi(pg);
    if (!c.reperti.length) return c;
    c.difetti = c.reperti.filter((id) => DUBBI[id] && capito(pg, id) !== 2);
    for (const id of c.difetti) for (const t of DUBBI[id].difetto.vulnerabilita || []) if (!c.vulnerabilita.includes(t)) c.vulnerabilita.push(t);
    c.ca += somma(c, 'ca');
    c.vel = Math.max(1, c.vel + somma(c, 'vel'));
    for (const id of c.reperti) for (const t of info(id).r5.resistenze || []) if (!c.resistenze.includes(t)) c.resistenze.push(t);
    return c;
  }

  const adunata = (creature) => (creature.some((c) => c.lato === 'pg' && ha(c, 'adunata')) ? 4 : 0);
  const vantaggio = (att) => (libero(att, 'letto_prima') ? 'hai già letto come va' : null);
  const svantaggio = (att, bers) => (ha(bers, 'senza_volto') && !((bers.repertiUsati || {}).visti || []).includes(att.id) ? 'non trova il volto' : null);
  function danniExtra(att, bers, { crit, rng, creature }) {
    const out = { danni: 0, note: [] };
    const piu = (q, nota) => { if (q) { out.danni += q; out.note.push(`${nota} +${q}`); } };
    if (!(att.reperti || []).length) return out;
    piu(somma(att, 'danno'), 'Reliquia');
    if (ha(att, 'pota') && bers.hp <= bers.hpMax / 2) piu(R5.tiraDadi([1, 6, 0], { crit, rng }).tot, 'Cesoie');
    if (ha(att, 'contro_i_grandi') && (bers.ruolo === 'capo' || bers.ruolo === 'boss')) piu(R5.tiraDadi([1, 10, 0], { crit, rng }).tot, 'Nome asciutto');
    if (ha(att, 'muta') && (creature || []).some((o) => o.id !== att.id && o.lato === att.lato && o.stato === 'attivo' && G.distanza(o, bers) <= 1)) piu(3, 'In muta');
    return out;
  }

  // il primo attacco sbagliato si ritira
  function ritira(att, r) {
    if (r.errore || r.colpito || !libero(att, 'riconta')) return false;
    consuma(att, 'riconta');
    return true;
  }
  // dopo ogni tiro, a segno o no
  function dopoTiro(att, bers) {
    if (libero(att, 'letto_prima')) consuma(att, 'letto_prima');
    if (ha(bers, 'senza_volto')) { const u = bers.repertiUsati || {}; bers.repertiUsati = { ...u, visti: [...new Set([...(u.visti || []), att.id])] }; }
  }
  // danni in arrivo a chi porta il Sigillo
  function dazio(s, bers, danni, eventi, H) {
    if (danni <= 1 || !libero(bers, 'dazio')) return danni;
    consuma(bers, 'dazio');
    H.emetti(s, eventi, { tipo: 'tratto', id: bers.id, parola: 'dazio', testo: `Il Sigillo di Dovren si scalda: ${bers.nome} paga solo metà del colpo.` });
    return Math.floor(danni / 2);
  }
  // chi sta per cadere e porta la Corona resta in piedi. d = esito di applicaDanno
  function regge(s, c, d, eventi, H) {
    if (c.lato !== 'pg' || c.hp > 0 || d.stato === 'attivo' || !libero(c, 'primo_gettato')) return false;
    consuma(c, 'primo_gettato');
    c.hp = 1;
    c.stato = 'attivo';
    c.morte = { successi: 0, fallimenti: 0 };
    d.stato = 'attivo';
    H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'non cade', testo: `La Corona di Vhaalor stringe: ${c.nome} resta in piedi con 1 di Vita.` });
    return true;
  }
  // dopo un colpo a segno
  function dopoColpo(s, att, bers, attacco, r, d, eventi, rng, H) {
    if (ha(bers, 'cento_catene') && attacco.tipo === 'mischia' && att.stato === 'attivo' && d.inflitti > 0) {
      const q = 2 + Math.floor((bers.livello || 1) / 2);
      H.infliggi(s, bers, att, q, 'contundente', eventi, rng, `L'Anello di ${bers.nome} si chiude su ${att.nome}: ${q} Sangue`);
    }
    if (bers.stato === 'attivo' && d.inflitti > 0) {
      if (libero(att, 'aggancia') && !CO.ha(bers, 'prono')) {
        consuma(att, 'aggancia');
        CO.aggiungi(bers, 'prono');
        H.emetti(s, eventi, { tipo: 'tratto', id: bers.id, parola: 'a terra', testo: `La catena di Gruvar trascina a terra ${bers.nome}.` });
      }
      if (r.crit && ha(att, 'rintocco')) {
        CO.aggiungi(bers, 'spaventato', { fonte: att.id, scade: { quando: 'fine', di: bers.id } });
        H.emetti(s, eventi, { tipo: 'tratto', id: bers.id, parola: 'ha paura', testo: `Il battaglio rintocca nelle ossa di ${bers.nome}: nel suo turno attacca con svantaggio.` });
      }
    }
  }
  // un nemico abbattuto (colpo o magia)
  function abbattuto(s, att, bers, eventi, H) {
    if (!att || att.lato !== 'pg' || bers.lato === 'pg' || bers.stato !== 'morto' || s.ordine[s.idx] !== att.id || !libero(att, 'turno_doppio')) return;
    if (!Object.values(s.creature).some((c) => c.lato !== 'pg' && c.stato === 'attivo')) return;
    consuma(att, 'turno_doppio');
    s.turno.ancora = true; // l'azione torna quando quella in corso è spesa (combat5e.js, azione)
    H.emetti(s, eventi, { tipo: 'tratto', id: att.id, parola: 'ancora', testo: `La lampada di Aurgon non si spegne: ${att.nome} può agire ancora.` });
  }
  function inizioTurno(s, c, eventi, H) {
    if (!ha(c, 'sutura') || c.stato !== 'attivo' || c.hp > c.hpMax / 2) return;
    const q = 2 + Math.floor((c.livello || 1) / 3);
    c.hp = Math.min(c.hpMax, c.hp + q);
    H.emetti(s, eventi, { tipo: 'cura', id: c.id, cura: q, testo: `I ferri di Sethis ricuciono ${c.nome}: +${q} di Vita.` });
  }
  const sanita = (c, n) => { const q = n > 0 ? n + difetti(c, 'sanita') : n; return ha(c, 'gia_visto') ? Math.floor(q / 2) : q; };
  const iniziativa = (c) => difetti(c, 'iniziativa');

  const SQ_REPERTI5E = { REPERTI, DUBBI, MAX, capito, leggi, cdCapire, costoTogliere, iniziativa, attivi, diScontro, diCapo, indossa, applica, somma, adunata, vantaggio, svantaggio, danniExtra, ritira, dopoTiro, dazio, regge, dopoColpo, abbattuto, inizioTurno, sanita };
  if (isNode) module.exports = SQ_REPERTI5E;
  else root.SQ_REPERTI5E = SQ_REPERTI5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
