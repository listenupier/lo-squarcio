const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('../js/fascia-gruppo5e.js');

test('fascia: PF scritti «PF/PFmax», mai sotto zero né sopra il massimo', () => {
  assert.equal(F.formattaPf(7, 14), '7/14');
  assert.equal(F.formattaPf(-3, 14), '0/14');
  assert.equal(F.formattaPf(20, 14), '14/14');
  assert.equal(F.formattaPf(undefined, 10), '0/10');
});

test('fascia: soglie, sotto il 30% è basso, a 0 o caduto è a terra', () => {
  assert.equal(F.statoPf(14, 14), 'ok');
  assert.equal(F.statoPf(5, 14), 'ok'); // 35%
  assert.equal(F.statoPf(3, 10), 'ok'); // 30% esatto: non ancora basso
  assert.equal(F.statoPf(2, 10), 'basso');
  assert.equal(F.statoPf(0, 10), 'terra');
  assert.equal(F.statoPf(4, 10, 'morente'), 'terra');
  assert.equal(F.quota(5, 0), 0);
});

test('fascia: membri nell\'ordine d\'iniziativa, PF dalla pedina, CA e caduti dalla creatura', () => {
  const sc = {
    ordine: ['m1', 'p2', 'p1'],
    creature: {
      p1: { id: 'p1', lato: 'pg', nome: 'Il Muro', hp: 14, hpMax: 14, ca: 17 },
      m1: { id: 'm1', lato: 'mostri', nome: 'Sodd', hp: 9, hpMax: 9, ca: 12 },
      p2: { id: 'p2', lato: 'pg', nome: "L'Ombra", hp: 10, hpMax: 10, ca: 14 },
      p3: { id: 'p3', lato: 'pg', nome: 'Caduto', hp: 0, hpMax: 8, ca: 11, stato: 'morto' }
    }
  };
  const v = { pedine: [
    { id: 'p1', tipo: 'pg', nome: 'Il Muro', hp: 9, hpMax: 14 },
    { id: 'p2', tipo: 'pg', nome: "L'Ombra", hp: 2, hpMax: 10, turno: true },
    { id: 'm1', tipo: 'mostro', nome: 'Sodd', hp: 9, hpMax: 9 }
  ] };
  const m = F.membri(v, sc);
  assert.deepEqual(m.map((x) => x.id), ['p2', 'p1', 'p3']);
  assert.deepEqual(m.map((x) => x.pf), ['2/10', '9/14', '0/8']);
  assert.deepEqual(m.map((x) => x.stato), ['basso', 'ok', 'terra']);
  assert.deepEqual(m.map((x) => x.ca), [14, 17, 11]);
  assert.equal(m[0].turno, true);
  assert.deepEqual(F.membri(null, null), []);
});

test('fascia: cali dei PF rispetto a prima, e la pulsazione solo entrando sotto il 30%', () => {
  const ora = [{ id: 'a', hp: 4 }, { id: 'b', hp: 10 }, { id: 'c', hp: 3 }];
  assert.deepEqual(F.cali({ a: 9, b: 8 }, ora), [{ id: 'a', da: 9, a: 4 }]);
  assert.deepEqual(F.cali(null, ora), []);
  assert.equal(F.entraInBasso('ok', 'basso'), true);
  assert.equal(F.entraInBasso('basso', 'basso'), false);
  assert.equal(F.entraInBasso(undefined, 'basso'), false);
  assert.equal(F.entraInBasso('ok', 'terra'), false);
});

test('fascia: tempi di ritardo e tremolio come richiesti', () => {
  assert.equal(F.RITARDO_PERSO_MS, 250);
  assert.equal(F.TREMA_MS, 120);
  assert.equal(F.SOGLIA_BASSA, 0.3);
});

test('separaAzioni: incantesimi, rialzati e liberati restano prioritari; le 6 manovre reali di scontro5e-demo vanno in manovre', () => {
  assert.equal(typeof F.separaAzioni, 'function');
  const azioni = [
    { k: 'inc:dardo', n: 'Dardo di fuoco', ok: true },
    { k: 'rialzati', n: 'Rialzati', ok: true },
    { k: 'liberati', n: 'Liberati', ok: true },
    { k: 'afferra', n: 'Afferra', ok: true },
    { k: 'spingi_via', n: 'Spingi via', ok: true },
    { k: 'spingi_giu', n: 'Butta a terra', ok: true },
    { k: 'aiuto', n: 'Aiuta', ok: true },
    { k: 'nascondi', n: 'Nascondi', ok: true },
    { k: 'prepara', n: 'Prepara', ok: true }
  ];
  const { prioritarie, manovre } = F.separaAzioni(azioni);
  assert.deepEqual(prioritarie.map((a) => a.k), ['inc:dardo', 'rialzati', 'liberati']);
  assert.deepEqual(manovre.map((a) => a.k), ['afferra', 'spingi_via', 'spingi_giu', 'aiuto', 'nascondi', 'prepara']);
});

test('fascia: montaggio in-flusso dentro opz.contenitore regge 8 personaggi senza appendere al body', () => {
  const mkEl = (tag) => {
    const el = {
      tagName: tag.toUpperCase(), id: '', dataset: {}, style: {}, children: [], attrs: {},
      classList: {
        _s: new Set(),
        add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); },
        toggle(c, on) { if (on) this._s.add(c); else this._s.delete(c); },
        contains(c) { return this._s.has(c); }
      },
      setAttribute(k, v) { this.attrs[k] = v; },
      addEventListener() {},
      appendChild(ch) { ch.parentNode = this; this.children.push(ch); return ch; },
      insertBefore(ch, ref) {
        if (ch.parentNode && ch.parentNode.children) {
          const idx = ch.parentNode.children.indexOf(ch);
          if (idx >= 0) ch.parentNode.children.splice(idx, 1);
        }
        ch.parentNode = this;
        const i = ref ? this.children.indexOf(ref) : -1;
        if (i >= 0) this.children.splice(i, 0, ch); else this.children.push(ch);
        return ch;
      },
      remove() {
        if (this.parentNode && this.parentNode.children) {
          const i = this.parentNode.children.indexOf(this);
          if (i >= 0) this.parentNode.children.splice(i, 1);
        }
        this.parentNode = null;
      },
      querySelector() {
        return { textContent: '', style: {}, classList: { add() {}, remove() {}, toggle() {} } };
      }
    };
    return el;
  };
  const body = mkEl('body');
  const slot = mkEl('div');
  const vm = require('node:vm');
  const fs = require('node:fs');
  const path = require('node:path');
  const ctx = {
    document: { body, createElement: mkEl },
    matchMedia: () => ({ matches: true }),
    setTimeout, clearTimeout
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/fascia-gruppo5e.js'), 'utf8'), ctx);
  const creature = {};
  const pedine = [];
  for (let i = 1; i <= 8; i++) {
    creature['p' + i] = { id: 'p' + i, lato: 'pg', nome: 'PG' + i, hp: 10, hpMax: 10, ca: 14 };
    pedine.push({ id: 'p' + i, tipo: 'pg', nome: 'PG' + i, hp: 10, hpMax: 10, turno: i === 1 });
  }
  ctx.SQ_FASCIA5E.aggiorna({ pedine }, { ordine: Object.keys(creature), creature }, { contenitore: slot });
  assert.equal(slot.children.length, 1);
  assert.equal(body.children.length, 0);
  assert.equal(slot.children[0].classList.contains('in-flusso'), true);
  assert.equal(slot.children[0].children.length, 8);
});
