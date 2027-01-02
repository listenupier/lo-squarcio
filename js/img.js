/* Baratro — caricamento immagini dal branch arte con fallback SVG automatico. */
(function(root){
const BASE='https://raw.githubusercontent.com/listenupier/lo-squarcio/arte/art/';
const LOCAL='art/';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const IMG={
 base:LOCAL,
 remote:BASE,
 files:{/* asset interfaccia: aggiungere qui 'ui/ui_<nome>':1 quando il file è in art/ui/ */pg_falenidi:1,pg_pantanari_f:1,pg_tacenti:1,pg_camalli:1,pg_gettati:1,pg_matricolati:1,pg_pantanari:1,m_l_appello:1,m_caigo_che_cammina:1,nemico_01_gruvar:1,nemico_01_harkul:1,nemico_01_sodd:1,nemico_01_veyrn:1,nemico_02_dovren:1,nemico_02_marchak:1,nemico_02_ombrell:1,nemico_02_sivane:1,nemico_03_isvar:1,nemico_03_moroth:1,nemico_03_pellun:1,nemico_03_sarvik:1,nemico_04_aelwyn:1,nemico_04_dolven:1,nemico_04_lurr:1,nemico_04_mirak:1,nemico_05_ghel:1,nemico_05_isaule:1,nemico_05_kordath:1,nemico_05_nuvren:1,nemico_06_aurgon:1,nemico_06_dolgrim:1,nemico_06_tilmar:1,nemico_06_vesk:1,nemico_07_bardel:1,nemico_07_karth:1,nemico_07_menulor:1,nemico_07_yune:1,nemico_08_emmerac:1,nemico_08_nereth:1,nemico_08_tuul:1,nemico_08_vask:1,nemico_09_ael:1,nemico_09_ithrenn:1,nemico_09_vorgul:1,nemico_09_zhurak:1,nemico_10_kyrmund:1,nemico_10_lisaeu:1,nemico_10_oroc:1,nemico_10_veth:1,nemico_11_gaul:1,nemico_11_seloth:1,nemico_11_vhaalor:1,nemico_11_ymrik:1,nemico_12_illyr:1,nemico_12_tsu:1,nemico_12_valkor:1,nemico_12_yhuun:1,nemico_12_tsathoggua:1,home_hero:1,prologo:1,'home/verticale':1,scontro_banner:1,dorso_carta:1,titolo:1,ornamenti:1,pg_umano:1,pg_umano_f:1,pg_elfo:1,pg_elfo_f:1,pg_nano:1,pg_nano_f:1,pg_halfling:1,pg_halfling_f:1,pg_gnomo:1,pg_gnomo_f:1,pg_mezzelfo:1,pg_mezzelfo_f:1,pg_orco:1,pg_orco_f:1,pg_tiefling:1,pg_tiefling_f:1,pg_dragonide:1,pg_dragonide_f:1,em_guerriero:1,em_barbaro:1,em_ladro:1,em_ranger:1,em_chierico:1,em_paladino:1,em_mago:1,em_stregone:1,em_warlock:1,em_bardo:1,em_druido:1,em_monaco:1,sfondo_01:1,sfondo_02:1,sfondo_03:1,sfondo_04:1,sfondo_05:1,sfondo_06:1,sfondo_07:1,sfondo_08:1,sfondo_09:1,sfondo_10:1,sfondo_11:1,sfondo_12:1,sfondo_citta:1,pg_dragonide_archivista:1,pg_dragonide_archivista_f:1,pg_dragonide_cacciatore:1,pg_dragonide_cacciatore_f:1,pg_dragonide_chirurgo:1,pg_dragonide_chirurgo_f:1,pg_dragonide_esule:1,pg_dragonide_esule_f:1,pg_dragonide_predone:1,pg_dragonide_predone_f:1,pg_dragonide_sangue:1,pg_dragonide_sangue_f:1,pg_elfo_archivista:1,pg_elfo_archivista_f:1,pg_elfo_cacciatore:1,pg_elfo_cacciatore_f:1,pg_elfo_chirurgo:1,pg_elfo_chirurgo_f:1,pg_elfo_esule:1,pg_elfo_esule_f:1,pg_elfo_predone:1,pg_elfo_predone_f:1,pg_elfo_sangue:1,pg_elfo_sangue_f:1,pg_gnomo_archivista:1,pg_gnomo_archivista_f:1,pg_gnomo_cacciatore:1,pg_gnomo_cacciatore_f:1,pg_gnomo_chirurgo:1,pg_gnomo_chirurgo_f:1,pg_gnomo_esule:1,pg_gnomo_esule_f:1,pg_gnomo_predone:1,pg_gnomo_sangue:1,pg_gnomo_sangue_f:1,pg_halfling_archivista:1,pg_halfling_archivista_f:1,pg_halfling_cacciatore:1,pg_halfling_cacciatore_f:1,pg_halfling_chirurgo:1,pg_halfling_chirurgo_f:1,pg_halfling_esule:1,pg_halfling_esule_f:1,pg_halfling_predone:1,pg_halfling_predone_f:1,pg_halfling_sangue:1,pg_halfling_sangue_f:1,pg_mezzelfo_archivista:1,pg_mezzelfo_archivista_f:1,pg_mezzelfo_cacciatore:1,pg_mezzelfo_cacciatore_f:1,pg_mezzelfo_chirurgo:1,pg_mezzelfo_chirurgo_f:1,pg_mezzelfo_predone:1,pg_mezzelfo_predone_f:1,pg_mezzelfo_sangue_f:1,pg_nano_archivista:1,pg_nano_archivista_f:1,pg_nano_cacciatore:1,pg_nano_cacciatore_f:1,pg_nano_chirurgo:1,pg_nano_chirurgo_f:1,pg_nano_esule:1,pg_nano_esule_f:1,pg_nano_predone:1,pg_nano_predone_f:1,pg_nano_sangue:1,pg_nano_sangue_f:1,pg_orco_archivista:1,pg_orco_archivista_f:1,pg_orco_cacciatore:1,pg_orco_cacciatore_f:1,pg_orco_chirurgo:1,pg_orco_chirurgo_f:1,pg_orco_esule:1,pg_orco_esule_f:1,pg_orco_predone:1,pg_orco_predone_f:1,pg_orco_sangue:1,pg_orco_sangue_f:1,pg_tiefling_archivista:1,pg_tiefling_archivista_f:1,pg_tiefling_cacciatore:1,pg_tiefling_cacciatore_f:1,pg_tiefling_chirurgo:1,pg_tiefling_chirurgo_f:1,pg_tiefling_esule:1,pg_tiefling_esule_f:1,pg_tiefling_predone:1,pg_tiefling_predone_f:1,pg_tiefling_sangue:1,pg_tiefling_sangue_f:1,pg_umano_archivista:1,pg_umano_archivista_f:1,pg_umano_cacciatore:1,pg_umano_cacciatore_f:1,pg_umano_chirurgo:1,pg_umano_chirurgo_f:1,pg_umano_esule:1,pg_umano_esule_f:1,pg_umano_predone:1,pg_umano_predone_f:1,pg_umano_sangue:1,pg_umano_sangue_f:1,pg_gnomo_predone_f:1,pg_mezzelfo_esule:1,pg_mezzelfo_esule_f:1,pg_mezzelfo_sangue:1,cap_01:1,cap_02:1,cap_03:1,cap_04:1,cap_05:1,scena_c01_sala:1,scena_c01_anticipo:1,scena_c01_cantine:1,scena_c01_cassa:1,scena_c01_lampade:1,scena_c01_risalita:1,scena_c02_cella:1,scena_c02_diario:1,scena_c02_ferri:1,scena_c02_uscita:1,scena_c03_porto:1,'ui/ui_barra_eco':1,'ui/ui_bottone_secondario':1,'ui/ui_cornice_pannello':1}, // interfaccia servita da art/ locale
 url(name,ext='webp'){
  if(!name)return '';
  const clean=String(name).replace(/\.(webp|png|jpg)$/,'');
  return (IMG.files[clean]?IMG.base:IMG.remote)+clean+'.'+ext;
 },
 /* true se il file è in art/ locale (elenco files): niente richieste a vuoto né errori in console */
 ha(name){return !!(name&&IMG.files[String(name).replace(/\.(webp|png|jpg)$/,'')])},
 /* Immagine di una scena narrativa: prima la sua (art/scena_<id>.webp), poi il campo img (generica), poi il PNG;
    undefined = riserva dello strato (sfondo_NN) decisa da chi chiama. */
 scena(sc){
  if(!sc)return undefined;
  if(sc.id&&IMG.ha('scena_'+sc.id))return 'scena_'+sc.id;
  if(sc.img&&IMG.ha(sc.img))return sc.img;
  return sc.png?'png_'+sc.png:undefined;
 },
 /* Asset dell'interfaccia (art/ui/<nome>.webp, chiave 'ui/<nome>' in files): per ogni file presente
    accende la variabile CSS --ui-<nome senza ui_, con trattini>; senza file resta la riserva in CSS puro.
    Restituisce le variabili accese. */
 UI_NOMI:['ui_cornice_pannello','ui_cornice_carta','ui_cornice_ritratto','ui_cornice_pedina','ui_bottone_primario','ui_bottone_primario_premuto','ui_bottone_secondario','ui_bottone_disabilitato','ui_barra_vita','ui_barra_eco','ui_icone_azioni','ui_icone_stati','ui_icone_risorse','ui_testata_titolo','ui_divisore','ui_sfondo_pannello','ui_badge_livello','ui_tab_barra','ui_glow_selezione','ui_effetto_colpo'],
 variabiliUi(){
  const out={};
  for(const n of IMG.UI_NOMI)if(IMG.files['ui/'+n])out['--'+n.replace(/_/g,'-')]='url("'+IMG.base+'ui/'+n+'.webp")';
  return out;
 },
 applicaUi(el){
  const v=IMG.variabiliUi();
  if(el&&el.style)for(const k of Object.keys(v))el.style.setProperty(k,v[k]);
  return v;
 },
 /* Restituisce un <img> con fallback immediato all'SVG se il file non esiste o non carica. */
 wrap(name,fallbackHtml,cls='',alt=''){
  if(!name)return fallbackHtml;
  /* ritratti piccoli: la demo pubblicata ha una copia ridotta in art/mini (scripts/demo-pages.sh) */
  const mini=root.SQ_ANTEPRIMA&&root.SQ_ANTEPRIMA.mini&&/pg-slot|em-slot/.test(cls)&&IMG.ha(name);
  const src=mini?IMG.base+'mini/'+name+'.webp':IMG.url(name);
  return `<span class="art-slot ${esc(cls)}"><img class="art-img" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onerror="${mini?`this.onerror=function(){this.remove()};this.src='${esc(IMG.url(name))}'`:'this.remove()'}">${fallbackHtml}</span>`;
 }
};
/* figure degli oggetti del negozio: art/o_<id>.webp (scripts/oggetti3d) */
for(const n of 'lanterna gancio falce mantello elmo_palombaro cappuccio maschera amuleto dente rosario stivali ferri_ghiaccio ancora tamburo pergamena sigillo borsa scrigno pugnale bastone mazza lancia giavellotto arco_corto balestra_leggera spada_corta stocco spada_lunga ascia_battaglia martello_guerra spadone ascia_bipenne arco_lungo balestra_pesante falce_corta mannaia sciabola falcetto randello fionda ascia_lancio guanti_ferrati scettro scimitarra mazzafrusto frusta tridente alabarda falce_guerra picca maglio balestra_mano arco_composito giubba_scolo farsetto_argano maglia_fonditore guscio_pozzo brigantina armatura_cuoio cuoio_borchiato giaco_maglia corazza_scaglie corazza_piastre mezza_piastra cotta_maglia corazza_strisce armatura_piastre scudo stecca_argano nodo_quiete te_serre ferro_lucchetti inchiostro_nomi cera_muta benda_selvani chiodo_cancello sale_xhorneth sigillo_rinvio impacco_scolo sigillo_cera razione_minatori rosario_sale bende tonico elisir incenso sale_nero fiala_aria fiala_esplosiva veleno_ragno corda_benedetta'.split(' '))IMG.files['o_'+n]=1;
/* le armi potenziate cambiano figura: o_<id>_1, _2, _3 (scripts/oggetti3d/potenzia.py) */
for(const n of 'pugnale bastone mazza lancia giavellotto arco_corto balestra_leggera spada_corta stocco spada_lunga ascia_battaglia martello_guerra spadone ascia_bipenne arco_lungo balestra_pesante falce_corta mannaia sciabola falcetto randello fionda ascia_lancio guanti_ferrati scettro scimitarra mazzafrusto frusta tridente alabarda falce_guerra picca maglio balestra_mano arco_composito'.split(' '))for(const g of [1,2,3])IMG.files['o_'+n+'_'+g]=1;
/* le armi che cambiano forma (scripts/oggetti3d/armi_mutanti.py): _b è la seconda forma */
for(const n of ['ultima_consegna','mazza_di_ceppi','vena_aperta','argano','lunga_attesa','voce_ilvane','debito_breve','giuramento_brond','registro_bruciato','lingua_bronzo','mano_tesa','innesto','passo_fasciato','corda_muta'])for(const f of ['','_b'])for(const g of ['','_1','_2','_3'])IMG.files['o_'+n+f+g]=1;
/* immagini montate da scripts/asset/importa.py */
for(const n of (root.SQ_ASSET4&&root.SQ_ASSET4.immagini)||[])IMG.files[n]=1;
root.SQ_IMG=IMG;
if(root.document&&root.document.documentElement)IMG.applicaUi(root.document.documentElement);
})(this);
