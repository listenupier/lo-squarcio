"""Lurr, «Esca di lanterna»: un abissale di terraferma, nero e grasso, fauci enormi di membrana chiara e un'antenna con una luce gialla a forma di lanterna. python3 lurr.py"""
import cv2
import numpy as np
from creatura import *

O = np.array([0, -.10, .07]) # cardine e centro delle fauci
R = np.array([.235, .215, .27])
ESCA = [(0, .135, .06), (0, .29, .05), (0, .42, .13), (0, .455, .27), (0, .40, .40), (0, .335, .44)]


def corpo():
    ossa = {'bacino': (None, (0, -.17, -.12)), 'coda1': ('bacino', (0, -.15, -.30)), 'coda2': ('coda1', (0, -.14, -.45)), 'su': ('bacino', tuple(O + [0, .02, -.10])), 'giu': ('bacino', tuple(O + [0, -.04, -.10]))}
    for i, p in enumerate(ESCA): ossa[f'esca{i}'] = (f'esca{i - 1}' if i else 'su', p)
    for l, s in (('D', -1), ('S', 1)): ossa.update({'spalla' + l: ('bacino', (s * .17, -.20, .02)), 'gomito' + l: ('spalla' + l, (s * .32, -.24, .0)), 'pinna' + l: ('gomito' + l, (s * .33, -.45, .10)), 'anca' + l: ('bacino', (s * .12, -.22, -.24)), 'ginocchio' + l: ('anca' + l, (s * .24, -.27, -.24)), 'piede' + l: ('ginocchio' + l, (s * .24, -.455, -.30))})
    c = Creatura(ossa, dict(coda2=(0, -.12, -.66), esca5=(0, .24, .44), su=(0, .10, .05), giu=(0, -.28, .05))); g = np.random.default_rng(131)
    molle = lambda P, S, A, C: C + (P - C) * (1 + .05 * np.sin(3 * A + 9 * S) + .035 * np.sin(7 * A - 8 * S) + .09 * np.exp(-((np.abs(A) - 2.2) / .5) ** 2 - ((S - .45) / .2) ** 2))[..., None]
    c.metti(tubo([(0, -.10, .035), (0, -.105, .025), (0, -.11, .0), (0, -.115, -.035), (0, -.13, -.09), (0, -.15, -.20), (0, -.15, -.31), (0, -.145, -.42), (0, -.135, -.52), (0, -.13, -.58)], [.02, .15, .232, .248, .228, .185, .125, .070, .040, .010], [.02, .14, .210, .222, .205, .170, .120, .075, .050, .010], n=28, passi=40, q=0, forma=molle), ['bacino', 'coda1', 'coda2'], 4)
    # pinna di coda e cresta a raggi
    for a in np.linspace(-1.05, 1.05, 7): d = np.array([0, np.sin(a), -np.cos(a)]); b = np.array([0, -.13, -.53]); c.metti(spina([b, b + d * .09, b + d * (.17 - .03 * abs(a))], [.012, .008, .001], q=0), 'coda2')
    fan = np.array([[np.array([0, -.13, -.53]) + np.array([0, np.sin(a), -np.cos(a)]) * r * (1 - .10 * np.cos(a * 9)) for r in (.0, .06, .13)] for a in np.linspace(-1.1, 1.1, 22)]); c.metti(foglio(fan, 1), 'coda2'); c.metti(foglio(fan + [.002, 0, 0], 1, gira=True), 'coda2')
    # fauci: due gusci enormi. fuori pelle nera che schiarisce in membrana venata, dentro gola scura
    m = lambda v: O + np.array(v) * R; th = np.linspace(-np.pi, np.pi, 33); ph = np.linspace(.001, np.pi / 2 + .05, 13)
    for su, os_ in ((1, 'su'), (-1, 'giu')):
        orlo = lambda t: su * .05 * np.cos(2 * t) + .02 * np.sin(5 * t); al = 1. if su > 0 else .92
        P = np.array([[m([np.sin(h) * np.sin(t) * (1 + .03 * np.sin(5 * t + 2 * h)), su * np.cos(h) * al + orlo(t) * np.sin(h) ** 6, np.sin(h) * np.cos(t)]) for t in th] for h in ph]); c.metti(foglio(P, 1, gira=su < 0), os_); Q = np.array([[m([.90 * np.sin(h) * np.sin(t), su * .88 * al * np.cos(h) + orlo(t) * np.sin(h) ** 6, .90 * np.sin(h) * np.cos(t)]) for t in th] for h in ph]); c.metti(foglio(Q, 2, (0, 0, .5, 1), gira=su > 0), os_); c.metti(foglio(np.stack([P[-1], Q[-1]], 0), 1, (.9, 0, 1, 1), gira=su < 0), os_)
        for fila, (N_, k_, L_) in enumerate(((19, .96, .46), (15, .85, .24))):
            for k in range(N_): t = -1.95 + 3.9 * k / (N_ - 1) + .04 * g.normal(); l = L_ * (.35 + .9 * g.random()) * (1 if su > 0 else 1.1) * (1 - .25 * abs(np.sin(t))); b = np.array([k_ * np.sin(t), orlo(t), k_ * np.cos(t)]); st = .05 * g.normal(size=2); c.metti(spina([m(b), m(b + [st[0] * .4, -su * l * .5, .05 * np.cos(t)]), m(b * [.95, 1, .95] + [st[0], -su * l, st[1]])], [.0085, .0058, .0005], q=3, n=5, passi=5, dentro=(0, 0, .45, 1)), os_)
    c.metti(foglio(np.array([[m([x * .55 * (1 - .4 * t), -.50 + .16 * np.sin(np.pi * t) - .06 * x * x, -.55 + 1.30 * t]) for x in np.linspace(1, -1, 7)] for t in np.linspace(0, 1, 9)]), 2, (0, .2, .45, .8)), 'giu') # lingua
    c.due(lambda s: palla(m([s * .66, .60, .42]), (.0135, .0135, .0135), q=3, n=8, dentro=(.55, .55, .75, 1)), 'su'); c.due(lambda s: tubo([m([s * .655, .60, .425]) + .019 * np.array([np.cos(a) * .75, np.sin(a), -s * np.cos(a) * .9]) for a in np.linspace(-np.pi, np.pi, 11)], .0095, n=6, passi=18, q=0), 'su')
    for k in range(26): t = -2.6 + 5.2 * g.random(); h = .35 + .9 * g.random(); b = m([np.sin(h) * np.sin(t), np.cos(h), np.sin(h) * np.cos(t)]); n = uno(b - O); c.metti(palla(b, .006 + .010 * g.random(), q=0, n=6), 'su') # verruche
    # antenna e lanterna: gabbia d'osso, fiamma molle dentro
    c.metti(tubo([(0, .085, .07)] + ESCA[:1] + ESCA[1:], [.034, .027, .017, .013, .011, .010, .009], n=9, passi=46, q=0, dorso=(1, 0, 0), forma=lambda P, S, A, C: C + (P - C) * (1 + .12 * np.sin(70 * S))[..., None]), ['su'] + [f'esca{i}' for i in range(6)], 6)
    q = np.array([0, .255, .44]); c.metti(palla(q, (.043, .058, .043), q=3, n=14, dentro=(.80, 0, 1, 1)), 'esca5')
    for k in range(6): a = G * k / 6; d = np.array([np.sin(a), 0, np.cos(a)]); c.metti(tubo([q + [0, .082, 0], q + d * .038 + [0, .058, 0], q + d * .055, q + d * .040 + [0, -.058, 0], q + [0, -.080, 0]], [.007, .0062, .0055, .0062, .006], n=6, passi=14, q=0), 'esca5')
    for y, r in ((.060, .040), (-.060, .042)): c.metti(tubo([q + [np.sin(a) * r, y, np.cos(a) * r] for a in np.linspace(-np.pi, np.pi, 15)], .0075, n=6, passi=26, q=0), 'esca5')
    for k in range(5): a = G * k / 5; b = q + [np.sin(a) * .02, -.072, np.cos(a) * .02]; c.metti(spina([b, b - [0, .03, 0], b - [.01 * np.sin(a), .055 + .03 * g.random(), 0]], [.005, .003, .0006], q=0, n=5, passi=5), 'esca5')
    # quattro pinne-zampe tozze, con le dita palmate
    for a_, b_, z_, os_, H in ((.17, .32, .02, ('spalla', 'gomito', 'pinna'), .10), (.12, .24, -.24, ('anca', 'ginocchio', 'piede'), -.30)):
        for l, s in (('D', -1), ('S', 1)):
            A, B, F = (np.array(ossa[n + l][1]) for n in os_); n_ = ['bacino'] + [n + l for n in os_]; c.metti(tubo([A * [.5, 1, 1], A, (A + B) / 2, B, B * .5 + F * .5, F, F + [0, -.025, .01]], [.075, .072, .058, .055, .040, .038, .020], n=13, passi=26, q=0, dorso=(0, 0, 1), forma=molle), n_, 5)
            tip = [F + np.array([np.sin(a), 0, np.cos(a)]) * (.125 - .02 * abs(a)) + [0, -.038, 0] for a in np.linspace(-1.0, 1.0, 5) + s * .25]; base = F + [0, -.012, 0]
            for e in tip: c.metti(spina([base, base * .5 + e * .5 + [0, .012, 0], e], [.020, .013, .002], q=0), os_[2] + l)
            W = np.array([[base * (1 - r) + np.array([linea(np.linspace(0, 1, 5), [e[j] for e in tip])(u) for j in range(3)]) * r * (1 - .18 * abs(np.sin(u * 4 * np.pi))) + [0, .004, 0] for u in np.linspace(0, 1, 17)] for r in (.1, .55, .9)]); c.metti(foglio(W, 1, gira=True), os_[2] + l); c.metti(foglio(W - [0, .003, 0], 1), os_[2] + l)
    return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; c, n = macchie((44, 42, 48), 1301, .20, .04); c = N.rilievo(cv2.GaussianBlur((.14 * n[1] + .12 * n[0]).astype('f4'), (0, 0), 4), c, 1.3); c = mescola(c, (78, 72, 74), np.clip(n[1] * .7 - n[0] * .3 - .25, 0, 1) * .6); c = mescola(c, (66, 40, 46), np.clip(-n[0] * .7 + n[1] * .4 - .4, 0, 1) * .6)
    # guscio delle fauci: x va dal colmo all'orlo; nero in cima, membrana chiara e venata verso l'orlo
    b, m = macchie((104, 98, 98), 1311, .12, .04); v = np.abs(np.sin((y * 11 + .55 * m[0] + .18 * m[1]) * np.pi)); b = mescola(b, (92, 40, 48), np.clip(1 - v * 5, 0, 1) * .85); v2 = np.abs(np.sin((y * 27 + 1.1 * m[0] + 3 * x) * np.pi)); b = mescola(b, (104, 56, 60), np.clip(1 - v2 * 6, 0, 1) * .5); b = mescola(b, (42, 40, 46), np.clip(2.35 - 2.9 * x + .45 * m[1] + .25 * m[0], 0, 1) * .94); b = mescola(b, (122, 78, 74), np.clip(x * 12 - 11, 0, 1) * .7)
    d, _ = macchie((70, 26, 34), 1321, .25, .05); d = mescola(d, (22, 12, 18), np.clip(1.2 - 1.6 * x * 2, 0, 1)); e = osso(1331, (176, 170, 156)); e[:, int(L * .52):int(L * .78)] = (176, 176, 160); yy = (y - .5) * 2; e[:, int(L * .78):] = (np.array([255, 196, 74]) * (.80 + .28 * np.exp(-yy ** 2 * 3))[..., None])[:, int(L * .78):]; return [c, b, d, e]


if __name__ == '__main__': corpo().scrivi('lurr', quadri(), 1.7)
