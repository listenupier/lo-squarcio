# Capitolo 4 a stanze: la piazza, la dogana allagata

Segue `2026-12-29-capitolo-3-a-stanze-design.md`. Prima la gente, poi il posto dove la gente viene scritta.

## Luoghi
1. `c04_piazza` apre **La mattina** (calmo): il palo e i sette Ceneri, il portico di Ysmera, il ragazzo della dogana. Chi alza la voce può arrivare al palo.
2. `c04_mappa`: prima il gioco di squadra della mappa, poi la soglia apre **La dogana allagata**. Tre scopi in fila:
   - **Fermare** le Sivane che scrivono i nomi del gruppo.
   - Il nome chiesto da Ysmera. Qualunque risposta sveglia Dovren, la bilancia.
   - **Pareggiare i piatti**: metà eroi da una parte, metà dall'altra. È la stessa cosa che tiene scoperto Dovren.
   Poi tutto tace e si sceglie da dove partire. Di lato: le casse di lumite sul soppalco (la vecchia missione facoltativa) e lo sportello delle formule.

## Motore
- Passo `ferma` {giri} e `rito` del luogo {id, x, y, forma, serve(n), prova {ab: [...], cd, san}, officiante {id, x, y, vita}, fermo, compiuto}. A ogni fine giro `e.mancano` scende.
- Si ferma in due modi: abbattere chi scrive (`officia`: non combatte e non si muove), oppure rovinare `serve` tavolette da accanto (`e.rotti`), ognuno con la sua abilità migliore.
- Se il tempo finisce **non si perde**: il rito è compiuto (`compiuto`: Eco, allarme, segno), chi scriveva si alza e combatte, e si va avanti. Fallire cambia la partita, non la fa rifare.
- Se si ferma in tempo, i mostri in campo se ne vanno.
- `allunga` (vie): giri in più. `fa:'placa'`: il rito si ferma senza combattere.
- Passo `arriva` con `piatti` [{nome, celle}, …]: serve la solita quota, e tra i due piatti al massimo un eroe di differenza (`scarto`: due, da sei eroi in su).
- `agguato.posa` {ora, parola, testo}: il capo colpisce un giro sì e uno no, e lo dice prima. Comincia dalla posa. Aggiunto dopo le prove con i telefoni simulati: chi si fermava a colpire Dovren perdeva due volte in tre e sei in otto; adesso una e due.
- `se` guarda anche i segni lasciati in quel luogo, non solo quelli di prima.
- `sapute` può alzare l'allarme (`allarme`) o indebolire il capo (`debole`). Una via può dare un `oggetto`.

## Che cosa resta alla storia
Tutti i segni delle scene vecchie. Nuovi: `c04_tavoletta_spezzata`, `c04_nomi_scritti`, `c04_inseguiti`, `c04_casse_sapute`.
