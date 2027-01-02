> Documento storico. Lo stato di oggi è in `docs/BARATRO-STATO.md`.

# IL BARATRO 2.0 | Checkpoint cloud 004 del 31 dicembre 2026

Catalogo integrato di 35 armi base, 12 difese e 48 incantesimi. Conservate 13 classi e 21 razze. Il checkpoint 004 aggiunge la correzione dello scorrimento per le WebView prive di inset e un minimo di 48 px sul comando di crescita. La distribuzione giocabile contiene un accesso diretto alla campagna locale.

Base f19d6f630829192aa07ec1b4bdb923654ca65e10. Per la ripresa valgono PER-CLAUDE.md e il rapporto del 004. Il registro sotto riguarda soltanto la vecchia copia acae88e. I suoi conteggi e le prove Chrome non attestano la verifica cloud.

Il catalogo 5e del ramo passa da 32 a 35 armi, da 10 a 12 difese e da 45 a 48 magie. Restano 21 razze e 13 classi. Le nuove preparazioni richiedono il capitolo. La spedizione protegge i dati incompatibili e torna al profilo di partenza. Il Codice non conferisce vantaggi alle campagne successive.

---

# IL BARATRO 2.0 — Registro di sviluppo autonomo
31 dicembre 2026. Copia di lavoro baratro, derivata da acae88e con aggiunte locali. Non sovrascrivere con dnd5e-merge remoto. Il ramo remoto è divergente. Nessun deploy. Confrontare prima di integrare. Sviluppo persistente. Dopo ogni verifica aggiorna il registro e continua subito senza aspettare la cadenza oraria. Il laboratorio orario serve solo per ripresa. Non considerare implementati i documenti o gli esperimenti isolati.

## Direzione approvata
Campagna a percorsi variabili, forgia/alchimia/rune/cucina, classi iniziali con multiclasse, corruzione con conseguenze, Codice senza bonus statistici, famigli/evocazioni/PNG, campagna e spedizioni brevi, catalogo progressivo. Conservare Versus, gioco da 1 a 5, PC e telefono solo landscape 844×390, touch 48px. Vedi docs/superpowers/plans/2026-12-30-espansioni.md. Non attivare servizi a pagamento.

## B5.1–2 • Primo caso realizzato
js/campagna.js, js/ui.js, index.html, test/crepa.test.js. Campagna v2 con ?campagna=v2&ui=aaa&locale. In c01_scale chiedere il nome, superare la prova, sfiorare la crepa prima di Avanti. Osservazione per origine, condivisione facoltativa dal diario, richiamo in c24_maschera. I testi personali sono distinti a livello UI, non segreti crittografici. 831 test passati. Prova locale Chrome con stato predisposto nel risultato della scena, non partita reale fra cinque dispositivi.

## Coda operativa
1. B5.3. Sviluppare un enigma facoltativo integrato in una stanza verificata della storia v2. Usare i sei background, una soluzione per solitario senza classe obbligatoria e una cooperativa. Non bloccare storia né tutorial. Azioni validate dall’host, niente duplicazioni, ricarica e fallback. Verificare anche la raggiungibilità dalla home di v2 senza rompere i vecchi salvataggi.
2. Allineare B0-B3 con orchestrazione/revisione/PIANO-BOTTINO-01.md e il documento Google 1T2NlgONRVhwK6uhLgRzccAfr7xjx0J8OQmUGrxAyKyQ. La patch è proposta e non applicata. Preservare SP.PRONTE, priorità boss e coda, portare le regole mancanti con dipendenze verificate. Non forzare armiComplete. Testare separatamente il bottino, il bivio e le quattro ricette al campo.
3. B4.1 confrontare classiDi e livClasse sul remoto, integrare multiclasse e migrazione. B4.2 patti con prezzo visibile e conseguenze. B4.3 compagni controllati nel turno del proprietario. Ogni blocco va scomposto in incrementi con test e interfaccia.
4. B6–B13 bestiario, specializzazioni, cataloghi con fonti reali, economia, ferite, spedizioni, Codice, multiplayer, accessibilità e bilanciamento. B14 consegna tecnica e prompt Claude. Non imporre quote numeriche non approvate. Correggere regressioni prima di proseguire.


## B1 • Spareggio integrato nella copia locale
js/campagna.js e test/bottino.test.js. Con armi attive, 32 semi su tre eroi hanno dato 13 Ultima Consegna, 11 Argano, 8 Debito Breve. Prima 32 Ultima Consegna. Verificati ricarica, cap, boss, priorità strato e compatibilità storica senza seme. Suite 834/834. Nella base locale le speciali restano dietro armiAccese, in prova con ?armi=1. Resta il confronto con SP.PRONTE remoto. Non ripetere lo spareggio. Proseguire con enigma e integrazione delle ricette.

