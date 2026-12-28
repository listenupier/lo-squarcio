"""Bardel, «Mano sigillata»: creatura liscia senza testa, le spalle finiscono in due mani enormi giunte e sigillate con la cera. python3 bardel.py"""
import cv2
import numpy as np
from creatura import *

DITA = [(-.066, .195, .0205), (-.024, .235, .0225), (.020, .225, .022), (.060, .175, .019)] # z, lungo, grosso


def corpo():
    ossa = {'bacino': (None, (0, -.17, -.04)), 'petto': ('bacino', (0, -.03, -.03))}
    for l, s in (('D', -1), ('S', 1)): ossa.update({'spalla' + l: ('petto', (s * .120, .085, -.02)), 'polso' + l: ('spalla' + l, (s * .105, .205, .02)), 'dita' + l: ('polso' + l, (s * .038, .355, .03)), 'punte' + l: ('dita' + l, (s * .022, .470, .03)), 'pollice' + l: ('polso' + l, (s * .055, .265, .10)), 'anca' + l: ('bacino', (s * .075, -.185, -.03)), 'garretto' + l: ('anca' + l, (s * .150, -.320, -.115)), 'piede' + l: ('garretto' + l, (s * .135, -.465, -.010))})
    f = dict(petto=(0, .10, -.03))
    for l, s in (('D', -1), ('S', 1)): f.update({'punte' + l: (s * .010, .58, .03), 'pollice' + l: (s * .02, .36, .12), 'piede' + l: (s * .14, -.48, .09)})
    c = Creatura(ossa, f); g = np.random.default_rng(301); gu = lambda P, S, A, C: C + (P - C) * (1 + .018 * np.sin(3 * A + 6 * S) + .015 * np.sin(7 * A - 9 * S))[..., None]
    # tronco liscio come cera, costole appena accennate, spalle che salgono dritte nei polsi
    c.metti(tubo([(0, -.245, -.035), (0, -.215, -.035), (0, -.13, -.040), (0, -.03, -.035), (0, .06, -.025), (0, .115, -.02), (0, .135, -.02)], [.02, .052, .070, .098, .165, .118, .01], [.02, .056, .072, .088, .110, .076, .01], n=28, passi=40, q=0, dorso=(0, 0, -1), forma=lambda P, S, A, C: gu(P, S, A, C) + (P - C) * (.020 * np.sin(S * 46) * np.exp(-((S - .56) / .16) ** 2) * (np.cos(A) < .4))[..., None]), ['bacino', 'petto'], 5)
    # la cicatrice dove c'era il collo
    for k in range(7): x = -.045 + .015 * k; c.metti(tubo([(x, .128, .012), (x, .143, -.012), (x, .130, -.042)], [.004, .006, .004], n=5, passi=6, q=2), 'petto')
    for l, s in (('D', -1), ('S', 1)):
        c.metti(tubo([(s * .060, .045, -.025), (s * .120, .070, -.02), (s * .150, .125, -.008), (s * .130, .175, .008), (s * .100, .215, .022), (s * .075, .255, .028)], [.075, .078, .066, .052, .046, .050], [.080, .080, .066, .050, .058, .070], n=18, passi=30, q=0, dorso=(0, 0, 1), forma=gu), ['petto', 'spalla' + l, 'polso' + l], 6)
        c.metti(tubo([(s * .088, .215, .022), (s * .062, .262, .028), (s * .043, .315, .028), (s * .037, .360, .026), (s * .035, .378, .024)], [.050, .074, .094, .096, .070], [.038, .034, .031, .026, .016], n=20, passi=24, q=0, dorso=(s, .2, 0), forma=lambda P, S, A, C: gu(P, S, A, C) + np.stack([s * .007 * np.maximum(0, np.cos(A)) * np.cos((P[..., 2] - .03) * 75), 0 * S, 0 * S], -1) * (S > .3)[..., None]), ['polso' + l, 'dita' + l], 6)
        for z, L_, r in DITA:
            q = [(s * .038, .345, .028 + z * .95), (s * .040, .375, .028 + z), (s * .036, .370 + L_ * .38, .028 + z), (s * .026, .370 + L_ * .70, .028 + z * .92), (s * .013, .368 + L_, .028 + z * .85)]
            c.metti(tubo(q, [r * .9, r, r * .96, r * .86, r * .45], n=11, passi=30, q=0, dorso=(s, 0, 0), forma=lambda P, S, A, C: C + (P - C) * (1 + .13 * (np.exp(-((S - .42) / .05) ** 2) + np.exp(-((S - .72) / .05) ** 2)))[..., None]), ['dita' + l, 'punte' + l], 7); c.metti(palla((s * (.026 + r * .42), .368 + L_ * .90, .028 + z * .87), (.004, r * 1.25, r * .62), 2, 10, (.3, .3, .8, .8)), 'punte' + l)
        c.metti(tubo([(s * .070, .235, .085), (s * .062, .275, .118), (s * .040, .325, .134), (s * .018, .375, .134)], [.034, .030, .024, .010], n=11, passi=20, q=0, dorso=(0, 0, 1)), ['polso' + l, 'pollice' + l], 6)
        for k in range(5): z = -.05 + .035 * k; c.metti(tubo([(s * (.095 - .01 * abs(k - 2)), .20, .02 + z * .5), (s * .078, .27, .025 + z * .9), (s * .066, .35, .028 + z)], [.004, .0055, .003], n=5, passi=10, q=0), 'polso' + l) # tendini
        A, E, W = (np.array(ossa[q + l][1]) for q in ('anca', 'garretto', 'piede')); K = np.array([s * .150, -.275, .055]); c.metti(tubo([A * [.5, 1, 1] + [0, .02, 0], A * .6 + K * .4, K, K * .45 + E * .55, E, E * .4 + W * .6, W], [.050, .052, .038, .028, .026, .017, .022], n=14, passi=34, q=0, dorso=(0, 0, 1), forma=gu), ['bacino', 'anca' + l, 'garretto' + l, 'piede' + l], 6)
        for x, L_ in ((-1, .82), (-.35, 1), (.35, 1), (1, .82)): # cammina su altre due mani: dita lunghe, aperte, con le nocche
            b = W + [x * .010, -.002, .002]; d = uno([x * .62, 0, 1]) * L_; c.metti(tubo([b - d * .02, b + d * .045 + [0, .018, 0], b + d * .085 + [0, .006, 0], b + d * .122 + [0, -.012, 0], b + d * .150 + [0, -.024, 0]], [.017, .0165, .015, .0135, .006], n=8, passi=14, q=0, dorso=(0, 1, 0), forma=lambda P, S, A, C: C + (P - C) * (1 + .22 * (np.exp(-((S - .32) / .06) ** 2) + np.exp(-((S - .66) / .06) ** 2)))[..., None]), 'piede' + l); e = b + d * .138 + [0, -.010, 0]; c.metti(palla(e, (.008, .004, .010), 2, 8, (.3, .3, .8, .8)), 'piede' + l)
        b = W + [-s * .012, 0, -.004]; c.metti(tubo([b, b + [-s * .040, .006, -.018], b + [-s * .066, -.010, -.002], b + [-s * .078, -.022, .022]], [.016, .016, .013, .005], n=8, passi=12, q=0, dorso=(0, 1, 0)), 'piede' + l) # il pollice
    # la cera: cola dalle punte e chiude il taglio tra i palmi. meta' resta a destra e meta' a sinistra quando si strappa
    for k in range(15): # la cera e' colata anche addosso: dal collo mozzo giu' per il petto e le spalle
        x = -.135 + .27 * k / 14 + .008 * g.normal(); b = 1 if k % 3 else -1; L_ = .06 + .17 * g.random(); zz = lambda y: -.032 + b * (.004 + .098 * np.sqrt(max(.02, 1 - (x / .172) ** 2)) * (1 if y < .07 else max(.25, 1 - (y - .07) * 9))); c.metti(tubo([(x * .8, .128 - abs(x) * .25, -.02), (x * .95, .105, zz(.105)), (x, .06, zz(.06)), (x, .07 - L_ * .6, zz(0)), (x, .06 - L_, zz(0) - b * .004)], [.012, .017, .012, .010, .005], n=6, passi=12, q=1), ['bacino', 'petto'], 5)
    for l, s in (('D', -1), ('S', 1)):
        for k in range(15):
            z = .028 + g.uniform(-.085, .085); y = .545 + .03 * g.random() - 2.2 * (z - .028) ** 2 * 6; L_ = .06 + .15 * g.random(); x = s * (.012 + .012 * g.random()); c.metti(tubo([(x * .3, y + .012, z), (x, y, z), (x * 1.8, y - L_ * .4, z * 1.02), (x * 2.2, y - L_ * .85, z * 1.03), (x * 2.2, y - L_, z * 1.03)], [.010, .016, .011, .012, .004], n=7, passi=14, q=1), 'punte' + l if L_ < .1 else ['dita' + l, 'punte' + l], 7)
        for k in range(11): y = .27 + .025 * k + .01 * g.random(); L_ = .03 + .09 * g.random(); f_ = .118 - .10 * max(0, y - .42); c.metti(tubo([(s * .004, y + .01, f_ - .008), (s * .014, y, f_ + .008), (s * .020, y - L_ * .6, f_ + .012), (s * .020, y - L_, f_ + .010)], [.008, .015, .011, .004], n=7, passi=11, q=1), ['polso' + l, 'dita' + l, 'punte' + l], 7)
    c.metti(palla((0, .355, .138), (.040, .042, .016), 1, 18), 'ditaS'); c.metti(tubo([(np.sin(a) * .027, .355 + np.cos(a) * .028, .152) for a in np.linspace(0, G, 15)], .005, n=5, passi=20, q=1), 'ditaS')
    for a in (0, G / 3, 2 * G / 3): c.metti(tubo([(0, .355, .153), (np.sin(a) * .020, .355 + np.cos(a) * .021, .152)], .004, n=5, passi=4, q=1), 'ditaS')
    # mani enormi: tutto quel che sta sopra i polsi cresce di un terzo
    O = np.array([0, .225, .028]); K = lambda P: O + (P - O) * (1 + .36 * np.clip((P[..., 1:2] - .215) / .09, 0, 1)); c.pz = [(K(p[0]), *p[1:]) for p in c.pz]; c.ossa = {k: (p, K(v)) for k, (p, v) in c.ossa.items()}; return c


def quadri():
    c, n = macchie((92, 82, 80), 3001, .08, .025); c = mescola(c, (70, 58, 64), np.clip(n[0] * .8 + n[1] * .3, 0, 1) * .5); L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; v = np.abs(np.sin((y * 5 + .5 * n[0] + .22 * n[1]) * np.pi)); c = mescola(c, (92, 88, 104), (v < .05) * np.clip(n[1], 0, 1) * .55)
    w, m = macchie((58, 27, 25), 3011, .10, .03); w = mescola(w, (84, 48, 42), np.clip(m[0] * .9, 0, 1) * .5); return [c, w, osso(3021, (118, 104, 92)), c]


if __name__ == '__main__': corpo().scrivi('bardel', quadri(), 1.8)
