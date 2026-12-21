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
 'Interrompete per fare domande':'persuasione',
 'Cercate il nome della Maestra':'indagare',
 'Cercate un nome tra i fili':'indagare',
 'Leggete la frase ad alta voce':'religione',
 'Chiudete gli occhi e coprite le orecchie':'intuizione'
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
const conAbilita=scene=>scene.map(s=>!(s.scelte||[]).some(o=>o.prova)?s:{...s,scelte:s.scelte.map(o=>o.prova&&!o.prova.abilita?{...o,prova:{...o.prova,abilita:abilitaDi(o.t,o.prova.stat)}}:o)});
const P={abilitaDi,conAbilita,ECCEZIONI,REGOLE};
if(typeof module!=='undefined'&&module.exports)module.exports=P;
root.SQ_PROVE_V2=P;
})(typeof window!=='undefined'?window:globalThis);
