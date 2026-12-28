"""Prepara le figure dipinte degli eroi per la camminata della storia (js/gambe.js).
Uso: python3 scripts/asset/gambe.py [nome ...]    (servono pillow, numpy, scipy, opencv-python-headless)
Per ogni figura di art/scontro scrive art/passi/<nome>.webp: la metà bassa senza le armi (sopra) e le sole armi, che restano ferme (sotto).
Le misure vanno in js/content/passi_figure.js. Tutto in frazioni dell'altezza del disegno, y dall'alto.
Un disegno nuovo: aggiungere qui [c, ys] = x dove si dividono i piedi, y dove finisce la veste; e l'arma che copre le gambe, se c'è."""
import json, os, sys
from multiprocessing import Pool
import cv2, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, label
QUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
RAZZE = [f'{r}-{g}' for r in ('dragonide', 'elfo', 'gnomo', 'halfling', 'mezzelfo', 'mezzorco', 'nano', 'tiefling', 'umano') for g in ('donna', 'uomo')]
# nell'ordine di RAZZE
TAVOLE = {
 ('corazzato', 'fronte'): [(.20,.80),(.245,.80),(.205,.86),(.255,.86),(.265,.86),(.275,.82),(.29,.84),(.34,.84),(.225,.83),(.255,.80),(.25,.86),(.265,.86),(.33,.88),(.34,.86),(.23,.84),(.255,.80),(.235,.80),(.275,.80)],
 ('corazzato', 'retro'): [(.22,.82),(.245,.80),(.205,.89),(.23,.88),(.245,.88),(.265,.82),(.23,.90),(.285,.80),(.222,.82),(.23,.76),(.29,.89),(.305,.82),(.32,.86),(.30,.84),(.237,.88),(.26,.82),(.23,.86),(.228,.80)],
 ('incantatore', 'fronte'): [(.21,.92),(.265,.90),(.21,.92),(.235,.92),(.255,.92),(.305,.88),(.25,.93),(.27,.94),(.235,.92),(.235,.87),(.24,.91),(.28,.92),(.30,.94),(.33,.94),(.235,.92),(.265,.91),(.27,.92),(.255,.91)],
 ('incantatore', 'retro'): [(.155,.92),(.188,.93),(.145,.92),(.20,.93),(.20,.92),(.222,.88),(.175,.92),(.232,.90),(.153,.93),(.18,.90),(.20,.93),(.277,.90),(.228,.93),(.258,.93),(.183,.94),(.223,.92),(.175,.93),(.158,.93)],
 ('leggero', 'fronte'): [(.21,.72),(.235,.78),(.19,.76),(.225,.78),(.265,.80),(.255,.80),(.275,.80),(.29,.76),(.19,.80),(.205,.76),(.24,.84),(.25,.82),(.30,.86),(.31,.86),(.195,.78),(.24,.78),(.21,.74),(.205,.74)],
 ('leggero', 'retro'): [(.16,.80),(.22,.76),(.187,.84),(.215,.80),(.20,.82),(.20,.78),(.225,.84),(.262,.78),(.155,.80),(.19,.78),(.203,.82),(.285,.80),(.226,.80),(.307,.80),(.18,.88),(.207,.82),(.175,.84),(.172,.78)]}
FIGURE = {f'generici/{r}-{v}-{l}': m for (v, l), t in TAVOLE.items() for r, m in zip(RAZZE, t)}
FIGURE.update({'borin-fronte': (.335,.83), 'lyra-fronte': (.165,.92), 'maren-fronte': (.205,.905), 'pip-fronte': (.24,.80), 'vesper-fronte': (.19,.80),
               'borin-retro': (.243,.82), 'lyra-retro': (.105,.94), 'maren-retro': (.165,.93), 'pip-retro': (.185,.76), 'vesper-retro': (.165,.85)})
# armi davanti alle gambe: segmenti (x0, y0, x1, y1, mezza larghezza). Aste e archi staccati dal corpo si trovano da soli
SPADE = [(.085,.61,.242,.855),(.123,.615,.285,.895),(.138,.63,.30,.90),(.187,.635,.36,.925),(.107,.655,.28,.918),(.117,.655,.317,.88),(.137,.70,.31,.935),(.172,.695,.375,.93),(.133,.615,.287,.90),
         (.117,.62,.27,.893),(.112,.655,.33,.915),(.133,.67,.37,.915),(.15,.663,.33,.892),(.127,.663,.332,.88),(.125,.63,.285,.877),(.132,.638,.292,.877),(.147,.597,.295,.897),(.187,.622,.322,.905)]
