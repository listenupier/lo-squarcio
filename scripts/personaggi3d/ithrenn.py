"""Ithrenn, «Cento catene»: ragno alto sospeso alle proprie catene, corpo piccolo da prigioniero mummificato, decine di arti di ferro. python3 ithrenn.py"""
import numpy as np
from creatura import *

NZ, NU = 8, 8
ANG = [G * (k + .5) / NZ for k in range(NZ)]; ANU = [G * (k + .0) / NU + .2 for k in range(NU)]
GIN = [(.250 + .030 * (k % 2), .385 + .040 * ((k * 3) % 4) / 3) for k in range(NZ)]; PUN = [(.470 + .045 * ((k * 5) % 3) / 2, -.430) for k in range(NZ)]
su = lambda a, r, y: np.array([np.sin(a) * r, y, np.cos(a) * r])


def corpo():
    ossa = {'bacino': (None, (0, .160, 0)), 'petto': ('bacino', (0, .110, .010)), 'ventre': ('petto', (0, -.040, .000)), 'gambe': ('ventre', (0, -.150, .010)), 'testa': ('petto', (0, .165, .075)), 'mandibola': ('testa', (0, .140, .115))}
    for k in range(NZ): ossa.update({f'l{k}0': ('bacino', su(ANG[k], .060, .180)), f'l{k}1': (f'l{k}0', su(ANG[k], *GIN[k])), f'l{k}2': (f'l{k}1', su(ANG[k], *PUN[k]))})
    U = []
    for k in range(NU): a = ANU[k]; L_ = .75 + .45 * ((k * 3) % 5) / 4; q = [su(a, .060, .145), su(a + .15, .150 + .05 * L_, .190), su(a + .25, .175 + .070 * L_, .060), su(a + .30, .160 + .06 * L_, -.090 * L_)]; U.append(q); ossa.update({f'u{k}0': ('bacino', q[0]), f'u{k}1': (f'u{k}0', q[1]), f'u{k}2': (f'u{k}1', q[2])})
    f = dict(gambe=(0, -.30, .03), testa=(0, .21, .15), mandibola=(0, .09, .16))
    for k in range(NZ): f[f'l{k}2'] = su(ANG[k], PUN[k][0] + .01, -.49)
    for k in range(NU): f[f'u{k}2'] = U[k][3] - [0, .06, 0]
    c = Creatura(ossa, f); g = np.random.default_rng(411)
    # l'anello solo in cui finiscono tutte le catene
    c.metti(maglia((0, .172, -.005), (1, 0, 0), (0, 0, 1), .165, .165, .0165, 1, 26, 8), 'bacino'); c.metti(maglia((0, .150, -.005), (1, 0, 0), (0, 0, 1), .140, .140, .010, 1, 22, 6), 'bacino')
    # corpo fasciato: costato, vita stretta, gambe legate insieme che finiscono a punta
    fa = lambda P, S, A, C: C + (P - C) * (1 + .045 * np.abs(np.sin(S * 46 + 1.2 * np.sin(A))) + .03 * np.sin(3 * A + 7 * S))[..., None]
    c.metti(tubo([(0, .165, .020), (0, .140, .005), (0, .080, .000), (0, .010, .005), (0, -.055, .010), (0, -.110, .000), (0, -.170, .010), (0, -.240, .035), (0, -.300, .030), (0, -.345, .015), (0, -.352, .012)], [.035, .082, .086, .064, .048, .062, .056, .046, .032, .022, .004], [.03, .056, .064, .052, .040, .050, .046, .040, .030, .024, .004], n=18, passi=60, q=0, dorso=(0, 0, 1), forma=fa), ['petto', 'ventre', 'gambe'], 5)
    for s in (-1, 1): # braccia incrociate sul petto, sotto le bende; una mano esce, con un anello
        c.metti(tubo([(s * .066, .135, .000), (s * .108, .085, .015), (s * .100, .020, .050), (s * .030, .040, .078), (-s * .040, .080, .076)], [.030, .029, .025, .019, .016], n=11, passi=34, q=0, forma=lambda P, S, A, C: C + (P - C) * (1 + .06 * np.abs(np.sin(S * 34)))[..., None]), 'petto')
        for k in range(4): b = np.array([-s * (.040 + .004 * k), .092 - .011 * k, .078]); c.metti(tubo([b, b + [-s * .030, .010, .006], b + [-s * .050, -.004, .002]], [.0062, .0056, .0035], n=6, passi=8, q=2), 'petto')
    c.metti(maglia((-.066, .090, .083), (0, 1, 0), (0, 0, 1), .019, .019, .003, 1, 11, 4), 'petto')
    for k in range(9): a = g.uniform(0, G); y = g.uniform(-.28, .06); b = np.array([np.sin(a) * .055, y, .01 + np.cos(a) * .046]); L_ = .09 + .10 * g.random(); t = np.array([np.cos(a), 0, -np.sin(a)]) * .010; n_ = np.array([np.sin(a), 0, np.cos(a)]); P = np.array([[b + t * e + n_ * (.035 * u + .010 * np.sin(6 * u + k)) - [0, L_ * u, 0] for e in (-1, 1)] for u in np.linspace(0, 1, 6)]); c.metti(faccia(P, 0, n_), ['ventre', 'gambe'], 6); c.metti(faccia(P - n_ * .002, 0, -n_), ['ventre', 'gambe'], 6)
    # testa: teschio di pelle secca, bende sugli occhi, bocca aperta
    c.metti(tubo([(0, .140, .035), (0, .160, .060), (0, .175, .080)], [.026, .023, .024], n=10, passi=9, q=2), ['petto', 'testa'], 6); c.metti(tubo([(0, .245, .062), (0, .250, .085), (0, .232, .128), (0, .196, .158), (0, .160, .160), (0, .146, .150)], [.01, .040, .058, .048, .034, .01], [.01, .036, .050, .042, .030, .01], n=20, passi=26, q=2, dorso=(0, .7, .7), forma=lambda P, S, A, C: C + (P - C) * (1 - .10 * np.exp(-((np.abs(A) - 1.0) / .35) ** 2) * np.exp(-((S - .78) / .12) ** 2))[..., None]), 'testa')
    for y, z, r, t in ((.212, .110, .118, .25), (.224, .106, .116, -.18), (.200, .112, .112, .05)): c.metti(tubo([np.array([np.sin(x) * r * .47, y + np.sin(x) * t * .06 + .014 * np.cos(x), z + np.cos(x) * r * .54]) for x in np.linspace(0, G, 15)], .0032, .0125, n=6, passi=26, q=0, dorso=(0, 1, 0)), 'testa')
    c.metti(palla((0, .150, .148), (.026, .024, .024), 3, 10, (0, 0, .9, .9)), 'testa'); c.metti(tubo([(0, .150, .090), (0, .118, .128), (0, .096, .158), (0, .098, .170)], [.040, .038, .026, .006], [.016, .014, .012, .005], n=14, passi=14, q=2, dorso=(0, .8, .6)), 'mandibola')
    for k in range(7): x = -.024 + .008 * k; z = .176 - 12 * x * x; c.metti(spina([(x, .160, z - .008), (x, .143, z - .004)], [.0042, .0012], q=2, n=5, passi=3), 'testa'); c.metti(spina([(x * .9, .106, z - .014), (x * .9, .122, z - .012)], [.0040, .0012], q=2, n=5, passi=3), 'mandibola')
    # zampe: catene tese come travi, il ginocchio e' un ceppo, la punta un uncino da fossa
    for k in range(NZ):
        a = ANG[k]; A, E, W = (np.array(ossa[f'l{k}{i}'][1]) for i in range(3)); lt = np.array([np.cos(a), 0, -np.sin(a)])
        for p, t in catena([A, E], .078, .046, .0105, lato=lt, passi=11, lati=4): c.metti(p, f'l{k}0')
        c.metti(palla(E, (.030, .034, .030), 1, 10), f'l{k}1'); c.metti(maglia(E, lt, uno(W - E), .074, .074, .0105, 1, 16, 6), f'l{k}1'); u = uno(E - su(a, 0, .2)); c.metti(spina([E, E + u * .050 + [0, .030, 0], E + u * .070 + [0, .085, 0]], [.016, .011, .001], q=1, n=6, passi=7), f'l{k}1')
        for p, t in catena([E, E * .5 + W * .5 + su(a, .022, 0), W + [0, .055, 0]], .088, .048, .0110, lato=lt, passi=11, lati=4): c.metti(p, f'l{k}1')
        o = su(a, 1, 0); c.metti(tubo([W + [0, .070, 0], W + [0, .020, 0], W + o * .008 - [0, .030, 0], W + o * .010 - [0, .062, 0]], [.018, .020, .013, .0015], n=8, passi=12, q=1), f'l{k}2'); c.metti(tubo([W + [0, .012, 0], W - o * .042 + [0, .004, 0], W - o * .058 - [0, .034, 0]], [.012, .009, .001], n=6, passi=9, q=1), f'l{k}2')
    # arti minori: catene sottili con ceppi vuoti, ganci, una mano di ferro
    for k in range(NU):
        q = U[k]; lt = np.array([np.cos(ANU[k]), 0, -np.sin(ANU[k])])
        for i in range(3):
            for p, t in catena([q[i], q[i + 1]], .056, .033, .0072, lato=lt, passi=9, lati=3): c.metti(p, f'u{k}{i}')
        E = q[3]
        if k % 2: c.metti(maglia(E - [0, .034, 0], (0, 1, 0), su(ANU[k], 1, 0), .084, .084, .0100, 1, 18, 6), f'u{k}2'); c.metti(palla(E - [0, .076, 0], (.014, .012, .014), 1, 7), f'u{k}2')
        else:
            o = su(ANU[k], 1, 0); c.metti(tubo([E + [0, .010, 0], E - [0, .040, 0], E + o * .022 - [0, .080, 0], E + o * .058 - [0, .078, 0], E + o * .072 - [0, .040, 0]], [.0095, .0105, .0105, .0080, .0008], n=7, passi=16, q=1), f'u{k}2')
    return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; c, n = macchie((126, 112, 90), 4101, .12, .06); c = mescola(c, (74, 60, 48), np.clip(n[0] * .8 + n[1] * .5, 0, 1) * .7); c = c * (1 - .30 * np.abs(np.sin((x * 14 + .12 * n[0]) * np.pi)) ** 10)[..., None]
    v, k = macchie((104, 84, 64), 4111, .12, .05); v = mescola(v, (58, 44, 38), np.clip(k[0] * .9, 0, 1) * .55); return [c, ferro(4121, (78, 72, 70), (88, 56, 42), (124, 120, 114)), v, np.zeros((L, L, 3), 'f4') + (13, 10, 10)]


if __name__ == '__main__': corpo().scrivi('ithrenn', quadri(), 2.4)
