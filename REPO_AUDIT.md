# REPO_AUDIT: quali strumenti servono davvero al Baratro

Sola lettura, 28 dicembre 2026, ramo `dnd5e-merge` (commit 0e0fa71). Non è stato installato né modificato niente: l'unico file scritto è questo.
Contiene tre audit: i 10 candidati, l'**ADDENDUM A** (Wicked Engine) e l'**ADDENDUM B** (altri 17 strumenti).

Sicurezza delle affermazioni: [Certain] letto nel codice o alla fonte, [Likely] deduzione forte, [Guessing] stima.
Voti: 5 risolve un blocco di oggi, 4 miglioramento chiaro e importante, 3 utile non urgente, 2 forse più avanti, 1 marginale, 0 irrilevante, incompatibile o già coperto.
Versioni e licenze lette il 28 dicembre 2026 da npm, PyPI, Hugging Face e dai file dei depositi. Dove non è stato possibile c'è scritto UNVERIFIED.

**In breve.** Dei 28 candidati nessuno va aggiunto adesso. Il guadagno concreto viene da meshoptimizer, che è già nel gioco ma stringe solo gli arredi: esteso a personaggi e mostri toglie circa il 40% della loro geometria da scaricare. Il rischio più grosso del progetto, la fluidità su un telefono vero, non lo risolve nessuno di questi strumenti: va misurato.

---

# AUDIT 1: i 10 candidati

## 1. Che gioco è

**Fatti** [Certain]
- Gioco di ruolo dark fantasy horror cooperativo, in italiano, a voce tra amici, ognuno dal proprio telefono (`README.md`, `PRODUCT.md`). Fino a 8 giocatori, campagna di 12 strati e 24 capitoli (`docs/BARATRO-STATO.md`).
- Ciclo: scena di storia, voto o scelta, giochi di squadra, esplorazione a stanze, scontro a turni su griglia con regole D&D 5e, accampamento, crescita (`js/campagna.js`, `js/squadra5e.js`, `js/dnd5e/esplora5e.js`, `js/dnd5e/combat5e.js`, `js/dnd5e/albero5e.js`). A parte c'è una sfida a carte (`versus.html`, `js/versus/`).
- Misto 2D e 3D: storia e menu sono illustrazioni in HTML e CSS, lo scontro è una scena 3D vista dall'alto di sbieco con telecamera prospettica (`js/board3d.js:504`).
- Mondo piccolo: un tabellone a caselle per volta, niente mondo aperto.
- Piattaforma: browser di telefono in orizzontale (riferimento 844×390) e PC, installabile come app (`manifest.webmanifest`, `sw.js`). Il 3D deve reggere su un telefono medio di 3-4 anni fa (`PRODUCT.md`).

**Ipotesi**
- Il gioco resta tra amici: `PRODUCT.md` dice che non è in pubblicazione. Le licenze qui sono comunque giudicate come se un giorno potesse uscire a pagamento, come richiesto.
- Il carico 3D sui telefoni è il limite tecnico principale [Likely]. `docs/BARATRO-STATO.md` riporta 360 mila triangoli per fotogramma contro 36 mila e 214 MB di texture contro 67, ma su un iPhone 13 simulato.

Fiducia su che gioco è: molto alta.

## 2. Stack e sistemi già coperti

JavaScript semplice, senza compilazione né `package.json`: circa 155 script caricati in ordine da `index.html`. three.js **0.149.0** in un file unico globale (`lib/three.min.js`, `DEPENDENCIES.md`).

| Bisogno | Come è già coperto | Dove |
|---|---|---|
| Fisica | solo il dado: cannon-es dentro dice-box-threejs. Lo scontro va a regole e caselle | `js/dado3d.js:56` |
| Terreno e livelli | piante generate, terreno e bordi per strato, arredi da Blender | `js/mapgen.js`, `js/terra4.js`, `js/luoghi4.js`, `scripts/arredi3d/` |
| Percorsi | caselle raggiungibili e strada sulla griglia; A* nelle scene dove si cammina | `js/dnd5e/griglia5e.js:29`, `js/passi.js:57` |
| Animazione | scheletro, mosse registrate con Kimodo, passi e fusioni scritti qui | `js/corpo3d.js`, `js/mosse3d.js`, `js/bestie3d.js` |
| Particelle | tela 2D sopra il tavolo, più polvere e scintille nello shader | `js/vfx.js`, `js/colpi4.js`, `js/luce4.js:440` |
| Rumore procedurale | già negli shader | `js/luce4.js:82` |
| Luce ed effetti finali | HDR, bagliore, curva da pellicola, vignetta, grana, quattro livelli di resa | `js/luce4.js`, `docs/luce-viva.md` |
| Modelli più leggeri | meshoptimizer 1.3.0, solo sugli arredi; semplificatore proprio per i corpi | `scripts/arredi3d/comprimi.mjs`, `scripts/personaggi3d/snellisci.py` |
| Materiali | 20 foto CC0 di Poly Haven | `ASSETS.md`, `js/materiali4.js` |

