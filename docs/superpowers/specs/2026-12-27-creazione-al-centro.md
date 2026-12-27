# Il personaggio creato al centro (27 dic 2026)
Pietro: gli eroi pronti annoiano e sono troppo in vista, «dovrebbe essere di più sulla creazione del personaggio personalizzato».

- **Schermata iniziale**: il pulsante rosso è «Crea il tuo personaggio», con tre figure dipinte sempre diverse. Chi ha creato un eroe e non ha ancora giocato vede il suo e «Scendi con…». I cinque pronti stanno dietro «Oppure un eroe pronto».
- **Creazione** (`js/crea-v4.js`, `css/crea-v4.css`): cinque passi (Razza, Classe, Passato, Doti, Nome), si va avanti e indietro liberamente. La figura intera sta nella sala, ad altezza vera, e cambia mentre si sceglie. Si parte da una combinazione a caso, mai da un eroe pronto. Tasto «A caso».
- **Più scelte vere, stessa forza** (`js/dnd5e/creazione5e.js`): armi di partenza, trucchetti e magie, competenze, scambio tra due caratteristiche (gli stessi sei numeri della classe, spostati), abito (solo aspetto). Il numero di cose è sempre quello di `DOTAZIONE`; una scelta non valida torna al consigliato.
- **Aspetto proprio**: `pg.veste` (0 corazza, 1 cuoio, 2 tunica). Chi l'ha usa sempre la figura generica: un nano guerriero creato non è più Borin.
- **Le scelte contano**: si dice quante risposte della storia apre ogni passato, razza e classe; la paura, che prima non faceva nulla, colora le visioni sotto il 30% di Sanità (`js/visioni5e.js`).
- **Alla fine**: «Scendi da solo» o «Apri la lobby»; a partita aperta «Siediti al tavolo».
- Figure grandi: `art/crea/figure`, dal pacchetto P1 con `scripts/asset/figure-creazione.py`.
