"""Aelwyn, «Respiro di nebbia»: creatura pallida sospesa come una medusa; dalla cassa toracica aperta esce la nebbia, i tentacoli sottili arrivano a terra. python3 aelwyn.py"""
import cv2
import numpy as np
from creatura import *

T = 9 # tentacoli
CP, CG = np.array([0, .10, 0]), np.array([0, .175, 0]) # la cassa toracica e' disegnata piccola attorno a CP, poi ingrandita attorno a CG
grande = lambda P: CG + (np.array(P) - CP) * 1.34


def corpo():
    ossa = {'bacino': (None, grande((0, .10, 0))), 'campana': ('bacino', (0, .28, 0)), 'costeD': ('bacino', grande((-.030, .10, -.095))), 'costeS': ('bacino', grande((.030, .10, -.095))), 'nebbia0': ('bacino', grande((0, .0, .0))), 'nebbia1': ('nebbia0', grande((0, -.02, .10))), 'nebbia2': ('nebbia1', grande((0, -.03, .20)))}
    A = [.80 + (G - 1.60) * k / (T - 1) for k in range(T)]; fine = dict(campana=(0, .47, 0), nebbia2=grande((0, -.04, .34))); via = []
    for k, a in enumerate(A):
        d = np.array([np.sin(a), 0, np.cos(a)]); r = .115 + .03 * (k % 2); r *= 1.42; p = [d * r + [0, .27, 0], d * r * 1.12 + [0, .05, 0], d * r * 1.0 + [0, -.15, 0], d * r * 1.10 + [0, -.33, 0]]; f = d * r * 1.32 + [0, -.488, 0]; via.append(p + [f])
        for i in range(4): ossa[f't{k}{i}'] = (f't{k}{i - 1}' if i else 'campana', p[i])
        fine[f't{k}3'] = f
    c = Creatura(ossa, fine); g = np.random.default_rng(141)
    # campana: cupola a pieghe, orlo sfrangiato che rientra. fuori e dentro
    th = np.linspace(-np.pi, np.pi, 73); H = [(.001, .455), (.055, .450), (.115, .425), (.170, .375), (.205, .310), (.220, .240), (.222, .175), (.208, .130), (.196, .105)]; H = [(R, .455 - (.455 - y) * .62) for R, y in H]
    def cupola(k, giu=0): return np.array([[np.array([np.sin(t) * R, y, np.cos(t) * R * .95]) * [1, 1, 1] + np.array([np.sin(t), 0, np.cos(t)]) * R * (.055 * np.cos(9 * t) + .025 * np.sin(4 * t + 1)) * min(1, i / 4) * k + [0, (-.035 * (.5 + .5 * np.cos(9 * t)) - .022 * abs(np.sin(13.5 * t + 1))) * (max(0, i - 5) / 3) ** 1.4 + giu, 0] for t in th] for i, (R, y) in enumerate(H)])
    P = cupola(1); c.metti(foglio(P, 0), 'campana'); c.metti(foglio(P * [.93, 1, .93] + [0, -.012, 0], 1, (0, 0, .5, .5), True), 'campana')
    for k in range(9): # creste d'osso sotto la pelle della campana
        t = G * (k + .5) / 9; p = [np.array([np.sin(t) * R * .97, y + .001, np.cos(t) * R * .92]) for R, y in H[1:8]]; c.metti(tubo(p, [.004, .0075, .010, .011, .010, .008, .003], n=7, passi=18, q=2, dorso=(np.sin(t), .3, np.cos(t))), 'campana')
    lega = c.metti; c.metti = lambda p, o, netto=5.: lega((grande(p[0]),) + tuple(p[1:]), o, netto)
    # spina dorsale e cassa toracica aperta davanti
    c.metti(tubo([(0, .22, -.07), (0, .13, -.095), (0, .02, -.100), (0, -.09, -.075), (0, -.18, -.035), (0, -.235, .01)], [.020, .022, .021, .018, .012, .002], n=9, passi=60, q=2, dorso=(0, 0, -1), forma=lambda P, S, A, C: C + (P - C) * (1 + .32 * np.cos(S * 11 * G))[..., None]), 'bacino')
    for i in range(8): y = .125 - .036 * i; c.metti(spina([(0, y, -.100), (0, y - .006, -.128), (0, y - .022, -.150 + .004 * i)], [.010, .006, .001], q=2, n=5, passi=5), 'bacino')
    for i in range(7):
        y = .135 - .042 * i; R = [.105, .130, .140, .138, .126, .105, .078][i]; giu = .030 + .006 * i
        def costa(s, y=y, R=R, giu=giu, i=i): return tubo([(s * .012, y, -.098), (s * R * .62, y + .006, -.098), (s * R, y - giu * .4, -.030), (s * R * 1.10, y - giu * .8, .045), (s * R * .98, y - giu * 1.1, .105), (s * R * .80, y - giu * 1.05, .140 - .006 * i)], [.011, .0125, .0115, .0105, .0085, .0012], [.008, .009, .008, .007, .006, .001], n=8, passi=22, q=2, dorso=(0, 1, 0))
        c.due(costa, 'coste*')
    for s, o in ((-1, 'costeD'), (1, 'costeS')): # brandelli di pelle tesi fra le costole, solo verso la schiena
        Q = np.array([[(s * R * np.sin(u) * 1.02, .135 - .042 * i - .012 * u - .010 * abs(np.sin(6 * u + i)), -.030 - .072 * np.cos(u)) for u in np.linspace(.15, 1.55 - .35 * (i % 2), 9)] for i, R in enumerate([.105, .130, .140, .138, .126, .105, .078])]); c.metti(foglio(Q, 0, (0, .4, .6, 1), s < 0), o); c.metti(foglio(Q * [.97, 1, .97], 1, (0, 0, .5, .5), s > 0), o)
    # nebbia: un gomitolo di volute fredde nel petto, che si allunga fuori
    for j in range(11):
        f = G * j / 11; p = [np.array([np.sin(f + 2.6 * u) * (.050 - .012 * u) * (1 + .3 * np.sin(5 * u + j)), .035 - .10 * u + .045 * np.cos(f + 2.6 * u), -.045 + .33 * u * (.55 + .45 * ((j * 3) % 7) / 6)]) for u in np.linspace(0, 1, 9)]; c.metti(tubo(p, [.008, .020, .025, .024, .021, .017, .012, .006, .001], [.006, .014, .017, .017, .014, .011, .008, .004, .001], n=10, passi=30, q=3, dorso=(0, 1, 0), forma=lambda P, S, A, C, j=j: C + (P - C) * (1 + .16 * np.sin(3 * A + 9 * S + j))[..., None]), ['nebbia0', 'nebbia1', 'nebbia2'], 4)
    c.metti = lega
    # tentacoli sottili, alcuni con noduli; due più larghi, a nastro
    for k, p in enumerate(via):
        o = [f't{k}{i}' for i in range(4)]; w = [.0115, .0095, .0078, .0060, .0010]; c.metti(tubo(p, w, n=7, passi=44, q=0, dorso=(np.cos(A[k]), 0, -np.sin(A[k])), dentro=(0, 0, 1, .5), forma=lambda P, S, A_, C, k=k: C + (P - C) * (1 + .38 * np.clip(np.sin(S * (34 + 5 * (k % 3))), 0, 1) ** 4)[..., None]), o, 5)
        if k % 2 == 0: # nastro arricciato
            d = uno(np.array(p[1]) * [1, 0, 1]); e = np.cross([0, 1, 0], d); F = np.array([[(np.array([linea(np.linspace(0, 1, 5), [q_[j] for q_ in p])(u) for j in range(3)])) + e * x * .030 * np.sin(np.pi * min(1, u * 1.25 + .05)) + d * .012 * np.sin(24 * u + 2 * x) for x in (-1, 0, 1)] for u in np.linspace(0, .78, 24)]); c.metti(foglio(F, 0, (0, .4, .6, 1)), o, 5); c.metti(foglio(F + d * .001, 1, (0, 0, .5, .5), True), o, 5)
    return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; c, n = macchie((146, 144, 138), 1401, .06, .02); c = mescola(c, (98, 100, 106), cv2.GaussianBlur(np.clip(n[0] * .8 + .1, 0, 1).astype('f4'), (0, 0), 14) * .7); v = np.abs(np.sin((y * 9 + .45 * n[0] + .12 * n[1]) * np.pi)); c = mescola(c, (96, 84, 108), np.clip(1 - v * 7, 0, 1) * .6); c = mescola(c, (74, 80, 96), np.clip(x * 3 - 2.1, 0, 1) * .6)
    d, m = macchie((70, 74, 90), 1411, .22, .04); d = mescola(d, (36, 36, 50), np.clip(m[0] + .1, 0, 1) * .7); e = osso(1421, (182, 178, 164)); f, k = macchie((160, 164, 164), 1431, .06, .02); f = mescola(f, (118, 126, 132), np.clip(k[0] * .8 + .1, 0, 1) * .7); return [c, d, e, f]


if __name__ == '__main__': corpo().scrivi('aelwyn', quadri(), 1.9)