**Debolezze trovate**
1. Fluidità mai provata su un telefono vero (`docs/luce-viva.md`, `docs/BARATRO-STATO.md`). È il buco più importante.
2. La geometria di personaggi e mostri viaggia senza meshoptimizer: 100 pezzi, 31 MB grezzi, 11,5 MB compressi con gzip [Certain, misurato].
3. Volti 3D bocciati dall'autore; Nyarlathotep non ha ancora un modello (`docs/BARATRO-STATO.md`).
4. three.js fermo a 0.149, mentre oggi è 0.188. Gli shader ritoccati a mano rendono costoso l'aggiornamento.
5. Documenti indietro: `CLAUDE.md` parla di 283 prove, `docs/BARATRO-STATO.md` di oltre 1500; `README.md` elenca solo due librerie.

Nota: questi stessi 10 erano già stati valutati il 25 dicembre (`DEPENDENCIES.md`, «Valutate e scartate»). Rifatto da capo, l'esito è lo stesso. Di nuovo c'è la misura sui personaggi, che allora non esistevano.

## 3. Tabella

| Repo | Verdetto | Voto | Perché per il mio gioco | Sforzo | Rischio principale |
|---|---|---|---|---|---|
| meshoptimizer | ALREADY COVERED, da estendere | 3 | toglie il 40% della geometria di personaggi e mostri da scaricare | S | non aumenta i fotogrammi al secondo |
| Material Maker | ADOPT LATER | 2 | texture su misura dove Poly Haven non basta | S | altro lavoro a mano, stile da tenere coerente |
| Recast Navigation | SKIP | 1 | i percorsi ci sono già, su griglia e nelle scene | M | WebAssembly in più per niente |
| Effekseer | SKIP | 1 | colpi e magie esistono già | L | secondo disegnatore dentro la stessa tela |
| FastNoiseLite | SKIP | 1 | il rumore c'è già negli shader | S | duplicato |
| Jolt Physics | SKIP | 0 | lo scontro è a caselle, si fisica solo il dado | M | peso senza beneficio |
| ozz-animation | SKIP | 0 | animazione già scritta e in uso in 12 strati | L | riscrivere ciò che funziona |
| bgfx | INCOMPATIBLE | 0 | è per chi scrive un motore in C++ | L | rifare tutto il gioco |
| Terrain3D | INCOMPATIBLE | 0 | solo Godot 4 | L | cambio di motore |
| Voxel Tools | INCOMPATIBLE | 0 | solo Godot 4 | L | cambio di motore |

### Schede

**meshoptimizer** (1.3.0, MIT, uso commerciale libero). Tipo: strumento per preparare i file più un piccolo decodificatore. Prove: `lib/meshopt_decoder.js` è letto solo da `js/arredi3d.js`; i corpi li legge `js/persona3d.js:14`, senza decodifica. Compatibile: è già in uso. Manutenzione: bassa. Dettagli al punto 4.

**Material Maker** (MIT, programma a parte basato su Godot, non richiede di usare Godot nel gioco). Risolverebbe le materie strane che le foto non hanno, per esempio carne, feltro, pietra di città non umana, oggi disegnate negli shader (`SEGNI` in `js/luce4.js`). Manutenzione: nessuna nel gioco, conserva solo i file sorgente. La licenza MIT copre il programma; quella dei materiali condivisi dalla comunità è UNVERIFIED. Da riaprire solo se un pavimento preciso non viene bene con le foto.

**Recast Navigation** (Zlib). Libreria C++; per il web esiste `recast-navigation` 0.44.0 (MIT, 30 ottobre 2026). Compatibile, ma `griglia5e.raggiungibili` deve contare passi, taglie e terreno difficile secondo le regole: una maglia di navigazione non lo fa. Manutenzione: media.

