---
tipo: evento
strato: "[[09 L'Ergastolo]]"
---
# Eventi 09 L'Ergastolo

Dodici eventi nelle celle scavate nel banco. Una sola fonte di luce per scena: quello che illumina una cosa lascia il resto al buio.

### SCENA e01_ceppo — Il ceppo di giunto
Immagine: ceppi di ferro con una sola chiave
Testo: Un prigioniero siede con i piedi nei ceppi, e i ceppi sono aperti. Ha le caviglie nere e gonfie. Vi chiede di chiudere il ceppo sulla sua gamba, perché se non sente il ferro non riesce a dormire. Dice che la chiave è nella cella accanto, e che la cella accanto è occupata da una persona che ha smesso di chiedere.
SCELTE
1. Chiudete il ceppo sulla sua gamba → continua
   Prova: FOR 11
   Riuscita: Lui sospira e vi lascia la chiave del ceppo accanto. Effetti: xp 25, oggetto: chiave di ceppo (Comune)
   Fallimento: Il ceppo vi scatta sul polso e lo stringe. Effetti: vita -5
2. Andate nella cella accanto a cercare la chiave → continua
   Riuscita: Trovate la chiave, e accanto ad essa un nome scritto sul muro. Effetti: xp 20, eco +1
REGIA
- Il rumore del ferro deve arrivare un istante dopo la mano.

### SCENA e02_guardia — La guardia che conta
Immagine: corridoio di celle con sbarre basse
Testo: Una guardia del banco conta le celle ad alta voce, una per una, senza guardare dentro. Quando arriva alla vostra, si ferma e dice un numero che non è il vostro. Dice che il numero è quello del posto che occuperete al prossimo appello. Stringe una chiave in mano, e la chiave ha la forma di un dente.
SCELTE
1. Chiedete alla guardia di correggere il numero → continua
   Prova: MEN 12
   Riuscita: La guardia cancella il numero e scrive un altro, più basso. Effetti: xp 25, eco -1
   Fallimento: La guardia vi chiude in una cella vuota. Effetti: vita -4, eco +1
2. Lasciate che la guardia conti e passate oltre → continua
   Riuscita: La guardia riprende a contare, e la vostra cella resta aperta. Effetti: xp 15
REGIA
- Il conteggio deve fermarsi a ogni sbarra, come un respiro.

### SCENA e03_cella_vuota — La cella vuota
Immagine: cella con giaciglio di paglia nuova
Testo: Una cella è vuota, con il giaciglio ancora caldo. Sul muro c'è un graffito, un disegno di corda con nodi. Il secondino vi dice che quella cella è per chi arriva oggi, e che il posto è già stato pagato. Non dice da chi. Vi offre di sistemarvi lì, senza fare domande.
SCELTE
1. Sdraiatevi sul giaciglio → continua
   Riuscita: Sognate una cella più piccola, e al risveglio il giaciglio è più stretto. Effetti: vita +5, xp 15
   Fallimento: La paglia è piena di spilli, e vi pungete tutto il corpo. Effetti: vita -5
2. Cancellate il graffito dal muro → continua
   Prova: AGI 12
   Riuscita: Sotto il graffito c'è un altro disegno, più vecchio della cella. Effetti: xp 25, eco -1
   Fallimento: Il muro vi graffia la mano e il disegno ritorna. Effetti: vita -3
REGIA
- La paglia deve frusciare con ogni respiro che fate.

### SCENA e04_chiave — La chiave di tutti
Immagine: mazzo di chiavi appese a un chiodo
Testo: Un mazzo di chiavi pende da un chiodo nel corridoio, e ogni chiave ha un nome inciso sul gambo. Un detenuto zoppo vi chiede di sceglierne una per lui, perché la sua cella si apre solo con la chiave del suo nome. Dice che ha dimenticato il nome, e che se lo ricordate voi, vi lascerà la sua parte di pane.
SCELTE
1. Scegliete la chiave col nome più corto → continua
   Prova: MEN 11
   Riuscita: La chiave apre la cella e il detenuto vi lascia il pane. Effetti: vita +4, xp 25
   Fallimento: La chiave si spezza nella serratura. Effetti: vita -3, eco +1
2. Prendete tutto il mazzo e andate via → continua
   Riuscita: Il detenuto grida e vi insegue senza correre. Effetti: xp 20, oggetto: mazzo di chiavi (Raro)