## 31 dicembre • B2, B3, B5.3 integrati e verificati
Alla fine di c01_risalita in v2, due vie. Via alta 4 Vita temporanea oppure grata con contrappeso e voto comune. Rame prima, ferro secondo, osso terzo. Il ferro assegna una scaglia a testa, gli altri esiti lasciano proseguire senza premio. Cerca lumite conferisce anche una scaglia. Ricette in js/campo5e.js consumano una scaglia e una notte, controlli capitolo, proprietario, azioni duplicate. Inserito accesso Campagna locale · Haldrim dalla home precedente. Non cambiare salvataggi legacy. test/scaglie.test.js, suite 842/842. Chrome headless ../browser-via.cjs prova ingresso, poi salvataggio predisposto a fine c01, grata, voto, runa a 844×390 e 1440×900. Comandi ricette 48px. Prova multiplayer simulata 1,3,5, non rete reale.
Proseguire B4.1 confrontando con remoto, prima di ogni porting verificare dipendenze e preservare la copia. B1 integrazione grafica parziale ancora aperta, non forzare flag. Non ripetere i lotti sopra.

## 31 dicembre • B4.1 e B4.2
Multiclasse già funzionante con classiDi/livClasse e forza compensata. Non duplicare. Corretta crescita in terza classe da importazione o vecchio salvataggio, blocco al 20, anteprima in scheda tramite SQ.anteprimaCrescita in js/rules.js. Provata scelta Ladro→Mago ai due formati con ../browser-crescita.cjs.
Patto del guardiano al campo (js/campo5e.js, js/campagna.js, js/ui.js). Consuma la notte, 12 + 2 per fascia da 20 di Debito, perdita 2 + fascia di Sanità, 8 Vita temporanea e iniziativa al primo scontro. Purifica consuma scaglia e notte per −8 Debito. Proprietario, limiti, scadenza, ripristino JSON e doppio invio testati. ../browser-patti.cjs, conferma a 844×390 e 1440×900. Suite 847/847 passati. Valori proposti da bilanciare.
Prossimo B4.3. Verificare js/content/bivi_v2.js, alleatoIn e js/scontro5e-live.js, già presenti PNG controllati dal gioco. Aggiungere famiglio ed evocazione realmente utilizzabili in campagna. Poi audit obiettivi e consegna Claude.

## Consegna locale 2.0 | Stato aggiornato

Questo riepilogo sostituisce le indicazioni di ripresa precedenti. Le otto decisioni approvate sono integrate nella copia locale. La coda storica indica anche idee per ampliamenti futuri. La versione Desktop e il ramo remoto restano separati.

- Catalogo 5e di base passato da 16 a 22 armi, da 10 a 12 difese e da 41 a 44 incantesimi. Confermate 13 classi e 9 razze nel registro base. Acquisto e calcolo della difesa verificati. Le speciali restano soggette ai flag esistenti.
- B4.3. Gatto di nebbia persistente nella campagna, +2 a Indagare e Percezione nelle scene. Eco autonoma nei primi tre round, svanisce se il proprietario cade. Priorità al PNG alleato se manca spazio. Aldous reclutabile in c03. Test in test/legami.test.js con gruppi da 1, 3 e 5.
- Campo. Infuso di corteccia per il gruppo in piedi, 4 Vita e 2 Sanità entro i massimi. Carta della vena doppia valida per la prossima ricerca riuscita di lumite. Niente cumulo. La sutura conserva la protezione più alta già attiva. Prove in test/scaglie.test.js e scripts/verifica-campo.cjs.
- Codice nel Diario v2. js/codice5e.js conserva solo sette possibili identificatori di scoperte nello spazio del profilo. Nessun bonus tra campagne. Stato precedente, dati anomali e seconda campagna verificati.
- Spedizione breve in solitaria dalle home e da spedizione.html. Stato autonomo, 576 combinazioni verificate con attacco base fino all’esito entro sei turni.
- Verifica finale locale. 856 test superati, nessuno saltato. Controllo contenuti su 203 scene e 223 prove, zero errori e 58 avvisi identici alla base acae88e. Comprendono 42 scontri inevitabili e 12 scelte con requisiti per tutte le opzioni. Resta da valutare la frequenza di Persuasione.
- Chrome senza interfaccia a 1440×900 e 844×390. Ingresso, grata, runa, infuso, carta, gatto, Eco, patto, crescita, crepa e Codice tra campagne. Spedizione completata con ricarica e ritorno del focus dopo Escape. Per i limiti e il passaggio al ramo divergente leggere docs/PER-CLAUDE.md.