ARMI = {f'generici/{r}-corazzato-fronte': [(*s, .031 if 'nano' in r or 'gnomo' in r or 'mezzorco' in r else .024)] for r, s in zip(RAZZE, SPADE)}
for n, s in {'dragonide-uomo': (.09,.617,.19,.80,.022), 'elfo-donna': (.108,.65,.183,.813,.02), 'elfo-uomo': (.123,.65,.22,.79,.02), 'gnomo-uomo': (.108,.647,.245,.803,.026), 'halfling-uomo': (.105,.68,.20,.833,.024),
             'mezzelfo-uomo': (.058,.62,.112,.76,.016), 'mezzorco-uomo': (.108,.647,.247,.797,.028), 'nano-uomo': (.127,.672,.257,.867,.032), 'tiefling-uomo': (.082,.643,.198,.822,.022), 'umano-uomo': (.088,.60,.188,.77,.022),
             'mezzelfo-donna': (.345,.60,.262,.83,.016), 'umano-donna': (.345,.60,.30,.72,.016)}.items(): ARMI[f'generici/{n}-leggero-fronte'] = [s]
ARMI.update({'generici/dragonide-donna-leggero-retro': [(.317,.625,.25,.80,.018)], 'generici/gnomo-donna-leggero-retro': [(.353,.81,.293,.89,.016)], 'generici/mezzorco-uomo-leggero-retro': [(.322,.56,.247,.697,.026)],
             'generici/umano-donna-leggero-retro': [(.34,.615,.28,.86,.016)], 'borin-fronte': [(.14,.67,.25,.76,.022), (.27,.77,.22,.90,.04), (.17,.85,.23,.89,.03)], 'borin-retro': [(.38,.62,.55,.74,.028), (.585,.72,.51,.89,.05), (.45,.85,.51,.89,.03)]})

