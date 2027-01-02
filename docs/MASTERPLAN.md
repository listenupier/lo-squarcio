# IL BARATRO | Mandato di sviluppo e collaudo continuo

Prendi in carico il gioco esistente come responsabile dello sviluppo. Hai mandato di intervenire sul codice locale, sulle scene, sul comportamento, sull'interfaccia, sull'audio e sui dati tecnici necessari per portare a termine il gioco previsto. Usa la conversazione D&D game per quanto ti è accessibile. Lavora nella copia reale del progetto. Inizia adesso. Procedi dall'ispezione all'implementazione nella stessa sessione e continua da un sistema al successivo. Il primo percorso giocabile serve a verificare le fondamenta. Superato quel controllo, prosegui sul resto della campagna e su tutti i sistemi confermati.

## Aggiornamento operativo — 2 gennaio 2027 (precedenza sulle istruzioni storiche)

Repository ufficiale: https://github.com/listenupier/lo-squarcio. Riprendi il progetto esistente, non ricostruirlo da zero. Il collegamento GitHub è stato verificato in lettura e scrittura; la sincronizzazione del checkpoint non è ancora attestata. Il più recente checkpoint identificato nelle comunicazioni di Codex è **013, f19d6f6**. Cerca i pacchetti `IL-BARATRO-2.0-013-giocabile-f19d6f6.zip` e `IL-BARATRO-cloud-013-f19d6f6.zip` (segnalati in /dnd). Se non accessibili, chiedi all'autore il pacchetto; non inventare il suo contenuto. Verifica eventuali checkpoint successivi, confronta branch e commit, conserva modifiche locali e salvataggi, integra su branch dedicato senza force push. Non confondere l'accesso al repository con l'avvenuta integrazione.

### Stato riportato da Codex — da riconfermare sulla build effettiva

| Area | Stato riportato |
|---|---|
| Campagna | 6 campagne percorse fino all'epilogo |
| Suite | 2.135 test superati; 0 errori contenuti, 34 avvisi da esaminare |
| Magie | 12 magie integrate nella 012; 3 evocazioni riconoscibili |
| Spedizioni | 13 carte potenziamento; punteggi persistenti, reset carte a nuova partita |
| Multiclasse | 8.892 passaggi verificati |
| Economia | 7.497 acquisti verificati |
| Medaglioni | 8 accessori permanenti, 12 materiali; bonus a prove narrative, iniziativa, protezione, raccolta; sconti legati a scelte e alleati; equipaggiamento persistente nel Diario |
| Piattaforme | Landscape PC/telefono superato in emulazione; multiplayer locale, salvataggi e archivi verificati secondo il resoconto |

I numeri sono risultati riportati, non una nuova esecuzione dei test. Non equivalgono a certificazione multiplayer remoto, copertura totale delle diramazioni o qualità artistica finale. Il resoconto cita anche bonus Eco: verifica se è un residuo tecnico o una denominazione narrativa, perché il canone sostituisce la vecchia risorsa Eco con Sanità e Stigmi. Non reintrodurla senza approvazione. Non rifare sistemi funzionanti per il solo fatto che figurano nel piano storico. Aggiorna una matrice implementato/parziale/mancante con evidenza di codice e test. Il resto del documento resta il mandato completo, non una lista di lavori tutti ancora da iniziare.

### Nuova priorità dell'autore: mappa 3D dark fantasy

Dopo aver sincronizzato e verificato la baseline, affronta subito il salto qualitativo della mappa tattica, salvo blocchi critici o perdita dati. L'autore giudica le luci attuali insufficienti e vuole una mappa più grande, bella, realmente tridimensionale e molto più dark fantasy. Haldrim è il primo campo di riferimento; estendi il sistema agli altri strati dopo aver dimostrato il risultato in gioco. Non limitarti a un cambio di palette o a una demo separata. Il dettaglio operativo è nella nuova sottosezione della sezione 8.

## 1. Il risultato che voglio poter provare

Voglio aprire la partita con gli amici e perdere di vista il fatto che sto usando una pagina web. Nella lobby capisco chi è arrivato senza dover leggere un log. Quando tutti sono pronti, l'argano prende il carico e per un istante sento quanto pesa la discesa. Nella storia vedo le conseguenze della decisione della compagnia. Durante lo scontro so sempre a chi tocca, da dove arriva il pericolo, cosa posso fare e cosa sto per spendere. Se metto via il telefono e torno, ritrovo la partita e capisco cosa è successo.

Voglio arrivare alla stessa cura anche alla decima partita. Una sequenza bella la prima volta può diventare insopportabile quando si ripete ogni turno. Concedi tempo ai passaggi importanti, comprimi le azioni frequenti, consenti di abbreviare le sequenze lunghe. Ogni suono, movimento e cambio d'inquadratura deve avere un motivo preciso. Scegli tu i dettagli esecutivi confrontandoli con le immagini approvate e provandoli in gioco.

L'identità appartiene a IL BARATRO. Prendi come guida le sue tavole, i suoi personaggi e le sue regole. Conserva la natura di RPG tattico cooperativo in italiano da 1 a 5 giocatori, con storia a scelte, scontri su griglia, crescita e accampamento. Il perimetro di riferimento comprende Aldrenn, il Taglio, la lumite, 12 strati e 24 capitoli. Verifica le revisioni più recenti. Rispetta le modifiche deliberate al regolamento di partenza. Sanità e Stigmi hanno sostituito la vecchia meccanica Eco. Distingui la risorsa rimossa dalle occorrenze narrative della parola e dai nomi propri.

## 2. Ricostruisci quello che manca anche quando il codice tace

Usa quattro fonti separatamente. Dalla conversazione recupera le richieste esplicite, le correzioni, gli elementi approvati e quelli scartati. Dai documenti di gioco estrai regole, percorsi e contenuti attesi. Dai file e dai manifest determina cosa è disponibile e cosa è collegato. Dal gioco in esecuzione stabilisci cosa vede e può fare un giocatore. Se una fonte è inaccessibile, dichiaralo una volta e sfrutta le altre. Se manca proprio la cartella di gioco, fermati e chiedi il percorso. Evita di creare un secondo progetto.

Individua la versione attiva tramite comandi di avvio, configurazione, branch, modifiche locali e riferimenti effettivi. Distingui produzione, staging, copie di prova, generatori, vecchi mockup e archivi. Segui un'azione dal controllo sullo schermo fino alla modifica dello stato, al salvataggio e alla replica sui client. Identifica chi possiede quello stato. Ricostruisci il percorso inverso quando un giocatore si riconnette.

