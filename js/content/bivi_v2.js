/* Il Baratro v2 — bivi: alcune scelte cambiano davvero la strada (primi capitoli e svolte dei tre atti).
   - SCENE: scene che si vedono solo se si imbocca quella via;
   - MODIFICHE: uscite del vault che portano altrove, con o senza scontro;
   - ALLEATI: chi avete aiutato combatte al vostro fianco (creatura guidata dal gioco, js/scontro5e-live.js).
   Il vault è generato e non si tocca a mano. Va caricato prima di campagna_v2.js. */
(function(root){
const node=typeof module!=='undefined';
const STRETTO={tipo:'stretto',nemiciInMeno:1,cols:8,rows:5,testo:'Il passaggio è stretto: poco spazio per girare attorno.'};
/* primo scontro pieno dell'atto II: in due si perdeva quasi una volta su due (simulazioni), molto più che prima e dopo */
const OFFERTA={vita:.75,testo:'Hanno appena cantato fino a perdere la voce: sono stanchi.'};
const SCENE=[
 {id:'c01_scolo',cap:'c01',titolo:'Lo scolo',vis:'lanterna',
  testo:'La grata cede senza rumore. Lo scolo scende accanto alle scale, basso, con un dito d\'acqua tiepida. Dalle fessure vedete la rampa: un uomo in giacca da cantiniere conta i gradini, e nessuna lanterna riesce a dargli un\'ombra. Più avanti, nell\'acqua, qualcosa di grosso raschia un nome dalla pietra. Non vi ha ancora sentito.',
  scelte:[
   {t:'Passate alle sue spalle in silenzio',prova:{stat:'AGI',cd:12},
    ok:{testo:'Un passo alla volta. Raschia, e non si volta. Siete già sotto, e nessuno vi ha contati.',xp:35,segno:'c01_uomo_senza_ombra',vai:'c01_cantine'},
    ko:{testo:'L\'acqua vi tradisce. La cosa smette di raschiare e si volta, senza fretta.',segno:'c01_uomo_senza_ombra',scontro:['sodd'],variante:STRETTO,vai:'c01_cantine'}},
   {t:'Colpite per primi',prova:null,
    ok:{testo:'Si accorge di voi quando è tardi. Quasi.',segno:'c01_uomo_senza_ombra',scontro:['sodd'],variante:{...STRETTO,vita:.65,testo:'Lo avete colto di sorpresa: è già ferito.'},vai:'c01_cantine'}},
   {t:'Fategli crollare addosso la grata',prova:{stat:'FOR',cd:13},
    ok:{testo:'Il ferro cade di piatto. Sotto, qualcosa si muove ancora per un poco, poi smette.',xp:35,vai:'c01_cantine'},
    ko:{testo:'Il ferro vi scappa di mano e fa un rumore che si sente fino in fondo.',hp:-2,scontro:['sodd'],variante:STRETTO,vai:'c01_cantine'}}]},
 {id:'c01_travi',cap:'c01',titolo:'Sopra le travi',vis:'lanterna',
  testo:'Con il canto chiuso nel legno, la cantina è muta. Adesso sentite bene il passo sopra di voi: lento, da un gancio all\'altro. Seguiva il suono, e il suono non c\'è più. Si ferma. Ascolta. Le scale sono a venti passi.',
  scelte:[
   {t:'Attraversate la cantina senza un rumore',prova:{stat:'AGI',cd:13},
    ok:{testo:'Venti passi, e nessuno dei venti si sente. Sopra di voi un gancio dondola, vuoto.',xp:40,vai:'c01_risalita'},
    ko:{testo:'Al dodicesimo passo la cassa urta un tavolo. Il gancio smette di dondolare.',scontro:['harkul'],vai:'c01_risalita'}},
   {t:'Lanciate una moneta in fondo alla cantina',prova:null,
    ok:{testo:'La moneta tintinna lontano, e il passo la segue. Era una di quelle con un nome sopra. Vi sembra di averlo saputo.',lumite:-10,eco:1,vai:'c01_risalita'}},
   {t:'Aspettatelo sotto la lanterna',prova:null,
    ok:{testo:'Scende dove volevate voi: in piena luce, con le spalle ai ganci.',scontro:['harkul'],variante:{vita:.75,testo:'Lo avete aspettato alla luce: parte svantaggiato.'},vai:'c01_risalita'}}]},
 {id:'c02_tenda',img:'cap_02',cap:'c02',titolo:'Dietro la tenda',vis:'lanterna',
  testo:'Passi sulle scale. Avete appena il tempo di scivolare dietro la tenda di cuoio. Entrano due Ceneri, maschere di ceramica, e non salutano. Uno infila la mano nella tasca della Maestra e ne tira fuori il diario. Lei non si oppone. Guarda la tenda.',
  scelte:[
   {t:'Restate nascosti e ascoltate',prova:null,
    ok:{testo:'«Per il forno», dice uno. «Per il mercante», lo corregge l\'altro. «Paga meglio.» Se ne vanno senza spegnere la lanterna.',xp:35,segno:'c02_diario_lasciato',vai:'c02_ultime'}},
   {t:'Spegnete la lanterna e strappateglielo',prova:{stat:'AGI',cd:13},
    ok:{testo:'Buio, una spallata, cuoio caldo tra le mani. Quando riaccendono, la tenda si muove ancora e voi non ci siete più.',xp:40,segno:'c02_diario_preso',vai:'c02_ultime'},
    ko:{testo:'Avete il diario. Avete anche una catena attorno alla caviglia, e qualcuno di molto grosso che la tira.',segno:'c02_diario_preso',scontro:['gruvar'],vai:'c02_ultime'}},
   {t:'Uscite allo scoperto e affrontateli',prova:null,
    ok:{testo:'Il diario cade a terra tra voi e loro. Nessuno si china a prenderlo.',segno:'c02_diario_preso',scontro:['gruvar'],vai:'c02_ultime'}}]},
 {id:'c02_molo',img:'sfondo_05',cap:'c02',titolo:'Il molo di notte',vis:'lanterna',
  testo:'La porta di servizio dà su un molo deserto. Su una bitta siede una donna giovane con le mani rosse, e fa nodi su una corda che non lega niente. Conta sottovoce. «Sette», dice quando vi vede. «Vi aspettavo a nove.» Alle vostre spalle i Ceneri provano la maniglia.',
  scelte:[
   {t:'Aiutatela a tendere la corda sulla porta',prova:null,
    ok:{testo:'Un nodo, due, tre. La maniglia gira a vuoto. Vi fascia un graffio che non avevate notato. «Ilwen», dice. «Scendo anch\'io.»',hp:4,xp:15,segno:'c02_ilwen_molo',vai:'fine_capitolo'}},
   {t:'Chiedetele una barca',prova:{stat:'MEN',cd:12},
    ok:{testo:'«Di là.» Remate senza lanterna. Lei resta a riva, e la sua voce vi conta finché non la sentite più.',xp:25,segno:'c02_ilwen_molo',vai:'fine_capitolo'},
    ko:{testo:'«Barche, no. Ne mancano sempre.» Tornate indietro per i vicoli, con il fiato dei Ceneri sul collo.',eco:1,vai:'fine_capitolo'}}]},
 {id:'c03_reti',cap:'c03',titolo:'Il magazzino delle reti',vis:'lanterna',
  testo:'Senza il nome di Aldric le porte del porto restano chiuse. Vi tocca un magazzino di reti, mezzo allagato. A notte fonda qualcuno solleva la sbarra da fuori. Sono in tre, portuali, con un solo coltello e molta fame. Dietro di loro, tra le reti, si muove una cosa che loro non hanno visto.',
  scelte:[
   {t:'Avvertiteli e combattete accanto a loro',prova:null,
    ok:{testo:'Il più vecchio si volta, vede, e vi lancia una lanterna invece del coltello.',segno:'c03_portuali',scontro:['ombrell'],alleato:'portuale',vai:'c03_taverna'}},
   {t:'Lasciate che li prenda e uscite dal retro',prova:null,
    ok:{testo:'Le reti si chiudono. Nella tasca di una giacca abbandonata c\'è di che pagare una settimana. Nessuno vi chiede com\'è arrivata a voi.',lumite:35,eco:2,vai:'c03_taverna'}},
   {t:'Tagliate le reti addosso a tutti',prova:{stat:'AGI',cd:13},
    ok:{testo:'Cadono in un solo mucchio, uomini e cosa. Gli uomini ne escono di corsa. La cosa no.',xp:40,segno:'c03_portuali',vai:'c03_taverna'},
    ko:{testo:'Le reti prendono i tre. La cosa resta libera, e guarda voi.',scontro:['ombrell'],vai:'c03_taverna'}}]},
 {id:'c04_palo',img:'cap_04',cap:'c04',titolo:'Al suo posto',vis:'lanterna',
  testo:'Il Cenere aspetta. La piazza trattiene il fiato. Il prigioniero vi guarda, e scuote appena la testa: no. Avete il tempo di un respiro prima che i sette si ricordino di essere sette.',
  scelte:[
   {t:'Tagliate i lacci e correte',prova:{stat:'AGI',cd:13},
    ok:{testo:'La folla si apre davanti a voi e si richiude dietro. Nessuno ha visto niente. Lo giureranno tutti.',xp:45,segno:'c04_palo_libero',vai:'c04_portico'},
    ko:{testo:'I lacci cedono, ma la folla è lenta. Il primo Cenere vi raggiunge ai piedi del palco.',segno:'c04_palo_libero',scontro:['marchak'],vai:'c04_portico'}},
   {t:'Comprate la sua vita',prova:null,
    ok:{testo:'Il Cenere pesa la lumite nel palmo. «Per oggi», dice. L\'uomo viene slegato, e non riesce a stare in piedi.',lumite:-30,segno:'c04_palo_libero',vai:'c04_portico'}},
   {t:'Abbassate gli occhi e tornate tra la folla',prova:null,
    ok:{testo:'Il coltello riprende. Il suono non cambia, ma adesso lo riconoscete.',eco:1,vai:'c04_portico'}}]},
 /* ---------- svolte dei tre atti ---------- */
 {id:'c06_filo',img:'sfondo_08',cap:'c06',titolo:'L\'ultimo filo',vis:'lanterna',
  testo:'Il filo di Ysolde Marrenth è l\'ultimo cucito, e l\'ago c\'è ancora attaccato. Quando lo sfiorate, lei è seduta sul fondo, con i capelli che salgono nell\'acqua, e scrive. Non sembra morta. Sembra occupata. «Avete una domanda», dice. «Io ho un filo solo. Se tiro per voi, si accorge.» Più in alto, dove l\'acqua è scura, qualcosa di paziente ha smesso di ridere.',
  scelte:[
   {t:'Chiedetele chi l\'ha tradita',prova:null,
    ok:{testo:'«Chi mi ha portato il tè», dice, e scrive un nome sul vostro palmo. Poi il filo si tende. Vi spinge via con la mano libera, senza alzare gli occhi dalla pagina.',xp:40,segno:'c06_ysolde_parlato',scontro:['isvar'],vai:'c06_risveglio'}},
   {t:'Cucite il vostro filo accanto al suo',prova:{stat:'AGI',cd:13,abilita:'rapidita_mano'},
    ok:{testo:'Tre punti, storti. Bastano. «Così non sono l\'ultima», dice lei. L\'acqua si abbassa da sola, e la cosa paziente torna a contare altri fili.',xp:260,eco:1,segno:'c06_filo_cucito',vai:'c06_risveglio'},
    ko:{testo:'L\'ago vi punge. Una goccia sola, nell\'acqua, ma chi sta sopra la sente.',segno:'c06_ysolde_parlato',scontro:['isvar'],variante:STRETTO,vai:'c06_risveglio'}},
   {t:'Tagliate il filo e lasciatela andare',prova:null,
    ok:{testo:'Il filo si spezza senza rumore. Lei posa la penna, si guarda le mani, e per la prima volta sembra stanca. «Ah», dice. «Si poteva.» Poi non c\'è più nessuno, e la tela ha un buco.',eco:-1,segno:'c06_filo_tagliato',scontro:['isvar'],vai:'c06_risveglio'}}]},
 {id:'c08_lampade',img:'sfondo_10',cap:'c08',titolo:'Le lampade di Dolmor',vis:'lanterna',
  testo:'«Allora cominciate da qui», dice Ilwen. L\'archivio è illuminato da sette lampade, e nessuno di voi si era chiesto da cosa. Adesso che sapete, la luce ha un altro colore. Nel vetro più vicino la scheggia trema appena, come chi è stato chiamato e non è sicuro di aver sentito bene.',
  scelte:[
   {t:'Spegnetele tutte, una per una',prova:null,
    ok:{testo:'Sette soffi. A ogni lampada, prima del buio, qualcuno accanto a voi dice piano come si chiamava. Uscite a tentoni, tenendovi per la cintura. Nessuno inciampa.',eco:-1,xp:60,segno:'c08_lampade_spente',vai:'c08_fine_atto'}},
   {t:'Leggete ogni nome prima di spegnerlo',prova:{stat:'MEN',cd:14},
    ok:{testo:'Sette nomi, letti ad alta voce. Aldous li ripete muovendo le labbra. Al settimo la nebbia, fuori, si è fermata ad ascoltare.',eco:-2,xp:140,segno:'c08_lampade_spente',vai:'c08_fine_atto'},
    ko:{testo:'Al quarto nome sbagliate una lettera. Nel buio qualcuno vi corregge, ed è troppo vicino.',segno:'c08_lampade_spente',scontro:['nuvren'],variante:{...STRETTO,testo:'Si combatte al buio, tra gli scaffali: poco spazio per girare attorno.'},vai:'c08_fine_atto'}},
   {t:'Mettete in tasca le schegge ancora accese',prova:null,
    ok:{testo:'Scottano appena. Ilwen vi guarda riempire la borsa e non dice niente. Il giuramento è durato meno di una lampada.',lumite:70,eco:2,segno:'c08_giuramento_rotto',vai:'c08_fine_atto'}}]},
 {id:'c10_gola',img:'sfondo_04',cap:'c10',titolo:'La strada dei fonditori',vis:'lanterna',
  testo:'L\'uomo del rogo corre male: ha i polsi aperti e nessuna abitudine a essere vivo. Lo spingete nella strada dei fonditori, stretta, con le assi posate sull\'acqua tra due file di tetti affondati. Dietro, il canto riprende da dove si era interrotto. Lo stanno cantando camminando. «Kordath», dice l\'uomo. È la prima parola che gli sentite dire. «Non corre mai. Non ne ha bisogno.»',
  scelte:[
   {t:'Fermatevi nel punto più stretto e aspettatelo',prova:null,
    ok:{testo:'L\'uomo raccoglie da terra un palo annerito. Era il suo. Si mette accanto a voi.',segno:'c10_uomo_armato',scontro:['kordath'],alleato:'condannato',vai:'c10_sera'}},
   {t:'Fate crollare un tetto dietro di voi',prova:{stat:'FOR',cd:14},
    ok:{testo:'Le tegole scivolano in acqua una dopo l\'altra, quasi senza rumore. Il canto si ferma. Dopo un poco riprende, dall\'altra parte, e si allontana.',xp:260,segno:'c10_uomo_armato',vai:'c10_sera'},
    ko:{testo:'Il tetto cede dalla parte sbagliata. Quando l\'acqua si calma, qualcuno di molto alto la sta attraversando.',hp:-3,scontro:['kordath'],variante:STRETTO,vai:'c10_sera'}},
   {t:'Lasciate indietro l\'uomo e correte',prova:null,
    ok:{testo:'Non protesta. Si siede, con le mani in grembo, come sul palo. Il canto arriva alla quarta strofa quando siete già lontani.',eco:3,segno:'c10_uomo_lasciato',vai:'c10_sera'}}]},
 {id:'c12_crollo',img:'sfondo_08',cap:'c12',titolo:'Senza quiete',vis:'lanterna',
  testo:'Senza la conchiglia l\'acqua si ricorda di essere acqua. Entra dalla scala, dal soffitto, dalle giunture delle pietre. La donna Selvana non si muove. Dietro l\'altare ci sono altri nove, seduti in fila contro il muro, con la stessa calma sul viso: hanno portato la conchiglia prima di voi. Uno sbatte le palpebre. «Ho fame», dice, stupito, come chi riceve una bella notizia.',
  scelte:[
   {t:'Portateli fuori, tutti quelli che riuscite',prova:{stat:'FOR',cd:14},
    ok:{testo:'Due per volta, contro la corrente. L\'ultima è la donna, che si lascia prendere per il polso. Sulla riva sono in dieci, tremano, e chiedono pane. Non avete mai sentito niente di più rumoroso.',xp:160,segno:'c12_selvana_con_voi',vai:'c12_riva'},
    ko:{testo:'Ne portate fuori quattro. La donna torna giù per gli altri, e ne riporta uno. Vi guarda, zuppa, e per la prima volta è arrabbiata. Le sta bene.',hp:-4,xp:80,segno:'c12_selvana_con_voi',vai:'c12_riva'}},
   {t:'Prendete l\'argento dell\'altare e risalite',prova:null,
    ok:{testo:'L\'acqua vi arriva al petto quando trovate la scala. Dietro, qualcuno chiede cosa c\'è per cena. Lo chiede due volte.',lumite:90,eco:3,segno:'c12_tempio_annegato',vai:'c12_riva'}},
   {t:'Chiudete la porta dall\'interno e tenete l\'acqua',prova:null,
    ok:{testo:'Spingete finché le assi reggono. Loro escono in fila, senza correre, perché nessuno ha ancora spiegato alle loro gambe che c\'è fretta. Quello che vi arriva addosso, con l\'acqua, ha fatto la guardia per molto tempo.',segno:'c12_selvana_con_voi',scontro:['aurgon'],alleato:'selvana',variante:STRETTO,vai:'c12_riva'}}]},
 {id:'c14_nicchie',img:'sfondo_09',cap:'c14',titolo:'Dentro le nicchie',vis:'lanterna',
  testo:'Quel «per ora» dura il tempo di una lanterna che si alza. Una mano magra esce dal muro e vi tira dentro: i Noruuni hanno aperto una nicchia, e dietro la nicchia ce n\'è un\'altra. Procedete di fianco, tra i morti in piedi, con il testimone davanti. Il passo di Menulor vi segue dall\'altra parte della parete. Conta le nicchie anche lui.',
  scelte:[
   {t:'Trattenete il respiro tra i morti',prova:{stat:'AGI',cd:14,abilita:'furtivita'},
    ok:{testo:'Il passo si ferma davanti a voi. Una maschera senza bocca guarda la fila, e non vi trova niente di strano. Riparte. Il testimone piange senza rumore: ha imparato in cella.',xp:420,segno:'c14_testimone_al_sicuro',vai:'c14_uscita'},
    ko:{testo:'Uno di voi trema. I morti, di solito, no. La parete si apre dall\'altra parte.',segno:'c14_testimone_al_sicuro',scontro:['menulor'],variante:STRETTO,vai:'c14_uscita'}},
   {t:'Mandate avanti il testimone e affrontate Menulor',prova:null,
    ok:{testo:'«Ditelo a qualcuno», vi chiede il testimone. Poi i Noruuni lo portano via, e la nicchia si chiude come una palpebra. Restate voi e il passo.',segno:'c14_testimone_al_sicuro',scontro:['menulor'],variante:{vita:.85,testo:'Lo aspettate fuori dalla nicchia: il primo colpo è già vostro.'},vai:'c14_uscita'}}]},
 {id:'c14_numero',cap:'c14',titolo:'Il Cenere senza numero',vis:'lanterna',
  testo:'Il Cenere resta fermo dopo averlo detto, come se la frase fosse uscita da un\'altra maschera. Alle sue spalle la fila aspetta un ordine che non arriva. «Quarantuno», aggiunge. «Il quaranta era mio fratello.» Dal fondo della galleria si fa largo Menulor, che i nomi li toglie di mestiere, e ha già sentito abbastanza.',
  scelte:[
   {t:'Ditegli che un nome si può riprendere',prova:null,
    ok:{testo:'Si sfila la maschera. Sotto c\'è un viso qualunque, e molto stanco. «Allora comincio da adesso», dice, e si volta verso Menulor.',segno:'c14_cenere_con_voi',scontro:['menulor'],alleato:'cenere',vai:'c14_uscita'}},
   {t:'Ordinategli di far passare il testimone',prova:{stat:'MEN',cd:14,abilita:'intimidire'},
    ok:{testo:'Obbedisce. È la cosa che sa fare meglio. Apre la fila con un gesto, e il testimone attraversa trenta lanterne senza che una si alzi. Voi restate a chiudere il conto.',xp:120,segno:'c14_testimone_al_sicuro',scontro:['menulor'],vai:'c14_uscita'},
    ko:{testo:'«Quarantuno», ripete, più piano. Poi rientra nella fila.',eco:1,scontro:['menulor'],vai:'c14_uscita'}},
   {t:'Colpite Menulor mentre guarda lui',prova:null,
    ok:{testo:'La lama entra prima della domanda. Il Cenere vi vede farlo, e capisce a cosa è servito il suo nome.',eco:1,scontro:['menulor'],variante:{vita:.75,testo:'Lo avete colto di spalle: è già ferito.'},vai:'c14_uscita'}}]},
 {id:'c16_chiusa',img:'sfondo_08',cap:'c16',titolo:'Sotto l\'isolotto',vis:'lanterna',
  testo:'La scala finisce nell\'acqua fino alla vita. Sopra di voi, tra le assi, passano le suole dei Ceneri e la voce di Maelis che legge delle cifre a nessuno. Qui sotto ci sono una chiusa di bronzo, vecchia quanto la caverna, e undici adepti legati per i polsi, che recitano nomi con la bocca a un dito dall\'acqua. Tuul cammina tra loro e tiene il tempo.',
  scelte:[
   {t:'Aprite la chiusa',prova:{stat:'FOR',cd:15},
    ok:{testo:'Il bronzo gira. La marea entra da sotto e solleva le assi, i Ceneri, le cifre. Gli adepti, loro, sanno nuotare. Tuul lo cercate con la lanterna, e trovate solo la bacchetta con cui batteva il tempo.',xp:520,segno:'c16_marea',vai:'c16_rivelazione'},
    ko:{testo:'La ruota si sposta di un dente e urla. Tuul smette di contare.',scontro:['tuul'],variante:STRETTO,vai:'c16_rivelazione'}},
   {t:'Tagliate le corde agli adepti',prova:null,
    ok:{testo:'Il primo che liberate non scappa. Guarda la corda, guarda Tuul, e gliela porta.',segno:'c16_adepti_liberi',scontro:['tuul'],alleato:'adepto',vai:'c16_rivelazione'}},
   {t:'Restate sott\'acqua finché non hanno finito',prova:null,
    ok:{testo:'Undici voci, poi nove, poi sette. Quando riemergete la conta è finita bene, dice Tuul. Per lui.',eco:3,segno:'c16_adepti_taciuti',vai:'c16_rivelazione'}}]},
 {id:'c18_vene',img:'sfondo_11',cap:'c18',titolo:'Chi ne scrive uno',vis:'lanterna',
  testo:'Ysmera è rimasta indietro. Tiene il palmo su una parete che pulsa. «Qui», dice. «E qui. Sono aperte.» Tagli sottili nell\'osso, ognuno lungo quanto una firma, e da ognuno sale un calore che riconoscete: è quello dei lampioni di Aldrenn. L\'iscrizione diceva che chi scrive un nome chiude una vena. Ysmera vi porge un chiodo. È lo stesso con cui ha scritto la Maestra.',
  scelte:[
   {t:'Scrivete i nomi di chi avete perso',prova:{stat:'MEN',cd:14,abilita:'religione'},
    ok:{testo:'Li dite mentre li scrivete, e ogni volta che finite una lettera il battito aspetta. L\'ultima vena si chiude con un nome che pensavate di avere già dimenticato. In città, stanotte, qualche lampione si spegnerà.',xp:180,eco:-1,segno:'c18_vene_chiuse',vai:'fine_capitolo'},
    ko:{testo:'A metà di un nome la mano si ferma. Non sapete come finisce. La vena si apre, e qualcosa ne esce per vedere chi ha smesso.',eco:1,scontro:['zhurak'],variante:STRETTO,vai:'fine_capitolo'}},
   {t:'Scrivete il vostro, una lettera a testa',prova:null,
    ok:{testo:'Viene fuori una parola che non esiste, e che da adesso siete voi. Le vene si chiudono. Risalendo, uno di voi è convinto di aver lasciato giù qualcosa, e si tocca le tasche fino in cima.',eco:3,hp:-4,segno:'c18_vene_chiuse',vai:'fine_capitolo'}},
   {t:'Raccogliete la lumite che ne cola',prova:null,
    ok:{testo:'Cola piano, tiepida, e si rapprende nelle mani. Ysmera sente il rumore della borsa che si riempie. Ritira il chiodo. «Allora lo tengo io», dice.',lumite:140,eco:3,segno:'c18_vene_aperte',vai:'fine_capitolo'}}]},
 {id:'c19_nomi',img:'sfondo_12',cap:'c19',titolo:'Sotto il Cancello',vis:'lanterna',
  testo:'Sotto il Cancello non c\'è una stanza. C\'è un muro di nomi, scritti fitti, che scende dove la lanterna non arriva. Vael ci passa davanti la luce riga per riga, in ginocchio, con le ali nella polvere. La Compagnia aspetta e guarda altrove. «Mia moglie», dice senza voltarsi. «Lo riconoscerò quando lo leggo.» Poi, più piano: «Non ricordo con che lettera comincia.»',
  scelte:[
   {t:'Inginocchiatevi e cercate con lui',prova:{stat:'MEN',cd:14,abilita:'indagare'},
    ok:{testo:'Glielo leggete voi, a metà del muro. Lui non dice niente. Lo ripete finché non è sicuro di tenerlo, poi si alza, e per la prima volta dal porto non parla di debiti. «Dove andate voi», dice, «vengo anch\'io.»',xp:160,segno:'c19_vael_con_voi',vai:'fine_capitolo'},
    ko:{testo:'Cercate per ore. Quello che trovate, invece, si accorge di essere letto. Vael è il primo a mettersi davanti.',segno:'c19_vael_con_voi',scontro:['lisaeu'],alleato:'vael',vai:'fine_capitolo'}},
   {t:'Ditegli che il nome non c\'è più',prova:null,
    ok:{testo:'Forse è vero. Vael annuisce, educato, e torna alla prima riga. Quando risalite la sua lanterna si muove ancora. Congeda la Compagnia senza guardarla.',eco:1,xp:40,segno:'c19_vael_al_muro',vai:'fine_capitolo'}},
   {t:'Raschiate la lumite dalle righe',prova:null,
    ok:{testo:'Si stacca bene, a scaglie. Riempite due borse prima che Vael capisca il rumore. Vi guarda le mani. Una di quelle righe, dice, non l\'aveva ancora letta.',lumite:120,eco:3,segno:'c19_vael_al_muro',scontro:['lisaeu'],vai:'fine_capitolo'}}]},
 /* il tradimento di Ysmera (approvato: «mente per necessità, aiuta e tradisce; la scelta del gruppo decide»): che cosa ha venduto dipende dal nome chiesto al 4, che cosa farà da questa scelta */
 {id:'c16_foglio',img:'sfondo_08',cap:'c16',titolo:'Un punto in più',vis:'mappa',
  testo:'Sul primo gradino c\'è Ysmera, con la cartella chiusa sulle ginocchia. «I Ceneri sono arrivati prima di voi», dice. «Sapevano il giorno e la scala. Gliel\'ho detto io.» Non abbassa la voce. «Mi hanno trovata a Corvenne. Volevano un punto sulla mappa, o i miei quaranta nomi nel forno. Ho dato il punto.» Tende la cartella verso di voi, e aspetta.',
  scelte:[
   {t:'Tenetela con voi, sapendolo',prova:null,
    ok:{testo:'Si alza da sola, appoggiandosi alla canna. «Allora ve ne dico un\'altra», fa. «Aspettano anche a Xhorneth. Vi farò passare da dove non c\'è nessun punto.»',eco:1,segno:'c16_ysmera_tenuta',vai:'fine_capitolo'}},
   {t:'Prendetele la mappa, e che cammini davanti',prova:null,
    ok:{testo:'Vi dà il foglio senza discutere, e scende per prima. Da qui in giù vi dirà dove sono i gradini. Solo quello, e solo se lo chiedete.',segno:'c16_ysmera_davanti',vai:'fine_capitolo'}},
   {t:'Chiedetele di mentire anche a loro',prova:{stat:'MEN',cd:14,abilita:'persuasione'},
    ok:{testo:'Ci pensa. Poi bagna la penna e segna, con cura, un punto che non esiste. «Questo lo do al primo che mi trova», dice. «È la cosa più onesta che ho disegnato quest\'anno.»',xp:60,segno:'c16_ysmera_tenuta',vai:'fine_capitolo'},
    ko:{testo:'Ci prova. Ma la mano è abituata, e il punto esce vero. Strappa il foglio. «Non chiedetemelo più», dice, e scende davanti a voi.',eco:1,segno:'c16_ysmera_davanti',vai:'fine_capitolo'}}]},
 {id:'c21_ossa',img:'sfondo_11',cap:'c21',titolo:'Tra le ossa',vis:'lanterna',
  testo:'Da dentro il Cancello non è un arco. È una mano che si chiude piano, con la pazienza di un\'abitudine. Ilwen conta, e a ogni numero le manca qualcosa: prima la strada di casa, poi la voce della madre, poi il nodo che suo padre le ha insegnato. «Quando arrivo in fondo è chiuso», dice. «Voi ditemi chi sono, ogni tanto. Così so quanto manca.»',
  scelte:[
   {t:'Ditele il suo nome a ogni numero',prova:{stat:'MEN',cd:15,abilita:'persuasione'},
    ok:{testo:'Ilwen Marr, uno. Ilwen Marr, due. A trecento la vostra voce è finita, e la sua no. Le ossa si chiudono sull\'ultimo numero, e su di lei. Fuori, con la gola che brucia, qualcuno dice ancora Ilwen Marr. Gli altri lo ripetono. Il Cancello ha preso lei, non il suo nome.',xp:180,eco:1,segni:['c21_nome_bruciato','c21_nome_tenuto'],scontro:['ymrik'],vai:'c21_dopo'},
    ko:{testo:'A duecento dite un altro nome. Non sapete da dove sia venuto. Lei vi ringrazia lo stesso, come si ringrazia uno sconosciuto, e vi spinge fuori prima che l\'arco si chiuda.',eco:3,segno:'c21_nome_bruciato',scontro:['ymrik'],vai:'c21_dopo'}},
   {t:'Mettete il vostro nome al posto del suo',prova:null,
    ok:{testo:'Lo appoggiate tra le ossa, e il Cancello lo prende senza discutere. Un nome vale un altro, per chi li conta: si tiene il vostro, e vi lascia il suo. Le mani, però, servono lo stesso. «Non era uno scambio», dice Ilwen. «Ma grazie.» Comincia a chiamarvi, e si ferma a bocca aperta. Poi le ossa si chiudono.',hp:-6,eco:4,segni:['c21_nome_bruciato','c21_nome_tenuto','c21_nome_prestato'],scontro:['ymrik'],vai:'c21_dopo'}},
   {t:'Lasciatela contare fino in fondo',prova:null,
    ok:{testo:'Restate finché vi conosce, e un poco di più. All\'ultimo numero il Cancello è chiuso davvero, e niente vi segue fuori. Era un buon conto. Tornava.',eco:2,xp:380,segno:'c21_nome_bruciato',vai:'c21_dopo'}}]},
 {id:'c22_coppa',cap:'c22',titolo:'Quelli della parete',vis:'lanterna',
  testo:'Il nome si asciuga sulla pietra, e dalle vasche d\'argento del salone qualcuno risponde. Non camminano: arrivano. Hanno occhi dappertutto, e nessuno di quegli occhi vi guarda in faccia, per educazione. Uno posa ai vostri piedi la coppa del rilievo. È vuota. Dietro di loro la Corona di Vhaalor si alza dal registro dei padroni, e tutti gli occhi si chiudono insieme.',
  scelte:[
   {t:'Riempite la coppa con la vostra acqua',prova:null,
    ok:{testo:'Beve, e la passa. Fa il giro di tutti, poi torna a voi. Nessuno, in tutta la storia di questa città, aveva mai versato per loro. Quando Vhaalor dà un ordine, uno solo non chiude gli occhi.',segno:'c22_servo_con_voi',scontro:['vhaalor'],alleato:'servo',vai:'c22_sera'}},
   {t:'Leggete loro la frase della parete',prova:{stat:'MEN',cd:14,abilita:'persuasione'},
    ok:{testo:'«Ci siamo ribellati perché ci hanno chiesto di dimenticare.» La ascoltano come si ascolta il proprio nome dopo molto tempo. Poi si voltano, tutti, verso la Corona. Non dovete fare niente. Dovete solo non guardare.',xp:900,eco:1,segno:'c22_servo_con_voi',vai:'c22_sera'},
    ko:{testo:'Sbagliate una parola. Dite «servire». Gli occhi si chiudono.',eco:1,scontro:['vhaalor'],vai:'c22_sera'}},
   {t:'Ordinate loro di difendervi',prova:null,
    ok:{testo:'Lo fanno. Subito, e bene. Vhaalor arriva a voi già a pezzi. Dopo, quelli rimasti tornano nelle vasche da soli, e si stendono, e l\'argento si richiude.',eco:2,segno:'c22_servi_comandati',scontro:['vhaalor'],variante:{vita:.6,testo:'I servi si sono messi in mezzo: Vhaalor è già ferito.'},vai:'c22_sera'}}]},
 {id:'c23_cerchi',img:'sfondo_11',cap:'c23',titolo:'I cerchi',vis:'lanterna',
  testo:'«Camminate, allora», dice il dio-rospo. «Con riguardo.» I mille nomi stanno in cerchi, uno per ogni volta che il mondo è quasi finito. Al centro c\'è un posto vuoto, pulito, spazzato da poco. «Io li tengo perché nessun altro lo fa», dice. «Voi li bruciate per scaldarvi le mani. Ditemi voi chi custodisce, e chi mangia.» Ysmera non risponde. Aspetta di sentire cosa rispondete voi.',
  scelte:[
   {t:'Posate nel cerchio la lumite che portate',prova:null,
    ok:{testo:'Una scheggia alla volta, ognuna al suo posto. Il dio-rospo respira più piano. «Adesso», dice quasi con rammarico, «mi tocca lo stesso.» Si alza. È più leggero di prima, e lo sa.',lumite:-80,eco:-1,segno:'c23_tsathoggua_chiuso',scontro:['tsathoggua'],variante:{vita:.75,testo:'Gli avete reso dei nomi: ha meno da difendere, e meno forza.'},vai:'c23_dopo'}},
   {t:'Ripetete il giuramento di Dolmor',req:{segno:'c08_bruciare_mai',nonSegno:'c08_giuramento_rotto'},prova:null,
    ok:{testo:'Non bruciarne più. Lo avete detto in un archivio, quando non vi costava ancora niente, e lo ripetete qui. Il dio-rospo ci pensa per un tempo molto lungo. Poi chiude un occhio, e l\'altro. «Allora sono stanco», dice. Quando la lanterna torna ferma, il trono è vuoto.',xp:3000,eco:-2,segni:['c23_tsathoggua_chiuso','c23_custode_congedato'],vai:'c23_dopo'}},
   {t:'Chiedetegli di chi è il posto vuoto',prova:{stat:'MEN',cd:15},
    ok:{testo:'«Di chi verrà a scriverlo», dice. «Uno solo non basta mai. Tutti insieme non ci ha provato nessuno.» Vi guarda contarvi. Poi si alza, perché è il suo mestiere.',xp:120,segno:'c22_servi_capiti',vai:'c23_fase_nomi'},
    ko:{testo:'«Di chi fa troppe domande.» La zampa si alza prima della risata.',eco:2,vai:'c23_fase_armi'}},
   {t:'Colpitelo mentre parla',prova:null,
    ok:{testo:'La lama entra fino all\'elsa, e la ferita la restituisce. «Ecco», dice lui. «Chi mangia.»',eco:1,vai:'c23_fase_armi'}}]}
];
/* scelta = posizione nella scena del vault; esiti = quali uscite cambiano; piu = frase aggiunta all'esito */
const MODIFICHE=[
 {scena:'c01_lampade',scelta:1,esiti:['ok'],vai:'c01_scolo',piu:'Con un dito vi indica una grata, accanto alla porta.'},
 {scena:'c01_cassa',scelta:1,esiti:['ok'],vai:'c01_travi',senzaScontro:true},
 {scena:'c02_diario',scelta:1,esiti:['ok'],vai:'c02_tenda',senzaScontro:true,senzaSegno:true,piu:'Poi si volta verso le scale. «Nascondetevi.»'},
 {scena:'c02_uscita',scelta:2,esiti:['ok'],vai:'c02_molo'},
 {scena:'c03_porto',scelta:0,esiti:['ok'],segno:'c03_aldric_mano',piu:'Fa un cenno, e uno dei suoi falenidi si stacca dal muro e vi segue.'},
 {scena:'c03_porto',scelta:2,esiti:['ok'],vai:'c03_reti'},
 {scena:'c03_aldous',scelta:1,esiti:['ok'],piu:'Slega un\'ascia corta dalla cintura. Combatterà con voi.'},
 {scena:'c04_piazza',scelta:0,esiti:['ok'],vai:'c04_palo',testo:'Un Cenere vi guarda con calma. «Sì. Se volete prendere il suo posto.» Poi si fa da parte, e vi porge il coltello dal manico.'},
 {scena:'c05_prigione',scelta:0,esiti:['ok'],lumite:60,piu:'Maelis vi fa scivolare una borsa nel palmo, come una mancia.'},
 {scena:'c05_prigione',scelta:2,esiti:['ok'],piu:'Prima dell\'alba qualcuno ha già aperto la gabbia. Il cantiniere vi aspetta sotto gli alberi, con una sbarra di ferro in mano.'},
 {scena:'c06_tela',scelta:1,esiti:['ok'],vai:'c06_filo',senzaScontro:true},
 {scena:'c12_scelta',scelta:1,esiti:['ok'],vai:'c12_crollo',testo:'Si spezza con un rumore di vetro. La quiete smette di colpo, e il silenzio che segue dura poco.'},
 {scena:'c18_decisione',scelta:0,esiti:['ok'],vai:'c18_vene'},
 {scena:'c22_archivio',scelta:1,esiti:['ok'],vai:'c22_coppa',senzaScontro:true},
 {scena:'c08_decisione',scelta:0,esiti:['ok'],vai:'c08_lampade'},
 ...[0,1,2].map(scelta=>({scena:'c09_offerta',scelta,esiti:scelta?['ok','ko']:['ok'],variante:OFFERTA})),
 {scena:'c10_scelta',scelta:0,esiti:['ok','ko'],vai:'c10_gola'},
 {scena:'c10_scelta',scelta:2,esiti:['ok'],vai:'c10_gola',piu:'Su un\'altra torre, però, qualcuno ha già ripreso il canto.'},
 {scena:'c14_ceneri',scelta:0,esiti:['ok'],vai:'c14_nicchie',senzaScontro:true},
 {scena:'c14_ceneri',scelta:2,esiti:['ok'],vai:'c14_numero',senzaScontro:true},
 {scena:'c16_mezzanotte',scelta:2,esiti:['ok'],vai:'c16_chiusa',piu:'Scendete prima che Maelis finisca di aprire la borsa.'},
 {scena:'c19_dopo',scelta:0,esiti:['ok'],vai:'c19_nomi'},
 {scena:'c21_cancello',scelta:0,esiti:['ok'],vai:'c21_ossa',senzaScontro:true,senzaSegno:true,testo:'Le ossa si spostano per farvi posto. Ilwen non vi ringrazia: vi dà un capo della corda, e ricomincia da uno.'},
 {scena:'c23_trono',scelta:1,esiti:['ok'],vai:'c23_cerchi',piu:'Qualcosa, tra i cerchi, non ha avuto la stessa pazienza.'},
 /* scelte che prima cambiavano solo i numeri: adesso lasciano un segno che torna in PESI o nei TESTI di conseguenze_v2.js */
 {scena:'c06_giorno',scelta:1,esiti:['ok'],segno:'c06_subito'},
 {scena:'c06_giorno',scelta:2,esiti:['ok'],segno:'c06_riposo'},
 {scena:'c07_vigilia',scelta:0,esiti:['ok'],segno:'c07_guardia'},
 {scena:'c08_fine_atto',scelta:1,esiti:['ok'],segno:'c08_avviso'},
 {scena:'c08_fine_atto',scelta:2,esiti:['ok'],segno:'c08_nome_inciso'},
 {scena:'c09_sera',scelta:0,esiti:['ok'],segno:'c09_fuoco_visto',piu:'Contate le uscite, senza dirvelo.'},
 {scena:'c10_piazza',scelta:1,esiti:['ok'],segno:'c10_fedeli_contati'},
 {scena:'c12_riva',scelta:1,esiti:['ok'],segno:'c12_avviso'},
 {scena:'c13_testimone',scelta:0,esiti:['ok'],segno:'c13_mano_sinistra'},
 {scena:'c13_uscita',scelta:0,esiti:['ok'],segno:'c13_panno'},
 {scena:'c14_uscita',scelta:0,esiti:['ok'],segno:'c14_giurato'},
 {scena:'c14_uscita',scelta:1,esiti:['ok'],segno:'c14_prima_scendere'},
 {scena:'c17_accampamento',scelta:2,esiti:['ok'],segno:'c17_turni'},
 {scena:'c21_soglia',scelta:1,esiti:['ok'],segno:'c21_via_fuga'},
 {scena:'c23_discesa',scelta:1,esiti:['ok'],lumite:-8,piu:'Quello che resta acceso, però, basta a contare i passi.'},
 {scena:'c23_discesa',scelta:2,esiti:['ok'],segno:'c23_vista'},
 /* le scene piatte: ogni scelta dà qualcosa di diverso, subito o più avanti */
 {scena:'c02_cella',scelta:1,esiti:['ok'],segno:'c02_penna',piu:'La penna finisce in tasca a uno di voi.'},
 {scena:'c02_cella',scelta:2,esiti:['ok'],segno:'c02_slegata',piu:'Appena una mano è libera, vi indica la scala: di là.'},
 {scena:'c02_ultime',scelta:0,esiti:['ok'],eco:-2},
 {scena:'c02_ultime',scelta:1,esiti:['ok'],segno:'c02_nome_detto'},
 {scena:'c02_ultime',scelta:2,esiti:['ok'],lumite:20,piu:'Sul primo gradino qualcuno ha lasciato cadere una borsa. Era la sua paga.'},
 {scena:'c03_notte',scelta:1,esiti:['ok'],hp:5,piu:'Dormite senza dovere niente a nessuno. Si dorme meglio.'},
 {scena:'c03_notte',scelta:2,esiti:['ok'],segno:'c03_ilwen_sveglia'},
 {scena:'c04_portico',scelta:0,esiti:['ok'],segno:'c04_prezzo_saputo'},
 {scena:'c04_portico',scelta:1,esiti:['ok'],segno:'c04_strada_saputa'},
 {scena:'c04_portico',scelta:2,esiti:['ok'],segno:'c04_ysmera_ignorata'},
 {scena:'c04_partenza',scelta:0,esiti:['ok'],segno:'c04_porta_bassa'},
 {scena:'c04_partenza',scelta:2,esiti:['ok'],segno:'c04_tre_nomi',xp:40},
 {scena:'c05_biblioteca',scelta:0,esiti:['ok'],segno:'c05_te_bevuto',hp:6},
 {scena:'c05_biblioteca',scelta:2,esiti:['ok'],segno:'c05_porta_aperta'},
 {scena:'c05_tazza',scelta:0,esiti:['ok'],segno:'c05_cantiniere_saputo'},
 {scena:'c05_tazza',scelta:1,esiti:['ok'],segno:'c05_conto_letto'},
 {scena:'c05_alba',scelta:0,esiti:['ok'],segno:'c05_candele'},
 {scena:'c05_alba',scelta:1,esiti:['ok'],segno:'c05_maelis_confida'},
 {scena:'c05_dopo',scelta:0,esiti:['ok'],eco:-3},
 {scena:'c05_dopo',scelta:1,esiti:['ok'],hp:6},
 {scena:'c05_dopo',scelta:2,esiti:['ok'],xp:50,segno:'c05_due_croci'},
 {scena:'c07_sanita',scelta:1,esiti:['ok'],hp:8},
 {scena:'c07_sanita',scelta:2,esiti:['ok'],segno:'c07_compagno_solo'},
 {scena:'c09_cappella',scelta:0,esiti:['ok'],segno:'c09_nomi_spiegati'},
 {scena:'c09_cappella',scelta:1,esiti:['ok'],segno:'c09_santi_veri'},
 {scena:'c09_guarigione',scelta:0,esiti:['ok'],segno:'c09_volto_tenuto'},
 {scena:'c09_guarigione',scelta:2,esiti:['ok'],eco:-3,segno:'c09_volto_perso'},
 {scena:'c10_sera',scelta:0,esiti:['ok'],segno:'c10_sacerdote_offeso'},
 {scena:'c10_sera',scelta:1,esiti:['ok'],xp:60},
 {scena:'c10_sera',scelta:2,esiti:['ok'],eco:-2,segno:'c10_silenzio_diviso'},
 {scena:'c11_palafitte',scelta:0,esiti:['ok'],hp:10,piu:'In mensa vi danno zuppa calda, e nessuno vi chiede chi siete.'},
 {scena:'c11_palafitte',scelta:1,esiti:['ok'],segno:'c11_selvani_ascoltati'},
 {scena:'c11_palafitte',scelta:2,esiti:['ok'],segno:'c11_acqua_evitata'},
 {scena:'c11_notte',scelta:0,esiti:['ok'],segno:'c11_turni'},
 {scena:'c11_notte',scelta:1,esiti:['ok'],segno:'c11_aldous_confida'},
 {scena:'c11_notte',scelta:2,esiti:['ok'],hp:10},
 {scena:'c12_tempio',scelta:1,esiti:['ok'],segno:'c12_cautela'},
 {scena:'c12_tempio',scelta:2,esiti:['ok'],hp:8,piu:'Vi riposate sulla riva. Alla fine scendete lo stesso: di altre strade, da qui, non ne partono.'},
 {scena:'c13_cella',scelta:0,esiti:['ok'],segno:'c13_ago_visto'},
 {scena:'c13_cella',scelta:1,esiti:['ok'],segno:'c13_nome_taciuto'},
 {scena:'c15_uscita',scelta:0,esiti:['ok'],segno:'c15_risposta'},
 {scena:'c15_uscita',scelta:1,esiti:['ok'],hp:12,piu:'Fino a mezzanotte dormite.'},
 {scena:'c15_uscita',scelta:2,esiti:['ok'],segno:'c15_silenzio'},
 {scena:'c16_scena',scelta:0,esiti:['ok'],segno:'c16_gridato'},
 {scena:'c16_scena',scelta:1,esiti:['ok'],eco:-1},
 {scena:'c16_scena',scelta:2,esiti:['ok'],xp:120,segno:'c16_scala_finita'},
 {scena:'c16_fine_atto',scelta:0,esiti:['ok'],segno:'c16_subito_giu',vai:'c16_foglio'},
 {scena:'c16_fine_atto',scelta:1,esiti:['ok'],hp:12,vai:'c16_foglio',piu:'Prima di lasciarvi andare vi riempie le borracce e vi lava le ferite. Non gliel\'avevate chiesto.'},
 {scena:'c16_fine_atto',scelta:2,esiti:['ok'],segno:'c16_conto_tenuto',vai:'c16_foglio'},
 {scena:'c18_arco',scelta:0,esiti:['ok'],segno:'c18_ossa_toccate'},
 {scena:'c18_arco',scelta:1,esiti:['ok'],segno:'c18_ossa_lette'},
 {scena:'c18_arco',scelta:2,esiti:['ok'],eco:-1,segno:'c18_ysmera_legge'},
 {scena:'c20_scelta',scelta:0,esiti:['ok'],segno:'c20_partiti_subito'},
 {scena:'c20_scelta',scelta:1,esiti:['ok'],lumite:60,piu:'Ai piedi del muro, però, c\'è il piattino delle mance.'},
 {scena:'c20_scelta',scelta:2,esiti:['ok'],segno:'c20_annotato'},
 {scena:'c21_dopo',scelta:2,esiti:['ok'],segno2:'c21_aldous_portato'},
 {scena:'c21_dopo',scelta:3,esiti:['ok'],segno2:'c21_corda_divisa'},
 {scena:'c23_dopo',scelta:0,esiti:['ok'],xp:150},
 {scena:'c23_dopo',scelta:1,esiti:['ok'],segno:'c23_da_rispondere'},
 {scena:'c23_dopo',scelta:2,esiti:['ok'],segno:'c23_armi_in_mano'}
];
/* Chi combatte con voi, e quando: la prima regola vera vince. «se» è una condizione sui segni, come nelle scene. */
const CHI={
 falenide:{nome:'Falenide di Aldric',ca:12,vita:.8,vel:7,attacco:'Lama corta',dado:6,tipo:'tagliente',img:'pg_falenidi',entra:'Un falenide di Aldric apre le ali e si mette davanti a voi.'},
 portuale:{nome:'Portuale',ca:11,vita:.8,vel:6,attacco:'Uncino da carico',dado:6,tipo:'perforante',img:'pg_camalli',entra:'Il portuale pianta i piedi accanto a voi.'},
 aldous:{nome:'Aldous Marr',ca:14,vita:1,vel:5,attacco:'Ascia da cordaio',dado:8,tipo:'tagliente',img:'pg_umano_cacciatore',entra:'Aldous Marr scende con voi, l\'ascia nella mano di cristallo.'},
 cantiniere:{nome:'Il cantiniere',ca:12,vita:.9,vel:6,attacco:'Sbarra di ferro',dado:8,tipo:'contundente',img:'pg_umano_sangue',entra:'Il cantiniere di Haldrim alza la sbarra. «Uno ve lo devo.»'},
 condannato:{nome:'L\'uomo del rogo',ca:11,vita:.7,vel:6,attacco:'Palo annerito',dado:8,tipo:'contundente',img:'pg_gettati',entra:'L\'uomo del rogo stringe il suo palo e si mette accanto a voi.'},
 cenere:{nome:'Il Cenere senza numero',ca:14,vita:.9,vel:6,attacco:'Mazza da Cenere',dado:8,tipo:'contundente',img:'pg_matricolati',entra:'Un Cenere senza maschera esce dalla fila e si volta contro la fila.'},
 adepto:{nome:'Adepto thessalo',ca:11,vita:.7,vel:6,attacco:'Corda bagnata',dado:6,tipo:'contundente',img:'pg_pantanari',entra:'Un adepto con i polsi segnati si arrotola la corda sul pugno.'},
 selvana:{nome:'La donna Selvana',ca:13,vita:.8,vel:7,attacco:'Arpione corto',dado:8,tipo:'perforante',img:'pg_pantanari_f',entra:'La donna Selvana impugna un arpione. «Ho fame anch\'io», dice.'},
 servo:{nome:'Il servo dai mille occhi',ca:13,vita:1.1,vel:5,attacco:'Coppa d\'argento',dado:10,tipo:'contundente',img:'pg_tacenti',entra:'Un servo delle vasche tiene tutti gli occhi aperti, e si mette davanti a voi.'},
 vael:{nome:'Aldric Vael',ca:15,vita:1.1,vel:7,attacco:'Sciabola del capitano',dado:10,tipo:'tagliente',img:'pg_falenidi',entra:'Aldric Vael apre le ali pallide. Muove le labbra: ripete un nome.'}
};
const REGOLE=[
 // Nella versione a stanze la taverna è calma. Il favore si riscuote al buio.
 {scene:['c03_notte'],se:{segno:'c03_portuali'},chi:'portuale'},
 {scene:['c03_taverna','c03_notte'],se:{segno:'c03_aldric_mano'},chi:'falenide'},
 {scene:['c05_alba','c06_tela'],se:{segno:'c05_prigioniero_salvato'},chi:'cantiniere'},
 {scene:['c03_lumite','c04_nome','c04_mappa','c07_arco','c07_archivio','c08_corpo','c12_','c15_'],se:{segno:'c03_aldous_con_voi'},chi:'aldous'},
 {scene:['c11_stigma','c11_cura'],se:{segno:'c10_uomo_armato'},chi:'condannato'},
 {scene:['c15_','c17_accampamento'],se:{segno:'c12_selvana_con_voi'},chi:'selvana'},
 {scene:['c23_fase_nomi','c23_cerchi','c24_scontro_mente'],se:{segno:'c22_servo_con_voi'},chi:'servo'},
 {scene:['c16_rivelazione','c23_trono'],se:{segno:'c14_cenere_con_voi'},chi:'cenere'},
 {scene:['c21_cancello','c21_ossa','c24_scontro_mente'],se:{segno:'c19_vael_con_voi'},chi:'vael'},
 {scene:['c24_scontro_mente'],se:{segno:'c14_cenere_con_voi'},chi:'cenere'}
];
/* Una scelta passata che cambia uno scontro: quanta vita resta ai nemici, e perché. Se ne valgono più d'una, si sommano.
   Il testo si legge all'inizio dello scontro: chi gioca deve capire che è merito (o colpa) sua. */
const PESI=[
 /* conti chiusi con il proprio passato (js/content/personali_v2.js) e nome detto invece che tenuto (reperti_v2.js) */
 {scene:['c24_scontro_mente'],se:{segno:'pers_arch_saldo'},vita:.94,testo:'I cancellati di Velmar hanno di nuovo un nome, e lui ha perso il conto.'},
 {scene:['c24_scontro_mente'],se:{segno:'pers_cacc_saldo'},vita:.94,testo:'Nessun cacciatore lavora più per lui.'},
 {scene:['c24_scontro_mente'],se:{segno:'pers_chir_saldo'},vita:.94,testo:'Il conto dei Sethis è chiuso: non sa più che cosa offrirvi.'},
 {scene:['c24_scontro_mente'],se:{segno:'pers_esul_saldo'},vita:.94,testo:'Nessuno gli fa più rapporto, di notte.'},
 {scene:['c24_scontro_mente'],se:{segno:'pers_sang_saldo'},vita:.94,testo:'I Morrel si sono ripresi quello che gli avevano venduto.'},
 {scene:['c24_scontro_mente'],se:{segno:'pers_pred_saldo'},vita:.94,testo:'La sua collezione non ha più cartellini.'},
 {scene:['c24_scontro_mente'],se:{segno:'dono_nome_detto'},vita:.92,testo:'Ha già sentito quel nome una volta, attraverso la porta. Vi aspettava, e non vi voleva.'},
 /* scelte di tutta la campagna che prima cambiavano solo i numeri */
 {scene:['c02_ferri'],se:{segno:'c02_slegata'},vita:.85,testo:'La Maestra, con la mano libera, vi ha indicato da che parte tornano.'},
 {scene:['c04_portico'],se:{segno:'c03_aldric_debito'},vita:.85,testo:'Aldric ha già mandato avanti qualcuno: il debito serve anche a questo.'},
 {scene:['c04_nome'],se:{segno:'c04_strada_saputa'},vita:.85,testo:'Ysmera vi ha descritto la strada passo per passo. Sapete dove aspettarli.'},
 {scene:['c05_tazza'],se:{segno:'c03_aldric_debito'},vita:.9,testo:'La scorta di Aldric è rimasta sotto gli alberi. Ne hanno già mandati via due.'},
 {scene:['c06_tela'],se:{segno:'c05_te_bevuto'},vita:1.1,testo:'Il tè di Maelis era dolce. Vi tiene ancora le palpebre.'},
 {scene:['c10_scelta'],se:{segno:'c09_santi_veri'},vita:.9,testo:'Li avete chiamati per nome, i santi. Qualche fedele abbassa le mani.'},
 {scene:['c11_stigma'],se:{segno:'c10_silenzio_diviso'},vita:.88,testo:'Il sacerdote di cenere non ha detto a nessuno da che parte andavate.'},
 {scene:['c11_stigma'],se:{segno:'c10_sacerdote_offeso'},vita:1.1,testo:'Il sacerdote di cenere ha detto a qualcuno da che parte andavate.'},
 {scene:['c11_stigma'],se:{segno:'c11_acqua_evitata'},vita:.9,testo:'Non avete toccato l\'acqua: quello che ci vive vi sente tardi.'},
 {scene:['c11_cura'],se:{segno:'c11_selvani_ascoltati'},vita:.85,testo:'Avete chiesto chi sono prima di chiedere altro. Un Selvano ha chiuso il cancello alle loro spalle.'},
 {scene:['c12_conchiglia'],se:{segno:'c11_turni'},vita:.88,testo:'Di turno in turno avete visto che cosa girava in tondo nell\'acqua.'},
 {scene:['c13_testimone'],se:{segno:'c13_ago_visto'},vita:.88,testo:'Li avete guardati lavorare: sapete quale mano usano.'},
 {scene:['c16_tavolo'],se:{segno:'c15_risposta'},vita:.88,testo:'I Thessali vi hanno preso in parola: due adepti hanno già aperto la strada.'},
 {scene:['c17_accampamento'],se:{segno:'c16_subito_giu'},vita:.88,testo:'Siete scesi senza fermarvi. Non erano ancora tutti al loro posto.'},
 {scene:['c18_iscrizione'],se:{segno:'c18_ossa_lette'},vita:.85,testo:'Ossa umane e ossa più grandi: sapete quali reggono l\'arco, e dove ripararvi.'},
 {scene:['c21_ritmo'],se:{segno:'c20_partiti_subito'},vita:.88,testo:'Siete partiti subito, e siete arrivati prima della voce.'},
 {scene:['c24_scontro_mente'],se:{segno:'c09_volto_tenuto'},vita:.95,testo:'Un profilo, un taglio di capelli. Quel volto non glielo avete lasciato.'},
 {scene:['c24_scontro_mente'],se:{segno:'c16_conto_tenuto'},vita:.95,testo:'Avete tenuto il conto di quello che avete perso. Il suo non torna con il vostro.'},
 {scene:['c24_scontro_mente'],se:{segno:'c23_armi_in_mano'},vita:.95,testo:'Avevate le armi in mano da prima che smettesse di applaudire.'},
 {scene:['c06_tela'],se:{segno:'c06_sogno_breve'},vita:.8,testo:'Vi eravate già svegliati una volta: sapete di sognare, e chi vi viene incontro lo sente.'},
 {scene:['c07_archivio'],se:{segno:'c06_subito'},vita:.8,testo:'Siete scesi prima che vi aspettassero.'},
 {scene:['c07_archivio'],se:{segno:'c06_riposo'},vita:1.15,testo:'Un giorno in più a Corvenne: vi hanno sentiti arrivare.'},
 {scene:['c07_arco'],se:{segno:'c07_arco_inciso'},vita:.8,testo:'Avete finito la scritta. Ciò che serve il sonno si muove più piano.'},
 {scene:['c08_corpo'],se:{segno:'c07_guardia'},vita:.85,testo:'Una notte di guardia vi ha insegnato il ritmo della nebbia: la vedete muoversi prima.'},
 {scene:['c09_cappella'],se:{segno:'c09_santi_ascoltati'},vita:.8,testo:'Conoscete il canto: sapete a quale strofa prendono fiato.'},
 {scene:['c10_scelta','c10_gola'],se:{segno:'c09_fuoco_visto'},vita:.85,testo:'Siete stati qui stanotte: conoscete il terreno al buio.'},
 {scene:['c10_scelta'],se:{segno:'c10_fedeli_contati'},vita:.9,testo:'Li avevate contati: sapete chi è armato.'},
 {scene:['c13_cella'],se:{segno:'c12_avviso'},vita:.8,testo:'«Qualcuno scende dietro di voi.» Lo stavate aspettando.'},
 {scene:['c13_cella'],se:{segno:'c13_silenzio_rotto'},vita:1.1,testo:'Avete parlato ad alta voce, e tutta la galleria sapeva dove trovarvi.'},
 {scene:['c16_rivelazione'],se:{segno:'c14_nome_cenere'},vita:.9,testo:'La maschera con il bordo spezzato è lì in mezzo. Sapete chi cercare.'},
 {scene:['c16_rivelazione'],se:{segno:'c15_adepto_vero'},vita:.85,testo:'I Thessali tengono ferma l\'acqua per voi: siete dei loro.'},
 {scene:['c16_rivelazione'],se:{segno:'c16_maelis_tradita'},vita:1.1,testo:'Maelis chiude il libro. Il patto lo salda così, e paga in anticipo.'},
 {scene:['c17_notte'],se:{segno:'c17_turni'},vita:.85,testo:'Chi era di guardia ha dato l\'allarme in tempo.'},
 {scene:['c17_notte'],se:{segno:'c13_panno'},vita:.9,testo:'La cera di Noruun, nelle orecchie, tiene fuori il ritmo.'},
 {scene:['c17_notte'],se:{segno:'c11_sangue_preso'},vita:1.1,testo:'Chi vi ha dato il sangue vi ha trovati in sogno, e non è venuto solo.'},
 {scene:['c18_discesa'],se:{segno:'c15_rito_subito'},vita:.85,testo:'Duecento nomi, uno per respiro: li sapete ancora, e chi sta di guardia li deve ascoltare.'},
 {scene:['c17_accampamento'],se:{segno:'c16_ysmera_tenuta'},vita:.88,testo:'Ysmera vi ha fatti passare da dove nessuno vi aspettava.'},
 {scene:['c17_accampamento'],se:{segno:'c16_ysmera_davanti'},vita:1.08,testo:'Vi aspettavano. Ysmera aveva taciuto un punto, e voi non gliel\'avevate chiesto.'},
 {scene:['c21_cancello'],se:{segno:'c21_via_fuga'},vita:.85,testo:'Avevate controllato la galleria di sinistra: li portate dove volete voi.'},
 {scene:['c21_ritmo'],se:{segno:'c17_ritmo_sentito'},vita:.85,testo:'Questo ritmo lo avete già guardato in faccia, a Xhorneth.'},
 {scene:['c23_trono'],se:{segno:'c23_vista'},vita:.8,testo:'I vostri occhi si sono abituati: vedete chi c\'è, oltre al dio.'},
 {scene:['c24_scontro_mente'],se:{segno:'c18_vene_chiuse'},vita:.85,testo:'Il corpo sotto il Cancello dorme ancora: avete chiuso le sue vene, e Nyarlathotep ha meno da cui attingere.'},
 {scene:['c24_scontro_mente'],se:{segno:'c18_vene_aperte'},vita:1.1,testo:'Le vene che avete lasciato aperte battono sotto il pavimento. Lui respira a tempo.'},
 {scene:['c24_scontro_mente'],se:{segno:'c23_nomi_detti'},vita:.95,testo:'Un nome detto davanti al dio-rospo è un nome che lui non può più usare.'},
 {scene:['c24_scontro_mente'],se:{segno:'c18_nome_pronunciato'},vita:.95,testo:'Il nome che avete detto sul pavimento d\'ossa tiene ancora.'},
 {scene:['c24_scontro_mente'],se:{segno:'c07_nomi_letti'},vita:.95,testo:'I nomi letti a Dolmor vi tornano in bocca da soli.'},
 {scene:['c24_scontro_mente'],se:{segno:'c20_offerta_accettata'},vita:1.1,testo:'Avete preso la sua penna, una volta. Lui ha ancora la firma.'}
];
/* il peso di uno scontro: tutte le righe vere insieme, entro limiti che non lo rendano né nullo né un muro; al massimo due frasi */
function pesoPer(scena,ok){
 const LUO=typeof module!=='undefined'?require('./luoghi_v2.js'):globalThis.SQ_LUOGHI_V2,l=PESI.concat(LUO?LUO.poi('pesi'):[]).filter(x=>x.scene.includes(scena)&&ok(x.se));if(!l.length)return null;
 const vita=Math.max(.7,Math.min(1.2,l.reduce((t,x)=>t*x.vita,1)));
 return{vita:Math.round(vita*1000)/1000,testo:l.slice(0,2).map(x=>x.testo).join(' ')};
}
/* L'alleato di questo scontro, o null. ok(req) dice se la condizione è vera; livello = media del gruppo. */
function alleatoPer(scena,ok,livello,diretto){
 const r=diretto?{chi:diretto}:REGOLE.find(x=>x.scene.some(s=>s.endsWith('_')?String(scena).startsWith(s):s===scena)&&ok(x.se));
 const a=r&&CHI[r.chi];if(!a)return null;
 const l=Math.max(1,Math.round(livello||1));
 return{id:'alleato_'+r.chi,nome:a.nome,img:a.img||null,entra:a.entra,ca:a.ca+Math.floor(l/4),hp:Math.round((8+6*l)*a.vita),vel:a.vel,multiattacco:l>=5?2:1,
  stats:{FOR:14,DES:12,COS:14,INT:10,SAG:12,CAR:10},cr:Math.max(.25,l/3),
  attacchi:[{id:'att_0',nome:a.attacco,bonus:4+Math.floor(l/3),danno:[1,a.dado,2+Math.floor(l/4)],tipo:a.tipo}]};
}
/* Aggiunge i bivi alle scene già pronte (dopo ritmo e conseguenze). strati = {c01:0,...} */
function conBivi(scene,strati){
 const mod={};MODIFICHE.forEach(m=>(mod[m.scena]=mod[m.scena]||[]).push(m));
 const cambia=(e,m)=>{const o={...e};
  if(m.vai)o.vai=m.vai;if(m.senzaScontro){delete o.scontro;delete o.variante}if(m.senzaSegno)delete o.segno;
  if(m.segno)o.segno=m.segno;if(m.variante)o.variante=m.variante;if(m.lumite)o.lumite=m.lumite;
  for(const k of['hp','eco','xp'])if(m[k])o[k]=m[k];if(m.segno2)o.segni=[...(o.segni||[]),m.segno2];
  if(m.testo)o.testo=m.testo;if(m.piu)o.testo=[o.testo,m.piu].filter(Boolean).join(' ');return o};
 const out=scene.map(sc=>{const l=mod[sc.id];if(!l)return sc;
  return{...sc,scelte:sc.scelte.map((o,i)=>{const m=l.find(x=>x.scelta===i);if(!m)return o;
   const n={...o};m.esiti.forEach(k=>{if(o[k])n[k]=cambia(o[k],m)});return n})}});
 for(const s of SCENE)out.push({tipo:'capitolo',req:null,varianti:[],dialogo:[],ambiente:[],regia:[],strato:(strati||{})[s.cap]||0,bivio:true,...s,
  scelte:s.scelte.map(o=>({...o,vai:o.ok.vai,ok:{...o.ok},...(o.ko?{ko:{...o.ko}}:{})}))});
 return out;
}
const SQ_BIVI_V2={SCENE,MODIFICHE,CHI,REGOLE,PESI,pesoPer,alleatoPer,conBivi};
if(node)module.exports=SQ_BIVI_V2;else root.SQ_BIVI_V2=SQ_BIVI_V2;
})(typeof globalThis!=='undefined'?globalThis:this);
