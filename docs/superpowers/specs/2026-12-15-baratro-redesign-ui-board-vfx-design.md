# Design — Redesign UI/UX, Mappa 3D, Animazioni e Style Bible Flow («Il Baratro»)

**Data:** 15 dicembre 2026  
**Repository:** `lo-squarcio` (ramo `dnd5e-merge`)  
**Stato:** Approvato (pronto per `superpowers:writing-plans`)

---

## 1. Intento e perché

Il primo passaggio di restyling (`css/pulito.css`) ha risolto i problemi di contrasto, ma l'app appare ancora come una «web app scura con box arrotondati» invece che come un gioco di ruolo dark fantasy di alta qualità. Inoltre:
- la **mappa tattica 3D** (`js/board3d.js`) e l'**interfaccia** non parlano ancora la stessa lingua visiva;
- le **animazioni di combattimento e dadi** (`js/vfx.js`, `js/dado3d.js`, `js/ui.js`) hanno disconnessioni reali nello scontro 5e (fendenti spenti sul tabellone 3D, dado fisico in plastica bianca su panno verde, timer che taglia il primo lancio);
- le **illustrazioni** da generare su Google Flow (in una chat separata) hanno bisogno di una Style Bible chiara e coerente con la nuova UI prima di produrre 100+ immagini.

Questo documento riparte **da zero** sul design (azzerando le vecchie scelte di `docs/handoff-design.md`) e fissa un'unica identità visiva per **Il Baratro**, fondendo due riferimenti scelti da Pietro:
1. **Stile UI** da *Medieval Fantasy RPG Game UI* (Zhanna B su Behance): chiaroscuro profondo, cornici geometriche a doppia linea in bronzo/oro con angoli a scalino e rombi, tipografia serif editoriale, bagliore caldo solo sull'elemento attivo — **prendendo solo lo stile, mai le meccaniche**.
2. **Stile illustrativo** da **Ben Bauchau** (*Dirge Hollow*, *Walk Among Giants*, *Fading Gate* su Behance), **spinto in chiave più dark** (atmosfera dark fantasy / Lovecraft / Berserk / Tolkien / Bloodborne, senza nomi o simboli riconoscibili di opere protette): inchiostro fine a tratteggio direzionale, velature ad acquerello opache a 2–3 colori cupi, scala monumentale e silhouette rituali leggibili.

---

## 2. Obiettivi, Non-obiettivi e Anti-obiettivi

### Obiettivi
- **Interfaccia da RPG «top tier»** su telefono e PC, coerente su tutte le schermate (Home/Lobby, Creazione, Scena narrativa, Scontro 5e 3D, Scheda, Diario, Città/Accampamento).
- **Mappa 3D coerente con la UI e le illustrazioni**: pietra scura incisa, muri scolpiti, anelli metallici bronzo/oro, segni di movimento/bersaglio leggibili.
- **Animazioni affidabili e coerenti**: fendenti/impatti `vfx.js` attivi anche nello scontro 5e sul tabellone 3D, dado fisico 3D in tema ossidiana/oro, nessun taglio da timer al primo caricamento, font/colori allineati.
- **Pulizia mirata del layout mobile**: ridurre scatole annidate in Home, compattare la barra azioni dello Scontro, evitare sovrapposizioni con la barra di navigazione in basso.
- **Style Bible pronta per la chat Google Flow**: regole di stile, gestione reference scaricate, formato lotti da 10 prompt e contratto file `art/`.

### Non-obiettivi
- **Nessuna nuova meccanica di gioco** presa dai riferimenti Behance (niente alberi abilità, codex separati o inventari a griglia non presenti in Il Baratro).
- **Nessuna generazione di immagini in questa fase** (avverrà nella chat dedicata a Google Flow).
- **Nessun intervento sul motore 5e o sui contenuti della campagna** (Sanità Fase 2b, boss C23–C24, 31 finali, eventi casuali v2, Master IA Gemini restano un filone separato da pianificare dopo).

