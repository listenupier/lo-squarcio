# Fase 1 «Scontro piccolo ma vero» Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Uno scontro D&D 5.2 a turni sulla griglia del tabellone (iniziativa, movimento, attacco con arma, Scatto, Disimpegno, Schivata, attacchi di opportunità, mostri guidati dal motore, nebbia di guerra), giocabile in locale con `?locale&demo=scontro5e`.

**Architecture:** Quattro moduli puri nuovi in `js/dnd5e/` (stesso schema UMD di `rules5e.js`: `module.exports` in Node, `root.SQ_*` nel browser; il caso passa sempre da un `rng` iniettato) più una piccola vista in `js/ui.js` che usa il tabellone esistente (`js/board3d.js`) e la visibilità di `js/mapgen.js`. Lo stato dello scontro è un oggetto semplice serializzabile (pronto per la sincronizzazione multigiocatore della fase 6). Il vecchio combattimento di `js/rules.js` non cambia.

**Tech Stack:** JavaScript ES2020 senza build, `node:test`, Three.js già in `lib/`.

**Spec:** `docs/superpowers/specs/2026-12-14-baratro-regole-5e-complete-design.md` (sezione 5, fase 1).

## Global Constraints

- Regole SRD 5.2 come base; dove il manuale 5.1 dice altro vince la 5.2.
- Quadretto = 1,5 m; diagonale = 1 quadretto, sempre. Velocità in quadretti (`vel: 6` = 9 m).
- Griglia piatta; il volo non esiste in questa fase.
- Nebbia di guerra sì: luce delle pedine dei PG + scurovisione.
- Mostri comuni decisi dal motore; i boss via Master IA arrivano nella fase 6.
- Le partite salvate restano col vecchio combattimento: il nuovo si attiva solo dalla demo.
- Nessun testo copiato da Player's Handbook o Monster Manual; nessun nome nuovo di mostri o strati (li decide l'altra chat).
- `node --test test/*.test.js` deve restare verde (oggi 131); `node --check` su ogni file nuovo.
- Nessun commit, push o merge senza l'ok di Pietro: i passi «Commit» qui sotto diventano «git add» e si fermano al cancello finale.

## Review Focus

1. Toccare una casella occupata da un alleato come destinazione finale: rifiutato con messaggio, lo stato non cambia (si può solo attraversarla).
2. Muoversi restando dentro la portata di un nemico non provoca attacchi di opportunità; uscirne sì, una volta per nemico, solo se ha la reazione e non si è usato Disimpegno.
3. Un PG a 0 PF non agisce: all'inizio del suo turno tira contro la morte; tre fallimenti lo segnano morto; un mostro a 0 PF esce dall'ordine.
4. Quando l'ultimo nemico cade a metà turno lo scontro finisce subito (`esito: 'vittoria'`) e ogni azione successiva è rifiutata.
5. Tocco su un muro, fuori mappa o oltre il movimento rimasto: errore leggibile, nessun cambiamento.

---

### Task 1: Creature unificate (`creatura5e.js`)

**Files:**
- Create: `js/dnd5e/creatura5e.js`
- Test: `test/creatura5e.test.js`

**Interfaces:**
- Consumes: `SQ_RULES5E.calcolaCA`, `hpMax`, `mod`, `pb`; `SQ_DND5E.ARMI`.
- Produces (`SQ_CREATURA5E`):
  - `daPg(pg, {x, y}) -> Creatura` con `lato: 'pg'`, `id = pg.id`, `nome`, `taglia: 'media'`, `x`, `y`, `vel` (quadretti, da `pg.velBase`, default 6), `ca`, `hp`, `hpMax`, `hpTemp: 0`, `stats`, `livello`, `classe`, `attacchi` (uno per arma in `pg.armi`, vedi sotto), `scurovisione` (quadretti = metri/1,5 arrotondato per difetto), `resistenze: []`, `immunita: []`, `vulnerabilita: []`, `condizioni: []`, `stato: 'attivo'`, `morte: {successi:0, fallimenti:0}`, `ref: pg` (oggetto PG originale, per riscrivere i PF alla fine).
  - `daMostro(scheda, {x, y}, uid) -> Creatura` con `lato: 'mostri'`, `id = uid`, `attacchi = scheda.attacchi`, `vel` da `scheda.vel` (default 6), `scurovisione` da `scheda.scurovisione` (default 12 quadretti), `cr`, resistenze/immunità/vulnerabilità da `scheda` (default vuote).
  - `attacchiPerAzione(creatura) -> number`: 1; guerriero 2 dal livello 5, 3 dall'11, 4 dal 20; barbaro, ranger, paladino, monaco 2 dal livello 5; mostri `scheda.multiattacco || 1`.
  - Attacco di arma: `{id, nome, tipo: 'mischia'|'distanza', bonus, danno: [n, d, b], tipoDanno, portata (quadretti), gittata: [normale, lunga] | null}`; `bonus` = mod caratteristica (accurata: la migliore tra FOR e DES) + competenza se competente; `b` = stesso mod. Portata 1 (2 con proprietà `portata`), gittata dalla tabella sotto.
