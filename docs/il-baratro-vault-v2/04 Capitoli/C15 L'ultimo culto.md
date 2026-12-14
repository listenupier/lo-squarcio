---
tipo: capitolo
id: c15
titolo: L'ultimo culto
strato: "[[08 Thessalor]]"
movimento: I
atto: II
versioni: [A]
personaggi: [I Thessali]
segni_creati: [c15_finto_adepto, c15_adepto_vero, c15_sigillo_noto, c15_rito_subito]
segni_letti: [c14_registro_letto, c14_nome_cenere]
stato: bozza v2
---
# C15 L'ultimo culto

**Sinossi.** Il culto Thessali è l'ultimo culto umano prima del cosmo. I sacerdoti sono convinti di proteggere il mondo dal sigillo e invitano il gruppo a unirsi. Il gruppo finge: ottiene informazioni sul sigillo, ma un membro perde Sanità durante il rito di iniziazione.

## Struttura
- **APERTURA**: c15_caverna
- **CHIAVE 1**: c15_sacerdoti (dopo la 2ª stanza)
- **CHIAVE 2**: c15_rito (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c15_uscita

Scene di raccordo e di bivio: c15_sigillo.

## Collegamenti
- Viene da: [[C14 Il testimone]]. Legge `c14_registro_letto` e `c14_nome_cenere`.
- Porta a: `c15_sigillo_noto` e `c15_rito_subito` pesano in C16, C19 e C24.

## Versione A (completa)

### SCENA c15_caverna — La caverna allagata
Immagine: pozzo
Testo: Thessalor è una caverna allagata, con mani di roccia che emergono dall'acqua nera come se la pietra avesse imparato a chiedere. Nelle nicchie sono appese reti di osso. Persone in tonache scure aspettano in cerchio su una piattaforma, immobili. Non cantano. Aspettano, come si aspetta una marea.

SCELTE
1. Avvicinatevi in silenzio → c15_sacerdoti
   Riuscita: Gli adepti si aprono a ventaglio. Non vi toccano.
2. Chiedete cosa aspettano → c15_sacerdoti
   Prova: MEN 12
   Riuscita: «Voi», dice uno. «Da un'eternità.» Effetti: xp 15
   Fallimento: Nessuno risponde. Il silenzio si fa denso. Effetti: eco +1
3. Controllate le reti d'osso → c15_sacerdoti
   Prova: AGI 12
   Riuscita: Le ossa sono ordinate per forma, non per specie: piccole, lunghe, curve. Effetti: xp 15
   Fallimento: Una rete si muove da sola e vi sfiora una mano. Effetti: vita -1

AMBIENTE
- Ogni mano di roccia ha un anello d'oro al dito, annerito.

REGIA
- Il gocciolio regolare, e nessun altro suono.

LOG
- Scoperto: I Thessali aspettano il gruppo da tempo.
- Personaggi: i Thessali
- Segni: nessuno
- Aperto: Chi ha detto loro che saremmo venuti

### SCENA c15_sacerdoti — I sacerdoti
Immagine: volto
Testo: Un anziano sacerdote Thessali vi riceve su un piccolo isolotto. Ha il viso rugoso e la voce di chi è abituato a parlare a pochi. «Proteggiamo il mondo dal sigillo», dice. «Il sigillo è un corpo che dorme, e noi teniamo i nomi lontani dal fuoco. Il Concilio brucia, noi custodiamo. Unitevi a noi, e vi diremo come si tiene un mondo fermo.»

DIALOGO
- Il sacerdote Thessali (tranquillo): «Non vi chiediamo di credere. Vi chiediamo di essere presenti.»

SCELTE
1. Fingete di accettare → c15_rito
   Prova: MEN 13
   Riuscita: Il sacerdote sorride, soddisfatto. «Non ho dubbi che vedrete.» Effetti: xp 20, +segno: c15_finto_adepto
   Fallimento: Vi osserva più a lungo del dovuto. «Vedremo.» Effetti: eco +1, +segno: c15_finto_adepto
2. Accettate davvero → c15_rito
   Riuscita: Il sacerdote chiude gli occhi in segno di gratitudine. «Siete dei nostri.» Effetti: xp 15, +segno: c15_adepto_vero
3. Rifiutate → c15_rito
   Riuscita: Il sacerdote annuisce, senza risentimento. «Capiamo. Ma restate per il rito: è un'usanza.»

AMBIENTE
- Sul suo petto c'è una scheggia di lumite bianca, non grigia.

REGIA
- Un'onda lenta batte sull'isolotto, una volta ogni dieci respiri.

LOG
- Scoperto: I Thessali custodiscono i nomi per tenere il corpo addormentato.
- Personaggi: il sacerdote Thessali
- Segni: ?c15_finto_adepto ?c15_adepto_vero
- Aperto: Cosa sanno del sigillo

### SCENA c15_rito — Il rito d'iniziazione
Immagine: occhio
Testo: Il rito si svolge a piedi nudi nell'acqua. Vi fanno recitare nomi a turno, uno per respiro, senza ripeterne nessuno. Chi sbaglia riparte. Dopo cento nomi uno di voi inizia a perdere la voce. Dopo duecento, il suo sguardo si svuota. «Il corpo ascolta», dice il sacerdote. «Chi ascolta il corpo smette di avere paura.»

SCELTE
1. Recitate fino in fondo → c15_sigillo
   Prova: MEN 14
   Riuscita: Il rito finisce e voi respirate. Il sacerdote vi consegna un anello d'osso. Effetti: xp 30, eco +1, +segno: c15_rito_subito
   Fallimento: A metà vi fermate. Qualcuno lo ricorderà. Effetti: eco +2, +segno: c15_rito_subito
2. Fate recitare un compagno al vostro posto → c15_sigillo
   Riuscita: Il compagno recita senza fermarsi. Quando finisce, ha lo sguardo lontano. Effetti: eco +2, +segno: c15_rito_subito
3. Interrompete il rito → c15_sigillo
   Riuscita: Il sacerdote alza una mano. L'acqua si ferma. «Come volete.» Effetti: xp 15

AMBIENTE
- L'acqua intorno ai piedi è tiepida, come sangue.

REGIA
- Il conto dei nomi, uno per respiro. Il rumore dell'acqua che segue il ritmo.

LOG
- Scoperto: Il rito consuma Sanità a chi recita.
- Personaggi: il sacerdote Thessali
- Segni: ?c15_rito_subito
- Aperto: Perché i nomi vanno ripetuti

### SCENA c15_sigillo — Il sigillo
Immagine: soglia_vuoto
Testo: Dopo il rito il sacerdote vi porta in un cunicolo. «Qui sotto, nel buio, c'è il sigillo. Non lo vedrete mai. Si chiama Vhaal-Morn. È fatto di qualcosa che ha preso il posto del mondo prima del mondo. I nomi lo tengono fermo. Ogni nome è un peso.» Indica l'acqua nera. «Il Concilio lo sveglia. Noi lo teniamo addormentato.»

DIALOGO
- Il sacerdote Thessali (senza enfasi): «Un nome tiene. Mille nomi tengono. Un milione di nomi sono ciò che il Concilio ha già bruciato.»

SCELTE
1. Chiedete cosa succede se si sveglia → c15_uscita
   Prova: MEN 13
   Riuscita: «Si apre il Cancello d'Ossa. E dopo il Cancello, qualcuno che non ha nome e non ha fine.» Effetti: xp 30, +segno: c15_sigillo_noto
   Fallimento: «Non lo so. Nessuno ne è tornato.» Effetti: eco +1, +segno: c15_sigillo_noto
2. Chiedete come si ferma il Concilio → c15_uscita
   Riuscita: «Smettendo di bruciare. E il Concilio non smetterà mai.» Effetti: xp 20, +segno: c15_sigillo_noto
3. Non fate domande → c15_uscita
   Riuscita: Il sacerdote vi ascolta tacere. «Capisco.» Effetti: xp 10

AMBIENTE
- Dal fondo del cunicolo sale un fiato tiepido e regolare.

REGIA
- Il respiro del corpo, a un chilometro di distanza, uguale a quello di prima.

LOG
- Scoperto: Il sigillo si chiama Vhaal-Morn e dorme sotto i nomi.
- Personaggi: il sacerdote Thessali
- Segni: +c15_sigillo_noto
- Aperto: Chi apre il Cancello d'Ossa

### SCENA c15_uscita — L'invito
Immagine: porta
Testo: Il sacerdote vi riaccompagna alla piattaforma. «Il Concilio vi sta cercando», dice, senza fretta. «Vi hanno visti a Noruun. Se vi unite a noi potremo proteggervi, ma non a lungo.» Sul bordo dell'isolotto, un anello d'osso brilla ancora al dito di chi ha finto o creduto. «Pensateci. La marea torna a mezzanotte.»

SCELTE
1. Date una risposta → fine_capitolo
   Riuscita: Il sacerdote annuisce. Qualunque cosa diciate, ha già capito. Effetti: xp 20
2. Chiedete più tempo → fine_capitolo
   Riuscita: «Fino a mezzanotte», dice. «Poi l'acqua decide.»
3. Andate via senza rispondere → fine_capitolo
   Riuscita: Nessuno vi segue. L'eco dei passi sull'acqua è l'unica risposta. Effetti: eco +1

AMBIENTE
- L'acqua si ritira di un palmo, come in attesa.

REGIA
- Un'onda, poi il silenzio. Il canto dei Thessali, assente, si sente comunque.

LOG
- Scoperto: I Thessali offrono rifugio e aspettano una risposta.
- Personaggi: il sacerdote Thessali
- Segni: nessuno
- Aperto: Cosa succede a mezzanotte

