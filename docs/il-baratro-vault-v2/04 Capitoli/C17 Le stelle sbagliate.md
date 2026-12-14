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

**Sinossi.** Xhorneth è una pianura di cenere sotto un cielo che non è quello di Aldrenn. Le stelle sono al posto sbagliato e battono un ritmo nel petto: è Cthulhu, che sale di notte come una città sommersa. Chi dorme lì sente il ritmo e al risveglio perde Sanità.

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

### SCENA c17_pianura — La pianura di cenere
Immagine: scala_calda
Testo: Dopo la scala, Xhorneth si apre senza orizzonte: cenere fine fino a dove arriva la vista, e un cielo nero con troppe stelle, e nessuna al posto giusto. Ysmera Tolle, la cartografa cieca, si ferma e piega la testa. «Non ci sono punti fissi», dice. «Il cielo si muove. Me lo dicono le ossa del collo.»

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
   Riuscita: Mille passi, poi altri mille. La cenere conserva le orme. Effetti: xp 15
   Fallimento: Perdete il conto e vi accorgete di avere camminato in cerchio. Effetti: eco +1

AMBIENTE
- Le orme nella cenere si richiudono dopo pochi passi, come se la terra respirasse.

REGIA
- Silenzio totale, poi un battito lontano, lento, dentro il corpo più che nelle orecchie.

LOG
- Scoperto: Le stelle di Xhorneth sono al posto sbagliato.
- Personaggi: Ysmera Tolle
- Segni: ?c17_stelle_lette ?c17_ritmo_sentito
- Aperto: Cosa batte sotto la pianura

### SCENA c17_accampamento — L'accampamento
Immagine: fuoco
Testo: Fate il campo dove la cenere è più compatta. Aldous Marr accende il fuoco con la scheggia di lumite, e la fiamma fa un'ombra troppo lunga. Ilwen si siede accanto a lui e non parla. Ogni tanto controlla le funi, anche se non servono. Sotto di voi, a intervalli regolari, la cenere trema.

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
   Riuscita: Dormite a coppie. Ognuno veglia con un orecchio sul terreno. Effetti: xp 10

AMBIENTE
- La cenere, vicino al fuoco, ha il colore delle ossa lavate.

REGIA
- Il crepitio del fuoco, e sotto, a tempo, la cenere che trema.

LOG
- Scoperto: Ilwen conta i battiti sotto la pianura.
- Personaggi: Aldous Marr, Ilwen Marr
- Segni: nessuno
- Aperto: Cosa vuole Ilwen

### SCENA c17_notte — La città che sale
Immagine: occhio
Testo: Nel cuore della notte, la cenere si solleva in un'onda lenta e un cielo di pietra nera sale dal fondo: torri senza angoli, finestre senza lati, una geometria che si rifiuta di restare ferma. Non fa rumore. Non c'è nessuno. Non è una città, è un respiro lungo. Chi guarda sente il ritmo diventare più forte, più vicino, quasi gentile.

SCELTE
1. Guardate la città salire → c17_alba
   Prova: MEN 15
   Riuscita: Non vi impazzisce. Capite che non siete mai stati il suo scopo. È quasi un sollievo. Effetti: xp 40, eco +1, +segno: c17_ritmo_sentito
   Fallimento: Guardate. Il ritmo vi sceglie. Effetti: eco +3, +segno: c17_ritmo_sentito
2. Chiudete gli occhi e coprite le orecchie → c17_alba
   Prova: FOR 12
   Riuscita: Il ritmo passa. Al mattino sapete solo che è passato. Effetti: xp 15, +segno: c17_ritmo_ignorato
   Fallimento: Il ritmo passa attraverso le mani. Effetti: eco +1, +segno: c17_ritmo_ignorato
3. Svegliate gli altri e fuggite → c17_alba
   Prova: AGI 13
   Riuscita: Correte nel buio con le coperte in spalla. La città scende alle vostre spalle. Effetti: xp 20, +segno: c17_ritmo_ignorato
   Fallimento: Inciampate nella cenere. Dietro di voi c'è la geometria. Effetti: vita -3, eco +1, +segno: c17_ritmo_ignorato

AMBIENTE
- Per un attimo, sulla cenere, le vostre ombre sono sei, non quattro.

REGIA
- Il battito si ferma. Un secondo di silenzio. Poi riparte, più vicino.

LOG
- Scoperto: Cthulhu sale di notte come una città sommersa.
- Personaggi: nessuno
- Segni: ?c17_ritmo_sentito ?c17_ritmo_ignorato
- Aperto: Cosa dorme sotto

### SCENA c17_alba — L'alba senza sole
Immagine: porta
Testo: L'alba qui è una luce grigia e sorda, senza sorgente. La pianura è di nuovo vuota. Ysmera tasta la cenere con la canna e si ferma, perché sotto la cenere c'è una linea dritta, un orlo di pietra. A trecento passi, un arco nero emerge dal terreno come una costola sporgente: il Cancello d'Ossa.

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
- Dalla cenere sporgono, ogni tanto, frammenti di vertebra grandi come ceppi.

REGIA
- Il vento si alza di colpo e si ferma. Il ritmo torna.

LOG
- Scoperto: Il Cancello d'Ossa è a trecento passi.
- Personaggi: Ysmera Tolle
- Segni: nessuno
- Aperto: Cosa sorveglia il Cancello

