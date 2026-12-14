---
tipo: capitolo
id: c04
titolo: I Ceneri
strato: "[[02 Vessarak]]"
movimento: I
atto: I
versioni: [A]
personaggi: [I Ceneri, Ysmera Tolle]
segni_creati: [c04_piazza_taciuta, c04_piazza_parlato, c04_nome_dato, c04_nome_negato]
segni_letti: [c02_diario_preso]
stato: bozza v2
---
# C04 I Ceneri

**Sinossi.** I Ceneri cercano chi ha visto la Maestra. In piazza, un prigioniero viene punito davanti alla folla: l'atto è breve nel racconto, il silenzio no. Ysmera Tolle, cartografa cieca, offre la strada per Corvenne in cambio di un nome da bruciare.

## Struttura
- **APERTURA**: c04_piazza
- **CHIAVE 1**: c04_portico (dopo la 2ª stanza)
- **CHIAVE 2**: c04_nome (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c04_partenza

Scene di raccordo e di bivio: c04_mappa.

## Collegamenti
- Viene da: [[C03 La Compagnia Grigia]].
- Porta a: `c04_piazza_taciuta` e `c04_piazza_parlato` pesano in C08 e C21; `c04_nome_dato` pesa in C06.

## Versione A (completa)

### SCENA c04_piazza — La piazza
Immagine: consiglio
Testo: Una mattina la piazza di Vessarak è piena, in silenzio. Al centro c'è un palo di legno scuro con lacci appesi, e a terra una macchia fresca. I Ceneri, tutti in fila, leggono un'accusa senza voce: chi ha frequentato la Maestra. Un prigioniero viene legato e per un'ora, con calma, la pelle gli viene tolta a strisce. Non lo vedete: sentite la piazza, e il rumore di un coltello che lavora.

SCELTE
1. Intervenite per fermare la punizione → c04_portico
   Prova: FOR 14
   Riuscita: Un Cenere vi guarda con calma. «Sì. Se volete prendere il suo posto.» Nessuno interviene dopo di voi. Effetti: xp 20, eco +2, +segno: c04_piazza_parlato
   Fallimento: Siete bloccati prima di muovervi: due Ceneri vi posano le mani sulle spalle. Effetti: vita -3, +segno: c04_piazza_parlato
2. Restate in silenzio come gli altri → c04_portico
   Riuscita: La piazza vi avvolge come un consenso. Qualcuno singhiozza, poi smette. Effetti: eco +1, +segno: c04_piazza_taciuta
3. Cercate dove sono i Ceneri sul palco → c04_portico
   Prova: AGI 13
   Riuscita: Contate sette maschere di ceramica. Una ha il bordo spezzato: lo ricorderete. Effetti: xp 15
   Fallimento: Un Cenere si volta di scatto: avete incrociato il suo sguardo vuoto. Effetti: eco +1

AMBIENTE
- Nessun grido: la piazza ha imparato a non rispondere.

REGIA
- Il rumore del coltello è l'unica cosa che si sente. Quando finisce, nessuno applaude, nessuno parla.

LOG
- Scoperto: I Ceneri puniscono in pubblico chi ha frequentato la Maestra.
- Personaggi: I Ceneri
- Segni: ?c04_piazza_taciuta ?c04_piazza_parlato
- Aperto: Chi era il prigioniero

### SCENA c04_portico — Il portico
Immagine: mappa
Testo: A fine mattina vi avvicina una donna anziana con gli occhi lattiginosi, seduta all'ombra di un portico, con una cartella di cuoio sulle ginocchia. Chiede se siete quelli che sono scesi a Haldrim. Dice di chiamarsi Ysmera Tolle e di conoscere la strada per Corvenne. «Gli occhi non servono per questo», aggiunge. «Servono i nomi.»

DIALOGO
- Ysmera Tolle (calma, un po' ironica): «La città dà mappe a chi non guarda. Io le do a chi non può.»

SCELTE
1. Chiedetele cosa vuole in cambio → c04_mappa
   Riuscita: «Un nome da bruciare. Non adesso. Quando sarete a Corvenne.» Lo dice come si ordina una tazza.
2. Chiedetele di dimostrare la sua strada → c04_mappa
   Prova: MEN 12
   Riuscita: Descrive la cantina di Haldrim, passo per passo, e le scale, e persino l'uomo senza ombra. Effetti: xp 15
   Fallimento: Tace. «Le mappe non si leggono in fretta.» Effetti: eco +1
3. Allontanatevi senza ascoltarla → c04_mappa
   Riuscita: Dice dietro di voi, a voce normale: «A Corvenne nessuno vi dirà la stessa cosa due volte.»

AMBIENTE
- Nella cartella ci sono fogli senza linee: solo punti, sparsi.

REGIA
- La voce della cartografa arriva da un punto leggermente diverso da quello in cui è seduta.

LOG
- Scoperto: Ysmera Tolle offre la via per Corvenne.
- Personaggi: Ysmera Tolle
- Segni: nessuno
- Aperto: Cosa farà con il nome

### SCENA c04_mappa — La mappa senza linee
Immagine: mappa
Testo: Ysmera stende sul gradino un foglio coperto di punti. «Questo è Corvenne. Questo è Dolmor. Ogni punto è un nome, e ogni nome è una casa.» Muove un dito su una piccola catena di punti. «Qui qualcuno vi aspetta. Là qualcuno vi cerca. E qui, in mezzo, qualcuno ha già scritto il vostro nome in lumite.»

SCELTE
1. Seguite i punti con il dito → c04_nome
   Prova: MEN 13
   Riuscita: I punti sono luci minuscole: ognuna ha un nome, e vi riconoscete in tre di loro. Effetti: xp 20
   Fallimento: Il foglio si rovescia da solo: avete letto un nome che non era vostro. Effetti: eco +1
2. Chiedete chi ha scritto il vostro nome → c04_nome
   Riuscita: «Il Concilio. E un mercante.» Smette. «Non dico altro.» Effetti: xp 10
3. Copiate la mappa → c04_nome
   Prova: AGI 12
   Riuscita: Le dita ricordano più degli occhi. Avrete una copia sbiadita ma giusta. Effetti: xp 15
   Fallimento: La mano scivola e il foglio si macchia di cenere. Effetti: vita -1

AMBIENTE
- Il foglio ha un odore di vecchio inchiostro e di candela spenta.

REGIA
- Il fruscio della cartella, un respiro corto di Ysmera quando tocca un punto.

LOG
- Scoperto: La mappa di Ysmera è fatta di nomi.
- Personaggi: Ysmera Tolle
- Segni: nessuno
- Aperto: Chi ha scritto i vostri nomi

### SCENA c04_nome — Il nome da bruciare
Immagine: lumite
Testo: Ysmera ripiega il foglio. «Per il passaggio, un nome. Non il mio, non il vostro: un nome che avete già.» Vi lascia pensare. Il prezzo è un piccolo ricordo di qualcuno, che nessuno più userà. Lei non sa quale scegliate: lo saprà quando sarà bruciato.

DIALOGO
- Ysmera Tolle (tranquilla): «Un nome è l'unica cosa che si perde meno quando si dà via.»

SCELTE
1. Date un nome che vi pesa → c04_partenza
   Riuscita: Lei lo prende senza guardarvi, lo piega nel palmo, e vi tocca la mano. Il vuoto che resta è pulito. Effetti: xp 15, eco +1, +segno: c04_nome_dato
2. Rifiutate il baratto → c04_partenza
   Riuscita: «Come volete.» Ripiega la mappa. «Corvenne è senza di me, allora.» Effetti: +segno: c04_nome_negato
3. Date il nome di un nemico → c04_partenza
   Prova: MEN 12
   Riuscita: Un nome che avevate dimenticato di odiare. Brucia più facilmente. Effetti: xp 20, +segno: c04_nome_dato
   Fallimento: Il nome non vi esce. Resta in gola come una scheggia. Effetti: eco +1

AMBIENTE
- Nella mano della cartografa il palmo è liscio come cera.

REGIA
- Un respiro, un fruscio di cuoio, poi il silenzio di chi ha già dimenticato.

LOG
- Scoperto: Il prezzo della mappa è un nome.
- Personaggi: Ysmera Tolle
- Segni: ?c04_nome_dato ?c04_nome_negato
- Aperto: Cosa succede ai nomi bruciati

### SCENA c04_partenza — Verso Corvenne
Immagine: porta
Testo: Dal portico partono due scale: una verso il porto, dove Aldric Vael vi ha già fatto un cenno, l'altra verso una porta bassa, senza insegna, che Ysmera indica con il mento. Nella piazza, qualcuno ha già lavato la macchia. Il palo è ancora lì.

SCELTE
1. Prendete la porta di Ysmera → fine_capitolo
   Riuscita: Scendete. Dietro di voi la cartografa ricomincia a mormorare numeri.
2. Chiedete aiuto a Aldric → fine_capitolo
   Riuscita: Aldric annuisce: la scorta sarà pronta all'alba. Il debito aumenta. Effetti: +segno: c03_aldric_debito
3. Guardate ancora il palo → fine_capitolo
   Prova: MEN 12
   Riuscita: Sul legno, incisi con un'unghia, ci sono tre nomi. Non sono del prigioniero. Effetti: xp 15
   Fallimento: Il palo ha già un'ombra più lunga della vostra. Effetti: eco +1

AMBIENTE
- Il palo è asciutto: qualcuno lo ha ripulito troppo in fretta.

REGIA
- Il vociare di una piazza che si ricompone, come dopo una funzione.

LOG
- Scoperto: Si parte per Corvenne.
- Personaggi: Ysmera Tolle
- Segni: ?c03_aldric_debito
- Aperto: Chi ha inciso i nomi sul palo

