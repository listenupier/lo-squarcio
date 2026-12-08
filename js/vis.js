(function(){
var B='#e4ddc9',R='#a3141c',G='#3fb59a',K='#050404';
function U(i,n){return 'url(#h_'+i+'_'+(n||1)+')';}
function C(i,n,o,d,kf,x){return '.v-'+i+'-'+n+'{transform-box:fill-box;transform-origin:'+o+';animation:v-'+i+'-'+n+' '+d+'s ease-in-out infinite;'+(x||'')+'}@keyframes v-'+i+'-'+n+'{'+kf+'}';}
function A(i,n,o,d,a,b,x){return C(i,n,o,d,'0%,100%{'+a+'}50%{'+b+'}',x);}
function T(d,w,c){return '<path d="'+d+'" stroke-width="'+(w+3)+'"/><path d="'+d+'" stroke="'+(c||K)+'" stroke-width="'+w+'"/>';}
function S(i,l,cls,body,css,defs){
return '<svg class="'+(cls||'')+'" viewBox="0 0 320 200" role="img" aria-label="'+l+'"><style>@media (prefers-reduced-motion:no-preference){'+css+'}</style><defs><pattern id="h_'+i+'_1" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V5" stroke="'+B+'" stroke-width="1.1"/></pattern><pattern id="h_'+i+'_2" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><path d="M0 0V4" stroke="'+B+'" stroke-width=".8"/></pattern>'+(defs||'')+'</defs><rect width="320" height="200" fill="'+K+'"/><g fill="none" stroke="'+B+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">'+body+'</g></svg>';}
function P(a){return a.join('');}

this.SQ_VIS={
corda:function(c){var h=U('corda');return S('corda','Una corda recisa di netto, con le fibre sfilacciate e una goccia di sangue',c,
`<path d="M0 0H90L52 186H0Z" fill="${h}" opacity=".5" stroke="none"/>
<path d="M0 186H320" stroke-width="3"/><path d="M196 186l12-7M240 186l14-5M60 186l-8 7M270 192l16-4" stroke-width="1.5"/>
<path d="M104 0H216" stroke-width="6"/><path d="M118 9H200" stroke-width="1.2" opacity=".5"/>
<g class="v-corda-sway"><path d="M151 4V114L169 104V4Z" fill="${K}" stroke-width="3"/>
<path d="M151 20l18 7M151 36l18 7M151 52l18 7M151 68l18 7M151 84l18 7M151 100l18 7" stroke-width="1.6"/>
<path d="M161 6V108H169V4Z" fill="${h}" opacity=".7" stroke="none"/>
<path d="M151 114L169 104V108L152 119Z" fill="${R}" stroke="${R}" stroke-width="1"/>
<path d="M153 118l-6 17M157 116l-2 21M161 113l2 19M165 110l7 14M168 108l12 8M150 117l-9 10" stroke-width="1.1"/></g>
<path d="M118 100l-26-6M122 112l-28 6M200 92l24-12M206 106l26 2M128 86l-18-14" stroke-width="1.2" opacity=".75"/>
<path class="v-corda-drip" d="M160 140q8 12 0 20q-8-8 0-20Z" fill="${R}" stroke="none"/>
<ellipse cx="160" cy="186" rx="20" ry="3" fill="${R}" stroke="none" opacity=".8"/>`,
A('corda','sway','50% 0',4,'transform:rotate(-1.6deg)','transform:rotate(1.6deg)')+C('corda','drip','50% 0',3,'0%{transform:translateY(-8px);opacity:0}25%{opacity:1}80%{transform:translateY(22px);opacity:1}100%{transform:translateY(22px);opacity:0}'));},

lumite:function(c){var h=U('lumite');return S('lumite','Un cristallo verde di lumite che cresce da una mano morta',c,
`<circle class="v-lumite-glow" cx="160" cy="100" r="80" fill="${G}" opacity=".13" stroke="none"/>
<path d="M0 200V176Q70 162 128 170L200 168Q262 160 320 172V200Z" fill="${K}" stroke-width="3"/>
<path d="M0 200V176Q70 162 128 170L200 168Q262 160 320 172V200Z" fill="${h}" opacity=".5" stroke="none"/>
<path d="M20 190l14-6M250 188l18-5M100 196l10-5" stroke-width="1.5"/>
${T('M150 200L152 156',26)}
<path d="M156 140L148 86L160 32L173 90L170 140Z" fill="${G}" stroke-width="2"/>
<path d="M160 32L173 90L170 140H160Z" fill="${K}" opacity=".4" stroke="none"/><path d="M160 34V138M148 86L173 90" stroke="${K}" stroke-width="1"/>
<path d="M168 140L190 86L200 128Z" fill="${G}" stroke-width="2"/><path d="M190 86L200 128L180 134Z" fill="${K}" opacity=".4" stroke="none"/>
<path d="M150 140L124 102L140 94L160 134Z" fill="${G}" stroke-width="2"/>
<path d="M178 134L216 114L208 136Z" fill="${G}" stroke-width="1.6"/>
<path d="M128 160Q122 138 140 132H182Q198 138 192 160Q162 174 128 160Z" fill="${K}" stroke-width="3"/>
<path d="M134 150Q160 160 188 148" stroke-width="1" opacity=".6"/>
${T('M137 138Q106 120 118 88',9)}${T('M150 134Q132 108 142 84',8)}${T('M174 134Q192 106 182 80',8)}${T('M188 140Q216 124 206 92',9)}
<path d="M119 102l8-2M144 100l7-2M184 96l-7-2M207 108l-8-3" stroke-width="1.2"/>
<path d="M180 50v16M172 58h16" stroke="${G}" stroke-width="1.6"/><path d="M130 62v8M126 66h8" stroke="${G}" stroke-width="1.2"/>`,
A('lumite','glow','50% 50%',3.6,'opacity:.07','opacity:.22'));},

porta:function(c){var h=U('porta');return S('porta','Una porta senza cardini incastonata nella roccia d\'osso',c,
`<rect width="320" height="200" fill="${h}" opacity=".3" stroke="none"/>
${T('M10 200Q-4 120 46 62Q70 38 100 28',13)}${T('M310 200Q324 120 274 62Q250 38 220 28',13)}
<path d="M22 150l10 2M28 120l10 2M44 84l10 4M298 150l-10 2M292 120l-10 2M276 84l-10 4" stroke-width="3"/>
<path d="M108 192V88Q108 28 160 28Q212 28 212 88V192" stroke-width="2.5"/>
<path d="M118 188V90Q118 40 160 40Q202 40 202 90V188Z" fill="${K}" stroke-width="4"/>
<path d="M160 40V188M139 46V188M181 46V188" stroke-width="1" opacity=".55"/>
<path d="M160 40Q202 40 202 90V188H160Z" fill="${h}" opacity=".6" stroke="none"/>
<path d="M108 120l-16 6l8 10l-18 12M212 100l18 8l-8 12l20 10M160 28l-6-14l8-10M130 34l-18-8" stroke-width="1.6"/>
<path d="M0 190H320" stroke-width="3"/><rect y="192" width="320" height="8" fill="${h}" opacity=".7" stroke="none"/>
<rect class="v-porta-gap" x="122" y="186" width="76" height="4" fill="${B}" stroke="none"/>
<path d="M130 150l-4 36M190 140l6 46M160 170v16" stroke-width="1" opacity=".3"/>`,
A('porta','gap','50% 50%',3,'opacity:.2','opacity:.9'));},

campana:function(c){var h=U('campana');return S('campana','Una campana di bronzo incrinata, sospesa sul buio',c,
`<path d="M90 22L66 0M230 22L254 0M90 36L66 60M230 36L254 60" stroke-width="3"/>
<path d="M90 22H230V36H90Z" fill="${K}" stroke-width="3.5"/>
<g class="v-campana-sway"><path d="M160 36V50" stroke-width="5"/>
<path d="M132 72Q132 50 160 50Q188 50 188 72Q190 110 214 140H106Q130 110 132 72Z" fill="${K}" stroke-width="3.5"/>
<path d="M160 50Q188 50 188 72Q190 110 214 140H168Q178 100 160 50Z" fill="${h}" opacity=".8" stroke="none"/>
<path d="M110 130H210M120 118H200" stroke-width="2"/>
<path d="M152 140l5-16l-7-12l9-16l-5-14l5-12" stroke-width="2.5"/><path d="M155 140l5-14l-6-12l8-14" stroke-width="1" opacity=".6"/>
<circle cx="140" cy="62" r="2" fill="${B}"/><circle cx="180" cy="62" r="2" fill="${B}"/>
<circle cx="160" cy="148" r="8" fill="${K}" stroke-width="3"/></g>
<path d="M110 168V196M140 172V198M180 170V198M214 166V194" stroke-width="1" opacity=".3"/>
<path d="M60 170h24M240 180h30M100 188h18" stroke-width="1" opacity=".25"/>`,
A('campana','sway','50% 0',4.5,'transform:rotate(-2.4deg)','transform:rotate(2.4deg)'));},

volto:function(c){var h=U('volto'),s='',t='';for(var i=0;i<8;i++){s+='M'+(176+i*1.6)+' '+(62+i*10)+'l8 4M';}
for(i=0;i<7;i++){t+='M'+(143+i*5.2)+' 128v14';}
return S('volto','Un volto umano cucito, appeso come una maschera',c,
`<path d="M160 0V22" stroke-width="3"/>
<g class="v-volto-sway"><circle cx="160" cy="26" r="5" stroke-width="2.5"/>
<path d="M110 54Q110 30 160 30Q210 30 210 54Q212 102 194 134Q180 162 160 174Q140 162 126 134Q108 102 110 54Z" fill="${K}" stroke-width="3.5"/>
<path d="M110 54Q110 30 160 30L150 100L142 150Q132 146 126 134Q108 102 110 54Z" fill="${h}" opacity=".7" stroke="none"/>
<path d="M128 70Q140 62 152 70M168 70Q180 62 192 70" stroke-width="2.5"/>
<ellipse cx="140" cy="86" rx="12" ry="7" fill="${K}" stroke-width="3"/><ellipse cx="180" cy="88" rx="12" ry="8" fill="${K}" stroke-width="3"/>
<path d="M126 96q14 8 28 0M166 98q14 10 28 0" stroke-width="1.2"/>
<path d="M160 92L154 120Q160 125 168 120" stroke-width="2"/>
<path d="M142 140Q160 146 178 138" stroke-width="2"/>
<g stroke="${R}" stroke-width="1.8"><path d="${t}"/><path d="M178 56Q196 86 178 112Q170 130 176 150" stroke-width="2.2"/><path d="${s}" stroke-width="1.8"/>
<path d="M150 142l-3 26M160 144l1 22M170 142l3 20" stroke-width="1.2"/></g></g>`,
A('volto','sway','50% 0',5,'transform:rotate(-1.8deg)','transform:rotate(1.8deg)'));},

nebbia:function(c){var h=U('nebbia'),w='',i,y;for(i=0;i<9;i++){y=104+i*11;w+='<path d="M-20 '+y+'q20-4 40 0'+'t40 0'.repeat(9)+'" stroke-width="'+(0.8+i*0.12).toFixed(1)+'" opacity="'+(0.8-i*0.07).toFixed(2)+'"/>';}
return S('nebbia','Nebbia su acqua nera e una pinna enorme che emerge',c,
`<circle cx="236" cy="46" r="22" fill="${B}" opacity=".12" stroke-width="1.5"/>
<path d="M0 100H320" stroke-width="1.5" opacity=".6"/>${w}
<path d="M176 110Q198 60 226 14Q226 70 256 110Z" fill="${K}" stroke-width="3.5"/>
<path d="M226 14Q226 70 256 110H206Q228 66 226 14Z" fill="${h}" opacity=".85" stroke="none"/>
<path d="M240 60l-7 3l6 5M246 82l-7 3l6 4M232 38l-5 3" stroke-width="1.5"/>
<ellipse cx="216" cy="112" rx="50" ry="6" stroke-width="1.5"/><ellipse cx="216" cy="114" rx="80" ry="9" stroke-width="1" opacity=".5"/>
<path d="M170 110H110M262 112H300M150 118H100" stroke-width="1" opacity=".5"/>
<g class="v-nebbia-drift" fill="${B}" stroke="none"><ellipse cx="60" cy="96" rx="90" ry="9" opacity=".11"/><ellipse cx="250" cy="102" rx="80" ry="8" opacity=".14"/><ellipse cx="150" cy="86" rx="70" ry="7" opacity=".09"/><ellipse cx="290" cy="80" rx="50" ry="6" opacity=".09"/><ellipse cx="200" cy="108" rx="70" ry="6" opacity=".16"/><ellipse cx="40" cy="130" rx="60" ry="5" opacity=".1"/></g>`,
A('nebbia','drift','50% 50%',6,'transform:translateX(-16px)','transform:translateX(16px)'));},

radici:function(c){var h=U('radici'),r='',i,x,a;var xs=[24,58,92,228,262,296];for(i=0;i<6;i++){x=xs[i];a=(i%2?-1:1)*14;r+='<path d="M'+x+' 20Q'+(x+a)+' 60 '+(x-a/2)+' 100T'+(x+a/3)+' 150" stroke-width="'+(1.5+i%3)+'"/>';}
return S('radici','Radici che pendono verso il basso, con un corpo avvolto fra di esse',c,
`<path d="M0 0H320V18Q290 32 260 22T200 28T140 24T80 30T0 22Z" fill="${K}" stroke-width="3"/><path d="M0 0H320V18Q290 32 260 22T200 28T140 24T80 30T0 22Z" fill="${h}" opacity=".8" stroke="none"/>
<g class="v-radici-sway">${r}
${T('M149 140L146 186',8)}${T('M171 140L174 184',8)}
${T('M146 98Q130 126 138 156',7)}${T('M174 98Q190 126 182 156',7)}
<path d="M144 98Q160 90 176 98L180 142L174 150H146L140 142Z" fill="${K}" stroke-width="3"/><path d="M160 92L176 98L180 142L174 150H160Z" fill="${h}" opacity=".7" stroke="none"/>
<path d="M148 62Q160 56 172 62Q176 78 170 90Q160 98 150 90Q144 78 148 62Z" fill="${K}" stroke-width="3"/><path d="M152 76h6M164 78h6" stroke-width="1.5"/>
${T('M138 106Q160 124 182 108',4)}${T('M140 126Q160 140 180 128',4)}${T('M142 70Q160 84 176 66',3)}
${T('M160 22V60',3)}${T('M150 22Q134 50 152 66',3)}${T('M170 22Q188 46 168 66',3)}${T('M138 150Q150 168 142 190',3)}
</g>`,
A('radici','sway','50% 0',5,'transform:rotate(-1.4deg)','transform:rotate(1.4deg)'));},

ossa:function(c){var h=U('ossa'),a='',v='',i,s,l,r,yb,yt,S1=[1,.74,.55,.41,.3,.22];
for(i=5;i>=0;i--){s=S1[i];l=160-120*s;r=160+120*s;yb=112+90*s;yt=112-150*s;a+=T('M'+l+' '+yb+'C'+l+' '+yt+' '+r+' '+yt+' '+r+' '+yb,2+6*s);
v+='<ellipse cx="160" cy="'+(112+78*s)+'" rx="'+(16*s+2)+'" ry="'+(5*s+1)+'" fill="'+K+'" stroke-width="'+(1+s)+'"/>';}
return S('ossa','Archi di costole come le navate di una cattedrale d\'ossa',c,
`<path d="M20 200L160 112L300 200Z" fill="${h}" opacity=".45" stroke="none"/>
<ellipse class="v-ossa-light" cx="160" cy="112" rx="14" ry="20" fill="${B}" stroke="none" opacity=".8"/>
${a}${v}
<path d="M40 190l-10 10M280 190l10 10M70 150l8 14M250 150l-8 14" stroke-width="1" opacity=".5"/>`,
A('ossa','light','50% 50%',4.5,'opacity:.45;transform:scale(.85)','opacity:.95;transform:scale(1.15)'));},

fuoco:function(c){var h=U('fuoco');return S('fuoco','Un piccolo fuoco da campo e le ombre dei compagni sulla roccia',c,
`<rect width="320" height="150" fill="${h}" opacity=".18" stroke="none"/>
<path d="M30 112Q30 52 62 28Q92 52 92 112Z" fill="${h}" stroke="none" opacity=".75"/><path d="M228 112Q228 52 258 28Q290 52 290 112Z" fill="${h}" stroke="none" opacity=".75"/>
<path d="M118 100Q118 66 138 50Q158 66 158 100Z" fill="${h}" stroke="none" opacity=".4"/>
<path d="M0 164H320" stroke-width="2.5"/><rect y="166" width="320" height="34" fill="${h}" opacity=".5" stroke="none"/>
<path d="M30 164L0 140V164Z M290 164L320 140V164Z" fill="${h}" stroke="none" opacity=".8"/>
<path d="M24 164Q22 124 48 110Q60 104 72 112Q94 128 98 164Z" fill="${K}" stroke-width="2.5"/><path d="M72 112Q94 128 98 164" stroke-width="4"/>
<path d="M296 164Q298 124 272 110Q260 104 248 112Q226 128 222 164Z" fill="${K}" stroke-width="2.5"/><path d="M248 112Q226 128 222 164" stroke-width="4"/>
<circle cx="160" cy="140" r="70" fill="${B}" opacity=".06" stroke="none"/><circle cx="56" cy="98" r="11" fill="${K}" stroke-width="2.5"/><circle cx="264" cy="98" r="11" fill="${K}" stroke-width="2.5"/>
${T('M122 164L198 152',8)}${T('M198 164L122 152',8)}
<g class="v-fuoco-flick"><path d="M160 156Q134 150 142 120Q146 106 154 90Q156 106 164 106Q172 96 168 78Q194 108 188 134Q186 154 160 156Z" fill="${B}" stroke-width="2"/>
<path d="M160 156Q148 150 152 132Q158 124 160 108Q168 126 172 136Q172 152 160 156Z" fill="${K}" stroke="none"/></g>
<circle cx="150" cy="70" r="1.6" fill="${B}"/><circle cx="178" cy="62" r="1.3" fill="${B}"/><circle cx="168" cy="48" r="1.6" fill="${B}"/><circle cx="140" cy="86" r="1.1" fill="${B}"/>`,
A('fuoco','flick','50% 100%',2.6,'transform:scale(1,.94)','transform:scale(1.04,1.07)'));},

torre:function(c){var h=U('torre'),s='',i;for(i=0;i<7;i++){s+='M'+(20+i*46)+' '+(10+(i*37)%90)+'l22 8';}
return S('torre','Una torre sottile sull\'orlo di una scogliera, con una sola finestra illuminata',c,
`<path d="${s}" stroke-width="1" opacity=".3"/>
<circle cx="206" cy="66" r="38" fill="${B}" stroke="none"/><circle cx="192" cy="54" r="6" fill="${K}" opacity=".25" stroke="none"/><circle cx="220" cy="80" r="9" fill="${K}" opacity=".2" stroke="none"/><circle cx="224" cy="48" r="4" fill="${K}" opacity=".2" stroke="none"/>
<path d="M110 72H290M130 84H250M60 96H190" stroke="${K}" stroke-width="2.5" opacity=".9"/>
<path d="M50 40q5-6 10 0q5-6 10 0M90 24q4-5 8 0q4-5 8 0M270 30q4-5 8 0q4-5 8 0" stroke-width="1.5"/>
<path d="M178 142V54H202V142Z" fill="${K}" stroke-width="3"/><path d="M172 54H208V46H172Z" fill="${K}" stroke-width="2.5"/>
<path d="M174 46L190 12L206 46Z" fill="${K}" stroke-width="3"/><path d="M190 12V4" stroke-width="2"/>
<path d="M190 54V142" stroke-width="1" opacity=".5"/><path d="M196 54H202V142H196Z" fill="${h}" opacity=".7" stroke="none"/>
<rect class="v-torre-win" x="186" y="86" width="8" height="14" rx="3" fill="${B}" stroke="none"/><path d="M186 120v8M194 106v8" stroke-width="1.2"/>
<path d="M56 200L66 170L106 152L150 148L180 140L208 142L236 150L254 172L264 200Z" fill="${K}" stroke-width="3.5"/>
<path d="M180 140L208 142L236 150L254 172L264 200H200L212 168Z" fill="${h}" opacity=".85" stroke="none"/>
<path d="M90 160L96 190M130 156L124 180M160 150l8 30" stroke-width="1.5"/><path d="M0 200H320" stroke-width="3"/>`,
A('torre','win','50% 50%',2.8,'opacity:.45','opacity:1'));},

mappa:function(c){var h=U('mappa'),m='',i;for(i=0;i<5;i++){m+='M'+(196+i*13)+' '+(78+(i%2)*6)+'l7-13l7 13';}
return S('mappa','Una mappa disegnata a mano con l\'impronta insanguinata di un pollice',c,
`<g transform="rotate(-3 160 100)"><path d="M36 30L112 22L170 30L250 20L286 34L280 100L290 172L240 180L170 170L100 180L34 168L42 100Z" fill="${K}" stroke-width="3"/>
<path d="M34 168L100 180L170 170L240 180L290 172L286 150L200 160L100 156L36 148Z" fill="${h}" opacity=".6" stroke="none"/>
<path d="M160 24V176" stroke-width="1" opacity=".35"/>
<path d="M66 62Q96 46 130 66Q152 94 122 108Q92 120 102 146Q70 148 60 108Z" stroke-width="2.4"/>
<path d="M76 70Q96 62 114 76M84 96Q100 90 112 98" stroke-width="1" opacity=".6"/><path d="M180 56Q200 44 224 60Q240 74 226 90Q206 98 186 86Z" stroke-width="1.8"/>
<path d="${m}" stroke-width="1.6"/><path d="M90 118Q130 134 160 112T230 132" stroke-width="1" opacity=".7"/>
<path class="v-mappa-march" d="M76 150Q120 126 160 142T238 112" stroke-width="2" stroke-dasharray="3 5"/>
<g class="v-mappa-print" fill="none" stroke="${R}"><ellipse cx="226" cy="132" rx="19" ry="24" fill="${R}" opacity=".35" stroke="none"/><ellipse cx="226" cy="132" rx="17" ry="22" stroke-width="1.7" stroke-dasharray="26 5"/><ellipse cx="226" cy="132" rx="12" ry="16" stroke-width="1.7" stroke-dasharray="18 4"/><ellipse cx="226" cy="133" rx="7" ry="10" stroke-width="1.7" stroke-dasharray="11 3"/><path d="M226 128v8" stroke-width="1.6"/><path d="M232 154q2 10-1 16" stroke-width="2"/></g></g>`,
A('mappa','print','50% 50%',3.5,'opacity:.75','opacity:1'));},

lettera:function(c){var h=U('lettera'),pl='',i;for(i=0;i<5;i++){pl+='M0 '+(150+i*12)+'H320';}
return S('lettera','Una lettera sigillata con ceralacca, trafitta da un coltello',c,
`<path d="${pl}" stroke-width="1" opacity=".35"/><rect y="150" width="320" height="50" fill="${h}" opacity=".35" stroke="none"/>
<path d="M60 76L236 62L252 164L74 178Z" fill="${K}" stroke-width="3.5"/>
<path d="M150 118L252 164L74 178Z" fill="${h}" opacity=".5" stroke="none"/>
<path d="M60 76L152 128L236 62M74 178L130 138M252 164L186 134" stroke-width="2"/>
<circle cx="152" cy="130" r="17" fill="${R}" stroke="${K}" stroke-width="2.5"/><path d="M144 124q8-8 16 0M143 131h18M146 138q6 5 12 0" stroke="${K}" stroke-width="1.6"/>
<path d="M140 146q-2 8 2 12" stroke="${R}" stroke-width="3"/>
<ellipse cx="220" cy="130" rx="10" ry="4" fill="${R}" opacity=".85" stroke="none"/>
<g class="v-lettera-quiver"><path d="M221 132L245 91L229 85Z" fill="${B}" stroke-width="1.5"/><path d="M229 112l3-8" stroke="${K}" stroke-width="1.5"/>
<path d="M224 84L249 93" stroke-width="5"/>${T('M238 88L263 22',6)}<circle cx="264" cy="19" r="5" fill="${B}"/></g>`,
A('lettera','quiver','0 100%',3,'transform:rotate(-1.4deg)','transform:rotate(1.4deg)'));},

maschera:function(c){var h=U('maschera'),g='',sc='',i,x,y;for(i=0;i<6;i++){y=116+i*8;g+='M142 '+y+'Q160 '+(y+9)+' 178 '+y;}
for(y=34;y<54;y+=9){for(x=128;x<200;x+=14){sc+='M'+(x+(y%2?7:0))+' '+y+'q7 8 14 0';}}
return S('maschera','Una maschera antigas fatta di branchie di pesce',c,
`${T('M110 74Q64 84 38 60',5)}${T('M210 74Q256 84 282 60',5)}${T('M114 124Q64 150 30 138',5)}${T('M206 124Q256 150 290 138',5)}
<path d="M108 70Q108 22 160 22Q212 22 212 70Q214 122 196 152Q180 180 160 182Q140 180 124 152Q106 122 108 70Z" fill="${K}" stroke-width="3.5"/>
<path d="M160 22Q212 22 212 70Q214 122 196 152Q180 180 160 182Z" fill="${h}" opacity=".6" stroke="none"/>
<path d="${sc}" stroke-width="1" opacity=".5"/>
<circle cx="136" cy="84" r="20" fill="${K}" stroke-width="4.5"/><circle cx="136" cy="84" r="14" fill="${h}" stroke-width="1.5"/>
<circle cx="184" cy="84" r="20" fill="${K}" stroke-width="4.5"/><circle cx="184" cy="84" r="14" fill="${h}" stroke-width="1.5"/>
<path d="M126 74Q132 68 140 70M174 74Q180 68 188 70" stroke-width="2.2"/>
<path d="M116 112q10 14 6 32M122 108q12 14 8 34M128 106q12 14 8 32M204 112q-10 14-6 32M198 108q-12 14-8 34M192 106q-12 14-8 32" stroke-width="1.8"/>
<ellipse cx="160" cy="140" rx="27" ry="34" fill="${K}" stroke-width="3.5"/>
<g class="v-maschera-gill" stroke="${R}" stroke-width="2.4"><path d="${g}"/></g>
<path d="M142 168Q160 176 178 168" stroke-width="1.5"/>`,
A('maschera','gill','50% 50%',3,'transform:scale(1,1)','transform:scale(1.08,1.12)'));},

occhio:function(c){var h=U('occhio'),w='',t='',i,tt,y,x;for(i=0;i<8;i++){y=i*26;w+='M0 '+y+'H320';for(x=(i%2)*25;x<320;x+=50){w+='M'+x+' '+y+'v26';}}
for(i=0;i<=24;i++){tt=i/24;x=40+240*tt;y=100*(1-tt)*(1-tt)+10*tt*(1-tt)+100*tt*tt;if(i%2)t+='M'+x.toFixed(0)+' '+(y+3).toFixed(0)+'l'+(1-tt*2).toFixed(1)+' 9';}
return S('occhio','Un occhio enorme che si apre in un muro di pietra',c,
`<path d="${w}" stroke-width="1.5" opacity=".5"/><rect width="320" height="200" fill="${h}" opacity=".3" stroke="none"/>
<path d="M44 100L12 82L22 60M276 100L308 80L298 58M160 14L150 0M110 42L90 20M210 42L232 22M110 160L92 186M210 160L230 184" stroke-width="3"/>
<g class="v-occhio-blink"><path d="M40 100Q160 4 280 100Q160 196 40 100Z" fill="${B}" stroke-width="4"/>
<path d="${t}" stroke="${K}" stroke-width="1"/>
<circle cx="160" cy="100" r="41" fill="${K}" stroke="${K}"/><circle cx="160" cy="100" r="40" fill="${h}" stroke-width="2"/><circle cx="160" cy="100" r="28" stroke-width="1" stroke-dasharray="5 4"/>
<ellipse cx="160" cy="100" rx="8" ry="36" fill="${K}" stroke-width="2"/><circle cx="147" cy="82" r="5" fill="${B}" stroke="none"/>
<g stroke="${R}" stroke-width="1.3"><path d="M46 100Q80 98 108 92M52 106Q90 108 112 112M274 100Q240 98 212 92M268 108Q230 112 208 114M100 70Q112 82 118 90M220 70Q208 82 202 90M120 138L130 126"/></g></g>`,
A('occhio','blink','50% 50%',5,'transform:scaleY(1)','transform:scaleY(.12)').replace('0%,100%{transform:scaleY(1)}50%{transform:scaleY(.12)}','0%,84%,100%{transform:scaleY(1)}91%{transform:scaleY(.08)}'));},

scala:function(c){var h=U('scala'),r='',y;for(y=58;y<190;y+=13){r+='M'+(141-(y-58)*.01).toFixed(1)+' '+y+'L'+(179+(y-58)*.01).toFixed(1)+' '+y;}
return S('scala','Una scala di corda che scende nel buio',c,
`<path d="M0 40H104L110 80L102 120L112 160L104 200H0Z" fill="${K}" stroke-width="3"/><path d="M0 40H104L110 80L102 120L112 160L104 200H0Z" fill="${h}" opacity=".8" stroke="none"/>
<path d="M320 40H216L210 80L218 120L208 160L216 200H320Z" fill="${K}" stroke-width="3"/><path d="M320 40H216L210 80L218 120L208 160L216 200H320Z" fill="${h}" opacity=".8" stroke="none"/>
<path d="M0 40H320" stroke-width="3"/><path d="M120 18l8 22M200 14l-6 26M160 20v20" stroke-width="1" opacity=".4"/>
<path d="M132 40L124 44M188 40L196 44" stroke-width="5"/>
<path d="M130 40H190L204 140H116Z" fill="${B}" opacity=".07" stroke="none"/>
<g class="v-scala-sway"><path d="M140 40Q138 120 142 196M180 40Q182 120 178 196" stroke-width="3"/><path d="${r}" stroke-width="3.5"/>
<circle cx="140" cy="46" r="3" fill="${B}"/><circle cx="180" cy="46" r="3" fill="${B}"/></g>
<rect y="84" width="320" height="116" fill="url(#g_scala)" stroke="none"/>`,
A('scala','sway','50% 0',4,'transform:rotate(-1.8deg)','transform:rotate(1.8deg)'),
'<linearGradient id="g_scala" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+K+'" stop-opacity="0"/><stop offset=".7" stop-color="'+K+'"/></linearGradient>');},

pozzo:function(c){var h=U('pozzo'),j='',i,a,co,si;for(i=0;i<20;i++){a=i*Math.PI/10;co=Math.cos(a);si=Math.sin(a);j+='M'+(160+84*co).toFixed(1)+' '+(100+54*si).toFixed(1)+'L'+(160+112*co).toFixed(1)+' '+(100+72*si).toFixed(1);a+=Math.PI/20;co=Math.cos(a);si=Math.sin(a);j+='M'+(160+112*co).toFixed(1)+' '+(100+72*si).toFixed(1)+'L'+(160+140*co).toFixed(1)+' '+(100+90*si).toFixed(1);}
return S('pozzo','Un pozzo visto dall\'alto, con una mano appoggiata sul bordo',c,
`<ellipse cx="160" cy="100" rx="140" ry="90" fill="${K}" stroke-width="3.5"/>
<path d="M20 100a140 90 0 1 0 280 0a140 90 0 1 0-280 0M76 100a84 54 0 1 0 168 0a84 54 0 1 0-168 0Z" fill="${h}" fill-rule="evenodd" opacity=".35" stroke="none"/>
<ellipse cx="160" cy="100" rx="112" ry="72" stroke-width="1.5"/><path d="${j}" stroke-width="1.3"/>
<ellipse cx="160" cy="100" rx="84" ry="54" fill="${K}" stroke-width="4"/><ellipse cx="160" cy="108" rx="68" ry="38" stroke-width="1.2" opacity=".4"/>
<ellipse class="v-pozzo-rip" cx="160" cy="108" rx="30" ry="14" stroke-width="1.5"/><ellipse cx="184" cy="112" rx="10" ry="4" fill="${B}" opacity=".5" stroke="none"/>
<path d="M92 200L98 174Q130 164 164 174L170 200Z" fill="${K}" stroke-width="3"/>
${T('M100 184Q96 164 102 148',12)}${T('M118 178L119 142',12)}${T('M136 178L138 140',12)}${T('M153 182Q156 160 154 148',11)}${T('M96 186Q82 172 84 156',10)}
<path d="M102 150l1-4M119 144v-4M138 142v-4M154 150v-4" stroke-width="2.5"/>`,
C('pozzo','rip','50% 50%',4,'0%{transform:scale(.3);opacity:.8}100%{transform:scale(2.1);opacity:0}'));},

lama:function(c){var h=U('lama');return S('lama','Una lama spezzata conficcata in un teschio',c,
`<path d="M0 172H320" stroke-width="3"/><rect y="174" width="320" height="26" fill="${h}" opacity=".5" stroke="none"/>
<path d="M214 172L236 160L248 172Z" fill="${B}" stroke-width="1.5"/>
<path d="M110 126Q104 70 150 68Q198 68 194 126Q194 140 182 146L178 172H122L118 148Q108 142 110 126Z" fill="${K}" stroke-width="3.5"/>
<path d="M178 76Q196 90 194 126Q194 140 182 146L178 172H164L168 130Z" fill="${h}" opacity=".8" stroke="none"/>
<ellipse cx="132" cy="122" rx="14" ry="16" fill="${K}" stroke-width="3"/><ellipse cx="172" cy="122" rx="14" ry="16" fill="${h}" stroke-width="3"/>
<path d="M152 140l-7 15h14Z" fill="${K}" stroke-width="2"/>
<path d="M128 160v12M138 160v12M148 160v12M158 160v12M168 160v12M124 160H176" stroke-width="1.6"/>
<path d="M148 72l-12 14l8 8l-6 14" stroke-width="1.5"/>
<path d="M153 70L165 78L204 24L199 18L195 25L191 15L185 20Z" fill="${B}" stroke="${K}" stroke-width="1.5"/><path d="M160 74L196 22" stroke="${K}" stroke-width="2"/>
<path d="M156 78Q151 92 153 106" stroke="${R}" stroke-width="3"/>
<path class="v-lama-drip" d="M153 110q5 8 0 14q-5-6 0-14Z" fill="${R}" stroke="none"/>
<path d="M212 30l16-8M216 44l20-2M184 4l6-10" stroke-width="1.3" opacity=".7"/>`,
C('lama','drip','50% 50%',3.4,'0%{transform:translateY(0);opacity:0}20%{opacity:1}80%{transform:translateY(30px);opacity:.9}100%{transform:translateY(34px);opacity:0}'));},

moneta:function(c){var h=U('moneta'),t='',i,a;for(i=0;i<28;i++){a=i*Math.PI/14;t+='M'+(160+31*Math.cos(a)).toFixed(1)+' '+(106+31*Math.sin(a)).toFixed(1)+'L'+(160+34*Math.cos(a)).toFixed(1)+' '+(106+34*Math.sin(a)).toFixed(1);}
return S('moneta','Una moneta senza volto sul palmo di una mano',c,
`<rect y="180" width="320" height="20" fill="${h}" opacity=".4" stroke="none"/>
<path d="M126 200L120 158Q104 142 112 118H208Q216 142 198 158L194 200Z" fill="${K}" stroke-width="3"/>
${T('M128 118Q114 90 122 60',14)}${T('M148 114Q144 78 148 46',14)}${T('M170 114Q176 78 174 50',14)}${T('M190 118Q204 92 198 64',13)}${T('M118 152Q92 140 86 108',14)}
<path d="M132 168Q160 178 186 166M138 140Q160 150 182 138" stroke-width="1" opacity=".5"/>
<circle cx="160" cy="106" r="36" fill="${K}" stroke-width="3.5"/><circle cx="160" cy="106" r="28" stroke-width="1.2"/><path d="${t}" stroke-width="1.2"/>
<ellipse cx="160" cy="98" rx="9" ry="12" stroke-width="2"/><path d="M146 134Q160 114 174 134M150 126Q160 118 170 126" stroke-width="1.6"/>
<path d="M175 80Q190 96 186 122Q182 134 170 138" fill="none" stroke-width="1" opacity=".5"/>
<path class="v-moneta-glint" d="M138 84Q146 74 158 71" stroke-width="3"/>`,
A('moneta','glint','50% 50%',3,'opacity:.15','opacity:1'));},

acqua:function(c){var h=U('acqua'),w='',i,y,ls='',L=[[78,112,1],[170,144,1.35],[250,100,.85],[214,176,1.6]];
for(i=0;i<6;i++){y=94+i*19;w+='<path d="M-20 '+y+'q20-4 40 0'+'t40 0'.repeat(8)+'" stroke-width="'+(0.8+i*0.1).toFixed(1)+'" opacity="'+(0.75-i*0.05).toFixed(2)+'"/>';}
for(i=0;i<4;i++){ls+='<g transform="translate('+L[i][0]+' '+L[i][1]+') scale('+L[i][2]+')"><g class="v-acqua-bob" style="animation-delay:-'+i*.7+'s"><circle cy="-7" r="19" fill="'+B+'" opacity=".1" stroke="none"/><path d="M-5 7h10M-3 13h6M-2 19h4" stroke-width="1.5" opacity=".5"/><rect x="-9" y="-15" width="18" height="16" rx="5" fill="'+B+'" stroke-width="1.5"/><path d="M0-15V1" stroke="'+K+'" stroke-width="1.3"/><path d="M-6-15h12M-6 1h12" stroke-width="2.5"/></g></g>';}
return S('acqua','Acqua nera con lanterne che galleggiano',c,
`<path d="M0 78Q40 62 84 74T170 68T260 62T320 72V80H0Z" fill="${K}" stroke-width="2"/><path d="M0 82H320" stroke-width="1.5"/>${w}${ls}`,
A('acqua','bob','50% 50%',3.6,'transform:translateY(-2.5px)','transform:translateY(2.5px)'));},

uovo:function(c){var h=U('uovo');return S('uovo','Un uovo pallido percorso da vene, incrinato',c,
`<path d="M60 168L146 186M108 190L214 172M180 188L264 164M76 178Q160 150 244 180M96 170l-8-14M236 170l12-12" stroke-width="3"/><path d="M70 174l30 4M200 176l30-8" stroke-width="1.2"/>
<g class="v-uovo-breathe"><path d="M160 36C196 36 214 90 214 122C214 158 190 176 160 176C130 176 106 158 106 122C106 90 124 36 160 36Z" fill="${B}" stroke-width="3"/>
<path d="M172 40C204 60 214 100 214 122C214 158 190 176 160 176C186 156 190 80 172 40Z" fill="${K}" opacity=".5" stroke="none"/>
<g stroke="${R}" stroke-width="1.2" opacity=".9"><path d="M150 78l-24 10l-10 24M126 88l-8-16M158 114l-30 18l-6 22M128 132l-16 4M176 96l24 4l12 26M200 100l10-20M170 130l16 22M186 152l12 6M140 62l-6-14"/></g>
<path d="M166 38L172 58L158 76L174 96L158 114L172 132L152 136L158 112L146 94L162 78L150 60Z" fill="${K}" stroke-width="2"/><ellipse cx="162" cy="96" rx="3" ry="6" fill="${R}" stroke="none"/></g>`,
A('uovo','breathe','50% 100%',3.4,'transform:scale(1)','transform:scale(1.03)'));},

specchio:function(c){var h=U('specchio'),o='',i,a,f;for(i=0;i<12;i++){a=i*Math.PI/6;o+='M'+(160+78*Math.cos(a)).toFixed(1)+' '+(100+98*Math.sin(a)).toFixed(1)+'l'+(10*Math.cos(a)).toFixed(1)+' '+(12*Math.sin(a)).toFixed(1);}
f=function(d){return '<path d="M104 200Q108 138 160 130Q212 138 216 200Z" fill="'+d+'" stroke-width="2.5"/><path d="M138 114Q138 70 160 66Q182 70 182 114Q182 132 160 136Q138 132 138 114Z" fill="'+d+'" stroke-width="2.5"/><path d="M148 106h8M164 106h8" stroke-width="2"/>'+T('M198 156Q218 134 210 98',8,d==='none'?'none':K);};
return S('specchio','Uno specchio il cui riflesso arriva in ritardo',c,
`<ellipse cx="160" cy="100" rx="78" ry="98" fill="${K}" stroke-width="4.5"/><path d="${o}" stroke-width="3.5"/><ellipse cx="160" cy="100" rx="71" ry="91" stroke-width="1.3"/>
<ellipse cx="160" cy="100" rx="64" ry="85" fill="${K}" stroke-width="2.5"/>
<g clip-path="url(#c_specchio)"><rect x="96" y="14" width="128" height="172" fill="${h}" opacity=".18" stroke="none"/>
<g class="v-specchio-late" opacity=".4">${f('none')}</g><g class="v-specchio-main">${f(K)}</g>
<path d="M104 78L150 24M104 98L172 20M104 118L196 24" stroke-width="1.2" opacity=".45"/><path d="M204 150l-10-18l12-12l-8-16" stroke-width="1" opacity=".6"/></g>`,
A('specchio','main','50% 50%',3.2,'transform:translateX(-7px)','transform:translateX(7px)')+A('specchio','late','50% 50%',3.2,'transform:translateX(-7px)','transform:translateX(7px)','animation-delay:.75s'),
'<clipPath id="c_specchio"><ellipse cx="160" cy="100" rx="64" ry="85"/></clipPath>');},

lanterna:function(c){var h=U('lanterna'),r='',i,a;for(i=0;i<12;i++){a=i*Math.PI/6;r+='M'+(196+80*Math.cos(a)).toFixed(1)+' '+(104+80*Math.sin(a)).toFixed(1)+'l'+(9*Math.cos(a)).toFixed(1)+' '+(9*Math.sin(a)).toFixed(1);}
var b=function(d){return T(d,4)};
return S('lanterna','Una lanterna di lumite retta da una mano scheletrica',c,
`<g class="v-lanterna-glow"><circle cx="196" cy="104" r="76" fill="${G}" opacity=".13" stroke="none"/><path d="${r}" stroke="${G}" stroke-width="1.6"/></g>
<g transform="translate(196 104) scale(1.35) translate(-190 -100)"><circle cx="190" cy="46" r="9" stroke-width="2.6"/><path d="M174 58H206L212 70H168Z" fill="${K}" stroke-width="2.6"/>
<path d="M170 70H210L206 130H174Z" fill="${G}" fill-opacity=".28" stroke-width="2.6"/><path d="M184 70L182 130M196 70L198 130" stroke-width="1.5"/>
<path d="M190 124L180 104L190 82L200 104Z" fill="${G}" stroke-width="1.4"/><path d="M190 82L200 104L190 124Z" fill="${K}" opacity=".35" stroke="none"/><path d="M178 124L170 112L180 108Z M202 124L212 114L200 110Z" fill="${G}" stroke="none"/>
<path d="M168 130H212L216 142H164Z" fill="${K}" stroke-width="2.6"/><path d="M190 142v8" stroke-width="2.2"/></g>
${T('M-4 2L112 34',11)}${T('M-4 28L112 46',8)}<path d="M16 8L92 30M24 34L96 44" stroke-width="1" opacity=".5"/>
<ellipse cx="124" cy="40" rx="14" ry="11" fill="${K}" stroke-width="3"/><path d="M116 36l8 6M124 34l6 8" stroke-width="1"/>
${b('M136 34L154 20L176 14L190 22')}${b('M136 40L156 32L176 26L186 33')}${b('M136 45L154 46L170 44L180 38')}${b('M134 50L150 62L172 54L186 42')}
<g fill="${B}" stroke="${K}" stroke-width="1"><circle cx="154" cy="20" r="3.4"/><circle cx="176" cy="14" r="3.4"/><circle cx="156" cy="32" r="3.4"/><circle cx="176" cy="26" r="3.4"/><circle cx="154" cy="46" r="3.4"/><circle cx="170" cy="44" r="3.4"/><circle cx="150" cy="62" r="3.4"/><circle cx="172" cy="54" r="3.4"/></g>
<rect y="178" width="320" height="22" fill="${h}" opacity=".4" stroke="none"/>`,
A('lanterna','glow','50% 50%',2.8,'opacity:.55','opacity:1'));},

consiglio:function(c){var h=U('consiglio'),s='',i,x,t='';
for(i=0;i<5;i++){x=40+60*i;
s+='<path d="M'+(x-21)+' 152V62L'+x+' 26L'+(x+21)+' 62V152Z" fill="'+K+'" stroke-width="3"/><path d="M'+x+' 28L'+(x+21)+' 62V152H'+x+'Z" fill="'+h+'" opacity=".5" stroke="none"/>';
if(i!==2){s+='<path d="M'+(x-26)+' 156Q'+(x-24)+' 118 '+x+' 112Q'+(x+24)+' 118 '+(x+26)+' 156Z" fill="'+K+'" stroke-width="2.5"/><circle cx="'+x+'" cy="96" r="14" fill="'+K+'" stroke-width="2.5"/>';}
s+='<path d="M'+(x-25)+' 154H'+(x+25)+'M'+(x-20)+' 154V178M'+(x+20)+' 154V178" stroke-width="3"/>';}
var cx=[70,130,190,250,160],cy=[178,178,178,178,153];
for(i=0;i<5;i++){t+='<rect x="'+(cx[i]-2.5)+'" y="'+(cy[i]-14)+'" width="5" height="14" fill="'+B+'" stroke="none"/><path class="v-consiglio-fl" d="M'+cx[i]+' '+(cy[i]-28)+'q5 8 0 13q-5-5 0-13Z" fill="'+B+'" stroke="none" style="animation-delay:-'+i*.5+'s"/>';}
return S('consiglio','Cinque sedie dall\'alto schienale, una vuota, e candele accese',c,
`${s}<path d="M0 178H320" stroke-width="3"/>${t}`,
A('consiglio','fl','50% 100%',2.4,'transform:scale(1,1);opacity:1','transform:scale(.8,1.2);opacity:.7'));},

coro:function(c){var h=U('coro'),u='',F=[[30,56,.8],[95,56,.8],[160,56,.8],[225,56,.8],[290,56,.8],[46,142,1.3],[118,142,1.3],[202,142,1.3],[274,142,1.3]],i;
for(i=0;i<F.length;i++){u+='<use href="#f_coro_'+(i%2?'b':'a')+'" transform="translate('+F[i][0]+' '+F[i][1]+') scale('+F[i][2]+')"/>';}
var f=function(n,d){return '<g id="f_coro_'+n+'"><path d="M-30 70Q-26 38 0 34Q26 38 30 70Z" fill="'+K+'" stroke-width="2.5"/><path d="M-21 46Q-26 -8 0 -30Q26 -8 21 46Q0 52 -21 46Z" fill="'+K+'" stroke-width="2.5"/><path d="M-21 46Q-26 -8 0 -30L-6 40Z" fill="'+h+'" opacity=".75" stroke="none"/><ellipse cy="8" rx="13" ry="22" fill="'+K+'" stroke-width="1.5"/><g class="v-coro-sing" style="animation-delay:'+d+'s"><ellipse cy="14" rx="8" ry="13" fill="'+K+'" stroke-width="2.6"/><path d="M-6 6q6 4 12 0M-5 22q5-4 10 0" stroke-width="1.5"/></g></g>';};
return S('coro','File di cappucci con sole bocche aperte che cantano, senza occhi',c,u,
A('coro','sing','50% 50%',2.6,'transform:scaleY(.65)','transform:scaleY(1.15)'),
f('a','0')+f('b','-1.3'));}
};
}).call(this);
