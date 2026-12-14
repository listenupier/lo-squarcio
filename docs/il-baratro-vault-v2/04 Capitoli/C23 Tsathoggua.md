---
tipo: capitolo
id: c23
titolo: Tsathoggua
strato: "[[12 Il Baratro]]"
movimento: I
atto: III
versioni: [A]
personaggi: [Tsathoggua, Ysmera Tolle]
segni_creati: [c23_tsathoggua_chiuso, c23_tsathoggua_ucciso, c23_nomi_detti, c23_nomi_taciuti]
segni_letti: [c22_servi_capiti, c22_frase_letta, c18_nome_pronunciato, c09_nome_ceduto]
stato: bozza v2
---
# C23 Tsathoggua

**Sinossi.** Il Baratro: Tsathoggua, dio-rospo dormiente, custodisce i nomi e il corpo. Lo scontro ha due fasi: prima le armi, per indebolirlo; poi i nomi, pronunciati dai personaggi per chiudere la sua presenza. Le armi da sole non bastano.

## Struttura
- **APERTURA**: c23_discesa
- **CHIAVE 1**: c23_trono (dopo la 2ª stanza)
- **CHIAVE 2**: c23_fase_nomi (dopo la 4ª stanza)
- **BOSS**: Tsathoggua
- **CHIUSURA**: c23_dopo

Scene di raccordo e di bivio: c23_fase_armi.

## Collegamenti
- Viene da: [[C22 I resti dei servi]]. Legge `c22_servi_capiti`, `c22_frase_letta`, `c18_nome_pronunciato`, `c09_nome_ceduto`.
- Porta a: `c23_tsathoggua_chiuso` o `c23_tsathoggua_ucciso` cambia C24 e i finali.

## Versione A (completa)

### SCENA c23_discesa — L'ultima discesa
Immagine: scala_calda
Testo: Il Baratro non ha strati sotto di sé. La scala finisce in una sala senza pareti, con il soffitto così alto che non si vede e il pavimento di una pietra scura, morbida come il fango. L'aria odora di umido e di terra. Dall'oscurità davanti a voi arriva un respiro lento, regolare, da animale grande e sazio. Ysmera si ferma. «Qui», dice. «Qui comincia il corpo.»

SCELTE
1. Avanzate nel buio → c23_trono
   Prova: MEN 13
   Riuscita: Il buio è senza paura, quasi cortese. Vi lascia passare. Effetti: xp 30
   Fallimento: Il buio ha un peso. Vi fa piegare le ginocchia. Effetti: eco +1
2. Accendete una lanterna → c23_trono
   Riuscita: La luce arriva poco lontano e si spegne in una massa umida e liscia. Effetti: xp 15
3. Aspettate che la vista si abitui → c23_trono
   Riuscita: Con il tempo, il buio acquista forme: un'ombra grande, tonda, con due fessure luminose. Effetti: xp 20

AMBIENTE
- Dal soffitto invisibile cade una goccia ogni tre respiri.

REGIA
- Un respiro grande, tiepido, di pietra viva.

LOG
- Scoperto: Il Baratro è una sala senza pareti.
- Personaggi: Ysmera Tolle
- Segni: nessuno
- Aperto: Cosa dorme davanti

### SCENA c23_trono — Il dio-rospo
Immagine: occhio
Testo: Tsathoggua è seduto, e il suo sedere è un monte. Ha la pelle che luccica di umidità, gli occhi coperti da palpebre pesanti, e una bocca larga quanto una galleria. Dorme, o fa finta. Intorno a lui, ordinati a cerchi, ci sono mille nomi scritti sul pavimento con una vernice che sembra sangue secco. Il dio-rospo apre un occhio. «Piccoli ospiti», dice, con una voce che sa di terra bagnata. «Siete lontani da casa.»

DIALOGO
- Tsathoggua (lento, umido): «Io tengo i nomi. Non ne ho mai perso uno. Perché dovrei darveli?»

