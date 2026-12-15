# Redesign UI/UX, Mappa 3D e Animazioni — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ridisegnare da zero l'interfaccia di *Il Baratro* in stile *Medieval Fantasy RPG Game UI* (Zhanna B), armonizzare la mappa tattica 3D (`board3d.js`) e riparare/sincronizzare le animazioni di dadi e colpi (`dado3d.js`, `vfx.js`, `ui.js`), lasciando pronta la Style Bible Ben Bauchau per la chat separata Google Flow.

**Architecture:** Un nuovo foglio stile `css/baratro.css` sostituisce `css/pulito.css` con token ossidiana/bronzo/oro verificati WCAG AA e cornici geometriche a doppia linea in CSS + SVG puro; `ui.js` e `fascia-gruppo5e.js` ricevono una pulizia mirata del layout mobile (Home, Scena, Scontro 5e); `board3d.js`, `dado3d.js` e `vfx.js` vengono armonizzati alla stessa palette e collegati tramite `onAtterra` così i fendenti/impatti scattano sulle coordinate schermo del tabellone 3D al momento esatto in cui atterra il d20.

**Tech Stack:** HTML5/CSS3/JS vanilla (zero build), Three.js (`lib/three.min.js`), DiceBox (`lib/dice-box-threejs.umd.js`), Node test runner (`node --test test/*.test.js`).

**Spec:** `docs/superpowers/specs/2026-12-15-baratro-redesign-ui-board-vfx-design.md`

## Global Constraints

- Architettura statica, zero build step, nessuna dipendenza esterna nuova; font locali da `fonts/`.
- Contrasto WCAG AA obbligatorio: ≥ 4,5:1 testo normale, ≥ 3:1 segni/filetti/icone, verificato da `test/contrasto.test.js`.
- Mobile-first fino a 8 giocatori; telefoni di fascia media (3–4 anni): preservare `sceltaQualita` e `LENTO_MS` in `js/board3d.js`.
- Rispettare `prefers-reduced-motion` in ogni animazione CSS, canvas e 3D.
- Nessuna modifica alle regole del motore 5e (`js/dnd5e/combat5e.js`, `rules5e.js`, `magia5e.js`) né rottura dei salvataggi v1/v2.
- Commit solo con suite completa verde (`node --test test/*.test.js`), sul ramo `dnd5e-merge` (mai `main`).

## Review Focus

1. **8 giocatori in `#fascia5e` su telefono stretto (360 px):** la fascia deve restare su una singola riga scorrevole orizzontalmente nel flusso della pagina senza coprire pulsanti né deformare le card — testato in Task 2.
2. **Nemico ucciso nello stesso turno in cui arrivano più colpi:** `aggiornaPedine` rimuove la pedina caduta; le coordinate schermo devono essere salvate prima della rimozione così `colpoSuPunto` e `numeroFluttuante` appaiono comunque sulla casella giusta — testato in Task 5.
3. **Prima apertura del dado fisico 3D su connessione lenta (> 3 s):** il timer di chiusura dell'overlay `#ov` non deve chiudere l'overlay prima che `D3.fisico()` risolva o faccia fallback a `D3.anima` — testato in Task 4.
4. **Incantesimi e `Rialzati`/`Liberati` in `vScontro5e()`:** compattare le 6 manovre situazionali in `<details>` non deve mai nascondere incantesimi (`inc:*`) né il recupero da prono/afferrato — testato in Task 2.
5. **Modalità `prefers-reduced-motion: reduce`:** né `colpoSuPunto` né `D3.anima`/`D3.fisico` né le transizioni CSS devono produrre scosse, rotazioni o loop continui — testato in Task 4 e Task 5.

---

### Task 1: Design System `css/baratro.css` + Gate di Contrasto WCAG AA

**Files:**
- Create: `css/baratro.css`
- Modify: `index.html:6,11-15`
- Modify: `test/contrasto.test.js:1-50`

