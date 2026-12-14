#!/usr/bin/env node
'use strict';
/* Lo Squarcio — importatore del vault «Il Baratro» (Obsidian) nel formato del gioco.
 *
 *   node scripts/vault-import.js --vault "<cartella del vault>" [--out js/content/vault_storia.js]
 *   node scripts/vault-import.js --zip "Il_Baratro_vault.zip" [--out js/content/vault_storia.js]
 *                                 [--report docs/storia/baratro-import.md] [--global SQ_VAULT_V2]
 *
 * Il vault è la sceneggiatura canonica (18 capitoli, 27 finali, eventi per strato,
 * registro dei segni, schede personaggio). Qui viene tradotto in due livelli:
 *
 *   1. livello giocabile  — testo, scelte, prove, effetti, destinazioni: il formato
 *      che `js/campagna.js` sa già risolvere;
 *   2. livello canonico   — dialogo, ambiente, regia, log, varianti, requisiti
 *      originali: è il materiale che il Master IA riceve come canone.
 *
 * Niente dipendenze: lo zip è letto a mano e gonfiato con zlib.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const REPO = path.resolve(__dirname, '..');

/* ------------------------------------------------------------------ utili */

const SPECIALI = new Set(['continua', 'fine_capitolo', 'fine_campagna', 'nessuno']);
const STATS = new Set(['FOR', 'AGI', 'MEN']);

function stripLink(s) {
  if (!s) return '';
  return String(s).replace(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]/g, (_, a, b) => (b !== undefined && b !== null && b !== '') ? b : a);
}
function pulisci(s) {
  return String(s || '').replace(/\s+/g, ' ').trim();
}
function unquote(s) {
  const t = pulisci(s);
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) return t.slice(1, -1);
  return t;
}
function frontmatter(testo) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(testo);
  const fm = {};
  if (!m) return fm;
  for (const riga of m[1].split(/\r?\n/)) {
    const i = riga.indexOf(':');
    if (i < 0) continue;
    const k = riga.slice(0, i).trim();
    let v = riga.slice(i + 1).trim();
    if (v.startsWith('[') && v.endsWith(']')) {
      v = v.slice(1, -1).split(',').map(x => unquote(x)).filter(Boolean);
    } else {
      v = unquote(v);
    }
    fm[k] = v;
  }
  return fm;
}
function leggiNote(root) {
  const out = [];
  (function cammina(dir) {
    for (const nome of fs.readdirSync(dir)) {
      const p = path.join(dir, nome);
      const st = fs.statSync(p);
      if (st.isDirectory()) { if (!nome.startsWith('.')) cammina(p); }
      else if (nome.endsWith('.md')) {
        out.push({ rel: path.relative(root, p).replace(/\\/g, '/'), testo: fs.readFileSync(p, 'utf8') });
      }
    }
  })(root);
  return out.sort((a, b) => a.rel.localeCompare(b.rel));
}

/* --------------------------------------------------------------- lettura zip */