- Modify: `js/dnd5e/data5e.js` aggiunge `gittata` alle armi a distanza e da lancio, in quadretti: pugnale [4,12], lancia [4,12], giavellotto [6,24], arco_corto [16,64], balestra_leggera [16,64], arco_lungo [30,120], balestra_pesante [20,80].

- [ ] **Step 1: Write the failing tests** — `daPg da archetipo 'muro' (nano guerriero, ascia_battaglia, cotta_maglia+scudo)`: `ca === 18`, `vel === 6`, `scurovisione === 12`, `attacchi[0]` = `{tipo:'mischia', bonus:5, danno:[1,8,3], portata:1}`; `daPg da 'ombra'` con arco_corto ha `gittata` `[16,64]` e bonus = mod DES 3 + 2; `daMostro(convertiMostroLegacy(...))` copia CA, PF e il primo attacco; `attacchiPerAzione`: guerriero 4→1, 5→2, 11→3, 20→4; ladro 5→1; mostro con `multiattacco: 2`→2.
- [ ] **Step 2: Run** `node --test test/creatura5e.test.js` — Expected: FAIL (modulo mancante).
- [ ] **Step 3: Implement** `daPg`, `daMostro`, `attacchiPerAzione` e la `gittata` in `data5e.js`.
- [ ] **Step 4: Run** `node --test test/creatura5e.test.js test/dnd5e.data.test.js` — Expected: PASS.
- [ ] **Step 5: Stage** `git add js/dnd5e/creatura5e.js js/dnd5e/data5e.js test/creatura5e.test.js`.

### Task 2: Griglia (`griglia5e.js`)

**Files:**
- Create: `js/dnd5e/griglia5e.js`
- Test: `test/griglia5e.test.js`

**Interfaces:**
- Consumes: `Creatura` (Task 1); mappa di `SQ_MAPGEN.generaStanza` (`{cols, rows, celle[y][x]}`; 0 = libero).
- Produces (`SQ_GRIGLIA5E`):
  - `distanza(a, b) -> number` (Chebyshev: `max(|dx|, |dy|)`).
  - `libera(mappa, x, y) -> boolean` (dentro mappa e `celle[y][x] === 0`).
  - `raggiungibili(mappa, creature, attore, passi) -> Map<"x,y", {costo, da}>`: BFS a 8 direzioni, costo 1 per passo (doppio se `mappa.difficile` contiene la casella, campo opzionale `Set` di `"x,y"`), muri bloccati, caselle di alleati attraversabili ma non finali, caselle di nemici bloccate salvo differenza di taglia ≥ 2 (ordine `minuscola, piccola, media, grande, enorme, mastodontica`), creature con `stato !== 'attivo'` ignorate. La casella di partenza non è inclusa.
  - `percorso(raggiunte, dest) -> [{x,y}]` dalla prima casella dopo la partenza fino a `dest`.
  - `inPortata(att, bers, portata) -> boolean`.
  - `lineaDiVista(mappa, a, b) -> boolean`: segmento tra i centri delle caselle; falso se passa dentro una casella muro (campionamento a passi di 0,25 quadretti).

- [ ] **Step 1: Write the failing tests** — mappa 5×5 a mano con un muro in (2,1): `distanza({0,0},{3,2}) === 3`; da (0,0) con 2 passi raggiunge (2,2) e non (2,1); un alleato in (1,0) si attraversa ma (1,0) non è nell'insieme finale; un nemico medio in (1,1) blocca; un nemico minuscolo no; con `difficile` su (1,0) il costo per (2,0) è 3; `lineaDiVista` (0,1)→(4,1) falsa con il muro in (2,1), (0,0)→(4,0) vera; Review Focus 5: `raggiungibili` non contiene caselle fuori mappa né muri.
- [ ] **Step 2: Run** `node --test test/griglia5e.test.js` — Expected: FAIL.
- [ ] **Step 3: Implement** le sei funzioni.
- [ ] **Step 4: Run** `node --test test/griglia5e.test.js` — Expected: PASS.
- [ ] **Step 5: Stage** i due file.