# dal 28 dicembre: razze nuove, a gruppi. (corazzato, incantatore, leggero) davanti e poi di schiena; la spada del corazzato e, se c'è, il pugnale del leggero
NUOVE = {
 'aasimar-donna': [(.235,.80),(.225,.92),(.205,.74),(.225,.86),(.185,.94),(.165,.76),(.135,.63,.268,.854,.021),None],
 'aasimar-uomo': [(.255,.80),(.27,.90),(.22,.76),(.25,.80),(.225,.93),(.225,.80),(.12,.61,.27,.828,.022),(.09,.645,.214,.775,.022)],
 'duergar-donna': [(.30,.86),(.32,.92),(.295,.82),(.30,.84),(.23,.91),(.225,.82),(.13,.67,.292,.902,.036),None],
 'duergar-uomo': [(.335,.84),(.36,.92),(.32,.80),(.28,.80),(.23,.92),(.295,.78),(.148,.67,.322,.897,.038),(.125,.68,.288,.866,.034)],
 'changeling-donna': [(.285,.785),(.25,.92),(.21,.76),(.22,.84),(.22,.94),(.16,.80),(.17,.652,.303,.946,.02),None],
 'changeling-uomo': [(.285,.76),(.265,.90),(.212,.77),(.24,.79),(.205,.90),(.205,.75),(.17,.634,.327,.943,.02),(.084,.652,.16,.81,.02)],
 'goblin-donna': [(.30,.74),(.33,.91),(.28,.75),(.25,.82),(.31,.90),(.225,.79),(.157,.68,.31,.985,.04),None],
 'goblin-uomo': [(.325,.74),(.35,.90),(.275,.75),(.285,.81),(.35,.92),(.24,.75),(.147,.686,.356,.962,.042),(.132,.74,.272,.875,.034)],
 'hobgoblin-donna': [(.27,.75),(.225,.86),(.21,.75),(.235,.81),(.20,.90),(.177,.78),(.10,.647,.298,.96,.03),None],
 'hobgoblin-uomo': [(.275,.74),(.28,.84),(.255,.73),(.265,.80),(.24,.85),(.247,.77),(.118,.63,.34,.953,.034),(.065,.62,.178,.80,.024)],
 'ferrato-donna': [(.215,.75),(.195,.88),(.20,.72),(.212,.77),(.164,.92),(.16,.71),(.093,.61,.264,.893,.024),(.064,.60,.139,.77,.018)],
 'ferrato-uomo': [(.24,.76),(.28,.87),(.216,.71),(.26,.73),(.227,.91),(.214,.70),(.125,.636,.318,.918,.024),(.073,.603,.207,.773,.02)],
 'bugbear-donna': [(.36,.86),(.335,.87),(.365,.86),(.29,.86),(.30,.94),(.285,.81),(.18,.693,.373,.897,.035),(.092,.65,.212,.83,.03)],
 'bugbear-uomo': [(.36,.855),(.39,.885),(.37,.82),(.313,.855),(.28,.94),(.28,.82),(.193,.661,.513,.934,.036),(.164,.673,.34,.83,.03)],
 'lucertola-donna': [(.22,.79),(.26,.875),(.231,.77),(.246,.78),(.20,.917),(.1875,.76),(.115,.604,.2875,.854,.024),None],
 'lucertola-uomo': [(.267,.76),(.3125,.89),(.267,.75),(.30,.777),(.245,.93),(.27,.75),(.115,.61,.34,.885,.026),(.10,.58,.225,.74,.022)],
 'coboldo-donna': [(.25,.80),(.245,.91),(.23,.76),(.277,.83),(.19,.945),(.197,.80),(.13,.67,.297,.867,.03),None],
 'coboldo-uomo': [(.257,.77),(.30,.91),(.253,.77),(.253,.81),(.222,.92),(.25,.78),(.13,.66,.345,.853,.032),(.137,.66,.261,.805,.028)],
 'kenku-donna': [(.25,.736),(.27,.887),(.232,.736),(.28,.747),(.178,.94),(.19,.736),(.16,.61,.344,.833,.024),None],
 'kenku-uomo': [(.322,.73),(.318,.878),(.292,.72),(.305,.75),(.24,.92),(.275,.73),(.193,.62,.419,.852,.028),(.103,.61,.221,.80,.024)],
 'tabaxi-donna': [(.23,.70),(.23,.8875),(.16,.69),(.23,.727),(.14,.935),(.198,.727),(.142,.613,.318,.84,.022),(.057,.623,.166,.797,.018)],
 'tabaxi-uomo': [(.299,.71),(.32,.883),(.223,.69),(.25,.73),(.218,.92),(.229,.71),(.18,.637,.382,.864,.023),(.081,.628,.195,.807,.022)],
 'goliath-donna': [(.24,.76),(.235,.92),(.225,.78),(.265,.80),(.145,.93),(.17,.80),(.092,.625,.288,.872,.026),None],
 'goliath-uomo': [(.265,.78),(.28,.91),(.235,.76),(.28,.78),(.235,.86),(.245,.78),(.12,.625,.352,.874,.028),(.077,.65,.185,.826,.024)]}
for n, (*m, spada, pugnale) in NUOVE.items():
    for (l, v), q in zip([(l, v) for l in ('fronte', 'retro') for v in ('corazzato', 'incantatore', 'leggero')], m): FIGURE[f'generici/{n}-{v}-{l}'] = q
    ARMI[f'generici/{n}-corazzato-fronte'] = [spada]
    if pugnale: ARMI[f'generici/{n}-leggero-fronte'] = [pugnale]

