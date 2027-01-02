/* Il Baratro — «luce viva» dello scontro v4: accesa di norma, ?luce=spenta mostra lo scontro com'era.
   La luce viene dal luogo: una fonte sola, ferma e quasi sempre fuori campo, in alto a destra dietro la scena, dà la stessa direzione
   ad ambiente, figure e ombre. Lampioni, candele e lumi che si vedono fanno pozze più piccole attorno a sé; il resto è penombra fredda.
   Ogni strato ha i suoi colori in LUOGHI. Alla fine l'immagine passa da alone (solo sul fuoco), sfocatura fuori dal campo e
   vignettatura. Con ?luce=spenta niente di tutto questo viene creato.
   Il gioco non usa la codifica sRGB in uscita: i colori qui sono quelli che si vedono sullo schermo. */
(function (root) {
  'use strict';
  const STRATI = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  /* otto sul computer, quattro sul telefono: ogni lume in più si paga in ogni punto dello schermo */
  const LAMPADE = root.innerWidth && root.matchMedia && !root.matchMedia('(pointer:coarse)').matches ? 8 : 4;         // lumi che si vedono: le loro ombre sono cotte in una texture, un canale per ciascuno
  const FUOCHI = LAMPADE + 2; // 0 la luce del luogo, poi le lampade, per ultimo il lampo di un colpo o di una magia
  const CORPI = 12;          // figure che fanno ombra
  const OMBRE = 5;           // strato di three per le sagome d'ombra: la telecamera del gioco non le vede
  const BASSO = 0.5;         // un lume posato a terra illumina come se stesse qui: raso al suolo ogni ciuffo d'erba farebbe lame d'ombra
  const ALTO = 4;            // quota massima scritta nella mappa delle altezze, in caselle
  const MARGINE = 4;         // caselle attorno al campo coperte dalla mappa delle altezze
  /* un gradino per ogni livello di resa di js/board3d.js: si spegne prima la sfocatura, poi l'alone, poi le ombre del fuoco */
  const GRADINI = [
    { fine: 2, corpi: true, finale: true, sfoca: true, polvere: 1, riposo: 33 },
    { fine: 1, corpi: true, finale: true, sfoca: false, polvere: 0.6, riposo: 40 },
    { fine: 1, corpi: true, finale: false, sfoca: false, polvere: 0.35, riposo: 66 },
    { fine: 0, corpi: false, finale: false, sfoca: false, polvere: 0, riposo: 0 }
  ];
  /* tutto l'aspetto si regola da qui. Le luci sono in HDR: possono superare 1, le piega la curva del passaggio finale */
  const GRAFICA = {
    esposizione: 1.0,        // luce generale
    chiave: 1.0,             // forza della luce del luogo
    lampioni: 5.5,           // forza dei lumi che si vedono
    figure: 1.0,             // quanto la luce prende sulle figure rispetto al suolo
    schiarita: 0.24,         // luce di riempimento davanti alle figure: anche al buio volti e vesti si leggono
    ombra: 0.03,            // luce fredda che resta dove non arriva niente
    aria: 0.0016,           // chiarore che le lampade lasciano nella nebbia
    specchi: 1.0,            // riflessi di quello che sta attorno
    foschia: 0.5,            // quanto il fondo si schiarisce e perde colore
    rilievo: 0.055,          // crepe e bordi nella luce radente
    angoli: 0.8,             // buio dove gli arredi toccano terra
    alone: 1.6,               // bagliore di ciò che supera il bianco
    saturazione: 1.06,
    nitidezza: 0.5,          // contorni più netti nel passaggio finale (0 = spenta)
    grana: 0.03,             // grana da pellicola, data dopo la nitidezza perché non la esageri
    vignetta: 0.42
  };
  /* ogni strato, in lineare. chiave = colore e forza della luce del luogo (di taglio, da dietro a destra); calda = fiamma dei lumi, con la
     forza in lumi; fredda = penombra; aria = foschia; bagnato = quanto il suolo è umido e specchia */
  const LUOGHI = [
    { nome: 'porto di Haldrim di notte: luna nella nebbia, lanterne del molo', chiave: [0.42, 0.62, 1], forza: 4.4, calda: [1, 0.47, 0.15], lumi: 1, fredda: [0.45, 0.68, 1], aria: 1, bagnato: 1 },
    { nome: 'banchi: luna dalle grate alte, luce di candele', chiave: [0.5, 0.62, 1], forza: 2.6, calda: [1, 0.55, 0.22], lumi: 0.9, fredda: [0.6, 0.7, 1], aria: 0.8, bagnato: 0.35 },
    { nome: 'bosco, chiarore tra i rami', chiave: [0.62, 1, 0.74], forza: 3.2, calda: [1, 0.6, 0.25], lumi: 0.9, fredda: [0.45, 0.78, 0.8], aria: 1.1, bagnato: 0.8 },
    { nome: 'orlo nella nebbia, sole velato', chiave: [1, 0.88, 0.7], forza: 3.4, calda: [1, 0.6, 0.28], lumi: 0.8, fredda: [0.66, 0.82, 1], aria: 1.6, bagnato: 0.4 },
    { nome: 'tetti sommersi, lampare', chiave: [0.34, 0.82, 0.95], forza: 3.0, calda: [1, 0.56, 0.2], lumi: 1, fredda: [0.4, 0.78, 0.95], aria: 1.3, bagnato: 1 },
    { nome: 'miniera: aria fredda dal pozzo, fuochi di galleria', chiave: [0.5, 0.66, 1], forza: 2.6, calda: [1, 0.5, 0.18], lumi: 1, fredda: [0.55, 0.66, 0.95], aria: 0.8, bagnato: 0.5 },
    { nome: 'casa dei silenziosi, ceri dietro i veli', chiave: [0.74, 0.62, 1], forza: 2.8, calda: [1, 0.6, 0.3], lumi: 0.8, fredda: [0.68, 0.62, 1], aria: 1.1, bagnato: 0 },
    { nome: 'grotta, funghi accesi', chiave: [0.3, 0.9, 0.8], forza: 3.0, calda: [0.45, 1, 0.68], lumi: 0.9, fredda: [0.32, 0.6, 0.92], aria: 1.3, bagnato: 1 },
    { nome: 'carcere: lama fredda dalle sbarre, bracieri', chiave: [0.55, 0.68, 1], forza: 2.6, calda: [1, 0.42, 0.14], lumi: 1, fredda: [0.62, 0.62, 0.9], aria: 0.8, bagnato: 0.5 },
    { nome: 'archivio: finestre alte, lucerne', chiave: [0.62, 0.74, 1], forza: 2.8, calda: [1, 0.58, 0.24], lumi: 0.9, fredda: [0.6, 0.7, 0.95], aria: 0.9, bagnato: 0 },
    { nome: 'ossario, cielo malato', chiave: [0.86, 0.92, 0.48], forza: 3.2, calda: [1, 0.62, 0.26], lumi: 0.8, fredda: [0.55, 0.78, 0.66], aria: 1.2, bagnato: 0.2 },
    { nome: 'fondo, brace', chiave: [1, 0.26, 0.16], forza: 2.6, calda: [1, 0.36, 0.14], lumi: 1, fredda: [0.7, 0.5, 0.78], aria: 1, bagnato: 0.4 }
  ];
  const n = (x) => (Number.isInteger(x) ? x + '.' : String(x));
  const attiva = (search, strato) => new URLSearchParams(search || '').get('luce') !== 'spenta' && STRATI.includes(strato | 0);

  /* tremolio del fuoco: lento e irregolare, mai uno sfarfallio. t in secondi, seme diverso per ogni fiamma; torna circa 0,85-1,1 */
  function tremolio(t, seme = 0) {
    return 0.98 + 0.055 * Math.sin(t * 3.1 + seme * 7.3) + 0.04 * Math.sin(t * 7.7 + seme * 3.1) * Math.sin(t * 1.3 + seme) + 0.02 * Math.sin(t * 13.1 + seme * 5.7);
  }

  /* punti luminosi degli arredi (vetri dei lampioni) raccolti in lampade. pos = [x,y,z,...], lume = 0-255 per vertice */
  function trovaLampade(pos, lume, scalaY, quante = LAMPADE, mezzo = [99, 99]) {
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
  /* da mettere in cima agli shader di pavimento, arredi, figure e acqua */
  const GLSL = `
    // dove sta chi guarda. three.js 149 lascia cameraPosition a zero nei MeshLambertMaterial: riflessi e nebbia nascerebbero dal centro del campo
    #define OCCHIO (-(viewMatrix[3].xyz*mat3(viewMatrix)))
    uniform vec4 uFuochi[${FUOCHI}];uniform vec4 uCorpi[${CORPI}];uniform sampler2D uQuote;uniform sampler2D uOmbre;${LAMPADE > 4 ? 'uniform sampler2D uOmbre2;' : ''}uniform sampler2D uChiuso;uniform sampler2D uVive;uniform vec4 uArea;uniform float uCorpiSi;uniform float uTempoF;uniform float uFine;uniform vec3 uChiave;uniform vec3 uCalda;uniform vec3 uFredda;uniform vec3 uLampo;uniform float uAria;uniform float uBagna;uniform float uPortata;uniform float uVecchi;uniform float uGrana;uniform float uHdr;
    ${RUMORE}
    vec2 areaF(vec2 p){return (p-uArea.xy)*uArea.zw;}
    // ombre degli arredi davanti alle quattro lampade: già calcolate, una lettura sola
    struct Cotte{vec4 a;vec4 b;};
    Cotte cotteF(vec2 p){Cotte c;c.a=texture2D(uOmbre,areaF(p));c.b=${LAMPADE > 4 ? 'texture2D(uOmbre2,areaF(p))' : 'vec4(1.)'};return c;}
    float cottaF(Cotte c,int i){return i==1?c.a.r:i==2?c.a.g:i==3?c.a.b:i==4?c.a.a:i==5?c.b.r:i==6?c.b.g:i==7?c.b.b:i==8?c.b.a:1.;}
    // chi sta in piedi tra la luce l e il punto p
    float corpiF(vec3 p,vec3 l){float chiuso=0.;if(uCorpiSi<.5)return 1.;
      vec2 d=l.xz-p.xz;float lungo=length(d),dd=max(dot(d,d),1e-4);
      for(int i=0;i<${CORPI};i++){vec4 c=uCorpi[i];if(c.w<=0.)continue;
        float t=clamp(dot(c.xy-p.xz,d)/dd,0.,1.),lato=distance(p.xz+d*t,c.xy),y=mix(p.y,l.y,t),via=t*lungo;
        float r=c.w*mix(1.,.5,smoothstep(.55,.95,y/c.z)); // spalle larghe, testa stretta
        chiuso=max(chiuso,(1.-smoothstep(r*.45,r+.04+.16*via,lato))*(1.-smoothstep(c.z-.05-.2*via,c.z+.05,y))*smoothstep(.0,.14,via));}
      return 1.-chiuso;}
    // una fiamma cala con il quadrato della distanza, come nella realtà
    float caloF(vec3 p,vec3 l,float forza){vec3 v=p-l;float d2=dot(v,v);return forza/(d2+.55)*smoothstep(15.,1.,d2);}
    // la luce del luogo è grande e lontana; travi, arcate e nuvole fuori campo la tagliano in lame
    float chiaveF(vec3 p,vec4 l){float d=distance(p,l.xyz)/uPortata;
      vec2 v=p.xz-l.xz*p.y/l.y,verso=normalize(l.xz);float lungo=dot(v,verso),largo=dot(v,vec2(-verso.y,verso.x));
      float lame=smoothstep(.34,.66,nF(vec2(largo*.55+9.,lungo*.11+4.))*.72+nF(vec2(largo*1.7,lungo*.17+8.))*.28);
      return l.w*mix(.38,1.35,lame)/(.5+d*d*d*1.9);}
    vec2 nP3(vec3 n,vec3 p){vec3 a=abs(n);return a.y>max(a.x,a.z)?p.xz:a.x>a.z?p.zy:p.xy;}`;
  /* Da qui in giù la luce si calcola in lineare, come nella realtà. Con il passaggio finale gli shader scrivono valori anche oltre il
     bianco e la curva da pellicola arriva alla fine, dopo il bagliore; senza, la curva si applica qui. materia: 0 legno, 1 corda e tela, 2 pietra, 3 ferro */
  const CURVA = `
    // sotto 0,7 i colori non cambiano, sopra si piegano verso il bianco tenendo la tinta: scritte e anelli restano come sono
    vec3 curvaF(vec3 x){float m=max(x.r,max(x.g,x.b));if(m<.7)return x;float k=1.-.09/(m-.7+.3);k=min(k,.995);return mix(x*(k/m),k*pow(x/m,vec3(.4)),1.-1./(.35*(m-k)+1.));}`;
  const FISICA = `
    ${CURVA}
    vec3 lineare(vec3 c){return pow(max(c,0.),vec3(2.2));}
    vec3 esciF(vec3 x){x*=${n(GRAFICA.esposizione)};return uHdr>.5?pow(min(max(x,0.),vec3(30.)),vec3(1./2.2)):pow(curvaF(max(x,0.)),vec3(1./2.2));}
    vec3 coloreF(int i,float f){return i==0?uChiave:i==${FUOCHI - 1}?uLampo:uCalda*mix(vec3(1.,.80,.62),vec3(1.,1.12,1.25),smoothstep(.02,1.6,f));}
    // le figure stanno alla stessa distanza dalla lampada con tutto il corpo: vicino la luce non cresce all'infinito
    float morbidaF(float c){return c/(1.+c*.8);}
    // sulle figure la fiamma scalda ma lascia riconoscere i colori veri
    vec3 tintaF(int i,float f){vec3 c=coloreF(i,f);return mix(c,vec3(max(c.r,max(c.g,c.b)))*vec3(1.,.93,.84),i==0?.35:.22);}
    // nebbia accesa attorno alle lampade: la somma esatta della luce lungo lo sguardo, dalla telecamera al punto p
    vec3 nebbiaF(vec3 p){vec3 d=normalize(p-OCCHIO),t=vec3(0.);
      for(int i=1;i<${FUOCHI};i++){vec4 f=uFuochi[i];if(f.w<=0.)continue;vec3 v=p-f.xyz;float oltre=dot(v,d);v-=d*oltre;float l2=dot(v,v),s=exp(-l2*3.)/sqrt(l2+.03);if(s<.01)continue;
        vec2 dove=(f.xyz+v).xz;float fumo=uFine>1.5?.55+.9*nF(dove*1.3+vec2(uTempoF*.10,uTempoF*.06))*nF(dove*2.9-uTempoF*.08)*2.:1.;
        t+=coloreF(i,.25)*f.w*s*smoothstep(-.3,.9,oltre)*3.14*fumo;}
      return t*${n(GRAFICA.aria)}*uAria;}
    // riflesso di una luce su una superficie: r = ruvidezza, f0 = quanto riflette di fronte
    vec3 lucidoF(vec3 N,vec3 V,vec3 L,float r,vec3 f0){vec3 H=normalize(V+L);float a=r*r,a2=a*a,nh=max(dot(N,H),0.),nl=max(dot(N,L),0.),nv=max(dot(N,V),.08),d=nh*nh*(a2-1.)+1.,k=(r+1.)*(r+1.)/8.;
      return a2/(3.1416*d*d+1e-5)*.25/((nl*(1.-k)+k)*(nv*(1.-k)+k))*(f0+(1.-f0)*pow(1.-max(dot(H,V),0.),5.))*nl;}
    // quello che sta attorno, visto nella direzione d: buio in basso, un chiarore freddo dall'alto a destra, il caldo delle fiamme lontane
    vec3 attornoF(vec3 d,float r){float su=d.y*.5+.5,lama=max(dot(d,normalize(vec3(uAssi.x*6.-uAssi.z*5.,11.,uAssi.y*6.-uAssi.w*5.))),0.);
return mix(vec3(.006,.006,.007),uFredda*.055,smoothstep(.3,1.,su))+uChiave*.55*pow(lama,mix(26.,2.5,r))*mix(1.,.3,r);}
    // aria: più si va verso il fondo, più tutto diventa chiaro, spento e freddo; poi il chiarore delle lampade nella nebbia
    vec3 ariaF(vec3 c,vec3 p){float via=min(.85,smoothstep(1.5,9.,-dot(p.xz,uAssi.zw))*${n(GRAFICA.foschia)}*uAria)*exp(-max(p.y,0.)*.35);
      float banco=uFine>.5?.6+.8*nF(p.xz*.5+vec2(uTempoF*.05,-uTempoF*.03)):1.;
      return mix(c,uFredda*.034*uAria*banco+c*.35,via)+nebbiaF(p);}
    float strati(vec2 p){return nF(p*.31+7.)*.5+nF(p*1.27)*.3+nF(p*5.3+2.)*.2;}`;
  /* ---------- materiali fotografici (js/materiali4.js): una pila di foto, una per materia ---------- */
  const FOTO_GLSL = `
    uniform mediump sampler2DArray uMatC;uniform mediump sampler2DArray uMatR;uniform vec4 uMatS;
    vec3 fotoC(vec2 q,float k){return lineare(texture(uMatC,vec3(q,k)).rgb);}
    // da pendenza e assi della superficie alla direzione vera in cui guarda quel punto
    vec3 fotoN(vec2 p,vec3 U,vec3 V,vec3 N,float forza){p=(p*2.-1.)*forza;return normalize(U*p.x+V*p.y+N*sqrt(max(.05,1.-dot(p,p))));}`;
  /* suolo e pareti: scrive pelle, colore, ruvido, nR come farebbe la pietra calcolata */
  /* quello che la foto non ha e il luogo sì. Usa dritto, vMondo, colore, nR, mR; feltro e griglia vogliono i riquadri (pezze) */
  const SEGNI = {
    // scacchiera di marmo consumata, una lastra per casella: fughe sporche, vene sottili, macchie d'umido
    marmo: `vec2 cM=vMondo.xz+uMisura*.5,iM=floor(cM),oM=.5-abs(fract(cM)-.5);float sM=fract(sin(dot(iM,vec2(12.98,78.23)))*43758.5),scuroM=mod(iM.x+iM.y,2.),bM=min(oM.x,oM.y);
    vec2 wM=vMondo.xz*(sM<.5?vec2(1.,-1.):vec2(1.))+sM*17.;wM+=1.1*vec2(nF(wM*1.4),nF(wM*1.4+9.));float vM=smoothstep(.022,.0,abs(nF(wM*vec2(.7,2.1))-.5))+.6*smoothstep(.014,.0,abs(nF(wM*vec2(2.6,1.1)+5.)-.47)),liso=smoothstep(.3,.75,nF(vMondo.xz*.9+27.)*.75+nF(vMondo.xz*4.)*.25);
    vec3 pM=mix(vec3(.19,.182,.168),vec3(.052,.050,.054),scuroM)*(.8+.35*sM);pM=mix(pM,scuroM>.5?vec3(.15,.145,.135):vec3(.085,.08,.08),clamp(vM,0.,1.)*.65);
    pM=mix(pM,colore*mix(.8,.42,scuroM),liso*.5)*mix(.35,1.,smoothstep(.008,.03,bM+.012*nF(vMondo.xz*9.)));colore=mix(colore,pM,dritto);
    nR=normalize(nR+vec3((fract(sM*7.)-.5),0.,(fract(sM*13.)-.5))*.10*dritto);`,
    // grate di ferro: piattine fitte e traversi tondi, sotto c'è il vuoto
    griglia: `vec2 gG=vMondo.xz*vec2(9.,3.),gF=abs(fract(gG)-.5);float bordoG=smoothstep(.07,.09,min(oZ.x,oZ.y)),sbarra=max(smoothstep(.27,.33,gF.x),smoothstep(.40,.43,gF.y)),buco=dritto*step(.5,sorte)*bordoG*(1.-sbarra);
    float spondaG=dritto*step(.5,sorte)*bordoG*sbarra;nR=normalize(nR+vec3((fract(gG.x)-.5)*-1.6*smoothstep(.27,.40,gF.x),0.,0.)*spondaG*(1.-smoothstep(.40,.43,gF.y)));colore=mix(colore,colore*1.25,spondaG)*mix(1.,.03,buco);
    // teste dei bulloni agli angoli di ogni lamiera
    vec2 bG=oZ-.11;float bul=length(bG),bullone=dritto*smoothstep(.034,.026,bul);nR=normalize(nR+vec3(bG.x,0.,bG.y)*bullone*14.);colore*=1.-.6*dritto*smoothstep(.052,.036,bul)*(1.-bullone);`,
    // strati di feltro cuciti: ogni pezza di un colore spento, punti di filo lungo il bordo, pieghe larghe
    feltro: `float tF=fract(sorte*5.7);vec3 tintaP=tF<.28?vec3(1.25,.62,.52):tF<.52?vec3(1.15,.98,.66):tF<.76?vec3(.78,.76,.86):vec3(1.12,1.02,.92);
    colore=mix(colore,chiaroreV(colore)*tintaP*mix(.72,1.15,smoothstep(.25,.75,nF(vMondo.xz*1.4+sorte*30.))),dritto);
    float dF=min(oZ.x,oZ.y),lungoF=oZ.x<oZ.y?vMondo.z:vMondo.x,filoF=dritto*smoothstep(.013,.007,abs(dF-.055))*smoothstep(.30,.38,abs(fract(lungoF*8.)-.5)+.12);
    colore=mix(colore*mix(.55,1.,smoothstep(.0,.05,dF)),vec3(.30,.26,.19),filoF*.8);
    vec2 pF=vMondo.xz*1.7+sorte*9.;float gF0=nF(pF),gFx=nF(pF+vec2(.12,0.))-gF0,gFz=nF(pF+vec2(0.,.12))-gF0;nR=normalize(nR-vec3(gFx,0.,gFz)*2.6*dritto);`,
    // polvere chiara di cristallo nelle conche, e i solchi corti e obliqui dei picconi
    polvere: `vec2 qS=vMondo.xz*vec2(2.1,5.2)+vec2(vMondo.z*1.3,0.);vec2 iS=floor(qS),fS=fract(qS)-.5;float cS=fract(sin(dot(iS,vec2(41.3,289.1)))*4375.5),solco=dritto*step(.45,cS)*smoothstep(.42,.25,abs(fS.x))*smoothstep(.20,.02,abs(fS.y+(cS-.7)*.5));
    nR=normalize(nR+vec3(0.,0.,sign(fS.y+(cS-.7)*.5)*solco*.9));colore*=1.-.35*solco;
    float cade=dritto*smoothstep(.40,.72,nF(vMondo.xz*.8+13.)*.6+nF(vMondo.xz*3.7)*.2+(1.-mR.a)*.3);colore=mix(colore,vec3(.235,.232,.245)*(.8+.4*grana),cade*.75);`
  };
  const FOTO_SUOLO = ({ due, pezze, segno }) => `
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
    ${SEGNI[segno] || ''}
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
  /* scansioni con le loro texture (js/megascans.js): colore dall'atlante, normale, ruvidezza e ombra da uMega */
  const SCANSIONE = `
    {vec4 gR=texture2D(uMega,vUv);vec2 gN=(gR.xy*2.-1.)*(gl_FrontFacing?1.:-1.),s0=dFdx(vUv),s1=dFdy(vUv);
    vec3 a0=cross(nB,dFdx(vMondo)),a1=cross(dFdy(vMondo),nB),T=a1*s0.x+a0*s1.x,B=a1*s0.y+a0*s1.y;float q=max(dot(T,T),dot(B,B));q=q>0.?inversesqrt(q):0.;
    nR=normalize((T*gN.x+B*gN.y)*q+nB*sqrt(max(.05,1.-dot(gN,gN))));
    colore=lineare(diffuseColor.rgb)*(.82+.36*macchia);ruvido=clamp(gR.b,.35,1.);ao=.25+.75*gR.a;ferro=0.;}`;
  /* usa: vMondo, vNorma, tono, arriva, fuori, chiaro, dietro; scrive outgoingLight. foto: null o { due }; mega: scansioni */
  const LUCE_SCENA = (pavimento, foto, vero, mega) => `
    {vec3 nB=normalize(vNorma+1e-5),vista=normalize(OCCHIO-vMondo),nR=nB,colore;float ruvido,ferro=0.,ao=1.;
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
    // umido: pozze vere nelle conche, un velo lucido tutt'attorno
    float pozza=nF(vMondo.xz*.5+3.7)*.7+nF(vMondo.xz*1.7)*.3,velo=uBagna*smoothstep(.36,.58,pozza)*dritto*smoothstep(1.6,.4,fuori),bagnato=velo*smoothstep(.38,.74,pozza+.25*(.55-pelle));
    ${foto ? '' : 'ruvido=clamp(.88-.26*orma*smoothstep(.3,.7,pelle)+.14*(grana-.5),.45,.98);'}
    ruvido=mix(ruvido,ruvido*.55,velo);ruvido=mix(ruvido,.10+.05*grana,bagnato);colore*=mix(1.,.7,velo)*mix(1.,.6,bagnato);
    nR=normalize(mix(nR,nB+vec3(nF(vMondo.xz*7.)-.5,0.,nF(vMondo.zx*7.+4.)-.5)*.05,bagnato*.9));
    // angoli bui: più arredi ci sono attorno, meno luce arriva; e il nero stretto sotto ogni piede
    ao=mix(1.,texture2D(uChiuso,areaF(vMondo.xz)).r,${n(GRAFICA.angoli)}*dritto);
    if(uCorpiSi>.5)for(int i=0;i<${CORPI};i++){vec4 c=uCorpi[i];if(c.w>0.){vec2 d=vMondo.xz-c.xy;ao*=1.-(.75*exp(-dot(d,d)*42.)+.3*exp(-dot(d,d)*9.))*dritto;}}` : `
    // ARREDI. materia di ogni pezzo, ruvidezza e metallo diversi punto per punto
    float legno=1.-step(.5,abs(vMat)),corda=1.-step(.5,abs(vMat-1.)),sasso=1.-step(.5,abs(vMat-2.)),metallo=1.-step(.5,abs(vMat-3.)),osso=1.-step(.5,abs(vMat-4.)),carne=1.-step(.5,abs(vMat-5.)),verde=1.-step(.5,abs(vMat-6.));
    float lume0=chiaroreV(diffuseColor.rgb),rif0=.30*legno+.42*corda+.37*sasso+.24*metallo+.42*osso+.32*carne+.30*verde;
    ao=clamp(lume0/rif0,.05,1.15);float fine=texture2D(uPietra,qP/3.1).r;
    // rilievo: venature e trefoli stanno già nella texture, qui prendono spessore
    vec3 pX=dFdx(vMondo),pY=dFdy(vMondo),r1=cross(pY,nB),r2=cross(nB,pX);float det=dot(pX,r1),alt=lume0*2.2+fine*.5*(sasso+.4*metallo);
    // carne: pieghe che girano attorno e grinze fitte; osso: solchi per il lungo. Il rilievo è tutto qui
    vec2 qC=qG+.35*vec2(nF(qG*2.3),nF(qG*2.3+7.));float piega=abs(nF(qC*vec2(3.1,8.))-.5)*2.,grinza=abs(nF(qC*vec2(19.,11.))-.5)*2.,solco=abs(nF(vec2(qG.x*17.,qG.y*2.6))-.5)*2.;
    alt+=carne*(sqrt(piega)*2.6+grinza*.8)+osso*sqrt(solco)*1.3;
    nR=normalize(abs(det)*nB-sign(det)*(dFdx(alt)*r1+dFdy(alt)*r2)*(.010*legno+.012*corda+.022*sasso+.006*metallo+.018*carne+.011*osso));
    float ruggine=smoothstep(.42,.66,macchia+.25*(grana-.5)),vena=nF(vec2(qG.x*3.,qG.y*46.))*.5+nF(vec2(qG.x*38.,qG.y*4.))*.5;
    colore=legno*mix(vec3(.105,.070,.044),vec3(.205,.148,.098),smoothstep(.25,.75,macchia))*(.72+.55*vena)
      +corda*mix(vec3(.270,.200,.120),vec3(.390,.310,.200),macchia)
      +sasso*mix(vec3(.120,.113,.105),vec3(.230,.218,.200),macchia)*(.45+fine*1.35)
      +osso*mix(vec3(.205,.160,.105),vec3(.400,.350,.265),macchia)*(.5+.5*smoothstep(0.,.35,solco))*(.8+.3*vena)
      +carne*mix(mix(vec3(.070,.026,.022),vec3(.165,.070,.056),macchia),vec3(.225,.140,.110),smoothstep(.5,.85,piega)*.45)*(.35+.65*smoothstep(0.,.3,piega))
      +verde*mix(vec3(.050,.062,.026),vec3(.110,.120,.055),macchia)
      +metallo*mix(vec3(.460,.450,.435),vec3(.090,.036,.016),ruggine*.8);
    // gli accenti già dipinti (sigilli, stoffe rosse, lamiere) restano del loro colore
    float tinge=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),accento=smoothstep(.45,.75,(tinge-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)))/max(tinge,.02));colore=mix(colore,lineare(diffuseColor.rgb)*1.3,accento*step(3.5,vMat+step(.5,uVecchi)*9.));
    ferro=metallo*(1.-ruggine);
    ruvido=legno*(.80-.22*smoothstep(.55,.8,macchia))+corda*.96+sasso*.90+osso*(.62+.2*grana)+carne*(.34+.3*grana)+verde*.82+metallo*mix(.30+.2*grana,.85,ruggine);
    ${mega ? SCANSIONE : foto ? FOTO_ARREDI : ''}
    ${vero ? `// modelli con la loro foto: colore e disegno restano i loro, qui si aggiungono solo rilievo, ruvidezza e metallo
    colore=min(lineare(diffuseColor.rgb)*2.1+.012,vec3(.62))*(.9+.2*grana);ao=1.;ferro=metallo*.55;ruvido=mix(ruvido,.62,metallo*.6);
    nR=normalize(abs(det)*nB-sign(det)*(dFdx(lume0)*r1+dFdy(lume0)*r2)*.022);` : ''}
    float spigolo=smoothstep(.25,1.1,length(fwidth(nB)))*(1.-corda);
    colore=mix(colore,colore*1.7+.015,spigolo*.45);ruvido=mix(ruvido,ruvido*.75,spigolo*metallo);
    colore*=mix(1.,.45,smoothstep(.30,.0,vMondo.y)*(.5+.5*macchia));                          // sporco vicino a terra
    float polveroso=smoothstep(.55,.95,nB.y)*smoothstep(.3,.7,macchia)*.32*(1.-corda);colore=mix(colore,vec3(.170,.150,.125),polveroso);ruvido=mix(ruvido,.95,polveroso);ferro*=1.-polveroso;
    colore*=.85+.3*grana;`}
    ao=min(ao,1.);
    vec3 f0=mix(vec3(.035),colore,ferro),opaco=colore*(1.-ferro);
    float ombra=${n(GRAFICA.ombra)}*mix(.6,1.,chiaro);
    vec3 luce=opaco*uFredda*ombra*(.45+.55*nR.y)*ao*3.;
    vec3 rif=reflect(-vista,nR);float nv=max(dot(nR,vista),0.);
    ${vero ? `luce+=opaco*mix(uFredda,vec3(1.,.86,.7),.7)*${n(GRAFICA.schiarita)}*3.2*nv*mix(.5,1.,chiaro); // la luce viene da dietro: senza questo il lato verso chi guarda sarebbe nero` : ''}
        Cotte cotte=cotteF(vMondo.xz${pavimento ? '' : '+nB.xz*.22'});
    // quanta luce del luogo passa davvero: la mappa delle ombre, ripulita dalla luce piatta
    float sole=smoothstep(.12,.8,chiaroreV(reflectedLight.directDiffuse)/max(chiaroreV(diffuseColor.rgb)*max(dot(nB,normalize(uFuochi[0].xyz)),.08),.002));${pavimento ? '\n    sole*=mix(1.,texture2D(uVive,areaF(vMondo.xz)).r,dritto); // chi sta in piedi toglie solo la luce del luogo: accanto a una lanterna la sua ombra si riempie' : ''}
    luce+=attornoF(rif,ruvido)*(f0+(max(vec3(1.-ruvido),f0)-f0)*pow(1.-nv,5.))*ao*${n(GRAFICA.specchi)}*(${pavimento ? '1.' : '1.+2.*ferro'})*mix(.15,1.,sole);
    for(int i=0;i<${FUOCHI};i++){vec4 f=uFuochi[i];if(f.w<=0.)continue;
      float calo=i==0?chiaveF(vMondo,f):caloF(vMondo,f.xyz,f.w);if(calo<.004)continue;
      vec3 dir=normalize(f.xyz-vMondo),tinta=coloreF(i,calo);
      float passa=i==0?sole:${pavimento ? 'cottaF(cotte,i)' : 'mix(1.,cottaF(cotte,i),.6)'}*(calo>.03?corpiF(vMondo+nB*.03,f.xyz):1.);
      float lam=max(dot(nR,dir),0.);
      // rimbalzo: anche dove la fiamma non arriva diretta resta un po' del suo colore
      luce+=opaco*tinta*calo*(lam*passa*mix(ao,1.,.5)+.05*ao);
      luce+=min(lucidoF(nR,vista,dir,ruvido,f0),vec3(14.))*tinta*calo*passa*.9;
      ${pavimento ? `// la fiamma si specchia nelle pozze
      if(i>0&&velo>.02){vec3 v=f.xyz-vMondo;float largo=mix(.05,.012,bagnato);vec3 q=v-rif*max(dot(v,rif),0.);q.y*=.4;float k=dot(q,q)+largo;luce+=tinta*f.w*velo*passa*(.03+.35*bagnato)*(.10+.9*pow(1.-nv,4.))*largo/(k*k);}` : ''}
    }
    luce*=mix(.35,1.,chiaro)*mix(1.,.8,smoothstep(.0,1.6,fuori))*mix(.35,1.,smoothstep(-.6,-.05,vMondo.y));
    outgoingLight=esciF(ariaF(luce,vMondo));
    outgoingLight*=1.+rumore(gl_FragCoord.xy)*.05*uGrana;
    }`;
  /* figure dipinte. Il volume si ricava dalla sagoma: vicino al bordo la superficie guarda di lato, quindi la metà verso il fuoco
     è calda e l'altra resta fredda; la pelle lascia passare un po' di luce */
  const LUCE_FIGURA = `
    {vec3 qui=vec3(vPiede.x,.55,vPiede.y);
    float s1=texture2D(map,vUv+vec2(.05*uLato,0.)).a,s2=texture2D(map,vUv-vec2(.05*uLato,0.)).a,s3=texture2D(map,vUv+vec2(.11*uLato,0.)).a,s4=texture2D(map,vUv-vec2(.11*uLato,0.)).a;
    float su=smoothstep(.2,1.,1.-texture2D(map,vUv+vec2(0.,.05)).a);
    vec3 pittura=lineare(texture2D(map,vUv,-.8).rgb)*diffuse; // -.8: un gradino più nitido, le figure sono piccole e il dettaglio è tutto lì
    // pieghe e volti: il chiaroscuro del disegno fa da rilievo, così la fiamma li accarezza
    float piega=chiaroreV(texture2D(map,vUv-vec2(.012*uLato,0.)).rgb)-chiaroreV(texture2D(map,vUv+vec2(.012*uLato,0.)).rgb);
    float gira=clamp((s2-s1)*.55+(s4-s3)*.45+piega*1.1,-1.,1.);
    float tinta0=chiaroreV(pittura);pittura=max(mix(vec3(tinta0),pittura*(.8+tinta0*1.3),1.15),0.);
    float pelle=smoothstep(.12,.32,(pittura.r-pittura.b)/max(pittura.r,.01))*smoothstep(.05,.16,tinta0);
    float alto=smoothstep(-.02,.45,vQuota);Cotte cotte=cotteF(vPiede);
    vec3 luce=pittura*(uFredda*.30*(.7+.3*su)+mix(uFredda,vec3(1.,.86,.7),.6)*${n(GRAFICA.schiarita)}*2.2*(1.-.4*abs(gira)));
    for(int i=0;i<${FUOCHI};i++){vec4 f=uFuochi[i];if(f.w<=0.)continue;
      float c=i==0?chiaveF(qui,f):morbidaF(caloF(qui,f.xyz,f.w));if(c<.004)continue;vec2 d=normalize(f.xz-vPiede+1e-4);
      c*=mix(.35,1.,cottaF(cotte,i));
      float lato=dot(d,uAssi.xy),fronte=dot(d,uAssi.zw),gx=gira*lato,resta=sqrt(max(0.,1.-gira*gira));
      float lam=smoothstep(-.25,1.05,gx*.85+(fronte*.42+.42)*resta);
      vec3 t=tintaF(i,c)*c*${n(GRAFICA.figure)};
      luce+=pittura*t*lam*1.9+pittura*vec3(1.,.32,.16)*t*pelle*.22*(1.-lam);
      // filo di luce sul bordo dalla parte della fonte: stacca la figura dal buio
      luce+=t*(.05+pittura*1.6)*pow(clamp(gx+su*.35,0.,1.),2.)*mix(1.5,.35,smoothstep(-.4,.7,fronte));}
    luce/=1.+.42*chiaroreV(luce);luce*=mix(.22,1.,alto); // vicino alla fiamma i dettagli non bruciano
    outgoingLight=esciF(ariaF(luce,qui));outgoingLight*=1.+rumore(gl_FragCoord.xy)*.05*uGrana;}`;
  /* corpi veri: miniature dei nemici senza figura dipinta e personaggi 3D animati (corpo). Volumi veri, stessa luce del suolo */
  const LUCE_VOLUME = (corpo) => `
    {vec3 nM=normalize(vNorma+1e-5),vistaM=normalize(OCCHIO-vPosto);if(dot(nM,vistaM)<0.)nM=-nM;float filo=pow(1.-max(dot(nM,vistaM),0.),3.);vec3 base=lineare(texture2D(map,vUv).rgb);
    ${corpo ? `// il chiaroscuro del disegno dà il rilievo di pelliccia, pieghe e barba
    float h0=chiaroreV(texture2D(map,vUv).rgb);vec3 pX=dFdx(vPosto),pY=dFdy(vPosto),r1=cross(pY,nM),r2=cross(nM,pX);float det=dot(pX,r1);
    nM=normalize(abs(det)*nM-sign(det)*(dFdx(h0)*r1+dFdy(h0)*r2)*.010);base=pow(mix(vec3(chiaroreV(base)),max(base,0.),1.2),vec3(1.25))*1.55+.002;` : 'base=mix(chiaroreV(base)*vec3(1.05,1.,.92),base,.6)*.85+.012;'}
    float alto=smoothstep(-.02,.5,vQuota);Cotte cotte=cotteF(vPiede);
    vec3 luce=base*(uFredda*.30*(.6+.4*nM.y)+mix(uFredda,vec3(1.,.86,.7),.6)*${n(GRAFICA.schiarita)}*3.8*max(dot(nM,vistaM),0.));
    for(int i=0;i<${FUOCHI};i++){vec4 f=uFuochi[i];if(f.w<=0.)continue;
      float c=i==0?chiaveF(vPosto,f):morbidaF(caloF(vPosto,f.xyz,f.w));if(c<.004)continue;c*=mix(.35,1.,cottaF(cotte,i));
      vec3 dir=normalize(f.xyz-vPosto),t=tintaF(i,c)*c*${n(GRAFICA.figure)};float nl=dot(nM,dir);
      luce+=base*t*smoothstep(-.1,1.,nl)*1.25+min(lucidoF(nM,vistaM,dir,.7,vec3(.035)),vec3(1.))*t*.6;
      luce+=t*(.02+base*1.3)*filo*smoothstep(-.2,.7,nl)*2.2;}
    luce/=1.+.8*chiaroreV(luce);luce*=mix(.25,1.,alto);
    outgoingLight=esciF(ariaF(luce,vPosto));outgoingLight*=1.+rumore(gl_FragCoord.xy)*.05*uGrana;}`;
  const LUCE_MODELLO = LUCE_VOLUME(false), LUCE_CORPO = LUCE_VOLUME(true);
  /* materiali fisici di three (armi con rilievo, ruvidezza e metallo): si usano i loro valori, ma le luci sono quelle della scena.
     Il colore che emettono può superare 1 e allora brilla */
  const LUCE_FISICA = `
    {vec3 nM=normalize((vec4(normal,0.)*viewMatrix).xyz),vistaM=normalize(OCCHIO-vPosto),base=diffuseColor.rgb;float ruv=clamp(roughnessFactor,.12,1.),met=metalnessFactor;
    vec3 f0=mix(vec3(.04),base,met),opaco=base*(1.-met);
    vec3 luce=opaco*uFredda*.30+reflectedLight.indirectSpecular+totalEmissiveRadiance;
    #ifndef USE_ENVMAP
    luce+=attornoF(reflect(-vistaM,nM),ruv)*f0*2.;
    #endif
    for(int i=0;i<${FUOCHI};i++){vec4 f=uFuochi[i];if(f.w<=0.)continue;
      float c=i==0?chiaveF(vPosto,f):morbidaF(caloF(vPosto,f.xyz,f.w));if(c<.004)continue;
      vec3 dir=normalize(f.xyz-vPosto),t=tintaF(i,c)*c;
      luce+=opaco*t*max(dot(nM,dir),0.)*1.4+min(lucidoF(nM,vistaM,dir,ruv,f0),vec3(16.))*t*1.4;}
    outgoingLight=esciF(ariaF(luce,vPosto));}`;
  /* acqua e sangue: onde vere nelle normali, cielo e luna riflessi, e le lanterne che si allungano in scie tremanti */
  const LUCE_ACQUA = `
    {vec3 p=vec3(vP.x,uQuotaA,vP.y),vistaA=normalize(OCCHIO-p);vec2 q=vec2(dot(vP,uAssi.xy),dot(vP,uAssi.zw))+40.;float ta=uTempo*uLento;
    #define ONDA(k) (nF((k)*vec2(1.1,2.6)+vec2(ta*.22,ta*.30))*.6+nF((k)*vec2(2.7,6.1)+vec2(-ta*.35,ta*.25))*.3+nF((k)*vec2(7.,13.)+vec2(ta*.5,-ta*.4))*.1)
    float e=.05,h0=ONDA(q);vec2 pend=vec2(ONDA(q+vec2(e,0.))-h0,ONDA(q+vec2(0.,e))-h0)/e*.17;
    vec3 N=normalize(vec3(-(uAssi.x*pend.x+uAssi.z*pend.y),1.,-(uAssi.y*pend.x+uAssi.w*pend.y))),R=reflect(-vistaA,N);R.y=abs(R.y);
    float fr=.03+.97*pow(1.-max(dot(N,vistaA),0.),5.);
    vec3 luce=lineare(uFondo)*2.*(.5+vRiva)+attornoF(R,.12)*(fr*2.6+.05);
    // la luna si rompe in scaglie
    vec3 H=normalize(normalize(uFuochi[0].xyz)+vistaA);luce+=uChiave*uFuochi[0].w*pow(max(dot(N,H),0.),420.)*1.3*(.35+.65*nF(q*vec2(.5,1.1)+ta*.1));
    for(int i=1;i<${FUOCHI};i++){vec4 f=uFuochi[i];if(f.w<=0.)continue;vec3 v=f.xyz-p,t=coloreF(i,.4)*f.w;
      float s=dot(v,R);vec3 k=v-R*s;luce+=t*step(0.,s)*(fr+.05)*.22/(dot(k,k)+.03)+t*lineare(uChiaro)*.03/(dot(v,v)+.5)*smoothstep(15.,1.,dot(v,v));}
    // schiuma dove tocca la pietra
    float mosso=vRiva+.12*(nF(q*7.+ta*.3)-.5),schiuma=smoothstep(.02,.08,mosso)*(1.-smoothstep(.09,.2,mosso))*nF(q*19.+ta*.2);
    luce+=lineare(uChiaro)*schiuma*(uFredda*.35+uChiave*uFuochi[0].w*.5);
    c=esciF(ariaF(luce,p));}`;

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
    const punto = (v) => { const t = new THREE.DataTexture(new Uint8Array(v), 1, 1); t.needsUpdate = true; return t; };
    const vuota = punto([0, 0, 0, 255]), piena = punto([255, 255, 255, 255]);
    const uniformi = {
      uFuochi: { value: Array.from({ length: FUOCHI }, () => new THREE.Vector4()) },
      uCorpi: { value: Array.from({ length: CORPI }, () => new THREE.Vector4()) },
      uQuote: { value: vuota }, uOmbre: { value: piena }, uOmbre2: { value: piena }, uChiuso: { value: piena }, uVive: { value: piena }, uArea: { value: new THREE.Vector4(0, 0, 1, 1) },
      uCorpiSi: { value: 1 }, uTempoF: { value: 0 }, uFine: { value: 2 },
      uChiave: { value: new THREE.Vector3() }, uLampo: { value: new THREE.Vector3(1, 0.6, 0.3) }, uHdr: { value: 1 }, uBagna: { value: 1 }, uCalda: { value: new THREE.Vector3() }, uFredda: { value: new THREE.Vector3() }, uAria: { value: 1 }, uPortata: { value: 7 }, uVecchi: { value: 0 }, uGrana: { value: 0 },
      uMatC: { value: null }, uMatR: { value: null }, uMatS: { value: new THREE.Vector4(4, 4, 0, 0) }
    };
    const V = { uniformi, foto: null, gradino: GRADINI[0], dove: LUOGHI[0], assi: { dx: 1, dz: 0, vx: 0, vz: 1 }, misura: [10, 10], chiuso: 0 };
    V.luogo = (strato) => {
      const l = V.dove = LUOGHI[strato] || LUOGHI[0];
      uniformi.uChiave.value.fromArray(l.chiave); uniformi.uBagna.value = l.bagnato; buttaAmbiente();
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
    let lampade = [], quote = null, cotte = null, cotte2 = null, chiusi = null, lampo = null, ambiente = null;
    const buttaAmbiente = () => { if (ambiente) ambiente.dispose(); ambiente = null; };

    /* ---------- aloni dei lumi ---------- */
    const quadro = new THREE.PlaneGeometry(1, 1);
    const cartello = (seme, w, h) => {
      const m = new THREE.Mesh(quadro, new THREE.ShaderMaterial({
        uniforms: { uF: { value: 1 }, uCalda: uniformi.uCalda }, transparent: true, depthWrite: false, blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
        vertexShader: 'varying vec2 vP;void main(){vP=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'varying vec2 vP;uniform float uF;uniform vec3 uCalda;void main(){float d=length(vP*2.-1.),a=(pow(max(0.,1.-d),3.)*.34+.9*exp(-d*d*70.))*uF;gl_FragColor=vec4(sqrt(uCalda)*a,0.);}'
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
        float l=0.;for(int i=0;i<${FUOCHI};i++){float d=distance(p,uFuochi[i].xyz);l+=i==0?uFuochi[0].w*.10:uFuochi[i].w*exp(-d*d*.9);}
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
    // il campo visto da sopra: la riga 0 della tela è z minima e i lati sono scambiati, come vuole areaF
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 40);
    cam.position.set(0, 20, 0);
    cam.up.set(0, 0, 1);
    cam.lookAt(0, 0, 0);
    const inquadra = (w, h) => { cam.left = w / 2; cam.right = -w / 2; cam.top = h / 2; cam.bottom = -h / 2; cam.updateProjectionMatrix(); };
    /* ombre di chi si muove: sagome nere sullo strato OMBRE, viste da sopra e sfumate; il suolo ci legge quanta luce del luogo arriva */
    const vista = cam.clone(), tinta = new THREE.Color();
    vista.layers.set(OMBRE);
    let vive = null, vive2 = null;
    V.ombreVive = () => {
      if (!quote) return;
      if (!vive) { const o = { type: THREE.UnsignedByteType, depthBuffer: false }; vive = new THREE.WebGLRenderTarget(768, 768, o); vive2 = new THREE.WebGLRenderTarget(384, 384, o); }
      Object.assign(vista, { left: cam.left, right: cam.right, top: cam.top, bottom: cam.bottom });
      vista.updateProjectionMatrix();
      const prima = renderer.getRenderTarget(), quanto = renderer.getClearAlpha();
      renderer.getClearColor(tinta);
      renderer.setClearColor(0xffffff, 1);
      renderer.setRenderTarget(vive);
      renderer.clear();
      renderer.render(scena, vista);
      renderer.setClearColor(tinta, quanto);
      mSfoca.uniforms.tA.value = vive.texture; mSfoca.uniforms.uD.value.set(1 / 384, 0); stendi(mSfoca, vive2);
      mSfoca.uniforms.tA.value = vive2.texture; mSfoca.uniforms.uD.value.set(0, 1 / 384); stendi(mSfoca, vive);
      renderer.setRenderTarget(prima);
      uniformi.uVive.value = vive.texture;
    };
    /* prima di vestire gli arredi: dice di che materia è ogni pezzo */
    V.materie = (geo, atlante, nuovi) => {
      const pezzi = nuovi ? null : geo.userData.pezzi;
      uniformi.uVecchi.value = pezzi ? 1 : 0;
      if (geo.attributes.materia) return; // arredi ricchi: ogni faccia sa già di che cosa è fatta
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
    /* arredi: una mesh o più d'una, o null; altri: muri e cose dei luoghi a stanze, che fanno ombra come gli arredi */
    V.mappa = (arredi, cols, rows, altri = []) => {
      const tutti = [].concat(arredi || []);
      V.misura = [cols, rows];
      const w = cols + MARGINE * 2, h = rows + MARGINE * 2;
      uniformi.uArea.value.set(-w / 2, -h / 2, 1 / w, 1 / h);
      for (const p of [polvere, scintille]) p.material.uniforms.uCampo.value.set(cols + 1.5, rows + 1.5);
      aloni.splice(0).forEach((m) => { gruppo.remove(m); m.material.dispose(); });
      lampade = [];
      if (!tutti.length) { uniformi.uQuote.value = vuota; uniformi.uOmbre.value = uniformi.uOmbre2.value = uniformi.uChiuso.value = piena; return; }
      if (!quote) quote = new THREE.WebGLRenderTarget(768, 768, { depthBuffer: true });
      inquadra(w, h);
      const s = new THREE.Scene();
      for (const m of [...tutti, ...altri]) {
        const copia = new THREE.Mesh(m.geometry, matQuote);
        copia.scale.copy(m.scale);
        copia.frustumCulled = false;
        s.add(copia);
      }
      const daPrima = renderer.getRenderTarget(), ombre = renderer.shadowMap.needsUpdate;
      renderer.setRenderTarget(quote);
      renderer.clear();
      renderer.render(s, cam);
      renderer.setRenderTarget(daPrima);
      renderer.shadowMap.needsUpdate = ombre;
      uniformi.uQuote.value = quote.texture;
      const conLumi = tutti.find((m) => m.geometry.attributes.lume && m.geometry.attributes.lume.array.some((x) => x)), a = conLumi && conLumi.geometry.attributes;
      if (altri.length) lampade = altri.flatMap((m) => trovaLampade(m.geometry.attributes.position.array, m.geometry.attributes.lume.array, m.scale.y, LAMPADE)).slice(0, LAMPADE);
      else if (a) lampade = trovaLampade(a.position.array, a.lume.array, conLumi.scale.y, LAMPADE, [cols / 2 + 1.5, rows / 2 + 1.5]);
      cuoci();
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
      f[0].set((a.dx * sole.destra - a.vx * sole.fondo) * k, sole.alto * k, (a.dz * sole.destra - a.vz * sole.fondo) * k, GRAFICA.chiave * (1 - 0.72 * V.chiuso) * V.dove.forza * (fermo ? 1 : 0.6 + 0.4 * tremolio(t * 0.7, 1)));
      uniformi.uPortata.value = lungo * 1.45;
      for (let i = 1; i <= LAMPADE; i++) {
        const l = lampade[i - 1], vivo = fermo ? 1 : tremolio(t * 0.8, i + 2);
        if (l) { f[i].set(l.x, Math.max(l.y, BASSO), l.z, GRAFICA.lampioni * (1 + 0.5 * V.chiuso) * V.dove.lumi * vivo); aloni[i - 1].material.uniforms.uF.value = 0.9 * vivo; } else f[i].set(0, -9, 0, 0);
      }
      const L = f[FUOCHI - 1], eta = lampo ? (ora - lampo.da) / lampo.ms : 1;
      if (lampo && eta < 1 && !fermo) L.set(lampo.x, lampo.y, lampo.z, eta < 0 ? 0 : lampo.forza * Math.min(1, eta * 12) * (1 - eta) * (1 - eta)); else { L.set(0, -9, 0, 0); if (eta >= 1) lampo = null; }
      const c = uniformi.uCorpi.value;
      for (let i = 0; i < CORPI; i++) { const q = figure[i]; if (q) c[i].set(q.x, q.z, q.alto, 0.2); else c[i].set(0, 0, 1, 0); }
      for (const m of aloni) m.quaternion.copy(camera.quaternion);
    };

    /* un colpo o una magia illumina la scena per un attimo: colore in lineare, forza 1 = una lanterna. Dice fino a quando va disegnata */
    V.lampo = (x, y, z, colore, forza, ms, da) => { if (fermo) return; lampo = { x, y, z, forza, ms, da }; uniformi.uLampo.value.fromArray(colore); };
    V.lampeggia = (ora) => Boolean(lampo && ora < lampo.da + lampo.ms);

    /* ---------- passaggio finale ---------- */
    const piatta = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), foglio = new THREE.Scene();
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    tela.frustumCulled = false;
    foglio.add(tela);
    const passata = (uniforms, codice) => new THREE.ShaderMaterial({
      uniforms, depthTest: false, depthWrite: false, blending: THREE.NoBlending,
      vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 vU;' + codice
    });
    // brilla solo ciò che supera il bianco: fiamme, vetri accesi, riflessi vivi. Osso, anelli e scritte stanno sotto e non fanno alone
    const mFuoco = passata({ tA: { value: null }, uP: { value: new THREE.Vector2() } }, `uniform sampler2D tA;uniform vec2 uP;
      vec3 l(vec2 o){vec3 c=min(texture2D(tA,vU+o*uP).rgb,vec3(4.));c=pow(max(c,0.),vec3(2.2));float m=max(c.r,max(c.g,c.b));return c*smoothstep(.75,1.8,m)/(1.+m*.12);}
      void main(){gl_FragColor=vec4((l(vec2(-1.,-1.))+l(vec2(1.,-1.))+l(vec2(-1.,1.))+l(vec2(1.,1.)))*.25,1.);}`);
    const mCopia = passata({ tA: { value: null } }, 'uniform sampler2D tA;void main(){gl_FragColor=texture2D(tA,vU);}');
    const mSfoca = passata({ tA: { value: null }, uD: { value: new THREE.Vector2() } }, `uniform sampler2D tA;uniform vec2 uD;void main(){vec4 s=texture2D(tA,vU)*.227;
      s+=(texture2D(tA,vU+uD*1.385)+texture2D(tA,vU-uD*1.385))*.316;s+=(texture2D(tA,vU+uD*3.231)+texture2D(tA,vU-uD*3.231))*.0703;gl_FragColor=s;}`);
    const mFine = passata({ tA: { value: null }, tB: { value: null }, tB2: { value: null }, tB3: { value: null }, tS: { value: null }, uBanda: { value: new THREE.Vector2(0, 1) }, uSf: { value: 1 }, uPasso: { value: new THREE.Vector2() }, uTempoF: uniformi.uTempoF }, `
      uniform sampler2D tA;uniform sampler2D tB;uniform sampler2D tB2;uniform sampler2D tB3;uniform sampler2D tS;${CURVA}uniform vec2 uBanda;uniform float uSf;uniform vec2 uPasso;uniform float uTempoF;
      void main(){vec4 c=texture2D(tA,vU);
        // nitidezza che guarda il contrasto attorno: forte sui dettagli tenui, quasi nulla dove il bordo è già netto, così non fa aloni
        vec3 n1=texture2D(tA,vU+vec2(0.,uPasso.y)).rgb,n2=texture2D(tA,vU-vec2(0.,uPasso.y)).rgb,n3=texture2D(tA,vU+vec2(uPasso.x,0.)).rgb,n4=texture2D(tA,vU-vec2(uPasso.x,0.)).rgb;
        vec3 mn=min(c.rgb,min(min(n1,n2),min(n3,n4))),mx=max(c.rgb,max(max(n1,n2),max(n3,n4)));
        vec3 k0=sqrt(clamp(min(mn,1.-min(mx,1.))/max(mx,.001),0.,1.))*-${(GRAFICA.nitidezza * 0.2).toFixed(3)};float k1=min(k0.r,min(k0.g,k0.b));
        c.rgb=max((c.rgb+(n1+n2+n3+n4)*k1)/(1.+4.*k1),0.);
        float s=max(smoothstep(0.,.13,uBanda.x-vU.y),smoothstep(0.,.13,vU.y-uBanda.y))*uSf;
        if(s>0.)c=mix(c,texture2D(tS,vU),s);
        // da qui in lineare: bagliore stretto, medio e largo, poi la curva da pellicola
        vec3 x=pow(max(c.rgb,0.),vec3(2.2))+(texture2D(tB,vU).rgb*.30+texture2D(tB2,vU).rgb*.13+texture2D(tB3,vU).rgb*.05)*${n(GRAFICA.alone)};
        vec2 q=(vU-.5)*vec2(1.,.9);x*=1.-smoothstep(.28,.78,length(q))*${n(GRAFICA.vignetta)};
        float l=dot(x,vec3(.3,.59,.11));x=max(mix(vec3(l),x,${n(GRAFICA.saturazione)}),0.);
        // ombre appena verso il blu, luci appena verso l'ambra
        x*=mix(vec3(.90,1.0,1.12),vec3(1.03,1.,.95),smoothstep(.0,.22,l));
        c.rgb=pow(curvaF(x),vec3(1./2.2));
        c.rgb*=1.+(fract(52.9829189*fract(dot(gl_FragCoord.xy+floor(uTempoF*8.)*vec2(5.6,3.4),vec2(.06711056,.00583715))))-.5)*${(GRAFICA.grana * 2).toFixed(3)};
        gl_FragColor=vec4(c.rgb,c.a);}`);
    /* ---------- cotte una volta per mappa ---------- */
    const quotaG = 'uniform sampler2D tQ;uniform vec4 uA;float q(vec2 p){return texture2D(tQ,(p-uA.xy)*uA.zw).r*' + n(ALTO) + ';}';
    // ombre degli arredi davanti a ogni lampada: 7 punti della fiamma per 22 passi, così il bordo si allarga con la distanza
    const mOmbre = passata({ tQ: { value: null }, uA: uniformi.uArea, uL: { value: Array.from({ length: 4 }, () => new THREE.Vector4()) } }, `${quotaG}uniform vec4 uL[4];
      float una(vec2 p,vec4 l){if(l.w<=0.)return 1.;float s=0.,caso=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        for(int k=0;k<7;k++){float a=float(k)*.8976;vec3 m=l.xyz+(k==6?vec3(0.):vec3(cos(a)*.2,0.,sin(a)*.2));m.y+=.12;float ch=0.,lungo=distance(p,m.xz);
          for(int i=0;i<22;i++){float t=(float(i)+caso)/22.;vec2 v=mix(p,m.xz,t);if(distance(v,l.xz)<.5||t*lungo<.04)continue;ch=max(ch,smoothstep(.0,.10,q(v)-mix(.02,m.y,t))*smoothstep(0.,.6,distance(v,l.xz)-.45));}
          s+=1.-ch*mix(1.,.3,smoothstep(.9,2.8,lungo));} // lontano il rimbalzo riempie: niente lame di luce tra due casse
        return s/7.;}
      void main(){vec2 p=vU/uA.zw+uA.xy;gl_FragColor=vec4(una(p,uL[0]),una(p,uL[1]),una(p,uL[2]),una(p,uL[3]));}`);
    // buio di contatto: quanta parte del cielo è coperta dagli arredi vicini
    const mChiuso = passata({ tQ: { value: null }, uA: uniformi.uArea }, `${quotaG}
      void main(){vec2 p=vU/uA.zw+uA.xy;float s=0.;for(int k=0;k<12;k++){float a=float(k)*.5236+.2,su=0.;vec2 d=vec2(cos(a),sin(a));for(int i=1;i<7;i++){float r=float(i*i)*.028;su=max(su,(q(p+d*r)-.02)/r);}s+=su/sqrt(1.+su*su);}
        float x=1.-s/12.;gl_FragColor=vec4(x*x,0.,0.,1.);}`);
    function cuoci() {
      const o = { type: THREE.UnsignedByteType, depthBuffer: false };
      if (!cotte) { cotte = new THREE.WebGLRenderTarget(640, 640, o); chiusi = new THREE.WebGLRenderTarget(512, 512, o); }
      mOmbre.uniforms.tQ.value = mChiuso.uniforms.tQ.value = quote.texture;
      const quattro = (da) => { for (let i = 0; i < 4; i++) { const l = lampade[da + i]; mOmbre.uniforms.uL.value[i].set(l ? l.x : 0, l ? Math.max(l.y, BASSO) : 0, l ? l.z : 0, l ? 1 : 0); } };
      const prima = renderer.getRenderTarget();
      quattro(0); stendi(mOmbre, cotte);
      if (LAMPADE > 4) { if (!cotte2) cotte2 = new THREE.WebGLRenderTarget(640, 640, o); quattro(4); stendi(mOmbre, cotte2); uniformi.uOmbre2.value = cotte2.texture; }
      stendi(mChiuso, chiusi);
      renderer.setRenderTarget(prima);
      uniformi.uOmbre.value = cotte.texture; uniformi.uChiuso.value = chiusi.texture;
    }

    /* ---------- per i materiali fisici (armi): un ambiente da riflettere e le luci della scena ---------- */
    V.ambiente = () => {
      if (ambiente) return ambiente.texture;
      const s = new THREE.Scene(), g = new THREE.SphereGeometry(5, 32, 16), a = V.assi;
      const m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uK: uniformi.uChiave, uC: uniformi.uCalda, uF: uniformi.uFredda, uV: { value: new THREE.Vector3(a.dx * sole.destra - a.vx * sole.fondo, sole.alto, a.dz * sole.destra - a.vz * sole.fondo).normalize() }, uD: { value: new THREE.Vector3(-a.dx + a.vx * 0.5, 0.15, -a.dz + a.vz * 0.5).normalize() } },
        vertexShader: 'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'varying vec3 vD;uniform vec3 uK;uniform vec3 uC;uniform vec3 uF;uniform vec3 uV;uniform vec3 uD;void main(){vec3 d=normalize(vD);gl_FragColor=vec4(uF*mix(.02,.10,smoothstep(-.4,.5,d.y))*(1.-.6*smoothstep(.5,1.,d.y))+uK*2.4*pow(max(dot(d,uV),0.),14.)+uC*2.8*pow(max(dot(d,uD),0.),9.),1.);}' });
      s.add(new THREE.Mesh(g, m));
      const p = new THREE.PMREMGenerator(renderer), prima = renderer.getRenderTarget();
      ambiente = p.fromScene(s, 0.02);
      renderer.setRenderTarget(prima);
      p.dispose(); g.dispose(); m.dispose();
      return ambiente.texture;
    };
    /* MeshStandardMaterial con le lampade, l'aria e i colori della scena. assi: valore di uAssi */
    V.vesteFisica = (mat) => {
      const suo = mat.onBeforeCompile, chiave = mat.customProgramCacheKey(); // quello che il materiale faceva già resta
      mat.envMap = V.ambiente();
      mat.onBeforeCompile = (sh, r) => {
        suo.call(mat, sh, r);
        const a = V.assi;
        Object.assign(sh.uniforms, uniformi, { uAssi: { value: [a.dx, a.dz, a.vx, a.vz] } });
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPosto;').replace('#include <project_vertex>', '#include <project_vertex>\nvPosto=(modelMatrix*vec4(transformed,1.)).xyz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPosto;uniform vec4 uAssi;' + GLSL + FISICA).replace('#include <output_fragment>', LUCE_FISICA + '\n#include <output_fragment>');
      };
      mat.customProgramCacheKey = () => 'fisica4' + chiave;
      return mat;
    };
    let tele = null;
    const buttaTele = () => { if (tele) Object.values(tele).forEach((t) => t.dispose && t.dispose()); tele = null; };
    const misura = new THREE.Vector2(), vP = new THREE.Vector3();
    function preparaTele(w, h) {
      if (tele && tele.w === w && tele.h === h) return;
      buttaTele();
      const o = { type: THREE.HalfFloatType, depthBuffer: false }, T = (k) => new THREE.WebGLRenderTarget(Math.max(1, Math.round(w / k)), Math.max(1, Math.round(h / k)), o);
      tele = { w, h, intera: new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 }), a: T(4), b: T(4), a2: T(10), b2: T(10), a3: T(26), b3: T(26), s: T(2), s2: T(2) };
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
      V.ombreVive();
      const h = renderer.domElement.height;
      const px = (h * camera.projectionMatrix.elements[5]) / (2 * Math.max(1, camera.position.length()));
      polvere.material.uniforms.uPx.value = scintille.material.uniforms.uPx.value = px;
      if (!V.gradino.finale) { renderer.setRenderTarget(null); renderer.render(scena, camera); return; }
      renderer.getDrawingBufferSize(misura);
      preparaTele(misura.x, misura.y);
      renderer.setRenderTarget(tele.intera);
      renderer.clear();
      renderer.render(scena, camera);
      mFuoco.uniforms.tA.value = tele.intera.texture; mFuoco.uniforms.uP.value.set(1 / misura.x, 1 / misura.y);
      stendi(mFuoco, tele.a);
      let sopra = null; // tre bagliori sempre più larghi, ognuno partendo dal precedente: poche letture anche per il più grande
      for (const [a, b] of [[tele.a, tele.b], [tele.a2, tele.b2], [tele.a3, tele.b3]]) {
        if (sopra) { mCopia.uniforms.tA.value = sopra.texture; stendi(mCopia, a); }
        for (const largo of [1, 1.7]) {
          mSfoca.uniforms.tA.value = a.texture; mSfoca.uniforms.uD.value.set(largo / a.width, 0); stendi(mSfoca, b);
          mSfoca.uniforms.tA.value = b.texture; mSfoca.uniforms.uD.value.set(0, largo / a.height); stendi(mSfoca, a);
        }
        sopra = a;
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
      u.tA.value = tele.intera.texture; u.tB.value = tele.a.texture; u.tB2.value = tele.a2.texture; u.tB3.value = tele.a3.texture; u.tS.value = tele.s.texture;
      u.uSf.value = V.gradino.sfoca ? 1 : 0;
      u.uPasso.value.set(1 / misura.x, 1 / misura.y);
      u.uBanda.value.set(...banda(camera, cols, rows));
      stendi(mFine, null);
    };
    V.livello = (n) => {
      V.gradino = GRADINI[Math.max(0, Math.min(GRADINI.length - 1, n))];
      uniformi.uFine.value = V.gradino.fine;
      uniformi.uCorpiSi.value = V.gradino.corpi ? 1 : 0;
      uniformi.uHdr.value = V.gradino.finale ? 1 : 0;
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
      buttaAmbiente();
      [quote, cotte, cotte2, chiusi, vive, vive2].forEach((t) => t && t.dispose());
      [mOmbre, mChiuso, mCopia, piena, mFuoco, mSfoca, mFine, matQuote, tela.geometry, vuota].forEach((x) => x.dispose());
    };
    return V;
  }

  const API = { STRATI, GRAFICA, LAMPADE, OMBRE, LUOGHI, daNome, riconosci, materie, FISICA, FUOCHI, CORPI, GRADINI, attiva, tremolio, trovaLampade, GLSL, FOTO_GLSL, LUCE_SCENA, LUCE_FIGURA, LUCE_MODELLO, LUCE_CORPO, LUCE_FISICA, LUCE_ACQUA, crea };
  if (typeof module !== 'undefined') module.exports = API;
  else root.SQ_LUCE4 = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
