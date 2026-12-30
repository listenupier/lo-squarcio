# Il Baratro: stato e registro dei requisiti
Punto di ripresa. Mandato: `docs/BARATRO-DIREZIONE.md`. Aggiornato: 30 dicembre 2026.
Fonti che cambiano il mandato: fino a 8 giocatori (Pietro, 23 dic); la demo `demo-v2` si pubblica senza chiedere (Pietro, 27 dic); `main` solo con ok.

## Registro
Stato: PROVATO = visto funzionare nel percorso normale; PARZIALE; APERTO; ESTERNO = dipende da altri.

| Esperienza attesa | Stato | Prova / cosa manca |
|---|---|---|
| Campagna di 24 capitoli dall'inizio a un finale | PROVATO con telefoni simulati | 28 dic: tre telefoni, a tocchi, dalla creazione al finale 13, 53 scontri; poi otto telefoni, dall'inizio al finale in più riprese, nessun errore di pagina (`scripts/partita-intera.js`); in tre riprese dalla stessa partita salvata; mai giocata intera da persone |
| Finale che chiude la storia | FATTO, da leggere con Pietro | `js/content/epilogo_v2.js`: chi avete incontrato, una riga per eroe, numeri, racconto da mandare; 31 finali con testo breve |
| Scontri su griglia, 12 capi con una regola loro | PROVATO | prove automatiche; rimisurata il 28 dic: capi persi 1-5% da chi potenzia tutto, 6-17% da chi non potenzia mai (bersaglio 5-10%, non ritarata finché non giocano persone); animazioni in rifacimento (altro thread) |
| Scelte che si ritrovano più avanti | FATTO, da provare con persone | «Che gente siete» (`js/content/indole_v2.js`): il tavolo che chiede, agisce, tace o ha cura viene riconosciuto in 8 scene, apre 8 scelte sue, compare in Diario ed epilogo; 101 scelte piccole tornano in una scena dopo. Senza traccia restano soprattutto i passaggi obbligati («scendete», «avvicinatevi») e le vie che evitano uno scontro |
| Cose da fare insieme oltre a voto, dado e scontro | PARZIALE | in gioco in tutti i 24 capitoli, un tipo diverso ogni volta; provate da 1 a 8 con compagni finti e da tre telefoni simulati collegati; divertimento e difficoltà mai provati con persone |
| Creare il proprio personaggio come strada principale | PARZIALE | dal 28 dic è l'unica strada nella storia, con sei abilità speciali (`js/dnd5e/doni5e.js`); mai usate da persone |
| Albero, più classi, armi che cambiano aspetto | PARZIALE | online dal 27 dic; la figura sulla mappa cambia arma dove il personaggio è in 3D, cioè in tutti gli strati |
| Scontri con personaggi 3D animati | PARZIALE | dal 28 dic in tutti i dodici strati: personaggi creati con abiti e arma, 48 nemici e Tsathoggua; se il telefono rallenta tornano dipinti. Mancano Nyarlathotep (serve il disegno approvato: nel suo scontro sono tutti piatti, lui ancora a china), volti che piacciano a Pietro (bocciati il 28 dic; confronto in corso) e la prova su telefono vero (misurato il 28 dic come iPhone 13 simulato, otto eroi diversi: 360 mila triangoli per fotogramma contro 36 mila, 214 MB di texture contro 67, circa 7 MB da scaricare in più al primo scontro) |
| Luoghi in cui si cammina toccando un punto, con profondità credibile | PARZIALE | primi luoghi pronti il 27 dic sera, provati con tre schede collegate; mancano altri fondali e il parere di Pietro; thread «Aggiungi immagini interattive alla storia» |
| Sfida tra amici stile Munchkin | PARZIALE | mano iniziale casuale e regole nuove online dal 27 dic; mai giocata su telefoni veri |
| Interrompere, riprendere, rientrare da un altro telefono | PARZIALE | telefoni simulati; primo accesso vero con account mai fatto |
| 1-8 giocatori su telefoni e reti diverse | PARZIALE | capitolo 1 in otto con PeerJS vero (28 dic), ma tutti sullo stesso computer; telefoni e reti diverse: serve Pietro |
| Stile dipinto uguale ovunque | ESTERNO | Pietro (27 dic): i nemici devono essere mostri realistici. strati 1-12: carta e figura ricavate dal mostro 3D (`scripts/personaggi3d/carte.js`); Nyarlathotep e il resto aspettano ChatGPT |
| Suono riconoscibile per luogo | PARZIALE | ambienti ed effetti montati; sei brani di musica originale dal 27 dic (`scripts/suoni/musica.py`); mai ascoltati a orecchio né su altoparlante di telefono |
| Bersagli da 48 punti a 844×390 | FATTO | 73 schermate misurate, `css/dito.css`; eccezione: facce dell'ordine di turno |
| Master IA con chiave vera | PARZIALE | provato solo con risposte finte |

