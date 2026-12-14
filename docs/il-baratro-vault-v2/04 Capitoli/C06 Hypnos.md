---
tipo: capitolo
id: c06
titolo: Hypnos
strato: "[[03 Corvenne]]"
movimento: I
atto: I
versioni: [A]
personaggi: [Hypnos]
segni_creati: [c06_sogno_lungo, c06_sogno_breve, c06_nome_perso, c06_nome_tenuto]
segni_letti: [c04_nome_dato]
stato: bozza v2
---
# C06 Hypnos

**Sinossi.** Nei sogni, per la prima volta, arriva Hypnos, Dio della Terra del sonno. Non chiede nulla: mostra i nomi dei morti come una tela sotto l'acqua. Chi dorme troppo si sveglia con un nome in meno.

## Struttura
- **APERTURA**: c06_sonno
- **CHIAVE 1**: c06_tela (dopo la 2ª stanza)
- **CHIAVE 2**: c06_risveglio (dopo la 3ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c06_giorno

Scene di raccordo e di bivio: .

## Collegamenti
- Viene da: [[C05 Il patto]].
- Porta a: `c06_nome_perso` pesa in C07, C12 e C24.

## Versione A (completa)

### SCENA c06_sonno — La stanza con l'acqua alta
Immagine: letto_lumite
Testo: A Corvenne il gruppo prende una stanza con letti di legno chiaro. Appena chiudete gli occhi, ognuno di voi sogna qualcosa di diverso: una stanza con l'acqua alta fino al petto, una voce che conta nomi, una mano che tiene un libro chiuso. Nessuno sa quanto dorma. Nessuno ha paura. Questo è il segno.

SCELTE
1. Lasciate che il sogno continui → c06_tela
   Riuscita: L'acqua sale piano, tiepida, e il libro si apre senza sfogliare. Effetti: eco +1, +segno: c06_sogno_lungo
2. Tentate di svegliarvi → c06_tela
   Prova: MEN 13
   Riuscita: Aprite gli occhi sul soffitto della stanza. Il sogno resta indietro, come un panno bagnato. Effetti: xp 15, +segno: c06_sogno_breve
   Fallimento: Aprite gli occhi, ma sono ancora nell'acqua: è solo più bassa. Effetti: eco +1
3. Contate i nomi nel sogno → c06_tela
   Prova: MEN 14
   Riuscita: La voce conta fino a mille e uno. Il millesimoprimo è il vostro. Effetti: xp 20
   Fallimento: Perdete il conto a tre. La voce ricomincia da capo, paziente. Effetti: eco +1

AMBIENTE
- Un velo d'acqua sottile si forma sulle assi del pavimento, e scompare al risveglio.

REGIA
- Il respiro di tutti a ritmo uguale, troppo. Un'onda lontana che non c'è.

LOG
- Scoperto: Hypnos manda sogni di acqua e di nomi.
- Personaggi: Hypnos
- Segni: ?c06_sogno_lungo ?c06_sogno_breve
- Aperto: Chi è la voce che conta

### SCENA c06_tela — La tela sotto l'acqua
Immagine: muro_nomi
Testo: Sul fondo della stanza allagata, a pochi palmi dai vostri piedi, c'è una tela stesa come per asciugare, immensa, fatta di fili bianchi. Ogni filo è un nome, ogni nome è una vita. Qualcuno, enorme e paziente, non appare ma si sente: una presenza che ride piano e non chiede niente. Hypnos non vi ordina di fare nulla. Vi mostra.

DIALOGO
- Hypnos (una risata appena): «Non chiedo niente. Ma chi ha dormito dà sempre qualcosa.»

SCELTE
1. Toccate la tela → c06_risveglio
   Riuscita: Il filo è tiepido e vibra. Sentite un nome che conoscete, forse il vostro, forse quello di un amico. Effetti: xp 20, eco +1
2. Cercate un nome tra i fili → c06_risveglio
   Prova: MEN 14
   Riuscita: Trovate Ysolde Marrenth, l'ultimo filo cucito. Effetti: xp 25
   Fallimento: I fili si somigliano tutti. Ne scegliete uno a caso: è sbagliato. Effetti: eco +1
3. Voltate le spalle alla tela → c06_risveglio
   Riuscita: La tela resta lì, alle vostre spalle, e vi aspetta senza fretta.

AMBIENTE
- L'acqua è calda e non bagna: vi lascia asciutti.

REGIA
- Silenzio di fondo marino. Un ritmo lento, come di un cuore enorme.

LOG
- Scoperto: Hypnos custodisce una tela di nomi di morti.
- Personaggi: Hypnos
- Segni: nessuno
- Aperto: Cosa vuole in cambio

### SCENA c06_risveglio — Il risveglio
Immagine: occhio
Testo: Vi svegliate a Corvenne, di giorno, con la luce che entra dalle persiane. Qualcuno ha dormito troppo: sbadiglia senza fretta, e quando prova a dire il nome di un fratello, di una madre, di un compagno, la bocca non lo trova. Il nome non è dimenticato: è assente, come un dente tolto, e la lingua gira nella lacuna.

SCELTE
1. Provate a dirlo ancora → c06_giorno
   Prova: MEN 13
   Riuscita: Il nome torna, ma sembra di un altro. Lo tenete stretto. Effetti: xp 15, +segno: c06_nome_tenuto
   Fallimento: La bocca resta vuota. Il nome non c'è più. Effetti: eco +1, +segno: c06_nome_perso
2. Scrivete il nome su un foglio → c06_giorno
   Prova: MEN 12
   Riuscita: Scrivere aiuta. Il nome c'è, nero su carta, e sembra lo stesso. Effetti: xp 10, +segno: c06_nome_tenuto
   Fallimento: La penna non obbedisce. La mano scrive un altro nome. Effetti: eco +1, +segno: c06_nome_perso
3. Lasciate perdere → c06_giorno
   Riuscita: Il vuoto si fa spazio, e a poco a poco vi sembra normale. Effetti: +segno: c06_nome_perso

AMBIENTE
- Sul comodino un bicchiere d'acqua è pieno fino all'orlo e non trabocca.

REGIA
- Passi in corridoio. Una porta che si apre, si chiude.

LOG
- Scoperto: Chi ha dormito troppo perde un nome.
- Personaggi: nessuno
- Segni: ?c06_nome_perso ?c06_nome_tenuto
- Aperto: Dove va il nome perso

### SCENA c06_giorno — Il giorno dopo
Immagine: lanterna
Testo: La giornata a Corvenne passa come niente. Il frutteto è sereno, le gabbie sono vuote, qualcuno canticchia. Nessuno parla del sogno. Ilwen conta più piano. Aldous guarda sempre la stessa pianta. Ysmera, lontano, sposta un dito su un foglio di punti.

SCELTE
1. Parlate del sogno con gli altri → fine_capitolo
   Prova: MEN 12
   Riuscita: Quasi tutti hanno sognato l'acqua, ognuno a modo suo. Il sogno non è privato. Effetti: xp 15
   Fallimento: Nessuno vuole parlarne. Il silenzio è più pesante dell'acqua. Effetti: eco +1
2. Scendete subito a Dolmor → fine_capitolo
   Riuscita: Meno si resta a Corvenne, meno si dorme. Il prezzo è non sapere.
3. Restate un altro giorno a riposare → fine_capitolo
   Riuscita: Il sonno torna, più dolce. Qualcuno, svegliandosi, ha un sorriso che non era suo. Effetti: eco +1

AMBIENTE
- In una gabbia vuota qualcuno ha appeso un nastro bianco.

REGIA
- Il vento tra le fronde innestate. Un tintinnio di catene molto lontano.

LOG
- Scoperto: Hypnos ha toccato il gruppo.
- Personaggi: Ilwen Marr, Aldous Marr
- Segni: nessuno
- Aperto: Perché Hypnos non chiede nulla

