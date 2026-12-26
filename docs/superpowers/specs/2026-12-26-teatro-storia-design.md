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
