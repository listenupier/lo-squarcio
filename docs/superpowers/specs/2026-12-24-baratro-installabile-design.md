# Il Baratro installabile (24 dicembre 2026)

Obiettivo: aggiungere il gioco alla schermata Home del telefono o al computer e giocare da lì. Vale per la demo su GitHub Pages (`demo-v2/`), che cambia più volte al giorno.

## Scelte
1. **Elenco con impronte.** `scripts/app-installabile.py`, chiamato da `demo-pages.sh`, calcola lo sha-256 di ogni file e lo scrive dentro `sw.js`. Un file resta in memoria solo se il suo contenuto è quello dell'elenco: a ogni pubblicazione si riscarica solo ciò che è cambiato.
2. **Tutto o niente.** Codice, stile, caratteri e home si scaricano insieme prima del cambio. Se un'impronta non torna (pubblicazione a metà) si resta sulla versione intera di prima e si riprova. Dopo tre fallimenti si butta la copia e si torna alla rete: mai fermi su una versione vecchia.
3. **Figure, mappe e suoni** si tengono dopo averli visti una volta (tutto insieme sarebbero circa 90 MB).
4. **Quando si aggiorna.** All'avvio, prima di sedersi al tavolo (al massimo 2,5 s di attesa se la rete è lenta). Quando il gioco torna in primo piano: subito se è nella home, dovunque se era nascosto da dieci minuti. Mai a metà partita.
5. **Versioni diverse allo stesso tavolo.** Ogni telefono dichiara la sua (`ver` in `ciao` e in `stato`). Un ospite indietro si aggiorna e rientra da solo. Se è indietro chi ospita, vede un avviso con il pulsante. Conta l'impronta del codice (`js/`, `lib/`, `data/`), non quella dei disegni. Senza `ver` (pagine aperte prima di oggi) non succede niente.
6. **Installazione.** «Installa il gioco» nella home: finestra del browser dove esiste, altrimenti istruzioni. Sparisce se il gioco è già installato.

## Limiti
- iPhone: niente blocco orizzontale né pulsante automatico; i salvataggi di Safari non passano all'app (si usa «Copia il salvataggio»); il link d'invito apre Safari, quindi dall'app si scrive il codice.
- Giocare in più telefoni richiede internet. Senza rete si apre il gioco e si continua da soli, con le figure già viste.

## Prove
Unità: elenco, service worker con memoria finta, decisioni di `js/app.js`. Nel browser: installabile, senza rete, aggiornamento, pubblicazione a metà, tavolo con due versioni.
