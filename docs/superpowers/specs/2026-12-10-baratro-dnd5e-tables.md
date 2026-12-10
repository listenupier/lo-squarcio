# Baratro D&D 5e — Database Regole, Manuali, Tabelle e Fonti Mappe

Riferimento operativo completo per il motore `js/dnd5e/`, per il tutorial e per l'integrazione con la campagna «I Nomi nella Lumite».

---

## 1. Quali manuali D&D 5e usiamo (e cosa prendiamo da ciascuno)

| Manuale / Sorgente | Ruolo in Baratro | Meccaniche estratte |
|---|---|---|
| **SRD 5.2 (PHB 2024, CC-BY-4.0)** | Ossatura principale | 6 caratteristiche, 18 abilità, Bonus Competenza, Vantaggio/Svantaggio, 14 Condizioni, **Sfinimento 2024** (−2×livello), Maestrie d'arma, 12 Classi (Lv 1–12), Riposo Breve/Lungo, Incantesimi base. |
| **Dungeon Master's Guide (DMG)** | Gestione campagne e orrore | Tabelle CD, budget incontri (XP/CR), trappole, tesori per fascia, **Follia a 3 livelli** (Breve / Lunga / Indefinita), variante Riposo Gritty/Horror. |
| **Van Richten's Guide to Ravenloft** | Psicologia e tensione | **Punteggio di Stress** (fuso nell'Eco), **Semi di Paura** (fobie che danno Ispirazione), tiri salvezza contro Orrore/Paura, sopravvissuti. |
| **Out of the Abyss** | Sopravvivenza nel sottosuolo | Oscurità oppressiva nel buio profondo, depotenziamento Scurovisione, gestione razioni/luce/acqua, accumulo progressivo di Follia da entità abissali. |
| **Xanathar's & Tasha's** | Qualità della vita | Bonus razziali flessibili (+2/+1 o +1/+1/+1), azioni d'esplorazione (Aiutare, Cercare, Studio), tabelle incontri casuali per bioma, opzioni di personalizzazione. |
| **Open5e / 5e-bits (GitHub JSON)** | Base dati strutturata | Schema JSON di riferimento per armi, armature, incantesimi e statblock mostri (`5e-bits/5e-srd-api`, `open5e/open5e-api`). |

---

## 2. Scheda del Personaggio — Formule Esatte

### 2.1 Caratteristiche e Modificatori
- **Standard Array (consigliato per principianti)**: `[15, 14, 13, 12, 10, 8]` + bonus origine `+2` e `+1` (oppure `+1/+1/+1`).
- **Modificatore**: `mod(val) = Math.floor((val - 10) / 2)`.
  - `8–9 → -1`, `10–11 → 0`, `12–13 → +1`, `14–15 → +2`, `16–17 → +3`, `18–19 → +4`, `20 → +5`.

### 2.2 Progressione Livelli 1–12 (1 Livello per Strato)

| Livello | Strato Baratro | XP Totali | Bonus Competenza (PB) | Sblocco Chiave |
|---|---|---|---|---|
| 1 | 1 — La Calata | 0 | +2 | Privilegi base di classe |
| 2 | 2 — Il Fondaco | 300 | +2 | Risorsa di classe (es. Azione Impetuosa, Astuzia) |
| 3 | 3 — I Broli | 900 | +2 | **Sottoclasse** + Incantesimi Lv 2 |
| 4 | 4 — Il Caìgo | 2.700 | +2 | **Aumento Caratteristica (+2)** o Talento |
| 5 | 5 — Lo Stormo | 6.500 | +3 | **Attacco Extra** / Incantesimi Lv 3 / Trucchetti ×2 |
| 6 | 6 — Le Discenderie | 14.000 | +3 | Privilegio di sottoclasse |
| 7 | 7 — La Sordina | 23.000 | +3 | Incantesimi Lv 4 / Difese mentali |
| 8 | 8 — Il Ribasso | 34.000 | +3 | **Aumento Caratteristica (+2)** o Talento |
| 9 | 9 — L'Ergastolo | 48.000 | +4 | Incantesimi Lv 5 |
| 10 | 10 — La Matricola | 64.000 | +4 | Privilegio di sottoclasse |
| 11 | 11 — Il Kaiadas | 85.000 | +4 | Incantesimi Lv 6 / Trucchetti ×3 |
| 12 | 12 — Il Baratro | 100.000 | +4 | **Aumento Caratteristica (+2)** (Finale) |

