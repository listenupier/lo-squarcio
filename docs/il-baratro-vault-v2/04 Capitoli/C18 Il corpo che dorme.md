---
tipo: capitolo
id: c18
titolo: Il corpo che dorme
strato: "[[09 Xhorneth]]"
movimento: I
atto: III
versioni: [A]
personaggi: [Ysmera Tolle, Aldous Marr, Ilwen Marr]
segni_creati: [c18_corpo_visto, c18_iscrizione_letta, c18_nome_pronunciato]
segni_letti: [c09_nome_ceduto, c17_ritmo_sentito]
stato: bozza v2
---
# C18 Il corpo che dorme

**Sinossi.** Sotto il Cancello d'Ossa il gruppo trova la verità: il sigillo non è una porta ma un corpo, Vhaal-Morn, tenuto addormentato dai nomi dei morti. Chi brucia un nome lo sveglia un po'.

## Struttura
- **APERTURA**: c18_arco
- **CHIAVE 1**: c18_iscrizione (dopo la 2ª stanza)
- **CHIAVE 2**: c18_discesa (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c18_decisione

Scene di raccordo e di bivio: .

## Collegamenti
- Viene da: [[C17 Le stelle sbagliate]]. Legge `c09_nome_ceduto` e `c17_ritmo_sentito`.
- Porta a: `c18_corpo_visto` pesa in C23 e C24; `c18_nome_pronunciato` in C21.

## Versione A (completa)

### SCENA c18_arco — Il Cancello d'Ossa
Immagine: porta
Testo: L'arco è fatto di ossa: costole d'uomo, vertebre più larghe di botti, e tra le une e le altre un legame di cenere cotta. Sotto l'arco si apre una scalinata larga, in discesa, fatta di vertebre accostate. Ogni gradino è tiepido. Dall'imbocco sale un odore dolce, di carne addormentata.

SCELTE
1. Toccate le ossa dell'arco → c18_iscrizione
   Prova: MEN 13
   Riuscita: Sentite sotto la mano un nome, poi un altro, e un altro. Sono tutti scritti dentro l'osso. Effetti: xp 25, eco +1
   Fallimento: L'osso vi risponde con un battito identico al vostro. Effetti: eco +2
2. Esaminate l'arco da lontano → c18_iscrizione
   Prova: AGI 12
   Riuscita: Ci sono due tipi d'osso: umane, e altre, più grandi, non umane. Effetti: xp 20
   Fallimento: Il disegno vi sfugge. Effetti: eco +1
3. Chiedete a Ysmera di leggerlo → c18_iscrizione
   Riuscita: Ysmera passa le dita sulle ossa. «Sono nomi. Tutti nomi di morti.» Effetti: xp 15

AMBIENTE
- Le ossa più grandi hanno una curva che ricorda la schiena di una balena.

REGIA
- Un respiro lungo dalla scalinata. Poi il silenzio.

LOG
- Scoperto: Il Cancello d'Ossa è fatto di ossa umane e non umane.
- Personaggi: Ysmera Tolle
- Segni: nessuno
- Aperto: Cosa tiene il Cancello

### SCENA c18_iscrizione — L'iscrizione
Immagine: muro_nomi
Testo: Sul primo pilastro, graffiata con un chiodo da qualcuno che aveva fretta, c'è un'iscrizione. «Il sigillo non è una porta. È il corpo. Lo teniamo addormentato coi nomi. Chi brucia un nome apre una vena. Chi ne scrive uno, la chiude.» Sotto, una firma consumata: Ysolde Marrenth, la vostra Maestra, in anni lontani.

DIALOGO
- Ysmera Tolle (bassa): «Ysolde è qui da prima di noi. Ha lasciato un messaggio e se n'è andata. Quello che dice si può credere.»

SCELTE
1. Leggete fino in fondo → c18_discesa
   Prova: MEN 13
   Riuscita: Ysolde descrive il corpo: una massa d'ombra, grande come una cattedrale, che muta ogni volta che qualcuno lo pensa. Effetti: xp 30, +segno: c18_iscrizione_letta
   Fallimento: Le lettere cambiano mentre leggete. Effetti: eco +1, +segno: c18_iscrizione_letta
2. Copiate l'iscrizione → c18_discesa
   Riuscita: Ci mettete mezz'ora. Ogni parola è un peso. Effetti: xp 15, +segno: c18_iscrizione_letta
3. Non leggete, scendete → c18_discesa
   Riuscita: Alcune verità si possono rimandare. Effetti: eco +1

AMBIENTE
- L'iscrizione è scalfita su una vertebra, a mano, con un coltello da cucina.

REGIA
- Silenzio. Poi un graffio, forse una ciotola di cenere che scivola.

LOG
- Scoperto: Il sigillo è il corpo, tenuto addormentato dai nomi.
- Personaggi: Ysolde Marrenth
- Segni: ?c18_iscrizione_letta
- Aperto: Cosa succede se il corpo si sveglia

### SCENA c18_discesa — Il corpo
Immagine: occhio
Testo: In fondo alla scalinata si apre una caverna grande quanto una piazza. Sul pavimento c'è una cosa lenta e nera, una massa che non ha una forma sola: da un lato sembra una schiena, dall'altro un mare di ciglia, e a ogni respiro si increspa. Intorno, sulle pareti, migliaia di nomi incisi nelle ossa, e in basso, incise di fresco, le tracce di chi ha bruciato qualcosa.

SCELTE
1. Guardate il corpo a lungo → c18_decisione
   Prova: MEN 15
   Riuscita: Il corpo ha un volto per un istante. Non è ostile. Sembra solo stanco. Effetti: xp 40, eco +1, +segno: c18_corpo_visto
   Fallimento: Il corpo sembra guardare voi. Il ritmo del petto si ferma. Effetti: eco +3, +segno: c18_corpo_visto
2. Pronunciate un nome sul pavimento → c18_decisione
   Prova: MEN 13
   Riuscita: Il corpo si calma. Un nome ha tenuto qualcosa addormentato. Effetti: xp 30, eco -1, +segno: c18_nome_pronunciato
   Fallimento: Il nome scivola via, e il corpo si agita un attimo. Effetti: eco +1
3. Ritiratevi senza fare rumore → c18_decisione
   Prova: AGI 12
   Riuscita: Risalite i gradini su tre dita, come i ladri. Effetti: xp 15
   Fallimento: Un osso scricchiola. Il corpo respira più forte. Effetti: eco +1

AMBIENTE
- Dalle crepe della volta cade, a intervalli regolari, una goccia nera che non fa rumore.

REGIA
- Un respiro, un solo respiro, grande come un tuono lontano.

LOG
- Scoperto: Vhaal-Morn dorme sotto il Cancello d'Ossa.
- Personaggi: nessuno
- Segni: ?c18_corpo_visto ?c18_nome_pronunciato
- Aperto: Cosa sveglia il corpo

### SCENA c18_decisione — La scelta dei nomi
Immagine: lettera
Testo: Risalendo, Aldous si ferma sulla scala. Ha capito come funziona. «Se i nomi lo tengono addormentato, e noi bruciamo i nomi per guarire, per aprire porte, per pagare debiti... lo stiamo svegliando. Da secoli. Noi tutti.» Ilwen guarda il padre e non dice niente. Ysmera ha una domanda: dove è la lumite che avete bruciato finora?

DIALOGO
- Aldous Marr (pesante): «Ci hanno detto che i nomi servivano a ricordare. Servivano a tenere qualcuno a dormire.»

SCELTE
1. Promettete di non bruciare più nomi → fine_capitolo
   Prova: MEN 13
   Riuscita: Fate un giuramento, tra di voi. Sarà difficile da mantenere. Effetti: xp 30, +segno: c18_nome_pronunciato
   Fallimento: Sapete già che non lo manterrete tutto. Effetti: eco +1
2. Dite che dipende dal prezzo → fine_capitolo
   Riuscita: Aldous scuote la testa. Ilwen alza lo sguardo, per un attimo, e distoglie. Effetti: eco +1
3. Chiedete cosa fare con il corpo → fine_capitolo
   Riuscita: «Tenerlo addormentato», dice Ysmera. «Con quello che abbiamo. Finché non ne avremo altro.» Effetti: xp 20

AMBIENTE
- Sulla scala, sotto la lanterna, un nome nuovo è inciso nell'osso. Nessuno sa chi l'abbia scritto.

REGIA
- Passi lenti, che risalgono. Il battito resta sotto, alle spalle.

LOG
- Scoperto: Bruciare nomi sveglia il corpo, scriverli lo calma.
- Personaggi: Aldous Marr, Ilwen Marr
- Segni: nessuno
- Aperto: Cosa fare dei nomi

