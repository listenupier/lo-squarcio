# Armi: tipi nuovi, un modo di combattere ciascuna, aspetto che cambia (27 dicembre 2026)

Richiesta di Pietro: «molti più tipi di armi» e potenziamenti che cambiano l'arma anche esteticamente.

## Difetti trovati prima di cominciare
- Nello scontro si usava sempre la **prima** arma da mischia dell'elenco: comprare uno spadone non cambiava niente.
- Le armi da lancio (pugnale, lancia) non si potevano lanciare, anche se il negozio lo prometteva.
- Con un'arma a due mani lo scudo proteggeva lo stesso.
- `+1..+3` e tempra non cambiavano la figura.

## Regole
- `D5.ARMI`: 32 armi, ognuna con `tratto: {n, t, fx}`. `fx` usa i mattoni di `armi-speciali5e.js` più quelli nuovi. Due armi non hanno mai lo stesso effetto allo stesso modo (test).
- Vale solo il tratto dell'arma con cui si colpisce. Per `scettro` (magie) conta quella **in mano**: la prima di `pg.armi`.
- Arma in mano: si cambia gratis, in scheda, nel negozio e nello scontro (`impugna`). Se quella in mano non arriva, si usa la prima che arriva.
- Due mani: chi colpisce così abbassa lo scudo (−2 alla Classe Armatura) fino al suo turno dopo.
- Lancio: un'arma da mischia con gittata colpisce da lontano, come tiro.
- Armi con un nome (`speciali`): ereditano il tratto dell'arma da cui nascono.

## Aspetto
`scripts/oggetti3d/potenzia.py` parte dal disegno `art/o_<id>.webp`, qualunque sia, e scrive `o_<id>_1`, `_2`, `_3`. Vale anche per i disegni dipinti che arriveranno: si rilancia e basta.
- +1 Rifinita: metallo ripulito, filo chiaro, fasce rosse.
- +2 Incisa: segni di lumite lungo la lama.
- +3 Viva: cristalli di lumite che crescono dall'arma; la sagoma cambia.
- Tempra: colore e particelle sopra la figura, in CSS.

## Stato al 27 dicembre 2026, 15:55 UTC (fermo su richiesta del coordinatore)
Ramo `claude/project-thread-ks28l5`, già unito a dnd5e-merge delle 15:52. Non è su dnd5e-merge.
- Fatto: 32 armi con tratto, arma in mano (motore, negozio, scontro), scudo giù con le due mani, armi lanciate, figure, aspetti +1/+2/+3 (`scripts/oggetti3d/potenzia.py`), alone della tempra, prove in `test/armi5e.test.js`.
- Il bastone dà +1 CA da vicino (non «spinge» come scritto sopra): spinge solo l'alabarda, all'ultimo colpo del turno, e la balestra pesante.
- Difficoltà, prima e dopo, da 39 a 260 campagne per gruppo: capi persi 5% da soli, 4% in 2, 2% in 4, 1% in 8. Nessuna differenza misurabile.
- Manca: guardare le schermate (negozio, «Le tue cose», scheda, scontro). Con `demo=combat` i comandi `.sv4` non compaiono: trovare la demo giusta. Accordo sul formato 3D delle armi con «Sistema animazioni e spostamenti» (i modelli sono in `cuoci_oggetti.py`, Blender: si possono esportare in GLB). Avvisare i disegni che `cuoci_oggetti.py` è libero.
