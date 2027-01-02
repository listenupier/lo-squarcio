# 06 · Tecnica e storia delle versioni

## Architettura
HTML e JavaScript statici, niente compilazione. Il telefono di chi ospita tiene lo stato e convalida ogni azione (`js/rules.js`, `js/campagna.js`); gli altri mandano richieste. Le regole girano anche senza schermo, quindi si provano con Node. Mappa in Three.js. La guida ai file è in `CLAUDE.md`.

## Multigiocatore
- Collegamento diretto fra telefoni con PeerJS, ingresso con codice, link o QR. ExpressTURN per le reti difficili.
- Da 1 a 5 giocatori come riferimento, fino a 8 funziona e resta (23 dicembre e 2 gennaio).
- Ogni telefono manda un segno di vita: assente dopo 13 secondi, 30 se il gioco è nascosto. L'eroe dell'assente lo muove il gioco. Se sparisce chi ospita, subentra il primo della fila.
- Nessun rientro automatico: c'è il pulsante «Rientra» (29 dicembre).
- La Sanità e i segreti degli altri viaggiano cifrati alla buona: chi smonta il codice può leggerli.
Mai provato: telefoni veri, reti diverse, persone vere.

## Salvataggi
- Una partita, un identificativo; fra due copie vale quella più avanti. Se due telefoni sono andati avanti divisi nasce una copia, non si perde niente.
- Account facoltativo con Firebase, piano gratuito, per riprendere da un altro telefono anche dopo settimane. Mai fatto il primo accesso vero.
- **Le partite già salvate devono restare valide.** I `RICORDI` in `js/content/indole_v2.js` sono citati per numero: l'ordine non cambia.
- Spedizioni e Codice hanno salvataggi separati dalla campagna.
Dettagli: `../superpowers/specs/2026-12-26-account-partite-design.md` e `2026-12-26-rientro-e-assenti-design.md`.

## Pubblicazione
`dnd5e-merge` è il ramo di lavoro. `demo-v2` su `gh-pages` si aggiorna con `scripts/pubblica-demo.sh`, solo a prove verdi e potendo tornare indietro. `main` solo con l'ok di Pietro.

## Storia fino alla 012
| Quando | Che cosa |
|---|---|
| fino al 13 dic | vecchio motore «Lo Squarcio», 18 capitoli, poi superato |
| 14-16 dic | storia e canone v2, regole D&D 5e, 24 capitoli |
| 21-25 dic | Sfida, otto giocatori, armi speciali, difficoltà misurata, suoni, gioco installabile; prima serata con amici |
| 26-27 dic | account, rientro, negozio, albero, creazione al centro, giochi di squadra, musica, epilogo, indole |
| 28 dic | corpi 3D dei personaggi creati, mostri 3D dei dodici strati, fasi eroi e mostri, stanze del capitolo 2, 21 razze |
| 29-30 dic | capitoli 1-5 e 7-9 a stanze, mappa a schermo intero (online oggi: `0391807`, codice `f19d6f6`) |
| 31 dic - 2 gen | Codex: 004-006 mercato, Codice e Spedizioni; 007 legami; 008 campo, patto della fame, richiami; 009 ricordi e armature nuove; 010 ricette legate alle scelte; 011 riti del Cancello, otto nuove scorte, prove lunghe; **012** integra tutto più dodici magie e tre evocazioni |
| 2 gen | 012 unita a `dnd5e-merge` (`7d26bca`), 2121 prove verdi. Da qui la 013 la fa Claude |

Le versioni 004-012 di Codex sono cumulative: la 012 contiene le altre. Una 013 di Codex non esiste (Pietro, 2 gennaio).