### Task 3: Catena dell'attacco e del danno (`danno5e.js`)

**Files:**
- Create: `js/dnd5e/danno5e.js`
- Test: `test/danno5e.test.js`

**Interfaces:**
- Consumes: `SQ_RULES5E.tiraD20`, `tiraDadi`, `tsMorte`; `Creatura`.
- Produces (`SQ_DANNO5E`):
  - `fontiVantaggio(att, bers, attacco, contesto) -> {vantaggio: boolean, svantaggio: boolean, motivi: string[]}`: svantaggio se il bersaglio ha `schivata` attiva e l'attaccante lo vede; se l'attacco è a distanza e un nemico attivo è adiacente all'attaccante; se a distanza oltre la gittata normale; vantaggio se il bersaglio è `privo_di_sensi`. `contesto = {creature}`.
  - `tiraAttacco(att, bers, attacco, {creature, rng}) -> {colpito, crit, tiro, tot, danni, tipoDanno, motivi}`: 20 colpisce e raddoppia i dadi; 1 manca; altrimenti `tot >= bers.ca`. Un attacco in mischia entro 1 quadretto contro un bersaglio `privo_di_sensi` che colpisce è critico. Rifiuta (`{errore}`) se oltre la gittata lunga o fuori portata.
  - `applicaDanno(bers, quantita, tipo) -> {inflitti, stato, mortoSulColpo}`: immunità ×0, resistenza metà per difetto, vulnerabilità ×2; poi `hpTemp`, poi `hp`. PG a 0: se il danno residuo ≥ `hpMax` muore subito, altrimenti `stato: 'privo_di_sensi'` e `morte` azzerata; danno a un PG già privo di sensi = 1 fallimento (2 se critico). Mostro a 0: `stato: 'morto'`.

- [ ] **Step 1: Write the failing tests** — con rng a sequenza (come `seqRng` in `test/dnd5e.rules.test.js`): tiro 20 raddoppia i dadi; tiro 1 manca contro CA 5; resistenza 9→4, immunità →0, vulnerabilità 5→10; 5 PF temporanei assorbono 3 di 8; PG con 10/10 PF colpito per 20 muore sul colpo, per 15 resta privo di sensi; arco a 20 quadretti ha svantaggio (gittata normale 16); arco con un nemico adiacente ha svantaggio; Schivata impone svantaggio; Review Focus 3: danno a PG privo di sensi aggiunge un fallimento.
- [ ] **Step 2: Run** `node --test test/danno5e.test.js` — Expected: FAIL.
- [ ] **Step 3: Implement** le tre funzioni.
- [ ] **Step 4: Run** `node --test test/danno5e.test.js` — Expected: PASS.
- [ ] **Step 5: Stage** i due file.

### Task 4: Scontro a turni (`combat5e.js`)

**Files:**
- Create: `js/dnd5e/combat5e.js`
- Test: `test/combat5e.test.js`

**Interfaces:**
- Consumes: Task 1–3; `SQ_RULES5E.tiraD20`, `mod`, `tsMorte`.
- Produces (`SQ_COMBAT5E`):
  - `creaScontro({mappa, creature, rng}) -> Scontro`: `{mappa, creature: {id: Creatura}, ordine: [id], idx: 0, round: 1, turno: Risorse, log: [], finito: false, esito: null}`. Iniziativa = d20 + mod DES per ciascuna creatura; ordine decrescente, pari = mod DES più alto, poi `id` in ordine alfabetico. `turno` del primo è già preparato.
  - `Risorse = {movimento, azione: true, bonus: true, attacchiRimasti: 0, disimpegno: false}`; a inizio turno `movimento = vel`, reazione ripristinata (`creatura.reazione = true`), `schivata` dell'attore tolta.
  - `attivo(scontro) -> Creatura`.
  - `azione(scontro, mossa, {rng}) -> {ok, errore?, eventi: []}` con `mossa.tipo`:
    - `'muovi' {a: {x,y}}`: destinazione in `raggiungibili` con costo ≤ movimento; si percorre casella per casella; a ogni passo che porta fuori dalla portata di un nemico attivo con `reazione` e senza `disimpegno`, quel nemico fa un attacco di opportunità (primo attacco in mischia) prima del passo; se l'attore finisce a 0 PF il movimento si ferma.
    - `'attacca' {bersaglio, attacco}`: la prima volta consuma l'azione e imposta `attacchiRimasti = attacchiPerAzione - 1`; poi consuma `attacchiRimasti`.
    - `'scatto'`: azione; `movimento += vel`. `'disimpegno'`: azione; `disimpegno = true`. `'schivata'`: azione; `creatura.schivata = true` fino all'inizio del suo prossimo turno.
    - `'fine'`: passa al prossimo nell'ordine con `stato === 'attivo'` o PG `privo_di_sensi` (che tira subito contro la morte con `tsMorte` e passa); a fine giro `round++`.
  - Dopo ogni mossa: se tutti i mostri sono `morto` → `finito: true, esito: 'vittoria'`; se nessun PG è `attivo` → `esito: 'sconfitta'`. Con `finito` ogni `azione` torna `{ok:false, errore:'scontro_finito'}`.
  - `chiudi(scontro)` riscrive `hp` e stato nei `ref` dei PG.
  - Eventi: `{tipo: 'muovi'|'attacco'|'opportunita'|'danno'|'cade'|'morte'|'turno'|'fine', ...}` con testo italiano breve in `testo` (per log e Master IA).