**Effekseer** (MIT). Libreria con programma di disegno degli effetti; versione web 1.80.8, e i suoi autori ne stanno scrivendo una nuova separata. Funziona accanto a three.js, ma disegna per conto suo e «sporca» lo stato, da ripristinare a ogni fotogramma. Dovrebbe entrare nella catena HDR di `js/luce4.js`. Manutenzione: alta.

**FastNoiseLite** (MIT, versione JavaScript 1.1.1 del marzo 2024). Compatibile. Il generatore di piante lavora a pezzi e a regole (`js/mapgen.js`), non a rumore. Manutenzione: bassa, ma sarebbe un doppione.

**Jolt Physics** (5.7.0, MIT; per il web `jolt-physics` 1.1.2). Libreria. Nessun problema del gioco richiede corpi rigidi oltre al dado. Manutenzione: media.

**ozz-animation** (0.17.0, MIT). Libreria C++ che gira anche in WebAssembly, ma senza un pacchetto JavaScript ufficiale trovato: servirebbe scrivere il collegamento. Manutenzione: alta.

**bgfx** (BSD a due clausole). Libreria di disegno C/C++, anche per WebAssembly. Sostituirebbe three.js, non lo aiuterebbe. Manutenzione: molto alta.

**Terrain3D** (1.2.0-dev, MIT, richiede Godot 4.6) e **Voxel Tools** (1.7, 20 agosto 2026, MIT, Godot 4). Estensioni di editor. Il gioco non è in Godot e non ha un terreno aperto o scavabile. Nessun equivalente da proporre: la categoria non serve.

## 4. Note sui voti da 3 in su: meshoptimizer

Prova fatta fuori dal progetto, con il compressore già presente nel repo, sui 100 pezzi di `art/persona3d/pezzi` [Certain]:

| | Tutti i 100 pezzi | Il più pesante (`mirak.bin`) |
|---|---|---|
| Come sono | 31,0 MB | 942 KB |
| Con gzip, quello che già fa il sito | 11,5 MB | 333 KB |
| meshoptimizer, poi gzip | **6,7 MB** | **210 KB** |

- Il 42% dei byte in meno, senza perdite (corretto il 28 dicembre, sera: la prima stesura diceva «metà», perché misurava con un gzip più debole di quello del sito). Controprova: triangoli e legami riletti identici in 100 pezzi su 100.
- Il giocatore non scarica tutti i 100 pezzi: solo quelli del suo scontro. Il vantaggio è un primo scontro che si apre prima su rete mobile.
- Cosa **non** fa: non toglie triangoli né memoria delle immagini. Se il telefono scatta, scatterà ancora.
- Sulle armi il guadagno sarebbe minimo: lì il peso sono le immagini (`falcetto_2.glb`, 238 KB, con gzip resta 208).
- Il voto è 3 e non 0 perché la libreria è coperta, ma il suo uso no.

## 5. Da non aggiungere

- **Terrain3D, Voxel Tools**: funzionano solo dentro Godot.
- **bgfx**: serve a chi scrive un motore; qui c'è three.js.
- **ozz-animation**: rifarebbe `js/corpo3d.js`, già in gioco.
- **Jolt**: non c'è fisica da simulare oltre al dado.
- **Recast**: le regole contano caselle, non superfici.
- **Effekseer**: due sistemi di effetti da tenere allineati alla luce.
- **FastNoiseLite**: doppione.

## 6. Lista corta

1. **meshoptimizer esteso ai personaggi**. Niente di nuovo da installare.

Non ce n'è un secondo né un terzo. Material Maker resta di riserva.

## 7. Prova isolata per il numero 1 (realizzata il 28 dicembre, con l'ok di Pietro)

**Esito: riuscita.** `mirak.bin` con gzip da 333 a 210 KB (-37%); numeri riletti identici; due fotogrammi dello stesso scontro identici punto per punto; lettura da 0,5 a 3 ms su PC; 1564 prove verdi. Il 29 dicembre, con un nuovo ok di Pietro, compressi anche gli altri (130 su 131, tutti tranne `corpo.bin`). Non provato su un telefono vero.

