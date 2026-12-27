/* Creazione del personaggio 5e: che cosa si può scegliere e come si controlla.
   Regola: più scelte, stessa forza. Si parte sempre da D5.DOTAZIONE della classe: stesso numero di magie e competenze,
   stessi sei punteggi (si scambiano, non crescono), armi equivalenti. Una scelta non valida torna al consigliato. */
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const D5 = isNode ? require('./data5e.js') : root.SQ_DND5E;
  const MG = () => (isNode ? require('./magia5e.js') : root.SQ_MAGIA5E);
  const STAT = ['FOR', 'DES', 'COS', 'INT', 'SAG', 'CAR'];

  /* abiti per classe: 0 corazza, 1 cuoio, 2 tunica (come VESTE in js/scena4.js). Il primo è quello di sempre; è solo aspetto */
  const VESTI = { guerriero: [0, 1], barbaro: [0, 1], paladino: [0], chierico: [0, 2], ladro: [1], ranger: [1, 0], monaco: [1, 2], bardo: [1, 2], mago: [2], stregone: [2], warlock: [2], druido: [2, 1], ecomante: [2] };
  const NOMI_VESTI = ['Corazza', 'Cuoio', 'Tunica'];

  /* con lo scudo si para di più, a due mani si colpisce più forte */
  const SCUDO = 'Con lo scudo: ti colpiscono meno.', DUE = 'A due mani: niente scudo, ma colpi più pesanti.';
  const FORZA = [['ascia_battaglia', true], ['spada_lunga', true], ['martello_guerra', true], ['spadone', false], ['ascia_bipenne', false]];
  const ALTRE_ARMI = { guerriero: FORZA, barbaro: FORZA, paladino: FORZA, chierico: [['mazza', true], ['lancia', true]] };

  const nomeArmi = (armi, scudo) => armi.map((a) => D5.ARMI[a].nome).concat(scudo ? ['scudo'] : []).join(' e ');
  function armiDi(classe) {
    const d = D5.DOTAZIONE[classe], prima = { armi: d.armi, scudo: d.scudo };
    const altre = (ALTRE_ARMI[classe] || []).map(([a, scudo]) => ({ armi: [a], scudo })).filter((o) => o.armi[0] !== d.armi[0] || o.scudo !== d.scudo);
    return [prima, ...altre].map((o) => ({ ...o, nome: nomeArmi(o.armi, o.scudo), nota: o.scudo ? SCUDO : D5.ARMI[o.armi[0]].proprieta.includes('due_mani') ? DUE : 'Le armi con cui parte la classe.' }));
  }

  function opzioni(classe) {
    const c = D5.CLASSI[classe], d = D5.DOTAZIONE[classe], liv = (i) => D5.INCANTESIMI[i].livello;
    const magie = [0, 1].map((livello) => ({
      livello, quante: d.incantesimi.filter((i) => liv(i) === livello).length,
      lista: Object.values(D5.INCANTESIMI).filter((sp) => sp.livello === livello && sp.classi.includes(classe) && MG().utile(sp)).map((sp) => sp.id)
    })).filter((g) => g.quante);
    return { armi: armiDi(classe), competenze: { quante: d.abilita.length, lista: c.abilitaScelta }, magie, vesti: VESTI[classe] || [] };
  }

  const scambia = (stats, a, b) => ({ ...stats, [a]: stats[b], [b]: stats[a] });
  const stessi = (a, b) => STAT.map((k) => Number(a[k])).sort().join() === STAT.map((k) => b[k]).sort().join();

  /* accende o spegne una voce; a posti pieni esce la più vecchia */
  function alterna(scelte, id, quante) {
    if (scelte.includes(id)) return scelte.filter((x) => x !== id);
    return scelte.concat(id).slice(-quante);
  }

  /* le scelte valide, completate con le consigliate se ne manca qualcuna */
  function completa(scelte, lista, quante, consigliate) {
    if (!Array.isArray(scelte)) return consigliate;
    const buone = [...new Set(scelte)].filter((x) => lista.includes(x)).slice(0, quante);
    return buone.concat(consigliate.filter((x) => !buone.includes(x))).slice(0, quante);
  }

  function dotazione(classe, scelte = {}) {
    const d = D5.DOTAZIONE[classe], o = opzioni(classe), arma = o.armi[scelte.armi] || o.armi[0];
    const incantesimi = o.magie.flatMap((g) => completa(scelte.incantesimi, g.lista, g.quante, d.incantesimi.filter((i) => D5.INCANTESIMI[i].livello === g.livello)));
    const uguali = incantesimi.length === d.incantesimi.length && incantesimi.every((i) => d.incantesimi.includes(i));
    const abilita = completa(scelte.competenze, o.competenze.lista, o.competenze.quante, d.abilita);
    return {
      ...d,
      stats: scelte.stats && stessi(scelte.stats, d.stats) ? Object.fromEntries(STAT.map((k) => [k, Number(scelte.stats[k])])) : { ...d.stats },
      armi: [...arma.armi], scudo: arma.scudo,
      abilita: abilita.every((a) => d.abilita.includes(a)) ? [...d.abilita] : abilita,
      incantesimi: uguali ? [...d.incantesimi] : incantesimi
    };
  }

  /* nomi da suggerire: uomo, donna */
  const NOMI = {
    umano: [['Aldric', 'Bertran', 'Corin', 'Edran', 'Garen', 'Osric', 'Tobren', 'Wulf'], ['Alys', 'Brenna', 'Edda', 'Ilse', 'Mirren', 'Rowena', 'Sela', 'Ysane']],
    nano: [['Brokk', 'Dorn', 'Farin', 'Hargrim', 'Kelden', 'Orik', 'Skarn', 'Thrain'], ['Bryn', 'Dagna', 'Gerda', 'Hild', 'Kara', 'Sigrun', 'Thora', 'Vigdis']],
    elfo: [['Aelir', 'Caladh', 'Erevan', 'Faelon', 'Ilphas', 'Naerion', 'Saelen', 'Thalor'], ['Aeris', 'Celanil', 'Elowen', 'Ithil', 'Naelis', 'Sariel', 'Thessa', 'Yllia']],
    halfling: [['Bram', 'Corrie', 'Dodo', 'Finnic', 'Milo', 'Perrin', 'Tam', 'Wilcom'], ['Bell', 'Cora', 'Daisy', 'Lilla', 'Nella', 'Posy', 'Rosie', 'Tilla']],
    tiefling: [['Azrel', 'Cassian', 'Damakos', 'Malrik', 'Nero', 'Sorren', 'Vael', 'Zeth'], ['Amara', 'Belith', 'Kallista', 'Lilit', 'Nyssa', 'Orianne', 'Ravel', 'Zaria']],
    orco: [['Dench', 'Grom', 'Karg', 'Morgash', 'Ront', 'Shurn', 'Thokk', 'Urzog'], ['Baggra', 'Emen', 'Ghorza', 'Kansif', 'Myev', 'Sutha', 'Vola', 'Yevra']],
    gnomo: [['Alvin', 'Boddy', 'Dimble', 'Fonkin', 'Gimble', 'Namfo', 'Rundar', 'Zook'], ['Bimpna', 'Caramy', 'Duvamil', 'Ellywick', 'Lorilla', 'Nissa', 'Roywyn', 'Wayla']],
    dragonide: [['Arjhan', 'Balasar', 'Donaar', 'Ghesh', 'Kriv', 'Medrash', 'Rhogar', 'Tarhun'], ['Akra', 'Biri', 'Farideh', 'Harann', 'Kava', 'Mishann', 'Sora', 'Thava']],
    mezzelfo: [['Adran', 'Corvan', 'Devin', 'Halric', 'Joren', 'Loran', 'Quill', 'Taren'], ['Arwin', 'Dara', 'Eliane', 'Kyra', 'Lia', 'Maelin', 'Sylva', 'Tessaly']]
  };
  const nomi = (razza, genere) => (NOMI[razza] || NOMI.umano)[genere === 'f' ? 1 : 0];

  function aCaso(rng = Math.random) {
    const uno = (l) => l[Math.floor(rng() * l.length)];
    const razza = uno(Object.keys(D5.RAZZE)), classe = uno(Object.keys(D5.CLASSI)), genere = uno(['m', 'f']);
    return { razza, classe, genere, veste: uno(VESTI[classe]), background: uno(D5.BACKGROUND).id, semePaura: uno(D5.SEMI_PAURA).id, nome: uno(nomi(razza, genere)) };
  }

  const SQ_CREAZIONE5E = { opzioni, dotazione, scambia, alterna, aCaso, nomi, VESTI, NOMI_VESTI, STAT };
  if (isNode) module.exports = SQ_CREAZIONE5E;
  else root.SQ_CREAZIONE5E = SQ_CREAZIONE5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
