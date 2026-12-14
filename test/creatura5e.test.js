const test = require('node:test');
const assert = require('node:assert/strict');

const D5 = require('../js/dnd5e/data5e.js');
const R = require('../js/dnd5e/rules5e.js');
const BR = require('../js/dnd5e/bridge.js');
const CR = require('../js/dnd5e/creatura5e.js');

test('daPg da archetipo muro: CA, velocità, scurovisione e attacco con ascia', () => {
  const pg = R.creaDaArchetipo('muro', { id: 'pg_muro' });
  const c = CR.daPg(pg, { x: 1, y: 2 });
  assert.equal(c.lato, 'pg');
  assert.equal(c.id, 'pg_muro');
  assert.equal(c.x, 1);
  assert.equal(c.y, 2);
  assert.equal(c.ca, 18);
  assert.equal(c.vel, 6);
  assert.equal(c.scurovisione, 12);
  assert.equal(c.hp, pg.hp);
  assert.equal(c.hpMax, pg.hpMax);
  assert.equal(c.hpTemp, 0);
  assert.equal(c.stato, 'attivo');
  assert.equal(c.taglia, 'media');
  assert.equal(c.ref, pg);
  const a = c.attacchi[0];
  assert.equal(a.tipo, 'mischia');
  assert.equal(a.bonus, 5);
  assert.deepEqual(a.danno, [1, 8, 3]);
  assert.equal(a.portata, 1);
  assert.equal(a.tipoDanno, 'tagliente');
});

test('daPg da archetipo ombra: arco corto con gittata in quadretti', () => {
  const pg = R.creaDaArchetipo('ombra', { id: 'pg_ombra' });
  const c = CR.daPg(pg, { x: 0, y: 0 });
  const arco = c.attacchi.find((a) => a.id === 'arco_corto');
  assert.ok(arco);
  assert.equal(arco.tipo, 'distanza');
  assert.deepEqual(arco.gittata, [16, 64]);
  assert.equal(arco.bonus, 5);
  const stocco = c.attacchi.find((a) => a.id === 'stocco');
  assert.equal(stocco.bonus, 5); // accurata: DES 17
  assert.equal(c.scurovisione, 0);
});

test('data5e: le armi a distanza e da lancio hanno la gittata', () => {
  assert.deepEqual(D5.ARMI.pugnale.gittata, [4, 12]);
  assert.deepEqual(D5.ARMI.giavellotto.gittata, [6, 24]);
  assert.deepEqual(D5.ARMI.arco_lungo.gittata, [30, 120]);
  assert.deepEqual(D5.ARMI.balestra_pesante.gittata, [20, 80]);
  assert.equal(D5.ARMI.spadone.gittata, undefined);
});

test('daMostro copia CA, PF e attacchi da una scheda del ponte', () => {
  const scheda = BR.convertiMostroLegacy({ n: 'Topo di sentina', s: 0, vita: 8, atk: 2, dif: 10, danno: [1, 4, 1] }, 0);
  const m = CR.daMostro(scheda, { x: 5, y: 3 }, 'm1');
  assert.equal(m.lato, 'mostri');
  assert.equal(m.id, 'm1');
  assert.equal(m.ca, 10);
  assert.equal(m.hp, 8);
  assert.equal(m.hpMax, 8);
  assert.equal(m.vel, 6);
  assert.equal(m.scurovisione, 12);
  assert.equal(m.attacchi[0].bonus, 2);
  assert.deepEqual(m.attacchi[0].danno, [1, 4, 1]);
  assert.equal(m.attacchi[0].tipo, 'mischia');
  assert.equal(m.attacchi[0].portata, 1);
  assert.deepEqual(m.resistenze, []);
});

test('attacchiPerAzione segue Attacco Extra 5.2', () => {
  const lv = (classe, livello) => CR.attacchiPerAzione({ lato: 'pg', classe, livello });
  assert.equal(lv('guerriero', 4), 1);
  assert.equal(lv('guerriero', 5), 2);
  assert.equal(lv('guerriero', 11), 3);
  assert.equal(lv('guerriero', 20), 4);
  assert.equal(lv('paladino', 5), 2);
  assert.equal(lv('monaco', 5), 2);
  assert.equal(lv('ladro', 5), 1);
  assert.equal(lv('mago', 20), 1);
  assert.equal(CR.attacchiPerAzione({ lato: 'mostri', multiattacco: 2 }), 2);
  assert.equal(CR.attacchiPerAzione({ lato: 'mostri' }), 1);
});
