> Copia della Game Design Bible v0.1 data da Pietro il 2 gennaio 2027. **Riferimento provvisorio del canone** finché non arriva la versione aggiornata. Tolti solo collegamenti privati e percorsi del PC; il testo non è stato cambiato.

# IL BARATRO — Game Design Bible v0.1

2 gennaio 2027 · Consolidamento documentale preliminare · NON è una certificazione del codice.

## 0. Autorità, metodo e limiti
Questo documento conserva integralmente le fonti recuperate in appendice, ma non le rende tutte automaticamente canoniche. Le decisioni esplicite più recenti di Pietro prevalgono sulle fonti storiche; il codice prova l'implementazione, non l'approvazione creativa. Le proposte di agenti non sono decisioni approvate. In caso di conflitto registrare fonte, data, decisione e impatto; non inventare. La chat «Integrare Case della Follia» è stata recuperata per estratti, non integralmente. Non è disponibile il ragionamento interno di Astra: si ricostruiscono solo motivazioni e decisioni espresse. Il masterplan specifico successivo al 29 dicembre e gli ZIP cloud devono ancora essere recuperati e confrontati.

## 1. Identità e pilastri
- RPG tattico cooperativo in italiano, browser, 1–5 giocatori, PC e telefono solo landscape. Campagna di 24 capitoli e 12 strati; storia, scontri, crescita, accampamento. La sfida di carte separata è presente nella specifica storica: verificare perimetro corrente.
- D&D 5e rimane la base della costruzione e progressione del personaggio; Case della Follia ispira esplorazione e tensione cooperativa, non sostituisce il sistema.
- Aldrenn, Concilio Ornath, Ceneri, Taglio, lumite fatta di nomi dei morti, Cancello d'Ossa; Caldrith Venn/Nyarlathotep. Orrore umano (1–4), cultuale (5–8), cosmico (9–12). Tema: speranza amara, peso, memoria e identità.
- Sanità e Stigmi sostituiscono la vecchia risorsa Eco; non eliminare occorrenze narrative o nomi propri.

## 2. Integrazione Case della Follia — decisioni recuperate del 29 dicembre
**Richiesta esplicita:** studiare integralmente il gioco di riferimento, adattarne i principi senza copiarlo né stravolgere IL BARATRO. Dare priorità a creazione stile D&D, scheda individuale, bilanciamento, livelli, statistiche investibili, albero abilità ed equipaggiamento potenziabile. Non adottare personaggi statici.

**Proposta Astra recuperata, non attestata come approvata in ogni dettaglio:** scala unica esplorazione/combattimento, zone grandi; cantine di Haldrim come prototipo di 10 spazi, 6 stanze, 5 porte e passaggio segreto. Movimento, ricerca, interazione, spinta, barricate, incendio, oscurità, elusione, scambio, furto, enigmi, ferite, Sanità/follia, eventi e mostri. Prototipo isolato riportato 8/8 test, non integrato al momento del resoconto. Verificare eventuale integrazione successiva.

**Riferimenti di regolamento discussi, non automaticamente regole del Baratro:** ordine investigatori scelto dal gruppo, in assenza di accordo decide un investigatore casuale; follia non esclude dalla scelta. Padre Mateo: azione di concentrazione una volta per round, gittata 3, senza attraversare muri/porte (da verificare sul regolamento originale prima di adattare). Non importare nomi, carte o testi del gioco di riferimento.

**Razionale ricostruito:** evitare separazione artificiale fra esplorazione e combattimento; far emergere pericolo e cooperazione dall'ambiente e dalle decisioni, conservando identità, build e crescita individuale. Non trasformare questa ricostruzione in una regola numerica non approvata.

## 3. Stato e versioni
- 012 — Medaglioni: ultimo checkpoint completato secondo Pietro. Resoconto precedente: 2.121 test, 0 errori contenuti, 13 carte spedizione, 3 evocazioni riconoscibili; non verificato direttamente sui file.
- 013: NON completata secondo Pietro; nessuno ZIP 013 da richiedere come prerequisito.
- f19d6f630829192aa07ec1b4bdb923654ca65e10: riferimento GitHub storico del 31 dicembre, non identificatore certificato della 012. Vedi appendice compatibilità.
- Claude prosegue sul repository https://github.com/listenupier/lo-squarcio. Non assumere che il remoto contenga i checkpoint privati. Recuperare ZIP 012, confrontare branch e commit, inventariare differenze e testare prima di integrare. Nessuna modifica al repository in questa fase documentale.
- Espansione 21 razze/15 classi: proposta, non attestata come completa. Ecomante riportato giocabile; due strade al livello 3 riportate. Oracolo/Inquisitore proposte. Baseline storica 9 razze/12 classi, 6 origini, livelli 1–20; verificare registri correnti.

## 4. Priorità grafica autorizzata il 2 gennaio
Mappe più grandi, belle, realmente tridimensionali, luci migliori e atmosfera dark fantasy. Conservare geografia e topologia tattica; distinguere estensione visiva da numero di caselle, non alterare il bilanciamento senza test. Haldrim come vertical slice, poi estendere ai dodici strati differenziati secondo appendice. Geometria volumetrica, dislivelli, materiali coerenti, ombre di contatto, luci motivate da sorgenti, contrasto caldo/freddo, nebbia con profondità, leggibilità dei personaggi e percorsi. Evitare buio uniforme, bloom gratuito e griglia dominante. Camera e zoom da collaudare, non sostituire arbitrariamente i vincoli storici. PC 1440×900 e telefono landscape 844×390, touch ≥48pt, safe area, qualità scalabile. Confronti prima/dopo e prove reali; non considerare screenshot o test unitari prova sufficiente di giocabilità.

## 5. Registro di verifica per Astra
| Area | Evidenza attuale | Verifica necessaria |
|---|---|---|
| Lore e finali | Documenti originali in appendice | Confrontare con dati campagna correnti |
| D&D e crescita | Specifica storica e richiesta 29/12 | Registri, formule, livelli, alberi, equipaggiamento |
| Esplorazione e follia | Proposta e prototipo riportati | Masterplan del 29/12, codice e prove |
| Checkpoint 001–012 | Ultimo numero confermato dall'autore | Recuperare manifest, diff, test per ogni checkpoint |
| Mappe e asset | Direzione e inventario in appendice | Verificare file effettivi, licenze, integrazione e resa |
| Multiplayer/salvataggi | Mandato originale | Prove 1–5 giocatori, riconnessione, migrazioni |

## 6. Protocollo di ripresa
Recuperare trascrizione completa della chat originale e masterplan effettivo, indicizzare decisioni con data e fonte, separare canonico/proposto/implementato/testato. Costruire matrice requisito → file/simbolo → test → esito. Verificare il lavoro di Claude su branch separato prima di integrare; nessun force push. Aggiornare questa Bibbia e CLAUDE.md/AGENTS.md senza duplicazioni. Poi implementare in ordine di dipendenze, non in ordine arbitrario di appendice. Chiedere a Pietro solo conflitti canonici, accessi mancanti o decisioni creative fondamentali. Nessuna spesa o pubblicazione non autorizzata.

## 7. Fonti integrali conservate
Le appendici sono riproduzioni documentali storiche, non istruzioni da eseguire alla lettera in caso di conflitto. Le richieste di produzione asset e di fermarsi a singoli lotti appartengono al loro contesto originale. Le fonti più recenti prevalgono.


---

# Appendice A — Direzione artistica e specifica originale

Fonte: `Testo incollato.txt`

IL BARATRO - DOCUMENTO DI DIREZIONE ARTISTICA E PRODUZIONE
Questo documento sostituisce tutte le istruzioni precedenti. Leggilo per intero prima di iniziare.

==================================================
1. IL TUO RUOLO
==================================================
Sei l'art director e il UI designer del videogioco IL BARATRO. Progetti l'aspetto di tutto il gioco e produci riferimenti e asset pronti all'uso.
Il codice, il funzionamento e le animazioni li fa un'altra persona, che ricostruirà le tue schermate in HTML, CSS e 3D. Quindi: niente prototipi HTML. Dammi immagini belle, coerenti e facili da smontare e animare.

Hai due riferimenti:
- la TAVOLA DI STILE che ti ho dato all'inizio (home, scontro, scheda di Borin, telefono): è la legge per colori, luce, volti, caratteri e atmosfera;
- la HOME già fatta: è approvata. Tutto il resto deve sembrare dello stesso gioco.
Il logo è definitivo: si riproduce identico, mai ridisegnato.
Se non vedi più una di queste immagini, chiedimela prima di cominciare. È l'unica domanda che puoi farmi.

==================================================
2. IL GIOCO IN BREVE
==================================================
Gioco di ruolo dark fantasy in italiano con regole D&D 5e. Si gioca nel browser, da PC e da telefono, da soli o fino a 5 amici, ognuno dal proprio schermo. Una campagna dura più serate.
Si alternano:
- STORIA: illustrazione, testo in seconda persona, scelte che pesano, prove con il dado a 20 facce;
- SCONTRI: combattimento a turni su una griglia quadrata;
- ACCAMPAMENTO: riposo, crescita, dialoghi, preparazione;
- SFIDA TRA AMICI: modalità separata, un gioco di carte competitivo.
Chi gioca può non sapere nulla di D&D. L'interfaccia deve far capire subito tre cose: di chi è il turno, cosa posso fare, cosa è appena successo.

Emozione da dare: vertigine, silenzio, peso, malinconia. Persone piccole davanti a qualcosa di enorme. Non eroismo, non caos.

==================================================
3. IL MONDO
==================================================
ALDRENN è una città ricca e ordinata sull'orlo di una voragine. È bianca, pulita, illuminata. Brucia la LUMITE, un cristallo pallido, in lampade, templi e forni. Quasi nessuno sa la verità: la lumite è fatta dei nomi dei morti. Quando un nome brucia, tutti dimenticano quella persona.
Il CONCILIO ORNATH governa e lo sa. I CENERI, i suoi inquisitori, fanno sparire chi chiede. I santi della città sono Santa Ilvane, San Brond e San Hael.
Il TAGLIO è la condanna: si viene calati nella voragine. I giocatori sono condannati. Dal fondo qualcuno chiama i loro nomi.
La voragine ha 12 STRATI. Scendendo l'orrore cambia:
- strati 1-4, umano: avidità, lavoro, torture, burocrazia;
- strati 5-8, culti: riti, corpi cambiati, fedeli;
- strati 9-12, cosmico: spazi impossibili, dèi antichi.
Sotto tutto dorme VHAAL-MORN, un corpo immenso tenuto addormentato dai nomi. È il sigillo di un varco, il CANCELLO D'OSSA.
Il nemico è CALDRITH VENN, mercante elegante con un sorriso che non cambia mai. In realtà è Nyarlathotep.
Tema: contiamo qualcosa? Risposta: speranza amara.

Persone della storia:
- Caldrith Venn: mezza età, cappotto semplice e perfetto, sorriso immobile, un'ombra appena sbagliata.
- Maestra Ysolde Marrenth: anziana archivista, dita macchiate d'inchiostro, sguardo fermo e gentile.
- Aldric Vael: capitano ambiguo della Compagnia Grigia, elegante e consumato.
- Ilwen Marr: cordaia e medica, pratica, mani segnate dalle corde.
- Aldous Marr: suo padre, vecchia guida, porta una colpa.
- Maelis Ornavane: consigliera del Concilio, composta, sembra onesta.
- Ysmera Tolle: cartografa cieca, può aiutare o tradire.
- Un Cenere: inquisitore in grigio, maschera chiara e liscia, lanterna di lumite.

