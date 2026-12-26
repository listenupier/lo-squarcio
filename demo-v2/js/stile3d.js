/* Il Baratro — stile della mappa 3D: china e tinte piatte.
   Qui stanno TUTTI i colori: per cambiare l'aspetto di uno strato si tocca solo PALETTE. */
(function (root) {
  'use strict';
  /* scuro (ombre e primo piano), medio (la tinta del luogo), bagliore (l'unica luce) */
  const PALETTE = [
    { nome: 'Haldrim', scuro: 0x2a1a17, medio: 0x8a3f26, bagliore: 0xf3c777 },
    { nome: 'Vessarak', scuro: 0x1b2430, medio: 0x3f6070, bagliore: 0xcfe3d8 },
    { nome: 'Corvenne', scuro: 0x241c2b, medio: 0x6b4a6e, bagliore: 0xebc9c0 },
    { nome: 'Dolmor', scuro: 0x1f2a22, medio: 0x5e7a4a, bagliore: 0xe3e8a0 },
    { nome: 'Ymrath', scuro: 0x172a2c, medio: 0x3e7a74, bagliore: 0xd6f0cf },
    { nome: 'Selvane', scuro: 0x2b2016, medio: 0x94713a, bagliore: 0xf4e3a6 },
    { nome: 'Noruun', scuro: 0x1a2233, medio: 0x4a5c8c, bagliore: 0xd9d6ee },
    { nome: 'Thessalor', scuro: 0x2a1518, medio: 0xa04436, bagliore: 0xf5b79a },
    { nome: 'Xhorneth', scuro: 0x1f2b2b, medio: 0x5c7f70, bagliore: 0xe4f59c },
    { nome: 'Aumeril', scuro: 0x261f33, medio: 0x7a5e94, bagliore: 0xf0d2e4 },
    { nome: 'Dhurgaal', scuro: 0x1d1c1a, medio: 0x6a6558, bagliore: 0xdad5be },
    { nome: 'Il Baratro', scuro: 0x1c1216, medio: 0x7a2226, bagliore: 0xf2c9ae }
  ];
  const CHINA = 0x1e2428;
  const SPESSORE = { arredi: 0.02, pedine: 0.017 }; // contorno, in caselle
  const palette = (s) => PALETTE[Math.max(0, Math.min(PALETTE.length - 1, s | 0))];
  const rgb = (n) => [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  const uniformi = (s) => {
    const p = palette(s);
    return { uScuro: { value: rgb(p.scuro) }, uMedio: { value: rgb(p.medio) }, uBagliore: { value: rgb(p.bagliore) } };
  };

  /* funzioni comuni agli shader: rampa di tinta dello strato, gradini a bordo netto, grana di stampa */
  const GLSL = `
    uniform vec3 uScuro;uniform vec3 uMedio;uniform vec3 uBagliore;
    float chiarore(vec3 c){return dot(c,vec3(.3,.59,.11));}
    vec3 tinta(float v){return v<.5?mix(uScuro*.8,uMedio,smoothstep(0.,1.,v*2.)):mix(uMedio,uBagliore,min(1.,v*2.-1.));}
    float gradino(float s,float x){float e=fwidth(x)*.7+.004;return smoothstep(s-e,s+e,x);}
    float grana(vec2 p){return fract(sin(dot(floor(p),vec2(12.9898,78.233)))*43758.5453)-.5;}`;

  /* normali lisce di un modello: ai vertici che si toccano la stessa direzione, così il contorno non si apre sugli spigoli */
  function lisce(m) {
    if (m.lisce) return m.lisce;
    const somma = new Map();
    const chiave = (i) => ((m.pos[i * 3] + 32768) * 65536 + m.pos[i * 3 + 1] + 32768) * 65536 + m.pos[i * 3 + 2] + 32768;
    for (let i = 0; i < m.v; i++) {
      const k = chiave(i);
      const q = somma.get(k) || [0, 0, 0];
      q[0] += m.nor[i * 3]; q[1] += m.nor[i * 3 + 1]; q[2] += m.nor[i * 3 + 2];
      somma.set(k, q);
    }
    const out = new Int8Array(m.v * 3);
    for (let i = 0; i < m.v; i++) {
      const q = somma.get(chiave(i));
      const l = Math.hypot(q[0], q[1], q[2]) || 1;
      for (let a = 0; a < 3; a++) out[i * 3 + a] = Math.round((q[a] / l) * 127);
    }
    return (m.lisce = out);
  }

  /* contorno di china (o di opz.colore, tinta piena): la stessa forma appena più grande, vista da dentro. In lontananza si assottiglia e schiarisce.
     Con opz.colore sta un passo dietro la figura: resta solo la sagoma, senza righe sulle pieghe interne. */
  function contorno(THREE, strato, misura, opz = {}) {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      transparent: Boolean(opz.pedina), // le pedine si disegnano dopo i segni a terra
      uniforms: { ...uniformi(strato), uMisura: { value: misura }, uSpessore: { value: opz.spessore ? opz.spessore : opz.colore ? 0.024 : opz.pedina ? SPESSORE.pedine : SPESSORE.arredi }, uChina: { value: rgb(opz.colore || CHINA) } },
      vertexShader: `attribute vec3 liscia;uniform vec2 uMisura;uniform float uSpessore;varying float vLontano;
        void main(){vec4 p=modelMatrix*vec4(position,1.);vec2 q=abs(p.xz)-uMisura*.5;
        vLontano=${opz.pedina ? '0.' : 'smoothstep(.3,5.,max(q.x,q.y))*step(p.x+p.z,0.)'};
        p.xyz+=normalize(mat3(modelMatrix)*liscia+1e-5)*uSpessore*(1.-.55*vLontano);${opz.colore ? 'p.xyz+=normalize(p.xyz-cameraPosition)*.4;' : ''}gl_Position=projectionMatrix*viewMatrix*p;}`,
      fragmentShader: `uniform vec3 uChina;uniform vec3 uScuro;uniform vec3 uMedio;varying float vLontano;
        void main(){gl_FragColor=vec4(${opz.colore ? 'uChina' : 'mix(uChina*.75,mix(uScuro,uMedio,.9),vLontano)'},1.);}`
    });
  }

  /* pedina: resta un accento solo, il resto scivola verso l'osso e la luce dello strato */
  function vestePedina(mat, strato) {
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, uniformi(strato));
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\n' + GLSL)
        .replace('#include <output_fragment>', `
          float mxP=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)),mnP=min(outgoingLight.r,min(outgoingLight.g,outgoingLight.b));
          vec3 ossoP=chiarore(outgoingLight)*mix(vec3(1.06,1.,.9),uBagliore/max(chiarore(uBagliore),.1),.35);
          outgoingLight=mix(ossoP,outgoingLight,.6+.4*smoothstep(.14,.32,(mxP-mnP)/max(mxP,.02)));
          #include <output_fragment>`);
    };
    mat.customProgramCacheKey = () => 'baratroPedina';
    return mat;
  }

  const SQ_STILE3D = { PALETTE, CHINA, SPESSORE, GLSL, palette, rgb, uniformi, lisce, contorno, vestePedina };
  if (typeof module !== 'undefined') module.exports = SQ_STILE3D;
  else root.SQ_STILE3D = SQ_STILE3D;
})(typeof globalThis !== 'undefined' ? globalThis : this);
