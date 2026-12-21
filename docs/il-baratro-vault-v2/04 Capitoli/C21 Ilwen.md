---
tipo: capitolo
id: c21
titolo: Ilwen
strato: "[[11 Dhurgaal]]"
movimento: I
atto: III
versioni: [A]
personaggi: [Ilwen Marr, Aldous Marr]
segni_creati: [c21_ilwen_resta, c21_ilwen_salvata, c21_aldous_dimentica, c21_nome_bruciato]
segni_letti: [c17_ritmo_sentito, c19_cancello_aperto, c20_offerta_accettata, c20_offerta_rifiutata]
stato: bozza v2
---
# C21 Ilwen

**Sinossi.** Dhurgaal è la soglia. Cthulhu è una presenza che cresce: non si vede, ma chi dorme sente il ritmo. Ilwen Marr si offre di tenere aperto il Cancello mentre gli altri scappano. Il suo nome viene bruciato, e Aldous la dimentica nello stesso istante.

## Struttura
- **APERTURA**: c21_soglia
- **CHIAVE 1**: c21_ritmo (dopo la 2ª stanza)
- **CHIAVE 2**: c21_cancello (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c21_dopo

Scene di raccordo e di bivio: .

## Collegamenti
- Viene da: [[C20 L'offerta del mercante]]. Legge `c17_ritmo_sentito`, `c19_cancello_aperto`, `c20_offerta_accettata`, `c20_offerta_rifiutata`.
- Porta a: `c21_ilwen_resta` e `c21_aldous_dimentica` pesano in C24 e nei finali.

## Versione A (completa)

### SCENA c21_soglia — La soglia di Dhurgaal
Immagine: porta
Testo: Dhurgaal è una soglia nel senso stretto: un portale ad arco, grande come una montagna, che non porta da nessuna parte. Dietro l'arco c'è soltanto cenere. Ma la cenere si increspa ogni cinque secondi, come la pelle di qualcosa di enorme che sta dormendo male. Il ritmo è più forte qui, più umano, quasi un cuore.

SCELTE
1. Studiate l'arco → c21_ritmo
   Prova: MEN 13
   Riuscita: L'arco è fatto di ossa pettinate, levigate, tenute insieme da nomi. Sono migliaia. Effetti: xp 25
   Fallimento: L'arco vi guarda indietro. Effetti: eco +1
2. Controllate la via di fuga → c21_ritmo
   Prova: AGI 13
   Riuscita: Ci sono due strade: quella da cui siete venuti e una galleria sulla sinistra, che sale. Effetti: xp 20
   Fallimento: La cenere ha cancellato le tracce. Effetti: eco +1
3. Lasciate che sia Ilwen a guidare → c21_ritmo
   Riuscita: Ilwen non esita. Ha deciso prima di arrivare. Effetti: xp 10

AMBIENTE
- Il ritmo fa vibrare la cenere in cerchi concentrici, come una pozzanghera.

REGIA
- Un cuore, enorme, che batte sotto i piedi.

LOG
- Scoperto: La soglia di Dhurgaal è un arco di nomi.
- Personaggi: Ilwen Marr
- Segni: nessuno
- Aperto: Cosa dorme dietro l'arco

### SCENA c21_ritmo — Il ritmo
Immagine: occhio
Testo: Nel silenzio, il ritmo si fa parola. Non è una voce. È un conto: una cosa che chiede di essere tenuta sveglia. Chi ha dormito in Xhorneth lo sente nelle ossa. Chi no, lo sente nelle mani. Ilwen ha le mani che tremano, e le tiene sul petto. «Sta arrivando», dice. «Non è un mostro. È una marea.»

DIALOGO
- Ilwen Marr (ferma): «Non vi ho mai chiesto niente. Ora vi chiedo una cosa sola: non voltatevi.»

SCELTE
1. Resistete al ritmo → c21_cancello
   Prova: MEN 15
   Riuscita: Il ritmo passa. Per un istante vi sembra di capirne la melodia. Effetti: xp 45, eco +1
   Fallimento: Il ritmo vi riempie. Non si lascia respingere. Effetti: eco +3
2. Tenete Ilwen per un braccio → c21_cancello
   Riuscita: Sentite il suo polso sotto le dita: batte a tempo con la terra. Effetti: xp 15, +segno: c21_ilwen_salvata
3. Chiedete a Ilwen cosa sa → c21_cancello
   Prova: MEN 13
   Riuscita: «So come si chiude», dice. «Ho letto il registro di Venn, in bottega, mentre voi parlavate.» Effetti: xp 30
   Fallimento: Ilwen scuote la testa. «Non adesso.» Effetti: eco +1

AMBIENTE
- Dalla cenere sporgono mani d'ossa, aperte, ferme.

REGIA
- Il ritmo cresce di un tono e poi tace, come un respiro trattenuto.

LOG
- Scoperto: Ilwen ha letto il registro di Venn.
- Personaggi: Ilwen Marr
- Segni: ?c21_ilwen_salvata
- Aperto: Cosa ha deciso Ilwen

### SCENA c21_cancello — Il Cancello si apre
Immagine: muro_nomi
Testo: L'arco comincia ad aprirsi. Non per mano vostra: si apre da solo, come una bocca. Dietro, il buio ha il colore della carne. Ilwen fa un passo avanti e posa le mani sulle ossa. «Tengo io», dice. «Uno di noi deve restare, e io so contare.» Aldous capisce solo ora. Urla il suo nome, e non c'è nessuno a rispondergli.

DIALOGO
- Ilwen Marr (calma): «Papà. Papà, guarda me. Ti ricorderai, un minuto. È quanto basta.»

SCELTE
1. Restate con Ilwen → c21_dopo
   Prova: FOR 15
   Riuscita: Insieme tenete le ossa per un tempo che non si misura. Quando il ritmo cala, Ilwen sorride appena. «Andate adesso.» Effetti: xp 60, eco +2, +segno: c21_ilwen_resta, +segno: c21_nome_bruciato
   Fallimento: Le ossa vi respingono. Ilwen resta sola. Effetti: vita -4, eco +2, +segno: c21_ilwen_resta, +segno: c21_nome_bruciato
2. Convincete Ilwen a scappare → c21_dopo
   Prova: MEN 15
   Riuscita: Ilwen vi guarda e non risponde. Poi cede: la portate via di peso. Il Cancello si richiude da solo, a metà. Effetti: xp 70, eco +1, +segno: c21_ilwen_salvata
   Fallimento: Ilwen non si muove. «Non è una scelta, è un conto.» Effetti: eco +2, +segno: c21_ilwen_resta, +segno: c21_nome_bruciato
3. Trascinate via Aldous → c21_dopo
   Prova: FOR 13
   Riuscita: Aldous si dibatte. Piange. Lo portate fuori, e il suo urlo si spegne a metà. Effetti: xp 30, eco +1, +segno: c21_ilwen_resta, +segno: c21_nome_bruciato
   Fallimento: Aldous vi sfugge. Corre verso Ilwen, e il Cancello si chiude con lui dentro. Effetti: vita -3, eco +2, +segno: c21_ilwen_resta, +segno: c21_nome_bruciato

AMBIENTE
- Le mani di Ilwen, sulle ossa, hanno smesso di tremare.

REGIA
- Una voce di donna, ferma, che pronuncia un nome. Poi il silenzio.

LOG
- Scoperto: Ilwen tiene aperto il Cancello.
- Personaggi: Ilwen Marr, Aldous Marr
- Segni: ?c21_ilwen_resta ?c21_ilwen_salvata ?c21_nome_bruciato
- Aperto: Cosa resta di Ilwen

### SCENA c21_dopo — Chi era
Immagine: lanterna
Testo: Fuori dall'arco, al sicuro, Aldous si siede in terra e guarda le sue mani. «Chi stavamo...», dice, e non finisce. Poi alza gli occhi, sorride a voi con la gentilezza di chi saluta degli sconosciuti. «Scusate. Mi sono perso. Sono un vecchio cordaio. Ho perso la strada.» Intorno, la cenere si calma. Il Cancello è un arco muto.

DIALOGO
- Aldous Marr (gentile): «Ho una sensazione strana. Come se mi avessero portato via una cosa e io avessi detto grazie.»

SCELTE
1. Dite ad Aldous chi era Ilwen → fine_capitolo
   Prova: MEN 13
   Riuscita: Gli raccontate di lei. Aldous ascolta con cortesia. «È una bella storia. Chi era?» Effetti: xp 30, eco +1, +segno: c21_aldous_dimentica
   Fallimento: Le parole non escono. Non ricordate bene nemmeno voi. Effetti: eco +2, +segno: c21_aldous_dimentica
2. Lasciate che dimentichi → fine_capitolo
   Riuscita: Aldous si alza, vi ringrazia, e riprende a camminare. Effetti: eco +1, +segno: c21_aldous_dimentica
3. Portate Aldous con voi → fine_capitolo
   Riuscita: Camminate insieme. Aldous parla poco. Ogni tanto accenna a una canzone, a metà. Effetti: xp 20, +segno: c21_aldous_dimentica

AMBIENTE
- Aldous tiene in mano un capo di corda, senza ricordare perché.

REGIA
- Un nome sussurrato, poi spento, poi silenzio.

LOG
- Scoperto: Ilwen ha dato il nome per tenere il Cancello. Aldous l'ha dimenticata.
- Personaggi: Aldous Marr
- Segni: ?c21_aldous_dimentica
- Aperto: Chi ricorda Ilwen

