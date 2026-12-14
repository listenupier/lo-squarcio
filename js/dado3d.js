/* Baratro — d20 3D leggero su canvas 2D (icosaedro con prospettiva, nessuna dipendenza).
   Il dado atterra con la faccia del risultato rivolta verso chi guarda. */
(function(root){
const P=(1+Math.sqrt(5))/2;
const V=[[-1,P,0],[1,P,0],[-1,-P,0],[1,-P,0],[0,-1,P],[0,1,P],[0,-1,-P],[0,1,-P],[P,0,-1],[P,0,1],[-P,0,-1],[-P,0,1]].map(v=>{const l=Math.hypot(...v);return v.map(x=>x/l)});
const F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
const norm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cen=f=>norm(f.map(i=>V[i]).reduce((s,v)=>[s[0]+v[0],s[1]+v[1],s[2]+v[2]],[0,0,0]));
const qMul=(a,b)=>[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]];
const qAx=(ax,ang)=>{const s=Math.sin(ang/2),a=norm(ax);return [Math.cos(ang/2),a[0]*s,a[1]*s,a[2]*s]};
const qRot=(q,v)=>{const [w,x,y,z]=q,u=[x,y,z],c=cross(u,v),c2=cross(u,c);return [v[0]+2*(w*c[0]+c2[0]),v[1]+2*(w*c[1]+c2[1]),v[2]+2*(w*c[2]+c2[2])]};
/* rotazione minima che porta a su b */
const qFromTo=(a,b)=>{const d=dot(a,b);if(d>.9999)return [1,0,0,0];if(d<-.9999)return qAx([1,0,0],Math.PI);const c=cross(a,b),q=[1+d,c[0],c[1],c[2]],l=Math.hypot(...q);return q.map(x=>x/l)};
/* faccia n-1 (ordine fisso) → faccia che mostrerà il numero */
const faccia=n=>(Math.max(1,Math.min(20,n|0))-1);
const ease=t=>1-Math.pow(1-t,3);
const ridotto=()=>Boolean(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches);
/* arresto: un piccolo salto con schiacciamento, poi fermo */
const ASSESTA_MS=220;
const assesto=()=>[{transform:'none'},{transform:'translateY(-7px) scale(1.03,.97)',offset:.35},{transform:'translateY(0px) scale(.98,1.02)',offset:.7},{transform:'none'}];
const D3={
 ASSESTA_MS,assesto,ridotto,
 html:n=>`<canvas class="d3" width="260" height="260" data-n="${n|0}" aria-label="d20: ${n|0}" role="img"></canvas>`,
 anima(cv,ms=1500){
  if(!cv||!cv.getContext)return;const n=+cv.dataset.n||1,ctx=cv.getContext('2d'),W=cv.width,R=W*.36;
  const fi=faccia(n),front=qFromTo(cen(F[fi]),[0,0,1]);
  const ax=norm([Math.random()-.5,Math.random()-.5,Math.random()-.5+.2]),turns=2.5+Math.random();
  const t0=performance.now();
  const draw=q=>{
   ctx.clearRect(0,0,W,W);
   const pts=V.map(v=>{const r=qRot(q,v),z=r[2]+3.2;return {x:W/2+r[0]*R*3.2/z,y:W/2-r[1]*R*3.2/z,z:r[2]}});
   const fs=F.map((f,i)=>{const c=qRot(q,cen(f)),a=f.map(k=>pts[k]);return {i,f,c,a,z:c[2]}}).sort((a,b)=>a.z-b.z);
   for(const s of fs){
    if(s.z<-.15)continue;
    ctx.beginPath();s.a.forEach((p,j)=>j?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();
    const lum=Math.max(0,Math.min(1,.35+.5*(s.c[2])+.2*s.c[1]));
    ctx.fillStyle=`rgb(${Math.round(70+150*lum)},${Math.round(62+140*lum)},${Math.round(52+120*lum)})`;ctx.fill();
    ctx.lineWidth=2;ctx.strokeStyle='#14100c';ctx.lineJoin='round';ctx.stroke();
    if(s.z>.35){const cx=(s.a[0].x+s.a[1].x+s.a[2].x)/3,cy=(s.a[0].y+s.a[1].y+s.a[2].y)/3;
     ctx.save();ctx.translate(cx,cy);ctx.scale(s.z,1);ctx.fillStyle='#2a0d10';ctx.font=`800 ${Math.round(W*.14)}px "Grenze Gotisch",serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(s.i===fi?n:(()=>{const m=(s.i*7+3)%20+1;return m===n?21-n:m})()),0,0);ctx.restore()}
   }
  };
  if(ridotto()){draw(front);return} /* niente rotazione: la faccia del risultato, subito */
  const step=now=>{
   const t=Math.min(1,(now-t0)/ms),e=ease(t);
   const q=qMul(qAx(ax,(1-e)*turns*Math.PI*2),front);
   draw(q);
   if(t<1&&cv.isConnected)requestAnimationFrame(step);
   else if(t>=1&&cv.animate)cv.animate(assesto(),{duration:ASSESTA_MS,easing:'cubic-bezier(.2,.8,.3,1)'});
  };
  requestAnimationFrame(step);
 }
};
/* Dado fisico (three.js + cannon-es, libreria MIT 3d-dice/dice-box-threejs, in lib/). Il risultato è deciso dalle regole
   e imposto con la notazione 1d20@N: il dado rotola davvero e si ferma su quel numero. Se qualcosa va storto resta il d20 su canvas. */
let box=null,prova=null;
const carica=()=>new Promise((ok,ko)=>{if(root['dice-box-threejs'])return ok();const sc=document.createElement('script');sc.src='lib/dice-box-threejs.umd.js';sc.onload=ok;sc.onerror=ko;document.head.appendChild(sc)});
D3.fisico=async n=>{
 try{
  if(ridotto()||!root.WebGLRenderingContext)return false;
  if(!prova)prova=(async()=>{await carica();const M=root['dice-box-threejs'],DB=M.default||M.DiceBox||M;
   let h=document.getElementById('dadi3d');if(!h){h=document.createElement('div');h.id='dadi3d';document.body.appendChild(h)}
   const b=new DB('#dadi3d',{theme_colorset:'white',theme_material:'plastic',shadows:true,sounds:false,theme_surface:'green-felt',light_intensity:.8,strength:1.2});await b.initialize();box=b;return true})();
  await prova;if(!box)return false;
  document.getElementById('dadi3d').classList.add('on');
  await Promise.race([box.roll('1d20@'+(Math.max(1,Math.min(20,n|0)))),new Promise((_,r)=>setTimeout(()=>r('timeout'),4000))]);
  return true;
 }catch(e){prova=null;return false}
};
D3.nascondi=()=>{const h=document.getElementById('dadi3d');if(h){h.classList.remove('on');try{box&&box.clearDice()}catch(e){}}};
root.SQ_DADO3D=D3;
})(this);
