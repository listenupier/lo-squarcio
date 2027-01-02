/* Baratro D&D 5e — mercato di Aldrenn e del campo per i PG 5e: armi, armature e scudo in lumite.
   Solo ciò che la classe sa usare; prezzi nostri (in lumite), non quelli dei manuali. */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const D5 = () => (isNode ? require('./data5e.js') : root.SQ_DND5E);

  const MAX_ARMI = 4;
  const PREZZO_ARMA = { semplici: 15, da_guerra: 35 };
  const PREZZO_ARMATURA = {
    farsetto_argano: 24, maglia_fonditore: 78, guscio_pozzo: 205, giubba_scolo: 25, brigantina: 95, armatura_cuoio: 20, cuoio_borchiato: 45, giaco_maglia: 50, corazza_scaglie: 70, corazza_piastre: 80,
    mezza_piastra: 150, cotta_maglia: 90, corazza_strisce: 200, armatura_piastre: 320, scudo: 25
  };
  /* le armi che cambiano forma (armi-speciali5e.js, PRONTE): pezzi unici, il mercante ne ha solo se nessuno del tavolo l'ha già trovata */
  const PREZZO_SPECIALE = 160;
  const SP = () => (isNode ? require('./armi-speciali5e.js') : root.SQ_SPECIALI5E);
  const PESO_TIPO = { nessuna: 0, leggera: 1, media: 2, pesante: 3 };
  /* al mercante del campo tutto costa di più: la merce è scesa con lui */
  const RICARICO_CAMPO = 1.5;

  const costoArma = (a) => a.prezzo || PREZZO_ARMA[a.cat] || 30;
  const prezzo = (base, campo) => Math.round(base * (campo ? RICARICO_CAMPO : 1));

  const R5 = () => (isNode ? require('./rules5e.js') : root.SQ_RULES5E);
  function classeDi(p) { return p ? R5().mestiere(p) : null; }

  function saUsareArma(p, arma) {
    const c = classeDi(p);
    return Boolean(c && arma && (c.armi.includes(arma.cat) || c.armi.includes(arma.id)));
  }

  function saUsareArmatura(p, arm) {
    const c = classeDi(p);
    if (!c || !arm) return false;
    if (arm.tipo === 'scudo') return Boolean(c.scudo);
    return (PESO_TIPO[arm.tipo] || 0) <= (PESO_TIPO[c.armaturaMax] || 0);
  }

  function descArmatura(a) {
    if (a.tipo === 'scudo') return '+2 alla Classe Armatura';
    const des = a.maxDes === 0 ? '' : a.maxDes ? ' + Destrezza (max ' + a.maxDes + ')' : ' + Destrezza';
    return `Classe Armatura ${a.caBase}${des}`;
  }

  /* voci in vendita per questo PG: {k, tipo, id, nome, desc, prezzo, motivo}; motivo spiega perché non si può comprare */
  function catalogo(p, opz = {}) {
    const D = D5(), campo = Boolean(opz.campo), voci = [], armi = p.armi || [];
    for (const a of Object.values(D.ARMI)) {
      if (!saUsareArma(p, a)) continue;
      const giaTua = armi.includes(a.id);
      voci.push({
        k: 'arma:' + a.id, tipo: 'arma', id: a.id, nome: a.nome,
        desc: `${a.danno[0]}d${a.danno[1]} ${a.dannoTipo}${a.tipo === 'distanza' ? ' · a distanza' : ''}`,
        prezzo: prezzo(costoArma(a), campo),
        motivo: giaTua ? "Ce l'hai già" : armi.length >= MAX_ARMI ? `Porti già ${MAX_ARMI} armi` : ''
      });
    }
    for (const a of Object.values(D.ARMATURE)) {
      if (!saUsareArmatura(p, a)) continue;
      const scudo = a.tipo === 'scudo', indossata = scudo ? Boolean(p.scudo) : p.armatura === a.id;
      voci.push({
        k: (scudo ? 'scudo:' : 'armatura:') + a.id, tipo: scudo ? 'scudo' : 'armatura', id: a.id, nome: a.nome,
        desc: descArmatura(a), prezzo: prezzo(PREZZO_ARMATURA[a.id] || 60, campo),
        motivo: indossata ? 'La indossi già' : ''
      });
    }
    for (const id of opz.speciali || []) {
      const s = SP().def(id);
      if (!s || !SP().saUsare(p, id)) continue;
      voci.push({ k: 'speciale:' + id, tipo: 'speciale', id, nome: s.n, desc: s.t, prezzo: prezzo(PREZZO_SPECIALE, campo), motivo: SP().possiede(p, id) ? "Ce l'hai già" : '' });
    }
    return voci;
  }

  /* la merce che questa classe non sa usare: si vede, ma non si compra */
  function altrui(p, opz = {}) {
    const D = D5(), campo = Boolean(opz.campo);
    return Object.values(D.ARMI).filter((a) => !saUsareArma(p, a)).map((a) => ({ k: 'arma:' + a.id, tipo: 'arma', id: a.id, nome: a.nome, prezzo: prezzo(costoArma(a), campo) }))
      .concat(Object.values(D.ARMATURE).filter((a) => !saUsareArmatura(p, a)).map((a) => {
        const t = a.tipo === 'scudo' ? 'scudo' : 'armatura';
        return { k: t + ':' + a.id, tipo: t, id: a.id, nome: a.nome, prezzo: prezzo(PREZZO_ARMATURA[a.id] || 60, campo) };
      }));
  }

  /* quanto dà il mercante per un'arma usata: metà del prezzo di città, ovunque */
  function valore(k) {
    const a = D5().ARMI[String(k).replace(/^arma:/, '')];
    return a ? Math.floor(costoArma(a) / 2) : 0;
  }

  /* l'arma in mano è la prima dell'elenco: è quella che si usa per prima nello scontro */
  function tieni(p, id) {
    if (!(p.armi || []).includes(id)) return "Non ce l'hai";
    p.armi = [id, ...p.armi.filter((x) => x !== id)];
    return null;
  }
  /* un'arma nuova va subito in mano se fa più danni di quella che si tiene, e dello stesso genere (da vicino o da lontano) */
  function vaInMano(p, id) {
    const D = D5(), CR = isNode ? require('./creatura5e.js') : root.SQ_CREATURA5E, ora = p.armi[0];
    if (!p.stats || !D.ARMI[ora] || D.ARMI[ora].tipo !== D.ARMI[id].tipo) return false;
    const media = (x) => { const [n, f, b] = CR.attaccoDaArma(p, x).danno; return n * (f + 1) / 2 + b; };
    return media(id) > media(ora);
  }

  /* vende un'arma (così si libera uno dei 4 posti). Torna null se riuscito, altrimenti il motivo. */
  function vendi(p, k) {
    if (!/^arma:/.test(String(k))) return 'Non si può vendere';
    const id = k.slice(5), armi = p.armi || [];
    if (!armi.includes(id)) return "Non ce l'hai";
    if (armi.length < 2) return "È la tua ultima arma: non si vende";
    p.armi = armi.filter((x) => x !== id);
    if (p.potenz && id in p.potenz) { p.potenz = { ...p.potenz }; delete p.potenz[id]; } // il potenziamento resta sull'arma venduta
    if (p.tempre && id in p.tempre) { p.tempre = { ...p.tempre }; delete p.tempre[id]; }
    p.lumite = (p.lumite || 0) + valore(k);
    return null;
  }

  /* compra una voce: aggiorna p (lumite, armi, armatura, scudo). Torna null se riuscito, altrimenti il motivo. */
  function compra(p, k, opz = {}) {
    const v = catalogo(p, opz).find((x) => x.k === k);
    if (!v) return 'Non in vendita per la tua classe';
    if (v.motivo) return v.motivo;
    if ((p.lumite || 0) < v.prezzo) return 'Lumite insufficiente';
    p.lumite -= v.prezzo;
    if (v.tipo === 'arma') {
      p.armi = [...(p.armi || []), v.id];
      if (vaInMano(p, v.id)) tieni(p, v.id);
    }
    else if (v.tipo === 'speciale') SP().trovata(p, v.id);
    else if (v.tipo === 'scudo') p.scudo = true;
    else {
      p.armatura = v.id;
      if (p.potenz) p.potenz = { ...p.potenz, armatura: 0 }; // il potenziamento della fucina era sull'armatura vecchia
    }
    return null;
  }

  /* L'armatura o lo scudo che oggi difende di più tra quelli che p può pagare; null se non c'è niente di meglio di quel che porta. */
  function consiglio(p, opz = {}) {
    const R5 = isNode ? require('./rules5e.js') : root.SQ_RULES5E, ora = R5.calcolaCA(p);
    let meglio = null;
    for (const v of catalogo(p, opz)) {
      if (v.tipo === 'arma' || v.tipo === 'speciale' || v.motivo || v.prezzo > (p.lumite || 0)) continue;
      const prova = JSON.parse(JSON.stringify(p));
      if (compra(prova, v.k, opz)) continue;
      const piu = R5.calcolaCA(prova) - ora;
      if (piu > 0 && (!meglio || piu > meglio.piu || (piu === meglio.piu && v.prezzo < meglio.prezzo))) meglio = { k: v.k, nome: v.nome, prezzo: v.prezzo, piu };
    }
    return meglio;
  }

  const SQ_MERCATO5E = { catalogo, altrui, compra, vendi, tieni, valore, consiglio, saUsareArma, saUsareArmatura, MAX_ARMI, RICARICO_CAMPO };
  if (isNode) module.exports = SQ_MERCATO5E;
  else root.SQ_MERCATO5E = SQ_MERCATO5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
