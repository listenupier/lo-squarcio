import test from 'node:test';import assert from 'node:assert/strict';import fs from 'fs';
import {initializeTestEnvironment as I,assertFails as no,assertSucceeds as si} from '@firebase/rules-unit-testing';
import {doc,getDoc,getDocs,setDoc,updateDoc,deleteDoc,writeBatch,collection,query,where,arrayUnion,arrayRemove} from 'firebase/firestore';
const env=await I({projectId:'demo-baratro',firestore:{rules:fs.readFileSync(process.env.REGOLE,'utf8'),host:'127.0.0.1',port:8085}});
const di=u=>(u?env.authenticatedContext(u):env.unauthenticatedContext()).firestore();
const ID='a'.repeat(20),P=(m,x={})=>({membri:m,nome:'Giovedì',cap:2,finita:false,eroi:[],code:'K7QX',t:1,rev:1,...x});
const crea=(u,id=ID,m=[u],x)=>{const d=di(u),b=writeBatch(d);b.set(doc(d,'partite',id),P(m,x));b.set(doc(d,'stati',id),{s:'{}',t:1});return b.commit()};
const siedi=u=>updateDoc(doc(di(u),'partite',ID),{membri:arrayUnion(u)});
test.beforeEach(()=>env.clearFirestore());test.after(()=>env.cleanup());
test('chi crea legge; estranei e non entrati no, né scheda né stato né elenco altrui',async()=>{
 await si(crea('anna'));await si(getDoc(doc(di('anna'),'stati',ID)));
 for(const u of ['zoe',null]){const d=di(u);await no(getDoc(doc(d,'partite',ID)));await no(getDoc(doc(d,'stati',ID)));await no(getDocs(collection(d,'partite')));await no(getDocs(collection(d,'stati')));await no(getDocs(query(collection(d,'partite'),where('membri','array-contains','anna'))));await no(setDoc(doc(d,'stati',ID),{s:'x',t:2}));await no(deleteDoc(doc(d,'partite',ID)))}
 const q=await si(getDocs(query(collection(di('anna'),'partite'),where('membri','array-contains','anna'))));assert.equal(q.size,1)});
test('chi conosce l\'id si siede e poi legge e salva',async()=>{await crea('anna');await si(siedi('bruno'));await si(getDoc(doc(di('bruno'),'stati',ID)));
 const d=di('bruno'),b=writeBatch(d);b.update(doc(d,'partite',ID),{cap:3,t:5});b.set(doc(d,'stati',ID),{s:'{"a":1}',t:5});await si(b.commit());await si(getDoc(doc(di('anna'),'stati',ID)))});
test('sedendosi non si tocca altro e non si fa entrare o uscire nessuno',async()=>{await crea('anna');const z=doc(di('zoe'),'partite',ID);
 await no(updateDoc(z,{membri:arrayUnion('zoe'),nome:'mia'}));await no(updateDoc(z,{membri:['zoe']}));await no(updateDoc(z,{membri:arrayUnion('zoe','leo')}));await no(updateDoc(z,{membri:arrayUnion('leo')}));
 await siedi('bruno');const b=doc(di('bruno'),'partite',ID);await no(updateDoc(b,{membri:arrayRemove('anna')}));await no(updateDoc(b,{membri:arrayUnion('leo')}));await no(deleteDoc(b));await si(updateDoc(b,{membri:arrayRemove('bruno')}));await no(getDoc(doc(di('bruno'),'stati',ID)))});
test('creazione: solo per sé, id lungo, niente campi strani, niente stato orfano',async()=>{await no(crea('zoe',ID,['anna']));await no(crea('zoe',ID,['zoe','anna']));await no(crea('zoe','corto'));await no(crea('zoe',ID,['zoe'],{admin:true}));await no(setDoc(doc(di('zoe'),'stati',ID),{s:'x',t:1}))});
test('l\'ultimo seduto può cancellare tutto',async()=>{await crea('anna');const d=di('anna'),b=writeBatch(d);b.delete(doc(d,'stati',ID));b.delete(doc(d,'partite',ID));await si(b.commit())});
test('profilo: solo il proprio',async()=>{await si(setDoc(doc(di('anna'),'profili','anna'),{dev:'abc'}));await no(getDoc(doc(di('zoe'),'profili','anna')));await no(setDoc(doc(di('zoe'),'profili','anna'),{dev:'z'}));await no(setDoc(doc(di('anna'),'profili','anna'),{dev:'a',x:1}));await no(getDocs(collection(di('anna'),'profili')))});
test('il resto del database è chiuso',async()=>{await no(getDoc(doc(di('anna'),'altro','x')));await no(setDoc(doc(di('anna'),'altro','x'),{a:1}))});
