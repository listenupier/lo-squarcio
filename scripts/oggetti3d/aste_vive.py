#!/usr/bin/env python3
"""Tutte le armi che non sono spade: bastoni, mazze, martelli, lance, archi, balestre, asce, falci, catene e guanti, nei quattro aspetti: art/armi3d/<id>_<grado>.glb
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
        t = .5 + .5 * np.sin((U * 3 + Z / .010) * 2 * np.pi); s['met'][:] = 0; s['ruv'][:] = .7; s['D'] += t * .0006; s['col'][:] = np.float32([(.30, .24, .16), (.42, .36, .26), (.30, .27, .24), (.20, .070, .014)][g]) * (.45 + .6 * t)[..., None]
        if g == 3: s['luce'][:] = .05 + .50 * t ** 5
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
        q = Z / lungo; fine = min(1, .045 / larga); onda = np.sin(Z / lungo * 2 * np.pi * max(1, round(lungo / larga * .4))); incidi(s, g, np.minimum(np.abs(e - .60 - .10 * onda), np.abs(e - .60 + .10 * onda) if larga > .09 else 9) * larga * fine if larga > .09 else np.abs(e - .74 - .10 * np.sin(Z / larga * 2.4)) * larga * fine, liscio(.06, .10, q) * liscio(.92, .80, q), n2)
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
    def piastra(s, filo, dorso, spesso, radice=.7, svaso=1.):
        """lama larga (scure, falce): due facce fra la curva del filo e quella del dorso, nel piano xz. A 0 tacche, a +3 denti di pietra"""
        f, d = np.array(filo, float), np.array(dorso, float); n = len(f); q = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(f, axis=0), axis=1))]); q /= q[-1]; v = f - d
        if s.g == 0: f[n // 3] -= v[n // 3] * .09; f[2 * n // 3] -= v[2 * n // 3] * .06
        if s.g == 3: f[2:-1:2] += v[2:-1:2] * .16; f[1:-1:2] -= v[1:-1:2] * .07
        e = np.array([0, .14, .28, .52, .74, 1]); alto = np.array([.0004, .26 * spesso, .50 * spesso, .82 * spesso, spesso, radice * spesso + .0003]); x0, y0, w, h = V.FOGLI['lama']; XZ = f[:, None] + (d - f)[:, None] * np.stack([e, 1 - (1 - e) ** svaso], -1)[None]   # svaso: i fianchi della scure rientrano
        for lato in (1, -1):
            P = np.stack([XZ[..., 0], np.broadcast_to(lato * alto, XZ.shape[:2]), XZ[..., 1]], -1); N = np.cross(np.gradient(P, axis=0), np.gradient(P, axis=1)); N /= np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-12); N = np.where(N[..., 1:2] * lato < 0, -N, N)
            U = np.stack(np.broadcast_arrays((x0 + 2 + (e[None] / 4 + (0 if lato > 0 else .5)) * (w - 4)) / L, (y0 + 2 + (1 - q[:, None]) * (h - 4)) / L), -1); k = len(e); s.dato(P.reshape(-1, 3), N.reshape(-1, 3), U.reshape(-1, 2), [t for i in range(n - 1) for j in range(k - 1) for t in ((i * k + j, (i + 1) * k + j, i * k + j + 1), (i * k + j + 1, (i + 1) * k + j, (i + 1) * k + j + 1))])
    def scure(s, z, lungo, alto, x0=.016, spesso=.011, lato=1, giu=1.25):
        """lama da scure: stretta all'asta, si apre verso il filo; giu allunga la barba in basso"""
        t = np.linspace(-1, 1, 19); m = np.where(t < 0, giu, 1); k = lungo * (1 + .05 * s.g); s.piastra(np.stack([lato * (x0 + k * (1 - .30 * t ** 2)), z + alto * t * m * .5], 1), np.stack([lato * (x0 + 0 * t), z + alto * .20 * t], 1), spesso, .9, 1.9)
    def sfera(s, c, r, nome='ferro', K=14): t = np.linspace(-np.pi / 2, np.pi / 2, 9); s.tubo([(c[0], c[1], c[2] + r * np.sin(k)) for k in t], r * np.maximum(np.cos(t), 0) * (np.abs(t) < 1.57), r * np.maximum(np.cos(t), 0) * (np.abs(t) < 1.57), nome, K)
    def catena(s, punti, r=.0135, grosso=.0036):
        """anelli ovali infilati uno nell'altro lungo i punti"""
        for i, (a, b) in enumerate(zip(punti[:-1], punti[1:])):
            a, b = np.array(a, float), np.array(b, float); d = (b - a); l = np.linalg.norm(d); d /= l; e = np.array([0, 1., 0]) if i % 2 else np.cross(d, [0, 1., 0]); q = np.linspace(0, 2 * np.pi, 11); s.tubo((a + b) / 2 + np.outer(np.cos(q), d) * l * .66 + np.outer(np.sin(q), e) * r * .72, grosso, grosso, 'barra' if s.g else 'ferro', 6)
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
    if g == 2: [F.cristallo((d * r * .9, 0, b - .055 + collo * .1), (d, 0, .9), .070, .0115, F.rng) for d in (1, -1)]; [F.cristallo((0, d * r, b - .05), (0, d, 0), .012, .010, F.rng) for d in (1, -1)]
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
            for q in (.24, .50): i = int(np.argmin(np.abs(t - s * q))); F.cristallo(linea[i] - [r * .35, 0, 0], (1, 0, s * .9), .058 if g == 2 else .088, .0125 if g == 2 else .0155, F.rng)
        if g == 2 and s == 1: [F.cristallo((.012, d * r * 1.0, 0), (0, d, 0), .013, .013, F.rng) for d in (1, -1)]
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
def testa_asta(F, z, r, k=1.):
    """il ferro che abbraccia l'asta dove si innestano le lame"""
    F.tornito([(z - .070 * k, r * 1.05), (z - .055 * k, r * 1.42), (z - .035 * k, r * 1.5), (z + .035 * k, r * 1.5), (z + .055 * k, r * 1.38), (z + .068 * k, r * .9), (z + .070 * k, 0)]); [F.anello(z + q * .052 * k, r * 1.62, .010) for q in (1, -1)]
    for s in (1, -1): F.cristallo((0, s * r * 1.2, z), (0, s, 0), .014 * (1.3 if F.g == 3 else 1), .013, F.rng) if F.g > 1 else F.tubo([(0, s * r * 1.35, z), (0, s * r * 1.75, z), (0, s * r * 1.85, z)], *[np.array([.012, .010, 0])] * 2, 'barra', 9)
