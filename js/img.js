/* Baratro — caricamento immagini dal branch arte con fallback SVG automatico. */
(function(root){
const BASE='https://raw.githubusercontent.com/listenupier/lo-squarcio/arte/art/';
const LOCAL='art/';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const IMG={
 base:LOCAL,
 remote:BASE,
 files:{home_hero:1,scontro_banner:1,dorso_carta:1,titolo:1,ornamenti:1}, // interfaccia servita da art/ locale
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
