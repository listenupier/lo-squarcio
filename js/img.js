/* Baratro — caricamento immagini dal branch arte con fallback SVG automatico. */
(function(root){
const BASE='https://raw.githubusercontent.com/listenupier/lo-squarcio/arte/art/';
const LOCAL='art/';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const IMG={
 base:LOCAL,
 remote:BASE,
 files:{home_hero:1,scontro_banner:1,dorso_carta:1,titolo:1,ornamenti:1,pg_umano:1,pg_umano_f:1,pg_elfo:1,pg_elfo_f:1,pg_nano:1,pg_nano_f:1,pg_halfling:1,pg_halfling_f:1,pg_gnomo:1,pg_gnomo_f:1,pg_mezzelfo:1,pg_mezzelfo_f:1,pg_orco:1,pg_orco_f:1,pg_tiefling:1,pg_tiefling_f:1,pg_dragonide:1,pg_dragonide_f:1,em_guerriero:1,em_barbaro:1,em_ladro:1,em_ranger:1,em_chierico:1,em_paladino:1,em_mago:1,em_stregone:1,em_warlock:1,em_bardo:1,em_druido:1,em_monaco:1,sfondo_01:1,sfondo_02:1,sfondo_03:1,sfondo_04:1,sfondo_05:1,sfondo_06:1,sfondo_07:1,sfondo_08:1,sfondo_09:1,sfondo_10:1,sfondo_11:1,sfondo_12:1,sfondo_citta:1}, // interfaccia servita da art/ locale
 url(name,ext='webp'){
  if(!name)return '';
  const clean=String(name).replace(/\.(webp|png|jpg)$/,'');
  return (IMG.files[clean]?IMG.base:IMG.remote)+clean+'.'+ext;
 },
 /* Restituisce un <img> con fallback immediato all'SVG se il file non esiste o non carica. */
 wrap(name,fallbackHtml,cls='',alt=''){
  if(!name)return fallbackHtml;
  const src=IMG.url(name);
  return `<span class="art-slot ${esc(cls)}"><img class="art-img" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onerror="this.remove()">${fallbackHtml}</span>`;
 }
};
root.SQ_IMG=IMG;
})(this);
