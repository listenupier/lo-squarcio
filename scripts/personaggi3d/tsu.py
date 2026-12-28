"""Tsu, «Voce senza corpo»: vortice d'aria pallida in cui si formano e si disfano bocche. python3 tsu.py"""
import numpy as np
from creatura import *

ALT = [-.44, -.26, -.06, .13, .29] # anelli del vortice
R = lambda y: .035 + .20 * np.clip((y + .47) / .80, 0, 1) ** 1.25 - .10 * np.clip((y - .33) / .15, 0, 1) # raggio a ogni altezza
# bocche: piano, angolo (0 = davanti), altezza, larghezza
BOCCHE = [(3, .10, .170, .118), (2, -.95, .020, .072), (2, .85, -.030, .066), (3, 2.2, .150, .080), (3, -2.3, .200, .075), (1, .15, -.165, .050), (4, -.75, .335, .062), (4, 1.15, .315, .056)]


def corpo():
    ossa = {'bacino': (None, (0, ALT[0], 0))}; fine = {}
    for i in range(1, 5): ossa[f'v{i}'] = (f'v{i - 1}' if i > 1 else 'bacino', (0, ALT[i], 0))
    fine['v4'] = (0, .47, 0); pos = []
    for k, (i, a, y, w) in enumerate(BOCCHE): d = np.array([np.sin(a), 0, np.cos(a)]); p = d * R(y) * 1.02 + [0, y, 0]; pos.append((p, d, w)); ossa[f'b{k}'] = (f'v{i}', p - d * .03); ossa[f'm{k}'] = (f'b{k}', p - d * .035 + [0, .1 * w, 0]); fine[f'b{k}'] = p + d * .06; fine[f'm{k}'] = p + d * .05 - [0, w * .5, 0]
    c = Creatura(ossa, fine); g = np.random.default_rng(1601); V = ['bacino', 'v1', 'v2', 'v3', 'v4']
    # nastri d'aria: eliche strette in basso e larghe in alto, strappate, con vuoti in mezzo
    for k in range(21):
        y0 = -.47 + .55 * g.random() ** 1.3; h = .22 + .34 * g.random(); y1 = min(.47, y0 + h); a0 = G * k / 21; giri = (1.5 + 1.3 * g.random()) * (1.5 if y0 < -.2 else 1); w = .020 + .026 * g.random(); rr = .86 + .26 * g.random(); u = np.linspace(0, 1, 26); f = g.random() * 6
        P = np.array([[(np.sin(a0 + giri * t) * R(y0 + (y1 - y0) * t) * rr * (1 + .06 * np.sin(9 * t + f)), y0 + (y1 - y0) * t + e * w * np.sin(np.pi * min(1, t * 1.02)) ** .7 * (1 + .35 * np.sin(17 * t + f + e)), np.cos(a0 + giri * t) * R(y0 + (y1 - y0) * t) * rr * (1 + .06 * np.sin(9 * t + f))) for e in (-1, 0, 1)] for t in u])
        fuori = P - np.array([0, 1, 0]) * P[..., 1:2]; q = 0 if k % 3 else 1; n = np.array([(p[1] + p[2]) / 2 for p in fuori]); fv = (fuori[:-1, :-1] + fuori[1:, 1:]) / 2; c.metti(faccia(P, q, fv), V, 4); c.metti(faccia(P - fuori * .012, q, -fv), V, 4)
    for k in range(24): # filamenti
        y0 = -.46 + .60 * g.random(); y1 = min(.50, y0 + .20 + .25 * g.random()); a0 = G * g.random(); giri = 1.4 + 1.6 * g.random(); rr = .80 + .45 * g.random(); c.metti(tubo([(np.sin(a0 + giri * t) * R(y0 + (y1 - y0) * t) * rr, y0 + (y1 - y0) * t, np.cos(a0 + giri * t) * R(y0 + (y1 - y0) * t) * rr) for t in np.linspace(0, 1, 8)], [.0005, .0030, .0042, .0046, .0044, .0036, .0022, .0004], n=5, passi=18, q=0 if k % 2 else 1), V, 4)
    c.metti(tubo([(0, -.46, 0), (.012, -.30, .01), (-.015, -.10, 0), (.01, .10, -.01), (0, .26, 0), (0, .34, 0)], [.014, .030, .060, .105, .110, .01], n=14, passi=26, q=3, dentro=(0, 0, .5, .5), forma=lambda P, S, A, C: C + (P - C) * (1 + .22 * np.sin(3 * A + 19 * S))[..., None]), V, 4) # dentro e' buio
    # bocche: labbra livide e gonfie, gengive, denti da persona, gola nera
    for k, (p, d, w) in enumerate(pos):
        s = np.array([d[2], 0, -d[0]]); up = np.array([0, 1., 0]); X = lambda a, r_, z, kx=1.: p + s * np.sin(a) * w * .5 * r_ * kx + up * np.cos(a) * w * .36 * r_ + d * z; o, m = f'b{k}', f'm{k}'
        c.metti(palla(p - d * .004, (w * .40, w * .30, w * .40), 3, 12, (0, 0, .5, .5)), o)
        for lab, oss, a0, a1 in ((1, o, -1.62, 1.62), (-1, m, 1.52, 4.76)):
            t = np.linspace(a0, a1, 11); sp = [w * (.055 + .060 * np.sin((q_ - a0) / (a1 - a0) * np.pi) * (1 - .28 * (np.exp(-((q_ - (a0 + a1) / 2) / .25) ** 2) if lab > 0 else 0))) for q_ in t]; c.metti(tubo([X(q_, 1.0, .010 + .16 * w * np.cos((q_ - (a0 + a1) / 2) * .8)) for q_ in t], sp, n=9, passi=24, q=2, dorso=d), oss); c.metti(tubo([X(q_, 1.32, -.010) for q_ in t], [w * .02] + [w * .11] * 9 + [w * .02], [w * .01] + [w * .06] * 9 + [w * .01], n=8, passi=20, q=0, dorso=d), oss); c.metti(tubo([X(q_, .80, .004 + .08 * w) for q_ in t], [w * .02] + [w * .055] * 9 + [w * .02], n=6, passi=16, q=2, dorso=d, dentro=(0, 0, .3, .3)), oss)
        n_ = 8
        for j in range(n_):
            u = (j + .5) / n_ * 2 - 1
            for lab, oss in ((1, o), (-1, m)): a = u * 1.12 + (0 if lab > 0 else np.pi); b = X(a if lab > 0 else np.pi - u * 1.12, .82, .008 + .10 * w); gi = -up * lab; c.metti(tubo([b, b + gi * w * .09, b + gi * w * (.155 - .03 * u * u)], [w * .050, w * .054, w * .034], [w * .034, w * .032, w * .014], n=6, passi=4, q=3, dorso=d, dentro=(.55, .55, .95, .95)), oss)
    return c


