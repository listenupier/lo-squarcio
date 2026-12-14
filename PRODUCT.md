# Product

<!-- impeccable:product-schema 1 -->

> Scritto con `/impeccable init` il 14 dicembre 2026 leggendo solo il repository (CLAUDE.md, README.md, CREDITS.md, `docs/superpowers/handoff-claude-code.md`, `docs/storia/bibbia.md`, `docs/il-baratro-vault/00 Canone/Tono e divieti.md`). Pietro ha risposto alle domande il 14 dicembre; ogni voce «DA DEFINIRE» è ancora una domanda aperta, non una decisione.

## Platform

web

## Users

- Un gruppo di amici che gioca insieme, a voce, nella stessa stanza o in chiamata, ognuno dal proprio telefono (anche da PC).
- Un telefono apre la lobby e tiene la partita (va tenuto acceso); gli altri entrano con il codice o il QR.
- Non c'è un master umano: tutti i giocatori sono giocatori e votano dal telefono.
- Il gioco resta «solo tra amici»: non è in pubblicazione e non cerca un pubblico esterno.
- Esperienza richiesta: zero. Chi non ha mai giocato a D&D deve poter iniziare. La prima fase è un tutorial accompagnato che spiega le regole mentre si gioca; poi l'accompagnamento sparisce, perché dopo un po' non serve più (Pietro, 14 dic 2026).
- Durata: la campagna è lunga, più incontri e molte ore di gioco, anche un mese. Non si esaurisce in una serata (Pietro, 14 dic 2026).
- Giocatori per tavolo: fino a 8. Il voto e i turni devono reggere un gruppo numeroso (Pietro, 14 dic 2026).
- Durata di un incontro: più di 2 ore. Servono salvataggi a metà partita (Pietro, 14 dic 2026).

## Product Purpose

Gioco di ruolo dark fantasy horror cooperativo, campagna lunga. Il Master è un'IA (Gemini o un endpoint compatibile OpenAI) che recita e racconta; tiri ed esiti li decide un motore di regole deterministico D&D 5e. Senza chiave o in caso di errore dell'IA il gioco usa un racconto locale e la partita non si ferma.

- DA DEFINIRE: cosa vuol dire «riuscito» per Pietro (finire la campagna? una serata che funziona senza intoppi? altro).

## Positioning

- Un tavolo di D&D 5e senza master umano: l'IA recita, il motore arbitra, il gruppo decide votando dal telefono.
- Un mondo proprio: Il Baratro come montagna della follia capovolta, una discesa verso la città di una razza antichissima non umana (fonte: *Le montagne della follia* di Lovecraft, pubblico dominio), con il vault della trama come canone.

## Operating Context

- Partita su più telefoni collegati tra loro (PeerJS); il telefono host tiene lo stato.
- Si gioca a voce: il testo del gioco deve essere leggibile ad alta voce.
- Tabellone 3D e scontri tattici su griglia (modulo `js/dnd5e`, demo `?demo=scontro5e`); demo `?locale&demo=combat&strato=N` e `?locale&demo=citta`.
- La trama vive nel vault Obsidian `docs/il-baratro-vault` e si importa nel gioco con `scripts/vault-import.js`.
- Le immagini sono servite dal branch `arte`; i prompt d'arte sono in `docs/arte/prompt-antigravity.md` e le immagini si generano con Antigravity.
- Su alcuni rami lavora anche Antigravity sul PC di Pietro.

## Capabilities and Constraints

- Web app statica HTML/JS, nessun build; librerie in `lib/` (PeerJS, qrcode-generator). Test: `node --test test/*.test.js`.
- Regole: D&D 5e nel motore (`js/dnd5e`). Razze classiche D&D con un ruolo nel Baratro, classi del motore 5e. Non usare le razze e classi dialettali di `10 Mondo e nomi`.
- Trama: quella del vault (18 capitoli, 27 finali, Notte della Bocca). Il titolo «Il Baratro» resta.
- Nomi di strati, fazioni, luoghi, personaggi e mostri: da rifare in stile semplice, Tolkien e Lovecraft (lavoro in corso). Bestiario solo da creature create da Lovecraft stesso.
- La chiave dell'IA si inserisce solo nel pannello Master IA, salvata nel browser; mai nel repository.
- `main` e `gh-pages` non si toccano senza decisione esplicita di Pietro; deploy solo con `scripts/deploy.sh`.
- Da fare secondo l'handoff: dettatura vocale per il Master IA (oggi assente; tenere sempre la scrittura); tabellone sul telefono con mappa intera a schermo, ritratti al posto delle lettere, caselle raggiungibili evidenziate, interazione a tocco ancora da provare.
- Vecchie campagne storia1/2/3 in `index.html`: da rimuovere più avanti, dopo che i salvataggi in corso sono finiti (Pietro, 14 dic 2026).
- Telefono minimo: il tabellone 3D deve reggere su un telefono di fascia media di 3-4 anni fa (Pietro, 14 dic 2026).

## Brand Commitments

- Nome: «Il Baratro». Lingua del gioco e del progetto: italiano.
- Voce (dal canone del vault): grimdark, horror, umano, crudele. Frasi brevi, presente, seconda persona plurale nelle scene. Mostra, non spiegare. Nessuna retorica epica generica, nessuna morale finale, mai dire ai giocatori cosa provano i personaggi. Aggettivi vietati: oscuro, terribile, misterioso, antico, epico, inquietante, sinistro.
- Divieti permanenti: niente nomi o elementi riconoscibili di Berserk, Dark Souls, Bloodborne, Blasphemous; niente mostri di Wizards (Mind Flayer, Beholder) né aggiunte di altri autori al mito di Lovecraft. Non copiare testo da Player's Handbook, DMG o Monster Manual: solo regole e numeri.
- Violenza sessuale: solo come conseguenza raccontata, mai mostrata, mai fatta dai giocatori, mai su minori.
- Asset esistenti: icone game-icons.net (CC BY 3.0, 114 icone elencate in CREDITS.md); font Shippori Mincho B1, Zen Kaku Gothic New, Dela Gothic One (OFL); arte nel branch `arte`.
- Berserk, Elden Ring e Darkest Dungeon restano solo come riferimento di atmosfera nei documenti interni: nessun elemento riconoscibile nel gioco né nel testo (Pietro, 14 dic 2026).

## Evidence on Hand

- Vault della trama completo: strati, personaggi, fazioni, capitoli, finali, eventi, mostri, tesori (`docs/il-baratro-vault`).
- Bibbia della campagna: `docs/storia/bibbia.md` (scritta sui nomi vecchi).
- Specifiche e piani: `docs/superpowers/specs`, `docs/superpowers/plans`.
- Gioco live, versione precedente: https://listenupier.github.io/lo-squarcio/
- Non esistono recensioni, testimonianze o dati di utilizzo: non inventarli.

## Product Principles

1. Il motore decide, l'IA racconta: nessun esito di regole affidato al modello.
2. La partita non si ferma mai: senza IA o rete si gioca con il racconto locale.
3. Il telefono è il tavolo: tutto si fa con una mano, a voce, in gruppo.
4. Si parte da zero: all'inizio il gioco insegna le regole giocando, poi si fa da parte.
5. Il canone del vault vince: tono e divieti valgono per ogni testo, anche per l'interfaccia.

## Accessibility & Inclusion

- Nessun requisito per ora: l'accessibilità si aggiunge più avanti (scelta di Pietro, 14 dic 2026).
