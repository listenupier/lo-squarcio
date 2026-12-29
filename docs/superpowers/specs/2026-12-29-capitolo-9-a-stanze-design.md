# Capitolo 9 a stanze: le passerelle e le campane di Ymrath

Segue `2026-12-29-capitolo-8-a-stanze-design.md`. Ymrath è una città annegata: la regola nuova è l'acqua che sale.

## Luoghi
1. `c09_valle` apre **Le passerelle di Ymrath** (calmo): il canto sotto la prima campana, la cappella dei tre santi, l'offerta del sacerdote nella sala della ruota.
2. `c09_guarigione`: prima il gioco di squadra, poi la soglia apre **la torre delle campane**, che copre anche `c09_sera`:
   - Sulla campana manca un volto (scelta).
   - Trovare le assi (due, tre da cinque in su) e rimettere in piedi la passerella del pontile.
   - Ghel si sveglia: è la ruota. Suonare la campana grande (`lavora`). Non va abbattuto.
   - Attraversare insieme fino alla torre maggiore. Poi quiete e acqua bassa: la sera con il sacerdote.

## Motore
- `marea:{ogni:3,stanze:[…],danno,nuota:[…],campana,…}` nel luogo. Ogni terzo giro, a fine giro, l'acqua prende un'altra stanza nell'ordine dato. Nella stanza allagata si cammina a metà passo, chi ci finisce il giro prende freddo (1), i fuochi si spengono. I mostri in `nuota` non rallentano. È detto in alto un giro prima.
- Gesto `rintocca`, accanto alla campana piccola: l'acqua lascia una stanza, l'allarme sale di 1. Una volta per giro in tutto.
- `asciuga:true` in un passo toglie tutta l'acqua. `gregari:{vita,danno,spavento}` nel luogo tara i mostri che non sono il capo.
- Dove c'è `marea` la regola di strato «corrente» tace: due regole d'acqua insieme non si capivano.
- In tutti i luoghi: caduto il capo (`capo5`), l'evento «perso» non scatta più. Prima si perdeva per tempo con tutti i mostri morti.
- Giocatore automatico: prende la prima via permessa, non la prima dell'elenco (restava fermo).
- Disegno: suolo `assi`; forme `campana`, `campanella`, `ruota`, `passerella`, `nicchia`; piano d'acqua nelle stanze allagate.

## Che cosa resta alla storia
Tutti i segni delle scene del capitolo. Le scene vecchie restano per chi ha una partita salvata a metà.

## Misure (29 dic)
Giocatori automatici, livello 3, Eco al 60%, 100 partite: 91, 82, 89, 98, 100% (in uno, due, tre, cinque, otto), 19-31 giri. In due resta il caso più duro.
Telefoni simulati, livello 4, in tre: prima persa più volte di Vita (mostri piccoli con vita .7 e danno .75), ora con .55 e .45 vinta al primo tentativo. I giocatori automatici non lo avevano fatto vedere: si curano e si difendono meglio di chi tocca lo schermo.
Nei telefoni simulati metà del gruppo ora pensa allo scopo e colpisce solo chi gli sta addosso (`scripts/partita-intera.js`): prima picchiavano tutti e le partite finivano per tempo.
In otto, livello 3: persa per tempo al primo tentativo (due assi su tre al giro 43), vinta al secondo, con sette eroi su otto a 1 di Vita. Una corsa precedente era stata persa tre volte perché i telefoni finti si fermavano nell'acqua dietro un muro: ora misurano la strada a piedi.