### 2.3 Valori Derivati
- **PF Massimi**:
  - Lv 1: `dadoVitaMax + mod(COS) + bonusRazza`
  - Lv `n > 1`: `PF(n-1) + (dadoVitaMax / 2 + 1) + mod(COS) + bonusRazza` *(media fissa arrotondata per eccesso, niente tiri sfortunati)*.
- **Classe Armatura (CA)**:
  - Senza armatura: `10 + mod(DES)` (Barbaro: `+mod(COS)`; Monaco: `+mod(SAG)`).
  - Leggera: `base + mod(DES)`.
  - Media: `base + Math.min(2, mod(DES))`.
  - Pesante: `base` (fisso).
  - Scudo: `+2 CA`.
- **Iniziativa**: `1d20 + mod(DES)`.
- **CD Incantesimi**: `8 + PB + mod(statIncantesimi)`.
- **Bonus Attacco**: `PB + mod(statArma o statIncantesimi)`.
- **Percezione Passiva**: `10 + mod(SAG) + (competente ? PB : 0)`.
- **Velocità base**: `9 m` (6 quadretti da 1,5 m) per la maggior parte delle razze; `7,5 m` (5 quadretti) per Nano/Halfling/Gnomo (in SRD 5.2 tutte a `9 m` per semplicità — usiamo **6 quadretti** per tutti tranne bonus specifici).

### 2.4 Le 18 Abilità e Mappatura dalle 3 Statistiche Legacy
| Statistica 5e | Abilità collegate | Legacy (`rules.js` / Claude) |
|---|---|---|
| **FOR** | Atletica | `FOR` |
| **DES** | Acrobazia, Furtività, Rapidità di Mano | `AGI` |
| **COS** | *(Tiri Salvezza, Concentrazione, Sfinimento)* | `FOR` (resistenza) |
| **INT** | Arcano, Indagare, Natura, Religione, Storia | `MEN` (analisi) |
| **SAG** | Addestrare Animali, Intuizione, Medicina, Percezione, Sopravvivenza | `MEN` (sensi/volontà) |
| **CAR** | Inganno, Intimidire, Intrattenere, Persuasione | `MEN` (sociale) |

### 2.5 Scala delle Classi Difficoltà (CD)
- **10** Facile · **12** Moderata · **15** Difficile · **18** Molto Difficile · **20** Quasi Impossibile.
- **Vantaggio / Svantaggio**: tira `2d20`, prendi il più alto (Vantaggio) o il più basso (Svantaggio). Non si accumulano; se presenti entrambi si annullano.
- **Critico**: `20` naturale sull'attacco colpisce sempre e raddoppia i dadi di danno. `1` naturale manca sempre.

---

## 3. Combattimento Tattico su Griglia (1 quadretto = 1,5 m)

