"""Illyr, «Mano di cristallo»: stella marina di cristallo ritta su due dita; cinque dita articolate, una brace chiusa nel palmo. python3 illyr.py"""
import numpy as np
from creatura import *

# nocche di ogni dito, dal palmo alla punta
DITA = {'t': [(0, .085, 0), (.012, .215, -.012), (-.004, .335, .010), (.012, .475, .055)], 'bD': [(-.085, .045, .0), (-.215, .115, .010), (-.320, .110, .050), (-.420, .030, .110)], 'bS': [(.085, .040, .0), (.205, .130, -.005), (.305, .165, .035), (.405, .120, .105)], 'gD': [(-.060, -.085, 0), (-.150, -.205, .055), (-.165, -.400, .010), (-.185, -.490, .040)], 'gS': [(.060, -.085, 0), (.150, -.215, .050), (.170, -.400, .000), (.190, -.490, .030)]}


def corpo():
    ossa = {'bacino': (None, (0, -.005, 0)), 'brace': ('bacino', (0, 0, .03))}; fine = dict(brace=(0, 0, .12))
    for k, P in DITA.items():
        for i in range(3): ossa[f'{k}{i}'] = (f'{k}{i - 1}' if i else 'bacino', P[i])
        fine[f'{k}2'] = P[3]
    c = Creatura(ossa, fine); g = np.random.default_rng(1501)
    # palmo: brace dentro una gabbia di schegge
    c.metti(palla((0, 0, .030), (.056, .058, .046), 2, 14), 'brace')
    for k in range(9): a = G * k / 9; d = np.array([np.sin(a), np.cos(a), 0]); c.metti(cristallo(d * .050 + [0, 0, -.010], d * .55 + [0, 0, .85], .100 + .030 * g.random(), .025, q=0 if k % 3 else 3, storto=g.random()), 'bacino')
    for k in range(16): a = G * k / 16 + .1; d = np.array([np.sin(a), np.cos(a), 0]); c.metti(cristallo([0, 0, -.030] + d * .012, d + [0, 0, -.45 + .5 * g.random()], .115 + .035 * g.random(), .034, q=0 if k % 2 else 3, lati=6, storto=g.random()), 'bacino')
    for k in range(9): a = G * k / 9 + .3; d = np.array([np.sin(a) * .5, np.cos(a) * .5, -1]); c.metti(cristallo(d * [.05, .05, .02], d, .085 + .04 * g.random(), .030, q=0, storto=g.random()), 'bacino')
    for k in range(5): a = G * k / 5 + .3; d = np.array([np.sin(a), np.cos(a), .0]); c.metti(tubo([d * .052 + [0, 0, .05], d * .035 + [0, 0, .078], [0, 0, .088]], [.0035, .003, .001], n=5, passi=6, q=2), 'brace') # crepe accese
    # dita: a ogni nocca le schegge si aprono, fra una e l'altra si vede la brace
    for k, P in DITA.items():
        P = np.array(P, float); r0 = .056 if k[0] == 'g' else .050
        for i in range(3):
            A, B = P[i], P[i + 1]; d = B - A; l = np.linalg.norm(d); v = d / l; r = r0 * (1 - .20 * i); o = f'{k}{i}'; a1 = uno(np.cross(v, [.2, .3, 1])); a2 = np.cross(v, a1)
            c.metti(palla(A, r * .62, 2, 8), o); c.metti(cristallo(A + v * .004, v, l * (1.16 if i < 2 else 1.0), r, q=0, storto=g.random()), o)
            for j in range(5): a = G * j / 5 + g.random(); e = a1 * np.cos(a) + a2 * np.sin(a); c.metti(cristallo(A + v * l * (.02 + .16 * g.random()) + e * r * .45, v + e * (.22 + .25 * g.random()), l * (.55 + .35 * g.random()), r * (.42 + .20 * g.random()), q=3 if j % 2 else 0, storto=g.random()), o)
            for j in range(3): a = G * j / 3 + g.random(); e = a1 * np.cos(a) + a2 * np.sin(a); c.metti(cristallo(A + e * r * .4, e - v * .35, r * (1.1 + .7 * g.random()), r * .30, q=3, lati=5, storto=g.random()), o) # spine alla nocca
    return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; n = rumore(L, 24, 5, 3); a = facce(x, y, (58, 72, 82), (136, 152, 152), (196, 214, 214), n); b = facce(x, y, (44, 46, 58), (100, 108, 124), (170, 180, 196), rumore(L, 30, 6, 3))
    s, k = macchie((52, 48, 50), 1511, .14, .05); m = rumore(L, 14, 7, 3); br = np.exp(-(np.abs(m) / .22) ** 2); e = mescola(np.zeros((L, L, 3), 'f4') + (150, 58, 24), (255, 176, 84), br); e = mescola(e, (58, 24, 18), np.clip(m * 1.1 - .2, 0, 1)); return [a, s, e, b]


if __name__ == '__main__': corpo().scrivi('illyr', quadri(), 1.75)
