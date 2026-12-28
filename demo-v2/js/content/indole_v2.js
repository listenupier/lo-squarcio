/* Il Baratro v2 — che gente siete: come il tavolo sceglie di solito, e chi se ne accorge.
   Ogni scelta appartiene a un modo di fare: chiede, agisce, tace, cura. Si conta quanto il tavolo lo sceglie PIÙ di quanto capiti
   (chiedere è offerto spesso: da solo non dice niente). Quando un modo si stacca dagli altri:
   - FRASI: in alcune scene chi vi parla lo sa;
   - SCELTE: una strada in più, senza dado, per chi è fatto così;
   - Diario ed epilogo lo raccontano.
   RICORDI: scelte piccole che prima non lasciavano traccia e che ora qualcuno ricorda, una volta, più avanti. Se c'era un dado, li ricorda solo chi l'ha superato: citano quello che si è scoperto. */
(function(root){
const node=typeof module!=='undefined';
const MODI={
 chiede:{scelta:'Perché fate domande',diario:'Siete quelli che fanno domande. Laggiù qualcuno ha cominciato a prepararsi le risposte.',fine:'Ad Aldrenn vi ricordano per le domande. Una è ancora scritta su un muro della Calata, e nessuno la cancella.'},
 agisce:{scelta:'Perché agite subito',diario:'Siete quelli che prima fanno e poi guardano. Quando arrivate, la gente vi lascia spazio.',fine:'Ad Aldrenn vi ricordano per le mani: per quello che avete rotto, e per quello che avete tenuto chiuso.'},
 tace:{scelta:'Perché sapete tacere',diario:'Siete quelli che tacciono. Di voi si raccontano molte storie, quasi tutte sbagliate.',fine:'Si racconta che siate scesi senza dire una parola. Non è vero, ma nessuno ricorda quali fossero.'},
 cura:{scelta:'Perché vi fermate per gli altri',diario:'Siete quelli che si fermano per chi resta indietro. Lo sa anche chi vorrebbe approfittarne.',fine:'In certe strade di Aldrenn, la sera, c\'è una lampada spenta alla finestra. È di chi è tornato su per merito vostro.'}};
/* la prima parola che decide vince; quello che non somiglia a niente non conta */
const REGOLE=[
 ['cura',/^(Ringrazi|La ringrazi|Salut|Consol|Aiut|Cura|Chiudetele|Slega|Libera|Offritevi|Offritegli il silenzio|Date da|Restate con|Sedete(vi)? con|Dite il suo nome|Restate insieme|Accompagn|Copritel|Inginocchi|Raccontat|Parlate (di|con (chi|Aldous|Ilwen))|Dormite tutti|Prima mangiate|Lavat|Tenetegli|Promett|Proteg|Convincete Ilwen|Lasciate che sia|Lasciate che Aldous|Scrivete (tutt|il nome)|Fate i turni|Portat|Dite ad Aldous|Mettetevi (tra|intorno)|Calmate|Vegliate|Svegliate gli altri|Avvertiteli|Fasciate il|Offritegli di|Fate cessare|Mettete il vostro nome|Scrivete (i nomi|il vostro)|Comprate la sua|Restituite|Ditegli che un nome|Cucite|Offrite un nome al posto)/],
 ['tace',/^(Tac|Restate zitti|Non (toccate|dite|rispond|fate|legg|vol)|Aspett|Camminate in silenzio|Uscite|Tirate dritto|Volta|Rifiut|Evitat|Lasciat|Andate (dritti|avanti)|Attraversate|Allontan|Ritirat|Copri|Resta|Ignorat|Finget|Scendete fingendo|Rinviate|La lasciate|Tornate|Chiudete|Passate|Ditegli che non|Richiudete|Andate via|Abbassate|Trattenete|Distogliete|Dormite, siete|Aggirate|Rimettete|Dite che dipende|Smettete|Provate a fuggire|Fate un passo indietro)/],
 ['chiede',/^(Chied|Gli chied|Domand|Legg|Ascolt|Esamin|Cerc|Stud|Guard|Contat|Controll|Osserv|Interrog|Esplor|Pretend|Fate (un giro|domand)|Riconosc|Seguite i punti|Copiate|Indovin|Rifate i conti|Recitat|Decifr|Provate a (parlare|ricostruire|orientarvi)|Scoprit|Fatevi dire|Rileggete|Spiate|Descrivete|Discutete|Distinguete|Parlate con lui|Posate la mano)/],
 ['agisce',/^(Tocc|Prend|Attac|Colp|Accus|Interromp|Ferm|Rovesci|Apri|Bru|Spegn|Sfid|Tagl|Tir|Romp|Spezz|Forz|Avvicin|Avanz|Combatt|Affront|Trascin|Acces|Accend|Raccogl|Seguit|Chiamat|Afferr|Rub|Strapp|Bevete|Accett|Pagat|Offrite il|Pronunc|Resist|Sigill|Minacc|Alzat|Entrat|Tenete|Spaccate|Fatela tacere|Intervenite|Bloccate|Estraete|Distruggete|Impugnate|Battete|Gridat|Fategli crollare|Fate crollare|Lanciate|Ordinate|Ordinategli|Stringete|Finite|Mostrate|Dite che il patto|Andate incontro|Mettete in tasca|Mandate avanti|Fate cenno|Raschiate|Sciogliete|Strappate|Incidete|Riempite)/]];
const modoDi=t=>{for(const [m,r] of REGOLE)if(r.test(String(t||'')))return m;return null};
/* conta = {modo:quanto sopra il caso}. offerte = i testi che il tavolo poteva scegliere */
function segna(conta,scelta,offerte){
 const m=modoDi(scelta),l=offerte.map(modoDi);if(!m||new Set(l).size<2)return conta||null; // se le strade erano tutte dello stesso tipo non dice niente
 const n={...(conta||{})};n.quante=(n.quante||0)+1;for(const k of Object.keys(MODI)){const v=(n[k]||0)+(k===m?1:0)-l.filter(x=>x===k).length/l.length;n[k]=Math.round(v*1000)/1000}return n;
}
/* Anche chi sceglie a caso, a forza di scegliere, si sposta da qualche parte: perciò la soglia cresce con le scelte fatte. */
const SOGLIA=1.5,STACCO=.75,CASO=.85;
function dominante(conta){const l=Object.keys(MODI).map(k=>[k,(conta||{})[k]||0]).sort((a,b)=>b[1]-a[1]);
 return l[0][1]>=Math.max(SOGLIA,CASO*Math.sqrt((conta||{}).quante||0))&&l[0][1]-l[1][1]>=STACCO?l[0][0]:null}

const f=(scena,chiede,agisce,tace,cura)=>({scena,chiede,agisce,tace,cura});
const FRASI=[
 f('c05_biblioteca','«Voi fate domande», dice Maelis. «Ho preparato le risposte. Due sono vere.»','Sposta le tazze lontano dalle vostre mani. «Mi hanno detto che toccate tutto», dice.','«Mi avevano detto che parlate poco», dice. «Bene. Parlerò io, e voi vi sentirete in debito.»','«So che vi fermate per chi resta indietro», dice. «È una bella abitudine. Costa, ma è bella.»'),
 f('c08_lettura','«Qualcuno di voi sta già per chiedere», dice la voce. «Lo so. Chiedevo sempre anch\'io.»','«Non strappate la pagina», dice la voce, e la mano che stava per voltarla in fretta si ferma.','La voce fa una pausa più lunga del necessario, come chi aspetta una domanda. Poi si abitua a voi.','«Siete ancora tutti», dice la voce. Non è una domanda. Vi ha contati.'),
 f('c10_sera','«Voi chiedete i nomi», aggiunge. «Qui è il modo più rapido di finire in un canto.»','Ha lasciato tra sé e voi la distanza di un braccio, e un po\' di più. Qualcuno gli ha raccontato come fate.','«Della gente che tace si racconta molto», aggiunge. «Di voi, già tre storie. Una è vera.»','Ha portato una coperta. «Dicono che la dareste via», spiega. «Quindi ne ho portate due.»'),
 f('c16_tavolo','In fondo alla pagina c\'è una colonna che non avevate visto: «domande». È la più lunga.','Accanto ai vostri nomi, a matita, c\'è scritto: «prima fanno, poi guardano».','Accanto ai vostri nomi la colonna delle parole è quasi vuota. Maelis ci ha messo un piccolo punto interrogativo.','Accanto ai vostri nomi c\'è una cifra in rosso. «Quello che avete perso per fermarvi ad aiutare», dice. «Qualcuno doveva contarlo.»'),
 f('c19_vael','«Prima che lo chiediate», dice, «sì, so che cosa c\'è sotto. No, non dormo.»','La seconda fila ha già le mani sulle spade. A loro hanno raccontato di voi.','«E non guardatemi così», aggiunge dopo un po\'. Non avevate detto niente.','«So come siete», dice. «Vi dispiacerà per me. Cercate di farlo dopo.»'),
 f('c20_bottega','Sul banco c\'è un foglio con le vostre domande, già scritte. Sotto ognuna Venn ha lasciato lo spazio per la firma.','Le tazze buone sono sullo scaffale più alto. «Mi informo sui clienti», dice Venn.','«Con voi si sta bene», dice Venn. «Chi tace compra meglio.»','Una delle tazze è sbeccata, e Venn la mette davanti a sé. «Altrimenti la prendereste voi», dice.'),
 f('c22_sera','Ysmera sorride verso le vostre voci. «Voi camminate a domande», dice. «Per questo siete arrivati fin qui.»','Avete le nocche spaccate, tutti. Ysmera ve le fascia una per una, al tatto, e non sbaglia una mano.','Nessuno parla. È il silenzio di sempre, il vostro, e per la prima volta a qualcuno sembra una casa.','Dividete il pane senza misurarlo. Aldous, che non ricorda nessuno di voi, vi dà la sua parte. «Mi sembrate brave persone», dice.'),
 f('c24_maschera','«Vi ho ascoltati chiedere per tutta la discesa», aggiunge. «Non mi avete mai chiesto se mi divertivo.»','«Voi prima fate», aggiunge. «È il motivo per cui ho scommesso su di voi.»','«Voi tacete», aggiunge. «È irritante. Con gli altri, a questo punto, sapevo già le battute.»','«Potevate essere in fondo da settimane», aggiunge. «Vi siete fermati per chiunque. Non l\'avevo previsto.»')];

/* come = la scelta di cui si segue la strada; lo scontro non c'è più e l'esperienza resta la stessa.
   Con «vita» lo scontro c'è, ma il nemico arriva più debole: sono i capi, che lasciano un reperto da non perdere. */
const s=(indole,scena,come,t,testo,vita)=>({indole,scena,come,t,testo,vita:vita||0});
const SCELTE=[
 s('chiede','c09_offerta',1,'Chiedetegli quale nome ha bruciato lui','Il sacerdote apre la bocca e non trova niente. Resta così, con le mani a mezz\'aria, e intanto voi avete finito di fasciare. «Non me lo aveva mai chiesto nessuno», dice. La ruota, dietro di lui, si ferma. Vi lascia passare.'),
 s('chiede','c18_discesa',0,'Chiedetegli se sa di essere sveglio','Il respiro si ferma. Le ciglia si voltano tutte verso di voi. Il corpo cerca la risposta, e la cerca così in fondo che cento catene si allentano insieme. Ithrenn, all\'altro capo, se le deve tirare dietro. Arriva già senza fiato.',.75),
 s('agisce','c16_rivelazione',1,'Colpite la sua ombra, non lui','Una lama, un bastone, un piede: tutti insieme, sul pavimento. L\'ombra si ritira sotto il cappotto come una mano scottata. Venn smette di sorridere per il tempo di un respiro. I Ceneri lo vedono e fanno un passo indietro, tranne uno. Emmerac avanza, ma non è più così sicuro.',.75),
 s('agisce','c20_prezzo',1,'Strappate la pagina bianca dal registro','Viene via con un rumore d\'osso. «Questa non l\'avevo contata», dice Venn, e posa il cucchiaino. Il ticchettio nel muro perde un colpo. Kyrmund esce lo stesso, ma senza la sua riga da leggere.',.75),
 s('tace','c17_accampamento',0,'Spegnete il fuoco, e non dite più una parola','Restate seduti al buio, spalla contro spalla. Nella cella di fronte Vorgul tira i ceppi, annusa, ascolta. In un accampamento c\'è sempre qualcuno che parla. In questo no. Dopo un po\' torna a sedersi.'),
 s('tace','c21_ritmo',0,'Restate zitti finché il ritmo non vi perde','Nessuno batte il piede, nessuno respira a tempo. Il ritmo vi cerca, sbaglia, ricomincia. Gaul arriva fin sotto l\'arco con la testa inclinata e non sente niente da seguire. Si allontana contando da capo.'),
 s('cura','c11_cura',1,'Sedetevi con chi dà il sangue, e tenetegli la mano','Ha le dita fredde, e non ci è abituato. Restate finché la stanza smette di girargli intorno. Tilmar entra per riscuotere, vede quante mani ci sono su quella mano, e torna da dove è venuto.'),
 s('cura','c13_testimone',2,'Lavategli le mani','Acqua tiepida, un panno, un dito alla volta. Lui non dice niente, e nemmeno voi. Bardel si affaccia alla cella, vede la bacinella, e per una volta chiude la porta senza far rumore.')];

const r=(da,i,scena,testo)=>({da,i,scena,testo,segno:da+'_r'+i});
const RICORDI=[
 r('c01_sala',2,'c01_risalita','«E pensare che avevate rifiutato», dice. Lo trova molto divertente.'),
 r('c01_scale',2,'c01_risalita','Risalendo avete incontrato di nuovo l\'uomo senza ombra. Contava. Arrivato a voi ha saltato un numero, e ha finto di non vedervi. Anche lui.'),
 r('c01_cantine',1,'c02_ferri','La prima pagina ha la stessa data dell\'ultimo gancio, nelle cantine: tre giorni fa.'),
 r('c01_lampade',2,'c02_uscita','I lampioni di Haldrim si spengono al vostro passaggio, uno per volta. Adesso che non li aspettate più.'),
 r('c02_uscita',1,'c04_piazza','Un Cenere vi guarda e controlla un foglio. Accanto ai vostri nomi c\'è scritto: «a testa alta».'),
 r('c03_aldous',2,'c04_partenza','Aldous cammina in fondo. A Vessarak non gli avete rivolto la parola, e lui non ha mai smesso di tenervi la corda.'),
 r('c05_dopo',0,'c06_giorno','Del padiglione avete parlato, tutti, senza farvi sconti. Oggi si sente: nessuno abbassa la voce quando arriva un altro.'),
 r('c01_cantine',2,'c06_sonno','Nel sogno l\'eco delle cantine di Haldrim vi risponde ancora, con la sillaba in più. Adesso si capisce: è l\'inizio di un nome.'),
 r('c02_ultime',0,'c07_archivio','Tra i ripiani c\'è anche il nome della Maestra. Le due lettere in mezzo sono chiuse, come palpebre.'),
 r('c06_tela',2,'c07_arco','Tra una lettera e l\'altra c\'è un filo teso. È quello a cui avete voltato le spalle. Vi ha aspettati senza fretta.'),
 r('c02_ultime',2,'c08_lettura','«Qualcuno uscì senza guardare», dice la voce a un certo punto. Non è arrabbiata. Sta solo contando.'),
 r('c05_dopo',1,'c08_decisione','A Corvenne, sul ponte di legno, qualcuno disse un nome e nessuno chiese di chi fosse. Lo chiede Ilwen, adesso.'),
 r('c04_mappa',2,'c09_valle','Sulla vostra copia sbiadita della mappa di Ysmera, qui c\'è un punto solo. Le campane sono centinaia.'),
 r('c09_valle',1,'c10_dopo','«Nella cenere», vi aveva risposto quella donna senza voltarsi. «Dove devono essere.» Guardate dove mettete i piedi.'),
 r('c06_sonno',2,'c12_voci','Le voci contano. Novecentonovantanove. Mille. Sapete già chi è il milleunesimo.'),
 r('c10_piazza',2,'c13_cella','Ha gli stessi occhi dell\'uomo di Ymrath: aperti. E, come lui, non chiede niente.'),
 r('c12_riva',0,'c13_uscita','«Lo dico da tempo, e nessuno mi risponde.» Adesso sapete dove sono finite le risposte che la donna aspettava.'),
 r('c13_ingresso',0,'c14_racconto','Vi passate la lingua sulle labbra, dove i Noruuni vi hanno toccati. Il freddo è ancora lì. Per ascoltare, aiuta.'),
 r('c04_piazza',2,'c14_ceneri','Sette maschere, in piazza, ad Aldrenn. Questa è quella con il bordo spezzato. Ve la ricordavate.'),
 r('c14_violenza',1,'c14_uscita','Ilwen apre i pugni soltanto adesso. Nei palmi ha otto lune, piccole e rosse.'),
 r('c14_violenza',2,'c16_tavolo','«Avete promesso che il Concilio pagherà», dice. «Ho messo in conto anche quello.»'),
 r('c04_mappa',1,'c16_rivelazione','«Il Concilio. E un mercante.» Ysmera ve lo aveva detto davanti alla mappa, e si era fermata lì.'),
 r('c13_testimone',1,'c16_rivelazione','Il testimone lo aveva visto a Haldrim, sul tavolo, a leggere il registro. Adesso il registro ce l\'ha sotto il braccio.'),
 r('c15_sigillo',2,'c16_fine_atto','«Voi non avete chiesto niente», aggiunge. «Era l\'unica domanda a cui potevo rispondere.»'),
 r('c03_aldous',0,'c17_accampamento','Aldous controlla la corda della sera e vi mostra il taglio vecchio. «Quello che mi avevate chiesto», dice. «Regge ancora. Più di me.»'),
 r('c07_vigilia',2,'c17_notte','Ilwen conta all\'indietro, come a Dolmor. Questa volta, arrivata a zero, non ricomincia.'),
 r('c10_dopo',2,'c18_iscrizione','La cenere di Ymrath, in tasca, si è fatta pesante. Vicino a questo muro si scalda.'),
 r('c07_roccia',0,'c18_discesa','Sapete già che sarebbe tiepido. A Dolmor avevate appoggiato la mano alla parete, ed era questo.'),
 r('c08_pagina',0,'c18_decisione','«Ogni scheggia grigia è un morto che non ha potuto dirlo.» Quando la Maestra ve lo disse ne avevate una in mano.'),
 r('c17_pianura',2,'c19_citta','Davanti alle soglie ci sono scarpe, in fila. Fra le celle di Xhorneth avevate trovato le orme che andavano avanti senza.'),
 r('c03_notte',1,'c19_vael','«A Vessarak avete detto domani», aggiunge. «È domani.»'),
 r('c16_tavolo',2,'c20_bottega','«Qualcuno che non risponde al Concilio», aveva ammesso Maelis. Venn versa il tè, e non risponde a nessuno.'),
 r('c07_roccia',2,'c21_soglia','Il conto che avevate sentito nella roccia di Dolmor è arrivato qui prima di voi. È quasi finito.'),
 r('c18_decisione',2,'c21_ritmo','«Tenerlo addormentato con quello che abbiamo», aveva detto Ysmera. Quello che avete, adesso, sono le vostre voci.'),
 r('c17_alba',2,'c23_discesa','«Un corpo molto grande, che non sa ancora di essere sveglio.» Ysmera ve lo disse con la mano sulla roccia. Questo qui lo sa.'),
 r('c22_citta',1,'c23_discesa','Tutti i muri di Dhurgaal guardavano da questa parte. Adesso sapete che cosa guardavano.'),
 r('c19_citta',1,'c23_trono','Cercate sul pavimento i nomi raschiati dalle soglie di Aumeril. Ci sono. Qualcuno li aveva portati al sicuro.'),
 r('c23_fase_armi',2,'c23_dopo','Le armi che avevate posato sono in fila accanto alla porta, pulite. Nessuno di voi le ha messe lì.'),
 r('c20_bottega',0,'c24_maschera','Sulla lingua vi torna il sapore del tè di Aumeril. Lui se ne accorge. «Vi era piaciuto», dice.'),
 r('c20_bottega',1,'c24_maschera','«Nella mia bottega siete rimasti in piedi», dice. «Restateci. Tra poco vi servirà.»'),
 r('c01_anticipo',0,'c08_decisione','«Dalle cantine, poi dal Concilio, poi basta», aveva detto la lampionaia. Adesso sapete che cosa mancava alla frase.'),
 r('c01_lampade',0,'c09_sera','Il sacerdote, prima di andarsene, vi guarda i piedi, come la guardia davanti alla porta di Haldrim. Forse c\'è qualcuno che conta chi scende.'),
 r('c01_lampade',1,'c18_arco','«Più tardi chiudono», aveva detto senza voce la guardia di Haldrim. Forse non parlava della cantina.'),
 r('c01_scale',3,'c17_pianura','Su una sporgenza, sotto il ballatoio, c\'è una borsa. È quella che vi è scivolata nel pozzo di Haldrim. È arrivata prima di voi.'),
 r('c01_risalita',0,'c20_offerta','«La cassa l\'ho custodita», aggiunge. «Ve l\'avevo detto.»'),
 r('c01_risalita',1,'c03_notte','La borsa di Venn pesa ancora più di quanto dovrebbe. Avete contato le monete due volte: sono giuste.'),
 r('c01_travi',1,'c07_sanita','Vi torna in mente la moneta lanciata in fondo alla cantina di Haldrim. Anche allora, per un attimo, vi era sembrato di sapere il nome.'),
 r('c02_ferri',1,'c14_registro','Le domande le riconoscete: dove vanno i nomi, chi li brucia, chi li compra. Sul tavolo di Haldrim la risposta era sempre «non lo so».'),
 r('c02_diario',2,'c05_alba','«Lo scoprirete a vostre spese», aveva detto la Maestra. Maelis sa sempre quanto fa il conto.'),
 r('c02_uscita',0,'c16_mezzanotte','Sulle scale di Haldrim i Ceneri scrivevano anche chi vi lasciava uscire. Adesso sono venuti a chiudere la riga.'),
 r('c03_porto',1,'c19_vael','«La cassa, più tardi», vi aveva detto a Vessarak. La cassa ce l\'ha un altro. Allora vuole la porta.'),
 r('c03_taverna',3,'c04_partenza','Lungo il molo vi segue per un tratto la balla di stoffa della taverna. Respira piano. Forse vi ha presi in simpatia, forse ha di nuovo fame.'),
 r('c03_lumite',2,'c08_fine_atto','«So che brucia bene», aveva detto Vael della sua scheggia. Adesso sapete che cosa brucia, e stanotte nessuno accende il fuoco.'),
 r('c03_reti',1,'c04_portico','In fondo al portico tre donne aspettano i mariti. Lavoravano di notte, al magazzino delle reti.'),
 r('c04_palo',2,'c13_scena','Avete già abbassato gli occhi una volta, a Vessarak. Qui non c\'è una folla in cui tornare.'),
 r('c04_portico',3,'c19_incrinatura','Le formule di dogana imparate a Vessarak vi tornano alle labbra da sole. Davanti alla crepa suonano come preghiere.'),
 r('c04_mappa',0,'c15_rito','Fra i nomi che vi fanno dire ce ne sono tre che conoscete. Erano i punti in cui vi eravate riconosciuti, sulla mappa di Ysmera.'),
 r('c05_tazza',3,'c06_giorno','Nel frutteto i vostri mantelli sono appesi ai rami, in fila, lavati. Nessuno di voi ha voglia di andarli a prendere.'),
 r('c05_alba',2,'c16_mezzanotte','«A Corvenne siete usciti senza rispondere», dice. «Me lo sono segnato.»'),
 r('c06_tela',0,'c21_soglia','Tra le ossa c\'è un punto tiepido, che vibra. Lo riconoscete dalle dita: è il filo che avevate toccato nel sogno.'),
 r('c06_tela',3,'c11_notte','Qualcuno canticchia, per tenere sveglio chi fa la guardia. Al secondo verso si ferma. Il resto della canzone è rimasto nel sogno di Corvenne.'),
 r('c06_giorno',0,'c09_valle','Quando vi siete raccontati i sogni, a Corvenne, in quasi tutti c\'era l\'acqua alta. Era questa.'),
 r('c07_archivio',3,'c23_trono','Qualcuno di questi nomi lo avete girato verso il muro, a Dolmor, per salvarvi. Qui sono scritti a faccia in su.'),
 r('c07_arco',0,'c18_discesa','Il fremito che avevate sentito sotto le dita, toccando la scritta di Dolmor, veniva da qui.'),
 r('c07_arco',1,'c18_iscrizione','«Scriveva così chi non aveva più nessuno da avvisare», aveva detto Aldous a Dolmor. La Maestra, alla fine, ha avuto voi.'),
 r('c07_vigilia',1,'c12_voci','Una l\'avevate già sentita dormendo, a Dolmor, a mezza altezza. Adesso ha compagnia.'),
 r('c08_pagina',2,'c14_racconto','Ilwen vi prende il braccio, come a Dolmor. «Non si può smettere di sapere», dice. Questa volta trema anche la sua mano.'),
 r('c08_corpo',0,'c19_dopo','«Quattro anni, forse meno», aveva detto Ilwen a Dolmor. Guarda la crepa e rifà il conto a mezza voce. Questa volta non dice il risultato.'),
 r('c08_corpo',1,'c18_decisione','«Non c\'è modo di sapere quanto sia troppo», aveva letto la voce della Maestra. Adesso un modo c\'è: basta guardare giù.'),
 r('c08_corpo',2,'c17_notte','La città di pietra si muove come l\'inchiostro sull\'ultima pagina del diario: appena, lungo i bordi.'),
 r('c09_valle',2,'c11_palafitte','Lui vi guarda le scarpe. La cenere di Ymrath è ancora lì, e qui la sanno riconoscere.'),
 r('c09_cappella',2,'c10_piazza','Tra la folla c\'è il sacerdote della cappella, quello con cui non avete voluto parlare. Vi fa posto accanto a sé.'),
 r('c09_cappella',3,'c21_ritmo','Qualcuno di voi batte con le nocche tre colpi e una pausa, il ritmo delle campane di Ymrath. Quello che sta sotto, per un attimo, perde il conto.'),
 r('c09_guarigione',1,'c20_prezzo','A Ymrath avevate chiesto chi ricordasse il volto che mancava, e nessuno aveva risposto. Ilwen quel silenzio lo ha contato.'),
 r('c09_sera',2,'c10_scelta','«Venite, se volete capire», vi aveva detto il sacerdote. Adesso avete capito.'),
 r('c10_piazza',0,'c16_scena','A Ymrath hanno messo sul rogo uno che aveva venduto un nome solo. A Venn i Ceneri fanno strada.'),
 r('c10_dopo',1,'c12_riva','La cenere di Ymrath, sul viso, non era venuta via con niente. Adesso non c\'è più. Nessuno di voi ricorda di essersi lavato.'),
 r('c10_sera',1,'c20_scelta','«Ogni scelta ha un nome in lumite», vi avevano detto a Ymrath. «Il suo, o il vostro.» Non era un modo di dire.'),
 r('c11_stigma',2,'c17_pianura','«Succede a chi guarda giù», vi avevano detto a Selvane. Qui, per non guardare giù, tocca guardare quel cielo.'),
 r('c11_stigma',3,'c12_tempio','In alto, alla bocca della galleria, c\'è una lampada ferma. Tilmar vi fa luce fin dove può. Non gli trema più la mano.'),
 r('c11_cura',1,'c12_scelta','«Ci sono altre vie», aveva detto il Selvano con la fiala. «Peggiori.» Questa è nera, liscia, e sta in una mano.'),
 r('c12_voci',2,'c17_accampamento','«Le voci del tempio io le sentivo già», dice Aldous al fuoco. «Le mie sono undici. Le conosco per nome.»'),
 r('c13_ingresso',1,'c14_ceneri','Uno di loro, prima di sparire, allarga le dita verso di voi. È il cenno dell\'ingresso: siete ospiti. Vale ancora.'),
 r('c14_registro',3,'c15_uscita','«Qualcuno, laggiù, ha riferito dove andavate», aggiunge. Una delle cose che avevate raccontato a Karth era vera.'),
 r('c14_uscita',2,'c16_fine_atto','Sul primo gradino Ilwen ricomincia a contare, come fuori da Noruun. Arriva a duecento, e questa volta continua.'),
 r('c15_caverna',1,'c21_cancello','«Aspettiamo voi, da un\'eternità», vi avevano detto i Thessali. Anche l\'arco, a quanto pare.'),
 r('c16_tavolo',0,'c22_archivio','«Anche questo è nel conto», aveva detto Maelis delle torture. Qui i conti sono di pietra, e la lista dei servi è sempre la più lunga.'),
 r('c17_accampamento',0,'c23_dopo','A Xhorneth Ilwen contava i battiti: più lenti di una marea. Adesso, tra uno e l\'altro, si fa in tempo ad avere paura.'),
 r('c17_accampamento',1,'c21_dopo','«Ilwen ha le sue mani», vi aveva detto di sua moglie, davanti al fuoco. Adesso non ricorda né l\'una né l\'altra.'),
 r('c17_accampamento',3,'c18_arco','Da lontano, tra le celle, arriva il rumore di un ceppo che cade. Vorgul ha finito di contare.'),
 r('c18_iscrizione',2,'c18_decisione','L\'iscrizione sul pilastro non avevate voluto leggerla. Aldous sì. Ve la ripete adesso, parola per parola.'),
 r('c18_iscrizione',3,'c22_parete','Il segno di ruggine che portate al polso c\'è anche nella pietra: lo hanno quelli che versano.'),
 r('c19_incrinatura',1,'c22_sera','«A noi manca poco», aveva detto Ilwen sul bordo della crepa. È un conto che non ha sbagliato.'),
 r('c19_incrinatura',2,'c22_citta','La crepa di Aumeril vi osservava senza seguirvi. Qui lo fanno le fontane.'),
 r('c20_offerta',1,'c24_nome','In bottega, quando avevate chiesto chi dovesse pagare, aveva sorriso a ognuno in modo diverso. Adesso non sorride a nessuno.'),
 r('c20_offerta',3,'c24_scontro_mente','Nella sua lista c\'è un nome che non è mai esistito: quello che avevate pensato tutti insieme, in bottega. Ci si ferma sopra, e per un attimo perde il filo.'),
 r('c21_soglia',2,'c21_cancello','Sulla soglia le avevate lasciato la guida, e lei non aveva esitato. Adesso capite che cosa aveva deciso.'),
 r('c21_ritmo',2,'c24_nome','«So come si chiude», aveva detto Ilwen. Lo aveva letto nel registro di Venn. C\'era scritto anche questo.'),
 r('c22_sera',0,'c23_fase_nomi','«Anche il corpo ha un nome, e nessuno lo ricorda», aveva detto Ysmera accanto al fuoco. «Cominciate dagli altri», dice adesso.'),
 r('c22_sera',2,'c24_fine','Vi torna in mente la storia di mare che raccontava Aldous. Finiva con qualcuno che tornava a casa.'),
 r('c24_maschera',1,'c24_fine','«Potete ancora sorprendermi», aveva detto. Dal fondo della sala, questa volta, nessuno batte le mani.')];

/* Aggiunge segni, frasi e scelte alle scene pronte: dopo le identità, prima delle abilità. */
function conIndole(scene){
 const segni={},frasi={},piu={};
 for(const x of RICORDI){(segni[x.da]=segni[x.da]||{})[x.i]=x.segno;(frasi[x.scena]=frasi[x.scena]||[]).push({req:{segno:x.segno},testo:x.testo})}
 for(const x of FRASI)for(const k of Object.keys(MODI))(frasi[x.scena]=frasi[x.scena]||[]).push({req:{indole:k},testo:x[k]});
 for(const x of SCELTE)piu[x.scena]=x;
 const con=(e,g)=>e?{...e,segni:[...(e.segni||[]),g]}:e;
 return scene.map(sc=>{const g=segni[sc.id],fr=frasi[sc.id],x=piu[sc.id];if(!g&&!fr&&!x)return sc;const n={...sc};
  if(x){const b=(sc.scelte[x.come]||{}).ok||{},ok={testo:x.testo,xp:b.xp||0,vai:b.vai};
   if(b.segno)ok.segno=b.segno;if(b.segni)ok.segni=b.segni.slice();
   if(b.scontro&&x.vita)Object.assign(ok,{scontro:b.scontro.slice(),variante:{...(b.variante||{}),vita:((b.variante||{}).vita||1)*x.vita}});
   else if(b.scontro)ok.evitato={scontro:b.scontro.slice(),...(b.variante?{variante:{...b.variante}}:{})};
   n.scelte=[...sc.scelte,{t:x.t,vai:ok.vai,prova:null,req:{indole:x.indole},ok}]}
  if(g)n.scelte=n.scelte.map((o,i)=>g[i]?{...o,ok:con(o.ok,g[i])}:o);
  if(fr)n.seguiti=[...(sc.seguiti||[]),...fr];return n});
}
const SQ_INDOLE_V2={MODI,FRASI,SCELTE,RICORDI,modoDi,segna,dominante,conIndole};
if(node)module.exports=SQ_INDOLE_V2;else root.SQ_INDOLE_V2=SQ_INDOLE_V2;
})(typeof globalThis!=='undefined'?globalThis:this);
