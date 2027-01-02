const test = require('node:test');
const assert = require('node:assert/strict');

globalThis.SQ_DATA = require('../js/data.js');
const MG = require('../js/dnd5e/magia5e.js');
const CB = require('../js/dnd5e/combat5e.js');
const CR = require('../js/dnd5e/creatura5e.js');
const R5 = require('../js/dnd5e/rules5e.js');
const MAP = require('../js/mapgen.js');
const CO = require('../js/dnd5e/condizioni5e.js');

const seq = (...v) => { let i = 0; return () => v[Math.min(i++, v.length - 1)]; };
const alto = () => 0.99, basso = () => 0.01;

// Scontro piccolo: un mago (scintilla) e una chierica (corda) contro due mostri vicini
function scenario(rng = () => 0.5, livello = 5) {
  const mappa = MAP.generaStanza({ strato: 0, seed: 3, cols: 10, rows: 8 });
  const libere = [];
  for (let y = 0; y < mappa.rows; y++) for (let x = 0; x < mappa.cols; x++) if (mappa.celle[y][x] === 0) libere.push({ x, y });
  const mago = CR.daPg(R5.creaDaArchetipo('scintilla', { id: 'mago', livello }), libere[0]);
  const chier = CR.daPg(R5.creaDaArchetipo('corda', { id: 'chi', livello }), libere[1]);
  const mk = (id, p) => CR.daMostro({ id: 'x', nome: id, ca: 5, hp: 40, maxHp: 40, stats: { FOR: 10, DES: 10, COS: 10, INT: 10, SAG: 10, CAR: 10 },
    attacchi: [{ nome: 'morso', bonus: 3, danno: [1, 4, 0] }], cr: 1 }, p, id);
  const m1 = mk('m1', libere[3]), m2 = mk('m2', libere[4]);
  const s = CB.creaScontro({ mappa, creature: [mago, chier, m1, m2], rng });
  // il turno parte da chi vogliamo
  s.idx = s.ordine.indexOf('mago');
  CB.azione(s, { tipo: 'schivata' }, { rng }); // non serve: ripristiniamo il turno a mano
  s.idx = s.ordine.indexOf('mago');
  s.turno = { movimento: 6, azione: true, bonus: true, attacchiRimasti: 1 };
  return { s, mago, chier, m1, m2, mappa };
}
const vicini = (a, b) => { b.x = a.x + 1; b.y = a.y; };

test('slot per classe e livello (numeri 5e)', () => {
  assert.deepEqual(MG.slotsMassimi('mago', 1), { 1: 2 });
  assert.deepEqual(MG.slotsMassimi('mago', 5), { 1: 4, 2: 3, 3: 2 });
  assert.deepEqual(MG.slotsMassimi('paladino', 1), { 1: 2 });
  assert.deepEqual(MG.slotsMassimi('paladino', 5), { 1: 4, 2: 2 });
  assert.deepEqual(MG.slotsMassimi('warlock', 5), { 3: 2 });
  assert.deepEqual(MG.slotsMassimi('guerriero', 9), {});
  assert.deepEqual(MG.slotsMassimi('mago', 20), { 1: 4, 2: 3, 3: 3, 4: 3, 5: 3, 6: 2, 7: 2, 8: 1, 9: 1 });
});

test('la creatura PG porta incantesimi e slot', () => {
  const { mago } = scenario();
  assert.ok(mago.incantesimi.includes('dardo_fuoco'));
  assert.deepEqual(mago.slot, { 1: 4, 2: 3, 3: 2 });
});

test('trucchetto di attacco: nessuno slot, danno scalato al livello 5', () => {
  const { s, mago, m1 } = scenario(alto);
  vicini(mago, m1);
  const hp0 = m1.hp;
  const r = CB.azione(s, { tipo: 'incantesimo', id: 'dardo_fuoco', bersaglio: 'm1' }, { rng: alto });
  assert.equal(r.ok, true, r.errore);
  assert.deepEqual(mago.slot, { 1: 4, 2: 3, 3: 2 });
  assert.ok(m1.hp < hp0, 'ha subito danni');
  assert.equal(s.turno.azione, false);
});