Leggi le istruzioni locali pertinenti. Conserva modifiche dell'utente, salvataggi e originali approvati. Usa dati di prova isolati e il gestore pacchetti già adottato. Lavora localmente, senza pubblicare, acquistare crediti, attivare servizi a pagamento o cambiare credenziali e permessi. Se un'operazione esterna è indispensabile, documentala e continua sulle parti indipendenti.

Confronta le fonti per comportamento. Una schermata disegnata può mancare nel codice. Una funzione completa può essere irraggiungibile dai pulsanti. Un pulsante può muovere la grafica lasciando invariato lo stato. Un test verde può controllare un vecchio percorso. Per ogni requisito cerca una prova dal punto di vista del giocatore.

Quando trovi un conflitto, privilegia l'ultima decisione esplicita di Pietro pertinente a quel sistema. Un vecchio documento sulle immagini può definire il contenuto di una scena senza dettare il funzionamento del gioco. Le istruzioni per fermarsi alla fine di un lotto grafico si riferiscono alla produzione di immagini. Non applicarle allo sviluppo. Tieni separate proposte e decisioni approvate. Per dettagli reversibili prendi una decisione motivata e procedi. Per un finale assente, una regola di morte ambigua o un cambio di canone, isola la scelta, mantieni il comportamento compatibile e continua con il resto.

## 3. Organizza il lavoro perché sopravviva a un'interruzione

Riusa il registro esistente se è adatto. In sua assenza crea docs/baratro/avanzamento.md e docs/baratro/verifiche.json. Il primo deve consentire di ripartire in un minuto. Il secondo deve permettere di sapere per ogni requisito cosa manca. Evita di duplicare interi documenti. Mantieni i riferimenti ai percorsi reali.

Per ogni voce registra un ID stabile, comportamento atteso, fonte, priorità, dipendenze, punto di ingresso, stato, prova di accettazione, esito ed eventuale blocco. Usa stati distinti per da verificare, riprodotto, in corso, implementato da provare, verificato e bloccato. Una proposta nuova rimane separata dai requisiti. Conserva i fallimenti e le relative condizioni fino a quando riesci a riprovare il caso.

Esempio di granularità utile. Due giocatori stanno scegliendo un'azione. Il primo conferma, perde la rete e torna. Il secondo deve vedere una sola azione, lo stesso risultato dei dadi e lo stesso turno. La verifica richiede due client e una disconnessione controllata. Un test del solo pulsante non chiude questa voce.

Prima di una modifica importante registra la prossima prova. Dopo ogni incremento salva risultato, file toccati, ultima build funzionante e operazione successiva. Dopo ripresa o compattazione rileggi lo stato, controlla il diff e riparti dalla prova interrotta. Se il codice è cambiato nel frattempo, rivaluta solo le voci coinvolte. Non ripetere da capo l'inventario.

## 4. Ordine di esecuzione

In questa ripresa, dopo i controlli essenziali di baseline e regressione, anticipa la revisione della mappa 3D descritta nell’aggiornamento operativo e nella sezione 8. Le fasi già superate sono controlli di regressione, non obblighi di riscrittura.

1. Avvia la versione corrente. Cattura gli errori iniziali e una breve serie di immagini comparabili su PC e telefono. Trova il primo ostacolo reale che impedisce di iniziare, giocare, concludere o riprendere la partita. Correggilo subito.
2. Percorri home, formazione della compagnia, storia, scontro, esito, progressione e ripresa secondo i collegamenti reali. Parti senza salvataggio e ripeti con una partita esistente. Raggiungi almeno una sconfitta. Usa questo percorso come controllo di regressione.
3. Metti alla prova due client e poi il gruppo pieno. Risolvi perdita di stato, duplicazioni, turni bloccati, divergenze, azioni irraggiungibili da telefono. La priorità assoluta va alle perdite di dati e ai blocchi di avanzamento.
4. Applica la direzione visiva e sonora a una sequenza rappresentativa già attraversabile, includendo una decisione e uno scontro. Rivedi il risultato in movimento. Estendi i componenti riusciti alle altre scene, mantenendo differenze specifiche per luogo.
5. Completa le funzioni confermate ancora parziali, anche quelle fuori dal percorso iniziale. Attraversa tutti i capitoli disponibili e verifica le diramazioni. Completa i collegamenti mancanti dove i contenuti approvati li determinano. Registra separatamente i contenuti che richiedono materiale dell'autore.
6. Esegui una verifica generale della versione finale da una sessione pulita. Se emergono difetti, riapri le rispettive voci e riprendi il ciclo.

In ogni fase scegli il problema che sblocca più gioco. Riproduci, modifica, verifica, osserva il risultato e passa oltre. Evita di occupare la sessione con un audit interminabile. Quando hai abbastanza evidenze per il primo intervento utile, fallo. Completa la copertura mentre procedi. Se due tentativi identici falliscono, cambia metodo, riduci il caso o isola il problema. Un singolo asset mancante non blocca un intero capitolo se puoi lavorare su logica, allineamento e percorsi in modo indipendente.

## 5. Home, creazione, lobby e rientro

Ricostruisci il primo minuto di un giocatore nuovo. Deve distinguere come iniziare, entrare in una partita e continuare. Verifica codice incompleto, stanza inesistente, nome lungo, primo accesso, partita in corso, doppio tocco durante il caricamento e ritorno indietro. Mantieni i dati già validi se fallisce una singola richiesta. Offri una via di recupero con testo italiano breve e specifico.

Confronta Home v2, Creazione, Lobby, P0 e P5 con la UI attiva. Conserva logo, impaginazioni approvate e gerarchia dei testi. Riconosci Borin, Maren, Pip, Lyra e gli altri eroi effettivamente previsti. Controlla la corrispondenza tra nome, ritratto, scheda, equipaggiamento e figura nello scontro. Se Vesper è integrato, verifica corna, gatto spettrale e leggibilità del volto nei ritagli stretti.

Nella creazione segui cosa accade cambiando razza, classe, origine e caratteristiche in ordine diverso. Ricalcola i valori derivati una sola volta. Conserva le scelte compatibili e spiega quelle invalidate. Verifica i limiti con punti residui, ritorno da un passo successivo e conferma ripetuta. Controlla il catalogo corrente delle origini, incluso Predone Drakan dove sostituisce Soldato. Distingui il nome mostrato dall'identificatore salvato.

