/* Baratro — storia degli strati 6–11 (capitoli c13–c18). Dati puri, caricati dopo storia2. */
(function(){
const ok=(testo,fx,vai)=>Object.assign({testo,vai},fx||{});
const ch=(t,testo,vai,fx,extra)=>Object.assign({t,ok:ok(testo,fx,vai)},extra||{});
const pr=(t,stat,cd,okT,koT,vai,fxOk,fxKo,extra)=>Object.assign({t,prova:{stat,cd},ok:ok(okT,fxOk,vai),ko:ok(koT,fxKo,vai)},extra||{});
const sc=(id,titolo,vis,testo,scelte)=>({id,titolo,vis,testo,scelte});
const cap=(id,atto,strato,titolo,sinossi,apertura,k1,k2,boss,chiusura)=>({id,atto,strato,titolo,sinossi,apertura,stanze:5,chiave:[{dopo:2,scena:k1},{dopo:4,scena:k2}],boss,chiusura,missione:null});

const capitoli=[
 cap('c13',7,6,'La Sordina','Sotto il Coro non c\'è fondo. C\'è un silenzio che si mangia i suoni.','c13_silenzio','c13_gesti','c13_mastro','sordinato','c13_voce'),
 cap('c14',7,7,'Il Ribasso','L\'acqua nera sale dal basso. Qui le vite si pesano e si ribassano.','c14_acqua','c14_bilancia','c14_radici',null,'c14_riva'),
 cap('c15',8,8,'L\'Ergastolo','I condannati a vita non sono mai usciti. Alcuni portano il vostro stesso nome.','c15_ceppi','c15_cella','c15_guardiano',null,'c15_chiave'),
 cap('c16',8,9,'La Matricola','Un registro enorme. Ogni nome che cade viene scritto, e ciò che è scritto non può essere cancellato.','c16_registro','c16_scrivano_ombra','c16_penna','scrivano_matricola','c16_cancellatura'),
 cap('c17',9,10,'Il Kaiadas','Il pozzo dove venivano gettati. Si scende con le ossa di chi è caduto prima.','c17_orlo','c17_gettati','c17_ossario',null,'c17_fondo'),
 cap('c18',9,11,'Il Baratro','Un uomo solo non può chiamare un nome. Un milione di bocche sì.','c18_soglia','c18_voci','c18_appello_prima','l_appello','c18_lettura')
];

const scene=[
 /* ---- ponte: i finali del Coro non sono la fine ---- */
 sc('c12_ponte','Non è finita','pozzo','Per un momento credete che sia finita. Poi la lumite sotto i piedi si incrina, e dalla crepa sale un freddo che il Coro non aveva. Le voci del Coro tacciono tutte insieme, come bestie che sentono arrivare qualcosa di più grande. Più in basso, qualcuno sta leggendo un elenco. Il primo nome è il vostro.',[
  ch('Scendete nella crepa','Il Coro vi lascia passare senza una parola. Aveva paura anche lui.','fine_capitolo',{xp:60,eco:1}),
  ch('Tornate un momento a Orlo','Orlo è uguale a prima. Siete voi che non lo siete più. Poi tornate alla crepa.','fine_capitolo',{xp:40})]),
 /* ---- c13 La Sordina ---- */
 sc('c13_silenzio','Il silenzio','nebbia','Scendete oltre il Coro. I passi smettono di fare rumore. Parlate e le parole cadono dalla bocca come sassi in un pozzo asciutto. Le lanterne ardono senza sibilo. Qualcuno ha spento il mondo.',[
  ch('Comunicate a gesti, uno alla volta','Vi toccate le spalle, vi indicate la strada. Funziona, finché nessuno ha fretta.','c13_silenzio_2',{xp:20}),
  pr('Cercate di gridare più forte del silenzio','MEN',14,'La voce vi esce intera, un istante. Poi viene inghiottita, ma i passi vi hanno sentito.','Vi si strappa la gola. Il silenzio ha il sapore del sangue.','c13_silenzio_2',{xp:25},{hp:-4,eco:1}),
  ch('Ascoltate quello che c\'è sotto il silenzio','Un battito. Troppo regolare. Non è vostro.','c13_silenzio_2',{eco:1,xp:15},{req:{gilda:'smoccolatore'}})]),
 sc('c13_silenzio_2','Chi ha spento il rumore','occhio','Sulle pareti, tracce di dita. Qualcuno ha scritto parole che nessuno potrà mai leggere ad alta voce: erano parole d\'addio. Sotto, un sordinato, in ginocchio, con la bocca cucita con filo di lumite.',[
  ch('Tagliate il filo','Vi stringe la mano. Non ha più la lingua. Vi indica un punto, più avanti.','continua',{xp:30,png:{id:'nessa',rel:1}}),
  ch('Lo lasciate stare','Il filo vibra quando passate. Qualcosa lo ha sentito.','continua',{eco:1})]),
 sc('c13_gesti','Le mani','lanterna','Trovate una sala di mani incise nella roccia, centinaia, ognuna in un gesto diverso. Dice la tradizione dei Sordinati: la mano parla quando la bocca è stata tolta. Una mano è libera e vi indica la strada giusta.',[
  pr('Leggete i gesti','MEN',14,'Impari un alfabeto in un respiro. Ora potete parlare, a modo vostro.','I gesti si confondono. Vi sentite ciechi in una sala piena di luce.','continua',{xp:30,segno:'alfabeto_mani'},{eco:1}),
  ch('Copiate una mano sul vostro palmo','Nel palmo resta un\'impronta calda. Vi seguirà.','continua',{xp:15,lumite:30})]),
 sc('c13_mastro','Il Mastro del Silenzio','maschera','Al centro della sala c\'è un uomo con una cuffia di cuoio sulle orecchie e una lama di vetro in mano. Taglia le lingue a chiunque entri. Ha tolto la sua per primo. Vi guarda, e non ha bisogno di sentire.',[
  ch('Affrontatelo','Alza la lama. Il silenzio si stringe.','continua',{xp:20,eco:1}),
  ch('Offrite la vostra voce in cambio del passaggio','Annuisce. Quando parlerete di nuovo, sarete diversi.','continua',{eco:2,xp:40,segno:'voce_venduta'},{req:{gilda:'laudese'}})]),
 sc('c13_voce','Una voce sola','coro','Il Mastro cade. Il silenzio si apre un attimo: dall\'alto una voce, lontanissima, dice il nome di uno di voi. Poi il rumore torna, di colpo. Fa male come l\'aria in un polmone sporco.',[
  ch('Rispondete','Rispondete a un nome che non è il vostro. La voce tace, soddisfatta.','fine_capitolo',{xp:50,eco:1}),
  ch('Fingete di non aver sentito','Ma lo sentirete ancora. La prossima volta sarà più vicino.','fine_capitolo',{xp:40})]),
 /* ---- c14 Il Ribasso ---- */
 sc('c14_acqua','L\'acqua nera','acqua','L\'acqua sale dalle caviglie al petto senza fretta. È calda, e porta lumite sciolta come sale. Sotto la superficie, galleggiano corpi con la faccia in giù. Una corda tesa taglia l\'oscurità: l\'unico modo per non annegare.',[
  pr('Attraversate aggrappati alla corda','FOR',14,'Le mani bruciano ma la corda tiene. Passate.','La corda cede. L\'acqua vi trascina un po\' prima di restituirvi.','c14_acqua_2',{xp:25},{hp:-5,eco:1}),
  ch('Nuotate sotto i corpi','Li toccate. Alcuni hanno ancora le monete in bocca.','c14_acqua_2',{lumite:60,eco:1},{req:{razza:'caighi'}})]),
 sc('c14_acqua_2','La riva del primo ribasso','porta','Una piattaforma di legno marcio. Su un cartello, scritte con la cenere: PREZZO PER LA RISALITA. Sotto, una tariffa, in nomi. Il tuo è già lì, con una cifra.',[
  ch('Leggete la cifra','Un numero stupido, preciso. Qualcuno ha pesato la vostra vita.','continua',{xp:20,eco:1}),
  ch('Cancellate il vostro nome','La cenere si rifà da sola. Ma stavolta con una riga in più.','continua',{xp:10,lumite:25})]),
 sc('c14_bilancia','La bilancia','moneta','Una bilancia grande come una barca. Su un piatto, lumite; sull\'altro, un uomo senza gambe. Il suo peso è esatto. «Un secondo piatto per voi», dice. «Il ribasso è equo: ciò che dai, ti torna».',[
  ch('Mettete un oggetto sul piatto','Il piatto scende. L\'uomo sorride con tutte le teste mancanti.','continua',{lumite:-30,xp:35}),
  pr('Truccate la bilancia','AGI',15,'Un filo di sabbia nero. Nessuno se ne accorge.','Il piatto si inclina. L\'uomo ride.','continua',{lumite:120,xp:20},{hp:-5}),
  ch('Salite voi sulla bilancia','Pesate poco. Lui lo trova interessante.','continua',{eco:1,xp:40},{req:{gilda:'fondachiere'}})]),
 sc('c14_radici','Le radici','radici','Dal soffitto pendono radici nere e lucide. Si muovono quando respirate. Alcune hanno mani. Qualcuna vi sfiora i capelli con attenzione quasi tenera.',[
  ch('Lasciate che vi tocchino','Sentite un nome. Non il vostro. È caldo, come uno che vi chiama da dietro la porta.','continua',{eco:1,xp:30}),
  ch('Tagliate le radici','Sanguinano. Un grido sale lontano, dal sopra, da dove venite.','continua',{xp:25,hp:-3})]),
 sc('c14_riva','La riva del Ribasso','lumite','Raggiungete una riva di fango duro. Alle spalle l\'acqua si richiude. Un secchio, una corda: dall\'alto qualcuno butta giù un messaggio avvolto nello straccio.',[
  ch('Leggete il messaggio','«Scendete. Non fermatevi. Orlo vi sta dimenticando.» Non c\'è firma.','fine_capitolo',{xp:45}),
  ch('Bruciate il messaggio','Chiunque l\'abbia scritto ora lo sa.','fine_capitolo',{xp:30,lumite:40})]),
 /* ---- c15 L'Ergastolo ---- */
 sc('c15_ceppi','I ceppi','ossa','Una galleria infinita. Ogni dieci passi, un ceppo di ferro che regge un uomo vivo per le caviglie. Non si lamentano. Quando passate, voltano la testa insieme, di un solo millimetro.',[
  ch('Liberate il più vicino','Cade in ginocchio. Non vi ringrazia. Dice solo: «Sono il numero quattordici».','c15_ceppi_2',{xp:30,png:{id:'bruno',rel:1}}),
  ch('Passate senza guardare','Sentite le catene tirare dietro di voi.','c15_ceppi_2',{eco:1,xp:15})]),
 sc('c15_ceppi_2','Il numero quattordici','volto','Vi segue come un cane. Poi inizia a parlare, con voce piatta: «Qui si è condannati per sempre. L\'ergastolo non si sconta, si abita. Ho ucciso mio padre. O era mio figlio. Non ricordo più».',[
  ch('Ascoltatelo','Vi racconta la lista dei morti. È lunga, e comincia con persone che conoscete.','continua',{eco:1,xp:30}),
  ch('Lo fate tacere','Obbedisce. Ma ha ancora gli occhi aperti.','continua',{xp:15})]),
 sc('c15_cella','La cella col vostro nome','porta','Una cella a porta aperta. Sul muro, inciso a mano, il nome di uno di voi, con la data di domani. Dentro, un giaciglio ancora caldo.',[
  pr('Entrate a toccare il giaciglio','MEN',14,'Sentite una vita intera in un istante. È una vita tranquilla. Fa più male così.','Il giaciglio vi trattiene. Uscite a fatica.','continua',{xp:40,eco:1},{hp:-4,eco:2}),
  ch('Cancellate la data','Il muro la rifà. Ma più lontano.','continua',{xp:20})]),
 sc('c15_guardiano','Il Guardiano dei ceppi','maschera','Il guardiano è un uomo enorme, incatenato a se stesso. Ha tutte le chiavi addosso e nessuna è la sua. «Non esiste uscita», dice. «Solo cambio di cella».',[
  ch('Combattete','Le catene si tendono come corde d\'arco.','continua',{xp:30}),
  ch('Cercate di rubare una chiave','Le tintinna tutte insieme. Vi accorgete che sta ridendo.','continua',{xp:25,lumite:50},{req:{gilda:'cordaio'}})]),
 sc('c15_chiave','La chiave senza serratura','corda','Dal corpo del Guardiano cade una chiave nera, leggerissima. Non apre niente che conosciate. Ma pesa come un\'ammissione.',[
  ch('La tenete','La chiave diventa calda quando dite il vostro nome.','fine_capitolo',{xp:50,segno:'chiave_ergastolo'}),
  ch('La gettate nel buio','Non cade. Resta ferma a mezz\'aria per un istante, poi svanisce.','fine_capitolo',{xp:40})]),
 /* ---- c16 La Matricola ---- */
 sc('c16_registro','Il Registro','lettera','Una sala senza pareti. Solo scaffali di registri, fino al soffitto, fino al buio. Un\'ombra con una penna scrive senza posa. Ogni riga è un nome. Ogni nome è già barrato.',[
  ch('Cercate il vostro nome','Lo trovate subito. È scritto con inchiostro fresco, e la riga non è ancora barrata.','c16_registro_2',{xp:35,eco:1}),
  ch('Cercate un nome che conoscete','Adelasia è lì. Gnese pure. E Giobatta, con una crocetta accanto.','c16_registro_2',{xp:30,eco:1})]),
 sc('c16_registro_2','Ciò che è scritto','occhio','Ogni riga ha una data. Le date più antiche sono sbiadite. Le più recenti sono ancora umide. L\'ultima riga di ogni pagina ha sempre una data uguale: oggi.',[
  ch('Strappate una pagina','Sentite un lamento lungo. Ma la pagina è vostra.','continua',{xp:25,lumite:40}),
  ch('Lasciate tutto com\'è','Le righe si muovono appena, come bestie addormentate.','continua',{xp:15})]),
 sc('c16_scrivano_ombra','L\'ombra con la penna','maschera','L\'ombra smette di scrivere. Non ha viso. Alza la penna e punta il pennino verso di voi. «Siete in ritardo», dice. «Vi ho già scritti. Tutti».',[
  pr('Rispondete alla sua domanda','MEN',15,'«Chi vi ha mandato?» — «Nessuno». Lo scrivano esita, per la prima volta.','Non trovate le parole. La penna si avvicina.','continua',{xp:40},{eco:2,hp:-4}),
  ch('Gli porgete il vostro nome','Lo scrive con cura. Ora è suo.','continua',{xp:20,eco:1})]),
 sc('c16_penna','La penna di lumite','lumite','Una penna lunga come un braccio, pesante, calda. È l\'oggetto che sceglie chi viene scritto e chi no. Tutti i nomi passano di qui. Nessuno ha mai pensato di prenderla.',[
  ch('La prendete','Pesa quanto una promessa. Capite quanti nomi potete scrivere.','continua',{xp:40,eco:1,segno:'penna_presa'}),
  ch('La lasciate dov\'è','Una penna così non dovrebbe esistere in mano a nessuno.','continua',{xp:30})]),
 sc('c16_cancellatura','Una riga sola','corda','Lo Scrivano cade. Dal registro si solleva una pagina sola, bianca, pulita. È l\'unica pagina senza nome in tutta la Matricola. «Per l\'ultimo», sembra dire il silenzio.',[
  ch('La riempite col vostro nome','Il vostro nome si scrive da solo. È tranquillo, ora.','fine_capitolo',{xp:50,eco:1,segno:'nome_scritto'}),
  ch('Strappate la pagina','Il registro intero trema, poi si calma. Quel nome non esisterà mai.','fine_capitolo',{xp:50,segno:'pagina_strappata'})]),
 /* ---- c17 Il Kaiadas ---- */
 sc('c17_orlo','L\'orlo del pozzo','pozzo','Un buco nel mondo. Dall\'orlo non si vede il fondo, né la luce. Un lungo scivolo di ossa spinge giù. Qui venivano gettati i condannati prima che esistesse la Calata. Qui ancora cadono, nel buio, e nessuno li sente toccare terra.',[
  ch('Scendete sulle ossa','Scricchiolano sotto i piedi. Alcune sono ancora tiepide.','c17_orlo_2',{xp:25,eco:1}),
  pr('Calatevi a corda lungo la parete','AGI',15,'La corda scorre. Avete le mani nere ma intere.','La corda si sfila. Cadete per un tratto, poi vi riprendete.','c17_orlo_2',{xp:30},{hp:-6})]),
 sc('c17_orlo_2','I primi gettati','ossa','Su un ripiano, tre scheletri seduti, uno accanto all\'altro, la schiena contro la roccia. Ognuno ha in grembo un piatto di legno con un nome inciso. Uno è il vostro.',[
  ch('Leggete il piatto','Una data, una firma. Non vi riguardano. Ma vi somigliano.','continua',{xp:30,eco:1}),
  ch('Lasciate un oggetto sul piatto','Chi è seduto lì non ha più nome. Ma l\'oggetto brilla.','continua',{xp:20,eco:-1,lumite:-20})]),
 sc('c17_gettati','Gettati','volto','Dal buio escono sagome magre. Hanno la pelle liscia come cera e le braccia troppo lunghe per cadere. Non attaccano. Aspettano, in cerchio, che qualcuno li saluti.',[
  ch('Salutate','Vi rispondono con voce di bambino, poi di vecchio. Vi lasciano passare.','continua',{xp:35,eco:1}),
  ch('Estraete l\'arma','Il cerchio si stringe. Le braccia lunghe si alzano.','continua',{xp:20})]),
 sc('c17_ossario','L\'ossario','ossa','Una montagna di ossa che si muove da sola, come un grande animale dormiente. Ogni tanto una mano sale in superficie e ci ricade. È il modo in cui il pozzo respira.',[
  pr('Attraversate senza svegliarlo','AGI',15,'Passate in punta di piedi. Non vi guarda nemmeno.','Un osso scatta. Il mucchio si solleva.','continua',{xp:35},{hp:-6,eco:1}),
  ch('Cercate tra le ossa','Sotto, una lanterna di lumite ancora accesa. Non appartiene a nessuno.','continua',{lumite:100,eco:1,xp:20})]),
 sc('c17_fondo','Il fondo che non c\'è','nebbia','Cadete ancora un tratto, poi toccate qualcosa di molle, caldo e vivo. Non è il fondo. Sopra di voi, per la prima volta, le campane suonano: tutte insieme, all\'unisono, a un tono basso. Vi chiamano per nome, uno per uno.',[
  ch('Rispondete alle campane','Il suono scende in profondità. Ora sanno dove siete.','fine_capitolo',{xp:50,eco:1}),
  ch('Vi tappate le orecchie','Ma il nome arriva comunque. Dall\'interno.','fine_capitolo',{xp:40,eco:1})]),
 /* ---- c18 Il Baratro ---- */
 sc('c18_soglia','La soglia','porta','Una porta senza muro. Una soglia nel vuoto, con un solo gradino di lumite. Dall\'altra parte, il buio ha una forma: è una bocca aperta grande come una città. Sentite tutti i nomi, sussurrati, in fila.',[
  ch('Varcate la soglia','Il gradino è caldo. Non vi accorgete che non c\'è più la porta.','c18_soglia_2',{xp:40,eco:1}),
  ch('Aspettate gli altri','Contate i volti. Siete tutti. Poi entrate insieme.','c18_soglia_2',{xp:30})]),
 sc('c18_soglia_2','La Chiamata','coro','Il buio parla. Non una voce: un coro di mille voci, tutte vostre. «Ben arrivati. Vi aspettavamo dal primo giorno». Alle loro spalle, intravedete i volti di tutti i condannati che hanno scelto di non salire.',[
  ch('Chiedete chi siano','«Siamo l\'elenco. Siamo ciò che resta quando nessuno viene più chiamato».','continua',{xp:40}),
  ch('Cercate Giobatta tra le voci','Una sola voce risponde, riconoscibile: «Scusa».','continua',{xp:40,png:{id:'bruno',rel:1}},{req:{segno:'bruno_salvo'}})]),
 sc('c18_voci','Le voci','volto','Nel buio camminano figure semplici, con la faccia coperta da una pagina. Leggono ad alta voce i nomi, uno dopo l\'altro, senza mai sbagliare. Non c\'è rancore. Solo la meticolosità di chi non ha altro da fare.',[
  ch('Ascoltate la lista','Dopo un po\' sentite il vostro nome. Non fa paura. Fa solo un enorme sollievo.','continua',{xp:35,eco:1}),
  ch('Tappate la bocca a un lettore','Si ferma. Ma gli altri continuano, più forti.','continua',{xp:25})]),
 sc('c18_appello_prima','Prima dell\'Appello','specchio','Davanti a voi si apre una sala vuota. Al centro, un leggio con un libro aperto. Il libro è fatto di pagine di pelle. Il vostro nome è già scritto in cima.',[
  ch('Chiudete il libro','Pesa come il mondo. Ma si chiude.','continua',{xp:40,eco:1}),
  ch('Lo leggete','Leggere ad alta voce il proprio nome è un atto di una violenza strana. Qualcosa si muove, in fondo.','continua',{xp:45,eco:2})]),
 sc('c18_lettura','L\'ultima lettura','coro','L\'Appello cade. Le mille bocche si ritirano, una dopo l\'altra, e rimane una voce sola, la vostra. Davanti a voi, il libro. Una penna. Una candela. Nessuno vi dice cosa fare.',[
  ch('Rispondete all\'Appello','Dite il vostro nome. Qualcosa, da qualche parte, si spegne con dolcezza.','baratro_risposta',{xp:100}),
  ch('Chiamate voi i nomi','Leggete la lista dal principio. Non finirà mai, ma non importa: finalmente c\'è qualcuno che ascolta.','baratro_chiamata',{xp:100,eco:1}),
  ch('Spegnete la candela','Il Baratro si chiude come un occhio stanco. Non c\'è più nessuno da chiamare.','baratro_spento',{xp:100},{req:{segno:'pagina_strappata'}})]),
 /* ---- finali ---- */
 sc('baratro_risposta','Risposta','campana','Il vostro nome esce dalla bocca come un\'espirazione. Il coro risponde, sottovoce, con tutti i nomi che avevate paura di perdere. Salite lentamente, verso Orlo, con le lanterne spente e il cuore leggero. Alle vostre spalle, le campane suonano un\'ultima volta.',[
  ch('Risalite','Ma le campane non smetteranno mai.','fine_campagna',{xp:150})]),
 sc('baratro_chiamata','Chiamata','coro','Leggete. Lentamente, poi più forte, poi con tutto il fiato. Uno dopo l\'altro, i nomi si staccano dal buio e prendono la forma di chi li portava. Alla fine, siete voi quelli che restano: la voce che chiama, per sempre, quelli che non sono saliti.',[
  ch('Continuate a leggere','Non è una condanna. È un compito.','fine_campagna',{xp:150})]),
 sc('baratro_spento','Silenzio','nebbia','La candela si spegne con un sibilo breve. Il libro si richiude. Le voci, una a una, si fanno più basse, poi tacciono. Il Baratro non vi chiama più. Nessun altro, mai più, verrà chiamato giù.',[
  ch('Risalite nel silenzio','Orlo non saprà mai cosa avete fatto. Va bene così.','fine_campagna',{xp:150})])
];
globalThis.SQ_STORIA3={capitoli,scene};
})();