def quadri():
    L = 512; H = L // 2; y, x = np.mgrid[0:L, 0:L].astype('f4') / L
    def aria(base, scuro, seme): a, n = macchie(base, seme, .07, .03); f = rumore(L, 10, seme + 9, 3); return mescola(a, scuro, np.clip(np.sin((y * 13 + 1.2 * f + .4 * n[0]) * np.pi) * .6 + .25 * n[1], 0, 1) * .7)
    a = aria((138, 144, 146), (84, 92, 100), 1611); b = aria((104, 110, 118), (56, 62, 74), 1621); l, k = macchie((116, 74, 76), 1631, .12, .05); l = mescola(l, (72, 48, 60), np.clip(k[0] * .8 + k[1] * .5, 0, 1) * .6); l = mescola(l, (150, 118, 114), np.clip(k[1] * .8 - .4, 0, 1) * .5)
    e = np.zeros((L, L, 3), 'f4') + (14, 13, 18); f = rumore(L, 30, 5, 2); e[:H, H:] = (np.array([156, 146, 122]) * (1 + .10 * f)[..., None])[:H, H:]; e[H:, H:] = (np.array([156, 146, 122]) * (1 + .14 * f)[..., None])[H:, H:]; return [a, b, l, e]


if __name__ == '__main__': corpo().scrivi('tsu', quadri(), 1.7)