- **Scopo**: far leggere al gioco un pezzo stretto, uguale all'originale, e misurare quanto si risparmia.
- **File**: nuovo `scripts/personaggi3d/comprimi.mjs`; lettura in `js/persona3d.js` (`leggiPezzo`), che riconosce dal suo inizio se il file è stretto e altrimenti legge come oggi; un solo mostro, `art/persona3d/pezzi/mirak.bin`; una prova nuova in `test/`.
- **Riuscita se**: dati riletti identici byte per byte; `mirak.bin` con gzip sotto i 230 KB; stessa immagine a schermo; decodifica sotto i 10 ms su PC; tutte le prove esistenti verdi.
- **Ritorno indietro**: un solo commit da annullare. I file vecchi restano leggibili.
- **Tempo**: meno di mezz'ora di lavoro mio più le prove [Guessing].
- **Prima ancora**: aprire uno scontro su un telefono vero con `?fotogrammi`. Decide se la priorità è scaricare meno o disegnare meno.

---

# ADDENDUM A: Wicked Engine

Aggiunto il 28 dicembre 2026. Valuta solo https://github.com/turanszkij/WickedEngine

## 1. Gioco e stack

Come sopra: gioco di ruolo a turni per **browser**, JavaScript e three.js 0.149, niente Godot, Unity o Unreal. Non è un prototipo iniziale [Certain]:

- circa 160 file JavaScript e, con i fogli di stile, 46 mila righe;
- 24 capitoli con 31 finali, 12 strati, 48 nemici in 3D, regole 5e complete (`docs/BARATRO-STATO.md`);
- interfaccia in 27 fogli CSS, suoni e sei brani, salvataggi e account Firebase (`js/partite.js`, `js/conto.js`);
- oltre 1500 prove automatiche; strumenti propri per creare modelli, suoni e video (`scripts/`).

Dipende dal browser per quasi tutto: HTML e CSS per l'interfaccia, WebGL per il 3D, Web Audio, PeerJS (WebRTC) per collegare i telefoni, service worker per l'app installata, Firebase per gli account. Nessuno di questi pezzi esiste in Wicked.

## 2. Che cos'è davvero Wicked Engine

Motore 3D completo in C++, con script in Lua e un editor. Versione nel codice 0.72.172, ultima annunciata 0.72.156 il 2 dicembre 2026, uscite quasi mensili [Certain].

| Voce | Stato |
|---|---|
| Linguaggi | C++17 e Lua |
| Editor | sì, con manuale; salva nel formato proprio WISCENE |
| Ray tracing in tempo reale | ombre, occlusione, riflessi e luce diffusa: **solo** con scheda grafica che ha il ray tracing in hardware |
| Path tracing | sì, ma si affina a scena ferma e riparte da capo appena qualcosa si muove: serve per immagini, non per giocare |
| Luce globale | DDGI e Surfel GI, anche senza hardware dedicato |
| Fisica | inclusa (Jolt): corpi rigidi e morbidi, ragdoll, veicoli |
| Animazione | inclusa: scheletro, IK, retargeting, umanoidi |
| Percorsi | inclusi, su griglia di voxel |
| Terreno e particelle | inclusi |
| Audio | incluso, 3D |
| Interfaccia | parziale: elementi semplici, niente di paragonabile a HTML e CSS |
| Rete | parziale: solo invio e ricezione UDP. Niente stanze, codici, WebRTC o sincronizzazione |
| Importa | OBJ, FBX, GLTF/GLB, VRM, PLY |
| Piattaforme | Windows, Linux, macOS, iOS; Xbox Series e PS5 con parti private |
| **Browser** | **assente dall'elenco ufficiale** |
| **Android** | **assente dall'elenco ufficiale** |
| Documentazione | manuale dell'editor, documenti C++ e Lua, scene ed esempi; comunità piccola |
| Licenza | MIT, uso commerciale libero |

Rischio: numero di versione ancora sotto 1.0 e, per dichiarazione nel suo codice, i numeri intermedi segnano cambi che rompono la compatibilità. Sviluppo molto legato a una persona [Likely].

## 3. Migrazione

| Resta com'è | Si converte | Si riscrive | Si perde |
|---|---|---|---|
| Testi della storia, regole come idee, nomi | 129 armi GLB (importabili) | Tutto il codice di gioco, da JavaScript a C++ o Lua | Si gioca da un link, senza installare |
| Disegni originali | 168 file `.bin` di corpi e mostri, in un formato nostro | Interfaccia: 27 fogli CSS e tutte le schermate | I telefoni Android |
| Script Blender e Python | Arredi scritti dentro file `.js` | Luce e shader di `js/luce4.js` | PeerJS, codice e QR del tavolo |
| Registrazioni dei suoni | Immagini WebP e MP3: supporto UNVERIFIED | Animazioni di `js/corpo3d.js` e `js/bestie3d.js` | App installata e aggiornamenti da soli |
| | Mappe dei materiali | Rete, salvataggi, account, prove automatiche | Firebase per il web, dado di dice-box |

