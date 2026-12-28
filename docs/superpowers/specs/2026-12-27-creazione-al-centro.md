# Il personaggio creato al centro (27 dic 2026)
Pietro: gli eroi pronti annoiano e sono troppo in vista, «dovrebbe essere di più sulla creazione del personaggio personalizzato».

- **Schermata iniziale**: il pulsante rosso è «Crea il tuo personaggio», con tre figure dipinte sempre diverse. Chi ha creato un eroe e non ha ancora giocato vede il suo e «Scendi con…». I cinque pronti stanno dietro «Oppure un eroe pronto».
- **Creazione** (`js/crea-v4.js`, `css/crea-v4.css`): cinque passi (Razza, Classe, Passato, Doti, Nome), si va avanti e indietro liberamente. La figura intera sta nella sala, ad altezza vera, e cambia mentre si sceglie. Si parte da una combinazione a caso, mai da un eroe pronto. Tasto «A caso».
- **Più scelte vere, stessa forza** (`js/dnd5e/creazione5e.js`): armi di partenza, trucchetti e magie, competenze, scambio tra due caratteristiche (gli stessi sei numeri della classe, spostati), abito (solo aspetto). Il numero di cose è sempre quello di `DOTAZIONE`; una scelta non valida torna al consigliato.
- **Aspetto proprio**: `pg.veste` (0 corazza, 1 cuoio, 2 tunica). Chi l'ha usa sempre la figura generica: un nano guerriero creato non è più Borin.
- **Le scelte contano**: si dice quante risposte della storia apre ogni passato, razza e classe; la paura, che prima non faceva nulla, colora le visioni sotto il 30% di Sanità (`js/visioni5e.js`).
- **Alla fine**: «Scendi da solo» o «Apri la lobby»; a partita aperta «Siediti al tavolo».
- Figure grandi: `art/crea/figure`, dal pacchetto P1 con `scripts/asset/figure-creazione.py`.

## Aggiornamento del 28 dicembre: niente eroi pronti, abilità speciali

Pietro: «non vogliamo questi personaggi preimpostati per la storia, ognuno si crea il suo […] e poi ti scegli un'abilità speciale». Supera quanto scritto sopra sugli eroi pronti.

- Eroi pronti tolti da menu e creazione. `ARCHETIPI` resta solo per prove e demo.
- Sesto passo, **Abilità**, tra Passato e Doti: una sola fra sei (`js/dnd5e/doni5e.js`, campo `dono` della scheda).
- Regola unica: una volta a giro, nel proprio turno, gratis, su di sé o su un compagno entro 2 caselle (Punto debole: un nemico visibile entro 8).
- Chi è nato prima la sceglie dalla scheda; poi si cambia solo al campo (azione `dono`).
- Misura (3 gruppi, 12 strati, nemici più forti del 40%, tutto il gruppo con la stessa abilità): senza si perde il 2-7%, con una qualsiasi l'1-8%. Le due difensive aiutano un po' di più a restare in piedi. Un simulatore non sa aiutare i compagni: è un confronto, non una previsione.
- L'eroe di un giocatore assente non usa l'abilità.

## 28 dicembre: il passo «Aspetto»
- Sette passi: Razza, Classe, **Aspetto**, Passato, Abilità, Doti, Nome. L'abito si sceglie qui e non più con la classe.
- `js/dnd5e/aspetto5e.js` (campo `look` della scheda): pelle, capelli, colore, barba, segni sul viso, colore degli abiti, statura, corporatura, cappuccio. Solo aspetto, nessuna regola. Chi non ha `look` resta com'era.
- Si offre solo ciò che si vede (`opzioni`): niente capelli sotto il cappuccio, niente trecce sotto un mantello, niente barba e capelli al dragonide. Lo controlla `test/aspetto5e.test.js`.
- `js/specchio3d.js`: il corpo 3D dal vivo al posto della figura dipinta, dal passo Aspetto in poi. Senza WebGL resta la figura dipinta.
- Fuori: ritratti, figure della storia e scontro dipinto (strati lenti) sono uno per razza e non seguono queste scelte.
