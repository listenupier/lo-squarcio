/* Baratro — caricamento immagini dal branch arte con fallback SVG automatico. */
(function(root){
const BASE='https://raw.githubusercontent.com/listenupier/lo-squarcio/arte/art/';
const LOCAL='art/';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const IMG={
 base:LOCAL,
 remote:BASE,
 files:{/* asset interfaccia: aggiungere qui 'ui/ui_<nome>':1 quando il file è in art/ui/ */nemico_01_gruvar:1,nemico_01_harkul:1,nemico_01_sodd:1,nemico_01_veyrn:1,nemico_02_dovren:1,nemico_02_marchak:1,nemico_02_ombrell:1,nemico_02_sivane:1,nemico_03_isvar:1,nemico_03_moroth:1,nemico_03_pellun:1,nemico_03_sarvik:1,nemico_04_aelwyn:1,nemico_04_dolven:1,nemico_04_lurr:1,nemico_04_mirak:1,nemico_05_ghel:1,nemico_05_isaule:1,nemico_05_kordath:1,nemico_05_nuvren:1,nemico_06_aurgon:1,nemico_06_dolgrim:1,nemico_06_tilmar:1,nemico_06_vesk:1,nemico_07_bardel:1,nemico_07_karth:1,nemico_07_menulor:1,nemico_07_yune:1,nemico_08_emmerac:1,nemico_08_nereth:1,nemico_08_tuul:1,nemico_08_vask:1,nemico_09_ael:1,nemico_09_ithrenn:1,nemico_09_vorgul:1,nemico_09_zhurak:1,nemico_10_kyrmund:1,nemico_10_lisaeu:1,nemico_10_oroc:1,nemico_10_veth:1,nemico_11_gaul:1,nemico_11_seloth:1,nemico_11_vhaalor:1,nemico_11_ymrik:1,nemico_12_illyr:1,nemico_12_tsu:1,nemico_12_valkor:1,nemico_12_yhuun:1,home_hero:1,scontro_banner:1,dorso_carta:1,titolo:1,ornamenti:1,pg_umano:1,pg_umano_f:1,pg_elfo:1,pg_elfo_f:1,pg_nano:1,pg_nano_f:1,pg_halfling:1,pg_halfling_f:1,pg_gnomo:1,pg_gnomo_f:1,pg_mezzelfo:1,pg_mezzelfo_f:1,pg_orco:1,pg_orco_f:1,pg_tiefling:1,pg_tiefling_f:1,pg_dragonide:1,pg_dragonide_f:1,em_guerriero:1,em_barbaro:1,em_ladro:1,em_ranger:1,em_chierico:1,em_paladino:1,em_mago:1,em_stregone:1,em_warlock:1,em_bardo:1,em_druido:1,em_monaco:1,sfondo_01:1,sfondo_02:1,sfondo_03:1,sfondo_04:1,sfondo_05:1,sfondo_06:1,sfondo_07:1,sfondo_08:1,sfondo_09:1,sfondo_10:1,sfondo_11:1,sfondo_12:1,sfondo_citta:1}, // interfaccia servita da art/ locale
 url(name,ext='webp'){
  if(!name)return '';
  const clean=String(name).replace(/\.(webp|png|jpg)$/,'');
  return (IMG.files[clean]?IMG.base:IMG.remote)+clean+'.'+ext;
 },
 /* true se il file è in art/ locale (elenco files): niente richieste a vuoto né errori in console */
 ha(name){return !!(name&&IMG.files[String(name).replace(/\.(webp|png|jpg)$/,'')])},
 /* Immagine di una scena narrativa: campo img, poi art/scena_<id>.webp, poi il PNG come prima;
    undefined = riserva dello strato (sfondo_NN) decisa da chi chiama. */
 scena(sc){
  if(!sc)return undefined;
  if(sc.img&&IMG.ha(sc.img))return sc.img;
  if(sc.id&&IMG.ha('scena_'+sc.id))return 'scena_'+sc.id;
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
  const src=IMG.url(name);
  return `<span class="art-slot ${esc(cls)}"><img class="art-img" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onerror="this.remove()">${fallbackHtml}</span>`;
 }
};
root.SQ_IMG=IMG;
if(root.document&&root.document.documentElement)IMG.applicaUi(root.document.documentElement);
})(this);