def calcio(F, a, r): F.tornito([(a - .060, 0), (a - .052, r * .7), (a - .028, r * 1.5), (a - .004, r * 1.45), (a + .012, r)]); F.g == 3 and F.cristallo((0, 0, a - .045), (.02, 0, -1), .055, .013, F.rng)
def ascia_bipenne(F, g):
    r = .0175; a, z = -.44, .60; F.asta(a, z, r); F.presa(-.40, .10, r * 1.05); calcio(F, a, r); testa_asta(F, z, r, 1.25); [F.scure(z, .150, .270, .018, .0125, d, 1.12) for d in (1, -1)]; F.punta(z + .080, (.075, .100, .120, .130)[g], .0145, .010, .8)
    if g == 3: F.ciuffo(z - .085, r * 1.1, .070, 5, -1.1, .0095); [F.cristallo((d * .040, 0, z + s * .040), (d * .55, 0, s), .085, .0115, F.rng) for d in (1, -1) for s in (1, -1)]
def ascia_lancio(F, g):
    r = .0150; F.asta(-.17, .27, r, lambda t: 1.05 - .10 * np.sin(t * np.pi)); F.presa(-.14, .08, r * 1.05); calcio(F, -.17, r); testa_asta(F, .27, r, .9); F.scure(.262, .120, .165, .014, .010, 1, 1.45); b = len(F.P); F.punta(0, .075, .0135, .010, .9, piega=-.012); F.gira(b, -np.pi / 2, 1); F.P[b:] = (np.array(F.P[b:]) + [-.014, 0, .27]).tolist()
    if g == 3: F.ciuffo(.20, r * 1.1, .055, 5, -1.1, .0085); F.cristallo((0, 0, .325), (.1, 0, 1), .070, .0125, F.rng)