Le 54 combinazioni visive del primo pacchetto derivano da 9 razze, 2 varianti e 3 assetti. Corazzato, leggero e incantatore sono categorie visive. Ricava dal progetto le classi realmente giocabili. Verifica staging, atlanti e correzioni di Tabaxi e Kenku prima di promuoverli. Il traguardo ipotizzato di 21 razze e 15 classi richiede riscontro. Per l'Ecomante controlla Voci dei caduti e le eventuali strade di livello 3 contro i dati attuali.

In lobby prova da uno a cinque partecipanti, ingresso simultaneo, cambio di personaggio, uscita, riconnessione e avvio. Mostra chi deve ancora scegliere e perché l'avvio è impedito. Un utente che rientra deve recuperare l'identità giusta secondo il protocollo esistente. Evita che diventi un sesto partecipante o possa prendere arbitrariamente il controllo di un altro eroe.

Lega la bilancia ai cambiamenti effettivi di peso o selezione previsti dal design. Mantieni il supporto fermo, il braccio sul suo perno e i piatti sospesi con gravità credibile. Nell'argano conserva il telaio, ruota il tamburo e fai avanzare le corde in modo coerente. Rispetta origine, pivot, trasparenze e nomi dei file. Se il caricamento tarda, mostra uno stato comprensibile. Evita di ripetere l'intera partenza quando un client si riallinea.

## 6. Storia, regia delle scelte e continuità

Estrai dai dati il grafo reale della campagna. Collega ogni scena al capitolo, alle condizioni di ingresso, alle scelte possibili, agli effetti, agli incontri e alle uscite. Rileva riferimenti inesistenti, scene irraggiungibili, cicli senza uscita, condizioni incompatibili e stati in cui nessun pulsante può essere usato. Distingui un finale previsto da un collegamento rotto. Prova anche le campagne che arrivano allo stesso nodo da percorsi diversi.

Per ciascuna scelta chiarisci chi agisce. Se decide il gruppo, indica chi ha già votato e quando il risultato diventa definitivo. Controlla parità, ritardo di un partecipante, uscita durante il voto e rientro a risultato acquisito. Ricava la regola di risoluzione dal progetto. Se manca una decisione irreversibile, segnala il punto preciso e continua altrove.

Se una scelta implica un'azione visibile, mettila in scena. Per superare una guardia individua ingresso, destinazione, scala dei personaggi e oggetti davanti ai quali o dietro ai quali devono passare. Fai avanzare il gruppo con tempi leggermente diversi, lasciando leggibile il punto decisivo. Quando cambia interlocutore, rendi riconoscibile chi parla con composizione, sguardo e luce. Evita il rimbalzo continuo dei ritratti. Per un gruppo di cinque prevedi posizioni leggibili senza coprire l'indizio, il parlante o i sottotitoli.

Rappresenta la sequenza con eventi riproducibili. Associa al risultato confermato una transizione, eventuali suoni e una posa finale. Saltare l'animazione deve portare allo stesso stato. Ricaricare dopo l'esito deve mostrare il nuovo mondo senza riassegnare premi o ripetere il tiro. Un file audio in ritardo deve poter essere ignorato se l'evento è già passato.

Usa il repertorio delle prime 22 inquadrature in appendice come lista di controllo. Verifica gli ID reali prima di collegarle. Le immagini A1 sono state prodotte in un primo lotto. Controlla quale revisione è integrata, in particolare la cantina. Non attribuire a una tavola assente lo stato di consegnata. Mantieni separati fondali, personaggi e livelli in primo piano. Per la cella, verifica ad esempio che la sedia compaia una volta sola insieme al personaggio previsto.

### Caso di collaudo prioritario | Cantine del capitolo 1

Apri scena_c01_cantine.png sia a schermo intero sia nella UI reale a 844×390. Usa trave, ganci, cassa, tavolo e lanterna come punti di orientamento. Verifica i cinque dettagli richiesti nella revisione A1 rispetto al quadro originale, con origine in alto a sinistra.

| Dettaglio | X | Y |
| --- | --- | --- |
| Pilastro sul fondo con graffi | 41,5% | 58% |
| Arco buio con sacchi e senza figure | 51,3% | 52% |
| Pietra sporgente | 28,5% | 58% |
| Fessura di scolo nel pavimento | 55,5% | 77% |
| Fessura verticale nello stipite destro | 86% | 50% |

Trasforma le coordinate in base all'effettivo rettangolo dell'immagine, tenendo conto di scala, ritaglio, bande e spostamento della camera. Se il gioco prevede interazioni, fai usare ai punti attivi la stessa trasformazione. Verifica il tocco dopo ridimensionamento e apertura dei comandi. Questi riferimenti visivi da soli non autorizzano cinque nuove azioni narrative. Se il dettaglio manca nel dipinto, registra un difetto dell'asset. Se esiste ma finisce dietro l'interfaccia, correggi composizione e UI.

## 7. Combattimento tattico e comportamento dei nemici

Analizza l'intero ciclo dall'ingresso nello scontro alla restituzione dello stato alla campagna. Trova la fonte di verità per iniziativa, movimento, distanza, ostacoli, portata, linea di vista, bersagli, risorse, danno e condizioni. Riusa la stessa logica per anteprima e risoluzione. La UI non deve promettere un attacco che il motore respinge a parità di stato.

Prima dell'azione mostra chi sta agendo, che cosa ha ancora disponibile e dove può arrivare. Selezionando una destinazione, mostra percorso e costo. Se è irraggiungibile, indica la causa concreta. Distingui il tocco per esaminare da quello che consuma un'azione. Permetti di annullare una selezione prima della conferma. Un trascinamento per muovere la camera non deve far partire un attacco al rilascio.

Durante l'azione usa una breve preparazione, un contatto leggibile e un recupero. Fai coincidere il contatto con suono e reazione. Su un colpo mancato fai percepire il passaggio a vuoto. Su una parata fai leggere la resistenza. Su una cura mostra destinatario e recupero effettivo. Il danno numerico deve concordare con il registro e con i punti vita. Limita la sovrapposizione di numeri, scie, camera e indicatori. Per effetti ad area mostra prima tutte le caselle coinvolte e le conseguenze per gli alleati se previste.