function leggiZip(percorso) {
  const buf = fs.readFileSync(percorso);
  /* fine of central directory */
  let eocd = -1;
  for (let i = buf.length - 22; i >= 0 && i > buf.length - 22 - 65536; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('zip non valido: fine della directory centrale non trovata');
  const n = buf.readUInt16LE(eocd + 10);
  let off = buf.readUInt32LE(eocd + 16);
  const out = {};
  for (let k = 0; k < n; k++) {
    if (buf.readUInt32LE(off) !== 0x02014b50) break;
    const metodo = buf.readUInt16LE(off + 10);
    const compSize = buf.readUInt32LE(off + 20);
    const nameLen = buf.readUInt16LE(off + 28);
    const extraLen = buf.readUInt16LE(off + 30);
    const commentLen = buf.readUInt16LE(off + 32);
    const lho = buf.readUInt32LE(off + 42);
    const nome = buf.toString('utf8', off + 46, off + 46 + nameLen);
    const lhoName = buf.readUInt16LE(lho + 26);
    const lhoExtra = buf.readUInt16LE(lho + 28);
    const dataStart = lho + 30 + lhoName + lhoExtra;
    const raw = buf.subarray(dataStart, dataStart + compSize);
    if (metodo === 0) out[nome] = raw;
    else if (metodo === 8) out[nome] = zlib.inflateRawSync(raw);
    off += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}
function estraiZip(file, dest) {
  const entries = leggiZip(file);
  let primo = null;
  for (const nome of Object.keys(entries).filter(x => x.endsWith('.md'))) {
    const parti = nome.split('/').filter(x => x && x !== '__MACOSX' && x !== '.' && !x.startsWith('.'));
    if (parti.length < 2) continue;
    const cartella = parti[0];
    if (!primo) primo = cartella;
    if (cartella !== primo) continue;
    const rel = parti.slice(1).join('/');
    const p = path.join(dest, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, entries[nome]);
  }
  return path.join(dest, primo);
}

/* ------------------------------------------------------ vocabolario (→ gioco) */

/* Il vault usa il lessico delle 24 razze e delle gilde 5e già presenti nel repo. */
const GILDE_VAULT = {
  cordaio: 'Cordaio', lumitaro: 'Lumitaro', cerusico: 'Cerusico',
  cavatore: 'Cavatore', scorticatore: 'Scorticatore', campanaro: 'Campanaro',
  esattore: 'Esattore', confessore: 'Confessore', laudese: 'Laudese',
  fondachiere: 'Fondachiere', cucitore: 'Cucitore', smoccolatore: 'Smoccolatore'
};
const RAZZE_VAULT = new Set([
  'calatini', 'camalli', 'fondachieri', 'dragomanni', 'brolanti', 'innestati',
  'caighi', 'falenidi', 'campanati', 'stormiti', 'cavatori', 'mulattieri',
  'sordinati', 'tacenti', 'ribassini', 'pantanari', 'ergastolani', 'ceppati',
  'matricolati', 'cifrati', 'gettati', 'ossuti', 'tumari', 'uruli'
]);

/* ricerca oggetti del repo a partire dal nome del vault */
function caricaOggetti() {
  try {
    const D = require(path.join(REPO, 'js', 'data.js'));
    return D.OGGETTI || {};
  } catch (e) { return {}; }
}
function normalizza(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}
/* Il vault nomina gli oggetti in prosa («Moschettone della corda maestra»); il repo
 * ha un catalogo compatto. Si abbina per «testa» dell'oggetto (prima parola), che è
 * il nome vero: abbina solo se è univoco, altrimenti si ripiega sul grado. */
function mappaOggetto(nome, grado, registro) {
  const oggetti = registro.oggetti || {};
  const chiavi = Object.keys(oggetti);
  const n = normalizza(nome);
  const testa = n.split(' ')[0] || '';
  const candidati = [];
  for (const k of chiavi) {
    const kn = normalizza(k);
    const label = normalizza((oggetti[k] && (oggetti[k].n || oggetti[k].nome)) || k);
    if (label === n || kn === n) return registra(nome, k, 'nome', registro);
    const testaLabel = label.split(' ')[0] || '';
    if (testa && testa === testaLabel) candidati.push({ k, label, kn });
  }
  if (candidati.length === 1) return registra(nome, candidati[0].k, 'testa', registro);
  const g = String(grado || '').toLowerCase();
  const fallback = g === 'comune' ? 'caso' : 'raro';
  return registra(nome, fallback, candidati.length > 1 ? 'grado (ambiguo)' : 'grado', registro);
}
function registra(nome, repo, modo, registro) {
  if (registro.mappa) registro.mappa.push({ vault: nome, repo, modo });
  return repo;
}

/* --------------------------------------------------------------- effetti */

/* Effetti: xp, vita, eco, lumite, +segno:, oggetto:, rapporto:. */
function parseEffetti(testo, reg) {
  const e = {};
  if (!testo) return e;
  for (const raw of testo.split(',')) {
    const t = pulisci(raw);
    if (!t) continue;
    let m;
    if ((m = /^xp\s+(-?\d+)$/i.exec(t))) e.xp = +m[1];
    else if ((m = /^vita\s+([+-]?\d+)$/i.exec(t))) e.hp = +m[1];
    else if ((m = /^eco\s+([+-]?\d+)$/i.exec(t))) e.eco = +m[1];
    else if ((m = /^lumite\s+([+-]?\d+)$/i.exec(t))) e.lumite = +m[1];
    else if ((m = /^\+segno:\s*([a-z0-9_]+)/i.exec(t))) e.segno = m[1];
    else if ((m = /^oggetto:\s*(.+)$/i.exec(t))) {
      const grezzo = m[1].trim();
      const mm = /^(.*)\s*\(([^)]*)\)\s*$/.exec(grezzo);
      const nome = mm ? mm[1].trim() : grezzo;
      const grado = mm ? mm[2].trim() : '';
      e.oggetto = mappaOggetto(nome, grado, reg);
      if (nome && !Object.keys(reg.oggetti).some(k => normalizza(reg.oggetti[k].n || '') === normalizza(nome))) {
        e.ogg = nome;
      }
    } else if ((m = /^rapporto:\s*(.+?)\s*([+-]?\d+)$/i.exec(t))) {
      const chi = stripLink(m[1]).trim();
      const rel = +m[2];
      const id = reg.pngByNome[chi] || reg.pngByNome[chi.toLowerCase()];
      if (id) e.png = { id, rel };
      else { reg.pngMancanti.add(chi); e.rapp = { nome: chi, rel }; }
    } else {
      reg.effettiIgnoti.add(t);
    }
  }
  return e;
}

/* ------------------------------------------------------------- requisiti */

/* Requisito: classe X | razza Y | ?segno: z | !segno: w  (e condizioni analoghe). */
function parseRequisiti(testo, reg, acc) {
  const req = acc || {};
  if (!testo) return req;
  for (const parte of String(testo).split('|')) {
    const t = pulisci(parte);
    if (!t) continue;
    let m;
    if ((m = /^classe\s+(.+)$/i.exec(t))) {
      const nome = stripLink(m[1]).trim().toLowerCase();
      const g = GILDE_VAULT[nome];
      if (g) req.gilda = g; else reg.classiSconosciute.add(nome);
    } else if ((m = /^razza\s+(.+)$/i.exec(t))) {
      const nome = stripLink(m[1]).trim().toLowerCase();
      if (RAZZE_VAULT.has(nome)) req.razza = nome; else reg.razzeSconosciute.add(nome);
    } else if ((m = /^\?segno:\s*([a-z0-9_]+)/i.exec(t))) {
      req.segno = req.segno ? null : (req.segno === undefined ? m[1] : req.segno);
      if (req.segno === null) req.segno = m[1];
    } else if ((m = /^!segno:\s*([a-z0-9_]+)/i.exec(t))) {
      req.nonSegno = m[1];
    } else if ((m = /^\?sorteggio:\s*([a-z0-9_]+)\s*=\s*(.+)$/i.exec(t))) {
      (req.sorteggi = req.sorteggi || {})[m[1]] = stripLink(m[2]).trim();
    } else if ((m = /^!sorteggio:\s*([a-z0-9_]+)\s*=\s*(.+)$/i.exec(t))) {
      (req.nonSorteggi = req.nonSorteggi || {})[m[1]] = stripLink(m[2]).trim();
    } else if ((m = /^\?([a-z0-9_]+)\s*=\s*(.+)$/i.exec(t))) {
      (req.variabili = req.variabili || {})[m[1]] = stripLink(m[2]).trim();
    } else if ((m = /^!([a-z0-9_]+)\s*=\s*(.+)$/i.exec(t))) {
      (req.nonVariabili = req.nonVariabili || {})[m[1]] = stripLink(m[2]).trim();
    } else {
      reg.reqIgnoti.add(t);
    }
  }
  return req;
}

function parseProva(testo) {
  if (!testo) return null;
  const t = pulisci(testo).replace(/\(.*?\)/g, '').trim();
  const alts = t.split('|').map(x => pulisci(x)).filter(Boolean);
  for (const a of alts) {
    const m = /^SQUADRA\s+(FOR|AGI|MEN)\s+(\d+)$/i.exec(a);
    if (m) return { stat: m[1].toUpperCase(), cd: +m[2], squadra: true };
    const m2 = /^(FOR|AGI|MEN)\s+(\d+)$/i.exec(a);
    if (m2) return { stat: m2[1].toUpperCase(), cd: +m2[2] };
  }
  return null;
}

/* ----------------------------------------------------------------- scene */

const RE_SCENA = /^###\s+SCENA\s+([a-z0-9_]+)\s*(?:—\s*(.*))?$/;

function parseSceneBlocco(id, titolo, righe) {
  const sc = { id, titolo: pulisci(titolo), scelte: [], varianti: [], dialogo: [], ambiente: [], regia: [], log: {} };
  let sezione = null;
  const scelte = [];
  for (const riga of righe) {
    if (!riga.trim()) continue;
    let m;
    if ((m = /^Immagine:\s*(.+)$/i.exec(riga))) { sc.vis = pulisci(m[1]); sezione = null; continue; }
    if ((m = /^Condizione:\s*(.+)$/i.exec(riga))) { sc.condizione = pulisci(m[1]); sezione = null; continue; }
    if ((m = /^Testo:\s*(.*)$/i.exec(riga))) { sc.testo = pulisci(m[1]); sezione = 'testo'; continue; }
    if (/^Varianti:\s*$/i.test(riga)) { sezione = 'varianti'; continue; }
    if (/^DIALOGO\s*$/i.test(riga)) { sezione = 'dialogo'; continue; }
    if (/^SCELTE\s*$/i.test(riga)) { sezione = 'scelte'; continue; }
    if (/^AMBIENTE\s*$/i.test(riga)) { sezione = 'ambiente'; continue; }
    if (/^REGIA\s*$/i.test(riga)) { sezione = 'regia'; continue; }
    if (/^LOG\s*$/i.test(riga)) { sezione = 'log'; continue; }
    if (/^(AMBIENTE|REGIA|LOG|DIALOGO|SCELTE|Varianti)$/i.test(riga.trim())) { sezione = riga.trim().toLowerCase(); continue; }

    if (sezione === 'testo') { sc.testo = (sc.testo ? sc.testo + ' ' : '') + pulisci(riga); continue; }
    if (sezione === 'varianti') { if (/^\s*[-*]\s+/.test(riga)) sc.varianti.push(pulisci(riga.replace(/^\s*[-*]\s+/, ''))); continue; }
    if (sezione === 'dialogo') {
      const dm = /^\s*[-*]\s*(.+)$/.exec(riga);
      if (dm) {
        const corpo = dm[1];
        const q = /^(\[\[[^\]]+\]\]|[^:()]+?)\s*(?:\(([^)]*)\))?\s*:\s*[«"](.*)[»"]\s*$/.exec(corpo);
        if (q) sc.dialogo.push({ nome: stripLink(q[1]).trim(), tono: pulisci(q[2] || ''), battuta: pulisci(q[3]) });
        else sc.dialogo.push({ nome: '', tono: '', battuta: pulisci(corpo.replace(/^[«"]|[»"]$/g, '')) });
      }
      continue;
    }
    if (sezione === 'ambiente' || sezione === 'regia') {
      const em = /^\s*[-*]\s+(.+)$/.exec(riga);
      if (em) (sezione === 'ambiente' ? sc.ambiente : sc.regia).push(pulisci(em[1]));
      continue;
    }
    if (sezione === 'log') {
      const lm = /^\s*[-*]\s+(Scoperto|Personaggi|Segni|Aperto)\s*:\s*(.*)$/i.exec(riga);
      if (lm) sc.log[lm[1].toLowerCase()] = pulisci(lm[2]);
      continue;
    }
    if (sezione === 'scelte') {
      const cm = /^\s*(\d+)[.)]\s*(.+)$/.exec(riga);
      if (cm) {
        const corpo = cm[2];
        const freccia = corpo.indexOf('→');
        let testo = corpo, dest = '';
        if (freccia >= 0) { testo = corpo.slice(0, freccia); dest = pulisci(corpo.slice(freccia + 1)).replace(/\.$/, ''); }
        const c = { t: pulisci(testo), vai: dest };
        scelte.push(c); sc.scelte.push(c);
        continue;
      }
      const sub = /^\s+(Requisito|Prova|Riuscita|Fallimento|Effetti|Finale)\s*:\s*(.*)$/i.exec(riga);
      if (sub && scelte.length) {
        const c = scelte[scelte.length - 1];
        const k = sub[1].toLowerCase(), v = sub[2].trim();
        if (k === 'requisito') c.reqTesto = v;
        else if (k === 'prova') c.provaTesto = v;
        else if (k === 'riuscita') c.okTesto = v;
        else if (k === 'fallimento') c.koTesto = v;
        else if (k === 'effetti') c.effettiTesto = v;
        else if (k === 'finale') c.finale = stripLink(v).trim();
      }
      continue;
    }
  }
  return sc;
}