SCELTE
1. Combattete Tsathoggua → c23_fase_armi
   Riuscita: Impugnate le armi. Il dio-rospo apre l'altro occhio, con la lentezza di chi non ha mai avuto fretta. Effetti: xp 40
2. Parlate con lui → c23_fase_armi
   Prova: MEN 15
   Riuscita: Tsathoggua ascolta con pazienza. «Mi chiedete di lasciarvi passare. Io custodisco: non lascio passare nessuno.» Effetti: xp 50, eco +1
   Fallimento: La sua risposta è una risata che vi scuote le ossa. Effetti: eco +2
3. Pronunciate subito un nome → c23_fase_nomi
   Prova: MEN 15
   Riuscita: Il nome sale, chiaro. Il dio-rospo aggrotta le palpebre, sorpreso. Effetti: xp 70, eco +1, +segno: c23_nomi_detti
   Fallimento: Il nome esce storto e si sperde nel buio. Effetti: eco +2

AMBIENTE
- Il pavimento, sotto i vostri piedi, si muove a ritmo, come la pelle di una bestia.

REGIA
- Una risata bassissima, come un tuono sotto terra.

LOG
- Scoperto: Tsathoggua custodisce i nomi.
- Personaggi: Tsathoggua
- Segni: nessuno
- Aperto: Come si indebolisce un dio

### SCENA c23_fase_armi — Prima fase: le armi
Immagine: lama
Testo: Lo scontro comincia. Tsathoggua non è veloce, ma ogni colpo suo è un'ondata: viscido, enorme, impossibile da parare. Le armi lo feriscono, ma le ferite si richiudono con un risucchio. Ysmera, da dietro, grida: «Non è questo! Non lo uccidete così!» Ogni colpo vi costa qualcosa, e a lui non costa niente.

DIALOGO
- Ysmera Tolle (forte): «Le armi sono solo il preludio! I nomi, adesso!»

SCELTE
1. Combattete a oltranza → c23_fase_nomi
   Prova: FOR 15
   Riuscita: Tenete duro. Una zampa si ritira, una palpebra cala. Il dio-rospo, per la prima volta, sembra pensare. Effetti: xp 80, eco +2, vita -5
   Fallimento: Un'ondata vi manda a terra. Quando vi rialzate, qualcosa è cambiato. Effetti: vita -8, eco +2
2. Resistete e aspettate un varco → c23_fase_nomi
   Prova: AGI 14
   Riuscita: Schivate, ripiegate, aspettate. Il dio-rospo si stanca, e per la prima volta abbassa lo sguardo. Effetti: xp 60
   Fallimento: Un colpo vi sorprende. Effetti: vita -5, eco +1
3. Smettete di combattere → c23_fase_nomi
   Riuscita: Posate le armi. Tsathoggua vi guarda, e per la prima volta vi vede. Effetti: xp 30, eco +1

AMBIENTE
- Le ferite del dio-rospo si richiudono con un suono di bocca che succhia.

REGIA
- Colpi sordi, come pietre in un pozzo. Un respiro più corto.

LOG
- Scoperto: Le armi non uccidono Tsathoggua, lo stancano.
- Personaggi: Tsathoggua, Ysmera Tolle
- Segni: nessuno
- Aperto: Come si chiude un dio

### SCENA c23_fase_nomi — Seconda fase: i nomi
Immagine: muro_nomi
Testo: Il dio-rospo è stanco. I mille nomi sul pavimento, ora, sono gli unici che non si muovono. Ysmera vi si avvicina con il registro bianco. «Ora. Ognuno un nome, ad alta voce. Il nome di chi ha dato la vita per un altro. Il nome di chi ha perso il volto. Il nome di qualcuno che manca.» Il dio-rospo apre la bocca e dentro non c'è denti, c'è un buio dolce.