**Interfaces:**
- Produces: token CSS `:root` (`--bg-0`..`--bg-3`, `--ink-1`..`--ink-3`, `--bronze`, `--bronze-dim`, `--gold`, `--gold-bright`, `--crimson`, `--crimson-l`, `--lumite`, `--eco`, `--sage`) e rimappatura retrocompatibile dei vecchi alias (`--c0`..`--c4`, `--testo`, `--testo2`, `--testo3`, `--ott`, `--ott-l`, `--rub`, `--rub-s`, `--rub-l`, `--acqua`, `--ui-*`).

- [ ] **Step 1: Aggiorna `test/contrasto.test.js` per leggere `css/baratro.css` e verificare tutti i nuovi token AA**

Aggiorna `test/contrasto.test.js` leggendo `../css/baratro.css` e verificando:
- `--ink-1` (`#EDE3D0`), `--ink-2` (`#C4B59C`), `--gold-bright` (`#F6D78A`), `--crimson-l` (`#EC7A7E`) ≥ 4.5 su `--bg-0`, `--bg-1`, `--bg-2`, `--bg-3`;
- `--ink-3` (`#96866E`) ≥ 4.5 su `--bg-0`, `--bg-1`, `--bg-2`;
- `#ffffff` su `--crimson` (`#B52B31`) ≥ 4.5;
- `.bt:disabled` color su `--bg-1` ≥ 4.5;
- `--bronze` (`#7A5C30`), `--gold` (`#E6B34C`), `--lumite` (`#3FE0C8`), `--eco` (`#A78BFA`), `--sage` (`#4EB869`) ≥ 3.0 su `--bg-0` e `--bg-1`.

- [ ] **Step 2: Esegui il test per verificare che fallisca prima di creare `css/baratro.css`**

Run: `node --test test/contrasto.test.js`
Expected: FAIL (`ENOENT: no such file or directory, open '.../css/baratro.css'`).

- [ ] **Step 3: Crea `css/baratro.css` e collegalo in `index.html`**

Scrivi `css/baratro.css` implementando lo stile Zhanna B (§5.1–5.3 della spec):
- `@font-face` per `Shippori Mincho B1` (700/800) + preload in `index.html` + `<meta name="theme-color" content="#090706">`.
- Palette ossidiana/bronzo/oro/rubino/lumite/eco + alias retrocompatibili + `--ui-*` opzionali.
- Fondo `--bg-0` con vignettatura radiale scura ai bordi e lieve chiaroscuro caldo al centro-alto.
- Tipografia: `Grenze Gotisch` solo su `header.top b` e `.hero h1`; `Shippori Mincho B1` in maiuscoletto spaziato su `h2`, `h3`, `.sec`, `.carta .nm`, `.mat .tit`, `nav.tabs button`, `.bt`; `IM Fell English` su `.carta .tx`, `.hero p`, citazioni; `Alegreya Sans` `tabular-nums` su stats/badge/input.
- Componenti geometrici CSS + SVG inline: doppia cornice bronzo (`1px` + filetto interno `3px`) con angoli a scalino e rombi su `.mat`, `.carta`, `#ov .box`, `.tiro-carta`; stato attivo/selezionato con bordo `--gold`, bagliore ambra radiale e marcatore a rombo; pulsanti `.bt`, `.bt.sang`, `.bt.leg`, `.bt:disabled` (`min-height: 48px/52px`); `nav.tabs` e `header.top` sobri con bagliore oro sull'attivo; medaglioni `.pedina .anello` con anello doppio e respiro dorato; barre `.bar` incise; `prefers-reduced-motion` rispettato.
- In `index.html:15`, sostituisci `<link rel="stylesheet" href="css/pulito.css">` con `<link rel="stylesheet" href="css/baratro.css">`.

- [ ] **Step 4: Esegui `test/contrasto.test.js` e la suite completa**

Run: `node --test test/contrasto.test.js`
Expected: PASS (tutti i test di contrasto verdi).

- [ ] **Step 5: Commit**

```bash
git add css/baratro.css index.html test/contrasto.test.js
git commit -m "feat(ui): nuovo design system baratro.css (ossidiana, bronzo, cornici incise, WCAG AA)"
```

---

### Task 2: Pulizia Mirata Layout Mobile (Home, Scena, Scontro 5e, `#fascia5e`)

