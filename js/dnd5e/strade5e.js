/* Baratro D&D 5e — Le strade: al livello 3 ogni classe sceglie una strada (due per classe; chi lavora con i segni di segni5e.js ne ha tre).
   Livello 3 e 10: effetti sempre attivi, fatti con gli stessi mattoni delle armi speciali (armi-speciali5e.js, SPECIALI: fa, se, per).
   Livello 6: un potere con pulsante, una volta a scontro (privilegi5e.js lo mostra, qui c'è cosa fa).
   La scelta sta sulla scheda (pg.strada); si cambia solo al campo. */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined';
  const D5 = isNode ? require('./data5e.js') : root.SQ_DND5E;
  const R5 = isNode ? require('./rules5e.js') : root.SQ_RULES5E;
  const G = isNode ? require('./griglia5e.js') : root.SQ_GRIGLIA5E;
  const CO = isNode ? require('./condizioni5e.js') : root.SQ_CONDIZIONI5E;

  const SG = () => (isNode ? require('./segni5e.js') : root.SQ_SEGNI5E); // si carica dopo

  const DAL = 3, POTERE_DAL = 6, FINE_DAL = 10;
  const dado = (f, se, per) => ({ fa: 'dado', f, se, per: per || 'arma' });

  /* tre: effetto dal livello 3. sei: potere {nome, breve, desc, costo, bersaglio, raggio, fai:[…]}. dieci: effetto dal livello 10.
     fai: scoppio {r, su:'me'|'bersaglio', ts, dadi, tipo, cond}, scorza {chi, x}, cura {chi, x, soloGiu}, mira {chi}, ispira, sparisci, slot, segna, drena, colpo {dadi, prono}.
     Con i segni per terra (segni5e.js): spallata {n}, richiama {dadi}, strappa, ai_piedi, balzo {dadi}, lega, strattone, scambio, campana, detona {dadi per carica}, balla, confine, sboccia, attraversa, conto. */
  const STRADE = {
    muraglia: { classe: 'guerriero', nome: 'Muraglia', breve: 'Tieni in piedi chi ti sta accanto.',
      tre: { t: 'I compagni accanto a te hanno +1 alla Classe Armatura.', fx: [{ fa: 'guardia', n: 1 }] },
      sei: { nome: 'Dietro di me', breve: 'Vita temporanea ai vicini', desc: 'Azione bonus: tu e i compagni entro 2 caselle prendete Vita temporanea pari a 4 + il tuo livello.', costo: 'bonus', fai: [{ f: 'scorza', chi: 2, x: 1 }] },
      dieci: { t: 'Il primo colpo che ricevi in ogni scontro toglie metà Sangue.', fx: [{ fa: 'dimezza' }] } },
    boia: { classe: 'guerriero', nome: 'Boia', breve: 'Chi è già ferito non si rialza.',
      tre: { t: 'Togli più Sangue a chi è sotto metà Vita.', fx: [dado(4, 'ferito')] },
      sei: { nome: 'Sentenza', breve: 'un colpo, 3d8 in più', desc: 'Un attacco in mischia che, se va a segno, fa 3 dadi da 8 di Sangue in più.', costo: 'attacco', bersaglio: 'nemico', fai: [{ f: 'colpo', dadi: [3, 8] }] },
      dieci: { t: 'Chi subisce un tuo colpo critico ha paura: nel suo turno attacca con svantaggio.', fx: [{ fa: 'paura_critico' }] } },

    argine: { classe: 'guerriero', nome: 'Argine', breve: 'Dove stanno, lo decidi tu.',
      tre: { t: 'Il primo colpo in mischia a segno di ogni tuo turno spinge via il nemico di una casella. Se sbatte contro qualcosa subisce 1 dado da 6. I capi non si spostano.', fx: [{ fa: 'sposta' }] },
      sei: { nome: 'Travolgi', breve: 'colpisci e spingi di 3', desc: 'Un attacco in mischia che, se va a segno, spinge il nemico di 3 caselle, anche nel fuoco e nei lacci.', costo: 'attacco', bersaglio: 'nemico', fai: [{ f: 'spallata', n: 3 }] },
      dieci: { t: 'Quando colpisci chi si allontana da te, resta fermo dov\'è.', fx: [{ fa: 'ferma' }] } },

    frana: { classe: 'barbaro', nome: 'Frana', breve: 'Butti a terra tutto quello che tocchi.',
      tre: { t: 'Il primo colpo a segno di ogni scontro getta a terra il nemico.', fx: [{ fa: 'atterra' }] },
      sei: { nome: 'Crollo', breve: 'a terra tutti i vicini', desc: 'Azione: ogni nemico accanto a te subisce 3 dadi da 8 e, se non resiste con la Forza, cade a terra. Chi resiste subisce metà.', costo: 'azione', fai: [{ f: 'scoppio', r: 1, su: 'me', ts: 'FOR', dadi: [3, 8], tipo: 'contundente', cond: 'prono' }] },
      dieci: { t: 'I tuoi colpi raggiungono anche un secondo nemico accanto al primo.', fx: [{ fa: 'rimbalzo', n: 1 }] } },
    ceppo: { classe: 'barbaro', nome: 'Ceppo', breve: 'Ti colpiscono e resti lì.',
      tre: { t: 'All\'inizio del tuo turno, se sei sotto metà Vita, ne recuperi un po\'.', fx: [{ fa: 'ricresce', n: 0 }] },
      sei: { nome: 'Pelle spessa', breve: '3 × livello di Vita temporanea', desc: 'Azione bonus: prendi Vita temporanea pari a 3 × il tuo livello.', costo: 'bonus', fai: [{ f: 'scorza', chi: 'me', x: 3 }] },
      dieci: { t: 'La prima volta che cadresti in ogni scontro resti in piedi con 1 di Vita.', fx: [{ fa: 'regge' }] } },

    crepa: { classe: 'barbaro', nome: 'Crepa', breve: 'Il pavimento cede prima di te.',
      tre: { t: 'Il primo colpo in mischia a segno di ogni tuo turno spacca il pavimento sotto il nemico, per 2 giri: lì ogni passo costa il doppio, anche ai tuoi.', fx: [{ fa: 'crepa' }] },
      sei: { nome: 'Balzo', breve: 'salti addosso a chi vuoi', desc: 'Azione bonus: salti accanto a un nemico entro 5 caselle, sopra tutto quello che c\'è in mezzo. Chi è accanto a dove atterri subisce 2 dadi da 6, metà se resiste con la Forza, e sotto di lui il pavimento si spacca.', costo: 'bonus', bersaglio: 'nemico_lontano', raggio: 5, fai: [{ f: 'balzo', dadi: [2, 6] }] },
      dieci: { t: 'Il nemico che finisce il giro in una tua crepa subisce 1 dado da 8.', fx: [{ fa: 'inghiotte' }] } },

    senza_volto: { classe: 'ladro', nome: 'Senza volto', breve: 'Nessuno si ricorda di te.',
      tre: { t: 'Il primo attacco di ogni nemico contro di te ha svantaggio.', fx: [{ fa: 'sfugge' }] },
      sei: { nome: 'Sparire', breve: 'invisibile per un giro', desc: 'Azione bonus: resti invisibile fino al tuo prossimo turno. Attacchi con vantaggio, ti attaccano con svantaggio.', costo: 'bonus', fai: [{ f: 'sparisci' }] },
      dieci: { t: 'Il tuo primo attacco contro ogni nemico ha vantaggio.', fx: [{ fa: 'vantaggio', se: 'nuovo', per: 'arma' }] } },
    fiele: { classe: 'ladro', nome: 'Fiele', breve: 'Basta un graffio, poi aspetti.',
      tre: { t: 'Il primo colpo contro ogni nemico lo avvelena: nel suo turno attacca con svantaggio.', fx: [{ fa: 'avvelena' }] },
      sei: { nome: 'Fiala rotta', breve: 'nube di veleno', desc: 'Azione: lanci una fiala entro 6 caselle. Il bersaglio e chi gli sta accanto subiscono 3 dadi da 6 di veleno e, se non resistono con la Costituzione, restano avvelenati. Chi resiste subisce metà.', costo: 'azione', bersaglio: 'nemico_lontano', raggio: 6, fai: [{ f: 'scoppio', r: 1, su: 'bersaglio', ts: 'COS', dadi: [3, 6], tipo: 'veleno', cond: 'avvelenato' }] },
      dieci: { t: 'Togli più Sangue a chi è sotto metà Vita.', fx: [dado(4, 'ferito')] } },

    filo_teso: { classe: 'ladro', nome: 'Filo teso', breve: 'Il pavimento lavora per te.',
      tre: { t: 'La prima volta che ti muovi in ogni tuo turno lasci un laccio dov\'eri, fino a 3 insieme. Il nemico che ci passa resiste con la Destrezza, o cade e subisce 1 dado da 6, che cresce ai livelli 5 e 11.', fx: [{ fa: 'lacci' }] },
      sei: { nome: 'Strappo', breve: 'trascina nei lacci', desc: 'Azione bonus: tiri tutti i fili. Ogni nemico entro 2 caselle da un tuo laccio ci finisce dentro, e il laccio scatta. I capi non si spostano, ma il filo li ferisce.', costo: 'bonus', fai: [{ f: 'strappa' }] },
      dieci: { t: 'Chi cade in un tuo laccio resta legato fino alla fine del suo turno. I capi no.', fx: [{ fa: 'legato' }] } },

    pietra: { classe: 'monaco', nome: 'Passo di pietra', breve: 'Il corpo come un muro.',
      tre: { t: '+1 alla tua Classe Armatura.', fx: [{ fa: 'ca', n: 1 }] },
      sei: { nome: 'Palmo fermo', breve: 'un colpo che getta a terra', desc: 'Un colpo in mischia che, se va a segno, fa 2 dadi da 8 in più e getta a terra.', costo: 'attacco', bersaglio: 'nemico', fai: [{ f: 'colpo', dadi: [2, 8], prono: 1 }] },
      dieci: { t: 'Il primo colpo che ricevi in ogni scontro toglie metà Sangue.', fx: [{ fa: 'dimezza' }] } },
    mille_mani: { classe: 'monaco', nome: 'Mille mani', breve: 'Sei ovunque, e colpisci ovunque.',
      tre: { t: 'Ti muovi di una casella in più e il primo colpo di ogni turno toglie più Sangue.', fx: [{ fa: 'vel', n: 1 }, dado(4, 'primo', 'corpo')] },
      sei: { nome: 'Turbine', breve: 'colpisci tutti i vicini', desc: 'Azione bonus: ogni nemico accanto a te subisce 2 dadi da 8, metà se resiste con la Destrezza.', costo: 'bonus', fai: [{ f: 'scoppio', r: 1, su: 'me', ts: 'DES', dadi: [2, 8], tipo: 'contundente' }] },
      dieci: { t: 'Una volta per turno un attacco sbagliato si ritira da solo.', fx: [{ fa: 'ritira', ogni: 'turno', per: 'corpo' }] } },
    corrente: { classe: 'monaco', nome: 'Corrente', breve: 'Il vento non gira attorno alle cose.',
      tre: { t: 'Dopo il primo colpo a segno di ogni tuo turno hai 2 passi in più, e nessuno ti colpisce mentre te ne vai.', fx: [{ fa: 'scivola' }] },
      sei: { nome: 'Attraversa', breve: 'passi in mezzo ai nemici', desc: 'Azione bonus: corri in linea retta attraverso un nemico entro 5 caselle ed esci dall\'altra parte. Ogni nemico sulla strada subisce 2 dadi da 10, metà se resiste con la Destrezza. Serve una casella libera dietro di lui e nessun muro in mezzo.', costo: 'bonus', bersaglio: 'nemico_lontano', raggio: 5, fai: [{ f: 'attraversa', dadi: [2, 10] }] },
      dieci: { t: 'Chi attraversi ti viene trascinato dietro di 2 caselle, passando su quello che c\'è per terra. I capi no.', fx: [{ fa: 'risucchio' }] } },

    custodia: { classe: 'paladino', nome: 'Voto di custodia', breve: 'Giuri di riportarli tutti indietro.',
      tre: { t: 'Una volta per turno, quando ferisci un nemico, il compagno più ferito vicino a te recupera un po\' di Vita.', fx: [{ fa: 'cura_colpo', chi: 'compagno', per: 'tutto' }] },
      sei: { nome: 'Luce ferma', breve: 'Vita temporanea a tutti', desc: 'Azione bonus: tu e i compagni entro 6 caselle prendete Vita temporanea pari a 4 + il tuo livello.', costo: 'bonus', fai: [{ f: 'scorza', chi: 6, x: 1 }] },
      dieci: { t: 'I compagni accanto a te hanno +1 alla Classe Armatura.', fx: [{ fa: 'guardia', n: 1 }] } },
    castigo: { classe: 'paladino', nome: 'Voto di castigo', breve: 'Chi ti ha ferito paga.',
      tre: { t: 'Togli più Sangue a chi ti ha ferito in questo scontro.', fx: [dado(6, 'offeso')] },
      sei: { nome: 'Condanna', breve: '+2d6 a ogni tuo colpo su di lui', desc: 'Azione bonus: condanni un nemico entro 12 caselle. Per tutto lo scontro ogni tuo colpo gli fa 2 dadi da 6 di Sangue in più.', costo: 'bonus', bersaglio: 'nemico_lontano', fai: [{ f: 'segna', dadi: [2, 6] }] },
      dieci: { t: 'Chi subisce un tuo colpo critico ha paura: nel suo turno attacca con svantaggio.', fx: [{ fa: 'paura_critico' }] } },
    confine: { classe: 'paladino', nome: 'Voto del confine', breve: 'Di qui non passano.',
      tre: { t: 'Il primo colpo a segno di ogni tuo turno accende il pavimento sotto il nemico: fino a fine giro chi lo attacca ha vantaggio.', fx: [{ fa: 'illumina' }] },
      sei: { nome: 'Di qui no', breve: 'una linea che ferma i nemici', desc: 'Azione bonus: tracci davanti a te una linea di 5 caselle, dalla parte del nemico che tocchi, per 3 giri. I compagni passano. Un nemico che ci entra, o ci viene spinto, subisce 2 dadi da 8 radioso e si ferma lì; se resiste con la Saggezza subisce metà e passa. I capi si feriscono ma non si fermano.', costo: 'bonus', bersaglio: 'nemico_lontano', raggio: 12, fai: [{ f: 'confine' }] },
      dieci: { t: 'Chi si ferma sul confine cade a terra.', fx: [{ fa: 'ginocchio' }] } },

    branco: { classe: 'ranger', nome: 'Branco', breve: 'Non cacci mai da solo.',
      tre: { t: 'Togli più Sangue ai nemici che hanno accanto un tuo compagno.', fx: [dado(4, 'compagno')] },
      sei: { nome: 'Accerchiate', breve: 'vantaggio a tutti', desc: 'Azione bonus: tu e i compagni entro 6 caselle avete vantaggio sul prossimo attacco.', costo: 'bonus', fai: [{ f: 'mira', chi: 6 }] },
      dieci: { t: 'Una volta per turno chi ferisci resta scoperto: il prossimo compagno che lo attacca ha vantaggio.', fx: [{ fa: 'apre' }] } },
    lungo_tiro: { classe: 'ranger', nome: 'Lungo tiro', breve: 'Il primo a colpire, da lontano.',
      tre: { t: 'Tiri senza svantaggio anche da molto lontano o con un nemico accanto, e fai danni in più da almeno 4 caselle.', fx: [{ fa: 'tiro_pulito' }, dado(4, 'lontano')] },
      sei: { nome: 'Pioggia di frecce', breve: 'colpisci in tre caselle per tre', desc: 'Azione: il bersaglio entro 12 caselle e chi gli sta accanto subiscono 4 dadi da 8, metà se resistono con la Destrezza.', costo: 'azione', bersaglio: 'nemico_lontano', fai: [{ f: 'scoppio', r: 1, su: 'bersaglio', ts: 'DES', dadi: [4, 8], tipo: 'perforante' }] },
      dieci: { t: 'Fai un colpo critico con un numero in meno sul dado.', fx: [{ fa: 'critico', per: 'arma' }] } },

    corda_corta: { classe: 'ranger', nome: 'Corda corta', breve: 'Due prede, un solo colpo.',
      tre: { t: 'Il primo tiro da lontano a segno di ogni tuo turno tira il nemico di una casella verso di te, anche nel fuoco e nei lacci. I capi non si spostano.', fx: [{ fa: 'tira' }] },
      sei: { nome: 'Legati insieme', breve: 'ferisci uno, ferisci due', desc: 'Azione bonus: leghi un nemico entro 12 caselle a quello più vicino a lui, per 3 giri. Quando uno dei due è ferito, da chiunque, l\'altro subisce metà di quel Sangue. Vale anche con i capi.', costo: 'bonus', bersaglio: 'nemico_lontano', fai: [{ f: 'lega' }] },
      dieci: { t: 'Se uno dei due legati cade, trascina l\'altro: 2 dadi da 8, e resta fermo fino alla fine del suo turno. I capi si feriscono, ma non si fermano.', fx: [{ fa: 'peso_morto' }] } },

    mano_viva: { classe: 'chierico', nome: 'Mano viva', breve: 'Nessuno resta a terra.',
      tre: { t: 'Le tue cure ridanno più Vita.', fx: [{ fa: 'cura_piu', n: 3 }] },
      sei: { nome: 'In piedi', breve: 'rialza tutti i caduti', desc: 'Azione bonus: ogni compagno a terra entro 6 caselle si rialza con Vita pari a 4 + il tuo livello.', costo: 'bonus', fai: [{ f: 'cura', chi: 6, x: 1, soloGiu: 1 }] },
      dieci: { t: 'All\'inizio del tuo turno, se sei sotto metà Vita, ne recuperi un po\'.', fx: [{ fa: 'ricresce', n: 1 }] } },
    cenere: { classe: 'chierico', nome: 'Parola di cenere', breve: 'La preghiera che brucia.',
      tre: { t: 'Le tue magie fanno un po\' di Sangue in più.', fx: [{ fa: 'danno', n: 1, per: 'magia' }] },
      sei: { nome: 'Giudizio', breve: 'luce su un\'area', desc: 'Azione: il bersaglio entro 12 caselle e i nemici fino a 2 caselle da lui subiscono 4 dadi da 8 radiosi, metà se resistono con la Destrezza.', costo: 'azione', bersaglio: 'nemico_lontano', fai: [{ f: 'scoppio', r: 2, su: 'bersaglio', ts: 'DES', dadi: [4, 8], tipo: 'radioso' }] },
      dieci: { t: 'Alle tue magie si resiste peggio (+1 alla Difficoltà).', fx: [{ fa: 'magia_cd', n: 1 }] } },

    rintocco: { classe: 'chierico', nome: 'Rintocco', breve: 'Dove suona, non si cade.',
      tre: { t: 'La prima magia di cura di ogni tuo turno lascia terra sacra sotto chi curi, per 2 giri: i nemici attaccano con svantaggio chi ci sta sopra.', fx: [{ fa: 'sacro' }] },
      sei: { nome: 'Campana', breve: 'suona a ogni fine giro', desc: 'Azione bonus: pianti una campana dove sei, e resta lì per 3 giri. A ogni fine giro, entro 2 caselle, i compagni recuperano Vita pari a 2 + metà del tuo livello e i nemici subiscono 1 dado da 8 radioso.', costo: 'bonus', fai: [{ f: 'campana' }] },
      dieci: { t: 'Chi sente la campana da nemico e non resiste con la Saggezza ha paura: nel suo turno attacca con svantaggio.', fx: [{ fa: 'campana_paura' }] } },

    scriba_scudi: { classe: 'mago', nome: 'Scriba di scudi', breve: 'Hai scritto anche la tua difesa.',
      tre: { t: '+1 alla tua Classe Armatura.', fx: [{ fa: 'ca', n: 1 }] },
      sei: { nome: 'Pagina bianca', breve: 'Vita temporanea a tutti', desc: 'Azione bonus: tu e i compagni entro 6 caselle prendete Vita temporanea pari a 4 + il tuo livello.', costo: 'bonus', fai: [{ f: 'scorza', chi: 6, x: 1 }] },
      dieci: { t: 'Il primo colpo che ricevi in ogni scontro toglie metà Sangue.', fx: [{ fa: 'dimezza' }] } },
    scriba_luoghi: { classe: 'mago', nome: 'Scriba dei luoghi', breve: 'Scrivi per terra, non sui nemici.',
      tre: { t: 'La prima magia che ferisce un nemico in ogni tuo turno lascia il fuoco sotto di lui, per 2 giri. Chi ci passa o ci resta si brucia, anche i compagni.', fx: [{ fa: 'scia' }] },
      sei: { nome: 'Richiamo', breve: 'i fuochi si alzano tutti', desc: 'Azione bonus: ogni nemico dentro o accanto a un fuoco per terra subisce 3 dadi da 6, metà se resiste con la Destrezza. Poi i fuochi si spengono.', costo: 'bonus', fai: [{ f: 'richiama', dadi: [3, 6] }] },
      dieci: { t: 'Il fuoco per terra non brucia più te né i tuoi compagni.', fx: [{ fa: 'mani_fredde' }] } },
    scriba_roghi: { classe: 'mago', nome: 'Scriba di roghi', breve: 'Ogni pagina finisce in fumo.',
      tre: { t: 'Le tue magie fanno un po\' di Sangue in più.', fx: [{ fa: 'danno', n: 1, per: 'magia' }] },
      sei: { nome: 'Pagina che brucia', breve: 'fuoco come azione bonus', desc: 'Azione bonus: il bersaglio entro 12 caselle e chi gli sta accanto subiscono 2 dadi da 8 da fuoco, metà se resistono con la Destrezza.', costo: 'bonus', bersaglio: 'nemico_lontano', fai: [{ f: 'scoppio', r: 1, su: 'bersaglio', ts: 'DES', dadi: [2, 8], tipo: 'fuoco' }] },
      dieci: { t: 'Fai un critico magico con un numero in meno sul dado.', fx: [{ fa: 'critico', per: 'magia' }] } },

    sangue_caldo: { classe: 'stregone', nome: 'Sangue caldo', breve: 'La magia ti difende da sola.',
      tre: { t: 'Quando abbatti un nemico prendi Vita temporanea pari a 2 + il tuo livello.', fx: [{ fa: 'scorza' }] },
      sei: { nome: 'Il sangue bolle', breve: 'fuoco attorno a te', desc: 'Azione: ogni nemico entro 2 caselle da te subisce 4 dadi da 8 da fuoco, metà se resiste con la Destrezza.', costo: 'azione', fai: [{ f: 'scoppio', r: 2, su: 'me', ts: 'DES', dadi: [4, 8], tipo: 'fuoco' }] },
      dieci: { t: 'Chi ti colpisce da vicino si scotta.', fx: [{ fa: 'ritorsione', n: 1, tipo: 'fuoco' }] } },
    vena_storta: { classe: 'stregone', nome: 'Vena storta', breve: 'Il caso lavora per te. Quasi sempre.',
      tre: { t: 'Il primo attacco magico che sbagli in ogni scontro si ritira da solo.', fx: [{ fa: 'ritira', ogni: 'scontro', per: 'magia' }] },
      sei: { nome: 'Dado rubato', breve: 'ricarica una magia', desc: 'Azione bonus: recuperi la carica magica spesa più alta, fino a metà del tuo livello.', costo: 'bonus', fai: [{ f: 'slot' }] },
      dieci: { t: 'La prima magia di ogni tuo turno toglie più Sangue.', fx: [dado(6, 'primo', 'magia')] } },

    miccia: { classe: 'stregone', nome: 'Miccia', breve: 'Prima li carichi, poi scegli quando.',
      tre: { t: 'La prima magia che ferisce un nemico in ogni tuo turno gli lascia addosso una carica, fino a 3 sullo stesso nemico. Restano finché non le fai esplodere.', fx: [{ fa: 'carica' }] },
      sei: { nome: 'Adesso', breve: 'esplodono tutte le cariche', desc: 'Azione bonus: tutte le cariche esplodono insieme, a qualunque distanza. Ogni nemico carico subisce 2 dadi da 8 da fulmine per carica, e chi gli sta accanto la metà. Chi resiste con la Destrezza dimezza.', costo: 'bonus', fai: [{ f: 'detona', dadi: [2, 8] }] },
      dieci: { t: 'Quando un nemico carico cade, le sue cariche saltano sul nemico più vicino.', fx: [{ fa: 'cariche_saltano' }] } },

    patto_sete: { classe: 'warlock', nome: 'Patto della sete', breve: 'Quello che togli a loro resta a te.',
      tre: { t: 'Una volta per turno, quando ferisci un nemico, recuperi un po\' di Vita.', fx: [{ fa: 'cura_colpo', chi: 'me', per: 'tutto' }] },
      sei: { nome: 'Bevi', breve: 'toglie Sangue, e metà ti cura', desc: 'Azione: un nemico entro 12 caselle subisce 4 dadi da 8 necrotici, metà se resiste con la Costituzione. Recuperi metà dei danni.', costo: 'azione', bersaglio: 'nemico_lontano', fai: [{ f: 'drena', ts: 'COS', dadi: [4, 8], tipo: 'necrotico' }] },
      dieci: { t: 'Quando abbatti un nemico prendi Vita temporanea pari a 2 + il tuo livello.', fx: [{ fa: 'scorza' }] } },
    patto_coro: { classe: 'warlock', nome: 'Patto del coro', breve: 'Le voci parlano anche a loro.',
      tre: { t: 'Il primo nemico che colpisci in ogni scontro ha paura: nel suo turno attacca con svantaggio.', fx: [{ fa: 'paura_primo' }] },
      sei: { nome: 'Coro', breve: 'spaventa tutti i vicini', desc: 'Azione: ogni nemico entro 2 caselle da te subisce 3 dadi da 8 psichici e, se non resiste con la Saggezza, ha paura. Chi resiste subisce metà.', costo: 'azione', fai: [{ f: 'scoppio', r: 2, su: 'me', ts: 'SAG', dadi: [3, 8], tipo: 'psichico', cond: 'spaventato' }] },
      dieci: { t: 'Alle tue magie si resiste peggio (+1 alla Difficoltà).', fx: [{ fa: 'magia_cd', n: 1 }] } },

    patto_soglia: { classe: 'warlock', nome: 'Patto della soglia', breve: 'Non sei mai dove ti cercano.',
      tre: { t: 'La prima volta che ti muovi in ogni tuo turno lasci una soglia dov\'eri, per 2 giri, fino a 2 insieme. Il primo nemico che ci entra, se non resiste con la Saggezza, torna da dove era partito e si ferma. I capi no.', fx: [{ fa: 'soglie' }] },
      sei: { nome: 'Scambio', breve: 'prendi il suo posto', desc: 'Azione bonus: tu e un nemico entro 8 caselle vi scambiate di posto. Se dov\'eri c\'è il fuoco o un laccio, adesso è un problema suo. Con i capi non funziona.', costo: 'bonus', bersaglio: 'nemico_lontano', raggio: 8, fai: [{ f: 'scambio' }] },
      dieci: { t: 'Il nemico con cui ti scambi subisce 2 dadi da 8 psichici e ha paura: nel suo turno attacca con svantaggio.', fx: [{ fa: 'a_pezzi' }] } },

    canto_guerra: { classe: 'bardo', nome: 'Canto di guerra', breve: 'Cantano tutti, e nessuno trema.',
      tre: { t: 'Una volta per turno chi ferisci resta scoperto: il prossimo compagno che lo attacca ha vantaggio.', fx: [{ fa: 'apre' }] },
      sei: { nome: 'Tutti insieme', breve: 'ispiri tutti i vicini', desc: 'Azione bonus: tu e i compagni entro 6 caselle aggiungete 1 dado da 6 al prossimo tiro per colpire.', costo: 'bonus', fai: [{ f: 'ispira', chi: 6 }] },
      dieci: { t: 'I compagni accanto a te hanno +1 alla Classe Armatura.', fx: [{ fa: 'guardia', n: 1 }] } },
    canto_funebre: { classe: 'bardo', nome: 'Canto funebre', breve: 'Lo canti prima, per risparmiare tempo.',
      tre: { t: 'Le tue magie fanno un po\' di Sangue in più.', fx: [{ fa: 'danno', n: 1, per: 'magia' }] },
      sei: { nome: 'Lamento', breve: 'Sangue e terrore in un\'area', desc: 'Azione: il bersaglio entro 12 caselle e chi gli sta accanto subiscono 3 dadi da 8 psichici e, se non resistono con la Saggezza, hanno paura. Chi resiste subisce metà.', costo: 'azione', bersaglio: 'nemico_lontano', fai: [{ f: 'scoppio', r: 1, su: 'bersaglio', ts: 'SAG', dadi: [3, 8], tipo: 'psichico', cond: 'spaventato' }] },
      dieci: { t: 'Chi subisce un tuo colpo critico ha paura: nel suo turno attacca con svantaggio.', fx: [{ fa: 'paura_critico' }] } },

    canto_storto: { classe: 'bardo', nome: 'Canto storto', breve: 'Balla chi non vorrebbe.',
      tre: { t: 'Il primo nemico che ferisci in ogni tuo turno resta confuso fino al suo: chi gli sta accanto può andarsene senza essere colpito.', fx: [{ fa: 'stona' }] },
      sei: { nome: 'Balla', breve: 'un nemico colpisce i suoi', desc: 'Azione bonus: un nemico entro 8 caselle, se non resiste con la Saggezza, fa fino a 4 passi verso il nemico più vicino e lo colpisce. Chi resiste subisce 1 dado da 8 psichico. I capi non ballano, ma si possono far colpire.', costo: 'bonus', bersaglio: 'nemico_lontano', raggio: 8, fai: [{ f: 'balla' }] },
      dieci: { t: 'Se chi balla va a segno, tu e i compagni entro 6 caselle avete vantaggio sul prossimo attacco.', fx: [{ fa: 'applauso' }] } },

    ferita_resa: { classe: 'ecomante', nome: 'Ferita resa', breve: 'Quello che tolgono, lo pagano.',
      tre: { t: 'La prima volta che tu o un compagno perdete Vita in ogni giro, raccogli una Voce.', fx: [{ fa: 'raccoglie' }] },
      sei: { nome: 'Il conto', breve: 'le vostre ferite tornano a lui', desc: 'Azione bonus: scegli un nemico entro 12 caselle, anche un capo. Per 2 giri tutto il Sangue che tu e i compagni perdete lo perde anche lui, fino a 10 + il doppio del tuo livello in tutto.', costo: 'bonus', bersaglio: 'nemico_lontano', fai: [{ f: 'conto' }] },
      dieci: { t: 'Se chi porta il conto cade, il conto ricomincia da capo sul nemico più vicino.', fx: [{ fa: 'eredita' }] } },

    custode_nomi: { classe: 'ecomante', nome: 'Custode dei nomi', breve: 'I morti ti seguono perché li chiami per nome.',
      tre: { t: 'Cominci ogni scontro con una Voce in più.', fx: [{ fa: 'voci', n: 1 }] },
      sei: { nome: 'Appello', breve: 'rialza chi è a terra', desc: 'Azione bonus: tu e i compagni in piedi entro 6 caselle prendete Vita temporanea pari a 4 + il tuo livello; quelli a terra si rialzano con altrettanta Vita.', costo: 'bonus', fai: [{ f: 'scorza', chi: 6, x: 1 }, { f: 'cura', chi: 6, x: 1, soloGiu: 1, anche: 1 }] },
      dieci: { t: 'La prima volta che cadresti in ogni scontro resti in piedi con 1 di Vita.', fx: [{ fa: 'regge' }] } },
    bocca_vuota: { classe: 'ecomante', nome: 'Bocca vuota', breve: 'Hai smesso di chiederti di chi sia la voce.',
      tre: { t: 'Quando paghi con l\'Eco, ogni Voce che manca ti costa 2 invece di 3.', fx: [{ fa: 'sconto', n: 1 }] },
      sei: { nome: 'Urlo vuoto', breve: 'Sangue e terrore in un\'area', desc: 'Azione bonus: il bersaglio entro 12 caselle e chi gli sta accanto subiscono 3 dadi da 8 di danni psichici e hanno paura. Chi resiste con la Saggezza subisce metà e non ha paura.', costo: 'bonus', bersaglio: 'nemico_lontano', fai: [{ f: 'scoppio', r: 1, su: 'bersaglio', ts: 'SAG', dadi: [3, 8], tipo: 'psichico', cond: 'spaventato' }] },
      dieci: { t: 'Togli più Sangue a chi è sotto metà Vita, anche con il Sussurro.', fx: [dado(8, 'ferito', 'tutto')] } },
    semina: { classe: 'druido', nome: 'Semina', breve: 'Prima semini. Poi aspetti che ci passino.',
      tre: { t: 'Il primo nemico che ferisci in ogni tuo turno si ritrova un seme sotto i piedi. Il seme resta lì: ne puoi avere 4 a terra.', fx: [{ fa: 'semina' }] },
      sei: { nome: 'Sboccia', breve: 'i semi afferrano e curano', desc: 'Azione bonus: tutti i tuoi semi sbocciano. I nemici sopra o accanto a un seme subiscono 2 dadi da 8 e non possono muoversi fino alla fine del loro turno; chi resiste con la Forza subisce metà e resta libero. I compagni feriti lì accanto recuperano Vita pari a 4 + metà del tuo livello. I capi non si fermano.', costo: 'bonus', fai: [{ f: 'sboccia', dadi: [2, 8] }] },
      dieci: { t: 'Dove un seme è sbocciato restano i rovi per 2 giri: rallentano tutti e a fine giro tolgono 1 dado da 8 ai nemici.', fx: [{ fa: 'rovi_restano' }] } },

    radice: { classe: 'druido', nome: 'Radice', breve: 'Quello che tagliano ricresce.',
      tre: { t: 'Le tue cure ridanno più Vita.', fx: [{ fa: 'cura_piu', n: 3 }] },
      sei: { nome: 'Linfa', breve: 'cura tutti i vicini', desc: 'Azione bonus: tu e i compagni feriti entro 6 caselle recuperate Vita pari a 4 + il tuo livello.', costo: 'bonus', fai: [{ f: 'cura', chi: 6, x: 1 }] },
      dieci: { t: 'All\'inizio del tuo turno, se sei sotto metà Vita, ne recuperi un po\'.', fx: [{ fa: 'ricresce', n: 1 }] } },
    artiglio: { classe: 'druido', nome: 'Artiglio', breve: 'La bestia non è una forma. Sei tu.',
      tre: { t: 'Ti muovi di una casella in più e i tuoi colpi da vicino fanno un po\' di Sangue in più.', fx: [{ fa: 'vel', n: 1 }, { fa: 'danno', n: 1, per: 'corpo' }] },
      sei: { nome: 'Morso', breve: 'un colpo, 3d8 in più', desc: 'Un attacco in mischia che, se va a segno, fa 3 dadi da 8 di Sangue in più e getta a terra.', costo: 'attacco', bersaglio: 'nemico', fai: [{ f: 'colpo', dadi: [3, 8], prono: 1 }] },
      dieci: { t: 'I tuoi colpi raggiungono anche un secondo nemico accanto al primo.', fx: [{ fa: 'rimbalzo', n: 1 }] } }
  };
  for (const [id, x] of Object.entries(STRADE)) x.id = id;

  const def = (id) => (typeof id === 'string' && Object.prototype.hasOwnProperty.call(STRADE, id) ? STRADE[id] : null);
  const perClasse = (classe) => Object.values(STRADE).filter((x) => x.classe === classe);
  const di = (p) => { const x = def(p && p.strada); return x && R5.livClasse(p, x.classe) >= DAL ? x : null; };
  // le strade aperte: quelle di ogni sua classe arrivata al livello 3 (se ne tiene una sola)
  const aperte = (p) => R5.classiDi(p).filter(([, l]) => l >= DAL).flatMap(([k]) => perClasse(k));
  const livDi = (p) => R5.forza(p, di(p).classe);
  const pendente = (p) => Boolean(p && p.v5e && !di(p) && aperte(p).length);

  // effetti sempre attivi: finti oggetti per armi-speciali5e.js («strada:id:3»), così valgono gli stessi ganci
  const PASSI = [[3, 'tre'], [FINE_DAL, 'dieci']];
  const effetti = (p) => { const x = di(p); return x ? PASSI.filter(([l]) => livDi(p) >= l).map(([l]) => `strada:${x.id}:${l}`) : []; };
  const VOCI = {};
  for (const x of Object.values(STRADE)) for (const [l, k] of PASSI) VOCI[`strada:${x.id}:${l}`] = { n: x.nome, posto: 'strada', strada: true, per: { classe: [x.classe] }, fx: x[k].fx, aff: [], t: x[k].t };
  const voce = (id) => (Object.prototype.hasOwnProperty.call(VOCI, id) ? VOCI[id] : null);

  // potere del livello 6, nella forma di privilegi5e.POTERI
  function poteriDi(p) {
    const x = di(p);
    return x && livDi(p) >= POTERE_DAL ? [{ id: 'str_' + x.id, lv: POTERE_DAL, usi: () => 1, strada: x.id, ...x.sei }] : [];
  }
  const poteri = (classe, livello, strada) => poteriDi({ classe, livello, strada });
  const passivi = (p) => { const x = di(p); return x ? PASSI.filter(([l]) => livDi(p) >= l).map(([l, k]) => ({ lv: l, nome: x.nome, desc: x[k].t })) : []; };

  const cdDi = (c) => 8 + R5.pb(c.livello || 1) + R5.mod(Math.max(...['FOR', 'DES', 'COS', 'INT', 'SAG', 'CAR'].map((k) => (k === D5.CLASSI[(di(c) || c).classe].statPri ? (c.stats || {})[k] || 10 : 0))));
  const piuDadi = (c, d) => [d[0] + ((c.livello || 1) >= 11 ? 1 : 0), d[1], 0];
  const attornoA = (s, c, r) => Object.values(s.creature).filter((o) => o.lato === c.lato && o.stato !== 'morto' && o.stato !== 'perduto' && (o.id === c.id || (r !== 'me' && G.distanza(o, c) <= r)));
  const SEGNI = new Set(['richiama', 'strappa', 'ai_piedi', 'balzo', 'lega', 'strattone', 'scambio', 'campana', 'detona', 'balla', 'confine', 'sboccia', 'attraversa', 'conto']); // passi che stanno in segni5e.js
  const COSA = { prono: 'cade a terra', avvelenato: 'è avvelenato', spaventato: 'ha paura' };

  // un potere con azione d'area non si spreca a vuoto
  function motivoNo(s, c, p) {
    const vuoto = (f) => (f.f === 'scoppio' && f.su === 'me' && !Object.values(s.creature).some((o) => o.lato !== c.lato && o.stato === 'attivo' && G.distanza(o, c) <= f.r))
      || (f.f === 'cura' && !f.anche && !attornoA(s, c, f.chi).some((o) => (f.soloGiu ? o.stato === 'privo_di_sensi' : o.hp < o.hpMax)));
    for (const f of p.fai) { const no = SG().vuoto(s, c, f); if (no) return no; }
    return p.fai.some(vuoto) ? 'nessun_bersaglio' : null;
  }

  function usa(s, c, p, t, eventi, rng, H, cura) {
    H.emetti(s, eventi, { tipo: 'buff', id: c.id, potere: p.id, testo: `${c.nome}: ${p.nome}.`, ...(t ? { su: t.id } : {}) });
    passi(s, c, p, p.fai, t, eventi, rng, H, cura);
  }
  // i passi di un potere, uno dopo l'altro; anche quelli che un nodo dell'albero (albero5e.js) aggiunge a un potere di classe
  function passi(s, c, p, fai, t, eventi, rng, H, cura) {
    const lv = c.livello || 1, cd = cdDi(c);
    const ferisci = (o, f, danno) => {
      const ts = CO.tiroSalvezza(o, f.ts, cd, { rng, ...(f.cond ? { contro: f.cond } : {}) }), q = ts.ok ? Math.floor(danno / 2) : danno;
      const d = H.infliggi(s, c, o, q, f.tipo, eventi, rng, `${o.nome} ${ts.ok ? 'resiste in parte' : 'non resiste'} (${ts.tot} contro ${cd}): ${q} Sangue`);
      if (!ts.ok && f.cond && o.stato === 'attivo' && !(f.cond === 'avvelenato' && (o.immunita || []).includes('veleno'))) {
        CO.aggiungi(o, f.cond, f.cond === 'prono' ? {} : { fonte: c.id, scade: { quando: 'fine', di: o.id } });
        H.emetti(s, eventi, { tipo: 'tratto', id: o.id, parola: COSA[f.cond], testo: `${o.nome} ${COSA[f.cond]}.` });
      }
      return d.inflitti;
    };
    for (const f of fai) {
      if (f.f === 'scoppio') {
        const centro = f.su === 'me' ? c : { x: t.x, y: t.y }, danno = R5.tiraDadi(piuDadi(c, f.dadi), { rng }).tot;
        for (const o of Object.values(s.creature)) {
          if (s.finito) break;
          if (o.lato !== c.lato && o.stato === 'attivo' && G.distanza(o, centro) <= f.r && G.copertura(s.mappa, [], centro, o).livello < 3) ferisci(o, f, danno);
        }
      } else if (f.f === 'drena') {
        const preso = ferisci(t, f, R5.tiraDadi(piuDadi(c, f.dadi), { rng }).tot);
        if (preso > 1 && c.hp < c.hpMax) cura(s, c, Math.floor(preso / 2), eventi, H);
      } else if (f.f === 'scorza') {
        const q = f.x === 1 ? 4 + lv : f.x * lv;
        for (const o of attornoA(s, c, f.chi)) if (o.stato === 'attivo') o.hpTemp = Math.max(o.hpTemp || 0, q);
      } else if (f.f === 'cura') {
        for (const o of attornoA(s, c, f.chi)) if (f.soloGiu ? o.stato === 'privo_di_sensi' : o.hp < o.hpMax) cura(s, o, (f.n == null ? 4 : f.n) + f.x * lv, eventi, H);
      } else if (f.f === 'togli') { for (const k of f.cond) CO.togli(c, k); }
      else if (f.f === 'passi') { s.turno.movimento += f.n; s.turno.disimpegno = true; if (Number.isFinite(s.turno.movimentoTot)) s.turno.movimentoTot += f.n; } else if (f.f === 'mira') { for (const o of attornoA(s, c, f.chi)) if (o.stato === 'attivo') CO.aggiungi(o, 'mira', { fonte: c.id }); }
      else if (f.f === 'ispira') { for (const o of attornoA(s, c, f.chi)) if (o.stato === 'attivo') CO.aggiungi(o, 'ispirato', { fonte: c.id, dati: { dado: 6 } }); }
      else if (f.f === 'sparisci') CO.aggiungi(c, 'invisibile', { fonte: 'strada', scade: { quando: 'inizio', di: c.id } });
      else if (f.f === 'segna') CO.aggiungi(t, 'segnato', { fonte: c.id, dati: { turni: 20, dannoExtra: [...f.dadi, 0] } });
      else if (f.f === 'slot') {
        const max = Math.ceil(lv / 2), k = Object.keys(c.slotMax || {}).map(Number).filter((l) => l <= max && (c.slot[l] || 0) < c.slotMax[l]).sort((a, b) => b - a)[0];
        if (k) c.slot[k] = (c.slot[k] || 0) + 1;
      } else if (SEGNI.has(f.f)) { SG().potere(s, c, f, t, cd, f.dadi && (f.f === 'detona' ? f.dadi : piuDadi(c, f.dadi)), eventi, rng, H); if (H.verificaPrese) H.verificaPrese(s, eventi); }
      else if (f.f === 'spallata') {
        const a = c.attacchi.find((x) => x.tipo === 'mischia') || c.attacchi[0];
        s.turno.spinto = true; // la spinta di Argine è questa
        const r = H.colpisci(s, c, t, { ...a, nome: p.nome }, eventi, rng, 'attacco');
        if (r && r.colpito && t.stato === 'attivo' && !s.finito) SG().spingi(s, c, t, f.n, eventi, rng, H);
      } else if (f.f === 'colpo') {
        const a = c.attacchi.find((x) => x.tipo === 'mischia') || c.attacchi[0], prima = t.hp + (t.hpTemp || 0);
        H.colpisci(s, c, t, { ...a, nome: p.nome }, eventi, rng, 'attacco');
        if (t.hp + (t.hpTemp || 0) < prima && t.stato === 'attivo' && !s.finito) {
          const q = R5.tiraDadi(piuDadi(c, f.dadi), { rng }).tot;
          H.infliggi(s, c, t, q, a.tipoDanno, eventi, rng, `${p.nome}: ${q} Sangue in più`);
          if (f.prono && t.stato === 'attivo' && !CO.ha(t, 'prono')) { CO.aggiungi(t, 'prono'); H.emetti(s, eventi, { tipo: 'tratto', id: t.id, parola: 'a terra', testo: `${t.nome} finisce a terra.` }); }
        }
      }
    }
  }

  const SQ_STRADE5E = { STRADE, DAL, POTERE_DAL, FINE_DAL, def, perClasse, aperte, poteriDi, di, pendente, effetti, voce, poteri, passivi, motivoNo, usa, passi };
  if (isNode) module.exports = SQ_STRADE5E;
  else root.SQ_STRADE5E = SQ_STRADE5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