test('incantesimo di livello 1 consuma uno slot; senza slot non si lancia', () => {
  const { s, mago, m1 } = scenario(alto);
  mago.slot = { 1: 1 };
  vicini(mago, m1);
  assert.equal(CB.azione(s, { tipo: 'incantesimo', id: 'dardo_incantato', bersaglio: 'm1' }, { rng: alto }).ok, true);
  assert.equal(mago.slot[1], 0);
  s.turno.azione = true;
  mago.slot = {};
  const r = CB.azione(s, { tipo: 'incantesimo', id: 'dardo_incantato', bersaglio: 'm1' }, { rng: alto });
  assert.equal(r.ok, false);
  assert.equal(r.errore, 'niente_slot');
  assert.equal(s.turno.azione, true, 'non paga se fallisce');
});

test('Dardo Incantato non manca mai: 3d4+3', () => {
  const { s, mago, m1 } = scenario(basso);
  vicini(mago, m1);
  CB.azione(s, { tipo: 'incantesimo', id: 'dardo_incantato', bersaglio: 'm1' }, { rng: basso });
  assert.equal(m1.hp, 40 - 6);
});

test('fuori gittata e bersaglio alleato rifiutati', () => {
  const { s, mago, chier, m1 } = scenario();
  m1.x = mago.x + 30;
  assert.equal(CB.azione(s, { tipo: 'incantesimo', id: 'dardo_incantato', bersaglio: 'm1' }, {}).errore, 'fuori_gittata');
  assert.equal(CB.azione(s, { tipo: 'incantesimo', id: 'dardo_incantato', bersaglio: chier.id }, {}).errore, 'bersaglio_non_valido');
  assert.equal(CB.azione(s, { tipo: 'incantesimo', id: 'fireball_finta', bersaglio: 'm1' }, {}).errore, 'incantesimo_sconosciuto');
});

test('incantesimo non ancora scritto non si lancia in silenzio', () => {
  const { s, mago } = scenario();
  mago.incantesimi.push('individuazione_magico');
  assert.equal(CB.azione(s, { tipo: 'incantesimo', id: 'individuazione_magico' }, {}).errore, 'incantesimo_non_disponibile');
});

test('Sonno: salvezza fallita = privo di sensi con concentrazione; se la rompi finisce', () => {
  const { s, mago, m1 } = scenario(basso);
  vicini(mago, m1);
  const r = CB.azione(s, { tipo: 'incantesimo', id: 'sonno', bersaglio: 'm1' }, { rng: basso });
  assert.equal(r.ok, true, r.errore);
  assert.ok(CO.ha(m1, 'privo_di_sensi'));
  assert.ok(mago.concentrazione);
  MG.rompiConcentrazione(s, mago);
  assert.ok(!CO.ha(m1, 'privo_di_sensi'));
});

test('Sonno: salvezza riuscita non fa nulla', () => {
  const { s, mago, m1 } = scenario(alto);
  vicini(mago, m1);
  CB.azione(s, { tipo: 'incantesimo', id: 'sonno', bersaglio: 'm1' }, { rng: alto });
  assert.ok(!CO.ha(m1, 'privo_di_sensi'));
});

test('Cura Ferite cura un alleato e rialza chi è a 0 PF', () => {
  const { s, chier, mago } = scenario(alto);
  s.idx = s.ordine.indexOf('chi');
  s.turno = { movimento: 6, azione: true, bonus: true, attacchiRimasti: 1 };
  mago.x = chier.x + 1; mago.y = chier.y;
  mago.hp = 0; mago.stato = 'privo_di_sensi';
  const r = CB.azione(s, { tipo: 'incantesimo', id: 'cura_ferite', bersaglio: 'mago' }, { rng: alto });
  assert.equal(r.ok, true, r.errore);
  assert.ok(mago.hp > 0);
  assert.equal(mago.stato, 'attivo');
});

test('Fiamma Sacra: TS Destrezza, ignora la copertura', () => {
  const { s, chier, m1 } = scenario(basso);
  s.idx = s.ordine.indexOf('chi');
  s.turno = { movimento: 6, azione: true, bonus: true, attacchiRimasti: 1 };
  m1.x = chier.x + 2; m1.y = chier.y;
  const hp0 = m1.hp;
  const r = CB.azione(s, { tipo: 'incantesimo', id: 'fiamma_sacra', bersaglio: 'm1' }, { rng: basso });
  assert.equal(r.ok, true, r.errore);
  assert.ok(m1.hp < hp0);
});

