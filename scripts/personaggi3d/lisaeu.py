"""Lisaeu, «Mani d'inchiostro»: civetta mostruosa dagli occhi bendati, sotto le ali quattro mani nere che gocciolano. python3 lisaeu.py"""
import numpy as np
from creatura import *

BR = {'a': ((.115, .060, .045), (.250, -.060, .110), (.205, -.180, .255)), 'b': ((.105, -.050, .040), (.205, -.200, .060), (.130, -.300, .215))}
AL = ((.120, .135, -.040), (.265, .200, -.095), (.365, .060, -.075), (.400, -.140, -.090))


def corpo():
    ossa = {'bacino': (None, (0, -.150, -.020)), 'petto': ('bacino', (0, .020, -.020)), 'testa': ('petto', (0, .185, .010)), 'becco': ('testa', (0, .235, .150)), 'coda': ('bacino', (0, -.170, -.130))}
    f = dict(testa=(0, .40, .02), becco=(0, .17, .20), coda=(0, -.33, -.30))
    for l, s in (('D', -1), ('S', 1)):
        for i in range(3): ossa[f'ala{i}{l}'] = ('petto' if not i else f'ala{i - 1}{l}', np.array(AL[i]) * [s, 1, 1])
        f['ala2' + l] = np.array(AL[3]) * [s, 1, 1]
        for q in 'ab':
            for i in range(3): ossa[f'{q}{i}{l}'] = ('petto' if not i else f'{q}{i - 1}{l}', np.array(BR[q][i]) * [s, 1, 1])
        f['a2' + l] = (s * .18, -.25, .36); f['b2' + l] = (s * .10, -.37, .31)
        ossa.update({'anca' + l: ('bacino', (s * .070, -.190, .010)), 'ginocchio' + l: ('anca' + l, (s * .088, -.310, -.060)), 'piede' + l: ('ginocchio' + l, (s * .092, -.452, .015))}); f['piede' + l] = (s * .095, -.48, .10)
    c = Creatura(ossa, f); g = np.random.default_rng(441)
    Yb = [-.255, -.225, -.150, -.040, .080, .170, .215]; RX = [.03, .090, .140, .165, .150, .115, .09]; RZ = [.03, .085, .125, .140, .125, .100, .08]; f_ = lambda y, q: float(np.interp(y, Yb, q))
    c.metti(tubo([(0, y, -.020) for y in Yb], RX, RZ, n=20, passi=22, q=0, dorso=(0, 0, 1)), ['bacino', 'petto'], 5)
    # testa larga, disco del muso di pelle nuda e pallida, benda stretta e macchiata
    H = np.array([0, .300, .012]); c.metti(palla(H, (.150, .128, .130), 0, 20), 'testa')
    for s in (-1, 1):
        P = np.array([[H + [s * (.062 + np.sin(a) * r * .080), -.005 + np.cos(a) * r * .100, .088 + .046 * (1 - r) + .030 * r * r - .030 * max(0, np.sin(a)) * r] for a in np.linspace(0, G, 17)] for r in (.05, .35, .7, 1.)]); c.metti(faccia(P, 3, np.array([0, 0, 1.]), (0, .55, .45, .95)), 'testa')
        for k in range(20): a = G * k / 20; b = H + [s * (.062 + np.sin(a) * .078), -.005 + np.cos(a) * .098, .112 - .030 * max(0, np.sin(a))]; v = np.array([s * np.sin(a), np.cos(a), -.15]); [c.metti(p, 'testa') for p in penna(b, v, (0, 0, 1), .044 + .012 * g.random(), .012, 1, (0, 0, .5, 1), .35)]
        for k in range(5): b = H + [s * (.070 + .010 * k), .095 - .006 * k, .030 - .012 * k]; [c.metti(p, 'testa') for p in penna(b, (s * (.42 + .10 * k), 1, -.25), (0, 0, 1), .125 - .016 * k, .013, 1, (.5, 0, 1, 1), .10)]
    B_ = lambda t, y, r=1.: np.array([np.sin(t) * .158 * r, H[1] + y + .008 * np.cos(2 * t), H[2] + np.cos(t) * .150 * r + .006])
    for y, r, k in ((.030, 1., 0), (.012, 1.012, 1), (-.008, 1., 2)): c.metti(tubo([B_(t, y + .010 * np.sin(t + k * 2), r) for t in np.linspace(0, G, 21)], .0045, .0165, n=6, passi=40, q=3, dorso=(0, 1, 0), dentro=(.55, .55, .95, .95)), 'testa')
    for s, L_ in ((-1, .16), (1, .24)): P = np.array([[H + [s * .020 + s * .020 * u + .014 * e, .01 - L_ * u, -.146 - .050 * np.sin(2.2 * u) + .010 * e] for e in (-1, 1)] for u in np.linspace(0, 1, 7)]); [c.metti(faccia(P - [0, 0, .002 * (e < 0)], 3, np.array([0, 0, 1. * -e]), (.55, .55, .95, .95)), 'testa') for e in (1, -1)]
    for s in (-1, 1): # sotto la benda cola il nero
        for x, L_ in ((.045, .10), (.072, .15), (.090, .07)): b = np.array([s * x, .290, H[2] + .150 - .25 * x * x * 6]); c.metti(tubo([b, b - [0, L_ * .5, -.004], b - [0, L_, .010]], [.0075, .0060, .0010], n=6, passi=9, q=3, dentro=(0, 0, .4, .4)), 'testa')
    c.metti(tubo([(0, .285, .120), (0, .275, .165), (0, .240, .202), (0, .195, .205), (0, .172, .194)], [.034, .032, .024, .013, .002], [.030, .030, .026, .016, .002], n=11, passi=18, q=2), 'testa'); c.metti(tubo([(0, .232, .135), (0, .214, .165), (0, .196, .182)], [.026, .020, .003], [.012, .010, .003], n=9, passi=9, q=2), 'becco'); c.metti(palla((0, .240, .150), (.022, .016, .026), 3, 9, (0, 0, .4, .4)), 'testa')
    # penne del corpo: file sfalsate dall'alto in basso, chiare sul petto
    for r in range(11):
        y = .185 - .036 * r; m = 17 - abs(r - 5) // 2 * 1
        for k in range(m):
            a = G * (k + .5 * (r % 2)) / m; n_ = np.array([np.sin(a), .10, np.cos(a)]); b = np.array([np.sin(a) * (f_(y, RX) + .002), y, -.020 + np.cos(a) * (f_(y, RZ) + .002)]); [c.metti(p, ['bacino', 'petto'], 5) for p in penna(b, (np.sin(a) * .22 + .26 * g.normal(), -1, np.cos(a) * .22), n_, .070 + .060 * g.random(), .021 + .006 * g.random(), 1, (0, 0, .5, 1) if abs(np.sin(a / 2)) < .55 else (.5, 0, 1, 1), .10)]
    for k in range(9): x = (k - 4) / 4; [c.metti(p, 'coda') for p in penna((x * .055, -.170, -.115), (x * .35, -.55, -.75), (0, .8, -.6), .245 - .05 * abs(x), .024, 1, (.5, 0, 1, 1), .10)]
    for l, s in (('D', -1), ('S', 1)):
        A = [np.array(v) * [s, 1, 1] for v in AL]; O = [f'ala{i}{l}' for i in range(3)]; c.metti(tubo([A[0] * [.7, 1, 1], A[0], A[0] * .5 + A[1] * .5, A[1], A[1] * .5 + A[2] * .5, A[2], A[3] * .35 + A[2] * .65], [.040, .042, .032, .026, .020, .016, .004], n=9, passi=24, q=0), ['petto'] + O, 7)
        lungo = Pc([0, 1, 2, 2.6], [A[0], A[1], A[2], A[2] * .6 + A[3] * .4])
        for fila, (nn, L0, L1, W, alza, col) in enumerate(((16, .22, .40, .025, 0., 1), (15, .13, .20, .022, .012, 0), (14, .07, .10, .018, .022, 1))): # remiganti, copritrici, spalla
            for k in range(nn):
                t = .15 + 2.4 * k / (nn - 1); b = lungo(t) + np.array([0, .002, .010 * fila - .008 + alza * .3]); fuori = np.clip((t - .9) / 1.7, 0, 1); v = uno([s * (.05 + .42 * fuori), -1, -.30 + .12 * fuori]); L_ = (L0 + (L1 - L0) * np.sin(np.clip(t / 2.2, 0, 1) * np.pi * .62)) * (.92 + .16 * g.random()); o = O[0] if t < .85 else O[1] if t < 1.75 else O[2]
                [c.metti(p, o) for p in penna(b, v + np.array([.05 * g.normal(), 0, 0]), (s * .25, .1, 1), L_, W * (1 + .2 * g.random()), 1, (.5, 0, 1, 1) if (col + k) % 5 else (0, 0, .5, 1), .10)]
        # le mani: braccia di inchiostro, troppo lunghe, sei dita a goccia
        for q in 'ab':
            A_, E, W = (np.array(v) * [s, 1, 1] for v in BR[q]); O = [f'{q}{i}{l}' for i in range(3)]; c.metti(tubo([A_ * [.5, 1, .3], A_, A_ * .4 + E * .6, E, E * .5 + W * .5, W], [.034, .032, .024, .024, .017, .017], n=10, passi=32, q=3, dentro=(.55, 0, .95, .45), forma=lambda P, S, A, C: C + (P - C) * (1 + .14 * np.sin(S * 38 + 2 * np.sin(A)))[..., None]), ['petto'] + O, 7)
            d = uno(W - E); lt = uno(np.cross(d, [0, 1, 0])); u = np.cross(lt, d); c.metti(palla(W + d * .030, (.032, .022, .038), 3, 12, (.55, 0, .95, .45)), O[2])
            for k in range(5): x = (k - 2) / 2; b = W + d * .045 + lt * x * .026; L_ = .115 - .022 * abs(x); v = uno(d + lt * x * .62); t1 = b + v * L_ * .45 + u * .014; t2 = b + v * L_ - u * .030; c.metti(tubo([b, t1, t2, t2 - u * .008 + v * .020], [.0125, .0100, .0072, .0008], n=6, passi=11, q=3, dentro=(.55, 0, .95, .45)), O[2])
            b = W + d * .012 - lt * s * .026; v = uno(d * .55 - lt * s); c.metti(tubo([b, b + v * .036, b + v * .064 + d * .022], [.0130, .0105, .001], n=6, passi=8, q=3, dentro=(.55, 0, .95, .45)), O[2])
            for x, L_ in ((-.018, .070), (.004, .125), (.022, .050)): b = W + d * .045 + lt * x - [0, .014, 0]; c.metti(tubo([b, b - [0, L_ * .45, 0], b - [0, L_ * .86, 0], b - [0, L_, 0]], [.0085, .0032, .0070, .0008], n=6, passi=10, q=3, dentro=(.55, 0, .95, .45)), O[2])
            for t, L_ in ((.35, .05), (.62, .085)): b = E * (1 - t) + W * t; c.metti(tubo([b, b - [0, L_ * .5, 0], b - [0, L_ * .88, 0], b - [0, L_, 0]], [.0085, .0035, .0065, .0008], n=6, passi=9, q=3, dentro=(.55, 0, .95, .45)), O[1])
        A_, E, W = (np.array(ossa[q + l][1]) for q in ('anca', 'ginocchio', 'piede')); c.metti(tubo([A_ + [0, .04, 0], A_, A_ * .4 + E * .6, E, E * .5 + W * .5, W], [.055, .062, .040, .024, .017, .020], n=11, passi=22, q=0), ['bacino', 'anca' + l, 'ginocchio' + l, 'piede' + l], 6)
        for k in range(16): t = g.uniform(0, .75); a = g.uniform(0, G); b = A_ * (1 - t) + E * t + np.array([np.sin(a), 0, np.cos(a)]) * (.056 - .030 * t); [c.metti(p, ['anca' + l, 'ginocchio' + l], 6) for p in penna(b, (np.sin(a) * .25, -1, np.cos(a) * .25), (np.sin(a), 0, np.cos(a)), .066, .015, 1, (0, 0, .5, 1), .10)]
        for x, L_ in ((-.55, .085), (0, .105), (.55, .088), (np.pi, .062)): v = np.array([np.sin(x + s * .08), 0, np.cos(x + s * .08)]); b = np.array([W[0], -.468, W[2]]); c.metti(tubo([b + [0, .012, 0], b + v * L_ * .5 + [0, .010, 0], b + v * L_ - [0, .004, 0]], [.017, .0140, .0115], n=7, passi=9, q=2), 'piede' + l); e = b + v * L_; c.metti(spina([e - v * .012 + [0, .002, 0], e + v * .024 + [0, .008, 0], e + v * .044 - [0, .026, 0]], [.0105, .0080, .0008], q=3, dentro=(0, 0, .4, .4), n=6, passi=7), 'piede' + l)
    return c


