# Il Baratro — Regole D&D 5e complete e combattimento tattico (design)

Data: 14 dicembre 2026. Stato: scelte confermate da Pietro con le schede (14 dic), manca il via libera finale. Metodo: superpowers (brainstorming → design → writing-plans → test-driven-development) con i cancelli di ECC (piano approvato prima del codice, ok prima di ogni commit).

## 1. Intento e perché

Pietro vuole che il gioco si giochi come D&D 5e: combattimento a turni su griglia, in stile Baldur's Gate, semplice, su telefono e PC. Oggi non è così: lo scontro che si gioca (`js/rules.js`) è ancora il vecchio sistema (difesa, gilde, prima tutti i giocatori e poi tutti i mostri, nessun movimento). Il motore 5e (`js/dnd5e/`) esiste ma lo usano solo la scheda e il tutorial. Questo design porta tutte le regole del manuale SRD caricato da Pietro dentro il motore, e poi il combattimento del gioco sul motore.

## 2. Decisioni già prese (non riaprire)

- **SRD 5.2 come base** (14 dic). Dove il manuale 5.1 dice altro, vince la 5.2.
- **Tutte** le regole di esplorazione e ambiente del manuale (14 dic).
- **Multiclasse completo** (14 dic).
- Sanità al posto dell'Eco: SAN 0–100, iniziale SAG×5; perdita ≥10 in un colpo = follia temporanea 1d10 round; SAN <20 = follia indefinita; SAN 0 = il personaggio si dissolve. Stigmi come mutazioni permanenti. Niente Intuizione Cosmica.
- Livelli 1–20, mostri da GS 1/4 a 30. 12 classi del motore; i 6 archetipi della bibbia diventano background.
- Griglia quadrata, un telefono per giocatore, turni a iniziativa, tocco sulla casella.
- Nomi di mostri, strati e personaggi: li decide l'altra chat. Qui si usano gli identificatori attuali.
- Schede del 14 dic: **prima uno scontro piccolo ma vero** sul tabellone, poi le regole fase per fase; **mostri comuni guidati dal motore, boss dal Master IA** con il motore come riserva; **partite salvate restano col vecchio** combattimento; **nebbia di guerra sì**; **griglia piatta**; **diagonale = 1 quadretto**; **viaggio, cibo e clima solo dove la storia li usa**.

## 3. Obiettivi e non-obiettivi

