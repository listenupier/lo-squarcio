---
tipo: mondo
sezione: M
stato: proposta
---
# 10 Mostri

Sezione 13 del Prompt Master 3.0: venticinque mostri in cinque famiglie. Base linguistica: [[00 Sistema linguistico]]. Lumite: [[02 Lumite]]. Squarcio e discesa: [[03 Squarcio e discesa]]. Canone e tono: [[Canone]], [[Tono e divieti]].

## 0. Come leggere questo file

**Regola dell'utente (2026-12-11).** Ogni mostro copre un *ruolo di gioco* (imboscatore, scavatore, controllore, guardiano, sciame, boss a fasi), con creatura, nome, aspetto, ecologia e tratto meccanico propri. Si copia il ruolo e il Grado di Sfida, mai i tratti firma. Nessun nome del manuale compare qui. Niente draghi, orchi, elfi, nani.

**Che cosa è stato fatto davvero.**
- I numeri (punti ferita, CA, danno per round) sono tarati sul Monster Manual 2024 in OCR: vedi §2, con i limiti dichiarati. Nessun testo, nome, descrizione o combinazione di attacchi è stato ripreso.
- Le radici italiane dei finalisti sono state lette su Treccani (WebFetch) il giorno stesso, salvo dove la colonna dice «non verificato» o rimanda alle righe già lette nel [[00 Sistema linguistico]].
- Omonimie: ho cercato ogni nome proposto su **Steam** (ricerca del negozio). itch.io ha rifiutato l'accesso automatico (robots), **BoardGameGeek, Goodreads, WorldCat, EUIPO e WIPO non sono stati consultati**. Una ricerca negativa non prova l'unicità: vedi §7.
- Per il tratto meccanico uso le tre salvezze del sistema: **FOR, AGI, MEN** (niente VOL). Le CD non sono scritte: usare quelle standard per GS (circa 11 a GS 1, 13 a GS 5, 15 a GS 8, 18 a GS 13).

**Legenda categorie:** **A** autentico, **B** derivato, **C** originale (inventato, mai presentato come attestato). Un asterisco (A*, B*) vuol dire «non verificato in questa sessione». Voti: F fonetica, M memorabilità, C coerenza, O originalità, N potenziale narrativo (1-10); il totale è su 50.

**Regola di scelta.** Il nome più votato non vince in automatico: dove ho scelto un altro (Propaggine su Barbatella, Canapo su Vitalba, Mefite su Mofeta, Festone su Ghirlanda, Campanaccio su Campanula, Bargello su Gattabuia) la ragione è dichiarata nella scheda. La seconda scelta resta come nome popolare.

## 1. Le cinque famiglie

Nomi provvisori del prompt: Gola, Rovescio, Ossario, Bianco, Città Sorde/Fondo. Proposta definitiva:

| Famiglia | Nome del prompt | Nome proposto | Cat. | Radice | Biologia comune |
| --- | --- | --- | --- | --- | --- |
| 1 | Gola | **Forra** | A | forra, longobardo *furha* «solco» (00, riga 47: https://www.treccani.it/vocabolario/forra/) | Animali e organismi di parete: muschio luminoso, membrane, filamenti, sacche. Vivono dove corre l'aria. |
| 2 | Rovescio | **Rovescio** | A | rovescio, da latino *reversus* (https://www.treccani.it/vocabolario/rovescio/) | Radici, funghi, rampicanti: vita che cresce verso il basso, appesa, o al contrario. |
| 3 | Ossario | **Ossario** | A | ossario (00, riga 59: https://www.treccani.it/vocabolario/ossario/) | Costruttori di calcare e osso: concrezioni, colonie, gusci. Vivono dove i corpi restano. |
| 4 | Bianco | **Bianco** | A | bianco (parola comune) | Nebbia, sale, acqua pallida, aria ferma. Nessun colore: assenza. |
| 5 | Città Sorde / Fondo | **Sorde** | B | sordo, sordina (00, riga 40: https://www.treccani.it/vocabolario/sordina/) | Organismi cresciuti con il lavoro del Primo Popolo: bronzo, feltro, archivi, campane. |

Alternative scartate: **Gola** (troppo vicina a *Santa Gola*, confonde); **Caligine** per il Bianco (già usata come forma dotta di *caìgo*); **Città Sorde** (due parole, e «città» è una proprietà dei luoghi, non degli animali).

Il «Fondo» del prompt è assorbito dalla famiglia Sorde: gli ultimi due mostri (Dumar, Tumbol) sono suoi.

## 2. Taratura numerica

**Campione.** Ho estratto con uno script le righe «CA ... PF ... GS ...» dal testo OCR del Monster Manual: circa 115 schede leggibili su 388 pagine (testo sporco). Le mediane per GS sono indicative: i GS alti hanno una sola scheda.

| GS | Mediana PF nel campione (n) | Mediana CA nel campione | Bersaglio PF per questo file | CA | Danno per round (DPR) |
| --- | --- | --- | --- | --- | --- |
| 1 | 65 (3) | 15 | 55-70 | 12-13 | 8-14 |
| 2 | 45 (25) | 13 | 55-85 | 13-14 | 14-16 |
| 3 | 65 (19) | 14 | 70-95 | 13-14 | 18-22 |
| 4 | 74 (16) | 15 | 75-105 | 12-15 | 22-26 |
| 5 | 94 (15) | 15 | 95-125 | 13-15 | 25-32 |
| 6 | 97 (7) | 17 | 105-135 | 12-15 | 28-36 |
| 7 | 126 (5) | 17 | 125-150 | 16-17 | 36-42 |
| 8 | 136 (8) | 14 | 135-165 | 15-18 | 32-46 |
| 9 | 144 (4) | 16 | 150-180 | 16-17 | 46-52 |
| 10 | 220 (1) | 18 | 175-210 | 17-18 | 52-58 |
| 11 | non letto | non letto | 200-230 | 17-18 | 58-62 |
| 13 | 230 (1) | 16 | 250-300 | 18 | 70-80 |

**Come usarla e dove sono i limiti.**
- Il **DPR non è stato misurato** sul testo OCR (troppo sporco per sommare gli attacchi). Uso la progressione standard per GS; ogni creatura è scritta in modo da stare nella fascia.
- I PF dei **boss** sono la somma delle fasi (es. Bonaccia 75 + 75). Gli **sciami** (Brulicame, Alborella) hanno i PF della fascia ma subiscono metà danno da attacchi singoli.
- Gli scarti dalle fasce (Bambagia CA 12, Mefite PF 75) sono voluti: li compensa il tratto.
- Il campione è piccolo e sporco: considerare le cifre come ordini di grandezza da controllare al tavolo.

## 3. Tabella dei ruoli per strato

Dodici strati per nove ruoli. Ogni cella riporta il nome del mostro e, tra parentesi, il suo GS; la colonna finale dà la fascia del Grado di Sfida dello strato.

| Strato | Imboscatore | Scavatore | Controllore | Guardiano | Sciame | Artigliere | Supporto / evocatore | Zona | Boss a fasi | Fascia GS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1. La Calata | Sudario (1) | · | Ciglione (2) | · | · | · | · | · | · | 1-2 |
| 2. Il Fondaco | · | · | · | Tartaro (4) | · | Rondone (3) | · | · | · | 3-4 |
| 3. I Broli | · | Propaggine (3) | · | · | Brulicame (2) | · | · | · | · | 2-3 |
| 4. Il Caìgo | Lampara (5) | · | Canapo (5) | Pendaglio (6) | · | · | · | · | · | 5-6 |
| 5. Lo Stormo | · | · | · | · | Alborella (4) | Campanaccio (5) | · | · | · | 4-5 |
| 6. Le Discenderie | · | · | · | · | · | · | · | Mefite (4) | Bonaccia (8) | 4-8 |
| 7. La Sordina | Molgad (7) | · | Bambagia (6) | · | · | · | · | · | · | 6-7 |
| 8. Il Ribasso | · | Mignatta (5) | · | · | · | · | Festone (6) | · | · | 5-6 |
| 9. L'Ergastolo | · | · | Segreta (7) | Bargello (8) | · | · | · | · | · | 7-8 |
| 10. La Matricola | · | · | Nargad (8) | · | · | · | Madrepora (8) | · | · | 8-8 |
| 11. Il Kaiadas | · | Calcinaio (9) | · | · | · | · | · | · | Matassa (10) | 9-10 |
| 12. Il Baratro | · | · | · | Dumar (11) | · | · | · | · | Tumbol (13) | 11-13 |
| **Totale** | **3** | **3** | **5** | **4** | **2** | **2** | **2** | **1** | **3** | 25 |

Nota: il Calcinaio (strato 11) è scavatore e imboscatore insieme; l'ho contato come scavatore. La Mignatta è scavatore di fango e drenatore.

### 3.1 Dove sono i buchi (analisi onesta)

- **Imboscatori:** strati 1, 4, 7. Uno ogni tre strati; ritmo regolare. Sotto il 7 li fa il Calcinaio. Va bene.
- **Controllori:** cinque, tutti diversi per effetto: sposta (Ciglione), tiene (Canapo), zittisce (Bambagia), chiude (Segreta), ruba (Nargad). Nessun controllore agli strati 2, 3, 5, 6, 8, 11, 12: gli altri ruoli ci compensano.
- **Guardiani:** strati 2, 4, 9, 12. Sono il «muro» dell'incontro: bastano.
- **Sciami: solo due, entrambi sopra lo strato 6.** Sotto, i polipi della Madrepora fanno da sciame di fatto.
- **Artiglieri: solo due, strati 2 e 5.** Sotto, a distanza fanno danno solo i boss (raffica, onda, coda). Se il tavolo vuole artiglieria in profondità, trasformare il Nargad o il Dumar in versione a distanza è la correzione più economica.
- **Supporto: due**, strati 8 e 10: la Ghirlanda cura, la Madrepora moltiplica. Ognuno deve stare dietro a un guardiano per funzionare.
- **Zona: una sola** (Mefite). Poco: ogni strato minerario o chiuso può prendere una versione locale.
- **Boss a fasi: tre**, strati 6, 11, 12 (GS 8, 10, 13). I dodici capi di strato del vault ([[Mostri 01 La Calata]] e gli altri) restano; i tre boss di famiglia possono sostituire il capo dello strato o aggiungersi.
- **Salita del GS:** non lineare di proposito (strato 3 e strato 5 più bassi dei vicini, perché sono ambienti «tranquilli» o quasi belli: frutteti, torri sommerse).

## 4. Distribuzione per famiglia e per strato

| Famiglia | Strati occupati |
| --- | --- |
| Forra | 1, 1, 2, 4, 6 |
| Rovescio | 3, 3, 4, 8, 11 |
| Ossario | 2, 9, 9, 10, 11 |
| Bianco | 4, 5, 6, 7, 8 |
| Sorde | 5, 7, 10, 12, 12 |

Nessuno strato ha più di tre mostri (il solo con tre è il 4, Caìgo, per la nebbia grande e per essere il passaggio tra le forre e il mare). Ogni famiglia occupa almeno quattro strati diversi. Il Tartaro (Ossario) allo strato 2 è deliberatamente fuori posto: è il «primo assaggio» dell'Ossario, ben prima della cattedrale.

**Finali di nome (regola del 00: massimo un quarto per vocale).** Su 25 nomi proposti: 8 finiscono in -a (32%, uno sopra la soglia di 6), 7 in -o, 6 in -e, 4 in consonante (Molgad, Nargad, Dumar, Tumbol). Per rientrare: Alborella con Bianchetto, o Segreta con Loculo (entrambi candidati finalisti).

## 5. I venticinque mostri

### Famiglia Forra

Muschio luminoso, correnti d'aria, pareti. Eco bassa, brina viva.

#### 1. Sudario

**Famiglia:** Forra. **Strato:** 1, [[01 La Calata]]. **Ruolo funzionale:** imboscatore. **GS:** 1. **PF / CA / DPR:** 55 / 12 / 10.

**Candidati (voti F-M-C-O-N = totale):** Sudario (A) 8-8-8-6-8=38; Stamigna (A) 6-6-7-7-6=32; Lenzuolo (A*) 5-8-6-5-6=30; Velaccio (B*) 7-6-6-6-6=31; Muschiaccio (B) 6-6-6-5-5=28; Zimarra (A*) 6-5-5-7-5=28; Pezzuola (B*) 5-5-6-6-5=27; Panno Vivo (B) 4-5-5-3-5=22.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Sudario | latino, dal sudore | Panno di lino che copriva il volto del defunto; fazzoletto per il sudore; da latino sudarium, da sudare | A | https://www.treccani.it/vocabolario/sudario/ | letta ora |
| Stamigna | latino (staminea) | Tessuto rado per setacciare e colare, da latino staminea | A | https://www.treccani.it/vocabolario/stamigna/ | letta ora |

**Nome proposto:** **Sudario**. **Popolare:** il Lenzuolo. **Antico:** non previsto. **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Una lastra viva di muschio pallido, due metri per uno, spessa come un panno bagnato, che si attacca ai cornicioni delle torri d'argano e ai bordi dei tetti del porto. Luce lattiginosa, simile a un lumino da cimitero lasciato acceso di giorno.
- Si nutre del sudore e dell'alito dei facchini che si fermano a riposare sotto i ripari: cade, si appiccica al viso, beve. Nidifica sotto il tavolato; nelle giornate di vento si ripiega e sembra tela stesa ad asciugare.
- I camalli li chiamano «lenzuoli» e li staccano con il manico della scopa, senza troppo dramma: è la prima cosa che il porto insegna a chi viene calato.

**Tratto meccanico (FOR/AGI/MEN):** Caduta dal soffitto: chi non ha dichiarato di guardare in alto subisce l'attacco con vantaggio; per scrollarselo di dosso serve una prova di FOR, e finché è addosso la vittima non riesce a pronunciare parole per intero (nessuna formula, nessun nome).

**Lumite ed Eco:** Eco bassa: il muschio fiorisce solo vicino ai lumi vecchi dei facchini, perché si nutre della brina di superficie ([[02 Lumite]] §3.9). Non sa nulla dei nomi: li imita soltanto come luce.

#### 2. Ciglione

**Famiglia:** Forra. **Strato:** 1, [[01 La Calata]]. **Ruolo funzionale:** controllore di posizione (spingitore del bordo). **GS:** 2. **PF / CA / DPR:** 75 / 14 / 14.

**Candidati (voti F-M-C-O-N = totale):** Ciglione (B) 7-6-8-7-7=35; Strapiombo (A) 6-5-8-4-6=29; Ciglio (A) 5-5-8-3-5=26; Lastrone (B*) 6-6-6-5-5=28; Scoglione (B*) 6-6-6-6-6=30; Parapetto (A*) 5-6-7-4-6=28; Ritto (B*) 5-5-5-6-5=26.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Ciglione | italiano, accrescitivo di ciglio | Orlo di un luogo dirupato; scarpata ai fianchi di un fosso; accrescitivo di ciglio | B (voce registrata) | https://www.treccani.it/vocabolario/ciglione/ | letta ora |
| Strapiombo | italiano | Parete che sporge; precipizio (Treccani) | A | https://www.treccani.it/vocabolario/strapiombo/ | letta (00, riga 52) |

**Nome proposto:** **Ciglione**. **Popolare:** il Paracarro. **Antico:** non previsto. **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Un mollusco sessile alto due metri, incollato al ciglio con una suola di calcare, con due braccia a lamina nascoste nelle pieghe del mantello. Da lontano è un paracarro sporco di guano e muschio verde.
- Vive sul bordo della voragine e si nutre di quel che la corrente d'aria porta su: polvere di lumite, insetti, cenci. Quando qualcosa si avvicina troppo al vuoto, apre le braccia.
- È la ragione per cui i primi muratori di Orlo hanno messo i parapetti dietro i ciglioni e non davanti.

**Tratto meccanico (FOR/AGI/MEN):** Spinta: l'attacco che colpisce sposta il bersaglio di 3 m verso il vuoto, a meno di una salvezza FOR; chi è già legato con gassa a una corda tesa fa la salvezza con vantaggio.

**Lumite ed Eco:** Nessun rapporto diretto con l'Eco. Rapporto con la lumite: le braccia hanno una crosta bianca di brina; un cavatore la raschia per fare «sale di Calata» scadente.

#### 3. Rondone

**Famiglia:** Forra. **Strato:** 2, [[02 Il Fondaco]]. **Ruolo funzionale:** artigliere in picchiata (cacciatore volante di stormo). **GS:** 3. **PF / CA / DPR:** 80 / 14 / 20.

**Candidati (voti F-M-C-O-N = totale):** Rondone (A) 7-8-7-6-7=35; Aquilone (A*) 6-6-6-5-6=29; Velame (B*) 6-6-6-7-6=31; Ronda (A*) 6-6-7-5-6=30; Sparviero (A*) 5-6-6-4-6=27; Forrone (B*) 5-5-5-6-5=26.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Rondone | italiano (da rondare) | Uccello del genere Apus, ali lunghe e falcate; da rondare con influsso di rondine | A | https://www.treccani.it/vocabolario/rondone/ | letta ora |
| Aquilone | italiano | Vento del nord; cervo volante; rapace (memoria) | A* | nessuna | non verificato: la pagina Treccani non si è caricata |

**Nome proposto:** **Rondone**. **Popolare:** il Rondone. **Antico:** non previsto. **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Un planatore a membrana, tre metri di apertura, con la pelle chiazzata di muschio luminoso e lunghe dita-vela. Nasce nelle nicchie dei magazzini scavati nella roccia e dorme appeso al soffitto come una bandiera arrotolata.
- Sfrutta l'aria calda che sale dai lucernai del Fondaco. Caccia a stormi di tre, in cerchio, e si getta sulle lanterne: la luce lo attira, la mano che la regge è il suo pasto.
- I fondachieri li tollerano perché tengono lontani i topi, finché non cominciano a contare i dipendenti mancanti.

**Tratto meccanico (FOR/AGI/MEN):** Picchiata: se parte da almeno 12 m e il bersaglio non l'ha visto, l'attacco fa danno doppio e la vittima fa una salvezza AGI o lascia cadere ciò che regge in mano; una lanterna spenta non lo attira.

**Lumite ed Eco:** Eco quasi nulla. Lumite: è attirato dai lumi (luce e sussurro); chi tiene una lumite accesa in mano è il primo bersaglio dello stormo.

#### 4. Pendaglio

**Famiglia:** Forra. **Strato:** 4, [[04 Il Caìgo]]. **Ruolo funzionale:** guardiano (bruto di passo, oscilla). **GS:** 6. **PF / CA / DPR:** 130 / 15 / 32.

**Candidati (voti F-M-C-O-N = totale):** Pendaglio (A) 8-7-8-8-8=39; Grappolo (A) 6-6-6-4-6=28; Ciondolo (A*) 6-7-6-5-6=30; Penzolone (B*) 6-6-6-6-6=30; Appeso (A) 6-8-7-3-7=31; Dondolo (A*) 6-6-6-5-6=29.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Pendaglio | italiano, da pendere | Oggetto che pende (ciondolo); in senso figurato un malvivente degno di essere impiccato | A | https://www.treccani.it/vocabolario/pendaglio/ | letta ora |
| Grappolo | germanico, «uncino» | Infiorescenza; gruppo fitto di cose, insetti o persone | A | https://www.treccani.it/vocabolario/grappolo/ | letta ora |

**Nome proposto:** **Pendaglio**. **Popolare:** il Grappolo. **Antico:** non previsto. **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Una massa muscolare di quattro metri appesa alla volta della forra con quattro filamenti, ricoperta di bulbi di muschio luminoso come un grappolo d'uva. Quando dondola, i bulbi tintinnano.
- Colonia di un solo animale, ancorata all'imbocco del passo sopra la nebbia. Aspetta che qualcuno passi sotto e allora si lascia andare in un arco largo.
- Per i condannati calati è una battuta nera: il Pendaglio è il primo impiccato che si incontra.

**Tratto meccanico (FOR/AGI/MEN):** Dondolo: ogni round sceglie un bersaglio; chi fallisce una salvezza AGI è colpito dall'oscillazione e spinto di 6 m; se il Pendaglio non colpisce, resta bloccato a metà arco e può essere abbattuto tagliando i filamenti (CA 13, 20 PF ciascuno).

**Lumite ed Eco:** Eco bassa. Lumite: i bulbi sono brina viva; si possono raccogliere da un Pendaglio caduto, ma sussurrano.

#### 5. Mefite

**Famiglia:** Forra. **Strato:** 6, [[06 Le Discenderie]]. **Ruolo funzionale:** zona di controllo / ordigno (gas nei pozzi). **GS:** 4. **PF / CA / DPR:** 75 / 12 / 18.

**Candidati (voti F-M-C-O-N = totale):** Mefite (A) 7-7-8-7-8=37; Mofeta (A) 8-7-8-7-8=38; Fornello (A) 6-6-7-5-6=30; Soffione (A*) 6-6-6-6-6=30; Grisù (A (scartato)) 6-9-7-3-5=30; Fiato (B*) 5-6-6-4-5=26; Sbuffo (A*) 5-6-5-4-5=25.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Mefite | latino mephitis, di origine osca | Odore delle mofete o di acque corrotte; aria malsana | A | https://www.treccani.it/vocabolario/mefite/ | letta ora |
| Mofeta | latino mephitis, via dialetto meridionale | Fuoriuscita di anidride carbonica secca dal suolo | A | https://www.treccani.it/vocabolario/mofeta/ | letta ora |

**Nome proposto:** **Mefite**. **Popolare:** la Mofeta. **Antico:** non previsto. **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Un sacco di pelle sottile grande quanto un barile, ancorato alle pareti dei fornelli con filamenti sottili. Si gonfia e si sgonfia con un fischio. L'aria attorno è ferma e non ha odore.
- Vive nei pozzi con poca ventilazione e si nutre dei cavatori svenuti e delle scintille: le lanterne di bronzo la attirano, le fiamme libere no. Il Grisù è un'altra cosa: questo è un animale.
- Segnala la propria presenza spegnendo i lumi più deboli un passo prima di arrivare.

**Tratto meccanico (FOR/AGI/MEN):** Respiro corto: l'area di aria viziata attorno cresce di 1,5 m a ogni round in cui nessuno la colpisce; chi vi rimane fa una salvezza FOR ogni round o accumula Soffoco; se legata con gassa (azione AGI) smette di crescere e si può trascinare come ordigno.

**Lumite ed Eco:** Eco bassa. Lumite: i lumi accesi vicino a una Mefite piena si fanno più chiari e più rumorosi (sussurro forte): un buon avvertimento per i cavatori.

### Famiglia Rovescio

Radici verso il basso, funghi, rampicanti. Cresce nella carne.

#### 6. Propaggine

**Famiglia:** Rovescio. **Strato:** 3, [[03 I Broli]]. **Ruolo funzionale:** scavatore (emerge dal terreno). **GS:** 3. **PF / CA / DPR:** 80 / 13 / 18.

**Candidati (voti F-M-C-O-N = totale):** Propaggine (A) 7-7-8-7-8=37; Barbatella (A) 7-7-8-8-8=38; Margotta (A*) 6-6-6-7-6=31; Talea (A) 5-5-7-6-5=28; Succhione (A*) 6-6-6-6-6=30; Barba (B*) 5-5-6-3-5=24; Capellone (B*) 5-6-5-5-5=26.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Propaggine | latino propago, -ginis | Ramo piegato e interrato per moltiplicare una pianta; per estensione diramazione, discendenza | A | https://www.treccani.it/vocabolario/propaggine/ | letta ora |
| Barbatella | italiano, diminutivo di barbata | Talea o propaggine di vite che ha già messo radici | A | https://www.treccani.it/vocabolario/barbatella/ | letta ora |

**Nome proposto:** **Propaggine**. **Popolare:** la Barbatella. **Antico:** non previsto. **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Un fascio di radici bianche spesse come un braccio, che avanza sotto i filari muovendosi come un unico muscolo e affiora a ciuffi, con la terra che scivola via dalle fibre. Alla punta ha un grappolo di peli duri.
- Vive sotto i frutteti murati dei Broli e si nutre di quel che ha radice: alberi, ortaggi, piedi. I brolanti la riconoscono dalla terra smossa in cerchi regolari.
- È il lato brutale degli innesti: una pianta che ha imparato a camminare per cercare chi la innaffia.

**Tratto meccanico (FOR/AGI/MEN):** Dal sotto: si sposta sotto terra senza rumore; chi calpesta terra smossa fa una salvezza AGI o resta con un piede legato (prova di FOR per liberarsi); un colpo di sale sulle radici la fa ritrarre per un round.

**Lumite ed Eco:** Eco bassa. Lumite: attecchisce volentieri alle ferite con lumite sulla pelle (lo stesso meccanismo di «cresce nella carne», [[02 Lumite]] §3.2).

#### 7. Brulicame

**Famiglia:** Rovescio. **Strato:** 3, [[03 I Broli]]. **Ruolo funzionale:** sciame. **GS:** 2. **PF / CA / DPR:** 55 / 12 / 14.

**Candidati (voti F-M-C-O-N = totale):** Brulicame (A) 8-7-8-7-8=38; Pollinaio (B*) 6-6-6-7-6=31; Nuvolame (B*) 6-6-6-6-6=30; Sciame (A) 6-6-8-3-6=29; Ronzio (A*) 5-6-6-4-5=26; Cecidio (A*) 5-4-6-6-5=26; Impollinatori (B*) 4-4-6-5-5=24.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Brulicame | italiano, da brulicare | Gran numero di insetti (e di persone) in fermento continuo | A | https://www.treccani.it/vocabolario/brulicame/ | letta ora |
| Pollinaio | derivato da polline + -aio | Costruzione mia, non attestata | B* | nessuna | non verificato |

**Nome proposto:** **Brulicame**. **Popolare:** il Pollinaio. **Antico:** non previsto. **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Una nuvola di insetti grandi come un'unghia, a forma di piccola capsula con due ali trasparenti, che esce dai fiori dei Broli quando si scuote un ramo. Ogni insetto porta sul dorso un granello di polline luminoso.
- Nidifica in grappoli appesi ai rami più alti, col rovescio dei fiori verso il basso. Si nutre di linfa e, quando può, di sudore e saliva.
- Punge con una proboscide cava e lascia un seme sotto la pelle: nel giro di un giorno spunta un germoglio.

**Tratto meccanico (FOR/AGI/MEN):** Impollina: chi fallisce una salvezza FOR dopo una puntura porta un seme; entro un giorno germoglia una propaggine (vedi sopra) a meno di non lavare la ferita con sale; lo sciame perde metà dei PF quando è esposto a fumo.

**Lumite ed Eco:** Eco bassa; il ronzio compone sillabe che ricordano il nome della vittima più vicina senza mai dirlo intero. Lumite: il polline è lumite di superficie.

#### 8. Canapo

**Famiglia:** Rovescio. **Strato:** 4, [[04 Il Caìgo]]. **Ruolo funzionale:** controllore (afferra e trattiene). **GS:** 5. **PF / CA / DPR:** 110 / 14 / 26.

**Candidati (voti F-M-C-O-N = totale):** Canapo (A) 7-7-8-6-7=35; Vitalba (A) 8-7-8-7-8=38; Cordame (A*) 6-6-7-5-6=30; Intrico (B*) 6-5-7-6-6=30; Gomena (A) 6-6-8-5-7=32; Liana (A*) 5-6-6-4-6=27; Clematide (A*) 5-5-6-4-5=25.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Canapo | italiano, da canapa | Grossa corda di canapa; cavo di trazione | A | https://www.treccani.it/vocabolario/canapo/ | letta (00, riga 4) |
| Vitalba | latino vitis alba | Pianta rampicante (Clematis vitalba), «vite bianca» | A | https://www.treccani.it/vocabolario/vitalba/ | letta ora |

**Nome proposto:** **Canapo**. **Popolare:** la Vitalba. **Antico:** non previsto. **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Una liana bianca grossa come una cima da ormeggio, che scende dalla chioma di un albero capovolto sospeso sopra la nebbia, con le foglie verso il basso. Nel Caìgo non si distingue da una corda di cordata.
- Cresce verso il basso, cercando umidità. Si avvolge a chi la afferra e lo tira su di un palmo a ogni giro, finché non lo porta alla chioma.
- L'espressione «dare corda» ha a Orlo un secondo significato: non si dà mai corda a una corda che non si è vista legare.

**Tratto meccanico (FOR/AGI/MEN):** Corda finta: scambiata per la corda della cordata; chi la afferra o ci lega la gassa fa una salvezza MEN o la prende per sua; trattenuto, deve riuscire una prova di FOR o AGI per liberarsi, e ogni round viene tirato in alto di 1,5 m.

**Lumite ed Eco:** Eco media: la nebbia del Caìgo porta nomi, e il Canapo li usa per farsi seguire (ripete il nome di chi sta in coda). Lumite: nessuna, ma ama i legacci di canapa imbevuti di brina.

#### 9. Festone

**Famiglia:** Rovescio. **Strato:** 8, [[08 Il Ribasso]]. **Ruolo funzionale:** supporto (cura le creature della famiglia). **GS:** 6. **PF / CA / DPR:** 110 / 13 / 18.

**Candidati (voti F-M-C-O-N = totale):** Festone (A) 7-7-7-7-7=35; Ghirlanda (A) 8-8-8-8-8=40; Fungaia (A*) 6-5-7-5-6=29; Muffa (A*) 6-7-6-4-6=29; Corona (A*) 5-6-6-3-6=26; Collana (A*) 5-6-5-3-5=24; Cappella (A*) 5-5-6-4-5=25.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Festone | italiano, da festa | Ornamento di rami, foglie, fiori o stoffa appeso agli estremi | A | https://www.treccani.it/vocabolario/festone/ | letta ora |
| Ghirlanda | etimo incerto | Corona di fiori e foglie intrecciate | A | https://www.treccani.it/vocabolario/ghirlanda/ | letta ora |

**Nome proposto:** **Festone**. **Popolare:** la Ghirlanda. **Antico:** non previsto. **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Un cavo di radici sospeso sulle acque nere del Ribasso, lungo tre metri, con una corona di bulbi rosati lungo la curva. Dondola lento e sembra un addobbo di sagra dimenticato.
- Si stende sui corpi dei sommersi e li «decora», nutrendosi di loro. I pantanari si ritrovano a salutarle come gli antenati.
- È il più bello dei mostri del Ribasso e il più pericoloso, perché non attacca: cura.

**Tratto meccanico (FOR/AGI/MEN):** Fioritura: entro 6 m le creature di Rovescio e di Ossario recuperano 10 PF a round e ignorano la prima condizione negativa; i bulbi sono 4 punti vulnerabili (CA 11, 15 PF): il fuoco li fa scoppiare e fa danno ai guariti.

**Lumite ed Eco:** Eco media: ogni bulbo sussurra il nome del morto su cui è cresciuto. Lumite: la ghirlanda cresce dove l'acqua nera si è fatta chiara e tiepida.

#### 10. Matassa

**Famiglia:** Rovescio. **Strato:** 11, [[11 Il Kaiadas]]. **Ruolo funzionale:** boss a fasi (foresta capovolta). **GS:** 10. **PF / CA / DPR:** 200 / 17 / 55.

**Candidati (voti F-M-C-O-N = totale):** Matassa (A) 9-8-8-8-9=42; Garbuglio (A*) 6-6-6-6-6=30; Groviglio (A*) 6-6-7-3-6=28; Radicame (B*) 6-5-7-6-6=30; Chioma (A*) 5-6-6-3-6=26; Capigliatura (A*) 4-4-5-3-5=21.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Matassa | latino mataxa, dal greco | Filo avvolto; per estensione groviglio | A | https://www.treccani.it/vocabolario/matassa/ | letta ora |
| Garbuglio | italiano | Intrico, confusione (da verificare) | A* | nessuna | non verificato |

**Nome proposto:** **Matassa**. **Popolare:** la Chioma Vecchia. **Antico:** non previsto. **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Un albero immenso con le radici in alto e la chioma di fili verso il basso, appeso sul Kaiadas. I fili sono lunghi centinaia di metri e si avvolgono in una matassa che pesca nelle fosse.
- Fase 1: i fili pescano i gettati dal fondo e li portano su. Fase 2: la matassa si scioglie e una rete di fili riempie tutta l'arena.
- La «Pesca» è questo nel lessico dei condannati, vista dal basso.

**Tratto meccanico (FOR/AGI/MEN):** Fase 1 (100 PF): ogni round un filo tira un bersaglio verso l'alto di 3 m (salvezza FOR). Fase 2 (100 PF): ogni filo tagliato ne fa nascere due; per fermarla si taglia il capocorda (CA 15, 30 PF), nascosto tra i fili.

**Lumite ed Eco:** Eco alta: ogni filo tira un nome; chi ha Eco 5 o più è il bersaglio preferito. Lumite: i fili sono radici di lumite di fondo, valutate molto, intoccabili senza guanti.

### Famiglia Ossario

Calcare, osso, colonie. Fa celle e archivi di corpi.

#### 11. Tartaro

**Famiglia:** Ossario. **Strato:** 2, [[02 Il Fondaco]]. **Ruolo funzionale:** guardiano / ostacolo che chiude i passaggi. **GS:** 4. **PF / CA / DPR:** 100 / 15 / 22.

**Candidati (voti F-M-C-O-N = totale):** Tartaro (A/B) 8-8-9-6-8=39; Allume (A) 6-6-7-5-6=30; Salnitro (A*) 7-6-7-6-6=32; Gruma (A*) 6-6-6-7-6=31; Calcinello (B*) 6-5-6-6-5=28; Incrostante (B*) 5-5-6-5-5=26; Pietrume (B*) 5-5-6-5-5=26.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Tartaro | latino medievale tartar, dall'arabo | Deposito cristallino nelle botti, placca dei denti, tufo calcareo chiaro (Treccani, tartaro 2). Ma il nome richiama anche il Tartaro dell'oltretomba (Treccani, tartaro 1, etimologia) | A | https://www.treccani.it/vocabolario/tartaro2/ | letta ora |
| Allume | latino alumen | Solfato doppio per concia e mordente; merce di prestigio | A | https://www.treccani.it/vocabolario/allume/ | letta (00, riga 23) |

**Nome proposto:** **Tartaro**. **Popolare:** la Crosta. **Antico:** non previsto. **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Una colonna di calcare bianco e poroso alta due metri e mezzo, cresciuta in un solo punto: su una botte, su uno stipite, in un corridoio. Dai pori sale un odore dolce di vino vecchio. Di notte brilla di un bianco da sale.
- Cresce di una mano a notte nutrendosi di sali e di umidità; per questo infesta i fondachi dove si tengono botti e balle di sale. I mercanti la raccolgono come intonaco, finché la crosta chiude una porta.
- È il primo organismo dell'Ossario che chi scende incontra: poi lo ritrova ovunque, sempre più grande.

**Tratto meccanico (FOR/AGI/MEN):** Chiude: ogni round in cui resta immobile il varco adiacente si restringe (terreno difficile, poi impraticabile dopo tre round); riaprirlo richiede colpi di mazza o di piccone (prova di FOR) mentre il Tartaro reagisce.

**Lumite ed Eco:** Eco bassa. Nei Tartari vecchi la crosta ha righe fini «come scrittura» (stesso segno della lumite, [[02 Lumite]] §3.1): sono i primi indizi che il bianco dell'osso e il bianco della lumite sono parenti.

#### 12. Segreta

**Famiglia:** Ossario. **Strato:** 9, [[09 L'Ergastolo]]. **Ruolo funzionale:** controllore / trappola (cella che si chiude). **GS:** 7. **PF / CA / DPR:** 150 / 16 / 30.

**Candidati (voti F-M-C-O-N = totale):** Segreta (A) 8-7-9-8-8=40; Loculo (A*) 7-6-7-6-7=33; Alveolo (A*) 6-5-7-6-6=30; Cella (A*) 6-6-8-3-6=29; Cripta (A*) 6-6-6-3-6=27; Nicchia (A*) 5-5-7-4-6=27; Camerino (B*) 5-5-5-5-5=25.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Segreta | italiano, femminile di segreto | Cella isolata, spesso sotterranea e senza finestre | A | https://www.treccani.it/vocabolario/segreta/ | letta ora |
| Loculo | latino loculus | Nicchia funeraria (da verificare) | A* | nessuna | non verificato |

**Nome proposto:** **Segreta**. **Popolare:** la Nicchia. **Antico:** non previsto. **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Una concrezione d'osso a forma di nicchia cilindrica alta due metri, con una soglia che si apre verso l'interno. Le pareti sono lisce e portano nomi graffiati da mani diverse.
- Cresce dove i corpi restano a lungo: nelle celle abbandonate e nei corridoi dell'Ergastolo. Si nutre di chi è già dentro e, quando ha fame, chiude la soglia.
- I carcerieri ne hanno una in ogni corridoio e la chiamano «la stanza buona»: nessuno ricorda di averla costruita.

**Tratto meccanico (FOR/AGI/MEN):** Si chiude su chi entra: la cella (1 m di lato, pareti con 40 PF) trattiene un bersaglio; dentro respira per cinque round, poi soffoca; chi legge a voce alta uno dei nomi incisi ottiene vantaggio al tiro per uscire ma guadagna 1 Eco.

**Lumite ed Eco:** Eco alta: i nomi sulle pareti sono veri e conservano un piccolo Eco. Lumite: il fondo della cella è un letto di lumite bianca che sussurra.

#### 13. Bargello

**Famiglia:** Ossario. **Strato:** 9, [[09 L'Ergastolo]]. **Ruolo funzionale:** guardiano / tank (carceriere che fa da carcere). **GS:** 8. **PF / CA / DPR:** 165 / 18 / 42.

**Candidati (voti F-M-C-O-N = totale):** Bargello (A) 8-8-8-8-8=40; Gattabuia (A) 8-9-8-7-8=40; Cepparo (B) 7-6-8-6-7=34; Aguzzino (A) 6-6-8-5-6=31; Serraglio (A*) 6-6-7-6-6=31; Ergastolano (B) 5-5-6-5-5=26; Carceriere (A*) 4-5-7-2-5=23.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Bargello | latino medievale barigildus, germanico | Capo della polizia dei comuni; anche la sua residenza e prigione | A | https://www.treccani.it/vocabolario/bargello/ | letta (00, riga 36) |
| Gattabuia | greco katōgeion + buia | Termine scherzoso per «prigione» (Treccani) | A | https://www.treccani.it/vocabolario/gattabuia/ | letta ora |
| Aguzzino | catalano algozir, dall'arabo | Carceriere o sorvegliante | A | https://www.treccani.it/vocabolario/aguzzino/ | letta (00, riga 35) |

**Nome proposto:** **Bargello**. **Popolare:** la Gattabuia. **Antico:** non previsto. **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Un guscio di costole fuse alto tre metri, a cupola, con sei zampe a pilastro e una sola feritoia. Dalla feritoia pende una lunga lingua-chiave che tintinna.
- La sua casa è l'Ergastolo e si nutre di ciò che finisce in cella: pane, vermi, carcerati. Cammina lento, a passi larghi, battendo le zampe sul pavimento come un sorvegliante che conta.
- È l'unico mostro che i condannati salutano: la catena delle celle è il suo respiro.

**Tratto meccanico (FOR/AGI/MEN):** Serrata: finché la feritoia guarda un nemico, quel nemico non può allontanarsi più di 6 m dal Bargello (le ossa del pavimento si agganciano); la feritoia si rompe con 30 PF a CA 13 e la serrata cade.

**Lumite ed Eco:** Eco media: la chiave ha inciso il nome di un carceriere; chi se la fa dare entra nell'Ergastolo senza tracce. Lumite: sul dorso ha un'incrostazione di lumite della cella, prezzata cara.

#### 14. Madrepora

**Famiglia:** Ossario. **Strato:** 10, [[10 La Matricola]]. **Ruolo funzionale:** evocatore (colonia che figlia). **GS:** 8. **PF / CA / DPR:** 150 / 15 / 32.

**Candidati (voti F-M-C-O-N = totale):** Madrepora (A) 8-8-7-8-8=39; Matricolina (B) 6-6-6-7-6=31; Polipaio (A*) 6-5-7-6-6=30; Corallo (A*) 5-6-6-3-5=25; Polipo (A*) 5-6-6-4-6=27; Alveare (A*) 5-6-5-4-5=25.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Madrepora | italiano, da madre + poro | Genere di antozoi coloniali; il plurale indica le colonie | A | https://www.treccani.it/vocabolario/madrepora/ | letta ora |
| Matricolina | matricola + -ina | Derivato dalla Matricola (00 §2.7, riga 61) | B | https://www.treccani.it/vocabolario/matricola/ | letta (00, riga 61) |

**Nome proposto:** **Madrepora**. **Popolare:** la Matricolina. **Antico:** non previsto. **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Una colonia di polipi calcarei di quattro metri, a forma di tavolo di registro, con ogni polipo che porta una cifra incisa sul dorso. Respira con un sospiro di sale.
- Cresce sulle lastre di registro dove i nomi sono scritti; si nutre di chi lascia traccia. Ogni round fa crescere un polipo mobile a forma di cifra.
- I cancellieri ci sono quasi affezionati: «per certe ore del giorno, è il solo registro che conta».

**Tratto meccanico (FOR/AGI/MEN):** Figliata: all'inizio di ogni round fa nascere un polipo (12 PF, AGI) che attacca; ogni polipo ucciso le restituisce 5 PF; pronunciare ad alta voce un nome inciso sulla colonia la blocca per un round (salvezza MEN dei polipi).

**Lumite ed Eco:** Eco alta: i nomi incisi sono quelli dei calati della Matricola e rispondono se chiamati. Lumite: nelle cifre c'è lumite grigia.

#### 15. Calcinaio

**Famiglia:** Ossario. **Strato:** 11, [[11 Il Kaiadas]]. **Ruolo funzionale:** scavatore / imboscatore (emerge dalla calce). **GS:** 9. **PF / CA / DPR:** 170 / 16 / 50.

**Candidati (voti F-M-C-O-N = totale):** Calcinaio (A) 8-7-8-8-8=39; Grassello (A*) 6-6-6-7-6=31; Spegnitoio (B*) 6-5-6-7-6=30; Biancume (B*) 6-6-6-6-6=30; Calcinaccio (A*) 6-6-6-5-6=29; Fossa (A*) 5-6-7-3-6=27; Calce (A*) 5-6-6-3-5=25.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Calcinaio | italiano, da calcina | Vasca per spegnere la calce viva; vasca per la concia | A | https://www.treccani.it/vocabolario/calcinaio/ | letta ora |
| Grassello | italiano | Calce spenta (da verificare) | A* | nessuna | non verificato |

**Nome proposto:** **Calcinaio**. **Popolare:** il Grassello. **Antico:** non previsto. **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Un anellide cieco lungo otto metri, bianco di polvere di osso e calce, con una bocca ad imbuto piena di denti a placca. Esce dal terreno come da una vasca.
- Vive negli strati di calce che coprono i fondi delle fosse, dove per secoli si è gettata calce sui corpi. Scava nell'ossario e emerge dalla calce, bruciando e sputando.
- I gettati del Kaiadas lo conoscono come «l'ultimo che pulisce».

**Tratto meccanico (FOR/AGI/MEN):** Calce viva: quando è ferito perde calce che brucia (area 3 m, danno continuo); l'acqua versata su di lui lo fa bollire e ferisce lui e chi gli sta vicino per 20 punti, una volta.

**Lumite ed Eco:** Eco alta: la calce conserva i nomi dei gettati come righe. Lumite: la polvere assorbe la lumite spenta e la restituisce come brina di fondo.

### Famiglia Bianco

Nebbia, sale, acqua e aria ferma. Assenza di colore.

#### 16. Lampara

**Famiglia:** Bianco. **Strato:** 4, [[04 Il Caìgo]]. **Ruolo funzionale:** imboscatore (adescatore luminoso). **GS:** 5. **PF / CA / DPR:** 105 / 14 / 30.

**Candidati (voti F-M-C-O-N = totale):** Lampara (A) 8-8-8-8-9=41; Caighìn (B) 7-6-7-6-7=33; Pescalume (B*) 6-6-7-6-7=32; Lanternaro (B*) 6-6-6-6-6=30; Fanalino (B*) 6-6-6-5-6=29; Lucciola (A*) 6-7-6-3-6=28; Falò (A*) 5-7-5-4-5=26; Esca (A) 4-4-6-4-5=23.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Lampara | dialetto meridionale, da lampa(da) | Grossa lampada appesa alla poppa per la pesca notturna; la barca e la rete che la usano | A | https://www.treccani.it/vocabolario/lampara/ | letta ora |
| Caighìn | orlese: caìgo + -in | Guida nella nebbia (forma B del 00, §3) | B | nessuna | caìgo: solo titolo, vedi 00 §2.10 |

**Nome proposto:** **Lampara**. **Popolare:** il Caighìn. **Antico:** non previsto. **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Un bulbo traslucido di tre metri che galleggia nella nebbia a un palmo dal suolo, con una lanterna azzurra sospesa su un filamento davanti alle mandibole lamellari. Dal basso sale una seconda luce, più fioca.
- Segue le cordate a distanza e si nutre di chi si stacca. Imita il chiarore di una lanterna amica: due colpi rapidi, uno lento, come fanno i cordai.
- I caighi (i «guidanebbia») sostengono che il Caighìn sia una lampada che si è stancata di essere tenuta.

**Tratto meccanico (FOR/AGI/MEN):** Lanterna falsa: l'esca appare come un lume di cordata a 20-30 m; chi si avvicina senza controllare il segnale fa una salvezza MEN; se l'esca viene spenta, il Lampara è accecato un round ma emette un richiamo che porta altri due.

**Lumite ed Eco:** Eco media: la luce dell'esca cresce quando qualcuno dice un nome a voce alta, come la lumite ([[02 Lumite]] §3.2). Chi chiama i compagni per nome nella nebbia la attira.

#### 17. Bonaccia

**Famiglia:** Bianco. **Strato:** 6, [[06 Le Discenderie]]. **Ruolo funzionale:** boss a fasi (aria ferma). **GS:** 8. **PF / CA / DPR:** 150 / 15 / 45.

**Candidati (voti F-M-C-O-N = totale):** Bonaccia (A) 9-8-8-9-9=43; Sordina (A) 6-6-7-5-6=30; Ristagno (B*) 6-6-7-6-7=32; Cheto (A*) 6-6-6-7-6=31; Aria Ferma (B) 5-6-7-5-6=29; Calma (A) 5-6-7-3-5=26; Quiete (A*) 5-5-6-3-5=24.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Bonaccia | latino bonacia, da malacia | Mare calmo e senza vento; per estensione quiete | A | https://www.treccani.it/vocabolario/bonaccia/ | letta ora |
| Sordina | italiano, da sordo | Dispositivo che attenua il suono; «in sordina» | A | https://www.treccani.it/vocabolario/sordina/ | letta (00, riga 40) |

**Nome proposto:** **Bonaccia**. **Popolare:** l'Aria Cheta. **Antico:** non previsto. **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Un banco di aria bianca e densa, alto come un uomo, che riempie le gallerie dopo la caduta dei ventilatori. Al centro, un nucleo di organi pallidi galleggia nella foschia.
- Fase 1, la calma: tutto si ferma, lumi e voci si abbassano, il nucleo non si vede. Fase 2, la raffica: la bonaccia si spezza e il nucleo emerge soffiando.
- I cavatori dicono che quando l'aria si ferma nei pozzi, il pozzo ti ha già notato.

**Tratto meccanico (FOR/AGI/MEN):** Fase 1 (75 PF): ogni creatura che fa più di un movimento in un round fa una salvezza FOR o resta ferma fino a fine round (aria densa). Fase 2 (75 PF): una raffica ogni round spegne i lumi non schermati e tira i bersagli verso il nucleo di 6 m.

**Lumite ed Eco:** Eco alta: i nomi detti nella fase 1 vengono restituiti nella fase 2 come richiamo (salvezza MEN). Lumite: nessuna: la Bonaccia vive dove la lumite è stata spenta.

#### 18. Alborella

**Famiglia:** Bianco. **Strato:** 5, [[05 Lo Stormo]]. **Ruolo funzionale:** sciame acquatico. **GS:** 4. **PF / CA / DPR:** 80 / 13 / 22.

**Candidati (voti F-M-C-O-N = totale):** Alborella (A) 8-7-7-8-8=38; Albula (B) 6-5-6-7-6=30; Bianchetto (A*) 6-6-6-5-6=29; Branco Cieco (B) 6-6-7-5-7=31; Scagliaia (B*) 5-5-6-6-6=28; Latterino (A*) 5-5-6-5-5=26; Stormo (A) 6-6-8-5-6=31.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Alborella | latino albulus | Piccolo pesce di branco, «bianchiccio» | A | https://www.treccani.it/vocabolario/alborella/ | letta ora |
| Albula | derivato da albulus | Costruzione mia dal latino albulus citato da Treccani | B | nessuna | derivato |

**Nome proposto:** **Alborella**. **Popolare:** i Bianchetti. **Antico:** non previsto. **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Branchi di pesci ciechi lunghi come una mano, bianchi e lucidi come lische. Salgono di campana in campana nelle torri sommerse dello Stormo, con un luccichio come di neve.
- Sono attirati dal rintocco: ogni colpo di campana, anche lontano, li fa convergere. Mangiano ciò che cade in acqua e, quando il rintocco è forte, anche chi nuota.
- I campanati allevano alborelle per rintracciare le campane perdute: dove il branco si ferma, c'è bronzo.

**Tratto meccanico (FOR/AGI/MEN):** Segue il suono: ogni rumore forte nell'area richiama il branco di 6 m; in silenzio (sordina, mani sulle campane) perde 10 PF a round e si disperde; sott'acqua il suo danno raddoppia.

**Lumite ed Eco:** Eco bassa. Lumite: ignorano la lumite spenta e inseguono quella accesa se «parla»: le schegge nominate di Orlo li attirano da lontano.

#### 19. Bambagia

**Famiglia:** Bianco. **Strato:** 7, [[07 La Sordina]]. **Ruolo funzionale:** controllore (silenzio e imbottitura). **GS:** 6. **PF / CA / DPR:** 125 / 12 / 28.

**Candidati (voti F-M-C-O-N = totale):** Bambagia (A) 8-8-9-8-8=41; Ovatta (A*) 7-7-7-7-7=35; Stoppa (A*) 6-5-6-7-6=30; Feltro (A*) 6-6-8-5-6=31; Bambagione (B*) 5-6-6-6-6=29; Piumino (A*) 5-6-5-4-5=25; Cotone (A*) 4-5-5-3-5=22.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Bambagia | latino medievale bambax, dal greco | Cascame di cotone; fibra; per estensione morbidezza e eccesso di protezione | A | https://www.treccani.it/vocabolario/bambagia/ | letta ora |
| Ovatta | italiano | Imbottitura di cotone (da verificare) | A* | nessuna | non verificato |

**Nome proposto:** **Bambagia**. **Popolare:** la Bambagia. **Antico:** non previsto. **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Una nube bassa e fibrosa grande come una stanza, fatta di peli bianchi che si muovono come alghe. Non ha forma: ha densità. Dentro, le voci smettono di arrivare.
- Vive nella Sordina, dove il silenzio è imposto, e si nutre del suono: filtra le voci come un polmone filtra l'aria, e ne restituisce solo un fruscio. Chi ci entra con una lanterna accesa vede la fiamma smettere di scoppiettare.
- I tacenti la tengono in casa come si tiene un cane: non l'hanno mai addomesticata, ma ci vivono accanto.

**Tratto meccanico (FOR/AGI/MEN):** Imbottitura: i danni da armi contundenti e taglienti sono ridotti di 5; il fuoco ignora la riduzione; entro 6 m nessuna formula si può pronunciare e una prova di MEN è necessaria per distinguere il fruscio dei compagni da quello della nube.

**Lumite ed Eco:** Eco ferma: finché si è dentro la Bambagia l'Eco non può aumentare. È insieme un rifugio e una trappola. Lumite: l'unica lumite vicina è fioca, quasi spenta.

#### 20. Mignatta

**Famiglia:** Bianco. **Strato:** 8, [[08 Il Ribasso]]. **Ruolo funzionale:** scavatore / drenatore di fango. **GS:** 5. **PF / CA / DPR:** 105 / 13 / 25.

**Candidati (voti F-M-C-O-N = totale):** Mignatta (A) 8-8-8-7-8=39; Gabella (A) 6-6-5-8-7=32; Pantanaro (B*) 6-6-6-6-6=30; Ventosa (A*) 6-6-6-4-6=28; Nastro Bianco (B) 5-5-6-5-5=26; Fanghiglia (A*) 5-5-6-4-5=25; Sanguisuga (A) 5-6-7-2-5=25.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Mignatta | etimo incerto | Altro nome della sanguisuga comune; in senso figurato usuraio o persona molesta | A | https://www.treccani.it/vocabolario/mignatta/ | letta ora |
| Gabella | arabo qabāla, via latino medievale | Tassa o dazio; l'ufficio che la riscuote | A | https://www.treccani.it/vocabolario/gabella/ | letta (00, riga 68) |

**Nome proposto:** **Mignatta**. **Popolare:** la Gabella. **Antico:** non previsto. **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Una lamina bianca lunga tre metri e spessa un palmo, sepolta nel fango dei ribassi, con una ventosa tonda all'estremità e il resto del corpo che ondeggia come un nastro. Emerge a pelo d'acqua per scrivere un cerchio.
- Si nutre di calore e forza più che di sangue: la sua preda esce dall'acqua più debole, più fredda, e con un segno bianco sul polso.
- I pantanari la chiamano «la Gabella» perché presenta il conto dopo il passaggio.

**Tratto meccanico (FOR/AGI/MEN):** Succhia: se resta attaccata due round, la vittima perde 1 punto di FOR (si recupera con un riposo lungo) invece di PF; il sale grosso la fa mollare come un'azione bonus; il segno bianco sul polso resta e le altre Mignatte lo riconoscono.

**Lumite ed Eco:** Eco bassa. Lumite: ama l'acqua tiepida vicino a depositi di lumite sommersa; il suo corpo bianco brilla debole quando mangia.

### Famiglia Sorde

Bronzo, feltro, archivi. Ereditano il lavoro del Primo Popolo.

#### 21. Campanaccio

**Famiglia:** Sorde. **Strato:** 5, [[05 Lo Stormo]]. **Ruolo funzionale:** artigliere sonico (cono e dissonanza). **GS:** 5. **PF / CA / DPR:** 95 / 15 / 30.

**Candidati (voti F-M-C-O-N = totale):** Campanaccio (A) 7-8-8-6-7=36; Campanula (A) 8-8-8-7-8=39; Bolgor (C) 7-6-8-9-8=38; Campanella (A*) 6-6-6-4-6=28; Rintocchiolo (B*) 6-6-6-7-6=31; Battente (A*) 6-6-6-5-6=29; Squillo (A*) 6-6-5-5-5=27.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Campanaccio | italiano, peggiorativo di campano | Grosso campanello di metallo per animali | A | https://www.treccani.it/vocabolario/campanaccio/ | letta ora |
| Campanula | latino tardo campanula | Piccola campana; pianta erbacea | A | https://www.treccani.it/vocabolario/campanula/ | letta ora |
| Bolgor | Antico: bol + gor | Bocca di campana | C | nessuna | 00 §1.4, inventata |

**Nome proposto:** **Campanaccio**. **Popolare:** la Campanula. **Antico:** Bolgor (C). **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Un fiore di bronzo organico grande come una testa, con il calice a campana e un pistillo a battaglio. Pende da steli sottili dalla volta delle torri sommerse, a grappoli di cinque o sei, ciascuno con la sua nota.
- Discende dalle piante che il Primo Popolo aveva fatto crescere per intonare le campane maggiori, e si nutre dei sali del bronzo che si scioglie. Suona quando qualcosa si muove sotto di lui.
- I campanari dicono che si può dire quanti ce ne sono dalla dissonanza.

**Tratto meccanico (FOR/AGI/MEN):** Intonato: ogni Campanaccio ha una nota; due vicini di nota diversa battono in dissonanza e raddoppiano il danno del cono (salvezza FOR per dimezzare); colpirne uno con un oggetto di metallo lo stona e annulla la dissonanza per un round.

**Lumite ed Eco:** Eco media: il suono accorda la lumite vicina, che comincia a sussurrare. Lumite: i calici fusi danno bronzo di campana, prezioso ma cantante.

#### 22. Molgad

**Famiglia:** Sorde. **Strato:** 7, [[07 La Sordina]]. **Ruolo funzionale:** imboscatore (valve che scattano). **GS:** 7. **PF / CA / DPR:** 135 / 17 / 40.

**Candidati (voti F-M-C-O-N = totale):** Molgad (C) 8-7-8-9-8=40; Capestro (A) 6-6-8-5-7=32; Stroppo (A) 6-5-7-5-6=29; Sordino (A) 6-5-7-6-6=30; Mutola (B*) 6-6-5-6-6=29; Tacita (B*) 5-5-5-6-6=27; Tenaglia (A*) 5-6-6-4-5=26; Laccio (A*) 5-5-6-4-5=25.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Molgad | Antico: mol + gad | Corda del silenzio, sordina (00 §1.4) | C | nessuna | 00 §1.4, inventata |
| Capestro | latino capistrum | Cavezza; laccio del boia | A | https://www.treccani.it/vocabolario/capestro/ | letta (00, riga 14) |

**Nome proposto:** **Molgad**. **Popolare:** la Tenaglia. **Antico:** Molgad (C). **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Una campana vivente tagliata in due metà di bronzo foderato di feltro, unite da un unico muscolo-corda. Grande come un carro, si apre come una conchiglia e si chiude con uno scatto senza rumore.
- Nasce dai pozzi più muti della Sordina; si nutre di ciò che cade o si siede. Il muscolo che chiude le valve è la «corda del silenzio» da cui prende il nome.
- Sembra l'avanzo di una campana rotta: i viandanti ci si siedono sopra per riposare.

**Tratto meccanico (FOR/AGI/MEN):** Valve: il primo attacco a sorpresa inghiotte un bersaglio di taglia media: dentro, è muto e nessuno lo sente; per liberarlo serve una prova di FOR o colpire il muscolo (CA 12) dalla fessura; chi resta dentro tre round dimentica una conversazione recente (salvezza MEN).

**Lumite ed Eco:** Eco ferma dentro le valve (come la Bambagia). Lumite: sul fondo della conchiglia c'è una madreperla di lumite spenta, valutata cara dai cavatori e pericolosa da toccare.

#### 23. Nargad

**Famiglia:** Sorde. **Strato:** 10, [[10 La Matricola]]. **Ruolo funzionale:** controllore (ruba abilità e memoria). **GS:** 8. **PF / CA / DPR:** 140 / 16 / 36.

**Candidati (voti F-M-C-O-N = totale):** Nargad (C) 8-7-8-9-9=41; Catasto (A) 6-6-7-6-6=31; Nardar (C) 7-6-8-9-7=37; Cifrario (A*) 6-6-6-6-6=30; Legatura (A) 6-6-7-5-6=30; Sigillo (A*) 6-6-6-4-6=28; Cancelliere (A*) 5-5-7-3-5=25.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Nargad | Antico: nar + gad | Ricordo legato (00 §1.4) | C | nessuna | 00 §1.4, inventata |
| Catasto | greco bizantino katastichon | Registro dei beni e dei proprietari | A | https://www.treccani.it/vocabolario/catasto/ | letta (00, riga 69) |

**Nome proposto:** **Nargad**. **Popolare:** il Catasto. **Antico:** Nargad (C). **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Una rete di fili di bronzo e pietra tesa tra due pilastri, grande come una porta, che vibra senza vento. Ogni nodo porta una piccola lastra incisa. Un chiarore verde esce dagli incroci.
- È un organo dell'archivio del Primo Popolo: legge chi passa e ne trattiene un ricordo come un pesce trattiene un'esca. Si nutre di memoria, non di carne.
- Chi ci è passato attraverso ricorda di aver dimenticato qualcosa e non sa che cosa.

**Tratto meccanico (FOR/AGI/MEN):** Registra: ogni creatura che resta due round nel campo fa una salvezza MEN o perde per un'ora una abilità scelta dal GM (recuperabile dicendone il nome); il Nargad conserva fino a quattro ricordi e li restituisce se distrutto.

**Lumite ed Eco:** Eco alta: i ricordi rubati diventano nomi sul filo. Lumite: i fili sono urdol (nome-pietra) grezzo, lumite del fondo ([[02 Lumite]] §2.3).

#### 24. Dumar

**Famiglia:** Sorde. **Strato:** 12, [[12 Il Baratro]]. **Ruolo funzionale:** guardiano (battitore, onda d'urto). **GS:** 11. **PF / CA / DPR:** 220 / 18 / 60.

**Candidati (voti F-M-C-O-N = totale):** Dumar (C) 8-7-8-9-8=40; Dumbol (C) 7-6-7-8-7=35; Tumbar (C) 7-6-7-8-7=35; Mazzuolo (A*) 6-6-6-6-6=30; Battente (A*) 6-6-6-5-6=29; Battitore (A*) 5-6-6-3-6=26; Martello (A*) 4-6-5-2-5=22.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Dumar | Antico: dum + ar | Battitore, il campanaro del Primo Popolo (00 §1.4) | C | nessuna | 00 §1.4, inventata |
| Dumbol | Antico: dum + bol | Campana battuta (composizione mia sul lessico del 00) | C | nessuna | inventata |

**Nome proposto:** **Dumar**. **Popolare:** il Battitore. **Antico:** Dumar (C). **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Una struttura di bronzo vivo alta cinque metri, a forma di braccio con un battaglio all'estremità, piantata tra le campane enormi del fondo. Ha giunture che sembrano pelle.
- Colonia di cellule di bronzo cresciuta dove il Primo Popolo ha fuso le campane. Si muove lenta e batte una volta ogni tre round, come un orologio. Si nutre dei suoni.
- Gli italiani, adattando la parola antica, chiamano «dumari» i campanari del Primo Popolo; questo è ciò che resta di loro.

**Tratto meccanico (FOR/AGI/MEN):** Battito: ogni tre round lancia un'onda di 12 m: salvezza FOR o stordito per un round; salvezza MEN o dimentica l'ultimo ordine dato. Il suo battaglio è il punto debole (CA 15, 50 PF).

**Lumite ed Eco:** Eco molto alta: a ogni battito chi ha Eco 7 o più sente il proprio nome. Lumite: ogni colpo accorda la lumite di fondo, che risponde.

#### 25. Tumbol

**Famiglia:** Sorde. **Strato:** 12, [[12 Il Baratro]]. **Ruolo funzionale:** boss a fasi (colpo e coda). **GS:** 13. **PF / CA / DPR:** 280 / 18 / 75.

**Candidati (voti F-M-C-O-N = totale):** Tumbol (C) 9-8-9-9-10=45; Urudum (C) 8-6-8-9-9=40; Tumuru (C) 6-5-7-9-7=34; Uruldum (C) 6-5-7-8-7=33; Bocca di Bronzo (B) 6-6-6-5-7=30; Campanone (A*) 6-7-6-4-6=29.

| Finalista | Lingua e radice | Significato documentato | Cat. | Fonte | Verifica |
| --- | --- | --- | --- | --- | --- |
| Tumbol | Antico: tum + bol | Campana del fondo (00 §1.4) | C | nessuna | 00 §1.4, inventata |
| Urudum | Antico: uru + dum | Il nome battuto (00 §3) | C | nessuna | 00 §3, inventata |

**Nome proposto:** **Tumbol**. **Popolare:** la Grande. **Antico:** Tumbol (C). **Dotto/scientifico:** nessuno (i binomi latini inventati sono vietati dal 00, §4.2).

**Aspetto ed ecologia.**

- Una campana senza battaglio larga dodici metri, appesa al nulla sopra il fondo, con l'interno nero come una bocca. Non è bronzo: è carne che ha imparato a suonare.
- Fase 1, il colpo: i Dumar battono e la campana risponde con un rintocco. Fase 2, la coda: la campana suona da sola, e il suono è un elenco di nomi.
- Non cerca nessuno: ricorda soltanto che qualcuno deve rispondere.

**Tratto meccanico (FOR/AGI/MEN):** Fase 1 (140 PF): ogni round un rintocco: salvezza FOR o spinti a terra; i Dumar battono con lei. Fase 2 (140 PF): la coda ripete ogni round un nome tra quelli presenti; chi risponde fa una salvezza MEN o per un'ora non riesce più a dire il proprio nome (non può essere chiamato da nessuno, e nessuno lo ricorda).

**Lumite ed Eco:** È il centro dell'Eco. Chi ha Eco 8 o più è chiamato per primo. Lumite: tutta la lumite del fondo si orienta verso di lei.

## 6. Che cosa si porta dal vault

Il vault ha già quattro mostri per strato (tre comuni e un capo). Qui non si sostituiscono: si affiancano. Dove l'idea del vault funzionava, la nuova creatura la raccoglie come organismo.

| Strato | Idea del vault che resta | Raccolta da |
| --- | --- | --- |
| 1 La Calata | Sacchiere, Cavo Vivo: il porto ha creature di sacco e di corda | Sudario (telo che cade), Ciglione (bordo) |
| 2 Il Fondaco | Balla Respirante: la lana che respira | Tartaro (la crosta nei magazzini) |
| 3 I Broli | Sciame Nero, Innestato, Tronco Gonfio | Brulicame (sciame), Propaggine (radici che camminano) |
| 4 Il Caìgo | Richiamo (voce senza corpo), Legato Senza Fine (corda infinita) | Lampara (luce falsa), Canapo (corda falsa) |
| 5 Lo Stormo | Rintocco Vivo, Campanaro Sommerso | Campanaccio, Alborella |
| 6 Le Discenderie | Lumitaio Tremante, Carrellone | Mefite (aria nei pozzi), Bonaccia (aria ferma) |
| 7 La Sordina | Tacente Cucito, Gong Muto, Lingua Libera | Bambagia (silenzio vivo), Molgad (campana che si chiude) |
| 8 Il Ribasso | Sommerso, Mano Fredda, Nassaiolo | Ghirlanda (si stende sui corpi), Mignatta (fango) |
| 9 L'Ergastolo | Catena Lunga, Ceppato, Secondino Affamato | Segreta (cella), Bargello (carceriere) |
| 10 La Matricola | Numerato, Timbro Vivo, Archivista Bendato | Madrepora (cifre vive), Nargad (ruba memoria) |
| 11 Il Kaiadas | Gettato, Scheletro Seduto, Ancora Viva | Calcinaio (calce dei gettati), Matassa (la Pesca vista dal basso) |
| 12 Il Baratro | Mano di Lumite, Voce Senza Corpo | Dumar (battito), Tumbol (nomi) |

Differenza di approccio: i mostri del vault sono per lo più persone o oggetti storpiati; questi sono organismi che si sono evoluti nel loro strato. Dove un mostro del vault è già «uomo con cosa», conviene tenerlo come nome popolare di una creatura nuova (il Lenzuolo, la Gabella, la Pesca).

### 6.1 Raccordo con la proposta di rinumerazione di 04 Strati

Il file [[04 Strati]] (proposta, non canone) aggiunge uno strato nuovo, **La Chioma** (foresta capovolta), e fonde Ergastolo e Matricola. Io ho numerato gli strati come nel vault attuale e ho tenuto ogni mostro legato al **nome** dello strato. Se 04 viene accettato:

| Strato (nome) | Numero nel vault | Numero in 04 | Mostri di questo file |
| --- | --- | --- | --- |
| La Calata | 1 | 1 | Sudario, Ciglione |
| Il Fondaco | 2 | 2 | Rondone, Tartaro |
| I Broli | 3 | 3 | Propaggine, Brulicame |
| La Chioma (nuovo) | non esiste | 4 | nessuno: vedi sotto |
| Il Caìgo | 4 | 5 | Lampara, Canapo, Pendaglio |
| Lo Stormo | 5 | 6 | Alborella, Campanaccio |
| Le Discenderie | 6 | 7 | Mefite, Bonaccia |
| La Sordina | 7 | 8 | Bambagia, Molgad |
| Il Ribasso | 8 | 9 | Festone, Mignatta |
| L'Ergastolo e La Matricola | 9 e 10 | 10 | Segreta, Bargello, Madrepora, Nargad |
| Il Kaiadas | 11 | 11 | Calcinaio, Matassa |
| Il Baratro | 12 | 12 | Dumar, Tumbol |

Tre cose da decidere insieme alla rinumerazione:
1. **La Chioma resta senza mostri.** La correzione più naturale è spostarci **Canapo** (la liana è già «dalla chioma di un albero capovolto») e **Pendaglio** (muschio luminoso appeso). Il Caìgo avrebbe allora la sola Lampara: gli si può dare la Bonaccia come boss di famiglia (vedi punto 2).
2. **Conflitto di nome.** In 04 «la Bonaccia» è il nome **popolare dello strato Caìgo**, e «l'Ovatta» quello della Sordina (la mia Bambagia). Se si accettano quei nomi, il boss Bonaccia va nel Caìgo, dove il nome popolare e il mostro si rispondono, oppure si rinomina il boss (candidati rimasti: Ristagno, Cheto, Sordina).
3. **Ergastolo e Matricola fusi** hanno quattro mostri: se pesano troppo, la Madrepora (Ossario) passa al Kaiadas, la cui «cattedrale di ossa» le si addice di più.

## 7. Verifica delle omonimie (preliminare)

Metodo: ricerca per nome sul negozio **Steam**. itch.io non accessibile (robots); BoardGameGeek e gli altri cataloghi del §14 del prompt **non** consultati. Classi: A nessuna omonimia rilevante, B parola storica o comune, C progetto non concorrente, D omonimia rilevante.

| Nome | Steam | Classe | Link di ricerca |
| --- | --- | --- | --- |
| Sudario | 0 risultati | B | https://store.steampowered.com/search/?term=Sudario |
| Ciglione | 0 risultati | B | https://store.steampowered.com/search/?term=Ciglione |
| Rondone | 2 risultati senza relazione (Amazon Quest, Pantazil) | B | https://store.steampowered.com/search/?term=Rondone |
| Tartaro | «Tartaros» (non annunciato) e una demo, più un titolo non pertinente | B e C (nome mitologico, due titoli simili) | https://store.steampowered.com/search/?term=Tartaro |
| Propaggine | non verificato | B | |
| Brulicame | 0 risultati | B | https://store.steampowered.com/search/?term=Brulicame |
| Canapo | non verificato | B | |
| Lampara | 0 risultati | B | https://store.steampowered.com/search/?term=Lampara |
| Pendaglio | 0 risultati | B | https://store.steampowered.com/search/?term=Pendaglio |
| Mefite | non verificato (Mofeta: 0 risultati) | B | https://store.steampowered.com/search/?term=Mofeta |
| Bonaccia | 0 risultati | B | https://store.steampowered.com/search/?term=Bonaccia |
| Alborella | 0 risultati | B | https://store.steampowered.com/search/?term=Alborella |
| Campanaccio | non verificato (Campanula: 0 risultati) | B | https://store.steampowered.com/search/?term=Campanula |
| Bambagia | 0 risultati | B | https://store.steampowered.com/search/?term=Bambagia |
| Molgad | 0 risultati (il sito suggerisce «morgan») | A | https://store.steampowered.com/search/?term=Molgad |
| Festone | non verificato (Ghirlanda: 0 risultati) | B | https://store.steampowered.com/search/?term=Ghirlanda |
| Mignatta | 0 risultati | B | https://store.steampowered.com/search/?term=Mignatta |
| Segreta | 0 risultati | B | https://store.steampowered.com/search/?term=Segreta |
| Bargello | non verificato (Gattabuia: 0 risultati) | B | https://store.steampowered.com/search/?term=Gattabuia |
| Madrepora | 0 risultati | B | https://store.steampowered.com/search/?term=Madrepora |
| Nargad | 0 risultati | A | https://store.steampowered.com/search/?term=Nargad |
| Calcinaio | 0 risultati | B | https://store.steampowered.com/search/?term=Calcinaio |
| Matassa | 0 risultati | B | https://store.steampowered.com/search/?term=Matassa |
| Dumar | 1 risultato senza relazione apparente («They Who Dwell Below») | A | https://store.steampowered.com/search/?term=Dumar |
| Tumbol | 0 risultati (il sito suggerisce «turbo») | A | https://store.steampowered.com/search/?term=Tumbol |

Note: «Mofeta» in spagnolo è la puzzola (memoria, non verificato): una coincidenza, non un problema, perché il nome proposto è Mefite. «Tartaro» richiama il Tartaro del mito, già dichiarato nella scheda. «Grisù» è stato scartato dalla lista perché è anche un personaggio dei cartoni animati (memoria).

## 8. Dubbi da sottoporre all'utente

1. **Tre boss di famiglia o cinque?** Ho fatto boss solo Bonaccia, Matassa e Tumbol (strati 6, 11, 12). Forra e Ossario non ne hanno: si può promuovere il Pendaglio e la Madrepora, ma i capi del vault già coprono i dodici strati.
2. **Troppe finali in -a (8 su 25).** Proposti due scambi (Alborella con Bianchetto, Segreta con Loculo). Preferisco tenere i nomi più belli, e correggerne due solo se lo chiedi.
3. **Nomi in Antico (Molgad, Nargad, Dumar, Tumbol).** Sono C, costruiti sul lessico del 00. Sono quattro su venticinque, tutti nella famiglia Sorde: i nomi più «strani» sono sul fondo, dove ci si aspetta. Ti piacciono o li vuoi più italiani?
4. **Il DPR non è misurato sul manuale** (OCR troppo sporco). Le cifre sono ordini di grandezza standard: vanno provate al tavolo.
5. **Omonimie:** solo Steam. Prima di usare qualcuno dei nomi fuori dal gioco (titolo, marchio, razza), vanno fatti BoardGameGeek, EUIPO e WIPO.
6. **Aquilone, Loculo, Grassello, Garbuglio, Ovatta** sono rimasti non verificati su Treccani (alcune pagine non si sono caricate): sono solo candidati secondari.