Dopo l'azione aggiorna immediatamente risorse, condizioni e prossime opzioni. Se un bersaglio muore durante una catena di effetti, rivaluta le azioni successive. Controlla scadenze a inizio e fine turno, concentrazione, reazioni, vantaggio e svantaggio, tiri salvezza e recupero quando fanno parte delle regole effettive. Verifica che il turno non resti assegnato a un personaggio che non può agire. Se tutti sono impossibilitati, risolvi l'esito secondo le regole del gioco.

Per i nemici ricava ruolo, abilità e vincoli dai dati. Fai scegliere tra azioni legali. Un avversario a distanza deve valutare la linea di tiro, un combattente vicino deve considerare la strada per ingaggiare, un supporto deve riconoscere chi può aiutare. Evita conoscenze che il nemico non possiede. Verifica bersaglio scomparso, percorso completamente ostruito e nessuna azione valida. Ogni turno deve concludersi anche se un'animazione viene interrotta. Rendi leggibile la minaccia prima di un attacco importante quando il design lo consente.

Esegui casi riproducibili con casualità controllata nei test. Includi un colpo riuscito, uno fallito, un effetto persistente, una cura al limite massimo, un avversario irraggiungibile, un turno interrotto, una vittoria e una sconfitta. Usa azioni realmente disponibili nelle classi correnti. Verifica che bottino, esperienza e conseguenze entrino una volta sola nella storia, anche ricaricando nella schermata di esito.

## 8. Terreno, camera e rendering Three.js

Voglio che la tavola sembri un luogo che continua oltre il campo. Conserva la camera tattica e la scala coerente con Haldrim. Parti dall'inclinazione pittorica di circa 40° verso il basso e da una prospettiva poco deformante, poi confronta i punti di appoggio con la reference effettiva. Mantieni una camera distinta per la storia all'altezza dei personaggi. Non applicare la prospettiva tattica alle illustrazioni narrative.

Nelle battaglie costruisci spazio e profondità reali con Three.js dove previsto. Usa geometria per terreno, aperture, passerelle, bordi, parti che devono occultare e oggetti con movimento. Usa dipinti per figure, sfondi lontani e dettagli che guadagnano dalla pennellata. Se esistono modelli approvati verifica scala, materiali, origine e animazioni. Se al loro posto trovi tavole con tre viste, trattale come reference per la costruzione. Conserva il renderer funzionante durante la migrazione e verifica che la nuova scena si apra dal flusso di gioco normale.

Separa la disposizione tattica dalla decorazione. Per i campi previsti dal brief controlla 12×9 caselle, 6–9 ingombri bassi, una o due zone non percorribili e almeno due percorsi larghi due caselle tra sinistra e destra. Mantieni le eccezioni disegnate apposta per specifici incontri. Per verificare la larghezza considera l'ingombro di un quadrato 2×2 lungo il percorso. Controlla che le due alternative non attraversino lo stesso collo di bottiglia. Verifica che gli ingressi delle due squadre siano validi e che gli obiettivi siano raggiungibili.

Se la disposizione varia a ogni partita, salva il seme e la versione del generatore o la disposizione finale necessaria a riprodurla. Verifica una serie di semi per ambiente. Conserva il primo caso che fallisce per riprovarlo. Limita i tentativi di generazione e usa una disposizione valida già verificata se necessario. La vegetazione ornamentale non può introdurre ostacoli invisibili alla logica. Allinea griglia, selezione, posizione del modello e destinazione del movimento a una sola conversione di coordinate.

Cura il contatto tra piedi e superficie. Per i file P1 originali da 1200×1200 verifica l'appoggio a (600,1100), l'origine dell'ombra a (600,620) e la scala relativa di 1,26 contro i manifest locali. Correggi le origini se gli sprite sono stati ritagliati. Evita il disco nero e le ombre doppie. Controlla che fronte e retro non saltino di posizione. Preserva il dettaglio a una figura alta circa 60 pixel. Se una colonna copre il personaggio attivo, riduci localmente l'occlusione senza far sparire l'informazione tattica.

### Revisione 3D prioritaria — qualità ambientale, scala e illuminazione

- **Scala e composizione:** amplia la superficie visiva e il senso di profondità. Fai occupare alla mappa la maggior parte della scena, riduci cornici inutili, costruisci ambiente oltre i bordi giocabili, pareti rocciose, livelli sovrapposti, precipizi e architetture monumentali. Mantieni inizialmente la griglia logica 12×9 dove prescritta; un aumento delle caselle richiede verifica di movimento, gittate, IA, durata e bilanciamento, non un semplice cambio di costante. Offri zoom e pan limitati, ritorno al personaggio attivo e inquadratura leggibile su telefono.
- **Geometria reale:** costruisci terreno irregolare con spessore, dislivelli, gradini, ponti, archi, travi, catene e oggetti tridimensionali. Evita l'effetto piano rettangolare con texture incollata o scatole primitive visibili. Mantieni collider e navgrid indipendenti dalla decorazione; nessuna barriera invisibile. Usa modelli GLB/glTF esistenti o risorse CC0 compatibili, registrando licenze; niente acquisti non autorizzati. Non sostituire i personaggi dipinti approvati con modelli generici.
- **Materia:** pietra umida, ferro ossidato, legno consumato, corde in tensione, fango, sedimenti. Materiali PBR con albedo, roughness e normal coerenti; occlusione nelle giunzioni, variazione su scala grande e piccola. Evita ripetizione evidente delle texture, plastica lucida e look low-poly da prototipo.
- **Luce:** elimina illuminazione piatta e ambientale eccessiva. Imposta una luce dominante motivata dalla scena, riempimento freddo discreto, fonti locali calde da torce e lanterne, ombre di contatto, penombre morbide e separazione delle silhouette. Usa gestione colore e tone mapping coerenti con la versione Three.js effettiva; controlla esposizione e shadow bias. Le zone scure devono conservare materia e profondità, non diventare nero indistinto. La lumite è un accento narrativo, non neon diffuso.
- **Atmosfera:** foschia stratificata, profondità aerea, polvere discreta, luce volumetrica solo dove motivata e sostenibile; bloom selettivo e minimo. Palette carbone, ardesia, terra, ferro, osso, ambra spenta e accenti specifici dello strato. Riferimenti di qualità: diorami tattici cupi, materia vissuta, scala monumentale; non copiare asset o identità di altri giochi. Evita vignette pesanti, saturazione fantasy generica, nebbia uniforme e filtri che oscurano la griglia.
- **Interazione:** evidenzia caselle, traiettorie, portata e bersagli solo quando servono; griglia leggibile ma non dominante. Conserva selezione, hit testing, movimento, turni, salvataggi e sincronizzazione. Gestisci occlusione di figure dietro oggetti alti, mantenendo informazioni tattiche. Verifica appoggi e ombre dei personaggi in ogni area.
- **Prestazioni:** istanze per oggetti ripetuti, batching, LOD, culling, texture compresse dove supportate, caricamento per strato, rilascio risorse GPU, ombre e post-processing scalabili. Misura frame time, memoria e tempi di caricamento; mira a 60 fps su desktop adeguato e almeno 30 fps stabili su mobile rappresentativo, senza dichiararli raggiunti senza misure. Prevedi qualità ridotta che preservi atmosfera e leggibilità.
- **Collaudo visivo:** salva screenshot prima/dopo dalla stessa camera, inquadratura ampia e ravvicinata, PC e landscape mobile, con personaggi chiari/scuri, movimento, selezione e attacco. Verifica anche in movimento e non soltanto su immagini statiche. Esegui i test di pathfinding, linee di vista, ostacoli, turni e salvataggi. Se l'immagine appare ancora piatta, piccola o da prototipo, itera su geometria, composizione e luce prima di propagare il sistema agli altri undici strati.

