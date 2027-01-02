(function(root){
 'use strict'
 const voci=[
  ['crepa','La scala dei nomi','Nella pietra la voce arriva prima del passo. Chi ha inciso la scala conosceva già i nomi di chi sarebbe sceso.',c=>!!c.crepa],
  ['grata','Il peso del ferro','Il rame dà il segnale, il ferro apre la via. Quello che sembra osso è un dente consumato dalla catena.',c=>c.viaHaldrim==='scolo'],
  ['alto','Sopra lo scolo','Sotto la polvere restano rettangoli chiari. Qui i feriti stendevano le bende ad asciugare.',c=>c.viaHaldrim==='alto'],
  ['aldous','Il passo di Aldous','Aldous batte due volte il tacco prima di attraversare una soglia. Aspetta che il fondo risponda.',c=>!!c.segni?.c03_aldous_con_voi],
  ['gatto','Impronte nella nebbia','Quattro orme di condensa sul bordo del paiolo. Dove il gatto si ferma, vale la pena guardare due volte.',(_,p)=>p.famiglio==='nebbia'],
  ['eco','La terza risposta','Alla prima chiamata si leva una sagoma. Alla terza ha già dimenticato il volto che le hai prestato.',(_,p)=>p.evoca===true],
  ['patto','Il libro dei debiti','Il guardiano tiene il conto incidendo tacche sulla parte interna del tuo scudo. La prima compare mentre dormi.',(_,p)=>p.debitoFondo>0]
 ]
 // Due esiti di una scena svelano una terza pagina. Nel profilo restano solo i segni scoperti.
 const coppie=[
  ['Haldrim',
   ['c01_cassa_aperta','Il coperchio','Nel legno ci sono solchi di unghie. Hanno tutti la stessa lunghezza.'],
   ['c01_cassa_sigillata','La ceralacca','Quando la cassa canta, sul sigillo affiora un’impronta di pollice.'],
   'Il falegname ha lasciato una ricevuta. Alla voce «misure» ha scritto soltanto la distanza fra il pollice e il mignolo.'],
  ['Vessarak',
   ['c03_lumite_bruciata','Il fondo del lume','Dopo la fiamma resta una goccia dura. Picchia contro il vetro a ogni passo.'],
   ['c03_lumite_intatta','Una luce in tasca','Attraverso la stoffa si vedono le vene del palmo. Una batte fuori tempo.'],
   'I vecchi del molo scuotono le lanterne prima di comprarle. Se sentono battere, chiedono il nome di chi le ha riempite.'],
  ['Corvenne',
   ['c06_sogno_lungo','Un inverno intero','Hai visto un pero fiorire, piegarsi sotto i frutti e perdere l’ultima foglia.'],
   ['c06_sogno_breve','Una palpebra','Appena chiudi gli occhi, una pera cade nel fango. Al risveglio il tonfo deve ancora arrivare.'],
   'Sulla corteccia qualcuno ha contato i giorni. Trecentosessantacinque tagli, tutti dentro un solo anello.'],
  ['Dolmor',
   ['c07_nomi_letti','Le righe calde','A ogni nome letto la pietra si raffredda sotto il dito.'],
   ['c07_nomi_ignorati','Il margine','Il calore piega il bordo della pagina verso la parete.'],
   'Il custode dormiva con il dorso del registro sulla pancia. D’inverno lasciava sempre una riga da leggere.'],
  ['Ymrath',
   ['c10_condannato_salvo','Le corde recise','Il condannato porta ai polsi due bracciali di pelle più chiara.'],
   ['c10_condannato_bruciato','Il nodo','Nella cenere è rimasto intero un nodo di canapa.'],
   'Il boia insegnava ai figli un nodo che si apre tirando con i denti. Al rogo legavano le mani dietro la schiena.'],
  ['Selvane',
   ['c11_stigma_mostrato','La manica alzata','Una donna fra le palafitte si sfila un guanto e ti saluta col palmo aperto.'],
   ['c11_stigma_nascosto','Il polsino','Una mano ti porge un ago già infilato. Il filo ha il colore della tua pelle.'],
   'In fondo alla scatola del cucito c’è una fila di guanti sinistri. Su ognuno è ricamato lo stesso segno.'],
  ['Noruun',
   ['c13_testimone_liberato','I passi nel corridoio','All’uscita della cella il testimone si leva le scarpe e prosegue scalzo.'],
   ['c13_testimone_lasciato','La fessura','Da sotto la porta spuntano due lacci annodati insieme.'],
   'Il carceriere riconosce i prigionieri dal passo. Sul registro ha disegnato le suole, con una croce dove manca un chiodo.'],
  ['Thessalor',
   ['c15_finto_adepto','La bocca chiusa','Segui il movimento delle labbra del sacerdote. Alla terza strofa si ferma per aspettarti.'],
   ['c15_adepto_vero','La risposta','La voce che risponde alla tua preghiera inciampa sulla tua stessa parola.'],
   'Sul retro del libro dei canti si legge un appunto per il celebrante. «Al terzo verso ascolta. Saranno loro a ricordarti il resto.»'],
  ['Xhorneth',
   ['c17_ritmo_sentito','La battuta mancante','Conti sette pulsazioni, poi uno spazio abbastanza lungo da prendere fiato.'],
   ['c17_ritmo_ignorato','Il bicchiere','L’acqua vibra sul bordo. Una sola volta ogni otto onde rimane immobile.'],
   'La carta del cielo ha otto fori. Guardandoci attraverso, sette mostrano una stella. Nell’ultimo si vede il tuo occhio.'],
  ['Aumeril',
   ['c19_debito_pagato','Uno spiraglio','Vael ringrazia mentre il Cancello si muove. Guarda per terra, dove passa la luce.'],
   ['c19_debito_rifiutato','La soglia','Davanti al Cancello chiuso si vede il segno di un tacco che ha scavato la pietra.'],
   'Sotto il tacco di Vael è inchiodata una moneta. Ha passato anni a consumarne il valore un passo alla volta.'],
  ['Dhurgaal',
   ['c22_servi_capiti','La consegna','Un servo ripete la frase più piano. Fa una pausa nel punto in cui dovrebbe andare un nome.'],
   ['c22_servi_ignorati','La fila','Ti volti. Il servo continua a parlare al posto che hai lasciato vuoto.'],
   'Fra le istruzioni per il cambio di turno ne resta una leggibile. «Aspetta che qualcuno ti chiami per nome prima di tornare a casa.»'],
  ['Il Baratro',
   ['c23_nomi_detti','Il fiato','Pronunci i nomi fino a sentire il sapore del ferro. In fondo qualcuno inspira.'],
   ['c23_nomi_taciuti','Fra i denti','Tieni la lingua ferma. Una sillaba ti vibra in gola e si spegne.'],
   'Nel risvolto della prima pagina trovi un foglio sottile. È la lista di chi è sceso. In fondo, nella tua grafia, c’è spazio per chi risale.']
 ]
 for(const [luogo,x,y] of coppie){
  for(const [id,titolo,testo] of [x,y]){
   voci.push([id,luogo+' · '+titolo,testo,c=>!!c.segni?.[id]])
  }
 }
 // Il Codice conserva il racconto. Difese e conteggi restano nel bestiario del tavolo.
 const tracce=[
  ['harkul','Harkul · Il gancio','I facchini tenevano il gancio alla cintura. Quello che abbiamo tolto dalla trave aveva ancora un tendine attaccato.'],
  ['veyrn','Veyrn · La cima','Ho segnato la fune con un nodo per misurare la profondità del pozzo. Quando l’ho tirata su, il nodo era dalla parte della mia mano.'],
  ['sodd','Sodd · Il sacco','Sul sacco c’era scritto il peso a vuoto. Sotto, a matita, qualcuno aveva aggiunto il nome del facchino.'],
  ['gruvar','Gruvar · Il cambio della guardia','Il custode batteva la catena tre volte per dare il cambio. Stasera abbiamo sentito il terzo colpo salire dal pozzo.']
 ];
 for(const [tipo,titolo,testo] of tracce)voci.push(['traccia_'+tipo,titolo,testo,(_,p,s)=>{
  const battuti=s.bestiario?.[tipo]?.b;
  return Number.isSafeInteger(battuti)&&battuti>0;
 }]);
 function pagine(ids){
  const note=new Set(Array.isArray(ids)?ids:[])
  const elenco=voci.filter(([id])=>note.has(id)).map(([id,titolo,testo])=>({id,titolo,testo}))
  for(const [luogo,[a],[b],testo] of coppie){
   if(note.has(a)&&note.has(b))elenco.push({id:'segreto_'+a,titolo:'Pagina segreta · '+luogo,testo})
   else if(note.has(a)||note.has(b)){
    const pagina=elenco.find(v=>v.id===a||v.id===b)
    pagina.testo+=' In un’altra discesa, cerca un esito diverso per leggere la pagina segreta.'
   }
  }
  return elenco
 }
 function raccogli(ids,s,p){
  const note=new Set(pagine(ids).filter(v=>!v.id.startsWith('segreto_')).map(v=>v.id))
  if(s?.c)for(const [id,,,scoperta] of voci)if(scoperta(s.c,p||{},s))note.add(id)
  return voci.map(([id])=>id).filter(id=>note.has(id))
 }
 const api={pagine,raccogli,totale:voci.length+coppie.length}
 if(typeof module!=='undefined'&&module.exports)module.exports=api
 else root.SQ_CODICE5E=api
})(globalThis)
