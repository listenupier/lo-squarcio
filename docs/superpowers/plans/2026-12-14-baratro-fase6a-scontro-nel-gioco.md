# Il Baratro — Fase 6a: lo scontro 5e nel gioco vero (piano)

> Metodo: superpowers writing-plans → TDD → revisore (modello economico) → ok di Pietro prima del commit su `dnd5e-merge`.
> Base: fasi 1 e 2 (demo `?demo=scontro5e`). Oggi il gioco vero usa ancora il vecchio combattimento (`js/rules.js`, `S.combat`).

## Scelte di Pietro (schede, 14 dic)
- Turno non giocato: dopo 90 secondi il PG fa Schivata e passa (come il vecchio `tick`).
- Nebbia di guerra condivisa: tutti vedono ciò che vede il gruppo.
- Salita di livello: **sceglie il giocatore**. Le scelte (sottoclasse, aumenti, poteri, incantesimi) dipendono dai dati di classe che finora arrivano solo al livello 12: la schermata di scelta si fa nella fase 4. Qui: livello e PF aumentano da soli, le scelte restano «in sospeso» (`pg.scelteInSospeso`) finché la fase 4 non le mostra.
- Sconfitta del gruppo: come ora (città, metà lumite, si riprova). Nessuna morte definitiva.
- Vecchi salvataggi: restano col vecchio combattimento (`S.combat`).

## Scelte tecniche mie (senza schede)
- Lo scontro gira solo sul telefono dell'host; i client inviano azioni e ricevono lo stato.
- Stato dello scontro in `S.combat5e`, tutto serializzabile in JSON: niente funzioni dentro. Caselle, creature, ordine, round, turno, log, seed e contatore dei tiri.
- Dadi deterministici dal seed salvato (mulberry), così un salvataggio ripreso dà gli stessi tiri.
- Le funzioni (gancio Sanità, visibilità) si ricollegano a ogni caricamento (`riattacca`).
- Un gruppo con anche un solo PG vecchio usa il vecchio combattimento (niente gruppi misti).

## Compiti (ognuno: test prima, poi codice)
1. **`js/scontro5e-live.js`** (nuovo, senza DOM): `avvia(S, mostri, seed)`, `applica(S, mossa, {dev})` (solo il proprietario del PG di turno; mostri e PG impazziti giocano da soli), `tick(S, ora)` (90 s), `chiudi(S)`, `serializza`/`riattacca`.
2. **Fine scontro**: `vittoria5e` e `sconfitta5e` riportano PF, stato, Sanità e follie nei PG di `S.pgs`, danno XP, lumite e oggetti come il vecchio `vittoria()`, rimettono la fase e azzerano `S.combat5e`.
3. **`js/rules.js`**: `iniziaCombattimento` apre `S.combat5e` se tutti i PG attivi sono 5e. XP e livello per i PG 5e (`daiXp`, PF) senza rompere i vecchi.
4. **`js/campagna.js`**: nuove azioni `s5e:*` con controllo del proprietario; `tick` anche per lo scontro 5e.
5. **`js/ui.js`**: la vista legge `S.combat5e` (condiviso) invece di `APP.scontro5e`; i tocchi passano da `NET.manda` come le altre azioni; il tabellone mostra la nebbia del gruppo.
6. **Master IA**: `masterStato` dice che c'è uno scontro e il suo esito; il Master non decide le mosse dei mostri comuni.
7. **Test**: andata e ritorno JSON, proprietario del turno, timeout, vittoria e sconfitta, vecchio salvataggio intatto, gruppo misto, partita simulata a 1-5 PG.
8. **Prova**: due schede del browser con `?locale` (un host e un giocatore) e screenshot.

## Rischi
- Rete: lo stato intero viene ritrasmesso a ogni azione; il log dello scontro va limitato (ultime 40 righe) per tenere piccolo il messaggio [Likely].
- `daiXp` e PF dei PG 5e oggi si appoggiano alle gilde vecchie: va corretto con attenzione ai vecchi PG.
- Dimensione del salvataggio in localStorage.

## Fuori da questa fase
Cure, magia e oggetti nello scontro (fase 3), schermata delle scelte di livello e livelli 13-20 (fase 4), tutorial guidato, ritocco dei dati dei mostri.
