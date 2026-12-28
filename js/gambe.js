/* Il Baratro — le gambe degli eroi dipinti: un disegno fermo che cammina.
   La metà bassa del disegno si piega come una gamba vera (anca e ginocchio), una gamba per volta; la veste segue; le armi restano ferme.
   Si calcola sulla scheda grafica, in una tela sola per tutti; ogni eroe se ne copia il pezzo. Senza WebGL si resta al passo semplice.
   Misure in js/content/passi_figure.js, disegni in art/passi (scripts/asset/gambe.py). */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const FIGURE = node ? require('./content/passi_figure.js').FIGURE : root.SQ_PASSI_FIGURE;
  const ORLO = 0.12; // spazio ai lati per il passo, in altezze del disegno
  /* metri di strada per due passi, e quanto si apre la gamba (radianti): di lato si vede tutta, in profondità meno */
  const giro = (metri, corre) => (corre ? 2.1 : 1.45) * (metri / 1.75);
  /* d = metri fatti su lunga; di = quanto si va di lato (0-1). Si parte e ci si ferma con i piedi vicini */
  function passo(d, lunga, metri, di, corre) {
    const forza = Math.max(0, Math.min(1, d / 0.3, (lunga - d) / 0.3));
    return { fase: (d / giro(metri, corre)) * Math.PI * 2, apre: (0.15 + 0.17 * di) * (corre ? 1.2 : 1) * forza };
  }
  /* aprendo le gambe il corpo si abbassa: il piede che regge resta a terra, sulla sua ombra */
  const affonda = (a, b) => Math.max(...[a, b].map(([anca, ginocchio]) => 0.23 * Math.cos(anca) + 0.23 * Math.cos(anca + ginocchio))) - 0.46;
  if (node) { module.exports = { FIGURE, passo, giro, affonda, ORLO }; return; }

  const V = 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  /* si parte dal punto che si vede e si cerca da dove viene nel disegno: prima la gamba vicina, poi quella lontana, sotto a tutto la veste */
  const F = `precision highp float;varying vec2 u;uniform sampler2D img,bassa;uniform float largo,ys,y0,vicina,apre,su,c,buio;uniform vec4 gamba;uniform float s[32];
  vec2 ruota(vec2 p,vec2 q,float a){float k=cos(a),z=sin(a);p-=q;return q+vec2(p.x*k-p.y*z,p.x*z+p.y*k);}
  vec2 D(float i,vec2 q){float hx=c+(i<.5?-.05:.05),a=i<.5?gamba.x:gamba.z,k=i<.5?gamba.y:gamba.w;
   vec2 r=mix(q,ruota(q,vec2(hx,.77),k),smoothstep(.72,.82,q.y));r=ruota(r,vec2(hx,.54),a);return (r-q)*smoothstep(y0,ys,q.y)*(1.-smoothstep(.19,.28,abs(q.x-c)));}
  float cucitura(float y){float t=clamp((y-ys)/(1.-ys),0.,1.)*31.,a=s[0];for(int i=0;i<31;i++){a=mix(a,s[i+1],clamp(t-float(i),0.,1.));}return a;}
  bool fuori(vec2 q){return q.x<0.||q.x>largo||q.y<0.||q.y>1.;}
  vec4 sotto(vec2 q){if(fuori(q))return vec4(0.);if(q.y<.5)return texture2D(img,vec2(q.x/largo,q.y));return texture2D(bassa,vec2(q.x/largo,min(q.y-.5,.498)));}
  vec4 arma(vec2 q){if(fuori(q)||q.y<.502)return vec4(0.);return texture2D(bassa,vec2(q.x/largo,q.y));}
  vec4 prendi(float i,vec2 p){vec2 q=p;for(int n=0;n<5;n++)q=p-D(i,q);float d=cucitura(q.y)-q.x;if(i>.5)d=-d;
   return sotto(q)*smoothstep(-.003,.003,d)*step(ys-.09,q.y);}
  void main(){vec2 p=vec2(u.x*(largo+${(2 * ORLO).toFixed(2)})-${ORLO.toFixed(2)},u.y+su);vec4 o=vec4(0.);
   if(p.y>.5){
    float lontana=1.-vicina;o=prendi(lontana,p);o.rgb*=1.-buio;vec4 v=prendi(vicina,p);o=v+o*(1.-v.a);
    vec2 q=p;for(int n=0;n<8;n++){float b=.035+.5*max(0.,ys-q.y),k=cucitura(q.y);q=mix(q,p-mix(D(0.,q),D(1.,q),smoothstep(k-b,k+b,q.x)),.65);}
    v=sotto(q)*(1.-smoothstep(ys-.012,ys,q.y));o=v+o*(1.-v.a);v=arma(p);o=v+o*(1.-v.a);
   }else o=sotto(p);
   gl_FragColor=o;}`;

  let tela = null, gl = null, prog = null, luogo = {}, rotto = false;
  const carte = new Map(); // nome -> { img, bassa, w, h } quando le due immagini sono sulla scheda grafica
  function accendi() {
    if (gl || rotto) return !!gl;
    try {
      tela = root.document.createElement('canvas'); gl = tela.getContext('webgl', { premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
      const pezzo = (t, x) => { const h = gl.createShader(t); gl.shaderSource(h, x); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); return h; };
      prog = gl.createProgram(); gl.attachShader(prog, pezzo(gl.VERTEX_SHADER, V)); gl.attachShader(prog, pezzo(gl.FRAGMENT_SHADER, F)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      for (const n of ['img', 'bassa', 'largo', 'ys', 'y0', 'vicina', 'apre', 'su', 'c', 'buio', 'gamba', 's']) luogo[n] = gl.getUniformLocation(prog, n);
      gl.uniform1i(luogo.img, 0); gl.uniform1i(luogo.bassa, 1);
      /* se il telefono toglie la scheda grafica si torna al passo semplice, senza guasti */
      tela.addEventListener('webglcontextlost', () => { gl = null; rotto = true; carte.clear(); });
    } catch (e) { gl = null; rotto = true; if (root.console) root.console.warn('gambe:', e.message); }
    return !!gl;
  }
  const nomeDi = (f) => String(f || '').replace(/^scontro\//, '');
  function foto(url) {
    return new Promise((si, no) => { const i = new root.Image(); i.onload = () => { if (!gl) return no(); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      si({ t, w: i.naturalWidth, h: i.naturalHeight }); }; i.onerror = no; i.src = url; });
  }
  /* chiede le immagini di una figura; vero quando si può disegnare */
  function pronta(file) {
    const n = nomeDi(file); if (!FIGURE[n] || !accendi()) return false;
    const c = carte.get(n); if (c) return !!c.img;
    const nuova = {}; carte.set(n, nuova);
    Promise.all([foto('art/scontro/' + n + '.webp'), foto('art/passi/' + n + '.webp')]).then(([a, b]) => { nuova.img = a.t; nuova.bassa = b.t; nuova.largo = a.w / a.h; }, () => {});
    return false;
  }
  /* disegna la figura a metà del passo nella tela dell'eroe, alta px punti */
  function disegna(dove, file, px, fase, apre) {
    const n = nomeDi(file); if (!pronta(file)) return false;
    const m = FIGURE[n], c = carte.get(n), h = Math.max(64, Math.min(512, Math.round(px))), w = Math.round(h * (c.largo + 2 * ORLO));
    if (tela.width < w || tela.height < h) { tela.width = Math.max(tela.width, w); tela.height = Math.max(tela.height, h); }
    gl.viewport(0, tela.height - h, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, c.img); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, c.bassa);
    apre *= m.ys > 0.89 ? 0.75 : 1; // con la veste lunga si fanno passi corti
    const una = (f) => [-apre * Math.sin(f), apre * (1.5 * Math.pow(Math.max(0, Math.cos(f)), 1.3) + 0.05)], a = una(fase), b = una(fase + Math.PI), dietro = /-retro$/.test(n) ? 1 : 0;
    gl.uniform1f(luogo.largo, c.largo); gl.uniform1f(luogo.ys, m.ys); gl.uniform1f(luogo.y0, Math.max(0.5, m.ys - 0.32)); gl.uniform1f(luogo.c, m.c); gl.uniform1f(luogo.vicina, dietro);
    gl.uniform1f(luogo.su, affonda(a, b)); gl.uniform1f(luogo.buio, 0.22 * Math.min(1, apre * 6) * (0.5 + 0.5 * Math.sin(fase) * (dietro ? -1 : 1)));
    gl.uniform4f(luogo.gamba, a[0], a[1], b[0], b[1]); gl.uniform1fv(luogo.s, m.s);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (dove.width !== w || dove.height !== h) { dove.width = w; dove.height = h; dove.style.aspectRatio = w + '/' + h; } else dove.getContext('2d').clearRect(0, 0, w, h);
    dove.getContext('2d').drawImage(tela, 0, 0, w, h, 0, 0, w, h);
    return true;
  }
  root.SQ_GAMBE = { pronta, disegna, passo, ORLO };
})(typeof window !== 'undefined' ? window : globalThis);
