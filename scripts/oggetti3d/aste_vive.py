#!/usr/bin/env python3
"""Bastoni, mazze, martelli, lance, archi e balestre nei quattro aspetti: art/armi3d/<id>_<grado>.glb
Uso: python aste_vive.py [id[:grado] ...]    (numpy, scipy, pillow: niente Blender). Stesso formato di ascia_viva.py e spade_vive.py, da cui vengono gli attrezzi.
Ogni arma è montata con pochi pezzi: tubi (aste, teste, anelli), lame a rombo (punte, alette) e cristalli. I materiali stanno su un foglio solo, rifatto per ogni arma alle sue misure.
Metri; origine nella mano destra; z lungo l'asta verso la testa, x verso dove si colpisce, y lo spessore.
Archi: la mano (sinistra) nell'impugnatura, z lungo i flettenti, x dove va la freccia. Balestre: z dove va il dardo, x in basso, l'arco è lungo y."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
import ascia_viva as A
import spade_vive as V
from ascia_viva import L, SS, liscio, mischia, riccio, srgb, giu, ACCIAIO, FERRO, BRONZO, RUGGINE
from spade_vive import BRACE, FERRI, Forma, foglio, ferro, cuoio, pietra_foglio

V.FOGLI.clear(); V.FOGLI.update({'legno': (6, 6, 244, 1012), 'presa': (264, 6, 180, 496), 'barra': (264, 516, 180, 240), 'pietra': (264, 770, 180, 248), 'ferro': (458, 6, 240, 496), 'lama': (712, 6, 306, 496), 'testa': (458, 516, 380, 502), 'corda': (852, 516, 166, 502)})
FINE = 768   # lato dell'immagine finale: sono armi sottili, di più non si vede

# ---------- materiali ----------
def legno(g):
    c = np.float32({0: (.125, .070, .036), 1: (.105, .046, .022), 2: (.036, .024, .019), 3: (.022, .017, .015)}[g])
    def f(s, U, Z, nuvole):
        fibra, vene, n = nuvole(.22, .0035, 3), nuvole(.16, .016, 3), nuvole(.03, .02); anelli = .5 + .5 * np.sin(vene * 34); s['met'][:] = 0; s['col'][:] = c * (.55 + .75 * fibra * (.6 + .4 * anelli) + .15 * n)[..., None]; s['ruv'][:] = .60 - .16 * fibra; s['D'] += (fibra - .5) * .0005
        if g == 0: k = liscio(.012, .0, np.abs(vene - .42)) * (n > .4); s['D'] -= k * .0010; s['col'][:] *= (1 - .6 * k)[..., None]   # crepe del legno
        if g >= 2:   # la lumite scorre nelle venature; a +3 le riempie
            k = (1 - liscio(.004, .017 if g == 2 else .028, np.abs(vene - .5))) * liscio(*((.45, .85) if g == 2 else (.15, .75)), Z / Z.max()); s['luce'][:] = k * .85; s['col'][:] = mischia(s['col'], BRACE, k * .8); s['D'] -= k * .0005
    return f
def corda(g):
    def f(s, U, Z, nuvole):
        t = .5 + .5 * np.sin((U * 3 + Z / .010) * 2 * np.pi); s['met'][:] = 0; s['ruv'][:] = .7; s['D'] += t * .0006; s['col'][:] = np.float32([(.30, .24, .16), (.42, .36, .26), (.30, .27, .24), (.34, .13, .03)][g]) * (.45 + .6 * t)[..., None]
        if g == 3: s['luce'][:] = .35 + .3 * t
    return f
def strati(s, g, X, Z, nuvole):
    """acciaio a strati, uguale a quello delle spade"""
    n1, n2, gr = nuvole(.05, .04, 5), nuvole(.014, .014), nuvole(.002, .002, 2)
    if g == 0:
        r = liscio(.58, .88, n1 * .6 + n2 * .4); s['col'][:] = mischia(mischia(np.broadcast_to(FERRO * 1.45, s['col'].shape), ACCIAIO * .75, .5 * n2), RUGGINE, r * .75) * (.86 + .28 * gr)[..., None]; s['met'][:] = 1 - .75 * r; s['ruv'][:] = .44 + .2 * n2 + .26 * r; s['D'] += (n2 - .5) * .0004
    else:
        v = liscio(.22, .78, .5 + .5 * np.sin((Z * 60 + n1 * 11 + n2 * 3.5 + X * 420) * 2.1)); a, b = {1: (.66, .86), 2: (.070, .22), 3: (.040, .125)}[g]; s['col'][:] = ((a + (b - a) * v) * (.93 + .14 * gr))[..., None] * np.float32([.95, .98, 1.03]); s['ruv'][:] = (.27 if g == 1 else .42) - .10 * v + .06 * n2; s['D'] += v * .00005
    return n1, n2
def incidi(s, g, o, posto, n2):
    """solco a bulino (+1) o pieno di lumite (+2, +3); o = distanza dal tratto in metri"""
    if g == 0: return
    par = (1 - liscio(.0, .0013, o)) * posto; s['D'] -= par * .0009; s['col'][:] *= (1 - .82 * par)[..., None]; s['ruv'][:] = mischia(s['ruv'], .55, par)
    if g > 1: d = (1 - liscio(.0002, .0007, o)) * posto; s['col'][:] = mischia(s['col'], BRACE, d); s['met'][:] = mischia(s['met'], 0., d); s['luce'][:] = np.maximum(s['luce'], d * (.55 + .4 * n2))
def lama(g, larga, lungo, rng):
    """lama a rombo: quattro facce, il filo dove il giro vale 0 e mezzo. e = distanza dal filo (0) alla costola (1)"""
    def f(s, U, Z, nuvole):
        e = 1 - np.abs((U * 4) % 2 - 1); e = np.where((U * 4) % 2 < 1, (U * 4) % 1, 1 - (U * 4) % 1); X = e * larga; n1, n2 = strati(s, g, X, Z, nuvole); m = 1 - liscio(.26, .30, e); mola = nuvole(.0012, .2, 2)
        s['col'][:] = mischia(s['col'], np.float32([(.45, .44, .42), (.93, .92, .90), (.60, .60, .61), (.60, .60, .61)][g]) * (.80 + .25 * mola[..., None]), m * (.8 if g == 0 else 1)); s['ruv'][:] = mischia(s['ruv'], .28 + .12 * mola, m); k = np.exp(-((e - .28) / .03) ** 2); s['D'] -= k * .0005 - m * .0003
        q = Z / lungo; incidi(s, g, np.abs(e - .74 - .10 * np.sin(Z / larga * 2.4)) * larga, liscio(.06, .10, q) * liscio(.92, .80, q), n2)
        if g == 3:   # la pietra ha preso il filo
            nc = 170; semi = np.stack([rng.uniform(0, 4, nc), rng.uniform(0, lungo, nc)], 1); sc = np.array([larga, .55]); P = np.stack([(U * 4)[::2, ::2].ravel(), Z[::2, ::2].ravel()], 1); di, qi = cKDTree(semi * sc).query(P * sc, k=2); fm = U[::2, ::2].shape; su = lambda a, modo=Image.BILINEAR: np.asarray(Image.fromarray(a.reshape(fm).astype(np.float32)).resize(U.shape[::-1], modo)); u = semi[:, 0] % 2; es = np.where(u < 1, u, 2 - u); caso = rng.random(nc)
            vivo = su((es < .26 + .40 * semi[:, 1] / lungo + .15 * caso)[qi[:, 0]], Image.NEAREST); vivo = np.maximum(vivo, 1. * (e < .10)); tono = su(caso[qi[:, 0]], Image.NEAREST); costa = 1 - liscio(.0002, .0010, su(di[:, 1] - di[:, 0])); piano = su(((P - semi[qi[:, 0]]) * sc * rng.normal(0, .45, (nc, 2))[qi[:, 0]]).sum(1)); dietro = nd.distance_transform_edt(vivo > .5) * lungo / U.shape[0]
            s['D'][:] = mischia(s['D'], piano + tono * .0008 - costa * .0005, vivo); s['col'][:] = mischia(s['col'], np.float32([.20, .072, .014]) * (.25 + 1.25 * tono[..., None] ** 1.5) + np.float32([.16, .10, .04]) * tono[..., None], vivo); s['col'][:] = mischia(s['col'], np.float32([.80, .52, .24]), vivo * costa * .45); s['met'][:] *= 1 - vivo; s['ruv'][:] = mischia(s['ruv'], .07 + .12 * tono, vivo); s['luce'][:] = s['luce'] * (1 - vivo) + vivo * (.008 + .07 * tono ** 3 + .62 * np.exp(-dietro / .0022) * (.35 + .65 * tono) + .22 * costa * np.exp(-dietro / .006))
    return f
def testa(g, giro, lungo):
    """fianco di un martello: quattro facce uguali, con due volute che si guardano"""
    def f(s, U, Z, nuvole):
        l = giro / 4; a = ((U * 4) % 1 - .5) * l; z = Z - lungo / 2; n1, n2 = strati(s, g, a, Z, nuvole); r0 = min(l, lungo) * .16; T = []
        for sx in (1, -1):
            for sz in (1, -1): r = riccio(l * .03, lungo * .06, r0 * 1.15, 62, -1, 1.3); T.append((r * [sx, sz], np.linspace(.0016, .0008, len(r))))
        T.append((np.array([[-l * .26, 0], [l * .26, 0]]), np.array([.0012, .0012]))); T.append((np.array([[0, -lungo * .30], [0, lungo * .30]]), np.array([.0012, .0012]))); o = V.distanza_tratti(T, U.shape, a, z, None); incidi(s, g, o, 1 - liscio(l * .36, l * .40, np.abs(a)), n2)
        b = np.minimum(l / 2 - np.abs(a), lungo / 2 - np.abs(z)); k = np.exp(-((b - l * .09) / .0010) ** 2); s['D'] -= k * .0007; s['col'][:] = mischia(s['col'], BRONZO * (.7 + .4 * n2[..., None]), k * .9 * (g > 0)); c = np.exp(-(b / .0022) ** 2); s['col'][:] = mischia(s['col'], ACCIAIO * (1.3 if g == 1 else .8), c * .6)
    return f

# ---------- pezzi ----------
class Arma(Forma):
    def __init__(s, g): super().__init__(); s.g = g; s.rng = np.random.default_rng(7)
    def asta(s, a, b, r, forma=None, K=12):
        """legno da a a b; forma(t) allarga o stringe"""
        t = np.linspace(0, 1, 13); m = np.ones(13) if forma is None else np.array([forma(k) for k in t]); r_ = r * m; r_[0] *= .9; s.tubo([(0, 0, a + (b - a) * k) for k in t], r_, r_, 'legno', K); [s.tubo([(0, 0, z), (0, 0, z + d * .004), (0, 0, z + d * .005)][::d], *[np.array([r * m[i] * .9, r * m[i] * .6, 0])[::d]] * 2, 'barra', K) for z, d, i in ((a, -1, 0), (b, 1, -1))]
    def presa(s, a, b, r): t = np.linspace(0, 1, 9); m = 1.10 + .10 * np.sin(np.pi * t); m[[0, -1]] = .98; s.tubo([(0, 0, a + (b - a) * k) for k in t], r * m, r * m, 'presa', 12); [s.anello(z, r * 1.22, .011) for z in (a, b)]
    def anello(s, z, r, alto=.010, nome='barra'): k = np.array([-.5, -.46, -.22, .22, .46, .5]); m = np.array([.55, .92, 1.08, 1.08, .92, .55]); s.tubo([(0, 0, z + q * alto) for q in k], r * m, r * m, nome, 12)
    def tornito(s, profilo, nome='ferro', K=14, schiaccia=1.): p = np.array(profilo, float); s.tubo([(0, 0, z) for z, _ in p], p[:, 1], p[:, 1] * schiaccia, nome, K)
    def rombo(s, linea, largo, spesso, nome='lama', v=(0, 1)):
        """lama a quattro facce piatte lungo una linea nel piano xz; largo può essere una coppia di liste (davanti, dietro)"""
        c = np.asarray(linea, float); n = len(c); fr, re = (np.broadcast_to(q, n) for q in (largo if isinstance(largo, tuple) else (largo, largo))); sp = np.broadcast_to(spesso, n); t = np.gradient(c, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); e1 = np.stack([t[:, 2], 0 * t[:, 0], -t[:, 0]], 1); e2 = np.array([0, 1., 0]); q = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]); q = v[0] + (v[1] - v[0]) * q / q[-1]; x0, y0, w, h = V.FOGLI[nome]
        R = np.stack([c + e1 * fr[:, None], c + e2 * sp[:, None], c - e1 * re[:, None], c - e2 * sp[:, None]], 1)
        for f in range(4):
            a, b = R[:, f], R[:, (f + 1) % 4]; P = np.stack([a, b], 1).reshape(-1, 3); fuori = ((a + b) / 2 - c).mean(0); N = np.cross(b - a, np.gradient(c, axis=0) + 1e-9); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); N = np.where((N @ fuori)[:, None] < 0, -N, N); N[np.linalg.norm(b - a, axis=1) < .0008] = N[n // 2]
            UV = np.stack([np.stack([np.full(n, (x0 + 2 + (f + k) / 4 * (w - 4)) / L), (y0 + 2 + (1 - q) * (h - 4)) / L], 1) for k in (0, 1)], 1).reshape(-1, 2); s.dato(P, np.repeat(N, 2, 0), UV, [k for i in range(n - 1) for k in ((2 * i, 2 * i + 1, 2 * i + 2), (2 * i + 1, 2 * i + 3, 2 * i + 2))])
    def punta(s, z, lungo, largo, spesso, base=.35, x=0., piega=0.):
        """foglia di lancia; a 0 tacche, a +3 denti di pietra"""
        t = np.linspace(0, 1, 15 if s.g in (0, 3) else 9); m = np.where(t < .22, base + (1 - base) * np.sin(np.clip(t / .22, 0, 1) * np.pi / 2), ((1 - t) / .78) ** .85 * (1 + .18 * np.sin(np.clip((t - .22) / .78, 0, 1) * np.pi))) * largo * (1, 1.04, 1.12, 1.16)[s.g]; a, b = m.copy(), m.copy()
        if s.g == 0: a[7] *= .80; b[10] *= .78
        if s.g == 3:
            for q, i0 in ((a, 3), (b, 4)): q[i0:-1:2] *= 1.24; q[i0 + 1:-1:2] *= .86
        s.rombo(np.stack([x + piega * t ** 2, 0 * t, z + lungo * t], 1), (a, b), np.maximum(spesso * (1 - .75 * t), .0004))
    def gira(s, dal, ang, asse=2, c=(0, 0, 0)):
        """ruota i vertici aggiunti da `dal` in poi attorno a un asse (0 x, 1 y, 2 z)"""
        k, q = np.cos(ang), np.sin(ang); i, j = [(1, 2), (2, 0), (0, 1)][asse]; M = np.eye(3); M[i, i] = M[j, j] = k; M[i, j] = -q; M[j, i] = q; c = np.array(c, float); s.P[dal:] = ((np.array(s.P[dal:]) - c) @ M.T + c).tolist(); s.N[dal:] = (np.array(s.N[dal:]) @ M.T).tolist()
    def ciuffo(s, z, r, lungo, n=4, su=.8, grosso=.010):
        for i in range(n): a = i / n * 2 * np.pi + .4; s.cristallo((np.cos(a) * r, np.sin(a) * r, z), (np.cos(a), np.sin(a), su), lungo * s.rng.uniform(.7, 1.15), grosso * s.rng.uniform(.8, 1.1), s.rng)
    def artigli(s, z, r, alto, n=4, grosso=.006, pancia=1.7):
        """rebbi che salgono e si chiudono attorno a una pietra"""
        for i in range(n): b = len(s.P); t = np.linspace(0, 1, 8); s.tubo(np.stack([r * (.8 + (pancia - .8) * np.sin(t * np.pi * .86)), 0 * t, z + alto * t], 1), grosso * (1 - .8 * t) + .0006, grosso * 1.1 * (1 - .8 * t) + .0006, 'barra', 7); s.gira(b, i / n * 2 * np.pi)

# ---------- le armi ----------
def bastone(F, g):
    r = .0195; F.asta(-.66, .72, r, lambda t: 1 + .16 * np.sin(t * 9) * .4 + .22 * t); F.presa(-.11, .11, r * 1.08); F.tornito([(-.735, 0), (-.73, .009), (-.70, .019), (-.655, .0245), (-.648, .020)])
    if g == 0: F.tornito([(.68, .024), (.70, .033), (.735, .042), (.775, .040), (.805, .026), (.815, 0)], 'legno'); F.anello(.685, .031, .020, 'ferro'); return
    # il riccio: l'asta sale, si piega in avanti e si chiude attorno alla pietra
    t = np.linspace(0, 1, 30); a = t * 1.62 * np.pi; R0 = .104; R = R0 * (1 - .50 * t ** 1.2); z = .775; F.asta(.70, z, r * 1.24); F.anello(.69, .031, .020); F.anello(.55, .028, .010); w = r * np.interp(t, [0, .15, .75, 1], [1.26, 1.22, .72, .30]); F.tubo(np.stack([R0 - R * np.cos(a), 0 * t, z + R * np.sin(a)], 1), w, w, 'legno', 11); c = np.array([R0 * .98, 0, z + .004])
    if g == 1: q = np.array([-1, -.8, 0, .8, 1]); F.tubo([c + [0, 0, k * .027] for k in q], *[.026 * np.array([0, .62, 1, .62, 0])] * 2, 'barra', 12)
    if g >= 2: k = (1.2, 1.4)[g - 2]; F.cristallo(c - [0, 0, .008], (.05, 0, 1), .056 * k, .032 * k, F.rng); F.cristallo(c + [0, 0, .008], (-.05, 0, -1), .056 * k, .032 * k, F.rng)
    if g == 3: F.ciuffo(.70, .020, .085, 5, 1.1, .011); [F.cristallo((R0 - R0 * .97 * np.cos(q), 0, z + R0 * .97 * np.sin(q)), (-np.cos(q), 0, np.sin(q) + .25), l, .0125, F.rng) for q, l in ((.5, .055), (1.1, .085), (1.75, .105), (2.4, .070))]; F.cristallo((0, 0, -.70), (.02, 0, -1), .06, .014, F.rng)
def scettro(F, g):
    r = .0165; F.asta(-.20, .34, r); F.presa(-.10, .09, r); F.tornito([(-.262, 0), (-.258, .010), (-.24, .022), (-.215, .024), (-.20, .018), (-.19, .018)]); F.anello(.20, r * 1.3); F.tornito([(.31, .018), (.325, .028), (.345, .030), (.365, .022), (.37, .010)]); F.artigli(.345, .026, .150, 4 if g < 2 else 6, .0085, 1.75)
    k = (.72, .9, 1.1, 1.35)[g]
    if g < 2: F.tubo([(0, 0, .425 + q * .040 * k) for q in (-1, -.75, 0, .75, 1)], *[.031 * k * np.array([0, .66, 1, .66, 0])] * 2, 'ferro' if g == 0 else 'barra', 12)
    else: F.cristallo((0, 0, .385), (.02, 0, 1), .130 * k, .030 * k ** .5, F.rng)
    if g == 3: F.ciuffo(.36, .026, .085, 6, .9, .011); F.cristallo((0, 0, -.255), (.02, 0, -1), .05, .014, F.rng)
def mazza(F, g):
    r = .0150; F.asta(-.13, .02, r); F.presa(-.10, .085, r * 1.05); F.tornito([(-.17, 0), (-.166, .012), (-.15, .025), (-.13, .024), (-.112, .016)]); F.tornito([(.08, .015), (.10, .0165), (.30, .0165), (.33, .024), (.50, .024), (.525, .018), (.53, .008)], K=12); F.anello(.31, .028, .014); F.anello(.515, .027, .012); n = (6, 7, 7, 7)[g]; h = (.054, .057, .064, .068)[g]
    for i in range(n):
        b = len(F.P); t = np.linspace(0, 1, 9); m = np.interp(t, [0, .12, .45, .60, .78, 1], [.10, .42, .62, 1, .55, .08]); m = m * (np.array([1, 1, 1.15, .85, 1.2, 1, 1.25, .8, 1]) if g == 3 else 1); F.rombo(np.stack([.020 + 0 * t, 0 * t, .335 + t * .165], 1), (h * m, .004 + 0 * t), .0068 * (1 - .3 * m / m.max())); F.gira(b, i / n * 2 * np.pi)
    if g < 2: F.tornito([(.525, .015), (.545, .020), (.565, .013), (.60 if g else .575, 0)], 'barra' if g else 'ferro')
    else: F.cristallo((0, 0, .520), (.01, 0, 1), .080 if g == 2 else .125, .017 if g == 2 else .022, F.rng)
    if g == 3: F.ciuffo(.32, .020, .075, 6, 1.6, .009); F.cristallo((0, 0, -.16), (.02, 0, -1), .045, .013, F.rng)
def randello(F, g):
    F.asta(-.34, .60, .0195, lambda t: 1 + 1.5 * liscio(.25, .95, t)); F.presa(-.30, .11, .0205); F.tornito([(-.385, 0), (-.38, .013), (-.36, .028), (-.335, .024)]); F.tornito([(.575, .046), (.595, .049), (.62, .046), (.65, .030), (.665, 0)], 'legno'); F.anello(.26, .040, .026, 'ferro'); F.anello(.555, .052, .030, 'ferro')
    for j, z in enumerate((.33, .41, .49)):
        for i in range(6 if g else 4):
            b = len(F.P); r0 = .0195 * (1 + 1.5 * float(liscio(.25, .95, (z + .34) / .94))); n = i / (6 if g else 4) * 2 * np.pi + j * .5
            if g < 2: F.tubo([(r0 - .004, 0, z), (r0 + .006, 0, z), (r0 + (.012 if g == 0 else .026), 0, z)], *[np.array([.011, .010, .0004])] * 2, 'barra', 7)
            else: F.cristallo((r0 - .004, 0, z), (1, 0, .25), .034 if g == 2 else .055, .009 if g == 2 else .012, F.rng)
            F.gira(b, n)
    if g == 3: F.ciuffo(.61, .024, .085, 5, 1.2, .013)
def martello(F, g, k=1., due=False):
    r = .0165 * k ** .6; a, z = (-.36 if due else -.17), (.62 if due else .44); F.asta(a, z + .05 * k, r); F.presa(-.40 if due else -.13, .10, r * 1.05); F.tornito([(a - .055, 0), (a - .05, .012), (a - .03, .025), (a - .005, .023), (a + .01, .017)]); l = np.array([1, 1.03, 1.08, 1.10])[g]
    lung, alto = (.075 * k, .036 * k * l); x0, x1 = (-lung * (1.15 if due else .45), lung * 1.35); t = np.array([0, .0, .03, .10, .24, .50, .74, .88, .97, 1., 1.]); q = np.array([0, .93, 1.05, 1.05, .80, .76, .82, 1.10, 1.14, 1.04, 0]) if not due else np.array([0, 1.04, 1.14, 1.10, .84, .80, .84, 1.10, 1.14, 1.04, 0]); xs = x0 + (x1 - x0) * t; xs[0] -= .0005; xs[-1] += .0005
    F.tubo(np.stack([xs, 0 * xs, z + 0 * xs], 1), alto * q, alto * q * .92, 'testa', 16, quadro=.38); F.tornito([(z - .075 * k, r * 1.05), (z - .055 * k, r * 1.5), (z - .030 * k, r * 1.6), (z + .035 * k, r * 1.55), (z + .052 * k, r * 1.3), (z + .06 * k, r * .7), (z + .062 * k, 0)], K=14)
    for s in (1, -1): F.tubo([(0, s * alto * .70, z), (0, s * alto * .86, z), (0, s * alto * .92, z + 1e-5)], *[alto * np.array([.34, .28, .0])] * 2, 'barra', 10) if g < 2 else F.cristallo((0, s * alto * .62, z), (0, s, .001), alto * (.55 if g == 2 else .8), alto * .32, F.rng)
    if not due: b = len(F.P); F.punta(0, .125 * k, .021 * k, .015 * k, .9, piega=-.018); F.gira(b, -np.pi / 2, 1); F.P[b:] = (np.array(F.P[b:]) + [x0 + .004, 0, z]).tolist()
    F.punta(z + .050 * k, (.055, .075, .10, .11)[g] * k, .0125 * k, .010 * k, .9)
    if g == 3:   # la bocca del martello è una crosta di schegge
        for i in range(7): c = i / 7 * 2 * np.pi; F.cristallo((x1 - .012, np.cos(c) * alto * .62, z + np.sin(c) * alto * .62), (1, np.cos(c) * .5, np.sin(c) * .5), .048 * k * F.rng.uniform(.8, 1.2), .012 * k, F.rng)
        F.cristallo((x1 - .012, 0, z), (1, .02, .0), .062 * k, .018 * k, F.rng); F.ciuffo(z - .05 * k, r * 1.1, .065 * k, 5, -1.1, .008 * k)
def lancia(F, g, a=-.72, b=.92, largo=.044, lungo=.255, r=.0165, picca=False, collo=0.):
    F.asta(a, b, r); F.presa(-.12, .12, r * 1.05); F.tornito([(a - .10, 0), (a - .06, .009), (a - .005, .0205), (a + .03, .019), (a + .035, r)]); F.tornito([(b - .075, r * 1.02), (b - .07, r * 1.35), (b - .02, r * 1.30), (b + .03, r * .95), (b + .06, r * .75)]); F.anello(b - .078, r * 1.5, .012); F.anello(b + .008, r * 1.42, .010); z = b + .02
    if collo: F.tornito([(b + .02, r * .9), (b + .05, r * .55), (b + collo, r * .42), (b + collo + .03, r * .5)])
    F.punta(b + .035 + collo, lungo, largo, .0125, .30)
    if (g or picca) and not collo:   # ali sotto la punta: fermano chi viene avanti
        for s in (1, -1): t = np.linspace(0, 1, 6); F.rombo(np.stack([s * (.012 + t * (.052 + .012 * g)), 0 * t, z - .012 + t ** 1.8 * (.030 + .014 * g)], 1), .0115 * (1 - t) + .0004, .0075 * (1 - t) + .0004)
    if g == 0 or g == 1: F.tubo([(0, 0, b - .16), (0, 0, b - .15), (0, 0, b - .10), (0, 0, b - .09)], *[r * np.array([.95, 1.25, 1.35, .95])] * 2, 'presa', 12)
    if g >= 2: F.artigli(b - .10, r * 1.05, .085, 4, .0050, 1.5)
    if g == 3: F.ciuffo(b - .02, r, .095, 5, 1.5, .0095); F.ciuffo(b - .09, r, .055, 4, -1.4, .0075); F.cristallo((0, 0, a - .06), (.02, 0, -1), .07, .011, F.rng)
def tridente(F, g):
    lancia_ = (-.70, .78); a, b = lancia_; r = .0168; F.asta(a, b, r); F.presa(-.12, .12, r * 1.05); F.tornito([(a - .09, 0), (a - .055, .009), (a - .005, .0205), (a + .03, .019), (a + .035, r)]); F.tornito([(b - .06, r * 1.05), (b - .05, r * 1.45), (b + .01, r * 1.5), (b + .035, r * 1.05), (b + .05, r * .6)]); F.anello(b - .062, r * 1.6, .012); W = .078 + .006 * g; t = np.linspace(-1, 1, 15)
    F.tubo(np.stack([W * np.sin(t * np.pi / 2), 0 * t, b + .085 - .072 * np.cos(t * np.pi / 2)], 1), .0098, .0092, 'ferro', 9)
    for x, l in ((0, .24), (W, .17), (-W, .17)): F.punta(b + (.035 if x == 0 else .08), l * (1 + .05 * g), .0215, .0100, .42, x, piega=.012 * np.sign(x) * (g > 0))
    if g: [F.cristallo((0, s * r * 1.2, b - .02), (0, s, .001), .016 * (1 + .5 * (g == 3)), .011, F.rng) if g > 1 else F.tubo([(0, s * r * 1.3, b - .02), (0, s * r * 1.7, b - .02), (0, s * r * 1.75, b - .01999)], *[np.array([.011, .009, 0])] * 2, 'barra', 9) for s in (1, -1)]
    if g == 3: F.ciuffo(b - .03, r, .085, 6, .7, .010); [F.cristallo((s * W, 0, b + .075), (s * 1, 0, .5), .055, .009, F.rng) for s in (1, -1)]; F.cristallo((0, 0, a - .05), (.02, 0, -1), .07, .011, F.rng)
def arco(F, g, h, fondo, r=.0150, riflesso=0., placche=False):
    """flettenti lungo z, la pancia verso chi tira (x negative); la corda unisce le punte"""
    t = np.linspace(-1, 1, 31); a = np.abs(t); x = .012 - fondo * a ** 2.1 + riflesso * liscio(.72, 1, a) * 1.3; z = h * t * (1 - .06 * a); m = np.interp(a, [0, .12, .16, .55, .9, 1], [1.05, 1.0, 1.25, 1.0, .62, .42]); linea = np.stack([x, 0 * t, z], 1); F.tubo(linea, r * m * .82, r * m * 1.28, 'legno', 10); F.tubo([(.012, 0, k) for k in (-.062, -.055, 0, .055, .062)], *[r * np.array([.9, 1.22, 1.32, 1.22, .9])] * 2, 'presa', 12); [F.anello(k, r * 1.62, .010) for k in (.066, -.066)]
    for s in (1, -1):
        for q in ((.36, .66) if g or placche else (.5,)): i = int(np.argmin(np.abs(t - s * q))); d = linea[i + 1] - linea[i - 1]; d /= np.linalg.norm(d); w = r * m[i]; F.tubo([linea[i] + d * k for k in (-.014, -.012, 0, .012, .014)], w * np.array([.80, 1.0, 1.05, 1.0, .80]), w * np.array([1.25, 1.52, 1.58, 1.52, 1.25]), 'barra', 10)
        i = -1 if s == 1 else 0; d = (linea[-1] - linea[-3]) * [1, 1, s] if s == 1 else (linea[0] - linea[2]); d = d / np.linalg.norm(d); p = linea[i]; F.tubo([p - d * .030, p - d * .026, p, p + d * .022 + [.006, 0, 0], p + d * .036 + [.016, 0, 0]], r * np.array([.50, .72, .66, .46, .02]), r * np.array([.60, .82, .72, .46, .02]), 'ferro' if g == 0 else 'barra', 9)
        if g >= 2:   # lama di guardia sul dorso del flettente, poi pietra
            for q in (.24, .50) if g == 3 else (.24,): i = int(np.argmin(np.abs(t - s * q))); F.cristallo(linea[i] - [r * .35, 0, 0], (1, 0, s * .9), .056 if g == 2 else .088, .0125 if g == 2 else .0155, F.rng)
        if g == 3: F.cristallo(p, (.55, 0, s * 1.), .085, .0105, F.rng); i = int(np.argmin(np.abs(t - s * .78))); F.cristallo(linea[i] - [r * .3, 0, 0], (1, 0, s * 1.2), .062, .0115, F.rng)
    e = linea[[0, -1]]; F.tubo([e[0] + [.004, 0, .010], e[0] * .5 + e[1] * .5 + [0, 0, e[0][2] * .5], (e[0] + e[1]) / 2, e[0] * .5 + e[1] * .5 + [0, 0, e[1][2] * .5], e[1] + [.004, 0, -.010]], .0026, .0026, 'corda', 6); c = (e[0] + e[1]) / 2; F.tubo([c + [0, 0, k] for k in (-.03, -.028, .028, .03)], .0040, .0040, 'presa', 7)
def balestra(F, g, k=1., pesante=False, mano=False):
    """z verso il bersaglio; costruita col piano dell'arco in xz e girata alla fine"""
    a, b = (-.10, .26 * k) if mano else (-.34 * k, .42 * k); s = .0235 * k ** .5; t = np.linspace(0, 1, 13); m = np.interp(t, [0, .12, .30, .45, .8, 1], [1.45, 1.35, .86, 1.12, 1.0, .85] if not mano else [.8, 1.0, 1.05, 1.1, 1.0, .85]); F.tubo(np.stack([0 * t, 0 * t, a + (b - a) * t], 1), s * .92 * m, s * 1.15 * m, 'legno', 12, quadro=.55); [F.tubo([(0, 0, z), (0, 0, z + d * .005), (0, 0, z + d * .006)][::d], *[(s * m[i] * q * np.array([.98, .8, 0]))[::d] for q in (.92, 1.15)], 'ferro', 12, quadro=.55) for z, d, i in ((a, -1, 0), (b, 1, -1))]
    if mano:
        i = np.linspace(0, 1, 8); y = -(s + .115 * i); F.tubo(np.stack([0 * i, y, a + .055 - .050 * i ** 1.6], 1) , .0165, .0190, 'presa', 10)
        b_ = len(F.P); F.tornito([(0, 0), (.004, .012), (.016, .022), (.028, .018), (.034, 0)], 'barra'); F.P[b_:] = (np.array(F.P[b_:]) + [0, -(s + .130), a - .012]).tolist()
    else: F.presa(-.10, .04, s * 1.18)
    W, f = (.20 * k if mano else .335 * k), (.085 * k if mano else .125 * k); q = np.linspace(-1, 1, 25); z0 = b - .035 * k; z = z0 - f * np.abs(q) ** 1.9; w = np.interp(np.abs(q), [0, .5, 1], [1, .85, .45]); F.tubo(np.stack([W * q, 0 * q, z], 1), .0125 * k ** .5 * w, .0185 * k ** .5 * w, 'ferro' if pesante or g >= 2 else 'legno', 10); y0 = s * 1.12
    noce = z0 - f - (.045 if mano else .075) * k
    for d in (1, -1): F.tubo([(d * W * .985, 0, z0 - f), (d * W * .5, y0 * .55, (z0 - f + noce) / 2), (d * .004, y0 * 1.12, noce)], .0028, .0028, 'corda', 6); F.tubo([(d * W * v, 0, z0 - f * v ** 1.9) for v in (.90, .93, .985, 1.02, 1.03)], .0125 * np.array([.4, .75, .8, .55, 0]), .0150 * np.array([.4, .75, .8, .55, 0]), 'barra', 9)
    F.tubo([(0, y0 * .75, noce - .018), (0, y0 * 1.02, noce - .015), (0, y0 * 1.18, noce), (0, y0 * 1.02, noce + .015), (0, y0 * .75, noce + .018)], .014, .012 * np.array([.4, 1, 1.1, 1, .4]), 'barra', 9)
    F.tubo([(0, y0 * 1.12, noce), (0, y0 * 1.12, b + .02)], .0042, .0042, 'legno', 6); F.punta(b + .015, .050 * k ** .5, .0110, .0075, .8); b_ = len(F.P) - 0
    F.P[b_ - (F.rombi(b_)):] = [[p[0], p[1] + y0 * 1.12, p[2]] for p in F.P[b_ - (F.rombi(b_)):]]
    for v in (-1, 0, 1): F.tubo([(v * .016 - .006, 0, z0), (v * .016 - .005, 0, z0), (v * .016 + .005, 0, z0), (v * .016 + .006, 0, z0)], *[s * 1.34 * np.array([.8, 1, 1, .8])] * 2, 'presa', 10)
    i = np.linspace(-.25, 1.25, 13) * np.pi
    if not mano: F.tubo(np.stack([.034 * np.cos(i), 0 * i, b + .036 + .034 * np.sin(i)], 1), .0046, .0050, 'ferro' if g == 0 else 'barra', 8)
    if not mano: F.tubo([(0, -s, -.02), (0, -s - .018, -.028), (0, -s - .030, -.075), (0, -s - .026, -.12)], .0048, .0060, 'barra', 7)
    if pesante:
        for d in (1, -1): F.tubo([(d * s * 1.0, 0, a + .03), (d * (s + .030), 0, a + .03)], .009, .009, 'ferro', 9); F.tubo([(d * (s + .026), 0, a + .03), (d * (s + .028), d * .030, a + .05), (d * (s + .030), d * .056, a + .065)], .0050, .0050, 'barra', 7); F.tubo([(d * (s + .022), d * .056, a + .065), (d * (s + .028), d * .056, a + .065), (d * (s + .058), d * .056, a + .065), (d * (s + .062), d * .056, a + .065)], *[np.array([.004, .009, .009, .004])] * 2, 'presa', 8)
    if g >= 2:
        for d in (1, -1):
            for v, l in ((.32, .050), (.62, .042)) if g == 3 else ((.32, .036),): F.cristallo((d * W * v, 0, z0 - f * v ** 1.9), (d * .7, 0, 1), l * 1.4 * k ** .4, .0105, F.rng)
        F.cristallo((0, y0 * .8, a + (b - a) * .30), (0, 1, .001), .022, .013, F.rng)
    if g == 3: [F.cristallo((d * W, 0, z0 - f), (d * 1, 0, .35), .060 * k ** .5, .0095, F.rng) for d in (1, -1)]; [F.cristallo((d * s * .8, -.004, b - .01), (d * .5, 0, 1), .070 * k ** .5, .0100, F.rng) for d in (1, -1)]
    F.gira(0, np.pi / 2)   # l'arco va di traverso, lo sgancio in basso (x)
