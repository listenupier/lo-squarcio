/* Il Baratro v2 — quale abilità chiede ogni scelta.
   Il vault segna solo FOR/AGI/MEN; il ponte 5e indovinava l'abilità anche dal testo della scena, e parlare con una guardia chiedeva Acrobazia.
   Qui decide il titolo della scelta: prima le eccezioni, poi la prima regola che combacia. */
(function(root){
'use strict';
const ECCEZIONI={
 'Provate a parlare con la guardia':'persuasione',
 'Aprite la cassa fino in fondo':'intuizione',
 'Aiutate il compagno a ricordare':'medicina',
 'Rifiutate e curate la ferita da soli':'medicina',
 'Provate a orientarvi con le stelle':'sopravvivenza',
 'Contate i passi per non perdervi':'sopravvivenza',
 'Guardate l\'uomo in faccia':'intuizione',
 'Guardate il corpo a lungo':'medicina',
 'Ascoltate fino in fondo':'intuizione',
 'Promettete di consegnarlo e preparate la fuga':'inganno',
 'Copiate la mappa':'rapidita_mano',
 'Seguite i punti con il dito':'indagare',
 'Intervenite per fermare la punizione':'intimidire',
 'Fermate l\'interrogatorio':'intimidire',
 'Mettetevi tra lui e i Ceneri':'atletica',
 'Colpite le forme di passaggio':'acrobazia',
 'Trascinate via Aldous':'atletica',
 'Aprite il Cancello e riportate indietro chi avete perso':'arcano',
 'Cercate il nome della Maestra':'indagare',
 'Cercate un nome tra i fili':'indagare',
 'Leggete la frase ad alta voce':'religione',
 'Chiudete gli occhi e coprite le orecchie':'intuizione'
};
/* Titoli riscritti: «Chiedete…» chiedeva sempre Persuasione. Il titolo nuovo dice come lo si fa e l'abilità viene da lì; la risposta resta la stessa. */
const RISCRITTE={
 'Chiedete cosa farà della cassa':['Chiedete cosa farà della cassa, e guardategli le mani','intuizione'],
 'Chiedete cosa dice la pagina del Lutto':['Recitate il Lutto a memoria e chiedete la pagina che manca','religione'],
 'Chiedete cosa scrivono':['Indovinate ad alta voce che cosa scrivono','intuizione'],
 'Chiedete come mai conta':['Contate insieme, a tempo, e poi chiedete perché','intrattenere'],
 'Chiedete cosa è successo con la corda':['Riconoscete il taglio sulla corda e chiedete com\'è andata','sopravvivenza'],
 'Chiedete cos\'è davvero':['Chiedete cos\'è davvero, da chi ha maneggiato la lumite','arcano'],
 'Chiedetele di dimostrare la sua strada':['Interrogatela su Haldrim, strada per strada','storia'],
 'Chiedete come si è mosso':['Chiedete come può muoversi un corpo morto','arcano'],
 'Parlate del sogno con gli altri':['Raccontate il sogno come una storia, e aspettate gli altri','intrattenere'],
 'Chiedete ad Aldous cosa ne pensa':['Chiedete ad Aldous dove ha già visto parole così','storia'],
 'Interrompete per fare domande':['Interrompete e pretendete una risposta','intimidire'],
 'Chiedete dove sono finiti i nomi':['Chiedete dove sono finiti i nomi, con una scheggia in mano','arcano'],
 'Chiedete quanti nomi mancano':['Rifate i conti degli anni e chiedete quanti nomi mancano','storia'],
 'Chiedete se i santi erano persone vere':['Chiedete se i santi erano persone vere','religione'],
 'Chiedete al sacerdote cos\'è':['Chiedete al sacerdote che rito è','religione'],
 'Chiedete cosa sono':['Fatevi dire da quale acqua viene il loro sangue','natura'],
 'Chiedete cosa succede a chi lo dà':['Chiedete cosa succede al corpo di chi lo dà','medicina'],
 'Chiedete cosa vogliono da lui':['Chiedete a gesti cosa vogliono da lui','intrattenere'],
 'Chiedete chi l\'ha lasciata':['Descrivete i segni e chiedete chi l\'ha lasciata','indagare'],
 'Chiedete cosa aspettano':['Salutateli come si salutano i morti, e chiedete chi aspettano','religione'],
 'Chiedete cosa succede se si sveglia':['Chiedete cosa succede se si sveglia, e a quali porte','arcano'],
 'Chiedete chi ha dato l\'ordine di Haldrim':['Pretendete il nome di chi ha dato l\'ordine di Haldrim','intimidire'],
 'Chiedete a Ysmera cosa sente':['Posate la mano sulla roccia con Ysmera e chiedetele cosa sente','natura'],
 'Promettete di non bruciare più nomi':['Giurate di non bruciare più nomi','religione'],
 'Chiedete cosa cerca davvero':['Tacete finché Vael non dice cosa cerca davvero','intuizione'],
 'Chiedete cosa guadagna lui':['Chiedete cosa guadagna lui, e ascoltate cosa tace','intuizione'],
 'Chiedete a Ysmera cosa intende':['Cercate con Ysmera a chi apparteneva il corpo','storia'],
 'Chiedetele una barca':['Leggete la corrente e chiedetele una barca','sopravvivenza'],
 'Ditele il suo nome a ogni numero':['Dite il suo nome a ogni numero, a tempo con lei','intrattenere'],
 'Leggete loro la frase della parete':['Leggete loro la frase della parete, e chi la scrisse','storia'],
 'Controllate le reti d\'osso':['Riconoscete le bestie dalle reti d\'osso','natura'],
 'Esaminate l\'arco da lontano':['Distinguete le ossa dell\'arco, da lontano','natura'],
 'Resistete e aspettate un varco':['Tenete a bada il dio-rospo come una bestia, finché si stanca','addestrare_animali'],
 'Date da mangiare alla balla di stoffa che respira':['Date da mangiare alla balla di stoffa che respira','addestrare_animali']
};
const REGOLE=[
 [/^(fing|recitate|mentite)/i,'inganno'],
 [/silenzio|senza (un|fare) rumore|senza farvi|^spiate|^seguitelo|^seguite vael/i,'furtivita'],
 [/^(affrontatelo con le parole|sfidate|discutete)/i,'intimidire'],
 [/chied|^parl|convinc|promett|^dite |^spiegate|offritevi/i,'persuasione'],
 [/^(legg|rilegg|studi|scriv|esaminate)|registro|nomi sulle monete|ricostruire/i,'indagare'],
 [/strappateglielo|^prendete/i,'rapidita_mano'],
 [/fugg|tagliate|correte|varco|forme di passaggio/i,'acrobazia'],
 [/stelle|passaggio nella nebbia/i,'sopravvivenza'],
 [/pronunciate|nome|nomi/i,'religione'],
 [/^(ascolt|guard|cerc|controll|cont|esplor|toccate|tornate|avanzate)/i,'percezione'],
 [/^(tentate di svegliarvi|resistete al ritmo|rifiutate|tacete|rispondete|provate a dirlo|restate in)/i,'intuizione']
];
function abilitaDi(titolo,stat){
 const t=String(titolo||'');
 if(ECCEZIONI[t])return ECCEZIONI[t];
 if(stat==='FOR')return 'atletica';
 for(const [re,a] of REGOLE)if(re.test(t))return a;
 return stat==='AGI'?'acrobazia':'percezione';
}
/* nell'ultimo capitolo non si paga per passare: la prova di gruppo è restare in piedi insieme */
const DI_GRUPPO=['Tacete e restate in piedi'];
const prova=x=>{const o=DI_GRUPPO.includes(x.t)?{...x,prova:{...x.prova,gruppo:true}}:x,r=RISCRITTE[o.t];
 if(r)return{...o,t:r[0],prova:{...o.prova,abilita:r[1]}};
 return o.prova.abilita?o:{...o,prova:{...o.prova,abilita:abilitaDi(o.t,o.prova.stat)}}};
const conAbilita=scene=>scene.map(s=>!(s.scelte||[]).some(o=>o.prova)?s:{...s,scelte:s.scelte.map(o=>o.prova?prova(o):o)});
const P={abilitaDi,conAbilita,ECCEZIONI,RISCRITTE,REGOLE};
if(typeof module!=='undefined'&&module.exports)module.exports=P;
root.SQ_PROVE_V2=P;
})(typeof window!=='undefined'?window:globalThis);