### 3.1 Economia del Turno
Ogni turno un PG dispone di:
1. **Movimento** (di norma 6 quadretti, spezzabile prima e dopo l'azione).
2. **1 Azione**: Attaccare, Lanciare un Incantesimo, Scattare (+movimento), Disimpegnarsi (niente attacchi d'opportunità), Schivare (svantaggio agli attacchi contro di te), Aiutare (dà Vantaggio a un alleato), Nascondersi, Cercare, Usare Oggetto.
3. **1 Azione Bonus** (solo se concessa da classe, incantesimo o arma leggera).
4. **1 Reazione** per round (es. Attacco d'Opportunità quando un nemico esce dalla portata senza Disimpegnarsi, oppure *Scudo*).

### 3.2 Le 14 Condizioni (SRD 5.2)
| Condizione | Effetto sintetico nel motore |
|---|---|
| **Accecato** | Attacchi propri con Svantaggio; attacchi subiti con Vantaggio; fallisce prove di vista. |
| **Affascinato** | Non può attaccare chi lo affascina; quest'ultimo ha Vantaggio alle prove sociali. |
| **Assordato** | Fallisce prove d'udito; immune a effetti solo sonori. |
| **Spaventato** | Svantaggio a prove e attacchi se vede la fonte; non può avvicinarsi alla fonte. |
| **Afferrato** | Velocità = 0. |
| **Incapacitato** | Nessuna Azione, Azione Bonus o Reazione; perde Concentrazione. |
| **Invisibile** | Attacchi propri con Vantaggio; attacchi subiti con Svantaggio. |
| **Paralizzato** | Incapacitato, Velocità 0, fallisce TS FOR/DES; colpi da ≤1,5 m sono **Critici automatici**. |
| **Pietrificato** | Come Paralizzato + Resistenza a tutti i danni, immune a veleno/malattie. |
| **Avvelenato** | Svantaggio a tiri per colpire e prove di caratteristica. |
| **Prono** | Striscia (costo doppio); attacchi propri con Svantaggio; colpi da ≤1,5 m con Vantaggio, da distanza con Svantaggio. Alzarsi costa metà movimento. |
| **Trattenuto** | Velocità 0; attacchi propri e TS DES con Svantaggio; attacchi subiti con Vantaggio. |
| **Stordito** | Incapacitato, Velocità 0, fallisce TS FOR/DES; attacchi subiti con Vantaggio. |
| **Privo di sensi** | Incapacitato, Prono, lascia cadere oggetti, fallisce TS FOR/DES; colpi da ≤1,5 m sono **Critici automatici**. |

### 3.3 Morte e Salvezza (0 PF)
- A `0 PF` il PG cade **Privo di sensi** e a ogni turno fa un **Tiro Salvezza contro Morte** (`1d20`: `≥10` successo, `<10` fallimento; `20` torna a `1 PF`; `1` vale 2 fallimenti).
- 3 successi → **Stabilizzato**. 3 fallimenti → **Morto** (o recuperato dall'Ordine della Corda a fine scontro con +1 Cicatrice d'Eco se il party vince, per mantenere il ritmo della campagna).

### 3.4 Riposi
- **Riposo Breve** (stanza Riposo, 1 ora): spendi Dadi Vita per curare (`dadoVita + mod(COS)`), ricarichi abilità a riposo breve (Warlock, Guerriero, Monaco, ecc.) e riduci **1 Eco** (fino alla cicatrice).
- **Riposo Lungo** (Orlo o bivacco sicuro, costa **1 Razione**): ripristini tutti i PF, tutti gli slot incantesimo, metà Dadi Vita, **−1 livello di Sfinimento** e **−2 Eco** (fino alla cicatrice).

---

## 4. Meccaniche Dark Fantasy di Baratro

### 4.1 Tabella Oscurità & Luce nei 12 Strati
| Strati | Luce Ambientale | Scurovisione | Effetto senza fonte di luce |
|---|---|---|---|
| 1–2 (Calata, Fondaco) | Chiara | Normale | Nessuno |
| 3–5 (Broli, Caìgo, Stormo) | Penombra | Normale | Svantaggio su Percezione (vista) |
| 6–9 (Discenderie → Ergastolo) | Buio | Grigio (Svantaggio Percezione) | **Accecato** + TS SAG CD 12 o +1 Eco per stanza |
| 10–12 (Matricola → Baratro) | **Buio d'Eco** | **Inefficace** | **Accecato** + +1 Eco automatico per stanza senza Lumite |

*Fonti di luce*: Torcia (6 m chiara + 6 m penombra, 1 stanza), Lanterna di Lumite (9 m chiara + 9 m penombra, 1 carica ogni 2 stanze, penetra il Buio d'Eco), Trucchetto *Luce* (6 m, non penetra Buio d'Eco).

### 4.2 Tabella Eco = Stress + Follia (0–10)
| Soglia Eco | Stato | Malus Meccanico | Trigger Narrativo / Follia |
|---|---|---|---|
| 0–2 | Lucido | Nessuno | — |
| 3 | Sussurri | Nessuno | Il Master IA inserisce un sussurro diretto al PG |
| 4–6 | **Sotto Stress** | `−1` a TS su INT/SAG/CAR | Al raggiungimento di 4: tira **Follia Breve (1d6)** (dura 1 scontro/stanza) |
| 7–9 | **Fratturato** | `−2` a TS su INT/SAG/CAR | Al raggiungimento di 7: **+1 Cicatrice** + tira **Follia Lunga (1d6)** (fino a Riposo Lungo a Orlo) |
| 10 | **Smarrito** | PG perso nello strato | Diventa un nemico **Smarrito** che può riapparire negli scontri futuri |

**Tabella Follia Breve (1d6)**:
1. *Paralisi del Coro*: Incapacitato per 1 round.
2. *Sguardo Vuoto*: Svantaggio al prossimo attacco o prova.
3. *Paranoia*: Non accetta cure o Aiuto dagli alleati per 2 round.
4. *Fuga*: Deve usare il movimento per allontanarsi dalla fonte di luce o dal nemico.
5. *Riso Screziato*: Impossibile nascondersi; i nemici ti puntano per primi.
6. *Mano Tremante*: Lascia cadere un oggetto o subisce −2 al prossimo tiro per colpire.

**Tabella Follia Lunga (1d6)**:
1. *Voce Altrui*: Svantaggio alle prove di Carisma finché non riposi a Orlo.
2. *Fame di Lumite*: Se vedi lumite non raccolta, devi superare TS SAG CD 13 per ignorarla.
3. *Insonnia*: Il prossimo Riposo Breve non riduce Eco.
4. *Ombra Storta*: Vedi un alleato come un nemico al primo round del prossimo scontro (TS SAG CD 12 per riprenderti).
5. *Pelle di Cristallo*: +1 CA, ma subisci 1d4 danni necrotici se ricevi un critico.
6. *Eco Persistente*: Ogni volta che tiri 1 naturale su un d20, prendi +1 Eco.

**Tabella Semi di Paura (scelta in creazione — attiva Ispirazione quando giocata)**:
1. Buio assoluto · 2. Spazi stretti · 3. Campane/suoni metallici · 4. Sangue/mutilazioni · 5. Acqua nera · 6. Tradimento degli alleati.

---

## 5. I 5 Archetipi Consigliati per Principianti (Wizard 1-Tap)

| Archetipo | Razza + Classe | Array Assegnato (FOR/DES/COS/INT/SAG/CAR) | Kit Iniziale | Difficoltà |
|---|---|---|---|---|
| **Il Muro** | Nano Guerriero (Cavatore) | `16 / 12 / 16 / 8 / 13 / 10` | Ascia da battaglia, Scudo, Cotta di maglia, 2 Torce | Facile |
| **La Corda** | Umano Chierico (Cerusico) | `14 / 10 / 14 / 10 / 16 / 12` | Mazza, Scudo, Scaglie, *Cura Ferite*, *Benedizione*, *Fiamma Sacra* | Facile |
| **L'Ombra** | Halfling Ladro (Esattore) | `8 / 17 / 14 / 12 / 13 / 12` | Stocco, Arco corto, Cuoio, Attrezzi da scasso, Corda 15 m | Facile |
| **La Scintilla** | Elfo Mago (Lumitaro) | `8 / 14 / 13 / 17 / 12 / 10` | Bastone, *Dardo di Fuoco*, *Luce*, *Dardo Incantato*, *Scudo*, *Sonno* | Media |
| **Il Segnato** | Tiefling Warlock (Confessore) | `8 / 14 / 14 / 10 / 12 / 17` | Pugnale, Cuoio, *Deflagrazione Occulta*, *Sortilegio*, *Armatura di Agathys* | Media |

---

## 6. Budget Incontri (CR → Strato) e Selezione Incantesimi

### 6.1 Fascia CR per Strato (Party di 4 PG)
- **Strati 1–2 (Lv 1–2)**: Nemici `CR 1/4 – 1/2`, Boss `CR 1–2`.
- **Strati 3–4 (Lv 3–4)**: Nemici `CR 1/2 – 1`, Boss `CR 3–4`.
- **Strati 5–6 (Lv 5–6)**: Nemici `CR 2 – 3`, Boss `CR 5–6`.
- **Strati 7–8 (Lv 7–8)**: Nemici `CR 3 – 4`, Boss `CR 7–8`.
- **Strati 9–10 (Lv 9–10)**: Nemici `CR 5 – 6`, Boss `CR 9–10`.
- **Strati 11–12 (Lv 11–12)**: Nemici `CR 7 – 8`, Boss Finale (*L'Appello*) `CR 12–13`.

### 6.2 Incantesimi Core (selezione mirata ~40 per v4.0, espandibile a 80)
- **Trucchetti (Lv 0)**: *Luce*, *Dardo di Fuoco*, *Deflagrazione Occulta*, *Fiamma Sacra*, *Mano Magica*, *Raggio di Gelo*, *Beffa Crudele*, *Tocco Gelido*, *Guida*, *Stabilizzare*.
- **Livello 1**: *Cura Ferite*, *Parola Guaritrice*, *Benedizione*, *Scudo*, *Dardo Incantato*, *Sonno*, *Mani Brucianti*, *Onda Tonante*, *Sortilegio*, *Marchio del Cacciatore*, *Armatura di Agathys*, *Individuazione del Magico*.
- **Livello 2**: *Passo Velato*, *Ristorare Inferiore*, *Blocca Persone*, *Raggio Rovente*, *Invisibilità*, *Arma Spirituale*, *Silenzio*, *Calmare Emozioni* (sospende Follia!).
- **Livello 3**: *Palla di Fuoco*, *Controincantesimo*, *Rinascita*, *Spiriti Guardiani*, *Dissolvi Magie*, *Velocità*.
- **Livello 4–6**: *Porta Dimensionale*, *Muro di Fuoco*, *Ristorare Superiore* (cura Follia Indefinita!), *Cura Ferite di Massa*, *Disintegrazione*.

---

## 7. Catalogo Fonti Gratuite per il Database Mappe

| Fonte | Licenza | Formato | Come integrarla in Baratro |
|---|---|---|---|
| **Watabou One-Page Dungeon** (`watabou.itch.io/one-page-dungeon`) | Gratis / uso libero | **JSON + SVG + PNG** | Esporta JSON con stanze, porte, corridoi e note; uno script di import converte il JSON nel nostro formato griglia + muri 3D. |
| **Dyson Logos** (`dysonlogos.blog/maps`) | Gratis per uso personale (centinaia di mappe anche commerciali gratuite) | PNG ad alto contrasto B&N | Stile **inchiostro bianco/nero** perfetto per la palette manga di Baratro! Facile sovrapporre tinta seppia/rosso e griglia. |
| **2-Minute Tabletop** (`2minutetabletop.com`) | Gratis (pacchetti free) | PNG pronti con griglia | Ottimo per banchine (Strato 1), magazzini (Strato 2), caverne allagate (Strato 8). |
| **OpenGameArt.org** (tag `dungeon` + `CC0`) | **CC0 (Pubblico Dominio)** | Tileset PNG/WebP | Texture pavimento/muri per il generatore procedurale 3D senza rischi di copyright. |
| **Universal VTT (`.dd2vtt`)** | Standard aperto JSON | JSON (immagine base64 + `line_of_sight` + `lights` + `resolution`) | Formato nativo del nostro `MapLoader`: permette di importare in futuro qualsiasi mappa fatta con Dungeondraft o Dungeon Scrawl. |
| **Generatore Procedurale (`js/mapgen.js`)** | Codice nostro (MIT) | JSON griglia live | Genera stanze casuali per ogni strato (colonne, baratri, acqua, lumite) con seed deterministico condiviso via PeerJS. |