Obiettivi: un motore regole 5.2 completo, deterministico (il caso passa da un `rng` iniettato, così i test sono ripetibili e l'IA Master non decide mai un esito), testato, e un combattimento tattico giocabile al tocco.

Non-obiettivi: rinominare contenuti; scrivere testo del Player's Handbook (solo regole e numeri SRD, CC-BY-4.0); cambiare `main` o `gh-pages`; altezze e volo in 3D vero (la griglia resta piatta, il volo è solo una velocità che ignora il terreno).

Anti-obiettivo: rompere le partite salvate. Il vecchio combattimento resta per i salvataggi già in corso.

## 4. Architettura

Moduli nuovi in `js/dnd5e/`, ognuno puro (dati in ingresso, esito in uscita, `rng` iniettabile), con il suo file di test. Stesso schema UMD dei file esistenti (funziona nel browser e in Node).

| Modulo | Cosa contiene |
| --- | --- |
| `creatura5e.js` | Una sola forma per PG e mostri: taglia, posizione, velocità (cammino, nuoto, scalata, volo), CA, PF, PF temporanei, resistenze/immunità/vulnerabilità, condizioni, concentrazione, risorse del turno. Converte PG del motore e schede mostro. |
| `combat5e.js` | Iniziativa (sorpresa 5.2 = svantaggio), turno (movimento, Azione, Azione Bonus, Reazione, interazione gratuita), azioni standard (Attacco, Scatto, Disimpegno, Schivata, Aiuto, Nascondersi, Preparare, Usare un oggetto, Lanciare un incantesimo, Studiare/Influenzare/Usare magia dalla 5.2), Attacco Extra, due armi, Afferrare e Spingere (5.2: TS contro CD 8 + FOR + competenza), attacchi di opportunità, Preparare con reazione. |
| `griglia5e.js` | Distanze (quadretto 1,5 m, diagonale = 1 come la 5.2), terreno difficile, taglie e spazio occupato, attraversare alleati e nemici, spremersi, prono che striscia, portata 1,5/3 m, gittata normale/lunga, copertura (mezza +2, tre quarti +5, totale) e linea di effetto calcolate dai muri della mappa. Usa le mappe di `js/mapgen.js`. |
| `danno5e.js` | La catena a 10 fasi del manuale: risorse → vantaggio/svantaggio da tutte le fonti (condizioni comprese) → d20, critico e 1 → confronto con CA e copertura → dadi danno (doppi sul critico) → immunità, resistenza, vulnerabilità → PF temporanei poi PF → concentrazione (TS COS CD max(10, metà danno), uno per ogni colpo) e 0 PF (morte istantanea se il resto ≥ PF massimi, altrimenti privo di sensi e TS contro morte; KO non letale in mischia) → **gancio orrore** → eventi per interfaccia e log. |
| `magia5e.js` | Slot (pieni, mezzi, terzi, patto del Warlock), livello incantatore multiclasse, CD e attacco magico (8 + competenza + caratteristica), spesa e recupero degli slot, incantesimi a livello superiore, concentrazione unica, regola 5.2 di un solo incantesimo con slot per turno, Arcanum Mistico. Incantesimi di 7°–9° livello come dati. |
| `progressione5e.js` | PE 1–20, competenza fino a +6, Dadi Vita e PF (con COS retroattiva), aumenti di caratteristica ai livelli 4/8/12/16/19 o talento, array standard, point buy 27, 4d6 scarta il più basso, maestria, Tuttofare, prove passive, prove di gruppo, prove contrapposte, multiclasse (prerequisiti 13, competenze parziali, Attacco Extra non cumulabile), privilegi di classe 13–20 (dopo i nomi solo per i testi). |
| `equip5e.js` | Armature mancanti (Imbottita, Pelle, Corazza ad anelli), FOR minima (−3 m), svantaggio a Furtività, penalità senza competenza, armi mancanti (frusta, alabarda, falcione, balestra a mano, rete, giavellotto già c'è), colpo senz'armi, armi improvvisate, munizioni, ricarica, versatile, lancio. |
| `ambiente5e.js` | Viaggio (ritmi, marcia forzata), cibo e acqua, caldo e freddo estremi, cadute (1d6 ogni 3 m, max 20d6), soffocamento, sott'acqua, combattimento in sella, oggetti con CA/PF/soglia di danno, veleni e malattie, sfinimento 5.2 (−2 al d20 per livello, morte a 6). |
| `sanita5e.js` | L'innesto orrore: SAN, perdite per GS (tabella della bibbia, sezione 2.1), follie temporanee e indefinite, dissoluzione a 0, Stigmi come dati con i loro effetti. Il resto del motore lo chiama solo tramite un'interfaccia (`hookOrrore`), così le regole della Sanità si possono cambiare senza toccare il combattimento. Sostituisce l'Eco nei PG 5e; `applicaEco` resta per il vecchio motore. |
| `mostri5e.js` | Scheda mostro 5e (attacchi multipli, ricarica 5–6, resistenze, sensi, taglia), azioni leggendarie, resistenza leggendaria, azioni di tana, PE per GS, calcolo della difficoltà dello scontro. Il ponte (`bridge.js`) passa da GS 10 a GS 30. I mostri veri arrivano dopo i nomi. |
| `ia-mostri5e.js` | Tattica semplice e deterministica per i mostri comuni: avvicinarsi, scegliere il bersaglio (più vicino, più ferito, o l'incantatore), usare le ricariche, ritirarsi se codardi e sotto metà PF. Per i boss il Master IA propone la mossa scegliendo da una lista di mosse legali calcolata dal motore; se la risposta manca, è lenta (oltre pochi secondi) o non è valida, decide il motore. Gli esiti restano sempre del motore. |

Collegamento al gioco (fase finale): `js/rules.js` usa `combat5e` quando tutta la compagnia è 5e; il tabellone 3D (`js/board3d.js`) mostra caselle raggiungibili, gittate e copertura, e manda tocchi come azioni. I salvataggi vecchi continuano col vecchio combattimento.

## 5. Ordine di costruzione (ogni fase = un piano e un cancello)

1. **Scontro piccolo ma vero**: `creatura5e`, `griglia5e` (movimento, distanze, portata), `danno5e` essenziale, `combat5e` minimo (iniziativa, muovi, attacca con arma, Scatto, Disimpegno, Schivata, attacchi di opportunità), `ia-mostri5e` base. Collegato al tabellone con nebbia di guerra, attivo solo per partite nuove 5e (es. `?demo=scontro5e`). Prova su telefono.
2. Resto del combattimento: copertura, Afferrare/Spingere, due armi, Aiuto, Nascondersi, Preparare, catena del danno completa, concentrazione, `sanita5e`.
3. `magia5e` + `equip5e`.
4. `progressione5e` con multiclasse (privilegi 13–20 come numeri; testi dopo i nomi).
5. `ambiente5e`.
6. `mostri5e` (leggendarie, tana, GS 30) + IA dei boss tramite Master IA. Schede dei mostri del Baratro dopo i nomi.

## 6. Dettagli lasciati al costruttore

- Portata per arma, come SRD.
- Viaggio, cibo e sella attivi in superficie e nelle Terre del Sogno; nel Baratro contano cadute, soffocamento, acqua e oggetti.

## 7. Verifica

Ogni regola ha test scritti prima del codice. I 131 test attuali devono restare verdi a ogni passo (`node --test test/*.test.js`). Nessun commit senza l'ok di Pietro.

## Requisito aggiunto (14 dic, Pietro): tutorial guidato e campagna lunga
- I giocatori possono partire da zero. Tutta la prima fase della campagna è accompagnata: le regole si spiegano mentre si gioca (prima volta che serve un'azione, una condizione, la copertura, la Sanità…). Poi gli aiuti spariscono da soli.
- Proposta tecnica: un registro per giocatore delle regole già spiegate (`spiegate: Set`), e suggerimenti contestuali nell'anteprima del tocco e nel log solo alla prima occorrenza; interruttore per riattivarli. Si aggancia al tutorial che il motore ha già.
- La campagna dura più serate (anche un mese): serve salvataggio dello stato tra sessioni (PG, SAN, follie, progressi). Va nella fase 6 (collegamento al gioco vero e multigiocatore).
- Da dettagliare con le schede prima di pianificarlo.

### Scelte tutorial e salvataggio (Pietro, schede 14 dic)
- Avvio: primo scontro guidato breve + suggerimenti nella campagna per le regole che arrivano dopo.
- Un suggerimento si mostra una sola volta per giocatore e per regola, poi sparisce (interruttore per riattivarli: da aggiungere).
- Il tutorial è per giocatore (un telefono a testa): chi sa già giocare non ne vede.
- Salvataggio automatico a fine scontro o capitolo (PF, Sanità, follie, progressi).
