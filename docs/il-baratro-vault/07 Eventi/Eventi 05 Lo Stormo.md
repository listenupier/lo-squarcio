---
tipo: evento
strato: "[[05 Lo Stormo]]"
---
# Eventi 05 Lo Stormo

Dodici eventi tra le torri campanarie sommerse. Solo lanterne, bronzo e acqua ferma.

### SCENA e01_battaglio — Il battaglio
Immagine: campana caduta sulla scala
Testo: Una campana è caduta di traverso sulla scala, e il suo battaglio pende come un braccio rotto. Un campanaro senza lingua vi fa segno di tirarlo indietro, perché il battaglio ha ancora una voce. Il bronzo ha inciso sopra un elenco di nomi, e l'ultimo è quello di un bambino che avete visto nel Fondaco.
SCELTE
1. Tirate indietro il battaglio → continua
   Prova: FOR 13
   Riuscita: La campana non suona, ma l'acqua della torre si ferma per un istante. Effetti: xp 30, oggetto: battaglio spezzato (Comune)
   Fallimento: Il battaglio oscilla e vi colpisce il petto. Effetti: vita -7
2. Chiedete al campanaro di spiegare l'elenco → continua
   Prova: MEN 11
   Riuscita: Lui dice che sono i nomi di chi ha fatto suonare la campana per l'ultima volta. Effetti: xp 25, eco +1
   Fallimento: Lui dice solo un numero, e vi fissa. Effetti: xp 5
REGIA
- Il battaglio deve tornare indietro con un fischio lungo.

### SCENA e02_scala_torre — La scala della torre
Immagine: scala a chiocciola che scende nell'acqua
Testo: Una scala a chiocciola scende in una torre allagata. I gradini sono coperti di alghe bianche, che si ritirano al vostro passo. In fondo c'è una luce gialla. Un vecchio vi dice che la scala ha cento gradini, e che ogni gradino perso lo deve pagare qualcuno che sale. Il primo gradino è già bagnato di sangue.
SCELTE
1. Scendete in apnea fino alla luce → continua
   Prova: MEN 12
   Riuscita: Trovate una lanterna accesa e un anello di bronzo. Effetti: xp 30, oggetto: anello di bronzo (Comune)
   Fallimento: L'acqua vi riempie la gola e vi fa perdere il fiato. Effetti: vita -6
2. Salite di nuovo, senza scendere → continua
   Riuscita: Il vecchio vi dice che avete scelto bene, e vi lascia un chiodo. Effetti: xp 15, oggetto: chiodo di torre (Comune)
REGIA
- Il rumore dell'acqua deve restare dietro di voi, mai davanti.

### SCENA e03_bronzo — Il bronzo fuso
Immagine: crogiolo di bronzo fumante
Testo: Un crogiolo di bronzo sfrigola sulle pietre. Dentro bolle un metallo grigio, con sopra un riflesso di volto. Un fonditore con la barba bruciata vi chiede di gettarci un nome. Dice che il bronzo che canta meglio è quello fuso con un nome detto da chi sta per morire.
SCELTE
1. Gettate il vostro nome nel crogiolo → continua
   Riuscita: Il bronzo si schiarisce e la campana esce con una voce più forte. Effetti: eco +1, xp 35, oggetto: frammento di bronzo (Raro)
   Fallimento: Il bronzo vi schizza sulla mano. Effetti: vita -5
2. Gettate un sasso e chiedete il prezzo → continua
   Prova: MEN 12
   Riuscita: Il fonditore vi paga in lumite, e il sasso resta sul fondo. Effetti: lumite +40, xp 20
   Fallimento: Il fonditore vi vende un'altra cosa per il prezzo. Effetti: xp 5, vita -2
REGIA
- Il bronzo deve sfrigolare come grasso, a ogni nome che sparisce.

### SCENA e04_lanterna_sommersa — La lanterna sommersa
Immagine: lanterna di bronzo che galleggia
Testo: Una lanterna di bronzo galleggia sull'acqua della sala, con il vetro ancora acceso. Dentro, una fiamma piccola e viva. Un pescatore di campane vi dice che la lanterna segue chi la sta guardando. Se la prendete, vi porterà fuori dallo Stormo. Se la lasciate, vi porterà in fondo, dove le campane toccano l'acqua.
SCELTE
1. Prendete la lanterna dall'acqua → continua
   Prova: AGI 11
   Riuscita: La fiamma vi segue per tutta la scala. Effetti: oggetto: lanterna di bronzo (Raro), xp 25
   Fallimento: La lanterna vi scotta la mano e vi sfugge. Effetti: vita -4
