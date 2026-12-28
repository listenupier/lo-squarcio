const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const carica = (ridotto = false) => {
  const ctx = { Math, matchMedia: () => ({ matches: ridotto }) };
  ctx.globalThis = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/dado3d.js'), 'utf8'), ctx);
  return ctx.SQ_DADO3D;
};

test('dado: arresto con piccolo rimbalzo breve (150-350ms), parte e torna a riposo', () => {
  const D3 = carica();
  assert.ok(D3.ASSESTA_MS >= 150 && D3.ASSESTA_MS <= 350);
  const k = D3.assesto();
  assert.ok(k.length >= 3);
  assert.equal(k[0].transform, 'none');
  assert.equal(k[k.length - 1].transform, 'none');
  // il salto resta piccolo: al massimo 10px
  const salti = k.map((f) => Number((/translateY\((-?[\d.]+)px\)/.exec(f.transform) || [0, 0])[1]));
  assert.ok(Math.min(...salti) >= -10 && Math.min(...salti) < 0);
});

test('dado: con "riduci movimento" niente rotazione né dado fisico', async () => {
  const D3 = carica(true);
  assert.equal(D3.ridotto(), true);
  assert.equal(await D3.fisico(12), false);
  assert.equal(carica(false).ridotto(), false);
});

const uguale = (a, b) => assert.deepEqual(JSON.parse(JSON.stringify(a)), b);
/* ---- Overlay del tiro 5e: parte pura (modello dai dati dell'evento) ---- */
test('tiro: riga in italiano semplice («Tiro … + bonus … Per colpire servivano …») per un attacco con campo tiro', () => {
  const D3 = carica();
  const m = D3.modelloTiro({ tipo: 'colpo', da: 'p1', a: 'm1', inflitti: 7, crit: false, colpito: true,
    tiro: { dado: 20, valore: 14, mod: 5, totale: 19, contro: 15, esito: 'colpito' }, dadiDanno: [4, 3], tipoDanno: 'tagliente' }, (id) => ({ p1: 'Ilse' })[id]);
  assert.equal(m.chi, 'Ilse');
  assert.equal(m.numero, 14);
  uguale(m.dadi, [{ n: 14, spento: false }]);
  assert.equal(m.riga, 'Tiro 14 + bonus 5 = 19. Per colpire servivano 15 (la Classe Armatura del bersaglio).');
  uguale(m.esito, { testo: 'Colpito', cls: 'ok' });
  assert.equal(m.danno, '4 + 3 → 7 Sangue · tagliente');
});

test('tiro: malus e tiro per resistere', () => {
  const D3 = carica();
  const m = D3.modelloTiro({ tipo: 'salvezza', a: 'p1', colpito: false, tiro: { dado: 20, valore: 9, mod: -1, totale: 8, contro: 13, esito: 'fallito', tipo: 'salvezza' } });
  assert.equal(m.riga, 'Tiro 9 − malus 1 = 8. Per resistere servivano 13 (la Difficoltà).');
  uguale(m.esito, { testo: 'Fallito', cls: 'ko' });
  assert.equal(m.danno, '');
});

test('tiro: 20 naturale è critico (ottone), 1 naturale è fallimento critico (rosso)', () => {
  const D3 = carica();
  uguale(D3.testoEsito({ colpito: true, crit: true, tiro: { valore: 20 } }), { testo: 'Critico!', cls: 'crit' });
  uguale(D3.testoEsito({ colpito: false, tiro: { dado: 20, valore: 1 } }), { testo: 'Fallimento critico', cls: 'fumble' });
  uguale(D3.testoEsito({ colpito: true, crit: true }), { testo: 'Critico!', cls: 'crit' });
  uguale(D3.testoEsito({ colpito: false }), { testo: 'Mancato', cls: 'ko' });
  uguale(D3.testoEsito({ colpito: true }), { testo: 'Colpito', cls: 'ok' });
});

test('tiro: vantaggio con due dadi, quello scartato è spento', () => {
  const D3 = carica();
  const m = D3.modelloTiro({ tipo: 'colpo', colpito: true, inflitti: 5, tiro: { dado: 20, valore: 17, mod: 3, totale: 20, contro: 14, vantaggio: 'vantaggio', dadi: [6, 17] } });
  uguale(m.dadi, [{ n: 17, spento: false }, { n: 6, spento: true }]);
  assert.equal(m.modo, 'Vantaggio');
  const s = D3.modelloTiro({ tipo: 'mancato', colpito: false, tiro: { valore: 4, mod: 3, totale: 7, contro: 14, vantaggio: 'svantaggio', dadi: [4, 4] } });
  uguale(s.dadi, [{ n: 4, spento: false }, { n: 4, spento: true }]);
  assert.equal(s.modo, 'Svantaggio');
});

test('tiro: senza campo tiro non si inventa il d20, si mostra il danno e l\'esito', () => {
  const D3 = carica();
  const m = D3.modelloTiro({ tipo: 'colpo', da: 'm1', a: 'p1', inflitti: 9, crit: true, colpito: true });
  uguale(m.dadi, []);
  assert.equal(m.numero, 9);
  assert.equal(m.sotto, 'Sangue');
  assert.equal(m.riga, '');
  assert.equal(m.esito.cls, 'crit');
  const x = D3.modelloTiro({ tipo: 'mancato', colpito: false, inflitti: 0 });
  assert.equal(x.numero, null);
  assert.equal(x.esito.testo, 'Mancato');
});

