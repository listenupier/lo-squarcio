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

## Stato al 27 dicembre 2026, sera (finito, su dnd5e-merge)
- Fatto: 32 armi con tratto, arma in mano (motore, negozio, scontro), scudo giù con le due mani, armi lanciate, figure, aspetti +1/+2/+3 (`scripts/oggetti3d/potenzia.py`), alone della tempra, prove in `test/armi5e.test.js`.
- Il bastone dà +1 CA da vicino (non «spinge» come scritto sopra): spinge solo l'alabarda, all'ultimo colpo del turno, e la balestra pesante.
- Difficoltà, prima e dopo, da 39 a 260 campagne per gruppo: capi persi 5% da soli, 4% in 2, 2% in 4, 1% in 8. Nessuna differenza misurabile.
- Schermate guardate in emulazione, telefono 844x390 e PC 1440x810: negozio, «Le tue cose», scheda, scontro (`?locale&demo=scontro5e&strato=0&seed=7&giocatori=3`). Non provato su telefoni veri.
- Manca: la figura dell'eroe sulla mappa non cambia arma (attende i personaggi 3D; i modelli sono in `scripts/oggetti3d/cuoci_oggetti.py`, Blender, esportabili in GLB). Disegni dipinti: al loro arrivo rilanciare `potenzia.py <id>`.

## Armi rifatte una famiglia alla volta (28 dic 2026)
- Fatte: ascia da battaglia (`ascia_viva.py`) e le sei lame, pugnale, spada corta, scimitarra, stocco, spada lunga, spadone (`spade_vive.py`). Un modello per grado in `art/armi3d/<id>_<grado>.glb`.
- Le figure `art/o_<id>*.webp` di queste armi sono fotografie dei modelli: `NODE_PATH=$(npm root -g) node scripts/oggetti3d/foto_armi.js <id>`. Non usare `potenzia.py` su di loro.
- 28 dic, seconda famiglia: bastone, scettro, mazza, randello, martello da guerra, maglio, lancia, giavellotto, picca, tridente, tre archi, tre balestre (`aste_vive.py`). Archi: origine nell'impugnatura, che va nella mano sinistra; +Z è dove parte la freccia. Balestre: +Y verso il bersaglio, sgancio sotto (+Z). Le figure di prima sono nel commit 28fcac2.
- 28 dic, ultime nove (stesso `aste_vive.py`): ascia bipenne, ascia da lancio, alabarda, falce da guerra, falcetto, mazzafrusto, frusta, guanti ferrati, fionda. Tutte e 32 le armi hanno quattro modelli. I guanti sono un pugno di ferro che copre la mano destra; il vecchio `ascia_bipenne.glb` con i pezzi per grado resta nel repo, non più usato dal gioco.
- Un'arma nuova va aggiunta a `RIFATTE` in `js/corpo3d.js` e in `potenzia.py`; se è una lama a due fili anche a `DI_PIATTO`, così dall'alto si vede il piatto.
- La versione di prima sta nel commit 9fe802a (`git checkout 9fe802a -- art/o_spada_lunga.webp ...`).

## Armi che cambiano forma e armature con un difetto (28 dic)
- `forme` e `mossa` in `js/dnd5e/armi-speciali5e.js`: Ultima Consegna, Vena Aperta, Ceppo Spezzato. Si cambia una volta per turno, gratis (`tipo:'forma'`). `PRONTE` elenca quelle con modello 3D: solo queste si trovano (dal capitolo 2) e si comprano (dal capitolo 3).
- Modelli: `scripts/oggetti3d/armi_mutanti.py`, un GLB per forma e grado (`<id>[_b]_<grado>.glb`), figure con `foto_armi.js`. Un'arma nuova va in `UNICHE` (js/corpo3d.js), in `PRONTE` e in js/img.js.
- Armature con pregio e difetto: `tratto` in data5e.js, per ora armatura a piastre e cuoio borchiato.

## Armature e altre tre armi uniche (28 dicembre, sera)
- Tutte le armature hanno `tratto` (un pregio e un difetto) in `js/dnd5e/data5e.js`; `ca_se` cambia la Classe Armatura secondo il colpo o i nemici accanto.
- Argano (`avvolge`, `scarica`): i giri stanno in `usiSpeciali.giri`, al massimo tre. Lunga Attesa (`agguato`, `fermo`): la freccia parte in `muovi` di combat5e.js e usa la reazione; chi aspetta non cammina e non scatta. Voce di Ilvane (`rintocca`).
- Simulatore: con `CREATI=1` serve `node -r eroi-creati.js simC.js`, altrimenti giocano i cinque eroi pronti (ora si ferma con un errore). `CLS=<classe>` sceglie la classe del primo eroe.
- Debito Breve (`segna`, `riscuote`): il segnato sta in `usiSpeciali.segnato`, il salto avviene in `dopoForma`. Giuramento di Brond (`intercede`): metà del colpo passa a chi tiene lo scudo aperto. Registro Bruciato (`vampata`): danno fisso, brucia anche i compagni.

## Le ultime cinque armi di classe (28 dic, notte)
- Lingua di Bronzo (ecomante): Muta rinforza magie e Sussurro; Parlante attira di 2 caselle i nemici entro 3 dal ferito.
- Mano Tesa (warlock): Tesa dà Vita temporanea a chi abbatte; Stretta lega un nemico, che una volta per giro perde quanto perdi tu (−1 alla Classe Armatura).
- Innesto (druido): Ramo cura sotto metà Vita; Radici ti ferma, cura chi sta entro 2 e toglie 2 passi ai nemici.
- Passo Fasciato (monaco): Fasciato, nessun attacco di opportunità; Sciolto, dopo 3 passi il colpo fa un dado da 8 in più e sbalza i vicini.
- Corda Muta (bardo): Smorzata, chi ferisci ti attacca con svantaggio; Tesa, il colpo dà un dado da 4 a due compagni.
- Capi e giganti non si spostano mai. Da soli non si trovano più tutte: sono 14, un ritrovamento ogni due capitoli.
