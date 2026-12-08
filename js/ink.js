/* Lo Squarcio — illustrazioni a inchiostro (mostri e ritratti), SVG inline originali */
this.SQ_INK=(function(){
var B='#e4ddc9',R='#a3141c',G='#3fb59a',F='#0d0b0a',K='#050404';
function T(id){
 var t={id:id};
 t.defs=function(){return '<defs><pattern id="'+id+'_h1" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(42)"><path d="M0 0V4" stroke="'+B+'" stroke-width=".8"/></pattern><pattern id="'+id+'_h2" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-42)"><path d="M0 0V4" stroke="'+B+'" stroke-width=".8"/></pattern></defs>';};
 t.h=function(d,o){return '<path d="'+d+'" fill="url(#'+id+'_h1)" stroke="none" opacity="'+(o||.8)+'"/>';};
 t.x=function(d,o){return t.h(d,o)+'<path d="'+d+'" fill="url(#'+id+'_h2)" stroke="none" opacity="'+(o||.8)+'"/>';};
 t.eye=function(x,y,r){return '<circle class="'+id+'_e" cx="'+x+'" cy="'+y+'" r="'+(r||2.4)+'" fill="'+R+'" stroke="none"/>';};
 t.cr=function(x,y,s,r){return '<g transform="translate('+x+' '+y+') rotate('+(r||0)+') scale('+(s||1)+')" stroke="#c8fbe9" stroke-width=".7"><path d="M-4 0L-3-9L0-20L3-9L4 0Z" fill="'+G+'"/><path d="M4 0L6-6L9-12L10-4L9 0Z" fill="#2c8a74"/><path d="M0-20L0 0" stroke="#c8fbe9" stroke-width=".4"/></g>';};
 t.m=function(s){return s+'<g transform="translate(200 0) scale(-1 1)">'+s+'</g>';};
 t.skull=function(x,y,s,e){return '<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-10 2C-12-12-6-17 0-17S12-12 10 2L7 6V11H-7V6Z"/><path d="M-7 11V16M-2 11V16M3 11V16M7 11V15" fill="none"/><ellipse cx="-4.5" cy="-3" rx="3.2" ry="3.6" fill="#000"/><ellipse cx="4.5" cy="-3" rx="3.2" ry="3.6" fill="#000"/>'+(e?'<circle class="'+id+'_e" cx="-4.5" cy="-3" r="1.5" fill="'+R+'" stroke="none"/><circle class="'+id+'_e" cx="4.5" cy="-3" r="1.5" fill="'+R+'" stroke="none"/>':'')+'<path d="M-1.5 4L0 1L1.5 4Z" fill="#000"/></g>';};
 t.drop=function(x,y,d){return '<path class="'+id+'_d" d="M'+x+' '+y+'q-2 4-2 6a2 2 0 0 0 4 0q0-2-2-6z" fill="'+R+'" stroke="none" style="animation-delay:'+(d||0)+'s"/>';};
 return t;
}
function CSS(id,k){
 var m='@keyframes '+id+'_k';
 var c={
  eye:'.'+id+'_e{animation:'+id+'_k 2.6s ease-in-out infinite}'+m+'{0%,100%{opacity:.45}50%{opacity:1}}',
  breath:'.'+id+'_b{transform-box:fill-box;transform-origin:50% 100%;animation:'+id+'_k 4s ease-in-out infinite}'+m+'{50%{transform:scale(1.025,1.035)}}',
  drip:'.'+id+'_d{animation:'+id+'_k 2.8s ease-in infinite}'+m+'{0%{transform:translateY(0);opacity:1}70%{opacity:1}100%{transform:translateY(26px);opacity:0}}',
  sway:'.'+id+'_s{transform-origin:100px 0;animation:'+id+'_k 5s ease-in-out infinite}'+m+'{0%,100%{transform:rotate(-1.8deg)}50%{transform:rotate(1.8deg)}}',
  float:'.'+id+'_f{animation:'+id+'_k 4.5s ease-in-out infinite}'+m+'{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}',
  drift:'.'+id+'_f{animation:'+id+'_k 7s ease-in-out infinite}'+m+'{0%,100%{transform:translateX(-8px)}50%{transform:translateX(8px)}}',
  pulse:'.'+id+'_f{animation:'+id+'_k 2.4s ease-in-out infinite}'+m+'{0%,100%{opacity:.2}50%{opacity:.9}}'
 };
 return '<style>@media (prefers-reduced-motion:no-preference){'+c[k]+'}</style>';
}
function S(id,c,vb,k,body,t){
 var w=vb.split(' ');
 return '<svg xmlns="http://www.w3.org/2000/svg" class="'+(c||'')+'" viewBox="'+vb+'" aria-hidden="true">'+CSS(id,k)+t.defs()+'<rect width="'+w[2]+'" height="'+w[3]+'" fill="'+K+'"/><g fill="'+F+'" stroke="'+B+'" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">'+body+'</g></svg>';
}
function M(id,k,fn){return function(c){var t=T(id);return S(id,c,'0 0 200 260',k,fn(t),t);};}
var ground=function(t,y){return t.h('M20 '+y+'Q100 '+(y-8)+' 180 '+y+'L170 '+(y+10)+'Q100 '+(y+16)+' 30 '+(y+10)+'Z',.5);};

var mostri={};
/* ---------- STRATO 0 ---------- */
mostri.ratto=M('m_ratto','drip',function(t){return ground(t,244)+
 '<path d="M152 150C176 150 196 186 178 214C170 226 182 240 197 238" fill="none" stroke-width="3"/>'+
 '<path d="M66 186L58 224L40 236L72 238L82 190ZM128 186L136 228L118 240L154 238L152 186Z"/>'+
 '<path d="M64 140C84 108 130 106 152 136C172 152 168 184 150 194L70 196C50 188 46 160 64 140Z"/>'+
 t.x('M70 170C100 190 140 190 160 170C160 188 150 194 150 194L70 196Z')+t.h('M90 112C110 104 140 112 150 134L110 126Z',.6)+
 '<path d="M72 138C54 130 38 148 20 170L34 176L28 188L54 190C72 188 82 172 80 152Z"/>'+
 '<path d="M72 134L68 110L90 124Z"/>'+
 '<path d="M24 176L30 196L37 180ZM38 182L44 198L50 184Z" fill="'+B+'"/>'+
 '<path d="M42 146L56 160M56 146L42 160" stroke="'+R+'" stroke-width="2"/>'+
 '<path d="M30 190Q42 200 52 192" fill="none" stroke="'+R+'" stroke-width="2"/>'+t.drop(37,198)+
 '<path d="M20 170L6 168M22 174L8 180M24 168L12 160" stroke-width="1"/>'+
 t.cr(104,118,.8,-8)+t.cr(130,124,.6,14)+
 '<path d="M90 130L96 122M108 134L112 124M126 142L134 136M80 154L90 150" fill="none" stroke-width="1"/>';});

mostri.ladro=M('m_ladro','eye',function(t){return ground(t,242)+
 '<path d="M68 104C50 134 38 190 44 234L158 234C164 190 150 134 132 104Z"/>'+t.x('M44 234C40 190 52 150 68 130L76 234Z')+t.h('M132 104C150 134 164 190 158 234L130 234Z',.6)+
 '<path d="M100 38C70 38 60 78 68 106L132 106C140 78 130 38 100 38Z"/>'+
 '<path d="M100 56C84 58 78 82 84 100C92 110 108 110 116 100C122 82 116 58 100 56Z" fill="#000"/>'+
 t.eye(92,82)+t.eye(109,82)+
 '<path d="M132 120C158 126 172 140 170 160" fill="none" stroke-width="7"/><path d="M132 120C158 126 172 140 170 160" fill="none" stroke="'+F+'" stroke-width="4"/>'+
 '<path d="M170 156L193 108L184 156Z" fill="'+B+'"/><path d="M164 158L188 160" stroke-width="3"/>'+
 '<path d="M68 128C44 140 38 168 56 192" fill="none" stroke-width="3"/>'+
 '<path d="M56 192L48 214M56 192L60 216M56 192L68 208" fill="none" stroke-width="1"/>'+
 '<path d="M80 176L120 170L122 180L82 188Z"/>'+t.cr(100,180,.8,10)+t.cr(90,196,.5,-20)+t.cr(112,198,.4,30)+
 '<path d="M74 44C80 60 86 60 90 54" fill="none" stroke-width="1"/>';});

mostri.cordaio=M('m_cordaio','sway',function(t){return '<g class="m_cordaio_s">'+
 '<path d="M96 0V76M104 0V76" fill="none" stroke-width="2"/><path d="M94 6L106 12M94 20L106 26M94 34L106 40M94 48L106 54M94 62L106 68" stroke-width="1" fill="none"/>'+
 '<path d="M104 140C146 130 160 80 120 90" fill="none" stroke-width="2.4"/>'+
 '<path d="M84 110C68 130 70 172 80 194L120 194C130 172 132 130 116 110Z"/>'+t.x('M84 110C68 130 70 172 80 194L100 194L96 120Z')+
 '<path d="M82 116C58 146 58 178 62 208M118 116C142 146 142 178 138 208" fill="none" stroke-width="9"/><path d="M82 116C58 146 58 178 62 208M118 116C142 146 142 178 138 208" fill="none" stroke="'+F+'" stroke-width="6"/>'+
 '<path d="M62 208L56 224M62 208L62 226M62 208L69 224M138 208L132 224M138 208L138 226M138 208L145 224" fill="none" stroke-width="1.2"/>'+
 '<path d="M86 194L80 250L98 250L100 196M104 196L108 250L124 250L116 194"/>'+t.h('M86 200L82 248L96 248L98 200Z',.8)+
 '<path d="M84 84C82 70 118 70 116 84C122 96 112 110 100 110C88 110 78 96 84 84Z" transform="rotate(10 100 90)"/>'+
 '<path d="M82 100C92 114 110 116 120 102C110 124 90 124 82 100Z" fill="none" stroke-width="2.4"/>'+
 '<path d="M88 86L96 90M110 86L102 90" stroke-width="1"/>'+t.eye(93,89,2.2)+t.eye(107,89,2.2)+
 t.cr(100,160,1.1,0)+t.cr(92,150,.7,-25)+t.cr(110,152,.6,25)+
 '<path d="M96 130L110 150M92 160L108 176" stroke="'+R+'" stroke-width="1.6" fill="none"/>'+
 '<path d="M112 108C130 116 140 140 128 170C124 180 126 188 134 192" fill="none" stroke-width="2"/>'+
 '<path d="M92 112C70 120 60 146 70 168" fill="none" stroke-width="2"/>'+
 '</g>';});

/* ---------- STRATO 1 ---------- */
mostri.scimmia=M('m_scimmia','eye',function(t){return '<path d="M0 22C60 34 140 12 200 30" fill="none" stroke-width="8"/><path d="M0 22C60 34 140 12 200 30" fill="none" stroke="'+F+'" stroke-width="5"/>'+
 '<path d="M40 24L30 12M150 22L158 8M100 22L106 10" fill="none" stroke-width="1.5"/>'+
 '<path d="M72 26C70 44 74 60 80 76M62 28C66 46 70 60 78 76M128 24C128 44 124 60 118 76M138 26C132 46 126 60 120 76" fill="none" stroke-width="1.8"/>'+
 '<path d="M78 70C70 110 80 140 100 152C120 140 132 110 122 70Z"/>'+t.x('M78 70C70 110 80 140 100 152L100 74Z')+
 '<path d="M80 92C54 120 38 170 48 218M120 92C146 120 162 170 152 218" fill="none" stroke-width="10"/><path d="M80 92C54 120 38 170 48 218M120 92C146 120 162 170 152 218" fill="none" stroke="'+F+'" stroke-width="7"/>'+
 '<path d="M48 218L34 238M48 218L44 244M48 218L54 242M48 218L62 236M152 218L166 238M152 218L156 244M152 218L146 242M152 218L138 236" fill="none" stroke-width="1.5"/>'+
 '<path d="M82 150C76 186 88 206 100 206C112 206 124 186 118 150Z"/>'+
 '<path d="M86 186Q100 200 114 186L110 202Q100 210 90 202Z" fill="#000"/><path d="M90 188L92 196M96 190L97 199M104 190L103 199M110 188L108 196" stroke-width="1" fill="'+B+'"/>'+
 t.eye(90,170,2.6)+t.eye(110,170,2.6)+'<path d="M84 164L96 170M116 164L104 170" stroke-width="1.4" fill="none"/>'+
 '<path d="M78 76C60 84 60 100 70 110M122 76C140 84 140 100 130 110" fill="none" stroke-width="1" stroke-dasharray="3 2"/>'+
 '<path d="M94 80L92 104M106 80L108 104M100 82V120" fill="none" stroke-width=".8"/>'+t.cr(100,130,.6,180)+
 '<path d="M90 206V236M110 206V244" fill="none" stroke-width=".8" stroke-dasharray="1 3"/>';});

mostri.falco=M('m_falco','eye',function(t){return t.m('<path d="M96 128C70 96 30 82 4 104L28 106L10 126L36 126L22 150L50 142L40 164C70 150 90 150 98 148Z"/>'+t.x('M96 130C70 100 36 90 14 112L96 148Z',.7)+'<path d="M40 112L84 140M30 120L80 144M24 132L74 148" fill="none" stroke-width="1"/>')+
 '<path d="M86 100C84 140 90 176 100 204C110 176 116 140 114 100Z"/>'+t.x('M86 100C84 140 90 176 100 204L100 110Z')+
 '<path d="M92 128L108 128M92 140L108 140M94 152L106 152M96 164L104 164" stroke-width="1" fill="none"/>'+
 '<path d="M100 58C84 58 80 84 88 102L112 102C120 84 116 58 100 58Z"/>'+
 '<path d="M100 66C96 52 104 38 118 34C112 46 108 52 104 66ZM100 66C104 56 98 42 84 40C92 50 94 56 96 66Z"/>'+
 '<path d="M92 88C86 98 90 106 100 106C110 106 114 98 108 88C102 96 98 96 92 88Z" fill="'+B+'"/><path d="M98 98L104 98" stroke="'+R+'"/>'+
 '<path d="M88 76L96 84M96 76L88 84M104 76L112 84M112 76L104 84" stroke="'+R+'" stroke-width="1.8" fill="none"/>'+
 '<ellipse class="m_falco_e" cx="92" cy="80" rx="1.6" ry="1.6" fill="'+R+'" stroke="none"/><ellipse class="m_falco_e" cx="108" cy="80" rx="1.6" ry="1.6" fill="'+R+'" stroke="none"/>'+
 '<path d="M90 200L78 232L66 240M90 200L88 238L84 248M110 200L122 232L134 240M110 200L112 238L116 248" fill="none" stroke-width="2.2"/>'+
 '<path d="M66 240L60 232M84 248L80 238M134 240L140 232M116 248L120 238" stroke-width="1.5" fill="none"/>'+
 t.cr(100,170,.5,0);});

mostri.madre=M('m_madre','breath',function(t){return t.h('M20 246Q100 232 180 246L174 256H26Z',.5)+
 '<path d="M70 210C40 220 20 236 6 252L40 250C60 240 80 236 92 230ZM130 210C160 220 180 236 194 252L160 250C140 240 120 236 108 230ZM88 232C86 244 84 250 80 258L98 256ZM112 232C114 244 118 250 124 258L106 256Z"/>'+
 '<path d="M72 96C40 80 24 56 18 20M128 96C160 80 176 56 182 20M74 120C40 124 20 110 6 84M126 120C160 124 180 110 194 84M80 70C70 50 70 30 78 8M120 70C130 50 130 30 122 8" fill="none" stroke-width="7"/><path d="M72 96C40 80 24 56 18 20M128 96C160 80 176 56 182 20M74 120C40 124 20 110 6 84M126 120C160 124 180 110 194 84M80 70C70 50 70 30 78 8M120 70C130 50 130 30 122 8" fill="none" stroke="'+F+'" stroke-width="4.4"/>'+
 '<path d="M18 20L10 10M18 20L26 8M182 20L190 10M182 20L174 8M6 84L0 74M194 84L200 74M78 8L72 0M122 8L128 0" fill="none" stroke-width="1.6"/>'+
 '<path d="M30 60C28 90 34 100 30 130M170 62C172 90 166 100 170 130M60 44L58 76M144 44L146 80" fill="none" stroke-width=".9" stroke-dasharray="1 2.5"/>'+
 '<g class="m_madre_b"><path d="M72 230C60 200 62 150 68 112C70 78 84 60 100 60C116 60 130 78 132 112C138 150 140 200 128 230C116 238 84 238 72 230Z"/>'+t.x('M72 230C60 200 62 150 68 112L84 110L88 232Z')+t.h('M132 112C138 150 140 200 128 230L116 232L118 120Z',.6)+
 '<path d="M80 130C92 138 108 138 120 130M78 150C92 158 108 158 122 150M80 170C92 178 108 178 120 170" fill="none" stroke-width="1.6"/>'+
 '<path d="M86 124V176M114 124V176" fill="none" stroke-width=".8" opacity=".6"/>'+
 '<path d="M100 182C90 190 90 214 100 224C110 214 110 190 100 182Z" fill="#000"/><path d="M92 192L96 200L100 192L104 200L108 192M94 214L98 206L102 214L106 206" fill="none" stroke-width="1.2"/><path d="M100 206V224" stroke="'+R+'" stroke-width="2.4"/>'+
 '<path d="M86 84C86 72 114 72 114 84C114 96 86 96 86 84Z" fill="#000"/>'+t.eye(93,84,2.6)+t.eye(107,84,2.6)+
 '<path d="M84 76L98 82M116 76L102 82" stroke-width="1.6" fill="none"/>'+
 t.cr(78,130,1,-30)+t.cr(122,146,.9,28)+t.cr(100,104,.6,0)+
 '</g>'+
 '<path d="M72 150C60 160 62 176 72 184" fill="none" stroke="'+R+'" stroke-width="1.6"/>';});

/* ---------- STRATO 2 ---------- */
mostri.corista=M('m_corista','float',function(t){return '<g class="m_corista_f">'+
 '<path d="M100 26C72 32 58 66 62 98C50 148 38 196 32 238L70 222L100 244L130 222L168 238C162 196 150 148 138 98C142 66 128 32 100 26Z"/>'+
 t.x('M62 98C50 148 38 196 32 238L70 222L80 130Z')+t.h('M138 98C150 148 162 196 168 238L130 222L124 130Z',.6)+
 '<path d="M84 130C80 170 76 200 70 222M116 130C120 170 124 200 130 222M100 140V240" fill="none" stroke-width="1" opacity=".8"/>'+
 '<path d="M66 98C34 108 14 140 22 174L46 168C44 148 56 130 74 122Z"/><path d="M134 98C166 108 186 140 178 174L154 168C156 148 144 130 126 122Z"/>'+
 '<path d="M22 174L14 190L34 184L46 192L46 168Z"/><path d="M178 174L186 190L166 184L154 192L154 168Z"/>'+
 '<path d="M100 46C80 48 76 76 82 96C90 112 110 112 118 96C124 76 120 48 100 46Z" fill="#000"/>'+
 '<path d="M100 74C90 76 90 96 100 100C110 96 110 76 100 74Z" fill="'+R+'" opacity=".85" stroke-width="1.2"/><path d="M92 82L108 82M93 92L107 92" stroke-width=".8"/>'+
 '<circle class="m_corista_e" cx="92" cy="62" r="1.4" fill="'+B+'" stroke="none"/><circle class="m_corista_e" cx="108" cy="62" r="1.4" fill="'+B+'" stroke="none"/>'+
 '<path d="M54 40C44 52 44 70 52 82M146 40C156 52 156 70 148 82M42 30C28 48 28 78 40 94M158 30C172 48 172 78 160 94" fill="none" stroke-width="1" stroke-dasharray="1 3"/>'+
 t.cr(96,200,.7,10)+'</g>';});

mostri.ossario=M('m_ossario','eye',function(t){return ground(t,242)+
 '<path d="M24 200C30 150 70 112 118 120C160 128 180 170 172 212L152 234L40 234Z"/>'+t.x('M24 200C30 160 56 130 96 124L100 234L40 234Z',.7)+t.h('M140 130C170 150 176 190 172 212L152 234L120 234Z',.6)+
 '<path d="M64 150C80 140 110 136 130 144M54 172C80 160 120 158 150 168M50 194C80 182 124 182 160 194" fill="none" stroke-width="2.4"/>'+
 '<path d="M82 144L84 196M104 140V194M126 146L124 196M64 160L66 200M146 160L144 200" fill="none" stroke-width="1.4"/>'+
 '<path d="M30 206C20 220 10 224 6 238M44 224C36 236 28 242 18 250" fill="none" stroke-width="5"/><path d="M30 206C20 220 10 224 6 238M44 224C36 236 28 242 18 250" fill="none" stroke="'+F+'" stroke-width="2.6"/>'+
 '<path d="M6 238L0 232M6 238L2 246M6 238L10 246M18 250L12 256M18 250L22 258" fill="none" stroke-width="1.4"/>'+
 '<path d="M100 130C120 100 110 70 140 60C160 54 176 70 170 90" fill="none" stroke-width="6"/><path d="M100 130C120 100 110 70 140 60C160 54 176 70 170 90" fill="none" stroke="'+F+'" stroke-width="3.2"/>'+
 '<path d="M170 90L180 100M170 90L162 102M170 90L176 82" fill="none" stroke-width="1.6"/>'+
 t.skull(66,142,2.2,1)+t.skull(142,176,1.5,0)+t.skull(100,204,1.1,1)+t.skull(30,170,1,0)+t.skull(160,128,1.2,0)+
 '<path d="M118 160C124 158 128 164 124 170" fill="none" stroke="'+R+'" stroke-width="1.6"/>'+t.cr(100,128,.8,-10)+t.cr(176,180,.7,20);});

mostri.tessitore=M('m_tessitore','eye',function(t){
 function face(x,y,s,e){return '<g transform="translate('+x+' '+y+') scale('+s+')"><ellipse rx="9" ry="12" fill="#1a1612"/><path d="M-5-3L-2-3M2-3L5-3M-3 6Q0 8 3 6" fill="none" stroke-width="1"/>'+(e?'<circle class="m_tessitore_e" cx="-3.5" cy="-3" r="1.4" fill="'+R+'" stroke="none"/>':'')+'<path d="M-9-2L-12-4M9-2L12-4M-8 6L-11 8" stroke-width=".7"/></g>';}
 return ground(t,246)+
 '<path d="M100 130C84 140 80 200 74 250M100 130C116 140 120 200 126 250" fill="none" stroke-width="9"/><path d="M100 130C84 140 80 200 74 250M100 130C116 140 120 200 126 250" fill="none" stroke="'+F+'" stroke-width="6"/>'+
 '<path d="M70 250L62 258L84 258ZM130 250L138 258L116 258Z"/>'+
 '<path d="M70 96C60 130 70 170 90 190L110 190C130 170 140 130 130 96Z"/>'+t.x('M70 96C60 130 70 170 90 190L100 190L96 100Z')+
 '<path d="M70 104C44 120 28 150 30 190M130 104C156 120 172 150 170 190" fill="none" stroke-width="8"/><path d="M70 104C44 120 28 150 30 190M130 104C156 120 172 150 170 190" fill="none" stroke="'+F+'" stroke-width="5"/>'+
 '<path d="M74 114C58 100 40 90 34 70M126 114C142 100 160 90 166 70" fill="none" stroke-width="7"/><path d="M74 114C58 100 40 90 34 70M126 114C142 100 160 90 166 70" fill="none" stroke="'+F+'" stroke-width="4"/>'+
 '<path d="M34 70L28 42M34 70L40 40M166 70L160 40M166 70L172 42M30 190L22 214M30 190L36 216M170 190L164 216M170 190L178 214" fill="none" stroke-width="1.4"/>'+
 '<path d="M22 214L16 250M178 214L184 250M28 42L26 14M172 42L174 14" stroke-width=".8" fill="none"/><path d="M26 14L22 8M174 14L178 8" stroke-width="2.5"/>'+
 face(86,128,1.1,0)+face(112,150,1,0)+face(94,172,.8,1)+face(42,170,.8,0)+face(160,168,.8,0)+
 '<path d="M80 120L92 136M104 124L112 140M88 164L100 180" stroke-width=".9" fill="none" stroke-dasharray="2 1.5"/>'+
 '<path d="M82 60C80 40 120 40 118 60C122 80 110 96 100 96C90 96 78 80 82 60Z"/>'+
 '<path d="M82 60C100 62 106 56 118 58M100 40V96M90 76H112" fill="none" stroke-width=".9" stroke-dasharray="2 1.5"/>'+
 '<ellipse cx="92" cy="66" rx="3.6" ry="2.4" fill="#000"/><ellipse cx="108" cy="66" rx="3.6" ry="2.4" fill="#000"/>'+t.eye(92,66,1.6)+t.eye(108,66,1.6)+
 '<path d="M92 84Q100 90 108 84" fill="none" stroke="'+R+'" stroke-width="1.4"/>'+
 t.cr(130,130,.5,40);});

/* ---------- STRATO 3 ---------- */
mostri.medusa=M('m_medusa','float',function(t){return '<g class="m_medusa_f">'+
 '<path d="M30 112C30 44 170 44 170 112C150 102 132 118 100 110C68 118 50 102 30 112Z"/>'+
 t.x('M30 112C30 70 56 50 90 48C60 70 56 100 50 106C42 106 36 108 30 112Z',.8)+
 '<path d="M52 108C48 72 70 54 100 52M148 108C152 72 130 54 100 52M76 108C72 80 86 62 100 52M124 108C128 80 114 62 100 52" fill="none" stroke-width=".9" opacity=".7"/>'+
 '<path d="M88 100C86 86 92 78 100 78C108 78 114 86 112 100" fill="none" stroke-width="1.2"/><path d="M90 84C90 78 110 78 110 84" fill="#000"/><path d="M92 90L96 100M100 88V100M108 90L104 100" stroke-width="1" fill="none"/>'+
 '<circle class="m_medusa_e" cx="100" cy="72" r="3" fill="'+R+'" stroke="none"/>'+
 '<path d="M42 112C34 150 54 176 40 226M62 112C58 150 74 180 60 238M82 112C80 140 92 176 82 214M100 112C102 150 96 176 104 242M120 112C122 140 110 180 124 220M140 112C146 150 128 176 142 236M158 112C168 140 150 170 164 214" fill="none" stroke-width="1.6"/>'+
 '<path d="M40 226L34 222M60 238L54 240M104 242L110 246M142 236L148 238M164 214L170 212" stroke-width="1.4" fill="none"/>'+
 '<path d="M46 150L52 148M60 176L66 178M130 160L136 158M142 190L148 188M80 160L86 162" stroke-width="2.4" fill="none"/>'+
 t.cr(150,70,.5,40)+'</g>';});

mostri.pescatore=M('m_pescatore','drip',function(t){return t.h('M0 226Q50 216 100 226T200 224V260H0Z',.5)+
 '<path d="M0 232Q50 224 100 232T200 230" fill="none" stroke-width=".8"/>'+
 '<path d="M52 250L58 200L148 206L146 250Z"/>'+t.x('M52 250L58 200L80 202L76 250Z',.6)+
 '<path d="M62 204C54 180 54 130 72 106L116 104C128 132 126 180 120 204Z"/>'+t.x('M62 204C54 180 54 130 72 106L90 110L84 204Z')+
 '<path d="M70 108C64 94 76 82 90 80L112 82C126 88 130 100 122 110Z"/>'+
 '<path d="M44 84C60 70 70 66 100 66C130 66 142 72 158 84C130 80 70 80 44 84Z"/><path d="M76 82C78 56 122 56 124 82" /><path d="M76 74L124 74" fill="none" stroke-width="1"/>'+
 '<path d="M82 98C84 90 116 90 118 98C120 118 112 128 100 128C88 128 80 118 82 98Z"/>'+
 '<path d="M86 100L96 102M104 102L114 100" stroke-width="2" fill="none"/><path d="M86 99L96 105M104 105L114 99" stroke="'+R+'" stroke-width="1" fill="none"/>'+
 '<path d="M84 118C82 134 90 148 100 150C110 148 118 134 116 118C108 124 92 124 84 118Z" fill="'+B+'" opacity=".85" stroke-width="1"/><path d="M92 126V146M100 128V150M108 126V146" stroke="'+F+'" stroke-width=".8"/>'+
 '<path d="M116 124C140 120 156 100 164 64" fill="none" stroke-width="6"/><path d="M116 124C140 120 156 100 164 64" fill="none" stroke="'+F+'" stroke-width="3"/>'+
 '<path d="M64 130C50 150 60 168 76 164" fill="none" stroke-width="6"/><path d="M64 130C50 150 60 168 76 164" fill="none" stroke="'+F+'" stroke-width="3"/>'+
 '<path d="M150 112C170 70 184 30 196 6" fill="none" stroke-width="3"/><path d="M196 6C200 60 194 120 190 190" fill="none" stroke-width=".9"/>'+
 '<path d="M190 190C186 196 192 202 196 198" fill="none" stroke-width="1.6"/>'+
 '<path d="M184 202L196 204L192 216L182 212Z" fill="'+B+'" stroke-width="1"/><path d="M185 206L195 208" stroke="'+R+'" stroke-width="1.6"/>'+t.drop(188,214)+
 '<path d="M20 234L40 236M16 240L44 242M22 246L36 247" stroke-width="1" fill="none"/>'+
 t.cr(66,180,.5,-30)+t.cr(120,170,.5,25);});

mostri.leviatano=M('m_leviatano','drift',function(t){return '<path d="M0 260V100C20 60 60 40 100 40C140 40 180 60 200 100V260Z"/>'+t.x('M0 260V100C14 70 40 50 66 44C40 80 36 150 40 260Z',.7)+t.h('M200 100C190 70 170 52 150 44C170 80 166 150 162 260L200 260Z',.5)+
 '<path d="M20 90C50 70 70 66 100 66M180 90C150 70 130 66 100 66M44 66C60 52 80 48 100 48M156 66C140 52 120 48 100 48" fill="none" stroke-width="1" opacity=".7"/>'+
 '<path d="M100 70C46 70 20 120 24 160C28 214 66 244 100 244C134 244 172 214 176 160C180 120 154 70 100 70Z" fill="#000"/>'+
 '<path d="M100 70C54 70 24 114 24 160L40 150L44 112L62 126L70 90L84 108L100 76L116 108L130 90L138 126L156 112L160 150L176 160C176 114 146 70 100 70Z" fill="'+B+'" stroke-width="1.2"/>'+
 '<path d="M100 244C58 244 28 214 24 160L40 170L44 204L62 190L70 226L84 208L100 238L116 208L130 226L138 190L156 204L160 170L176 160C172 214 142 244 100 244Z" fill="'+B+'" stroke-width="1.2"/>'+
 '<path d="M70 120C62 140 62 176 74 200M130 120C138 140 138 176 126 200M100 110V210" fill="none" stroke="'+R+'" stroke-width="1.2" opacity=".8"/>'+
 '<path d="M100 130C70 130 56 150 60 168C66 192 86 204 100 204C114 204 134 192 140 168C144 150 130 130 100 130Z" fill="#000" stroke-width="1"/>'+
 '<circle cx="100" cy="168" r="4" fill="'+R+'" stroke="none" opacity=".7"/>'+
 '<g class="m_leviatano_f"><path d="M-10 128H70M120 142H210M10 186H80M140 200H214M-10 232H60M110 248H200" fill="none" stroke-width="2.4" opacity=".55"/></g>'+
 '<path d="M58 70C44 66 34 72 32 82C40 88 52 86 58 78Z"/><path d="M142 70C156 66 166 72 168 82C160 88 148 86 142 78Z"/><circle cx="46" cy="78" r="3.4" fill="'+R+'" stroke="none"/><circle cx="154" cy="78" r="3.4" fill="'+R+'" stroke="none"/>'+
 '<path d="M30 140C14 150 10 176 18 196M170 140C186 150 190 176 182 196" fill="none" stroke-width="1.4"/>'+
 t.cr(20,120,.9,-40)+t.cr(180,126,.8,40)+t.cr(100,52,.7,0)+'<path d="M96 52L90 40M104 52L112 38" stroke-width="1.2" fill="none"/>';});

/* ---------- STRATO 4 ---------- */
mostri.guardiano=M('m_guardiano','eye',function(t){return ground(t,246)+
 t.m('<path d="M98 168L90 234L64 240L64 250L98 250Z"/><path d="M76 176H98V200H78Z"/>'+'<path d="M96 78H56L40 96V132L60 140H96Z"/><path d="M56 78L48 66L72 62L96 70Z"/>'+'<path d="M56 136C34 148 24 176 28 206L54 208L64 160Z"/><path d="M28 206L22 236L56 238L54 208Z"/>')+
 '<path d="M72 74H128V150H72Z"/>'+t.x('M72 74H128V150H72Z',.35)+
 '<path d="M72 54C74 36 126 36 128 54V76H72Z"/><path d="M80 52H120V62H80Z" fill="#000"/><path d="M84 57H116" stroke="'+R+'" stroke-width="2.6"/>'+t.eye(100,57,2)+
 '<path d="M100 38V50M88 44H112" stroke-width="1" fill="none"/>'+
 '<path d="M82 100H118V132H82Z"/><path d="M88 106H112M88 112H112M88 118H112M88 124H112" stroke-width="1" fill="none"/>'+
 '<path d="M84 98L96 128L90 150" fill="none" stroke-width="1.8"/>'+t.cr(104,112,.9,10)+t.cr(94,118,.6,-30)+
 '<path d="M72 150H128V174H72Z"/><path d="M86 150V174M100 150V174M114 150V174" stroke-width="1" fill="none"/>'+
 '<circle cx="64" cy="90" r="1.4" fill="'+B+'"/><circle cx="136" cy="90" r="1.4" fill="'+B+'"/><circle cx="80" cy="82" r="1.2" fill="'+B+'"/><circle cx="120" cy="82" r="1.2" fill="'+B+'"/><circle cx="48" cy="96" r="1.4" fill="'+B+'"/><circle cx="152" cy="96" r="1.4" fill="'+B+'"/>'+
 '<path d="M40 120L56 128L48 142M156 160L142 172" fill="none" stroke-width="1.4"/>'+
 '<path d="M18 238L8 252M182 238L192 252" stroke-width="1.2" fill="none"/>';});

mostri.annegato=M('m_annegato','drip',function(t){return t.h('M30 248Q100 238 170 248L164 258H36Z',.5)+
 '<path d="M80 150L74 240L96 240L100 170L104 170L108 240L128 240L122 150Z"/>'+t.x('M80 150L74 240L96 240L98 150Z',.8)+
 '<path d="M72 80C56 110 54 150 66 176C78 190 122 190 134 176C146 150 144 110 128 80Z"/>'+t.x('M72 80C56 110 54 150 66 176L100 190L100 90Z',.7)+
 '<path d="M72 92C48 120 46 160 54 206M128 92C152 120 154 160 146 206" fill="none" stroke-width="12"/><path d="M72 92C48 120 46 160 54 206M128 92C152 120 154 160 146 206" fill="none" stroke="'+F+'" stroke-width="9"/>'+
 '<path d="M54 206L46 232M54 206L52 234M54 206L60 232M146 206L140 232M146 206L148 234M146 206L154 232" fill="none" stroke-width="1.4"/>'+
 '<path d="M86 106L114 106L114 128C114 138 100 144 100 144C100 144 86 138 86 128Z" stroke-width="1.4"/><path d="M92 112H108M100 112V138" stroke-width="1" fill="none"/>'+
 '<path d="M82 52C82 30 118 30 118 52C122 76 110 86 100 86C90 86 78 76 82 52Z"/>'+
 '<path d="M80 44C66 56 62 84 70 112M84 40C78 68 80 96 76 122M118 40C124 68 122 96 126 122M120 44C134 56 138 84 130 112" fill="none" stroke-width="1.2"/>'+
 '<ellipse cx="92" cy="56" rx="4" ry="3.2" fill="'+B+'" stroke-width="1"/><ellipse cx="108" cy="56" rx="4" ry="3.2" fill="'+B+'" stroke-width="1"/>'+t.eye(92,56,1.5)+t.eye(108,56,1.5)+
 '<path d="M92 70C96 80 104 80 108 70C104 74 96 74 92 70Z" fill="#000"/>'+
 '<path d="M66 150V196M84 176V210M116 176V212M134 150V196" fill="none" stroke-width=".8" stroke-dasharray="1.5 4"/>'+
 t.drop(66,196,0)+t.drop(116,206,1)+t.drop(138,196,1.8)+t.drop(84,208,.6)+
 t.cr(124,160,.5,20);});

mostri.campanaro=M('m_campanaro','pulse',function(t){return '<path d="M86 0V30M114 0V30" stroke-width="2.4" fill="none"/>'+
 '<path d="M0 8H200" stroke-width="5" fill="none"/>'+
 t.m('<path d="M44 8V50M44 50C34 54 30 70 32 88L56 88C58 70 54 54 44 50Z"/><path d="M32 88H56" fill="none"/><circle cx="44" cy="96" r="3" fill="#000"/>')+
 '<path d="M62 30C62 14 138 14 138 30C138 70 164 120 172 150C150 156 50 156 28 150C36 120 62 70 62 30Z"/>'+t.x('M62 30C62 14 80 14 80 30C80 70 54 120 46 152L28 150C36 120 62 70 62 30Z',.8)+
 '<path d="M66 54C100 62 126 54 136 52M52 96C100 108 144 96 154 94M40 130C100 142 160 130 164 130" fill="none" stroke-width="1.6"/>'+
 '<path d="M30 150C60 160 140 160 170 150L174 160C140 172 60 172 26 160Z"/>'+
 '<path d="M68 60L76 74L66 90M126 80L134 94L124 110" fill="none" stroke="'+B+'" stroke-width="1.2"/>'+
 '<path d="M42 160C40 190 54 212 66 214M158 160C160 190 146 212 134 214" fill="none" stroke-width="2.4"/>'+
 '<path d="M64 162L62 216L138 216L136 162Z" fill="#000"/>'+
 '<path d="M70 162V176L76 164L82 178L88 164L94 180L100 164L106 180L112 164L118 178L124 164L130 176V162" fill="'+B+'" stroke-width="1"/>'+
 t.eye(84,192,3)+t.eye(116,192,3)+'<path d="M76 186L92 194M124 186L108 194" stroke-width="1.6" fill="none"/>'+
 '<path d="M100 170V230" stroke-width="2.4" fill="none"/><circle cx="100" cy="232" r="9" fill="#000"/><path d="M96 230L104 230" stroke="'+R+'" stroke-width="2"/>'+
 '<path d="M64 200C56 222 62 238 72 250M136 200C144 222 138 238 128 250" fill="none" stroke-width="5"/><path d="M64 200C56 222 62 238 72 250M136 200C144 222 138 238 128 250" fill="none" stroke="'+F+'" stroke-width="2.6"/>'+
 '<g class="m_campanaro_f" fill="none" stroke-width="1.2"><path d="M8 120C-2 140-2 180 8 200M20 130C12 148 12 172 20 190M192 120C202 140 202 180 192 200M180 130C188 148 188 172 180 190"/></g>'+
 t.cr(150,100,.8,30)+t.cr(52,110,.7,-30);});

/* ---------- STRATO 5 ---------- */
mostri.eco_vivente=M('m_eco_vivente','drift',function(t){
 var fig='<path d="M100 40C80 40 74 70 82 90C70 100 64 130 66 170C66 200 60 226 54 250C70 240 84 236 94 214C98 230 90 244 86 254C100 246 106 230 106 214C114 236 126 244 142 250C132 226 134 200 134 170C136 130 130 100 118 90C126 70 120 40 100 40Z"/>';
 return '<g class="m_eco_vivente_f" opacity=".28" stroke-dasharray="3 3" transform="translate(-14 0)">'+fig+'</g><g opacity=".5" stroke-dasharray="2 4" transform="translate(12 6)">'+fig+'</g>'+
 fig+t.x('M66 170C66 130 72 104 82 92L96 100L84 230L54 250C60 226 66 200 66 170Z',.7)+
 '<path d="M72 120C50 130 34 150 30 180M128 120C150 130 166 150 170 180" fill="none" stroke-width="5"/><path d="M72 120C50 130 34 150 30 180M128 120C150 130 166 150 170 180" fill="none" stroke="'+F+'" stroke-width="2.6"/>'+
 '<path d="M30 180L22 196M30 180L30 198M30 180L38 196M170 180L178 196M170 180L170 198M170 180L162 196" fill="none" stroke-width="1.2"/>'+
 '<ellipse cx="100" cy="68" rx="12" ry="19" fill="#000"/><ellipse cx="100" cy="72" rx="7" ry="12" fill="'+R+'" stroke="none" opacity=".85"/><path d="M92 62L96 76L100 62L104 76L108 62" fill="none" stroke-width="1"/>'+
 '<path d="M88 52Q92 48 96 52M104 52Q108 48 112 52" fill="none" stroke-width="1"/>'+
 '<path d="M76 66C62 56 60 36 70 24M124 66C138 56 140 36 130 24M66 76C48 64 44 40 54 22M134 76C152 64 156 40 146 22" fill="none" stroke-width="1" stroke-dasharray="1 3" />'+
 '<path d="M90 130Q100 124 110 130M88 150Q100 144 112 150M90 170Q100 164 110 170" fill="none" stroke-width="1" opacity=".8"/>'+
 t.cr(100,160,.8,0)+t.cr(88,176,.5,-20);});

mostri.riflesso=M('m_riflesso','eye',function(t){
 var f='<path d="M88 130L90 90L110 90L112 130Z"/><path d="M82 90C76 70 80 62 90 58L110 58C120 62 124 70 118 90Z"/>'+
 '<path d="M82 74C58 82 44 100 44 126M118 74C142 84 154 100 156 122" fill="none" stroke-width="8"/><path d="M82 74C58 82 44 100 44 126M118 74C142 84 154 100 156 122" fill="none" stroke="'+F+'" stroke-width="5"/>'+
 '<path d="M156 122L168 20L162 20L148 120Z" fill="'+B+'" stroke-width="1"/><path d="M144 122H164" stroke-width="3"/>'+
 '<path d="M84 34C84 20 116 20 116 34C118 48 108 58 100 58C92 58 82 48 84 34Z"/><path d="M82 30C86 18 114 18 118 30L112 26L100 22L88 26Z" fill="'+B+'" stroke="none"/>'+
 '<path d="M88 40L96 42M104 42L112 40" stroke-width="1.6" fill="none"/>'+t.eye(92,43,1.8)+t.eye(108,43,1.8)+
 '<path d="M90 50Q100 58 110 50" fill="none" stroke="'+B+'" stroke-width="1"/><path d="M92 50L94 54M98 52L99 56M104 52L103 56M108 50L106 54" stroke-width=".8" fill="none"/>';
 return '<defs><g id="m_riflesso_f">'+f+'</g></defs>'+
 '<path d="M34 8L166 4L176 130L170 252L28 254L22 130Z" fill="#0a0909"/>'+
 '<g transform="translate(0 8) translate(100 134) scale(1.1) translate(-100 -134)"><use href="#m_riflesso_f"/></g>'+
 '<g opacity=".75" transform="translate(0 284) scale(1 -1)"><g transform="translate(0 8) translate(100 134) scale(1.1) translate(-100 -134)"><use href="#m_riflesso_f"/></g></g>'+t.h('M23 144L177 146L170 252L28 254Z',.55)+
 '<path d="M22 142L178 144" fill="none" stroke-width="2"/>'+
 '<path d="M100 140L92 110L78 98M100 140L116 120L134 124M100 140L96 176L80 196M100 140L112 170L128 186M100 140L100 220" fill="none" stroke-width="1" />'+
 '<path d="M60 20L72 36L56 52M140 28L130 44" fill="none" stroke-width=".9"/>'+
 '<path d="M30 80L40 88L28 96ZM170 200L162 192L172 184Z" fill="'+B+'" stroke="none"/>'+
 '<path d="M96 70L100 140L106 200" fill="none" stroke="'+R+'" stroke-width="1.4"/>'+t.cr(40,226,.8,-14)+t.cr(160,60,.6,14);});

mostri.chiamante=M('m_chiamante','eye',function(t){var i,s='';
 for(i=0;i<10;i++){var a=i/10*6.283,x=100+Math.cos(a)*72,y=122+Math.sin(a)*102;s+=t.eye(x.toFixed(0),y.toFixed(0),2.2)+'<path d="M'+(x-6).toFixed(0)+' '+y.toFixed(0)+'Q'+x.toFixed(0)+' '+(y-4).toFixed(0)+' '+(x+6).toFixed(0)+' '+y.toFixed(0)+'" fill="none" stroke-width="1"/>';}
 return '<path d="M100 6C50 20 18 70 22 130C26 190 56 238 100 254C144 238 174 190 178 130C182 70 150 20 100 6Z"/>'+t.x('M100 6C50 20 18 70 22 130C26 190 56 238 100 254L100 200C60 190 46 140 52 100C56 60 76 30 100 6Z',.7)+
 '<path d="M100 28C66 40 44 80 46 130C48 180 70 214 100 228C130 214 152 180 154 130C156 80 134 40 100 28Z" fill="#000"/>'+
 '<path d="M100 28L94 44L84 34L82 52L70 46L72 66L58 66L64 84L50 90L60 104M100 28L106 44L116 34L118 52L130 46L128 66L142 66L136 84L150 90L140 104M100 228L94 212L84 222L82 204L70 210L72 190L58 190L64 172L50 166L60 152M100 228L106 212L116 222L118 204L130 210L128 190L142 190L136 172L150 166L140 152" fill="'+B+'" stroke-width="1"/>'+
 s+
 '<path d="M100 60C82 60 70 90 74 130C78 170 90 200 100 210C110 200 122 170 126 130C130 90 118 60 100 60Z" fill="'+R+'" opacity=".5" stroke="none"/>'+
 '<path d="M100 60C82 60 70 90 74 130C78 170 90 200 100 210C110 200 122 170 126 130C130 90 118 60 100 60Z" fill="#000" opacity=".85" stroke-width="1"/>'+
 '<path d="M72 250C62 230 62 200 72 180M128 250C138 230 138 200 128 180M88 250C84 226 90 200 96 186M112 250C116 226 110 200 104 186" fill="none" stroke-width="3"/>'+
 '<path d="M72 180L66 168L72 172L74 164L78 174M128 180L134 168L128 172L126 164L122 174M96 186L94 176L98 180L100 172L102 180L106 176L104 186" fill="none" stroke-width="1.2"/>'+
 '<path d="M100 76V190" stroke="'+R+'" stroke-width="1.4"/><circle cx="100" cy="130" r="9" fill="'+R+'" stroke-width="1.2"/><ellipse class="m_chiamante_e" cx="100" cy="130" rx="2.4" ry="7" fill="#000" stroke="none"/>'+
 t.cr(30,60,1,-30)+t.cr(172,70,.9,30)+t.cr(26,190,.8,-10)+t.cr(176,200,1,12)+t.cr(100,12,.8,0);});

mostri.smarrito=M('m_smarrito','breath',function(t){return ground(t,244)+
 '<g class="m_smarrito_b"><path d="M84 148L80 238L100 238L102 170L106 170L110 238L130 238L122 148Z"/>'+t.x('M84 148L80 238L98 238L98 150Z',.8)+
 '<path d="M76 238L66 246H100L98 238ZM108 238L110 246H142L130 238Z"/>'+
 '<path d="M76 84C64 110 66 140 74 156C90 164 118 164 128 156C136 140 136 110 124 84Z"/>'+t.x('M76 84C64 110 66 140 74 156L100 160L100 90Z',.7)+
 '<path d="M76 92C58 110 52 140 56 176M124 92C148 100 164 120 170 148" fill="none" stroke-width="10"/><path d="M76 92C58 110 52 140 56 176M124 92C148 100 164 120 170 148" fill="none" stroke="'+F+'" stroke-width="7"/>'+
 '<path d="M56 176L50 196M56 176L58 198M56 176L64 194M170 148L184 156M170 148L186 144M170 148L182 134M170 148L176 166" fill="none" stroke-width="1.4"/>'+
 '<path d="M122 104L148 80L150 98L136 118ZM132 90L158 62L156 84L140 104Z" fill="'+G+'" stroke="#c8fbe9" stroke-width=".8"/>'+t.cr(128,100,1.3,24)+t.cr(140,114,.9,60)+t.cr(70,102,.7,-30)+
 '<path d="M82 112C78 124 84 134 94 134C104 134 108 124 102 112Z" fill="#000" stroke-width="1.2"/><path d="M84 114L86 120L90 114L94 121L98 114L101 120" fill="'+B+'" stroke-width=".8"/><path d="M88 130Q94 126 100 130" stroke="'+R+'" stroke-width="1.6" fill="none"/>'+
 '<ellipse cx="108" cy="146" rx="8" ry="4" fill="#000" stroke-width="1.2"/><path d="M102 145L104 148L106 145L108 148L110 145L112 148L114 145" fill="none" stroke-width=".8"/>'+
 '<ellipse cx="60" cy="150" rx="3.5" ry="7" fill="#000" stroke-width="1.2" /><path d="M58 146H62M58 150H62M58 154H62" stroke-width=".7"/>'+
 '<path d="M82 52C80 34 120 34 118 52C124 70 112 84 100 84C88 84 76 70 82 52Z" transform="rotate(-8 100 60)"/>'+
 '<path d="M72 44C76 28 124 26 130 42L118 44L84 44Z" fill="'+F+'"/><path d="M74 44H128" stroke-width="2.6"/><path d="M96 24L104 24L102 34L98 34Z" fill="'+G+'" stroke-width=".8"/>'+
 '<path d="M90 56L98 58M108 56L116 54" stroke-width="1.4" fill="none"/>'+t.eye(93,60,2)+'<circle cx="109" cy="58" r="3.4" fill="#000"/>'+
 '<path d="M92 74C98 80 106 78 112 70" fill="none" stroke-width="1.4"/><path d="M98 76L99 80M104 76L104 80" stroke-width="1"/>'+
 '<path d="M100 164C86 176 92 192 84 204" fill="none" stroke-width="1.6"/><path d="M82 204C80 208 86 210 88 206" fill="none" stroke-width="1"/>'+
 '</g>';});

/* ================= RITRATTI ================= */
var GM={
 lanterna:function(c){return '<path d="M-7-13h14v3h-14z" fill="'+c+'" stroke="none"/><path d="M-3-17a3 3 0 0 1 6 0M-7-10L-8 9h16L7-10" fill="#1a1308" stroke="'+c+'"/><path d="M-8 9h16v3h-16z" fill="'+c+'" stroke="none"/><path d="M0-6C-4-1-3 4 0 6C3 4 4-1 0-6Z" fill="'+c+'" stroke="none"/>';},
 cartografi:function(c){return '<circle r="12" fill="#0a1216" stroke="'+c+'" stroke-width="1.8"/><circle r="9" fill="none" stroke="'+c+'" stroke-width=".6"/><path d="M0-10L3 0L0 10L-3 0Z" fill="'+c+'" stroke="none"/><path d="M-10 0L0-2L10 0L0 2Z" fill="none" stroke="'+c+'" stroke-width=".8"/><circle r="1.4" fill="#0a1216" stroke="none"/>';},
 mano:function(c){return '<path d="M-7 12C-9 4-9 0-10-4L-8-5L-6-1L-6-11L-3-11L-3-3L-2-14L1-14L1-3L3-13L6-12L5-2L8-7L10-5C8 2 9 8 5 12Z" fill="#14110d" stroke="'+c+'" stroke-width="1.6"/><path d="M-4 6H4" stroke="'+c+'" stroke-width=".8" fill="none"/>';},
 corda:function(c){return '<path d="M-12-6C-4-14 6-12 8-4C10 4 2 10-3 6M12 6C4 14-6 12-8 4C-10-4-2-10 3-6" fill="none" stroke="'+c+'" stroke-width="3"/><path d="M-12-6L-15-11M-12-6L-16-4M12 6L15 11M12 6L16 4" stroke="'+c+'" stroke-width="1.2"/>';},
 lame:function(c){return '<path d="M-11-12L9 10L6 12L-12-9ZM11-12L-9 10L-6 12L12-9Z" fill="#14100c" stroke="'+c+'" stroke-width="1.4"/><path d="M-11-12L-8-8L-12-6ZM11-12L8-8L12-6Z" fill="#000" stroke="'+c+'" stroke-width=".8"/><path d="M-9 11L-14 15M9 11L14 15" stroke="'+c+'" stroke-width="2.4"/>';}
};
var COL={lanterna:'#e0a040',cartografi:'#7fc8e0',mano:'#b0a090',corda:'#e07a7a',lame:'#a080e0'};
function mark(g,col,x,y){return '<g transform="translate('+x+' '+y+') scale(1.45)" stroke-linejoin="round" stroke-linecap="round">'+GM[g](col)+'</g>';}
function plate(g,col,x,y){return '<ellipse cx="'+x+'" cy="'+y+'" rx="24" ry="24" fill="#0a0808" stroke="'+col+'" stroke-width=".9" opacity=".95"/>'+mark(g,col,x,y);}
function P(id,k,fn){return function(g,c){var t=T(id),col=COL[g]||'#e4ddc9';return S(id,c,'0 0 200 200',k,fn(t,g,col),t);};}

var ritratti={};
ritratti.umano=P('p_umano','eye',function(t,g,col){return '<path d="M10 200C14 168 44 150 74 146L126 146C156 150 186 168 190 200Z"/>'+t.x('M10 200C14 168 44 150 74 146L80 200Z',.7)+t.h('M190 200C186 168 156 150 126 146L120 200Z',.5)+
 '<path d="M74 146L100 170L126 146" fill="none" stroke-width="1.6"/><path d="M60 150L52 200M140 150L148 200" fill="none" stroke-width="1" stroke-dasharray="4 3"/>'+
 '<path d="M84 128L84 150L116 150L116 128Z"/>'+t.h('M84 128L84 150L100 152L98 130Z',.8)+
 '<path d="M60 70C56 36 76 22 100 22C124 22 144 36 140 70C140 96 134 118 118 130C108 138 92 138 82 130C66 118 60 96 60 70Z"/>'+
 t.x('M60 70C58 100 66 120 82 130L90 134C80 110 76 90 72 70Z',.6)+t.h('M118 130C134 118 140 96 140 70L130 80C128 100 122 116 112 126Z',.7)+
 '<path d="M58 62C50 30 78 14 102 14C130 14 152 30 142 62C134 48 124 38 100 38C76 38 66 46 58 62Z"/>'+
 '<path d="M54 40C70 30 130 30 146 40L148 48C130 40 70 40 52 48Z" fill="#1c1812"/><path d="M92 20L108 20L106 34L94 34Z" fill="#1c1812"/><circle cx="100" cy="27" r="4" fill="'+col+'" stroke="none" opacity=".9"/>'+
 '<path d="M72 66C80 60 92 62 94 66M106 66C108 62 120 60 128 66" fill="none" stroke-width="3"/>'+
 '<path d="M74 74C80 70 90 70 94 74C90 80 80 80 74 74Z" fill="'+B+'" stroke-width="1"/><path d="M106 74C110 70 120 70 126 74C120 80 110 80 106 74Z" fill="'+B+'" stroke-width="1"/>'+
 '<circle cx="85" cy="75" r="2.6" fill="#000" stroke="none"/><circle cx="115" cy="75" r="2.6" fill="#000" stroke="none"/>'+
 '<circle class="p_umano_e" cx="86" cy="74" r="1" fill="#fff" stroke="none"/><circle class="p_umano_e" cx="116" cy="74" r="1" fill="#fff" stroke="none"/>'+
 '<path d="M66 54L80 112" fill="none" stroke="'+R+'" stroke-width="2"/><path d="M62 62L70 64M64 74L72 74M68 86L76 84M72 98L78 94" stroke="'+R+'" stroke-width="1"/>'+
 '<path d="M100 76L96 96L104 98" fill="none" stroke-width="1.4"/><path d="M88 108C96 112 104 112 112 108" fill="none" stroke-width="2"/>'+
 t.h('M70 100C74 122 86 132 100 132C114 132 126 122 130 100C122 112 112 118 100 118C88 118 78 112 70 100Z',.9)+
 '<path d="M80 96L84 92M116 92L120 96M92 120L94 124M106 120L108 124M72 82L76 90M126 84L124 90" stroke-width=".8" fill="none"/>'+
 plate(g,col,100,172);});

ritratti.gravano=P('p_gravano','eye',function(t,g,col){return '<path d="M4 200C6 164 36 146 64 142L136 142C164 146 194 164 196 200Z"/>'+t.x('M4 200C6 164 36 146 64 142L74 200Z',.7)+
 '<path d="M30 160L50 150L66 164L46 176ZM170 160L150 150L134 164L154 176Z" stroke-width="1.2"/><path d="M14 188L40 178M186 188L160 178" stroke-width="1" fill="none"/>'+
 '<path d="M76 122V146H124V122Z"/>'+
 '<path d="M52 70L58 32L80 14L120 14L142 32L148 70L142 108L124 130L100 138L76 130L58 108Z"/>'+
 t.x('M52 70L58 108L76 130L90 134L74 100Z',.7)+t.h('M148 70L142 108L124 130L112 128L126 100Z',.7)+
 '<path d="M58 32L80 14L120 14L142 32L128 36L100 30L72 36Z" fill="#1a1713"/><path d="M80 14L84 24M120 14L116 24" stroke-width="1" fill="none"/>'+
 '<path d="M60 56L76 62M140 56L124 62" fill="none" stroke-width="6"/><path d="M60 56L76 62M140 56L124 62" fill="none" stroke="'+F+'" stroke-width="3"/>'+
 '<path d="M72 74L92 76L90 86L74 84Z" fill="#000" stroke-width="1.2"/><path d="M128 74L108 76L110 86L126 84Z" fill="#000" stroke-width="1.2"/>'+
 '<circle class="p_gravano_e" cx="83" cy="80" r="2.2" fill="'+B+'" stroke="none"/><circle class="p_gravano_e" cx="117" cy="80" r="2.2" fill="'+B+'" stroke="none"/>'+
 '<path d="M100 78L94 102L104 104" fill="none" stroke-width="1.6"/><path d="M82 116L100 120L118 116" fill="none" stroke-width="2.4"/><path d="M88 124H112" stroke-width="1" fill="none"/>'+
 '<path d="M52 84L66 90L60 104M142 90L134 104L148 106M70 40L82 52" fill="none" stroke-width="1"/>'+
 '<path d="M100 14L96 40L104 52L98 66L102 76" fill="none" stroke="'+G+'" stroke-width="1.6"/><path d="M134 66L148 74" stroke="'+G+'" stroke-width="1.2" fill="none"/><path d="M130 40L120 54L134 66" fill="none" stroke-width="1"/>'+
 t.cr(150,96,.4,40)+
 plate(g,col,100,172);});

ritratti.falenide=P('p_falenide','eye',function(t,g,col){var i,d='';for(i=0;i<12;i++){d+='<circle cx="'+(((i*71)%190)+5)+'" cy="'+(((i*37)%150)+8)+'" r="'+((i%3)*.4+.6)+'" fill="'+B+'" stroke="none" opacity=".5"/>';}
 return d+t.m('<path d="M92 150C70 110 30 90 6 60C-2 100 6 140 40 168C60 176 80 172 92 168Z" fill="#14110d"/>'+t.x('M92 150C70 110 40 96 12 70C10 110 30 150 56 166Z',.8)+'<path d="M80 150C60 124 38 106 20 84M84 160C62 140 40 126 22 112" fill="none" stroke-width="1"/><circle cx="30" cy="104" r="8" fill="#000" stroke-width="1"/><circle cx="30" cy="104" r="3" fill="'+B+'" stroke="none" opacity=".7"/>')+
 '<path d="M64 200C64 172 80 156 100 154C120 154 136 172 136 200Z"/>'+t.x('M64 200C64 172 80 156 100 154L100 200Z',.7)+
 '<path d="M72 160L80 170L74 176L84 180M128 160L120 170L126 176L116 180" fill="none" stroke-width="1.2"/>'+
 '<path d="M90 130V156H110V130Z"/>'+
 '<path d="M74 68C74 36 86 28 100 28C114 28 126 36 126 68C126 98 118 124 100 134C82 124 74 98 74 68Z"/>'+t.h('M74 68C74 98 82 124 100 134L96 120C86 106 82 90 80 68Z',.7)+
 '<path d="M72 60C72 30 90 18 100 18C112 18 128 30 128 60C122 46 112 36 100 36C88 36 78 46 72 60Z" fill="#1a1713"/>'+
 '<path d="M90 24C84 8 70 -2 56 0M110 24C116 8 130 -2 144 0M90 24C80 14 66 12 58 16M110 24C120 14 134 12 142 16" fill="none" stroke-width="1.4"/>'+
 '<path d="M64 6L60 12M68 2L62 6M72 -1L66 2M136 6L140 12M132 2L138 6M128 -1L134 2" stroke-width="1" fill="none"/>'+
 '<ellipse cx="88" cy="72" rx="9" ry="12" fill="#000" stroke-width="1.2" transform="rotate(8 88 72)"/><ellipse cx="112" cy="72" rx="9" ry="12" fill="#000" stroke-width="1.2" transform="rotate(-8 112 72)"/>'+
 '<ellipse class="p_falenide_e" cx="85" cy="67" rx="2.6" ry="3.4" fill="#fff" stroke="none"/><ellipse class="p_falenide_e" cx="109" cy="67" rx="2.6" ry="3.4" fill="#fff" stroke="none"/><circle cx="91" cy="78" r="1" fill="'+B+'" stroke="none"/><circle cx="115" cy="78" r="1" fill="'+B+'" stroke="none"/>'+
 '<path d="M76 58L90 62M124 58L110 62" stroke-width="1.6" fill="none"/>'+
 '<path d="M100 86L98 98L102 98" fill="none" stroke-width="1.2"/><path d="M94 112Q100 115 106 112" fill="none" stroke-width="1.6"/><path d="M96 113L96 118" stroke="'+R+'" stroke-width="1.2"/>'+
 '<path d="M80 92L88 112M120 92L112 112" stroke-width=".8" fill="none"/>'+
 '<path d="M118 62L124 96" stroke="'+R+'" stroke-width="1.6" fill="none"/>'+
 plate(g,col,100,172);});

ritratti.ombrita=P('p_ombrita','eye',function(t,g,col){return '<path d="M0 200C4 160 36 138 70 134L130 134C164 138 196 160 200 200Z"/>'+t.x('M0 200C4 160 36 138 70 134L80 200Z',.8)+t.h('M200 200C196 160 164 138 130 134L120 200Z',.6)+
 '<path d="M30 190C40 170 56 160 66 150M170 190C160 170 144 160 134 150" fill="none" stroke-width="1"/>'+
 '<path d="M100 8C62 8 44 44 48 90C50 116 40 134 30 146L70 152L100 140L130 152L170 146C160 134 150 116 152 90C156 44 138 8 100 8Z"/>'+
 t.x('M100 8C62 8 44 44 48 90C50 116 40 134 30 146L50 150C60 130 64 110 62 80C62 50 76 24 100 8Z',.8)+t.h('M152 90C156 44 138 8 100 8C124 24 138 50 138 80C136 110 142 130 150 150L170 146C160 134 150 116 152 90Z',.6)+
 '<path d="M66 70C66 40 84 28 100 28C116 28 134 40 134 70C134 100 126 124 100 134C74 124 66 100 66 70Z" fill="#050404"/>'+
 '<path d="M82 100C84 118 92 128 100 130C108 128 116 118 118 100C112 110 106 114 100 114C94 114 88 110 82 100Z" fill="#cfc8b4" stroke-width="1.2"/>'+t.h('M82 100C84 118 92 128 100 130L100 114C94 114 88 110 82 100Z',.6)+
 '<path d="M90 120Q100 124 110 120" fill="none" stroke="#050404" stroke-width="1.4"/><path d="M96 122L96 126M104 122L104 126" stroke="#050404" stroke-width=".8"/>'+
 '<path d="M78 72L94 76M122 72L106 76" stroke="#9fd0e8" stroke-width="1.2" fill="none" opacity=".6"/>'+
 '<ellipse class="p_ombrita_e" cx="86" cy="78" rx="5" ry="2.4" fill="#9fd0e8" stroke="none"/><ellipse class="p_ombrita_e" cx="114" cy="78" rx="5" ry="2.4" fill="#9fd0e8" stroke="none"/><circle cx="86" cy="78" r="1.2" fill="#050404" stroke="none"/><circle cx="114" cy="78" r="1.2" fill="#050404" stroke="none"/>'+
 '<path d="M100 82L98 96" stroke="#cfc8b4" stroke-width="1" fill="none" opacity=".6"/><path d="M80 90L84 104M120 90L116 104M88 86L84 96M112 86L116 96" stroke="#cfc8b4" stroke-width=".7" fill="none" opacity=".6"/>'+
 '<path d="M72 62C68 80 72 96 80 108M128 62C132 80 128 96 120 108" fill="none" stroke="#9fd0e8" stroke-width=".7" opacity=".5" stroke-dasharray="2 3"/>'+
 '<path d="M110 100L116 124" stroke="'+R+'" stroke-width="1.4" fill="none"/>'+
 '<path d="M56 30C48 60 52 90 44 120M144 30C152 60 148 90 156 120" fill="none" stroke-width="1" />'+
 '<path d="M72 138L100 160L128 138" fill="none" stroke-width="1.6"/>'+
 plate(g,col,100,172);});

return {mostri:mostri,ritratti:ritratti};
})();