/* Estrae una sezione «## Titolo» dal corpo di una nota. */
function sezioneNota(testo, titolo) {
  const re = new RegExp('^##\\s+' + titolo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$', 'mi');
  const m = re.exec(testo);
  if (!m) return '';
  const resto = testo.slice(m.index + m[0].length);
  const fine = /^##\s+/mi.exec(resto);
  return (fine ? resto.slice(0, fine.index) : resto).trim();
}
function primoParagrafo(t) {
  const p = String(t || '').split(/\n\s*\n/).map(x => pulisci(x)).filter(Boolean);
  return p.length ? p[0] : '';
}

/* Identità di un personaggio: chi è, cosa vuole, come parla, cosa non direbbe mai. */
function estraiPersona(testo) {
  const voce = sezioneNota(testo, 'Voce');
  const battute = [];
  for (const r of (voce || '').split(/\r?\n/)) {
    const m = /^\s*[-*]\s*[«"](.+)[»"]\s*$/.exec(r);
    if (m) battute.push(m[1].trim());
  }
  const nonDire = /Non direbbe mai:?\**\s*(.+)/i.exec(voce || '');
  return {
    chi: primoParagrafo(sezioneNota(testo, 'Chi è')),
    vuole: primoParagrafo(sezioneNota(testo, 'Cosa vuole')),
    voce: primoParagrafo(voce),
    limite: nonDire ? nonDire[1].trim() : '',
    aspetto: primoParagrafo(sezioneNota(testo, 'Aspetto')),
    battute
  };
}

function parseNote(note, reg) {
  const fm = frontmatter(note.testo);
  const righe = note.testo.split(/\r?\n/);
  const scene = [];
  let i = 0;
  while (i < righe.length) {
    const m = RE_SCENA.exec(righe[i]);
    if (!m) { i++; continue; }
    const blocco = [];
    i++;
    while (i < righe.length && !/^###\s/.test(righe[i]) && !/^##\s/.test(righe[i])) { blocco.push(righe[i]); i++; }
    scene.push(parseSceneBlocco(m[1], m[2] || '', blocco));
  }
  return { fm, scene };
}

/* -------------------------------------------------------------- corpora */

function costruisci(root) {
  const note = leggiNote(root);
  const reg = {
    oggetti: caricaOggetti(), mappa: [], pngMancanti: new Set(), effettiIgnoti: new Set(),
    classiSconosciute: new Set(), razzeSconosciute: new Set(), reqIgnoti: new Set(),
    pngByNome: {}
  };
  /* nomi PNG del repo per il campo `rapporto:` */
  try {
    const vm = require('vm');
    const ctx = { }; vm.createContext(ctx);
    vm.runInContext(fs.readFileSync(path.join(REPO, 'js', 'content', 'png.js'), 'utf8'), ctx);
    for (const p of (ctx.SQ_PNG || [])) { reg.pngByNome[p.n || p.nome] = p.id; reg.pngByNome[String(p.n || p.nome).toLowerCase()] = p.id; }
  } catch (e) { /* il PNG è opzionale per l'import */ }

  const strati = [];
  const capitoli = [];
  const finali = [];
  const eventi = [];
  const scene = [];
  const personaggi = [];
  const segni = [];

  /* registro dei segni */
  for (const n of note) {
    if (/Registro dei segni/.test(n.rel)) {
      for (const riga of n.testo.split(/\r?\n/)) {
        const m = /^\|\s*`([^`]+)`\s*\|\s*([^|]*)\|\s*([^|]*)\|\s*(.*?)\s*\|/.exec(riga);
        if (!m) continue;
        const nomi = m[1].split(',').map(x => x.trim().replace(/`/g, '')).filter(Boolean);
        for (const nome of nomi) segni.push({ nome, nasce: pulisci(m[2]), letto: pulisci(m[3]), significa: pulisci(m[4]) });
      }
    }
  }

  for (const n of note) {
    const { fm, scene: scs } = parseNote(n, reg);
    const tipo = fm.tipo;
    if (!tipo) continue;

    if (tipo === 'strato') {
      strati.push({ id: fm.numero?.toString() || '', nome: n.rel.split('/').pop().replace(/\.md$/, ''), luce: fm.luce || '' });
      continue;
    }
    if (tipo === 'personaggio') {
      const per = estraiPersona(n.testo);
      personaggi.push(Object.assign({
        id: n.rel.split('/').pop().replace(/\.md$/, ''), nome: fm.nome || n.rel.split('/').pop().replace(/\.md$/, ''),
        ruolo: fm.ruolo || '', fazione: fm.fazione ? stripLink(fm.fazione) : '',
        prima: fm.prima_apparizione || '', muore: fm.muore_sempre_dopo || '', destinio: fm.destino || ''
      }, per));
      continue;
    }
    if (tipo === 'capitolo') {
      const cap = {
        id: fm.id, titolo: fm.titolo || '', strato: stripLink(fm.strato), atto: fm.atto || '', movimento: fm.movimento || '',
        apertura: null, chiusura: null, boss: null, chiave: [], scene: [],
        segniCreati: fm.segni_creati || [], segniLetti: fm.segni_letti || [], personaggi: (fm.personaggi || []).map(stripLink),
        sinossi: '', stratoNum: null, versioni: fm.versioni || []
      };
      const sin = /\*\*Sinossi\.\*\*\s*(.+)/.exec(n.testo);
      if (sin) cap.sinossi = pulisci(sin[1]);
      for (const riga of n.testo.split(/\r?\n/)) {
        let m;
        if ((m = /^-\s*\*\*APERTURA\*\*:\s*([a-z0-9_]+)/i.exec(riga))) cap.apertura = m[1];
        else if ((m = /^-\s*\*\*CHIUSURA\*\*:\s*([a-z0-9_]+)/i.exec(riga))) cap.chiusura = m[1];
        else if ((m = /^-\s*\*\*BOSS\*\*:\s*(.+)$/.exec(riga))) {
          const v = m[1].trim();
          cap.boss = /^nessuno$/i.test(v) ? null : pulisci(v);
          const bsc = /scena\s+([a-z0-9_]+)/i.exec(v);
          if (bsc) cap.bossScena = bsc[1];
        } else if ((m = /^-\s*\*\*CHIAVE\s+(\d)\*\*:\s*([a-z0-9_]+)(?:\s*\(dopo\s+la\s+(\d+)(?:ª)?\s*stanza\))?/i.exec(riga))) {
          cap.chiave.push({ dopo: m[3] ? +m[3] : 2, scena: m[2], etichetta: 'CHIAVE ' + m[1] });
        }
      }
      for (const sc of scs) { sc.tipo = 'capitolo'; sc.cap = cap.id; sc.strato = cap.strato; scene.push(sc); cap.scene.push(sc.id); }
      capitoli.push(cap);
      continue;
    }
    if (tipo === 'finale') {
      const fin = {
        id: 'f_' + normalizza(fm.nome || n.rel.split('/').pop().replace(/\.md$/, '')).replace(/\s+/g, '_'),
        nome: fm.nome || n.rel.split('/').pop().replace(/\.md$/, ''),
        richiede: fm.richiede || [], esclude: fm.esclude || [], tono: fm.tono || '', fondo: fm.fondo || '',
        traditore: fm.traditore || '', interi: fm.interi || '', scene: []
      };
      for (const sc of scs) { sc.tipo = 'finale'; sc.cap = fin.id; scene.push(sc); fin.scene.push(sc.id); }
      finali.push(fin);
      continue;
    }
    if (tipo === 'evento') {
      const ev = {
        id: 'ev_' + normalizza(n.rel.split('/').pop().replace(/\.md$/, '')).replace(/\s+/g, '_'),
        nome: n.rel.split('/').pop().replace(/\.md$/, ''), strato: stripLink(fm.strato), scene: []
      };
      for (const sc of scs) { sc.tipo = 'evento'; sc.cap = ev.id; sc.strato = ev.strato; scene.push(sc); ev.scene.push(sc.id); }
      eventi.push(ev);
      continue;
    }
  }

  /* traduzione del livello giocabile */
  const idScene = new Set(scene.map(s => s.id));
  for (const sc of scene) {
    sc.req = sc.condizione ? parseRequisiti(sc.condizione, reg) : null;
    if (sc.req && Object.keys(sc.req).length === 0) sc.req = null;
    for (const c of sc.scelte) {
      if (c.reqTesto) c.req = parseRequisiti(c.reqTesto, reg);
      c.prova = parseProva(c.provaTesto);
      const dest = c.vai || '';
      c.vai = SPECIALI.has(dest) ? dest : (dest || 'continua');
      if (c.okTesto || c.effettiTesto) {
        const grezzo = c.okTesto || '';
        const i = grezzo.lastIndexOf('Effetti:');
        const testo = i >= 0 ? grezzo.slice(0, i) : grezzo;
        const eff = i >= 0 ? grezzo.slice(i + 8) : (c.effettiTesto || '');
        c.ok = Object.assign({ testo: pulisci(testo), vai: c.vai }, parseEffetti(eff, reg));
      } else {
        c.ok = { testo: '', vai: c.vai };
      }
      if (c.koTesto) {
        const i = c.koTesto.lastIndexOf('Effetti:');
        const testo = i >= 0 ? c.koTesto.slice(0, i) : c.koTesto;
        const eff = i >= 0 ? c.koTesto.slice(i + 8) : '';
        c.ko = Object.assign({ testo: pulisci(testo), vai: c.vai }, parseEffetti(eff, reg));
      }
      delete c.reqTesto; delete c.provaTesto; delete c.okTesto; delete c.koTesto; delete c.effettiTesto;
    }
  }
  /* collega le scene dei capitoli */
  for (const cap of capitoli) {
    for (const c of cap.chiave) c.scena = c.scena;
  }
  return { note, capitoli, scene, finali, eventi, segni, personaggi, strati, reg, idScene };
}

