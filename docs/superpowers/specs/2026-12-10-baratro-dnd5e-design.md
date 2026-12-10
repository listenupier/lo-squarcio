# Baratro / I Nomi nella Lumite — Design v4: D&D 5e, Master IA e Tavolo 3D

Data: 2026-12-10 · Stato: bozza completa (pronta per integrazione con riscrittura narrativa Claude) · Repo: `lo-squarcio` (branch `arte`).

## 1. Intento e perché

Trasformare **I Nomi nella Lumite** da gioco a carte ultraleggero in una **vera campagna D&D 5e digitale** da giocare con gli amici (ognuno dal proprio telefono o dal proprio PC, collegati allo stesso tavolo), mantenendo la lore dark-fantasy grimdark originale (Orlo, i 12 strati, la lumite, l'Eco) ma usando le **razze classiche di D&D** (subito riconoscibili) e dinamiche fedeli a Dungeons & Dragons.

Il destinatario principale è un gruppo di amici **non esperti di D&D**: il gioco deve avere una forte identità visiva (non un template generico né un banale card-battler), guidare i principianti fin dal primo minuto con un tutorial interattivo e offrire molte ore di campagna (12+ serate) con alta rigiocabilità, mappe randomizzate e un **Master IA (Gemini API)** che sostituisce il DM umano.

## 2. Obiettivi, Non-obiettivi, Anti-obiettivi e Vincoli

### Obiettivi
- **Regole D&D 5e autentiche ma scorrevoli**: 6 caratteristiche, 18 abilità, tiri salvezza, Vantaggio/Svantaggio, azioni in combattimento, 14 condizioni, riposi brevi/lunghi, incantesimi a slot, progressione Livelli 1–12 (1 livello per strato).
- **Razze classiche D&D + Classi 5e** integrate nella lore di Orlo e mappate sui 12 emblemi già presenti in `art/em_*.webp`.
- **Meccaniche Dark Fantasy**: Oscurità progressiva nei 12 strati, Scurovisione attenuata, risorse da discesa (lumite/torce, corde, razioni), e **Eco** fuso con Stress (*Van Richten's Guide to Ravenloft*) e Follia a 3 livelli (*Out of the Abyss* / *DMG*).
- **Tabellone tattico 2.5D/3D (Three.js)** top-down/isometrico con animazioni, pedine ad inchiostro, Fog of War e luce dinamica della lumite, giocabile sia su smartphone (touch) che su desktop.
- **Master IA (Gemini API)** con output strutturato + **fallback procedurale offline** automatico se manca la chiave API.
- **Tutorial guidato ("Capitolo 0")** + creatore scheda assistito con 5 archetipi consigliati per principianti.
- **Database di mappe randomizzate** (fonti gratuite/CC + generatore procedurale su griglia compatibile Universal VTT `.dd2vtt`).
- **Integrazione pulita con Claude**: contratto dati disaccoppiato così la sceneggiatura scritta da Claude si innesta senza conflitti sul motore 5e.

### Non-obiettivi
- Implementare l'intero multiverso di D&D (centinaia di sottoclassi/incantesimi fino al livello 20): ci fermiamo ai **Livelli 1–12**, 1 sottoclasse iconica per classe (espandibile), e ~80 incantesimi selezionati utili in dungeon horror.
- Modelli 3D ad alto numero di poligoni (stile videogioco AAA): peserebbero troppo su smartphone e distruggerebbero lo stile manga a inchiostro.
- Server dedicato a pagamento per il multiplayer: resta P2P via PeerJS (l'host tiene lo stato e la chiave API opzionale).

### Anti-obiettivi
- **Paralisi da scheda**: un principiante non deve mai leggere un muro di numeri per capire cosa cliccare.
- **Allucinazioni del Master IA sulle regole**: l'IA non calcola mai HP, CA, tiri di dado o inventario — lo fa solo il motore deterministico.
- **Prosa "da IA"**: niente cliché vietati da `docs/storia/bibbia.md` ("antica oscurità", "un brivido vi percorre", ecc.).
- **Lag o batteria prosciugata su telefono**: niente loop 3D a 60 FPS continui quando il tavolo è fermo.

### Vincoli
- Hosting statico su **GitHub Pages** (`listenupier/lo-squarcio`), zero build step obbligatorio o bundle ES modules leggero.
- Sincronizzazione P2P su **PeerJS** (host = fonte di verità).
- Compatibilità con i 114 asset `.webp` già prodotti in `art/` (12 sfondi strato, 25 mostri, 12 emblemi, 6 PNG).
- Licenza pulita per le regole base: **SRD 5.2 (2024, CC-BY-4.0)** come spina dorsale, arricchita da meccaniche horror/esplorazione ispirate ai manuali D&D per uso privato/non commerciale.

## 3. Approcci considerati

### A. Tavolo di gioco (Mobile + Desktop)
1. **Combattimento a carte/menu (v3 attuale)** — Velocissimo su telefono, zero posizionamento tattico; scartato perché non restituisce il senso di una vera mappa D&D condivisa.
2. **Griglia 2D HTML5 Canvas** — Leggero e facile da programmare, ma visivamente piatto e più vicino a un prototipo che a un gioco da tavolo memorabile.
3. **Diorama 2.5D/3D leggero in Three.js (SCELTO)** — Scena WebGL con `OrthographicCamera` inclinata (isometrica/top-down commutabile), pavimento mappa texturizzato, mura basse estruse dal dato mappa, pedine **standee 2.5D** che usano i ritratti/mostri a inchiostro (`art/`), luce dinamica della lumite e Fog of War su `CanvasTexture`, dadi 3D che rotolano sul tavolo, **render-on-demand** (renderizza solo su animazione/input) con `pixelRatio <= 2` e senza `shadowMap` pesanti. Trade-off: complessità iniziale media, ma identità visiva unica e fluido anche su smartphone.

### B. Game Master (IA vs Scriptato)
1. **Solo scriptato (v3 attuale)** — Affidabile e offline, ma rigido sulle azioni creative dei giocatori.
2. **Solo LLM libero** — Massima libertà, ma rompe facilmente HP, posizioni, bilanciamento e trama dei 12 capitoli.
3. **Ibrido: Motore 5e Deterministico + Master IA Gemini (SCELTO)** — `js/rules5e.js` gestisce tutta la matematica, griglia, turni e stato campagna. Quando l'host inserisce la propria chiave **Gemini API** (salvata solo in `localStorage`, mai committata; opzionale proxy Cloudflare Worker se in futuro si vorrà condividerla senza esporla), il modulo `js/ai-gm.js` invia un contesto compatto (strato, stanza, stato party, segni di trama, regole di stile da `bibbia.md`) e riceve un JSON vincolato `{narrazione, png_battuta, prova_richiesta?, azione_motore?, scelte_suggerite[]}`. Se la chiave non è impostata o la rete cade, il gioco passa automaticamente al regista procedurale + tabelle casuali.

### C. Database Regole D&D 5e
1. **Trascrizione manuale da zero** — Lenta e soggetta a errori di bilanciamento.
2. **Chiamate live a API esterne (Open5e / dnd5eapi)** — Rischio latenza, inglese obbligatorio, dipendenza da server terzi.
3. **Database JSON locale in italiano derivato da SRD 5.2 + Open5e/5e-bits (SCELTO)** — File modulari in `js/dnd5e/` (`razze.js`, `classi.js`, `incantesimi.js`, `equip.js`, `mostri.js`, `condizioni.js`, `tabelle.js`) già tradotti, bilanciati per Livelli 1–12 e adattati all'ambientazione Baratro.

## 4. Architettura del Sistema (Sottosistemi)

```
┌──────────────────────────────────────────────────────────────────────┐
│                         UI LAYER (Mobile & Desktop)                  │
│  [Lobby/P2P]  [Wizard Scheda + Tutorial Cap.0]  [HUD Turno & Scheda] │
│  [Three.js 2.5D/3D Tabletop: Mappa, Pedine, Fog of War, Dadi 3D]     │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ Azioni giocatore (PeerJS -> Host)
┌───────────────────────────────▼──────────────────────────────────────┐
│                      HOST: FONTE DI VERITÀ                           │
│  ┌──────────────────────┐   ┌─────────────────────────────────────┐  │
│  │ js/dnd5e/rules5e.js  │◄──┤ js/dnd5e/ (Database 5e + Tabelle)   │  │
│  │ (Motore 5e + Griglia │   │ razze, classi, spell, equip, mostri │  │
│  │  + Eco/Luce/Risorse) │   └─────────────────────────────────────┘  │
│  └──────────┬───────────┘                                            │
│             │ Stato compatto + eventi                                │
│  ┌──────────▼───────────┐   ┌─────────────────────────────────────┐  │
│  │ js/ai-gm.js (Gemini) │◄──┤ js/content/ (Sceneggiatura Claude)  │  │
│  │ + Fallback Regista   │   │ + data/maps/ (DB Mappe + Procgen)   │  │
│  └──────────────────────┘   └─────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────┘
```

### 4.1 Razze classiche D&D nella lore di Baratro (9 Razze)
Usiamo nomi D&D immediati, integrati nella società di Orlo (nessun nome inventato difficile):
1. **Umano** (Cittadino dell'Orlo) — Versatile, +1 competenza extra, talento di origine gratuito.
2. **Nano** (Minatore delle Discenderie) — Resistenza al veleno, Scurovisione 18 m, +1 PF/livello, maestria su pietra e crolli.
3. **Elfo** (Esule dei Broli) — Percezione acuta, Scurovisione 18 m, immunità al sonno magico, vantaggio contro Affascinato.
4. **Halfling** (Gente delle Corde) — *Fortunato* (ritira gli 1 naturali sul d20), agile tra gli spazi stretti, vantaggio contro Spaventato.
5. **Tiefling** (Segnato dal Baratro) — Resistenza al fuoco/lumite ardente, Scurovisione 18 m, 1 trucchetto innato.
6. **Orco** (Scaricatore della Calata) — *Tenacia Implacabile* (1 volta per riposo lungo resta a 1 PF invece di cadere a 0), Scatto come azione bonus.
7. **Gnomo** (Meccanico delle Campane) — Vantaggio ai TS su INT/SAG/CAR contro magia ed Eco, competenza con attrezzi.
8. **Dragonide** (Stirpe di Scaglia) — Soffio elementale (1/riposo breve), resistenza elementale.
9. **Mezzelfo** (Sangue Misto del Fondaco) — Versatile sociale, 2 competenze abilità extra, Scurovisione 18 m.

*Nota sugli asset `art/pg_*.webp`*: i ritratti già presenti possono essere usati come **skin/aspetti alternativi** o mappati provvisoriamente (es. `calatini` → Umano, `cavatori` → Nano, `brolanti` → Elfo, `falenidi` → Tiefling/Esotico) finché non si generano 9 ritratti D&D dedicati nello stesso stile `00_stile.webp`.

### 4.2 Le 12 Classi D&D 5e mappate sui 12 Emblemi di Baratro
Ogni classe usa le regole 5e (dado vita, competenze, privilegi Lv 1–12, Maestrie d'arma SRD 5.2) e un titolo di gilda opzionale che lega il PG al mondo di Orlo usando i 12 emblemi già pronti in `art/em_*.webp`:

| Classe D&D 5e | Gilda / Ruolo a Orlo | Emblema `art/` | Dado Vita | Stat Principale |
|---|---|---|---|---|
| **Guerriero** | Cavatore / Avanguardia | `em_cavatore` | d10 | FOR o DES |
| **Barbaro** | Scorticatore | `em_scorticatore` | d12 | FOR + COS |
| **Ladro** | Esattore | `em_esattore` | d8 | DES |
| **Ranger** | Cordaio | `em_cordaio` | d10 | DES + SAG |
| **Chierico** | Cerusico | `em_cerusico` | d8 | SAG |
| **Paladino** | Campanaro | `em_campanaro` | d10 | FOR + CAR |
| **Mago** | Lumitaro | `em_lumitaro` | d6 | INT |
| **Stregone** | Smoccolatore | `em_smoccolatore` | d6 | CAR |
| **Warlock** | Confessore | `em_confessore` | d8 | CAR |
| **Bardo** | Laudese | `em_laudese` | d8 | CAR |
| **Druido** | Cucitore | `em_cucitore` | d8 | SAG |
| **Monaco** | Fondachiere | `em_fondachiere` | d8 | DES + SAG |

### 4.3 Regole Dark Fantasy integrate nel motore 5e
- **Oscurità dei 12 Strati**: ogni strato ha un livello di luce ambientale (`chiara` 1–2, `penombra` 3–5, `buio` 6–9, `buio_eco` 10–12). Regola horror (*Out of the Abyss*): la **Scurovisione** nel buio totale vede solo in scala di grigi (Svantaggio su Percezione) e **non funziona** nel *Buio d'Eco* degli strati 10–12 senza una fonte di lumite.
- **Eco = Stress (VRGtR) + Follia (OotA/DMG)**: scala `0..10` + `cicatrice` permanente.
  - `0–3`: Lucido / Sussurri (nessun malus; a 3 appare un sussurro narrativo).
  - `4–6`: **Sotto Stress** (−1 ai tiri salvezza mentali; al passaggio a 4 scatta un effetto dalla Tabella **Follia Breve**, 1d10 min).
  - `7–9`: **Fratturato** (−2 ai tiri salvezza mentali; al passaggio a 7 scatta **Follia Lunga** e +1 Cicatrice d'Eco).
  - `10`: **Smarrito** (il PG diventa un mostro controllato dal Baratro in quello strato; recuperabile solo con evento/missione).
  - **Semi di Paura (VRGtR)**: ogni PG sceglie 1 fobia in creazione; se la gioca o la affronta, ottiene **Ispirazione** (Vantaggio su un d20 a scelta).
- **Sfinimento (SRD 5.2)**: scala 1–6; ogni livello dà `−2 × livello` a tutti i test d20 e `−1,5 m × livello` alla velocità. A 6 si muore. Un Riposo Lungo sicuro rimuove 1 livello.
- **Risorse da Discesa**: 3 contatori condivisi di spedizione visibili nell'HUD (semplici su telefono): **Cariche di Lumite** (luce per 1 stanza/combattimento), **Corde** (discesa/salvataggio/trappole), **Razioni** (necessarie per Riposo Lungo).

### 4.4 Tutorial Guidato ("Capitolo 0") & Creatore Scheda per Principianti
- **Wizard Creazione PG (4 schermate)**:
  1. Scegli **Archetipo Consigliato** (5 schede pre-fatte in 1 tap: Tank Nano Guerriero, Guaritore Umano Chierico, Esploratore Halfling Ladro, Incantatore Elfo Mago, Occultista Tiefling Warlock) oppure **Personalizza**.
  2. Razza + Classe + Seme di Paura (con badge difficoltà `Facile / Media / Tattica`).
  3. Caratteristiche pre-compilate con **Standard Array `[15, 14, 13, 12, 10, 8]`** già assegnato in automatico alla classe (modificabile con drag/tap).
  4. Nome + Kit iniziale consigliato (armi, armatura, 1 oggetto di gilda, incantesimi iniziali pre-selezionati).
- **Capitolo 0 — "La Piattaforma del Taglio"** (10 minuti, giocabile in gruppo o in solo):
  - 4 micro-step guidati con frecce sull'interfaccia: (1) Muovi la pedina sulla griglia 3D, (2) Fai una Prova di Abilità con spiegazione del d20 + modificatore, (3) Combatti 2 Ratti di Sentina imparando Azione/Movimento/Vantaggio, (4) Accendi la Lumite e supera un Tiro Salvezza sull'Eco.

### 4.5 Database Mappe & Randomizzazione
- **Standard interno**: ogni mappa è un file JSON compatibile con lo schema **Universal VTT (`.dd2vtt`)** esteso con metadati Baratro (`strati: [0..11]`, `bioma`, `griglia: {cols, rows, tilePx}`, `muri[]`, `luci[]`, `spawn_pg[]`, `spawn_mostri[]`, `ostacoli[]`, `immagine_url`).
- **3 sorgenti combinate**:
  1. **Mappe curate open/free** scaricate in `art/maps/` da fonti gratuite/CC (Watabou One-Page Dungeon export JSON/PNG, Dyson Logos free commercial/personal maps, OpenGameArt CC0 dungeon tiles, 2-Minute Tabletop free packs).
  2. **Generatore procedurale client-side (`js/mapgen.js`)**: genera stanze dungeon randomizzate su griglia (BSP/cellular automata + corridoi, colonne, acqua/baratri, fonti di lumite) usando la palette a inchiostro di ogni strato, così nessuna discesa è uguale alla precedente.
  3. **Mappa macro dello strato**: rimane il grafo a nodi (6 righe) per scegliere la rotta tra le stanze; cliccando una stanza di combattimento/esplorazione si apre il **Tabellone 3D tattico**.

### 4.6 Protocollo Master IA (Gemini API) + Contratto con Claude
- **Chiamata Gemini (Structured Output JSON)**:
  - Input: `bibbia_riassunto` (regole di tono e parole vietate), `capitolo_corrente` (dai file di Claude in `js/content/`), `stato_party` (HP, Eco, condizioni, risorse), `ultima_azione_giocatore` (testo libero o scelta cliccata).
  - Output JSON rigido validato prima dell'esecuzione:
    ```json
    {
      "narrazione": "Max 90 parole, presente indicativo, stile bibbia.md",
      "png": { "id": "nessa", "battuta": "..." },
      "richiesta_tiro": { "chi": "pg_id|tutti", "tipo": "abilita|ts", "stat": "SAG", "abilita": "percezione", "cd": 13 },
      "effetti": { "eco": 0, "hp": 0, "lumite": 0, "condizione": null },
      "avvia_combattimento": null,
      "scelte_rapide": ["Azione 1", "Azione 2", "Azione 3"]
    }
    ```
- **Contratto di integrazione con la sceneggiatura di Claude**:
  - I file in `js/content/` (`storia1.js`, `storia2.js`, `eventi.js`, `png.js`, `varie.js`) restano la **trama canonica** dei 12 capitoli.
  - Aggiungiamo un adattatore (`js/dnd5e/bridge.js`) che traduce automaticamente le vecchie prove `{stat: "FOR"|"AGI"|"MEN", cd}` di Claude in prove D&D 5e (`FOR` → Atletica/FOR, `AGI` → Acrobazia/Furtività/DES, `MEN` → Percezione/Indagare/SAG/INT), e trasforma le scene scritte di Claude in **prompt-ancora** per il Master IA (o le esegue direttamente in modalità offline). In questo modo il lavoro di Claude non va buttato né bloccato.

## 5. Lasciato al costruttore
- Bilanciamento fine dei danni/PF dei 25 mostri Baratro convertiti in statblock 5e (CR 1/4 → CR 12).
- Scelta esatta della versione CDN/vendored di Three.js (`three.module.min.js` in `lib/` per funzionamento offline/GitHub Pages).
- Tuning dei gesti touch (pinch-to-zoom, pan a 1 dito, tap-to-move) su iOS Safari e Android Chrome.