def alabarda(F, g):
    r = .0175; a, z = -.74, .92; F.asta(a, z, r); F.presa(-.12, .12, r * 1.05); F.presa(-.52, -.34, r * 1.05); calcio(F, a, r); testa_asta(F, z, r, 1.2); F.scure(z - .01, .150, .240, .018, .0115, 1, 1.35); F.punta(z + .075, .30, .026, .012, .45); t = np.linspace(0, 1, 9); F.rombo(np.stack([-.016 - .115 * t, 0 * t, z + .012 - .070 * t ** 2.2], 1), .022 * (1 - t) ** .8 + .0004, .010 * (1 - t) + .0004)
    if g == 3: F.ciuffo(z - .080, r * 1.1, .075, 5, -1.1, .0095); F.ciuffo(z + .075, r * .8, .080, 4, 1.6, .0085)
def falce_guerra(F, g):
    r = .0175; a, z = -.74, .74; F.asta(a, z, r); F.presa(-.12, .12, r * 1.05); F.presa(-.50, -.32, r * 1.05); calcio(F, a, r); testa_asta(F, z, r, 1.1); t = np.linspace(0, 1, 23); c = np.stack([-.012 + .150 * t ** 2.3, z + .055 + .47 * t], 1); w = (.030 + .030 * np.sin(np.clip(t / .75, 0, 1) * np.pi / 2)) * np.clip((1 - t) / .30, 0, 1) ** .7 * (1 + .06 * g) + .0004; F.piastra(c + np.stack([w * .95, -w * .35], 1), c - np.stack([w * .55, -w * .20], 1), .0085, .15)
    b = len(F.P); F.punta(0, .070, .0125, .009, .8, piega=.02); F.gira(b, -np.pi / 2.6, 1); F.P[b:] = (np.array(F.P[b:]) + [-.012, 0, z + .085]).tolist()
    if g == 3: F.ciuffo(z + .055, r, .085, 6, 1.1, .010); F.ciuffo(z - .075, r * 1.1, .060, 4, -1.2, .0085)
def falcetto(F, g):
    r = .0165; F.asta(-.10, .10, r); F.presa(-.085, .085, r * 1.05); calcio(F, -.10, r); F.tornito([(.085, r), (.095, r * 1.4), (.125, r * 1.35), (.150, r * .85), (.155, 0)]); F.anello(.098, r * 1.6, .010); t = np.linspace(0, 1, 25); a = np.pi * (1.02 - 1.18 * t); R = .150; c = np.stack([R * .92 + R * np.cos(a), .185 + R * 1.05 * np.sin(a)], 1); n = np.stack([np.cos(a), np.sin(a)], 1); w = np.interp(t, [0, .10, .45, .8, 1], [.010, .018, .031, .021, .0004])[:, None] * (1 + .08 * g); F.piastra(c - n * w, c + n * w, .0080, .15); F.tubo([(-.004, 0, .12), (-.008, 0, .150), (-.011, 0, .180), (-.0105, 0, .20)], [.012, .012, .011, .0], [.011, .011, .009, .0], 'ferro', 9)
    if g >= 2: F.cristallo((-.006, .008, .165), (0, 1, 0), .012, .011, F.rng); F.cristallo((-.006, -.008, .165), (0, -1, 0), .012, .011, F.rng)
    if g == 3:
        for i in (6, 10, 14, 18): F.cristallo((c[i][0] + n[i][0] * w[i][0] * .7, 0, c[i][1] + n[i][1] * w[i][0] * .7), (n[i][0] + .3 * n[i][1], 0, n[i][1] - .3 * n[i][0]), .055, .0105, F.rng)
