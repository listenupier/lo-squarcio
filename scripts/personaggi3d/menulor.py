"""Menulor, «Maschera del rito»: altissimo, coperto di veli d'osso; al posto della testa una corona di maschere vuote che ruota attorno al buio. Molte braccia piegate in preghiera. python3 menulor.py"""
import cv2
import numpy as np
from creatura import *

VELI, MASCHERE, TESTA = 12, 7, np.array([0, .375, .02])
BRACCIA = [((.085, .205, .01), (.185, .115, .045), (.030, .205, .150)), ((.080, .145, .01), (.195, .030, .030), (.032, .090, .155)), ((.070, .085, .0), (.170, -.055, .010), (.030, -.020, .145))]


def corpo():
    ossa = {'bacino': (None, (0, -.08, 0)), 'petto': ('bacino', (0, .06, 0)), 'collo': ('petto', (0, .245, .0)), 'corona': ('collo', TESTA)}
    for k in range(MASCHERE): a = G * k / MASCHERE; ossa[f'masc{k}'] = ('corona', TESTA + [np.sin(a) * .118, 0, np.cos(a) * .118])
    for k in range(VELI): a = G * (k + .5) / VELI; ossa[f'velo{k}'] = ('bacino', (np.sin(a) * .085, -.075, np.cos(a) * .075)); ossa[f'orlo{k}'] = (f'velo{k}', (np.sin(a) * .150, -.285, np.cos(a) * .140))
    for i, (A, E, W) in enumerate(BRACCIA):
        for l, s in (('D', -1), ('S', 1)): m = np.array([s, 1, 1]); ossa.update({f'sp{i}{l}': ('petto', A * m), f'go{i}{l}': (f'sp{i}{l}', E * m), f'ma{i}{l}': (f'go{i}{l}', W * m)})
    f = dict(petto=(0, .24, 0))
    for k in range(MASCHERE): f[f'masc{k}'] = np.array(ossa[f'masc{k}'][1]) + [0, .01, 0]
    for k in range(VELI): a = G * (k + .5) / VELI; f[f'orlo{k}'] = (np.sin(a) * .19, -.49, np.cos(a) * .18)
    for i, (A, E, W) in enumerate(BRACCIA):
        for l, s in (('D', -1), ('S', 1)): f[f'ma{i}{l}'] = np.array(W) * [s * .4, 1, 1] + [0, .085, .01]
    c = Creatura(ossa, f); g = np.random.default_rng(331); gu = lambda P, S, A, C: C + (P - C) * (1 + .03 * np.sin(4 * A + 8 * S) + .025 * np.sin(9 * A - 13 * S))[..., None]
    # tronco secco e lunghissimo
    c.metti(tubo([(0, -.16, 0), (0, -.10, 0), (0, .0, -.005), (0, .10, -.012), (0, .19, -.012), (0, .235, -.005), (0, .285, .005), (0, .315, .012)], [.04, .075, .060, .082, .098, .070, .030, .012], [.04, .065, .050, .064, .070, .052, .028, .012], n=22, passi=44, q=0, dorso=(0, 0, -1), forma=lambda P, S, A, C: gu(P, S, A, C) + (P - C) * (.07 * np.abs(np.sin(S * 30)) * (S > .42) * (S < .8))[..., None]), ['bacino', 'petto', 'collo'], 5)
    # il buio: una bocca d'ombra a brandelli
    c.metti(tubo([TESTA - [0, .085, 0], TESTA - [0, .05, 0], TESTA, TESTA + [0, .06, 0], TESTA + [0, .115, 0], TESTA + [0, .150, -.01]], [.012, .058, .080, .062, .026, .001], n=16, passi=24, q=3, dentro=(0, 0, .22, .22), forma=lambda P, S, A, C: C + (P - C) * (1 + .16 * np.sin(5 * A + 14 * S) + .08 * np.sin(9 * A - 20 * S))[..., None]), 'collo')
    # maschere vuote, legate da un cerchio di vertebre
    c.metti(tubo([TESTA + [np.sin(a) * .104, .052, np.cos(a) * .104] for a in np.linspace(0, G, 25)], .0075, n=6, passi=84, q=2, forma=lambda P, S, A, C: C + (P - C) * (1 + .3 * np.sin(S * 28 * G))[..., None]), 'corona')
    for k in range(MASCHERE):
        a = G * k / MASCHERE; o = np.array([np.sin(a), 0, np.cos(a)]); x_ = np.array([np.cos(a), 0, -np.sin(a)]); B = TESTA + o * .100; h_ = .090 * (1 + .12 * np.sin(k * 2.3)); w_ = .050; nu, nv = 13, 11; P = np.zeros((nu, nv, 3))
        for i, v in enumerate(np.linspace(-1, 1, nu)):
            for j, u in enumerate(np.linspace(-1, 1, nv)):
                lar = np.sqrt(max(0, 1 - abs(v) ** 2.6)) * (1 - .18 * max(0, -v)); X = u * lar; z = .036 * (1 - X * X) * (1 - .35 * v * v) + .016 * np.exp(-(X / .16) ** 2 - ((v - .02) / .26) ** 2) - .012 * (np.exp(-((abs(X) - .40) / .17) ** 2 - ((v - .22) / .12) ** 2)) + .007 * np.exp(-((v - .42) / .1) ** 2) * (abs(X) < .75); P[i, j] = B + x_ * X * w_ + np.array([0, v * h_, 0]) + o * z
        q = (k % 2) * .5; c.metti(faccia(P, 1, o, (0, q, 1, q + .5)), f'masc{k}'); c.metti(faccia(P - o * .006, 3, -o, (.3, .3, .5, .5)), f'masc{k}'); c.metti(tubo([B + [0, h_ * .98, 0] + o * .012, B + [0, h_ * 1.25, 0] + o * .016, B + [0, h_ * (1.55 + .35 * (k % 2)), 0] - o * .006], [.013, .009, .001], n=6, passi=8, q=2), f'masc{k}')
        for x in (-.55, .55): c.metti(tubo([B + x_ * w_ * x - [0, h_ * .72, 0], B + x_ * w_ * x - [0, h_ * 1.05, 0], B + x_ * w_ * x * .9 - [0, h_ * 1.45, 0]], [.0035, .0045, .001], n=4, passi=7, q=2), f'masc{k}')
    # veli: strisce di lamelle d'osso cucite, larghe in fondo, orlo spezzato
    for k in range(VELI):
        a = G * (k + .5) / VELI; n = 26; P = np.zeros((n, 5, 3)); giu = -.485 + .05 * g.random() * (k % 2)
        for i, t in enumerate(np.linspace(0, 1, n)):
            y = -.055 * (1 - t) + giu * t; r = .088 + .100 * t ** .8 + .006 * np.sin(k * 2 + t * 9); m = i % 4
            for j, u in enumerate(np.linspace(-1, 1, 5)): b = a + u * (.29 + .02 * np.sin(k)) * (1 - .55 * max(0, t - .86) / .14 * abs(u)); rr = r + (.009 if k % 2 else 0) + .0065 * (m / 3) + .006 * (1 - u * u); P[i, j] = (np.sin(b) * rr, y - .018 * abs(u) * t, np.cos(b) * rr * .94)
        f_ = np.array([np.sin(a), 0, np.cos(a)]); c.metti(faccia(P, 2, f_, (0, 0, 1, 1)), ['bacino', f'velo{k}', f'orlo{k}'], 7); c.metti(faccia(P - f_ * .005, 0, -f_), ['bacino', f'velo{k}', f'orlo{k}'], 7)
        for u in (-.7, 0, .7): b = a + u * .27; p = np.array([np.sin(b) * .19, giu + .035, np.cos(b) * .18]); c.metti(tubo([p, p - [0, .022, 0], p - [0, .045 - (.485 + giu) * .3, 0]], [.004, .007, .003], n=5, passi=6, q=2), f'orlo{k}')
    for r0, y0, n in ((.120, .215, 11), (.100, .015, 10)): # mantellina e cintura della stessa stoffa d'osso
        for k in range(n):
            a = G * (k + .3) / n; P = np.array([[(np.sin(a + u * .34) * (r0 * (.62 + .42 * t) + .004 * (i % 3)) * 1.08, y0 + .045 - t * (.115 + .02 * (k % 3)) - .012 * abs(u), np.cos(a + u * .34) * (r0 * (.55 + .36 * t) + .004 * (i % 3)) - .004) for u in np.linspace(-1, 1, 4)] for i, t in enumerate(np.linspace(0, 1, 9))]); f_ = np.array([np.sin(a), .3, np.cos(a)]); c.metti(faccia(P, 2, f_, (0, 0, .5, 1)), 'petto'); c.metti(faccia(P - f_ * .004, 0, -f_), 'petto')
    # tre paia di braccia, mani giunte a punta
    for i, (A, E, W) in enumerate(BRACCIA):
        for l, s in (('D', -1), ('S', 1)):
            m = np.array([s, 1, 1]); A_, E_, W_ = np.array(A) * m, np.array(E) * m, np.array(W) * m; O_ = [f'sp{i}{l}', f'go{i}{l}', f'ma{i}{l}']; c.metti(tubo([A_ * [.5, 1, 1], A_, A_ * .5 + E_ * .5, E_, E_ * .6 + W_ * .4, W_], [.028, .030, .021, .020, .019, .013], n=10, passi=28, q=0, dorso=(0, 0, 1), forma=gu), ['petto'] + O_, 6)
            for z, L_ in ((-.018, .085), (-.006, .100), (.007, .096), (.019, .078)): c.metti(tubo([W_ + [0, -.005, z * .5], W_ + [-s * .010, .030, z], W_ + [-s * .018, .030 + L_ * .5, z * 1.1], W_ + [-s * .026, .030 + L_, z]], [.0115, .0095, .0075, .0025], n=6, passi=12, q=0), O_[2])
            c.metti(tubo([W_ + [0, .0, .012], W_ + [-s * .006, .030, .034], W_ + [-s * .016, .062, .040]], [.009, .008, .003], n=6, passi=8, q=0), O_[2]); c.metti(spina([E_, E_ + uno(E_ - (A_ + W_) / 2) * .045], [.014, .001], q=2, n=6, passi=5), O_[1])
    return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; c, n = macchie((76, 68, 70), 3301, .12, .04); c = mescola(c, (46, 40, 48), np.clip(n[0] * .8 + n[1] * .3, 0, 1) * .55)
    # maschera: x = dal mento alla fronte, v = da una guancia all'altra; due disegni, uno per meta'
    m, k = macchie((158, 146, 126), 3311, .08, .04); v = ((1 - y) * 2) % 1; meta = (1 - y) * 2 >= 1; V = x * 2 - 1; U = (v * 2 - 1); m = mescola(m, (96, 82, 72), np.clip(np.abs(U) * 1.6 - .9, 0, 1) * .6 + np.clip(np.abs(V) * 3 - 2.2, 0, 1) * .5); m = mescola(m, (92, 76, 66), (np.abs(np.sin((k[0] * 1.6 + U * 1.2 + V * .7) * np.pi)) < .035) * .8)
    ob = V - .20 - np.where(meta, .16, -.14) * (np.abs(U) - .42); o = ((np.abs(U) - .42) / .20) ** 2 + (ob / .085) ** 2; m = mescola(m, (70, 40, 38), np.clip(1.9 - o, 0, 1) * .55); m = mescola(m, (7, 5, 7), np.clip((1.12 - o) * 6, 0, 1))
    b = (U / np.where(meta, .30, .15)) ** 2 + ((V + .52 - np.where(meta, .10, 0) * U * U * 4) / np.where(meta, .045, .13)) ** 2; m = mescola(m, (7, 5, 7), np.clip((1.1 - b) * 6, 0, 1)); m = mescola(m, (104, 34, 32), np.exp(-((np.abs(U) - .42) / .030) ** 2) * (V < .10) * (V > -.45) * np.clip(.7 + k[1] * .4, 0, 1) * .7)
    w, q = macchie((132, 122, 106), 3321, .10, .05); w *= (1.05 - .42 * x)[..., None]; w *= (.60 + .42 * np.clip(np.abs(np.sin(x * 6.5 * np.pi)) * 2.2, 0, 1))[..., None]; w = mescola(w, (74, 62, 58), np.clip(q[0] * .8 + q[1] * .4 - .1, 0, 1) * .55)
    e = np.zeros((L, L, 3), 'f4') + (9, 7, 10); return [c, m, w, e]


if __name__ == '__main__': corpo().scrivi('menulor', quadri(), 2.6)