test('tiro: si mostrano tutti gli attacchi e i tiri, nessuno scartato', () => {
  const D3 = carica();
  const ev = [{ id: 1, tipo: 'turno' }, { id: 2, tipo: 'colpo', inflitti: 3, colpito: true }, { id: 3, tipo: 'cura', inflitti: 4 },
    { id: 4, tipo: 'mancato', colpito: false }, { id: 5, tipo: 'morte' }, { id: 6, tipo: 'colpo', inflitti: 2, colpito: true },
    { id: 7, tipo: 'prova', tiro: { valore: 12, mod: 2, totale: 14, contro: 10, esito: 'riuscito' } }];
  uguale(D3.tiriDaMostrare(ev).map((e) => e.id), [2, 4, 6, 7]);
  uguale(D3.tiriDaMostrare(null), []);
});

test('tiro: durata totale 1,6-2s con rotazione di circa 900ms', () => {
  const D3 = carica();
  assert.ok(D3.TIRO_MS.rotazione >= 800 && D3.TIRO_MS.rotazione <= 1000);
  assert.ok(D3.TIRO_MS.totale >= 1600 && D3.TIRO_MS.totale <= 2000);
});

test('tiro: campi veri del motore (dado "d20", esito successo/fallimento/critico, salvezza)', () => {
  const D3 = carica();
  const att = (esito, valore, colpito) => ({ tipo: colpito ? 'colpo' : 'mancato', colpito, crit: esito === 'critico', inflitti: colpito ? 6 : 0,
    tiro: { dado: 'd20', valore, mod: 4, totale: valore + 4, contro: 13, vantaggio: null, esito } });
  uguale(D3.testoEsito(att('successo', 12, true)), { testo: 'Colpito', cls: 'ok' });
  uguale(D3.testoEsito(att('fallimento', 5, false)), { testo: 'Mancato', cls: 'ko' });
  uguale(D3.testoEsito(att('critico', 20, true)), { testo: 'Critico!', cls: 'crit' });
  uguale(D3.testoEsito(att('fallimento critico', 1, false)), { testo: 'Fallimento critico', cls: 'fumble' });
  assert.equal(D3.modelloTiro(att('successo', 12, true)).riga, 'Tiro 12 + bonus 4 = 16. Per colpire servivano 13 (la Classe Armatura del bersaglio).');
  // salvezza: colpito = !ok (il bersaglio non resiste)
  const ts = (esito, ok) => ({ tipo: 'salvezza', a: 'm1', colpito: !ok, inflitti: 0, tiro: { dado: 'd20', valore: 11, mod: 2, totale: 13, contro: 14, vantaggio: null, esito } });
  uguale(D3.testoEsito(ts('successo', true)), { testo: 'Resiste', cls: 'ok' });
  uguale(D3.testoEsito(ts('fallimento', false)), { testo: 'Fallisce', cls: 'ko' });
  const m = D3.modelloTiro(ts('fallimento', false), (id) => ({ m1: 'Pallido' })[id]);
  assert.equal(m.chi, 'Pallido');
  assert.equal(m.riga, 'Tiro 11 + bonus 2 = 13. Per resistere servivano 14 (la Difficoltà).');
  assert.equal(D3.tiriDaMostrare([ts('successo', true)]).length, 1);
  // vantaggio senza i due dadi nell'evento: un solo dado, etichetta sì, nessun dado inventato
  const v = D3.modelloTiro({ ...att('successo', 15, true), tiro: { dado: 'd20', valore: 15, mod: 4, totale: 19, contro: 13, vantaggio: 'vantaggio', esito: 'successo' } });
  assert.equal(v.dadi.length, 1);
  assert.equal(v.modo, 'Vantaggio');
});

test('tiro: tiro.dadi del motore, due d20 affiancati, acceso quello scelto', () => {
  const D3 = carica();
  const sv = D3.modelloTiro({ tipo: 'mancato', colpito: false, tiro: { dado: 'd20', valore: 6, dadi: [6, 17], mod: 3, totale: 9, contro: 14, vantaggio: 'svantaggio', esito: 'fallimento' } });
  uguale(sv.dadi, [{ n: 6, spento: false }, { n: 17, spento: true }]);
  assert.equal(sv.modo, 'Svantaggio');
  const uno = D3.modelloTiro({ tipo: 'colpo', colpito: true, inflitti: 4, tiro: { dado: 'd20', valore: 11, dadi: [11], mod: 3, totale: 14, contro: 12, vantaggio: null, esito: 'successo' } });
  assert.equal(uno.dadi.length, 1);
  assert.equal(uno.modo, '');
  // salvezza con due dadi ma vantaggio null: etichetta dedotta dal dado scelto
  const ts = D3.modelloTiro({ tipo: 'salvezza', colpito: false, tiro: { dado: 'd20', valore: 15, dadi: [3, 15], mod: 1, totale: 16, contro: 13, vantaggio: null, esito: 'successo' } });
  assert.equal(ts.modo, 'Vantaggio');
  uguale(ts.dadi, [{ n: 15, spento: false }, { n: 3, spento: true }]);
});

