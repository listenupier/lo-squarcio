/* Il Baratro v2 — segreti personali: una cosa che un eroe ha fatto prima e che gli altri non sanno. Uno a testa, dal primo capitolo.
   Finché tace: +2 in un'abilità, 1 di Sanità in meno a ogni capitolo, e in tre scene il suo telefono dice qualcosa di VERO sulle scelte.
   Se lo racconta (dalla scheda): 5 di Sanità, +2 alla prossima prova di tutti, e quelle righe da lì in poi le leggono tutti.
   Viaggia chiuso verso gli altri telefoni (js/segreti.js). Regole dei testi: parlare a «tu», mai dire se è uomo o donna;
   ogni sussurro deve restare vero: test/confidenze_v2.test.js controlla scene e scelte citate. */
(function(root){
const node=typeof module!=='undefined';
const PESO=1,SOLLIEVO=5,AIUTO=2;
/* sa: [scena, l'inizio della scelta di cui parla, che cosa sa] */
const v=(id,nome,abilita,testo,detto,...sa)=>({id,nome,abilita,testo,detto,sa});
const VOCI=[
v('paga','Una cassa consegnata','indagare',
 'Hai già lavorato per l\'uomo dal cappotto blu. Una cassa, una notte, la paga in anticipo. Dentro qualcosa si muoveva, e non hai chiesto.',
 '{nome} ha già portato una cassa per Caldrith Venn. Dentro qualcosa si muoveva.',
 ['c01_sala','Rifiutate','Paga anche chi rifiuta: la metà. Con te lo ha fatto, la seconda volta.'],
 ['c08_pagina','Chiedete chi ha dato l\'ordine','Chi ha scritto quella lista lo immagini già. Se lo chiedete, la voce risponde: non serve convincerla.'],
 ['c20_offerta','Chiedete tempo','Se gli chiedete tempo, lo concede. Con te lo ha sempre concesso. È quello che vende.']),
v('maschera','Un inverno da Cenere','intimidire',
 'Per un inverno hai portato la maschera di ceramica dei Ceneri. Tenevi il registro. Non hai mai alzato le mani, e te lo ripeti spesso.',
 '{nome} ha passato un inverno intero tra i Ceneri. Teneva il registro.',
 ['c02_cella','Controllate','Conosci i turni. Con la penna ancora bagnata, sono usciti da poco e nella cella non c\'è nessuno.'],
 ['c04_palo','Comprate','I Ceneri si comprano con la lumite. Pesano, e lasciano andare. Per quel giorno.'],
 ['c14_registro','Leggete','In fondo a ogni riga c\'è la firma di chi ordinava. Guardate quella, non la colonna degli esiti.']),
v('raschietto','La campana raschiata','religione',
 'A Ymrath, per una ciotola di zuppa al giorno, hai raschiato nomi dalle campane. Ne ricordi uno solo. Non è quello che vorresti ricordare.',
 '{nome} ha raschiato nomi dalle campane di Ymrath, per una ciotola di zuppa al giorno.',
 ['c09_cappella','Chiedete se i santi','I tre santi erano persone. Le prime che il Concilio ha bruciato. Al sacerdote si può chiedere.'],
 ['c10_scelta','Offrite un nome','Lo hai visto fare: gli Ymrathi accettano un nome al posto di un uomo.'],
 ['c23_trono','Pronunciate','Un nome detto forte, a chi li custodisce, fa più effetto di una lama. Lo sorprende.']),
v('allievo','Chi ti ha insegnato a leggere','storia',
 'Hai imparato a leggere a Corvenne, nella biblioteca di Maelis Ornavane. Ti voleva bene. Quando hai capito che cosa c\'era nei suoi conti, non hai detto niente a nessuno.',
 'È stata Maelis Ornavane a insegnare a leggere a {nome}. E {nome} sapeva dei conti.',
 ['c05_biblioteca','Bevete il tè','Il tè è soltanto tè, e fa bene. Lo hai bevuto per anni. Il conto arriva dopo, con la domanda.'],
 ['c16_mezzanotte','Cercate una via','Maelis sceglie sempre posti con un\'uscita verso il basso. Cercatela prima che apra la borsa.'],
 ['c18_iscrizione','Copiate','Quella è la mano di Ysolde. Se avete paura di leggere male, copiatela: basta anche quello.']),
v('conta','La voce che conta','arcano',
 'Da mesi, nel sonno, qualcuno conta. Hai cominciato a contare insieme a lui. Al tavolo non lo hai detto: temi che ti lascino a casa.',
 'Da mesi {nome} sente contare nel sonno, e conta insieme a quella voce.',
 ['c06_sonno','Contate','Sai dove si ferma la voce. Mille e uno. L\'ultimo nome è uno dei vostri.'],
 ['c07_roccia','Ascoltate','Non è un respiro. È lo stesso conto. Toccare la parete lo fa entrare.'],
 ['c21_ritmo','Tenete Ilwen','Resistere al ritmo costa anche a chi ci riesce. Ilwen lo sente più di voi: ha bisogno di qualcuno che la tenga.']),
v('corda','La corda tagliata','sopravvivenza',
 'Eri in fondo a una cordata. Il peso tirava. Hai tagliato, e hai detto che la corda si era rotta. Aveva un nodo fatto bene, quella corda.',
 '{nome} ha tagliato una corda con qualcuno ancora attaccato. Aveva detto che si era rotta.',
 ['c11_palafitte','Seguite l\'uomo','Alla mensa di Selvane si mangia davvero, e ci si rimette in piedi. Lo hanno fatto con te, dopo la corda.'],
 ['c17_pianura','Seguite Ysmera','Hai dato retta alle stelle, laggiù, e la cordata si è persa. Ysmera non le guarda, e non sbaglia.'],
 ['c19_incrinatura','Aiutate Aldous','Un bordo che cede si tiene in tanti, come una corda. Se lo tirate insieme, si ritira.']),
v('taciuto','Il nome che non hai detto','intuizione',
 'Un Noruuno ti ha affidato un nome da consegnare. Quando te lo hanno chiesto, hai taciuto. Qualcuno è finito in cella al posto tuo.',
 'Un Noruuno aveva affidato un nome a {nome}. {nome} ha taciuto, e in cella ci è finito un altro.',
 ['c13_ingresso','Rifiutate','Il tocco sulle labbra si può rifiutare con un gesto: per loro resti un ospite. La voce alta invece la sente tutta la galleria.'],
 ['c15_sacerdoti','Rifiutate','I Thessali non puniscono chi dice di no. Te lo hanno chiesto, una volta. Hai detto di no, e sei qui.'],
 ['c22_parete','Studiate','Quella frase, a voce alta, si paga anche quando riesce. Il rilievo si può studiare in silenzio.']),
v('scheggia','La scheggia di casa','rapidita_mano',
 'Hai venduto la lumite di tua madre. Sapevi che cosa c\'era dentro. L\'ha comprata un uomo gentile, e ti ha ringraziato per nome.',
 '{nome} ha venduto la lumite di sua madre, e sapeva che cosa c\'era dentro.',
 ['c01_anticipo','Controllate i nomi','Dove c\'è lumite c\'è un nome vero. Guardate le monete da vicino, una per una.'],
 ['c12_conchiglia','Ascoltate','Quella quiete la conosci: è quella che ti hanno promesso per la scheggia. Chi ascolta ci lascia un po\' di sé.'],
 ['c24_maschera','Chiedete perché','L\'uomo gentile aveva un\'altra faccia, ma era lui. Gli piace spiegarsi. Chiedere perché non costa niente.'])
];
const di=id=>VOCI.find(x=>x.id===id)||null;
/* un segreto a testa, diverso finché ce ne sono */
function assegna(membri,rng){
 for(const p of membri){if(!p.v5e||(p.segreto&&di(p.segreto.id)))continue;
  const presi=membri.map(x=>x.segreto&&x.segreto.id),l=VOCI.filter(x=>!presi.includes(x.id)),da=l.length?l:VOCI;
  p.segreto={id:da[Math.floor(rng()*da.length)%da.length].id}}
}
const tace=p=>Boolean(p&&p.segreto&&!p.segreto.detto&&di(p.segreto.id));
const bonus=(p,ab)=>tace(p)&&di(p.segreto.id).abilita===ab?2:0;
/* le righe da leggere in una scena: la propria, e quelle dei segreti già raccontati */
function sussurri(S,scena,p){
 const riga=id=>{const x=di(id),r=x&&x.sa.find(y=>y[0]===scena);return r?r[2]:null},out=[];
 if(tace(p)){const t=riga(p.segreto.id);if(t)out.push({mio:true,testo:t})}
 for(const x of (S.c&&S.c.confidati)||[]){const t=riga(x.id);if(t)out.push({mio:false,chi:x.nome,testo:t})}
 return out;
}
/* si pesa e si racconta. Torna un errore, oppure null */
const pesa=p=>{if(tace(p)&&Number.isFinite(p.san))p.san=Math.max(1,p.san-PESO)};
function racconta(S,p){
 if(!tace(p))return 'Non hai segreti da raccontare';
 const x=di(p.segreto.id),c=S.c;p.segreto.detto=1;
 if(Number.isFinite(p.san))p.san=Math.min(p.sanMax||100,p.san+SOLLIEVO);
 (c.confidati=c.confidati||[]).push({id:x.id,nome:p.nome,testo:x.detto.replace(/\{nome\}/g,p.nome)});
 return null;
}
const K={VOCI,PESO,SOLLIEVO,AIUTO,di,assegna,tace,bonus,sussurri,pesa,racconta};
if(node)module.exports=K;else root.SQ_CONFIDENZE_V2=K;
})(typeof globalThis!=='undefined'?globalThis:this);
