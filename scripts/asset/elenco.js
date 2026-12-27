#!/usr/bin/env node
/* Che cosa il gioco si aspetta da ChatGPT e che cosa c'è già. L'elenco nasce dai dati del gioco, non è scritto a mano.
   node scripts/asset/elenco.js              riassunto
   node scripts/asset/elenco.js --tutto      ogni pezzo che manca, col nome esatto del file
   node scripts/asset/elenco.js --json       per importa.py
   node scripts/asset/elenco.js --prompt 3   richiesta pronta per ChatGPT: kit e nemici dello strato 3 (da 3 a 12)
   node scripts/asset/elenco.js --ambienti   prima richiesta: un'immagine d'insieme per ogni strato da 3 a 12, da scegliere */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = path.join(__dirname, '..', '..'), da = (f) => require(path.join(R, 'js', f));
const due = (n) => String(n).padStart(2, '0');
const RICETTE = require('./strati.json');
/* disegni grandi dei nemici già dipinti, montati a mano e non da importa.py */
const RITRATTI_DIPINTI = ['nemico_01_harkul', 'nemico_01_sodd', 'nemico_01_veyrn', 'nemico_01_gruvar', 'nemico_02_sivane', 'nemico_02_ombrell', 'nemico_02_dovren', 'nemico_02_marchak', 'nemico_03_pellun', 'nemico_03_sarvik'];
/* misure massime in caselle (larghezza, profondità, altezza) e triangoli: le stesse di cuoci_v4.py */
const USI = {
  blocco: { misure: [0.95, 0.95, 1.1], tri: 1200, titolo: 'Coperture da una casella (dietro si ripara una persona)' },
  blocco2: { misure: [1.9, 0.95, 1.1], tri: 1700, titolo: 'Coperture da due caselle affiancate' },
  minuto: { misure: [0.6, 0.6, 0.15], tri: 500, titolo: 'A terra' },
  luce: { misure: [0.45, 0.45, 0.95], tri: 800, titolo: 'Luce (la parte accesa ha il materiale chiamato "Luce")' },
  fondo: { misure: [3.6, 1.2, 4], tri: 2400, titolo: 'Dietro al campo' },
  bordo: { misure: [2, 1.3, 1.1], tri: 1500, titolo: 'Ai lati del campo' }
};
const ALTO = { piccola: 0.92, media: 1.22, grande: 1.5, enorme: 1.75 }; // altezza sullo schermo, in caselle

function campagna() {
  const C = da('campagna.js'), NV = da('dnd5e/nemici-v2.js'), V2 = da('content/campagna_v2.js'), ctx = {};
  vm.createContext(ctx);
  for (const f of ['vault_v2_storia', 'png', 'varie']) vm.runInContext(fs.readFileSync(path.join(R, 'js/content', f + '.js'), 'utf8'), ctx);
  const A = V2.adatta(ctx.SQ_VAULT_V2, NV);
  Object.assign(ctx, { SQ_STORIA1: { capitoli: A.capitoli, scene: A.scene }, SQ_STORIA2: { capitoli: [], scene: [], finali: A.finali }, SQ_STORIA3: { capitoli: [], scene: [] },
    SQ_EVENTI2: da('content/eventi_v2.js'), SQ_PERSONALI: da('content/personali_v2.js'), SQ_DONI: da('content/reperti_v2.js') });
  C.carica(ctx);
  return { scene: Object.values(C.SCENE), nemici: Object.values(NV.NEMICI) };
}
function immaginiNote() {
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(R, 'js/img.js'), 'utf8'), ctx);
  return ctx.SQ_IMG.files;
}

