---
tipo: capitolo
id: c20
titolo: L'offerta del mercante
strato: "[[10 Aumeril]]"
movimento: I
atto: III
versioni: [A]
personaggi: [Caldrith Venn, Ilwen Marr]
segni_creati: [c20_offerta_accettata, c20_offerta_rifiutata, c20_offerta_differita, c20_venn_smascherato]
segni_letti: [c16_venn_visto, c16_venn_affrontato, c19_debito_pagato, c19_debito_rifiutato]
stato: bozza v2
---
# C20 L'offerta del mercante

**Sinossi.** Caldrith Venn, in forma di mercante, offre al gruppo di chiudere il varco col proprio nome. Il personaggio sparirà dalla memoria di tutti, ma i nomi che custodiva resteranno scritti. È il finale morale principale: si può accettare o rifiutare.

## Struttura
- **APERTURA**: c20_bottega
- **CHIAVE 1**: c20_offerta (dopo la 2ª stanza)
- **CHIAVE 2**: c20_prezzo (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c20_scelta

Scene di raccordo e di bivio: .

## Collegamenti
- Viene da: [[C19 Il debito di Aumeril]]. Legge `c16_venn_visto`, `c16_venn_affrontato`, `c19_debito_pagato`, `c19_debito_rifiutato`.
- Porta a: `c20_offerta_accettata`, `c20_offerta_rifiutata` e `c20_offerta_differita` pesano in C21, C24 e nei finali.

## Versione A (completa)

### SCENA c20_bottega — La bottega nel nulla
Immagine: tazza_tavolo
Testo: In mezzo ad Aumeril c'è una bottega con la luce accesa, con un'insegna, con un banco e con il profumo di un tè caldo. Dentro, sul banco, c'è una teiera, tre tazze e Caldrith Venn che vi aspetta con il sorriso di sempre. Non ha fretta. Dice che avete camminato molto e che avete diritto a sedervi un momento prima di parlare di affari.

DIALOGO
- Caldrith Venn (caldo): «Mi avete cercato per mesi. Ora che mi avete trovato, sedetevi.»

SCELTE
1. Sedete e bevete → c20_offerta
   Riuscita: Il tè è buono. Troppo. Vi accorgete di avere sete da giorni. Effetti: vita +4, eco +1
2. Restate in piedi → c20_offerta
   Riuscita: Venn alza le spalle, versa lo stesso. «Come volete. L'ospitalità non è un obbligo.» Effetti: xp 15
3. Rovesciate la teiera → c20_offerta
   Prova: FOR 12
   Riuscita: Il tè si sparge sul banco. Venn sorride senza irritazione. «Capisco.» Effetti: xp 20, +segno: c20_venn_smascherato
   Fallimento: La teiera è più pesante di quanto sembra. Effetti: eco +1

AMBIENTE
- Sul banco, tre tazze. Una quarta, rovesciata, ha un nome inciso sul fondo.

REGIA
- Il tintinnio della porcellana, un tè versato con cura.

LOG
- Scoperto: Venn aspetta in una bottega nel nulla.
- Personaggi: Caldrith Venn
- Segni: ?c20_venn_smascherato
- Aperto: Cosa vuole Venn

### SCENA c20_offerta — L'offerta
Immagine: lettera
Testo: Venn posa la tazza. «Il varco si chiude solo con un nome. Uno solo, dato da chi lo porta, con tutto quello che un nome comporta. Chi lo dà sparisce dalla memoria di tutti: amici, nemici, famiglia, perfino il Cancello. I nomi che custodiva restano scritti, ma nessuno ricorderà chi li ha scritti. È una cosa giusta, e io posso aiutarvi a farla.»

DIALOGO
- Caldrith Venn (amabile): «Non è una condanna. È una custodia. Chi si dà, si dà per sempre, e per sempre lo dimenticheranno con affetto.»

SCELTE
1. Chiedete cosa guadagna lui → c20_prezzo
   Prova: MEN 14
   Riuscita: Venn lascia che la domanda scivoli. «Ho un interesse pulito: voglio che il varco resti chiuso.» Non mente. Non dice tutto. Effetti: xp 35, +segno: c20_venn_smascherato
   Fallimento: Venn sorride. «Niente.» E vi fa quasi credere. Effetti: eco +1
2. Chiedete chi dovrebbe pagare → c20_prezzo
   Riuscita: Venn guarda ognuno di voi, uno a uno, e a ognuno sorride in modo diverso. Effetti: eco +1
3. Chiedete tempo per decidere → c20_prezzo
   Riuscita: Venn annuisce. «Ne avete. Non molto, ma ne avete.» Effetti: xp 10, +segno: c20_offerta_differita

AMBIENTE
- Sul banco c'è un registro aperto, con una pagina bianca e una penna già intinta.

REGIA
- Il rumore di un cucchiaino che gira, lento, in una tazza.

LOG
- Scoperto: Venn offre di chiudere il varco con un nome.
- Personaggi: Caldrith Venn
- Segni: ?c20_offerta_differita ?c20_venn_smascherato
- Aperto: Chi si offrirà

### SCENA c20_prezzo — Il prezzo
Immagine: volto
Testo: Ilwen guarda la pagina bianca. Poi guarda suo padre, che non ha capito e continua a girare il cucchiaino. Poi guarda voi. «Ognuno ha qualcosa che teme di perdere», dice. «Io ho paura di essere dimenticata, e non è una paura stupida.» Aldous alza gli occhi dalla tazza e per un attimo è ancora suo padre.

DIALOGO
- Ilwen Marr (sottovoce): «Non voglio che mi dimentichino. Ma se dovessi scegliere tra me e tutti loro, non lo so.»

SCELTE
1. Offritevi voi per il varco → c20_scelta
   Prova: MEN 15
   Riuscita: Prendete la penna. Il registro si riempie con un tratto leggero. Venn vi guarda con rispetto, quasi con dolcezza. Effetti: xp 60, eco +2, +segno: c20_offerta_accettata
   Fallimento: La penna trema. Venn aspetta, senza premere. Effetti: eco +3, +segno: c20_offerta_differita
2. Rifiutate l'offerta → c20_scelta
   Riuscita: «Sono sicuro che ci rivedremo», dice Venn, versando altro tè nella vostra tazza. Effetti: xp 30, +segno: c20_offerta_rifiutata
3. Sfidate Venn davanti a tutti → c20_scelta
   Prova: MEN 14
   Riuscita: Gli dite in faccia che sapete. Venn non perde il sorriso, ma per un attimo la tazza trema. Effetti: xp 45, +segno: c20_venn_smascherato, +segno: c20_offerta_rifiutata
   Fallimento: Venn vi ascolta e sorride, ma il sorriso è più freddo. Effetti: eco +2, +segno: c20_offerta_rifiutata

AMBIENTE
- Il registro, sotto la mano di Ilwen, è molto più grande di quanto sembri.

REGIA
- Una penna che si alza e si posa. Una tazza che si appoggia sul piattino.

LOG
- Scoperto: Ilwen teme di essere dimenticata.
- Personaggi: Ilwen Marr, Aldous Marr
- Segni: ?c20_offerta_accettata ?c20_offerta_rifiutata
- Aperto: Chi dà il nome

### SCENA c20_scelta — Fuori dalla bottega
Immagine: soglia_vuoto
Testo: Uscite. La bottega, dietro di voi, ha già spento la luce. Venn non vi ha fermati. Dalla porta chiusa non viene più alcun profumo di tè. Aumeril è di nuovo vuota, come se la bottega non ci fosse mai stata. Solo la crepa, in fondo alla strada, continua a respirare, e qualcosa, dentro, ha sentito la vostra risposta.

SCELTE
1. Andate verso Dhurgaal → fine_capitolo
   Riuscita: Il cammino è lungo. Ilwen cammina davanti, senza guardarsi indietro. Effetti: xp 20
2. Tornate alla bottega → fine_capitolo
   Riuscita: La porta è un muro. Il muro è freddo. Venn non c'è più. Effetti: eco +1
3. Annotate quello che è successo → fine_capitolo
   Riuscita: Scrivete tutto, per non dimenticare. La memoria è un debito che si paga scrivendo. Effetti: xp 25

AMBIENTE
- Nella polvere della strada c'è l'impronta di una tazza.

REGIA
- Un tintinnio lontano, di porcellana, poi nulla.

LOG
- Scoperto: Venn ha fatto l'offerta. Il gruppo ha risposto.
- Personaggi: nessuno
- Segni: nessuno
- Aperto: Quanto costa il silenzio

