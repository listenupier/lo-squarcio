# Baratro D&D 5e Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trasformare *I Nomi nella Lumite* in una campagna D&D 5e completa (Lv 1–12) con razze classiche D&D, tabellone tattico 2.5D/3D (Three.js) per mobile e desktop, database mappe randomizzato, tutorial guidato per principianti e Master IA (Gemini API) con fallback offline, restando 100% compatibile con la sceneggiatura in corso di riscrittura da parte di Claude.

**Architecture:** Architettura client-side statica su GitHub Pages con sincronizzazione P2P (PeerJS, host = fonte di verità). Il motore `js/dnd5e/rules5e.js` è l'unico responsabile della matematica 5e, della griglia e dello stato; `js/dnd5e/bridge.js` collega i file narrativi di Claude (`js/content/`) senza modificarli; `js/board3d.js` renderizza il tavolo 2.5D/3D on-demand in Three.js; `js/ai-gm.js` chiama Gemini API con output JSON vincolato e ripiega automaticamente sul regista procedurale se manca la chiave API.

**Tech Stack:** Vanilla JS (UMD/ES compatibile con `node --test` e browser), Three.js vendored (`lib/three.min.js`), PeerJS 1.5.4 (esistente), Gemini REST API (`generativelanguage.googleapis.com`), Node.js test runner (`node --test`).

**Spec:**
- `docs/superpowers/specs/2026-12-10-baratro-dnd5e-design.md`
- `docs/superpowers/specs/2026-12-10-baratro-dnd5e-tables.md`

## Global Constraints