/* ogni voce: { id, gruppo, tipo: strato|figura|immagine|oggetto|icona, stato: fatto|vecchio|manca, ... } */
function elenco() {
  const S = da('scena4.js'), A4 = da('asset4.js'), V4 = da('scontro-v4.js'), { scene, nemici } = campagna(), note = immaginiNote(), out = [];
  const nuove = new Set([...A4.immagini, ...RITRATTI_DIPINTI]);
  const imm = (id, gruppo, tipo = 'immagine') => out.push({ id, gruppo, tipo, stato: nuove.has(id) ? 'fatto' : note[id] ? 'vecchio' : 'manca' });
  for (let s = 0; s < 12; s++) out.push({ id: S.nomeStrato(s), gruppo: 'Kit degli strati', tipo: 'strato', strato: s, nome: s < 2 ? ['Haldrim', 'Vessarak'][s] : RICETTE[s].nome, stato: S.STRATI.includes(s) ? 'fatto' : 'manca' });
  const figura = (id, alto, gruppo) => out.push({ id, gruppo, tipo: 'figura', alto, stato: S.DIPINTE[id] ? 'fatto' : 'manca' });
  for (const n of nemici) figura(n.id, ALTO[n.taglia] || ALTO.media, 'Figure dei nemici');
  for (const n of new Set(nemici.map((x) => x.img))) imm(n, 'Ritratti dei nemici');
  figura('ecomante', 1.2, 'Ecomante');
  imm('em_ecomante', 'Ecomante');
  imm('pg_ecomante', 'Ecomante');
  for (const i of ['eco-nota', 'eco-presta', 'eco-falso', 'eco-coro', 'str-custode-nomi', 'str-bocca-vuota']) out.push({ id: 'poteri/' + i, gruppo: 'Ecomante', tipo: 'icona', stato: A4.icone.includes('poteri/' + i) ? 'fatto' : 'manca' });
  for (const d of ['incantesimi', 'poteri', 'condizioni']) for (const f of fs.readdirSync(path.join(R, 'art/icone', d))) { const id = d + '/' + f.replace('.svg', ''); if (!out.some((v) => v.id === id)) out.push({ id, gruppo: 'Icone', tipo: 'icona', stato: 'fatto' }); }
  for (const s of scene) imm('scena_' + s.id, 'Scene della campagna');
  for (const f of da('content/finali_v2.js').FINALI) imm('finale_' + f.id, 'Finali');
  for (const id of Object.keys(da('dnd5e/armi-speciali5e.js').SPECIALI)) imm('o_' + id, 'Armi speciali', 'oggetto');
  /* figure provvisorie fatte in 3D (scripts/oggetti3d): un disegno con lo stesso nome le sostituisce */
  for (const f of fs.readdirSync(path.join(R, 'art'))) if (/^o_.*\.webp$/.test(f) && !out.some((v) => v.id === f.slice(0, -5))) imm(f.slice(0, -5), 'Oggetti del negozio (provvisori)', 'oggetto');
  const visti = new Set(out.map((v) => v.id));
  for (const id of Object.keys(note)) if (/^(pg|em|cap|sfondo|png)_/.test(id) && !visti.has(id)) imm(id, 'Altre immagini già nel gioco');
  /* già disegnate e montate a mano prima dell'importatore: si possono sostituire, ma non mancano */
  for (const id of Object.keys(S.DIPINTE)) if (!visti.has(id)) out.push({ id, gruppo: 'Figure degli eroi', tipo: 'figura', alto: S.DIPINTE[id].alto, stato: 'fatto' });
  for (const [razza, alto] of Object.entries(S.STATURA)) for (const g of ['uomo', 'donna']) for (const v of ['corazzato', 'leggero', 'incantatore']) {
    const id = `generici/${razza === 'orco' ? 'mezzorco' : razza}-${g}-${v}`;
    if (!S.DIPINTE[id]) out.push({ id, gruppo: 'Figure degli eroi', tipo: 'figura', alto: +(alto * (g === 'donna' ? 0.97 : 1)).toFixed(2), stato: 'fatto' });
  }
  return { voci: out, usi: USI, ricette: RICETTE };
}

