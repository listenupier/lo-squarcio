'use strict';
const test=require('node:test'),assert=require('node:assert');
const L5=require('../js/scontro5e-live.js');
test('da solo le classi fragili trovano nemici più deboli già dal primo strato; in gruppo no',()=>{
 for(const c of ['chierico','mago','warlock','stregone','bardo','monaco']){const t=L5.tempra(0,1,false,c);assert.ok(t.vita<1&&t.danno<1,c);const g=L5.tempra(0,2,false,[c,'guerriero']);assert.ok(g.vita>t.vita&&g.vita>=.8&&g.vita<=1,c)}
 {const t=L5.tempra(5,3,false,['mago','chierico','warlock']),u=L5.tempra(5,3,false,['mago','chierico','guerriero']);assert.ok(t.vita<1&&t.danno<1,'tutti fragili');assert.ok(u.vita>t.vita&&u.danno>t.danno,'uno che regge cambia tutto');const v=L5.tempra(5,3,false,['guerriero','chierico','ladro']);assert.ok(v.vita>1.15&&v.danno>1.2,'gruppo misto: nemici pieni')}
 assert.deepEqual(L5.tempra(0,1,false,'guerriero'),{vita:1,danno:1});
});