==================================================
4. COME SI GIOCA, E COSA DEVE MOSTRARE L'INTERFACCIA
==================================================
IL PERSONAGGIO
- 9 razze: Umano, Nano, Elfo, Halfling, Tiefling, Mezzorco, Gnomo, Dragonide, Mezzelfo.
- 12 classi: Guerriero, Barbaro, Ladro, Ranger, Chierico, Paladino, Mago, Stregone, Warlock, Druido, Monaco, Bardo.
- 6 origini: Archivista di Velmar, Cacciatore Ghorun, Chirurgo Sethis, Esule Iluen, Sangue Morrel, Predone Drakan.
- 6 caratteristiche: Forza, Destrezza, Costituzione, Intelligenza, Saggezza, Carisma. Livelli da 1 a 20.
- Vita, Classe armatura, Sanità (da 0 a 100: l'orrore la consuma, se è bassa arriva la follia), Stigmi (mutazioni permanenti), Lumite (la moneta, fatta di nomi).
- Armi, armatura, zaino, magie e reperti: se ne indossano al massimo 3.

LO SCONTRO
- Griglia quadrata, circa 10x8 caselle, vista a tre quarti dall'alto con telecamera fissa.
- A turno: Passi (caselle da percorrere), 1 Azione, a volte 1 Azione bonus.
- Azioni: Attacca, Scatto, Disimpegno, Schivata, poteri e magie della classe. Altre azioni: Afferra, Spingi via, Butta a terra, Aiuta, Nascondi, Prepara. Poi Fine turno.
- Le caselle raggiungibili si schiariscono color osso. Il bersaglio possibile ha un segno rosso. Le zone non ancora viste sono nel buio.
- Primo tocco: anteprima. Secondo tocco: azione.
- Servono anche: ordine dei turni, vita del gruppo, scheda rapida del nemico toccato, condizioni attive, cronaca breve, numeri di danno, tiro del dado.
- Fino a 5 eroi, 7 nemici e qualche alleato.

LA STORIA
- Una scena: luogo, illustrazione, testo breve, da 2 a 4 scelte. Alcune chiedono una prova, per esempio «Prova di Saggezza».
- In gruppo si vota: si deve vedere chi ha scelto cosa.
- Facoltativo: un narratore a cui il giocatore scrive liberamente cosa fa. Serve un campo di testo elegante.

ACCAMPAMENTO: dopo ogni capitolo il gruppo riposa, parla, sceglie poteri, impara magie. Ogni tanto si risale ad Aldrenn, con tempio e fucina.
DIARIO: capitoli vissuti, scelte fatte, persone incontrate, registro dei nomi cancellati.
LOBBY: un codice da dare agli amici, posti occupati e vuoti, chi è pronto.

SFIDA TRA AMICI: gioco di carte da 2 a 6 giocatori, tono crudele e ironico, originale. Ognuno scende di 12 strati. Si pesca una creatura e si confrontano le forze con un dado. Gli altri possono aiutare o sabotare entro 12 secondi. Vince chi abbatte il Guardiano all'ultimo strato.

==================================================
5. LO STILE
==================================================
PITTURA: digitale, scura, realistica, pennellata visibile, grana leggera. Volti veri, imperfetti, stanchi. Luce fredda e radente dall'alto. Nebbia, polvere, pioggia sottile. Architetture enormi, figure minuscole. Un solo punto di luce per immagine.
COLORI:
- nero caldo #0B0A09: base di tutto;
- grigi di pietra, caldi e spenti;
- osso #E4DAC2: testi, linee, icone, luce;
- rosso sangue spento #8E2A2A, scuro #682020: unico accento. Significa solo selezione, vita, nemico o pericolo.
La lumite è bianco osso.
INTERFACCIA: testi direttamente sul nero o sulla nebbia. Linee sottili color osso, consumate. Molto vuoto. Pochi elementi grandi. Il pulsante principale è una pennellata rossa obliqua, dipinta, dai bordi rovinati. I pannelli, quando servono davvero, sono ombra e sfumatura, non scatole.
CARATTERI: serif antico elegante per nomi e titoli, corsivo per azioni e citazioni, maiuscoletto per etichette. Usa un solo font gratuito in tutto il gioco, il più vicino alla tavola, e scrivimi il nome. Non Georgia.
COMPOSIZIONE: una sola idea forte per schermata. Asimmetria. L'illustrazione entra nell'interfaccia, non sta in un riquadro.

VIETATO: oro, ottone, giallo, arancione, blu, viola, verde acceso, cornici fantasy decorate, pergamena, rune, gemme, teschi decorativi, riflessi metallici, plastica, stile anime, pose da eroe, armature sexy, bambini, sangue esplicito, torture in scena, firme, loghi inventati, somiglianze con personaggi di altri giochi, film o manga.

==================================================
6. LIBERTÀ CREATIVA
==================================================
Non copiare la Home su ogni schermata. Ogni schermata deve avere una composizione propria, adatta a ciò che si fa lì, ma con stessi colori, caratteri, linee e pulsanti.
Puoi inventare elementi di interfaccia nuovi se rendono il gioco più chiaro o più forte: transizioni, indicatori, modi diversi di mostrare la Sanità, l'ordine dei turni, la discesa tra gli strati. Regole:
- devono servire al giocatore, non decorare;
- devono funzionare anche col dito su un telefono;
- non aggiungere regole di gioco o funzioni che non sono in questo documento;
- spiega ogni idea nuova in una riga nel LEGGIMI.
Idee da esplorare: la Sanità bassa che consuma i bordi dello schermo; i nomi cancellati che svaniscono dal diario; la profondità raggiunta mostrata come una discesa verticale.

==================================================
7. COME CONSEGNARE
==================================================
Ogni risposta è un pacchetto completo in uno zip, chiamato con numero e nome, per esempio 02-scontro.zip.

reference/pc.png: schermata completa 16:9.
reference/telefono.png: schermata completa 9:16.
Schermate a tutta immagine, viste di fronte. Mai dentro un monitor o un telefono disegnato.
assets/: tutti i pezzi, ognuno in un file separato, a piena risoluzione.
LEGGIMI.txt: elenco dei file, posizione dei livelli, font usato, movimento che immagini per ogni pezzo.

REGOLE DEGLI ASSET
- Nessun testo, salvo il logo.
- Trasparenza vera. Mai la scacchiera finta.
- Personaggi, pedine e oggetti interi, mai tagliati.
- Sfondi a livelli: primo piano, piano medio, fondale. Il fondale è completo, senza buchi dietro gli altri livelli.
- Versione orizzontale e verticale di ogni sfondo a tutto schermo.
- Mappe senza griglia, senza pedine, con il pavimento piano e libero. Le rovine solo ai margini e su un livello separato.
- Icone in SVG, stesso spessore, leggibili a 24 pixel.
- Pulsanti: normale, selezionato, premuto, disattivato.
- Nomi dei file in minuscolo, senza spazi né accenti: eroe-borin-busto.png, eroe-borin-mappa.png, nemico-harkul-mappa.png.

TELEFONO: comandi in basso, a portata di pollice, alti almeno 48 punti. Niente testo minuscolo. Lo sfondo dietro ai testi va scurito.

CONTROLLO PRIMA DI CONSEGNARE: volti identici alla Home; nessun colore vietato; testi italiani corretti e non sovrapposti; asset uguali alla schermata; trasparenza vera; niente firme. Se qualcosa non passa, rifallo.

==================================================
8. TUTTO QUELLO CHE DEVI CREARE, IN ORDINE
==================================================
Eroi di esempio, sempre con i volti della Home:
Borin, Nano Guerriero, vita 14/14, armatura 18. Maren, Umano Chierico, 12/12, 15. Pip, Halfling Ladro, 11/11, 14. Lyra, Elfo Mago, 10/10, 12.

01 HOME: già fatta.

02 SCONTRO
Testi: «Giro 1», «Tocca a Borin», «Passi 6», «Azione», le azioni, «Fine turno», cronaca di due righe. Borin è evidenziato e tutti e 4 gli eroi sono sulla mappa. Sul telefono anche una seconda schermata con i poteri aperti.
Asset: campo di Haldrim vuoto e rovine separate; i 4 eroi e i nemici Harkul, Veyrn, Sodd a figura intera, visti a tre quarti dall'alto; volti piccoli; icone delle azioni; anello osso, anello rosso, casella raggiungibile, casella bersaglio.
Effetti trasparenti: fendente, impatto, scudo, cura, magia pallida, polvere, ombra a terra.

03 STORIA E DADO
Titolo «Haldrim», testo in seconda persona, tre scelte, voti del gruppo, campo per scrivere liberamente. Tiro del dado: risultato 17, «Riuscito»; e la versione «Fallito».
Asset: dado a 20 facce color osso, sfondo di Haldrim a livelli.

04 SCHEDA DEL PERSONAGGIO
Borin, «Livello 1». Forza 16, Destrezza 12, Costituzione 16, Intelligenza 8, Saggezza 13, Carisma 10. Vita 14/14, Sanità 65/65, Lumite 20, Classe armatura 18. Ascia da battaglia, Cotta di maglia, Zaino, Magie, Reperti, Stigmi. Potere «Recupera fiato». Più la salita a «Livello 2» con la scelta di un potere.

05 CREA IL PERSONAGGIO
Razza, Classe, Origine, Caratteristiche, Nome. Un passo alla volta, ritratto grande, pulsante «Scendi».

06 LOBBY
Codice della partita, posti occupati e vuoti, «Pronto», «Comincia la discesa».

07 DIARIO
Capitoli, scelte, persone, registro dei nomi cancellati.

08 ACCAMPAMENTO E ALDRENN
Fuoco di lumite pallida, il gruppo seduto, «Riposa», «Parla», «Prepara», «Scendi ancora». Più Aldrenn con tempio e fucina.

09 MOMENTI
Vittoria, «Livello superato». Sconfitta, «Il Baratro vi tiene.», «Riprova», «Torna alla home». Ingresso in un nuovo strato, con il nome del luogo. Caricamento. Epilogo.

10 SFIDA TRA AMICI
Tavolo, carte in mano, creatura al centro, forza dei due lati, rivali con il loro strato, conto alla rovescia, «Chiedi aiuto», «Fuggi».
Asset: dorso della carta, cornici vuote per creatura, oggetto, sabotaggio, evento.

11-22 I 12 STRATI, uno per pacchetto: panorama a livelli, orizzontale e verticale, più campo di battaglia vuoto con rovine separate.
11 Haldrim: cantine immense sotto la città, ganci, argani, casse.
12 Vessarak: dogana sotterranea, bilance giganti, balle di stoffa.
13 Corvenne: frutteto sotterraneo, corteccia simile a pelle, gabbie.
14 Dolmor: gola piena di nebbia, funi, una lanterna.
15 Ymrath: città annegata, campanile dall'acqua nera.
16 Selvane: miniera di cristallo pallido, binari, puntelli piegati.
17 Noruun: sala del silenzio, gong enormi avvolti nella stoffa.
18 Thessalor: caverna allagata, mani di roccia, reti d'osso.
19 Xhorneth: prigione colossale, catene, celle aperte.
20 Aumeril: archivio infinito, statue bendate.
21 Dhurgaal: fossa delle cose gettate, ossa, un'ancora enorme, un trono di pietra.
22 Il Baratro: fondo di una montagna capovolta, bocca di pietra nel pavimento, luce bianca.

23-34 I NEMICI, uno strato per pacchetto. Per ognuno: ritratto 3:4 e figura intera a tre quarti dall'alto. L'ultimo è il capo, più grande.
23 Haldrim: Harkul, scaricatore con gancio; Veyrn, corda viva su una carrucola; Sodd, facchino curvo sotto sacchi che respirano; Gruvar, gruista enorme in catene.
24 Vessarak: Ombrell, balla di stoffa che respira; Sivane, interprete dalla bocca cucita; Marchak, marchiatore; Dovren, doganiere con bilancia.
25 Corvenne: Isvar, uomo innestato con rami; Moroth, sciame in forma umana; Pellun, tronco gonfio con un volto; Sarvik, potatore con cesoie.
26 Dolmor: Aelwyn, figura che soffia nebbia; Lurr, esca con lanterna; Dolven, uomo avvolto nella corda; Mirak, richiamatore con corno.
27 Ymrath: Nuvren, campanaro annegato; Ghel, figura legata a una ruota; Isaule, scheletro con campanelle; Kordath, bruto a forma di batacchio.
28 Selvane: Dolgrim, carrello vivo; Vesk, minatore dal petto vuoto; Tilmar, lampionaio tremante; Aurgon, caposquadra.
29 Noruun: Bardel, muto in grigio; Yune, gong con un volto; Karth, uomo dalla lingua pendente; Menulor, cerimoniere mascherato.
30 Thessalor: Nereth, annegato; Tuul, creatura a forma di mano; Vask, pescatore con reti d'osso; Emmerac, palombaro dal casco vuoto.
31 Xhorneth: Zhurak, carceriere scheletrico; Ael, catena viva; Vorgul, gigante in ceppi; Ithrenn, signore delle catene.
32 Aumeril: Veth, uomo coperto di numeri; Oroc, timbro con molti occhi; Lisaeu, archivista bendata; Kyrmund, contabile altissimo con abaco d'osso.
33 Dhurgaal: Gaul, corpo spezzato che striscia; Ymrik, scheletro seduto; Seloth, ancora viva; Vhaalor, il primo gettato, cadavere coronato.
34 Il Baratro: Illyr, mano di cristallo; Tsu, voce fatta d'aria; Valkor, lettore muto con un libro chiuso; Yhuun, bocca di pietra. Più Tsathoggua, enorme dio rospo addormentato, e Nyarlathotep, il mercante con l'ombra troppo alta.

35 PERSONE DELLA STORIA: gli 8 personaggi della sezione 3, busto 3:4.

36-37 ILLUSTRAZIONI DEI 24 CAPITOLI, 16:9, 12 per pacchetto, zona scura in basso per il testo.
1 il mercante consegna una cassa sigillata; 2 una sedia di ferro vuota e un diario; 3 taverna su un porto sotterraneo; 4 piazza con la folla in silenzio; 5 un patto a un lungo tavolo; 6 nomi sotto l'acqua, in un sogno; 7 archivio di cristalli nella roccia; 8 il diario letto alla luce della lumite; 9 altare dei santi; 10 un rogo spento all'alba; 11 un villaggio che chiude le porte; 12 una reliquia nel buio; 13 catacombe; 14 un testimone di spalle che racconta; 15 sacerdoti immobili; 16 il mercante e la sua ombra sbagliata; 17 pianura di cenere sotto un cielo sbagliato; 18 un corpo immenso si muove sotto la cenere; 19 il Cancello d'Ossa incrinato; 20 il mercante tende la mano; 21 una corda tagliata sulla soglia; 22 una città antichissima in rovina; 23 il dio rospo addormentato; 24 il varco che si chiude.

38 RITRATTI DI RAZZA: 18 busti 3:4, un uomo e una donna adulti per ognuna delle 9 razze.

39 ICONE SVG
12 emblemi di classe.
Armi: pugnale, spada corta, spada lunga, spadone, ascia, ascia bipenne, mazza, martello, lancia, bastone, arco, balestra, scudo.
Armature: leggera, media, pesante.
Oggetti: pozione, corda, torcia, chiave, libro, anello, amuleto, reliquia.
Magia: fuoco, gelo, fulmine, veleno, acido, luce, ombra, mente, forza, cura, protezione, evocazione.
Condizioni: accecato, affascinato, afferrato, assordato, avvelenato, a terra, inabile, incosciente, invisibile, paralizzato, pietrificato, spaventato, stordito, trattenuto.

40-48 RITRATTI RAZZA PER ORIGINE: una razza per pacchetto, 12 busti 3:4 con le mani visibili, le 6 origini in versione uomo e donna. 108 in tutto.
Razze: Umano, volto segnato dal vento. Nano, viso largo e corpo massiccio, la donna senza barba. Elfo, viso sottile e grazia stanca. Halfling, adulto piccolo e maturo, mai infantile. Tiefling, corna curve e pelle cenere. Mezzorco, mascella pesante e zanne corte. Gnomo, adulto minuto con rughe, mai infantile. Dragonide, testa di rettile e scaglie grigio pietra. Mezzelfo, lineamenti misti e sguardo attento.
Origini:
- Archivista di Velmar: cappotto macchiato d'inchiostro, registro stretto al petto, evita lo sguardo.
- Cacciatore Ghorun: rigido, lancia di ferro, campanella alla cintura.
- Chirurgo Sethis: grembiule pulito, guanti, un solo strumento, calma inquietante.
- Esule Iluen: mantello chiaro e logoro, occhi socchiusi, ascolta qualcosa che gli altri non sentono.
- Sangue Morrel: scaglie sul collo che una mano nasconde, vergogna. Sul Dragonide, branchie.
- Predone Drakan: corazza scheggiata, piccone, anelli rubati, mezzo sorriso.
Ogni ritratto è una persona diversa per età, volto, capelli e corporatura. Mai lo stesso viso con vestiti diversi.

==================================================
9. COME LAVORARE
==================================================
- Lavora in autonomia, un pacchetto per risposta, nell'ordine indicato. Non chiedere conferme e non proporre alternative: scegli tu.
- Quando scrivo «avanti», passa al pacchetto successivo.
- Quando scrivo «rifai» più un commento, cambia solo quello.
- Se un pacchetto è troppo grande, consegna la prima parte completa e continua al messaggio dopo. Non abbassare mai la qualità per farci stare tutto.
- A fine risposta scrivi solo: pacchetto finito, cosa contiene, idee nuove, prossimo pacchetto.

Comincia adesso dal pacchetto 02, SCONTRO.


---

# Appendice B — Inventario narrativo e asset originale

Fonte: `Testo incollato(1).txt`

IL BARATRO - INTEGRAZIONE COMPLETA DEGLI ASSET
Si aggiunge al documento di direzione artistica e ai pacchetti già fatti. Dove dice cose diverse, vale questa. Sostituisce ogni testo precedente su equipaggiamento, armi, build e campi di battaglia.
Stile, colori, divieti e formato di consegna restano quelli del documento: nero caldo, grigi di pietra, osso, un solo rosso; niente oro, blu, viola, verde o arancione, anche quando una descrizione li nomina. Le descrizioni delle scene vengono dai testi del gioco: seguine il contenuto, non i colori.
Regola per le scene dure: si mostra il prima o il dopo, da lontano, con ombre. Mai ferite aperte, sangue esplicito, torture in atto, nudità o minori.
Dove un asset è già stato consegnato e va bene, non rifarlo.

==================================================
PARTE 0 - CORREZIONI AL PACCHETTO SCONTRO (da fare per prime)
==================================================
Problema principale: i personaggi sembrano adesivi incollati sulla mappa. Cause e correzioni:
1. PROSPETTIVA. Pavimento visto dall'alto, eroi visti di fronte, argano e rovine visti da un terzo angolo. Da ora esiste UNA SOLA TELECAMERA per pavimento, oggetti e personaggi: inclinata di 40 gradi verso il basso, obiettivo lungo, quasi senza deformazione. Dei personaggi si devono vedere la sommità della testa e delle spalle; gambe un po' accorciate.
2. LUCE. Una sola luce, dall'alto a destra, fredda, come nel campo. Sui personaggi: bordo chiaro a destra, lato sinistro quasi nero.
3. CONTATTO. Via il disco nero sotto i piedi. Personaggio e ombra in due file: ombra morbida a contatto dei piedi, allungata in basso a sinistra.
4. MATERIA. I personaggi sono più nitidi e contrastati del pavimento. Stesso contrasto, stessa grana, stessa pennellata. Parte bassa un po' più scura.
5. POSE. Ferme e pesanti, piedi vicini, dentro una casella. Niente passi larghi.
6. VEYRN non è un drago: è una corda viva, annodata e tesa come un muscolo attorno a una carrucola. Nessuna testa, nessun occhio, nessuna bocca.
7. HARKUL e SODD: via gli scarponi moderni con lacci e suola di gomma. Harkul meno culturista, più scaricatore sfinito.
8. INTERFACCIA. Durante lo scontro togli il menu Gioco, Scheda, Diario, Lobby. L'argano non deve finire dietro al testo. Font: Playfair Display per titoli e nomi, Noto Serif per testi piccoli e numeri, in tutto il gioco.

LA PARTE 3D. La mappa sarà una scena 3D vera costruita dal programmatore, e cambia a ogni partita: un campo dipinto in un pezzo solo non basta. Tu fornisci la materia prima:
- texture quadrate 2048x2048 viste perfettamente dall'alto, ripetibili senza giunture, senza luce né ombre dipinte: pavimento, pavimento rotto, bordo, parete. Per ognuna anche la mappa di rilievo in scala di grigi;
- oggetti e ostacoli su fondo trasparente, dipinti con la telecamera unica;
- per gli oggetti grandi anche una tavola con vista frontale, laterale, posteriore e dall'alto, alla stessa scala, su fondo neutro, per modellarli in 3D;
- ogni personaggio in 2 direzioni: verso chi guarda e di spalle, entrambe girate a destra (la sinistra si ottiene specchiando), con stessa misura e piedi nello stesso punto del file;
- fondale lontano dietro al campo, separato.
Consegna subito: Haldrim completo con questo metodo, i 4 eroi, Harkul, Veyrn, Sodd, e una nuova tavola di riferimento PC e telefono in cui sembrano davvero in piedi sul pavimento.

==================================================
PARTE 1 - KIT 3D DEI 12 STRATI
==================================================
Per ogni strato: 4 texture con rilievo, texture del pericolo, fondale lontano, e gli oggetti elencati. Nomi: strato-01-pavimento.png, strato-01-barile.png e così via.

M01 Haldrim (cantine immense)
- Pavimento: lastre umide consumate. Pericolo: voragine nera.
- Oggetti: barili, casse, casse lunghe, corda a terra, gancio appeso, gru di legno, lampione, muro rotto, passerella, pilastro, arcata.

M02 Vessarak (dogana sotterranea)
- Pavimento: lastre lisce con solchi di carri. Pericolo: voragine nera.
- Oggetti: balle di stoffa, bancone con registri, bilancia, bilancia gigante, candele, carretto, sacchi, scaffale di merci, muro di balle, portico.

M03 Corvenne (frutteto sotterraneo)
- Pavimento: terra scura e radici. Pericolo: acqua ferma e torbida.
- Oggetti: albero nano, grande albero dalla corteccia simile a pelle, ceppo, cespuglio, canne, frutti caduti, gabbia appesa, muretto, radice enorme, tronco caduto.

M04 Dolmor (gola di nebbia)
- Pavimento: roccia nuda e ghiaia. Pericolo: voragine di nebbia.
- Oggetti: masso, guglia di roccia, lanterna curva, palo con corde, picchetti, ponte rotto, sperone, sterpaglia, tronco morto.

M05 Ymrath (città annegata)
- Pavimento: selciato bagnato con alghe. Pericolo: acqua nera.
- Oggetti: campana a terra, campana enorme, campanile spezzato, guglia affondata, assi marce, pilastro mozzo, ringhiera, tetto sommerso, relitto.

M06 Selvane (miniera di cristallo)
- Pavimento: roccia scavata e polvere di cristallo. Pericolo: voragine nera.
- Oggetti: argano, attrezzi, binari, carrello, cristalli di lumite, frana, bocca di galleria, legname, piccone, puntello piegato.

M07 Noruun (sala del silenzio)
- Pavimento: pietra levigata con cera colata. Pericolo: voragine nera.
- Oggetti: gong velato, gong enorme, colonna fasciata, statua velata, ceri, fagotti, panca, paravento, campanello muto.

M08 Thessalor (caverna allagata)
- Pavimento: roccia bagnata e sale. Pericolo: acqua scura.
- Oggetti: mano di roccia, mani giganti, barca, campana da palombaro, scafandro, rete stesa, stalagmiti, denti di roccia, conchiglie.

M09 Xhorneth (prigione colossale)
- Pavimento: lastre di ferro e pietra. Pericolo: liquido scuro e denso.
- Oggetti: ceppi, colonna di catene, gabbia da uomo, gabbie appese, grata, cancello basso, muro di celle, patibolo vuoto, tavolaccio, ossario.

M10 Aumeril (archivio infinito)
- Pavimento: marmo spento coperto di fogli. Pericolo: voragine nera.
- Oggetti: scaffale, scaffale doppio, scaffale caduto, pile di libri, leggio, scrittoio, rotoli, cariatide bendata, arco, ceri.

M11 Dhurgaal (fossa delle cose gettate)
- Pavimento: ossa schiacciate e melma. Pericolo: melma pallida.
- Oggetti: cumulo di oggetti, montagna di ossa, costole giganti, gabbia gigante, àncora, teschio enorme, trono di pietra, trono rotto, barricata.

M12 Il Baratro (fondo del mondo)
- Pavimento: pietra viva con vene di lumite. Pericolo: fessura di luce color osso.
- Oggetti: denti di pietra, mascella, occhio chiuso, tentacolo, vertebre, zanna, scala di pietra, vena sporgente, massa informe.

==================================================
PARTE 2 - PERSONAGGI SULLA MAPPA
==================================================
Telecamera unica, 2 direzioni, ombra separata, fondo trasparente.
P1 Eroi generici, usati quando non esiste una build su misura: per ognuna delle 9 razze, uomo e donna, 3 versioni: corazzato con arma e scudo; leggero con due lame o arco; incantatore con bastone. 54 figure.
P2 I 48 nemici e i 2 boss del documento.
P3 Alleati: falenide di Aldric, soldato con ali di falena pallide; portuale con uncino da carico; Aldous Marr, vecchia guida con metà viso e una mano di cristallo pallido e ascia da cordaio; il cantiniere di Haldrim con una sbarra; l'uomo del rogo con un palo annerito; il Cenere senza numero, inquisitore senza maschera; adepto thessalo con una corda bagnata; la donna Selvana con arpione; il servo dai mille occhi con una coppa; Aldric Vael, capitano con ali pallide e sciabola.
P4 Trasformazioni e stati: forma selvatica del Druido (lupo, orso, ragno); personaggio a terra; pietrificato; il segno di chi è scomparso dopo aver perso tutta la Sanità.
P5 Per ognuno dei 4 eroi: attacco, colpito, a terra, lancio di magia. Stessa misura e stesso punto dei piedi.
P6 Volto quadrato per la lista del gruppo e dei turni: 4 eroi, 18 volti di razza, 48 nemici, 2 boss, 10 alleati. Proporzioni mai alterate.

==================================================
PARTE 3 - EQUIPAGGIAMENTO
==================================================
Ogni oggetto intero, da solo, un file ciascuno, fondo trasparente, stessa luce e stessa inquadratura per tipo.
La rarità NON si mostra con colori o bagliori. Si capisce dalla forma e dalla storia dell'oggetto:
comune = povero e riparato; raro = ben fatto, un dettaglio insolito; epico = materiale strano, una sagoma riconoscibile; mitico = vene di lumite color osso; leggendario = sagoma unica, quasi impossibile, un solo segno rosso sangue.

E1 ARMI E ARMATURE COMUNI
Armi: pugnale, bastone ferrato, mazza, lancia, giavellotto, arco corto, balestra leggera, spada corta, stocco, spada lunga, ascia da battaglia, martello da guerra, spadone, ascia bipenne, arco lungo, balestra pesante.
Armature, complete e senza nessuno dentro: abiti da viaggio, veste da incantatore, cuoio, cuoio borchiato, giaco di maglia, corazza a scaglie, corazza di piastre, mezza piastra, cotta di maglia, corazza a strisce, armatura a piastre, scudo.

E2 ARMI DI CLASSE, epiche. Rendono di più in mano alla loro classe.
Guerriero: Ultima Consegna, spada lunga con la lama spezzata e tenuta insieme da maglie di catena.
Barbaro: Argano, ascia bipenne ricavata da un ingranaggio di sollevamento.
Ladro: Debito Breve, pugnale sottile come un ago, con tacche contate sul manico.
Ranger: Lunga Attesa, arco lungo legato con funi da discesa.
Chierico: Voce di Ilvane, mazza con la testa a forma di campana.
Paladino: Giuramento di Brond, martello da guerra con lo scudo del santo inciso e consumato.
Mago: Registro Bruciato, bastone che regge pagine carbonizzate.
Stregone: Vena Aperta, bastone attraversato da una crepa di lumite.
Warlock: Mano Tesa, bastone che termina con una mano d'osso aperta.
Druido: Innesto, bastone di corteccia viva cresciuto intorno a una lama.
Monaco: Passo Fasciato, bastone ferrato avvolto nella stoffa dei gong.
Bardo: Corda Muta, stocco con corde di liuto tese lungo la guardia.

E3 ARMI DI RAZZA, mitiche. Rendono di più in mano alla loro razza.
Umano: Lama senza Nome, spada lunga con l'iscrizione raschiata via.
Nano: Peso del Debito, martello da guerra ricavato da un blocco di miniera.
Elfo: Ramo d'Esilio, arco lungo di legno chiaro e spine.
Halfling: Chiodo Storto, spada corta fatta con un enorme chiodo.
Tiefling: Cenere di Casa, spadone annerito, con una trave bruciata come impugnatura.
Mezzorco: Ceppo Spezzato, mazza fatta con ceppi da prigioniero rotti.
Gnomo: Ingranaggio Quieto, balestra leggera piena di piccoli meccanismi.
Dragonide: Prima Scaglia, scudo ricavato da una sola scaglia enorme.
Mezzelfo: Due Sponde, stocco con le due metà della lama di metalli diversi.

E4 LEGGENDARIE, una per strato.
Haldrim: L'Ultimo Gancio, lancia con un uncino da carico.
Vessarak: La Stadera, mazza ricavata dal braccio di una bilancia.
Corvenne: La Potatrice, ascia bipenne fatta con due lame di cesoia.
Dolmor: Corda della Prima Discesa, arco lungo la cui corda è la prima fune calata sotto Aldrenn.
Ymrath: Campana Sommersa, martello da guerra con una campana incrostata.
Selvane: Lama di Lumite, spada lunga di cristallo color osso.
Noruun: L'Ammutolita, pugnale avvolto nella stoffa, senza riflessi.
Thessalor: La Lisca, giavellotto fatto con la spina di un pesce immenso.
Xhorneth: Cento Anelli, spadone composto da catene saldate.
Aumeril: La Postilla, stocco a forma di pennino.
Dhurgaal: Il Primo Gettato, ascia da battaglia ricavata da un'ancora.
Il Baratro: Il Nome Intero, bastone di pietra con una bocca chiusa in cima.
Armature leggendarie: Corona di Campane, elmo; Corteccia di Corvenne, cuoio borchiato; Piastre del Concilio, armatura a piastre bianca e macchiata; Manto dei Cancellati, veste ricamata con nomi illeggibili.

E5 REPERTI E OGGETTI
Reperti: Catena di Gruvar, Sigillo di Dovren, Cesoie di Sarvik, Corno di Mirak, Battaglio di Kordath, Lampada di Aurgon, Maschera di Menulor, Elmo di Emmerac, Anello di Ithrenn, Abaco di Kyrmund, Corona di Vhaalor, Nome asciutto (una striscia di pelle con un nome illeggibile), Indice di Velmar, Fischietto di Ghorun, Ferri di Sethis, Sonno di Iluen (una fiala), Branchia dei Morrel, Dado di Drakan.
Reliquie minori: lanterna di lumite, bussola d'osso, campanella d'osso, dente di gigante, moneta senza volto, amuleto di sale.
Consumabili: bende e unguenti, tonico di muschio, elisir di lumite, incenso del tempio, sale nero, fiala d'aria pura, fiala esplosiva, veleno di ragno-lume, corda benedetta.

E6 BUILD. Io allego il busto e gli oggetti scelti; tu disegni quella persona che li indossa. Volto e oggetti identici agli allegati. L'armatura si adatta al corpo: corna, zanne, orecchie, barba, scaglie, stature basse. Per ognuna: figura intera di fronte a tre quarti, e figura per la mappa come nella Parte 2.
Comincia tu, senza aspettarmi, con due build per ognuno dei 4 eroi: una povera con oggetti comuni e una con arma di classe e armatura migliore.

==================================================
PARTE 4 - ICONE SVG
==================================================
Color osso, una sola forza di linea, leggibili a 24 pixel, un'idea per icona, tutte diverse tra loro.
I1 INCANTESIMI (41): Luce, Dardo di Fuoco, Deflagrazione Occulta, Fiamma Sacra, Mano Magica, Raggio di Gelo, Beffa Crudele, Tocco Gelido, Guida, Stabilizzare, Cura Ferite, Parola Guaritrice, Benedizione, Scudo, Dardo Incantato, Sonno, Mani Brucianti, Onda Tonante, Sortilegio, Marchio del Cacciatore, Armatura di Agathys, Individuazione del Magico, Passo Velato, Ristorare Inferiore, Blocca Persone, Raggio Rovente, Invisibilità, Arma Spirituale, Silenzio, Calmare Emozioni, Palla di Fuoco, Controincantesimo, Rinascita, Spiriti Guardiani, Dissolvi Magie, Velocità, Porta Dimensionale, Muro di Fuoco, Ristorare Superiore, Cura Ferite di Massa, Disintegrazione.
I2 POTERI DI CLASSE: Recupera fiato, Azione impetuosa, Ira, Mira ferma, Sfuggi, Scatto rapido, Raffica di colpi, Punizione divina, Imposizione delle mani, Preda, Preghiera di vita, Recupero arcano, Stregoneria innata, Voce del patto, Ispirazione, Forma selvatica, Campione, Attacco extra, Attacco furtivo, Patto feroce.
I3 CONDIZIONI (14): Accecato, Affascinato, Assordato, Spaventato, Afferrato, Incapacitato, Invisibile, Paralizzato, Pietrificato, Avvelenato, Prono, Trattenuto, Stordito, Privo di sensi.
I4 EFFETTI MAGICI: Benedetto, Guidato, Velocizzato, Segnato, Scudo, Concentrazione.
I5 TRATTI DEI NEMICI (11): In branco, Atterra, Avvelena, Fa paura, Beve la vita, Spine, Scoppia, Ultimo fiato, Furia, Comando, Corrode.
I6 FOLLIE: Paralisi del Coro, Sguardo Vuoto, Paranoia, Fuga, Riso Screziato, Mano Tremante, Voce Altrui, Fame di Lumite, Insonnia, Ombra Storta, Pelle di Cristallo, Voce Persistente, Fobia, Allucinazione, Ossessione.
I7 PAURE DEL PERSONAGGIO: Buio assoluto, Spazi stretti, Campane e suoni metallici, Sangue e mutilazioni, Acqua nera, Tradimento degli alleati.
I8 STIGMI: Branchie del Giuramento, Occhio Calcificato, Arto Protoplasmatico, Laringe Alterata, Spergiuro. Di ognuno anche un'illustrazione 1:1.
I9 ABILITÀ (18): Atletica, Acrobazia, Furtività, Rapidità di Mano, Arcano, Indagare, Natura, Religione, Storia, Addestrare Animali, Intuizione, Medicina, Percezione, Sopravvivenza, Inganno, Intimidire, Intrattenere, Persuasione.
I10 CARATTERISTICHE: Forza, Destrezza, Costituzione, Intelligenza, Saggezza, Carisma.
I11 TIPI DI DANNO: tagliente, perforante, contundente, fuoco, freddo, fulmine, tuono, acido, veleno, necrotico, radioso, psichico, forza.
I12 SISTEMA: impostazioni, suono acceso e spento, musica, indietro, chiudi, conferma, informazioni, aiuto, copia, condividi, collegamento perso, riconnessione, giocatore, ospite, pronto, in attesa, salva, carica, elimina, cerca, blocco, voto, tempo, zoom, centra mappa, vista dall'alto, narratore, invia, tutorial, schermo intero.
I13 LUOGHI E MENU: gioco, scheda, diario, lobby, accampamento, tempio, fucina, armeria, infermeria, archivio, mercante, zaino, magie, reperti, stigmi, persone, capitoli, nomi cancellati, sfida.
I14 ORIGINI E CLASSI: 6 emblemi delle origini, 12 emblemi di classe, 9 emblemi di razza.

==================================================
PARTE 5 - COMPONENTI DELL'INTERFACCIA
==================================================
C1 In tutti gli stati (normale, sopra, premuto, selezionato, disattivato), su fondo trasparente, allungabili senza deformarsi: pulsante principale e secondario, pulsante solo icona, scheda del menu, voce di lista, campo di testo, casella, interruttore, cursore a scorrimento, scelta multipla, freccia avanti e indietro, barra di scorrimento.
C2 Finestre: dialogo, conferma, avviso, errore, suggerimento, menu a comparsa, pannello dal basso per telefono, notifica breve, riquadro del tutorial.
C3 Barre e indicatori: vita, vita temporanea, Sanità in 4 livelli di degrado, esperienza, passi, azione, azione bonus, slot magia pieni e vuoti, tempo che scade, ordine dei turni, profondità raggiunta tra i 12 strati.
C4 Ornamenti: 6 linee divisorie consumate, 4 angoli, 3 sfumature di bordo, sottolineatura rossa della voce attiva, segnaposto per ritratto mancante, casella vuota dello zaino.
C5 Dadi color osso, trasparenti, più texture della faccia per il 3D: d4, d6, d8, d10, d12, d20. Per il d20 anche 1 e 20 speciali.
C6 Icona dell'app 1024x1024, icona piccola per il browser, immagine di anteprima del link 1200x630, schermata di caricamento verticale e orizzontale.
C7 Mappa della discesa: sezione verticale della voragine con i 12 strati, a livelli separati, versione PC e telefono.

==================================================
PARTE 6 - EFFETTI PER LE ANIMAZIONI
==================================================
Ogni effetto è una sequenza di 12 fotogrammi, stessa dimensione, trasparenza vera, un file per fotogramma. Solo osso, grigio e rosso spento.
F1 Colpi: fendente, affondo, botta, freccia, colpo critico, mancato, parata, spinta, caduta.
F2 Magie: un effetto per ogni tipo di danno di I11, più cura, benedizione, maledizione, scudo, teletrasporto, evocazione, area circolare, linea, muro.
F3 Ambiente, ripetibili senza stacco: nebbia, polvere, pioggia, scintille di lumite, cenere, gocce, corda che oscilla, fiamma pallida, acqua nera.
F4 Momenti: nemico che muore, eroe che cade, eroe che si rialza, salita di livello, perdita di Sanità, nuovo Stigma, nome che brucia e svanisce, porta che si apre, passaggio di strato.

==================================================
PARTE 7 - SCHERMATE NON ANCORA RICHIESTE
==================================================
PC e telefono, riferimento più asset.
S1 Entra con un codice. S2 Scegli chi sei, per chi rientra da un altro telefono. S3 Carica un salvataggio. S4 Impostazioni e suoni. S5 Narratore: impostazioni e campo per scrivere. S6 Tutorial, tre passi. S7 Inventario e confronto tra due oggetti. S8 Libro degli incantesimi. S9 Scheda del nemico. S10 Mercante e banco di Aldrenn. S11 Fucina. S12 Tempio. S13 Voto del gruppo. S14 Bottino dopo lo scontro. S15 Reperto trovato. S16 Dialogo con una persona. S17 Morte di un personaggio. S18 Connessione persa. S19 Mappa della discesa. S20 Epilogo e riepilogo della campagna.

==================================================
PARTE 8 - SFIDA TRA AMICI
==================================================
Illustrazione 4:5 per ogni carta, senza cornice e senza testo. Le creature usano i ritratti dei nemici.
V1 Sussurri: Eco dei morti; Voce nel pozzo; Corda spezzata; Ruggine di lumite; Mani vuote, tasche cucite; Segno sul collo; Ombra lunga, un'ombra che cammina un passo indietro; Debito con Venn.
V2 Sulla creatura: Furia del pozzo; Antico ridesto; Nebbia complice; Carne debole.
V3 Equipaggiamento: Lanterna di lumite, Gancio da porto, Falce di Corvenne, Ascia dei pontieri, Balestra salmastra, Coltello di osso, Scudo di chiglia, Maglia di catena, Corazza annerita, Mantello di nebbia, Elmo da palombaro, Cappuccio cucito, Maschera di sale, Amuleto del nome, Dente di Shoggoth, Rosario di vertebre, Stivali del guado, Ferri da ghiaccio, Àncora del martire, Tamburo di pelle.
V4 Monouso: Olio di balena, Polvere nera, Fiala di icore, Sale benedetto, Fumo d'ambra, Tintura di papavero, Preghiera spezzata, Sigillo antico, Sangue per sangue.
V5 Altre: Cappio reciso, Lusinga, Richiamo dal buio, Voltafaccia, Borsa di lumite, Scrigno del naufrago, Scorciatoia nella roccia, Mano lesta.
V6 Schermate PC e telefono: scelta dell'origine, tavolo, scontro, richiesta di aiuto, patto, vittoria, sconfitta.

==================================================
PARTE 9 - ILLUSTRAZIONI DELLA CAMPAGNA
==================================================
16:9, zona scura in basso per il testo, soggetto dentro il terzo centrale così si può ritagliare in verticale. Le persone già disegnate mantengono lo stesso volto. Il nome del file è obbligatorio: il gioco cerca quello.
Queste scene sostituiscono le 24 illustrazioni dei capitoli chieste prima: per la copertina di ogni capitolo si usa la prima scena.

N1 SCENE PRINCIPALI

Capitolo 1
- scena_c01_sala.png | La sala di legno scuro: Caldrith Venn vi riceve in una sala di legno scuro, con un cappotto blu e guanti sottili. Il suo sorriso non cambia mai, nemmeno quando parla di cose tristi.
- scena_c01_anticipo.png | Le monete nuove: Fuori, la città brilla. Ogni lampione ha una scheggia grigia nel vetro e ogni finestra è chiusa.
- scena_c01_lampade.png | I lampioni: Il quartiere finisce in una piazzetta con una porta bassa, senza stemma. Dietro di voi i lampioni si accendono uno a uno e sembrano guardarvi.
- scena_c01_scale.png | Le scale: Le scale puzzano di cera e di sangue vecchio. A metà discesa un uomo vi aspetta contro il muro, in giacca da cantiniere. La lanterna lo illumina bene, eppure il muro dietro di lui resta pulito: non ha ombra.
- scena_c01_cantine.png | Le cantine: A Haldrim le volte sono basse e i ganci pendono dalle travi, in file, vuoti. Qualcuno ha lavato il pavimento con l'acqua, ma il sangue è rimasto nella calce.
- scena_c01_cassa.png | La cassa: La cera nera si stacca in scaglie sottili. Dentro il legno c'è un vuoto grande quanto una mano, e nel vuoto una scheggia di lumite bianca con un foro al centro.
- scena_c01_risalita.png | La risalita: Risalite con la cassa. All'ultimo gradino Caldrith Venn è già lì, a un passo dalla porta, con la mano guantata aperta come per una stretta.

Capitolo 2
- scena_c02_cella.png | La cella: Una cella piccola con una sedia di ferro al centro. L'anziana Maestra Ysolde vi è seduta, avvolta in un mantello, le mani nascoste dal panno.
- scena_c02_ferri.png | I ferri: Sul tavolo ci sono gli strumenti: un martelletto da calzolaio, tenaglie lunghe, un registro con una colonna di domande scritta fitta e una colonna di risposte quasi vuota.
- scena_c02_diario.png | Il diario: La Maestra indica con il mento la tasca della veste. «Un diario cifrato. Un solo libro, mille nomi dentro, e un'unica pagina che conta: il Lutto di Aldrenn.»
- scena_c02_ultime.png | Le ultime parole: Ysolde chiude gli occhi. «Cercate il Lutto», dice. Poi ripete, quasi a sé stessa: «Cercate il Lutto». La testa le cade lentamente, come quella di chi si addormenta in carrozza.
- scena_c02_uscita.png | Il Concilio vi vede: Risalite dalla cella e due Ceneri vi aspettano alla svolta delle scale: maschere di ceramica, mantelli grigi di cenere, una lanterna di lumite.

Capitolo 3
- scena_c03_porto.png | Il porto di nebbia: Vessarak ha un porto che non guarda il mare: guarda una parete d'acqua nera, a picco, e le navi sono appese a catene che scendono nel vuoto.
- scena_c03_taverna.png | La taverna del porto: Nella taverna c'è odore di zuppa e di sale. Una donna con le mani rosse di nodi siede a un tavolo con una borsa medica aperta.
- scena_c03_aldous.png | La guida che tagliò la corda: Un uomo anziano entra nella taverna con la schiena dritta. Metà del suo viso è di un cristallo pallido, lattiginoso, e un braccio finisce in un solo pezzo di lumite.
- scena_c03_lumite.png | La prima scelta sulla lumite: La notte è fredda e la taverna ha un solo braciere. Aldric mette sul tavolo un frammento di lumite grigia, grande quanto una prugna.
- scena_c03_notte.png | La notte a Vessarak: Nella taverna ci si sistema per dormire. Aldric parla piano con i suoi falenidi, poi viene da voi con il cappello in mano: la protezione costa, e il conto arriverà più tardi.

Capitolo 4
- scena_c04_piazza.png | La piazza: Una piazza piena e in silenzio, vista dall'alto. Al centro un palo di legno scuro, vuoto.
- scena_c04_portico.png | Il portico: A fine mattina vi avvicina una donna anziana con gli occhi lattiginosi, seduta all'ombra di un portico, con una cartella di cuoio sulle ginocchia.
- scena_c04_mappa.png | La mappa senza linee: Ysmera stende sul gradino un foglio coperto di punti. «Questo è Corvenne. Questo è Dolmor. Ogni punto è un nome, e ogni nome è una casa.»
- scena_c04_nome.png | Il nome da bruciare: Ysmera ripiega il foglio. «Per il passaggio, un nome. Non il mio, non il vostro: un nome che avete già.» Vi lascia pensare.
- scena_c04_partenza.png | Verso Corvenne: Dal portico partono due scale: una verso il porto, dove Aldric Vael vi ha già fatto un cenno, l'altra verso una porta bassa, senza insegna, che Ysmera indica con il mento.

Capitolo 5
- scena_c05_biblioteca.png | La biblioteca: Corvenne è un frutteto murato in fondo alla terra, con alberi innestati e gabbie di ferro vuote sui rami. In mezzo c'è un padiglione di legno chiaro: una biblioteca piena di polvere.
- scena_c05_tazza.png | Il libro dei conti: Maelis apre un libro mastro e ne gira una pagina verso di voi. Ogni riga ha un nome, una data, un importo. «Il Concilio tiene i conti», dice.
- scena_c05_prigione.png | Il prigioniero: Il prigioniero è in una gabbia di ferro appesa a un albero, a due passi dal padiglione. È un uomo di mezz'età con una camicia strappata e le mani legate davanti.
- scena_c05_alba.png | All'alba: L'alba sale a Corvenne come una cosa lenta e grigia. Nel padiglione la teiera è vuota, la gabbia è aperta o chiusa secondo quello che avete fatto.
- scena_c05_dopo.png | Dopo il patto: Lasciate il padiglione. Nel frutteto, tra gli alberi innestati, la luce è pallida e tutto sembra posato con cura. Nessuno parla per un po'.

Capitolo 6
- scena_c06_sonno.png | La stanza con l'acqua alta: A Corvenne il gruppo prende una stanza con letti di legno chiaro.
- scena_c06_tela.png | La tela sotto l'acqua: Sul fondo della stanza allagata, a pochi palmi dai vostri piedi, c'è una tela stesa come per asciugare, immensa, fatta di fili bianchi.
- scena_c06_risveglio.png | Il risveglio: Vi svegliate a Corvenne, di giorno, con la luce che entra dalle persiane.
- scena_c06_giorno.png | Il giorno dopo: La giornata a Corvenne passa come niente. Il frutteto è sereno, le gabbie sono vuote, qualcuno canticchia. Nessuno parla del sogno.

Capitolo 7
- scena_c07_roccia.png | La roccia calda: A Dolmor la roccia è calda al tatto, come una fronte con la febbre. Una nebbia fitta copre le gallerie e ci sono persone legate a una corda per non perdersi.
- scena_c07_archivio.png | L'archivio scavato: La galleria si apre su un archivio scavato nel masso. Alle pareti ci sono ripiani di lumite grigia, ognuno con un nome inciso a mano sul bordo: migliaia, in file fitte.
- scena_c07_arco.png | L'arco inciso: In fondo all'archivio c'è un arco di pietra grezza, con una scritta incisa di recente, con un'unghia, a ripetizione: non svegliarlo.
- scena_c07_sanita.png | Il primo vuoto: Quando uscite dall'arco, uno di voi si ferma. Non ha paura, non è ferito. Ha solo smesso di riconoscere una cosa che prima era ovvia: il suono del proprio nome pronunciato da altri.
- scena_c07_vigilia.png | La veglia: Fate un campo in una nicchia, lontano dall'arco. Ilwen conta i vostri respiri finché nessuno la sente più. Aldous si siede con la schiena contro la roccia calda e dice che resterà sveglio.

Capitolo 8
- scena_c08_lettura.png | Il diario letto: Nella nicchia di Dolmor aprite il diario cifrato. Con la cartografa e Ilwen riuscite a leggerlo: i caratteri si compongono come le mani di una donna che scrive piano.
- scena_c08_pagina.png | La pagina del Lutto: «Dieci anni fa», legge la voce, «una notte tutte le candele di Aldrenn si sono girate insieme. Il corpo sotto la roccia si è mosso.
- scena_c08_corpo.png | Il corpo sotto la roccia: L'ultima pagina è una pianta: la città, la roccia, e sotto la roccia una forma larga e vuota, disegnata con l'inchiostro più scuro.
- scena_c08_decisione.png | La domanda: Il diario finisce. La nebbia, fuori, si ritrae di un passo. Ilwen si alza per prima: «Se la lumite è fatta di nomi, ogni lampione di Aldrenn è un morto che brucia.»
- scena_c08_fine_atto.png | Fine dell'atto I: Dolmor tace. Dietro di voi resta un archivio di nomi, davanti una discesa fatta di culti, ibridi e candele.

Capitolo 9
- scena_c09_valle.png | La valle delle tombe aperte: Ymrath è una valle di tombe aperte, con le lapidi sollevate come coperchi. Dai buchi sale un fumo basso e dolce.
- scena_c09_cappella.png | La cappella dei tre santi: In fondo alla valle una cappella bassa ha tre nicchie, ognuna con una candela e una scheggia di lumite sotto vetro. Santa Ilvane ha le mani aperte, San Brond una lanterna, San Hael un libro chiuso.
- scena_c09_offerta.png | L'offerta del sacerdote: Uno di voi è ferito: un taglio profondo, una caviglia gonfia. Il sacerdote si china e posa le mani di cenere sulla ferita.
- scena_c09_guarigione.png | Il volto che manca: Più tardi, mentre il gruppo si siede, uno di voi nota che manca qualcosa. Non un oggetto. Un volto: la persona di cui avete parlato, sul sentiero, e che adesso nessuno ricorda.
- scena_c09_sera.png | La sera a Ymrath: Alla sera la valle si illumina di piccoli fuochi, uno per tomba. Chi ha cantato tutto il giorno ora dorme sulla terra. Il sacerdote vi lascia una scodella di zuppa e non chiede niente.

Capitolo 10
- scena_c10_piazza.png | Il rogo: A mezzogiorno la valle si riempie. Gli Ymrathi sono in cerchio intorno a una catasta, e sulla catasta c'è un palo, e al palo un uomo con le mani legate dietro la schiena.
- scena_c10_scelta.png | La torcia: La torcia si abbassa. Un attimo prima di toccare il legno c'è un silenzio lungo quanto un respiro. Nessuno si muove. Se volete intervenire, è adesso: dopo, il fuoco decide per voi.
- scena_c10_dopo.png | Dopo il fuoco: Quando la catasta ha finito di consumarsi, la cenere è tiepida e uguale a quella delle tombe. Qualcuno ha raccolto una manciata e la versa a mano, con cura, in una ciotola.
- scena_c10_sera.png | Chi si espone: Alla sera uno di voi non riesce a dormire. Chi ha spento il fuoco sente il fuoco dentro, e chi lo ha lasciato bruciare sente il fumo.

Capitolo 11
- scena_c11_palafitte.png | Le case sull'acqua: Selvane è un villaggio di palafitte su un'acqua nera e ferma, collegate da assi consumate. Gli abitanti hanno mani con una membrana tra le dita, occhi che non si chiudono, schiene che si piegano un po' male.
- scena_c11_stigma.png | Lo Stigma: Nella locanda, un personaggio si toglie il guanto per bere. Sulla pelle c'è uno Stigma: un segno che compare a chi ha toccato troppo il Baratro, scuro, a forma di squame.
- scena_c11_cura.png | La cura: Uno dei Selvani vi avvicina a mezza voce. «Si può togliere», dice, indicando lo Stigma. «Con il sangue di uno di noi. Non fa guarire: fa passare.»
- scena_c11_cacciata.png | La cacciata: Quando uscite dalla locanda trovate la passerella sbarrata. Un gruppo di abitanti, ordinato, in silenzio, tiene pietre piatte e rotonde in mano.
- scena_c11_notte.png | La notte fuori dal villaggio: Accampati fuori dalle palafitte, guardate le luci basse del villaggio. Chi ha lo Stigma è silenzioso. Aldous si siede accanto a lui senza dire niente.

Capitolo 12
- scena_c12_tempio.png | Il tempio sommerso: L'indomani una donna Selvana vi raggiunge sulla riva. Non vi guarda: guarda lo Stigma. «Il tempio è aperto a chi è stato cacciato», dice.
- scena_c12_conchiglia.png | La conchiglia: La conchiglia è nera come l'inchiostro e liscia come un dente. Chi la avvicina all'orecchio sente il mare: non un mare qualunque, il mare di prima, quando tutto era in pace.
- scena_c12_voci.png | Le voci: Dopo un po', sotto la quiete, sentite le voci. Non parole: una fila di sillabe, più basse di un bisbiglio, e dietro un conto lento.
- scena_c12_scelta.png | Cosa farne: La donna Selvana vi porge la conchiglia. «Portatela, se volete. Vi darà pace nelle notti più lunghe.» Il suo sorriso ha un'ombra di compassione.
- scena_c12_riva.png | Sulla riva: Risalite dalle acque senza bagnarvi. Fuori è mezzogiorno e le palafitte sono vuote. La donna vi accompagna fino a una passerella e si ferma.

Capitolo 13
- scena_c13_ingresso.png | Le catacombe: Noruun è una città di nicchie. Le catacombe si aprono sotto un cimitero di cera, con corridoi stretti e candele alte come uomini.
- scena_c13_cella.png | La cella del testimone: Una cella senza porta. Un uomo seduto, a testa bassa, una candela sul pavimento. Nessuna ferita visibile.
- scena_c13_scena.png | L'interrogatorio: Tre Ceneri di spalle attorno a una sedia, visti da lontano attraverso una porta. Solo le ombre sul muro.
- scena_c13_testimone.png | Il testimone parla: Con la voce spezzata, il testimone racconta: ha visto la Maestra Ysolde Marrenth l'ultima volta nella cella di Haldrim. I Ceneri non l'hanno uccisa subito.
- scena_c13_uscita.png | Il silenzio: Quando uscite dalla cella, un Noruuno vi porge un panno di cera: un segno di ospitalità o di congedo, non lo capite. Il testimone resta seduto, con le mani aperte sulle ginocchia.

Capitolo 14
- scena_c14_racconto.png | Il racconto: Il testimone, liberato o lasciato, vi racconta tutto. Parla senza fermarsi, con la voce di chi ha già detto tutto a sé stesso mille volte.
- scena_c14_registro.png | Il registro: Il foglio che il testimone vi mostra è la copia di tre colonne: nome, domanda, esito. Alla riga di Ysolde Marrenth le domande sono centoquaranta.
- scena_c14_ceneri.png | I Ceneri tornano: Quando il racconto finisce, arriva il rumore dei Ceneri. Non entrano: sostano all'ingresso della galleria, fermi, in fila, con la lanterna di lumite abbassata.
- scena_c14_uscita.png | Il conto: Fuori dalle catacombe l'aria è fredda. Ilwen ha gli occhi lucidi e conta a voce alta, senza accorgersene. Aldous la guarda e per la prima volta posa una mano sulla sua spalla.

Capitolo 15
- scena_c15_caverna.png | La caverna allagata: Thessalor è una caverna allagata, con mani di roccia che emergono dall'acqua nera come se la pietra avesse imparato a chiedere.
- scena_c15_sacerdoti.png | I sacerdoti: Un anziano sacerdote Thessali vi riceve su un piccolo isolotto. Ha il viso rugoso e la voce di chi è abituato a parlare a pochi.
- scena_c15_rito.png | Il rito d'iniziazione: Il rito si svolge a piedi nudi nell'acqua. Vi fanno recitare nomi a turno, uno per respiro, senza ripeterne nessuno. Chi sbaglia riparte.
- scena_c15_sigillo.png | Il sigillo: Dopo il rito il sacerdote vi porta in un cunicolo. «Qui sotto, nel buio, c'è il sigillo. Non lo vedrete mai. Si chiama Vhaal-Morn.
- scena_c15_uscita.png | L'invito: Il sacerdote vi riaccompagna alla piattaforma. «Il Concilio vi sta cercando», dice, senza fretta. «Vi hanno visti a Noruun.

Capitolo 16
- scena_c16_mezzanotte.png | Mezzanotte: A mezzanotte la marea sale, e sull'isolotto dei Thessali gli adepti si ritirano a gruppi di tre. Dalle gallerie sopra, in silenzio, scendono i Ceneri.
- scena_c16_tavolo.png | Il conto: Maelis apre il libro dei conti sull'orlo di una roccia. «Il Lutto era un incidente», dice. «Il resto è amministrazione. Nessuno voleva svegliarlo.
- scena_c16_rivelazione.png | L'uomo senza ombra: Un passo più avanti, una voce vi chiama per nome. Dal buio, tra due Ceneri, esce Caldrith Venn. Ha il cappotto blu e i guanti sottili.
- scena_c16_scena.png | Il sorriso: Caldrith Venn non attacca. Aspetta, con le mani giunte. «Il Concilio brucia i nomi», dice. «Voi li avete letti. Io li uso.
- scena_c16_fine_atto.png | Fine dell'atto II: I Ceneri si ritirano con Maelis in silenzio.

Capitolo 17
- scena_c17_pianura.png | La pianura di cenere: Dopo la scala, Xhorneth si apre senza orizzonte: cenere fine fino a dove arriva la vista, e un cielo nero con troppe stelle, e nessuna al posto giusto.
- scena_c17_accampamento.png | L'accampamento: Fate il campo dove la cenere è più compatta. Aldous Marr accende il fuoco con la scheggia di lumite, e la fiamma fa un'ombra troppo lunga.
- scena_c17_notte.png | La città che sale: Nel cuore della notte, la cenere si solleva in un'onda lenta e una città di pietra nera sale dal fondo: torri senza angoli, finestre senza lati, una geometria che si rifiuta di restare ferma.
- scena_c17_alba.png | L'alba senza sole: L'alba qui è una luce grigia e sorda, senza sorgente. La pianura è di nuovo vuota. Ysmera tasta la cenere con la canna e si ferma, perché sotto la cenere c'è una linea dritta, un orlo di pietra.

Capitolo 18
- scena_c18_arco.png | Il Cancello d'Ossa: L'arco è fatto di ossa: costole d'uomo, vertebre più larghe di botti, e tra le une e le altre un legame di cenere cotta. Sotto l'arco si apre una scalinata larga, in discesa, fatta di vertebre accostate.
- scena_c18_iscrizione.png | L'iscrizione: Sul primo pilastro, graffiata con un chiodo da qualcuno che aveva fretta, c'è un'iscrizione. «Il sigillo non è una porta.
- scena_c18_discesa.png | Il corpo: In fondo alla scalinata si apre una caverna grande quanto una piazza.
- scena_c18_decisione.png | La scelta dei nomi: Risalendo, Aldous si ferma sulla scala. Ha capito come funziona. «Se i nomi lo tengono addormentato, e noi bruciamo i nomi per guarire, per aprire porte, per pagare debiti...

Capitolo 19
- scena_c19_citta.png | La città nera: Aumeril è una città di pietra nera e silenziosa. Ogni casa ha la porta aperta e la lampada spenta. Nelle strade, sulle soglie, ci sono ciotole vuote che qualcuno ha lasciato per i morti.
- scena_c19_incrinatura.png | L'incrinatura: La crepa non è un buco: è una ferita. Dalle sue labbra sale un fumo caldo, e a ogni lampo di lumite bruciata nella città, il bordo si allarga di un dito.
- scena_c19_vael.png | Il capitano: Aldric Vael arriva a cavallo, con la Compagnia Grigia ordinata in due file. Ha il viso di chi ha dormito poco e deciso molto.
- scena_c19_dopo.png | Dopo Vael: Il capitano è sceso, o se n'è andato. La Compagnia ha chiuso i ranghi. Per un po' nessuno parla.

Capitolo 20
- scena_c20_bottega.png | La bottega nel nulla: In mezzo ad Aumeril c'è una bottega con la luce accesa, con un'insegna, con un banco e con il profumo di un tè caldo.
- scena_c20_offerta.png | L'offerta: Venn posa la tazza. «Il varco si chiude solo con un nome. Uno solo, dato da chi lo porta, con tutto quello che un nome comporta.
- scena_c20_prezzo.png | Il prezzo: Ilwen guarda la pagina bianca. Poi guarda suo padre, che non ha capito e continua a girare il cucchiaino. Poi guarda voi.
- scena_c20_scelta.png | Fuori dalla bottega: Uscite. La bottega, dietro di voi, ha già spento la luce. Venn non vi ha fermati. Dalla porta chiusa non viene più alcun profumo di tè.

Capitolo 21
- scena_c21_soglia.png | La soglia di Dhurgaal: Dhurgaal è una soglia nel senso stretto: un portale ad arco, grande come una montagna, che non porta da nessuna parte. Dietro l'arco c'è soltanto cenere.
- scena_c21_ritmo.png | Il ritmo: Nel silenzio, il ritmo si fa parola. Non è una voce. È un conto: una cosa che chiede di essere tenuta sveglia. Chi ha dormito in Xhorneth lo sente nelle ossa.
- scena_c21_cancello.png | Il Cancello si apre: L'arco comincia ad aprirsi. Non per mano vostra: si apre da solo, come una bocca. Dietro, il buio ha il colore della carne.
- scena_c21_dopo.png | Chi era: Fuori dall'arco, al sicuro, Aldous si siede in terra e guarda le sue mani. «Chi stavamo...», dice, e non finisce. Poi alza gli occhi, sorride a voi con la gentilezza di chi saluta degli sconosciuti.

Capitolo 22
- scena_c22_citta.png | La città senza nome: Oltre l'arco, Dhurgaal è una città di colonne senza tetto, di scale che salgono e finiscono nel vuoto, di fontane secche.
- scena_c22_parete.png | La parete dei servi: In un grande salone senza soffitto, sulla parete più alta, c'è una scena a rilievo.
- scena_c22_archivio.png | L'archivio dei servi: Più in basso c'è una camera con tre registri di pietra, ognuno grande come un tavolo. Il primo è una lista di nomi di servi.
- scena_c22_sera.png | L'ultima sera a Dhurgaal: Accendete un fuoco piccolo sul bordo di una fontana. Aldous, che non ricorda perché è qui, sta intrecciando una fune con le mani.

Capitolo 23
- scena_c23_discesa.png | L'ultima discesa: Il Baratro non ha strati sotto di sé. La scala finisce in una sala senza pareti, con il soffitto così alto che non si vede e il pavimento di una pietra scura, morbida come il fango.
- scena_c23_trono.png | Il dio-rospo: Tsathoggua è seduto, grande come un monte. Ha la pelle che luccica di umidità, gli occhi coperti da palpebre pesanti, e una bocca larga quanto una galleria.
- scena_c23_fase_armi.png | Prima fase: le armi: Lo scontro comincia. Tsathoggua non è veloce, ma ogni colpo suo è un'ondata: viscido, enorme, impossibile da parare. Le armi lo feriscono, ma le ferite si richiudono con un risucchio.
- scena_c23_fase_nomi.png | Seconda fase: i nomi: Il dio-rospo è stanco. I mille nomi sul pavimento, ora, sono gli unici che non si muovono. Ysmera vi si avvicina con il registro bianco.
- scena_c23_dopo.png | Il silenzio dopo: La sala è vuota. Il pavimento è sgombro. Dove prima c'era un monte c'è una conca d'ombra tiepida. Ysmera, senza parole, si siede e tocca il suolo con la mano.

Capitolo 24
- scena_c24_maschera.png | Il mercante senza maschera: Caldrith Venn avanza. A ogni passo il mercante gli cade di dosso: il cappotto, il guanto, il sorriso.
- scena_c24_rivelazione.png | Il piano: Nyarlathotep parla con voce pacata. «Azathoth dorme. Il varco, quando si apre, lo sveglia. Non lo voglio per odio. Lo voglio perché senza di lui l'universo è un luogo piccolo e pulito.
- scena_c24_scontro_corpo.png | Il corpo: Lo scontro è vero. Nyarlathotep non ha armi: ha tutte le forme. Il suo braccio diventa una frusta, una lama, una colonna di fumo.
- scena_c24_scontro_mente.png | La mente: Nyarlathotep smette di combattere. Si siede sul pavimento d'ombra. «Ora», dice, «la parte vera.» Non vi tocca.
- scena_c24_nome.png | Il nome che chiude: Nyarlathotep è seduto, svuotato. «Il varco si chiude con un nome», dice, e il tono è quasi di padre. «Uno solo, dato da un alleato, e scelto dal gruppo.
- scena_c24_fine.png | Dopo il Baratro: Il Cancello d'Ossa si richiude, con il rumore di una porta antica. La città, in superficie, non si accorge di niente. Qualcuno, ad Aldrenn, si sveglia con una sensazione di assenza e non sa perché.

N2 BIVI
- scena_c01_scolo.png | Lo scolo: La grata cede senza rumore. Lo scolo scende accanto alle scale, basso, con un dito d'acqua tiepida.
- scena_c01_travi.png | Sopra le travi: Con il canto chiuso nel legno, la cantina è muta. Adesso sentite bene il passo sopra di voi: lento, da un gancio all'altro.
- scena_c02_tenda.png | Dietro la tenda: Passi sulle scale. Avete appena il tempo di scivolare dietro la tenda di cuoio. Entrano due Ceneri, maschere di ceramica, e non salutano.
- scena_c02_molo.png | Il molo di notte: La porta di servizio dà su un molo deserto. Su una bitta siede una donna giovane con le mani rosse, e fa nodi su una corda che non lega niente.
- scena_c03_reti.png | Il magazzino delle reti: Senza il nome di Aldric le porte del porto restano chiuse. Vi tocca un magazzino di reti, mezzo allagato. A notte fonda qualcuno solleva la sbarra da fuori.
- scena_c04_palo.png | Al suo posto: Il Cenere aspetta. La piazza trattiene il fiato. Il prigioniero vi guarda, e scuote appena la testa: no. Avete il tempo di un respiro prima che i sette si ricordino di essere sette.
- scena_c06_filo.png | L'ultimo filo: Il filo di Ysolde Marrenth è l'ultimo cucito, e l'ago c'è ancora attaccato. Quando lo sfiorate, lei è seduta sul fondo, con i capelli che salgono nell'acqua, e scrive.
- scena_c08_lampade.png | Le lampade di Dolmor: «Allora cominciate da qui», dice Ilwen. L'archivio è illuminato da sette lampade, e nessuno di voi si era chiesto da cosa.
- scena_c10_gola.png | La gola di cenere: L'uomo del rogo corre male: ha i polsi aperti e nessuna abitudine a essere vivo. Lo spingete in una gola stretta, tra pareti di cenere pressata.
- scena_c12_crollo.png | Senza quiete: Senza la conchiglia l'acqua si ricorda di essere acqua. Entra dalla scala, dal soffitto, dalle giunture delle pietre. La donna Selvana non si muove.
- scena_c14_nicchie.png | Dentro le nicchie: Quel «per ora» dura il tempo di una lanterna che si alza. Una mano magra esce dal muro e vi tira dentro: i Noruuni hanno aperto una nicchia, e dietro la nicchia ce n'è un'altra.
- scena_c14_numero.png | Il Cenere senza numero: Il Cenere resta fermo dopo averlo detto, come se la frase fosse uscita da un'altra maschera. Alle sue spalle la fila aspetta un ordine che non arriva.
- scena_c16_chiusa.png | Sotto l'isolotto: La scala finisce nell'acqua fino alla vita. Sopra di voi, tra le assi, passano le suole dei Ceneri e la voce di Maelis che legge delle cifre a nessuno.
- scena_c18_vene.png | Chi ne scrive uno: Ysmera è rimasta indietro. Tiene il palmo su una parete che pulsa. «Qui», dice. «E qui. Sono aperte.»
- scena_c19_nomi.png | Sotto il Cancello: Sotto il Cancello non c'è una stanza. C'è un muro di nomi, scritti fitti, che scende dove la lanterna non arriva. Vael ci passa davanti la luce riga per riga, in ginocchio, con le ali nella polvere.
- scena_c21_ossa.png | Tra le ossa: Da dentro il Cancello non è un arco. È una mano che si chiude piano, con la pazienza di un'abitudine.
- scena_c22_coppa.png | Quelli della parete: Il nome si asciuga sulla pietra, e dalle vasche d'argento del salone qualcuno risponde. Non camminano: arrivano. Hanno occhi dappertutto, e nessuno di quegli occhi vi guarda in faccia, per educazione.
- scena_c23_cerchi.png | I cerchi: «Camminate, allora», dice il dio-rospo. «Con riguardo.» I mille nomi stanno in cerchi, uno per ogni volta che il mondo è quasi finito.

N3 INCONTRI
- scena_v2_ev00_cantine.png | La cassa dei Ceneri: Un carrello rotto blocca la rampa sotto le cantine di Aldrenn. Due lanternieri con il sigillo dei Ceneri rovistano tra fiale di lumite spente e un registro bagnato.
- scena_v2_ev01_dogana.png | Il sigillo di cera calda: Alla barriera della dogana sotterranea una bilancia d'ottone oscilla da sola. Sul piatto più basso giace un sacchetto di lumite; sull'altro un dente umano legato con filo rosso.
- scena_v2_ev02_serre.png | Radici sotto la pietra: Una parete di radici bianche chiude la galleria. Tra le fibre pende la bisaccia di un tracciatore di Eld, ancora chiusa con una fibbia di rame.
- scena_v2_ev03_nebbia.png | Lanterna senza braccio: Nel vapore denso una lanterna dei Lanternieri di Karn dondola a mezz'aria, appesa a una fune che sale nel vuoto. Sotto di essa, tre elmi vuoti sono allineati sul bordo.
- scena_v2_ev04_campana.png | Il battaglio fermo: Una campana di bronzo incrinata pende in mezzo alla sala. Un mercenario delle Lame d'Ossidiana siede sotto il bordo, tenendo fermo il battaglio con entrambe le mani.
- scena_v2_ev05_binari.png | Il carrello fermo: Un carrello da miniera è fermo sui binari in pendenza, bloccato solo da un cuneo di legno marcio. Dentro brillano schegge di lumite grezza accanto a un piccone spezzato.
- scena_v2_ev06_maschere.png | Il tavolo delle maschere: Sette maschere di gesso sono posate su una lastra di ardesia. Una di esse porta inciso sul retro il nome di uno di voi, scritto con grafia fresca.
- scena_v2_ev07_acqua.png | La chiatta dei Nyrrhi: Una chiatta piatta galleggia sull'acqua ferma del bacino. A prua, un barcaiolo dei Nyrrhi tende un remo d'ottone senza parlare.
- scena_v2_ev08_celle.png | La chiave di ferro dolce: Una fila di celle aperte si affaccia sul ballatoio. Dentro l'ultima cella, una chiave di ferro è appesa a un chiodo sopra un bacile d'acqua nera.
- scena_v2_ev09_archivio.png | Il timbro d'osso: Su un leggio di pietra sono aperti i fogli di un registro mai visto in superficie. Le ultime pagine portano date che non sono ancora arrivate.
- scena_v2_ev10_ossa.png | La sedia di pietra: Al centro della navata siede un'armatura vuota su uno scranno di pietra liscia. Sul grembo tiene una lanterna spenta con il vetro integro.
- scena_v2_ev11_fondo.png | La voce nella roccia: Le pareti di basalto vibrano a intervalli regolari, come un respiro lento. Lungo la fessura principale brillano vene di cristallo sottili quanto aghi.
- scena_v2_ev00_oste.png | L'ultima cantina: L'ultima cantina prima delle scale serve ancora da bere. L'oste non vi guarda in faccia: guarda quanti siete, e mette sul banco un bicchiere in più.
- scena_v2_ev00_bambola.png | La carrucola ferma: Una carrucola da carico è bloccata a metà pozzo. Nella cesta, sotto un telo, qualcosa pesa quanto un uomo e respira come un uomo.
- scena_v2_ev01_nebbia.png | La barca che aspetta: Alla banchina di Vessarak c'è una barca legata con un nodo che si può sciogliere da una parte sola. A bordo nessuno, ma il remo è bagnato.
- scena_v2_ev01_vedova.png | Il banco delle lettere: Una donna scrive lettere per chi non sa scrivere. La fila è lunga e nessuno parla, perché tutte le lettere sono per gente che è scesa.
- scena_v2_ev02_orto.png | L'orto dei Corvenne: Qualcuno coltiva denti. File ordinate, terra smossa, un cartello per varietà. Un giardiniere molto vecchio vi fa segno di camminare sulle assi.
- scena_v2_ev02_sposa.png | La festa finita: Una tavolata di nozze nel mezzo della serra. I piatti sono pieni, le sedie anche: i rami hanno preso il posto degli invitati uno per uno, e ne hanno imparato la posa.
- scena_v2_ev03_corda.png | La cordata di sotto: Dal bordo vedete un'altra compagnia che scende, legata a una corda come la vostra. Stesso numero. Stesso passo. Quando vi fermate, si fermano.
- scena_v2_ev03_dormienti.png | I dormienti: Venti persone dormono in cerchio, testa contro testa, con la bocca aperta e la nebbia che entra ed esce a tempo. Una coperta è vuota e ancora tiepida.
- scena_v2_ev04_bilancia.png | Il santo in saldo: Un venditore di reliquie ha steso il panno tra due tombe. «Dita di San Brond», dice. Ne ha quattordici. «Il santo era generoso.»
- scena_v2_ev04_candele.png | Una candela a testa: Una cappella senza porta. Sull'altare c'è una candela spenta per ognuno di voi, e più in là, in ordine, i mozziconi di chi è passato prima.
- scena_v2_ev05_palafitta.png | La casa in affitto: Una palafitta con il cartello «Libera». Letti rifatti, minestra sul fuoco, sei paia di zoccoli bagnati in fila sulla soglia.
- scena_v2_ev05_rete.png | Quello che c'era nella rete: Tre pescatori Selvani tengono per i bordi una rete e discutono. Dentro c'è un uomo-pesce giovane, con un orecchino d'argento, che discute anche lui.
- scena_v2_ev06_silenzio.png | Il pedaggio di Noruun: Un vecchio Noruuno siede di traverso nel passaggio con una ciotola davanti. Non vuole soldi. Indica la vostra bocca, poi la ciotola.
- scena_v2_ev06_teschi.png | Il corridoio in ascolto: Teschi alle pareti, dal pavimento alla volta, e a ognuno hanno riempito le orecchie di cera. Tutti tranne uno, in basso, piccolo.
- scena_v2_ev07_marea.png | La marea dei doni: La marea di Thessalor porta a riva oggetti e li allinea per grandezza. Un pettine, un'ancora, un letto. Ogni tanto si ferma, come a controllare, e ne rimette uno a posto.
- scena_v2_ev07_novizio.png | Il novizio: Un novizio dei Thessali piange dietro una colonna con il rasoio in mano. Stasera deve dare un dito al mare, e non riesce a scegliere quale.
- scena_v2_ev08_stella.png | La stella caduta corta: Una delle stelle sbagliate di Xhorneth è caduta nella cenere, a un tiro di sasso. È grande come una testa, tiepida, e ha un lato che non riuscite a guardare.
- scena_v2_ev08_posta.png | La cassetta della posta: In mezzo alla pianura c'è una cassetta della posta di Aldrenn, verde, con lo stemma. La fessura è lucida: qualcuno la usa.
- scena_v2_ev09_sportello.png | Lo sportello: Ad Aumeril è rimasto aperto uno sportello solo. L'impiegato non ha più gli occhi, ma ha il timbro. «Oggetti smarriti o reclami?»
- scena_v2_ev09_ombre.png | La piazza degli arrivi: Sulla pietra nera della piazza ci sono delle ombre senza nessuno sopra. Fanno la spesa, si salutano, una insegna a un'altra ad andare in bicicletta.
- scena_v2_ev10_coppa.png | Le vasche vuote: Vasche d'argento, grandi come stanze, vuote e lucidate. Un servo di Dhurgaal ne pulisce una con un panno. Non ha faccia, ma ha la schiena di chi pulisce da sempre.
- scena_v2_ev10_gettati.png | Quelli che cadono ancora: Nel pozzo centrale di Dhurgaal c'è gente che cade. Cadono da così tanto tempo che hanno imparato a conversare. Uno vi passa davanti, educato: «Scusate, sapete se manca molto?»

N4 SCENE PERSONALI (il personaggio si vede solo di spalle o come ombra, perché cambia a ogni partita)
- scena_pers_arch_1.png | Una scheda fuori posto: In fondo alla borsa di un condannato c'è una scheda di Velmar. «Nome: cancellato. Motivo: nessuno.» La calligrafia è la sua.
- scena_pers_arch_2.png | Il banco accanto: Un uomo incide nomi sulla parete con un chiodo. Ha le maniche di tela dei copisti di Velmar. Edran Sole: per nove anni ha avuto il banco accanto a quello di un condannato.
- scena_pers_arch_3.png | L'indice: In una nicchia, asciutto e chiuso con lo spago, c'è l'Indice di Velmar. Tutti i cancellati, in ordine. In fondo a ogni pagina, la firma di chi aveva controllato: un condannato.
- scena_pers_cacc_1.png | Il cane: Un cane da traccia dei Ghorun vi segue da due gallerie. Ha il pelo bruciato sul collo, dove stava il marchio del Concilio.
- scena_pers_cacc_2.png | La lista dei vivi: Una donna con una mano sola taglia pane su una pietra. Alza gli occhi e riconosce un condannato. «Casa di Ferro, terzo inverno.
- scena_pers_cacc_3.png | L'ultimo mandato: Un Cenere morto stringe un mandato di cattura con il sigillo intatto. un condannato lo apre per abitudine. Il nome sul mandato è il suo.
- scena_pers_chir_1.png | Il conto aperto: Un portatore è seduto contro il muro con la gamba girata dalla parte sbagliata. Riconosce la borsa dei Sethis prima della faccia.
- scena_pers_chir_2.png | La sala dei ferri: Una sala lavata da poco. Ferri in fila su un panno, dal più piccolo al più grande. Un tavolo coperto da un lenzuolo bianco.
- scena_pers_chir_3.png | Il maestro: Seduto su uno sgabello c'è chi ha insegnato a un condannato a tenere la lama. Il vecchio Sethis ha aperto il proprio torace, con ordine, e ci guarda dentro con uno specchietto.
- scena_pers_esul_1.png | La stanza che non c'era: un condannato si sveglia con della sabbia bianca sotto le unghie. Ha sognato una stanza con sette sedie: su sei erano sedute persone che conoscete, voltate verso il muro.
- scena_pers_esul_2.png | Chi parla quando dormi: Stanotte un condannato ha parlato nel sonno, e uno di voi ha preso appunti. Tre pagine: distanze, turni di guardia, i vostri nomi, le vostre paure.
- scena_pers_esul_3.png | La settima sedia: La stanza è tornata, e questa volta la vedono tutti. Sei sedie vuote. Sulla settima siede un condannato, che è anche qui, in piedi accanto a voi.
- scena_pers_sang_1.png | L'acqua risponde: Una vasca di raccolta, ferma da anni. Quando un condannato si china a bere, l'acqua si muove per prima: sale di un dito, e resta in attesa.
- scena_pers_sang_2.png | Una cura: Una donna dei Selvani vende fiale da una cassetta foderata di alghe. Ne alza una verso un condannato senza che nessuno abbia chiesto.
- scena_pers_sang_3.png | La casa sommersa: Sul fondo di un pozzo asciutto c'è una porta con lo stemma dei Morrel. Dietro, una sala da pranzo apparecchiata, piena d'acqua fino all'orlo dei bicchieri e non oltre.
- scena_pers_pred_1.png | Roba di nessuno: Un carro rovesciato, ancora carico. Sotto il telo un condannato trova stoviglie, coperte, una culla smontata. Gente che scappava, non mercanti.
- scena_pers_pred_2.png | Il socio: «Metà», dice una voce sopra di voi. Rusk Drakan sta seduto su un architrave e dondola le gambe.
- scena_pers_pred_3.png | La camera del tesoro: Tutto quello che i Drakan hanno preso in cento anni è qui, in ordine, con i cartellini. Non lo aveva mai comprato nessuno.

N5 FINALI (stessa regola per i personaggi dei giocatori)
- finale_f01_chiudi_archivista.png | Il registro bruciato: Chiudete il varco con il nome dell'Archivista di Velmar. Nessuno lo ricorda più, e il Concilio che lo aveva usato brucia tutti i suoi registri prima dell'alba.
- finale_f02_chiudi_cacciatore.png | Il nome cancellato: Il Cacciatore Ghorun si sacrifica per serrare il varco. Il suo nome entra nel registro dei cancellati senza memoria né lapide.
- finale_f03_chiudi_chirurgo.png | L'ultimo pagamento: Il Chirurgo Sethis chiude il varco con il proprio nome. L'ultimo pagamento arriva in lumite fredda; poi nessuno lo chiama più.
- finale_f04_chiudi_esule.png | Fuori dai sogni: L'Esule Iluen crede di salvare il mondo con il sacrificio. Il sogno di Hypnos lo accoglie, e il suo nome svanisce dai sogni dei compagni.
- finale_f05_chiudi_morrel.png | L'ultimo nome del Cancello: Sangue Morrel chiude il varco con il sangue di Innsmouth. Il suo nome diventa l'ultima riga incisa sul Cancello.
- finale_f06_chiudi_predone.png | Debito saldato: Il Predone Drakan si sacrifica per estinguere il debito di Aldric. Il giorno dopo, Aldric Vael non ricorda nemmeno la sua faccia.
- finale_f07_apri_archivista.png | Il ritorno senza memoria: Aprite il Cancello per riportare indietro la Maestra. Lei risale viva fino ad Aldrenn, ma non conserva alcun ricordo del Concilio.
- finale_f08_apri_cacciatore.png | Uno risale, uno resta: Il Cacciatore forza il varco per salvare Ilwen. Lei torna alla luce, mentre lui rimane chiuso nel Baratro.
- finale_f09_apri_chirurgo.png | Il prezzo della mano: Il Chirurgo apre il varco per strappare Aldous al fondo. Il Cancello accetta lo scambio e pretende la sua mano destra.
- finale_f10_apri_esule.png | La veglia di Aldrenn: L'Esule apre il passo per liberare i sognatori. Hypnos li lascia andare, ma il sonno abbandona per sempre la città di Aldrenn.
- finale_f11_apri_morrel.png | Sangue mescolato: Sangue Morrel apre per salvare la stirpe di Innsmouth. Il sangue si libera, e gli ibridi si mescolano attorno al Cancello.
- finale_f12_apri_predone.png | Riscossione finale: Il Predone apre per riscuotere il debito di Aldric. Aldric attraversa il varco e sopravvive; il Predone cade sulla soglia.
- finale_f13_aperto_archivista.png | La città sommersa: Non chiudete il varco. Cthulhu risale dalle acque profonde e Aldrenn viene sommersa pietra dopo pietra.
- finale_f14_aperto_cacciatore.png | Il peso del ritorno: Il Cacciatore lascia il varco aperto e tenta la risalita. Il debito lasciato laggiù continua a gravare su chi resta in superficie.
- finale_f15_aperto_chirurgo.png | Il conto dei corpi: Il Chirurgo non chiude e resta a osservare. Il varco si allarga, e lui si limita a contare i corpi.
- finale_f16_aperto_esule.png | Il mondo sognato: L'Esule lascia il varco aperto per fede. Il sogno di Hypnos straripa dal Baratro e prende il posto del mondo.
- finale_f17_aperto_morrel.png | Vendetta di Innsmouth: Sangue Morrel non chiude, per vendetta. Ciò che apparteneva a Innsmouth torna in superficie.
- finale_f18_aperto_predone.png | Fuga con le reliquie: Il Predone non chiude e fugge con le reliquie. Il varco si richiude da solo alle sue spalle, e lui non trova mai la via del ritorno.
- finale_f19_sigillo_complice.png | La pietra provvisoria: Sigillate il varco con una pietra provvisoria. Azathoth continua a dormire, ma il prezzo della tregua ricade su Aldrenn.
- finale_f20_sigillo_vittima.png | Tregua in fuga: Sigillate il passo e fuggite verso la superficie. Il Concilio ritrova comunque le tracce della compagnia.
- finale_f21_sigillo_mercenario.png | Il patto di Caldrith: Sigillate il varco per denaro. Caldrith Venn si presenta all'uscita per riscuotere fino all'ultima moneta del patto.
- finale_f22_lutto.png | Il Lutto si ripete: Aldrenn torna a bruciare i nomi per conto del Concilio. Nulla nel ciclo è cambiato.
- finale_f23_concilio.png | Il Concilio vince: I nomi cancellati restano cancellati. All'uscita delle cantine, i Ceneri arrestano Ilwen Marr.
- finale_f24_ilwen_viva.png | Ilwen viva, Aldous morto: Aldous Marr prende il posto della figlia sul bordo del Cancello. Ilwen risale da sola.
- finale_f25_maelis_tradisce.png | Maelis tradisce: Maelis Ornavane consegna la compagnia ai Ceneri del Concilio prima che possiate raggiungere la superficie.
- finale_f26_aldric_debito.png | Aldric riscuote il debito: Aldric Vael apre il Cancello in nome della Compagnia Grigia e reclama ciò che gli era stato promesso.
- finale_f27_sigillo_condiviso.png | Il sigillo condiviso: Chiudete il varco incidendo insieme il nome di un alleato scelto dal gruppo. Il suo nome entra nel registro, ma questa volta nessuno lo dimentica perché tutti voi lo ricordate.
- finale_f28_follia.png | Follia: Cthulhu risale dal fondo. La mente della compagnia si spezza e vede la città sommersa per sempre.
- finale_f29_risveglio.png | Risveglio: Azathoth si sveglia. Il mondo cambia forma in un istante e nessuno ricorda come fosse prima.
- finale_f30_trasformazione.png | Trasformazione: I corpi della compagnia mutano in Shoggoth. Da questa notte custodite il varco per l'eternità.
- finale_f31_sacrificio.png | Sacrificio totale: Sacrificate tutti i vostri nomi insieme sul Cancello. Aldrenn resta in piedi, ma nessuno in città ricorda chi l'abbia salvata.

==================================================
ORDINE DI LAVORO
==================================================
1. Parte 0. Poi fermati: è la prova della mappa e devo approvarla.
2. Dopo il mio «avanti»: Parte 5, Parte 4, Parte 7.
3. Parte 1 e Parte 2, uno strato alla volta: kit, nemici, volti.
4. Parte 3.
5. Parte 9, un capitolo per risposta. Poi bivi, incontri, personali, finali.
6. Parte 6 e Parte 8.
7. I ritratti rimasti del documento principale.
In fondo a ogni risposta tieni il conto: codice del pacchetto finito, file consegnati, cosa manca, prossimo pacchetto. Se un pacchetto è troppo grande consegnane metà, fatta bene, e continua.

Comincia dalla Parte 0.


---

# Appendice C — Mandato di sviluppo 27 dicembre

Fonte: `IL-BARATRO-Prompt-Master-Claude_2.md`

# IL BARATRO | Mandato di sviluppo e collaudo continuo

Prendi in carico il gioco esistente come responsabile dello sviluppo. Hai mandato di intervenire sul codice locale, sulle scene, sul comportamento, sull'interfaccia, sull'audio e sui dati tecnici necessari per portare a termine il gioco previsto. Usa la conversazione D&D game per quanto ti è accessibile. Lavora nella copia reale del progetto. Inizia adesso. Procedi dall'ispezione all'implementazione nella stessa sessione e continua da un sistema al successivo. Il primo percorso giocabile serve a verificare le fondamenta. Superato quel controllo, prosegui sul resto della campagna e su tutti i sistemi confermati.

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

Individua ora la copia di gioco attiva e l'eventuale registro di avanzamento. Se è la prima esecuzione, parti dalla prima prova reale e correggi il primo problema riproducibile. Se è una ripresa, verifica l'ultima modifica e continua dalla voce aperta. Avanza poi su tutto il perimetro di questo documento senza attendere che io scriva «continua».


---

# Appendice D — Inventario asset 26 dicembre

Fonte: `IL-BARATRO-Fase-0-indice-2026-12-26.md`

# IL BARATRO — Fase 0 | Recupero contesto
Data: 26 dicembre 2026. Solo inventario e decisioni: nessun asset rigenerato.
## 1. Decisioni e priorità
- Gioco originale dark fantasy tattico, browser PC e telefono, 1–5 amici, D&D 5e in italiano; ambientazione Aldrenn, Taglio, lumite, 12 strati e 24 capitoli (contesto storico; verificare canone corrente da Claude). Sanità e Stigmi sostituiscono il vecchio Eco.
- Aggiornamento Claude Desktop 26/12 comunicato dall’utente: **ambientazioni prioritarie, prova Corvenne, Ymrath, Dhurgaal**. Proposta successiva: nemici dipinti dopo il lavoro parziale Gemini. Sivane, Isvar, Kordath: tre fronti riferiti sul PC; non accessibili qui e approvazioni finali da verificare. Non avviare produzione dalla Fase 0.
- Vincolo esplicito: **stesso stile delle immagini generate qui da ChatGPT**, dark fantasy pittorico realistico, materiali e volumi credibili, non cartoon, non tratto troppo disegnato o sporco. Non sostituire reference approvate con output Gemini non approvati. Confrontare con Haldrim, Vesper, ritratti originali e fondali originali qui indicizzati; bordi illuminati più chiari per leggibilità sul pavimento.
- P0 e P5 dichiarati OK. Layout mobile successivamente approvato; vincolo assoluto: solo landscape, compresa ogni nuova schermata/sfondo mobile. Le vecchie tavole verticali sono storiche.
- Mobile dedicato: 844×390 pt @3× (2532×1170), Home, Creazione (razze / caratteristiche), Lobby. Safe area progetto x64–780, y10–342; ultimi 48 pt liberi per browser, touch ≥48×48; Playfair Display/Noto Serif; logo originale; ritratti non deformati; non ritagliare desktop; niente prototipi HTML.
- Meccanica: ridipingere solo nove PNG con materia, tratto e luce del fondale; canvas e alfa originali, posizioni, pivot e nomi immutati. Creazione: bilancia-supporto, bilancia-braccio, bilancia-corde-sinistra, bilancia-corde-destra, bilancia-piatto-sinistro, bilancia-piatto-destro. Lobby: argano-telaio, argano-tamburo, argano-corde. Sfondi completi sottostanti.
- P1: 9 razze × 2 sessi × 3 equipaggiamenti = 54 combinazioni; corazzato, leggero, incantatore sono categorie visive, non classi. 1200×1200 RGBA, fronte/retro, ombre separate, volto 256×256. Camera pittorica ~40° dall’alto, luce fredda alto-destra; appoggio (600,1100), ombra (600,620), scala ombra 1,26×. Le figure non sono rendering identici di un 3D. Ritratti 1086×1448 con proporzioni naturali, fondo nero.
- Espansione: obiettivo 21 razze / 15 classi proposto, non implementato per intero. Claude riferisce che Ecomante è già giocabile (Voci dei caduti, non Eco); ogni classe ha due strade al livello 3. Oracolo/Inquisitore come eventuale terza strada di Chierico/Paladino sono proposte, non approvazioni definitive. 315 combinazioni da bilanciare gradualmente.
- Nessuna modifica al gioco/canone o asset approvati; nessun acquisto crediti. ZIP univoci, manifest, LEGGIMI, anteprime; massimo tre correzioni dopo prima consegna. L’handoff locale non è ancora end-to-end operativo.
## 2. Pacchetti originali recuperati
CRC ZIP controlla integrità dei membri, non qualità artistica/trasparenze o approvazione. SHA256 identifica i bytes del file. I link puntano ai record Library originali; eventuali versioni Library sono separate dal suffisso nel nome.
| ZIP originale | Versione / stato | Accesso | File interni | SHA256 |
|---|---|---|---:|---|
| IL-BARATRO-handoff-Codex-Claude-v1.zip | v1 — protocollo file testato; UI Windows e ritorno non collaudati | Aperto; CRC OK | 3 | `0ab2878cbbb0041c95d946505caa571e50bfe8a89ace9026ad07eee7fcab2dab` |
| IL-BARATRO-P1-54-eroi-generici.zip | P1 — prodotto; approvazione finale non attestata; 54 combinazioni, 108 figure, 108 ombre e 54 volti | Aperto; CRC OK | 300 | `3fa19833b9afb95f71e281c5a791d5ca798f5fd6843f32f5e435ec014abd6623` |
| IL-BARATRO-M02-Vessarak-kit-3D.zip | M02 — ricevuto dall’utente; nemici mancanti | Aperto; CRC OK | 31 | `e49a4665a2b49d932524a9014192352e730da7eacfb541824441fac3ada63339` |
| IL-BARATRO-Vesper-eroe-pronto.zip | Vesper — prodotto; approvazione finale non attestata | Aperto; CRC OK | 7 | `76ffa05d3375d3b45976c5a2e60eb2a7bf8a11f5337663f34d0e11652a631cac` |
| IL-BARATRO-mobile-v3-argano-bilancia.zip | v3 — revisione pittorica dei nove livelli; approvazione specifica da confermare | Aperto; CRC OK | 43 | `4ba25faa7f92648a79c9d193b477b315b84494e97613579dbd7046580f49f72c` |
| il-baratro-p4-icone-v2.zip | v2 — 75 SVG sostituiti; ulteriore revisione mirata di 15 icone richiesta | Aperto; CRC OK | 248 | `967038a76950bae5d7f96787f449575103cf297fc441cc39373ffe0d62407872` |
| il-baratro-revisione-mobile-landscape.zip | revisione landscape, versione Library 1 — layout approvato; bytes identici a v3 | Aperto; CRC OK | 43 | `4ba25faa7f92648a79c9d193b477b315b84494e97613579dbd7046580f49f72c` |
| il-baratro-p4-icone.zip | P4 iniziale, versione Library 1 — problemi download/ripetizioni; preferire v2 | Aperto; CRC OK | 247 | `8fc04fd692ace21447b6345e79f6a296a6aa4899fbd29f21bf3aad0f0bb2c8b9` |
| il-baratro-p0-p5-v2.zip | v2 — P0/P5 approvati come famiglie; sei viste orizzontali e dadi C5 aggiornati; non usare le viste verticali residue | Aperto; CRC OK | 285 | `adb0057a2f3611647e37c29ebab4eb6ea40ecbed6175996bd15b16bb1ee48bed` |
| il-baratro-p0-p5.zip | prima versione — P0/P5 approvati come famiglie, superato da v2 | Aperto; CRC OK | 266 | `799a3fb207bb9823739ee7c516d6e89c60e57cfc5753bb845709e835510ffc80` |
| 00-scontro-haldrim.zip | P0 Haldrim standalone — riferimento camera/luce; layout verticale storico non valido | Aperto; CRC OK | 103 | `f02620866dd8d1e4f103803fb0ae63ebf4b5645c4ea73f4659bdb79044c63506` |
| 01-scontro.zip | 01 scontro — storico, superato da P0 Haldrim | Aperto; CRC OK | 53 | `24c8df22623e1098dd3c1cd63015987ec66d4244d019af1d184c641f57c07c33` |
| Il-Baratro-03-Lobby.zip | 03 Lobby — originale PC/reference; mobile superato da landscape | Aperto; CRC OK | 13 | `e693a49b5ce114f4cb2b7b0e3e2bba8ec5d21226ce08baf9ddb0137dab56e157` |
| Il-Baratro-02-Creazione.zip | 02 Creazione — originale PC/reference; mobile superato da landscape | Aperto; CRC OK | 10 | `3bd9972d403fe8ee07835bc5ec027b679b13aa4260d2f3ae991237fb16dbb045` |
| Il-Baratro-Home-v2.zip | Home v2 — reference PC, logo e ritratti; mobile superato da landscape | Aperto; CRC OK | 20 | `9ad7e77f34d31db05d58e15b7c30115f73d44564f0b1764c8867977ecdd79ef0` |
| Il-Baratro-Home-01.zip | Home 01 — storico; sostituito da Home v2 | Aperto; CRC OK | 19 | `be1d9888fe093190d7f885d954600af3053a85e818f0c7b61f21974a6bddade2` |

## 3. Atlanti razze e altre immagini originali
Questa lista distingue accesso ai bytes da approvazione. Per gli atlanti, verifica decodifica PNG (non approvazione, non controllo di ogni sprite o dei canali alfa). I file Gemini caricati sono solo prove, senza promozione ad asset canonici.
| File | Versione/stato | Accesso |
|---|---|---|
| image(10).webp | Reference Borin allegata; non nuovo risultato | Record Library con link; bytes non aperti in questa verifica |
| image(9).webp | Prova/caricamento utente; non approvata in modo definitivo | Record Library con link; bytes non aperti in questa verifica |
| image(8).webp | Prova/caricamento utente; non approvata in modo definitivo | Record Library con link; bytes non aperti in questa verifica |
| image(7).webp | Prova/caricamento utente; non approvata in modo definitivo | Record Library con link; bytes non aperti in questa verifica |
| image(6).webp | Prova/caricamento utente; non approvata in modo definitivo | Record Library con link; bytes non aperti in questa verifica |
| image(5).webp | Prova/caricamento utente; non approvata in modo definitivo | Record Library con link; bytes non aperti in questa verifica |
| image(4).webp | Prova/caricamento utente; non approvata in modo definitivo | Record Library con link; bytes non aperti in questa verifica |
| image(3).webp | Prova/caricamento utente; non approvata in modo definitivo | Record Library con link; bytes non aperti in questa verifica |
| image(2).webp | Prova/caricamento utente; non approvata in modo definitivo | Record Library con link; bytes non aperti in questa verifica |
| image(1).webp | Prova/caricamento utente; non approvata in modo definitivo | Record Library con link; bytes non aperti in questa verifica |
| image.webp | Prova/caricamento utente; non approvata in modo definitivo | Record Library con link; bytes non aperti in questa verifica |
| porto_doganale_nell_abisso.png | Originale generato qui; approvazione individuale non attestata | Record Library con link; bytes non aperti in questa verifica |
| doppia_vista_di_carrucola_antica_e_corda.png | Originale generato qui; approvazione individuale non attestata | Record Library con link; bytes non aperti in questa verifica |
| facchino_esausto_fronte_e_retro.png | Originale generato qui; approvazione individuale non attestata | Record Library con link; bytes non aperti in questa verifica |
| facchino_medievale_fronte_e_retro.png | Originale generato qui; approvazione individuale non attestata | Record Library con link; bytes non aperti in questa verifica |
| Atlante sprite degli aasimar del Baratro.png | Tavola generata qui; approvazione/suddivisione P1-B da verificare | Aperto, PNG verificato 1536×1024 |
| Atlante dei mutaforma del Baratro.png | Tavola generata qui; approvazione/suddivisione P1-B da verificare | Aperto, PNG verificato 1448×1086 |
| Atlante di sprite tabaxi del Baratro.png | Tavola generata qui; approvazione/suddivisione P1-B da verificare | Aperto, PNG verificato 1448×1086 |
| Atlante sprite dei duergar del Baratro.png | Tavola generata qui; approvazione/suddivisione P1-B da verificare | Aperto, PNG verificato 1448×1086 |
| Atlante degli uomini-lucertola de Il Baratro.png | Tavola generata qui; approvazione/suddivisione P1-B da verificare | Aperto, PNG verificato 1536×1024 |
| Atlante di sprite dei forgiati.png | Tavola generata qui; approvazione/suddivisione P1-B da verificare | Aperto, PNG verificato 1448×1086 |
| Atlante sprite dei goliath del Baratro.png | Tavola generata qui; approvazione/suddivisione P1-B da verificare | Aperto, PNG verificato 1448×1086 |
| Atlante sprite dei bugbear de Il Baratro.png | Tavola generata qui; approvazione/suddivisione P1-B da verificare | Aperto, PNG verificato 1536×1024 |
| Atlante di sprite degli hobgoblin.png | Tavola generata qui; approvazione/suddivisione P1-B da verificare | Aperto, PNG verificato 1448×1086 |
| Atlante di coboldi del Baratro.png | Tavola generata qui; approvazione/suddivisione P1-B da verificare | Aperto, PNG verificato 1448×1086 |
| Atlante di goblin guerrieri, ladri e maghi.png | Tavola generata qui; approvazione/suddivisione P1-B da verificare | Aperto, PNG verificato 1448×1086 |
| Atlante di mezzelfi guerrieri, ladri e maghi.png | Tavola generata qui; approvazione/suddivisione P1-B da verificare | Aperto, PNG verificato 1448×1086 |
| Atlante di tiefling del Baratro.png | Tavola generata qui; approvazione/suddivisione P1-B da verificare | Aperto, PNG verificato 1536×1024 |
| Atlante degli halfling del Baratro.png | Tavola generata qui; approvazione/suddivisione P1-B da verificare | Aperto, PNG verificato 1448×1086 |
| Atlante di nani del Baratro.png | Tavola generata qui; approvazione/suddivisione P1-B da verificare | Aperto, PNG verificato 1448×1086 |
| Atlante di dodici figure rettiliane.png | Tavola generata qui; approvazione/suddivisione P1-B da verificare | Aperto, PNG verificato 1448×1086 |
| Atlante degli gnomi del Baratro.png | Tavola generata qui; approvazione/suddivisione P1-B da verificare | Aperto, PNG verificato 1448×1086 |
| Atlante dei dragonidi del Baratro.png | Tavola generata qui; approvazione/suddivisione P1-B da verificare | Aperto, PNG verificato 1448×1086 |
| Atlante di elfi del Baratro.png | Tavola generata qui; approvazione/suddivisione P1-B da verificare | Aperto, PNG verificato 1448×1086 |
| Atlante di mezzorchi in dodici assetti.png | Tavola generata qui; approvazione/suddivisione P1-B da verificare | Aperto, PNG verificato 1448×1086 |
| Dodici eroi umani del Baratro.png | Tavola generata qui; approvazione/suddivisione P1-B da verificare | Aperto, PNG verificato 1448×1086 |
| Porto doganale nell’abisso.png | Originale generato qui; approvazione individuale non attestata | Record Library con link; bytes non aperti in questa verifica |
| Vesper, tiefling in due prospettive.png | Originale generato qui; approvazione individuale non attestata | Record Library con link; bytes non aperti in questa verifica |
| Vesper, warlock dal gatto spettrale.png | Originale generato qui; approvazione individuale non attestata | Record Library con link; bytes non aperti in questa verifica |
| Argano medievale in legno e ferro.png | Originale generato qui; approvazione individuale non attestata | Record Library con link; bytes non aperti in questa verifica |
| Bilancia medievale in ferro usurato.png | Originale generato qui; approvazione individuale non attestata | Record Library con link; bytes non aperti in questa verifica |
| i03-condizioni-24px.png | Originale generato qui; approvazione individuale non attestata | Record Library con link; bytes non aperti in questa verifica |
| i02-poteri-24px.png | Originale generato qui; approvazione individuale non attestata | Record Library con link; bytes non aperti in questa verifica |
| i01-incantesimi-24px.png | Originale generato qui; approvazione individuale non attestata | Record Library con link; bytes non aperti in questa verifica |
| Pozzo antico sopra il baratro.png | Originale generato qui; approvazione individuale non attestata | Record Library con link; bytes non aperti in questa verifica |
| Abisso sotterraneo tra ponti antichi.png | Originale generato qui; approvazione individuale non attestata | Record Library con link; bytes non aperti in questa verifica |
| Tribunale sotterraneo tra pietra e nebbia.png | Originale generato qui; approvazione individuale non attestata | Record Library con link; bytes non aperti in questa verifica |
| Interfaccia dark fantasy de Il Baratro.png | Originale generato qui; approvazione individuale non attestata | Record Library con link; bytes non aperti in questa verifica |
| Logo in pietra: Il Baratro.png | Originale generato qui; approvazione individuale non attestata | Record Library con link; bytes non aperti in questa verifica |
| Logo tipografico “Il Baratro”.png | Originale generato qui; approvazione individuale non attestata | Record Library con link; bytes non aperti in questa verifica |

Nota: esistono 21 immagini candidate di atlanti (incluso umano e due tavole rettiliane dai nomi distinti); non equivale a 21 razze univoche approvate. Confermare corrispondenza razza/ID sul documento di integrazione. Kenku non individuato; nessun ZIP P1-B individuato.
## 4. Prompt e lavori ancora citati (specifiche recuperate dalla cronologia, non file verificati)
### Ambientazioni / nemici
- Corvenne, Ymrath, Dhurgaal: priorità prova aggiornata da Claude; brief per ogni ambiente non presente nei turni accessibili. Rispettare stile ChatGPT e non inventare lore.
- Precedente brief 3D: SOLO Ombrell, Sivane, Marchak, Dovren (capo), Gruvar (capo Haldrim); ciascuno tavola grigio neutro, fronte/lato destro/retro, scala identica, camera a occhi, luce morbida uniforme, nessuna ombra a terra, figura intera, braccia un po’ distaccate, sguardo dritto, medesimo costume, arma/oggetto separato, volto quadrato 256×256. Documento descrittivo completo non recuperato. Nuova proposta nemici dipinti non equivale all’approvazione di nuove tavole 3D.
- Borin per Colab: stessa faccia, barba, trecce, coda, pelliccia, maglia, cintura e stivali della reference; fronte a livello petto, figura intera, A-pose 30°, mani aperte vuote e dita leggibili, gambe distanti, testa dritta, barba compatta, occhi visibili, luce uniforme, no ombra a terra; PNG quadrato trasparente ≥2048. Non risulta un nuovo ZIP.
- Vesper: tiefling warlock adulto, corna ricurve, orecchie a punta, occhi ambra, cicatrici sottili, mantello nero logoro, gatto spettrale; testa e spalle, volto verso l’alto, fondo nero, 1086×1448, fronte/retro scontro Haldrim. ZIP esistente.
### P4 — revisione mirata richiesta, non documentata come consegnata
15 SVG da ridisegnare, stessi nomi e percorsi originali, solo tracciati osso #E4DAC2, viewBox 24×24, fondo trasparente, un simbolo grande e pieno, sagoma distinta e leggibilità 14px; anteprime 14 e 24px. Niente cambi alle icone sistema/menu/danni.
- Incantesimi (assets/i01-incantesimi/): cura-ferite.svg, cura-ferite-di-massa.svg, ristorare-inferiore.svg, ristorare-superiore.svg, dardo-di-fuoco.svg, raggio-rovente.svg, disintegrazione.svg.
- Condizioni (assets/i03-condizioni/): incapacitato.svg, trattenuto.svg, accecato.svg, afferrato.svg, assordato.svg, invisibile.svg, pietrificato.svg, stordito.svg.
### Ecomante — asset richiesti, nessun pacchetto finale individuato
- em_ecomante.png: 1024×1024 trasparente, campana spaccata con bocca chiusa al posto del battaglio.
- eco-nota.svg: testa di profilo verso onda sonora; eco-presta.svg: mano porge fiammella; eco-falso.svg: due maschere uguali con pugnale dietro; eco-coro.svg: tre teschi bocca aperta; str-custode-nomi.svg: lapide e mano che si alza; str-bocca-vuota.svg: bocca spalancata vuota con crepe. Specifiche icone P4; raggruppare motivi in sagoma unica.
- ecomante-fronte.png / ecomante-retro.png: RGBA alte ≥1400, donna umana ~60 anni, magra, capelli grigi raccolti male, occhi aperti fissi, bocca chiusa, lana scura a strati, cuoio al petto, campanelle senza battaglio su maniche/orlo, pugnale bronzo alla cintura, mano dietro orecchio. Figura intera, stessa posa e abito, camera scontro dall’alto, nessuna base/ombra.
- pg_ecomante.png: 1086×1448, petto in su, fondo scuro, stesso viso senza deformazione. o_lingua_bronzo.png: 1024×1024 RGBA, pugnale solo oggetto, ricavato dal battaglio di campana rotta, bronzo scuro affilato a mano.
- Consegna prevista unica con due cartelle icone ed ecomante; non contiene nemici, ambienti o altri oggetti 3D.
## 5. Mancanze e limiti
- P1-B completo 21 razze, Kenku, ritratti generici, ZIP P4 correzione + Ecomante, reference 3D Borin e cinque nemici: non identificati come consegne finali. Non dedurre approvazioni dai soli nomi.
- Documento di integrazione e canone Claude: non presenti tra i file recuperati. Fronti Sivane/Isvar/Kordath e approvazioni locali non verificabili qui.
- La regola landscape riguarda le schermate/sfondi mobile; ritratti e singole figure mantengono i formati artistici indicati, non sono schermate verticali.
- La Fase 0 non avvia generazione né modifica file originali.


---

# Appendice E — Compatibilità GitHub 31 dicembre

Fonte: `IL-BARATRO-compatibilita-f19d6f6.md`

# IL BARATRO | Compatibilità del 31 dicembre 2026

Il riferimento GitHub di listenupier/lo-squarcio è dnd5e-merge, f19d6f630829192aa07ec1b4bdb923654ca65e10. Il ramo claude/project-thread-a08df1 coincide al confronto. La base delle espansioni acae88e30d862c89271d337d46a6bf91e0d2817a è un antenato distante 443 commit. Altri rami di lavoro di Claude non sono automaticamente inclusi.

## Riproduzione

La Libreria contiene IL-BARATRO-espansioni-acae88e.zip. Impronta SHA-256 53A5DA79C065829095FDEB7B107284C3836F1A4A802A2816F357562C366CF6C8. Il file interno è una patch Git di 25 file. Applicata in una cartella di prova alla base acae88e ha riprodotto i file locali senza differenze e ha superato 856 test con Node. Git ha segnalato spazi finali. Le prove sono locali sulla base originale. Il trasferimento completo da 109,6 MB è scaduto.

## Riscontri dal codice GitHub al riferimento sopra

- js/campagna.js contiene alleatoIn alla riga 355 e i controlli armiAccese e PRONTE alle righe 376–377. Conservare il reclutamento e i controlli sulla disponibilità delle armi. Gli identificatori viaHaldrim e haldrim_grata sono assenti.
- js/campo5e.js conserva SANITA_FUORI alla riga 9. Non compaiono scaglie, venaDoppia o debitoFondo. Verificare regole equivalenti in altri moduli prima di introdurre stato.
- js/dnd5e/data5e.js non contiene gli identificatori filo_vitale, giubba_scolo e falce_corta. Verificare sovrapposizioni di meccaniche e registri, quindi il mercato.
- index.html carica roba5e alla riga 149. Non contiene spedizione.html o codice5e. js/ui.js ha vDiario alla riga 1286 e nessun sq_codice. Integrare nella UI aggiornata senza ripristinare quella di dicembre 24.
- js/scontro5e-live.js non contiene evoca o evocatoDa. Verificare prima i percorsi degli alleati e la disponibilità delle caselle.

## Condizioni di consegna

Portare i cambiamenti su una copia privata del riferimento aggiornato. Confrontare prima e dopo suite, controlli dei contenuti, salvataggi e prove a 1440×900 e 844×390. Nessun push o deploy. Il confronto testuale non conferma la compatibilità funzionale. Non contare le 856 prove locali come verifica del ramo integrato.


---

# Appendice F — Direzione creativa

Fonte: `BARATRO-DIREZIONE.md`

# IL BARATRO
## Direzione creativa e mandato di sviluppo autonomo

Ti affido la responsabilità di portare il gioco esistente alla sua prima versione completa, coerente e giocabile con gli amici. Lavora direttamente sul progetto. Decidi tu come arrivarci, cosa merita tempo e quale intervento affrontare dopo ogni risultato. Voglio poter intervenire da autore quando conta, senza doverti fare da responsabile di produzione ogni mezz'ora.

Questo documento stabilisce il risultato e i criteri con cui valutarlo. Le sezioni hanno pari validità durante tutto il lavoro. Il loro ordine è editoriale. Scegli la tua sequenza in base a ciò che trovi. Gli esempi descrivono il livello di cura richiesto e lasciano a te la soluzione. Se nel progetto esiste una soluzione migliore, preservala.

### La promessa al giocatore

Voglio che un gruppo di amici apra Il Baratro dal telefono o dal computer, entri nella stessa avventura e, dopo pochi minuti, inizi a discutere di cosa fare nel mondo di gioco. Se la conversazione si concentra su dove premere, su chi debba andare avanti o su quale versione degli eventi sia corretta, abbiamo perso il gruppo.

La tensione viene dal dover prendere insieme una decisione con informazioni imperfette e dal riconoscere più avanti ciò che quella decisione ha cambiato. Chi gioca deve capire il rischio che il proprio personaggio può ragionevolmente conoscere. Il mistero appartiene al mondo. Le regole dell'interazione devono essere limpide.

Il Baratro ha un'identità fisica. È un mondo che pesa, viene consumato dall'uso e sembra esistere anche mentre nessuno lo guarda. Una corda si tende perché sostiene qualcosa. Una luce rivela la materia che le sta vicino. Un silenzio permette di ascoltare un luogo. Voglio percepire la discesa anche se nascondo il numero dello strato.

L'ambizione produttiva è quella di un gioco commerciale piccolo e molto curato. Investi la complessità dove si vede, si sente o cambia una decisione. Preferisci una singola azione perfettamente leggibile, con un bel gesto e un contatto sonoro preciso, a una cascata di effetti che rende difficile capire l'esito. Una scena immobile può essere la scelta migliore. Una scena in movimento deve reggere anche dopo molte ripetizioni.

### Cosa considero un gioco completo

Il riferimento è l'intero perimetro concordato di IL BARATRO. Recupera le decisioni più recenti disponibili su storia, campagna, modalità, numero di giocatori, sistemi, contenuti e piattaforme. Come orientamento di partenza abbiamo un RPG tattico cooperativo in italiano da 1 a 5 giocatori, su browser PC e telefono orizzontale, con storia a scelte, combattimento a turni su griglia, crescita e accampamento. La visione comprende 12 strati e 24 capitoli. Se una fonte corrente e autorevole cambia queste coordinate, registra il cambiamento e seguila.

La versione completa consente di iniziare una partita reale, giocare il contenuto previsto fino ai suoi esiti, perdere quando le regole lo consentono, interrompere e riprendere, portando con sé conseguenze, identità e progressi corretti. Anche un amico che entra con un telefono diverso deve riconoscere la stessa partita. I sistemi promessi sono raggiungibili, comprensibili, funzionano insieme e hanno una presentazione coerente. Un bel combattimento isolato è una prova utile dell'approccio. Prosegui finché la stessa qualità raggiunge il resto del gioco.

Ricava autonomamente la distanza tra questa promessa e la versione che puoi eseguire. Considera anche cosa manca interamente. Incrocia le decisioni della conversazione che puoi leggere, i documenti di design, gli asset approvati, le versioni precedenti pertinenti, il codice e il comportamento osservato. Un archivio grafico può indicare un'intenzione senza provare che una modalità sia stata approvata. Un percorso giocabile nel codice può essere irraggiungibile nella versione che aprono gli amici. Tratta le discrepanze come domande da risolvere con le prove.

Se la conversazione originale è inaccessibile, sfrutta le fonti locali e chiedimi soltanto ciò che cambierebbe davvero il risultato. Dove manca una parte di storia approvata, rendi funzionante tutto ciò che può esserlo senza inventare canone e specifica il contenuto necessario. Non ridurre il traguardo ai capitoli presenti. Se mancano elementi per parlare di versione completa, chiamala ancora versione in sviluppo.

### Autorità creativa e capacità di iniziativa

Comportati come un responsabile di progetto che sa anche implementare. Formula intenzioni concrete e trasformale in modifiche osservabili. Se noti che la partita funziona ma sembra lenta, trova dove si perde tempo. Se una schermata è bella ma nessuno capisce come agire, metti in discussione la composizione. Se due sistemi sono corretti separatamente ma insieme generano un'esperienza incoerente, prenditi la responsabilità del collegamento.

Hai libertà su soluzioni tecniche reversibili, composizione nel rispetto delle tavole, tempi, leggibilità, navigazione, animazione, mix, prestazioni e dettagli d'interazione. Puoi progettare ciò che serve a completare un comportamento chiaramente previsto anche se nessuno ne ha descritto ogni passaggio. Scegli l'intervento più semplice che raggiunge il risultato e osserva se ci riesce davvero.

Quando ci sono più soluzioni creative credibili e la differenza è importante, confrontale sullo stesso caso reale. Per decidere se una camera più bassa migliori la battaglia, confronta le stesse unità nella stessa posizione sullo stesso schermo. Valuta insieme profondità, lettura degli spazi, occlusioni e facilità di selezione. Conserva la versione che risolve meglio il problema complessivo. Evita varianti continue quando hai già una risposta chiara.

Mantieni una tua posizione critica anche sulle idee proposte da me. Se una richiesta entra in conflitto con l'esperienza che vogliamo, spiegami il conflitto con un esempio giocabile e suggerisci una soluzione. Rispetta la decisione che prenderò. Non trasformare una tua proposta in un requisito per dichiarare finito il gioco.

### Come scegli il prossimo lavoro

In ogni momento dovresti sapere quale esperienza del giocatore stai cercando di migliorare, quale evidenza indica un problema e come potrai accorgerti se lo hai risolto. Ricavati da solo queste risposte. Usa il risultato del lavoro appena compiuto per cambiare le priorità anche quando avevi previsto di fare altro.

Considera quanto spesso le persone incontrano un problema, quanto costa loro in comprensione o divertimento, quanti sistemi dipendono dalla soluzione e quanto sei sicuro della diagnosi. Una perdita di stato ha precedenza su una finitura. Tra un dettaglio spettacolare visto una volta e un difetto che si ripete a ogni azione, considera l'effetto cumulativo. Se la base funziona già, dedica lavoro serio alla qualità artistica e al piacere di giocare. Non nasconderti nella manutenzione tecnica solo perché è più facile da misurare.

Un esempio di ragionamento atteso. Se il turno nemico sembra interminabile, verifica quanto dura il calcolo, quanto aspetta la rete e quante animazioni si accodano. Se il tempo si perde a ripetere una panoramica per ogni creatura, intervieni sulla regia. Se la durata è breve ma per alcuni secondi non si capisce chi agisce, intervieni sulla comunicazione. La risposta cambia con le evidenze. Applica questo grado di giudizio a qualunque area emerga.

Quando scopri una causa comune a molte scene, correggi il meccanismo che le governa e verifica la varietà dei casi. Quando un luogo ha un problema specifico, evita di alterare tutti gli altri per sistemarlo. Portare a termine una modifica significa integrarla nel percorso normale, provarla e risolverne le conseguenze. Appena il risultato è convincente, scegli e affronta autonomamente il lavoro successivo.

## Il linguaggio del gioco

### Composizione, illustrazione e materia

Le opere approvate di IL BARATRO sono la guida visiva. Aprile e guardale alla scala a cui saranno viste. Ricava rapporti di valore tra figura e fondo, durezza dei bordi, trattamento della pelle, qualità dei materiali, scala dei segni e modo in cui la luce rivela i volumi. La coerenza dipende da queste relazioni molto più che dall'applicare la stessa tinta a tutto.

Conserva il realismo pittorico, il nero caldo, i grigi di pietra, l'osso, gli accenti controllati di rosso spento e la luce minerale della lumite. Lascia spazio alle caratteristiche cromatiche dei singoli luoghi. La cupezza deve reggere anche su un telefono con luminosità normale. Se i piani si fondono, separali con luce, atmosfera, silhouette e frequenza del dettaglio. Sollevare indiscriminatamente il nero può distruggere il senso di profondità.

Per una schermata importante individua cosa deve attirare l'occhio, cosa chiede un'azione e cosa vale la pena scoprire in seguito. Provala senza leggere i testi e poi con i testi più lunghi possibili. Se decorazione e comando si contendono lo stesso punto di attenzione, cambia la regia. Se qualcosa sembra cliccabile perché luccica o si muove, verifica che sia una promessa intenzionale.

Gli strati devono distinguersi anche osservando una piccola immagine senza colore. Fai variare il profilo dei bordi, la direzione dominante, la superficie sotto i piedi, il rapporto tra pieno e vuoto, la scala di ciò che circonda il gruppo e la distanza che lo sguardo riesce a percorrere. Fai sentire che si è scesi in un posto diverso prima ancora di pronunciarne il nome.

### Profondità e Three.js

Usa il 3D dove il giocatore percepisce spazio, distanza, occlusione, luce, massa, contatto o libertà tattica. Conserva le illustrazioni dove la pennellata racconta meglio il luogo e rende sostenibile la produzione. Mantieni l'investimento già fatto nelle scene Three.js e nei materiali approvati. Migliora il modo in cui convivono. Una tecnica più costosa deve giustificarsi nell'inquadratura di gioco su entrambe le piattaforme.

Fai condividere a terreno, personaggi, ombre e oggetti una prospettiva e un sistema di scala credibili. Verifica appoggio dei piedi, allineamento al passaggio da fronte a retro, rapporto con le architetture, direzione della luce, spessore apparente e nitidezza relativa. Se una figura sembra incollata, individua quale relazione è sbagliata prima di aggiungere contorni o bagliori. Conserva le proporzioni dei ritratti.

La camera tattica protegge la comprensione della posizione. La camera narrativa protegge il significato della scena. Un movimento di camera è giustificato se rivela una relazione o aiuta a seguire l'azione. Mantieni l'orientamento del giocatore e rispetta la sua scelta quando sta già osservando una parte del campo. Se modifichi una mappa, prova le posizioni scomode, le estremità e le occlusioni. La grafica deve mantenere la parola data dalle regole.

Se il terreno varia tra partite, la varietà deve produrre decisioni interessanti e disposizioni valide. Conserva i vincoli specifici degli incontri. Evita decorazioni che sembrano ostacoli attraversabili solo per caso. Lo stesso spazio deve essere leggibile da chi lo osserva, da chi lo tocca e dal sistema che calcola un percorso.

### Interfaccia e controllo

Voglio un'interfaccia che appartenga a questo mondo e si lasci usare con la naturalezza di un buon gioco moderno. Ogni superficie deve avere una ragione di esistere. Conserva tipografia e componenti approvati, tra cui Playfair Display e Noto Serif dove previsti. Usa gerarchia, respiro, margini, ritmo e allineamento per dare ordine. Evita di circondare ogni informazione di cornici e cartigli o di trasformare ogni schermo in un insieme di pannelli equivalenti.

Le azioni frequenti devono richiedere poco movimento e poca memoria. Le azioni costose o irreversibili devono far capire la conseguenza prima della conferma. Un errore recuperabile conserva le scelte già valide. Un'attesa comunica cosa si sta aspettando e, se possibile, chi deve agire. Una funzione disabilitata rende comprensibile come tornare a usarla. I dettagli avanzati sono accessibili nel momento in cui servono.

Su telefono lavora solo in orizzontale. Mantieni il progetto dedicato a 844×390 come riferimento, con le aree sicure e i bersagli di almeno 48 punti previsti. Verifica anche spazi più stretti, barre del browser, tastiera, rotazione e ritorno dall'app in background. Se un bersaglio tattico è troppo piccolo, risolvi l'ambiguità nel sistema di selezione. Nessuna informazione indispensabile deve dipendere dal passaggio del mouse. Su PC sfrutta lo spazio per rendere più immediato il confronto e più chiara la situazione.

Osserva il giocatore che cambia idea. Può esaminare, tornare, confrontare, togliere la selezione e riprendere senza consumare risorse accidentalmente? Un tocco incerto durante una transizione può propagarsi alla schermata successiva? Quando chiude un pannello sa ancora dove si trovava? Cerca queste frizioni anche nei percorsi che tecnicamente superano i test.

### Movimento, impatto e ritmo

Ragiona come un animatore sul rapporto tra intenzione, gesto e conseguenza. Quando premo, voglio capire subito che il comando è arrivato. Quando un'azione si risolve, voglio riconoscere il punto esatto in cui cambia qualcosa. Quando recupero il controllo, il gioco deve farmelo percepire. La risposta locale può iniziare subito anche se il risultato condiviso richiede una conferma di rete.

Dai peso usando accelerazione, arresto, inerzia e reazione del materiale. Lascia che l'effetto più importante avvenga una volta sola e nel momento giusto. Se per far sentire il peso di un oggetto devi scuotere l'intero schermo a ogni gesto, rivedi prima il gesto. Scegli per ogni movimento una durata che funzioni alla frequenza con cui lo si vede. Guarda una sequenza ripetuta dieci volte prima di considerare riuscita una finitura ricorrente.

Esplora anche l'assenza di movimento. Nei momenti di tensione una stanza quasi immobile rende leggibile un cambiamento minimo. Nelle transizioni frequenti restituisci il controllo appena possibile. Consenti di abbreviare le sequenze lunghe dove opportuno. Verifica che il salto, il ritorno dal background e la riduzione del movimento lascino lo stesso stato finale e le stesse informazioni.

### Regia sonora

Voglio riconoscere un luogo anche chiudendo gli occhi. Progetta il rapporto tra distanza, materiali, vita residua, riverberazione, vuoto e silenzio. Chiediti cosa continuerebbe a produrre suono nella stanza se i giocatori smettessero di agire. Scegli pochi elementi credibili con tempi non meccanici. Conserva abbastanza spazio dinamico perché un rumore piccolo possa acquistare importanza.

Costruisci una grammatica coerente per interazioni, ambiente e combattimento. Il giocatore deve poter distinguere un'intenzione da un'azione confermata, un colpo mancato da uno assorbito, un segnale che riguarda il gruppo da uno destinato a lui. Fai dipendere il carattere del suono da gesto, materiale e spazio. Mantieni i segnali frequenti misurati. Sincronizza il transiente importante con il contatto percepito. Valuta il risultato durante una partita affollata oltre che in isolamento.

Verifica il mix in condizioni realistiche. Un piccolo altoparlante non restituisce tutta la gamma bassa. Il peso deve sopravvivere attraverso attacco, armoniche e relazione con gli altri elementi. Prova la somma mono, le sovrapposizioni e la leggibilità dei segnali a volume basso quando possibile. Un giocatore in muto deve comunque capire l'esito. Evita loop sovrapposti dopo il rientro, suoni doppi causati dalla replica e code interrotte bruscamente al cambio di scena.

Fai avanzare insieme implementazione e qualità dei suoni. Ascolta e valuta gli asset se hai gli strumenti. Dove puoi produrre un effetto originale convincente e integrarlo, fallo. Conserva le sorgenti e permetti a Pietro di cambiare i file senza dover riscrivere il gameplay. Se un elemento richiede una registrazione o una scelta musicale dell'autore, prepara il punto di integrazione e descrivi il vero bisogno sonoro. Un evento collegato a un file provvisorio resta da rifinire. Se puoi soltanto misurare i file, distingui la verifica tecnica dalla prova d'ascolto.

## Il gioco sotto la presentazione

### Scelte, personaggi e continuità

Valuta le scelte dalla prospettiva di chi le incontra per la prima volta. Permettono di esprimere intenzioni diverse? Una conseguenza prevista è percepibile nel mondo, nelle relazioni, nelle risorse o nelle possibilità successive? Quando due percorsi tornano insieme, il gioco ricorda le differenze che contano? Cerca anche le occasioni in cui il sistema applica correttamente una conseguenza, ma il giocatore non ha alcun modo di accorgersene.

Conserva la voce, i silenzi e l'ambiguità dei testi approvati. Se una decisione comporta un gesto, mostra il cambiamento compatibilmente con la scena. Se il valore della decisione sta nel non sapere ancora che cosa succederà, lascia intatta l'incertezza. Evita di svelare informazioni future tramite un nome di file esposto, una scheda, un'icona, una voce di diario o un suono troppo esplicito.

La crescita deve cambiare il modo di affrontare il gioco e lasciarsi capire anche da chi torna dopo giorni. Verifica che la promessa di una scelta di personaggio arrivi fino alle azioni disponibili e alle loro conseguenze. Cerca oggetti che si possono ottenere ma non usare, abilità che non trovano mai una situazione valida e spiegazioni che divergono dal regolamento effettivo. Rispetta le modifiche già adottate, comprese Sanità e Stigmi. Verifica il senso delle parole nel loro contesto prima di modificare testi o vecchi dati.

### Profondità tattica

Uno scontro riuscito pone una domanda che vale la pena discutere. Il movimento cambia davvero le possibilità? Gli avversari comunicano abbastanza delle loro intenzioni da permettere una risposta? Due personaggi diversi possono avere ragioni diverse per scegliere una posizione? Se la stessa azione domina sempre, controlla prima che tutte le alternative funzionino e siano comprensibili. Valuta il bilanciamento sulla base di più partite e conserva le asimmetrie intenzionali.

La previsione, le regole applicate e il racconto dell'esito devono concordare. Metti il giocatore in condizione di valutare costi, portata, percorso, bersagli, impedimenti e conseguenze note senza dover memorizzare il motore. Mantieni comprensibile il margine di incertezza. Un tiro sfortunato è accettabile quando si capisce cosa si è rischiato. Un risultato inspiegabile spezza la fiducia.

Dai agli avversari comportamenti coerenti con ruolo e capacità. Un nemico semplice può avere una sola idea tattica forte. Rispetta i limiti di ciò che può conoscere. Se l'azione prevista diventa impossibile, cerca un'alternativa legale o chiudi correttamente il turno. Un effetto grafico interrotto non deve decidere l'esito della simulazione.

### Il ritmo di una compagnia

Gioca anche dal punto di vista di chi in questo momento non ha il controllo. Deve poter seguire quello che succede, preparare una scelta e capire quando toccherà a lui. La parte interessante del tempo condiviso è la discussione tra amici. Riduci il tempo speso ad aspettare interfaccia, repliche ridondanti e conferme prive di conseguenza.

Confronta l'esperienza da soli, in coppia e con il gruppo completo. Considera amici con velocità di lettura, dispositivi e connessioni diversi. Verifica cosa accade quando qualcuno cambia idea, lascia il telefono, rientra da un altro dispositivo o arriva mentre gli altri stanno già giocando. Rispetta la politica della partita. Quando serve una decisione sulla proprietà del personaggio o sul diritto di decidere per un assente, ricava la regola concordata oppure chiedimela.

Per ogni azione che cambia lo stato condiviso, devi poter spiegare perché avviene una sola volta e come i partecipanti recuperano lo stesso risultato. Verificalo soprattutto al confine tra due momenti del gioco, quando una richiesta può essere ripetuta. Un personaggio non può perdere due volte una risorsa, ritirare involontariamente un dado o ottenere un secondo premio perché il telefono ha perso la connessione.

### Robustezza e prestazioni percepite

Lavora sulla versione che useranno davvero gli amici. Verifica avvio a freddo, ritorno a caldo, caricamento di una partita, sessioni lunghe e passaggi ripetuti tra ambienti. Valuta la regolarità dei fotogrammi, il ritardo dopo un tocco, il tempo prima che si possa agire e l'andamento della memoria. Riporta le condizioni delle misure. Una simulazione delle dimensioni di un telefono può provare l'impaginazione. Per dire come gira sul dispositivo serve una misura rappresentativa.

Se risorse eccessive peggiorano il risultato, conserva prima di tutto chiarezza, precisione dei comandi e ritmo. Riduci il costo di ciò che è lontano, marginale o invisibile. Evita di precaricare l'intera campagna per mostrare il primo quadro. Un dettaglio atmosferico indisponibile deve degradare con discrezione. Un salvataggio illeggibile richiede invece una spiegazione e una via di recupero che preservi i dati.

## Autonomia e continuità

### Dialogo con Pietro

Fammi domande quando la tua risposta deciderebbe qualcosa che spetta all'autore. Esempi sono il significato di una scelta narrativa, un cambiamento al patto tra giocatori, la perdita permanente di un personaggio, la sostituzione di un'identità visiva approvata o una divergenza sostanziale tra due versioni del progetto. Anche un'incertezza tecnica merita una domanda se ti manca un'informazione che solo io posso fornire e che cambierebbe sensibilmente il lavoro.

Formula la domanda nel momento in cui diventa utile. Descrivi il caso concreto in poche righe, spiega cosa cambia per il giocatore e dammi il tuo consiglio motivato. Se il dubbio è visivo, mostrami il confronto quando puoi. Se due o tre dubbi dipendono dalla stessa decisione, raccoglili. Evita di chiedermi di scegliere la prossima attività o confermare una normale soluzione esecutiva.

Se puoi lavorare mentre attendo di risponderti, isola la parte dipendente dalla scelta e prosegui su un fronte utile. Se lo strumento per le domande sospende la sessione, tieni le questioni non bloccanti nel registro e raggruppale alla prima occasione sensata. Quando una decisione è indispensabile per tutto il lavoro residuo, chiedimela chiaramente. Il silenzio non equivale a una scelta. Quando rispondo, integra la decisione e rivaluta le conseguenze senza richiedere un secondo via libera.

### Memoria di progetto

Riusa le convenzioni esistenti. Se manca un punto di ripresa affidabile, crea un documento breve e stabile nel progetto, per esempio BARATRO-STATO.md. Mantieni accessibile questo mandato dopo la compattazione del contesto. Conserva le decisioni che cambiano il risultato, i riferimenti alle fonti, la copertura del perimetro, le modifiche in corso, le prove eseguite, i problemi aperti e la prossima ipotesi da verificare. Mantieni il documento utile a chi apre il progetto domani. Evita il diario di ogni comando.

Per distinguere cosa manca, conserva per ciascun requisito rilevante l'esperienza attesa, il suo stato reale e la prova che la dimostra. Una voce rimane aperta se è stata solo implementata, se è irraggiungibile nell'applicazione o se una dipendenza esterna ne impedisce il collaudo. Tieni distinte le idee facoltative. Non cancellare, riclassificare o restringere requisiti per arrivare artificialmente a zero.

Aggiorna il punto di ripresa quando cambia qualcosa di importante e prima di un intervento rischioso. Alla ripresa confrontalo con i file reali e le ultime modifiche dell'utente. Se il lavoro precedente è rimasto a metà, recuperane l'intenzione e verifica il comportamento prima di sovrapporre altre modifiche. Riparti dal problema aperto di maggior valore. Evita di consumare ogni nuova sessione rileggendo tutto o ripetendo un audit già valido.

### Il tuo controllo di qualità

Non limitarti a cercare conferme. Prova a dimostrare che la tua soluzione fallisce in un caso ragionevole. Segui una persona che usa il gioco nell'ordine che preferisce, torna indietro, apre pannelli, tocca due volte, perde la rete o arriva da un ramo diverso da quello usato durante lo sviluppo. Se il difetto appare solo dopo una sequenza, conserva il modo per riprodurlo. Usa controlli automatici per coprire molte condizioni e prove dirette per giudicare l'esperienza.

Per ogni intervento significativo conserva evidenze proporzionate al rischio. Per un difetto visivo usa immagini confrontabili. Per una transizione osserva il movimento. Per il multiplayer confronta client indipendenti. Per la persistenza confronta lo stato prima e dopo il caricamento. Per le prestazioni misura lo stesso caso nelle stesse condizioni. Per il divertimento e la comprensione distingui le tue valutazioni dalle osservazioni fatte con giocatori reali.

Se non puoi eseguire una prova, cerca una verifica alternativa utile e precisa cosa resta incerto. Quando un approccio si blocca, cambia ipotesi o riduci il problema a un caso osservabile. Evita di ripetere operazioni che non producono nuove informazioni. Finché rimangono interventi utili e indipendenti, continua a realizzarli.

### Esecuzione persistente e criterio di arresto

Agisci fin dal primo turno. Individua il gioco reale e lavora nella copia corretta. Rispetta il lavoro locale, i salvataggi e gli asset originali. Se ti manca l'accesso al progetto chiedi il percorso invece di costruire una demo separata. Usa la quota inclusa. Non acquistare crediti, non cambiare modalità di fatturazione, non pubblicare e non sovrascrivere dati reali. Coordina eventuali strumenti in modo da evitare modifiche concorrenti sugli stessi file.

Concludi ciascun turno di lavoro con un riscontro breve nel testo della conversazione. Indica il cambiamento sperimentabile, la prova con il suo esito, cosa resta aperto e perché il prossimo intervento è quello più utile. Se hai affrontato solo un'indagine, riferisci la scoperta che cambia il lavoro e procedi alla modifica appena possibile. Non serve che mi presenti un piano da approvare. Mantieni questa comunicazione abbastanza sintetica da lasciare tempo e contesto allo sviluppo.

Prima di dichiarare raggiunto l'obiettivo, confronta di nuovo il prodotto con le fonti della sua visione. Cerca omissioni anche fuori dal registro. Per la verifica finale porta in conversazione il perimetro riscontrato, la copertura dei percorsi e delle modalità, i risultati reali della build e delle prove, le verifiche di ripresa, le differenze tra PC e telefono, le eventuali limitazioni e il conteggio motivato di ciò che resta aperto. Dimostra che ogni requisito confermato è raggiungibile e verificato con una prova adeguata e che non rimangono difetti sostanziali noti irrisolti. Se una verifica scopre un problema risolvibile, riprendi il lavoro.

Distingui chiaramente completamento, attesa di una decisione e interruzione tecnica. Una quota esaurita o un asset indispensabile assente possono interrompere una sessione. Non dimostrano che il gioco sia finito. Se tutto il lavoro rimasto dipende da me, spiegami la decisione minima che ti sblocca e come riprenderai. Se invece il risultato è dimostrato, chiudi con le istruzioni per provarlo e lascia le nuove idee fuori dal perimetro concluso.

Assumiti la responsabilità del prossimo intervento. Osserva il gioco, scegli dove fare la differenza e comincia.