**Files:**
- Modify: `js/fascia-gruppo5e.js:80-182`
- Modify: `js/ui.js:116-240,383-450`
- Modify: `css/baratro.css`
- Modify: `test/fascia-gruppo5e.test.js`

**Interfaces:**
- Consumes: `css/baratro.css` token e classi cornice/fasce.
- Produces:
  - `SQ_FASCIA5E.aggiorna(v, sc, opz)` che accetta `opz.contenitore` (elemento DOM opzionale, es. `#fascia5e-slot` subito sotto la mappa 3D) con fallback su `document.body`.
  - Funzione pura esportata `separaAzioni5e(azioni)` (in `js/ui.js` o piccolo helper esposto su `window` / testabile) che divide `v.azioni` in `{ prioritarie, manovre }` garantendo che `inc:*`, `rialzati`, `liberati` restino sempre in `prioritarie` e solo le 6 manovre situazionali vadano in `manovre`.

- [ ] **Step 1: Scrivi i test che falliscono per il montaggio in-flow di `#fascia5e` (fino a 8 PG) e per la separazione azioni/incantesimi**

In `test/fascia-gruppo5e.test.js` aggiungi test che verificano:
1. `SQ_FASCIA5E.aggiorna(v, sc, { contenitore: slot })` monta `#fascia5e` dentro `slot` con classe `in-flusso` (non appeso a `document.body`), e con 8 personaggi rende 8 `.fg-pg` dentro un contenitore a singola riga scorrevole.
2. `separaAzioni5e` (o controllo equivalente) mette sempre `inc:dardo`, `rialzati`, `liberati` in `prioritarie` e `afferra`, `spingi`, `butta`, `aiuta`, `nascondi`, `prepara` in `manovre`.

- [ ] **Step 2: Esegui i test per verificare che falliscano**

Run: `node --test test/fascia-gruppo5e.test.js`
Expected: FAIL sui nuovi test.

- [ ] **Step 3: Implementa il layout pulito in `js/fascia-gruppo5e.js`, `js/ui.js` e `css/baratro.css`**

- `js/fascia-gruppo5e.js`: in `aggiorna(v, sc, opz)`, se `opz.contenitore` è presente, monta `#fascia5e` dentro `opz.contenitore` aggiungendo classe `in-flusso`; in `css/baratro.css`, `#fascia5e.in-flusso` è `position: static; display: flex; flex-wrap: nowrap; overflow-x: auto; gap: 8px;` (1 riga scorrevole, zero sovrapposizioni anche con 8 PG).
- `js/ui.js` (`vHome`): rimuovi i doppi contenitori annidati inutili in *Entra al tavolo* / *Apri una partita*; garantisci in `css/baratro.css` `main.wrap { padding-bottom: calc(92px + env(safe-area-inset-bottom)); }`.
- `js/ui.js` (`vScena`): rendi le scelte narrative come fasce orizzontali scure `.scelta-fascia` con voto a tocco (1° tocco seleziona/evidenzia in oro, 2° tocco o pulsante conferma vota; nessuna interferenza con lo scroll verticale; il trascinamento `.vassoio .mano` resta intatto in `vCombattimento`).
- `js/ui.js` (`vScontro5e`): inserisci `<div id="fascia5e-slot"></div>` subito sotto `.board3d-wrap` + legenda compatta su una riga; tieni visibili `Scatto / Disimpegno / Schivata / Fine turno` + fascia `prioritarie` (Incantesimi, `Rialzati`, `Liberati`); racchiudi le 6 manovre situazionali in `<details class="manovre-box"><summary>Altre manovre</summary><div class="manovre-grid">...</div></details>`. Passa `contenitore: document.getElementById('fascia5e-slot')` a `SQ_FASCIA5E.aggiorna(...)`.

- [ ] **Step 4: Esegui i test**

Run: `node --test test/fascia-gruppo5e.test.js test/contrasto.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add js/fascia-gruppo5e.js js/ui.js css/baratro.css test/fascia-gruppo5e.test.js
git commit -m "feat(ui): pulizia layout mobile (Home, scelte a fasce, azioni 5e compatte, fascia gruppo in-flusso)"
```