/* ------------------------------------------------------------ validazione */

function valida(corpo) {
  const problemi = [];
  const note = [];
  const visti = new Map();
  for (const sc of corpo.scene) {
    if (visti.has(sc.id)) problemi.push({ tipo: 'id duplicato', dove: sc.id, dettaglio: 'id scena ripetuta' });
    visti.set(sc.id, sc);
  }
  for (const sc of corpo.scene) {
    if (!sc.scelte.length) problemi.push({ tipo: 'scena senza scelte', dove: sc.id, dettaglio: 'nessuna scelta' });
    else if (sc.scelte.length < 2) {
      const dest = sc.scelte[0].vai;
      if (SPECIALI.has(dest)) note.push({ tipo: 'scena finale a scelta unica', dove: sc.id, dettaglio: '→ ' + dest });
      else problemi.push({ tipo: 'scena con una sola scelta', dove: sc.id, dettaglio: sc.scelte.length + ' scelta' });
    }
    for (const c of sc.scelte) {
      const v = c.vai;
      if (v && !SPECIALI.has(v) && !visti.has(v)) {
        problemi.push({ tipo: 'destinazione inesistente', dove: sc.id, dettaglio: '→ ' + v });
      }
      if (c.prova && !STATS.has(c.prova.stat)) problemi.push({ tipo: 'prova non valida', dove: sc.id, dettaglio: JSON.stringify(c.prova) });
      if (c.prova && (c.prova.cd < 5 || c.prova.cd > 40)) problemi.push({ tipo: 'CD fuori scala', dove: sc.id, dettaglio: String(c.prova.cd) });
      if (c.ok && c.ok.vai && !SPECIALI.has(c.ok.vai) && !visti.has(c.ok.vai)) problemi.push({ tipo: 'destinazione inesistente', dove: sc.id, dettaglio: 'ok → ' + c.ok.vai });
    }
    if (sc.testo && sc.testo.length > 1200) problemi.push({ tipo: 'testo troppo lungo', dove: sc.id, dettaglio: sc.testo.length + ' caratteri' });
  }
  for (const cap of corpo.capitoli) {
    if (!cap.apertura || !visti.has(cap.apertura)) problemi.push({ tipo: 'capitolo senza apertura valida', dove: cap.id, dettaglio: String(cap.apertura) });
    if (!cap.chiusura || !visti.has(cap.chiusura)) problemi.push({ tipo: 'capitolo senza chiusura valida', dove: cap.id, dettaglio: String(cap.chiusura) });
    for (const k of cap.chiave) if (!visti.has(k.scena)) problemi.push({ tipo: 'chiave mancante', dove: cap.id, dettaglio: k.scena });
  }
  for (const f of corpo.finali) {
    for (const s of f.scene) if (!visti.has(s)) problemi.push({ tipo: 'finale con scena inesistente', dove: f.id, dettaglio: s });
  }
  return { problemi, note };
}

