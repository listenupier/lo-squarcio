---
tipo: rapporto
titolo: Revisione di trama
autore: editor di continuità
stato: da leggere dall'autore
---
# Revisione di trama

Letti: Canone (5 note), Personaggi, Fazioni (solo Cordata Grigia), Capitoli C01-C18 (versione A e scalette B/C), Finali.md e le righe dei finali citate. I link e i segni li controlla già `verifica.py` e non sono ripetuti qui. Qui ci sono solo problemi di senso. Ogni problema ha: dove, che cosa non torna, come aggiustarlo. Le citazioni sono copiate dai file.

Legenda: gravità **A** = rompe la storia, **B** = si nota al tavolo, **C** = piccolo.

---

## 1. Buchi di trama e contraddizioni

### 1.1 I numeri della spedizione di Bruno (A)
1. **Sedici in cordata, undici sotto, cinque sopra** (nota Bruno, C01, C05, nota Orsola, nota Il ladro di corde, C17 `c17_frammento`: «Tutti e sedici»). Ma in **C09 `c09_confessione`** Bruno dice «Eravamo ventitré sulla corda» e conta ventidue caduti. Da lì «ventidue voci» passa in C10-C18 e in circa quindici finali (per esempio Il posto di Bruno, Le corde sciolte, Il silenzio, La voce di tutti, Le facce rimesse). La nota di Bruno dice insieme «undici sotto» e «ventidue voci». Fix: scegliere un solo numero. Se le voci sono 22, la cordata era 27 (22 sotto + Bruno + 4 sopra) e vanno cambiati C01, C05, Orsola, Bruno, Ladro, C17. Se la cordata era 16, le voci sono 11 e vanno cambiati C09-C18 e i finali. Proposta: tenere 16/11/5 (sono i numeri più sparsi) e portare le voci a **undici** (il numero undici torna già ovunque, vedi 1.2).
2. **Dove è Nessa?** C09 `c09_confessione`: Nessa era sopra di lui, «la più leggera», Bruno ha tagliato sotto di lei. Ma nella nota di Nessa lei era a casa («dieci anni di odio»). Fix: una sola versione. Se resta a casa, la frase di Bruno su di lei va riscritta (Bruno parla di una figlia che non c'era).
3. **Taglio dal basso o dall'alto.** C01 `c01_corda_netta`: la corda è tagliata dal basso, salendo. C05 `c05_visione`: Bruno sta sopra e taglia con undici sotto. La nota di Bruno aggiunge che l'Appello tirava la corda e lui ha tagliato per sé e per i quattro sopra. Tre versioni dello stesso fatto. Fix: decidere chi tirava e da dove si è tagliato; poi C01 deve mostrare un indizio compatibile.
4. **La frase mai detta.** Nessa cerca «Non c'era altro modo». In C09 Bruno dice «Ho tagliato sotto di lei», non la frase. La frase la dice poi il traditore in C17 (`c17_dilemma`: «Non c'è altro modo»). È un eco bello, ma va deciso se è voluto: Bruno nel C09 dovrebbe dirla, altrimenti l'eco in C17 non ha origine.
5. **Il ladro come «unico testimone vivo».** Nota del ladro: è l'unico testimone vivo del taglio, ma Bruno e i quattro sopra sono vivi. Fix: «unico testimone *da sotto*».

### 1.2 Il numero undici senza spiegazione (B)
Compare in: Guardiano «Voi siete undici» (C15 `c15_guardiano`, ma i giocatori sono 2-4); `c15_ceppi` «Undici. Giù.»; `c14_bilancia` undici segni; scheggia in C11; Appello «Un lettore ne vale undici»; C17 nome ripetuto undici volte; finali «undici milioni», «undici giorni»; Il Lettore Undicesimo. Se gli undici sono i caduti sotto Bruno, il tema regge ma non è mai detto; se sono altro, è rumore. Fix: dire in C16 o C18 che undici = i caduti, oppure togliere gli undici che non c'entrano (Guardiano, ceppi).

### 1.3 Dove sono le voci (B)
C09: «nel fianco». C13, C14, C18, finali e nota Bruno: «nel braccio». In C10 `c10_campanaro` scelta 3 il braccio esplode, e C12 `c12_addii` dice «braccio che non ha più». Ma C14 `c14_isola`, C18 e i finali parlano ancora del «braccio di cristallo». Fix: o il braccio non esplode, o dopo C10 diventa «il moncone».