## Piano di tutto ciò che manca (ordine)
Pietro, 27 dic: non fermarsi, continuare da soli a ogni ritorno dei crediti, anche senza ChatGPT.
1. Personaggi creati in 3D nello scontro: corpo, sesso, classe, vestiti, arma che cambia («Sistema animazioni e spostamenti»; armi con «Aggiungi armi e potenziamenti visibili»).
2. Luoghi in cui si cammina toccando («Aggiungi immagini interattive alla storia»).
3. Luce dello scontro («Rendi spettacolare la luce del gioco»).
4. FATTO: giochi di squadra nei capitoli 8, 14, 17, 19, 20, 23 (`js/squadra5e-quarta.js`, `js/squadra-quarta.js`).
5. FATTO (27 dic): conseguenze riconoscibili delle scelte. Prova: `test/indole_v2.test.js`; a vista `&indole=cura`. Chi sceglie a caso resta senza etichetta nell'85-93% dei casi.
6. FATTO (27 dic): bersagli da 48 punti su telefono, 73 schermate misurate (`DITO=1 node scripts/prova-schermate.js tel`, foglio `css/dito.css`). Eccezione voluta: le facce dell'ordine di turno, 38 punti, perché la stessa persona si tocca sul campo.
7. FATTO (28 dic): campagna intera giocata nel browser da tre telefoni simulati, dalla creazione al finale (direzione): `scripts/partita-intera.js`; `da=N` riprende dal capitolo N.
8. FATTO (27 dic): musica, `musica()` in `js/sfx.js`, brano scelto da `branoDi` in `js/ui.js`; aspetta l'orecchio di Pietro. Master IA con chiave vera, telefoni veri, primo accesso con account: serve Pietro.
9. Disegni a china rimasti: ChatGPT o Flow, con il suo giudizio.
10. CAPITOLO 2 ONLINE, dal 28 dic a fasi (eroi, mostri, il luogo), aspetta il parere di Pietro (28 dic): avvicinare gli scontri sulla mappa a Case della Follia (stanze coperte, punti da esaminare, minaccia che sale) e adattare anche la storia a quel ritmo. Prima un capitolo solo, il 2 (`c02_ferri`), nel thread «Rendi la mappa stile Case della Follia». Gli altri capitoli si decidono dopo che Pietro lo ha provato: la campagna non si riscrive adesso. Si prendono le dinamiche, mai testi, nomi o immagini di quel gioco.

11. ONLINE (Pietro, 28 dic: più razze, aspetto, armi strane, armature, incantesimi, albero): 21 razze, anche nella Sfida come solo aspetto; passo «Aspetto» nella creazione; armature e scudi visibili; 14 armi uniche a due forme, almeno una per classe; quattro magie sul luogo; tre strade per tutte le 13 classi. Mancano le altre armi speciali.
12. FERMO A METÀ PER SCELTA (Pietro, 29 dic): storia a stanze 3D online per i capitoli 1, 2, 3, 4, 5, 7, 8, 9, con Master IA a testo libero, sussurri e identificazione nelle stanze. Il 6 e i 10-24 usano ancora lo scontro e le scene di prima. Bozza del 6 sul ramo `claude/project-thread-fzjdmq`, da non unire: lì `docs/superpowers/specs/2026-12-29-lavoro-fermo-turni-e-capitolo-6.md` dice che cosa manca. Una via d'uscita non salta mai un luogo a stanze (`js/content/vie_v2.js`).
13. REGOLE A CODEX (Pietro, 29 dic): caselle, dadi, turni e la via di mezzo fra D&D e Case della Follia li rifà Codex. Qui niente lavoro su regole e difficoltà finché non carica. Da guardare per primi: Kordath al capitolo 10 abbatte tre eroi di livello 4 in 2-4 giri (giocatore finto, che non cura); la torre del capitolo 9 dura 33-42 giri.
14. Vanno avanti: aspetto delle stanze (`js/veste-stanze.js`), ambientazioni con Megascans, carte dei mostri sui disegni di ChatGPT, impostazioni, collaudo, pubblicazione.

## Per dopo, senza lavorarci ora
Gioco riusabile (Pietro, 28 dic: «non ora»): stesse dinamiche, storie diverse. Per non chiudere la strada, chi scrive regole nuove tiene i testi e le scene in `js/content` e le regole fuori.

## In corso
Giochi di squadra nei capitoli 4-24. Regole in `js/squadra5e.js`, prove in `test/squadra5e.test.js`, schermo in `js/squadra.js` e `css/squadra.css`.
Terza serie in `js/squadra5e-terza.js`, `js/squadra-terza.js`, `css/squadra-terza.css`.
Fatti: `c04_mappa` labirinto, `c05_biblioteca` addosso (i segni che ti smentiscono li vedono gli altri), `c06_tela` trama (fili da sciogliere), `c09_guarigione` volto (chi disegna non ha visto), `c11_cacciata` stigma (una mano diversa, da trovare a voce), `c07_archivio` specchi (il raggio e le schegge), `c10_piazza` stella (si cammina finché la folla canta, uno solo vede arrivare il silenzio), `c12_voci` conchiglie (voci uguali da riconoscere a orecchio), `c13_ingresso` candele, `c15_rito` nomi, `c16_chiusa` corde (la vedetta vede Tuul, chi è sotto le corde), `c18_iscrizione` lettere (uno legge chi era, le lettere sono divise), `c21_ritmo` ritmo, `c22_archivio` indizi (fila di sei servi, ognuno ha righe diverse), `c24_scontro_mente` registro (righe in `G.righe`: aggiungerne una quando nasce una scelta con due segni che si escludono).
Nessun capitolo è più senza gioco.

## Prossima ipotesi da verificare
Un gruppo che gioca il labirinto parla del percorso, non dei pulsanti.
