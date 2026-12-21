---
tipo: capitolo
id: c05
titolo: Il patto
strato: "[[03 Corvenne]]"
movimento: I
atto: I
versioni: [A]
personaggi: [Maelis Ornavane]
segni_creati: [c05_patto_accettato, c05_patto_rifiutato, c05_prigioniero_ceduto, c05_prigioniero_salvato]
segni_letti: [c04_piazza_taciuta, c04_nome_dato]
stato: bozza v2
---
# C05 Il patto

**Sinossi.** Maelis Ornavane, consigliera del Concilio Ornath, offre la verità sul Lutto in cambio di un prigioniero dei Ceneri da consegnare entro l'alba. Il patto ha un prezzo in sangue: una persona che il gruppo dovrà vendere.

## Struttura
- **APERTURA**: c05_biblioteca
- **CHIAVE 1**: c05_tazza (dopo la 2ª stanza)
- **CHIAVE 2**: c05_alba (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c05_dopo

Scene di raccordo e di bivio: c05_prigione.

## Collegamenti
- Viene da: [[C04 I Ceneri]]. Legge `c04_piazza_taciuta` e `c04_nome_dato`.
- Porta a: `c05_patto_accettato`, `c05_prigioniero_ceduto`, `c05_prigioniero_salvato` pesano in C08, C16 e C20.

## Versione A (completa)

### SCENA c05_biblioteca — La biblioteca
Immagine: tazza_tavolo
Testo: Corvenne è un frutteto murato in fondo alla terra, con alberi innestati e gabbie di ferro vuote sui rami. In mezzo c'è un padiglione di legno chiaro: una biblioteca piena di polvere. Una donna di sessantun anni versa tè in tazze sottili e aspetta che vi sediate. Ha i capelli bianchi raccolti, un abito nero e un anello da vedova. Maelis Ornavane vi parla come a figli attesi.

DIALOGO
- Maelis Ornavane (affabile, esatta): «Ho una verità e un conto. Il conto lo pagate voi.»

SCELTE
1. Bevete il tè → c05_tazza
   Riuscita: È dolce, e caldo oltre il dovuto. Maelis annuisce, soddisfatta come per un conto. Effetti: xp 10
2. Rifiutate il tè → c05_tazza
   Riuscita: Ritira la tazza senza fretta. «Come volete, cari. Il tè si fredda, la verità no.» Effetti: +segno: c05_patto_rifiutato
3. Chiedete perché vi aspettava → c05_tazza
   Prova: MEN 13
   Riuscita: «Perché a Haldrim ho lasciato una porta aperta. E voi siete passati.» Effetti: xp 15
   Fallimento: «Alla mia età si aspettano tutti.» Il tè ha un sapore di ferro. Effetti: eco +1

AMBIENTE
- Sugli scaffali ci sono libri tutti uguali, senza titolo.

REGIA
- Il tintinnio sottile delle tazze. Fuori, un albero cigola come una corda.

LOG
- Scoperto: Maelis Ornavane riceve il gruppo in una biblioteca di Corvenne.
- Personaggi: Maelis Ornavane
- Segni: ?c05_patto_rifiutato
- Aperto: Che verità ha

### SCENA c05_tazza — Il libro dei conti
Immagine: lettera
Testo: Maelis apre un libro mastro e ne gira una pagina verso di voi. Ogni riga ha un nome, una data, un importo. «Il Concilio tiene i conti», dice. «Il Lutto di Aldrenn è una voce di bilancio, cari. Ve la mostro, se mi consegnate un uomo.» Indica un nome: un prigioniero che i Ceneri tengono a Corvenne, uno che sa troppo.

SCELTE
1. Chiedete chi è il prigioniero → c05_prigione
   Riuscita: «Un cantiniere che ha visto il corpo muoversi. Non è un uomo cattivo. Non è un uomo utile.» Effetti: xp 10
2. Studiate la pagina del libro → c05_prigione
   Prova: MEN 14
   Riuscita: Molti nomi hanno una crocetta. Accanto a Ysolde Marrenth c'è una crocetta e la data di ieri. Effetti: xp 20
   Fallimento: I numeri si confondono: ricordate solo la cifra totale, che è enorme. Effetti: eco +1
3. Rifiutate di parlare di prigionieri → c05_prigione
   Riuscita: Maelis chiude il libro. «È un peccato. Ne riparleremo.» Effetti: +segno: c05_patto_rifiutato

AMBIENTE
- Le pagine sono macchiate di tè, qui e là.

REGIA
- Un fruscio di carta, poi il rumore netto di una tazza sul piattino.

LOG
- Scoperto: Il Lutto è una voce di bilancio del Concilio.
- Personaggi: Maelis Ornavane
- Segni: nessuno
- Aperto: Chi è il prigioniero

### SCENA c05_prigione — Il prigioniero
Immagine: ossa
Testo: Il prigioniero è in una gabbia di ferro appesa a un albero, a due passi dal padiglione. È un uomo di mezz'età con una camicia strappata e le mani legate davanti. Non si lamenta. Ha un occhio gonfio e uno sguardo chiaro. «Sono il cantiniere di Haldrim», dice. «Ho visto il corpo. Non ho detto a nessuno.» Maelis non lo guarda.

DIALOGO
- Il cantiniere (calmo, rassegnato): «Non cambierebbe niente se lo dicessi. Ma qualcuno deve restare con i nomi, dopo.»

SCELTE
1. Accettate di consegnarlo ai Ceneri → c05_alba
   Riuscita: La gabbia si apre. L'uomo vi guarda senza accusa, come chi ha già pagato per tutti. Effetti: xp 10, eco +2, +segno: c05_patto_accettato, +segno: c05_prigioniero_ceduto
2. Promettete di consegnarlo e preparate la fuga → c05_alba
   Prova: AGI 14
   Riuscita: Tagliate un laccio mentre Maelis versa il tè. L'uomo non dice niente. Aspetta. Effetti: xp 20, +segno: c05_patto_accettato
   Fallimento: Un nodo fa rumore. Maelis alza lo sguardo: «Intelligente, cari. Ma non quanto me.» Effetti: vita -2, +segno: c05_patto_accettato
3. Rifiutate di vendere un uomo → c05_alba
   Riuscita: «Allora la verità la leggerete da soli», dice Maelis, quasi dispiaciuta. Effetti: +segno: c05_patto_rifiutato, +segno: c05_prigioniero_salvato

AMBIENTE
- Il tronco dell'albero ha un'incisione recente: una croce.

REGIA
- Lo scricchiolio di una gabbia che oscilla piano. Il tè si fredda.

LOG
- Scoperto: Il prezzo del patto è un cantiniere.
- Personaggi: il cantiniere
- Segni: ?c05_patto_accettato ?c05_prigioniero_ceduto ?c05_prigioniero_salvato
- Aperto: Cosa farà il Concilio con lui

### SCENA c05_alba — All'alba
Immagine: occhio
Testo: L'alba sale a Corvenne come una cosa lenta e grigia. Nel padiglione la teiera è vuota, la gabbia è aperta o chiusa secondo quello che avete fatto. Maelis vi stringe la mano con le due sue, calde, sottili. «Il corpo si è mosso, cari. Anni fa. Il Concilio ha bruciato chi lo aveva visto. Ve lo dico perché lo avete pagato.»

DIALOGO
- Maelis Ornavane (quasi materna): «Un patto è un dono. Si restituisce sempre.»

SCELTE
1. Chiedete come si è mosso → c05_dopo
   Prova: MEN 13
   Riuscita: «Una notte tutte le candele si sono girate insieme.» Poi, con voce quasi tenera: «Dopo non c'erano più candele, né chi le teneva.» Effetti: xp 25
   Fallimento: Maelis tace e vi lascia il resto da immaginare. Effetti: eco +1
2. Chiedete perché lo dice proprio a voi → c05_dopo
   Riuscita: «Perché sono vecchia e devo pur dirlo a qualcuno. E voi, a differenza degli altri, scenderete.» Effetti: xp 15
3. Uscite senza risposta → c05_dopo
   Riuscita: La biblioteca si chiude dietro di voi come un libro.

AMBIENTE
- Tra gli alberi un ramo innestato si muove contro il vento.

REGIA
- Il fruscio delle foglie, e in lontananza qualcosa che gocciola da una gabbia.

LOG
- Scoperto: Il Concilio ha bruciato i testimoni del Lutto.
- Personaggi: Maelis Ornavane
- Segni: nessuno
- Aperto: Cosa vuole davvero Maelis

### SCENA c05_dopo — Dopo il patto
Immagine: porta
Testo: Lasciate il padiglione. Nel frutteto, tra gli alberi innestati, la luce è pallida e tutto sembra posato con cura. Nessuno parla per un po'. Chi ha venduto l'uomo ha le mani pulite e non riesce a sentire le dita. Chi ha rifiutato ha un'aria di dignità che non scalda.

SCELTE
1. Parlate di quello che avete fatto → fine_capitolo
   Riuscita: Parlare non cambia niente, ma lo fa stare nelle parole invece che nelle mani. Effetti: xp 10
2. Camminate in silenzio → fine_capitolo
   Riuscita: Il silenzio dura fino al ponte di legno. Poi qualcuno dice un nome.
3. Tornate a guardare la gabbia → fine_capitolo
   Prova: MEN 12
   Riuscita: La gabbia è vuota. Sul tronco, adesso, c'è una seconda croce. Effetti: xp 15
   Fallimento: La gabbia c'è ancora, o vi sembra. Effetti: eco +1

AMBIENTE
- Nell'aria c'è un odore dolce di fiori guasti.

REGIA
- I passi sul sentiero, le foglie. Nessun canto di uccelli.

LOG
- Scoperto: Il gruppo ha concluso o rifiutato il patto.
- Personaggi: nessuno
- Segni: nessuno
- Aperto: Cosa ne sarà del cantiniere

