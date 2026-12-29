/* Baratro D&D 5e — Obiettivi dello scontro: resistere, raggiungere, proteggere, interrompere. Senza obiettivo si abbattono tutti.
   Stato solo JSON in s.obiettivo. Chi chiama: scontro5e-live.js (imposta), combat5e.js (fineGiro, caduto), ia-mostri5e.js (chi sta fermo,
   chi va sul protetto), rules.js (quota dell'esperienza), ui.js (testo). Fallire non perde lo scontro: si torna ad abbattere tutti, e costa. */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const G = isNode ? require('./griglia5e.js') : root.SQ_GRIGLIA5E;

  const ES = () => (isNode ? require('./esplora5e.js') : root.SQ_ESPLORA5E); // scontri a stanze: l'obiettivo sta lì
  const lista = (s) => Object.values(s.creature);
  const eroi = (s) => lista(s).filter((c) => c.lato === 'pg' && !c.alleato);
  const nemici = (s) => lista(s).filter((c) => c.lato !== 'pg');
  /* «Resistere» non è stare fermi: i nemici si ritirano solo se almeno uno è stato ferito o abbattuto. */
  const respinto = (s) => { const n = nemici(s); return !n.length || n.some((x) => x.hp < x.hpMax || x.stato !== 'attivo'); };
  const quanti = (s) => Math.ceil(eroi(s).length * 2 / 3); // due eroi su tre devono arrivare in fondo
  const FONDO = 2; // colonne dell'uscita
  const vitaOfficiante = (n) => (n > 4 ? 1.25 + 0.15 * (n - 4) : n > 2 ? 1.25 : 1);
  const CURA_RITO = 0.35;

  /* va: la variante scelta in js/content/ritmo_v2.js. Va chiamata a scontro creato, prima del primo turno. */
  function imposta(s, va) {
    if (!va) return;
    const t = va.tipo, giri = (va.giri || 3) + (t === 'interrompi' && eroi(s).length < 3 ? 1 : 0); // in pochi serve un giro in più
    if (t === 'resisti') s.obiettivo = { tipo: t, giri };
    else if (t === 'raggiungi') {
      const m = s.mappa, da = eroi(s)[0], arrivo = G.raggiungibili(m, eroi(s), da, m.cols * m.rows * 3), celle = [];
      for (let x = m.cols - 1; x >= 0 && celle.length < Math.max(4, quanti(s) + 2); x--) {
        if (x < m.cols - FONDO && celle.length > quanti(s)) break;
        for (let y = 0; y < m.rows; y++) if (arrivo.has(G.chiave(x, y))) celle.push({ x, y });
      }
      s.obiettivo = { tipo: t, celle, nome: va.meta || 'l\'uscita', serve: quanti(s) };
    } else if (t === 'proteggi') {
      const p = lista(s).find((c) => c.protetto);
      if (p) s.obiettivo = { tipo: t, giri, chi: p.id, nome: p.nome };
    } else if (t === 'interrompi') {
      const n = nemici(s), centro = eroi(s)[0];
      const o = n.slice().sort((a, b) => G.distanza(b, centro) - G.distanza(a, centro) || (a.id < b.id ? -1 : 1))[0];
      if (!o) return;
      o.hpMax = o.hp = Math.round(o.hpMax * vitaOfficiante(eroi(s).length)); o.officia = true;
      s.obiettivo = { tipo: t, giri, chi: o.id, nome: o.nome, rito: va.rito || 'finisca il rito' };
    }
  }

  const dentro = (s) => eroi(s).filter((c) => c.stato === 'attivo' && s.obiettivo.celle.some((q) => q.x === c.x && q.y === c.y)).length;
  /* quanti ne servono: chi è a terra non arriva, e nessuno deve restare bloccato per colpa sua */
  const serve = (s) => Math.min(s.obiettivo.serve, Math.max(1, eroi(s).filter((c) => c.stato === 'attivo').length));

  /* finito un giro intero (s.round è già quello nuovo). Restituisce il testo della vittoria, o null. */
  function fineGiro(s, dice) {
    const o = s.obiettivo;
    if (!o || o.perso || !eroi(s).some((c) => c.stato === 'attivo')) return null;
    if (o.tipo === 'resisti') return s.round > o.giri && respinto(s) ? 'Avete resistito: i nemici si ritirano nel buio.' : null;
    if (o.tipo === 'raggiungi') return dentro(s) >= serve(s) ? `Avete raggiunto ${o.nome}: tirate dentro gli altri e i nemici restano fuori.` : null;
    if (o.tipo === 'proteggi') return s.round > o.giri && s.creature[o.chi].stato === 'attivo' ? `${o.nome} è ancora in piedi: i nemici si ritirano nel buio.` : null;
    if (o.tipo === 'interrompi' && s.round > o.giri) {
      const c = s.creature[o.chi];
      o.perso = true; delete c.officia;
      for (const x of nemici(s)) if (x.stato === 'attivo') x.hp = Math.min(x.hpMax, x.hp + Math.round(x.hpMax * CURA_RITO));
      dice('Troppo tardi: è compiuto. I nemici riprendono forza, e adesso vanno abbattuti tutti.');
    }
    return null;
  }

  /* dopo ogni caduta. Restituisce il testo della vittoria, o null. */
  function caduto(s, dice) {
    const o = s.obiettivo;
    if (!o || o.perso || !o.chi || !s.creature[o.chi] || s.creature[o.chi].stato === 'attivo') return null;
    if (o.tipo === 'interrompi') return `${o.nome} è a terra: gli altri perdono il filo e si ritirano.`;
    if (o.tipo === 'proteggi') { o.perso = true; dice(`${o.nome} è a terra. Non resta che abbatterli tutti.`); }
    return null;
  }

  /* chi si ritira lascia poco; chi ha centrato l'obiettivo impara tutto. Chi l'ha fallito impara la metà. */
  function quotaXp(s, abbattuti, tutti) {
    if (s.esplora) return 1; // chi chiude la meta ha fatto tutto quello che c'era da fare
    const o = s.obiettivo, f = tutti ? abbattuti / tutti : 1;
    if (o && o.perso) return o.tipo === 'proteggi' ? 0.6 : 1;
    if (f >= 1) return 1;
    return !o || o.tipo === 'resisti' ? 0.25 + 0.75 * f : 1;
  }

  const giriRimasti = (o, round) => o.giri - round + 1;
  const conta = (n) => (n === 1 ? 'ultimo giro' : `${n} giri`);
  /* una riga sola, sempre visibile durante lo scontro */
  function testo(s) {
    if (s && s.esplora) return ES().testo(s);
    const o = s && s.obiettivo, r = s ? s.round : 1;
    if (!o || o.perso) return 'Abbatteteli tutti';
    if (o.tipo === 'resisti') return r > o.giri ? 'Non mollano: feritene uno' : r === o.giri ? 'Ultimo giro: resistete' : `Resistete ${giriRimasti(o, r)} giri`;
    if (o.tipo === 'raggiungi') return `Raggiungete ${o.nome}: ${dentro(s)} di ${serve(s)} a fine giro`;
    if (o.tipo === 'proteggi') return `Proteggete ${o.nome}: ${conta(giriRimasti(o, r))}`;
    return `Abbattete ${o.nome} prima che ${o.rito}: ${conta(giriRimasti(o, r))}`;
  }
  /* cosa segnare sulla mappa: le caselle da raggiungere, o quella di chi conta */
  function segni(s) {
    if (s.esplora) return ES().arrivo(s);
    const o = s.obiettivo;
    if (s.finito || !o || o.perso) return [];
    if (o.tipo === 'raggiungi') return o.celle;
    const c = o.chi && s.creature[o.chi];
    return c && c.stato === 'attivo' ? [{ x: c.x, y: c.y }] : [];
  }

  const SQ_OBIETTIVI5E = { imposta, fineGiro, caduto, quotaXp, testo, segni };
  if (isNode) module.exports = SQ_OBIETTIVI5E;
  else root.SQ_OBIETTIVI5E = SQ_OBIETTIVI5E;
})(typeof window !== 'undefined' ? window : globalThis);