- **Sforzo**: 9-24 mesi di una persona esperta [Guessing]. Incognite: rete tra telefoni, interfaccia su iOS, resa sui telefoni, assenza di Android.
- **Beneficio concreto per questo gioco**: riflessi e luce migliori su PC con scheda potente. Sui telefoni, dove si gioca, quasi niente [Likely].
- **Distanza dal video**: non ho il video, quindi il confronto preciso è UNVERIFIED. In generale quelle immagini dipendono da modelli e materiali di alta qualità, scene composte a mano e una scheda grafica da PC. Il limite di oggi sono volti, modelli e luoghi, e un altro motore li mostrerebbe uguali: solo illuminati meglio.

## 4. Verdetto

- **SKIP**
- **Voto: 0 su 5**
- **Motivo in una frase**: il gioco vive nel browser dei telefoni e Wicked Engine non supporta né il browser né Android, quindi migrare toglierebbe la possibilità di giocare come si gioca oggi.

Essendo SKIP, nessun prototipo.

---

# ADDENDUM B: altri 17 strumenti

Aggiunto il 28 dicembre 2026. Il numero 14 non era nell'elenco ricevuto.

## 1. Gioco, stack e catena dei materiali

Stack come nell'audit 1. In più, sulla catena dei materiali [Certain]:

- **Blender è già usato, ma senza aprirlo**: da Python con il pacchetto `bpy` (`scripts/arredi3d/LEGGIMI.md`, `scripts/oggetti3d/`). Le ombre sugli oggetti si calcolano con Cycles (`scripts/arredi3d/cuoci.py:21`).
- **Corpi**: dati CC0 di MakeHuman montati in codice (`scripts/personaggi3d/LEGGIMI.md`). **Mostri**: modellati in Python, con ossa proprie (`creatura.py`). **Borin**: TRELLIS.2 più ossa assegnate da uno script con misure scritte a mano solo per lui (`scripts/corpi3d/corpo.py`).
- **Movimenti**: Kimodo più pose a mano (`scripts/corpi3d/LEGGIMI.md`). **Immagini**: Gemini e ChatGPT, più foto Poly Haven (`ASSETS.md`).
- **Suoni**: registrazioni CC0 e musica scritta in Python con strumenti MIT (`scripts/suoni/`), suonati da `js/sfx.js`.
- **Animazioni dell'interfaccia**: 146 animazioni CSS più JavaScript semplice.
- **Video**: `scripts/registra-scontro.js` registra scontri veri con Playwright e ffmpeg, per far vedere i progressi. Non risultano trailer o video promozionali.

Regola già scritta nel progetto: solo versioni fissate in `lib/`, licenze MIT, Apache o BSD, mai licenze non commerciali (`DEPENDENCIES.md`, `ASSETS.md`).

## 2. Tabella

Gruppi: A gioco, B preparazione dei materiali, C automazione di programmi, D video, E cambio di motore.