/* ---- coda dell'overlay con un DOM finto e timer manuali: ogni evento con tiro diventa un overlay ---- */
const caricaConDom = (ridotto = false) => {
  let ora = 0; let timer = []; let idT = 0;
  const elemento = (tag) => {
    const el = { tag, id: '', children: [], parentNode: null, innerHTML: '', listeners: {}, attrs: {},
      classList: { s: new Set(), add(c) { this.s.add(c); }, contains(c) { return this.s.has(c); } },
      set className(v) { this._c = v; }, get className() { return this._c; },
      setAttribute(k, v) { this.attrs[k] = v; },
      appendChild(c) { c.parentNode = this; this.children.push(c); return c; },
      removeChild(c) { this.children = this.children.filter((x) => x !== c); c.parentNode = null; return c; },
      addEventListener(t, f) { this.listeners[t] = f; },
      querySelectorAll() { return []; } };
    return el;
  };
  const body = elemento('body');
  const document = { body, createElement: elemento,
    getElementById: (id) => body.children.find((c) => c.id === id) || null };
  const ctx = { Math, document, matchMedia: () => ({ matches: ridotto }), Date: { now: () => ora },
    setTimeout: (f, ms) => { timer.push({ id: ++idT, t: ora + ms, f }); return idT; },
    clearTimeout: (id) => { timer = timer.filter((x) => x.id !== id); } };
  ctx.globalThis = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/dado3d.js'), 'utf8'), ctx);
  const avanza = (ms) => { const fine = ora + ms; for (;;) { timer.sort((a, b) => a.t - b.t); const x = timer[0]; if (!x || x.t > fine) break; timer.shift(); ora = x.t; x.f(); } ora = fine; };
  const carte = () => (document.getElementById('tiro5e') || { children: [] }).children;
  return { D3: ctx.SQ_DADO3D, ctx, avanza, carte };
};
const att = (id, extra = {}) => ({ id, tipo: 'colpo', da: 'm', a: 'p', colpito: true, inflitti: 3,
  tiro: { dado: 'd20', valore: 12, dadi: [12], mod: 3, totale: 15, contro: 13, vantaggio: null, esito: 'successo' }, ...extra });

test('coda: turno di mostri con 4 attacchi in un solo ridisegno, tutti mostrati in fila, rapidi', () => {
  const { D3, avanza, carte } = caricaConDom();
  assert.equal(D3.mostraTiri([att(1), att(2), { id: 3, tipo: 'turno' }, att(4), att(5)]), 4);
  assert.equal(carte().length, 1);
  assert.equal(D3.tiriMostrati, 1);
  avanza(10000);
  assert.equal(D3.tiriMostrati, 4);
  assert.equal(carte().length, 0);
  assert.equal(D3.inCoda(), 0);
});

test('coda: tiri che arrivano mentre uno è in mostra si accodano, senza perdite', () => {
  const { D3, avanza } = caricaConDom();
  D3.mostraTiri([att(1)]);
  avanza(500);
  D3.mostraTiri([att(2), att(3)]);
  avanza(300);
  D3.mostraTiri([{ id: 4, tipo: 'salvezza', a: 'p', colpito: false, tiro: { dado: 'd20', valore: 9, dadi: [9], mod: 1, totale: 10, contro: 12, esito: 'fallimento' } }]);
  avanza(20000);
  assert.equal(D3.tiriMostrati, 4);
});

test('coda: con più di 3 tiri in attesa la durata scende a 1,2s, altrimenti 1,8s', () => {
  const { D3 } = caricaConDom();
  assert.equal(D3.durataTiro(1).totale, 1800);
  assert.equal(D3.durataTiro(3).totale, 1800);
  assert.equal(D3.durataTiro(4).totale, 1200);
});

test('coda: il tocco passa al tiro dopo, non svuota la coda', () => {
  const { D3, avanza, carte } = caricaConDom();
  D3.mostraTiri([att(1), att(2), att(3)]);
  carte()[0].listeners.click();
  assert.equal(D3.tiriMostrati, 2);
  avanza(10000);
  assert.equal(D3.tiriMostrati, 3);
});

test('coda: una carta appesa (timer persi) non blocca i tiri dopo', () => {
  const { D3, avanza, carte } = caricaConDom();
  D3.mostraTiri([att(1)]);
  // simula timer persi: la carta resta, nessun timer scatta
  const appesa = carte()[0];
  appesa.parentNode.removeChild(appesa); // la carta sparisce senza che la coda lo sappia
  D3.mostraTiri([att(2)]);
  assert.equal(D3.tiriMostrati, 2);
  avanza(10000);
  assert.equal(carte().length, 0);
});