# la coda dell'uomo lucertola resta ferma mentre le gambe vanno: una fila di punti (x, y, mezza larghezza), e tutto ciò che sta a sinistra del suo bordo è coda
CODE = {
 'donna-corazzato-fronte': [(0.04,0.66,0.035),(0.04,0.71,0.035),(0.047,0.81,0.033),(0.07,0.885,0.027),(0.108,0.927,0.016)],
 'donna-incantatore-fronte': [(0.045,0.66,0.036),(0.045,0.71,0.036),(0.048,0.81,0.034),(0.067,0.885,0.027),(0.1,0.94,0.016)],
 'donna-leggero-fronte': [(0.045,0.66,0.035),(0.045,0.71,0.035),(0.048,0.81,0.032),(0.07,0.885,0.03),(0.11,0.93,0.018)],
 'uomo-corazzato-fronte': [(0.05,0.66,0.036),(0.047,0.704,0.036),(0.05,0.81,0.034),(0.078,0.89,0.027),(0.12,0.9375,0.016)],
 'uomo-incantatore-fronte': [(0.09,0.66,0.032),(0.09,0.704,0.032),(0.083,0.81,0.033),(0.1,0.89,0.028),(0.147,0.95,0.018)],
 'uomo-leggero-fronte': [(0.055,0.66,0.036),(0.053,0.704,0.036),(0.048,0.81,0.032),(0.069,0.89,0.027),(0.12,0.95,0.019)],
 'donna-corazzato-retro': [(0.155,0.66,0.05),(0.137,0.708,0.055),(0.133,0.81,0.046),(0.167,0.896,0.038),(0.215,0.948,0.018)],
 'donna-incantatore-retro': [(0.075,0.66,0.045),(0.064,0.708,0.045),(0.054,0.81,0.041),(0.074,0.896,0.035),(0.135,0.9625,0.017)],
 'donna-leggero-retro': [(0.065,0.66,0.048),(0.053,0.708,0.047),(0.041,0.81,0.041),(0.064,0.896,0.037),(0.12,0.9625,0.018)],
 'uomo-corazzato-retro': [(0.17,0.66,0.055),(0.156,0.704,0.06),(0.1375,0.81,0.051),(0.162,0.89,0.043),(0.23,0.965,0.018)],
 'uomo-incantatore-retro': [(0.125,0.66,0.053),(0.116,0.704,0.055),(0.103,0.81,0.047),(0.124,0.89,0.042),(0.19,0.975,0.018)],
 'uomo-leggero-retro': [(0.147,0.66,0.055),(0.12,0.746,0.051),(0.107,0.83,0.046),(0.126,0.89,0.042),(0.195,0.975,0.018)]}
CODE = {f'generici/lucertola-{n}': p for n, p in CODE.items()}

# la coda del tabaxi passa davanti a una gamba: si stacca come un'arma
for n, l, p in (('donna-corazzato', .027, [(.166,.613),(.157,.708),(.174,.783),(.204,.85)]), ('donna-incantatore', .022, [(.132,.69),(.155,.783),(.18,.868)]), ('donna-leggero', .025, [(.153,.613),(.142,.708),(.125,.783),(.096,.85)]),
                ('uomo-corazzato', .027, [(.174,.628),(.176,.713),(.195,.788),(.23,.854)]), ('uomo-incantatore', .025, [(.183,.694),(.193,.788),(.212,.864)]), ('uomo-leggero', .027, [(.17,.628),(.17,.73),(.183,.798),(.204,.854)])):
    ARMI.setdefault(f'generici/tabaxi-{n}-retro', []).extend((*a, *b, l) for a, b in zip(p, p[1:]))