| N. | Strumento | Gruppo | Verdetto | Voto gioco | Voto video | Perché per il mio progetto | Sforzo | Rischio principale |
|---|---|---|---|---|---|---|---|---|
| 12 | UniRig | B | PIPELINE ONLY, solo se si scelgono corpi generati | 3 | 0 | darebbe le ossa a figure intere create da Tripo o simili | M | serve scheda NVIDIA; ossa diverse dalle nostre |
| 07 | Three.js | A | ALREADY COVERED | 2 | 0 | è già il motore; aggiornarlo è un lavoro a parte | L | shader ritoccati a mano da rifare |
| 02 | MCP for Blender | C | ADOPT LATER | 2 | 1 | ritocchi a vista che gli script non fanno bene | M | esegue codice qualsiasi sul PC |
| 05 | Blender Skills | C | ADOPT LATER, solo insieme al 02 | 1 | 1 | istruzioni per l'agente, non strumenti | S | 95 istruzioni scritte da altri |
| 17 | HyperFrames | D | MARKETING ONLY | 0 | 2 | titoli e montaggio sopra i video che già si registrano | S | nessun trailer previsto oggi |
| 09 | Infinigen | B | SKIP | 1 | 1 | rocce e grotte, ma Poly Haven le dà già pronte | L | modelli enormi da alleggerire |
| 03 | three.quarks | A | INCOMPATIBLE con three 0.149 | 1 | 0 | gli effetti ci sono già | L | obbliga ad aggiornare three.js |
| 10 | Rapier | A | SKIP | 1 | 0 | l'unica fisica è il dado | M | rifare un dado che funziona |
| 15 | GSAP | A | SKIP | 1 | 1 | 146 animazioni CSS già in gioco | M | licenza propria, non libera |
| 18 | Tone.js | A | ALREADY COVERED | 1 | 0 | volumi, musica e ambienti già in `js/sfx.js` | M | secondo sistema audio su iPhone |
| 01 | LYGIA | A | SKIP | 1 | 0 | rumore, bagliore e curve già in `js/luce4.js` | M | **licenza non commerciale** |
| 11 | Postprocessing | A | ALREADY COVERED | 0 | 0 | HDR, bagliore e pellicola già fatti su misura | L | perdita dei quattro livelli di resa |
| 13 | GPU Pathtracer | D | SKIP | 0 | 1 | immagini belle da ferme: le fa già Cycles | L | vuole three 0.187 e WebGPU |
| 16 | Lottie | A | SKIP | 0 | 1 | richiede animazioni di After Effects, che non ci sono | M | catena di lavoro nuova |
| 04 | CesiumJS | A | SKIP | 0 | 0 | il mondo è inventato, niente mappe reali | L | dati a pagamento per uso commerciale |
| 08 | Genesis | B | SKIP | 0 | 0 | simulatore per robot | L | fuori tema |
| 06 | Unreal MCP | C | SKIP (nome AMBIGUOUS) | 0 | 0 | il progetto non usa Unreal | L | cambio di motore |

### Schede

**01 LYGIA** (1.4.1). Compatibile come linguaggio (GLSL). Licenza doppia: Prosperity 3.0, che permette l'uso commerciale solo per 30 giorni di prova, oppure Patron per chi sostiene il progetto. Per un gioco tra amici si potrebbe usare; con l'ipotesi di vendita no, e va contro la regola del progetto. Manutenzione: media, i pezzi vanno copiati negli shader a mano.

**02 MCP for Blender + 05 Blender Skills**, un solo flusso di lavoro.
- 02: versione 2.7.0 del 21 dicembre 2026, licenza **GPL 3** (la versione vecchia `blender-mcp` era MIT). La GPL riguarda il programma: i modelli creati restano nostri [Likely]. 05: versione 2.2.0, MIT, sono testi.
- Prove: la catena attuale è in script ripetibili (`scripts/personaggi3d/`). Un agente che modella a mano nel programma aperto non lo è: ogni modifica andrebbe rifatta.
- Esegue codice: sì, qualsiasi Python dentro Blender, con accesso a file e rete del PC. C'è `BLENDER_MCP_SAFE_MODE=1`, spento di norma, che blocca gli script rischiosi.
- Installazione: 02 usa `uv` e un'aggiunta per Blender e modifica le configurazioni degli agenti trovati; 05 usa `npx` direttamente da GitHub o copia cartelle.
- Rete: ascolta sul computer stesso; esposto fuori non ha password né cifratura.
- Raccolta dati: di norma un registro anonimo minimo; si spegne con `DISABLE_TELEMETRY=true`.
- Per fissare la versione: `mcp-for-blender==2.7.0`; per 05 un commit preciso, letto prima di copiarlo.
- Prima dell'uso: copia dei file `.blend`, cartella di lavoro separata, niente chiavi a pagamento inserite, modo sicuro acceso, conferma a mano di ogni comando.
- I modelli presi da Sketchfab o dai generatori hanno licenze loro, una per una.
- Manutenzione: media, versioni molto frequenti.

**03 three.quarks** (0.18.0, MIT). Vuole three 0.182 o più. Nessuna versione vecchia dichiara la 0.149: a inizio 2023 si passa da quelle fatte per la 0.146 a quelle per la 0.153. Prove: `js/vfx.js` e `js/colpi4.js`. Manutenzione: media.

**04 CesiumJS** (1.148.1, Apache 2.0). Il codice è libero, i dati no: il piano gratuito di Cesium ion è indicato «Evaluation Only» e quello commerciale parte da 149 dollari al mese. Manutenzione: alta.