2. Lasciate la lanterna e chiedete al pescatore → continua
   Riuscita: Il pescatore vi dice che la lanterna ha già servito troppi morti. Effetti: xp 15, eco +1
REGIA
- La fiamma deve oscillare anche senza vento.

### SCENA e05_rintocco_sommerso — Il rintocco sott'acqua
Immagine: campana sommersa con corda di canapa
Testo: Sott'acqua, una campana suona un rintocco che sentite nel petto. La corda che la tiene scende dalla volta e si perde nel buio. Due persone si tengono alla corda, con i volti gonfi per l'apnea. Una di loro vi fa cenno di tirare, perché il rintocco deve arrivare al piano di sopra, altrimenti resta sotto per sempre.
SCELTE
1. Tirate la corda con loro → continua
   Prova: SQUADRA FOR 24
   Riuscita: La campana sale di un metro e il rintocco vi scuote le ossa. Effetti: xp 35, vita +3
   Fallimento: La corda vi taglia le mani e il suono si spegne. Effetti: vita -6
2. Lasciate la corda e risalite → continua
   Riuscita: Il rintocco vi segue per una rampa di scale. Effetti: xp 10, eco +1
REGIA
- Il suono deve arrivare attraverso il corpo, più che attraverso le orecchie.

### SCENA e06_fune_campana — La fune della campana
Immagine: fune appesa al soffitto della torre
Testo: Una fune pende dal soffitto della torre e finisce in un nodo di sangue secco. Un ragazzo con i capelli lunghi vi chiede di tirarla, perché la campana sopra di voi deve suonare per tre volte prima dell'alba. Se non suona, dice, chi è sepolto nella torre resterà senza nome. La fune è dura come un tendine.
SCELTE
1. Tirate la fune tre volte → continua
   Prova: FOR 12
   Riuscita: La campana suona e le lanterne si accendono tutte insieme. Effetti: xp 30, lumite +30
   Fallimento: La fune vi trascina sul pavimento. Effetti: vita -5
2. Tagliate il nodo e fermate la fune → continua
   Riuscita: Il ragazzo sorride e vi dice di aver già suonato troppe volte. Effetti: xp 15, rapporto: Bruno Tagliacorda +1
REGIA
- Ogni tiro deve essere più lento del precedente.

### SCENA e07_cera — La cera delle orecchie
Immagine: candele di cera tra le colonne
Testo: Tra le colonne della torre ardono candele di cera bianca. Una donna vi offre di sigillare le orecchie con la cera, prima di salire. Dice che le campane non cantano più per chi ascolta. Dice anche che chi si sigilla le orecchie non sente il proprio nome, e che questo è un dono che costa poco.
SCELTE
1. Sigillate le orecchie con la cera calda → continua
   Prova: MEN 11
   Riuscita: Il silenzio vi avvolge, e per un giorno non sentite più il vostro nome. Effetti: eco -1, xp 25
   Fallimento: La cera vi entra nel canale e vi lascia sordi a metà. Effetti: vita -4
2. Rifiutate la cera e salite le scale → continua
   Riuscita: Le campane suonano piano, come dita sulla pelle. Effetti: xp 15
REGIA
- La candela deve sciogliersi con un sibilo basso.

### SCENA e08_nomi_incisi — I nomi incisi
Immagine: colonna con nomi incisi nel marmo
Testo: Una colonna ha nomi incisi fitti dal pavimento fino al soffitto. Sono nomi di sopravvissuti, non di morti. Un frate con il cappuccio bagnato vi dice che la colonna cresce di una riga ogni volta che qualcuno scende lo Stormo e torna vivo. Lui ha inciso il vostro nome in cima, con la data di domani.
SCELTE
1. Cancellate il vostro nome dalla colonna → continua
   Prova: FOR 11
   Riuscita: La riga cede e cade un frammento di lumite. Effetti: lumite +50, xp 25
   Fallimento: Il marmo vi taglia la mano, e la riga resta. Effetti: vita -5