Questi criteri sono requisiti di risultato; le tecniche specifiche sono scelte implementative adattabili all'architettura esistente. Non fermarti dopo Haldrim: usa il sistema validato per completare il resto del Masterplan, rispettando le differenze ambientali sotto elencate.

### Differenziazione dei dodici strati

Ogni luogo deve essere riconoscibile in una miniatura desaturata. Usa la silhouette del terreno, la materia sotto i piedi e il rapporto con il vuoto. Per ciascuno confronta la reference con una cattura del motore dalla stessa camera.

- **Haldrim**. Usa il campo approvato come metro di scala. Mantieni leggibili le strutture del porto e la meccanica dell'argano. Veyrn è una corda viva in tensione attorno alla carrucola, senza testa né occhi.
- **Vessarak**. Apri il kit M02 e ricava dai componenti reali il profilo dei bordi, il percorso e la luce. Controlla l'integrazione dei nemici indipendentemente dal caricamento della mappa.
- **Corvenne**. Terra nera, zolla tondeggiante, canale diagonale e radici spezzate sospese. Le radici fuori dal bordo danno profondità. I tronchi non devono confondere le vie percorribili.
- **Dolmor**. Usa il vuoto nella nebbia per leggere la gola e la distanza. Mantieni netta la distinzione tra appoggio sicuro e precipizio anche con effetti ridotti.
- **Ymrath**. Tetti d'ardesia separati dall'acqua e uniti da assi. Fai leggere cosa collega le isole anche quando i riflessi sono disattivati.
- **Selvane**. Organizza il campo attraverso i tagli della miniera e i cristalli spezzati. Concentra i riflessi sulle fratture che descrivono il volume.
- **Noruun**. Gradinate circolari, feltro, stoffa e cera. Fai percepire il silenzio anche accorciando le code sonore e attenuando i passi.
- **Thessalor**. Sabbia nera, curva della battigia, croste di sale, mani di roccia lontane. Tieni distinto il limite di movimento dal bordo animato dell'acqua.
- **Xhorneth**. Grate, passerelle spezzate, catene e pareti di celle. Verifica il problema di contrasto già segnalato. Riduci la frequenza e il contrasto delle grate in lontananza, controlla il valore dietro i piedi e prova eroi scuri e chiari. Mantieni la profondità leggibile sotto il ferro.
- **Aumeril**. Dune di registri pressati, scaffali alti e una crepa che inghiotte fogli. Il movimento occasionale di un foglio deve portare l'occhio verso la spaccatura.
- **Dhurgaal**. Conca di fango secco, rottami e oggetti sepolti. Usa la grande ancora per dare scala al luogo. Lascia il centro quieto.
- **Il Baratro**. Anello irregolare attorno alla bocca, pietra tesa come tendini, montagna rovesciata e luce fredda dal basso. Verifica che controluce e vuoto non cancellino le sagome.

Applica questi dettagli come direzione di messa in scena. Non introdurre danni ambientali, bonus o nuove regole di spostamento soltanto perché un materiale li suggerisce.

## 9. Direzione artistica, interfaccia e movimento

Usa i dipinti approvati come riferimento per pennellata, materiali, proporzioni, luce e leggibilità. Nero caldo, grigi di pietra, osso e rosso spento dosato. La lumite ha una luce perlacea e fredda, il fuoco scalda appena la superficie vicina. Rispetta le eccezioni ambientali concordate. Il buio deve appartenere al luogo e lasciare visibili le informazioni decisive a luminosità normale su telefono.

Progetta ogni quadro intorno a un punto di interesse principale. Decidi cosa il giocatore deve vedere appena entra, cosa deve capire dopo un secondo e cosa può scoprire osservando. Se il titolo, il pulsante principale e il fondale hanno lo stesso peso, ridistribuisci contrasto e spazio. Mantieni Playfair Display per titoli e nomi, Noto Serif per testo e numeri dove previsto. Controlla accenti, apostrofi, nomi lunghi, valori negativi e quantità a più cifre.

Elimina i segni di interfaccia provvisoria attraverso interventi specifici. Un comando disabilitato spiega la condizione che manca. Un pannello che si chiude restituisce il controllo al punto precedente. L'inventario mette vicino ciò che si indossa e ciò che si valuta. Il registro conserva l'informazione dettagliata senza coprire lo scontro. Durante il combattimento libera il campo dalla navigazione generale secondo il layout approvato. Mantieni disponibili le informazioni necessarie al turno.

Per ogni scena scegli un movimento vicino e uno lontano solo quando hanno senso. Esempi utili sono il ritardo di una catena quando il carico si ferma, il vapore che taglia la luce di una porta e la nebbia che passa dietro ai personaggi. Evita che tutto oscilli allo stesso ritmo. Un oggetto che risponde all'input deve reagire prima che parta un'eventuale sequenza lunga. Come valori iniziali da regolare dopo la prova usa 60–100 ms per la risposta locale, 150–250 ms per un cambio breve di pannello e tempi più ampi per un evento unico. Un'attesa di rete non deve simulare un successo.

## 10. Sound design e integrazione audio

