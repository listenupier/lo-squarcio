/* Il Baratro v2 — conseguenze: ciò che il tavolo ha scelto torna più avanti.
   Il vault v2 è generato (scripts/vault-import.js) e non si tocca a mano: qui stanno le aggiunte.
   - TESTI: a una scena si aggiunge (o si sostituisce, con «intero») un testo se la condizione è vera;
   - SCELTE: scelte in più, o condizioni su quelle esistenti;
   - CITTA: scene ambientate ad Aldrenn, da mostrare con la sua immagine e non con quella dello strato. */
(function(root){
const node=typeof module!=='undefined';
const VIVA={segno:'c21_ilwen_salvata',nonSegno:'c21_nome_bruciato'};
const TESTI=[
 {scena:'c01_scale',req:{segno:'c01_nome_moneta'},testo:'Al nono gradino, tra un numero e l\'altro, l\'uomo mormora «Ysolde». È il nome che avete letto sulla moneta.'},
 {scena:'c01_scale',req:{segno:'c01_domanda_fatta'},testo:'«Voi siete quelli che fanno domande», aggiunge. Vi avevano sentito soltanto in due, lassù.'},
 {scena:'c01_risalita',req:{segno:'c01_cassa_aperta'},testo:'Il suo pollice trova la cera spezzata e ci passa sopra due volte. «Avete guardato», dice. Non è una domanda, e non sembra un rimprovero.'},
 {scena:'c01_risalita',req:{segno:'c01_cassa_sigillata'},testo:'Accarezza il coperchio chiuso. «Non avete voluto sapere. È raro. È anche comodo, per me.»'},
 {scena:'c01_scale',req:{segno:'c01_anticipo_preso'},testo:'«Vi hanno già pagati», dice, e indica la tasca giusta. «Allora non mi serve contare voi.»'},
 {scena:'c01_risalita',req:{segno:'c01_svegliato'},testo:'«Vi siete fatti sentire», dice. «Per qualche giorno, là sotto, nessuno potrà lavorare.»'},
 {scena:'c01_risalita',req:{segno:'c01_travi_viste'},testo:'«E vi siete fermati a guardarlo, sulle travi. Di solito non ne lascia il tempo.»'},
 {scena:'c19_vael',req:{segno:'c03_conto_pari'},testo:'«Per la nave eravamo pari», dice. «Ho bruciato il foglio davanti a voi. Questo è un conto nuovo.»'},
 {scena:'c18_decisione',req:{segno:'c03_lumite_intatta'},testo:'A Vessarak ne avevate rifiutata una, piccola come una prugna. Aveva fatto freddo tutta la notte, e nessuno si era lamentato.'},
 {scena:'c02_diario',req:{segno:'c01_sigilli'},testo:'I segni agli angoli della pagina li avete già toccati: erano nella cera nera di Haldrim.'},
 {scena:'c02_cella',req:{segno:'c01_nome_moneta'},testo:'Sul bracciolo qualcuno ha inciso il suo nome: Ysolde. Lo stesso che avevate in tasca, su una moneta.'},
 {scena:'c02_cella',req:{segno:'c01_cassa_aperta'},testo:'«Avete aperto la cassa», dice. «Allora il mio nome lo avete già sentito cantare.»'},
 {scena:'c02_uscita',req:{segno:'c02_in_silenzio'},testo:'Accanto ai vostri nomi c\'è uno spazio bianco. «L\'ora», spiega quello con il registro. «Là sotto non vi ha sentito nessuno.»'},
 {scena:'c02_uscita',req:{segno:'c02_tutti_svegli'},testo:'Accanto ai vostri nomi l\'ora è già scritta, al minuto. «Vi hanno sentiti fino al porto», dice quello con il registro.'},
 {scena:'c03_porto',req:{segno:'c02_sacco_aperto'},testo:'Vicino alle funi c\'è l\'uomo che avete tirato fuori dal sacco. Ha ancora i fili della cucitura attorno al collo. Vi vede, conta fino a uno con il dito, e torna al lavoro.'},
 {scena:'c03_porto',req:{segno:'c02_sacco_chiuso'},testo:'Sul molo pesano i sacchi prima di affondarli. Uno respira. L\'addetto segna il peso, e poi vi guarda come si guarda chi sa già.'},
 {scena:'c03_porto',req:{segno:'c02_diario_preso'},testo:'I suoi occhi vanno alla borsa in cui tenete il diario, e tornano su troppo in fretta.'},
 {scena:'c03_porto',req:{segno:'c02_diario_lasciato'},testo:'«Dicono che la Maestra avesse un diario», butta lì. «Dicono anche che qualcuno lo abbia lasciato dov\'era. E che stamattina non ci fosse più.»'},
 {scena:'c03_porto',req:{segno:'c02_ilwen_molo'},testo:'Dietro di lui, su una cassa, siede la donna del molo. Fa un nodo, vi vede, e lo scioglie.'},
 {scena:'c03_taverna',req:{segno:'c02_ilwen_molo'},testo:'È la donna del molo. «Nove», dice senza alzare gli occhi. «Adesso siete in orario.»'},
 {scena:'c03_taverna',req:{segno:'c03_portuali'},testo:'I portuali del magazzino hanno parlato: l\'oste vi serve per primi, e non vuole essere pagato.'},
 {scena:'c04_partenza',req:{segno:'c04_palo_libero'},testo:'Il palo è vuoto. In fondo alla scala l\'uomo che avete slegato vi aspetta appoggiato al muro. Non parla: vi stringe il polso, e sparisce tra la folla.'},
 {scena:'c04_piazza',req:{nonSegno:'c03_aldous_con_voi'},testo:'Aldous Marr è dieci passi dietro di voi. Nessuno gli ha chiesto di venire. Dice che scende per la figlia, e che la corda la porta lui.'},
 {scena:'c04_portico',req:{segno:'c02_maestra_pietosa'},testo:'«Vi hanno visto le mani», dice. «Quello che avete fatto alla Maestra lo chiamano omicidio. Io lo chiamo l\'unica cortesia che ha avuto.»'},
 {scena:'c05_biblioteca',req:{segno:'c04_piazza_parlato'},testo:'«Avete alzato la voce in piazza», dice, versando. «Il Concilio lo ha segnato. Io l\'ho sottolineato.»'},
 {scena:'c05_biblioteca',req:{segno:'c04_piazza_taciuta'},testo:'«In piazza avete taciuto», dice, versando. «È la prima cosa sensata che leggo di voi.»'},
 {scena:'c06_sonno',req:{segno:'c05_prigioniero_ceduto'},testo:'In tutti i sogni, in un angolo, c\'è una gabbia vuota che dondola.'},
 {scena:'c06_sonno',req:{segno:'c05_prigioniero_salvato'},testo:'In tutti i sogni, in un angolo, un uomo con la camicia strappata tiene aperta una porta per voi.'},
 {scena:'c07_sanita',req:{segno:'c06_nome_perso'},testo:'Il nome che avevate lasciato andare a Corvenne non era l\'ultimo. Era il primo.'},
 {scena:'c08_lettura',req:{segno:'c04_nome_negato'},testo:'Ysmera vi ha raggiunti da sola, tastando la roccia con la canna. «Non mi avete dato un nome», dice sedendosi. «Mi avete dato una ragione per seguirvi.»'},
 {scena:'c08_lettura',req:{segno:'c02_maestra_ascoltata'},testo:'«Qualcuno, una volta, mi ha chiesto che cosa volevo», dice la voce. «Gli ho dato questo.»'},
 {scena:'c08_lettura',req:{segno:'c02_diario_lasciato'},testo:'Il diario era già qui, nella nicchia, avvolto nella tela della Maestra. Nessuno di voi lo ha portato. Nessuno lo dice.'},
 {scena:'c09_valle',req:{segno:'c08_bruciare_mai'},testo:'Avete giurato di non bruciare più lumite. Qui ne versano la cenere in acqua, a ciotole, e il giuramento vi pesa in tasca.'},
 {scena:'c10_piazza',req:{segno:'c09_ferita_curata'},testo:'Tra i nomi cantati ce n\'è uno che vi fa voltare tutti insieme. Nessuno di voi sa più di chi fosse.'},
 {scena:'c11_palafitte',req:{segno:'c10_condannato_salvo',nonSegno:'c10_uomo_lasciato'},testo:'L\'uomo che avete tolto dal rogo vi ha preceduti: ha lasciato detto, a segni, che di voi ci si può fidare. A Selvane non basta, ma qualcuno scosta una tenda.'},
 {scena:'c11_palafitte',req:{segno:'c10_condannato_bruciato'},testo:'Avete ancora addosso il fumo di Ymrath. Lo sentono prima di vedervi, e le tende si chiudono una dopo l\'altra.'},
 {scena:'c13_ingresso',req:{segno:'c12_conchiglia_presa'},testo:'La conchiglia, nella borsa, si mette a respirare. I Noruuni si voltano tutti nello stesso istante, e poi fanno finta di niente.'},
 {scena:'c14_racconto',req:{segno:'c13_testimone_lasciato'},testo:'Tiene le mani nere in grembo, dove possiate vederle. Non vi accusa. Parla e basta, ed è peggio.'},
 {scena:'c15_sacerdoti',req:{segno:'c12_conchiglia_presa'},testo:'Vede la conchiglia e abbassa la voce. «Quella non dà pace. La toglie a qualcun altro e ve la presta.»'},
 {scena:'c16_tavolo',req:{segno:'c05_prigioniero_salvato'},testo:'Con l\'unghia cancella una parola e la riscrive. «No. Quell\'uomo me lo avete negato. Allora il segreto è un debito.»'},
 {scena:'c17_accampamento',req:{segno:'c08_bruciare_mai'},testo:'Avevate giurato di non bruciarne più. Nessuno lo ricorda ad Aldous. Nessuno si avvicina al fuoco.'},
 {scena:'c18_decisione',req:{segno:'c03_lumite_bruciata'},testo:'La prima l\'avete bruciata in una taverna di Vessarak, per scaldarvi una notte. Ricordate la prugna grigia, e quanto era tiepida.'},
 {scena:'c19_vael',req:{segno:'c03_aldric_rifiutato'},testo:'«Al porto avete rifiutato la mia mano», aggiunge. «Il conto l\'ho aperto lo stesso.»'},
 {scena:'c20_bottega',req:{segno:'c16_venn_affrontato'},testo:'Una delle tre tazze è già piena. «Per chi mi ha guardato in faccia», dice.'},
 /* 7: il vuoto pieno, solo per chi ha bruciato un nome a Vessarak (js/dnd5e/nomi5e.js toglie l'Eco) */
 ...['c03_lumite_bruciata','c04_nome_dato'].map(segno=>({scena:'c07_sanita',req:{segno},intero:true,testo:'Quando uscite dall\'arco, uno di voi si ferma. Non ha paura, non è ferito. Ha solo smesso di riconoscere una cosa che prima era ovvia: il suono del proprio nome pronunciato da altri. Ha un\'espressione serena e piena di un vuoto nuovo. A Vessarak un nome lo avete bruciato. Il fuoco, adesso, ha trovato il resto della strada, e qualcosa non tornerà come prima.'})),
 {scena:'c09_guarigione',req:{nonSegno:'c09_ferita_curata'},intero:true,testo:'Più tardi, mentre il gruppo si siede, vi contate i volti. Ci siete tutti, e ricordate tutti: lo verificate due volte. Sulla campana, sopra di voi, c\'è però un tratto di bronzo liscio che prima non c\'era. Qualcun altro, stasera, ha detto di sì al sacerdote. Un volto manca lo stesso. Solo che non è a voi.'},
 {scena:'c11_stigma',req:{bg:'sangue'},testo:'A chi porta il sangue dei Morrel il segno viene prima, e non fa male. {sangue} lo sapeva già. Lo sapevano anche i Selvani.'},
 {scena:'c16_foglio',req:{segno:'c04_nome_dato'},testo:'«Il nome che mi avete dato a Vessarak non l\'ho bruciato», aggiunge. «L\'ho venduto a loro. È servito a trovarvi.»'},
 {scena:'c16_foglio',req:{segno:'c04_nome_negato'},testo:'«A Vessarak mi avete detto di no», aggiunge. «Per questo gli ho indicato la scala più lunga. Mezz\'ora. È tutto quello che ho potuto rubare per voi.»'},
 {scena:'c19_incrinatura',req:{segno:'c03_lumite_bruciata'},testo:'La tacca più vecchia è la vostra. «Vessarak», dice Ilwen. «Faceva freddo.»'},
 {scena:'c19_incrinatura',req:{segno:'c08_giuramento_rotto'},testo:'Accanto ce ne sono sette, piccole, tutte uguali. Nessuno di voi guarda la borsa.'},
 {scena:'c19_incrinatura',req:{segno:'c08_bruciare_mai',nonSegno:'c08_giuramento_rotto'},testo:'Da Dolmor in poi non ce n\'è nessuna delle vostre. Ilwen ci passa sopra il dito, dove la pietra è intera.'},
 {scena:'c21_dopo',req:{segno:'c21_nome_tenuto'},testo:'Voi il nome lo sapete ancora. Ilwen Marr. Ve lo dite a turno, piano, come l\'ultimo numero di un conto. A lui non dice niente.'},
 {scena:'c22_sera',req:{segno:'c21_corda_ilwen'},testo:'Aldous si ferma su una corda che non ha annodato lui. C\'è un nodo in più. «Chi l\'ha fatto sapeva il mestiere», dice.'},
 {scena:'c22_sera',req:{segno:'c21_nome_tenuto'},testo:'Accanto al fuoco avete lasciato un posto vuoto. Sapete tutti per chi.'},
 {scena:'c24_nome',req:{segno:'c16_ysmera_tenuta'},testo:'Ysmera ha già posato la canna per terra. «Questa volta ve lo dico prima», fa.'},
 {scena:'c24_nome',req:{segno:'c16_ysmera_davanti'},testo:'Ysmera aspetta in piedi, da sola. L\'ultima volta che le avete chiesto qualcosa, era di camminare davanti.'},
 {scena:'c21_dopo',req:VIVA,intero:true,testo:'Fuori dall\'arco Ilwen si siede in terra, viva, con le mani segnate fino al polso. Il Cancello però si è fatto pagare lo stesso. Aldous la guarda, poi guarda voi, con la gentilezza di chi saluta degli sconosciuti. «Scusate. Sono un vecchio cordaio. Ho perso la strada.» Ilwen non piange. Conta. Intorno, la cenere si calma, e il Cancello è un arco muto.'},
 {scena:'c22_sera',req:VIVA,testo:'Ilwen lo guarda lavorare dall\'altra parte del fuoco. Gli ha detto soltanto come si chiama. Lui ha risposto che è un bel nome.'},
 {scena:'c22_sera',req:{segno:'c21_nome_bruciato',nonSegno:'c21_nome_tenuto'},testo:'Accanto al fuoco avete lasciato un posto vuoto. Nessuno ricorda per chi. Nessuno ci si siede.'},
 {scena:'c24_maschera',req:{segno:'c01_uomo_senza_ombra'},testo:'L\'ultimo volto è quello dell\'uomo senza ombra, sulle scale di Haldrim. L\'ombra che gli mancava è questa.'},
 {scena:'c24_scontro_mente',req:{segno:'c05_prigioniero_ceduto'},testo:'«Il cantiniere di Haldrim», comincia. «Una gabbia, un albero, una tazza di tè. Ha chiesto di voi fino alla fine.»'},
 {scena:'c24_scontro_mente',req:{segno:'c10_condannato_salvo',nonSegno:'c10_uomo_lasciato'},testo:'Quando arriva all\'uomo di Ymrath, si ferma. Lo avete tolto dal fuoco. È l\'unica riga che salta.'},
 /* ---------- scelte piccole che si ricordano (cap. 6-24) ---------- */
 {scena:'c07_archivio',req:{segno:'c06_riposo'},testo:'Vi siete riposati un giorno di troppo. Nella polvere, davanti ai ripiani, ci sono orme più fresche delle vostre.'},
 {scena:'c07_arco',req:{segno:'c07_nomi_ignorati'},testo:'Dietro di voi i nomi che non avete letto hanno smesso di luccicare. Tutti, tranne uno.'},
 {scena:'c08_lettura',req:{segno:'c06_sogno_lungo'},testo:'Conoscete già la prima riga. Era nel libro del sogno, quello che si apriva da solo.'},
 {scena:'c09_cappella',req:{segno:'c09_santi_ascoltati'},testo:'I tre nomi li sapete già. Il sacerdote ve li legge sulle labbra, e per un istante smette di sorridere.'},
 {scena:'c10_piazza',req:{segno:'c09_fuoco_visto'},testo:'Di notte la catasta sembrava più piccola. Avevate contato tre uscite: adesso ne restano due.'},
 {scena:'c10_sera',req:{segno:'c09_nome_tenuto'},testo:'«Il vostro nome lo avete tenuto», aggiunge. «Si sente. Fa rumore, quando dormite.»'},
 {scena:'c11_cacciata',req:{segno:'c11_stigma_mostrato'},testo:'«Lo avete mostrato», aggiunge, più piano. «Per questo vi parliamo, prima.»'},
 {scena:'c11_cacciata',req:{segno:'c11_stigma_nascosto'},testo:'«Lo avete coperto», aggiunge. «Qui nessuno copre niente. È stato quello.»'},
 {scena:'c12_tempio',req:{segno:'c11_cacciato'},testo:'Tra i binari, accanto ai suoi piedi, ci sono ancora le pietre che non vi hanno tirato. Ne raccoglie una e ve la mette in mano.'},
 {scena:'c14_racconto',req:{segno:'c13_testimone_liberato'},testo:'Comincia da voi. «Due mani mi hanno slegato», dice. «È la prima cosa che racconto da oggi, e l\'ultima che dimenticherò.»'},
 {scena:'c14_racconto',req:{segno:'c13_testimone_ascoltato'},testo:'«Mi avete fatto una domanda sola», dice. «Loro ne avevano centoquaranta. Vi rispondo per intero.»'},
 {scena:'c14_racconto',req:{segno:'c08_lutto_negato'},testo:'A Dolmor avevate chiuso un libro per non sentire. Lui non ha una copertina.'},
 {scena:'c14_violenza',req:{segno:'c13_mano_sinistra'},testo:'Poi guarda la vostra mano destra, e si calma. L\'inquisitore scriveva con l\'altra.'},
 {scena:'c15_uscita',req:{segno:'c15_finto_adepto'},testo:'Vi trattiene il polso un momento. «Avete mentito bene», dice. «Il corpo ha creduto. Io no. Vi aiuterò lo stesso.»'},
 {scena:'c15_uscita',req:{segno:'c15_adepto_vero'},testo:'Vi chiama «fratelli», e nessuno di voi lo corregge. A mezzanotte, dice, l\'acqua starà dalla vostra parte.'},
 {scena:'c16_tavolo',req:{segno:'c14_registro_letto'},testo:'Riconoscete la firma in fondo alla pagina. È la stessa, riga dopo riga, del registro di Noruun. Lei vede che la guardate, e copre il foglio con due dita.'},
 {scena:'c16_scena',req:{segno:'c08_lutto_noto'},testo:'È lui che ha scritto la lista del Lutto. Ve lo aveva detto una morta, a Dolmor. A guardarlo, non sembra ricordarsene.'},
 {scena:'c16_fine_atto',req:{segno:'c14_giurato'},testo:'«Avete giurato di fermarli», aggiunge. «Io quella sera non ho detto niente. Lo dico adesso: ci sto.»'},
 {scena:'c16_fine_atto',req:{segno:'c14_prima_scendere'},testo:'«Prima la discesa, avevate detto. Avevate ragione voi», aggiunge. «Di sopra non resta niente da salvare, finché questo respira.»'},
 {scena:'c18_arco',req:{segno:'c15_sigillo_noto'},testo:'Il sacerdote di Thessal vi aveva avvertiti: prima il Cancello d\'Ossa, poi qualcuno che non ha nome. Il Cancello è questo.'},
 {scena:'c18_iscrizione',req:{segno:'c08_nome_inciso'},testo:'Quel nome lo avete scritto anche voi, a Dolmor, su una roccia che si scaldava. Qui la pietra è calda nello stesso punto.'},
 {scena:'c18_discesa',req:{segno:'c12_voci_ascoltate'},testo:'«Siamo nel corpo», dicevano le voci sott\'acqua. Eccolo. Eccole.'},
 {scena:'c20_offerta',req:{segno:'c18_iscrizione_letta'},testo:'«Chi brucia un nome apre una vena. Chi ne scrive uno, la chiude.» Lo aveva inciso la Maestra. Venn, di vene, non ha detto una parola.'},
 {scena:'c20_offerta',req:{segno:'c08_avviso'},testo:'«Non fidatevi di chi paga in anticipo», aveva scritto Ysolde. Il tè era già versato quando siete entrati.'},
 {scena:'c20_bottega',req:{segno:'c16_venn_ignorato'},testo:'«Sull\'isolotto mi siete passati accanto», dice. «Nessuno lo fa mai. Ci ho pensato per giorni.»'},
 {scena:'c20_bottega',req:{segno:'c16_venn_visto'},testo:'Sul cappotto blu, all\'altezza del cuore, c\'è un taglio ricucito con filo grigio. È dove lo avete colpito. «Un buon colpo», dice.'},
 {scena:'c20_bottega',req:{segno:'c19_debito_pagato'},testo:'«Avete pagato il capitano», dice, soddisfatto. «Vedete che i conti si chiudono?»'},
 {scena:'c20_bottega',req:{segno:'c19_debito_rifiutato'},testo:'«Al capitano avete detto di no», dice, e sposta la zuccheriera di un dito. «Allora con voi bisogna essere più gentili.»'},
 {scena:'c21_ritmo',req:{segno:'c17_ritmo_ignorato'},testo:'A Xhorneth vi eravate coperti le orecchie. Adesso il ritmo ricomincia esattamente da dove lo avevate lasciato.'},
 {scena:'c23_discesa',req:{segno:'c18_corpo_visto'},testo:'Quel respiro lo conoscete. Una volta gli avete visto un volto, e il volto era stanco.'},
 {scena:'c23_discesa',req:{segno:'c22_servi_ignorati'},testo:'I registri di pietra li avete lasciati chiusi. Sul primo gradino qualcuno ha scritto comunque una lista di servi. In fondo c\'è posto per altre righe.'},
 {scena:'c15_sacerdoti',req:{segno:'c12_conchiglia_lasciata'},testo:'Vi guarda le mani, e le trova vuote. «L\'avete lasciata sull\'altare», dice. «Allora sapete ancora avere paura. Ci serve.»'},
 {scena:'c21_soglia',req:{segno:'c17_stelle_lette'},testo:'Le ossa dell\'arco sono disposte come le stelle di Xhorneth. Quello schema lo avevate letto: era la strada per arrivare qui.'},
 {scena:'c24_maschera',req:{segno:'c23_nomi_taciuti'},testo:'«Al rospo i nomi non li avete detti», osserva. «Prudenti. O ve li eravate già dimenticati?»'},
 {scena:'c24_maschera',req:{segno:'c20_venn_smascherato'},testo:'«Voglio che il varco resti chiuso», vi aveva detto in bottega. Non mentiva. Non aveva detto con chi dentro.'},
 {scena:'c24_maschera',req:{segno:'c20_offerta_differita'},testo:'«Mi avevate chiesto tempo», dice, un volto dopo l\'altro. «Eccolo. È finito.»'},
 {scena:'c24_nome',req:{segno:'c20_offerta_accettata'},testo:'Guarda voi, per primi. «Uno, a dire il vero, me lo avevate già offerto. In bottega. Ho conservato la penna.»'},
 {scena:'c24_nome',req:{segno:'c20_offerta_rifiutata'},testo:'«Avevate rifiutato», aggiunge. «Lo so. Per questo ve lo chiedo adesso, che non c\'è più tè.»'},
 /* ---------- svolte dei tre atti ---------- */
 {scena:'c08_lettura',req:{segno:'c06_ysolde_parlato'},testo:'È la stessa voce del sogno. A un certo punto si interrompe, come se vi avesse visti. «Ah», dice. «Vi siete svegliati.»'},
 {scena:'c08_lettura',req:{segno:'c06_filo_tagliato'},testo:'La voce è più leggera di come la ricordavate, e non trema più. Legge come si legge una lettera già spedita.'},
 {scena:'c18_iscrizione',req:{segno:'c06_filo_cucito'},testo:'Accanto alla firma ci sono tre punti di cucito, storti, graffiati nella pietra. Li riconoscete. Li avete dati voi, in un sogno, a Corvenne.'},
 {scena:'c20_bottega',req:{segno:'c06_ysolde_parlato'},testo:'«Chi mi ha portato il tè», aveva detto la Maestra. Venn riempie la tazza fino all\'orlo, e non ne versa una goccia.'},
 {scena:'c20_bottega',req:{segno:'c06_filo_tagliato'},testo:'«Avete fatto un buco nella tela di un mio conoscente», dice. «Non se la prende. Ci guarda dentro, ogni tanto.»'},
 {scena:'c13_ingresso',req:{segno:'c12_selvana_con_voi'},testo:'La donna Selvana cammina con voi, e mastica. Non ha ancora smesso da quando siete usciti dall\'acqua.'},
 {scena:'c13_ingresso',req:{segno:'c12_tempio_annegato'},testo:'L\'argento del tempio tintinna a ogni passo. A Noruun, dove nessuno parla, è un rumore enorme.'},
 {scena:'c19_citta',req:{segno:'c18_vene_chiuse'},testo:'La terra, qui, trema meno di quanto Ysmera si aspettasse. Lei si ferma ad ascoltare, e quasi sorride.'},
 {scena:'c19_citta',req:{segno:'c18_vene_aperte'},testo:'La borsa è calda contro il fianco, e batte. Non a tempo con voi. A tempo con la crepa.'},
 {scena:'c23_discesa',req:{segno:'c22_servo_con_voi'},testo:'Dietro di voi scende qualcuno che non lascia impronte. Tiene la coppa con due mani, come una cosa sua.'},
 {scena:'c24_scontro_mente',req:{segno:'c22_servi_comandati'},testo:'«Dhurgaal. Vi hanno offerto una coppa, e avete dato un ordine. Mi avete ricordato i padroni. È un complimento, credo.»'},
 {scena:'c24_scontro_mente',req:{segno:'c12_tempio_annegato'},testo:'«Nove Selvani e una donna. L\'ultimo voleva sapere cosa c\'era per cena.»'},
 {scena:'c08_fine_atto',req:{segno:'c08_lampade_spente'},testo:'Per la prima volta da dieci anni, a Dolmor è buio. Nessuno di voi accende la lanterna finché non siete fuori.'},
 {scena:'c12_tempio',req:{segno:'c10_uomo_lasciato'},testo:'Uno di voi canticchia senza accorgersene. È la quarta strofa. Smettete tutti insieme di camminare.'},
 {scena:'c10_sera',req:{segno:'c10_uomo_armato'},testo:'L\'uomo del rogo dorme vicino alle braci, con il palo in mano. All\'alba sarà già partito verso Selvane, per dire di voi.'},
 {scena:'c10_sera',req:{segno:'c10_uomo_lasciato'},testo:'Dell\'uomo nella strada dei fonditori non parla nessuno. Avete tutti la stessa cenere sulle scarpe.'},
 {scena:'c14_uscita',req:{segno:'c14_testimone_al_sicuro'},testo:'Il testimone è già lontano, tra i Noruuni, e racconta. Lo sentite dalle pareti: la sua storia passa di nicchia in nicchia, e nessuna la perde.'},
 {scena:'c14_uscita',req:{segno:'c14_cenere_con_voi'},testo:'Il Cenere senza numero torna tra i suoi con la maschera in mano. «Da dentro servo di più», dice. «Vi trovo io.»'},
 {scena:'c16_rivelazione',req:{segno:'c16_marea'},testo:'Maelis ha l\'acqua alle ginocchia e regge il libro dei conti sopra la testa. È la prima volta che la vedete in disordine.'},
 {scena:'c16_rivelazione',req:{segno:'c14_cenere_con_voi'},testo:'Nella fila, il quarantunesimo Cenere si toglie la maschera e la posa per terra, con cura.'},
 {scena:'c16_fine_atto',req:{segno:'c16_adepti_liberi'},testo:'Undici adepti siedono sul bordo e si strofinano i polsi. Uno vi porge la sua corda. Non è un dono: è una cosa che non vuole più.'},
 {scena:'c16_fine_atto',req:{segno:'c16_adepti_taciuti'},testo:'Quattro posti, sul bordo della piattaforma, restano vuoti. I Thessali non chiedono. Vi guardano i vestiti bagnati.'},
 {scena:'c17_accampamento',req:{segno:'c08_giuramento_rotto'},testo:'Le schegge di Dolmor scottano ancora, in fondo alla borsa. Ilwen si siede dall\'altra parte del fuoco.'},
 {scena:'c17_accampamento',req:{segno:'c08_lampade_spente'},testo:'Nel buio, oltre il fuoco, qualcuno conta fino a sette e si ferma. Non è una minaccia. È compagnia.'},
 {scena:'c21_cancello',req:{segno:'c19_vael_con_voi'},testo:'Vael è alla vostra destra, con la sciabola già fuori. Dietro di lui, senza che nessuno l\'abbia ordinato, c\'è mezza Compagnia Grigia.'},
 {scena:'c22_sera',req:{segno:'c21_nome_prestato'},testo:'Ysmera vi chiama tre volte per nome prima che uno di voi si volti. Non lo aveva riconosciuto. Era il suo.'},
 {scena:'c22_citta',req:{segno:'c19_vael_al_muro'},testo:'Ogni tanto, molto in alto, si vede una luce che scorre da sinistra a destra, poi torna a capo. Vael sta ancora leggendo.'},
 {scena:'c23_dopo',req:{segno:'c23_custode_congedato'},testo:'Nella conca ci sono mille nomi asciutti e nessuno a tenerli. Avete congedato il custode. Adesso, vi accorgete, il posto è libero.'},
 {scena:'c24_rivelazione',req:{segno:'c23_custode_congedato'},testo:'«Il rospo l\'avete mandato a dormire con una promessa», aggiunge, divertito. «Io non dormo, e ho sentito tutte le vostre promesse.»'},
 {scena:'c08_lettura',req:{segno:'c02_penna'},testo:'La penna presa sul tavolo della cella è la stessa con cui ha scritto: la macchia sul manico combacia con quella sul margine.'},
 {scena:'c06_sonno',req:{segno:'c02_nome_detto'},testo:'Una delle voci che contano dice «Marrenth», con il vostro accento. È da lì che lo ha imparato.'},
 {scena:'c04_piazza',req:{segno:'c03_ilwen_sveglia'},testo:'Ilwen cammina accanto a suo padre, stamattina. Non si parlano, ma tengono lo stesso passo.'},
 {scena:'c04_nome',req:{segno:'c04_prezzo_saputo'},testo:'«Ve lo avevo detto prima», aggiunge. «È già più di quanto dica chi vi vende il pane.»'},
 {scena:'c04_nome',req:{segno:'c04_ysmera_ignorata'},testo:'Le avevate voltato le spalle. Lei ha soltanto aspettato all\'angolo dopo: sapeva da che parte sareste andati.'},
 {scena:'c05_biblioteca',req:{segno:'c04_nomi_scritti'},testo:'Sul tavolo c\'è una tavoletta di cera, con i vostri nomi. Tutti, senza un errore. «È arrivata ieri», dice Maelis. «Voi no.»'},
 {scena:'c05_biblioteca',req:{segno:'c04_porta_bassa'},testo:'«Siete passati dalla porta senza insegna», osserva. «Allora Ysmera vi ha già presentato il conto. Io uso tazze più belle.»'},
 {scena:'c07_archivio',req:{segno:'c04_tre_nomi'},testo:'Su uno scaffale, tre nomi vi fermano. Li avevate letti sul palo di Vessarak, incisi con un\'unghia.'},
 {scena:'c16_tavolo',req:{segno:'c05_patto_rifiutato'},testo:'Davanti a voi c\'è una tazza sola, ed è vuota. «Non vi offendo due volte», dice.'},
 {scena:'c08_corpo',req:{segno:'c05_porta_aperta'},testo:'«A Haldrim ho lasciato una porta aperta», aveva detto Maelis. Quaggiù, qualcuno ha fatto lo stesso.'},
 {scena:'c05_prigione',req:{segno:'c05_cantiniere_saputo'},testo:'«Non è un uomo utile», aveva detto lei. Lui la guarda come chi l\'ha già sentito dire.'},
 {scena:'c16_rivelazione',req:{segno:'c05_conto_letto'},testo:'La cifra in fondo alla pagina l\'avevate già letta, a Corvenne, e vi era sembrata un errore. Non lo era.'},
 {scena:'c09_cappella',req:{segno:'c05_candele'},testo:'Le tre candele si piegano dalla stessa parte, insieme, per un respiro. Una notte tutte le candele si erano girate così.'},
 {scena:'c16_fine_atto',req:{segno:'c05_maelis_confida'},testo:'Passandovi accanto, Maelis si ferma. «Vi avevo detto che sareste scesi, cari», dice piano. «Non che lo speravo.»'},
 {scena:'c06_giorno',req:{segno:'c05_due_croci'},testo:'Nel frutteto, sul tronco della gabbia, le croci sono diventate tre.'},
 {scena:'c22_sera',req:{segno:'c07_sanita_persa'},testo:'Chi a Dolmor non riconosceva il proprio nome stasera lo dice da solo, a bassa voce, per controllare che ci sia.'},
 {scena:'c07_vigilia',req:{segno:'c07_compagno_solo'},testo:'Chi aveva smesso di riconoscersi siede in disparte. Avevate fatto un passo indietro. Lo ha visto.'},
 {scena:'c09_guarigione',req:{segno:'c09_nomi_spiegati'},testo:'«Un nome bruciato non pesa più sul vivo», aveva detto il sacerdote. Non aveva detto quale vivo.'},
 {scena:'c17_accampamento',req:{segno:'c09_volto_perso'},testo:'Preparate un giaciglio di troppo. Nessuno ricorda per chi. Nessuno lo toglie.'},
 {scena:'c21_dopo',req:{segno:'c11_aldous_confida'},testo:'«A volte è meglio essere cacciati che accolti», vi aveva detto Aldous, a Selvane. Adesso ve ne chiede il permesso con gli occhi.'},
 {scena:'c12_conchiglia',req:{segno:'c12_cautela'},testo:'«Con cautela», aveva detto la donna. Adesso tiene le mani dietro la schiena, per non toccarla nemmeno per sbaglio.'},
 {scena:'c14_registro',req:{segno:'c13_nome_taciuto'},testo:'In fondo al foglio c\'è uno spazio bianco. È il nome che non ha detto. Per quello usavano l\'ago.'},
 {scena:'c16_tavolo',req:{segno:'c15_silenzio'},testo:'Sull\'acqua, i Thessali vi guardano da lontano. Non avevate risposto, e non si avvicinano.'},
 {scena:'c19_citta',req:{segno:'c16_gridato'},testo:'Su un muro qualcuno ha scritto con il gesso: «Fermatevi». È la vostra parola, gridata sull\'isolotto. La grafia è elegante.'},
 {scena:'c17_accampamento',req:{segno:'c16_scala_finita'},testo:'Aldous disegna nella cenere una scala che finisce al primo gradino. «Non è scappato», dice. «Era già arrivato.»'},
 {scena:'c18_iscrizione',req:{segno:'c18_ossa_toccate'},testo:'Nella mano che ha toccato l\'arco il battito non è ancora passato. Va a tempo con la pietra.'},
 {scena:'c22_archivio',req:{segno:'c18_ysmera_legge'},testo:'Ysmera riconosce sotto le dita gli stessi nomi dell\'arco. «Qui sono in ordine», dice. «È peggio.»'},
 {scena:'c22_sera',req:{segno:'c20_annotato'},testo:'Rileggete quello che avevate scritto uscendo dalla bottega. C\'è una riga in più. La grafia è la vostra.'},
 {scena:'c22_citta',req:{segno:'c21_aldous_portato'},testo:'Aldous accenna la sua canzone, a metà. Dalle finestre vuote, qualcosa accenna il resto.'},
 {scena:'c22_sera',req:{segno:'c21_corda_divisa'},testo:'Ilwen tiene l\'altro capo della fune. Lui non sa chi sia, ma le lascia la parte più facile.'},
 {scena:'c24_maschera',req:{segno:'c23_da_rispondere'},testo:'«Rispondete», aveva detto Ysmera. Lui si ferma, con una cortesia sincera, e aspetta che lo facciate.'},
 {scena:'c24_scontro_mente',req:{segno:'c10_uomo_lasciato'},testo:'«L\'uomo di Ymrath», legge. «Tolto dal fuoco, e rimesso giù cento passi dopo. Questa mi è piaciuta.»'},
 {scena:'c24_scontro_mente',req:{segno:'c08_giuramento_rotto'},testo:'«Sette lampade a Dolmor. Avete giurato e avete riempito la borsa, nella stessa frase.»'},
 {scena:'c24_scontro_mente',req:{segno:'c16_adepti_taciuti'},testo:'«Undici voci, poi nove, poi sette. Eravate a un braccio di distanza, con la testa sott\'acqua.»'},
 {scena:'c24_scontro_mente',req:{segno:'c14_testimone_al_sicuro'},testo:'Cerca la riga del testimone e non la trova. Qualcuno, nelle catacombe, la sta ancora raccontando.'},
 {scena:'c24_nome',req:{segno:'c21_nome_prestato'},testo:'Il vostro nome lo avete già speso per metà, al Cancello. Quello che ne resta sta in un respiro.'},
 {scena:'c24_nome',req:{segno:'c19_vael_con_voi'},testo:'Vael si offre con un cenno. Poi ci ripensa, e si vergogna: se dà via il suo, nessuno ricorderà quello di lei.'}
];
/* c24_nome è la scelta che decide il finale: ogni strada lascia un segno proprio (letto da finali_v2.js). */
const SCELTE={
 c21_dopo:{condizioni:{0:{nonSegno:'c21_ilwen_salvata'}},aggiunte:[
  {t:'Dite ad Aldous che è sua figlia',vai:'',req:VIVA,prova:{stat:'MEN',cd:13},
   ok:{testo:'Aldous la studia a lungo. «Allora sono stato fortunato», dice. Le porge la corda, e lei prende l\'altro capo.',xp:20,segno:'c21_aldous_dimentica'},
   ko:{testo:'«Non ho figli», risponde, dispiaciuto per lei. Ilwen fa segno di lasciar stare.',eco:1,segno:'c21_aldous_dimentica'}}]},
 c24_rivelazione:{segni:{2:{ok:'c24_inganno',ko:'c24_inganno'}}},
 c24_nome:{condizioni:{0:{nonSegno:'c21_ilwen_salvata'}},
  segni:{0:{ok:'c24_nome_ilwen'},1:{ok:'c24_nome_ysmera'},2:{ok:'c24_nome_proprio'}},
  aggiunte:[
  {t:'Lasciate che Aldous dia il suo, al posto di Ilwen',vai:'',prova:null,
   ok:{testo:'Aldous non ricorda chi sia Ilwen. Sa solo che non deve essere lei. Dice il proprio nome come si annoda una corda: con calma, una volta sola.',segno:'c24_nome_aldous'}},
  {t:'Aprite il Cancello e riportate indietro chi avete perso',vai:'',prova:{stat:'MEN',cd:14},
   ok:{testo:'Il Cancello si apre verso di voi. Dall\'altra parte qualcuno vi riconosce, e comincia a camminare.',segno:'c24_varco_riaperto'},
   ko:{testo:'Il Cancello si apre, ma dall\'altra parte nessuno ricorda di essere vostro.',segno:'c24_varco_aperto'}},
  {t:'Sigillatelo con una pietra e fuggite',vai:'',prova:{stat:'FOR',cd:14},
   ok:{testo:'Le ossa si chiudono intorno alla pietra. Non reggerà per sempre. Reggerà oggi.',segno:'c24_sigillo_pietra'},
   ko:{testo:'La pietra si incrina appena la lasciate. Correte lo stesso.',segno:'c24_varco_aperto'}},
  {t:'Lasciatelo aperto: non tocca a voi pagare',vai:'',prova:null,
   ok:{testo:'Nyarlathotep vi guarda andare via. Per una volta non sorride: prende appunti.',segno:'c24_varco_aperto'}},
  {t:'Scrivete tutti i vostri nomi, insieme',vai:'',req:{segno:'c22_servi_capiti'},prova:null,
   ok:{testo:'La penna passa di mano in mano. Quando l\'ultimo ha firmato, nessuno di voi sa più chi fosse il primo.',segno:'c24_tutti_nomi'}}]}
};
/* illustrazioni di capitolo (art/cap_NN): solo sulle scene che raffigurano davvero; altrove vale quella dello strato */
const ART={c01_sala:'cap_01',c01_risalita:'cap_01',c02_cella:'cap_02',c02_ferri:'cap_02',c02_diario:'cap_02',c02_ultime:'cap_02',c03_taverna:'cap_03',c03_aldous:'cap_03',c03_lumite:'cap_03',c03_notte:'cap_03',c04_piazza:'cap_04',c04_partenza:'cap_04',c05_tazza:'cap_05',c05_alba:'cap_05',
 c04_portico:'cap_04',c05_biblioteca:'sfondo_10',c05_prigione:'sfondo_09',c07_archivio:'sfondo_10',c13_cella:'sfondo_09',c22_archivio:'sfondo_10'};
const CITTA=['c01_sala','c01_anticipo','c01_lampade','c01_risalita'];

/* La scena com'è per questo tavolo: testi aggiunti secondo i segni. «ok(req)» dice se la condizione è vera. */
function testoScena(sc,ok){
 const LUO=node?require('./luoghi_v2.js'):root.SQ_LUOGHI_V2,l=TESTI.concat(LUO?LUO.poi('testi'):[]).filter(t=>t.scena===sc.id&&ok(t.req));if(!l.length)return sc.testo;
 const intero=l.find(t=>t.intero);
 return [intero?intero.testo:sc.testo,...l.filter(t=>!t.intero).slice(0,4).map(t=>t.testo)] /* al massimo quattro richiami: oltre, sul telefono è un muro */
 .join('\n\n');
}
/* Gli stessi richiami, da soli: li dice il luogo a stanze che racconta quella scena. */
function richiami(id,ok){return TESTI.filter(t=>t.scena===id&&!t.intero&&ok(t.req)).slice(0,4).map(t=>t.testo)}
/* Scelte in più, condizioni e segni: applicati una volta sola quando si costruisce la campagna. */
function conScelte(scene){
 return scene.map(sc=>{const m=SCELTE[sc.id];if(!m)return sc;
  const vai=(sc.scelte[0]&&(sc.scelte[0].vai||(sc.scelte[0].ok||{}).vai))||'fine_capitolo';
  /* gli effetti che la scena ha già su ogni uscita (per esempio lo scontro) valgono anche per le scelte nuove */
  const comune=(sc.scelte[0]&&sc.scelte[0].ok)||{},ered=comune.scontro?{scontro:comune.scontro.slice(),...(comune.variante?{variante:{...comune.variante}}:{})}:{};
  const base=sc.scelte.map((o,i)=>{const s=(m.segni||{})[i]||{},r=(m.condizioni||{})[i];
   return{...o,...(r?{req:{...(o.req||{}),...r}}:{}),ok:o.ok&&s.ok?{...o.ok,segno:s.ok}:o.ok,ko:o.ko&&s.ko?{...o.ko,segno:s.ko}:o.ko}});
  const piu=(m.aggiunte||[]).map(o=>({...o,vai,ok:{...o.ok,...ered,vai},...(o.ko?{ko:{...o.ko,...ered,vai}}:{})}));
  return{...sc,scelte:[...base,...piu]}});
}
const SQ_CONSEGUENZE_V2={TESTI,SCELTE,CITTA,ART,testoScena,richiami,conScelte};
if(node)module.exports=SQ_CONSEGUENZE_V2;else root.SQ_CONSEGUENZE_V2=SQ_CONSEGUENZE_V2;
})(typeof globalThis!=='undefined'?globalThis:this);