function prompt(n) {
  const r = RICETTE[n - 1]; // i primi due strati hanno solo gli oggetti in più
  if (!r || !r.pavimento) throw new Error('strati da 3 a 12');
  const S = 'strato-' + due(n), si = r.si_usa, num = (x) => String(x).replace('.', ',');
  const nem = campagna().nemici.filter((x) => x.strato === n - 1);
  const descr = (x) => r.nemici[x.nome.toLowerCase()];
  const ogg = Object.entries(USI).map(([uso, u]) => `${u.titolo}. Misure massime ${u.misure.map(num).join(' x ')}, triangoli massimi ${u.tri}:\n` +
    Object.entries(r.oggetti).filter(([, o]) => o[0] === uso).map(([k, o]) => `- ${S}-${k}: ${o[1]}${k === si ? '. Questo si usa durante lo scontro: deve esserci' : ''}.`).join('\n')).join('\n');
  return `IL BARATRO - PACCHETTO STRATO ${due(n)}, ${r.nome.toUpperCase()} (${r.luogo})

Stesso lavoro di Vessarak: stessa telecamera (40 gradi verso il basso), stessa pittura, stessa famiglia di colori (nero caldo, osso, un solo rosso) con la luce propria del luogo. Un programma legge i file da solo: nomi e misure devono essere esatti. Consegna un solo zip.

IL LUOGO. Se è allegata l'immagine d'insieme approvata di questo strato, seguila per suolo, forme e luce; per soggetti, nomi e misure vale questo testo. NON è un lastricato: niente lastre squadrate, niente file di mattoni, niente fughe regolari.
- Suolo: ${r.ambiente.suolo}.
- Forma: ${r.ambiente.forma}.
- Attorno: ${r.ambiente.intorno}.
- Luce: ${r.ambiente.luce}.

1. FIGURE (${nem.length * 2} file): ${nem.map((x) => x.nome + (x.ruolo === 'capo' ? ' (capo)' : '')).join(', ')}.
${nem.map((x) => `- ${x.nome}: ${descr(x)}.`).join('\n')}
Due file per ognuna: ${nem.map((x) => `${x.id}-fronte.png e ${x.id}-retro.png`).join('; ')}.
- PNG 1200x1200, fondo davvero trasparente, nessun alone, nessuna ombra, nessun disco sotto i piedi.
- Figura alta circa 1000 px, intera, punto d'appoggio dei piedi in (600,1100) in tutti i file.
- Di tre quarti, girata verso DESTRA in entrambe le viste. Si vedono la sommità della testa e delle spalle.
- Luce morbida e chiara: volto, mani e arma leggibili quando la figura è alta 60 pixel.
- Piedi vicini, posa ferma, larghezza massima 700 px. Fronte e retro: stesso costume, stessa arma, stessa mano.

2. RITRATTI (${nem.length} file), 1086x1448, sfondo scuro, proporzioni naturali: ${nem.map((x) => x.img + '.png' + (x.img.includes(x.nome.toLowerCase()) ? '' : ` (${x.nome})`)).join(', ')}.

3. SUOLO, PNG 2048x2048, vista perfettamente dall'alto, ripetibile senza giunture, senza luci né ombre dipinte. Soggetto: ${r.pavimento}.
- ${S}-pavimento.png e ${S}-pavimento-rilievo.png (rilievo in grigio, bianco = alto)
- ${S}-pavimento-rotto.png e ${S}-pavimento-rotto-rilievo.png: la stessa superficie, rovinata; i segni grandi e i quattro bordi coincidono con la prima.

4. FONDALE: ${S}-fondale.png, 1920x1080. Il luogo visto da lontano, nella nebbia, con la luce descritta sopra, contrasto basso.

5. OGGETTI 3D: ${S}-oggetti.blend. Blender 4.x, una collezione per oggetto con il nome esatto scritto sotto. 1 unità = 1 casella. Z in alto, base a Z = 0, oggetto centrato, fronte verso -Y. Materiali procedurali, niente immagini esterne, smussi con un solo segmento.
${ogg}
In più, per non vedere sempre gli stessi ingombri: altre TRE coperture da una casella e altre DUE da due caselle, soggetti scelti da te, adatti al luogo e con sagome ben diverse da quelle sopra (una bassa e larga, una alta e stretta, una rotta o rovesciata). Stesse misure massime, alte almeno 0,5. Nomi: ${S}- seguito da una o due parole.

PRIMA DI CONSEGNARE CONTROLLA: trasparenza vera; piedi nello stesso punto; nomi esatti; nessun oggetto fuori misura; nessun testo leggibile; nessun elemento riconoscibile di altri giochi o film. Poi fermati.
`;
}

