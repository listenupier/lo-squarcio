'use strict';
const test=require('node:test'),assert=require('node:assert');
const L5=require('../js/scontro5e-live.js');
test('da solo le classi fragili trovano nemici più deboli già dal primo strato; in gruppo no',()=>{
 for(const c of ['chierico','mago','warlock','stregone','bardo','monaco']){const t=L5.tempra(0,1,false,c);assert.ok(t.vita<1&&t.danno<1,c);assert.deepEqual(L5.tempra(0,2,false,[c,'guerriero']),{vita:1,danno:1})}
 {const t=L5.tempra(5,3,false,['mago','chierico','warlock']),u=L5.tempra(5,3,false,['mago','chierico','guerriero']);assert.ok(t.vita<1&&t.danno<1,'tutti fragili');assert.ok(u.vita>1&&u.danno>1,'basta uno che regge')}
 assert.deepEqual(L5.tempra(0,1,false,'guerriero'),{vita:1,danno:1});
});
