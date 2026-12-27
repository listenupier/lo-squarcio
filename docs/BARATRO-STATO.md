# Il Baratro: stato e registro dei requisiti
Punto di ripresa. Mandato: `docs/BARATRO-DIREZIONE.md`. Aggiornato: 27 dicembre 2026, 17:40.
Fonti che cambiano il mandato: fino a 8 giocatori (Pietro, 23 dic); la demo `demo-v2` si pubblica senza chiedere (Pietro, 27 dic); `main` solo con ok.

## Registro
Stato: PROVATO = visto funzionare nel percorso normale; PARZIALE; APERTO; ESTERNO = dipende da altri.

| Esperienza attesa | Stato | Prova / cosa manca |
|---|---|---|
| Campagna di 24 capitoli dall'inizio a un finale | PARZIALE | simulata intera e aperta scena per scena nel browser; mai giocata intera da persone |
| Scontri su griglia, 12 capi con una regola loro | PROVATO | prove automatiche, difficoltà misurata; animazioni in rifacimento (altro thread) |
| Scelte che si ritrovano più avanti | PARZIALE | richiami e pesi presenti; in molte scene le scelte libere vanno allo stesso seguito |
| Cose da fare insieme oltre a voto, dado e scontro | PARZIALE | capitoli 1, 2, 3, 4, 13, 15, 21, 24 in gioco, provati nel browser da 1 a 8 con compagni finti; mancano gli altri 16; divertimento mai provato con persone |
| Creare il proprio personaggio come strada principale | PARZIALE | online dal 27 dic; aspetta il parere di Pietro |
| Albero, più classi, armi che cambiano aspetto | PARZIALE | online dal 27 dic; la figura sulla mappa non cambia arma finché non ci sono i personaggi 3D |
| Scontri con personaggi 3D animati | APERTO | prova con un eroe in corso (thread «Sistema animazioni e spostamenti») |
| Sfida tra amici stile Munchkin | PARZIALE | mano iniziale casuale e regole nuove online dal 27 dic; mai giocata su telefoni veri |
| Interrompere, riprendere, rientrare da un altro telefono | PARZIALE | telefoni simulati; primo accesso vero con account mai fatto |
| 1-8 giocatori su telefoni e reti diverse | PARZIALE | solo simulati; telefoni veri: serve Pietro |
| Stile dipinto uguale ovunque | ESTERNO | 91 disegni a china in attesa di ChatGPT |
| Suono riconoscibile per luogo | PARZIALE | ambienti ed effetti montati; mai ascoltati su altoparlante di telefono; musica assente |
| Bersagli da 48 punti a 844×390 | APERTO | portati a 44 il 24 dic; il mandato chiede 48: da misurare |
| Master IA con chiave vera | PARZIALE | provato solo con risposte finte |

## In corso
Giochi di squadra nei capitoli 4-24. Regole in `js/squadra5e.js`, prove in `test/squadra5e.test.js`, schermo in `js/squadra.js` e `css/squadra.css`.
Fatti: `c04_mappa` labirinto, `c07_archivio` specchi (il raggio e le schegge), `c10_piazza` stella (si cammina finché la folla canta, uno solo vede arrivare il silenzio), `c12_voci` conchiglie (voci uguali da riconoscere a orecchio), `c13_ingresso` candele, `c15_rito` nomi, `c16_chiusa` corde (la vedetta vede Tuul, chi è sotto le corde), `c18_iscrizione` lettere (uno legge chi era, le lettere sono divise), `c21_ritmo` ritmo, `c22_archivio` indizi (fila di sei servi, ognuno ha righe diverse), `c24_scontro_mente` registro (righe in `G.righe`: aggiungerne una quando nasce una scelta con due segni che si escludono).
Prossimi: i capitoli ancora senza gioco (5, 6, 8, 9, 11, 14, 17, 19, 20, 23).

## Prossima ipotesi da verificare
Un gruppo che gioca il labirinto parla del percorso, non dei pulsanti.