const nomeAmbiente = (n) => `ambiente-${due(n)}-${RICETTE[n - 1].nome.toLowerCase().replace(/ /g, '-')}.png`;
/* le immagini d'insieme: servono a scegliere e a guidare i pacchetti, l'importatore non le monta */
function ambienti() {
  const primi = [3, 5, 11], uno = (n) => {
    const { nome, luogo, ambiente: a } = RICETTE[n - 1];
    return `${nomeAmbiente(n)} - ${nome.toUpperCase()}, ${luogo}\n- Suolo: ${a.suolo}.\n- Forma: ${a.forma}.\n- Attorno: ${a.intorno}.\n- Luce: ${a.luce}.`;
  };
  const resto = [4, 6, 7, 8, 9, 10, 12];
  return `IL BARATRO - AMBIENTAZIONI DEGLI SCONTRI, IMMAGINI D'INSIEME

Gioco di ruolo dark fantasy a turni, visto dall'alto su una griglia. Oggi tutti i luoghi sembrano la stessa stanza di pietra con una luce diversa. Voglio dieci luoghi che si riconoscano anche in bianco e nero, dalla sola sagoma: cambiano il suolo, la forma del terreno, il rilievo, l'acqua, le piante e quello che c'è attorno. Cambiare solo colore o luce è un errore.

LE TRE IMMAGINI ALLEGATE
1. griglia-vuota.png: l'inquadratura. Stessa telecamera, stessa inclinazione, campo nello stesso punto e grande uguale. Le sagome chiare danno la scala di una persona: non disegnarle.
2. haldrim-riferimento.png: un luogo già fatto. Prendi SOLO la qualità dei materiali, la scala degli oggetti e come la luce cade. NON copiare il pavimento di lastre, le casse, i barili, i lampioni né la tinta arancione: appartengono a quel luogo.
3. riferimento-stile.png: l'atmosfera generale. Ignora scritte, volti e pulsanti.

REGOLE PER OGNI IMMAGINE
- Un file per luogo, orizzontale 1536x1024. Mai più luoghi nella stessa immagine.
- Luogo vuoto: nessuna persona, nessun mostro, nessun testo, nessuna interfaccia, nessun cerchio o casella colorata.
- Campo di 12 x 9 caselle. La griglia si vede appena, come un filo chiaro sottile appoggiato sul suolo.
- Dove si cammina il suolo è a un'unica altezza e abbastanza calmo da leggere una figura alta 60 pixel. I dislivelli forti stanno attorno, sotto e oltre il bordo, oppure nei buchi.
- Dentro il campo: da 6 a 9 ingombri bassi, alti al massimo quanto una persona, e una o due zone dove non si cammina (vuoto, acqua o altro, secondo il luogo). Almeno due strade larghe due caselle tra il lato sinistro e il destro.
- Le cose altissime solo dietro o ai lati, mai davanti: non coprono il campo.
- Realistico e materico, come una miniatura costruita a mano e fotografata. Fondo quasi nero, tinte spente, rosso acceso quasi assente. Ogni luogo ha una sola fonte di luce principale, la sua.
- VIETATO in tutti e dieci: lastre squadrate, mattoni, ciottolato, piastrelle, bordo del campo dritto come un tavolo.
- Idee tue originali, nessun elemento riconoscibile di altri giochi, film o libri. Niente sangue, corpi o torture in vista.

PRIMO GIRO, tre immagini, i luoghi più lontani tra loro:

${primi.map(uno).join('\n\n')}

Dopo queste tre FERMATI. Mettile accanto e controlla: tolto il colore, si distinguono ancora? Se due hanno la stessa sagoma o lo stesso suolo, rifai la peggiore. Poi aspetta il mio parere.

SECONDO GIRO, solo quando scrivo «continua». Fanne tre, fermati, poi le altre, con lo stesso controllo rispetto a tutte quelle già fatte:

${resto.map(uno).join('\n\n')}

Per ora SOLO queste immagini: niente oggetti 3D, niente texture, niente zip. I pezzi da montare te li chiedo dopo, un luogo alla volta, partendo dall'immagine che avrò approvato.
`;
}

if (require.main === module) {
  const a = process.argv.slice(2);
  if (a[0] === '--prompt') console.log(prompt(+a[1]));
  else if (a[0] === '--ambienti') console.log(ambienti());
  else {
    const E = elenco();
    if (a[0] === '--json') console.log(JSON.stringify(E));
    else {
      const g = {};
      for (const v of E.voci) { const q = (g[v.gruppo] = g[v.gruppo] || { fatto: 0, vecchio: 0, manca: 0, no: [] }); q[v.stato]++; if (v.stato !== 'fatto') q.no.push(v.id + (v.stato === 'vecchio' ? ' (vecchio stile)' : '')); }
      for (const [n, q] of Object.entries(g)) {
        console.log(`${n}: ${q.fatto} pronti, ${q.vecchio} in vecchio stile, ${q.manca} mancanti`);
        if (a[0] === '--tutto' && q.no.length) console.log('  ' + q.no.join('\n  '));
      }
    }
  }
}
module.exports = { elenco, prompt, ambienti, USI, RICETTE };
