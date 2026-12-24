/* Il Baratro — «luce viva» dello scontro v4 (prova, solo con ?luce=viva e solo per gli strati in STRATI).
   Il fuoco è ambra e trema: la fiaccola sta accanto a chi è di turno e muove ombre vere di arredi e figure, i lampioni fanno
   pozze più piccole, la pietra attorno resta fredda. Alla fine l'immagine passa da alone (solo sul fuoco), sfocatura fuori dal
   campo e vignettatura. Senza il parametro niente di tutto questo viene creato.
   Il gioco non usa la codifica sRGB in uscita: i colori qui sono quelli che si vedono sullo schermo. */
(function (root) {
  'use strict';
  const STRATI = [0];
  const FUOCHI = 6;          // la fiaccola di turno e fino a 5 lampioni
  const CORPI = 12;          // figure che fanno ombra
  const ALTO = 4;            // quota massima scritta nella mappa delle altezze, in caselle
  const MARGINE = 4;         // caselle attorno al campo coperte dalla mappa delle altezze
  /* un gradino per ogni livello di resa di js/board3d.js: si spegne prima la sfocatura, poi l'alone, poi le ombre del fuoco */
  const GRADINI = [
    { passi: 18, corpi: true, finale: true, sfoca: true, polvere: 1, riposo: 33 },
    { passi: 10, corpi: true, finale: true, sfoca: false, polvere: 0.6, riposo: 40 },
    { passi: 0, corpi: true, finale: false, sfoca: false, polvere: 0.35, riposo: 66 },
    { passi: 0, corpi: false, finale: false, sfoca: false, polvere: 0, riposo: 0 }
  ];
  const attiva = (search, strato) => new URLSearchParams(search || '').get('luce') === 'viva' && STRATI.includes(strato | 0);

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
    uniform vec4 uFuochi[${FUOCHI}];uniform vec4 uCorpi[${CORPI}];uniform sampler2D uQuote;uniform vec4 uArea;uniform float uPassi;uniform float uCorpiSi;uniform float uTempoF;
    ${RUMORE}
    const vec3 AMBRA=vec3(1.,.63,.31);const vec3 BRACE=vec3(.92,.47,.22);
    vec3 tintaF(float f){return mix(BRACE,AMBRA,smoothstep(.02,.55,f));}
    float quotaF(vec2 p){return texture2D(uQuote,(p-uArea.xy)*uArea.zw).r*${ALTO}.;}
    // quanta luce del fuoco l arriva in p: 1 = tutta
    float passaF(vec3 p,vec3 l,float passi){
      float chiuso=0.,lungo=distance(p.xz,l.xz),caso=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      for(int i=0;i<18;i++){if(float(i)>=passi)break;
        float t=(float(i)+caso)/passi;vec3 q=mix(p,l,t);
        if(distance(q.xz,l.xz)<.3||t*lungo<.05)continue;
        chiuso=max(chiuso,smoothstep(.0,.1+.12*t*lungo,quotaF(q.xz)-q.y));}
      if(uCorpiSi>.5)for(int i=0;i<${CORPI};i++){vec4 c=uCorpi[i];if(c.w<=0.)continue;
        vec2 d=l.xz-p.xz;float t=clamp(dot(c.xy-p.xz,d)/max(dot(d,d),1e-4),0.,1.);
        float lato=distance(p.xz+d*t,c.xy),y=mix(p.y,l.y,t),via=t*lungo;
        float r=c.w*mix(1.,.55,smoothstep(.62,.95,y/c.z)); // spalle larghe, testa stretta
        chiuso=max(chiuso,(1.-smoothstep(r*.55,r+.05+.1*via,lato))*(1.-smoothstep(c.z-.05-.15*via,c.z+.05,y))*smoothstep(.02,.16,via));}
      return 1.-chiuso;}
    float caloF(vec3 p,vec3 l,float forza){float d=distance(p,l);return forza/(1.+d*d*.62)*smoothstep(7.5,2.5,d);}`;
  /* pavimento e arredi. Usa: vMondo, vNorma, tono, pelleF (rilievo), chiaro; aggiunge a outgoingLight */
  const LUCE_SCENA = (pavimento) => `
    {vec3 nB=normalize(vNorma+1e-5),pX=dFdx(vMondo),pY=dFdy(vMondo);
    vec3 r1=cross(pY,nB),r2=cross(nB,pX);float det=dot(pX,r1);
    vec3 grad=sign(det)*(dFdx(pelleF)*r1+dFdy(pelleF)*r2);
    vec3 nR=normalize(abs(det)*nB-grad*${pavimento ? '.085' : '.05'});
    vec3 vista=normalize(cameraPosition-vMondo),somma=vec3(0.),lucido=vec3(0.);
    ${pavimento ? `float bagnato=smoothstep(.44,.6,nF(vMondo.xz*.55+3.7)*.72+nF(vMondo.xz*1.9)*.28)*smoothstep(.75,.35,pelleF)*step(.5,nB.y)*smoothstep(1.6,.4,fuori);
    vec3 nW=normalize(mix(nR,nB,.72)+vec3(nF(vMondo.xz*9.)-.5,0.,nF(vMondo.zx*9.+4.)-.5)*.07);` : ''}
    for(int i=0;i<${FUOCHI};i++){vec4 f=uFuochi[i];if(f.w<=0.)continue;
      vec3 l=f.xyz-vMondo;float calo=caloF(vMondo,f.xyz,f.w);if(calo<.008)continue;
      vec3 dir=normalize(l);float lam=clamp(dot(nR,dir)*1.25+.06,0.,1.3);
      float passa=passaF(vMondo+nB*.05,f.xyz,i==0?uPassi:uPassi*.5);
      float e=calo*lam*passa;somma+=tintaF(e)*e;
      ${pavimento ? `vec3 rif=reflect(-vista,nW);float s=max(dot(rif,dir),0.);
      lucido+=tintaF(calo)*calo*passa*bagnato*(pow(s,60.)*2.2+pow(s,10.)*.4);` : ''}
    }
    vec3 freddo=vec3(.80,.92,1.10);
    outgoingLight*=freddo*${pavimento ? '.60*mix(1.,.72,bagnato)' : '.62'};
    float materia=${pavimento ? 'mix(.16+tono*1.02,.1+tono*.72,bagnato)' : '.08+tono*.95'};
    outgoingLight+=(somma*materia*1.55+lucido)*mix(.55,1.,chiaro)*(1.-smoothstep(1.8,4.4,fuori));}`;
  /* figure dipinte: tinta calda dal fuoco e un filo ambra dal lato della fiamma */
  const LUCE_FIGURA = `
    {vec3 qui=vec3(vPiede.x,.55,vPiede.y);float caldo=0.,lato=0.;
    for(int i=0;i<${FUOCHI};i++){vec4 f=uFuochi[i];if(f.w<=0.)continue;
      float c=caloF(qui,f.xyz,f.w)*(i==0?1.:.8);caldo+=c;lato+=c*clamp(dot(f.xz-vPiede,uAssi.xy)*1.6,-1.,1.);}
    float lF=chiaroreV(outgoingLight);lato/=max(caldo,.01);
    vec3 base=pow(outgoingLight,vec3(1.12))*vec3(.84,.92,1.04)*.62;
    float alto=smoothstep(-.05,.5,vQuota);
    float bordo=diffuseColor.a*(1.-texture2D(map,vUv+vec2(uLato*lato*.02,.006)).a);
    outgoingLight=base+pow(outgoingLight,vec3(1.12))*vec3(1.12,.76,.46)*min(caldo,1.2)*(.35+.65*alto)+AMBRA*bordo*min(caldo,1.)*abs(lato)*.75*alto;}`;

  /* tutto quello che serve a un tabellone. scena: la THREE.Scene; assi: {dx,dz,vx,vz} di js/scena4.js */
  function crea(THREE, renderer, scena, { fermo = false } = {}) {
    const vuota = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
    vuota.needsUpdate = true;
    const uniformi = {
      uFuochi: { value: Array.from({ length: FUOCHI }, () => new THREE.Vector4()) },
      uCorpi: { value: Array.from({ length: CORPI }, () => new THREE.Vector4()) },
      uQuote: { value: vuota }, uArea: { value: new THREE.Vector4(0, 0, 1, 1) },
      uPassi: { value: 18 }, uCorpiSi: { value: 1 }, uTempoF: { value: 0 }
    };
    const V = { uniformi, gradino: GRADINI[0], assi: { dx: 1, dz: 0, vx: 0, vz: 1 } };
    const gruppo = new THREE.Group();
    scena.add(gruppo);
    let lampade = [], quote = null, posto = null, forza = 0, prima = 0;

    /* ---------- fiamme ---------- */
    const matFiamma = (seme, tipo) => new THREE.ShaderMaterial({
      uniforms: { uT: uniformi.uTempoF, uS: { value: seme }, uF: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec2 vP;void main(){vP=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 vP;uniform float uT;uniform float uS;uniform float uF;${RUMORE}
        void main(){vec2 p=vec2(vP.x*2.-1.,vP.y);float t=uT*1.5+uS*17.;
          ${tipo === 'fiamma' ? `
          float su=p.y;p.x+=(nF(vec2(su*2.6-t*1.5,uS*9.))-.5)*.75*su;
          float largo=mix(.36,.02,pow(su,.8))*smoothstep(0.,.16,su+.04);
          float lingue=nF(vec2(p.x*5.+uS*5.,su*4.2-t*2.4))*.62+nF(vec2(p.x*11.,su*8.-t*3.6))*.38;
          float corpo=1.-smoothstep(largo*.35,largo,abs(p.x)+(lingue-.42)*.42*su);
          corpo*=1.-smoothstep(.55,.98,su+lingue*.25);
          float cuore=corpo*(1.-smoothstep(.05,.62,su+abs(p.x)*1.6));
          vec3 c=mix(vec3(.95,.2,.04),vec3(1.5,.68,.2),smoothstep(.1,.75,corpo));c=mix(c,vec3(1.9,1.35,.7),cuore);
          float a=smoothstep(.02,.5,corpo)*uF;gl_FragColor=vec4(c*a,a*.75);` : `
          float d=length(vec2(p.x,p.y*2.-1.));float a=pow(max(0.,1.-d),2.6)*uF*.34;gl_FragColor=vec4(vec3(1.,.5,.17)*a,0.);`}
        }`
    });
    const legnoGeo = new THREE.CylinderGeometry(0.028, 0.018, 0.86, 7);
    const testaGeo = new THREE.CylinderGeometry(0.052, 0.036, 0.13, 8);
    const quadro = new THREE.PlaneGeometry(1, 1);
    const fiaccola = new THREE.Group();
    const asta = new THREE.Mesh(legnoGeo, new THREE.MeshBasicMaterial({ color: 0x2a1c12 }));
    asta.position.y = 0.43;
    const testa = new THREE.Mesh(testaGeo, new THREE.MeshBasicMaterial({ color: 0x5a2c10 }));
    testa.position.y = 0.88;
    fiaccola.add(asta, testa);
    const cartello = (seme, tipo, w, h, ordine) => {
      const m = new THREE.Mesh(quadro, matFiamma(seme, tipo));
      m.scale.set(w, h, 1);
      m.renderOrder = ordine;
      m.frustumCulled = false;
      return m;
    };
    const fiamma = cartello(1, 'fiamma', 0.62, 0.74, 7), alone = cartello(1, 'alone', 2, 2, 7);
    fiaccola.visible = fiamma.visible = alone.visible = false;
    gruppo.add(fiaccola, fiamma, alone);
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
        float l=0.;for(int i=0;i<${FUOCHI};i++){float d=distance(p,uFuochi[i].xyz);l+=uFuochi[i].w*exp(-d*d*.9);}
        vA=min(l,1.2)*(.35+.65*seme.w)*smoothstep(0.,.3,p.y)*(.6+.4*sin(uTempoF*.9+seme.x*50.));vC=0.;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=uPx*(.018+.02*seme.w);}`,
      'gl_FragColor=vec4(vec3(1.,.68,.38)*vA*.42*(1.-smoothstep(.2,1.,d)),0.);');
    const scintille = punti(NS, `void main(){
        int k=int(seme.x*2.2)>0?int(floor(seme.y*${FUOCHI}.)):0;vec4 f=uFuochi[0];
        for(int i=1;i<${FUOCHI};i++)if(i==k)f=uFuochi[i];
        float v=fract(seme.z+uTempoF*(.22+.3*seme.w)),giro=floor(seme.z+uTempoF*(.22+.3*seme.w));
        float c=fract(seme.x*91.+giro*.37);
        vec3 p=f.xyz+vec3((c-.5)*.16+sin(v*6.+c*20.)*.09*v+(c-.5)*.5*v,.1+v*(.7+.5*seme.y),sin(v*5.+c*31.)*.09*v);
        // le lampade chiuse da un vetro ne fanno poche
        vA=f.w>0.?(1.-v)*smoothstep(0.,.08,v)*step(k==0?.25:.86,fract(c*13.)):0.;vC=v;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=uPx*(.02+.016*c)*(1.-.5*v);}`,
      'gl_FragColor=vec4(mix(vec3(1.7,.9,.35),vec3(.9,.2,.04),vC)*vA*(1.-smoothstep(.25,1.,d)),0.);');

    /* ---------- mappa delle altezze: gli arredi visti da sopra, una volta per mappa ---------- */
    const matQuote = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      vertexShader: 'varying float vY;void main(){vec4 m=modelMatrix*vec4(position,1.);vY=m.y;gl_Position=projectionMatrix*viewMatrix*m;}',
      fragmentShader: `varying float vY;void main(){gl_FragColor=vec4(clamp(vY/${ALTO}.,0.,1.),0.,0.,1.);}`
    });
    V.mappa = (mesh, cols, rows) => {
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
        const m = cartello(i + 3, 'alone', 0.95, 0.95, 7);
        m.position.set(l.x, l.y, l.z);
        aloni.push(m);
        gruppo.add(m);
      });
    };

    /* a ogni fotogramma. figure: [{x,z,alto,turno,nemico,verso}]; torna vero mentre la fiaccola cambia mano */
    V.muovi = (ora, figure, camera) => {
      const t = fermo ? 4 : (ora / 1000) % 3600, a = V.assi, dt = Math.min(0.1, Math.max(0, (ora - prima) / 1000));
      prima = ora;
      uniformi.uTempoF.value = t;
      const f = uniformi.uFuochi.value, di = figure.find((q) => q.turno);
      let muove = false;
      if (di) {
        // accanto a chi è di turno, dietro la spalla: non copre il volto né chi ha davanti
        const lato = -(di.verso || 1) * 0.37;
        const meta = { x: di.x + a.dx * lato - a.vx * 0.12, z: di.z + a.dz * lato - a.vz * 0.12 };
        const k = !posto || fermo ? 1 : 1 - Math.exp(-dt * 9);
        posto = posto ? { x: posto.x + (meta.x - posto.x) * k, z: posto.z + (meta.z - posto.z) * k } : meta;
        muove = Math.hypot(meta.x - posto.x, meta.z - posto.z) > 0.01;
      }
      const voluta = di ? (di.nemico ? 0.95 : 1.4) : 0;
      forza += (voluta - forza) * (fermo ? 1 : 1 - Math.exp(-dt * 6));
      if (posto) {
        const vivo = fermo ? 1 : tremolio(t, 1);
        f[0].set(posto.x + (fermo ? 0 : 0.022 * Math.sin(t * 5.3)), 1.16 + (fermo ? 0 : 0.03 * Math.sin(t * 6.7 + 1)), posto.z + (fermo ? 0 : 0.022 * Math.cos(t * 4.1)), forza * vivo);
        fiaccola.visible = fiamma.visible = alone.visible = forza > 0.05;
        fiaccola.position.set(posto.x, 0, posto.z);
        fiamma.position.set(posto.x, 1.22, posto.z);
        alone.position.set(posto.x, 1.1, posto.z);
        fiamma.material.uniforms.uF.value = Math.min(1, forza * 1.2);
        alone.material.uniforms.uF.value = forza * vivo;
      }
      for (let i = 1; i < FUOCHI; i++) {
        const l = lampade[i - 1], vivo = fermo ? 1 : tremolio(t * 0.8, i + 2);
        if (l) { f[i].set(l.x, l.y, l.z, 0.36 * vivo); aloni[i - 1].material.uniforms.uF.value = 0.9 * vivo; } else f[i].set(0, -9, 0, 0);
      }
      const c = uniformi.uCorpi.value;
      for (let i = 0; i < CORPI; i++) { const q = figure[i]; if (q) c[i].set(q.x, q.z, q.alto, 0.2); else c[i].set(0, 0, 1, 0); }
      for (const m of [fiamma, alone, ...aloni]) m.quaternion.copy(camera.quaternion);
      return muove;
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
    const mFuoco = passata({ tA: { value: null } }, 'uniform sampler2D tA;void main(){vec3 c=texture2D(tA,vU).rgb;float k=smoothstep(.62,1.25,c.r)*smoothstep(.12,.4,c.g)*smoothstep(.18,.5,c.r-c.b);gl_FragColor=vec4(min(c,vec3(2.))*k,1.);}');
    const mSfoca = passata({ tA: { value: null }, uD: { value: new THREE.Vector2() } }, `uniform sampler2D tA;uniform vec2 uD;void main(){vec4 s=texture2D(tA,vU)*.227;
      s+=(texture2D(tA,vU+uD*1.385)+texture2D(tA,vU-uD*1.385))*.316;s+=(texture2D(tA,vU+uD*3.231)+texture2D(tA,vU-uD*3.231))*.0703;gl_FragColor=s;}`);
    const mFine = passata({ tA: { value: null }, tB: { value: null }, tS: { value: null }, uBanda: { value: new THREE.Vector2(0, 1) }, uSf: { value: 1 } }, `
      uniform sampler2D tA;uniform sampler2D tB;uniform sampler2D tS;uniform vec2 uBanda;uniform float uSf;
      void main(){vec4 c=texture2D(tA,vU);
        float s=max(smoothstep(0.,.13,uBanda.x-vU.y),smoothstep(0.,.13,vU.y-uBanda.y))*uSf;
        if(s>0.)c=mix(c,texture2D(tS,vU),s);
        c.rgb+=texture2D(tB,vU).rgb*.8;
        vec2 q=(vU-.5)*vec2(1.,.9);float v=1.-smoothstep(.32,.78,length(q))*.42;
        float l=dot(c.rgb,vec3(.3,.59,.11));c.rgb=mix(vec3(l),c.rgb,1.05)*v;
        // le luci forti si piegano invece di bruciare
        vec3 oltre=max(c.rgb-.8,0.);c.rgb=min(c.rgb,.8)+.2*(1.-exp(-oltre*5.));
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
      u.uBanda.value.set(...banda(camera, cols, rows));
      stendi(mFine, null);
    };
    V.livello = (n) => {
      V.gradino = GRADINI[Math.max(0, Math.min(GRADINI.length - 1, n))];
      uniformi.uPassi.value = V.gradino.passi;
      uniformi.uCorpiSi.value = V.gradino.corpi ? 1 : 0;
      polvere.geometry.setDrawRange(0, Math.round(NP * V.gradino.polvere));
      scintille.geometry.setDrawRange(0, Math.round(NS * V.gradino.polvere));
      if (!V.gradino.finale) buttaTele();
    };
    V.butta = () => {
      scena.remove(gruppo);
      gruppo.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      buttaTele();
      if (quote) quote.dispose();
      [mFuoco, mSfoca, mFine, matQuote, tela.geometry, vuota].forEach((x) => x.dispose());
    };
    return V;
  }

  const API = { STRATI, FUOCHI, CORPI, GRADINI, attiva, tremolio, trovaLampade, GLSL, LUCE_SCENA, LUCE_FIGURA, crea };
  if (typeof module !== 'undefined') module.exports = API;
  else root.SQ_LUCE4 = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
