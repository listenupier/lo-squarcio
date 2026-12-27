/* Il Baratro — Versus: le figure. Quale disegno va su ogni carta, che volto ha ogni cercatore, dorso delle carte e dadi.
   Solo HTML, nessuno stato. I disegni sono quelli del gioco: un file nuovo con lo stesso nome in art/ prende il posto del vecchio. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const IMG = node ? null : root.SQ_IMG;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const url = (n) => (IMG && IMG.url ? IMG.url(n) : 'art/' + n + '.webp');

  /* oggetti: figura in art/o_<nome>.webp */
  const OGGETTI = {
    lanterna_di_lumite: 'lanterna', gancio_da_porto: 'gancio', falce_di_corvenne: 'falce', ascia_dei_pontieri: 'ascia_battaglia', balestra_salmastra: 'balestra_leggera',
    coltello_di_osso: 'pugnale', scudo_di_chiglia: 'scudo', maglia_di_catena: 'giaco_maglia', corazza_annerita: 'corazza_piastre', mantello_di_nebbia: 'mantello',
    elmo_da_palombaro: 'elmo_palombaro', cappuccio_cucito: 'cappuccio', maschera_di_sale: 'maschera', amuleto_del_nome: 'amuleto', dente_di_shoggoth: 'dente',
    rosario_di_vertebre: 'rosario', stivali_del_guado: 'stivali', ferri_da_ghiaccio: 'ferri_ghiaccio', ancora_del_martire: 'ancora', tamburo_di_pelle: 'tamburo',
    olio_di_balena: 'elisir', polvere_nera: 'fiala_esplosiva', fiala_di_icore: 'fiala_aria', sale_benedetto: 'sale_nero', fumo_di_ambra: 'incenso', tintura_di_papavero: 'tonico',
    sangue_per_sangue: 'veleno_ragno', preghiera_spezzata: 'pergamena', sigillo_antico: 'sigillo', borsa_di_lumite: 'borsa', scrigno_del_naufrago: 'scrigno', scorciatoia: 'corda_benedetta',
    tridente_del_porto: 'tridente', mazzafrusto_del_becchino: 'mazzafrusto', martello_spaccaferro: 'martello_guerra', falcetto_delle_radici: 'falcetto', scettro_spento: 'scettro', spadone_del_carnefice: 'spadone',
    stocco_sottile: 'stocco', frusta_di_tendini: 'frusta', arco_di_costola: 'arco_lungo', ascia_del_boia: 'ascia_bipenne', alabarda_del_custode: 'alabarda', fionda_del_monello: 'fionda', cuoio_da_strisciante: 'cuoio_borchiato',
    bende_pulite: 'bende', ascia_da_lancio: 'ascia_lancio'
  };
  /* Sussurri, eventi, inganni e Vocazioni: ritagli dipinti in art/carte/<id>.webp (scripts/asset/carte_versus.py) */
  const SEGNI = { dado_limato: 'poteri/str-mille-mani' }; // chi non ha ancora un dipinto resta un segno d'osso
  function arte(c) {
    if (c.img) return `<span class="ar ar-cr"><img src="${esc(url(c.img))}" alt="" draggable="false"></span>`;
    if (OGGETTI[c.id]) return `<span class="ar ar-og"><img src="${esc(url('o_' + OGGETTI[c.id]))}" alt="" draggable="false"></span>`;
    if (!SEGNI[c.id]) return `<span class="ar ar-ca"><img src="art/carte/${esc(c.id)}.webp" alt="" draggable="false"></span>`;
    return `<span class="ar ar-sg"><img src="art/icone/${esc(SEGNI[c.id])}.svg" alt="" draggable="false"></span>`;
  }

  /* volti: una stirpe per vocazione; chi ha la stessa vocazione di un altro prende un volto diverso della stessa stirpe */
  const STIRPE = { archivista: 'gnomo', cacciatore: 'mezzorco', chirurgo: 'umano', esule: 'elfo', sangue: 'tiefling', predone: 'dragonide' };
  const PRIMO = { archivista: 'uomo-incantatore', cacciatore: 'uomo-leggero', chirurgo: 'donna-incantatore', esule: 'donna-leggero', sangue: 'uomo-leggero', predone: 'uomo-corazzato' };
  const VARIANTI = ['uomo-incantatore', 'donna-incantatore', 'uomo-leggero', 'donna-leggero', 'uomo-corazzato', 'donna-corazzato'];
  function voltoDi(vocazione, n) {
    const s = STIRPE[vocazione] ? vocazione : 'predone', p = PRIMO[s], sesso = p.split('-')[0];
    // prima l'altro sesso, poi gli altri abiti: due uguali al tavolo si distinguono subito
    const ord = [p].concat(VARIANTI.filter((v) => v !== p).sort((a, b) => (a.startsWith(sesso) - b.startsWith(sesso))));
    return `art/volti/${STIRPE[s]}-${ord[(n || 0) % ord.length]}.webp`;
  }
  function volto(g, giocatori) {
    if (/^[a-z]+-(uomo|donna)-[a-z]+$/.test(g.aspetto || '')) return `art/volti/${g.aspetto}.webp`; // l'aspetto creato da chi gioca

    const pari = (giocatori || []).filter((x) => x.vocazione === g.vocazione);
    return voltoDi(g.vocazione, Math.max(0, pari.findIndex((x) => x.id === g.id)));
  }

  /* dorso: gli archi della voragine, come nell'icona del gioco e nel QR del tavolo */
  const arco = (k, y, w) => `<ellipse cx="50" cy="${y}" rx="${34 * k}" ry="${11 * k}" fill="none" stroke="#e4dac2" stroke-opacity="${(0.25 + 0.6 * k).toFixed(2)}" stroke-width="${w}"/>`;
  const DORSO = `<svg class="dorso" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="140" fill="#14100d"/><rect x="5" y="5" width="90" height="130" fill="none" stroke="#e4dac2" stroke-opacity=".38" stroke-width=".9"/><rect x="8" y="8" width="84" height="124" fill="none" stroke="#e4dac2" stroke-opacity=".16" stroke-width=".7"/>${arco(1, 44, 1.6)}${arco(0.8, 57, 1.5)}${arco(0.61, 69, 1.4)}${arco(0.44, 80, 1.3)}${arco(0.28, 89.5, 1.2)}<path d="M16 44 46 97M84 44 54 97" stroke="#e4dac2" stroke-opacity=".2" stroke-width=".8"/><circle cx="50" cy="99" r="3.4" fill="#b3252e"/></svg>`;

  const LUMITE = '<svg class="lum" viewBox="0 0 20 24" aria-hidden="true"><path d="M10 1 17 8 14.5 21 6 23 2.5 9.5Z" fill="#e9dfc6"/><path d="M10 1 8.6 10.4 2.5 9.5ZM8.6 10.4 6 23 2.5 9.5ZM10 1 17 8 8.6 10.4Z" fill="#fffaf0"/><path d="M17 8 14.5 21 6 23 8.6 10.4Z" fill="#b9ab8b"/></svg>';

  const PIP = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  const ROT = { 1: [0, 0], 2: [90, 0], 3: [0, -90], 4: [0, 90], 5: [-90, 0], 6: [0, 180] };
  const faccia = (n) => `<i>${Array.from({ length: 9 }, (_, i) => (PIP[n].includes(i + 1) ? '<b></b>' : '<span></span>')).join('')}</i>`;
  const d6 = (n, cls) => `<span class="d6" role="img" aria-label="dado: ${n}"><span class="cubo ${cls || ''}" style="--rx:${ROT[n][0]}deg;--ry:${ROT[n][1]}deg">${[1, 2, 3, 4, 5, 6].map(faccia).join('')}</span></span>`;

  const F = { arte, volto, voltoDi, url, esc, d6, DORSO, LUMITE, OGGETTI, SEGNI, STIRPE };
  if (node) module.exports = F; else root.SQ_VSFIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