Tratta il suono come parte della giocabilità. Prima ascolta ciò che c'è, se hai accesso all'ascolto. In alternativa identifica file, eventi, durate, picchi e sovrapposizioni e separa le misure dal giudizio artistico. Cerca asset inutilizzati, duplicati, suoni che partono due volte, loop con tagli, code troncate e volumi incoerenti. Mantieni le registrazioni originali e il lavoro di Pietro sostituibile per singolo evento.

Organizza il mix esistente o completa i gruppi necessari per ambiente, interazioni, combattimento, interfaccia, voci e musica quando presenti. Rispetta volume generale, mute e preferenze persistenti. Sblocca l'audio al primo gesto valido. Verifica ritorno dal background, cuffie scollegate dove testabile, cambio di scena, ricarica e prima partita silenziosa. Una risorsa mancante non deve bloccare la partita.

Costruisci una mappa tra evento di gioco e risposta sonora. Registra per ogni evento chi lo emette, istante di attacco, file o varianti, livello relativo, limite di voci, distanza, comportamento in pausa e regola di interruzione. Mantieni i nomi già adottati dal progetto. Sincronizza il suono con il gesto visibile, evitando di attivarlo a ogni ridisegno. Una replica di rete dello stesso evento non deve raddoppiare l'impatto.

### Tre scene che devono superare la prova d'ascolto

**La partenza.** Prima si sente il piccolo gioco del meccanismo. Il legno prende tensione solo quando la corda va in tiro. Il cricchetto segue i denti del tamburo e rallenta con lui. Quando il carico si assesta rimane una breve vibrazione metallica. Se la sequenza è abbreviata, chiudi i loop e conserva un unico assestamento finale. Non sovrapporre un secondo cricchetto alla riapertura della lobby.

**La cantina.** Dai la misura della stanza con un ambiente basso e un riflesso corto. Scegli un dettaglio lontano intermittente, come una goccia nello scolo, e un dettaglio fisico vicino se il giocatore interagisce. Il suono di un gancio deve avere una sorgente plausibile. Evita che un indizio audio anticipi una rivelazione della storia. Lascia spazio al silenzio.

**Lo scontro.** Separa il gesto dall'impatto e dal materiale che reagisce. Un fendente a vuoto non produce il colpo sull'armatura. Un passo sull'asse bagnata di Ymrath, una grata di Xhorneth e il feltro di Noruun devono suggerire tre appoggi diversi. Quando molti effetti arrivano insieme, dai priorità al segnale utile al giocatore attivo. Controlla l'intelligibilità anche in mono e a volume basso.

Per effetti ripetuti usa varianti pertinenti ed evita ripetizioni immediate quando il materiale lo consente. Limita la polifonia per famiglia, gestisci i cambi di ambiente con dissolvenze e lascia decadere le code appropriate. Mantieni headroom nel caso peggiore e controlla i picchi del mix. Su telefono riduci prima i dettagli lontani. I segnali importanti devono restare comprensibili anche senza audio.

Implementa davvero gli eventi e collega gli asset disponibili. Se manca un effetto semplice puoi realizzare una versione originale provvisoria con gli strumenti locali, se coerente con il progetto. Identificala come tale e rendila sostituibile. Per i suoni da produrre prepara una lista di cue ordinata per impatto con scena, gesto, materiale, durata utile, varianti, prospettiva e percorso di destinazione. Evita acquisti, recupero di colonne sonore esterne e sostituzioni arbitrarie di musica già scelta.

## 11. Crescita, inventario e sistemi tra gli scontri

Segui un personaggio dalla creazione fino a un avanzamento reale. Controlla risorse prima e dopo riposo, livelli, scelta di specializzazione, abilità acquisite e capacità visualizzate nella scheda. Verifica il passaggio al livello 3 dove previsto. Una nuova abilità deve avere un uso reale nel contesto corretto. Evita di mostrare in battaglia un potere che non può mai essere attivato. Per le condizioni verifica sorgente, durata, accumulo, rimozione, dicitura e icona.

Per Sanità e Stigmi individua gli eventi che cambiano i valori, i limiti, la persistenza e l'effetto sulle scelte. Prova il valore subito prima della soglia, sulla soglia e subito dopo. Controlla riposo, rientro e caricamento di versioni precedenti. Non reinterpretare vecchi dati senza una corrispondenza documentata. Se la conversione è ambigua preserva l'originale e segnala il caso.

Per ogni oggetto confermato verifica come entra in possesso della compagnia, chi lo può usare, in quale slot, cosa cambia, cosa mostra il confronto e come viene rimosso. Prova equipaggia, sostituisci, togli e ricarica. Il calcolo deve tornare al valore originale senza accumulare bonus. Se esiste bottino condiviso, simula due richieste concorrenti sullo stesso oggetto. Per la rarità usa forma, lavorazione, materiali e storia secondo la direzione approvata. Mantieni un'indicazione testuale accessibile.

Controlla accampamento e servizi di Aldrenn secondo il perimetro reale. Un acquisto aggiorna prezzo, quantità, inventario e valuta insieme. Un riposo applica una volta sola costi e recuperi. Una ripresa riapre il punto previsto. Verifica separatamente eventuali modalità Narratore e Sfida tra amici. Un elenco di carte nel brief grafico non definisce da solo un regolamento approvato.

## 12. Multiplayer e salvataggi

Mappa protocollo e autorità attuali. Per ogni azione importante identifica chi la può chiedere, chi la valida, come si distingue una richiesta già applicata e come i client recuperano lo stato corretto. Usa gli identificatori di evento o le revisioni già disponibili. Se mancano, introduci il meccanismo minimo compatibile. Le animazioni illustrano l'esito convalidato. Il loro completamento locale non decide il risultato per tutti.

Esegui il seguente collaudo con sessioni indipendenti e dati di prova.

| Situazione | Risultato da osservare |
| --- | --- |
| Due partecipanti confermano a distanza ravvicinata | Una sola transizione condivisa e nessun giocatore perso |
| Un telefono torna in primo piano dopo un turno | Stato corrente, turno corretto, niente riproduzione integrale della cronologia |
| Due richieste identiche arrivano per lo stesso attacco | Un unico tiro, un consumo e un unico danno |
| Un voto arriva dopo la chiusura | Esito già scelto invariato e client riallineato |
| La rete cade durante il bottino | Premio attribuito una volta e recuperabile |
| Il responsabile della stanza si disconnette | Si applica la politica prevista e tutti capiscono come proseguire o rientrare |
| Cinque giocatori occupano la stanza | Nessun comando coperto e nessuna identità duplicata |
| Due compagnie giocano in contemporanea | Partite, log, inventari e salvataggi separati |

