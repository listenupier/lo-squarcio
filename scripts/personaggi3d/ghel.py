"""Ghel, «Ruota che gira»: anello di vertebre e legno marcio che rotola, con braccia che spuntano a raggiera e una bocca al centro. python3 ghel.py"""
import cv2
import numpy as np
from creatura import *

B, R, CY = 8, .285, -.075 # braccia, raggio dell'anello, altezza del centro


def corpo():
    C0 = np.array([0, CY, 0]); P_ = lambda a, r, x=0.: C0 + [x, r * np.cos(a), r * np.sin(a)]; ossa = {'bacino': (None, tuple(C0)), 'ruota': ('bacino', tuple(C0)), 'bocca': ('bacino', tuple(C0))}; fine = dict(ruota=tuple(P_(0, .2)))
    for k in range(B): a = G * k / B; ossa.update({f'b{k}0': ('ruota', P_(a, R + .02)), f'b{k}1': (f'b{k}0', P_(a + .16, R + .115)), f'b{k}2': (f'b{k}1', P_(a + .02, R + .195))}); fine[f'b{k}2'] = P_(a - .05, R + .27)
    c = Creatura(ossa, fine); V = 24 # tutto si ripete ogni ottavo di giro: chi rotola puo' ricominciare da capo senza che si veda
    for k in range(V):
        a = G * (k + .5) / V; t = np.array([0, -np.sin(a), np.cos(a)]); o = P_(a, 1) - C0
        c.metti(tubo([P_(a, R) - t * .030, P_(a, R) - t * .024, P_(a, R), P_(a, R) + t * .024, P_(a, R) + t * .030], [.030, .050, .040, .050, .030], [.026, .044, .035, .044, .026], n=10, passi=8, q=2, dorso=o), 'ruota') # corpo della vertebra
        c.metti(spina([P_(a, R + .030), P_(a - .05, R + .075), P_(a - .10, R + .108)], [.017, .012, .002], q=2, n=5, passi=4), 'ruota')
        for s in (-1, 1): c.metti(spina([P_(a, R + .005, s * .035), P_(a - .02, R + .012, s * .085), P_(a - .06, R + .004, s * .118)], [.016, .012, .002], q=2, n=5, passi=4), 'ruota'); c.metti(spina([P_(a, R - .020, s * .036), P_(a + .06, R - .060, s * .070), P_(a + .02, R - .105, s * .078)], [.012, .009, .001], q=2, n=5, passi=4), 'ruota')
    for s in (-1, 1): # due cerchioni di legno marcio, a doghe spezzate, tenuti da chiodi
        for k in range(B):
            a0 = G * (k + .06) / B; a1 = G * (k + .98) / B; X = np.linspace(a0, a1, 7); r = lambda i: R - .008 + .010 * np.sin(3 * i); Q = [P_(a, r(i), s * (.074 + .006 * (i % 2))) for i, a in enumerate(X)]; c.metti(tubo(Q, [.016, .022, .023, .021, .024, .021, .009], [.026, .040, .042, .038, .044, .036, .010], n=8, passi=13, q=1, dorso=(0, np.cos((a0 + a1) / 2), np.sin((a0 + a1) / 2)), squadro=4.), 'ruota')
            c.metti(spina([Q[-2], Q[-1] + [s * .012, 0, 0], P_(a1 + .06, R + .02, s * .10)], [.014, .010, .001], q=1, n=5, passi=5), 'ruota'); c.metti(palla(P_((a0 + a1) / 2, R, s * .100), (.008, .013, .013), q=3, n=7, dentro=(0, 0, .45, .45)), 'ruota')
    # la bocca: un disco di carne con denti in cerchio da tutte e due le parti, appeso con tendini all'anello
    r_ = [.004, .075, .118, .140, .146, .140, .118, .075, .004]; c.metti(tubo([(x, CY, 0) for x in (-.012, -.028, -.060, -.052, 0, .052, .060, .028, .012)], r_, n=32, passi=40, q=0, dorso=(0, 1, 0), forma=lambda P, S, A, C: C + (P - C) * (1 + .05 * np.sin(7 * A) + .03 * np.sin(13 * A + 5 * S))[..., None]), 'bocca')
    for s in (-1, 1):
        c.metti(palla((s * .020, CY, 0), (.020, .072, .072), q=3, n=16, dentro=(.55, 0, 1, 1)), 'bocca')
        for f, (n, r, l) in enumerate(((17, .108, .055), (12, .080, .042), (7, .052, .028))):
            for k in range(n): a = G * k / n + f * .3; d = np.array([0, np.cos(a), np.sin(a)]); x = s * (.058 - .014 * f); b = C0 + d * r + [x, 0, 0]; c.metti(spina([b, b - d * l * .45 + [s * .020, 0, 0], b - d * l + [s * .016, 0, 0]], [.0105, .0075, .0008], q=2, n=5, passi=5), 'bocca')
    for k in range(B * 2):
        a = G * (k + .25) / (B * 2); s = 1 if k % 2 else -1; c.metti(tubo([P_(a, .125, s * .02), P_(a + .10, .19, s * .035), P_(a + .02, R - .02, s * .05)], [.018, .009, .017], n=6, passi=9, q=0, forma=lambda P, S, A, C: C + (P - C) * (1 + .12 * np.sin(3 * A + 9 * S))[..., None]), 'ruota')
    # braccia: pelle tesa sulle ossa, dita lunghe
    for k in range(B):
        a = G * k / B; e = [np.array(ossa[f'b{k}{i}'][1]) for i in range(3)]; f = np.array(fine[f'b{k}2']); t = np.array([0, -np.sin(a), np.cos(a)]); os_ = ['ruota', f'b{k}0', f'b{k}1', f'b{k}2']
        c.metti(tubo([P_(a, R - .02), e[0], e[0] * .5 + e[1] * .5, e[1], e[1] * .55 + e[2] * .45, e[2], e[2] * .6 + f * .4], [.030, .030, .024, .023, .021, .014, .019], [.034, .032, .025, .024, .022, .015, .012], n=10, passi=22, q=0, dorso=(1, 0, 0), forma=lambda P, S, A, C: C + (P - C) * (1 + .06 * np.sin(5 * A + 8 * S))[..., None]), os_, 6)
        u = uno(f - e[2])
        for j, x in enumerate((-.022, -.009, .006, .020)): b = e[2] + u * .026 + [x, 0, 0]; l = .062 - .008 * abs(j - 1.5); m = b + u * l * .5 + np.array([x * .5, 0, 0]) - t * .010; c.metti(tubo([b, m, b + u * l + np.array([x * .8, 0, 0]) + t * .012, b + u * l * 1.25 + np.array([x * .8, 0, 0]) + t * .028], [.0088, .0075, .0062, .0008], n=5, passi=8, q=0), os_[3])
        b = e[2] + u * .012; c.metti(tubo([b, b + [.030, 0, 0] + u * .012 + t * .012, b + [.040, 0, 0] + u * .030 + t * .030], [.0095, .0078, .0008], n=6, passi=9, q=0), os_[3])
    return c