**06 Unreal MCP**. Non cercato a fondo, come richiesto. Nomi credibili: `runreal/unreal-mcp` (MIT), `chir24/unreal_mcp` (MIT), `IvanMurzak/Unreal-MCP` (Apache 2.0). Quale fosse nel video è AMBIGUOUS. Come categoria, controllano l'editor e vanno trattati come capaci di eseguire codice; permessi e sicurezza dei singoli UNVERIFIED.

**07 Three.js** (oggi 0.188.0, MIT). Già in uso. Aggiornare significa passare dal file unico ai moduli e ricontrollare ogni shader agganciato con `onBeforeCompile` (`js/luce4.js`, `js/scena4.js`, `js/arredi3d.js`, `js/corpo3d.js`). Oggi nessun problema lo richiede. Il dado porta dentro una seconda copia di three (0.143).

**08 Genesis** (1.7.0, Apache 2.0). Python e PyTorch, simulazione per robotica. Nessuna uscita utile per un gioco a turni. Le licenze di renderer e moduli aggiuntivi sono UNVERIFIED.

**09 Infinigen** (1.27.0, BSD a tre clausole). Genera scene in Blender, con esportazione verso altri formati. Tutto da alleggerire: qui un arredo sta sotto 3.500 triangoli (`test/arredi3d.test.js:127`). Servono anche rifare le immagini e adattare alla vista dall'alto. Collisioni e percorsi non servono, li danno le caselle. Requisiti di macchina precisi: UNVERIFIED.

**10 Rapier** (0.21.0, Apache 2.0). Compatibile col web in WebAssembly. Rispetto a cannon-es, fermo al 2022, è più curato, ma il dado funziona ed è già stato corretto a mano (`DEPENDENCIES.md`). Da riaprire solo se il dado si rompe. Manutenzione: media.

**11 Postprocessing** (6.39.6, Zlib). La versione attuale vuole three da 0.168 in su; la 6.30 accetta 0.149. Sarebbe quindi montabile, ma `js/luce4.js` fa già lo stesso con in più nitidezza e scelta automatica della resa. Manutenzione: media.

**12 UniRig**: vedi il punto 3.

**13 GPU Pathtracer** (0.0.31, MIT). Vuole three 0.187 e avverte che la parte WebGPU non è stabile. Non può reggere lo scontro in tempo reale su un telefono [Likely].

**15 GSAP** (3.15.1). Licenza propria gratuita: uso commerciale permesso su siti e applicazioni web, vietato in strumenti concorrenti di Webflow. La pagina non nomina i giochi. Non è MIT, quindi fuori dalla regola del progetto.

**16 Lottie** (5.13.0, maggio 2025, MIT). Le animazioni scaricate hanno licenze proprie. Nessun file di After Effects nel progetto.

**17 HyperFrames** (0.10.80, Apache 2.0). Trasforma pagine HTML in MP4 con Chrome e ffmpeg; vuole Node 22.19. Fa in più rispetto a `scripts/registra-scontro.js` titoli, montaggio e sottotitoli. Musica, caratteri e filmati usati restano con le loro licenze. Cambia versione di continuo: fissarla. Raccolta dati: da verificare nella sua pagina, UNVERIFIED.

**18 Tone.js** (15.1.22, aprile 2025, MIT). Serve a comporre musica nel browser. Qui i brani sono file già pronti e `js/sfx.js` gestisce anche i blocchi dell'audio su iPhone. I campioni sonori hanno licenze separate.

## 3. Note sui voti da 3 in su: UniRig

**Problema che risolve.** Se si passa a figure intere generate dai dipinti, ogni modello arriva senza ossa. Lo script di oggi (`scripts/corpi3d/corpo.py`) ha posizioni scritte a mano per Borin: per 54 figure non regge.

**Alla fonte** [Certain]
- Codice MIT, pesi MIT su Hugging Face. Addestrato su modelli di Objaverse, che hanno licenze miste: i termini di ogni singolo modello sono UNVERIFIED.
- Vuole una scheda NVIDIA (CUDA) con almeno 8 GB di memoria video. Il PC delle misure in `docs/luce-viva.md` ha una Intel UHD: lì non gira. Servirebbe Colab.
- Entra GLB, esce FBX o GLB con ossa e pesi.
- Gli stessi autori indicano un successore, **SkinTokens** (MIT, 14 GB di memoria video), dichiarato molto più preciso sui pesi.