Controlla la persistenza nei punti di transizione sensibili, compresi prima e dopo un voto, un esito di combattimento e una scelta di crescita. Prova un salvataggio corrente, uno precedente se disponibile e una copia di prova incompleta. Se un caricamento fallisce, preserva i dati ancora validi. Verifica che il messaggio suggerisca un'azione concreta. Non far dipendere la ripresa dalla disponibilità di texture o audio di una vecchia scena.

## 13. Telefono, PC e prestazioni

La versione telefono è esclusivamente landscape. Usa 844×390 come riferimento con area utile del progetto tra x 64 e 780 e y 10 e 342, ultimi 48 punti riservati al browser e controlli principali almeno 48×48 punti. Adatta alle dimensioni e alle aree sicure effettive senza duplicare gli inset. Controlla anche 667×375 e 932×430. In verticale conserva la partita e invita a ruotare il dispositivo. Verifica il ritorno in orizzontale. Su PC controlla almeno 1366×768 e 1920×1080.

Prova dita e mouse. Verifica caselle ai quattro angoli, bersagli vicini, chiusura di pannelli, scorrimento, tastiera virtuale, comparsa delle barre del browser e contatori lunghi. Se una casella è più piccola del bersaglio touch necessario, usa selezione assistita, zoom o una conferma leggibile. Evita aree invisibili sovrapposte che rendono casuale la scelta. Mantieni ritratti proporzionati e zone del volto coerenti al cambiare del formato.

Misura avvio a freddo, tempo fino al primo input, passaggio storia-scontro, tempo per fotogramma e memoria dopo più cambi di scena. Parti con obiettivi indicativi di 60 fps su desktop adeguato e almeno 30 stabili sul telefono di riferimento. Riporta dispositivo, browser, risoluzione e condizioni. Un viewport emulato prova il layout. Per frequenza e temperatura su telefono serve una misura sull'hardware reale.

Carica per scena e anticipa le risorse probabili senza scaricare tutta la campagna. Riusa materiali e geometrie dove conviene. Limita la densità di rendering indipendentemente dalla risoluzione delle tavole. Rilascia texture, risorse GPU, listener e nodi audio non più utilizzati. Cerca duplicazioni del ciclo di rendering dopo rientri. Riduci per primi riflessi, ombre costose, particelle e risoluzione degli effetti. Conserva nitidezza dei testi, contrasto delle unità e precisione del tocco.

## 14. Quando puoi dichiarare concluso il lavoro

Per ogni funzione verifica il percorso normale, un errore plausibile e il recupero. Al termine di un gruppo di interventi esegui i comandi pertinenti di build, controlli statici e test già presenti. Aggiungi test mirati per regressioni che potrebbero ricomparire. Non indebolire le verifiche per ottenere un risultato verde. Se una dipendenza esterna manca, distingui la simulazione dal test completo.

Apri il gioco nel browser se disponibile. Usa l'automazione presente per percorrere la UI e raccogliere errori console, richieste fallite e screenshot. Osserva le immagini. Per valutare movimento e audio usa anche una breve registrazione o una prova diretta quando possibile. Confronta prima e dopo sullo stesso stato e sulla stessa camera. Se non puoi vedere o ascoltare il risultato, conserva la prova da eseguire e non dichiarare l'approvazione estetica.

Continua finché esistono requisiti confermati su cui puoi ancora intervenire. Il piano, il primo commit, una scena riuscita, i test verdi di un singolo modulo e la fine di una fase non sono motivi per chiudere. Se un sistema rimane bloccato, passa al successivo. Non espandere all'infinito il perimetro con idee nuove. Usa il tempo per chiudere i problemi osservati e verificare il gioco previsto.

Termina quando hai completato e verificato il perimetro confermato oppure rimangono soltanto dipendenze esterne, decisioni dell'autore o limiti effettivi della sessione. Mantieni il registro aggiornato durante il lavoro perché il limite potrebbe arrivare senza preavviso. Non avviare processi che si rilanciano indefinitamente. Alla ripresa, usa lo stesso mandato e la prima prova ancora aperta.

Alla consegna indica prima cosa può provare Pietro e con quali passaggi. Riporta cambiamenti osservabili, test eseguiti, eventuali regressioni residue, differenze tra PC e telefono, evidenze, materiali mancanti e prossima operazione precisa. Per ogni blocco spiega quale dato, file o decisione lo risolverebbe. Distingui sempre implementato, verificato tecnicamente e approvato artisticamente.

## Appendice A | Schermate da confrontare con il progetto

Per ciascuna cerca l'equivalente nel gioco, anche se incorporato in un'altra schermata. Verifica ingresso, uscita, azione principale, stato vuoto, errore e ripresa. Questi nomi provengono dal brief degli asset. Implementa i requisiti confermati dal design corrente, evitando di introdurre schermate duplicate.

- **S1** Entra con un codice. 
- **S2** Scegli chi sei, per chi rientra da un altro telefono. 
- **S3** Carica un salvataggio. 
- **S4** Impostazioni e suoni. 
- **S5** Narratore: impostazioni e campo per scrivere. 
- **S6** Tutorial, tre passi. 
- **S7** Inventario e confronto tra due oggetti. 
- **S8** Libro degli incantesimi. 
- **S9** Scheda del nemico. 
- **S10** Mercante e banco di Aldrenn. 
- **S11** Fucina. 
- **S12** Tempio. 
- **S13** Voto del gruppo. 
- **S14** Bottino dopo lo scontro. 
- **S15** Reperto trovato. 
- **S16** Dialogo con una persona. 
- **S17** Morte di un personaggio. 
- **S18** Connessione persa. 
- **S19** Mappa della discesa. 
- **S20** Epilogo e riepilogo della campagna.

## Appendice B | Inquadrature narrative richieste per i capitoli 1–3

Questa lista descrive l'intenzione delle tavole. Verifica cosa è davvero presente e a quale nodo della storia corrisponde. Non dedurre la sequenza delle scelte dall'ordine numerico. Quando mancano file, mantieni i riferimenti e indica quale composizione serve per chiudere il lavoro.

1. scena_c01_sala.png - Una sala privata di legno quasi nero, in una casa ricca e troppo pulita. Vista dalla porta verso il fondo. Lungo tavolo spostato verso la parete di fondo, con una borsa di monete nuove e un foglio. Camino dove brucia un blocco di lumite grigia: la luce fredda viene da lì. Accento rosso: il sigillo di cera sul foglio.