DIALOGO
- Tsathoggua (lento): «I nomi sono tutto quello che ho tenuto. Se li prendete, che cosa resta di me?»

SCELTE
1. Pronunciate i nomi dei morti che portate → c23_dopo
   Prova: MEN 15
   Riuscita: I nomi escono uno per uno. Tsathoggua li ascolta, e ognuno lo fa rimpicciolire di un poco, come una candela che si consuma. Effetti: xp 100, eco +2, +segno: c23_nomi_detti, +segno: c23_tsathoggua_chiuso
   Fallimento: I nomi escono a metà. Tsathoggua si ritira, ma non si chiude. Effetti: eco +3, +segno: c23_nomi_detti
2. Tacete i nomi e finite il dio → c23_dopo
   Prova: FOR 16
   Riuscita: L'ultimo colpo è un urlo. Il dio-rospo cade, e la sala, per un attimo, è piena di nomi senza padrone. Effetti: xp 120, eco +3, vita -5, +segno: c23_tsathoggua_ucciso, +segno: c23_nomi_taciuti
   Fallimento: Il dio-rospo vi schiaccia con una zampa. Effetti: vita -10, eco +3, +segno: c23_nomi_taciuti
3. Pronunciate il nome che manca → c23_dopo
   Prova: MEN 16
   Riuscita: Dite il nome che nessuno ricorda. Tsathoggua spalanca gli occhi, e per un secondo sembra piangere. Poi si dissolve nel buio. Effetti: xp 150, eco +2, +segno: c23_nomi_detti, +segno: c23_tsathoggua_chiuso
   Fallimento: Il nome non viene. Dove dovrebbe esserci, c'è una pausa. Effetti: eco +3

AMBIENTE
- Sul pavimento, i mille nomi brillano uno dopo l'altro, e poi si spengono.

REGIA
- Voci sovrapposte, una dopo l'altra, come un coro che ricorda.

LOG
- Scoperto: Tsathoggua si chiude coi nomi, non con le armi.
- Personaggi: Tsathoggua, Ysmera Tolle
- Segni: ?c23_nomi_detti ?c23_nomi_taciuti ?c23_tsathoggua_chiuso ?c23_tsathoggua_ucciso
- Aperto: Chi resta dopo il dio

### SCENA c23_dopo — Il silenzio dopo
Immagine: soglia_vuoto
Testo: La sala è vuota. Il pavimento è sgombro. Dove prima c'era un monte c'è una conca d'ombra tiepida. Ysmera, senza parole, si siede e tocca il suolo con la mano. «Il corpo si è calmato», dice. «Non è sveglio. Non è addormentato. Aspetta qualcosa.» Dal fondo della sala, lentamente, qualcuno batte le mani, una volta, due, tre, con eleganza.

DIALOGO
- Caldrith Venn (caldo): «Bravi. Davvero bravi. Adesso viene la parte che mi interessa.»

SCELTE
1. Voltatevi verso il suono → fine_capitolo
   Riuscita: Un uomo in abito scuro vi sorride dal buio. Sulla mano ha ancora il guanto del mercante. Effetti: xp 40
2. Chiedete a Ysmera cosa fare → fine_capitolo
   Riuscita: «Rispondete», dice. «Prima o poi bisognava.» Effetti: xp 20
3. Impugnate le armi → fine_capitolo
   Riuscita: Le armi sono pesanti. Il suono delle mani continua, indifferente. Effetti: eco +1

AMBIENTE
- Il guanto del mercante ha una macchia nera, come di inchiostro.

REGIA
- Tre battiti di mani. Poi il silenzio, e un passo.

LOG
- Scoperto: Tsathoggua è stato fermato. Venn applaude.
- Personaggi: Caldrith Venn, Ysmera Tolle
- Segni: ?c23_tsathoggua_chiuso ?c23_tsathoggua_ucciso
- Aperto: Cosa vuole Venn adesso