**Lavoro che resta**: far corrispondere le sue ossa ai nomi di `OSSA` in `js/corpo3d.js:9`, ridurre i triangoli, controllare spalle, dita e gonne, attaccare l'arma alla mano. Versioni leggere a distanza, collisioni e percorsi non servono.

**Alternativa da provare prima** [Likely]: i 18 corpi già pronti hanno ossa e pesi giusti. Per figure umane nella stessa posa si possono copiare i pesi dal corpo più simile. Costa meno, gira ovunque e le ossa sono già quelle del gioco.

**Motivo per saltarlo**: se la prova con Tripo non convince, non serve a niente.

## 4. Da non aggiungere

- **LYGIA**: licenza non commerciale.
- **three.quarks, GPU Pathtracer**: costringono a cambiare versione di three.js per cose già coperte.
- **Postprocessing, Tone.js**: doppioni di `js/luce4.js` e `js/sfx.js`.
- **GSAP, Lottie**: l'interfaccia è già animata; la prima ha licenza propria, la seconda vuole After Effects.
- **Rapier**: si cambierebbe il motore di un dado che funziona.
- **CesiumJS, Genesis, Unreal MCP**: non riguardano questo gioco.
- **Infinigen**: molto lavoro per ciò che Poly Haven offre già leggero e CC0.
- **MCP for Blender e Blender Skills, per ora**: rischio sul PC e risultati non ripetibili.

## 5. Lista corta per gioco e materiali

1. **UniRig**, solo se un corpo intero generato viene approvato **e** la copia dei pesi dai corpi attuali non basta.

Oggi quindi: niente da installare.

## 6. Lista corta per i video

1. **HyperFrames**, solo il giorno in cui si vuole un trailer. Per mostrare i progressi basta `scripts/registra-scontro.js`.

## 7. Prova isolata per il numero 1 (non realizzata)

- **Scopo**: capire quale strada dà ossa buone a una figura intera: UniRig oppure la copia dei pesi.
- **Materiale**: un solo modello, l'umano uomo intero a mani vuote già previsto per la prova Tripo. Tutto fuori dal gioco.
- **Passi**: copiare i pesi dal corpo umano esistente; far girare UniRig su Colab con un commit fissato; muovere i due risultati con le stesse mosse, attesa, corsa e colpo, alla distanza della mappa.
- **Riuscita se**: gomiti, spalle e ginocchia non si strappano; i piedi restano a terra; l'arma sta in mano; meno di 28 mila triangoli, come i corpi di oggi. UniRig vince solo se è visibilmente migliore.
- **Pulizia**: nomi delle ossa, riduzione dei triangoli, correzione dei pesi su mani e vesti.
- **Ritorno indietro**: cancellare la cartella di prova. Il gioco non viene toccato.
- **Tempo**: 2-4 ore, quasi tutte per preparare Colab [Guessing].

---

# Limiti di questo audit

- Le pagine dei depositi su GitHub non erano raggiungibili direttamente: date degli ultimi commit e problemi aperti sono UNVERIFIED dove non citati.
- Nessuno strumento è stato eseguito. L'unica misura è quella di meshoptimizer, con i file già presenti nel repo.
- I video da cui vengono gli elenchi non sono stati visti.

# Fonti principali

[meshoptimizer](https://github.com/zeux/meshoptimizer) · [Jolt](https://github.com/jrouwe/JoltPhysics) · [recast-navigation per il web](https://www.npmjs.com/package/recast-navigation) · [Effekseer per il web](https://github.com/effekseer/EffekseerForWebGL) · [Material Maker](https://github.com/RodZill4/material-maker) · [Wicked Engine, funzioni](https://github.com/turanszkij/WickedEngine/blob/master/features.txt) · [Wicked Engine, uscite](https://turanszkij.itch.io/wicked-engine/devlog) · [licenza LYGIA](https://github.com/patriciogonzalezvivo/lygia/blob/main/LICENSE.md) · [MCP for Blender](https://github.com/ahujasid/mcp-for-blender) · [Blender Skills](https://github.com/arjun988/blender-skills) · [UniRig](https://github.com/VAST-AI-Research/UniRig) · [SkinTokens](https://github.com/VAST-AI-Research/SkinTokens) · [licenza GSAP](https://gsap.com/community/standard-license/) · [prezzi Cesium ion](https://cesium.com/platform/cesium-ion/pricing/) · [HyperFrames](https://github.com/heygen-com/hyperframes)