def mazzafrusto(F, g):
    r = .0165; F.asta(-.17, .27, r); F.presa(-.14, .10, r * 1.05); calcio(F, -.17, r); F.tornito([(.25, r), (.26, r * 1.4), (.30, r * 1.35), (.325, r * .8), (.33, 0)]); F.anello(.262, r * 1.6, .011); t = np.linspace(0, 1, 7); p = np.stack([.125 * t ** 1.4, 0 * t, .330 + .165 * np.sin(t * np.pi * .60)], 1); F.catena(p, .0165, .0046); R = .058 * (1, 1.04, 1.08, 1.05)[g]; c = p[-1] + np.array([.030, 0, -R * .95]); F.sfera(c, R); N = 18; i = np.arange(N) + .5; f = np.arccos(1 - 2 * i / N); q = np.pi * (1 + 5 ** .5) * i
    for d in np.stack([np.cos(q) * np.sin(f), np.sin(q) * np.sin(f), np.cos(f)], 1):
        if g >= 2 and (g == 3 or d[2] > -2 and abs(d[1]) < .55): F.cristallo(c + d * R * .85, d, .052 if g == 2 else .075, .0125 if g == 2 else .0165, F.rng)
        else: F.tubo([c + d * R * .92, c + d * R * 1.10, c + d * (R * 1.0 + (.030, .040, .042)[min(g, 2)])], *[np.array([.0135, .0105, .0004])] * 2, 'barra', 7)
    if g == 3: F.ciuffo(.30, r, .055, 5, .9, .0085)
def frusta(F, g):
    r = .0165; F.asta(-.12, .10, r); F.presa(-.10, .09, r * 1.05); calcio(F, -.12, r); F.tornito([(.09, r), (.10, r * 1.4), (.125, r * 1.3), (.15, r * .75), (.155, r * .6)]); t = np.linspace(0, 1, 110); a = np.pi * (1 - 4.6 * t); R = .132 * (1 - .44 * t); x = .118 - .118 * np.exp(-t * 60); w = np.interp(t, [0, .5, 1], [.0135, .0115, .0045]); P = np.stack([.125 + R * np.cos(a), .020 * np.sin(t * 4.6 * np.pi) + .012 * (t - .5), .245 + R * np.sin(a)], 1); P[0] = (0, 0, .150); P[1] = (0, 0, .185); F.tubo(P, w, w, 'corda' if g == 3 else 'presa', 7, v=(0, 1))
    for i in (12, 34, 58, 82): k = P[i] - P[i - 1]; k /= np.linalg.norm(k); F.tubo([P[i] + k * o for o in (-.009, -.008, 0, .008, .009)], *[w[i] * np.array([.9, 1.45, 1.6, 1.45, .9])] * 2, 'barra', 8); g >= 2 and F.cristallo(P[i], (P[i] - [.125, 0, .245]) * [1, 0, 1], .040 if g == 2 else .070, .0105 if g == 2 else .0135, F.rng)
    k = P[-1] - P[-3]; k /= np.linalg.norm(k); F.cristallo(P[-1] - k * .006, k, .055 if g == 2 else .085, .010 if g == 2 else .013, F.rng) if g >= 2 else F.tubo([P[-1] - k * .006, P[-1] + k * .012, P[-1] + k * .050], *[np.array([.007, .0085, .0004])] * 2, 'barra', 7)