test('elenco per l\'interfaccia: stati e motivi', () => {
  const { s, mago } = scenario();
  const e = MG.elenco(s, mago);
  const d = e.find((x) => x.id === 'dardo_fuoco');
  assert.equal(d.ok, true);
  assert.equal(e.find((x) => x.id === 'raggio_gelo').ok, true);
  s.turno.azione = false;
  assert.equal(MG.elenco(s, mago).find((x) => x.id === 'dardo_fuoco').motivo, 'azione');
});

test('lo stato con slot e incantesimi si serializza e si clona', () => {
  const { s } = scenario();
  assert.doesNotThrow(() => structuredClone(JSON.parse(JSON.stringify(s))));
});

test('riposo e tempio ripristinano gli slot dei PG 5e', () => {
  const SQ = require('../js/rules.js');
  const p = R5.creaDaArchetipo('scintilla', { id: 'm', owner: 'd', livello: 5 });
  p.v5e = true;
  p.slot = { 1: 0, 2: 0, 3: 0 };
  SQ.slotRipristina(p, 0.5);
  assert.deepEqual(p.slot, { 1: 2, 2: 2, 3: 1 });
  SQ.slotRipristina(p, 1);
  assert.deepEqual(p.slot, { 1: 4, 2: 3, 3: 2 });
});

test('perdere la concentrazione toglie gli effetti; slot del client limitati; patto = riposo completo', () => {
  const { s, mago, m1 } = scenario(basso);
  vicini(mago, m1);
  CB.azione(s, { tipo: 'incantesimo', id: 'sonno', bersaglio: 'm1' }, { rng: basso });
  assert.ok(CO.ha(m1, 'privo_di_sensi'));
  mago.concentrazione = null; // es. incapacitato o SAN 0
  MG.ripulisci(s);
  assert.ok(!CO.ha(m1, 'privo_di_sensi'));
  const SQ = require('../js/rules.js');
  const p = R5.creaDaArchetipo('scintilla', { id: 'z', owner: 'd', livello: 1 });
  p.v5e = true; p.gilda = 'cavatore'; p.genere = 'm'; p.zaino = []; p.slot = { 1: 9, 9: 9 };
  const S = SQ.nuovaCampagna('T');
  SQ.applica(S, { type: 'unisci', pg: p }, { dev: 'd' });
  assert.deepEqual(S.pgs.z.slot, { 1: 2 });
  const w = R5.creaDaArchetipo('segnato', { id: 'w', owner: 'd', livello: 5 });
  w.v5e = true; w.slot = { 3: 0 };
  SQ.slotRipristina(w, 0.5);
  assert.deepEqual(w.slot, { 3: 2 });
});

for(const [id,classe] of [['filo_vitale','chierico'],['ago_sale','mago'],['rintocco','mago']]){
 test(id+' dalla selezione al combattimento con ricarica',()=>{
  const CZ=require('../js/dnd5e/creazione5e.js')
  const d=CZ.dotazione(classe,{incantesimi:[id]})
  assert.ok(d.incantesimi.includes(id))
  const pg=R5.creaPg({...d,classe,razza:'umano',livello:1,id:'prova',nome:'Luce'})
  const eroe=CR.daPg(JSON.parse(JSON.stringify(pg)),{x:2,y:2})
  const {m1,mappa}=scenario(alto,1)
  Object.assign(m1,{x:3,y:2})
  const s=CB.creaScontro({mappa,creature:[eroe,m1],rng:seq(.99,.01)})
  assert.equal(CB.attivo(s).id,'prova')
  const h=m1.hp,slot=eroe.slot[1]
  eroe.hp=1
  const cura=id==='filo_vitale'
  const r=CB.azione(s,{tipo:'incantesimo',id,bersaglio:cura?'prova':'m1'},{rng:alto})
  assert.ok(r.ok,r.errore)
  assert.equal(eroe.slot[1],slot-(id==='ago_sale'?0:1))
  assert.equal(s.turno.azione,false)
  if(cura)assert.ok(eroe.hp>1&&eroe.hp<=eroe.hpMax)
  else assert.ok(m1.hp<h)
 })
}