test('coda: colpo senza campo tiro mostra comunque l\'overlay con il danno', () => {
  const { D3, carte } = caricaConDom();
  D3.mostraTiri([{ id: 1, tipo: 'colpo', a: 'p', colpito: true, inflitti: 6 }]);
  assert.equal(carte().length, 1);
  assert.match(carte()[0].innerHTML, /tiro-n">6</);
});

test('coda: onAtterra scatta quando il d20 termina la rotazione, una volta per tiro, passando modello ed evento', () => {
  const { D3, avanza } = caricaConDom(false);
  const atterrati = [];
  const ev1 = att(1, { a: 'pg1' }), ev2 = att(2, { a: 'pg2' });
  D3.mostraTiri([ev1, ev2], { onAtterra: (m, orig) => atterrati.push({ id: orig.id, a: orig.a, numero: m.numero }) });
  avanza(400);
  assert.equal(atterrati.length, 0); // ancora in rotazione
  avanza(600);
  assert.equal(atterrati.length, 1);
  assert.deepEqual(atterrati[0], { id: 1, a: 'pg1', numero: 12 });
  avanza(4000);
  assert.equal(atterrati.length, 2);
  assert.deepEqual(atterrati[1], { id: 2, a: 'pg2', numero: 12 });
});

test('coda: con "riduci movimento" onAtterra scatta subito senza attendere la rotazione', () => {
  const { D3, avanza } = caricaConDom(true);
  const atterrati = [];
  D3.mostraTiri([att(9, { a: 'nem1' })], { onAtterra: (m, orig) => atterrati.push(orig.id) });
  avanza(10);
  assert.deepEqual(atterrati, [9]);
});

test('coda: chiamare mostraTiri con eventi vuoti o nuovi non sovrascrive onAtterra dei tiri gia in coda', () => {
  const { D3, avanza } = caricaConDom(false);
  const log = [];
  D3.mostraTiri([att(1, { a: 'morto1' }), att(2, { a: 'morto2' })], { onAtterra: (m, orig) => log.push('primo:' + orig.id) });
  avanza(300);
  D3.mostraTiri([], { onAtterra: () => log.push('vuoto') });
  avanza(4000);
  assert.deepEqual(log, ['primo:1', 'primo:2']);
});

test('dado fisico: inizializza una sola volta, pulisce i dadi prima di ogni lancio e non ricrea istanze dopo un errore di roll', async () => {
  let istanze = 0, pulizie = 0, lanci = [];
  let fallisciProssimo = true;
  class FakeDB {
    constructor() { istanze++; }
    async initialize() {}
    clearDice() { pulizie++; }
    async roll(not) {
      lanci.push(not);
      if (fallisciProssimo) { fallisciProssimo = false; throw new Error('roll glitch'); }
      return true;
    }
  }
  const el = { id: '', style: {}, innerHTML: '', classList: { s: new Set(), add(c) { this.s.add(c); }, remove(c) { this.s.delete(c); } } };
  const body = { children: [], appendChild(c) { this.children.push(c); return c; } };
  const ctx = {
    Math,
    WebGLRenderingContext: function () {},
    'dice-box-threejs': FakeDB,
    matchMedia: () => ({ matches: false }),
    document: {
      body,
      createElement: () => el,
      getElementById: (id) => (body.children.find((c) => c.id === id) || null)
    },
    setTimeout, clearTimeout
  };
  ctx.globalThis = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/dado3d.js'), 'utf8'), ctx);
  const ok1 = await ctx.SQ_DADO3D.fisico(17);
  const ok2 = await ctx.SQ_DADO3D.fisico(19);
  assert.equal(ok1, false);
  assert.equal(ok2, true);
  assert.equal(istanze, 1); // mai ricreare un secondo WebGL canvas dopo un errore di roll
  assert.ok(pulizie >= 2);
  assert.deepEqual(lanci, ['1d20@17', '1d20@19']);
});

test('solo3d: con WebGL attivo nasconde il dado 2D, aspetta atterraggio 3D, resta leggibile, poi passa da solo', async () => {
  let risolviRoll;
  const lanci = [];
  class FakeDB {
    async initialize() {}
    clearDice() {}
    roll(not) {
      lanci.push(not);
      return new Promise((res) => { risolviRoll = res; });
    }
  }
  const creaEl = (tag) => {
    const el = {
      tag, id: '', style: {}, innerHTML: '', children: [], parentNode: null, listeners: {}, attrs: {},
      classList: {
        s: new Set(),
        add(c) { this.s.add(c); },
        remove(c) { this.s.delete(c); },
        contains(c) { return this.s.has(c); }
      },
      setAttribute(k, v) { this.attrs[k] = v; },
      appendChild(c) { c.parentNode = this; this.children.push(c); return c; },
      removeChild(c) { this.children = this.children.filter((x) => x !== c); c.parentNode = null; return c; },
      addEventListener(t, f) { this.listeners[t] = f; },
      querySelector() { return null; },
      querySelectorAll() { return []; }
    };
    return el;
  };
  const body = creaEl('body');
  let ora = 0, timer = [], idT = 0;
  const ctx = {
    Math,
    Date: { now: () => ora },
    WebGLRenderingContext: function () {},
    'dice-box-threejs': FakeDB,
    matchMedia: () => ({ matches: false }),
    document: {
      body,
      createElement: creaEl,
      getElementById: (id) => body.children.find((c) => c.id === id) || null
    },
    setTimeout: (f, ms) => { timer.push({ id: ++idT, t: ora + ms, f }); return idT; },
    clearTimeout: (id) => { timer = timer.filter((x) => x.id !== id); }
  };
  ctx.globalThis = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/dado3d.js'), 'utf8'), ctx);
  const D3 = ctx.SQ_DADO3D;
  const atterrati = [];
  D3.mostraTiri([att(1, { a: 'm1' }), att(2, { a: 'm2' })], { onAtterra: (m, orig) => atterrati.push(orig.id) });

  const host = body.children.find((c) => c.id === 'tiro5e');
  const carta1 = host.children[0];
  assert.equal(carta1.classList.contains('solo3d'), true);
  assert.match(carta1.innerHTML, /tiro-avanti/);
  assert.equal(atterrati.length, 0);

  // Risolvi il lancio fisico del primo dado (simula il dado che ha finito di rotolare)
  for (let i = 0; i < 6 && !risolviRoll; i++) await Promise.resolve();
  assert.ok(risolviRoll, 'roll deve essere partito');
  risolviRoll(true);
  for (let i = 0; i < 6; i++) await Promise.resolve();

  assert.equal(carta1.classList.contains('fermo'), true);
  assert.deepEqual(atterrati, [1]);

  // per due secondi resta leggibile
  const scatta = (ms) => { ora += ms; const pronti = timer.filter((x) => x.t <= ora); timer = timer.filter((x) => x.t > ora); for (const t of pronti) t.f(); };
  scatta(2000);
  assert.equal(host.children[0], carta1);
  assert.equal(D3.tiriMostrati, 1);
  // poi passa al tiro dopo anche se nessuno preme «Avanti»: prima tutta la fila restava bloccata qui
  scatta(1000);
  assert.equal(D3.tiriMostrati, 2);
});

/* ambiente sensore: più ascoltatori devicemotion, orologio controllato, timer manuali */
const ambienteSensore = (extra = {}) => {
  let ora = 10000, idT = 0, timer = [];
  const asc = new Set(), docAsc = [];
  const ctx = {
    Math,
    Date: { now: () => ora },
    matchMedia: () => ({ matches: false }),
    DeviceMotionEvent: function () {},
    addEventListener(ev, fn) { if (ev === 'devicemotion') asc.add(fn); },
    removeEventListener(ev, fn) { if (ev === 'devicemotion') asc.delete(fn); },
    setTimeout: (f, ms) => { timer.push({ id: ++idT, t: ora + ms, f }); return idT; },
    clearTimeout: (id) => { timer = timer.filter((x) => x.id !== id); },
    ...extra
  };
  ctx.globalThis = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/dado3d.js'), 'utf8'), ctx);
  const avanza = (ms) => { const fine = ora + ms; for (;;) { timer.sort((a, b) => a.t - b.t); const x = timer[0]; if (!x || x.t > fine) break; timer.shift(); ora = x.t; x.f(); } ora = fine; };
  const emetti = (ev, dopoMs = 16) => { avanza(dopoMs); [...asc].forEach((f) => f(ev)); };
  const lin = (x, y = 0, z = 0) => ({ acceleration: { x, y, z } });
  return { D3: ctx.SQ_DADO3D, ctx, avanza, emetti, lin, asc, docAsc };
};
const flush = async (n = 8) => { for (let i = 0; i < n; i++) await Promise.resolve(); };

test('scossa telefono: un colpo secco isolato (tavolo, tasca) NON lancia', () => {
  const { D3, emetti, lin } = ambienteSensore();
  let scosse = 0;
  D3.ascoltaScossa(() => scosse++);
  emetti(lin(0), 400);
  emetti(lin(20));        // un solo picco
  emetti(lin(1));
  emetti(lin(0.5), 900);  // poi più niente
  assert.equal(scosse, 0);
});

test('scossa telefono: avanti-indietro (due picchi ravvicinati) lancia una volta, con cooldown, e si pulisce', () => {
  const { D3, emetti, lin, asc } = ambienteSensore();
  let scosse = 0;
  const prima = asc.size;
  const stop = D3.ascoltaScossa(() => scosse++);
  emetti(lin(0), 400);
  emetti(lin(18)); emetti(lin(16)); emetti(lin(2), 60); emetti(lin(-17), 60);
  assert.equal(scosse, 1);
  emetti(lin(19), 100); emetti(lin(1), 60); emetti(lin(18), 60);
  assert.equal(scosse, 1); // cooldown: niente doppio lancio
  stop();
  assert.equal(asc.size, prima);
});

test('scossa telefono: ignora i movimenti nei primi istanti (il gesto con cui hai appena toccato lo schermo)', () => {
  const { D3, emetti, lin } = ambienteSensore();
  let scosse = 0;
  D3.ascoltaScossa(() => scosse++);
  emetti(lin(18), 20); emetti(lin(1), 70); emetti(lin(18), 70);
  assert.equal(scosse, 0);
});

test('scossa telefono: da fermo in verticale (solo gravità) non scatta; scuotendo su un asse qualsiasi sì', () => {
  const { D3, emetti } = ambienteSensore();
  let scosse = 0;
  D3.ascoltaScossa(() => scosse++);
  const g = (x, y, z) => ({ accelerationIncludingGravity: { x, y, z } });
  emetti(g(0, 9.81, 0), 400); emetti(g(0.4, 9.7, 0.2)); emetti(g(0.1, 9.8, 0.3));
  assert.equal(scosse, 0);
  emetti(g(0, 9.8, 15), 30); emetti(g(0, 9.8, 15), 30); emetti(g(0, 9.8, 0), 30);
  assert.equal(scosse, 1);
});

test('scossa telefono: serve attendere la scossa solo se il sensore manda davvero dati (PC: mai bloccato)', () => {
  const store = { sq_scossa_dadi: '1' };
  const { D3, emetti, lin, avanza } = ambienteSensore({ localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } } });
  assert.equal(D3.scossaAttiva(), true);
  assert.equal(D3.deveAspettareScossa(), false); // nessun dato dal sensore: niente attesa
  emetti(lin(0.1));
  assert.equal(D3.deveAspettareScossa(), true);
  avanza(5000);                                   // il sensore tace (pagina in pausa, permesso perso)
  assert.equal(D3.deveAspettareScossa(), false);
  D3.impostaScossa(false);
  emetti(lin(0.1));
  assert.equal(D3.deveAspettareScossa(), false);
});

