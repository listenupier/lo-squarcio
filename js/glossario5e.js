/* Baratro — glossario delle parole di D&D per chi non ha mai giocato.
   Ogni voce: sigla o parola breve, nome esteso in italiano semplice, una frase (max 90 caratteri), esempio facoltativo.
   G.q(k) dà un piccolo «?» (bersaglio 48px) che apre un fumetto; G.termine(k, testo) rende toccabile la parola stessa.
   Il fumetto si chiude toccando fuori o con Esc; entra in 150ms (scala e opacità), con "riduci movimento" solo opacità. */
(function (root) {
  'use strict';

  const VOCI = [
    { k: 'ca', alias: ['classe armatura', 'difesa'], breve: 'CA', estesa: 'Classe Armatura', spiega: 'Quanto è difficile colpirti. Il tiro per colpire deve arrivare almeno a questo numero.', esempio: 'Con 15 serve un 15 o più.' },
    { k: 'cd', alias: ['difficoltà', 'classe difficoltà'], breve: 'CD', estesa: 'Difficoltà', spiega: 'Il numero da raggiungere col tiro per riuscire in qualcosa o resistere a un effetto.' },
    { k: 'pf', alias: ['punti ferita', 'vita', 'hp'], breve: 'PF', estesa: 'Vita (punti ferita)', spiega: 'La tua vita. Scende quando ti colpiscono; a 0 cadi a terra.' },
    { k: 'ts', alias: ['tiro salvezza', 'tiro per resistere'], breve: 'TS', estesa: 'Tiro per resistere', spiega: 'Un tiro per evitare o ridurre un effetto, come un veleno o un incantesimo.' },
    { k: 'bonus', alias: ['mod', 'modificatore'], breve: 'bonus', estesa: 'Bonus', spiega: 'Il numero che si somma al dado: viene dalle tue capacità e da quanto sei allenato.' },
    { k: 'd20', alias: ['dado'], breve: 'd20', estesa: 'Dado a 20 facce', spiega: 'Il dado principale: si tira per colpire, resistere e riuscire. Più alto è, meglio è.' },
    { k: 'dadi', alias: ['ndm', 'dadi danno'], breve: '1d8', estesa: 'Dadi dei danni', spiega: '«2 dadi da 6» vuol dire tirare due dadi a sei facce e sommarli.' },
    { k: 'critico', alias: ['colpo critico'], breve: 'Critico', estesa: 'Colpo critico', spiega: 'Un 20 sul dado: colpisce sempre e i dadi dei danni si tirano due volte.' },
    { k: 'fumble', alias: ['fallimento critico'], breve: 'Fallimento critico', estesa: 'Fallimento critico', spiega: "Un 1 sul dado: l'attacco manca sempre, qualunque sia il bonus." },
    { k: 'vantaggio', alias: [], breve: 'Vantaggio', estesa: 'Vantaggio', spiega: 'Tiri due dadi e tieni il più alto: la situazione ti favorisce.' },
    { k: 'svantaggio', alias: [], breve: 'Svantaggio', estesa: 'Svantaggio', spiega: 'Tiri due dadi e tieni il più basso: la situazione ti ostacola.' },
    { k: 'round', alias: ['giro'], breve: 'Giro', estesa: 'Giro di tavolo', spiega: "Tutti agiscono una volta, uno dopo l'altro. Poi comincia il giro dopo." },
    { k: 'iniziativa', alias: ['ordine'], breve: 'Iniziativa', estesa: 'Ordine di turno', spiega: "Chi agisce prima: si decide con un tiro all'inizio dello scontro." },
    { k: 'azione', alias: [], breve: 'Azione', estesa: 'Azione', spiega: 'La cosa principale che fai nel tuo turno: attaccare, lanciare un incantesimo, aiutare.' },
    { k: 'azione_bonus', alias: ['azione bonus'], breve: 'Azione veloce', estesa: 'Azione veloce (azione bonus)', spiega: "Una mossa rapida in più nel tuo turno, se un'arma o una capacità te la concede." },
    { k: 'reazione', alias: [], breve: 'Reazione', estesa: 'Reazione', spiega: 'Una mossa fuori dal tuo turno, una volta per giro: per esempio colpire chi scappa.' },
    { k: 'movimento', alias: ['quadretti', 'caselle'], breve: 'Movimento', estesa: 'Movimento', spiega: 'Quante caselle puoi ancora percorrere in questo turno.' },
    { k: 'scatto', alias: [], breve: 'Scatto', estesa: 'Scatto', spiega: "Usi l'azione per correre: in questo turno fai il doppio delle caselle." },
    { k: 'disimpegno', alias: [], breve: 'Disimpegno', estesa: 'Disimpegno', spiega: "Usi l'azione per staccarti: i nemici vicini non ti colpiscono mentre te ne vai." },
    { k: 'schivata', alias: [], breve: 'Schivata', estesa: 'Schivata', spiega: "Usi l'azione per difenderti: fino al tuo turno dopo ti colpiscono con svantaggio." },
    { k: 'opportunita', alias: ['attacco di opportunità'], breve: 'Attacco di opportunità', estesa: 'Attacco di opportunità', spiega: 'Un colpo gratis contro chi esce dalla tua portata senza disimpegnarsi.' },
    { k: 'gittata', alias: ['distanza'], breve: 'Distanza', estesa: 'Distanza di tiro', spiega: "Fin dove arriva un'arma a distanza. Oltre il primo numero tiri con svantaggio." },
    { k: 'trucchetto', alias: [], breve: 'Trucchetto', estesa: 'Trucchetto', spiega: 'Un incantesimo piccolo: lo lanci quando vuoi, senza consumare cariche magiche.' },
    { k: 'slot', alias: ['carica magica', 'slot incantesimo'], breve: 'Carica magica', estesa: 'Carica magica (slot)', spiega: "L'energia per un incantesimo: lanciarlo la consuma, il riposo la restituisce." },
    { k: 'concentrazione', alias: [], breve: 'Concentrazione', estesa: 'Concentrazione', spiega: 'Alcuni incantesimi durano finché resti concentrato: un colpo forte può romperla.' },
    { k: 'competenza', alias: ['competenze'], breve: 'Competenza', estesa: 'Competenza', spiega: 'Le cose in cui sei allenato: ci aggiungi un bonus in più.' },
    { k: 'for', alias: ['forza'], breve: 'FOR', estesa: 'Forza', spiega: 'Muscoli: colpi in mischia, sollevare, spingere, afferrare.' },
    { k: 'des', alias: ['destrezza'], breve: 'DES', estesa: 'Destrezza', spiega: 'Agilità: armi leggere e a distanza, schivare, muoversi senza rumore.' },
    { k: 'cos', alias: ['costituzione'], breve: 'COS', estesa: 'Costituzione', spiega: 'Resistenza del corpo: più vita, più tenuta a veleni e fatica.' },
    { k: 'int', alias: ['intelligenza'], breve: 'INT', estesa: 'Intelligenza', spiega: 'Memoria e ragionamento: studio, indizi, la magia di chi la impara sui libri.' },
    { k: 'sag', alias: ['saggezza'], breve: 'SAG', estesa: 'Saggezza', spiega: 'Intuito e attenzione: notare le cose, capire le persone, tenere salda la mente.' },
    { k: 'car', alias: ['carisma'], breve: 'CAR', estesa: 'Carisma', spiega: 'Presenza: convincere, ingannare, farsi ascoltare.' },
    { k: 'xp', alias: ['esperienza'], breve: 'XP', estesa: 'Esperienza', spiega: 'Punti che guadagni vincendo e scoprendo: raggiunta una quota sali di livello.' },
    { k: 'livello', alias: ['liv'], breve: 'Livello', estesa: 'Livello', spiega: 'Quanto è esperto il personaggio: salendo diventa più forte.' },
    { k: 'sfinimento', alias: [], breve: 'Sfinimento', estesa: 'Sfinimento', spiega: 'Stanchezza grave: ogni grado toglie 2 ai tuoi tiri.' }
  ];

  const PER_CHIAVE = new Map();
  for (const v of VOCI) {
    for (const n of [v.k, v.breve, v.estesa, ...v.alias]) PER_CHIAVE.set(String(n).toLowerCase(), v);
  }

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- parte pura ---------- */
  function trova(k) {
    return k == null ? null : PER_CHIAVE.get(String(k).trim().toLowerCase()) || null;
  }

  /* [1,8,3] → «1 dado da 8 +3»; [2,6,0] → «2 dadi da 6»; [0,1,3] (senza dadi) → «3» */
  function dadiChiari(n, facce, bonus = 0) {
    const b = Number(bonus) || 0;
    const coda = b > 0 ? ` +${b}` : b < 0 ? ` −${Math.abs(b)}` : '';
    if (!(n > 0)) return String(b);
    return `${n} ${n === 1 ? 'dado' : 'dadi'} da ${facce}${coda}`;
  }

  /* Sigle di D&D rimaste scritte nude in un testo (fuori dagli elementi del glossario): per i test */
  const SIGLE = /(^|[^\p{L}\d])(CA|CD|PF|TS|TxC|XP|FOR|DES|COS|INT|SAG|CAR|mod|\d+d\d+)(?=$|[^\p{L}\d])/gu;
  function sigleNude(testo) {
    const pulito = String(testo || '')
      .replace(/<[^>]*data-gl="[^"]*"[^>]*>[^<]*<\/[^>]+>/g, ' ')
      .replace(/<[^>]+>/g, ' ');
    const out = [];
    let m;
    SIGLE.lastIndex = 0;
    while ((m = SIGLE.exec(pulito))) out.push(m[2]);
    return out;
  }

  /* ---------- HTML ---------- */
  function q(k) {
    const v = trova(k);
    if (!v) return '';
    return `<button type="button" class="gl-q" data-gl="${esc(v.k)}" aria-label="Cos'è: ${esc(v.estesa)}">?</button>`;
  }
  function termine(k, testo) {
    const v = trova(k);
    const t = testo ?? (v ? v.estesa : '');
    if (!v) return esc(t);
    return `<button type="button" class="gl-t" data-gl="${esc(v.k)}">${esc(t)}</button>`;
  }

  /* ---------- fumetto ---------- */
  const ENTRA_MS = 150;
  const ridotto = () => Boolean(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  let fumetto = null;

  function chiudi() {
    if (!fumetto) return;
    const f = fumetto;
    fumetto = null;
    f.remove();
    root.document.removeEventListener('pointerdown', fuori, true);
    root.document.removeEventListener('keydown', tasto);
  }
  function fuori(e) {
    if (fumetto && !fumetto.contains(e.target) && !(e.target.closest && e.target.closest('[data-gl]'))) chiudi();
  }
  function tasto(e) {
    if (e.key === 'Escape') chiudi();
  }

  function apri(k, ancora) {
    const v = trova(k);
    if (!v || !root.document) return false;
    chiudi();
    const f = root.document.createElement('div');
    f.className = 'gl-fumetto';
    f.setAttribute('role', 'tooltip');
    f.dataset.k = v.k;
    const sigla = v.breve && v.breve !== v.estesa && !v.estesa.includes(v.breve) && v.k !== 'dadi' ? ` (${esc(v.breve)})` : '';
    f.innerHTML = `<b>${esc(v.estesa)}${sigla}</b><span>${esc(v.spiega)}</span>${v.esempio ? `<i>${esc(v.esempio)}</i>` : ''}`;
    root.document.body.appendChild(f);
    const r = ancora && ancora.getBoundingClientRect ? ancora.getBoundingClientRect() : { left: 20, bottom: 80, top: 60, width: 0 };
    const w = f.offsetWidth || 260;
    const h = f.offsetHeight || 80;
    const vw = root.innerWidth || 390;
    const vh = root.innerHeight || 844;
    const x = Math.max(8, Math.min(vw - w - 8, r.left + r.width / 2 - w / 2));
    const sotto = r.bottom + 8 + h < vh - 8;
    f.style.left = `${Math.round(x)}px`;
    f.style.top = `${Math.round(sotto ? r.bottom + 8 : Math.max(8, r.top - h - 8))}px`;
    const kf = ridotto()
      ? [{ opacity: 0 }, { opacity: 1 }]
      : [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }];
    if (f.animate) f.animate(kf, { duration: ENTRA_MS, easing: 'cubic-bezier(.23,1,.32,1)' });
    fumetto = f;
    root.document.addEventListener('pointerdown', fuori, true);
    root.document.addEventListener('keydown', tasto);
    return true;
  }

  /* un solo ascoltatore per la pagina: il tocco su [data-gl] apre il fumetto e non arriva ad altri (es. la carta del tiro).
     Toccare di nuovo lo stesso termine lo chiude. */
  if (root.document && root.document.addEventListener) {
    root.document.addEventListener('click', (e) => {
      const el = e.target && e.target.closest ? e.target.closest('[data-gl]') : null;
      if (!el) return;
      e.preventDefault();
      e.stopPropagation();
      if (fumetto && fumetto.dataset.k === el.dataset.gl) return chiudi();
      apri(el.dataset.gl, el);
    }, true);
  }

  const SQ_GLOSSARIO5E = { VOCI, trova, dadiChiari, sigleNude, q, termine, apri, chiudi, ENTRA_MS };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ_GLOSSARIO5E;
  else root.SQ_GLOSSARIO5E = SQ_GLOSSARIO5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