/* ------------------------------------------------------------- emissione */

function js(o, indent) {
  const t = indent || '';
  const s = JSON.stringify(o);
  return s;
}
function emettiJS(corpo, meta) {
  const righe = [];
  righe.push('/* Lo Squarcio — corpus del vault «Il Baratro».');
  righe.push(' * GENERATO da scripts/vault-import.js — non editare a mano.');
  righe.push(' * Fonte: ' + meta.fonte + ' · generato il ' + meta.data);
  righe.push(' *');
  righe.push(' * Livello giocabile: testo, scelte, prove, effetti, destinazioni.');
  righe.push(' * Livello canonico: dialogo, ambiente, regia, log, varianti — è ciò che');
  righe.push(' * il Master IA riceve come canone quando la scena è attiva.');
  righe.push(' */');
  righe.push('this.' + (meta.globale || 'SQ_VAULT') + '=' + JSON.stringify({
    generato: meta.data, fonte: meta.fonte,
    strati: corpo.strati, capitoli: corpo.capitoli, finali: corpo.finali,
    eventi: corpo.eventi, segni: corpo.segni, personaggi: corpo.personaggi,
    scene: corpo.scene
  }) + ';');
  return righe.join('\n');
}

/* ------------------------------------------------------------------- CLI */

function parseArgv(argv) {
  const o = { vault: null, zip: null, out: path.join('js', 'content', 'vault_storia.js'), report: null, root: null, globale: 'SQ_VAULT' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--vault') o.vault = argv[++i];
    else if (a === '--zip') o.zip = argv[++i];
    else if (a === '--out') o.out = argv[++i];
    else if (a === '--report') o.report = argv[++i];
    else if (a === '--global') o.globale = String(argv[++i] || '').replace(/\W/g, '') || 'SQ_VAULT';
  }
  return o;
}

