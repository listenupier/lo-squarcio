#!/usr/bin/env node
'use strict';
/* Scrive docs/fonte-di-verita/04-catalogo.md leggendo i dati veri del gioco. Uso: node scripts/catalogo-fonte.js
   Il file non si corregge a mano: si cambiano i dati e si rilancia (test/catalogo-fonte.test.js controlla che sia aggiornato). */
const path = require('node:path'), fs = require('node:fs');
const R = (f) => require(path.join(__dirname, '..', 'js', f));
const DOVE = path.join(__dirname, '..', 'docs', 'fonte-di-verita', '04-catalogo.md');

function testo() {
  const D = R('dnd5e/data5e.js'), ST = R('dnd5e/strade5e.js').STRADE, SP = R('dnd5e/armi-speciali5e.js'), RE = R('dnd5e/reperti5e.js').REPERTI;
  const NE = R('dnd5e/nemici-v2.js').NEMICI, DO = R('dnd5e/doni5e.js').DONI, AL = R('dnd5e/albero5e.js'), SA = R('dnd5e/sanita5e.js');
  const OG = R('data.js').OGGETTI, CO = R('codice5e.js');
  const v = Object.values, pulito = (s) => String(s == null ? '' : s).replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
  const riga = (...c) => `| ${c.map(pulito).join(' | ')} |`, tab = (testa, righe) => [riga(...testa), riga(...testa.map(() => '---')), ...righe].join('\n');
  const dado = (d) => `${d[0]}d${d[1]}${d[2] ? (d[2] > 0 ? '+' : '') + d[2] : ''}`;
  const armi = v(D.ARMI), magie = v(D.INCANTESIMI), nemici = v(NE), speciali = Object.entries(SP.SPECIALI);
  const strati = D.STRATI_LUCE.map((x) => x.nome), rar = ['', '', 'epica', 'mitica', 'leggendaria'];
  const fuori = [];
  const p = (...x) => fuori.push(...x, '');
  p('# 04 · Catalogo di ciò che è nel gioco', 'Generato da `node scripts/catalogo-fonte.js`: non correggere a mano. Dice che cosa ESISTE nei dati, non che cosa Pietro ha approvato: per quello vedi `03-regole-e-sistemi.md`.');
  p('## Conti', tab(['Voce', 'Nel gioco', 'Obiettivo indicativo (piano del 30 dicembre, proposta)'], [
    riga('Razze', v(D.RAZZE).length, '21 (Pietro, 24 dicembre)'), riga('Classi', v(D.CLASSI).length, '15 (Pietro, 24 dicembre)'), riga('Strade di classe', v(ST).length, 'almeno due per classe'),
    riga('Origini', D.BACKGROUND.length, '6'), riga('Abilità speciali', DO.length, '-'), riga('Armi comuni', armi.length, '120 in tutto'),
    riga('Armi e difese speciali', `${speciali.length}, di cui ${SP.PRONTE.length} accese`, '-'), riga('Difese comuni', v(D.ARMATURE).length, '90'), riga('Magie', magie.length, '150'), riga('Reperti', v(RE).length, '-'),
    riga('Nodi dell\'albero', v(AL.TUTTI).length, '-'), riga('Nemici e capi', nemici.length, '48 più i 2 capi finali'), riga('Oggetti della campagna', Object.keys(OG).length, '80 consumabili, 80 accessori')]));
  p('## Razze', tab(['Razza', 'Passi', 'Tratti'], v(D.RAZZE).map((r) => riga(r.nome, r.vel, r.tratti.map((t) => `${t.nome}: ${t.desc}`).join(' ')))));
  p('## Classi e strade', tab(['Classe', 'Dado Vita', 'Magia', 'Strade dal livello 3'], v(D.CLASSI).map((c) => riga(c.nome, 'd' + c.dv, c.incantatore || 'no', v(ST).filter((s) => s.classe === c.id).map((s) => `${s.nome} (${s.breve})`).join(' ')))));
  p('## Origini', tab(['Origine', 'Posizione', 'Testo'], D.BACKGROUND.map((b) => riga(b.nome, b.posizione, b.desc))));
  p('## Abilità speciali', tab(['Nome', 'Effetto'], DO.map((d) => riga(d.nome, d.desc))));
  p('## Magie', tab(['Livello', 'Nomi'], [...new Set(magie.map((m) => m.livello))].sort((a, b) => a - b).map((l) => riga(l || 'trucchetti', magie.filter((m) => m.livello === l).map((m) => m.nome).sort((a, b) => a.localeCompare(b, 'it')).join(', ')))));
  p('## Armi comuni', tab(['Arma', 'Danno', 'Tratto'], armi.map((a) => riga(a.nome, `${dado(a.danno)} ${a.dannoTipo}`, a.tratto ? `${a.tratto.n}: ${a.tratto.t}` : ''))));
  p('## Difese comuni', tab(['Difesa', 'Tipo', 'Base', 'Tratto'], v(D.ARMATURE).map((a) => riga(a.nome, a.tipo, a.caBase || a.bonus || '', a.tratto ? `${a.tratto.pregio || ''} ${a.tratto.difetto || ''}` : ''))));
  p('## Armi e difese speciali', tab(['Nome', 'Rarità', 'Per chi', 'Accesa'], speciali.map(([id, s]) => riga(s.n, rar[s.rar] || s.rar, s.per ? Object.values(s.per).flat().join(', ') : s.strato != null ? strati[s.strato] : '', SP.PRONTE.includes(id) ? 'sì' : 'no'))));
  p('## Reperti (al massimo tre addosso)', tab(['Reperto', 'Effetto'], v(RE).map((r) => riga(r.n, r.t))));
  p('## Nemici', tab(['Strato', 'Gregari', 'Capo'], strati.map((n, i) => { const q = nemici.filter((m) => m.strato === i), c = (m) => `${m.nome} (GS ${m.cr})`; return riga(`${i + 1} ${n}`, q.filter((m) => !['capo', 'boss'].includes(m.ruolo)).map(c).join(', '), q.filter((m) => ['capo', 'boss'].includes(m.ruolo)).map(c).join(', ')); })));
  p('## Follie', `Temporanee: ${SA.FOLLIE_TEMPORANEE.map((f) => f.nome).join('; ')}. Permanenti: ${SA.FOLLIE_INDEFINITE.map((f) => f.nome).join('; ')}.`);
  return fuori.join('\n').trimEnd() + '\n';
}
module.exports = { testo, DOVE };
if (require.main === module) { fs.writeFileSync(DOVE, testo()); console.log('scritto', DOVE); }
