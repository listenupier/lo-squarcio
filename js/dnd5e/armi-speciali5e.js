/* Baratro D&D 5e — Armi e armature con un nome: di classe (Epiche), di razza (Mitiche), leggendarie (una per strato).
   Si trovano negli scontri (js/content/armi_v2.js), stanno nello zaino, si impugnano con l'azione «impugna»: una per posto
   (arma, armatura, scudo, elmo). L'equipaggiamento normale resta sotto e torna quando si ripongono.
   Chiunque sappia usarle ha l'effetto base (fx); chi è della classe o della razza giusta ha anche il secondo (aff),
   sa sempre impugnarle e colpisce con la sua caratteristica migliore.
   Dati qui; i ganci sono chiamati da creatura5e, rules5e, magia5e, danno5e, combat5e e sanita5e. */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const D = isNode ? require('../data.js') : root.SQ_DATA;
  const D5 = isNode ? require('./data5e.js') : root.SQ_DND5E;
  const R5 = isNode ? require('./rules5e.js') : root.SQ_RULES5E;
  const G = isNode ? require('./griglia5e.js') : root.SQ_GRIGLIA5E;
  const CO = isNode ? require('./condizioni5e.js') : root.SQ_CONDIZIONI5E;
  const AL = isNode ? require('./albero5e.js') : root.SQ_ALBERO5E;

  /* Mattoni degli effetti.
     dado: danni in più, 1 dado da f (2 dal livello 5, 3 dal livello 11). «se» = quando; «per» = 'arma' (se manca), 'magia', 'tutto'.
     Numeri con «cresce»: +1 al livello 5 e +1 all'11. */
  const dado = (f, se, per) => ({ fa: 'dado', f, se, per: per || 'arma' });
  const CRESCE = '(2 dal livello 5, 3 dal livello 11)';
  const d = (f) => `1 dado da ${f}`;

  // base: arma o armatura comune da cui prende dadi e competenza. t: effetto per tutti. ta: effetto in più per chi è adatto.
  const SPECIALI = {
    /* ---- Di classe ---- */
    ultima_consegna: { n: 'Ultima Consegna', posto: 'arma', base: 'spada_lunga', rar: 2, per: { classe: ['guerriero'] },
      fx: [], aff: [dado(6, 'primo')], mossa: ['Allunga la lama', 'Richiudi la lama'],
      forme: [{ n: 'Raccolta', t: 'I cinque pezzi sono serrati: +1 alla Classe Armatura.', fx: [{ fa: 'chiusa', n: 1 }] },
        { n: 'Distesa', t: 'Colpisci fino a 3 caselle, e il primo colpo del turno ti trascina il nemico addosso. −1 alla Classe Armatura.', fx: [{ fa: 'portata', n: 3 }, { fa: 'aggancia' }, { fa: 'chiusa', n: -1 }] }],
      t: 'Cambia forma: raccolta ti copre (+1 alla Classe Armatura), distesa sulle catene colpisce a 3 caselle e trascina a te il nemico, ma ti scopre (−1).', ta: `il primo colpo di ogni tuo turno fa ${d(6)} di Sangue in più.` },
    argano: { n: 'Argano', posto: 'arma', base: 'ascia_bipenne', rar: 2, per: { classe: ['barbaro'] },
      fx: [], aff: [dado(6, 'rabbia')], mossa: ['Lascia la molla', 'Ricarica la molla'],
      forme: [{ n: 'In carica', t: 'Ogni colpo che dai con l\'ascia, e ogni colpo che ricevi da vicino, avvolge la catena di un giro, fino a tre. −1 alla Classe Armatura.', fx: [{ fa: 'avvolge' }, { fa: 'chiusa', n: -1 }] },
        { n: 'Sganciata', t: `Il primo colpo a segno libera tutti i giri: per ogni giro ${d(8)} di Sangue in più e il nemico vola indietro di una casella. Se sbatte contro qualcosa cade a terra. I capi e i giganti non si spostano.`, fx: [dado(8, 'giri'), { fa: 'scarica' }] }],
      t: 'Cambia forma: in carica raccoglie forza a ogni colpo dato o preso, ma ti scopre; sganciata la libera tutta in un colpo che scaglia via il nemico.', ta: `quando sei sotto metà Vita ogni colpo fa ${d(6)} di Sangue in più.` },
    debito_breve: { n: 'Debito Breve', posto: 'arma', base: 'pugnale', rar: 2, per: { classe: ['ladro'] },
      fx: [{ fa: 'critico', per: 'arma' }], aff: [dado(6, 'illeso')], mossa: ['Riscuoti il debito', 'Riapri il conto'],
      forme: [{ n: 'Conto aperto', t: 'Chi ferisci resta segnato: è in debito con te finché non riscuoti o non segni un altro.', fx: [{ fa: 'segna' }] },
        { n: 'Riscossione', t: 'Appena cambi forma ricompari accanto a chi hai segnato, se è entro 8 caselle, senza che nessuno possa colpirti. Il tuo prossimo attacco contro di lui ha vantaggio. Finché non riapri il conto non segni nessuno.', fx: [{ fa: 'riscuote' }] }],
      t: 'Cambia forma: con il conto aperto segna chi ferisci; quando riscuoti ricompari accanto a lui, anche da lontano, e lo attacchi con vantaggio.', ta: `${d(6)} di Sangue in più a chi non è ancora stato ferito.` },
    lunga_attesa: { n: 'Lunga Attesa', posto: 'arma', base: 'arco_lungo', rar: 2, per: { classe: ['ranger'] },
      fx: [{ fa: 'tiro_pulito' }], aff: [dado(6, 'lontano')], mossa: ['Mettiti in attesa', 'Riprendi il cammino'],
      forme: [{ n: 'In cammino', t: 'Ti muovi e tiri come vuoi, senza svantaggio anche da molto lontano o con un nemico accanto.', fx: [] },
        { n: 'In attesa', t: `Non ti muovi. Il primo nemico che fa un passo sotto i tuoi occhi, prima del tuo prossimo turno, prende una freccia che non sbaglia (${d(6)} di Sangue) e si ferma lì. I capi e i giganti la prendono, ma non si fermano.`, fx: [{ fa: 'agguato', f: 6 }, { fa: 'fermo' }] }],
      t: 'Cambia forma: in cammino tiri bene da ogni distanza; in attesa non ti muovi, ma il primo nemico che fa un passo prende una freccia e si ferma.', ta: `${d(6)} di Sangue in più a chi è ad almeno 4 caselle da te.` },
    voce_ilvane: { n: 'Voce di Ilvane', posto: 'arma', base: 'mazza', rar: 2, per: { classe: ['chierico'] },
      fx: [], aff: [{ fa: 'magia_cd', n: 1 }, { fa: 'cura_piu', n: 3 }], mossa: ['Slega la campana', 'Fascia la campana'],
      forme: [{ n: 'Fasciata', t: 'Una volta per turno, quando ferisci un nemico anche con una magia, il compagno più ferito vicino a te recupera un po\' di Vita.', fx: [{ fa: 'cura_colpo', chi: 'compagno', per: 'tutto' }] },
        { n: 'Slegata', t: 'Una volta per turno, il colpo a segno suona: tutti i nemici entro 2 caselle da te fanno il prossimo attacco con svantaggio. Non cura nessuno, e hai −1 alla Classe Armatura.', fx: [{ fa: 'rintocca', n: 2 }, { fa: 'chiusa', n: -1 }] }],
      t: 'Cambia forma: fasciata ridà Vita a un compagno quando ferisci; slegata suona e intontisce tutti i nemici vicini, ma non cura e ti scopre.', ta: 'alle tue magie si resiste peggio (+1 alla Difficoltà) e le tue cure ridanno più Vita.' },
    giuramento_brond: { n: 'Giuramento di Brond', posto: 'arma', base: 'martello_guerra', rar: 2, per: { classe: ['paladino'] },
      fx: [], aff: [{ fa: 'guardia', n: 1 }, dado(6, 'primo')], mossa: ['Apri lo scudo', 'Chiudi il martello'],
      forme: [{ n: 'Martello', t: `Il primo colpo di ogni tuo turno fa ${d(4)} di Sangue in più.`, fx: [dado(4, 'primo')] },
        { n: 'Scudo', t: 'La testa si apre a scudo: +1 alla Classe Armatura. Una volta per giro, quando un compagno accanto a te viene colpito, metà del Sangue lo perdi tu al suo posto.', fx: [{ fa: 'chiusa', n: 1 }, { fa: 'intercede' }] }],
      t: 'Cambia forma: martello picchia più forte; scudo ti copre, e prendi tu metà del colpo diretto a un compagno accanto.', ta: `anche i compagni accanto a te hanno +1, e il primo colpo di ogni tuo turno fa ${d(6)} di Sangue in più.` },
    registro_bruciato: { n: 'Registro Bruciato', posto: 'arma', base: 'bastone', rar: 2, per: { classe: ['mago'] },
      fx: [], aff: [{ fa: 'magia_cd', n: 1 }, { fa: 'gratis' }], mossa: ['Apri il registro', 'Chiudi il registro'],
      forme: [{ n: 'Chiuso', t: 'Le tue magie fanno un po\' di Sangue in più.', fx: [{ fa: 'danno', n: 1, per: 'magia' }] },
        { n: 'Aperto', t: 'Una volta per turno, la magia che ferisce un nemico incendia le pagine: chi gli sta accanto perde 3 di Sangue (6 dal livello 5, 9 dal livello 11). Brucia anche i tuoi compagni, mai te.', fx: [{ fa: 'vampata', per: 'magia', n: 3 }] }],
      t: 'Cambia forma: chiuso rinforza le magie; aperto incendia tutto quello che sta accanto al bersaglio, compagni compresi.', ta: 'alle tue magie si resiste peggio (+1 alla Difficoltà) e la prima di ogni scontro non consuma la carica.' },
    vena_aperta: { n: 'Vena Aperta', posto: 'arma', base: 'bastone', rar: 2, per: { classe: ['stregone'] },
      fx: [], aff: [{ fa: 'critico', per: 'magia' }, dado(6, 'primo', 'magia')], mossa: ['Apri la vena', 'Chiudi la vena'],
      forme: [{ n: 'Chiusa', t: 'Le tue magie fanno un po\' di Sangue in più, e non costa niente.', fx: [{ fa: 'danno', n: 1, per: 'magia' }] },
        { n: 'Aperta', t: 'La prima magia o il primo colpo del turno beve un po\' della tua Vita e fa molto più Sangue. Non può ucciderti.', fx: [{ fa: 'danno', n: 1, per: 'magia' }, dado(10, 'pagato', 'tutto'), { fa: 'paga', per: 'tutto' }] }],
      t: `Cambia forma: chiusa rinforza le magie; aperta beve la tua Vita, e la prima magia o il primo colpo del turno fa ${d(10)} di Sangue in più.`, ta: `la prima magia di ogni tuo turno fa ${d(6)} di Sangue in più, e i critici magici arrivano con un numero in meno sul dado.` },
    lingua_bronzo: { n: 'Lingua di Bronzo', posto: 'arma', base: 'pugnale', rar: 2, per: { classe: ['ecomante'] },
      fx: [], aff: [dado(6, 'primo', 'tutto')], mossa: ['Falla parlare', 'Falla tacere'],
      forme: [{ n: 'Muta', t: 'Le tue magie, e il Sussurro dell\'Ecomante, fanno un po\' di Sangue in più.', fx: [{ fa: 'danno', n: 1, per: 'magia' }] },
        { n: 'Parlante', t: 'Una volta per turno, chi ferisci con una magia o col Sussurro chiama gli altri con la tua voce: i nemici entro 3 caselle da lui gli si avvicinano di 2. I capi e i giganti non ci cascano.', fx: [{ fa: 'richiamo', per: 'magia', n: 3 }] }],
      t: 'Cambia forma: muta rinforza magie e Sussurro; parlante raduna i nemici attorno a chi hai ferito.', ta: `il primo attacco di ogni tuo turno, Sussurro compreso, fa ${d(6)} di Sangue in più.` },
    mano_tesa: { n: 'Mano Tesa', posto: 'arma', base: 'bastone', rar: 2, per: { classe: ['warlock'] },
      fx: [], aff: [{ fa: 'magia_colpire', n: 1 }, dado(6, 'primo', 'magia')], mossa: ['Stringi il patto', 'Riapri la mano'],
      forme: [{ n: 'Tesa', t: 'Quando abbatti un nemico la mano si chiude su di te: Vita temporanea pari a 2 + il tuo livello.', fx: [{ fa: 'scorza' }] },
        { n: 'Stretta', t: 'Chi ferisci con una magia è legato a te. Una volta per giro, quando un nemico ti ferisce, il legato perde altrettanta Vita. Hai −1 alla Classe Armatura.', fx: [{ fa: 'patto', per: 'magia' }, { fa: 'chiusa', n: -1 }] }],
      t: 'Cambia forma: tesa ti protegge quando abbatti qualcuno; stretta lega un nemico, che soffre quando feriscono te.', ta: `+1 per colpire con le magie, e la prima di ogni tuo turno fa ${d(6)} di Sangue in più.` },
    innesto: { n: 'Innesto', posto: 'arma', base: 'bastone', rar: 2, per: { classe: ['druido'] },
      fx: [], aff: [{ fa: 'danno', n: 1, per: 'tutto' }, { fa: 'cura_piu', n: 3 }], mossa: ['Metti radici', 'Sradicati'],
      forme: [{ n: 'Ramo', t: 'All\'inizio del tuo turno, se sei sotto metà Vita, ne recuperi un po\'.', fx: [{ fa: 'ricresce', n: 1 }] },
        { n: 'Radici', t: 'Non ti muovi. All\'inizio del tuo turno, entro 2 caselle da te: tu e i compagni feriti recuperate un po\' di Vita, e i nemici hanno 2 passi in meno nel loro turno.', fx: [{ fa: 'radici', n: 1 }, { fa: 'fermo' }] }],
      t: 'Cambia forma: ramo cura te quando stai male; radici ti ferma, ma cura chi ti sta vicino e rallenta i nemici.', ta: 'magie, artigli e colpi fanno un po\' di Sangue in più, e le tue cure ridanno più Vita.' },
    passo_fasciato: { n: 'Passo Fasciato', posto: 'arma', base: 'bastone', rar: 2, per: { classe: ['monaco'] },
      fx: [{ fa: 'vel', n: 1 }], aff: [{ fa: 'vel', n: 1 }, { fa: 'danno', n: 1, per: 'corpo' }], mossa: ['Sciogli le fasce', 'Rimetti le fasce'],
      forme: [{ n: 'Fasciato', t: 'Nessuno ti sente passare: quando ti allontani dai nemici non possono colpirti.', fx: [{ fa: 'silenzio' }] },
        { n: 'Sciolto', t: `Se in questo turno hai fatto almeno 3 passi, il primo colpo da vicino, anche a mani nude, fa ${d(8)} di Sangue in più e allontana di una casella tutti i nemici accanto a te. I capi e i giganti restano dove sono.`, fx: [dado(8, 'slancio', 'corpo'), { fa: 'onda', per: 'corpo' }] }],
      t: 'Una casella in più. Cambia forma: fasciato passi accanto ai nemici senza rischi; sciolto, dopo una corsa, il colpo li sbalza via.', ta: 'un\'altra casella in più, e ogni tuo colpo da vicino fa un po\' di Sangue in più, anche quelli a mani nude.' },
    corda_muta: { n: 'Corda Muta', posto: 'arma', base: 'stocco', rar: 2, per: { classe: ['bardo'] },
      fx: [{ fa: 'paura_critico' }], aff: [{ fa: 'apre' }, { fa: 'magia_cd', n: 1 }], mossa: ['Tendi le corde', 'Smorza le corde'],
      forme: [{ n: 'Smorzata', t: 'L\'ultimo nemico che hai ferito con lo stocco non ti sente più: ti attacca con svantaggio.', fx: [{ fa: 'smorza' }] },
        { n: 'Tesa', t: 'Una volta per turno, il colpo a segno suona: fino a due compagni entro 4 caselle aggiungono 1 dado da 4 per colpire e per resistere, fino al tuo prossimo turno.', fx: [{ fa: 'suona', n: 4 }] }],
      t: 'Un critico spaventa. Cambia forma: smorzata ti nasconde a chi ferisci; tesa dà forza a due compagni vicini a ogni tuo colpo.', ta: 'una volta per turno chi ferisci resta scoperto (il prossimo compagno lo attacca con vantaggio), e alle tue magie si resiste peggio.' },

    /* ---- Di razza ---- */
    lama_senza_nome: { n: 'Lama senza Nome', posto: 'arma', base: 'spada_lunga', rar: 3, per: { razza: ['umano'] },
      fx: [{ fa: 'colpire', n: 1 }, { fa: 'danno', n: 0, per: 'arma' }], aff: [{ fa: 'ritira', ogni: 'scontro' }, dado(4, 'primo')],
      t: '+1 per colpire e un po\' di Sangue in più.', ta: `il primo attacco che sbagli in ogni scontro si ritira da solo, e il primo colpo di ogni turno fa ${d(4)} di Sangue in più.` },
    peso_debito: { n: 'Peso del Debito', posto: 'arma', base: 'martello_guerra', rar: 3, per: { razza: ['nano', 'duergar'] },
      fx: [{ fa: 'atterra' }], aff: [dado(6, 'offeso')],
      t: 'Il primo colpo a segno di ogni scontro getta a terra il nemico.', ta: `${d(6)} di Sangue in più a chi ti ha ferito in questo scontro.` },
    ramo_esilio: { n: 'Ramo d\'Esilio', posto: 'arma', base: 'arco_lungo', rar: 3, per: { razza: ['elfo', 'tabaxi'] },
      fx: [dado(4, 'primo')], aff: [{ fa: 'vantaggio', se: 'nuovo' }],
      t: `Le spine restano dentro: il primo colpo di ogni tuo turno fa ${d(4)} di Sangue in più.`, ta: 'il tuo primo attacco contro ogni nemico ha vantaggio.' },
    chiodo_storto: { n: 'Chiodo Storto', posto: 'arma', base: 'spada_corta', rar: 3, per: { razza: ['halfling', 'goblin', 'bugbear', 'coboldo'] },
      fx: [dado(4, 'grande')], aff: [{ fa: 'ritira', ogni: 'turno' }],
      t: `${d(4)} di Sangue in più a capi e nemici grandi.`, ta: 'la fortuna è storta dalla tua parte: una volta per turno, un attacco sbagliato si ritira da solo.' },
    cenere_casa: { n: 'Cenere di Casa', posto: 'arma', base: 'spadone', rar: 3, per: { razza: ['tiefling'] },
      fx: [{ fa: 'tipo', tipo: 'fuoco' }, dado(4, 'primo')], aff: [dado(4, 'primo'), { fa: 'resiste', tipi: ['fuoco'] }],
      t: `Brucia ancora: i danni sono da fuoco e il primo colpo di ogni turno fa ${d(4)} in più.`, ta: `quel dado raddoppia, e il fuoco ti fa metà male.` },
    mazza_di_ceppi: { n: 'Ceppo Spezzato', posto: 'arma', base: 'mazza', rar: 3, per: { razza: ['orco', 'goliath', 'hobgoblin'] },
      fx: [], aff: [{ fa: 'ancora' }], mossa: ['Sciogli le catene', 'Riavvolgi le catene'],
      forme: [{ n: 'Avvolta', t: `Il primo colpo del turno fa ${d(4)} di Sangue in più.`, fx: [dado(4, 'primo')] },
        { n: 'Sciolta', t: 'Il primo colpo del turno incatena il nemico a te: nel suo turno non si muove, e se attacca un altro ha svantaggio. Anche tu smetti di muoverti. I capi e i giganti spezzano la catena.', fx: [{ fa: 'incatena' }] }],
      t: 'Cambia forma: avvolta picchia più forte; sciolta incatena il nemico a te. Lui non si muove e attacca male gli altri, ma ti fermi anche tu.', ta: 'una volta a scontro, quando abbatti un nemico nel tuo turno puoi agire ancora.' },
    ingranaggio_quieto: { n: 'Ingranaggio Quieto', posto: 'arma', base: 'balestra_leggera', rar: 3, per: { razza: ['gnomo', 'ferrato'] },
      fx: [{ fa: 'tiro_pulito' }], aff: [{ fa: 'rimbalzo', n: 2 }],
      t: 'Tiri senza svantaggio anche da molto lontano o con un nemico accanto.', ta: 'il dardo rimbalza: ferisce anche un altro nemico accanto al bersaglio.' },
    prima_scaglia: { n: 'Prima Scaglia', posto: 'scudo', base: 'scudo', rar: 3, per: { razza: ['dragonide', 'lucertola'] },
      fx: [{ fa: 'ca', n: 1 }], aff: [{ fa: 'ritorsione', n: 2, tipo: 'fuoco' }],
      t: 'Uno scudo che dà +3 alla Classe Armatura invece di +2.', ta: 'la scaglia si scalda: chi ti ferisce da vicino subisce danni da fuoco.' },
    due_sponde: { n: 'Due Sponde', posto: 'arma', base: 'stocco', rar: 3, per: { razza: ['mezzelfo', 'aasimar', 'changeling', 'kenku'] },
      fx: [dado(4, 'compagno')], aff: [{ fa: 'spalla', n: 2 }],
      t: `${d(4)} di Sangue in più ai nemici che hanno accanto un tuo compagno.`, ta: '+2 alla Classe Armatura quando hai un compagno accanto.' },

    /* ---- Leggendarie, una per strato ---- */
    ultimo_gancio: { n: 'L\'Ultimo Gancio', posto: 'arma', base: 'lancia', rar: 4, strato: 0, per: { classe: ['guerriero', 'paladino', 'monaco'] },
      fx: [{ fa: 'portata' }, { fa: 'atterra' }], aff: [dado(8, 'terra')],
      t: 'Colpisce anche a 2 caselle, e il primo colpo a segno di ogni scontro tira a terra il nemico.', ta: `${d(8)} di Sangue in più a chi è a terra.` },
    stadera: { n: 'La Stadera', posto: 'arma', base: 'mazza', rar: 4, strato: 1, per: { classe: ['chierico', 'paladino', 'bardo'] },
      fx: [dado(6, 'piu_vivo', 'tutto')], aff: [{ fa: 'cura_colpo', chi: 'me', per: 'tutto' }],
      t: `Pareggia i conti: colpi e magie fanno ${d(6)} di Sangue in più a chi ha più Vita di te.`, ta: 'una volta per turno, quando ferisci un nemico recuperi un po\' di Vita.' },
    potatrice: { n: 'La Potatrice', posto: 'arma', base: 'ascia_bipenne', rar: 4, strato: 2, per: { classe: ['barbaro', 'guerriero', 'druido'] },
      fx: [dado(8, 'ferito')], aff: [{ fa: 'scorza' }, { fa: 'danno', n: 0, per: 'arma' }],
      t: `${d(8)} di Sangue in più a chi ha già perso metà della Vita.`, ta: 'ogni colpo fa un po\' di Sangue in più, e quando abbatti un nemico guadagni Vita temporanea: 2 + il tuo livello.' },
    prima_discesa: { n: 'Corda della Prima Discesa', posto: 'arma', base: 'arco_lungo', rar: 4, strato: 3, per: { classe: ['ranger', 'ladro', 'guerriero'] },
      fx: [{ fa: 'tiro_pulito' }, { fa: 'vantaggio', se: 'nuovo' }], aff: [dado(8, 'primo')],
      t: 'Tiri senza svantaggio da lontano o con un nemico accanto; il primo tiro contro ogni nemico ha vantaggio.', ta: `il primo colpo di ogni tuo turno fa ${d(8)} di Sangue in più.` },
    campana_sommersa: { n: 'Campana Sommersa', posto: 'arma', base: 'martello_guerra', rar: 4, strato: 4, per: { classe: ['paladino', 'chierico', 'barbaro'] },
      fx: [{ fa: 'rimbalzo', n: 2 }], aff: [dado(8, 'primo'), { fa: 'paura_primo' }],
      t: 'Il rintocco si allarga: ogni colpo ferisce anche un altro nemico accanto al bersaglio.', ta: `il primo colpo di ogni tuo turno fa ${d(8)} di Sangue in più, e il primo nemico che ferisci in ogni scontro ha paura.` },
    lama_di_lumite: { n: 'Lama di Lumite', posto: 'arma', base: 'spada_lunga', rar: 4, strato: 5, per: { classe: ['guerriero', 'bardo', 'stregone'] },
      fx: [{ fa: 'tipo', tipo: 'radioso' }, dado(8, 'primo', 'tutto')], aff: [{ fa: 'critico', per: 'tutto' }, { fa: 'magia_cd', n: 1 }],
      t: `I danni sono di luce, e il primo colpo o la prima magia di ogni tuo turno fa ${d(8)} di Sangue in più.`, ta: 'fai un critico con un numero in meno sul dado, e alle tue magie si resiste peggio.' },
    ammutolita: { n: 'L\'Ammutolita', posto: 'arma', base: 'pugnale', rar: 4, strato: 6, per: { classe: ['ladro', 'warlock', 'monaco', 'ecomante'] },
      fx: [{ fa: 'vantaggio', se: 'nuovo', per: 'tutto' }], aff: [dado(8, 'illeso', 'tutto'), { fa: 'danno', n: 0, per: 'tutto' }],
      t: 'Nessuno la sente arrivare: il tuo primo attacco contro ogni nemico, anche magico, ha vantaggio.', ta: `ogni attacco fa un po' di Sangue in più, più ${d(8)} a chi non è ancora stato ferito.` },
    lisca: { n: 'La Lisca', posto: 'arma', base: 'giavellotto', rar: 4, strato: 7, per: { classe: ['barbaro', 'ranger', 'druido'] },
      fx: [{ fa: 'tiro_pulito' }, { fa: 'avvelena' }], aff: [dado(8, 'primo')],
      t: 'Torna sempre in mano. La prima volta che ferisci un nemico lo avveleni: nel suo turno attacca con svantaggio.', ta: `il primo colpo di ogni tuo turno fa ${d(8)} di Sangue in più.` },
    cento_anelli: { n: 'Cento Anelli', posto: 'arma', base: 'spadone', rar: 4, strato: 8, per: { classe: ['barbaro', 'guerriero', 'paladino'] },
      fx: [{ fa: 'portata' }, { fa: 'rimbalzo', n: 1 }], aff: [dado(8, 'primo')],
      t: 'Colpisce anche a 2 caselle, e ogni colpo ferisce un altro nemico accanto al bersaglio.', ta: `il primo colpo di ogni tuo turno fa ${d(8)} di Sangue in più.` },
    postilla: { n: 'La Postilla', posto: 'arma', base: 'stocco', rar: 4, strato: 9, per: { classe: ['bardo', 'ladro', 'mago'] },
      fx: [{ fa: 'ritira', ogni: 'turno', per: 'tutto' }], aff: [{ fa: 'magia_cd', n: 1 }, dado(8, 'primo', 'tutto')],
      t: 'Corregge gli errori: una volta per turno, un attacco sbagliato si ritira da solo.', ta: `alle tue magie si resiste peggio, e il primo colpo o la prima magia di ogni turno fa ${d(8)} di Sangue in più.` },
    primo_gettato: { n: 'Il Primo Gettato', posto: 'arma', base: 'ascia_battaglia', rar: 4, strato: 10, per: { classe: ['barbaro', 'paladino', 'chierico'] },
      fx: [{ fa: 'regge' }], aff: [dado(8, 'rabbia', 'tutto'), { fa: 'danno', n: 0, per: 'tutto' }],
      t: 'Una volta a scontro, il colpo che ti farebbe cadere ti lascia con 1 di Vita.', ta: `ogni colpo fa un po' di Sangue in più, più ${d(8)} quando sei sotto metà Vita.` },
    nome_intero: { n: 'Il Nome Intero', posto: 'arma', base: 'bastone', rar: 4, strato: 11, per: { classe: ['mago', 'stregone', 'warlock', 'druido', 'ecomante'] },
      fx: [dado(8, 'capo', 'tutto')], aff: [{ fa: 'magia_colpire', n: 1 }, { fa: 'magia_cd', n: 1 }, { fa: 'danno', n: 1, per: 'magia' }],
      t: `Colpi e magie fanno ${d(8)} di Sangue in più ai capi e a ciò che sta in fondo.`, ta: 'le tue magie colpiscono meglio (+1), ci si resiste peggio e fanno un po\' di Sangue in più.' },

    /* ---- Armature leggendarie ---- */
    corteccia_corvenne: { n: 'Corteccia di Corvenne', posto: 'armatura', base: 'cuoio_borchiato', rar: 4, strato: 2, per: { classe: ['ladro', 'ranger', 'druido', 'bardo', 'warlock'] },
      fx: [{ fa: 'ca', n: 1 }], aff: [{ fa: 'ricresce', n: 1 }, { fa: 'resiste', tipi: ['veleno'] }],
      t: 'Un cuoio leggero più duro degli altri: Classe Armatura 13 + Destrezza.', ta: 'ricresce: all\'inizio del turno, se sei sotto metà Vita, ne recuperi un po\'; i veleni ti fanno metà male.' },
    elmo_campane: { n: 'Corona di Campane', posto: 'elmo', base: null, rar: 4, strato: 4, per: { classe: ['chierico', 'paladino', 'monaco', 'bardo'] },
      fx: [{ fa: 'sanita' }], aff: [{ fa: 'ca', n: 1 }, { fa: 'iniziativa', n: 4 }],
      t: 'Copre le altre voci: negli scontri perdi un terzo di Eco in meno.', ta: '+1 alla Classe Armatura e +4 all\'iniziativa: agisci quasi sempre tra i primi.' },
    manto_cancellati: { n: 'Manto dei Cancellati', posto: 'armatura', base: 'veste', rar: 4, strato: 6, per: { classe: ['mago', 'stregone', 'warlock', 'monaco', 'ecomante'] },
      fx: [], aff: [{ fa: 'sfugge' }],
      t: 'Una veste che protegge come un\'armatura: Classe Armatura 13 + Destrezza.', ta: 'nessuno ricorda bene dove sei: il primo attacco di ogni nemico contro di te ha svantaggio.' },
    piastre_concilio: { n: 'Piastre del Concilio', posto: 'armatura', base: 'armatura_piastre', rar: 4, strato: 9, per: { classe: ['guerriero', 'paladino'] },
      fx: [{ fa: 'ca', n: 1 }], aff: [{ fa: 'dimezza' }],
      t: 'La migliore armatura pesante: Classe Armatura 19.', ta: 'il primo colpo che ricevi in ogni scontro toglie metà Sangue.' }
  };
  // non è in vendita e non sta tra le armature comuni: vale solo per il Manto
  const VESTE = { id: 'veste', nome: 'Veste', caBase: 13, maxDes: null, tipo: 'veste' };
  const POSTI = ['arma', 'armatura', 'scudo', 'elmo'];
  const NOMI_POSTO = { arma: 'in mano', armatura: 'addosso', scudo: 'al braccio', elmo: 'in testa' };

  /* armi che cambiano forma: nello scontro, una volta per turno, gratis. La forma scelta sta sulla creatura (c.forma: 0 o 1) e
     porta i suoi effetti (forme[c.forma].fx) in aggiunta a fx. Sono le sole che si trovano e si comprano per ora: hanno il loro modello 3D. */
  const PRONTE = Object.keys(SPECIALI).filter((id) => SPECIALI[id].forme);

  const def = (id) => (Object.prototype.hasOwnProperty.call(SPECIALI, id) ? SPECIALI[id] : null);
  const baseArmatura = (s) => (s.base === 'veste' ? VESTE : D5.ARMATURE[s.base]);
  const grado = (lv) => 1 + ((lv || 1) >= 5) + ((lv || 1) >= 11);
  const adatto = (p, id) => {
    const s = def(id);
    return Boolean(s && p && ((s.per.classe || []).some((k) => R5.livClasse(p, k)) || (s.per.razza || []).includes(p.razza)));
  };

  if (D && D.OGGETTI) {
    for (const [id, s] of Object.entries(SPECIALI)) {
      // cimelio: resta anche dopo una sconfitta; niente prezzo: non si compra e non si vende
      D.OGGETTI[id] = { n: s.n, tipo: 'speciale', posto: s.posto, rar: s.rar, cimelio: 1, t: s.t };
    }
  }

  /* ---- Scheda del personaggio ---- */
  const PESO = { nessuna: 0, veste: 0, leggera: 1, media: 2, pesante: 3 };
  function saUsare(p, id) {
    const s = def(id), c = p && R5.mestiere(p);
    if (!s || !c) return false;
    if (adatto(p, id) || s.posto === 'elmo') return true;
    if (s.posto === 'arma') { const a = D5.ARMI[s.base]; return c.armi.includes(a.cat) || c.armi.includes(a.id); }
    if (s.posto === 'scudo') return Boolean(c.scudo);
    return PESO[baseArmatura(s).tipo] <= (PESO[c.armaturaMax] || 0);
  }
  const portate = (p) => POSTI.map((k) => p && p.speciali && p.speciali[k]).filter((id) => def(id));
  const possiede = (p, id) => portate(p).includes(id) || ((p && p.zaino) || []).includes(id);

  // solo posti e oggetti veri: per i salvataggi e i personaggi che arrivano da un altro telefono
  function pulisci(speciali) {
    const o = {};
    if (speciali && typeof speciali === 'object') for (const k of POSTI) { const s = def(speciali[k]); if (s && s.posto === k) o[k] = speciali[k]; }
    return o;
  }
  function aggiornaCa(p) { p.ca = R5.calcolaCA(p); }
  function impugna(p, id) {
    const s = def(id), i = ((p && p.zaino) || []).indexOf(id);
    if (!s || i < 0) return 'Non ce l\'hai';
    if (!saUsare(p, id)) return 'La tua classe non sa usarla';
    p.speciali = pulisci(p.speciali);
    p.zaino.splice(i, 1);
    if (p.speciali[s.posto]) p.zaino.push(p.speciali[s.posto]);
    p.speciali[s.posto] = id;
    aggiornaCa(p);
    return null;
  }
  function riponi(p, id) {
    const s = def(id);
    if (!s || !p.speciali || p.speciali[s.posto] !== id) return 'Non la stai usando';
    delete p.speciali[s.posto];
    p.zaino = [...(p.zaino || []), id];
    aggiornaCa(p);
    return null;
  }
  // appena trovata: se il posto è libero e la sa usare la mette subito, altrimenti resta nello zaino
  function trovata(p, id) {
    p.zaino = [...(p.zaino || []), id];
    const s = def(id);
    if (!(p.speciali || {})[s.posto] && saUsare(p, id)) return impugna(p, id) === null;
    return false;
  }

  const nomiAdatti = (id) => {
    const s = def(id);
    return [...(s.per.classe || []).map((k) => D5.CLASSI[k].nome), ...(s.per.razza || []).map((k) => D5.RAZZE[k].nome)];
  };
  // testo per chi non conosce D&D: cos'è, cosa fa per tutti, cosa fa in più e per chi
  function descrivi(id, p) {
    const s = def(id), a = s.posto === 'arma' ? D5.ARMI[s.base] : null;
    const base = a ? `${a.nome}: ${a.danno[0]} ${a.danno[0] === 1 ? 'dado' : 'dadi'} da ${a.danno[1]}${a.tipo === 'distanza' ? ', a distanza' : ''}.` : '';
    const si = p && adatto(p, id);
    return { base, tutti: s.t, chi: nomiAdatti(id), extra: s.ta, adatto: Boolean(si), forme: s.forme || null, cresce: [...s.fx, ...(s.forme || []).flatMap((f) => f.fx), ...s.aff].some((e) => e.fa === 'dado'),
      nota: p && !saUsare(p, id) ? 'La tua classe non sa usarla.' : '' };
  }

  /* ---- Effetti ---- */
  // vale per una scheda (p.speciali) e per una creatura dello scontro (c.speciali: elenco di id, c.adatte: quelle giuste per lui)
  // strade, nodi dell'albero e tempre (strade5e.js, albero5e.js) usano gli stessi mattoni: voce() trova sia gli oggetti sia loro
  // e così il tratto di ogni arma comune (D5.ARMI): «tratto:spadone»
  // e il pregio e il difetto di alcune armature (D5.ARMATURE): «tratto:armatura_piastre»
  const TRATTI = {};
  for (const a of Object.values(D5.ARMATURE)) if (a.tratto) TRATTI[`tratto:${a.id}`] = { n: a.nome, posto: 'armatura', per: {}, fx: a.tratto.fx, aff: [], t: a.tratto.pregio };
  for (const a of Object.values(D5.ARMI)) TRATTI[`tratto:${a.id}`] = { n: a.tratto.n, posto: 'tratto', arma: a.id, per: {}, fx: a.tratto.fx, aff: [], t: a.tratto.t };
  const voce = (id) => def(id) || (Object.prototype.hasOwnProperty.call(TRATTI, id) ? TRATTI[id] : AL.voce(id));
  // l'arma in mano: la prima dell'elenco (il Sussurro e gli artigli non sono armi)
  const inMano = (c) => (c.attacchi || []).find((a) => a.speciale || D5.ARMI[a.id]) || null;
  // creatura5e carica questo file: si chiede solo quando serve
  const attacchiPerAzione = (c) => (isNode ? require('./creatura5e.js') : root.SQ_CREATURA5E).attacchiPerAzione(c);
  const trattoDi = (a) => { const t = a && TRATTI[`tratto:${a.base || a.id}`]; return t ? { n: t.n, t: t.t } : null; };
  const conArma = (v, a) => Boolean(a) && (v.arma === a.id || (v.posto === 'tratto' && v.arma === a.base));
  const diForma = (c, id) => { const s = def(id); return s && s.forme ? s.forme[c.forma ? 1 : 0].fx : []; };
  function effetti(x) {
    if (Array.isArray(x.speciali)) return x.speciali.flatMap((id) => [...voce(id).fx, ...diForma(x, id), ...((x.adatte || []).includes(id) ? def(id).aff : [])].map((e) => ({ ...e, id })));
    return [...portate(x), ...AL.effetti(x)].flatMap((id) => [...voce(id).fx, ...(adatto(x, id) ? def(id).aff : [])].map((e) => ({ ...e, id })));
  }
  const cresciuto = (x) => Boolean(x.speciali || x.strada || x.nodi || x.tempre);
  const di = (x, fa) => (cresciuto(x) ? effetti(x).filter((e) => e.fa === fa) : []);
  const somma = (x, fa) => di(x, fa).reduce((t, e) => t + e.n, 0);
  const cresce = (c, e) => e.n + grado(c.livello);
  // l'effetto riguarda questo attacco? arma = quella speciale, magia = magie, corpo = da vicino con o senza arma
  function riguarda(e, attacco, chi) {
    const v = voce(e.id);
    if (v.posto === 'tratto') return e.per === 'magia' ? Boolean(attacco.magia && chi && conArma(v, inMano(chi))) : !attacco.magia && conArma(v, attacco);
    if (e.per === 'tutto') return true;
    if (e.per === 'magia') return Boolean(attacco.magia);
    if (e.per === 'corpo') return attacco.tipo === 'mischia' && !attacco.magia;
    return def(e.id) ? attacco.speciale === e.id : !attacco.magia && (!v.arma || v.arma === attacco.id);
  }

  // CA della scheda (rules5e.calcolaCA)
  function armaturaDi(pg) {
    const id = pg.speciali && pg.speciali.armatura, s = def(id);
    return s && s.posto === 'armatura' ? { id, ...baseArmatura(s) } : null;
  }
  const caScheda = (pg) => somma(pg, 'ca');
  D5.armaturaSpeciale = armaturaDi;
  D5.caSpeciale = caScheda;

  function attaccoDaArma(pg, id) {
    const s = def(id), a = D5.ARMI[s.base], prop = a.proprieta || [], ok = adatto(pg, id), su = (pg.potenz && pg.potenz[id]) || 0;
    const m = (k) => R5.mod(pg.stats[k]);
    const mod = ok ? Math.max(...Object.keys(pg.stats).map(m)) : prop.includes('accurata') ? Math.max(m('FOR'), m('DES')) : m(a.stat);
    const fx = [...s.fx, ...(ok ? s.aff : [])];
    const n = (fa) => fx.filter((e) => e.fa === fa).reduce((t, e) => t + e.n, 0);
    const tipo = fx.find((e) => e.fa === 'tipo');
    return {
      id, speciale: id, base: s.base, nome: s.n, tipo: a.tipo === 'distanza' ? 'distanza' : 'mischia',
      bonus: mod + (saUsare(pg, id) ? R5.pb(pg.livello || 1) : 0) + su + n('colpire'),
      danno: [a.danno[0], a.danno[1], mod + su], tipoDanno: AL.tipoTempra(pg, id) || (tipo ? tipo.tipo : a.dannoTipo),
      portata: fx.some((e) => e.fa === 'portata') || prop.includes('portata') ? 2 : 1, gittata: a.gittata ? [...a.gittata] : null, leggera: prop.includes('leggera'), dueMani: prop.includes('due_mani')
    };
  }

  // l'arma in mano, se cambia forma: com'è adesso, come diventa, e se in questo turno si può ancora
  function forma(c) {
    const a = inMano(c), s = a && def(a.speciale);
    if (!s || !s.forme) return null;
    const i = c.forma ? 1 : 0;
    return { id: a.speciale, i, ora: s.forme[i], poi: s.forme[1 - i], mossa: s.mossa[i] + (a.speciale === 'argano' && !i ? ` (${giri(c)} di ${GIRI})` : ''), puo: libera(c, 't', 'forma') };
  }
  function cambiaForma(c) {
    const f = forma(c);
    if (!f || !una(c, 't', 'forma')) return null;
    c.forma = 1 - f.i;
    const lunga = f.poi.fx.find((e) => e.fa === 'portata');
    inMano(c).portata = lunga ? lunga.n : (D5.ARMI[def(f.id).base].proprieta || []).includes('portata') || c.razza === 'bugbear' ? 2 : 1;
    return f;
  }

  // scheda del PG → creatura dello scontro (la CA è già nella scheda)
  function applica(c, pg) {
    const mia = pg.speciali && def(pg.speciali.arma);
    const armi = [...new Set([...(mia ? [mia.base] : []), ...(pg.armi || [])])].filter((a) => D5.ARMI[a]);
    const ids = [...portate(pg), ...AL.effetti(pg), ...armi.map((a) => `tratto:${a}`),
      ...(pg.armatura && TRATTI[`tratto:${pg.armatura}`] && !(pg.speciali && pg.speciali.armatura) ? [`tratto:${pg.armatura}`] : [])];
    if (!ids.length) return c;
    c.speciali = ids;
    c.adatte = ids.filter((id) => adatto(pg, id));
    if (pg.speciali && pg.speciali.arma) c.attacchi = [attaccoDaArma(pg, pg.speciali.arma), ...c.attacchi];
    c.vel += somma(c, 'vel');
    for (const e of di(c, 'resiste')) for (const t of e.tipi) if (!c.resistenze.includes(t)) c.resistenze.push(t);
    return c;
  }

  // segni lasciati durante lo scontro: u = una volta a scontro, t = una volta per turno, liste di nemici già visti
  const usi = (c) => c.usiSpeciali || (c.usiSpeciali = { u: {}, t: {} });
  const una = (c, dove, k) => { const m = usi(c)[dove]; if (m[k]) return false; m[k] = 1; return true; };
  const libera = (c, dove, k) => !((c.usiSpeciali || {})[dove] || {})[k];
  const vicini = (creature, c, lato) => (creature || []).filter((o) => o.id !== c.id && o.lato === lato && o.stato === 'attivo' && G.distanza(o, c) <= 1);
  const eGrande = (b) => b.ruolo === 'capo' || b.ruolo === 'boss' || ['grande', 'enorme', 'mastodontica'].includes(b.taglia);

  // quanta Vita beve la vena aperta; se non basta resta asciutta
  const costoVena = (c) => 1 + 2 * grado(c.livello);
  // Argano: i giri di catena raccolti in questo scontro
  const GIRI = 3, giri = (c) => (c.usiSpeciali || {}).giri || 0;

  const QUANDO = {
    pagato: (a) => a.hp > costoVena(a) && libera(a, 't', 'paga'),
    giri: (a) => giri(a) > 0,
    primo: (a, b, x, e) => libera(a, 't', 'primo:' + e.id),
    slancio: (a, b, x, e) => (a.passi || 0) >= 3 && libera(a, 't', 'primo:' + e.id),
    rabbia: (a) => a.hp <= a.hpMax / 2,
    illeso: (a, b) => b.hp >= b.hpMax,
    ferito: (a, b) => b.hp <= b.hpMax / 2,
    piu_vivo: (a, b) => b.hp > a.hp,
    lontano: (a, b) => G.distanza(a, b) >= 4,
    terra: (a, b) => CO.ha(b, 'prono'),
    offeso: (a, b) => ((a.usiSpeciali || {}).offeso || []).includes(b.id),
    capo: (a, b) => b.ruolo === 'capo' || b.ruolo === 'boss',
    grande: (a, b) => eGrande(b),
    rincorsa: (a) => (a.passi || 0) >= 3,
    fermo: (a) => !a.passi,
    compagno: (a, b, creature) => vicini(creature, b, a.lato).some((o) => o.id !== a.id)
  };

  // Debito Breve: chi si va a riscuotere
  const riscuote = (c, attacco) => di(c, 'riscuote').find((e) => riguarda(e, attacco));
  const tiroPulito = (att, attacco) => di(att, 'tiro_pulito').some((e) => riguarda(e, attacco));
  const vantaggio = (att, bers, attacco) => {
    const e = di(att, 'vantaggio').find((x) => riguarda(x, attacco) && !((att.usiSpeciali || {}).visti || []).includes(bers.id));
    return e ? `${voce(e.id).n}: primo attacco` : riscuote(att, attacco) && usi(att).segnato === bers.id ? 'riscuoti il debito' : null;
  };
  const svantaggio = (att, bers) => (CO.trova(att, 'incatenato').some((x) => x.fonte !== bers.id) ? 'è incatenato a un altro' : di(bers, 'smorza').some((e) => (inMano(bers) || {}).speciale === e.id) && usi(bers).smorzato === att.id ? 'non ti sente' : di(bers, 'sfugge').length && !((bers.usiSpeciali || {}).cercato || []).includes(att.id) ? 'non ricorda dove sei' : null);
  const critico = (att, attacco) => di(att, 'critico').filter((e) => riguarda(e, attacco)).length;
  // compagni protetti da chi sta accanto, e chi si copre le spalle
  // pregi e difetti delle armature: contro quali colpi si è più, o meno, protetti
  const diTipo = (t) => (b, a) => Boolean(a) && a.tipoDanno === t;
  const CA_SE = { lontano: (b, a) => Boolean(a) && a.tipo === 'distanza', tagliente: diTipo('tagliente'), perforante: diTipo('perforante'), contundente: diTipo('contundente'), uno: (b, a, creature) => vicini(creature, b, 'mostri').length === 1 };
  const caInPiu = (bers, creature, attacco) => {
    if (bers.lato !== 'pg') return 0;
    const amici = vicini(creature, bers, bers.lato);
    return amici.reduce((t, o) => t + somma(o, 'guardia'), 0) + (amici.length ? somma(bers, 'spalla') : 0) + (CO.ha(bers, 'in_guardia') ? 1 : 0) + (attacco && attacco.tipo === 'mischia' ? di(bers, 'para').filter((e) => conArma(voce(e.id), inMano(bers))).reduce((t, e) => t + e.n, 0) : 0) - (bers.scudoGiu ? 2 : 0)
      + di(bers, 'chiusa').filter((e) => (inMano(bers) || {}).speciale === e.id).reduce((t, e) => t + e.n, 0)
      + di(bers, 'ca_se').filter((e) => CA_SE[e.se](bers, attacco, creature)).reduce((t, e) => t + e.n, 0)
      - (di(bers, 'accerchiato').length && vicini(creature, bers, 'mostri').length >= 2 ? 1 : 0);
  };

  // +2 contro chi è ben protetto: si guarda la sua Classe Armatura scritta
  const fora = (att, bers, attacco) => (bers.ca >= 15 ? di(att, 'fora').filter((e) => riguarda(e, attacco)).reduce((t, e) => t + e.n, 0) : 0);
  // un colpo mancato che ferisce lo stesso: quanto il bonus della caratteristica
  const striscio = (att, attacco) => (di(att, 'striscio').some((e) => riguarda(e, attacco)) ? Math.max(1, attacco.danno[2] || 0) : 0);
  const seconda = (att, attacco) => di(att, 'seconda').some((e) => riguarda(e, attacco));

  function danniExtra(att, bers, attacco, { crit, rng, creature }) {
    const out = { danni: 0, note: [] };
    if (!att.speciali) return out;
    const per = {};
    for (const e of effetti(att)) {
      if (!['dado', 'danno'].includes(e.fa) || !riguarda(e, attacco, att)) continue;
      if (e.fa === 'danno') per[e.id] = (per[e.id] || 0) + cresce(att, e);
      else if (QUANDO[e.se](att, bers, creature, e)) per[e.id] = (per[e.id] || 0) + R5.tiraDadi([grado(att.livello) * (e.se === 'giri' ? giri(att) : 1), e.f, 0], { crit, rng }).tot;
    }
    for (const [id, q] of Object.entries(per)) { out.danni += q; out.note.push(`${voce(id).n} +${q}`); }
    return out;
  }
  // il «primo colpo del turno» è speso quando va a segno (per le magie: quando fanno danni)
  function speso(att, attacco) {
    for (const e of di(att, 'dado')) if ((e.se === 'primo' || (e.se === 'slancio' && (att.passi || 0) >= 3)) && riguarda(e, attacco)) una(att, 't', 'primo:' + e.id);
  }

  // un attacco sbagliato che si ritira: torna il nome dell'arma, o null
  function ritira(att, r, attacco) {
    if (r.errore || r.colpito) return null;
    const e = di(att, 'ritira').find((x) => riguarda(x, attacco) && libera(att, x.ogni === 'turno' ? 't' : 'u', 'ritira'));
    if (!e) return null;
    una(att, e.ogni === 'turno' ? 't' : 'u', 'ritira');
    return voce(e.id).n;
  }
  function dopoTiro(att, bers, attacco) {
    if (attacco.dueMani && att.conScudo) att.scudoGiu = true;
    CO.togli(att, 'fiaccato');
    CO.togli(bers, 'incalzato', att.id);
    const segna = (c, k, id) => { const u = usi(c); if (!(u[k] || []).includes(id)) u[k] = [...(u[k] || []), id]; };
    if (riscuote(att, attacco) && usi(att).segnato === bers.id) usi(att).segnato = null;
    if (di(att, 'vantaggio').some((e) => riguarda(e, attacco))) segna(att, 'visti', bers.id);
    if (di(bers, 'sfugge').length) segna(bers, 'cercato', att.id);
  }

  function dimezza(s, bers, danni, eventi, H) {
    if (danni <= 1 || !di(bers, 'dimezza').length || !una(bers, 'u', 'dimezza')) return danni;
    H.emetti(s, eventi, { tipo: 'tratto', id: bers.id, parola: 'regge', testo: `${voce(di(bers, 'dimezza')[0].id).n}: ${bers.nome} subisce solo metà del colpo.` });
    return Math.floor(danni / 2);
  }
  // chi sta per cadere resta in piedi. d = esito di applicaDanno
  function regge(s, c, d, eventi, H) {
    if (c.lato !== 'pg' || c.hp > 0 || d.stato === 'attivo' || !di(c, 'regge').length || !una(c, 'u', 'regge')) return false;
    c.hp = 1;
    c.stato = 'attivo';
    c.morte = { successi: 0, fallimenti: 0 };
    d.stato = 'attivo';
    H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'non cade', testo: `${voce(di(c, 'regge')[0].id).n}: ${c.nome} resta in piedi con 1 di Vita.` });
    return true;
  }

  function cura(s, t, q, eventi, H, testo) {
    const vera = Math.min(q, t.hpMax - t.hp);
    if (vera <= 0) return;
    t.hp += vera;
    H.emetti(s, eventi, { tipo: 'cura', id: t.id, cura: vera, testo: `${testo}: +${vera} di Vita.` });
  }

  // dopo un danno a segno, con un'arma o con una magia (anche senza tiro per colpire)
  function dopoDanno(s, att, bers, attacco, inflitti, eventi, H) {
    if (!att.speciali || inflitti <= 0) return;
    speso(att, attacco);
    if (di(att, 'paga').some((x) => riguarda(x, attacco)) && att.hp > costoVena(att) && una(att, 't', 'paga')) {
      att.hp -= costoVena(att);
      H.emetti(s, eventi, { tipo: 'tratto', id: att.id, parola: `−${costoVena(att)} Vita`, testo: `Vena Aperta beve ${costoVena(att)} di Vita da ${att.nome}.` });
    }
    const legame = di(att, 'patto').find((x) => riguarda(x, attacco));
    if (legame && bers.stato === 'attivo' && usi(att).legato !== bers.id) { usi(att).legato = bers.id; H.emetti(s, eventi, { tipo: 'tratto', id: bers.id, parola: 'legato', testo: `La mano si stringe: ${bers.nome} è legato a ${att.nome}.` }); }
    const voci = di(att, 'richiamo').find((x) => riguarda(x, attacco));
    if (voci && una(att, 't', 'richiamo')) {
      const mossi = [];
      for (const o of Object.values(s.creature).filter((x) => x.lato !== 'pg' && x.id !== bers.id && x.stato === 'attivo' && !immobile(x) && G.distanza(x, bers) <= voci.n).sort((a, b) => G.distanza(a, bers) - G.distanza(b, bers) || (a.id < b.id ? -1 : 1))) {
        let k = 0;
        while (k < 2 && G.distanza(o, bers) > 1 && sposta(s, bers, o, -1, eventi)) k++;
        if (k) mossi.push(o.nome);
      }
      if (mossi.length) H.emetti(s, eventi, { tipo: 'tratto', id: bers.id, parola: 'chiama', testo: `${bers.nome} chiama con la voce di ${att.nome}: ${mossi.join(', ')} ${mossi.length === 1 ? 'si avvicina' : 'si avvicinano'}.` });
    }
    const v = di(att, 'vampata').find((x) => riguarda(x, attacco));
    if (v && H.infliggi && una(att, 't', 'vampata')) {
      const chi = Object.values(s.creature).filter((o) => o.id !== att.id && o.id !== bers.id && o.stato === 'attivo' && G.distanza(o, bers) <= 1), q = v.n * grado(att.livello);
      for (const o of chi) if (!s.finito) H.infliggi(s, att, o, q, 'fuoco', eventi, H.rng, `Le pagine del Registro bruciano ${o.nome}: ${q} Sangue`);
    }
    const e = di(att, 'cura_colpo').find((x) => riguarda(x, attacco) && libera(att, 't', 'cura:' + x.id));
    if (e) {
      const t = e.chi === 'me' ? att : Object.values(s.creature)
        .filter((o) => o.lato === att.lato && o.id !== att.id && o.stato === 'attivo' && o.hp < o.hpMax && G.distanza(o, att) <= 6)
        .sort((a, b) => a.hp / a.hpMax - b.hp / b.hpMax)[0];
      if (t && t.stato === 'attivo' && t.hp < t.hpMax) {
        una(att, 't', 'cura:' + e.id);
        cura(s, t, 1 + 2 * grado(att.livello), eventi, H, `${voce(e.id).n} ${e.chi === 'me' ? 'pareggia i conti di' : 'risuona per'} ${t.nome}`);
      }
    }
  }

  /* i tratti delle armi comuni, dopo un colpo a segno su un nemico ancora in piedi */
  const immobile = (b) => eGrande(b) || b.ruolo === 'capo' || b.ruolo === 'boss';
  // una casella via da chi colpisce (o verso di lui), se è libera
  function sposta(s, att, bers, verso, eventi) {
    const dx = Math.sign(bers.x - att.x) * verso, dy = Math.sign(bers.y - att.y) * verso, q = { x: bers.x + dx, y: bers.y + dy };
    if (!G.libera(s.mappa, q.x, q.y) || Object.values(s.creature).some((o) => o !== bers && o.stato !== 'morto' && o.x === q.x && o.y === q.y)) return false;
    // la mappa lo fa vedere quando il dado è caduto (passoDa in scontro5e-demo.js): più caselle di fila sono una spinta sola
    const ult = eventi[eventi.length - 1];
    if (ult && ult.tipo === 'sbalzo' && ult.a === bers.id) ult.via.push([q.x, q.y]);
    else eventi.push({ tipo: 'sbalzo', a: bers.id, chi: att.id, da: [bers.x, bers.y], via: [[q.x, q.y]] });
    bers.x = q.x;
    bers.y = q.y;
    return true;
  }
  function tratto(s, att, bers, attacco, mia, eventi, rng, H, parola) {
    const e = (fa) => { const x = mia(fa); return x && voce(x.id).posto === 'tratto' ? x : null; }, volta = (k) => una(att, 't', 'tratto:' + k);
    // chi colpisce più volte non se lo allontana prima di aver finito
    const finito = !s.turno || (s.turno.attacchiRimasti > 0 ? s.turno.attacchiRimasti <= 1 : attacchiPerAzione(att) <= 1);
    if (e('spinge') && (finito || attacco.tipo === 'distanza') && !immobile(bers) && libera(att, 't', 'tratto:spinge') && sposta(s, att, bers, 1, eventi)) { volta('spinge'); parola('indietro', `${attacco.nome} ricaccia indietro ${bers.nome}.`); }
    if (e('tira') && !immobile(bers) && G.distanza(att, bers) > 1 && libera(att, 't', 'tratto:tira') && sposta(s, att, bers, -1, eventi)) { volta('tira'); parola('trascinato', `${attacco.nome} trascina ${bers.nome} più vicino.`); }
    if (e('fiacca') && !CO.ha(bers, 'fiaccato')) { CO.aggiungi(bers, 'fiaccato', { fonte: att.id, scade: { quando: 'fine', di: bers.id } }); parola('intontito', `${bers.nome} è intontito: il prossimo attacco lo fa con svantaggio.`); }
    if (e('incalza')) CO.aggiungi(bers, 'incalzato', { fonte: att.id, dati: { turni: 2 } });
    if (e('in_guardia') && !CO.ha(att, 'in_guardia')) CO.aggiungi(att, 'in_guardia', { fonte: att.id, scade: { quando: 'inizio', di: att.id } });
    const lento = e('rallenta');
    if (lento && (lento.n < 9 || (!immobile(bers) && volta('inchioda')))) {
      CO.aggiungi(bers, 'rallentato', { fonte: att.id, scade: { quando: 'fine', di: bers.id }, dati: { n: lento.n } });
      parola(lento.n < 9 ? 'rallentato' : 'inchiodato', lento.n < 9 ? `${bers.nome} è rallentato: ${lento.n} passi in meno nel suo turno.` : `${bers.nome} è inchiodato: nel suo turno non si muove.`);
    }
    const sangue = e('sanguina');
    if (sangue && !CO.ha(bers, 'sanguina')) { CO.aggiungi(bers, 'sanguina', { fonte: att.id, dati: { n: cresce(att, sangue) } }); parola('sanguina', `${bers.nome} sanguina.`); }
    const amm = e('ammacca');
    if (amm && (bers.ammaccato || 0) < amm.n && volta('ammacca')) { bers.ammaccato = (bers.ammaccato || 0) + 1; bers.ca -= 1; parola('armatura −1', `L'armatura di ${bers.nome} si ammacca: Classe Armatura ${bers.ca}.`); }
    if (e('atterra_ts') && !CO.ha(bers, 'prono') && volta('atterra')) {
      const cd = 8 + (attacco.bonus || 0) - (AL.grado(att, attacco.id) || 0), ts = CO.tiroSalvezza(bers, 'FOR', cd, { rng, contro: 'prono' });
      if (!ts.ok) { CO.aggiungi(bers, 'prono'); parola('a terra', `${attacco.nome} getta a terra ${bers.nome}.`); }
    }
  }
  // all'inizio del turno di chi sanguina (combat5e.avviaTurno)
  function sanguina(s, c, eventi, rng, H) {
    for (const x of CO.trova(c, 'sanguina')) {
      CO.togli(c, 'sanguina', x.fonte);
      if (c.stato === 'attivo' && s.creature[x.fonte]) H.infliggi(s, s.creature[x.fonte], c, x.dati.n, 'tagliente', eventi, rng, `${c.nome} sanguina: ${x.dati.n} Sangue`);
    }
  }
  const passiInMeno = (c) => CO.trova(c, 'rallentato').reduce((t, x) => t + x.dati.n, 0);

  // Debito Breve: appena si riscuote si ricompare accanto a chi è segnato (combat5e, azione «forma»)
  function dopoForma(s, c, eventi, H) {
    if (!riscuote(c, inMano(c))) return;
    const b = s.creature[usi(c).segnato];
    if (!b || b.stato !== 'attivo' || G.distanza(b, c) <= 1 || G.distanza(b, c) > 8 || CO.velocita(c) === 0) return;
    const posti = [];
    for (let y = b.y - 1; y <= b.y + 1; y++) for (let x = b.x - 1; x <= b.x + 1; x++) if (G.libera(s.mappa, x, y) && !Object.values(s.creature).some((o) => o.stato !== 'morto' && o.x === x && o.y === y)) posti.push({ x, y });
    const q = posti.sort((p, o) => G.distanza(p, c) - G.distanza(o, c))[0];
    if (!q) return;
    const da = [c.x, c.y];
    c.x = q.x;
    c.y = q.y;
    H.emetti(s, eventi, { tipo: 'teletrasporto', id: c.id, x: c.x, y: c.y, da, testo: `${c.nome} ricompare accanto a ${b.nome}: è ora di pagare.` });
  }
  // Giuramento di Brond aperto a scudo: metà del colpo la prende chi si è messo in mezzo. Torna quello che resta a bers
  function intercede(s, att, bers, danni, tipo, eventi, rng, H) {
    if (danni <= 1 || bers.lato !== 'pg') return danni;
    const o = vicini(Object.values(s.creature), bers, 'pg').find((x) => di(x, 'intercede').some((e) => (inMano(x) || {}).speciale === e.id) && !CO.incapacitato(x) && una(x, 't', 'intercede'));
    if (!o) return danni;
    const q = Math.floor(danni / 2);
    H.infliggi(s, att, o, q, tipo, eventi, rng, `${o.nome} si mette davanti a ${bers.nome}: ${q} Sangue`);
    return danni - q;
  }

  // Argano in carica: un giro di catena per ogni colpo dato o preso da vicino
  function avvolge(s, c, vicino, eventi, H) {
    if (!vicino || !c.speciali || c.stato !== 'attivo' || giri(c) >= GIRI || !di(c, 'avvolge').some((e) => (inMano(c) || {}).speciale === e.id)) return;
    usi(c).giri = giri(c) + 1;
    H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: `giro ${giri(c)}`, testo: `L'argano di ${c.nome} prende un giro: ${giri(c)} su ${GIRI}.` });
  }
  // Lunga Attesa: chi la tiene pronta non cammina
  const ferma = (c) => di(c, 'fermo').some((e) => (inMano(c) || {}).speciale === e.id);
  // Passo Fasciato: ci si allontana senza che nessuno colpisca
  const silenzioso = (c) => di(c, 'silenzio').some((e) => (inMano(c) || {}).speciale === e.id);
  // chi: { arma, f } se questa creatura aspetta con l'arco pronto, e null se no
  const inAttesa = (c) => { const e = di(c, 'agguato')[0], a = inMano(c); return e && a && a.speciale === e.id ? { arma: a, e } : null; };
  // la freccia non sbaglia. Vero se chi camminava si ferma
  function agguato(s, att, c, eventi, rng, H) {
    const { arma, e } = inAttesa(att), q = R5.tiraDadi([grado(att.livello), e.f, 0], { rng }).tot, si = !immobile(c);
    H.infliggi(s, att, c, q, arma.tipoDanno, eventi, rng, `${att.nome} aspettava: la freccia prende ${c.nome}, ${q} Sangue`);
    if (c.stato !== 'attivo') return true;
    if (si) H.emetti(s, eventi, { tipo: 'tratto', id: c.id, parola: 'fermo lì', testo: `${c.nome} si ferma dov'è.` });
    return si;
  }

  // dopo un colpo con tiro (combat5e.colpisci)
  function dopoColpo(s, att, bers, attacco, r, d, eventi, rng, H) {
    if (d.inflitti <= 0) return;
    if (bers.speciali) {
      const legato = di(bers, 'patto').length && att.lato !== bers.lato && s.creature[(bers.usiSpeciali || {}).legato];
      if (legato && legato.stato === 'attivo' && una(bers, 't', 'patto')) { H.emetti(s, eventi, { tipo: 'tratto', id: legato.id, parola: 'patto' }); H.infliggi(s, bers, legato, d.inflitti, 'necrotico', eventi, rng, `Il patto pareggia: ${legato.nome} perde quanto ${bers.nome}, ${d.inflitti} Sangue`); }
      if (di(bers, 'dado').some((e) => e.se === 'offeso')) { const u = usi(bers); u.offeso = [...new Set([...(u.offeso || []), att.id])]; }
      const rit = di(bers, 'ritorsione')[0];
      if (rit && attacco.tipo === 'mischia' && !attacco.magia && att.stato === 'attivo') {
        const q = cresce(bers, rit);
        H.infliggi(s, bers, att, q, rit.tipo, eventi, rng, `${voce(rit.id).n} scotta ${att.nome}: ${q} Sangue`);
      }
    }
    avvolge(s, bers, attacco.tipo === 'mischia' && !attacco.magia, eventi, H);
    if (!att.speciali) return;
    dopoDanno(s, att, bers, attacco, d.inflitti, eventi, { ...H, rng });
    const mia = (fa) => di(att, fa).find((e) => riguarda(e, attacco));
    const parola = (p, testo) => H.emetti(s, eventi, { tipo: 'tratto', id: bers.id, parola: p, testo });
    if (mia('smorza')) usi(att).smorzato = bers.id;
    if (mia('suona') && una(att, 't', 'suona')) {
      const chi = Object.values(s.creature).filter((o) => o.id !== att.id && o.lato === att.lato && o.stato === 'attivo' && !CO.ha(o, 'benedetto') && G.distanza(o, att) <= mia('suona').n).sort((a, b) => G.distanza(a, att) - G.distanza(b, att) || (a.id < b.id ? -1 : 1)).slice(0, 2);
      for (const o of chi) CO.aggiungi(o, 'benedetto', { fonte: att.id, scade: { quando: 'inizio', di: att.id } });
      if (chi.length) H.emetti(s, eventi, { tipo: 'tratto', id: att.id, parola: 'suona', testo: `Le corde di ${att.nome} suonano: ${chi.map((o) => o.nome).join(' e ')} ${chi.length === 1 ? 'ha' : 'hanno'} 1 dado da 4 in più per colpire e resistere.` });
      chi.forEach((o) => H.emetti(s, eventi, { tipo: 'tratto', id: o.id, parola: 'benedetto' }));
    }
    if (mia('onda') && (att.passi || 0) >= 3 && una(att, 't', 'onda')) {
      const via = Object.values(s.creature).filter((o) => o.lato !== att.lato && o.stato === 'attivo' && !immobile(o) && G.distanza(o, att) <= 1).filter((o) => sposta(s, att, o, 1, eventi));
      if (via.length) H.emetti(s, eventi, { tipo: 'tratto', id: att.id, parola: 'gong', testo: `Il colpo di ${att.nome} rimbomba: ${via.map((o) => o.nome).join(', ')} ${via.length === 1 ? 'indietreggia' : 'indietreggiano'}.` });
    }
    if (mia('segna') && bers.stato === 'attivo' && usi(att).segnato !== bers.id) { usi(att).segnato = bers.id; parola('segnato', `${bers.nome} è in debito con ${att.nome}.`); }
    if (mia('avvolge')) avvolge(s, att, true, eventi, H);
    const n = mia('scarica') ? giri(att) : 0;
    if (n) usi(att).giri = 0;
    if (mia('rintocca') && una(att, 't', 'rintocca')) {
      const chi = Object.values(s.creature).filter((o) => o.lato !== att.lato && o.stato === 'attivo' && G.distanza(o, att) <= mia('rintocca').n);
      for (const o of chi) if (!CO.ha(o, 'fiaccato')) CO.aggiungi(o, 'fiaccato', { fonte: att.id, scade: { quando: 'fine', di: o.id } });
      if (chi.length) H.emetti(s, eventi, { tipo: 'tratto', id: att.id, parola: 'rintocco', testo: `La campana di ${att.nome} suona: ${chi.map((o) => o.nome).join(', ')} ${chi.length === 1 ? 'farà' : 'faranno'} il prossimo attacco con svantaggio.` });
    }
    if (bers.stato === 'attivo') {
      const paura = () => {
        CO.aggiungi(bers, 'spaventato', { fonte: att.id, scade: { quando: 'fine', di: bers.id } });
        parola('ha paura', `${bers.nome} ha paura: nel suo turno attacca con svantaggio.`);
      };
      tratto(s, att, bers, attacco, mia, eventi, rng, H, parola);
      if (bers.stato !== 'attivo') return;
      if (mia('aggancia') && !immobile(bers) && G.distanza(att, bers) > 1 && una(att, 't', 'aggancia')) {
        let mosso = false;
        while (G.distanza(att, bers) > 1 && sposta(s, att, bers, -1, eventi)) mosso = true;
        if (mosso) parola('trascinato', `Le catene riportano la lama a ${att.nome}, e con la lama ${bers.nome}.`);
      }
      if (n && !immobile(bers)) {
        let k = 0;
        while (k < n && sposta(s, att, bers, 1, eventi)) k++;
        if (k < n && !CO.ha(bers, 'prono')) CO.aggiungi(bers, 'prono');
        parola(k < n ? 'a terra' : 'scagliato', `La molla scatta: ${bers.nome} vola indietro${k < n ? ', sbatte e cade a terra' : ` di ${k} ${k === 1 ? 'casella' : 'caselle'}`}.`);
      }
      if (mia('incatena') && s.ordine[s.idx] === att.id && una(att, 't', 'incatena')) {
        if (immobile(bers)) parola('catena spezzata', `${bers.nome} spezza la catena come niente.`);
        else {
          CO.aggiungi(bers, 'incatenato', { fonte: att.id, scade: { quando: 'inizio', di: att.id } });
          CO.aggiungi(bers, 'rallentato', { fonte: 'ceppo', scade: { quando: 'fine', di: bers.id }, dati: { n: 99 } });
          if (s.turno) s.turno.movimento = 0;
          parola('incatenato', `${bers.nome} è incatenato a ${att.nome}: nessuno dei due si muove.`);
        }
      }
      if (mia('atterra') && !CO.ha(bers, 'prono') && una(att, 'u', 'atterra')) {
        CO.aggiungi(bers, 'prono');
        parola('a terra', `${attacco.nome} getta a terra ${bers.nome}.`);
      }
      if (mia('avvelena') && libera(att, 'u', 'veleno:' + bers.id)) {
        una(att, 'u', 'veleno:' + bers.id);
        if (!(bers.immunita || []).includes('veleno')) {
          CO.aggiungi(bers, 'avvelenato', { fonte: att.id, scade: { quando: 'fine', di: bers.id } });
          parola('avvelenato', `${attacco.nome} avvelena ${bers.nome}: nel suo turno attacca con svantaggio.`);
        }
      }
      if ((mia('paura_critico') && r.crit) || (mia('paura_primo') && una(att, 'u', 'paura'))) paura();
      if (mia('apre') && una(att, 't', 'apre')) {
        CO.aggiungi(bers, 'aiuto', { fonte: att.id, scade: { quando: 'inizio', di: att.id }, dati: { lato: att.lato } });
        parola('scoperto', `${bers.nome} resta scoperto: il prossimo compagno di ${att.nome} che lo attacca ha vantaggio.`);
      }
    }
    const rim = mia('rimbalzo');
    if (rim && !s.finito) {
      const altro = Object.values(s.creature).filter((o) => o.id !== bers.id && o.lato !== att.lato && o.stato === 'attivo' && G.distanza(o, bers) <= 1).sort((a, b) => a.hp - b.hp || (a.id < b.id ? -1 : 1))[0];
      if (altro) { const q = cresce(att, rim); H.infliggi(s, att, altro, q, attacco.tipoDanno, eventi, rng, `${attacco.nome} raggiunge anche ${altro.nome}: ${q} Sangue`); }
    }
  }

  // un nemico abbattuto (colpo o magia)
  function abbattuto(s, att, bers, eventi, H, attacco) {
    if (!att || !att.speciali || att.lato !== 'pg' || bers.lato === 'pg' || bers.stato !== 'morto') return;
    if (di(att, 'scorza').length && att.stato === 'attivo') {
      const q = 2 + (att.livello || 1);
      if ((att.hpTemp || 0) < q) {
        att.hpTemp = q;
        H.emetti(s, eventi, { tipo: 'buff', id: att.id, testo: `${att.nome} prende ${q} di Vita temporanea da ciò che cade.` });
      }
    }
    if (!di(att, 'ancora').some((e) => voce(e.id).posto !== 'tratto' || (attacco && riguarda(e, attacco))) || s.ordine[s.idx] !== att.id || s.turno.ancora) return;
    if (!Object.values(s.creature).some((c) => c.lato !== 'pg' && c.stato === 'attivo') || !una(att, 'u', 'ancora')) return;
    s.turno.ancora = true; // l'azione torna quando quella in corso è spesa (combat5e.js, azione)
    H.emetti(s, eventi, { tipo: 'tratto', id: att.id, parola: 'ancora', testo: `${bers.nome} è caduto, e ${att.nome} può agire ancora.` });
  }
  function inizioTurno(s, c, eventi, H) {
    if (!c.speciali) return;
    usi(c).t = {};
    const rad = di(c, 'radici').find((e) => (inMano(c) || {}).speciale === e.id);
    const presi = [];
    if (rad && c.stato === 'attivo') for (const o of Object.values(s.creature)) {
      if (o.stato !== 'attivo' || G.distanza(o, c) > 2) continue;
      if (o.lato === c.lato) cura(s, o, cresce(c, rad), eventi, H, `Le radici di ${c.nome} nutrono ${o.nome}`);
      else if (!CO.trova(o, 'rallentato').some((x) => x.fonte === 'radici')) { CO.aggiungi(o, 'rallentato', { fonte: 'radici', scade: { quando: 'fine', di: o.id }, dati: { n: 2 } }); presi.push(o); }
    }
    presi.forEach((o, i) => H.emetti(s, eventi, { tipo: 'tratto', id: o.id, parola: 'rallentato', ...(i ? {} : { testo: `Le radici di ${c.nome} trattengono ${presi.map((x) => x.nome).join(', ')}: 2 passi in meno.` }) }));
    const r = di(c, 'ricresce');
    if (r.length && c.stato === 'attivo' && c.hp <= c.hpMax / 2) cura(s, c, r.reduce((t, e) => t + cresce(c, e), 0), eventi, H, `${voce(r[0].id).n} ricresce su ${c.nome}`);
  }

  /* ---- Magia ---- */
  const cd = (c) => somma(c, 'magia_cd');
  const colpireMagia = (c) => somma(c, 'magia_colpire');
  const curaPiu = (c) => di(c, 'cura_piu').reduce((t, e) => t + cresce(c, e) - 1, 0);
  // la prima magia con carica di ogni scontro non la consuma
  const gratis = (c) => Boolean(di(c, 'gratis').length) && una(c, 'u', 'gratis');
  const iniziativa = (c) => somma(c, 'iniziativa');
  const sanita = (c, n) => (di(c, 'sanita').length ? Math.ceil(n * 2 / 3) : n);

  const SQ_SPECIALI5E = { di, SPECIALI, PRONTE, forma, cambiaForma, POSTI, NOMI_POSTO, def, grado, adatto, saUsare, portate, possiede, pulisci, impugna, riponi, trovata, nomiAdatti, descrivi, attaccoDaArma, armaturaDi,
    applica, inMano, trattoDi, fora, striscio, seconda, sanguina, passiInMeno, giri, ferma, inAttesa, silenzioso, agguato, dopoForma, intercede, tiroPulito, vantaggio, svantaggio, critico, caInPiu, danniExtra, ritira, dopoTiro, dimezza, regge, dopoDanno, dopoColpo, abbattuto, inizioTurno, cd, colpireMagia, curaPiu, gratis, iniziativa, sanita, CRESCE };
  if (isNode) module.exports = SQ_SPECIALI5E;
  else root.SQ_SPECIALI5E = SQ_SPECIALI5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