2. Chiedete al frate perché c'è una data → continua
   Riuscita: Lui dice che la data è quella in cui vi ricorderanno, e poi tace. Effetti: xp 20, eco +1
REGIA
- Fate contare il rumore dello scalpello, un colpo per ogni nome.

### SCENA e09_sala — La sala del silenzio
Immagine: sala con panche di pietra allagate
Testo: Una sala ha panche di pietra allagate fino alla vita. Sedute sulle panche ci sono persone con le mani giunte e gli occhi chiusi, che respirano insieme. Nessuno parla. Un uomo in piedi vi dice che devono aspettare il rintocco, e che chi si alza prima lo porta con sé nel fondo. Il rintocco tarda.
SCELTE
1. Sedetevi accanto a loro e aspettate → continua
   Prova: MEN 12
   Riuscita: Il rintocco arriva e tutti aprono gli occhi insieme. Effetti: xp 30, vita +4
   Fallimento: Il rintocco non arriva e le mani vi restano giunte per ore. Effetti: vita -4, eco +1
2. Gridate il vostro nome per svegliarli → continua
   Riuscita: Uno di loro risponde con il vostro nome, più chiaro di voi. Effetti: xp 20, eco +1
REGIA
- Il silenzio deve durare più di quanto gli spettatori vogliano.

### SCENA e10_rintocco — Il rintocco della fine
Immagine: campana appesa a una fune d'acqua
Testo: Una campana piccola è appesa a una fune che esce dall'acqua. Suona a intervalli, come un orologio che sbaglia. Un sopravvissuto con un occhio solo vi indica la fune e dice che ogni rintocco allunga la vita di chi lo sente, e accorcia quella di chi lo batte. Vi offre il martello.
SCELTE
1. Prendete il martello e battete il rintocco → continua
   Prova: FOR 11
   Riuscita: Il suono vi attraversa come acqua calda. Effetti: vita +5, xp 25
   Fallimento: Il martello vi scivola dalle mani e vi colpisce il piede. Effetti: vita -4
2. Lasciate il martello e salite → continua
   Riuscita: Il rintocco vi segue ancora, ma più piano. Effetti: xp 10
REGIA
- Il rintocco deve essere sempre leggermente in ritardo rispetto al gesto.

### SCENA e11_pescatrice — La pescatrice di campane
Immagine: barca di legno con reti di corda
Testo: Una pescatrice tira reti dal fondo, piene di campane piccole, arrugginite e coperte di alghe. Ogni campana suona una sola nota quando esce dall'acqua. Lei vi chiede di scegliere una nota e di tenerla in bocca fino al prossimo rintocco. Dice che la nota che scegliete sarà quella che sentirete quando morirete.
SCELTE
1. Scegliete una nota e tenetela in bocca → continua
   Prova: MEN 13
   Riuscita: La nota vi resta in gola come un dolce. Effetti: xp 30, oggetto: campanella d'acqua (Raro)
   Fallimento: La nota vi esce dal naso e vi lascia un bruciore. Effetti: vita -4
2. Prendete una campana intera dalla rete → continua
   Riuscita: La campana è pesante e fredda, e la pescatrice vi lascia andare con un cenno. Effetti: xp 20, oggetto: campana piccola (Comune)
REGIA
- Le campane devono suonare tutte insieme, in ritardo di un battito.

### SCENA e12_ruota — La ruota dei rintocchi
Immagine: ruota di bronzo che gira nell'acqua
Testo: Una ruota di bronzo gira lenta nell'acqua della sala più bassa, e a ogni giro una campana suona. Un anziano aggrappato alla ruota vi chiede di fermarla con una mano. Dice che se la ruota gira, il Coro dei morti in basso sente il conto, e questo lo tiene buono. Se la fermate, il conto ricomincia da capo.
SCELTE
1. Fermate la ruota con una mano → continua
   Prova: FOR 13
   Riuscita: La ruota si ferma, e nell'acqua il suono di un nome svanisce. Effetti: xp 35, eco -1
   Fallimento: La ruota vi trascina per un giro intero. Effetti: vita -7
2. Lasciate la ruota girare e andate avanti → continua
   Riuscita: Il conto riprende, e il Coro vi segue con un mormorio. Effetti: xp 15, eco +1
REGIA
- Il giro della ruota deve essere udibile prima di essere visto.