- [ ] **Step 1: Write the failing tests** — 2 PG contro 2 mostri su mappa 8×6 a mano: ordine di iniziativa con rng noto e pareggio risolto per DES; `muovi` oltre il movimento → errore e stato identico; Review Focus 1 (finire su alleato → errore); Review Focus 2 (muoversi intorno al nemico restando adiacenti: nessuna opportunità; uscirne: una sola opportunità; con Disimpegno nessuna); guerriero 5 attacca due volte con una sola azione, la terza è rifiutata; `scatto` raddoppia il movimento; Review Focus 4 (vittoria a metà turno blocca le mosse successive); Review Focus 3 (PG privo di sensi tira contro la morte al suo turno, mostro morto esce dall'ordine).
- [ ] **Step 2: Run** `node --test test/combat5e.test.js` — Expected: FAIL.
- [ ] **Step 3: Implement** `creaScontro`, `attivo`, `azione`, `chiudi`.
- [ ] **Step 4: Run** `node --test test/combat5e.test.js test/danno5e.test.js test/griglia5e.test.js test/creatura5e.test.js` — Expected: PASS.
- [ ] **Step 5: Stage** i due file.

### Task 5: Tattica dei mostri (`ia-mostri5e.js`)

**Files:**
- Create: `js/dnd5e/ia-mostri5e.js`
- Test: `test/ia-mostri5e.test.js`

**Interfaces:**
- Consumes: `SQ_COMBAT5E.azione`, `attivo`; `SQ_GRIGLIA5E.raggiungibili`, `distanza`, `lineaDiVista`.
- Produces (`SQ_IAMOSTRI5E`):
  - `scegliBersaglio(scontro, mostro) -> Creatura|null`: tra i PG `attivo` raggiungibili per attaccare in questo turno quello con meno PF; se nessuno, il più vicino; pari = `id` alfabetico.
  - `giocaTurno(scontro, {rng}) -> eventi[]`: se il bersaglio è in portata attacca finché ha attacchi; altrimenti si muove sulla casella raggiungibile più vicina al bersaglio da cui può attaccare (o la più vicina in assoluto) e poi attacca; se ha attacchi a distanza e linea di vista, attacca senza avvicinarsi; chiude con `'fine'`. Non decide mai un esito: chiama solo `azione`.

- [ ] **Step 1: Write the failing tests** — mostro adiacente al PG più ferito lo attacca senza muoversi; mostro lontano si avvicina e attacca nello stesso turno; mostro con solo nemici irraggiungibili si avvicina e chiude il turno; mostro a distanza con linea di vista tira senza muoversi; il turno termina sempre con il prossimo attore attivo.
- [ ] **Step 2: Run** `node --test test/ia-mostri5e.test.js` — Expected: FAIL.
- [ ] **Step 3: Implement** le due funzioni.
- [ ] **Step 4: Run** `node --test test/ia-mostri5e.test.js` — Expected: PASS.
- [ ] **Step 5: Stage** i due file.

### Task 6: Demo giocabile sul tabellone

**Files:**
- Create: `js/scontro5e-demo.js` (stato della demo e reazioni ai tocchi, senza DOM; si testa in Node)
- Modify: `js/ui.js` (vista e collegamento al tabellone), `index.html` (caricare i cinque moduli nuovi nell'ordine creatura → griglia → danno → combat → ia-mostri → demo, dopo `rules5e.js`)
- Test: `test/scontro5e-demo.test.js`

**Interfaces:**
- Consumes: tutto quanto sopra; `SQ_MAPGEN.generaStanza`, `calcolaVisibilita`; `SQ_RULES5E.creaDaArchetipo`; `SQ_BRIDGE5E.convertiMostroLegacy` con i mostri dello strato da `SQ_DATA.MOSTRI` (`js/data.js`, campo `s` = strato, `elite` esclusi).
- Produces (`SQ_SCONTRO5E_DEMO`):
  - `avvia({strato, seed, archetipi = ['muro', 'ombra'], rng}) -> Demo` con `{scontro, selezione: null}`; mappa 10×8; PG sugli `spawnPg`, 3 mostri non élite dello strato sugli `spawnMostri`; se il primo di turno è un mostro, `giocaTurno` finché tocca a un PG.
  - `tocca(demo, {x, y}, {rng}) -> {demo, messaggio}` a due tocchi (scelta di Pietro, 14 dic): il primo tocco su una casella imposta `selezione = {x, y, tipo, anteprima}` senza cambiare lo scontro (`tipo: 'muovi'` con `anteprima = {percorso, costo, opportunita: [nomi dei nemici che attaccherebbero]}`; `tipo: 'attacca'` con `anteprima = {attacco, probabilita (0–1, vantaggio/svantaggio compresi), motivi}`); un secondo tocco sulla stessa casella esegue `muovi` o `attacca`; un tocco su un'altra casella cambia la selezione; casella non valida → messaggio e selezione tolta. Dopo ogni `fine` del PG, i mostri giocano da soli fino al prossimo PG.
  - `bottone(demo, 'scatto'|'disimpegno'|'schivata'|'fine', {rng})`.
  - `vista(demo) -> {pedine, celleMovimento, celleAttacco, luci, log, turnoDi, esito}`: `pedine` nel formato di `aggiornaPedine` del tabellone; `luci` = una per PG attivo (`raggioChiara: 2, raggioPenombra: 4`, più la scurovisione del PG come penombra); i mostri fuori dalla visibilità non sono in `pedine`.
- In `js/ui.js`: con `?locale&demo=scontro5e&strato=N` si apre la vista «Scontro 5e» (riquadro del tabellone con `B3D.init(box, {onCellClick, onTokenClick})`, quattro pulsanti grandi, log delle ultime 6 righe, chi è di turno, PF dei PG); nessun cambiamento alle altre viste.

- [ ] **Step 1: Write the failing tests** — `avvia` con seed fisso crea 2 PG e 3 mostri su caselle libere e diverse; `tocca` su un muro restituisce un messaggio e lascia lo stato uguale; primo tocco su casella raggiungibile mostra percorso e opportunità senza spostare il PG, il secondo lo sposta; primo tocco sul mostro mostra la probabilità di colpire (es. CA 10 e bonus +5 senza vantaggi = 0.8), il secondo attacca; `fine` fa giocare i mostri e restituisce il turno a un PG; `vista` non contiene i mostri nel buio; partita simulata con rng fisso finché `esito` non è `'vittoria'` o `'sconfitta'` entro 60 round.
- [ ] **Step 2: Run** `node --test test/scontro5e-demo.test.js` — Expected: FAIL.
- [ ] **Step 3: Implement** `js/scontro5e-demo.js`, poi la vista in `js/ui.js` e gli `<script>` in `index.html`.
- [ ] **Step 4: Run** `node --test test/*.test.js` e `node --check js/*.js js/content/*.js js/dnd5e/*.js` — Expected: tutti PASS (131 vecchi + nuovi), nessun errore di sintassi.
- [ ] **Step 5: Prova nel browser** — `python3 -m http.server` nella cartella del repo, poi Google Chrome headless su `http://localhost:8000/?locale&demo=scontro5e&strato=2` a 390×844 (telefono) e 1280×800 (PC): screenshot, nessun errore in console, due tocchi su una casella verde spostano il PG.
- [ ] **Step 6: Stage** i file.

### Task 7: Revisione e cancello

- [ ] **Step 1:** Revisione dell'intero diff con la skill superpowers `requesting-code-review` (un revisore fresco legge spec, piano e diff).
- [ ] **Step 2:** Correggere ciò che emerge, rilanciando solo i test toccati.
- [ ] **Step 3:** Cancello: mostrare a Pietro com'è (screenshot) e chiedere con una scheda se fare il commit sul ramo `dnd5e-merge`.