### Anti-obiettivi (cosa renderebbe il lavoro un fallimento)
- Interfaccia che sembra ancora una web app generica (angoli tondi `10px`, pulsanti sans-serif piatti, troppi box uno dentro l'altro).
- Ritorno al vecchio «marrone fangoso / legno pesante» o perdita di leggibilità (testo scuro su fondo scuro).
- Calo di fluidità su telefoni di fascia media di 3–4 anni fa.
- Rottura dei 336+ test esistenti o della retrocompatibilità con i salvataggi v1/v2.

---

## 3. Vincoli

- **Architettura statica, zero build**: HTML + CSS + JS vanilla in `lo-squarcio/`, test con `node --test test/*.test.js`.
- **Mobile-first fino a 8 giocatori** nella stessa stanza/chiamata, uso con una mano; supporto desktop ≥ 900px preservato.
- **Telefoni di fascia media (3–4 anni)**: qualità adattiva del tabellone 3D (`sceltaQualita` + `LENTO_MS` in `js/board3d.js`) obbligatoria; nessun filtro CSS pesante su liste lunghe.
- **Contrasto WCAG AA obbligatorio**: ≥ 4,5:1 per testi normali, ≥ 3:1 per testi grandi, filetti e segni UI, bloccato da `test/contrasto.test.js`.
- **Rispetto di `prefers-reduced-motion`**: nessuna animazione continua o scossa quando attivo.
- **Canone e divieti IP**: italiano, tono grimdark sobrio; nessun nome, simbolo o creatura riconoscibile di Berserk, Dark Souls, Bloodborne, Blasphemous, Elden Ring, Darkest Dungeon o Wizards of the Coast.

---

## 4. Approcci valutati e scelta

| Approccio | Descrizione | Compromesso | Esito |
|---|---|---|---|
| **A. Sistema UI vettoriale (CSS + SVG) + Mappa 3D coerente + Fix animazioni** | Cornici geometriche stile Zhanna B (doppia linea bronzo/oro, angoli a scalino, rombi, medaglioni) in CSS + SVG puro; pulizia leggera del layout mobile; ri-armonizzazione `board3d.js`; fix delle 4 anomalie su `dado3d.js`/`vfx.js`/`ui.js`. Google Flow si occupa solo delle illustrazioni vere. | Cornici geometriche pulite e nitidissime (fedeli a Zhanna B), non pittoriche. UI completa subito senza dipendere dalla chat Flow. | **Scelto** |
| **B. UI ibrida (CSS/SVG + 5–6 texture raster da Flow)** | Come A, più sfondi/cornici pittoriche generate in Flow in `art/ui/`. | Più grana materica, ma blocca il risultato finale sulla chat Flow e rischia distorsioni/ritagli tra telefono e PC. | Scartato |
| **C. Solo pelle CSS** | Cambia solo colori/font/bordi senza toccare layout mobile, mappa 3D né animazioni. | Lascia intatti i problemi di ergonomia mobile, la mappa 3D slegata e i fendenti spenti nello scontro 5e. | Scartato |

---

## 5. Specifiche di design — Sistema UI (Stile Zhanna B)

### 5.1 Palette e token (Ossidiana + Bronzo/Oro + Accenti semantici)
Niente carbone bluastro freddo e niente marrone legno saturo: si usa un **nero-ossidiana caldissimo e profondo** con **bronzo brunito** per le strutture e **oro ambrato** per la luce attiva.

| Ruolo | Token | Valore | Uso |
|---|---|---|---|
| Fondo abisso | `--bg-0` | `#090706` | Sfondo pagina con vignettatura scura ai bordi |
| Superficie pannello | `--bg-1` | `#120F0C` | Pannelli principali e barra fissa |
| Superficie card / riga | `--bg-2` | `#1A1511` | Carte, righe lista, azioni inattive |
| Superficie rialzata / attiva | `--bg-3` | `#251D15` | Riga/carta selezionata (con lieve bagliore ambra radiale `#382613`) |
| Testo primario | `--ink-1` | `#EDE3D0` | Testi principali, titoli attivi (contrasto > 13:1 su `--bg-1`) |
| Testo secondario | `--ink-2` | `#C4B59C` | Sottotitoli, metadati, didascalie (contrasto > 8:1 su `--bg-1`) |
| Testo terziario / inattivo | `--ink-3` | `#96866E` | Tab inattivi, placeholder, disabilitati (contrasto ≥ 4,7:1 su `--bg-1`) |
| Bronzo strutturale | `--bronze` | `#7A5C30` | Cornici esterne, divisori, icone inattive (≥ 3:1 su `--bg-0`) |
| Bronzo sottile | `--bronze-dim` | `rgba(140, 106, 54, 0.34)` | Filetto interno della doppia cornice |
| Oro attivo | `--gold` | `#E6B34C` | Titoli sezione, bordo selezionato, turno attivo, tab attivo |
| Oro luce | `--gold-bright` | `#F6D78A` | Bagliore di focus, numero critico, testo attivo |
| Rubino (vita/pericolo) | `--crimson` | `#B52B31` | Pulsante rischioso/attacco, barra vita, danno, bersaglio (testo `#FFF` ≥ 5,4:1) |
| Rubino chiaro | `--crimson-l` | `#EC7A7E` | Testo errore/fallimento critico su fondo scuro |
| Lumite (movimento/magia) | `--lumite` | `#3FE0C8` | Solo caselle raggiungibili, critico/magia lumite |
| Eco (soprannaturale) | `--eco` | `#A78BFA` | Solo barra/effetti Eco e Sanità |
| Esito positivo | `--sage` | `#4EB869` | Solo spunta successo / tiro riuscito / cura |

> **Regola contrasto**: `test/contrasto.test.js` va aggiornato per leggere questi nuovi token dal nuovo foglio stile e verificare ogni coppia testo/sfondo (≥ 4,5:1) e segni UI (≥ 3:1).

### 5.2 Tipografia (font già presenti in `fonts/`, zero download esterni)
- **Marchio / Logo** (`Il Baratro`): `Grenze Gotisch` (solo testata principale e copertina Home).
- **Titoli, sezioni, tab, nomi carte e pulsanti principali**: `Shippori Mincho B1` (700/800), in **maiuscoletto/maiuscolo spaziato** (`letter-spacing: 0.12em–0.18em`), con sottile `text-shadow: 0 1px 2px rgba(0,0,0,0.85)` e lieve bagliore oro solo sull'attivo.
- **Narrazione, citazioni e testo scene**: `IM Fell English` (400 e corsivo), interlinea `1.55`, capolettera dorato.
- **Micro-UI ad alta densità (numeri stats, badge, input, cronaca breve)**: `Alegreya Sans` (500/700, `tabular-nums`) per massima nitidezza su schermi piccoli.

### 5.3 Geometria e componenti in CSS + SVG puro
- **Pannelli e carte**:
  - Angoli netti o smussati (`border-radius: 2px`), **mai** `10px–18px` da web app.
  - **Doppia cornice geometrica**: bordo esterno `1px solid var(--bronze)` + filetto interno rientrato di `3–4px` (`var(--bronze-dim)`), con piccoli **angoli a scalino / rombi** sugli elementi principali (`.mat`, `.carta`, overlay `#ov`, card tiro d20) resi via `background` SVG inline data-URI o pseudo-elementi CSS leggeri.
  - Le carte/righe selezionate passano a bordo `var(--gold)`, bagliore caldo radiale dal centro-sinistra e **marcatore a rombo dorato** sul lato sinistro.
- **Pulsanti**:
  - Stessa grammatica incisa (doppia linea sottile, angoli netti, serif spaziato):
    - **Primario / Azione chiave** (`.bt.sang` o azione confermata): fondo rubino scuro con bordo oro sottile e luce superiore `1px`.
    - **Secondario / Standard** (`.bt`): fondo ossidiana rialzata (`--bg-2` → `--bg-3`) con cornice bronzo.
    - **Fantasma / Leggero** (`.bt.leg`): trasparente con solo filetto bronzo.
    - **Disabilitato**: piatto, bordo `rgba(150,134,110,0.25)`, testo `--ink-3` (leggibile AA).
  - Altezza minima di tocco `48px` (`52px` per i primari).
- **Navigazione (testata e barra tab in basso)**:
  - Testata sobria semi-trasparente sul fondo ossidiana con filetto inferiore bronzo sfumato ai lati.
  - Barra tab in basso (`nav.tabs`): scura con filetto superiore bronzo; tab inattivo in bronzo attenuato (`--ink-3`), tab attivo in `--gold-bright` con barretta superiore + lieve bagliore ambra e icona avorio-oro.
- **Ritratti e medaglioni**:
  - Medaglioni circolari (`.pedina .anello`, ritratti PG/PNG) con anello doppio bronzo/oro, ombra portata scura e alone caldo respirante sul personaggio di turno.
- **Barre Vita ed Eco**:
  - Binario scuro incassato con cornice sottile `1px` bronzo e riempimento graduato (rubino per Vita, viola Eco per Eco/Sanità) con scatto fluido `transition: width 0.5s`.
- **Organizzazione CSS**:
  - Introdurre un nuovo foglio stile definitivo (es. `css/baratro.css`, caricato al posto di `css/pulito.css` in `index.html`, lasciando intatti i selettori di base finché non si ripuliranno `tavolo.css` e `registro.css` a design stabile). Mantenere l'aggancio opzionale `IMG.applicaUi` non distruttivo.

### 5.4 Pulizia mirata del layout mobile (5 schermate)
1. **Home / Lobby**: eliminare le doppie cornici annidate («box nel box» dentro *Entra al tavolo* e *Apri una partita*); garantire `padding-bottom` sufficiente affinché la barra tab in basso non copra mai i pulsanti.
2. **Scena narrativa / Carte**: illustrazione di scena incorniciata in alto con transizione scura morbida verso il testo; scelte di `vScena()` come **fasce orizzontali scure con bordo bronzo** che si illuminano in oro al tocco (voto a tocco senza swipe verticale che confligge con lo scroll mobile; il gesto trascinabile `.vassoio .mano` resta solo nel vecchio `vCombattimento`) *(scelta tecnica)*.
3. **Scontro tattico 3D**:
   - Mappa 3D in alto ben incorniciata con filetto bronzo; legenda compatta su una sola riga.
   - Movimento e attacco restano **tocchi diretti sulle caselle del tabellone** (come ora); `Scatto / Disimpegno / Schivata / Fine turno` restano bottoni rapidi subito visibili; **Incantesimi** e **`Rialzati`/`Liberati`** vanno in una fascia visibile dedicata (mai nascosti); solo le 6 manovre situazionali (`Afferra`, `Spingi via`, `Butta a terra`, `Aiuta`, `Nascondi`, `Prepara`) si compattano in una sezione richiudibile `<details>` a griglia 3×2 *(scelta tecnica)*.
   - Fascia del gruppo (`#fascia5e` in `fascia-gruppo5e.js`) spostata **nel flusso della pagina subito sotto il tabellone 3D**, su una sola riga scorrevole orizzontalmente (regge fino a 8 giocatori senza mai coprire pulsanti né rubare altezza fissa) *(scelta tecnica)*.
4. **Scheda personaggio**: testata con medaglione circolare + nome/livello/classe + barre Vita/Eco, sotto griglia compatta dei 6 punteggi in cornice incisa; si mantiene lo scroll verticale esistente di `vScheda()` senza introdurre nuovo stato tab, applicando il restyling ai tab `.schede` già esistenti (Creazione PG e Mercato) *(scelta tecnica)*.
5. **Diario / Cronaca**: righe scure separate da filetti sottili bronzo, citazioni in `IM Fell English` corsivo con virgolette dorate.

---

## 6. Specifiche di design — Mappa 3D (`js/board3d.js`)

Adattare il tabellone 3D esistente affinché sembri parte dello stesso mondo illustrato e della stessa UI:
- **Pavimento (`texturaPavimento`)**: spostare le lastre da grigio-marrone chiaro verso **pietra scura incisa ossidiana/ardesia** (valori medi più bassi e contrastati), con fughe nette color inchiostro (`#070504`), sottili linee di frattura e lieve variazione di strato (`STRATO_TINT`) mai fangosa.
- **Muri (`texturaMuro`)**: blocchi scolpiti scuri con bordo superiore leggermente più chiaro (luce radente calda) per staccare subito pareti e passaggi nella vista dall'alto.
- **Nebbia di guerra (`calcolaColoreFog`)**: armonizzare le due opacità (penombra / buio) su tono ossidiana-fumo scuro coerente con `--bg-0` (aggiornando il test unitario corrispondente in `test/board3d.test.js`).
- **Segni tattici**:
  - Celle raggiungibili: contorno netto verde-lumite (`#3FE0C8`), riempimento molto discreto per non sporcare la pietra.
  - Bersagli attaccabili: bordo rubino nitido (`#D94148`).
  - Pedina di turno: anello dorato caldo (`#E6B34C`) + luce torcia ambrata coerente con il chiaroscuro UI.
  - Pedine: medaglioni circolari con ghiera metallica (oro per PG, ferro/rubino per nemici) e ritratto ritagliato sul volto.
- **Performance**: nessuna geometria aggiuntiva pesante; mantenere intatti `sceltaQualita`, `LENTO_MS` e `prefers-reduced-motion`.

---

## 7. Specifiche di design — Fix e armonizzazione Animazioni (`dado3d.js`, `vfx.js`, `ui.js`)

1. **VFX di combattimento collegati allo scontro 5e sul tabellone 3D**:
   - Aggiungere in `js/vfx.js` una funzione `colpoSuPunto(x, y, tipo, opz)` che disegna fendenti, sangue, scintille, raggi arcani, anelli di cura/scudo e micro-scossa direttamente sulle coordinate schermo `(x, y)` del bersaglio.
   - Sincronizzare `colpoSuPunto` e `numeroFluttuante` **al momento in cui atterra ciascun d20** in `#tiro5e` (callback `onAtterra` in `dado3d.js`, così il danno non anticipa il risultato del dado), memorizzando le coordinate schermo (`b3dCtrl.posizioneSchermo(idPedina)`) **prima** che `aggiornaPedine` rimuova eventuali caduti *(scelta tecnica)*.
   - Arricchire solo i metadati di presentazione di `evStrutturato` in `js/scontro5e-demo.js` con un campo `stileVfx` (`lama` | `arco` | `arcano` | `cura` | `scudo`) senza alterare alcuna regola del motore 5e *(scelta tecnica)*.
   - Aggiornare i test unitari di `test/vfx.test.js`, `test/board3d.test.js` e `test/contrasto.test.js` ai nuovi colori/token.
2. **Dado fisico 3D coerente con la palette**:
   - In `js/dado3d.js` (`D3.fisico`), cambiare la configurazione di `dice-box-threejs` da plastica bianca su panno verde a **dado scuro ossidiana/bronzo con cifre chiare oro/avorio** (e superficie scura trasparente/neutra coerente con l'overlay `#ov`), e aggiornare anche il d20 2D (`D3.anima`) con facce ossidiana-pietra e cifre oro/rubino in `Shippori Mincho B1`.
3. **Fix gara di timer sul dado in `ui.js`**:
   - In `js/ui.js` (apertura overlay `#ov` con `f.k === 'dado'`), far partire il timer di chiusura automatica **dopo** la risoluzione di `D3.fisico()` (o dopo il fallback al d20 2D), invece di chiudere dopo `3000ms` fissi mentre il modulo fisico sta ancora caricando.
4. **Font e colori VFX allineati**:
   - Aggiornare i numeri fluttuanti in `js/vfx.js` (`stileNumero`, `frame`) a `Shippori Mincho B1` (o serif di sistema coerente) e ai nuovi token colore (`--crimson-l` danno, `--gold-bright` critico, `--sage` cura, `--ink-3` mancato).

---

## 8. Contratto e Style Bible per la chat Google Flow (separata)

Questa sezione serve come **brief pronto** da incollare all'inizio della seconda chat dedicata alla generazione immagini.

### 8.1 Workflow operativo
- **Reference di stile**: scaricare 6–8 tavole di Ben Bauchau in `immagini/reference/` divise per tipo:
  - `ref_personaggi/` (da *Dirge Hollow* — tavole classi)
  - `ref_ambientazioni/` (da *Dirge Hollow* key art, *Walk Among Giants*, *Fading Gate*)
  - `ref_oggetti/` (da *Dirge Hollow* — griglia oggetti)
- **Regola di generazione**: passare a Google Flow la reference del tipo corrispondente chiedendo di **mantenere esclusivamente lo stile di tratto e colorazione**, ricreando completamente soggetto, posa e composizione per *Il Baratro* in chiave **più dark**.
- **Lotti**: la chat Flow prepara **10 prompt alla volta** in inglese, con indicato per ciascuno: nome file finale, formato/proporzioni e quale immagine in `immagini/reference/` allegare. Al termine del lotto, la chat converte/rinomina i file scaricati in `.webp` in `art/` e aggiorna `IMG.files` in `js/img.js`.

### 8.2 Style Bible (Ben Bauchau spinto in chiave dark fantasy / horror cosmico)
- **Tratto**: inchiostro nero/carbone pulito e controllato (*ligne claire* + incisione a penna), contorni esterni leggermente più spessi, tratteggio direzionale parallelo per volumi, rocce, pieghe e armature; punteggiatura/granuli d'inchiostro per pietra e usura. Nessun effetto 3D plastico, nessun aerografo morbido.
- **Colore**: velature opache ad acquerello/cel-shading piatto con massimo **2–3 tinte cupe** per tavola: base ossidiana/ardesia/ferro/osso sporco + al massimo un accento atmosferico (nebbia sulfurea/lumite pallida, rosso sangue secco, viola Eco spento). Sfondi scuri o crepuscolari che si fondono bene dentro le cornici ossidiana/bronzo della UI.
- **Composizione**:
  - *Ambientazioni / Scene (`art/scena_<id>.webp`, 16:9)*: scala monumentale, pareti/rovine ciclopiche a inquadrare l'abisso, figure umane minuscole e isolate, forte controluce atmosferico.
  - *Personaggi / Classi / PNG (`art/pg_*.webp`, `art/png_*.webp`, 3:4 o 1:1 con volto nel terzo superiore per il ritaglio medaglione)*: silhouette rituali nette, equipaggiamento usurato, pose ferme e solenni su fondo scuro/neutro sobrio.
  - *Mostri (`art/nemico_*.webp`, 3:4 o 1:1)*: anatomie anomale lovecraftiane disegnate con lo stesso rigore a inchiostro, illuminate di taglio.
  - *Oggetti (`art/ogg_*.webp`, 1:1)*: isolati su fondo scuro ossidiana o pergamena spenta, silhouette iconica con piccolo effetto a inchiostro (fumo, rune, brace).
- **Divieti**: nessun elemento riconoscibile di Berserk, Bloodborne, Dark Souls, Elden Ring, Darkest Dungeon o D&D Wizards; nessuna scritta leggibile nelle immagini.

---

## 9. Cosa resta al builder (nel piano di implementazione)

- Scelta esatta della tecnica CSS/SVG per gli angoli a scalino e i rombi (es. `clip-path`, `border-image` SVG inline o pseudo-elementi) purché rispetti performance mobile e contrasto AA.
- Micro-durate e curve di transizione tra schermate e comparsa carte (`.entra`).
- Pulizia graduale delle regole ridondanti in `css/tavolo.css` e `css/registro.css` dopo aver verificato zero regressioni.
- Verifica visiva via screenshot telefono + PC (come i precedenti `23-dopo-*`) sulle 9 schermate + scontro 5e con fendenti e dado.

---

## 10. Nota sulla roadmap del resto del gioco (filone separato)

Completato (o parallelamente a) questo redesign UI/Board/VFX, il resto della backlog v2 dall'handoff sarà affrontato con il metodo Superpowers in piani separati e ordinati:
1. Master IA Gemini (test e push con chiave AI Studio).
2. Motore 5e Fase 2b (Sanità, tiro alla prima vista, follia temporanea).
3. Boss C23–C24 (Tsathoggua e Nyarlathotep come mostri veri del motore) + bilanciamento oltre il primo boss.
4. Contenuti v2: 31 finali, eventi casuali v2, ok sui 41 PNG secondari, mappe a stanze.
5. Espansione regole: multiclasse completo, esplorazione, livelli 13–20, mostri GS 30.