test('scossa telefono: attivare l\'opzione su un PC senza sensore risponde «non disponibile»', async () => {
  const { D3, avanza } = ambienteSensore();
  let esito = null;
  D3.chiediPermessoScossa().then((v) => { esito = v; });
  await flush();
  avanza(2000);
  await flush();
  assert.equal(esito, false);
});

test('scossa telefono: su telefono con sensore attivo il permesso risulta concesso; su iOS chiede il permesso', async () => {
  const chiamate = [];
  const DME = function () {};
  DME.requestPermission = () => { chiamate.push(1); return Promise.resolve('granted'); };
  const { D3, emetti, lin } = ambienteSensore({ DeviceMotionEvent: DME });
  let esito = null;
  D3.chiediPermessoScossa().then((v) => { esito = v; });
  assert.equal(chiamate.length, 1); // chiamato subito, dentro il tocco
  await flush();
  emetti(lin(0.2), 50);
  await flush();
  assert.equal(esito, true);
});

test('scossa telefono: su iOS dopo un ricaricamento il primo tocco rinnova il permesso', async () => {
  const store = { sq_scossa_dadi: '1' };
  const chiamate = [];
  const DME = function () {};
  DME.requestPermission = () => { chiamate.push(1); return Promise.resolve('granted'); };
  const docAsc = [];
  const document = { addEventListener: (t, f, o) => docAsc.push({ t, f, o }), removeEventListener: (t, f) => { const i = docAsc.findIndex((x) => x.f === f); if (i >= 0) docAsc.splice(i, 1); } };
  ambienteSensore({ DeviceMotionEvent: DME, document, localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem() {} } });
  const tocco = docAsc.find((x) => x.t === 'click');
  assert.ok(tocco, 'ascolta il primo tocco');
  assert.equal(tocco.o && tocco.o.capture, true);
  tocco.f();
  assert.equal(chiamate.length, 1);
  await flush();
  assert.equal(docAsc.some((x) => x.t === 'click'), false); // una volta sola
});

