# Il Baratro

Gioco di ruolo tattico dark fantasy cooperativo in italiano, a voce tra amici. Web app in HTML e JS statico, per PC e telefono **solo in orizzontale** (riferimento 844×390). Niente master umano: motore di regole deterministico ispirato a D&D 5e, più un Master IA facoltativo (Gemini). Mondo: Aldrenn, il Taglio, la lumite, 12 strati, 24 capitoli.

## Da dove si riparte
0. `docs/fonte-di-verita/README.md`: che cosa è approvato, proposto, nel gioco, mancante. Si legge prima di toccare storia, regole o mappe. Non si inventano regole né canone: se manca qualcosa si cerca lì, poi in `docs/fonte-di-verita/fonti/` (Bibbia v0.1, provvisoria), poi si chiede a Pietro.
1. `docs/BARATRO-STATO.md`: stato vero, problemi aperti, ultima versione verificata, prossima priorità. È l'unico registro: si aggiorna lì, non si aprono altri file di stato.
2. `docs/MASTERPLAN.md`: mandato completo di Pietro (2 gennaio 2027). Dove contrasta, valgono le sue decisioni più recenti, elencate sotto.
3. `docs/superpowers/plans/2026-12-30-espansioni.md`: espansioni (ricette, patti, legami, spedizioni, catalogo). Piano di Codex: contenuti e valori NON sono mai stati approvati da Pietro.
4. Prima di ogni blocco di lavoro: `git fetch`, confronto con `origin/dnd5e-merge`. Codex può avere versioni sul PC di Pietro (`Documents\ChatGPT\dnd`) non ancora su GitHub: confrontare, mai sovrascrivere.
I documenti più vecchi in `docs/` (handoff, AVANZAMENTO, PER-CLAUDE) sono storia: non descrivono lo stato di oggi.

## Mandato
Portare il gioco alla versione completa, giocabile dall'inizio alla fine. Scegliere da soli la priorità, fare, provare, pubblicare, passare alla successiva senza aspettare un «continua». A Pietro si chiedono solo: accessi o file che ha soltanto lui, specifiche approvate davvero incompatibili, scelte creative di fondo, passi irreversibili o costosi. Una funzione non è finita perché esiste il codice: va vista funzionare.

## Decisioni di Pietro che valgono oggi
- Rami: si lavora su `dnd5e-merge`, commit e push senza chiedere. `main` solo con il suo ok. Di `gh-pages` si aggiorna da soli soltanto `demo-v2`, a prove superate (confermato il 2 gennaio 2027).
- Mai force push, mai cancellare rami o versioni altrui. Il ramo `arte` serve le immagini: non si tocca.
- Solo la quota inclusa nell'abbonamento: niente acquisti, niente servizi a pagamento. Le dipendenze nuove nel gioco richiedono valutazione (versione, licenza, motivo) e il suo ok. Prima di generare immagini si chiede.
- Nella storia ognuno crea il suo personaggio: nessun eroe pronto, nessun nome già scritto. I nemici sono mostri, non persone con attrezzi.
- Immagini dipinte ma realistiche, mai da cartone animato. Carte dei mostri: disegni di ChatGPT. I personaggi 3D devono essere quelli creati.
- Mappa degli scontri: grande, davvero tridimensionale, cupa, con luce curata. Turni a fasi (eroi, poi mostri), via di mezzo fra D&D e i giochi da tavola a stanze: si prendono le dinamiche, mai testi, nomi o immagini.
- Da 1 a 5 giocatori come riferimento; fino a 8 funziona e resta.
- «Eco» come nome sullo schermo della Sanità è nel gioco da prima del Masterplan; la vecchia risorsa Eco non va reintrodotta.

## Divieti
- Niente nomi o elementi riconoscibili di Berserk, Dark Souls, Bloodborne, Blasphemous o altri giochi.
- Violenza sessuale solo come conseguenza raccontata: mai mostrata, mai fatta dai giocatori, mai su minori.
- Niente testo copiato da Player's Handbook, DMG o Monster Manual: solo regole e numeri.
- Mai chiavi o dati privati nel repository.
- Le partite già salvate devono restare valide. I RICORDI in `js/content/indole_v2.js` sono citati per numero: non cambiarne l'ordine.

## Comandi
- Prove: `node --test test/*.test.js` (con `node --test test/` non funziona su Node 22).
- Contenuti: `node scripts/controlla-contenuti.js --tutto`, deve dare 0 errori.
- Provare a mano: `python3 -m http.server`, poi `index.html?locale&campagna=v2`. Scontro: `&demo=scontro5e&strato=N&giocatori=3`. Città: `&demo=citta`. Negozio: `&demo=negozio&cap=N`. Spedizioni: `spedizione.html`.
- Campagna a tocchi con telefoni simulati: `node scripts/partita-intera.js tel=3 minuti=9` (`da=N` riprende dal capitolo N). Schermate: `node scripts/prova-schermate.js tel`.
- Pubblicare la demo: solo `scripts/pubblica-demo.sh "messaggio"`, mai file copiati a mano. Indirizzo: https://listenupier.github.io/lo-squarcio/demo-v2/
- File js o css cambiato: alzare la sua versione `?v=` in `index.html`.
- Vault Obsidian: `docs/il-baratro-vault`; `python3 verifica.py` lì dentro deve dare 0 problemi.

## Com'è fatto
`js/rules.js` e `js/campagna.js` stato e azioni, validate da chi ospita il tavolo; `js/net.js` rete fra telefoni; `js/ui.js` schermate; `js/dnd5e/` regole; `js/content/` testi e scene; `js/board3d.js`, `scena4.js`, `luce4.js`, `materiali4.js`, `arredi3d` la mappa Three.js; `js/persona3d.js`, `mostri3d.js` i corpi; `js/versus/` la Sfida tra amici; `js/campo5e.js` il campo; `js/codice5e.js` le scoperte; `js/dnd5e/spedizione.js` le spedizioni.

## Come Pietro vuole le risposte
In italiano, brevi. Consulente, non assistente: si apre con il problema o la cosa scomoda, niente elogi. Confidenza dichiarata ([Certain], [Likely], [Guessing]). Se sbaglia: «non sono d'accordo perché…, farei così…, il rischio è…», e la posizione si tiene se non ci sono fatti nuovi. Le domande sono schede cliccabili con una raccomandazione. Non è uno sviluppatore: i passaggi tecnici vanno spiegati. Mai dichiarare provato ciò che non lo è.
