/* Il Baratro v2 — Eventi casuali (tre per strato fino allo strato 10; l'ultimo ne ha uno). */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';

  const EVENTI_V2 = [
    {
      id: 'v2_ev00_cantine', titolo: 'La cassa dei Ceneri', vis: 'corda', strati: [0], peso: 2,
      testo: 'Un carrello rotto blocca la rampa sotto le cantine di Aldrenn. Due lanternieri con il sigillo dei Ceneri rovistano tra fiale di lumite spente e un registro bagnato.',
      scelte: [
        { t: 'Recuperate le fiale sane prima che rientri la pattuglia', prova: { stat: 'AGI', cd: 11, abilita: 'rapidita_mano' },
          ok: { testo: 'Sfilate tre fiale integre e sparite nel corridoio di scarico senza far rumore.', lumite: 25, xp: 15, vai: 'continua' },
          ko: { testo: 'Una cassa cede sotto il piede. Un ferro vi graffia il fianco prima che possiate scivolare giù.', hp: -4, vai: 'continua' } },
        { t: 'Sfogliate il registro e annotate i nomi cancellati',
          ok: { testo: 'Tra le righe lavate con l\'aceto restano tre sigle degli Eredi di Marr. Nessuno vi ha visti.', xp: 20, vai: 'continua' } }
      ]
    },
    {
      id: 'v2_ev01_dogana', titolo: 'Il sigillo di cera calda', vis: 'lama', strati: [1], peso: 2,
      testo: 'Alla barriera della dogana sotterranea una bilancia d\'ottone oscilla da sola. Sul piatto più basso giace un sacchetto di lumite; sull\'altro un dente umano legato con filo rosso.',
      scelte: [
        { t: 'Prendete il sacchetto sostituendolo con un sasso dello stesso peso', prova: { stat: 'AGI', cd: 12, abilita: 'rapidita_mano' },
          ok: { testo: 'Il braccio della bilancia non trema. Intascate la lumite e proseguite oltre il cancello.', lumite: 35, xp: 15, vai: 'continua' },
          ko: { testo: 'Il piatto cade di colpo. Una serratura scatta nella parete e una scheggia di ferro vi ferisce la mano.', hp: -5, vai: 'continua' } },
        { t: 'Lasciate intatta la bilancia e superate la sbarra in silenzio',
          ok: { testo: 'Passate oltre senza toccare nulla. Dietro di voi il metallo continua a cigolare piano.', xp: 15, vai: 'continua' } }
      ]
    },
    {
      id: 'v2_ev02_serre', titolo: 'Radici sotto la pietra', vis: 'ossa', strati: [2], peso: 2,
      testo: 'Una parete di radici bianche chiude la galleria. Tra le fibre pende la bisaccia di un tracciatore di Eld, ancora chiusa con una fibbia di rame.',
      scelte: [
        { t: 'Tagliate le radici per prendere la bisaccia', prova: { stat: 'FOR', cd: 12, abilita: 'natura' },
          ok: { testo: 'La linfa fredda sporca le lame, ma recuperate bende pulite e un pugno di lumite.', hp: 6, lumite: 20, xp: 20, vai: 'continua' },
          ko: { testo: 'Le fibre si tendono di scatto e vi strappano la pelle dei polsi prima di cedere.', hp: -6, vai: 'continua' } },
        { t: 'Bruciate un lembo di radice con la lanterna',
          ok: { testo: 'Il fumo sa di ferro bagnato. Il passaggio si apre, ma l\'odore resta nei polmoni.', eco: 1, xp: 15, vai: 'continua' } }
      ]
    },
    {
      id: 'v2_ev03_nebbia', titolo: 'Lanterna senza braccio', vis: 'pozzo', strati: [3], peso: 2,
      testo: 'Nel vapore denso una lanterna dei Lanternieri di Karn dondola a mezz\'aria, appesa a una fune che sale nel vuoto. Sotto di essa, tre elmi vuoti sono allineati sul bordo.',
      scelte: [
        { t: 'Tirate la fune per vedere cosa c\'è in cima', prova: { stat: 'FOR', cd: 13, abilita: 'atletica' },
          ok: { testo: 'La corda cede di colpo e fa cadere un borsello di cuoio con monete di lumite e una mappa parziale.', lumite: 40, xp: 20, vai: 'continua' },
          ko: { testo: 'Qualcosa strattona dall\'alto. La corda vi scortica i palmi prima di spezzarsi.', hp: -6, eco: 1, vai: 'continua' } },
        { t: 'Spegnete la lanterna e aggirate il bordo al buio',
          ok: { testo: 'Rimanete rasenti alla roccia finché il cigolio della fune non sparisce alle spalle.', xp: 20, vai: 'continua' } }
      ]
    },
    {
      id: 'v2_ev04_campana', titolo: 'Il battaglio fermo', vis: 'corda', strati: [4], peso: 2,
      testo: 'Una campana di bronzo incrinata pende in mezzo alla sala. Un mercenario delle Lame d\'Ossidiana siede sotto il bordo, tenendo fermo il battaglio con entrambe le mani.',
      scelte: [
        { t: 'Aiutatelo a legare il battaglio con una fune', prova: { stat: 'FOR', cd: 13, abilita: 'atletica' },
          ok: { testo: 'Il bronzo resta muto. Il mercenario lascia cadere una borsa di lumite ai vostri piedi e si allontana.', lumite: 45, xp: 25, vai: 'continua' },
          ko: { testo: 'Il metallo vibra contro la spalla. Il rintocco basso vi entra nelle tempie.', eco: 2, hp: -4, vai: 'continua' } },
        { t: 'Passate lungo il muro senza avvicinarvi',
          ok: { testo: 'Il mercenario non alza lo sguardo. Raggiungete la scala opposta senza svegliare la sala.', xp: 20, vai: 'continua' } }
      ]
    },
    {
      id: 'v2_ev05_binari', titolo: 'Il carrello fermo', vis: 'lama', strati: [5], peso: 2,
      testo: 'Un carrello da miniera è fermo sui binari in pendenza, bloccato solo da un cuneo di legno marcio. Dentro brillano schegge di lumite grezza accanto a un piccone spezzato.',
      scelte: [
        { t: 'Svuotate il carico prima che il cuneo ceda', prova: { stat: 'AGI', cd: 13, abilita: 'acrobazia' },
          ok: { testo: 'Raccogliete le schegge migliori un attimo prima che il legno si spacchi e il carrello sparisca giù.', lumite: 50, xp: 25, vai: 'continua' },
          ko: { testo: 'Il carrello parte di colpo. Una ruota vi colpisce lo stinco mentre saltate di lato.', hp: -7, vai: 'continua' } },
        { t: 'Togliete il cuneo e lasciate che il carrello pulisca la galleria sotto',
          ok: { testo: 'Il boato risuona a lungo. Quando scendete, il passaggio è sgombro.', xp: 25, vai: 'continua' } }
      ]
    },
    {
      id: 'v2_ev06_maschere', titolo: 'Il tavolo delle maschere', vis: 'ossa', strati: [6], peso: 2,
      testo: 'Sette maschere di gesso sono posate su una lastra di ardesia. Una di esse porta inciso sul retro il nome di uno di voi, scritto con grafia fresca.',
      scelte: [
        { t: 'Spezzate la maschera con il nome', prova: { stat: 'MEN', cd: 14, abilita: 'religione' },
          ok: { testo: 'Il gesso si sbriciola in polvere secca. La pressione dietro gli occhi cala subito.', eco: -1, xp: 30, vai: 'continua' },
          ko: { testo: 'La maschera si spacca, ma il nome resta inciso nella polvere come se qualcuno lo ripetesse piano.', eco: 2, vai: 'continua' } },
        { t: 'Rovesciate tutte le maschere e proseguite',
          ok: { testo: 'Nessuna fa rumore cadendo sul tappeto di cenere. Riprendete la discesa.', xp: 25, vai: 'continua' } }
      ]
    },
    {
      id: 'v2_ev07_acqua', titolo: 'La chiatta dei Nyrrhi', vis: 'pozzo', strati: [7], peso: 2,
      testo: 'Una chiatta piatta galleggia sull\'acqua ferma del bacino. A prua, un barcaiolo dei Nyrrhi tende un remo d\'ottone senza parlare.',
      scelte: [
        { t: 'Pagate il passaggio con la lumite',
          ok: { testo: 'Il remo sfiora l\'acqua senza fare schiuma. Arrivate all\'altra riva asciutti e interi.', lumite: -30, hp: 8, xp: 30, vai: 'continua' } },
        { t: 'Guadate lungo la sporgenza di pietra', prova: { stat: 'FOR', cd: 14, abilita: 'sopravvivenza' },
          ok: { testo: 'L\'acqua gelida arriva al ginocchio, ma tenete la presa sulla roccia e risparmiate le monete.', xp: 35, vai: 'continua' },
          ko: { testo: 'Il fondo cede sotto uno stivale. Uscite intirizziti e con le mani tagliate dai gusci.', hp: -8, vai: 'continua' } }
      ]
    },
    {
      id: 'v2_ev08_celle', titolo: 'La chiave di ferro dolce', vis: 'corda', strati: [8], peso: 2,
      testo: 'Una fila di celle aperte si affaccia sul ballatoio. Dentro l\'ultima cella, una chiave di ferro è appesa a un chiodo sopra un bacile d\'acqua nera.',
      scelte: [
        { t: 'Prendete la chiave e aprite il forziere in fondo al corridoio', prova: { stat: 'AGI', cd: 14, abilita: 'furtivita' },
          ok: { testo: 'La serratura scatta pulita. Trovate lumite raffinata e bende sigillate.', lumite: 60, hp: 6, xp: 30, vai: 'continua' },
          ko: { testo: 'La molla interna scatta. Uno spillo arrugginito vi punge il pollice.', hp: -8, vai: 'continua' } },
        { t: 'Lasciate chiusi sia la cella sia il forziere',
          ok: { testo: 'Superate il ballatoio senza disturbare le catene appese al soffitto.', xp: 25, vai: 'continua' } }
      ]
    },
    {
      id: 'v2_ev09_archivio', titolo: 'Il timbro d\'osso', vis: 'lama', strati: [9], peso: 2,
      testo: 'Su un leggio di pietra sono aperti i fogli di un registro mai visto in superficie. Le ultime pagine portano date che non sono ancora arrivate.',
      scelte: [
        { t: 'Leggete la pagina con la data di domani', prova: { stat: 'MEN', cd: 15, abilita: 'indagare' },
          ok: { testo: 'Riconoscete il passaggio di una trappola più avanti e vi segnate il percorso sicuro.', xp: 40, vai: 'continua' },
          ko: { testo: 'Le righe descrivono la vostra postura esatta in questo istante. Chiudete il libro con le mani fredde.', eco: 2, xp: 20, vai: 'continua' } },
        { t: 'Strappate le pagine bianche e chiudete il leggio',
          ok: { testo: 'La carta si strappa come pelle secca. Nessun rumore risponde dal corridoio.', xp: 30, vai: 'continua' } }
      ]
    },
    {
      id: 'v2_ev10_ossa', titolo: 'La sedia di pietra', vis: 'ossa', strati: [10], peso: 2,
      testo: 'Al centro della navata siede un\'armatura vuota su uno scranno di pietra liscia. Sul grembo tiene una lanterna spenta con il vetro integro.',
      scelte: [
        { t: 'Accendete la lanterna con una scheggia di lumite', prova: { stat: 'MEN', cd: 15, abilita: 'arcano' },
          ok: { testo: 'La luce fredda rivela una nicchia nascosta con provviste e lumite pura.', lumite: 70, hp: 8, xp: 40, vai: 'continua' },
          ko: { testo: 'La fiamma proietta un\'ombra in più sul pavimento. Spegnete subito il vetro.', eco: 2, vai: 'continua' } },
        { t: 'Aggirate lo scranno senza toccare l\'armatura',
          ok: { testo: 'I vostri passi restano l\'unico suono sotto la volta.', xp: 35, vai: 'continua' } }
      ]
    },
    {
      id: 'v2_ev11_fondo', titolo: 'La voce nella roccia', vis: 'pozzo', strati: [11], peso: 2,
      testo: 'Le pareti di basalto vibrano a intervalli regolari, come un respiro lento. Lungo la fessura principale brillano vene di cristallo sottili quanto aghi.',
      scelte: [
        { t: 'Ascoltate il ritmo per capire quando attraversare la fessura', prova: { stat: 'MEN', cd: 16, abilita: 'percezione' },
          ok: { testo: 'Cogliete la pausa tra due vibrazioni e attraversate illesi con la mente salda.', eco: -1, xp: 50, vai: 'continua' },
          ko: { testo: 'Il ritmo vi entra nei denti e vi fa perdere l\'equilibrio contro il basalto.', hp: -9, eco: 2, vai: 'continua' } },
        { t: 'Attraversate di corsa coprendovi le orecchie',
          ok: { testo: 'Raggiungete la soglia opposta col fiato corto ma ancora tutti insieme.', hp: -4, xp: 35, vai: 'continua' } }
      ]
    }
  ];

  /* Seconda mano: altri due eventi per strato. Scritti corti: o(testo, effetti). */
  const o = (testo, fx) => ({ testo, vai: 'continua', ...fx });
  const ev = (id, strato, titolo, vis, testo, scelte) => ({ id, titolo, vis, strati: [strato], peso: 2, testo, scelte });
  const pr = (stat, cd, abilita) => ({ stat, cd, abilita });
  EVENTI_V2.push(
    ev('v2_ev00_oste', 0, 'L\'ultima cantina', 'lanterna',
      'L\'ultima cantina prima delle scale serve ancora da bere. L\'oste non vi guarda in faccia: guarda quanti siete, e mette sul banco un bicchiere in più. «Per quello che non torna», spiega. «Si paga adesso.»', [
        { t: 'Pagate il giro e brindate a chi manca', ok: o('Bevete in silenzio. Il bicchiere in più, quando lo riguardate, è vuoto. L\'oste vi riempie le borracce senza chiedere altro.', { lumite: -10, hp: 6, eco: -2, tutti: 1 }) },
        { t: 'Rovesciate il bicchiere in più', ok: o('L\'oste asciuga con calma. «Allora tornate tutti», dice. Sembra dispiaciuto per qualcuno.', { xp: 20, tutti: 1 }) },
        { t: 'Chiedetegli chi non è tornato ieri', prova: pr('MEN', 12, 'persuasione'), ok: o('«Quattro, con una cassa.» Vi mostra quello che hanno lasciato in pegno, e ve lo cede a metà prezzo: tanto.', { oggetto: 'caso', xp: 15 }), ko: o('«Nessuno», dice. Dietro di lui, sul muro, ci sono quattro tacche ancora bianche.', { eco: 1 }) }]),
    ev('v2_ev00_bambola', 0, 'La carrucola ferma', 'corda',
      'Una carrucola da carico è bloccata a metà pozzo. Nella cesta, sotto un telo, qualcosa pesa quanto un uomo e respira come un uomo. Il cartellino dice: «Merce. Non aprire. Non parlare.»', [
        { t: 'Sbloccate la carrucola e tiratelo su', prova: pr('FOR', 12, 'atletica'), ok: o('È un contabile con la bocca cucita da poco. Tagliate il filo. La prima cosa che dice è una cifra: quello che valeva. Ve ne lascia un decimo.', { lumite: 30, xp: 30, tutti: 1 }), ko: o('La fune scorre troppo in fretta. La cesta scende, e il respiro con lei. Vi restano i palmi bruciati.', { hp: -4, eco: 1 }) },
        { t: 'Leggete il cartellino ad alta voce', ok: o('Da sotto il telo una voce ripete l\'ultima parola. Poi la carrucola riparte da sola, verso il basso, con ordine.', { eco: 1, xp: 25, tutti: 1 }) },
        { t: 'Non è affar vostro: scendete', ok: o('Obbedite al cartellino. Per tre rampe camminate tutti un po\' più in fretta.', { eco: 1 }) }]),
    ev('v2_ev01_nebbia', 1, 'La barca che aspetta', 'acqua',
      'Alla banchina di Vessarak c\'è una barca legata con un nodo che si può sciogliere da una parte sola. A bordo nessuno, ma il remo è bagnato. Sulla panca c\'è posto per tutti voi, contati.', [
        { t: 'Salite e lasciatevi portare', ok: o('La barca gira attorno al molo e vi scarica trenta passi più avanti, dietro il posto di guardia. Quando scendete, la panca ha un posto in meno.', { eco: 2, xp: 40, tutti: 1 }) },
        { t: 'Calmatela con la voce, poi sciogliete il nodo', prova: pr('MEN', 12, 'addestrare_animali'), ok: o('Se ne va controcorrente, offesa. Sotto dov\'era legata, tra i pali, c\'è una sacca impermeabile.', { oggetto: 'caso', lumite: 20 }), ko: o('Il nodo si stringe sul vostro polso, come una stretta di mano data troppo a lungo.', { hp: -5 }) },
        { t: 'Cercate chi remava', ok: o('È sotto il molo, aggrappato, e non è solo un barcaiolo. Vi salta addosso con tutta la rete.', { scontro: ['marchak'], variante: { nemiciInMeno: 1, vita: 0.8, testo: 'È uscito allo scoperto: lo avete visto per primi.' } }) }]),
    ev('v2_ev01_vedova', 1, 'Il banco delle lettere', 'lettera',
      'Una donna scrive lettere per chi non sa scrivere. La fila è lunga e nessuno parla, perché tutte le lettere sono per gente che è scesa. «Voi che scendete», dice, «potreste consegnarne qualcuna.» Il mazzo è alto un palmo.', [
        { t: 'Prendete tutte le lettere', ok: o('Pesano. Più in basso, in posti dove nessuno viveva più, vi capiterà di trovare una cassetta della posta, e di sapere cosa farne.', { xp: 35, eco: -2, tutti: 1, segno: 'ev_lettere' }) },
        { t: 'Fatevene scrivere una', ok: o('Dettate poche righe. Lei non chiede a chi mandarla. La mette in cima al mazzo, dove stanno le risposte.', { lumite: -10, eco: -3, tutti: 1 }) },
        { t: 'Leggetene una a caso', prova: pr('MEN', 12, 'indagare'), ok: o('Tra due righe d\'amore c\'è un disegno: una scorciatoia, un nascondiglio, una data. Chi l\'ha dettata non parlava solo alla moglie.', { lumite: 45, xp: 20 }), ko: o('È indirizzata a uno di voi. La calligrafia è della donna. La data è di domani.', { eco: 2 }) }]),
    ev('v2_ev02_orto', 2, 'L\'orto dei Corvenne', 'radici',
      'Qualcuno coltiva denti. File ordinate, terra smossa, un cartello per varietà. Un giardiniere molto vecchio vi fa segno di camminare sulle assi. «Mordono solo se li si calpesta», dice. «Come tutti.»', [
        { t: 'Aiutatelo a innaffiare', ok: o('Lavorate fino all\'imbrunire, se quaggiù c\'è un imbrunire. Vi paga in radici da infuso, amare, che fanno dormire senza sogni.', { hp: 8, eco: -2, tutti: 1 }) },
        { t: 'Prendete un germoglio', prova: pr('AGI', 13, 'furtivita'), ok: o('È un molare, ancora tenero. Al mercato di chi colleziona queste cose vale una settimana di viveri.', { lumite: 55 }), ko: o('Il cartello diceva la verità. Mordono.', { hp: -7 }) },
        { t: 'Chiedetegli di chi erano', ok: o('Li nomina tutti, fila per fila, con affetto. Arriva a una fila vuota. «Questa la tengo da parte», dice, e vi sorride a bocca chiusa.', { eco: 2, xp: 60, tutti: 1 }) }]),
    ev('v2_ev02_sposa', 2, 'La festa finita', 'radici',
      'Una tavolata di nozze nel mezzo della serra. I piatti sono pieni, le sedie anche: i rami hanno preso il posto degli invitati uno per uno, e ne hanno imparato la posa. A capotavola la sposa ha ancora gli occhi.', [
        { t: 'Tagliatele i rami dal viso', prova: pr('MEN', 13, 'medicina'), ok: o('Piano, una fibra alla volta. «Quando arriva lo sposo?», chiede. Glielo dite. Lei annuisce, e chiude gli occhi da sola.', { eco: -2, xp: 60, tutti: 1 }), ko: o('Il ramo era lei. Lo capite quando smette di guardarvi.', { eco: 3, xp: 30, tutti: 1 }) },
        { t: 'Raccogliete i regali', ok: o('Sono ancora incartati. Argento, lino, un coltello buono. Un biglietto: «Per tutto quello che crescerà».', { lumite: 40, oggetto: 'caso', eco: 1 }) },
        { t: 'Date fuoco alla tavola', ok: o('Prende subito. Alcuni invitati si alzano.', { scontro: ['isvar'], variante: { nemiciInMeno: 1, vita: 0.7, testo: 'Bruciano già: sono più deboli.' } }) }]),
    ev('v2_ev03_corda', 3, 'La cordata di sotto', 'corda',
      'Dal bordo vedete un\'altra compagnia che scende, legata a una corda come la vostra. Stesso numero. Stesso passo. Quando vi fermate, si fermano. Quando alzate una mano, uno di loro ci pensa un attimo, e poi la alza.', [
        { t: 'Calate un sacco di viveri', ok: o('Lo prendono. Dopo un poco la corda si tende: hanno mandato su qualcosa. È il vostro sacco, con dentro viveri diversi, e più buoni.', { hp: 8, xp: 40, tutti: 1 }) },
        { t: 'Gridate un avvertimento', prova: pr('MEN', 13, 'percezione'), ok: o('«Attenti a destra!» Si spostano. La parete, a destra, crolla. Un istante dopo capite, e vi spostate anche voi.', { xp: 80, tutti: 1 }), ko: o('La voce torna su con un ritardo sbagliato, e dice una cosa diversa.', { eco: 2, tutti: 1 }) },
        { t: 'Tagliate la loro corda', ok: o('Il coltello entra. Uno di voi, dietro, perde l\'appoggio e resta appeso per le mani. Lo tirate su. Nessuno guarda di sotto.', { hp: -5, eco: 2, xp: 40, tutti: 1 }) }]),
    ev('v2_ev03_dormienti', 3, 'I dormienti', 'nebbia',
      'Venti persone dormono in cerchio, testa contro testa, con la bocca aperta e la nebbia che entra ed esce a tempo. Una coperta è vuota e ancora tiepida. Accanto, un paio di stivali della misura giusta per uno di voi.', [
        { t: 'Svegliatene uno', prova: pr('MEN', 13, 'intuizione'), ok: o('Scegliete quello che respira fuori tempo. Si alza, vi stringe le mani, e comincia a svegliare gli altri. Ha una moglie, ricorda. Aveva una moglie.', { xp: 80, eco: -1, tutti: 1 }), ko: o('Aprite gli occhi voi. Siete sdraiati, testa contro testa. Quanto tempo è passato lo dice la barba di chi ce l\'ha.', { hp: -4, eco: 3, tutti: 1 }) },
        { t: 'Dormite un\'ora con loro', ok: o('È il sonno migliore da quando siete scesi. Al risveglio nessuno ricorda chi ha avuto l\'idea.', { hp: 14, eco: 2, tutti: 1 }) },
        { t: 'Prendete gli stivali e andate', ok: o('Sono comodi. Per tutto il giorno vanno un po\' dove vogliono loro, e non sbagliano.', { oggetto: 'caso', xp: 30 }) }]),
    ev('v2_ev04_bilancia', 4, 'Il santo in saldo', 'consiglio',
      'Un venditore di reliquie ha steso il panno su una passerella, tra due campanili. «Dita di San Brond», dice. Ne ha quattordici. «Il santo era generoso.» Da sotto il panno, una quindicesima bussa piano sulla pietra.', [
        { t: 'Compratele tutte e calatele in acqua', ok: o('Quattordici tonfi piccoli. Al quindicesimo il venditore si toglie il cappello, e vi restituisce metà dei soldi senza sapere perché.', { lumite: -30, eco: -4, xp: 70, tutti: 1 }) },
        { t: 'Smascheratelo davanti ai fedeli', prova: pr('MEN', 14, 'religione'), ok: o('«San Brond morì senza mani», dite. È vero. Lo sapevano tutti, e nessuno lo aveva detto. I fedeli si dividono il banco e ve ne lasciano una parte.', { lumite: 80, xp: 60 }), ko: o('I fedeli vi ascoltano, poi ascoltano lui. Lui ha la voce più bella.', { hp: -8, eco: 1 }) },
        { t: 'Rispondete ai colpi sotto il panno', ok: o('Due colpi. Due colpi. Tre. Tre. Il venditore raccoglie tutto e scappa. Il dito resta, e indica un\'asse smossa.', { oggetto: 'raro', eco: 2 }) }]),
    ev('v2_ev04_candele', 4, 'Una candela a testa', 'fuoco',
      'Una cappella senza porta. Sull\'altare c\'è una candela spenta per ognuno di voi, e più in là, in ordine, i mozziconi di chi è passato prima. Alcuni si sono consumati fino in fondo. Molti sono stati soffiati via a metà.', [
        { t: 'Accendetele e pregate Santa Ilvane', prova: pr('MEN', 13, 'religione'), ok: o('Le fiamme stanno dritte, tutte. Qualcuno, che non vedete, tira un sospiro di sollievo.', { hp: 10, eco: -3, tutti: 1 }), ko: o('Una si piega verso la porta, come se qualcuno fosse appena entrato. O uscito.', { eco: 2, tutti: 1 }) },
        { t: 'Portatele via spente', ok: o('Cera buona, stoppini nuovi. Finché restano spente, vi dite, nessuno può soffiarle.', { oggetto: 'caso', xp: 50 }) },
        { t: 'Riaccendete quelle degli altri', ok: o('Trenta mozziconi. Bruciano pochi minuti, ma tutti insieme, e per pochi minuti la cappella è piena.', { eco: -2, xp: 90, tutti: 1 }) }]),
    ev('v2_ev05_palafitta', 5, 'La casa in affitto', 'acqua',
      'Una baracca da minatori con il cartello «Libera». Letti rifatti, minestra sul fuoco, sei paia di zoccoli bagnati in fila sulla soglia. Tutti gli zoccoli hanno le punte rivolte verso l\'interno.', [
        { t: 'Mangiate e dormite: il cartello dice libera', ok: o('Dormite benissimo. Al mattino gli zoccoli sono sette paia, e i vostri vestiti sono stati lavati. Piegati, anche.', { hp: 16, eco: 2, tutti: 1 }) },
        { t: 'Girate gli zoccoli verso l\'uscita', prova: pr('MEN', 13, 'intuizione'), ok: o('Uno alla volta, piano. Dal pavimento viene il rumore di sei persone che, finalmente, se ne vanno. Hanno lasciato l\'affitto sul tavolo.', { lumite: 90, xp: 80, tutti: 1 }), ko: o('Al terzo paio l\'acqua sotto le assi si alza in piedi.', { scontro: ['vesk'], variante: { nemiciInMeno: 1 } }) },
        { t: 'Dormite in un carrello', ok: o('Una notte umida e scomoda. A mezzanotte la baracca spegne la luce, si alza sulle zampe, e cambia posto.', { eco: 1, xp: 90, tutti: 1 }) }]),
    ev('v2_ev05_rete', 5, 'Quello che c\'era nella rete', 'acqua',
      'Tre minatori Selvani, con l\'acqua della galleria alle ginocchia, tengono per i bordi una rete e discutono. Dentro c\'è un uomo-pesce giovane, con un orecchino d\'argento, che discute anche lui. Il punto, a quanto capite, è chi abbia pescato chi.', [
        { t: 'Fate da giudici', prova: pr('MEN', 14, 'intuizione'), ok: o('Sentenza: nessuno ha pescato nessuno, la rete è di tutti. Applaudono, perfino lui. Vi pagano il disturbo con un\'affumicata e un orecchino.', { lumite: 70, hp: 8, xp: 70 }), ko: o('Sentenza impopolare. Finite in acqua tutti, e la rete resta vuota.', { hp: -8, xp: 40 }) },
        { t: 'Tagliate la rete', ok: o('Ringrazia con un inchino, e poi vi morde. Un morso piccolo, dice con le mani: è così che si ricorda di qualcuno.', { hp: -4, xp: 110, eco: -1, tutti: 1 }) },
        { t: 'Comprate la rete, con quello che c\'è dentro', ok: o('Appena fuori vista lo lasciate andare. Vi indica un punto dell\'acqua, tre bracciate più in là. Sul fondo c\'è una cassa.', { lumite: -40, oggetto: 'raro' }) }]),
    ev('v2_ev06_silenzio', 6, 'Il pedaggio di Noruun', 'coro',
      'Un vecchio Noruuno siede di traverso nel passaggio con una ciotola davanti. Non vuole soldi. Indica la vostra bocca, poi la ciotola. Dentro ci sono parole, scritte su strisce di carta: ognuno ne ha lasciata una che non dirà più.', [
        { t: 'Lasciate la parola «casa»', ok: o('Passate. La mancanza si sente solo la sera, quando qualcuno comincia una frase e la finisce con un gesto.', { eco: 2, xp: 160, tutti: 1 }) },
        { t: 'Lasciate la parola «paura»', prova: pr('MEN', 14, 'inganno'), ok: o('Il vecchio la legge, e vi legge in faccia. Decide di crederci. Per un po\' ci credete anche voi.', { eco: -3, xp: 90, tutti: 1 }), ko: o('Il vecchio scuote la testa e ve la rende. Era troppo pesante per la ciotola.', { eco: 2, xp: 50, tutti: 1 }) },
        { t: 'Prendete una parola dalla ciotola', ok: o('C\'è scritto un nome. Appena lo pensate, una nicchia si apre: dentro c\'è ciò che il proprietario di quella parola non ha più saputo chiedere.', { oggetto: 'raro', eco: 2 }) }]),
    ev('v2_ev06_teschi', 6, 'Il corridoio in ascolto', 'ossa',
      'Teschi alle pareti, dal pavimento alla volta, e a ognuno hanno riempito le orecchie di cera. Tutti tranne uno, in basso, piccolo. Quando ci passate davanti, si gira.', [
        { t: 'Raccontategli come va lassù', ok: o('Vi sedete per terra e parlate di mercati, di pioggia, di una canzone. Quando avete finito si volta contro il muro, contento.', { eco: -3, xp: 100, tutti: 1 }) },
        { t: 'Chiedetegli chi è passato', prova: pr('MEN', 14, 'percezione'), ok: o('Batte i denti: quattro, pausa, uno. Quattro guardie, un capo, il corridoio largo. Prendete quello stretto.', { xp: 170, tutti: 1 }), ko: o('Batte i denti. Ci mettete un po\' a capire che sta contando voi.', { eco: 2, tutti: 1 }) },
        { t: 'Tappategli le orecchie', ok: o('La cera è ancora morbida. Adesso il corridoio non sente niente. Un sollievo, per tutti e due.', { eco: 1, xp: 90 }) }]),
    ev('v2_ev07_marea', 7, 'La marea dei doni', 'acqua',
      'La marea di Thessalor porta a riva oggetti e li allinea per grandezza. Un pettine, un\'ancora, un letto. Ogni tanto si ferma, come a controllare, e ne rimette uno a posto. In fondo alla fila c\'è uno spazio vuoto, a misura di persona.', [
        { t: 'Prendete qualcosa e lasciate qualcosa', ok: o('Lasciate una fibbia. La marea la gira da una parte, dall\'altra, e la trova di suo gusto. Lo scambio vi conviene.', { oggetto: 'raro', lumite: -20 }) },
        { t: 'Sdraiatevi nello spazio vuoto', prova: pr('MEN', 15, 'intuizione'), ok: o('L\'acqua vi arriva al mento, vi conta le dita, vi rimette i capelli in ordine. Poi si ritira. Non eravate voi, il pezzo che mancava. È quasi un\'offesa.', { hp: 18, eco: -2, xp: 120 }), ko: o('L\'acqua decide che andate bene. Vi tirano fuori in tre, per le caviglie.', { hp: -14, eco: 2 }) },
        { t: 'Disfate la fila', ok: o('Calciate il letto, l\'ancora, il pettine. La marea resta ferma un momento. Poi si offende.', { scontro: ['tuul'], variante: { nemiciInMeno: 1, testo: 'La marea è uscita di corsa, senza mettersi in ordine.' } }) }]),
    ev('v2_ev07_novizio', 7, 'Il novizio', 'consiglio',
      'Un novizio dei Thessali piange dietro una colonna con il rasoio in mano. Stasera deve dare un dito al mare, e non riesce a scegliere quale. «Il pollice no», ragiona, tirando su col naso. «L\'indice mi serve. Voi quale dareste?»', [
        { t: 'Dategli i soldi per scappare', ok: o('Conta le monete con tutte e dieci le dita, piano, come se le salutasse. Poi corre. Nella fretta vi lascia la chiave della sagrestia.', { lumite: -40, oggetto: 'raro', eco: -1 }) },
        { t: 'Insegnategli a fingere', prova: pr('MEN', 14, 'inganno'), ok: o('Un pezzo di radice, un po\' di sangue di gallina, un urlo provato tre volte. Il mare, dicono, quella sera non si è lamentato.', { xp: 190, tutti: 1 }), ko: o('L\'urlo non convince nessuno. Il novizio si volta verso di voi, capisce che è tardi, e abbassa il rasoio.', { eco: 3, xp: 80, tutti: 1 }) },
        { t: 'Ditegli il mignolo', ok: o('Vi ringrazia. Era il consiglio che cercava. Si allontana guardandosi la mano, già più leggera.', { eco: 2, xp: 60, tutti: 1 }) }]),
    ev('v2_ev08_stella', 8, 'La stella caduta corta', 'fuoco',
      'Una delle stelle sbagliate di Xhorneth è caduta su un ballatoio, a un tiro di sasso. È grande come una testa, tiepida, e ha un lato che non riuscite a guardare. Qualcosa, in alto, sta contando le altre.', [
        { t: 'Rilanciatela in cielo', prova: pr('FOR', 15, 'atletica'), ok: o('In tre, a braccia tese, al tre. Sale, sale, e si incastra. Un po\' storta. In alto il conto riprende, soddisfatto.', { xp: 260, eco: -2, tutti: 1 }), ko: o('Ricade. Si crepa. Dalla crepa esce, per un istante, il rumore di dentro.', { hp: -12, eco: 2, tutti: 1 }) },
        { t: 'Staccatene un pezzo', ok: o('Si stacca come pane. Pesa come lumite, vale come lumite. Di notte, nella borsa, cerca di tornare in alto.', { lumite: 160, eco: 2 }) },
        { t: 'Copritela con un mantello e zitti', ok: o('Il conto, in alto, arriva alla fine. Ricomincia. Arriva alla fine. Voi intanto siete già lontani.', { eco: 1, xp: 170, tutti: 1 }) }]),
    ev('v2_ev08_posta', 8, 'La cassetta della posta', 'lettera',
      'In mezzo a un corridoio di celle c\'è una cassetta della posta di Aldrenn, verde, con lo stemma. La fessura è lucida: qualcuno la usa. Dentro si sentono fogli che si spostano per fare posto.', [
        { t: 'Consegnate le lettere di Vessarak', req: { segno: 'ev_lettere' }, ok: o('Una alla volta. Ogni volta, dall\'altra parte, una mano le prende con delicatezza. L\'ultima vi viene restituita: è una risposta, ed è per tutti voi.', { eco: -6, xp: 350, hp: 10, tutti: 1 }) },
        { t: 'Infilateci la mano', prova: pr('AGI', 15, 'rapidita_mano'), ok: o('Afferrate un pacco e tirate prima che l\'altro tiri. È legato con spago buono. Non è indirizzato a nessuno.', { oggetto: 'raro', xp: 120 }), ko: o('Vi stringono la mano. A lungo. Quando ve la rendono è fredda, e ha un timbro sul dorso.', { hp: -10, eco: 2 }) },
        { t: 'Lasciate un biglietto: «Siamo ancora vivi»', ok: o('La cassetta lo inghiotte. Dopo dieci passi vi arriva alle spalle un rumore di fogli. Potrebbe essere un applauso.', { eco: -2, xp: 130, tutti: 1 }) }]),
    ev('v2_ev09_sportello', 9, 'Lo sportello', 'consiglio',
      'Ad Aumeril è rimasto aperto uno sportello solo. L\'impiegato non ha più gli occhi, ma ha il timbro. «Oggetti smarriti o reclami?», chiede. Dietro di lui lo scaffale va avanti fino a dove arriva la luce, e poi si sente che va avanti ancora.', [
        { t: 'Oggetti smarriti', ok: o('Torna dopo molto tempo con una scatola. Dentro c\'è una cosa che uno di voi aveva perso da bambino. E sotto, per scusarsi del ritardo, qualcos\'altro.', { oggetto: 'raro', eco: -2 }) },
        { t: 'Reclami', prova: pr('MEN', 15, 'persuasione'), ok: o('Reclamate per la città, per i debiti, per il cielo. L\'impiegato timbra tutto. «Accolto», dice, e sembra sorpreso anche lui.', { lumite: 180, xp: 180, tutti: 1 }), ko: o('«Respinto.» Il timbro vi arriva sulla mano. Ci vorranno giorni perché vada via, e il primo a leggerlo ride.', { hp: -10, eco: 1 }) },
        { t: 'Chiedete a che ora chiude', ok: o('L\'impiegato alza la testa. Nessuno glielo aveva mai chiesto. Posa il timbro, abbassa la serranda, e per la prima volta la strada è silenziosa.', { eco: -3, xp: 220, tutti: 1 }) }]),
    ev('v2_ev09_ombre', 9, 'La piazza degli arrivi', 'specchio',
      'Sulla pietra nera della piazza ci sono delle ombre senza nessuno sopra. Fanno la spesa, si salutano, una insegna a un\'altra ad andare in bicicletta. Le vostre, appena entrate in piazza, si staccano e vanno a curiosare.', [
        { t: 'Aspettate che tornino da sole', ok: o('Ci mettono un\'ora. Tornano con il passo leggero, e una porta un pacchetto. Non vi dicono dove sono state.', { eco: 1, xp: 180, oggetto: 'caso', tutti: 1 }) },
        { t: 'Inseguitele', prova: pr('AGI', 15, 'acrobazia'), ok: o('Le riprendete per il bordo, una alla volta, tra le bancarelle. Nella confusione l\'ombra di un cambiavalute vi lascia cadere la borsa.', { lumite: 170, xp: 120, tutti: 1 }), ko: o('Ne riprendete una che non è vostra. Ci vuole un po\' per accorgersene, e un po\' di più per farsela cambiare.', { hp: -8, eco: 3, tutti: 1 }) },
        { t: 'Accendete tutte le lanterne', ok: o('Luce piena. Le ombre della piazza spariscono di colpo. Le vostre tornano di corsa, spaventate, e per tutto il giorno vi stanno attaccate ai piedi.', { eco: 2, xp: 150, tutti: 1 }) }]),
    ev('v2_ev10_coppa', 10, 'Le vasche vuote', 'ossa',
      'Vasche d\'argento, grandi come stanze, vuote e lucidate. Un servo di Dhurgaal ne pulisce una con un panno. Non ha faccia, ma ha la schiena di chi pulisce da sempre. Quando vi vede smette, e aspetta l\'ordine.', [
        { t: 'Prendete un panno e aiutatelo', ok: o('Lavora più piano, per starvi accanto. A metà vasca comincia a tremare. Ci mettete un poco a capire che ride.', { eco: -4, xp: 260, tutti: 1 }) },
        { t: 'Chiedetegli cosa c\'era dentro', prova: pr('MEN', 15, 'storia'), ok: o('Ve lo mostra: per un istante la vasca è piena, e siete voi quelli che la riempiono. Da allora riconoscete le porte che conviene non aprire.', { xp: 380, eco: 1, tutti: 1 }), ko: o('Ve lo mostra troppo bene.', { eco: 4, xp: 160, tutti: 1 }) },
        { t: 'Ordinategli di portarvi l\'argento', ok: o('Obbedisce subito. È la cosa che sa fare. Prima di porgervelo, lo lucida un\'ultima volta.', { lumite: 200, eco: 3 }) }]),
    ev('v2_ev10_gettati', 10, 'Quelli che cadono ancora', 'pozzo',
      'Nel pozzo centrale di Dhurgaal c\'è gente che cade. Cadono da così tanto tempo che hanno imparato a conversare. Uno vi passa davanti, educato: «Scusate, sapete se manca molto?». Tornerà a passare fra poco. Il pozzo, a quanto pare, è rotondo.', [
        { t: 'Tendetegli una mano al prossimo giro', prova: pr('FOR', 15, 'atletica'), ok: o('Pesa quanto trecento anni. Poi pesa quanto un uomo. Si siede sul bordo, tocca la pietra, e non riesce a smettere di toccarla.', { xp: 420, eco: -2, tutti: 1 }), ko: o('Vi sfiora le dita. «Sarà per la prossima», dice, già lontano. Lo dice per voi.', { hp: -8, eco: 1, xp: 160, tutti: 1 }) },
        { t: 'Mentitegli: «Ci siete quasi»', ok: o('«Ah, meno male.» La notizia fa il giro del pozzo. Per un po\', dal fondo, si sente cantare.', { eco: 1, xp: 220, tutti: 1 }) },
        { t: 'Chiedetegli di svuotare le tasche', ok: o('«Con piacere, mi pesano.» Una pioggia di monete, chiavi, un fermaglio. Al giro dopo passa di nuovo e vi saluta con la mano.', { lumite: 150, oggetto: 'caso', eco: 1 }) }])
  );

  if (isNode) module.exports = EVENTI_V2;
  else root.SQ_EVENTI_V2 = EVENTI_V2;
})(typeof globalThis !== 'undefined' ? globalThis : this);
