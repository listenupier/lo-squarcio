# Il Baratro

Gioco di ruolo dark fantasy cooperativo, web app (HTML/JS statico) per telefono e PC, giocato a voce tra amici. Niente master umano: il Master è un'IA (Gemini) dietro un motore di regole deterministico (D&D 5e). Lingua del progetto e delle risposte: italiano.

Prima di agire leggi `docs/superpowers/handoff-claude-code.md`: ha lo stato, le decisioni di Pietro e i prossimi passi in ordine.

## Comandi
- Test: `node --test test/*.test.js` (283 test, devono passare). Con `node --test test/` non funziona su Node 22.
- Controllo sintassi: `node --check js/*.js js/content/*.js js/dnd5e/*.js`
- Vault (Obsidian): `docs/il-baratro-vault`; coerenza: `python3 verifica.py` nella cartella del vault, deve dare 0 problemi. Importazione nel gioco: `scripts/vault-import.js`.
- Demo: `?locale&demo=combat&strato=N` e `?locale&demo=citta` (serve un server statico, es. `python -m http.server`).

## Regole
- Non toccare `main` né `gh-pages` senza decisione esplicita di Pietro. Deploy solo con `scripts/deploy.sh` da un worktree pulito.
- Le immagini sono servite dal branch `arte`: non cancellarlo.
- Mai scrivere la chiave Gemini nel repo.
- Divieti di contenuto: niente nomi o elementi riconoscibili di Berserk, Dark Souls, Bloodborne, Blasphemous. Violenza sessuale solo come conseguenza raccontata, mai mostrata, mai fatta dai giocatori, mai su minori.
- Non copiare testo da Player's Handbook, DMG o Monster Manual (D&D): usare solo regole e numeri.

## Come Pietro vuole le risposte
Sii un consulente, non un assistente. Apri con il problema o la cosa scomoda, non con elogi. Indica la confidenza ([Certain], [Likely], [Guessing]). Se sbaglia: "non sono d'accordo perché…, farei così…, il rischio è…". Mantieni la posizione se non ci sono fatti nuovi. Pietro non è uno sviluppatore: spiega i passaggi tecnici con chiarezza.