def guanti_ferrati(F, g):
    """un pugno di ferro chiuso attorno alla presa: l'avambraccio viene da -x, le nocche guardano +x, il dorso della mano destra sta a -y"""
    q = np.array([-.235, -.232, -.20, -.15, -.10, -.072, -.068]); F.tubo([(x, 0, 0) for x in q], np.array([.052, .060, .057, .048, .041, .039, .034]), np.array([.045, .052, .049, .041, .034, .032, .028]), 'ferro', 16); [F.tubo([(x - .006, 0, 0), (x - .004, 0, 0), (x + .004, 0, 0), (x + .006, 0, 0)], k * np.array([.94, 1.06, 1.06, .94]), k * .86 * np.array([.94, 1.06, 1.06, .94]), 'barra', 16) for x, k in ((-.228, .059), (-.118, .0435))]
    for i, x in enumerate((-.066, -.040, -.014)): F.tubo([(x, -.004, 0), (x + .002, -.004, 0), (x + .026, -.004, 0), (x + .031, -.004, 0)], .046 * np.array([.90, 1.04, 1.0, .90]), .034 * np.array([.90, 1.04, 1.0, .90]), 'ferro', 16, quadro=.55)
    for z in (.034, .0115, -.0115, -.034):
        F.tubo([(.010, -.020, z), (.030, -.024, z), (.048, -.016, z), (.056, .002, z), (.050, .020, z), (.032, .030, z), (.014, .030, z)], .0125 * np.array([.8, 1.05, 1.1, 1.0, 1.05, 1.0, .5]), .0118 * np.array([.8, 1.05, 1.1, 1.0, 1.05, 1.0, .5]), 'ferro', 9); F.tubo([(.034, -.027, z), (.050, -.024, z), (.055, -.0235, z)], *[np.array([.0125, .0120, .006])] * 2, 'barra', 8)
        if g < 2: F.tubo([(.050, -.016, z), (.060, -.018, z), (.072 + .016 * g, -.020, z)], *[np.array([.0095, .0085, .0004])] * 2, 'barra', 7)
        else: F.cristallo((.046, -.014, z), (1, -.15, z * 5), .050 if g == 2 else .085, .0110 if g == 2 else .0135, F.rng)
    F.tubo([(-.030, .018, .040), (-.010, .030, .046), (.014, .038, .040), (.034, .040, .026), (.040, .040, .020)], .0130 * np.array([.8, 1.05, 1.0, .9, .4]), .0125 * np.array([.8, 1.05, 1.0, .9, .4]), 'ferro', 9)
    if g >= 2: F.cristallo((-.014, -.034, 0), (0, -1, 0), .014 if g == 2 else .022, .019, F.rng)
    if g == 3: [F.cristallo((-.150 - .035 * i, d * .010, s * .044), (-.75, d * .2, s), .080 - .012 * i, .0125, F.rng) for i in range(2) for s, d in ((1, 1), (-1, -1))]; [F.cristallo((-.165 - .04 * i, -.036, 0), (-.8, -1, 0), .060, .0125, F.rng) for i in range(2)]