test('solo3d con Scuoti ON ma sensore muto: lancia subito senza bloccare il tiro', async () => {
  const lanci = [];
  class FakeDB { async initialize() {} clearDice() {} roll(n) { lanci.push(n); return Promise.resolve(true); } }
  const creaEl = (tag) => ({ tag, id: '', style: {}, innerHTML: '', children: [], parentNode: null, listeners: {}, attrs: {},
    classList: { s: new Set(), add(c) { this.s.add(c); }, remove(c) { this.s.delete(c); }, contains(c) { return this.s.has(c); } },
    setAttribute(k, v) { this.attrs[k] = v; }, appendChild(c) { c.parentNode = this; this.children.push(c); return c; },
    removeChild(c) { this.children = this.children.filter((x) => x !== c); c.parentNode = null; return c; },
    addEventListener(t, f) { this.listeners[t] = f; }, querySelector() { return null; }, querySelectorAll() { return []; } });
  const body = creaEl('body');
  const { D3 } = ambienteSensore({ WebGLRenderingContext: function () {}, 'dice-box-threejs': FakeDB,
    document: { body, createElement: creaEl, getElementById: (id) => body.children.find((c) => c.id === id) || null, addEventListener() {} } });
  D3.impostaScossa(true);
  D3.mostraTiri([att(1, { da: 'pg', a: 'm1' })]);
  const carta = body.children.find((c) => c.id === 'tiro5e').children[0];
  assert.equal(carta.classList.contains('attesa-scossa'), false);
  assert.doesNotMatch(carta.innerHTML, /Scuoti il telefono/);
  await flush(12);
  assert.equal(lanci.length, 1);
});

test('scossa telefono: opzione attivabile/disattivabile e salvata in localStorage', () => {
  const store = {};
  const ctx = {
    Math,
    matchMedia: () => ({ matches: false }),
    localStorage: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); }
    }
  };
  ctx.globalThis = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/dado3d.js'), 'utf8'), ctx);
  const D3 = ctx.SQ_DADO3D;
  assert.equal(D3.scossaAttiva(), false);
  assert.equal(D3.impostaScossa(true), true);
  assert.equal(D3.scossaAttiva(), true);
  assert.equal(store.sq_scossa_dadi, '1');
  assert.equal(D3.impostaScossa(false), false);
  assert.equal(D3.scossaAttiva(), false);
  assert.equal(store.sq_scossa_dadi, '0');
});

