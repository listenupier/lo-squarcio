# Giochi di squadra (26 dic 2026)
Chiesto da Pietro: «rompicapo e robe così divertenti o missioni di squadra». Principio: nessun telefono ha tutto, quindi bisogna parlarsi.
- Si giocano una volta, prima delle scelte della scena (`gioco` sulla scena, stato in `c.gioco`, esito in `c.giochi`). Le scelte restano tutte. «Salta» passa a maggioranza.
- **La sedia di ferro** (`c02_cella`, tipo `ferri`): cinque serrature da aprire in ordine. Metà tavolo vede i segni, metà i metalli; gli indizi parlano sempre di ciò che vede l'altra metà. Tre errori e i ferri cedono male. L'ordine e gli indizi nascono dal seme della partita; una prova controlla che la soluzione sia una sola.
- **La nave appesa** (`c03_porto`, tipo `manovra`): ogni telefono legge un ordine che vale per la leva di un altro, a tempo. Il tempo lo tiene chi ospita (`batti`, ogni 250 ms); i telefoni contano da quando vedono l'ordine. Se uno cade, le sue leve passano agli altri.
- Conseguenze: Gruvar indebolito in `c02_tenda`; in `c03_notte` si può cancellare il conto di Aldric.
- Immagini: nessuna nuova. La sedia è `cap_02`; nave e porto sono il fondale di Vessarak diviso in due strati (`scripts/giochi-nave.py`).
- Provare: `?locale&campagna=v2&demo=scena&segui&id=c02_cella&giocatori=3` e `id=c03_porto`. Con `segui` i compagni finti «parlano» sullo schermo.
- Aggiungerne uno: `js/content/giochi_v2.js`; regole `js/giochi5e.js`; schermo `js/giochi.js`, `css/giochi.css`.
