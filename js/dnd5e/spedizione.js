'use strict'
const Spedizione=(()=>{
 const classi={
  guerriero:['Guerriero','+1 danno a ogni colpo'],
  mago:['Mago','Scarica da 8 danni, due usi'],
  ladro:['Ladro','+5 danni al primo colpo'],
  chierico:['Chierico','Una cura da 8 Vita senza perdere il turno']
 }
 const scene={
  classe:['Le cantine di Haldrim','Recupera il registro prima che Gruvar lo getti nel pozzo. Scegli come affrontare la discesa.'],
  via:['La catena si tende','Due passaggi portano alla gru. Hai una sola lanterna e il tempo di esplorarne uno.'],
  seconda:['Il secondo mestiere','Nel registro degli apprendisti resta una riga vuota. Aggiungi una seconda classe e conserva la prima.'],
  banco:['Il banco del custode','Hai una scheggia di lumite per alimentare un solo attrezzo.'],
  alleato:['Tre voci nel buio','La passerella regge appena due pesi. Chi ti accompagnerà?'],
  prezzo:['Un nome in cambio','Dal fondo una voce offre forza. Chiede di cancellare il tuo nome dal registro.'],
  lotta:['Gruvar al verricello','La catena cala a ogni risposta. Al sesto contrattacco il registro è perduto.'],
  vittoria:['Il registro è salvo','Fra i nomi dei condannati riconosci la grafia di qualcuno che credevi morto.'],
  sconfitta:['Il pozzo si richiude','La catena torna su vuota. Le scoperte restano nel Codice.']
 }
 const nuova=()=>({versione:1,fase:'classe',classi:[],vita:18,max:18,nemico:26,forza:4,riparo:0,turno:0,lumite:0,codice:[],cariche:0,cure:0})
 const luoghi={
  haldrim:{nome:'Haldrim',cap:'01',nemico:'Gruvar',vita:26,scena:scene},
  vessarak:{nome:'Vessarak',cap:'02',nemico:'Dovren',vita:29,scena:{
   classe:['La dogana di Vessarak','Al molo pesano i vivi. Una bambina sale sul piatto, il doganiere posa un dente sull’altro. Porta via la bambina prima del sesto rintocco.'],
   via:['Un dazio in denti','I facchini hanno nascosto una zeppa di ferro sotto il pontile. Per raggiungerla dovrai passare sotto i piatti.'],
   seconda:['La marca dei facchini','Sul retro della marca è inciso un secondo mestiere. Scegli quale prendere in prestito.'],
   alleato:['Il turno di notte','Tre ombre presidiano il pontile. Una sola può passare con te sotto le catene.'],
   prezzo:['Il libro dei debitori','Il doganiere indica una riga bianca. Puoi pagare il debito della bambina col tuo nome.'],
   lotta:['La bilancia di Dovren','Al sesto rintocco si chiudono i cancelli.'],
   vittoria:['Il peso di un dente','La bambina ti apre il pugno. Il dente è di latte. Il doganiere lo aveva già pesato tre volte.'],
   sconfitta:['Il dazio è riscosso','Sotto la porta rotola una scarpa. Sul cuoio, il timbro della dogana.']
  }},
  corvenne:{nome:'Corvenne',cap:'03',nemico:'Sarvik',vita:31,scena:{
   classe:['Il frutteto di Corvenne','Di notte le cesoie di Sarvik passano da un ramo all’altro. Sul prossimo dormono tre raccoglitori. Raggiungili entro sei scambi.'],
   via:['La scala di vimini','Le radici si stringono intorno alla scala. Fra i filari le lame lasciano due solchi netti.'],
   seconda:['Le mani del potatore','Un guanto pende da un ramo. Appena lo indossi, le dita ricordano un mestiere che non hai imparato.'],
   alleato:['Un ramo per due','La corteccia scricchiola. Scegli chi sale con te.'],
   prezzo:['La corteccia incisa','Il tuo nome è già inciso nell’albero. Se lo raschi via, la linfa ti darà forza.'],
   lotta:['Le cesoie di Sarvik','Al sesto scambio il ramo si spezza.'],
   vittoria:['Tre respiri','Il primo raccoglitore si sveglia mentre lo cali a terra. Ti chiede da quanti inverni è lì.'],
   sconfitta:['La potatura','Il ramo scompare nella nebbia. Le lame tornano a sfregare piano.']
  }}
 }
 function parti(id){
  if(!Object.prototype.hasOwnProperty.call(luoghi,id))throw Error('Spedizione sconosciuta')
  return id==='haldrim'?nuova():{...nuova(),luogo:id,nemico:luoghi[id].vita}
 }
 const meta=s=>luoghi[s.luogo??'haldrim']
 function descrivi(s){
  const [titolo,testo]=meta(s).scena[s.fase]||scene[s.fase]
  if(s.fase!=='lotta'||!s.luogo)return [titolo,testo]
  const pari=s.turno%2===1
  const segno=s.luogo==='vessarak'
   ?(pari?'Il piatto dei denti precipita.':'La catena risale. Il prossimo colpo sarà pesante.')
   :(pari?'Le lame si aprono.':'Le lame si chiudono. Puoi schivare e preparare il prossimo colpo.')
  return [titolo,segno+' '+testo]
 }
 // Una carta sostituisce la ricetta. I modificatori immediati sono già nel salvataggio.
 const carte={
  doppio:['La doppia firma','Raddoppia i punti se vinci. Perdi 4 Vita attuale e massima.',t=>{t.vita-=4;t.max-=4}],
  uncino:['Il gancio cieco','+4 danni al primo attacco e +1 al riparo.',t=>t.riparo++],
  contrappeso:['Il contrappeso','Ogni colpo fisico guadagna danni pari al tuo riparo più 1.'],
  ruggine:['Ruggine viva','Gruvar perde 5 Vita. I suoi contrattacchi infliggono 1 danno in più.',t=>t.nemico-=5],
  fango:['La mano nel fango','Recuperi 3 Vita. I tuoi attacchi infliggono 3 danni in più sotto metà Vita.',t=>t.vita=Math.min(t.max,t.vita+3)],
  campana:['La campana vuota','+4 danni quando la catena risale.'],
  rete:['La rete tesa','Riduci di 6 i danni del piatto in caduta.'],
  sale:['Il sale dei morti','La zeppa infligge 10 danni invece di 5.'],
  dogana:['Il dazio inverso','Perdi 2 Vita. Ottieni una scarica e +2 danni a ogni scarica.',t=>{t.vita-=2;t.cariche++}],
  vimini:['La scala spezzata','+5 danni quando le lame sono aperte.'],
  nido:['Il nido vuoto','Se hai meno di metà Vita, annulli i contrattacchi.'],
  linfa:['Linfa rossa','Ogni scarto ti restituisce fino a 4 Vita.'],
  forbici:['Le cesoie gemelle','Ogni scarto aggiunge 10 danni al prossimo attacco invece di 5.']
 }
 const coppie={ganci:['uncino','contrappeso'],scolo:['ruggine','fango'],funi:['campana','rete'],molo:['sale','dogana'],scala:['vimini','nido'],filari:['linfa','forbici']}
 const percorsi={haldrim:['ganci','scolo'],vessarak:['funi','molo'],corvenne:['scala','filari']}
 function offerte(s){
  if(!percorsi[s.luogo??'haldrim']?.includes(s.via))return []
  return [...coppie[s.via],'doppio']
 }
 function mazzo(s){
  if(s.fase!=='banco'||s.lumite!==1||s.carta!==undefined)return []
  return offerte(s).filter(id=>s.vita>(id==='doppio'?4:id==='dogana'?2:0)).map(id=>({id,nome:carte[id][0],nota:carte[id][1]}))
 }
 function incidi(s,id){
  const c=mazzo(s).find(x=>x.id===id)
  if(!c)throw Error('Carta non disponibile')
  const t={...s,carta:id,lumite:0,fase:'alleato',codice:[...s.codice,c.nome]}
  carte[id][2]?.(t)
  return t
 }
 function punti(s){
  return s.fase==='vittoria'?(100+10*(6-s.turno)+s.vita)*(s.carta==='doppio'?2:1):0
 }
 function opzioni(s){
  const elenco=[]
  function voce(id,nome,nota,applica){elenco.push({id,nome,nota,applica})}
  switch(s.fase){
   case 'classe':case 'seconda':
    for(const [id,[nome,nota]] of Object.entries(classi)){
     if(s.classi.includes(id))continue
     voce(id,nome,nota,t=>{
      t.classi.push(id)
      if(id==='guerriero')t.forza++
      if(id==='mago')t.cariche=2
      if(id==='chierico')t.cure=1
      t.fase=s.fase==='classe'?'via':'banco'
     })
    }
    break
   case 'via':
    if(s.luogo==='vessarak'){
     voce('molo','Striscia sotto il molo','Perdi 2 Vita. La zeppa ferma un colpo pesante e infligge 5 danni.',t=>{t.vita-=2;t.zeppa=true})
     voce('funi','Taglia le funi','Dovren perde 7 Vita. Rinunci alla zeppa.',t=>t.nemico-=7)
     break
    }
    if(s.luogo==='corvenne'){
     voce('filari','Segui i filari','Leghi una lama. Sarvik perde 4 Vita e il primo scarto infligge 3 danni.',t=>{t.nemico-=4;t.laccio=true})
     voce('scala','Libera la scala','Una scorza di legno riduce ogni contrattacco di 2 danni.',t=>t.riparo+=2)
     break
    }
    voce('scolo','Attraversa lo scolo','Perdi 3 Vita. Saboti la gru e Gruvar perde 6 Vita.',t=>{t.vita-=3;t.nemico-=6})
    voce('ganci','Risali i ganci','Recuperi una piastra. Subisci 1 danno in meno per colpo.',t=>t.riparo++)
    break
   case 'banco':
    if(s.lumite<1)break
    voce('forgia','Forgia un filo nuovo','+2 danni ai colpi',t=>t.forza+=2)
    voce('alchimia','Distilla il sale','Due cure da 5 Vita senza perdere il turno',t=>t.fiale=2)
    voce('runa','Incidi la runa del ritorno','Ogni contrattacco infligge 3 danni anche al nemico.',t=>t.runa=true)
    voce('cucina','Cuoci il pane di cava','+8 Vita attuale e massima',t=>{t.vita+=8;t.max+=8})
    break
   case 'alleato':
    voce('lume','Chiama il famiglio','Il lume rivela un punto debole. +1 danno con ogni attacco.',t=>t.bonus=1)
    voce('ombra','Evoca una sentinella','Assorbe il primo contrattacco.',t=>t.scudo=true)
    voce('recluta','Recluta la staffetta','La staffetta tende un filo. '+meta(s).nemico+' perde 5 Vita.',t=>t.nemico-=5)
    break
   case 'prezzo':
    voce('patto','Cedi il tuo nome','+3 danni ai colpi. Perdi 6 Vita attuale e massima.',t=>{t.forza+=3;t.vita-=6;t.max-=6;t.corrotto=true})
    voce('rifiuta','Conserva il nome','Mantieni la tua Vita.',()=>{})
    break
   case 'lotta':{
    const pesante=s.turno%2===1
    const base=s.luogo==='vessarak'?(pesante?9:3):s.luogo==='corvenne'?(pesante?3:8):4+s.turno
    const extra=s.carta==='ruggine'?1:s.carta==='rete'&&pesante?-6:0
    const danno=s.scudo||(s.carta==='nido'&&2*s.vita<s.max)?0:Math.max(0,base+extra-s.riparo)
    if(s.turno<5&&!pesante&&s.luogo==='corvenne'){
     const spinta=s.carta==='forbici'?10:5, cura=s.carta==='linfa'?Math.min(4,s.max-s.vita):0
     voce('passo','Scarta fra le lame',(cura?'Recuperi '+cura+' Vita. ':'')+(s.laccio?'3 danni. ':'')+'Eviti il colpo. Usi un turno e aggiungi '+spinta+' danni al prossimo attacco.',t=>{
      t.turno++;t.slancio=spinta;t.vita+=cura
      if(t.laccio){t.laccio=false;t.nemico=Math.max(0,t.nemico-3);if(!t.nemico)t.fase='vittoria'}
     })
    }
    if(pesante&&s.luogo==='vessarak'&&s.zeppa){
     const urto=s.carta==='sale'?10:5
     voce('zeppa','Blocca il piatto',urto+' danni senza contrattacco. Consumi la zeppa e un turno.',t=>{
      t.zeppa=false;t.turno++;t.nemico=Math.max(0,t.nemico-urto)
      if(!t.nemico)t.fase='vittoria'
      else if(t.turno>=6)t.fase='sconfitta'
     })
    }
    function attacca(id,nome,n){
     if(s.carta==='uncino'&&!s.turno)n+=4
     if(s.carta==='contrappeso'&&id==='colpo')n+=1+s.riparo
     if(s.carta==='fango'&&2*s.vita<s.max)n+=3
     if(s.carta==='campana'&&!pesante)n+=4
     if(s.carta==='dogana'&&id==='magia')n+=2
     if(s.carta==='vimini'&&pesante)n+=5
     n+=(s.bonus||0)+(s.slancio||0)
     voce(id,nome,n+' danni'+(n>=s.nemico?' · decisivo':' · subisci '+danno),t=>{
      if(t.luogo)t.attaccato=true
      if(t.slancio)t.slancio=0
      if(id==='magia')t.cariche--
      t.nemico=Math.max(0,t.nemico-n)
      if(t.nemico){
       t.vita=Math.max(0,t.vita-danno)
       t.scudo=false
       if(t.runa)t.nemico=Math.max(0,t.nemico-3)
      }
      t.turno++
      if(!t.vita)t.fase='sconfitta'
      else if(!t.nemico)t.fase='vittoria'
      else if(t.turno>=6)t.fase='sconfitta'
     })
    }
    attacca('colpo','Colpisci',s.forza+((s.luogo?!s.attaccato:!s.turno)&&s.classi.includes('ladro')?5:0))
    if(s.cariche)attacca('magia','Scarica ×'+s.cariche,8)
    for(const [id,nome,n] of [['cure','Cura',8],['fiale','Fiala',5]]){
     if(s[id]&&s.vita<s.max)voce(id,nome+' ×'+s[id],'Recuperi '+Math.min(n,s.max-s.vita)+' Vita',t=>{t[id]--;t.vita=Math.min(t.max,t.vita+n)})
    }
   }
  }
  return elenco
 }
 function scegli(s,id){
  const scelta=opzioni(s).find(x=>x.id===id)
  if(!scelta)throw Error('Scelta non disponibile')
  const t={...s,classi:[...s.classi],codice:[...s.codice]}
  scelta.applica(t)
  if(s.fase==='via'){t.via=id;t.lumite++;t.fase='seconda'}
  if(s.fase==='banco'){t.lumite--;t.fase='alleato'}
  if(s.fase==='alleato')t.fase='prezzo'
  if(s.fase==='prezzo')t.fase='lotta'
  if(s.fase!=='lotta')t.codice.push(scelta.nome)
  if(t.fase==='vittoria'&&t.luogo)t.codice.push(meta(t).nome+' · '+meta(t).scena.vittoria[0]+(t.corrotto?' (senza nome)':' (con il tuo nome)'))
  else if(t.fase==='vittoria')t.codice.push(t.corrotto?'Il foglio senza nome':'La firma del condannato')
  return t
 }
 function riprendi(dati){
  const s=dati?.run
  if(s?.versione!==1||
   (s.luogo!==undefined&&!['vessarak','corvenne'].includes(s.luogo))||
   (s.carta!==undefined&&(!offerte(s).includes(s.carta)||s.lumite!==0||!['alleato','prezzo','lotta','vittoria','sconfitta'].includes(s.fase)))||
   (s.attaccato!==undefined&&typeof s.attaccato!=='boolean')||
   (s.slancio!==undefined&&(s.luogo!=='corvenne'||![0,s.carta==='forbici'?10:5].includes(s.slancio)))||
   (s.zeppa!==undefined&&(s.via!=='molo'||s.luogo!=='vessarak'||typeof s.zeppa!=='boolean'))||
   (s.laccio!==undefined&&(s.via!=='filari'||s.luogo!=='corvenne'||typeof s.laccio!=='boolean'))||
   (s.fase==='lotta'&&(s.turno>=6||!s.vita||!s.nemico))||!Object.prototype.hasOwnProperty.call(scene,s.fase)||!Array.isArray(s.classi)||
   !s.classi.every(id=>Object.prototype.hasOwnProperty.call(classi,id))||new Set(s.classi).size!==s.classi.length||
   ![s.codice,dati.note].every(v=>Array.isArray(v)&&v.every(x=>typeof x==='string'))||
   !['vita','max','nemico','forza','riparo','turno','lumite','cariche','cure'].every(k=>Number.isSafeInteger(s[k])&&s[k]>=0)||
   s.vita>s.max||s.turno>6||s.classi.length!==({classe:0,via:1,seconda:1}[s.fase]??2)||
   (!['vittoria','sconfitta'].includes(s.fase)&&!opzioni(s).length))return null
  return {run:s,note:new Set(dati.note)}
 }
 return {mazzo,incidi,punti,parti,meta,luoghi,descrivi,nuova,opzioni,scegli,scene,classi,riprendi}
})()
if(typeof module!=='undefined')module.exports=Spedizione