def quadri():
    L = 512; y, x = np.mgrid[0:L, 0:L].astype('f4') / L; c, n = macchie((126, 104, 98), 1701, .16, .04); c = mescola(c, (74, 52, 54), np.clip(n[0] * .8 + n[1] * .5, 0, 1) * .85); c = mescola(c, (150, 136, 120), np.clip(-n[0] * .6 + n[1] * .6 - .4, 0, 1) * .6)
    f = cv2.resize(np.random.default_rng(1702).normal(size=(L // 4, 6)).astype('f4'), (L, L), interpolation=cv2.INTER_CUBIC); w, m = macchie((74, 64, 52), 1711, .14, .03); w = w * (1 + .16 * f)[..., None]; w = mescola(w, (34, 30, 28), np.clip(m[0] * .9 + f * .2, 0, 1) * .8); w = mescola(w, (74, 84, 66), np.clip(-m[0] * .7 + m[1] * .5 - .45, 0, 1) * .6)
    o = osso(1721, (150, 140, 118)); o = mescola(o, (92, 78, 62), np.clip(m[1] * .8 + .05, 0, 1) * .6); e = np.zeros((L, L, 3), 'f4') + (58, 46, 40); e[:, L // 2:] = np.array([44, 16, 20]) * (1.2 - x[:, L // 2:, None] * .5); return [c, w, o, e]


if __name__ == '__main__': corpo().scrivi('ghel', quadri(), 1.6)
