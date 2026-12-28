/* Baratro D&D 5e — Razze: ciò che ognuna cambia davvero nello scontro e nelle prove della storia.
   Dati qui, ganci chiamati da rules5e, creatura5e, condizioni5e, danno5e, combat5e, privilegi5e e stanza5e.
   I testi per chi gioca stanno in data5e.js (RAZZE, tratti): se cambia un effetto qui, cambia anche la frase là. */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const D5 = isNode ? require('./data5e.js') : root.SQ_DND5E;
  const pb = (l) => 2 + Math.floor(((l || 1) - 1) / 4);
  const MENTALI = ['INT', 'SAG', 'CAR'];

  const RESISTE = { nano: 'veleno', tiefling: 'fuoco', dragonide: 'freddo', aasimar: 'necrotico', ferrato: 'veleno' };
  const PICCOLE = ['halfling', 'gnomo', 'goblin', 'coboldo'];
  // contro quali condizioni si tirano due dadi
  const CONTRO = { nano: 'avvelenato', halfling: 'spaventato', duergar: 'spaventato' };

  // Poteri di razza: stessa forma di quelli di classe (privilegi5e.js, POTERI). costo 'attacco' = prende il posto di un attacco
  const POTERI = {
    dragonide: [{ id: 'soffio', nome: 'Soffio di brina', lv: 1, costo: 'attacco', usi: () => 2, bersaglio: 'nemico_lontano', raggio: 3, breve: 'gela i nemici davanti a te',
      desc: 'Al posto di un attacco: un cono di 3 caselle. I nemici dentro subiscono 1 dado da 10 di freddo (2 dal livello 5, 3 dall\'11, 4 dal 17), metà se resistono con la Destrezza.' }],
    orco: [{ id: 'scatto_furioso', nome: 'Scatto furioso', lv: 1, costo: 'bonus', usi: pb, breve: 'passi in più e un po\' di Vita',
      desc: 'Azione bonus: Scatto, e guadagni qualche punto di Vita temporanea.' }],
    mezzelfo: [{ id: 'intesa', nome: 'Intesa', lv: 1, costo: 'bonus', usi: () => 2, bersaglio: 'nemico_lontano', breve: 'il prossimo attacco ha vantaggio',
      desc: 'Azione bonus: indichi un punto debole. Il prossimo attacco contro quel nemico, tuo o di un compagno, ha vantaggio.' }],
    goliath: [{ id: 'spallata', nome: 'Spallata', lv: 1, costo: 'bonus', usi: () => 2, bersaglio: 'nemico', breve: 'lo ricacci e cade a terra',
      desc: 'Azione bonus: un nemico accanto resiste con la Forza, o finisce una casella più in là e a terra. Chi ha un muro dietro cade e basta.' }],
    aasimar: [{ id: 'tocco_chiaro', nome: 'Tocco chiaro', lv: 1, costo: 'bonus', usi: () => 1, bersaglio: 'alleato', raggio: 1, breve: 'ridà Vita a chi è accanto',
      desc: 'Azione bonus: tu o un compagno accanto recuperate 2 dadi da 4 di Vita (uno in più ai livelli 5, 9, 13 e 17). Rialza anche chi è caduto.' }],
    duergar: [{ id: 'farsi_grande', nome: 'Farsi grande', lv: 1, costo: 'bonus', usi: () => 1, breve: '1 dado da 4 in più a ogni colpo',
      desc: 'Azione bonus: cresci di una testa fino alla fine dello scontro. Ogni tuo colpo con le armi fa 1 dado da 4 di danni in più.' }],
    goblin: [{ id: 'sgusciare', nome: 'Sgusciare', lv: 1, costo: 'bonus', breve: 'te ne vai senza farti colpire',
      desc: 'Azione bonus: per questo turno nessuno può colpirti mentre ti allontani. Si può fare a ogni turno.' }],
    hobgoblin: [{ id: 'ordine_secco', nome: 'Ordine secco', lv: 1, costo: 'bonus', usi: () => 2, bersaglio: 'nemico_lontano', breve: 'un compagno lo colpisce subito',
      desc: 'Azione bonus: indichi un nemico. Il compagno che lo ha a portata della sua arma da mischia lo colpisce subito, e per questo giro non può reagire.' }],
    changeling: [{ id: 'faccia_rubata', nome: 'Faccia rubata', lv: 1, costo: 'bonus', usi: () => 1, breve: 'per un giro ti credono dei loro',
      desc: 'Azione bonus: prendi la faccia di un nemico. Fino al tuo prossimo turno non ti attaccano e il tuo primo attacco ha vantaggio, poi ti riconoscono.' }],
    ferrato: [{ id: 'serrarsi', nome: 'Serrarsi', lv: 1, costo: 'bonus', usi: () => 1, breve: 'metà danno, ma non ti muovi',
      desc: 'Azione bonus: chiudi le giunture. Fino al tuo prossimo turno le armi ti fanno metà danno, ma non puoi muoverti.' }],
    bugbear: [{ id: 'tirare_a_se', nome: 'Tirare a sé', lv: 1, costo: 'bonus', usi: () => 2, bersaglio: 'nemico_lontano', raggio: 3, breve: 'trascini un nemico davanti a te',
      desc: 'Azione bonus: un nemico entro 3 caselle resiste con la Forza, o te lo trascini accanto. Serve a toglierlo di dosso a un compagno.' }],
    lucertola: [{ id: 'morso', nome: 'Morso', lv: 1, costo: 'bonus', usi: () => 2, bersaglio: 'nemico', breve: 'mordi e riprendi fiato',
      desc: 'Azione bonus: un morso da 1 dado da 6 più la Forza o la Destrezza. Se va a segno guadagni Vita temporanea.' }],
    coboldo: [{ id: 'urlo_del_branco', nome: 'Urlo del branco', lv: 1, costo: 'bonus', usi: () => 1, breve: 'tutti colpiscono meglio i vicini',
      desc: 'Azione bonus: un urlo acuto. Fino al tuo prossimo turno, tu e i compagni avete vantaggio contro i nemici che adesso sono entro 2 caselle da te.' }],
    kenku: [{ id: 'voce_rubata', nome: 'Voce rubata', lv: 1, costo: 'bonus', usi: () => 2, bersaglio: 'nemico_lontano', raggio: 8, breve: 'lo distrai con una voce amica',
      desc: 'Azione bonus: chiami un nemico entro 8 caselle con la voce di uno dei suoi. Se non resiste con la Saggezza, fino al tuo prossimo turno attacca con svantaggio.' }],
    tabaxi: [{ id: 'agguato', nome: 'Agguato', lv: 1, costo: 'bonus', usi: () => 2, bersaglio: 'nemico_lontano', raggio: 4, breve: 'gli salti accanto',
      desc: 'Azione bonus: salti accanto a un nemico entro 4 caselle, sopra quello che c\'è in mezzo. Nessuno ti colpisce mentre salti, e il tuo prossimo attacco ha vantaggio.' }]
  };
  const poteri = (razza) => POTERI[razza] || [];

  // Competenze in più alla creazione: l'elfo ha Percezione, umano e mezzelfo ne prendono altre tra quelle della classe
  function competenze(razza, classe, gia) {
    const out = [...(gia || [])];
    const c = D5.CLASSI[classe] || {};
    const altre = [...(c.abilitaScelta || []), 'percezione', 'persuasione', 'intuizione'].filter((a) => D5.ABILITA[a]);
    if (razza === 'elfo' && !out.includes('percezione')) out.push('percezione');
    if (razza === 'changeling') for (const a of ['inganno', 'persuasione']) if (!out.includes(a)) out.push(a);
    if (razza === 'kenku') for (const a of ['furtivita', 'inganno']) if (!out.includes(a)) out.push(a);
    if (razza === 'tabaxi' && !out.includes('acrobazia')) out.push('acrobazia');
    let n = { umano: 1, mezzelfo: 2 }[razza] || 0;
    for (const a of altre) if (n > 0 && !out.includes(a)) { out.push(a); n -= 1; }
    return out;
  }

  // scheda del PG → creatura dello scontro
  function applica(c, pg) {
    c.razza = pg.razza || null;
    if (!c.razza) return c;
    if (PICCOLE.includes(c.razza)) c.taglia = 'piccola';
    if (c.razza === 'elfo') { c.vel = Math.max(c.vel, 7); c.passoLieve = true; }
    if (c.razza === 'goliath') c.vel = Math.max(c.vel, 7);
    if (c.razza === 'halfling') c.agile = true;
    if (RESISTE[c.razza] && !c.resistenze.includes(RESISTE[c.razza])) c.resistenze.push(RESISTE[c.razza]);
    if (c.razza === 'tiefling' && !c.incantesimi.includes('dardo_fuoco')) c.incantesimi.push('dardo_fuoco');
    if (c.razza === 'orco') c.tenaciaUsata = Boolean(pg.tenaciaUsata);
    return c;
  }

  // Bugbear: arriva a 2 caselle con ogni arma da mischia. Da richiamare quando gli attacchi cambiano
  function braccia(c) { if (c.razza === 'bugbear') for (const a of c.attacchi || []) if (a.tipo === 'mischia') a.portata = Math.max(2, a.portata || 1); return c; }
  const iniziativa = (c) => (c.razza === 'umano' ? pb(c.livello) : 0);
  // Hobgoblin: la fila tiene. creature = tutte quelle dello scontro
  const difesa = (c, creature) => (c.razza === 'hobgoblin' && (creature || []).some((o) => o.id !== c.id && o.lato === c.lato && o.stato === 'attivo' && Math.max(Math.abs(o.x - c.x), Math.abs(o.y - c.y)) <= 1) ? 1 : 0);
  // Coboldo: in branco si colpisce meglio. creature = tutte quelle dello scontro
  const colpire = (att, bers, creature) => (att.razza === 'coboldo' && (creature || []).some((o) => o.id !== att.id && o.lato === att.lato && o.stato === 'attivo' && Math.max(Math.abs(o.x - bers.x), Math.abs(o.y - bers.y)) <= 1) ? 1 : 0);
  // Hobgoblin: chi può colpire al suo ordine. Fra quelli a portata va chi ha più probabilità di far male
  const agliOrdini = (s, c, t) => Object.values(s.creature).filter((o) => o.id !== c.id && o.lato === c.lato && o.stato === 'attivo' && o.reazione !== false)
    .map((o) => ({ o, a: (o.attacchi || []).find((a) => a.tipo === 'mischia' && Math.max(Math.abs(o.x - t.x), Math.abs(o.y - t.y)) <= (a.portata || 1)) }))
    .filter((q) => q.a).sort((p, q) => q.a.bonus - p.a.bonus || (p.o.id < q.o.id ? -1 : 1))[0] || null;
  const fortunato = (c) => Boolean(c) && c.razza === 'halfling';
  // due dadi su questo tiro per resistere? contro = condizione da cui ci si difende
  const vantaggioTs = (c, stat, contro) => (c.razza === 'gnomo' && MENTALI.includes(stat)) || Boolean(contro && CONTRO[c.razza] === contro);

  // Umano: una volta a scontro il primo tiro fallito si ritira. Vero = si può ritirare (e la spende)
  function ispirazione(c) {
    if (c.razza !== 'umano' || c.ispirazioneUsata) return false;
    c.ispirazioneUsata = true;
    return true;
  }
  // Orco: resta in piedi con 1 di Vita, una volta per riposo lungo. d = esito di applicaDanno
  function regge(s, c, d, eventi, H) {
    if (c.razza !== 'orco' || c.lato !== 'pg' || c.tenaciaUsata || c.hp > 0 || d.stato === 'attivo' || d.giaATerra || d.mortoSulColpo) return false;
    c.tenaciaUsata = true;
    c.hp = 1;
    c.stato = 'attivo';
    c.morte = { successi: 0, fallimenti: 0 };
    d.stato = 'attivo';
    H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'non cade', testo: `${c.nome} dovrebbe cadere e non cade: resta in piedi con 1 di Vita.` });
    return true;
  }
  const dadiSoffio = (l) => (l >= 17 ? 4 : l >= 11 ? 3 : l >= 5 ? 2 : 1);

  const SQ_RAZZE5E = { POTERI, poteri, competenze, applica, braccia, iniziativa, difesa, colpire, agliOrdini, fortunato, vantaggioTs, ispirazione, regge, dadiSoffio, pb };
  if (isNode) module.exports = SQ_RAZZE5E;
  else root.SQ_RAZZE5E = SQ_RAZZE5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