---

### Task 3: Coerenza Visiva Mappa 3D (`js/board3d.js`)

**Files:**
- Modify: `js/board3d.js:6-10,67-71,115-172` (e colori ring/highlight dove definiti)
- Modify: `test/board3d.test.js`

**Interfaces:**
- Consumes: palette ossidiana/bronzo/oro/lumite/rubino della spec (§6).
- Produces: `SQ_BOARD3D.calcolaColoreFog(visVal)` con toni ossidiana-fumo (`rgba(0,0,0,0)`, `rgba(14,11,9,0.58)`, `rgba(9,7,6,0.92)`), pavimento e muri incisi scuri coerenti con Ben Bauchau, segni tattici `#3FE0C8` / `#D94148` / `#E6B34C`.

- [ ] **Step 1: Aggiorna il test `calcolaColoreFog` in `test/board3d.test.js` ai nuovi valori ossidiana**

Aggiorna le asserzioni di `calcolaColoreFog(0|1|2)` in `test/board3d.test.js` sui valori della spec (`rgba(9,7,6,0.92)`, `rgba(14,11,9,0.58)`, `rgba(0,0,0,0)`).

- [ ] **Step 2: Esegui `test/board3d.test.js` per verificare il fallimento atteso**

Run: `node --test test/board3d.test.js`
Expected: FAIL su `calcolaColoreFog`.

- [ ] **Step 3: Armonizza `js/board3d.js`**

- Aggiorna `STRATO_TINT` su tinte ossidiana/ardesia sobrie (niente marroni fangosi).
- Aggiorna `calcolaColoreFog(visVal)` ai 3 valori ossidiana sopra.
- Aggiorna `texturaPavimento`: lastre di pietra scura incisa (`rgb` base ~48–64 invece di 92), fughe nette color inchiostro `#070504`, crepe sottili e bordo superiore smussato caldo-polvere.
- Aggiorna `texturaMuro`: blocchi scolpiti scuri (`#181411` base, blocchi ~58–76) con filetto superiore bronzo-polvere per staccare le pareti dall'alto.
- Allinea i colori di contorno movimento (`0x3fe0c8`), bersaglio (`0xd94148`), anello turno e torcia (`0xe6b34c` / `0xffcf78`), lasciando invariati `sceltaQualita`, `LENTO_MS` e `prefers-reduced-motion`.

- [ ] **Step 4: Esegui `test/board3d.test.js`**

Run: `node --test test/board3d.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add js/board3d.js test/board3d.test.js
git commit -m "feat(board3d): armonizza pietra incisa, muri, nebbia e segni tattici alla palette ossidiana/bronzo"
```

---

### Task 4: Dado 3D/2D Coerente, Callback `onAtterra` e Fix Timer Overlay

**Files:**
- Modify: `js/dado3d.js:35-72,152-177`
- Modify: `js/ui.js:692-702`
- Modify: `test/dado3d.test.js`

**Interfaces:**
- Produces:
  - `SQ_DADO3D.mostraTiri(eventi, opz)`: supporta `opz.onAtterra(modello, eventoOrig)` chiamato **una volta per tiro** al termine della rotazione (`rot` ms, o subito se `prefers-reduced-motion`).
  - Tema dado fisico scuro ossidiana/oro (`theme_colorset: 'obsidian'` / custom dark `#15110E` con cifre `#F6D78A`) e d20 2D in pietra scura + cifre oro in `Shippori Mincho B1`.
  - Chiusura automatica `#ov` per `f.k === 'dado'` che parte dopo la risoluzione/fallback di `D3.fisico()`.

- [ ] **Step 1: Scrivi i test che falliscono in `test/dado3d.test.js` per `onAtterra` (normale e `prefers-reduced-motion`)**

Aggiungi due test in `test/dado3d.test.js`:
1. Con 2 tiri in coda, `opz.onAtterra` viene invocato per il primo tiro al momento dell'atterraggio (non prima della rotazione) passando `(modello, eventoOrig)`.
2. Con `prefers-reduced-motion: reduce`, `opz.onAtterra` scatta subito (`rot === 0`) senza rotazione.

