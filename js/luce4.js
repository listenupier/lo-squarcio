/* Il Baratro — «luce viva» dello scontro v4: accesa di norma, ?luce=spenta mostra lo scontro com'era.
   La luce viene dal luogo: una fonte sola, ferma e quasi sempre fuori campo, in alto a destra dietro la scena, dà la stessa direzione
   ad ambiente, figure e ombre. Lampioni, candele e lumi che si vedono fanno pozze più piccole attorno a sé; il resto è penombra fredda.
   Ogni strato ha i suoi colori in LUOGHI. Alla fine l'immagine passa da alone (solo sul fuoco), sfocatura fuori dal campo e
   vignettatura. Con ?luce=spenta niente di tutto questo viene creato.
   Il gioco non usa la codifica sRGB in uscita: i colori qui sono quelli che si vedono sullo schermo. */
(function (root) {
  'use strict';
  const STRATI = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const FUOCHI = 6;          // la luce del luogo e fino a 5 lumi che si vedono
  const CORPI = 12;          // figure che fanno ombra
  const ALTO = 4;            // quota massima scritta nella mappa delle altezze, in caselle
  const MARGINE = 4;         // caselle attorno al campo coperte dalla mappa delle altezze
  /* un gradino per ogni livello di resa di js/board3d.js: si spegne prima la sfocatura, poi l'alone, poi le ombre del fuoco */
  const GRADINI = [
    { fine: 2, passi: 18, corpi: true, finale: true, sfoca: true, polvere: 1, riposo: 33 },
    { fine: 1, passi: 10, corpi: true, finale: true, sfoca: false, polvere: 0.6, riposo: 40 },
    { fine: 1, passi: 0, corpi: true, finale: false, sfoca: false, polvere: 0.35, riposo: 66 },
    { fine: 0, passi: 0, corpi: false, finale: false, sfoca: false, polvere: 0, riposo: 0 }
  ];
  /* tutto l'aspetto si regola da qui */
  const GRAFICA = {
    esposizione: 0.9,        // luce generale
    chiave: 0.8,             // forza della luce del luogo
    lampioni: 0.6,
    fuoco: 3.0,              // quanto il fuoco pesa rispetto alla luce fredda
    figure: 3.7,             // lo stesso per le figure dipinte, che devono staccare dal pavimento
    schiarita: 0.75,         // luce di riempimento davanti alle figure: anche lontano dal fuoco volti e vesti si leggono
    pietraFredda: 0.42,      // luce fredda di sempre, lontano dal fuoco
    specchi: 1.0,            // riflessi di quello che sta attorno
    foschia: 0.5,            // quanto il fondo si schiarisce e perde colore
    rilievo: 0.055,          // crepe e bordi nella luce radente
    bagnato: 1.0,            // riflessi del fuoco sulla pietra umida
    angoli: 0.55,            // buio dove gli arredi toccano terra
    alone: 0.85,             // solo su fuoco e vetri accesi
    saturazione: 1.03,
    nitidezza: 0.55,         // contorni più netti nel passaggio finale (0 = spenta)
    grana: 0.035,            // grana da pellicola, data dopo la nitidezza perché non la esageri
    vignetta: 0.32
  };
  /* luce del luogo (calda) e penombra (fredda) di ogni strato, in lineare; aria = quanto la foschia mangia il fondo */
  const LUOGHI = [
    { nome: 'porto di Haldrim, lanterne del molo', calda: [1, 0.52, 0.22], fredda: [0.62, 0.76, 1], aria: 1 },
    { nome: 'banchi, luce di candele', calda: [1, 0.62, 0.3], fredda: [0.7, 0.76, 0.9], aria: 0.8 },
    { nome: 'bosco, chiarore tra i rami', calda: [0.94, 0.88, 0.6], fredda: [0.55, 0.78, 0.76], aria: 1.1 },
    { nome: 'orlo nella nebbia, sole velato', calda: [0.98, 0.9, 0.78], fredda: [0.78, 0.86, 1], aria: 1.6 },
    { nome: 'tetti sommersi, lampare', calda: [1, 0.64, 0.32], fredda: [0.5, 0.8, 0.92], aria: 1.3 },
    { nome: 'miniera, fuochi di galleria', calda: [1, 0.56, 0.28], fredda: [0.68, 0.74, 0.9], aria: 0.8 },
    { nome: 'casa dei silenziosi, ceri dietro i veli', calda: [1, 0.74, 0.52], fredda: [0.76, 0.72, 1], aria: 1.1 },
    { nome: 'grotta, funghi accesi', calda: [0.62, 0.95, 0.74], fredda: [0.42, 0.66, 0.86], aria: 1.3 },
    { nome: 'carcere, bracieri', calda: [1, 0.47, 0.25], fredda: [0.72, 0.68, 0.82], aria: 0.8 },
    { nome: 'archivio, lucerne', calda: [1, 0.68, 0.36], fredda: [0.74, 0.76, 0.86], aria: 0.9 },
    { nome: 'ossario, cielo malato', calda: [0.96, 0.86, 0.56], fredda: [0.66, 0.78, 0.7], aria: 1.2 },
    { nome: 'fondo, brace', calda: [1, 0.48, 0.32], fredda: [0.74, 0.56, 0.66], aria: 1 }
  ];
  const n = (x) => (Number.isInteger(x) ? x + '.' : String(x));
  const attiva = (search, strato) => new URLSearchParams(search || '').get('luce') !== 'spenta' && STRATI.includes(strato | 0);

  /* tremolio del fuoco: lento e irregolare, mai uno sfarfallio. t in secondi, seme diverso per ogni fiamma; torna circa 0,85-1,1 */
  function tremolio(t, seme = 0) {
    return 0.98 + 0.055 * Math.sin(t * 3.1 + seme * 7.3) + 0.04 * Math.sin(t * 7.7 + seme * 3.1) * Math.sin(t * 1.3 + seme) + 0.02 * Math.sin(t * 13.1 + seme * 5.7);
  }

  /* punti luminosi degli arredi (vetri dei lampioni) raccolti in lampade. pos = [x,y,z,...], lume = 0-255 per vertice */
  function trovaLampade(pos, lume, scalaY, quante = FUOCHI - 1, mezzo = [99, 99]) {
    const gruppi = [];
    for (let i = 0; i < lume.length; i++) {
      if (lume[i] < 128) continue;
      const x = pos[i * 3], y = pos[i * 3 + 1] * scalaY, z = pos[i * 3 + 2];
      if (Math.abs(x) > mezzo[0] || Math.abs(z) > mezzo[1]) continue;
      let g = gruppi.find((q) => Math.hypot(q.x / q.n - x, q.z / q.n - z) < 0.45);
      if (!g) gruppi.push((g = { x: 0, y: 0, z: 0, n: 0 }));
      g.x += x; g.y += y; g.z += z; g.n += 1;
    }
    return gruppi.map((g) => ({ x: g.x / g.n, y: g.y / g.n, z: g.z / g.n }))
      .sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z)).slice(0, quante);
  }

  const RUMORE = `
    float hF(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
    float nF(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hF(i),hF(i+vec2(1.,0.)),f.x),mix(hF(i+vec2(0.,1.)),hF(i+vec2(1.,1.)),f.x),f.y);}`;
  /* da mettere in cima agli shader di pavimento, arredi e figure */
  const GLSL = `
    uniform vec4 uFuochi[${FUOCHI}];uniform vec4 uCorpi[${CORPI}];uniform sampler2D uQuote;uniform vec4 uArea;uniform float uPassi;uniform float uCorpiSi;uniform float uTempoF;uniform float uFine;uniform vec3 uCalda;uniform vec3 uFredda;uniform float uAria;uniform float uPortata;uniform float uVecchi;uniform float uGrana;
    ${RUMORE}
    float quotaF(vec2 p){return texture2D(uQuote,(p-uArea.xy)*uArea.zw).r*${ALTO}.;}
    // quanta luce del fuoco l arriva in p: 1 = tutta
    float passaF(vec3 p,vec3 l,float passi){
      float chiuso=0.,lungo=distance(p.xz,l.xz),fino=min(1.,max(2.4-p.y,.3)/max(l.y-p.y,.01)),caso=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      for(int i=0;i<18;i++){if(float(i)>=passi)break;
        float t=(float(i)+caso)/passi*fino;vec3 q=mix(p,l,t);
        if(distance(q.xz,l.xz)<.3||t*lungo<.05)continue;
        chiuso=max(chiuso,smoothstep(.0,.14+.16*t*lungo,quotaF(q.xz)-q.y));}
      if(uCorpiSi>.5)for(int i=0;i<${CORPI};i++){vec4 c=uCorpi[i];if(c.w<=0.)continue;
        vec2 d=l.xz-p.xz;float t=clamp(dot(c.xy-p.xz,d)/max(dot(d,d),1e-4),0.,1.);
        float lato=distance(p.xz+d*t,c.xy),y=mix(p.y,l.y,t),via=t*lungo;
        float r=c.w*mix(1.,.55,smoothstep(.62,.95,y/c.z)); // spalle larghe, testa stretta
        chiuso=max(chiuso,(1.-smoothstep(r*.55,r+.05+.1*via,lato))*(1.-smoothstep(c.z-.05-.15*via,c.z+.05,y))*smoothstep(.02,.16,via));}
      return 1.-chiuso;}
    float caloF(vec3 p,vec3 l,float forza){float d=distance(p,l);return forza*1.7/(1.45+d*d*.95)*smoothstep(7.5,2.5,d);}
    // la luce del luogo è grande e lontana: cala da un lato all'altro della scena, e travi e arcate fuori campo la tagliano in lame
    float chiaveF(vec3 p,vec4 l){float d=distance(p,l.xyz)/uPortata;
      // si segue il raggio fino a terra, così la lama di luce è la stessa sul pavimento e su chi ci sta in piedi
      vec2 v=p.xz-l.xz*p.y/l.y,verso=normalize(l.xz);float lungo=dot(v,verso),largo=dot(v,vec2(-verso.y,verso.x));
      float lame=smoothstep(.3,.62,nF(vec2(largo*.62+9.,lungo*.13+4.))*.7+nF(vec2(largo*1.9,lungo*.2+8.))*.3);
      return l.w*mix(.3,1.15,lame)/(.5+d*d*d*1.9);}
    vec2 nP3(vec3 n,vec3 p){vec3 a=abs(n);return a.y>max(a.x,a.z)?p.xz:a.x>a.z?p.zy:p.xy;}`;
  /* Da qui in giù la luce si calcola in lineare, come nella realtà, e si torna ai colori dello schermo con una curva da pellicola
     (ACES): le luci forti si piegano, non diventano bianco pieno. materia: 0 legno, 1 corda e tela, 2 pietra, 3 ferro */
  const FISICA = `
    vec3 lineare(vec3 c){return pow(max(c,0.),vec3(2.2));}
    vec3 pellicola(vec3 x){x*=${n(GRAFICA.esposizione)};return pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.),vec3(1./2.2));}
    // riflesso di una luce su una superficie: r = ruvidezza, f0 = quanto riflette di fronte
    vec3 lucidoF(vec3 N,vec3 V,vec3 L,float r,vec3 f0){vec3 H=normalize(V+L);float a=r*r,a2=a*a,nh=max(dot(N,H),0.),nl=max(dot(N,L),0.),nv=max(dot(N,V),.08),d=nh*nh*(a2-1.)+1.,k=(r+1.)*(r+1.)/8.;
      return a2/(3.1416*d*d+1e-5)*.25/((nl*(1.-k)+k)*(nv*(1.-k)+k))*(f0+(1.-f0)*pow(1.-max(dot(H,V),0.),5.))*nl;}
    // quello che sta attorno, visto nella direzione d: buio in basso, un chiarore freddo dall'alto a destra, il caldo delle fiamme lontane
    vec3 attornoF(vec3 d,float r){float su=d.y*.5+.5,lama=max(dot(d,normalize(vec3(uAssi.x*6.-uAssi.z*5.,11.,uAssi.y*6.-uAssi.w*5.))),0.);
      return mix(vec3(.010,.009,.009),vec3(.040,.050,.064),smoothstep(.3,1.,su))+vec3(.30,.36,.44)*pow(lama,mix(26.,2.5,r))*mix(1.,.3,r);}
    // vicino la luce è più chiara, lontano più rossa
    vec3 fuocoF(float f){return uCalda*mix(vec3(1.,.72,.5),vec3(1.),smoothstep(.03,.7,f));}
    // aria: più si va verso il fondo, più tutto diventa chiaro, spento e grigio freddo
    vec3 ariaF(vec3 c,vec3 p){float via=min(.85,smoothstep(1.5,9.,-dot(p.xz,uAssi.zw))*${n(GRAFICA.foschia)}*uAria)*exp(-max(p.y,0.)*.35);
      return mix(c,uFredda*.030*uAria+c*.35,via);}
    float strati(vec2 p){return nF(p*.31+7.)*.5+nF(p*1.27)*.3+nF(p*5.3+2.)*.2;}`;
  /* ---------- materiali fotografici (js/materiali4.js): una pila di foto, una per materia ---------- */
  const FOTO_GLSL = `
    uniform mediump sampler2DArray uMatC;uniform mediump sampler2DArray uMatR;uniform vec4 uMatS;
    vec3 fotoC(vec2 q,float k){return lineare(texture(uMatC,vec3(q,k)).rgb);}
    // da pendenza e assi della superficie alla direzione vera in cui guarda quel punto
    vec3 fotoN(vec2 p,vec3 U,vec3 V,vec3 N,float forza){p=(p*2.-1.)*forza;return normalize(U*p.x+V*p.y+N*sqrt(max(.05,1.-dot(p,p))));}`;
  /* suolo e pareti: scrive pelle, colore, ruvido, nR come farebbe la pietra calcolata */
  const FOTO_SUOLO = ({ due, pezze }) => `
    float dritto=step(.5,nB.y);vec3 mU=dritto>.5?vec3(uAssi.x,0.,uAssi.y):nP.x>nP.z?vec3(0.,0.,1.):vec3(1.,0.,0.),mV=dritto>.5?vec3(-uAssi.z,0.,-uAssi.w):vec3(0.,1.,0.);
    vec2 qM=vec2(dot(vMondo,mU),-dot(vMondo,mV));float piano=dritto>.5?0.:2.;vec2 qA=qM/(dritto>.5?uMatS.x:2.6);
    vec4 mR=texture(uMatR,vec3(qA,piano));colore=fotoC(qA,piano);
    ${due ? `// il secondo suolo affiora a chiazze, prima nelle conche del primo
    vec2 qB=mat2(.8,.6,-.6,.8)*qM/uMatS.y;vec4 mR2=texture(uMatR,vec3(qB,1.));
    ${pezze ? `// riquadri accostati: ognuno di un materiale, con la fuga scura attorno
    vec2 qZ=vMondo.xz/vec2(${pezze.map((x) => x.toFixed(1)).join()}),iZ=floor(qZ);qZ.x+=.5*mod(iZ.y,2.);iZ=floor(qZ);vec2 oZ=(.5-abs(fract(qZ)-.5))*vec2(${pezze.map((x) => x.toFixed(1)).join()});
    float sorte=fract(sin(dot(iZ,vec2(12.98,78.23)))*43758.5),chiazza=dritto*step(.5,sorte),fuga=dritto*smoothstep(.035,.012,min(oZ.x,oZ.y));` : `float chiazza=dritto*smoothstep(.40,.62,nF(vMondo.xz*.38+17.)*.75+nF(vMondo.xz*1.3)*.25+(mR2.a-mR.a)*.22);`}
    mR=mix(mR,mR2,chiazza);colore=mix(colore,fotoC(qB,1.),chiazza);${pezze ? 'colore*=(.78+.44*fract(sorte*7.3))*(1.-.75*fuga);' : ''}` : ''}
    // foglie, conchiglie e spigoli chiarissimi si abbassano: il suolo resta ricco ma non ruba l'occhio alle figure
    float acceso=chiaroreV(colore);colore*=mix(1.,.13/max(acceso,.13),.7);
    pelle=mR.a;nR=fotoN(mR.xy,mU,mV,nB,1.15);
    float conca=smoothstep(.45,.08,pelle),orma=smoothstep(.5,.75,nF(vMondo.xz*.42+11.));
    colore*=mix(1.,vTinta,.3+.7*uMatS.z)*mix(.74,1.2,smoothstep(.2,.8,nF(vMondo.xz*.29+31.)))*mix(1.,.6,conca);
    // vene di lumite color osso: linee sottili che girano nella roccia, più larghe dove la pietra è incavata
    float vena=uMatS.w*dritto*smoothstep(.030+.03*conca,.006,abs(nF(vMondo.xz*.62+5.)+.35*nF(vMondo.xz*2.3)+.10*nF(vMondo.xz*9.)-.72))*smoothstep(.36,.56,nF(vMondo.xz*.33+41.));
    colore=mix(colore,vec3(.46,.40,.29)*(.7+.3*grana),vena);
    // le lastre dipinte sulla mappa restano solo dove il pavimento è davvero a lastre
    colore*=mix(1.,.1,fondo*.9)*mix(1.,mix(.35,1.,contatto),uMatS.z);
    ruvido=clamp(mR.b-.12*orma*(1.-conca),.35,1.);`;
  /* arredi: 0 legno, 1 corda e tela, 2 pietra, 3 ferro; osso, carne e verde restano calcolati */
  const FOTO_ARREDI = `
    {vec3 aN=abs(nB);vec3 mU=aN.y>max(aN.x,aN.z)?vec3(1.,0.,0.):aN.x>aN.z?vec3(0.,0.,1.):vec3(1.,0.,0.),mV=aN.y>max(aN.x,aN.z)?vec3(0.,0.,-1.):vec3(0.,1.,0.);
    float piano=3.*legno+5.*corda+2.*sasso+4.*metallo,ha=(legno+corda+sasso+metallo)*(1.-accento*step(3.5,vMat+step(.5,uVecchi)*9.)),passo=1.5*legno+.55*corda+2.6*sasso+1.8*metallo+osso+carne+verde;
    vec2 qM=vec2(dot(vMondo,mU),-dot(vMondo,mV))/passo;vec4 mR=texture(uMatR,vec3(qM,piano));vec3 mC=fotoC(qM,piano);
    colore=mix(colore,mC*(.92+.16*grana)*(1.+.5*metallo*(1.-ruggine)),ha);ruvido=mix(ruvido,mix(mR.b,.42,metallo*(1.-ruggine)*.7),ha);
    nR=normalize(mix(nR,fotoN(mR.xy,mU,mV,nB,1.),ha*.7));}`;
  /* usa: vMondo, vNorma, tono, arriva, fuori, chiaro, dietro; scrive outgoingLight. foto: null o { due } */
  const LUCE_SCENA = (pavimento, foto) => `
    {vec3 nB=normalize(vNorma+1e-5),vista=normalize(cameraPosition-vMondo),nR=nB,colore;float ruvido,ferro=0.,ao=1.;
    vec2 qG=nP3(nB,vMondo);float macchia=strati(qG),grana=nF(qG*41.)*.6+nF(qG*97.)*.4;
    ${pavimento ? `
    ${foto ? FOTO_SUOLO(foto) : `
    // PIETRA. rilievo da due letture vicine della texture; dentro il campo un po' meno, così le caselle si contano
    vec2 eX=vec2(.026,0.),eZ=vec2(0.,.026);
    float hX=0.,hZ=0.;if(uFine>.5){hX=pietraA(qT+eX,qL+vec2(eX.x*uAssi.x,-eX.x*uAssi.z)/uLastre,usura)-pelle;hZ=pietraA(qT+eZ,qL+vec2(eZ.y*uAssi.y,-eZ.y*uAssi.w)/uLastre,usura)-pelle;}
    float dritto=step(.5,nB.y);
    nR=normalize(nB-(dritto>.5?vec3(hX,0.,hZ):nP.x>nP.z?vec3(0.,hZ,hX):vec3(hX,hZ,0.))*${n(GRAFICA.rilievo / 0.026)}*mix(1.,.75,1.-smoothstep(0.,.5,fuori)));
    float conca=smoothstep(.55,.2,pelle),orma=smoothstep(.5,.75,nF(vMondo.xz*.42+11.));
    colore=mix(vec3(.105,.098,.092),vec3(.205,.200,.188),smoothstep(.25,.8,macchia))*(.32+pelle*1.5)*vTinta;
    // chiazze larghe tre o quattro caselle: umido scuro, calcare chiaro, terra. Così la ripetizione non si vede
    float largo=nF(vMondo.xz*.29+31.),terra=smoothstep(.52,.78,nF(vMondo.xz*.37+53.));colore*=mix(.62,1.28,smoothstep(.2,.8,largo));colore=mix(colore,colore*vec3(1.12,.90,.66),terra*.7);
    colore*=mix(1.,.55,conca*.8);colore=mix(colore,vec3(.060,.046,.034),conca*smoothstep(.45,.7,macchia)*.6); // sporco nelle conche
    colore=mix(colore,colore*1.35+.01,smoothstep(.6,.85,pelle)*dritto*.6)*(.88+.24*grana);                     // spigoli consumati
    colore*=mix(1.,.1,fondo*.9)*mix(.35,1.,contatto);`}
    float bagnato=${n(GRAFICA.bagnato)}*smoothstep(.50,.62,nF(vMondo.xz*.5+3.7)*.7+nF(vMondo.xz*1.7)*.3)*smoothstep(.72,.34,pelle)*dritto*smoothstep(1.6,.4,fuori);
    ${foto ? '' : 'ruvido=clamp(.88-.26*orma*smoothstep(.3,.7,pelle)+.14*(grana-.5),.45,.98);'}
    ruvido=mix(ruvido,.17+.08*grana,bagnato);colore*=mix(1.,.5,bagnato);
    nR=normalize(mix(nR,nB+vec3(nF(vMondo.xz*7.)-.5,0.,nF(vMondo.zx*7.+4.)-.5)*.05,bagnato*.85));
    // angoli bui: più arredi ci sono attorno, meno luce arriva; e il nero stretto sotto ogni piede
    float chiusa=0.;if(uFine>.5)for(int k=0;k<6;k++){float a=float(k)*1.0472+.4;vec2 o=vec2(cos(a),sin(a));chiusa+=smoothstep(.03,.35,quotaF(vMondo.xz+o*.13))*.6+smoothstep(.05,.6,quotaF(vMondo.xz+o*.34))*.4;}
    ao=1.-${n(GRAFICA.angoli)}*min(chiusa/3.4,1.)*dritto;
    if(uCorpiSi>.5)for(int i=0;i<${CORPI};i++){vec4 c=uCorpi[i];if(c.w>0.){vec2 d=vMondo.xz-c.xy;ao*=1.-(.75*exp(-dot(d,d)*42.)+.3*exp(-dot(d,d)*9.))*dritto;}}` : `
    // ARREDI. materia di ogni pezzo, ruvidezza e metallo diversi punto per punto
    float legno=1.-step(.5,abs(vMat)),corda=1.-step(.5,abs(vMat-1.)),sasso=1.-step(.5,abs(vMat-2.)),metallo=1.-step(.5,abs(vMat-3.)),osso=1.-step(.5,abs(vMat-4.)),carne=1.-step(.5,abs(vMat-5.)),verde=1.-step(.5,abs(vMat-6.));
    float lume0=chiaroreV(diffuseColor.rgb),rif0=.30*legno+.42*corda+.37*sasso+.24*metallo+.42*osso+.32*carne+.30*verde;
    ao=clamp(lume0/rif0,.05,1.15);float fine=texture2D(uPietra,qP/3.1).r;
    // rilievo: venature e trefoli stanno già nella texture, qui prendono spessore
    vec3 pX=dFdx(vMondo),pY=dFdy(vMondo),r1=cross(pY,nB),r2=cross(nB,pX);float det=dot(pX,r1),alt=lume0*2.2+fine*.5*(sasso+.4*metallo);
    nR=normalize(abs(det)*nB-sign(det)*(dFdx(alt)*r1+dFdy(alt)*r2)*(.010*legno+.012*corda+.022*sasso+.006*metallo));
    float ruggine=smoothstep(.42,.66,macchia+.25*(grana-.5)),vena=nF(vec2(qG.x*3.,qG.y*46.))*.5+nF(vec2(qG.x*38.,qG.y*4.))*.5;
    colore=legno*mix(vec3(.105,.070,.044),vec3(.205,.148,.098),smoothstep(.25,.75,macchia))*(.72+.55*vena)
      +corda*mix(vec3(.270,.200,.120),vec3(.390,.310,.200),macchia)
      +sasso*mix(vec3(.120,.113,.105),vec3(.230,.218,.200),macchia)*(.45+fine*1.35)
      +osso*mix(vec3(.300,.250,.175),vec3(.480,.430,.340),macchia)*(.8+.3*vena)
      +carne*mix(vec3(.110,.030,.030),vec3(.240,.085,.075),macchia)
      +verde*mix(vec3(.050,.062,.026),vec3(.110,.120,.055),macchia)
      +metallo*mix(vec3(.460,.450,.435),vec3(.090,.036,.016),ruggine*.8);
    // gli accenti già dipinti (sigilli, stoffe rosse, lamiere) restano del loro colore
    float tinge=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),accento=smoothstep(.45,.75,(tinge-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)))/max(tinge,.02));colore=mix(colore,lineare(diffuseColor.rgb)*1.3,accento*step(3.5,vMat+step(.5,uVecchi)*9.));
    ferro=metallo*(1.-ruggine);
    ruvido=legno*(.80-.22*smoothstep(.55,.8,macchia))+corda*.96+sasso*.90+osso*(.62+.2*grana)+carne*(.34+.3*grana)+verde*.82+metallo*mix(.30+.2*grana,.85,ruggine);
    ${foto ? FOTO_ARREDI : ''}
    float spigolo=smoothstep(.25,1.1,length(fwidth(nB)))*(1.-corda);
    colore=mix(colore,colore*1.7+.015,spigolo*.45);ruvido=mix(ruvido,ruvido*.75,spigolo*metallo);
    colore*=mix(1.,.45,smoothstep(.30,.0,vMondo.y)*(.5+.5*macchia));                          // sporco vicino a terra
    float polveroso=smoothstep(.55,.95,nB.y)*smoothstep(.3,.7,macchia)*.32*(1.-corda);colore=mix(colore,vec3(.170,.150,.125),polveroso);ruvido=mix(ruvido,.95,polveroso);ferro*=1.-polveroso;
    colore*=.85+.3*grana;`}
    ao=min(ao,1.);
    vec3 f0=mix(vec3(.035),colore,ferro),opaco=colore*(1.-ferro);
    // luce fredda di sempre: arriva tiene già il sole basso con le sue ombre
    vec3 freddo=uFredda*${n(GRAFICA.pietraFredda)}*mix(1.,arriva,.3)*(.35+.9*fascio(vMondo.xz))*mix(.5,1.,chiaro);
    float cielo=.6+.4*nR.y;
    vec3 luce=opaco*freddo*cielo*ao;
    vec3 rif=reflect(-vista,nR);float nv=max(dot(nR,vista),0.);
    luce+=attornoF(rif,ruvido)*(f0+(max(vec3(1.-ruvido),f0)-f0)*pow(1.-nv,5.))*ao*${n(GRAFICA.specchi)}*(${pavimento ? '1.' : '1.+2.*ferro'});
    for(int i=0;i<${FUOCHI};i++){vec4 f=uFuochi[i];if(f.w<=0.)continue;
      float calo=i==0?chiaveF(vMondo,f):caloF(vMondo,f.xyz,f.w);if(calo<.006)continue;
      vec3 dir=normalize(f.xyz-vMondo);// le ombre della luce del luogo sono quelle vere della scena (mappa delle ombre), con la stessa direzione delle sagome a terra
      float passa=i==0?smoothstep(.5,.95,arriva):uFine>1.5?passaF(vMondo+nB*.05,f.xyz,uPassi*.5):1.;
      vec3 tinta=fuocoF(calo);float lam=max(dot(nR,dir)*.9+.1,0.);
      // rimbalzo: anche dove il fuoco non arriva diretto resta un po' del suo colore
      luce+=opaco*tinta*calo*${n(GRAFICA.fuoco)}*(lam*passa*mix(ao,1.,.4)+.035*ao);
      luce+=lucidoF(nR,vista,dir,ruvido,f0)*tinta*calo*passa*${n(GRAFICA.fuoco)}*1.6;
    }
    luce*=mix(.6,1.,chiaro)*mix(1.,.68,smoothstep(.0,1.6,fuori));
    outgoingLight=pellicola(ariaF(luce,vMondo));
    outgoingLight*=1.+rumore(gl_FragCoord.xy)*.05*uGrana;
    }`;
  /* figure dipinte. Il volume si ricava dalla sagoma: vicino al bordo la superficie guarda di lato, quindi la metà verso il fuoco
     è calda e l'altra resta fredda; la pelle lascia passare un po' di luce */
  const LUCE_FIGURA = `
    {vec3 qui=vec3(vPiede.x,.55,vPiede.y);
    float s1=texture2D(map,vUv+vec2(.05*uLato,0.)).a,s2=texture2D(map,vUv-vec2(.05*uLato,0.)).a,s3=texture2D(map,vUv+vec2(.11*uLato,0.)).a,s4=texture2D(map,vUv-vec2(.11*uLato,0.)).a;
    float gira=clamp((s2-s1)*.55+(s4-s3)*.45,-1.,1.),su=smoothstep(.2,1.,1.-texture2D(map,vUv+vec2(0.,.05)).a);
    vec3 pittura=lineare(texture2D(map,vUv,-.8).rgb)*.92*diffuse; // -.8: un gradino più nitido, le figure sono piccole e il dettaglio è tutto lì
    float tinta0=chiaroreV(pittura);pittura=max(mix(vec3(tinta0),pittura*(.7+tinta0*1.6),1.2),0.);
    float pelle=smoothstep(.12,.32,(pittura.r-pittura.b)/max(pittura.r,.01))*smoothstep(.05,.16,tinta0);
    float alto=smoothstep(-.02,.45,vQuota);
    vec3 luce=pittura*(uFredda*.95*(.7+.3*gira+.3*su)*fascio(vPiede)+mix(uFredda,uCalda,.45)*${n(GRAFICA.schiarita)}*(1.-.35*abs(gira)));
    for(int i=0;i<${FUOCHI};i++){vec4 f=uFuochi[i];if(f.w<=0.)continue;
      float c=i==0?chiaveF(qui,f):caloF(qui,f.xyz,f.w);if(c<.006)continue;vec2 d=normalize(f.xz-vPiede+1e-4);
      float lato=dot(d,uAssi.xy),fronte=dot(d,uAssi.zw),gx=gira*lato,resta=sqrt(max(0.,1.-gira*gira));
      float lam=smoothstep(-.35,1.15,gx*.75+(fronte*.3+.5)*resta);
      vec3 t=mix(fuocoF(c),vec3(.8),.3)*c*${n(GRAFICA.figure)};
      luce+=pittura*t*lam+pittura*vec3(1.,.32,.16)*t*pelle*.18*(1.-lam);
      luce+=t*.16*pow(max(gx,0.),2.)*(1.-smoothstep(-.2,.6,fronte));}
    luce*=mix(.28,1.,alto);
    outgoingLight=pellicola(ariaF(luce*1.25,qui));outgoingLight*=1.+rumore(gl_FragCoord.xy)*.05*uGrana;}`;
  /* miniature 3D dei nemici che non hanno ancora la figura dipinta: stessa luce, con i volumi veri. base: colore dell'atlante, un po' spento */
  const LUCE_MODELLO = `
    {vec3 nM=normalize(vNorma+1e-5),vistaM=normalize(cameraPosition-vPosto);vec3 base=lineare(texture2D(map,vUv).rgb);
    base=mix(chiaroreV(base)*vec3(1.05,1.,.92),base,.6)*.85+.012;float alto=smoothstep(-.02,.5,vQuota);
    vec3 luce=base*uFredda*(.6+.4*nM.y)*(.55+.45*max(dot(nM,vistaM),0.))*fascio(vPiede);
    for(int i=0;i<${FUOCHI};i++){vec4 f=uFuochi[i];if(f.w<=0.)continue;
      float c=i==0?chiaveF(vPosto,f):caloF(vPosto,f.xyz,f.w);if(c<.006)continue;
      vec3 dir=normalize(f.xyz-vPosto),t=fuocoF(c)*c*${n(GRAFICA.figure)};
      luce+=base*t*smoothstep(-.35,1.,dot(nM,dir))*.9+lucidoF(nM,vistaM,dir,.5,vec3(.05))*t*.55;}
    luce+=uFredda*.10*pow(1.-max(dot(nM,vistaM),0.),3.)*max(nM.y*.5+.5,0.);
    luce*=mix(.3,1.,alto);
    outgoingLight=pellicola(ariaF(luce,vPosto));outgoingLight*=1.+rumore(gl_FragCoord.xy)*.05*uGrana;}`;

  /* che materia è ogni pezzo degli arredi. Nella texture ogni oggetto ha la sua tinta per il buio dei suoi angoli: la tinta basta
     a riconoscere legno, corda, pietra e ferro. punti: [r,g,b] di un pezzo, 0-255; torna 0 legno, 1 corda, 2 pietra, 3 ferro */
  function riconosci(punti) {
    if (!punti.length) return 0;
    const v = punti.map((p) => Math.max(...p)).sort((a, b) => a - b), forte = v[Math.floor((v.length - 1) * 0.85)];
    const chiari = punti.filter((p) => Math.max(...p) >= forte * 0.7);
    const media = [0, 1, 2].map((k) => chiari.reduce((t, p) => t + p[k], 0) / chiari.length);
    const caldo = (media[0] - media[2]) / Math.max(1, media[0]);
    if (caldo < 0.15) return forte < 80 ? 3 : 2;
    return caldo < 0.235 && forte > 96 ? 1 : 0;
  }
  /* gli arredi non ancora rifatti hanno un atlante grigio: lì la materia si legge dal nome del modello */
  const NOMI = [
    [5, /^(massa|carne|gola|occhio|tentacoli|vene|sangue|mani|mano)/],
    [4, /^(oss|costole|teschi|denti|mascella|vertebre|zann|cumulo|montagna|cera|ceri|conchiglie|spuntoni|gabbia_gigante)/],
    [6, /^(erba|cespuglio|canne|alghe|muretto_edera|frutti)/],
    [3, /^(campan|gong|grande_gong|grande_campana|gabbi|caten|colonna_catene|ringhiera|lanterna|lume|lucciole|attrezzi|piccone|scafandro|barriera|cancello|grata|braciere|lama|picchetti|rotaia|ceppi)/],
    [1, /^(fasce|fagotti|colonna_fasciata|paravento|corda|libri|fogli|rotoli|pile|rete)/],
    [0, /^(ceppo|albero|grande_albero|tronco|radic|palo|assi|relitto|puntello|legname|barca|scaffale|biblioteca|scrittoio|leggio|barricata|carrello|ponte|patibolo|ballatoi|tavolaccio|panca|banco|binari|sterp|galleria|argano)/]
  ];
  const daNome = (nome) => (NOMI.find(([, r]) => r.test(nome)) || [2])[0];
  /* un numero per vertice; i triangoli che condividono vertici sono un pezzo solo */
  function materie(uv, ind, tela) {
    const n = uv.length / 2, capo = new Int32Array(n).map((_, i) => i);
    const trova = (i) => { while (capo[i] !== i) { capo[i] = capo[capo[i]]; i = capo[i]; } return i; };
    for (let i = 0; i < ind.length; i += 3) { const a = trova(ind[i]); capo[trova(ind[i + 1])] = a; capo[trova(ind[i + 2])] = a; }
    const pezzi = new Map(), { data, width: w, height: h } = tela;
    for (let i = 0; i < ind.length; i += 3) {
      const a = ind[i], b = ind[i + 1], c = ind[i + 2], r = trova(a);
      let p = pezzi.get(r);
      if (!p) pezzi.set(r, (p = []));
      if (p.length > 160) continue;
      for (const [x, y, z] of [[1 / 3, 1 / 3, 1 / 3], [0.6, 0.2, 0.2], [0.2, 0.6, 0.2], [0.2, 0.2, 0.6]]) {
        const u = uv[a * 2] * x + uv[b * 2] * y + uv[c * 2] * z, v = uv[a * 2 + 1] * x + uv[b * 2 + 1] * y + uv[c * 2 + 1] * z;
        const k = (Math.min(h - 1, Math.floor((1 - v) * h)) * w + Math.min(w - 1, Math.floor(u * w))) * 4;
        p.push([data[k], data[k + 1], data[k + 2]]);
      }
    }
    const che = new Map();
    for (const [r, p] of pezzi) che.set(r, riconosci(p));
    return Float32Array.from({ length: n }, (_, i) => che.get(trova(i)) || 0);
  }

  /* tutto quello che serve a un tabellone. scena: la THREE.Scene; assi: {dx,dz,vx,vz} di js/scena4.js */
  function crea(THREE, renderer, scena, { fermo = false, sole = { destra: 6, alto: 11, fondo: 5 } } = {}) {
    const vuota = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
    vuota.needsUpdate = true;
    const uniformi = {
      uFuochi: { value: Array.from({ length: FUOCHI }, () => new THREE.Vector4()) },
      uCorpi: { value: Array.from({ length: CORPI }, () => new THREE.Vector4()) },
      uQuote: { value: vuota }, uArea: { value: new THREE.Vector4(0, 0, 1, 1) },
      uPassi: { value: 18 }, uCorpiSi: { value: 1 }, uTempoF: { value: 0 }, uFine: { value: 2 },
      uCalda: { value: new THREE.Vector3() }, uFredda: { value: new THREE.Vector3() }, uAria: { value: 1 }, uPortata: { value: 7 }, uVecchi: { value: 0 }, uGrana: { value: 0 },
      uMatC: { value: null }, uMatR: { value: null }, uMatS: { value: new THREE.Vector4(4, 4, 0, 0) }
    };
    const V = { uniformi, foto: null, gradino: GRADINI[0], assi: { dx: 1, dz: 0, vx: 0, vz: 1 }, misura: [10, 10] };
    V.luogo = (strato) => {
      const l = LUOGHI[strato] || LUOGHI[0];
      uniformi.uCalda.value.fromArray(l.calda); uniformi.uFredda.value.fromArray(l.fredda); uniformi.uAria.value = l.aria;
    };
    /* foto dei materiali, o null per tornare a quelli calcolati; poi la mappa va ricostruita */
    V.materiali = (m) => {
      if (V.foto && V.foto !== m) V.foto.butta();
      V.foto = m;
      uniformi.uMatC.value = m && m.colore; uniformi.uMatR.value = m && m.rilievo;
      if (m) uniformi.uMatS.value.set(m.passo[0], m.passo[1], m.lastre, m.vene);
    };
    const gruppo = new THREE.Group();
    scena.add(gruppo);
    let lampade = [], quote = null;

    /* ---------- aloni dei lumi ---------- */
    const quadro = new THREE.PlaneGeometry(1, 1);
    const cartello = (seme, w, h) => {
      const m = new THREE.Mesh(quadro, new THREE.ShaderMaterial({
        uniforms: { uF: { value: 1 }, uCalda: uniformi.uCalda }, transparent: true, depthWrite: false, blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
        vertexShader: 'varying vec2 vP;void main(){vP=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'varying vec2 vP;uniform float uF;uniform vec3 uCalda;void main(){float a=pow(max(0.,1.-length(vP*2.-1.)),2.6)*uF*.2;gl_FragColor=vec4(sqrt(uCalda)*a,0.);}'
      }));
      m.scale.set(w, h, 1);
      m.renderOrder = 7;
      m.frustumCulled = false;
      return m;
    };
    const aloni = [];

    /* ---------- polvere e scintille: si muovono da sole nello shader ---------- */
    const NP = 170, NS = 64;
    const semi = (n) => { const a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = ((i * 7919 + 13) * 0.6180339887) % 1; return a; };
    const punti = (n, vertice, frammento) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      g.setAttribute('seme', new THREE.BufferAttribute(semi(n), 4));
      const p = new THREE.Points(g, new THREE.ShaderMaterial({
        uniforms: { ...uniformi, uCampo: { value: new THREE.Vector2(10, 10) }, uPx: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
        vertexShader: `attribute vec4 seme;varying float vA;varying float vC;uniform vec4 uFuochi[${FUOCHI}];uniform float uTempoF;uniform vec2 uCampo;uniform float uPx;${vertice}`,
        fragmentShader: `varying float vA;varying float vC;void main(){float d=length(gl_PointCoord-.5)*2.;${frammento}}`
      }));
      p.frustumCulled = false;
      p.renderOrder = 8;
      gruppo.add(p);
      return p;
    };
    const polvere = punti(NP, `void main(){
        vec3 p=vec3((fract(seme.x+uTempoF*.006*(seme.w-.5)+.02*sin(uTempoF*.21+seme.y*40.))-.5)*uCampo.x,.12+1.7*fract(seme.y+uTempoF*.008*(.3+seme.z)),(fract(seme.z+uTempoF*.005)-.5)*uCampo.y);
        float l=0.;for(int i=0;i<${FUOCHI};i++){float d=distance(p,uFuochi[i].xyz);l+=i==0?uFuochi[0].w*.16:uFuochi[i].w*exp(-d*d*.9);}
        vA=min(l,1.2)*(.35+.65*seme.w)*smoothstep(0.,.3,p.y)*(.6+.4*sin(uTempoF*.9+seme.x*50.));vC=0.;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=uPx*(.018+.02*seme.w);}`,
      'gl_FragColor=vec4(vec3(1.,.68,.38)*vA*.42*(1.-smoothstep(.2,1.,d)),0.);');
    const scintille = punti(NS, `void main(){
        int k=1+int(floor(seme.y*${FUOCHI - 1}.));vec4 f=vec4(0.);
        for(int i=1;i<${FUOCHI};i++)if(i==k)f=uFuochi[i];
        float v=fract(seme.z+uTempoF*(.22+.3*seme.w)),giro=floor(seme.z+uTempoF*(.22+.3*seme.w));
        float c=fract(seme.x*91.+giro*.37);
        vec3 p=f.xyz+vec3((c-.5)*.16+sin(v*6.+c*20.)*.09*v+(c-.5)*.5*v,.1+v*(.7+.5*seme.y),sin(v*5.+c*31.)*.09*v);
        // le lampade chiuse da un vetro ne fanno poche
        vA=f.w>0.?(1.-v)*smoothstep(0.,.08,v)*step(.8,fract(c*13.)):0.;vC=v;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=uPx*(.02+.016*c)*(1.-.5*v);}`,
      'gl_FragColor=vec4(mix(vec3(1.7,.9,.35),vec3(.9,.2,.04),vC)*vA*(1.-smoothstep(.25,1.,d)),0.);');

    /* ---------- mappa delle altezze: gli arredi visti da sopra, una volta per mappa ---------- */
    const matQuote = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      vertexShader: 'varying float vY;void main(){vec4 m=modelMatrix*vec4(position,1.);vY=m.y;gl_Position=projectionMatrix*viewMatrix*m;}',
      fragmentShader: `varying float vY;void main(){gl_FragColor=vec4(clamp(vY/${ALTO}.,0.,1.),0.,0.,1.);}`
    });
    /* prima di vestire gli arredi: dice di che materia è ogni pezzo */
    V.materie = (geo, atlante, nuovi) => {
      const pezzi = nuovi ? null : geo.userData.pezzi;
      uniformi.uVecchi.value = pezzi ? 1 : 0;
      if (pezzi) {
        const m = new Float32Array(geo.attributes.position.count);
        for (const p of pezzi) m.fill(daNome(p.n), p.da, p.da + p.v);
        geo.setAttribute('materia', new THREE.BufferAttribute(m, 1));
        return;
      }
      const c = document.createElement('canvas');
      c.width = c.height = 1024;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(atlante, 0, 0, 1024, 1024);
      const uv = geo.attributes.uv, q = uv.array instanceof Uint16Array ? 65535 : 1;
      geo.setAttribute('materia', new THREE.BufferAttribute(materie(Float32Array.from(uv.array, (x) => x / q), geo.index.array, g.getImageData(0, 0, 1024, 1024)), 1));
    };
    V.mappa = (mesh, cols, rows) => {
      V.misura = [cols, rows];
      const w = cols + MARGINE * 2, h = rows + MARGINE * 2;
      uniformi.uArea.value.set(-w / 2, -h / 2, 1 / w, 1 / h);
      for (const p of [polvere, scintille]) p.material.uniforms.uCampo.value.set(cols + 1.5, rows + 1.5);
      aloni.splice(0).forEach((m) => { gruppo.remove(m); m.material.dispose(); });
      lampade = [];
      if (!mesh) { uniformi.uQuote.value = vuota; return; }
      if (!quote) quote = new THREE.WebGLRenderTarget(384, 384, { depthBuffer: true });
      const cam = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.1, 40);
      cam.position.set(0, 20, 0);
      cam.up.set(0, 0, 1); // la riga 0 della tela è z minima
      cam.lookAt(0, 0, 0);
      // guardando in giù con z in alto, x va verso sinistra: si scambiano i lati
      cam.left = w / 2; cam.right = -w / 2;
      cam.updateProjectionMatrix();
      const s = new THREE.Scene(), copia = new THREE.Mesh(mesh.geometry, matQuote);
      copia.scale.copy(mesh.scale);
      copia.frustumCulled = false;
      s.add(copia);
      const daPrima = renderer.getRenderTarget(), ombre = renderer.shadowMap.needsUpdate;
      renderer.setRenderTarget(quote);
      renderer.clear();
      renderer.render(s, cam);
      renderer.setRenderTarget(daPrima);
      renderer.shadowMap.needsUpdate = ombre;
      uniformi.uQuote.value = quote.texture;
      const a = mesh.geometry.attributes;
      if (a.lume) lampade = trovaLampade(a.position.array, a.lume.array, mesh.scale.y, FUOCHI - 1, [cols / 2 + 1.5, rows / 2 + 1.5]);
      lampade.forEach((l, i) => {
        const m = cartello(i + 3, 0.95, 0.95);
        m.position.set(l.x, l.y, l.z);
        aloni.push(m);
        gruppo.add(m);
      });
    };

    /* a ogni fotogramma. figure: [{x,z,alto}] */
    V.muovi = (ora, figure, camera) => {
      const t = fermo ? 4 : (ora / 1000) % 3600, a = V.assi, f = uniformi.uFuochi.value;
      uniformi.uTempoF.value = t;
      // la luce del luogo: a destra e dietro, fuori dal campo; respira appena
      const lungo = Math.hypot(V.misura[0], V.misura[1]) * 0.5 + 2.6, k = (lungo * 1.25) / Math.hypot(sole.destra, sole.alto, sole.fondo);
      f[0].set((a.dx * sole.destra - a.vx * sole.fondo) * k, sole.alto * k, (a.dz * sole.destra - a.vz * sole.fondo) * k, GRAFICA.chiave * (fermo ? 1 : 0.6 + 0.4 * tremolio(t * 0.7, 1)));
      uniformi.uPortata.value = lungo * 1.45;
      for (let i = 1; i < FUOCHI; i++) {
        const l = lampade[i - 1], vivo = fermo ? 1 : tremolio(t * 0.8, i + 2);
        if (l) { f[i].set(l.x, l.y, l.z, GRAFICA.lampioni * vivo); aloni[i - 1].material.uniforms.uF.value = 0.9 * vivo; } else f[i].set(0, -9, 0, 0);
      }
      const c = uniformi.uCorpi.value;
      for (let i = 0; i < CORPI; i++) { const q = figure[i]; if (q) c[i].set(q.x, q.z, q.alto, 0.2); else c[i].set(0, 0, 1, 0); }
      for (const m of aloni) m.quaternion.copy(camera.quaternion);
    };

    /* ---------- passaggio finale ---------- */
    const piatta = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), foglio = new THREE.Scene();
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    tela.frustumCulled = false;
    foglio.add(tela);
    const passata = (uniforms, codice) => new THREE.ShaderMaterial({
      uniforms, depthTest: false, depthWrite: false, blending: THREE.NoBlending,
      vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 vU;' + codice
    });
    // passa solo ciò che è insieme forte e caldo: il fuoco. Osso, anelli bianchi e scritte non fanno alone
    const mFuoco = passata({ tA: { value: null } }, 'uniform sampler2D tA;void main(){vec3 c=texture2D(tA,vU).rgb;float k=smoothstep(1.1,1.6,c.r)*smoothstep(.12,.4,c.g)*smoothstep(.18,.5,c.r-c.b);gl_FragColor=vec4(min(c,vec3(2.))*k,1.);}');
    const mSfoca = passata({ tA: { value: null }, uD: { value: new THREE.Vector2() } }, `uniform sampler2D tA;uniform vec2 uD;void main(){vec4 s=texture2D(tA,vU)*.227;
      s+=(texture2D(tA,vU+uD*1.385)+texture2D(tA,vU-uD*1.385))*.316;s+=(texture2D(tA,vU+uD*3.231)+texture2D(tA,vU-uD*3.231))*.0703;gl_FragColor=s;}`);
    const mFine = passata({ tA: { value: null }, tB: { value: null }, tS: { value: null }, uBanda: { value: new THREE.Vector2(0, 1) }, uSf: { value: 1 }, uPasso: { value: new THREE.Vector2() }, uTempoF: uniformi.uTempoF }, `
      uniform sampler2D tA;uniform sampler2D tB;uniform sampler2D tS;uniform vec2 uBanda;uniform float uSf;uniform vec2 uPasso;uniform float uTempoF;
      void main(){vec4 c=texture2D(tA,vU);
        // nitidezza che guarda il contrasto attorno: forte sui dettagli tenui, quasi nulla dove il bordo è già netto, così non fa aloni
        vec3 n1=texture2D(tA,vU+vec2(0.,uPasso.y)).rgb,n2=texture2D(tA,vU-vec2(0.,uPasso.y)).rgb,n3=texture2D(tA,vU+vec2(uPasso.x,0.)).rgb,n4=texture2D(tA,vU-vec2(uPasso.x,0.)).rgb;
        vec3 mn=min(c.rgb,min(min(n1,n2),min(n3,n4))),mx=max(c.rgb,max(max(n1,n2),max(n3,n4)));
        vec3 k0=sqrt(clamp(min(mn,1.-mx)/max(mx,.001),0.,1.))*-${(GRAFICA.nitidezza * 0.2).toFixed(3)};float k1=min(k0.r,min(k0.g,k0.b));
        c.rgb=max((c.rgb+(n1+n2+n3+n4)*k1)/(1.+4.*k1),0.);
        float s=max(smoothstep(0.,.13,uBanda.x-vU.y),smoothstep(0.,.13,vU.y-uBanda.y))*uSf;
        if(s>0.)c=mix(c,texture2D(tS,vU),s);
        c.rgb+=texture2D(tB,vU).rgb*${GRAFICA.alone.toFixed(2)};
        vec2 q=(vU-.5)*vec2(1.,.9);float v=1.-smoothstep(.32,.78,length(q))*${GRAFICA.vignetta.toFixed(2)};
        float l=dot(c.rgb,vec3(.3,.59,.11));c.rgb=mix(vec3(l),c.rgb,${GRAFICA.saturazione.toFixed(2)})*v;
        // le luci forti si piegano invece di bruciare
        float m=max(c.r,max(c.g,c.b));if(m>.86){float k=.86+.14*(1.-exp(-(m-.86)*3.));c.rgb=mix(c.rgb*k/m,vec3(1.,.86,.56)*k,clamp((m-1.05)*.75,0.,.8));}
        c.rgb*=1.+(fract(52.9829189*fract(dot(gl_FragCoord.xy+floor(uTempoF*8.)*vec2(5.6,3.4),vec2(.06711056,.00583715))))-.5)*${(GRAFICA.grana * 2).toFixed(3)};
        gl_FragColor=vec4(c.rgb,c.a);}`);
    let tele = null;
    const buttaTele = () => { if (tele) Object.values(tele).forEach((t) => t.dispose && t.dispose()); tele = null; };
    const misura = new THREE.Vector2(), vP = new THREE.Vector3();
    function preparaTele(w, h) {
      if (tele && tele.w === w && tele.h === h) return;
      buttaTele();
      const o = { type: THREE.HalfFloatType, depthBuffer: false }, w4 = Math.max(1, w >> 2), h4 = Math.max(1, h >> 2);
      tele = { w, h, intera: new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 }), a: new THREE.WebGLRenderTarget(w4, h4, o), b: new THREE.WebGLRenderTarget(w4, h4, o), s: new THREE.WebGLRenderTarget(w >> 1, h >> 1, o), s2: new THREE.WebGLRenderTarget(w >> 1, h >> 1, o) };
    }
    const stendi = (mat, dove) => { tela.material = mat; renderer.setRenderTarget(dove); renderer.render(foglio, piatta); };
    /* fascia dello schermo occupata dal campo: lì non si sfoca mai niente. In alto c'è spazio per le teste dell'ultima fila */
    function banda(camera, cols, rows) {
      let giu = 1, su = 0;
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (const y of [0, 1.7]) {
        vP.set((x * cols) / 2, y, (z * rows) / 2).project(camera);
        giu = Math.min(giu, vP.y * 0.5 + 0.5); su = Math.max(su, vP.y * 0.5 + 0.5);
      }
      return [giu - 0.02, su];
    }
    V.disegna = (camera, cols, rows) => {
      const h = renderer.domElement.height;
      const px = (h * camera.projectionMatrix.elements[5]) / (2 * Math.max(1, camera.position.length()));
      polvere.material.uniforms.uPx.value = scintille.material.uniforms.uPx.value = px;
      if (!V.gradino.finale) { renderer.setRenderTarget(null); renderer.render(scena, camera); return; }
      renderer.getDrawingBufferSize(misura);
      preparaTele(misura.x, misura.y);
      renderer.setRenderTarget(tele.intera);
      renderer.clear();
      renderer.render(scena, camera);
      mFuoco.uniforms.tA.value = tele.intera.texture;
      stendi(mFuoco, tele.a);
      for (const largo of [1, 2.4]) {
        mSfoca.uniforms.tA.value = tele.a.texture; mSfoca.uniforms.uD.value.set(largo / tele.a.width, 0); stendi(mSfoca, tele.b);
        mSfoca.uniforms.tA.value = tele.b.texture; mSfoca.uniforms.uD.value.set(0, largo / tele.a.height); stendi(mSfoca, tele.a);
      }
      if (V.gradino.sfoca) {
        let da = tele.intera;
        for (const largo of [1, 1.8]) {
          mSfoca.uniforms.tA.value = da.texture; mSfoca.uniforms.uD.value.set(largo / tele.s.width, 0); stendi(mSfoca, tele.s2);
          mSfoca.uniforms.tA.value = tele.s2.texture; mSfoca.uniforms.uD.value.set(0, largo / tele.s.height); stendi(mSfoca, tele.s);
          da = tele.s;
        }
      }
      const u = mFine.uniforms;
      u.tA.value = tele.intera.texture; u.tB.value = tele.a.texture; u.tS.value = tele.s.texture;
      u.uSf.value = V.gradino.sfoca ? 1 : 0;
      u.uPasso.value.set(1 / misura.x, 1 / misura.y);
      u.uBanda.value.set(...banda(camera, cols, rows));
      stendi(mFine, null);
    };
    V.livello = (n) => {
      V.gradino = GRADINI[Math.max(0, Math.min(GRADINI.length - 1, n))];
      uniformi.uPassi.value = V.gradino.passi;
      uniformi.uFine.value = V.gradino.fine;
      uniformi.uCorpiSi.value = V.gradino.corpi ? 1 : 0;
      uniformi.uGrana.value = V.gradino.finale ? 0 : 1; // con il passaggio finale la grana la mette lui
      polvere.geometry.setDrawRange(0, Math.round(NP * V.gradino.polvere));
      scintille.geometry.setDrawRange(0, Math.round(NS * V.gradino.polvere));
      if (!V.gradino.finale) buttaTele();
    };
    V.butta = () => {
      scena.remove(gruppo);
      gruppo.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      buttaTele();
      V.materiali(null);
      if (quote) quote.dispose();
      [mFuoco, mSfoca, mFine, matQuote, tela.geometry, vuota].forEach((x) => x.dispose());
    };
    return V;
  }

  const API = { STRATI, GRAFICA, LUOGHI, daNome, riconosci, materie, FISICA, FUOCHI, CORPI, GRADINI, attiva, tremolio, trovaLampade, GLSL, FOTO_GLSL, LUCE_SCENA, LUCE_FIGURA, LUCE_MODELLO, crea };
  if (typeof module !== 'undefined') module.exports = API;
  else root.SQ_LUCE4 = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
