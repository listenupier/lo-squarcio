---
tipo: capitolo
id: c14
titolo: Il testimone
strato: "[[07 Noruun]]"
movimento: I
atto: II
versioni: [A]
personaggi: [Il testimone, I Ceneri]
segni_creati: [c14_registro_letto, c14_nome_cenere, c14_testimone_creduto]
segni_letti: [c13_testimone_ascoltato, c13_testimone_liberato, c13_testimone_lasciato]
stato: bozza v2
---
# C14 Il testimone

**Sinossi.** Il testimone ha visto la Maestra morire. Racconta che il Concilio usava la violenza come un registro: chi parlava veniva punito due volte. Una frase sola, raccontata, sulle violenze subite dalla Maestra in prigionia: il gruppo capisce cosa è disposto a fare il Concilio.

## Struttura
- **APERTURA**: c14_racconto
- **CHIAVE 1**: c14_registro (dopo la 2ª stanza)
- **CHIAVE 2**: c14_ceneri (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c14_uscita

Scene di raccordo e di bivio: c14_violenza.

## Collegamenti
- Viene da: [[C13 Le catacombe]]. Legge `c13_testimone_ascoltato`, `c13_testimone_liberato`, `c13_testimone_lasciato`.
- Porta a: `c14_registro_letto` e `c14_nome_cenere` pesano in C16 e C20.

## Versione A (completa)

### SCENA c14_racconto — Il racconto
Immagine: lettera
Testo: Il testimone, liberato o lasciato, vi racconta tutto. Parla senza fermarsi, con la voce di chi ha già detto tutto a sé stesso mille volte. Dice che la Maestra non è stata uccisa dai Ceneri nel senso in cui lo pensate: è stata consumata, a poco a poco, per mesi, come un registro che si cancella.

SCELTE
1. Ascoltate senza interrompere → c14_registro
   Riuscita: Racconta fino alla fine. Il fiato gli manca due volte. Effetti: xp 20, +segno: c14_testimone_creduto
2. Chiedete di rallentare → c14_registro
   Riuscita: Il testimone annuisce, sollevato di avere un ritmo. Effetti: xp 10
3. Chiedete prove → c14_registro
   Prova: MEN 13
   Riuscita: «Ho copiato il registro. Eccolo.» Estrae un foglio dalla manica. Effetti: xp 25, +segno: c14_registro_letto
   Fallimento: Non ne ha. Si scusa. Effetti: eco +1

AMBIENTE
- La voce del testimone ha un ritmo da elenco.

REGIA
- Un fruscio di carta e una pausa dopo ogni nome.

LOG
- Scoperto: Il testimone racconta la prigionia della Maestra.
- Personaggi: il testimone
- Segni: ?c14_testimone_creduto
- Aperto: Per quanto tempo

### SCENA c14_registro — Il registro
Immagine: tre_registri
Testo: Il foglio che il testimone vi mostra è la copia di tre colonne: nome, domanda, esito. Alla riga di Ysolde Marrenth le domande sono centoquaranta. Alla colonna esito c'è sempre la stessa parola, abbreviata: pun. Punita. «Chi parlava veniva punito due volte», dice il testimone. «Una per quello che diceva. Una per averlo detto.»

DIALOGO
- Il testimone (lentamente): «Nel registro c'è tutto. E non c'è niente che le dia un nome.»

SCELTE
1. Leggete i nomi nel registro → c14_violenza
   Prova: MEN 13
   Riuscita: Riconoscete alcuni nomi: Maelis Ornavane ha firmato ogni riga. Effetti: xp 25, +segno: c14_registro_letto
   Fallimento: Troppi nomi. Ne ricordate uno solo, a caso. Effetti: eco +1
2. Chiedete cosa significa «punita» → c14_violenza
   Riuscita: Il testimone abbassa gli occhi. «Lo dico una volta sola. Poi non lo dico più.» Effetti: eco +1
3. Rifiutate di sapere → c14_violenza
   Riuscita: Il testimone annuisce. «Giusto. Non è facile.»

AMBIENTE
- Il registro ha un margine tagliato, dove una colonna era stata cancellata.

REGIA
- Un respiro. Poi il rumore di una carta che si piega.

LOG
- Scoperto: Il Concilio teneva un registro delle punizioni.
- Personaggi: il testimone, Maelis Ornavane
- Segni: ?c14_registro_letto
- Aperto: Chi firmava

### SCENA c14_violenza — Una frase
Immagine: occhio
Testo: «Non vi dico tutto», dice il testimone. «Una cosa sola: l'hanno violata, in quella cella, più di una notte. Non per sapere. Per ricordarle chi comandava.» Non aggiunge altro. Lo dice una volta, senza dettagli, e non ne parla più. Il silenzio che segue è pieno, e nessuno di voi ha bisogno di una seconda frase.

SCELTE
1. Chiedete chi → c14_ceneri
   Prova: MEN 14
   Riuscita: «Un Cenere. Ricordo la maschera: aveva il bordo spezzato.» Effetti: xp 25, +segno: c14_nome_cenere
   Fallimento: «Non ricordo. Ricordo che non parlavano mai.» Effetti: eco +1
2. Tacete → c14_ceneri
   Riuscita: Il silenzio dice quello che si deve. Ilwen ha le mani chiuse a pugno.
3. Dite che il Concilio pagherà → c14_ceneri
   Riuscita: Il testimone vi guarda. «Può darsi. Non sarà abbastanza.» Effetti: xp 10

AMBIENTE
- Il testimone tiene il foglio piegato in quattro, e non lo guarda.

REGIA
- Un silenzio che non è vuoto. Ilwen smette di contare.

LOG
- Scoperto: La Maestra è stata violata in prigionia, raccontato in una frase.
- Personaggi: il testimone, Ilwen Marr
- Segni: ?c14_nome_cenere
- Aperto: Chi era il Cenere dalla maschera rotta

### SCENA c14_ceneri — I Ceneri tornano
Immagine: consiglio
Testo: Quando il racconto finisce, arriva il rumore dei Ceneri. Non entrano: sostano all'ingresso della galleria, fermi, in fila, con la lanterna di lumite abbassata. Un Cenere dalla maschera con il bordo spezzato fa due passi avanti e non dice niente. Guarda il testimone. I Noruuni si ritraggono nelle nicchie.

DIALOGO
- Il Cenere dalla maschera rotta (piano, uniforme): «Il Concilio ringrazia per l'ospitalità. Riprendiamo ciò che è nostro.»

SCELTE
1. Mettetevi tra lui e i Ceneri → c14_uscita
   Prova: FOR 14
   Riuscita: Il Cenere si ferma. Non sorride, ma sembra interessato. «Per ora, sì.» Effetti: xp 30, eco +1
   Fallimento: Un Cenere vi spinge senza violenza. Il testimone resta indietro. Effetti: vita -2
2. Lasciate che lo portino via → c14_uscita
   Riuscita: Il testimone vi guarda un secondo, poi segue i Ceneri senza lamentarsi. Effetti: eco +2
3. Chiedete al Cenere il suo nome → c14_uscita
   Prova: MEN 14
   Riuscita: «Non ne ho uno. Ne avevo uno. Ora ho un numero.» Effetti: xp 25, +segno: c14_nome_cenere
   Fallimento: Il Cenere non risponde. Effetti: eco +1

AMBIENTE
- La maschera spezzata ha un bordo liscio, ripulito molte volte.

REGIA
- Il fruscio dei mantelli grigi. Una lanterna che oscilla piano.

LOG
- Scoperto: I Ceneri riprendono il testimone.
- Personaggi: il Cenere dalla maschera rotta
- Segni: ?c14_nome_cenere
- Aperto: Perché ora

### SCENA c14_uscita — Il conto
Immagine: lanterna
Testo: Fuori dalle catacombe l'aria è fredda. Ilwen ha gli occhi lucidi e conta a voce alta, senza accorgersene. Aldous la guarda e per la prima volta posa una mano sulla sua spalla. Lei non la scansa. Il Concilio ha usato la violenza come un registro. Adesso lo sapete. Quello che farete di questo è tutto vostro.

SCELTE
1. Giurate di fermare il Concilio → fine_capitolo
   Riuscita: Ilwen annuisce. Aldous no: sa quanto è lunga la strada. Effetti: xp 30
2. Dite che prima va finita la discesa → fine_capitolo
   Riuscita: È una risposta onesta. Nessuno la contesta. Effetti: xp 15
3. Non dite niente → fine_capitolo
   Riuscita: Camminate. Ilwen conta fino a duecento e poi smette. Effetti: eco +1

AMBIENTE
- Sulla pietra, fuori, c'è un'impronta di mano coperta di cera.

REGIA
- Passi sul sentiero. Un respiro che si calma.

LOG
- Scoperto: Il gruppo sa cos'è capace di fare il Concilio.
- Personaggi: Ilwen Marr, Aldous Marr
- Segni: nessuno
- Aperto: Come fermarlo