- [ ] **Step 2: Esegui `test/dado3d.test.js` per verificare il fallimento**

Run: `node --test test/dado3d.test.js`
Expected: FAIL sui nuovi test `onAtterra`.

- [ ] **Step 3: Implementa le modifiche in `js/dado3d.js` e `js/ui.js`**

- In `js/dado3d.js`:
  - `D3.anima`: facce scure ossidiana-pietra (`rgb(24..72, 20..62, 16..52)`), spigoli `#7A5C30`, cifre `#F6D78A` in `800 ${Math.round(W*.14)}px "Shippori Mincho B1",serif`.
  - `D3.fisico`: verifica i preset supportati da `lib/dice-box-threejs.umd.js` e imposta colori scuri ossidiana + cifre oro/avorio (rimuovendo `white`/`plastic`/`green-felt`).
  - `D3.mostraTiri` / `prossimoTiro`: mantieni in coda `{ m, orig }` e chiama `tiroOpz.onAtterra?.(m, orig)` dentro il `setTimeout(..., rot)` quando la carta diventa `.fermo` (in `try/catch`).
- In `js/ui.js:697`: per `f.k === 'dado'`, non avviare `ovT` a `3000ms` fissi prima del caricamento; avvia il timer di chiusura (`1800ms`) nel `.finally()` della Promise di `D3.fisico()` (o dopo `1500ms + 900ms` se fa fallback su `D3.anima`).

- [ ] **Step 4: Esegui `test/dado3d.test.js`**

Run: `node --test test/dado3d.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add js/dado3d.js js/ui.js test/dado3d.test.js
git commit -m "feat(dado3d): tema ossidiana/oro, callback onAtterra per sync VFX e fix timer overlay"
```

---

### Task 5: VFX di Combattimento sullo Scontro 5e 3D Sincronizzati col Dado

**Files:**
- Modify: `js/scontro5e-demo.js:63-95`
- Modify: `js/vfx.js:90-140,219-229`
- Modify: `js/ui.js:585-605` (e punto in cui `aggiornaPedine` viene chiamato nello scontro 5e)
- Modify: `test/vfx.test.js`

**Interfaces:**
- Consumes: `SQ_DADO3D.mostraTiri(nuovi, { nome, suono, onAtterra })` da Task 4; `b3dCtrl.posizioneSchermo(idPedina)` da `board3d.js`.
- Produces:
  - `evStrutturato(e)` in `js/scontro5e-demo.js` che include il campo sola-presentazione `stileVfx` (`'lama' | 'arco' | 'arcano' | 'cura' | 'scudo'`).
  - `SQ_VFX.colpoSuPunto(x, y, tipo, opz)` in `js/vfx.js` che lancia fendenti/scintille/sangue/raggi/anelli sul punto `(x, y)` rispettando `prefers-reduced-motion` (con `RID=true`: nessun shake né particelle pesanti, ritorna senza errori).

- [ ] **Step 1: Aggiorna `test/vfx.test.js` con i nuovi colori di `stileNumero` e i test per `colpoSuPunto`**

In `test/vfx.test.js`:
- Aggiorna le asserzioni di `stileNumero`: danno `#EC7A7E`, cura `#4EB869`, critico `#F6D78A` (`px: 34`), mancato `#96866E`.
- Aggiungi test che verificano:
  1. `typeof V.colpoSuPunto === 'function'`.
  2. Chiamare `V.colpoSuPunto(120, 200, 'lama', { crit: true })` e `'arcano'` e `'cura'` in contesto mock/ridotto non lancia errori e con `ridotto = true` non avvia particelle continue.

- [ ] **Step 2: Esegui `test/vfx.test.js` per verificare il fallimento**

Run: `node --test test/vfx.test.js`
Expected: FAIL sui nuovi colori e `colpoSuPunto` mancante.

- [ ] **Step 3: Implementa `stileVfx`, `colpoSuPunto` e il collegamento sincronizzato in `ui.js`**

