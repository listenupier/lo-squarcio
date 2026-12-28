"""Pellun, «Frutto scoppiato»: un tronco gonfio che cammina su sei radici da granchio, coperto di frutti maturi che si aprono in bocche e colano acido. python3 pellun.py"""
import cv2
import numpy as np
from creatura import *

RADICI = [(-.62, .20), (-1.45, .23), (-2.35, .21), (.62, .20), (1.45, .23), (2.35, .21)] # angolo attorno al tronco (0 = davanti), distanza
FRUTTI = [('f1', (.03, .10, .185), .125, .10, 0.), ('f2', (-.165, -.01, .095), .095, -.75, .2), ('f3', (.175, .20, .04), .085, 1.15, -.2)] # nome, centro, raggio, verso, inclinazione


def corpo():
    ossa = {'bacino': (None, (0, -.19, 0)), 'tronco': ('bacino', (0, -.04, -.01)), 'cima': ('tronco', (0, .21, -.03))}
    for n, (x, y, z), r, a, i in FRUTTI: o = (x - np.sin(a) * r * .55, y, z - np.cos(a) * r * .55); ossa[n + 'su'] = ('tronco', o); ossa[n + 'giu'] = ('tronco', o)
    for k, (a, r) in enumerate(RADICI): d = np.array([np.sin(a), 0, np.cos(a)]); ossa.update({f'anca{k}': ('bacino', d * .115 + [0, -.20, 0]), f'nodo{k}': (f'anca{k}', d * (r + .075) + [0, -.13, 0]), f'punta{k}': (f'nodo{k}', d * (r + .165) + [0, -.475, 0])})
    c = Creatura(ossa, dict(cima=(0, .42, -.05), bacino=(0, -.10, 0))); g = np.random.default_rng(72)
    gonfio = lambda P, S, A, C: C + (P - C) * (1 + .07 * np.sin(4 * A + 3 * S) + .05 * np.sin(9 * A - 6 * S) + .10 * np.exp(-((A - .9) / .5) ** 2 - ((S - .55) / .13) ** 2) + .09 * np.exp(-((A + 1.6) / .5) ** 2 - ((S - .40) / .13) ** 2))[..., None]
    T_ = [(0, -.30, 0), (0, -.27, 0), (0, -.20, 0), (0, -.08, -.005), (0, .06, -.01), (0, .18, -.02), (-.01, .27, -.035), (-.02, .33, -.045), (-.02, .325, -.045)]; c.metti(tubo(T_, [.02, .10, .150, .205, .190, .130, .095, .105, .055], n=30, passi=44, q=0, dorso=(0, 0, 1), forma=gonfio), ['bacino', 'tronco', 'cima'], 5); c.metti(tubo([(-.02, .325, -.045), (-.015, .27, -.04), (0, .16, -.02)], [.062, .050, .01], n=12, passi=8, q=1, dentro=(0, 0, .4, .4), dorso=(0, 0, 1)), 'cima')
    for k in range(11): a = G * k / 11 + .1 * g.normal(); d = np.array([np.sin(a), 0, np.cos(a)]); b = np.array([-.02, .31, -.045]) + d * .085; l = .05 + .10 * g.random(); c.metti(spina([b - [0, .03, 0], b + [0, l * .5, 0] + d * .01, b + [0, l, 0] + d * .03 * g.normal()], [.024, .016, .001], q=0), 'cima') # orlo spaccato
    nodo = lambda P, S, A, C: C + (P - C) * (1 + .10 * np.sin(4 * A + 11 * S) + .08 * np.sin(3 * A - 17 * S))[..., None]
    for a, l, r in ((-1.1, .26, .024), (.8, .22, .020), (2.6, .30, .026), (-2.4, .20, .018)): # rami morti in cima
        d = np.array([np.sin(a), 0, np.cos(a)]); b = np.array([-.02, .28, -.045]) + d * .07; p = [b, b + d * l * .35 + [0, l * .30, 0], b + d * l * .55 + [0, l * .62, 0], b + d * l * .95 + [0, l * .75, 0]]; c.metti(tubo(p, [r, r * .8, r * .55, .001], n=8, passi=14, q=0, forma=nodo), 'cima')
        for t in (1, 2): w = uno(g.normal(size=3) + [0, .6, 0]); c.metti(spina([p[t], p[t] + w * .05, p[t] + w * .09 + [0, .02, 0]], [r * .5, r * .3, .001], q=0), 'cima')
        c.metti(tubo([p[2], p[2] - [0, .03, 0]], .003, n=4, passi=3, q=0), 'cima'); c.metti(palla(p[2] - [0, .052, 0], (.026, .030, .026), q=1, n=10, dentro=(0, 0, 1, .5)), 'cima')
    # radici: salgono, fanno il gomito e ricadono a punta, come zampe di granchio
    for k, (a, r) in enumerate(RADICI):
        d = np.array([np.sin(a), 0, np.cos(a)]); f = np.array([np.cos(a), 0, -np.sin(a)]); p = [d * .05 + [0, -.19, 0], d * .125 + [0, -.195, 0], d * (r * .55 + .10) + [0, -.135, 0] + f * .01, d * (r + .070) + [0, -.120, 0], d * (r + .115) + [0, -.21, 0] - f * .012, d * (r + .135) + [0, -.34, 0] + f * .01, d * (r + .165) + [0, -.497, 0]]; os_ = ['bacino', f'anca{k}', f'nodo{k}', f'punta{k}']
        c.metti(tubo(p, [.060, .058, .044, .046, .034, .024, .003], n=12, passi=32, q=0, dorso=(0, 1, .01), forma=nodo), os_, 6); b = np.array(p[3]); c.metti(spina([b, b + [0, .035, 0] + d * .015, b + [0, .075, 0] + d * .045], [.028, .017, .001], q=0), [f'anca{k}', f'nodo{k}'], 6)
        for t in (.30, .60, .85): b = np.array(p[4]) * (1 - t) + np.array(p[6]) * t; w = uno(d * .7 + f * g.normal() + [0, -.2, 0]); c.metti(tubo([b, b + w * .035 - [0, .01, 0], b + w * .055 - [0, .05, 0]], [.010, .006, .001], n=5, passi=6, q=0), f'nodo{k}')
    # i frutti-bocca: due gusci che si aprono su un cardine dietro, denti storti lungo l'orlo, gola viola
    for n_, o, r, a, inc in FRUTTI:
        o = np.array(o, float); ca, sa = np.cos(a), np.sin(a); R = np.array([[ca, 0, sa], [0, 1, 0], [-sa, 0, ca]]) @ np.array([[np.cos(inc), -np.sin(inc), 0], [np.sin(inc), np.cos(inc), 0], [0, 0, 1]]); m = lambda v: o + R @ (np.array(v, float) * r)
        for su, os_ in ((1, n_ + 'su'), (-1, n_ + 'giu')):
            th = np.linspace(-np.pi, np.pi, 25); ph = np.linspace(.001, np.pi / 2, 9); orlo = lambda t: su * .10 * np.sin(5 * t + su) * (np.cos(t) > -.5)
            P = np.array([[m([np.sin(h) * np.sin(t) * (1 + .05 * np.sin(6 * t)), su * np.cos(h) * (.98 if su > 0 else .90) + orlo(t) * np.sin(h) ** 6, np.sin(h) * np.cos(t)]) for t in th] for h in ph]); c.metti(foglio(P, 1, (0, 0, 1, 1), gira=su < 0), os_); Q = np.array([[m([.86 * np.sin(h) * np.sin(t), su * .84 * np.cos(h) + orlo(t) * np.sin(h) ** 6, .86 * np.sin(h) * np.cos(t)]) for t in th] for h in ph]); c.metti(foglio(Q, 2, (0, 0, 1, 1), gira=su > 0), os_); c.metti(foglio(np.stack([P[-1], Q[-1]], 0), 1, (.9, 0, 1, 1), gira=su < 0), os_)
            for k in range(15): t = -1.75 + 3.5 * k / 14 + .05 * g.normal(); l = (.26 + .30 * g.random()) * (1 if su > 0 else .8); b = np.array([.93 * np.sin(t), orlo(t), .93 * np.cos(t)]); c.metti(spina([m(b), m(b * [.97, 1, .97] + [0, -su * l * .5, 0]), m(b * [.90, 1, .90] + [0, -su * l, 0])], [.060 * r, .045 * r, .004 * r], q=3, n=5, passi=5, dentro=(0, 0, .5, 1)), os_)
        for k in range(4): t = -1.1 + .7 * k + .15 * g.normal(); b = m([.96 * np.sin(t), -.40, .96 * np.cos(t)]); l = .05 + .09 * g.random(); c.metti(spina([b, b - [0, l * .5, 0], b - [0, l * .85, 0], b - [0, l, 0]], [.006, .0028, .006, .001], q=3, n=6, passi=7, dentro=(.55, 0, 1, 1)), n_ + 'giu') # acido che cola
        c.metti(tubo([m([0, .05, -.95]), m([0, .3, -1.25]), m([0, .3, -1.7])], [.03, .026, .03], n=8, passi=8, q=0), 'tronco')
    for k in range(20): # frutti chiusi, a grappoli
        a = G * g.random(); y = -.16 + .36 * g.random(); rr = float(linea([-.2, -.08, .06, .18, .27], [.15, .205, .19, .13, .095])(y)); p = np.array([np.sin(a) * rr, y, np.cos(a) * rr - .01]); r = .022 + .026 * g.random()
        if min(np.linalg.norm(p - np.array(o)) - R_ for _, o, R_, _, _ in FRUTTI) < r: continue
        c.metti(palla(p + uno([np.sin(a), 0, np.cos(a)]) * r * .5, (r, r * 1.12, r), q=1, n=10, dentro=(0, 0, 1, .5)), ['tronco', 'cima'], 5)
    return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; b, m = corteccia((84, 78, 54), 901); b = mescola(b, (54, 42, 48), np.clip(m[0] * .8 + m[1] * .4 - .25, 0, 1) * .8); b = mescola(b, (118, 116, 60), np.clip(-m[0] * .6 + m[1] * .6 - .45, 0, 1) * .7)
    f, n = macchie((74, 50, 64), 911, .20, .04); f = N.rilievo(cv2.GaussianBlur((.10 * n[1] + .10 * n[0]).astype('f4'), (0, 0), 4), f, 1.); f = mescola(f, (88, 84, 54), np.clip(n[0] * .9 + .35, 0, 1) * .9); pt = np.random.default_rng(4); v = np.zeros((L, L), 'u1'); [cv2.circle(v, tuple(int(q) for q in pt.integers(0, L, 2)), int(pt.integers(2, 6)), 255, -1, cv2.LINE_AA) for _ in range(150)]; f = mescola(f, (38, 22, 30), v / 255 * .8)
    w, q = macchie((50, 22, 36), 921, .22, .05); k = .5 + .5 * np.sin((y * 10 + .6 * q[0]) * G); w = N.rilievo(cv2.GaussianBlur((.25 * k).astype('f4'), (0, 0), 3), w * (.7 + .4 * k)[..., None], 1.1); d = osso(931, (150, 142, 96)); d[:, int(L * .52):] = macchie((122, 128, 66), 932, .12, .04)[0][:, int(L * .52):]; return [b, f, w, d]


if __name__ == '__main__': corpo().scrivi('pellun', quadri(), 1.7)
