# Account e partite salvate (26 dicembre 2026)

Obiettivo di Pietro: ognuno entra con il suo account, vede le sue partite e riprende il suo eroe, anche dopo settimane, da un altro telefono o quando manca chi ospitava. Servizio scelto da Pietro: Firebase, piano gratuito.

## Come funziona
1. **Telefono** (`js/partite.js`): una scheda per partita più un indice. Una partita nuova non cancella le altre. Le partite di prima entrano nell'elenco da sole.
2. **Una partita, una storia.** `S.idPartita` è l'id (casuale, 20 caratteri); `S.rev` cresce a ogni cambiamento su chi ospita. Tra due copie vale quella con la `rev` più alta, chiunque l'abbia ospitata. Chi apre il tavolo controlla nell'account prima di scrivere. Se due telefoni sono andati avanti senza internet, uno dei due diventa una partita «(copia)»: non si perde niente.
3. **Account** (`js/conto.js`): un'identità di gioco sola (`sq_dev`) su tutti i telefoni, quindi l'eroe si riconosce da `owner` senza altro codice. Salva chi ospita, al massimo ogni 20 secondi e quando il gioco va in secondo piano; se chi ospita non ha l'account salva un ospite.
4. **Riprendere.** Chi ospitava riapre il tavolo con lo stesso codice. Chi era ospite prima bussa; se non c'è nessuno lo apre lui.
5. **Dopo un aggiornamento** `risveglia` fa ripartire gli orologi dei voti e, se la scena non esiste più, torna alla sosta del capitolo.
6. **Senza account** si gioca come prima. La libreria di Firebase (65 KB compressi) si scarica solo a chi tocca «Accedi».

## Chi legge che cosa
`firebase/firestore.rules`, da incollare nella console. Si legge una partita solo se si è tra i `membri`; ci si siede solo conoscendo l'id, che gira solo tra i telefoni del tavolo. `js/conto-config.js` contiene la configurazione pubblica, che non è un segreto. Mai mettere nel repo chiavi private o «service account».
La Sanità e il segreto degli altri viaggiano nella busta di `js/segreti.js`: chi siede al tavolo e smonta il codice può leggerli, come prima.

## Prove
`node --test test/*.test.js`; `scripts/prova-conto.sh [cartella foto]` con Firebase finto: regole, poi due giocatori, due settimane di pausa, telefoni nuovi, ritorno di chi mancava.
Da provare solo sul progetto vero: la finestra di Google, soprattutto su iPhone e dentro l'app installata.