2. scena_c01_anticipo.png - Esterno, notte. Una larga scalinata cittadina, pulitissima, vista dal basso verso l'alto. Lampioni con una scheggia grigia nel vetro. Tutte le finestre sono chiuse. Una scaletta da lampionaio appoggiata a un lampione. Accento rosso: uno straccio sulla scaletta.

3. scena_c01_lampade.png - Esterno, notte. Piazzetta cieca in fondo al quartiere. A destra del centro una porta bassa senza stemma, socchiusa, con vapore caldo che esce. Lampioni in fila che portano alla porta. Un cane scuro seduto, piccolo e lontano sulla sinistra: è l'unico essere vivo.

4. scena_c01_scale.png - Interno. Una scala di pietra che scende girando, vista da un pianerottolo largo che riempie tutto il primo piano. Accanto ai gradini un pozzo con la catena e il braccio di una gru, con un carico appeso. Candele appena spente, il fumo sale ancora. Una lanterna accesa a destra che illumina un tratto di muro vuoto.

5. scena_c01_cantine.png - Una cantina larga e bassa, a volte, vista di fronte. File di ganci vuoti pendono dalle travi. Pavimento lavato, ancora umido, con macchie scure vecchie nella calce. In fondo a destra un tavolo con una cassa di legno scuro sigillata in cera nera.

6. scena_c01_cassa.png - Vicino al tavolo della cantina, da un angolo opposto al numero 5. La cassa è aperta: dentro, in un vuoto grande quanto una mano, una scheggia di lumite bianca con un foro al centro. È la sola luce. Scaglie di cera nera a terra. Il tavolo sta a destra, il pavimento resta libero davanti.

7. scena_c01_risalita.png - In cima alla scala, guardando verso la porta che dà nella sala. Si vedono gli ultimi gradini, la porta aperta a metà, la luce fredda della sala che taglia il pavimento. Sul muro una lunga ombra umana un po' troppo alta, senza nessuno che la faccia.

8. scena_c01_scolo.png - Un condotto di scolo in pietra, alto abbastanza per stare in piedi, con un dito d'acqua ferma sul fondo. A sinistra una grata aperta. Lungo la parete di destra, fessure da cui entrano lame di luce. Graffi sulla pietra in fondo, come nomi raschiati via: segni illeggibili.

9. scena_c01_travi.png - La cantina al buio, camera un po' bassa che guarda verso le travi. I ganci oscillano. Una sola lanterna appesa a destra. Sopra le travi, appena accennata, una sagoma lunga e magra che sta ferma: si capisce che c'è qualcosa, non che cosa.

10. scena_c02_cella.png - Una cella piccola di pietra, vista dalla porta. Una finestrella alta con una lama di luce pallida. Al centro del pavimento solo i segni di una sedia pesante: la sedia NON c'è, è disegnata insieme al personaggio. A terra sette dita di cera in fila.

11. scena_c02_ferri.png - La stessa cella dalla parete opposta. A destra un tavolo da lavoro con un martelletto da calzolaio, tenaglie lunghe e un registro aperto dalle righe illeggibili. Sacchi impilati nell'ombra a sinistra, addossati al muro. Tutto pulito, ordinato, da ufficio.

12. scena_c02_diario.png - La stessa cella, da un angolo, luce di lanterna. A destra uno sgabello con un diario di cuoio scuro che ha un buco bruciato a forma di scheggia. Accento rosso: il nastro del diario.

13. scena_c02_ultime.png - La stessa cella, più tardi. La lama di luce si è spostata e tocca solo il pavimento vuoto. Polvere sospesa, silenzio, grande spazio nero intorno. Nessun oggetto in evidenza.

14. scena_c02_uscita.png - Una svolta di scale di pietra vista dal pianerottolo. Una lanterna di lumite posata su una mensola a destra. Cenere sottile sul pavimento, con impronte.

15. scena_c02_tenda.png - La cella vista da dietro una pesante tenda di cuoio aperta di una spanna. La tenda sta ai due lati, nel terzo esterno a sinistra e a destra. Nel mezzo si vede la porta con la luce che entra.

16. scena_c02_molo.png - Esterno, notte e nebbia. Un molo di legno deserto, visto lungo la sua lunghezza. A destra una bitta con una corda che finisce nell'acqua nera. A sinistra una porta di servizio chiusa.

17. scena_c03_porto.png - Un porto impossibile: la banchina di pietra guarda una parete d'acqua nera, verticale come una scogliera. Navi piccole e scure appese a enormi catene che scendono nel vuoto. Nebbia. È il luogo più grandioso dei tre capitoli.

18. scena_c03_taverna.png - Una taverna di porto bassa, di assi e corda, vista dall'ingresso. Pentola sul fuoco, un tavolo a destra con una borsa medica aperta e una corda piena di nodi diversi. Panche vuote.

19. scena_c03_aldous.png - La stessa taverna dal bancone verso la porta spalancata: fuori nebbia chiara, che fa la luce. Su una trave a destra una vecchia corda da scalata, tagliata di netto.

20. scena_c03_lumite.png - La stessa taverna, notte fonda, da un angolo. Un solo braciere quasi spento a sinistra, contro il muro. Su un tavolo a destra un frammento di lumite grigia grande come una prugna, che illumina il legno.

21. scena_c03_notte.png - Il dormitorio sopra la taverna. Giacigli lungo le pareti, una finestra larga in fondo con la nebbia che sale sul vetro. Fuori, una catena tesa.

22. scena_c03_reti.png - Un magazzino di reti da pesca, mezzo allagato: un palmo d'acqua sul pavimento, riflessi. Reti appese come tende. A destra una grande porta con la sbarra. Tra le reti in fondo, appena accennata, una forma che non è una rete.

## Avvio immediato

Recupera la 013 o un checkpoint successivo verificabile, confrontalo con GitHub, integra senza perdere lavoro, esegui i test e registra lo stato effettivo. Avvia la revisione 3D di Haldrim nella build reale, confronta prima/dopo, verifica le regressioni e continua autonomamente sugli altri strati e sui sistemi ancora aperti. Mantieni CLAUDE.md e il registro di avanzamento aggiornati. Non attendere un nuovo «continua» dopo ogni commit. Chiedi all'autore solo accessi o file indispensabili, decisioni di canone non risolvibili o autorizzazioni per interventi rischiosi. Coordina eventuali agenti paralleli attraverso branch e commit verificati.