def quadri():
    L = 512; c, n = macchie((96, 90, 88), 4401, .14, .07); y, x = np.mgrid[0:L, 0:L].astype('f4') / L
    # penne: a sinistra chiare (petto), a destra scure (ali); rachide e bande lungo la penna (x = dalla radice alla punta non serve: v = lungo)
    chi, m = macchie((140, 134, 128), 4411, .08, .06); scu, k = macchie((98, 92, 90), 4421, .12, .07); p = np.where((x < .5)[..., None], chi, scu); u = np.where(x < .5, x * 2, x * 2 - 1); banda = np.clip(np.sin(u * G * 3.2 + .6 * n[1]) * 1.6 - .5, 0, 1); p = mescola(p, (52, 44, 42), banda * np.where(x < .5, .55, .7)); p = p * (1 - .35 * np.exp(-((y - .5) / .035) ** 2))[..., None] * (.80 + .35 * u)[..., None]
    e = np.zeros((L, L, 3), 'f4') + (11, 10, 13); f1, a = macchie((122, 106, 98), 4431, .08, .05); f1 = mescola(f1, (92, 66, 66), np.clip(a[0] * .9, 0, 1) * .5); b1, a = macchie((150, 142, 124), 4441, .08, .05); b1 = mescola(b1, (52, 40, 40), np.clip(a[0] * .9 + a[1] * .4 - .05, 0, 1) * .75); i1, a = macchie((24, 24, 28), 4451, .20, .08); i1 = mescola(i1, (84, 86, 98), np.clip(a[1] - .75, 0, 1) * .7)
    H = L // 2; e[:H, :H] = f1[:H, :H]; e[:H, H:] = b1[:H, H:]; e[H:, H:] = i1[H:, H:]; o = osso(4461, (104, 92, 72)); return [c, p, o, e]


if __name__ == '__main__': corpo().scrivi('lisaeu', quadri(), 1.8)
