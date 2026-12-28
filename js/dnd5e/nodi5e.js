/* Baratro D&D 5e — I nodi dell'albero, classe per classe. Solo dati: come si prendono e che cosa fanno sta in albero5e.js.
   La regola è una sola: una riga si apre a un livello, e tutti i nodi di quella riga costano uguale (RIGHE).
     classe: quattro rami di tre nodi, livelli 1, 3 e 6
     strada: tre nodi, livelli 3, 6 e 10, gli stessi livelli dei suoi passi gratuiti (strade5e.js)
   Ogni nodo è [id, nome, segno, testo, effetto], e l'effetto è una sola di queste cose:
     { fx }      sempre attivo (mattoni di armi-speciali5e.js); cresce = dado che aumenta ai livelli 5 e 11
     { potere }  un pulsante nuovo (mattoni di strade5e.js)
     { mod }     migliora un potere che hai già a quel livello */
(function (root) {
  'use strict';

  const RIGHE = { classe: [1, 3, 6], strada: [3, 6, 10], costo: { 1: 1, 3: 1, 6: 2, 10: 3 } };

  /* ---- effetti ---- */
  const fx = (...l) => ({ fx: l });
  const uno = (fa, n) => fx({ fa, n: n || 1 });
  const si = (fa, altro) => fx({ fa, ...(altro || {}) });
  const dado = (f, se, per) => ({ cresce: f, fx: [{ fa: 'dado', f, se, per: per || 'arma' }] });
  const danno = (per) => fx({ fa: 'danno', n: 1, per });
  const critico = (per) => fx({ fa: 'critico', per });
  const magiaCerta = () => fx({ fa: 'magia_cd', n: 1 }, { fa: 'magia_colpire', n: 1 });
  const resiste = (...tipi) => fx({ fa: 'resiste', tipi });
  const usi = (potere) => ({ mod: { potere, usi: 1 } });
  const cresce = (potere, dadi, altro) => ({ mod: { potere, dadi, ...(altro || {}) } });
  const piu = (potere, ...passi) => ({ mod: { potere, piu: passi } });
  const scorza = (chi) => ({ f: 'scorza', chi, x: 1 });
  const passi = (n) => ({ f: 'passi', n });
  const calma = { f: 'togli', cond: ['spaventato', 'avvelenato'] };
  const pulsante = (breve, desc, costo, scoppio, bersaglio) => ({ potere: { breve, desc, costo, ...(bersaglio ? { bersaglio } : {}), fai: [{ f: 'scoppio', ...scoppio }] } });
  const vicini = (r, ts, dadi, tipo, cond) => ({ r, su: 'me', ts, dadi, tipo, ...(cond ? { cond } : {}) });
  const lontano = (r, ts, dadi, tipo, cond) => ({ r, su: 'bersaglio', ts, dadi, tipo, ...(cond ? { cond } : {}) });

  /* ---- testi che tornano uguali in più classi ---- */
  const T = {
    primi: 'All\'inizio dello scontro agisci quasi sempre tra i primi (+4 all\'iniziativa).',
    ca: '+1 alla tua Classe Armatura.',
    regge: 'La prima volta che cadresti in ogni scontro resti in piedi con 1 di Vita.',
    dimezza: 'Il primo colpo che ricevi in ogni scontro toglie metà Sangue.',
    ricresce: 'All\'inizio del tuo turno, se sei sotto metà Vita, ne recuperi un po\'.',
    scorza: 'Quando abbatti un nemico prendi Vita temporanea pari a 2 + il tuo livello.',
    ancora: 'Una volta a scontro, quando abbatti un nemico nel tuo turno puoi agire ancora.',
    sanita: 'Perdi un terzo di Eco in meno.',
    primo: 'Il primo colpo a segno di ogni tuo turno toglie più Sangue.',
    primaMagia: 'La prima magia che ferisce in ogni tuo turno toglie più Sangue.',
    magia: 'Le tue magie fanno 1 Sangue in più, che cresce ai livelli 5 e 11.',
    certa: 'Le tue magie colpiscono meglio e resisterti è più difficile: +1 a entrambi.',
    gratis: 'La prima magia con una carica che lanci in ogni scontro non la consuma.',
    critico: 'Fai un colpo critico con un numero in meno sul dado.',
    guardia: 'I compagni accanto a te hanno +1 alla Classe Armatura.',
    spalla: '+1 alla tua Classe Armatura quando hai un compagno accanto.',
    due: (n) => `${n} si usa due volte a scontro.`,
    ancoraUno: (n) => `${n} si usa una volta in più a scontro.`
  };
  const largo = (potere, nome) => [`${nome} fa un dado in più e arriva una casella più in là, tutt'intorno.`, cresce(potere, 1, { raggio: 1 })];

  const NODI = {
    guerriero: {
      rami: [
        ['Fiato', [
          ['fiato_lungo', 'Fiato lungo', 'cuore', 'Recupera fiato ti ridà anche Vita pari al tuo livello.', piu('recupera_fiato', { f: 'cura', chi: 'me', n: 0, x: 1 })],
          ['testa_alta', 'Testa alta', 'testa', 'Recupera fiato ti toglie anche paura e veleno.', piu('recupera_fiato', calma)],
          ['fiato_per_tutti', 'Fiato per tutti', 'gruppo', 'Quando recuperi fiato, tu e i compagni entro 2 caselle prendete Vita temporanea pari a 4 + il tuo livello.', piu('recupera_fiato', scorza(2))]]],
        ['Impeto', [
          ['primo_colpo', 'Primo colpo', 'lama', T.primo, dado(4, 'primo')],
          ['slancio', 'Slancio', 'passo', 'Con Azione impetuosa ti muovi anche di 3 caselle in più, e chi lasci non può colpirti.', piu('impeto', passi(3))],
          ['non_e_finita', 'Non è finita', 'doppio', T.due('Azione impetuosa'), usi('impeto')]]],
        ['Manovre', [
          ['spazzata', 'Spazzata', 'giro', 'Pulsante nuovo: con un\'azione ferisci tutti i nemici accanto a te.',
            pulsante('ferisce tutti i vicini', 'Azione: ogni nemico accanto a te subisce 2 dadi da 8, metà se resiste con la Destrezza.', 'azione', vicini(1, 'DES', [2, 8], 'tagliente'))],
          ['falciata', 'Falciata', 'terra', 'La Spazzata fa un dado da 8 in più e getta a terra chi non resiste.', cresce('nodo_spazzata', 1, { cond: 'prono' })],
          ['da_capo', 'Da capo', 'clessidra', T.due('La Spazzata'), usi('nodo_spazzata')]]],
        ['Guardia', [
          ['occhi_aperti', 'Occhi aperti', 'occhio', T.primi, uno('iniziativa', 4)],
          ['guardia_alta', 'Guardia alta', 'scudo', T.ca, uno('ca')],
          ['ultimo_in_piedi', 'Ultimo in piedi', 'corona', T.regge, si('regge')]]]],
      strade: {
        muraglia: [
          ['spalla_a_spalla', 'Spalla a spalla', 'gruppo', T.spalla, uno('spalla')],
          ['muro_largo', 'Muro largo', 'scudo', 'Dietro di me arriva a 5 caselle e si usa due volte a scontro.', { mod: { potere: 'str_muraglia', usi: 1, raggio: 3 } }],
          ['pietra_viva', 'Pietra viva', 'cuore', T.ricresce, uno('ricresce')]],
        boia: [
          ['odore_di_sangue', 'Odore di sangue', 'goccia', T.scorza, si('scorza')],
          ['nessun_appello', 'Nessun appello', 'lama', T.due('Sentenza'), usi('str_boia')],
          ['il_prossimo', 'Il prossimo', 'doppio', T.ancora, si('ancora')]],
        argine: [
          ['mano_pesante', 'Mano pesante', 'passo', 'Quando superi la difesa di 5 scegli che cosa fa il colpo: spingi via, butti a terra o sbilanci. Vale in ogni scontro. Nei luoghi a stanze, dove lo fanno tutti, spingi una casella più lontano.', si('pieno')],
          ['contro_il_muro', 'Contro il muro', 'terra', 'Chi spingi e sbatte subisce un dado in più e cade a terra.', si('schianto')],
          ['mai_scoperto', 'Mai scoperto', 'scudo', 'Tieni una guardia in ogni scontro, non solo nei luoghi a stanze: schivi, rispondi o fai da scudo. Quando riesce da vicino, chi ti ha attaccato finisce indietro di una casella.', si('guardia_sempre')]] }
    },

    barbaro: {
      rami: [
        ['Ira', [
          ['pelle_di_furia', 'Pelle di furia', 'cuore', 'Quando vai in Ira prendi anche Vita temporanea pari a 4 + il tuo livello.', piu('ira', scorza('me'))],
          ['testa_rossa', 'Testa rossa', 'testa', 'Andare in Ira ti toglie anche paura e veleno.', piu('ira', calma)],
          ['bestia_ferita', 'Bestia ferita', 'goccia', 'Quando sei sotto metà Vita i tuoi colpi tolgono più Sangue.', dado(6, 'rabbia')]]],
        ['Urlo', [
          ['urlo', 'Urlo', 'giro', 'Pulsante nuovo: urli in faccia ai nemici vicini, li ferisci e li spaventi.',
            pulsante('spaventa i vicini', 'Azione bonus: ogni nemico entro 2 caselle subisce 1 dado da 6 e ha paura; se resiste con la Saggezza subisce metà e non ha paura.', 'bonus', vicini(2, 'SAG', [1, 6], 'psichico', 'spaventato'))],
          ['urlo_lungo', 'Urlo lungo', 'fuoco', ...largo('nodo_urlo', 'L\'Urlo')],
          ['ancora_urlo', 'Fino a restare senza voce', 'clessidra', T.due('L\'Urlo'), usi('nodo_urlo')]]],
        ['Braccia', [
          ['colpo_pesante', 'Colpo pesante', 'lama', T.primo, dado(4, 'primo')],
          ['spaccaossa', 'Spaccaossa', 'mira', T.critico, critico('arma')],
          ['avanti_il_prossimo', 'Avanti un altro', 'doppio', T.ancora, si('ancora')]]],
        ['Cuoio', [
          ['pelle_conciata', 'Pelle conciata', 'fuoco', 'Fuoco, freddo e veleno ti tolgono metà Sangue.', resiste('fuoco', 'freddo', 'veleno')],
          ['cicatrici', 'Cicatrici', 'scudo', T.ca, uno('ca')],
          ['non_l_ho_sentito', 'Non l\'ho sentito', 'corona', T.dimezza, si('dimezza')]]]],
      strade: {
        frana: [
          ['peso_morto', 'Peso morto', 'terra', 'Togli più Sangue a chi è a terra.', dado(4, 'terra')],
          ['due_crolli', 'Due crolli', 'clessidra', T.due('Crollo'), usi('str_frana')],
          ['crollo_largo', 'Tutta la parete', 'giro', ...largo('str_frana', 'Crollo')]],
        ceppo: [
          ['radici_rosse', 'Radici rosse', 'goccia', T.scorza, si('scorza')],
          ['doppia_pelle', 'Doppia pelle', 'scudo', T.due('Pelle spessa'), usi('str_ceppo')],
          ['legno_vivo', 'Legno vivo', 'cuore', 'La Vita che recuperi a inizio turno, sotto metà, è di più.', uno('ricresce', 2)]],
        crepa: [
          ['pavimento_marcio', 'Pavimento marcio', 'terra', 'La crepa del tuo primo colpo si allarga alle quattro caselle attorno.', si('crepa_larga')],
          ['a_gambe_all_aria', 'A gambe all\'aria', 'passo', 'Chi non resiste al Balzo cade anche a terra.', si('polvere')],
          ['ancora_un_salto', 'Ancora un salto', 'clessidra', T.due('Balzo'), usi('str_crepa')]] }
    },

    ladro: {
      rami: [
        ['Ombra', [
          ['prima_di_tutti', 'Prima di tutti', 'occhio', T.primi, uno('iniziativa', 4)],
          ['passo_di_gatto', 'Passo di gatto', 'passo', 'Ti muovi di una casella in più a ogni turno.', uno('vel')],
          ['ultima_tasca', 'L\'ultima tasca', 'corona', T.regge, si('regge')]]],
        ['Lama', [
          ['punta', 'Di punta', 'lama', T.primo, dado(4, 'primo')],
          ['tra_le_costole', 'Tra le costole', 'mira', T.critico, critico('arma')],
          ['gia_che_ci_sono', 'Già che ci sono', 'doppio', T.ancora, si('ancora')]]],
        ['Coltelli', [
          ['manciata', 'Manciata di lame', 'giro', 'Pulsante nuovo: lanci coltelli su un gruppo di nemici.',
            pulsante('ferisce un gruppo', 'Azione: il bersaglio entro 12 caselle e chi gli sta accanto subiscono 2 dadi da 8, metà se resistono con la Destrezza.', 'azione', lontano(1, 'DES', [2, 8], 'perforante'), 'nemico_lontano')],
          ['lame_sporche', 'Lame sporche', 'veleno', 'La Manciata di lame fa un dado da 8 in più e avvelena chi non resiste.', cresce('nodo_manciata', 1, { cond: 'avvelenato' })],
          ['altra_manciata', 'Ne ho altre', 'clessidra', T.due('La Manciata di lame'), usi('nodo_manciata')]]],
        ['Mestiere', [
          ['non_guardare', 'Non guardare', 'testa', T.sanita, si('sanita')],
          ['cuoio_buono', 'Cuoio buono', 'scudo', T.ca, uno('ca')],
          ['mano_ferma', 'Mano ferma', 'stella', 'Il primo attacco che sbagli in ogni scontro si ritira da solo.', si('ritira', { ogni: 'scontro', per: 'arma' })]]]],
      strade: {
        senza_volto: [
          ['nessun_testimone', 'Nessun testimone', 'goccia', T.scorza, si('scorza')],
          ['due_volte_nessuno', 'Due volte nessuno', 'clessidra', T.due('Sparire'), usi('str_senza_volto')],
          ['mai_stato_qui', 'Mai stato qui', 'corona', T.dimezza, si('dimezza')]],
        fiele: [
          ['dose_grossa', 'Dose grossa', 'goccia', 'Togli più Sangue ai capi.', dado(6, 'capo')],
          ['due_fiale', 'Due fiale', 'clessidra', T.due('Fiala rotta'), usi('str_fiele')],
          ['nube', 'Nube', 'veleno', ...largo('str_fiele', 'Fiala rotta')]],
        filo_teso: [
          ['ai_suoi_piedi', 'Ai suoi piedi', 'mira', 'Pulsante nuovo: lanci un laccio ai piedi di un nemico. Se si muove, o lo spingono, scatta.',
            { potere: { breve: 'se si muove, scatta', desc: 'Azione bonus: metti un laccio ai piedi di un nemico entro 6 caselle. Quando si muove scatta.', costo: 'bonus', bersaglio: 'nemico_lontano', raggio: 6, fai: [{ f: 'ai_piedi' }] } }],
          ['filo_unto', 'Filo unto', 'fuoco', 'Quando un tuo laccio scatta, lì resta il fuoco per 2 giri.', si('filo_unto')],
          ['tela', 'Tela', 'stella', 'Lo Strappo tira da 4 caselle invece di 2, e puoi avere 5 lacci insieme.', si('tela')]] }
    },

    ranger: {
      rami: [
        ['Preda', [
          ['fame', 'Fame', 'cuore', 'Quando segni una Preda prendi anche Vita temporanea pari a 4 + il tuo livello.', piu('preda', scorza('me'))],
          ['colpo_scelto', 'Colpo scelto', 'mira', T.primo, dado(6, 'primo')],
          ['non_si_scappa', 'Non si scappa', 'stella', 'Una volta per turno un attacco sbagliato si ritira da solo.', si('ritira', { ogni: 'turno', per: 'arma' })]]],
        ['Frecce', [
          ['freccia_in_canna', 'Freccia pronta', 'lama', 'Pulsante nuovo: una freccia in più, senza spendere l\'azione.',
            pulsante('una freccia in più', 'Azione bonus: un nemico entro 12 caselle subisce 2 dadi da 8, metà se resiste con la Destrezza.', 'bonus', lontano(0, 'DES', [2, 8], 'perforante'), 'nemico_lontano')],
          ['alle_gambe', 'Alle gambe', 'terra', 'Freccia pronta fa un dado da 8 in più e getta a terra chi non resiste.', cresce('nodo_freccia_in_canna', 1, { cond: 'prono' })],
          ['faretra_piena', 'Faretra piena', 'clessidra', T.due('Freccia pronta'), usi('nodo_freccia_in_canna')]]],
        ['Selva', [
          ['orecchio_a_terra', 'Orecchio a terra', 'occhio', T.primi, uno('iniziativa', 4)],
          ['corteccia', 'Corteccia', 'scudo', T.ca, uno('ca')],
          ['radicato', 'Radicato', 'corona', T.regge, si('regge')]]],
        ['Sangue', [
          ['caccia_calda', 'Caccia calda', 'goccia', 'Una volta per turno, quando ferisci un nemico, recuperi un po\' di Vita.', si('cura_colpo', { chi: 'me', per: 'arma' })],
          ['notti_all_aperto', 'Notti all\'aperto', 'fuoco', 'Freddo, veleno e buio che ti prosciuga ti tolgono metà Sangue.', resiste('freddo', 'veleno', 'necrotico')],
          ['cuoio_vecchio', 'Cuoio vecchio', 'cuore', T.dimezza, si('dimezza')]]]],
      strade: {
        branco: [
          ['fianco_a_fianco', 'Fianco a fianco', 'gruppo', T.spalla, uno('spalla')],
          ['due_cacce', 'Due cacce', 'clessidra', T.due('Accerchiate'), usi('str_branco')],
          ['ultima_caccia', 'Ultima caccia', 'doppio', T.ancora, si('ancora')]],
        lungo_tiro: [
          ['prima_ferita', 'Prima ferita', 'mira', 'Togli più Sangue a chi non è ancora ferito.', dado(6, 'illeso')],
          ['due_piogge', 'Due piogge', 'clessidra', T.due('Pioggia di frecce'), usi('str_lungo_tiro')],
          ['cielo_nero', 'Cielo nero', 'giro', ...largo('str_lungo_tiro', 'Pioggia di frecce')]],
        corda_corta: [
          ['tira_forte', 'Tira forte', 'passo', 'Il tuo primo tiro a segno tira il nemico di 2 caselle invece di una.', si('corda_lunga')],
          ['strattone', 'Strattone', 'giro', 'Pulsante nuovo: tiri la corda e i nemici legati sbattono uno contro l\'altro.',
            { potere: { breve: 'i legati sbattono insieme', desc: 'Azione bonus: i nemici che hai legato si trascinano uno verso l\'altro, fino a 4 caselle. Se si toccano subiscono 1 dado da 8 a testa.', costo: 'bonus', fai: [{ f: 'strattone' }] } }],
          ['terzo_nodo', 'Il terzo nodo', 'gruppo', 'Legati insieme prende anche un terzo nemico.', si('tre_legati')]] }
    },

    chierico: {
      rami: [
        ['Preghiera', [
          ['mani_calde', 'Mani calde', 'cuore', 'Le tue cure ridanno più Vita.', uno('cura_piu', 2)],
          ['preghiera_che_resta', 'Preghiera che resta', 'gruppo', 'Con Preghiera di vita tu e i compagni entro 6 caselle prendete anche Vita temporanea pari a 4 + il tuo livello.', piu('incanala', scorza(6))],
          ['pregare_ancora', 'Pregare ancora', 'doppio', T.ancoraUno('Preghiera di vita'), usi('incanala')]]],
        ['Luce', [
          ['luce_che_respinge', 'Luce che respinge', 'giro', 'Pulsante nuovo: una luce improvvisa ferisce i nemici vicini e li spaventa.',
            pulsante('spaventa i vicini', 'Azione bonus: ogni nemico accanto a te subisce 1 dado da 8 e ha paura; se resiste con la Saggezza subisce metà e non ha paura.', 'bonus', vicini(1, 'SAG', [1, 8], 'radioso', 'spaventato'))],
          ['luce_alta', 'Luce alta', 'fuoco', ...largo('nodo_luce_che_respinge', 'Luce che respinge')],
          ['non_si_spegne', 'Non si spegne', 'clessidra', T.due('Luce che respinge'), usi('nodo_luce_che_respinge')]]],
        ['Parola', [
          ['fede_ferma', 'Fede ferma', 'fuoco', T.magia, danno('magia')],
          ['parola_giusta', 'Parola giusta', 'mira', T.certa, magiaCerta()],
          ['ascoltato', 'Ascoltato', 'libro', T.gratis, si('gratis')]]],
        ['Ferro', [
          ['mente_in_pace', 'Mente in pace', 'testa', T.sanita, si('sanita')],
          ['ferro_benedetto', 'Ferro benedetto', 'scudo', T.ca, uno('ca')],
          ['non_ancora', 'Non ancora', 'corona', T.regge, si('regge')]]]],
      strade: {
        mano_viva: [
          ['quello_che_tolgo', 'Quello che tolgo', 'goccia', 'Una volta per turno, quando ferisci un nemico, il compagno più ferito vicino a te recupera un po\' di Vita.', si('cura_colpo', { chi: 'compagno', per: 'tutto' })],
          ['in_piedi_tutti', 'In piedi, tutti', 'clessidra', T.due('In piedi'), usi('str_mano_viva')],
          ['sotto_le_mie_mani', 'Sotto le mie mani', 'gruppo', T.guardia, uno('guardia')]],
        cenere: [
          ['cenere_addosso', 'Cenere addosso', 'cuore', T.scorza, si('scorza')],
          ['secondo_giudizio', 'Secondo giudizio', 'clessidra', T.due('Giudizio'), usi('str_cenere')],
          ['giudizio_universale', 'Per tutti', 'fuoco', ...largo('str_cenere', 'Giudizio')]],
        rintocco: [
          ['terra_larga', 'Fin dove arriva la voce', 'terra', 'La terra sacra copre anche le quattro caselle attorno.', si('sacro_largo')],
          ['bronzo_pesante', 'Bronzo pesante', 'giro', 'La campana si sente da 3 caselle invece di 2.', si('campana_larga')],
          ['due_campane', 'Due campane', 'clessidra', T.due('Campana'), usi('str_rintocco')]] }
    },

    paladino: {
      rami: [
        ['Luce', [
          ['lama_e_scudo', 'Lama e scudo', 'cuore', 'Quando accendi la Punizione divina prendi anche Vita temporanea pari a 4 + il tuo livello.', piu('punizione', scorza('me'))],
          ['colpa_in_piu', 'Una colpa in più', 'doppio', T.ancoraUno('Punizione divina'), usi('punizione')],
          ['filo_di_luce', 'Filo di luce', 'lama', T.primo, dado(6, 'primo')]]],
        ['Mani', [
          ['mani_larghe', 'Mani larghe', 'gruppo', 'Con Imposizione delle mani tu e i compagni entro 2 caselle prendete anche Vita temporanea pari a 4 + il tuo livello.', piu('mani', scorza(2))],
          ['mani_ancora', 'Mani ancora calde', 'clessidra', T.due('Imposizione delle mani'), usi('mani')],
          ['giuramento', 'Ho giurato', 'corona', T.regge, si('regge')]]],
        ['Cerchio', [
          ['cerchio_di_luce', 'Cerchio di luce', 'giro', 'Pulsante nuovo: con un\'azione la luce ferisce tutti i nemici accanto a te.',
            pulsante('ferisce tutti i vicini', 'Azione: ogni nemico accanto a te subisce 2 dadi da 8, metà se resiste con la Costituzione.', 'azione', vicini(1, 'COS', [2, 8], 'radioso'))],
          ['abbassate_gli_occhi', 'Abbassate gli occhi', 'occhio', 'Cerchio di luce fa un dado da 8 in più e spaventa chi non resiste.', cresce('nodo_cerchio_di_luce', 1, { cond: 'spaventato' })],
          ['secondo_cerchio', 'Secondo cerchio', 'clessidra', T.due('Cerchio di luce'), usi('nodo_cerchio_di_luce')]]],
        ['Voto', [
          ['cuore_saldo', 'Cuore saldo', 'testa', T.sanita, si('sanita')],
          ['ferro_giurato', 'Ferro giurato', 'scudo', T.ca, uno('ca')],
          ['prima_a_me', 'Prima a me', 'terra', T.dimezza, si('dimezza')]]]],
      strade: {
        custodia: [
          ['stretti', 'Stretti', 'gruppo', T.spalla, uno('spalla')],
          ['luce_ferma_due', 'Luce che resta', 'clessidra', T.due('Luce ferma'), usi('str_custodia')],
          ['voto_vivo', 'Voto vivo', 'cuore', T.ricresce, uno('ricresce')]],
        castigo: [
          ['in_ginocchio', 'In ginocchio', 'terra', 'Il primo colpo a segno di ogni scontro getta a terra il nemico.', si('atterra')],
          ['due_condanne', 'Due condanne', 'clessidra', T.due('Condanna'), usi('str_castigo')],
          ['chi_manca', 'Chi manca?', 'doppio', T.ancora, si('ancora')]],
        confine: [
          ['linea_lunga', 'Da parete a parete', 'passo', 'La linea è lunga 7 caselle invece di 5.', si('linea_lunga')],
          ['finche_reggo', 'Finché reggo', 'cuore', 'Il confine resta 5 giri invece di 3.', si('finche_reggo')],
          ['altra_linea', 'Un\'altra linea', 'clessidra', T.due('Di qui no'), usi('str_confine')]] }
    },

    mago: {
      rami: [
        ['Cariche', [
          ['seconda_lettura', 'Seconda lettura', 'doppio', T.due('Recupero arcano'), usi('recupero_arcano')],
          ['pagina_gratis', 'Pagina gratis', 'libro', T.gratis, si('gratis')],
          ['mente_salda', 'Mente salda', 'scudo', 'Quando usi Recupero arcano prendi anche Vita temporanea pari a 4 + il tuo livello.', piu('recupero_arcano', scorza('me'))]]],
        ['Parola', [
          ['voce_ferma', 'Voce ferma', 'fuoco', T.magia, danno('magia')],
          ['parola_esatta', 'Parola esatta', 'mira', T.certa, magiaCerta()],
          ['prima_parola', 'Prima parola', 'stella', T.primaMagia, dado(6, 'primo', 'magia')]]],
        ['Spinta', [
          ['respinta', 'Respinta', 'giro', 'Pulsante nuovo: se ti stanno addosso li ferisci tutti e li butti a terra.',
            pulsante('butta a terra i vicini', 'Azione bonus: ogni nemico accanto a te subisce 1 dado da 8 e cade a terra; se resiste con la Forza subisce metà e resta in piedi.', 'bonus', vicini(1, 'FOR', [1, 8], 'forza', 'prono'))],
          ['largo', 'Fate largo', 'passo', 'Con Respinta ti muovi anche di 3 caselle in più, e chi lasci non può colpirti.', piu('nodo_respinta', passi(3))],
          ['ancora_largo', 'Ancora largo', 'clessidra', T.due('Respinta'), usi('nodo_respinta')]]],
        ['Mente', [
          ['gia_letto', 'Già letto', 'occhio', T.primi, uno('iniziativa', 4)],
          ['mente_chiusa', 'Mente chiusa', 'testa', T.sanita, si('sanita')],
          ['nota_a_margine', 'Nota a margine', 'corona', T.regge, si('regge')]]]],
      strade: {
        scriba_scudi: [
          ['inchiostro_vivo', 'Inchiostro vivo', 'cuore', T.ricresce, uno('ricresce')],
          ['altra_pagina', 'Altra pagina', 'libro', T.due('Pagina bianca'), usi('str_scriba_scudi')],
          ['scudo_di_carta', 'Scudo di carta', 'gruppo', T.guardia, uno('guardia')]],
        scriba_roghi: [
          ['brucia_ancora', 'Brucia ancora', 'fuoco', T.scorza, si('scorza')],
          ['due_roghi', 'Due roghi', 'doppio', T.due('Pagina che brucia'), usi('str_scriba_roghi')],
          ['rogo_largo', 'Rogo largo', 'giro', ...largo('str_scriba_roghi', 'Pagina che brucia')]],
        scriba_luoghi: [
          ['inchiostro_lento', 'Inchiostro lento', 'clessidra', 'Tutto quello che lasci per terra dura un giro in più: fuochi, pietre, luce, terra che beve. Nei luoghi a stanze il fuoco fa di testa sua.', si('dura')],
          ['riga_larga', 'Riga larga', 'giro', 'Le tue magie sul luogo prendono più caselle: il fuoco riempie il quadrato, il muro ha 5 pietre, luce e terra si allargano.', si('largo')],
          ['non_si_cancella', 'Non si cancella', 'fuoco', 'Il Richiamo non spegne più i fuochi: ripartono da capo.', si('non_spegne')]] }
    },

    stregone: {
      rami: [
        ['Sangue', [
          ['sangue_denso', 'Sangue denso', 'cuore', 'Quando usi Stregoneria innata prendi anche Vita temporanea pari a 4 + il tuo livello.', piu('innata', scorza('me'))],
          ['si_richiude', 'Si richiude', 'goccia', T.ricresce, uno('ricresce')],
          ['non_e_ora', 'Non è ora', 'corona', T.regge, si('regge')]]],
        ['Fiamma', [
          ['brace_viva', 'Brace viva', 'fuoco', T.magia, danno('magia')],
          ['senza_tremare', 'Senza tremare', 'mira', T.certa, magiaCerta()],
          ['di_piu', 'Di più', 'stella', 'Fai un critico magico con un numero in meno sul dado.', critico('magia')]]],
        ['Scarica', [
          ['scarica', 'Scarica', 'giro', 'Pulsante nuovo: un fulmine in più, senza spendere l\'azione.',
            pulsante('un fulmine in più', 'Azione bonus: un nemico entro 12 caselle subisce 2 dadi da 6, metà se resiste con la Destrezza.', 'bonus', lontano(0, 'DES', [2, 6], 'fulmine'), 'nemico_lontano')],
          ['salta', 'Salta da uno all\'altro', 'doppio', 'La Scarica fa un dado da 6 in più e colpisce anche chi sta accanto al bersaglio.', cresce('nodo_scarica', 1, { raggio: 1 })],
          ['altra_scarica', 'Cade due volte', 'clessidra', T.due('La Scarica'), usi('nodo_scarica')]]],
        ['Caso', [
          ['lo_sapevo', 'Lo sapevo', 'occhio', T.primi, uno('iniziativa', 4)],
          ['ridere_del_buio', 'Ridere del buio', 'testa', T.sanita, si('sanita')],
          ['offre_il_baratro', 'Offre il Baratro', 'libro', T.gratis, si('gratis')]]]],
      strade: {
        sangue_caldo: [
          ['non_mi_bruci', 'Non mi bruci', 'fuoco', 'Fuoco, freddo e fulmine ti tolgono metà Sangue.', resiste('fuoco', 'freddo', 'fulmine')],
          ['bolle_ancora', 'Bolle ancora', 'clessidra', T.due('Il sangue bolle'), usi('str_sangue_caldo')],
          ['trabocca', 'Trabocca', 'giro', ...largo('str_sangue_caldo', 'Il sangue bolle')]],
        miccia: [
          ['conduce', 'Conduce', 'doppio', 'Una volta per turno, quando qualcuno colpisce con un\'arma un nemico carico, una scintilla salta su un altro nemico vicino: 1 dado da 6.', si('conduce')],
          ['calamita', 'Calamita', 'stella', 'Un attimo prima di esplodere, chi è carico attira di una casella i nemici a 2 caselle da lui.', si('calamita')],
          ['ancora_adesso', 'Adesso, ancora', 'clessidra', T.due('Adesso'), usi('str_miccia')]],
        vena_storta: [
          ['per_un_pelo', 'Per un pelo', 'scudo', T.ca, uno('ca')],
          ['due_dadi', 'Due dadi rubati', 'clessidra', T.due('Dado rubato'), usi('str_vena_storta')],
          ['doveva_uccidermi', 'Doveva uccidermi', 'corona', T.dimezza, si('dimezza')]] }
    },

    warlock: {
      rami: [
        ['Voce', [
          ['parla_ancora', 'Parla ancora', 'doppio', T.due('Voce del patto'), usi('patto_oscuro')],
          ['mentre_ascolti', 'Mentre ascolti', 'passo', 'Con Voce del patto ti muovi anche di 3 caselle in più, e chi lasci non può colpirti.', piu('patto_oscuro', passi(3))],
          ['la_voce_morde', 'La voce morde', 'goccia', 'Voce del patto ferisce anche: 2 dadi da 6, e metà di quel Sangue ti cura.', piu('patto_oscuro', { f: 'drena', ts: 'SAG', dadi: [2, 6], tipo: 'necrotico' })]]],
        ['Raggio', [
          ['raggio_nero', 'Raggio nero', 'fuoco', T.magia, danno('magia')],
          ['occhio_del_patto', 'Occhio del patto', 'mira', T.certa, magiaCerta()],
          ['primo_raggio', 'Primo raggio', 'stella', T.primaMagia, dado(6, 'primo', 'magia')]]],
        ['Catene', [
          ['catene', 'Catene d\'ombra', 'giro', 'Pulsante nuovo: le ombre tirano giù un gruppo di nemici.',
            pulsante('getta a terra un gruppo', 'Azione bonus: il bersaglio entro 12 caselle e chi gli sta accanto subiscono 1 dado da 8 e cadono a terra; chi resiste con la Forza subisce metà e resta in piedi.', 'bonus', lontano(1, 'FOR', [1, 8], 'necrotico', 'prono'), 'nemico_lontano')],
          ['catene_lunghe', 'Catene lunghe', 'terra', ...largo('nodo_catene', 'Catene d\'ombra')],
          ['altre_catene', 'Altre catene', 'clessidra', T.due('Catene d\'ombra'), usi('nodo_catene')]]],
        ['Debito', [
          ['ti_avvisa', 'Lui ti avvisa', 'occhio', T.primi, uno('iniziativa', 4)],
          ['ombra_addosso', 'Ombra addosso', 'scudo', T.ca, uno('ca')],
          ['mi_devi_ancora', 'Mi devi ancora', 'corona', T.regge, si('regge')]]]],
      strade: {
        patto_sete: [
          ['sete_vecchia', 'Sete vecchia', 'cuore', T.ricresce, uno('ricresce')],
          ['secondo_sorso', 'Secondo sorso', 'clessidra', T.due('Bevi'), usi('str_patto_sete')],
          ['fino_all_osso', 'Fino all\'osso', 'goccia', 'Bevi fa 2 dadi da 8 in più.', cresce('str_patto_sete', 2)]],
        patto_coro: [
          ['abituato_alle_voci', 'Ci sono abituato', 'testa', T.sanita, si('sanita')],
          ['seconda_strofa', 'Seconda strofa', 'clessidra', T.due('Coro'), usi('str_patto_coro')],
          ['cantano_tutti', 'Cantano tutti', 'giro', ...largo('str_patto_coro', 'Coro')]],
        patto_soglia: [
          ['soglia_fredda', 'Soglia fredda', 'goccia', 'Chi torna indietro da una tua soglia subisce 2 dadi da 6 necrotici.', si('soglia_fredda')],
          ['porta_fuori', 'Ti porto fuori', 'gruppo', 'Pulsante nuovo: ti scambi di posto con un compagno in pericolo, e lo proteggi.',
            { potere: { breve: 'scambiati con un compagno', desc: 'Azione bonus: tu e un compagno in piedi entro 8 caselle vi scambiate di posto. Poi prendete entrambi Vita temporanea pari a 4 + il tuo livello.', costo: 'bonus', bersaglio: 'alleato', raggio: 8, fai: [{ f: 'scambio' }] } }],
          ['tre_porte', 'Tre porte', 'stella', 'Puoi tenere aperte tre soglie, e durano un giro in più.', si('tre_soglie')]] }
    },

    bardo: {
      rami: [
        ['Canto', [
          ['voce_che_regge', 'Voce che regge', 'gruppo', 'Quando usi Ispirazione tu e i compagni entro 2 caselle prendete anche Vita temporanea pari a 4 + il tuo livello.', piu('ispirazione', scorza(2))],
          ['ritornello', 'Ritornello', 'cuore', 'Ispirazione ridà anche 4 di Vita a te e ai compagni entro 6 caselle.', piu('ispirazione', { f: 'cura', chi: 6, n: 4, x: 0 })],
          ['manca_il_finale', 'Manca il finale', 'corona', T.regge, si('regge')]]],
        ['Voce', [
          ['gola_calda', 'Gola calda', 'fuoco', T.magia, danno('magia')],
          ['intonato', 'Intonato', 'mira', T.certa, magiaCerta()],
          ['a_memoria', 'A memoria', 'libro', T.gratis, si('gratis')]]],
        ['Nota rotta', [
          ['nota_rotta', 'Nota rotta', 'giro', 'Pulsante nuovo: una nota sbagliata apposta ferisce un gruppo di nemici e li spaventa.',
            pulsante('spaventa un gruppo', 'Azione bonus: il bersaglio entro 12 caselle e chi gli sta accanto subiscono 1 dado da 10 e hanno paura; chi resiste con la Saggezza subisce metà e non ha paura.', 'bonus', lontano(1, 'SAG', [1, 10], 'psichico', 'spaventato'), 'nemico_lontano')],
          ['corda_tesa', 'Corda tesa', 'lama', 'Nota rotta fa un dado da 10 in più.', cresce('nodo_nota_rotta', 1)],
          ['bis', 'Bis', 'clessidra', T.due('Nota rotta'), usi('nodo_nota_rotta')]]],
        ['Passo', [
          ['a_tempo', 'A tempo', 'occhio', T.primi, uno('iniziativa', 4)],
          ['giacca_buona', 'Giacca buona', 'scudo', T.ca, uno('ca')],
          ['entrata_in_scena', 'Entrata in scena', 'stella', 'Il primo colpo o la prima magia che ferisce in ogni tuo turno toglie più Sangue.', dado(6, 'primo', 'tutto')]]]],
      strade: {
        canto_guerra: [
          ['in_mezzo_a_loro', 'In mezzo a loro', 'gruppo', T.spalla, uno('spalla')],
          ['tutti_ancora', 'Tutti, ancora', 'clessidra', T.due('Tutti insieme'), usi('str_canto_guerra')],
          ['fuori_un_altro', 'Fuori un altro', 'doppio', T.ancora, si('ancora')]],
        canto_funebre: [
          ['ne_canto_uno', 'Ne canto uno', 'goccia', T.scorza, si('scorza')],
          ['secondo_lamento', 'Secondo lamento', 'clessidra', T.due('Lamento'), usi('str_canto_funebre')],
          ['per_tutti_voi', 'Per tutti voi', 'giro', ...largo('str_canto_funebre', 'Lamento')]],
        canto_storto: [
          ['barcolla', 'Barcolla', 'passo', 'Il primo nemico che ferisci in ogni tuo turno finisce anche una casella più lontano da te, pure nel fuoco o in un laccio. I capi no.', si('barcolla')],
          ['quadriglia', 'Quadriglia', 'doppio', 'Chi balla colpisce due dei suoi, se li ha a portata.', si('bis')],
          ['non_smettere', 'Non smettere', 'clessidra', T.due('Balla'), usi('str_canto_storto')]] }
    },

    druido: {
      rami: [
        ['Bestia', [
          ['zanne', 'Zanne', 'lama', 'Il primo colpo o la prima magia che ferisce in ogni tuo turno toglie più Sangue.', dado(4, 'primo', 'tutto')],
          ['altra_pelle', 'Altra pelle', 'doppio', T.due('Forma selvatica'), usi('forma')],
          ['sangue_caldo_in_bocca', 'Sangue in bocca', 'goccia', 'Una volta per turno, quando ferisci un nemico, recuperi un po\' di Vita.', si('cura_colpo', { chi: 'me', per: 'tutto' })]]],
        ['Rovi', [
          ['rovi', 'Rovi', 'giro', 'Pulsante nuovo: i rovi spuntano sotto un gruppo di nemici e li tirano a terra.',
            pulsante('getta a terra un gruppo', 'Azione bonus: il bersaglio entro 12 caselle e chi gli sta accanto subiscono 1 dado da 10 e cadono a terra; chi resiste con la Forza subisce metà e resta in piedi.', 'bonus', lontano(1, 'FOR', [1, 10], 'perforante', 'prono'), 'nemico_lontano')],
          ['rovi_alti', 'Rovi alti', 'terra', ...largo('nodo_rovi', 'Rovi')],
          ['ricrescono', 'Ricrescono', 'clessidra', T.due('Rovi'), usi('nodo_rovi')]]],
        ['Stagioni', [
          ['linfa_acida', 'Linfa acida', 'fuoco', T.magia, danno('magia')],
          ['vento_giusto', 'Vento giusto', 'mira', T.certa, magiaCerta()],
          ['la_terra_paga', 'Paga la terra', 'libro', T.gratis, si('gratis')]]],
        ['Terra', [
          ['pelle_di_inverno', 'Pelle d\'inverno', 'stella', 'Freddo, veleno e fulmine ti tolgono metà Sangue.', resiste('freddo', 'veleno', 'fulmine')],
          ['corteccia_viva', 'Corteccia viva', 'scudo', T.ca, uno('ca')],
          ['ceppo_vecchio', 'Ceppo vecchio', 'corona', T.regge, si('regge')]]]],
      strade: {
        radice: [
          ['concime', 'Concime', 'cuore', T.scorza, si('scorza')],
          ['altra_linfa', 'Altra linfa', 'clessidra', T.due('Linfa'), usi('str_radice')],
          ['sotto_l_albero', 'Sotto l\'albero', 'gruppo', T.guardia, uno('guardia')]],
        artiglio: [
          ['addosso', 'Addosso', 'terra', 'Il primo colpo a segno di ogni scontro getta a terra il nemico.', si('atterra')],
          ['altro_morso', 'Altro morso', 'clessidra', T.due('Morso'), usi('str_artiglio')],
          ['alla_gola', 'Alla gola', 'lama', 'Da vicino fai un colpo critico con un numero in meno sul dado.', critico('corpo')]],
        semina: [
          ['radici_lunghe', 'Radici lunghe', 'terra', 'I semi prendono chi sta entro 2 caselle invece di 1.', si('radici_lunghe')],
          ['semi_vivi', 'Concime buono', 'goccia', 'Dove cade un nemico, chiunque l\'abbia abbattuto, resta un tuo seme.', si('semi_vivi')],
          ['altra_stagione', 'Un\'altra stagione', 'clessidra', T.due('Sboccia'), usi('str_semina')]] }
    },

    monaco: {
      rami: [
        ['Respiro', [
          ['un_respiro_prima', 'Un respiro prima', 'occhio', T.primi, uno('iniziativa', 4)],
          ['respiro_lungo', 'Respiro lungo', 'cuore', T.ricresce, uno('ricresce')],
          ['ultimo_respiro', 'Ultimo respiro', 'corona', T.regge, si('regge')]]],
        ['Mani', [
          ['nocche', 'Nocche', 'lama', T.primo, dado(4, 'primo', 'corpo')],
          ['punto_giusto', 'Il punto giusto', 'mira', 'Da vicino fai un colpo critico con un numero in meno sul dado.', critico('corpo')],
          ['senza_fermarsi', 'Senza fermarsi', 'doppio', T.ancora, si('ancora')]]],
        ['Vento', [
          ['onda', 'Onda', 'giro', 'Pulsante nuovo: con un\'azione respingi tutti i nemici accanto a te.',
            pulsante('butta a terra i vicini', 'Azione: ogni nemico accanto a te subisce 2 dadi da 6 e cade a terra; se resiste con la Forza subisce metà e resta in piedi.', 'azione', vicini(1, 'FOR', [2, 6], 'contundente', 'prono'))],
          ['onda_lunga', 'Onda lunga', 'passo', ...largo('nodo_onda', 'Onda')],
          ['risacca', 'Risacca', 'clessidra', T.due('Onda'), usi('nodo_onda')]]],
        ['Vuoto', [
          ['non_pensare', 'Non pensare', 'testa', T.sanita, si('sanita')],
          ['piedi_leggeri', 'Piedi leggeri', 'passo', 'Ti muovi di una casella in più a ogni turno.', uno('vel')],
          ['dove_non_sono', 'Dove non sono', 'stella', 'Il primo attacco di ogni nemico contro di te ha svantaggio.', si('sfugge')]]]],
      strade: {
        pietra: [
          ['pietra_su_pietra', 'Pietra su pietra', 'scudo', T.scorza, si('scorza')],
          ['altro_palmo', 'L\'altro palmo', 'clessidra', T.due('Palmo fermo'), usi('str_pietra')],
          ['montagna', 'Montagna', 'gruppo', T.guardia, uno('guardia')]],
        mille_mani: [
          ['aprire_la_strada', 'Aprire la strada', 'gruppo', 'Una volta per turno chi ferisci resta scoperto: il prossimo compagno che lo attacca ha vantaggio.', si('apre')],
          ['altro_giro', 'Un altro giro', 'clessidra', T.due('Turbine'), usi('str_mille_mani')],
          ['tempesta', 'Tempesta', 'giro', ...largo('str_mille_mani', 'Turbine')]],
        corrente: [
          ['vento_largo', 'Vento largo', 'giro', 'Attraversa ferisce anche chi sta accanto alla tua strada, per metà.', si('vento_largo')],
          ['porta_fuoco', 'Il vento porta il fuoco', 'fuoco', 'Se Attraversa passa sul fuoco non ti bruci, e lo lasci sotto tutti i nemici attraversati.', si('porta_fuoco')],
          ['controvento', 'Controvento', 'clessidra', T.due('Attraversa'), usi('str_corrente')]] }
    },

    ecomante: {
      rami: [
        ['Voci', [
          ['una_voce_in_piu', 'Una voce in più', 'gruppo', 'Cominci ogni scontro con una Voce in più.', uno('voci')],
          ['a_credito', 'A credito', 'testa', 'Quando paghi con l\'Eco, ogni Voce che manca ti costa 1 in meno.', uno('sconto')],
          ['folla', 'La folla', 'doppio', 'Cominci ogni scontro con un\'altra Voce in più.', uno('voci')]]],
        ['Sussurro', [
          ['sussurro_freddo', 'Sussurro freddo', 'fuoco', 'Sussurro e poteri che feriscono fanno 1 Sangue in più, che cresce ai livelli 5 e 11.', danno('magia')],
          ['dentro_l_orecchio', 'Dentro l\'orecchio', 'mira', 'Con il Sussurro fai un colpo critico con un numero in meno sul dado.', critico('magia')],
          ['prima_voce', 'La prima voce', 'stella', 'Il primo Sussurro a segno di ogni tuo turno toglie più Sangue.', dado(6, 'primo', 'magia')]]],
        ['Grido', [
          ['nome_gridato', 'Nome gridato', 'giro', 'Pulsante nuovo: gridi il nome di un morto, e i nemici vicini arretrano.',
            pulsante('spaventa i vicini', 'Azione bonus: ogni nemico entro 2 caselle subisce 1 dado da 8 e ha paura; se resiste con la Saggezza subisce metà e non ha paura.', 'bonus', vicini(2, 'SAG', [1, 8], 'psichico', 'spaventato'))],
          ['nome_intero', 'Nome intero', 'libro', ...largo('nodo_nome_gridato', 'Nome gridato')],
          ['secondo_nome', 'Un secondo nome', 'clessidra', T.due('Nome gridato'), usi('nodo_nome_gridato')]]],
        ['Silenzio', [
          ['orecchie_chiuse', 'Orecchie chiuse', 'testa', T.sanita, si('sanita')],
          ['velo', 'Velo', 'scudo', T.ca, uno('ca')],
          ['lo_prende_un_altro', 'Lo prende un altro', 'corona', T.dimezza, si('dimezza')]]]],
      strade: {
        custode_nomi: [
          ['chi_resta', 'Chi resta', 'goccia', 'Una volta per turno, quando ferisci un nemico, il compagno più ferito vicino a te recupera un po\' di Vita.', si('cura_colpo', { chi: 'compagno', per: 'tutto' })],
          ['secondo_appello', 'Secondo appello', 'clessidra', T.due('Appello'), usi('str_custode_nomi')],
          ['cerchio_di_morti', 'Cerchio di morti', 'gruppo', T.guardia, uno('guardia')]],
        bocca_vuota: [
          ['quello_che_avanza', 'Quello che avanza', 'cuore', T.scorza, si('scorza')],
          ['altro_urlo', 'Un altro urlo', 'clessidra', T.due('Urlo vuoto'), usi('str_bocca_vuota')],
          ['gola_aperta', 'Gola aperta', 'giro', ...largo('str_bocca_vuota', 'Urlo vuoto')]],
        ferita_resa: [
          ['in_solido', 'In solido', 'gruppo', 'Il conto lo porta anche il nemico più vicino a quello che scegli.', si('in_solido')],
          ['interessi', 'Con gli interessi', 'lama', 'Ogni ferita che torna fa 1 dado da 6 in più.', si('interessi')],
          ['secondo_conto', 'Un secondo conto', 'clessidra', T.due('Il conto'), usi('str_ferita_resa')]] }
    }
  };

  // da righe compatte a nodi: livello e costo vengono dalla riga, mai scritti a mano
  const nodo = (tipo) => ([id, n, ico, t, che], i) => {
    const liv = RIGHE[tipo][i], x = { id, n, ico, t, liv, c: RIGHE.costo[liv], riga: i, ...che };
    if (x.potere) x.potere = { nome: n, ...x.potere };
    return x;
  };
  for (const a of Object.values(NODI)) {
    a.rami = a.rami.map(([nome, l]) => ({ nome, nodi: l.map(nodo('classe')) }));
    for (const k of Object.keys(a.strade)) a.strade[k] = a.strade[k].map(nodo('strada'));
  }

  const SQ_NODI5E = { NODI, RIGHE };
  if (typeof module !== 'undefined') module.exports = SQ_NODI5E;
  else root.SQ_NODI5E = SQ_NODI5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