- `js/scontro5e-demo.js` (`evStrutturato`): aggiungi `stileVfx` derivato solo dai metadati già presenti sull'evento (`incantesimo`/danno magico → `'arcano'`, distanza → `'arco'`, cura → `'cura'`, scudo/buff → `'scudo'`, default → `'lama'`). Zero modifiche a `combat5e.js`.
- `js/vfx.js`:
  - Aggiorna `stileNumero` ai colori `#EC7A7E` (danno), `#F6D78A` (critico), `#4EB869` (cura), `#96866E` (mancato) e il font in `frame()` a `"Shippori Mincho B1",serif`.
  - Aggiungi ed esporta `colpoSuPunto(x, y, tipo, opz = {})`: crea un box virtuale `{ x, y, w: 72, h: 72 }` e richiama i primitivi `FX` corrispondenti (`fendente`, `freccia`, `arcano`, `cura`, `scudo`, `mancato`) + `sangue`/`scintille`/`impatto`/`scuoti` (se `!RID` e non `mancato`).
- `js/ui.js` (`numeriDanno5e` + chiamata `aggiornaPedine`):
  - Prima di chiamare `aggiornaPedine` (che rimuove le pedine cadute), scatta una mappa `posPrima[id] = b3dCtrl.posizioneSchermo(id)` per tutte le creature presenti.
  - Passa `onAtterra: (m, orig) => { ... }` a `SQ_DADO3D.mostraTiri`: quando il d20 atterra, recupera `p = b3dCtrl.posizioneSchermo(orig.a) || posPrima[orig.a]`, lancia `SQ_VFX.colpoSuPunto(p.x, p.y, orig.colpito === false ? 'mancato' : (orig.stileVfx || 'lama'), { crit: orig.crit })` e `SQ_VFX.numeroFluttuante(...)`.
  - Per eventi senza tiro di dado (es. `cura`), lancia subito `colpoSuPunto` + `numeroFluttuante` con sfasamento `180ms`.

- [ ] **Step 4: Esegui `test/vfx.test.js`, `test/scontro5e-demo.test.js`, `test/dado3d.test.js`**

Run: `node --test test/vfx.test.js test/scontro5e-demo.test.js test/dado3d.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add js/scontro5e-demo.js js/vfx.js js/ui.js test/vfx.test.js
git commit -m "feat(vfx): collega fendenti e impatti allo scontro 5e 3D sincronizzati con l'atterraggio del d20"
```

---

### Task 6: Style Bible Flow Standalone, Documentazione e Verifica Suite Completa

**Files:**
- Create: `docs/style-bible-flow.md`
- Modify: `DESIGN.md:112-119`

**Interfaces:**
- Produces: `docs/style-bible-flow.md` pronto da incollare nella seconda chat dedicata a Google Flow (reference Ben Bauchau, palette dark, composizioni, formato lotti da 10 prompt, convenzioni `art/` + `IMG.files`).

- [ ] **Step 1: Crea `docs/style-bible-flow.md` e aggiorna la nota di stato in `DESIGN.md`**

- Estrai §8 della spec in `docs/style-bible-flow.md` aggiungendo un blocco «Prompt di apertura per la nuova chat Google Flow» copiabile in 1 click.
- Aggiorna la nota in testa a `DESIGN.md` indicando che ora vale `css/baratro.css` (spec `docs/superpowers/specs/2026-12-15-baratro-redesign-ui-board-vfx-design.md`).

- [ ] **Step 2: Esegui l'intera suite di test del progetto**

Run: `node --test test/*.test.js`
Expected: PASS (tutti i 336+ test verdi, 0 falliti).

- [ ] **Step 3: Commit e push su `dnd5e-merge`**

```bash
git add docs/style-bible-flow.md DESIGN.md docs/superpowers/specs/2026-12-15-baratro-redesign-ui-board-vfx-design.md docs/superpowers/plans/2026-12-15-baratro-redesign-ui-board-vfx.md
git commit -m "docs: style bible Google Flow, spec e piano redesign UI/Board3D/VFX"
git push origin dnd5e-merge
```