# dove la ricerca da sola sbaglia piede, la cucitura è segnata a mano: [y, x]
A_MANO = {
 'generici/coboldo-donna-corazzato-retro': [(0.83, 0.277), (1, 0.277)],
 'generici/coboldo-uomo-corazzato-retro': [(0.81, 0.253), (1, 0.253)],
 'generici/coboldo-uomo-incantatore-retro': [(0.92, 0.222), (1, 0.222)],
 'generici/coboldo-donna-leggero-retro': [(0.8, 0.197), (1, 0.197)],
 'generici/coboldo-uomo-leggero-retro': [(0.78, 0.25), (1, 0.25)],
 'generici/kenku-donna-corazzato-retro': [(0.747, 0.28), (1, 0.28)],
 'generici/kenku-donna-leggero-retro': [(0.736, 0.19), (1, 0.19)],
 'generici/tabaxi-donna-corazzato-retro': [(0.727, 0.23), (1, 0.23)],
 'generici/tabaxi-donna-leggero-retro': [(0.727, 0.198), (1, 0.198)],
 'generici/tabaxi-uomo-corazzato-retro': [(0.73, 0.25), (1, 0.25)],
 'generici/tabaxi-uomo-leggero-retro': [(0.71, 0.229), (1, 0.229)],
 'generici/tabaxi-donna-incantatore-retro': [(0.935, 0.14), (1, 0.14)],
 'generici/coboldo-donna-incantatore-fronte': [(.91, .243), (.95, .25), (1, .27)],
 'generici/ferrato-donna-corazzato-retro': [(0.77, 0.217),(1, 0.214)],
 'generici/ferrato-donna-leggero-retro': [(0.71, 0.166),(1, 0.162)],
 'generici/bugbear-donna-leggero-fronte': [(0.86, 0.32),(0.9, 0.32),(0.95, 0.335),(1, 0.345)],
 'generici/bugbear-uomo-incantatore-retro': [(0.94, 0.28),(1, 0.28)],
 'generici/lucertola-donna-incantatore-fronte': [(0.875, 0.245),(0.95, 0.25),(1, 0.262)],
 'generici/lucertola-donna-corazzato-retro': [(0.78, 0.243),(1, 0.24)],
 'generici/lucertola-donna-leggero-fronte': [(0.77, 0.248),(0.88, 0.245),(0.93, 0.25),(0.97, 0.265),(1, 0.27)],
 'generici/lucertola-uomo-corazzato-retro': [(0.777, 0.302),(1, 0.302)],
 'generici/lucertola-uomo-leggero-retro': [(0.75, 0.27),(1, 0.27)],
 'generici/gnomo-donna-leggero-fronte': [(.80,.265),(.86,.252),(.90,.255),(.93,.27),(.95,.285),(.965,.292),(.975,.30),(1,.31)],
 'generici/halfling-uomo-leggero-fronte': [(.76,.285),(.82,.27),(.88,.262),(.91,.272),(.94,.295),(.96,.313),(.975,.325),(1,.33)],
 'generici/tiefling-donna-leggero-fronte': [(.78,.205),(.84,.193),(.90,.195),(.92,.203),(.945,.218),(.96,.23),(.98,.24),(1,.245)],
 'generici/umano-donna-leggero-fronte': [(.74,.22),(.80,.208),(.88,.205),(.92,.215),(.94,.228),(.96,.24),(.97,.255),(1,.26)],
 'generici/elfo-donna-corazzato-fronte': [(.86,.212),(.90,.217),(.93,.222),(.95,.235),(.965,.25),(.975,.262),(1,.265)],
 'generici/aasimar-donna-corazzato-fronte': [(.80,.235),(.86,.225),(.90,.222),(.93,.24),(.95,.262),(.97,.27),(1,.275)],
 'generici/aasimar-donna-leggero-fronte': [(.74,.21),(.82,.20),(.88,.20),(.91,.21),(.94,.235),(.97,.245),(1,.25)],
 'generici/aasimar-donna-leggero-retro': [(.76,.17),(.85,.17),(.92,.165),(.96,.17),(1,.175)],
 'generici/aasimar-uomo-corazzato-retro': [(.80,.25),(.88,.243),(.93,.237),(1,.24)],
 'generici/aasimar-uomo-incantatore-retro': [(.93,.215),(1,.225)],
 'generici/goliath-uomo-leggero-retro': [(.78,.25),(.86,.246),(.92,.24),(1,.245)],
 'generici/goblin-donna-leggero-fronte': [(.77, .272),(.908, .29),(.95, .316),(.98, .337),(1, .34)],
 'generici/goblin-donna-leggero-retro': [(.78, .222),(.86, .217),(.95, .215),(1, .22)],
 'generici/goblin-donna-incantatore-fronte': [(.92, .34),(.95, .343),(1, .35)],
 'generici/goblin-uomo-leggero-fronte': [(.77, .264),(.895, .278),(.948, .295),(.98, .316),(1, .32)],
 'generici/hobgoblin-donna-corazzato-fronte': [(.755, .255),(.89, .265),(.92, .275),(1, .27)],
 'generici/hobgoblin-uomo-leggero-fronte': [(.737, .255),(.894, .257),(.933, .276),(.97, .29),(1, .295)],
 'generici/changeling-donna-corazzato-fronte': [(.77, .277),(.893, .286),(.93, .3),(.964, .309),(1, .312)],
 'generici/changeling-donna-leggero-fronte': [(.75, .205),(.875, .205),(.92, .221),(.955, .248),(1, .255)],
 'generici/changeling-donna-leggero-retro': [(.795, .166),(.91, .171),(1, .175)],
 'generici/changeling-donna-corazzato-retro': [(.84, .22),(.93, .223),(1, .225)],
 'generici/changeling-uomo-leggero-retro': [(.74, .202),(.866, .205),(1, .205)],
 'generici/changeling-uomo-corazzato-retro': [(.79, .2375),(.9375, .243),(1, .243)],
 'generici/changeling-uomo-corazzato-fronte': [(.75, .277),(.884, .282),(.92, .295),(.955, .307),(1, .31)],
 'pip-fronte': [(.76,.235),(.80,.222),(.86,.218),(.89,.222),(.92,.242),(.945,.262),(.965,.277),(.98,.285),(1,.29)]}

