"""Vorgul, «Manette spezzate»: gigante a quattro braccia con la testa chiusa in un ceppo di ferro da cui sporge solo la mascella. python3 vorgul.py"""
import numpy as np
from creatura import *

BR = {'a': ((.215, .185, -.010), (.385, .030, -.030), (.405, -.200, .095)), 'b': ((.165, .020, .060), (.285, -.130, .060), (.215, -.215, .225))}


def corpo():
    ossa = {'bacino': (None, (0, -.170, -.030)), 'vita': ('bacino', (0, -.090, -.030)), 'petto': ('vita', (0, .060, -.010)), 'testa': ('petto', (0, .210, .090)), 'mandibola': ('testa', (0, .215, .155))}
    for l, s in (('D', -1), ('S', 1)):
        for q in 'ab':
            A, E, W = (np.array(v) * [s, 1, 1] for v in BR[q]); ossa.update({f'{q}0{l}': ('petto', A), f'{q}1{l}': (f'{q}0{l}', E), f'{q}2{l}': (f'{q}1{l}', W)})
        W = np.array(BR['a'][2]) * [s, 1, 1]; ossa.update({'cat0' + l: ('a2' + l, W + [s * .052, -.010, -.020]), 'cat1' + l: ('cat0' + l, W + [s * .062, -.090, -.030])}); ossa.update({'anca' + l: ('bacino', (s * .100, -.190, -.030)), 'ginocchio' + l: ('anca' + l, (s * .155, -.315, .035)), 'piede' + l: ('ginocchio' + l, (s * .155, -.452, -.040))})
    f = dict(testa=(0, .34, .12), mandibola=(0, .125, .30))
    for l, s in (('D', -1), ('S', 1)): f.update({'a2' + l: (s * .40, -.32, .13), 'b2' + l: (s * .18, -.27, .31), 'cat1' + l: (s * .47, -.40, .06), 'piede' + l: (s * .16, -.48, .07)})
    c = Creatura(ossa, f); g = np.random.default_rng(401); gu = lambda P, S, A, C: C + (P - C) * (1 + .035 * np.sin(4 * A + 7 * S) + .025 * np.sin(9 * A - 12 * S))[..., None]
    # tronco a barile, gobbo: le spalle doppie fanno due creste
    c.metti(tubo([(0, -.265, -.02), (0, -.235, -.03), (0, -.170, -.03), (0, -.080, -.02), (0, .040, -.015), (0, .150, -.020), (0, .225, .010), (0, .255, .060), (0, .262, .095)], [.05, .125, .160, .155, .185, .215, .180, .110, .03], [.05, .115, .140, .150, .165, .160, .130, .095, .03], n=28, passi=40, q=0, dorso=(0, 0, -1), forma=lambda P, S, A, C: C + (P - C) * (1 + .035 * np.sin(4 * A + 7 * S) + .03 * np.sin(9 * A - 12 * S) - .10 * np.exp(-(A / .16) ** 2) * (S > .25) + .07 * np.exp(-((np.abs(A) - .55) / .3) ** 2) * np.exp(-((S - .68) / .15) ** 2) - .07 * np.exp(-((np.abs(A) - np.pi) / .14) ** 2) * (S > .3))[..., None]), ['bacino', 'vita', 'petto'], 5)
    for s in (-1, 1): # petti cadenti, costole, cicatrici cucite
        c.metti(palla((s * .080, .075, .125), (.088, .050, .030), 0, 14), 'petto')
        for k in range(4): y = .000 - .034 * k; c.metti(tubo([(s * .045, y - .006, .138 - .004 * k), (s * .110, y + .004, .108), (s * .158, y + .020, .040)], [.006, .012, .007], n=6, passi=11, q=0), ['vita', 'petto'], 6)
    for k in range(9): y = -.150 + .042 * k; c.metti(palla((0, y, -.172 - .012 * np.sin(k * .45)), (.022, .024, .024), 0, 9), ['bacino', 'vita', 'petto'], 6)
    # cinghia di ferro alla vita con stracci
    c.metti(tubo([(0, -.186, -.03), (0, -.184, -.03), (0, -.146, -.03), (0, -.144, -.03)], [.15, .172, .170, .15], [.135, .154, .156, .14], n=30, passi=7, q=1, dorso=(0, 0, -1)), 'bacino')
    for k in range(9): a = G * (k + .3 * g.random()) / 9; b = np.array([np.sin(a) * .165, -.175, -.03 + np.cos(a) * .150]); t = np.array([np.cos(a), 0, -np.sin(a)]); L_ = .13 + .08 * g.random(); P = np.array([[b + t * .056 * (v - .5) * 2 * (1 - .25 * u) + [np.sin(a) * .035 * u, -L_ * u * (1 - .28 * (j % 2) * (u > .8)), np.cos(a) * .035 * u] + np.array([np.sin(a), 0, np.cos(a)]) * .010 * np.sin(j * 2 + 4 * u) for j, v in enumerate(np.linspace(0, 1, 6))] for u in np.linspace(0, 1, 6)]); n_ = np.array([np.sin(a), 0, np.cos(a)]); c.metti(faccia(P, 3, n_, (.55, 0, .95, .45)), 'bacino'); c.metti(faccia(P - n_ * .003, 3, -n_, (.55, 0, .95, .45)), 'bacino')
    # il ceppo: due mezze casse di ferro inchiodate, fasce, lucchetto; niente occhi
    b_ = lambda y, h, w, d, q=1: tubo([(-w - .002, y, .115), (-w - .001, y, .115), (-w, y, .115), (w, y, .115), (w + .001, y, .115), (w + .002, y, .115)], [.002, d * .97, d, d, d * .97, .002], [.002, h * .97, h, h, h * .97, .002], n=24, passi=16, q=q, dorso=(0, 1, 0), squadro=7); c.metti(b_(.372, .058, .152, .118), 'testa'); c.metti(b_(.262, .046, .158, .124), 'testa'); c.metti(b_(.311, .010, .140, .106), 'testa')
    for x in (-.105, .105): c.metti(tubo([(x - .021, .314, .115), (x - .020, .314, .115), (x + .020, .314, .115), (x + .021, .314, .115)], [.126, .134, .134, .126], [.112, .124, .124, .112], n=28, passi=6, q=1, dorso=(0, 1, 0), squadro=7), 'testa')
    for x in (-.105, .105, -.040, .040):
        for y in (.250, .285, .350, .400): c.metti(palla((x, y, .115 + (.134 if abs(x) > .1 else .121)), (.0105, .0105, .008), 1, 7), 'testa')
    c.metti(tubo([(0, .300, .235), (0, .300, .262)], [.034, .030], [.030, .027], n=14, passi=4, q=1, dorso=(0, 1, 0), squadro=4), 'testa'); c.metti(maglia((0, .336, .250), (0, 1, 0), (1, 0, 0), .058, .050, .0068, 1, 14, 5), 'testa'); c.metti(palla((0, .298, .263), (.006, .010, .004), 3, 7, (0, 0, .4, .4)), 'testa')
    for s in (-1, 1): c.metti(maglia((s * .182, .318, .115), (0, 1, 0), (0, 0, 1), .090, .090, .0115, 1, 18, 6), 'testa'); [c.metti(p, 'testa') for p, _ in catena([(s * .186, .285, .115), (s * .200, .220, .100), (s * .196, .150, .085)], .054, .034, .0072)]
    for k in range(6): x = -.12 + .048 * k; c.metti(tubo([(x, .228, .20), (x * 1.02, .205, .222), (x * 1.03, .165 - .02 * (k % 2), .222)], [.006, .005, .001], n=6, passi=7, q=3, dentro=(0, .55, .4, .95)), 'testa') # sangue rappreso che cola dal bordo
    # la mascella: enorme, spinta fuori sotto il ferro, denti storti e lingua
    c.metti(palla((0, .215, .170), (.112, .036, .098), 3, 14, (0, 0, .4, .4)), 'testa'); c.metti(tubo([(0, .205, .080), (0, .180, .140), (0, .152, .210), (0, .138, .270), (0, .140, .312), (0, .144, .324)], [.110, .132, .128, .102, .058, .01], [.050, .052, .046, .040, .030, .01], n=24, passi=26, q=0, forma=lambda P, S, A, C: np.where((P[..., 1:2] > C[..., 1:2] + .012) & (S[..., None] > .2), P * [1, 0, 1] + [0, 1, 0] * (C + .012 - .020 * np.clip(1 - np.abs(P[..., 0:1]) / .10, 0, 1)), gu(P, S, A, C))), 'mandibola')
    for k in range(13):
        a = -1.32 + 2.64 * k / 12; b = np.array([np.sin(a) * .108, .166 - .026 * abs(np.sin(a)) ** 3, .185 + np.cos(a) * .112]); L_ = .030 + .030 * (k in (2, 3, 9, 10)) + .008 * g.random(); c.metti(spina([b, b + [.004 * g.normal(), L_ * .6, .008], b + [.008 * g.normal(), L_, .004]], [.0135, .0105, .003], q=2, n=6, passi=7), 'mandibola')
    c.metti(tubo([(0, .178, .15), (0, .172, .22), (.010, .172, .29), (.022, .140, .340), (.026, .095, .345)], [.050, .046, .038, .028, .008], [.014, .015, .013, .011, .004], n=11, passi=20, q=3, dentro=(0, .55, .4, .95)), 'mandibola')
    # braccia: le alte enormi, le basse piu' corte; manette spezzate, mani con dita tozze
    for l, s in (('D', -1), ('S', 1)):
        for q, m in (('a', 1.), ('b', .74)):
            A, E, W = (np.array(ossa[f'{q}{i}{l}'][1]) for i in range(3)); c.metti(tubo([A * [.45, 1, 1], A * [.85, 1, 1], A * .75 + E * .25, A * .3 + E * .7, E, E * .7 + W * .3, E * .2 + W * .8, W], np.array([.075, .100, .094, .072, .066, .074, .050, .050]) * m, n=15, passi=30, q=0, dorso=(0, 0, 1), forma=lambda P, S, A_, C: C + (P - C) * (1 + .05 * np.sin(3 * A_ + 11 * S) + .03 * np.sin(8 * A_ - 14 * S))[..., None]), ['petto', f'{q}0{l}', f'{q}1{l}', f'{q}2{l}'], 5); c.metti(palla(E - uno(A + W - 2 * E) * .046 * m, (.028 * m,) * 3, 0, 9), f'{q}1{l}')
            d = uno(W - E); K = W - d * .018 * m; lato = uno(np.cross(d, [0, 0, 1])); a_ = np.linspace(.35, G - .35, 22); e_ = np.cross(d, lato); c.metti(tubo([K + (lato * np.sin(x) * s + e_ * np.cos(x)) * .062 * m for x in a_], .0135 * m, .034 * m, n=8, passi=26, q=1, dorso=d, squadro=3.5), f'{q}2{l}')
            for x in (.35, G - .35): c.metti(palla(K + (lato * np.sin(x) * s + e_ * np.cos(x)) * .070 * m, (.018 * m, .018 * m, .018 * m), 1, 7), f'{q}2{l}')
            H = W + d * .056 * m; c.metti(palla(H, (.058 * m, .056 * m, .050 * m), 0, 14), f'{q}2{l}'); av = uno(np.array([0, 0, 1.]) - d * d[2]); lt = np.cross(d, av)
            for k, x in enumerate((-.75, -.25, .25, .75)): b = H + lt * x * .046 * m + d * .028 * m; t1 = b + d * .062 * m + av * .012 * m; t2 = t1 + d * .034 * m + av * .034 * m; c.metti(tubo([b, t1, t2], [.0205 * m, .0185 * m, .0145 * m], n=8, passi=11, q=0), f'{q}2{l}'); c.metti(spina([t2 - av * .006 * m, t2 + (d * .4 + av) * .024 * m], [.0125 * m, .003 * m], q=2, n=6, passi=4), f'{q}2{l}')
            b = H - lt * s * .048 * m; t1 = b - lt * s * .024 * m + av * .036 * m + d * .012 * m; c.metti(tubo([b, t1, t1 + av * .028 * m + d * .022 * m], [.021 * m, .019 * m, .013 * m], n=8, passi=9, q=0), f'{q}2{l}')
        W = np.array(ossa['cat0' + l][1]); [c.metti(p, 'cat0' + l if t < .42 else 'cat1' + l) for p, t in catena([W, W + [s * .012, -.085, -.010], W + [s * .010, -.200, .010], W + [s * .012, -.262, .040]], .066, .040, .0088)]
        A, E, W = (np.array(ossa[q + l][1]) for q in ('anca', 'ginocchio', 'piede')); c.metti(tubo([A * [.6, 1, 1] + [0, .03, 0], A, A * .4 + E * .6, E, E * .5 + W * .5, W * .9 + E * .1, W - [0, .02, 0]], [.090, .100, .086, .070, .066, .052, .056], n=16, passi=30, q=0, dorso=(0, 0, 1), forma=gu), ['bacino', 'anca' + l, 'ginocchio' + l, 'piede' + l], 5)
        c.metti(tubo([W + [0, -.018, -.045], W + [0, -.016, -.030], W + [0, -.014, .030], W + [s * .004, -.022, .085], W + [s * .006, -.027, .104]], [.03, .052, .060, .064, .03], [.014, .032, .036, .024, .010], n=14, passi=16, q=0), 'piede' + l)
        for k in range(4): b = W + [s * (-.040 + .029 * k), -.028, .092 - .010 * k]; c.metti(palla(b, (.017, .015, .024), 0, 8), 'piede' + l); c.metti(spina([b + [0, .004, .014], b + [0, -.006, .040]], [.0105, .002], q=2, n=5, passi=4), 'piede' + l)
        c.metti(maglia(W + [0, .035, .0], (1, 0, 0), (0, 0, 1), .142, .142, .0135, 1, 20, 6), 'piede' + l)
    return c


def quadri():
    L = 512; c, n = macchie((98, 88, 82), 4001, .11, .05); c = mescola(c, (62, 56, 58), np.clip(n[0] * .8 + n[1] * .4, 0, 1) * .55); c = mescola(c, (118, 82, 74), np.clip(-n[0] * .7 + n[1] * .4 - .35, 0, 1) * .45)
    e = np.zeros((L, L, 3), 'f4') + (15, 11, 12); r, m = macchie((60, 38, 40), 4011, .12, .05); e[:L // 2, :L // 2] = r[:L // 2, :L // 2]; t, m = macchie((62, 52, 44), 4021, .16, .08); e[L // 2:, L // 2:] = t[L // 2:, L // 2:]; return [c, ferro(4031, (68, 62, 60), (84, 52, 38)), osso(4041, (140, 126, 96)), e]


if __name__ == '__main__': corpo().scrivi('vorgul', quadri(), 2.4)