function main(argv) {
  const opt = parseArgv(argv);
  let root = opt.vault;
  if (!root && opt.zip) {
    const tmp = path.join(require('os').tmpdir(), 'vault-baratro-' + Date.now());
    fs.mkdirSync(tmp, { recursive: true });
    root = estraiZip(opt.zip, tmp);
    console.log('· vault estratto in ' + root);
  }
  if (!root) { console.error('serve --vault <cartella> oppure --zip <file.zip>'); return 2; }
  if (!fs.existsSync(root)) { console.error('cartella non trovata: ' + root); return 2; }

  const corpo = costruisci(root);
  const { problemi, note } = valida(corpo);

  const meta = { fonte: path.basename(root), data: new Date().toISOString().slice(0, 10), globale: opt.globale };
  const out = path.isAbsolute(opt.out) ? opt.out : path.join(REPO, opt.out);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, emettiJS(corpo, meta), 'utf8');

  const r = corpo.reg;
  const righe = [];
  righe.push('# Import del vault «Il Baratro»');
  righe.push('');
  righe.push('Generato il ' + meta.data + ' dalla cartella `' + meta.fonte + '`.');
  righe.push('Comando: `node scripts/vault-import.js --vault "<cartella>"`');
  righe.push('');
  righe.push('## Cosa è stato importato');
  righe.push('');
  righe.push('| Elemento | Quantità |');
  righe.push('| --- | --- |');
  righe.push('| Capitoli | ' + corpo.capitoli.length + ' |');
  righe.push('| Scene (capitoli + finali + eventi) | ' + corpo.scene.length + ' |');
  righe.push('| Finali | ' + corpo.finali.length + ' |');
  righe.push('| Eventi casuali | ' + corpo.eventi.length + ' |');
  righe.push('| Segni nel registro | ' + corpo.segni.length + ' |');
  righe.push('| Personaggi | ' + corpo.personaggi.length + ' |');
  righe.push('| Strati | ' + corpo.strati.length + ' |');
  righe.push('');
  righe.push('## Controllo di coerenza');
  righe.push('');
  if (!problemi.length) righe.push('**Nessun problema: la storia torna.**');
  else {
    const perTipo = {};
    for (const p of problemi) (perTipo[p.tipo] = perTipo[p.tipo] || []).push(p);
    righe.push('**' + problemi.length + ' problemi.**');
    for (const t in perTipo) {
      righe.push('');
      righe.push('### ' + t + ' (' + perTipo[t].length + ')');
      righe.push('');
      for (const p of perTipo[t].slice(0, 60)) righe.push('- `' + p.dove + '`: ' + p.dettaglio);
      if (perTipo[t].length > 60) righe.push('- … e altri ' + (perTipo[t].length - 60));
    }
  }
  righe.push('');
  righe.push('## Scene conclusive (scelta unica, orientate)');
  righe.push('');
  if (!note.length) righe.push('Nessuna.');
  else {
    righe.push('| Scena | Uscita |');
    righe.push('| --- | --- |');
    for (const n of note) righe.push('| `' + n.dove + '` | ' + n.dettaglio + ' |');
  }
  righe.push('');
  righe.push('## Traduzioni applicate');
  righe.push('');
  righe.push('### Oggetti');
  righe.push('');
  righe.push('| Vault | Repo | Come |');
  righe.push('| --- | --- | --- |');
  const vistiOgg = new Set();
  for (const m of r.mappa) {
    const k = m.vault + '|' + m.repo;
    if (vistiOgg.has(k)) continue; vistiOgg.add(k);
    righe.push('| ' + m.vault + ' | `' + m.repo + '` | ' + (m.modo === 'nome' ? 'per nome' : 'per grado (' + m.repo + ')') + ' |');
  }
  righe.push('');
  righe.push('### Personaggi senza PNG nel gioco');
  righe.push('');
  if (!r.pngMancanti.size) righe.push('Nessuno: ogni `rapporto:` trova un PNG del repo.');
  else for (const n of r.pngMancanti) righe.push('- ' + n);
  if (r.classiSconosciute.size) {
    righe.push('');
    righe.push('### Classi non mappate');
    righe.push('');
    for (const n of r.classiSconosciute) righe.push('- ' + n);
  }
  if (r.razzeSconosciute.size) {
    righe.push('');
    righe.push('### Razzi non mappate');
    righe.push('');
    for (const n of r.razzeSconosciute) righe.push('- ' + n);
  }
  if (r.reqIgnoti.size) {
    righe.push('');
    righe.push('### Requisiti non riconosciuti');
    righe.push('');
    for (const n of r.reqIgnoti) righe.push('- ' + n);
  }
  if (r.effettiIgnoti.size) {
    righe.push('');
    righe.push('### Effetti non riconosciuti');
    righe.push('');
    for (const n of r.effettiIgnoti) righe.push('- ' + n);
  }
  righe.push('');
  const rep = opt.report ? (path.isAbsolute(opt.report) ? opt.report : path.join(REPO, opt.report)) : null;
  if (rep) { fs.mkdirSync(path.dirname(rep), { recursive: true }); fs.writeFileSync(rep, righe.join('\n') + '\n', 'utf8'); console.log('· rapporto: ' + rep); }

  console.log('· ' + corpo.capitoli.length + ' capitoli, ' + corpo.scene.length + ' scene, ' + corpo.finali.length + ' finali');
  console.log(problemi.length ? ('! ' + problemi.length + ' problemi di coerenza') : '· nessun problema di coerenza');
  console.log('· scritto: ' + out);
  return problemi.length ? 1 : 0;
}

if (require.main === module) {
  process.exit(main(process.argv.slice(2)));
}

module.exports = { leggiNote, frontmatter, stripLink, parseSceneBlocco, parseEffetti, parseRequisiti, parseProva, parseNote, costruisci, valida, emettiJS, leggiZip, estraiZip, GILDE_VAULT, RAZZE_VAULT };
