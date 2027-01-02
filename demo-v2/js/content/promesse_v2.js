/* Il Baratro v2 — la pagina «Debiti e promesse» del diario: che cosa il gruppo deve, ha promesso, o si è guadagnato.
   Legge soltanto i segni delle scelte già fatte: non aggiunge regole e non dice che cosa succederà.
   tipo: dovete | promesso | devono. fine: il primo segno presente chiude la voce (esito: saldato | rotto). */
(function(root){
const node=typeof module!=='undefined';
const TIPI=[['dovete','Dovete'],['promesso','Avete promesso'],['devono','Vi devono qualcosa']];
const f=(segno,esito,testo)=>({segno,esito,testo});
const v=(tipo,segno,chi,testo,...fine)=>({tipo,segno,chi,testo,fine});
const VOCI=[
v('dovete','c03_aldric_debito','Aldric Vael','La protezione al porto di Vessarak. Il prezzo non l\'ha detto.',
 f('c19_debito_pagato','saldato','Pagato: gli avete aperto il Cancello.'),f('c19_debito_rifiutato','rotto','Ve lo ha chiesto al Cancello, e avete detto di no.')),
v('dovete','c05_prigioniero_ceduto','Il cantiniere di Haldrim','Era in una gabbia, e lo avete venduto per una pagina di conti.'),
v('dovete','c11_sangue_preso','Un Selvano','Il suo sangue al posto dello Stigma. Chi lo dà vi segue in sogno.'),
v('dovete','c21_nome_prestato','Il Cancello d\'Ossa','Ci avete lasciato il vostro nome, al posto di quello di Ilwen.'),
v('promesso','c05_patto_accettato','Maelis Ornavane','Un uomo in cambio di una pagina. Avete detto di sì e preparato la fuga.',
 f('c16_maelis_tradita','rotto','Le avete detto in faccia che il patto non vale più.')),
v('promesso','c08_bruciare_mai','I nomi di Dolmor','Non bruciare più lumite.',
 f('c08_giuramento_rotto','rotto','Le schegge ancora accese le avete messe in tasca.'),f('c23_custode_congedato','saldato','Lo avete ripetuto davanti ai mille nomi, ed era vero.')),
v('promesso','c14_giurato','Ysolde Marrenth','Fermare il Concilio.'),
v('promesso','c15_adepto_vero','I Thessali','Custodire i nomi insieme a loro.',
 f('c16_adepti_liberi','saldato','Quando sono arrivati i Ceneri avete tagliato le corde agli adepti.'),f('c16_adepti_taciuti','rotto','Quando sono arrivati i Ceneri siete rimasti sott\'acqua.')),
v('promesso','c15_finto_adepto','I Thessali','Avete detto di sì, e non era vero.',
 f('c16_adepti_liberi','saldato','Poi avete tagliato le corde agli adepti. Quello era vero.'),f('c16_adepti_taciuti','rotto','Quando sono arrivati i Ceneri siete rimasti sott\'acqua.')),
v('promesso','c20_offerta_accettata','Caldrith Venn','Un nome per chiudere il varco: il vostro.',
 f('c24_nome_proprio','saldato','Lo avete dato.')),
v('devono','c03_ilwen_con_voi','Ilwen Marr','Cuce le vostre ferite e non chiede il prezzo.',
 f('c21_ilwen_salvata','saldato','L\'avete riportata fuori dal Cancello.'),f('c21_nome_tenuto','saldato','È rimasta al Cancello. Il suo nome lo sapete ancora, tutti.'),f('c21_nome_bruciato','rotto','Qualcuno vi cuciva le ferite. Nessuno ricorda chi.')),
v('devono','c03_portuali','I portuali di Vessarak','Tre uomini vivi, in un magazzino di reti.'),
v('devono','c03_aldous_con_voi','Aldous Marr','Gli avete offerto un posto nella cordata. Nessuno lo faceva da dieci anni.',
 f('c21_aldous_dimentica','rotto','Non ricorda più di avere avuto una figlia, né perché è sceso.')),
v('devono','c04_palo_libero','L\'uomo del palo','Slegato davanti a tutta la piazza di Vessarak.'),
v('devono','c05_prigioniero_salvato','Il cantiniere di Haldrim','Non lo avete venduto.'),
v('devono','c10_condannato_salvo','L\'uomo del rogo','Tolto dalla catasta alla quarta strofa.',
 f('c10_uomo_lasciato','rotto','Nella strada dei fonditori avete corso più forte di lui.')),
v('devono','c12_selvana_con_voi','La donna Selvana','Portata fuori dal tempio con gli altri.'),
v('devono','c14_testimone_al_sicuro','Il testimone di Noruun','Vivo, e fuori dalla portata dei Ceneri.'),
v('devono','c14_cenere_con_voi','Il Cenere senza numero','Gli avete detto che un nome si può riprendere.'),
v('devono','c19_vael_con_voi','Aldric Vael','Avete cercato con lui, in ginocchio, il nome di sua moglie.'),
v('devono','c22_servo_con_voi','Quelli della parete','Avete riempito una coppa per chi le ha sempre riempite agli altri.')
];
/* I conti col proprio passato: si aprono con la prima scena personale, si chiudono con l'ultima. */
const PASSATO=[
 ['archivista','pers_arch','I nomi cancellati a Velmar, e la firma sotto.','I nomi hanno di nuovo qualcuno che li dice.'],
 ['cacciatore','pers_cacc','Le persone prese per conto del Concilio.','Nessun mandato porta più la sua mano.'],
 ['chirurgo','pers_chir','Quello che i Sethis hanno fatto pagare.','Il conto dei Sethis è chiuso.'],
 ['esule','pers_esul','Quello che racconta quando dorme.','La settima sedia è vuota.'],
 ['sangue','pers_sang','Il sangue dei Morrel, e chi lo ha comprato.','A quella tavola non lo aspetta più nessuno.'],
 ['predone','pers_pred','Quello che i Drakan hanno preso.','L\'ultimo scaffale è rimasto vuoto.']
];
const cap=s=>{const m=/^c(\d\d)_/.exec(s);return m?+m[1]:null};
/* → [{tipo,titolo,voci:[{chi,testo,cap,esito,fine}]}], solo i gruppi che hanno qualcosa dentro */
function elenco(segni,pgs){
 segni=segni||{};const out=VOCI.filter(x=>segni[x.segno]).map(x=>{const e=x.fine.find(y=>segni[y.segno]);
  return{tipo:x.tipo,chi:x.chi,testo:x.testo,cap:cap(x.segno),esito:e?e.esito:'aperto',fine:e?e.testo:''}});
 for(const [bg,pre,testo,fine] of PASSATO){const p=(pgs||[]).find(q=>q.background===bg);if(!p||!Object.keys(segni).some(k=>k.startsWith(pre+'_')))continue;
  const ok=segni[pre+'_saldo'];out.push({tipo:'dovete',chi:p.nome,testo,cap:null,esito:ok?'saldato':'aperto',fine:ok?fine:''})}
 return TIPI.map(([tipo,titolo])=>({tipo,titolo,voci:out.filter(x=>x.tipo===tipo).sort((a,b)=>(a.esito!=='aperto')-(b.esito!=='aperto'))})).filter(g=>g.voci.length);
}
const SQ_PROMESSE_V2={VOCI,PASSATO,elenco};
if(node)module.exports=SQ_PROMESSE_V2;else root.SQ_PROMESSE_V2=SQ_PROMESSE_V2;
})(typeof globalThis!=='undefined'?globalThis:this);
