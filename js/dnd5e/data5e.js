/* Baratro D&D 5e — Database modulare SRD 5.2 + meccaniche dark fantasy di Aldrenn */
(function(root){
'use strict';

const RAZZE={
 umano:{
  id:'umano',nome:'Umano',ruoloOrlo:"Cittadino di Aldrenn",vel:6,scurovisione:0,bonusHpLivello:0,
  skinDefault:'calatini',
  tratti:[
   {id:'versatile',nome:'Ispirazione eroica',desc:'Una volta a scontro, il primo attacco che manchi o il primo colpo a cui non resisti si ritira da solo.'},
   {id:'talento_origine',nome:'Sempre all’erta',desc:'+2 all’iniziativa, cresce con il livello. Una competenza in più.'}
  ]
 },
 nano:{
  id:'nano',nome:'Nano',ruoloOrlo:'Minatore delle Discenderie',vel:6,scurovisione:18,bonusHpLivello:1,
  skinDefault:'cavatori',
  tratti:[
   {id:'tempra_nanica',nome:'Tempra Nanica',desc:'+1 Vita massima per livello; i veleni ti tolgono metà Sangue e resisti meglio all’avvelenamento (tiri due dadi e tieni il migliore).'},
   {id:'percezione_pietra',nome:'Occhi di miniera',desc:'Al buio vedi più lontano degli altri.'}
  ]
 },
 elfo:{
  id:'elfo',nome:'Elfo',ruoloOrlo:'Esule dei Broli',vel:7,scurovisione:18,bonusHpLivello:0,
  skinDefault:'brolanti',
  tratti:[
   {id:'sensi_acuti',nome:'Sensi Acuti',desc:'Competenza in Percezione.'},
   {id:'passo_lieve',nome:'Passo lieve',desc:'Fai una casella in più degli altri e il terreno ingombro non ti rallenta.'}
  ]
 },
 halfling:{
  id:'halfling',nome:'Halfling',ruoloOrlo:'Gente delle Corde',vel:6,scurovisione:0,bonusHpLivello:0,
  skinDefault:'fondachieri',
  tratti:[
   {id:'fortunato',nome:'Fortunato',desc:'Se il dado da 20 fa 1 (attacco, prova o tiro per resistere), lo ritiri.'},
   {id:'coraggioso',nome:'Coraggioso',desc:'Resisti meglio alla paura: tiri due dadi e tieni il migliore.'},
   {id:'agilita_halfling',nome:'Agilità',desc:'Passi in mezzo ai nemici più grandi di te, anche quando ti bloccano la strada.'}
  ]
 },
 tiefling:{
  id:'tiefling',nome:'Tiefling',ruoloOrlo:'Segnato dal Baratro',vel:6,scurovisione:18,bonusHpLivello:0,
  skinDefault:'falenidi',
  tratti:[
   {id:'res_fuoco',nome:'Resistenza Infernale',desc:'Il fuoco ti toglie metà Sangue.'},
   {id:'magia_innata',nome:'Eredità del Fondo',desc:'Sai lanciare Dardo di Fuoco quante volte vuoi, qualunque sia la tua classe.'}
  ]
 },
 orco:{
  id:'orco',nome:'Orco',ruoloOrlo:'Scaricatore della Calata',vel:6,scurovisione:18,bonusHpLivello:0,
  skinDefault:'camalli',
  tratti:[
   {id:'tenacia_implacabile',nome:'Tenacia Implacabile',desc:'Una volta tra un accampamento e l’altro, il colpo che ti farebbe cadere ti lascia con 1 di Vita.'},
   {id:'scarica_adrenalina',nome:'Scatto Furioso',desc:'Azione bonus: passi raddoppiati e qualche punto di Vita temporanea. Più volte a scontro.'}
  ]
 },
 gnomo:{
  id:'gnomo',nome:'Gnomo',ruoloOrlo:'Meccanico delle Campane',vel:6,scurovisione:18,bonusHpLivello:0,
  skinDefault:'dragomanni',
  tratti:[
   {id:'astuzia_gnomesca',nome:'Astuzia Gnomesca',desc:'Quando resisti con Intelligenza, Saggezza o Carisma, anche contro gli orrori, tiri due dadi e tieni il migliore.'},
   {id:'artigiano',nome:'Mani di Officina',desc:'Argani, bilance e congegni della stanza: li usi con l’azione bonus invece dell’azione.'}
  ]
 },
 dragonide:{
  id:'dragonide',nome:'Dragonide',ruoloOrlo:'Stirpe di Scaglia',vel:6,scurovisione:0,bonusHpLivello:0,
  skinDefault:'innestati',
  tratti:[
   {id:'soffio_elementale',nome:'Soffio Elementale',desc:'Due volte a scontro, al posto di un attacco: un cono di gelo lungo 3 caselle. 1 dado da 10 di danni (cresce con il livello), metà a chi resiste con la Destrezza.'},
   {id:'res_elementale',nome:'Resistenza Draconica',desc:'Il freddo ti toglie metà Sangue.'}
  ]
 },
 mezzelfo:{
  id:'mezzelfo',nome:'Mezzelfo',ruoloOrlo:'Sangue Misto del Fondaco',vel:6,scurovisione:18,bonusHpLivello:0,
  skinDefault:'sordinati',
  tratti:[
   {id:'versatilita_abilita',nome:'Versatilità Sociale',desc:'Conosci 2 competenze in più.'},
   {id:'intesa',nome:'Intesa',desc:'Due volte a scontro, azione bonus: indichi il punto debole di un nemico e il prossimo attacco contro di lui, tuo o di un compagno, ha vantaggio.'}
  ]
 },
 goliath:{
  id:'goliath',nome:'Goliath',ruoloOrlo:'Gente delle Alture',vel:7,scurovisione:0,bonusHpLivello:0,
  skinDefault:'cavatori',
  tratti:[
   {id:'spallata',nome:'Spallata',desc:'Due volte a scontro, azione bonus: chi ti è accanto resiste con la Forza, o finisce indietro e a terra.'},
   {id:'passo_lungo',nome:'Passo Lungo',desc:'Una casella di movimento in più.'}
  ]
 },
 aasimar:{
  id:'aasimar',nome:'Aasimar',ruoloOrlo:'Chi Porta un Lume Dentro',vel:6,scurovisione:18,bonusHpLivello:0,
  skinDefault:'sordinati',
  tratti:[
   {id:'tocco_chiaro',nome:'Tocco chiaro',desc:'Una volta a scontro, azione bonus: 2 dadi da 4 di Vita a te o a chi è accanto, anche se è caduto.'},
   {id:'res_necrotica',nome:'Sangue Chiaro',desc:'I danni necrotici ti fanno metà male.'}
  ]
 },
 duergar:{
  id:'duergar',nome:'Duergar',ruoloOrlo:'Nano delle Gallerie Cieche',vel:6,scurovisione:36,bonusHpLivello:0,
  skinDefault:'cavatori',
  tratti:[
   {id:'farsi_grande',nome:'Farsi grande',desc:'Una volta a scontro, azione bonus: cresci di una testa, e ogni colpo con le armi fa 1 dado da 4 in più.'},
   {id:'mente_dura',nome:'Mente Dura',desc:'Due dadi contro la paura.'}
  ]
 },
 goblin:{
  id:'goblin',nome:'Goblin',ruoloOrlo:'Chi Passa Sotto le Porte',vel:6,scurovisione:18,bonusHpLivello:0,
  skinDefault:'cavatori',
  tratti:[
   {id:'sgusciare',nome:'Sgusciare',desc:'Azione bonus, tutte le volte che vuoi: te ne vai da chi ti è accanto senza farti colpire.'},
   {id:'colpo_basso',nome:'Colpo Basso',desc:'Il primo colpo che metti a segno in ogni scontro fa 1 dado da 6 in più.'}
  ]
 },
 hobgoblin:{
  id:'hobgoblin',nome:'Hobgoblin',ruoloOrlo:'Gente di Leva',vel:6,scurovisione:18,bonusHpLivello:0,
  skinDefault:'cavatori',
  tratti:[
   {id:'ordine_secco',nome:'Ordine secco',desc:'Due volte a scontro, azione bonus: indichi un nemico, e un compagno che lo ha a portata lo colpisce subito.'},
   {id:'fianco_a_fianco',nome:'Fianco a Fianco',desc:'Con un compagno accanto hai 1 di Difesa in più.'}
  ]
 },
 changeling:{
  id:'changeling',nome:'Changeling',ruoloOrlo:'Chi non Ha una Faccia Sua',vel:6,scurovisione:0,bonusHpLivello:0,
  skinDefault:'sordinati',
  tratti:[
   {id:'faccia_rubata',nome:'Faccia rubata',desc:'Una volta a scontro, azione bonus: per un giro i nemici non ti attaccano. Se colpisci hai vantaggio, ma ti riconoscono.'},
   {id:'mille_voci',nome:'Mille Voci',desc:'Competenza in Inganno e Persuasione.'}
  ]
 },
 ferrato:{
  id:'ferrato',nome:'Ferrato',ruoloOrlo:'Chi Fu Costruito per Scendere',vel:6,scurovisione:0,bonusHpLivello:0,
  skinDefault:'cavatori',
  tratti:[
   {id:'serrarsi',nome:'Serrarsi',desc:'Una volta a scontro, azione bonus: per un giro le armi ti fanno metà danno, ma non puoi muoverti.'},
   {id:'corpo_di_ferro',nome:'Corpo di Ferro',desc:'Hai 1 di Difesa in più e il veleno ti fa metà danno.'}
  ]
 },
 bugbear:{
  id:'bugbear',nome:'Bugbear',ruoloOrlo:'Chi Aspetta Dietro la Porta',vel:6,scurovisione:18,bonusHpLivello:0,
  skinDefault:'cavatori',
  tratti:[
   {id:'tirare_a_se',nome:'Tirare a sé',desc:'Due volte a scontro, azione bonus: afferri un nemico entro 3 caselle e te lo trascini davanti.'},
   {id:'braccia_lunghe',nome:'Braccia Lunghe',desc:'Con ogni arma da mischia colpisci fino a 2 caselle.'}
  ]
 },
 lucertola:{
  id:'lucertola',nome:'Lucertola',ruoloOrlo:'Gente delle Acque Ferme',vel:6,scurovisione:0,bonusHpLivello:0,
  skinDefault:'cavatori',
  tratti:[
   {id:'morso',nome:'Morso',desc:'Due volte a scontro, azione bonus: mordi chi ti è accanto. Se lo prendi, guadagni Vita temporanea.'},
   {id:'scaglie_spesse',nome:'Scaglie Spesse',desc:'Anche senza armatura la tua Difesa parte da 13, più la Destrezza.'}
  ]
 },
 coboldo:{
  id:'coboldo',nome:'Coboldo',ruoloOrlo:'Chi Scava Sotto Casa Tua',vel:6,scurovisione:18,bonusHpLivello:0,
  skinDefault:'cavatori',
  tratti:[
   {id:'urlo_del_branco',nome:'Urlo del branco',desc:'Una volta a scontro, azione bonus: per un giro tutti attaccano con vantaggio i nemici entro 2 caselle da te.'},
   {id:'in_branco',nome:'In Branco',desc:'+1 per colpire un nemico che ha accanto un tuo compagno.'}
  ]
 },
 kenku:{
  id:'kenku',nome:'Kenku',ruoloOrlo:'Chi Parla con le Voci degli Altri',vel:6,scurovisione:0,bonusHpLivello:0,
  skinDefault:'calatini',
  tratti:[
   {id:'voce_rubata',nome:'Voce rubata',desc:'Due volte a scontro, azione bonus: un nemico entro 8 caselle resiste con la Saggezza, o per un giro attacca con svantaggio.'},
   {id:'dita_leste',nome:'Dita Leste',desc:'Competenza in Furtività e Inganno.'}
  ]
 },
 tabaxi:{
  id:'tabaxi',nome:'Tabaxi',ruoloOrlo:'Chi Arriva Senza Rumore',vel:6,scurovisione:18,bonusHpLivello:0,
  skinDefault:'calatini',
  tratti:[
   {id:'agguato',nome:'Agguato',desc:'Due volte a scontro, azione bonus: salti accanto a un nemico entro 4 caselle, e il tuo prossimo attacco ha vantaggio.'},
   {id:'sempre_in_piedi',nome:'Sempre in Piedi',desc:'Rialzarti non ti costa passi. Competenza in Acrobazia.'}
  ]
 }
};

const CLASSI={
 guerriero:{
  id:'guerriero',nome:'Guerriero',gilda:'Cavatore',emblema:'em_cavatore',dv:10,
  statPri:'FOR',statInc:null,ts:['FOR','COS'],
  abilitaScelta:['atletica','acrobazia','intimidire','percezione','sopravvivenza','storia','intuizione','addestrare_animali'],numAbilita:2,
  armaturaMax:'pesante',scudo:true,armi:['semplici','da_guerra'],incantatore:null,
  privilegi:[
   {lv:1,nome:'Stile di Combattimento & Recuperare Energie',desc:'Bonus allo stile d’arma scelto; come Azione Bonus recuperi 1 dado da 10 + il tuo livello in Vita (1 volta per Riposo Breve).'},
   {lv:2,nome:'Azione Impetuosa',desc:'Ottieni 1 Azione extra nel tuo turno (1/Riposo Breve).'},
   {lv:3,nome:'Archetipo Marziale (Campione)',desc:'Fai un colpo critico anche con 19 sul dado da 20, non solo con 20.'},
   {lv:4,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:5,nome:'Attacco Extra',desc:'Attacchi due volte quando usi l’azione Attaccare.'},
   {lv:6,nome:'Aumento Caratteristica Extra',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:8,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:9,nome:'Indomito',desc:'Se fallisci un tiro per resistere puoi ritirarlo (1 volta per Riposo Lungo).'},
   {lv:11,nome:'Attacco Extra (2)',desc:'Attacchi tre volte quando usi l’azione Attaccare.'},
   {lv:12,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'}
  ]
 },
 barbaro:{
  id:'barbaro',nome:'Barbaro',gilda:'Scorticatore',emblema:'em_scorticatore',dv:12,
  statPri:'FOR',statInc:null,ts:['FOR','COS'],
  abilitaScelta:['atletica','intimidire','natura','percezione','sopravvivenza','addestrare_animali'],numAbilita:2,
  armaturaMax:'media',scudo:true,armi:['semplici','da_guerra'],incantatore:null,
  privilegi:[
   {lv:1,nome:'Ira & Difesa Senza Armatura',desc:'Azione Bonus: i danni fisici ti fanno metà male e fai +2 Sangue in mischia. Senza armatura la tua Classe Armatura è 10 + bonus di Destrezza + bonus di Costituzione.'},
   {lv:2,nome:'Attacco Irruento & Senso del Pericolo',desc:'Negli attacchi di Forza tiri due dadi e tieni il migliore, ma i nemici fanno lo stesso contro di te. Resisti meglio con la Destrezza (due dadi, tieni il migliore).'},
   {lv:3,nome:'Cammino del Berserker',desc:'Danno extra in Ira durante il turno.'},
   {lv:4,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:5,nome:'Attacco Extra & Movimento Veloce',desc:'2 attacchi per azione e +3 m (2 quadretti) alla velocità.'},
   {lv:7,nome:'Istinto Ferino',desc:'Vantaggio all’Iniziativa.'},
   {lv:8,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:9,nome:'Critico Brutale',desc:'Dado di danno extra sui colpi critici in mischia.'},
   {lv:11,nome:'Ira Implacabile',desc:'Mentre sei in Ira, se la tua Vita va a 0 fai un tiro di Costituzione: con almeno 10 resti a 1.'},
   {lv:12,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'}
  ]
 },
 ladro:{
  id:'ladro',nome:'Ladro',gilda:'Esattore',emblema:'em_esattore',dv:8,
  statPri:'DES',statInc:null,ts:['DES','INT'],
  abilitaScelta:['acrobazia','atletica','furtivita','indagare','inganno','intimidire','intuizione','percezione','persuasione','rapidita_mano'],numAbilita:4,
  armaturaMax:'leggera',scudo:false,armi:['semplici','stocco','spada_corta','scimitarra','frusta','balestra_mano'],incantatore:null,
  privilegi:[
   {lv:1,nome:'Attacco Furtivo & Maestria',desc:'+1 dado da 6 di danni (uno in più ogni 2 livelli) se attacchi con vantaggio o con un alleato accanto al bersaglio; doppio bonus di Competenza su 2 abilità.'},
   {lv:2,nome:'Azione Scaltra',desc:'Scatto, Disimpegno o Nascondersi come Azione Bonus.'},
   {lv:3,nome:'Archetipo (Assassino)',desc:'Vantaggio contro chi non ha ancora agito nel combattimento.'},
   {lv:4,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:5,nome:'Schivata Prodigiosa',desc:'Reazione: dimezzi i danni di un attacco che ti colpisce.'},
   {lv:7,nome:'Elusione',desc:'Se resisti con la Destrezza a un effetto ad area non subisci danni; se fallisci, solo metà.'},
   {lv:8,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:10,nome:'Aumento Caratteristica Extra',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:11,nome:'Talento Affidabile',desc:'Nelle abilità in cui sei competente, un dado da 20 sotto 10 conta come 10.'},
   {lv:12,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'}
  ]
 },
 ranger:{
  id:'ranger',nome:'Ranger',gilda:'Cordaio',emblema:'em_cordaio',dv:10,
  statPri:'DES',statInc:'SAG',ts:['FOR','DES'],
  abilitaScelta:['addestrare_animali','atletica','furtivita','indagare','intuizione','natura','percezione','sopravvivenza'],numAbilita:3,
  armaturaMax:'media',scudo:true,armi:['semplici','da_guerra'],incantatore:'mezzo',
  privilegi:[
   {lv:1,nome:'Nemico Prescelto & Incantesimi',desc:'Marchio del Cacciatore preparato; slot incantesimo fin dal Lv 1 (SRD 5.2).'},
   {lv:2,nome:'Stile di Combattimento',desc:'Bonus agli attacchi a distanza (+2) o con due armi.'},
   {lv:3,nome:'Archetipo (Cacciatore del Buio)',desc:'Aggiungi il bonus di Saggezza all’iniziativa; nei sotterranei, al primo turno, tiri con vantaggio.'},
   {lv:4,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:5,nome:'Attacco Extra',desc:'Attacchi due volte con l’azione Attaccare.'},
   {lv:8,nome:'Aumento Caratteristica & Passo Lesto',desc:'Ignori il terreno difficile non magico.'},
   {lv:10,nome:'Senza Tracce',desc:'Occultamento rapido e resistenza all’esaurimento.'},
   {lv:12,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'}
  ]
 },
 chierico:{
  id:'chierico',nome:'Chierico',gilda:'Cerusico',emblema:'em_cerusico',dv:8,
  statPri:'SAG',statInc:'SAG',ts:['SAG','CAR'],
  abilitaScelta:['intuizione','medicina','persuasione','religione','storia'],numAbilita:2,
  armaturaMax:'media',scudo:true,armi:['semplici'],incantatore:'pieno',
  privilegi:[
   {lv:1,nome:'Incantesimi & Ordine Divino',desc:'Lanci incantesimi divini (con la Saggezza) e ottieni competenza extra in armature o abilità sacre.'},
   {lv:2,nome:'Incanalare Divinità',desc:'Scacciare Non Morti o Scintilla Curativa (1/Riposo Breve).'},
   {lv:3,nome:'Dominio della Vita',desc:'Le tue cure ridanno più Vita: 2 + il livello dell’incantesimo.'},
   {lv:4,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:5,nome:'Distruggere Non Morti & Slot Lv 3',desc:'Incanalare Divinità distrugge i non morti minori.'},
   {lv:6,nome:'Guaritore Benedetto',desc:'Quando curi un alleato, recuperi anche tu 2 + il livello dell’incantesimo in Vita.'},
   {lv:8,nome:'Aumento Caratteristica & Colpo Divino',desc:'+1 dado da 8 di danni radiosi con un attacco d’arma per turno.'},
   {lv:10,nome:'Intervento Divino',desc:'Puoi invocare direttamente un effetto miracolo/incantesimo 1/Riposo Lungo.'},
   {lv:12,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'}
  ]
 },
 paladino:{
  id:'paladino',nome:'Paladino',gilda:'Campanaro',emblema:'em_campanaro',dv:10,
  statPri:'FOR',statInc:'CAR',ts:['SAG','CAR'],
  abilitaScelta:['atletica','intimidire','intuizione','medicina','persuasione','religione'],numAbilita:2,
  armaturaMax:'pesante',scudo:true,armi:['semplici','da_guerra'],incantatore:'mezzo',
  privilegi:[
   {lv:1,nome:'Imposizione delle Mani & Incantesimi',desc:'Hai una riserva di cure pari a 5 × il tuo livello in Vita; puoi anche togliere un veleno.'},
   {lv:2,nome:'Punizione Divina & Stile',desc:'Spendi una carica magica su un colpo andato a segno per +2 dadi da 8 di danni radiosi.'},
   {lv:3,nome:'Giuramento di Devozione',desc:'Arma Sacra: per 1 minuto aggiungi il bonus di Carisma al tiro per colpire.'},
   {lv:4,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:5,nome:'Attacco Extra',desc:'Attacchi due volte con l’azione Attaccare.'},
   {lv:6,nome:'Aura di Protezione',desc:'Tu e gli alleati entro 3 m aggiungete il tuo bonus di Carisma a tutti i tiri per resistere (anche contro gli orrori!).'},
   {lv:8,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:10,nome:'Aura di Coraggio',desc:'Tu e gli alleati vicini siete immuni a Spaventato.'},
   {lv:11,nome:'Punizione Radiosa',desc:'Tutti i tuoi attacchi in mischia fanno +1 dado da 8 di danni radiosi.'},
   {lv:12,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'}
  ]
 },
 mago:{
  id:'mago',nome:'Mago',gilda:'Lumitaro',emblema:'em_lumitaro',dv:6,
  statPri:'INT',statInc:'INT',ts:['INT','SAG'],
  abilitaScelta:['arcano','indagare','intuizione','medicina','religione','storia'],numAbilita:2,
  armaturaMax:'nessuna',scudo:false,armi:['pugnale','bastone','scettro','fionda','balestra_leggera'],incantatore:'pieno',
  privilegi:[
   {lv:1,nome:'Incantesimi & Recupero Arcano',desc:'Lanci incantesimi arcani (con l’Intelligenza); 1 volta al giorno, a Riposo Breve, recuperi cariche magiche per metà del tuo livello.'},
   {lv:2,nome:'Studioso Arcano',desc:'Maestria su Arcano o Indagare.'},
   {lv:3,nome:'Tradizione (Invocazione)',desc:'Proteggi gli alleati dagli effetti ad area dei tuoi incantesimi di Invocazione.'},
   {lv:4,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:5,nome:'Incantesimi Lv 3 & Trucchetti ×2',desc:'Sblocchi Palla di Fuoco e Controincantesimo.'},
   {lv:6,nome:'Trucchetti Potenziati',desc:'I tuoi trucchetti tolgono metà Sangue anche a chi riesce a resistere.'},
   {lv:8,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:10,nome:'Invocazione Potenziata',desc:'Aggiungi il bonus di Intelligenza ai danni degli incantesimi di Invocazione.'},
   {lv:12,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'}
  ]
 },
 stregone:{
  id:'stregone',nome:'Stregone',gilda:'Smoccolatore',emblema:'em_smoccolatore',dv:6,
  statPri:'CAR',statInc:'CAR',ts:['COS','CAR'],
  abilitaScelta:['arcano','inganno','intimidire','intuizione','persuasione','religione'],numAbilita:2,
  armaturaMax:'nessuna',scudo:false,armi:['pugnale','bastone','scettro','fionda','balestra_leggera'],incantatore:'pieno',
  privilegi:[
   {lv:1,nome:'Stregoneria Innata',desc:'Azione Bonus: per 1 minuto i tuoi incantesimi sono più difficili da resistere (+1 alla Difficoltà) e negli attacchi magici tiri con vantaggio.'},
   {lv:2,nome:'Fonte di Magia (Metamagia)',desc:'Punti Stregoneria per modificare raggio, durata o bersagli.'},
   {lv:3,nome:'Origine Draconica',desc:'+1 Vita per livello; senza armatura la tua Classe Armatura è 10 + bonus di Destrezza + bonus di Carisma.'},
   {lv:4,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:5,nome:'Incantesimi Lv 3 & Ripristino Stregoneria',desc:'Recuperi punti stregoneria a Riposo Breve.'},
   {lv:8,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:12,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'}
  ]
 },
 warlock:{
  id:'warlock',nome:'Warlock',gilda:'Confessore',emblema:'em_confessore',dv:8,
  statPri:'CAR',statInc:'CAR',ts:['SAG','CAR'],
  abilitaScelta:['arcano','inganno','indagare','intimidire','natura','religione','storia'],numAbilita:2,
  armaturaMax:'leggera',scudo:false,armi:['semplici'],incantatore:'patto',
  privilegi:[
   {lv:1,nome:'Magia del Patto & Suppliche',desc:'Gli slot si ricaricano a ogni Riposo Breve e si lanciano al livello massimo disponibile.'},
   {lv:2,nome:'Deflagrazione Agonizzante',desc:'Aggiungi il bonus di Carisma ai danni dei raggi di Deflagrazione Occulta.'},
   {lv:3,nome:'Patto dell’Abisso',desc:'Quando porti un nemico a 0 di Vita ottieni Vita temporanea.'},
   {lv:4,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:5,nome:'Slot Lv 3 & Due Raggi',desc:'Deflagrazione Occulta lancia 2 raggi.'},
   {lv:8,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:11,nome:'Arcanum Mistico (Lv 6) & Tre Raggi',desc:'Lanci 1 incantesimo di Lv 6 per Riposo Lungo.'},
   {lv:12,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'}
  ]
 },
 ecomante:{
  id:'ecomante',nome:'Ecomante',gilda:'Campanaro',emblema:'em_campanaro',dv:8,
  statPri:'SAG',statInc:null,ts:['SAG','INT'],
  abilitaScelta:['arcano','indagare','inganno','intuizione','medicina','percezione','religione','storia'],numAbilita:2,
  armaturaMax:'leggera',scudo:false,armi:['semplici'],incantatore:null,
  privilegi:[
   {lv:1,nome:'Voci & Sussurro',desc:'Attacchi con la voce dei morti e paghi i poteri con le Voci di chi cade, o con il tuo Eco.'},
   {lv:3,nome:'Falso compagno',desc:'Un nemico colpisce chi gli sta accanto.'},
   {lv:4,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:5,nome:'Coro dei caduti',desc:'Tutti i morti gridano insieme: danni psichici in un’area. Il Sussurro tira 2 dadi.'},
   {lv:8,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:11,nome:'Sussurro (3 dadi)',desc:'Il Sussurro tira 3 dadi.'},
   {lv:12,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'}
  ]
 },
 bardo:{
  id:'bardo',nome:'Bardo',gilda:'Laudese',emblema:'em_laudese',dv:8,
  statPri:'CAR',statInc:'CAR',ts:['DES','CAR'],
  abilitaScelta:['acrobazia','arcano','atletica','furtivita','indagare','inganno','intimidire','intrattenere','intuizione','medicina','natura','percezione','persuasione','rapidita_mano','religione','sopravvivenza','storia','addestrare_animali'],numAbilita:3,
  armaturaMax:'leggera',scudo:false,armi:['semplici','stocco','spada_corta','scimitarra','frusta','balestra_mano'],incantatore:'pieno',
  privilegi:[
   {lv:1,nome:'Ispirazione Bardica & Incantesimi',desc:'Azione Bonus: dai a un alleato un dado da 6 (poi da 8 e da 10) da aggiungere a una prova, a un attacco o a un tiro per resistere.'},
   {lv:2,nome:'Tuttofare & Maestria',desc:'Aggiungi metà PB alle abilità in cui non sei competente.'},
   {lv:3,nome:'Collegio della Sapienza',desc:'Parole Taglienti: usi Ispirazione come Reazione per ridurre un tiro nemico.'},
   {lv:4,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:5,nome:'Fonte di Ispirazione (d8)',desc:'Ispirazione Bardica si ricarica anche a Riposo Breve.'},
   {lv:8,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:10,nome:'Segreti Magici (d10)',desc:'Impari incantesimi da qualsiasi lista di classe.'},
   {lv:12,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'}
  ]
 },
 druido:{
  id:'druido',nome:'Druido',gilda:'Cucitore',emblema:'em_cucitore',dv:8,
  statPri:'SAG',statInc:'SAG',ts:['INT','SAG'],
  abilitaScelta:['arcano','addestrare_animali','intuizione','medicina','natura','percezione','religione','sopravvivenza'],numAbilita:2,
  armaturaMax:'media',scudo:true,armi:['semplici'],incantatore:'pieno',
  privilegi:[
   {lv:1,nome:'Incantesimi Druidici',desc:'Lanci incantesimi della natura e delle radici del Baratro (con la Saggezza).'},
   {lv:2,nome:'Forma Selvatica',desc:'Azione Bonus: ti trasformi in una bestia sotterranea con Vita temporanea.'},
   {lv:3,nome:'Circolo della Terra',desc:'Recuperi slot incantesimo a Riposo Breve e incantesimi extra di bioma.'},
   {lv:4,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:5,nome:'Incantesimi Lv 3 & Risveglio Selvatico',desc:'Puoi convertire usi di Forma Selvatica in slot o cure.'},
   {lv:8,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:12,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'}
  ]
 },
 monaco:{
  id:'monaco',nome:'Monaco',gilda:'Fondachiere',emblema:'em_fondachiere',dv:8,
  statPri:'DES',statInc:null,ts:['FOR','DES'],
  abilitaScelta:['acrobazia','atletica','furtivita','intuizione','religione','storia'],numAbilita:2,
  armaturaMax:'nessuna',scudo:false,armi:['semplici','spada_corta','scimitarra'],incantatore:null,
  privilegi:[
   {lv:1,nome:'Arti Marziali & Difesa Senza Armatura',desc:'I colpi a mani nude usano la Destrezza (1 dado da 6) e puoi farne uno in più come Azione Bonus; senza armatura la tua Classe Armatura è 10 + bonus di Destrezza + bonus di Saggezza.'},
   {lv:2,nome:'Disciplina (Focus) & Movimento Senza Armatura',desc:'Punti Focus = livello per Raffica di Colpi, Disimpegno o Schivata come Azione Bonus; +3 m.'},
   {lv:3,nome:'Deviare Proiettili & Via della Mano Aperta',desc:'Reazione: riduci i danni subiti; i colpi possono gettare prono o spingere.'},
   {lv:4,nome:'Aumento Caratteristica & Caduta Lenta',desc:'Riduci danni da caduta di 5 × livello.'},
   {lv:5,nome:'Attacco Extra & Colpo Stordente',desc:'2 attacchi; spendi 1 Focus per provare a stordire il bersaglio (deve resistere con la Costituzione).'},
   {lv:7,nome:'Elusione & Mente Lucida',desc:'Se resisti con la Destrezza ai danni ad area li eviti o li dimezzi; puoi liberarti da Affascinato e Spaventato.'},
   {lv:8,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'},
   {lv:10,nome:'Corpo Puro',desc:'Immunità a malattie e veleni.'},
   {lv:12,nome:'Aumento Caratteristica',desc:'+2 a una caratteristica o +1 a due.'}
  ]
 }
};

const ABILITA={
 atletica:{id:'atletica',nome:'Atletica',stat:'FOR'},
 acrobazia:{id:'acrobazia',nome:'Acrobazia',stat:'DES'},
 furtivita:{id:'furtivita',nome:'Furtività',stat:'DES'},
 rapidita_mano:{id:'rapidita_mano',nome:'Rapidità di Mano',stat:'DES'},
 arcano:{id:'arcano',nome:'Arcano',stat:'INT'},
 indagare:{id:'indagare',nome:'Indagare',stat:'INT'},
 natura:{id:'natura',nome:'Natura',stat:'INT'},
 religione:{id:'religione',nome:'Religione',stat:'INT'},
 storia:{id:'storia',nome:'Storia',stat:'INT'},
 addestrare_animali:{id:'addestrare_animali',nome:'Addestrare Animali',stat:'SAG'},
 intuizione:{id:'intuizione',nome:'Intuizione',stat:'SAG'},
 medicina:{id:'medicina',nome:'Medicina',stat:'SAG'},
 percezione:{id:'percezione',nome:'Percezione',stat:'SAG'},
 sopravvivenza:{id:'sopravvivenza',nome:'Sopravvivenza',stat:'SAG'},
 inganno:{id:'inganno',nome:'Inganno',stat:'CAR'},
 intimidire:{id:'intimidire',nome:'Intimidire',stat:'CAR'},
 intrattenere:{id:'intrattenere',nome:'Intrattenere',stat:'CAR'},
 persuasione:{id:'persuasione',nome:'Persuasione',stat:'CAR'}
};

const CONDIZIONI={
 accecato:{id:'accecato',nome:'Accecato',desc:'Attacchi propri con Svantaggio; attacchi subiti con Vantaggio; fallisce prove di vista.'},
 affascinato:{id:'affascinato',nome:'Affascinato',desc:'Non può attaccare chi lo affascina; chi lo affascina ha Vantaggio alle prove sociali.'},
 assordato:{id:'assordato',nome:'Assordato',desc:'Fallisce prove di udito; immune a effetti puramente sonori.'},
 spaventato:{id:'spaventato',nome:'Spaventato',desc:'Svantaggio a prove e attacchi se vede la fonte; non può avvicinarsi alla fonte.'},
 afferrato:{id:'afferrato',nome:'Afferrato',desc:'Velocità ridotta a 0.'},
 incapacitato:{id:'incapacitato',nome:'Incapacitato',desc:'Nessuna Azione, Azione Bonus o Reazione; perde la Concentrazione.'},
 invisibile:{id:'invisibile',nome:'Invisibile',desc:'Attacchi propri con Vantaggio; attacchi subiti con Svantaggio.'},
 paralizzato:{id:'paralizzato',nome:'Paralizzato',desc:'Incapacitato, Velocità 0, fallisce sempre i tiri di Forza e Destrezza per resistere; ogni colpo da vicino (entro 1,5 m) è un critico.'},
 pietrificato:{id:'pietrificato',nome:'Pietrificato',desc:'Come Paralizzato più Resistenza a tutti i danni e immunità a veleni/malattie.'},
 avvelenato:{id:'avvelenato',nome:'Avvelenato',desc:'Svantaggio a tiri per colpire e prove di caratteristica.'},
 prono:{id:'prono',nome:'Prono',desc:'Striscia a costo doppio; attacchi propri con Svantaggio; colpi da <=1,5 m con Vantaggio, a distanza con Svantaggio.'},
 trattenuto:{id:'trattenuto',nome:'Trattenuto',desc:'Velocità 0; i suoi attacchi e i tiri di Destrezza per resistere hanno Svantaggio; chi lo attacca ha Vantaggio.'},
 stordito:{id:'stordito',nome:'Stordito',desc:'Incapacitato, Velocità 0, fallisce sempre i tiri di Forza e Destrezza per resistere; chi lo attacca ha Vantaggio.'},
 privo_di_sensi:{id:'privo_di_sensi',nome:'Privo di sensi',desc:'Incapacitato e Prono, lascia cadere ciò che tiene, fallisce sempre i tiri di Forza e Destrezza per resistere; ogni colpo da vicino (entro 1,5 m) è un critico.'}
};

// effetti degli incantesimi in scontro (non sono condizioni del manuale)
const EFFETTI_MAGICI={
 benedetto:{id:'benedetto',nome:'Benedetto',desc:'Aggiunge 1 dado da 4 ai tiri per colpire e ai tiri per resistere.'},
 guidato:{id:'guidato',nome:'Guidato',desc:'Aggiunge 1 dado da 4 alla prossima prova di abilità.'},
 velocizzato:{id:'velocizzato',nome:'Velocizzato',desc:'Movimento doppio, +2 alla Classe Armatura, Vantaggio ai tiri di Destrezza per resistere, un attacco in più.'},
 silenziato:{id:'silenziato',nome:'Silenziato',desc:'Non può preparare colpi annunciati. Alla fine del suo turno può liberarsi con la Saggezza.'},
 segnato:{id:'segnato',nome:'Segnato',desc:'Chi lo ha segnato gli fa 1 dado da 6 di Sangue in più a ogni colpo.'},
 scudo_magico:{id:'scudo_magico',nome:'Scudo',desc:'+5 alla Classe Armatura fino al suo prossimo turno.'},
};

/* Ogni arma ha un suo modo di combattere: tratto {n, t, fx}. fx usa i mattoni di armi-speciali5e.js e vale solo per i colpi dati con quell'arma
   (per lo scettro: le magie, finché è l'arma in mano). Due armi non fanno mai la stessa cosa allo stesso modo (test/armi5e.test.js). prezzo: solo se diverso da quello della categoria. */
const D=(f,se)=>({fa:'dado',f,se,per:'arma'});
const ARMI={
 falce_corta:{id:'falce_corta',nome:'Falce corta',tipo:'mischia',cat:'semplici',danno:[1,4],dannoTipo:'tagliente',stat:'FOR',proprieta:['leggera'],tratto:{n:'Gancio al tallone',t:'Chi colpisci fa un passo in meno nel suo turno.',fx:[{fa:'rallenta',n:1}]}},
 mannaia:{id:'mannaia',nome:'Mannaia da lancio',tipo:'mischia',cat:'semplici',danno:[1,6],dannoTipo:'tagliente',stat:'FOR',proprieta:['leggera','lancio'],gittata:[4,12],tratto:{n:'Spaccaossa',t:'1 dado da 4 di Sangue in più contro i nemici grandi.',fx:[D(4,'grande')]}},
 sciabola:{id:'sciabola',nome:'Sciabola del molo',tipo:'mischia',cat:'da_guerra',danno:[1,6],dannoTipo:'tagliente',stat:'DES',proprieta:['accurata','leggera'],tratto:{n:'Piede saldo',t:'1 dado da 4 di Sangue in più se non ti sei mosso in questo turno.',fx:[D(4,'fermo')]}},
 pugnale:{id:'pugnale',nome:'Pugnale',tipo:'mischia',cat:'semplici',danno:[1,4],dannoTipo:'perforante',stat:'DES',proprieta:['accurata','leggera','lancio'],gittata:[4,12],
  tratto:{n:'Fra le costole',t:'1 dado da 4 di Sangue in più a chi ha accanto un tuo compagno.',fx:[D(4,'compagno')]}},
 falcetto:{id:'falcetto',nome:'Falcetto',tipo:'mischia',cat:'semplici',danno:[1,4],dannoTipo:'tagliente',stat:'DES',proprieta:['accurata','leggera'],
  tratto:{n:'Taglio che non chiude',t:'Chi ferisci sanguina: all’inizio del suo turno perde altra Vita.',fx:[{fa:'sanguina',n:1}]}},
 bastone:{id:'bastone',nome:'Bastone ferrato',tipo:'mischia',cat:'semplici',danno:[1,6],dannoTipo:'contundente',stat:'FOR',proprieta:['versatile'],
  tratto:{n:'Tieni la distanza',t:'Finché lo tieni in mano hai +1 alla Classe Armatura contro chi ti colpisce da vicino.',fx:[{fa:'para',n:1}]}},
 scettro:{id:'scettro',nome:'Scettro di lumite',tipo:'mischia',cat:'semplici',danno:[1,4],dannoTipo:'contundente',stat:'FOR',proprieta:[],prezzo:50,
  tratto:{n:'Voce più forte',t:'Finché lo tieni in mano le tue magie fanno più danni: 2 in più, che crescono ai livelli 5 e 11.',fx:[{fa:'danno',n:1,per:'magia'}]}},
 mazza:{id:'mazza',nome:'Mazza',tipo:'mischia',cat:'semplici',danno:[1,6],dannoTipo:'contundente',stat:'FOR',proprieta:[],
  tratto:{n:'Testa che rimbomba',t:'Chi colpisci fa il prossimo attacco con svantaggio.',fx:[{fa:'fiacca'}]}},
 randello:{id:'randello',nome:'Randello',tipo:'mischia',cat:'semplici',danno:[1,8],dannoTipo:'contundente',stat:'FOR',proprieta:['due_mani'],
  tratto:{n:'Giù',t:'Il primo colpo a segno di ogni scontro getta a terra il nemico.',fx:[{fa:'atterra'}]}},
 lancia:{id:'lancia',nome:'Lancia',tipo:'mischia',cat:'semplici',danno:[1,6],dannoTipo:'perforante',stat:'FOR',proprieta:['lancio','versatile'],gittata:[4,12],
  tratto:{n:'Rincorsa',t:'1 dado da 6 di Sangue in più se in questo turno hai fatto almeno 3 passi.',fx:[D(6,'rincorsa')]}},
 ascia_lancio:{id:'ascia_lancio',nome:'Ascia da lancio',tipo:'mischia',cat:'semplici',danno:[1,6],dannoTipo:'tagliente',stat:'FOR',proprieta:['leggera','lancio'],gittata:[4,12],
  tratto:{n:'Apre la guardia',t:'Una volta per turno chi ferisci resta scoperto: il prossimo compagno lo attacca con vantaggio.',fx:[{fa:'apre'}]}},
 guanti_ferrati:{id:'guanti_ferrati',nome:'Guanti ferrati',tipo:'mischia',cat:'semplici',danno:[1,6],dannoTipo:'contundente',stat:'DES',proprieta:['accurata','leggera'],
  tratto:{n:'Mani pesanti',t:'Il primo colpo a segno di ogni tuo turno fa 1 dado da 4 di Sangue in più.',fx:[D(4,'primo')]}},
 giavellotto:{id:'giavellotto',nome:'Giavellotto',tipo:'distanza',cat:'semplici',danno:[1,6],dannoTipo:'perforante',stat:'FOR',proprieta:['lancio'],gittata:[6,24],
  tratto:{n:'Resta piantato',t:'Chi colpisci nel suo turno fa 2 passi in meno.',fx:[{fa:'rallenta',n:2}]}},
 fionda:{id:'fionda',nome:'Fionda',tipo:'distanza',cat:'semplici',danno:[1,4],dannoTipo:'contundente',stat:'DES',proprieta:['munizioni'],gittata:[8,32],
  tratto:{n:'Sasso in fronte',t:'Chi colpisci fa il prossimo attacco con svantaggio.',fx:[{fa:'fiacca'}]}},
 arco_corto:{id:'arco_corto',nome:'Arco corto',tipo:'distanza',cat:'semplici',danno:[1,6],dannoTipo:'perforante',stat:'DES',proprieta:['due_mani','munizioni'],gittata:[16,64],
  tratto:{n:'Un’altra freccia',t:'Dopo un colpo a segno, il tuo prossimo attacco contro lo stesso nemico ha vantaggio.',fx:[{fa:'incalza'}]}},
 balestra_leggera:{id:'balestra_leggera',nome:'Balestra leggera',tipo:'distanza',cat:'semplici',danno:[1,8],dannoTipo:'perforante',stat:'DES',proprieta:['due_mani','ricarica'],gittata:[16,64],
  tratto:{n:'Mira appoggiata',t:'1 dado da 4 di Sangue in più se in questo turno non ti sei mosso.',fx:[D(4,'fermo')]}},
 spada_corta:{id:'spada_corta',nome:'Spada corta',tipo:'mischia',cat:'da_guerra',danno:[1,6],dannoTipo:'perforante',stat:'DES',proprieta:['accurata','leggera'],
  tratto:{n:'Incalza',t:'Dopo un colpo a segno, il tuo prossimo attacco contro lo stesso nemico ha vantaggio.',fx:[{fa:'incalza'}]}},
 scimitarra:{id:'scimitarra',nome:'Scimitarra',tipo:'mischia',cat:'da_guerra',danno:[1,6],dannoTipo:'tagliente',stat:'DES',proprieta:['accurata','leggera'],
  tratto:{n:'Ritorno di lama',t:'Usata come seconda arma fa danni pieni, senza perdere il bonus della tua caratteristica.',fx:[{fa:'seconda'}]}},
 stocco:{id:'stocco',nome:'Stocco',tipo:'mischia',cat:'da_guerra',danno:[1,8],dannoTipo:'perforante',stat:'DES',proprieta:['accurata'],
  tratto:{n:'Tra le piastre',t:'+2 per colpire chi ha Classe Armatura 15 o più.',fx:[{fa:'fora',n:2}]}},
 frusta:{id:'frusta',nome:'Frusta',tipo:'mischia',cat:'da_guerra',danno:[1,4],dannoTipo:'tagliente',stat:'DES',proprieta:['accurata','portata'],
  tratto:{n:'Tira a sé',t:'Arriva a 2 caselle. Una volta per turno trascina chi colpisce di una casella verso di te.',fx:[{fa:'tira'}]}},
 spada_lunga:{id:'spada_lunga',nome:'Spada lunga',tipo:'mischia',cat:'da_guerra',danno:[1,8],dannoTipo:'tagliente',stat:'FOR',proprieta:['versatile'],
  tratto:{n:'Guardia chiusa',t:'Dopo un colpo a segno hai +1 alla Classe Armatura fino al tuo prossimo turno.',fx:[{fa:'in_guardia'}]}},
 ascia_battaglia:{id:'ascia_battaglia',nome:'Ascia da battaglia',tipo:'mischia',cat:'da_guerra',danno:[1,8],dannoTipo:'tagliente',stat:'FOR',proprieta:['versatile'],
  tratto:{n:'Colpo di grazia',t:'1 dado da 4 di Sangue in più a chi ha già perso metà della Vita.',fx:[D(4,'ferito')]}},
 martello_guerra:{id:'martello_guerra',nome:'Martello da guerra',tipo:'mischia',cat:'da_guerra',danno:[1,8],dannoTipo:'contundente',stat:'FOR',proprieta:['versatile'],
  tratto:{n:'Ammacca',t:'Una volta per turno chi colpisci perde 1 di Classe Armatura per tutto lo scontro, fino a 2.',fx:[{fa:'ammacca',n:2}]}},
 mazzafrusto:{id:'mazzafrusto',nome:'Mazzafrusto',tipo:'mischia',cat:'da_guerra',danno:[1,8],dannoTipo:'contundente',stat:'FOR',proprieta:[],
  tratto:{n:'La catena torna',t:'Il primo attacco che sbagli in ogni scontro si ritira da solo.',fx:[{fa:'ritira',ogni:'scontro'}]}},
 tridente:{id:'tridente',nome:'Tridente',tipo:'mischia',cat:'da_guerra',danno:[1,8],dannoTipo:'perforante',stat:'FOR',proprieta:['lancio','versatile'],gittata:[4,12],
  tratto:{n:'Inchioda',t:'Una volta per turno chi colpisci non può muoversi nel suo prossimo turno, se non è grande.',fx:[{fa:'rallenta',n:99}]}},
 spadone:{id:'spadone',nome:'Spadone',tipo:'mischia',cat:'da_guerra',danno:[2,6],dannoTipo:'tagliente',stat:'FOR',proprieta:['pesante','due_mani'],
  tratto:{n:'Anche di striscio',t:'Quando manchi fai comunque un po’ di danni: quanto la tua Forza.',fx:[{fa:'striscio'}]}},
 ascia_bipenne:{id:'ascia_bipenne',nome:'Ascia bipenne',tipo:'mischia',cat:'da_guerra',danno:[1,12],dannoTipo:'tagliente',stat:'FOR',proprieta:['pesante','due_mani'],
  tratto:{n:'Giro largo',t:'Ogni colpo a segno ferisce anche un altro nemico accanto al bersaglio.',fx:[{fa:'rimbalzo',n:1}]}},
 maglio:{id:'maglio',nome:'Maglio',tipo:'mischia',cat:'da_guerra',danno:[2,6],dannoTipo:'contundente',stat:'FOR',proprieta:['pesante','due_mani'],prezzo:55,
  tratto:{n:'Trema la terra',t:'Una volta per turno chi colpisci cade a terra, se non resiste con la Forza.',fx:[{fa:'atterra_ts'}]}},
 alabarda:{id:'alabarda',nome:'Alabarda',tipo:'mischia',cat:'da_guerra',danno:[1,10],dannoTipo:'tagliente',stat:'FOR',proprieta:['pesante','due_mani','portata'],prezzo:50,
  tratto:{n:'Tieni la linea',t:'Arriva a 2 caselle. Una volta per turno chi colpisci indietreggia di una casella.',fx:[{fa:'spinge'}]}},
 falce_guerra:{id:'falce_guerra',nome:'Falce da guerra',tipo:'mischia',cat:'da_guerra',danno:[1,10],dannoTipo:'tagliente',stat:'FOR',proprieta:['pesante','due_mani','portata'],prezzo:55,
  tratto:{n:'Raccolto',t:'Arriva a 2 caselle. Una volta a scontro, quando abbatti un nemico nel tuo turno puoi agire ancora.',fx:[{fa:'ancora'}]}},
 picca:{id:'picca',nome:'Picca',tipo:'mischia',cat:'da_guerra',danno:[1,10],dannoTipo:'perforante',stat:'FOR',proprieta:['pesante','due_mani','portata'],prezzo:45,
  tratto:{n:'Contro i grossi',t:'Arriva a 2 caselle. 1 dado da 6 di Sangue in più a capi e nemici grandi.',fx:[D(6,'grande')]}},
 balestra_mano:{id:'balestra_mano',nome:'Balestra a mano',tipo:'distanza',cat:'da_guerra',danno:[1,6],dannoTipo:'perforante',stat:'DES',proprieta:['leggera','ricarica'],gittata:[8,32],
  tratto:{n:'A bruciapelo',t:'Tiri senza svantaggio anche con un nemico accanto o da molto lontano.',fx:[{fa:'tiro_pulito'}]}},
 arco_lungo:{id:'arco_lungo',nome:'Arco lungo',tipo:'distanza',cat:'da_guerra',danno:[1,8],dannoTipo:'perforante',stat:'DES',proprieta:['pesante','due_mani','munizioni'],gittata:[30,120],
  tratto:{n:'Da lontano',t:'1 dado da 4 di Sangue in più a chi è ad almeno 4 caselle da te.',fx:[D(4,'lontano')]}},
 arco_composito:{id:'arco_composito',nome:'Arco composito',tipo:'distanza',cat:'da_guerra',danno:[1,8],dannoTipo:'perforante',stat:'FOR',proprieta:['pesante','due_mani','munizioni'],gittata:[20,80],prezzo:50,
  tratto:{n:'Braccia forti',t:'Usa la Forza invece della Destrezza. +2 per colpire chi ha Classe Armatura 15 o più.',fx:[{fa:'fora',n:2}]}},
 balestra_pesante:{id:'balestra_pesante',nome:'Balestra pesante',tipo:'distanza',cat:'da_guerra',danno:[1,10],dannoTipo:'perforante',stat:'DES',proprieta:['pesante','due_mani','ricarica'],gittata:[20,80],
  tratto:{n:'Ti sbalza via',t:'Una volta per turno chi colpisci indietreggia di una casella.',fx:[{fa:'spinge'}]}}
};

const ARMATURE={
 farsetto_argano:{id:'farsetto_argano',nome:'Farsetto dell’argano',caBase:11,maxDes:null,tipo:'leggera',
  tratto:{pregio:'Le corde cucite sul petto frenano i proiettili. +1 alla Classe Armatura contro attacchi a distanza.',difetto:'Le lame recidono le corde. −1 alla Classe Armatura contro i tagli.',fx:[{fa:'ca_se',se:'lontano',n:1},{fa:'ca_se',se:'tagliente',n:-1}]}},
 maglia_fonditore:{id:'maglia_fonditore',nome:'Maglia del fonditore',caBase:14,maxDes:2,tipo:'media',
  tratto:{pregio:'Le placche curve assorbono gli urti. +1 alla Classe Armatura contro i colpi contundenti.',difetto:'Le punte trovano le giunture. −1 alla Classe Armatura contro i colpi di punta.',fx:[{fa:'ca_se',se:'contundente',n:1},{fa:'ca_se',se:'perforante',n:-1}]}},
 guscio_pozzo:{id:'guscio_pozzo',nome:'Guscio del pozzo',caBase:17,maxDes:0,tipo:'pesante',
  tratto:{pregio:'Il pettorale regge la carica. +1 alla Classe Armatura contro i colpi di punta.',difetto:'La visiera ti rallenta. −2 per decidere chi comincia.',fx:[{fa:'ca_se',se:'perforante',n:1},{fa:'iniziativa',n:-2}]}},

 giubba_scolo:{id:'giubba_scolo',nome:'Giubba dello scolo',caBase:12,maxDes:1,tipo:'leggera',
  tratto:{pregio:'La fodera attutisce gli urti. +1 alla Classe Armatura contro i colpi contundenti.',difetto:'Le punte passano fra le cuciture. −1 alla Classe Armatura contro i colpi di punta.',fx:[{fa:'ca_se',se:'contundente',n:1},{fa:'ca_se',se:'perforante',n:-1}]}},
 brigantina:{id:'brigantina',nome:'Brigantina dei ganci',caBase:15,maxDes:1,tipo:'media',
  tratto:{pregio:'Le placche deviano le lame. +1 alla Classe Armatura contro i tagli.',difetto:'I ganci rallentano i movimenti. Un passo in meno.',fx:[{fa:'ca_se',se:'tagliente',n:1},{fa:'vel',n:-1}]}},
 armatura_cuoio:{id:'armatura_cuoio',nome:'Armatura di cuoio',caBase:11,maxDes:null,tipo:'leggera',
  tratto:{pregio:'Non pesa niente: +2 per decidere chi comincia.',difetto:'Una freccia la passa: −1 alla Classe Armatura contro chi attacca da lontano.',fx:[{fa:'iniziativa',n:2},{fa:'ca_se',se:'lontano',n:-1}]}},
 cuoio_borchiato:{id:'cuoio_borchiato',nome:'Cuoio borchiato',caBase:12,maxDes:null,tipo:'leggera',
  tratto:{pregio:'Sei più svelto: un passo in più nel tuo turno.',difetto:'Con due nemici o più accanto, i fianchi restano scoperti: −1 alla Classe Armatura.',fx:[{fa:'vel',n:1},{fa:'accerchiato'}]}},
 giaco_maglia:{id:'giaco_maglia',nome:'Giaco di maglia',caBase:13,maxDes:2,tipo:'media',
  tratto:{pregio:'Le lame ci scivolano sopra: +1 alla Classe Armatura contro i tagli.',difetto:'Le punte entrano fra gli anelli: −1 alla Classe Armatura contro i colpi di punta.',fx:[{fa:'ca_se',se:'tagliente',n:1},{fa:'ca_se',se:'perforante',n:-1}]}},
 corazza_scaglie:{id:'corazza_scaglie',nome:'Corazza a scaglie',caBase:14,maxDes:2,tipo:'media',
  tratto:{pregio:'Le punte scivolano da una scaglia all\'altra: +1 alla Classe Armatura contro i colpi di punta.',difetto:'Tintinna a ogni passo: −2 per decidere chi comincia.',fx:[{fa:'ca_se',se:'perforante',n:1},{fa:'iniziativa',n:-2}]}},
 corazza_piastre:{id:'corazza_piastre',nome:'Corazza di piastre',caBase:14,maxDes:2,tipo:'media',
  tratto:{pregio:'Un nemico solo te lo trovi sempre davanti: +1 alla Classe Armatura finché ne hai accanto uno soltanto.',difetto:'Braccia e fianchi sono nudi: con due nemici o più accanto, −1 alla Classe Armatura.',fx:[{fa:'ca_se',se:'uno',n:1},{fa:'accerchiato'}]}},
 mezza_piastra:{id:'mezza_piastra',nome:'Mezza piastra',caBase:15,maxDes:2,tipo:'media',
  tratto:{pregio:'La spalla grande chiude la fila: +1 alla Classe Armatura con un compagno accanto.',difetto:'Pende tutta da una parte: un passo in meno.',fx:[{fa:'spalla',n:1},{fa:'vel',n:-1}]}},
 cotta_maglia:{id:'cotta_maglia',nome:'Cotta di maglia',caBase:16,maxDes:0,tipo:'pesante',
  tratto:{pregio:'Fai da muro: i compagni accanto a te hanno +1 alla Classe Armatura.',difetto:'Sono venti chili di ferro sulle spalle: −2 per decidere chi comincia.',fx:[{fa:'guardia',n:1},{fa:'iniziativa',n:-2}]}},
 corazza_strisce:{id:'corazza_strisce',nome:'Corazza a strisce',caBase:17,maxDes:0,tipo:'pesante',
  tratto:{pregio:'Le bande spezzano le botte: +1 alla Classe Armatura contro mazze, pugni e colpi pesanti.',difetto:'È rigida: un passo in meno.',fx:[{fa:'ca_se',se:'contundente',n:1},{fa:'vel',n:-1}]}},
 armatura_piastre:{id:'armatura_piastre',nome:'Armatura a piastre',caBase:18,maxDes:0,tipo:'pesante',
  tratto:{pregio:'Il primo colpo che ricevi in ogni scontro toglie metà Sangue.',difetto:'Pesa: un passo in meno, e −2 per decidere chi comincia.',fx:[{fa:'dimezza'},{fa:'vel',n:-1},{fa:'iniziativa',n:-2}]}},
 scudo:{id:'scudo',nome:'Scudo',caBase:2,maxDes:null,tipo:'scudo'}
};

const INCANTESIMI={
 segugio_cenere:{"id":"segugio_cenere","nome":"Segugio di cenere","livello":1,"scuola":"Evocazione","tempo":"azione","gittata":4,"concentrazione":false,"classi":["ranger","druido","warlock"],"tipo":"evocazione","desc":"Un segugio veloce raggiunge i nemici lontani. Morso da 1d4 + 1. Scegli una casella libera. Agisce da solo per tre giri o finché resti in piedi. Un solo richiamo attivo.","evocato":{"ca":12,"hp":6,"vel":9,"attacchi":[{"id":"segugio_cenere","nome":"Morso","danno":[1,4,1],"tipo":"perforante"}],"ruolo":null}},
 vedetta_sale:{"id":"vedetta_sale","nome":"Vedetta di sale","livello":2,"scuola":"Evocazione","tempo":"azione","gittata":4,"concentrazione":false,"classi":["mago","stregone","bardo"],"tipo":"evocazione","desc":"Un arciere fragile tira da sei caselle, fino a dodici con svantaggio. Freccia da 1d6. Scegli una casella libera. Agisce da solo per tre giri o finché resti in piedi. Un solo richiamo attivo.","evocato":{"ca":11,"hp":5,"vel":4,"attacchi":[{"id":"vedetta_sale","nome":"Freccia di sale","danno":[1,6,0],"tipo":"perforante","gittata":[6,12]}],"ruolo":"artigliere"}},
 guscio_ferro:{"id":"guscio_ferro","nome":"Guscio di ferro","livello":3,"scuola":"Evocazione","tempo":"azione","gittata":4,"concentrazione":false,"classi":["paladino","chierico","mago"],"tipo":"evocazione","desc":"Un custode lento con Armatura 17 blocca un passaggio. Pugno da 1d6 + 1. Scegli una casella libera. Agisce da solo per tre giri o finché resti in piedi. Un solo richiamo attivo.","evocato":{"ca":17,"hp":17,"vel":3,"attacchi":[{"id":"guscio_ferro","nome":"Pugno","danno":[1,6,1],"tipo":"contundente"}],"ruolo":null}},
 bende_luce:{"id":"bende_luce","nome":"Bende di luce","livello":2,"scuola":"Abiurazione","tempo":"azione","gittata":2,"concentrazione":false,"classi":["chierico","ranger","druido"],"tipo":"cura","desc":"Curi 2d4 Vita e rimuovi il veleno a due caselle.","cura":[2,4],"rimuoveCond":["avvelenato"]},
 patto_ferita:{"id":"patto_ferita","nome":"Patto della ferita","livello":1,"scuola":"Necromanzia","tempo":"bonus","gittata":4,"concentrazione":false,"classi":["warlock","bardo","paladino"],"tipo":"cura","desc":"Spendi anche 3 Eco per curare 1d6 Vita come azione bonus.","paga":{"eco":3},"cura":[1,6]},
 coro_argano:{"id":"coro_argano","nome":"Coro degli argani","livello":3,"scuola":"Ammaliamento","tempo":"azione","gittata":3,"concentrazione":false,"classi":["bardo","paladino","chierico"],"tipo":"cura","desc":"Tu e gli alleati entro tre caselle recuperate 2d6 Vita e superate la paura. Fino a sei bersagli.","cura":[2,6],"tutti":true,"rimuoveCond":["spaventato"]},
 sale_occhi:{"id":"sale_occhi","nome":"Sale negli occhi","livello":1,"scuola":"Illusione","tempo":"azione","gittata":3,"concentrazione":true,"classi":["bardo","mago","stregone"],"tipo":"ts","desc":"Accechi un nemico vicino se fallisce il tiro di Costituzione. Ritenta a fine turno.","ts":"COS","condizione":"accecato"},
 presa_radici:{"id":"presa_radici","nome":"Presa delle radici","livello":2,"scuola":"Evocazione","tempo":"azione","gittata":6,"concentrazione":true,"classi":["ranger","druido"],"tipo":"ts","desc":"Infliggi 2d6 danni perforanti e trattieni il bersaglio. Un tiro di Forza riuscito dimezza i danni e lo libera.","ts":"FOR","danno":[2,6],"dannoTipo":"perforante","condizione":"trattenuto"},
 scheggia_fonda:{"id":"scheggia_fonda","nome":"Scheggia del fondo","livello":2,"scuola":"Invocazione","tempo":"azione","gittata":10,"concentrazione":false,"classi":["mago","stregone","warlock"],"tipo":"attacco","desc":"Due schegge da 2d4 danni da freddo ciascuna. Ogni scheggia richiede un tiro per colpire.","danno":[2,4],"dannoTipo":"freddo","raggi":2},
 debito_ossa:{"id":"debito_ossa","nome":"Debito delle ossa","livello":3,"scuola":"Necromanzia","tempo":"azione","gittata":5,"concentrazione":false,"classi":["warlock","stregone","chierico"],"tipo":"automatico","desc":"Sacrifichi 4 Vita. Infliggi 4d6 danni necrotici senza tiro per colpire.","danno":[4,6],"dannoTipo":"necrotico","paga":{"vita":4}},
 manto_quiete:{"id":"manto_quiete","nome":"Manto di quiete","livello":1,"scuola":"Abiurazione","tempo":"azione","gittata":3,"concentrazione":false,"classi":["bardo","paladino","druido"],"tipo":"buff","desc":"Conferisci 4 Vita temporanea a un alleato. Ogni livello di slot aggiunge 4 al totale. Vale la protezione più alta.","pfTemp":4},
 fiato_forgia:{"id":"fiato_forgia","nome":"Fiato della forgia","livello":4,"scuola":"Invocazione","tempo":"azione","gittata":3,"concentrazione":false,"classi":["mago","druido","stregone"],"tipo":"ts","desc":"Un cono di tre caselle infligge 7d6 danni da fuoco. Destrezza dimezza. Attenzione agli alleati.","danno":[7,6],"dannoTipo":"fuoco","area":"cono","ts":"DES"},
 filo_vitale:{id:'filo_vitale',nome:'Filo vitale',livello:1,scuola:'Abiurazione',tempo:'azione',gittata:6,concentrazione:false,classi:['ranger','paladino','chierico','druido'],tipo:'cura',cura:[2,6],aggMod:true,desc:'Ricuci a distanza una ferita. Recuperi 2d6 + il bonus da incantatore in Vita.'},
 ago_sale:{id:'ago_sale',nome:'Ago di sale',livello:0,scuola:'Invocazione',tempo:'azione',gittata:12,concentrazione:false,classi:['druido','stregone','mago'],tipo:'attacco',danno:[1,8],dannoTipo:'perforante',scalaCantrip:true,desc:'Una scheggia di sale infligge 1d8 danni perforanti.'},
 rintocco:{id:'rintocco',nome:'Rintocco cavo',livello:1,scuola:'Invocazione',tempo:'azione',gittata:8,concentrazione:false,classi:['bardo','warlock','mago'],tipo:'attacco',danno:[3,8],dannoTipo:'tuono',desc:'Una campana invisibile infligge 3d8 danni da tuono.'},
 // Livello 0 — Trucchetti
 luce:{id:'luce',nome:'Luce',livello:0,scuola:'Invocazione',tempo:'azione',gittata:1,concentrazione:false,classi:['chierico','mago','stregone','bardo'],tipo:'utilita',desc:'Tu o un compagno accanto fate luce per tutto lo scontro: si vede molto più lontano nel buio.'},
 dardo_fuoco:{id:'dardo_fuoco',nome:'Dardo di Fuoco',livello:0,scuola:'Invocazione',tempo:'azione',gittata:24,concentrazione:false,classi:['mago','stregone'],tipo:'attacco',danno:[1,10],dannoTipo:'fuoco',scalaCantrip:true,desc:'Attacco magico a distanza: 1 dado da 10 di danni da fuoco.'},
 deflagrazione_occulta:{id:'deflagrazione_occulta',nome:'Deflagrazione Occulta',livello:0,scuola:'Invocazione',tempo:'azione',gittata:24,concentrazione:false,classi:['warlock'],tipo:'attacco',danno:[1,10],dannoTipo:'forza',scalaRaggi:true,desc:'Raggio di forza: 1 dado da 10 di danni (più raggi ai livelli 5 e 11).'},
 fiamma_sacra:{id:'fiamma_sacra',nome:'Fiamma Sacra',livello:0,scuola:'Invocazione',tempo:'azione',gittata:12,concentrazione:false,classi:['chierico'],tipo:'ts',ts:'DES',danno:[1,8],dannoTipo:'radioso',scalaCantrip:true,desc:'Il bersaglio resiste con la Destrezza o subisce 1 dado da 8 di danni radiosi (ripararsi non serve).'},
 mano_magica:{id:'mano_magica',nome:'Mano Magica',livello:0,scuola:'Evocazione',tempo:'azione',gittata:6,concentrazione:false,classi:['mago','stregone','warlock','bardo'],tipo:'utilita',desc:'Una mano spettrale usa per te un oggetto della stanza fino a 6 caselle da te, senza andarci accanto.'},
 raggio_gelo:{id:'raggio_gelo',nome:'Raggio di Gelo',livello:0,scuola:'Invocazione',tempo:'azione',gittata:12,concentrazione:false,classi:['mago','stregone'],tipo:'attacco',danno:[1,8],dannoTipo:'freddo',scalaCantrip:true,desc:'1 dado da 8 di danni da freddo e il bersaglio si muove 3 m in meno.'},
 beffa_crudele:{id:'beffa_crudele',nome:'Beffa Crudele',livello:0,scuola:'Ammaliamento',tempo:'azione',gittata:12,concentrazione:false,classi:['bardo'],tipo:'ts',ts:'SAG',danno:[1,6],dannoTipo:'psichico',scalaCantrip:true,desc:'Il bersaglio resiste con la Saggezza o subisce 1 dado da 6 di danni psichici e Svantaggio al suo prossimo attacco.'},
 tocco_gelido:{id:'tocco_gelido',nome:'Tocco Gelido',livello:0,scuola:'Necromanzia',tempo:'azione',gittata:1,concentrazione:false,classi:['mago','stregone','warlock'],tipo:'attacco',danno:[1,10],dannoTipo:'necrotico',scalaCantrip:true,desc:'1 dado da 10 di danni necrotici; il bersaglio non può essere curato fino al tuo prossimo turno.'},
 guida:{id:'guida',nome:'Guida',livello:0,scuola:'Divinazione',tempo:'azione',gittata:1,concentrazione:true,classi:['chierico','druido'],tipo:'buff',condizione:'guidato',desc:'Un alleato aggiunge 1 dado da 4 a una prova di abilità.'},
 stabilizzare:{id:'stabilizzare',nome:'Stabilizzare',livello:0,scuola:'Necromanzia',tempo:'azione',gittata:1,concentrazione:false,classi:['chierico','druido'],tipo:'cura',desc:'Stabilizza una creatura a 0 di Vita, senza tiri.'},

 // Livello 1
 cura_ferite:{id:'cura_ferite',nome:'Cura Ferite',livello:1,scuola:'Abiurazione',tempo:'azione',gittata:1,concentrazione:false,classi:['chierico','paladino','ranger','bardo','druido'],tipo:'cura',cura:[2,8],aggMod:true,desc:'Un alleato accanto a te recupera 2 dadi da 8 + il tuo bonus da incantatore in Vita.'},
 parola_guaritrice:{id:'parola_guaritrice',nome:'Parola Guaritrice',livello:1,scuola:'Abiurazione',tempo:'bonus',gittata:12,concentrazione:false,classi:['chierico','bardo','druido'],tipo:'cura',cura:[2,4],aggMod:true,desc:'Azione Bonus: un alleato a distanza recupera 2 dadi da 4 + il tuo bonus da incantatore in Vita.'},
 benedizione:{id:'benedizione',nome:'Benedizione',livello:1,scuola:'Ammaliamento',tempo:'azione',gittata:6,concentrazione:true,classi:['chierico','paladino'],tipo:'buff',condizione:'benedetto',bersagli:3,desc:'Fino a 3 alleati aggiungono 1 dado da 4 ai tiri per colpire e ai tiri per resistere.'},
 scudo:{id:'scudo',nome:'Scudo',livello:1,scuola:'Abiurazione',tempo:'reazione',gittata:0,concentrazione:false,classi:['mago','stregone'],tipo:'reazione',bonusCa:5,desc:'Reazione: +5 alla tua Classe Armatura fino al tuo prossimo turno.'},
 dardo_incantato:{id:'dardo_incantato',nome:'Dardo Incantato',livello:1,scuola:'Invocazione',tempo:'azione',gittata:24,concentrazione:false,classi:['mago','stregone'],tipo:'automatico',danno:[3,4],bonus:3,dannoTipo:'forza',desc:'3 dardi che colpiscono sempre (1 dado da 4 + 1 ciascuno).'},
 sonno:{id:'sonno',nome:'Sonno',livello:1,scuola:'Ammaliamento',tempo:'azione',gittata:12,concentrazione:true,classi:['mago','stregone','bardo'],tipo:'ts',ts:'SAG',condizione:'privo_di_sensi',desc:'Addormenta le creature in un’area (chi resiste con la Saggezza resta sveglio).'},
 mani_brucianti:{id:'mani_brucianti',nome:'Mani Brucianti',livello:1,scuola:'Invocazione',tempo:'azione',gittata:3,concentrazione:false,classi:['mago','stregone'],tipo:'ts',ts:'DES',danno:[3,6],dannoTipo:'fuoco',area:'cono',desc:'Cono di fuoco: 3 dadi da 6 di danni (metà a chi resiste con la Destrezza).'},
 onda_tonante:{id:'onda_tonante',nome:'Onda Tonante',livello:1,scuola:'Invocazione',tempo:'azione',gittata:3,concentrazione:false,classi:['mago','stregone','bardo','druido'],tipo:'ts',ts:'COS',danno:[2,8],dannoTipo:'tuono',area:'cubo',desc:'2 dadi da 8 di danni da tuono e spinge via di 3 m (metà danni a chi resiste con la Costituzione).'},
 sortilegio:{id:'sortilegio',nome:'Sortilegio',livello:1,scuola:'Ammaliamento',tempo:'bonus',gittata:18,concentrazione:true,classi:['warlock'],tipo:'debuff',dannoExtra:[1,6],desc:'Azione Bonus: i tuoi colpi sul bersaglio fanno +1 dado da 6 di danni necrotici.'},
 marchio_cacciatore:{id:'marchio_cacciatore',nome:'Marchio del Cacciatore',livello:1,scuola:'Divinazione',tempo:'bonus',gittata:18,concentrazione:true,classi:['ranger'],tipo:'debuff',dannoExtra:[1,6],desc:'Azione Bonus: i tuoi attacchi d’arma sul bersaglio fanno +1 dado da 6 di danni.'},
 armatura_agathys:{id:'armatura_agathys',nome:'Armatura di Agathys',livello:1,scuola:'Abiurazione',tempo:'azione',gittata:0,concentrazione:false,classi:['warlock'],tipo:'buff',pfTemp:5,dannoRiflesso:5,desc:'5 di Vita temporanea; chi ti colpisce in mischia subisce 5 danni da freddo.'},
 individuazione_magico:{id:'individuazione_magico',nome:'Individuazione del Magico',livello:1,scuola:'Divinazione',tempo:'azione',gittata:6,concentrazione:true,classi:['mago','stregone','chierico','paladino','ranger','bardo','druido'],tipo:'utilita',desc:'Fuori dagli scontri senti la magia attorno a te: +2 alle prove di Arcano, Indagare e Religione. Non si lancia e non costa niente.'},

 // Livello 2
 passo_velato:{id:'passo_velato',nome:'Passo Velato',livello:2,scuola:'Evocazione',tempo:'bonus',gittata:6,concentrazione:false,classi:['mago','stregone','warlock'],tipo:'utilita',desc:'Azione Bonus: teletrasporto fino a 6 quadretti in uno spazio visibile.'},
 ristorare_inferiore:{id:'ristorare_inferiore',nome:'Ristorare Inferiore',livello:2,scuola:'Abiurazione',tempo:'bonus',gittata:1,concentrazione:false,classi:['chierico','paladino','ranger','bardo','druido'],tipo:'cura',rimuoveCond:['accecato','assordato','paralizzato','avvelenato'],desc:'Termina accecato, assordato, paralizzato o avvelenato.'},
 blocca_persone:{id:'blocca_persone',nome:'Blocca Persone',livello:2,scuola:'Ammaliamento',tempo:'azione',gittata:12,concentrazione:true,classi:['mago','stregone','warlock','chierico','bardo','druido'],tipo:'ts',ts:'SAG',condizione:'paralizzato',desc:'Paralizza un umanoide; ogni turno può resistere con la Saggezza per liberarsi.'},
 raggio_rovente:{id:'raggio_rovente',nome:'Raggio Rovente',livello:2,scuola:'Invocazione',tempo:'azione',gittata:24,concentrazione:false,classi:['mago','stregone'],tipo:'attacco',danno:[2,6],raggi:3,dannoTipo:'fuoco',desc:'3 raggi di fuoco; ogni raggio che colpisce fa 2 dadi da 6 di danni.'},
 invisibilita:{id:'invisibilita',nome:'Invisibilità',livello:2,scuola:'Illusione',tempo:'azione',gittata:1,concentrazione:true,classi:['mago','stregone','warlock','bardo'],tipo:'buff',condizione:'invisibile',desc:'Il bersaglio diventa Invisibile finché non attacca o lancia incantesimi.'},
 arma_spirituale:{id:'arma_spirituale',nome:'Arma Spirituale',livello:2,scuola:'Invocazione',tempo:'bonus',gittata:12,concentrazione:true,classi:['chierico'],tipo:'attacco',danno:[1,8],aggMod:true,dannoTipo:'forza',desc:'Evoca un’arma spettrale che attacca come Azione Bonus (1 dado da 8 + bonus di Saggezza).'},
 silenzio:{id:'silenzio',nome:'Silenzio',livello:2,scuola:'Illusione',tempo:'azione',gittata:24,concentrazione:true,classi:['chierico','ranger','bardo'],tipo:'controllo',desc:'Il colpo che un capo sta preparando si spegne, senza tiri. Finché resti concentrato non ne prepara altri; alla fine di ogni suo turno può liberarsi con la Saggezza.'},
 calmare_emozioni:{id:'calmare_emozioni',nome:'Calmare Emozioni',livello:2,scuola:'Ammaliamento',tempo:'azione',gittata:12,concentrazione:true,classi:['chierico','bardo'],tipo:'cura',sospendeFollia:true,desc:'Sospende Follia Breve/Lunga, Affascinato e Spaventato sugli alleati nell’area.'},

 // Livello 3
 palla_fuoco:{id:'palla_fuoco',nome:'Palla di Fuoco',livello:3,scuola:'Invocazione',tempo:'azione',gittata:30,concentrazione:false,classi:['mago','stregone'],tipo:'ts',ts:'DES',danno:[8,6],dannoTipo:'fuoco',area:'sfera',desc:'Esplosione in un raggio di 6 m: 8 dadi da 6 di danni da fuoco (metà a chi resiste con la Destrezza).'},
 controincantesimo:{id:'controincantesimo',nome:'Controincantesimo',livello:3,scuola:'Abiurazione',tempo:'reazione',gittata:12,concentrazione:false,classi:['mago','stregone','warlock'],tipo:'reazione',desc:'Reazione: interrompe un incantesimo nemico in corso.'},
 rinascita:{id:'rinascita',nome:'Rinascita',livello:3,scuola:'Necromanzia',tempo:'azione',gittata:1,concentrazione:false,classi:['chierico','paladino','druido','ranger'],tipo:'cura',desc:'Un compagno morto in questo scontro, accanto a te, torna in piedi con 1 di Vita.'},
 spiriti_guardiani:{id:'spiriti_guardiani',nome:'Spiriti Guardiani',livello:3,scuola:'Evocazione',tempo:'azione',gittata:3,concentrazione:true,classi:['chierico'],tipo:'ts',ts:'SAG',danno:[3,8],dannoTipo:'radioso',area:'aura',desc:'Aura entro 3 m: 3 dadi da 8 di danni radiosi o necrotici e velocità dimezzata.'},
 dissolvi_magie:{id:'dissolvi_magie',nome:'Dissolvi Magie',livello:3,scuola:'Abiurazione',tempo:'azione',gittata:24,concentrazione:false,classi:['mago','stregone','warlock','chierico','paladino','bardo','druido'],tipo:'utilita',desc:'Termina effetti magici e maledizioni sul bersaglio.'},
 velocita:{id:'velocita',nome:'Velocità',livello:3,scuola:'Trasmutazione',tempo:'azione',gittata:6,concentrazione:true,classi:['mago','stregone'],tipo:'buff',condizione:'velocizzato',desc:'Velocità raddoppiata, +2 alla Classe Armatura, Vantaggio ai tiri di Destrezza per resistere e 1 azione in più.'},

 // Magie che agiscono sul luogo (segni5e.js): restano per terra, e alcune chiedono anche Vita o Eco
 cenere_viva:{id:'cenere_viva',nome:'Cenere Viva',livello:1,scuola:'Invocazione',tempo:'azione',gittata:8,concentrazione:false,classi:['mago','stregone','warlock'],tipo:'luogo',danno:[2,6],dannoTipo:'fuoco',desc:'Cinque caselle prendono fuoco per 3 giri: 2 dadi da 6 a chi c\'è sopra, metà se resiste con la Destrezza. Poi brucia chi ci passa o ci resta, anche i tuoi. Nei luoghi a stanze il fuoco si allarga.'},
 luce_che_ricorda:{id:'luce_che_ricorda',nome:'Luce che Ricorda',livello:1,scuola:'Divinazione',tempo:'azione',gittata:8,concentrazione:false,classi:['chierico','bardo','mago','paladino'],tipo:'luogo',paga:{eco:3},desc:'Costa anche 3 di Eco. Un quadrato di luce per 2 giri: chi colpisce un nemico lì dentro ha vantaggio. Nei luoghi a stanze riaccende il buio e mostra un punto dove cercare.'},
 terra_che_beve:{id:'terra_che_beve',nome:'Terra che Beve',livello:1,scuola:'Necromanzia',tempo:'azione',gittata:6,concentrazione:false,classi:['warlock','druido','stregone'],tipo:'luogo',paga:{vita:3},desc:'Costa anche 3 di Vita. Un quadrato di terra per 3 giri: i passi costano il doppio, e metà del Sangue che i nemici perdono lì dentro ti cura, fino al tuo livello + 3 a giro.'},
 pietre_in_piedi:{id:'pietre_in_piedi',nome:'Pietre in Piedi',livello:2,scuola:'Evocazione',tempo:'azione',gittata:8,concentrazione:false,classi:['druido','mago','chierico','ranger'],tipo:'luogo',desc:'Tre pietre salgono dal pavimento, di traverso davanti a te, per 2 giri: non si passa e non si vede attraverso. Se le chiami su una porta aperta, la chiudono.'},

 // Livelli 4-6
 porta_dimensionale:{id:'porta_dimensionale',nome:'Porta Dimensionale',livello:4,scuola:'Evocazione',tempo:'azione',gittata:100,concentrazione:false,classi:['mago','stregone','warlock','bardo'],tipo:'utilita',desc:'Teletrasporta te e un alleato adiacente in un punto noto o visibile.'},
 muro_fuoco:{id:'muro_fuoco',nome:'Muro di Fuoco',livello:4,scuola:'Invocazione',tempo:'azione',gittata:24,concentrazione:true,classi:['mago','stregone','druido'],tipo:'ts',ts:'DES',danno:[5,8],dannoTipo:'fuoco',area:'muro',desc:'Barriera ardente: 5 dadi da 8 di danni da fuoco a chi la attraversa o ci resta vicino.'},
 ristorare_superiore:{id:'ristorare_superiore',nome:'Ristorare Superiore',livello:5,scuola:'Abiurazione',tempo:'azione',gittata:1,concentrazione:false,classi:['chierico','bardo','druido'],tipo:'cura',curaFollia:true,desc:'Cura Follia Lunga/Indefinita, riduce 1 Sfinimento e termina maledizioni.'},
 cura_ferite_massa:{id:'cura_ferite_massa',nome:'Cura Ferite di Massa',livello:5,scuola:'Abiurazione',tempo:'azione',gittata:12,concentrazione:false,classi:['chierico','bardo','druido'],tipo:'cura',cura:[5,8],aggMod:true,tutti:true,desc:'Fino a 6 alleati recuperano 5 dadi da 8 + il tuo bonus da incantatore in Vita.'},
 disintegrazione:{id:'disintegrazione',nome:'Disintegrazione',livello:6,scuola:'Trasmutazione',tempo:'azione',gittata:12,concentrazione:false,classi:['mago','stregone'],tipo:'ts',ts:'DES',danno:[10,6],bonus:40,dannoTipo:'forza',desc:'Il bersaglio resiste con la Destrezza o subisce 10 dadi da 6 + 40 danni da forza; se la sua Vita arriva a 0 diventa polvere.'}
};

/* Dotazione di partenza, una sola per classe: la usano sia gli eroi pronti sia i personaggi creati a mano, così a parità di
   classe e razza partono identici (test/eroi-pari.test.js). Punteggi: 15-14-13-12-10-8 più i 3 punti delle regole 5.2, somma 75 per tutti.
   Una classe nuova deve avere qui la sua riga. */
const DOTAZIONE={
 guerriero:{stats:{FOR:16,DES:12,COS:16,INT:8,SAG:13,CAR:10},abilita:['atletica','percezione'],armi:['ascia_battaglia'],armatura:'cotta_maglia',scudo:true,incantesimi:[]},
 barbaro:{stats:{FOR:17,DES:14,COS:14,INT:8,SAG:12,CAR:10},abilita:['atletica','percezione'],armi:['ascia_battaglia'],armatura:'corazza_scaglie',scudo:true,incantesimi:[]},
 paladino:{stats:{FOR:17,DES:10,COS:14,INT:8,SAG:12,CAR:14},abilita:['atletica','persuasione'],armi:['spada_lunga'],armatura:'cotta_maglia',scudo:true,incantesimi:['cura_ferite','benedizione','individuazione_magico']},
 ladro:{stats:{FOR:8,DES:17,COS:14,INT:12,SAG:14,CAR:10},abilita:['furtivita','acrobazia','indagare','percezione'],armi:['stocco','arco_corto'],armatura:'armatura_cuoio',scudo:false,incantesimi:[]},
 ranger:{stats:{FOR:12,DES:17,COS:14,INT:10,SAG:14,CAR:8},abilita:['furtivita','percezione','sopravvivenza'],armi:['stocco','arco_lungo'],armatura:'corazza_scaglie',scudo:true,incantesimi:['cura_ferite','marchio_cacciatore','individuazione_magico']},
 monaco:{stats:{FOR:12,DES:17,COS:14,INT:10,SAG:14,CAR:8},abilita:['acrobazia','furtivita'],armi:['spada_corta'],armatura:null,scudo:false,incantesimi:[]},
 chierico:{stats:{FOR:14,DES:10,COS:14,INT:8,SAG:17,CAR:12},abilita:['medicina','religione'],armi:['mazza'],armatura:'corazza_scaglie',scudo:true,incantesimi:['fiamma_sacra','luce','cura_ferite','parola_guaritrice','benedizione']},
 druido:{stats:{FOR:10,DES:14,COS:14,INT:12,SAG:17,CAR:8},abilita:['natura','percezione'],armi:['pugnale'],armatura:'corazza_scaglie',scudo:true,incantesimi:['guida','stabilizzare','onda_tonante','cura_ferite','parola_guaritrice']},
 mago:{stats:{FOR:8,DES:14,COS:14,INT:17,SAG:12,CAR:10},abilita:['arcano','indagare'],armi:['bastone'],armatura:null,scudo:false,incantesimi:['dardo_fuoco','raggio_gelo','dardo_incantato','scudo','sonno']},
 stregone:{stats:{FOR:8,DES:14,COS:14,INT:10,SAG:12,CAR:17},abilita:['arcano','persuasione'],armi:['pugnale'],armatura:null,scudo:false,incantesimi:['dardo_fuoco','raggio_gelo','dardo_incantato','mani_brucianti','onda_tonante']},
 warlock:{stats:{FOR:8,DES:14,COS:14,INT:10,SAG:12,CAR:17},abilita:['inganno','intimidire'],armi:['pugnale'],armatura:'armatura_cuoio',scudo:false,incantesimi:['deflagrazione_occulta','tocco_gelido','sortilegio','armatura_agathys']},
 bardo:{stats:{FOR:8,DES:14,COS:14,INT:10,SAG:12,CAR:17},abilita:['persuasione','inganno','percezione'],armi:['stocco'],armatura:'armatura_cuoio',scudo:false,incantesimi:['beffa_crudele','luce','onda_tonante','cura_ferite','parola_guaritrice']},
 ecomante:{stats:{FOR:8,DES:14,COS:14,INT:12,SAG:17,CAR:10},abilita:['arcano','indagare'],armi:['pugnale'],armatura:'armatura_cuoio',scudo:false,incantesimi:[]}
};
const SOMMA_PARTENZA=75;

/* Gli eroi pronti sono solo una scelta già fatta: nome, razza, classe e paura. Il resto viene dalla dotazione della classe. */
const ARCHETIPI=[
 {id:'muro',nome:'Il Muro',ruolo:'Prima linea',difficolta:'Facile',razza:'nano',classe:'guerriero',semePaura:'buio_assoluto'},
 {id:'corda',nome:'La Corda',ruolo:'Guaritore / Supporto',difficolta:'Facile',razza:'umano',classe:'chierico',semePaura:'tradimento'},
 {id:'ombra',nome:"L'Ombra",ruolo:'Esploratore / Furtivo',difficolta:'Facile',razza:'halfling',classe:'ladro',semePaura:'spazi_stretti'},
 {id:'scintilla',nome:'La Scintilla',ruolo:'Incantatore / Controllo',difficolta:'Media',razza:'elfo',classe:'mago',semePaura:'campane'},
 {id:'segnato',nome:'Il Segnato',ruolo:'Danni a distanza',difficolta:'Media',razza:'tiefling',classe:'warlock',semePaura:'acqua_nera'}
];

const ECO_FOLLIA_BREVE=[
 {tiro:1,id:'paralisi_coro',nome:'Paralisi del Coro',desc:'Incapacitato per 1 round.'},
 {tiro:2,id:'sguardo_vuoto',nome:'Sguardo Vuoto',desc:'Svantaggio al prossimo attacco o prova.'},
 {tiro:3,id:'paranoia',nome:'Paranoia',desc:'Non accetta cure o Aiuto dagli alleati per 2 round.'},
 {tiro:4,id:'fuga',nome:'Fuga',desc:'Usa il movimento per allontanarsi dalla fonte di luce o dal nemico.'},
 {tiro:5,id:'riso_screziato',nome:'Riso Screziato',desc:'Impossibile nascondersi; i nemici ti puntano per primi.'},
 {tiro:6,id:'mano_tremante',nome:'Mano Tremante',desc:'Lascia cadere un oggetto o subisce -2 al prossimo tiro per colpire.'}
];

const ECO_FOLLIA_LUNGA=[
 {tiro:1,id:'voce_altrui',nome:'Voce Altrui',desc:'Svantaggio alle prove di Carisma finché non riposi ad Aldrenn.'},
 {tiro:2,id:'fame_lumite',nome:'Fame di Lumite',desc:'Se vedi lumite non raccolta, per ignorarla devi fare almeno 13 con un tiro di Saggezza.'},
 {tiro:3,id:'insonnia',nome:'Insonnia',desc:'Il prossimo Riposo Breve non ti ridà Eco.'},
 {tiro:4,id:'ombra_storta',nome:'Ombra Storta',desc:'Al primo giro del prossimo scontro vedi un alleato come un nemico (tiro di Saggezza: con almeno 12 lo eviti).'},
 {tiro:5,id:'pelle_cristallo',nome:'Pelle di Cristallo',desc:'+1 alla Classe Armatura, ma se subisci un critico prendi 1 dado da 4 di danni necrotici.'},
 {tiro:6,id:'eco_persistente',nome:'Voce Persistente',desc:'Ogni volta che il dado da 20 fa 1, perdi 3 Eco.'}
];

/* Background v2 (nomi dal file «Nomi scelti v2»). posizione = dove sta nella storia (Tono e storia). */
const BACKGROUND=[
 {id:'archivista',nome:"L'Archivista di Velmar",posizione:'complice',desc:'Ha catalogato i nomi dei morti senza chiedersi a cosa servissero.'},
 {id:'cacciatore',nome:'Il Cacciatore Ghorun',posizione:'complice',desc:'Ha dato la caccia a ciò che il Concilio gli indicava, senza domande.'},
 {id:'chirurgo',nome:'Il Chirurgo Sethis',posizione:'mercenario',desc:'Taglia, cuce e si fa pagare. Il resto non lo riguarda.'},
 {id:'esule',nome:"L'Esule Iluen",posizione:'profeta',desc:'Sente cose che gli altri non sentono, e non è certo che siano false.'},
 {id:'sangue',nome:'Il Sangue Morrel',posizione:'vittima',desc:'Una casata segnata: il sangue porta qualcosa che il Baratro vuole.'},
 {id:'predone',nome:'Il Predone Drakan',posizione:'mercenario',desc:'Vive di ciò che trova nei luoghi dove gli altri non vanno.'}
];

const SEMI_PAURA=[
 {id:'buio_assoluto',nome:'Buio assoluto',desc:'Il nero pieno oltre la portata della lumite ti blocca il respiro.'},
 {id:'spazi_stretti',nome:'Spazi stretti',desc:'Cunicoli e celle basse fanno premere la roccia sulle tempie.'},
 {id:'campane',nome:'Campane e suoni metallici',desc:'Ogni rintocco sotterraneo risuona come una chiamata funebre.'},
 {id:'sangue',nome:'Sangue e mutilazioni',desc:'La vista di ferite aperte e resti smembrati fa tremare le mani.'},
 {id:'acqua_nera',nome:'Acqua nera',desc:'Stagni immobili e gallerie allagate nascondono mani sotto il pelo.'},
 {id:'tradimento',nome:'Tradimento degli alleati',desc:'Temi sempre che qualcuno tagli la corda prima di risalire.'}
];

const STRATI_LUCE=[
 {strato:0,nome:'Haldrim',luce:'chiara'},
 {strato:1,nome:'Vessarak',luce:'chiara'},
 {strato:2,nome:'Corvenne',luce:'penombra'},
 {strato:3,nome:'Dolmor',luce:'penombra'},
 {strato:4,nome:'Ymrath',luce:'penombra'},
 {strato:5,nome:'Selvane',luce:'buio'},
 {strato:6,nome:'Noruun',luce:'buio'},
 {strato:7,nome:'Thessalor',luce:'buio'},
 {strato:8,nome:"L'Ergastolo",luce:'buio'},
 {strato:9,nome:'Aumeril',luce:'buio_eco'},
 {strato:10,nome:'Dhurgaal',luce:'buio_eco'},
 {strato:11,nome:'Il Baratro',luce:'buio_eco'}
];

const XP_LIVELLI=[0,300,900,2700,6500,14000,23000,34000,48000,64000,85000,100000,120000,140000,165000,195000,225000,265000,305000,355000];

/* Razza e classe seguono il genere scelto; chi qui non c'è (halfling, tiefling, dragonide, ranger, warlock, ecomante) non cambia. */
const FEMMINILI={
 umano:'Umana',nano:'Nana',elfo:'Elfa',orco:'Orchessa',gnomo:'Gnoma',mezzelfo:'Mezzelfa',ferrato:'Ferrata',lucertola:'Lucertola',
 guerriero:'Guerriera',barbaro:'Barbara',ladro:'Ladra',chierico:'Chierica',paladino:'Paladina',mago:'Maga',stregone:'Stregona',bardo:'Barda',druido:'Druida',monaco:'Monaca'
};
const nomeRazza=(id,genere)=>(genere==='f'&&FEMMINILI[id])||RAZZE[id]?.nome||id;
const nomeClasse=(id,genere)=>(genere==='f'&&FEMMINILI[id])||CLASSI[id]?.nome||id;

const SQ_DND5E={
 nomeRazza,nomeClasse,
 RAZZE,CLASSI,ABILITA,CONDIZIONI,EFFETTI_MAGICI,ARMI,ARMATURE,INCANTESIMI,
 DOTAZIONE,SOMMA_PARTENZA,ARCHETIPI,BACKGROUND,ECO_FOLLIA_BREVE,ECO_FOLLIA_LUNGA,SEMI_PAURA,STRATI_LUCE,XP_LIVELLI
};

if(typeof module!=='undefined')module.exports=SQ_DND5E;
else root.SQ_DND5E=SQ_DND5E;
})(typeof globalThis!=='undefined'?globalThis:this);
