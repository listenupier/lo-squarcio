/* Lo Squarcio — illustrazioni disegnate in codice (SVG). Se esiste img/<nome>.webp viene usata quella. */
(function(root){
const A={};
const IMG=root.SQ_IMG||{}; // mappa nome -> true per le illustrazioni disponibili in img/
let U=0;const uid=p=>p+(U++);
const LUM='#5fe0bf';
/* ---------- sfondi degli strati ---------- */
A.strato=(s,cls='')=>{
 if(IMG['s'+s])return `<img class="${cls}" src="img/s${s}.webp" alt="">`;
 const g=uid('g'),f=uid('f'),c=[['#2d5a47','#0b1713','#7ef0c4'],['#24503a','#08140e','#9be37a'],['#4d4636','#0e0c09','#e8d9a8'],['#3c5563','#0a1118','#bfe3f5'],['#5c4f2c','#110e05','#f0c868'],['#3a1f48','#07030a','#d08cff']][s]||['#333','#000','#fff'];
 let k=`<svg class="${cls}" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient><radialGradient id="${f}" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="${c[2]}" stop-opacity=".35"/><stop offset="1" stop-color="${c[2]}" stop-opacity="0"/></radialGradient></defs><rect width="400" height="240" fill="url(#${g})"/><rect width="400" height="240" fill="url(#${f})"/>`;
 const wall=(x,dir)=>`<path d="M${x} 0 ${Array.from({length:9},(_,i)=>`L${x+dir*(30+((i*37)%23)+i*4)} ${i*30}`).join(' ')} L${x} 240Z" fill="#000" opacity=".55"/>`;
 k+=wall(0,1)+wall(400,-1);
 if(s===0){for(let i=0;i<5;i++){const x=90+i*55;k+=`<line x1="${x}" y1="0" x2="${x+((i%2)?6:-4)}" y2="${120+i*18}" stroke="#d9c9a0" stroke-width="1.2" opacity=".6"/><circle cx="${x+((i%2)?6:-4)}" cy="${124+i*18}" r="5" fill="none" stroke="#d9c9a0" opacity=".6"/>`}
  for(let i=0;i<40;i++)k+=`<circle cx="${(i*53)%400}" cy="${150+(i*29)%90}" r="${1+(i%3)}" fill="${c[2]}" opacity="${.3+(i%4)*.15}"/>`}
 if(s===1){for(let i=0;i<7;i++){const x=40+i*55,h=80+(i*41)%90;k+=`<path d="M${x} 0 Q${x+8} ${h/2} ${x} ${h} M${x} ${h*.5} l-18 18 M${x} ${h*.7} l16 14 M${x} ${h*.35} l14 -6" stroke="#06100a" stroke-width="${6-i%3}" fill="none" stroke-linecap="round"/><ellipse cx="${x}" cy="${h+8}" rx="20" ry="9" fill="#0a1d10"/>`}}
 if(s===2){for(let i=0;i<4;i++){const x=70+i*85;k+=`<path d="M${x} 240 Q${x-8} 120 ${x+40} 60 Q${x+90} 120 ${x+82} 240" fill="none" stroke="#e8dfc5" stroke-width="5" opacity=".28"/>`;for(let j=0;j<6;j++)k+=`<path d="M${x+4} ${220-j*28} q36 -10 74 0" stroke="#e8dfc5" stroke-width="3" fill="none" opacity=".2"/>`}}
 if(s===3){for(let i=0;i<6;i++)k+=`<path d="M0 ${130+i*18} Q100 ${118+i*18} 200 ${132+i*18} T400 ${128+i*18} V240 H0Z" fill="#cfe6f2" opacity=".07"/>`;k+=`<path d="M250 200 q20 -40 50 -30 q-10 20 10 40" fill="#000" opacity=".5"/>`}
 if(s===4){for(let i=0;i<5;i++){const x=40+i*75,h=90+(i*53)%70;k+=`<rect x="${x}" y="${240-h}" width="44" height="${h}" fill="#000" opacity=".5"/><path d="M${x} ${240-h} l22 -24 l22 24" fill="#000" opacity=".5"/><path d="M${x+14} ${250-h} q8 -16 16 0 v10 h-16z" fill="${c[2]}" opacity=".35"/>`}}
 if(s===5){for(let i=0;i<7;i++)k+=`<ellipse cx="200" cy="140" rx="${20+i*28}" ry="${10+i*15}" fill="none" stroke="${c[2]}" opacity="${.35-i*.04}"/>`;k+=`<ellipse cx="200" cy="140" rx="14" ry="7" fill="#000"/><circle cx="200" cy="140" r="3" fill="${c[2]}"/>`}
 return k+'</svg>';
};
/* ---------- mostri: archetipi silhouette con occhi che brillano e luce di taglio ---------- */
const FORMA={ratto:'ratto',ladro:'umanoide',cordaio:'impiccato',scimmia:'scimmia',falco:'volatile',madre:'albero',corista:'tunica',ossario:'ossa',tessitore:'tessitore',medusa:'medusa',pescatore:'pescatore',leviatano:'leviatano',guardiano:'automa',annegato:'umanoide',campanaro:'campanaro',eco_vivente:'eco',riflesso:'umanoide',chiamante:'chiamante'};
const SHAPES={
 ratto:{d:`<path d="M40 190 Q50 140 100 138 Q150 132 168 160 Q182 172 176 186 Q150 196 120 194 L100 210 L92 194 L70 196 L60 212 L54 196 Q30 200 40 190Z"/><path d="M40 186 Q18 196 10 222" stroke-width="5" fill="none"/><path d="M150 140 l8 -18 l8 16"/>`,E:[[162,160],[170,163]]},
 umanoide:`<path d="M100 40 Q122 40 122 66 Q122 86 108 92 L138 104 Q150 140 146 200 L130 200 L126 140 L122 240 L106 240 L100 170 L94 240 L78 240 L74 140 L70 200 L54 200 Q50 140 62 104 L92 92 Q78 86 78 66 Q78 40 100 40Z"/>`,
 impiccato:{d:`<line x1="100" y1="0" x2="100" y2="58" stroke-width="3"/><path d="M100 50 Q120 52 118 78 Q116 96 106 100 L130 112 Q136 160 126 214 L112 214 L108 160 L104 250 L92 250 L90 160 L84 214 L72 214 Q64 160 70 112 L94 100 Q82 96 82 76 Q82 52 100 50Z" transform="rotate(8 100 60)"/>`,
 scimmia:`<path d="M60 20 L66 0 M140 20 L134 0" stroke-width="6"/><path d="M100 70 Q130 70 130 100 Q150 110 160 150 Q166 190 150 220 L138 216 Q144 180 136 160 L130 210 L110 200 L100 180 L90 200 L70 210 L64 160 Q56 180 62 216 L50 220 Q34 190 40 150 Q50 110 70 100 Q70 70 100 70Z"/><path d="M70 104 Q40 60 60 22 M130 104 Q160 60 140 22" stroke-width="10" fill="none"/>`,
 volatile:`<path d="M100 90 Q116 90 118 110 L190 70 Q170 120 130 130 L126 170 L110 200 L100 230 L90 200 L74 170 L70 130 Q30 120 10 70 L82 110 Q84 90 100 90Z"/>`,
 albero:`<path d="M60 0 Q70 60 50 110 Q30 160 60 200 Q80 240 100 230 Q120 240 140 200 Q170 160 150 110 Q130 60 140 0 Z"/><path d="M50 110 Q10 140 0 200 M150 110 Q190 140 200 200 M60 200 Q40 230 30 260 M140 200 Q160 230 170 260" stroke-width="8" fill="none"/>`,
 tunica:`<path d="M100 30 Q130 30 134 70 Q140 120 160 230 Q100 250 40 230 Q60 120 66 70 Q70 30 100 30Z"/><path d="M66 100 Q30 130 40 170 M134 100 Q170 130 160 170" stroke-width="10" fill="none"/>`,
 ossa:`<path d="M20 220 Q40 150 90 140 Q150 130 180 200 Q186 230 160 236 L40 236 Q14 236 20 220Z"/>${Array.from({length:7},(_,i)=>`<path d="M${40+i*20} 200 q6 -40 0 -60" stroke-width="6" fill="none"/>`).join('')}<circle cx="96" cy="150" r="22"/>`,E:[[88,150],[104,150]]},
 tessitore:`<path d="M100 40 Q140 40 140 90 Q140 120 120 130 L170 200 L150 210 L120 160 L116 240 L84 240 L80 160 L50 210 L30 200 L80 130 Q60 120 60 90 Q60 40 100 40Z"/>${[[40,40],[160,50],[30,120],[170,130]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="14" ry="18" opacity=".8"/>`).join('')}<path d="M54 52 L84 80 M146 60 L116 82 M44 120 L80 110 M156 130 L120 112" stroke-width="2" fill="none"/>`,
 medusa:{d:`<path d="M40 110 Q40 40 100 40 Q160 40 160 110 Q130 120 100 116 Q70 120 40 110Z"/>${Array.from({length:8},(_,i)=>`<path d="M${50+i*14} 112 q${i%2?10:-10} 40 0 70 q${i%2?-10:10} 30 0 60" stroke-width="3" fill="none"/>`).join('')}`,E:[[84,86],[116,86]]},
 pescatore:`<path d="M90 60 Q118 56 120 84 L150 100 Q160 150 150 210 L130 210 L126 150 L120 240 L104 240 L100 170 L94 240 L78 240 L74 150 L70 210 L52 210 Q44 150 60 100 L86 90 Q70 80 74 66 Q78 58 90 60Z"/><path d="M150 100 L190 10" stroke-width="3" fill="none"/><path d="M190 10 Q196 80 180 130" stroke-width="1" fill="none"/>`,
 leviatano:{d:`<path d="M0 240 Q20 150 70 120 Q120 90 160 110 Q196 130 186 170 Q176 150 150 150 Q120 150 110 190 Q100 230 120 240Z"/>${Array.from({length:6},(_,i)=>`<path d="M${60+i*18} ${128-i*2} l6 -18 l6 16"/>`).join('')}`,E:[[166,128],[176,132]]},
 automa:`<rect x="62" y="40" width="76" height="62" rx="10"/><rect x="50" y="108" width="100" height="90" rx="12"/><rect x="24" y="110" width="22" height="80" rx="8"/><rect x="154" y="110" width="22" height="80" rx="8"/><rect x="62" y="200" width="28" height="44" rx="6"/><rect x="110" y="200" width="28" height="44" rx="6"/><path d="M70 150 h60 M70 166 h60" stroke-width="2"/>`,E:[[86,72],[114,72]],
 campanaro:{d:`<path d="M100 30 Q134 30 138 70 Q160 110 170 240 L30 240 Q40 110 62 70 Q66 30 100 30Z"/><path d="M146 150 Q180 120 186 80" stroke-width="10" fill="none"/><path d="M168 80 Q186 40 204 80 Z"/>`,E:[[88,66],[112,66]]},
 eco:`${Array.from({length:5},(_,i)=>`<path d="M100 ${40+i*6} Q${140-i*4} ${90+i*10} ${120+i*10} ${230-i*10} Q100 ${200+i*6} ${80-i*10} ${230-i*10} Q${60+i*4} ${90+i*10} 100 ${40+i*6}Z" opacity="${.25+i*.15}"/>`).join('')}`,E:[[88,80],[112,80]],
 chiamante:{d:`<circle cx="100" cy="120" r="95"/>${Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2;return `<path d="M${100+Math.cos(a)*90} ${120+Math.sin(a)*90} Q${100+Math.cos(a+.3)*130} ${120+Math.sin(a+.3)*130} ${100+Math.cos(a+.1)*150} ${120+Math.sin(a+.1)*150}" stroke-width="6" fill="none"/>`}).join('')}`,E:[[100,120]],big:1},
};
const EYES={umanoide:[[92,64],[108,64]],impiccato:[[94,74],[106,76]],scimmia:[[90,92],[110,92]],volatile:[[94,104],[106,104]],albero:[[80,120],[120,120],[100,150]],tunica:[[90,70],[110,70]],tessitore:[[88,84],[112,84]],pescatore:[[92,74],[104,74]]};
A.mostro=(id,cls='')=>{
 const base=String(id).startsWith('smarrito_')?'umanoide':(FORMA[id]||'umanoide');
 if(IMG['m_'+id])return `<img class="${cls}" src="img/m_${id}.webp" alt="">`;
 const sh0=SHAPES[base]||SHAPES.umanoide,sh=sh0.d||sh0,eyes=sh0.E||EYES[base]||[[92,64],[108,64]];
 const s=(root.SQ_DATA?.MOSTRI[id]?.s)??5,col=['#7ef0c4','#9be37a','#f0e2b0','#bfe3f5','#f0c868','#d08cff'][s];
 const eyeCol=String(id).startsWith('smarrito_')?'#d08cff':s===2||s===4?'#ff7a4a':'#ff5a4a';
 const gl=uid('gl'),rl=uid('rl'),sh2=typeof sh==='string'?sh:sh;
 return `<svg class="${cls}" viewBox="0 0 200 260" aria-hidden="true"><defs><radialGradient id="${gl}"><stop offset="0" stop-color="${eyeCol}"/><stop offset=".4" stop-color="${eyeCol}" stop-opacity=".5"/><stop offset="1" stop-color="${eyeCol}" stop-opacity="0"/></radialGradient><filter id="${rl}"><feMorphology operator="dilate" radius="1.5" in="SourceAlpha" result="d"/><feFlood flood-color="${col}" flood-opacity=".85"/><feComposite in2="d" operator="in" result="r"/><feOffset dx="-2" dy="-1"/><feGaussianBlur stdDeviation="1.4"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
 <ellipse cx="100" cy="246" rx="80" ry="10" fill="#000" opacity=".45"/>
 <g filter="url(#${rl})" fill="#0b100f" stroke="#0b100f" stroke-linejoin="round">${sh2}</g>
 ${eyes.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${SHAPES[base]?.big?16:9}" fill="url(#${gl})"/><circle cx="${x}" cy="${y}" r="${SHAPES[base]?.big?5:2.2}" fill="#fff6e8"/>`).join('')}</svg>`;
};
/* ---------- ritratti ---------- */
A.ritratto=(razza,gilda,cls='')=>{
 if(IMG['r_'+razza])return `<img class="${cls}" src="img/r_${razza}.webp" alt="">`;
 const gc=root.SQ_DATA?.GILDE[gilda]?.col||'#7fc8e0',g=uid('pg');
 const pelle={umano:'#c89a7a',gravano:'#7d8a8c',falenide:'#d9cbb0',ombrita:'#7a7f96'}[razza]||'#c89a7a';
 let head=`<ellipse cx="100" cy="92" rx="34" ry="42" fill="${pelle}"/>`,extra='',eyes=`<ellipse cx="88" cy="92" rx="4.5" ry="3" fill="#1a1410"/><ellipse cx="112" cy="92" rx="4.5" ry="3" fill="#1a1410"/>`;
 if(razza==='umano')extra=`<path d="M64 84 Q66 44 100 46 Q136 44 136 84 Q124 62 100 64 Q78 62 64 84Z" fill="#3a2a1e"/>`;
 if(razza==='gravano'){head=`<path d="M64 70 L80 48 L122 46 L138 70 L136 118 L118 134 L82 134 L64 118Z" fill="${pelle}"/>`;extra=`<path d="M82 60 l10 16 l-6 12 M124 70 l-10 12 l4 14 M96 120 l8 -8" stroke="#4a5456" stroke-width="2" fill="none"/>`}
 if(razza==='falenide'){extra=`<path d="M86 52 Q70 20 52 18 M114 52 Q130 20 148 18" stroke="#8a7a5a" stroke-width="2.5" fill="none"/><path d="M40 160 Q0 110 20 70 Q60 100 70 150Z M160 160 Q200 110 180 70 Q140 100 130 150Z" fill="#b8a888" opacity=".55"/>`;eyes=`<ellipse cx="88" cy="92" rx="8" ry="6" fill="#1a1410"/><ellipse cx="112" cy="92" rx="8" ry="6" fill="#1a1410"/><circle cx="90" cy="90" r="2" fill="#fff"/><circle cx="114" cy="90" r="2" fill="#fff"/>`}
 if(razza==='ombrita'){extra=`<path d="M58 140 Q52 40 100 36 Q148 40 142 140 Q132 76 100 70 Q68 76 58 140Z" fill="#1d1a2a"/>`;eyes=`<ellipse cx="88" cy="94" rx="5" ry="3.4" fill="#cfe9ff"/><ellipse cx="112" cy="94" rx="5" ry="3.4" fill="#cfe9ff"/>`}
 return `<svg class="${cls}" viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="${g}" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="${gc}" stop-opacity=".55"/><stop offset="1" stop-color="#0a1210"/></radialGradient></defs><rect width="200" height="200" fill="url(#${g})"/>
 <path d="M30 200 Q36 146 100 140 Q164 146 170 200Z" fill="${gc}"/><path d="M30 200 Q36 146 100 140 Q164 146 170 200Z" fill="#000" opacity=".35"/><path d="M84 132 h32 v14 h-32z" fill="${pelle}"/>${head}${eyes}<path d="M92 114 q8 5 16 0" stroke="#3a2a20" stroke-width="2" fill="none"/>${extra}<g transform="translate(86 160) scale(.28)">${A.emblemaG(gilda,'#0a1210')}</g></svg>`;
};
/* ---------- emblemi delle gilde ---------- */
A.emblemaG=(g,c)=>({
 lanterna:`<path d="M50 0 L70 10 L70 30 L80 30 L80 90 L20 90 L20 30 L30 30 L30 10Z M35 40 h30 v40 h-30z" fill="${c}"/><circle cx="50" cy="60" r="10" fill="${c}" opacity=".6"/>`,
 cartografi:`<circle cx="50" cy="50" r="42" fill="none" stroke="${c}" stroke-width="8"/><path d="M50 10 L60 50 L50 90 L40 50Z" fill="${c}"/>`,
 mano:`<path d="M30 90 L30 40 Q30 32 38 32 Q44 32 44 40 L44 20 Q44 12 52 12 Q58 12 58 20 L58 30 Q58 24 66 24 Q72 24 72 32 L72 44 Q72 38 78 38 Q84 38 84 46 L84 70 Q84 90 64 90Z" fill="${c}"/>`,
 corda:`<path d="M20 50 Q20 20 50 20 Q80 20 80 50 Q80 80 50 80 Q30 80 30 60 Q30 40 50 40 Q70 40 70 56" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`,
 lame:`<path d="M20 90 L70 10 L78 16 L34 92Z M80 90 L30 10 L22 16 L66 92Z" fill="${c}"/>`
}[g]||(root.SQ_DATA?.GILDE[g]?.fam&&root.SQ_DATA.GILDE[g].fam!==g?A.emblemaG(root.SQ_DATA.GILDE[g].fam,c):''));
A.emblema=(g,cls='')=>{const c=root.SQ_DATA?.GILDE[g]?.col||'#ccc';return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true">${A.emblemaG(g,c)}</svg>`};
/* ---------- icone oggetti ---------- */
A.oggetto=(id,cls='')=>{
 const o=root.SQ_DATA?.OGGETTI[id]||{},t=o.tipo,c={arma:'#d9dde0',armatura:'#b9a27a',consumo:'#5fe0bf',reliquia:'#d08cff',chiave:'#f0c868'}[t]||'#ccc';
 const k={arma:`<path d="M20 80 L70 30 L80 20 L84 16 L82 26 L74 32 L28 84Z" fill="${c}"/><path d="M18 70 L32 84 M24 76 L14 86" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`,
 armatura:`<path d="M30 20 L50 28 L70 20 L84 34 L76 50 L76 84 Q50 94 24 84 L24 50 L16 34Z" fill="${c}"/><path d="M50 30 V88" stroke="#0a1210" stroke-width="3"/>`,
 consumo:`<path d="M40 14 h20 v16 Q80 42 78 66 Q76 88 50 88 Q24 88 22 66 Q20 42 40 30Z" fill="${c}" opacity=".9"/><rect x="38" y="8" width="24" height="10" rx="3" fill="#b9a27a"/><ellipse cx="42" cy="56" rx="6" ry="10" fill="#fff" opacity=".4"/>`,
 reliquia:`<circle cx="50" cy="54" r="26" fill="none" stroke="${c}" stroke-width="6"/><path d="M50 14 L56 30 L50 28 L44 30Z" fill="${c}"/><circle cx="50" cy="54" r="10" fill="${c}"/>`,
 chiave:`<circle cx="34" cy="34" r="18" fill="none" stroke="${c}" stroke-width="8"/><path d="M46 46 L84 84 M70 70 L80 60 M78 78 L88 68" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`}[t]||'';
 return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true">${k}</svg>`;
};
/* ---------- simboli delle stanze sulla mappa ---------- */
A.simbolo=(tipo,c='#dfe9e3')=>({
 ingresso:`<path d="M-8 6 V-4 L0 -10 L8 -4 V6Z" fill="${c}"/>`,
 mostro:`<path d="M-8 -6 L-4 2 L-8 8 M8 -6 L4 2 L8 8 M-3 -2 h1 M2 -2 h1" stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
 elite:`<path d="M-9 4 L-9 -6 L-4 -1 L0 -9 L4 -1 L9 -6 L9 4Z" fill="${c}"/>`,
 reperto:`<path d="M-8 -2 h16 v9 h-16z M-8 -2 l3 -6 h10 l3 6" fill="${c}"/>`,
 evento:`<text x="0" y="6" text-anchor="middle" font-size="17" font-family="Cinzel,serif" font-weight="800" fill="${c}">?</text>`,
 trappola:`<path d="M-9 7 L-5 -5 L-1 7 L3 -5 L7 7" stroke="${c}" stroke-width="2.4" fill="none"/>`,
 riposo:`<path d="M-8 6 Q0 -14 8 6Z" fill="${c}"/><path d="M-2 6 Q0 -2 2 6Z" fill="#0a1210"/>`,
 mercante:`<circle r="7" fill="none" stroke="${c}" stroke-width="2.4"/><text y="4" text-anchor="middle" font-size="10" font-weight="800" fill="${c}">L</text>`,
 missione:`<path d="M0 -10 L3 -3 L10 -3 L4 2 L6 9 L0 5 L-6 9 L-4 2 L-10 -3 L-3 -3Z" fill="${c}"/>`,
 fondo:`<path d="M-9 -8 h18 l-9 16z" fill="${c}"/>`
}[tipo]||'');
/* ---------- dado d20 ---------- */
A.d20=(n,cls='')=>`<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4 L92 28 L92 72 L50 96 L8 72 L8 28Z" fill="#12211d" stroke="${LUM}" stroke-width="3"/><path d="M50 4 L72 60 L28 60Z M28 60 L8 28 M72 60 L92 28 M28 60 L50 96 L72 60 M8 72 L28 60 M92 72 L72 60" stroke="${LUM}" stroke-width="1.4" fill="none" opacity=".5"/><text x="50" y="54" text-anchor="middle" font-family="Cinzel,serif" font-weight="800" font-size="${String(n).length>2?20:26}" fill="#e8fff7">${n}</text></svg>`;
root.SQ_ART=A;
})(this);
