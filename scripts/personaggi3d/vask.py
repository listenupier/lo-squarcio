"""Vask, «Rete d'ossa»: pesce rana su zampe palmate; tra le spine del dorso e' tesa una membrana di ossa sottili che lancia come una rete. python3 vask.py"""
import cv2
import numpy as np
from creatura import *

N_ = 7
SPINE = [((0, .060 - .010 * abs(i - 2), .150 - .072 * i), uno([0, 1, .30 - .24 * i]), (.300, .375, .420, .430, .400, .335, .250)[i]) for i in range(N_)]


def corpo():
    ossa = {'bacino': (None, (0, -.14, -.06)), 'testa': ('bacino', (0, -.10, .10)), 'mandibola': ('testa', (0, -.215, .115)), 'coda0': ('bacino', (0, -.10, -.30)), 'coda1': ('coda0', (0, -.085, -.400))}
    for i, (b, v, L_) in enumerate(SPINE): ossa[f'spina{i}'] = ('bacino', b); ossa[f'punta{i}'] = (f'spina{i}', np.array(b) + v * L_ * .5)
    for l, s in (('D', -1), ('S', 1)): ossa.update({'spalla' + l: ('bacino', (s * .175, -.180, .050)), 'gomito' + l: ('spalla' + l, (s * .330, -.215, -.010)), 'mano' + l: ('gomito' + l, (s * .295, -.455, .095)), 'anca' + l: ('bacino', (s * .110, -.230, -.180)), 'ginocchio' + l: ('anca' + l, (s * .215, -.270, -.120)), 'piede' + l: ('ginocchio' + l, (s * .175, -.460, -.200))})
    f = dict(testa=(0, -.06, .30), mandibola=(0, -.15, .32), coda1=(0, -.05, -.53))
    for i, (b, v, L_) in enumerate(SPINE): f[f'punta{i}'] = np.array(b) + v * L_
    for l, s in (('D', -1), ('S', 1)): f.update({'mano' + l: (s * .32, -.48, .23), 'piede' + l: (s * .19, -.48, -.11)})
    c = Creatura(ossa, f); g = np.random.default_rng(361); gu = lambda P, S, A, C: C + (P - C) * (1 + .045 * np.sin(4 * A + 8 * S) + .04 * np.sin(9 * A - 13 * S) + .02 * np.sin(17 * A + 21 * S))[..., None]
    c.metti(tubo([(0, -.09, -.42), (0, -.10, -.36), (0, -.115, -.26), (0, -.13, -.12), (0, -.125, .02), (0, -.095, .12), (0, -.055, .20), (0, -.030, .262), (0, -.028, .285)], [.020, .050, .115, .185, .225, .222, .185, .120, .03], [.030, .065, .130, .175, .185, .165, .115, .055, .02], n=30, passi=46, q=0, forma=gu), ['coda0', 'bacino', 'testa'], 5)
    # mandibola a pala, piu' lunga del muso e girata in su; dentro, gola nera
    c.metti(tubo([(0, -.215, .06), (0, -.225, .13), (0, -.205, .21), (0, -.160, .285), (0, -.115, .325), (0, -.095, .332)], [.150, .200, .200, .160, .090, .01], [.070, .075, .065, .045, .026, .01], n=26, passi=26, q=0, dorso=(0, 1, .4), forma=gu), ['bacino', 'mandibola'], 5); c.metti(palla((0, -.125, .195), (.165, .070, .090), 3, 18, (0, 0, .4, .4)), 'testa')
    for k in range(15):
        a = -1.25 + 2.5 * k / 14; x = np.sin(a) * .175; z = .165 + np.cos(a) * .110; L_ = .070 + .055 * (k % 3) / 2; c.metti(spina([(x, -.085 + .02 * np.cos(a), z), (x * 1.02, -.085 - L_ * .6, z + .018), (x * .98, -.085 - L_, z + .012)], [.0085, .006, .0007], q=2, n=6, passi=7), 'testa')
        x = np.sin(a) * .178; z = .175 + np.cos(a) * .135; y = -.185 + .085 * np.cos(a); L_ = .085 + .06 * ((k + 1) % 3) / 2; c.metti(spina([(x, y - .015, z), (x * 1.03, y + L_ * .6, z + .006), (x * .97, y + L_, z - .012)], [.009, .006, .0007], q=2, n=6, passi=7), 'mandibola')
    for s in (-1, 1): c.metti(palla((s * .148, .012, .148), (.044, .046, .048), 0, 14), 'testa'); c.metti(palla((s * .172, .016, .172), (.023, .024, .024), 3, 16, (.5, 0, 1, 1)), 'testa')
    # frange e barbigli di pelle marcia
    for k in range(46):
        a = g.uniform(1.0, 2.5) * g.choice([-1, 1]); z = g.uniform(-.28, .24); w = np.interp(z, [-.36, -.26, -.12, .02, .12, .24], [.05, .115, .185, .225, .222, .16]); h = np.interp(z, [-.36, -.26, -.12, .02, .12, .24], [.065, .130, .175, .185, .165, .08]); y0 = np.interp(z, [-.26, .02, .24], [-.115, -.125, -.04]); p = np.array([np.sin(a) * w, y0 + np.cos(a) * h, z]); L_ = .035 + .05 * g.random(); c.metti(tubo([p, p + [np.sin(a) * L_ * .5, -L_ * .4, 0], p + [np.sin(a) * L_ * .6, -L_, -.01]], [.009, .007, .001], n=5, passi=6, q=0), ['bacino', 'testa'], 5)
    c.metti(tubo([(0, -.10, -.33), (0, -.090, -.40), (0, -.080, -.44)], [.050, .026, .020], [.066, .044, .036], n=12, passi=10, q=0), ['coda0', 'coda1'], 5)
    for k in range(6): a = -.95 + 1.9 * k / 5; c.metti(spina([(0, -.080 + .02 * np.sin(a), -.42), (.01 * (-1) ** k, -.080 + np.sin(a) * .085, -.42 - np.cos(a) * .085), (0, -.080 + np.sin(a) * .15, -.42 - np.cos(a) * .14)], [.008, .005, .0008], q=2, n=5, passi=8), 'coda1')
    P = np.array([[(0, -.080 + np.sin(a) * (.02 + .105 * u), -.42 - np.cos(a) * (.0 + .105 * u) * (1 - .12 * abs(np.sin(a * 7)))) for a in np.linspace(-.95, .95, 11)] for u in (0, .5, 1)]); c.metti(faccia(P + [.002, 0, 0], 1, np.array([1., 0, 0])), 'coda1'); c.metti(faccia(P - [.002, 0, 0], 1, np.array([-1., 0, 0])), 'coda1')
    # spine e rete: ogni filo e' un osso sottile annodato a due spine
    def pesi(i, h): k = np.clip((h - .38) / .24, 0, 1); k = k * k * (3 - 2 * k); return {f'spina{i}': 1 - k, f'punta{i}': k}
    def sulla(i, h): b, v, L_ = SPINE[i]; return np.array(b) + v * L_ * h + np.array([0, 0, -.020 * h * h])
    for i, (b, v, L_) in enumerate(SPINE): c.metti(tubo([sulla(i, h) for h in (-.10, .1, .4, .7, 1.0)], [.017, .013, .009, .0065, .0008], n=6, passi=20, q=2, forma=lambda P, S, A, C: C + (P - C) * (1 + .22 * np.sin(S * 60))[..., None]), ['bacino', f'spina{i}', f'punta{i}'], 7)
    H = [.10, .24, .38, .52, .66, .80, .92]
    for i in range(N_ - 1):
        F = [(H[j], H[j + 1]) for j in range(6)] + [(H[j + 1], H[j]) for j in range(6)] + [(.92, .92)]
        for h0, h1 in F:
            A, B = sulla(i, h0), sulla(i + 1, h1); m = (A + B) / 2 + np.array([.010 * g.normal(), -.012, 0]); p = tubo([A, m, B], [.0042, .0030, .0042], n=4, passi=6, q=2); c.metti(p, 'bacino'); t = np.clip(((p[0] - A) @ (B - A)) / ((B - A) @ (B - A)), 0, 1); Q = np.zeros((len(p[0]), len(c.nomi)))
            for w, d in ((1 - t, pesi(i, h0)), (t, pesi(i + 1, h1))):
                for n, z in d.items(): Q[:, c.nomi.index(n)] += w * z
            c.Q[-1] = Q
        P = np.array([[sulla(i, h * (.40 - .05 * (i % 2) + .10 * np.sin(u * 9 + i))) * (1 - u) + sulla(i + 1, h * (.40 + .07 * np.sin(u * 9 + i))) * u for u in np.linspace(0, 1, 6)] for h in (-.08, .35, .7, 1)])
        for e in (-1, 1): c.metti(faccia(P + [e * .002, 0, 0], 1, np.array([float(e), 0, 0])), ['bacino', f'spina{i}', f'spina{i + 1}'], 6)
    for l, s in (('D', -1), ('S', 1)):
        for (a, b, d), pa, R, V in ((('spalla', 'gomito', 'mano'), 'bacino', (.085, .092, .070, .056, .050, .040), .165), (('anca', 'ginocchio', 'piede'), 'bacino', (.070, .076, .054, .042, .038, .030), .120)):
            A, E, W = (np.array(ossa[q + l][1]) for q in (a, b, d)); c.metti(tubo([A * [.6, 1, 1], A, A * .4 + E * .6, E * .97 + A * .03, E * .85 + W * .15, W], R, n=14, passi=30, q=0, dorso=(0, .2, 1), forma=gu), [pa] + [q + l for q in (a, b, d)], 6)
            D_ = [np.array([s * np.sin(x), 0, np.cos(x)]) for x in (-.55, -.12, .32, .76, 1.2)]; T_ = [W + v * V * k - [0, .022, 0] for v, k in zip(D_, (.80, .98, 1, .92, .72))]
            for v, t in zip(D_, T_): c.metti(tubo([W, W * .5 + t * .5 + [0, .012, 0], t, t + v * .026 - [0, .010, 0]], [R[-1] * .75, .0135, .009, .0008], n=6, passi=11, q=2), d + l)
            for u_, w_ in zip(T_, T_[1:]): P = np.array([[W * (1 - u) + (u_ * (1 - v) + w_ * v) * u - ((u_ + w_) / 2 - W) * .24 * np.sin(np.pi * v) * u + [0, .006 * np.sin(np.pi * u), 0] for v in np.linspace(0, 1, 5)] for u in np.linspace(.08, .97, 5)]); c.metti(faccia(P, 1, np.array([0, 1., 0])), d + l); c.metti(faccia(P - [0, .003, 0], 1, np.array([0, -1., 0])), d + l)
    return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; c, n = macchie((92, 78, 72), 3601, .14, .06); c = mescola(c, (50, 44, 48), np.clip(n[0] * .8 + n[1] * .45, 0, 1) * .65); c = mescola(c, (124, 92, 76), np.clip(-n[0] * .7 + n[1] * .5 - .4, 0, 1) * .5)
    m, k = macchie((102, 74, 68), 3611, .12, .05); m = mescola(m, (60, 44, 48), np.clip(k[0] * .9, 0, 1) * .55); lat, lon = x * np.pi, (1 - y) * G - np.pi; X, Y, Z = np.sin(lat) * np.sin(lon), np.cos(lat), np.sin(lat) * np.cos(lon)
    e = np.zeros((L, L, 3), 'f4') + (14, 9, 11); u = np.clip((x - .5) * 2, 0, 1) * np.pi; X, Y, Z = np.sin(u) * np.sin(lon), np.cos(u), np.sin(u) * np.cos(lon); d = np.hypot(X, Y); o = mescola(np.zeros((L, L, 3), 'f4') + (96, 92, 74), (60, 58, 46), np.clip((.55 - d) * 9, 0, 1) * (Z > 0)); o = mescola(o, (12, 11, 12), np.clip((.42 - d) * 14, 0, 1) * (Z > 0) * .85); e[:, L // 2:] = o[:, L // 2:]; return [c, m, osso(3621, (150, 138, 112)), e]


if __name__ == '__main__': corpo().scrivi('vask', quadri(), 1.7)
