/* Il Baratro v2 — Eventi casuali canonici (12, uno per strato 0-11). */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';

  const EVENTI_V2 = [
    {
      id: 'v2_ev00_cantine', titolo: 'La cassa dei Ceneri', vis: 'corda', strati: [0], peso: 2,
      testo: 'Un carrello rotto blocca la rampa sotto le cantine di Aldrenn. Due lanternieri con il sigillo dei Ceneri rovistano tra fiale di lumite spente e un registro bagnato.',
      scelte: [
        { t: 'Recuperate le fiale sane prima che rientri la pattuglia', prova: { stat: 'AGI', cd: 11 },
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
        { t: 'Prendete il sacchetto sostituendolo con un sasso dello stesso peso', prova: { stat: 'AGI', cd: 12 },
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
        { t: 'Tagliate le radici per prendere la bisaccia', prova: { stat: 'FOR', cd: 12 },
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
        { t: 'Tirate la fune per vedere cosa c\'è in cima', prova: { stat: 'FOR', cd: 13 },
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
        { t: 'Aiutatelo a legare il battaglio con una fune', prova: { stat: 'FOR', cd: 13 },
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
        { t: 'Svuotate il carico prima che il cuneo ceda', prova: { stat: 'AGI', cd: 13 },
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
        { t: 'Spezzate la maschera con il nome', prova: { stat: 'MEN', cd: 14 },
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
        { t: 'Guadate lungo la sporgenza di pietra', prova: { stat: 'FOR', cd: 14 },
          ok: { testo: 'L\'acqua gelida arriva al ginocchio, ma tenete la presa sulla roccia e risparmiate le monete.', xp: 35, vai: 'continua' },
          ko: { testo: 'Il fondo cede sotto uno stivale. Uscite intirizziti e con le mani tagliate dai gusci.', hp: -8, vai: 'continua' } }
      ]
    },
    {
      id: 'v2_ev08_celle', titolo: 'La chiave di ferro dolce', vis: 'corda', strati: [8], peso: 2,
      testo: 'Una fila di celle aperte si affaccia sul ballatoio. Dentro l\'ultima cella, una chiave di ferro è appesa a un chiodo sopra un bacile d\'acqua nera.',
      scelte: [
        { t: 'Prendete la chiave e aprite il forziere in fondo al corridoio', prova: { stat: 'AGI', cd: 14 },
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
        { t: 'Leggete la pagina con la data di domani', prova: { stat: 'MEN', cd: 15 },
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
        { t: 'Accendete la lanterna con una scheggia di lumite', prova: { stat: 'MEN', cd: 15 },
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
        { t: 'Ascoltate il ritmo per capire quando attraversare la fessura', prova: { stat: 'MEN', cd: 16 },
          ok: { testo: 'Cogliete la pausa tra due vibrazioni e attraversate illesi con la mente salda.', eco: -1, xp: 50, vai: 'continua' },
          ko: { testo: 'Il ritmo vi entra nei denti e vi fa perdere l\'equilibrio contro il basalto.', hp: -9, eco: 2, vai: 'continua' } },
        { t: 'Attraversate di corsa coprendovi le orecchie',
          ok: { testo: 'Raggiungete la soglia opposta col fiato corto ma ancora tutti insieme.', hp: -4, xp: 35, vai: 'continua' } }
      ]
    }
  ];

  if (isNode) module.exports = EVENTI_V2;
  else root.SQ_EVENTI_V2 = EVENTI_V2;
})(typeof globalThis !== 'undefined' ? globalThis : this);