Arma.rombi = lambda s, n: 4 * 2 * (15 if s.g in (0, 3) else 9)   # quanti vertici ha aggiunto l'ultima punta

# asta, testa e lama in metri: servono a dare alle trame la grandezza giusta
ARMI = {
 'bastone': dict(fa=bastone, asta=1.38), 'scettro': dict(fa=scettro, asta=.54), 'mazza': dict(fa=mazza, asta=.42, lama=(.05, .165)), 'randello': dict(fa=randello, asta=.94, presa2=-.22),
 'martello_guerra': dict(fa=lambda F, g: martello(F, g, 1.12), asta=.62, testa=(.27, .15), lama=(.02, .13)), 'maglio': dict(fa=lambda F, g: martello(F, g, 1.55, True), asta=1.0, testa=(.38, .29), lama=(.02, .13), presa2=-.30),
 'lancia': dict(fa=lancia, asta=1.64, lama=(.045, .255)), 'giavellotto': dict(fa=lambda F, g: lancia(F, g, -.50, .42, .027, .125, .0145, collo=.24), asta=.92, lama=(.028, .125)), 'picca': dict(fa=lambda F, g: lancia(F, g, -.80, 1.18, .025, .40, .0180, True), asta=2.0, lama=(.026, .40), presa2=-.42), 'tridente': dict(fa=tridente, asta=1.48, lama=(.022, .24)),
 'arco_corto': dict(fa=lambda F, g: arco(F, g, .52, .20, .0150, .035), asta=1.1, presa2=0.), 'arco_lungo': dict(fa=lambda F, g: arco(F, g, .80, .20, .0160), asta=1.65, presa2=0.), 'arco_composito': dict(fa=lambda F, g: arco(F, g, .60, .25, .0170, .11, True), asta=1.25, presa2=0.),
 'balestra_mano': dict(fa=lambda F, g: balestra(F, g, 1.0, mano=True), asta=.36, lama=(.011, .05)), 'balestra_leggera': dict(fa=lambda F, g: balestra(F, g, 1.0), asta=.76, lama=(.011, .05), presa2=.20), 'balestra_pesante': dict(fa=lambda F, g: balestra(F, g, 1.18, True), asta=.9, lama=(.011, .05), presa2=.22),
}

