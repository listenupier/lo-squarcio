/* Baratro D&D 5e — Cambiare classe al campo: una classe, o due, con i livelli divisi come si vuole.
   Il personaggio resta lui (nome, razza, livello, esperienza, lumite, armi potenziate): cambia il mestiere.
   Regola per chi gioca: se cambi le classi, le caratteristiche si rimettono in ordine per il mestiere nuovo e tutti i punti tornano da spendere.
   Se sposti solo i livelli tra le stesse due, resta tutto com'è. L'azione è «classi» in rules.js, la pagina in albero-v4.js. */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const usa = (file, nome) => (isNode ? require(file) : root[nome]);
  const D5 = usa('./data5e.js', 'SQ_DND5E'), R5 = usa('./rules5e.js', 'SQ_RULES5E'), MG = usa('./magia5e.js', 'SQ_MAGIA5E');
  const PR = usa('./progressione5e.js', 'SQ_PROGRESSIONE5E'), MK = usa('./mercato5e.js', 'SQ_MERCATO5E'), SP = usa('./armi-speciali5e.js', 'SQ_SPECIALI5E');
  const RZ = usa('./razze5e.js', 'SQ_RAZZE5E'), STR = usa('./strade5e.js', 'SQ_STRADE5E'), CZ = usa('./creazione5e.js', 'SQ_CREAZIONE5E');

  const MINIMO = 13, MAX_ARMI = 4;
  const classe = (k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(D5.CLASSI, k);

  // le classi di adesso come piano: {prima, seconda, n}, n = livelli nella seconda
  function pianoDi(p) {
    const [[prima], altra] = R5.classiDi(p);
    return { prima, seconda: altra ? altra[0] : null, n: altra ? altra[1] : 0 };
  }
  // '' se il piano si può fare, altrimenti perché no
  function manca(p, piano) {
    const { prima, seconda, n } = piano || {}, liv = p.livello || 1;
    if (!classe(prima) || (seconda && !classe(seconda))) return 'Classe non valida';
    if (!seconda) return '';
    if (prima === seconda) return 'Scegli due classi diverse';
    if (liv < 2) return 'La seconda classe si prende dal livello 2';
    if (!Number.isInteger(n) || n < 1 || n >= liv) return 'Ogni classe deve avere almeno un livello';
    return '';
  }
  const uguali = (a, b) => a.prima === b.prima && (a.seconda || null) === (b.seconda || null);
  const stesso = (a, b) => uguali(a, b) && (!a.seconda || a.n === b.n);

  /* Le caratteristiche di partenza per una o due classi: quelle della prima, scambiate quanto basta perché anche la seconda funzioni.
     La somma non cambia mai, quindi nessuno ci guadagna. */
  function caratteristiche(prima, seconda) {
    const s = { ...D5.DOTAZIONE[prima].stats };
    if (!seconda) return s;
    const pri = D5.CLASSI[prima].statPri, ser = (k) => { const r = PR.PREREQUISITI_MC[k]; return r.tutte || [r.unaDi.slice().sort((a, b) => s[b] - s[a])[0]]; };
    const servono = [...new Set([...ser(prima), D5.CLASSI[seconda].statPri, ...ser(seconda)])];
    for (const k of servono) {
      if (s[k] >= MINIMO) continue;
      const da = Object.keys(s).filter((x) => x !== 'COS' && !servono.includes(x) && s[x] > s[k]).sort((a, b) => s[b] - s[a])[0];
      if (da) [s[k], s[da]] = [s[da], s[k]];
      while (s[k] < MINIMO) {
        const alta = Object.keys(s).filter((x) => (servono.includes(x) ? s[x] > MINIMO : s[x] > 8) && x !== k).sort((a, b) => (servono.includes(a) - servono.includes(b)) || (a === pri) - (b === pri) || s[b] - s[a])[0];
        s[alta]--; s[k]++;
      }
    }
    return s;
  }

  /* Armi, armatura e scudo che il mestiere nuovo non sa usare non si perdono: restano da parte (p.deposito) e tornano se si cambia di nuovo. */
  function equipaggia(p, nuovaPrima) {
    const d = D5.DOTAZIONE[p.classe], dep = p.deposito || {};
    const armi = [...new Set([...(p.armi || []), ...(dep.armi || []), ...(nuovaPrima ? d.armi : [])])].filter((a) => D5.ARMI[a]);
    const sa = armi.filter((a) => MK.saUsareArma(p, D5.ARMI[a])), prime = nuovaPrima ? d.armi : [];
    const porta = [...sa.filter((a) => prime.includes(a)), ...sa.filter((a) => !prime.includes(a))].slice(0, MAX_ARMI);
    p.armi = porta.length ? porta : [...d.armi];
    const scudo = Boolean(p.scudo || dep.scudo || (nuovaPrima && d.scudo)), puo = MK.saUsareArmatura(p, D5.ARMATURE.scudo);
    p.scudo = scudo && puo;
    const pezzi = [...new Set([p.armatura, dep.armatura, nuovaPrima ? d.armatura : null])].filter((a) => a && D5.ARMATURE[a]);
    const ca = (a) => R5.calcolaCA({ ...p, armatura: a });
    p.armatura = [null, ...pezzi.filter((a) => MK.saUsareArmatura(p, D5.ARMATURE[a]))].sort((a, b) => ca(b) - ca(a))[0];
    const resto = { armi: armi.filter((a) => !p.armi.includes(a)), armatura: pezzi.filter((a) => a !== p.armatura).sort((a, b) => D5.ARMATURE[b].caBase - D5.ARMATURE[a].caBase)[0] || null, scudo: scudo && !puo };
    if (resto.armi.length || resto.armatura || resto.scudo) p.deposito = resto; else delete p.deposito;
    for (const id of SP.portate(p)) if (!SP.saUsare(p, id)) SP.riponi(p, id);
  }

  // le magie che sa ancora lanciare restano; una classe nuova porta le sue di partenza
  function magie(p, nuove) {
    const mie = R5.classiDi(p).map(([k]) => k), max = Math.max(0, ...Object.keys(MG.slotDi(p)).map(Number)), sp = D5.INCANTESIMI;
    const base = [...new Set([...MG.iniziali(p.classe), ...mie.slice(1).flatMap((k) => MG.iniziali(k).filter((i) => sp[i].livello === 0))])];
    const mia = (i) => sp[i] && sp[i].livello <= max && (base.includes(i) || (sp[i].classi || []).some((k) => mie.includes(k)));
    const note = (p.incantesimi || []).filter(mia), dalInizio = note.filter((i) => base.includes(i));
    const imparate = note.filter((i) => !base.includes(i)).slice(0, MG.guadagnateDi(p));
    p.incantesimi = [...(nuove ? base : dalInizio), ...imparate];
    if (nuove) p.magieFatte = imparate.length; else p.magieFatte = Math.min(p.magieFatte || 0, MG.guadagnateDi(p));
    if (!p.magieFatte) delete p.magieFatte;
  }

  /* Applica il piano alla scheda. Torna '' se riuscito, altrimenti perché no. I nodi li sistema chi chiama (rules.js conosce i punti). */
  function cambia(p, piano) {
    const no = manca(p, piano);
    if (no) return no;
    const ora = pianoDi(p), { prima, seconda, n } = piano, liv = p.livello || 1;
    if (stesso(ora, piano)) return 'È già così';
    const nuove = !uguali(ora, piano), nuovaPrima = prima !== ora.prima, quota = Math.max(0, p.hp || 0) / Math.max(1, p.hpMax || 1);
    const vecchia = D5.DOTAZIONE[ora.prima];
    p.classe = prima;
    if (seconda) p.classi = { [prima]: liv - n, [seconda]: n }; else delete p.classi;
    if (p.prossima && (p.prossima === prima || p.prossima !== seconda)) delete p.prossima;
    if (nuove) { p.stats = caratteristiche(prima, seconda); delete p.puntiFatti; delete p.asiFatti; }
    if (nuovaPrima) {
      // le abilità del mestiere vecchio e quelle scelte con lui lasciano il posto alle nuove; quelle del passato restano
      const delMestiere = RZ.competenze(p.razza, ora.prima, vecchia.abilita), suoi = (p.competenze || []).filter((a) => !delMestiere.includes(a));
      p.competenze = [...new Set([...RZ.competenze(p.razza, prima, D5.DOTAZIONE[prima].abilita), ...suoi])];
      p.tsCompetenti = [...D5.CLASSI[prima].ts];
      if (p.veste != null && !CZ.VESTI[prima].includes(p.veste)) p.veste = CZ.VESTI[prima][0]; // l'abito scelto alla creazione resta solo se il mestiere nuovo lo porta
    }
    if (p.strada && !STR.di(p)) delete p.strada;
    equipaggia(p, nuovaPrima);
    magie(p, nuove);
    MG.ripristinaFonti(p, p.fontiMagie);
    p.hpMax = R5.hpMax(p);
    p.hp = Math.max(1, Math.min(p.hpMax, Math.round(p.hpMax * quota)));
    p.ca = R5.calcolaCA(p);
    return '';
  }

  // per le schede che arrivano da un altro telefono: solo oggetti veri
  function pulisciDeposito(d) {
    if (!d || typeof d !== 'object') return null;
    const armi = (Array.isArray(d.armi) ? d.armi : []).filter((a) => typeof a === 'string' && Object.prototype.hasOwnProperty.call(D5.ARMI, a)).slice(0, 8);
    const armatura = typeof d.armatura === 'string' && Object.prototype.hasOwnProperty.call(D5.ARMATURE, d.armatura) ? d.armatura : null, scudo = Boolean(d.scudo);
    return armi.length || armatura || scudo ? { armi, armatura, scudo } : null;
  }

  const SQ_CLASSI5E = { pianoDi, manca, uguali, stesso, caratteristiche, cambia, pulisciDeposito };
  if (isNode) module.exports = SQ_CLASSI5E;
  else root.SQ_CLASSI5E = SQ_CLASSI5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
