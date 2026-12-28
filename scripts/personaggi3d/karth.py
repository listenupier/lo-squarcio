"""Karth, «Lingua sciolta»: rospo dalla pelle grigia, lingua lunghissima e biforcuta che finisce in piccole dita. python3 karth.py"""
import cv2
import numpy as np
from creatura import *

LINGUA = [(0, -.115, .250), (0, -.150, .355), (0, -.245, .420), (0, -.360, .440), (0, -.440, .500), (0, -.462, .590), (0, -.462, .680)]


def cala(P): # gli angoli della bocca scendono: un rospo che non sorride
    P = np.array(P, float); P[..., 1] -= .062 * np.clip((.335 - P[..., 2]) / .16, 0, 1) * np.clip(np.abs(P[..., 0]) / .19, 0, 1.1) ** 2 * np.clip((P[..., 2] - .02) / .08, 0, 1) * np.clip((.03 - P[..., 1]) / .09, 0, 1); return P


def corpo():
    ossa = {'bacino': (None, (0, -.18, -.16)), 'petto': ('bacino', (0, -.10, .02)), 'testa': ('petto', (0, -.02, .16)), 'mandibola': ('petto', (0, -.115, .13)), 'gola': ('petto', (0, -.19, .16))}
    p = 'testa'
    for i in range(6): ossa[f'lingua{i}'] = (p, LINGUA[i]); p = f'lingua{i}'
    for l, s in (('D', -1), ('S', 1)):
        ossa.update({'ramo0' + l: ('lingua5', (s * .008, -.462, .680)), 'ramo1' + l: ('ramo0' + l, (s * .060, -.462, .750)), 'dita' + l: ('ramo1' + l, (s * .085, -.460, .825)), 'occhio' + l: ('testa', (s * .115, .075, .165)), 'spalla' + l: ('petto', (s * .165, -.175, .085)), 'gomito' + l: ('spalla' + l, (s * .285, -.300, .030)), 'mano' + l: ('gomito' + l, (s * .245, -.460, .130)), 'anca' + l: ('bacino', (s * .130, -.235, -.180)), 'ginocchio' + l: ('anca' + l, (s * .330, -.215, .030)), 'piede' + l: ('ginocchio' + l, (s * .300, -.462, -.170))})
    f = dict(testa=(0, -.02, .34), mandibola=(0, -.14, .32), gola=(0, -.24, .24), lingua5=LINGUA[6])
    for l, s in (('D', -1), ('S', 1)): f.update({'dita' + l: (s * .09, -.46, .88), 'mano' + l: (s * .25, -.48, .20), 'piede' + l: (s * .33, -.48, -.03)})
    c = Creatura(ossa, f); g = np.random.default_rng(321); gu = lambda P, S, A, C: C + (P - C) * (1 + .03 * np.sin(4 * A + 8 * S) + .025 * np.sin(9 * A - 13 * S))[..., None]
    # sacco del corpo; testa larga: sopra il palato, sotto la mandibola a cucchiaio
    c.metti(tubo([(0, -.24, -.385), (0, -.22, -.34), (0, -.18, -.22), (0, -.12, -.07), (0, -.085, .06), (0, -.075, .15), (0, -.075, .19)], [.02, .12, .215, .245, .230, .195, .12], [.02, .10, .175, .195, .165, .120, .06], n=30, passi=38, q=0, forma=gu), ['bacino', 'petto'], 5)
    giu = lambda p: (cala(p[0]), *p[1:])
    c.metti(giu(tubo([(0, -.045, .06), (0, -.035, .13), (0, -.045, .22), (0, -.068, .30), (0, -.085, .355), (0, -.092, .372)], [.16, .212, .218, .170, .085, .01], [.09, .100, .082, .055, .028, .008], n=28, passi=28, q=0, forma=lambda P, S, A, C: np.where((P[..., 1:2] < C[..., 1:2] - .030) & (P[..., 2:3] > .10), P * [1, 0, 1] + [0, 1, 0] * (C - .030 + (P - C) * .12), gu(P, S, A, C)))), ['petto', 'testa'], 6)
    c.metti(giu(tubo([(0, -.150, .06), (0, -.148, .13), (0, -.150, .22), (0, -.152, .30), (0, -.145, .350), (0, -.138, .364)], [.15, .206, .210, .160, .080, .01], [.05, .060, .055, .040, .022, .006], n=28, passi=26, q=0, forma=lambda P, S, A, C: np.where((P[..., 1:2] > C[..., 1:2] + .012) & (P[..., 2:3] > .10), P * [1, 0, 1] + [0, 1, 0] * (C + .012 - .022 * np.clip(1 - np.abs(P[..., 0:1]) / .19, 0, 1)), gu(P, S, A, C)))), ['petto', 'mandibola'], 6)
    for k in range(17): # labbra bagnate e dentini fitti
        a = -1.42 + 2.84 * k / 16; x, z = np.sin(a) * .196, .135 + np.cos(a) * .205; g_ = cala(np.array([x, 0, z]))[1]; c.metti(spina([(x, -.080 + g_, z), (x * .99, -.116 - .014 * (k % 2) + g_, z + .004)], [.0095, .001], q=2, n=5, passi=4, dentro=(.5, 0, 1, 1)), 'testa'); c.metti(spina([(x * .95, -.140 + g_, z - .010), (x * .95, -.106 + g_, z - .006)], [.0085, .001], q=2, n=5, passi=4, dentro=(.5, 0, 1, 1)), 'mandibola')
    c.metti(foglio(np.array([[(np.sin(a) * r * .185, -.079, .13 + np.cos(a) * r * .19) for a in np.linspace(-1.5, 1.5, 13)] for r in (.05, .5, 1.)]), 2, (0, 0, .45, 1)), 'testa')
    c.metti(palla((0, -.195, .155), (.150, .075, .120), 0, 20), 'gola')
    for l, s in (('D', -1), ('S', 1)):
        c.metti(palla((s * .115, .045, .165), (.060, .058, .062), 0, 16), 'testa'); c.metti(palla((s * .128, .062, .185), (.043, .043, .045), 3, 16), 'occhio' + l); c.metti(palla((s * .126, .080, .174), (.052, .040, .052), 0, 14), 'testa'); c.metti(tubo([(s * .128 + np.sin(a) * .046, .066 + np.cos(a) * .040, .192 + .010 * np.cos(a)) for a in np.linspace(-1.9, 1.9, 9)], .012, n=7, passi=14, q=0), 'testa')
        c.metti(palla((s * .018, -.048, .345), (.007, .006, .008), 3, 6, (0, 0, .1, .1)), 'testa')
        A, E, W = (np.array(ossa[q + l][1]) for q in ('spalla', 'gomito', 'mano')); c.metti(tubo([A * [.6, 1, 1], A, A * .4 + E * .6, E, E * .5 + W * .5, W], [.075, .082, .062, .050, .040, .036], n=13, passi=26, q=0, dorso=(0, 0, 1), forma=gu), ['petto', 'spalla' + l, 'gomito' + l, 'mano' + l], 6)
        for x in (-.75, -.2, .35, .9): d = np.array([s * np.sin(x) * .9, 0, np.cos(x)]); b = W; c.metti(tubo([b, b + d * .045 + [0, .004, 0], b + d * .085 - [0, .010, 0], b + d * .108 - [0, .020, 0]], [.024, .016, .013, .016], n=8, passi=11, q=0, dorso=(0, 1, 0)), 'mano' + l)
        A, E, W = (np.array(ossa[q + l][1]) for q in ('anca', 'ginocchio', 'piede')); c.metti(tubo([A * [.6, 1, 1], A * .7 + E * .3, A * .35 + E * .65, E * .97 + A * .03, E * .93 + W * .07 + [s * .012, 0, .006], E * .6 + W * .4, E * .2 + W * .8, W], [.090, .110, .094, .070, .064, .056, .038, .036], n=15, passi=40, q=0, dorso=(0, .2, 1), forma=gu), ['bacino', 'anca' + l, 'ginocchio' + l, 'piede' + l], 5)
        D_ = [np.array([s * np.sin(x), 0, np.cos(x)]) for x in (-.35, .05, .45, .9)]; T_ = [W + d * L_ - [0, .012, 0] for d, L_ in zip(D_, (.15, .19, .18, .13))]
        for d, t in zip(D_, T_): c.metti(tubo([W, W * .5 + t * .5 + [0, .010, 0], t], [.026, .014, .009], n=8, passi=10, q=0, dorso=(0, 1, 0)), 'piede' + l)
        for a, b in zip(T_, T_[1:]): P = np.array([[W * (1 - u) + (a * (1 - v) + b * v) * u - (a * (1 - v) + b * v - W) * .22 * np.sin(np.pi * v) * u + [0, .004 * np.sin(np.pi * u), 0] for v in np.linspace(0, 1, 6)] for u in np.linspace(.1, .97, 5)]); c.metti(faccia(P, 0, np.array([0, 1., 0])), 'piede' + l); c.metti(faccia(P - [0, .003, 0], 0, np.array([0, -1., 0])), 'piede' + l)
    # verruche grosse sul dorso, alcune aperte
    for k in range(64):
        a = g.uniform(-1.5, 1.5); t = g.uniform(.12, .80); z = -.385 + .575 * t; f = lambda q: np.interp(t, [0, .08, .28, .55, .78, .95, 1], q); y = f([-.24, -.22, -.18, -.12, -.085, -.075, -.075]); rx, ry = f([.02, .12, .215, .245, .230, .195, .12]), f([.02, .10, .175, .195, .165, .120, .06]); r = .010 + .020 * g.random() ** 2; p = np.array([np.sin(a) * rx, y + np.cos(a) * ry, z]); c.metti(palla(p, (r, r * .75, r), 0, 8), ['bacino', 'petto'], 5)
    # la lingua: piatta alla radice, tonda dopo, due rami e quattro dita con l'unghia per ramo
    c.metti(tubo([(0, -.110, .16)] + LINGUA, [.055, .052, .044, .036, .032, .031, .032, .026], [.018, .022, .026, .028, .027, .026, .024, .018], n=12, passi=70, q=2, dentro=(0, 0, .45, 1), forma=lambda P, S, A, C: C + (P - C) * (1 + .05 * np.sin(S * 95))[..., None]), ['testa'] + [f'lingua{i}' for i in range(6)], 7)
    for l, s in (('D', -1), ('S', 1)):
        B0, B1, D0 = (np.array(ossa[q + l][1]) for q in ('ramo0', 'ramo1', 'dita')); c.metti(tubo([B0 - [0, 0, .03], B0, B1, D0, D0 + [s * .003, 0, .012]], [.020, .022, .018, .020, .012], n=9, passi=22, q=2, dentro=(0, 0, .45, 1)), ['ramo0' + l, 'ramo1' + l, 'dita' + l], 7)
        for k, x in enumerate((-.85, -.25, .25, .75)): d = np.array([np.sin(x), .25, np.cos(x)]); L_ = (.050, .066, .068, .055)[k]; b = D0; c.metti(tubo([b, b + d * L_ * .5 + [0, .008, 0], b + d * L_ + [0, -.004, 0]], [.0095, .0082, .0055], n=7, passi=9, q=2, dentro=(0, 0, .45, 1)), 'dita' + l); c.metti(spina([b + d * L_ * .86 + [0, .003, 0], b + d * L_ * 1.25 - [0, .008, 0]], [.0055, .0008], q=2, n=5, passi=4, dentro=(.5, 0, 1, 1)), 'dita' + l)
    return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; c, n = macchie((92, 92, 90), 3201, .11, .05); c = mescola(c, (56, 58, 62), np.clip(n[0] * .8 + n[1] * .4, 0, 1) * .55); c = mescola(c, (122, 112, 98), np.clip(-n[0] * .7 + n[1] * .4 - .4, 0, 1) * .5)
    t, m = macchie((92, 50, 58), 3211, .13, .05); t = mescola(t, (58, 32, 44), np.clip(m[0] * .9, 0, 1) * .5); o = osso(3221, (128, 118, 100)); t[:, L // 2:] = o[:, L // 2:]
    e, k = macchie((118, 104, 66), 3231, .10, .05); v = x; e = mescola(e, (90, 60, 34), np.abs(np.sin((y * 9 + k[0] * .4) * np.pi)) ** 3 * .4); e[:40, :40] = (14, 11, 12); return [c, c, t, e]


if __name__ == '__main__': corpo().scrivi('karth', quadri(), 1.3)
