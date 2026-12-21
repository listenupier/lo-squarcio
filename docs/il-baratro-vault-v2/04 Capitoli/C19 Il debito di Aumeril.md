---
tipo: capitolo
id: c19
titolo: Il debito di Aumeril
strato: "[[10 Aumeril]]"
movimento: I
atto: III
versioni: [A]
personaggi: [Aldric Vael, La Compagnia Grigia, Ilwen Marr]
segni_creati: [c19_cancello_aperto, c19_cancello_chiuso, c19_debito_pagato, c19_debito_rifiutato]
segni_letti: [c05_patto_accettato, c18_corpo_visto]
stato: bozza v2
---
# C19 Il debito di Aumeril

**Sinossi.** Aumeril è una città di pietra nera, abbandonata. Il Cancello si incrina ogni volta che si brucia lumite. Aldric Vael e la Compagnia Grigia arrivano a riscuotere il debito: vogliono che il gruppo apra il Cancello per loro. Si può rifiutare, ma il debito pesa.

## Struttura
- **APERTURA**: c19_citta
- **CHIAVE 1**: c19_incrinatura (dopo la 2ª stanza)
- **CHIAVE 2**: c19_vael (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c19_dopo

Scene di raccordo e di bivio: .

## Collegamenti
- Viene da: [[C18 Il corpo che dorme]]. Legge `c05_patto_accettato` e `c18_corpo_visto`.
- Porta a: `c19_cancello_aperto` / `c19_cancello_chiuso` pesano in C21 e C24.

## Versione A (completa)

### SCENA c19_citta — La città nera
Immagine: scala_calda
Testo: Aumeril è una città di pietra nera e silenziosa. Ogni casa ha la porta aperta e la lampada spenta. Nelle strade, sulle soglie, ci sono ciotole vuote che qualcuno ha lasciato per i morti. Nessun morto è venuto a prenderle. Sul selciato, al centro della piazza, una crepa lunga quanto un edificio corre verso l'orizzonte: il Cancello d'Ossa, visto da sopra.

SCELTE
1. Esplorate le case → c19_incrinatura
   Prova: AGI 12
   Riuscita: Sulle tavole ci sono piatti pronti da secoli, ormai polvere. Sotto un letto, una scheggia di lumite intatta. Effetti: xp 20, lumite 4
   Fallimento: Una porta si chiude alle vostre spalle. Nessuno l'ha toccata. Effetti: eco +1
2. Leggete i nomi sulle soglie → c19_incrinatura
   Prova: MEN 12
   Riuscita: Ogni soglia ha un nome intagliato. Tutti i nomi sono stati cancellati con cura. Effetti: xp 20
   Fallimento: I nomi cancellati lasciano un solco in cui il pensiero scivola. Effetti: eco +1
3. Andate dritti alla crepa → c19_incrinatura
   Riuscita: Cinquecento passi, e la crepa si allarga a ogni passo.

AMBIENTE
- Una ciotola vuota si riempie di cenere nel tempo di un respiro.

REGIA
- Il silenzio qui ha un suono, come il rumore del mare dentro una conchiglia.

LOG
- Scoperto: Aumeril è una città vuota sopra il Cancello.
- Personaggi: nessuno
- Segni: nessuno
- Aperto: Chi viveva qui

### SCENA c19_incrinatura — L'incrinatura
Immagine: mano
Testo: La crepa non è un buco: è una ferita. Dalle sue labbra sale un fumo caldo, e a ogni lampo di lumite bruciata nella città, il bordo si allarga di un dito. Ilwen ha contato: da quando siete ad Aumeril, si è allargata di tre dita. Aldous si inginocchia e prova a unire i bordi con le mani nude. Funziona, per un attimo.

SCELTE
1. Aiutate Aldous a tenere unito il bordo → c19_vael
   Prova: FOR 13
   Riuscita: Insieme spingete i bordi. La crepa si ritira di una spanna. Effetti: xp 25, +segno: c19_cancello_chiuso
   Fallimento: Il bordo si apre sotto i palmi. Qualcosa, dentro, si muove. Effetti: vita -2, eco +1
2. Chiedete a Ilwen quanto manca → c19_vael
   Riuscita: «A noi», dice Ilwen. «A noi manca poco. A lui, tanto.» Effetti: xp 10
3. Allontanatevi dalla crepa → c19_vael
   Riuscita: La crepa non vi segue. Ma vi osserva. Effetti: eco +1

AMBIENTE
- Dalla crepa esce una voce molto bassa che ripete un nome, senza fermarsi.

REGIA
- Un sibilo, come aria che esce da un polmone.

LOG
- Scoperto: Bruciare lumite allarga la crepa del Cancello.
- Personaggi: Ilwen Marr, Aldous Marr
- Segni: ?c19_cancello_chiuso
- Aperto: Quanto resiste il Cancello

### SCENA c19_vael — Il capitano
Immagine: lama
Testo: Aldric Vael arriva a cavallo, con la Compagnia Grigia ordinata in due file. Ha il viso di chi ha dormito poco e deciso molto. Scende. Non punta nulla. «Il debito», dice. «Quello che mi dovete dal patto. Apriteci il Cancello. Voglio solo scendere e vedere. Non tocco il corpo. Lo giuro.» Dietro di lui, i soldati non sembrano d'accordo con la parola 'giuro'.

DIALOGO
- Aldric Vael (stanco): «Non sono un uomo cattivo. Sono un uomo con un conto, e vi chiedo di saldarlo.»

SCELTE
1. Pagate il debito: aprite il Cancello → c19_dopo
   Riuscita: Il Cancello si apre di una spanna. Vael annuisce, quasi triste. «Grazie. Mi dispiace.» Effetti: eco +2, +segno: c19_cancello_aperto, +segno: c19_debito_pagato
2. Rifiutate e tenete il Cancello chiuso → c19_dopo
   Prova: FOR 14
   Riuscita: Gli state davanti e non vi muovete. Vael sospira. «Allora lo faremo con le cattive.» Effetti: xp 30, +segno: c19_cancello_chiuso, +segno: c19_debito_rifiutato
   Fallimento: La Compagnia vi spinge da parte, senza violenza ma senza gentilezza. Effetti: vita -3, +segno: c19_cancello_aperto, +segno: c19_debito_rifiutato
3. Chiedete cosa cerca davvero → c19_dopo
   Prova: MEN 14
   Riuscita: Vael esita. «Cerco un nome. Quello di mia moglie. Sta scritto lì dentro, tra gli altri, e nessuno me lo vuole dare.» Effetti: xp 35, +segno: c19_debito_rifiutato
   Fallimento: Vael scuote la testa e non risponde. Effetti: eco +1

AMBIENTE
- Sul fodero della sua spada c'è inciso un nome. Non è il suo.

REGIA
- Il rumore dei cavalli che battono gli zoccoli, e la crepa che sibila.

LOG
- Scoperto: Aldric Vael vuole il debito: aprire il Cancello.
- Personaggi: Aldric Vael, la Compagnia Grigia
- Segni: ?c19_cancello_aperto ?c19_cancello_chiuso ?c19_debito_pagato ?c19_debito_rifiutato
- Aperto: Cosa vuole Aldric Vael

### SCENA c19_dopo — Dopo Vael
Immagine: fuoco
Testo: Il capitano è sceso, o se n'è andato. La Compagnia ha chiuso i ranghi. Per un po' nessuno parla. Ilwen siede sul bordo della crepa, dove l'aria è ancora calda, e le sue mani, che non stanno mai ferme, restano per una volta aperte sulle ginocchia. Tra poco dovrete decidere se seguire Vael o aspettarlo.

DIALOGO
- Ilwen Marr (piano): «Se fossi stato in lui, forse avrei fatto lo stesso.»

SCELTE
1. Seguite Vael sotto il Cancello → fine_capitolo
   Prova: AGI 13
   Riuscita: Scendete dietro la Compagnia, in silenzio. Vedete ciò che Vael vede. Effetti: xp 30, eco +1
   Fallimento: Un soldato vi nota. Vi lascia passare, con una smorfia. Effetti: eco +1
2. Aspettate che torni → fine_capitolo
   Riuscita: Un'ora, due. Il silenzio di Aumeril ha un peso. Effetti: vita +3
3. Andate avanti da soli → fine_capitolo
   Riuscita: Lasciate Aumeril alle spalle. Avete già quello che serviva. Effetti: xp 15

AMBIENTE
- Dalla crepa sale una scheggia di lumite che si spegne a mezz'aria.

REGIA
- Lo scalpiccio di una compagnia che si allontana in ordine.

LOG
- Scoperto: Il debito con Vael è risolto, a modo vostro.
- Personaggi: Aldric Vael, Ilwen Marr
- Segni: nessuno
- Aperto: Dove vuole arrivare Vael

