"""Dolgrim, «Carrello folle»: rinoceronte di ferro e carne con un carrello da miniera al posto della bocca, zampe corte e pesanti. python3 dolgrim.py"""
import cv2
import numpy as np
from creatura import *

RUOTE = [(.385, -.440), (.545, -.440)] # z, y dei due assali


def corpo():
    ossa = {'bacino': (None, (0, -.08, -.20)), 'petto': ('bacino', (0, -.04, .02)), 'testa': ('petto', (0, .06, .20)), 'carro': ('petto', (0, -.24, .27)), 'coda': ('bacino', (0, -.02, -.40))}
    for i, (z, y) in enumerate(RUOTE): ossa[f'ruota{i}'] = ('carro', (0, y, z))
    for l, s in (('D', -1), ('S', 1)): ossa.update({'orecchio' + l: ('testa', (s * .085, .145, .210)), 'spalla' + l: ('petto', (s * .150, -.120, .060)), 'gomito' + l: ('spalla' + l, (s * .200, -.290, .010)), 'zampa' + l: ('gomito' + l, (s * .195, -.445, .060)), 'anca' + l: ('bacino', (s * .140, -.130, -.24)), 'ginocchio' + l: ('anca' + l, (s * .185, -.290, -.190)), 'piede' + l: ('ginocchio' + l, (s * .180, -.445, -.260))})
    c = Creatura(ossa, dict(testa=(0, .06, .46), carro=(0, -.33, .60), coda=(0, -.22, -.46))); g = np.random.default_rng(201)
    gu = lambda P, S, A, C: C + (P - C) * (1 + .035 * np.sin(5 * A + 9 * S) + .03 * np.sin(11 * A - 14 * S) - .03 * np.abs(np.sin(9 * S * np.pi)) ** 6)[..., None]
    c.metti(tubo([(0, -.06, -.43), (0, -.07, -.38), (0, -.07, -.26), (0, -.06, -.10), (0, -.02, .05), (0, .02, .15), (0, .045, .22), (0, .05, .27)], [.02, .125, .205, .225, .225, .185, .130, .04], [.02, .130, .200, .215, .220, .190, .130, .04], n=30, passi=46, q=0, forma=gu), ['bacino', 'petto'], 5)
    # testa: solo la meta' di sopra. il palato cala sul carrello come un coperchio, con denti di ferro
    c.metti(tubo([(0, .055, .15), (0, .075, .20), (0, .070, .28), (0, .040, .37), (0, .005, .46), (0, -.020, .53), (0, -.03, .555)], [.09, .130, .125, .110, .105, .080, .01], [.09, .105, .098, .078, .070, .050, .01], n=24, passi=32, q=0, dorso=(0, 1, .3), forma=lambda P, S, A, C: gu(P, S, A, C) - np.stack([0 * S, np.maximum(0, -np.cos(A)) ** 2 * -.030, 0 * S], -1)), ['petto', 'testa'], 6)
    c.metti(tubo([(0, .035, .485), (0, .085, .520), (0, .165, .545), (0, .255, .530)], [.052, .043, .026, .002], n=9, passi=18, q=2, forma=lambda P, S, A, C: C + (P - C) * (1 + .05 * np.sin(S * 40))[..., None]), 'testa'); c.metti(tubo([(0, .105, .375), (0, .150, .395), (0, .205, .395)], [.040, .028, .002], n=8, passi=9, q=2), 'testa')
    for i in range(9): a = -1.25 + 2.5 * i / 8; b = np.array([np.sin(a) * .088, -.040, .40 + np.cos(a) * .125]); c.metti(spina([b + [0, .03, 0], b - [0, .025, 0], b + [np.sin(a) * .008, -.075 - .03 * g.random(), .008]], [.017, .013, .002], q=1, n=5, passi=5), 'testa')
    c.due(lambda s: palla((s * .108, .078, .335), (.012, .0155, .0155), q=3, n=9, dentro=(.55, .5, 1, 1)), 'testa'); c.due(lambda s: tubo([(s * (.107 - .004 * np.cos(a)), .080 + .020 * np.sin(a), .335 + .021 * np.cos(a)) for a in np.linspace(-np.pi, np.pi, 11)], .008, n=6, passi=16, q=0), 'testa')
    c.due(lambda s: guscio([(s * .080, .130, .215), (s * .115, .185, .205), (s * .130, .235, .190), (s * .125, .262, .180)], [.020, .032, .024, .002], [.014, .020, .014, .002], -2.3, 2.3, q=0), 'orecchio*')
    # il carrello: cassa di ferro svasata, fascioni, chiodi, ruote a sei raggi, pieno di carbone e pietra accesa
    B = lambda x, y, z: np.array([x * (.118 + .040 * y), -.395 + .165 * y, .465 + z * (.125 + .040 * y)]); qd = lambda a, b, c_, d, n=5: np.array([[(a * (1 - u) + b * u) * (1 - v) + (d * (1 - u) + c_ * u) * v for u in np.linspace(0, 1, n)] for v in np.linspace(0, 1, 5)])
    for (x0, z0), (x1, z1) in (((-1, 1), (1, 1)), ((1, 1), (1, -1)), ((1, -1), (-1, -1)), ((-1, -1), (-1, 1))):
        P = qd(B(x0, 0, z0), B(x1, 0, z1), B(x1, 1, z1), B(x0, 1, z0)); P = P + (g.normal(size=P.shape) * .0035) * (np.arange(5)[:, None, None] > 0) * (np.minimum(np.arange(5), 4 - np.arange(5))[None, :, None] > 0); o = np.array([x0 + x1, 0, z0 + z1]) / 2; n_ = np.cross(P[1, 0] - P[0, 0], P[0, 1] - P[0, 0]); c.metti(foglio(P, 1, gira=bool(n_ @ o < 0)), 'carro'); c.metti(foglio(P - o * .012, 1, (0, 0, .5, .5), bool(n_ @ o > 0)), 'carro')
        for y in (.06, 1.0): c.metti(tubo([B(x0, y, z0) + o * .004, B((x0 + x1) / 2, y, (z0 + z1) / 2) + o * .006, B(x1, y, z1) + o * .004], [.014] * 3, [.017] * 3, n=8, passi=7, q=1, squadro=5.), 'carro')
        for y in (.30, .72):
            for t in (.15, .5, .85): p = B(x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t) + o * .004; c.metti(palla(p, (.0085, .0085, .0085), q=1, n=6), 'carro')
        c.metti(tubo([B(x1, 0, z1), B(x1, .5, z1), B(x1, 1.06, z1)], [.013] * 3, n=7, passi=6, q=1, squadro=4.), 'carro')
    c.metti(foglio(qd(B(-1, .02, 1), B(1, .02, 1), B(1, .02, -1), B(-1, .02, -1)), 1), 'carro')
    for k in range(34): p = B(g.uniform(-.8, .8), .55 + .35 * g.random(), g.uniform(-.8, .8)); r = .020 + .020 * g.random(); c.metti(palla(p, (r, r * .8, r * .9), q=3, n=6, dentro=(0, 0, .45, .45)), 'carro')
    for k in range(9): p = B(g.uniform(-.6, .6), .72, g.uniform(-.7, .7)); c.metti(cristallo(p, [g.normal() * .5, 1, g.normal() * .5], .060 + .045 * g.random(), .015 + .008 * g.random(), q=3, dentro=(0, .5, .5, 1)), 'carro')
    for i, (z, y) in enumerate(RUOTE):
        c.metti(tubo([(-.150, y, z), (0, y, z), (.150, y, z)], .012, n=8, passi=7, q=1), f'ruota{i}')
        for s in (-1, 1):
            C = np.array([s * .128, y, z]); an = lambda a, r, x=0: C + [s * x, np.sin(a) * r, np.cos(a) * r]; c.metti(tubo([an(a, .046) for a in np.linspace(-np.pi, np.pi, 19)], [.010] * 19, [.013] * 19, n=8, passi=26, q=1, dorso=(1, 0, 0)), f'ruota{i}'); c.metti(tubo([an(0, 0, -.006), an(0, 0, .012), an(0, 0, .024)], [.018, .018, .012], n=9, passi=6, q=1), f'ruota{i}')
            for k in range(6): a = G * k / 6; c.metti(tubo([an(a, .008), an(a, .044)], .0068, n=5, passi=4, q=1), f'ruota{i}')
    c.due(lambda s: tubo([(s * .120, -.140, .14), (s * .150, -.200, .24), (s * .140, -.240, .335), (s * .120, -.265, .37)], [.050, .042, .030, .018], n=12, passi=16, q=0, forma=gu), 'carro') # carne che tiene il carrello
    # piastre di ferro avvitate nella schiena, con la carne che ci cresce intorno
    for k, (z, r, a1) in enumerate(((-.345, .185, 1.15), (-.225, .222, 1.25), (-.095, .236, 1.30), (.030, .236, 1.20), (.135, .212, 1.05))):
        y0 = [-.07, -.07, -.06, -.025, .015][k]; Q = np.array([[(np.sin(a) * r * (1.04 + .012 * j), y0 + np.cos(a) * r * (.99 + .012 * j), z + .075 - .058 * j - .012 * abs(np.sin(3 * a + k))) for a in np.linspace(-a1, a1, 15)] for j in range(3)]); f = np.cross(Q[1, 7] - Q[0, 7], Q[0, 8] - Q[0, 7])[1]; Q = Q if f > 0 else Q[:, ::-1]; c.metti(piastra(Q, .016, q=1), ['bacino', 'petto'], 5)
        for a in np.linspace(-a1 * .85, a1 * .85, 6): c.metti(palla((np.sin(a) * r * 1.075, y0 + np.cos(a) * r * 1.02, z + .035), (.011, .011, .011), q=1, n=6), ['bacino', 'petto'], 5)
        c.metti(spina([(0, y0 + r * .98, z + .02), (.01 * g.normal(), y0 + r * 1.12, z - .005), (.015 * g.normal(), y0 + r * 1.28, z - .045)], [.022, .015, .002], q=1, n=6, passi=6), ['bacino', 'petto'], 5)
    for l, s in (('D', -1), ('S', 1)):
        for n_, pa, r in ((('spalla', 'gomito', 'zampa'), 'petto', (.105, .098, .070, .062, .066)), (('anca', 'ginocchio', 'piede'), 'bacino', (.125, .110, .074, .060, .064))):
            A, E, W = (np.array(ossa[q + l][1]) for q in n_); c.metti(tubo([A * [.7, 1, 1] + [0, .05, 0], A, E, E * .4 + W * .6, W, W + [0, -.045, .005]], [r[0] * .9, *r], n=16, passi=26, q=0, dorso=(0, 0, 1), forma=gu), [pa] + [q + l for q in n_], 5); c.metti(tubo([E * .55 + W * .45, E * .3 + W * .7, E * .12 + W * .88], [r[3] * 1.14, r[3] * 1.22, r[3] * 1.12], n=14, passi=8, q=1, dorso=(0, 0, 1)), n_[1] + l)
            for a in (-.75, 0, .75): d = np.array([np.sin(a), 0, np.cos(a)]); b = W + [0, -.028, .005] + d * r[4] * .78; c.metti(tubo([b + [0, .018, 0], b + d * .014 - [0, .004, 0], b + d * .020 - [0, .026, 0]], [.024, .026, .020], n=8, passi=7, q=2, dorso=(0, 0, 1)), n_[2] + l)
    c.metti(tubo([(0, -.02, -.40), (0, -.08, -.445), (0, -.17, -.460), (0, -.21, -.460)], [.034, .020, .013, .018], n=9, passi=12, q=0), 'coda'); return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; c, n = macchie((90, 80, 74), 2001, .15, .04); c = N.rilievo(cv2.GaussianBlur((.13 * n[1] + .10 * n[0]).astype('f4'), (0, 0), 4), c, 1.1); c = mescola(c, (52, 46, 44), np.clip(n[0] * .8 + n[1] * .35, 0, 1) * .42); c = mescola(c, (112, 74, 62), np.clip(-n[0] * .7 + n[1] * .4 - .45, 0, 1) * .38)
    f, m = macchie((74, 72, 72), 2011, .13, .05); f = mescola(f, (88, 68, 54), np.clip(m[0] * .8 + m[1] * .6 - .25, 0, 1) * .55); f = mescola(f, (40, 38, 40), np.clip(-m[0] * .8 + .1, 0, 1) * .32)
    e = np.zeros((L, L, 3), 'f4') + (36, 34, 36); e *= (1 + .5 * m[1])[..., None]; am = np.array([196, 118, 40]) * (.45 + 1.1 * x * 2)[..., None]; e[:L // 2, :L // 2] = am[:L // 2, :L // 2]; e[:L // 2, L // 2:] = (24, 18, 16); e += np.exp(-((y - .22) / .06) ** 2 - ((x - .78) / .06) ** 2)[..., None] * np.array([210, 140, 60]); return [c, f, osso(2021, (140, 130, 114)), e]


if __name__ == '__main__': corpo().scrivi('dolgrim', quadri(), 1.8)