- Hosting statico puro su GitHub Pages (`listenupier/lo-squarcio`): nessun backend obbligatorio, nessuna chiave API committata nel repo (la chiave Gemini vive solo in `localStorage` dell'host).
- Compatibilità test: tutti i moduli di logica (`data5e.js`, `rules5e.js`, `bridge.js`, `mapgen.js`, `ai-gm.js`) devono girare sia in browser che in Node (`node --test`).
- **Non modificare `js/content/*` né `docs/storia/bibbia.md`** durante questi task per evitare conflitti con la riscrittura narrativa di Claude: l'integrazione passa da `js/dnd5e/bridge.js`.
- Stile visivo: preservare la palette manga a inchiostro (`#170f0a`, `#e8e0cb`, `#a3141c`, `#cfe8d8`) e gli asset già presenti in `art/`.
- Performance mobile: Three.js deve usare `pixelRatio <= 2`, `antialias: false` su mobile, nessuna `shadowMap` dinamica pesante, e **render-on-demand** (zero loop continuo a tavolo fermo).

## Review Focus

1. **Vantaggio e Svantaggio simultanei**: se un PG ha sia Vantaggio che Svantaggio (anche da più fonti), si annullano sempre a tiro normale (`1d20`), mai accumulati — testato in Task 2.
2. **Scurovisione nel Buio d'Eco (Strati 10–12)**: un Nano/Elfo/Tiefling senza fonte di lumite negli strati 10–12 è comunque Accecato e prende +1 Eco — testato in Task 2.
3. **Output malformato o mancante dal Master IA**: se Gemini restituisce JSON invalido, campi fuori schema, HP inventati o errore 429/rete, `ai-gm.js` deve scartare la risposta e attivare il fallback procedurale senza bloccare il turno — testato in Task 6.
4. **Seed deterministico delle mappe in P2P**: host e client che ricevono lo stesso `{strato, seed}` devono generare la stessa identica griglia, muri e spawn point — testato in Task 4.
5. **Prove legacy di Claude (`FOR`/`AGI`/`MEN`)**: qualsiasi scena scritta da Claude con il vecchio schema deve risolversi senza eccezioni tramite `bridge.js` usando i modificatori 5e corretti — testato in Task 3.

---

### Task 1: Database D&D 5e Modulare (`js/dnd5e/data5e.js`)

**Files:**
- Create: `js/dnd5e/data5e.js`
- Test: `test/dnd5e.data.test.js`

**Interfaces:**
- Consumes: nulla (modulo dati puro).
- Produces: `SQ_DND5E` (globale browser / `module.exports`) con `{ RAZZE, CLASSI, ABILITA, CONDIZIONI, ARMI, ARMATURE, INCANTESIMI, ARCHETIPI, ECO_FOLLIA_BREVE, ECO_FOLLIA_LUNGA, SEMI_PAURA, STRATI_LUCE, XP_LIVELLI }`.

- [ ] **Step 1: Write the failing test**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const D5 = require('../js/dnd5e/data5e.js');

test('data5e espone 9 razze classiche, 12 classi mappate su emblemi art/ e 5 archetipi', () => {
  assert.equal(Object.keys(D5.RAZZE).length, 9);
  assert.equal(Object.keys(D5.CLASSI).length, 12);
  assert.equal(D5.ARCHETIPI.length, 5);
  assert.equal(Object.keys(D5.CONDIZIONI).length, 14);
  assert.equal(Object.keys(D5.ABILITA).length, 18);
  assert.equal(D5.STRATI_LUCE.length, 12);
  for (const c of Object.values(D5.CLASSI)) {
    assert.ok(c.emblema && c.emblema.startsWith('em_'));
    assert.ok([6, 8, 10, 12].includes(c.dv));
  }
  for (const a of D5.ARCHETIPI) {
    assert.ok(D5.RAZZE[a.razza], `razza mancante: ${a.razza}`);
    assert.ok(D5.CLASSI[a.classe], `classe mancante: ${a.classe}`);
  }
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test test/dnd5e.data.test.js`
Expected: FAIL with `Cannot find module '../js/dnd5e/data5e.js'`

- [ ] **Step 3: Implement `js/dnd5e/data5e.js`**

Popola `SQ_DND5E` con i dati esatti definiti in `docs/superpowers/specs/2026-12-10-baratro-dnd5e-tables.md`:
- `RAZZE`: `umano`, `nano`, `elfo`, `halfling`, `tiefling`, `orco`, `gnomo`, `dragonide`, `mezzelfo` (con `nome`, `ruoloOrlo`, `vel: 6`, `scurovisione: 0|18`, `tratti[]`, `skinDefault`).
- `CLASSI`: `guerriero`, `barbaro`, `ladro`, `ranger`, `chierico`, `paladino`, `mago`, `stregone`, `warlock`, `bardo`, `druido`, `monaco` (con `nome`, `gilda`, `emblema`, `dv`, `statPri`, `ts[]`, `abilitaScelta`, `incantatore`, `privilegiLv1_12`).
- `ABILITA` (18 con stat associata), `CONDIZIONI` (14 SRD 5.2), `ARMI`, `ARMATURE`, `INCANTESIMI` (almeno 30 core Lv 0–6), `ARCHETIPI` (i 5 consigliati), `ECO_FOLLIA_BREVE` (6), `ECO_FOLLIA_LUNGA` (6), `SEMI_PAURA` (6), `STRATI_LUCE` (12), `XP_LIVELLI` (array lunghezza 12).

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test test/dnd5e.data.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add js/dnd5e/data5e.js test/dnd5e.data.test.js
git commit -m "feat(dnd5e): aggiungi database modulare 5e (razze, classi, condizioni, tabelle)"
```

---

### Task 2: Motore Regole D&D 5e + Dark Fantasy (`js/dnd5e/rules5e.js`)

**Files:**
- Create: `js/dnd5e/rules5e.js`
- Test: `test/dnd5e.rules.test.js`

**Interfaces:**
- Consumes: `SQ_DND5E` (`js/dnd5e/data5e.js`).
- Produces: `SQ_RULES5E` con:
  - `mod(val) -> number`
  - `pb(lvl) -> number`
  - `creaPg({id, owner, nome, razza, classe, stats, competenze, semePaura}) -> Pg5e`
  - `creaDaArchetipo(archetipoId, {id, owner, nome}) -> Pg5e`
  - `calcolaCA(pg) -> number`
  - `hpMax(pg) -> number`
  - `tiraD20({vantaggio, svantaggio, sfinimento, bonus, rng}) -> {dadi, scelto, tot, crit, fumble}`
  - `provaAbilita(pg, abilitaId, cd, opts) -> EsitoProva`
  - `tiroSalvezza(pg, stat, cd, opts) -> EsitoProva`
  - `applicaEco(pg, delta, opts) -> {eco, cicatrice, follia, smarrito}`
  - `verificaLuceStrato(pg, stratoIdx, haLumite, haTorcia) -> {accecato, svantaggioPercezione, ecoExtra}`
  - `riposoBreve(pg, dadiVitaSpesi) -> {curati, ecoRimossa}`
  - `riposoLungo(pg, {haRazione, luogoSicuro}) -> {ok, motivo?}`
  - `tsMorte(pg, rng) -> {stato, successi, fallimenti, rialzato}`

- [ ] **Step 1: Write the failing test**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const R5 = require('../js/dnd5e/rules5e.js');

test('vantaggio e svantaggio simultanei si annullano e sfinimento applica -2*livello', () => {
  let calls = 0;
  const rng = () => { calls++; return 0.5; }; // d20 -> 11
  const res = R5.tiraD20({ vantaggio: true, svantaggio: true, sfinimento: 2, bonus: 3, rng });
  assert.equal(calls, 1);
  assert.equal(res.tot, 11 + 3 - 4);
});

test('scurovisione non funziona nel Buio dEco (strati 10-12) senza lumite', () => {
  const nano = R5.creaDaArchetipo('muro', { id: 'p1', owner: 'd1', nome: 'Toro' });
  const strato7 = R5.verificaLuceStrato(nano, 6, false, false);
  assert.equal(strato7.accecato, false);
  assert.equal(strato7.svantaggioPercezione, true);
  const strato11 = R5.verificaLuceStrato(nano, 10, false, false);
  assert.equal(strato11.accecato, true);
  assert.equal(strato11.ecoExtra, 1);
  const strato11ConLumite = R5.verificaLuceStrato(nano, 10, true, false);
  assert.equal(strato11ConLumite.accecato, false);
  assert.equal(strato11ConLumite.ecoExtra, 0);
});

test('Eco attiva Follia Breve a 4, Follia Lunga + cicatrice a 7, Smarrito a 10', () => {
  const pg = R5.creaDaArchetipo('corda', { id: 'p2', owner: 'd1', nome: 'Nessa' });
  const r4 = R5.applicaEco(pg, 4, { rng: () => 0 });
  assert.ok(r4.follia && r4.follia.tipo === 'breve');
  const r7 = R5.applicaEco(pg, 3, { rng: () => 0 });
  assert.ok(r7.follia && r7.follia.tipo === 'lunga');
  assert.equal(pg.cicatrice, 1);
  const r10 = R5.applicaEco(pg, 3, { rng: () => 0 });
  assert.equal(r10.smarrito, true);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test test/dnd5e.rules.test.js`
Expected: FAIL with `Cannot find module '../js/dnd5e/rules5e.js'`

- [ ] **Step 3: Implement `js/dnd5e/rules5e.js`**

Implementa tutte le firme dell'interfaccia usando le formule esatte di `docs/superpowers/specs/2026-12-10-baratro-dnd5e-tables.md` (sezioni 2, 3, 4). Includi la gestione del turno di combattimento su griglia (distanza Chebyshev `max(|dx|,|dy|)`, portata 1 quadretto mischia / gittata arma, attacco d'opportunità, condizioni).

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test test/dnd5e.rules.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add js/dnd5e/rules5e.js test/dnd5e.rules.test.js
git commit -m "feat(dnd5e): implementa motore regole 5e, Eco/Follia e luce dei 12 strati"
```

---

### Task 3: Adattatore di Compatibilità con Sceneggiatura Claude (`js/dnd5e/bridge.js`)

**Files:**
- Create: `js/dnd5e/bridge.js`
- Test: `test/dnd5e.bridge.test.js`

**Interfaces:**
- Consumes: `SQ_RULES5E` (`js/dnd5e/rules5e.js`), `SQ_DND5E` (`js/dnd5e/data5e.js`).
- Produces: `SQ_BRIDGE5E` con:
  - `mappaProvaLegacy({stat, cd}, contestoTesto) -> {stat5e, abilita, cd}`
  - `risolviProvaScena(pg, provaLegacy, contestoTesto, opts) -> EsitoProva`
  - `convertiMostroLegacy(mostroData, stratoIdx) -> Statblock5e`

- [ ] **Step 1: Write the failing test**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../js/dnd5e/bridge.js');
const R5 = require('../js/dnd5e/rules5e.js');

test('traduce prove legacy FOR/AGI/MEN di Claude in prove D&D 5e senza errori', () => {
  assert.equal(B.mappaProvaLegacy({ stat: 'FOR', cd: 12 }, 'Sfonda la porta').abilita, 'atletica');
  assert.equal(B.mappaProvaLegacy({ stat: 'AGI', cd: 13 }, 'Muoviti in silenzio').abilita, 'furtivita');
  assert.equal(B.mappaProvaLegacy({ stat: 'MEN', cd: 14 }, 'Ascolta i sussurri').abilita, 'percezione');
  const pg = R5.creaDaArchetipo('ombra', { id: 'p3', owner: 'd1', nome: 'Ivo' });
  const esito = B.risolviProvaScena(pg, { stat: 'AGI', cd: 12 }, 'Salta il crepaccio', { rng: () => 0.7 });
  assert.equal(typeof esito.ok, 'boolean');
  assert.equal(typeof esito.tot, 'number');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test test/dnd5e.bridge.test.js`
Expected: FAIL with `Cannot find module '../js/dnd5e/bridge.js'`

- [ ] **Step 3: Implement `js/dnd5e/bridge.js`**

Mappa `FOR` → `atletica` (`FOR`), `AGI` → `furtivita`/`acrobazia` (`DES`) in base a parole chiave del contesto, `MEN` → `percezione`/`indagare`/`persuasione`/`religione` (`SAG`/`INT`/`CAR`). Converti anche gli oggetti `MOSTRI` di `js/data.js` in statblock 5e completi (6 stat, CA, PF, velocità, attacchi, CR) per riutilizzare tutti i 25 mostri esistenti e i relativi artwork `art/m_*.webp`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test test/dnd5e.bridge.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add js/dnd5e/bridge.js test/dnd5e.bridge.test.js
git commit -m "feat(dnd5e): aggiungi bridge di compatibilità per scene e mostri legacy di Claude"
```

---

### Task 4: Database Mappe, Import `.dd2vtt` e Generatore Procedurale (`js/mapgen.js`)

**Files:**
- Create: `js/mapgen.js`
- Create: `data/maps/manifest.json`
- Test: `test/mapgen.test.js`

**Interfaces:**
- Consumes: nulla (PRNG deterministico Mulberry32 integrato).
- Produces: `SQ_MAPGEN` con:
  - `generaStanza({strato, seed, cols, rows}) -> MappaTattica`
  - `parseDD2VTT(jsonObj, meta) -> MappaTattica`
  - `calcolaVisibilita(mappa, originiLuce) -> Uint8Array` *(0=buio, 1=penombra, 2=chiara)*
  - `scegliMappa(manifest, strato, seed) -> MappaTattica`

- [ ] **Step 1: Write the failing test**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const MG = require('../js/mapgen.js');

test('generaStanza è deterministica a parità di seed e produce spawn validi su celle calpestabili', () => {
  const m1 = MG.generaStanza({ strato: 0, seed: 4242, cols: 14, rows: 10 });
  const m2 = MG.generaStanza({ strato: 0, seed: 4242, cols: 14, rows: 10 });
  assert.deepEqual(m1, m2);
  assert.ok(m1.spawnPg.length >= 4);
  assert.ok(m1.spawnMostri.length >= 3);
  for (const s of [...m1.spawnPg, ...m1.spawnMostri]) {
    assert.equal(m1.celle[s.y][s.x], 0, 'spawn su muro!');
  }
});

test('parseDD2VTT importa griglia, muri e luci da formato Universal VTT', () => {
  const sample = {
    resolution: { map_size: { x: 10, y: 8 }, pixels_per_grid: 70 },
    line_of_sight: [[{ x: 2, y: 2 }, { x: 5, y: 2 }]],
    lights: [{ position: { x: 3, y: 3 }, range: 4 }]
  };
  const m = MG.parseDD2VTT(sample, { id: 'test_vtt', strati: [0] });
  assert.equal(m.cols, 10);
  assert.equal(m.rows, 8);
  assert.equal(m.muri.length, 1);
  assert.equal(m.luci.length, 1);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test test/mapgen.test.js`
Expected: FAIL with `Cannot find module '../js/mapgen.js'`

- [ ] **Step 3: Implement `js/mapgen.js` e `data/maps/manifest.json`**

Implementa Mulberry32 seeded PRNG, generatore di stanze per bioma dei 12 strati (muri perimetrali, pilastri, acqua/baratri, fonti di lumite, spawn garantiti connessi via flood-fill), parser `.dd2vtt`, raycasting 2D leggero per `calcolaVisibilita`, e `data/maps/manifest.json` iniziale con preset per i 12 strati + riferimenti alle fonti free/CC documentate nella spec.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test test/mapgen.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add js/mapgen.js data/maps/manifest.json test/mapgen.test.js
git commit -m "feat(maps): aggiungi generatore procedurale seeded, parser dd2vtt e visibilità"
```

---

### Task 5: Tabellone 2.5D/3D Three.js per Mobile & Desktop (`js/board3d.js`)

**Files:**
- Create: `js/board3d.js`
- Add vendor: `lib/three.min.js` *(Three.js r160+ build leggero o ESM CDN con fallback)*
- Modify: `css/tavolo.css` (container responsive canvas 3D + HUD sovrapposto)

**Interfaces:**
- Consumes: `THREE`, `SQ_MAPGEN`, stato `MappaTattica` e token PG/Mostri con ritratti `art/`.
- Produces: `SQ_BOARD3D` con:
  - `init(containerEl, {onCellClick, onTokenClick}) -> BoardController`
  - `caricaMappa(mappa, stratoIdx)`
  - `aggiornaPedine(tokens)` *(anima movimento fluido + barra HP + anello turno)*
  - `aggiornaFog(visibilitaUint8Array)` *(aggiorna `CanvasTexture` Fog of War)*
  - `evidenziaCelle(celleMovimento, celleAttacco)`
  - `animaDado3D(valore, {crit, fumble}) -> Promise`
  - `dispose()`

- [ ] **Step 1: Predisporre `lib/three.min.js` e struttura modulo `js/board3d.js`**

Scarica o vendora una build stabile di Three.js in `lib/` per garantire il funzionamento offline/GitHub Pages senza dipendere da CDN esterne.

- [ ] **Step 2: Implementare `js/board3d.js` con ottimizzazioni mobile-first**

- `OrthographicCamera` isometrica inclinabile (toggle rapido Isometrico ↔ Top-Down).
- `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))`, `antialias: !isMobile`, niente `shadowMap`.
- **Render-on-demand**: `requestRender()` chiamato solo su gesture (pan/pinch-zoom), animazione pedina/dado o cambio stato.
- Pedine **standee 2.5D**: piano verticale texturizzato con i ritratti/mostri in `art/` su basetta circolare colorata (oro turno attivo, cremisi nemico, verde lumite alleato).
- Fog of War su `CanvasTexture` sovrapposta alla griglia + `PointLight` morbida per le lanterne di lumite.
- Gesti touch nativi (`touch-action: none`, 1 dito = pan o tap su cella, 2 dita = pinch-zoom).

- [ ] **Step 3: Verificare rendering e performance su viewport desktop e mobile**

Aprire una pagina di prova locale con il tabellone 3D, verificare assenza di errori console, tap su cella, animazione pedina e render-on-demand (0 draw call a riposo).

- [ ] **Step 4: Commit**

```bash
git add lib/three.min.js js/board3d.js css/tavolo.css
git commit -m "feat(3d): aggiungi tabellone tattico 2.5D/3D Three.js mobile-first con Fog of War"
```

---

### Task 6: Master IA Gemini con Structured JSON + Fallback Offline (`js/ai-gm.js`)

**Files:**
- Create: `js/ai-gm.js`
- Test: `test/aigm.test.js`

**Interfaces:**
- Consumes: `SQ_BRIDGE5E`, stato campagna compatto, regole di stile da `docs/storia/bibbia.md`.
- Produces: `SQ_AIGM` con:
  - `validaRisposta(rawJson) -> {ok, dati?, errore?}`
  - `costruisciPrompt({stato, azioneGiocatore, scenaAncora}) -> string`
  - `chiediAlMaster({apiKey, modello, stato, azioneGiocatore, scenaAncora, fetchFn}) -> Promise<RispostaMaster>`

- [ ] **Step 1: Write the failing test**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const AI = require('../js/ai-gm.js');

test('validaRisposta accetta JSON valido e rifiuta risposte con parole vietate o schema rotto', () => {
  const ok = AI.validaRisposta({
    narrazione: 'La corda vibra tre volte nel buio. Un odore di cera bruciata sale dal pozzo.',
    scelte_rapide: ['Tirate la corda', 'Accendete la lumite']
  });
  assert.equal(ok.ok, true);

  const rotto = AI.validaRisposta({ foo: 'bar' });
  assert.equal(rotto.ok, false);
});

test('chiediAlMaster attiva fallback procedurale senza lanciare eccezioni se manca apiKey o fetch fallisce', async () => {
  const resNoKey = await AI.chiediAlMaster({ apiKey: '', stato: { strato: 0, membri: [] }, azioneGiocatore: 'Esploro' });
  assert.equal(resNoKey.sorgente, 'fallback');
  assert.ok(resNoKey.narrazione.length > 0);

  const resErr = await AI.chiediAlMaster({
    apiKey: 'fake',
    stato: { strato: 0, membri: [] },
    azioneGiocatore: 'Esploro',
    fetchFn: async () => { throw new Error('429'); }
  });
  assert.equal(resErr.sorgente, 'fallback');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test test/aigm.test.js`
Expected: FAIL with `Cannot find module '../js/ai-gm.js'`

- [ ] **Step 3: Implement `js/ai-gm.js`**

- Prompt di sistema che incorpora le regole anti-"testo da IA" di `docs/storia/bibbia.md` (max 90 parole, presente indicativo, voi, dettagli concreti, lista parole vietate) e vieta al modello di alterare HP/CA direttamente.
- Chiamata a Gemini API con `responseMimeType: "application/json"` e schema rigido.
- `validaRisposta` controlla tipi, lunghezza, clamp degli effetti (es. `eco` max ±3 per singola scena) e sanitizza.
- Fallback deterministico che usa la `scenaAncora` di Claude o un evento casuale dello strato se `apiKey` è vuota, scaduta o in errore.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test test/aigm.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add js/ai-gm.js test/aigm.test.js
git commit -m "feat(ai-gm): aggiungi Master IA Gemini con validazione JSON e fallback offline"
```

---

### Task 7: Wizard Creazione Scheda + Tutorial "Capitolo 0" + Integrazione UI (`js/tutorial.js`, `js/ui.js`, `index.html`)

**Files:**
- Create: `js/tutorial.js`
- Modify: `js/ui.js` (integrazione Wizard 5e, tabellone 3D, pannello Master IA host-only per chiave API, barra risorse spedizione)
- Modify: `index.html` (caricamento nuovi script `js/dnd5e/*`, `js/mapgen.js`, `js/board3d.js`, `js/ai-gm.js`, `js/tutorial.js`)
- Test: `test/tutorial.test.js`

**Interfaces:**
- Consumes: `SQ_DND5E`, `SQ_RULES5E`, `SQ_MAPGEN`, `SQ_BOARD3D`, `SQ_AIGM`.
- Produces: `SQ_TUTORIAL` con `{ STEP, avviaTutorial(pg), avanzaStep(statoTut, azione) }` + flusso completo Capitolo 0 ("La Piattaforma del Taglio").

- [ ] **Step 1: Write the failing test**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const TUT = require('../js/tutorial.js');
const R5 = require('../js/dnd5e/rules5e.js');

test('Capitolo 0 guida il principiante attraverso 4 step fino al completamento', () => {
  const pg = R5.creaDaArchetipo('muro', { id: 't1', owner: 'd1', nome: 'Novizio' });
  let s = TUT.avviaTutorial(pg);
  assert.equal(s.step, 0);
  assert.equal(s.completato, false);
  for (const az of ['muovi', 'prova', 'attacca', 'lumite_eco']) {
    s = TUT.avanzaStep(s, az);
  }
  assert.equal(s.completato, true);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test test/tutorial.test.js`
Expected: FAIL with `Cannot find module '../js/tutorial.js'`

- [ ] **Step 3: Implement `js/tutorial.js` e integrare in `js/ui.js` e `index.html`**

- Crea i 4 step giocabili del Capitolo 0 con testi brevi in italiano, tooltip esplicativi su d20/Modificatore/CA/Vantaggio/Eco e mini-mappa 8×6 dedicata.
- Aggiorna la tab **Scheda** in `js/ui.js` con il Wizard a 4 passi (5 Archetipi 1-tap + Personalizza) e la scheda 5e leggibile su smartphone (6 stat in griglia 3×2, PF/CA/Eco/Sfinimento in testa, azioni rapide in basso).
- Aggiungi nelle impostazioni dell'host il campo opzionale **Chiave API Gemini** (salvata solo in `localStorage`) con indicatore di stato (`Master IA attivo` / `Modalità Regista Offline`).

- [ ] **Step 4: Run full test suite (nuovi + esistenti)**

Run: `node --test test/rules.test.js test/campagna.test.js test/dnd5e.data.test.js test/dnd5e.rules.test.js test/dnd5e.bridge.test.js test/mapgen.test.js test/aigm.test.js test/tutorial.test.js`
Expected: ALL PASS (inclusi i vecchi test v2/v3 senza regressioni)

- [ ] **Step 5: Commit**

```bash
git add js/tutorial.js js/ui.js index.html test/tutorial.test.js
git commit -m "feat(ui): integra wizard scheda 5e, tutorial Capitolo 0, tavolo 3D e Master IA"
```

---

## Handoff per Integrazione con Claude (Domani)

Quando Claude riprende la riscrittura della sceneggiatura e delle regole:
1. **Condividere subito** i due file di spec (`2026-12-10-baratro-dnd5e-design.md` e `2026-12-10-baratro-dnd5e-tables.md`).
2. **Divisione dei compiti senza conflitti**:
   - Claude continua a scrivere/rifinire `js/content/` (storia, eventi, PNG, finali dei 12 capitoli), usando opzionalmente i nuovi tag prova 5e (`{stat: "SAG", abilita: "percezione", cd: 13}`) — oppure lasciando i vecchi `FOR/AGI/MEN` che `bridge.js` traduce in automatico.
   - I Task 1–7 di questo piano costruiscono il motore D&D 5e, il generatore mappe, il tavolo 3D Three.js, il Master IA Gemini e il Tutorial Capitolo 0 senza toccare i file narrativi di Claude.
3. **Asset `art/`**: tutti gli sfondi (12 strati), i 25 mostri, i 6 PNG e i 12 emblemi sono già compatibili al 100%; opzionalmente si possono rigenerare 9 ritratti per le 9 razze classiche D&D nello stile `00_stile.webp`.