### 1.4 Dove era Bruno per dieci anni (B)
Il taglio è di dieci anni fa. Ma in C01 il moschettone è «tiepido», in C04 il volto del Tessitore è «ancora caldo… è stato dato», in C09 Bruno «ha parlato da solo per giorni» e ha 22 tacche di gesso. In C09 `c09_scelta` i segni `bruno_salvo` e `bruno_abbandonato` sono creati dopo la scena con Nessa, mentre la nota Bruno li descrive come se decidessero cosa gli si dice. Fix: una riga in C09 che spiega i dieci anni (per esempio «ogni stagione risale un po'»).

### 1.5 Duilio (A) (risolto) Nota: schiena rotta portata a gamba spezzata; restano aperte le domande sul quinto Grigio e sui numeri.
- C03 `c03_caduta` scelta 2 (`c03_duilio_spezzato`): ha la schiena rotta, «non si rialza». C04 `c04_sali` lo mostra a terra. C05 `c05_ivo_incontro`: cammina avanti con Perpetua come esploratore e dice «Porto io». Fix: in C03 farlo ferito a una gamba, non alla schiena; o in C05 portarlo su una barella. (risolto)
- C06: muore nel nido solo con la scelta 1 (`c06_perpetua_per_prima`); con le scelte 2 e 3 è liberato e poi muore nella strage della Notte della Bocca. Va bene, ma i **destini** in Personaggi minori sono impossibili: (2) «porta un ferito fino alla zattera del Caìgo»; (3) «con nome_aperto fra voi, è l'unico a non spaventarsi». Nome Aperto nasce *dopo* la Notte della Bocca che li uccide tutti. Stesso problema per **Perpetua** (destino 2 «se ivo_amico accusa Ivo dopo la Notte della Bocca»: la scena `c06_strage_ivo` scelta 2 la uccide) e per **Ettore Rastro** (destino 3 «se sopravvive indica la strada del Caìgo»: `c06_notte_bocca` lo impicca sempre). Fix: riscrivere i destini a quello che il capitolo permette davvero, oppure far sopravvivere uno di loro alla Notte della Bocca (la cosa migliore: vedi proposta 9). (risolto)
- C06 `c06_nido`: «ha già preso un altro Grigio» (una radice a forma di uomo). I Grigi in cordata sono Perpetua, Duilio, Tullio, Casimiro. Chi è il quinto?
- C03 `c03_fuoco`, Ivo: «Quattro, siamo» è ambiguo (quattro con lui o senza?). C06 `c06_fuoco`: «sono sei» (con i morti di Ivo) non torna con quattro. (risolto)
- C05: Tullio e Casimiro vanno «avanti verso il Caìgo» e quindi saltano i Broli, ma le lettere di Tullio («Caro Ivo») si trovano sul suo corpo ai Broli. La nota di Tullio dice «Strato Caìgo».

### 1.6 Orsola e Ivo (B)
- C01 `c01_te`: Orsola dice «Ho già mandato qualcuno a precedervi». C03 e la nota di Ivo: Ivo viene «cinque giorni dietro di voi». Fix: «a seguirvi». (risolto)
- Il motivo di Ivo nella nota (debito con Orsola, un posto nel seguito, morti restituiti) non è quello di `c06_bocca_ivo` («Dodici anni a disegnare strade per altri… mappa intera col mio nome… registro cancellato»), che suona come il motivo di **Maren**. Fix: dare a Ivo parole sul debito; spostare il registro e la mappa a Maren.
- Nessa: la nota dice «non è tra i presenti al Consiglio», ma in `c01_nodo` e `c01_consiglio` c'è. Il suo «permesso di discesa di tre giorni» (`c02_nessa`) non spiega perché resta fino a C06. (risolto)

### 1.7 Numeri fissi con giocatori variabili (B)
«Siete in tre. Il quarto posto lo tengo io.» (nota Nessa e `c17_traditore_nessa`), «Quattro» (`c02_nessa`), «Il vostro pesa trentuno» (`c14_tariffa`), Guardiano «undici» (C15): il gioco ha da 2 a 4 giocatori. Fix: frasi con «voi» e una tabella per numero di giocatori, o frasi sostituite dal master.

### 1.8 Il coro dei sedici (C)
C05: sedici tuniche, sedici nomi, un posto libero e un «diciassettesimo nome» (Bruno). Con Bruno sono diciassette, ma la cordata era sedici *compreso* Bruno. Se la cordata cambia (1.1) va rivisto anche questo.

### 1.9 Dettagli di C01-C04 (C)
- `c01_fila` scelta 2: Nino è graziato ma il testo lo fa gridare «nella caduta».
- `c02_nessa` scelta 3: il banditore «gridato in piazza», mentre in C01 era detto in sala dal banditore che scrive.
- `c02_voce`: «accento che conoscete». I giocatori non hanno mai sentito Bruno. (risolto)
- Il ladro: nel LOG «ha visto il Cordaio dire l'ultima frase»; nella battuta «dice l'ultima frase di chi è passato per ultimo»; la nota del Cordaio dice che l'ha sentita dall'argano. Tre fonti.
- Ghita: `c02_scampato_muta` dice «Quarantadue anni lei, sedici lui»: controllare che l'età combaci con C01.
- C04 `c04_teste`: nessuna opzione per chi ha `c01_fila_intera` o `c01_fila_muta`.

### 1.10 Le mani di Maren e l'ala di Ivo (C)
`c03_maren_mano` (mano schiacciata, «mano che le resta»), `c05_maren_ferita` (dita sinistre di cristallo) e `c05_veglia_maren` («la mano buona»): quale mano? L'ala di carta di Ivo (`c04_ivo_ali`) non è mai più citata fino alle ali di lumite in C17, e in C06 vola.

### 1.11 La Notte della Bocca (B)
- Nome Aperto «ripete i nomi pronunciati nella Notte della Bocca», ma in C07 le scene di lutto elencano solo i compagni morti e non i nomi dei due marchiati.
- La battuta di Maren morente «La risposta apre una pagina bianca» (`c06_strage_nessa/ivo`) è fissa, anche se l'indovinello non è stato risolto, e mostra una conoscenza del C16. Fix: renderla condizionale o toglierla.
- La nota della Notte della Bocca dice «Il C06 non lo dice» (che il traditore pianta la scheggia), ma C06 mostra apertamente chi è il traditore.
- Ettore parla del sacchetto di sale «tre sere fa» e di innestati «tre giorni»: chi? Mai risolto; e i compagni già in viaggio con voi non possono essere stati.

### 1.12 Il ritmo delle bacchette (C)
«Tre colpi lenti e uno breve» (canto dei Mondatori, scricchiolio del Cordaio in `c02_voce`, dogana, baracche), «tre colpi, uno, tre» (`c05_veglia_maren`, nota Notte della Bocca) e «uno, tre, uno» (gessetto). Se sono tre indizi diversi va detto; se è un solo codice va unificato.

### 1.13 Orsola e il rimedio in C08 (B)
`c08_orsola`: le scelte 2 e 3 promettono «Rimedio per tutti e due», ma portano a `continua`, non a `c08_rimedio`, che dice che basta per uno («Per l'altro, dopo il Leviatano»). La promessa non è mantenuta in C08, e le scelte 2-3 sono migliori della 1 senza costo. Fix: far passare tutte e tre per `c08_rimedio`, o scrivere cosa succede «dopo il Leviatano».

### 1.14 `patto_orsola` e `orsola_tradita` insieme (A, rompe i finali) (risolto) Nota: il segno nuovo è `c11_patto_tenuto` (letto da C18 e dai finali al posto di `patto_orsola` nelle esclusioni); `patto_rifiutato` per il rifiuto di C08 non è stato creato (è una domanda per l'autore).
`orsola_tradita` si crea in C08 rifiutando il patto (scelte 4 e 5) *e* in C11 `c11_presa` scelta 2 rompendo il patto. Chi ha accettato il patto in C08 e lo rompe in C11 ha **entrambi** i segni. Quasi tutti i finali escludono `patto_orsola` (La candela, Il cuore, L'archivista cieca, Il silenzio e altri): il giocatore che ha tradito Orsola dopo il patto resta chiuso fuori da quasi tutti i finali buoni. Fix: in C11 la rottura toglie `patto_orsola`, oppure i finali usano `orsola_tradita` per escludere. Inoltre a C08 `orsola_tradita` per un semplice rifiuto («avete rotto il patto» nel registro) non è tradimento: nessuno l'aveva firmato. Meglio un segno `patto_rifiutato`.

### 1.15 Orsola dà la caccia? (B)
La nota dice che vi dà la caccia dopo il tradimento. In C12-C14 appare solo come una opzione di guardia; `c14_messaggio_nessuno` non la nomina. Il «42 barili» vuoti portati e 42 pieni è «più di quanto sperassi»: numeri senza seguito. Il «Fondo» (mappa del Fondo di Ivo, «prima del Fondo») non è definito: la nota di Orsola lo identifica col posto dove si produce lumite (fondo delle Discenderie), il C02-C04 sembra intendere il Fondaco. Fix: definire «Fondo» una volta nel Canone.

### 1.16 C11 (A)
- `c11_scheggia_culto`: «una mano che conoscete: viveva con voi». Impossibile: i giocatori hanno conosciuto Nessa/Maren/Ivo solo dopo il Taglio, e la scheggia era già nel secchio dei minatori (C01). Fix: «una mano che avete visto al lavoro». (risolto)
- Nella scena della vendita, «capello lungo, lucido» punta a Nessa o Maren, non a Ivo. Se vale per tutti, usare un indizio neutro. (risolto)
- `c11_nomi`: «due nomi nuovi in cima… terzo spazio vuoto» non è mai risolto. La voce di donna che chiama «Nessa» e la «forcina da donna» (anche nel tino in C09) restano senza spiegazione.
- `c11_presa`: gli esiti non lasciano nessun segno.

### 1.17 C14 (B)
- `c14_messaggio_nessuno`: qualcuno ha calato il secchio, ma il LOG dice «nessuno ha mandato nulla». I Mondatori «tre giorni prima di voi» mentre vi seguono. (risolto)
- «Tommaso Greve»: vedi sezione 6.

### 1.18 C15-C16 (B)
- Cencio: «una persona a settimana» (nota), C16: «gettati: tre a settimana».
- Arretrato `c16_verita`: «quarantunmila nomi»; il finale La figlia dell'Appello parla di «undici milioni». Fix: un solo ordine di grandezza.
- `c15_tessa_vuota`: Ludovica ricorda come è morta Tessa, senza spiegazione.
- `c16_pagina_aperta`: la parola è scritta «in grafia piccola, di quando gli occhi c'erano» (grafia di Maren). Maren non è mai scesa al decimo strato (nota) e il Tessitore dice che è «già passata di qui, al contrario» (C04). Mai chiarito come. Fix: C17 o C18 deve risolverlo, oppure decidere che la risposta è nelle mani di una Maren che scese prima della cordata.
- `c16_barratura`: il giocatore barrato non ha un segno duraturo.

### 1.19 Ghita e Nino (C) (risolto)
Mancano in Personaggi minori (39 schede, nessuna dei due); C01 «Da collegare» lo chiede. Confermato.

### 1.20 C17/C18 (B)
- `c17_traditore_nessa`: «Siete in tre» (vedi 1.7).
- `c17_dilemma`: scelta 1 e 2 danno lo stesso segno anche in caso di fallimento (`traditore_ucciso` anche se il colpo fallisce; `traditore_risparmiato` anche se la voce non regge). La prova serve solo a togliere vita. Va bene come scelta narrativa, ma allora togliere le prove.
- `c17_fondo` scelta 3 «Chiamate il traditore per nome» esiste solo per `traditore_risparmiato`. Ucciso e sfuggito non hanno equivalente.
- C18 `c18_voci`: il Lettore Undicesimo ha tre destini in Personaggi minori; (2) «Se rispondete all'Appello» e (3) «Se spegnete la candela» non corrispondono a nessuna scelta di `c18_voci`. «Tessa Vallini» (battuta del lettore) è un cognome che nella scheda di Tessa non compare.
- C18: i nomi «Dario Ferraro» e «Marta Vesco» (`c18_appello`) sono «i vostri morti» ma non compaiono in nessun capitolo precedente. Se sono morti della campagna, vanno seminati; altrimenti sono lettori che l'Appello ha già letto, e la frase va cambiata.
- `Finali.md`, sezione «Da collegare»: dice ancora «C18 Il Baratro non esiste ancora». È vecchio e va aggiornato. (risolto)
- Il traditore sopravvissuto compare in C18 solo in `c18_fuoco`. Gli altri scene non lo mettono mai in scena (vedi sezione 3).

**Totale sezione 1: 33 problemi** (6 di gravità A, 14 B, 13 C).

---

## 2. Rivelazioni

### 2.1 Lumite fatta di nomi (B)
La catena è ripetuta, non cresce. C07 (dite i nomi dei morti, nasce un granello chiaro) → C08 `c08_uova` scelta 3 e `c08_liquido` (volti nel liquido, nome pronunciato = granello) → C09 nicchie (stessa luce delle lampade di Orlo) → C10 `c10_verita` (i vasetti dicono i loro nomi: prova) → C16 `c16_verita` (Orlo brucia 64 nomi a notte, 12.044 lampade). Quattro scene mostrano lo stesso meccanismo; solo C16 aggiunge un fatto nuovo (Orlo sa e lo fa). Il Canone chiede «indizi C1-6». Fino a C06 gli indizi sulla lumite sono deboli: cartellini di baracche e dogana (C01, C03) e la tavoletta di Cerafredda (C01). Fix: spostare un indizio forte prima della Notte della Bocca (per esempio in C04 il Tessitore usa nomi per fare i volti) e togliere la ripetizione in C08.

### 2.2 `lumite_rivelata` è sempre vero dopo C10 (A) (risolto)
Le tre scelte di `c10_verita` mettono tutte il segno. Quindi `?segno: lumite_rivelata` in C11, C12, C14, C16, C17 e in molti finali non è un vero requisito. In pratica nessuno ha mai `!lumite_rivelata`. Fix: far dipendere il segno da una scelta (chi rifiuta di guardare non lo ha) o toglierlo dai requisiti.

### 2.3 Il traditore: indizi non equi (A, il difetto più grosso) (risolto)
C01-C04: gli indizi sono giusti, uguali per tutti e tre e senza sorteggio:
- Nessa: il gesto dei Mondatori (`c02_taverna`), la tasca con vetro o cosa bianca (`c01_nodo`, `c02_veglia`), due frammenti (`c02_dopo`), «dite i nomi» (`c04_banco`).
- Maren: il ritmo di unghie, il cerchio a tre linee coperto, non chiede i nomi, «già passata di qui, al contrario», il varco mai percorso.
- Ivo: due dita alle labbra e sale nella piuma, «quello della scheggia», ripete i nomi, «Ho già mandato qualcuno», lettere «Caro Ivo».

Ma **C05** `c05_veglia_nessa/maren/ivo` hanno `?sorteggio: traditore=...`: esce solo la veglia del vero traditore. Il tavolo capisce chi è e il Canone («sospetto C9, prova C10») salta. Le false piste della nota Notte della Bocca (Papà nel sonno di Nessa, codice della cartografa, piuma e cappello) non sono mai messe in scena per gli innocenti. Inoltre Maren ha una frase esplicita del Tessitore sul suo passato e Nessa una su «per averlo intero»: forza diversa tra i tre. Fix: in C05 giocare **tutte e tre** le veglie in ogni partita, con due elementi innocenti e uno colpevole indistinguibili per forma (stesso numero di battute, stesso tipo di gesto). Il traditore si rivela da C06.

### 2.4 Ma il C06 lo rivela comunque (B)
In C06 il traditore è mostrato apertamente e in C07 si sente la voce del Nome Aperto. Quindi l'equità conta solo C01-C05. Se l'idea del Canone è che il tavolo sospetti fino a C09, la Notte della Bocca dovrebbe nascondere chi ha parlato. Va deciso (domanda D1).

### 2.5 La scheggia (B)
`scheggia` (morti, consiglio, culto): C01 non dà nessun indizio che distingua i tre. La frase di Orsola «trovate chi vi chiama» ha senso solo se `consiglio` è una bugia. Il C11 rivela il sorteggio ma in `c11_scheggia_culto` il testo è impossibile (vedi 1.16). Il senso dei tre sorteggi per il lettore non è mai riassunto in C16: chi ha chiamato che cosa?

### 2.6 L'Appello e la corda (B)
La nota di Bruno dice che l'Appello tirava la corda (C01 mostra il taglio dal basso, C05 dall'alto). L'Appello è nominato in C12, sentito come voce in C13 (`c13_voce`), e in C16 spiegato. Il lettore scopre in C13 che c'è qualcuno che «chiama», ma non perché abbia scelto Bruno. Fix: una scena in C16 che collega esplicitamente chiamata e corda.

### 2.7 Il tempo giusto
- Troppo presto: la ragione per cui Nessa odia Bruno (C02) è chiara; il fatto che Bruno sia vivo (C02 `c02_voce`) rovina la sorpresa di C09. Fix: far sentire solo «Il Cordaio ripete una frase», non l'accento. (risolto per l'accento di `c02_voce`; resta aperta la decisione di tono)
- Troppo tardi: il traditore alla fine è uno dei tre ma l'idea che i tre siano «piantati» dal culto (scheggia=culto) è chiara solo in C11.
- Ripetuto: la prova dei nomi (C07, C08, C10).

**Totale sezione 2: 7 problemi** (1 A grave, 1 A per il segno, 5 B).

---

## 3. Punti deboli e noiosi

1. **Scelte finte, C05 `c05_fine`**: tutte le opzioni portano allo stesso punto con xp diversi. La Notte della Bocca è inevitabile anche se avvertita (novizio, lavagna, `c05_indizi_culto`): è giusto come momento sacro, ma dare agli avvisi un effetto (per esempio il giocatore che si prepara perde meno vita).
2. **C06 `c06_notte_bocca`**: le quattro scelte portano alla stessa scena del capo; `c06_capo_*` portano a `c06_bocca_nessa` per convenzione, con testo identico per tre capi e tre scelte. Le coppie gemelle `c06_strage_*` e `c07_lutto_*` sono quasi uguali tra loro (il testo copiato).
3. **C08**: `c08_orsola` scelte 2-3 dominano la 1 senza costo (le conseguenze del patto vengono solo da C11); `c08_tregua` e `c08_leviatano`: tutte le scelte vanno alla stessa scena e cambiano solo xp.
4. **C09**: ogni scelta di `c09_scelta` crea `bruno_salvo` anche in caso di fallimento; `c09_piazza`, `c09_nicchie`, `c09_bruno` hanno scelte con solo xp.
5. **C11 `c11_presa`**: nessun segno.
6. **C12 `c12_svolta`**: le quattro svolte sono in realtà decise dai segni precedenti e tutte vanno a `c12_sotto`; la scelta 5 è il default.
7. **C14**: capitolo quasi tutto atmosfera; la scena finale è decisa dai segni, senza scelta. È il capitolo più debole di tutto il fondo.
8. **C15 `c15_cambio`**: il costo è temporaneo (vita -4, liberati dal guardiano o dalla chiave); rifiutare non costa niente. `c15_cella_nome` promette «data di domani» e non la usa.
9. **Veglie tutte uguali**: `c04_sali`, `c06_fuoco`, `c09_veglia`, `c12_addii`, `c13_veglia`, `c15_veglia`, `c16_veglia`, `c18_fuoco`. Stessa forma (fuoco, pane, un nome detto). Otto volte nella campagna. Fix: dare a ciascuna una regola diversa (una al buio, una senza parole, una dove si litiga).
10. **Oggetti che tornano senza chiudersi**: cappello da marinaio, forcina da donna, scarpa di bambino, impronta del pollice (velluto in C01, bronzo in C04, sale in C05, cristallo in C06; nella tazza di C18), spillo d'osso. Ognuno promette un perché che non arriva. Fix: o una scena in C16-C18 che li chiude, o toglierli.
11. **REGIA «pausa lunga»** ripetuta in molte scene; perde effetto.
12. **C18: il traditore sparisce**. Dopo C17 compare solo in `c18_fuoco`. C18 non mette in scena né il traditore risparmiato (che «è al fondo con voi», dice Finali.md) né chi manca. Quasi tutte le scelte di C18 sono segni letti da una lista, quindi sembra una scena a cascata più che un finale.
13. **C18 prima di c18_ultima**: le opzioni di `c18_pagine` (5 scelte) e `c18_libro` (4 scelte) vanno tutte alla scena dopo, con xp. Servono come «ricordo», ma non cambiano la scelta finale (che è decisa in c18_fine_*).
14. **Versioni B e C** di tutti i capitoli sono scalette, non scene. Il piano «tre versioni per capitolo» non è rispettato: la rigiocabilità dei capitoli sta in 1 versione scritta su 3.
15. **Finali sbilanciati sul traditore**: dei 27 finali, 10 chiedono `traditore_risparmiato`, 8 `traditore_ucciso`, 3 «salvato», 6 «vincitore». Per arrivare ai finali «vincitore» bisogna scegliere nel dilemma la scelta 3 o 4, che sono le più negative. Nessa ha tre finali dedicati (Le corde sciolte, Il posto di Bruno, La figlia dell'Appello), Maren uno (L'archivista cieca), Ivo uno (La candela). Chi gioca con Maren o Ivo come traditori vede meno finali personalizzati.

**Totale sezione 3: 15 problemi.**

---

## 4. Gioco di squadra

### Dove la scelta mette davvero uno contro l'altro
- C03 `c03_caduta`: salvare Duilio o Maren.
- C04 `c04_sarta`: chi prende il filo di Tessa.
- C05 `c05_anfiteatro`: Maren contro Nessa.
- C06 `c06_tagliare`: Perpetua contro Duilio.
- C07 `c07_passerella`: i marchiati come esca.
- C08 `c08_rimedio`: il rimedio per uno dei due marchiati, vita -4 all'altro.
- C09 `c09_calata`: tagliare la corda sopra un giocatore.
- C12 `c12_cuore` (chi siede) e `c12_chiamante` (chi regge la vena).
- C13 `c13_mastro` scelta 2 (vendere la voce).
- C14 `c14_annegato` (chi paga).
- C15 `c15_cambio` (chi entra nel ceppo).
- C16 `c16_barratura` (dare il nome per un barrato).
- C17 `c17_dilemma`: il prigioniero scelto a caso.

### Dove manca
1. **Dopo C06 non c'è più nessun compagno non giocante** da mettere in contrasto (tutti morti, tranne il traditore e Bruno). La squadra è solo di giocatori. Fix: tenere vivi Duilio o Perpetua fino a C09 (proposta 9).
2. **Nessun segreto tra giocatori**: tutti sanno tutto. Il Canone ha due marchiati; ma tra C09 e C16 non c'è uno solo scambio in cui i marchiati sanno qualcosa che gli altri no. Proposta 7.
3. **Marchiati contro non marchiati** esiste solo in C07-C08. In C09-C18 i marchiati non hanno più un vantaggio né uno svantaggio distinti, a parte c18_leggio scelta 3 (`nome_aperto`).
4. **`c08_rimedio`** è l'unico caso in cui i due marchiati devono accordarsi; e Orsola lo risolve.
5. **Il dilemma di C17** sceglie il prigioniero a caso, ma i giocatori non possono rifiutarsi di votare chi: manca la discussione fra loro.
6. **Nessa, Maren, Ivo prima della Notte della Bocca** si oppongono solo a parole. Un esempio: C05 `c05_anfiteatro` mette Maren contro Nessa, ma senza costo per il giocatore che sceglie.
7. **C18**: la scelta finale è «discutete davvero», ma nessuna opzione differenzia chi propone da chi paga. Il costo di «entra» ricade sempre sul PNG (Bruno, Nessa, Maren) o su «uno di voi» senza regola per scegliere.

**Totale sezione 4: 7 problemi.**

---

## 5. Proposte per rendere il gioco più divertente (15)

1. **C05, tre veglie per tutti** (`c05_veglia_nessa/maren/ivo`): giocarle ogni partita, due false e una vera, con la stessa forma. Dà il vero gioco di indagine.
2. **C04 `c04_banco`**: il Tessitore chiede ai giocatori di votare, a voce, chi ha detto un nome che non doveva. Un piccolo processo di squadra con indizio.
3. **C06 `c06_notte_bocca`**: prima della Notte della Bocca, ogni giocatore sceglie in segreto (foglietto) chi tenere d'occhio. Il master legge la scelta dopo la Notte della Bocca e chi aveva scelto bene ha un vantaggio.
4. **C08 `c08_orsola`**: far passare tutte e tre le scelte per `c08_rimedio`, con regola chiara: il rimedio basta per uno, i due marchiati lo giocano a sorte o ne discutono. È l'occasione di un vero litigio.
5. **C09 `c09_confessione`**: due versioni della confessione di Bruno (cambia in base a `c01_corda_netta`), così chi ha letto bene gli indizi di C01 sente che contavano.
6. **C10 `c10_verita`**: il segno `lumite_rivelata` solo per chi guarda i vasetti; chi chiude gli occhi non lo ha e certi finali cambiano. Rende i finali meno automatici.
7. **C11 `c11_nomi`**: un nome viene sussurrato solo ai due marchiati, che decidono se dirlo. Dà il segreto fra giocatori che manca.
8. **C13 `c13_mastro`**: la voce venduta ha un effetto sul tavolo (il giocatore non può parlare per una scena). È memorabile e dà il peso a `c13_voce_venduta`.
9. **C06 `c06_strage_*`**: far sopravvivere Duilio o Perpetua come compagno fino a C09 (per esempio Duilio ferito che si attacca a un giocatore). Dà un PNG per i conflitti e risolve i destini impossibili.
10. **C14 `c14_isola`**: una prova di squadra con una scelta a tempo (30 secondi reali), invece della scena senza scelta. Dà ritmo al capitolo più lento.
11. **C15 `c15_cambio`**: chi entra nel ceppo resta senza parlare fino a C17. Il costo è reale e diventa un tema da tavolo.
12. **C16 `c16_scrivano`**: con l'indovinello risolto, invece di vincere senza prova (xp 100, nessun tiro), il Scrivano chiede un prezzo (un nome a testa). Così `indovinello_maren` ha un peso meccanico.
13. **C17 `c17_dilemma`**: prima delle scelte, un minuto di discussione libera; poi si vota con le carte. I fallimenti delle prove cambiano davvero: se la prova di risparmio fallisce, il traditore non è risparmiato (segno `traditore_sfuggito`).
14. **C17 `c17_fondo`**: aggiungere la scelta di chiamare per nome il traditore anche per ucciso (il nome si dice al vuoto) e per sfuggito (chiamarlo più forte). Chiude il filo.
15. **C18 `c18_fuoco`/`c18_libro`**: far entrare in scena il traditore (anche solo una battuta) per ciascuna delle quattro sorti, e per Maren o Ivo aggiungere una scelta personalizzata come per Nessa. Il finale si sente come una conseguenza dei vostri atti.

**Totale sezione 5: 15 proposte.**

---

## 6. Note segnalate da altri, verificate

1. **Duilio ferito in C03, morto nel nido in C06**: confermata la contraddizione. La schiena rotta (`c03_duilio_spezzato`) non regge con il Duilio che porta e cammina in C05. Inoltre in C06 muore nel nido solo con la scelta 1; con 2 e 3 muore dopo, nella strage. Fix: vedi 1.5. (risolto)
2. **«Tommaso Greve»**: compare **solo** in `c14_messaggio_ladro` (riga 208) e la nota di C14 (riga 301) dice «inventato qui». La nota del ladro non ha l'elenco dei suoi dieci compagni caduti e dice che nomina «uno dei suoi morti». Il nome non ha seguito in C16-C18 né nei finali. Fix: inserire in Il ladro di corde una lista di dieci nomi (uno è Tommaso Greve) e farlo nominare in C18 `c18_soglia` scelta 3, oppure togliere il nome e usare «uno dei suoi morti».
3. **`c17_traditore_sfuggito`**: creato in `c17_dilemma` (scelte 3 e 4), letto in C18 `c18_fuoco` (scelta 3 «Contate chi manca»). I finali **non lo richiedono mai**: i finali «vincitore» chiedono solo l'assenza di `traditore_ucciso` e `traditore_risparmiato`. Quindi il segno non serve ai finali, ma è utile in C18. Funziona. Va solo detto in Finali.md, che in «Da collegare» è fermo a prima della scrittura di C18. (risolto: va detto in Finali.md; fatto)
4. **Ghita e Nino**: confermato, mancano da Personaggi minori. Compaiono solo in C01, C02 e C04. (risolto)
5. **I numeri di Bruno**: vedi 1.1. Mismatch tra sedici/undici/cinque (nota Bruno, C01, C05, Orsola, Ladro, C17) e ventitré/ventidue (C09, C10-C18, circa quindici finali). Nessun file combina i due: serve una decisione.

**Totale sezione 6: 5 note verificate, tutte confermate.**

---

## Domande per l'autore

- D: Quanti erano in cordata con Bruno e quante sono le voci? | 16 in cordata, 11 voci (si cambiano C09-C18 e i finali) | 23 in cordata, 22 voci (si cambiano C01, C05, Orsola, Bruno, Ladro, C17) | 16 in cordata, ma 22 voci perché i caduti hanno già preso altri nomi | consigliata: 1 | categoria: Numeri di Bruno
- D: Nessa era sulla corda quando Bruno ha tagliato? | No, era a casa (si riscrive C09) | Sì, ma era piccola e Bruno parla di lei (si riscrive la sua nota) | consigliata: 1 | categoria: Nessa e Bruno
- D: Chi tirava la corda quando Bruno ha tagliato? | L'Appello, dall'alto | Bruno ha tagliato da sopra per salvarsi | Il peso dei caduti stesso, nessuno | consigliata: 1 | categoria: Il taglio
- D: Bruno dice davvero «Non c'era altro modo» in C09? | Sì, la dice e la ritroviamo in C17 | No, la dice solo il traditore | consigliata: 1 | categoria: C09 e C17
- D: Che cosa significa il numero undici? | I caduti sotto Bruno, e lo si dice in C16 | È solo un ritornello, si tolgono gli undici fuori posto | Un numero dell'Appello, spiegato in C18 | consigliata: 1 | categoria: Numeri di Bruno
- D: Dove stanno le voci, nel fianco o nel braccio? | Nel braccio (si cambia C09) | Nel fianco (si cambiano C13, C14, C18, finali) | Nel braccio, e quando esplode passano al moncone | consigliata: 3 | categoria: C09-C10
- D: Il braccio di Bruno esplode in C10? | Sì, e dopo ha un moncone | No, resta di cristallo e si toglie la frase di C12 | consigliata: 1 | categoria: C10
- D: Dove è stato Bruno per dieci anni? | Risale lento di strato in strato | Era già al Campanaro da anni | Non lo spieghiamo: è fuori dal tempo | consigliata: 1 | categoria: C09
- D: Il ladro è «unico testimone vivo» del taglio? | Sì, unico da sotto | Si cambia in «uno dei testimoni» | consigliata: 1 | categoria: Il ladro di corde
- D: Come nasce «Tommaso Greve» in C14? | Si aggiunge una lista di dieci nomi nella nota del ladro | Si toglie il nome e si dice «uno dei suoi morti» | Si usa un nome fra quelli del Coro dei sedici in C05 | consigliata: 3 | categoria: C14
- D: Quanto dura la schiena di Duilio? | Ferita alla gamba, cammina in C05 | Schiena rotta, lo portano in barella | Resta com'è e C05 lo toglie | consigliata: 1 | categoria: C03
- D: Chi sopravvive alla Notte della Bocca? | Nessun PNG (si riscrivono i destini di Duilio, Perpetua, Ettore) | Duilio o Perpetua fino a C09 | Uno a scelta con un segno | consigliata: 2 | categoria: C06
- D: Chi è l'altro Grigio preso dalla Madre in C06? | Un quinto Grigio mai nominato, nella scheda | Si toglie la frase | consigliata: 2 | categoria: C06
- D: Ivo ha il motivo del debito o del registro cancellato? | Debito di Orsola (si riscrive `c06_bocca_ivo`) | Registro e mappa, e il debito va a Maren | consigliata: 1 | categoria: Motivo del traditore
- D: Le veglie di C05 si giocano per tutti e tre i candidati? | Sì, tutte ogni partita | Solo la vera e una falsa | No, come ora | consigliata: 1 | categoria: C05
- D: Dopo la Notte della Bocca il tavolo sa chi è il traditore? | Sì, lo sa subito | Lo sa dopo C09 | Lo sa solo dopo C16 | consigliata: 2 | categoria: C06-C09
- D: La battuta di Maren «La risposta apre una pagina bianca» in C06 resta? | Sì ma solo se l'indovinello è risolto | Si toglie | Resta com'è | consigliata: 1 | categoria: C06
- D: Che cosa significa «Fondo»? | Il fondo delle Discenderie, dove nasce la lumite | Il Fondaco | Il Baratro | consigliata: 1 | categoria: Terminologia
- D: Il patto con Orsola in C08 e la rottura in C11 convivono? | La rottura toglie `patto_orsola` | I finali usano `orsola_tradita` per escludere | Si crea un segno `patto_rifiutato` per il rifiuto di C08 | consigliata: 1 | categoria: C08-C11
- D: `c08_orsola` scelte 2-3 promettono il rimedio per tutti e due: lo mantengono? | Sì, ma solo uno è curato adesso | No, passano per `c08_rimedio` | Si cambiano le battute | consigliata: 2 | categoria: C08
- D: Orsola dà la caccia dopo il tradimento? | Sì, almeno una scena in C12-C14 | No, si toglie la frase dalla nota | consigliata: 1 | categoria: Orsola
- D: Cosa sono i 42 barili? | Il prezzo dei morti da riportare, e va ripreso in C14 | Si toglie | consigliata: 2 | categoria: C08
- D: Quanti giocatori sono previsti? | Da 2 a 4, e le frasi diventano neutre | Sempre 3 | consigliata: 1 | categoria: Numero giocatori
- D: «Siete in tre» di Nessa si cambia? | In «siete pochi» | Con la tabella del master | consigliata: 1 | categoria: C17
- D: Il nome del Cencio: una o tre persone a settimana? | Una | Tre | consigliata: 2 | categoria: C15-C16
- D: L'arretrato dei nomi è quarantunmila o undici milioni? | Quarantunmila | Undici milioni | Una cifra intermedia, un milione | consigliata: 1 | categoria: C16
- D: La grafia piccola in `c16_pagina_aperta` è di Maren? | Sì, e Maren è scesa prima | No, è del Tessitore | Resta un mistero ma con un indizio in C18 | consigliata: 1 | categoria: C16 e Maren
- D: `indovinello_maren` ha un peso nel boss di C16? | Sì, il Scrivano chiede un prezzo | No, resta un bonus | consigliata: 1 | categoria: C16
- D: La scheggia `culto` in C11: chi la ha piantata? | Il traditore | Un affiliato del culto sconosciuto | consigliata: 1 | categoria: C11
- D: Chi chiama «Nessa» in C11 e di chi è la forcina? | Di Tessa | Di una compagna di Nessa nella cordata | Resta senza risposta | consigliata: 1 | categoria: C11
- D: `lumite_rivelata` è un vero requisito? | Sì, si crea solo chi guarda i vasetti | No, si toglie dai requisiti | consigliata: 1 | categoria: C10 e finali
- D: Il segno `c17_traditore_sfuggito` serve ai finali? | No, solo a C18 | Sì, si aggiunge a quattro finali | consigliata: 1 | categoria: C17
- D: Le prove del dilemma di C17 cambiano il segno? | Sì: prova fallita = traditore non ucciso e non risparmiato | No, le prove tolgono solo vita | consigliata: 1 | categoria: C17
- D: Nel dilemma, il prigioniero è sempre a caso? | Sì | I giocatori decidono chi | consigliata: 1 | categoria: C17
- D: Maren e Ivo hanno finali personalizzati come Nessa? | Sì, due per ciascuno | No, uno per ciascuno | Nessa ne perde uno | consigliata: 1 | categoria: Finali
- D: Il traditore appare nelle scene di C18? | Sì, una battuta per sorte | Solo in `c18_fuoco` | consigliata: 1 | categoria: C18
- D: Il Lettore Undicesimo mantiene i tre destini? | Si riscrivono su c18_voci | Si tolgono | consigliata: 1 | categoria: C18
- D: «Tessa Vallini» è il cognome di Tessa? | Sì, e va nella scheda | No, è un lettore | consigliata: 1 | categoria: C18
- D: «Dario Ferraro» e «Marta Vesco» sono morti della campagna? | Sì, si seminano in C07 e C09 | No, sono già letti dall'Appello | consigliata: 2 | categoria: C18
- D: Si scrivono le versioni B e C di tutti i capitoli? | Sì, per tutti | Solo per sei capitoli chiave | No, si lasciano scalette | consigliata: 2 | categoria: Versioni
- D: Aggiornare «Da collegare» in Finali.md? | Sì | No, lo teniamo come storia | consigliata: 1 | categoria: Finali
- D: C14 ha una scelta finale? | Sì, a tempo | No, resta atmosfera | consigliata: 1 | categoria: C14
- D: Gli oggetti ricorrenti (cappello, forcina, scarpa, pollice, spillo) si chiudono? | Una scena in C16 li spiega | Se ne tolgono due | Restano misteri | consigliata: 2 | categoria: Motivi ricorrenti
- D: Ghita e Nino vanno nei Personaggi minori? | Sì | No | consigliata: 1 | categoria: C01
- D: C09 e C14 hanno più scelte vere? | Sì, si tolgono le scelte con solo xp | No, restano come ritmo | consigliata: 1 | categoria: Scelte finte
