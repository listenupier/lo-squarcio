# Corpi 3D veri (per ora solo Borin, `?eroe=vero`)

Nel gioco: `js/corpo3d.js` (scheletro, mosse, pelle, armi), `js/mosse3d.js` (movimenti registrati, GENERATO), `art/scontro/borin-corpo.bin` e `.webp`, armi in `art/armi3d/`. Nel tabellone: `vestiCorpo` in `js/board3d.js`.

Come nasce un corpo:
1. TRELLIS.2 dà la forma dal disegno (GLB).
2. `pelle.py`: ritrova la vista dei disegni approvati (fronte e retro) e li proietta sul modello.
3. `corpo.py`: toglie l'arma del disegno, chiude i buchi, assegna le ossa. `pesi.jpg` fa vedere le zone: avambracci e mani devono avere un colore loro.
4. `esporta.py`: scrive i file del gioco.

Come nasce una mossa:
1. Kimodo SOMA 1.1 (kimodo.cpp, solo sul computer di lavoro, non nel gioco) con le frasi di `frasi/`: quattro prove per frase, 20 passi, si tiene la migliore (`foglio.py`).
2. `cuoci.py` la porta sulle proporzioni del nano; `giro.py` chiude ad anello corsa e attesa; `scrivi_mosse.py` scrive `js/mosse3d.js`.
3. Tempi, impatto, passi e ampiezza si decidono in `colpoVero` di `js/corpo3d.js`: la registrazione da sola è credibile ma molle.

Modelli e registrazioni di lavoro stanno in `/mnt/project-files/baratro/borin-3d-prova/lavoro/`: i percorsi negli script vanno adattati.
Prova: `SCENA=ascia ZOOM=8 QUERY='&eroe=vero' node scripts/registra-scontro.js <demo> uscita.mp4 5`.
Licenze: codice Kimodo Apache-2.0, pesi NVIDIA Open Model License (uso commerciale permesso), codificatore Llama 3. Nessuna libreria nuova nel gioco.

## Aggiunte del 27 dicembre, sera
- Mosse nuove: `preso` (h1_11), `cade` (m1_11), `rialza` (u1_11, tenuta nel verso della registrazione e senza strada). La parata di Kimodo (p1) era ferma: è rimasta a mano. Le frasi sono in `frasi/`.
- Mescolare due pose stese per gradi fa passare il corpo da in piedi: il bacino si fonde come quaternione (vedi `rialzata`).
- Un corpo con altre misure porta `chi.ossa` (stessi nomi di `OSSA`) e `chi.gambe` (lunghezza della gamba divisa per quella di Borin): tutte le mosse valgono senza rifarle.
- Armi con `presa2`: la sinistra va sul manico; se non ci arriva, è l'arma ad avvicinarsi.
- Prova: `SCENA=cade` in `scripts/registra-scontro.js`.
- I colpi delle altre armi sono chiavi a mano in `js/colpi3d.js`: le riprese Kimodo di spada, arco e magia (s1, b1, g1) muovevano troppo poco le mani. Quale colpo usa ogni arma lo dice `js/ricetta3d.js` (`FAMIGLIE`), che descrive anche corpo, abito e mani dei personaggi creati.