def fionda(F, g):
    t = np.linspace(0, 1, 15); w = .0052
    for s in (1, -1): F.tubo(np.stack([s * (.006 + .050 * np.sin(t * np.pi * .62) ** 1.3), 0 * t, .030 + .37 * t], 1), w, w, 'corda', 7); x = .006 + .050 * np.sin(np.pi * .62) ** 1.3; F.tubo([(s * x, 0, .385), (s * x, 0, .387), (s * x, 0, .408), (s * x, 0, .410)], *[np.array([.006, .0098, .0098, .006])] * 2, 'barra', 8)
    q = np.linspace(0, 2 * np.pi, 17); F.tubo(np.stack([.019 * np.cos(q), 0 * q, -.024 + .024 * np.sin(q)], 1), .0050, .0050, 'presa', 7); F.tornito([(-.006, .006), (0, .0125), (.022, .0135), (.040, .0115), (.046, .006)], 'presa', 10); F.anello(.020, .0155, .009)
    # la tasca di cuoio, aperta sui lati, con il colpo dentro
    a = np.linspace(-1, 1, 15); F.rombo(np.stack([.056 * np.sin(a * np.pi / 2), 0 * a, .400 + .068 * np.cos(a * np.pi / 2)], 1), .0050, .036 * (1 - .75 * a ** 4) + .001, 'presa'); c = np.array([0, 0, .412]); R = .037
    if g < 2: F.sfera(c, R, 'ferro'); [F.tubo([c + np.array(d) * R * .93, c + np.array(d) * R * 1.12, c + np.array(d) * R * 1.45], *[np.array([.011, .0085, .0004])] * 2, 'barra', 7) for d in ((0, 0, -1), (.8, 0, -.6), (-.8, 0, -.6), (0, 1, 0), (0, -1, 0), (.55, .7, -.45), (-.55, -.7, -.45), (.55, -.7, -.45), (-.55, .7, -.45))] if g else None
    else:
        F.sfera(c, R * .72, 'pietra', 9); n = 11 if g == 2 else 15; i = np.arange(n) + .5; f = np.arccos(1 - 1.55 * i / n); q = np.pi * (1 + 5 ** .5) * i
        for d in np.stack([np.cos(q) * np.sin(f), np.sin(q) * np.sin(f), -np.cos(f)], 1): F.cristallo(c + d * R * .45, d, .040 if g == 2 else .062, .0145, F.rng)
    if g == 3: [F.cristallo((s * .054, 0, .395), (s, 0, -.5), .050, .0095, F.rng) for s in (1, -1)]
Arma.rombi = lambda s, n: 4 * 2 * (15 if s.g in (0, 3) else 9)   # quanti vertici ha aggiunto l'ultima punta

# asta, testa e lama in metri: servono a dare alle trame la grandezza giusta
ARMI = {
 'bastone': dict(fa=bastone, asta=1.38), 'scettro': dict(fa=scettro, asta=.54), 'mazza': dict(fa=mazza, asta=.42, lama=(.05, .165)), 'randello': dict(fa=randello, asta=.94, presa2=-.22),
 'martello_guerra': dict(fa=lambda F, g: martello(F, g, 1.12), asta=.62, testa=(.27, .15), lama=(.02, .13)), 'maglio': dict(fa=lambda F, g: martello(F, g, 1.55, True), asta=1.0, testa=(.38, .29), lama=(.02, .13), presa2=-.30),
 'lancia': dict(fa=lancia, asta=1.64, lama=(.045, .255)), 'giavellotto': dict(fa=lambda F, g: lancia(F, g, -.50, .42, .027, .125, .0145, collo=.24), asta=.92, lama=(.028, .125)), 'picca': dict(fa=lambda F, g: lancia(F, g, -.80, 1.18, .025, .40, .0180, True), asta=2.0, lama=(.026, .40), presa2=-.42), 'tridente': dict(fa=tridente, asta=1.48, lama=(.022, .24)),
 'arco_corto': dict(fa=lambda F, g: arco(F, g, .52, .20, .0150, .035), asta=1.1, presa2=0.), 'arco_lungo': dict(fa=lambda F, g: arco(F, g, .80, .20, .0160), asta=1.65, presa2=0.), 'arco_composito': dict(fa=lambda F, g: arco(F, g, .60, .25, .0170, .11, True), asta=1.25, presa2=0.),
 'balestra_mano': dict(fa=lambda F, g: balestra(F, g, 1.0, mano=True), asta=.36, lama=(.011, .05)), 'balestra_leggera': dict(fa=lambda F, g: balestra(F, g, 1.0), asta=.76, lama=(.011, .05), presa2=.20), 'balestra_pesante': dict(fa=lambda F, g: balestra(F, g, 1.18, True), asta=.9, lama=(.011, .05), presa2=.22),
 'ascia_bipenne': dict(fa=ascia_bipenne, asta=1.04, lama=(.15, .29), presa2=-.30), 'ascia_lancio': dict(fa=ascia_lancio, asta=.44, lama=(.12, .20)), 'alabarda': dict(fa=alabarda, asta=1.66, lama=(.10, .28), presa2=-.42), 'falce_guerra': dict(fa=falce_guerra, asta=1.48, lama=(.085, .50), presa2=-.40),
 'falcetto': dict(fa=falcetto, asta=.20, lama=(.06, .50)), 'mazzafrusto': dict(fa=mazzafrusto, asta=.44), 'frusta': dict(fa=frusta, asta=.22), 'guanti_ferrati': dict(fa=guanti_ferrati, asta=.2), 'fionda': dict(fa=fionda, asta=.2, lama=(.04, .15)),
}