test('solo3d con Scuoti ON: attende la scossa prima di lanciare, mostra prompt e contatore, lancia una sola volta', async () => {
  const lanci = [];
  let risolviRoll = null;
  class FakeDB {
    async initialize() {}
    clearDice() {}
    roll(not) { lanci.push(not); return new Promise((res) => { risolviRoll = res; }); }
  }
  const creaEl = (tag) => ({
    tag, id: '', style: {}, innerHTML: '', children: [], parentNode: null, listeners: {}, attrs: {},
    classList: { s: new Set(), add(c) { this.s.add(c); }, remove(c) { this.s.delete(c); }, contains(c) { return this.s.has(c); } },
    setAttribute(k, v) { this.attrs[k] = v; },
    appendChild(c) { c.parentNode = this; this.children.push(c); return c; },
    removeChild(c) { this.children = this.children.filter((x) => x !== c); c.parentNode = null; return c; },
    addEventListener(t, f) { this.listeners[t] = f; },
    querySelector() { return null; },
    querySelectorAll() { return []; }
  });
  const body = creaEl('body');
  const vibrazioni = [];
  const { D3, emetti, lin, asc } = ambienteSensore({
    WebGLRenderingContext: function () {},
    'dice-box-threejs': FakeDB,
    navigator: { vibrate: (ms) => vibrazioni.push(ms) },
    document: { body, createElement: creaEl, getElementById: (id) => body.children.find((c) => c.id === id) || null, addEventListener() {} }
  });
  D3.impostaScossa(true);
  emetti(lin(0.1)); // il sensore manda dati
  const senzaCarta = asc.size;
  D3.mostraTiri([att(1, { da: 'pg', a: 'm1' }), att(2, { da: 'pg', a: 'm2' })], { nome: (id) => ({ pg: 'Kael', m1: 'Ratto A', m2: 'Ratto B' }[id]) });
  const carta = body.children.find((c) => c.id === 'tiro5e').children[0];
  assert.equal(carta.classList.contains('attesa-scossa'), true);
  assert.match(carta.innerHTML, /Scuoti il telefono per lanciare/);
  assert.match(carta.innerHTML, /Lancia ora/);
  assert.match(carta.innerHTML, /1 \/ 2/);
  assert.match(carta.innerHTML, /Kael attacca Ratto A/);
  assert.equal(lanci.length, 0); // NON parte finché non scuoti!

  // scossa avanti-indietro: lancia UNA sola volta, vibra per conferma, non salta al tiro 2
  emetti(lin(0), 400); emetti(lin(18)); emetti(lin(2), 60); emetti(lin(-17), 60);
  await flush(12);
  assert.equal(lanci.length, 1);
  assert.equal(vibrazioni.length, 1);
  assert.equal(asc.size, senzaCarta); // ascoltatore della carta rimosso
  emetti(lin(18), 1200); emetti(lin(2), 60); emetti(lin(-17), 60);
  await flush(12);
  assert.equal(lanci.length, 1); // una seconda scossa NON rilancia
  assert.equal(carta.classList.contains('attesa-scossa'), false);
  // Click durante il rotolamento NON salta il tiro
  carta.listeners.click();
  assert.equal(D3.tiriMostrati, 1);
  risolviRoll(true);
  await flush(8);
  assert.equal(carta.classList.contains('fermo'), true);
  // Click dopo atterraggio passa al secondo tiro
  carta.listeners.click();
  assert.equal(D3.tiriMostrati, 2);
});

test('solo3d: il tiro di un mostro parte da solo e passa al successivo senza tocchi', async () => {
  let risolviRoll = null;
  class FakeDB { async initialize() {} clearDice() {} roll() { return new Promise((res) => { risolviRoll = res; }); } }
  const creaEl = (tag) => ({
    tag, id: '', style: {}, innerHTML: '', children: [], parentNode: null, listeners: {}, attrs: {},
    classList: { s: new Set(), add(c) { this.s.add(c); }, remove(c) { this.s.delete(c); }, contains(c) { return this.s.has(c); } },
    setAttribute(k, v) { this.attrs[k] = v; },
    appendChild(c) { c.parentNode = this; this.children.push(c); return c; },
    removeChild(c) { this.children = this.children.filter((x) => x !== c); c.parentNode = null; return c; },
    addEventListener(t, f) { this.listeners[t] = f; }, querySelector() { return null; }, querySelectorAll() { return []; }
  });
  const body = creaEl('body');
  let ora = 0, timer = [], idT = 0;
  const ctx = {
    Math, Date: { now: () => ora }, WebGLRenderingContext: function () {}, 'dice-box-threejs': FakeDB,
    matchMedia: () => ({ matches: false }),
    document: { body, createElement: creaEl, getElementById: (id) => body.children.find((c) => c.id === id) || null },
    setTimeout: (f, ms) => { timer.push({ id: ++idT, t: ora + ms, f }); return idT; },
    clearTimeout: (id) => { timer = timer.filter((x) => x.id !== id); }
  };
  ctx.globalThis = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/dado3d.js'), 'utf8'), ctx);
  const D3 = ctx.SQ_DADO3D;
  D3.mostraTiri([att(1, { a: 'p1', da: 'm1' }), att(2, { a: 'p1', da: 'm2' })], { automatico: (orig) => /^m/.test(orig.da) });
  for (let i = 0; i < 6 && !risolviRoll; i++) await Promise.resolve();
  assert.ok(risolviRoll, 'il dado del mostro parte senza tocco');
  risolviRoll(true); risolviRoll = null;
  for (let i = 0; i < 6; i++) await Promise.resolve();
  ora += D3.AUTO_AVANTI_MS;
  for (const t of timer.filter((x) => x.t <= ora)) t.f();
  assert.equal(D3.tiriMostrati, 2, 'passa al secondo tiro da solo');
});

test('tavolo affollato: i tiri che non sono tuoi durano meno di un secondo, il tuo no', () => {
  const D3 = carica();
  assert.ok(D3.durataTiro(1, true).totale <= 1000);
  assert.equal(D3.durataTiro(1, false).totale, D3.TIRO_MS.totale);
  assert.ok(D3.durataTiro(1, true).rotazione < D3.durataTiro(1, true).totale - D3.durataTiro(1, true).uscita);
});