REGIA
- Il rumore delle chiavi deve essere sempre uguale, anche quando ne cadono.

### SCENA e05_catena — La catena che si allunga
Immagine: catena fissata alla parete
Testo: Una catena esce dalla parete e corre lungo il corridoio, più lunga di quanto sembri. Alla sua estremità c'è un uomo legato per il collo. Ogni volta che lo guardate, la catena si allunga di un anello. Un altro prigioniero vi dice di non tirare la catena, perché l'uomo è l'ultimo anello, e chi lo tira diventa il prossimo.
SCELTE
1. Tagliate la catena con la lama → continua
   Prova: FOR 12
   Riuscita: La catena cade e l'uomo vi ringrazia con un filo di voce. Effetti: xp 30, oggetto: anello di catena (Comune)
   Fallimento: La catena vi risale sul braccio e vi trascina. Effetti: vita -6
2. Lasciate la catena e passate oltre → continua
   Riuscita: La catena si ritira, senza rumore. Effetti: xp 10, eco +1
REGIA
- Ogni anello deve battere sul pavimento con un colpo che si sente nel petto.

### SCENA e06_secondino — Il secondino gentile
Immagine: tavolo di guardia con lampada a olio
Testo: Un secondino vi offre una tazza di brodo caldo, e vi chiede il vostro nome per il registro. Ha la voce dolce e le mani pulite. Dice che il brodo è fatto con le ossa dei prigionieri morti, e che li ringrazia ogni giorno. Quando posate la tazza, il secondino vi tiene la mano un po' più stretta del necessario.
SCELTE
1. Bevete il brodo e date il nome → continua
   Riuscita: Il brodo è dolce, e il secondino vi lascia andare con un sorriso. Effetti: vita +5, eco +1, xp 20
   Fallimento: Il brodo vi brucia la gola e il secondino scrive qualcosa sul registro. Effetti: vita -4
2. Rovesciate la tazza sul tavolo → continua
   Prova: AGI 12
   Riuscita: Il secondino si alza e vi fissa, poi vi dà una chiave di ferro. Effetti: xp 25, oggetto: chiave di ferro (Comune)
   Fallimento: Il secondino vi colpisce con il registro. Effetti: vita -5
REGIA
- Il brodo deve fumare appena, nel silenzio della stanza.

### SCENA e07_lettera — La lettera del condannato
Immagine: foglio piegato sotto una pietra
Testo: Sotto una pietra in una cella trovate una lettera di un condannato, scritta con il sangue sulla carta. Non è indirizzata a nessuno. Le ultime righe chiedono che il nome di chi legge venga detto una volta, ad alta voce, prima dell'alba. Dietro la lettera c'è il disegno di una porta chiusa con tre serrature.
SCELTE
1. Leggete la lettera ad alta voce → continua
   Prova: MEN 12
   Riuscita: La voce del condannato risponde da dietro la porta, grata. Effetti: xp 30, eco -1
   Fallimento: La lettera si incendia in mano e vi brucia le dita. Effetti: vita -4
2. Piegate la lettera e portatela via → continua
   Riuscita: La lettera vi pesa in tasca come una pietra fredda. Effetti: xp 15, oggetto: lettera di condannato (Comune)
REGIA
- La carta deve frusciare piano quando la piegate, come pelle secca.

### SCENA e08_sbarra — La sbarra allentata
Immagine: sbarra di ferro arrugginita e storta
Testo: Una sbarra della cella è allentata, con la ruggine che si stacca a scaglie. Dietro la sbarra c'è una finestra piccola che dà sulla galleria più bassa. Un prigioniero vi dice che la finestra porta fuori, ma solo per chi lascia dietro di sé qualcosa. Lui ha lasciato un dente, e il dente è ancora lì.
SCELTE
1. Piegate la sbarra con le mani → continua
   Prova: FOR 13
   Riuscita: La sbarra cede e la finestra si apre, grande quanto una mano. Effetti: xp 30, vita -2
   Fallimento: La sbarra vi taglia il palmo e il sangue cola nella fessura. Effetti: vita -6
2. Lasciate un dente nella fessura → continua
   Riuscita: La sbarra si piega da sola, e la finestra mostra un cielo nero. Effetti: xp 20, eco +1
REGIA
- La ruggine deve cadere in scaglie sottili, come cenere.

