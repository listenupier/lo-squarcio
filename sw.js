/* Il Baratro installato: tiene in memoria il gioco e lo aggiorna tutto insieme.
   ELENCO lo scrive scripts/app-installabile.py: versione, impronta di ogni file, file indispensabili (base).
   Ogni copia è salvata come «percorso?h=impronta»: se il contenuto non è quello dell'elenco non viene tenuta. */
const ELENCO = null;/*ELENCO*/
const MEMORIA = 'baratro-v2-file';
const radice = new URL('./', self.location.href).href;
const chiave = (f) => radice + f + '?h=' + ELENCO.file[f];
const indirizzo = (f) => radice + f + '?v=' + ELENCO.file[f];

async function impronta(risposta) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', await risposta.arrayBuffer()));
  return [...d.slice(0, 5)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
const giusta = async (r, f) => r.ok && (await impronta(r.clone())) === ELENCO.file[f];

async function scarica(memoria, f) {
  if (await memoria.match(chiave(f))) return;
  /* «reload» salta la memoria del browser, che può avere ancora il file di prima */
  for (const cache of ['default', 'reload']) {
    const r = await fetch(indirizzo(f), { cache });
    if (await giusta(r, f)) return memoria.put(chiave(f), r);
  }
  throw new Error('non è il file dell\'elenco: ' + f);
}

async function installa() {
  const memoria = await caches.open(MEMORIA), coda = [...ELENCO.base];
  await Promise.all(Array.from({ length: 8 }, async () => { while (coda.length) await scarica(memoria, coda.pop()); }));
}

async function pulisci() {
  const memoria = await caches.open(MEMORIA), buone = new Set(Object.keys(ELENCO.file).map(chiave));
  await Promise.all((await memoria.keys()).filter((q) => !buone.has(q.url)).map((q) => memoria.delete(q)));
}

/* il file del gioco chiesto da una pagina, o null se non ci riguarda */
function fileDi(richiesta) {
  if (!ELENCO || richiesta.method !== 'GET' || richiesta.headers.has('range')) return null;
  const u = new URL(richiesta.url);
  if (!(u.origin + u.pathname).startsWith(radice)) return null;
  const f = decodeURIComponent((u.origin + u.pathname).slice(radice.length)) || 'index.html';
  return Object.hasOwn(ELENCO.file, f) ? f : null;
}

async function rispondi(evento, f) {
  const memoria = await caches.open(MEMORIA), pronta = await memoria.match(chiave(f));
  if (pronta) return pronta;
  const r = await fetch(indirizzo(f)), copia = r.clone();
  evento.waitUntil(giusta(copia.clone(), f).then((si) => si && memoria.put(chiave(f), copia)).catch(() => {})); /* memoria piena: si gioca lo stesso */
  return r;
}

self.addEventListener('install', (e) => { if (ELENCO) e.waitUntil(installa()); });
self.addEventListener('activate', (e) => e.waitUntil((async () => { if (ELENCO) await pulisci(); await self.clients.claim(); })()));
self.addEventListener('message', (e) => { if (e.data === 'passa') self.skipWaiting(); });
self.addEventListener('fetch', (e) => { const f = fileDi(e.request); if (f) e.respondWith(rispondi(e, f)); });