def fai(nome, g):
    d = ARMI[nome]; rng = np.random.default_rng(sum(map(ord, nome))); N = L * SS; S = {k: np.zeros((N, N) + ((3,) if k == 'col' else ()), np.float32) for k in ('col', 'met', 'ruv', 'luce', 'occ', 'nx', 'ny', 'pietra')}; S['occ'] += 1; S['ruv'] += .5; tg, tl = d.get('testa', (.20, .10)); lw, ll = d.get('lama', (.03, .15)); giro = lambda U, Z: np.minimum(np.abs((Z / .034) % 1 - .5) * .034, 9)
    P = {'legno': foglio('legno', .11, d['asta'], legno(g), rng), 'presa': foglio('presa', .11, .22, cuoio(g, .22), rng), 'barra': foglio('barra', .08, .05, ferro(g, orlo=True), rng), 'pietra': pietra_foglio(rng), 'ferro': foglio('ferro', .12, .16, ferro(g, segno=giro), rng), 'lama': foglio('lama', lw * 4, ll, lama(g, lw, ll, rng), rng), 'testa': foglio('testa', tg, tl, testa(g, tg, tl), rng), 'corda': foglio('corda', .016, .5, corda(g), rng)}
    for n, p in P.items():
        x, y, w, h = (q * SS for q in V.FOGLI[n]); o = 5 * SS
        for k in S: S[k][y - o:y + h + o, x - o:x + w + o] = np.pad(p[k], ((o, o), (o, o)) + ((0, 0),) * (p[k].ndim - 2), mode='edge')
    nn = np.stack([S['nx'], S['ny'], np.ones_like(S['nx'])], -1); nn /= np.linalg.norm(nn, axis=-1, keepdims=True); nn = giu(nn); nn /= np.linalg.norm(nn, axis=-1, keepdims=True)
    foto = {'colore': srgb(giu(S['col'])), 'rilievo': nn * .5 + .5, 'orm': np.concatenate([giu(S['occ']), np.clip(giu(S['ruv']), .05, 1), np.clip(giu(S['met']), 0, 1)], -1)}
    if g >= 2: foto['luce'] = np.concatenate([np.repeat(srgb(giu(S['luce'])), 3, -1), giu(np.clip(S['pietra'], 0, 1))], -1)
    foto = {k: np.stack([np.asarray(Image.fromarray(a[..., i].astype(np.float32)).resize((FINE, FINE), Image.LANCZOS)) for i in range(a.shape[-1])], -1) for k, a in foto.items()}
    F = Arma(g); d['fa'](F, g); f = tuple(np.float32(v) for v in (F.P, F.N, F.UV)) + (np.array(F.I),); A.scrivi(g, f, A.comprimi(foto, {'colore': 80, 'rilievo': 72, 'orm': 66, 'luce': 74}), nome, 0., d.get('presa2') if d.get('presa2') != 0. else 0., 'aste_vive.py')

if __name__ == '__main__':
    for q in sys.argv[1:] or ARMI:
        n, _, g = q.partition(':')
        for k in ([int(g)] if g else range(4)): fai(n, k)