### SCENA e09_fame — La fame dell'ergastolo
Immagine: scodelle vuote lungo il corridoio
Testo: Lungo il corridoio ci sono scodelle vuote, una per cella, con il nome del prigioniero scritto sul bordo. Un uomo accovacciato le lecca una dopo l'altra. Non vi guarda. Quando finisce, si gira verso di voi e vi chiede se avete qualcosa da mangiare, o se avete un nome da lasciare nella scodella.
SCELTE
1. Date all'uomo il vostro cibo → continua
   Riuscita: Lui mangia piano e vi restituisce una scodella con il vostro nome. Effetti: xp 20, vita +3, eco +1
   Fallimento: Lui vi morde il polso per prendere il cibo. Effetti: vita -4
2. Lasciate un nome nella scodella → continua
   Prova: MEN 12
   Riuscita: La scodella si riempie di una zuppa bianca, e l'uomo vi bacia la mano. Effetti: vita +4, xp 25, lumite +20
   Fallimento: La scodella resta vuota e l'uomo vi guarda. Effetti: eco +1, xp 5
REGIA
- Il rumore della lingua sulla scodella deve durare troppo.

### SCENA e10_moneta — La moneta del carceriere
Immagine: tavolo di legno con moneta di rame
Testo: Una moneta di rame è incollata al tavolo con la cera. Un carceriere vi chiede di staccarla, perché la moneta è la sua paga per un prigioniero che non ha più. Dice che la moneta ha il volto del Consiglio su un lato e un nome sull'altro. Il nome è il vostro, e la moneta si scalda al contatto della mano.
SCELTE
1. Staccate la moneta con il coltello → continua
   Prova: AGI 11
   Riuscita: La moneta si stacca e il carceriere vi lascia passare. Effetti: oggetto: moneta del carceriere (Comune), xp 25
   Fallimento: Il coltello scivola e vi incide il dito. Effetti: vita -4
2. Lasciate la moneta, chiedete un nome → continua
   Riuscita: Il carceriere vi dice un nome che non conoscete, ma lo sentite vicino. Effetti: xp 15, eco +1
REGIA
- La cera deve restare appiccicosa anche dopo essersi staccata.

### SCENA e11_giudice_falso — Il giudice falso
Immagine: banco di giudizio con toga nera
Testo: Un giudice siede dietro un banco nero, con una toga che gli copre le mani. Non ha un volto preciso, solo una maschera di cuoio. Vi chiede di giustificare la vostra presenza in un'aula dove nessuno ha colpe. Ogni risposta sbagliata gli fa fare una nota sul registro, e le note si accumulano come pioggia.
SCELTE
1. Rispondete con la verità → continua
   Prova: MEN 12
   Riuscita: Il giudice si toglie la maschera e vi mostra una faccia giovane. Effetti: xp 30, eco -1
   Fallimento: La verità vi scivola di bocca e il giudice vi condanna a un giorno di silenzio. Effetti: eco +1, vita -3
2. Mentite con un nome non vostro → continua
   Riuscita: Il giudice sorride e vi dà un permesso per la cella più bassa. Effetti: xp 20, rapporto: Alvise Mezzaluce -1
   Fallimento: Il giudice vi tiene il nome in pegno. Effetti: eco +2
REGIA
- La maschera deve scricchiolare quando il giudice annuisce.

### SCENA e12_pancaccio — Il pancaccio
Immagine: panca di pietra con catene al bordo
Testo: Una panca di pietra è coperta di segni di unghie. Sopra la panca c'è un uomo legato con catene corte, che respira piano. Un altro prigioniero vi dice che l'uomo ha un fiato che si ferma ogni notte, e che chi lo sveglia prende il suo posto nel banco. Le catene hanno un nome inciso su ogni anello.
SCELTE
1. Svegliate l'uomo e prendete il suo posto → continua
   Prova: FOR 12
   Riuscita: L'uomo se ne va senza voltarsi, e voi sentite il freddo della pietra salirvi nelle ossa. Effetti: xp 30, eco +1
   Fallimento: Le catene vi stringono le caviglie e vi spingono sulla panca. Effetti: vita -6
2. Togliete una catena dall'uomo → continua
   Riuscita: La catena si apre, e l'uomo grida per un nome che non è il suo. Effetti: xp 20, oggetto: anello di catena (Comune)
REGIA
- Il respiro dell'uomo deve fermarsi per un battito di troppo.
