# Il teatro della storia (26 dicembre 2026)

Chiesto da Pietro: nei primi capitoli scene e personaggi «non li vedi nemmeno»; se scegli «passa dietro la guardia» si deve vedere il gruppo che ci passa; se parli con qualcuno, le sue frasi compaiono e lui si anima un po'. Il minimo: ogni scena si vede, e senza immagini ripetute.

## Come funziona
- `js/teatro.js` tiene un palco fisso fuori da `#app` (che si riscrive a ogni tocco): fondo dipinto, personaggio della scena, gruppo di chi gioca, didascalia. Sta a sinistra; testo e scelte a destra.
- Il gruppo è fatto con le figure dipinte dello scontro (`SQ_SCENA4.dipinta`): razza, classe e genere sono quelli veri. Per questo le azioni sono composte dal gioco e non sono filmati: un filmato non può conoscere il gruppo.
- Quando il tavolo sceglie, il palco si allarga a tutto schermo, aspetta la fine del dado e recita la scelta. L'azione si ricava dal verbo della scelta (`attoDi`); `js/content/teatro_v2.js` corregge scena per scena. Riuscita e fallimento si recitano in modo diverso. Un tocco salta.
- Toccare il personaggio fa dire la sua battuta canonica; le risposte del Master IA passano dallo stesso posto. Il punto che pulsa mostra il dettaglio d'ambiente della scena.
- I filmati di Flow sono solo per i momenti senza il gruppo: apertura, arrivo di un capo, finali.

## Regole
- Solo grafica nuova; `?storia=ferma` torna alla pagina di prima. Con «riduci movimento» le figure stanno ferme e il palco non si allarga.
- Niente va in rete: ogni telefono recita da solo quello che legge nello stato (`c.scena`, `c.esito`).
- Ricaricare la pagina non fa ripartire l'azione.
- Immagine propria di una scena: `art/scena_<id>.webp`. Finché manca vale la riserva. `node scripts/scene-senza-immagine.js` dice quali mancano e quali sono ripetute.
- I mezzi busti in `art/storia/` sono ritagli dei ritratti del 14 dicembre: provvisori.

## Aggiornamento 27 dic 2026: i personaggi stanno dentro il luogo

Sostituisce le parti sopra su `posti`, coordinate `{x, z}`, `grande` e `sulPalco`.

- Ogni disegno di fondo ha un «quadro» in `js/content/quadri_v2.js`: orizzonte, altezza di una persona a una certa quota, contorno del pavimento, ingombri, posto del gruppo e del personaggio, entrata, uscita, luci, pezzi in primo piano che coprono chi passa dietro. Le coordinate sono centesimi del disegno.
- `js/passi.js` (puro) ne ricava i metri veri: grandezza con la distanza, passo costante sul pavimento, strade che aggirano muri e mobili, ombre opposte alla luce, luce del posto.
- Un disegno senza quadro usa `VICINO`: figure in primo piano, piedi fuori dall'inquadratura. Nessuno galleggia.
- Disegno nuovo: `python3 scripts/quadro-griglia.py uscita.jpg nome` stampa la griglia al 10%; si leggono i punti, si aggiunge il quadro e `test/teatro.test.js` controlla pavimento, posti da 1 a 8 e strade.
- Le cantine (`js/luogo.js`) usano lo stesso pavimento. I punti da toccare sono un riflesso di luce, senza cerchi.
- Dal 28 dic gli eroi muovono le gambe, vedi «Le gambe che camminano».

## Camminare nel luogo (27 dic 2026)
Chiesto da Pietro: «tocchi in un punto e cammina fino a quel punto, tipo Machinarium», solo sul pavimento e con la grandezza che cambia con la profondità.
- Tocco sul pavimento: il proprio eroe ci va aggirando gli ingombri (`verso`, `cammina` in `js/teatro.js`). Tocco su un muro: va nel punto di pavimento più vicino (`libero`), mai addosso a un altro. Oltre 6 metri corre.
- Tocco sul riflesso di luce o su un personaggio: prima ci va, poi compare il testo o la battuta. Conta il corpo, non il riquadro del disegno (`sotto`).
- Rete: azione `{type:'passo',pid,x,y}` in `js/campagna.js`, salvata in `S.c.passi = {scena, p}` e ignorata quando la scena cambia. Chi ospita non ridisegna la pagina (`mandaPasso`).
- «Esplora» porta il luogo a tutto schermo; una scelta decisa o una scena nuova riporta alla storia.
- `orlo` nel quadro: quanto bordo di carta si taglia. Lì non si cammina.
- Senza pavimento (non si cammina): sfondo_04, sfondo_05, sfondo_citta, cap_03, c01_cassa, c02_ferri, c03_porto.
- Le gambe si muovono solo agli eroi: chi non cammina (i personaggi della storia) resta un disegno fermo.

## Le gambe che camminano (28 dic)
- Da un solo disegno: `js/gambe.js` piega la metà bassa della figura come una gamba vera (anca al 54% dell'altezza, ginocchio al 77%), una gamba per volta. La veste segue, armi e bastoni restano fermi. Nessuna immagine generata, nessuna libreria nel gioco.
- La cadenza viene dai metri percorsi, non dall'orologio: i piedi non pattinano a velocità diverse. Il corpo scende a gambe aperte, così il piede che regge resta sulla sua ombra.
- Vale per i 59 eroi, davanti e di schiena (118 figure). `scripts/asset/gambe.py` prepara `art/passi/` (1,8 MB in tutto, si scaricano solo gli eroi al tavolo) e `js/content/passi_figure.js`.
- Eroe nuovo: aggiungere in `gambe.py` dove si dividono i piedi e dove finisce la veste; se la cucitura tra i piedi sbaglia, segnarla a mano in `A_MANO`. La prova in `test/teatro.test.js` dice chi manca.
- Senza scheda grafica o prima che le immagini siano pronte si torna al vecchio dondolio. Con «riduci movimento» non si anima niente.
- Limiti: le braccia non oscillano; l'ombra non muove le gambe; con le vesti lunghe si vedono solo i piedi; non provato su un telefono vero.

## Una cosa da toccare in ogni scena, e la recita giusta (28 dic)
- Tutte le 203 scene hanno ora una riga da scoprire toccando il riflesso: quella d'ambiente del copione, oppure `guarda` in `js/content/teatro_v2.js` (88 scene nuove: incontri, missioni, scene personali, reperti, scene di bivio).
- Lette a mano le 594 scelte dei capitoli 4-24: 189 recitavano un'azione che non era quella scritta (chi rifiutava il tè faceva uscire tutto il gruppo). Regole nuove: chi rifiuta parla, «andate verso» cammina, «lasciate che» aspetta; il resto è in `atti`, scena per scena.