def fai(nome, g, m=None):
    """m: il grado dei materiali, se non è quello dell'arma (armi_mutanti.py)"""
    d = ARMI[nome]; m = g if m is None else m; rng = np.random.default_rng(sum(map(ord, nome))); N = L * SS; S = {k: np.zeros((N, N) + ((3,) if k == 'col' else ()), np.float32) for k in ('col', 'met', 'ruv', 'luce', 'occ', 'nx', 'ny', 'pietra')}; S['occ'] += 1; S['ruv'] += .5; tg, tl = d.get('testa', (.20, .10)); lw, ll = d.get('lama', (.03, .15)); giro = lambda U, Z: np.minimum(np.abs((Z / .034) % 1 - .5) * .034, 9)
    P = {'legno': foglio('legno', .11, d['asta'], legno(m), rng), 'presa': foglio('presa', .11, .22, cuoio(m, .22), rng), 'barra': foglio('barra', .08, .05, ferro(m, orlo=True), rng), 'pietra': pietra_foglio(rng), 'ferro': foglio('ferro', .12, .16, ferro(m, segno=giro), rng), 'lama': foglio('lama', lw * 4, ll, lama(m, lw, ll, rng), rng), 'testa': foglio('testa', tg, tl, testa(m, tg, tl), rng), 'corda': foglio('corda', .016, .5, corda(m), rng)}
    for n, p in P.items():
        x, y, w, h = (q * SS for q in V.FOGLI[n]); o = 5 * SS
        for k in S: S[k][y - o:y + h + o, x - o:x + w + o] = np.pad(p[k], ((o, o), (o, o)) + ((0, 0),) * (p[k].ndim - 2), mode='edge')
    nn = np.stack([S['nx'], S['ny'], np.ones_like(S['nx'])], -1); nn /= np.linalg.norm(nn, axis=-1, keepdims=True); nn = giu(nn); nn /= np.linalg.norm(nn, axis=-1, keepdims=True)
    foto = {'colore': srgb(giu(S['col'])), 'rilievo': nn * .5 + .5, 'orm': np.concatenate([giu(S['occ']), np.clip(giu(S['ruv']), .05, 1), np.clip(giu(S['met']), 0, 1)], -1)}
    if m >= 2: foto['luce'] = np.concatenate([np.repeat(srgb(giu(S['luce'])), 3, -1), giu(np.clip(S['pietra'], 0, 1))], -1)
    foto = {k: np.stack([np.asarray(Image.fromarray(a[..., i].astype(np.float32)).resize((FINE, FINE), Image.LANCZOS)) for i in range(a.shape[-1])], -1) for k, a in foto.items()}
    F = Arma(m); d['fa'](F, g); f = tuple(np.float32(v) for v in (F.P, F.N, F.UV)) + (np.array(F.I),); A.scrivi(g, f, A.comprimi(foto, {'colore': 80, 'rilievo': 72, 'orm': 66, 'luce': 74}), nome, 0., d.get('presa2') if d.get('presa2') != 0. else 0., 'aste_vive.py')

if __name__ == '__main__':
    for q in sys.argv[1:] or ARMI:
        n, _, g = q.partition(':')
        for k in ([int(g)] if g else range(4)): fai(n, k)