def segmenti(h, w, segs):
    yy, xx = np.mgrid[0:h, 0:w] / h; m = np.zeros((h, w), bool)
    for x0, y0, x1, y1, s in segs:
        dx, dy = x1 - x0, y1 - y0; t = np.clip(((xx - x0) * dx + (yy - y0) * dy) / (dx * dx + dy * dy), 0, 1)
        m |= np.hypot(xx - x0 - dx * t, yy - y0 - dy * t) < s
    return m

def staccate(a, c, BASTONE):
    """bastoni, archi e pugnali di lato: righe di disegno separate dal corpo, strette e lunghe"""
    h, w = a.shape; m = np.zeros((h, w), bool)
    for y in range(h // 2, h):
        r = np.flatnonzero(np.diff(np.r_[0, a[y] > .3, 0].astype(int))).reshape(-1, 2)
        if len(r) < 2: continue
        corpo = max(r, key=lambda q: (q[0] <= c * h <= q[1], q[1] - q[0]))
        for q in r:
            if q[0] is not corpo[0] and q[1] - q[0] < .07 * h and (q[0] > (c + .08) * h or q[1] < (c - .10) * h): m[y, q[0]:q[1]] = True
    z, n = label(m, np.ones((3, 3)))
    yy, xx = np.mgrid[0:h, 0:w]; pezzi = sorted((np.where(z == i) for i in range(1, n + 1)), key=lambda q: -np.ptp(q[0])); tieni = np.zeros((h, w), bool)
    for y, x in pezzi:
        if np.ptp(y) < .06 * h: continue
        tieni[y, x] = True
        # un bastone è dritto: si prolunga la sua linea anche dove tocca la veste
        largo = np.median(np.bincount(y - y.min())); k, q = np.polyfit(y, x, 1); dritto = np.abs(x - k * y - q).max() < largo
        if BASTONE and largo < .035 * h and dritto and abs(k) < .12: tieni |= (np.abs(xx - k * yy - q) < largo * .62 + 1) & (yy > h // 2)
    return tieni & (a > .02)

def cucitura(im, c, ys, retro):
    """la linea scura fra le due gambe, dalla veste ai piedi. Davanti la punta del piede vicino passa sotto quello lontano: in basso si cerca più a destra"""
    h, w = im.shape[:2]; L = gaussian_filter(im[..., :3].mean(-1) * im[..., 3], 1); a = int(ys * h); r = int(.05 * h); cx = int(c * h)
    col = np.arange(max(0, cx - r), min(w, cx + r + (0 if retro else int(.08 * h)))); C = L[a:, col] + np.minimum(1, abs(col - cx) / r) * .03
    for y in range(len(C)): C[y, col > cx + r + max(0, (a + y) / h - .93) * 1.6 * h] += 1
    K = C.copy(); B = np.zeros(C.shape, int)
    for y in range(1, len(C)):
        for j in range(len(col)):
            lo, hi = max(0, j - 7), min(len(col), j + 8); q = K[y - 1, lo:hi] + abs(np.arange(lo, hi) - j) * .012; b = q.argmin(); K[y, j] += q[b]; B[y, j] = lo + b
    j = K[-1].argmin(); s = np.zeros(len(C))
    for y in range(len(C) - 1, -1, -1): s[y] = col[j]; j = B[y, j]
    s = np.convolve(np.pad(s, 2, mode='edge'), np.ones(5) / 5, 'valid')
    # un pezzetto di piede rimasto dalla parte sbagliata torna con il suo piede
    xx = np.arange(w)[None, :]; pieno = im[a:, :, 3] > .3
    for lato in (0 if retro else 1,):
        z, n = label(pieno & ((xx >= s[:, None]) if lato else (xx < s[:, None])))
        if n < 2: continue
        grandi = np.bincount(z.ravel())[1:]
        for i in range(1, n + 1):
            y, x = np.where(z == i)
            if i - 1 == grandi.argmax() or len(y) > .25 * grandi.max() or (y.min() + a) / h < .925 or np.ptp(x) > .09 * h or abs(x.mean() / h - c) > .17: continue
            for q in np.unique(y): s[q] = max(s[q], x[y == q].max() + 2) if lato else min(s[q], x[y == q].min() - 1)
    s = s / h
    return [round(float(v), 4) for v in np.interp(np.linspace(0, 1, 32), np.linspace(0, 1, len(s)), s)]

def a_mano(nome, ys):
    q = A_MANO.get(nome); return q and [round(float(v), 4) for v in np.interp(np.linspace(ys, 1, 32), *zip(*q))]

def prepara(nome):
    c, ys = FIGURE[nome]; im = np.array(Image.open(f'{QUI}/art/scontro/{nome}.webp').convert('RGBA')); h, w = im.shape[:2]
    A = segmenti(h, w, ARMI.get(nome, [])) | staccate(im[..., 3] / 255, c, any(k in nome for k in ('incantatore', 'lyra', 'vesper'))); sotto = im.copy(); arma = im.copy()
    m = cv2.dilate(A.astype('uint8'), np.ones((5, 5)))
    if A.any():
        al = cv2.inpaint(im[..., 3], m, 5, cv2.INPAINT_TELEA); rgb = cv2.inpaint(im[..., :3].copy(), m, 5, cv2.INPAINT_TELEA)
        sotto[m > 0] = np.dstack([rgb, al])[m > 0]
    if nome in CODE:
        x, y, l = zip(*CODE[nome]); r = np.arange(h) / h; K = (np.arange(w)[None] / h <= (np.interp(r, y, x) + np.interp(r, y, l) + .004)[:, None]) & (r >= y[0])[:, None]
        sotto[..., 3] = (sotto[..., 3] * gaussian_filter((~K).astype(float), .6)).astype('uint8'); A = A | K
    arma[..., 3] = (arma[..., 3] * gaussian_filter(A.astype(float), .6)).astype('uint8')
    meta = h // 2; foglio = np.vstack([sotto[meta:], arma[meta:]]); foglio[foglio[..., 3] == 0] = 0
    f = f'{QUI}/art/passi/{nome}.webp'; os.makedirs(os.path.dirname(f), exist_ok=True); Image.fromarray(foglio).save(f, quality=80, method=6)
    return {'c': c, 'ys': ys, 's': a_mano(nome, ys) or cucitura(sotto / 255., c, ys, nome.endswith('retro'))}

if __name__ == '__main__':
    F = f'{QUI}/js/content/passi_figure.js'; nomi = sys.argv[1:] or list(FIGURE); dati = {}
    if os.path.exists(F) and sys.argv[1:]: t = open(F).read(); dati = json.loads(t[t.index('{', t.index('FIGURE')):t.index(';\n', t.index('FIGURE'))])
    with Pool() as squadra: dati.update(zip(nomi, squadra.map(prepara, nomi)))
    righe = ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, separators=(",", ":"))}' for k, v in sorted(dati.items()))
    open(F, 'w').write('''/* Il Baratro — misure delle gambe degli eroi dipinti, per la camminata (js/gambe.js). Scritto da scripts/asset/gambe.py: non toccare a mano.
   c = dove si dividono i piedi, ys = dove finisce la veste, s = la linea fra le due gambe da ys ai piedi. Frazioni dell'altezza del disegno. */
(function (root) {
  'use strict';
  const FIGURE = {\n''' + righe + '''\n};
  if (typeof module !== 'undefined' && module.exports) module.exports = { FIGURE };
  else root.SQ_PASSI_FIGURE = FIGURE;
})(typeof window !== 'undefined' ? window : globalThis);
''')
    print(len(nomi), 'figure')
