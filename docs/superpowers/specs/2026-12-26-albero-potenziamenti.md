# Albero dei potenziamenti (26 dic 2026)
Un solo posto dove si cresce. Dalla scheda: «L'albero dei potenziamenti», tre pagine (Albero, Corpo, Armi e magie).
- **Punti**: livello + 2 per ogni livello d'aumento + punti mancati alla creazione (`R5.puntiArretrati`). Si spendono in caratteristiche (tetto 20) o nodi. `asiFatti` dei salvataggi vecchi conta ancora. L'azione `asi` non c'è più.
- **Nodi** (`js/dnd5e/albero5e.js`, `NODI[classe]`): 4 rami da 3 e 3 per strada. Ogni nodo ha un solo `fx` (mattone di armi-speciali5e), `potere` (pulsante nuovo) o `mod` (cambia un potere che c'è). Al campo si riprendono tutti.
- **Lumite**: armi, armature e magie da +1 a +3 (70/120/170, meno 10% per livello della fucina; livelli 1/4/8), in città e al campo. Tempra: una per arma, da +2 e livello 5, 300 lumite.
- **Schermata**: `js/albero-v4.js`, `css/albero-v4.css`. Prova: `?locale&demo=albero&classe=guerriero&livello=9&pagina=armi&fai=strada.boia,nodo.spazzata`.
- **Fatto**: guerriero e mago (mago da solo, scontri persi 6,2% prima e 3,7% dopo, 12 campagne). **Da fare**: le altre 10. Ranger, druido e bardo da soli perdono contro i capi il 20-30% (misura del thread sugli eroi pronti): a loro servono nodi forti.
- **Difficoltà** (campagna intera simulata, scontri persi, prima 24 e dopo 8 campagne): 1 giocatore 7,6% e 7,4%; in 2 5,6% e 3,0%; in 4 1,6% e 1,4%. Il freno ai capi si ritara quando tutte le classi hanno i nodi.

## Aggiornamento del 27 dicembre 2026 (dopo il parere di Pietro)
- **Una regola per i livelli.** Ogni riga dell'albero è un livello: rami di classe a 1, 3 e 6; strada a 3, 6 e 10, come i suoi passi gratuiti. Costo uguale per tutta la riga: 1, 1, 2, 3 punti. I numeri stanno solo in `RIGHE` (`js/dnd5e/nodi5e.js`).
- **Tutte e 13 le classi**: 18 nodi ciascuna, 234 in tutto, in `js/dnd5e/nodi5e.js`. Un pulsante nuovo per classe, con gesto (`gesti4.js`) e icona (`scripts/icone/simboli.json`).
- **Pagina «Classi»** (`js/albero-v4.js`, azione `classi` in rules.js, conti in `js/dnd5e/classi5e.js`): due posti, si prova un piano e si vede come si diventa prima di confermare. Gratis, solo al campo o ad Aldrenn. Se cambiano le classi, le caratteristiche si riordinano (somma sempre 75, 13 dove serve) e i punti tornano; se si spostano solo livelli non cambia altro. Ciò che non si sa più usare va in `p.deposito` e torna.
- La vecchia scelta «Prossimo livello» resta, in quella pagina, solo per chi ha due classi.
- **Difficoltà** (scontri persi, un giocatore, 40 campagne per classe, punti solo in caratteristiche e poi metà nei nodi): guerriero 7,0 e 8,2%; barbaro 8,2 e 9,8; ladro 5,3 e 4,0; ranger 6,7 e 5,0; chierico 2,9 e 2,7; paladino 7,2 e 6,6; mago 5,0 e 4,6; stregone 6,6 e 6,9; warlock 6,1 e 6,9; druido 5,5 e 1,9; monaco 5,2 e 4,7. In 2, 4 e 8 giocatori 2,8, 1,3 e 0,7%: `FRENO` non toccato.
- Bardo ed Ecomante da soli perdevano il 23 e 21%: quasi tutto contro Nyarlathotep, immune ai danni psichici. Tolta l'immunità: 8,6 e 4,2% (24 campagne).

## Aggiornamento del 28 dicembre 2026: segni per terra
Richiesta di Pietro: albero e incantesimi più vari, attacchi meno piatti. Il d20 e le azioni non cambiano.
- **Segni** (`js/dnd5e/segni5e.js`, disegno `js/segni4.js`): magie, strade e nodi lasciano qualcosa sulla mappa, in `mappa.segni`: fuoco, pietre, luce, terra che beve, lacci. Valgono in ogni scontro; nei luoghi a stanze il fuoco è quello vero di `baratro5e.js`, si allarga e fa luce. Chi viene spinto passa sui segni: è così che due giocatori combinano le strade (il guerriero spinge nel laccio del ladro o nel fuoco del mago).
- **Quattro magie** (`tipo: 'luogo'` in `data5e.js`): Cenere Viva, Luce che Ricorda (costa anche Eco), Terra che Beve (costa anche Vita), Pietre in Piedi. Primo tocco: caselle colpite in rosso; secondo: lancia.
- **Terza strada** per tre classi, 9 nodi (243 in tutto): Argine (guerriero, spinge), Filo teso (ladro, lacci), Scriba dei luoghi (mago, fuoco). Le altre 10 classi ne hanno ancora due.
- Guardia e colpo pieno restano per tutti solo nei luoghi a stanze; con i nodi «Mai scoperto» e «Mano pesante» valgono in ogni scontro.
- **Difficoltà** (scontri persi, da soli, 40 campagne per strada): Argine 7,7% (Muraglia 7,7, Boia 7,2); Filo teso 4,6 (4,7 e 4,6); Scriba dei luoghi 4,3 (3,7 e 4,0). In 2, 4, 8 con le strade nuove 3,2, 0,8, 0,3%. Il giocatore finto non gira nelle stanze (quel capitolo torna uno scontro comune) e non usa Pietre in Piedi.

### Secondo passo, 28 dicembre sera: barbaro, ranger, warlock
- Terza strada, ognuna con un'azione che le altre due della classe non hanno. **Crepa** (barbaro): Balzo sopra gli ostacoli, pavimento spaccato che rallenta. **Corda corta** (ranger): tira i nemici e ne lega due, chi ferisce uno ferisce anche l'altro, capi compresi. **Patto della soglia** (warlock): soglie che rimandano indietro, Scambio di posto con un nemico o un compagno. 252 nodi. Restano con due strade: chierico, paladino, stregone, ecomante, bardo, druido, monaco.
- La corda sta sui nemici (`c.corda = {con, fino, di}`), non sulla mappa; la ferita che passa non rimbalza. Crepa e soglia sono segni come gli altri.
- Il potere di Argine si chiama Travolgi: Spallata è l'abilità dei Goliath, che ora passa anche lei sui segni.
- Le quattro magie sono state guardate a schermo nelle stanze del capitolo 2: si vedono, il fuoco si allarga, la luce schiarisce.
- **Difficoltà** (da soli, 40 campagne): Crepa 8,6% (Ceppo 8,1, Frana 8,9); Corda corta 4,9 (5,2 e 4,5); Patto della soglia 5,5 (4,8 e 4,8). In 2, 4, 8 con le strade nuove 3,7, 1,3, 0%. Il giocatore finto usa poco Legati insieme e Scambio.

### Terzo passo, 28 dicembre notte: chierico, stregone, bardo
- **Rintocco** (chierico): la prima cura di ogni turno lascia terra sacra (chi attacca lì sopra ha svantaggio); la Campana resta 3 giri, a ogni fine giro cura i vicini e ferisce i nemici. **Miccia** (stregone): le magie lasciano cariche, fino a 3 per nemico, e «Adesso» le fa esplodere tutte insieme. **Canto storto** (bardo): il nemico ferito perde la reazione; «Balla» lo fa camminare e colpire i suoi, capi esclusi. 261 nodi.
- Le cariche stanno sui nemici (`c.cariche = {n, di}`), campana e terra sacra sono segni.
- **Difficoltà** (da soli, 40 campagne): Rintocco 1,8% (Mano viva 1,7, Cenere 1,9); Miccia 4,4 (Sangue caldo 5,1, Vena storta 5,6); Canto storto 8,1 (Canto di guerra 7,9, Canto funebre 8,1). In due 0,9%. Il giocatore finto usa poco Balla.

### Quarto passo, 28 dicembre notte: paladino, druido, monaco, ecomante
- **Voto del confine** (paladino): una linea di 5 caselle che ferisce e ferma i nemici, anche se spinti; il primo colpo del turno illumina il bersaglio. **Semina** (druido): un seme sotto il primo nemico ferito, «Sboccia» trattiene i nemici e cura i compagni accanto ai semi. **Corrente** (monaco): «Attraversa» passa in linea retta tra i nemici. **Ferita resa** (ecomante): per 2 giri le ferite degli eroi tornano a un nemico, capi compresi, fino a 10 + 2 × livello. Tutte e 13 le classi hanno tre strade: 273 nodi.
- Confine, seme e rovo sono segni; il conto sta sul nemico (`c.conto = {di, fino, resto}`).
- **Difficoltà** (da soli, 40 campagne): Confine 8,1% (Custodia 7,9, Castigo 6,9); Semina 1,1 (Radice 1,4, Artiglio 1,4); Corrente 4,5 (Pietra 4,6, Mille mani 4,1); Ferita resa 3,8 (Custode dei nomi 4,8, Bocca vuota 3,7). In 2, 4, 8 con le strade nuove 1,4, 0,2, 0% (20, 10, 4 campagne: poche).
