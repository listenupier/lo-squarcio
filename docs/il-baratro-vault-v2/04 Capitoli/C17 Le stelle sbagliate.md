---
tipo: capitolo
id: c17
titolo: Le stelle sbagliate
strato: "[[09 Xhorneth]]"
movimento: I
atto: III
versioni: [A]
personaggi: [Aldous Marr, Ilwen Marr, Ysmera Tolle]
segni_creati: [c17_ritmo_sentito, c17_ritmo_ignorato, c17_stelle_lette]
segni_letti: [c16_venn_visto, c16_venn_affrontato]
stato: bozza v2
---
# C17 Le stelle sbagliate

**Sinossi.** Xhorneth è una prigione senza soffitto: muri di celle, catene, e in alto lumi che sembrano stelle. Le stelle sono al posto sbagliato e battono un ritmo nel petto: è Cthulhu, che sale di notte come una città sommersa. Chi dorme lì sente il ritmo e al risveglio perde Sanità.

## Struttura
- **APERTURA**: c17_pianura
- **CHIAVE 1**: c17_accampamento (dopo la 2ª stanza)
- **CHIAVE 2**: c17_notte (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c17_alba

Scene di raccordo e di bivio: .

## Collegamenti
- Viene da: [[C16 La maschera cade]]. Legge `c16_venn_visto` e `c16_venn_affrontato`.
- Porta a: `c17_ritmo_sentito` pesa in C21 e C23.

## Versione A (completa)

### SCENA c17_pianura — La prigione senza soffitto
Immagine: scala_calda
Testo: Dopo la scala, Xhorneth si apre e non finisce: muri di celle uno sull'altro, ballatoi di ferro, catene grosse come tronchi. Su un ballatoio un carceriere senza carne conta le chiavi, Zhurak, e ricomincia. In alto, dove ci vorrebbe un soffitto, c'è un cielo nero con troppe stelle, e nessuna al posto giusto. Ysmera Tolle, la cartografa cieca, si ferma e piega la testa. «Non ci sono punti fissi», dice. «Il cielo si muove. Me lo dicono le ossa del collo.»

DIALOGO
- Ysmera Tolle (calma): «Non guardate in alto più del necessario. Il cielo guarda indietro.»

SCELTE
1. Provate a orientarvi con le stelle → c17_accampamento
   Prova: MEN 14
   Riuscita: Le stelle formano per un istante uno schema, e vi ricordate di averlo già visto, in sogno. Effetti: xp 25, +segno: c17_stelle_lette
   Fallimento: Guardate troppo a lungo. Il ritmo vi entra nel petto. Effetti: eco +1, +segno: c17_ritmo_sentito
2. Seguite Ysmera, a occhi bassi → c17_accampamento
   Riuscita: Camminate dietro la sua canna da cieca. Ysmera non sbaglia mai direzione. Effetti: xp 15
3. Contate i passi per non perdervi → c17_accampamento
   Prova: AGI 12
   Riuscita: Mille passi, poi altri mille. La ruggine conserva le orme. Effetti: xp 15
   Fallimento: Perdete il conto e vi accorgete di avere camminato in cerchio. Effetti: eco +1

AMBIENTE
- Le porte delle celle si riaccostano dopo il vostro passaggio, piano, come se la prigione respirasse.

REGIA
- Silenzio totale, poi un battito lontano, lento, dentro il corpo più che nelle orecchie.

LOG
- Scoperto: Le stelle di Xhorneth sono al posto sbagliato.
- Personaggi: Ysmera Tolle
- Segni: ?c17_stelle_lette ?c17_ritmo_sentito
- Aperto: Cosa batte sotto la prigione

### SCENA c17_accampamento — L'accampamento
Immagine: fuoco
Testo: Fate il campo in una cella con la porta divelta. In quella di fronte un gigante in ceppi, Vorgul, vi guarda mangiare. Aldous Marr accende il fuoco con la scheggia di lumite, e la fiamma fa un'ombra troppo lunga. Ilwen si siede accanto a lui e non parla. Ogni tanto controlla le funi, anche se non servono. Sotto di voi, a intervalli regolari, il ferro trema.

DIALOGO
- Aldous Marr (piano): «Mia figlia non ha mai avuto paura dell'acqua. Qui l'acqua non c'è, e ha paura lo stesso.»

SCELTE
1. Chiedete a Ilwen come sta → c17_notte
   Riuscita: «Conto», dice. «Conto i battiti. Sono più lenti di un cuore. Sono più lenti di una marea.» Effetti: xp 10
2. Parlate con Aldous del passato → c17_notte
   Prova: MEN 12
   Riuscita: Aldous racconta di sua moglie, che morì senza un nome sulla lapide. Poi si ferma. «Ilwen ha le sue mani.» Effetti: xp 20
   Fallimento: Aldous si chiude. Il fuoco crepita. Effetti: eco +1
3. Fate i turni di guardia → c17_notte
   Riuscita: Dormite a coppie. Ognuno veglia con un orecchio sul ferro. Effetti: xp 10

AMBIENTE
- Sul muro, vicino al fuoco, qualcuno ha contato i giorni fino al soffitto.

REGIA
- Il crepitio del fuoco, e sotto, a tempo, il ferro che trema.

LOG
- Scoperto: Ilwen conta i battiti sotto la prigione.
- Personaggi: Aldous Marr, Ilwen Marr
- Segni: nessuno
- Aperto: Cosa vuole Ilwen

### SCENA c17_notte — La città che sale
Immagine: occhio
Testo: Nel cuore della notte le catene si tendono tutte insieme, e dal pozzo in mezzo alle celle sale una città di pietra nera: torri senza angoli, finestre senza lati, una geometria che si rifiuta di restare ferma. Non fa rumore. Non c'è nessuno. Non è una città, è un respiro lungo. Chi guarda sente il ritmo diventare più forte, più vicino, quasi gentile.

SCELTE
1. Guardate la città salire → c17_alba
   Prova: MEN 15
   Riuscita: Non impazzite. Capite che non siete mai stati il suo scopo. È quasi un sollievo. Effetti: xp 40, eco +1, +segno: c17_ritmo_sentito
   Fallimento: Guardate. Il ritmo vi sceglie. Effetti: eco +3, +segno: c17_ritmo_sentito
2. Chiudete gli occhi e coprite le orecchie → c17_alba
   Prova: FOR 12
   Riuscita: Il ritmo passa. Al mattino sapete solo che è passato. Effetti: xp 15, +segno: c17_ritmo_ignorato
   Fallimento: Il ritmo passa attraverso le mani. Effetti: eco +1, +segno: c17_ritmo_ignorato
3. Svegliate gli altri e fuggite → c17_alba
   Prova: AGI 13
   Riuscita: Correte nel buio con le coperte in spalla. La città scende alle vostre spalle. Effetti: xp 20, +segno: c17_ritmo_ignorato
   Fallimento: Inciampate in una catena. Dietro di voi c'è la geometria. Effetti: vita -3, eco +1, +segno: c17_ritmo_ignorato

AMBIENTE
- Per un attimo, sul muro delle celle, le vostre ombre sono sei, non quattro.

REGIA
- Il battito si ferma. Un secondo di silenzio. Poi riparte, più vicino.

LOG
- Scoperto: Cthulhu sale di notte come una città sommersa.
- Personaggi: nessuno
- Segni: ?c17_ritmo_sentito ?c17_ritmo_ignorato
- Aperto: Cosa dorme sotto

### SCENA c17_alba — L'alba senza sole
Immagine: porta
Testo: L'alba qui è una luce grigia e sorda, senza sorgente. Il pozzo è di nuovo vuoto. Ysmera tasta le lastre con la canna e si ferma, perché tra il ferro c'è una linea dritta, un bordo di pietra. A trecento passi, in fondo all'ultimo corridoio di celle, un arco nero esce dal muro come una costola: il Cancello d'Ossa.

SCELTE
1. Avvicinatevi all'arco → fine_capitolo
   Riuscita: Camminate verso l'arco. Il battito vi segue, più lieve. Effetti: xp 25
2. Prima mangiate e riposate → fine_capitolo
   Riuscita: Un'ora di sonno vero, senza ritmo. Effetti: vita +3
3. Chiedete a Ysmera cosa sente → fine_capitolo
   Prova: MEN 12
   Riuscita: «Sento un corpo», dice. «Un corpo molto grande, che non sa ancora di essere sveglio.» Effetti: xp 25
   Fallimento: Ysmera scuote la testa. «Non voglio dirlo ad alta voce.» Effetti: eco +1

AMBIENTE
- Tra le lastre sporgono, ogni tanto, frammenti di vertebra grandi come ceppi.

REGIA
- Il vento si alza di colpo e si ferma. Il ritmo torna.

LOG
- Scoperto: Il Cancello d'Ossa è a trecento passi.
- Personaggi: Ysmera Tolle
- Segni: nessuno
- Aperto: Cosa sorveglia il Cancello

