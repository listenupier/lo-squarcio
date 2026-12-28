"""Yhuun, «Fauci della roccia»: la bocca del fondo. Una voragine di pietra viva che cammina su colonne spezzate, denti di roccia, brace nella gola. python3 yhuun.py"""
import numpy as np
from creatura import *
from ymrik import blocco

C0 = np.array([0, .120, .130]); FV = uno([0, .34, 1]); UP = uno(np.cross(FV, [1, 0, 0])); DX = np.array([1., 0, 0])
PZ = {'aD': (-.215, .100), 'aS': (.215, .100), 'pD': (-.190, -.175), 'pS': (.190, -.175)}
if UP[1] < 0: UP = -UP


def corpo():
    ossa = {'bacino': (None, (0, -.060, -.060)), 'gola': ('bacino', (0, .080, -.060)), 'sopra': ('bacino', (0, .200, -.080)), 'sotto': ('bacino', (0, .000, .020))}
    for k, (x, z) in PZ.items(): s = np.sign(x); a = 1 if k[0] == 'a' else -1; ossa.update({'s' + k: ('bacino', (x * .80, -.080, z)), 'g' + k: ('s' + k, (x * 1.45, -.215, z + a * .070)), 'z' + k: ('g' + k, (x * 1.38, -.440, z + a * .085))})
    c = Creatura(ossa, dict(gola=(0, .10, .10), sopra=(0, .42, .18), sotto=(0, -.10, .28), **{'z' + k: (x * 1.38, -.49, z) for k, (x, z) in PZ.items()})); g = np.random.default_rng(1801)
    an = lambda a, r, h=0.: C0 + (DX * np.sin(a) * 1.10 + UP * np.cos(a)) * r + FV * h
    quale = lambda a: 'sopra' if np.cos(a) > .08 else 'sotto'
    ruvida = lambda P, S, A, C: C + (P - C) * (1 + .06 * np.sin(3 * A + 11 * S) + .05 * np.sin(7 * A - 19 * S) + .03 * np.sin(13 * A + 31 * S))[..., None]
    # il masso dietro: una crosta di roccia, il corpo non c'e'
    c.metti(tubo([(0, .080, -.330), (0, .080, -.300), (0, .085, -.220), (0, .095, -.110), (0, .105, .000), (0, .110, .070)], [.04, .150, .235, .285, .295, .250], [.04, .140, .225, .275, .285, .245], n=30, passi=26, q=0, forma=ruvida), ['bacino'], 5)
    for k in range(34): # lastre spezzate addossate
        a = G * k / 17 + .18 * g.normal(); z = -.235 + .19 * (k // 17) + .05 * g.random(); r = np.interp(z, [-.30, -.22, -.11, 0], [.150, .235, .285, .295]); d = np.array([np.sin(a), np.cos(a), 0]); p = np.array([0, .09, z]) + d * r; m = g.uniform(.045, .075); c.metti(blocco(p, (m, m * g.uniform(.8, 1.3), m * .55), 0, g, .012, (.5 * (k % 2), .5 * (k % 3 == 0), .5 * (k % 2) + .5, .5 * (k % 3 == 0) + .5), .16, su=[0, 0, 1], avanti=d + [0, 0, -.35 if k < 17 else .1]), 'bacino')
    # l'imbuto della gola: nero all'orlo, acceso in fondo
    prof = [(.235, .030), (.215, -.010), (.185, -.060), (.145, -.120), (.100, -.180), (.055, -.225), (.004, -.245)]; T = np.linspace(0, G, 31); P = np.array([[an(a, r * (1 + .06 * np.sin(5 * a + i) + .03 * np.sin(11 * a)), h) for a in T] for i, (r, h) in enumerate(prof)]); c.metti(faccia(P, 2, FV), 'gola')
    for k in range(7): a = G * k / 7 + .2; c.metti(tubo([an(a + .25 * np.sin(j * 2 + k) * .5, r, h + .012) for j, (r, h) in enumerate(((.205, -.020), (.170, -.075), (.125, -.140), (.070, -.205)))], [.001, .0055, .0075, .004], n=5, passi=12, q=3, dorso=FV, dentro=(.5, .5, 1, 1)), 'gola') # vene di brace
    # le labbra: massi in cerchio, sopra e sotto si muovono
    for giro, (r, h, n, m) in enumerate(((.262, .020, 17, .058), (.300, -.045, 15, .070))):
        for k in range(n): a = G * (k + .5 * giro) / n + .05 * g.normal(); p = an(a, r, h + .012 * g.normal()); w = m * g.uniform(.85, 1.2); c.metti(blocco(p, (w, w * .85, w * g.uniform(.9, 1.4)), 0, g, .011, (.5 * (k % 2), .5 * (k % 3 == 1), .5 * (k % 2) + .5, .5 * (k % 3 == 1) + .5), .20, su=p - C0, avanti=FV), quale(a))
    for giro, (r, h, n, l0, r0) in enumerate(((.222, .045, 15, .125, .030), (.190, -.030, 12, .090, .023))): # denti: schegge di roccia
        for k in range(n): a = G * (k + .5 * giro) / n + .06 * g.normal(); gr = 1.35 if giro == 0 and k in (2, 13, 6, 9) else 1; b = an(a, r + .020, h); v = -(b - an(a, 0, h)) + FV * (.05 + .06 * g.random()); c.metti(cristallo(b, v, l0 * gr * g.uniform(.75, 1.1), r0 * gr, q=1, lati=5, storto=g.random()), quale(a))
    for k in range(9): # corona di stalagmiti sulla schiena
        a = -1.25 + 2.5 * k / 8; p = np.array([np.sin(a) * .245, .095 + np.cos(a) * .245, -.10 - .06 * (k % 2)]); d = uno([np.sin(a) * .7, np.cos(a), -.35]); c.metti(cristallo(p, d, .13 + .09 * g.random() * (1.4 if 2 < k < 6 else 1), .040, q=0, lati=5, storto=g.random(), dentro=(0, 0, .5, .5)), 'bacino' if abs(a) > .8 else 'sopra')
    # le colonne: scanalate, spezzate a meta', rimesse insieme storte
    fusto = lambda P, S, A, C: C + (P - C) * (1 - .085 * np.abs(np.cos(A * 5.5)) + .02 * np.sin(17 * S))[..., None]
    for k, (x, z) in PZ.items():
        S_, E_, W = (np.array(ossa[n + k][1]) for n in 'sgz'); d1 = uno(E_ - S_); d2 = uno(W - E_)
        c.metti(tubo([S_ - d1 * .03, S_, E_ - d1 * .035, E_ - d1 * .030], [.050, .068, .066, .02], n=33, passi=8, q=1, forma=fusto), 's' + k); c.metti(blocco(E_ - d1 * .012, (.074, .024, .074), 1, g, .010, (0, 0, .6, .6), .22, su=d1, avanti=(0, 0, 1)), 's' + k)
        c.metti(palla(E_ + d2 * .012, (.050, .044, .050), 3, 9, (.5, .5, 1, 1)), 'g' + k) # dove si spezzano si vede la brace
        c.metti(tubo([E_ + d2 * .030, E_ + d2 * .034, W - d2 * .035, W], [.02, .064, .070, .070], n=33, passi=8, q=1, forma=fusto), 'g' + k)
        for j in range(5): a = G * j / 5 + g.random(); e = np.array([np.sin(a), 0, np.cos(a)]); c.metti(cristallo(E_ + d2 * .045 + e * .044, e * .35 - d2, .050 + .025 * g.random(), .022, q=1, lati=5, storto=g.random()), 'g' + k)
        c.metti(blocco(W + [0, -.004, 0], (.082, .014, .082), 1, g, .004, (0, 0, .6, .6), .12), 'z' + k); c.metti(blocco(W + [0, -.032, .004], (.100, .017, .100), 1, g, .007, (.4, .4, 1, 1), .12), 'z' + k)
        for j in range(4): a = G * j / 4 + .6; c.metti(blocco(S_ + np.array([np.sin(a) * .055, .030 * np.cos(a), .055 * np.cos(a)]), (.046, .046, .046), 0, g, .012, (0, 0, .5, .5), .2, su=d1, avanti=(np.sin(a), 0, np.cos(a))), 'bacino')
    return c


def quadri():
    L = 512; H = L // 2; y, x = np.mgrid[0:L, 0:L].astype('f4') / L
    p, n = macchie((76, 72, 72), 1811, .15, .06); p = mescola(p, (42, 40, 44), np.clip(n[0] * .9 + n[1] * .5, 0, 1) * .65); p = mescola(p, (112, 104, 96), np.clip(n[1] * .9 - .5, 0, 1) * .6); p = mescola(p, (24, 22, 25), np.clip(1 - np.abs(np.sin((x * 3.3 + .5 * n[0] + .25 * n[1]) * np.pi)) * 12, 0, 1) * .8)
    k, m = macchie((116, 110, 100), 1821, .12, .05); k = mescola(k, (66, 62, 62), np.clip(m[0] * .8 + m[1] * .5, 0, 1) * .65); k = mescola(k, (40, 36, 36), np.clip(1 - np.abs(np.sin((y * 2.4 + .5 * m[1]) * np.pi)) * 16, 0, 1) * .6)
    f = rumore(L, 26, 7, 3); u = np.clip(x + .10 * f, 0, 1); t = mescola(np.zeros((L, L, 3), 'f4') + (34, 28, 30), (120, 42, 22), np.clip((u - .30) * 2.2, 0, 1)); t = mescola(t, (246, 138, 54), np.clip((u - .66) * 3.2 + .25 * f, 0, 1)); w = y; tt = np.clip(y + .10 * f, 0, 1)
    e = np.zeros((L, L, 3), 'f4') + (16, 12, 13); br = np.exp(-(np.abs(f) / .25) ** 2); e[H:, H:] = mescola(np.zeros((L, L, 3), 'f4') + (168, 62, 24), (255, 172, 78), br)[H:, H:]; return [p, k, t, e]


if __name__ == '__main__': corpo().scrivi('yhuun', quadri(), 1.75)