/* Video di Pietro del 24 dic: figure una sopra l'altra e attacchi che sembrano non partire */
const ped = (id, x, y, extra = {}) => ({ id, tipo: 'mostro', nome: id, x, y, hp: 5, ...extra });
test('pedineInCampo: il caduto resta in piedi solo finché il suo tiro è sospeso', () => {
  const D3 = carica(), prima = [ped('m1', 2, 2), ped('m2', 3, 3)];
  assert.deepEqual([...D3.pedineInCampo([], prima, (id) => id === 'm1')].map((p) => p.id), ['m1']);
  assert.equal(D3.pedineInCampo([], prima, () => false).length, 0);
});
test('pedineInCampo: mai due figure nella stessa casella', () => {
  const D3 = carica();
  const eroe = ped('p1', 2, 2, { tipo: 'pg' });
  assert.deepEqual([...D3.pedineInCampo([eroe], [ped('m1', 2, 2)], () => true)].map((p) => p.id), ['p1'], 'eroe sulla casella del caduto');
  assert.deepEqual([...D3.pedineInCampo([ped('m2', 2, 2)], [ped('m1', 2, 2)], () => true)].map((p) => p.id), ['m2'], 'nemico sulla casella del caduto');
  assert.equal(D3.pedineInCampo([], [ped('m1', 2, 2), ped('m2', 2, 2)], () => true).length, 1, 'due caduti');
});
test('pedineInCampo: la Vita resta quella di prima solo per chi aspetta il dado', () => {
  const D3 = carica(), v = D3.pedineInCampo([ped('a', 0, 0, { hp: 1 }), ped('b', 1, 1, { hp: 1 })], [ped('a', 0, 0), ped('b', 1, 1)], (id) => id === 'a');
  assert.deepEqual([...v].map((p) => p.hp), [5, 1]);
});
test('coda: attaccando mentre i nemici tirano ancora, il tuo dado parte subito e i loro numeri si vedono lo stesso', () => {
  const { D3 } = caricaConDom();
  const visti = [], opz = { automatico: (o) => /^m/.test(o.da), onAtterra: (m, o) => visti.push(o.id) };
  D3.mostraTiri([att(1, { da: 'm1' }), att(2, { da: 'm2' }), att(3, { da: 'm3' })], opz);
  D3.mostraTiri([att(4, { da: 'pg', a: 'm1' })], opz);
  assert.deepEqual(visti, [1, 2, 3]);
  assert.equal(D3.inCoda(), 1);
  assert.deepEqual([...D3.sospesi()].map((o) => o.id), [4]);
});
test('6 e 9 hanno la barretta sotto, nel dado fisico e in quello di riserva', () => {
  const lib = fs.readFileSync(path.join(__dirname, '../lib/dice-box-threejs.umd.js'), 'utf8');
  assert.match(lib, /\(q=="6"\|\|q=="9"\)&&\(f\.fillRect/);
  assert.match(fs.readFileSync(path.join(__dirname, '../js/dado3d.js'), 'utf8'), /num===6\|\|num===9\)ctx\.fillRect/);
});

/* Pietro, 25 dic: «quando i nemici attaccano e va a segno, perdono loro danno e non io» */
test('tiro di un nemico: a parole chi attacca e chi perde Vita', () => {
  const D3 = carica(), nome = (id) => ({ m1: 'Harkul', p1: 'Borin' })[id], lato = (id) => (id === 'p1' ? 'pg' : 'mostri');
  const m = D3.modelloTiro({ tipo: 'colpo', da: 'm1', a: 'p1', inflitti: 3, colpito: true, tiro: { valore: 13, mod: 2, totale: 15, contro: 14 } }, nome, lato);
  assert.equal(m.frase, 'Harkul attacca Borin');
  assert.equal(m.subisce, 'Borin perde 3 Sangue');
  assert.equal(m.nemico, true);
  assert.equal(D3.modelloTiro({ tipo: 'mancato', da: 'p1', a: 'm1', colpito: false, tiro: { valore: 3 } }, nome, lato).nemico, false);
});
test('col numero grande il colpo sulla mappa aspetta che si tolga, una volta sola, e chi salta la carta lo vede subito', async () => {
  for (const salta of [false, true]) {
    const { D3, ctx, avanza } = caricaConDom();
    let fine = null;
    let tolto = 0;
    ctx.SQ_ESITO_V4 = { daModello: (m) => m, togli: () => { tolto++; }, mostra: (m, o) => { fine = o.fine; return true; } };
    const visti = [];
    D3.mostraTiri([att(1, { da: 'm1', a: 'p1' })], { automatico: () => true, onAtterra: (m, o) => visti.push(o.id) });
    avanza(D3.TIRO_MS.rotazione);
    assert.deepEqual(visti, []);
    assert.equal(D3.sospesi().length, 1, 'la Vita resta quella di prima');
    if (salta) D3.mostraTiri([att(2, { da: 'pg', a: 'm1' })], { automatico: () => false }); else fine();
    assert.deepEqual(visti, [1]);
    if (salta) assert.equal(tolto, 1, 'saltando la carta si toglie anche il numero grande');
    fine(); avanza(D3.VELO_MS);
    assert.deepEqual(visti, [1]);
  }
});
