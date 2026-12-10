/* Baratro — caricamento immagini dal branch arte con fallback SVG automatico. */
(function(root){
const BASE='https://raw.githubusercontent.com/listenupier/lo-squarcio/arte/art/';
const LOCAL='art/';
const IMG={
 base:LOCAL,
 remote:BASE,
 files:{},
 url(name,ext='webp'){
  if(!name)return '';
  const clean=String(name).replace(/\.(webp|png|jpg)$/,'');
  return (IMG.files[clean]?IMG.base:IMG.remote)+clean+'.'+ext;
 },
 /* Restituisce un <img> con fallback immediato all'SVG se il file non esiste o non carica. */
 wrap(name,fallbackHtml,cls='',alt=''){
  if(!name)return fallbackHtml;
  const src=IMG.url(name);
  return `<span class="art-slot ${cls}"><img class="art-img" src="${src}" alt="${alt}" loading="lazy" onerror="this.remove()">${fallbackHtml}</span>`;
 }
};
root.SQ_IMG=IMG;
})(this);
