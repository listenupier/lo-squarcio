# Il Baratro: stato e registro dei requisiti
Punto di ripresa. Mandato: `docs/BARATRO-DIREZIONE.md`. Aggiornato: 27 dicembre 2026, 12:35.
Fonti che cambiano il mandato: fino a 8 giocatori (Pietro, 23 dic); la demo `demo-v2` si pubblica senza chiedere (Pietro, 27 dic); `main` solo con ok.

## Registro
Stato: PROVATO = visto funzionare nel percorso normale; PARZIALE; APERTO; ESTERNO = dipende da altri.

| Esperienza attesa | Stato | Prova / cosa manca |
|---|---|---|
| Campagna di 24 capitoli dall'inizio a un finale | PARZIALE | simulata intera e aperta scena per scena nel browser; mai giocata intera da persone |
| Scontri su griglia, 12 capi con una regola loro | PROVATO | prove automatiche, difficoltà misurata; animazioni in rifacimento (altro thread) |
| Scelte che si ritrovano più avanti | PARZIALE | richiami e pesi presenti; in molte scene le scelte libere vanno allo stesso seguito |
| Cose da fare insieme oltre a voto, dado e scontro | APERTO | capitoli 1, 2, 3 in gioco; capitoli 4 e 13 in lavorazione; gli altri no |
| Creare il proprio personaggio come strada principale | APERTO | altro thread |
| Albero, più classi, armi che cambiano aspetto | APERTO | altri thread |
| Interrompere, riprendere, rientrare da un altro telefono | PARZIALE | telefoni simulati; primo accesso vero con account mai fatto |
| 1-8 giocatori su telefoni e reti diverse | PARZIALE | solo simulati; telefoni veri: serve Pietro |
| Stile dipinto uguale ovunque | ESTERNO | 91 disegni a china in attesa di ChatGPT |
| Suono riconoscibile per luogo | PARZIALE | ambienti ed effetti montati; mai ascoltati su altoparlante di telefono; musica assente |
| Bersagli da 48 punti a 844×390 | APERTO | portati a 44 il 24 dic; il mandato chiede 48: da misurare |
| Master IA con chiave vera | PARZIALE | provato solo con risposte finte |

## In corso
Giochi di squadra nei capitoli 4-24. Regole in `js/squadra5e.js`, prove in `test/squadra5e.test.js`, schermo in `js/squadra.js` e `css/squadra.css`.
Idee per i prossimi: c15_rito (nomi da non ripetere), c21_ritmo (battere insieme), c24_scontro_mente (riconoscere le proprie scelte), c10_piazza e c16_chiusa (manovra con altre leve), c22_archivio (indizi divisi).

## Prossima ipotesi da verificare
Un gruppo che gioca il labirinto parla del percorso, non dei pulsanti.
