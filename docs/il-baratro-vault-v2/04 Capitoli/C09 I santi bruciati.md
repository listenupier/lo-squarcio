---
tipo: capitolo
id: c09
titolo: I santi bruciati
strato: "[[05 Ymrath]]"
movimento: I
atto: II
versioni: [A]
personaggi: [Santa Ilvane, San Brond, San Hael]
segni_creati: [c09_nome_ceduto, c09_nome_tenuto, c09_santi_ascoltati, c09_ferita_curata]
segni_letti: [c08_bruciare_mai, c08_bruciare_forse]
stato: bozza v2
---
# C09 I santi bruciati

**Sinossi.** Ymrath è una città annegata: dall'acqua escono solo i campanili e qualche tetto. Il culto Ymrathi venera i santi di Aldrenn, raschia i nomi dei morti dal bronzo delle campane e li brucia, perché crede che così siano purificati. Un sacerdote offre la guarigione di una ferita in cambio di un nome: chi accetta guarisce, ma nella memoria manca un volto.

## Struttura
- **APERTURA**: c09_valle
- **CHIAVE 1**: c09_cappella (dopo la 2ª stanza)
- **CHIAVE 2**: c09_offerta (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c09_sera

Scene di raccordo e di bivio: c09_guarigione.

## Collegamenti
- Viene da: [[C08 Il Lutto di Aldrenn]]. Legge `c08_bruciare_mai` e `c08_bruciare_forse`.
- Porta a: `c09_nome_ceduto` pesa in C12, C21 e C24; `c09_santi_ascoltati` in C13.

## Versione A (completa)

### SCENA c09_valle — La città annegata
Immagine: ossa
Testo: Ymrath è una città annegata. Dall'acqua nera escono i campanili, qualche tetto, e tra l'uno e l'altro passerelle di assi, con una lanterna ogni dieci passi. Ogni campana porta fusi nel bronzo i nomi dei suoi morti. Persone in tonache bianche e grigie li raschiano via, li bruciano nelle ciotole e versano la cenere in acqua, con cura, come si innaffia un orto. Cantano piano il nome di tre santi. Nessuno vi guarda in faccia: guardano la ferita di chi ne ha una.

SCELTE
1. Ascoltate il canto dei santi → c09_cappella
   Prova: MEN 12
   Riuscita: Santa Ilvane, San Brond, San Hael. Sono nomi veri, di morti veri, e il canto li brucia a ogni ripetizione. Effetti: xp 15, +segno: c09_santi_ascoltati
   Fallimento: Il canto ha un ritmo che si aggancia al respiro. Vi accorgete di cantare anche voi. Effetti: eco +1
2. Chiedete dove sono i morti → c09_cappella
   Riuscita: «Nella cenere», dice una donna senza voltarsi. «Dove devono essere.» Effetti: xp 10
3. Attraversate le passerelle senza fermarvi → c09_cappella
   Riuscita: Nessuno vi ferma. Nessuno vi guarda. La cenere vi resta sulle scarpe.

AMBIENTE
- Dove il nome è stato raschiato via, nel bronzo resta una scheggia di lumite grigia.

REGIA
- Il canto in sottofondo, il fruscio della cenere versata. Un respiro collettivo.

LOG
- Scoperto: Gli Ymrathi raschiano i nomi dei morti dalle campane e li bruciano.
- Personaggi: gli Ymrathi
- Segni: ?c09_santi_ascoltati
- Aperto: Cosa credono di purificare

### SCENA c09_cappella — La cappella dei tre santi
Immagine: lanterna
Testo: In cima al primo campanile una cappella bassa ha tre nicchie, ognuna con una candela e una scheggia di lumite sotto vetro. Santa Ilvane ha le mani aperte, San Brond una lanterna, San Hael un libro chiuso. Sul pavimento, in cerchi concentrici, c'è cenere ordinata. Un sacerdote con le mani ricoperte di cenere fino ai gomiti vi saluta, senza stringervi la mano. Più sotto, nella scala allagata, i campanari annegati tirano corde che non ci sono più. I fedeli li chiamano Nuvren.

DIALOGO
- Il sacerdote di cenere (dolce, lento): «Non offriamo niente che non abbiate già perso.»

SCELTE
1. Chiedete cosa fanno ai nomi → c09_offerta
   Riuscita: «Li purifichiamo. Un nome bruciato non pesa più sul vivo.» Effetti: xp 10
2. Chiedete se i santi erano persone vere → c09_offerta
   Prova: MEN 13
   Riuscita: «Lo erano. Erano i primi che il Concilio ha bruciato, quando la città era giovane.» Effetti: xp 20
   Fallimento: Il sacerdote sorride senza rispondere. Effetti: eco +1
3. Rifiutate di parlare con lui → c09_offerta
   Riuscita: Annuisce, paziente come chi ha il tempo dalla sua parte.

AMBIENTE
- Le candele non fanno fumo: la cera si consuma pulita.

REGIA
- Il tintinnio sottile del vetro sulla lumite quando passate.

LOG
- Scoperto: Santa Ilvane, San Brond e San Hael sono nomi di morti venerati.
- Personaggi: il sacerdote di cenere
- Segni: nessuno
- Aperto: Chi erano i santi

### SCENA c09_offerta — L'offerta del sacerdote
Immagine: mano
Testo: Uno di voi è ferito: un taglio profondo, una caviglia gonfia. Il sacerdote si china e posa le mani di cenere sulla ferita. «Posso guarirla. Un nome in cambio: uno solo, di una persona che amate. Lo bruceremo per voi e la ferita si chiuderà. Non fa male. Dopo, non saprete cosa vi manca.» Alle sue spalle gira piano una ruota da campana, con qualcuno legato ai raggi.

DIALOGO
- Il sacerdote di cenere (gentile): «Non è un furto. È un prestito alla città: un giorno qualcuno brucerà il vostro nome.»

SCELTE
1. Accettate l'offerta → c09_guarigione
   Riuscita: Il sacerdote chiude gli occhi. La ferita si richiude come un sipario. Effetti: vita +10, eco +1, +segno: c09_nome_ceduto, +segno: c09_ferita_curata
2. Rifiutate e curate la ferita da soli → c09_guarigione
   Prova: MEN 12
   Riuscita: Una benda, un'imprecazione, un po' di tempo. Il sacerdote non insiste. Effetti: xp 20, +segno: c09_nome_tenuto
   Fallimento: Il lavoro è mal fatto. La ferita si infetta. Effetti: vita -3, +segno: c09_nome_tenuto
3. Offrite il nome di un nemico → c09_guarigione
   Prova: MEN 13
   Riuscita: Il sacerdote esita. «Il dolore ha un prezzo, ma non ogni nome ha lo stesso peso.» Accetta. Effetti: vita +6, xp 15, +segno: c09_ferita_curata
   Fallimento: «Non è un nome che amate.» Ritira le mani. Effetti: eco +1

AMBIENTE
- Nel palmo del sacerdote c'è una scheggia di lumite grigia, scaldata.

REGIA
- Silenzio assoluto. Poi un respiro, e il rumore di una benda che si strappa.

LOG
- Scoperto: Gli Ymrathi curano in cambio di un nome.
- Personaggi: il sacerdote di cenere
- Segni: ?c09_nome_ceduto ?c09_nome_tenuto ?c09_ferita_curata
- Aperto: Chi era il nome

### SCENA c09_guarigione — Il volto che manca
Immagine: volto
Testo: Più tardi, mentre il gruppo si siede, uno di voi nota che manca qualcosa. Non un oggetto. Un volto: la persona di cui avete parlato, sulla scala, e che adesso nessuno ricorda. Non è un'amnesia. Il nome è andato, e con il nome il resto. Sulla campana, sopra di voi, c'è un tratto di bronzo liscio che prima non c'era.

SCELTE
1. Provate a ricostruire il volto → c09_sera
   Prova: MEN 14
   Riuscita: Un profilo, un taglio di capelli. Poco. Ma resta. Effetti: xp 20
   Fallimento: Il volto non si forma. Al suo posto c'è una porta. Effetti: eco +1
2. Chiedete agli altri se se lo ricordano → c09_sera
   Riuscita: Nessuno. Ilwen conta in fretta. Aldous distoglie lo sguardo. Effetti: eco +1
3. Lasciate perdere → c09_sera
   Riuscita: Il vuoto si chiude come una ferita. Strano: fa meno male di prima. Effetti: xp 10

AMBIENTE
- Al parapetto sono legati fiori freschi, senza un nome.

REGIA
- Il canto riprende, più basso. Un coro che sembra tollerare la vostra presenza.

LOG
- Scoperto: Chi cede un nome perde il ricordo di una persona.
- Personaggi: nessuno
- Segni: nessuno
- Aperto: Dove va il ricordo

### SCENA c09_sera — La sera a Ymrath
Immagine: fuoco
Testo: Alla sera i campanili si illuminano di piccoli fuochi, uno per finestra. Chi ha cantato tutto il giorno ora dorme sulle assi. Il sacerdote vi lascia una scodella di zuppa e non chiede niente. Sulla torre maggiore, in mezzo all'acqua, si alza una colonna di fumo più alta delle altre, e il canto che arriva da lì ha un'altra voce.

SCELTE
1. Andate a vedere il fuoco grande → fine_capitolo
   Riuscita: Camminate nel buio, da una passerella all'altra. Il canto cresce. Effetti: xp 15
2. Aspettate l'alba → fine_capitolo
   Riuscita: Il fumo sale tutta la notte. Alle prime luci è ancora lì. Effetti: eco +1
3. Chiedete al sacerdote cos'è → fine_capitolo
   Prova: MEN 12
   Riuscita: «Il rogo. Domani, a mezzogiorno. Venite, se volete capire.» Effetti: xp 15
   Fallimento: Il sacerdote sorride. Nessuna risposta. Effetti: eco +1

AMBIENTE
- Nella zuppa galleggia una scheggia di lumite: il sacerdote la toglie con un cucchiaio.

REGIA
- Il canto del rogo, basso, come una voce che chiama a mezzanotte.

LOG
- Scoperto: Un rogo si prepara per il giorno dopo.
- Personaggi: il sacerdote di cenere
- Segni: nessuno
- Aperto: Chi brucia

